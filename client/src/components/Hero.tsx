const HERO_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80&auto=format&fit=crop'

const STATS = [
  { value: '15+', label: 'שנות ניסיון' },
  { value: '24', label: 'פרויקטים מאוכלסים' },
  { value: '100%', label: 'עמידה בלוחות זמנים' },
]

function Hero() {
  return (
    <section id="home" className="bg-brand-light">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-16 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16 xl:py-20">
        {/* Right side (RTL start): content */}
        <div className="lg:col-span-7">
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-brand-medium" aria-hidden="true" />
            <span className="text-sm font-medium tracking-wide text-brand-medium">
              יזמות • תכנון • ביצוע בסטנדרט גבוה
            </span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.15] tracking-tight text-brand-dark sm:text-5xl lg:text-6xl">
            בונים את המרחב הבא של המגורים והעסקים
          </h1>

          <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-brand-dark/80">
            כספי יזמות ונדל"ן מובילה פרויקטים אדריכליים מוקפדים במיקומים מבוקשים, תוך שילוב של
            מצוינות הנדסית, שקיפות מלאה וליווי אישי מהיסוד ועד המפתח.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#projects"
              className="rounded-sm bg-brand-dark px-8 py-3.5 text-sm font-medium text-brand-light transition-colors duration-300 hover:bg-brand-medium"
            >
              לצפייה בפרויקטים
            </a>
            <a
              href="#contact"
              className="rounded-sm border border-brand-medium px-8 py-3.5 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10"
            >
              תיאום פגישת ייעוץ
            </a>
          </div>

          <dl className="mt-12 grid grid-cols-3 divide-x divide-x-reverse divide-brand-medium/25 border-t border-brand-medium/25 pt-6 pb-2">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse px-3 first:ps-0 sm:px-6">
                <dt className="mt-2 text-sm font-medium leading-snug text-brand-medium sm:text-base">{stat.label}</dt>
                {/* dir="ltr" keeps "15+" / "100%" in natural order; text-right keeps RTL alignment */}
                <dd className="text-right text-2xl font-bold text-brand-dark sm:text-3xl" dir="ltr">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Left side (RTL end): architectural visual */}
        <div className="relative lg:col-span-5">
          {/* Geometric ornament */}
          <div
            className="absolute -bottom-6 -left-6 h-3/4 w-3/4 border border-brand-medium/30"
            aria-hidden="true"
          />
          <div
            className="absolute -top-6 -right-6 h-24 w-24 bg-brand-medium/30"
            aria-hidden="true"
          />
          <svg
            className="absolute -bottom-10 right-8 h-20 w-20 text-brand-medium/30"
            viewBox="0 0 80 80"
            fill="currentColor"
            aria-hidden="true"
          >
            {Array.from({ length: 25 }, (_, i) => (
              <circle key={i} cx={8 + (i % 5) * 16} cy={8 + Math.floor(i / 5) * 16} r="1.5" />
            ))}
          </svg>

          <figure className="relative overflow-hidden rounded-sm shadow-2xl shadow-brand-dark/20">
            <img
              src={HERO_IMAGE}
              alt="מבנה מגורים מודרני עם חזית עץ וחלונות זכוכית גדולים"
              className="aspect-[4/5] w-full object-cover"
              loading="eager"
            />
            <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-brand-dark/10" />
          </figure>
        </div>
      </div>
    </section>
  )
}

export default Hero
