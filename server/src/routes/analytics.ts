import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import { dbRun, dbAll } from '../db/db.ts'
import { requireAdmin } from '../middleware/auth.ts'
import type { AuthRequest } from '../middleware/auth.ts'

export const analyticsRouter = express.Router()

// Track visitor variants and conversions for the 30-day Starter $29 vs $49 test
analyticsRouter.post('/price-test-event', async (req, res) => {
  try {
    const { variant, event, session_id, user_id } = req.body || {}
    const v = String(variant || '29')
    if (v !== '29' && v !== '49') {
      return res.status(400).json({ error: 'variant must be 29 or 49' })
    }
    const eventName = typeof event === 'string' && event.trim() ? event.trim().slice(0, 100) : 'impression'
    const id = uuidv4()
    const now = new Date().toISOString()
    await dbRun(
      `INSERT INTO price_test_events (id, variant, event_name, session_id, user_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, v, eventName, session_id ? String(session_id).slice(0, 100) : null, user_id ? String(user_id).slice(0, 100) : null, now]
    )
    res.json({ success: true })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Admin endpoint to view price test metrics
analyticsRouter.get('/price-test-summary', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await dbAll<{ variant: string; event_name: string; count: number }>(
      `SELECT variant, event_name, COUNT(*) AS count
       FROM price_test_events
       GROUP BY variant, event_name`
    )
    const summary: Record<string, Record<string, number>> = {
      '29': { impression: 0, cta_click: 0, signup: 0 },
      '49': { impression: 0, cta_click: 0, signup: 0 },
    }
    for (const r of rows) {
      if (summary[r.variant]) {
        summary[r.variant][r.event_name] = Number(r.count)
      }
    }
    res.json({ summary })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})
