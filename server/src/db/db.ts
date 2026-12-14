import type sqlite3 from 'sqlite3'
import pg from 'pg'
import path from 'path'
  import fs from 'fs'
  import { fileURLToPath } from 'url'
  import dotenv from 'dotenv'
  import { v4 as uuidv4 } from 'uuid'
  import { normalizeAmount, normalizeDate } from '../services/aiExtract.ts'
  dotenv.config()
  const __filename = fileURLToPath(import.meta.url)
  const __dirname = path.dirname(__filename)
  const DB_FILE =
  process.env.SQLITE_PATH ||
  (process.cwd().endsWith('server')
    ? path.resolve(process.cwd(), 'coi.db')
    : path.resolve(process.cwd(), 'server/coi.db'))
const DATABASE_URL = process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== ''
  ? process.env.DATABASE_URL.trim()
  : null

export const isPostgres = Boolean(DATABASE_URL && !DATABASE_URL.includes('your_') && DATABASE_URL.startsWith('postgres'))

let pgPool: pg.Pool | null = null
let sqliteDb: sqlite3.Database | null = null
// Keep an entire SQLite transaction exclusive on the shared connection, even
// across awaited calls. This also supports a :memory: database in tests.
let sqliteQueue: Promise<void> = Promise.resolve()

function withSqliteLock<T>(operation: () => Promise<T>): Promise<T> {
  const result = sqliteQueue.then(operation)
  sqliteQueue = result.then(() => undefined, () => undefined)
  return result
}

function sqliteRun(db: sqlite3.Database, sql: string, params: any[] = []): Promise<{ lastID?: number; changes?: number }> {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err)
      resolve({ lastID: this.lastID, changes: this.changes })
    })
  })
}

export const PLAN_PRICES: Record<string, number> = {
  Free: 0,
  Starter: 29,
  Pro: 79,
  Business: 179,
  Enterprise: 0,
  Subcontractor: 0,
  // Legacy aliases
  'Free Demo': 0,
  'General Contractor': 29,
  'Pro GC': 79,
}

export const PLAN_ANNUAL_PRICES: Record<string, number> = {
  Free: 0,
  Starter: 290,
  Pro: 790,
  Business: 1790,
  Enterprise: 0,
  Subcontractor: 0,
  'Free Demo': 0,
  'General Contractor': 290,
  'Pro GC': 790,
}

export const PLAN_LIMITS: Record<string, { maxActiveSubs: number; maxUsers: number }> = {
  Free: { maxActiveSubs: 10, maxUsers: 1 },
  Starter: { maxActiveSubs: 50, maxUsers: 2 },
  Pro: { maxActiveSubs: 150, maxUsers: Infinity },
  Business: { maxActiveSubs: 400, maxUsers: Infinity },
  Enterprise: { maxActiveSubs: Infinity, maxUsers: Infinity },
  Subcontractor: { maxActiveSubs: 0, maxUsers: 1 },
  'Free Demo': { maxActiveSubs: 10, maxUsers: 1 },
  'General Contractor': { maxActiveSubs: 50, maxUsers: 2 },
  'Pro GC': { maxActiveSubs: 150, maxUsers: Infinity },
}

export function planToMRR(plan: string, legacyPrice?: number | null): number {
  if (legacyPrice != null && Number.isFinite(legacyPrice) && legacyPrice > 0) {
    return Number(legacyPrice)
  }
  if (plan === 'Subcontractor' || plan === 'Free' || plan === 'Free Demo' || plan === 'Enterprise') return 0
  return PLAN_PRICES[plan] ?? 29
}

function getPgPool(): pg.Pool {
  if (!pgPool) {
    pgPool = new pg.Pool({
      connectionString: DATABASE_URL!,
      ssl: DATABASE_URL!.includes('railway') || process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : undefined,
    })
  }
  return pgPool
}

async function getSqlite(): Promise<sqlite3.Database> {
  const sqlite3 = (await import('sqlite3')).default
  return new Promise((resolve, reject) => {
    if (sqliteDb) return resolve(sqliteDb)
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true })
    const db = new (sqlite3.verbose().Database)(DB_FILE, (err) => {
      if (err) return reject(err)
      sqliteDb = db
      sqliteDb.run('PRAGMA foreign_keys = ON;')
      resolve(sqliteDb)
    })
  })
}

function toPgSql(sql: string): string {
  let i = 1
  return sql.replace(/\?/g, () => `$${i++}`)
}

export async function dbRun(sql: string, params: any[] = []): Promise<{ lastID?: number; changes?: number }> {
  if (isPostgres) {
    const res = await getPgPool().query(toPgSql(sql), params)
    return { changes: res.rowCount ?? 0 }
  }
  return withSqliteLock(async () => sqliteRun(await getSqlite(), sql, params))
}

export async function dbGet<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
  if (isPostgres) {
    const res = await getPgPool().query(toPgSql(sql), params)
    return res.rows[0] as T | undefined
  }
  return withSqliteLock(async () => {
    const db = await getSqlite()
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) return reject(err)
        resolve(row as T | undefined)
      })
    })
  })
}

export async function dbAll<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  if (isPostgres) {
    const res = await getPgPool().query(toPgSql(sql), params)
    return res.rows as T[]
  }
  return withSqliteLock(async () => {
    const db = await getSqlite()
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) return reject(err)
        resolve((rows || []) as T[])
      })
    })
  })
}

export async function dbExec(sql: string): Promise<void> {
  if (isPostgres) {
    await getPgPool().query(sql)
    return
  }
  return withSqliteLock(async () => {
    const db = await getSqlite()
    return new Promise((resolve, reject) => {
      db.exec(sql, (err) => (err ? reject(err) : resolve()))
    })
  })
}

// All transaction statements must use this adapter, never dbRun/dbGet: on
// SQLite those helpers are queued separately and would deadlock or interleave.
export type DbTransaction = {
  get<T = any>(sql: string, params?: any[]): Promise<T | undefined>
  run(sql: string, params?: any[]): Promise<{ changes: number }>
}

