import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

/** A titled block inside a gallery preview. */
export function Demo({
  title,
  note,
  children,
  className,
}: {
  title: string
  note?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className="flex min-w-0 flex-col gap-2">
      <div>
        <h3 className="text-small font-semibold text-ink-800">{title}</h3>
        {note && <p className="text-small text-ink-500">{note}</p>}
      </div>
      <div className={cn('flex min-w-0 flex-wrap items-start gap-3', className)}>{children}</div>
    </section>
  )
}

/** Vertical stack for gallery pages. */
export function DemoStack({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-6 p-4">{children}</div>
}
