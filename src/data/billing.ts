export interface FeeLine { label: string; amount: number; kind: 'fee' | 'discount' }
export interface Installment { id: string; label: string; due: string; amount: number; paidOn?: string; orNo?: string }
export type PaymentMethod = 'GCash' | 'Maya' | 'Bank transfer' | 'Cash' | 'Check'

export interface Payment {
  id: string
  orNo: string
  date: string // ISO datetime
  studentId: string
  studentName: string
  gradeSection: string
  payer: string
  method: PaymentMethod
  reference?: string
  amount: number
  installment: string
  recordedBy: string
  isNew?: boolean
}

/** Statement of account, SY 2027-2028 (F-08). Maria's net total is ₱54,000. */
export const FEES: Record<string, FeeLine[]> = {
  'stu-maria': [
    { label: 'Tuition fee (Grade 7)', amount: 40000, kind: 'fee' },
    { label: 'Miscellaneous fees', amount: 7500, kind: 'fee' },
    { label: 'Books and learning materials', amount: 5500, kind: 'fee' },
    { label: 'Computer laboratory and technology', amount: 2000, kind: 'fee' },
    { label: 'ID, insurance and athletics', amount: 1000, kind: 'fee' },
    { label: 'Sibling discount (5% of tuition)', amount: -2000, kind: 'discount' },
  ],
  'stu-jose': [
    { label: 'Tuition fee (Grade 4)', amount: 34000, kind: 'fee' },
    { label: 'Miscellaneous fees', amount: 6500, kind: 'fee' },
    { label: 'Books and learning materials', amount: 4800, kind: 'fee' },
    { label: 'Computer laboratory and technology', amount: 1500, kind: 'fee' },
    { label: 'ID, insurance and athletics', amount: 1000, kind: 'fee' },
    { label: 'Sibling discount (5% of tuition)', amount: -1700, kind: 'discount' },
  ],
}

const MONTHS = ['2027-06', '2027-07', '2027-08', '2027-09', '2027-10', '2027-11', '2027-12', '2028-01', '2028-02', '2028-03']
const MONTH_NAMES = ['June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March']

function monthly(prefix: string, down: number, amounts: number[], paidThrough: number, orBase: number): Installment[] {
  const list: Installment[] = [
    { id: `${prefix}-dp`, label: 'Down payment upon enrollment', due: '2027-05-20', amount: down, paidOn: '2027-05-18', orNo: `OR-2027-${String(orBase).padStart(6, '0')}` },
  ]
  amounts.forEach((amt, i) => {
    const paid = i < paidThrough
    list.push({
      id: `${prefix}-${i + 1}`,
      label: `Installment ${i + 1} of 10 · ${MONTH_NAMES[i]}`,
      due: `${MONTHS[i]}-25`,
      amount: amt,
      ...(paid
        ? { paidOn: `${MONTHS[i]}-${20 + (i % 4)}`, orNo: `OR-${MONTHS[i].slice(0, 4)}-${String(orBase + 400 * (i + 1)).padStart(6, '0')}` }
        : {}),
    })
  })
  return list
}

/**
 * Maria: ₱10,000 down + 9 × ₱4,500 + ₱3,500 = ₱54,000. Paid through December.
 * Unpaid: Jan ₱4,500 + Feb ₱4,500 + Mar ₱3,500 = ₱12,500 balance.
 */
export const INSTALLMENTS: Record<string, Installment[]> = {
  'stu-maria': monthly('mar', 10000, [4500, 4500, 4500, 4500, 4500, 4500, 4500, 4500, 4500, 3500], 7, 412),
  'stu-jose': monthly('jos', 8100, [3800, 3800, 3800, 3800, 3800, 3800, 3800, 3800, 3800, 3800], 7, 415),
}

