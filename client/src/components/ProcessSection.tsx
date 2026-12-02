import { useRef, useState, type KeyboardEvent } from 'react'
import ScrollReveal from './ScrollReveal'

interface ProcessStep {
  number: string
  title: string
  /** Short summary, shown on the step's tab */
  description: string
  /** Longer explanation, shown in the details panel */
  details: string
  /** "What's included in this step": deliverables and support for the client */
  includes: [string, string, string]
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'איתור קרקע ובדיקת היתכנות',
    description: 'ניתוח תכנוני, כלכלי והנדסי מעמיק לבחינת פוטנציאל הפרויקט.',
    details:
      'לפני כל החלטה אנו מבצעים בדיקת נאותות מקיפה: מצב תכנוני וזכויות בנייה, היתכנות כלכלית, בדיקות קרקע ותשתיות וניתוח ביקושים באזור — כדי שכל פרויקט יתחיל על בסיס איתן.',
    includes: [
      'דוח היתכנות תכנוני וכלכלי מסודר',
      'בדיקת זכויות בנייה, תב"ע ומגבלות תכנון',
      'הצגת חזון הפרויקט לבעלי הקרקע ולדיירים',
    ],
  },
  {
    number: '02',
    title: 'תכנון אדריכלי ורישוי',
    description: 'עבודה צמודה עם משרדי אדריכלים מובילים וקידום היתרי בנייה מול הרשויות.',
    details:
      'בשלב זה החזון הופך לתוכניות: בחירת משרד האדריכלים, תכנון הבניין והדירות וגיבוש המפרט הטכני — לצד ליווי צמוד של הליך הרישוי עד לקבלת היתר הבנייה.',
    includes: [
      'תוכניות אדריכליות והדמיות לכל דירה',
      'מפרט טכני מפורט ושקוף',
      'עדכון שוטף על התקדמות הליך הרישוי',
    ],
  },
  {
    number: '03',
    title: 'ביצוע והנדסה בסטנדרט גבוה',
    description: 'ניהול ופיקוח הנדסי צמוד תוך הקפדה על איכות חומרים ובטיחות.',
    details:
      'הבנייה מתבצעת בפיקוח הנדסי צמוד, עם בקרת איכות בכל שלב, ספקים וקבלני משנה נבחרים ועמידה בתקני הבטיחות המחמירים ביותר.',
    includes: [
      'דיווח תקופתי על התקדמות העבודות',
      'סיורי רוכשים באתר בנקודות מפתח',
      'ליווי אישי בבחירת שינויים ושדרוגים',
    ],
  },
  {
    number: '04',
    title: 'מסירה, אכלוס וליווי דיירים',
    description: 'מסירת המפתח בזמן ומעטפת שירות ואחריות מלאה גם לאחר האכלוס.',
    details:
      'מסירת הדירה מתבצעת בתיאום אישי, בליווי מהנדס ובבדיקה משותפת של כל פרט. גם אחרי קבלת המפתח אנחנו כאן — עם מחלקת שירות ואחריות מלאה לפי חוק.',
    includes: [
      'פרוטוקול מסירה מסודר ובדיקה משותפת',
      'תיק דייר מלא: אחריות, מפרטים והוראות שימוש',
      'שירות ובדק בית לאחר האכלוס',
    ],
  },
]

const STEP_COUNT = PROCESS_STEPS.length

