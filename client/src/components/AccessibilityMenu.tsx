import { useEffect, useRef, useState, type ReactNode } from 'react'

/* ------------------------------------------------------------------
   Settings model
   ------------------------------------------------------------------ */

type ToggleKey =
  | 'lineHeight'
  | 'textAlign'
  | 'readableFont'
  | 'contrast'
  | 'grayscale'
  | 'hideImages'
  | 'pauseAnimations'
  | 'highlightLinks'
  | 'bigCursor'

interface AccessibilitySettings extends Record<ToggleKey, boolean> {
  /** 0 = 100%, 1 = 115%, 2 = 130% */
  textSize: 0 | 1 | 2
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  textSize: 0,
  lineHeight: false,
  textAlign: false,
  readableFont: false,
  contrast: false,
  grayscale: false,
  hideImages: false,
  pauseAnimations: false,
  highlightLinks: false,
  bigCursor: false,
}

const TEXT_SIZE_LEVELS = ['', '115%', '130%'] as const

/** CSS class applied to <html> for each toggle (rules live in src/index.css) */
const TOGGLE_CLASSES: Record<ToggleKey, string> = {
  lineHeight: 'a11y-line-height',
  textAlign: 'a11y-text-align',
  readableFont: 'a11y-readable-font',
  contrast: 'a11y-contrast',
  grayscale: 'a11y-grayscale',
  hideImages: 'a11y-hide-images',
  pauseAnimations: 'a11y-no-motion',
  highlightLinks: 'a11y-links',
  bigCursor: 'a11y-big-cursor',
}

const STORAGE_KEY = 'kaspi-a11y-settings-v2'

function loadSettings(): AccessibilitySettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return DEFAULT_SETTINGS
    const parsed = JSON.parse(stored) as Partial<AccessibilitySettings>
    const settings = { ...DEFAULT_SETTINGS }
    if (parsed.textSize === 1 || parsed.textSize === 2) settings.textSize = parsed.textSize
    for (const key of Object.keys(TOGGLE_CLASSES) as ToggleKey[]) {
      settings[key] = parsed[key] === true
    }
    return settings
  } catch {
    return DEFAULT_SETTINGS
  }
}

/* ------------------------------------------------------------------
   Icons
   ------------------------------------------------------------------ */

function Icon({ children, className = 'h-5 w-5' }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

function AccessibilityIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="4.5" r="1.75" fill="currentColor" stroke="none" />
      <path d="M5 8.5l7 1.5 7-1.5" />
      <path d="M12 10v4.5l-3 6M12 14.5l3 6" />
    </Icon>
  )
}

/* ------------------------------------------------------------------
   Menu structure
   ------------------------------------------------------------------ */

type Feature = { key: 'textSize' | ToggleKey; label: string; icon: ReactNode }

const CATEGORIES: { title: string; features: Feature[] }[] = [
  {
    title: 'טקסט',
    features: [
      {
        key: 'textSize',
        label: 'טקסט גדול יותר',
        icon: <Icon><path d="M3 19l5-14 5 14M5 14h6" /><path d="M18 8v6M15 11h6" /></Icon>,
      },
      {
        key: 'lineHeight',
        label: 'גובה שורה',
        icon: <Icon><path d="M11 6h10M11 12h10M11 18h10" /><path d="M3 8l2.5-2.5L8 8M5.5 5.5v13M3 16l2.5 2.5L8 16" /></Icon>,
      },
      {
        key: 'textAlign',
        label: 'יישור טקסט',
        icon: <Icon><path d="M4 6h16M10 10h10M4 14h16M10 18h10" /></Icon>,
      },
      {
        key: 'readableFont',
        label: 'גופן קריא',
        icon: <Icon><path d="M5 6h14M12 6v13M9 19h6" /></Icon>,
      },
    ],
  },
  {
    title: 'וויזואלי',
    features: [
      {
        key: 'contrast',
        label: 'ניגודיות',
        icon: <Icon><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" /></Icon>,
      },
      {
        key: 'grayscale',
        label: 'גווני אפור',
        icon: <Icon><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" /><path d="M12 9v11" /></Icon>,
      },
      {
        key: 'hideImages',
        label: 'הסתר תמונות',
        icon: <Icon><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="10" r="1.5" /><path d="M21 16l-5-5-8 8" /><path d="M3 3l18 18" /></Icon>,
      },
      {
        key: 'pauseAnimations',
        label: 'השהה אנימציות',
        icon: <Icon><circle cx="12" cy="12" r="9" /><path d="M10 9v6M14 9v6" /></Icon>,
      },
    ],
  },
  {
    title: 'אוריינטציה',
    features: [
      {
        key: 'highlightLinks',
        label: 'הדגשת קישורים',
        icon: <Icon><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></Icon>,
      },
      {
        key: 'bigCursor',
        label: 'סמן עכבר גדול',
        icon: <Icon><path d="M5 3l14 7-6 2-2 6z" /></Icon>,
      },
    ],
  },
]

