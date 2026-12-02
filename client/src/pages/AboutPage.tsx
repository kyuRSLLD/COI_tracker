import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck, ArrowRight, HelpCircle, MapPin, Mail, Sparkles,
  FileText, QrCode, Clock, Building2,
} from 'lucide-react'
import { SEO } from '../components/SEO'
import { MarketingFooter } from '../components/MarketingFooter'

export const ABOUT_FAQS = [
  {
    q: 'Who is SafeCOI for?',
    a: 'General contractors, residential remodelers, home-repair contractors, and property maintenance teams who hire subcontractors and need to keep their certificates of insurance organized, current, and audit-ready.',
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
    a: 'The General Contractor plan is free for your first six months with no credit card required. After that it is $10 per month, month-to-month, cancel anytime. Your compliance records are always exportable.',
  },
  {
    q: 'How can I reach the SafeCOI team?',
    a: 'Email us at backoffice@capitalcrestoration.com — we are based in Northbrook, Illinois and typically respond within one business day.',
  },
]

export function AboutPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  return (
    <>
      <SEO
        title="About SafeCOI — Construction COI Tracking Built for General Contractors"
        description="SafeCOI is independent B2B compliance software built in Northbrook, IL for general contractors who need to collect, organize, and verify subcontractor COIs — without spreadsheets."
        canonical="https://safecoi.com/about"
        ogImage="https://safecoi.com/articles/assets/og/about.png"
      />
      <div className="bg-white text-slate-800">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-950 via-slate-900 to-slate-950 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-brand-600/20 via-transparent to-transparent pointer-events-none" />
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-20 relative text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-slate-200 border border-white/10 font-mono tracking-wider">
              ABOUT SAFECOI
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-6 leading-tight">
              Built by contractors' frustration,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-sky-300 to-emerald-300">
                not insurance companies.
              </span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              SafeCOI gives general contractors one place for every subcontractor certificate — collected, organized by trade, status, and project, and kept on record for your Workers' Comp audits and insurance reviews.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/login?mode=register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-slate-950 bg-gradient-to-r from-emerald-300 to-emerald-400 hover:from-emerald-400 hover:to-emerald-500 transition shadow-lg shadow-emerald-500/30"
              >
                Start free for 6 months <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-white border border-white/20 hover:bg-white/10 transition"
              >
                View pricing
              </Link>
            </div>
          </div>
        </section>

        {/* Why we built this */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">OUR STORY</div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
            Why we built SafeCOI
          </h2>
          <div className="mt-6 space-y-5 text-base text-slate-600 leading-relaxed">
            <p>
              Managing subcontractors across multiple job sites means tracking dozens of insurance policies, each with its own expiration date, carrier, and endorsement language. Most contractors do this in a spreadsheet — until a renewal slips, a sub shows up uninsured, or the year-end Workers' Comp auditor hands over a five-figure surprise bill for undocumented labor.
            </p>
            <p>
              We run a business in <strong>Northbrook, Illinois</strong>, and we lived this exact headache. Insurance brokers are great at selling coverage, but nobody was giving the contractor — the person actually standing on the job site with the risk — an organized, trustworthy system to collect certificates, watch expiration dates, and produce clean compliance files on demand.
            </p>
            <p>
              So we built SafeCOI: simple enough that a subcontractor can upload a COI in thirty seconds from their phone, smart enough to read the ACORD 25 with AI, and thorough enough to keep your files audit-ready from bid award through closeout.
            </p>
          </div>
          <div className="mt-10 rounded-2xl bg-slate-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 font-mono">THE PRINCIPLE</div>
              <p className="mt-2 text-lg sm:text-xl font-bold leading-snug">
                AI extracts. Humans decide. Software never makes coverage determinations for you.
              </p>
            </div>
            <Link
              to="/features/acord-25-endorsement-verification"
              className="shrink-0 inline-flex items-center gap-2 text-sm font-bold text-emerald-300 hover:text-emerald-200"
            >
              See how verification works →
            </Link>
          </div>
        </section>

        {/* What it is — three pillars */}
        <section className="bg-slate-50 py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">THE PRODUCT</div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                What SafeCOI actually does
              </h2>
              <p className="mt-3 text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
                Three jobs, done well. Nothing extra.
              </p>
            </div>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Collect</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Send subs a secure upload link or show a QR code. They snap a photo and submit — no apps, no passwords, no fees.
                  </p>
                </div>
                <Link to="/solutions/subcontractor-coi-tracking" className="mt-6 text-xs font-bold text-brand-700 hover:underline">
                  Sub tracking workflow →
                </Link>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-4">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Organize</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Certificates grouped by trade, project, status, and expiration. Every prior version kept for audit reconstruction.
                  </p>
                </div>
                <a href="/articles/pass-workers-comp-audit-subcontractors/" className="mt-6 text-xs font-bold text-brand-700 hover:underline">
                  Audit preparation guide →
                </a>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Verify & Monitor</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    AI reads the ACORD 25, checks Additional Insured, Waiver of Subrogation, and Primary/Non-Contributory wording, flags gaps, and tracks dates.
                  </p>
                </div>
                <Link to="/features/acord-25-endorsement-verification" className="mt-6 text-xs font-bold text-brand-700 hover:underline">
                  Endorsement verification →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How we're different */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center">
            <div className="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">DIFFERENTIATORS</div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              How we're different from the alternatives
            </h2>
          </div>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">VS. SPREADSHEETS</div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">Dates don't lie. Spreadsheets go stale.</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                SafeCOI attaches the actual documents to the row, keeps version history, and surfaces expiration alerts before an auditor finds them.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">VS. MANAGED SERVICES</div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">You keep the decision. We do the legwork.</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Services charge $100+/month per project to do the clicking. SafeCOI gives your team the tool at $10/month and keeps you in control.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">VS. GENERIC COMPLIANCE TOOLS</div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">Built for construction, not HR</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                ACORD 25 fields, trades, projects, additional-insured endorsements, and WC-audit-friendly records — not vendor risk matrices.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">FOR CLIENTS</div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">Shareable compliance without exposed contacts</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Project scorecards your clients can view for free — with subcontractor contact details protected to preserve your business relationships.
              </p>
            </div>
          </div>
        </section>

        {/* Who it's for */}
        <section className="bg-slate-50 py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
            <div className="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">AUDIENCE</div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              Who SafeCOI is for
            </h2>
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
              {[
                { title: 'Commercial GCs', desc: 'Managing 10-100+ subs across jobs with strict owner requirements.' },
                { title: 'Residential remodelers', desc: 'Roofing, plumbing, electrical subs — with clients who ask for proof.' },
                { title: 'Home-repair contractors', desc: 'One-person and small crews juggling handyman and trade subs.' },
                { title: 'Property maintenance teams', desc: 'Trade compliance for apartments, condos, and retail properties.' },
              ].map((p) => (
                <div key={p.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="w-9 h-9 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center mb-3">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-xs text-slate-500">
              See also:{' '}
              <Link to="/industries/remodeling-contractor-compliance" className="font-semibold text-brand-700 hover:underline">
                Remodeling contractor compliance
              </Link>
            </p>
          </div>
        </section>

        {/* Company facts & contact */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">COMPANY</div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
            Company facts
          </h2>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Team</div>
              <div className="mt-1 font-bold text-slate-900">The SafeCOI team</div>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Location</div>
              <div className="mt-1 font-bold text-slate-900">Northbrook, Illinois</div>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Contact email</div>
              <div className="mt-1 font-bold text-slate-900">
                <a href="mailto:backoffice@capitalcrestoration.com" className="hover:underline">backoffice@capitalcrestoration.com</a>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Pricing</div>
              <div className="mt-1 font-bold text-slate-900">6 months free · then $10/mo · subs free</div>
            </div>
          </div>
          <div className="mt-6 rounded-2xl bg-amber-50 border border-amber-200 p-5 text-xs text-amber-900 leading-relaxed">
            <strong>Independence statement:</strong> SafeCOI is independent B2B compliance software and is not affiliated with Safeco Insurance. SafeCOI is not an insurance broker, agent, carrier, or law firm — nothing on this site is legal or insurance advice. Always consult a licensed broker or attorney for coverage decisions.
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
          <div className="text-xs font-bold uppercase tracking-wider text-brand-600 font-mono">FAQ</div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            Frequently asked questions
          </h2>
          <div className="mt-8 divide-y divide-slate-200">
            {ABOUT_FAQS.map((faq, i) => (
              <div key={faq.q} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full text-left flex items-center justify-between gap-4 font-bold text-slate-900 text-sm sm:text-base"
                >
                  <span className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-brand-600 shrink-0" />
                    {faq.q}
                  </span>
                  <span className="text-xs text-slate-400 shrink-0">{openFaq === i ? '▲' : '▼'}</span>
                </button>
                {openFaq === i && (
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed pl-6">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-slate-900 text-white py-16 text-center">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Ready to get your subs' COIs under control?
            </h2>
            <p className="mt-3 text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
              Start with the free six-month trial. Your first certificate uploaded in minutes, no credit card required.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/login?mode=register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-slate-950 bg-gradient-to-r from-emerald-300 to-emerald-400 hover:from-emerald-400 hover:to-emerald-500 transition"
              >
                Start free for 6 months →
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-white border border-white/20 hover:bg-white/10 transition"
              >
                Pricing
              </Link>
              <a
                href="/articles/"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-white/80 hover:text-white transition"
              >
                Read our field guides
              </a>
            </div>
            <p className="mt-6 text-xs text-slate-500">
              Questions? <a href="mailto:backoffice@capitalcrestoration.com" className="underline hover:text-slate-300">backoffice@capitalcrestoration.com</a>
            </p>
          </div>
        </section>

        <MarketingFooter />
      </div>
    </>
  )
}
