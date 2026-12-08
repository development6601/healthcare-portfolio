import { cn } from '@/utils/cn'

type Op = 'same' | 'removed' | 'added'

interface DiffRow {
  before?: string
  after?: string
  op: Op
}

/** Line diff from the longest common subsequence. Good for short notes and settings, not for huge files. */
function diffLines(before: string[], after: string[]): DiffRow[] {
  const table: number[][] = Array.from({ length: before.length + 1 }, () =>
    new Array<number>(after.length + 1).fill(0),
  )
  for (let i = before.length - 1; i >= 0; i -= 1) {
    for (let j = after.length - 1; j >= 0; j -= 1) {
      const row = table[i] as number[]
      row[j] =
        before[i] === after[j]
          ? ((table[i + 1] as number[])[j + 1] ?? 0) + 1
          : Math.max((table[i + 1] as number[])[j] ?? 0, row[j + 1] ?? 0)
    }
  }
  const rows: DiffRow[] = []
  let i = 0
  let j = 0
  while (i < before.length || j < after.length) {
    if (i < before.length && j < after.length && before[i] === after[j]) {
      rows.push({ op: 'same', before: before[i], after: after[j] })
      i += 1
      j += 1
    } else if (
      j >= after.length ||
      (i < before.length &&
        ((table[i + 1] as number[])[j] ?? 0) >= ((table[i] as number[])[j + 1] ?? 0))
    ) {
      rows.push({ op: 'removed', before: before[i] })
      i += 1
    } else {
      rows.push({ op: 'added', after: after[j] })
      j += 1
    }
  }
  return rows
}

const CELL: Record<Op, string> = {
  same: 'text-ink-800',
  removed: 'bg-primary-50 text-primary-900',
  added: 'bg-success-bg text-success',
}

interface DiffViewProps {
  before: string
  after: string
  beforeLabel?: string
  afterLabel?: string
  label: string
}

/** Side-by-side before and after. Changed lines are marked with "−" and "+" as well as color. */
export function DiffView({
  before,
  after,
  beforeLabel = 'Before',
  afterLabel = 'After',
  label,
}: DiffViewProps) {
  const rows = diffLines(before.split('\n'), after.split('\n'))
  const changes = rows.filter((row) => row.op !== 'same').length

  return (
    <div role="group" aria-label={label} className="overflow-hidden rounded-lg border">
      <p className="sr-only">{changes === 0 ? 'No changes' : `${changes} changed lines`}</p>
      <div className="grid grid-cols-1 border-b bg-ink-50 text-caption uppercase text-ink-500 md:grid-cols-2">
        <p className="px-3 py-2">{beforeLabel}</p>
        <p className="hidden border-l px-3 py-2 md:block">{afterLabel}</p>
      </div>
      <div className="overflow-x-auto font-mono text-mono">
        {rows.map((row, index) => (
          <div
            key={`${index}:${row.before ?? ''}:${row.after ?? ''}`}
            className="grid grid-cols-1 md:grid-cols-2"
          >
            {row.op !== 'added' && (
              <p
                className={cn(
                  'whitespace-pre-wrap break-words px-3 py-0.5',
                  CELL[row.op === 'same' ? 'same' : 'removed'],
                )}
              >
                <span aria-hidden="true" className="mr-2 select-none">
                  {row.op === 'removed' ? '−' : ' '}
                </span>
                <span className="sr-only">{row.op === 'removed' ? `${beforeLabel}: ` : ''}</span>
                {row.before}
              </p>
            )}
            {row.op === 'added' && <span className="hidden md:block" aria-hidden="true" />}
            {row.op !== 'removed' && (
              <p
                className={cn(
                  'whitespace-pre-wrap break-words px-3 py-0.5 md:border-l',
                  CELL[row.op === 'same' ? 'same' : 'added'],
                  row.op === 'same' && 'max-md:hidden',
                )}
              >
                <span aria-hidden="true" className="mr-2 select-none">
                  {row.op === 'added' ? '+' : ' '}
                </span>
                <span className="sr-only">{row.op === 'added' ? `${afterLabel}: ` : ''}</span>
                {row.after}
              </p>
            )}
            {row.op === 'removed' && (
              <span className="hidden border-l md:block" aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
