import { useDemo, balanceOf, nextDueOf } from '../store/useDemo'
import { CHILDREN } from '../data/people'
import { MARIA_GRADES, JOSE_GRADES, MATH_SHEET_MAX, type SubjectGrades } from '../data/grades'
import { QUARTERS, type Quarter } from '../data/school'
import { computeRow, WEIGHTS } from './grading'

export interface SubjectRow { subject: string; teacher: string; q: Partial<Record<Quarter, number>>; final?: number }

/** Grades as the portal shows them: only quarters released by the Registrar. */
export function useChildGrades(childId: string) {
  const released = useDemo((s) => s.released)
  const sheet = useDemo((s) => s.mathSheet)
  const sheetStatus = useDemo((s) => s.mathSheetStatus)

  const base: SubjectGrades[] = childId === 'stu-jose' ? JOSE_GRADES : MARIA_GRADES
  const rows: SubjectRow[] = base.map((g) => {
    const q = { ...g.q }
    if (childId === 'stu-maria' && g.subject === 'Mathematics' && sheetStatus === 'Submitted') {
      const r = computeRow(sheet['stu-maria'], MATH_SHEET_MAX, WEIGHTS.mathsci)
      if (r.quarterly !== null) q.Q3 = r.quarterly
    }
    const visible: Partial<Record<Quarter, number>> = {}
    for (const k of Object.keys(q) as Quarter[]) if (released.includes(k)) visible[k] = q[k]
    return { subject: g.subject, teacher: g.teacher, q: visible }
  })

  const average = (quarter: Quarter) => {
    const vals = rows.map((r) => r.q[quarter]).filter((v): v is number => v !== undefined)
    return vals.length === rows.length ? vals.reduce((a, b) => a + b, 0) / vals.length : undefined
  }
  const latestQuarter = [...QUARTERS].reverse().find((q) => average(q.id) !== undefined)?.id
  return { rows, average, latestQuarter, released }
}

export function useChildBilling(childId: string) {
  const all = useDemo((s) => s.installments)
  const list = all[childId] ?? []
  return { installments: list, balance: balanceOf(list), nextDue: nextDueOf(list), paid: list.filter((i) => i.paidOn).reduce((s, i) => s + i.amount, 0) }
}

export function useSelectedChild() {
  const id = useDemo((s) => s.selectedChildId)
  const user = useDemo((s) => s.user)
  // A student only ever sees their own record.
  const childId = user?.role === 'student' ? 'stu-maria' : id
  return CHILDREN.find((c) => c.id === childId) ?? CHILDREN[0]
}

export function daysBetween(fromIso: string, toIso: string) {
  const a = new Date(fromIso.slice(0, 10) + 'T00:00:00')
  const b = new Date(toIso.slice(0, 10) + 'T00:00:00')
  return Math.round((b.getTime() - a.getTime()) / 86400000)
}
