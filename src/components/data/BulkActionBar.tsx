import { ChevronUp } from 'lucide-react'
import { m } from 'motion/react'
import { ActionMenu } from '@/components/ui/ActionMenu'
import { Button } from '@/components/ui/Button'
import { useBreakpoint } from '@/hooks'
import { spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import type { BulkAction } from './types'

interface BulkActionBarProps<T> {
  count: number
  actions: BulkAction<T>[]
  rows: T[]
  onClear: () => void
}

const darkButton = 'text-ink-0 hover:bg-ink-800 hover:text-ink-0'

/**
 * Appears when one or more rows are selected: "3 selected · Assign · Export · Clear". It springs up from
 * the bottom of the table. Phones pin it full width at the screen bottom and fold actions into a menu
 * when there are more than two.
 */
export function BulkActionBar<T>({ count, actions, rows, onClear }: BulkActionBarProps<T>) {
  const { isPhone } = useBreakpoint()
  const { reduce } = useMotionPrefs()
  const collapse = isPhone && actions.length > 2

  return (
    <m.div
      role="region"
      aria-label="Bulk actions"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
      transition={reduce ? { duration: 0.12 } : spring.snappy}
      className={cn(
        'z-sticky flex items-center gap-1 rounded-lg bg-ink-900 px-3 py-2 text-ink-0 shadow-lg',
        isPhone
          ? 'fixed inset-x-3 justify-between bottom-safe-3'
          : 'sticky bottom-4 mx-auto mt-3 w-fit max-w-full',
      )}
    >
      <span aria-live="polite" className="whitespace-nowrap px-2 text-small font-medium">
        {count} selected
      </span>
      <div className="flex items-center gap-1">
        {collapse ? (
          <ActionMenu
            label="Bulk actions"
            actions={actions.map((action) => ({
              id: action.id,
              label: action.label,
              icon: action.icon,
              destructive: action.destructive,
              onSelect: () => action.onRun(rows),
            }))}
            trigger={
              <Button variant="ghost" size="sm" className={darkButton}>
                Actions
                <ChevronUp aria-hidden="true" className="size-4" strokeWidth={1.5} />
              </Button>
            }
          />
        ) : (
          actions.map((action) => (
            <Button
              key={action.id}
              variant="ghost"
              size="sm"
              leadingIcon={action.icon}
              className={darkButton}
              onClick={() => action.onRun(rows)}
            >
              {action.label}
            </Button>
          ))
        )}
        <Button variant="ghost" size="sm" className={darkButton} onClick={onClear}>
          Clear
        </Button>
      </div>
    </m.div>
  )
}
