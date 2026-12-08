import { CheckCircle2, FileText, FlaskConical, Pill, Stethoscope } from 'lucide-react'
import { useState } from 'react'
import {
  ActivityFeed,
  StatusPipeline,
  Timeline,
  type ActivityItem,
  type TimelineEvent,
} from '@/components/data'
import { DraftStatus, FormStepper, StepContent, useFormDraft } from '@/components/forms'
import {
  Avatar,
  AvatarGroup,
  Button,
  CountBadge,
  InlineAlert,
  ProgressBar,
  ProgressRing,
  RiskBadge,
  StatusBadge,
} from '@/components/ui'
import { LiveDot } from '@/motion'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

const STATUS_CYCLE = ['Pending', 'In Review', 'Approved', 'Denied', 'Critical']

function StatusBadgeExamples() {
  const [index, setIndex] = useState(0)
  return (
    <DemoStack>
      <Demo
        title="Tones"
        note="Critical is the only filled style and always carries an icon and uppercase label."
      >
        {['Active', 'Scheduled', 'Pending', 'Draft', 'Critical'].map((status) => (
          <StatusBadge key={status} status={status} />
        ))}
      </Demo>
      <Demo title="Change status" note="Cross-fades to the new tone with one subtle pop.">
        <StatusBadge status={STATUS_CYCLE[index] ?? 'Pending'} />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setIndex((value) => (value + 1) % STATUS_CYCLE.length)}
        >
          Next status
        </Button>
      </Demo>
    </DemoStack>
  )
}

function CountBadgeExamples() {
  const [count, setCount] = useState(3)
  return (
    <DemoStack>
      <Demo
        title="Rolling count"
        note="Rolls vertically on change; a new non-zero badge pops in. Zero hides it."
      >
        <span className="inline-flex items-center gap-2 text-body text-ink-900">
          Denials <CountBadge count={count} label="open denials" />
        </span>
        <Button variant="secondary" size="sm" onClick={() => setCount((value) => value + 1)}>
          Add
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setCount((value) => Math.max(0, value - 1))}
        >
          Remove
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setCount(120)}>
          Overflow
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setCount(0)}>
          Clear
        </Button>
      </Demo>
    </DemoStack>
  )
}

function RiskExamples() {
  return (
    <DemoStack>
      <Demo title="Risk tiers" note="The tier is spelled out, so color is never the only signal.">
        {([1, 2, 3, 4] as const).map((tier) => (
          <RiskBadge key={tier} tier={tier} />
        ))}
      </Demo>
    </DemoStack>
  )
}

function AvatarExamples() {
  const names = ['Lisa Chen', 'Anil Rao', 'Michael Grant', 'Ben Carter', 'Paul Ortiz', 'Sara Iyer']
  return (
    <DemoStack>
      <Demo title="Sizes">
        <Avatar name="Beatrice Bell" size="sm" />
        <Avatar name="Beatrice Bell" size="md" />
        <Avatar name="Beatrice Bell" size="lg" />
      </Demo>
      <Demo title="Tints come from the name">
        {names.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </Demo>
      <Demo title="Group with remainder">
        <AvatarGroup names={names} max={4} />
      </Demo>
    </DemoStack>
  )
}

function ProgressExamples() {
  const [value, setValue] = useState(35)
  return (
    <DemoStack>
      <Demo
        title="ProgressBar and ProgressRing"
        note="Fills in 400ms; reaching 100 turns green and draws a check."
        className="w-full flex-col"
      >
        <ProgressBar
          label="Intake form completion"
          value={value}
          showValue
          className="w-full max-w-modal-sm"
        />
        <ProgressRing label="Intake form completion" value={value} />
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setValue((current) => Math.min(100, current + 25))}
          >
            +25%
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setValue(0)}>
            Reset
          </Button>
        </div>
      </Demo>
    </DemoStack>
  )
}