// Every connection flow locks all known users in the same bytewise JS order,
// before locking any settings, profile, intent, QR token or connection rows.
// Non-locking lookups used to discover ids must be validated again afterward.
export async function lockConnectionUsers(tx: DbTransaction, ids: string[]) {
  const users = new Map<string, { id: string; role: string; email: string; name: string; company_name: string | null }>()
  for (const id of [...new Set(ids)].sort()) {
    const user = await tx.get<{ id: string; role: string; email: string; name: string; company_name: string | null }>(
      `SELECT id, role, email, name, company_name FROM users WHERE id = ?${isPostgres ? ' FOR UPDATE' : ''}`, [id])
    if (user) users.set(id, user)
  }
  return users
}

// Callbacks must contain only transactional database work: on PostgreSQL a
// deadlock/serialization abort re-executes the entire callback from BEGIN.
export async function withTransaction<T>(operation: (tx: DbTransaction) => Promise<T>): Promise<T> {
  if (isPostgres) {
    for (let attempt = 0; ; attempt++) {
      const client = await getPgPool().connect()
      let discard = false
      try {
        await client.query('BEGIN')
        const tx: DbTransaction = {
          get: async <R = any>(sql: string, params: any[] = []) => (await client.query(toPgSql(sql), params)).rows[0] as R | undefined,
          run: async (sql, params = []) => ({ changes: (await client.query(toPgSql(sql), params)).rowCount ?? 0 }),
        }
        const result = await operation(tx)
        await client.query('COMMIT')
        return result
      } catch (error: any) {
        try { await client.query('ROLLBACK') } catch { discard = true }
        // Only PostgreSQL-confirmed transaction aborts are safe to retry;
        // never retry unknown commit/connection failures or failed rollback.
        if (discard || !['40P01', '40001'].includes(error?.code) || attempt >= 2) throw error
      } finally {
        client.release(discard)
      }
      await new Promise(resolve => setTimeout(resolve, 5 * (attempt + 1)))
    }
  }
  return withSqliteLock(async () => {
    const db = await getSqlite()
    await sqliteRun(db, 'BEGIN IMMEDIATE')
    try {
      const tx: DbTransaction = {
        get: <R = any>(sql: string, params: any[] = []) => new Promise<R | undefined>((resolve, reject) => {
          db.get(sql, params, (err, row) => err ? reject(err) : resolve(row as R | undefined))
        }),
        run: async (sql, params = []) => ({ changes: (await sqliteRun(db, sql, params)).changes ?? 0 }),
      }
      const result = await operation(tx)
      await sqliteRun(db, 'COMMIT')
      return result
    } catch (error) {
      try { await sqliteRun(db, 'ROLLBACK') } catch { /* preserve original failure */ }
      throw error
    }
  })
}

