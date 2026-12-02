import { useEffect, useRef, useState, type FormEvent, type ReactNode, type Ref } from 'react'
import Logo from './Logo'

/* ------------------------------------------------------------------
   Demo tenant data (illustrative — no backend yet)
   ------------------------------------------------------------------ */

const DEMO_TENANT = {
  family: 'משפחת כהן',
  project: 'שדרות רוטשילד 42',
  apartment: 'דירה 12, קומה 4',
  progress: 78,
  stage: 'שלב עבודות גמר וחיפוי',
  milestones: [
    { label: 'יסודות ושלד', state: 'done' },
    { label: 'מעטפת וחלונות', state: 'done' },
    { label: 'עבודות גמר וחיפוי', state: 'current' },
    { label: 'מסירת דירות', state: 'upcoming' },
  ] as const,
  expectedHandover: 'רבעון 2, 2027',
  updates: [
    {
      date: '24.11.2026',
      team: 'צוות ההנדסה',
      title: 'הושלם חיפוי האבן בחזית הצפונית',
      body: 'עבודות חיפוי האבן הטבעית בחזית הצפונית הושלמו בהתאם לתוכנית. השבוע מתחילות עבודות האלומיניום בקומות 1–4.',
    },
    {
      date: '17.11.2026',
      team: 'צוות הביצוע',
      title: 'התקנת מטבחים בקומות 3–5',
      body: 'החלה התקנת המטבחים בקומות 3–5. דיירים שבחרו שדרוג משטח אבן יקבלו עדכון נפרד על מועד ההתקנה בדירתם.',
    },
  ],
}

const SERVICE_CATEGORIES = [
  'אינסטלציה',
  'חשמל ותקשורת',
  'איטום ורטיבות',
  'אלומיניום וחלונות',
  'נגרות ודלתות',
  'ריצוף וחיפוי',
  'אחר',
]

/* ------------------------------------------------------------------
   Shared bits
   ------------------------------------------------------------------ */

const inputClasses =
  'mt-2 block w-full rounded-sm border border-brand-medium/30 bg-brand-light/40 px-4 py-3 text-brand-dark placeholder:text-brand-dark/40 transition-colors duration-300 hover:border-brand-medium/60 focus:border-brand-dark focus:bg-white focus:ring-1 focus:ring-brand-dark focus:outline-none'

