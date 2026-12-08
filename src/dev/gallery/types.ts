import type { ComponentType } from 'react'

/** Groups follow the section order of docs/frontend/foundation/03-component-library.md. */
export const GALLERY_GROUPS = [
  'Actions',
  'Inputs and forms',
  'Data display',
  'Overlays',
  'Feedback',
  'Patient context',
  'Scheduling',
  'Documents and printing',
] as const

export type GalleryGroup = (typeof GALLERY_GROUPS)[number]

export interface GalleryEntry {
  id: string
  name: string
  group: GalleryGroup
  /** One line about what the component is for. */
  description: string
  /** Typical usage with sample data. */
  Examples: ComponentType
  /** Loading, empty, error, and disabled states. */
  States?: ComponentType
  /** Replayable animations. Without it the gallery remounts `Examples` on Replay. */
  Motion?: ComponentType<{ replayKey: number }>
  /** Extra accessibility notes shown above the shared checklist. */
  a11y?: string[]
}

export type GalleryTab = 'examples' | 'states' | 'motion'
