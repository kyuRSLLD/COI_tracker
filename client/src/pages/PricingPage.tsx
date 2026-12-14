import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Check, ShieldCheck, ChevronDown, Sparkles, PhoneCall, ArrowRight } from 'lucide-react'
import { SEO } from '../components/SEO'
import { MarketingFooter } from '../components/MarketingFooter'

export const PRICING_FAQS = [
  {
    q: 'How does the Starter 3-month free offer work?',
    a: 'When you sign up for the Starter plan, your first 3 months are 100% free with full access to all Starter features: up to 50 active subcontractors, automated renewal requests, AI document extraction, deficiency checks, and 2 team accounts. You can cancel at any time during your 90 days with zero commitment. If you choose to continue after 3 months, billing renews at $29/month (or $290/year if paid annually).',
  },
  {
    q: 'What counts as an active subcontractor?',
    a: 'An active subcontractor is any subcontractor connected to your account who has at least one certificate of insurance on file or has an open, pending COI request. Archived subcontractors and subcontractors who have completed their project scope and have been archived do not count toward your plan limit.',
  },
  {
    q: 'What happens when I reach my plan limit?',
    a: 'When you reach your plan limit, new subcontractor invitations and upload links are paused until you upgrade. We will never lock your existing certificates, prevent you from viewing compliance reports, or stop automated expiration reminders for current subcontractors.',
  },
  {
    q: 'Do subcontractors ever pay to submit or view their insurance?',
    a: 'Never. Subcontractors never pay a single cent. You send them a secure upload link or QR code; they open it on their mobile phone or desktop, upload their ACORD 25 PDF or photo, and they are done. No credit card, no app download, and no forced subscriptions for your trades.',
  },
  {
    q: 'How does billing and cancellation work?',
    a: 'You can choose monthly or annual billing. Annual billing gives you two months free (save ~17%). There are no long-term contracts and no cancellation fees. You can upgrade, downgrade, or cancel anytime from your settings. Your compliance records and audit history remain exportable at all times.',
  },
  {
    q: 'How does the Verified COI ($8/cert) add-on work?',
    a: 'Verified COI is an optional human verification service billed monthly in arrears based on usage. When you click "Request verification" (or enable auto-verify for all incoming certs), our compliance specialists contact the issuing insurance carrier or broker directly to confirm the policy is active and review endorsements. You only pay $8 for certificates that undergo human verification.',
  },
  {
    q: 'What is the Managed Compliance ($4/sub/mo) add-on?',
    a: 'Managed Compliance is a full-service compliance coordination add-on for busy contractors ($149 monthly minimum). Our staff acts as your dedicated compliance department: chasing missing certificates, sending follow-ups, contacting brokers, and resolving coverage deficiencies directly with your subcontractors so your jobs stay protected.',
  },
]

