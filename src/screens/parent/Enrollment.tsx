import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Copy, FileDown, Info, Mail, MessageSquare, Pencil, Save, ShieldCheck, Sparkles, X } from 'lucide-react'
import { Banner, Button, Card, Checkbox, Chip, Dropzone, Input, Select, Stepper, Textarea, toast, useToasts } from '../../components'
import { Logo } from '../../layouts/Brand'
import { useDemo, type EnrollmentDraft } from '../../store/useDemo'
import { DOC_TYPES, type Application } from '../../data/applications'
import { GUARDIAN } from '../../data/people'
import { GRADE_LEVELS, SCHOOL } from '../../data/school'
import { formatDate, formatDateTime } from '../../lib/format'
import { cn } from '../../lib/cn'

const STEPS = ['Student info', 'Guardian', 'Documents', 'Review', 'Confirmation']

const emptyDraft = (): EnrollmentDraft => ({
  student: { firstName: '', middleName: '', lastName: 'Santos', birthDate: '', sex: '', gradeLevel: '', studentType: '', lrn: '', previousSchool: '' },
  // Guardian details come from the signed-in parent account
  guardian: { name: GUARDIAN.name, relationship: GUARDIAN.relationship, mobile: GUARDIAN.mobile, email: GUARDIAN.email, address: GUARDIAN.address, occupation: GUARDIAN.occupation },
  documents: { psa: null, card: null, moral: null, photo: null },
  consent: false,
  step: 0,
})

const SAMPLE_STUDENT: EnrollmentDraft['student'] = {
  firstName: 'Gabriel', middleName: 'Reyes', lastName: 'Santos', birthDate: '2021-04-08', sex: 'Male',
  gradeLevel: 'Grade 1', studentType: 'Transferee', lrn: '136512210093', previousSchool: 'Little Explorers Learning Center',
}

type Errors = Record<string, string>

function validate(step: number, d: EnrollmentDraft): Errors {
  const e: Errors = {}
  if (step === 0) {
    const s = d.student
    if (!s.firstName.trim()) e.firstName = 'Enter the student’s first name.'
    if (!s.lastName.trim()) e.lastName = 'Enter the student’s last name.'
    if (!s.birthDate) e.birthDate = 'Enter the date of birth.'
    else if (s.birthDate > '2023-12-31' || s.birthDate < '2005-01-01') e.birthDate = 'Check the date of birth. Students must be at least 4 years old.'
    if (!s.sex) e.sex = 'Choose one.'
    if (!s.gradeLevel) e.gradeLevel = 'Choose the grade level for SY 2027-2028.'
    if (!s.studentType) e.studentType = 'Choose the student type.'
    if (s.studentType && s.studentType !== 'New student') {
      if (!s.lrn) e.lrn = 'Enter the 12-digit Learner Reference Number.'
      else if (!/^\d{12}$/.test(s.lrn.replace(/\s/g, ''))) e.lrn = 'The LRN has exactly 12 digits. You can find it on the report card.'
    }
    if (s.studentType === 'Transferee' && !s.previousSchool.trim()) e.previousSchool = 'Enter the name of the previous school.'
  }
  if (step === 1) {
    const g = d.guardian
    if (!g.name.trim()) e.name = 'Enter the guardian’s full name.'
    if (!g.relationship) e.relationship = 'Choose the relationship to the student.'
    if (!/^(09|\+639)\d{9}$/.test(g.mobile.replace(/[\s-]/g, ''))) e.mobile = 'Enter a mobile number like 0917 555 0142.'
    if (!/^\S+@\S+\.\S+$/.test(g.email)) e.email = 'Enter a valid email address.'
    if (g.address.trim().length < 10) e.address = 'Enter the complete home address.'
  }
  if (step === 2) {
    for (const t of DOC_TYPES) {
      if (!t.required) continue
      if (t.key === 'card' && d.student.gradeLevel === 'Kinder') continue
      if (!d.documents[t.key]) e[t.key] = `Upload the ${t.label} to continue.`
    }
  }
  if (step === 3 && !d.consent) e.consent = 'You need to give consent before we can process the application.'
  return e
}

