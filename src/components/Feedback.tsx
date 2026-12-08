import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

export function ProgressBar({ value, max = 100, tone = 'navy', label, showValue, size = 'md', className }: {
  value: number; max?: number; tone?: 'navy' | 'teal' | 'amber' | 'error'; label?: ReactNode; showValue?: ReactNode; size?: 'sm' | 'md'; className?: string
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const color = { navy: 'bg-navy', teal: 'bg-teal', amber: 'bg-amber', error: 'bg-error' }[tone]
  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-small">
          <span className="text-muted">{label}</span>
          <span className="tabular font-semibold text-navy">{showValue}</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className={cn('w-full overflow-hidden rounded-full bg-surface', size === 'sm' ? 'h-1.5' : 'h-2.5')}
      >
        <div className={cn('h-full rounded-full transition-[width] duration-200 ease-out', color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function EmptyState({ icon, title, body, action, className }: { icon?: ReactNode; title: string; body?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      {icon && <span className="mb-4 grid size-14 place-items-center rounded-full bg-surface text-navy">{icon}</span>}
      <p className="text-h3 font-semibold text-navy">{title}</p>
      {body && <p className="mt-1 max-w-sm text-small text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-surface', className)} aria-hidden />
}

export function Banner({ tone = 'info', icon, title, children, action, className }: {
  tone?: 'info' | 'warning' | 'success' | 'error'; icon?: ReactNode; title?: ReactNode; children?: ReactNode; action?: ReactNode; className?: string
}) {
  const t = {
    info: 'border-line bg-surface text-navy',
    warning: 'border-amber/30 bg-amber-50 text-navy',
    success: 'border-teal/30 bg-teal-50 text-navy',
    error: 'border-error/30 bg-error-50 text-navy',
  }[tone]
  const ic = { info: 'text-navy', warning: 'text-amber', success: 'text-teal', error: 'text-error' }[tone]
  return (
    <div className={cn('flex flex-col gap-3 rounded-card border p-4 sm:flex-row sm:items-center', t, className)} role={tone === 'error' ? 'alert' : undefined}>
      <div className="flex flex-1 items-start gap-3">
        {icon && <span className={cn('mt-0.5 shrink-0', ic)}>{icon}</span>}
        <div className="text-small">
          {title && <p className="font-semibold">{title}</p>}
          {children && <div className="text-muted">{children}</div>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
