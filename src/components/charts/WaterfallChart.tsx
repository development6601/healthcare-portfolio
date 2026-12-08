import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { duration, useMotionPrefs } from '@/motion'
import { AXIS_COLOR, AXIS_TICK, defaultFormat, GRID_COLOR, useChartHeight } from './chartBase'

export interface WaterfallStep {
  label: string
  /** Signed change, or the absolute amount when `total` is set. */
  value: number
  /** Draws a full bar from zero, for example "Net revenue". */
  total?: boolean
}

interface WaterfallChartProps {
  steps: WaterfallStep[]
  label: string
  valueFormat?: (value: number) => string
  height?: number
}

interface WaterfallBar {
  label: string
  base: number
  size: number
  value: number
  color: string
}

function buildBars(steps: WaterfallStep[]): WaterfallBar[] {
  let running = 0
  return steps.map((step) => {
    if (step.total) {
      running = step.value
      return {
        label: step.label,
        base: 0,
        size: step.value,
        value: step.value,
        color: 'var(--viz-3)',
      }
    }
    const start = running
    running += step.value
    return {
      label: step.label,
      base: Math.min(start, running),
      size: Math.abs(step.value),
      value: step.value,
      color: step.value >= 0 ? 'var(--viz-6)' : 'var(--viz-1)',
    }
  })
}

interface WaterfallTooltipProps {
  active?: boolean
  payload?: readonly { payload?: WaterfallBar }[]
  valueFormat: (value: number) => string
}

function WaterfallTooltip({ active, payload, valueFormat }: WaterfallTooltipProps) {
  const bar = payload?.[0]?.payload
  if (!active || !bar) return null
  return (
    <div className="rounded-md border bg-ink-0 px-3 py-2 text-small shadow-md">
      <p className="font-semibold text-ink-900">{bar.label}</p>
      <p className="num text-ink-800">
        {bar.value > 0 && bar.color === 'var(--viz-6)' ? '+' : ''}
        {valueFormat(bar.value)}
      </p>
    </div>
  )
}

/** Running total from step to step: increases green, decreases red, totals neutral. */
export function WaterfallChart({
  steps,
  label,
  valueFormat = defaultFormat,
  height,
}: WaterfallChartProps) {
  const { reduce } = useMotionPrefs()
  const resolvedHeight = useChartHeight(height)
  const bars = buildBars(steps)

  return (
    <div role="group" aria-label={label} style={{ height: resolvedHeight }} className="w-full">
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 320, height: resolvedHeight }}
      >
        <BarChart data={bars} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis
            dataKey="label"
            tick={AXIS_TICK}
            tickLine={false}
            stroke={AXIS_COLOR}
            interval={0}
          />
          <YAxis
            width="auto"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            tickFormatter={valueFormat}
          />
          <Tooltip
            content={<WaterfallTooltip valueFormat={valueFormat} />}
            cursor={{ fill: 'var(--ink-50)' }}
            isAnimationActive={false}
          />
          <Bar dataKey="base" stackId="w" fill="transparent" isAnimationActive={false} />
          <Bar
            dataKey="size"
            stackId="w"
            maxBarSize={44}
            radius={[4, 4, 0, 0]}
            isAnimationActive={!reduce}
            animationDuration={duration.slow * 1000}
          >
            {bars.map((bar) => (
              <Cell key={bar.label} fill={bar.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
