import { useEffect, useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Bell, BookOpenCheck, ClipboardList, FileBadge2, LayoutDashboard, Menu, Search, Users, Wallet, X, CalendarDays } from 'lucide-react'
import { Logo } from './Brand'
import { UserMenu } from './UserMenu'
import { useDemo, pendingCount } from '../store/useDemo'
import { DEMO_USERS, type Role } from '../data/people'
import { SCHOOL } from '../data/school'
import { cn } from '../lib/cn'

type Area = Extract<Role, 'teacher' | 'registrar' | 'cashier' | 'admin'>

interface NavItem { to: string; label: string; icon: ReactNode; badge?: number }

function useNav(role: Role): NavItem[] {
  const pending = useDemo((s) => pendingCount(s.applications))
  const sheetDraft = useDemo((s) => s.mathSheetStatus === 'Draft')
  const items: Record<string, NavItem> = {
    dash: { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard className="size-5" /> },
    queue: { to: '/registrar/enrollments', label: 'Enrollment queue', icon: <ClipboardList className="size-5" />, badge: pending },
    cards: { to: '/registrar/report-cards', label: 'Report cards', icon: <FileBadge2 className="size-5" /> },
    grades: { to: '/teacher/grades', label: 'Grade encoding', icon: <BookOpenCheck className="size-5" />, badge: sheetDraft ? 1 : undefined },
    pay: { to: '/cashier', label: 'Payments', icon: <Wallet className="size-5" /> },
    users: { to: '/admin/users', label: 'Users and settings', icon: <Users className="size-5" /> },
  }
  if (role === 'teacher') return [items.grades]
  if (role === 'registrar') return [items.queue, items.cards]
  if (role === 'cashier') return [items.pay]
  return [items.dash, items.queue, items.cards, items.pay, items.users]
}

function SidebarContent({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const nav = useNav(role)
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo light />
      </div>
      <p className="px-5 pt-4 pb-2 text-caption font-semibold tracking-wider text-white/50 uppercase">
        {role === 'admin' ? 'Administration' : role === 'teacher' ? 'Teaching' : role === 'cashier' ? 'Cashier' : 'Registrar'}
      </p>
      <nav className="flex flex-col gap-1 px-3" aria-label="Main">
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'group flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-small font-medium transition-colors duration-150',
                isActive ? 'bg-white/12 text-white shadow-[inset_3px_0_0_var(--color-amber)]' : 'text-white/75 hover:bg-white/8 hover:text-white',
              )
            }
          >
            <span className="opacity-90">{n.icon}</span>
            <span className="flex-1">{n.label}</span>
            {!!n.badge && <span className="rounded-full bg-amber px-2 py-0.5 text-caption font-semibold text-white">{n.badge}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto p-4">
        <div className="rounded-card bg-white/6 p-4 text-caption text-white/70">
          <p className="flex items-center gap-2 font-semibold text-white"><CalendarDays className="size-4" aria-hidden /> SY {SCHOOL.schoolYear}</p>
          <p className="mt-1">3rd Quarter · Today is Jan 19, 2028</p>
        </div>
      </div>
    </div>
  )
}

export function StaffShell({ area }: { area: Area }) {
  const user = useDemo((s) => s.user)
  const login = useDemo((s) => s.login)
  const [mobileOpen, setMobileOpen] = useState(false)
  const loc = useLocation()

  // Demo-friendly: opening a staff page directly signs in as that area's demo user
  // (administrators keep their own session on every staff page).
  const allowed = user && (user.role === area || user.role === 'admin')
  useEffect(() => { if (!allowed) login(area) }, [allowed, area, login])
  const effective = allowed ? user! : DEMO_USERS[area]

  useEffect(() => { setMobileOpen(false); window.scrollTo(0, 0) }, [loc.pathname])

  return (
    <div className="min-h-screen bg-surface-2">
      <a href="#main" className="sr-only z-50 rounded bg-white px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] bg-navy lg:block">
        <SidebarContent role={effective.role} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-navy/50" onClick={() => setMobileOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-navy shadow-pop" role="dialog" aria-label="Navigation">
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="absolute top-3 right-3 grid size-11 place-items-center rounded-[10px] text-white/80 hover:bg-white/10">
              <X className="size-5" />
            </button>
            <SidebarContent role={effective.role} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" className="-ml-2 grid size-11 place-items-center rounded-[10px] text-navy hover:bg-surface lg:hidden">
            <Menu className="size-5" />
          </button>
          <div className="lg:hidden"><Logo sub={false} /></div>
          <label className="relative hidden max-w-md flex-1 md:block">
            <span className="sr-only">Search students, applications or receipts</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              placeholder="Search students, applications, receipts…"
              className="h-10 w-full rounded-[10px] border border-line bg-surface-2 pr-3 pl-9 text-small text-navy placeholder:text-muted focus:border-navy focus:bg-white focus:ring-4 focus:ring-navy/10 focus:outline-none"
            />
          </label>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <span className="hidden rounded-full border border-line bg-surface-2 px-3 py-1 text-caption font-semibold text-navy xl:inline">SY {SCHOOL.schoolYear}</span>
            <button type="button" aria-label="Notifications, 3 unread" className="relative grid size-11 place-items-center rounded-[10px] text-navy hover:bg-surface">
              <Bell className="size-5" />
              <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-amber ring-2 ring-white" />
            </button>
            <UserMenu user={effective} />
          </div>
        </header>
        <main id="main" className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
