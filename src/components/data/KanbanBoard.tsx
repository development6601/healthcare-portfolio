import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { m } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ActionMenu } from '@/components/ui/ActionMenu'
import { Chip } from '@/components/ui/Chip'
import { CountBadge } from '@/components/ui/CountBadge'
import { InlineAlert } from '@/components/ui/InlineAlert'
import { Skeleton } from '@/components/ui/Skeleton'
import { useBreakpoint } from '@/hooks/useBreakpoint'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

export interface KanbanColumn<T> {
  id: string
  title: string
  cards: T[]
  /** Work-in-progress limit. The header warns when the column holds more cards than this. */
  limit?: number
}

export interface KanbanMove {
  cardId: string
  fromColumnId: string
  toColumnId: string
  /** Position in the destination column after the move. */
  toIndex: number
}

interface KanbanBoardProps<T extends { id: string }> {
  columns: KanbanColumn<T>[]
  renderCard: (card: T) => ReactNode
  /** Accessible name of a card, used by the drag handle and the "Move to" menu. */
  cardLabel: (card: T) => string
  onMove: (move: KanbanMove) => void
  /** Return the reason a move is not allowed, or null when it is. */
  canMove?: (card: T, fromColumnId: string, toColumnId: string) => string | null
  /** Column total under the title, for example the summed claim amount. */
  columnSummary?: (cards: T[]) => ReactNode
  /** Names the board, for example "Referral pipeline". */
  label: string
  status?: 'ready' | 'loading' | 'error'
  onRetry?: () => void
  className?: string
}

type Layout = Record<string, string[]>

const INVALID_SHAKE = [0, -6, 6, -6, 6, 0]
const MESSAGE_MS = 5000

function CardShell({
  id,
  columnId,
  disabled,
  invalid,
  label,
  menu,
  children,
}: {
  id: string
  columnId: string
  disabled: boolean
  invalid: boolean
  label: string
  menu: ReactNode
  children: ReactNode
}) {
  const { reduce } = useMotionPrefs()
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    data: { columnId },
    disabled,
  })

  return (
    <m.li
      ref={setNodeRef}
      animate={invalid && !reduce ? { x: INVALID_SHAKE } : { x: 0 }}
      transition={{ duration: 0.3, ease: 'linear' }}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...(disabled ? {} : listeners)}
      className={cn(
        'touch-manipulation list-none rounded-lg border bg-ink-0 shadow-xs',
        isDragging && 'opacity-40',
        invalid && 'ring-2 ring-primary-700',
      )}
    >
      <div className="flex items-start gap-1 p-3">
        {!disabled && (
          <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            aria-label={`Reorder ${label}`}
            className="-ml-1 mt-0.5 flex size-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-ink-400 hover:text-ink-800 focus-visible:shadow-focus focus-visible:outline-none coarse:h-touch coarse:w-touch"
          >
            <GripVertical aria-hidden="true" className="size-4" />
          </button>
        )}
        <div className="min-w-0 flex-1">{children}</div>
        {menu}
      </div>
    </m.li>
  )
}

function ColumnView({
  id,
  title,
  count,
  limit,
  summary,
  phone,
  empty,
  children,
}: {
  id: string
  title: string
  count: number
  limit?: number
  summary?: ReactNode
  phone: boolean
  empty: boolean
  children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id })
  const overBy = limit === undefined ? 0 : count - limit
  const over = overBy > 0
  return (
    <section
      aria-label={`${title}, ${count} ${count === 1 ? 'card' : 'cards'}${
        limit !== undefined ? ` of a limit of ${limit}` : ''
      }`}
      data-column={id}
      className={cn(
        'flex shrink-0 flex-col rounded-lg bg-ink-50',
        phone ? 'w-full snap-center' : 'w-[288px]',
        over && 'ring-1 ring-inset ring-warning',
      )}
    >
      <div className="flex flex-col gap-0.5 px-3 py-3">
        <h3 className="flex items-center justify-between gap-2 text-small font-semibold text-ink-900">
          {title}
          {limit === undefined ? (
            <CountBadge count={count} label="cards" tone="neutral" />
          ) : (
            <span
              className={cn(
                'num px-1.5 rounded-full text-caption font-semibold',
                over ? 'bg-warning-bg text-warning' : 'bg-ink-100 text-ink-600',
              )}
            >
              {count}/{limit}
            </span>
          )}
        </h3>
        {(summary !== undefined || over) && (
          <p className="flex flex-wrap items-center justify-between gap-x-2 text-caption text-ink-500">
            {summary !== undefined && <span className="num">{summary}</span>}
            {over && <span className="font-medium text-warning">Over limit by {overBy}</span>}
          </p>
        )}
      </div>
      <ul
        ref={setNodeRef}
        className={cn(
          'flex min-h-[96px] flex-1 flex-col gap-2 rounded-b-lg px-2 pb-2 transition-colors duration-fast',
          isOver && 'bg-primary-50',
        )}
      >
        {children}
        {empty && (
          <li className="list-none rounded-md border border-dashed border-ink-300 px-3 py-6 text-center text-small text-ink-500">
            No cards
          </li>
        )}
      </ul>
    </section>
  )
}

