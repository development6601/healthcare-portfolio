import { useState } from 'react'
import { Button, Sheet, Spinner } from '@/components/ui'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

function SpinnerExamples() {
  return (
    <DemoStack>
      <Demo
        title="Inline spinner"
        note="Only for buttons and small inline areas. Pages use skeletons instead."
      >
        <Spinner />
        <Spinner className="size-6 text-primary-700" />
        <Button status="loading">Saving…</Button>
      </Demo>
    </DemoStack>
  )
}

function SpinnerStates() {
  return (
    <DemoStack>
      <Demo title="Inside a disabled primary button">
        <Button status="loading" disabled>
          Saving…
        </Button>
      </Demo>
    </DemoStack>
  )
}

function SheetExamples() {
  const [open, setOpen] = useState(false)
  const [snapped, setSnapped] = useState(false)
  return (
    <DemoStack>
      <Demo
        title="Bottom sheet"
        note="Phone primitive used by Drawer, Popover, and PatientBanner. Drag the handle or press Esc to dismiss."
      >
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Open sheet
        </Button>
        <Button variant="secondary" onClick={() => setSnapped(true)}>
          Open with snap points
        </Button>
      </Demo>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Filters"
        description="Apply and the list behind stays put."
        footer={
          <Button className="w-full" onClick={() => setOpen(false)}>
            Apply
          </Button>
        }
      >
        <p className="text-body text-ink-600">
          Sheets trap focus, restore it on close, and pad for the home indicator.
        </p>
      </Sheet>
      <Sheet
        open={snapped}
        onOpenChange={setSnapped}
        title="Patient summary"
        snapPoints={[0.5, 0.92]}
      >
        <p className="text-body text-ink-600">
          Snap points at 50% and 92% match the patient drawer on phones.
        </p>
      </Sheet>
    </DemoStack>
  )
}

export const primitiveEntries: GalleryEntry[] = [
  {
    id: 'spinner',
    name: 'Spinner',
    group: 'Feedback',
    description: 'Inline loading indicator for buttons and compact areas.',
    Examples: SpinnerExamples,
    States: SpinnerStates,
  },
  {
    id: 'sheet',
    name: 'Sheet',
    group: 'Overlays',
    description: 'Phone bottom sheet with optional snap points; foundation for Drawer and Popover.',
    Examples: SheetExamples,
    a11y: ['Focus is trapped, Esc closes, and focus returns to the control that opened it.'],
  },
]
