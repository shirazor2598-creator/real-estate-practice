import type { ProjectStatus } from '../data/projects'

const STATUS_STYLES: Record<ProjectStatus, { badge: string; dot: string }> = {
  // Dark brand badge with a gold dot
  'בשיווק': { badge: 'bg-brand-dark text-brand-light', dot: 'bg-[#C9A45C]' },
  'בבנייה מתקדמת': { badge: 'bg-brand-medium text-brand-light', dot: 'bg-brand-light' },
  // Soft stone tone
  'אוכלס': { badge: 'border border-brand-medium/25 bg-brand-light text-brand-dark', dot: 'bg-brand-medium' },
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const styles = STATUS_STYLES[status]
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide shadow-md shadow-brand-dark/15 backdrop-blur-sm ${styles.badge}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`} aria-hidden="true" />
      {status}
    </span>
  )
}

export default StatusBadge
