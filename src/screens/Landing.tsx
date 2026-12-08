import { useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpenCheck, ClipboardList, GraduationCap, LogIn, RotateCcw, ShieldCheck, Users, Wallet, Home, LayoutDashboard } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, Card, toast } from '../components'
import { Logo } from '../layouts/Brand'
import { useDemo } from '../store/useDemo'
import { ROLE_HOME, type Role } from '../data/people'

interface RoleCard { role: Role; title: string; who: string; icon: ReactNode; screens: string[]; reqs: string }

const ROLES: RoleCard[] = [
  { role: 'parent', title: 'Parent', who: 'Elena Santos', icon: <Home className="size-5" />, screens: ['Dashboard', 'Online enrollment', 'Grades and report card', 'Billing and Pay now'], reqs: 'F-01, F-02, F-05–F-11' },
  { role: 'student', title: 'Student', who: 'Maria Santos · Grade 7 – Rizal', icon: <GraduationCap className="size-5" />, screens: ['Dashboard (read-only)', 'Grades and report card'], reqs: 'F-11' },
  { role: 'teacher', title: 'Teacher', who: 'Mr. Ramon Cruz · Mathematics 7', icon: <BookOpenCheck className="size-5" />, screens: ['Grade encoding sheet'], reqs: 'F-05' },
  { role: 'registrar', title: 'Registrar', who: 'Ms. Carla Mendoza', icon: <ClipboardList className="size-5" />, screens: ['Enrollment queue', 'Report card preview and release'], reqs: 'F-03, F-04, F-06' },
  { role: 'cashier', title: 'Cashier', who: 'Ms. Liza Villanueva', icon: <Wallet className="size-5" />, screens: ['Record payment and receipt', 'Unpaid accounts and reminders'], reqs: 'F-09, F-12' },
  { role: 'admin', title: 'Administrator', who: 'Mr. Antonio Bautista', icon: <LayoutDashboard className="size-5" />, screens: ['Dashboard and reports', 'Users, roles and settings'], reqs: 'F-13–F-16' },
]

const FLOWS: Array<{ n: number; title: string; steps: string[]; start: { label: string; role: Role; to: string } }> = [
  {
    n: 1,
    title: 'Parent enrolls a new student',
    steps: ['Sign in as Parent', 'Dashboard → Enroll a student', 'Complete the 5 steps', 'See the reference number', 'Back on the dashboard: “Application pending”', 'Optional: Registrar approves it'],
    start: { label: 'Start as Parent', role: 'parent', to: '/parent' },
  },
  {
    n: 2,
    title: 'Grades to released report card',
    steps: ['Teacher: enter Maria’s Q3 exam score (e.g. 46)', 'Fill the other blank score, then Submit grades', 'Registrar: Report cards → Release to parents', 'Parent: Grades → Q3 report card is unlocked'],
    start: { label: 'Start as Teacher', role: 'teacher', to: '/teacher/grades' },
  },
  {
    n: 3,
    title: 'Parent pays tuition with GCash',
    steps: ['Parent: Billing → Pay now', 'Choose GCash and confirm', 'See the official receipt; balance drops to ₱8,000', 'Cashier: the payment is at the top of the table'],
    start: { label: 'Start as Parent', role: 'parent', to: '/parent/billing' },
  },
]

export default function Landing() {
  const navigate = useNavigate()
  const login = useDemo((s) => s.login)
  const reset = useDemo((s) => s.reset)

  const open = (role: Role, to = ROLE_HOME[role]) => {
    login(role)
    navigate(to)
  }

  return (
    <div className="min-h-screen bg-surface-2">
      <header className="bg-navy text-white">
        <div className="mx-auto max-w-[1200px] px-4 pt-6 pb-14 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <Logo light />
            <span className="hidden rounded-full border border-white/20 px-3 py-1 text-caption font-semibold text-white/80 sm:inline">Clickable prototype · Mock data only</span>
          </div>
          <div className="mt-12 max-w-3xl">
            <p className="text-caption font-semibold tracking-wider text-[#F2B872] uppercase">RFP No. BPA-2026-001 · Group 1</p>
            <h1 className="mt-2 text-[32px] leading-10 font-semibold tracking-tight sm:text-[40px] sm:leading-[48px]">
              One system for enrollment, grades, billing and the parent portal
            </h1>
            <p className="mt-3 max-w-2xl text-body text-white/75">
              This demo hub opens each user role of BrightPath Connect for Bright Path Academy, SY 2027-2028. All names and amounts are sample data.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="primary" size="lg" icon={<LogIn className="size-5" />} onClick={() => navigate('/login')}>
                Start at the login screen
              </Button>
              <Button
                size="lg"
                className="border-white/25 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
                icon={<RotateCcw className="size-4" />}
                onClick={() => { reset(); toast.success('Demo data reset', 'All three flows are back to their starting state.') }}
              >
                Reset demo data
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto -mt-8 max-w-[1200px] px-4 pb-16 sm:px-6 lg:px-8">
        <section aria-labelledby="roles">
          <h2 id="roles" className="sr-only">Open a role</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ROLES.map((r) => (
              <Card key={r.role} className="flex flex-col transition-shadow duration-200 hover:shadow-pop">
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-surface text-navy">{r.icon}</span>
                  <div className="min-w-0">
                    <h3 className="text-h3 font-semibold text-navy">{r.title}</h3>
                    <p className="truncate text-small text-muted">{r.who}</p>
                  </div>
                </div>
                <ul className="mt-4 space-y-1.5 text-small text-navy">
                  {r.screens.map((s) => (
                    <li key={s} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-teal" aria-hidden />{s}</li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <span className="text-caption text-muted">{r.reqs}</span>
                  <Button size="sm" iconRight={<ArrowRight className="size-4" />} onClick={() => open(r.role)}>
                    Open as {r.title}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section aria-labelledby="flows" className="mt-12">
          <h2 id="flows" className="text-h2 font-semibold text-navy">Demo flows</h2>
          <p className="mt-1 text-body text-muted">Each flow carries data across roles. Use “Reset demo data” to run them again.</p>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {FLOWS.map((f) => (
              <Card key={f.n} className="flex flex-col">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-amber-50 text-small font-semibold text-amber-700">{f.n}</span>
                  <h3 className="text-h3 font-semibold text-navy">{f.title}</h3>
                </div>
                <ol className="mt-4 space-y-2 text-small text-navy">
                  {f.steps.map((s, i) => (
                    <li key={s} className="flex gap-3">
                      <span className="tabular w-4 shrink-0 text-muted">{i + 1}.</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-auto pt-5">
                  <Button fullWidth iconRight={<ArrowRight className="size-4" />} onClick={() => open(f.start.role, f.start.to)}>
                    {f.start.label}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <footer className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-caption text-muted sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-teal" aria-hidden /> No real personal data. Built to the Data Privacy Act (RA 10173) requirements in F-15.</span>
          <span className="flex items-center gap-2"><Users className="size-4" aria-hidden /> Bright Path Academy · 1,200 students · 55 teachers</span>
        </footer>
      </main>
    </div>
  )
}
