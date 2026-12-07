import { useState } from 'react'
import { ViewportIndicator } from '@/components/dev/ViewportIndicator'
import MotionDemo from '@/dev/MotionDemo'
import ResponsiveDemo from '@/dev/ResponsiveDemo'
import TokenPreview from '@/dev/TokenPreview'
import { useViewportSync } from '@/hooks'
import { cn } from '@/utils/cn'

/** Temporary dev switcher until routing arrives in step 2.3. */
const pages = [
  { id: 'tokens', label: 'Design tokens', Component: TokenPreview },
  { id: 'motion', label: 'Motion', Component: MotionDemo },
  { id: 'responsive', label: 'Responsive', Component: ResponsiveDemo },
] as const

export default function App() {
  useViewportSync()
  const [active, setActive] = useState<(typeof pages)[number]['id']>('tokens')
  const Active = pages.find((page) => page.id === active)?.Component ?? TokenPreview

  return (
    <>
      <nav
        aria-label="Dev pages"
        className="flex gap-2 overflow-x-auto border-b bg-ink-0 px-4 py-2 lg:px-6"
      >
        {pages.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-current={id === active ? 'page' : undefined}
            onClick={() => setActive(id)}
            className={cn(
              'h-control-sm shrink-0 rounded-md px-3 text-small font-medium transition-colors',
              id === active ? 'bg-primary-50 text-primary-700' : 'text-ink-600 hover:bg-ink-50',
            )}
          >
            {label}
          </button>
        ))}
      </nav>
      <Active />
      {import.meta.env.DEV && <ViewportIndicator />}
    </>
  )
}