const INITIAL_EVENTS: TimelineEvent[] = [
  {
    id: 'e3',
    at: 'Today 09:45',
    title: 'Lab result verified',
    description: 'Potassium 6.4 mmol/L',
    icon: FlaskConical,
    tone: 'critical',
    type: 'Results',
  },
  {
    id: 'e2',
    at: 'Today 08:10',
    title: 'Specimen collected',
    description: 'LAB-78421, drawn by Sara Iyer',
    icon: FlaskConical,
    type: 'Specimens',
  },
  {
    id: 'e1',
    at: 'Yesterday 16:30',
    title: 'Order placed',
    description: 'CBC and BMP by Dr. Anil Rao',
    icon: FileText,
    tone: 'success',
    type: 'Orders',
  },
]

function TimelineExamples() {
  const [events, setEvents] = useState(INITIAL_EVENTS)
  const [sequence, setSequence] = useState(4)
  const feed: ActivityItem[] = [
    { id: 'a1', actor: 'Lisa Chen', text: 'signed the visit note for Carol Chambers', at: '2m' },
    { id: 'a2', actor: 'Anil Rao', text: 'ordered an A1C for Beatrice Bell', at: '9m' },
    { id: 'a3', actor: 'Ben Carter', text: 'discharged Aaron Adams from the ER', at: '24m' },
  ]
  return (
    <DemoStack>
      <Demo
        title="Timeline"
        note="Newest first. Add event slides one in at the top and pulses its dot. Type chips filter the history."
        className="w-full flex-col"
      >
        <div className="w-full max-w-modal-md">
          <Timeline label="Order history" events={events} filterable />
        </div>
        <Button
          variant="secondary"
          size="sm"
          leadingIcon={Pill}
          onClick={() => {
            setEvents((current) => [
              {
                id: `e${sequence}`,
                at: 'Just now',
                title: 'Note added',
                icon: Stethoscope,
                type: 'Notes',
              },
              ...current,
            ])
            setSequence((value) => value + 1)
          }}
        >
          Add event
        </Button>
      </Demo>
      <Demo title="ActivityFeed" className="w-full">
        <div className="w-full max-w-modal-md">
          <ActivityFeed label="Recent activity" items={feed} />
        </div>
      </Demo>
    </DemoStack>
  )
}

const STAGES = [
  { id: 'ordered', label: 'Ordered', meta: '08:02' },
  { id: 'collected', label: 'Collected', meta: '08:10' },
  { id: 'accessioned', label: 'Accessioned', meta: '08:31' },
  { id: 'analysis', label: 'In Analysis' },
  { id: 'verified', label: 'Verified' },
  { id: 'released', label: 'Released' },
]

function PipelineExamples() {
  const [current, setCurrent] = useState(2)
  return (
    <DemoStack>
      <Demo
        title="StatusPipeline"
        note="Advance to watch the connector fill and the new circle scale in. It scrolls sideways on narrow screens."
        className="w-full flex-col"
      >
        <StatusPipeline
          label="Lab order progress"
          stages={STAGES}
          current={current}
          className="w-full"
        />
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCurrent((value) => Math.min(STAGES.length, value + 1))}
          >
            Advance
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrent((value) => Math.max(0, value - 1))}
          >
            Back
          </Button>
        </div>
      </Demo>
    </DemoStack>
  )
}

const STEPS = [
  { id: 'demographics', label: 'Demographics' },
  { id: 'insurance', label: 'Insurance' },
  { id: 'history', label: 'History' },
  { id: 'consent', label: 'Consent' },
  { id: 'review', label: 'Review' },
]

