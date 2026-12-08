import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { useStuck } from '@/hooks/useStuck'
import { cn } from '@/utils/cn'

interface FieldRowProps {
  /** Columns on large screens. Phones always use one column; tablets use two when there are two or more. */
  columns?: 1 | 2 | 3
  children: ReactNode
  className?: string
}

/** Responsive grid for fields: one column on phones, two on tablets, up to `columns` on desktop. */
export function FieldRow({ columns = 2, children, className }: FieldRowProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4',
        columns >= 2 && 'md:grid-cols-2',
        columns === 3 && 'lg:grid-cols-3',
        className,
      )}
    >
      {children}
    </div>
  )
}

interface FormSectionProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
}

/** Titled group: description on the left and fields on the right from `lg`; stacked on smaller screens. */
export function FormSection({ title, description, children, className }: FormSectionProps) {
  return (
    <section
      className={cn(
        'grid grid-cols-1 gap-4 border-b py-6 first:pt-0 last:border-b-0 lg:grid-cols-3 lg:gap-8',
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <h3>{title}</h3>
        {description && <p className="text-small text-ink-500">{description}</p>}
      </div>
      <div className="flex flex-col gap-4 lg:col-span-2">{children}</div>
    </section>
  )
}

interface FormFooterProps {
  /** Shows "Unsaved changes" while the form is dirty. */
  dirty?: boolean
  saving?: boolean
  saveLabel?: string
  savingLabel?: string
  cancelLabel?: string
  onCancel?: () => void
  /** Called by the Save button when it is not inside a `<form>` that handles submit. */
  onSave?: () => void
  /** Extra buttons placed before Cancel (Save as draft). */
  children?: ReactNode
  className?: string
}

/**
 * Save / Cancel bar pinned to the bottom of long forms. It sits above the on-screen keyboard and the
 * home indicator, and gains a soft shadow while form content scrolls beneath it.
 */
export function FormFooter({
  dirty = false,
  saving = false,
  saveLabel = 'Save',
  savingLabel = 'Saving…',
  cancelLabel = 'Cancel',
  onCancel,
  onSave,
  children,
  className,
}: FormFooterProps) {
  const { sentinelRef, stuck } = useStuck()

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="h-px" />
      <footer
        className={cn(
          'sticky z-sticky -mx-4 flex flex-wrap items-center justify-between gap-3 border-t bg-ink-0 px-4 pt-3 pb-safe-3 bottom-keyboard lg:-mx-6 lg:px-6',
          className,
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-0 -top-px h-px bg-ink-200 shadow-md transition-opacity duration-fast',
            stuck ? 'opacity-100' : 'opacity-0',
          )}
        />
        <p aria-live="polite" className="flex items-center gap-2 text-small text-ink-600">
          {dirty && (
            <>
              <span aria-hidden="true" className="size-2 rounded-full bg-warning" />
              Unsaved changes
            </>
          )}
        </p>
        <div className="max-sm:w-full max-sm:[&>*]:flex-1 flex flex-wrap items-center justify-end gap-2">
          {children}
          {onCancel && (
            <Button variant="secondary" onClick={onCancel}>
              {cancelLabel}
            </Button>
          )}
          <Button
            variant="primary"
            type={onSave ? 'button' : 'submit'}
            onClick={onSave}
            status={saving ? 'loading' : 'idle'}
            loadingLabel={savingLabel}
          >
            {saveLabel}
          </Button>
        </div>
      </footer>
    </>
  )
}