/** Recent payments posted at the cashier (newest first). */
export const SEED_PAYMENTS: Payment[] = [
  { id: 'p1', orNo: 'OR-2028-004811', date: '2028-01-19T10:42:00', studentId: 's-1', studentName: 'Dela Cruz, Juan Carlos', gradeSection: 'Grade 7 – Rizal', payer: 'Rowena Dela Cruz', method: 'Maya', reference: 'MY-88213047', amount: 4500, installment: 'Installment 8 · January', recordedBy: 'Online (auto-posted)' },
  { id: 'p2', orNo: 'OR-2028-004810', date: '2028-01-19T09:58:00', studentId: 's-2', studentName: 'Lim, Sophia', gradeSection: 'Grade 3 – Mabini', payer: 'Henry Lim', method: 'Cash', amount: 3600, installment: 'Installment 8 · January', recordedBy: 'Liza Villanueva' },
  { id: 'p3', orNo: 'OR-2028-004809', date: '2028-01-19T09:31:00', studentId: 's-3', studentName: 'Reyes, Andrei', gradeSection: 'Grade 10 – Luna', payer: 'Marites Reyes', method: 'GCash', reference: 'GC-5520194837', amount: 5200, installment: 'Installment 8 · January', recordedBy: 'Online (auto-posted)' },
  { id: 'p4', orNo: 'OR-2028-004808', date: '2028-01-18T16:12:00', studentId: 's-4', studentName: 'Tan, Chloe', gradeSection: 'Grade 11 – STEM', payer: 'Wilson Tan', method: 'Bank transfer', reference: 'BPI-77120456', amount: 11000, installment: 'Installments 8–9', recordedBy: 'Liza Villanueva' },
  { id: 'p5', orNo: 'OR-2028-004807', date: '2028-01-18T14:47:00', studentId: 's-5', studentName: 'Garcia, Miguel', gradeSection: 'Grade 5 – Bonifacio', payer: 'Lorna Garcia', method: 'Cash', amount: 3700, installment: 'Installment 8 · January', recordedBy: 'Liza Villanueva' },
  { id: 'p6', orNo: 'OR-2028-004806', date: '2028-01-18T11:05:00', studentId: 's-6', studentName: 'Ramos, Angela', gradeSection: 'Grade 7 – Rizal', payer: 'Edgar Ramos', method: 'GCash', reference: 'GC-5519940211', amount: 4500, installment: 'Installment 8 · January', recordedBy: 'Online (auto-posted)' },
  { id: 'p7', orNo: 'OR-2028-004805', date: '2028-01-17T15:30:00', studentId: 's-7', studentName: 'Flores, Daniel', gradeSection: 'Grade 9 – Rizal', payer: 'Jocelyn Flores', method: 'Check', reference: 'MBTC 0048812', amount: 15000, installment: 'Balance in full', recordedBy: 'Liza Villanueva' },
  { id: 'p8', orNo: 'OR-2028-004804', date: '2028-01-17T10:16:00', studentId: 's-8', studentName: 'Aquino, Bianca', gradeSection: 'Kinder – Rosal', payer: 'Ramil Aquino', method: 'Maya', reference: 'MY-88190025', amount: 3200, installment: 'Installment 8 · January', recordedBy: 'Online (auto-posted)' },
]

/** Accounts with overdue installments (84 in total; first page shown). */
export interface UnpaidAccount {
  id: string
  studentName: string
  gradeSection: string
  guardian: string
  mobile: string
  email: string
  overdue: number
  balance: number
  daysOverdue: number
  lastReminder?: string
}

