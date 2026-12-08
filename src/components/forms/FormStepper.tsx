import { AnimatePresence, m } from 'motion/react'
import type { ReactNode } from 'react'
import { StepTrack, type PipelineStage } from '@/components/data/StatusPipeline'
import { ProgressBar } from '@/components/ui/Progress'
import { useBreakpoint } from '@/hooks/useBreakpoint'
import { useMotionPrefs } from '@/motion'

interface FormStepperProps {
  steps: PipelineStage[]
  /** Zero-based index of the current step. */
  current: number
  label: string
  /** Lets people return to a completed step. */
  onSelect?: (index: number) => void
  /**
   * Autosave / draft status beside the stepper. Pair with `useFormDraft` and
   * `<DraftStatus savedAt={savedAt} />` so wizards can resume after a reload.
   */
  draftStatus?: ReactNode
}

/** Numbered steps for a multi-step form. On phones it collapses to "Step 2 of 6" and a progress bar. */
export function FormStepper({ steps, current, label, onSelect, draftStatus }: FormStepperProps) {
  const { isPhone } = useBreakpoint()
  const active = steps[Math.min(current, steps.length - 1)]

  if (isPhone) {
    return (
      <div role="group" aria-label={label} className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-small text-ink-600">
            <span className="font-semibold text-ink-900">
              Step {Math.min(current + 1, steps.length)} of {steps.length}
            </span>
            {active && ` · ${active.label}`}
          </p>
          {draftStatus}
        </div>
        <ProgressBar
          value={(Math.min(current + 1, steps.length) / steps.length) * 100}
          label={`${label} progress`}
        />
      </div>
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="min-w-0 flex-1">
        <StepTrack stages={steps} current={current} label={label} numbered onSelect={onSelect} />
      </div>
      {draftStatus}
    </div>
  )
}

interface StepContentProps {
  /** Changes with each step, for example the step id. */
  stepKey: string
  /** 1 when moving forward, -1 when going back. */
  direction: 1 | -1
  children: ReactNode
}

/** The step body: slides in from the right when moving forward and from the left when going back (280ms). */
export function StepContent({ stepKey, direction, children }: StepContentProps) {
  const { variants } = useMotionPrefs()
  return (
    <AnimatePresence mode="wait" initial={false} custom={direction}>
      <m.div
        key={stepKey}
        custom={direction}
        variants={variants.wizardStep}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {children}
      </m.div>
    </AnimatePresence>
  )
}
