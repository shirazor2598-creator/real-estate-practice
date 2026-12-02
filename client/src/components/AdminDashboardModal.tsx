import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode, type Ref } from 'react'
import Logo from './Logo'
import { API_BASE_URL } from '../config/api'

/* ------------------------------------------------------------------
   Types & API
   ------------------------------------------------------------------ */

const LEAD_STATUSES = ['חדש', 'בטיפול', 'נסגר'] as const
type LeadStatus = (typeof LEAD_STATUSES)[number]

interface Lead {
  id: string
  fullName: string
  phone: string
  email?: string
  project?: string
  topic?: string
  message: string
  status: LeadStatus
  createdAt: string
}

/**
 * The quick-fill button appears in development, or in a build that opts in with VITE_ADMIN_DEMO_KEY.
 * It's left out of a normal production build, so the access code isn't shipped to every visitor.
 */
const DEMO_ADMIN_KEY: string | undefined =
  import.meta.env.VITE_ADMIN_DEMO_KEY || (import.meta.env.DEV ? 'caspi2026' : undefined)

class AdminApiError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function adminRequest<T>(path: string, adminKey: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: init.method ?? 'GET',
      headers: {
        'x-admin-key': adminKey,
        ...(init.body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    })
  } catch {
    throw new AdminApiError('השרת אינו זמין כרגע. ודאו שהשרת פועל ונסו שוב.', 0)
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string }
    throw new AdminApiError(body.error ?? 'הפעולה נכשלה. נסו שוב.', response.status)
  }
  return (response.status === 204 ? undefined : await response.json()) as T
}

/* ------------------------------------------------------------------
   Helpers
   ------------------------------------------------------------------ */

const dateFormatter = new Intl.DateTimeFormat('he-IL', { dateStyle: 'short', timeStyle: 'short' })
const timeFormatter = new Intl.DateTimeFormat('he-IL', { timeStyle: 'short' })

/** Israeli number in international digits (0541234567 → 972541234567), or null if unrecognised */
function toInternationalDigits(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('972')) return digits
  if (digits.startsWith('0') && digits.length >= 9) return `972${digits.slice(1)}`
  return null
}

const STATUS_STYLES: Record<LeadStatus, string> = {
  'חדש': 'border-[#C9A45C]/70 bg-[#C9A45C]/15 text-brand-dark',
  'בטיפול': 'border-brand-medium/40 bg-brand-medium/10 text-brand-dark',
  'נסגר': 'border-brand-dark/15 bg-gray-100 text-brand-dark/60',
}

const inputClasses =
  'mt-2 block w-full rounded-sm border border-brand-medium/30 bg-brand-light/40 px-4 py-3 text-brand-dark placeholder:text-brand-dark/40 transition-colors duration-300 hover:border-brand-medium/60 focus:border-brand-dark focus:bg-white focus:ring-1 focus:ring-brand-dark focus:outline-none'

