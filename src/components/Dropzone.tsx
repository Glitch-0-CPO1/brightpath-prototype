import { useId, useRef, useState, type DragEvent } from 'react'
import { CheckCircle2, FileText, UploadCloud, X, AlertCircle } from 'lucide-react'
import { cn } from '../lib/cn'

export interface UploadedFile { name: string; size: number }

export function Dropzone({ label, description, required, value, onChange, error, accept = '.pdf,.jpg,.jpeg,.png' }: {
  label: string
  description?: string
  required?: boolean
  value?: UploadedFile | null
  onChange: (f: UploadedFile | null) => void
  error?: string
  accept?: string
}) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)

  const take = (file?: File | null) => {
    if (!file) return
    setProgress(0)
    let p = 0
    const t = setInterval(() => {
      p += 20
      setProgress(p)
      if (p >= 100) {
        clearInterval(t)
        setProgress(null)
        onChange({ name: file.name, size: file.size })
      }
    }, 90)
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    take(e.dataTransfer.files?.[0])
  }

  if (value) {
    return (
      <div className="flex items-center gap-3 rounded-card border border-teal/30 bg-teal-50 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-white text-teal"><FileText className="size-5" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <p className="text-small font-semibold text-navy">{label}</p>
          <p className="flex items-center gap-1 truncate text-caption text-teal-700">
            <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{value.name} · {(value.size / 1024 / 1024).toFixed(1)} MB · Uploaded</span>
          </p>
        </div>
        <button type="button" onClick={() => onChange(null)} aria-label={`Remove ${label}`} className="grid size-11 shrink-0 place-items-center rounded-[10px] text-muted hover:bg-white hover:text-error">
          <X className="size-4" />
        </button>
      </div>
    )
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-labelledby={`${id}-label`}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.current?.click() } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          'flex cursor-pointer items-center gap-4 rounded-card border-2 border-dashed p-4 transition-colors duration-150 ease-out',
          over ? 'border-navy bg-surface' : error ? 'border-error/60 bg-error-50/40' : 'border-line bg-surface-2 hover:border-navy/40 hover:bg-surface',
        )}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-white text-navy shadow-card"><UploadCloud className="size-5" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <p id={`${id}-label`} className="text-small font-semibold text-navy">
            {label}{required && <span className="ml-0.5 text-error" aria-hidden>*</span>}
          </p>
          {progress !== null ? (
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-navy transition-[width] duration-100" style={{ width: `${progress}%` }} />
            </div>
          ) : (
            <p className="text-caption text-muted">{description ?? 'Drag a file here or click to browse'} · PDF, JPG or PNG up to 10 MB</p>
          )}
        </div>
        <span className="hidden shrink-0 text-small font-semibold text-amber sm:block">Browse</span>
        <input ref={input} type="file" accept={accept} className="sr-only" tabIndex={-1} onChange={(e) => take(e.target.files?.[0])} />
      </div>
      {error && <p className="mt-1.5 flex items-center gap-1 text-caption text-error" role="alert"><AlertCircle className="size-3.5" aria-hidden />{error}</p>}
    </div>
  )
}
