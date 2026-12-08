import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { CountUp, duration, useMotionPrefs } from '@/motion'
import { defaultFormat, useChartHeight, vizColor } from './chartBase'
import { ChartTooltip } from './ChartTooltip'

export interface DonutSlice {
  name: string
  value: number
  color?: string
}

interface DonutChartProps {
  slices: DonutSlice[]
  label: string
  /** Caption under the total, for example "Claims". */
  totalLabel?: string
  valueFormat?: (value: number) => string
  height?: number
}

/** Segments sweep clockwise in 600ms and the total in the center counts up. */
export function DonutChart({
  slices,
  label,
  totalLabel,
  valueFormat = defaultFormat,
  height,
}: DonutChartProps) {
  const { reduce } = useMotionPrefs()
  const resolvedHeight = useChartHeight(height)
  const total = slices.reduce((sum, slice) => sum + slice.value, 0)

  return (
    <div
      role="group"
      aria-label={label}
      className="relative w-full"
      style={{ height: resolvedHeight }}
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 240, height: resolvedHeight }}
      >
        <PieChart accessibilityLayer>
          <Tooltip
            content={<ChartTooltip valueFormat={valueFormat} />}
            isAnimationActive={!reduce}
            animationDuration={60}
          />
          <Pie
            data={slices}
            dataKey="value"
            nameKey="name"
            innerRadius="62%"
            outerRadius="90%"
            paddingAngle={slices.length > 1 ? 2 : 0}
            startAngle={90}
            endAngle={-270}
            stroke="var(--ink-0)"
            isAnimationActive={!reduce}
            animationDuration={duration.deliberate * 1000}
          >
            {slices.map((slice, index) => (
              <Cell key={slice.name} fill={slice.color ?? vizColor(index)} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <CountUp value={total} format={valueFormat} className="text-kpi text-ink-900" />
        {totalLabel && <span className="text-small text-ink-500">{totalLabel}</span>}
      </div>
    </div>
  )
}
