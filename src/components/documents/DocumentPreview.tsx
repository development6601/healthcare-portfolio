import { Download, Maximize2, Minimize2, Printer, Send, ZoomIn, ZoomOut } from 'lucide-react'
import {
  useCallback,
  useRef,
  useState,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from 'react'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { Sheet } from '@/components/ui/Sheet'
import { useBreakpoint } from '@/hooks'
import { cn } from '@/utils/cn'

interface DocumentPreviewProps {
  title: string
  /** One React node per page. */
  pages: ReactNode[]
  onPrint?: () => void
  onDownload?: () => void
  onSendToPortal?: () => void
  className?: string
}

/**
 * A4/Letter paper preview on an ink-100 stage. Desktop shows a thumbnail rail; phones open a
 * full-screen viewer with pinch-zoom (and zoom buttons). Toolbar: Print, Download PDF, Send to portal, Zoom.
 */
export function DocumentPreview({
  title,
  pages,
  onPrint,
  onDownload,
  onSendToPortal,
  className,
}: DocumentPreviewProps) {
  const { isPhone } = useBreakpoint()
  const [page, setPage] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [fullScreen, setFullScreen] = useState(false)
  const [pagesOpen, setPagesOpen] = useState(false)
  const pinch = useRef<{ distance: number; zoom: number } | null>(null)

  const current = pages[page] ?? pages[0]
  const canZoomOut = zoom > 0.6
  const canZoomIn = zoom < 2

  const onTouchStart = useCallback(
    (event: ReactTouchEvent) => {
      if (event.touches.length === 2) {
        const a = event.touches[0]
        const b = event.touches[1]
        if (!a || !b) return
        const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
        pinch.current = { distance, zoom }
      }
    },
    [zoom],
  )

  const onTouchMove = useCallback((event: ReactTouchEvent) => {
    if (event.touches.length !== 2 || !pinch.current) return
    const a = event.touches[0]
    const b = event.touches[1]
    if (!a || !b) return
    const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    const next = Math.min(
      2,
      Math.max(0.6, (pinch.current.zoom * distance) / pinch.current.distance),
    )
    setZoom(Number(next.toFixed(2)))
  }, [])

  const onTouchEnd = useCallback(() => {
    pinch.current = null
  }, [])

  const toolbar = (
    <div className="no-print flex flex-wrap items-center gap-2 border-b bg-ink-0 px-3 py-2">
      <p className="min-w-0 flex-1 truncate text-small font-semibold text-ink-800">{title}</p>
      <div className="flex items-center gap-1">
        <IconButton
          icon={ZoomOut}
          label="Zoom out"
          size="sm"
          disabled={!canZoomOut}
          onClick={() => setZoom((value) => Math.max(0.6, Number((value - 0.1).toFixed(2))))}
        />
        <span className="min-w-[48px] text-center text-caption text-ink-500">
          {Math.round(zoom * 100)}%
        </span>
        <IconButton
          icon={ZoomIn}
          label="Zoom in"
          size="sm"
          disabled={!canZoomIn}
          onClick={() => setZoom((value) => Math.min(2, Number((value + 0.1).toFixed(2))))}
        />
      </div>
      {onPrint && (
        <Button variant="secondary" size="sm" leadingIcon={Printer} onClick={onPrint}>
          Print
        </Button>
      )}
      {onDownload && (
        <Button variant="secondary" size="sm" leadingIcon={Download} onClick={onDownload}>
          Download PDF
        </Button>
      )}
      {onSendToPortal && (
        <Button variant="secondary" size="sm" leadingIcon={Send} onClick={onSendToPortal}>
          Send to portal
        </Button>
      )}
      {isPhone ? (
        <Button variant="ghost" size="sm" onClick={() => setPagesOpen(true)}>
          Pages ({pages.length})
        </Button>
      ) : (
        <IconButton
          icon={fullScreen ? Minimize2 : Maximize2}
          label={fullScreen ? 'Exit full screen' : 'Full screen'}
          size="sm"
          onClick={() => setFullScreen((value) => !value)}
        />
      )}
    </div>
  )

  const stage = (
    <div
      className="flex min-h-0 flex-1 justify-center overflow-auto bg-ink-100 p-4"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div
        className="duration-150 origin-top transition-transform"
        style={{ transform: `scale(${zoom})` }}
      >
        <div className="w-[min(100%,8.5in)] bg-ink-0 shadow-md">{current}</div>
      </div>
    </div>
  )

  const rail = (
    <nav
      aria-label="Document pages"
      className="no-print flex w-[120px] shrink-0 flex-col gap-2 overflow-y-auto border-r bg-ink-0 p-2"
    >
      {pages.map((preview, index) => (
        <button
          key={index}
          type="button"
          aria-current={index === page ? 'page' : undefined}
          onClick={() => setPage(index)}
          className={cn(
            'overflow-hidden rounded-md border bg-ink-50 text-left transition',
            index === page ? 'border-primary-700 ring-2 ring-primary-100' : 'border-ink-200',
          )}
        >
          <div className="pointer-events-none h-[140px] w-[400px] origin-top-left scale-[0.22]">
            {preview}
          </div>
          <span className="block border-t bg-ink-0 px-2 py-1 text-caption text-ink-600">
            Page {index + 1}
          </span>
        </button>
      ))}
    </nav>
  )

  const body = (
    <div
      className={cn(
        'flex min-h-[480px] flex-col overflow-hidden rounded-lg border bg-ink-0',
        fullScreen && 'fixed inset-0 z-overlay rounded-none',
        className,
      )}
    >
      {toolbar}
      <div className="flex min-h-0 flex-1">
        {!isPhone && pages.length > 1 && rail}
        {stage}
      </div>
      <p className="no-print border-t px-3 py-1 text-caption text-ink-500">
        Page {page + 1} of {pages.length}
      </p>
    </div>
  )

  return (
    <>
      {body}
      {isPhone && (
        <Sheet open={pagesOpen} onOpenChange={setPagesOpen} title="Pages">
          <div className="grid grid-cols-2 gap-3">
            {pages.map((preview, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  setPage(index)
                  setPagesOpen(false)
                }}
                className={cn(
                  'overflow-hidden rounded-md border text-left',
                  index === page ? 'border-primary-700' : 'border-ink-200',
                )}
              >
                <div className="h-[120px] overflow-hidden bg-ink-50 p-2">{preview}</div>
                <span className="block px-2 py-1 text-caption">Page {index + 1}</span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </>
  )
}
