import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from './components'
import { StaffShell } from './layouts/StaffShell'
import { ParentShell } from './layouts/ParentShell'
import Landing from './screens/Landing'
import Login from './screens/Login'
import ParentDashboard from './screens/parent/Dashboard'
import Enrollment from './screens/parent/Enrollment'
import Grades from './screens/parent/Grades'
import Billing from './screens/parent/Billing'
import PayNow from './screens/parent/PayNow'
import EnrollmentQueue from './screens/registrar/EnrollmentQueue'
import ReportCards from './screens/registrar/ReportCards'
import GradeEncoding from './screens/teacher/GradeEncoding'
import Cashier from './screens/cashier/Cashier'
import AdminDashboard from './screens/admin/AdminDashboard'
import UsersSettings from './screens/admin/UsersSettings'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        <Route element={<ParentShell />}>
          <Route path="/parent" element={<ParentDashboard />} />
          <Route path="/parent/grades" element={<Grades />} />
          <Route path="/parent/billing" element={<Billing />} />
          <Route path="/parent/billing/pay" element={<PayNow />} />
        </Route>
        {/* Enrollment has its own focused layout */}
        <Route path="/parent/enroll" element={<Enrollment />} />

        <Route element={<StaffShell area="teacher" />}>
          <Route path="/teacher/grades" element={<GradeEncoding />} />
        </Route>
        <Route element={<StaffShell area="registrar" />}>
          <Route path="/registrar/enrollments" element={<EnrollmentQueue />} />
          <Route path="/registrar/report-cards" element={<ReportCards />} />
        </Route>
        <Route element={<StaffShell area="cashier" />}>
          <Route path="/cashier" element={<Cashier />} />
        </Route>
        <Route element={<StaffShell area="admin" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UsersSettings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  )
}
