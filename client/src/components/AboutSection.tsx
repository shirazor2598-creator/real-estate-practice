import type { ReactNode } from 'react'
import ScrollReveal from './ScrollReveal'

const ABOUT_IMAGE =
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=80&auto=format&fit=crop'

interface CorePrinciple {
  title: string
  icon: ReactNode
}

const iconProps = {
  viewBox: '0 0 24 24',
  className: 'h-5 w-5',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

const CORE_PRINCIPLES: CorePrinciple[] = [
  {
    title: 'איתנות פיננסית ושקיפות מלאה',
    // Shield
    icon: (
      <svg {...iconProps}>
        <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'אדריכלות עכשווית ותכנון מוקפד',
    // Set square / drafting triangle
    icon: (
      <svg {...iconProps}>
        <path d="M4 20V4l16 16H4z" />
        <path d="M8 16v-4l4 4H8z" />
        <path d="M4 8h2M4 12h2" />
      </svg>
    ),
  },
  {
    title: 'ליווי אישי לכל דייר ורוכש',
    // Person with key
    icon: (
      <svg {...iconProps}>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M3 20c0-3.3 2.7-6 6-6 1.4 0 2.7.5 3.7 1.3" />
        <circle cx="17" cy="15" r="2" />
        <path d="M17 17v4M17 19.5h1.5" />
      </svg>
    ),
  },
]

function AboutSection() {
  return (
    <section id="about" className="bg-brand-light">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-2 lg:gap-20 lg:px-8 lg:py-28">
        {/* Right side (RTL start): architectural image */}
        <ScrollReveal className="relative">
          <div
            className="absolute -top-6 -right-6 h-3/4 w-3/4 border border-brand-medium/30"
            aria-hidden="true"
          />
          <figure className="relative overflow-hidden rounded-sm shadow-2xl shadow-brand-dark/20">
            <img
              src={ABOUT_IMAGE}
              alt="חזית בניין מודרני עם חיפוי עץ וכניסה מוארת"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover lg:aspect-[5/6]"
            />
            <div className="pointer-events-none absolute inset-0 ring-1 ring-brand-dark/10 ring-inset" />
          </figure>
        </ScrollReveal>

        {/* Left side (RTL end): content */}
        <ScrollReveal delay={150}>
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-brand-medium" aria-hidden="true" />
            <span className="text-sm font-medium tracking-wide text-brand-medium">אודות מרום יזמות ונדל"ן</span>
          </div>

          <h2 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight text-brand-dark sm:text-5xl">
            מצוינות הנדסית עם יחס אישי בגובה העיניים
          </h2>

          <div className="mt-8 space-y-5 text-lg leading-relaxed font-light text-brand-dark/80">
            <p>
              מרום יזמות ונדל"ן הוקמה מתוך חזון ליצור מרחבי מגורים ועבודה שמחזיקים מעמד לאורך דורות. אנו
              מאתרים, מתכננים ומבצעים כל פרויקט בעצמנו, מהבדיקה הראשונה של הקרקע ועד מסירת המפתח, ומעמידים
              את איכות הבנייה, החומרים והגימור בראש סדרי העדיפויות — ללא פשרות.
            </p>
            <p>
              אמינות ושקיפות הן הבסיס לכל קשר שלנו עם רוכשים ודיירים. לוחות זמנים ברורים, דיווח שוטף על
              התקדמות העבודות וזמינות אמיתית של הצוות לאורך כל הדרך — כי בעינינו, בית חדש מתחיל באמון.
            </p>
          </div>

          <ul className="mt-10 space-y-4">
            {CORE_PRINCIPLES.map((principle) => (
              <li key={principle.title} className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-brand-medium/30 bg-white text-brand-medium">
                  {principle.icon}
                </span>
                <span className="text-lg font-medium text-brand-dark">{principle.title}</span>
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  )
}

export default AboutSection
