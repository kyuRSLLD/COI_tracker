import { Link } from 'react-router-dom'

interface LinkItem {
  label: string
  to: string
  external?: boolean
}

interface Column {
  title: string
  links: LinkItem[]
}

const COLUMNS: Column[] = [
  {
    title: 'Product',
    links: [
      { label: 'Sub tracking', to: '/solutions/subcontractor-coi-tracking' },
      { label: 'ACORD 25 verification', to: '/features/acord-25-endorsement-verification' },
      { label: 'Insurance clause generator', to: '/tools/insurance-clause-generator' },
      { label: 'Pricing', to: '/pricing' },
    ],
  },
  {
    title: 'Industries',
    links: [
      { label: 'General contractors', to: '/solutions/subcontractor-coi-tracking' },
      { label: 'Remodeling & home repair', to: '/industries/remodeling-contractor-compliance' },
      { label: 'Subcontractors', to: '/login?mode=register' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'All articles', to: '/articles/', external: true },
      { label: "Workers' Comp audit guide", to: '/articles/pass-workers-comp-audit-subcontractors/', external: true },
      { label: 'ACORD 25 checklist', to: '/articles/check-acord-25-before-sub-on-site/', external: true },
      { label: 'What is a COI?', to: '/articles/what-is-a-coi/', external: true },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'How it works', to: '/#how-it-works' },
      { label: 'Sign in', to: '/login' },
      { label: 'Start free', to: '/login?mode=register' },
    ],
  },
]

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-12 text-sm text-slate-600">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        {/* Four columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                {col.title}
              </h3>
              <ul className="mt-5 space-y-3 text-xs sm:text-sm">
                {col.links.map((l) => (
                  <li key={l.to}>
                    {l.external ? (
                      <a href={l.to} className="hover:text-slate-900 transition">
                        {l.label}
                      </a>
                    ) : (
                      <Link to={l.to} className="hover:text-slate-900 transition">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-slate-500">
          <p>
            Safecoi is independent B2B compliance software.{' '}
            <strong>Not affiliated with Safeco Insurance.</strong>
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <a href="mailto:backoffice@capitalcrestoration.com" className="hover:text-slate-900">
              backoffice@capitalcrestoration.com
            </a>
            <span>Northbrook, IL</span>
            <span>© {new Date().getFullYear()} safecoi.com</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
