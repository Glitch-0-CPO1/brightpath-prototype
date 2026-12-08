import type { ReactNode } from 'react'
import { CheckCircle2, Clock, FileEdit, XCircle, Lock, Info, AlertTriangle } from 'lucide-react'
import { cn } from '../lib/cn'

export type ChipTone = 'draft' | 'pending' | 'success' | 'danger' | 'info' | 'locked' | 'warning'

const tones: Record<ChipTone, string> = {
  draft: 'bg-gray-chip text-[#47525e] border-[#d5dbe1]',
  pending: 'bg-amber-50 text-amber-700 border-amber-100',
  warning: 'bg-amber-50 text-amber-700 border-amber-100',
  success: 'bg-teal-50 text-teal-700 border-teal/20',
  danger: 'bg-error-50 text-error border-error/20',
  info: 'bg-surface text-navy border-line',
  locked: 'bg-navy/5 text-navy border-navy/15',
}
const icons: Record<ChipTone, ReactNode> = {
  draft: <FileEdit className="size-3.5" aria-hidden />,
  pending: <Clock className="size-3.5" aria-hidden />,
  warning: <AlertTriangle className="size-3.5" aria-hidden />,
  success: <CheckCircle2 className="size-3.5" aria-hidden />,
  danger: <XCircle className="size-3.5" aria-hidden />,
  info: <Info className="size-3.5" aria-hidden />,
  locked: <Lock className="size-3.5" aria-hidden />,
}

/** Status chip: always carries a text label, never color alone. */
export function Chip({ tone = 'info', children, icon = true, className }: { tone?: ChipTone; children: ReactNode; icon?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex h-6 items-center gap-1 rounded-full border px-2.5 text-caption font-semibold whitespace-nowrap', tones[tone], className)}>
      {icon && icons[tone]}
      {children}
    </span>
  )
}

/** Map common workflow statuses to chip tones. */
export function StatusChip({ status }: { status: string }) {
  const s = status.toLowerCase()
  const tone: ChipTone =
    s === 'draft' || s === 'not started' || s === 'upcoming' ? 'draft'
    : s.includes('pending') || s === 'due soon' || s === 'in progress' || s === 'for review' || s === 'changes requested' || s === 'submitted' ? 'pending'
    : s === 'approved' || s === 'paid' || s === 'released' || s === 'active' || s === 'success' || s === 'verified' || s === 'enrolled' || s === 'ready' ? 'success'
    : s === 'overdue' || s === 'rejected' || s === 'failed' || s === 'missing' || s === 'inactive' ? 'danger'
    : s === 'locked' ? 'locked'
    : 'info'
  return <Chip tone={tone}>{status}</Chip>
}