export function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly')
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [starterPrice, setStarterPrice] = useState<number>(29)

  // 30-day A/B test: 50% see $29/mo ($290/yr), 50% see $49/mo ($490/yr) assigned by cookie
  useEffect(() => {
    try {
      const match = document.cookie.match(/(?:^|;\s*)safecoi_starter_price=(\d+)/)
      let price = match ? parseInt(match[1], 10) : null
      if (!price || (price !== 29 && price !== 49)) {
        price = Math.random() < 0.5 ? 29 : 49
        const maxAge = 30 * 24 * 60 * 60 // 30 days
        document.cookie = `safecoi_starter_price=${price}; path=/; max-age=${maxAge}; SameSite=Lax`
      }
      setStarterPrice(price)

      // Generate or retrieve visitor ID
      let visitorId = localStorage.getItem('safecoi_visitor_id')
      if (!visitorId) {
        visitorId = 'v_' + Math.random().toString(36).substring(2, 15)
        localStorage.setItem('safecoi_visitor_id', visitorId)
      }

      // Record impression event
      fetch('/api/analytics/price-test-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: visitorId,
          variant: price === 49 ? 'starter_49' : 'starter_29',
          event_type: 'impression',
          path: '/pricing',
        }),
      }).catch(() => {})
    } catch {}
  }, [])

  const trackCtaClick = (planName: string, price: number) => {
    try {
      const visitorId = localStorage.getItem('safecoi_visitor_id') || 'v_anon'
      fetch('/api/analytics/price-test-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: visitorId,
          variant: starterPrice === 49 ? 'starter_49' : 'starter_29',
          event_type: 'click_cta',
          path: '/pricing',
          plan: planName,
          metadata: { billing_cycle: billingCycle, price },
        }),
      }).catch(() => {})
    } catch {}
  }

  const starterAnnualPrice = starterPrice * 10 // 2 months free = 10x monthly
  const starterAnnualMonthly = Math.round(starterAnnualPrice / 12)

  return (
    <>
      <SEO
        title="SafeCOI Pricing — Simple, Transparent Plans for General Contractors"
        description="Four straightforward plans: Free up to 10 subs, Starter free for your first 3 months (then $29/mo up to 50 subs), Pro $79/mo up to 150 subs, Business $179/mo up to 400 subs. Subcontractors never pay."
        canonical="https://safecoi.com/pricing"
        ogImage="https://safecoi.com/articles/assets/og/pricing.png"
      />
      <div className="bg-white text-slate-800">
        {/* Hero Section */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-xs font-semibold text-brand-800 uppercase tracking-wider font-['JetBrains_Mono']">
            TRANSPARENT, AUDIT-READY PRICING
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 mt-3 tracking-tight">
            One sub with lapsed insurance costs more than this software ever will.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
            Collect, verify, and monitor subcontractor COIs. Built specifically for general contractors who need bulletproof compliance without manual chasing.
          </p>

          {/* Guarantee pill */}
          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Free up to 10 subs · Starter free for your first 3 months · Subcontractors never pay · Cancel anytime</span>
          </div>

          {/* Monthly / Annual Billing Toggle */}
          <div className="mt-10 flex items-center justify-center">
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Monthly billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition inline-flex items-center gap-1.5 ${
                  billingCycle === 'annual'
                    ? 'bg-brand-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Annual billing</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  billingCycle === 'annual' ? 'bg-amber-400 text-slate-950' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  2 months free
                </span>
              </button>
            </div>
          </div>

          {/* Four Plan Cards */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            {/* 1. Free Plan */}
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Free</h2>
                <p className="text-xs text-slate-500 mt-1 min-h-[32px]">
                  For independent contractors getting their sub records organized.
                </p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900">$0</span>
                  <span className="text-xs font-semibold text-slate-500">/ forever</span>
                </div>
                <div className="mt-2 text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-md inline-block">
                  Up to 10 active subs · 1 user
                </div>
              </div>

              <div className="mt-6">
                <Link
                  to="/login?mode=register&plan=Free"
                  onClick={() => trackCtaClick('Free', 0)}
                  className="w-full inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
                >
                  Start free
                </Link>
                <p className="text-center text-[11px] text-slate-400 mt-1.5">No credit card required</p>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Included features</p>
                <ul className="space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Up to 10 active subs</strong> on file</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>1 team user account</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Sub upload link (no login for subs)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>COI storage & document archive</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Expiration tracking & email reminders</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* 2. Starter Plan (Most Popular / 3 Months Free) */}
            <div className="flex flex-col rounded-2xl border-2 border-brand-800 bg-white p-6 shadow-md relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-800 text-white text-[11px] font-bold uppercase tracking-wider px-3.5 py-0.5 rounded-full shadow-xs flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>First 3 Months Free</span>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-900">Starter</h2>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-['JetBrains_Mono']">
                    First 3 mos $0
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 min-h-[32px]">
                  For growing general contractors automating insurance renewals.
                </p>
                <div className="mt-4 flex flex-col">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-emerald-700">$0</span>
                    <span className="text-xs font-semibold text-slate-500">/ first 3 months</span>
                    <span className="text-xs font-bold text-slate-400 line-through decoration-2">
                      ${billingCycle === 'annual' ? starterAnnualMonthly : starterPrice}/mo
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium mt-1">
                    then ${billingCycle === 'annual' ? `${starterAnnualMonthly}/mo ($${starterAnnualPrice}/yr)` : `${starterPrice}/month`}
                  </div>
                </div>
                <div className="mt-2 text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-md inline-block">
                  Up to 50 active subs · 2 users
                </div>
              </div>

              <div className="mt-6">
                <Link
                  to={`/login?mode=register&plan=Starter&billing=${billingCycle}&price=0&trial=3m`}
                  onClick={() => trackCtaClick('Starter', 0)}
                  className="w-full inline-flex items-center justify-center rounded-xl bg-brand-800 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-brand-900 transition"
                >
                  Start 3 months free
                </Link>
                <p className="text-center text-[11px] text-emerald-700 font-medium mt-1.5">Free for 90 days · Cancel anytime</p>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-700 mb-3">Everything in Free, plus</p>
                <ul className="space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Up to 50 active subs</strong> on file</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>2 team user accounts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>AI check:</strong> limits, dates, and additional insured</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Automatic renewal requests</strong> emailed to subs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Workers' comp audit-ready records</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Email support</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* 3. Pro Plan */}
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Pro</h2>
                <p className="text-xs text-slate-500 mt-1 min-h-[32px]">
                  For commercial & residential GCs with multiple active project sites.
                </p>
                <div className="mt-4 flex items-baseline gap-1">
                  {billingCycle === 'monthly' ? (
                    <>
                      <span className="text-4xl font-extrabold text-slate-900">$79</span>
                      <span className="text-xs font-semibold text-slate-500">/ month</span>
                    </>
                  ) : (
                    <>
                      <span className="text-4xl font-extrabold text-slate-900">$66</span>
                      <span className="text-xs font-semibold text-slate-500">/ mo</span>
                      <span className="text-[11px] text-slate-400 ml-1">($790/yr)</span>
                    </>
                  )}
                </div>
                <div className="mt-2 text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-md inline-block">
                  Up to 150 active subs · Unlimited users
                </div>
              </div>

              <div className="mt-6">
                <Link
                  to={`/login?mode=register&plan=Pro&billing=${billingCycle}&price=${billingCycle === 'annual' ? 790 : 79}`}
                  onClick={() => trackCtaClick('Pro', billingCycle === 'annual' ? 790 : 79)}
                  className="w-full inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
                >
                  Start with Pro
                </Link>
                <p className="text-center text-[11px] text-slate-400 mt-1.5">Free signup · Instant access</p>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Everything in Starter, plus</p>
                <ul className="space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Up to 150 active subs</strong> on file</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Unlimited</strong> team user accounts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Project insurance requirements</strong> customization</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Endorsement checks:</strong> CG 20 10, CG 20 37, WOS, P&NC</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Deficiency notices</strong> automatically emailed to subs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Audit export</strong> (PDF & CSV summaries)</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* 4. Business Plan */}
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Business</h2>
                <p className="text-xs text-slate-500 mt-1 min-h-[32px]">
                  For large multi-project contractors requiring accounting integrations.
                </p>
                <div className="mt-4 flex items-baseline gap-1">
                  {billingCycle === 'monthly' ? (
                    <>
                      <span className="text-4xl font-extrabold text-slate-900">$179</span>
                      <span className="text-xs font-semibold text-slate-500">/ month</span>
                    </>
                  ) : (
                    <>
                      <span className="text-4xl font-extrabold text-slate-900">$149</span>
                      <span className="text-xs font-semibold text-slate-500">/ mo</span>
                      <span className="text-[11px] text-slate-400 ml-1">($1,790/yr)</span>
                    </>
                  )}
                </div>
                <div className="mt-2 text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-md inline-block">
                  Up to 400 active subs · Unlimited users
                </div>
              </div>

              <div className="mt-6">
                <Link
                  to={`/login?mode=register&plan=Business&billing=${billingCycle}&price=${billingCycle === 'annual' ? 1790 : 179}`}
                  onClick={() => trackCtaClick('Business', billingCycle === 'annual' ? 1790 : 179)}
                  className="w-full inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
                >
                  Start with Business
                </Link>
                <p className="text-center text-[11px] text-slate-400 mt-1.5">Free signup · Instant access</p>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Everything in Pro, plus</p>
                <ul className="space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Up to 400 active subs</strong> on file</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Payment-hold flag</strong> on non-compliant subs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>QuickBooks & Procore</strong> integration</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Priority phone & email support</strong></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Dedicated onboarding coordinator</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Over 400 Subs Enterprise Banner */}
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">Managing more than 400 active subcontractors?</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                We offer custom high-volume enterprise pricing, dedicated insurance compliance coordinators, custom API connectors, and tailored SLAs.
              </p>
            </div>
            <a
              href="mailto:info@safecoi.com?subject=SafeCOI%20Enterprise%20Pricing%20Inquiry%20(400%2B%20Subs)"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
            >
              <span>Contact us</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Validation Add-Ons Section */}
          <section className="mt-16 text-left" aria-labelledby="addons-heading">
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 uppercase tracking-wider font-['JetBrains_Mono']">
                HUMAN VERIFICATION SERVICES
              </div>
              <h2 id="addons-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                Validation add-ons: real human checks when stakes are high
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Available on any paid plan. Done by trained compliance specialists who contact carriers and audit endorsements.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Addon 1: Verified COI */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-brand-800 font-bold text-sm bg-brand-50 px-3 py-1 rounded-lg">
                      <Sparkles className="w-4 h-4 text-brand-600" />
                      <span>Verified COI</span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">Billed monthly in arrears on usage</span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">$8</span>
                    <span className="text-sm font-semibold text-slate-500">/ certificate</span>
                  </div>
                  <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Our compliance team directly contacts the insurance broker or carrier to confirm the policy is currently in force and actively reviews policy endorsements for compliance.
                  </p>
                  <ul className="mt-5 space-y-2 text-xs text-slate-600">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Direct phone and email contact with issuing agent or carrier</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Endorsement verification (Additional Insured, Waiver of Subrogation, P&NC)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Official <strong>"Verified by SafeCOI" badge with timestamp</strong> on certificate</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>One-click request button per COI, or turn on auto-verify for every incoming COI</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
                  <span>Usage billed monthly</span>
                  <span className="font-semibold text-brand-700">Subcontractors never pay</span>
                </div>
              </div>

              {/* Addon 2: Managed Compliance */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-emerald-900 font-bold text-sm bg-emerald-50 px-3 py-1 rounded-lg">
                      <PhoneCall className="w-4 h-4 text-emerald-700" />
                      <span>Managed Compliance</span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">Added to subscription</span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">$4</span>
                    <span className="text-sm font-semibold text-slate-500">/ active sub / month</span>
                    <span className="text-xs text-slate-400 ml-1">($149 minimum)</span>
                  </div>
                  <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Complete hands-off compliance. SafeCOI compliance coordinators take over the chasing: following up on expiring policies, contacting agents, and resolving deficiencies directly with subcontractors.
                  </p>
                  <ul className="mt-5 space-y-2 text-xs text-slate-600">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Dedicated compliance coordinator assigned to your account</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Proactive chasing of missing and expiring certificates</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Direct resolution of deficiencies (missing limits, missing endorsements)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>100% audit-readiness guarantee for annual workers' comp audits</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
                  <span>Cancel anytime</span>
                  <span className="font-semibold text-emerald-800">Complete hands-off compliance</span>
                </div>
              </div>
            </div>

            <div className="mt-4 text-center">
              <p className="text-xs text-slate-500">
                <strong>Subcontractor Guarantee:</strong> Subcontractors never pay anything to submit, view, or update their certificates.
              </p>
            </div>
          </section>

          {/* Feature Comparison Matrix */}
          <section className="mt-16 text-left" aria-labelledby="matrix-heading">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 id="matrix-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Compare plan features
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                All plans include subcontractor self-service upload links, secure storage, and automated expiration reminders.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th scope="col" className="p-4 sm:p-5 font-bold text-slate-900 w-2/5">Feature</th>
                    <th scope="col" className="p-4 sm:p-5 font-bold text-slate-900 text-center w-1/5">Free</th>
                    <th scope="col" className="p-4 sm:p-5 font-bold text-brand-800 text-center w-1/5 bg-brand-50/50">Starter</th>
                    <th scope="col" className="p-4 sm:p-5 font-bold text-slate-900 text-center w-1/5">Pro</th>
                    <th scope="col" className="p-4 sm:p-5 font-bold text-slate-900 text-center w-1/5">Business</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-4 font-semibold text-slate-800">Monthly price</td>
                    <td className="p-4 text-center font-bold text-slate-700">$0 forever</td>
                    <td className="p-4 text-center font-bold text-emerald-700 bg-brand-50/30">$0 for 3 mos, then $29/mo</td>
                    <td className="p-4 text-center font-bold text-slate-700">$79/mo</td>
                    <td className="p-4 text-center font-bold text-slate-700">$179/mo</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-800">Active subcontractor limit</td>
                    <td className="p-4 text-center font-bold text-slate-700">10</td>
                    <td className="p-4 text-center font-bold text-brand-800 bg-brand-50/30">50</td>
                    <td className="p-4 text-center font-bold text-slate-700">150</td>
                    <td className="p-4 text-center font-bold text-slate-700">400</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-800">Team user accounts</td>
                    <td className="p-4 text-center text-slate-700">1</td>
                    <td className="p-4 text-center text-brand-800 bg-brand-50/30">2</td>
                    <td className="p-4 text-center text-slate-700">Unlimited</td>
                    <td className="p-4 text-center text-slate-700">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">Sub upload link (no login for subs)</td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center bg-brand-50/30"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">COI storage & expiration reminders</td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center bg-brand-50/30"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">AI check: limits, dates, additional insured</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center bg-brand-50/30"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">Automatic renewal requests to subs</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center bg-brand-50/30"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">Insurance requirements per project</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center bg-brand-50/30 text-slate-300">—</td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">Endorsement checks (CG 20 10 / CG 20 37 / WOS / P&NC)</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center bg-brand-50/30 text-slate-300">—</td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">Deficiency notices emailed to subs</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center bg-brand-50/30 text-slate-300">—</td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">Audit export (PDF / CSV)</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center bg-brand-50/30 text-slate-300">—</td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">Payment-hold flag on non-compliant subs</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center bg-brand-50/30 text-slate-300">—</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">QuickBooks & Procore integration</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center bg-brand-50/30 text-slate-300">—</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 text-slate-700">Priority phone & email support</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center bg-brand-50/30 text-slate-300">—</td>
                    <td className="p-4 text-center text-slate-300">—</td>
                    <td className="p-4 text-center"><Check className="w-4 h-4 text-emerald-600 mx-auto" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* FAQ Accordion Section */}
          <section className="mt-16 text-left max-w-3xl mx-auto" aria-labelledby="faq-heading">
            <div className="text-center mb-8">
              <h2 id="faq-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Frequently asked questions
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Have questions about pricing, subcontractor limits, or validation add-ons? Here are the facts.
              </p>
            </div>

            <div className="space-y-3">
              {PRICING_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-4 sm:p-5 text-left text-sm sm:text-base font-bold text-slate-900 hover:bg-slate-50 transition"
                      aria-expanded={isOpen}
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 ml-3 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-5 sm:px-5 sm:pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          {/* Bottom Conversion CTA */}
          <section className="mt-16 rounded-3xl bg-brand-900 text-white p-8 sm:p-12 text-center relative overflow-hidden shadow-md">
            <div className="max-w-2xl mx-auto relative z-10">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Stop risking year-end audit penalties.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-brand-100">
                Set up your contractor account in 60 seconds. Free for up to 10 subcontractors with zero credit card required.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  to="/login?mode=register&plan=Free"
                  onClick={() => trackCtaClick('Free', 0)}
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-900 hover:bg-brand-50 transition shadow-sm"
                >
                  Start free today
                </Link>
                <Link
                  to="/how-it-works"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-brand-300 bg-brand-800/60 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-800 transition"
                >
                  See how verification works
                </Link>
              </div>
              <p className="mt-4 text-[11px] text-brand-200">
                No credit card · Subcontractors never pay · Cancel anytime
              </p>
            </div>
          </section>
        </main>

        <MarketingFooter />
      </div>
    </>
  )
}
