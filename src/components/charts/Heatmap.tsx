import { m } from 'motion/react'
import { duration, ease, useMotionPrefs } from '@/motion'
import { defaultFormat } from './chartBase'

interface HeatmapProps {
  rows: string[]
  columns: string[]
  /** `values[row][column]`. */
  values: number[][]
  label: string
  valueFormat?: (value: number) => string
  /** Value that maps to the darkest cell. Defaults to the largest value. */
  max?: number
}

const ROW_STAGGER = 0.015
const MAX_DELAY = 0.4
const DARK_TEXT_BELOW = 55

/** Cells fade in row by row (15ms per row, 400ms at most). It is a real table, so values are readable by screen readers. */
export function Heatmap({
  rows,
  columns,
  values,
  label,
  valueFormat = defaultFormat,
  max,
}: HeatmapProps) {
  const { reduce } = useMotionPrefs()
  const peak = max ?? Math.max(1, ...values.flat())

  return (
    <div className="max-w-full overflow-x-auto">
      <table aria-label={label} className="w-full border-separate border-spacing-0.5 text-caption">
        <thead>
          <tr>
            <td />
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-1 pb-1 text-center font-medium normal-case text-ink-500"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row}>
              <th
                scope="row"
                className="whitespace-nowrap pr-2 text-left font-medium normal-case text-ink-500"
              >
                {row}
              </th>
              {columns.map((column, columnIndex) => {
                const value = values[rowIndex]?.[columnIndex] ?? 0
                const percent = Math.round(Math.min(1, value / peak) * 100)
                return (
                  <td key={column} className="p-0">
                    <m.div
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        duration: duration.base,
                        ease: ease.standard,
                        delay: Math.min(MAX_DELAY, rowIndex * ROW_STAGGER),
                      }}
                      className="num flex h-8 min-w-8 items-center justify-center rounded-sm"
                      style={{
                        background: `color-mix(in srgb, var(--primary-700) ${percent}%, var(--ink-0))`,
                        color: percent < DARK_TEXT_BELOW ? 'var(--ink-900)' : 'var(--ink-0)',
                      }}
                    >
                      {valueFormat(value)}
                    </m.div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
