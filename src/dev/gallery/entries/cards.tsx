import { BedDouble, Building2, Clock, Stethoscope, Users } from 'lucide-react'
import { useState } from 'react'
import { EntityCard, InsightCard, KpiCard, StatTile } from '@/components/data'
import { Button, Card, Chip, Tag } from '@/components/ui'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

const WHOLE_DOLLARS = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
const formatCurrency = (value: number) => WHOLE_DOLLARS.format(value)
const TREND_UP = [42, 44, 41, 48, 52, 51, 58]
const TREND_DOWN = [9.1, 8.8, 8.9, 8.2, 8.0, 7.6, 7.2]

function CardExamples() {
  return (
    <DemoStack>
      <Demo title="Header, body, footer" className="w-full">
        <Card
          title="Today's schedule"
          subtitle="Sunrise Family Clinic"
          actions={
            <Button variant="secondary" size="sm">
              View all
            </Button>
          }
          footer={<span className="text-small text-ink-500">Updated 2 minutes ago</span>}
          className="w-full max-w-modal-sm"
        >
          <p className="text-body text-ink-800">18 patients are scheduled with Dr. Lisa Chen.</p>
        </Card>
      </Demo>
      <Demo
        title="Interactive"
        note="Lifts 2px with a shadow on hover; use only when the card opens something."
        className="w-full"
      >
        <Card title="Open referrals" interactive className="w-full max-w-modal-sm">
          <p className="text-body text-ink-800">7 referrals need a response.</p>
        </Card>
      </Demo>
      <Demo title="Compact">
        <Card title="Care gaps" compact className="w-full max-w-modal-xs">
          <p className="text-body text-ink-800">3 open for Beatrice Bell.</p>
        </Card>
      </Demo>
    </DemoStack>
  )
}

function KpiExamples() {
  const [clicks, setClicks] = useState(0)
  return (
    <DemoStack>
      <Demo
        title="KPI row"
        note="Value counts up, then the delta chip fades in. Green is an improvement and red is a decline, per metric. Target bars fill toward the goal; lower-is-better targets read as met when at or below the goal."
        className="w-full"
      >
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Net revenue"
            value={1284500}
            format={formatCurrency}
            delta={{ percent: 4.2, comparedTo: 'vs last month' }}
            sparkline={TREND_UP}
            accent
          />
          <KpiCard
            label="Denial rate"
            value={7.2}
            format={(value) => `${value.toFixed(1)}%`}
            delta={{ percent: -8.9, goodWhen: 'down', comparedTo: 'vs last month' }}
            target={{ value: 8, goodWhen: 'down' }}
            sparkline={TREND_DOWN}
          />
          <KpiCard
            label="No-show rate"
            value={9.6}
            format={(value) => `${value.toFixed(1)}%`}
            delta={{ percent: 2.1, goodWhen: 'down', comparedTo: 'vs last month' }}
            target={{ value: 7, goodWhen: 'down' }}
          />
          <KpiCard
            label="Clean-claim rate"
            value={91.4}
            format={(value) => `${value.toFixed(1)}%`}
            delta={{ percent: 0 }}
            target={{ value: 95 }}
            footnote="As of 9:42 AM · first-pass acceptance"
          />
        </div>
      </Demo>
      <Demo title="Click-through" note="The whole card becomes a button." className="w-full">
        <KpiCard
          label="Patients waiting"
          value={14}
          delta={{ percent: -12, goodWhen: 'down', comparedTo: 'vs yesterday' }}
          onClick={() => setClicks((count) => count + 1)}
          className="max-w-modal-xs"
        />
        <p aria-live="polite" className="text-small text-ink-500">
          Opened {clicks} times.
        </p>
      </Demo>
    </DemoStack>
  )
}

function KpiStates() {
  return (
    <DemoStack>
      <Demo title="Loading, error, and refresh" className="w-full">
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
          <KpiCard label="Net revenue" value={0} status="loading" />
          <KpiCard label="Net revenue" value={0} status="error" onRetry={() => undefined} />
          <KpiCard label="Net revenue" value={1284500} format={formatCurrency} />
        </div>
      </Demo>
    </DemoStack>
  )
}

function KpiMotion({ replayKey }: { replayKey: number }) {
  const [value, setValue] = useState(312)
  return (
    <DemoStack>
      <Demo
        title="Count-up and delta"
        note="Replay counts from 0. Refresh counts from the previous value."
        className="w-full"
      >
        <div key={replayKey} className="w-full max-w-modal-xs">
          <KpiCard
            label="Open claims"
            value={value}
            delta={{ percent: 3.4, goodWhen: 'down', comparedTo: 'vs last week' }}
            sparkline={TREND_UP}
            accent
          />
        </div>
        <Button variant="secondary" onClick={() => setValue((current) => current + 87)}>
          Refresh with new value
        </Button>
      </Demo>
    </DemoStack>
  )
}

