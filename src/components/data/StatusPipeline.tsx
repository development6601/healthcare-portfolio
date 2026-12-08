import { m } from 'motion/react'
import { AnimatedCheck } from '@/components/ui/AnimatedCheck'
import { duration, ease, spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

export interface PipelineStage {
  id: string
  label: string
  /** Under the label, for example the time the stage was reached. */
  meta?: string
}

type StageState = 'done' | 'current' | 'upcoming'

const stateOf = (index: number, current: number): StageState =>
  index < current ? 'done' : index === current ? 'current' : 'upcoming'

const STATE_WORD: Record<StageState, string> = {
  done: 'completed',
  current: 'current',
  upcoming: 'upcoming',
}

interface StepTrackProps {
  stages: PipelineStage[]
  /** Zero-based index of the current stage. A value past the end marks every stage completed. */
  current: number
  label: string
  /** Shows step numbers in the circles instead of empty rings. */
  numbered?: boolean
  /** Makes completed stages buttons, for stepping back in a form. */
  onSelect?: (index: number) => void
}

const MIN_STAGE_WIDTH = 96

/** The connected circles shared by StatusPipeline and FormStepper. Connectors fill red in 400ms. */
export function StepTrack({ stages, current, label, numbered = false, onSelect }: StepTrackProps) {
  const { reduce } = useMotionPrefs()

  return (
    <div className="max-w-full overflow-x-auto pb-1">
      <ol aria-label={label} className="flex" style={{ minWidth: stages.length * MIN_STAGE_WIDTH }}>
        {stages.map((stage, index) => {
          const state = stateOf(index, current)
          const selectable = onSelect !== undefined && state === 'done'
          const circle = (
            <span
              className={cn(
                'relative flex size-6 items-center justify-center rounded-full border-2 text-caption font-semibold tracking-normal transition-colors duration-base',
                state === 'done' && 'border-primary-700 bg-primary-700 text-ink-0',
                state === 'current' && 'border-primary-700 bg-ink-0 text-primary-800',
                state === 'upcoming' && 'border-ink-300 bg-ink-0 text-ink-500',
              )}
            >
              {state === 'done' && (
                <AnimatedCheck className="size-4" drawDuration={duration.slow} strokeWidth={3} />
              )}
              {state === 'current' && (
                <m.span
                  initial={reduce ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={spring.snappy}
                  className="flex size-full items-center justify-center rounded-full bg-primary-700 text-ink-0"
                >
                  {numbered ? index + 1 : null}
                </m.span>
              )}
              {state === 'upcoming' && numbered && index + 1}
            </span>
          )
          return (
            <li
              key={stage.id}
              aria-current={state === 'current' ? 'step' : undefined}
              className="relative flex min-w-0 flex-1 flex-col items-center gap-1 px-1 text-center"
            >
              {index < stages.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[calc(50%+16px)] right-[calc(-50%+16px)] top-3 h-0.5 overflow-hidden rounded-full bg-ink-200"
                >
                  <m.span
                    className="block h-full w-full origin-left bg-primary-700"
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: index < current ? 1 : 0 }}
                    transition={{ duration: reduce ? 0 : duration.slow, ease: ease.standard }}
                  />
                </span>
              )}
              {selectable ? (
                <button
                  type="button"
                  onClick={() => onSelect(index)}
                  aria-label={`Go back to ${stage.label}`}
                  className="relative z-10 flex flex-col items-center gap-1 rounded-md focus-visible:shadow-focus focus-visible:outline-none coarse:min-h-touch"
                >
                  {circle}
                </button>
              ) : (
                <span className="relative z-10">{circle}</span>
              )}
              <span
                className={cn(
                  'text-small',
                  state === 'upcoming' ? 'text-ink-500' : 'font-medium text-ink-900',
                )}
              >
                {stage.label}
                <span className="sr-only"> ({STATE_WORD[state]})</span>
              </span>
              {stage.meta && (
                <span className="num text-caption normal-case text-ink-500">{stage.meta}</span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

interface StatusPipelineProps extends Omit<StepTrackProps, 'numbered' | 'onSelect'> {
  className?: string
}

/** Where a claim, order, or referral is in its workflow. */
export function StatusPipeline({ className, ...track }: StatusPipelineProps) {
  return (
    <div className={className}>
      <StepTrack {...track} />
    </div>
  )
}
