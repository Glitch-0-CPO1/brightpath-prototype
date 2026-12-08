import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface TabItem { id: string; label: ReactNode; badge?: ReactNode; disabled?: boolean }

export function Tabs({ tabs, value, onChange, className, variant = 'underline' }: {
  tabs: TabItem[]; value: string; onChange: (id: string) => void; className?: string; variant?: 'underline' | 'pill'
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' ? 1 : -1
    let n = i
    for (let k = 0; k < tabs.length; k++) {
      n = (n + dir + tabs.length) % tabs.length
      if (!tabs[n].disabled) break
    }
    refs.current[n]?.focus()
    onChange(tabs[n].id)
  }
  return (
    <div role="tablist" className={cn(variant === 'underline' ? 'flex gap-1 overflow-x-auto border-b border-line' : 'inline-flex gap-1 rounded-[12px] bg-surface p-1', className)}>
      {tabs.map((t, i) => {
        const active = t.id === value
        return (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el }}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            disabled={t.disabled}
            onKeyDown={(e) => onKey(e, i)}
            onClick={() => onChange(t.id)}
            className={cn(
              'inline-flex min-h-11 items-center gap-2 px-4 text-small font-semibold whitespace-nowrap transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-50',
              variant === 'underline'
                ? cn('-mb-px border-b-2', active ? 'border-amber text-navy' : 'border-transparent text-muted hover:text-navy')
                : cn('rounded-[9px]', active ? 'bg-white text-navy shadow-card' : 'text-muted hover:text-navy'),
            )}
          >
            {t.label}
            {t.badge !== undefined && (
              <span className={cn('rounded-full px-2 py-0.5 text-caption font-semibold', active ? 'bg-navy text-white' : 'bg-surface text-muted')}>{t.badge}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
