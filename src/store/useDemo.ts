import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEMO_USERS, CHILDREN, type DemoUser, type Role } from '../data/people'
import { SEED_APPLICATIONS, type Application } from '../data/applications'
import { INSTALLMENTS, SEED_PAYMENTS, type Installment, type Payment, type PaymentMethod } from '../data/billing'
import { seedMathSheet } from '../data/grades'
import { SEED_AUDIT, SEED_USERS, type AuditEntry, type SystemUser } from '../data/misc'
import type { Quarter } from '../data/school'
import type { ScoreRow } from '../lib/grading'
import { formatPeso } from '../lib/format'
import { REPORT_CARD_TOTAL } from '../lib/reportCard'

/** Demo clock: the date is fixed to Jan 19, 2028; the time of day is real. */
export function demoNow() {
  const d = new Date()
  // Keep timestamps within office hours and after the seeded data (11:00 AM – 4:59 PM).
  const hh = String(11 + (d.getHours() % 6)).padStart(2, "0")
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `2028-01-19T${hh}:${mm}:00`
}

export interface EnrollmentDraft {
  student: {
    firstName: string; middleName: string; lastName: string; birthDate: string; sex: string
    gradeLevel: string; studentType: string; lrn: string; previousSchool: string
  }
  guardian: { name: string; relationship: string; mobile: string; email: string; address: string; occupation: string }
  documents: Record<string, { name: string; size: number } | null>
  consent: boolean
  step: number
  savedAt?: string
}

export type SheetStatus = 'Draft' | 'Submitted'

interface DemoState {
  user: DemoUser | null
  selectedChildId: string
  applications: Application[]
  enrollmentDraft: EnrollmentDraft | null
  mathSheet: Record<string, ScoreRow>
  mathSheetStatus: SheetStatus
  mathSheetSubmittedAt?: string
  mathSheetSavedAt?: string
  released: Quarter[]
  q3ReleasedAt?: string
  installments: Record<string, Installment[]>
  payments: Payment[]
  orSeq: number
  reminders: Record<string, string>
  users: SystemUser[]
  audit: AuditEntry[]

  login: (role: Role) => void
  logout: () => void
  selectChild: (id: string) => void
  saveDraft: (d: EnrollmentDraft) => void
  clearDraft: () => void
  submitApplication: (d: EnrollmentDraft) => Application
  approveApplication: (id: string, section: string) => void
  requestChanges: (id: string, note: string) => void
  setScore: (studentId: string, kind: 'ww' | 'pt' | 'qa', index: number, value: number | null) => void
  submitMathSheet: () => void
  releaseReportCards: (q: Quarter) => void
  payOnline: (childId: string, amount: number, method: PaymentMethod, reference: string) => Payment
  recordPayment: (p: Omit<Payment, 'id' | 'orNo' | 'date' | 'isNew' | 'recordedBy'>) => Payment
  sendReminders: (ids: string[], channels: string[]) => void
  addUser: (u: Omit<SystemUser, 'id' | 'status' | 'lastActive'>) => void
  clearNewFlags: () => void
  reset: () => void
}

const initial = () => ({
  user: null as DemoUser | null,
  selectedChildId: CHILDREN[0].id,
  applications: SEED_APPLICATIONS,
  enrollmentDraft: null as EnrollmentDraft | null,
  mathSheet: seedMathSheet(),
  mathSheetStatus: 'Draft' as SheetStatus,
  mathSheetSubmittedAt: undefined as string | undefined,
  mathSheetSavedAt: '2028-01-18T21:14:00' as string | undefined,
  released: ['Q1', 'Q2'] as Quarter[],
  q3ReleasedAt: undefined as string | undefined,
  installments: structuredClone(INSTALLMENTS),
  payments: SEED_PAYMENTS,
  orSeq: 4812,
  reminders: {} as Record<string, string>,
  users: SEED_USERS,
  audit: SEED_AUDIT,
})

