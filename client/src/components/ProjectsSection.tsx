import { useState } from 'react'
import { PROJECT_CATEGORIES, PROJECTS, type Project, type ProjectCategory } from '../data/projects'
import ProjectModal from './ProjectModal'
import StatusBadge from './StatusBadge'

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-sm border border-brand-medium/15 bg-white transition-shadow duration-500 hover:shadow-xl hover:shadow-brand-dark/10">
      <div className="relative overflow-hidden">
        <img
          src={project.imageUrl}
          alt={project.title}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute top-4 right-4">
          <StatusBadge status={project.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-medium tracking-wide text-brand-medium">{project.category}</p>
        <h3 className="mt-2 text-xl font-bold text-brand-dark">{project.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm font-light text-brand-dark/75">
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-brand-medium" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          {project.location}
        </p>

        {/* The button's ::after stretches over the whole card, so clicking anywhere opens the modal */}
        <button
          type="button"
          onClick={onOpen}
          className="mt-6 inline-flex items-center gap-2 self-start border-b border-brand-medium/40 pb-1 text-sm font-medium text-brand-dark transition-colors duration-300 after:absolute after:inset-0 group-hover:border-brand-dark focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand-dark"
        >
          לפרטי הפרויקט
          <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </article>
  )
}

function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('הכול')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  const visibleProjects =
    activeCategory === 'הכול'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === activeCategory)

  return (
    <section id="projects" className="border-t border-brand-medium/15 bg-brand-light">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
        {/* Section header */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-4">
              <span className="h-px w-12 bg-brand-medium" aria-hidden="true" />
              <span className="text-sm font-medium tracking-wide text-brand-medium">הפורטפוליו שלנו</span>
            </div>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-brand-dark sm:text-5xl">
              פרויקטים נבחרים
            </h2>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="סינון פרויקטים לפי קטגוריה">
            {PROJECT_CATEGORIES.map((category) => {
              const isActive = category === activeCategory
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-sm border px-5 py-2 text-sm font-medium transition-colors duration-300 ${
                    isActive
                      ? 'border-brand-dark bg-brand-dark text-brand-light'
                      : 'border-brand-medium/40 text-brand-dark hover:border-brand-medium hover:bg-brand-medium/10'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </div>

        {/* Grid */}
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project) => (
            <ProjectCard key={project.id} project={project} onOpen={() => setSelectedProject(project)} />
          ))}
        </div>
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  )
}

export default ProjectsSection
