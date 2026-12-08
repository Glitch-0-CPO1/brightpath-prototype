export interface Announcement { id: string; title: string; body: string; date: string; tag: string }

export const ANNOUNCEMENTS: Announcement[] = [
  { id: 'a1', title: 'Q3 report cards out by January 24', body: 'Third-quarter report cards will be released in the portal within 3 days after the Registrar approves the grades.', date: '2028-01-18', tag: 'Academics' },
  { id: 'a2', title: 'Parent-teacher conference, Saturday Jan 29', body: 'Meet your child’s adviser from 8:00 AM to 12:00 NN. Sign up for a time slot with the adviser.', date: '2028-01-15', tag: 'Event' },
  { id: 'a3', title: 'January installment due January 25', body: 'Pay through GCash, Maya or bank transfer in the portal and get your official receipt right away.', date: '2028-01-12', tag: 'Billing' },
  { id: 'a4', title: 'Intramurals 2028 schedule', body: 'Classes end at 12:00 NN from Feb 7 to Feb 9 for the annual intramurals.', date: '2028-01-08', tag: 'Event' },
]

export const CLASS_SCHEDULE: Record<string, Array<{ time: string; subject: string; teacher: string; room: string }>> = {
  'stu-maria': [
    { time: '7:30 – 8:30', subject: 'Mathematics', teacher: 'Mr. Ramon Cruz', room: 'Rm 204' },
    { time: '8:30 – 9:30', subject: 'English', teacher: 'Ms. Kris Valdez', room: 'Rm 204' },
    { time: '9:45 – 10:45', subject: 'Science', teacher: 'Mr. Neil Soriano', room: 'Sci Lab 2' },
    { time: '10:45 – 11:45', subject: 'Filipino', teacher: 'Ms. Ivy Domingo', room: 'Rm 204' },
  ],
  'stu-jose': [
    { time: '7:30 – 8:30', subject: 'English', teacher: 'Ms. Celia Ramos', room: 'Rm 112' },
    { time: '8:30 – 9:30', subject: 'Mathematics', teacher: 'Mr. Leo Garcia', room: 'Rm 112' },
    { time: '9:45 – 10:45', subject: 'Filipino', teacher: 'Ms. Celia Ramos', room: 'Rm 112' },
    { time: '10:45 – 11:45', subject: 'MAPEH', teacher: 'Ms. Tess Mercado', room: 'Gym' },
  ],
}

/** Admin charts (F-13, F-16). Grade-level totals match SECTIONS (1,126 enrolled). */
export const ENROLLMENT_BY_LEVEL = [
  { level: 'K', enrolled: 55, capacity: 60 },
  { level: 'G1', enrolled: 74, capacity: 80 },
  { level: 'G2', enrolled: 69, capacity: 80 },
  { level: 'G3', enrolled: 71, capacity: 80 },
  { level: 'G4', enrolled: 72, capacity: 80 },
  { level: 'G5', enrolled: 70, capacity: 80 },
  { level: 'G6', enrolled: 73, capacity: 80 },
  { level: 'G7', enrolled: 111, capacity: 120 },
  { level: 'G8', enrolled: 105, capacity: 120 },
  { level: 'G9', enrolled: 106, capacity: 120 },
  { level: 'G10', enrolled: 106, capacity: 120 },
  { level: 'G11', enrolled: 108, capacity: 120 },
  { level: 'G12', enrolled: 106, capacity: 120 },
]

/** Monthly collections vs. billed, in millions of pesos. January is month-to-date. */
export const COLLECTIONS = [
  { month: 'May', collected: 11.2, billed: 11.8 },
  { month: 'Jun', collected: 5.6, billed: 6.0 },
  { month: 'Jul', collected: 5.5, billed: 6.0 },
  { month: 'Aug', collected: 5.4, billed: 6.0 },
  { month: 'Sep', collected: 5.6, billed: 6.0 },
  { month: 'Oct', collected: 5.3, billed: 6.0 },
  { month: 'Nov', collected: 5.5, billed: 6.0 },
  { month: 'Dec', collected: 5.2, billed: 6.0 },
  { month: 'Jan', collected: 2.4, billed: 6.0 },
]

export interface AuditEntry { id: string; at: string; user: string; role: string; action: string; target: string; detail?: string }

export const SEED_AUDIT: AuditEntry[] = [
  { id: 'l1', at: '2028-01-19T10:42:00', user: 'System', role: 'Payment gateway', action: 'Payment posted', target: 'Dela Cruz, Juan Carlos', detail: '₱4,500.00 via Maya · OR-2028-004811' },
  { id: 'l2', at: '2028-01-19T09:58:00', user: 'Liza Villanueva', role: 'Cashier', action: 'Payment recorded', target: 'Lim, Sophia', detail: '₱3,600.00 cash · OR-2028-004810' },
  { id: 'l3', at: '2028-01-19T08:15:00', user: 'Ivy Domingo', role: 'Teacher', action: 'Grades submitted', target: 'Filipino 7 · Grade 7 – Rizal · Q3', detail: '38 students' },
  { id: 'l4', at: '2028-01-18T16:40:00', user: 'Kris Valdez', role: 'Teacher', action: 'Grade changed', target: 'English 8 · Grade 8 – Rizal · Q3', detail: 'Mercado, Carlo: 84 → 86 (re-checked PT2)' },
  { id: 'l5', at: '2028-01-18T14:02:00', user: 'Carla Mendoza', role: 'Registrar', action: 'Application approved', target: 'Romero, Isaac', detail: 'Assigned to Grade 1 – Bonifacio' },
  { id: 'l6', at: '2028-01-18T02:00:00', user: 'System', role: 'Backup', action: 'Daily backup completed', target: 'All data', detail: 'Encrypted, 2.3 GB, 6 min 41 s' },
  { id: 'l7', at: '2028-01-17T17:21:00', user: 'Antonio Bautista', role: 'Administrator', action: 'Role changed', target: 'Paul Medina', detail: 'Added Grade 8 adviser access' },
]

