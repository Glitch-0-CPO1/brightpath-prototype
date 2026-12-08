import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, ClipboardCheck, Download, Eye, FileText, MessageSquareWarning, Search, UserCheck, Users, Inbox, FileWarning } from 'lucide-react'
import { Banner, Button, Card, Chip, Drawer, Modal, ProgressBar, Select, StatTile, Table, Tabs, Textarea, toast, type Column } from '../../components'
import { PageHeader } from '../../layouts/Brand'
import { useDemo, pendingCount } from '../../store/useDemo'
import { SEED_APPLICATIONS, type Application, type AppDocument } from '../../data/applications'
import { GRADE_LEVELS, SCHOOL, SECTIONS, sectionLabel } from '../../data/school'
import { useDemoState } from '../../lib/useDemoState'
import { formatDate, formatDateTime } from '../../lib/format'
import { cn } from '../../lib/cn'

type StatusFilter = 'all' | 'Pending review' | 'Changes requested' | 'Approved'

const docSummary = (docs: AppDocument[]) => {
  const verified = docs.filter((d) => d.status === 'Verified').length
  const missing = docs.filter((d) => d.status === 'Missing' && d.key !== 'moral').length
  return { verified, missing, total: docs.length }
}

/** Section load including approvals made during the demo. */
function useSectionLoad() {
  const apps = useDemo((s) => s.applications)
  return useMemo(() => {
    const seedApproved = new Set(SEED_APPLICATIONS.filter((a) => a.status === 'Approved').map((a) => a.id))
    const extra: Record<string, number> = {}
    for (const a of apps) if (a.status === 'Approved' && a.assignedSection && !seedApproved.has(a.id)) extra[a.assignedSection] = (extra[a.assignedSection] ?? 0) + 1
    return SECTIONS.map((s) => ({ ...s, enrolled: s.enrolled + (extra[sectionLabel(s)] ?? 0) }))
  }, [apps])
}

