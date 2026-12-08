import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Select } from '@/components/forms/Select'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'

interface TablePaginationProps {
  total: number
  pageIndex: number
  pageSize: number
  pageSizes: number[]
  onPageChange: (pageIndex: number) => void
  onPageSizeChange: (pageSize: number) => void
}

/** Rows per page, "1–25 of 312", and previous / next (tablets and desktops). */
export function TablePagination({
  total,
  pageIndex,
  pageSize,
  pageSizes,
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const first = total === 0 ? 0 : pageIndex * pageSize + 1
  const last = Math.min(total, (pageIndex + 1) * pageSize)
  const pageCount = Math.max(1, Math.ceil(total / pageSize))

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="flex items-center gap-2 text-small text-ink-600">
        <span aria-hidden="true">Rows per page</span>
        <Select
          label="Rows per page"
          hideLabel
          value={String(pageSize)}
          onValueChange={(value) => onPageSizeChange(Number(value))}
          options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
          className="w-[5rem]"
        />
      </div>
      <div className="flex items-center gap-2">
        <p aria-live="polite" className="text-small text-ink-600">
          {first}–{last} of {total}
        </p>
        <IconButton
          icon={ChevronLeft}
          label="Previous page"
          variant="secondary"
          size="sm"
          disabled={pageIndex === 0}
          onClick={() => onPageChange(pageIndex - 1)}
        />
        <IconButton
          icon={ChevronRight}
          label="Next page"
          variant="secondary"
          size="sm"
          disabled={pageIndex >= pageCount - 1}
          onClick={() => onPageChange(pageIndex + 1)}
        />
      </div>
    </nav>
  )
}

/** Phones replace page numbers with "Load more". */
export function LoadMore({
  shown,
  total,
  onLoadMore,
}: {
  shown: number
  total: number
  onLoadMore: () => void
}) {
  return (
    <div className="flex flex-col items-center gap-2 py-3">
      <p aria-live="polite" className="text-small text-ink-600">
        Showing {Math.min(shown, total)} of {total}
      </p>
      {shown < total && (
        <Button onClick={onLoadMore} className="w-full">
          Load more
        </Button>
      )}
    </div>
  )
}
