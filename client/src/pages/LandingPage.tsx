/* Hallmark · built: the project · redesign: full · genre: modern-minimal · job: sign up */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShieldCheck, CheckCircle2, Clock, Share2, FileCheck, Users, Lock, ChevronRight, Building, Check,
  Sliders, Search, ArrowUpDown, ChevronDown, Award, TrendingUp, CheckCircle, BarChart3, AlertCircle, PhoneCall,
} from 'lucide-react'
import { SEO } from '../components/SEO'
import { MarketingFooter } from '../components/MarketingFooter'

interface Props {
  onLogin: () => void
}

export const LANDING_FAQS = [
  {
    q: 'How does client-safe sharing protect contractor relationships?',
    a: 'The client report uses anonymous subcontractor labels and may show coverage details, dates, and statuses. It omits subcontractor names, trade, contact details, policy numbers, and carrier information. The report is not verification of insurance.',
  },
  {
    q: 'Do subcontractors need to create an account?',
    a: 'A subcontractor can submit through a unique upload link without creating an account. They open the link, enter policy details, and can attach their ACORD certificate PDF or photo. Connecting through an onboarding invitation requires an account and consent.',
  },
  {
    q: 'What happens when a policy is about to expire?',
    a: 'SafeCOI tracks expiration dates and highlights upcoming renewals. In the live workflow, the system can generate renewal reminders with pre-filled upload links so subcontractors can submit their updated certificate before coverage lapses.',
  },
  {
    q: 'Can our team verify coverage directly with insurance carriers?',
    a: 'Yes. SafeCOI offers carrier verification workflows where our team contacts the issuing broker or carrier to confirm policy authenticity, active status, and coverage limits. Every verification attempt is time-stamped and logged for audit defense.',
  },
  {
    q: "How does SafeCOI help during Workers' Compensation audits?",
    a: 'Auditors look for gaps where an uninsured subcontractor could be added to your payroll. SafeCOI lets you export time-stamped records, certificates, and carrier confirmation logs in one click, proving continuous coverage throughout the policy year.',
  },
]

