import { AlertOctagon } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useState, type ReactNode } from 'react'
import {
  Collapse,
  CountUp,
  DrawCheck,
  FadeSwap,
  LiveDot,
  MotionMax,
  PageTransition,
  StaggerList,
  useMotionPrefs,
  type VariantName,
} from '@/motion'
import { formatCurrency, formatPercent } from '@/utils/format'
import { cn } from '@/utils/cn'

/** Temporary page (step 0.4) that replays every motion variant. Replaced by the gallery Motion tab in step 1.6. */

const button =
  'inline-flex h-control-sm items-center rounded-md border bg-ink-0 px-3 text-small font-medium text-ink-800 transition-colors hover:bg-ink-50'

function Demo({
  title,
  note,
  children,
}: {
  title: string
  note?: string
  children: (run: number) => ReactNode
}) {
  const [run, setRun] = useState(0)
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-lg border bg-ink-0 p-4 shadow-xs">
      <header className="flex items-start justify-between gap-2">
        <div>
          <h3>{title}</h3>
          {note && <p className="text-small text-ink-500">{note}</p>}
        </div>
        <button type="button" className={button} onClick={() => setRun((n) => n + 1)}>
          Replay
        </button>
      </header>
      <div className="flex min-h-16 items-center overflow-hidden rounded-md bg-ink-25 p-3">
        {children(run)}
      </div>
    </section>
  )
}

function VariantBox({ name, run, label }: { name: VariantName; run: number; label: string }) {
  const { variants } = useMotionPrefs()
  return (
    <m.div
      key={run}
      variants={variants[name]}
      initial="hidden"
      animate="visible"
      className="rounded-lg border bg-ink-0 px-4 py-3 text-small shadow-md"
    >
      {label}
    </m.div>
  )
}

function ShakeDemo({ run }: { run: number }) {
  const { variants } = useMotionPrefs()
  return (
    <m.div
      key={run}
      variants={variants.shake}
      initial="idle"
      animate="shake"
      className="w-full max-w-xs rounded-md border border-primary-700 bg-ink-0 px-3 py-2 text-small"
    >
      Date of birth is invalid
    </m.div>
  )
}

function CriticalDemo({ run }: { run: number }) {
  const { variants } = useMotionPrefs()
  return (
    <m.div
      key={run}
      initial="idle"
      animate="pulse"
      className="relative flex w-full max-w-md items-start gap-3 rounded-md bg-critical-bg py-3 pl-5 pr-4"
    >
      <m.span
        variants={variants.pulseCritical}
        className="absolute inset-y-0 left-0 w-1 rounded-l-md bg-critical"
      />
      <m.span variants={variants.pulseCriticalIcon} className="mt-0.5 inline-flex">
        <AlertOctagon aria-hidden="true" className="size-5 text-critical" strokeWidth={1.5} />
      </m.span>
      <p className="text-small font-bold text-ink-900">Critical value: potassium 6.4 mmol/L</p>
    </m.div>
  )
}

function CollapseDemo() {
  const [open, setOpen] = useState(false)
  return (
    <div className="w-full max-w-md">
      <button
        type="button"
        className={button}
        aria-expanded={open}
        aria-controls="collapse-demo"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? 'Hide details' : 'Show details'}
      </button>
      <Collapse open={open} id="collapse-demo">
        <p className="pt-3 text-small text-ink-600">
          Admission details: Aaron Adams, HID-2026-004512, CCU Room 204, Bed B. Cardiology, expected
          3-day stay.
        </p>
      </Collapse>
    </div>
  )
}

function TabPanelDemo() {
  const tabs = ['Summary', 'Results', 'Orders'] as const
  const [tab, setTab] = useState<(typeof tabs)[number]>('Summary')
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            className={cn(button, t === tab && 'border-primary-700 bg-primary-50 text-primary-700')}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <FadeSwap swapKey={tab} className="rounded-md border bg-ink-0 p-3 text-small">
        {tab} panel content
      </FadeSwap>
    </div>
  )
}

