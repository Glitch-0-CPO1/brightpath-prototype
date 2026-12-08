import { G7_RIZAL } from '../data/people'
import { MARIA_GRADES, MATH_SHEET_MAX, ATTENDANCE } from '../data/grades'
import { ENROLLED_TOTAL, SECTIONS, type Quarter, type Section } from '../data/school'
import { computeRow, WEIGHTS, type ScoreRow } from './grading'

/** One report card per enrolled learner (1,126). RFP P-06 sizes the target at full capacity: 1,200 in under 15 minutes. */
export const REPORT_CARD_TOTAL = ENROLLED_TOTAL

const JHS_SUBJECTS = MARIA_GRADES.map((g) => g.subject)
const ELEM_SUBJECTS = ['Filipino', 'English', 'Mathematics', 'Science', 'Araling Panlipunan', 'Edukasyon sa Pagpapakatao', 'EPP', 'MAPEH']
const FIRST = ['Andrea', 'Paolo', 'Bea', 'Miguel', 'Camille', 'Joshua', 'Trisha', 'Rafael', 'Nicole', 'Adrian', 'Kyla', 'Marco']
const LAST = ['Reyes', 'Cruz', 'Garcia', 'Mendoza', 'Torres', 'Flores', 'Ramos', 'Aquino', 'Navarro', 'Castillo', 'Lopez', 'Valdez']

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return Math.abs(h)
}

export interface CardData {
  name: string
  lrn: string
  rows: Array<{ subject: string; q: Partial<Record<Quarter, number | 'pending'>> }>
  attendance: Array<{ month: string; school: number; present: number }>
}

export function studentsIn(section: Section) {
  if (section.id === 'grade7-rizal') return G7_RIZAL.map((s) => ({ id: s.id, name: s.name }))
  return Array.from({ length: section.enrolled }, (_, i) => {
    const h = hash(section.id + i)
    return { id: `${section.id}-${i}`, name: `${LAST[h % LAST.length]}, ${FIRST[(h >> 4) % FIRST.length]}` }
  })
}

export function reportCardFor(section: Section, studentId: string, sheet: Record<string, ScoreRow>, mathSubmitted: boolean): CardData {
  const students = studentsIn(section)
  const st = students.find((s) => s.id === studentId) ?? students[0]
  if (st.id === 'stu-maria') {
    const math = computeRow(sheet['stu-maria'], MATH_SHEET_MAX, WEIGHTS.mathsci).quarterly
    return {
      name: 'SANTOS, MARIA REYES',
      lrn: '136512070041',
      rows: MARIA_GRADES.map((g) => ({
        subject: g.subject,
        q: { ...g.q, ...(g.subject === 'Mathematics' ? { Q3: mathSubmitted && math !== null ? math : 'pending' } : {}) },
      })),
      attendance: ATTENDANCE['stu-maria'],
    }
  }
  const h = hash(st.id)
  const base = 80 + (h % 15)
  let mathQ3: number | 'pending' = base
  if (section.id === 'grade7-rizal' && sheet[st.id]) {
    const q = computeRow(sheet[st.id], MATH_SHEET_MAX, WEIGHTS.mathsci).quarterly
    mathQ3 = mathSubmitted && q !== null ? q : 'pending'
  }
  const subjects = section.grade.match(/Grade (7|8|9|10|11|12)/) ? JHS_SUBJECTS : ELEM_SUBJECTS
  return {
    name: st.name.toUpperCase(),
    lrn: `1365120${String(h).slice(0, 5)}`,
    rows: subjects.map((subject, i) => {
      const g = (k: number) => Math.min(99, Math.max(76, base + ((h >> (i + k)) % 7) - 3))
      return { subject, q: { Q1: g(0), Q2: g(1), Q3: subject === 'Mathematics' ? mathQ3 : g(2) } }
    }),
    attendance: ATTENDANCE['stu-maria'].map((m, i) => ({ ...m, present: m.school - ((h >> i) % 3 === 0 ? 1 : 0) })),
  }
}

export const sectionsList = SECTIONS