export default function EnrollmentQueue() {
  const applications = useDemo((s) => s.applications)
  const { loading, error, empty, retry } = useDemoState()
  const [status, setStatus] = useState<StatusFilter>('Pending review')
  const [grade, setGrade] = useState('')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const sections = useSectionLoad()
  const enrolledNow = sections.reduce((n, s) => n + s.enrolled, 0)

  const counts = {
    all: applications.length,
    'Pending review': applications.filter((a) => a.status === 'Pending review').length,
    'Changes requested': applications.filter((a) => a.status === 'Changes requested').length,
    Approved: applications.filter((a) => a.status === 'Approved').length,
  }
  const rows = empty ? [] : applications.filter(
    (a) =>
      (status === 'all' || a.status === status) &&
      (!grade || a.gradeApplied === grade) &&
      (!q || `${a.studentName} ${a.ref} ${a.guardianName}`.toLowerCase().includes(q.toLowerCase())),
  )
  const open = applications.find((a) => a.id === openId) ?? null

  const columns: Column<Application>[] = [
    {
      key: 'student', header: 'Student',
      cell: (a) => (
        <div className="min-w-0 py-1">
          <p className="flex items-center gap-2 font-semibold text-navy">
            {a.lastName}, {a.firstName}
            {a.isNew && <span className="rounded-full bg-amber px-1.5 py-px text-[10px] font-bold tracking-wide text-white uppercase">New</span>}
          </p>
          <p className="text-caption text-muted"><span className="md:hidden">{a.gradeApplied} · </span>{a.ref}<span className="hidden md:inline"> · {a.studentType}</span></p>
        </div>
      ),
    },
    { key: 'grade', header: 'Grade', hideOnMobile: true, cell: (a) => <span className="whitespace-nowrap">{a.gradeApplied}</span> },
    { key: 'guardian', header: 'Guardian', hideOnMobile: true, cell: (a) => <span className="text-muted">{a.guardianName}</span> },
    { key: 'submitted', header: 'Submitted', hideOnMobile: true, cell: (a) => <span className="whitespace-nowrap text-muted">{formatDate(a.submitted, { month: 'short', day: 'numeric' })}</span> },
    {
      key: 'docs', header: 'Documents', hideOnMobile: true,
      cell: (a) => {
        const d = docSummary(a.documents)
        return d.missing ? (
          <span className="inline-flex items-center gap-1.5 text-error"><FileWarning className="size-4" aria-hidden />{d.missing} missing</span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-muted"><FileText className="size-4" aria-hidden />{d.verified} of {d.total} verified</span>
        )
      },
    },
    { key: 'status', header: 'Status', cell: (a) => <StatusFor app={a} /> },
  ]

  return (
    <div>
      <PageHeader
        eyebrow={`Registrar · SY ${SCHOOL.schoolYear}`}
        title="Enrollment queue"
        subtitle="Review online applications, check documents and assign sections."
        actions={<Button icon={<Download className="size-4" />} onClick={() => toast.success('Export ready', 'Enrollment_Applications_2028-01-19.xlsx')}>Export to Excel</Button>}
      />

      <section aria-label="Queue summary" className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Waiting for action" value={pendingCount(applications)} icon={<Inbox className="size-5" />} tone="amber" sub="Pending or changes requested" />
        <StatTile label="Changes requested" value={counts['Changes requested']} icon={<MessageSquareWarning className="size-5" />} tone="error" sub="Waiting on parents" />
        <StatTile label="Approved this month" value={counts.Approved} icon={<UserCheck className="size-5" />} tone="teal" />
        <StatTile label="Enrolled students" value={enrolledNow.toLocaleString()} icon={<Users className="size-5" />} sub={`of ${SCHOOL.totalCapacity.toLocaleString()} seats · ${SCHOOL.totalCapacity - enrolledNow} left`} />
      </section>

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            variant="pill"
            value={status}
            onChange={(v) => setStatus(v as StatusFilter)}
            className="max-w-full overflow-x-auto"
            tabs={[
              { id: 'Pending review', label: 'Pending review', badge: counts['Pending review'] },
              { id: 'Changes requested', label: 'Changes requested', badge: counts['Changes requested'] },
              { id: 'Approved', label: 'Approved', badge: counts.Approved },
              { id: 'all', label: 'All', badge: counts.all },
            ]}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative sm:w-64">
              <span className="sr-only">Search by name or reference</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search name or reference"
                className="h-11 w-full rounded-[10px] border border-line bg-white pr-3 pl-9 text-small text-navy placeholder:text-muted focus:border-navy focus:ring-4 focus:ring-navy/10 focus:outline-none" />
            </label>
            <Select aria-label="Filter by grade level" wrapClassName="sm:w-44" placeholder="All grade levels" options={GRADE_LEVELS} value={grade} onChange={(e) => setGrade(e.target.value)} />
          </div>
        </div>
        <Table
          caption="Enrollment applications"
          columns={columns}
          rows={rows}
          rowKey={(a) => a.id}
          onRowClick={(a) => setOpenId(a.id)}
          loading={loading}
          error={error}
          onRetry={retry}
          rowClassName={(a) => (a.isNew ? 'bg-amber-50/40' : undefined)}
          empty={{
            icon: <ClipboardCheck className="size-6" />,
            title: q || grade ? 'No applications match your filters' : 'All caught up',
            body: q || grade ? 'Try a different name, reference number or grade level.' : 'There are no applications in this list right now.',
            action: (q || grade) ? <Button onClick={() => { setQ(''); setGrade('') }}>Clear filters</Button> : undefined,
          }}
        />
        {!loading && !error && rows.length > 0 && (
          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-small text-muted">
            <span>Showing {rows.length} of {counts[status]} application{counts[status] === 1 ? '' : 's'}</span>
            <span className="hidden sm:inline">Select a row to review</span>
          </div>
        )}
      </Card>

      <ApplicationDrawer app={open} onClose={() => setOpenId(null)} sections={sections} />
    </div>
  )
}

function StatusFor({ app }: { app: Application }) {
  if (app.status === 'Approved') return <Chip tone="success">Approved</Chip>
  if (app.status === 'Changes requested') return <Chip tone="danger">Changes requested</Chip>
  if (app.status === 'Rejected') return <Chip tone="danger">Rejected</Chip>
  return <Chip tone="pending">Pending review</Chip>
}