function StepperExamples() {
  const [current, setCurrent] = useState(1)
  const [direction, setDirection] = useState<1 | -1>(1)
  const { initialDraft, savedAt, clear } = useFormDraft('gallery-registration', { step: current })
  const [offerResume, setOfferResume] = useState(initialDraft !== null)
  const go = (next: number) => {
    setDirection(next > current ? 1 : -1)
    setCurrent(next)
  }
  const step = STEPS[current] ?? STEPS[0]
  const draftStep = STEPS[initialDraft?.step ?? -1]
  return (
    <DemoStack>
      <Demo
        title="FormStepper with sliding content and draft autosave"
        note="draftStatus + useFormDraft autosave the current step (caresuite:v1:drafts:*). Reload the gallery for Resume draft. Under 768px: Step N of M + progress bar."
        className="w-full flex-col"
      >
        <div className="w-full space-y-4">
          {offerResume && initialDraft && draftStep && (
            <InlineAlert
              tone="info"
              title="You have a saved draft"
              action={
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      go(initialDraft.step)
                      setOfferResume(false)
                    }}
                  >
                    Resume draft
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      clear()
                      setOfferResume(false)
                    }}
                  >
                    Discard draft
                  </Button>
                </div>
              }
            >
              Last saved on the “{draftStep.label}” step.
            </InlineAlert>
          )}
          <FormStepper
            label="Registration steps"
            steps={STEPS}
            current={current}
            onSelect={go}
            draftStatus={<DraftStatus savedAt={savedAt} />}
          />
          <StepContent stepKey={step?.id ?? ''} direction={direction}>
            <div className="rounded-lg border bg-ink-50 p-4 text-body text-ink-800">
              Content for “{step?.label}”.
            </div>
          </StepContent>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" disabled={current === 0} onClick={() => go(current - 1)}>
              Back
            </Button>
            <Button disabled={current === STEPS.length - 1} onClick={() => go(current + 1)}>
              Next
            </Button>
          </div>
        </div>
      </Demo>
    </DemoStack>
  )
}

function LiveExamples() {
  return (
    <DemoStack>
      <Demo
        title="LiveDot"
        note="A soft ring pulses every 2 seconds; it pauses off-screen and under reduced motion."
      >
        <span className="inline-flex items-center gap-2 text-body text-ink-800">
          <LiveDot label="Live" /> Live vitals
        </span>
        <span className="inline-flex items-center gap-2 text-body text-ink-800">
          <LiveDot tone="brand" label="Recording" /> Recording
        </span>
        <span className="inline-flex items-center gap-2 text-body text-ink-800">
          <CheckCircle2 aria-hidden="true" className="size-4 text-success" /> Static ring when
          paused
        </span>
      </Demo>
    </DemoStack>
  )
}

export const statusEntries: GalleryEntry[] = [
  {
    id: 'status-badge',
    name: 'StatusBadge',
    group: 'Data display',
    description: 'Status pill; tone comes from the shared vocabulary. Cross-fades on change.',
    Examples: StatusBadgeExamples,
  },
  {
    id: 'count-badge',
    name: 'CountBadge',
    group: 'Data display',
    description: 'Red circular counter with a rolling number.',
    Examples: CountBadgeExamples,
  },
  {
    id: 'risk-badge',
    name: 'RiskBadge',
    group: 'Data display',
    description: 'Tier 1 to 4 on the red ramp, always labeled.',
    Examples: RiskExamples,
  },
  {
    id: 'avatar',
    name: 'Avatar / AvatarGroup',
    group: 'Data display',
    description: 'Initials on a name-derived tint; stacks with a ring.',
    Examples: AvatarExamples,
  },
  {
    id: 'progress',
    name: 'ProgressBar / ProgressRing',
    group: 'Data display',
    description: 'Determinate progress with a completion check.',
    Examples: ProgressExamples,
  },
  {
    id: 'timeline',
    name: 'Timeline / ActivityFeed',
    group: 'Data display',
    description: 'Event history and the compact dashboard feed.',
    Examples: TimelineExamples,
  },
  {
    id: 'status-pipeline',
    name: 'StatusPipeline',
    group: 'Data display',
    description: 'Horizontal stage tracker for orders, claims, and referrals.',
    Examples: PipelineExamples,
  },
  {
    id: 'form-stepper',
    name: 'FormStepper',
    group: 'Inputs and forms',
    description: 'Numbered steps with sliding content; compact on phones.',
    Examples: StepperExamples,
  },
  {
    id: 'live-dot',
    name: 'LiveDot',
    group: 'Data display',
    description: 'Pulsing indicator for live data.',
    Examples: LiveExamples,
  },
]