// Delete the parent and its coverages together. The authorization predicate
// is part of the DELETE itself, not a check made before the write.
export async function deleteOwnedGcCOI(id: string, gcUserId: string): Promise<boolean> {
  const deleteSql = `DELETE FROM cois WHERE id = ? AND owner_gc_user_id = ?
    AND owner_sub_user_id IS NULL AND EXISTS (SELECT 1 FROM gc_sub_connections g
      WHERE g.subcontractor_id = cois.subcontractor_id AND g.gc_user_id = ?)`
  if (isPostgres) {
    const client = await getPgPool().connect()
    try {
      await client.query('BEGIN')
      const result = await client.query(toPgSql(deleteSql), [id, gcUserId, gcUserId])
      if (result.rowCount) await client.query('DELETE FROM coi_coverages WHERE coi_id = $1', [id])
      await client.query('COMMIT')
      return Boolean(result.rowCount)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }
  return withSqliteLock(async () => {
    const db = await getSqlite()
    await sqliteRun(db, 'BEGIN IMMEDIATE')
    try {
      const result = await sqliteRun(db, deleteSql, [id, gcUserId, gcUserId])
      if (result.changes) await sqliteRun(db, 'DELETE FROM coi_coverages WHERE coi_id = ?', [id])
      await sqliteRun(db, 'COMMIT')
      return Boolean(result.changes)
    } catch (error) {
      await sqliteRun(db, 'ROLLBACK')
      throw error
    }
  })
}

export async function initDatabase(): Promise<void> {
  console.log(`[db] Using ${isPostgres ? 'PostgreSQL' : 'SQLite'}`)

  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      first_name TEXT,
      last_name TEXT,
      phone TEXT,
      company_name TEXT,
      role TEXT DEFAULT 'gc',
      subcontractor_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS companies (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      plan TEXT DEFAULT 'General Contractor',
      mrr INTEGER DEFAULT 10,
      status TEXT DEFAULT 'active',
      owner_user_id TEXT,
      created_at TEXT NOT NULL,
      trial_ends_at TEXT
    );

    CREATE TABLE IF NOT EXISTS subcontractors (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      company_name TEXT NOT NULL,
      trade TEXT NOT NULL,
      contact_person TEXT,
      phone TEXT,
      email TEXT,
      address TEXT,
      notes TEXT,
      website TEXT,
      status TEXT DEFAULT 'pending_review',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gc_sub_connections (
      gc_user_id TEXT NOT NULL,
      subcontractor_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY(gc_user_id, subcontractor_id)
    );
    CREATE INDEX IF NOT EXISTS idx_gc_sub_connections_sub ON gc_sub_connections(subcontractor_id);

    CREATE TABLE IF NOT EXISTS cois (
      id TEXT PRIMARY KEY,
      subcontractor_id TEXT NOT NULL,
      owner_gc_user_id TEXT,
      owner_sub_user_id TEXT,
      carrier TEXT NOT NULL,
      am_best_rating TEXT,
      policy_number TEXT,
      effective_date TEXT NOT NULL,
      expiration_date TEXT NOT NULL,
      status TEXT DEFAULT 'pending_review',
      reviewer_notes TEXT,
      review_date TEXT,
      certificate_url TEXT,
      certificate_key TEXT,
      certificate_name TEXT,
      certificate_size INTEGER,
      certificate_mime TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coi_coverages (
      id TEXT PRIMARY KEY,
      coi_id TEXT NOT NULL,
      type TEXT NOT NULL,
      per_occurrence_limit TEXT,
      aggregate_limit TEXT,
      additional_insured INTEGER DEFAULT 0,
      waiver_of_subrogation INTEGER DEFAULT 0,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      name TEXT NOT NULL,
      code TEXT,
      address TEXT,
      client_name TEXT,
      client_email TEXT,
      start_date TEXT,
      end_date TEXT,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS project_subcontractors (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      subcontractor_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(project_id, subcontractor_id)
    );

    CREATE TABLE IF NOT EXISTS client_share_links (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      expires_at TEXT,
      created_at TEXT NOT NULL,
      access_count INTEGER DEFAULT 0,
      last_accessed_at TEXT,
      note TEXT
    );

    CREATE TABLE IF NOT EXISTS upload_requests (
      id TEXT PRIMARY KEY,
      subcontractor_id TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      requested_by_email TEXT,
      message TEXT,
      expires_at TEXT,
      used INTEGER DEFAULT 0,
      used_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS email_logs (
      id TEXT PRIMARY KEY,
      to_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT,
      type TEXT,
      status TEXT DEFAULT 'simulated',
      sent_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sub_email_logs (
      email_log_id TEXT PRIMARY KEY,
      subcontractor_id TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sub_email_logs_sub ON sub_email_logs(subcontractor_id);

    CREATE TABLE IF NOT EXISTS gc_settings (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      company_name TEXT,
      license_number TEXT,
      address TEXT,
      phone TEXT,
      email TEXT,
      logo_url TEXT,
      additional_insured_wording TEXT,
      required_gl_limit TEXT,
      required_auto_limit TEXT,
      required_wc_limit TEXT,
      required_umbrella_limit TEXT,
      expiration_warning_days INTEGER DEFAULT 30,
      invite_code TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_subcontractors_trade ON subcontractors(trade);
    CREATE INDEX IF NOT EXISTS idx_cois_subcontractor ON cois(subcontractor_id);
    CREATE INDEX IF NOT EXISTS idx_cois_expiration ON cois(expiration_date);
    CREATE INDEX IF NOT EXISTS idx_cois_status ON cois(status);
    CREATE INDEX IF NOT EXISTS idx_share_links_token ON client_share_links(token);
    CREATE TABLE IF NOT EXISTS user_phones (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      phone TEXT NOT NULL,
      label TEXT DEFAULT 'mobile',
      is_primary INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_user_phones_user ON user_phones(user_id);
    CREATE INDEX IF NOT EXISTS idx_upload_requests_token ON upload_requests(token);
    CREATE TABLE IF NOT EXISTS company_share_links (
      id TEXT PRIMARY KEY,
      gc_user_id TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      expires_at TEXT,
      created_at TEXT NOT NULL,
      access_count INTEGER DEFAULT 0,
      last_accessed_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_company_share_links_token ON company_share_links(token);
    CREATE INDEX IF NOT EXISTS idx_company_share_links_gc ON company_share_links(gc_user_id);
    CREATE TABLE IF NOT EXISTS articles (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      tag TEXT NOT NULL,
      reading_time_min INTEGER NOT NULL DEFAULT 6,
      body_html TEXT NOT NULL,
      og_image_url TEXT,
      status TEXT NOT NULL DEFAULT 'published',
      position INTEGER NOT NULL DEFAULT 0,
      published_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_articles_status_pos ON articles(status, position);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
    CREATE TABLE IF NOT EXISTS agent_api_keys (
      id TEXT PRIMARY KEY,
      key_hash TEXT UNIQUE NOT NULL,
      key_prefix TEXT NOT NULL,
      name TEXT NOT NULL,
      scopes TEXT NOT NULL DEFAULT 'coi:confirm',
      created_by_user_id TEXT,
      last_used_at TEXT,
      revoked_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_agent_api_keys_hash ON agent_api_keys(key_hash);
    CREATE TABLE IF NOT EXISTS coi_confirmations (
      id TEXT PRIMARY KEY,
      coi_id TEXT NOT NULL,
      channel TEXT NOT NULL,
      target TEXT NOT NULL DEFAULT 'agency',
      recipient TEXT,
      status TEXT NOT NULL DEFAULT 'queued',
      result_notes TEXT,
      answers_json TEXT,
      recording_url TEXT,
      agent_id TEXT,
      verified_policies_json TEXT,
      provider_payload_json TEXT,
      created_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_coi_confirmations_coi ON coi_confirmations(coi_id);
    CREATE INDEX IF NOT EXISTS idx_coi_confirmations_status ON coi_confirmations(status);
    CREATE TABLE IF NOT EXISTS email_settings (
      id TEXT PRIMARY KEY DEFAULT 'default',
      provider TEXT NOT NULL DEFAULT 'gmail',
      from_name TEXT,
      from_email TEXT,
      reply_to TEXT,
      smtp_host TEXT,
      smtp_port INTEGER,
      smtp_secure INTEGER DEFAULT 0,
      smtp_user TEXT,
      smtp_pass TEXT,
      sending_enabled INTEGER DEFAULT 0,
      last_test_to TEXT,
      last_test_at TEXT,
      last_test_status TEXT,
      last_test_error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS plan_features (
      id TEXT PRIMARY KEY,
      feature_key TEXT NOT NULL,
      plan TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      UNIQUE(feature_key, plan)
    );
    CREATE TABLE IF NOT EXISTS company_feature_overrides (
      company_id TEXT NOT NULL,
      feature_key TEXT NOT NULL,
      enabled INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (company_id, feature_key)
    );
    CREATE TABLE IF NOT EXISTS coi_verification_requests (
      id TEXT PRIMARY KEY,
      coi_id TEXT NOT NULL,
      gc_user_id TEXT NOT NULL,
      company_id TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      reviewer_user_id TEXT,
      reviewer_notes TEXT,
      time_spent_minutes INTEGER DEFAULT 0,
      verified_at TEXT,
      fee_cents INTEGER DEFAULT 800,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_coi_verif_req_coi ON coi_verification_requests(coi_id);
    CREATE INDEX IF NOT EXISTS idx_coi_verif_req_status ON coi_verification_requests(status);
    CREATE TABLE IF NOT EXISTS price_test_events (
      id TEXT PRIMARY KEY,
      variant TEXT NOT NULL,
      event_name TEXT NOT NULL,
      session_id TEXT,
      user_id TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_price_test_events_variant ON price_test_events(variant);
  `

  await dbExec(schema)
  // Serialize this new migration across processes as well as within the
  // SQLite connection. Concurrent PostgreSQL CREATE TABLE IF NOT EXISTS can
  // otherwise race in system catalogs. No legacy links imply consent.
  await withTransaction(async tx => {
    if (isPostgres) await tx.get('SELECT pg_advisory_xact_lock(736628415)')
    // Review data is separate from compliance fields and follows the COI's
    // lifecycle. The tag is a digest, never the document key or a stored URL.
    await tx.run(`CREATE TABLE IF NOT EXISTS coi_field_reviews (
      coi_id TEXT PRIMARY KEY REFERENCES cois(id) ON DELETE CASCADE,
      source_tag TEXT NOT NULL,
      details_json TEXT NOT NULL
    )`)
    // Independent write tokens prevent content ABA and preserve existing reviews
    // without altering or backfilling any legacy rows.
    await tx.run(`CREATE TABLE IF NOT EXISTS coi_field_review_versions (
      coi_id TEXT PRIMARY KEY REFERENCES cois(id) ON DELETE CASCADE,
      revision TEXT NOT NULL
    )`)
    await tx.run(`CREATE TABLE IF NOT EXISTS sub_connection_qr_tokens (
      token_hash TEXT PRIMARY KEY,
      issuer_user_id TEXT NOT NULL,
      subcontractor_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      redeemed_by_gc_user_id TEXT,
      redeemed_at TEXT,
      revoked_at TEXT
    )`)
    await tx.run('CREATE INDEX IF NOT EXISTS idx_sub_connection_qr_issuer ON sub_connection_qr_tokens(issuer_user_id)')
    // A disconnect advances the owner's monotonic generation even if a future
    // reconnect removes the original row. Tickets never rely on timestamps.
    await tx.run(`CREATE TABLE IF NOT EXISTS sub_join_versions (
      user_id TEXT PRIMARY KEY, version INTEGER NOT NULL
    )`)
    await tx.run(`CREATE TABLE IF NOT EXISTS sub_join_intents (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, session_hash TEXT NOT NULL,
      gc_user_id TEXT NOT NULL, gc_settings_id TEXT NOT NULL, invite_code TEXT NOT NULL,
      version INTEGER NOT NULL, expires_at TEXT NOT NULL
    )`)
    await tx.run('CREATE INDEX IF NOT EXISTS idx_sub_join_intents_expiry ON sub_join_intents(expires_at)')
    await tx.run(`CREATE TABLE IF NOT EXISTS plan_changes (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL,
      from_plan TEXT,
      to_plan TEXT NOT NULL,
      changed_by TEXT,
      reason TEXT,
      changed_at TEXT NOT NULL
    )`)
    await tx.run('CREATE INDEX IF NOT EXISTS idx_plan_changes_company ON plan_changes(company_id)')
  })
  console.log('[db] Schema initialized successfully')

  // A connection alone does not establish ownership. In particular, leave
  // existing rows unowned rather than guessing which user created them.
  for (const column of ['owner_gc_user_id', 'owner_sub_user_id']) {
    if (isPostgres) {
      await dbRun(`ALTER TABLE cois ADD COLUMN IF NOT EXISTS ${column} TEXT`)
    } else {
      const columns = await dbAll<{ name: string }>('PRAGMA table_info(cois)')
      if (!columns.some((entry) => entry.name === column)) {
        try {
          await dbRun(`ALTER TABLE cois ADD COLUMN ${column} TEXT`)
        } catch (error) {
          // Another process may have completed the same migration. Do not
          // suppress unrelated schema or database errors.
          const current = await dbAll<{ name: string }>('PRAGMA table_info(cois)')
          if (!current.some((entry) => entry.name === column)) throw error
        }
      }
    }
  }
  if (isPostgres) {
    await dbRun(`ALTER TABLE subcontractors ADD COLUMN IF NOT EXISTS is_company INTEGER DEFAULT 0`)
    await dbRun(`ALTER TABLE cois ADD COLUMN IF NOT EXISTS is_company_coi INTEGER DEFAULT 0`)
  } else {
    for (const [tbl, col, def] of [
      ['subcontractors', 'is_company', 'INTEGER DEFAULT 0'],
      ['cois', 'is_company_coi', 'INTEGER DEFAULT 0'],
    ] as const) {
      const columns = await dbAll<{ name: string }>(`PRAGMA table_info(${tbl})`)
      if (!columns.some((entry) => entry.name === col)) {
        try {
          await dbRun(`ALTER TABLE ${tbl} ADD COLUMN ${col} ${def}`)
        } catch (error) {
          const current = await dbAll<{ name: string }>(`PRAGMA table_info(${tbl})`)
          if (!current.some((entry) => entry.name === col)) throw error
        }
      }
    }
  }

  try {
    await dbRun('ALTER TABLE users ADD COLUMN subcontractor_id TEXT')
  } catch {}
  try {
    await dbRun('ALTER TABLE users ADD COLUMN first_name TEXT')
  } catch {}
  try {
    await dbRun('ALTER TABLE users ADD COLUMN last_name TEXT')
  } catch {}
  try {
    await dbRun('ALTER TABLE users ADD COLUMN phone TEXT')
  } catch {}
  try {
    await dbRun('ALTER TABLE gc_settings ADD COLUMN invite_code TEXT')
  } catch {}
  try {
    await dbRun('ALTER TABLE subcontractors ADD COLUMN website TEXT')
  } catch {}
  try {
    if (isPostgres) {
      await dbRun('ALTER TABLE companies ADD COLUMN IF NOT EXISTS is_test INTEGER DEFAULT 0')
    } else {
      await dbRun('ALTER TABLE companies ADD COLUMN is_test INTEGER DEFAULT 0')
    }
  } catch {}
  try {
    // 1.7 Auto-flag test & demo companies
    await dbRun(`UPDATE companies SET is_test = 1 WHERE id IN (
      SELECT c.id FROM companies c
      LEFT JOIN users u ON u.id = c.owner_user_id
      WHERE u.email LIKE '%.demo' OR u.email LIKE '%.test' OR u.role = 'admin'
         OR LOWER(c.name) LIKE '%demo%' OR LOWER(c.name) LIKE '%test%'
    ) AND (is_test IS NULL OR is_test = 0)`)
  } catch (e: any) {
    console.warn('[db] test-companies auto-flag warning:', e?.message)
  }

  try {
    for (const [col, def] of [
      ['legacy_price', 'REAL'],
      ['is_legacy', 'INTEGER DEFAULT 0'],
      ['billing_cycle', "TEXT DEFAULT 'monthly'"],
      ['auto_verify', 'INTEGER DEFAULT 0'],
      ['has_managed_compliance', 'INTEGER DEFAULT 0'],
      ['active_sub_limit', 'INTEGER'],
      ['trial_ends_at', 'TEXT'],
    ] as const) {
      if (isPostgres) {
        await dbRun(`ALTER TABLE companies ADD COLUMN IF NOT EXISTS ${col} ${def}`)
      } else {
        const columns = await dbAll<{ name: string }>('PRAGMA table_info(companies)')
        if (!columns.some((entry) => entry.name === col)) {
          try { await dbRun(`ALTER TABLE companies ADD COLUMN ${col} ${def}`) } catch {}
        }
      }
    }
    for (const [col, def] of [
      ['verified_by_safecoi_at', 'TEXT'],
      ['verified_by_user_id', 'TEXT'],
      ['verification_notes', 'TEXT'],
    ] as const) {
      if (isPostgres) {
        await dbRun(`ALTER TABLE cois ADD COLUMN IF NOT EXISTS ${col} ${def}`)
      } else {
        const columns = await dbAll<{ name: string }>('PRAGMA table_info(cois)')
        if (!columns.some((entry) => entry.name === col)) {
          try { await dbRun(`ALTER TABLE cois ADD COLUMN ${col} ${def}`) } catch {}
        }
      }
    }
    if (isPostgres) {
      await dbRun(`ALTER TABLE subcontractors ADD COLUMN IF NOT EXISTS is_archived INTEGER DEFAULT 0`)
    } else {
      const columns = await dbAll<{ name: string }>('PRAGMA table_info(subcontractors)')
      if (!columns.some((entry) => entry.name === 'is_archived')) {
        try { await dbRun('ALTER TABLE subcontractors ADD COLUMN is_archived INTEGER DEFAULT 0') } catch {}
      }
    }
  } catch (e: any) {
    console.warn('[db] pricing columns migration warning:', e?.message)
  }

  // Seed plan_features table if empty
  try {
    const existingFeatures = await dbGet<{ count: number }>('SELECT COUNT(*) AS count FROM plan_features')
    if (!existingFeatures || Number(existingFeatures.count) === 0) {
      const now = new Date().toISOString()
      for (const [featureKey, plansMap] of Object.entries(PLAN_FEATURES_MATRIX)) {
        for (const [plan, enabled] of Object.entries(plansMap)) {
          await dbRun(
            `INSERT INTO plan_features (id, feature_key, plan, enabled, created_at)
             VALUES (?, ?, ?, ?, ?)
             ON CONFLICT(feature_key, plan) DO UPDATE SET enabled = excluded.enabled`,
            [uuidv4(), featureKey, plan, enabled ? 1 : 0, now]
          )
        }
      }
    }
  } catch (e: any) {
    console.warn('[db] plan_features seed warning:', e?.message)
  }

  // Grandfather existing customers:
  // Customers already paying keep their current price for life on closest new plan
  try {
    await dbRun(
      `UPDATE companies SET plan = 'Starter', legacy_price = 10, is_legacy = 1, mrr = 10
       WHERE (plan = 'General Contractor' OR (mrr > 0 AND mrr <= 10))
         AND (is_legacy IS NULL OR is_legacy = 0)
         AND plan NOT IN ('Subcontractor', 'Free')`
    )
    await dbRun(
      `UPDATE companies SET plan = 'Pro', legacy_price = 29, is_legacy = 1, mrr = 29
       WHERE (plan = 'Pro GC' OR mrr = 29)
         AND (is_legacy IS NULL OR is_legacy = 0)
         AND plan NOT IN ('Subcontractor', 'Free')`
    )
    await dbRun(
      `UPDATE companies SET plan = 'Business', legacy_price = 59, is_legacy = 1, mrr = 59
       WHERE mrr = 59 AND (is_legacy IS NULL OR is_legacy = 0)`
    )
    await dbRun("UPDATE companies SET plan = 'Free', mrr = 0 WHERE plan = 'Free Demo'")

    // Send grandfathering notice email (recorded in email_logs)
    const legacyCompanies = await dbAll<{ id: string; name: string; plan: string; legacy_price: number; owner_user_id: string }>(
      'SELECT id, name, plan, legacy_price, owner_user_id FROM companies WHERE is_legacy = 1 AND legacy_price > 0'
    )
    for (const comp of legacyCompanies) {
      if (comp.owner_user_id) {
        const owner = await dbGet<{ email: string; name: string }>('SELECT email, name FROM users WHERE id = ?', [comp.owner_user_id])
        if (owner?.email) {
          const alreadyNotified = await dbGet<{ id: string }>(
            "SELECT id FROM email_logs WHERE to_email = ? AND subject LIKE '%Grandfathered pricing%' LIMIT 1",
            [owner.email]
          )
          if (!alreadyNotified) {
            await dbRun(
              `INSERT INTO email_logs (id, to_email, subject, body, type, status, sent_at)
               VALUES (?, ?, ?, ?, 'plan_notice', 'sent', ?)`,
              [
                uuidv4(),
                owner.email,
                'Important update to your SafeCOI account: Grandfathered pricing & new features',
                `Hello ${owner.name || 'there'},

We are updating SafeCOI plans to new tiers with expanded subcontractor limits and new features. As an existing customer, your current rate of $${comp.legacy_price}/month is locked in for life on your new ${comp.plan} plan.

Thank you for being an early partner,
The SafeCOI Team`,
                new Date().toISOString(),
              ]
            )
          }
        }
      }
    }
  } catch (e: any) {
    console.warn('[db] grandfathering migration warning:', e?.message)
  }

  try {
    const users = await dbAll('SELECT id, company_name, role, created_at FROM users WHERE company_name IS NOT NULL')
    for (const u of users) {
      const existing = await dbGet('SELECT id FROM companies WHERE name = ?', [u.company_name])
      if (!existing) {
        const plan = u.role === 'sub' ? 'Subcontractor' : 'General Contractor'
        await dbRun(
          `INSERT INTO companies (id, name, plan, mrr, status, owner_user_id, created_at)
           VALUES (?, ?, ?, ?, 'active', ?, ?)`,
          [uuidv4(), u.company_name, plan, planToMRR(plan), u.id, u.created_at || new Date().toISOString()]
        )
      }
    }
  } catch (e: any) {
    console.warn('[db] companies backfill warning:', e?.message)
  }
  try {
    // Normalize legacy 'verified' status to 'compliant' so each COI has exactly one status
    await dbRun("UPDATE cois SET status = 'compliant' WHERE status = 'verified'")
  } catch {}
  try {
    const rows = await dbAll<{ coi_id: string; details_json: string }>('SELECT coi_id, details_json FROM coi_field_reviews')
    for (const r of rows) {
      try {
        const d = JSON.parse(r.details_json)
        if (!Array.isArray(d?.policies)) continue
        let changed = false
        for (const p of d.policies) {
          if (p?.effectiveDate) { const f = normalizeDate(p.effectiveDate); if (f && f !== p.effectiveDate) { p.effectiveDate = f; changed = true } }
          if (p?.expirationDate) { const f = normalizeDate(p.expirationDate); if (f && f !== p.expirationDate) { p.expirationDate = f; changed = true } }
          for (const l of p?.limits || []) {
            if (l?.amount) {
              const f = normalizeAmount(l.amount)
              if (f && f !== l.amount) { l.amount = f; changed = true }
            }
          }
        }
        if (changed) {
          await dbRun('UPDATE coi_field_reviews SET details_json = ? WHERE coi_id = ?', [JSON.stringify(d), r.coi_id])
        }
      } catch {}
    }
  } catch (e: any) {
    console.warn('[db] limit amounts backfill warning:', e?.message)
  }
  try {
    for (const [tbl, col, def] of [
      ['cois', 'confirmed_via', 'TEXT'],
      ['cois', 'confirmed_at', 'TEXT'],
      ['cois', 'confirmed_notes', 'TEXT'],
    ] as const) {
      if (isPostgres) {
        await dbRun(`ALTER TABLE ${tbl} ADD COLUMN IF NOT EXISTS ${col} ${def}`)
      } else {
        const columns = await dbAll<{ name: string }>(`PRAGMA table_info(${tbl})`)
        if (!columns.some((entry) => entry.name === col)) {
          try {
            await dbRun(`ALTER TABLE ${tbl} ADD COLUMN ${col} ${def}`)
          } catch (error) {
            const current = await dbAll<{ name: string }>(`PRAGMA table_info(${tbl})`)
            if (!current.some((entry) => entry.name === col)) throw error
          }
        }
      }
    }
  } catch (e: any) {
    console.warn('[db] confirmation columns migration warning:', e?.message)
  }
  try {
    await seedArticlesIfEmpty()
  } catch (e: any) {
    console.warn('[db] article seed warning:', e?.message)
  }
  try {
    await seedEmailSettingsIfEmpty()
  } catch (e: any) {
    console.warn('[db] email settings seed warning:', e?.message)
  }
}

// Subcontractor deletes their own COI (and its coverages). Authorization embedded in DELETE.
export async function deleteOwnedSubCOI(id: string, subUserId: string): Promise<boolean> {
  const deleteSql = `DELETE FROM cois WHERE id = ? AND owner_sub_user_id = ? AND owner_gc_user_id IS NULL`
  if (isPostgres) {
    const client = await getPgPool().connect()
    try {
      await client.query('BEGIN')
      const result = await client.query(toPgSql(deleteSql), [id, subUserId])
      if (result.rowCount) await client.query('DELETE FROM coi_coverages WHERE coi_id = $1', [id])
      await client.query('COMMIT')
      return Boolean(result.rowCount)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally { client.release() }
  }
  return withSqliteLock(async () => {
    const db = await getSqlite()
    await sqliteRun(db, 'BEGIN IMMEDIATE')
    try {
      const result = await sqliteRun(db, deleteSql, [id, subUserId])
      if (result.changes) await sqliteRun(db, 'DELETE FROM coi_coverages WHERE coi_id = ?', [id])
      await sqliteRun(db, 'COMMIT')
      return Boolean(result.changes)
    } catch (error) {
      try { await sqliteRun(db, 'ROLLBACK') } catch { /* preserve */ }
      throw error
    }
  })
}

// Admin delete of any COI (plus coverages and field reviews). No ownership filter.
export async function adminDeleteCOI(id: string): Promise<boolean> {
  const deleteSql = `DELETE FROM cois WHERE id = ?`
  if (isPostgres) {
    const client = await getPgPool().connect()
    try {
      await client.query('BEGIN')
      await client.query('DELETE FROM coi_field_reviews WHERE coi_id = $1', [id])
      await client.query('DELETE FROM coi_coverages WHERE coi_id = $1', [id])
      const result = await client.query(toPgSql(deleteSql), [id])
      await client.query('COMMIT')
      return Boolean(result.rowCount)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally { client.release() }
  }
  return withSqliteLock(async () => {
    const db = await getSqlite()
    await sqliteRun(db, 'BEGIN IMMEDIATE')
    try {
      await sqliteRun(db, 'DELETE FROM coi_field_reviews WHERE coi_id = ?', [id])
      await sqliteRun(db, 'DELETE FROM coi_coverages WHERE coi_id = ?', [id])
      const result = await sqliteRun(db, deleteSql, [id])
      await sqliteRun(db, 'COMMIT')
      return Boolean(result.changes)
    } catch (error) {
      try { await sqliteRun(db, 'ROLLBACK') } catch { /* preserve */ }
      throw error
    }
  })
}


function findArticlesDir(): string | null {
  const candidates = [
    path.resolve(__dirname, '../../../client/public/articles'),
    path.resolve(__dirname, '../../dist/articles'),
    path.resolve(__dirname, '../../client/dist/articles'),
    path.resolve(process.cwd(), 'client/public/articles'),
    path.resolve(process.cwd(), 'client/dist/articles'),
  ]
  for (const c of candidates) {
    if (fs.existsSync(path.join(c, 'index.html'))) return c
  }
  return null
}

function parseDateStr(s: string): string {
  const d = new Date(s.trim())
  if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10)
  return new Date().toISOString().slice(0, 10)
}

function decodeHtml(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
}

export async function seedArticlesIfEmpty(): Promise<void> {
  const dir = findArticlesDir()
  if (!dir) {
    console.warn('[db] articles seed: static articles directory not found')
    return
  }
  // Add articles that exist as static pages but not yet in the table. Existing rows are
  // left untouched so edits made through the admin API survive a redeploy.
  const existing = new Set(
    (await dbAll<{ slug: string }>('SELECT slug FROM articles')).map((r) => r.slug)
  )
  const hub = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
  const order = new Map<string, number>()
  const re = /<a class="post" href="\/articles\/([^/]+)\/"/g
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(hub))) order.set(m[1], i++)
  const now = new Date().toISOString()
  const slugs = fs.readdirSync(dir)
  let added = 0
  for (const slug of slugs) {
    const full = path.join(dir, slug)
    if (!fs.statSync(full).isDirectory()) continue
    const idx = path.join(full, 'index.html')
    if (!fs.existsSync(idx)) continue
    if (existing.has(slug)) continue
    const c = fs.readFileSync(idx, 'utf8')
    const titleMatch = c.match(/<h1>(.*?)<\/h1>/s)
    const descMatch = c.match(/<meta name="description" content="(.*?)"/s)
    const ogMatch = c.match(/<meta property="og:image" content="(.*?)"/s)
    const tagMatch = c.match(/<span class="kicker">(.*?)<\/span>/s)
    const rtMatch = c.match(/(\d+)\s+min read/)
    const dateMatch = c.match(/<p class="meta"><span>([^<]+)<\/span>/)
    const proseMatch = c.match(/<div class="prose">(.*?)<\/div>\s*<\/article>/s)
    const title = decodeHtml(titleMatch?.[1]?.trim() || slug)
    const description = decodeHtml(descMatch?.[1]?.trim() || '')
    const og = ogMatch?.[1] || null
    const tag = decodeHtml(tagMatch?.[1]?.trim() || 'General')
    const readingTime = rtMatch ? parseInt(rtMatch[1], 10) : 6
    const publishedAt = dateMatch ? parseDateStr(dateMatch[1]) : null
    const prose = (proseMatch?.[1] || '').trim()
    const pos = order.get(slug) ?? 99
    await dbRun(
      `INSERT INTO articles (id, slug, title, description, tag, reading_time_min, body_html, og_image_url, status, position, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?)`,
      [uuidv4(), slug, title, description, tag, readingTime, prose, og, pos, publishedAt, now, now]
    )
    added += 1
  }
  const done = await dbGet<{ n: number }>('SELECT COUNT(*) AS n FROM articles')
  console.log(`[db] articles seed: added ${added}, ${done?.n ?? 0} total`)
}

async function seedEmailSettingsIfEmpty(): Promise<void> {
  const row = await dbGet<{ id: string }>('SELECT id FROM email_settings WHERE id = ?', ['default'])
  if (row) return
  const now = new Date().toISOString()
  await dbRun(
    `INSERT INTO email_settings (id, provider, from_name, from_email, reply_to, smtp_host, smtp_port, smtp_secure, smtp_user, smtp_pass, sending_enabled, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['default', 'gmail', 'Capital Restoration', 'backoffice@capitalcrestoration.com', null, 'smtp.gmail.com', 587, 0, null, null, 0, now, now]
  )
  console.log('[db] seeded default email settings')
}

export const PLAN_FEATURES_MATRIX: Record<string, Record<string, boolean>> = {
  sub_upload_link: { Free: true, Starter: true, Pro: true, Business: true, Enterprise: true, 'General Contractor': true, 'Pro GC': true },
  coi_storage_reminders: { Free: true, Starter: true, Pro: true, Business: true, Enterprise: true, 'General Contractor': true, 'Pro GC': true },
  ai_check: { Free: false, Starter: true, Pro: true, Business: true, Enterprise: true, 'General Contractor': true, 'Pro GC': true },
  auto_renewal_requests: { Free: false, Starter: true, Pro: true, Business: true, Enterprise: true, 'General Contractor': true, 'Pro GC': true },
  project_requirements: { Free: false, Starter: false, Pro: true, Business: true, Enterprise: true, 'General Contractor': false, 'Pro GC': true },
  endorsement_checks: { Free: false, Starter: false, Pro: true, Business: true, Enterprise: true, 'General Contractor': false, 'Pro GC': true },
  deficiency_notices: { Free: false, Starter: false, Pro: true, Business: true, Enterprise: true, 'General Contractor': false, 'Pro GC': true },
  audit_export: { Free: false, Starter: false, Pro: true, Business: true, Enterprise: true, 'General Contractor': false, 'Pro GC': true },
  payment_hold_flag: { Free: false, Starter: false, Pro: false, Business: true, Enterprise: true, 'General Contractor': false, 'Pro GC': false },
  quickbooks_procore_integration: { Free: false, Starter: false, Pro: false, Business: true, Enterprise: true, 'General Contractor': false, 'Pro GC': false },
  priority_support: { Free: false, Starter: false, Pro: false, Business: true, Enterprise: true, 'General Contractor': false, 'Pro GC': false },
}

export async function getActiveSubCount(gcUserId: string): Promise<number> {
  const now = new Date().toISOString()
  const row = await dbGet<{ count: number }>(
    `SELECT COUNT(DISTINCT s.id) AS count
     FROM subcontractors s
     JOIN gc_sub_connections g ON g.subcontractor_id = s.id
     WHERE g.gc_user_id = ?
       AND s.status != 'archived'
       AND COALESCE(s.is_archived, 0) = 0
       AND (
         EXISTS (
           SELECT 1 FROM cois c
           WHERE c.subcontractor_id = s.id
             AND (c.owner_gc_user_id = ? OR c.owner_sub_user_id = s.user_id)
         )
         OR EXISTS (
           SELECT 1 FROM upload_requests ur
           WHERE ur.subcontractor_id = s.id
             AND (ur.used = 0 OR ur.used IS NULL)
             AND ur.expires_at > ?
         )
       )`,
    [gcUserId, gcUserId, now]
  )
  return Number(row?.count || 0)
}

export async function getCompanySubLimit(gcUserId: string): Promise<{
  plan: string
  maxActiveSubs: number
  maxUsers: number
  isLegacy: boolean
  legacyPrice: number | null
}> {
  const company = await dbGet<{ plan: string; is_legacy: number; legacy_price: number }>(
    'SELECT plan, is_legacy, legacy_price FROM companies WHERE owner_user_id = ? ORDER BY created_at DESC LIMIT 1',
    [gcUserId]
  )
  const plan = company?.plan || 'Free'
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS['Free']
  return {
    plan,
    maxActiveSubs: limits.maxActiveSubs,
    maxUsers: limits.maxUsers,
    isLegacy: Boolean(company?.is_legacy),
    legacyPrice: company?.legacy_price ?? null,
  }
}

export async function checkCanAddSub(gcUserId: string): Promise<{
  allowed: boolean
  current: number
  limit: number
  plan: string
  reason?: string
}> {
  const [{ plan, maxActiveSubs }, current] = await Promise.all([
    getCompanySubLimit(gcUserId),
    getActiveSubCount(gcUserId),
  ])
  if (current >= maxActiveSubs) {
    return {
      allowed: false,
      current,
      limit: maxActiveSubs,
      plan,
      reason: `You have reached the limit of ${maxActiveSubs} active subcontractors on the ${plan} plan. Please upgrade your plan to add more subcontractors.`,
    }
  }
  return {
    allowed: true,
    current,
    limit: maxActiveSubs,
    plan,
  }
}

export async function isFeatureEnabled(featureKey: string, companyIdOrPlan: string): Promise<boolean> {
  let plan = companyIdOrPlan
  const comp = await dbGet<{ id: string; plan: string }>(
    'SELECT id, plan FROM companies WHERE id = ? OR owner_user_id = ? LIMIT 1',
    [companyIdOrPlan, companyIdOrPlan]
  )
  if (comp) {
    plan = comp.plan
    const override = await dbGet<{ enabled: number }>(
      'SELECT enabled FROM company_feature_overrides WHERE company_id = ? AND feature_key = ?',
      [comp.id, featureKey]
    )
    if (override !== undefined) return override.enabled === 1
  }
  const row = await dbGet<{ enabled: number }>(
    'SELECT enabled FROM plan_features WHERE plan = ? AND feature_key = ?',
    [plan, featureKey]
  )
  if (row !== undefined) return row.enabled === 1
  return Boolean(PLAN_FEATURES_MATRIX[featureKey]?.[plan])
}

export async function getCompanyFeatures(companyIdOrUserId: string): Promise<Record<string, boolean>> {
  const comp = await dbGet<{ id: string; plan: string }>(
    'SELECT id, plan FROM companies WHERE id = ? OR owner_user_id = ? LIMIT 1',
    [companyIdOrUserId, companyIdOrUserId]
  )
  const plan = comp?.plan || 'Free'
  const companyId = comp?.id

  const overrides = companyId
    ? await dbAll<{ feature_key: string; enabled: number }>(
        'SELECT feature_key, enabled FROM company_feature_overrides WHERE company_id = ?',
        [companyId]
      )
    : []
  const overrideMap = new Map(overrides.map(o => [o.feature_key, o.enabled === 1]))

  const dbPlanFeatures = await dbAll<{ feature_key: string; enabled: number }>(
    'SELECT feature_key, enabled FROM plan_features WHERE plan = ?',
    [plan]
  )
  const dbMap = new Map(dbPlanFeatures.map(f => [f.feature_key, f.enabled === 1]))

  const result: Record<string, boolean> = {}
  for (const featureKey of Object.keys(PLAN_FEATURES_MATRIX)) {
    if (overrideMap.has(featureKey)) {
      result[featureKey] = overrideMap.get(featureKey)!
    } else if (dbMap.has(featureKey)) {
      result[featureKey] = dbMap.get(featureKey)!
    } else {
      result[featureKey] = Boolean(PLAN_FEATURES_MATRIX[featureKey]?.[plan])
    }
  }
  return result
}
