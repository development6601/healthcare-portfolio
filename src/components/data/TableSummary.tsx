import { AnimatePresence, m } from 'motion/react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { useMotionPrefs } from '@/motion'

/**
 * Appears once every visible row is selected and more rows match: offers to extend the selection to the
 * whole filtered set, then offers to clear it.
 */
export function SelectionBanner({
  visible,
  pageCount,
  selectedCount,
  total,
  onSelectAll,
  onClear,
}: {
  visible: boolean
  pageCount: number
  selectedCount: number
  total: number
  onSelectAll: () => void
  onClear: () => void
}) {
  const { variants } = useMotionPrefs()
  const everything = selectedCount >= total
  return (
    <div aria-live="polite">
      <AnimatePresence initial={false}>
        {visible && (
          <m.div
            key="banner"
            variants={variants.fadeIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-md bg-primary-50 px-3 py-2 text-small text-ink-800"
          >
            {everything ? (
              <>
                <span>
                  All <span className="num font-semibold">{total}</span> matching rows are selected.
                </span>
                <Button variant="link" size="sm" onClick={onClear}>
                  Clear selection
                </Button>
              </>
            ) : (
              <>
                <span>
                  All <span className="num font-semibold">{pageCount}</span> rows shown are
                  selected.
                </span>
                <Button variant="link" size="sm" onClick={onSelectAll}>
                  Select all {total} matching
                </Button>
              </>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Phone form of the totals footer: label and value pairs above the card list. */
export function TotalsStrip({
  items,
}: {
  items: Array<{ id: string; label: string; value: ReactNode }>
}) {
  if (items.length === 0) return null
  return (
    <dl
      aria-label="Totals for matching rows"
      className="grid grid-cols-2 gap-3 rounded-lg border bg-ink-50 p-3"
    >
      {items.map((item) => (
        <div key={item.id} className="min-w-0">
          <dt className="text-caption uppercase text-ink-500">{item.label}</dt>
          <dd className="num truncate text-body font-semibold text-ink-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
