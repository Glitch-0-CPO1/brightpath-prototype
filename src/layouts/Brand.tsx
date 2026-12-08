import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8 shrink-0', className)} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#B45F06" />
      <path d="M8 22 L16 9 L24 22" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="22" r="2.5" fill="#fff" />
    </svg>
  )
}

export function Logo({ light = false, sub = true }: { light?: boolean; sub?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-tight">
        <span className={cn('block text-[15px] font-semibold tracking-tight', light ? 'text-white' : 'text-navy')}>BrightPath Connect</span>
        {sub && <span className={cn('block text-caption', light ? 'text-white/65' : 'text-muted')}>Bright Path Academy</span>}
      </span>
    </span>
  )
}

export function Avatar({ initials, size = 'md', tone = 'navy' }: { initials: string; size?: 'sm' | 'md' | 'lg'; tone?: 'navy' | 'amber' | 'teal' | 'light' }) {
  const s = size === 'sm' ? 'size-8 text-caption' : size === 'lg' ? 'size-12 text-body' : 'size-10 text-small'
  const t = { navy: 'bg-navy text-white', amber: 'bg-amber-50 text-amber-700', teal: 'bg-teal-50 text-teal-700', light: 'bg-white/15 text-white' }[tone]
  return <span className={cn('grid shrink-0 place-items-center rounded-full font-semibold', s, t)} aria-hidden>{initials}</span>
}

export function PageHeader({ title, subtitle, actions, eyebrow, className }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-caption font-semibold tracking-wide text-muted uppercase">{eyebrow}</p>}
        <h1 className="text-h2 font-semibold tracking-tight text-navy md:text-h1">{title}</h1>
        {subtitle && <p className="mt-1 text-body text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
