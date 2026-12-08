import { Inbox } from 'lucide-react'
import { useState } from 'react'
import { ILLUSTRATIONS, Illustration, type IllustrationName } from '@/assets/illustrations'
import {
  AlertBanner,
  BannerSkeleton,
  CardSkeleton,
  EmptyState,
  ErrorState,
  PageSkeleton,
  PermissionState,
  SectionSkeleton,
  TableSkeleton,
  toast,
  TopLoadingBar,
} from '@/components/feedback'
import { Button, InlineAlert } from '@/components/ui'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

function ToastExamples() {
  return (
    <DemoStack>
      <Demo
        title="Tones"
        note="Success, info, and warning close after 5 seconds. Errors and critical toasts stay until closed. Swipe or press the ✕ to dismiss."
      >
        <Button
          variant="secondary"
          onClick={() =>
            toast.success('Patient registered', {
              description: 'HID-2026-004512',
              action: { label: 'View', onClick: () => undefined },
            })
          }
        >
          Success
        </Button>
        <Button variant="secondary" onClick={() => toast.info('Report scheduled for 6:00 AM')}>
          Info
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.warning('Insurance expires in 5 days', { description: 'Aaron Adams' })
          }
        >
          Warning
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.error('Could not save the claim', {
              action: { label: 'Retry', onClick: () => undefined },
            })
          }
        >
          Error
        </Button>
        <Button
          variant="danger"
          onClick={() =>
            toast.critical('Critical potassium: 6.8 mmol/L', { description: 'Aaron Adams' })
          }
        >
          Critical
        </Button>
      </Demo>
      <Demo title="With undo" note="The progress line pauses while you hover or focus the stack.">
        <Button
          variant="secondary"
          onClick={() =>
            toast.success('Appointment cancelled', {
              action: { label: 'Undo', onClick: () => toast.info('Appointment restored') },
            })
          }
        >
          Cancel appointment
        </Button>
      </Demo>
    </DemoStack>
  )
}

function BannerExamples() {
  const [key, setKey] = useState(0)
  return (
    <DemoStack>
      <Demo title="Tones" note="Dismissing collapses the banner.">
        <div key={key} className="w-full overflow-hidden rounded-md border">
          <AlertBanner tone="info" onDismiss={() => undefined}>
            Demo mode: all data is fictional.
          </AlertBanner>
          <AlertBanner tone="warning" action={<a href="#status">View status</a>}>
            Scheduled maintenance tonight at 11:00 PM.
          </AlertBanner>
          <AlertBanner tone="critical">Lab interface is down. Results are delayed.</AlertBanner>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setKey((value) => value + 1)}>
          Restore
        </Button>
      </Demo>
      <Demo title="InlineAlert" note="For messages inside a page or form.">
        <div className="flex w-full flex-col gap-2">
          <InlineAlert tone="info" title="Heads up">
            Insurance details are copied from the last visit.
          </InlineAlert>
          <InlineAlert tone="warning">Two required fields are empty.</InlineAlert>
          <InlineAlert tone="success">Referral sent to Dr. Rao.</InlineAlert>
          <InlineAlert tone="critical" title="Severe interaction">
            Warfarin and ibuprofen can cause serious bleeding.
          </InlineAlert>
        </div>
      </Demo>
    </DemoStack>
  )
}

function IllustrationGrid() {
  return (
    <ul className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 xl:grid-cols-4">
      {(Object.keys(ILLUSTRATIONS) as IllustrationName[]).map((name) => (
        <li key={name} className="flex flex-col items-center gap-2 rounded-lg border p-4">
          <Illustration name={name} />
          <code className="text-caption text-ink-500">{name}</code>
        </li>
      ))}
    </ul>
  )
}

function EmptyExamples() {
  return (
    <DemoStack>
      <Demo title="With an illustration">
        <EmptyState
          illustration="no-patients"
          title="No patients yet"
          description="Register the first patient to see them here."
          action={<Button>Register patient</Button>}
          className="w-full rounded-lg border"
        />
      </Demo>
      <Demo title="With an icon" note="Use for compact placements inside cards.">
        <EmptyState
          compact
          icon={Inbox}
          title="No messages"
          description="New messages appear here."
          className="w-full rounded-lg border"
        />
      </Demo>
      <Demo
        title="All 20 illustrations"
        note="Line art, 1.5px strokes, drawn in once in about 600ms."
      >
        <div className="w-full">
          <IllustrationGrid />
        </div>
      </Demo>
    </DemoStack>
  )
}

function StateExamples() {
  return (
    <DemoStack>
      <Demo title="ErrorState" note="Triggered by the mock “simulate errors” setting.">
        <ErrorState
          title="Something went wrong loading claims"
          description="Check your connection and try again."
          onRetry={() => undefined}
          className="w-full rounded-lg border"
        />
      </Demo>
      <Demo title="PermissionState">
        <PermissionState
          permission="claims.read"
          onRequestAccess={() => undefined}
          className="w-full rounded-lg border"
        />
      </Demo>
    </DemoStack>
  )
}

function SkeletonExamples() {
  return (
    <DemoStack>
      <Demo title="PageSkeleton">
        <div className="w-full">
          <PageSkeleton />
        </div>
      </Demo>
      <Demo title="TableSkeleton, CardSkeleton, SectionSkeleton, BannerSkeleton">
        <div className="flex w-full flex-col gap-4">
          <BannerSkeleton />
          <CardSkeleton />
          <SectionSkeleton />
          <TableSkeleton rows={3} />
        </div>
      </Demo>
    </DemoStack>
  )
}

function LoadingBarExamples() {
  const [active, setActive] = useState(false)
  return (
    <DemoStack>
      <Demo title="Route loading" note="Creeps toward 90% while loading, then completes and fades.">
        <Button
          variant="secondary"
          onClick={() => {
            setActive(true)
            window.setTimeout(() => setActive(false), 2000)
          }}
        >
          Simulate a 2 second load
        </Button>
      </Demo>
      <TopLoadingBar active={active} />
    </DemoStack>
  )
}

export const feedbackEntries: GalleryEntry[] = [
  {
    id: 'toast',
    name: 'Toast',
    group: 'Feedback',
    description: 'Short confirmations after every successful action; announced to screen readers.',
    Examples: ToastExamples,
    a11y: ['Polite toasts are announced politely and errors assertively. F8 jumps to the stack.'],
  },
  {
    id: 'alert-banner',
    name: 'AlertBanner / InlineAlert',
    group: 'Feedback',
    description: 'System-wide banner and in-page alerts.',
    Examples: BannerExamples,
  },
  {
    id: 'empty-state',
    name: 'EmptyState and illustrations',
    group: 'Feedback',
    description: 'No-data message with a line-art illustration and one next step.',
    Examples: EmptyExamples,
    Motion: ({ replayKey }) => <EmptyExamples key={replayKey} />,
  },
  {
    id: 'error-permission-state',
    name: 'ErrorState / PermissionState',
    group: 'Feedback',
    description: 'Failed load with Retry, and a locked page.',
    Examples: StateExamples,
  },
  {
    id: 'skeletons',
    name: 'Skeletons',
    group: 'Feedback',
    description: 'Shape-matched placeholders for pages, tables, cards, and banners.',
    Examples: SkeletonExamples,
  },
  {
    id: 'top-loading-bar',
    name: 'TopLoadingBar',
    group: 'Feedback',
    description: 'Slim bar at the top of the screen for route and data loads.',
    Examples: LoadingBarExamples,
  },
]
