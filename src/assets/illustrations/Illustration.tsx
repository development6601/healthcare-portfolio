import { ILLUSTRATIONS, type IllustrationName } from './registry'

/** A decorative line-art scene by name. Hidden from assistive technology; pair it with a visible title. */
export function Illustration({ name }: { name: IllustrationName }) {
  const Scene = ILLUSTRATIONS[name]
  return <Scene />
}
