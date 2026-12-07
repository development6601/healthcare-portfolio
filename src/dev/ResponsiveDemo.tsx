import { useState } from 'react'
import { useBreakpoint, usePointer, useVirtualKeyboard } from '@/hooks'
import { cn } from '@/utils/cn'

/** Temporary page (step 0.5) to check the responsive foundation. Replaced by the gallery viewport switcher in step 1.6. */

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-lg border bg-ink-0 p-4 shadow-xs">
      <h3>{title}</h3>
      {children}
    </section>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b py-1 last:border-b-0">
      <span className="text-small text-ink-500">{label}</span>
      <span className="id-text text-ink-900">{value}</span>
    </div>
  )
}

const ghostButton =
  'inline-flex h-control-sm items-center rounded-md border bg-ink-0 px-3 text-small font-medium text-ink-800'

export default function ResponsiveDemo() {
  const { breakpoint, isPhone, isTablet, isDesktop } = useBreakpoint()
  const { pointer } = usePointer()
  const { isOpen, height } = useVirtualKeyboard()
  const [showHitAreas, setShowHitAreas] = useState(false)

  return (
    <main
      className={cn(
        'mx-auto flex max-w-staff flex-col gap-6 p-4 lg:p-6',
        showHitAreas &&
          '[&_*::after]:outline [&_*::after]:outline-1 [&_*::after]:outline-primary-500',
      )}
    >
      <header className="flex flex-col gap-1">
        <h1>Responsive foundation</h1>
        <p className="text-small text-ink-500">
          Resize the window from 320px to 1920px, or open the device toolbar. The chip at the bottom
          left shows the same values.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Panel title="Hooks">
          <div>
            <Row label="useBreakpoint().breakpoint" value={breakpoint} />
            <Row
              label="isPhone / isTablet / isDesktop"
              value={`${isPhone} / ${isTablet} / ${isDesktop}`}
            />
            <Row label="usePointer().pointer" value={pointer} />
            <Row label="useVirtualKeyboard()" value={isOpen ? `open, ${height}px` : 'closed'} />
          </div>
        </Panel>

        <Panel title="Responsive type">
          <div className="flex flex-col gap-1">
            <p className="text-h1 text-ink-900">h1: 24px, 28px from lg</p>
            <p className="text-h2 text-ink-900">h2: 20px, 22px from lg</p>
            <p className="text-body text-ink-800">Staff body text: 14px</p>
          </div>
          <div data-app="portal" className="rounded-md border bg-ink-25 p-3">
            <p className="text-body text-ink-800">Patient Portal body text: 16px everywhere</p>
            <p className="text-small text-ink-500">
              Small text never drops below 14px in the portal
            </p>
          </div>
        </Panel>

        <Panel title="Inputs on phones">
          <label htmlFor="resp-input" className="text-small font-medium text-ink-600">
            Search patients
          </label>
          <input
            id="resp-input"
            className="h-control-md rounded-md border bg-ink-0 px-3 text-body"
            placeholder="16px under 768px, so iOS does not zoom"
          />
          <label className="flex items-center gap-2 text-body text-ink-800">
            <input type="checkbox" className="size-4 accent-primary-700" />
            Checkbox row (44px tall on touch)
          </label>
        </Panel>

        <Panel title="Touch targets">
          <label className="flex items-center gap-2 text-small text-ink-800">
            <input
              type="checkbox"
              className="size-4 accent-primary-700"
              checked={showHitAreas}
              onChange={(event) => setShowHitAreas(event.target.checked)}
            />
            Outline hit areas (touch devices)
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={ghostButton}>
              Small button
            </button>
            <button
              type="button"
              aria-label="Notifications"
              className={cn(ghostButton, 'w-control-sm justify-center px-0')}
            >
              🔔
            </button>
            <span className="touch-target inline-flex size-4 rounded-full bg-primary-700" />
          </div>
          <p className="text-small text-ink-500">
            On touch screens each control gets a 44×44px hit area, even at 32px or 16px.
          </p>
        </Panel>

        <Panel title="Safe areas and keyboard">
          <div className="rounded-md border bg-primary-50 text-small text-ink-800 px-safe-4 py-safe-2">
            px-safe-4 py-safe-2 adds notch and home-indicator insets to 16px and 8px.
          </div>
          <p className="break-words text-small text-ink-500">
            Utilities: pt/pr/pb/pl/px/py/mt/mb/top/bottom/left/right-safe[-n], bottom-keyboard,
            pb-keyboard, hide-on-keyboard.
          </p>
        </Panel>

        <Panel title="Viewport units">
          <div className="flex h-dvh max-h-16 items-center justify-center rounded-md bg-ink-100 text-small text-ink-600">
            h-dvh max-h-16
          </div>
          <p className="text-small text-ink-500">
            h-dvh, h-svh, and min-h-dvh follow mobile browser bars.
          </p>
        </Panel>
      </div>
    </main>
  )
}
