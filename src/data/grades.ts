import type { Quarter } from './school'
import { G7_RIZAL } from './people'
import type { Maxes, ScoreRow } from '../lib/grading'

export interface SubjectGrades { subject: string; teacher: string; q: Partial<Record<Quarter, number>> }

/** Maria Santos – Grade 7 – Rizal. Q3 Mathematics comes from Mr. Cruz's grade sheet. */
export const MARIA_GRADES: SubjectGrades[] = [
  { subject: 'Filipino', teacher: 'Ms. Ivy Domingo', q: { Q1: 90, Q2: 91, Q3: 92 } },
  { subject: 'English', teacher: 'Ms. Kris Valdez', q: { Q1: 93, Q2: 92, Q3: 94 } },
  { subject: 'Mathematics', teacher: 'Mr. Ramon Cruz', q: { Q1: 89, Q2: 90 } },
  { subject: 'Science', teacher: 'Mr. Neil Soriano', q: { Q1: 91, Q2: 92, Q3: 91 } },
  { subject: 'Araling Panlipunan', teacher: 'Mr. Arnel Bautista', q: { Q1: 88, Q2: 90, Q3: 89 } },
  { subject: 'Edukasyon sa Pagpapakatao', teacher: 'Ms. Joan Rivera', q: { Q1: 94, Q2: 95, Q3: 95 } },
  { subject: 'Technology and Livelihood Education', teacher: 'Mr. Paul Medina', q: { Q1: 92, Q2: 93, Q3: 92 } },
  { subject: 'MAPEH', teacher: 'Ms. Faith Gomez', q: { Q1: 95, Q2: 94, Q3: 96 } },
]

export const JOSE_GRADES: SubjectGrades[] = [
  { subject: 'Filipino', teacher: 'Ms. Celia Ramos', q: { Q1: 88, Q2: 89, Q3: 90 } },
  { subject: 'English', teacher: 'Ms. Celia Ramos', q: { Q1: 87, Q2: 88, Q3: 88 } },
  { subject: 'Mathematics', teacher: 'Mr. Leo Garcia', q: { Q1: 90, Q2: 91, Q3: 92 } },
  { subject: 'Science', teacher: 'Mr. Leo Garcia', q: { Q1: 86, Q2: 88, Q3: 87 } },
  { subject: 'Araling Panlipunan', teacher: 'Ms. Celia Ramos', q: { Q1: 89, Q2: 90, Q3: 91 } },
  { subject: 'Edukasyon sa Pagpapakatao', teacher: 'Ms. Celia Ramos', q: { Q1: 93, Q2: 94, Q3: 94 } },
  { subject: 'EPP', teacher: 'Mr. Leo Garcia', q: { Q1: 90, Q2: 91, Q3: 90 } },
  { subject: 'MAPEH', teacher: 'Ms. Tess Mercado', q: { Q1: 92, Q2: 93, Q3: 94 } },
]

/** School days and days present per month (F-07). */
export const ATTENDANCE: Record<string, Array<{ month: string; school: number; present: number }>> = {
  'stu-maria': [
    { month: 'Jun', school: 13, present: 13 }, { month: 'Jul', school: 22, present: 22 }, { month: 'Aug', school: 21, present: 20 },
    { month: 'Sep', school: 21, present: 21 }, { month: 'Oct', school: 20, present: 19 }, { month: 'Nov', school: 19, present: 19 },
    { month: 'Dec', school: 12, present: 12 }, { month: 'Jan', school: 13, present: 13 },
  ],
  'stu-jose': [
    { month: 'Jun', school: 13, present: 12 }, { month: 'Jul', school: 22, present: 21 }, { month: 'Aug', school: 21, present: 21 },
    { month: 'Sep', school: 21, present: 20 }, { month: 'Oct', school: 20, present: 20 }, { month: 'Nov', school: 19, present: 18 },
    { month: 'Dec', school: 12, present: 12 }, { month: 'Jan', school: 13, present: 13 },
  ],
}

/* ---------- Mr. Cruz's Mathematics 7 grade sheet, Grade 7 – Rizal, Q3 ---------- */

export const MATH_SHEET_MAX: Maxes = { ww: [20, 20, 25], pt: [50, 50], qa: 50 }
export const MATH_SHEET_LABELS = {
  ww: ['WW1 Quiz: Algebraic expressions', 'WW2 Quiz: Linear equations', 'WW3 Seatwork set'],
  pt: ['PT1 Problem-solving portfolio', 'PT2 Group project: Budget plan'],
  qa: 'Q3 Periodical exam',
}

// deterministic pseudo-random so the sheet is always the same
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

export function seedMathSheet(): Record<string, ScoreRow> {
  const r = rng(20280119)
  const out: Record<string, ScoreRow> = {}
  for (const st of G7_RIZAL) {
    const ability = 0.68 + r() * 0.3 // 68%..98%
    const pick = (max: number) => Math.min(max, Math.max(Math.round(max * 0.5), Math.round(max * (ability + (r() - 0.5) * 0.12))))
    out[st.id] = { ww: MATH_SHEET_MAX.ww.map(pick), pt: MATH_SHEET_MAX.pt.map(pick), qa: pick(MATH_SHEET_MAX.qa) }
  }
  // Maria: strong student, periodical exam not yet encoded (the demo fills it in)
  out['stu-maria'] = { ww: [19, 18, 23], pt: [46, 45], qa: null }
  // One more blank so the "missing scores" validation is visible
  out['g7r-21'] = { ...out['g7r-21'], pt: [out['g7r-21'].pt[0], null] }
  return out
}
