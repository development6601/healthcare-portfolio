import { useId, type ComponentPropsWithoutRef } from 'react'
import { Switch } from '@/components/forms/Switch'
import { cn } from '@/utils/cn'

interface ToggleProps extends Omit<
  ComponentPropsWithoutRef<typeof Switch>,
  'id' | 'aria-labelledby' | 'aria-describedby'
> {
  label: string
  /** Sits below the label. */
  description?: string
}

/** A boolean setting row: label (and description) on the left, switch on the right. */
export function Toggle({ label, description, className, ...switchProps }: ToggleProps) {
  const id = useId()
  const labelId = `${id}-label`
  const descriptionId = `${id}-description`

  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="flex min-w-0 flex-col">
        <span id={labelId} className="text-body font-medium text-ink-800">
          {label}
        </span>
        {description && (
          <span id={descriptionId} className="text-small text-ink-500">
            {description}
          </span>
        )}
      </div>
      <Switch
        {...switchProps}
        aria-labelledby={labelId}
        aria-describedby={description ? descriptionId : undefined}
      />
    </div>
  )
}
