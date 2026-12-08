import { useEffect, useRef, useState } from 'react'

/**
 * True while a sticky element has content scrolling beneath it. Place `sentinelRef` on a 1px element
 * directly in front of a sticky footer (or after a sticky header); when the sentinel leaves the
 * viewport the bar is overlapping content and should show its shadow.
 */
export function useStuck() {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setStuck(!entry?.isIntersecting))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return { sentinelRef, stuck }
}
