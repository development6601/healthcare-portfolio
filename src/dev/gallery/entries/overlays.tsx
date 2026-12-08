import { Copy, Download, Pencil, Search, Stethoscope, Trash2, UserPlus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Input } from '@/components/forms'
import {
  CommandPalette,
  ConfirmDialog,
  ContextMenu,
  CriticalAlertModal,
  Dropdown,
  Drawer,
  Modal,
  Popover,
  useCommandShortcut,
  type CommandItem,
} from '@/components/overlays'
import { Button, StatusBadge, Tooltip, type MenuAction } from '@/components/ui'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

const noop = () => undefined

const ROW_ACTIONS: MenuAction[] = [
  { id: 'edit', label: 'Edit', icon: Pencil, onSelect: noop },
  { id: 'copy', label: 'Copy ID', icon: Copy, onSelect: noop },
  { id: 'export', label: 'Export', icon: Download, onSelect: noop },
  { id: 'delete', label: 'Delete', icon: Trash2, onSelect: noop, destructive: true },
]

function ModalExamples() {
  const [size, setSize] = useState<'xs' | 'sm' | 'md' | 'lg' | 'xl' | null>(null)
  const [dirtyOpen, setDirtyOpen] = useState(false)
  const [note, setNote] = useState('')

  return (
    <DemoStack>
      <Demo
        title="Sizes"
        note="xs 400, sm 480, md 640, lg 880, xl 1120. Every size except xs is a full-screen sheet on phones."
      >
        {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((value) => (
          <Button key={value} variant="secondary" onClick={() => setSize(value)}>
            Open {value}
          </Button>
        ))}
      </Demo>
      <Demo
        title="Unsaved changes"
        note="Type in the field, then press Esc or ✕: a discard confirmation appears first."
      >
        <Button onClick={() => setDirtyOpen(true)}>Edit visit note</Button>
      </Demo>

      <Modal
        open={size !== null}
        onOpenChange={(open) => !open && setSize(null)}
        size={size ?? 'md'}
        title={`Modal ${size ?? ''}`}
        description="Focus is trapped here and returns to the button when it closes."
        footer={
          <>
            <Button variant="secondary" onClick={() => setSize(null)}>
              Cancel
            </Button>
            <Button onClick={() => setSize(null)}>Save</Button>
          </>
        }
      >
        <p className="text-body text-ink-600">
          The body scrolls when it is taller than the screen. The header and footer stay in place.
        </p>
      </Modal>

      <Modal
        open={dirtyOpen}
        onOpenChange={(open) => {
          setDirtyOpen(open)
          if (!open) setNote('')
        }}
        dirty={note.length > 0}
        title="Visit note"
        footer={<Button onClick={() => setDirtyOpen(false)}>Save note</Button>}
      >
        <Input label="Note" value={note} onChange={(event) => setNote(event.target.value)} />
      </Modal>
    </DemoStack>
  )
}

function ConfirmExamples() {
  const [kind, setKind] = useState<'plain' | 'reason' | 'word' | null>(null)
  const [result, setResult] = useState('')

  return (
    <DemoStack>
      <Demo title="Variants" note="Focus starts on Cancel unless a reason or word is required.">
        <Button variant="danger" onClick={() => setKind('plain')}>
          Delete draft
        </Button>
        <Button variant="danger" onClick={() => setKind('reason')}>
          Deny with reason
        </Button>
        <Button variant="danger" onClick={() => setKind('word')}>
          Revoke API key
        </Button>
      </Demo>
      {result && (
        <p role="status" className="text-small text-ink-600">
          {result}
        </p>
      )}

      <ConfirmDialog
        open={kind === 'plain'}
        onOpenChange={(open) => !open && setKind(null)}
        title="Delete this draft?"
        description="The draft claim CLM-20931 will be removed. This can’t be undone."
        confirmLabel="Delete"
        onConfirm={() => setResult('Draft deleted.')}
      />
      <ConfirmDialog
        open={kind === 'reason'}
        onOpenChange={(open) => !open && setKind(null)}
        title="Deny prior authorization PA-10422?"
        description="The provider is notified right away."
        confirmLabel="Deny"
        reason={{ label: 'Reason for denial', minLength: 10 }}
        onConfirm={(reason) => setResult(`Denied: ${reason}`)}
      />
      <ConfirmDialog
        open={kind === 'word'}
        onOpenChange={(open) => !open && setKind(null)}
        title="Revoke this API key?"
        description="Every integration using it stops working immediately."
        confirmLabel="Revoke key"
        confirmWord="revoke"
        onConfirm={() => setResult('Key revoked.')}
      />
    </DemoStack>
  )
}

