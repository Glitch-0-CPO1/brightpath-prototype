import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, FileDown, Landmark, Loader2, Lock, Printer, ShieldCheck, Smartphone, Wallet } from 'lucide-react'
import { Banner, Button, Card, Stepper, toast } from '../../components'
import { LogoMark } from '../../layouts/Brand'
import { useChildBilling, useSelectedChild } from '../../lib/useChildData'
import { useDemo } from '../../store/useDemo'
import type { Payment, PaymentMethod } from '../../data/billing'
import { GUARDIAN } from '../../data/people'
import { SCHOOL } from '../../data/school'
import { formatDate, formatDateTime, formatPeso } from '../../lib/format'
import { cn } from '../../lib/cn'

type Step = 'amount' | 'method' | 'review' | 'authorize' | 'done'
const STEPS = ['Amount', 'Payment method', 'Confirm']

const METHODS: Array<{ id: PaymentMethod; title: string; body: string; icon: typeof Smartphone; fee: string }> = [
  { id: 'GCash', title: 'GCash', body: 'Pay from your GCash wallet', icon: Smartphone, fee: 'No fee' },
  { id: 'Maya', title: 'Maya', body: 'Pay from your Maya wallet', icon: Smartphone, fee: 'No fee' },
  { id: 'Bank transfer', title: 'Bank transfer', body: 'InstaPay or PESONet from your bank app', icon: Landmark, fee: 'Bank fees may apply' },
]

function Choice({ selected, onSelect, children, name }: { selected: boolean; onSelect: () => void; children: React.ReactNode; name: string }) {
  return (
    <label
      className={cn(
        'flex min-h-16 cursor-pointer items-center gap-4 rounded-card border p-4 transition-colors duration-150',
        selected ? 'border-navy bg-white shadow-card ring-1 ring-navy' : 'border-line bg-white hover:border-navy/40',
      )}
    >
      <input type="radio" name={name} checked={selected} onChange={onSelect} className="size-5 shrink-0 accent-navy" />
      {children}
    </label>
  )
}

