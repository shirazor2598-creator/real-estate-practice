import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import ScrollReveal from './ScrollReveal'
import { API_BASE_URL } from '../config/api'

interface ContactFormData {
  fullName: string
  phone: string
  email: string
  topic: string
  message: string
}

type FormErrors = Partial<Record<keyof ContactFormData, string>>

const TOPICS = [
  'תיאום פגישת ייעוץ',
  'התעניינות בפרויקט מגורים',
  'התחדשות עירונית / דיירים',
  'פנייה כללית',
]

const INITIAL_FORM: ContactFormData = {
  fullName: '',
  phone: '',
  email: '',
  topic: TOPICS[0],
  message: '',
}

// Israeli phone: landline (02/03/04/08/09) or mobile/VoIP (05X/07X), optional +972 prefix
const PHONE_PATTERN = /^(?:\+972|0)(?:[23489]|5\d|7\d)\d{7}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const SERVER_UNAVAILABLE_MESSAGE =
  'לא הצלחנו לשלוח את הפנייה כרגע. נסו שוב בעוד מספר דקות, או התקשרו אלינו בטלפון 03-123-4567.'

/** Error body returned by POST /api/contact */
interface ContactErrorResponse {
  error?: string
  fields?: Partial<Record<string, string>>
}

function validate(data: ContactFormData): FormErrors {
  const errors: FormErrors = {}

  if (data.fullName.trim().length < 2) {
    errors.fullName = 'נא להזין שם מלא'
  }

  const phone = data.phone.replace(/[\s-]/g, '')
  if (!phone) {
    errors.phone = 'נא להזין מספר טלפון'
  } else if (!PHONE_PATTERN.test(phone)) {
    errors.phone = 'מספר הטלפון אינו תקין'
  }

  if (data.email.trim() && !EMAIL_PATTERN.test(data.email.trim())) {
    errors.email = 'כתובת האימייל אינה תקינה'
  }

  if (!data.message.trim()) {
    errors.message = 'נא לכתוב את תוכן הפנייה'
  }

  return errors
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

// Placeholder contact details — replace with the company's real details
const CONTACT_DETAILS: { label: string; value: string; href?: string; ltr?: boolean; icon: ReactNode }[] = [
  {
    label: 'טלפון',
    value: '03-123-4567',
    href: 'tel:+97231234567',
    ltr: true,
    icon: (
      <svg {...iconProps}>
        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
      </svg>
    ),
  },
  {
    label: 'אימייל',
    value: 'info@marom-nadlan.co.il',
    href: 'mailto:info@marom-nadlan.co.il',
    ltr: true,
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="5" width="18" height="14" rx="1.5" />
        <path d="M3.5 6l8.5 7 8.5-7" />
      </svg>
    ),
  },
  {
    label: 'משרדי החברה',
    value: 'רחוב הברזל 1, תל אביב',
    icon: (
      <svg {...iconProps}>
        <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </svg>
    ),
  },
  {
    label: 'שעות פעילות',
    value: 'א׳–ה׳, 09:00–18:00',
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
]

const inputBase =
  'mt-2 block w-full rounded-sm border bg-brand-light/40 px-4 py-3 text-brand-dark placeholder:text-brand-dark/40 transition-colors duration-300 focus:bg-white focus:outline-none focus:ring-1'

function fieldClasses(hasError: boolean) {
  return `${inputBase} ${
    hasError
      ? 'border-red-700/60 focus:border-red-700 focus:ring-red-700'
      : 'border-brand-medium/30 hover:border-brand-medium/60 focus:border-brand-dark focus:ring-brand-dark'
  }`
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="mt-1.5 text-sm text-red-800">
      {message}
    </p>
  )
}

const projectInquiryMessage = (projectTitle: string) =>
  `שלום, אשמח לקבל פרטים נוספים ולקבוע פגישה לגבי פרויקט ${projectTitle}.`

type ContactSectionProps = {
  /** Project chosen in the project modal, or null for a general inquiry */
  selectedProjectForInquiry: string | null
  /** Unlinks the inquiry from the project (tag's ✕ button, or a new inquiry) */
  onClearProject: () => void
}

