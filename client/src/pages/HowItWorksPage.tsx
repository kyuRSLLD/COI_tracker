import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  UploadCloud,
  Sparkles,
  PhoneCall,
  Mail,
  ShieldCheck,
  CheckCircle2,
  Clock,
  FileCheck2,
  Brain,
  AlertTriangle,
  ChevronDown,
  ArrowRight,
  MapPin,
  Lock,
  Quote,
} from 'lucide-react'
import { SEO } from '../components/SEO'
import { MarketingFooter } from '../components/MarketingFooter'

export const HOW_IT_WORKS_FAQS = [
  {
    q: 'How does SafeCOI validate a certificate with the insurance company?',
    a: 'After a COI is uploaded and its details are digitized, the SafeCOI team calls and emails the insurance company or agency to confirm the certificate is authentic, the policy is currently in force, and the coverage details match. Every contact attempt is logged with date, time, and outcome for your records.',
  },
  {
    q: 'What do you need from the subcontractor to validate?',
    a: 'Just the COI — a photo or PDF of the certificate itself. SafeCOI reads the policy number, insurer, producer (agency), effective and expiration dates, and contact information directly from the document.',
  },
  {
    q: 'How long does verification take?',
    a: 'Upload and AI extraction are automatic within seconds. Carrier validation (the call and email to the insurer) is typically completed within one business day, depending on carrier response times.',
  },
  {
    q: 'What happens if a certificate fails validation?',
    a: 'SafeCOI flags the certificate with the reason (policy not found, expired, or details mismatch), keeps a record of the carrier contact, and notifies you so you can request a corrected COI before the sub steps on site.',
  },
  {
    q: 'Is SafeCOI a coverage determination or legal advice?',
    a: 'No. SafeCOI is independent verification software. We confirm certificate details with the carrier and keep defensible records for audits, but coverage determinations and legal decisions stay with you, your broker, and your attorney.',
  },
]