export default function PayNow() {
  const navigate = useNavigate()
  const child = useSelectedChild()
  const { balance, nextDue } = useChildBilling(child.id)
  const payOnline = useDemo((s) => s.payOnline)
  const [step, setStep] = useState<Step>('amount')
  const [amountKind, setAmountKind] = useState<'next' | 'full'>('next')
  const [method, setMethod] = useState<PaymentMethod>('GCash')
  const [processing, setProcessing] = useState(false)
  const [receipt, setReceipt] = useState<{ payment: Payment; newBalance: number } | null>(null)

  const amount = amountKind === 'next' && nextDue ? nextDue.amount : balance
  const stepIndex = step === 'amount' ? 0 : step === 'method' ? 1 : 2

  if (balance === 0 && !receipt) {
    return (
      <Card className="mx-auto max-w-xl text-center sm:p-10">
        <CheckCircle2 className="mx-auto size-12 text-teal" aria-hidden />
        <h1 className="mt-4 text-h2 font-semibold text-navy">Nothing to pay</h1>
        <p className="mt-2 text-muted">{child.fullName}’s account is fully paid for SY {SCHOOL.schoolYear}.</p>
        <Button className="mt-6" icon={<ArrowLeft className="size-4" />} onClick={() => navigate('/parent/billing')}>Back to billing</Button>
      </Card>
    )
  }

  const authorize = () => {
    setProcessing(true)
    setTimeout(() => {
      const ref = method === 'GCash' ? `GC-${Math.floor(5520000000 + Math.random() * 99999)}` : method === 'Maya' ? `MY-${Math.floor(88220000 + Math.random() * 9999)}` : `IP-${Math.floor(70000000 + Math.random() * 99999)}`
      const payment = payOnline(child.id, amount, method, ref)
      setReceipt({ payment, newBalance: balance - amount })
      setProcessing(false)
      setStep('done')
      window.scrollTo({ top: 0 })
    }, 1600)
  }

  if (step === 'done' && receipt) return <ReceiptView payment={receipt.payment} newBalance={receipt.newBalance} />

  return (
    <div className="mx-auto max-w-3xl">
      <Button variant="ghost" size="sm" className="-ml-3 mb-3" icon={<ArrowLeft className="size-4" />} onClick={() => navigate('/parent/billing')}>Billing and payments</Button>
      <h1 className="text-h2 font-semibold tracking-tight text-navy md:text-h1">Pay tuition</h1>
      <p className="mt-1 mb-6 text-muted">{child.fullName} · {child.grade} – {child.section} · SY {SCHOOL.schoolYear}</p>

      {step !== 'authorize' && <Stepper steps={STEPS} current={stepIndex} className="mb-6" />}

      {step === 'amount' && (
        <Card>
          <h2 className="mb-4 text-h3 font-semibold text-navy">How much would you like to pay?</h2>
          <fieldset className="grid gap-3">
            <legend className="sr-only">Amount</legend>
            {nextDue && (
              <Choice name="amount" selected={amountKind === 'next'} onSelect={() => setAmountKind('next')}>
                <span className="flex-1">
                  <span className="block font-semibold text-navy">Next installment</span>
                  <span className="block text-small text-muted">{nextDue.label.split(' · ')[1]} · due {formatDate(nextDue.due)}</span>
                </span>
                <span className="tabular text-h3 font-semibold text-navy">{formatPeso(nextDue.amount)}</span>
              </Choice>
            )}
            <Choice name="amount" selected={amountKind === 'full'} onSelect={() => setAmountKind('full')}>
              <span className="flex-1">
                <span className="block font-semibold text-navy">Full remaining balance</span>
                <span className="block text-small text-muted">Pays all remaining installments</span>
              </span>
              <span className="tabular text-h3 font-semibold text-navy">{formatPeso(balance)}</span>
            </Choice>
          </fieldset>
        </Card>
      )}

      {step === 'method' && (
        <Card>
          <h2 className="mb-4 text-h3 font-semibold text-navy">Choose a payment method</h2>
          <fieldset className="grid gap-3">
            <legend className="sr-only">Payment method</legend>
            {METHODS.map((m) => (
              <Choice key={m.id} name="method" selected={method === m.id} onSelect={() => setMethod(m.id)}>
                <span className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-surface text-navy"><m.icon className="size-5" aria-hidden /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-navy">{m.title}</span>
                  <span className="block text-small text-muted">{m.body}</span>
                </span>
                <span className="hidden text-caption text-muted sm:block">{m.fee}</span>
              </Choice>
            ))}
          </fieldset>
        </Card>
      )}

      {step === 'review' && (
        <Card>
          <h2 className="mb-4 text-h3 font-semibold text-navy">Confirm your payment</h2>
          <dl className="divide-y divide-line/70 text-small">
            {[
              ['Student', `${child.fullName} · ${child.grade} – ${child.section}`],
              ['Paying for', amountKind === 'next' && nextDue ? `${nextDue.label.replace(' of 10', '')}` : 'Full remaining balance'],
              ['Payment method', method],
              ['Payer', `${GUARDIAN.name} · ${GUARDIAN.mobile}`],
              ['Balance after payment', formatPeso(balance - amount)],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:justify-between sm:gap-6">
                <dt className="text-muted">{k}</dt>
                <dd className="font-medium text-navy sm:text-right">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex items-baseline justify-between rounded-[10px] bg-surface-2 px-4 py-4">
            <span className="font-semibold text-navy">Amount to pay</span>
            <span className="tabular text-h2 font-semibold text-navy">{formatPeso(amount)}</span>
          </div>
          <p className="mt-4 flex items-start gap-2 text-caption text-muted">
            <ShieldCheck className="size-4 shrink-0 text-teal" aria-hidden />
            You will confirm the payment in {method === 'Bank transfer' ? 'your bank app' : `the ${method} app`}. BrightPath Connect never sees your PIN or password.
          </p>
        </Card>
      )}

      {step === 'authorize' && (
        <Card className="mx-auto max-w-md text-center sm:p-8">
          <div className="flex items-center justify-center gap-3 text-muted">
            <LogoMark className="size-9" />
            <ArrowRight className="size-4" aria-hidden />
            <span className="grid size-9 place-items-center rounded-[8px] bg-navy text-white">{method === 'Bank transfer' ? <Landmark className="size-5" aria-hidden /> : <Smartphone className="size-5" aria-hidden />}</span>
          </div>
          <h2 className="mt-5 text-h3 font-semibold text-navy">Approve the payment in {method === 'Bank transfer' ? 'your bank app' : method}</h2>
          <p className="mt-2 text-small text-muted">
            We sent a payment request for <span className="font-semibold text-navy">{formatPeso(amount)}</span> to {method === 'Bank transfer' ? 'your bank' : `${method} account 0917 ••• 0142`}. Approve it there to finish.
          </p>
          <div className="mt-5 rounded-[10px] border border-line bg-surface-2 p-4 text-left text-small">
            <p className="text-caption font-semibold tracking-wide text-muted uppercase">Simulated {method} screen</p>
            <p className="mt-1 font-semibold text-navy">Pay Bright Path Academy</p>
            <p className="text-muted">Merchant ref. {child.lrn.slice(-6)}-{SCHOOL.schoolYear.slice(2, 4)}{SCHOOL.schoolYear.slice(-2)}</p>
            <p className="tabular mt-2 text-h3 font-semibold text-navy">{formatPeso(amount)}</p>
          </div>
          <div className="mt-6 grid gap-2">
            <Button variant="primary" size="lg" fullWidth loading={processing} icon={<Lock className="size-4" />} onClick={authorize}>
              {processing ? 'Confirming payment…' : 'Approve payment'}
            </Button>
            <Button variant="ghost" fullWidth disabled={processing} onClick={() => setStep('review')}>Cancel and go back</Button>
          </div>
          {processing && <p className="mt-4 flex items-center justify-center gap-2 text-caption text-muted" role="status"><Loader2 className="size-3.5 animate-spin" aria-hidden />Waiting for confirmation from {method}…</p>}
        </Card>
      )}

      {step !== 'authorize' && (
        <div className="mt-6 flex items-center justify-between gap-3">
          <Button
            icon={<ArrowLeft className="size-4" />}
            onClick={() => (step === 'amount' ? navigate('/parent/billing') : setStep(step === 'review' ? 'method' : 'amount'))}
          >
            Back
          </Button>
          <div className="flex items-center gap-4">
            <span className="hidden text-small text-muted sm:block">Total <span className="tabular font-semibold text-navy">{formatPeso(amount)}</span></span>
            <Button
              variant="primary"
              iconRight={step === 'review' ? undefined : <ArrowRight className="size-4" />}
              icon={step === 'review' ? <Wallet className="size-4" /> : undefined}
              onClick={() => setStep(step === 'amount' ? 'method' : step === 'method' ? 'review' : 'authorize')}
            >
              {step === 'review' ? `Pay ${formatPeso(amount)}` : 'Continue'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function ReceiptView({ payment, newBalance }: { payment: Payment; newBalance: number }) {
  const navigate = useNavigate()
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 text-center">
        <span className="mx-auto grid size-14 animate-pop-in place-items-center rounded-full bg-teal-50 text-teal"><CheckCircle2 className="size-8" aria-hidden /></span>
        <h1 className="mt-4 text-h2 font-semibold text-navy">Payment successful</h1>
        <p className="mt-1 text-muted">Your balance is updated. A copy of the receipt was sent to {GUARDIAN.email}.</p>
      </div>

      <Card className="relative overflow-hidden sm:p-8" aria-label="Official receipt">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-teal" aria-hidden />
        <div className="flex flex-col gap-4 border-b border-dashed border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <LogoMark className="size-10" />
            <div>
              <p className="font-semibold text-navy">Bright Path Academy</p>
              <p className="text-caption text-muted">{SCHOOL.address}</p>
            </div>
          </div>
          <div className="sm:text-right">
            <p className="text-caption font-semibold tracking-wide text-muted uppercase">Official receipt</p>
            <p className="font-semibold text-navy">{payment.orNo}</p>
            <p className="text-caption text-muted">{formatDateTime(payment.date)}</p>
          </div>
        </div>
        <dl className="grid gap-x-6 gap-y-3 py-5 text-small sm:grid-cols-2">
          {[
            ['Received from', payment.payer],
            ['Student', `${payment.studentName} · ${payment.gradeSection}`],
            ['Payment method', payment.method],
            ['Reference number', payment.reference ?? '—'],
            ['Applied to', payment.installment],
            ['School year', SCHOOL.schoolYear],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-caption text-muted">{k}</dt>
              <dd className="font-medium text-navy">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-baseline justify-between rounded-[10px] bg-teal-50 px-4 py-4">
          <span className="font-semibold text-navy">Amount paid</span>
          <span className="tabular text-h2 font-semibold text-teal-700">{formatPeso(payment.amount)}</span>
        </div>
        <div className="mt-3 flex items-baseline justify-between px-4 text-small">
          <span className="text-muted">Remaining balance</span>
          <span className="tabular font-semibold text-navy">{formatPeso(newBalance)}</span>
        </div>
      </Card>

      <Banner tone="info" icon={<ShieldCheck className="size-5" />} className="mt-4">
        This electronic receipt is issued under BIR rules and recorded in the school’s payment log.
      </Banner>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button icon={<Printer className="size-4" />} onClick={() => window.print()}>Print</Button>
        <Button icon={<FileDown className="size-4" />} onClick={() => toast.success('Receipt downloaded', `${payment.orNo}.pdf`)}>Download PDF</Button>
        <Button variant="primary" icon={<ArrowLeft className="size-4" />} onClick={() => navigate('/parent/billing')}>Back to billing</Button>
      </div>
    </div>
  )
}
