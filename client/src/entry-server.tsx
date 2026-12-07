import type { ReactElement } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { Navbar } from './components/Navbar'
import { LandingPage } from './pages/LandingPage'
import { PricingPage } from './pages/PricingPage'
import { SubcontractorCoiTrackingPage } from './pages/solutions/SubcontractorCoiTrackingPage'
import { RemodelingContractorCompliancePage } from './pages/industries/RemodelingContractorCompliancePage'
import { Acord25EndorsementVerificationPage } from './pages/features/Acord25EndorsementVerificationPage'
import { InsuranceClauseGeneratorPage } from './pages/tools/InsuranceClauseGeneratorPage'
import { AboutPage } from './pages/AboutPage'
import { HowItWorksPage } from './pages/HowItWorksPage'
import { LANDING_FAQS } from './pages/LandingPage'
import { PRICING_FAQS } from './pages/PricingPage'
import { ABOUT_FAQS } from './pages/AboutPage'
import { HOW_IT_WORKS_FAQS } from './pages/HowItWorksPage'

/**
 * Marketing routes that are pre-rendered to static HTML at build time.
 * Keep in sync with MARKETING_META / PRERENDERED_PAGES in server/src/seo.ts.
 */
const PAGES: Record<string, () => ReactElement> = {
  '/': () => <LandingPage onLogin={() => {}} />,
  '/pricing': () => <PricingPage />,
  '/about': () => <AboutPage />,
  '/how-it-works': () => <HowItWorksPage />,
  '/solutions/subcontractor-coi-tracking': () => <SubcontractorCoiTrackingPage />,
  '/industries/remodeling-contractor-compliance': () => <RemodelingContractorCompliancePage />,
  '/features/acord-25-endorsement-verification': () => <Acord25EndorsementVerificationPage />,
  '/tools/insurance-clause-generator': () => <InsuranceClauseGeneratorPage />,
}

export const PRERENDER_ROUTES = Object.keys(PAGES)

/**
 * Renders a marketing route to the exact markup the anonymous client renders:
 * the shell div, the public navbar, and the page inside <main>.
 */
export function render(pathname: string): string {
  const Page = PAGES[pathname]
  if (!Page) throw new Error(`No pre-render entry for ${pathname}`)
  return renderToString(
    <StaticRouter location={pathname}>
      <div className="min-h-screen flex flex-col">
        <Navbar user={null} onLogout={() => {}} />
        <main className="flex-1">
          <Page />
        </main>
      </div>
    </StaticRouter>,
  )
}

function faqPage(faqs: Array<{ q: string; a: string }>, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

function pricingSoftwareApplication() {
  return {
    '@type': 'SoftwareApplication',
    '@id': 'https://safecoi.com/#software',
    name: 'SafeCOI',
    url: 'https://safecoi.com/pricing',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Certificate of Insurance Validation Software',
    operatingSystem: 'Web, iOS, Android (PWA)',
    description: 'AI-powered Certificate of Insurance (COI) tracking, automated ACORD 25 verification, and compliance management for general contractors. Not affiliated with Safeco Insurance.',
    offers: [
      {
        '@type': 'Offer',
        name: 'Free',
        price: '0',
        priceCurrency: 'USD',
        description: 'Up to 10 active subcontractors, 1 team user. Sub upload links, COI storage, and automated expiration reminders. Free forever.',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '0',
          priceCurrency: 'USD',
          billingDuration: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
        },
      },
      {
        '@type': 'Offer',
        name: 'Starter',
        price: '29',
        priceCurrency: 'USD',
        description: 'Up to 50 active subcontractors, 2 team users. AI check (limits, dates, additional insured) and automated renewal requests. $29/mo or $290/yr (2 months free).',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '29',
          priceCurrency: 'USD',
          billingDuration: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
        },
      },
      {
        '@type': 'Offer',
        name: 'Pro',
        price: '79',
        priceCurrency: 'USD',
        description: 'Up to 150 active subcontractors, unlimited team users. Project insurance requirements, endorsement checks (CG 20 10 / CG 20 37 / WOS / P&NC), deficiency notices, and audit export. $79/mo or $790/yr.',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '79',
          priceCurrency: 'USD',
          billingDuration: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
        },
      },
      {
        '@type': 'Offer',
        name: 'Business',
        price: '179',
        priceCurrency: 'USD',
        description: 'Up to 400 active subcontractors, unlimited team users. Payment-hold flags, QuickBooks & Procore integrations, and priority support. $179/mo or $1,790/yr.',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '179',
          priceCurrency: 'USD',
          billingDuration: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
        },
      },
      {
        '@type': 'Offer',
        name: 'Verified COI Add-On',
        price: '8',
        priceCurrency: 'USD',
        description: 'Human verification of certificate with carrier/broker and endorsement audit. Billed in arrears at $8 per certificate.',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '8',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'Offer',
        name: 'Managed Compliance Add-On',
        price: '4',
        priceCurrency: 'USD',
        description: 'Complete hands-off compliance. Staff chases missing COIs and fixes deficiencies with subs. $4 per active sub per month ($149 minimum).',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '4',
          priceCurrency: 'USD',
          billingDuration: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
        },
      },
    ],
  }
}

/**
 * Route-specific JSON-LD built from the same FAQ arrays the page renders, so the
 * markup can never drift from the visible copy.
 */
export function structuredData(pathname: string): string {
  const url = pathname === '/' ? 'https://safecoi.com/' : `https://safecoi.com${pathname}`
  if (pathname === '/') {
    return JSON.stringify(faqPage(LANDING_FAQS, url))
  }
  if (pathname === '/pricing') {
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        pricingSoftwareApplication(),
        faqPage(PRICING_FAQS, url),
      ],
    })
  }
  if (pathname === '/about') {
    return JSON.stringify(faqPage(ABOUT_FAQS, url))
  }
  if (pathname === '/how-it-works') {
    return JSON.stringify(faqPage(HOW_IT_WORKS_FAQS, url))
  }
  return ''
}
