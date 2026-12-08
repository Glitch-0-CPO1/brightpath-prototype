import { useEffect, useMemo, useRef, useState } from 'react'
import { BellRing, CheckCircle2, ChevronLeft, ChevronRight, Clock, FileDown, Loader2, Mail, MessageSquare, Printer, Send, ShieldCheck } from 'lucide-react'
import { Banner, Button, Card, Checkbox, Chip, Modal, ProgressBar, Select, toast } from '../../components'
import { LogoMark, PageHeader } from '../../layouts/Brand'
import { useDemo } from '../../store/useDemo'
import { QUARTERS, SCHOOL, SECTIONS, sectionLabel, type Quarter, type Section } from '../../data/school'
import { REPORT_CARD_TOTAL, reportCardFor, studentsIn } from '../../lib/reportCard'
import { descriptor } from '../../lib/grading'
import { formatDateTime } from '../../lib/format'
import { cn } from '../../lib/cn'

type Phase = 'confirm' | 'running' | 'done'

export default function ReportCards() {
  const sheet = useDemo((s) => s.mathSheet)
  const sheetStatus = useDemo((s) => s.mathSheetStatus)
  const released = useDemo((s) => s.released)
  const releasedAt = useDemo((s) => s.q3ReleasedAt)
  const release = useDemo((s) => s.releaseReportCards)
  const quarter: Quarter = 'Q3'
  const isReleased = released.includes(quarter)
  const mathSubmitted = sheetStatus === 'Submitted'

  const [sectionId, setSectionId] = useState('grade7-rizal')
  const section = SECTIONS.find((s) => s.id === sectionId)!
  const students = useMemo(() => studentsIn(section), [section])
  const [studentIdx, setStudentIdx] = useState(() => studentsIn(SECTIONS.find((s) => s.id === 'grade7-rizal')!).findIndex((s) => s.id === 'stu-maria'))
  const card = reportCardFor(section, students[studentIdx]?.id ?? students[0].id, sheet, mathSubmitted)

  const sectionReady = (s: Section) => s.id !== 'grade7-rizal' || mathSubmitted
  const readyCount = SECTIONS.filter(sectionReady).length
  const allReady = readyCount === SECTIONS.length

  const [modal, setModal] = useState(false)
  const [phase, setPhase] = useState<Phase>('confirm')
  const [progress, setProgress] = useState(0)
  const [sms, setSms] = useState(true)
  const [email, setEmail] = useState(true)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => () => { if (timer.current) clearInterval(timer.current) }, [])

  const start = () => {
    setPhase('running')
    setProgress(0)
    let p = 0
    timer.current = setInterval(() => {
      p = Math.min(REPORT_CARD_TOTAL, p + 37 + Math.floor(Math.random() * 30))
      setProgress(p)
      if (p >= REPORT_CARD_TOTAL) {
        clearInterval(timer.current!)
        setTimeout(() => {
          release(quarter)
          setPhase('done')
        }, 500)
      }
    }, 110)
  }
  const openModal = () => { setPhase('confirm'); setProgress(0); setModal(true) }

  const changeSection = (id: string) => {
    setSectionId(id)
    const s = SECTIONS.find((x) => x.id === id)!
    const list = studentsIn(s)
    const maria = list.findIndex((x) => x.id === 'stu-maria')
    setStudentIdx(maria >= 0 ? maria : 0)
  }

  const statusChip = (s: Section) =>
    isReleased ? <Chip tone="success">Released</Chip> : sectionReady(s) ? <Chip tone="info" icon={false}>Ready</Chip> : <Chip tone="pending">7 of 8 subjects</Chip>

  const avg = (q: Quarter) => {
    const vals = card.rows.map((r) => r.q[q]).filter((v): v is number => typeof v === 'number')
    return vals.length === card.rows.length ? vals.reduce((a, b) => a + b, 0) / vals.length : undefined
  }

  return (
    <div>
      <PageHeader
        eyebrow={`Registrar · ${QUARTERS[2].label} · SY ${SCHOOL.schoolYear}`}
        title="Report cards"
        subtitle="Preview report cards, then release them to parents in one step."
        actions={
          !isReleased && (
            <Button variant="primary" icon={<Send className="size-4" />} disabled={!allReady} onClick={openModal}>
              Release to parents
            </Button>
          )
        }
      />

      {isReleased ? (
        <Banner tone="success" icon={<CheckCircle2 className="size-5" />} className="mb-6" title={`3rd Quarter report cards released ${releasedAt ? formatDateTime(releasedAt) : ''}`}>
          {REPORT_CARD_TOTAL.toLocaleString()} report cards are now visible in the parent portal. SMS and email notices were sent.
        </Banner>
      ) : allReady ? (
        <Banner tone="success" icon={<CheckCircle2 className="size-5" />} className="mb-6" title="All classes have submitted grades">
          Every section is ready. Review a few report cards, then release them to parents.
        </Banner>
      ) : (
        <Banner
          tone="warning"
          icon={<Clock className="size-5" />}
          className="mb-6"
          title="Waiting for 1 class before release"
          action={<Button size="sm" icon={<BellRing className="size-4" />} onClick={() => toast.success('Reminder sent to Mr. Ramon Cruz', 'By SMS and email: submit Mathematics 7 grades by Jan 21, 5:00 PM.')}>Remind teacher</Button>}
        >
          Mathematics 7 · Grade 7 – Rizal (Mr. Ramon Cruz) has not submitted grades yet. Deadline: Jan 21, 5:00 PM.
        </Banner>
      )}

      <div className="mb-6">
        <ProgressBar value={isReleased ? SECTIONS.length : readyCount} max={SECTIONS.length} tone="teal" label="Sections ready for release" showValue={`${isReleased ? SECTIONS.length : readyCount} of ${SECTIONS.length}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Class selector */}
        <div className="lg:hidden">
          <Select label="Class" value={sectionId} onChange={(e) => changeSection(e.target.value)} options={SECTIONS.map((s) => ({ value: s.id, label: `${sectionLabel(s)}${!sectionReady(s) && !isReleased ? ' · waiting' : ''}` }))} />
        </div>
        <Card padded={false} className="hidden self-start overflow-hidden lg:block">
          <div className="border-b border-line px-4 py-3">
            <p className="text-small font-semibold text-navy">Classes</p>
            <p className="text-caption text-muted">{SECTIONS.length} sections · {REPORT_CARD_TOTAL.toLocaleString()} report cards</p>
          </div>
          <ul className="max-h-[640px] overflow-y-auto" role="listbox" aria-label="Classes">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={s.id === sectionId}
                  onClick={() => changeSection(s.id)}
                  className={cn('flex min-h-12 w-full items-center justify-between gap-2 border-b border-line/60 px-4 py-2 text-left transition-colors duration-150', s.id === sectionId ? 'bg-surface shadow-[inset_3px_0_0_var(--color-amber)]' : 'hover:bg-surface-2')}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-small font-medium text-navy">{sectionLabel(s)}</span>
                    <span className="block text-caption text-muted">{s.enrolled} learners</span>
                  </span>
                  {statusChip(s)}
                </button>
              </li>
            ))}
          </ul>
        </Card>

        {/* Preview */}
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Button size="sm" variant="ghost" aria-label="Previous learner" className="size-11 px-0" icon={<ChevronLeft className="size-5" />} disabled={studentIdx === 0} onClick={() => setStudentIdx((i) => i - 1)} />
              <span className="tabular min-w-[150px] text-center text-small text-muted">Learner {studentIdx + 1} of {students.length}</span>
              <Button size="sm" variant="ghost" aria-label="Next learner" className="size-11 px-0" icon={<ChevronRight className="size-5" />} disabled={studentIdx >= students.length - 1} onClick={() => setStudentIdx((i) => i + 1)} />
            </div>
            <div className="flex gap-2">
              <Button size="sm" icon={<Printer className="size-4" />} onClick={() => window.print()}>Print</Button>
              <Button size="sm" icon={<FileDown className="size-4" />} onClick={() => toast.success('PDF downloaded', `ReportCard_${card.name.split(',')[0]}_Q3.pdf`)}>Download PDF</Button>
            </div>
          </div>

          <p className="mb-2 text-caption text-muted sm:hidden">Scroll sideways to see the full A4 page.</p>
          <div className="overflow-x-auto rounded-card bg-[#dde5ee] p-3 sm:p-8">
            {/* A4 sheet, 210 × 297 */}
            <article aria-label={`Report card preview for ${card.name}`} className="relative mx-auto aspect-[210/297] w-full min-w-[560px] max-w-[720px] bg-white p-[5%] text-[11px] leading-[15px] text-navy shadow-pop">
              {!isReleased && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden" aria-hidden>
                  <span className="-rotate-[30deg] text-[64px] font-bold tracking-widest text-navy/[0.05] uppercase">Preview</span>
                </div>
              )}
              <header className="flex items-center gap-3 border-b-2 border-navy pb-3">
                <LogoMark className="size-11" />
                <div className="flex-1 text-center">
                  <p className="text-[10px] tracking-wide text-muted uppercase">Republic of the Philippines · Department of Education</p>
                  <p className="text-[15px] leading-5 font-bold">BRIGHT PATH ACADEMY</p>
                  <p className="text-[10px] text-muted">{SCHOOL.address}</p>
                  <p className="mt-1 text-[12px] font-semibold tracking-wide">REPORT ON LEARNING PROGRESS AND ACHIEVEMENT</p>
                </div>
                <div className="w-11" />
              </header>

              <dl className="mt-3 grid grid-cols-3 gap-x-4 gap-y-1">
                {[
                  ['Name', card.name], ['LRN', card.lrn], ['School year', SCHOOL.schoolYear],
                  ['Grade and section', sectionLabel(section)], ['Adviser', section.adviser], ['Quarter', '3rd Quarter'],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-1.5 border-b border-line py-0.5"><dt className="text-muted">{k}:</dt><dd className="truncate font-semibold">{v}</dd></div>
                ))}
              </dl>

              <table className="mt-4 w-full border-collapse">
                <thead>
                  <tr className="bg-navy text-white">
                    <th className="border border-navy px-2 py-1 text-left font-semibold">Learning areas</th>
                    {QUARTERS.map((q) => <th key={q.id} className="w-[11%] border border-navy px-1 py-1 font-semibold">{q.id.replace('Q', '')}</th>)}
                    <th className="w-[13%] border border-navy px-1 py-1 font-semibold">Final</th>
                    <th className="w-[16%] border border-navy px-1 py-1 font-semibold">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {card.rows.map((r) => (
                    <tr key={r.subject}>
                      <td className="border border-line px-2 py-[3px]">{r.subject}</td>
                      {QUARTERS.map((q) => {
                        const v = r.q[q.id]
                        return (
                          <td key={q.id} className={cn('tabular border border-line text-center', v === 'pending' && 'bg-amber-50 text-amber-700')}>
                            {v === 'pending' ? 'Pending' : v ?? ''}
                          </td>
                        )
                      })}
                      <td className="border border-line" />
                      <td className="border border-line" />
                    </tr>
                  ))}
                  <tr className="bg-surface-2 font-semibold">
                    <td className="border border-line px-2 py-1">General average</td>
                    {QUARTERS.map((q) => <td key={q.id} className="tabular border border-line text-center">{avg(q.id)?.toFixed(2) ?? ''}</td>)}
                    <td className="border border-line" />
                    <td className="border border-line text-center text-[10px]">{avg('Q3') ? descriptor(Math.round(avg('Q3')!)) : ''}</td>
                  </tr>
                </tbody>
              </table>

              <p className="mt-4 mb-1 font-semibold">Attendance record</p>
              <table className="w-full border-collapse text-center">
                <thead>
                  <tr className="bg-surface-2">
                    <th className="border border-line px-1 py-0.5 text-left font-semibold">&nbsp;</th>
                    {card.attendance.map((m) => <th key={m.month} className="border border-line font-semibold">{m.month}</th>)}
                    <th className="border border-line font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(['school', 'present'] as const).map((k) => (
                    <tr key={k}>
                      <td className="border border-line px-1 text-left">{k === 'school' ? 'School days' : 'Days present'}</td>
                      {card.attendance.map((m) => <td key={m.month} className="tabular border border-line">{m[k]}</td>)}
                      <td className="tabular border border-line font-semibold">{card.attendance.reduce((s, m) => s + m[k], 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="absolute inset-x-[5%] bottom-[5%] grid grid-cols-2 gap-10">
                {[[section.adviser.replace(/^(Mr\.|Ms\.) /, '').toUpperCase(), 'Class adviser'], ['CARLA MENDOZA', 'School registrar']].map(([n, r]) => (
                  <div key={r} className="text-center">
                    <div className="mb-1 h-6">{isReleased && <span className="font-[cursive] text-[14px] text-navy/70">{n.split(' ')[0].charAt(0) + n.split(' ')[0].slice(1).toLowerCase()}</span>}</div>
                    <p className="border-t border-navy pt-1 font-semibold">{n}</p>
                    <p className="text-muted">{r}</p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </div>

      <Modal
        open={modal}
        onClose={() => phase !== 'running' && setModal(false)}
        title={phase === 'done' ? 'Report cards released' : 'Release 3rd Quarter report cards'}
        description={phase === 'confirm' ? `${SECTIONS.length} sections · ${REPORT_CARD_TOTAL.toLocaleString()} learners · SY ${SCHOOL.schoolYear}` : undefined}
        footer={
          phase === 'confirm' ? (
            <>
              <Button onClick={() => setModal(false)}>Back</Button>
              <Button variant="primary" icon={<Send className="size-4" />} onClick={start}>Generate and release</Button>
            </>
          ) : phase === 'done' ? (
            <Button variant="primary" onClick={() => { setModal(false); toast.success('Parents notified', `${REPORT_CARD_TOTAL.toLocaleString()} report cards are now in the parent portal.`) }}>Done</Button>
          ) : (
            <Button disabled icon={<Loader2 className="size-4 animate-spin" />}>Working…</Button>
          )
        }
      >
        {phase === 'confirm' && (
          <div className="space-y-4 text-small">
            <p className="text-muted">The system creates a PDF report card for every learner and makes it visible in the parent and student portal. Grades for this quarter become final.</p>
            <div className="rounded-[10px] border border-line p-4">
              <p className="mb-2 font-semibold text-navy">Notify parents</p>
              <Checkbox checked={sms} onChange={setSms} label={<span className="inline-flex items-center gap-1.5"><MessageSquare className="size-4 text-muted" aria-hidden /> SMS to the guardian’s mobile number</span>} />
              <Checkbox checked={email} onChange={setEmail} label={<span className="inline-flex items-center gap-1.5"><Mail className="size-4 text-muted" aria-hidden /> Email with a link to the portal</span>} />
            </div>
            <p className="flex items-start gap-2 text-caption text-muted"><ShieldCheck className="size-4 shrink-0 text-teal" aria-hidden />This action is recorded in the audit log under your name.</p>
          </div>
        )}
        {phase !== 'confirm' && (
          <div className="py-2 text-center">
            {phase === 'done' ? (
              <CheckCircle2 className="mx-auto size-12 animate-pop-in text-teal" aria-hidden />
            ) : (
              <Loader2 className="mx-auto size-10 animate-spin text-navy" aria-hidden />
            )}
            <p className="tabular mt-4 text-h2 font-semibold text-navy" aria-live="polite">
              {progress.toLocaleString()} of {REPORT_CARD_TOTAL.toLocaleString()}
            </p>
            <p className="text-small text-muted">
              {phase === 'done' ? 'Report cards generated and released' : progress < REPORT_CARD_TOTAL ? 'Generating report cards…' : 'Sending notifications to parents…'}
            </p>
            <ProgressBar className="mt-5" value={progress} max={REPORT_CARD_TOTAL} tone={phase === 'done' ? 'teal' : 'navy'} />
            {phase === 'done' && (
              <dl className="mt-5 grid grid-cols-3 gap-3 rounded-[10px] bg-surface-2 p-4 text-small">
                <div><dt className="text-caption text-muted">Time taken</dt><dd className="font-semibold text-navy">4 min 12 s</dd></div>
                <div><dt className="text-caption text-muted">SMS sent</dt><dd className="font-semibold text-navy">{sms ? (REPORT_CARD_TOTAL - 14).toLocaleString() : '0'}</dd></div>
                <div><dt className="text-caption text-muted">Emails sent</dt><dd className="font-semibold text-navy">{email ? (REPORT_CARD_TOTAL - 36).toLocaleString() : '0'}</dd></div>
              </dl>
            )}
            {phase === 'done' && <p className="mt-3 text-caption text-muted">RFP P-06 target: up to 1,200 report cards (full capacity) in under 15 minutes.</p>}
          </div>
        )}
      </Modal>
    </div>
  )
}
