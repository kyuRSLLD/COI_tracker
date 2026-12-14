import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Building,
  ArrowRight,
  Clock,
  Sparkles,
  Mail,
  MapPin,
  AlertTriangle,
  Brain,
  ChevronDown,
} from 'lucide-react'
import { SEO } from '../components/SEO'
import { MarketingFooter } from '../components/MarketingFooter'

export const ABOUT_FAQS = [
  {
    q: 'Who is SafeCOI for?',
    a: 'General contractors, residential remodelers, home-repair contractors, and property maintenance teams who hire subcontractors and need to keep their certificates of insurance organized, current, and audit-ready.',
  },
  {
    q: 'Who is behind SafeCOI?',
    a: 'SafeCOI was co-founded by Dennis Cho and Kyu Chang. The team is based in Northbrook, Illinois and built the product after dealing with the same subcontractor-insurance headaches their customers face every week.',
  },
  {
    q: 'How is SafeCOI different from my insurance broker?',
    a: 'Brokers sell coverage; they do not organize your jobsite records. SafeCOI is software that collects certificates, tracks expiration dates, checks endorsements, and keeps everything audit-ready in one place. We are not a broker and we do not sell insurance.',
  },
  {
    q: 'Do subcontractors have to create an account?',
    a: 'No. You send them a secure link or QR code; they open it on their phone, attach the COI, and they are done. No app download, no password, no fees — subcontractors never pay.',
  },
  {
    q: 'How much does SafeCOI cost?',
    a: 'SafeCOI has four straightforward plans for general contractors: Free forever for up to 10 active subcontractors, Starter (free for your first 3 months, then $29/mo, up to 50 subs), Pro ($79/mo, up to 150 subs), and Business ($179/mo, up to 400 subs). Annual billing includes 2 months free. Subcontractors never pay anything to upload or store their certificates.',
  },
]

