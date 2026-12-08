# BrightPath Connect: Clickable Prototype

A high-fidelity, front-end-only prototype of **BrightPath Connect**, the enrollment, grading, billing and parent portal system proposed in RFP No. BPA-2026-001 for Bright Path Academy (K-12, 1,200 students, 55 teachers).

There is no backend. All data is mock data (Filipino sample names, peso amounts, School Year 2027-2028) and lives in `src/data/`. Your clicks are saved in the browser's localStorage, so changes carry over from one role to the next during a demo.

**Live demo:** https://glitch-0-cpo1.github.io/brightpath-prototype/

Nothing to install: open the link on a computer or phone. Each visitor's demo data is kept in their own browser, so visitors don't affect each other.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open **http://localhost:5173**. The landing page links to every role and lists the three demo flows.

To build and serve the production version instead:

```bash
npm run build
npm run preview
```

## Demo accounts

Every account is prefilled on the login screen with the password **`brightpath2027`**. You can also skip the login: each card on the landing page signs you in directly.

| Role | Name | Opens at |
|---|---|---|
| Parent | Elena Santos (guardian of Maria and Jose) | `/parent` |
| Student | Maria Santos, Grade 7 – Rizal | `/parent` (student view) |
| Teacher | Mr. Ramon Cruz, Mathematics 7 | `/teacher/grades` |
| Registrar (Staff) | Carla Mendoza | `/registrar/enrollments` |
| Cashier (Staff) | Liza Villanueva | `/cashier` |
| Admin (Staff) | Antonio Bautista | `/admin` |

On the login screen, **Staff** has a second dropdown to choose Registrar, Cashier or Admin. To see the error state, type a wrong password.

To switch roles mid-demo, use the avatar menu (top right), then **Demo hub (switch role)**.

> **Before each presentation:** on the landing page, click **Reset demo data**. This restores the starting state: Q3 Math not yet submitted, no new applications, balance ₱12,500.

## Demo flows

The demo is fixed at **Wednesday, January 19, 2028** (3rd Quarter).

### Flow 1: Parent enrolls a student (F-01, F-02, F-11)

1. On the landing page, click **Start at the login screen**. Leave **Parent** selected, then click **Sign in**.
2. The parent dashboard shows Maria's stat tiles: latest average, a balance of ₱12,500 and the next due date. Click **Enroll a student** (in Quick actions, or the Enroll tab).
3. **Step 1, Student info.** Click **Continue** with the form empty to show the inline validation. Then click **Fill sample data**, which fills in Gabriel Reyes Santos for Grade 1, and click **Continue**.
4. **Step 2, Guardian.** This step is prefilled from Elena's account. Click **Continue**.
5. **Step 3, Documents.** Click **Continue** to show the missing-document errors. Then click **Attach sample files** (or drop files on the dropzones) and click **Continue**.
6. **Step 4, Review.** Each section has an **Edit** link. Tick the **Data Privacy Act of 2012** consent and click **Submit application**.
7. **Step 5, Confirmation.** This shows reference number **BPA-2027-00412** and confirms that an SMS and email were sent. Click **Back to dashboard**.
8. The dashboard now shows Gabriel with an **Application pending** chip.

**Optional extension:** switch to Registrar. In **Enrollment queue**, Gabriel's application appears at the top with a **New** badge. Open it to see the documents and section capacity (e.g. Grade 1 – Mabini 38/40), then click **Approve**. The parent dashboard then shows **Approved**.

You can use **Back** on every step, and **Save draft** keeps your progress.

### Flow 2: Teacher submits grades, registrar releases, parent sees the report card (F-05, F-06, F-07, F-11)

1. Sign in as **Teacher**. The **Grade encoding** sheet for Mathematics 7 · Grade 7 – Rizal opens.
2. Point out the parts of the screen:
   - the lock deadline banner (Friday, Jan 21, 5:00 PM)
   - the autosave indicator
   - the quarterly grade, which is computed automatically from DepEd Order 8 s. 2015 weights
3. Type a score above the maximum (e.g. `60` in a 50-point column). The cell turns red and is flagged as out of range.
4. Click **Submit grades**. Submission is blocked because 2 scores are missing. Click **Go to first** to jump to the first problem.
5. Fill in the missing scores:
   - **Santos, Maria Reyes:** QA = `46`, which gives a Q3 Math grade of 94.
   - **Navarro, Elijah:** PT2 = `41`.
   - Fix the out-of-range cell.
6. Click **Submit grades**, then **Submit and lock**. The sheet locks and shows a success banner.
7. Switch to **Registrar**, then open **Report cards**.
   - The progress bar reads **32 of 32 sections ready**.
   - Preview Maria's A4 report card, using the arrows to page through learners.
