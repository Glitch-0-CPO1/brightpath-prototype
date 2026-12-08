import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { AlertCircle, ChevronDown } from 'lucide-react'
import { cn } from '../lib/cn'

interface FieldWrapProps {
  id: string
  label?: ReactNode
  hint?: ReactNode
  error?: string
  required?: boolean
  children: ReactNode
  className?: string
}

export function FieldWrap({ id, label, hint, error, required, children, className }: FieldWrapProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="text-small font-medium text-navy">
          {label}
          {required && <span className="ml-0.5 text-error" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-err`} className="flex items-center gap-1 text-caption text-error" role="alert">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-caption text-muted">{hint}</p>
      ) : null}
    </div>
  )
}

const control =
  'w-full rounded-[10px] border bg-white px-3.5 text-body text-navy placeholder:text-muted/70 transition-[border-color,box-shadow] duration-150 ease-out focus:outline-none focus:ring-4 disabled:bg-surface-2 disabled:text-muted'
const ok = 'border-line hover:border-navy/40 focus:border-navy focus:ring-navy/10'
const bad = 'border-error focus:border-error focus:ring-error/15'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode
  hint?: ReactNode
  error?: string
  leading?: ReactNode
  wrapClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, leading, required, id, className, wrapClassName, ...rest },
  ref,
) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <FieldWrap id={fid} label={label} hint={hint} error={error} required={required} className={wrapClassName}>
      <div className="relative">
        {leading && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">{leading}</span>}
        <input
          ref={ref}
          id={fid}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${fid}-err` : hint ? `${fid}-hint` : undefined}
          className={cn(control, 'h-11', error ? bad : ok, !!leading && 'pl-10', className)}
          {...rest}
        />
      </div>
    </FieldWrap>
  )
})

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: ReactNode
  hint?: ReactNode
  error?: string
  options: Array<{ value: string; label: string } | string>
  placeholder?: string
  wrapClassName?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, options, placeholder, required, id, className, wrapClassName, ...rest },
  ref,
) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <FieldWrap id={fid} label={label} hint={hint} error={error} required={required} className={wrapClassName}>
      <div className="relative">
        <select
          ref={ref}
          id={fid}
          required={required}
          aria-invalid={!!error}
          className={cn(control, 'h-11 appearance-none pr-10', error ? bad : ok, className)}
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => {
            const opt = typeof o === 'string' ? { value: o, label: o } : o
            return <option key={opt.value} value={opt.value}>{opt.label}</option>
          })}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
      </div>
    </FieldWrap>
  )
})

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode
  hint?: ReactNode
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, required, id, className, ...rest },
  ref,
) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <FieldWrap id={fid} label={label} hint={hint} error={error} required={required}>
      <textarea ref={ref} id={fid} aria-invalid={!!error} className={cn(control, 'min-h-24 py-2.5', error ? bad : ok, className)} {...rest} />
    </FieldWrap>
  )
})

export function Checkbox({ checked, onChange, label, id, error }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; id?: string; error?: string }) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <div>
      <label htmlFor={fid} className="flex cursor-pointer items-start gap-3 py-1">
        <input
          id={fid}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={!!error}
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-navy"
        />
        <span className="text-small text-navy">{label}</span>
      </label>
      {error && <p className="mt-1 flex items-center gap-1 pl-8 text-caption text-error" role="alert"><AlertCircle className="size-3.5" aria-hidden />{error}</p>}
    </div>
  )
}
