import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { duration, useMotionPrefs } from '@/motion'
import { AXIS_COLOR, AXIS_TICK, GRID_COLOR, useChartHeight, vizColor } from './chartBase'

export interface ScatterGroup {
  name: string
  points: { x: number; y: number }[]
  color?: string
}

interface ScatterPlotProps {
  groups: ScatterGroup[]
  label: string
  xLabel: string
  yLabel: string
  height?: number
}

interface ScatterTooltipProps {
  active?: boolean
  payload?: readonly { name?: string | number; value?: unknown }[]
}

function ScatterTooltip({ active, payload }: ScatterTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-md border bg-ink-0 px-3 py-2 text-small shadow-md">
      {payload.map((entry) => (
        <p key={String(entry.name)} className="text-ink-800">
          <span className="text-ink-600">{entry.name}: </span>
          <span className="num font-semibold">{String(entry.value)}</span>
        </p>
      ))}
    </div>
  )
}

/** Two measures plotted against each other, one dot per entity, for example cost versus risk score. */
export function ScatterPlot({ groups, label, xLabel, yLabel, height }: ScatterPlotProps) {
  const { reduce } = useMotionPrefs()
  const resolvedHeight = useChartHeight(height)

  return (
    <div role="group" aria-label={label} style={{ height: resolvedHeight }} className="w-full">
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 320, height: resolvedHeight }}
      >
        <ScatterChart margin={{ top: 8, right: 8, bottom: 16, left: 0 }}>
          <CartesianGrid stroke={GRID_COLOR} />
          <XAxis
            type="number"
            dataKey="x"
            name={xLabel}
            tick={AXIS_TICK}
            tickLine={false}
            stroke={AXIS_COLOR}
            label={{
              value: xLabel,
              position: 'insideBottom',
              offset: -8,
              fill: AXIS_COLOR,
              fontSize: 12,
            }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name={yLabel}
            width="auto"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            content={<ScatterTooltip />}
            cursor={{ strokeDasharray: '3 3' }}
            isAnimationActive={false}
          />
          {groups.map((group, index) => (
            <Scatter
              key={group.name}
              name={group.name}
              data={group.points}
              fill={group.color ?? vizColor(index)}
              isAnimationActive={!reduce}
              animationDuration={duration.slow * 1000}
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  )
}
