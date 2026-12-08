export type Role = 'parent' | 'student' | 'teacher' | 'registrar' | 'cashier' | 'admin'

export interface DemoUser { role: Role; name: string; email: string; title: string; initials: string }

export const DEMO_USERS: Record<Role, DemoUser> = {
  parent: { role: 'parent', name: 'Elena Santos', email: 'elena.santos@email.example', title: 'Parent / Guardian', initials: 'ES' },
  student: { role: 'student', name: 'Maria Santos', email: 'maria.santos@students.brightpath.example', title: 'Student · Grade 7 – Rizal', initials: 'MS' },
  teacher: { role: 'teacher', name: 'Ramon Cruz', email: 'ramon.cruz@brightpath.example', title: 'Mathematics Teacher', initials: 'RC' },
  registrar: { role: 'registrar', name: 'Carla Mendoza', email: 'carla.mendoza@brightpath.example', title: 'School Registrar', initials: 'CM' },
  cashier: { role: 'cashier', name: 'Liza Villanueva', email: 'liza.villanueva@brightpath.example', title: 'Cashier', initials: 'LV' },
  admin: { role: 'admin', name: 'Antonio Bautista', email: 'antonio.bautista@brightpath.example', title: 'System Administrator', initials: 'AB' },
}

export const ROLE_HOME: Record<Role, string> = {
  parent: '/parent',
  student: '/parent',
  teacher: '/teacher/grades',
  registrar: '/registrar/enrollments',
  cashier: '/cashier',
  admin: '/admin',
}

export interface Child {
  id: string
  firstName: string
  lastName: string
  fullName: string
  lrn: string
  birthDate: string
  grade: string
  section: string
  sectionId: string
  adviser: string
  initials: string
}

/** Elena Santos's children. Maria is the primary demo student. */
export const CHILDREN: Child[] = [
  {
    id: 'stu-maria', firstName: 'Maria', lastName: 'Santos', fullName: 'Maria Santos', lrn: '136512070041', birthDate: '2015-03-12',
    grade: 'Grade 7', section: 'Rizal', sectionId: 'grade7-rizal', adviser: 'Mr. Ramon Cruz', initials: 'MS',
  },
  {
    id: 'stu-jose', firstName: 'Jose', lastName: 'Santos', fullName: 'Jose Santos', lrn: '136512100287', birthDate: '2018-09-02',
    grade: 'Grade 4', section: 'Mabini', sectionId: 'grade4-mabini', adviser: 'Ms. Celia Ramos', initials: 'JS',
  },
]

export const GUARDIAN = {
  name: 'Elena Santos',
  relationship: 'Mother',
  mobile: '0917 555 0142',
  email: 'elena.santos@email.example',
  address: '27 Kalayaan Avenue, Barangay Pinyahan, Quezon City, Metro Manila 1100',
  occupation: 'Accountant',
}

/** Grade 7 – Rizal class list (38 students, adviser Mr. Ramon Cruz). */
export const G7_RIZAL: Array<{ id: string; name: string; sex: 'F' | 'M' }> = [
  ['Abad, Joshua', 'M'], ['Aguilar, Patricia', 'F'], ['Alcantara, Miguel', 'M'], ['Bautista, Andrea', 'F'],
  ['Castillo, Rafael', 'M'], ['Cruz, Sofia', 'F'], ['Dela Cruz, Juan Carlos', 'M'], ['Del Rosario, Bea', 'F'],
  ['Domingo, Paolo', 'M'], ['Enriquez, Camille', 'F'], ['Fernandez, Gabriel', 'M'], ['Garcia, Isabella', 'F'],
  ['Gonzales, Nathan', 'M'], ['Hernandez, Kyla', 'F'], ['Ignacio, Marco', 'M'], ['Jimenez, Alyssa', 'F'],
  ['Lopez, Christian', 'M'], ['Macaraeg, Danica', 'F'], ['Manalo, Joaquin', 'M'], ['Mendoza, Trisha', 'F'],
  ['Navarro, Elijah', 'M'], ['Ocampo, Janelle', 'F'], ['Pascual, Adrian', 'M'], ['Perez, Nicole', 'F'],
  ['Quiambao, Ethan', 'M'], ['Ramos, Angela', 'F'], ['Reyes, Luis', 'M'], ['Rivera, Hannah', 'F'],
  ['Salazar, Kenneth', 'M'], ['Santos, Maria', 'F'], ['Santiago, Vincent', 'M'], ['Soriano, Erica', 'F'],
  ['Tan, Jerome', 'M'], ['Torres, Rhea', 'F'], ['Valdez, Bryan', 'M'], ['Villanueva, Clarisse', 'F'],
  ['Yap, Daniel', 'M'], ['Zamora, Jasmine', 'F'],
].map(([name, sex], i) => ({ id: name === 'Santos, Maria' ? 'stu-maria' : `g7r-${String(i + 1).padStart(2, '0')}`, name, sex: sex as 'F' | 'M' }))
