import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Bell, GraduationCap, Home, Receipt, UserPlus } from 'lucide-react'
import { Logo } from './Brand'
import { UserMenu } from './UserMenu'
import { useDemo } from '../store/useDemo'
import { DEMO_USERS } from '../data/people'
import { cn } from '../lib/cn'

export function ParentShell() {
  const user = useDemo((s) => s.user)
  const login = useDemo((s) => s.login)
  const loc = useLocation()
  const allowed = user && (user.role === 'parent' || user.role === 'student')
  useEffect(() => { if (!allowed) login('parent') }, [allowed, login])
  const effective = allowed ? user! : DEMO_USERS.parent
  const isStudent = effective.role === 'student'

  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])

  const nav = [
    { to: '/parent', label: 'Home', icon: Home, end: true },
    { to: '/parent/grades', label: 'Grades', icon: GraduationCap },
    ...(!isStudent
      ? [
          { to: '/parent/billing', label: 'Billing', icon: Receipt },
          { to: '/parent/enroll', label: 'Enroll', icon: UserPlus },
        ]
      : []),
  ]

  return (
    <div className="min-h-screen bg-surface-2 pb-24 md:pb-0">
      <a href="#main" className="sr-only z-50 rounded bg-white px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <header className="sticky top-0 z-30 bg-navy text-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-4 sm:px-6 lg:px-8">
          <NavLink to="/parent" aria-label="BrightPath Connect home"><Logo light /></NavLink>
          <nav className="hidden h-full items-stretch gap-1 md:flex" aria-label="Main">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 border-b-2 px-3 text-small font-medium transition-colors duration-150',
                    isActive ? 'border-amber text-white' : 'border-transparent text-white/70 hover:text-white',
                  )
                }
              >
                <n.icon className="size-4" aria-hidden />
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" aria-label="Notifications, 2 unread" className="relative grid size-11 place-items-center rounded-[10px] text-white/85 hover:bg-white/10">
              <Bell className="size-5" />
              <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-amber ring-2 ring-navy" />
            </button>
            <UserMenu user={effective} dark />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Outlet />
      </main>

      {/* Mobile bottom tab bar */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/97 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cn('flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-caption font-semibold transition-colors duration-150', isActive ? 'text-amber' : 'text-muted hover:text-navy')
              }
            >
              {({ isActive }) => (
                <>
                  <span className={cn('grid h-7 w-12 place-items-center rounded-full transition-colors duration-150', isActive && 'bg-amber-50')}>
                    <n.icon className="size-5" aria-hidden />
                  </span>
                  {n.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
