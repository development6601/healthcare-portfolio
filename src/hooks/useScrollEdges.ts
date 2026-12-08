import { useCallback, useEffect, useState, type RefObject } from 'react'

export interface ScrollEdges {
  /** Content is hidden past the start edge. */
  start: boolean
  /** Content is hidden past the end edge. */
  end: boolean
}

const TOLERANCE = 1

/** Tracks whether a horizontally scrollable element has more content on either side. */
export function useScrollEdges(ref: RefObject<HTMLElement | null>): ScrollEdges {
  const [edges, setEdges] = useState<ScrollEdges>({ start: false, end: false })

  const measure = useCallback(() => {
    const node = ref.current
    if (!node) return
    const next = {
      start: node.scrollLeft > TOLERANCE,
      end: node.scrollLeft + node.clientWidth < node.scrollWidth - TOLERANCE,
    }
    setEdges((current) =>
      current.start === next.start && current.end === next.end ? current : next,
    )
  }, [ref])

  useEffect(() => {
    const node = ref.current
    if (!node) return
    measure()
    node.addEventListener('scroll', measure, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(node)
    for (const child of Array.from(node.children)) observer?.observe(child)
    return () => {
      node.removeEventListener('scroll', measure)
      observer?.disconnect()
    }
  }, [ref, measure])

  return edges
}
