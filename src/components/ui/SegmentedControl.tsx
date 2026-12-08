import type { LucideIcon } from 'lucide-react'
import { m } from 'motion/react'
import { useId, useRef, type KeyboardEvent } from 'react'
import { spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

export interface SegmentOption<T extends string> {
  value: T
  label: string
  icon?: LucideIcon
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Names the group, for example "Calendar view". */
  label: string
  size?: 'sm' | 'md'
  fullWidth?: boolean
  className?: string
}

/**
 * Switches between views of the same data (Day / Week / Month, Table / Board). The selected pill
 * slides between options (shared `layoutId`; needs `MotionMax` above it). Arrow keys move and select.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
  fullWidth = false,
  className,
}: SegmentedControlProps<T>) {
  const groupId = useId()
  const { reduce } = useMotionPrefs()
  const refs = useRef<Array<HTMLButtonElement | null>>([])

  const move = (event: KeyboardEvent, index: number) => {
    const last = options.length - 1
    const targets: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }
    const next = targets[event.key]
    if (next === undefined) return
    event.preventDefault()
    const option = options[next]
    if (option) {
      onChange(option.value)
      refs.current[next]?.focus()
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'inline-flex rounded-md bg-ink-100 p-0.5',
        fullWidth && 'flex w-full',
        className,
      )}
    >
      {options.map((option, index) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => move(event, index)}
            className={cn(
              'relative inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-[6px] px-3 font-medium transition-colors',
              size === 'sm' ? 'h-[28px] text-small' : 'h-[36px] text-body',
              fullWidth && 'flex-1',
              selected ? 'text-ink-900' : 'text-ink-600 hover:text-ink-800',
            )}
          >
            {selected && (
              <m.span
                layoutId={`${groupId}-pill`}
                aria-hidden="true"
                className="absolute inset-0 rounded-[6px] bg-ink-0 shadow-xs"
                transition={reduce ? { duration: 0 } : spring.snappy}
              />
            )}
            <span className="relative inline-flex items-center gap-1">
              {option.icon && <option.icon aria-hidden="true" className="size-4" />}
              {option.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
