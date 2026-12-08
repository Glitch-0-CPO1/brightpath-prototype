export type AppStatus = 'Pending review' | 'Changes requested' | 'Approved' | 'Rejected'
export type DocStatus = 'Verified' | 'For review' | 'Missing'

export interface AppDocument { key: string; label: string; file?: string; status: DocStatus }

export interface Application {
  id: string
  ref: string
  submitted: string // ISO
  studentName: string
  firstName: string
  lastName: string
  birthDate: string
  sex: 'Female' | 'Male'
  lrn?: string
  gradeApplied: string
  studentType: 'New student' | 'Transferee' | 'Returning'
  previousSchool?: string
  guardianName: string
  guardianRelationship: string
  guardianMobile: string
  guardianEmail: string
  address: string
  documents: AppDocument[]
  status: AppStatus
  assignedSection?: string
  note?: string
  isNew?: boolean
}

export const DOC_TYPES = [
  { key: 'psa', label: 'PSA birth certificate', required: true },
  { key: 'card', label: 'Report card (SF9 / Form 138)', required: true },
  { key: 'moral', label: 'Certificate of good moral character', required: false },
  { key: 'photo', label: '2x2 ID photo', required: true },
]

const docs = (missing: string[] = [], review: string[] = []): AppDocument[] =>
  DOC_TYPES.map((d) => ({
    key: d.key,
    label: d.label,
    status: missing.includes(d.key) ? 'Missing' : review.includes(d.key) ? 'For review' : 'Verified',
    file: missing.includes(d.key) ? undefined : `${d.key}_scan.pdf`,
  }))

type Seed = [first: string, last: string, sex: 'Female' | 'Male', grade: string, type: Application['studentType'], guardian: string, submitted: string, prev?: string]

const seeds: Seed[] = [
  ['Andrea', 'Villanueva', 'Female', 'Grade 1', 'Transferee', 'Nora Villanueva', '2028-01-18T15:22:00', 'Little Flower Learning Center'],
  ['Matteo', 'Reyes', 'Male', 'Grade 7', 'Transferee', 'Joel Reyes', '2028-01-18T11:04:00', 'San Roque Elementary School'],
  ['Bianca', 'Tolentino', 'Female', 'Grade 4', 'Transferee', 'Mylene Tolentino', '2028-01-17T19:40:00', 'Holy Spirit School'],
  ['Lucas', 'Fernando', 'Male', 'Kinder', 'New student', 'Patricia Fernando', '2028-01-17T09:12:00'],
  ['Samantha', 'Dizon', 'Female', 'Grade 11', 'Transferee', 'Ricardo Dizon', '2028-01-16T20:55:00', 'Quezon City Science HS'],
  ['Elijah', 'Manalastas', 'Male', 'Grade 2', 'Transferee', 'Karen Manalastas', '2028-01-16T14:31:00', 'Kids Haven School'],
  ['Princess', 'Ocampo', 'Female', 'Grade 8', 'Transferee', 'Arnel Ocampo', '2028-01-15T10:18:00', 'Davao Central HS'],
  ['Zion', 'Cabrera', 'Male', 'Grade 5', 'Transferee', 'Liza Cabrera', '2028-01-14T16:47:00', 'St. Joseph School'],
  ['Hailey', 'Javier', 'Female', 'Grade 3', 'Transferee', 'Mark Javier', '2028-01-14T08:20:00', 'Little Learners Montessori'],
  ['Caleb', 'Panganiban', 'Male', 'Grade 9', 'Transferee', 'Divina Panganiban', '2028-01-13T13:03:00', 'Rizal High School'],
  ['Amara', 'Lacson', 'Female', 'Grade 6', 'Transferee', 'Victor Lacson', '2028-01-12T17:26:00', 'Mother of Grace School'],
  ['Josiah', 'Velasco', 'Male', 'Grade 10', 'Transferee', 'Imelda Velasco', '2028-01-12T09:50:00', 'Marikina Science HS'],
  ['Ysabel', 'Roxas', 'Female', 'Grade 1', 'Transferee', 'Dennis Roxas', '2028-01-11T15:15:00', 'Bright Minds Academy'],
  ['Kairo', 'Mendiola', 'Male', 'Grade 4', 'Transferee', 'Carmela Mendiola', '2028-01-11T10:42:00', 'Our Lady of Peace School'],
  ['Leanne', 'Dimaculangan', 'Female', 'Grade 12', 'Transferee', 'Rodel Dimaculangan', '2028-01-10T14:08:00', 'Batangas National HS'],
  ['Nathaniel', 'Estrada', 'Male', 'Grade 2', 'Transferee', 'Michelle Estrada', '2028-01-10T08:36:00', 'Learning Tree School'],
  ['Chloe', 'Samonte', 'Female', 'Grade 7', 'Transferee', 'Albert Samonte', '2028-01-09T19:21:00', 'Cainta Catholic College'],
  ['Rafael', 'Buenaventura', 'Male', 'Kinder', 'New student', 'Jasmine Buenaventura', '2028-01-08T11:57:00'],
  ['Mikaela', 'De Guzman', 'Female', 'Grade 9', 'Transferee', 'Norberto De Guzman', '2028-01-07T16:34:00', 'Pasig Catholic College'],
  ['Gian', 'Ilagan', 'Male', 'Grade 3', 'Transferee', 'Sheila Ilagan', '2028-01-07T09:09:00', 'St. Paul School'],
  ['Trixie', 'Manuel', 'Female', 'Grade 5', 'Transferee', 'Ronnie Manuel', '2028-01-06T13:45:00', 'Grace Christian School'],
  ['Aiden', 'Sarmiento', 'Male', 'Grade 8', 'Transferee', 'Lovely Sarmiento', '2028-01-05T10:30:00', 'Don Bosco Mandaluyong'],
  ['Pia', 'Valenzuela', 'Female', 'Grade 6', 'Transferee', 'Eric Valenzuela', '2028-01-04T15:52:00', 'Antipolo Christian School'],
  ['Isaac', 'Romero', 'Male', 'Grade 1', 'Transferee', 'Hazel Romero', '2028-01-03T09:00:00', 'Happy Kids School'],
  ['Clarisse', 'Navarro', 'Female', 'Grade 10', 'Transferee', 'Jun Navarro', '2028-01-02T14:20:00', 'Greenhills Academy'],
  ['Joaquin', 'Salonga', 'Male', 'Grade 7', 'Transferee', 'Abigail Salonga', '2027-12-28T10:10:00', 'Lourdes School'],
  ['Nicole', 'Aragon', 'Female', 'Grade 2', 'Transferee', 'Felix Aragon', '2027-12-22T13:13:00', 'Sunshine Montessori'],
]

