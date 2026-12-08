import * as RadixToast from '@radix-ui/react-toast'
import { AlertCircle, AlertOctagon, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import type { CSSProperties } from 'react'
import { useBreakpoint } from '@/hooks'
import { cn } from '@/utils/cn'
import { PERSISTENT_MS, useToastStore, type ToastItem, type ToastTone } from './toast'

const TONE: Record<ToastTone, { icon: typeof Info; iconClass: string; label: string }> = {
  success: { icon: CheckCircle2, iconClass: 'text-success', label: 'Success' },
  info: { icon: Info, iconClass: 'text-info', label: 'Information' },
  warning: { icon: AlertTriangle, iconClass: 'text-warning', label: 'Warning' },
  error: { icon: AlertCircle, iconClass: 'text-primary-700', label: 'Error' },
  critical: { icon: AlertOctagon, iconClass: 'text-ink-0', label: 'Critical' },
}

function ToastCard({ item }: { item: ToastItem }) {
  const dismiss = useToastStore((state) => state.dismiss)
  const { icon: Icon, iconClass, label } = TONE[item.tone]
  const critical = item.tone === 'critical'
  const timed = item.duration < PERSISTENT_MS

  return (
    <RadixToast.Root
      type={item.tone === 'error' || critical ? 'foreground' : 'background'}
      duration={item.duration}
      onOpenChange={(open) => {
        // Keep it mounted for the 150ms exit animation.
        if (!open) window.setTimeout(() => dismiss(item.id), 200)
      }}
      className={cn(
        'toast-root relative flex w-full items-start gap-3 overflow-hidden rounded-lg border p-3 shadow-lg',
        critical ? 'border-critical bg-critical text-ink-0' : 'bg-ink-0 text-ink-800',
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn('mt-0.5 size-5 shrink-0', iconClass)}
        strokeWidth={1.5}
      />
      <div className="min-w-0 flex-1">
        <RadixToast.Title className="text-body font-semibold">
          <span className="sr-only">{label}: </span>
          {item.title}
        </RadixToast.Title>
        {item.description && (
          <RadixToast.Description
            className={cn('mt-0.5 text-small', critical ? 'text-ink-0' : 'text-ink-600')}
          >
            {item.description}
          </RadixToast.Description>
        )}
        {item.action && (
          <RadixToast.Action altText={item.action.label} asChild>
            <button
              type="button"
              onClick={item.action.onClick}
              className={cn(
                'mt-1 inline-flex min-h-control-sm items-center rounded-md px-1 text-small font-semibold underline-offset-2 hover:underline coarse:min-h-touch',
                critical ? 'text-ink-0' : 'text-primary-700',
              )}
            >
              {item.action.label}
            </button>
          </RadixToast.Action>
        )}
      </div>
      <RadixToast.Close asChild>
        <button
          type="button"
          aria-label="Dismiss notification"
          className={cn(
            'coarse:size-touch inline-flex size-8 shrink-0 items-center justify-center rounded-md',
            critical ? 'hover:bg-ink-0/15' : 'text-ink-500 hover:bg-ink-50',
          )}
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </RadixToast.Close>
      {timed && (
        <span
          aria-hidden="true"
          style={{ '--toast-duration': `${item.duration}ms` } as CSSProperties}
          className={cn(
            'toast-progress absolute inset-x-0 bottom-0 h-0.5',
            critical ? 'bg-ink-0/70' : 'bg-primary-400',
          )}
        />
      )}
    </RadixToast.Root>
  )
}

/**
 * Renders every toast. Bottom-right on tablets and desktops, bottom-center above the bottom navigation
 * on phones. Polite toasts are announced politely and errors assertively; swipe or press Esc to close,
 * and F8 jumps to the stack. Mount once in the app shell.
 */
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts)
  const { isPhone } = useBreakpoint()

  return (
    <RadixToast.Provider swipeDirection={isPhone ? 'down' : 'right'} label="Notification">
      {toasts.map((item) => (
        <ToastCard key={item.id} item={item} />
      ))}
      <RadixToast.Viewport
        label="Notifications ({hotkey})"
        data-placement={isPhone ? 'bottom' : 'right'}
        className={cn(
          'toast-viewport fixed z-toast m-0 flex list-none flex-col gap-2 p-0 outline-none',
          isPhone
            ? 'inset-x-3 bottom-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom,0px)+var(--space-2))]'
            : 'bottom-4 right-4 w-[360px] max-w-[calc(100vw-2rem)]',
        )}
      />
    </RadixToast.Provider>
  )
}
