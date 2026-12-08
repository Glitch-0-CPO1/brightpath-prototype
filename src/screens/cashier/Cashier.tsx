import { useMemo, useState } from "react"
import { AlertTriangle, BellRing, Banknote, CheckCircle2, Download, Globe, Mail, MessageSquare, Printer, Receipt, Search, Send, Wallet, X, UserRound, Users } from 'lucide-react'
import { Banner, Button, Card, CardHeader, Checkbox, Chip, Input, Modal, Select, StatTile, Table, Tabs, toast, type Column } from '../../components'
import { LogoMark, PageHeader } from '../../layouts/Brand'
import { useDemo, balanceOf, nextDueOf } from '../../store/useDemo'
import { STUDENT_DIRECTORY, UNPAID_ACCOUNTS, UNPAID_TOTAL_COUNT, type Payment, type PaymentMethod, type UnpaidAccount } from '../../data/billing'
import { SCHOOL } from '../../data/school'
import { useDemoState } from '../../lib/useDemoState'
import { formatDate, formatDateTime, formatPeso, formatPesoWhole } from '../../lib/format'
import { cn } from '../../lib/cn'

type Tab = 'payments' | 'record' | 'unpaid'

const methodTone = (m: PaymentMethod) => (m === 'GCash' || m === 'Maya' || m === 'Bank transfer' ? 'info' : 'draft')

/** Balances for directory students without a detailed ledger in the demo. */
const MOCK_BALANCE: Record<string, number> = { 's-9': 15600, 's-1': 9000, 's-3': 10400, 's-4': 11000, 's-5': 7400, 's-2': 7200 }

export default function Cashier() {
  const [tab, setTab] = useState<Tab>('payments')
  const payments = useDemo((s) => s.payments)
  const todays = payments.filter((p) => p.date.startsWith(SCHOOL.today))
  const collected = todays.reduce((s, p) => s + p.amount, 0)
  const online = todays.filter((p) => p.recordedBy.startsWith('Online')).length


  return (
    <div>
      <PageHeader
        eyebrow={`Cashier · ${formatDate(SCHOOL.today, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`}
        title="Payments"
        subtitle="Record counter payments, issue receipts and follow up unpaid accounts."
        actions={<Button icon={<Download className="size-4" />} onClick={() => toast.success('Collection report exported', 'Collections_2028-01-19.xlsx')}>Daily collection report</Button>}
      />

      <section aria-label="Today" className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Collected today" value={formatPesoWhole(collected)} icon={<Wallet className="size-5" />} tone="teal" sub={`${todays.length} payments`} />
        <StatTile label="Paid online today" value={online} icon={<Globe className="size-5" />} sub="GCash, Maya and bank" />
        <StatTile label="At the counter" value={todays.length - online} icon={<Banknote className="size-5" />} sub="Cash and check" />
        <StatTile label="Overdue accounts" value={UNPAID_TOTAL_COUNT} icon={<AlertTriangle className="size-5" />} tone="error" sub="Need follow-up" />
      </section>

      <Tabs
        className="mb-6"
        value={tab}
        onChange={(t) => setTab(t as Tab)}
        tabs={[
          { id: 'payments', label: 'Payments', badge: todays.length },
          { id: 'record', label: 'Record payment' },
          { id: 'unpaid', label: 'Unpaid accounts', badge: UNPAID_TOTAL_COUNT },
        ]}
      />

      {tab === 'payments' && <PaymentsTab payments={payments} onRecord={() => setTab('record')} />}
      {tab === 'record' && <RecordTab onDone={() => setTab('payments')} />}
      {tab === 'unpaid' && <UnpaidTab />}
    </div>
  )
}

