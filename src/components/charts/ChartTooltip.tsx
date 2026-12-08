import { defaultFormat } from './chartBase'

interface TooltipEntry {
  name?: string | number
  value?: string | number | readonly (string | number)[]
  color?: string
}

interface ChartTooltipProps {
  active?: boolean
  payload?: readonly TooltipEntry[]
  label?: string | number
  valueFormat?: (value: number) => string
}

/** Tooltip card shared by every Recharts chart. Hover or tap a point to show it. */
export function ChartTooltip({
  active,
  payload,
  label,
  valueFormat = defaultFormat,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-md border bg-ink-0 px-3 py-2 text-small shadow-md">
      {label !== undefined && label !== '' && (
        <p className="mb-1 font-semibold text-ink-900">{label}</p>
      )}
      <ul className="flex flex-col gap-0.5">
        {payload.map((entry) => (
          <li key={String(entry.name)} className="flex items-center gap-2 text-ink-800">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full"
              style={{ background: entry.color }}
            />
            <span className="text-ink-600">{entry.name}</span>
            <span className="num ml-auto pl-3 font-semibold">
              {typeof entry.value === 'number' ? valueFormat(entry.value) : String(entry.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