export function LandingPage({ onLogin }: Props) {
  const navigate = useNavigate()
  const [calcTotal, setCalcTotal] = useState(12)
  const [calcCompliant, setCalcCompliant] = useState(10)
  const score = calcTotal > 0 ? Math.round((calcCompliant / calcTotal) * 100) : 100

  const features = [
    {
      num: '01',
      title: 'Request a COI in seconds',
      body: 'Generate a personalized, secure upload link for each subcontractor. They open the link, enter their policy details, and attach the certificate without downloading an app or creating an account.',
      icon: Clock,
      tint: 'bg-emerald-50 text-emerald-700',
    },
    {
      num: '02',
      title: 'Verify policies before work begins',
      body: 'Digitize policy numbers, limits, and effective dates from ACORD 25 forms. Confirm additional insured status, waiver of subrogation, and primary non-contributory endorsements automatically.',
      icon: FileCheck,
      tint: 'bg-sky-50 text-sky-700',
    },
    {
      num: '03',
      title: 'Stay ahead of policy expirations',
      body: 'Track expiration dates across general liability, workers compensation, auto, and umbrella policies. Automated countdowns alert you before coverage lapses so renewals never slip through.',
      icon: AlertCircle,
      tint: 'bg-amber-50 text-amber-700',
    },
    {
      num: '04',
      title: 'Client-safe compliance sharing',
      body: 'Share real-time project scorecards with project owners and clients. Subcontractor identity and direct contact information remain strictly private to protect your contractor relationships.',
      icon: Share2,
      tint: 'bg-brand-50 text-brand-700',
      highlight: true,
    },
    {
      num: '05',
      title: 'Direct carrier phone verification',
      body: 'Our verification team contacts issuing insurance agencies and carriers to verify policies are in force and coverage details match. Every contact log is time-stamped for audit defense.',
      icon: PhoneCall,
      tint: 'bg-emerald-50 text-emerald-700',
    },
    {
      num: '06',
      title: 'Audit-ready exports on demand',
      body: 'When your year-end workers compensation or general liability insurance audit arrives, export dated certificates, endorsements, and carrier verification records in one organized package.',
      icon: Building,
      tint: 'bg-purple-50 text-purple-700',
    },
  ]

  const faqs = LANDING_FAQS

  return (
    <>
      <SEO
        title="COI Tracking & Validation Software for Contractors | Safecoi"
        description="Safecoi is B2B software that helps general contractors collect, organize, and verify subcontractor COIs and endorsements — so your records are audit-ready before anyone steps on site."
        canonical="https://safecoi.com/"
        ogImage="https://safecoi.com/articles/assets/og/home.png"
      />
      <div className="min-h-screen bg-slate-50 text-slate-800">
        {/* Hero */}
        <section className="bg-slate-950 text-white pt-16 pb-20 px-4 sm:px-6 border-b border-slate-800">
          <div className="max-w-5xl mx-auto text-center">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-white max-w-4xl mx-auto">
              Protect your business. Organize subcontractor COIs.
            </h1>
            <p className="mt-5 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
              Collect certificates in seconds, track expiration dates automatically, and stay audit-ready.
            </p>

            <div className="mt-8 flex flex-wrap justify-center items-center gap-3">
              <Link
                to="/login?mode=register"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 active:bg-emerald-500 transition-colors shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                Start free
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-700 transition-colors"
              >
                Watch the 60-second walkthrough
              </Link>
              <a
                href="#pricing"
                className="inline-flex items-center justify-center px-5 py-3.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white transition-colors"
              >
                View pricing
              </a>
            </div>

            <div className="mt-5 flex flex-wrap justify-center items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span>Free forever for up to 10 subcontractors</span>
              <span className="text-slate-600">/</span>
              <span>Starter plan free for your first 3 months</span>
              <span className="text-slate-600">/</span>
              <span>Instant setup without a card</span>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="text-emerald-400 font-semibold hover:underline">
                Sign in
              </Link>
              . Subcontractor?{' '}
              <Link to="/login" className="text-emerald-400 font-semibold hover:underline">
                Upload your certificate
              </Link>{' '}
              (free for subs).
            </p>

            {/* Product mockup frame */}
            <div className="mt-12 max-w-4xl mx-auto rounded-2xl bg-slate-900 border border-slate-800 p-3 sm:p-5 shadow-lg text-left">
              <div className="rounded-xl bg-white text-slate-900 p-5 sm:p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-800 text-white flex items-center justify-center shadow-xs">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-extrabold text-slate-900 text-base">Riverside Commerce Center</div>
                      <div className="text-xs text-slate-500">Meridian Property Partners (7 subcontractors on site)</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600">86%</div>
                    <div className="text-xs font-semibold text-slate-500">Compliant</div>
                  </div>
                </div>

                {/* Sample sub rows */}
                <div className="mt-4 space-y-2 text-xs">
                  {[
                    { name: 'Horizon Electrical Services', trade: 'Electrical', badge: 'Compliant (180 days left)', color: 'bg-emerald-50 text-emerald-800 border-emerald-200', carrier: 'Liberty Mutual, GL $1M/$2M, Auto $1M, WC, Umbrella $5M' },
                    { name: 'Midwest Mechanical Systems', trade: 'HVAC', badge: 'Expires in 14 days', color: 'bg-amber-50 text-amber-800 border-amber-300', carrier: 'Travelers, GL $1M/$2M, Umbrella $10M' },
                    { name: 'Benchmark Concrete & Foundation', trade: 'Concrete', badge: 'Expired 18 days ago', color: 'bg-rose-50 text-rose-800 border-rose-300 font-semibold', carrier: 'Zurich, renewal required before site access' },
                    { name: 'Titan Steel Erectors', trade: 'Framing & Structural', badge: 'Compliant (220 days left)', color: 'bg-emerald-50 text-emerald-800 border-emerald-200', carrier: 'The Hartford, certificate on file' },
                  ].map((r) => (
                    <div
                      key={r.name}
                      className="p-3 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:border-slate-300 transition-colors"
                    >
                      <div>
                        <span className="font-bold text-slate-900">{r.name}</span>
                        <span className="text-slate-500"> ({r.trade})</span>
                        <div className="text-[11px] text-slate-500 mt-0.5">{r.carrier}</div>
                      </div>
                      <span className={`self-start sm:self-center shrink-0 px-2.5 py-0.5 rounded-full border text-xs font-medium ${r.color}`}>
                        {r.badge}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Green indicates compliant, amber indicates expiring within 30 days, red indicates expired.
                  </span>
                  <span className="text-slate-500 text-[11px]">share: <code>/share/rcc-meridian-2026</code></span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Four Key Numbers */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { num: '01', val: '100%', label: 'Visibility into subcontractor insurance across every job' },
              { num: '02', val: '2 min', label: 'Average time for a subcontractor to upload their COI' },
              { num: '03', val: '0', label: 'Subcontractor contact details exposed to clients' },
              { num: '04', val: '$0', label: 'Spreadsheets touched this month' },
            ].map((c) => (
              <div key={c.num} className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-400 font-medium">{c.num}</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{c.val}</div>
                <div className="text-xs text-slate-600 mt-1 leading-snug">{c.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Audit-readiness banner */}
        <section className="bg-slate-900 text-white py-12 mt-12 border-y border-slate-800">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Audit-ready by default
              </h2>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                One uninsured sub on paper can get added to your payroll at audit time. SafeCOI keeps every active certificate on record, organized by project, status, and trade, so you never scramble for paper.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="/articles/pass-workers-comp-audit-subcontractors/"
                className="text-xs font-bold text-slate-200 hover:text-emerald-400 underline underline-offset-4"
              >
                Read the GC audit survival guide
              </a>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors"
              >
                Get audit-ready free
              </Link>
            </div>
          </div>
        </section>

        {/* How it works — three sides, one platform */}
        <section id="how-it-works" className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-left max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              All three sides of compliance, one place
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Insurance tracking connects general contractor, subcontractor, and client with clear roles and strong privacy walls.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-sm">
                  GC
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-3">General contractor</h3>
                <p className="text-xs text-slate-500 mt-1">Collect, view, monitor, and share</p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">Free up to 10 subs</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">Starter 3 months free</span>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  <li className="flex gap-2"><span className="text-emerald-600 font-bold">✓</span><span>Request COIs with personalized magic links</span></li>
                  <li className="flex gap-2"><span className="text-emerald-600 font-bold">✓</span><span>View submitted coverage details</span></li>
                  <li className="flex gap-2"><span className="text-emerald-600 font-bold">✓</span><span>Expiration countdowns and automated tracking</span></li>
                  <li className="flex gap-2"><span className="text-emerald-600 font-bold">✓</span><span>Generate client-safe project portals in one click</span></li>
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-sm">
                  SUB
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-3">Subcontractor</h3>
                <p className="text-xs text-slate-500 mt-1">Upload, confirm, and stay active</p>
                <div className="mt-3">
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-800 border border-sky-200">Free for subcontractors</span>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  <li className="flex gap-2"><span className="text-sky-600 font-bold">✓</span><span>Open the link with no app or password</span></li>
                  <li className="flex gap-2"><span className="text-sky-600 font-bold">✓</span><span>Enter policy number, carrier, and limits in minutes</span></li>
                  <li className="flex gap-2"><span className="text-sky-600 font-bold">✓</span><span>Attach ACORD PDF or photo right from your phone</span></li>
                  <li className="flex gap-2"><span className="text-sky-600 font-bold">✓</span><span>View expiration dates for certificates on file</span></li>
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                  CLI
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-3">Client or owner</h3>
                <p className="text-xs text-slate-500 mt-1">View, share, and print</p>
                <div className="mt-3">
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">Shared by your general contractor</span>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  <li className="flex gap-2"><span className="text-emerald-600 font-bold">✓</span><span>Live project scorecard (such as 86% compliant)</span></li>
                  <li className="flex gap-2"><span className="text-emerald-600 font-bold">✓</span><span>Available coverage details at a glance</span></li>
                  <li className="flex gap-2"><span className="text-emerald-600 font-bold">✓</span><span>Print-ready compliance report for the job file</span></li>
                  <li className="flex gap-2"><span className="text-emerald-600 font-bold">✓</span><span className="font-semibold text-emerald-800">Subcontractor contact info remains strictly private</span></li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Numbered feature cards */}
        <section className="bg-white py-16 border-y border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="text-left max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Six automated controls to keep every certificate on record
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Built specifically for construction general contractors managing multiple trade subcontractors across active projects.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
              {features.map((f) => (
                <div
                  key={f.num}
                  className={`rounded-2xl p-6 border shadow-sm transition-colors ${
                    f.highlight ? 'bg-emerald-50/40 border-emerald-200' : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-semibold">{f.num}</span>
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${f.tint}`}>
                      <f.icon className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-3">{f.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{f.body}</p>
                  {f.highlight && (
                    <div className="mt-3 inline-flex items-center text-xs font-semibold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      Enforced at both UI and API levels
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive compliance calculator */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
          <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-lg">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                What is your job site compliance score?
              </h2>
              <p className="text-xs text-slate-300 mt-2">
                Slide the counters to simulate your trade roster. Actual scores reflect records and verified statuses.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Total subcontractors on site</span>
                    <span className="font-bold text-white text-base">{calcTotal}</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="40"
                    value={calcTotal}
                    onChange={(e) => {
                      const v = Number(e.target.value)
                      setCalcTotal(v)
                      if (calcCompliant > v) setCalcCompliant(v)
                    }}
                    className="w-full mt-2 accent-emerald-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Marked compliant in this example</span>
                    <span className="font-bold text-white text-base">{calcCompliant}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max={calcTotal}
                    value={calcCompliant}
                    onChange={(e) => setCalcCompliant(Number(e.target.value))}
                    className="w-full mt-2 accent-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

                <div className="text-xs text-slate-400">
                  {calcTotal - calcCompliant} subcontractor{calcTotal - calcCompliant === 1 ? '' : 's'} with expiring, expired, or missing policies, each posing stop-work exposure.
                </div>
              </div>

              <div className="flex flex-col items-center justify-center text-center p-6 rounded-xl bg-slate-800 border border-slate-700">
                <div className="text-5xl sm:text-6xl font-extrabold text-emerald-400">
                  {score}%
                </div>
                <div className="text-xs font-semibold text-slate-400 mt-2">Compliance score</div>
                <div className="mt-2 text-xs text-slate-300">
                  {score >= 90 ? 'Healthy: audit-ready' : score >= 70 ? 'Action needed: send renewals' : 'High risk: stop-work exposure'}
                </div>
                <Link
                  to="/login"
                  className="mt-5 inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors"
                >
                  Sign in to see it live
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="max-w-5xl mx-auto px-4 sm:px-6 py-16 border-t border-slate-200">
          <div className="text-left max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Simple, transparent plans for general contractors
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Subcontractors never pay. General contractors start free forever for up to 10 active subs, with transparent pricing as your job sites grow.
            </p>
          </div>

          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {/* Free Tier */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-colors">
              <div>
                <div className="text-xs font-semibold text-slate-500">Independent contractors</div>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">Free</h3>
                <p className="text-xs text-slate-500 mt-1 min-h-[36px]">
                  For independent contractors getting their sub records organized.
                </p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-black text-slate-900">$0</span>
                  <span className="text-xs text-slate-500 font-medium">/ forever</span>
                </div>
                <div className="text-[11px] text-emerald-700 font-semibold mt-1">Instant setup without a credit card</div>
                <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> <span><strong>Up to 10 active subs</strong> on file</span></li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> 1 team user account</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Sub upload link (no login for subs)</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> COI storage and document archive</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Expiration tracking and reminders</li>
                </ul>
              </div>
              <Link
                to="/login?mode=register"
                className="mt-6 w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Start free
              </Link>
            </div>

            {/* Starter Tier */}
            <div className="rounded-2xl border-2 border-brand-800 bg-white p-6 shadow-sm flex flex-col justify-between relative hover:border-brand-900 transition-colors">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-bold bg-brand-800 text-white shadow-xs">
                First 3 months free
              </div>
              <div>
                <div className="text-xs font-semibold text-brand-700">Growing general contractors</div>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">Starter</h3>
                <p className="text-xs text-slate-500 mt-1 min-h-[36px]">
                  For growing general contractors automating insurance renewals.
                </p>
                <div className="mt-5 flex flex-col">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-emerald-700">$0</span>
                    <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">First 3 months free</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    then $29/mo or $290/yr
                  </div>
                </div>
                <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> <span><strong>Up to 50 active subs</strong> on file</span></li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> 2 team user accounts</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> AI check: limits, dates, and endorsements</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Automatic renewal requests to subs</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Workers comp audit-ready records</li>
                </ul>
              </div>
              <Link
                to="/login?mode=register&plan=Starter"
                className="mt-6 w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-xs font-bold text-white bg-brand-800 hover:bg-brand-900 transition-colors shadow-xs"
              >
                Start 3 months free
              </Link>
            </div>

            {/* Pro Tier (Popular) */}
            <div className="rounded-2xl border-2 border-brand-600 bg-white p-6 shadow-md flex flex-col justify-between relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-bold bg-brand-700 text-white shadow-xs">
                Most popular
              </div>
              <div>
                <div className="text-xs font-semibold text-brand-600">Commercial &amp; residential</div>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">Pro</h3>
                <p className="text-xs text-slate-500 mt-1 min-h-[36px]">
                  For commercial and residential GCs with multiple active project sites.
                </p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-black text-slate-900">$79</span>
                  <span className="text-xs text-slate-500 font-medium">/ month</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">or $790/yr (2 months free)</div>
                <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> <span><strong>Up to 150 active subs</strong> on file</span></li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> <strong>Unlimited team users</strong></li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Project insurance requirements customization</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Endorsements: CG 20 10, CG 20 37, WOS, P&amp;NC</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Deficiency notices emailed to subs</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Audit export (PDF and CSV summaries)</li>
                </ul>
              </div>
              <Link
                to="/login?mode=register"
                className="mt-6 w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-xs"
              >
                Get Pro
              </Link>
            </div>

            {/* Business Tier */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-colors">
              <div>
                <div className="text-xs font-semibold text-slate-500">Multi-project contractors</div>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">Business</h3>
                <p className="text-xs text-slate-500 mt-1 min-h-[36px]">
                  For large multi-project contractors requiring accounting integrations.
                </p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-black text-slate-900">$179</span>
                  <span className="text-xs text-slate-400 font-medium">/ month</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">or $1,790/yr (2 months free)</div>
                <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> <span><strong>Up to 400 active subs</strong> on file</span></li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> <strong>Unlimited team users</strong></li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Payment-hold flag on non-compliant subs</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> QuickBooks and Procore integration</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Priority phone and email support</li>
                  <li className="flex items-start gap-2"><Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Dedicated onboarding coordinator</li>
                </ul>
              </div>
              <Link
                to="/login?mode=register"
                className="mt-6 w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Get Business
              </Link>
            </div>
          </div>

          {/* Enterprise banner */}
          <div className="mt-8 p-5 rounded-xl bg-slate-100 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Managing more than 400 active subcontractors?</h4>
              <p className="text-xs text-slate-600 mt-1">We offer custom high-volume enterprise pricing, dedicated compliance coordinators, custom API connectors, and tailored SLAs.</p>
            </div>
            <a
              href="mailto:backoffice@capitalcrestoration.com?subject=SafeCOI%20Enterprise%20Inquiry"
              className="shrink-0 px-4 py-2 rounded-lg text-xs font-bold text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 transition-colors shadow-xs"
            >
              Contact Enterprise Sales
            </a>
          </div>

          {/* Validation Add-ons callout */}
          <div className="mt-8 grid md:grid-cols-2 gap-5">
            <div className="p-5 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <div className="text-xs font-semibold text-emerald-800">
                Human verification add-on
              </div>
              <h4 className="text-base font-extrabold text-slate-900 mt-1">Verified COI ($8 per certificate)</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Compliance specialists directly contact the issuing insurance broker or carrier to confirm coverage is in force, inspect endorsements, and apply an official timestamped badge.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-sky-50/60 border border-sky-200">
              <div className="text-xs font-semibold text-sky-800">
                Full-service outsourcing
              </div>
              <h4 className="text-base font-extrabold text-slate-900 mt-1">Managed Compliance ($4 per sub monthly)</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Complete hands-off compliance ($149/mo minimum). A dedicated coordinator chases expiring certificates, fixes deficiencies with brokers, and guarantees 100% audit readiness.
              </p>
            </div>
          </div>

          {/* Subcontractor Guarantee & Full Pricing Link */}
          <div className="mt-8 text-left sm:text-center space-y-2">
            <p className="text-xs text-slate-600">
              <strong className="text-slate-900">Subcontractor Guarantee:</strong> Subcontractors never pay anything to submit, view, or update their certificates.
            </p>
            <div>
              <Link to="/pricing" className="text-xs font-bold text-brand-700 hover:text-brand-800 hover:underline">
                Compare all plan features and FAQ on our full pricing page
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Questions we hear from contractors
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {faqs.map((f, i) => (
              <details key={i} className="group bg-white rounded-xl border border-slate-200 p-4 shadow-xs open:ring-1 open:ring-brand-500/30">
                <summary className="font-bold text-sm text-slate-900 cursor-pointer list-none flex items-center justify-between">
                  <span>{f.q}</span>
                  <span className="text-slate-400 group-open:rotate-90 motion-safe:transition-transform motion-reduce:transition-none">›</span>
                </summary>
                <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Field guides — static pages served from /articles */}
        <section className="py-16 bg-slate-100/70 border-t border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Certificates, endorsements, and the gaps between them
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-2xl">
                  Practical reading for general contractors who check paperwork themselves with zero fluff or insurance-speak.
                </p>
              </div>
              <a href="/articles/" className="text-xs sm:text-sm font-bold text-brand-700 hover:underline">
                All articles
              </a>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                {
                  href: '/articles/check-acord-25-before-sub-on-site/',
                  tag: 'ACORD 25',
                  title: 'What to check on an ACORD 25 before a sub starts',
                  blurb: 'Nine checks: named insured, dates, limits, NAIC numbers, endorsements.',
                },
                {
                  href: '/articles/additional-insured-vs-certificate-holder/',
                  tag: 'Endorsements',
                  title: 'Additional insured vs. certificate holder',
                  blurb: 'Why the certificate holder box grants nothing, and what to ask for instead.',
                },
                {
                  href: '/articles/cg-20-10-vs-cg-20-37/',
                  tag: 'ISO forms',
                  title: 'CG 20 10 vs. CG 20 37',
                  blurb: 'Ongoing operations or completed operations (most packets have one, not both).',
                },
              ].map((g) => (
                <a
                  key={g.href}
                  href={g.href}
                  className="group bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-brand-300 transition-colors flex flex-col"
                >
                  <span className="text-[11px] font-semibold text-brand-600">{g.tag}</span>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 leading-snug">{g.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed flex-1">{g.blurb}</p>
                  <span className="mt-2.5 text-xs font-semibold text-brand-700 group-hover:underline">Read article</span>
                </a>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">More guides:</span>
              <a href="/articles/what-is-a-coi/" className="hover:underline text-brand-700">What is a COI?</a>,
              <a href="/articles/pass-workers-comp-audit-subcontractors/" className="hover:underline text-brand-700">Passing a workers comp audit</a>,
              <a href="/articles/waiver-of-subrogation-construction/" className="hover:underline text-brand-700">Waiver of subrogation</a>,
              <a href="/articles/primary-and-non-contributory-endorsement/" className="hover:underline text-brand-700">Primary and non-contributory</a>,
              <a href="/articles/coi-tracking/" className="hover:underline text-brand-700">COI tracking guide</a>
            </div>
          </div>
        </section>

        {/* CTA Pre-footer */}
        <section className="bg-slate-950 text-white py-16 border-t border-slate-800">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to never lose a COI again?
            </h2>
            <p className="text-xs text-slate-300 mt-2">
              Explore the GC dashboard, try the sub upload wizard, and preview the client portal in two minutes.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors shadow-md"
              >
                Sign in to get started
              </Link>
              <Link
                to="/share/rcc-meridian-2026"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
              >
                View sample client portal
              </Link>
            </div>
            <p className="text-xs text-slate-500 mt-5">
              Railway deployment-ready, PostgreSQL, AWS S3, and client-safe privacy by design.
            </p>
          </div>
        </section>

        <MarketingFooter />
      </div>
    </>
  )
}
