import { useMemo, useSyncExternalStore } from 'react'
import { BREAKPOINT_ORDER, SCREENS, type Breakpoint } from '@/config/breakpoints'

const queries = (Object.entries(SCREENS) as [Exclude<Breakpoint, 'base'>, number][])
  .map(([name, width]) => ({ name, query: `(min-width: ${width}px)` }))
  .reverse()

function getBreakpoint(): Breakpoint {
  for (const { name, query } of queries) {
    if (window.matchMedia(query).matches) return name
  }
  return 'base'
}

function subscribe(onChange: () => void): () => void {
  const lists = queries.map(({ query }) => window.matchMedia(query))
  lists.forEach((list) => list.addEventListener('change', onChange))
  return () => lists.forEach((list) => list.removeEventListener('change', onChange))
}

/**
 * The current breakpoint plus device-class helpers (08-responsive-design.md section 1):
 * phone is below 768px, tablet is 768 to 1023px, desktop is 1024px and up.
 */
export function useBreakpoint() {
  const breakpoint = useSyncExternalStore(subscribe, getBreakpoint, () => 'base' as Breakpoint)

  return useMemo(() => {
    const rank = BREAKPOINT_ORDER.indexOf(breakpoint)
    const isAtLeast = (target: Breakpoint) => rank >= BREAKPOINT_ORDER.indexOf(target)
    return {
      breakpoint,
      isAtLeast,
      isPhone: !isAtLeast('md'),
      isTablet: isAtLeast('md') && !isAtLeast('lg'),
      isDesktop: isAtLeast('lg'),
    }
  }, [breakpoint])
}