export type UserStatus = 'Active' | 'Inactive' | 'Pending invite'
export interface SystemUser { id: string; name: string; email: string; role: string; scope: string; status: UserStatus; lastActive?: string }

export const SEED_USERS: SystemUser[] = [
  { id: 'su1', name: 'Antonio Bautista', email: 'antonio.bautista@brightpath.example', role: 'Administrator', scope: 'Whole school', status: 'Active', lastActive: '2028-01-19T10:50:00' },
  { id: 'su2', name: 'Carla Mendoza', email: 'carla.mendoza@brightpath.example', role: 'Registrar', scope: 'Whole school', status: 'Active', lastActive: '2028-01-19T10:31:00' },
  { id: 'su3', name: 'Rhoda Ilustre', email: 'rhoda.ilustre@brightpath.example', role: 'Registrar', scope: 'Whole school', status: 'Active', lastActive: '2028-01-19T09:12:00' },
  { id: 'su4', name: 'Jerome Cabral', email: 'jerome.cabral@brightpath.example', role: 'Registrar', scope: 'Whole school', status: 'Active', lastActive: '2028-01-18T17:03:00' },
  { id: 'su5', name: 'Liza Villanueva', email: 'liza.villanueva@brightpath.example', role: 'Cashier', scope: 'Billing and payments', status: 'Active', lastActive: '2028-01-19T10:44:00' },
  { id: 'su6', name: 'Ramon Cruz', email: 'ramon.cruz@brightpath.example', role: 'Teacher', scope: 'Mathematics 7 · Adviser, Grade 7 – Rizal', status: 'Active', lastActive: '2028-01-19T07:58:00' },
  { id: 'su7', name: 'Ivy Domingo', email: 'ivy.domingo@brightpath.example', role: 'Teacher', scope: 'Filipino 7 · Adviser, Grade 7 – Luna', status: 'Active', lastActive: '2028-01-19T08:15:00' },
  { id: 'su8', name: 'Kris Valdez', email: 'kris.valdez@brightpath.example', role: 'Teacher', scope: 'English 7–8 · Adviser, Grade 8 – Rizal', status: 'Active', lastActive: '2028-01-18T16:40:00' },
  { id: 'su9', name: 'Neil Soriano', email: 'neil.soriano@brightpath.example', role: 'Teacher', scope: 'Science 7–9 · Adviser, Grade 9 – Rizal', status: 'Active', lastActive: '2028-01-18T15:20:00' },
  { id: 'su10', name: 'Elena Santos', email: 'elena.santos@email.example', role: 'Parent', scope: '2 children', status: 'Active', lastActive: '2028-01-19T07:05:00' },
  { id: 'su11', name: 'Maria Santos', email: 'maria.santos@students.brightpath.example', role: 'Student', scope: 'Grade 7 – Rizal', status: 'Active', lastActive: '2028-01-18T19:40:00' },
  { id: 'su12', name: 'Paul Medina', email: 'paul.medina@brightpath.example', role: 'Teacher', scope: 'TLE 7–8 · Adviser, Grade 8 – Luna', status: 'Active', lastActive: '2028-01-17T17:21:00' },
  { id: 'su13', name: 'Dina Tolentino', email: 'dina.tolentino@brightpath.example', role: 'Teacher', scope: 'AP 10 · Adviser, Grade 10 – Jacinto', status: 'Inactive', lastActive: '2027-12-15T10:00:00' },
]

export const PERMISSION_ROLES = ['Administrator', 'Registrar', 'Cashier', 'Teacher', 'Parent', 'Student'] as const
export type PermLevel = 'full' | 'view' | 'own' | 'none'
export const PERMISSIONS: Array<{ area: string; perms: PermLevel[] }> = [
  { area: 'Student records', perms: ['full', 'full', 'view', 'own', 'own', 'own'] },
  { area: 'Enrollment approval and sections', perms: ['full', 'full', 'none', 'none', 'none', 'none'] },
  { area: 'Grade encoding', perms: ['view', 'view', 'none', 'own', 'none', 'none'] },
  { area: 'Report card release', perms: ['full', 'full', 'none', 'none', 'view', 'view'] },
  { area: 'Fees and billing setup', perms: ['full', 'view', 'full', 'none', 'none', 'none'] },
  { area: 'Payments and receipts', perms: ['view', 'none', 'full', 'none', 'own', 'none'] },
  { area: 'Reports and exports', perms: ['full', 'full', 'view', 'own', 'none', 'none'] },
  { area: 'Users, roles and settings', perms: ['full', 'none', 'none', 'none', 'none', 'none'] },
]
