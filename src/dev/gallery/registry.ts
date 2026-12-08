import { actionEntries } from './entries/actions'
import { cardEntries } from './entries/cards'
import { chartEntries } from './entries/charts'
import { dataEntries } from './entries/data'
import { documentEntries } from './entries/documents'
import { feedbackEntries } from './entries/feedback'
import { formLayoutEntries } from './entries/formLayout'
import { inputEntries } from './entries/inputs'
import { layoutDisplayEntries } from './entries/layoutDisplay'
import { overlayEntries } from './entries/overlays'
import { patientEntries } from './entries/patient'
import { primitiveEntries } from './entries/primitives'
import { schedulingEntries } from './entries/scheduling'
import { specializedEntries } from './entries/specialized'
import { statusEntries } from './entries/status'
import { enhanceEntries } from './enhanceEntries'
import { GALLERY_GROUPS, type GalleryEntry, type GalleryGroup } from './types'

/** Every component shown in the gallery. Steps add their entries here. */
export const GALLERY_ENTRIES: GalleryEntry[] = enhanceEntries([
  ...actionEntries,
  ...inputEntries,
  ...specializedEntries,
  ...formLayoutEntries,
  ...dataEntries,
  ...cardEntries,
  ...chartEntries,
  ...statusEntries,
  ...layoutDisplayEntries,
  ...overlayEntries,
  ...primitiveEntries,
  ...feedbackEntries,
  ...patientEntries,
  ...schedulingEntries,
  ...documentEntries,
])

export const findEntry = (id: string | null) => GALLERY_ENTRIES.find((entry) => entry.id === id)

export function entriesByGroup(): Array<{ group: GalleryGroup; entries: GalleryEntry[] }> {
  return GALLERY_GROUPS.map((group) => ({
    group,
    entries: GALLERY_ENTRIES.filter((entry) => entry.group === group),
  })).filter(({ entries }) => entries.length > 0)
}