function Icon({ children, className = 'h-5 w-5' }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} animate-spin motion-reduce:hidden`} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

/* ------------------------------------------------------------------
   Step A — admin login
   ------------------------------------------------------------------ */

function LoginView({
  onLogin,
  headingRef,
  notice,
}: {
  onLogin: (key: string) => Promise<string | null>
  headingRef: Ref<HTMLHeadingElement>
  notice: string | null
}) {
  const [accessKey, setAccessKey] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isChecking, setIsChecking] = useState(false)

  const attemptLogin = async (key: string) => {
    if (!key.trim()) {
      setError('נא להזין קוד גישה')
      return
    }
    setIsChecking(true)
    setError(null)
    const loginError = await onLogin(key.trim())
    // On success this view unmounts, so only update state on failure
    if (loginError) {
      setError(loginError)
      setIsChecking(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void attemptLogin(accessKey)
  }

  const handleDemoLogin = () => {
    if (!DEMO_ADMIN_KEY) return
    setAccessKey(DEMO_ADMIN_KEY)
    void attemptLogin(DEMO_ADMIN_KEY)
  }

  const message = error ?? notice

  return (
    <div className="grid md:grid-cols-5">
      {/* Brand panel */}
      <div className="hidden flex-col justify-between bg-brand-dark p-8 text-brand-light md:col-span-2 md:flex">
        <Logo variant="light" />
        <div>
          <p className="text-2xl leading-snug font-bold">מערכת ניהול פניות</p>
          <ul className="mt-6 space-y-3 text-sm font-light text-brand-light/80">
            {['כל הפניות מהאתר במקום אחד', 'מעקב סטטוס לכל פנייה', 'חזרה ללקוח בוואטסאפ או בשיחה'].map((item) => (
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
        <h2 id="admin-dashboard-title" ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold text-brand-dark focus:outline-none">
          כניסת הנהלה
        </h2>
        <p className="mt-2 text-sm font-light text-brand-dark/70">הזינו את קוד הגישה של צוות המכירות וההנהלה.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          <div>
            <label htmlFor="admin-access-key" className="text-sm font-medium text-brand-dark">
              קוד גישה
            </label>
            <input
              id="admin-access-key"
              type="password"
              autoComplete="current-password"
              dir="ltr"
              value={accessKey}
              onChange={(event) => {
                setAccessKey(event.target.value)
                if (error) setError(null)
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={message ? 'admin-login-message' : undefined}
              className={`${inputClasses} text-right`}
            />
          </div>

          <div aria-live="polite">
            {message && (
              <p id="admin-login-message" className="text-sm text-red-800">
                {message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isChecking}
            className="flex w-full items-center justify-center gap-2 rounded-sm border border-brand-dark px-6 py-3.5 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10 disabled:cursor-wait disabled:opacity-70"
          >
            {isChecking && <Spinner />}
            {isChecking ? 'בודק…' : 'כניסה'}
          </button>
        </form>

        {DEMO_ADMIN_KEY && (
          <>
            <div className="my-6 flex items-center gap-4 text-xs text-brand-dark/50" aria-hidden="true">
              <span className="h-px flex-1 bg-brand-medium/20" />
              או
              <span className="h-px flex-1 bg-brand-medium/20" />
            </div>
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={isChecking}
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-brand-dark px-6 py-4 text-sm font-bold text-brand-light shadow-lg shadow-brand-dark/20 transition-colors duration-300 hover:bg-brand-medium disabled:cursor-wait disabled:opacity-70"
            >
              <Icon className="h-4 w-4"><path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" /></Icon>
              מילוי קוד הדגמה מהיר
            </button>
          </>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------
   Step B — CRM dashboard
   ------------------------------------------------------------------ */

type Filter = 'הכול' | LeadStatus
const FILTERS: Filter[] = ['הכול', ...LEAD_STATUSES]

function KpiCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="rounded-sm border border-brand-medium/20 bg-white p-5">
      <p className="flex items-center gap-2 text-sm font-medium text-brand-medium">
        <span className={`h-2 w-2 rounded-full ${accent}`} aria-hidden="true" />
        {label}
      </p>
      <p className="mt-2 text-4xl font-extrabold text-brand-dark">{value}</p>
    </div>
  )
}

function ContactLinks({ lead }: { lead: Lead }) {
  const international = toInternationalDigits(lead.phone)
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={`tel:${international ? `+${international}` : lead.phone}`}
        dir="ltr"
        aria-label={`חיוג אל ${lead.fullName}, ${lead.phone}`}
        className="inline-flex items-center gap-1.5 rounded-sm border border-brand-medium/25 px-2.5 py-1.5 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10"
      >
        <Icon className="h-3.5 w-3.5"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></Icon>
        {lead.phone}
      </a>
      {international && (
        <a
          href={`https://wa.me/${international}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`וואטסאפ אל ${lead.fullName} (נפתח בחלון חדש)`}
          title="וואטסאפ"
          className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#25D366] text-white transition-opacity duration-300 hover:opacity-85"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
          </svg>
        </a>
      )}
    </div>
  )
}