function ContactSection({ selectedProjectForInquiry, onClearProject }: ContactSectionProps) {
  const [formData, setFormData] = useState<ContactFormData>(INITIAL_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const successRef = useRef<HTMLDivElement>(null)

  // Move focus to the confirmation so screen readers announce it
  useEffect(() => {
    if (isSubmitted) successRef.current?.focus()
  }, [isSubmitted])

  // A new project was chosen in the project modal: pre-fill the message and show the form.
  // Done during render (React's recommended way to adjust state when a prop changes),
  // so the form never renders with stale content.
  const [prevProject, setPrevProject] = useState(selectedProjectForInquiry)
  if (selectedProjectForInquiry !== prevProject) {
    setPrevProject(selectedProjectForInquiry)
    if (selectedProjectForInquiry) {
      setFormData((prev) => ({ ...prev, message: projectInquiryMessage(selectedProjectForInquiry) }))
      setIsSubmitted(false)
    }
  }

  // Side effect of the same change: put the cursor in the first field,
  // without interrupting the smooth scroll to #contact
  useEffect(() => {
    if (!selectedProjectForInquiry) return
    const frame = requestAnimationFrame(() =>
      document.getElementById('contact-fullName')?.focus({ preventScroll: true }),
    )
    return () => cancelAnimationFrame(frame)
  }, [selectedProjectForInquiry])

  const handleClearProject = () => {
    // Remove the pre-filled text too, unless the visitor has already edited it
    if (selectedProjectForInquiry && formData.message === projectInquiryMessage(selectedProjectForInquiry)) {
      setFormData((prev) => ({ ...prev, message: '' }))
    }
    onClearProject()
  }

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear a field's error as soon as the user edits it
    if (errors[name as keyof ContactFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  /** Focuses the first field with an error; returns whether there was one */
  const focusFirstInvalid = (fieldErrors: FormErrors) => {
    const firstInvalid = Object.keys(fieldErrors)[0]
    if (firstInvalid) document.getElementById(`contact-${firstInvalid}`)?.focus()
    return Boolean(firstInvalid)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const validationErrors = validate(formData)
    setErrors(validationErrors)
    setErrorMessage(null)
    if (focusFirstInvalid(validationErrors)) return

    setIsSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          topic: formData.topic,
          message: formData.message.trim(),
          project: selectedProjectForInquiry ?? '',
        }),
      })

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as ContactErrorResponse
        // The server rejected specific fields: show them next to the fields, like local validation
        const serverFieldErrors: FormErrors = {}
        for (const key of Object.keys(INITIAL_FORM) as (keyof ContactFormData)[]) {
          const fieldMessage = body.fields?.[key]
          if (fieldMessage) serverFieldErrors[key] = fieldMessage
        }
        if (response.status === 400 && Object.keys(serverFieldErrors).length > 0) {
          setErrors(serverFieldErrors)
          setErrorMessage(body.error ?? 'נא לתקן את השדות המסומנים')
          focusFirstInvalid(serverFieldErrors)
        } else {
          setErrorMessage(SERVER_UNAVAILABLE_MESSAGE)
        }
        return
      }

      setIsSubmitted(true)
    } catch {
      // Network failure: server down, offline, or blocked
      setErrorMessage(SERVER_UNAVAILABLE_MESSAGE)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setFormData(INITIAL_FORM)
    setErrors({})
    setErrorMessage(null)
    setIsSubmitted(false)
    onClearProject()
  }

  return (
    <section id="contact" className="border-t border-brand-medium/15 bg-white">
      <div className="mx-auto grid max-w-7xl gap-16 px-6 py-20 lg:grid-cols-12 lg:gap-20 lg:px-8 lg:py-28">
        {/* Right side (RTL start): contact details */}
        <ScrollReveal className="lg:col-span-5">
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-brand-medium" aria-hidden="true" />
            <span className="text-sm font-medium tracking-wide text-brand-medium">צור קשר</span>
          </div>
          <h2 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight text-brand-dark sm:text-5xl">
            נשמח לשוחח וללוות אתכם
          </h2>
          <p className="mt-6 text-lg leading-relaxed font-light text-brand-dark/80">
            מתעניינים בפרויקט, בעלי דירה בתהליך התחדשות עירונית או מעוניינים בפגישת ייעוץ? השאירו פרטים
            ונחזור אליכם בהקדם.
          </p>

          <ul className="mt-10 space-y-6">
            {CONTACT_DETAILS.map((detail) => (
              <li key={detail.label} className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-brand-medium/30 bg-brand-light text-brand-medium">
                  {detail.icon}
                </span>
                <div>
                  <p className="text-xs font-medium text-brand-medium">{detail.label}</p>
                  {detail.href ? (
                    <a
                      href={detail.href}
                      dir={detail.ltr ? 'ltr' : undefined}
                      className="mt-0.5 inline-block font-medium text-brand-dark transition-colors duration-300 hover:text-brand-medium"
                    >
                      {detail.value}
                    </a>
                  ) : (
                    <p className="mt-0.5 font-medium text-brand-dark">{detail.value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </ScrollReveal>

        {/* Left side (RTL end): form / confirmation */}
        <ScrollReveal delay={150} className="lg:col-span-7">
          <div className="rounded-sm border border-brand-medium/15 bg-white p-6 shadow-xl shadow-brand-dark/5 sm:p-10">
            {isSubmitted ? (
              <div
                ref={successRef}
                tabIndex={-1}
                role="status"
                className="flex flex-col items-center py-10 text-center focus:outline-none"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-dark text-brand-light">
                  <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <h3 className="mt-6 text-2xl font-bold text-brand-dark">תודה, {formData.fullName.trim()}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed font-light text-brand-dark/80">
                  פנייתך התקבלה בהצלחה, נציג מרום יזמות ונדל"ן יחזור אליך בהקדם.
                </p>
                <span className="mt-8 h-px w-16 bg-brand-medium/40" aria-hidden="true" />
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-8 rounded-sm border border-brand-medium px-8 py-3 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10"
                >
                  שליחת פנייה נוספת
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                aria-busy={isSubmitting}
                className="grid gap-6 sm:grid-cols-2"
              >
                {/* Tag: this inquiry is linked to a project */}
                {selectedProjectForInquiry && (
                  <div className="animate-fade-in flex items-center justify-between gap-3 rounded-sm border border-brand-medium/30 bg-brand-light px-4 py-3 sm:col-span-2">
                    <p className="flex items-center gap-2 text-sm text-brand-dark">
                      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-brand-medium" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4" />
                      </svg>
                      <span>
                        פנייה משויכת לפרויקט: <strong className="font-bold">{selectedProjectForInquiry}</strong>
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={handleClearProject}
                      aria-label="ביטול השיוך לפרויקט"
                      title="ביטול השיוך לפרויקט"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-brand-dark/60 transition-colors duration-300 hover:bg-brand-medium/15 hover:text-brand-dark"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                        <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                      </svg>
                    </button>
                  </div>
                )}

                <div>
                  <label htmlFor="contact-fullName" className="text-sm font-medium text-brand-dark">
                    שם מלא <span className="text-brand-medium">*</span>
                  </label>
                  <input
                    id="contact-fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'contact-fullName-error' : undefined}
                    className={fieldClasses(Boolean(errors.fullName))}
                  />
                  <FieldError id="contact-fullName-error" message={errors.fullName} />
                </div>

                <div>
                  <label htmlFor="contact-phone" className="text-sm font-medium text-brand-dark">
                    טלפון <span className="text-brand-medium">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    dir="ltr"
                    autoComplete="tel"
                    inputMode="tel"
                    required
                    placeholder="050-0000000"
                    value={formData.phone}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                    className={`${fieldClasses(Boolean(errors.phone))} text-right`}
                  />
                  <FieldError id="contact-phone-error" message={errors.phone} />
                </div>

                <div>
                  <label htmlFor="contact-email" className="text-sm font-medium text-brand-dark">
                    אימייל
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className={`${fieldClasses(Boolean(errors.email))} text-right`}
                  />
                  <FieldError id="contact-email-error" message={errors.email} />
                </div>

                <div>
                  <label htmlFor="contact-topic" className="text-sm font-medium text-brand-dark">
                    נושא הפנייה
                  </label>
                  <select
                    id="contact-topic"
                    name="topic"
                    value={formData.topic}
                    onChange={handleChange}
                    className={fieldClasses(false)}
                  >
                    {TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="contact-message" className="text-sm font-medium text-brand-dark">
                    הודעה <span className="text-brand-medium">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    className={`${fieldClasses(Boolean(errors.message))} resize-y`}
                  />
                  <FieldError id="contact-message-error" message={errors.message} />
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="animate-fade-in flex items-start gap-3 rounded-sm border border-red-800/25 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-900 sm:col-span-2"
                  >
                    <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7.5v5.5M12 16.5v.01" />
                    </svg>
                    <p>{errorMessage}</p>
                  </div>
                )}

                <div className="flex flex-col-reverse items-start gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs font-light text-brand-dark/60">שדות המסומנים ב-* הם שדות חובה</p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-brand-dark px-10 py-3.5 text-sm font-medium text-brand-light transition-colors duration-300 hover:bg-brand-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dark disabled:cursor-wait disabled:opacity-70 disabled:hover:bg-brand-dark"
                  >
                    {isSubmitting && (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin motion-reduce:hidden" fill="none" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2.5" />
                        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    )}
                    {isSubmitting ? 'שולח…' : 'שליחת פנייה'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}

export default ContactSection
