import { Link, useNavigate } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarClock, ChevronRight, Clock, FileDown, GraduationCap, Megaphone, Minus, Receipt, UserPlus, Wallet, CalendarCheck2 } from 'lucide-react'
import { Button, Card, CardHeader, Chip, StatTile, Banner, toast } from '../../components'
import { ChildSwitcher } from './ChildSwitcher'
import { useDemo } from '../../store/useDemo'
import { useChildBilling, useChildGrades, useSelectedChild, daysBetween } from '../../lib/useChildData'
import { ANNOUNCEMENTS, CLASS_SCHEDULE } from '../../data/misc'
import { ATTENDANCE } from '../../data/grades'
import { FEES } from '../../data/billing'
import { QUARTERS, SCHOOL } from '../../data/school'
import { formatDate, formatPeso, formatPesoWhole } from '../../lib/format'
import { Avatar } from '../../layouts/Brand'
import { descriptor } from '../../lib/grading'
import type { Application } from '../../data/applications'

function AppChip({ app }: { app: Application }) {
  if (app.status === 'Approved') return <Chip tone="success">Approved</Chip>
  if (app.status === 'Changes requested') return <Chip tone="danger">Changes requested</Chip>
  if (app.status === 'Rejected') return <Chip tone="danger">Rejected</Chip>
  return <Chip tone="pending">Application pending</Chip>
}

