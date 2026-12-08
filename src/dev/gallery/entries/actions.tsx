import { Archive, Copy, Download, Plus, Printer, Save, Send, Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
  ActionMenu,
  Button,
  IconButton,
  SegmentedControl,
  SplitButton,
  Toggle,
  useButtonStatus,
  type MenuAction,
} from '@/components/ui'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const rowActions: MenuAction[] = [
  { id: 'open', label: 'Open record', icon: Download, onSelect: () => undefined },
  { id: 'copy', label: 'Copy link', icon: Copy, onSelect: () => undefined },
  { id: 'print', label: 'Print', icon: Printer, onSelect: () => undefined },
  { id: 'delete', label: 'Delete', icon: Trash2, destructive: true, onSelect: () => undefined },
]

function SaveFlow({ replayKey = 0 }: { replayKey?: number }) {
  const { status, run } = useButtonStatus()
  return (
    <Button
      key={replayKey}
      variant="primary"
      leadingIcon={Save}
      status={status}
      loadingLabel="Saving…"
      onClick={() => void run(() => wait(900))}
    >
      Save changes
    </Button>
  )
}

function ButtonExamples() {
  return (
    <DemoStack>
      <Demo
        title="Variants"
        note="At most one primary button per page header, modal footer, or form."
      >
        <Button variant="primary">Save</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Delete</Button>
        <Button variant="link">Open claim CLM-20931</Button>
      </Demo>
      <Demo title="Sizes" note="32px, 40px (default), and 48px for the Patient Portal and login.">
        <Button size="sm" variant="primary">
          Small
        </Button>
        <Button size="md" variant="primary">
          Medium
        </Button>
        <Button size="lg" variant="primary">
          Large
        </Button>
      </Demo>
      <Demo title="With icon">
        <Button variant="primary" leadingIcon={Plus}>
          Admit patient
        </Button>
        <Button variant="secondary" leadingIcon={Printer}>
          Print
        </Button>
      </Demo>
      <Demo
        title="Loading and success"
        note="Click to run: spinner plus verb, then a drawn check; the width stays locked."
      >
        <SaveFlow />
      </Demo>
    </DemoStack>
  )
}

function ButtonStates() {
  return (
    <DemoStack>
      <Demo title="Disabled">
        <Button variant="primary" disabled>
          Save
        </Button>
        <Button variant="secondary" disabled>
          Cancel
        </Button>
        <Button variant="danger" disabled>
          Delete
        </Button>
      </Demo>
      <Demo title="Loading (locked width)">
        <Button variant="primary" status="loading" loadingLabel="Saving…">
          Save
        </Button>
        <Button variant="secondary" status="loading" loadingLabel="Exporting…">
          Export
        </Button>
      </Demo>
      <Demo title="Success">
        <Button variant="primary" status="success">
          Save
        </Button>
      </Demo>
    </DemoStack>
  )
}

function ButtonMotion({ replayKey }: { replayKey: number }) {
  return (
    <DemoStack>
      <Demo
        title="Hover lift, press scale, loading, success"
        note="Hover the primary button; press and hold any button. Replay resets the save flow."
      >
        <Button variant="primary">Hover and press me</Button>
        <Button variant="secondary">Press me</Button>
        <SaveFlow replayKey={replayKey} />
      </Demo>
    </DemoStack>
  )
}

function IconButtonExamples() {
  return (
    <DemoStack>
      <Demo
        title="Variants"
        note="Every icon button has an aria-label and a tooltip (400ms delay)."
      >
        <IconButton icon={Printer} label="Print" variant="primary" />
        <IconButton icon={Download} label="Download" variant="secondary" />
        <IconButton icon={Copy} label="Copy" variant="ghost" />
        <IconButton icon={Trash2} label="Delete" variant="danger" />
      </Demo>
      <Demo title="Sizes">
        <IconButton icon={Archive} label="Archive small" variant="secondary" size="sm" />
        <IconButton icon={Archive} label="Archive medium" variant="secondary" size="md" />
        <IconButton icon={Archive} label="Archive large" variant="secondary" size="lg" />
      </Demo>
    </DemoStack>
  )
}

