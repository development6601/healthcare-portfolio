import { useState } from 'react'
import {
  AreaChart,
  BarChart,
  ChartCard,
  DonutChart,
  FunnelChart,
  Gauge,
  Heatmap,
  LineChart,
  ScatterPlot,
  Sparkline,
  StackedBarChart,
  WaterfallChart,
  type Datum,
} from '@/components/charts'
import { Button, SegmentedControl } from '@/components/ui'
import { formatCurrency } from '@/utils/format'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const ADMISSIONS: Datum[] = MONTHS.map((month, index) => ({
  month,
  admissions: [412, 438, 401, 466, 489, 472][index] ?? 0,
  prior: [388, 402, 397, 421, 440, 452][index] ?? 0,
}))
const SERIES = [
  { key: 'admissions', label: 'Admissions' },
  { key: 'prior', label: 'Prior year', color: 'var(--viz-3)' },
]
const LEGEND = [
  { label: 'Admissions', color: 'var(--viz-1)' },
  { label: 'Prior year', color: 'var(--viz-3)' },
  { label: 'Target 450', color: 'var(--viz-3)', dashed: true },
]
const TABLE = {
  columns: ['Month', 'Admissions', 'Prior year'],
  rows: ADMISSIONS.map((row) => [row.month ?? '', row.admissions ?? 0, row.prior ?? 0]),
}

const DEPARTMENTS: Datum[] = [
  { name: 'Emergency', inpatient: 180, observation: 64, outpatient: 220 },
  { name: 'Cardiology', inpatient: 96, observation: 40, outpatient: 150 },
  { name: 'Orthopedics', inpatient: 72, observation: 22, outpatient: 188 },
  { name: 'Internal Medicine', inpatient: 120, observation: 35, outpatient: 260 },
]
const STACK_SERIES = [
  { key: 'inpatient', label: 'Inpatient' },
  { key: 'observation', label: 'Observation', color: 'var(--viz-2)' },
  { key: 'outpatient', label: 'Outpatient', color: 'var(--viz-3)' },
]

const PAYER_MIX = [
  { name: 'Medicare', value: 412 },
  { name: 'Commercial', value: 536 },
  { name: 'Medicaid', value: 188 },
  { name: 'Self-pay', value: 64 },
]

const HOURS = ['8a', '10a', '12p', '2p', '4p', '6p']
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const OCCUPANCY = [
  [42, 68, 74, 70, 66, 40],
  [48, 72, 80, 76, 69, 44],
  [45, 70, 78, 74, 71, 46],
  [50, 76, 84, 79, 73, 50],
  [38, 60, 66, 62, 55, 34],
]

const WATERFALL = [
  { label: 'Billed', value: 1200000, total: true },
  { label: 'Contractual', value: -310000 },
  { label: 'Denials', value: -96000 },
  { label: 'Adjustments', value: -24000 },
  { label: 'Payments', value: 770000, total: true },
]

const FUNNEL = [
  { label: 'Referrals received', value: 480 },
  { label: 'Scheduled', value: 372 },
  { label: 'Seen', value: 318 },
  { label: 'Report returned', value: 251 },
]

const PROVIDERS = [
  {
    name: 'Primary care',
    points: [
      { x: 1.1, y: 220 },
      { x: 1.4, y: 260 },
      { x: 0.9, y: 190 },
      { x: 1.8, y: 340 },
      { x: 1.3, y: 245 },
    ],
  },
  {
    name: 'Specialists',
    points: [
      { x: 1.6, y: 410 },
      { x: 2.1, y: 520 },
      { x: 1.2, y: 360 },
      { x: 2.4, y: 580 },
    ],
  },
]

const SPARK = [31, 34, 33, 39, 41, 38, 46, 49]

function AdmissionsCard({ status }: { status?: 'ready' | 'loading' | 'error' }) {
  const [period, setPeriod] = useState('6m')
  return (
    <ChartCard
      title="Admissions"
      subtitle="Monthly, vs prior year"
      status={status}
      className="w-full"
      onRetry={() => undefined}
      legend={LEGEND}
      toggleSeries
      insight="Admissions are above target for the last 3 months, led by Cardiology."
      table={TABLE}
      actions={
        <SegmentedControl
          label="Period"
          size="sm"
          value={period}
          onChange={setPeriod}
          options={[
            { value: '3m', label: '3M' },
            { value: '6m', label: '6M' },
          ]}
        />
      }
    >
      <LineChart
        label="Admissions per month compared with the prior year"
        data={period === '3m' ? ADMISSIONS.slice(-3) : ADMISSIONS}
        xKey="month"
        series={SERIES}
        target={{ value: 450, label: 'Target 450' }}
      />
    </ChartCard>
  )
}

