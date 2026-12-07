import { vi } from 'vitest'

/**
 * Test double for `window.matchMedia` driven by a virtual device, so responsive hooks can be
 * tested in jsdom. Supports min/max width and height, pointer, and prefers-reduced-motion.
 */
export interface MediaEnv {
  width: number
  height: number
  pointer: 'coarse' | 'fine'
  reducedMotion: boolean
}

const DEFAULT_ENV: MediaEnv = { width: 1280, height: 800, pointer: 'fine', reducedMotion: false }

interface Registered {
  query: string
  listeners: Set<(event: MediaQueryListEvent) => void>
  last: boolean
}

function evaluate(query: string, env: MediaEnv): boolean {
  return query
    .split(/\band\b/i)
    .map((part) => part.trim())
    .every((condition) => {
      const bare = condition.replace(/[()]/g, '').trim()
      if (bare === 'prefers-reduced-motion' || bare === 'prefers-reduced-motion: reduce') {
        return env.reducedMotion
      }
      const [feature, value] = bare.split(':').map((token) => token.trim())
      const px = Number.parseFloat(value ?? '')
      switch (feature) {
        case 'min-width':
          return env.width >= px
        case 'max-width':
          return env.width <= px
        case 'min-height':
          return env.height >= px
        case 'max-height':
          return env.height <= px
        case 'pointer':
          return env.pointer === value
        default:
          return false
      }
    })
}

export function installMatchMedia(initial: Partial<MediaEnv> = {}) {
  let env: MediaEnv = { ...DEFAULT_ENV, ...initial }
  const registered = new Set<Registered>()

  window.matchMedia = vi.fn((query: string) => {
    const entry: Registered = { query, listeners: new Set(), last: evaluate(query, env) }
    registered.add(entry)
    return {
      media: query,
      get matches() {
        return evaluate(query, env)
      },
      onchange: null,
      addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
        entry.listeners.add(listener),
      removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
        entry.listeners.delete(listener),
      addListener: (listener: (event: MediaQueryListEvent) => void) =>
        entry.listeners.add(listener),
      removeListener: (listener: (event: MediaQueryListEvent) => void) =>
        entry.listeners.delete(listener),
      dispatchEvent: () => false,
    } as unknown as MediaQueryList
  }) as unknown as typeof window.matchMedia

  return {
    /** Changes the virtual device and notifies every query whose result flipped. */
    set(next: Partial<MediaEnv>) {
      env = { ...env, ...next }
      for (const entry of registered) {
        const matches = evaluate(entry.query, env)
        if (matches !== entry.last) {
          entry.last = matches
          entry.listeners.forEach((listener) =>
            listener({ matches, media: entry.query } as MediaQueryListEvent),
          )
        }
      }
    },
  }
}

export type MatchMediaControls = ReturnType<typeof installMatchMedia>
