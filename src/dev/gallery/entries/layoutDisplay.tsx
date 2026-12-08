import { useState } from 'react'
import {
  CodeBlock,
  DiffView,
  KanbanBoard,
  type KanbanColumn,
  type KanbanMove,
} from '@/components/data'
import {
  Accordion,
  CopyButton,
  DescriptionList,
  Tabs,
  Tag,
  StatusBadge,
  type TabItem,
} from '@/components/ui'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

const TAB_ITEMS: TabItem[] = [
  {
    value: 'overview',
    label: 'Overview',
    content: <p className="text-body text-ink-800">Overview of Beatrice Bell.</p>,
  },
  {
    value: 'visits',
    label: 'Visits',
    count: 4,
    content: <p className="text-body text-ink-800">4 visits this year.</p>,
  },
  {
    value: 'results',
    label: 'Results',
    count: 2,
    content: <p className="text-body text-ink-800">2 new results.</p>,
  },
  {
    value: 'medications',
    label: 'Medications',
    content: <p className="text-body text-ink-800">Metformin 1000 mg BID.</p>,
  },
  {
    value: 'allergies',
    label: 'Allergies',
    content: <p className="text-body text-ink-800">Penicillin (new).</p>,
  },
  {
    value: 'documents',
    label: 'Documents',
    content: <p className="text-body text-ink-800">12 documents.</p>,
  },
  {
    value: 'billing',
    label: 'Billing',
    content: <p className="text-body text-ink-800">Balance $0.00.</p>,
  },
  {
    value: 'messages',
    label: 'Messages',
    count: 120,
    disabled: false,
    content: <p className="text-body text-ink-800">Message threads.</p>,
  },
]

function TabsExamples() {
  return (
    <DemoStack>
      <Demo
        title="Tabs"
        note="The underline slides between tabs. When they overflow, edges fade and a More menu lists every tab. Use ← → Home End."
        className="w-full flex-col"
      >
        <div className="w-full max-w-modal-md">
          <Tabs label="Patient chart sections" items={TAB_ITEMS} />
        </div>
      </Demo>
      <Demo title="Few tabs" className="w-full">
        <div className="w-full max-w-modal-sm">
          <Tabs label="Claim details" items={TAB_ITEMS.slice(0, 3)} />
        </div>
      </Demo>
    </DemoStack>
  )
}

function AccordionExamples() {
  return (
    <DemoStack>
      <Demo title="Single" className="w-full">
        <Accordion
          className="max-w-modal-md"
          defaultValue="a"
          items={[
            {
              value: 'a',
              title: 'What does the A1C show?',
              content: 'The average blood sugar over about 3 months.',
            },
            {
              value: 'b',
              title: 'How often should it be checked?',
              content: 'Every 3 months while treatment is changing, otherwise every 6 months.',
            },
            {
              value: 'c',
              title: 'What is a good target?',
              content: 'Most adults with diabetes aim for below 7%, set with their care team.',
            },
          ]}
        />
      </Demo>
      <Demo title="Multiple" className="w-full">
        <Accordion
          type="multiple"
          className="max-w-modal-md"
          defaultValue={['x']}
          items={[
            { value: 'x', title: 'Allergies', content: 'Penicillin (new, rash).' },
            { value: 'y', title: 'Conditions', content: 'Type 2 diabetes (2019), hypertension.' },
          ]}
        />
      </Demo>
    </DemoStack>
  )
}

function DescriptionExamples() {
  const items = [
    { label: 'Patient', value: 'Beatrice Bell' },
    { label: 'MRN', value: <span className="font-mono text-mono">MRN-118204</span> },
    { label: 'Date of birth', value: 'Mar 3, 1974' },
    { label: 'Plan', value: 'Horizon Health Plan PPO' },
    { label: 'PCP', value: 'Dr. Anil Rao' },
    { label: 'Status', value: <StatusBadge status="Active" /> },
    { label: 'Preferred pharmacy', value: '' },
    { label: 'Address', value: '1180 Maple Street, Springfield, IL 62704', wide: true },
  ]
  return (
    <DemoStack>
      <Demo title="1 column on phones, 2 from tablet, 3 from xl" className="w-full flex-col">
        <DescriptionList items={items} columns={3} className="w-full" />
      </Demo>
      <Demo title="Two columns" className="w-full">
        <DescriptionList items={items.slice(0, 4)} columns={2} className="w-full max-w-modal-md" />
      </Demo>
    </DemoStack>
  )
}

interface Referral {
  id: string
  patient: string
  specialty: string
  urgent?: boolean
}

const COLUMNS: KanbanColumn<Referral>[] = [
  {
    id: 'new',
    title: 'New',
    cards: [
      { id: 'r1', patient: 'Beatrice Bell', specialty: 'Cardiology', urgent: true },
      { id: 'r2', patient: 'Carol Chambers', specialty: 'Ophthalmology' },
    ],
  },
  {
    id: 'scheduled',
    title: 'Scheduled',
    limit: 2,
    cards: [{ id: 'r3', patient: 'David Dunn', specialty: 'Cardiology' }],
  },
  {
    id: 'seen',
    title: 'Seen',
    cards: [{ id: 'r4', patient: 'Ethan Ford', specialty: 'Orthopedics' }],
  },
  { id: 'closed', title: 'Closed', cards: [] },
]

function applyMove(columns: KanbanColumn<Referral>[], move: KanbanMove): KanbanColumn<Referral>[] {
  const card = columns.flatMap((column) => column.cards).find((item) => item.id === move.cardId)
  if (!card) return columns
  return columns.map((column) => {
    const without = column.cards.filter((item) => item.id !== move.cardId)
    if (column.id !== move.toColumnId) return { ...column, cards: without }
    without.splice(move.toIndex, 0, card)
    return { ...column, cards: without }
  })
}