const APPROVED_SECTION: Record<string, string> = {
  Kinder: 'Kinder – Rosal', 'Grade 1': 'Grade 1 – Bonifacio', 'Grade 2': 'Grade 2 – Bonifacio', 'Grade 7': 'Grade 7 – Luna', 'Grade 10': 'Grade 10 – Jacinto',
}

/**
 * 23 applications awaiting the registrar (21 pending review + 2 waiting on parents),
 * plus 4 already processed.
 */
export const SEED_APPLICATIONS: Application[] = seeds.map(([first, last, sex, grade, type, guardian, submitted, prev], i) => {
  const changes = i === 2 || i === 9
  const status: Application['status'] = i < 23 ? (changes ? 'Changes requested' : 'Pending review') : 'Approved'
  const documents = changes
    ? docs(['card'], ['moral'])
    : i % 4 === 1
      ? docs([], ['card', 'photo'])
      : i % 5 === 3
        ? docs(['moral'], ['card'])
        : docs([], i < 23 ? ['card'] : [])
  return {
    id: `app-${i + 1}`,
    ref: `BPA-2027-${String(411 - i).padStart(5, '0')}`,
    submitted,
    studentName: `${first} ${last}`,
    firstName: first,
    lastName: last,
    birthDate: '2014-05-10',
    sex,
    lrn: type === 'Transferee' ? `1365120${String(70100 + i * 37).slice(0, 5)}` : undefined,
    gradeApplied: grade,
    studentType: type,
    previousSchool: prev,
    guardianName: guardian,
    guardianRelationship: i % 3 === 0 ? 'Father' : 'Mother',
    guardianMobile: `09${17 + (i % 3)} 555 0${String(100 + i).slice(-3)}`,
    guardianEmail: `${guardian.split(' ')[0].toLowerCase()}.${last.toLowerCase().replace(/\s/g, '')}@email.example`,
    address: 'Quezon City, Metro Manila',
    documents,
    status,
    assignedSection: status === 'Approved' ? APPROVED_SECTION[grade] : undefined,
    note: changes ? 'Please upload a clear copy of the latest report card (SF9) signed by the previous school.' : undefined,
  }
})
