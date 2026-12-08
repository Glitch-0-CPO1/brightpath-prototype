import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, LabelList } from 'recharts'
import { AlertTriangle, ArrowRight, ClipboardList, DatabaseBackup, FileSpreadsheet, FileText, Table2, Users, Wallet, BarChart3, CheckCircle2 } from 'lucide-react'
import { Button, Card, CardHeader, Chip, ProgressBar, Select, StatTile, toast } from '../../components'
import { PageHeader } from '../../layouts/Brand'
import { useDemo, pendingCount } from '../../store/useDemo'
import { COLLECTIONS, ENROLLMENT_BY_LEVEL } from '../../data/misc'
import { UNPAID_TOTAL_COUNT } from '../../data/billing'
import { SEED_APPLICATIONS } from '../../data/applications'
import { ENROLLED_TOTAL, SCHOOL } from '../../data/school'
import { formatDateTime } from '../../lib/format'
import { cn } from '../../lib/cn'

/** Chart colors validated with the dataviz palette checker (light surface). */
const C = { collected: '#0F8A72', billed: '#B45F06', bar: '#2A4A6E', grid: '#E3EAF1', axis: '#5A6B7B' }

const REPORTS = [
  { name: 'Enrollment summary', desc: 'Learners per grade level and section', icon: Users },
  { name: 'Class lists', desc: '32 sections with advisers', icon: ClipboardList },
  { name: 'Grade sheets', desc: 'Per subject and quarter', icon: FileText },
  { name: 'Collection report', desc: 'Payments by day, method and cashier', icon: Wallet },
  { name: 'Unpaid accounts', desc: `${UNPAID_TOTAL_COUNT} accounts with overdue installments`, icon: AlertTriangle },
]

