import { m } from 'motion/react'
import { duration, ease, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { AnimatedCheck } from './AnimatedCheck'

const clamp = (value: number) => Math.min(100, Math.max(0, value))

interface ProgressProps {
  /** 0 to 100. */
  value: number
  /** Names what is progressing, for example "Intake form completion". */
  label: string
  /** Shows the percentage next to the bar. */
  showValue?: boolean
  className?: string
}

/** Fills to the value in 400ms; reaching 100 turns it green and draws a check. */
export function ProgressBar({ value, label, showValue = false, className }: ProgressProps) {
  const { reduce } = useMotionPrefs()
  const percent = clamp(value)
  const complete = percent >= 100

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="h-2 flex-1 overflow-hidden rounded-full bg-ink-100"
      >
        <m.div
          className={cn(
            'h-full w-full origin-left rounded-full',
            complete ? 'bg-success' : 'bg-primary-700',
          )}
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: percent / 100 }}
          transition={{ duration: reduce ? 0 : duration.slow, ease: ease.standard }}
        />
      </div>
      {showValue && (
        <span className="num flex min-w-10 items-center justify-end gap-0.5 text-small text-ink-600">
          {complete ? (
            <AnimatedCheck className="size-4 text-success" drawDuration={duration.base} />
          ) : (
            `${Math.round(percent)}%`
          )}
        </span>
      )}
    </div>
  )
}

interface ProgressRingProps extends Omit<ProgressProps, 'showValue'> {
  /** Outer diameter in px. */
  size?: number
  strokeWidth?: number
}

/** Circular progress with the value in the center. SVG stroke animates, not layout. */
export function ProgressRing({
  value,
  label,
  size = 72,
  strokeWidth = 6,
  className,
}: ProgressRingProps) {
  const { reduce } = useMotionPrefs()
  const percent = clamp(value)
  const complete = percent >= 100
  const radius = (size - strokeWidth) / 2
  const center = size / 2

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-ink-100"
        />
        <m.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
          className={complete ? 'stroke-success' : 'stroke-primary-700'}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: percent / 100 }}
          transition={{ duration: reduce ? 0 : duration.slow, ease: ease.standard }}
        />
      </svg>
      <span className="num absolute inset-0 flex items-center justify-center text-small font-semibold text-ink-800">
        {complete ? (
          <AnimatedCheck className="size-5 text-success" drawDuration={duration.base} />
        ) : (
          `${Math.round(percent)}%`
        )}
      </span>
    </div>
  )
}
