import { useNavigate } from 'react-router-dom'
import { CalendarClock, CheckCircle2, FileDown, Receipt, Wallet, Info } from 'lucide-react'
import { Banner, Button, Card, CardHeader, Chip, ProgressBar, StatTile, toast, type ChipTone } from '../../components'
import { PageHeader } from '../../layouts/Brand'
import { ChildSwitcher } from './ChildSwitcher'
import { useChildBilling, useSelectedChild, daysBetween } from '../../lib/useChildData'
import { FEES, type Installment } from '../../data/billing'
import { SCHOOL } from '../../data/school'
import { formatDate, formatPeso, formatPesoWhole } from '../../lib/format'
import { cn } from '../../lib/cn'

export function installmentStatus(i: Installment, firstUnpaidId?: string): { label: string; tone: ChipTone } {
  if (i.paidOn) return { label: 'Paid', tone: 'success' }
  if (i.due < SCHOOL.today) return { label: 'Overdue', tone: 'danger' }
  if (i.id === firstUnpaidId && daysBetween(SCHOOL.today, i.due) <= 14) return { label: 'Due soon', tone: 'pending' }
  return { label: 'Upcoming', tone: 'draft' }
}

export default function Billing() {
  const navigate = useNavigate()
  const child = useSelectedChild()
  const { installments, balance, nextDue, paid } = useChildBilling(child.id)
  const fees = FEES[child.id]
  const gross = fees.filter((f) => f.kind === 'fee').reduce((s, f) => s + f.amount, 0)
  const net = fees.reduce((s, f) => s + f.amount, 0)
  const recentPaid = [...installments].filter((i) => i.paidOn).reverse()

  return (
    <div>
      <PageHeader
        eyebrow={`SY ${SCHOOL.schoolYear} · ${child.fullName} · ${child.grade} – ${child.section}`}
        title="Billing and payments"
        actions={
          <>
            <Button icon={<FileDown className="size-4" />} onClick={() => toast.success('Statement of account downloaded', `SOA_${child.lastName}_${child.firstName}_SY2027-2028.pdf`)}>Statement (PDF)</Button>
            {balance > 0 && <Button variant="primary" icon={<Wallet className="size-4" />} onClick={() => navigate('/parent/billing/pay')}>Pay now</Button>}
          </>
        }
      />
      <ChildSwitcher className="mb-6" />

      <section aria-label="Account summary" className="mb-6 grid gap-4 md:grid-cols-3">
        <StatTile label="Outstanding balance" value={formatPesoWhole(balance)} icon={<Wallet className="size-5" />} tone="amber"
          footer={<ProgressBar value={paid} max={net} tone="teal" label="Paid so far" showValue={`${Math.round((paid / net) * 100)}%`} size="sm" />} />
        <StatTile label="Next due date" value={nextDue ? formatDate(nextDue.due) : 'None'} icon={<CalendarClock className="size-5" />}
          sub={nextDue ? `${formatPeso(nextDue.amount)} · ${nextDue.label.split(' · ')[1]} installment` : 'All installments paid'} />
        <StatTile label="Total paid this school year" value={formatPesoWhole(paid)} icon={<CheckCircle2 className="size-5" />} tone="teal"
          sub={`of ${formatPesoWhole(net)} after discounts`} />
      </section>

      {balance === 0 && (
        <Banner tone="success" icon={<CheckCircle2 className="size-5" />} className="mb-6" title="This account is fully paid">Thank you! Your official receipts are listed below.</Banner>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <Card padded={false} className="min-w-0 self-start lg:col-span-3">
          <div className="p-6 pb-4">
            <h2 className="text-h3 font-semibold text-navy">Installment schedule</h2>
            <p className="text-small text-muted">Monthly plan · down payment plus 10 installments due every 25th</p>
          </div>
          {/* Mobile: stacked list */}
          <ul className="border-t border-line sm:hidden">
            {installments.map((i) => {
              const st = installmentStatus(i, nextDue?.id)
              return (
                <li key={i.id} className={cn('flex items-start gap-3 border-b border-line/70 px-5 py-3 last:border-0', i.id === nextDue?.id && 'bg-amber-50/50')}>
                  <div className="min-w-0 flex-1">
                    <p className="text-small font-medium text-navy">{i.label.replace(' of 10', '')}</p>
                    <p className="text-caption text-muted">Due {formatDate(i.due)}{i.orNo ? ` · ${i.orNo}` : ''}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="tabular text-small font-semibold text-navy">{formatPeso(i.amount)}</span>
                    <Chip tone={st.tone}>{st.label}</Chip>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-small">
              <caption className="sr-only">Installment schedule</caption>
              <thead>
                <tr className="border-y border-line bg-surface-2 text-caption font-semibold tracking-wide text-muted uppercase">
                  <th scope="col" className="h-11 px-6 text-left">Installment</th>
                  <th scope="col" className="px-3 text-left">Due</th>
                  <th scope="col" className="px-3 text-right">Amount</th>
                  <th scope="col" className="px-6 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {installments.map((i) => {
                  const st = installmentStatus(i, nextDue?.id)
                  const isNext = i.id === nextDue?.id
                  return (
                    <tr key={i.id} className={cn('h-12 border-b border-line/70 last:border-0', isNext && 'bg-amber-50/50')}>
                      <td className="px-6 py-2">
                        <span className="block font-medium text-navy">{i.label.replace(' of 10', '')}</span>
                        {i.orNo && <span className="block text-caption text-muted">{i.orNo} · paid {formatDate(i.paidOn!, { month: 'short', day: 'numeric' })}</span>}
                      </td>
                      <td className="px-3 whitespace-nowrap text-muted">{formatDate(i.due, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td className="tabular px-3 text-right font-medium whitespace-nowrap text-navy">{formatPeso(i.amount)}</td>
                      <td className="px-6"><Chip tone={st.tone}>{st.label}</Chip></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Statement of account" subtitle={`As of ${formatDate(SCHOOL.today, { month: 'long', day: 'numeric', year: 'numeric' })}`} action={<Receipt className="size-5 text-muted" aria-hidden />} />
            <dl className="space-y-2.5 text-small">
              {fees.map((f) => (
                <div key={f.label} className="flex justify-between gap-4">
                  <dt className={f.kind === 'discount' ? 'text-teal-700' : 'text-muted'}>{f.label}</dt>
                  <dd className={cn('tabular whitespace-nowrap', f.kind === 'discount' ? 'text-teal-700' : 'text-navy')}>{f.kind === 'discount' ? `− ${formatPeso(-f.amount)}` : formatPeso(f.amount)}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 border-t border-line pt-2.5">
                <dt className="text-muted">Gross fees</dt><dd className="tabular text-navy">{formatPeso(gross)}</dd>
              </div>
              <div className="flex justify-between gap-4 font-semibold">
                <dt className="text-navy">Total for the school year</dt><dd className="tabular text-navy">{formatPeso(net)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Less payments received</dt><dd className="tabular text-teal-700">− {formatPeso(paid)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 rounded-[10px] bg-surface-2 px-3 py-3">
                <dt className="font-semibold text-navy">Balance due</dt><dd className="tabular text-h3 font-semibold text-navy">{formatPeso(balance)}</dd>
              </div>
            </dl>
          </Card>

          <Card>
            <CardHeader title="Recent receipts" />
            <ul className="divide-y divide-line/70">
              {recentPaid.slice(0, 4).map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-[8px] bg-teal-50 text-teal"><Receipt className="size-4" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-small font-medium text-navy">{i.orNo}</span>
                    <span className="block text-caption text-muted">{formatDate(i.paidOn!)} · {i.label.split(' · ')[1] ?? 'Down payment'}</span>
                  </span>
                  <span className="tabular text-small font-semibold text-navy">{formatPeso(i.amount)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-start gap-2 text-caption text-muted"><Info className="size-4 shrink-0" aria-hidden />Online payments post to your account right away. No need to visit the cashier.</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