function PaymentsTab({ payments, onRecord }: { payments: Payment[]; onRecord: () => void }) {
  const { loading, error, empty, retry } = useDemoState()
  const [q, setQ] = useState('')
  const [receipt, setReceipt] = useState<Payment | null>(null)
  const rows = empty ? [] : payments.filter((p) => !q || `${p.studentName} ${p.orNo} ${p.payer} ${p.reference ?? ''}`.toLowerCase().includes(q.toLowerCase()))
  const columns: Column<Payment>[] = [
    {
      key: 'or', header: 'Receipt',
      cell: (p) => (
        <div className="py-1">
          <p className="flex items-center gap-2 font-semibold whitespace-nowrap text-navy">
            {p.orNo}
            {p.isNew && <span className="rounded-full bg-amber px-1.5 py-px text-[10px] font-bold tracking-wide text-white uppercase">New</span>}
          </p>
          <p className="text-caption whitespace-nowrap text-muted">{formatDateTime(p.date)}</p>
        </div>
      ),
    },
    { key: 'student', header: 'Student', cell: (p) => <div><p className="font-medium whitespace-nowrap text-navy">{p.studentName}</p><p className="text-caption whitespace-nowrap text-muted">{p.gradeSection}</p></div> },
    { key: 'applied', header: 'Applied to', hideOnMobile: true, cell: (p) => <span className="text-muted">{p.installment}</span> },
    { key: 'method', header: 'Method', hideOnMobile: true, cell: (p) => <div><Chip tone={methodTone(p.method)} icon={false}>{p.method}</Chip>{p.reference && <p className="mt-0.5 text-caption text-muted">{p.reference}</p>}</div> },
    { key: 'by', header: 'Recorded by', hideOnMobile: true, cell: (p) => <span className="whitespace-nowrap text-muted">{p.recordedBy}</span> },
    { key: 'amount', header: 'Amount', align: 'right', cell: (p) => <span className="tabular font-semibold whitespace-nowrap text-navy">{formatPeso(p.amount)}</span> },
  ]
  return (
    <Card padded={false}>
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-h3 font-semibold text-navy">Recent payments</h2>
          <p className="text-small text-muted">Online payments post here automatically. Select a row to view the receipt.</p>
        </div>
        <label className="relative sm:w-72">
          <span className="sr-only">Search payments</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search student, OR or reference"
            className="h-11 w-full rounded-[10px] border border-line bg-white pr-3 pl-9 text-small text-navy placeholder:text-muted focus:border-navy focus:ring-4 focus:ring-navy/10 focus:outline-none" />
        </label>
      </div>
      <Table
        caption="Recent payments"
        columns={columns}
        rows={rows}
        rowKey={(p) => p.id}
        onRowClick={setReceipt}
        loading={loading}
        error={error}
        onRetry={retry}
        rowClassName={(p) => (p.isNew ? 'bg-amber-50/60' : undefined)}
        empty={{ icon: <Receipt className="size-6" />, title: q ? 'No payments match your search' : 'No payments yet today', body: q ? 'Check the spelling or search by OR number.' : 'Payments recorded at the counter or online will appear here.', action: <Button variant="primary" onClick={onRecord}>Record a payment</Button> }}
      />
      <Modal open={!!receipt} onClose={() => setReceipt(null)} title="Official receipt" description={receipt?.orNo}
        footer={<><Button onClick={() => setReceipt(null)}>Close</Button><Button variant="primary" icon={<Printer className="size-4" />} onClick={() => { toast.success('Sent to printer', receipt?.orNo); setReceipt(null) }}>Print receipt</Button></>}>
        {receipt && <ReceiptPaper p={receipt} />}
      </Modal>
    </Card>
  )
}

function ReceiptPaper({ p, draft }: { p: Pick<Payment, 'orNo' | 'date' | 'studentName' | 'gradeSection' | 'payer' | 'method' | 'reference' | 'amount' | 'installment'>; draft?: boolean }) {
  return (
    <div className={cn('relative rounded-[10px] border border-line bg-white p-5 text-small', draft && 'border-dashed')}>
      <div className="flex items-start justify-between gap-3 border-b border-dashed border-line pb-3">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-8" />
          <div>
            <p className="font-semibold text-navy">Bright Path Academy</p>
            <p className="text-caption text-muted">TIN 000-123-456-000 · Quezon City</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-caption font-semibold tracking-wide text-muted uppercase">{draft ? 'Receipt preview' : 'Official receipt'}</p>
          <p className="font-semibold text-navy">{p.orNo}</p>
          <p className="text-caption text-muted">{formatDateTime(p.date)}</p>
        </div>
      </div>
      <dl className="space-y-1.5 py-3">
        {[
          ['Received from', p.payer || '—'],
          ['Student', p.studentName ? `${p.studentName} · ${p.gradeSection}` : '—'],
          ['Applied to', p.installment || '—'],
          ['Method', `${p.method}${p.reference ? ` · ${p.reference}` : ''}`],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="text-right font-medium text-navy">{v}</dd></div>
        ))}
      </dl>
      <div className="flex items-baseline justify-between rounded-md bg-surface-2 px-3 py-2.5">
        <span className="font-semibold text-navy">Amount</span>
        <span className="tabular text-h3 font-semibold text-navy">{formatPeso(p.amount || 0)}</span>
      </div>
      <p className="mt-3 text-center text-caption text-muted">Received by Liza Villanueva, Cashier</p>
    </div>
  )
}