function ChartTooltip({ active, payload, label, unit }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string; payload: Record<string, number> }>; label?: string; unit: 'students' | 'peso' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-[10px] border border-line bg-white px-3 py-2 text-small shadow-pop">
      <p className="mb-1 font-semibold text-navy">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 text-navy">
          <span className="size-2.5 rounded-full" style={{ background: p.color }} aria-hidden />
          <span className="text-muted">{p.name}</span>
          <span className="tabular ml-auto pl-3 font-semibold">{unit === 'peso' ? `₱${p.value.toFixed(1)}M` : p.value}</span>
        </p>
      ))}
      {unit === 'students' && <p className="mt-0.5 text-caption text-muted">Capacity {payload[0].payload.capacity}</p>}
    </div>
  )
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const applications = useDemo((s) => s.applications)
  const audit = useDemo((s) => s.audit)
  const [period, setPeriod] = useState('month')
  const [asTable, setAsTable] = useState<{ enroll: boolean; coll: boolean }>({ enroll: false, coll: false })
  const pending = pendingCount(applications)
  const seedApproved = new Set(SEED_APPLICATIONS.filter((a) => a.status === 'Approved').map((a) => a.id))
  const approvedNew = applications.filter((a) => a.status === 'Approved' && !seedApproved.has(a.id)).length
  const enrolled = ENROLLED_TOTAL + approvedNew

  const exportAs = (fmt: 'PDF' | 'Excel', name = 'School overview') =>
    toast.success(`${name} exported`, `${name.replace(/\s/g, '_')}_2028-01-19.${fmt === 'PDF' ? 'pdf' : 'xlsx'}`)

  return (
    <div>
      <PageHeader
        eyebrow={`Administrator · SY ${SCHOOL.schoolYear}`}
        title="School overview"
        subtitle="Enrollment, collections, overdue accounts and pending approvals on one screen."
        actions={
          <>
            <Button icon={<FileSpreadsheet className="size-4" />} onClick={() => exportAs('Excel')}>Export Excel</Button>
            <Button variant="primary" icon={<FileText className="size-4" />} onClick={() => exportAs('PDF')}>Export PDF</Button>
          </>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <Select label="School year" wrapClassName="sm:w-48" value="2027" onChange={() => {}} options={[{ value: '2027', label: 'SY 2027-2028' }]} />
        <Select label="Period" wrapClassName="sm:w-56" value={period} onChange={(e) => setPeriod(e.target.value)}
          options={[{ value: 'month', label: 'This month (January)' }, { value: 'q3', label: '3rd Quarter' }, { value: 'year', label: 'Whole school year' }]} />
        <p className="text-small text-muted sm:ml-auto sm:pb-3">Updated today at 11:00 AM</p>
      </div>

      <section aria-label="Key figures" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button type="button" onClick={() => navigate('/registrar/enrollments')} className="text-left">
          <StatTile className="h-full transition-shadow duration-200 hover:shadow-pop" label="Enrolled students" value={<>{enrolled.toLocaleString()} <span className="text-h3 font-medium text-muted">of {SCHOOL.totalCapacity.toLocaleString()}</span></>}
            icon={<Users className="size-5" />} footer={<ProgressBar value={enrolled} max={SCHOOL.totalCapacity} tone="navy" size="sm" label={`${Math.round((enrolled / SCHOOL.totalCapacity) * 100)}% of capacity`} showValue={`${SCHOOL.totalCapacity - enrolled} seats left`} />} />
        </button>
        <button type="button" onClick={() => navigate('/cashier')} className="text-left">
          <StatTile className="h-full transition-shadow duration-200 hover:shadow-pop" label={period === 'month' ? 'Collected this month' : period === 'q3' ? 'Collected in Q3' : 'Collected this year'}
            value={period === 'month' ? '₱2.4M' : period === 'q3' ? '₱13.1M' : '₱51.7M'} icon={<Wallet className="size-5" />} tone="teal"
            trend={period === 'month' ? { dir: 'up', text: '+8% vs Jan 1–19 last year' } : undefined} sub={period === 'month' ? 'Jan 1–19' : undefined} />
        </button>
        <button type="button" onClick={() => navigate('/cashier')} className="text-left">
          <StatTile className="h-full transition-shadow duration-200 hover:shadow-pop" label="Overdue accounts" value={UNPAID_TOTAL_COUNT} icon={<AlertTriangle className="size-5" />} tone="error"
            sub="₱512,400 overdue in total" footer={<Chip tone="danger">7% of families</Chip>} />
        </button>
        <button type="button" onClick={() => navigate('/registrar/enrollments')} className="text-left">
          <StatTile className="h-full transition-shadow duration-200 hover:shadow-pop" label="Pending approvals" value={pending} icon={<ClipboardList className="size-5" />} tone="amber"
            sub="Enrollment applications" footer={<Chip tone="pending">Oldest: 15 days</Chip>} />
        </button>
      </section>

      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader
            title="Enrollment by grade level"
            subtitle={`${enrolled.toLocaleString()} learners · hover a bar for capacity`}
            action={<Button size="sm" variant="ghost" icon={asTable.enroll ? <BarChart3 className="size-4" /> : <Table2 className="size-4" />} onClick={() => setAsTable((t) => ({ ...t, enroll: !t.enroll }))}>{asTable.enroll ? 'Chart' : 'Table'}</Button>}
          />
          {asTable.enroll ? (
            <DataTable head={['Grade', 'Enrolled', 'Capacity', 'Fill']} rows={ENROLLMENT_BY_LEVEL.map((r) => [r.level, r.enrolled, r.capacity, `${Math.round((r.enrolled / r.capacity) * 100)}%`])} />
          ) : (
            <div className="h-72" role="img" aria-label="Bar chart of enrolled learners per grade level, from Kinder to Grade 12. Grades 7 to 12 have about 105 to 111 learners each; Kinder to Grade 6 have 55 to 74.">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ENROLLMENT_BY_LEVEL} margin={{ top: 20, right: 4, left: -16, bottom: 0 }} barCategoryGap={6}>
                  <CartesianGrid vertical={false} stroke={C.grid} />
                  <XAxis dataKey="level" tickLine={false} axisLine={{ stroke: C.grid }} tick={{ fill: C.axis, fontSize: 12 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: C.axis, fontSize: 12 }} />
                  <Tooltip cursor={{ fill: '#EAF0F6' }} content={<ChartTooltip unit="students" />} />
                  <Bar dataKey="enrolled" name="Enrolled" fill={C.bar} radius={[4, 4, 0, 0]} maxBarSize={36}>
                    <LabelList dataKey="enrolled" position="top" fill={C.axis} fontSize={11} formatter={(v: unknown) => (Number(v) >= 110 ? String(v) : '')} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="min-w-0">
          <CardHeader
            title="Collections by month"
            subtitle="Millions of pesos · January is month-to-date"
            action={<Button size="sm" variant="ghost" icon={asTable.coll ? <BarChart3 className="size-4" /> : <Table2 className="size-4" />} onClick={() => setAsTable((t) => ({ ...t, coll: !t.coll }))}>{asTable.coll ? 'Chart' : 'Table'}</Button>}
          />
          {asTable.coll ? (
            <DataTable head={['Month', 'Collected', 'Billed', 'Rate']} rows={COLLECTIONS.map((r) => [r.month, `₱${r.collected.toFixed(1)}M`, `₱${r.billed.toFixed(1)}M`, `${Math.round((r.collected / r.billed) * 100)}%`])} />
          ) : (
            <>
              <div className="mb-2 flex flex-wrap gap-4 text-small text-navy" aria-hidden>
                <span className="flex items-center gap-2"><span className="h-0.5 w-5 rounded" style={{ background: C.collected }} />Collected</span>
                <span className="flex items-center gap-2"><span className="h-0 w-5 border-t-2 border-dashed" style={{ borderColor: C.billed }} />Billed</span>
              </div>
              <div className="h-64" role="img" aria-label="Line chart of collections versus billed amounts per month. Collections run about 5.2 to 5.6 million pesos per month against 6 million billed; May shows 11.2 million from down payments; January to date is 2.4 million.">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={COLLECTIONS} margin={{ top: 12, right: 76, left: -16, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke={C.grid} />
                    <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: C.grid }} tick={{ fill: C.axis, fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: C.axis, fontSize: 12 }} tickFormatter={(v) => `₱${v}M`} width={56} />
                    <Tooltip content={<ChartTooltip unit="peso" />} cursor={{ stroke: C.axis, strokeDasharray: '3 3' }} />
                    <Line type="linear" dataKey="billed" name="Billed" stroke={C.billed} strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}>
                      <LabelList dataKey="billed" content={(p) => (p.index === COLLECTIONS.length - 1 ? <text x={Number(p.x) + 8} y={Number(p.y) + 4} fill={C.axis} fontSize={12}>Billed</text> : null)} />
                    </Line>
                    <Line type="linear" dataKey="collected" name="Collected" stroke={C.collected} strokeWidth={2} dot={{ r: 4, fill: C.collected, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}>
                      <LabelList dataKey="collected" content={(p) => (p.index === COLLECTIONS.length - 1 ? <text x={Number(p.x) + 8} y={Number(p.y) + 4} fill={C.axis} fontSize={12}>Collected</text> : null)} />
                    </Line>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card padded={false} className="min-w-0 self-start xl:col-span-2">
          <div className="p-6 pb-3">
            <h2 className="text-h3 font-semibold text-navy">Reports</h2>
            <p className="text-small text-muted">Download any report as PDF or Excel</p>
          </div>
          <ul className="divide-y divide-line/70 border-t border-line">
            {REPORTS.map((r) => (
              <li key={r.name} className="flex flex-col gap-3 px-6 py-3 sm:flex-row sm:items-center">
                <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-surface text-navy"><r.icon className="size-5" aria-hidden /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-small font-semibold text-navy">{r.name}</span>
                  <span className="block text-caption text-muted">{r.desc}</span>
                </span>
                <span className="flex gap-2">
                  <Button size="sm" icon={<FileText className="size-4" />} onClick={() => exportAs('PDF', r.name)}>PDF</Button>
                  <Button size="sm" icon={<FileSpreadsheet className="size-4" />} onClick={() => exportAs('Excel', r.name)}>Excel</Button>
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title="System status" />
            <ul className="space-y-3 text-small">
              <li className="flex items-center gap-3"><DatabaseBackup className="size-5 text-teal" aria-hidden /><span className="flex-1 text-navy">Daily backup</span><Chip tone="success">2:00 AM today</Chip></li>
              <li className="flex items-center gap-3"><CheckCircle2 className="size-5 text-teal" aria-hidden /><span className="flex-1 text-navy">Uptime this month</span><span className="tabular font-semibold text-navy">99.97%</span></li>
              <li className="flex items-center gap-3"><CheckCircle2 className="size-5 text-teal" aria-hidden /><span className="flex-1 text-navy">Average page load</span><span className="tabular font-semibold text-navy">1.2 s</span></li>
            </ul>
          </Card>
          <Card>
            <CardHeader title="Recent activity" action={<Button size="sm" variant="ghost" iconRight={<ArrowRight className="size-4" />} onClick={() => navigate('/admin/users?tab=audit')}>Audit log</Button>} />
            <ul className="space-y-3">
              {audit.slice(0, 5).map((a) => (
                <li key={a.id} className="text-small">
                  <p className="text-navy"><span className="font-semibold">{a.user}</span> · {a.action.toLowerCase()}</p>
                  <p className="truncate text-caption text-muted">{a.target} · {formatDateTime(a.at)}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}

function DataTable({ head, rows }: { head: string[]; rows: Array<Array<string | number>> }) {
  return (
    <div className="max-h-72 overflow-y-auto">
      <table className="w-full text-small">
        <thead className="sticky top-0 bg-white">
          <tr className="border-b border-line text-caption text-muted">{head.map((h, i) => <th key={h} className={cn('py-2 font-semibold', i === 0 ? 'text-left' : 'text-right')}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={String(r[0])} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('tabular py-2', i === 0 ? 'text-left font-medium text-navy' : 'text-right text-navy')}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