function BoardSkeleton() {
  return (
    <div aria-hidden="true" className="flex gap-4 overflow-hidden">
      {[0, 1, 2].map((column) => (
        <div
          key={column}
          className="flex w-[288px] shrink-0 flex-col gap-2 rounded-lg bg-ink-50 p-3"
        >
          <Skeleton className="h-5 w-[96px]" />
          <Skeleton className="h-[80px] w-full" />
          <Skeleton className="h-[80px] w-full" />
        </div>
      ))}
    </div>
  )
}

/**
 * Cards you drag between columns (@dnd-kit). The card lifts and tilts while dragging, the slot opens
 * under it, and an invalid drop snaps back with a shake and an explanation. Every card also has a
 * "Move to" menu and a keyboard drag handle. On phones the board shows one column at a time.
 */
export function KanbanBoard<T extends { id: string }>({
  columns,
  renderCard,
  cardLabel,
  onMove,
  canMove,
  columnSummary,
  label,
  status = 'ready',
  onRetry,
  className,
}: KanbanBoardProps<T>) {
  const { reduce } = useMotionPrefs()
  const { isPhone } = useBreakpoint()
  const scroller = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<Layout | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [origin, setOrigin] = useState<string | null>(null)
  const [blocked, setBlocked] = useState<{ cardId: string; message: string } | null>(null)
  const [phoneColumn, setPhoneColumn] = useState(0)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const cards = useMemo(
    () =>
      new Map(columns.flatMap((column) => column.cards.map((card) => [card.id, card] as const))),
    [columns],
  )
  const base = useMemo<Layout>(
    () =>
      Object.fromEntries(columns.map((column) => [column.id, column.cards.map((card) => card.id)])),
    [columns],
  )
  const layout = draft ?? base

  useEffect(() => {
    if (!blocked) return
    const timer = window.setTimeout(() => setBlocked(null), MESSAGE_MS)
    return () => window.clearTimeout(timer)
  }, [blocked])

  const columnOf = (id: string, source: Layout): string | undefined =>
    id in source ? id : Object.keys(source).find((key) => source[key]?.includes(id))

  const reject = (card: T, toColumnId: string, reason: string) => {
    const target = columns.find((column) => column.id === toColumnId)?.title ?? 'that column'
    setBlocked({
      cardId: card.id,
      message: `Cannot move ${cardLabel(card)} to ${target}. ${reason}`,
    })
  }

  const handleStart = ({ active }: DragStartEvent) => {
    setActiveId(String(active.id))
    setOrigin(columnOf(String(active.id), base) ?? null)
    setBlocked(null)
  }

  const handleOver = ({ active, over }: DragOverEvent) => {
    if (!over) return
    const activeKey = String(active.id)
    const overKey = String(over.id)
    const current = draft ?? base
    const from = columnOf(activeKey, current)
    const to = columnOf(overKey, current)
    if (!from || !to || from === to) return
    const source = (current[from] ?? []).filter((id) => id !== activeKey)
    const destination = [...(current[to] ?? [])]
    const overIndex = destination.indexOf(overKey)
    destination.splice(overIndex >= 0 ? overIndex : destination.length, 0, activeKey)
    setDraft({ ...current, [from]: source, [to]: destination })
  }

  const finish = () => {
    setDraft(null)
    setActiveId(null)
    setOrigin(null)
  }

  const handleEnd = ({ active, over }: DragEndEvent) => {
    const activeKey = String(active.id)
    const card = cards.get(activeKey)
    const current = draft ?? base
    const to = columnOf(activeKey, current)
    if (!card || !over || !origin || !to) return finish()

    let toIndex = (current[to] ?? []).indexOf(activeKey)
    if (to === columnOf(String(over.id), current)) {
      const overIndex = (current[to] ?? []).indexOf(String(over.id))
      if (overIndex >= 0) toIndex = overIndex
    }
    if (to === origin) {
      const ids = current[to] ?? []
      const reordered = arrayMove(ids, ids.indexOf(activeKey), toIndex)
      toIndex = reordered.indexOf(activeKey)
      if (toIndex === (base[origin] ?? []).indexOf(activeKey)) return finish()
    } else {
      const reason = canMove?.(card, origin, to)
      if (reason) {
        reject(card, to, reason)
        return finish()
      }
    }
    onMove({ cardId: activeKey, fromColumnId: origin, toColumnId: to, toIndex })
    finish()
  }

  const moveVia = (card: T, fromColumnId: string, toColumnId: string) => {
    const reason = canMove?.(card, fromColumnId, toColumnId)
    if (reason) return reject(card, toColumnId, reason)
    setBlocked(null)
    onMove({ cardId: card.id, fromColumnId, toColumnId, toIndex: (base[toColumnId] ?? []).length })
  }

  const showColumn = (index: number) => {
    setPhoneColumn(index)
    const node = scroller.current
    node?.scrollTo({ left: index * node.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
  }

  const onScroll = () => {
    const node = scroller.current
    if (!node || node.clientWidth === 0) return
    setPhoneColumn(Math.round(node.scrollLeft / node.clientWidth))
  }

  if (status === 'loading') return <BoardSkeleton />
  if (status === 'error') {
    return (
      <ErrorState
        title="The board failed to load"
        description="Check your connection and try again."
        onRetry={onRetry}
      />
    )
  }

  const activeCard = activeId ? cards.get(activeId) : undefined

  return (
    <div role="group" aria-label={label} className={cn('flex min-w-0 flex-col gap-3', className)}>
      {isPhone && (
        <div
          role="group"
          aria-label="Columns"
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {columns.map((column, index) => (
            <Chip
              key={column.id}
              selected={index === phoneColumn}
              onClick={() => showColumn(index)}
            >
              {column.title} ({column.cards.length})
            </Chip>
          ))}
        </div>
      )}
      <div aria-live="polite" role="status">
        {blocked && <InlineAlert tone="warning">{blocked.message}</InlineAlert>}
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleStart}
        onDragOver={handleOver}
        onDragEnd={handleEnd}
        onDragCancel={finish}
      >
        <div
          ref={scroller}
          onScroll={isPhone ? onScroll : undefined}
          className={cn(
            'flex gap-4 overflow-x-auto pb-2',
            isPhone && 'snap-x snap-mandatory gap-0 [scrollbar-width:none] [&>section]:mr-3',
          )}
        >
          {columns.map((column) => {
            const ids = layout[column.id] ?? []
            return (
              <ColumnView
                key={column.id}
                id={column.id}
                title={column.title}
                count={ids.length}
                limit={column.limit}
                summary={columnSummary?.(
                  ids.map((cardId) => cards.get(cardId)).filter((card): card is T => !!card),
                )}
                phone={isPhone}
                empty={ids.length === 0}
              >
                <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                  {ids.map((id) => {
                    const card = cards.get(id)
                    if (!card) return null
                    return (
                      <CardShell
                        key={id}
                        id={id}
                        columnId={column.id}
                        disabled={isPhone}
                        invalid={blocked?.cardId === id}
                        label={cardLabel(card)}
                        menu={
                          <ActionMenu
                            label={`Move ${cardLabel(card)} to another column`}
                            actions={columns
                              .filter((target) => target.id !== column.id)
                              .map((target) => ({
                                id: target.id,
                                label: `Move to ${target.title}`,
                                onSelect: () => moveVia(card, column.id, target.id),
                              }))}
                          />
                        }
                      >
                        {renderCard(card)}
                      </CardShell>
                    )
                  })}
                </SortableContext>
              </ColumnView>
            )
          })}
        </div>
        <DragOverlay dropAnimation={{ duration: reduce ? 0 : 280 }}>
          {activeCard && (
            <div
              className={cn(
                'rounded-lg border bg-ink-0 p-3 shadow-lg',
                !reduce && 'rotate-[1.5deg] scale-[1.03]',
              )}
            >
              {renderCard(activeCard)}
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
