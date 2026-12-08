import { ChevronDown, Sparkles } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Tag'
import { Collapse } from '@/motion'
import { cn } from '@/utils/cn'

interface InsightCardProps {
  title: string
  /** The finding in one or two sentences. */
  finding: string
  /** Facts behind the finding, shown under "Why this?". */
  evidence?: string[]
  confidence?: 'High' | 'Medium' | 'Low'
  onAccept?: () => void
  onDismiss?: () => void
  onSnooze?: () => void
  className?: string
}

/** An AI-generated suggestion. The faint gradient border marks it as AI so it is never mistaken for a record. */
export function InsightCard({
  title,
  finding,
  evidence,
  confidence,
  onAccept,
  onDismiss,
  onSnooze,
  className,
}: InsightCardProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  return (
    <article
      aria-label={`AI insight: ${title}`}
      className={cn(
        'rounded-lg bg-gradient-to-br from-primary-400/20 to-warning/20 p-px shadow-xs',
        className,
      )}
    >
      <div className="flex flex-col gap-3 rounded-[calc(var(--radius-lg)-1px)] bg-ink-0 p-4">
        <header className="flex flex-wrap items-center gap-2">
          <Sparkles aria-hidden="true" className="size-4 text-primary-700" strokeWidth={1.5} />
          <Tag>AI-generated</Tag>
          {confidence && <Tag>{confidence} confidence</Tag>}
        </header>
        <div>
          <h3 className="text-h3 text-ink-900">{title}</h3>
          <p className="mt-1 text-body text-ink-800">{finding}</p>
        </div>
        {evidence && evidence.length > 0 && (
          <div>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
              className="inline-flex items-center gap-1 rounded-sm text-small font-medium text-primary-800 hover:underline coarse:min-h-touch"
            >
              Why this?
              <ChevronDown
                aria-hidden="true"
                className={cn('size-4 transition-transform duration-base', open && 'rotate-180')}
              />
            </button>
            <Collapse open={open} id={panelId}>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-small text-ink-600">
                {evidence.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Collapse>
          </div>
        )}
        {(onAccept || onDismiss || onSnooze) && (
          <footer className="flex flex-wrap gap-2">
            {onAccept && (
              <Button size="sm" onClick={onAccept}>
                Accept
              </Button>
            )}
            {onSnooze && (
              <Button size="sm" variant="secondary" onClick={onSnooze}>
                Snooze
              </Button>
            )}
            {onDismiss && (
              <Button size="sm" variant="ghost" onClick={onDismiss}>
                Dismiss
              </Button>
            )}
          </footer>
        )}
      </div>
    </article>
  )
}
