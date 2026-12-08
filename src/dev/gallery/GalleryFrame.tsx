import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { Toaster } from '@/components/feedback'
import { Switch } from '@/components/forms'
import { Button } from '@/components/ui'
import { MotionMax, useMotionPrefs } from '@/motion'
import { findEntry } from './registry'
import type { GalleryTab } from './types'

/** Query parameter that tells the app to render a single gallery preview without any page chrome. */
export const FRAME_PARAM = 'frame'

function MotionToolbar({ onReplay }: { onReplay: () => void }) {
  const { userReduce, setUserReduce, osReduce } = useMotionPrefs()
  return (
    <div className="sticky top-0 z-sticky flex flex-wrap items-center justify-between gap-3 border-b bg-ink-0 px-4 py-2">
      <Button size="sm" variant="secondary" leadingIcon={RotateCcw} onClick={onReplay}>
        Replay
      </Button>
      <label className="flex items-center gap-2 text-small text-ink-800">
        <Switch
          checked={userReduce || osReduce}
          disabled={osReduce}
          onCheckedChange={setUserReduce}
          aria-label="Reduce motion"
        />
        Reduce motion{osReduce ? ' (set by your system)' : ''}
      </label>
    </div>
  )
}

/** The inside of the gallery's resizable frame: one component in one tab, in a real browser viewport. */
export function GalleryFrame({ id, tab }: { id: string; tab: GalleryTab }) {
  const [replayKey, setReplayKey] = useState(0)
  const entry = findEntry(id)

  if (!entry) return <p className="p-4 text-body text-ink-600">Unknown component “{id}”.</p>

  const { Examples, States, Motion } = entry

  return (
    <MemoryRouter>
      <MotionMax>
        <div className="min-h-dvh bg-ink-0">
          {tab === 'motion' && <MotionToolbar onReplay={() => setReplayKey((key) => key + 1)} />}
          {tab === 'examples' && <Examples />}
          {tab === 'states' &&
            (States ? (
              <States />
            ) : (
              <p className="p-4 text-small text-ink-500">
                This component has no separate loading, empty, or error states.
              </p>
            ))}
          {tab === 'motion' &&
            (Motion ? <Motion replayKey={replayKey} /> : <Examples key={replayKey} />)}
        </div>
        <Toaster />
      </MotionMax>
    </MemoryRouter>
  )
}