function IconButtonStates() {
  return (
    <DemoStack>
      <Demo title="Disabled">
        <IconButton icon={Send} label="Send" variant="secondary" disabled />
      </Demo>
    </DemoStack>
  )
}

function SplitExamples() {
  return (
    <DemoStack>
      <Demo title="SplitButton" note="Primary action plus related actions behind the chevron.">
        <SplitButton
          label="Submit claim"
          menuLabel="More submit options"
          actions={[
            { id: 'next', label: 'Submit & next', onSelect: () => undefined },
            { id: 'draft', label: 'Save as draft', onSelect: () => undefined },
          ]}
        />
      </Demo>
      <Demo
        title="ActionMenu"
        note="The ⋯ button on rows and cards. Destructive actions are last, after a divider."
      >
        <ActionMenu label="Actions for claim CLM-20931" actions={rowActions} />
      </Demo>
    </DemoStack>
  )
}

function SplitStates() {
  return (
    <DemoStack>
      <Demo title="Disabled">
        <SplitButton
          label="Submit claim"
          disabled
          actions={[{ id: 'draft', label: 'Save as draft', onSelect: () => undefined }]}
        />
        <ActionMenu
          label="Row actions"
          actions={[
            { id: 'open', label: 'Open', onSelect: () => undefined },
            { id: 'locked', label: 'Edit (locked)', disabled: true, onSelect: () => undefined },
          ]}
        />
      </Demo>
    </DemoStack>
  )
}

function ToggleExamples() {
  const [mfa, setMfa] = useState(true)
  const [refill, setRefill] = useState(false)
  return (
    <DemoStack>
      <div className="flex max-w-md flex-col gap-4">
        <Toggle
          label="Enable MFA"
          description="Require a one-time code at every sign-in."
          checked={mfa}
          onCheckedChange={setMfa}
        />
        <Toggle
          label="Auto-refill"
          description="Refill eligible prescriptions automatically."
          checked={refill}
          onCheckedChange={setRefill}
        />
      </div>
    </DemoStack>
  )
}

function ToggleStates() {
  return (
    <DemoStack>
      <div className="flex max-w-md flex-col gap-4">
        <Toggle
          label="Email alerts"
          description="Disabled by your administrator."
          disabled
          checked
        />
        <Toggle label="SMS alerts" disabled />
      </div>
    </DemoStack>
  )
}

function SegmentedExamples() {
  const [view, setView] = useState('week')
  const [layout, setLayout] = useState('table')
  return (
    <DemoStack>
      <Demo
        title="Calendar view"
        note="Arrow keys move and select. The pill slides between options."
      >
        <SegmentedControl
          label="Calendar view"
          value={view}
          onChange={setView}
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
        />
      </Demo>
      <Demo title="Small, full width">
        <SegmentedControl
          label="Layout"
          size="sm"
          fullWidth
          value={layout}
          onChange={setLayout}
          options={[
            { value: 'table', label: 'Table' },
            { value: 'board', label: 'Board' },
          ]}
        />
      </Demo>
    </DemoStack>
  )
}

export const actionEntries: GalleryEntry[] = [
  {
    id: 'button',
    name: 'Button',
    group: 'Actions',
    description:
      'Primary, secondary, ghost, danger, and link actions with loading and success states.',
    Examples: ButtonExamples,
    States: ButtonStates,
    Motion: ButtonMotion,
  },
  {
    id: 'icon-button',
    name: 'IconButton',
    group: 'Actions',
    description: 'Icon-only button with a required label and tooltip.',
    Examples: IconButtonExamples,
    States: IconButtonStates,
  },
  {
    id: 'split-button',
    name: 'SplitButton / ActionMenu',
    group: 'Actions',
    description: 'A primary action with related actions, and the ⋯ row menu.',
    Examples: SplitExamples,
    States: SplitStates,
  },
  {
    id: 'toggle',
    name: 'Toggle',
    group: 'Actions',
    description: 'A boolean setting row: label and description with a switch.',
    Examples: ToggleExamples,
    States: ToggleStates,
  },
  {
    id: 'segmented-control',
    name: 'SegmentedControl',
    group: 'Actions',
    description: 'Switches between views of the same data.',
    Examples: SegmentedExamples,
  },
]