function CartesianExamples() {
  return (
    <DemoStack>
      <Demo
        title="ChartCard with a line chart"
        note="Switch the period to watch the line morph. Tap a legend item to hide or show its series. View as table, Download data (CSV), and Expand are in the header. Tap or hover a point for its tooltip."
        className="w-full"
      >
        <AdmissionsCard />
      </Demo>
      <Demo title="Area" className="w-full">
        <ChartCard title="Visits" legend={LEGEND.slice(0, 2)} table={TABLE} className="w-full">
          <AreaChart label="Visits per month" data={ADMISSIONS} xKey="month" series={SERIES} />
        </ChartCard>
      </Demo>
      <Demo title="Bar (grouped), stacked, and horizontal" className="w-full">
        <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-2">
          <ChartCard title="Admissions by month" legend={LEGEND.slice(0, 2)} table={TABLE}>
            <BarChart
              label="Admissions by month, grouped"
              data={ADMISSIONS}
              xKey="month"
              series={SERIES}
            />
          </ChartCard>
          <ChartCard
            title="Volume by department"
            legend={STACK_SERIES.map((item) => ({
              label: item.label,
              color: item.color ?? 'var(--viz-1)',
            }))}
            table={{
              columns: ['Department', 'Inpatient', 'Observation', 'Outpatient'],
              rows: DEPARTMENTS.map((row) => [
                row.name ?? '',
                row.inpatient ?? 0,
                row.observation ?? 0,
                row.outpatient ?? 0,
              ]),
            }}
          >
            <StackedBarChart
              label="Volume by department, stacked"
              data={DEPARTMENTS}
              xKey="name"
              series={STACK_SERIES}
            />
          </ChartCard>
          <ChartCard
            title="Horizontal bars"
            legend={[{ label: 'Inpatient', color: 'var(--viz-1)' }]}
            table={{
              columns: ['Department', 'Inpatient'],
              rows: DEPARTMENTS.map((row) => [row.name ?? '', row.inpatient ?? 0]),
            }}
          >
            <BarChart
              horizontal
              label="Inpatient volume by department"
              data={DEPARTMENTS}
              xKey="name"
              series={[STACK_SERIES[0] ?? { key: 'inpatient', label: 'Inpatient' }]}
            />
          </ChartCard>
        </div>
      </Demo>
    </DemoStack>
  )
}

function ChartStates() {
  return (
    <DemoStack>
      <Demo title="Loading" className="w-full">
        <AdmissionsCard status="loading" />
      </Demo>
      <Demo title="Error with Retry" className="w-full">
        <AdmissionsCard status="error" />
      </Demo>
      <Demo title="Empty" className="w-full">
        <ChartCard title="Admissions" empty table={TABLE} className="w-full">
          <LineChart label="Admissions" data={[]} xKey="month" series={SERIES} />
        </ChartCard>
      </Demo>
    </DemoStack>
  )
}

function CartesianMotion({ replayKey }: { replayKey: number }) {
  const [shifted, setShifted] = useState(false)
  const data = shifted
    ? ADMISSIONS.map((row) => ({ ...row, admissions: Number(row.admissions) * 0.8 }))
    : ADMISSIONS
  return (
    <DemoStack>
      <Demo
        title="Draw-in, then morph on data change"
        note="Replay redraws the line and bars. The button changes the data."
        className="w-full"
      >
        <div key={replayKey} className="grid w-full grid-cols-1 gap-4 xl:grid-cols-2">
          <ChartCard title="Line" table={TABLE}>
            <LineChart label="Admissions" data={data} xKey="month" series={SERIES} />
          </ChartCard>
          <ChartCard title="Bars" table={TABLE}>
            <BarChart label="Admissions" data={data} xKey="month" series={SERIES} />
          </ChartCard>
        </div>
        <Button variant="secondary" onClick={() => setShifted((value) => !value)}>
          Change data
        </Button>
      </Demo>
    </DemoStack>
  )
}

