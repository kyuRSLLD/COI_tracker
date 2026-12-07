export type ComplianceStatus =
  | 'compliant'
  | 'expiring_soon'
  | 'expired'
  | 'missing'
  | 'pending_review'
  | 'needs_revision'
  | 'rejected'

export interface User {
  id: string
  email: string
  name: string
  first_name?: string | null
  last_name?: string | null
  phone?: string | null
  role: string
  company_name?: string | null
  subcontractor_id?: string | null
  phones?: UserPhone[]
}

export interface Subcontractor {
  id: string
  company_name: string
  trade: string
  contact_person?: string | null
  phone?: string | null
  email?: string | null
  address?: string | null
  notes?: string | null
  status?: string | null
  created_at?: string
  updated_at?: string
  computed_status?: ComplianceStatus
  best_coi?: COI | null
  days_left?: number | null
  coi_count?: number
  cois?: COI[]
  upload_requests?: UploadRequest[]
}

export interface COI {
  id: string
  subcontractor_id?: string
  carrier: string
  am_best_rating?: string | null
  policy_number?: string | null
  effective_date: string
  expiration_date: string
  status: string
  reviewer_notes?: string | null
  review_date?: string | null
  certificate_url?: string | null
  simulated_carrier_connect?: boolean
  review_source_tag?: string | null
  review_details?: any
  certificate_key?: string | null
  certificate_name?: string | null
  certificate_size?: number | null
  certificate_mime?: string | null
  created_at?: string
  updated_at?: string
  company_name?: string
  trade?: string
  contact_person?: string | null
  owner_sub_user_id?: string | null
  owner_gc_user_id?: string | null
  is_company_coi?: boolean
  verified_by_safecoi_at?: string | null
  coverages?: COICoverage[]
}

export interface COICoverage {
  id?: string
  coi_id?: string
  type: string
  per_occurrence_limit?: string | null
  aggregate_limit?: string | null
  additional_insured: number | boolean
  waiver_of_subrogation: number | boolean
  notes?: string | null
}

export interface Project {
  id: string
  name: string
  code?: string | null
  address?: string | null
  client_name?: string | null
  client_email?: string | null
  start_date?: string | null
  end_date?: string | null
  notes?: string | null
  created_at?: string
  sub_count?: number
  share_count?: number
  scorecard?: Scorecard
  subcontractors?: Subcontractor[]
  shares?: ShareLink[]
}

export interface ShareLink {
  id: string
  project_id: string
  token: string
  expires_at?: string | null
  created_at: string
  access_count?: number
  last_accessed_at?: string | null
  note?: string | null
}

export interface Scorecard {
  score: number
  compliant: number
  expiring: number
  expired: number
  missing: number
  pending: number
  total: number
}

export interface Stats {
  totals: {
    total: number
    compliant: number
    expiring: number
    expired: number
    missing: number
    pending: number
    score: number
  }
  projects_count: number
  share_links_count: number
  trades: Array<{ trade: string; total: number; compliant: number }>
  upcoming: Array<{
    sub_id: string
    company_name: string
    trade: string
    carrier: string
    expiration_date: string
    days_left: number
    status: string
    coi_id: string
    phone?: string | null
    email?: string | null
  }>
}

export interface UploadRequest {
  id: string
  subcontractor_id: string
  token: string
  requested_by_email?: string | null
  message?: string | null
  expires_at?: string | null
  used?: number | boolean
  created_at: string
}

export interface EmailLog {
  id: string
  to_email: string
  subject: string
  body?: string | null
  type?: string | null
  status?: string
  sent_at: string
}

export interface GCSettings {
  id?: string
  company_name?: string | null
  subcontractor_id?: string | null
  license_number?: string | null
  address?: string | null
  phone?: string | null
  email?: string | null
  logo_url?: string | null
  additional_insured_wording?: string | null
  required_gl_limit?: string | null
  required_auto_limit?: string | null
  required_wc_limit?: string | null
  required_umbrella_limit?: string | null
  expiration_warning_days: number
  auto_verify?: boolean
}

export interface ClientSharePayload {
  project: {
    id: string
    name: string
    code?: string | null
    address?: string | null
    client_name?: string | null
    start_date?: string | null
    end_date?: string | null
  }
  contractor: {
    company_name: string
    license_number?: string | null
    phone?: string | null
    email?: string | null
    address?: string | null
    logo_url?: string | null
  }
  scorecard: Scorecard
  subcontractors: Array<Subcontractor & { cois: COI[] }>
  share: { token: string; expires_at?: string | null; created_at: string }
  generated_at: string
}

export interface UploadValidationPayload {
  subcontractor: {
    id: string
    company_name: string
    trade: string
    contact_person?: string | null
    phone?: string | null
    email?: string | null
    address?: string | null
  }
  gc: GCSettings
  request: { token: string; requested_by_email?: string | null; message?: string | null; used: boolean; created_at: string }
}

export interface AdminOverview {
  users: { total: number; new_this_month: number; admins: number; gcs: number }
  revenue: {
    mrr: number
    arr: number
    paying_subscribers: number
    arpu: number
    plan_breakdown: Array<{ plan: string; count: number; mrr: number }>
    available_plans: Array<{ plan: string; price: number }>
  }
  platform: {
    companies: number
    subcontractors: number
    cois: number
    client_share_links: number
    pending_reviews: number
    verified_cois: number
  }
  growth: Array<{ period?: string; label?: string; new_users: number; month?: string }>
  growth_range?: string
  new_signups_period?: number
  email?: { mode: string; simulated: boolean }
}

