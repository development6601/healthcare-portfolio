import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Only for buttons and small inline areas; pages use skeletons. */
export function Spinner({ className }: { className?: string }) {
  return <Loader2 aria-hidden="true" className={cn('size-4 shrink-0 animate-spin', className)} />
}
