import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import { initDatabase, dbRun, dbGet } from './db/db.ts'

function addDays(d: Date, n: number): string {
  const c = new Date(d)
  c.setDate(c.getDate() + n)
  return c.toISOString().slice(0, 10)
}
function subDays(d: Date, n: number): string {
  const c = new Date(d)
  c.setDate(c.getDate() - n)
  return c.toISOString().slice(0, 10)
}

export async function seed() {
  await initDatabase()
  console.log('[seed] Populating database...')

  // Clear existing
  for (const t of [
    'email_logs',
    'upload_requests',
    'client_share_links',
    'project_subcontractors',
    'coi_coverages',
    'cois',
    'subcontractors',
    'gc_settings',
    'users',
    'user_phones',
    'companies',
  ]) {
    try {
      await dbRun(`DELETE FROM ${t}`)
    } catch {}
  }

  const today = new Date()
  const nowISO = today.toISOString()
  const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString()

  // 0. Admin User (Kyu)
  const adminId = '00000000-0000-4000-8000-000000000001'
  const adminHash = await bcrypt.hash('password123', 10)
  await dbRun(
    `INSERT INTO users (id, email, password_hash, name, first_name, last_name, phone, company_name, role, created_at)
     VALUES (?, ?, ?, ?, 'Kyu', 'Chang', '(312) 555-0900', ?, 'admin', ?)`,
    [adminId, 'kyuchang@gmail.com', adminHash, 'Kyu Chang', 'SafeCOI', daysAgo(150)]
  )

  // 1. GC User (Apex Construction Group)
  const userId = '00000000-0000-4000-8000-000000000002'
  const userHash = await bcrypt.hash('password123', 10)
  await dbRun(
    `INSERT INTO users (id, email, password_hash, name, first_name, last_name, phone, company_name, role, created_at)
     VALUES (?, ?, ?, ?, 'Michael', 'Vance', '(312) 555-0100', ?, 'gc', ?)`,
    [userId, 'gc@apexconstruction.demo', userHash, 'Michael Vance', 'Apex Construction Group', daysAgo(90)]
  )

  // 2. GC Company Settings
  await dbRun(
    `INSERT INTO gc_settings (id, user_id, company_name, license_number, address, phone, email, logo_url,
      additional_insured_wording, required_gl_limit, required_auto_limit, required_wc_limit, required_umbrella_limit,
      expiration_warning_days, invite_code, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, 30, 'join-apex-2026', ?)`,
    [
      uuidv4(),
      userId,
      'Apex Construction Group',
      'IL-GC-49210-2019',
      '200 S Michigan Ave, Suite 1400, Chicago, IL 60604',
      '(312) 555-0100',
      'compliance@apexconstruction.demo',
      'Apex Construction Group and its affiliated entities must be named as additional insured on a primary and non-contributory basis, with a waiver of subrogation on all policies.',
      '$1,000,000 / $2,000,000',
      '$1,000,000',
      'Statutory',
      '$5,000,000',
      nowISO,
    ]
  )

  // 3. Subcontractors with COIs
  const subs = [
    {
      company_name: 'Horizon Electrical Services',
      trade: 'Electrical',
      contact_person: 'Elena Rossi',
      phone: '(312) 555-0321',
      email: 'elena@horizonelectric.demo',
      address: '1420 W Grand Ave, Chicago, IL',
      notes: 'Master electrician, reliable on past 4 projects',
      status: 'active',
      coi: {
        carrier: 'Liberty Mutual',
        am_best: 'A (Excellent)',
        policy_number: 'LM-GL-2025-44912',
        effective: subDays(today, 185),
        expiration: addDays(today, 180),
        status: 'compliant',
        coverages: [
          { type: 'General Liability', per: '$1,000,000', agg: '$2,000,000', ai: 1, wos: 1 },
          { type: 'Automobile Liability', per: '$1,000,000', agg: '$1,000,000', ai: 1, wos: 0 },
          { type: "Workers' Compensation", per: 'Statutory', agg: 'Statutory', ai: 0, wos: 1 },
          { type: 'Umbrella Liability', per: '$5,000,000', agg: '$5,000,000', ai: 1, wos: 0 },
        ],
      },
    },
    {
      company_name: 'Midwest Mechanical Systems',
      trade: 'HVAC',
      contact_person: 'Brian Chen',
      phone: '(847) 555-0188',
      email: 'brian@midwestmech.demo',
      address: '8900 N Milwaukee Ave, Niles, IL',
      notes: 'Renewal already requested; broker confirms policy bound',
      status: 'active',
      coi: {
        carrier: 'Travelers',
        am_best: 'A++ (Superior)',
        policy_number: 'TRV-PKG-882103',
        effective: subDays(today, 351),
        expiration: addDays(today, 14),
        status: 'compliant',
        coverages: [
          { type: 'General Liability', per: '$1,000,000', agg: '$2,000,000', ai: 1, wos: 1 },
          { type: 'Automobile Liability', per: '$1,000,000', agg: '$1,000,000', ai: 1, wos: 1 },
          { type: "Workers' Compensation", per: 'Statutory', agg: 'Statutory', ai: 0, wos: 1 },
          { type: 'Umbrella Liability', per: '$10,000,000', agg: '$10,000,000', ai: 1, wos: 1 },
        ],
      },
    },
    {
      company_name: 'Blue Ridge Plumbing & Fire Protection',
      trade: 'Plumbing',
      contact_person: 'Marcus Brody',
      phone: '(773) 555-0912',
      email: 'marcus@blueridgeplumbing.demo',
      address: '4300 S Cicero Ave, Chicago, IL',
      notes: 'Licensed sprinkler contractor, current on all jobs',
      status: 'active',
      coi: {
        carrier: 'Chubb',
        am_best: 'A++ (Superior)',
        policy_number: 'CHB-COMM-663219',
        effective: subDays(today, 90),
        expiration: addDays(today, 275),
        status: 'compliant',
        coverages: [
          { type: 'General Liability', per: '$2,000,000', agg: '$4,000,000', ai: 1, wos: 1 },
          { type: 'Automobile Liability', per: '$1,000,000', agg: '$1,000,000', ai: 1, wos: 1 },
          { type: "Workers' Compensation", per: 'Statutory', agg: 'Statutory', ai: 1, wos: 1 },
          { type: 'Umbrella Liability', per: '$10,000,000', agg: '$10,000,000', ai: 1, wos: 1 },
        ],
      },
    },
    {
      company_name: 'Benchmark Concrete & Foundation',
      trade: 'Concrete',
      contact_person: 'James O\'Reilly',
      phone: '(630) 555-0444',
      email: 'james@benchmarkconcrete.demo',
      address: '220 Industrial Dr, Aurora, IL',
      notes: 'EXPIRED POLICY — do not dispatch until renewal is on file',
      status: 'active',
      coi: {
        carrier: 'Zurich North America',
        am_best: 'A+ (Superior)',
        policy_number: 'ZUR-PKG-441209',
        effective: subDays(today, 383),
        expiration: subDays(today, 18),
        status: 'expired',
        coverages: [
          { type: 'General Liability', per: '$1,000,000', agg: '$2,000,000', ai: 1, wos: 1 },
          { type: 'Automobile Liability', per: '$1,000,000', agg: '$1,000,000', ai: 1, wos: 1 },
          { type: "Workers' Compensation", per: 'Statutory', agg: 'Statutory', ai: 1, wos: 1 },
          { type: 'Umbrella Liability', per: '$5,000,000', agg: '$5,000,000', ai: 1, wos: 0 },
        ],
      },
    },
    {
      company_name: 'Titan Steel Erectors',
      trade: 'Framing & Structural',
      contact_person: 'Dan Kovacs',
      phone: '(219) 555-0761',
      email: 'dan@titansteel.demo',
      address: '7800 Indianapolis Blvd, Hammond, IN',
      notes: 'AISC certified, union crew, 8 years with Apex',
      status: 'active',
      coi: {
        carrier: 'The Hartford',
        am_best: 'A+ (Superior)',
        policy_number: 'HTF-COM-910443',
        effective: subDays(today, 145),
        expiration: addDays(today, 220),
        status: 'compliant',
        coverages: [
          { type: 'General Liability', per: '$2,000,000', agg: '$4,000,000', ai: 1, wos: 1 },
          { type: 'Automobile Liability', per: '$1,000,000', agg: '$1,000,000', ai: 1, wos: 1 },
          { type: "Workers' Compensation", per: 'Statutory', agg: 'Statutory', ai: 1, wos: 1 },
          { type: 'Umbrella Liability', per: '$15,000,000', agg: '$15,000,000', ai: 1, wos: 1 },
        ],
      },
    },
    {
      company_name: 'Prairie State Roofing & Waterproofing',
      trade: 'Roofing',
      contact_person: 'Tasha Williams',
      phone: '(309) 555-0275',
      email: 'tasha@prairiestateroofing.demo',
      address: '1500 N Prospect Ave, Champaign, IL',
      notes: 'Expires in 5 days; new certificate promised by broker Friday',
      status: 'active',
      coi: {
        carrier: 'Nationwide',
        am_best: 'A+ (Superior)',
        policy_number: 'NW-CP-554129',
        effective: subDays(today, 360),
        expiration: addDays(today, 5),
        status: 'compliant',
        coverages: [
          { type: 'General Liability', per: '$1,000,000', agg: '$2,000,000', ai: 1, wos: 1 },
          { type: 'Automobile Liability', per: '$1,000,000', agg: '$1,000,000', ai: 1, wos: 1 },
          { type: "Workers' Compensation", per: 'Statutory', agg: 'Statutory', ai: 1, wos: 1 },
          { type: 'Umbrella Liability', per: '$5,000,000', agg: '$5,000,000', ai: 1, wos: 1 },
        ],
      },
    },
    {
      company_name: 'Apex Drywall & Acoustics',
      trade: 'Drywall',
      contact_person: 'Carlos Mendoza',
      phone: '(708) 555-0639',
      email: 'carlos@apexdrywall.demo',
      address: '9600 S Harlem Ave, Bridgeview, IL',
      notes: 'New sub for 2026; magic upload link sent 3 days ago, awaiting submission',
      status: 'active',
      coi: null,
    },
    {
      company_name: 'Lakeview Painting & Finishing',
      trade: 'Painting',
      contact_person: 'Sora Tanaka',
      phone: '(847) 555-0522',
      email: 'sora@lakeviewpainting.demo',
      address: '2500 Gross Point Rd, Evanston, IL',
      notes: 'Certificate uploaded via self-service portal — please review limits',
      status: 'active',
      coi: {
        carrier: 'CNA Financial',
        am_best: 'A (Excellent)',
        policy_number: 'CNA-GL-2026-70114',
        effective: subDays(today, 20),
        expiration: addDays(today, 345),
        status: 'pending_review',
        self_service: 1,
        coverages: [
          { type: 'General Liability', per: '$1,000,000', agg: '$2,000,000', ai: 1, wos: 1 },
          { type: 'Automobile Liability', per: '$1,000,000', agg: '$1,000,000', ai: 1, wos: 1 },
          { type: "Workers' Compensation", per: 'Statutory', agg: 'Statutory', ai: 1, wos: 1 },
          { type: 'Umbrella Liability', per: '$2,000,000', agg: '$2,000,000', ai: 0, wos: 0 },
        ],
      },
    },
  ]

  const createdSubs: Array<{ id: string; company_name: string }> = []
  for (const s of subs) {
    const id = uuidv4()
    await dbRun(
      `INSERT INTO subcontractors (id, user_id, company_name, trade, contact_person, phone, email, address, notes, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, s.company_name, s.trade, s.contact_person, s.phone, s.email, s.address, s.notes, s.status, nowISO, nowISO]
    )
    createdSubs.push({ id, company_name: s.company_name })
    if (s.coi) {
      const coiId = uuidv4()
      await dbRun(
        `INSERT INTO cois (id, subcontractor_id, carrier, am_best_rating, policy_number, effective_date, expiration_date,
          status, reviewer_notes, review_date, certificate_url, certificate_name, certificate_size, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'seed://coi.pdf', 'ACORD-25-sample.pdf', 342118, ?, ?)`,
        [
          coiId,
          id,
          s.coi.carrier,
          s.coi.am_best,
          s.coi.policy_number,
          s.coi.effective,
          s.coi.expiration,
          s.coi.status,
          s.coi.status === 'compliant' ? 'Verified against Apex company requirements.' : null,
          s.coi.status === 'compliant' ? nowISO : null,
          nowISO,
          nowISO,
        ]
      )
      for (const cv of s.coi.coverages) {
        await dbRun(
          `INSERT INTO coi_coverages (id, coi_id, type, per_occurrence_limit, aggregate_limit, additional_insured, waiver_of_subrogation)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [uuidv4(), coiId, cv.type, cv.per, cv.agg, cv.ai, cv.wos]
        )
      }
    }
  }

  // 3b. Attach AI-extracted review fixtures for realistic staff dashboard chips
  const reviewFixtures = [
    { subName: 'Horizon Electrical Services', insuredName: 'Apex Construction Group', insurerName: 'The Travelers Indemnity Company', naic: '25674', src: 'ocr', notes: 'Insured name on certificate does not match the subcontractor.' },
    { subName: 'Blue Ridge Plumbing & Fire Protection', insuredName: 'Blue Ridge Plumbing & Fire Protection', insurerName: 'The Travelers Companies', naic: null, src: 'ocr' },
    { subName: 'Benchmark Concrete & Foundation', insuredName: 'Benchmark Concrete & Foundation', insurerName: 'Zurich American Insurance Company', naic: '16535', src: 'ocr' },
    { subName: 'Titan Steel Erectors', insuredName: 'Titan Steel Erectors', insurerName: 'Hartford Fire Insurance Company', naic: '19682', src: 'ocr' },
    { subName: 'Midwest Mechanical Systems', insuredName: 'Midwest Mechanical Systems', insurerName: 'The Travelers Indemnity Company', naic: '25674', src: 'mixed' },
  ]
  for (const f of reviewFixtures) {
    const coi = await dbGet<any>(
      `SELECT c.id FROM cois c JOIN subcontractors s ON s.id = c.subcontractor_id WHERE s.company_name = ? LIMIT 1`,
      [f.subName]
    )
    if (!coi) continue
    const details = {
      producer: { name: 'Lakefront Insurance Agency', phone: '(312) 555-0909' },
      insured: { name: f.insuredName, address: '1200 S Wabash Ave, Chicago, IL 60605' },
      insurer: { name: f.insurerName, naic: f.naic },
      policies: [
        { type: 'General Liability', policy_number: 'GL-980123', effective_date: '01/01/2026', expiration_date: '12/31/2026', limits: [{ label: 'occurrence', amount: 1000000 }, { label: 'aggregate', amount: 2000000 }] },
        { type: 'Automobile Liability', policy_number: 'AL-445120', effective_date: '01/01/2026', expiration_date: '12/31/2026', limits: [{ label: 'combined', amount: 1000000 }] },
      ],
      notes: f.notes,
      source: f.src,
    }
    await dbRun(
      `INSERT OR REPLACE INTO coi_field_reviews (coi_id, details_json, source_tag) VALUES (?, ?, ?)`,
      [coi.id, JSON.stringify(details), f.src]
    )
  }
  // Connect the demo GC to all seeded subcontractors
  for (const sub of createdSubs) {
    await dbRun(`INSERT INTO gc_sub_connections (gc_user_id, subcontractor_id, created_at) VALUES (?, ?, ?)`, [userId, sub.id, nowISO])
  }
  // 4. Projects
  const projectId = uuidv4()
  await dbRun(
    `INSERT INTO projects (id, user_id, name, code, address, client_name, client_email, start_date, end_date, notes, created_at)
     VALUES (?, ?, 'Riverside Commerce Center', 'RCC-2026', '600 W Randolph St, Chicago, IL 60661', 'Meridian Property Partners', 'projects@meridianpp.demo', ?, ?, '14-story mixed-use tower. Client requires 100% compliant COIs before mobilization.', ?)`,
    [projectId, userId, subDays(today, 120), addDays(today, 240), nowISO]
  )
  for (let i = 0; i < 7; i++) {
    await dbRun(
      `INSERT INTO project_subcontractors (id, project_id, subcontractor_id, created_at)
       VALUES (?, ?, ?, ?)`,
      [uuidv4(), projectId, createdSubs[i].id, nowISO]
    )
  }

  // 5. Client Share Link
  const shareToken = 'rcc-meridian-2026'
  await dbRun(
    `INSERT INTO client_share_links (id, project_id, token, expires_at, created_at, access_count, note)
     VALUES (?, ?, ?, ?, ?, 3, 'Meridian client portal')`,
    [uuidv4(), projectId, shareToken, addDays(today, 180), nowISO]
  )

  // 6. Subcontractor Upload Request
  await dbRun(
    `INSERT INTO upload_requests (id, subcontractor_id, token, requested_by_email, message, expires_at, used, created_at)
     VALUES (?, ?, 'upload-drywall-2026', 'compliance@apexconstruction.demo', 'Welcome to Apex projects — please provide your COI and endorsements.', ?, 0, ?)`,
    [uuidv4(), createdSubs[6].id, addDays(today, 30), nowISO]
  )

  // 7. Sample Email Logs
  const emailSamples = [
    { to: 'brian@midwestmech.demo', subject: 'URGENT: Your Travelers insurance expires in 14 days — action required (Apex Construction Group)', type: 'expiration_reminder', when: subDays(today, 1) },
    { to: 'tasha@prairiestateroofing.demo', subject: 'URGENT: Your Nationwide insurance expires in 5 days — action required (Apex Construction Group)', type: 'expiration_reminder', when: subDays(today, 2) },
    { to: 'carlos@apexdrywall.demo', subject: 'Certificate of Insurance request from Apex Construction Group', type: 'coi_request', when: subDays(today, 5) },
    { to: 'sora@lakeviewpainting.demo', subject: 'COI received — thank you (Apex Construction Group)', type: 'general', when: subDays(today, 0) },
    { to: 'elena@horizonelectric.demo', subject: 'Certificate of Insurance request from Apex Construction Group', type: 'coi_request', when: subDays(today, 12) },
  ]
  for (const e of emailSamples) {
    await dbRun(
      `INSERT INTO email_logs (id, to_email, subject, body, type, status, sent_at)
       VALUES (?, ?, ?, ?, ?, 'simulated', ?)`,
      [uuidv4(), e.to, e.subject, 'Simulated email content logged for audit trail.', e.type, new Date(e.when).toISOString()]
    )
  }

  // 8. Rich demo subscriber companies (spread over 6 months for real-looking growth bars)
  const defaultPw = await bcrypt.hash('demo1234', 10)
  const demoCompanies = [
    { name: 'Apex Construction Group', plan: 'General Contractor', mrr: 10, ownerId: userId, ownerEmail: 'gc@apexconstruction.demo', ownerName: 'Michael Vance', days: 175 },
    { name: 'Pinnacle Builders Inc.', plan: 'General Contractor', mrr: 10, ownerEmail: 'sarah@pinnaclebuilders.demo', ownerName: 'Sarah Lin', days: 160 },
    { name: 'Cornerstone Construction', plan: 'Pro GC', mrr: 29, ownerEmail: 'kevin@cornerstone.demo', ownerName: 'Kevin Ortiz', days: 135 },
    { name: 'Summit Contracting', plan: 'Subcontractor', mrr: 0, ownerEmail: 'dave@summitcontracting.demo', ownerName: 'Dave Morris', days: 120 },
    { name: 'Blue Ridge Constructors', plan: 'Pro GC', mrr: 29, ownerEmail: 'rachel@blueridgegc.demo', ownerName: 'Rachel Kim', days: 105 },
    { name: 'Harbor Mechanical Group', plan: 'General Contractor', mrr: 10, ownerEmail: 'omar@harbormechanical.demo', ownerName: 'Omar Hassan', days: 95 },
    { name: 'Meridian Prime Builders', plan: 'General Contractor', mrr: 10, ownerEmail: 'jenna@meridianprime.demo', ownerName: 'Jenna Cole', days: 85 },
    { name: 'Keystone Drywall & Frame', plan: 'Subcontractor', mrr: 0, ownerEmail: 'leo@keystonedrywall.demo', ownerName: 'Leo Ramos', days: 70 },
    { name: 'Crestline Electrical Co.', plan: 'Subcontractor', mrr: 0, ownerEmail: 'ana@crestlineelectric.demo', ownerName: 'Ana Morales', days: 55 },
    { name: 'Strata Steel & Structural', plan: 'Subcontractor', mrr: 0, ownerEmail: 'paul@stratasteel.demo', ownerName: 'Paul Nowak', days: 35 },
    { name: 'Capital Construction & Restoration', plan: 'Pro GC', mrr: 29, ownerEmail: 'cap@caprestore.demo', ownerName: 'Aiden Park', days: 30 },
    { name: 'Cap', plan: 'Free Demo', mrr: 0, ownerEmail: 'cap2@capgroup.demo', ownerName: 'Noah Cap', days: 20 },
    { name: 'Capital Construction', plan: 'General Contractor', mrr: 10, ownerEmail: 'ben@capitalconst.demo', ownerName: 'Ben Capital', days: 15 },
    { name: 'Riverview Homes', plan: 'Free Demo', mrr: 0, ownerEmail: 'mia@riverviewhomes.demo', ownerName: 'Mia Zhao', days: 25, isTest: 1 },
    { name: 'Northgate Construction', plan: 'Free Demo', mrr: 0, ownerEmail: 'tom@northgategc.demo', ownerName: 'Tom Bailey', days: 8, isTest: 1 },
    { name: 'TEST LLD', plan: 'General Contractor', mrr: 10, ownerEmail: 'test@lldgroup.demo', ownerName: 'Test LLD', days: 12, isTest: 1 },
  ]

  for (const comp of demoCompanies) {
    let ownerId = (comp as any).ownerId
    if (!ownerId) {
      ownerId = uuidv4()
      await dbRun(
        `INSERT INTO users (id, email, password_hash, name, company_name, role, created_at)
         VALUES (?, ?, ?, ?, ?, 'gc', ?)`,
        [ownerId, comp.ownerEmail, defaultPw, comp.ownerName, comp.name, daysAgo(comp.days)]
      )
    }
    await dbRun(
      `INSERT INTO companies (id, name, plan, mrr, status, owner_user_id, created_at, is_test)
       VALUES (?, ?, ?, ?, 'active', ?, ?, ?)`,
      [uuidv4(), comp.name, comp.plan, comp.mrr, ownerId, daysAgo(comp.days), (comp as any).isTest || 0]
    )
  }

  // Kyu's staff company
  await dbRun(
    `INSERT INTO companies (id, name, plan, mrr, status, owner_user_id, created_at)
     VALUES (?, ?, ?, ?, 'active', ?, ?)`,
    [uuidv4(), 'SafeCOI', 'Pro GC', 29, adminId, daysAgo(150)]
  )

  // 6b. Demo subcontractor users (for testing the subcontractor dashboard)
  const horizonSub = createdSubs.find((s) => s.company_name === 'Horizon Electrical Services')
  const blueRidgeSub = createdSubs.find((s) => s.company_name === 'Blue Ridge Plumbing & Fire Protection')
  await dbRun(
    `INSERT INTO users (id, email, password_hash, name, first_name, last_name, phone, company_name, role, created_at, subcontractor_id)
     VALUES (?, ?, ?, ?, 'Elena', 'Rossi', '(312) 555-0144', ?, 'sub', ?, ?)`,
    ['00000000-0000-4000-8000-000000000003', 'sub@horizonelectric.demo', userHash, 'Elena Rossi', 'Horizon Electrical Services', daysAgo(30), horizonSub?.id || null]
  )
  if (horizonSub) {
    await dbRun(`UPDATE cois SET owner_sub_user_id = ? WHERE subcontractor_id = ?`, ['00000000-0000-4000-8000-000000000003', horizonSub.id])
    await dbRun(`UPDATE subcontractors SET user_id = ? WHERE id = ?`, ['00000000-0000-4000-8000-000000000003', horizonSub.id])
  }
  if (blueRidgeSub) {
    await dbRun(`UPDATE subcontractors SET user_id = ? WHERE id = ?`, ['00000000-0000-4000-8000-000000000004', blueRidgeSub.id])
  }
  await dbRun(
    `INSERT INTO users (id, email, password_hash, name, first_name, last_name, phone, company_name, role, created_at, subcontractor_id)
     VALUES (?, ?, ?, ?, 'Marcus', 'Brody', '(312) 555-0177', ?, 'sub', ?, ?)`,
    ['00000000-0000-4000-8000-000000000004', 'sub2@blueridgeplumbing.demo', userHash, 'Marcus Brody', 'Blue Ridge Plumbing & Fire Protection', daysAgo(15), blueRidgeSub?.id || null]
  )
  // 7. Multi-phone numbers per user (email is the identifier, users may keep several phones)
  const phoneRows = [
    [uuidv4(), userId, '(312) 555-0100', 'office', 1, daysAgo(90)],
    [uuidv4(), userId, '(312) 555-0109', 'mobile', 0, daysAgo(60)],
    [uuidv4(), '00000000-0000-4000-8000-000000000003', '(312) 555-0144', 'mobile', 1, daysAgo(30)],
    [uuidv4(), adminId, '(312) 555-0900', 'office', 1, daysAgo(150)],
    [uuidv4(), adminId, '(312) 555-0909', 'mobile', 0, daysAgo(100)],
  ]
  for (const r of phoneRows) {
    await dbRun(
      'INSERT INTO user_phones (id, user_id, phone, label, is_primary, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      r
    )
  }

  console.log('[seed] Done!')
  console.log(`[seed] Admin login: kyuchang@gmail.com / password123`)
  console.log(`[seed] Staff portal: /staff`)
  console.log(`[seed] GC login: gc@apexconstruction.demo / password123`)
  console.log(`[seed] Subcontractor login: sub@horizonelectric.demo / password123`)
  console.log(`[seed] Subcontractor (no COI) login: sub2@blueridgeplumbing.demo / password123`)
  console.log(`[seed] Sub portal: /subcontractor`)
  console.log(`[seed] Client share link: /share/${shareToken}`)
  console.log(`[seed] Sub onboarding QR link: /join/join-apex-2026`)
  console.log(`[seed] Sub upload link: /upload/upload-drywall-2026`)
}

// Auto-run when invoked directly
if (process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js')) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err)
      process.exit(1)
    })
}
