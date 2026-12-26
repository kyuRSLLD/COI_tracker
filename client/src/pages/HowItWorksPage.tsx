/* Hallmark · built: the project · redesign: polish · genre: modern-minimal · job: product walkthrough */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronDown,
  FileText,
  PhoneCall,
  Clock,
  Play,
} from 'lucide-react'
import { SEO } from '../components/SEO'
import { MarketingFooter } from '../components/MarketingFooter'

export const HOW_IT_WORKS_FAQS = [
  {
    q: 'How does SafeCOI validate a certificate with the insurance company?',
    a: 'After a COI is uploaded and its details are digitized, the SafeCOI team contacts the issuing insurance company or agency to confirm the certificate is authentic, the policy is currently in force, and the coverage limits match. Every contact attempt is logged with date, time, and outcome for your records.',
  },
  {
    q: 'What do you need from the subcontractor to validate?',
    a: 'Just the COI — a photo or PDF of the ACORD 25 certificate itself. SafeCOI reads the policy number, insurer, producer agency, effective and expiration dates, and contact information directly from the document.',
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
  const [isPlaying, setIsPlaying] = useState(false)

  return (
    <>
      <SEO
        title="How SafeCOI Works — Certificate of Insurance Verification Process"
        description="See how SafeCOI validates COIs: upload intake, AI extraction, call and email verification with the insurance company, and audit-ready records. Every step logged."
        canonical="https://safecoi.com/how-it-works"
        ogImage="https://safecoi.com/articles/assets/og/how-it-works.png"
      />
      <div className="min-h-screen flex flex-col bg-white text-slate-800">
        <main className="flex-1">
          {/* Header & 16:9 Demo Player on White */}
          <section className="bg-white pt-4 sm:pt-8 pb-6 px-4 sm:px-6 border-b border-slate-200">
            <div className="max-w-4xl mx-auto text-left">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                How SafeCOI works
              </h1>
              <p className="mt-1.5 sm:mt-2 text-xs sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                Watch how general contractors collect subcontractor certificates, track expiration dates, and produce audit-ready compliance reports in 60 seconds.
              </p>

              {/* 16:9 Demo Video (YouTube Facade Pattern for sub-1.5s mobile LCP) */}
              <div className="mt-3 sm:mt-4 aspect-video w-full rounded-xl sm:rounded-2xl overflow-hidden bg-slate-950 shadow-md border border-slate-200 relative">
                {isPlaying ? (
                  <iframe
                    className="w-full h-full"
                    src="https://www.youtube-nocookie.com/embed/4om0_NBpwIA?autoplay=1&rel=0"
                    title="How SafeCOI works — Product Walkthrough"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsPlaying(true)}
                    aria-label="Play SafeCOI 60-second product walkthrough video"
                    className="w-full h-full relative block group cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <img
                      src="/walkthrough-poster.webp"
                      alt="How SafeCOI works — Product Walkthrough"
                      {...{ fetchpriority: 'high' }}
                      width={1280}
                      height={720}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-slate-950/25 group-hover:bg-slate-950/15 transition-colors flex items-center justify-center">
                      <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200">
                        <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-0.5 text-slate-900" />
                      </div>
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 px-2 py-1 bg-slate-950 text-white text-[11px] sm:text-xs font-medium rounded shadow-sm">
                      1:00
                    </span>
                  </button>
                )}
              </div>

              {/* Single Amber Start Free Button */}
              <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-3">
                <Link
                  to="/login?mode=register"
                  className="bg-amber-450 hover:bg-amber-500 active:bg-amber-600 text-brand-950 font-bold px-6 py-2.5 sm:py-3 rounded-lg text-sm transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  Start free
                </Link>
                <span className="text-xs text-slate-500">
                  Free forever for up to 10 subs / Starter free for 3 months, then $29/mo /{' '}
                  <Link to="/pricing" className="text-brand-600 hover:underline font-semibold">
                    View all plans
                  </Link>
                </span>
              </div>
            </div>
          </section>

          {/* Four steps as short numbered rows separated by rules + Redacted COI record / Carrier log */}
          <section className="py-12 sm:py-16 px-4 sm:px-6 bg-slate-50 border-b border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start">
                {/* Left: Four Numbered Rows separated by rules */}
                <div className="lg:col-span-6">
                  <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Four steps. Every record audit-ready.
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600">
                    From mobile intake to year-end Workers' Comp audit defense.
                  </p>

                  <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                    <div className="py-4 flex items-start gap-3">
                      <span className="text-xs font-bold font-mono text-brand-600 mt-0.5">01</span>
                      <div>
                        <strong className="text-slate-900 text-sm">Request:</strong>{' '}
                        <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          Your subcontractor receives a personal upload link with no app or password required, then uploads their ACORD 25 PDF or snaps a photo from their phone.
                        </span>
                      </div>
                    </div>

                    <div className="py-4 flex items-start gap-3">
                      <span className="text-xs font-bold font-mono text-brand-600 mt-0.5">02</span>
                      <div>
                        <strong className="text-slate-900 text-sm">Track:</strong>{' '}
                        <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          Certificates are automatically sorted by trade, project, and coverage status, with a live countdown alerting you before any policy expires.
                        </span>
                      </div>
                    </div>

                    <div className="py-4 flex items-start gap-3">
                      <span className="text-xs font-bold font-mono text-brand-600 mt-0.5">03</span>
                      <div>
                        <strong className="text-slate-900 text-sm">Verify:</strong>{' '}
                        <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          AI and compliance specialists verify policy limits and required endorsements (CG 20 10 / CG 20 37) with issuing carriers, logging every contact attempt.
                        </span>
                      </div>
                    </div>

                    <div className="py-4 flex items-start gap-3">
                      <span className="text-xs font-bold font-mono text-brand-600 mt-0.5">04</span>
                      <div>
                        <strong className="text-slate-900 text-sm">Audit:</strong>{' '}
                        <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          Export dated certificates, endorsements (CG 20 10 / CG 20 37), and verified carrier logs in one click when audit time arrives.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Single Attributed Example */}
                  <div className="mt-6 p-4 rounded-xl border border-slate-200 bg-white shadow-xs text-xs text-slate-700">
                    <p className="italic leading-relaxed">
                      "When our insurance auditor came in, having the carrier phone confirmation date logged next to every certificate cleared all 35 trade files without a penalty."
                    </p>
                    <p className="mt-2 font-bold text-slate-900 not-italic">
                      Project Manager, Commercial General Contractor (Chicago, IL, 35 trade subcontractors)
                    </p>
                  </div>
                </div>

                {/* Right: Redacted COI Record & Carrier Phone Log */}
                <div className="mt-8 lg:mt-0 lg:col-span-6">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm text-left">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900">
                        <FileText className="w-4 h-4 text-brand-600" />
                        <span>ACORD 25 Record</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> VERIFIED
                      </span>
                    </div>

                    {/* Redacted Certificate Metadata */}
                    <div className="mt-3 space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Insured:</span>
                        <span className="font-semibold text-slate-900">Horizon Electrical Services LLC</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">FEIN / Tax ID:</span>
                        <span className="text-slate-600 font-medium"><code>XX-XXX<span className="bg-slate-900 text-slate-900 rounded px-1 select-none">████</span></code></span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Project:</span>
                        <span className="font-semibold text-slate-900">Riverside Commerce Center (Div 26)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Certificate Holder:</span>
                        <span className="font-semibold text-slate-900">Apex Construction Group LLC</span>
                      </div>
                    </div>

                    {/* Policy Lines */}
                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-[11px]">
                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex justify-between items-center">
                        <div>
                          <div className="font-bold text-slate-900">General Liability · Travelers</div>
                          <div className="text-slate-500 font-mono text-[10px]">#GL-8842-<span className="bg-slate-900 text-slate-900 rounded px-1 select-none">████</span>-01</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-900">$1M / $2M</div>
                          <div className="text-emerald-700 font-medium">Exp: 10/31/2027</div>
                        </div>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex justify-between items-center">
                        <div>
                          <div className="font-bold text-slate-900">Workers' Comp · Liberty Mutual</div>
                          <div className="text-slate-500 font-mono text-[10px]">#WC-5510-<span className="bg-slate-900 text-slate-900 rounded px-1 select-none">████</span>-02</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-900">$1,000,000</div>
                          <div className="text-emerald-700 font-medium">Exp: 11/15/2027</div>
                        </div>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex justify-between items-center">
                        <div>
                          <div className="font-bold text-slate-900">Excess Umbrella · Travelers</div>
                          <div className="text-slate-500 font-mono text-[10px]">#UMB-3301-<span className="bg-slate-900 text-slate-900 rounded px-1 select-none">████</span>-01</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-900">$5,000,000</div>
                          <div className="text-emerald-700 font-medium">Exp: 10/31/2027</div>
                        </div>
                      </div>
                    </div>

                    {/* Endorsements Checklist */}
                    <div className="mt-3 grid grid-cols-2 gap-1 text-[11px] text-slate-700 border-t border-slate-100 pt-2.5">
                      <div className="flex items-center gap-1 text-emerald-800 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> CG 20 10 (Ongoing)
                      </div>
                      <div className="flex items-center gap-1 text-emerald-800 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> CG 20 37 (Completed)
                      </div>
                      <div className="flex items-center gap-1 text-emerald-800 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Primary &amp; Non-Contrib.
                      </div>
                      <div className="flex items-center gap-1 text-emerald-800 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Waiver of Subrogation
                      </div>
                    </div>

                    {/* Redacted Carrier Verification Audit Log */}
                    <div className="mt-3.5 rounded-xl bg-slate-950 text-slate-200 p-3 text-[11px] font-mono leading-relaxed space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-emerald-400 font-bold border-b border-slate-800 pb-1">
                        <span className="flex items-center gap-1"><PhoneCall className="w-3 h-3" /> CARRIER AUDIT LOG</span>
                        <span>2026-11-12 14:22 CST</span>
                      </div>
                      <p className="text-slate-300 pt-1">
                        <span className="text-amber-400">Underwriter:</span> Travelers Agent Desk (Auth #<span className="bg-slate-700 text-slate-700 rounded px-1">█████</span>)<br />
                        <span className="text-amber-400">Result:</span> Policy in force. Endorsements confirmed. Additional insured wording stamped for Apex Construction Group.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ Section */}
          <section className="py-12 sm:py-16 px-4 sm:px-6 bg-white border-b border-slate-200">
            <div className="max-w-3xl mx-auto text-left">
              <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Frequently asked questions
              </h2>
              <div className="mt-6 divide-y divide-slate-200">
                {HOW_IT_WORKS_FAQS.map((faq, i) => (
                  <div key={i} className="py-4">
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full flex items-center justify-between text-left font-bold text-slate-900 hover:text-brand-600 gap-4"
                    >
                      <span className="text-sm sm:text-base">{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 motion-safe:transition-transform motion-reduce:transition-none ${openFaq === i ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {openFaq === i && (
                      <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Video Transcript (collapsible) */}
              <details className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 text-left">
                <summary className="font-bold text-sm text-slate-900 cursor-pointer flex items-center justify-between select-none">
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500" />
                    Video transcript (60 seconds)
                  </span>
                  <span className="text-xs text-brand-600 font-semibold hover:underline">View text</span>
                </summary>
                <div className="mt-4 text-xs sm:text-sm text-slate-700 space-y-3 leading-relaxed border-t border-slate-200 pt-3">
                  <p><strong>0:00:</strong> Every sub on your job site needs a current certificate of insurance. Chase them by email, and coverage gaps slip through... until an audit finds them. SafeCOI keeps every subcontractor's COI in one place: organized, monitored, and audit-ready.</p>
                  <p><strong>0:14:</strong> <em>Step 1: Request a COI in seconds.</em> Your sub gets a personal link. No app, no password. They upload their ACORD form, or just snap a photo.</p>
                  <p><strong>0:26:</strong> <em>Step 2: Track it all.</em> Certificates are sorted by trade, project, and status, with a live expiration countdown so you see gaps before they happen.</p>
                  <p><strong>0:37:</strong> <em>Step 3: Carrier verification.</em> Our compliance team contacts the issuing insurer to confirm policies are in force and endorsements match, logging every attempt with time stamps.</p>
                  <p><strong>0:48:</strong> <em>Step 4: Audit export.</em> When audit time comes, export dated COIs, endorsements, and renewal dates in one click.</p>
                  <p><strong>0:55:</strong> Subs upload free. General contractors start free for 3 months, then just $29 a month. Get audit-ready at SafeCOI.com.</p>
                </div>
              </details>
            </div>
          </section>
        </main>

        <MarketingFooter />
      </div>
    </>
  )
}
