import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { isRealEmailConfigured, emailMode, getEmailSettings, saveEmailSettings, sendTestEmail } from '../services/email.ts'
import type { EmailProvider, EmailSettings } from '../services/email.ts'
import express from 'express'
import { dbGet, dbAll, dbRun, adminDeleteCOI, planToMRR, PLAN_PRICES } from '../db/db.ts'
import { randomUUID } from 'crypto'
import { requireAdmin, requireAuth } from '../middleware/auth.ts'
import type { AuthRequest } from '../middleware/auth.ts'


const HOLDING_COMPANIES = [
  'cna financial', 'travelers companies', 'liberty mutual group', 'nationwide mutual group',
  'hartford financial', 'aig', 'chubb limited', 'berkshire hathaway group', 'progressive group',
  'state farm group', 'zurich insurance group', 'allstate corporation',
]
function isHoldingCompany(name?: string | null): boolean {
  if (!name) return false
  const n = name.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
  return HOLDING_COMPANIES.some((h) => n.includes(h) || h.includes(n))
}
function normCompany(s?: string | null): string {
  if (!s) return ''
  return s.toLowerCase()
    .replace(/(llc|inc|incorporated|corp|corporation|ltd|limited|co|company)/g, '')
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export const adminRouter = express.Router()

// Platform overview: users, revenue, platform KPIs, growth
adminRouter.get('/overview', requireAdmin, async (req, res) => {
  try {
    const excludeTest = req.query.exclude_test === '1'
    const companyFilter = excludeTest ? 'AND (c.is_test IS NULL OR c.is_test = 0)' : ''
    const userTestFilter = excludeTest ? "AND NOT (u.email LIKE '%.demo' OR u.email LIKE '%.test' OR u.role = 'admin' OR LOWER(COALESCE(u.company_name, '')) LIKE '%demo%' OR LOWER(COALESCE(u.company_name, '')) LIKE '%test%')" : ''
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString()
    const sixMonthsAgo = new Date(Date.now() - 180 * 86400000).toISOString()
    const totalUsersRow = await dbGet<{ count: number }>(`SELECT COUNT(*) AS count FROM users u WHERE 1=1 ${userTestFilter}`)
    const adminsRow = await dbGet<{ count: number }>(`SELECT COUNT(*) AS count FROM users u WHERE role = 'admin' ${userTestFilter}`)
    const gcsRow = await dbGet<{ count: number }>(`SELECT COUNT(*) AS count FROM users u WHERE (role != 'admin' OR role IS NULL) ${userTestFilter}`)
    const newThisMonthRow = await dbGet<{ count: number }>(
      `SELECT COUNT(*) AS count FROM users u WHERE created_at >= ? ${userTestFilter}`,
      [thirtyDaysAgo]
    )
    const companiesRow = await dbGet<{ count: number }>(`SELECT COUNT(*) AS count FROM companies c WHERE 1=1 ${companyFilter}`)
    const subsRow = await dbGet<{ count: number }>('SELECT COUNT(*) AS count FROM subcontractors')
    const coisRow = await dbGet<{ count: number }>('SELECT COUNT(*) AS count FROM cois')
    const sharesRow = await dbGet<{ count: number }>('SELECT COUNT(*) AS count FROM client_share_links')
    const pendingCoisRow = await dbGet<{ count: number }>("SELECT COUNT(*) AS count FROM cois WHERE status = 'pending_review'")
    const verifiedCoisRow = await dbGet<{ count: number }>("SELECT COUNT(*) AS count FROM cois WHERE status = 'compliant'")
    const mrrRow = await dbGet<{ total: number }>(`SELECT COALESCE(SUM(mrr), 0) AS total FROM companies c WHERE status = 'active' ${companyFilter}`)
    const payingRow = await dbGet<{ count: number }>(`SELECT COUNT(*) AS count FROM companies c WHERE status = 'active' AND mrr > 0 ${companyFilter}`)
    const baseMrr = Number(mrrRow?.total || 0)
    const paying = Number(payingRow?.count || 0)

    // Calculate managed compliance add-on revenue ($4/active sub, $149 min)
    const mcCompanies = await dbAll<any>(
      `SELECT c.id, c.owner_user_id,
              (SELECT COUNT(DISTINCT g.subcontractor_id) FROM gc_sub_connections g WHERE g.gc_user_id = c.owner_user_id) AS active_subs
       FROM companies c WHERE c.status = 'active' AND c.has_managed_compliance = 1 ${companyFilter}`
    )
    const managedComplianceMrr = mcCompanies.reduce((sum, comp) => sum + Math.max(149, Number(comp.active_subs || 0) * 4), 0)

    // Calculate verified COI usage revenue this month ($8/cert)
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)
    const verifUsageRow = await dbGet<{ count: number }>(
      `SELECT COUNT(*) AS count FROM coi_verification_requests WHERE status = 'verified' AND verified_at >= ?`,
      [startOfMonth.toISOString()]
    )
    const verifiedCoiMrr = (Number(verifUsageRow?.count || 0)) * 8
    const mrr = baseMrr + managedComplianceMrr + verifiedCoiMrr
    const plans = await dbAll<{ plan: string; count: number; total_mrr: number }>(
      `SELECT plan, COUNT(*) AS count, COALESCE(SUM(mrr), 0) AS total_mrr
       FROM companies c WHERE 1=1 ${companyFilter} GROUP BY plan ORDER BY total_mrr DESC`
    )
    const range = String(req.query.range || '30d')
    const days = range === '7d' ? 7 : range === '90d' ? 90 : range === '12m' ? 365 : 30
    const sinceDate = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10)
    const groupBy = range === '12m' ? 'SUBSTR(created_at, 1, 7)' : 'SUBSTR(created_at, 1, 10)'
    const rawGrowth = await dbAll<{ period: string; new_users: number }>(
      `SELECT ${groupBy} AS period, COUNT(*) AS new_users
       FROM users u
       WHERE created_at >= ? ${userTestFilter}
       GROUP BY period
       ORDER BY period ASC`,
      [sinceDate]
    )
    const gmap = new Map(rawGrowth.map((g) => [g.period, Number(g.new_users)]))
    const growth: Array<{ period: string; label: string; new_users: number }> = []
    if (range === '12m') {
      for (let i = 11; i >= 0; i--) {
        const d = new Date()
        d.setMonth(d.getMonth() - i)
        const key = d.toISOString().slice(0, 7)
        growth.push({ period: key, label: d.toLocaleString('en-US', { month: 'short' }), new_users: gmap.get(key) || 0 })
      }
    } else {
      for (let i = days - 1; i >= 0; i--) {
        const key = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10)
        growth.push({ period: key, label: key.slice(5), new_users: gmap.get(key) || 0 })
      }
    }
    res.json({
      users: {
        total: Number(totalUsersRow?.count || 0),
        new_this_month: Number(newThisMonthRow?.count || 0),
        admins: Number(adminsRow?.count || 0),
        gcs: Number(gcsRow?.count || 0),
      },
      revenue: {
        mrr,
        arr: mrr * 12,
        base_mrr: baseMrr,
        managed_compliance_mrr: managedComplianceMrr,
        verified_coi_mrr: verifiedCoiMrr,
        paying_subscribers: paying,
        arpu: paying > 0 ? Math.round(mrr / paying) : 0,
        plan_breakdown: plans.map((p) => ({
          plan: p.plan,
          count: Number(p.count),
          mrr: Number(p.total_mrr),
        })),
        available_plans: [
          { plan: 'Free', price: 0, annual_price: 0, max_active_subs: 10, max_users: 1 },
          { plan: 'Starter', price: 29, annual_price: 290, max_active_subs: 50, max_users: 2 },
          { plan: 'Pro', price: 79, annual_price: 790, max_active_subs: 150, max_users: 'Unlimited' },
          { plan: 'Business', price: 179, annual_price: 1790, max_active_subs: 400, max_users: 'Unlimited' },
          { plan: 'Subcontractor', price: 0, annual_price: 0, max_active_subs: 0, max_users: 1 },
        ],
      },
      platform: {
        companies: Number(companiesRow?.count || 0),
        subcontractors: Number(subsRow?.count || 0),
        cois: Number(coisRow?.count || 0),
        client_share_links: Number(sharesRow?.count || 0),
        pending_reviews: Number(pendingCoisRow?.count || 0),
        verified_cois: Number(verifiedCoisRow?.count || 0),
      },
      growth,
      growth_range: range,
      new_signups_period: growth.reduce((a, b) => a + b.new_users, 0),
      email: { mode: emailMode(), simulated: !isRealEmailConfigured() },
    })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Companies list with stats
adminRouter.get('/companies', requireAdmin, async (_req, res) => {
  try {
    const companies = await dbAll(
      `SELECT c.*,
              u.name AS owner_name, u.email AS owner_email,
              (SELECT COUNT(*) FROM subcontractors s WHERE s.user_id = c.owner_user_id) AS subcontractor_count,
              (SELECT COUNT(DISTINCT sid) FROM (
                 SELECT s.id AS sid FROM subcontractors s WHERE s.user_id = c.owner_user_id
                 UNION
                 SELECT gsc.subcontractor_id AS sid FROM gc_sub_connections gsc WHERE gsc.gc_user_id = c.owner_user_id
               )) AS connected_subcontractors,
              (SELECT COUNT(*) FROM cois coi
                 WHERE coi.owner_gc_user_id = c.owner_user_id
                    OR coi.subcontractor_id IN (SELECT sid FROM (
                         SELECT s.id AS sid FROM subcontractors s WHERE s.user_id = c.owner_user_id
                         UNION
                         SELECT gsc.subcontractor_id AS sid FROM gc_sub_connections gsc WHERE gsc.gc_user_id = c.owner_user_id
                       ))) AS connected_cois,
              (SELECT COUNT(*) FROM projects p WHERE p.user_id = c.owner_user_id) AS project_count,
              (SELECT COUNT(*) FROM client_share_links sl JOIN projects pr ON sl.project_id = pr.id WHERE pr.user_id = c.owner_user_id) AS share_count
       FROM companies c
       LEFT JOIN users u ON u.id = c.owner_user_id
       ORDER BY c.created_at DESC`
    )
    res.json({
      companies: companies.map((c) => ({
        ...c,
        subcontractor_count: Number(c.subcontractor_count || 0),
        connected_subcontractors: Number(c.connected_subcontractors || 0),
        connected_cois: Number(c.connected_cois || 0),
        project_count: Number(c.project_count || 0),
        share_count: Number(c.share_count || 0),
        is_test: c.is_test === 1,
      })),
    })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Update company plan (changes plan + mrr, records audit log)
adminRouter.put('/companies/:id/plan', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { plan, reason } = req.body || {}
    if (!plan) return res.status(400).json({ error: 'plan is required' })
    const allowed = Object.keys(PLAN_PRICES)
    if (!allowed.includes(plan)) {
      return res.status(400).json({ error: `plan must be one of: ${allowed.join(', ')}` })
    }
    const current = await dbGet<{ plan: string }>('SELECT plan FROM companies WHERE id = ?', [req.params.id])
    if (!current) return res.status(404).json({ error: 'Company not found' })
    const mrr = planToMRR(plan)
    await dbRun('UPDATE companies SET plan = ?, mrr = ? WHERE id = ?', [plan, mrr, req.params.id])
    await dbRun(
      `INSERT INTO plan_changes (id, company_id, from_plan, to_plan, changed_by, reason, changed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [randomUUID(), req.params.id, current.plan || null, plan, req.user?.email || null, reason ? String(reason).trim().slice(0, 1000) : null, new Date().toISOString()]
    )
    const company = await dbGet('SELECT * FROM companies WHERE id = ?', [req.params.id])
    res.json({ company })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})
adminRouter.get('/companies/:id/plan-changes', requireAdmin, async (req, res) => {
  try {
    const changes = await dbAll('SELECT * FROM plan_changes WHERE company_id = ? ORDER BY changed_at DESC', [req.params.id])
    res.json({ changes })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})
adminRouter.put('/companies/:id/test-flag', requireAdmin, async (req, res) => {
  try {
    const isTest = req.body?.is_test ? 1 : 0
    await dbRun('UPDATE companies SET is_test = ? WHERE id = ?', [isTest, req.params.id])
    res.json({ success: true, is_test: isTest === 1 })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Delete a company
adminRouter.delete('/companies/:id', requireAdmin, async (req, res) => {
  try {
    await dbRun('DELETE FROM companies WHERE id = ?', [req.params.id])
    res.json({ success: true })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// All users list
adminRouter.get('/users', requireAdmin, async (_req, res) => {
  try {
    const users = await dbAll(
      `SELECT u.id, u.email, u.name, u.company_name, u.role, u.created_at,
              c.plan AS company_plan, c.mrr AS company_mrr
       FROM users u
       LEFT JOIN companies c ON c.owner_user_id = u.id
       ORDER BY u.created_at DESC`
    )
    res.json({ users })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Promote / demote a user
adminRouter.put('/users/:id/role', requireAdmin, async (req, res) => {
  try {
    const { role } = req.body || {}
    const ALLOWED = ['admin', 'gc', 'pro_gc', 'sub']
    if (!ALLOWED.includes(role)) {
      return res.status(400).json({ error: `role must be one of: ${ALLOWED.join(', ')}` })
    }
    const current = await dbGet<{ role: string }>('SELECT role FROM users WHERE id = ?', [req.params.id])
    if (!current) return res.status(404).json({ error: 'User not found' })
    if (current.role === 'admin' && role !== 'admin') {
      const adminCount = await dbGet<{ count: number }>("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'")
      if ((adminCount?.count ?? 0) <= 1) {
        return res.status(400).json({ error: 'Cannot remove the last admin' })
      }
    }
    await dbRun('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id])
    if (role === 'pro_gc') {
      await dbRun("UPDATE companies SET plan = 'Pro GC', mrr = ? WHERE owner_user_id = ?", [planToMRR('Pro GC'), req.params.id])
    } else if (role === 'gc') {
      await dbRun("UPDATE companies SET plan = 'General Contractor', mrr = ? WHERE owner_user_id = ? AND plan = 'Pro GC'", [planToMRR('General Contractor'), req.params.id])
    }
    const user = await dbGet('SELECT id, email, name, role, company_name FROM users WHERE id = ?', [req.params.id])
    res.json({ user })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})
// Admin resets a user's password (min 8 chars)
adminRouter.put('/users/:id/password', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { new_password } = req.body || {}
    if (!new_password || typeof new_password !== 'string' || new_password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' })
    }
    const target = await dbGet<any>('SELECT id, email FROM users WHERE id = ?', [req.params.id])
    if (!target) return res.status(404).json({ error: 'User not found' })
    const hash = await bcrypt.hash(new_password, 10)
    await dbRun('UPDATE users SET password_hash = ? WHERE id = ?', [hash, target.id])
    res.json({ success: true, message: `Password updated for ${target.email}` })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Delete a user (cannot delete yourself, cannot delete the last admin)
adminRouter.delete('/users/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (req.user!.id === req.params.id) {
      return res.status(400).json({ error: 'You cannot delete your own account' })
    }
    const target = await dbGet<{ id: string; role: string }>('SELECT id, role FROM users WHERE id = ?', [
      req.params.id,
    ])
    if (!target) return res.status(404).json({ error: 'User not found' })
    if (target.role === 'admin') {
      const adminCount = await dbGet<{ count: number }>("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'")
      if (Number(adminCount?.count || 0) <= 1) {
        return res.status(400).json({ error: 'Cannot delete the only admin' })
      }
    }
    await dbRun('DELETE FROM companies WHERE owner_user_id = ?', [req.params.id])
    await dbRun('DELETE FROM users WHERE id = ?', [req.params.id])
    res.json({ success: true })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Demo controls are not safe in production, even for an authenticated admin.
function demoOnly(_req: any, res: any, next: any) {
  if (process.env.NODE_ENV === 'production') return res.status(404).json({ error: 'Not found' })
  next()
}

// Reset entire database to fresh demo data (admin only, development only)
adminRouter.post('/danger/reset', demoOnly, requireAdmin, async (_req, res) => {
  try {
    const { seed } = await import('../seed.ts')
    await seed()
    res.json({ success: true, message: 'Database reset to demo data' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Development-only bootstrap: never create known demo credentials in production.
adminRouter.post('/bootstrap-seed', demoOnly, async (_req, res) => {
  try {
    const userCount = await dbGet<{ count: number }>('SELECT COUNT(*) AS count FROM users')
    if (Number(userCount?.count || 0) > 0) {
      return res.status(403).json({ error: 'Database is already seeded' })
    }
    const { seed } = await import('../seed.ts')
    await seed()
    res.json({ success: true, message: 'Database populated with demo data' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Development-only bootstrap. Admins must be provisioned by an operator in production.
adminRouter.post('/make-me-admin', demoOnly, requireAuth, async (req: AuthRequest, res) => {
  try {
    const adminCount = await dbGet<{ count: number }>("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'")
    if (Number(adminCount?.count || 0) > 0) {
      return res.status(403).json({ error: 'An admin already exists. Ask an existing admin to grant access.' })
    }
    await dbRun("UPDATE users SET role = 'admin' WHERE id = ?", [req.user!.id])
    const user = await dbGet('SELECT id, email, name, role FROM users WHERE id = ?', [req.user!.id])
    res.json({ user, message: 'You are now an admin. Re-login to refresh your token.' })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// =========================================================================
// COI validation queue (admin-only)
// =========================================================================

type CoiRow = {
  id: string
  carrier: string
  am_best_rating?: string | null
  policy_number?: string | null
  effective_date: string
  expiration_date: string
  status: string
  reviewer_notes?: string | null
  review_date?: string | null
  created_at: string
  updated_at: string
  certificate_key?: string | null
  certificate_name?: string | null
  certificate_size?: number | null
  certificate_url?: string | null
  sub_company_name?: string | null
  trade?: string | null
  sub_email?: string | null
  gc_company_name?: string | null
  gc_email?: string | null
  details_json?: string | null
  source_tag?: string | null
}

function parseAnyDate(s?: string | null): Date | null {
  if (!s) return null
  const t = s.trim()
  const m1 = t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/)
  if (m1) {
    const d = new Date(Number(m1[1]), Number(m1[2]) - 1, Number(m1[3]))
    return Number.isNaN(d.getTime()) ? null : d
  }
  const m2 = t.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/)
  if (m2) {
    const y = m2[3].length === 2 ? Number(`20${m2[3]}`) : Number(m2[3])
    const d = new Date(y, Number(m2[1]) - 1, Number(m2[2]))
    return Number.isNaN(d.getTime()) ? null : d
  }
  return null
}

// List COIs for validation triage. Default filter: pending_review status.
adminRouter.get('/cois', requireAdmin, async (req, res) => {
  try {
    const { status: qStatus, filter: qFilter, search, limit = '200', offset = '0' } = req.query as Record<string, string>
    const filter = (qFilter ?? qStatus) || 'pending'
    const clauses: string[] = []
    const params: unknown[] = []
    if (filter === 'pending') {
      clauses.push("c.status = 'pending_review'")
    } else if (filter === 'ai_checked') {
      clauses.push('r.details_json IS NOT NULL')
    } else if (filter === 'ai_pending') {
      clauses.push("r.details_json IS NOT NULL AND c.status = 'pending_review'")
    } else if (filter && filter !== 'all') {
      clauses.push('c.status = ?')
      params.push(filter)
    }
    if (search && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`
      clauses.push("(LOWER(COALESCE(s.company_name, '')) LIKE ? OR LOWER(COALESCE(s.trade, '')) LIKE ? OR LOWER(COALESCE(c.carrier, '')) LIKE ? OR LOWER(COALESCE(c.policy_number, '')) LIKE ? OR LOWER(COALESCE(gc.name, '')) LIKE ?)")
      params.push(q, q, q, q, q)
    }
    const where = clauses.length ? 'WHERE ' + clauses.join(' AND ') : ''
    const lim = Math.min(Number(limit) || 200, 500)
    const off = Math.max(Number(offset) || 0, 0)
    const rows = await dbAll<CoiRow>(
      `SELECT c.id, c.carrier, c.am_best_rating, c.policy_number, c.effective_date, c.expiration_date,
              c.status, c.reviewer_notes, c.review_date, c.created_at, c.updated_at,
              c.certificate_key, c.certificate_name, c.certificate_size, c.certificate_url,
              s.company_name AS sub_company_name, s.trade, s.email AS sub_email,
              gc.name AS gc_company_name, u_gc.email AS gc_email,
              r.details_json, r.source_tag
       FROM cois c
       LEFT JOIN subcontractors s ON s.id = c.subcontractor_id
       LEFT JOIN companies gc ON gc.owner_user_id = c.owner_gc_user_id
       LEFT JOIN users u_gc ON u_gc.id = c.owner_gc_user_id
       LEFT JOIN coi_field_reviews r ON r.coi_id = c.id
       ${where}
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, lim, off],
    )
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const items = rows.map((r) => {
      let reviewSource: 'ocr' | 'mixed' | 'manual' | null = null
      let reviewInsured: string | null = null
      let reviewProducer: string | null = null
      let reviewPolicies = 0
      let reviewLimits = 0
      let parsedReview: unknown = null
      if (r.details_json) {
        try {
          const d = JSON.parse(r.details_json)
          parsedReview = d
          reviewSource = d.source || null
          reviewInsured = d.insured?.name || null
          reviewProducer = d.producer?.name || null
          reviewPolicies = Array.isArray(d.policies) ? d.policies.length : 0
          reviewLimits = Array.isArray(d.policies)
            ? d.policies.reduce((a: number, p: any) => a + (Array.isArray(p.limits) ? p.limits.length : 0), 0)
            : 0
        } catch {}
      }
      const exp = parseAnyDate(r.expiration_date)
      const daysLeft = exp ? Math.ceil((exp.getTime() - today.getTime()) / 86400000) : null
      return {
        id: r.id,
        carrier: r.carrier,
        am_best_rating: r.am_best_rating,
        policy_number: r.policy_number,
        effective_date: r.effective_date,
        expiration_date: r.expiration_date,
        days_left: daysLeft,
        status: r.status,
        reviewer_notes: r.reviewer_notes,
        review_date: r.review_date,
        created_at: r.created_at,
        updated_at: r.updated_at,
        sub_company_name: r.sub_company_name,
        trade: r.trade,
        sub_email: r.sub_email,
        gc_company_name: r.gc_company_name,
        gc_email: r.gc_email,
        has_file: Boolean(r.certificate_key),
        file_name: r.certificate_name,
        file_size: r.certificate_size,
        review_source: reviewSource,
        review_insured: reviewInsured,
        review_producer: reviewProducer,
        review_policy_count: reviewPolicies,
        review_limit_count: reviewLimits,
        ai_pending: reviewSource === 'ocr' || reviewSource === 'mixed',
        is_expired: daysLeft !== null && daysLeft < 0,
        insurer_is_parent: isHoldingCompany(r.carrier),
        insured_match: (() => {
          const ins = normCompany(reviewInsured); const sub = normCompany(r.sub_company_name)
          return ins && sub ? (ins === sub || ins.includes(sub) || sub.includes(ins)) : null
        })(),
        review_details: parsedReview,
      }
    })
    const [cntPending, cntCompliant, cntRevision, cntRejected, cntNoFile, cntAiPending] = await Promise.all([
      dbGet<{ c: number }>("SELECT COUNT(*) AS c FROM cois WHERE status = 'pending_review'"),
      dbGet<{ c: number }>("SELECT COUNT(*) AS c FROM cois WHERE status = 'compliant'"),
      dbGet<{ c: number }>("SELECT COUNT(*) AS c FROM cois WHERE status = 'needs_revision'"),
      dbGet<{ c: number }>("SELECT COUNT(*) AS c FROM cois WHERE status = 'rejected'"),
      dbGet<{ c: number }>("SELECT COUNT(*) AS c FROM cois WHERE certificate_key IS NULL OR certificate_key = ''"),
      dbGet<{ c: number }>('SELECT COUNT(*) AS c FROM coi_field_reviews WHERE details_json IS NOT NULL'),
    ])
    const cntAll = { c: Number(cntPending?.c || 0) + Number(cntCompliant?.c || 0) + Number(cntRevision?.c || 0) + Number(cntRejected?.c || 0) }
    res.json({
      items,
      counts: {
        pending: Number(cntPending?.c || 0),
        all: Number(cntAll?.c || 0),
        compliant: Number(cntCompliant?.c || 0),
        needs_revision: Number(cntRevision?.c || 0),
        rejected: Number(cntRejected?.c || 0),
        no_file: Number(cntNoFile?.c || 0),
        ai_checked: Number(cntAiPending?.c || 0),
        ai_pending: Number(cntAiPending?.c || 0),
      },
    })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Mark a COI as validated (compliant) and human-verified
adminRouter.post('/cois/:id/validate', requireAdmin, async (req, res) => {
  try {
    const { notes } = req.body || {}
    const now = new Date().toISOString()
    const target = await dbGet<CoiRow>('SELECT * FROM cois WHERE id = ?', [req.params.id])
    if (!target) return res.status(404).json({ error: 'COI not found' })
    const exp = parseAnyDate(target.expiration_date)
    if (exp && exp.getTime() < Date.now()) {
      return res.status(400).json({ error: 'This certificate has expired and cannot be validated' })
    }
    await dbRun(
      `UPDATE cois SET status = 'compliant', review_date = ?, verified_by_safecoi_at = ?, reviewer_notes = COALESCE(?, reviewer_notes), updated_at = ?
       WHERE id = ?`,
      [now, now, notes ?? null, now, req.params.id],
    )
    // Also resolve any pending verification request for this certificate
    await dbRun(
      `UPDATE coi_verification_requests SET status = 'verified', reviewer_notes = COALESCE(?, reviewer_notes),
       time_spent_minutes = CASE WHEN time_spent_minutes = 0 THEN 15 ELSE time_spent_minutes END,
       verified_at = ?, updated_at = ? WHERE coi_id = ? AND status = 'pending'`,
      [notes ?? null, now, now, req.params.id]
    )
    const rev = await dbGet<{ details_json: string }>('SELECT details_json FROM coi_field_reviews WHERE coi_id = ?', [req.params.id])
    if (rev?.details_json) {
      try {
        const d = JSON.parse(rev.details_json)
        if (d.source === 'ocr' || d.source === 'mixed') {
          d.source = 'manual'
          await dbRun('UPDATE coi_field_reviews SET details_json = ? WHERE coi_id = ?', [JSON.stringify(d), req.params.id])
          await dbRun(
            `INSERT INTO coi_field_review_versions (coi_id, revision) VALUES (?, ?)
             ON CONFLICT(coi_id) DO UPDATE SET revision = excluded.revision`,
            [req.params.id, randomUUID()],
          )
        }
      } catch {}
    }
    const coi = await dbGet<CoiRow>('SELECT * FROM cois WHERE id = ?', [req.params.id])
    res.json({ coi })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

adminRouter.delete('/cois/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await adminDeleteCOI(req.params.id)
    if (!deleted) return res.status(404).json({ error: 'COI not found' })
    res.json({ success: true, id: req.params.id })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Trigger AI extraction/validation on a COI
adminRouter.post('/cois/:id/extract', requireAdmin, async (req, res) => {
  try {
    const target = await dbGet<CoiRow>('SELECT * FROM cois WHERE id = ?', [req.params.id])
    if (!target) return res.status(404).json({ error: 'COI not found' })
    if (!target.certificate_key) return res.status(400).json({ error: 'This certificate has no stored file to extract' })
    const { getFileBuffer } = await import('../services/storage.ts')
    const { tryAnalyzeCoiDocument, isOcrConfigured } = await import('../services/aiExtract.ts')
    if (!isOcrConfigured()) return res.status(503).json({ error: 'AI extraction service is not configured (OPENAI_API_KEY missing)' })
    const buffer = await getFileBuffer(target.certificate_key)
    if (!buffer) return res.status(502).json({ error: 'Could not fetch the stored certificate' })
    const { normalizeImage, isTextractCompatible } = await import('../services/imageFormat.ts')
    const norm = await normalizeImage(buffer)
    if (!norm || !isTextractCompatible(norm.mime)) return res.status(400).json({ error: 'Unsupported file format' })
    const r = await tryAnalyzeCoiDocument(norm.buffer)
    if (!r.ok || !r.fields) return res.status(502).json({ error: r.error || 'The AI could not extract fields from this document' })
    const { saveExtractedReview } = await import('./coiFields.ts')
    const ok = await saveExtractedReview(target.id, target.certificate_key, r.fields, { overwrite: true })
    if (!ok) return res.status(500).json({ error: 'Could not save the extracted fields — please try again' })
    res.json({ success: true, fields: r.fields })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Set arbitrary status (needs_revision, rejected, pending_review, compliant)
adminRouter.put('/cois/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status, notes } = req.body || {}
    if (!['compliant', 'needs_revision', 'rejected', 'pending_review'].includes(status)) {
      return res.status(400).json({ error: 'status must be compliant, needs_revision, rejected, or pending_review' })
    }
    const now = new Date().toISOString()
    const target = await dbGet<CoiRow>('SELECT * FROM cois WHERE id = ?', [req.params.id])
    if (!target) return res.status(404).json({ error: 'COI not found' })
    await dbRun(
      `UPDATE cois SET status = ?, review_date = ?, reviewer_notes = COALESCE(?, reviewer_notes), updated_at = ?
       WHERE id = ?`,
      [status, now, notes ?? null, now, req.params.id],
    )
    res.json({ success: true })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Get a short-lived view URL for the certificate file
adminRouter.get('/cois/:id/certificate-url', requireAdmin, async (req, res) => {
  try {
    const target = await dbGet<CoiRow>('SELECT certificate_key FROM cois WHERE id = ?', [req.params.id])
    if (!target?.certificate_key) return res.status(404).json({ error: 'No certificate file for this COI' })
    const { getFileViewUrl } = await import('../services/storage.ts')
    const url = await getFileViewUrl(target.certificate_key)
    res.json({ url })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Batch validate up to 50 COIs
adminRouter.post('/cois/batch-validate', requireAdmin, async (req, res) => {
  try {
    const { ids } = req.body || {}
    if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids array required' })
    const slice = ids.slice(0, 50)
    const now = new Date().toISOString()
    for (const id of slice) {
      await dbRun(`UPDATE cois SET status = 'compliant', review_date = ?, updated_at = ? WHERE id = ?`, [now, now, id])
      try {
        const rev = await dbGet<{ details_json: string }>('SELECT details_json FROM coi_field_reviews WHERE coi_id = ?', [id])
        if (rev?.details_json) {
          const d = JSON.parse(rev.details_json)
          if (d.source === 'ocr' || d.source === 'mixed') {
            d.source = 'manual'
            await dbRun('UPDATE coi_field_reviews SET details_json = ? WHERE coi_id = ?', [JSON.stringify(d), id])
            await dbRun(
              `INSERT INTO coi_field_review_versions (coi_id, revision) VALUES (?, ?)
               ON CONFLICT(coi_id) DO UPDATE SET revision = excluded.revision`,
              [id, randomUUID()],
            )
          }
        }
      } catch {}
    }
    res.json({ validated: slice.length })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Batch AI extract up to 10 COIs
adminRouter.post('/cois/batch-extract', requireAdmin, async (req, res) => {
  try {
    const { ids } = req.body || {}
    if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids array required' })
    const slice = ids.slice(0, 10)
    const { getFileBuffer } = await import('../services/storage.ts')
    const { tryAnalyzeCoiDocument, isOcrConfigured } = await import('../services/aiExtract.ts')
    if (!isOcrConfigured()) return res.status(503).json({ error: 'AI extraction service is not configured' })
    const { normalizeImage, isTextractCompatible } = await import('../services/imageFormat.ts')
    const { saveExtractedReview } = await import('./coiFields.ts')
    const results: Array<{ id: string; ok: boolean; error?: string }> = []
    for (const id of slice) {
      try {
        const target = await dbGet<CoiRow>('SELECT certificate_key FROM cois WHERE id = ?', [id])
        if (!target?.certificate_key) { results.push({ id, ok: false, error: 'no file' }); continue }
        const buffer = await getFileBuffer(target.certificate_key)
        if (!buffer) { results.push({ id, ok: false, error: 'file fetch failed' }); continue }
        const norm = await normalizeImage(buffer)
        if (!norm || !isTextractCompatible(norm.mime)) { results.push({ id, ok: false, error: 'unsupported format' }); continue }
        const r = await tryAnalyzeCoiDocument(norm.buffer)
        if (!r.ok || !r.fields) { results.push({ id, ok: false, error: r.error || 'extraction failed' }); continue }
        const ok = await saveExtractedReview(id, target.certificate_key, r.fields, { overwrite: true })
        results.push({ id, ok: Boolean(ok) })
      } catch (e: any) {
        results.push({ id, ok: false, error: e?.message || 'failed' })
      }
    }
    res.json({ results })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Dedicated COI review screen data
adminRouter.get('/cois/:id/review', requireAdmin, async (req, res) => {
  try {
    const row = await dbGet<any>(
      `SELECT c.*, s.company_name AS sub_company_name, s.trade, s.email AS sub_email,
              gc.name AS gc_company_name, u_gc.email AS gc_email
       FROM cois c
       LEFT JOIN subcontractors s ON s.id = c.subcontractor_id
       LEFT JOIN companies gc ON gc.owner_user_id = c.owner_gc_user_id
       LEFT JOIN users u_gc ON u_gc.id = c.owner_gc_user_id
       WHERE c.id = ?`,
      [req.params.id],
    )
    if (!row) return res.status(404).json({ error: 'COI not found' })
    let extracted: any = null
    const rev = await dbGet<{ details_json: string; source_tag: string }>(
      'SELECT details_json, source_tag FROM coi_field_reviews WHERE coi_id = ?',
      [row.id],
    )
    if (rev?.details_json) try { extracted = JSON.parse(rev.details_json) } catch {}
    const { getFileViewUrl } = await import('../services/storage.ts')
    let certUrl: string | null = null; if (row.certificate_key) { try { certUrl = await getFileViewUrl(row.certificate_key) } catch {} }
    const checks: Array<{ name: string; value: string; result: 'pass' | 'warn' | 'fail' }> = []
    const insNorm = normCompany(extracted?.insured?.name)
    const subNorm = normCompany(row.sub_company_name)
    const insMatch = insNorm && subNorm ? (insNorm === subNorm || insNorm.includes(subNorm) || subNorm.includes(insNorm)) : null
    checks.push({
      name: 'Insured matches subcontractor',
      value: extracted?.insured?.name ? `${extracted.insured.name} · ${row.sub_company_name}` : 'No insured name extracted',
      result: insMatch === null ? 'warn' : insMatch ? 'pass' : 'fail',
    })
    const isParent = isHoldingCompany(row.carrier)
    checks.push({
      name: 'Issuing insurer',
      value: row.carrier || '—',
      result: isParent ? 'warn' : row.carrier ? 'pass' : 'fail',
    })
    const exp = parseAnyDate(row.expiration_date)
    const eff = parseAnyDate(row.effective_date)
    const daysLeft = exp ? Math.ceil((exp.getTime() - Date.now()) / 86400000) : null
    checks.push({
      name: 'Policy dates',
      value: `${row.effective_date || '—'} → ${row.expiration_date || '—'}`,
      result: !exp ? 'fail' : daysLeft! < 0 ? 'fail' : daysLeft! <= 30 ? 'warn' : 'pass',
    })
    const limits = (extracted?.policies || []).flatMap((p: any) => p.limits || [])
    checks.push({
      name: 'Limits stated',
      value: limits.length ? `${limits.length} limit line${limits.length > 1 ? 's' : ''}` : 'No limits extracted',
      result: limits.length ? 'pass' : 'warn',
    })
    const passes = checks.filter((c) => c.result === 'pass').length
    const fails = checks.filter((c) => c.result === 'fail').length
    const score = Math.max(0, Math.min(100, Math.round((passes / Math.max(1, checks.length)) * 100) - fails * 10))
    res.json({ coi: row, extracted, certUrl, checks, score, policy_expired: daysLeft !== null && daysLeft < 0 })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})
adminRouter.post('/cois/:id/decision', requireAdmin, async (req, res) => {
  try {
    const { decision, notes } = req.body || {}
    if (!['compliant', 'needs_revision', 'rejected'].includes(decision))
      return res.status(400).json({ error: 'Invalid decision' })
    await dbRun(
      `UPDATE cois SET status = ?, reviewer_notes = ?, review_date = ? WHERE id = ?`,
      [decision, notes || null, new Date().toISOString().slice(0, 10), req.params.id],
    )
    res.json({ success: true })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})


// ---------------- Articles (SEO field guides) ----------------
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const articleCreateSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(150).regex(slugRegex, 'slug must be kebab-case (e.g. "my-article-title")'),
  description: z.string().min(1).max(500),
  tag: z.string().min(1).max(60),
  reading_time_min: z.number().int().min(1).max(60).default(6),
  body_html: z.string().min(1),
  og_image_url: z.string().url().nullable().optional(),
  status: z.enum(['published', 'draft']).default('published'),
  position: z.number().int().min(0).optional(),
})
const articleUpdateSchema = articleCreateSchema.partial()

adminRouter.get('/articles', requireAdmin, async (_req, res) => {
  try {
    const rows = await dbAll(
      `SELECT id, slug, title, description, tag, reading_time_min, status, position,
              published_at, created_at, updated_at
       FROM articles
       ORDER BY position ASC, updated_at DESC`
    )
    res.json({ articles: rows })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

adminRouter.get('/articles/:id', requireAdmin, async (req, res) => {
  try {
    const row = await dbGet('SELECT * FROM articles WHERE id = ?', [req.params.id])
    if (!row) return res.status(404).json({ error: 'Article not found' })
    res.json({ article: row })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

adminRouter.post('/articles', requireAdmin, async (req, res) => {
  try {
    const parsed = articleCreateSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid body' })
    const { title, slug, description, tag, reading_time_min, body_html, og_image_url, status, position } = parsed.data
    const taken = await dbGet('SELECT id FROM articles WHERE slug = ?', [slug])
    if (taken) return res.status(409).json({ error: 'An article with this slug already exists' })
    let pos = position
    if (pos === undefined) {
      const max = await dbGet<{ next_pos: number }>('SELECT COALESCE(MAX(position), -1) + 1 AS next_pos FROM articles')
      pos = max?.next_pos ?? 0
    }
    const id = randomUUID()
    const now = new Date().toISOString()
    const publishedAt = status === 'published' ? now : null
    await dbRun(
      `INSERT INTO articles (id, slug, title, description, tag, reading_time_min, body_html, og_image_url, status, position, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, slug, title, description, tag, reading_time_min, body_html, og_image_url || null, status, pos, publishedAt, now, now]
    )
    const row = await dbGet('SELECT * FROM articles WHERE id = ?', [id])
    res.status(201).json({ article: row })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

adminRouter.put('/articles/:id', requireAdmin, async (req, res) => {
  try {
    const existing = await dbGet<any>('SELECT * FROM articles WHERE id = ?', [req.params.id])
    if (!existing) return res.status(404).json({ error: 'Article not found' })
    const parsed = articleUpdateSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid body' })
    const d = parsed.data
    if (d.slug && d.slug !== existing.slug) {
      const taken = await dbGet('SELECT id FROM articles WHERE slug = ? AND id != ?', [d.slug, req.params.id])
      if (taken) return res.status(409).json({ error: 'An article with this slug already exists' })
    }
    const now = new Date().toISOString()
    const nextPublishedAt =
      d.status === 'published' && existing.status !== 'published' && !existing.published_at ? now : (existing.published_at || null)
    await dbRun(
      `UPDATE articles SET
         slug = ?, title = ?, description = ?, tag = ?, reading_time_min = ?,
         body_html = ?, og_image_url = ?, status = ?, position = ?,
         published_at = ?, updated_at = ?
       WHERE id = ?`,
      [
        d.slug ?? existing.slug,
        d.title ?? existing.title,
        d.description ?? existing.description,
        d.tag ?? existing.tag,
        d.reading_time_min ?? existing.reading_time_min,
        d.body_html ?? existing.body_html,
        d.og_image_url !== undefined ? (d.og_image_url || null) : existing.og_image_url,
        d.status ?? existing.status,
        d.position ?? existing.position,
        nextPublishedAt,
        now,
        req.params.id,
      ]
    )
    const row = await dbGet('SELECT * FROM articles WHERE id = ?', [req.params.id])
    res.json({ article: row })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

adminRouter.delete('/articles/:id', requireAdmin, async (req, res) => {
  try {
    const existing = await dbGet('SELECT id FROM articles WHERE id = ?', [req.params.id])
    if (!existing) return res.status(404).json({ error: 'Article not found' })
    await dbRun('DELETE FROM articles WHERE id = ?', [req.params.id])
    res.json({ success: true, deleted: req.params.id })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

const emailSettingsUpdateSchema = z.object({
  provider: z.enum(['gmail', 'smtp', 'postmark', 'sendgrid', 'simulated']).optional(),
  from_name: z.string().max(100).nullable().optional(),
  from_email: z.string().email().nullable().optional(),
  reply_to: z.string().email().nullable().optional(),
  smtp_host: z.string().max(255).nullable().optional(),
  smtp_port: z.number().int().min(1).max(65535).nullable().optional(),
  smtp_secure: z.number().int().min(0).max(1).nullable().optional(),
  smtp_user: z.string().max(255).nullable().optional(),
  smtp_pass: z.string().max(255).optional(),
  sending_enabled: z.number().int().min(0).max(1).optional(),
})

const testEmailSchema = z.object({
  to: z.string().email(),
})

function safeEmailSettings(cfg: EmailSettings) {
  const hasEnvPass = Boolean(process.env.SMTP_PASS && process.env.SMTP_PASS.length > 0)
  const hasDbPass = Boolean(cfg.smtp_pass && cfg.smtp_pass.length > 0)
  return {
    provider: cfg.provider,
    from_name: cfg.from_name,
    from_email: cfg.from_email,
    reply_to: cfg.reply_to,
    smtp_host: cfg.smtp_host,
    smtp_port: cfg.smtp_port,
    smtp_secure: cfg.smtp_secure,
    smtp_user: cfg.smtp_user,
    smtp_pass_configured: hasEnvPass || hasDbPass,
    smtp_pass_source: hasEnvPass ? 'env' : hasDbPass ? 'database' : 'none',
    sending_enabled: cfg.sending_enabled,
    last_test_to: cfg.last_test_to,
    last_test_at: cfg.last_test_at,
    last_test_status: cfg.last_test_status,
    last_test_error: cfg.last_test_error,
    updated_at: cfg.updated_at,
  }
}

adminRouter.get('/email-settings', requireAdmin, async (_req, res) => {
  try {
    const cfg = await getEmailSettings()
    res.json({
      settings: safeEmailSettings(cfg),
      status: {
        mode: emailMode(),
        real_configured: isRealEmailConfigured(),
        sending_enabled: Boolean(cfg.sending_enabled),
      },
    })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

adminRouter.put('/email-settings', requireAdmin, async (req, res) => {
  try {
    const parsed = emailSettingsUpdateSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid body' })
    const d = { ...parsed.data }
    // Treat empty string or the sentinel "__REDACTED__" as "do not change"
    if (d.smtp_pass === '' || d.smtp_pass === '__REDACTED__') {
      delete (d as any).smtp_pass
    }
    const updated = await saveEmailSettings(d)
    res.json({
      settings: safeEmailSettings(updated),
      status: {
        mode: emailMode(),
        real_configured: isRealEmailConfigured(),
        sending_enabled: Boolean(updated.sending_enabled),
      },
    })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

adminRouter.post('/email-settings/test', requireAdmin, async (req, res) => {
  try {
    const parsed = testEmailSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid body' })
    const result = await sendTestEmail(parsed.data.to)
    const cfg = await getEmailSettings()
    res.json({
      ...result,
      last_test: {
        to: cfg.last_test_to,
        at: cfg.last_test_at,
        status: cfg.last_test_status,
        error: cfg.last_test_error,
      },
    })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// List Verified COI queue
adminRouter.get('/verifications', requireAdmin, async (req, res) => {
  try {
    const { status, limit = 100, offset = 0 } = req.query as any
    let sql = `
      SELECT vr.id, vr.coi_id, vr.gc_user_id, vr.company_id, vr.status, vr.reviewer_notes,
             vr.time_spent_minutes, vr.verified_at, vr.fee_cents, vr.created_at, vr.updated_at,
             c.carrier, c.am_best_rating, c.policy_number, c.effective_date, c.expiration_date,
             c.certificate_key, c.certificate_name, c.certificate_url, c.verified_by_safecoi_at,
             s.company_name AS sub_company_name, s.trade, s.email AS sub_email, s.phone AS sub_phone, s.contact_person AS sub_contact,
             comp.name AS gc_company_name, u_gc.email AS gc_email
      FROM coi_verification_requests vr
      JOIN cois c ON c.id = vr.coi_id
      LEFT JOIN subcontractors s ON s.id = c.subcontractor_id
      LEFT JOIN companies comp ON comp.id = vr.company_id OR comp.owner_user_id = vr.gc_user_id
      LEFT JOIN users u_gc ON u_gc.id = vr.gc_user_id
    `
    const params: any[] = []
    if (status && status !== 'all') {
      sql += ' WHERE vr.status = ?'
      params.push(status)
    }
    sql += ' ORDER BY vr.created_at DESC LIMIT ? OFFSET ?'
    params.push(Number(limit) || 100, Number(offset) || 0)

    const requests = await dbAll(sql, params)
    const counts = await dbAll<{ status: string; count: number }>(
      'SELECT status, COUNT(*) AS count FROM coi_verification_requests GROUP BY status'
    )
    const countMap: Record<string, number> = { pending: 0, verified: 0, failed: 0, all: 0 }
    for (const row of counts) {
      countMap[row.status] = Number(row.count)
      countMap.all += Number(row.count)
    }

    res.json({ requests, counts: countMap })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Update a verification request (staff action: verified, failed, notes, time_spent)
adminRouter.put('/verifications/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { status, reviewer_notes, time_spent_minutes } = req.body || {}
    if (!['pending', 'verified', 'failed', 'in_review'].includes(status)) {
      return res.status(400).json({ error: 'status must be pending, verified, failed, or in_review' })
    }
    const target = await dbGet<any>('SELECT * FROM coi_verification_requests WHERE id = ?', [req.params.id])
    if (!target) return res.status(404).json({ error: 'Verification request not found' })

    const now = new Date().toISOString()
    const verifiedAt = status === 'verified' ? now : null

    await dbRun(
      `UPDATE coi_verification_requests
       SET status = ?, reviewer_notes = COALESCE(?, reviewer_notes),
           time_spent_minutes = COALESCE(?, time_spent_minutes),
           reviewer_user_id = ?, verified_at = COALESCE(?, verified_at), updated_at = ?
       WHERE id = ?`,
      [status, reviewer_notes ?? null, time_spent_minutes ?? null, req.user!.id, verifiedAt, now, req.params.id]
    )

    if (status === 'verified') {
      await dbRun(
        `UPDATE cois SET status = 'compliant', verified_by_safecoi_at = ?, reviewer_notes = COALESCE(?, reviewer_notes), updated_at = ?
         WHERE id = ?`,
        [now, reviewer_notes ?? null, now, target.coi_id]
      )
    } else if (status === 'failed') {
      await dbRun(
        `UPDATE cois SET status = 'needs_revision', reviewer_notes = COALESCE(?, reviewer_notes), updated_at = ?
         WHERE id = ?`,
        [reviewer_notes ?? null, now, target.coi_id]
      )
    }

    const updated = await dbGet('SELECT * FROM coi_verification_requests WHERE id = ?', [req.params.id])
    res.json({ request: updated })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Toggle Managed Compliance for a company
adminRouter.put('/companies/:id/managed-compliance', requireAdmin, async (req, res) => {
  try {
    const enabled = req.body?.enabled ? 1 : 0
    await dbRun('UPDATE companies SET has_managed_compliance = ? WHERE id = ?', [enabled, req.params.id])
    res.json({ success: true, has_managed_compliance: enabled === 1 })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})