export function AboutPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <>
      <SEO
        title="About SafeCOI — Certificate of Insurance Software Built for Contractors"
        description="SafeCOI was co-founded by Dennis Cho and Kyu Chang after managing real subcontractors and losing hours to insurance paperwork. Learn our story, how we collect, organize, and verify COIs, and who we serve."
        canonical="https://safecoi.com/about"
        ogImage="https://safecoi.com/articles/assets/og/about.png"
      />
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
        <main className="flex-1">
          {/* Hero */}
          <section className="bg-slate-900 text-white py-20 px-4 sm:px-6">
            <div className="max-w-4xl mx-auto text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                About SafeCOI
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-6 leading-tight">
                Built by contractors' frustration,
                <br />
                <span className="text-amber-400">not insurance companies.</span>
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
                SafeCOI gives general contractors one place for every subcontractor certificate —
                collected, organized by trade, status, and project, and kept on record for your
                Workers' Comp audits and insurance reviews.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/login?mode=register"
                  className="bg-amber-450 hover:bg-amber-500 text-brand-950 font-bold px-6 py-3 rounded-lg text-sm transition"
                >
                  Start free →
                </Link>
                <Link
                  to="/pricing"
                  className="border border-white/25 hover:border-white/50 px-6 py-3 rounded-lg text-sm font-semibold transition"
                >
                  View pricing
                </Link>
              </div>
            </div>
          </section>

          {/* Origin story — PINS-style vignette */}
          <section className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  Our Story
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  It started with a Workers' Comp audit and a surprise bill
                </h2>
              </div>
              <div className="mt-10 grid md:grid-cols-5 gap-10 items-center">
                <div className="md:col-span-3 space-y-5 text-slate-700 leading-relaxed text-base sm:text-lg">
                  <p>
                    Managing subcontractors across multiple job sites means tracking dozens of
                    insurance policies, each with its own expiration date, carrier, and endorsement
                    language. Most contractors do this in a spreadsheet — until a renewal slips, a sub
                    shows up uninsured, or the year-end Workers' Comp auditor walks in and hands over
                    a surprise bill for undocumented labor.
                  </p>
                  <p>
                    That is exactly what happened to us. We run a business in{' '}
                    <strong>Northbrook, Illinois</strong>, and we lived this headache ourselves.
                    Insurance brokers are great at selling coverage, but nobody was giving the
                    contractor — the person actually standing on the job site with the risk — an
                    organized, trustworthy system to collect certificates, watch expiration dates,
                    and produce clean compliance files on demand.
                  </p>
                  <p>
                    So we built SafeCOI: simple enough that a subcontractor can upload a COI in thirty
                    seconds from their phone, smart enough to read the ACORD 25 with AI, and thorough
                    enough to keep your files audit-ready from bid award through closeout.
                  </p>
                </div>
                <div className="md:col-span-2">
                  <div className="rounded-2xl border-2 border-slate-900 bg-slate-900 text-white p-6 sm:p-7 shadow-xl">
                    <div className="flex items-center gap-3 text-amber-400">
                      <AlertTriangle className="h-6 w-6 shrink-0" />
                      <span className="text-xs font-bold uppercase tracking-wider">The moment</span>
                    </div>
                    <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                      A year-end Workers' Comp auditor walked in. Subcontractor paperwork had gaps.
                      The auditor counted undocumented subs as employees — and a five-figure bill
                      landed. The lesson was simple:{' '}
                      <strong>
                        nobody was going to organize our insurance files for us. We had to build the
                        system ourselves.
                      </strong>
                    </p>
                    <div className="mt-6 pt-5 border-t border-white/10 text-xs text-slate-400">
                      Northbrook, IL
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Co-founders — PINS-style vignettes with avatar placeholders */}
          <section className="py-20 px-4 sm:px-6 bg-slate-50 border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  Leadership
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  Meet the co-founders
                </h2>
                <p className="mt-3 text-slate-600">
                  Two operators who lived the problem first — then built the software.
                </p>
              </div>

              <div className="mt-12 grid md:grid-cols-2 gap-8">
                {/* Dennis Cho */}
                <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-2xl bg-brand-600 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md">
                        DC
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Dennis Cho</h3>
                        <p className="text-xs font-semibold text-brand-600 uppercase tracking-wider">
                          Co-founder
                        </p>
                      </div>
                    </div>
                    <p className="mt-5 text-sm text-slate-700 leading-relaxed">
                      Dennis brings the field-side perspective: understanding how real jobsites run,
                      what subcontractors actually need from a tool, and why compliance systems
                      either get adopted or get ignored. He co-founded SafeCOI to make insurance
                      tracking something a sub can finish from their phone in thirty seconds — no
                      training required.
                    </p>
                  </div>
                  <div className="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-500">
                    Product &amp; contractor experience
                  </div>
                </div>

                {/* Kyu Chang */}
                <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-2xl bg-slate-900 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md">
                        KC
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Kyu Chang</h3>
                        <p className="text-xs font-semibold text-brand-600 uppercase tracking-wider">
                          Co-founder
                        </p>
                      </div>
                    </div>
                    <p className="mt-5 text-sm text-slate-700 leading-relaxed">
                      Kyu leads the build and the day-to-day operations of SafeCOI — translating the
                      frustrations of managing subcontractors into software that general contractors
                      can trust: AI-powered ACORD reading, expiration tracking, endorsement checks,
                      and audit-ready records. Every feature starts from something a real contractor
                      complained about.
                    </p>
                  </div>
                  <div className="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-500">
                    Engineering, product &amp; operations
                  </div>
                </div>
              </div>

              <div className="mt-8 text-center text-xs text-slate-500">
                You can reach the team directly — we read and reply to every message.
              </div>
            </div>
          </section>

          {/* The Principle */}
          <section className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  The Principle
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  AI extracts. Humans decide.
                </h2>
                <p className="mt-3 text-slate-600">
                  Software never makes coverage determinations for you.
                </p>
              </div>

              <div className="mt-12 grid sm:grid-cols-3 gap-6">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6">
                  <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900">AI does the reading</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    It transcribes the ACORD 25, flags expiration dates, and spots endorsement
                    language. The boring, error-prone transcription work gets done in seconds.
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6">
                  <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                    <Brain className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900">You make the call</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Accept, request a correction, or waive a requirement — the decision is always
                    yours, and every decision is stamped with who, what, and when for the record.
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6">
                  <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900">Your files stay defensible</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Prior versions, upload stamps, and decision notes are preserved so a Workers' Comp
                    auditor or GL reviewer sees the full paper trail.
                  </p>
                </div>
              </div>

              <div className="mt-10 text-center">
                <Link
                  to="/how-it-works"
                  className="text-sm font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1.5"
                >
                  See how verification works <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* Three pillars */}
          <section className="py-20 px-4 sm:px-6 bg-slate-50 border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  The Product
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  What SafeCOI actually does
                </h2>
                <p className="mt-3 text-slate-600">Three jobs, done well. Nothing extra.</p>
              </div>

              <div className="mt-12 grid sm:grid-cols-3 gap-6">
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-extrabold text-sm">
                    1
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900">Collect</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Send subs a secure upload link or show a QR code. They snap a photo and submit —
                    no apps, no passwords, no fees.
                  </p>
                  <Link
                    to="/solutions/subcontractor-coi-tracking"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                  >
                    Sub tracking workflow →
                  </Link>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-extrabold text-sm">
                    2
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900">Organize</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Certificates grouped by trade, project, status, and expiration. Every prior
                    version kept for audit reconstruction.
                  </p>
                  <a
                    href="/articles/pass-workers-comp-audit-subcontractors/"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                  >
                    Audit preparation guide →
                  </a>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-extrabold text-sm">
                    3
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900">Verify &amp; Monitor</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    AI reads the ACORD 25, then we call and email the insurance company to confirm
                    the policy is authentic and in force. Endorsement checks, gap flags, and
                    expiration tracking follow — every contact on the record.
                  </p>
                  <Link
                    to="/how-it-works"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                  >
                    How verification works →
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Milestones — PINS-style timeline */}
          <section className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  How we got here
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  A few milestones that shaped the company
                </h2>
                <p className="mt-3 text-slate-600">
                  Every version was a response to something that went wrong in the field.
                </p>
              </div>

              <div className="mt-12 space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-7 grid sm:grid-cols-5 gap-4 items-baseline">
                  <div className="sm:col-span-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Day one
                  </div>
                  <div className="sm:col-span-4">
                    <h3 className="font-bold text-slate-900">Spreadsheets, emails, and trust</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      Like most contractors, we tracked subcontractor insurance in a spreadsheet
                      and trusted everybody. It worked — until the volume grew past what a
                      spreadsheet could carry.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-7 grid sm:grid-cols-5 gap-4 items-baseline">
                  <div className="sm:col-span-1 text-xs font-bold uppercase tracking-wider text-brand-600">
                    The audit
                  </div>
                  <div className="sm:col-span-4">
                    <h3 className="font-bold text-slate-900">A Workers' Comp audit forces the issue</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      A year-end audit exposed gaps in subcontractor paperwork and produced a
                      surprise bill. It became clear: insurance brokers sell coverage; the
                      contractor owns the files. We needed a system we controlled.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-7 grid sm:grid-cols-5 gap-4 items-baseline">
                  <div className="sm:col-span-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                    V1
                  </div>
                  <div className="sm:col-span-4">
                    <h3 className="font-bold text-slate-900">Built for our own jobsites first</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      We built an internal tool to collect COIs from our own subcontractors and flag
                      expirations. It immediately cut follow-up time and gave us defensible
                      records.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-7 grid sm:grid-cols-5 gap-4 items-baseline">
                  <div className="sm:col-span-1 text-xs font-bold uppercase tracking-wider text-amber-500">
                    Today
                  </div>
                  <div className="sm:col-span-4">
                    <h3 className="font-bold text-slate-900">SafeCOI as a cloud app for other contractors</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      We rebuilt the tool as a cloud application on <strong>safecoi.com</strong> with
                      AI-assisted ACORD reading, endorsement checking, QR onboarding, and shareable
                      compliance reports — with a free plan for up to 10 active subcontractors so contractors can try it on a real job without a credit card.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Principles — PINS-style */}
          <section className="py-20 px-4 sm:px-6 bg-slate-50 border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  How we build
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  A few principles that guide every feature
                </h2>
              </div>

              <div className="mt-12 grid sm:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <h3 className="font-bold text-slate-900">Calm over features</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    We keep the software simple so a busy PM or sub can use it without training. If a
                    feature adds noise, we cut it.
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <h3 className="font-bold text-slate-900">Control stays with your team</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Automation handles the tedious follow-up; approvals, waivers, and edge cases stay
                    in-house. No robot decides what is compliant.
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <h3 className="font-bold text-slate-900">Built for the long run</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    We design for renewals, audits, turnover, and the messy details that show up
                    years later — your records stay yours, always exportable.
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <h3 className="font-bold text-slate-900">A real team you can reach</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    You talk to the people who built the product — Dennis and Kyu read the messages,
                    not a ticketing queue.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Differentiators */}
          <section className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  Differentiators
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  How we're different from the alternatives
                </h2>
              </div>

              <div className="mt-12 space-y-4">
                <div className="rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">vs. spreadsheets</p>
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      Automatic reminders and real version history
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      No more missed renewals buried in row 247. Every upload and status change is
                      stamped and searchable.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-full px-3 py-1 self-start whitespace-nowrap">
                    defensible records
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">vs. managed COI services</p>
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      Software you control, at a fraction of the cost
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      Managed services charge hundreds or thousands per month to have humans re-type
                      certificates. We automate the intake and give you the records, priced for small
                      teams.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-full px-3 py-1 self-start whitespace-nowrap">
                    Starter free for 3 mos (or free for 10 subs)
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      vs. generic insurance-management tools
                    </p>
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      Built for subcontractor compliance, nothing else
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      ACORD 25 + endorsements are our entire focus — trade-based organization,
                      client-safe sharing, and audit prep built for the construction trades.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-full px-3 py-1 self-start whitespace-nowrap">
                    construction-native
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Company facts & contact */}
          <section className="py-20 px-4 sm:px-6 bg-slate-50 border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="rounded-3xl border-2 border-slate-900 bg-white p-8 sm:p-12 shadow-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">Company</span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">SafeCOI</h2>
                    <p className="text-sm text-slate-600 mt-2 max-w-xl">
                      Independent B2B software for certificate-of-insurance collection, organization, and verification.
                      Co-founded by Dennis Cho and Kyu Chang.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-700">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-brand-600" />
                        Northbrook, IL
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-brand-600" />
                        <a href="mailto:backoffice@capitalcrestoration.com" className="hover:underline font-medium">
                          backoffice@capitalcrestoration.com
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-brand-600" />
                        Replies within one business day
                      </div>
                    </div>
                  </div>
                  <div className="text-center md:text-right shrink-0">
                    <p className="text-xs text-slate-500">Free forever for up to 10 subs · no credit card</p>
                    <Link
                      to="/login?mode=register"
                      className="mt-2 inline-block bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-3 rounded-lg text-sm transition"
                    >
                      Create your account →
                    </Link>
                  </div>
                </div>
                <p className="mt-8 pt-6 border-t border-slate-200 text-xs text-slate-500">
                  SafeCOI is independent B2B compliance software and is <strong>not affiliated with Safeco Insurance</strong>.
                  Nothing on this site is legal or insurance advice — always consult a licensed broker or attorney for coverage
                  decisions.
                </p>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200">
            <div className="max-w-3xl mx-auto">
              <div className="text-center">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">FAQ</span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  Frequently asked questions
                </h2>
              </div>
              <div className="mt-10 divide-y divide-slate-200">
                {ABOUT_FAQS.map((faq, i) => (
                  <div key={i} className="py-5">
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full flex items-center justify-between text-left font-bold text-slate-900 hover:text-brand-600 gap-4"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {openFaq === i && (
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA band */}
          <section className="bg-slate-900 text-white py-16 px-4 sm:px-6 text-center">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Try SafeCOI on your next job
              </h2>
              <p className="mt-3 text-slate-300 text-base sm:text-lg">
                Free for up to 10 subcontractors, or try Starter free for 3 months. No credit card required. Subcontractors never pay.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/login?mode=register"
                  className="bg-amber-450 hover:bg-amber-500 text-brand-950 font-bold px-6 py-3 rounded-lg text-sm transition"
                >
                  Start free now →
                </Link>
                <Link
                  to="/tools/insurance-clause-generator"
                  className="border border-white/25 hover:border-white/50 px-6 py-3 rounded-lg text-sm font-semibold transition"
                >
                  Free clause generator
                </Link>
              </div>
            </div>
          </section>
        </main>

        <MarketingFooter />
      </div>
    </>
  )
}