function WizardDemo() {
  const { variants } = useMotionPrefs()
  const steps = ['Patient', 'Insurance', 'Contacts', 'Review']
  const [[step, direction], setStep] = useState<[number, number]>([0, 1])
  const go = (delta: number) =>
    setStep(([s]) => [Math.min(steps.length - 1, Math.max(0, s + delta)), delta])
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <m.div
            key={step}
            custom={direction}
            variants={variants.wizardStep}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="rounded-md border bg-ink-0 p-4 text-small"
          >
            Step {step + 1} of {steps.length}: {steps[step]}
          </m.div>
        </AnimatePresence>
      </div>
      <div className="flex gap-2">
        <button type="button" className={button} onClick={() => go(-1)} disabled={step === 0}>
          Back
        </button>
        <button
          type="button"
          className={button}
          onClick={() => go(1)}
          disabled={step === steps.length - 1}
        >
          Next
        </button>
      </div>
    </div>
  )
}

function PageTransitionDemo() {
  const pages = ['Home', 'Patients', 'Orders']
  const [page, setPage] = useState(pages[0] ?? '')
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex gap-2">
        {pages.map((p) => (
          <button key={p} type="button" className={button} onClick={() => setPage(p)}>
            {p}
          </button>
        ))}
      </div>
      <PageTransition transitionKey={page} className="rounded-md border bg-ink-0 p-4 text-small">
        Page: {page}
      </PageTransition>
    </div>
  )
}

function CountUpDemo() {
  const [value, setValue] = useState(1240)
  return (
    <div className="flex flex-wrap items-center gap-6">
      <span className="text-kpi text-ink-900">
        <CountUp value={value} format={formatCurrency} />
      </span>
      <span className="text-kpi text-ink-900">
        <CountUp value={value / 100} format={(n) => formatPercent(n)} />
      </span>
      <span className="text-kpi text-ink-900">
        <CountUp value={value * 1000} />
      </span>
      <button
        type="button"
        className={button}
        onClick={() => setValue(Math.round(100 + Math.random() * 90000))}
      >
        New value
      </button>
    </div>
  )
}

function LiveDotDemo() {
  const [paused, setPaused] = useState(false)
  return (
    <div className="flex items-center gap-4">
      <span className="flex items-center gap-2 text-small text-ink-800">
        <LiveDot label="Live" paused={paused} /> Live
      </span>
      <span className="flex items-center gap-2 text-small text-ink-800">
        <LiveDot tone="brand" paused={paused} /> Streaming
      </span>
      <button type="button" className={button} onClick={() => setPaused((p) => !p)}>
        {paused ? 'Resume' : 'Pause'}
      </button>
    </div>
  )
}

