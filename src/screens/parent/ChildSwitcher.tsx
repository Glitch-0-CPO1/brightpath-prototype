import { useDemo } from '../../store/useDemo'
import { CHILDREN } from '../../data/people'
import { Avatar } from '../../layouts/Brand'
import { cn } from '../../lib/cn'

/** Child switcher used across the parent portal. Hidden for student accounts. */
export function ChildSwitcher({ className }: { className?: string }) {
  const selected = useDemo((s) => s.selectedChildId)
  const select = useDemo((s) => s.selectChild)
  const role = useDemo((s) => s.user?.role)
  if (role === 'student') return null
  return (
    <div role="radiogroup" aria-label="Choose a child" className={cn('flex gap-2 overflow-x-auto', className)}>
      {CHILDREN.map((c) => {
        const active = c.id === selected
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => select(c.id)}
            className={cn(
              'flex min-h-14 shrink-0 items-center gap-3 rounded-card border py-2 pr-4 pl-2 text-left transition-colors duration-150',
              active ? 'border-navy bg-white shadow-card ring-1 ring-navy' : 'border-line bg-white/60 hover:border-navy/40 hover:bg-white',
            )}
          >
            <Avatar initials={c.initials} size="md" tone={active ? 'navy' : 'teal'} />
            <span className="leading-tight">
              <span className="block text-small font-semibold text-navy">{c.fullName}</span>
              <span className="block text-caption text-muted">{c.grade} – {c.section}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
