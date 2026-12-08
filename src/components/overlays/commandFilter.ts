import type { LucideIcon } from 'lucide-react'

export interface CommandItem {
  id: string
  label: string
  /** Section heading, for example "Patients", "Pages", or "Quick actions". Sections keep first-seen order. */
  group: string
  icon?: LucideIcon
  /** Secondary text on the right, such as an ID or a path. Also searched. */
  hint?: string
  /** Extra search terms that are not shown. */
  keywords?: string[]
  onSelect: () => void
}

function isSubsequence(needle: string, haystack: string): boolean {
  let at = 0
  for (const char of haystack) {
    if (char === needle[at]) at += 1
    if (at === needle.length) return true
  }
  return false
}

function score(item: CommandItem, query: string): number {
  const label = item.label.toLowerCase()
  if (label.startsWith(query)) return 4
  if (label.split(/\s+/).some((word) => word.startsWith(query))) return 3
  if (label.includes(query)) return 2
  const extra = [item.hint, ...(item.keywords ?? [])].join(' ').toLowerCase()
  if (extra.includes(query)) return 1
  return isSubsequence(query, label) ? 0.5 : 0
}

/** Keeps matching items, best matches first within each group, groups contiguous in first-seen order. */
export function filterCommands(items: CommandItem[], rawQuery: string): CommandItem[] {
  const query = rawQuery.trim().toLowerCase()

  const scored = items
    .map((item) => ({ item, value: query ? score(item, query) : 1 }))
    .filter(({ value }) => value > 0)
  const groups = [...new Set(scored.map(({ item }) => item.group))]
  return groups.flatMap((group) =>
    scored
      .filter(({ item }) => item.group === group)
      .sort((a, b) => b.value - a.value)
      .map(({ item }) => item),
  )
}