function DrawerExamples() {
  const [size, setSize] = useState<'sm' | 'md' | 'lg' | null>(null)

  return (
    <DemoStack>
      <Demo
        title="Widths"
        note="400 quick view, 560 edit form, 720 detail with tabs. On phones it is a bottom sheet with 50% and 92% snap points."
      >
        {(['sm', 'md', 'lg'] as const).map((value) => (
          <Button key={value} variant="secondary" onClick={() => setSize(value)}>
            Open {value}
          </Button>
        ))}
      </Demo>
      <Drawer
        open={size !== null}
        onOpenChange={(open) => !open && setSize(null)}
        size={size ?? 'md'}
        title="Aaron Adams"
        description="HID-2026-004512 · 58 y · M"
        badge={<StatusBadge status="Active" />}
        fullPageHref="/app/dev/components"
        footer={<Button onClick={() => setSize(null)}>Done</Button>}
      >
        <p className="text-body text-ink-600">
          The list behind stays visible on wide screens. Press Esc or tap the scrim to close.
        </p>
      </Drawer>
    </DemoStack>
  )
}

function MenuExamples() {
  const [open, setOpen] = useState(false)

  return (
    <DemoStack>
      <Demo title="Popover" note="A bottom sheet on phones.">
        <Popover
          open={open}
          onOpenChange={setOpen}
          title="Filters"
          trigger={<Button variant="secondary">Filters</Button>}
          contentClassName="w-[280px] p-3"
        >
          <p className="text-body text-ink-600">Anything interactive can live here.</p>
        </Popover>
      </Demo>
      <Demo title="Dropdown (action menu)" note="Destructive items sit last after a divider.">
        <Dropdown actions={ROW_ACTIONS} label="Actions for claim CLM-20931" />
      </Demo>
      <Demo
        title="Context menu"
        note="Right-click, long-press, or press the Menu key. The same actions must also be in the ⋯ menu."
      >
        <ContextMenu
          actions={ROW_ACTIONS}
          className="flex min-h-touch items-center gap-3 rounded-md border px-4 py-3"
        >
          <span className="text-body text-ink-800">CLM-20931 · Aaron Adams</span>
          <Dropdown actions={ROW_ACTIONS} label="Actions for claim CLM-20931" />
        </ContextMenu>
      </Demo>
      <Demo title="Tooltip" note="Appears after 400ms; never the only copy of important text.">
        <Tooltip content="Search patients">
          <Button variant="secondary" leadingIcon={Search}>
            Search
          </Button>
        </Tooltip>
      </Demo>
    </DemoStack>
  )
}

