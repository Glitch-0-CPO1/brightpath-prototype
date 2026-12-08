import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, CalendarCheck2, CheckCircle2, Circle, FileDown, Lock, Minus, BellRing, Hourglass } from 'lucide-react'
import { Banner, Button, Card, CardHeader, Chip, EmptyState, Tabs, toast } from '../../components'
import { PageHeader } from '../../layouts/Brand'
import { ChildSwitcher } from './ChildSwitcher'
import { useChildGrades, useSelectedChild } from '../../lib/useChildData'
import { useDemo } from '../../store/useDemo'
import { ATTENDANCE } from '../../data/grades'
import { QUARTERS, SCHOOL, type Quarter } from '../../data/school'
import { descriptor } from '../../lib/grading'
import { formatDateTime } from '../../lib/format'
import { cn } from '../../lib/cn'

type TabId = Quarter | 'year'

export default function Grades() {
  const child = useSelectedChild()
  const { rows, average, released } = useChildGrades(child.id)
  const sheetStatus = useDemo((s) => s.mathSheetStatus)
  const releasedAt = useDemo((s) => s.q3ReleasedAt)
  const defaultTab: Quarter = released.includes('Q3') ? 'Q3' : 'Q2'
  const [tab, setTab] = useState<TabId>(defaultTab)
  const [downloading, setDownloading] = useState(false)

  const isLocked = (q: Quarter) => !released.includes(q)
  const currentLocked = tab !== 'year' && isLocked(tab)
  const quarterMeta = tab !== 'year' ? QUARTERS.find((q) => q.id === tab)! : undefined
  const avg = tab !== 'year' ? average(tab) : undefined

  const tabs = [
    ...QUARTERS.map((q) => ({
      id: q.id,
      label: (
        <span className="flex items-center gap-1.5">
          {isLocked(q.id) && <Lock className="size-3.5" aria-hidden />}
          <span className="sm:hidden">{q.id}</span>
          <span className="hidden sm:inline">{q.label}</span>
          {isLocked(q.id) && <span className="sr-only">(locked)</span>}
        </span>
      ),
    })),
    { id: 'year', label: 'Full year' },
  ]

  const download = () => {
    setDownloading(true)
    setTimeout(() => {
      setDownloading(false)
      toast.success('Report card downloaded', `ReportCard_${child.lastName}_${child.firstName}_${tab === 'year' ? 'SY2027-2028' : tab}.pdf`)
    }, 900)
  }

  const attendance = ATTENDANCE[child.id]
  const presentTotal = attendance.reduce((s, m) => s + m.present, 0)
  const schoolTotal = attendance.reduce((s, m) => s + m.school, 0)

  // Subjects submitted for Maria's section in Q3 (all except Math until Mr. Cruz submits)
  const subjectsSubmitted = child.id === 'stu-maria' ? (sheetStatus === 'Submitted' ? 8 : 7) : 8

  return (
    <div>
      <PageHeader
        eyebrow={`SY ${SCHOOL.schoolYear} · ${child.grade} – ${child.section} · Adviser: ${child.adviser}`}
        title="Grades and report card"
        actions={
          <Button variant="primary" icon={<FileDown className="size-4" />} onClick={download} loading={downloading} disabled={currentLocked}>
            Download PDF
          </Button>
        }
      />
      <ChildSwitcher className="mb-6" />

      <Tabs tabs={tabs} value={tab} onChange={(t) => setTab(t as TabId)} className="mb-6" />

      {tab === 'year' ? (
        <FullYear rows={rows} average={average} released={released} />
      ) : currentLocked ? (
        tab === 'Q4' ? (
          <Card>
            <EmptyState icon={<Hourglass className="size-6" />} title="4th Quarter has not ended yet" body={`The 4th Quarter runs ${quarterMeta!.range}. Grades will appear here after the Registrar releases them.`} />
          </Card>
        ) : (
          <LockedQuarter quarter={tab} submitted={subjectsSubmitted} />
        )
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card padded={false} className="min-w-0 self-start lg:col-span-2">
            <div className="flex flex-col gap-2 p-6 pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-h3 font-semibold text-navy">{quarterMeta!.label} grades</h2>
                <p className="text-small text-muted">{quarterMeta!.range}</p>
              </div>
              <Chip className="self-start" tone="success">Released{tab === 'Q3' && releasedAt ? ` ${formatDateTime(releasedAt).replace(', 2028', '')}` : ''}</Chip>
            </div>
            {tab === 'Q3' && (
              <div className="px-6 pb-4">
                <Banner tone="success" icon={<CheckCircle2 className="size-5" />} title="New report card">Approved by the Registrar and released to parents. An SMS and email were sent.</Banner>
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-small">
                <caption className="sr-only">{quarterMeta!.label} grades for {child.fullName}</caption>
                <thead>
                  <tr className="border-y border-line bg-surface-2 text-caption font-semibold tracking-wide text-muted uppercase">
                    <th scope="col" className="h-11 px-6 text-left">Learning area</th>
                    <th scope="col" className="hidden px-4 text-left md:table-cell">Teacher</th>
                    <th scope="col" className="px-4 text-right">Grade</th>
                    <th scope="col" className="hidden px-4 text-left sm:table-cell">Descriptor</th>
                    <th scope="col" className="px-6 text-right">Change</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const g = r.q[tab as Quarter]
                    const prevQ = QUARTERS[QUARTERS.findIndex((q) => q.id === tab) - 1]?.id
                    const p = prevQ ? r.q[prevQ] : undefined
                    const d = g !== undefined && p !== undefined ? g - p : undefined
                    return (
                      <tr key={r.subject} className="h-12 border-b border-line/70 last:border-0">
                        <td className="px-6 py-2 font-medium text-navy">{r.subject}</td>
                        <td className="hidden px-4 whitespace-nowrap text-muted md:table-cell">{r.teacher}</td>
                        <td className="tabular px-4 text-right text-body font-semibold text-navy">{g ?? '—'}</td>
                        <td className="hidden px-4 whitespace-nowrap text-muted sm:table-cell">{g !== undefined ? descriptor(g) : ''}</td>
                        <td className="px-6 text-right">
                          {d === undefined ? <span className="text-muted">—</span> : (
                            <span className={cn('inline-flex items-center gap-0.5 text-caption font-semibold', d > 0 ? 'text-teal' : d < 0 ? 'text-error' : 'text-muted')}>
                              {d > 0 ? <ArrowUpRight className="size-3.5" aria-hidden /> : d < 0 ? <ArrowDownRight className="size-3.5" aria-hidden /> : <Minus className="size-3.5" aria-hidden />}
                              {d > 0 ? `+${d}` : d}
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-navy/15 bg-surface-2">
                    <th scope="row" className="h-14 px-6 text-left text-body font-semibold whitespace-nowrap text-navy">General average</th>
                    <td className="hidden md:table-cell" />
                    <td className="tabular px-4 text-right text-h3 font-semibold text-navy">{avg?.toFixed(2)}</td>
                    <td className="hidden px-4 sm:table-cell"><Chip tone="success">{avg !== undefined ? descriptor(Math.round(avg)) : ''}</Chip></td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          </Card>

          <div className="min-w-0 space-y-6">
            <Card>
              <p className="text-small font-medium text-muted">General average · {quarterMeta!.id}</p>
              <p className="tabular mt-1 text-[40px] leading-[48px] font-semibold tracking-tight text-navy">{avg?.toFixed(2)}</p>
              <p className="mt-1 text-small text-teal-700">{avg !== undefined ? descriptor(Math.round(avg)) : ''}</p>
              <p className="mt-4 border-t border-line pt-4 text-caption text-muted">
                Grades are computed with DepEd Order No. 8, s. 2015 weights: written work, performance tasks and quarterly assessment.
              </p>
            </Card>
            <AttendanceCard attendance={attendance} present={presentTotal} total={schoolTotal} />
          </div>
        </div>
      )}
    </div>
  )
}

function LockedQuarter({ quarter, submitted }: { quarter: Quarter; submitted: number }) {
  const meta = QUARTERS.find((q) => q.id === quarter)!
  const allIn = submitted === 8
  const steps = [
    { t: 'Quarter ended', d: `${meta.range}`, state: 'done' as const },
    { t: 'Teachers submit grades', d: allIn ? 'All 8 learning areas submitted' : `${submitted} of 8 learning areas submitted · deadline Jan 21, 5:00 PM`, state: allIn ? ('done' as const) : ('current' as const) },
    { t: 'Registrar approves and releases', d: 'Target: within 3 days after the deadline', state: allIn ? ('current' as const) : ('todo' as const) },
  ]
  return (
    <Card className="sm:p-10">
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-navy/5 text-navy"><Lock className="size-6" aria-hidden /></span>
        <div className="mt-4"><Chip tone="locked">Locked</Chip></div>
        <h2 className="mt-3 text-h2 font-semibold text-navy">The {meta.label.toLowerCase()} report card is not released yet</h2>
        <p className="mt-2 text-body text-muted">Report cards open here only after the Registrar approves them. This keeps grades final and correct before families see them.</p>
      </div>
      <ol className="mx-auto mt-8 max-w-md space-y-5">
        {steps.map((s) => (
          <li key={s.t} className="flex gap-4">
            <span className={cn('grid size-8 shrink-0 place-items-center rounded-full', s.state === 'done' ? 'bg-teal text-white' : s.state === 'current' ? 'bg-amber-50 text-amber ring-2 ring-amber' : 'bg-surface text-muted')}>
              {s.state === 'done' ? <CheckCircle2 className="size-4" aria-hidden /> : <Circle className="size-3" aria-hidden />}
            </span>
            <span>
              <span className="block text-small font-semibold text-navy">{s.t} <span className="sr-only">({s.state === 'done' ? 'done' : s.state === 'current' ? 'in progress' : 'not started'})</span></span>
              <span className="block text-small text-muted">{s.d}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex justify-center">
        <Button icon={<BellRing className="size-4" />} onClick={() => toast.success('You’ll be notified', 'We’ll send an SMS and email when the report card is released.')}>Notify me by SMS and email</Button>
      </div>
    </Card>
  )
}

function AttendanceCard({ attendance, present, total }: { attendance: Array<{ month: string; school: number; present: number }>; present: number; total: number }) {
  return (
    <Card>
      <CardHeader title="Attendance" subtitle={`${present} of ${total} school days present · ${((present / total) * 100).toFixed(1)}%`} action={<CalendarCheck2 className="size-5 text-muted" aria-hidden />} className="mb-3" />
      <table className="w-full text-small">
        <caption className="sr-only">Monthly attendance</caption>
        <thead>
          <tr className="text-caption text-muted">
            <th scope="col" className="py-1.5 text-left font-semibold">Month</th>
            <th scope="col" className="py-1.5 text-right font-semibold">School days</th>
            <th scope="col" className="py-1.5 text-right font-semibold">Present</th>
            <th scope="col" className="py-1.5 text-right font-semibold">Absent</th>
          </tr>
        </thead>
        <tbody>
          {attendance.map((m) => (
            <tr key={m.month} className="border-t border-line/70">
              <td className="py-2 text-navy">{m.month}</td>
              <td className="tabular py-2 text-right text-muted">{m.school}</td>
              <td className="tabular py-2 text-right font-medium text-navy">{m.present}</td>
              <td className={cn('tabular py-2 text-right', m.school - m.present > 0 ? 'font-medium text-error' : 'text-muted')}>{m.school - m.present}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

function FullYear({ rows, average, released }: { rows: ReturnType<typeof useChildGrades>['rows']; average: (q: Quarter) => number | undefined; released: Quarter[] }) {
  return (
    <Card padded={false}>
      <div className="p-6 pb-4">
        <h2 className="text-h3 font-semibold text-navy">Report on learning progress</h2>
        <p className="text-small text-muted">Released quarters only. Final rating is computed after the 4th Quarter.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-small">
          <thead>
            <tr className="border-y border-line bg-surface-2 text-caption font-semibold tracking-wide text-muted uppercase">
              <th scope="col" className="h-11 px-6 text-left">Learning area</th>
              {QUARTERS.map((q) => <th key={q.id} scope="col" className="w-16 px-2 text-center">{q.id}</th>)}
              <th scope="col" className="w-24 px-6 text-center">Final</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.subject} className="h-12 border-b border-line/70">
                <td className="px-6 font-medium text-navy">{r.subject}</td>
                {QUARTERS.map((q) => (
                  <td key={q.id} className="tabular px-2 text-center text-navy">
                    {r.q[q.id] ?? (released.includes(q.id) ? '—' : <Lock className="mx-auto size-3.5 text-muted/60" aria-label="Locked" />)}
                  </td>
                ))}
                <td className="px-6 text-center text-muted">—</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-surface-2">
              <th scope="row" className="h-14 px-6 text-left font-semibold text-navy">General average</th>
              {QUARTERS.map((q) => (
                <td key={q.id} className="tabular px-2 text-center font-semibold text-navy">{average(q.id)?.toFixed(2) ?? '—'}</td>
              ))}
              <td className="px-6 text-center text-muted">—</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Card>
  )
}