export const UNPAID_ACCOUNTS: UnpaidAccount[] = [
  { id: 'u1', studentName: 'Mercado, Carlo', gradeSection: 'Grade 8 – Luna', guardian: 'Teresa Mercado', mobile: '0918 555 0193', email: 't.mercado@email.example', overdue: 9000, balance: 21500, daysOverdue: 56, lastReminder: '2028-01-05' },
  { id: 'u2', studentName: 'Gomez, Patricia', gradeSection: 'Grade 4 – Bonifacio', guardian: 'Rolando Gomez', mobile: '0927 555 0108', email: 'r.gomez@email.example', overdue: 7600, balance: 15200, daysOverdue: 56 },
  { id: 'u3', studentName: 'Castro, Liam', gradeSection: 'Grade 11 – ABM', guardian: 'Annabelle Castro', mobile: '0917 555 0177', email: 'a.castro@email.example', overdue: 5500, balance: 22000, daysOverdue: 25, lastReminder: '2028-01-10' },
  { id: 'u4', studentName: 'Villareal, Mika', gradeSection: 'Grade 2 – Mabini', guardian: 'Jonathan Villareal', mobile: '0906 555 0121', email: 'j.villareal@email.example', overdue: 3500, balance: 10500, daysOverdue: 25 },
  { id: 'u5', studentName: 'Santiago, Paolo', gradeSection: 'Grade 9 – Jacinto', guardian: 'Grace Santiago', mobile: '0935 555 0166', email: 'g.santiago@email.example', overdue: 10000, balance: 25000, daysOverdue: 87, lastReminder: '2027-12-20' },
  { id: 'u6', studentName: 'Lorenzo, Faith', gradeSection: 'Grade 6 – Mabini', guardian: 'Mario Lorenzo', mobile: '0919 555 0134', email: 'm.lorenzo@email.example', overdue: 3700, balance: 11100, daysOverdue: 25 },
  { id: 'u7', studentName: 'Bernardo, Kian', gradeSection: 'Grade 12 – HUMSS', guardian: 'Susan Bernardo', mobile: '0928 555 0150', email: 's.bernardo@email.example', overdue: 5600, balance: 11200, daysOverdue: 25 },
  { id: 'u8', studentName: 'Pineda, Ella', gradeSection: 'Grade 1 – Bonifacio', guardian: 'Arnold Pineda', mobile: '0916 555 0187', email: 'a.pineda@email.example', overdue: 6800, balance: 13600, daysOverdue: 56, lastReminder: '2028-01-05' },
  { id: 'u9', studentName: 'Uy, Marcus', gradeSection: 'Grade 10 – Rizal', guardian: 'Kenneth Uy', mobile: '0917 555 0112', email: 'k.uy@email.example', overdue: 5200, balance: 15600, daysOverdue: 25 },
  { id: 'u10', studentName: 'Salvador, Jia', gradeSection: 'Kinder – Sampaguita', guardian: 'Diana Salvador', mobile: '0945 555 0173', email: 'd.salvador@email.example', overdue: 3200, balance: 9600, daysOverdue: 25 },
]
export const UNPAID_TOTAL_COUNT = 84

/** Directory for the cashier's student search. */
export const STUDENT_DIRECTORY = [
  { id: 'stu-maria', name: 'Santos, Maria', lrn: '136512070041', gradeSection: 'Grade 7 – Rizal', guardian: 'Elena Santos' },
  { id: 'stu-jose', name: 'Santos, Jose', lrn: '136512100287', gradeSection: 'Grade 4 – Mabini', guardian: 'Elena Santos' },
  { id: 's-9', name: 'Santos, Kevin', lrn: '136512090311', gradeSection: 'Grade 9 – Luna', guardian: 'Roberto Santos' },
  { id: 's-1', name: 'Dela Cruz, Juan Carlos', lrn: '136512070008', gradeSection: 'Grade 7 – Rizal', guardian: 'Rowena Dela Cruz' },
  { id: 's-3', name: 'Reyes, Andrei', lrn: '136512040122', gradeSection: 'Grade 10 – Luna', guardian: 'Marites Reyes' },
  { id: 's-4', name: 'Tan, Chloe', lrn: '136512030077', gradeSection: 'Grade 11 – STEM', guardian: 'Wilson Tan' },
  { id: 's-5', name: 'Garcia, Miguel', lrn: '136512110054', gradeSection: 'Grade 5 – Bonifacio', guardian: 'Lorna Garcia' },
  { id: 's-2', name: 'Lim, Sophia', lrn: '136512130190', gradeSection: 'Grade 3 – Mabini', guardian: 'Henry Lim' },
]
