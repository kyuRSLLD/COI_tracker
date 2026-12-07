import express from 'express'; const Router = express.Router
import crypto from 'crypto'
import multer from 'multer'
import { v4 as uuidv4 } from 'uuid'
import { dbAll, dbGet, dbRun } from '../db/db.ts'
import { storeFile } from '../services/storage.ts'
import { prepareUploadFile } from '../services/imageFormat.ts'
import { sendEmail } from '../services/email.ts'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
})

export const uploadPortalRouter = Router()

// Bearer-link responses, including errors, must not be cached.
uploadPortalRouter.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

// The legacy table has no owner column. New tokens carry an opaque random
// secret plus an explicit GC identity; the database row remains authoritative.
export function makeScopedUploadToken(gcId: string) {
  return `gc1.${Buffer.from(gcId, 'utf8').toString('base64url')}.${crypto.randomBytes(24).toString('hex')}`
}

export async function gcSettingsForUser(gc: any): Promise<any | null> {
  const settings = await dbAll('SELECT * FROM gc_settings WHERE user_id = ?', [gc.id])
  if (settings.length > 1) return null
  // Never use a global settings row whose owner is unknown or another GC.
  return settings[0] || { company_name: gc.company_name || 'General Contractor', email: gc.email }
}

async function resolveUploadContext(request: any) {
  if (typeof request.requested_by_email !== 'string' || !request.requested_by_email.trim()) return null
  const email = request.requested_by_email.trim().toLowerCase()
  let gc: any
  const scoped = /^gc1\.([A-Za-z0-9_-]+)\.([a-f0-9]{48})$/.exec(request.token)
  if (scoped) {
    const id = Buffer.from(scoped[1], 'base64url').toString('utf8')
    if (!id || Buffer.from(id, 'utf8').toString('base64url') !== scoped[1]) return null
    gc = await dbGet('SELECT id, email, company_name FROM users WHERE id = ? AND role = ?', [id, 'gc'])
    if (!gc || typeof gc.email !== 'string' || gc.email.trim().toLowerCase() !== email) return null
  } else if (request.token === 'upload-drywall-2026') {
    gc = await dbGet("SELECT id, email, company_name FROM users WHERE email = 'gc@apexconstruction.demo'")
    if (!gc) return null
  } else {
    return null
  }
  const connection = await dbGet('SELECT gc_user_id FROM gc_sub_connections WHERE gc_user_id = ? AND subcontractor_id = ?', [gc.id, request.subcontractor_id])
  if (!connection) return null
  const settings = await gcSettingsForUser(gc)
  return settings ? { gc, settings } : null
}

async function validRequest(token: string) {
  const request = await dbGet('SELECT * FROM upload_requests WHERE token = ?', [token])
  if (!request) return { error: 'Invalid upload link', status: 404 } as const
  if (request.used !== 0 && request.used !== '0' && request.used != null && request.used !== false)
    return { error: 'This upload link has already been used. Please ask for a new link.', status: 410 } as const
  if (request.expires_at != null) {
    const expires = Date.parse(request.expires_at)
    if (!Number.isFinite(expires) || expires <= Date.now())
      return { error: 'This upload link has expired. Please ask for a new link.', status: 410 } as const
  }
  const context = await resolveUploadContext(request)
  if (!context) return { error: 'Invalid upload link', status: 404 } as const
  return { request, context } as const
}

uploadPortalRouter.get('/validate/:token', async (req, res) => {
  try {
    const checked = await validRequest(req.params.token)
    if ('error' in checked) return res.status(checked.status ?? 404).json({ error: checked.error })
    const { request, context } = checked
    // The link permits a submission, not access to the sub's private profile.
    const sub = await dbGet('SELECT company_name, trade FROM subcontractors WHERE id = ?', [request.subcontractor_id])
    if (!sub) return res.status(404).json({ error: 'Invalid upload link' })
    const gcSettings = context.settings
    res.set('Cache-Control', 'no-store')
    res.json({
      subcontractor: sub,
      gc: { company_name: gcSettings.company_name || 'General Contractor' },
      request: { expires_at: request.expires_at },
    })
  } catch {
    res.status(500).json({ error: 'Unable to validate upload link' })
  }
})

