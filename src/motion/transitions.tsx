import { AnimatePresence, animate, m, useInView } from 'motion/react'
import { Children, isValidElement, useLayoutEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { duration, ease, spring } from './tokens'
import { useMotionPrefs } from './useMotionPrefs'

/** Route transition: outgoing page fades out, incoming page fades in and rises 8px. Shell never animates. */
export function PageTransition({
  transitionKey,
  children,
  className,
}: {
  /** Usually the router pathname; a change swaps the page. */
  transitionKey: string
  children: ReactNode
  className?: string
}) {
  const { variants } = useMotionPrefs()
  return (
    <AnimatePresence mode="wait">
      <m.div
        key={transitionKey}
        variants={variants.pageTransition}
        initial="hidden"
        animate="visible"
        exit="exit"
        className={className}
      >
        {children}
      </m.div>
    </AnimatePresence>
  )
}

/** Staggers its children in (30ms apart by default, capped at 8 items). */
export function StaggerList({
  children,
  className,
  itemClassName,
  list = false,
}: {
  children: ReactNode
  className?: string
  itemClassName?: string
  /** Adds list and listitem roles when the children are list entries. */
  list?: boolean
}) {
  const { variants } = useMotionPrefs()
  return (
    <m.div
      initial="hidden"
      animate="visible"
      role={list ? 'list' : undefined}
      className={className}
    >
      {Children.toArray(children).map((child, index) => (
        <m.div
          key={isValidElement(child) && child.key !== null ? child.key : index}
          variants={variants.listStagger}
          custom={index}
          role={list ? 'listitem' : undefined}
          className={itemClassName}
        >
          {child}
        </m.div>
      ))}
    </m.div>
  )
}

/** Cross-fades between contents when `swapKey` changes (tab panels): 120ms out, 200ms in. */
export function FadeSwap({
  swapKey,
  children,
  className,
}: {
  swapKey: string | number
  children: ReactNode
  className?: string
}) {
  const { variants } = useMotionPrefs()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={swapKey}
        variants={variants.tabPanel}
        initial="hidden"
        animate="visible"
        exit="exit"
        className={className}
      >
        {children}
      </m.div>
    </AnimatePresence>
  )
}

/** Height auto-animation for accordions and expandable rows. Closed content is unmounted. */
export function Collapse({
  open,
  children,
  className,
  id,
}: {
  open: boolean
  children: ReactNode
  className?: string
  id?: string
}) {
  const { variants } = useMotionPrefs()
  return (
    <AnimatePresence initial={false}>
      {open && (
        <m.div
          id={id}
          variants={variants.collapse}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={cn('overflow-hidden', className)}
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>
  )
}

const countFormatters = new Map<string, Intl.NumberFormat>()

function formatNumber(value: number, locale: string, options?: Intl.NumberFormatOptions): string {
  const cacheKey = `${locale}|${JSON.stringify(options ?? {})}`
  let formatter = countFormatters.get(cacheKey)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options)
    countFormatters.set(cacheKey, formatter)
  }
  return formatter.format(value)
}

/** 400ms for small numbers growing to 800ms for very large ones. */
function countDuration(value: number): number {
  const magnitude = Math.log10(Math.max(1, Math.abs(value)))
  return Math.min(0.8, duration.slow + magnitude * 0.08)
}

/**
 * Counts up to `value` (from 0 on first render, from the previous value afterwards).
 * Formatting is preserved during the count: pass `format` (for example `formatCurrency`) or
 * Intl `formatOptions`. With reduced motion the final value shows immediately.
 */
export function CountUp({
  value,
  format,
  locale = 'en-US',
  formatOptions,
  className,
}: {
  value: number
  /** Custom formatter; takes precedence over `locale` and `formatOptions`. */
  format?: (value: number) => string
  locale?: string
  formatOptions?: Intl.NumberFormatOptions
  className?: string
}) {
  const { reduce } = useMotionPrefs()
  const textRef = useRef<HTMLSpanElement>(null)
  const shown = useRef(0)
  const formatRef = useRef<(n: number) => string>((n) => String(n))

  const optionsKey = JSON.stringify(formatOptions ?? {})
  const resolveFormat = (n: number) => (format ? format(n) : formatNumber(n, locale, formatOptions))

  useLayoutEffect(() => {
    formatRef.current = resolveFormat
  })

  useLayoutEffect(() => {
    const node = textRef.current
    if (!node) return
    if (reduce) {
      shown.current = value
      node.textContent = formatRef.current(value)
      return
    }
    node.textContent = formatRef.current(shown.current)
    const controls = animate(shown.current, value, {
      duration: countDuration(value),
      ease: ease.standard,
      onUpdate: (latest) => {
        shown.current = latest
        node.textContent = formatRef.current(latest)
      },
      onComplete: () => {
        shown.current = value
        node.textContent = formatRef.current(value)
      },
    })
    return () => controls.stop()
    // `format` is read through a ref so inline formatter functions don't restart the count.
  }, [value, reduce, locale, optionsKey])

  return (
    <span className={cn('num', className)}>
      <span className="sr-only">{resolveFormat(value)}</span>
      <span ref={textRef} aria-hidden="true" />
    </span>
  )
}

/** Success moment: a soft circle scales in and a check mark draws itself (400ms stroke). */
export function DrawCheck({
  size = 72,
  tone = 'brand',
  label,
  className,
}: {
  size?: number
  /** `brand` is the red-50 circle from the design spec; `success` uses the green success tokens. */
  tone?: 'brand' | 'success'
  /** Accessible name. Omit when a visible message already says "success". */
  label?: string
  className?: string
}) {
  const { reduce } = useMotionPrefs()
  const circleClass = tone === 'brand' ? 'fill-primary-50' : 'fill-success-bg'
  const strokeClass = tone === 'brand' ? 'stroke-primary-700' : 'stroke-success'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
    >
      <m.circle
        cx="36"
        cy="36"
        r="34"
        className={circleClass}
        style={{ transformOrigin: 'center', transformBox: 'fill-box' }}
        initial={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={reduce ? { duration: duration.fast } : spring.gentle}
      />
      <m.path
        d="M22 37.5 31.5 47 50 25.5"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={strokeClass}
        initial={reduce ? { opacity: 0 } : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          duration: reduce ? duration.fast : duration.slow,
          delay: reduce ? 0 : 0.15,
          ease: ease.standard,
        }}
      />
    </svg>
  )
}

/**
 * Small "live" indicator with a soft ring pulse every 2 seconds. The pulse pauses while the dot is
 * off-screen, when `paused` is set, or with reduced motion (a static ring remains).
 */
export function LiveDot({
  tone = 'success',
  label,
  paused = false,
  className,
}: {
  tone?: 'success' | 'brand'
  /** Accessible text, for example "Live". */
  label?: string
  paused?: boolean
  className?: string
}) {
  const { reduce } = useMotionPrefs()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref)
  const pulsing = inView && !paused && !reduce
  const colorClass = tone === 'success' ? 'bg-success' : 'bg-primary-700'

  return (
    <span ref={ref} className={cn('relative inline-flex size-2 shrink-0', className)}>
      {pulsing ? (
        <m.span
          aria-hidden="true"
          className={cn('absolute inset-0 rounded-full', colorClass)}
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 2, ease: 'easeOut', repeat: Infinity }}
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn('absolute inset-0 scale-150 rounded-full opacity-30', colorClass)}
        />
      )}
      <span className={cn('relative size-2 rounded-full', colorClass)} />
      {label && <span className="sr-only">{label}</span>}
    </span>
  )
}
