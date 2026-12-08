import type { ReactNode } from 'react'
import {
  Area,
  AreaChart as RAreaChart,
  Bar,
  BarChart as RBarChart,
  CartesianGrid,
  Line,
  LineChart as RLineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { duration, useMotionPrefs } from '@/motion'
import {
  AXIS_COLOR,
  AXIS_TICK,
  defaultFormat,
  GRID_COLOR,
  TARGET_COLOR,
  useChartHeight,
  useHiddenSeries,
  vizColor,
  type CartesianChartProps,
} from './chartBase'
import { ChartTooltip } from './ChartTooltip'

const DRAW_MS = duration.deliberate * 1000
const GROW_MS = duration.slow * 1000
const MAX_DOT_POINTS = 12

interface FrameProps extends CartesianChartProps {
  /** The Recharts chart element: it receives the shared axes, grid, tooltip, and target line. */
  chart: (children: ReactNode) => ReactNode
  horizontal?: boolean
}

/** Shared axes, grid, tooltip, and dashed target line for the cartesian charts. */
function Frame({
  xKey,
  label,
  valueFormat = defaultFormat,
  height,
  target,
  chart,
  horizontal = false,
  children,
}: FrameProps & { children: ReactNode }) {
  const { reduce } = useMotionPrefs()
  const resolvedHeight = useChartHeight(height)
  const axes = horizontal ? (
    <>
      <XAxis
        type="number"
        tick={AXIS_TICK}
        tickLine={false}
        axisLine={false}
        tickFormatter={valueFormat}
        stroke={AXIS_COLOR}
      />
      <YAxis
        type="category"
        dataKey={xKey}
        width="auto"
        tick={AXIS_TICK}
        tickLine={false}
        stroke={AXIS_COLOR}
      />
    </>
  ) : (
    <>
      <XAxis
        dataKey={xKey}
        tick={AXIS_TICK}
        tickLine={false}
        stroke={AXIS_COLOR}
        interval="preserveStartEnd"
        minTickGap={16}
      />
      <YAxis
        width="auto"
        tick={AXIS_TICK}
        tickLine={false}
        axisLine={false}
        tickFormatter={valueFormat}
      />
    </>
  )

  return (
    <div role="group" aria-label={label} style={{ height: resolvedHeight }} className="w-full">
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 320, height: resolvedHeight }}
      >
        {chart(
          <>
            <CartesianGrid stroke={GRID_COLOR} vertical={horizontal} horizontal={!horizontal} />
            {axes}
            <Tooltip
              content={<ChartTooltip valueFormat={valueFormat} />}
              cursor={{ stroke: 'var(--ink-300)', fill: 'var(--ink-50)' }}
              isAnimationActive={!reduce}
              animationDuration={60}
            />
            {target && (
              <ReferenceLine
                {...(horizontal ? { x: target.value } : { y: target.value })}
                stroke={TARGET_COLOR}
                strokeDasharray="4 4"
                ifOverflow="extendDomain"
              />
            )}
            {children}
          </>,
        )}
      </ResponsiveContainer>
    </div>
  )
}

const MARGIN = { top: 8, right: 8, bottom: 0, left: 0 }

/** Lines draw left to right in 600ms; points pop in at the end. Data changes morph. */
export function LineChart(props: CartesianChartProps) {
  const { reduce } = useMotionPrefs()
  const hidden = useHiddenSeries()
  const { data, series } = props
  return (
    <Frame
      {...props}
      chart={(inner) => (
        <RLineChart data={data} margin={MARGIN}>
          {inner}
        </RLineChart>
      )}
    >
      {series.map((item, index) => (
        <Line
          key={item.key}
          type="monotone"
          dataKey={item.key}
          name={item.label}
          hide={hidden.has(item.label)}
          stroke={item.color ?? vizColor(index)}
          strokeWidth={2}
          dot={
            data.length <= MAX_DOT_POINTS
              ? { r: 3, fill: item.color ?? vizColor(index), strokeWidth: 0 }
              : false
          }
          activeDot={{ r: 5.6 }}
          isAnimationActive={!reduce}
          animationDuration={DRAW_MS}
        />
      ))}
    </Frame>
  )
}

/** Same as the line chart with a soft fill under each line that fades in. */
export function AreaChart(props: CartesianChartProps & { stacked?: boolean }) {
  const { reduce } = useMotionPrefs()
  const hidden = useHiddenSeries()
  const { data, series, stacked = false } = props
  return (
    <Frame
      {...props}
      chart={(inner) => (
        <RAreaChart data={data} margin={MARGIN}>
          {inner}
        </RAreaChart>
      )}
    >
      {series.map((item, index) => (
        <Area
          key={item.key}
          type="monotone"
          dataKey={item.key}
          name={item.label}
          hide={hidden.has(item.label)}
          stackId={stacked ? 'stack' : undefined}
          stroke={item.color ?? vizColor(index)}
          fill={item.color ?? vizColor(index)}
          fillOpacity={0.15}
          strokeWidth={2}
          activeDot={{ r: 5.6 }}
          isAnimationActive={!reduce}
          animationDuration={DRAW_MS}
        />
      ))}
    </Frame>
  )
}

interface BarChartProps extends CartesianChartProps {
  /** Stacks the series on top of each other. */
  stacked?: boolean
  /** Horizontal bars for long category names. */
  horizontal?: boolean
}

/** Bars grow from the baseline in 400ms with a small per-series stagger. */
export function BarChart(props: BarChartProps) {
  const { reduce } = useMotionPrefs()
  const hidden = useHiddenSeries()
  const { data, series, stacked = false, horizontal = false } = props
  return (
    <Frame
      {...props}
      horizontal={horizontal}
      chart={(inner) => (
        <RBarChart data={data} margin={MARGIN} layout={horizontal ? 'vertical' : 'horizontal'}>
          {inner}
        </RBarChart>
      )}
    >
      {series.map((item, index) => (
        <Bar
          key={item.key}
          dataKey={item.key}
          name={item.label}
          hide={hidden.has(item.label)}
          fill={item.color ?? vizColor(index)}
          stackId={stacked ? 'stack' : undefined}
          radius={stacked ? 0 : horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
          maxBarSize={36}
          isAnimationActive={!reduce}
          animationDuration={GROW_MS}
          animationBegin={index * 30}
        />
      ))}
    </Frame>
  )
}

export function StackedBarChart(props: Omit<BarChartProps, 'stacked'>) {
  return <BarChart {...props} stacked />
}
