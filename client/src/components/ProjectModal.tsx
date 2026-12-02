import { useEffect, useRef } from 'react'
import type { Project } from '../data/projects'
import StatusBadge from './StatusBadge'

type ProjectModalProps = {
  project: Project | null
  onClose: () => void
}

/**
 * Project details modal built on the native <dialog> element:
 * focus is trapped inside, Esc closes it, and focus returns to the
 * card that opened it when it closes.
 */
function ProjectModal({ project, onClose }: ProjectModalProps) {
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
        <div dir="rtl">
          <div className="relative">
            <img
              src={project.imageUrl}
              alt={project.title}
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="absolute top-4 right-4">
              <StatusBadge status={project.status} />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="סגירת חלונית הפרטים"
              className="absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand-light/95 text-brand-dark shadow-md transition-colors duration-300 hover:bg-brand-dark hover:text-brand-light"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="p-6 sm:p-10">
            <p className="text-sm font-medium tracking-wide text-brand-medium">{project.category}</p>
            <h3 id="project-modal-title" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {project.title}
            </h3>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-brand-medium/20 py-6 sm:grid-cols-4">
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
              <div>
                <dt className="text-xs font-medium text-brand-medium">
                  {project.status === 'אוכלס' ? 'שנת אכלוס' : 'אכלוס צפוי'}
                </dt>
                <dd className="mt-1 font-medium">{project.year}</dd>
              </div>
            </dl>

            <p className="mt-6 leading-relaxed font-light text-brand-dark/85">{project.description}</p>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-sm border border-brand-medium px-8 py-3 text-sm font-medium text-brand-dark transition-colors duration-300 hover:bg-brand-medium/10"
              >
                סגירה
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

export default ProjectModal
