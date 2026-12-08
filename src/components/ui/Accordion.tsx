import * as RadixAccordion from '@radix-ui/react-accordion'
import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface AccordionItem {
  value: string
  title: ReactNode
  content: ReactNode
}

type AccordionProps = {
  items: AccordionItem[]
  className?: string
} & ({ type?: 'single'; defaultValue?: string } | { type: 'multiple'; defaultValue?: string[] })

/** Expandable sections. Height animates in 200ms and the chevron rotates; arrow keys move between headers. */
export function Accordion(props: AccordionProps) {
  const { items, className } = props
  const children = items.map((item) => (
    <RadixAccordion.Item key={item.value} value={item.value} className="border-b last:border-b-0">
      <RadixAccordion.Header className="m-0">
        <RadixAccordion.Trigger className="group flex w-full items-center justify-between gap-3 py-3 text-left text-body font-medium text-ink-900 hover:text-primary-800 coarse:min-h-touch">
          {item.title}
          <ChevronDown
            aria-hidden="true"
            className="size-4 shrink-0 text-ink-500 transition-transform duration-base group-data-[state=open]:rotate-180"
          />
        </RadixAccordion.Trigger>
      </RadixAccordion.Header>
      <RadixAccordion.Content className="accordion-content overflow-hidden">
        <div className="pb-4 text-body text-ink-800">{item.content}</div>
      </RadixAccordion.Content>
    </RadixAccordion.Item>
  ))

  const rootClass = cn('w-full', className)
  if (props.type === 'multiple') {
    return (
      <RadixAccordion.Root type="multiple" defaultValue={props.defaultValue} className={rootClass}>
        {children}
      </RadixAccordion.Root>
    )
  }
  return (
    <RadixAccordion.Root
      type="single"
      collapsible
      defaultValue={props.defaultValue}
      className={rootClass}
    >
      {children}
    </RadixAccordion.Root>
  )
}
