/**
 * DepEd Order No. 8, s. 2015 grading (RFP Appendix C).
 * Quarterly grade = transmute( WW% * w1 + PT% * w2 + QA% * w3 )
 */
export interface Weights { ww: number; pt: number; qa: number }

export const WEIGHTS: Record<string, Weights> = {
  languages: { ww: 0.3, pt: 0.5, qa: 0.2 }, // Filipino, English, AP, EsP
  mathsci: { ww: 0.4, pt: 0.4, qa: 0.2 }, // Mathematics, Science
  mapehtle: { ww: 0.2, pt: 0.6, qa: 0.2 }, // MAPEH, TLE
}

/** DepEd transmutation table expressed as a formula. */
export function transmute(initial: number): number {
  if (initial >= 100) return 100
  if (initial >= 60) return 75 + Math.floor((initial - 60) / 1.6)
  return 60 + Math.floor(Math.max(0, initial) / 4)
}

export interface ScoreRow { ww: Array<number | null>; pt: Array<number | null>; qa: number | null }
export interface Maxes { ww: number[]; pt: number[]; qa: number }

const sum = (a: Array<number | null>) => a.reduce<number>((s, v) => s + (v ?? 0), 0)

export function computeRow(row: ScoreRow, max: Maxes, w: Weights) {
  const wwTotal = sum(row.ww)
  const ptTotal = sum(row.pt)
  const wwMax = max.ww.reduce((s, v) => s + v, 0)
  const ptMax = max.pt.reduce((s, v) => s + v, 0)
  const wwPs = (wwTotal / wwMax) * 100
  const ptPs = (ptTotal / ptMax) * 100
  const qaPs = ((row.qa ?? 0) / max.qa) * 100
  const wwWs = wwPs * w.ww
  const ptWs = ptPs * w.pt
  const qaWs = qaPs * w.qa
  const initial = wwWs + ptWs + qaWs
  const complete = row.ww.every((v) => v !== null) && row.pt.every((v) => v !== null) && row.qa !== null
  const invalid =
    row.ww.some((v, i) => v !== null && (v < 0 || v > max.ww[i])) ||
    row.pt.some((v, i) => v !== null && (v < 0 || v > max.pt[i])) ||
    (row.qa !== null && (row.qa < 0 || row.qa > max.qa))
  return { wwTotal, ptTotal, wwWs, ptWs, qaWs, initial, quarterly: complete && !invalid ? transmute(initial) : null, complete, invalid }
}

export function descriptor(g: number) {
  if (g >= 90) return 'Outstanding'
  if (g >= 85) return 'Very Satisfactory'
  if (g >= 80) return 'Satisfactory'
  if (g >= 75) return 'Fairly Satisfactory'
  return 'Did Not Meet Expectations'
}
