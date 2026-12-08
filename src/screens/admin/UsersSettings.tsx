import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, DatabaseBackup, Download, Eye, KeyRound, Lock, Minus, RotateCcw, Search, ShieldCheck, UserPlus, Users, History, UserRound } from 'lucide-react'
import { Banner, Button, Card, CardHeader, Checkbox, Chip, Input, Modal, ProgressBar, Select, Table, Tabs, toast, type Column } from '../../components'
import { PageHeader, Avatar } from '../../layouts/Brand'
import { useDemo } from '../../store/useDemo'
import { PERMISSIONS, PERMISSION_ROLES, type AuditEntry, type PermLevel, type SystemUser } from '../../data/misc'
import { useDemoState } from '../../lib/useDemoState'
import { formatDateTime } from '../../lib/format'
import { cn } from '../../lib/cn'

type Tab = 'users' | 'roles' | 'audit' | 'settings'
const ROLES = ['Administrator', 'Registrar', 'Cashier', 'Teacher', 'Parent', 'Student']

export default function UsersSettings() {
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'users'
  const users = useDemo((s) => s.users)
  const audit = useDemo((s) => s.audit)
  const [addOpen, setAddOpen] = useState(false)

  return (
    <div>
      <PageHeader
        eyebrow="Administrator"
        title="Users, roles and settings"
        subtitle="Manage who can sign in, what each role can do, and how data is protected."
        actions={<Button variant="primary" icon={<UserPlus className="size-4" />} onClick={() => setAddOpen(true)}>Add user</Button>}
      />
      <Tabs
        className="mb-6"
        value={tab}
        onChange={(t) => setParams(t === 'users' ? {} : { tab: t }, { replace: true })}
        tabs={[
          { id: 'users', label: 'Users', badge: users.length },
          { id: 'roles', label: 'Roles and permissions' },
          { id: 'audit', label: 'Audit log', badge: audit.length },
          { id: 'settings', label: 'Security and backup' },
        ]}
      />
      {tab === 'users' && <UsersTab users={users} onAdd={() => setAddOpen(true)} />}
      {tab === 'roles' && <RolesTab />}
      {tab === 'audit' && <AuditTab audit={audit} />}
      {tab === 'settings' && <SettingsTab />}
      <AddUserModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}

function UsersTab({ users, onAdd }: { users: SystemUser[]; onAdd: () => void }) {
  const { loading, error, empty, retry } = useDemoState()
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')
  const rows = empty ? [] : users.filter((u) => (!role || u.role === role) && (!q || `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase())))
  const columns: Column<SystemUser>[] = [
    {
      key: 'name', header: 'Name',
      cell: (u) => (
        <div className="flex items-center gap-3 py-1">
          <Avatar initials={u.name.split(' ').map((p) => p[0]).slice(0, 2).join('')} size="sm" tone={u.status === 'Pending invite' ? 'amber' : 'navy'} />
          <div className="min-w-0">
            <p className="font-semibold whitespace-nowrap text-navy">{u.name}</p>
            <p className="truncate text-caption text-muted">{u.email}</p>
            <p className="mt-1 md:hidden"><Chip tone="info" icon={false}>{u.role}</Chip></p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Role', hideOnMobile: true, cell: (u) => <Chip tone="info" icon={false}>{u.role}</Chip> },
    { key: 'scope', header: 'Access scope', hideOnMobile: true, cell: (u) => <span className="text-muted">{u.scope}</span> },
    { key: 'status', header: 'Status', hideOnMobile: true, cell: (u) => <Chip tone={u.status === 'Active' ? 'success' : u.status === 'Inactive' ? 'draft' : 'pending'}>{u.status}</Chip> },
    { key: 'last', header: 'Last active', hideOnMobile: true, cell: (u) => <span className="whitespace-nowrap text-muted">{u.lastActive ? formatDateTime(u.lastActive) : 'Not yet signed in'}</span> },
  ]
  return (
    <Card padded={false}>
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
        <label className="relative sm:w-72">
          <span className="sr-only">Search users</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search name or email"
            className="h-11 w-full rounded-[10px] border border-line bg-white pr-3 pl-9 text-small text-navy placeholder:text-muted focus:border-navy focus:ring-4 focus:ring-navy/10 focus:outline-none" />
        </label>
        <Select aria-label="Filter by role" wrapClassName="sm:w-48" placeholder="All roles" options={ROLES} value={role} onChange={(e) => setRole(e.target.value)} />
        <p className="text-small text-muted sm:ml-auto">Showing 13 staff and sample accounts · 3,000+ parent accounts not listed</p>
      </div>
      <Table caption="Users" columns={columns} rows={rows} rowKey={(u) => u.id} loading={loading} error={error} onRetry={retry}
        rowClassName={(u) => (u.status === 'Pending invite' ? 'bg-amber-50/40' : undefined)}
        empty={{ icon: <Users className="size-6" />, title: 'No users found', body: 'Try another name or role.', action: <Button variant="primary" onClick={onAdd}>Add user</Button> }} />
    </Card>
  )
}

function AddUserModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addUser = useDemo((s) => s.addUser)
  const [f, setF] = useState({ name: '', email: '', role: '', scope: '' })
  const [invite, setInvite] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof f, v: string) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })) }

  const save = () => {
    const e: Record<string, string> = {}
    if (f.name.trim().split(' ').length < 2) e.name = 'Enter the first and last name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email address.'
    else if (!f.email.endsWith('@brightpath.example') && f.role !== 'Parent') e.email = 'Staff accounts must use a @brightpath.example address.'
    if (!f.role) e.role = 'Choose a role.'
    setErrors(e)
    if (Object.values(e).some(Boolean)) return
    setBusy(true)
    setTimeout(() => {
      addUser({ name: f.name.trim(), email: f.email.trim(), role: f.role, scope: f.scope || (f.role === 'Teacher' ? 'No classes assigned yet' : 'Whole school') })
      setBusy(false)
      toast.success(`${f.name.trim()} added`, invite ? `An invitation was emailed to ${f.email}.` : 'The account is ready.')
      setF({ name: '', email: '', role: '', scope: '' })
      onClose()
    }, 700)
  }

  return (
    <Modal open={open} onClose={onClose} title="Add user" description="New users get an email to set their own password. Passwords are stored encrypted."
      footer={<><Button onClick={onClose}>Back</Button><Button variant="primary" icon={<UserPlus className="size-4" />} loading={busy} onClick={save}>Add user</Button></>}>
      <div className="grid gap-4">
        <Input label="Full name" required value={f.name} onChange={(e) => set('name', e.target.value)} error={errors.name} placeholder="e.g. Josefina Ramos" />
        <Input label="Email address" type="email" required value={f.email} onChange={(e) => set('email', e.target.value)} error={errors.email} placeholder="name@brightpath.example" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Role" required placeholder="Choose a role" options={ROLES} value={f.role} onChange={(e) => set('role', e.target.value)} error={errors.role} />
          <Select label="Access scope" placeholder="Default for role" value={f.scope} onChange={(e) => set('scope', e.target.value)}
            options={f.role === 'Teacher' ? ['Mathematics 8 · Grade 8 – Luna', 'Science 7 · Grade 7 – Jacinto', 'English 10 · Grade 10 – Rizal'] : ['Whole school', 'Elementary (K–6)', 'Junior high (7–10)', 'Senior high (11–12)']} />
        </div>
        <Checkbox checked={invite} onChange={setInvite} label="Send an email invitation now" />
      </div>
    </Modal>
  )
}

const permIcon: Record<PermLevel, { icon: typeof Check; label: string; cls: string }> = {
  full: { icon: Check, label: 'Full access', cls: 'bg-teal-50 text-teal-700' },
  view: { icon: Eye, label: 'View only', cls: 'bg-surface text-navy' },
  own: { icon: UserRound, label: 'Own records', cls: 'bg-amber-50 text-amber-700' },
  none: { icon: Minus, label: 'No access', cls: 'text-muted' },
}

function RolesTab() {
  return (
    <Card padded={false}>
      <div className="flex flex-col gap-3 p-6 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-h3 font-semibold text-navy">Permissions by role</h2>
          <p className="text-small text-muted">Each person signs in with one role. Changes to grades and payments are always logged.</p>
        </div>
        <ul className="flex flex-wrap gap-3 text-caption text-navy">
          {(Object.keys(permIcon) as PermLevel[]).map((k) => {
            const P = permIcon[k]
            return <li key={k} className="flex items-center gap-1.5"><span className={cn('grid size-6 place-items-center rounded-md', P.cls)}><P.icon className="size-3.5" aria-hidden /></span>{P.label}</li>
          })}
        </ul>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-small">
          <caption className="sr-only">Permissions matrix</caption>
          <thead>
            <tr className="border-y border-line bg-surface-2 text-caption font-semibold tracking-wide text-muted uppercase">
              <th scope="col" className="h-11 px-6 text-left">Area</th>
              {PERMISSION_ROLES.map((r) => <th key={r} scope="col" className="px-2 text-center">{r}</th>)}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((row) => (
              <tr key={row.area} className="h-12 border-b border-line/70 last:border-0">
                <th scope="row" className="px-6 text-left font-medium text-navy">{row.area}</th>
                {row.perms.map((p, i) => {
                  const P = permIcon[p]
                  return (
                    <td key={i} className="px-2 text-center">
                      <span className={cn('inline-flex min-h-7 items-center gap-1 rounded-md px-2 text-caption font-medium', P.cls)}>
                        <P.icon className="size-3.5" aria-hidden />
                        <span className={p === 'none' ? 'sr-only' : ''}>{p === 'full' ? 'Full' : p === 'view' ? 'View' : p === 'own' ? 'Own' : 'No access'}</span>
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-line p-4">
        <Banner tone="info" icon={<Lock className="size-5" />}>Teachers can edit grades only for their own classes and only until the grading deadline. Parents and students see report cards only after the Registrar releases them.</Banner>
      </div>
    </Card>
  )
}

function AuditTab({ audit }: { audit: AuditEntry[] }) {
  const { loading, error, empty, retry } = useDemoState()
  const [type, setType] = useState('')
  const match = (a: AuditEntry) =>
    !type || (type === 'grades' ? /grade|report card/i.test(a.action) : type === 'payments' ? /payment|reminder/i.test(a.action) : type === 'enrollment' ? /application|changes/i.test(a.action) : /user|role|backup/i.test(a.action))
  const rows = empty ? [] : audit.filter(match)
  const columns: Column<AuditEntry>[] = [
    { key: 'at', header: 'When', cell: (a) => <span className="whitespace-nowrap text-muted">{formatDateTime(a.at)}</span> },
    { key: 'user', header: 'User', cell: (a) => <div><p className="font-medium whitespace-nowrap text-navy">{a.user}</p><p className="text-caption text-muted">{a.role}</p></div> },
    { key: 'action', header: 'Action', cell: (a) => <span className="font-medium whitespace-nowrap text-navy">{a.action}</span> },
    { key: 'target', header: 'Record', hideOnMobile: true, cell: (a) => <div><p className="text-navy">{a.target}</p>{a.detail && <p className="text-caption text-muted">{a.detail}</p>}</div> },
  ]
  return (
    <Card padded={false}>
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-h3 font-semibold text-navy">Audit log</h2>
          <p className="text-small text-muted">Every change to grades, payments, applications and users. Entries cannot be edited or deleted.</p>
        </div>
        <div className="flex gap-2">
          <Select aria-label="Filter by type" wrapClassName="w-48" placeholder="All activity" value={type} onChange={(e) => setType(e.target.value)}
            options={[{ value: 'grades', label: 'Grades' }, { value: 'payments', label: 'Payments' }, { value: 'enrollment', label: 'Enrollment' }, { value: 'system', label: 'Users and system' }]} />
          <Button icon={<Download className="size-4" />} onClick={() => toast.success('Audit log exported', 'AuditLog_2028-01-19.xlsx')}>Export</Button>
        </div>
      </div>
      <Table caption="Audit log" columns={columns} rows={rows} rowKey={(a) => a.id} loading={loading} error={error} onRetry={retry}
        empty={{ icon: <History className="size-6" />, title: 'No activity of this type', body: 'Try another filter.' }} />
    </Card>
  )
}

function Switch({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-small font-medium text-navy">{label}</p>
        {desc && <p className="text-caption text-muted">{desc}</p>}
      </div>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className={cn('relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150', checked ? 'bg-teal' : 'bg-line')}>
        <span className={cn('inline-block size-5 rounded-full bg-white shadow transition-transform duration-150', checked ? 'translate-x-6' : 'translate-x-1')} />
        <span className="sr-only">{checked ? 'On' : 'Off'}</span>
      </button>
    </div>
  )
}

function SettingsTab() {
  const [backingUp, setBackingUp] = useState<number | null>(null)
  const [lastBackup, setLastBackup] = useState('Today, 2:00 AM')
  const [twoFa, setTwoFa] = useState(true)
  const [lockout, setLockout] = useState(true)
  const [sms, setSms] = useState(true)

  const backupNow = () => {
    setBackingUp(0)
    let p = 0
    const t = setInterval(() => {
      p += 12
      setBackingUp(Math.min(100, p))
      if (p >= 100) {
        clearInterval(t)
        setTimeout(() => { setBackingUp(null); setLastBackup('Today, just now'); toast.success('Backup completed', 'Encrypted backup of all records saved (2.3 GB).') }, 300)
      }
    }, 160)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader title="Backup" subtitle="Automatic encrypted backup every day at 2:00 AM" action={<Chip tone="success">Healthy</Chip>} />
        <dl className="grid grid-cols-2 gap-4 rounded-[10px] bg-surface-2 p-4 text-small">
          <div><dt className="text-caption text-muted">Last backup</dt><dd className="font-semibold text-navy">{lastBackup}</dd></div>
          <div><dt className="text-caption text-muted">Next backup</dt><dd className="font-semibold text-navy">Tomorrow, 2:00 AM</dd></div>
          <div><dt className="text-caption text-muted">Size</dt><dd className="font-semibold text-navy">2.3 GB · encrypted</dd></div>
          <div><dt className="text-caption text-muted">Kept for</dt><dd className="font-semibold text-navy">30 daily, 12 monthly</dd></div>
        </dl>
        {backingUp !== null && <ProgressBar className="mt-4" value={backingUp} tone="teal" label="Backing up…" showValue={`${backingUp}%`} />}
        <p className="mt-4 text-small text-muted">Records can be restored from any backup within 4 hours (RFP P-04). Restores need a second administrator to approve.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button icon={<DatabaseBackup className="size-4" />} loading={backingUp !== null} onClick={backupNow}>Back up now</Button>
          <Button variant="ghost" icon={<RotateCcw className="size-4" />} onClick={() => toast.info('Restore needs approval', 'A second administrator must approve a restore. A request was sent.')}>Request a restore</Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Sign-in security" subtitle="Applies to all staff accounts" action={<KeyRound className="size-5 text-muted" aria-hidden />} />
        <div className="divide-y divide-line">
          <Switch checked={twoFa} onChange={setTwoFa} label="Two-step verification for staff" desc="A one-time code by SMS when signing in on a new device" />
          <Switch checked={lockout} onChange={setLockout} label="Lock account after 3 failed attempts" desc="Locked for 15 minutes" />
          <div className="flex items-center justify-between gap-4 py-3">
            <div><p className="text-small font-medium text-navy">Sign out after inactivity</p><p className="text-caption text-muted">For shared office computers</p></div>
            <Select aria-label="Inactivity timeout" wrapClassName="w-36" defaultValue="30" options={[{ value: '15', label: '15 minutes' }, { value: '30', label: '30 minutes' }, { value: '60', label: '1 hour' }]} />
          </div>
        </div>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader title="Data privacy (RA 10173)" subtitle="How the system protects learners’ personal information" action={<ShieldCheck className="size-5 text-teal" aria-hidden />} />
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { t: 'Parental consent on file', v: '1,126 of 1,126', s: 'Collected during online enrollment' },
            { t: 'Passwords', v: 'Encrypted', s: 'Never stored or shown in plain text' },
            { t: 'Data Protection Officer', v: 'dpo@brightpath.example', s: 'Handles access and correction requests' },
          ].map((x) => (
            <div key={x.t} className="rounded-[10px] border border-line p-4">
              <p className="text-caption text-muted">{x.t}</p>
              <p className="mt-0.5 font-semibold break-words text-navy">{x.v}</p>
              <p className="mt-1 text-caption text-muted">{x.s}</p>
            </div>
          ))}
        </div>
        <div className="mt-2 divide-y divide-line">
          <Switch checked={sms} onChange={setSms} label="Send SMS and email notices" desc="Enrollment confirmation, report card release and payment due dates (F-12)" />
        </div>
      </Card>
    </div>
  )
}
