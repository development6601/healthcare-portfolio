import * as RadixTabs from '@radix-ui/react-tabs'
import { ChevronDown } from 'lucide-react'
import { m } from 'motion/react'
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useScrollEdges } from '@/hooks/useScrollEdges'
import { FadeSwap, spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { ActionMenu } from './ActionMenu'
import { CountBadge } from './CountBadge'

export interface TabItem {
  value: string
  label: string
  /** Shown as a rolling count badge, for example open tasks. */
  count?: number
  disabled?: boolean
  /** Panel content. Omit when the page renders the panel itself from `onValueChange`. */
  content?: ReactNode
}

interface TabsProps {
  items: TabItem[]
  /** Names the tab list, for example "Patient chart sections". */
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  className?: string
  panelClassName?: string
}

const FADE = 24

/** Edge fade shown only on sides that have more tabs to scroll to. */
function edgeMask(start: boolean, end: boolean): CSSProperties | undefined {
  if (!start && !end) return undefined
  const left = start ? `transparent, black ${FADE}px` : 'black, black'
  const right = end ? `black calc(100% - ${FADE}px), transparent` : 'black, black'
  const mask = `linear-gradient(to right, ${left}, ${right})`
  return { maskImage: mask, WebkitMaskImage: mask }
}

/**
 * Tabs with a sliding red underline (shared `layoutId`; needs `MotionMax` above it). The list
 * scrolls with edge fades when it overflows, and a "More" menu jumps to any tab.
 */
export function Tabs({
  items,
  label,
  value,
  defaultValue,
  onValueChange,
  className,
  panelClassName,
}: TabsProps) {
  const id = useId()
  const { reduce } = useMotionPrefs()
  const scroller = useRef<HTMLDivElement>(null)
  const edges = useScrollEdges(scroller)
  const [inner, setInner] = useState(defaultValue ?? items[0]?.value ?? '')
  const current = value ?? inner
  const overflowing = edges.start || edges.end

  const select = (next: string) => {
    setInner(next)
    onValueChange?.(next)
  }

  useEffect(() => {
    scroller.current
      ?.querySelector('[data-state="active"]')
      ?.scrollIntoView({ inline: 'nearest', block: 'nearest' })
  }, [current])

  const panel = items.find((item) => item.value === current)

  return (
    <RadixTabs.Root value={current} onValueChange={select} className={className}>
      <div className="flex items-center border-b">
        <div
          ref={scroller}
          style={edgeMask(edges.start, edges.end)}
          className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <RadixTabs.List aria-label={label} className="flex w-max min-w-full gap-1">
            {items.map((item) => (
              <RadixTabs.Trigger
                key={item.value}
                value={item.value}
                disabled={item.disabled}
                className="relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 py-3 text-body font-medium text-ink-500 transition-colors hover:text-ink-900 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-primary-800 coarse:min-h-touch"
              >
                {item.label}
                {item.count !== undefined && (
                  <CountBadge count={item.count} label={`in ${item.label}`} tone="neutral" />
                )}
                {item.value === current && (
                  <m.span
                    layoutId={`${id}-underline`}
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-primary-700"
                    transition={reduce ? { duration: 0 } : spring.snappy}
                  />
                )}
              </RadixTabs.Trigger>
            ))}
          </RadixTabs.List>
        </div>
        {overflowing && (
          <ActionMenu
            label="More tabs"
            actions={items.map((item) => ({
              id: item.value,
              label: item.label,
              disabled: item.disabled,
              onSelect: () => select(item.value),
            }))}
            trigger={
              <button
                type="button"
                className="ml-1 inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-2 text-small font-medium text-ink-600 hover:bg-ink-50 coarse:min-h-touch"
              >
                More
                <ChevronDown aria-hidden="true" className="size-4" />
              </button>
            }
          />
        )}
      </div>
      {panel?.content !== undefined && (
        <FadeSwap swapKey={panel.value}>
          <RadixTabs.Content
            value={panel.value}
            tabIndex={0}
            className={cn(
              'rounded-md pt-4 focus-visible:shadow-focus focus-visible:outline-none',
              panelClassName,
            )}
          >
            {panel.content}
          </RadixTabs.Content>
        </FadeSwap>
      )}
    </RadixTabs.Root>
  )
}
