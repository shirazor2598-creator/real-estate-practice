import { useEffect, useRef, useState } from 'react'
import type { Project } from '../data/projects'
import StatusBadge from './StatusBadge'
import SpecSheet from './SpecSheet'
import { printSpecSheet } from '../utils/printSpecSheet'

type ProjectModalProps = {
  project: Project | null
  onClose: () => void
  /** Called with the project when the visitor asks for details about it */
  onInquire: (project: Project) => void
}

function ChevronIcon({ direction }: { direction: 'prev' | 'next' }) {
  // RTL: "previous" points right, "next" points left
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={direction === 'prev' ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'} />
    </svg>
  )
}

/**
 * Image gallery for one project. Rendered with key={project.id},
 * so it starts again from the first image for every project.
 */
function ProjectGallery({ project }: { project: Project }) {
  const images = [project.imageUrl, ...project.gallery]
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const count = images.length

  const goTo = (index: number) => setActiveImageIndex((index + count) % count)

  const navButton =
    'absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-brand-light/90 text-brand-dark shadow-md transition-colors duration-300 hover:bg-brand-dark hover:text-brand-light'

  return (
    <div
      role="group"
      aria-roledescription="גלריה"
      aria-label={`גלריית תמונות: ${project.title}`}
      onKeyDown={(event) => {
        // RTL: ArrowLeft moves forward, ArrowRight moves back
        if (event.key === 'ArrowLeft') goTo(activeImageIndex + 1)
        if (event.key === 'ArrowRight') goTo(activeImageIndex - 1)
      }}
    >
      {/* Main image */}
      <div className="relative bg-brand-light">
        <img
          key={images[activeImageIndex]}
          src={images[activeImageIndex]}
          alt={`${project.title} — תמונה ${activeImageIndex + 1} מתוך ${count}`}
          className="animate-fade-in aspect-[16/9] w-full object-cover"
        />

        <div className="absolute top-4 right-4">
          <StatusBadge status={project.status} />
        </div>

        <button type="button" onClick={() => goTo(activeImageIndex - 1)} aria-label="התמונה הקודמת" className={`${navButton} right-4`}>
          <ChevronIcon direction="prev" />
        </button>
        <button type="button" onClick={() => goTo(activeImageIndex + 1)} aria-label="התמונה הבאה" className={`${navButton} left-4`}>
          <ChevronIcon direction="next" />
        </button>

        <span
          className="absolute bottom-4 left-4 rounded-full bg-brand-dark/80 px-3 py-1 text-xs font-medium text-brand-light"
          dir="ltr"
          aria-live="polite"
        >
          {activeImageIndex + 1} / {count}
        </span>
      </div>

      {/* Thumbnails */}
      <div className="flex gap-2 overflow-x-auto bg-brand-light/60 p-3">
        {images.map((image, index) => {
          const isActive = index === activeImageIndex
          return (
            <button
              key={image}
              type="button"
              onClick={() => setActiveImageIndex(index)}
              aria-label={`הצגת תמונה ${index + 1}`}
              aria-current={isActive}
              className={`shrink-0 overflow-hidden rounded-sm border-2 transition-all duration-300 ${
                isActive ? 'border-brand-dark' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={image.replace('w=1200', 'w=240')}
                alt=""
                loading="lazy"
                className="aspect-[4/3] w-20 object-cover sm:w-24"
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Action buttons at the bottom of the modal. Rendered with key={project.id},
 * so the "spec downloaded" notice resets for every project.
 */
function ProjectActions({
  project,
  onClose,
  onInquire,
}: {
  project: Project
  onClose: () => void
  onInquire: (project: Project) => void
}) {
  const [specNotice, setSpecNotice] = useState(false)

  const handleDownloadSpec = () => {
    printSpecSheet()
    setSpecNotice(true)
  }

  return (
    <div className="mt-8">
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="button"
          onClick={onClose}
          className="rounded-sm px-4 py-3.5 text-sm font-medium text-brand-dark/70 underline-offset-4 transition-colors duration-300 hover:text-brand-dark hover:underline sm:me-auto"
        >
          סגירה
        </button>
        <button
          type="button"
          onClick={handleDownloadSpec}
          className="inline-flex items-center justify-center gap-2 rounded-sm border border-brand-medium px-6 py-3.5 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          הורדת מפרט טכני (PDF)
        </button>
        <button
          type="button"
          onClick={() => onInquire(project)}
          className="inline-flex items-center justify-center gap-2 rounded-sm bg-brand-dark px-6 py-3.5 text-sm font-medium text-brand-light shadow-lg shadow-brand-dark/20 transition-colors duration-300 hover:bg-brand-medium"
        >
          אני מעוניין/ת בפרטים על פרויקט זה
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
      </div>

      {/* Feedback after the spec was sent to the print dialog */}
      <div aria-live="polite">
        {specNotice && (
          <p className="animate-fade-in mt-4 flex items-start gap-2 rounded-sm border border-brand-medium/25 bg-brand-light px-4 py-3 text-sm text-brand-dark">
            <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-brand-medium" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            <span>
              המפרט הטכני של {project.title} הוכן. בחלון ההדפסה בחרו <strong>"שמירה כ-PDF"</strong> כדי לשמור אותו
              למחשב, או הדפיסו ישירות.
            </span>
          </p>
        )}
      </div>
    </div>
  )
}

/**
 * Project details modal built on the native <dialog> element:
 * focus is trapped inside, Esc closes it, and focus returns to the
 * card that opened it when it closes.
 */
function ProjectModal({ project, onClose, onInquire }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // Open / close the native dialog in sync with the selected project
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (project && !dialog.open) dialog.showModal()
    if (!project && dialog.open) dialog.close()
  }, [project])

  // Lock page scroll while the modal is open
  useEffect(() => {
    if (!project) return
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [project])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="project-modal-title"
      onClose={onClose}
      // A click on the dialog element itself (not its content) is a click on the backdrop
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-sm bg-white p-0 text-brand-dark shadow-2xl shadow-brand-dark/30 backdrop:bg-brand-dark/60 backdrop:backdrop-blur-sm"
    >
      {project && (
        <div dir="rtl" className="relative">
          <ProjectGallery key={project.id} project={project} />

          <button
            type="button"
            onClick={onClose}
            aria-label="סגירת חלונית הפרטים"
            className="absolute top-4 left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-brand-light/95 text-brand-dark shadow-md transition-colors duration-300 hover:bg-brand-dark hover:text-brand-light"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>

          <div className="p-6 sm:p-10">
            <p className="text-sm font-medium tracking-wide text-brand-medium">{project.category}</p>
            <h3 id="project-modal-title" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {project.title}
            </h3>

            <dl className="mt-8 grid grid-cols-1 gap-x-6 gap-y-5 border-y border-brand-medium/20 py-6 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-brand-medium">מיקום</dt>
                <dd className="mt-1 font-medium">{project.location}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-brand-medium">אדריכל</dt>
                <dd className="mt-1 font-medium">{project.architect}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-brand-medium">היקף</dt>
                <dd className="mt-1 font-medium">{project.units}</dd>
              </div>
            </dl>

            <p className="mt-6 leading-relaxed font-light text-brand-dark/85">{project.description}</p>

            {/* Key data & technical specification */}
            <section aria-labelledby="project-specs-title" className="mt-8 rounded-sm border border-brand-medium/20 bg-brand-light/60 p-6 sm:p-8">
              <h4 id="project-specs-title" className="text-sm font-bold tracking-wide text-brand-medium">
                נתוני מפתח ומפרט טכני
              </h4>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-sm bg-white p-4">
                  <dt className="text-xs font-medium text-brand-medium">
                    {project.category === 'משרדים ומסחר' ? 'תמהיל שטחים' : 'תמהיל דירות'}
                  </dt>
                  <dd className="mt-1 font-bold">{project.apartmentMix}</dd>
                </div>
                <div className="rounded-sm bg-white p-4">
                  <dt className="text-xs font-medium text-brand-medium">צפי אכלוס</dt>
                  <dd className="mt-1 font-bold">{project.estimatedOccupancy}</dd>
                </div>
              </dl>

              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {project.technicalSpecs.map((spec) => (
                  <li key={spec} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-dark text-brand-light">
                      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    </span>
                    <span className="leading-relaxed">{spec}</span>
                  </li>
                ))}
              </ul>
            </section>

            <ProjectActions key={project.id} project={project} onClose={onClose} onInquire={onInquire} />
          </div>

          {/* Print-only spec sheet, used by "download spec (PDF)" */}
          <SpecSheet project={project} />
        </div>
      )}
    </dialog>
  )
}

export default ProjectModal
