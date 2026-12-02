import { useEffect, useRef, useState } from 'react'

interface Stat {
  /** Text before the number, e.g. "ג'" in ג'5 */
  prefix?: string
  /** Target number the count-up runs to */
  value: number
  /** Text after the number, e.g. "+" */
  suffix?: string
  label: string
}

const STATS: Stat[] = [
  { value: 15, suffix: '+', label: 'שנות ניסיון ביזמות וביצוע' },
  { value: 1200, suffix: '+', label: 'יחידות דיור שאוכלסו ובבנייה' },
  { value: 18, label: 'פרויקטים פעילים ברחבי הארץ' },
  { prefix: "ג'", value: 5, label: 'סיווג קבלני וליווי בנקאי מלא' },
]

// Dividers and padding per cell: a 2×2 grid on mobile, one row of 4 on desktop
const CELL_CLASSES = [
  'pe-6 lg:pe-10',
  'border-s ps-6 lg:px-10',
  'border-t pe-6 lg:border-s lg:border-t-0 lg:px-10',
  'border-s border-t ps-6 lg:border-t-0 lg:px-10',
]

const COUNT_DURATION_MS = 1800

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3

const formatNumber = (value: number) => value.toLocaleString('en-US') // 1200 -> "1,200"

/** Animation shouldn't run when "pause animations" (accessibility menu) or OS reduced motion is on */
function prefersNoMotion() {
  return (
    document.documentElement.classList.contains('a11y-no-motion') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function StatsStrip() {
  const sectionRef = useRef<HTMLElement>(null)
  // 0 → 1: shared progress of the count-up for all four numbers
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    let frame = 0

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect() // count up once

        if (prefersNoMotion()) {
          setProgress(1) // show the final numbers immediately
          return
        }

        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min((now - start) / COUNT_DURATION_MS, 1)
          setProgress(easeOutCubic(t))
          if (t < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.4 },
    )

    observer.observe(section)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section ref={sectionRef} aria-label="כספי יזמות ונדל״ן במספרים" className="bg-brand-dark text-brand-light">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 px-6 lg:grid-cols-4 lg:px-8">
        {STATS.map((stat, index) => {
          const current = Math.round(stat.value * progress)
          const finalText = `${stat.prefix ?? ''}${formatNumber(stat.value)}${stat.suffix ?? ''}`
          return (
            <div
              key={stat.label}
              className={`flex flex-col-reverse items-start gap-3 border-brand-light/10 py-10 lg:py-14 ${CELL_CLASSES[index]}`}
            >
              <dt className="text-sm leading-snug font-light text-brand-light/75 sm:text-base">{stat.label}</dt>
              <dd className="flex flex-col gap-3">
                <span className="h-px w-8 bg-brand-medium" aria-hidden="true" />
                {/* Screen readers get the final value; the running number is visual only */}
                <span className="sr-only">{finalText}</span>
                <span className="text-3xl font-extrabold tracking-tight tabular-nums sm:text-5xl" aria-hidden="true">
                  {stat.prefix}
                  <span dir="ltr">
                    {formatNumber(current)}
                    {stat.suffix}
                  </span>
                </span>
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

export default StatsStrip