export function HowItWorksPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <>
      <SEO
        title="How SafeCOI Works — Certificate of Insurance Verification Process"
        description="See how SafeCOI validates COIs: upload intake, AI extraction, call and email verification with the insurance company, and audit-ready records. Every step logged."
        canonical="https://safecoi.com/how-it-works"
        ogImage="https://safecoi.com/articles/assets/og/how-it-works.png"
      />
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
        <main className="flex-1">
          {/* Hero */}
          <section className="bg-slate-900 text-white py-20 px-4 sm:px-6">
            <div className="max-w-4xl mx-auto text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                Verification process
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-6 leading-tight">
                How SafeCOI verifies a<br />
                <span className="text-amber-400">Certificate of Insurance</span>
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
                From a subcontractor's photo to a verified, audit-ready record: intake, AI reading,
                a real validation call and email to the insurer, and time-stamped proof for your files.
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

          {/* 4-step process */}
          <section className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  Step by step
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  Four steps. Every one on the record.
                </h2>
                <p className="mt-3 text-slate-600">
                  Nothing happens in a spreadsheet. Every upload, extraction, contact attempt, and
                  decision is stamped with who, what, and when.
                </p>
              </div>

              <div className="mt-14 space-y-8">
                {/* Step 1 */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7 sm:p-9 grid sm:grid-cols-12 gap-6 items-start">
                  <div className="sm:col-span-2 flex sm:flex-col items-center sm:items-start gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-brand-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                      01
                    </div>
                    <UploadCloud className="h-6 w-6 text-brand-600 hidden sm:block" />
                  </div>
                  <div className="sm:col-span-10">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Intake
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">Upload &amp; intake</h3>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                      A subcontractor submits their COI through a secure one-click link or QR code —
                      snap a photo, attach a PDF, submit. No app downloads, no passwords, no fees.
                      General contractors can upload on a sub's behalf too. Every file is stored
                      encrypted in Amazon S3 with an intake timestamp.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600">
                        PNG · JPG · HEIC · PDF
                      </span>
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600">
                        Encrypted S3 storage
                      </span>
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600">
                        Intake time-stamped
                      </span>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7 sm:p-9 grid sm:grid-cols-12 gap-6 items-start">
                  <div className="sm:col-span-2 flex sm:flex-col items-center sm:items-start gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-slate-900 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                      02
                    </div>
                    <Brain className="h-6 w-6 text-slate-700 hidden sm:block" />
                  </div>
                  <div className="sm:col-span-10">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Extraction
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">AI reads every field</h3>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                      AI transcribes the ACORD 25: policy number, insurer A/B and NAIC numbers,
                      producer (agency) contact info, effective and expiration dates, and coverage
                      limits per line. It checks for Additional Insured wording, Waiver of
                      Subrogation, and Primary/Non-Contributory endorsements — the language auditors
                      and underwriters actually look for.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600">
                        Policy number &amp; dates
                      </span>
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600">
                        Insurer A/B + NAIC#
                      </span>
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600">
                        Limits per line
                      </span>
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600">
                        Endorsement language checks
                      </span>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="rounded-2xl border-2 border-brand-600 bg-brand-50/40 p-7 sm:p-9 grid sm:grid-cols-12 gap-6 items-start shadow-md">
                  <div className="sm:col-span-2 flex sm:flex-col items-center sm:items-start gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-brand-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                      03
                    </div>
                    <PhoneCall className="h-6 w-6 text-brand-600 hidden sm:block" />
                  </div>
                  <div className="sm:col-span-10">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                      The differentiator
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">
                      Carrier validation — call and email
                    </h3>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                      SafeCOI reaches the insurance company or agency on file: a <strong>phone
                      call</strong> and an <strong>email</strong> to confirm the certificate is
                      authentic, the policy is currently in force, and the details match what was
                      submitted. Every contact attempt is logged with date, time, and result. This is
                      the step most software skips — and it's what makes the record defensible when an
                      auditor asks.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-white border border-brand-200 px-3 py-1 text-brand-900 font-semibold">
                        Call + email per certificate
                      </span>
                      <span className="rounded-full bg-white border border-brand-200 px-3 py-1 text-brand-900 font-semibold">
                        Contact log with timestamps
                      </span>
                      <span className="rounded-full bg-white border border-brand-200 px-3 py-1 text-brand-900 font-semibold">
                        Audit-ready proof
                      </span>
                    </div>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7 sm:p-9 grid sm:grid-cols-12 gap-6 items-start">
                  <div className="sm:col-span-2 flex sm:flex-col items-center sm:items-start gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-slate-900 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                      04
                    </div>
                    <FileCheck2 className="h-6 w-6 text-slate-700 hidden sm:block" />
                  </div>
                  <div className="sm:col-span-10">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Decision &amp; monitoring
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">Logged decision &amp; monitoring</h3>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                      Accepted, flagged, or waived — each decision is recorded with who made it and
                      why. SafeCOI then watches expiration dates and alerts you before a policy
                      lapses, so renewals don't slip through. The sub's full history (every prior
                      version) stays attached for audit reconstruction.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600">
                        Decision notes on the record
                      </span>
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600">
                        Expiration alerts
                      </span>
                      <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-slate-600">
                        Full version history
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Principle */}
          <section className="py-20 px-4 sm:px-6 bg-slate-50 border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 shadow-xl">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                  THE PRINCIPLE
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-3">
                  AI extracts. Humans decide.
                </h2>
                <p className="mt-2 text-base text-slate-300">
                  Software never makes coverage determinations for you.
                </p>
                <div className="mt-8 grid sm:grid-cols-3 gap-6 text-sm text-slate-300">
                  <div>
                    <h3 className="font-bold text-white text-base">AI does the reading</h3>
                    <p className="mt-2 text-xs leading-relaxed">
                      Transcription, date flags, and endorsement checks happen in seconds — the
                      boring, error-prone part.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">We call the carrier</h3>
                    <p className="mt-2 text-xs leading-relaxed">
                      A real person verifies the policy with the insurer and logs the result.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">You own the call</h3>
                    <p className="mt-2 text-xs leading-relaxed">
                      Accept, request correction, or waive — every decision is yours, time-stamped.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* What gets validated */}
          <section className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  Checklist
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  What we confirm on every COI
                </h2>
              </div>
              <div className="mt-12 grid sm:grid-cols-2 gap-4 text-sm text-slate-700">
                {[
                  'Policy is currently in force with the named insurer',
                  'Policy number matches the submitted certificate',
                  'Insured name matches the subcontractor',
                  'Effective and expiration dates',
                  'General liability limits per occurrence and aggregate',
                  'Automobile liability and umbrella/excess where applicable',
                  "Workers' compensation and employer's liability",
                  'Additional Insured language (ongoing + completed operations)',
                  'Waiver of Subrogation endorsement',
                  'Primary & Non-Contributory wording',
                  'Certificate holder naming matches your company',
                  'Carrier contact log (date, time, result)',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Timeline & trust */}
          <section className="py-20 px-4 sm:px-6 bg-slate-50 border-b border-slate-200">
            <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-6">
              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <Clock className="h-8 w-8 text-brand-600" />
                <h3 className="mt-4 font-bold text-slate-900">One business day</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Carrier validation is typically completed within one business day, depending on the
                  insurer's response time.
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <Lock className="h-8 w-8 text-brand-600" />
                <h3 className="mt-4 font-bold text-slate-900">Audit-ready records</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Every decision, contact attempt, and document version stays on file for your Workers'
                  Comp audits and GL reviews.
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <ShieldCheck className="h-8 w-8 text-brand-600" />
                <h3 className="mt-4 font-bold text-slate-900">Client-safe sharing</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Share compliance scorecards with clients while protecting subcontractor contact
                  details to preserve your relationships.
                </p>
              </div>
            </div>
          </section>

          {/* Case study & testimonials */}
          <section className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200">
            <div className="max-w-5xl mx-auto">
              <div className="text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  Real-world results
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  What happens when you stop chasing COIs in spreadsheets
                </h2>
                <p className="mt-3 text-slate-600">
                  How real contractors eliminate audit surprises and cut follow-up time from hours to minutes.
                </p>
              </div>

              {/* Case Study Card */}
              <div className="mt-14 rounded-3xl border-2 border-slate-900 bg-slate-900 text-white p-7 sm:p-10 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-450 text-slate-950 uppercase tracking-wider">
                      Founder Case Study
                    </span>
                    <span className="text-xs text-slate-400">Northbrook, IL · General Restoration &amp; Remodeling</span>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> 100% verified on audit day
                  </span>
                </div>

                <div className="mt-8 grid md:grid-cols-3 gap-8">
                  {/* Before */}
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
                    <div className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono">Before SafeCOI</div>
                    <h3 className="text-lg font-bold text-white mt-2">The spreadsheet scramble</h3>
                    <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Managing 20+ trade subcontractors across multiple jobsites. Certificates lived in email threads, paper folders, and an Excel sheet. Subcontractors submitted whatever they had, often with wrong certificate holders or expired effective dates.
                    </p>
                  </div>

                  {/* The Problem / Wake-up */}
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">The Audit Shock</div>
                    <h3 className="text-lg font-bold text-white mt-2">$14,000+ surprise bill</h3>
                    <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      A year-end Workers' Comp auditor reviewed the files. Three subcontractors had gaps or unverifiable coverage. The auditor reclassified their labor as payroll, handing over a five-figure premium penalty on the spot.
                    </p>
                  </div>

                  {/* After */}
                  <div className="rounded-2xl bg-brand-950/60 border border-brand-500/40 p-6">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono">With SafeCOI</div>
                    <h3 className="text-lg font-bold text-white mt-2">Zero missing COIs, $0 penalty</h3>
                    <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Subs upload via QR code in 30 seconds. SafeCOI calls and emails the carrier to verify policy status. When the next audit arrived, the complete compliance log and time-stamped proof were exported in 2 minutes. Full clearance, zero penalties.
                    </p>
                  </div>
                </div>

                {/* Stat pills */}
                <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-extrabold text-white">30 sec</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Sub upload time from phone</div>
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold text-amber-400">1 business day</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Average carrier validation</div>
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold text-emerald-400">$0</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Audit penalties since launch</div>
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold text-white">3+ hrs/wk</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Time saved on paperwork</div>
                  </div>
                </div>
              </div>

              {/* Testimonials Grid */}
              <div className="mt-10 grid md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7 flex flex-col justify-between shadow-sm">
                  <div>
                    <Quote className="h-8 w-8 text-brand-600 mb-4 opacity-80" />
                    <p className="text-sm sm:text-base text-slate-700 leading-relaxed italic">
                      "We used to spend Monday mornings texting subs for updated insurance certificates, and half the time what they sent had the wrong certificate holder or expired dates. With the upload link and carrier verification, our subs actually submit on time and we don't have to wonder if the policy is real."
                    </p>
                  </div>
                  <div className="mt-6 pt-5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                    <div>
                      <div className="font-bold text-slate-900 text-sm not-italic">Project Manager</div>
                      <div>Commercial General Contractor · Chicago, IL</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 font-mono text-[11px] font-semibold">
                      35+ Trade Subs
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7 flex flex-col justify-between shadow-sm">
                  <div>
                    <Quote className="h-8 w-8 text-brand-600 mb-4 opacity-80" />
                    <p className="text-sm sm:text-base text-slate-700 leading-relaxed italic">
                      "When our insurance auditor came in, having the actual carrier confirmation logged next to every certificate made all the difference. It wasn't just a piece of paper we downloaded — it was verified proof that the policy was active on the day work started."
                    </p>
                  </div>
                  <div className="mt-6 pt-5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                    <div>
                      <div className="font-bold text-slate-900 text-sm not-italic">Managing Partner</div>
                      <div>Residential Remodeling &amp; Repair · Cook County, IL</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 font-mono text-[11px] font-semibold">
                      Audit Cleared
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="py-20 px-4 sm:px-6 bg-slate-50 border-b border-slate-200">
            <div className="max-w-3xl mx-auto">
              <div className="text-center">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  FAQ
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                  Frequently asked questions
                </h2>
              </div>
              <div className="mt-10 divide-y divide-slate-200">
                {HOW_IT_WORKS_FAQS.map((faq, i) => (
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

          {/* CTA */}
          <section className="bg-slate-900 text-white py-16 px-4 sm:px-6 text-center">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Try it on your next job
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
                  to="/about"
                  className="border border-white/25 hover:border-white/50 px-6 py-3 rounded-lg text-sm font-semibold transition"
                >
                  About SafeCOI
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
