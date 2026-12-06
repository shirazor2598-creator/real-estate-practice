type LogoProps = {
  className?: string
  /** 'dark' for light backgrounds (default), 'light' for dark backgrounds such as the footer */
  variant?: 'dark' | 'light'
}

/** Brand colors via theme tokens: brand-dark #463527, brand-medium #766152 (kept as tokens so high-contrast mode still applies) */
const VARIANTS = {
  dark: { primary: 'stroke-brand-dark', secondary: 'stroke-brand-medium', title: 'text-brand-dark', subtitle: 'text-brand-medium' },
  light: { primary: 'stroke-brand-light', secondary: 'stroke-brand-light/55', title: 'text-brand-light', subtitle: 'text-brand-light/70' },
}

/**
 * Marom ("height" in Hebrew) mark: a minimal stepped tower rising toward a peak,
 * framed by an architectural ground line.
 */
function Logo({ className = '', variant = 'dark' }: LogoProps) {
  const c = VARIANTS[variant]

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" fill="none" aria-hidden="true">
        {/* Ground line */}
        <path d="M4 44h40" className={c.primary} strokeWidth="2" strokeLinecap="square" />
        {/* Stepped tower rising to a peak */}
        <path
          d="M12 44V24h6V14l6-8 6 8v10h6v20"
          className={c.primary}
          strokeWidth="2.5"
          strokeLinejoin="miter"
        />
        {/* Central spine and floor lines */}
        <path d="M24 14v30" className={c.secondary} strokeWidth="1.5" />
        <path d="M15 31h3M15 37h3M30 31h3M30 37h3M21 20h6" className={c.secondary} strokeWidth="1.5" />
      </svg>

      <div className="flex flex-col leading-none">
        <span className={`text-2xl font-extrabold tracking-tight ${c.title}`}>
          מרום
        </span>
        <span className={`mt-1 text-sm font-light tracking-wide ${c.subtitle}`}>
          יזמות ונדל"ן
        </span>
      </div>
    </div>
  )
}

export default Logo