export default function Enrollment() {
  const [params] = useSearchParams()
  if (params.get('view') === 'status') return <ApplicationStatus />
  return <EnrollmentWizard />
}

function Shell({ children, onExit, exitLabel = 'Save and exit' }: { children: React.ReactNode; onExit: () => void; exitLabel?: string }) {
  return (
    <div className="min-h-screen bg-surface-2">
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[960px] items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <Button variant="ghost" size="sm" icon={<X className="size-4" />} onClick={onExit}>{exitLabel}</Button>
        </div>
      </header>
      <main className="mx-auto max-w-[960px] px-4 py-6 sm:px-6 sm:py-10">{children}</main>
    </div>
  )
}

function EnrollmentWizard() {
  const navigate = useNavigate()
  const savedDraft = useDemo((s) => s.enrollmentDraft)
  const saveDraft = useDemo((s) => s.saveDraft)
  const submitApplication = useDemo((s) => s.submitApplication)
  const [draft, setDraft] = useState<EnrollmentDraft>(() => savedDraft ?? emptyDraft())
  const [resumed] = useState(!!savedDraft)
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState<Application | null>(null)
  const step = submitted ? 4 : draft.step

  const setStep = (n: number) => { useToasts.getState().clear(); setDraft((d) => ({ ...d, step: n })); setErrors({}); setTouched({}); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const upd = <K extends 'student' | 'guardian'>(k: K, field: keyof EnrollmentDraft[K], v: string) =>
    setDraft((d) => ({ ...d, [k]: { ...d[k], [field]: v } }))

  // Inline validation: show an error once a field has been touched (blur) or after Continue.
  const live = useMemo(() => validate(step, draft), [step, draft])
  const err = (k: string) => (touched[k] || errors[k] ? live[k] : undefined)
  const touch = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }))

  const next = () => {
    const e = validate(step, draft)
    setErrors(e)
    if (Object.keys(e).length) {
      toast.error('Please check the highlighted fields', `${Object.keys(e).length} item${Object.keys(e).length > 1 ? 's need' : ' needs'} your attention.`)
      return
    }
    if (step === 3) {
      setSubmitting(true)
      setTimeout(() => {
        const app = submitApplication(draft)
        setSubmitting(false)
        setSubmitted(app)
        window.scrollTo({ top: 0 })
      }, 1100)
      return
    }
    setStep(step + 1)
  }
  const back = () => (step === 0 ? navigate('/parent') : setStep(step - 1))
  const save = () => { saveDraft(draft); toast.success('Draft saved', 'You can continue this application any time from the dashboard.') }
  const exit = () => {
    if (submitted) return navigate('/parent')
    saveDraft(draft)
    toast.info('Draft saved', 'Your application is saved. Continue it any time.')
    navigate('/parent')
  }

  const s = draft.student
  const g = draft.guardian

  return (
    <Shell onExit={exit} exitLabel={submitted ? 'Close' : 'Save and exit'}>
      {!submitted && (
        <div className="mb-6 sm:mb-8">
          <p className="text-caption font-semibold tracking-wide text-muted uppercase">Online enrollment · SY {SCHOOL.schoolYear}</p>
          <h1 className="mt-1 text-h2 font-semibold tracking-tight text-navy sm:text-h1">Enroll a student</h1>
        </div>
      )}
      <Stepper steps={STEPS} current={step} className="mb-6 sm:mb-8" />

      {resumed && step < 4 && (
        <Banner tone="info" icon={<Save className="size-5" />} className="mb-4" title="Continuing your saved draft">
          Last saved {draft.savedAt ? formatDateTime(draft.savedAt) : 'earlier'}.
        </Banner>
      )}

      {step === 0 && (
        <Card>
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-h3 font-semibold text-navy">Student information</h2>
              <p className="text-small text-muted">Enter the details exactly as they appear on the PSA birth certificate.</p>
            </div>
            <Button size="sm" variant="ghost" icon={<Sparkles className="size-4" />} onClick={() => setDraft((d) => ({ ...d, student: SAMPLE_STUDENT }))}>
              Fill sample data
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <Input label="First name" required value={s.firstName} onChange={(e) => upd('student', 'firstName', e.target.value)} onBlur={touch('firstName')} error={err('firstName')} autoComplete="off" />
            <Input label="Middle name" hint="Optional" value={s.middleName} onChange={(e) => upd('student', 'middleName', e.target.value)} />
            <Input label="Last name" required value={s.lastName} onChange={(e) => upd('student', 'lastName', e.target.value)} onBlur={touch('lastName')} error={err('lastName')} />
            <Input label="Date of birth" type="date" required value={s.birthDate} onChange={(e) => upd('student', 'birthDate', e.target.value)} onBlur={touch('birthDate')} error={err('birthDate')} />
            <Select label="Sex" required placeholder="Choose" options={['Female', 'Male']} value={s.sex} onChange={(e) => upd('student', 'sex', e.target.value)} onBlur={touch('sex')} error={err('sex')} />
            <Select label="Grade level" required placeholder="Choose" options={GRADE_LEVELS} value={s.gradeLevel} onChange={(e) => upd('student', 'gradeLevel', e.target.value)} onBlur={touch('gradeLevel')} error={err('gradeLevel')} />
          </div>
          <hr className="my-6 border-line" />
          <div className="grid gap-5 sm:grid-cols-3">
            <Select label="Student type" required placeholder="Choose" options={['New student', 'Transferee', 'Returning']} value={s.studentType} onChange={(e) => upd('student', 'studentType', e.target.value)} onBlur={touch('studentType')} error={err('studentType')} />
            <Input
              label="Learner Reference Number (LRN)"
              required={s.studentType !== 'New student' && !!s.studentType}
              inputMode="numeric"
              maxLength={12}
              hint="12 digits, printed on the report card"
              value={s.lrn}
              onChange={(e) => upd('student', 'lrn', e.target.value.replace(/\D/g, ''))}
              onBlur={touch('lrn')}
              error={err('lrn')}
            />
            <Input label="Previous school" required={s.studentType === 'Transferee'} value={s.previousSchool} onChange={(e) => upd('student', 'previousSchool', e.target.value)} onBlur={touch('previousSchool')} error={err('previousSchool')} />
          </div>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <div className="mb-6">
            <h2 className="text-h3 font-semibold text-navy">Parent or guardian</h2>
            <p className="text-small text-muted">We filled this in from your account. Notices about this application go to this mobile number and email.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Full name" required value={g.name} onChange={(e) => upd('guardian', 'name', e.target.value)} onBlur={touch('name')} error={err('name')} />
            <Select label="Relationship to student" required placeholder="Choose" options={['Mother', 'Father', 'Legal guardian', 'Grandparent', 'Other relative']} value={g.relationship} onChange={(e) => upd('guardian', 'relationship', e.target.value)} onBlur={touch('relationship')} error={err('relationship')} />
            <Input label="Mobile number" required type="tel" inputMode="tel" hint="For SMS notices" value={g.mobile} onChange={(e) => upd('guardian', 'mobile', e.target.value)} onBlur={touch('mobile')} error={err('mobile')} />
            <Input label="Email address" required type="email" value={g.email} onChange={(e) => upd('guardian', 'email', e.target.value)} onBlur={touch('email')} error={err('email')} />
            <div className="sm:col-span-2">
              <Textarea label="Home address" required rows={2} value={g.address} onChange={(e) => upd('guardian', 'address', e.target.value)} onBlur={touch('address')} error={err('address')} />
            </div>
            <Input label="Occupation" hint="Optional" value={g.occupation} onChange={(e) => upd('guardian', 'occupation', e.target.value)} />
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-h3 font-semibold text-navy">Required documents</h2>
              <p className="text-small text-muted">Upload a clear scan or phone photo of each document. The Registrar checks them before approving.</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              icon={<Sparkles className="size-4" />}
              onClick={() => setDraft((d) => ({ ...d, documents: { psa: { name: 'PSA_Birth_Certificate_Gabriel.pdf', size: 1_240_000 }, card: { name: 'SF9_Kinder_2026-2027.pdf', size: 860_000 }, moral: d.documents.moral, photo: { name: 'Gabriel_2x2.jpg', size: 420_000 } } }))}
            >
              Attach sample files
            </Button>
          </div>
          <div className="grid gap-3">
            {DOC_TYPES.map((t) => {
              const optional = !t.required || (t.key === 'card' && s.gradeLevel === 'Kinder')
              return (
                <Dropzone
                  key={t.key}
                  label={`${t.label}${optional ? ' (optional)' : ''}`}
                  required={!optional}
                  value={draft.documents[t.key]}
                  onChange={(f) => setDraft((d) => ({ ...d, documents: { ...d.documents, [t.key]: f } }))}
                  error={errors[t.key] && !draft.documents[t.key] ? errors[t.key] : undefined}
                />
              )
            })}
          </div>
          <p className="mt-4 flex items-start gap-2 text-caption text-muted">
            <ShieldCheck className="size-4 shrink-0 text-teal" aria-hidden />
            Files are encrypted when uploaded and only the Registrar’s office can see them.
          </p>
        </Card>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <ReviewSection title="Student information" onEdit={() => setStep(0)} rows={[
            ['Name', [s.firstName, s.middleName, s.lastName].filter(Boolean).join(' ')],
            ['Date of birth', s.birthDate ? formatDate(s.birthDate, { month: 'long', day: 'numeric', year: 'numeric' }) : '—'],
            ['Sex', s.sex], ['Grade level', `${s.gradeLevel} · SY ${SCHOOL.schoolYear}`], ['Student type', s.studentType],
            ['LRN', s.lrn || 'Not provided'], ['Previous school', s.previousSchool || '—'],
          ]} />
          <ReviewSection title="Parent or guardian" onEdit={() => setStep(1)} rows={[
            ['Name', `${g.name} (${g.relationship})`], ['Mobile', g.mobile], ['Email', g.email], ['Address', g.address],
          ]} />
          <ReviewSection title="Documents" onEdit={() => setStep(2)} rows={DOC_TYPES.map((t) => [t.label, draft.documents[t.key]?.name ?? (t.required ? 'Not uploaded' : 'Not uploaded (optional)')])} />

          <Card className={cn(errors.consent && !draft.consent && 'border-error')}>
            <div className="flex items-start gap-3">
              <span className="hidden size-10 shrink-0 place-items-center rounded-[10px] bg-teal-50 text-teal sm:grid"><ShieldCheck className="size-5" aria-hidden /></span>
              <div className="min-w-0 flex-1">
                <h2 className="flex items-center gap-2 text-h3 font-semibold text-navy"><ShieldCheck className="size-5 text-teal sm:hidden" aria-hidden />Data Privacy Act consent</h2>
                <div className="mt-2 max-h-40 overflow-y-auto rounded-[10px] border border-line bg-surface-2 p-4 text-small text-muted">
                  <p>
                    Bright Path Academy collects the personal information in this form to process enrollment, keep student records, compute grades, bill fees and contact the family.
                    Under the Data Privacy Act of 2012 (RA 10173), the school keeps this information secure, shares it only with authorized staff and with DepEd as required by law,
                    and keeps it only as long as needed.
                  </p>
                  <p className="mt-2">
                    Because the student is a minor, consent must be given by a parent or legal guardian. You may request access to, correction of, or deletion of your data through the
                    school’s Data Protection Officer at dpo@brightpath.example.
                  </p>
                </div>
                <div className="mt-4">
                  <Checkbox
                    checked={draft.consent}
                    onChange={(v) => setDraft((d) => ({ ...d, consent: v }))}
                    error={errors.consent && !draft.consent ? errors.consent : undefined}
                    label={<>As the parent or guardian, I consent to Bright Path Academy processing my child’s personal information as described above, and I confirm the details in this application are true and complete.</>}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {step === 4 && submitted && <Confirmation app={submitted} />}

      {step < 4 && (
        <div className="sticky bottom-0 -mx-4 mt-6 flex items-center gap-3 border-t border-line bg-white/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <Button icon={<ArrowLeft className="size-4" />} onClick={back}>{step === 0 ? 'Cancel' : 'Back'}</Button>
          <Button variant="ghost" icon={<Save className="size-4" />} onClick={save} className="max-sm:hidden">Save draft</Button>
          <Button variant="primary" className="ml-auto" iconRight={step === 3 ? undefined : <ArrowRight className="size-4" />} loading={submitting} onClick={next}>
            {step === 3 ? (submitting ? 'Submitting…' : 'Submit application') : 'Continue'}
          </Button>
        </div>
      )}
      {step < 4 && (
        <div className="mt-3 text-center sm:hidden">
          <button type="button" onClick={save} className="min-h-11 text-small font-semibold text-navy underline-offset-2 hover:underline">Save draft</button>
        </div>
      )}
    </Shell>
  )
}

function ReviewSection({ title, rows, onEdit }: { title: string; rows: Array<[string, string]>; onEdit: () => void }) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-h3 font-semibold text-navy">{title}</h2>
        <Button size="sm" variant="ghost" icon={<Pencil className="size-4" />} onClick={onEdit}>Edit</Button>
      </div>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-caption text-muted">{k}</dt>
            <dd className={cn('text-small break-words text-navy', v === 'Not uploaded' && 'text-error')}>{v || '—'}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function Confirmation({ app }: { app: Application }) {
  const navigate = useNavigate()
  return (
    <Card className="mx-auto max-w-2xl text-center sm:p-10">
      <span className="mx-auto grid size-16 animate-pop-in place-items-center rounded-full bg-teal-50 text-teal"><CheckCircle2 className="size-9" aria-hidden /></span>
      <h1 className="mt-5 text-h2 font-semibold text-navy">Application submitted</h1>
      <p className="mt-2 text-body text-muted">Thank you. We received {app.firstName}’s application for {app.gradeApplied}, SY {SCHOOL.schoolYear}.</p>

      <div className="mx-auto mt-6 max-w-sm rounded-card border border-line bg-surface-2 p-5">
        <p className="text-caption font-semibold tracking-wide text-muted uppercase">Reference number</p>
        <p className="mt-1 text-[28px] leading-9 font-semibold text-navy">{app.ref}</p>
        <button
          type="button"
          onClick={() => { navigator.clipboard?.writeText(app.ref).catch(() => {}); toast.success('Reference number copied') }}
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-amber-700 hover:underline"
        >
          <Copy className="size-4" aria-hidden /> Copy
        </button>
        <div className="mt-2"><Chip tone="pending">Application pending</Chip></div>
      </div>

      <div className="mt-6 flex flex-col items-center justify-center gap-2 text-small text-muted sm:flex-row sm:gap-5">
        <span className="flex items-center gap-1.5"><MessageSquare className="size-4 text-teal" aria-hidden /> SMS sent to {app.guardianMobile}</span>
        <span className="flex items-center gap-1.5"><Mail className="size-4 text-teal" aria-hidden /> Email sent to {app.guardianEmail}</span>
      </div>

      <ol className="mx-auto mt-8 max-w-md space-y-4 text-left">
        {[
          { t: 'Registrar reviews the documents', d: 'Usually within 2 school days.' },
          { t: 'Section assignment and approval', d: 'You get an SMS and email when the application is approved.' },
          { t: 'Pay the down payment', d: 'Pay online in the portal to complete enrollment.' },
        ].map((x, i) => (
          <li key={x.t} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface text-caption font-semibold text-navy">{i + 1}</span>
            <span>
              <span className="block text-small font-semibold text-navy">{x.t}</span>
              <span className="block text-small text-muted">{x.d}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-col-reverse justify-center gap-2 sm:flex-row">
        <Button icon={<FileDown className="size-4" />} onClick={() => toast.success('Application summary downloaded', `${app.ref}_Application.pdf`)}>Download summary (PDF)</Button>
        <Button variant="primary" icon={<ArrowLeft className="size-4" />} onClick={() => navigate('/parent')}>Back to dashboard</Button>
      </div>
    </Card>
  )
}

function ApplicationStatus() {
  const navigate = useNavigate()
  const applications = useDemo((s) => s.applications)
  const app = applications.find((a) => a.guardianName === 'Elena Santos')
  if (!app) {
    return (
      <Shell onExit={() => navigate('/parent')} exitLabel="Close">
        <Card className="text-center">
          <p className="text-body text-muted">No applications yet.</p>
          <Link to="/parent/enroll" className="mt-4 inline-block font-semibold text-amber-700">Start an application</Link>
        </Card>
      </Shell>
    )
  }
  const steps = [
    { t: 'Application submitted', d: formatDateTime(app.submitted), done: true },
    { t: 'Documents reviewed', d: app.status === 'Approved' ? 'All documents verified' : app.status === 'Changes requested' ? 'The Registrar asked for changes' : 'In progress', done: app.status === 'Approved', current: app.status !== 'Approved' },
    { t: 'Approved and assigned a section', d: app.assignedSection ?? 'Waiting', done: app.status === 'Approved' },
  ]
  return (
    <Shell onExit={() => navigate('/parent')} exitLabel="Close">
      <Button variant="ghost" size="sm" icon={<ArrowLeft className="size-4" />} onClick={() => navigate('/parent')} className="mb-4 -ml-3">Back to dashboard</Button>
      <Card className="sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-caption font-semibold tracking-wide text-muted uppercase">Enrollment application · {app.ref}</p>
            <h1 className="mt-1 text-h2 font-semibold text-navy">{app.studentName}</h1>
            <p className="text-small text-muted">{app.gradeApplied} · SY {SCHOOL.schoolYear} · {app.studentType}</p>
          </div>
          {app.status === 'Approved' ? <Chip tone="success">Approved</Chip> : app.status === 'Changes requested' ? <Chip tone="danger">Changes requested</Chip> : <Chip tone="pending">Application pending</Chip>}
        </div>
        {app.status === 'Changes requested' && app.note && (
          <Banner tone="warning" icon={<Info className="size-5" />} className="mt-5" title="Message from the Registrar">{app.note}</Banner>
        )}
        <ol className="mt-8 space-y-6">
          {steps.map((s) => (
            <li key={s.t} className="flex gap-4">
              <span className={cn('grid size-8 shrink-0 place-items-center rounded-full border-2', s.done ? 'border-teal bg-teal text-white' : s.current ? 'border-amber bg-amber-50 text-amber' : 'border-line bg-white text-muted')}>
                {s.done ? <CheckCircle2 className="size-4" aria-hidden /> : <ClipboardCheck className="size-4" aria-hidden />}
              </span>
              <span>
                <span className="block text-small font-semibold text-navy">{s.t}</span>
                <span className="block text-small text-muted">{s.d}</span>
              </span>
            </li>
          ))}
        </ol>
      </Card>
    </Shell>
  )
}
