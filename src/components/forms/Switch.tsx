import * as RadixSwitch from '@radix-ui/react-switch'
import { m } from 'motion/react'
import { forwardRef, useState, type ComponentPropsWithoutRef } from 'react'
import { spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

export type SwitchProps = Omit<ComponentPropsWithoutRef<typeof RadixSwitch.Root>, 'children'>

/**
 * Boolean switch. The thumb slides with `spring.snappy` (instant with reduced motion). Give it a
 * visible label through `Toggle`, or an `aria-label`.
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  { className, checked, defaultChecked, onCheckedChange, ...rest },
  ref,
) {
  const { reduce } = useMotionPrefs()
  const [inner, setInner] = useState(defaultChecked ?? false)
  const isChecked = checked ?? inner

  return (
    <RadixSwitch.Root
      ref={ref}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={(next) => {
        setInner(next)
        onCheckedChange?.(next)
      }}
      className={cn(
        'inline-flex h-5 w-[36px] shrink-0 items-center rounded-full border border-transparent bg-ink-300 p-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary-700',
        className,
      )}
      {...rest}
    >
      <RadixSwitch.Thumb asChild>
        <m.span
          className="block size-4 rounded-full bg-ink-0 shadow-xs"
          initial={false}
          animate={{ x: isChecked ? 16 : 0 }}
          transition={reduce ? { duration: 0 } : spring.snappy}
        />
      </RadixSwitch.Thumb>
    </RadixSwitch.Root>
  )
})