/* ------------------------------------------------------------------
   Component
   ------------------------------------------------------------------ */

function AccessibilityMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const [settings, setSettings] = useState<AccessibilitySettings>(loadSettings)
  const containerRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Apply settings to the whole site via <html>, and remember them between visits
  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = TEXT_SIZE_LEVELS[settings.textSize]
    for (const [key, className] of Object.entries(TOGGLE_CLASSES) as [ToggleKey, string][]) {
      root.classList.toggle(className, settings[key])
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Storage unavailable (e.g. private mode) — settings still apply for this visit
    }
  }, [settings])

  const closeMenu = () => {
    setIsOpen(false)
    toggleRef.current?.focus()
  }

  // Close on Esc (returning focus to the button) and on click outside the menu
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        toggleRef.current?.focus()
      }
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isOpen])

  const isModified = JSON.stringify(settings) !== JSON.stringify(DEFAULT_SETTINGS)

  const handleFeatureClick = (key: Feature['key']) => {
    if (key === 'textSize') {
      // Cycle 100% -> 115% -> 130% -> 100%
      setSettings((prev) => ({ ...prev, textSize: ((prev.textSize + 1) % 3) as 0 | 1 | 2 }))
    } else {
      setSettings((prev) => ({ ...prev, [key]: !prev[key] }))
    }
  }

  return (
    <div ref={containerRef} className="fixed right-6 bottom-6 z-40">
      {isOpen && (
        <div
          id="a11y-menu"
          role="region"
          aria-labelledby="a11y-menu-title"
          className="absolute right-0 bottom-full mb-3 flex max-h-[calc(100dvh-7rem)] w-80 max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl bg-white text-brand-dark shadow-2xl shadow-brand-dark/25 sm:w-96"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between bg-brand-dark px-5 py-4 text-brand-light">
            <div className="flex items-center gap-3">
              <AccessibilityIcon className="h-6 w-6" />
              <h2 id="a11y-menu-title" className="text-lg font-bold">
                נגישות
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSettings(DEFAULT_SETTINGS)}
                disabled={!isModified}
                aria-label="איפוס כל הגדרות הנגישות"
                title="איפוס הגדרות"
                className="flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-300 hover:bg-brand-light/15 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <Icon><path d="M4 4v5h5" /><path d="M4.6 15a8 8 0 1 0 1.9-8.3L4 9" /></Icon>
              </button>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="סגירת תפריט הנגישות"
                title="סגירה"
                className="flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-300 hover:bg-brand-light/15"
              >
                <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>
              </button>
            </div>
          </div>

          {/* Categories */}
          <div className="overflow-y-auto p-5">
            {CATEGORIES.map((category) => (
              <section key={category.title} className="mb-6 last:mb-0" aria-label={category.title}>
                <h3 className="mb-3 text-sm font-bold text-brand-medium">{category.title}</h3>
                <div className="grid grid-cols-2 gap-3">
                  {category.features.map((feature) => {
                    const isActive =
                      feature.key === 'textSize' ? settings.textSize > 0 : settings[feature.key]
                    const label =
                      feature.key === 'textSize' && settings.textSize > 0
                        ? `${feature.label} (${TEXT_SIZE_LEVELS[settings.textSize]})`
                        : feature.label

                    return (
                      <button
                        key={feature.key}
                        type="button"
                        aria-pressed={isActive}
                        aria-label={label}
                        onClick={() => handleFeatureClick(feature.key)}
                        className={`flex flex-col items-center gap-2.5 rounded-xl border-2 px-3 py-4 text-center text-sm font-medium transition-colors duration-200 ${
                          isActive
                            ? 'border-brand-dark bg-brand-light/50'
                            : 'border-transparent bg-gray-100 hover:border-brand-medium/40'
                        }`}
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-dark shadow-sm">
                          {feature.icon}
                        </span>
                        <span>{feature.label}</span>

                        {/* Level indicator for the text-size card */}
                        {feature.key === 'textSize' && (
                          <span className="flex gap-1" aria-hidden="true">
                            {[1, 2].map((level) => (
                              <span
                                key={level}
                                className={`h-1 w-5 rounded-full ${
                                  settings.textSize >= level ? 'bg-brand-dark' : 'bg-brand-medium/25'
                                }`}
                              />
                            ))}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      <button
        ref={toggleRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="a11y-menu"
        aria-label={isOpen ? 'סגירת תפריט הנגישות' : 'פתיחת תפריט הנגישות'}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-dark text-brand-light shadow-lg shadow-brand-dark/25 ring-2 ring-brand-light/90 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-medium hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-dark"
      >
        <AccessibilityIcon className="h-7 w-7" />
      </button>
    </div>
  )
}

export default AccessibilityMenu
