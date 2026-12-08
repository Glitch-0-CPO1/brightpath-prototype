# BrightPath Connect: Clickable High-Fidelity Prototype

Group 1 school project. BrightPath Connect is the student enrollment, grading, billing and parent portal system from our RFP (No. BPA-2026-001) for Bright Path Academy, a private K-12 school in the Philippines (1,200 students, 55 teachers). Source documents are in `docs/` (RFP Word document and the 31-slide presentation). Treat the RFP requirements F-01 to F-16 and P-01 to P-06 as the source of truth.

## Goal
Build a clickable, high-fidelity front-end prototype (no real backend) that we can demo and screenshot for our presentation. It must look professional and trustworthy, not childish.

## Stack
- Vite + React + TypeScript, Tailwind CSS, React Router, Recharts for charts, lucide-react for icons.
- All data is mock data in `src/data/`. No real personal data. Use Filipino sample names, amounts in pesos, dates in school year 2027-2028.
- Responsive: desktop 1440 wide and mobile 390 wide. Parent screens must work well on mobile.

## Design system (use as Tailwind theme tokens)
- Navy #14283F (sidebar, header, primary text). Amber #B45F06 (one primary button per screen). Teal #2F7A6B (success/paid/approved). Surface #EAF0F6. Muted text #5A6B7B. Border #C9D6E2. Error #B3261E. White page background.
- Font Inter. H1 32/40 semibold, H2 24/32, H3 18/28, body 16/24, small 14/20, caption 12/16.
- 8-point spacing grid, 12px radius, cards 24px padding with 1px border, tables 48px rows, subtle shadows, 150-200ms ease-out transitions.
- Status chips: Draft gray, Pending amber, Approved/Paid teal, Overdue/Rejected red. Always include a text label, never color alone.
- Accessibility: WCAG AA contrast, visible focus states, 44px minimum touch targets on mobile.
- Build reusable components first (Button, Input, Select, Stepper, Table, Card, StatTile, Chip, Tabs, Modal, Drawer, Toast, Dropzone, ProgressBar, EmptyState, Skeleton) in `src/components/`.

## Screens (each supports RFP requirements)
1. Login (F-14, F-15): split layout, role selector (Parent, Student, Teacher, Staff), error and loading states.
2. Parent dashboard (F-11): child switcher, stat tiles (latest average, balance P12,500, next due date), recent grades, announcements, quick actions. Mobile bottom tab bar.
3. Online enrollment (F-01, F-02): 5-step stepper (Student info, Guardian, Documents, Review with Data Privacy Act consent, Confirmation with reference number), save draft, inline validation, upload dropzones.
4. Grades and report card (F-05, F-06, F-07, F-11): quarter tabs, grades table, general average, attendance, locked state until registrar approval, PDF download button.
5. Billing and payments (F-08, F-09, F-10): statement of account, installment schedule with chips, Pay now flow (GCash, Maya, bank transfer), success with receipt.
6. Registrar enrollment queue (F-03, F-04): navy sidebar, filters, table, right drawer with documents, section capacity (e.g. 38/40), Approve and Request changes.
7. Teacher grade encoding (F-05): spreadsheet-style grid, automatic quarterly grade, autosave indicator, out-of-range validation, lock deadline banner, Submit grades.
8. Report card preview and release (F-06): class selector, A4 preview, Release to parents modal, bulk generation progress (1,200 of 1,200).
9. Cashier payments (F-09, F-12): student search, record payment form, receipt preview, unpaid accounts tab with Send reminder (SMS/email) and toast.
10. Admin dashboard and reports (F-13, F-16): stat tiles (1,126 of 1,200 enrolled, P2.4M collected, 84 overdue, 23 pending), bar and line charts, export PDF/Excel buttons.
11. Users, roles, settings (F-14, F-15): users table, add user modal, permissions matrix, audit log tab, backup status card.

## Clickable flows (must work start to finish, with Back on every step)
- Flow 1: Parent logs in, opens dashboard, enrolls a student through 5 steps, sees confirmation, returns to dashboard showing an "Application pending" chip.
- Flow 2: Teacher encodes and submits grades, registrar releases report cards, parent sees the released report card.
- Flow 3: Parent pays tuition via GCash, sees receipt, cashier table shows the new payment.
Keep mock state in a small store (Zustand or React context) so these flows update across roles.

## Working rules
- Plan first, then build screens one at a time and run the dev server to check each one visually before moving on.
- Keep data consistent across screens (same student Maria Santos, Grade 7 - Rizal, guardian Elena Santos).
- Add empty, loading and error states for tables and forms.
- Include a `/` landing page that links to each role's entry point so the demo is easy to run live.
- Finish with `npm run build` passing and a README explaining how to run the demo.
