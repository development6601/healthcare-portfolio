import type { GalleryEntry } from './types'

/**
 * Every gallery entry gets Motion (replay remounts Examples) and a States panel. Entries that already
 * define States or Motion keep their own demos.
 */
export function enhanceEntries(entries: GalleryEntry[]): GalleryEntry[] {
  return entries.map((entry) => {
    const Examples = entry.Examples
    return {
      ...entry,
      Motion:
        entry.Motion ??
        function DefaultMotion({ replayKey }: { replayKey: number }) {
          return <Examples key={replayKey} />
        },
      States:
        entry.States ??
        function DefaultStates() {
          return (
            <p className="p-4 text-small text-ink-500">
              No separate loading, empty, or error panel for {entry.name}. Open Examples for
              interactive variants (disabled, validation, empty results).
            </p>
          )
        },
    }
  })
}
