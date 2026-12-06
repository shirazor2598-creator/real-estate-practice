import { useState } from 'react'
import ScrollReveal from './ScrollReveal'

interface Testimonial {
  id: string
  quote: string
  name: string
  role: string
}

// PLACEHOLDER testimonials — illustrative only. Replace with real testimonials,
// published with the clients' consent, before the site goes live.
const TESTIMONIALS: Testimonial[] = [
  {
    id: 'urban-renewal-resident',
    quote:
      'כבעלי דירה בבניין ישן חששנו מאוד מתהליך פינוי-בינוי. הצוות של מרום ליווה אותנו בשקיפות מלאה מהאסיפה הראשונה ועד קבלת המפתח — כל שאלה קיבלה מענה, כל לוח זמנים נשמר, והדירה החדשה עלתה על כל הציפיות.',
    name: 'דנה ל.',
    role: 'בעלת דירה, פרויקט התחדשות עירונית',
  },
  {
    id: 'apartment-buyers',
    quote:
      'חיפשנו דירה בפרויקט בוטיק ורצינו לדעת שמישהו באמת שם לב לפרטים. מהמפרט הטכני ועד הגימורים האחרונים, ראינו הקפדה אמיתית ויחס אישי. קיבלנו את הדירה בזמן ובדיוק כפי שהובטח.',
    name: 'אבי ומיכל ר.',
    role: 'רוכשי דירה, פרויקט מגורים',
  },
  {
    id: 'business-partner',
    quote:
      'כשותפים עסקיים בפרויקט משרדים, מה שבולט אצל מרום הוא השילוב בין איתנות פיננסית לניהול הנדסי צמוד. דיווח שוטף, החלטות מהירות ועמידה מדויקת ביעדים — שותף שנשמח לעבוד איתו שוב.',
    name: 'רון ג.',
    role: 'שותף עסקי, פרויקט משרדים ומסחר',
  },
]

function ArrowIcon({ direction }: { direction: 'prev' | 'next' }) {
  // In RTL, "previous" points right and "next" points left
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={direction === 'prev' ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'} />
    </svg>
  )
}

function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const active = TESTIMONIALS[activeIndex]
  const count = TESTIMONIALS.length

  const goTo = (index: number) => setActiveIndex((index + count) % count)

  return (
    <section
      id="testimonials"
      aria-roledescription="קרוסלה"
      aria-label="המלצות לקוחות ושותפים"
      className="bg-brand-dark text-brand-light"
    >
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
        <ScrollReveal className="max-w-2xl">
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-brand-medium" aria-hidden="true" />
            <span className="text-sm font-medium tracking-wide text-brand-light/70">מה אומרים עלינו</span>
          </div>
          <h2 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            לקוחות ושותפים ממליצים
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={150} className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Quote */}
          <div className="relative lg:col-span-8">
            <svg viewBox="0 0 48 36" className="h-12 w-16 text-brand-medium" fill="currentColor" aria-hidden="true">
              <path d="M0 36V22C0 9.6 6.4 2.2 19.2 0l2 5C14 7 10.4 11.4 10 18h9v18H0zm27 0V22C27 9.6 33.4 2.2 46.2 0l1.8 5c-7.2 2-10.8 6.4-11.2 13H46v18H27z" />
            </svg>

            {/* key remounts the quote so it fades in on every change; aria-live announces it */}
            <div aria-live="polite" className="min-h-[14rem] sm:min-h-[12rem]">
              <figure key={active.id} className="animate-fade-in">
                <blockquote className="mt-8 text-xl leading-relaxed font-light sm:text-2xl lg:text-[1.75rem] lg:leading-relaxed">
                  {active.quote}
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4">
                  <span className="h-px w-8 bg-brand-medium" aria-hidden="true" />
                  <span>
                    <span className="block font-bold">{active.name}</span>
                    <span className="block text-sm font-light text-brand-light/70">{active.role}</span>
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Selector */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-4">
            <ul className="flex flex-col gap-3">
              {TESTIMONIALS.map((testimonial, index) => {
                const isActive = index === activeIndex
                return (
                  <li key={testimonial.id}>
                    <button
                      type="button"
                      onClick={() => goTo(index)}
                      aria-pressed={isActive}
                      aria-label={`המלצה ${index + 1} מתוך ${count}: ${testimonial.name}`}
                      className={`flex w-full items-center gap-4 rounded-sm border px-5 py-4 text-start transition-colors duration-300 ${
                        isActive
                          ? 'border-brand-light/60 bg-brand-light/10'
                          : 'border-brand-light/15 hover:border-brand-light/40 hover:bg-brand-light/5'
                      }`}
                    >
                      <span
                        className={`text-sm font-light ${isActive ? 'text-brand-light' : 'text-brand-light/50'}`}
                        dir="ltr"
                        aria-hidden="true"
                      >
                        0{index + 1}
                      </span>
                      <span>
                        <span className="block font-medium">{testimonial.name}</span>
                        <span className="block text-xs font-light text-brand-light/60">{testimonial.role}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => goTo(activeIndex - 1)}
                aria-label="ההמלצה הקודמת"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-brand-light/25 transition-colors duration-300 hover:border-brand-light hover:bg-brand-light hover:text-brand-dark"
              >
                <ArrowIcon direction="prev" />
              </button>
              <button
                type="button"
                onClick={() => goTo(activeIndex + 1)}
                aria-label="ההמלצה הבאה"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-brand-light/25 transition-colors duration-300 hover:border-brand-light hover:bg-brand-light hover:text-brand-dark"
              >
                <ArrowIcon direction="next" />
              </button>
              <span className="ms-2 text-sm font-light text-brand-light/60" dir="ltr">
                {activeIndex + 1} / {count}
              </span>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}

export default TestimonialsSection
