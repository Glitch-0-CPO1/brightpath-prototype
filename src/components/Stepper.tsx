import { Check } from 'lucide-react'
import { cn } from '../lib/cn'

export function Stepper({ steps, current, className }: { steps: string[]; current: number; className?: string }) {
  return (
    <nav aria-label="Progress" className={className}>
      {/* Mobile: compact */}
      <div className="sm:hidden">
        <p className="text-caption font-semibold tracking-wide text-muted uppercase">Step {current + 1} of {steps.length}</p>
        <p className="text-h3 font-semibold text-navy">{steps[current]}</p>
        <div className="mt-3 flex gap-1.5">
          {steps.map((s, i) => (
            <span key={s} className={cn('h-1.5 flex-1 rounded-full transition-colors duration-200', i < current ? 'bg-teal' : i === current ? 'bg-amber' : 'bg-surface')} />
          ))}
        </div>
      </div>
      {/* Desktop: full */}
      <ol className="hidden items-center sm:flex">
        {steps.map((s, i) => {
          const done = i < current
          const active = i === current
          return (
            <li key={s} className={cn('flex items-center', i < steps.length - 1 && 'flex-1')} aria-current={active ? 'step' : undefined}>
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-full border-2 text-small font-semibold transition-colors duration-200',
                    done ? 'border-teal bg-teal text-white' : active ? 'border-amber bg-amber-50 text-amber-700' : 'border-line bg-white text-muted',
                  )}
                >
                  {done ? <Check className="size-4" aria-hidden /> : i + 1}
                </span>
                <span className={cn('text-small font-semibold whitespace-nowrap', active || done ? 'text-navy' : 'text-muted')}>
                  {s}
                  <span className="sr-only">{done ? ' (completed)' : active ? ' (current)' : ''}</span>
                </span>
              </div>
              {i < steps.length - 1 && <span className={cn('mx-4 h-0.5 flex-1 rounded-full', done ? 'bg-teal' : 'bg-line')} aria-hidden />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