function Icon({ children, className = 'h-5 w-5' }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

/* ------------------------------------------------------------------
   Step A — login
   ------------------------------------------------------------------ */

function LoginView({ onDemoLogin, headingRef }: { onDemoLogin: () => void; headingRef: Ref<HTMLHeadingElement> }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!identifier.trim() || !password) {
      setError('נא למלא תעודת זהות או אימייל וסיסמה')
      setNotice(false)
      return
    }
    // No backend yet: nothing is sent or stored. Clear the password and explain.
    setError('')
    setPassword('')
    setNotice(true)
  }

  return (
    <div className="grid md:grid-cols-5">
      {/* Brand panel */}
      <div className="hidden flex-col justify-between bg-brand-dark p-8 text-brand-light md:col-span-2 md:flex">
        <Logo variant="light" />
        <div>
          <p className="text-2xl leading-snug font-bold">האזור האישי לדיירי כספי</p>
          <ul className="mt-6 space-y-3 text-sm font-light text-brand-light/80">
            {['מעקב אחר התקדמות הבנייה', 'עדכונים שוטפים מצוות הפרויקט', 'פתיחת קריאות שירות ובדק בית'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-medium" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Form */}
      <div className="p-6 sm:p-10 md:col-span-3">
        <h2 id="tenant-portal-title" ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold text-brand-dark focus:outline-none">
          כניסה לאזור הדיירים
        </h2>
        <p className="mt-2 text-sm font-light text-brand-dark/70">הזינו את פרטי ההתחברות שקיבלתם מצוות שירות הלקוחות.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          <div>
            <label htmlFor="tenant-identifier" className="text-sm font-medium text-brand-dark">
              תעודת זהות או אימייל
            </label>
            <input
              id="tenant-identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              className={inputClasses}
              aria-invalid={Boolean(error) && !identifier.trim()}
              aria-describedby={error ? 'tenant-login-error' : undefined}
            />
          </div>
          <div>
            <label htmlFor="tenant-password" className="text-sm font-medium text-brand-dark">
              סיסמה
            </label>
            <input
              id="tenant-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClasses}
              aria-invalid={Boolean(error) && !password}
              aria-describedby={error ? 'tenant-login-error' : undefined}
            />
          </div>

          <div aria-live="polite">
            {error && (
              <p id="tenant-login-error" className="text-sm text-red-800">
                {error}
              </p>
            )}
            {notice && (
              <p className="animate-fade-in rounded-sm border border-brand-medium/30 bg-brand-light px-4 py-3 text-sm text-brand-dark">
                האזור האישי ייפתח בקרוב לכל הדיירים. בינתיים אפשר להתרשם דרך חשבון ההדגמה.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-sm border border-brand-dark px-6 py-3.5 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10"
          >
            כניסה
          </button>
        </form>

        <div className="my-6 flex items-center gap-4 text-xs text-brand-dark/50" aria-hidden="true">
          <span className="h-px flex-1 bg-brand-medium/20" />
          או
          <span className="h-px flex-1 bg-brand-medium/20" />
        </div>

        <button
          type="button"
          onClick={onDemoLogin}
          className="flex w-full items-center justify-center gap-2 rounded-sm bg-brand-dark px-6 py-4 text-sm font-bold text-brand-light shadow-lg shadow-brand-dark/20 transition-colors duration-300 hover:bg-brand-medium"
        >
          <Icon className="h-4 w-4"><path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" /></Icon>
          כניסה מהירה לחשבון הדגמה (Demo)
        </button>
        <p className="mt-2 text-center text-xs font-light text-brand-dark/60">
          תיק דייר לדוגמה: {DEMO_TENANT.family} — פרויקט {DEMO_TENANT.project}
        </p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------
   Step B — tenant dashboard
   ------------------------------------------------------------------ */

function ServiceRequestForm() {
  const [category, setCategory] = useState(SERVICE_CATEGORIES[0])
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [ticketNumber, setTicketNumber] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (description.trim().length < 10) {
      setError('נא לתאר את התקלה בקצרה (לפחות 10 תווים)')
      return
    }
    setError('')
    // Demo ticket number; the real one will come from the backend
    setTicketNumber(`SR-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`)
  }

  const handleNewRequest = () => {
    setCategory(SERVICE_CATEGORIES[0])
    setDescription('')
    setTicketNumber(null)
  }

  if (ticketNumber) {
    return (
      <div role="status" className="animate-fade-in flex flex-col items-center py-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-dark text-brand-light">
          <Icon className="h-7 w-7"><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>
        </span>
        <p className="mt-4 text-lg font-bold text-brand-dark">הקריאה נפתחה בהצלחה</p>
        <p className="mt-1 text-sm text-brand-dark/70">מספר קריאה</p>
        <p className="mt-1 text-2xl font-extrabold tracking-wide text-brand-dark" dir="ltr">
          {ticketNumber}
        </p>
        <p className="mt-3 max-w-xs text-sm font-light text-brand-dark/75">
          נציג מחלקת השירות ייצור קשר תוך 2 ימי עסקים לתיאום ביקור טכנאי.
        </p>
        <button
          type="button"
          onClick={handleNewRequest}
          className="mt-6 rounded-sm border border-brand-medium px-6 py-2.5 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10"
        >
          פתיחת קריאה נוספת
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="service-category" className="text-sm font-medium text-brand-dark">
          קטגוריה
        </label>
        <select
          id="service-category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={inputClasses}
        >
          {SERVICE_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="service-description" className="text-sm font-medium text-brand-dark">
          תיאור קצר
        </label>
        <textarea
          id="service-description"
          rows={4}
          value={description}
          onChange={(event) => {
            setDescription(event.target.value)
            if (error) setError('')
          }}
          placeholder="לדוגמה: רטיבות בתקרת חדר הרחצה הראשי"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'service-description-error' : undefined}
          className={`${inputClasses} resize-y`}
        />
        {error && (
          <p id="service-description-error" className="mt-1.5 text-sm text-red-800">
            {error}
          </p>
        )}
      </div>
      <button
        type="submit"
        className="w-full rounded-sm bg-brand-dark px-6 py-3 text-sm font-medium text-brand-light transition-colors duration-300 hover:bg-brand-medium"
      >
        שליחת קריאה
      </button>
    </form>
  )
}

function DashboardView({ onLogout, headingRef }: { onLogout: () => void; headingRef: Ref<HTMLHeadingElement> }) {
  const tenant = DEMO_TENANT

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-brand-dark px-6 py-6 text-brand-light sm:px-8">
        <div>
          <div className="flex items-center gap-3">
            <h2 id="tenant-portal-title" ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold focus:outline-none">
              שלום, {tenant.family}
            </h2>
            <span className="rounded-full border border-brand-light/30 px-2.5 py-0.5 text-xs font-medium text-brand-light/80">
              חשבון הדגמה
            </span>
          </div>
          <p className="mt-1 text-sm font-light text-brand-light/75">
            פרויקט {tenant.project} · {tenant.apartment}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="me-12 inline-flex items-center gap-2 rounded-sm border border-brand-light/30 px-4 py-2 text-sm font-medium transition-colors duration-300 hover:bg-brand-light hover:text-brand-dark sm:me-14"
        >
          <Icon className="h-4 w-4"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" /></Icon>
          התנתקות
        </button>
      </div>

      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          {/* Project status */}
          <section aria-labelledby="tenant-status-title" className="rounded-sm border border-brand-medium/20 bg-brand-light/50 p-6">
            <div className="flex items-baseline justify-between gap-4">
              <h3 id="tenant-status-title" className="text-sm font-bold tracking-wide text-brand-medium">
                סטטוס הפרויקט
              </h3>
              <span className="text-xs font-light text-brand-dark/70">מסירה צפויה: {tenant.expectedHandover}</span>
            </div>
            <p className="mt-4 flex items-baseline gap-2 text-brand-dark">
              <span className="text-4xl font-extrabold" dir="ltr">
                {tenant.progress}%
              </span>
              <span className="font-medium">— {tenant.stage}</span>
            </p>
            <div
              role="progressbar"
              aria-valuenow={tenant.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`התקדמות הפרויקט: ${tenant.progress}%`}
              className="mt-4 h-2.5 overflow-hidden rounded-full bg-brand-medium/15"
            >
              <div className="animate-progress h-full rounded-full bg-brand-dark" style={{ width: `${tenant.progress}%` }} />
            </div>
            <ol className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {tenant.milestones.map((milestone) => (
                <li key={milestone.label} className="flex items-center gap-2 text-xs">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      milestone.state === 'done'
                        ? 'bg-brand-dark text-brand-light'
                        : milestone.state === 'current'
                          ? 'border-2 border-brand-dark bg-white'
                          : 'border border-brand-medium/40 bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    {milestone.state === 'done' && <Icon className="h-3 w-3"><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>}
                  </span>
                  <span className={milestone.state === 'upcoming' ? 'text-brand-dark/60' : 'font-medium text-brand-dark'}>
                    {milestone.label}
                    <span className="sr-only">
                      {milestone.state === 'done' ? ' (הושלם)' : milestone.state === 'current' ? ' (בביצוע)' : ' (טרם התחיל)'}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* Latest updates */}
          <section aria-labelledby="tenant-updates-title">
            <h3 id="tenant-updates-title" className="text-sm font-bold tracking-wide text-brand-medium">
              עדכונים אחרונים
            </h3>
            <ul className="mt-3 space-y-3">
              {tenant.updates.map((update) => (
                <li key={update.title} className="rounded-sm border border-brand-medium/15 bg-white p-5">
                  <p className="flex flex-wrap items-center gap-x-2 text-xs text-brand-medium">
                    <span className="font-medium">{update.team}</span>
                    <span aria-hidden="true">·</span>
                    <time>{update.date}</time>
                  </p>
                  <p className="mt-1.5 font-bold text-brand-dark">{update.title}</p>
                  <p className="mt-1 text-sm leading-relaxed font-light text-brand-dark/80">{update.body}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Service request */}
        <section aria-labelledby="tenant-service-title" className="rounded-sm border border-brand-medium/20 bg-white p-6 lg:col-span-2">
          <h3 id="tenant-service-title" className="text-lg font-bold text-brand-dark">
            פתיחת קריאת שירות
          </h3>
          <p className="mt-1 mb-5 text-sm font-light text-brand-dark/70">דיווח על ליקוי או בקשה לבדק בית</p>
          <ServiceRequestForm />
        </section>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------
   Modal
   ------------------------------------------------------------------ */

type TenantPortalModalProps = {
  isOpen: boolean
  onClose: () => void
}

/**
 * Tenant portal on the native <dialog> element (focus trap, Esc to close).
 * Stays mounted, so a demo session survives closing and reopening the modal.
 */
function TenantPortalModal({ isOpen, onClose }: TenantPortalModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [view, setView] = useState<'login' | 'dashboard'>('login')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  // Lock page scroll while open
  useEffect(() => {
    if (!isOpen) return
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [isOpen])

  // Switch view and move focus to the new view's heading (announced by screen readers)
  const switchView = (next: 'login' | 'dashboard') => {
    setView(next)
    requestAnimationFrame(() => {
      headingRef.current?.focus()
      dialogRef.current?.scrollTo({ top: 0 })
    })
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="tenant-portal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-sm bg-white p-0 text-brand-dark shadow-2xl shadow-brand-dark/30 backdrop:bg-brand-dark/60 backdrop:backdrop-blur-sm ${
        view === 'dashboard' ? 'max-w-5xl' : 'max-w-3xl'
      }`}
    >
      <div dir="rtl" className="relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="סגירת אזור הדיירים"
          className={`absolute top-5 left-5 z-10 flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 ${
            view === 'dashboard'
              ? 'text-brand-light hover:bg-brand-light/15'
              : 'text-brand-dark hover:bg-brand-medium/10'
          }`}
        >
          <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>
        </button>

        {view === 'login' ? (
          <LoginView headingRef={headingRef} onDemoLogin={() => switchView('dashboard')} />
        ) : (
          <DashboardView headingRef={headingRef} onLogout={() => switchView('login')} />
        )}
      </div>
    </dialog>
  )
}

export default TenantPortalModal
