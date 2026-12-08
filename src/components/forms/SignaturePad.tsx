import { Eraser } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { useBreakpoint } from '@/hooks'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { FieldGroup, type FieldProps } from './Field'

interface Point {
  x: number
  y: number
}

export interface SignaturePadProps extends FieldProps {
  /** Receives a PNG data URL after each stroke, or `null` after Clear. */
  onChange: (dataUrl: string | null) => void
  disabled?: boolean
}

/** Smooths a stroke by drawing quadratic curves through the midpoints of consecutive points. */
function drawStroke(context: CanvasRenderingContext2D, points: Point[]) {
  const [first, ...rest] = points
  if (!first) return
  context.beginPath()
  if (rest.length === 0) {
    context.arc(first.x, first.y, context.lineWidth / 2, 0, Math.PI * 2)
    context.fill()
    return
  }
  context.moveTo(first.x, first.y)
  points.slice(1, -1).forEach((point, index) => {
    const next = points[index + 2]
    if (!next) return
    context.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2)
  })
  const last = points[points.length - 1]
  if (last) context.lineTo(last.x, last.y)
  context.stroke()
}

/**
 * Canvas signature for consents and discharge acknowledgements. The stroke follows the pointer with
 * smoothing, and Clear fades the signature out. Full width on phones (landscape gives more room).
 */
export function SignaturePad({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  onChange,
  disabled,
}: SignaturePadProps) {
  const { reduce } = useMotionPrefs()
  const { isPhone } = useBreakpoint()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const strokes = useRef<Point[][]>([])
  const drawing = useRef(false)
  const [hasInk, setHasInk] = useState(false)
  const [fading, setFading] = useState(false)

  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const ratio = window.devicePixelRatio || 1
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.lineWidth = 2.5
    context.lineCap = 'round'
    context.lineJoin = 'round'
    const ink = getComputedStyle(canvas).color
    context.strokeStyle = ink
    context.fillStyle = ink
    strokes.current.forEach((stroke) => drawStroke(context, stroke))
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      const ratio = window.devicePixelRatio || 1
      const { width, height } = canvas.getBoundingClientRect()
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      redraw()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [redraw])

  const pointFor = (event: PointerEvent<HTMLCanvasElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drawing.current = true
    strokes.current.push([pointFor(event)])
    redraw()
  }

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return
    strokes.current[strokes.current.length - 1]?.push(pointFor(event))
    redraw()
  }

  const endStroke = () => {
    if (!drawing.current) return
    drawing.current = false
    setHasInk(true)
    onChange(canvasRef.current?.toDataURL('image/png') ?? null)
  }

  const clear = () => {
    const finish = () => {
      strokes.current = []
      redraw()
      setFading(false)
      setHasInk(false)
      onChange(null)
    }
    if (reduce) {
      finish()
      return
    }
    setFading(true)
    setTimeout(finish, 200)
  }

  return (
    <FieldGroup
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      hideLabel={hideLabel}
      submitCount={submitCount}
      className={className}
    >
      {(control) => (
        <div className="flex max-w-[560px] flex-col gap-2">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={
              hasInk
                ? 'Signature captured'
                : 'Signature area. Draw with a finger, stylus, or mouse.'
            }
            aria-invalid={control['aria-invalid']}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
            className={cn(
              'h-[160px] w-full touch-none rounded-lg border bg-ink-0 text-ink-900 transition-opacity duration-base',
              error && 'border-primary-700',
              fading && 'opacity-0',
              disabled && 'opacity-50',
            )}
          />
          <div className="flex items-center justify-between gap-2">
            <p className="text-small text-ink-500">
              {isPhone ? 'Tip: rotate to landscape for more room.' : 'Sign inside the box.'}
            </p>
            <Button
              variant="ghost"
              size="sm"
              leadingIcon={Eraser}
              disabled={!hasInk || disabled}
              onClick={clear}
            >
              Clear
            </Button>
          </div>
        </div>
      )}
    </FieldGroup>
  )
}