function SpecialExamples() {
  return (
    <DemoStack>
      <Demo title="Donut (center total)" className="w-full">
        <ChartCard
          title="Claims by payer"
          legend={PAYER_MIX.map((slice, index) => ({
            label: slice.name,
            color: `var(--viz-${[1, 2, 3, 4][index] ?? 1})`,
          }))}
          table={{
            columns: ['Payer', 'Claims'],
            rows: PAYER_MIX.map((slice) => [slice.name, slice.value]),
          }}
          className="w-full max-w-modal-md"
        >
          <DonutChart label="Claims by payer" slices={PAYER_MIX} totalLabel="Claims" />
        </ChartCard>
      </Demo>
      <Demo title="Gauge vs target" className="w-full">
        <div className="flex flex-wrap gap-8">
          <Gauge
            label="Readmission rate"
            value={11.4}
            max={25}
            target={12}
            valueFormat={(value) => `${value.toFixed(1)}%`}
          />
          <Gauge
            label="Clean claim rate"
            value={94}
            target={95}
            valueFormat={(value) => `${value}%`}
          />
        </div>
      </Demo>
      <Demo title="Sparkline" className="w-full">
        <div className="w-[160px]">
          <Sparkline values={SPARK} label="Visits, last 8 days" />
        </div>
      </Demo>
      <Demo title="Heatmap" note="Rows fade in one after another." className="w-full">
        <ChartCard
          title="Room occupancy by hour"
          table={{
            columns: ['Day', ...HOURS],
            rows: DAYS.map((day, index) => [day, ...(OCCUPANCY[index] ?? [])]),
          }}
          className="w-full"
        >
          <Heatmap
            label="Room occupancy percent by day and hour"
            rows={DAYS}
            columns={HOURS}
            values={OCCUPANCY}
            max={100}
            valueFormat={(value) => `${value}`}
          />
        </ChartCard>
      </Demo>
      <Demo title="Waterfall" className="w-full">
        <ChartCard
          title="Billed to collected"
          table={{
            columns: ['Step', 'Amount'],
            rows: WATERFALL.map((step) => [step.label, formatCurrency(step.value)]),
          }}
          className="w-full"
        >
          <WaterfallChart
            label="Revenue waterfall"
            steps={WATERFALL}
            valueFormat={(value) => `$${Math.round(value / 1000)}K`}
          />
        </ChartCard>
      </Demo>
      <Demo title="Funnel" className="w-full">
        <div className="w-full max-w-modal-md">
          <FunnelChart label="Referral conversion funnel" stages={FUNNEL} />
        </div>
      </Demo>
      <Demo title="Scatter" className="w-full">
        <ChartCard
          title="Cost vs risk score"
          legend={[
            { label: 'Primary care', color: 'var(--viz-1)' },
            { label: 'Specialists', color: 'var(--viz-2)' },
          ]}
          table={{
            columns: ['Group', 'Risk score', 'Cost per member'],
            rows: PROVIDERS.flatMap((group) =>
              group.points.map((point) => [group.name, point.x, point.y]),
            ),
          }}
          className="w-full"
        >
          <ScatterPlot
            label="Cost per member against risk score"
            groups={PROVIDERS}
            xLabel="Risk score"
            yLabel="Cost per member"
          />
        </ChartCard>
      </Demo>
    </DemoStack>
  )
}

export const chartEntries: GalleryEntry[] = [
  {
    id: 'charts-cartesian',
    name: 'ChartCard, Line, Area, Bar',
    group: 'Data display',
    description:
      'Cartesian charts in a card with a period control, legend, "View as table", and "Expand".',
    Examples: CartesianExamples,
    States: ChartStates,
    Motion: CartesianMotion,
    a11y: [
      'Every chart has "View as table" with the same numbers.',
      'Series are told apart by label and legend, not color alone; targets are dashed.',
    ],
  },
  {
    id: 'charts-special',
    name: 'Donut, Gauge, Sparkline, Heatmap, Waterfall, Funnel, Scatter',
    group: 'Data display',
    description: 'The remaining chart types from the library.',
    Examples: SpecialExamples,
  },
]
