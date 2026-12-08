import { useEffect } from 'react'
import { create } from 'zustand'
import { CheckCircle2, Info, XCircle, X } from 'lucide-react'
import { cn } from '../lib/cn'

type ToastTone = 'success' | 'error' | 'info'
interface ToastItem { id: number; tone: ToastTone; title: string; body?: string }

interface ToastState {
  items: ToastItem[]
  push: (t: Omit<ToastItem, 'id'>) => void
  dismiss: (id: number) => void
  clear: () => void
}

let seq = 0
export const useToasts = create<ToastState>((set) => ({
  items: [],
  push: (t) => set((s) => ({ items: [...s.items, { ...t, id: ++seq }] })),
  dismiss: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
  clear: () => set({ items: [] }),
}))

export const toast = {
  success: (title: string, body?: string) => useToasts.getState().push({ tone: 'success', title, body }),
  error: (title: string, body?: string) => useToasts.getState().push({ tone: 'error', title, body }),
  info: (title: string, body?: string) => useToasts.getState().push({ tone: 'info', title, body }),
}

function ToastCard({ item }: { item: ToastItem }) {
  const dismiss = useToasts((s) => s.dismiss)
  useEffect(() => {
    const t = setTimeout(() => dismiss(item.id), 4500)
    return () => clearTimeout(t)
  }, [item.id, dismiss])
  const Icon = item.tone === 'success' ? CheckCircle2 : item.tone === 'error' ? XCircle : Info
  return (
    <div role="status" className="pointer-events-auto flex w-full animate-slide-up items-start gap-3 rounded-card border border-line bg-white p-4 shadow-pop sm:w-96">
      <Icon className={cn('mt-0.5 size-5 shrink-0', item.tone === 'success' ? 'text-teal' : item.tone === 'error' ? 'text-error' : 'text-navy')} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-small font-semibold text-navy">{item.title}</p>
        {item.body && <p className="mt-0.5 text-small text-muted">{item.body}</p>}
      </div>
      <button type="button" onClick={() => dismiss(item.id)} aria-label="Dismiss notification" className="-m-1 grid size-8 place-items-center rounded-md text-muted hover:bg-surface">
        <X className="size-4" />
      </button>
    </div>
  )
}

export function Toaster() {
  const items = useToasts((s) => s.items)
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-24 z-[60] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6">
      {items.map((i) => <ToastCard key={i.id} item={i} />)}
    </div>
  )
}
