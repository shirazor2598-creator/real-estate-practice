import Logo from './Logo'

const FOOTER_LINKS = [
  { label: 'ראשי', href: '#home' },
  { label: 'פרויקטים', href: '#projects' },
  { label: 'התהליך', href: '#process' },
  { label: 'אודות', href: '#about' },
  { label: 'צור קשר', href: '#contact' },
]

// Computed once at load time (not during render), so the copyright year stays current
const CURRENT_YEAR = new Date().getFullYear()

type FooterProps = {
  /** Opens the admin CRM dashboard */
  onOpenAdmin: () => void
}

function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-brand-dark text-brand-light">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col gap-10 py-14 md:flex-row md:items-center md:justify-between">
          <a href="#home" aria-label="כספי יזמות ונדל״ן – חזרה לראש העמוד" className="self-start md:self-auto">
            <Logo variant="light" />
          </a>

          <nav aria-label="ניווט תחתון">
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm font-medium text-brand-light/80 transition-colors duration-300 hover:text-brand-light"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* pb-24: room for the floating WhatsApp / accessibility buttons at the end of the page */}
        <div className="flex flex-col gap-3 border-t border-brand-light/15 pt-6 pb-24 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-light text-brand-light/60">
            © {CURRENT_YEAR} כספי יזמות ונדל"ן. כל הזכויות שמורות.
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 self-start text-xs font-light text-brand-light/45 transition-colors duration-300 hover:text-brand-light/85 sm:self-auto"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="5" y="11" width="14" height="10" rx="1.5" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            כניסת הנהלה (CRM)
          </button>
        </div>
      </div>
    </footer>
  )
}

export default Footer
