import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/utils/cn'

/** One polite "Loading" announcement for a group of placeholders. */
function Loading({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

const LINE_WIDTHS = ['w-full', 'w-full', 'w-[75%]', 'w-full', 'w-[60%]']

/** Lines of text, as in a card body or a note. */
export function SectionSkeleton({ lines = 4, className }: { lines?: number; className?: string }) {
  return (
    <Loading label="Loading section" className={cn('space-y-3', className)}>
      <Skeleton className="h-[20px] w-[40%]" />
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={cn('h-[14px]', LINE_WIDTHS[index % LINE_WIDTHS.length])} />
      ))}
    </Loading>
  )
}

/** A card with a title row and body lines. */
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <Loading label="Loading card" className={cn('rounded-lg border bg-ink-0 p-4', className)}>
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-[16px] w-[50%]" />
          <Skeleton className="h-[12px] w-[30%]" />
        </div>
      </div>
      <Skeleton className="mt-4 h-[14px] w-full" />
      <Skeleton className="mt-2 h-[14px] w-[70%]" />
    </Loading>
  )
}

/** Header row plus body rows, shaped like a `DataTable`. */
export function TableSkeleton({
  rows = 6,
  columns = 5,
  className,
}: {
  rows?: number
  columns?: number
  className?: string
}) {
  return (
    <Loading
      label="Loading table"
      className={cn('overflow-hidden rounded-lg border bg-ink-0', className)}
    >
      <div className="flex gap-4 border-b bg-ink-50 px-4 py-3">
        {Array.from({ length: columns }, (_, index) => (
          <Skeleton key={index} className="h-[12px] flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex gap-4 border-b px-4 py-3 last:border-b-0">
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton key={column} className="h-[14px] flex-1" />
          ))}
        </div>
      ))}
    </Loading>
  )
}

/** The patient banner or system banner while it loads. */
export function BannerSkeleton({ className }: { className?: string }) {
  return (
    <Loading
      label="Loading banner"
      className={cn('flex items-center gap-3 border-b bg-ink-0 p-4', className)}
    >
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-[16px] w-[40%]" />
        <Skeleton className="h-[12px] w-[65%]" />
      </div>
    </Loading>
  )
}

/** A full page: title row, KPI cards, and a table. Shown while a lazy route and its data load. */
export function PageSkeleton({ className }: { className?: string }) {
  return (
    <Loading label="Loading page" className={cn('space-y-6', className)}>
      <div className="space-y-2">
        <Skeleton className="h-[28px] w-[40%] max-w-[320px]" />
        <Skeleton className="h-[14px] w-[60%] max-w-[480px]" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <CardSkeleton key={index} />
        ))}
      </div>
      <TableSkeleton />
    </Loading>
  )
}