export default function MotionDemo() {
  const { reduce, osReduce, userReduce, setUserReduce } = useMotionPrefs()
  const rows = Array.from({ length: 12 }, (_, i) => `Row ${i + 1}`)

  return (
    <main className="mx-auto flex max-w-staff flex-col gap-6 p-4 lg:p-6">
      <header className="flex flex-col gap-3">
        <h1>Motion system</h1>
        <p className="text-small text-ink-500">
          Temporary demo of src/motion. Each card replays one variant with the current motion
          preference.
        </p>
        <div className="flex flex-wrap items-center gap-4 rounded-lg border bg-ink-0 p-4 shadow-xs">
          <label className="flex items-center gap-2 text-body font-medium text-ink-800">
            <input
              type="checkbox"
              className="size-4 accent-primary-700"
              checked={userReduce}
              onChange={(event) => setUserReduce(event.target.checked)}
            />
            Reduce motion
          </label>
          <span className="text-small text-ink-600">
            OS prefers reduced motion: <strong>{osReduce ? 'yes' : 'no'}</strong>
          </span>
          <span className="text-small text-ink-600">
            Effective: <strong>{reduce ? 'reduced (fade only)' : 'full motion'}</strong>
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Demo title="fadeIn" note="200ms opacity">
          {(run) => <VariantBox name="fadeIn" run={run} label="fadeIn" />}
        </Demo>
        <Demo title="fadeUp" note="Rises 8px, 280ms">
          {(run) => <VariantBox name="fadeUp" run={run} label="fadeUp" />}
        </Demo>
        <Demo title="scaleIn" note="Modal and dropdown entrance">
          {(run) => <VariantBox name="scaleIn" run={run} label="scaleIn" />}
        </Demo>
        <Demo title="slideInRight" note="Drawer">
          {(run) => (
            <div className="flex w-full justify-end">
              <VariantBox name="slideInRight" run={run} label="slideInRight" />
            </div>
          )}
        </Demo>
        <Demo title="slideInLeft" note="Mobile sidebar">
          {(run) => <VariantBox name="slideInLeft" run={run} label="slideInLeft" />}
        </Demo>
        <Demo title="slideUp" note="Toast">
          {(run) => <VariantBox name="slideUp" run={run} label="slideUp" />}
        </Demo>
        <Demo title="popIn" note="Filter chip, snappy spring">
          {(run) => <VariantBox name="popIn" run={run} label="popIn" />}
        </Demo>
        <Demo title="listStagger / StaggerList" note="30ms per item, capped at 8">
          {(run) => (
            <StaggerList key={run} className="grid w-full gap-1" list>
              {rows.map((row) => (
                <div key={row} className="rounded-sm border bg-ink-0 px-3 py-1 text-small">
                  {row}
                </div>
              ))}
            </StaggerList>
          )}
        </Demo>
        <Demo title="collapse / Collapse" note="Height auto, 200ms">
          {() => <CollapseDemo />}
        </Demo>
        <Demo title="shake" note="Validation error on submit">
          {(run) => <ShakeDemo run={run} />}
        </Demo>
        <Demo title="pulseCritical" note="Border pulses twice, icon pops once">
          {(run) => <CriticalDemo run={run} />}
        </Demo>
        <Demo title="tabPanel / FadeSwap" note="120ms out, 200ms in">
          {() => <TabPanelDemo />}
        </Demo>
        <Demo title="wizardStep" note="Direction-aware slide">
          {() => <WizardDemo />}
        </Demo>
        <Demo title="pageTransition / PageTransition" note="Route change">
          {() => <PageTransitionDemo />}
        </Demo>
        <Demo title="CountUp" note="Locale and currency formatting preserved">
          {(run) => (
            <div key={run}>
              <CountUpDemo />
            </div>
          )}
        </Demo>
        <Demo title="DrawCheck" note="Success moment">
          {(run) => (
            <div key={run} className="flex gap-6">
              <DrawCheck label="Success" />
              <DrawCheck tone="success" size={56} />
            </div>
          )}
        </Demo>
        <Demo title="LiveDot" note="Ring pulse every 2s; pauses off-screen">
          {() => <LiveDotDemo />}
        </Demo>
        <Demo title="Skeleton shimmer" note="1.2s sweep; static when reduced">
          {() => (
            <div className="flex w-full flex-col gap-2">
              <div className="skeleton h-4 w-1/2" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-12 w-full" />
            </div>
          )}
        </Demo>
        <Demo title="MotionMax" note="Loads drag and layout features on demand">
          {(run) => (
            <MotionMax key={run}>
              <m.div
                layout
                drag
                dragConstraints={{ left: 0, right: 160, top: 0, bottom: 0 }}
                className="cursor-grab rounded-md border bg-ink-0 px-3 py-2 text-small shadow-md"
              >
                Drag me
              </m.div>
            </MotionMax>
          )}
        </Demo>
      </div>
    </main>
  )
}
