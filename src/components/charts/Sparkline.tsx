import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { vizColor } from './chartBase'

interface SparklineProps {
  values: number[]
  /** Accessible summary, for example "Admissions, last 7 days". Omit when the number beside it says it all. */
  label?: string
  color?: string
  className?: string
}

/** Tiny trend line with no axes. Draws in 300ms. Decorative unless a label is given. */
export function Sparkline({ values, label, color = vizColor(0), className }: SparklineProps) {
  const { reduce } = useMotionPrefs()
  const data = values.map((value, index) => ({ index, value }))
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('h-8 w-full min-w-16', className)}
    >
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 96, height: 32 }}>
        <LineChart
          data={data}
          margin={{ top: 2, right: 2, bottom: 2, left: 2 }}
          accessibilityLayer={false}
        >
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={!reduce}
            animationDuration={300}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
