import { useMediaQuery } from './useMediaQuery'

export type PointerType = 'coarse' | 'fine'

/** `coarse` for touch screens, `fine` for a mouse or trackpad. Drives default table density and hit sizes. */
export function usePointer() {
  const isCoarse = useMediaQuery('(pointer: coarse)')
  const pointer: PointerType = isCoarse ? 'coarse' : 'fine'
  return { pointer, isCoarse, isFine: !isCoarse }
}