function RecordTab({ onDone }: { onDone: () => void }) {
  const installments = useDemo((s) => s.installments)
  const orSeq = useDemo((s) => s.orSeq)
  const recordPayment = useDemo((s) => s.recordPayment)
  const [q, setQ] = useState('')
  const [studentId, setStudentId] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('Cash')
  const [reference, setReference] = useState('')
  const [payer, setPayer] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  const results = useMemo(() => (q.trim().length >= 2 ? STUDENT_DIRECTORY.filter((s) => `${s.name} ${s.lrn}`.toLowerCase().includes(q.toLowerCase())) : []), [q])
  const student = STUDENT_DIRECTORY.find((s) => s.id === studentId)
  const ledger = studentId ? installments[studentId] : undefined
  const balance = ledger ? balanceOf(ledger) : studentId ? MOCK_BALANCE[studentId] ?? 0 : 0
  const next = ledger ? nextDueOf(ledger) : undefined

  const pick = (id: string) => {
    const s = STUDENT_DIRECTORY.find((x) => x.id === id)!
    const l = installments[id]
    setStudentId(id)
    setQ('')
    setPayer(s.guardian)
    setAmount(String(l ? nextDueOf(l)?.amount ?? '' : 4500))
    setErrors({})
  }

  const submit = () => {
    const e: Record<string, string> = {}
    const amt = Number(amount)
    if (!studentId) e.student = 'Search for and select a student first.'
    if (!amount || isNaN(amt) || amt <= 0) e.amount = 'Enter an amount greater than ₱0.'
    else if (amt > balance) e.amount = `The amount is more than the balance of ${formatPeso(balance)}.`
    if (method !== 'Cash' && !reference.trim()) e.reference = method === 'Check' ? 'Enter the check number and bank.' : 'Enter the transaction reference number.'
    if (!payer.trim()) e.payer = 'Enter who paid.'
    setErrors(e)
    if (Object.keys(e).length) return
    setBusy(true)
    setTimeout(() => {
      const p = recordPayment({
        studentId: student!.id, studentName: student!.name, gradeSection: student!.gradeSection, payer, method,
        reference: reference || undefined, amount: amt, installment: 'Counter payment',
      })
      setBusy(false)
      toast.success(`Payment recorded · ${p.orNo}`, `${formatPeso(amt)} for ${student!.name}. Balance updated.`)
      onDone()
    }, 700)
  }

  const preview = {
    orNo: `OR-2028-${String(orSeq).padStart(6, '0')}`,
    date: `${SCHOOL.today}T10:00:00`,
    studentName: student?.name ?? '', gradeSection: student?.gradeSection ?? '', payer, method, reference,
    amount: Number(amount) || 0,
    installment: next ? next.label.replace(' of 10', '') : student ? 'Tuition and fees' : '',
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="min-w-0 lg:col-span-3">
        <CardHeader title="Record a counter payment" subtitle="Find the student, enter the amount and post it. The balance updates right away." />
        {!student ? (
          <div className="relative">
            <Input
              label="Student"
              required
              leading={<Search className="size-4" />}
              placeholder="Type a name or LRN, e.g. Santos"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              error={errors.student}
              hint="Search by last name, first name or 12-digit LRN"
              autoComplete="off"
            />
            {q.trim().length >= 2 && (
              <ul className="absolute inset-x-0 top-[76px] z-10 max-h-72 overflow-y-auto rounded-card border border-line bg-white py-1 shadow-pop" role="listbox">
                {results.length === 0 ? (
                  <li className="px-4 py-3 text-small text-muted">No students found for “{q}”.</li>
                ) : results.map((s) => (
                  <li key={s.id}>
                    <button type="button" role="option" aria-selected={false} onClick={() => pick(s.id)} className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-2">
                      <UserRound className="size-4 text-muted" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block text-small font-medium text-navy">{s.name}</span>
                        <span className="block text-caption text-muted">{s.gradeSection} · LRN {s.lrn}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-card border border-line bg-surface-2 p-4">
              <span className="grid size-10 place-items-center rounded-full bg-navy text-small font-semibold text-white">{student.name.split(', ').reverse().map((x) => x[0]).join('')}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-navy">{student.name}</p>
                <p className="text-caption text-muted">{student.gradeSection} · LRN {student.lrn} · Guardian: {student.guardian}</p>
              </div>
              <div className="text-right">
                <p className="text-caption text-muted">Balance</p>
                <p className="tabular font-semibold text-navy">{formatPeso(balance)}</p>
              </div>
              <Button size="sm" variant="ghost" aria-label="Change student" className="size-11 px-0" icon={<X className="size-4" />} onClick={() => setStudentId(null)} />
            </div>
            {next && <p className="text-small text-muted">Next due: <span className="font-medium text-navy">{next.label.replace(' of 10', '')}</span> · {formatPeso(next.amount)} on {formatDate(next.due)}</p>}
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Amount (₱)" required inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} error={errors.amount} />
              <Select label="Payment method" required value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} options={['Cash', 'Check', 'Bank transfer', 'GCash', 'Maya']} />
              <Input label={method === 'Check' ? 'Check number and bank' : 'Reference number'} required={method !== 'Cash'} disabled={method === 'Cash'} placeholder={method === 'Cash' ? 'Not needed for cash' : ''} value={reference} onChange={(e) => setReference(e.target.value)} error={errors.reference} />
              <Input label="Received from" required value={payer} onChange={(e) => setPayer(e.target.value)} error={errors.payer} />
            </div>
          </div>
        )}
        <div className="mt-6 flex justify-end gap-2 border-t border-line pt-5">
          <Button onClick={onDone}>Back</Button>
          <Button variant="primary" icon={<CheckCircle2 className="size-4" />} loading={busy} onClick={submit}>Post payment and issue receipt</Button>
        </div>
      </Card>
      <div className="min-w-0 lg:col-span-2">
        <p className="mb-2 text-small font-semibold text-navy">Receipt preview</p>
        <ReceiptPaper p={preview} draft />
        <p className="mt-2 text-caption text-muted">The OR number is assigned automatically and cannot be edited (BIR rules).</p>
      </div>
    </div>
  )
}

function UnpaidTab() {
  const { loading, error, empty, retry } = useDemoState()
  const reminders = useDemo((s) => s.reminders)
  const sendReminders = useDemo((s) => s.sendReminders)
  const [selected, setSelected] = useState<string[]>([])
  const [target, setTarget] = useState<string[] | null>(null)
  const [sms, setSms] = useState(true)
  const [email, setEmail] = useState(true)
  const [busy, setBusy] = useState(false)
  const rows = empty ? [] : UNPAID_ACCOUNTS
  const allOn = rows.length > 0 && selected.length === rows.length

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const send = () => {
    if (!target) return
    setBusy(true)
    setTimeout(() => {
      const ch = [sms && 'SMS', email && 'email'].filter(Boolean) as string[]
      sendReminders(target, ch)
      setBusy(false)
      toast.success(`Reminder sent to ${target.length} guardian${target.length === 1 ? '' : 's'}`, `By ${ch.join(' and ')}. Logged in the audit trail.`)
      setTarget(null)
      setSelected([])
    }, 800)
  }

  const columns: Column<UnpaidAccount>[] = [
    {
      key: 'sel', header: <input type="checkbox" aria-label="Select all accounts" className="size-5 accent-navy" checked={allOn} onChange={() => setSelected(allOn ? [] : rows.map((r) => r.id))} />,
      className: 'w-12', cell: (a) => <input type="checkbox" aria-label={`Select ${a.studentName}`} className="size-5 accent-navy" checked={selected.includes(a.id)} onChange={() => toggle(a.id)} onClick={(e) => e.stopPropagation()} />,
    },
    { key: 'student', header: 'Student', cell: (a) => <div className="py-1"><p className="font-semibold whitespace-nowrap text-navy">{a.studentName}</p><p className="text-caption whitespace-nowrap text-muted">{a.gradeSection}</p></div> },
    { key: 'guardian', header: 'Guardian', hideOnMobile: true, cell: (a) => <div><p className="text-navy">{a.guardian}</p><p className="text-caption text-muted">{a.mobile}</p></div> },
    { key: 'overdue', header: 'Overdue', align: 'right', cell: (a) => <span className="tabular font-semibold whitespace-nowrap text-error">{formatPeso(a.overdue)}</span> },
    { key: 'balance', header: 'Balance', align: 'right', hideOnMobile: true, cell: (a) => <span className="tabular whitespace-nowrap text-navy">{formatPeso(a.balance)}</span> },
    { key: 'days', header: 'Status', hideOnMobile: true, cell: (a) => <Chip tone="danger">{a.daysOverdue} days overdue</Chip> },
    {
      key: 'reminder', header: 'Last reminder', hideOnMobile: true,
      cell: (a) => reminders[a.id] ? <Chip tone="success">Sent today</Chip> : <span className="whitespace-nowrap text-muted">{a.lastReminder ? formatDate(a.lastReminder, { month: 'short', day: 'numeric' }) : 'Never'}</span>,
    },
    { key: 'act', header: <span className="sr-only">Actions</span>, align: 'right', cell: (a) => <Button size="sm" variant="ghost" icon={<BellRing className="size-4" />} onClick={(e) => { e.stopPropagation(); setTarget([a.id]) }}>Remind</Button> },
  ]

  return (
    <Card padded={false}>
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-h3 font-semibold text-navy">Unpaid accounts</h2>
          <p className="text-small text-muted">{UNPAID_TOTAL_COUNT} accounts with overdue installments · sorted by amount overdue</p>
        </div>
        <div className="flex items-center gap-2">
          {selected.length > 0 && <span className="text-small text-muted">{selected.length} selected</span>}
          <Button variant="primary" icon={<Send className="size-4" />} disabled={selected.length === 0} onClick={() => setTarget(selected)}>Send reminder</Button>
        </div>
      </div>
      {Object.keys(reminders).length > 0 && (
        <div className="border-b border-line px-4 py-3">
          <Banner tone="success" icon={<CheckCircle2 className="size-5" />} title={`${Object.keys(reminders).length} reminder${Object.keys(reminders).length === 1 ? '' : 's'} sent today`}>Guardians were notified by SMS and email.</Banner>
        </div>
      )}
      <Table caption="Unpaid accounts" columns={columns} rows={rows} rowKey={(a) => a.id} onRowClick={(a) => toggle(a.id)} loading={loading} error={error} onRetry={retry}
        rowClassName={(a) => (selected.includes(a.id) ? 'bg-surface' : undefined)}
        empty={{ icon: <Users className="size-6" />, title: 'No overdue accounts', body: 'Every family is up to date with their installments.' }} />
      {!loading && !error && rows.length > 0 && (
        <div className="flex items-center justify-between border-t border-line px-4 py-3 text-small text-muted">
          <span>Showing 1–{rows.length} of {UNPAID_TOTAL_COUNT}</span>
          <span className="flex gap-2"><Button size="sm" disabled>Previous</Button><Button size="sm" onClick={() => toast.info('Page 2 of 9', 'Only the first page is included in this prototype.')}>Next</Button></span>
        </div>
      )}

      <Modal open={!!target} onClose={() => setTarget(null)} title="Send payment reminder"
        description={target ? `${target.length} guardian${target.length === 1 ? '' : 's'} · ${UNPAID_ACCOUNTS.filter((a) => target.includes(a.id)).map((a) => a.guardian).slice(0, 3).join(', ')}${target.length > 3 ? '…' : ''}` : ''}
        footer={<><Button onClick={() => setTarget(null)}>Back</Button><Button variant="primary" icon={<Send className="size-4" />} loading={busy} disabled={!sms && !email} onClick={send}>Send now</Button></>}>
        <div className="space-y-4">
          <div>
            <p className="mb-1 text-small font-medium text-navy">Send by</p>
            <Checkbox checked={sms} onChange={setSms} label={<span className="inline-flex items-center gap-1.5"><MessageSquare className="size-4 text-muted" aria-hidden />SMS</span>} />
            <Checkbox checked={email} onChange={setEmail} label={<span className="inline-flex items-center gap-1.5"><Mail className="size-4 text-muted" aria-hidden />Email</span>} />
            {!sms && !email && <p className="mt-1 text-caption text-error" role="alert">Choose at least one channel.</p>}
          </div>
          <div className="rounded-[10px] border border-line bg-surface-2 p-4 text-small">
            <p className="text-caption font-semibold tracking-wide text-muted uppercase">Message preview</p>
            <p className="mt-2 text-navy">
              Bright Path Academy: Good day! This is a reminder that {target && target.length === 1 ? `${UNPAID_ACCOUNTS.find((a) => a.id === target[0])?.studentName.split(', ').reverse().join(' ')}’s` : 'your child’s'} tuition installment of {target && target.length === 1 ? formatPeso(UNPAID_ACCOUNTS.find((a) => a.id === target[0])!.overdue) : '[amount]'} is overdue. Pay via GCash, Maya or bank transfer in the BrightPath Connect portal, or at the cashier. Thank you.
            </p>
          </div>
        </div>
      </Modal>
    </Card>
  )
}
