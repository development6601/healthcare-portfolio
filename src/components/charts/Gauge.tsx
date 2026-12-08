import { m } from 'motion/react'
import { CountUp, duration, spring, useMotionPrefs } from '@/motion'
import { defaultFormat } from './chartBase'

interface GaugeProps {
  value: number
  min?: number
  max?: number
  /** Static tick showing the goal. */
  target?: number
  /** Names what is measured, for example "Readmission rate". */
  label: string
  valueFormat?: (value: number) => string
  size?: number
}

const START = 180
const SWEEP = 180

/** Point on the arc, in SVG coordinates, at `angle` degrees (180 is the left end, 360 the right end). */
function pointAt(cx: number, cy: number, radius: number, angle: number): [number, number] {
  const radians = (angle * Math.PI) / 180
  return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)]
}

/** Semicircle gauge: the arc sweeps to the value with a gentle spring; the target tick is static. */
export function Gauge({
  value,
  min = 0,
  max = 100,
  target,
  label,
  valueFormat = defaultFormat,
  size = 200,
}: GaugeProps) {
  const { reduce } = useMotionPrefs()
  const stroke = 14
  const radius = (size - stroke) / 2
  const cx = size / 2
  const cy = size / 2
  const fraction = Math.min(1, Math.max(0, (value - min) / (max - min)))
  const [x1, y1] = pointAt(cx, cy, radius, START)
  const [x2, y2] = pointAt(cx, cy, radius, START + SWEEP)
  const arc = `M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`
  const tick =
    target === undefined
      ? null
      : (() => {
          const angle = START + SWEEP * Math.min(1, Math.max(0, (target - min) / (max - min)))
          return [
            pointAt(cx, cy, radius - stroke / 2 - 2, angle),
            pointAt(cx, cy, radius + stroke / 2 + 2, angle),
          ] as const
        })()

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={
        target === undefined
          ? valueFormat(value)
          : `${valueFormat(value)}, target ${valueFormat(target)}`
      }
      className="relative mx-auto"
      style={{ width: size, height: size / 2 + stroke }}
    >
      <svg
        width={size}
        height={size / 2 + stroke}
        viewBox={`0 0 ${size} ${size / 2 + stroke}`}
        aria-hidden="true"
      >
        <path
          d={arc}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="stroke-ink-100"
        />
        <m.path
          d={arc}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="stroke-primary-700"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: fraction }}
          transition={reduce ? { duration: duration.fast } : spring.gentle}
        />
        {tick && (
          <line
            x1={tick[0][0]}
            y1={tick[0][1]}
            x2={tick[1][0]}
            y2={tick[1][1]}
            strokeWidth={2}
            className="stroke-ink-900"
          />
        )}
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
        <CountUp value={value} format={valueFormat} className="text-kpi text-ink-900" />
        <span className="text-small text-ink-500">{label}</span>
      </div>
    </div>
  )
}
