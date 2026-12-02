import type { ProjectStatus } from '../data/projects'

const STATUS_STYLES: Record<ProjectStatus, string> = {
  'בשיווק': 'bg-brand-dark text-brand-light',
  'בביצוע': 'bg-brand-medium text-brand-light',
  'אוכלס': 'bg-brand-light/95 text-brand-dark',
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-block rounded-sm px-3 py-1 text-xs font-medium tracking-wide shadow-sm ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  )
}

export default StatusBadge