function KanbanDemo({ status }: { status?: 'ready' | 'loading' | 'error' }) {
  const [columns, setColumns] = useState(COLUMNS)
  return (
    <KanbanBoard
      label="Referral pipeline"
      columns={columns}
      status={status}
      onRetry={() => undefined}
      cardLabel={(card) => `${card.patient}, ${card.specialty}`}
      onMove={(move) => setColumns((current) => applyMove(current, move))}
      columnSummary={(cards) => {
        const urgent = cards.filter((card) => card.urgent).length
        return (
          <span>
            {cards.length} {cards.length === 1 ? 'referral' : 'referrals'}
            {urgent > 0 ? ` · ${urgent} urgent` : ''}
          </span>
        )
      }}
      canMove={(card, from, to) =>
        to === 'closed' && from !== 'seen'
          ? 'Only referrals that were seen can be closed.'
          : card.urgent && to === 'new'
            ? 'Urgent referrals cannot go back to New.'
            : null
      }
      renderCard={(card) => (
        <div className="flex flex-col gap-1">
          <p className="text-body font-medium text-ink-900">{card.patient}</p>
          <div className="flex flex-wrap gap-1">
            <Tag>{card.specialty}</Tag>
            {card.urgent && <StatusBadge status="Overdue" />}
          </div>
        </div>
      )}
    />
  )
}

function KanbanExamples() {
  return (
    <DemoStack>
      <Demo
        title="Referral pipeline"
        note="WIP limit on Scheduled (2). Column totals under each header. Drag (grip / Space+arrows) or ⋯ Move to. Invalid drops explain why. Phones show one column at a time."
        className="w-full flex-col"
      >
        <div className="w-full min-w-0">
          <KanbanDemo />
        </div>
      </Demo>
    </DemoStack>
  )
}

function KanbanStates() {
  return (
    <DemoStack>
      <Demo title="Loading" className="w-full">
        <div className="w-full min-w-0">
          <KanbanDemo status="loading" />
        </div>
      </Demo>
      <Demo title="Error with Retry" className="w-full">
        <div className="w-full min-w-0">
          <KanbanDemo status="error" />
        </div>
      </Demo>
    </DemoStack>
  )
}

const HL7 = [
  'MSH|^~\\&|CARESUITE|SUNRISE|LIS|REGIONAL|20261207091200||ORU^R01|MSG00031|P|2.5',
  'PID|1||MRN-118204||Bell^Beatrice||19740303|F',
  'OBR|1|ORD-330952||2160-0^Creatinine',
  'OBX|1|NM|2823-3^Potassium||6.4|mmol/L|3.5-5.1|HH',
].join('\n')

const JSON_SAMPLE = JSON.stringify(
  {
    patient: 'Beatrice Bell',
    mrn: 'MRN-118204',
    active: true,
    a1c: 8.1,
    allergies: ['penicillin'],
    pcp: null,
  },
  null,
  2,
)

function CodeExamples() {
  return (
    <DemoStack>
      <Demo title="HL7 message" className="w-full">
        <CodeBlock label="HL7 ORU message" language="hl7" code={HL7} className="w-full" />
      </Demo>
      <Demo title="JSON" className="w-full">
        <CodeBlock label="Patient JSON" language="json" code={JSON_SAMPLE} className="w-full" />
      </Demo>
      <Demo title="CopyButton">
        <span className="inline-flex items-center gap-1 text-body text-ink-800">
          <span className="font-mono text-mono">SFC-7Q4K-22</span>
          <CopyButton value="SFC-7Q4K-22" label="invite code" />
        </span>
      </Demo>
    </DemoStack>
  )
}

function DiffExamples() {
  return (
    <DemoStack>
      <Demo
        title="Side by side"
        note="Under 768px only the changed lines show, one after another."
        className="w-full"
      >
        <div className="w-full">
          <DiffView
            label="Medication note changes"
            beforeLabel="Original"
            afterLabel="AI edit"
            before={'Metformin 500 mg BID\nLisinopril 10 mg daily\nTake with meals'}
            after={
              'Metformin 1000 mg BID\nLisinopril 10 mg daily\nTake with meals\nRecheck A1C in 3 months'
            }
          />
        </div>
      </Demo>
    </DemoStack>
  )
}

export const layoutDisplayEntries: GalleryEntry[] = [
  {
    id: 'tabs',
    name: 'Tabs',
    group: 'Data display',
    description:
      'Underline tabs with sliding indicator, count badges, scroll fades, and a More menu.',
    Examples: TabsExamples,
  },
  {
    id: 'accordion',
    name: 'Accordion',
    group: 'Data display',
    description: 'Expandable sections with a 200ms height animation.',
    Examples: AccordionExamples,
  },
  {
    id: 'description-list',
    name: 'DescriptionList',
    group: 'Data display',
    description: 'Label and value pairs in 1 to 3 columns.',
    Examples: DescriptionExamples,
  },
  {
    id: 'kanban-board',
    name: 'KanbanBoard',
    group: 'Data display',
    description: 'Drag cards between columns, with a Move to menu and one-column phone layout.',
    Examples: KanbanExamples,
    States: KanbanStates,
  },
  {
    id: 'code-block',
    name: 'CodeBlock / CopyButton',
    group: 'Data display',
    description: 'HL7 and JSON snippets with a copy button.',
    Examples: CodeExamples,
  },
  {
    id: 'diff-view',
    name: 'DiffView',
    group: 'Data display',
    description: 'Before and after for audit trails and AI edits.',
    Examples: DiffExamples,
  },
]
