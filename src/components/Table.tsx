import type { ReactNode } from 'react'
import { AlertTriangle, Inbox } from 'lucide-react'
import { cn } from '../lib/cn'
import { EmptyState, Skeleton } from './Feedback'
import { Button } from './Button'

export interface Column<T> {
  key: string
  header: ReactNode
  cell: (row: T) => ReactNode
  align?: 'left' | 'right' | 'center'
  className?: string
  /** hide below md breakpoint */
  hideOnMobile?: boolean
}

export interface TableProps<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  onRowClick?: (row: T) => void
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  empty?: { title: string; body?: ReactNode; action?: ReactNode; icon?: ReactNode }
  rowClassName?: (row: T) => string | undefined
  caption?: string
  className?: string
}

export function Table<T>({ columns, rows, rowKey, onRowClick, loading, error, onRetry, empty, rowClassName, caption, className }: TableProps<T>) {
  const align = (a?: string) => (a === 'right' ? 'text-right' : a === 'center' ? 'text-center' : 'text-left')
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full border-collapse text-small">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-line bg-surface-2">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn('h-11 px-3 text-caption font-semibold md:px-4 tracking-wide whitespace-nowrap text-muted uppercase', align(c.align), c.hideOnMobile && 'hidden md:table-cell', c.className)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="h-12 border-b border-line/70">
                  {columns.map((c) => (
                    <td key={c.key} className={cn('px-4', c.hideOnMobile && 'hidden md:table-cell')}><Skeleton className="h-4 w-full max-w-[140px]" /></td>
                  ))}
                </tr>
              ))
            : !error &&
              rows.map((r) => (
                <tr
                  key={rowKey(r)}
                  onClick={onRowClick ? () => onRowClick(r) : undefined}
                  onKeyDown={onRowClick ? (e) => { if (e.key === 'Enter') onRowClick(r) } : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  className={cn(
                    'h-12 border-b border-line/70 transition-colors duration-150 last:border-b-0',
                    onRowClick && 'cursor-pointer hover:bg-surface-2 focus-visible:bg-surface',
                    rowClassName?.(r),
                  )}
                >
                  {columns.map((c) => (
                    <td key={c.key} className={cn('px-3 py-2 text-navy md:px-4', align(c.align), c.hideOnMobile && 'hidden md:table-cell', c.className)}>
                      {c.cell(r)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
      {!loading && error && (
        <EmptyState
          icon={<AlertTriangle className="size-6 text-error" />}
          title="Couldn't load this list"
          body={error}
          action={onRetry && <Button onClick={onRetry}>Try again</Button>}
        />
      )}
      {!loading && !error && rows.length === 0 && (
        <EmptyState icon={empty?.icon ?? <Inbox className="size-6" />} title={empty?.title ?? 'Nothing here yet'} body={empty?.body} action={empty?.action} />
      )}
    </div>
  )
}
