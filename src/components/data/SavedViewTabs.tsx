import { Plus, X } from 'lucide-react'
import { m } from 'motion/react'
import { useId, useState, type FormEvent } from 'react'
import { Input } from '@/components/forms/Input'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { ResponsivePopover } from '@/components/ui/ResponsivePopover'
import { spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import type { SavedView } from './types'

interface SavedViewTabsProps {
  tableId: string
  builtIn: SavedView[]
  userViews: SavedView[]
  counts: Record<string, number>
  /** The view whose search, filters, and sort match the table now; null when the user changed them. */
  activeId: string | null
  onApply: (view: SavedView) => void
  onSave: (label: string) => void
  onDelete: (view: SavedView) => void
}

function SaveViewButton({
  disabled,
  existing,
  onSave,
}: {
  disabled: boolean
  existing: string[]
  onSave: (label: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [submitted, setSubmitted] = useState(0)
  const formId = useId()
  const trimmed = name.trim()
  const error = !trimmed
    ? 'Enter a name for this view.'
    : existing.some((label) => label.toLowerCase() === trimmed.toLowerCase())
      ? 'A view with this name already exists.'
      : undefined

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted((count) => count + 1)
    if (error) return
    onSave(trimmed)
    setName('')
    setSubmitted(0)
    setOpen(false)
  }

  return (
    <ResponsivePopover
      open={open}
      onOpenChange={setOpen}
      title="Save view"
      align="end"
      contentClassName="w-[18rem] p-4"
      sheetFooter={
        <Button variant="primary" type="submit" form={formId} className="w-full">
          Save view
        </Button>
      }
      trigger={
        <Button variant="ghost" size="sm" leadingIcon={Plus} disabled={disabled}>
          Save view
        </Button>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-3">
        <p className="text-small text-ink-600">
          Saves the current search, filters, and sort as a tab you can return to.
        </p>
        <Input
          label="View name"
          value={name}
          maxLength={40}
          autoComplete="off"
          enterKeyHint="done"
          onChange={(event) => setName(event.target.value)}
          error={submitted > 0 ? error : undefined}
          submitCount={submitted}
        />
        <Button variant="primary" type="submit" className="hidden sm:inline-flex">
          Save view
        </Button>
      </form>
    </ResponsivePopover>
  )
}

/**
 * Tab strip of views above a table. Each tab shows how many rows it matches; the active tab has a sliding
 * underline. User views can be deleted, and "Save view" stores the current search, filters, and sort.
 */
export function SavedViewTabs({
  tableId,
  builtIn,
  userViews,
  counts,
  activeId,
  onApply,
  onSave,
  onDelete,
}: SavedViewTabsProps) {
  const { reduce } = useMotionPrefs()
  const views = [...builtIn, ...userViews]

  const tab = (view: SavedView, removable: boolean) => {
    const active = view.id === activeId
    return (
      <li key={view.id} className="relative flex shrink-0 items-center">
        <button
          type="button"
          aria-pressed={active}
          onClick={() => onApply(view)}
          className={cn(
            'inline-flex h-control-md items-center gap-2 whitespace-nowrap rounded-t-md px-3 text-small font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-600',
            active ? 'text-primary-700' : 'text-ink-600 hover:text-ink-900',
          )}
        >
          {view.label}
          <span
            className={cn(
              'num px-1.5 rounded-full text-caption',
              active ? 'bg-primary-50 text-primary-700' : 'bg-ink-100 text-ink-600',
            )}
          >
            <span className="sr-only">, </span>
            {counts[view.id] ?? 0}
            <span className="sr-only"> rows</span>
          </span>
        </button>
        {removable && (
          <IconButton
            icon={X}
            size="sm"
            label={`Delete view ${view.label}`}
            onClick={() => onDelete(view)}
            className="size-7 -ml-2"
          />
        )}
        {active && (
          <m.span
            aria-hidden="true"
            layoutId={reduce ? undefined : `${tableId}-view-underline`}
            transition={spring.snappy}
            className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary-700"
          />
        )}
      </li>
    )
  }

  return (
    <div className="flex items-end gap-2 border-b">
      <ul
        aria-label="Saved views"
        className="-mb-px flex min-w-0 flex-1 items-end gap-1 overflow-x-auto"
      >
        {builtIn.map((view) => tab(view, false))}
        {userViews.map((view) => tab(view, true))}
      </ul>
      <div className="shrink-0 pb-1">
        <SaveViewButton
          disabled={activeId !== null}
          existing={views.map((view) => view.label)}
          onSave={onSave}
        />
      </div>
    </div>
  )
}
