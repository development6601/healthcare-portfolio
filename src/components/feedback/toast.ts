import { create } from 'zustand'

export type ToastTone = 'success' | 'info' | 'warning' | 'error' | 'critical'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastOptions {
  description?: string
  /** Optional "Undo" or "View" action. */
  action?: ToastAction
}

export interface ToastItem extends ToastOptions {
  id: string
  tone: ToastTone
  title: string
  /** Milliseconds before it closes on its own. Errors and critical toasts wait to be closed. */
  duration: number
}

/** Longer than any session; Radix treats it as "stay until closed" without the 32-bit timer overflow of Infinity. */
export const PERSISTENT_MS = 86_400_000
const AUTO_DISMISS_MS = 5000
const MAX_VISIBLE = 4

interface ToastStore {
  toasts: ToastItem[]
  push: (tone: ToastTone, title: string, options?: ToastOptions) => string
  dismiss: (id: string) => void
}

let sequence = 0

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (tone, title, options) => {
    sequence += 1
    const id = `toast-${sequence}`
    const persistent = tone === 'error' || tone === 'critical'
    const item: ToastItem = {
      ...options,
      id,
      tone,
      title,
      duration: persistent ? PERSISTENT_MS : AUTO_DISMISS_MS,
    }
    set((state) => ({ toasts: [...state.toasts, item].slice(-MAX_VISIBLE) }))
    return id
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) })),
}))

const push = (tone: ToastTone) => (title: string, options?: ToastOptions) =>
  useToastStore.getState().push(tone, title, options)

/**
 * Raise a toast from anywhere: `toast.success('Patient registered', { description: 'HID-2026-004512' })`.
 * Mount `<Toaster />` once in the app shell. Every successful mutation shows one.
 */
export const toast = {
  success: push('success'),
  info: push('info'),
  warning: push('warning'),
  error: push('error'),
  critical: push('critical'),
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
}