export interface AdminCompany {
  id: string
  name: string
  plan: string
  mrr: number
  status: string
  owner_user_id?: string | null
  owner_name?: string | null
  owner_email?: string | null
  subcontractor_count: number
  connected_subcontractors?: number
  connected_cois?: number
  project_count: number
  share_count: number
  created_at: string
  is_test?: boolean
}

export interface AdminUser {
  id: string
  email: string
  name: string
  company_name?: string | null
  subcontractor_id?: string | null
  role: string
  created_at: string
  company_plan?: string | null
  company_mrr?: number | null
}

export interface SubcontractorDashboardData {
  subcontractor: Subcontractor
  cois: COI[]
  disconnect_available?: boolean
  requests: Array<{
    id: string
    subcontractor_id: string
    token: string
    requested_by_email?: string | null
    message?: string | null
    gc_company_name?: string | null
    gc_phone?: string | null
    expires_at?: string | null
    used: number
    created_at: string
  }>
  connected_gcs: Array<{ company_name: string; email?: string | null; phone?: string | null }>
  public_share_url: string
}

export interface QrInviteInfo {
  invite_code: string
  invite_url: string
  company_name: string
}

export interface JoinInfo {
  valid: boolean
  invite_code: string
  gc: {
    company_name: string
    email?: string | null
    phone?: string | null
    logo_url?: string | null
  }
}

export interface TwoFactorState {
  enabled: boolean
  method?: 'authenticator' | 'sms'
  phone_masked?: string
}

export interface UserPhone {
  id: string
  phone: string
  label?: string | null
  is_primary?: number | boolean
  created_at: string
}

export interface AdminCoiValidationItem {
  id: string
  carrier: string
  am_best_rating?: string | null
  policy_number?: string | null
  effective_date: string
  expiration_date: string
  days_left: number | null
  status: 'pending_review' | 'compliant' | 'needs_revision' | 'rejected' | string
  reviewer_notes?: string | null
  review_date?: string | null
  created_at: string
  updated_at: string
  sub_company_name?: string | null
  trade?: string | null
  sub_email?: string | null
  gc_company_name?: string | null
  gc_email?: string | null
  has_file: boolean
  file_name?: string | null
  file_size?: number | null
  insurer_naic?: string | null
  insurer_is_parent?: boolean
  insured_match?: boolean | null
  review_source?: 'ocr' | 'mixed' | 'manual' | null
  review_insured?: string | null
  review_producer?: string | null
  review_policy_count: number
  review_limit_count: number
  ai_pending: boolean
  is_expired?: boolean
  review_details?: any
}
export interface AdminCoiCounts {
  pending: number
  all: number
  compliant: number
  needs_revision: number
  rejected: number
  no_file: number
  ai_checked?: number
  ai_pending?: number
}

export interface PlanChange {
  id: string
  company_id: string
  from_plan?: string | null
  to_plan: string
  changed_by?: string | null
  reason?: string | null
  changed_at: string
}

export interface Article {
  id: string
  slug: string
  title: string
  description: string
  tag: string
  reading_time_min: number
  body_html?: string
  og_image_url?: string | null
  status: 'published' | 'draft'
  position: number
  published_at?: string | null
  created_at: string
  updated_at: string
}

export interface AgentApiKey {
  id: string
  name: string
  key_prefix: string
  scopes: string
  last_used_at?: string | null
  revoked_at?: string | null
  created_at: string
  created_by_email?: string | null
}

export interface AgentConfirmationItem {
  id: string
  coi_id: string
  channel: 'call' | 'email'
  target: 'agency' | 'carrier'
  recipient?: string | null
  status: 'queued' | 'in_progress' | 'verified' | 'rejected' | 'unreachable' | 'failed'
  result_notes?: string | null
  answers_json?: string | null
  recording_url?: string | null
  agent_id?: string | null
  verified_policies_json?: string | null
  provider_payload_json?: string | null
  created_by?: string | null
  created_at: string
  updated_at: string
}

export interface ConfirmationQueueItem {
  coi_id: string
  sub_company_name: string | null
  carrier: string | null
  expiration_date: string | null
  producer_phone: string | null
  producer_email: string | null
  preferred_channel: 'call' | 'email' | 'both' | 'none'
  last_confirmation?: AgentConfirmationItem | null
}

export type EmailProvider = 'gmail' | 'smtp' | 'postmark' | 'sendgrid' | 'simulated'

export interface SafeEmailSettings {
  provider: EmailProvider
  from_name: string | null
  from_email: string | null
  reply_to: string | null
  smtp_host: string | null
  smtp_port: number | null
  smtp_secure: number | null
  smtp_user: string | null
  smtp_pass_configured: boolean
  smtp_pass_source: 'env' | 'database' | 'none'
  sending_enabled: number
  last_test_to: string | null
  last_test_at: string | null
  last_test_status: string | null
  last_test_error: string | null
  updated_at: string
}

export interface EmailDeliveryStatus {
  mode: EmailProvider
  real_configured: boolean
  sending_enabled: boolean
}
