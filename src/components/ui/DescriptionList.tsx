import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface DescriptionItem {
  label: string
  value: ReactNode
  /** Spans every column, for long values such as addresses or notes. */
  wide?: boolean
}

const COLUMNS = {
  1: '',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-2 xl:grid-cols-3',
} as const

interface DescriptionListProps {
  items: DescriptionItem[]
  /** Maximum columns: always 1 on phones, 2 from tablet, 3 from xl when requested. */
  columns?: keyof typeof COLUMNS
  className?: string
}

/** Label and value pairs. Empty values show an en dash instead of leaving a gap. */
export function DescriptionList({ items, columns = 2, className }: DescriptionListProps) {
  return (
    <dl className={cn('grid grid-cols-1 gap-x-6 gap-y-4', COLUMNS[columns], className)}>
      {items.map((item) => (
        <div
          key={item.label}
          className={cn('min-w-0', item.wide && columns > 1 && 'md:col-span-full')}
        >
          <dt className="text-caption uppercase text-ink-500">{item.label}</dt>
          <dd className="mt-0.5 break-words text-body text-ink-900">
            {item.value === null || item.value === undefined || item.value === '' ? (
              <span aria-label="Not provided">–</span>
            ) : (
              item.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