function PaletteExamples() {
  const [open, setOpen] = useState(false)
  const [last, setLast] = useState('')
  const toggle = useCallback(() => setOpen((value) => !value), [])
  useCommandShortcut(toggle)

  const items = useMemo<CommandItem[]>(
    () => [
      {
        id: 'p1',
        group: 'Patients',
        label: 'Aaron Adams',
        hint: 'HID-2026-004512',
        icon: Stethoscope,
        onSelect: () => setLast('Opened Aaron Adams'),
      },
      {
        id: 'p2',
        group: 'Patients',
        label: 'Maria Garcia',
        hint: 'HID-2026-004513',
        icon: Stethoscope,
        onSelect: () => setLast('Opened Maria Garcia'),
      },
      {
        id: 'a1',
        group: 'Quick actions',
        label: 'Register patient',
        icon: UserPlus,
        keywords: ['new', 'add'],
        onSelect: () => setLast('Register patient'),
      },
      {
        id: 'a2',
        group: 'Quick actions',
        label: 'Book appointment',
        icon: Search,
        onSelect: () => setLast('Book appointment'),
      },
      {
        id: 'g1',
        group: 'Pages',
        label: 'Claims',
        hint: '/app/claims',
        onSelect: () => setLast('Go to Claims'),
      },
    ],
    [],
  )

  return (
    <DemoStack>
      <Demo
        title="Open the palette"
        note="Press Ctrl+K (⌘K on Mac) or use the button. Full screen on phones."
      >
        <Button variant="secondary" leadingIcon={Search} onClick={() => setOpen(true)}>
          Search…
        </Button>
        {last && (
          <p role="status" className="self-center text-small text-ink-600">
            {last}
          </p>
        )}
      </Demo>
      <CommandPalette open={open} onOpenChange={setOpen} items={items} />
    </DemoStack>
  )
}

function CriticalExamples() {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('')

  return (
    <DemoStack>
      <Demo
        title="Critical lab value"
        note="Esc and the scrim do nothing. Acknowledge and Override need a written reason."
      >
        <Button variant="danger" onClick={() => setOpen(true)}>
          Raise critical alert
        </Button>
        {result && (
          <p role="status" className="self-center text-small text-ink-600">
            {result}
          </p>
        )}
      </Demo>
      <CriticalAlertModal
        open={open}
        title="Critical potassium: 6.8 mmol/L"
        actions={[
          { id: 'change', label: 'Change order' },
          { id: 'ack', label: 'Acknowledge', variant: 'primary', requiresReason: true },
          { id: 'override', label: 'Override', variant: 'danger', requiresReason: true },
        ]}
        onAction={(id, reason) => {
          setOpen(false)
          setResult(`${id}${reason ? `: ${reason}` : ''}`)
        }}
      >
        Aaron Adams (HID-2026-004512) has a potassium of 6.8 mmol/L, above the critical limit of
        6.0. Review the order before continuing.
      </CriticalAlertModal>
    </DemoStack>
  )
}

export const overlayEntries: GalleryEntry[] = [
  {
    id: 'modal',
    name: 'Modal',
    group: 'Overlays',
    description:
      'Centered dialog in five sizes; a full-screen sheet on phones; asks before discarding.',
    Examples: ModalExamples,
    a11y: ['Focus is trapped, Esc closes, and focus returns to the control that opened it.'],
  },
  {
    id: 'confirm-dialog',
    name: 'ConfirmDialog',
    group: 'Overlays',
    description: 'Destructive confirmations, with an optional required reason or typed word.',
    Examples: ConfirmExamples,
  },
  {
    id: 'drawer',
    name: 'Drawer',
    group: 'Overlays',
    description: 'Right side panel; a bottom sheet with snap points on phones.',
    Examples: DrawerExamples,
  },
  {
    id: 'menus',
    name: 'Popover, Dropdown, ContextMenu, Tooltip',
    group: 'Overlays',
    description: 'Anchored overlays built on Radix.',
    Examples: MenuExamples,
  },
  {
    id: 'command-palette',
    name: 'CommandPalette',
    group: 'Overlays',
    description: 'Ctrl/⌘ K search and jump menu with grouped results.',
    Examples: PaletteExamples,
  },
  {
    id: 'critical-alert-modal',
    name: 'CriticalAlertModal',
    group: 'Overlays',
    description: 'Non-dismissible modal for critical clinical alerts.',
    Examples: CriticalExamples,
    a11y: [
      'The icon and the “Critical alert” label carry the meaning; the border pulses only twice.',
    ],
  },
]
