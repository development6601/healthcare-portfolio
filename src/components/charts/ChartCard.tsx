import { BarChart3, Download, Maximize2, Sparkles, Table2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { exportTable } from '@/components/data/exportTable'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Card } from '@/components/ui/Card'
import { IconButton } from '@/components/ui/IconButton'
import { Sheet } from '@/components/ui/Sheet'
import { Skeleton } from '@/components/ui/Skeleton'
import { FadeSwap } from '@/motion'
import { cn } from '@/utils/cn'
import { ChartSizeProvider, HiddenSeriesProvider, useChartHeight } from './chartBase'

export interface LegendItem {
  label: string
  color: string
  /** Dashed swatch for target and benchmark lines. */
  dashed?: boolean
}

export interface ChartTable {
  columns: string[]
  rows: (string | number)[][]
}

interface ChartCardProps {
  title: string
  subtitle?: string
  /** Period selector or other controls shown in the header. */
  actions?: ReactNode
  legend?: LegendItem[]
  /** Legend items become buttons that show and hide their series (line, area, and bar charts). */
  toggleSeries?: boolean
  /** One-sentence takeaway shown under the chart, for example "ED visits up 18% vs last month". */
  insight?: ReactNode
  /** The same data as text, for "View as table" and "Download data (CSV)". */
  table: ChartTable
  /** File name for the CSV download (without extension). Defaults to the title. */
  exportName?: string
  status?: 'ready' | 'loading' | 'error'
  onRetry?: () => void
  /** Shown instead of the chart when there is nothing to plot. */
  empty?: boolean
  children: ReactNode
  className?: string
}

function ChartSkeleton() {
  const height = useChartHeight()
  return (
    <div style={{ height }}>
      <Skeleton className="h-full w-full" />
    </div>
  )
}

function Swatch({ item }: { item: LegendItem }) {
  return (
    <span
      aria-hidden="true"
      className="h-0.5 w-4 shrink-0 rounded-full"
      style={
        item.dashed
          ? {
              background: `repeating-linear-gradient(to right, ${item.color} 0 4px, transparent 4px 8px)`,
            }
          : { background: item.color, height: 8, width: 8, borderRadius: 9999 }
      }
    />
  )
}

function Legend({
  items,
  hidden,
  onToggle,
}: {
  items: LegendItem[]
  hidden: ReadonlySet<string>
  onToggle?: (label: string) => void
}) {
  const toggleable = items.filter((item) => !item.dashed)
  const shown = toggleable.filter((item) => !hidden.has(item.label)).length
  return (
    <ul
      aria-label={onToggle ? 'Series' : undefined}
      className="mt-3 flex flex-wrap gap-x-4 gap-y-1"
    >
      {items.map((item) => {
        const off = hidden.has(item.label)
        return (
          <li key={item.label} className="flex items-center gap-2 text-small text-ink-600">
            {onToggle && !item.dashed ? (
              <button
                type="button"
                aria-pressed={!off}
                disabled={!off && shown <= 1}
                onClick={() => onToggle(item.label)}
                className={cn(
                  'inline-flex min-h-[28px] items-center gap-2 rounded-md px-1 transition-opacity duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 disabled:cursor-not-allowed',
                  off && 'line-through opacity-50',
                )}
              >
                <Swatch item={item} />
                {item.label}
                <span className="sr-only">{off ? ', hidden' : ', shown'}</span>
              </button>
            ) : (
              <>
                <Swatch item={item} />
                {item.label}
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function ChartDataTable({ table, title }: { table: ChartTable; title: string }) {
  return (
    <div className="max-w-full overflow-x-auto rounded-md border">
      <table className="w-full text-small">
        <caption className="sr-only">{title} data</caption>
        <thead className="bg-ink-50 text-left">
          <tr>
            {table.columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-3 py-2 text-caption uppercase text-ink-500"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={String(row[0])} className="border-t">
              {row.map((cell, index) => (
                <td key={table.columns[index]} className="num px-3 py-2 text-ink-800">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Insight({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 flex items-start gap-2 rounded-md bg-primary-50 px-3 py-2 text-small text-ink-800">
      <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary-700" />
      <span>{children}</span>
    </p>
  )
}

/**
 * Card around a chart: title, controls, legend below (optionally toggling series), an insight line,
 * "View as table" for screen readers and anyone who prefers numbers, "Download data (CSV)", and
 * "Expand" for a full-screen view. Handles loading, empty, and error.
 */
export function ChartCard({
  title,
  subtitle,
  actions,
  legend,
  toggleSeries = false,
  insight,
  table,
  exportName,
  status = 'ready',
  onRetry,
  empty = false,
  children,
  className,
}: ChartCardProps) {
  const [asTable, setAsTable] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const [message, setMessage] = useState('')
  const ready = status === 'ready' && !empty

  const toggle = (label: string) =>
    setHidden((current) => {
      const next = new Set(current)
      if (next.has(label)) next.delete(label)
      else next.add(label)
      return next
    })

  const download = async () => {
    try {
      await exportTable('csv', {
        fileName: exportName ?? title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        headers: table.columns,
        rows: table.rows.map((row) => row.map(String)),
      })
      setMessage(`Downloaded ${title} data as CSV.`)
    } catch {
      setMessage('Could not download the data. Try again.')
    }
  }

  const body = (
    <HiddenSeriesProvider value={hidden}>
      {asTable ? <ChartDataTable table={table} title={title} /> : children}
      {!asTable && legend && (
        <Legend items={legend} hidden={hidden} onToggle={toggleSeries ? toggle : undefined} />
      )}
      {insight && <Insight>{insight}</Insight>}
    </HiddenSeriesProvider>
  )

  return (
    <Card
      title={title}
      subtitle={subtitle}
      className={className}
      actions={
        <>
          {actions}
          {ready && (
            <>
              <IconButton
                icon={Table2}
                label={asTable ? 'View as chart' : 'View as table'}
                aria-pressed={asTable}
                variant={asTable ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setAsTable((value) => !value)}
              />
              <IconButton
                icon={Download}
                label="Download data (CSV)"
                size="sm"
                onClick={() => void download()}
              />
              <IconButton
                icon={Maximize2}
                label="Expand chart"
                size="sm"
                onClick={() => setExpanded(true)}
              />
            </>
          )}
        </>
      }
    >
      {status === 'loading' && <ChartSkeleton />}
      {status === 'error' && (
        <ErrorState
          compact
          title="Chart failed to load"
          description="The data could not be loaded."
          onRetry={onRetry}
        />
      )}
      {status === 'ready' && empty && (
        <EmptyState
          compact
          icon={BarChart3}
          title="No data for this period"
          description="Try a wider date range."
        />
      )}
      {ready && <FadeSwap swapKey={asTable ? 'table' : 'chart'}>{body}</FadeSwap>}
      {ready && (
        <Sheet
          open={expanded}
          onOpenChange={setExpanded}
          title={title}
          description={subtitle}
          fullScreen
        >
          <ChartSizeProvider value={{ expanded: true }}>{body}</ChartSizeProvider>
        </Sheet>
      )}
      <p role="status" className="sr-only">
        {message}
      </p>
    </Card>
  )
}
