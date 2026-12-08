import type { ReactNode } from 'react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '../lib/cn'

export interface StatTileProps {
  label: string
  value: ReactNode
  sub?: ReactNode
  icon?: ReactNode
  tone?: 'navy' | 'amber' | 'teal' | 'error'
  trend?: { dir: 'up' | 'down'; text: string; good?: boolean }
  footer?: ReactNode
  className?: string
}

const iconTone = {
  navy: 'bg-surface text-navy',
  amber: 'bg-amber-50 text-amber',
  teal: 'bg-teal-50 text-teal',
  error: 'bg-error-50 text-error',
}

export function StatTile({ label, value, sub, icon, tone = 'navy', trend, footer, className }: StatTileProps) {
  return (
    <div className={cn('flex flex-col rounded-card border border-line bg-white p-5 shadow-card sm:p-6', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-small font-medium text-muted">{label}</p>
        {icon && <span className={cn('grid size-10 shrink-0 place-items-center rounded-[10px]', iconTone[tone])}>{icon}</span>}
      </div>
      <p className="tabular mt-1 text-[28px] leading-9 font-semibold tracking-tight text-navy">{value}</p>
      {(sub || trend) && (
        <div className="mt-1 flex flex-wrap items-center gap-2 text-small text-muted">
          {trend && (
            <span className={cn('inline-flex items-center gap-1 font-medium', trend.good ?? trend.dir === 'up' ? 'text-teal' : 'text-error')}>
              {trend.dir === 'up' ? <TrendingUp className="size-4" aria-hidden /> : <TrendingDown className="size-4" aria-hidden />}
              {trend.text}
            </span>
          )}
          {sub && <span>{sub}</span>}
        </div>
      )}
      {footer && <div className="mt-4">{footer}</div>}
    </div>
  )
}
