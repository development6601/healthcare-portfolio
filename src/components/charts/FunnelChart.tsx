import { m } from 'motion/react'
import { duration, ease, useMotionPrefs } from '@/motion'
import { defaultFormat } from './chartBase'

export interface FunnelStage {
  label: string
  value: number
}

interface FunnelChartProps {
  stages: FunnelStage[]
  label: string
  valueFormat?: (value: number) => string
}

/** Stages as bars sized to the first stage, with the conversion from the previous stage. Bars grow in 400ms. */
export function FunnelChart({ stages, label, valueFormat = defaultFormat }: FunnelChartProps) {
  const { reduce } = useMotionPrefs()
  const top = stages[0]?.value || 1

  return (
    <ol aria-label={label} className="flex flex-col gap-2">
      {stages.map((stage, index) => {
        const previous = stages[index - 1]?.value
        const conversion = previous ? Math.round((stage.value / previous) * 100) : null
        return (
          <li key={stage.label} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3 text-small">
              <span className="text-ink-800">{stage.label}</span>
              <span className="num text-ink-600">
                <span className="font-semibold text-ink-900">{valueFormat(stage.value)}</span>
                {conversion !== null && ` · ${conversion}% of previous`}
              </span>
            </div>
            <div className="h-6 overflow-hidden rounded-sm bg-ink-50">
              <m.div
                className="h-full w-full origin-left rounded-sm"
                style={{
                  background: `color-mix(in srgb, var(--primary-700) ${100 - index * 15}%, var(--ink-0))`,
                }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: stage.value / top }}
                transition={{
                  duration: reduce ? 0 : duration.slow,
                  ease: ease.standard,
                  delay: reduce ? 0 : index * 0.03,
                }}
              />
            </div>
          </li>
        )
      })}
    </ol>
  )
}