function LeadMessage({ message }: { message: string }) {
  const [expanded, setExpanded] = useState(false)
  const isLong = message.length > 140
  return (
    <div>
      <p className={`text-sm leading-relaxed whitespace-pre-line text-brand-dark/85 ${isLong && !expanded ? 'line-clamp-3' : ''}`}>
        {message}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mt-1 text-xs font-medium text-brand-medium underline-offset-2 hover:underline"
        >
          {expanded ? 'הצג פחות' : 'הצג עוד'}
        </button>
      )}
    </div>
  )
}

interface RowActions {
  pending: boolean
  onStatusChange: (lead: Lead, status: LeadStatus) => void
  onDelete: (lead: Lead) => void
}

function StatusSelect({ lead, pending, onStatusChange }: { lead: Lead } & Omit<RowActions, 'onDelete'>) {
  return (
    <select
      value={lead.status}
      disabled={pending}
      onChange={(event) => onStatusChange(lead, event.target.value as LeadStatus)}
      aria-label={`סטטוס הפנייה של ${lead.fullName}`}
      className={`rounded-sm border px-3 py-1.5 text-sm font-medium transition-colors duration-300 focus:ring-1 focus:ring-brand-dark focus:outline-none disabled:cursor-wait disabled:opacity-60 ${STATUS_STYLES[lead.status]}`}
    >
      {LEAD_STATUSES.map((status) => (
        <option key={status} value={status}>
          {status}
        </option>
      ))}
    </select>
  )
}

function DeleteButton({ lead, pending, onDelete }: { lead: Lead } & Omit<RowActions, 'onStatusChange'>) {
  return (
    <button
      type="button"
      onClick={() => onDelete(lead)}
      disabled={pending}
      aria-label={`מחיקת הפנייה של ${lead.fullName}`}
      title="מחיקת פנייה"
      className="flex h-9 w-9 items-center justify-center rounded-sm text-brand-dark/50 transition-colors duration-300 hover:bg-red-50 hover:text-red-800 disabled:cursor-wait disabled:opacity-50"
    >
      <Icon className="h-4 w-4"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></Icon>
    </button>
  )
}

function TopicCell({ lead }: { lead: Lead }) {
  return (
    <div className="text-sm">
      <p className="font-medium text-brand-dark">{lead.topic ?? 'פנייה כללית'}</p>
      {lead.project && <p className="mt-0.5 text-xs text-brand-medium">פרויקט: {lead.project}</p>}
    </div>
  )
}

