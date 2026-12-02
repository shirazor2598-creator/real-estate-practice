interface ProcessStep {
  number: string
  title: string
  description: string
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'איתור קרקע ובדיקת היתכנות',
    description: 'ניתוח תכנוני, כלכלי והנדסי מעמיק לבחינת פוטנציאל הפרויקט.',
  },
  {
    number: '02',
    title: 'תכנון אדריכלי ורישוי',
    description: 'עבודה צמודה עם משרדי אדריכלים מובילים וקידום היתרי בנייה מול הרשויות.',
  },
  {
    number: '03',
    title: 'ביצוע והנדסה בסטנדרט גבוה',
    description: 'ניהול ופיקוח הנדסי צמוד תוך הקפדה על איכות חומרים ובטיחות.',
  },
  {
    number: '04',
    title: 'מסירה, אכלוס וליווי דיירים',
    description: 'מסירת המפתח בזמן ומעטפת שירות ואחריות מלאה גם לאחר האכלוס.',
  },
]

function ProcessSection() {
  return (
    <section id="process" className="bg-white">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
        {/* Section header */}
        <div className="max-w-2xl">
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-brand-medium" aria-hidden="true" />
            <span className="text-sm font-medium tracking-wide text-brand-medium">איך אנחנו עובדים</span>
          </div>
          <h2 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight text-brand-dark sm:text-5xl">
            מהחזון ועד המפתח — שלבי התהליך
          </h2>
        </div>

        {/* Steps */}
        <ol className="relative mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Connecting line through the step markers (desktop) */}
          <span
            className="absolute inset-x-0 top-[7px] hidden h-px bg-brand-medium/30 lg:block"
            aria-hidden="true"
          />

          {PROCESS_STEPS.map((step) => (
            <li key={step.number} className="relative flex flex-col">
              {/* Step marker */}
              <span
                className="relative z-10 block h-[15px] w-[15px] rounded-full border border-brand-medium bg-white ring-4 ring-white"
                aria-hidden="true"
              >
                <span className="absolute inset-[3px] rounded-full bg-brand-medium" />
              </span>

              <div className="group mt-6 flex-1 rounded-sm border border-brand-medium/15 bg-brand-light/40 p-8 transition-all duration-500 hover:-translate-y-1 hover:border-brand-medium/40 hover:bg-white hover:shadow-xl hover:shadow-brand-dark/10">
                <span className="block text-5xl font-light tracking-tight text-brand-medium" dir="ltr">
                  <span className="sr-only">שלב </span>
                  {step.number}
                </span>
                <span className="mt-6 block h-px w-10 bg-brand-medium/40 transition-all duration-500 group-hover:w-16 group-hover:bg-brand-medium" aria-hidden="true" />
                <h3 className="mt-6 text-xl font-bold text-brand-dark">{step.title}</h3>
                <p className="mt-3 leading-relaxed font-light text-brand-dark/80">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default ProcessSection
