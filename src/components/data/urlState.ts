/** Reads the query parameters that start with `<prefix>.` into a record without the prefix. */
export function readUrlState(prefix: string): Record<string, string> {
  const state: Record<string, string> = {}
  new URLSearchParams(window.location.search).forEach((value, key) => {
    if (key.startsWith(`${prefix}.`)) state[key.slice(prefix.length + 1)] = value
  })
  return state
}

/** Replaces the `<prefix>.*` query parameters without adding history entries. Empty values are dropped. */
export function writeUrlState(prefix: string, state: Record<string, string | undefined>) {
  const url = new URL(window.location.href)
  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith(`${prefix}.`)) url.searchParams.delete(key)
  }
  for (const [key, value] of Object.entries(state)) {
    if (value) url.searchParams.set(`${prefix}.${key}`, value)
  }
  window.history.replaceState(window.history.state, '', url)
}
