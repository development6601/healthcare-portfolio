import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STORAGE_PREFIX } from '@/config/app'

interface MotionPrefsState {
  /** The user's in-app "Reduce motion" preference (Profile → Preferences). Applies on top of the OS setting. */
  reduceMotion: boolean
  setReduceMotion: (value: boolean) => void
}

export const useMotionPrefsStore = create<MotionPrefsState>()(
  persist(
    (set) => ({
      reduceMotion: false,
      setReduceMotion: (reduceMotion) => set({ reduceMotion }),
    }),
    { name: `${STORAGE_PREFIX}:motion`, version: 1 },
  ),
)