function ProcessSection() {
  const [activeStep, setActiveStep] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const step = PROCESS_STEPS[activeStep]

  const selectStep = (index: number, moveFocus = false) => {
    const next = (index + STEP_COUNT) % STEP_COUNT
    setActiveStep(next)
    if (moveFocus) tabRefs.current[next]?.focus()
  }

  // Keyboard navigation between steps (tabs pattern). RTL: ArrowLeft = next step.
  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keyMap: Record<string, number> = {
      ArrowLeft: activeStep + 1,
      ArrowRight: activeStep - 1,
      Home: 0,
      End: STEP_COUNT - 1,
    }
    if (event.key in keyMap) {
      event.preventDefault()
      selectStep(keyMap[event.key], true)
    }
  }

  return (
    <section id="process" className="bg-white">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
        {/* Section header */}
        <ScrollReveal className="max-w-2xl">
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-brand-medium" aria-hidden="true" />
            <span className="text-sm font-medium tracking-wide text-brand-medium">איך אנחנו עובדים</span>
          </div>
          <h2 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight text-brand-dark sm:text-5xl">
            מהחזון ועד המפתח — שלבי התהליך
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={120} className="mt-16">
          {/* Progress bar (mobile / tablet) */}
          <div className="mb-6 lg:hidden" aria-hidden="true">
            <div className="flex justify-between text-xs font-medium text-brand-medium">
              <span>
                שלב {activeStep + 1} מתוך {STEP_COUNT}
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-brand-medium/15">
              <div
                className="h-full rounded-full bg-brand-dark transition-all duration-500 ease-out"
                style={{ width: `${((activeStep + 1) / STEP_COUNT) * 100}%` }}
              />
            </div>
          </div>

          {/* Timeline tabs */}
          <div className="relative">
            {/* Progress track through the markers (desktop). With gap-8 (2rem) between
                4 equal columns, marker i sits at i × (100% + 2rem) / 4 from the right. */}
            <div
              className="absolute top-[7px] right-0 hidden h-0.5 bg-brand-medium/20 lg:block"
              style={{ width: 'calc((100% + 2rem) * 3 / 4)' }}
              aria-hidden="true"
            >
              <div
                className="h-full bg-brand-dark transition-all duration-500 ease-out"
                style={{ width: `${(activeStep / (STEP_COUNT - 1)) * 100}%` }}
              />
            </div>

            <div
              role="tablist"
              aria-label="שלבי התהליך"
              className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8"
            >
              {PROCESS_STEPS.map((item, index) => {
                const isActive = index === activeStep
                const isDone = index < activeStep
                return (
                  <button
                    key={item.number}
                    ref={(element) => {
                      tabRefs.current[index] = element
                    }}
                    type="button"
                    role="tab"
                    id={`process-tab-${index}`}
                    aria-selected={isActive}
                    aria-controls="process-panel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => selectStep(index)}
                    onKeyDown={handleTabKeyDown}
                    className="group flex flex-col text-start focus-visible:outline-none"
                  >
                    {/* Marker on the track (desktop) */}
                    <span
                      className={`relative z-10 hidden h-4 w-4 rounded-full border-2 ring-4 ring-white transition-colors duration-500 lg:block ${
                        isActive || isDone ? 'border-brand-dark bg-brand-dark' : 'border-brand-medium/50 bg-white'
                      }`}
                      aria-hidden="true"
                    >
                      {isActive && <span className="absolute inset-[3px] rounded-full bg-brand-light" />}
                    </span>

                    <span
                      className={`mt-0 flex flex-1 flex-col rounded-sm border p-5 transition-all duration-300 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-brand-dark lg:mt-6 lg:p-6 ${
                        isActive
                          ? 'border-brand-dark bg-brand-dark text-brand-light shadow-xl shadow-brand-dark/20'
                          : 'border-brand-medium/15 bg-brand-light/40 text-brand-dark hover:border-brand-medium/50 hover:bg-white'
                      }`}
                    >
                      <span
                        className={`block text-3xl font-light tracking-tight lg:text-4xl ${
                          isActive ? 'text-brand-light/70' : 'text-brand-medium'
                        }`}
                        dir="ltr"
                      >
                        <span className="sr-only">שלב </span>
                        {item.number}
                      </span>
                      <span className="mt-3 block text-base leading-snug font-bold lg:text-lg">{item.title}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Details panel for the active step */}
          <div
            id="process-panel"
            role="tabpanel"
            aria-labelledby={`process-tab-${activeStep}`}
            className="mt-8 overflow-hidden rounded-sm border border-brand-medium/15 bg-brand-light/50"
          >
            <div key={activeStep} className="animate-fade-in grid gap-10 p-8 lg:grid-cols-12 lg:gap-12 lg:p-12">
              <div className="lg:col-span-7">
                <p className="text-sm font-medium tracking-wide text-brand-medium">
                  שלב <span dir="ltr">{step.number}</span> מתוך <span dir="ltr">0{STEP_COUNT}</span>
                </p>
                <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-brand-dark sm:text-3xl">{step.title}</h3>
                <p className="mt-4 text-lg leading-relaxed font-medium text-brand-dark/90">{step.description}</p>
                <p className="mt-4 leading-relaxed font-light text-brand-dark/80">{step.details}</p>

                <div className="mt-8 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => selectStep(activeStep - 1)}
                    disabled={activeStep === 0}
                    className="rounded-sm border border-brand-medium/40 px-5 py-2.5 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    לשלב הקודם
                  </button>
                  <button
                    type="button"
                    onClick={() => selectStep(activeStep + 1)}
                    disabled={activeStep === STEP_COUNT - 1}
                    className="rounded-sm bg-brand-dark px-5 py-2.5 text-sm font-medium text-brand-light transition-colors duration-300 hover:bg-brand-medium disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-brand-dark"
                  >
                    לשלב הבא
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="h-full rounded-sm border border-brand-medium/15 bg-white p-6 sm:p-8">
                  <h4 className="text-sm font-bold tracking-wide text-brand-medium">מה כלול בשלב זה</h4>
                  <ul className="mt-5 space-y-4">
                    {step.includes.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-dark text-brand-light">
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                          </svg>
                        </span>
                        <span className="leading-relaxed text-brand-dark">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}

export default ProcessSection