export default function ParentDashboard() {
  const navigate = useNavigate()
  const user = useDemo((s) => s.user)
  const isStudent = user?.role === 'student'
  const child = useSelectedChild()
  const { rows, average, latestQuarter } = useChildGrades(child.id)
  const { balance, nextDue } = useChildBilling(child.id)
  const applications = useDemo((s) => s.applications)
  const myApps = applications.filter((a) => a.guardianName === 'Elena Santos')

  const latestAvg = latestQuarter ? average(latestQuarter) : undefined
  const prevQ = latestQuarter ? QUARTERS[QUARTERS.findIndex((q) => q.id === latestQuarter) - 1]?.id : undefined
  const prevAvg = prevQ ? average(prevQ) : undefined
  const q3Pending = latestQuarter !== 'Q3'
  const attendance = ATTENDANCE[child.id]
  const present = attendance.reduce((s, m) => s + m.present, 0)
  const schoolDays = attendance.reduce((s, m) => s + m.school, 0)
  const daysToDue = nextDue ? daysBetween(SCHOOL.today, nextDue.due) : 0
  const firstName = user?.name.split(' ')[0] ?? 'Elena'

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-small text-muted">Wednesday, January 19, 2028</p>
          <h1 className="mt-0.5 text-h2 font-semibold tracking-tight text-navy md:text-h1">Good morning, {firstName}</h1>
        </div>
        {!isStudent && (
          <div className="flex flex-wrap items-center gap-2">
            <ChildSwitcher />
            {myApps.filter((a) => a.status !== 'Approved').map((a) => (
              <Link
                key={a.id}
                to="/parent/enroll?view=status"
                className="flex min-h-14 shrink-0 items-center gap-3 rounded-card border border-dashed border-amber/50 bg-amber-50/60 py-2 pr-4 pl-2 transition-colors duration-150 hover:bg-amber-50"
              >
                <Avatar initials={`${a.firstName[0]}${a.lastName[0]}`} tone="amber" />
                <span className="leading-tight">
                  <span className="block text-small font-semibold text-navy">{a.studentName}</span>
                  <span className="mt-0.5 block"><AppChip app={a} /></span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {myApps.length > 0 && !isStudent && (
        <Card padded={false} className="overflow-hidden">
          {myApps.map((a) => (
            <div key={a.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:gap-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-amber-50 text-amber"><UserPlus className="size-5" aria-hidden /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-body font-semibold text-navy">Enrollment application · {a.studentName}</p>
                  <AppChip app={a} />
                </div>
                <p className="mt-0.5 text-small text-muted">
                  {a.gradeApplied} · SY {SCHOOL.schoolYear} · Reference <span className="font-medium whitespace-nowrap text-navy">{a.ref}</span>
                  {a.status === 'Approved' && a.assignedSection ? ` · Assigned to ${a.assignedSection}` : ' · The Registrar usually reviews applications within 2 school days.'}
                </p>
              </div>
              <Button size="sm" variant="ghost" iconRight={<ChevronRight className="size-4" />} onClick={() => navigate('/parent/enroll?view=status')}>View details</Button>
            </div>
          ))}
        </Card>
      )}

      <section aria-label="Summary" className="grid gap-4 md:grid-cols-3">
        <StatTile
          label={latestQuarter ? `General average · ${QUARTERS.find((q) => q.id === latestQuarter)?.label}` : 'General average'}
          value={latestAvg !== undefined ? latestAvg.toFixed(2) : '—'}
          icon={<GraduationCap className="size-5" />}
          tone="teal"
          trend={latestAvg !== undefined && prevAvg !== undefined ? { dir: latestAvg >= prevAvg ? 'up' : 'down', text: `${latestAvg >= prevAvg ? '+' : ''}${(latestAvg - prevAvg).toFixed(2)} from ${prevQ}` } : undefined}
          sub={latestAvg !== undefined ? descriptor(Math.round(latestAvg)) : undefined}
        />
        {isStudent ? (
          <StatTile label="Attendance this school year" value={`${((present / schoolDays) * 100).toFixed(1)}%`} icon={<CalendarCheck2 className="size-5" />} sub={`${present} of ${schoolDays} school days`} />
        ) : (
          <StatTile
            label="Outstanding balance"
            value={formatPesoWhole(balance)}
            icon={<Wallet className="size-5" />}
            tone="amber"
            sub={balance > 0 ? `of ${formatPesoWhole(FEES[child.id].reduce((t, f) => t + f.amount, 0))} for SY ${SCHOOL.schoolYear}` : 'Fully paid. Thank you!'}
            footer={balance > 0 && (
              <Button variant="primary" size="md" fullWidth icon={<Wallet className="size-4" />} onClick={() => navigate('/parent/billing/pay')}>
                Pay now
              </Button>
            )}
          />
        )}
        {isStudent ? (
          <StatTile label="Next class" value="Mathematics" icon={<Clock className="size-5" />} sub="7:30 AM · Rm 204 · Mr. Ramon Cruz" />
        ) : (
          <StatTile
            label="Next due date"
            value={nextDue ? formatDate(nextDue.due) : 'None'}
            icon={<CalendarClock className="size-5" />}
            sub={nextDue ? `${formatPeso(nextDue.amount)} · in ${daysToDue} days` : 'No upcoming installments'}
            footer={nextDue && <Chip tone="pending">Due soon</Chip>}
          />
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Card>
            <CardHeader
              title="Recent grades"
              subtitle={latestQuarter ? `${QUARTERS.find((q) => q.id === latestQuarter)?.label} · ${child.fullName}, ${child.grade} – ${child.section}` : undefined}
              action={<Button size="sm" variant="ghost" iconRight={<ArrowRight className="size-4" />} onClick={() => navigate('/parent/grades')}>Report card</Button>}
            />
            {q3Pending && (
              <Banner tone="info" icon={<Clock className="size-5" />} className="mb-4" title="3rd Quarter grades are being finalized">
                Teachers submit grades by January 21. The report card appears here after the Registrar approves it.
              </Banner>
            )}
            {!q3Pending && (
              <Banner tone="success" icon={<GraduationCap className="size-5" />} className="mb-4" title="New: 3rd Quarter report card released">
                The report card is ready to view and download.
              </Banner>
            )}
            <ul className="divide-y divide-line/70">
              {rows.slice(0, 8).map((r) => {
                const cur = latestQuarter ? r.q[latestQuarter] : undefined
                const prev = prevQ ? r.q[prevQ] : undefined
                const diff = cur !== undefined && prev !== undefined ? cur - prev : 0
                return (
                  <li key={r.subject} className="flex min-h-12 items-center gap-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-small font-medium text-navy">{r.subject}</p>
                      <p className="truncate text-caption text-muted">{r.teacher}</p>
                    </div>
                    <span className={`inline-flex w-14 items-center justify-end gap-0.5 text-caption font-semibold ${diff > 0 ? 'text-teal' : diff < 0 ? 'text-error' : 'text-muted'}`}>
                      {diff > 0 ? <ArrowUpRight className="size-3.5" aria-hidden /> : diff < 0 ? <ArrowDownRight className="size-3.5" aria-hidden /> : <Minus className="size-3.5" aria-hidden />}
                      {diff !== 0 ? Math.abs(diff) : ''}
                      <span className="sr-only">{diff > 0 ? 'up' : diff < 0 ? 'down' : 'no change'} from {prevQ}</span>
                    </span>
                    <span className="tabular w-10 text-right text-body font-semibold text-navy">{cur ?? '—'}</span>
                  </li>
                )
              })}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Today’s classes" subtitle="Wednesday · first four periods" />
            <ul className="grid gap-3 sm:grid-cols-2">
              {CLASS_SCHEDULE[child.id].map((c) => (
                <li key={c.time} className="flex items-center gap-3 rounded-[10px] border border-line p-3">
                  <span className="tabular w-[92px] shrink-0 text-caption font-semibold text-muted">{c.time}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-small font-semibold text-navy">{c.subject}</span>
                    <span className="block truncate text-caption text-muted">{c.teacher} · {c.room}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title="Quick actions" />
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'View report card', icon: GraduationCap, to: '/parent/grades', show: true },
                { label: 'Statement of account', icon: Receipt, to: '/parent/billing', show: !isStudent },
                { label: 'Enroll a student', icon: UserPlus, to: '/parent/enroll', show: !isStudent },
                { label: 'Download SOA (PDF)', icon: FileDown, to: '', show: !isStudent },
              ]
                .filter((a) => a.show)
                .map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => (a.to ? navigate(a.to) : toast.success('Statement downloaded', `SOA_${child.lastName}_${child.firstName}_SY2027-2028.pdf`))}
                    className="flex min-h-[88px] flex-col items-start justify-between gap-2 rounded-[10px] border border-line bg-surface-2 p-3 text-left text-small font-semibold text-navy transition-colors duration-150 hover:border-navy/30 hover:bg-surface"
                  >
                    <span className="grid size-9 place-items-center rounded-[8px] bg-white text-navy shadow-card"><a.icon className="size-4" aria-hidden /></span>
                    {a.label}
                  </button>
                ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Announcements" action={<Megaphone className="size-5 text-muted" aria-hidden />} />
            <ul className="space-y-4">
              {ANNOUNCEMENTS.map((a) => (
                <li key={a.id} className="border-l-2 border-line pl-3">
                  <div className="flex items-center gap-2 text-caption text-muted">
                    <span className="font-semibold text-navy">{a.tag}</span>·<time dateTime={a.date}>{formatDate(a.date, { month: 'short', day: 'numeric' })}</time>
                  </div>
                  <p className="mt-0.5 text-small font-semibold text-navy">{a.title}</p>
                  <p className="mt-0.5 text-small text-muted">{a.body}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
