import { AlertCircle, AlertOctagon } from 'lucide-react'
import { StatusBadge } from '@/components/ui'
import { APP_NAME } from '@/config/app'
import { STATUSES_BY_TONE, type StatusTone } from '@/config/statuses'
import { cn } from '@/utils/cn'

/** Temporary page (step 0.3) to review the design tokens. Replaced by the component gallery in step 1.6. */

function readCssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

function Swatch({ token, className, label }: { token: string; className: string; label?: string }) {
  const value = readCssVar(`--${token}`)
  return (
    <div className="flex flex-col gap-1">
      <div className={cn('h-12 rounded-md border', className)} />
      <span className="text-caption text-ink-800">{label ?? token}</span>
      <span className="id-text text-ink-500">{value}</span>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

const primary = [
  ['primary-50', 'bg-primary-50'],
  ['primary-100', 'bg-primary-100'],
  ['primary-200', 'bg-primary-200'],
  ['primary-300', 'bg-primary-300'],
  ['primary-400', 'bg-primary-400'],
  ['primary-500', 'bg-primary-500'],
  ['primary-600', 'bg-primary-600'],
  ['primary-700', 'bg-primary-700'],
  ['primary-800', 'bg-primary-800'],
  ['primary-900', 'bg-primary-900'],
  ['primary-950', 'bg-primary-950'],
] as const

const ink = [
  ['ink-0', 'bg-ink-0'],
  ['ink-25', 'bg-ink-25'],
  ['ink-50', 'bg-ink-50'],
  ['ink-100', 'bg-ink-100'],
  ['ink-200', 'bg-ink-200'],
  ['ink-300', 'bg-ink-300'],
  ['ink-400', 'bg-ink-400'],
  ['ink-500', 'bg-ink-500'],
  ['ink-600', 'bg-ink-600'],
  ['ink-800', 'bg-ink-800'],
  ['ink-900', 'bg-ink-900'],
] as const

const viz = [
  ['viz-1', 'bg-viz-1', 'Primary / current'],
  ['viz-2', 'bg-viz-2', 'Secondary'],
  ['viz-3', 'bg-viz-3', 'Comparison / benchmark'],
  ['viz-4', 'bg-viz-4', 'Warning / target'],
  ['viz-5', 'bg-viz-5', 'Contrast'],
  ['viz-6', 'bg-viz-6', 'Goal met'],
  ['viz-7', 'bg-viz-7', 'Other'],
] as const

const risk = [
  ['risk-1', 'bg-risk-1', 'Tier 1'],
  ['risk-2', 'bg-risk-2', 'Tier 2'],
  ['risk-3', 'bg-risk-3', 'Tier 3'],
  ['risk-4', 'bg-risk-4', 'Tier 4'],
] as const

const semantic = [
  { name: 'Success', box: 'border-success-border bg-success-bg text-success' },
  { name: 'Warning', box: 'border-warning-border bg-warning-bg text-warning' },
  { name: 'Info', box: 'border-info-border bg-info-bg text-info' },
  { name: 'Neutral', box: 'border-neutral-border bg-neutral-bg text-neutral' },
  { name: 'Critical (soft)', box: 'border-critical-border bg-critical-bg text-critical-fg' },
] as const

const typeScale = [
  ['display', 'text-display', 'Display 32/40 · Welcome back'],
  ['h1', 'text-h1', 'Heading 1 24/32 · Bed and Room Board'],
  ['h2', 'text-h2', 'Heading 2 20/28 · Recent admissions'],
  ['h3', 'text-h3', 'Heading 3 16/24 · Patient summary'],
  ['body', 'text-body', 'Body 14/20 · Default Staff Workspace text'],
  ['body-lg', 'text-body-lg', 'Body large 16/24 · Patient Portal default text'],
  ['small', 'text-small', 'Small 13/18 · Table cells and helper text'],
  ['caption', 'text-caption uppercase', 'Caption 12/16 · Table header'],
  ['kpi', 'text-kpi num', 'KPI 28/36 · $1,240.00'],
  ['mono', 'font-mono text-mono', 'Mono 13/18 · HID-2026-004512'],
] as const

const toneOrder: StatusTone[] = ['success', 'info', 'warning', 'neutral', 'critical']

export default function TokenPreview() {
  return (
    <main className="mx-auto flex max-w-staff flex-col gap-10 p-4 lg:p-6">
      <header className="flex flex-col gap-1">
        <h1>{APP_NAME} design tokens</h1>
        <p className="text-small text-ink-500">
          {APP_NAME} is running. Temporary preview of the red theme from foundation 02.
        </p>
      </header>

      <Section title="Brand red scale">
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11">
          {primary.map(([token, cls]) => (
            <Swatch key={token} token={token} className={cls} />
          ))}
        </div>
      </Section>

      <Section title="Neutrals (ink)">
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11">
          {ink.map(([token, cls]) => (
            <Swatch key={token} token={token} className={cls} />
          ))}
        </div>
      </Section>

      <Section title="Semantic colors">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {semantic.map(({ name, box }) => (
            <div key={name} className={cn('rounded-md border p-4', box)}>
              <p className="text-h3">{name}</p>
              <p className="text-small">Text, background, and border</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Critical vs. brand red">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              className="h-control-md rounded-md bg-primary-700 px-4 text-body font-medium text-ink-0 transition-colors hover:bg-primary-800 hover:shadow-primary"
            >
              Primary action
            </button>
            <StatusBadge status="Critical" />
            <StatusBadge status="Severe" />
            <StatusBadge status="Denied" />
          </div>
          <div
            role="alert"
            className="flex gap-3 rounded-md border-l-4 border-critical bg-critical-bg p-4"
          >
            <AlertOctagon
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-critical"
              strokeWidth={1.5}
            />
            <div>
              <p className="text-body font-bold text-ink-900">
                Critical value: potassium 6.4 mmol/L
              </p>
              <p className="text-body text-ink-900">
                Notify the ordering provider and document the read-back.
              </p>
            </div>
          </div>
          <div className="flex max-w-sm flex-col gap-1">
            <label htmlFor="preview-input" className="text-small font-medium text-ink-600">
              Date of birth
            </label>
            <input
              id="preview-input"
              aria-invalid="true"
              aria-describedby="preview-input-error"
              defaultValue="13/45/1974"
              className="h-control-md rounded-md border border-primary-700 bg-ink-0 px-3 text-body"
            />
            <p
              id="preview-input-error"
              className="flex items-center gap-1 text-small text-primary-800"
            >
              <AlertCircle aria-hidden="true" className="size-4" strokeWidth={1.5} />
              Enter a valid date.
            </p>
          </div>
        </div>
      </Section>

      <Section title="Data visualization palette">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {viz.map(([token, cls, label]) => (
            <Swatch key={token} token={token} className={cls} label={`${token} · ${label}`} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {risk.map(([token, cls, label]) => (
            <Swatch key={token} token={token} className={cls} label={`${token} · ${label}`} />
          ))}
        </div>
      </Section>

      <Section title="Typography">
        <div className="flex flex-col gap-3 rounded-lg border bg-ink-0 p-5 shadow-xs">
          {typeScale.map(([name, cls, sample]) => (
            <div
              key={name}
              className="flex flex-col gap-0.5 border-b pb-3 last:border-b-0 last:pb-0 md:flex-row md:items-baseline md:gap-4"
            >
              <span className="id-text w-16 shrink-0 text-ink-500">{name}</span>
              <span className={cn('text-ink-900', cls)}>{sample}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Shape and elevation">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(
            [
              ['shadow-xs · rounded-lg', 'shadow-xs rounded-lg'],
              ['shadow-md · rounded-lg', 'shadow-md rounded-lg'],
              ['shadow-lg · rounded-lg', 'shadow-lg rounded-lg'],
              ['rounded-md · focus ring', 'rounded-md shadow-focus'],
            ] as const
          ).map(([label, cls]) => (
            <div key={label} className={cn('border bg-ink-0 p-4 text-small', cls)}>
              {label}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Status badges">
        <div className="flex flex-col gap-4">
          {toneOrder.map((tone) => (
            <div key={tone} className="flex flex-col gap-2">
              <span className="label-caps">{tone}</span>
              <div className="flex flex-wrap gap-2">
                {STATUSES_BY_TONE[tone].map((status) => (
                  <StatusBadge key={status} status={status} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </main>
  )
}