8. Click **Release to parents**, confirm the SMS and email options, then click **Generate and release**. The progress bar counts to **1,126 of 1,126** report cards, one per enrolled learner.
9. Switch to **Parent**, then open **Grades**, then the **3rd Quarter** tab. The report card is now released:
   - Math 94
   - General average 92.88

   Click **Download PDF** to show the export button.

Before step 8, the parent's 3rd Quarter tab shows the **locked** state with a timeline ("waiting for Registrar approval").

### Flow 3: Parent pays tuition with GCash, cashier sees it (F-08, F-09, F-10, F-12)

1. Sign in as **Parent**, then open **Billing**. This shows the statement of account, the installment schedule with Paid / Due / Overdue chips, and the balance of **₱12,500**.
2. Click **Pay now**.
3. Choose the amount (the installment due is preselected) and click **Continue**.
4. Choose **GCash**, click **Continue**, then **Pay ₱4,500.00**. The simulated GCash screen appears. Click **Approve payment**.
5. The receipt shows the official receipt number **OR-2028-004812** and the remaining balance **₱8,000**. It has Print, PDF and Back to billing buttons.
6. Switch to **Cashier**. The **Payments** tab shows Maria's GCash payment at the top with a **New** badge. Click the row to open the receipt.

**Also on the Cashier screen:**
- **Record payment** has a student search and a live receipt preview.
- **Unpaid accounts** lets you select rows, click **Send reminder** (SMS/email), and see a toast confirm it was sent.

## Screens and RFP requirements

| # | Screen | Route | Requirements |
|---|---|---|---|
| 1 | Login | `/login` | F-14, F-15 |
| 2 | Parent dashboard | `/parent` | F-11 |
| 3 | Online enrollment (5 steps) | `/parent/enroll` | F-01, F-02 |
| 4 | Grades and report card | `/parent/grades` | F-05, F-06, F-07, F-11 |
| 5 | Billing and payments | `/parent/billing`, `/parent/billing/pay` | F-08, F-09, F-10 |
| 6 | Registrar enrollment queue | `/registrar/enrollments` | F-03, F-04 |
| 7 | Teacher grade encoding | `/teacher/grades` | F-05 |
| 8 | Report card preview and release | `/registrar/report-cards` | F-06 |
| 9 | Cashier payments | `/cashier` | F-09, F-12 |
| 10 | Admin dashboard and reports | `/admin` | F-13, F-16 |
| 11 | Users, roles, settings | `/admin/users` (tabs: users, roles, audit, settings) | F-14, F-15 |

Every screen works at desktop (1440 px) and mobile (390 px) widths. Parent screens use a bottom tab bar on mobile.

## Showing empty, loading and error states

Add `?demo=` to any screen with a table or list:

- `/registrar/enrollments?demo=error`: the error state, with a **Try again** button.
- `/cashier?demo=empty`: the empty state.
- `/admin/users?demo=loading`: skeleton loading rows.

Forms show inline validation errors when you submit them empty. The login screen shows a loading state, and an error state when you enter a wrong password.

## Screenshot scripts (optional)

These scripts use Playwright. Run `npx playwright install chromium` once, and keep `npm run dev` running.

```bash
npm run shots -- parent cashier admin          # route screenshots at 1440 and 390 px
npm run flow1                                  # walk through Flow 1, saving each step
npm run flow2
npm run flow3
```

Images are saved to `screenshots/`. Each flow script resets the demo data first.

## Project structure

```
src/
  components/   Reusable UI: Button, Input, Select, Stepper, Table, Card, StatTile, Chip,
                Tabs, Modal, Drawer, Toast, Dropzone, ProgressBar, EmptyState, Skeleton, Banner
  layouts/      ParentShell (top nav + mobile tab bar), StaffShell (navy sidebar)
  screens/      One folder per role
  data/         Mock data: school, sections, people, grades, billing, applications
  store/        Zustand store that carries the demo flows across roles (saved to localStorage)
  lib/          Formatting, DepEd grade computation, helpers
```

Design tokens (navy `#14283F`, amber `#B45F06`, teal `#2F7A6B`, and others) are defined in `src/index.css` as Tailwind theme values.

## Tech stack

Vite, React 19, TypeScript, Tailwind CSS 4, React Router 7, Zustand, Recharts and lucide-react, with the Inter font.

## Publishing (GitHub Pages)

Every push to `main` rebuilds and republishes the live demo through `.github/workflows/deploy.yml`. The workflow:

1. builds the app with the repository name as the base path,
2. copies `index.html` to `404.html`, so shared links such as `/parent/billing` open correctly.

The publish takes about 2 minutes; progress is on the repository's **Actions** tab. One-time setup: repository **Settings → Pages → Source: GitHub Actions**.

To test a Pages build locally:

```bash
npx vite build --base=/brightpath-prototype/
npx vite preview --base=/brightpath-prototype/
node scripts/pages-check.mjs
```
