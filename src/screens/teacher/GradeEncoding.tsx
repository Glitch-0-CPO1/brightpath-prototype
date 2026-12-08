import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { AlertTriangle, CheckCircle2, Clock, CloudCheck, Download, Loader2, Lock, Send, Info, Crosshair } from 'lucide-react'
import { Banner, Button, Card, Chip, Modal, Select, toast } from '../../components'
import { PageHeader } from '../../layouts/Brand'
import { useDemo } from '../../store/useDemo'
import { G7_RIZAL } from '../../data/people'
import { MATH_SHEET_LABELS, MATH_SHEET_MAX } from '../../data/grades'
import { GRADE_LOCK_DEADLINE } from '../../data/school'
import { computeRow, WEIGHTS } from '../../lib/grading'
import { formatDateTime } from '../../lib/format'
import { cn } from '../../lib/cn'

type Kind = 'ww' | 'pt' | 'qa'
interface ColDef { kind: Kind; index: number; max: number; label: string; title: string }

const INPUT_COLS: ColDef[] = [
  ...MATH_SHEET_MAX.ww.map((max, i) => ({ kind: 'ww' as const, index: i, max, label: `WW${i + 1}`, title: MATH_SHEET_LABELS.ww[i] })),
  ...MATH_SHEET_MAX.pt.map((max, i) => ({ kind: 'pt' as const, index: i, max, label: `PT${i + 1}`, title: MATH_SHEET_LABELS.pt[i] })),
  { kind: 'qa', index: 0, max: MATH_SHEET_MAX.qa, label: 'QA', title: MATH_SHEET_LABELS.qa },
]
const W = WEIGHTS.mathsci
const wwMax = MATH_SHEET_MAX.ww.reduce((a, b) => a + b, 0)
const ptMax = MATH_SHEET_MAX.pt.reduce((a, b) => a + b, 0)

const timeOnly = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '')

