import { type ReactNode } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ViewportIndicator } from '@/components/dev/ViewportIndicator'
import MotionDemo from '@/dev/MotionDemo'
import ResponsiveDemo from '@/dev/ResponsiveDemo'
import TokenPreview from '@/dev/TokenPreview'
import ComponentGallery from '@/dev/gallery/ComponentGallery'
import { GalleryFrame } from '@/dev/gallery/GalleryFrame'
import type { GalleryTab } from '@/dev/gallery/types'
import { useViewportSync } from '@/hooks'
import { cn } from '@/utils/cn'

const DEV_LINKS = [
  {
    to: '/app/dev/components',
    label: 'Components',
    match: (path: string) => path.startsWith('/app/dev/components'),
  },
  {
    to: '/app/dev/tokens',
    label: 'Design tokens',
    match: (path: string) => path === '/app/dev/tokens',
  },
  { to: '/app/dev/motion', label: 'Motion', match: (path: string) => path === '/app/dev/motion' },
  {
    to: '/app/dev/responsive',
    label: 'Responsive',
    match: (path: string) => path === '/app/dev/responsive',
  },
] as const

function frameRequest() {
  const params = new URLSearchParams(window.location.search)
  const id = params.get('frame')
  if (!id) return null
  const requested = params.get('tab')
  const tab: GalleryTab = requested === 'states' || requested === 'motion' ? requested : 'examples'
  return { id, tab }
}

function DevNav() {
  const { pathname } = useLocation()
  return (
    <nav
      aria-label="Dev pages"
      className="flex gap-2 overflow-x-auto border-b bg-ink-0 px-4 py-2 lg:px-6"
    >
      {DEV_LINKS.map(({ to, label, match }) => (
        <Link
          key={to}
          to={to}
          aria-current={match(pathname) ? 'page' : undefined}
          className={cn(
            'inline-flex h-control-sm shrink-0 items-center rounded-md px-3 text-small font-medium transition-colors',
            match(pathname) ? 'bg-primary-50 text-primary-700' : 'text-ink-600 hover:bg-ink-50',
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}

function DevPage({ children }: { children: ReactNode }) {
  return (
    <>
      <DevNav />
      {children}
      {import.meta.env.DEV && <ViewportIndicator />}
    </>
  )
}

/**
 * Dev shell until step 2.3 lands the full staff layout. The component gallery lives at
 * `/app/dev/components` (open for now; later super_admin only). `?frame=` still renders a bare
 * preview for the gallery iframe.
 */
export default function App() {
  useViewportSync()
  const frame = frameRequest()

  if (frame) {
    return <GalleryFrame id={frame.id} tab={frame.tab} />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/app/dev/components"
          element={
            <DevPage>
              <ComponentGallery />
            </DevPage>
          }
        />
        <Route
          path="/app/dev/tokens"
          element={
            <DevPage>
              <TokenPreview />
            </DevPage>
          }
        />
        <Route
          path="/app/dev/motion"
          element={
            <DevPage>
              <MotionDemo />
            </DevPage>
          }
        />
        <Route
          path="/app/dev/responsive"
          element={
            <DevPage>
              <ResponsiveDemo />
            </DevPage>
          }
        />
        <Route path="/" element={<Navigate to="/app/dev/components" replace />} />
        <Route path="*" element={<Navigate to="/app/dev/components" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
