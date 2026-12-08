export const SCHOOL = {
  name: 'Bright Path Academy',
  system: 'BrightPath Connect',
  address: '1458 Mabini Street, Barangay San Isidro, Quezon City',
  schoolYear: '2027-2028',
  /** Fixed "today" for the demo so every screen agrees. */
  today: '2028-01-19',
  totalCapacity: 1200,
}

export type Quarter = 'Q1' | 'Q2' | 'Q3' | 'Q4'
export const QUARTERS: Array<{ id: Quarter; label: string; range: string; ends: string }> = [
  { id: 'Q1', label: '1st Quarter', range: 'Jun 14 – Aug 13, 2027', ends: '2027-08-13' },
  { id: 'Q2', label: '2nd Quarter', range: 'Aug 16 – Oct 22, 2027', ends: '2027-10-22' },
  { id: 'Q3', label: '3rd Quarter', range: 'Oct 25, 2027 – Jan 14, 2028', ends: '2028-01-14' },
  { id: 'Q4', label: '4th Quarter', range: 'Jan 17 – Mar 31, 2028', ends: '2028-03-31' },
]
/** Quarter currently being encoded by teachers. */
export const ACTIVE_QUARTER: Quarter = 'Q3'
export const GRADE_LOCK_DEADLINE = 'Friday, Jan 21, 2028 at 5:00 PM'

export const GRADE_LEVELS = ['Kinder', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']

export interface Section { id: string; grade: string; name: string; adviser: string; enrolled: number; capacity: number }

const S = (grade: string, name: string, adviser: string, enrolled: number, capacity = 40): Section => ({
  id: `${grade.replace(/\s/g, '').toLowerCase()}-${name.toLowerCase()}`,
  grade, name, adviser, enrolled, capacity,
})

/** 32 sections, 1,126 enrolled of 1,200 capacity. */
export const SECTIONS: Section[] = [
  S('Kinder', 'Sampaguita', 'Ms. Joy Dizon', 28, 30),
  S('Kinder', 'Rosal', 'Ms. Pia Robles', 27, 30),
  S('Grade 1', 'Mabini', 'Ms. Ana Lim', 38),
  S('Grade 1', 'Bonifacio', 'Ms. Grace Torres', 36),
  S('Grade 2', 'Mabini', 'Mr. Ben Ramos', 35),
  S('Grade 2', 'Bonifacio', 'Ms. Lea Navarro', 34),
  S('Grade 3', 'Mabini', 'Ms. Rose Aquino', 36),
  S('Grade 3', 'Bonifacio', 'Ms. Nina Flores', 35),
  S('Grade 4', 'Mabini', 'Ms. Celia Ramos', 37),
  S('Grade 4', 'Bonifacio', 'Mr. Leo Garcia', 35),
  S('Grade 5', 'Mabini', 'Ms. Tess Mercado', 36),
  S('Grade 5', 'Bonifacio', 'Mr. Dan Castro', 34),
  S('Grade 6', 'Mabini', 'Ms. May Santiago', 37),
  S('Grade 6', 'Bonifacio', 'Mr. Jun Pascual', 36),
  S('Grade 7', 'Rizal', 'Mr. Ramon Cruz', 38),
  S('Grade 7', 'Luna', 'Ms. Ivy Domingo', 37),
  S('Grade 7', 'Jacinto', 'Mr. Arnel Bautista', 36),
  S('Grade 8', 'Rizal', 'Ms. Kris Valdez', 36),
  S('Grade 8', 'Luna', 'Mr. Paul Medina', 35),
  S('Grade 8', 'Jacinto', 'Ms. Joan Rivera', 34),
  S('Grade 9', 'Rizal', 'Mr. Neil Soriano', 36),
  S('Grade 9', 'Luna', 'Ms. Faith Gomez', 35),
  S('Grade 9', 'Jacinto', 'Mr. Rey Salazar', 35),
  S('Grade 10', 'Rizal', 'Ms. Hazel Cortez', 35),
  S('Grade 10', 'Luna', 'Mr. Vic Manalo', 34),
  S('Grade 10', 'Jacinto', 'Ms. Dina Tolentino', 36),
  S('Grade 11', 'STEM', 'Mr. Carlo Javier', 40),
  S('Grade 11', 'ABM', 'Ms. Rica Ocampo', 33),
  S('Grade 11', 'HUMSS', 'Ms. Mae Lopez', 35),
  S('Grade 12', 'STEM', 'Mr. Jay Evangelista', 39),
  S('Grade 12', 'ABM', 'Ms. Lyn Aguilar', 35),
  S('Grade 12', 'HUMSS', 'Mr. Edwin Morales', 33),
]

export const sectionLabel = (s: Pick<Section, 'grade' | 'name'>) => `${s.grade} – ${s.name}`
export const ENROLLED_TOTAL = SECTIONS.reduce((n, s) => n + s.enrolled, 0)