function TileExamples() {
  return (
    <DemoStack>
      <Demo title="Stat tiles" className="w-full">
        <div className="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile icon={BedDouble} label="Beds free" value="12" />
          <StatTile icon={Users} label="In waiting room" value="14" />
          <StatTile icon={Clock} label="Avg wait" value="18 min" />
          <StatTile icon={Stethoscope} label="Providers on" value="9" />
        </div>
      </Demo>
    </DemoStack>
  )
}

function EntityExamples() {
  const [opened, setOpened] = useState('')
  return (
    <DemoStack>
      <Demo
        title="Providers and locations"
        note="The title stretches over the whole card; the menu stays separate."
        className="w-full"
      >
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <EntityCard
            title="Dr. Lisa Chen"
            subtitle="Family Medicine"
            avatarName="Lisa Chen"
            status="Active"
            facts={[
              { label: 'Next opening', value: 'Tue 10:00 AM' },
              { label: 'Patients today', value: '18' },
            ]}
            onOpen={() => setOpened('Dr. Lisa Chen')}
            actions={[
              {
                id: 'schedule',
                label: 'View schedule',
                onSelect: () => setOpened('Dr. Lisa Chen schedule'),
              },
              {
                id: 'message',
                label: 'Send message',
                onSelect: () => setOpened('Message to Dr. Lisa Chen'),
              },
            ]}
          />
          <EntityCard
            title="Dr. Emily Evans"
            subtitle="Internal Medicine"
            avatarName="Emily Evans"
            status="In Process"
            facts={[
              { label: 'Payers enrolled', value: '2 of 5' },
              { label: 'License', value: 'Valid' },
            ]}
            onOpen={() => setOpened('Dr. Emily Evans')}
          />
          <EntityCard
            title="Sunrise Family Clinic"
            subtitle="Northside campus"
            icon={Building2}
            status="Connected"
            facts={[{ label: 'Rooms', value: '14' }]}
          />
        </div>
      </Demo>
      <p aria-live="polite" className="text-small text-ink-500">
        {opened && `Opened: ${opened}`}
      </p>
    </DemoStack>
  )
}

function InsightExamples() {
  const [state, setState] = useState('Waiting for a decision.')
  return (
    <DemoStack>
      <Demo
        title="AI insight"
        note="The faint gradient border marks AI-generated content."
        className="w-full"
      >
        <InsightCard
          className="w-full max-w-modal-md"
          title="Beatrice Bell is due for an A1C recheck"
          finding="Her last A1C was 8.1% on Sep 12 and metformin was increased on Oct 3. A recheck now would show whether the new dose is working."
          confidence="High"
          evidence={[
            'A1C 8.1% on Sep 12, 2026',
            'Metformin raised from 500 mg to 1000 mg BID on Oct 3',
            'No A1C on file since the change',
          ]}
          onAccept={() => setState('Accepted: A1C order drafted.')}
          onSnooze={() => setState('Snoozed for 7 days.')}
          onDismiss={() => setState('Dismissed.')}
        />
      </Demo>
      <p aria-live="polite" className="text-small text-ink-500">
        {state}
      </p>
      <Demo title="Without actions (read-only)" className="w-full">
        <InsightCard
          className="w-full max-w-modal-md"
          title="Referral volume is up 18% this quarter"
          finding="Orthopedics referrals drove most of the increase."
          confidence="Medium"
        />
      </Demo>
    </DemoStack>
  )
}

function ChipsAndTags() {
  const [on, setOn] = useState(true)
  return (
    <DemoStack>
      <Demo title="Tag and Chip">
        <Tag>Cardiology</Tag>
        <Tag>Medicare</Tag>
        <Chip selected={on} onClick={() => setOn((value) => !value)}>
          Mine only
        </Chip>
      </Demo>
    </DemoStack>
  )
}

export const cardEntries: GalleryEntry[] = [
  {
    id: 'card',
    name: 'Card',
    group: 'Data display',
    description:
      'White surface with a 1px border, optional header and footer, and an interactive lift.',
    Examples: CardExamples,
  },
  {
    id: 'kpi-card',
    name: 'KpiCard',
    group: 'Data display',
    description:
      'Headline number with count-up, delta chip, sparkline, and optional click-through.',
    Examples: KpiExamples,
    States: KpiStates,
    Motion: KpiMotion,
    a11y: ['The delta is spoken as "Up 4.2 percent" so the arrow is never the only signal.'],
  },
  {
    id: 'stat-tile',
    name: 'StatTile',
    group: 'Data display',
    description: 'Small KPI for dense grids.',
    Examples: TileExamples,
  },
  {
    id: 'entity-card',
    name: 'EntityCard',
    group: 'Data display',
    description: 'Avatar or icon, title, facts, status, and a separate actions menu.',
    Examples: EntityExamples,
  },
  {
    id: 'insight-card',
    name: 'InsightCard',
    group: 'Data display',
    description: 'AI or CDSS finding with evidence and Accept, Snooze, Dismiss.',
    Examples: InsightExamples,
  },
  {
    id: 'tag-chip',
    name: 'Tag / Chip',
    group: 'Data display',
    description: 'Neutral category label and the pill used for quick filters.',
    Examples: ChipsAndTags,
  },
]
