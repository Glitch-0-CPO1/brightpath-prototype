import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Briefcase, CheckCircle2, DatabaseBackup, Eye, EyeOff, GraduationCap, Home, Lock, Mail, ShieldCheck, UserRound, XCircle } from 'lucide-react'
import { Button, Checkbox, Input, Select, Banner } from '../components'
import { Logo } from '../layouts/Brand'
import { useDemo } from '../store/useDemo'
import { DEMO_USERS, ROLE_HOME, type Role } from '../data/people'
import { cn } from '../lib/cn'

type LoginRole = 'parent' | 'student' | 'teacher' | 'staff'
type StaffRole = 'registrar' | 'cashier' | 'admin'

const DEMO_PASSWORD = 'brightpath2027'

const ROLE_OPTIONS: Array<{ id: LoginRole; label: string; icon: typeof Home }> = [
  { id: 'parent', label: 'Parent', icon: Home },
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'teacher', label: 'Teacher', icon: UserRound },
  { id: 'staff', label: 'Staff', icon: Briefcase },
]

export default function Login() {
  const navigate = useNavigate()
  const login = useDemo((s) => s.login)
  const [role, setRole] = useState<LoginRole>('parent')
  const [staffRole, setStaffRole] = useState<StaffRole>('registrar')
  const effective: Role = role === 'staff' ? staffRole : role
  const [email, setEmail] = useState(DEMO_USERS.parent.email)
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [authError, setAuthError] = useState(false)
  const [attempts, setAttempts] = useState(3)

  const pickRole = (r: LoginRole, s: StaffRole = staffRole) => {
    setRole(r)
    setEmail(DEMO_USERS[r === 'staff' ? s : r].email)
    setPassword(DEMO_PASSWORD)
    setErrors({})
    setAuthError(false)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!email.trim()) errs.email = 'Enter your email address.'
    else if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = 'Enter a valid email address, like name@email.com.'
    if (!password) errs.password = 'Enter your password.'
    setErrors(errs)
    setAuthError(false)
    if (Object.keys(errs).length) return
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      if (password !== DEMO_PASSWORD) {
        setAuthError(true)
        setAttempts((a) => Math.max(0, a - 1))
        return
      }
      login(effective)
      navigate(ROLE_HOME[effective])
    }, 900)
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-navy text-white lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -top-40 -right-40 size-[520px] rounded-full border border-white/5" aria-hidden />
        <div className="pointer-events-none absolute -right-20 -bottom-56 size-[560px] rounded-full bg-white/[0.03]" aria-hidden />
        <div className="relative flex flex-1 flex-col px-12 py-10 xl:px-16">
          <Logo light />
          <div className="my-auto max-w-md py-12">
            <p className="text-caption font-semibold tracking-wider text-[#F2B872] uppercase">School year 2027-2028</p>
            <h1 className="mt-3 text-[36px] leading-[44px] font-semibold tracking-tight">Enrollment, grades and tuition, all in one place.</h1>
            <p className="mt-4 text-body text-white/70">
              Parents follow their child’s progress and pay online. Teachers, the registrar and the cashier work from the same records.
            </p>
            <ul className="mt-10 space-y-5">
              {[
                { icon: ShieldCheck, title: 'Protected under the Data Privacy Act', body: 'Encrypted passwords and parental consent for minors (RA 10173).' },
                { icon: Lock, title: 'One login per role', body: 'Each person sees only what their role allows.' },
                { icon: DatabaseBackup, title: 'Backed up every day', body: 'Automatic encrypted backups, restorable within 4 hours.' },
              ].map((f) => (
                <li key={f.title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-white/8 text-[#F2B872]"><f.icon className="size-5" aria-hidden /></span>
                  <span>
                    <span className="block text-small font-semibold">{f.title}</span>
                    <span className="block text-small text-white/65">{f.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-caption text-white/50">Bright Path Academy · 1458 Mabini Street, Quezon City</p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col bg-white">
        <div className="flex items-center justify-between px-5 py-4 sm:px-10">
          <div className="lg:hidden"><Logo /></div>
          <Link to="/" className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-[10px] px-2 text-small font-medium text-muted hover:text-navy">
            <ArrowLeft className="size-4" aria-hidden /> Demo hub
          </Link>
        </div>

        <div className="flex flex-1 items-start justify-center px-5 pb-10 sm:items-center sm:px-10">
          <div className="w-full max-w-[440px]">
            <h2 className="text-h2 font-semibold tracking-tight text-navy sm:text-h1">Sign in</h2>
            <p className="mt-1 text-body text-muted">Choose who you are, then enter your account details.</p>

            <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
              <fieldset>
                <legend className="mb-2 text-small font-medium text-navy">I am a</legend>
                <div className="grid grid-cols-4 gap-2" role="radiogroup">
                  {ROLE_OPTIONS.map((r) => {
                    const active = role === r.id
                    return (
                      <button
                        key={r.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => pickRole(r.id)}
                        className={cn(
                          'flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-[10px] border text-small font-semibold transition-colors duration-150',
                          active ? 'border-navy bg-navy text-white shadow-card' : 'border-line bg-white text-navy hover:border-navy/40 hover:bg-surface-2',
                        )}
                      >
                        <r.icon className="size-5" aria-hidden />
                        {r.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              {role === 'staff' && (
                <Select
                  label="Staff role"
                  value={staffRole}
                  onChange={(e) => { const v = e.target.value as StaffRole; setStaffRole(v); pickRole('staff', v) }}
                  options={[
                    { value: 'registrar', label: 'Registrar' },
                    { value: 'cashier', label: 'Cashier' },
                    { value: 'admin', label: 'Administrator' },
                  ]}
                />
              )}

              {authError && (
                <Banner tone="error" icon={<XCircle className="size-5" />} title="The email or password is incorrect.">
                  {attempts > 0
                    ? `Check your details and try again. ${attempts} attempt${attempts === 1 ? '' : 's'} left before the account is locked for 15 minutes.`
                    : 'Your account is locked for 15 minutes. Contact the Registrar’s office if you need help.'}
                </Banner>
              )}

              <Input
                label="Email address"
                type="email"
                autoComplete="username"
                leading={<Mail className="size-4" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                required
              />
              <div>
                <div className="relative">
                  <Input
                    label="Password"
                    type={show ? 'text' : 'password'}
                    autoComplete="current-password"
                    leading={<Lock className="size-4" />}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={errors.password}
                    className="pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    aria-label={show ? 'Hide password' : 'Show password'}
                    className="absolute top-[28px] right-1 grid size-11 place-items-center rounded-[10px] text-muted hover:text-navy"
                  >
                    {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <Checkbox checked={remember} onChange={setRemember} label="Keep me signed in" />
                <a href="#" onClick={(e) => e.preventDefault()} className="text-small font-semibold text-amber-700 hover:underline">Forgot password?</a>
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading} disabled={attempts === 0}>
                {loading ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>

            <div className="mt-6 rounded-card border border-line bg-surface-2 p-4 text-small">
              <p className="flex items-center gap-2 font-semibold text-navy"><CheckCircle2 className="size-4 text-teal" aria-hidden /> Demo account filled in</p>
              <p className="mt-1 text-muted">
                Signing in as <span className="font-medium text-navy">{DEMO_USERS[effective].name}</span>. Password: <code className="rounded bg-white px-1.5 py-0.5 text-navy">{DEMO_PASSWORD}</code>. Change the password to see the error state.
              </p>
            </div>

            {role === 'parent' && (
              <p className="mt-6 text-center text-small text-muted">
                New to Bright Path Academy? <a href="#" onClick={(e) => e.preventDefault()} className="font-semibold text-amber-700 hover:underline">Create a parent account</a>
              </p>
            )}
            <p className="mt-8 text-center text-caption text-muted">
              By signing in you agree to the school’s <a href="#" onClick={(e) => e.preventDefault()} className="underline hover:text-navy">Data Privacy Notice</a>.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
