import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { useSearchParams } from 'react-router-dom'
import { Select } from '@/components/forms'
import { SegmentedControl } from '@/components/ui'
import { MotionMax } from '@/motion'
import { cn } from '@/utils/cn'
import { A11Y_CHECKLIST } from './a11yChecklist'
import { coverageSummary } from './coverage'
import { FRAME_PARAM } from './GalleryFrame'
import { entriesByGroup, findEntry, GALLERY_ENTRIES } from './registry'
import type { GalleryTab } from './types'

const TABS = [
  { value: 'examples', label: 'Examples' },
  { value: 'states', label: 'States' },
  { value: 'motion', label: 'Motion' },
] as const

const VIEWPORTS = [
  { value: '360', label: '360' },
  { value: '768', label: '768' },
  { value: '1024', label: '1024' },
  { value: '1440', label: '1440' },
  { value: 'fit', label: 'Fit' },
  { value: 'custom', label: 'Custom' },
] as const
type ViewportChoice = (typeof VIEWPORTS)[number]['value']

const MIN_WIDTH = 320
const MAX_WIDTH = 2560
const KEY_STEP = 16

function ResizeHandle({
  width,
  onWidthChange,
}: {
  width: number
  onWidthChange: (width: number) => void
}) {
  const drag = useRef<{ startX: number; startWidth: number } | null>(null)
  const clamp = (value: number) => Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(value)))

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { startX: event.clientX, startWidth: width }
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    onWidthChange(clamp(drag.current.startWidth + event.clientX - drag.current.startX))
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const delta = event.key === 'ArrowRight' ? KEY_STEP : event.key === 'ArrowLeft' ? -KEY_STEP : 0
    if (delta === 0) return
    event.preventDefault()
    onWidthChange(clamp(width + delta))
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Preview width"
      aria-orientation="horizontal"
      aria-valuemin={MIN_WIDTH}
      aria-valuemax={MAX_WIDTH}
      aria-valuenow={width}
      aria-valuetext={`${width} pixels`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={onKeyDown}
      className="flex w-3 shrink-0 cursor-ew-resize touch-none items-center justify-center rounded-sm bg-ink-100 hover:bg-ink-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 coarse:w-5"
    >
      <span aria-hidden="true" className="h-8 w-0.5 rounded-full bg-ink-400" />
    </div>
  )
}

function ComponentList({
  activeId,
  onSelect,
}: {
  activeId: string
  onSelect: (id: string) => void
}) {
  return (
    <nav aria-label="Components" className="flex flex-col gap-4">
      {entriesByGroup().map(({ group, entries }) => (
        <div key={group}>
          <h2 className="mb-1 px-2 text-caption font-semibold uppercase text-ink-500">{group}</h2>
          <ul className="flex flex-col">
            {entries.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  aria-current={entry.id === activeId ? 'true' : undefined}
                  onClick={() => onSelect(entry.id)}
                  className={cn(
                    'min-h-control-sm w-full rounded-md px-2 py-1 text-left text-small transition-colors',
                    entry.id === activeId
                      ? 'bg-primary-50 font-medium text-primary-700'
                      : 'text-ink-800 hover:bg-ink-50',
                  )}
                >
                  {entry.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function AccessibilityPanel({ notes }: { notes: string[] }) {
  return (
    <details className="rounded-md border bg-ink-0 p-4">
      <summary className="cursor-pointer text-body font-semibold text-ink-900">
        Accessibility checklist
      </summary>
      {notes.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-small text-ink-800">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      <ul className="mt-3 list-disc space-y-1 pl-5 text-small text-ink-800">
        {A11Y_CHECKLIST.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </details>
  )
}

export default function ComponentGallery() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('component')
  const activeId = findEntry(requested)?.id ?? GALLERY_ENTRIES[0]?.id ?? ''
  const [tab, setTab] = useState<GalleryTab>('examples')
  const [viewport, setViewport] = useState<ViewportChoice>('fit')
  const [width, setWidth] = useState(1024)
  const coverage = useMemo(() => coverageSummary(), [])

  const entry = findEntry(activeId)
  const selectComponent = useCallback(
    (id: string) => {
      const next = new URLSearchParams(params)
      next.set('component', id)
      setParams(next, { replace: true })
    },
    [params, setParams],
  )

  const options = useMemo(
    () =>
      GALLERY_ENTRIES.map((item) => ({
        value: item.id,
        label: item.name,
        description: item.group,
      })),
    [],
  )

  const chooseViewport = (next: ViewportChoice) => {
    setViewport(next)
    if (next !== 'fit' && next !== 'custom') setWidth(Number(next))
  }

  const frameSrc = `/app/dev/components?${FRAME_PARAM}=${activeId}&tab=${tab}`

  return (
    <MotionMax>
      <div className="mx-auto grid max-w-[1600px] gap-6 p-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:p-6">
        <aside className="lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:self-start lg:overflow-y-auto">
          <p className="mb-3 px-2 text-caption text-ink-500">
            Doc 03 coverage: {coverage.present}/{coverage.total} · {coverage.entryCount} gallery
            entries
          </p>
          <div className="lg:hidden">
            <Select
              label="Component"
              value={activeId}
              onValueChange={selectComponent}
              options={options}
            />
          </div>
          <div className="hidden lg:block">
            <ComponentList activeId={activeId} onSelect={selectComponent} />
          </div>
        </aside>

        <section aria-labelledby="gallery-heading" className="min-w-0 space-y-4">
          <header>
            <p className="text-caption font-medium uppercase tracking-wide text-ink-500">
              /app/dev/components
            </p>
            <h1 id="gallery-heading" className="text-h2 font-semibold text-ink-900">
              {entry?.name ?? 'Component gallery'}
            </h1>
            {entry && <p className="mt-1 text-body text-ink-600">{entry.description}</p>}
          </header>

          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl
              label="Preview tab"
              options={[...TABS]}
              value={tab}
              onChange={setTab}
              size="sm"
            />
            <SegmentedControl
              label="Preview width in pixels"
              options={[...VIEWPORTS]}
              value={viewport}
              onChange={chooseViewport}
              size="sm"
            />
            <span aria-live="polite" className="font-mono text-caption text-ink-500">
              {viewport === 'fit' ? 'Fits container' : `${width} px`}
            </span>
          </div>

          <div className="overflow-x-auto rounded-md border bg-ink-50 p-2">
            <div className={cn('flex gap-1', viewport === 'fit' ? 'w-full' : 'w-max min-w-full')}>
              <iframe
                key={`${activeId}-${tab}`}
                title={`${entry?.name ?? 'Component'} ${tab} preview`}
                src={frameSrc}
                style={viewport === 'fit' ? undefined : { width }}
                className={cn(
                  'h-[70dvh] min-h-[480px] min-w-0 rounded-sm border bg-ink-0',
                  viewport === 'fit' ? 'flex-1' : 'shrink-0',
                )}
              />
              {viewport !== 'fit' && (
                <ResizeHandle
                  width={width}
                  onWidthChange={(next) => {
                    setViewport('custom')
                    setWidth(next)
                  }}
                />
              )}
            </div>
          </div>

          <AccessibilityPanel notes={entry?.a11y ?? []} />
        </section>
      </div>
    </MotionMax>
  )
}