export default function GradeEncoding() {
  const sheet = useDemo((s) => s.mathSheet)
  const status = useDemo((s) => s.mathSheetStatus)
  const savedAt = useDemo((s) => s.mathSheetSavedAt)
  const submittedAt = useDemo((s) => s.mathSheetSubmittedAt)
  const setScore = useDemo((s) => s.setScore)
  const submit = useDemo((s) => s.submitMathSheet)
  const locked = status === 'Submitted'

  const [saving, setSaving] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inputs = useRef<Record<string, HTMLInputElement | null>>({})

  const rows = useMemo(
    () => G7_RIZAL.map((st, i) => ({ n: i + 1, st, scores: sheet[st.id], r: computeRow(sheet[st.id], MATH_SHEET_MAX, W) })),
    [sheet],
  )

  const issues = useMemo(() => {
    const list: Array<{ id: string; text: string; tone: 'error' | 'missing'; studentId: string; col: number }> = []
    rows.forEach(({ st, scores }) => {
      INPUT_COLS.forEach((c, ci) => {
        const v = c.kind === 'qa' ? scores.qa : scores[c.kind][c.index]
        if (v === null) list.push({ id: `${st.id}-${ci}`, text: `${st.name}: ${c.label} has no score yet`, tone: 'missing', studentId: st.id, col: ci })
        else if (v < 0 || v > c.max) list.push({ id: `${st.id}-${ci}`, text: `${st.name}: ${c.label} score ${v} is outside 0–${c.max}`, tone: 'error', studentId: st.id, col: ci })
      })
    })
    return list.sort((a, b) => (a.tone === b.tone ? 0 : a.tone === 'error' ? -1 : 1))
  }, [rows])
  const invalidCount = issues.filter((i) => i.tone === 'error').length
  const missingCount = issues.filter((i) => i.tone === 'missing').length
  const complete = rows.filter((r) => r.r.quarterly !== null)
  const classAvg = complete.length ? complete.reduce((s, r) => s + (r.r.quarterly ?? 0), 0) / complete.length : 0
  const below = complete.filter((r) => (r.r.quarterly ?? 0) < 75).length

  useEffect(() => () => { if (saveTimer.current) clearTimeout(saveTimer.current) }, [])

  const change = (studentId: string, c: ColDef, raw: string) => {
    const digits = raw.replace(/[^\d]/g, '').slice(0, 3)
    setScore(studentId, c.kind, c.index, digits === '' ? null : Number(digits))
    setSaving(true)
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => setSaving(false), 700)
  }

  const focusCell = (row: number, col: number) => {
    const r = Math.max(0, Math.min(rows.length - 1, row))
    const c = Math.max(0, Math.min(INPUT_COLS.length - 1, col))
    const el = inputs.current[`${r}-${c}`]
    el?.focus()
    el?.select()
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>, row: number, col: number) => {
    if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); focusCell(row + 1, col) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusCell(row - 1, col) }
    else if (e.key === 'ArrowRight' && (e.currentTarget.selectionStart ?? 0) >= e.currentTarget.value.length) { e.preventDefault(); focusCell(row, col + 1) }
    else if (e.key === 'ArrowLeft' && (e.currentTarget.selectionStart ?? 0) === 0) { e.preventDefault(); focusCell(row, col - 1) }
  }
  const goToIssue = () => {
    const first = issues[0]
    if (!first) return
    const row = rows.findIndex((r) => r.st.id === first.studentId)
    const el = inputs.current[`${row}-${first.col}`]
    el?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' })
    setTimeout(() => focusCell(row, first.col), 250)
  }

  const doSubmit = () => {
    setSubmitting(true)
    setTimeout(() => {
      submit()
      setSubmitting(false)
      setConfirmOpen(false)
      toast.success('Grades submitted to the Registrar', 'Mathematics 7 · Grade 7 – Rizal · 3rd Quarter. The sheet is now locked.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 900)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Teacher · 3rd Quarter · SY 2027-2028"
        title="Grade encoding"
        subtitle="Enter raw scores. Weighted scores and the quarterly grade are computed automatically."
        actions={
          <>
            <span className="flex min-h-11 items-center gap-2 px-2 text-small text-muted" role="status" aria-live="polite">
              {locked ? (
                <><Lock className="size-4" aria-hidden /> Locked</>
              ) : saving ? (
                <><Loader2 className="size-4 animate-spin" aria-hidden /> Saving…</>
              ) : (
                <><CloudCheck className="size-4 text-teal" aria-hidden /> All changes saved {savedAt ? `· ${timeOnly(savedAt)}` : ''}</>
              )}
            </span>
            <Button icon={<Download className="size-4" />} onClick={() => toast.success('Grade sheet exported', 'Math7_G7-Rizal_Q3_GradeSheet.xlsx')}>Export</Button>
            {!locked && (
              <Button variant="primary" icon={<Send className="size-4" />} onClick={() => setConfirmOpen(true)}>Submit grades</Button>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end">
        <Select
          label="Class"
          wrapClassName="md:w-[400px]"
          value="g7r"
          onChange={() => toast.info('Only one class in this demo', 'Grade 7 – Luna was already submitted on Jan 18.')}
          options={[
            { value: 'g7r', label: 'Mathematics 7 · Grade 7 – Rizal (38)' },
            { value: 'g7l', label: 'Mathematics 7 · Grade 7 – Luna (37) · Submitted' },
            { value: 'g7j', label: 'Mathematics 7 · Grade 7 – Jacinto (36) · Submitted' },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2 text-small text-muted md:ml-auto md:pb-2.5">
          <span className="rounded-full border border-line bg-white px-3 py-1">Written work <b className="text-navy">40%</b></span>
          <span className="rounded-full border border-line bg-white px-3 py-1">Performance tasks <b className="text-navy">40%</b></span>
          <span className="rounded-full border border-line bg-white px-3 py-1">Quarterly assessment <b className="text-navy">20%</b></span>
        </div>
      </div>

      {locked ? (
        <Banner tone="success" icon={<CheckCircle2 className="size-5" />} className="mb-4" title={`Submitted to the Registrar ${submittedAt ? formatDateTime(submittedAt) : ''}`}>
          The sheet is locked. Any correction now needs a change request to the Registrar and is recorded in the audit log.
        </Banner>
      ) : (
        <Banner tone="warning" icon={<Clock className="size-5" />} className="mb-4" title={`Grades lock on ${GRADE_LOCK_DEADLINE} (2 days left)`}>
          After the deadline the sheet locks automatically and changes need the Registrar’s approval.
        </Banner>
      )}

      <section aria-label="Sheet summary" className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Students', value: rows.length, sub: 'Grade 7 – Rizal' },
          { label: 'Grades complete', value: `${complete.length} of ${rows.length}`, sub: missingCount ? `${missingCount} score${missingCount === 1 ? '' : 's'} missing` : 'All scores entered', tone: missingCount ? 'text-amber-700' : 'text-teal-700' },
          { label: 'Class average', value: classAvg.toFixed(2), sub: `${below} below 75` },
          { label: 'Out-of-range scores', value: invalidCount, sub: invalidCount ? 'Fix before submitting' : 'None', tone: invalidCount ? 'text-error' : 'text-teal-700' },
        ].map((t) => (
          <div key={t.label} className="rounded-card border border-line bg-white p-4 shadow-card">
            <p className="text-caption font-medium text-muted">{t.label}</p>
            <p className="tabular mt-0.5 text-h2 font-semibold text-navy">{t.value}</p>
            <p className={cn('text-caption', t.tone ?? 'text-muted')}>{t.sub}</p>
          </div>
        ))}
      </section>

      {!locked && issues.length > 0 && (
        <div className={cn('mb-4 flex flex-col gap-3 rounded-card border p-4 sm:flex-row sm:items-center', invalidCount ? 'border-error/30 bg-error-50' : 'border-amber/30 bg-amber-50')} role={invalidCount ? 'alert' : undefined}>
          <AlertTriangle className={cn('size-5 shrink-0', invalidCount ? 'text-error' : 'text-amber')} aria-hidden />
          <div className="min-w-0 flex-1 text-small">
            <p className="font-semibold text-navy">{invalidCount ? `${invalidCount} score${invalidCount === 1 ? ' is' : 's are'} out of range` : `${missingCount} score${missingCount === 1 ? ' is' : 's are'} still blank`}</p>
            <p className="truncate text-muted">{issues.slice(0, 2).map((i) => i.text).join(' · ')}{issues.length > 2 ? ` · and ${issues.length - 2} more` : ''}</p>
          </div>
          <Button size="sm" icon={<Crosshair className="size-4" />} onClick={goToIssue}>Go to first</Button>
        </div>
      )}

      <Card padded={false} className="overflow-hidden">
        <div className="max-h-[70vh] overflow-auto">
          <table className="w-full border-separate border-spacing-0 text-small">
            <caption className="sr-only">Mathematics 7, Grade 7 – Rizal, 3rd Quarter grade sheet</caption>
            <thead className="sticky top-0 z-20">
              <tr className="bg-navy text-caption font-semibold text-white">
                <th scope="col" rowSpan={2} className="sticky left-0 z-30 w-[220px] min-w-[180px] bg-navy px-3 text-left">Learner</th>
                <th scope="colgroup" colSpan={5} className="border-l border-white/15 px-2 py-2">Written work · 40%</th>
                <th scope="colgroup" colSpan={4} className="border-l border-white/15 px-2 py-2">Performance tasks · 40%</th>
                <th scope="colgroup" colSpan={2} className="border-l border-white/15 px-2 py-2">Quarterly assessment · 20%</th>
                <th scope="col" rowSpan={2} className="border-l border-white/15 px-2">Initial<br />grade</th>
                <th scope="col" rowSpan={2} className="border-l border-white/15 bg-navy-700 px-3">Quarterly<br />grade</th>
              </tr>
              <tr className="bg-navy-600 text-[11px] font-semibold text-white/90">
                {[...INPUT_COLS.slice(0, 3).map((c) => ({ ...c, comp: false })), { label: 'Total', max: wwMax, comp: true, title: 'Total written work' }, { label: 'WS', max: 40, comp: true, title: 'Weighted score' },
                  ...INPUT_COLS.slice(3, 5).map((c) => ({ ...c, comp: false })), { label: 'Total', max: ptMax, comp: true, title: 'Total performance tasks' }, { label: 'WS', max: 40, comp: true, title: 'Weighted score' },
                  { ...INPUT_COLS[5], comp: false }, { label: 'WS', max: 20, comp: true, title: 'Weighted score' }].map((c, i) => (
                  <th key={i} scope="col" title={c.title} className={cn('h-10 min-w-[60px] px-1 text-center', (i === 0 || i === 5 || i === 9) && 'border-l border-white/15', c.comp && 'text-white/70')}>
                    <span className="block">{c.label}</span>
                    <span className="block font-normal text-white/60">/{c.max}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ n, st, scores, r }, ri) => {
                const isMaria = st.id === 'stu-maria'
                const cell = (ci: number) => {
                  const c = INPUT_COLS[ci]
                  const v = c.kind === 'qa' ? scores.qa : scores[c.kind][c.index]
                  const bad = v !== null && (v < 0 || v > c.max)
                  const blank = v === null
                  return (
                    <td key={`i${ci}`} className={cn('border-b border-line/70 p-1', (ci === 0 || ci === 3 || ci === 5) && 'border-l border-line')}>
                      <input
                        ref={(el) => { inputs.current[`${ri}-${ci}`] = el }}
                        value={v ?? ''}
                        onChange={(e) => change(st.id, c, e.target.value)}
                        onKeyDown={(e) => onKey(e, ri, ci)}
                        onFocus={(e) => e.currentTarget.select()}
                        disabled={locked}
                        inputMode="numeric"
                        aria-label={`${st.name}, ${c.label} out of ${c.max}`}
                        aria-invalid={bad}
                        title={bad ? `Must be between 0 and ${c.max}` : blank ? 'No score yet' : undefined}
                        className={cn(
                          'tabular h-10 w-full min-w-[52px] rounded-[6px] border text-center text-small font-medium transition-colors duration-150 focus:outline-none',
                          locked ? 'border-transparent bg-transparent text-navy' :
                          bad ? 'border-error bg-error-50 text-error focus:ring-2 focus:ring-error/30'
                          : blank ? 'border-dashed border-amber/60 bg-amber-50/60 text-navy focus:border-navy focus:bg-white focus:ring-2 focus:ring-navy/15'
                          : 'border-transparent bg-transparent text-navy hover:border-line focus:border-navy focus:bg-white focus:ring-2 focus:ring-navy/15',
                        )}
                      />
                    </td>
                  )
                }
                const comp = (val: string, extra?: string) => <td className={cn('tabular border-b border-line/70 bg-surface-2 px-2 text-center text-muted', extra)}>{val}</td>
                const inRange = (vals: Array<number | null>, maxes: number[]) => vals.every((v, i) => v !== null && v >= 0 && v <= maxes[i])
                const wwOk = inRange(scores.ww, MATH_SHEET_MAX.ww)
                const ptOk = inRange(scores.pt, MATH_SHEET_MAX.pt)
                const qaOk = inRange([scores.qa], [MATH_SHEET_MAX.qa])
                const okW = !r.invalid
                return (
                  <tr key={st.id} className={cn('group', isMaria && '[&>td]:bg-amber-50/40')}>
                    <th scope="row" className={cn('sticky left-0 z-10 border-r border-b border-line/70 bg-white px-3 text-left font-medium whitespace-nowrap text-navy group-hover:bg-surface-2', isMaria && 'bg-[#fdf8f1]')}>
                      <span className="tabular mr-2 inline-block w-5 text-right text-caption text-muted">{n}</span>{st.name}
                    </th>
                    {cell(0)}{cell(1)}{cell(2)}
                    {comp(String(r.wwTotal))}
                    {comp(wwOk ? r.wwWs.toFixed(2) : '—')}
                    {cell(3)}{cell(4)}
                    {comp(String(r.ptTotal))}
                    {comp(ptOk ? r.ptWs.toFixed(2) : '—')}
                    {cell(5)}
                    {comp(qaOk ? r.qaWs.toFixed(2) : '—')}
                    {comp(r.complete && okW ? r.initial.toFixed(2) : '—', 'border-l border-line')}
                    <td className="border-b border-l border-line/70 border-l-line bg-surface px-3 text-center">
                      {r.quarterly !== null ? (
                        <span className={cn('tabular text-body font-semibold', r.quarterly < 75 ? 'text-error' : 'text-navy')}>{r.quarterly}</span>
                      ) : (
                        <span className="text-caption text-muted">{r.invalid ? 'Check' : 'Incomplete'}</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-2 border-t border-line px-4 py-3 text-caption text-muted sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-1.5"><Info className="size-3.5" aria-hidden /> Enter or ↓ moves down · ← → move across · Changes save automatically</span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border border-dashed border-amber/60 bg-amber-50" aria-hidden /> Blank</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border border-error bg-error-50" aria-hidden /> Out of range</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm bg-surface-2 ring-1 ring-line" aria-hidden /> Computed</span>
          </span>
        </div>
      </Card>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={issues.length ? 'Fix these before submitting' : 'Submit grades to the Registrar?'}
        description={issues.length ? 'Every learner needs a complete set of valid scores.' : 'Mathematics 7 · Grade 7 – Rizal · 3rd Quarter · 38 learners'}
        footer={
          issues.length ? (
            <Button variant="primary" onClick={() => { setConfirmOpen(false); setTimeout(goToIssue, 50) }}>Back to the sheet</Button>
          ) : (
            <>
              <Button onClick={() => setConfirmOpen(false)}>Back</Button>
              <Button variant="primary" icon={<Send className="size-4" />} loading={submitting} onClick={doSubmit}>Submit and lock</Button>
            </>
          )
        }
      >
        {issues.length ? (
          <ul className="space-y-2">
            {issues.slice(0, 6).map((i) => (
              <li key={i.id} className="flex items-start gap-2 text-small">
                <Chip tone={i.tone === 'error' ? 'danger' : 'pending'}>{i.tone === 'error' ? 'Out of range' : 'Blank'}</Chip>
                <span className="text-navy">{i.text}</span>
              </li>
            ))}
            {issues.length > 6 && <li className="text-small text-muted">and {issues.length - 6} more</li>}
          </ul>
        ) : (
          <div className="space-y-4 text-small">
            <dl className="grid grid-cols-3 gap-3 rounded-[10px] bg-surface-2 p-4 text-center">
              <div><dt className="text-caption text-muted">Learners</dt><dd className="text-h3 font-semibold text-navy">38</dd></div>
              <div><dt className="text-caption text-muted">Class average</dt><dd className="tabular text-h3 font-semibold text-navy">{classAvg.toFixed(2)}</dd></div>
              <div><dt className="text-caption text-muted">Below 75</dt><dd className="text-h3 font-semibold text-navy">{below}</dd></div>
            </dl>
            <p className="text-muted">After you submit, the sheet locks. The Registrar reviews the grades and releases the report cards to parents. Later changes need a change request and are logged.</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
