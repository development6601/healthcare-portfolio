import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { m } from 'motion/react'
import { Sparkline } from '@/components/charts/Sparkline'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { CountUp, duration, ease, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

export interface KpiDelta {
  /** Signed change in percent versus the comparison period. */
  percent: number
  /** Which direction is an improvement. Lower is better for wait times and denial rates. */
  goodWhen?: 'up' | 'down'
  /** For example "vs last week". */
  comparedTo?: string
}

export interface KpiTarget {
  value: number
  /** Which side of the target is good. Default "up" (at or above target is met). */
  goodWhen?: 'up' | 'down'
}

interface KpiCardProps {
  label: string
  value: number
  /** Formats the value while it counts, for example `formatCurrency`. */
  format?: (value: number) => string
  delta?: KpiDelta
  /** Shows "Target 85%" with a progress bar toward it. */
  target?: KpiTarget
  /** Small print under the card, for example "As of 9:42 AM" or the metric definition. */
  footnote?: string
  /** Recent values for the trend line. */
  sparkline?: number[]
  /** 3px gradient accent along the top. Use on the one primary KPI of a page. */
  accent?: boolean
  /** Makes the whole card a button, for example to open the underlying list. */
  onClick?: () => void
  status?: 'ready' | 'loading' | 'error'
  onRetry?: () => void
  className?: string
}

const COUNT_FINISHES = 0.6
const defaultFormat = (value: number) => value.toLocaleString('en-US')

function DeltaChip({ delta }: { delta: KpiDelta }) {
  const { reduce } = useMotionPrefs()
  const { percent, goodWhen = 'up', comparedTo } = delta
  const direction = percent === 0 ? 0 : percent > 0 ? 1 : -1
  const good = direction === 0 ? null : direction > 0 === (goodWhen === 'up')
  const Icon = direction === 0 ? Minus : direction > 0 ? ArrowUp : ArrowDown
  const tone =
    good === null
      ? 'bg-neutral-bg text-neutral'
      : good
        ? 'bg-success-bg text-success'
        : 'bg-primary-50 text-primary-800'
  const words =
    direction === 0 ? 'No change' : `${direction > 0 ? 'Up' : 'Down'} ${Math.abs(percent)} percent`

  return (
    <m.span
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: duration.base,
        ease: ease.standard,
        delay: reduce ? 0 : COUNT_FINISHES,
      }}
      className="flex flex-wrap items-center gap-x-2 text-small text-ink-500"
    >
      <span
        className={cn('inline-flex items-center gap-0.5 rounded-sm px-1 py-0.5 text-caption', tone)}
      >
        <m.span
          aria-hidden="true"
          animate={reduce ? undefined : { y: direction === 0 ? 0 : [0, -2 * direction, 0] }}
          transition={{ duration: duration.slow, delay: COUNT_FINISHES + duration.base }}
          className="inline-flex"
        >
          <Icon className="size-4" strokeWidth={2} />
        </m.span>
        <span className="num" aria-hidden="true">
          {Math.abs(percent)}%
        </span>
        <span className="sr-only">{words}</span>
      </span>
      {comparedTo && <span>{comparedTo}</span>}
    </m.span>
  )
}

function TargetProgress({
  value,
  target,
  format,
}: {
  value: number
  target: KpiTarget
  format: (value: number) => string
}) {
  const { reduce } = useMotionPrefs()
  const goodWhen = target.goodWhen ?? 'up'
  const met = goodWhen === 'up' ? value >= target.value : value <= target.value
  const ratio =
    goodWhen === 'up'
      ? target.value === 0
        ? 1
        : value / target.value
      : value === 0
        ? 1
        : target.value / value
  const fill = Math.max(0, Math.min(1, ratio))
  const percent = Math.round(ratio * 100)

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 text-caption text-ink-500">
        <span>
          Target <span className="num text-ink-700">{format(target.value)}</span>
        </span>
        <span className={cn('num font-medium', met ? 'text-success' : 'text-ink-700')}>
          {met ? 'Met' : `${percent}% of target`}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`${percent}% of target`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(fill * 100)}
        className="h-1.5 overflow-hidden rounded-full bg-ink-100"
      >
        <m.div
          className={cn('h-full origin-left rounded-full', met ? 'bg-success' : 'bg-primary-700')}
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: fill }}
          transition={{ duration: duration.slow, ease: ease.standard, delay: reduce ? 0 : 0.2 }}
        />
      </div>
    </div>
  )
}

/** Headline number with a count-up, a delta chip, an optional target with progress, and a trend line. */
export function KpiCard({
  label,
  value,
  format,
  delta,
  target,
  footnote,
  sparkline,
  accent = false,
  onClick,
  status = 'ready',
  onRetry,
  className,
}: KpiCardProps) {
  const surface = cn(
    'relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-lg border bg-ink-0 p-4 text-left shadow-xs',
    onClick && 'card-lift w-full focus-visible:outline-none focus-visible:shadow-focus',
    className,
  )

  const content = (
    <>
      {accent && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-primary-700 to-primary-400"
        />
      )}
      <span className="text-caption uppercase text-ink-500">{label}</span>
      {status === 'loading' && (
        <>
          <Skeleton className="h-[36px] w-[96px]" />
          <Skeleton className="h-4 w-[128px]" />
        </>
      )}
      {status === 'error' && (
        <div role="alert" className="flex flex-col items-start gap-2">
          <p className="text-small text-ink-600">Could not load this number.</p>
          {onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      )}
      {status === 'ready' && (
        <>
          <div className="flex items-end justify-between gap-3">
            <CountUp value={value} format={format} className="text-kpi text-ink-900" />
            {sparkline && <Sparkline values={sparkline} className="w-[96px] min-w-0 shrink-0" />}
          </div>
          {delta && <DeltaChip delta={delta} />}
          {target && (
            <TargetProgress value={value} target={target} format={format ?? defaultFormat} />
          )}
          {footnote && <span className="text-caption text-ink-500">{footnote}</span>}
        </>
      )}
    </>
  )

  return onClick && status === 'ready' ? (
    <button type="button" onClick={onClick} className={surface}>
      {content}
    </button>
  ) : (
    <div className={surface}>{content}</div>
  )
}