uploadPortalRouter.post('/submit/:token', upload.single('certificate'), async (req, res) => {
  try {
    const checked = await validRequest(req.params.token)
    if ('error' in checked) return res.status(checked.status ?? 404).json({ error: checked.error })
    const { request, context } = checked
    const sub = await dbGet('SELECT id, company_name, email FROM subcontractors WHERE id = ?', [request.subcontractor_id])
    if (!sub) return res.status(404).json({ error: 'Invalid upload link' })
    const { carrier, am_best_rating, policy_number, effective_date, expiration_date,
      email, coverages: coveragesRaw } = req.body || {}
    if (!carrier || !effective_date || !expiration_date)
      return res.status(400).json({ error: 'Carrier, effective date, and expiration date are required' })
    let coverages: any[] = []
    if (coveragesRaw) {
      try { coverages = typeof coveragesRaw === 'string' ? JSON.parse(coveragesRaw) : coveragesRaw }
      catch { return res.status(400).json({ error: 'Invalid coverages' }) }
      if (!Array.isArray(coverages) || coverages.some((cv) => !cv || typeof cv !== 'object'))
        return res.status(400).json({ error: 'Invalid coverages' })
    }

    // Claim once before side effects. The connection and expiry are rechecked
    // in the atomic update, so concurrent submits cannot both succeed.
    const now = new Date().toISOString()
    const claim = await dbRun(
      `UPDATE upload_requests SET used = 1, used_at = ? WHERE id = ? AND (used = 0 OR used IS NULL)
       AND (expires_at IS NULL OR expires_at > ?)
       AND EXISTS (SELECT 1 FROM gc_sub_connections c WHERE c.gc_user_id = ? AND c.subcontractor_id = upload_requests.subcontractor_id)`,
      [now, request.id, now, context.gc.id]
    )
    if (claim.changes !== 1) return res.status(410).json({ error: 'This upload link is no longer available. Please ask for a new link.' })

    // A GC-issued bearer link permits COI submission, not profile changes.
    // The submitted email is used only as a confirmation destination below.
    const file = req.file ? await prepareUploadFile(req.file) : null
    const stored = file ? await storeFile(file) : null
    const coiId = uuidv4()
    await dbRun(
      `INSERT INTO cois (id, subcontractor_id, owner_gc_user_id, carrier, am_best_rating, policy_number, effective_date, expiration_date, status, certificate_url, certificate_key, certificate_name, certificate_size, certificate_mime, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending_review', ?, ?, ?, ?, ?, ?, ?)`,
      [coiId, sub.id, context.gc.id, carrier, am_best_rating || null, policy_number || null, effective_date, expiration_date,
        stored ? stored.url : null, stored ? stored.key : null, stored ? stored.filename : null,
        stored ? stored.size : null, stored ? stored.mime : null, now, now]
    )
    if (file?.buffer && stored) {
      try {
        const { tryAnalyzeCoiDocument, isTextractConfigured } = await import('../services/textract.ts')
        const { saveExtractedReview } = await import('../routes/coiFields.ts')
        const { normalizeImage, isTextractCompatible } = await import('../services/imageFormat.ts')
        if (isTextractConfigured()) {
          const norm = await normalizeImage(file.buffer, file.originalname)
          if (norm && isTextractCompatible(norm.mime)) {
            const r = await tryAnalyzeCoiDocument(norm.buffer)
            if (r.ok && r.fields) await saveExtractedReview(coiId, stored.key || null, r.fields, { overwrite: false, uploaderGcUserId: context.gc.id })
          }
        }
      } catch (e) { console.error('Upload portal auto-extraction failed:', e) }
    }
    for (const cv of coverages) {
      await dbRun(
        `INSERT INTO coi_coverages (id, coi_id, type, per_occurrence_limit, aggregate_limit, additional_insured, waiver_of_subrogation, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), coiId, cv.type || 'General Liability', cv.per_occurrence_limit || null,
          cv.aggregate_limit || null, cv.additional_insured ? 1 : 0, cv.waiver_of_subrogation ? 1 : 0, cv.notes || null]
      )
    }
    let confirmation: { id: string; status: string } | null = null
    const gcCompany = context.settings.company_name || 'General Contractor'
    const targetEmail = email || sub.email
    if (targetEmail) {
      // Confirmation is best-effort; submission succeeded even if logging fails.
      try {
        confirmation = await sendEmail({ to: targetEmail, subject: `COI received — thank you (${gcCompany})`,
          body: `Hello ${sub.company_name},\n\nWe have received your Certificate of Insurance submission (Carrier: ${carrier}, Policy #${policy_number || 'n/a'}).\nOur team is reviewing it now and will follow up if anything is missing.\n\nExpiration on file: ${expiration_date}\n\nThank you,\n${gcCompany}`,
          type: 'general' })
      } catch { /* Do not treat a logging failure as a failed upload. */ }
    }
    // The upload link is a public bearer capability, not a certificate download
    // grant. Never return a storage key, URL, or internal reviewer fields here.
    const created = await dbGet(`SELECT id, subcontractor_id, carrier, am_best_rating, policy_number,
      effective_date, expiration_date, status, certificate_name, certificate_size, certificate_mime,
      created_at, updated_at FROM cois WHERE id = ?`, [coiId])
    res.set('Cache-Control', 'no-store')
    // Auto-verify if GC has enabled auto-verification setting
    try {
      const gcComp = await dbGet<any>('SELECT id, auto_verify FROM companies WHERE owner_user_id = ? LIMIT 1', [context.gc.id])
      if (gcComp?.auto_verify) {
        await dbRun(
          `INSERT INTO coi_verification_requests (id, coi_id, gc_user_id, company_id, status, fee_cents, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'pending', 800, ?, ?)`,
          [uuidv4(), coiId, context.gc.id, gcComp.id, now, now]
        )
      }
    } catch (e) {
      console.warn('[uploadPortal] auto-verify request failed:', e)
    }
    res.json({ success: true, coi: created, email: confirmation,
      email_delivered: confirmation?.status === 'sent' })
  } catch {
    res.status(500).json({ error: 'Unable to submit certificate. Please ask for a new link.' })
  }
})

uploadPortalRouter.get('/my/:token', async (req, res) => {
  try {
    const checked = await validRequest(req.params.token)
    if ('error' in checked) return res.status(checked.status ?? 404).json({ error: checked.error })
    // A GC can mint this link without sub consent. It grants submission only,
    // even when the GC can separately view COIs in its authenticated session.
    // Keep the response shape for older upload pages, but disclose no history.
    res.set('Cache-Control', 'no-store')
    res.json({ cois: [] })
  } catch {
    res.status(500).json({ error: 'Unable to load submissions' })
  }
})
