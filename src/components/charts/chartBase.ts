import { createContext, useContext } from 'react'
import { useBreakpoint } from '@/hooks/useBreakpoint'

/** Ordered data-visualization palette (design system 2.5). Colors stay CSS variables so themes follow. */
export const VIZ = [
  'var(--viz-1)',
  'var(--viz-2)',
  'var(--viz-3)',
  'var(--viz-4)',
  'var(--viz-5)',
  'var(--viz-6)',
  'var(--viz-7)',
] as const

export const GRID_COLOR = 'var(--ink-200)'
export const AXIS_COLOR = 'var(--ink-500)'
export const TARGET_COLOR = 'var(--viz-3)'

export function vizColor(index: number): string {
  return VIZ[index % VIZ.length] ?? VIZ[0]
}

export type Datum = Record<string, string | number>

export interface Series {
  key: string
  label: string
  color?: string
}

export interface TargetLine {
  value: number
  label: string
}

export interface CartesianChartProps {
  data: Datum[]
  /** Key of the category (x) value in each datum. */
  xKey: string
  series: Series[]
  /** Names the chart for assistive tech; ChartCard also offers "View as table". */
  label: string
  valueFormat?: (value: number) => string
  /** Overrides the responsive height. */
  height?: number
  target?: TargetLine
}

export const defaultFormat = (value: number): string => value.toLocaleString('en-US')

/** ChartCard provides `expanded` so a chart fills the full-screen view. */
const ChartSizeContext = createContext({ expanded: false })
export const ChartSizeProvider = ChartSizeContext.Provider

/** Series labels the user hid by toggling ChartCard legend items. */
const HiddenSeriesContext = createContext<ReadonlySet<string>>(new Set())
export const HiddenSeriesProvider = HiddenSeriesContext.Provider
export function useHiddenSeries(): ReadonlySet<string> {
  return useContext(HiddenSeriesContext)
}

/** Phones 220px, tablets 260px, desktop 300px, expanded 420px, unless a height is given. */
export function useChartHeight(override?: number): number {
  const { expanded } = useContext(ChartSizeContext)
  const { isPhone, isTablet } = useBreakpoint()
  if (override) return override
  if (expanded) return 420
  if (isPhone) return 220
  return isTablet ? 260 : 300
}

export const AXIS_TICK = { fill: AXIS_COLOR, fontSize: 12 }
