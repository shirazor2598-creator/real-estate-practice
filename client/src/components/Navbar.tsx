import { useEffect, useRef, useState } from 'react'
import Logo from './Logo'

const NAV_LINKS = [
  { label: 'ראשי', href: '#home' },
  { label: 'פרויקטים', href: '#projects' },
  { label: 'התהליך', href: '#process' },
  { label: 'אודות', href: '#about' },
]

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="10" rx="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeLinecap="round" />
    </svg>
  )
}

type NavbarProps = {
  /** Opens the tenant portal modal (state lives in App) */
  onOpenTenantPortal: () => void
}

function Navbar({ onOpenTenantPortal }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false)
  // Lazy initial value, so a page that loads already scrolled starts in the compact state
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 40)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const close = () => setIsOpen(false)

  // Esc closes the mobile menu and returns focus to the hamburger button
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Solid background once scrolled, or whenever the mobile menu is open
  const isSolid = isScrolled || isOpen

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        isSolid
          ? 'border-brand-medium/20 bg-brand-light/95 shadow-md shadow-brand-dark/5 backdrop-blur-md'
          : 'border-transparent bg-transparent'
      }`}
    >
      <nav
        className={`mx-auto flex max-w-7xl items-center justify-between px-6 transition-all duration-300 lg:px-8 ${
          isScrolled ? 'py-3' : 'py-5'
        }`}
      >
        {/* Right side (RTL start): logo — always returns to the top of the home page */}
        <a href="#home" aria-label="כספי יזמות ונדל״ן – דף הבית" onClick={close}>
          <Logo />
        </a>

        {/* Center: links (desktop) */}
        <ul className="hidden items-center gap-8 lg:flex xl:gap-10">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-[0.9375rem] font-medium text-brand-dark transition-colors duration-300 hover:text-brand-medium"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Left side (RTL end): tenant portal + CTA (desktop) */}
        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={onOpenTenantPortal}
            aria-haspopup="dialog"
            className="inline-flex items-center gap-2 rounded-sm border border-brand-medium/50 px-5 py-2.5 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10"
          >
            <LockIcon />
            אזור דיירים
          </button>
          <a
            href="#contact"
            className="rounded-sm border border-brand-dark bg-brand-dark px-6 py-2.5 text-sm font-medium text-brand-light transition-colors duration-300 hover:border-brand-medium hover:bg-brand-medium"
          >
            צור קשר
          </a>
        </div>

        {/* Hamburger (mobile / tablet) */}
        <button
          ref={menuButtonRef}
          type="button"
          className="p-2 text-brand-dark lg:hidden"
          aria-label={isOpen ? 'סגירת תפריט' : 'פתיחת תפריט'}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            {isOpen ? (
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile menu: always rendered, so it can open and close smoothly (grid rows 0fr -> 1fr).
          inert keeps the hidden links out of keyboard focus and screen readers. */}
      <div
        id="mobile-menu"
        inert={!isOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out lg:hidden ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <ul className="flex max-h-[calc(100dvh-5rem)] flex-col overflow-y-auto border-t border-brand-medium/20 px-6 py-4">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={close}
                  className="block py-3 text-base font-medium text-brand-dark transition-colors duration-300 hover:text-brand-medium"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="pt-3">
              <button
                type="button"
                onClick={() => {
                  close()
                  onOpenTenantPortal()
                }}
                aria-haspopup="dialog"
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-brand-medium/50 px-6 py-3 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10"
              >
                <LockIcon />
                אזור דיירים
              </button>
            </li>
            <li className="pt-3">
              <a
                href="#contact"
                onClick={close}
                className="block rounded-sm bg-brand-dark px-6 py-3 text-center text-sm font-medium text-brand-light transition-colors duration-300 hover:bg-brand-medium"
              >
                צור קשר
              </a>
            </li>
          </ul>
        </div>
      </div>
    </header>
  )
}

export default Navbar
