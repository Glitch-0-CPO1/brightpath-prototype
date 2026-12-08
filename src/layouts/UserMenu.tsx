import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, LayoutGrid, LogOut } from 'lucide-react'
import { Avatar } from './Brand'
import { useDemo } from '../store/useDemo'
import type { DemoUser } from '../data/people'
import { cn } from '../lib/cn'

export function UserMenu({ user, dark = false, compact = false }: { user: DemoUser; dark?: boolean; compact?: boolean }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const logout = useDemo((s) => s.logout)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn('flex min-h-11 items-center gap-2.5 rounded-[10px] px-1.5 transition-colors duration-150', dark ? 'hover:bg-white/10' : 'hover:bg-surface')}
      >
        <Avatar initials={user.initials} size="sm" tone={dark ? 'light' : 'navy'} />
        {!compact && (
          <span className="hidden text-left leading-tight lg:block">
            <span className={cn('block text-small font-semibold', dark ? 'text-white' : 'text-navy')}>{user.name}</span>
            <span className={cn('block text-caption', dark ? 'text-white/65' : 'text-muted')}>{user.title}</span>
          </span>
        )}
        <ChevronDown className={cn('hidden size-4 lg:block', dark ? 'text-white/70' : 'text-muted')} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-2 w-64 animate-pop-in overflow-hidden rounded-card border border-line bg-white py-1 shadow-pop">
          <div className="border-b border-line px-4 py-3">
            <p className="text-small font-semibold text-navy">{user.name}</p>
            <p className="truncate text-caption text-muted">{user.email}</p>
          </div>
          <button role="menuitem" type="button" onClick={() => navigate('/')} className="flex min-h-11 w-full items-center gap-3 px-4 text-small text-navy hover:bg-surface-2">
            <LayoutGrid className="size-4 text-muted" aria-hidden /> Demo hub (switch role)
          </button>
          <button
            role="menuitem"
            type="button"
            onClick={() => { logout(); navigate('/login') }}
            className="flex min-h-11 w-full items-center gap-3 px-4 text-small text-navy hover:bg-surface-2"
          >
            <LogOut className="size-4 text-muted" aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  )
}