function ApplicationDrawer({ app, onClose, sections }: { app: Application | null; onClose: () => void; sections: ReturnType<typeof useSectionLoad> }) {
  const approve = useDemo((s) => s.approveApplication)
  const requestChanges = useDemo((s) => s.requestChanges)
  const [section, setSection] = useState('')
  const [changesOpen, setChangesOpen] = useState(false)
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState('')
  const [preview, setPreview] = useState<AppDocument | null>(null)
  const [busy, setBusy] = useState(false)
  const [lastId, setLastId] = useState<string | null>(null)

  if (app && app.id !== lastId) {
    setLastId(app.id)
    const options = sections.filter((s) => s.grade === app.gradeApplied)
    const best = [...options].filter((s) => s.enrolled < s.capacity).sort((a, b) => a.enrolled - b.enrolled)[0]
    setSection(app.assignedSection ?? (best ? sectionLabel(best) : ''))
    setNote('')
    setNoteError('')
  }
  if (!app) return null

  const options = sections.filter((s) => s.grade === app.gradeApplied)
  const missing = app.documents.filter((d) => d.status === 'Missing' && d.key !== 'moral')
  const decided = app.status === 'Approved'

  const doApprove = () => {
    setBusy(true)
    setTimeout(() => {
      approve(app.id, section)
      setBusy(false)
      onClose()
      toast.success(`${app.studentName} approved`, `Assigned to ${section}. SMS and email sent to ${app.guardianName}.`)
    }, 700)
  }
  const doRequest = () => {
    if (note.trim().length < 10) { setNoteError('Tell the parent what to change (at least 10 characters).'); return }
    requestChanges(app.id, note.trim())
    setChangesOpen(false)
    onClose()
    toast.info('Changes requested', `${app.guardianName} will get an SMS and email with your note.`)
  }

  return (
    <>
      <Drawer
        open={!!app && !changesOpen && !preview}
        onClose={onClose}
        width="sm:w-[560px]"
        title={app.studentName}
        subtitle={<span className="flex flex-wrap items-center gap-2">{app.ref} · {app.gradeApplied} · <StatusFor app={app} /></span>}
        footer={
          decided ? (
            <Button onClick={onClose}>Close</Button>
          ) : (
            <>
              <Button variant="secondary" icon={<MessageSquareWarning className="size-4" />} onClick={() => setChangesOpen(true)}>Request changes</Button>
              <Button variant="primary" icon={<CheckCircle2 className="size-4" />} disabled={!section || missing.length > 0} loading={busy} onClick={doApprove}>
                Approve and assign
              </Button>
            </>
          )
        }
      >
        <div className="space-y-6">
          {app.status === 'Changes requested' && app.note && (
            <Banner tone="warning" icon={<MessageSquareWarning className="size-5" />} title="Changes requested from the parent">{app.note}</Banner>
          )}
          {missing.length > 0 && !decided && (
            <Banner tone="error" icon={<AlertTriangle className="size-5" />} title="Required documents are missing">
              Request changes so the parent can upload: {missing.map((m) => m.label).join(', ')}.
            </Banner>
          )}

          <section>
            <h3 className="mb-3 text-small font-semibold tracking-wide text-muted uppercase">Student</h3>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-small">
              {[
                ['Full name', `${app.firstName} ${app.lastName}`],
                ['Date of birth', formatDate(app.birthDate)],
                ['Sex', app.sex],
                ['LRN', app.lrn ?? 'None (new student)'],
                ['Student type', app.studentType],
                ['Previous school', app.previousSchool ?? '—'],
                ['Submitted', formatDateTime(app.submitted)],
              ].map(([k, v]) => (
                <div key={k} className="min-w-0"><dt className="text-caption text-muted">{k}</dt><dd className="break-words text-navy">{v}</dd></div>
              ))}
            </dl>
          </section>

          <section>
            <h3 className="mb-3 text-small font-semibold tracking-wide text-muted uppercase">Parent or guardian</h3>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-small">
              {[
                ['Name', `${app.guardianName} (${app.guardianRelationship})`],
                ['Mobile', app.guardianMobile],
                ['Email', app.guardianEmail],
                ['Address', app.address],
              ].map(([k, v]) => (
                <div key={k} className="min-w-0"><dt className="text-caption text-muted">{k}</dt><dd className="break-words text-navy">{v}</dd></div>
              ))}
            </dl>
          </section>

          <section>
            <h3 className="mb-3 text-small font-semibold tracking-wide text-muted uppercase">Documents</h3>
            <ul className="divide-y divide-line rounded-card border border-line">
              {app.documents.map((d) => (
                <li key={d.key} className="flex items-center gap-3 px-4 py-3">
                  <FileText className={cn('size-5 shrink-0', d.status === 'Missing' ? 'text-error' : 'text-muted')} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-small font-medium text-navy">{d.label}</p>
                    <p className="truncate text-caption text-muted">{d.file ?? 'Not uploaded'}</p>
                  </div>
                  <Chip tone={d.status === 'Verified' ? 'success' : d.status === 'Missing' ? 'danger' : 'pending'}>{d.status}</Chip>
                  {d.file && (
                    <Button size="sm" variant="ghost" aria-label={`View ${d.label}`} className="size-11 px-0" icon={<Eye className="size-4" />} onClick={() => setPreview(d)} />
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-1 text-small font-semibold tracking-wide text-muted uppercase">Section assignment</h3>
            <p className="mb-3 text-small text-muted">Each section holds up to its capacity. Full sections cannot be chosen.</p>
            <fieldset className="grid gap-2" disabled={decided}>
              <legend className="sr-only">Choose a section</legend>
              {options.map((s) => {
                const label = sectionLabel(s)
                const full = s.enrolled >= s.capacity
                const selected = section === label
                const pct = s.enrolled / s.capacity
                return (
                  <label key={s.id} className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-card border p-3 transition-colors duration-150',
                    full && 'cursor-not-allowed opacity-60',
                    selected ? 'border-navy ring-1 ring-navy' : 'border-line hover:border-navy/40',
                  )}>
                    <input type="radio" name="section" className="size-5 accent-navy" checked={selected} disabled={full} onChange={() => setSection(label)} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-small font-semibold text-navy">{label}</span>
                        <span className="tabular text-small font-semibold text-navy">{s.enrolled}/{s.capacity}</span>
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2 text-caption text-muted">
                        <span>Adviser: {s.adviser}</span>
                        <span>{full ? 'Full' : `${s.capacity - s.enrolled} seat${s.capacity - s.enrolled === 1 ? '' : 's'} left`}</span>
                      </span>
                      <ProgressBar value={s.enrolled} max={s.capacity} size="sm" tone={full ? 'error' : pct >= 0.9 ? 'amber' : 'teal'} className="mt-2" />
                    </span>
                  </label>
                )
              })}
            </fieldset>
          </section>
        </div>
      </Drawer>

      <Modal
        open={changesOpen}
        onClose={() => setChangesOpen(false)}
        title="Request changes"
        description={`${app.guardianName} will get your note by SMS and email, and can update the application online.`}
        footer={
          <>
            <Button onClick={() => setChangesOpen(false)}>Back</Button>
            <Button variant="primary" onClick={doRequest}>Send request</Button>
          </>
        }
      >
        <div className="mb-3 flex flex-wrap gap-2">
          {['Upload a clearer copy of the PSA birth certificate.', 'Upload the latest report card (SF9) signed by the previous school.', 'The 2x2 photo must have a white background.'].map((t) => (
            <button key={t} type="button" onClick={() => { setNote(t); setNoteError('') }} className="min-h-9 rounded-full border border-line bg-surface-2 px-3 text-caption font-medium text-navy hover:border-navy/40">
              {t}
            </button>
          ))}
        </div>
        <Textarea label="Note to the parent" required rows={4} value={note} onChange={(e) => { setNote(e.target.value); setNoteError('') }} error={noteError} />
      </Modal>

      <Modal open={!!preview} onClose={() => setPreview(null)} size="lg" title={preview?.label ?? ''} description={`${preview?.file ?? ''} · uploaded with ${app.ref}`}
        footer={<Button onClick={() => setPreview(null)}>Back to application</Button>}>
        <div className="grid place-items-center rounded-[10px] bg-surface p-6">
          <div className="aspect-[1/1.3] w-full max-w-xs rounded-md bg-white p-6 shadow-card">
            <div className="mx-auto h-3 w-2/3 rounded bg-surface" />
            <div className="mx-auto mt-2 h-2 w-1/2 rounded bg-surface" />
            <div className="mt-6 space-y-2">{Array.from({ length: 9 }).map((_, i) => <div key={i} className="h-2 rounded bg-surface" style={{ width: `${70 + ((i * 13) % 30)}%` }} />)}</div>
            <div className="mt-8 ml-auto h-8 w-20 rounded border-2 border-dashed border-line" />
          </div>
          <p className="mt-3 text-caption text-muted">Document preview (sample)</p>
        </div>
      </Modal>
    </>
  )
}

