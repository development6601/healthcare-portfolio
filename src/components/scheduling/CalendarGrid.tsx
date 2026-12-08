import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  addDays,
  addMinutes,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  differenceInMinutes,
} from 'date-fns'
import { ChevronLeft, ChevronRight, Video } from 'lucide-react'
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ConfirmDialog } from '@/components/overlays/ConfirmDialog'
import { IconButton } from '@/components/ui/IconButton'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useBreakpoint } from '@/hooks'
import { formatTime } from '@/utils/format'
import { cn } from '@/utils/cn'
import {
  APPOINTMENT_TYPE_ACCENT,
  APPOINTMENT_TYPE_LABEL,
  type AppointmentType,
  type CalendarAppointment,
  type CalendarProvider,
  type CalendarView,
} from './types'

const DAY_START_HOUR = 8
const DAY_END_HOUR = 18
const SLOT_MINUTES = 15
const ROW_PX = 28
const LABEL_EVERY = 2 // every 30 minutes

function slotsForDay(): { minutes: number; label?: string }[] {
  const total = ((DAY_END_HOUR - DAY_START_HOUR) * 60) / SLOT_MINUTES
  return Array.from({ length: total }, (_, index) => {
    const minutes = DAY_START_HOUR * 60 + index * SLOT_MINUTES
    const hour = Math.floor(minutes / 60)
    const minute = minutes % 60
    const label =
      index % LABEL_EVERY === 0 ? format(new Date(2000, 0, 1, hour, minute), 'h:mm a') : undefined
    return { minutes, label }
  })
}

function minutesFromMidnight(date: Date): number {
  return date.getHours() * 60 + date.getMinutes()
}

interface RescheduleDraft {
  appointment: CalendarAppointment
  toStart: string
  toProviderId: string
}

interface CalendarGridProps {
  date: Date
  onDateChange: (date: Date) => void
  view?: CalendarView
  onViewChange?: (view: CalendarView) => void
  appointments: CalendarAppointment[]
  providers: CalendarProvider[]
  /** Provider resource columns on xl day view. When omitted, a single day column is shown. */
  resourceColumns?: boolean
  onSelectAppointment?: (appointment: CalendarAppointment) => void
  onSelectSlot?: (start: Date, providerId: string) => void
  onReschedule?: (appointmentId: string, start: string, providerId: string) => void
  className?: string
}

function AppointmentBlock({
  appointment,
  style,
  onSelect,
  draggable,
}: {
  appointment: CalendarAppointment
  style?: CSSProperties
  onSelect?: () => void
  draggable?: boolean
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: appointment.id,
    data: { appointment },
    disabled: !draggable,
  })

  return (
    <button
      type="button"
      ref={setNodeRef}
      {...(draggable ? { ...listeners, ...attributes } : {})}
      onClick={onSelect}
      style={style}
      className={cn(
        'px-1.5 absolute inset-x-1 overflow-hidden rounded-sm border-l-4 py-0.5 text-left shadow-xs transition',
        APPOINTMENT_TYPE_ACCENT[appointment.type],
        isDragging && 'opacity-40',
        draggable && 'cursor-grab active:cursor-grabbing',
      )}
    >
      <span className="flex items-center gap-1 truncate text-caption font-semibold text-ink-900">
        {appointment.type === 'virtual' && (
          <Video aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
        )}
        {appointment.patientName}
      </span>
      <span className="truncate text-caption text-ink-600">
        {formatTime(appointment.start)} · {APPOINTMENT_TYPE_LABEL[appointment.type]}
      </span>
      <span className="mt-0.5 block">
        <StatusBadge status={appointment.status} />
      </span>
    </button>
  )
}

function DropSlot({
  id,
  onSelect,
  children,
}: {
  id: string
  onSelect?: () => void
  children?: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <div
      ref={setNodeRef}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={onSelect}
      onKeyDown={
        onSelect
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelect()
              }
            }
          : undefined
      }
      className={cn(
        'relative border-b border-ink-100',
        isOver && 'bg-primary-50',
        onSelect && 'cursor-pointer hover:bg-ink-50',
      )}
      style={{ height: ROW_PX }}
    >
      {children}
    </div>
  )
}

/**
 * Day / week / month calendar with agenda on phones. Day view shows provider resource columns on xl.
 * Drag an appointment to a new slot to reschedule (confirm first). Swipe or use the arrows to change day.
 */