let idSeq = 0
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(idSeq++).toString(36)}`

/** Apply an amount to unpaid installments in order; returns new list and a label. */
function applyToInstallments(list: Installment[], amount: number, orNo: string, date: string) {
  let left = amount
  const covered: string[] = []
  const next = list.map((ins) => {
    if (ins.paidOn || left < ins.amount) return ins
    left -= ins.amount
    covered.push(ins.label.split(' · ')[1] ?? ins.label)
    return { ...ins, paidOn: date.slice(0, 10), orNo }
  })
  const unpaid = list.filter((i) => !i.paidOn)
  const label =
    covered.length === 0 ? 'Partial payment'
    : covered.length === unpaid.length ? 'Balance in full'
    : covered.length === 1 ? `Installment ${list.findIndex((i) => !i.paidOn)} · ${covered[0]}`
    : `${covered.length} installments (${covered.join(', ')})`
  return { next, label }
}

export const useDemo = create<DemoState>()(
  persist(
    (set, get) => ({
      ...initial(),

      login: (role) => set({ user: DEMO_USERS[role], selectedChildId: CHILDREN[0].id }),
      logout: () => set({ user: null }),
      selectChild: (id) => set({ selectedChildId: id }),

      saveDraft: (d) => set({ enrollmentDraft: { ...d, savedAt: demoNow() } }),
      clearDraft: () => set({ enrollmentDraft: null }),

      submitApplication: (d) => {
        const n = get().applications.length
        const app: Application = {
          id: uid('app'),
          ref: `BPA-2027-${String(412 + n - 27).padStart(5, '0')}`,
          submitted: demoNow(),
          studentName: `${d.student.firstName} ${d.student.lastName}`.trim(),
          firstName: d.student.firstName,
          lastName: d.student.lastName,
          birthDate: d.student.birthDate,
          sex: d.student.sex === 'Male' ? 'Male' : 'Female',
          lrn: d.student.lrn || undefined,
          gradeApplied: d.student.gradeLevel,
          studentType: (d.student.studentType as Application['studentType']) || 'New student',
          previousSchool: d.student.previousSchool || undefined,
          guardianName: d.guardian.name,
          guardianRelationship: d.guardian.relationship,
          guardianMobile: d.guardian.mobile,
          guardianEmail: d.guardian.email,
          address: d.guardian.address,
          documents: Object.entries(d.documents).map(([key, f]) => ({
            key,
            label: { psa: 'PSA birth certificate', card: 'Report card (SF9 / Form 138)', moral: 'Certificate of good moral character', photo: '2x2 ID photo' }[key] ?? key,
            file: f?.name,
            status: f ? 'For review' : 'Missing',
          })),
          status: 'Pending review',
          isNew: true,
        }
        set((s) => ({
          applications: [app, ...s.applications],
          enrollmentDraft: null,
          audit: [{ id: uid('l'), at: app.submitted, user: d.guardian.name, role: 'Parent', action: 'Application submitted', target: app.studentName, detail: `${app.ref} · ${app.gradeApplied}` }, ...s.audit],
        }))
        return app
      },

      approveApplication: (id, section) =>
        set((s) => {
          const app = s.applications.find((a) => a.id === id)
          return {
            applications: s.applications.map((a) => (a.id === id ? { ...a, status: 'Approved', assignedSection: section, isNew: false, documents: a.documents.map((d) => (d.status === 'For review' ? { ...d, status: 'Verified' } : d)) } : a)),
            audit: [{ id: uid('l'), at: demoNow(), user: 'Carla Mendoza', role: 'Registrar', action: 'Application approved', target: app?.studentName ?? id, detail: `Assigned to ${section}` }, ...s.audit],
          }
        }),

      requestChanges: (id, note) =>
        set((s) => {
          const app = s.applications.find((a) => a.id === id)
          return {
            applications: s.applications.map((a) => (a.id === id ? { ...a, status: 'Changes requested', note, isNew: false } : a)),
            audit: [{ id: uid('l'), at: demoNow(), user: 'Carla Mendoza', role: 'Registrar', action: 'Changes requested', target: app?.studentName ?? id, detail: note }, ...s.audit],
          }
        }),

      setScore: (studentId, kind, index, value) =>
        set((s) => {
          const row = s.mathSheet[studentId]
          const nextRow: ScoreRow =
            kind === 'qa' ? { ...row, qa: value } : { ...row, [kind]: row[kind].map((v, i) => (i === index ? value : v)) }
          return { mathSheet: { ...s.mathSheet, [studentId]: nextRow }, mathSheetSavedAt: demoNow() }
        }),

      submitMathSheet: () =>
        set((s) => ({
          mathSheetStatus: 'Submitted',
          mathSheetSubmittedAt: demoNow(),
          audit: [{ id: uid('l'), at: demoNow(), user: 'Ramon Cruz', role: 'Teacher', action: 'Grades submitted', target: 'Mathematics 7 · Grade 7 – Rizal · Q3', detail: '38 students · locked for editing' }, ...s.audit],
        })),

      releaseReportCards: (q) =>
        set((s) => ({
          released: s.released.includes(q) ? s.released : [...s.released, q],
          q3ReleasedAt: q === 'Q3' ? demoNow() : s.q3ReleasedAt,
          audit: [{ id: uid('l'), at: demoNow(), user: 'Carla Mendoza', role: 'Registrar', action: 'Report cards released', target: `${q} · all sections`, detail: `${REPORT_CARD_TOTAL.toLocaleString()} report cards · SMS and email sent to parents` }, ...s.audit],
        })),

      payOnline: (childId, amount, method, reference) => {
        const s = get()
        const child = CHILDREN.find((c) => c.id === childId)!
        const orNo = `OR-2028-${String(s.orSeq).padStart(6, '0')}`
        const date = demoNow()
        const { next, label } = applyToInstallments(s.installments[childId], amount, orNo, date)
        const payment: Payment = {
          id: uid('pay'), orNo, date, studentId: childId, studentName: `${child.lastName}, ${child.firstName}`,
          gradeSection: `${child.grade} – ${child.section}`, payer: 'Elena Santos', method, reference, amount,
          installment: label, recordedBy: 'Online (auto-posted)', isNew: true,
        }
        set({
          installments: { ...s.installments, [childId]: next },
          payments: [payment, ...s.payments],
          orSeq: s.orSeq + 1,
          audit: [{ id: uid('l'), at: date, user: 'System', role: 'Payment gateway', action: 'Payment posted', target: payment.studentName, detail: `${formatPeso(amount)} via ${method} · ${orNo}` }, ...s.audit],
        })
        return payment
      },

      recordPayment: (p) => {
        const s = get()
        const orNo = `OR-2028-${String(s.orSeq).padStart(6, '0')}`
        const date = demoNow()
        let installments = s.installments
        let installment = p.installment
        if (s.installments[p.studentId]) {
          const r = applyToInstallments(s.installments[p.studentId], p.amount, orNo, date)
          installments = { ...s.installments, [p.studentId]: r.next }
          installment = r.label
        }
        const payment: Payment = { ...p, installment, id: uid('pay'), orNo, date, recordedBy: s.user?.name ?? 'Liza Villanueva', isNew: true }
        set({
          installments,
          payments: [payment, ...s.payments],
          orSeq: s.orSeq + 1,
          audit: [{ id: uid('l'), at: date, user: payment.recordedBy, role: 'Cashier', action: 'Payment recorded', target: p.studentName, detail: `${formatPeso(p.amount)} ${p.method.toLowerCase()} · ${orNo}` }, ...s.audit],
        })
        return payment
      },

      sendReminders: (ids, channels) =>
        set((s) => ({
          reminders: { ...s.reminders, ...Object.fromEntries(ids.map((id) => [id, demoNow()])) },
          audit: [{ id: uid('l'), at: demoNow(), user: s.user?.name ?? 'Liza Villanueva', role: 'Cashier', action: 'Payment reminders sent', target: `${ids.length} account${ids.length === 1 ? '' : 's'}`, detail: channels.join(' and ') }, ...s.audit],
        })),

      addUser: (u) =>
        set((s) => ({
          users: [{ ...u, id: uid('su'), status: 'Pending invite' }, ...s.users],
          audit: [{ id: uid('l'), at: demoNow(), user: 'Antonio Bautista', role: 'Administrator', action: 'User invited', target: u.name, detail: `${u.role} · ${u.email}` }, ...s.audit],
        })),

      clearNewFlags: () => set((s) => ({ payments: s.payments.map((p) => (p.isNew ? { ...p, isNew: false } : p)) })),

      reset: () => set({ ...initial(), user: get().user }),
    }),
    { name: 'brightpath-demo-v1' },
  ),
)

/* ---------- selectors ---------- */

export const balanceOf = (list: Installment[]) => list.filter((i) => !i.paidOn).reduce((s, i) => s + i.amount, 0)
export const nextDueOf = (list: Installment[]) => list.find((i) => !i.paidOn)
export const pendingCount = (apps: Application[]) => apps.filter((a) => a.status === 'Pending review' || a.status === 'Changes requested').length
