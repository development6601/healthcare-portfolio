import * as RadixTooltip from '@radix-ui/react-tooltip'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface TooltipProps {
  content: ReactNode
  children: ReactElement
  side?: RadixTooltip.TooltipContentProps['side']
  /** Milliseconds before the tooltip appears. Specified as 400. */
  delay?: number
  className?: string
}

/**
 * Fades in after 400ms with no movement. Tooltips repeat information that is also available by
 * label; they never hold the only copy of anything important (no hover-only features).
 */
export function Tooltip({ content, children, side = 'top', delay = 400, className }: TooltipProps) {
  return (
    <RadixTooltip.Provider delayDuration={delay} skipDelayDuration={0}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content
            side={side}
            sideOffset={6}
            className={cn(
              'z-tooltip max-w-[280px] animate-tip-in rounded-md bg-ink-900 px-2 py-1 text-caption normal-case tracking-normal text-ink-0 shadow-md',
              className,
            )}
          >
            {content}
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  )
}