function LeadsTable({ leads, pendingIds, onStatusChange, onDelete }: { leads: Lead[]; pendingIds: Set<string> } & Omit<RowActions, 'pending'>) {
  return (
    <>
      {/* Desktop: table */}
      <div className="hidden overflow-hidden rounded-sm border border-brand-medium/20 lg:block">
        <table className="w-full text-right">
          <caption className="sr-only">רשימת הפניות</caption>
          <thead className="bg-brand-light text-xs font-bold tracking-wide text-brand-medium">
            <tr>
              <th scope="col" className="px-4 py-3">פונה</th>
              <th scope="col" className="px-4 py-3">נושא</th>
              <th scope="col" className="w-[32%] px-4 py-3">הודעה</th>
              <th scope="col" className="px-4 py-3">תאריך</th>
              <th scope="col" className="px-4 py-3">סטטוס</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">פעולות</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-medium/10 bg-white">
            {leads.map((lead) => {
              const pending = pendingIds.has(lead.id)
              return (
                <tr key={lead.id} className={`align-top transition-colors duration-300 hover:bg-brand-light/40 ${pending ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-4">
                    <p className="font-bold text-brand-dark">{lead.fullName}</p>
                    <div className="mt-2">
                      <ContactLinks lead={lead} />
                    </div>
                    {lead.email && (
                      <a href={`mailto:${lead.email}`} dir="ltr" className="mt-1.5 block text-xs text-brand-medium hover:underline">
                        {lead.email}
                      </a>
                    )}
                  </td>
                  <td className="px-4 py-4"><TopicCell lead={lead} /></td>
                  <td className="px-4 py-4"><LeadMessage message={lead.message} /></td>
                  <td className="px-4 py-4 text-sm whitespace-nowrap text-brand-dark/70">
                    <time dateTime={lead.createdAt}>{dateFormatter.format(new Date(lead.createdAt))}</time>
                  </td>
                  <td className="px-4 py-4"><StatusSelect lead={lead} pending={pending} onStatusChange={onStatusChange} /></td>
                  <td className="px-2 py-3"><DeleteButton lead={lead} pending={pending} onDelete={onDelete} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile & tablet: cards */}
      <ul className="space-y-4 lg:hidden">
        {leads.map((lead) => {
          const pending = pendingIds.has(lead.id)
          return (
            <li key={lead.id} className={`rounded-sm border border-brand-medium/20 bg-white p-5 ${pending ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-brand-dark">{lead.fullName}</p>
                  <time dateTime={lead.createdAt} className="text-xs text-brand-dark/60">
                    {dateFormatter.format(new Date(lead.createdAt))}
                  </time>
                </div>
                <DeleteButton lead={lead} pending={pending} onDelete={onDelete} />
              </div>
              <div className="mt-3"><ContactLinks lead={lead} /></div>
              {lead.email && (
                <a href={`mailto:${lead.email}`} dir="ltr" className="mt-2 block text-right text-xs text-brand-medium hover:underline">
                  {lead.email}
                </a>
              )}
              <div className="mt-4 border-t border-brand-medium/10 pt-4"><TopicCell lead={lead} /></div>
              <div className="mt-2"><LeadMessage message={lead.message} /></div>
              <div className="mt-4 flex items-center gap-3">
                <span className="text-xs font-medium text-brand-medium">סטטוס</span>
                <StatusSelect lead={lead} pending={pending} onStatusChange={onStatusChange} />
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function DashboardView({
  leads,
  lastUpdated,
  isRefreshing,
  error,
  pendingIds,
  onRefresh,
  onDismissError,
  onStatusChange,
  onDelete,
  onLogout,
  headingRef,
}: {
  leads: Lead[]
  lastUpdated: Date | null
  isRefreshing: boolean
  error: string | null
  pendingIds: Set<string>
  onRefresh: () => void
  onDismissError: () => void
  onLogout: () => void
  headingRef: Ref<HTMLHeadingElement>
} & Omit<RowActions, 'pending'>) {
  const [filter, setFilter] = useState<Filter>('הכול')

  const countOf = (status: Filter) => (status === 'הכול' ? leads.length : leads.filter((lead) => lead.status === status).length)
  const visibleLeads = filter === 'הכול' ? leads : leads.filter((lead) => lead.status === filter)

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-brand-dark px-6 py-6 text-brand-light sm:px-8">
        <div>
          <div className="flex items-center gap-3">
            <h2 id="admin-dashboard-title" ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold focus:outline-none">
              ניהול פניות
            </h2>
            <span className="rounded-full border border-brand-light/30 px-2.5 py-0.5 text-xs font-medium text-brand-light/80">CRM</span>
          </div>
          <p className="mt-1 text-sm font-light text-brand-light/75" aria-live="polite">
            {lastUpdated ? `עודכן לאחרונה בשעה ${timeFormatter.format(lastUpdated)}` : 'טוען…'}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="me-12 inline-flex items-center gap-2 rounded-sm border border-brand-light/30 px-4 py-2 text-sm font-medium transition-colors duration-300 hover:bg-brand-light hover:text-brand-dark sm:me-14"
        >
          <Icon className="h-4 w-4"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" /></Icon>
          יציאה
        </button>
      </div>

      <div className="space-y-6 bg-brand-light/40 p-6 sm:p-8">
        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-3">
          <KpiCard label='סה"כ פניות' value={leads.length} accent="bg-brand-dark" />
          <KpiCard label="פניות חדשות" value={countOf('חדש')} accent="bg-[#C9A45C]" />
          <KpiCard label="בטיפול" value={countOf('בטיפול')} accent="bg-brand-medium" />
        </div>

        {/* Toolbar: status filter + refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="סינון לפי סטטוס" className="flex flex-wrap gap-2">
            {FILTERS.map((option) => {
              const active = filter === option
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-300 ${
                    active
                      ? 'border-brand-dark bg-brand-dark text-brand-light'
                      : 'border-brand-medium/30 bg-white text-brand-dark hover:border-brand-medium'
                  }`}
                >
                  {option}
                  <span className={`text-xs ${active ? 'text-brand-light/70' : 'text-brand-dark/50'}`}>{countOf(option)}</span>
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-sm border border-brand-medium/40 bg-white px-4 py-2 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10 disabled:cursor-wait disabled:opacity-70"
          >
            {isRefreshing ? (
              <Spinner />
            ) : (
              <Icon className="h-4 w-4"><path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4" /></Icon>
            )}
            רענון
          </button>
        </div>

        {error && (
          <div role="alert" className="animate-fade-in flex items-start justify-between gap-3 rounded-sm border border-red-800/25 bg-red-50 px-4 py-3 text-sm text-red-900">
            <p>{error}</p>
            <button type="button" onClick={onDismissError} aria-label="סגירת הודעת השגיאה" className="shrink-0 text-red-900/70 hover:text-red-900">
              <Icon className="h-4 w-4"><path d="M6 6l12 12M18 6L6 18" /></Icon>
            </button>
          </div>
        )}

        {visibleLeads.length > 0 ? (
          <LeadsTable leads={visibleLeads} pendingIds={pendingIds} onStatusChange={onStatusChange} onDelete={onDelete} />
        ) : (
          <div className="rounded-sm border border-dashed border-brand-medium/30 bg-white px-6 py-14 text-center">
            <p className="font-bold text-brand-dark">{leads.length === 0 ? 'עדיין אין פניות' : `אין פניות בסטטוס "${filter}"`}</p>
            <p className="mt-1 text-sm font-light text-brand-dark/70">
              {leads.length === 0 ? 'פניות חדשות מטופס צור הקשר באתר יופיעו כאן.' : 'נסו לבחור סינון אחר.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------
   Modal
   ------------------------------------------------------------------ */

type AdminDashboardModalProps = {
  isOpen: boolean
  onClose: () => void
}

/**
 * Admin CRM on the native <dialog> element (focus trap, Esc to close).
 * Stays mounted, so the admin stays signed in when closing and reopening it (until the page reloads).
 */
function AdminDashboardModal({ isOpen, onClose }: AdminDashboardModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const [adminKey, setAdminKey] = useState<string | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loginNotice, setLoginNotice] = useState<string | null>(null)
  const [pendingIds, setPendingIds] = useState<Set<string>>(() => new Set())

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

  const focusHeading = () =>
    requestAnimationFrame(() => {
      headingRef.current?.focus()
      dialogRef.current?.scrollTo({ top: 0 })
    })

  const logout = useCallback((notice: string | null = null) => {
    setAdminKey(null)
    setLeads([])
    setLastUpdated(null)
    setError(null)
    setLoginNotice(notice)
    focusHeading()
  }, [])

  /** Handles a failed request: a rejected key signs out, anything else shows a message */
  const handleError = useCallback(
    (caught: unknown) => {
      if (caught instanceof AdminApiError && caught.status === 401) {
        logout('קוד הגישה אינו תקף עוד. נא להתחבר מחדש.')
        return
      }
      setError(caught instanceof Error ? caught.message : 'הפעולה נכשלה. נסו שוב.')
    },
    [logout],
  )

  const refresh = useCallback(async () => {
    if (!adminKey) return
    setIsRefreshing(true)
    try {
      setLeads(await adminRequest<Lead[]>('/api/leads', adminKey))
      setLastUpdated(new Date())
      setError(null)
    } catch (caught) {
      handleError(caught)
    } finally {
      setIsRefreshing(false)
    }
  }, [adminKey, handleError])

  // Reopening the dashboard fetches fresh leads, so new submissions show up right away
  const wasOpen = useRef(isOpen)
  useEffect(() => {
    if (isOpen && !wasOpen.current && adminKey) void refresh()
    wasOpen.current = isOpen
  }, [isOpen, adminKey, refresh])

  /** Checks the key against the server; returns an error message, or null on success */
  const login = async (key: string): Promise<string | null> => {
    try {
      const fetched = await adminRequest<Lead[]>('/api/leads', key)
      setAdminKey(key)
      setLeads(fetched)
      setLastUpdated(new Date())
      setError(null)
      setLoginNotice(null)
      focusHeading()
      return null
    } catch (caught) {
      return caught instanceof Error ? caught.message : 'הכניסה נכשלה. נסו שוב.'
    }
  }

  const setPending = (id: string, pending: boolean) =>
    setPendingIds((previous) => {
      const next = new Set(previous)
      if (pending) next.add(id)
      else next.delete(id)
      return next
    })

  // Optimistic: the new status shows at once, and goes back if the server refuses
  const changeStatus = async (lead: Lead, status: LeadStatus) => {
    if (!adminKey || status === lead.status) return
    const previousStatus = lead.status
    setLeads((items) => items.map((item) => (item.id === lead.id ? { ...item, status } : item)))
    setPending(lead.id, true)
    try {
      const updated = await adminRequest<Lead>(`/api/leads/${encodeURIComponent(lead.id)}`, adminKey, {
        method: 'PATCH',
        body: { status },
      })
      setLeads((items) => items.map((item) => (item.id === updated.id ? updated : item)))
    } catch (caught) {
      setLeads((items) => items.map((item) => (item.id === lead.id ? { ...item, status: previousStatus } : item)))
      handleError(caught)
    } finally {
      setPending(lead.id, false)
    }
  }

  const removeLead = async (lead: Lead) => {
    if (!adminKey) return
    if (!window.confirm(`למחוק את הפנייה של ${lead.fullName}?\nלא ניתן לבטל את הפעולה.`)) return
    setPending(lead.id, true)
    try {
      await adminRequest<void>(`/api/leads/${encodeURIComponent(lead.id)}`, adminKey, { method: 'DELETE' })
      setLeads((items) => items.filter((item) => item.id !== lead.id))
    } catch (caught) {
      // Already deleted elsewhere: just drop it from the list
      if (caught instanceof AdminApiError && caught.status === 404) {
        setLeads((items) => items.filter((item) => item.id !== lead.id))
      } else {
        handleError(caught)
      }
    } finally {
      setPending(lead.id, false)
    }
  }

  const isDashboard = adminKey !== null

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="admin-dashboard-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-sm bg-white p-0 text-brand-dark shadow-2xl shadow-brand-dark/30 backdrop:bg-brand-dark/60 backdrop:backdrop-blur-sm ${
        isDashboard ? 'max-w-6xl' : 'max-w-3xl'
      }`}
    >
      <div dir="rtl" className="relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="סגירת מערכת ניהול הפניות"
          className={`absolute top-5 left-5 z-10 flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 ${
            isDashboard ? 'text-brand-light hover:bg-brand-light/15' : 'text-brand-dark hover:bg-brand-medium/10'
          }`}
        >
          <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>
        </button>

        {isDashboard ? (
          <DashboardView
            leads={leads}
            lastUpdated={lastUpdated}
            isRefreshing={isRefreshing}
            error={error}
            pendingIds={pendingIds}
            onRefresh={() => void refresh()}
            onDismissError={() => setError(null)}
            onStatusChange={(lead, status) => void changeStatus(lead, status)}
            onDelete={(lead) => void removeLead(lead)}
            onLogout={() => logout()}
            headingRef={headingRef}
          />
        ) : (
          <LoginView onLogin={login} headingRef={headingRef} notice={loginNotice} />
        )}
      </div>
    </dialog>
  )
}

export default AdminDashboardModal
