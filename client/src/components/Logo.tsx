type LogoProps = {
  className?: string
  /** 'dark' for light backgrounds (default), 'light' for dark backgrounds such as the footer */
  variant?: 'dark' | 'light'
}

const VARIANTS = {
  dark: {
    primary: 'stroke-brand-dark',
    secondary: 'stroke-brand-medium',
    title: 'text-brand-dark',
    subtitle: 'text-brand-medium',
  },
  light: {
    primary: 'stroke-brand-light',
    secondary: 'stroke-brand-light/55',
    title: 'text-brand-light',
    subtitle: 'text-brand-light/70',
  },
}

function Logo({ className = '', variant = 'dark' }: LogoProps) {
  const colors = VARIANTS[variant]

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg
        viewBox="0 0 48 48"
        className="h-11 w-11 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        {/* Ground line */}
        <path d="M4 44h40" className={colors.primary} strokeWidth="2" strokeLinecap="square" />
        {/* Tall tower */}
        <path d="M10 44V10l12-6v40" className={colors.primary} strokeWidth="2.5" strokeLinejoin="miter" />
        {/* Low block */}
        <path d="M22 44V20h16v24" className={colors.secondary} strokeWidth="2.5" strokeLinejoin="miter" />
        {/* Floor lines */}
        <path d="M14 18h4M14 25h4M14 32h4" className={colors.secondary} strokeWidth="1.5" />
        <path d="M27 27h6M27 34h6" className={colors.primary} strokeWidth="1.5" />
      </svg>

      <div className="flex flex-col leading-none">
        <span className={`text-2xl font-extrabold tracking-tight ${colors.title}`}>כספי</span>
        <span className={`mt-1 text-sm font-light tracking-wide ${colors.subtitle}`}>
          יזמות ונדל"ן
        </span>
      </div>
    </div>
  )
}

export default Logo