export function CalendarGrid({
  date,
  onDateChange,
  view: viewProp,
  onViewChange,
  appointments,
  providers,
  resourceColumns = true,
  onSelectAppointment,
  onSelectSlot,
  onReschedule,
  className,
}: CalendarGridProps) {
  const { isPhone, isAtLeast } = useBreakpoint()
  const [innerView, setInnerView] = useState<CalendarView>('day')
  const view = viewProp ?? (isPhone ? 'agenda' : innerView)
  const setView = (next: CalendarView) => {
    onViewChange?.(next)
    if (!viewProp) setInnerView(next)
  }

  const showResources = resourceColumns && view === 'day' && isAtLeast('xl') && providers.length > 0
  const columns = showResources ? providers : [{ id: 'all', name: 'Schedule' }]
  const slots = useMemo(() => slotsForDay(), [])
  const touchStartX = useRef<number | null>(null)
  const [draft, setDraft] = useState<RescheduleDraft | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const dayAppointments = useMemo(
    () => appointments.filter((item) => isSameDay(parseISO(item.start), date)),
    [appointments, date],
  )

  const weekDays = eachDayOfInterval({
    start: startOfWeek(date, { weekStartsOn: 0 }),
    end: endOfWeek(date, { weekStartsOn: 0 }),
  })

  const monthDays = eachDayOfInterval({
    start: startOfWeek(startOfMonth(date), { weekStartsOn: 0 }),
    end: endOfWeek(endOfMonth(date), { weekStartsOn: 0 }),
  })

  const onDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const appointment = event.active.data.current?.appointment as CalendarAppointment | undefined
    const overId = event.over?.id
    if (!appointment || typeof overId !== 'string' || !overId.startsWith('slot:')) return
    const [, providerId, minutesStr] = overId.split(':')
    const minutes = Number(minutesStr)
    if (!providerId || !Number.isFinite(minutes)) return
    const start = addMinutes(startOfDay(date), minutes)
    const toStart = start.toISOString()
    if (toStart === appointment.start && providerId === appointment.providerId) return
    setDraft({ appointment, toStart, toProviderId: providerId })
  }

  const header = (
    <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
      <div className="flex items-center gap-1">
        <IconButton
          icon={ChevronLeft}
          label="Previous"
          size="sm"
          onClick={() =>
            onDateChange(addDays(date, view === 'month' ? -28 : view === 'week' ? -7 : -1))
          }
        />
        <IconButton
          icon={ChevronRight}
          label="Next"
          size="sm"
          onClick={() =>
            onDateChange(addDays(date, view === 'month' ? 28 : view === 'week' ? 7 : 1))
          }
        />
        <ButtonToday onClick={() => onDateChange(startOfDay(new Date()))} />
      </div>
      <h2 className="min-w-0 flex-1 truncate text-h3 text-ink-900">
        {view === 'month'
          ? format(date, 'MMMM yyyy')
          : view === 'week'
            ? `Week of ${format(weekDays[0] ?? date, 'MMM d')}`
            : format(date, 'EEEE, MMM d, yyyy')}
      </h2>
      {!isPhone && (
        <SegmentedControl
          label="Calendar view"
          value={view === 'agenda' ? 'day' : view}
          onChange={(value) => setView(value as CalendarView)}
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
        />
      )}
      {isPhone && (
        <SegmentedControl
          label="Calendar view"
          value={view === 'agenda' || view === 'day' ? view : 'agenda'}
          onChange={(value) => setView(value as CalendarView)}
          options={[
            { value: 'agenda', label: 'Agenda' },
            { value: 'day', label: 'Day' },
          ]}
        />
      )}
    </div>
  )

  const weekStrip = isPhone && (
    <div className="flex gap-1 overflow-x-auto border-b px-2 py-2 [scrollbar-width:none]">
      {weekDays.map((day) => {
        const count = appointments.filter((item) => isSameDay(parseISO(item.start), day)).length
        const selected = isSameDay(day, date)
        return (
          <button
            key={day.toISOString()}
            type="button"
            onClick={() => onDateChange(day)}
            className={cn(
              'flex min-w-[44px] flex-col items-center rounded-md px-2 py-1 text-caption',
              selected ? 'bg-primary-700 text-ink-0' : 'text-ink-800 hover:bg-ink-50',
            )}
          >
            <span>{format(day, 'EEEEE')}</span>
            <span className="text-body font-semibold">{format(day, 'd')}</span>
            <span className="text-[10px] opacity-80">{count || '·'}</span>
          </button>
        )
      })}
    </div>
  )

  const activeAppointment = appointments.find((item) => item.id === activeId)

  const dayGrid = (
    <DndContext
      sensors={sensors}
      onDragStart={(event) => setActiveId(String(event.active.id))}
      onDragCancel={() => setActiveId(null)}
      onDragEnd={onDragEnd}
    >
      <div className="flex min-h-0 flex-1 overflow-auto">
        <div className="sticky left-0 z-10 w-[64px] shrink-0 border-r bg-ink-0">
          <div className="h-10 border-b" />
          {slots.map((slot) => (
            <div
              key={slot.minutes}
              className="border-b border-ink-100 pr-2 text-right text-caption text-ink-500"
              style={{ height: ROW_PX }}
            >
              {slot.label}
            </div>
          ))}
        </div>
        <div
          className="grid min-w-0 flex-1"
          style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(140px, 1fr))` }}
        >
          {columns.map((column) => {
            const columnAppts =
              column.id === 'all'
                ? dayAppointments
                : dayAppointments.filter((item) => item.providerId === column.id)
            return (
              <div key={column.id} className="relative min-w-0 border-r last:border-r-0">
                <div className="sticky top-0 z-10 flex h-10 items-center truncate border-b bg-ink-50 px-2 text-small font-semibold text-ink-800">
                  {column.name}
                </div>
                <div className="relative">
                  {slots.map((slot) => {
                    const slotStart = addMinutes(startOfDay(date), slot.minutes)
                    return (
                      <DropSlot
                        key={`${column.id}-${slot.minutes}`}
                        id={`slot:${column.id === 'all' ? (providers[0]?.id ?? 'all') : column.id}:${slot.minutes}`}
                        onSelect={
                          onSelectSlot
                            ? () =>
                                onSelectSlot(
                                  slotStart,
                                  column.id === 'all' ? (providers[0]?.id ?? 'all') : column.id,
                                )
                            : undefined
                        }
                      />
                    )
                  })}
                  {columnAppts.map((appointment) => {
                    const start = parseISO(appointment.start)
                    const end = parseISO(appointment.end)
                    const top =
                      ((minutesFromMidnight(start) - DAY_START_HOUR * 60) / SLOT_MINUTES) * ROW_PX
                    const height = Math.max(
                      ROW_PX,
                      (differenceInMinutes(end, start) / SLOT_MINUTES) * ROW_PX,
                    )
                    return (
                      <AppointmentBlock
                        key={appointment.id}
                        appointment={appointment}
                        draggable={Boolean(onReschedule) && !isPhone}
                        onSelect={() => onSelectAppointment?.(appointment)}
                        style={{ top, height, zIndex: 1 }}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <DragOverlay>
        {activeAppointment && (
          <div className="w-[180px] rotate-[1.5deg] scale-[1.03] shadow-lg">
            <AppointmentBlock appointment={activeAppointment} style={{ position: 'relative' }} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )

  const agenda = (
    <ul className="divide-y">
      {dayAppointments.length === 0 && (
        <li className="px-4 py-8 text-center text-small text-ink-500">No appointments today.</li>
      )}
      {dayAppointments
        .slice()
        .sort((a, b) => a.start.localeCompare(b.start))
        .map((appointment) => (
          <li key={appointment.id}>
            <button
              type="button"
              onClick={() => onSelectAppointment?.(appointment)}
              className={cn(
                'flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-ink-50',
                'border-l-4',
                APPOINTMENT_TYPE_ACCENT[appointment.type as AppointmentType],
              )}
            >
              <span className="w-[72px] shrink-0 text-small font-semibold text-ink-800">
                {formatTime(appointment.start)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-ink-900">
                  {appointment.patientName}
                </span>
                <span className="block text-small text-ink-500">
                  {APPOINTMENT_TYPE_LABEL[appointment.type]} ·{' '}
                  {providers.find((provider) => provider.id === appointment.providerId)?.name}
                </span>
              </span>
              <StatusBadge status={appointment.status} />
            </button>
          </li>
        ))}
    </ul>
  )

  const weekView = (
    <div
      className="grid min-h-0 flex-1 overflow-auto"
      style={{ gridTemplateColumns: `64px repeat(${weekDays.length}, minmax(80px, 1fr))` }}
    >
      <div />
      {weekDays.map((day) => (
        <button
          key={day.toISOString()}
          type="button"
          onClick={() => {
            onDateChange(day)
            setView('day')
          }}
          className={cn(
            'border-b border-l px-2 py-2 text-center text-small',
            isSameDay(day, date) && 'bg-primary-50 font-semibold text-primary-800',
          )}
        >
          {format(day, 'EEE d')}
        </button>
      ))}
      {slots
        .filter((_, index) => index % 2 === 0)
        .flatMap((slot) => [
          <div
            key={`label-${slot.minutes}`}
            className="border-b pr-2 text-right text-caption text-ink-500"
            style={{ height: ROW_PX * 2 }}
          >
            {slot.label}
          </div>,
          ...weekDays.map((day) => {
            const count = appointments.filter((item) => {
              const start = parseISO(item.start)
              return (
                isSameDay(start, day) &&
                minutesFromMidnight(start) >= slot.minutes &&
                minutesFromMidnight(start) < slot.minutes + 30
              )
            }).length
            return (
              <div
                key={`${day.toISOString()}-${slot.minutes}`}
                className="border-b border-l px-1"
                style={{ height: ROW_PX * 2 }}
              >
                {count > 0 && (
                  <span className="mt-1 inline-flex rounded-sm bg-primary-100 px-1 text-caption text-primary-800">
                    {count}
                  </span>
                )}
              </div>
            )
          }),
        ])}
    </div>
  )

  const monthView = (
    <div className="grid grid-cols-7 overflow-auto">
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label) => (
        <div
          key={label}
          className="border-b px-2 py-2 text-center text-caption font-semibold text-ink-500"
        >
          {label}
        </div>
      ))}
      {monthDays.map((day) => {
        const count = appointments.filter((item) => isSameDay(parseISO(item.start), day)).length
        return (
          <button
            key={day.toISOString()}
            type="button"
            onClick={() => {
              onDateChange(day)
              setView('day')
            }}
            className={cn(
              'min-h-[80px] border-b border-r p-2 text-left align-top',
              !isSameMonth(day, date) && 'bg-ink-50 text-ink-400',
              isSameDay(day, date) && 'bg-primary-50',
            )}
          >
            <span className="text-small font-semibold">{format(day, 'd')}</span>
            {count > 0 && (
              <span className="mt-1 block rounded-sm bg-primary-100 px-1 text-caption text-primary-800">
                {count} appt{count === 1 ? '' : 's'}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )

  return (
    <div
      className={cn(
        'flex min-h-[420px] flex-col overflow-hidden rounded-lg border bg-ink-0',
        className,
      )}
      onTouchStart={(event) => {
        touchStartX.current = event.changedTouches[0]?.clientX ?? null
      }}
      onTouchEnd={(event) => {
        const startX = touchStartX.current
        const endX = event.changedTouches[0]?.clientX
        touchStartX.current = null
        if (startX == null || endX == null) return
        const delta = endX - startX
        if (Math.abs(delta) < 60) return
        onDateChange(addDays(date, delta < 0 ? 1 : -1))
      }}
    >
      {header}
      {weekStrip}
      {view === 'agenda' && agenda}
      {view === 'day' && dayGrid}
      {view === 'week' && weekView}
      {view === 'month' && monthView}

      <ConfirmDialog
        open={draft !== null}
        onOpenChange={(open) => !open && setDraft(null)}
        title="Reschedule appointment?"
        description={
          draft
            ? `Move ${draft.appointment.patientName} to ${format(
                parseISO(draft.toStart),
                'EEE MMM d',
              )} at ${formatTime(draft.toStart)}?`
            : ''
        }
        confirmLabel="Reschedule"
        tone="default"
        onConfirm={() => {
          if (!draft) return
          onReschedule?.(draft.appointment.id, draft.toStart, draft.toProviderId)
          setDraft(null)
        }}
      />
    </div>
  )
}

function ButtonToday({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="ml-1 rounded-md border px-2 py-1 text-small font-medium text-ink-800 hover:bg-ink-50"
    >
      Today
    </button>
  )
}
