import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/utils/cn'
import { IconButton } from './IconButton'

interface CopyButtonProps {
  value: string
  /** Names what is copied, for example "member ID". */
  label: string
  className?: string
}

/** Copies a value to the clipboard; the icon becomes a check for 2 seconds. */
export function CopyButton({ value, label, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      return
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <span className={cn('inline-flex', className)}>
      <IconButton
        icon={copied ? Check : Copy}
        label={`Copy ${label}`}
        size="sm"
        onClick={() => void copy()}
        className={cn(copied && 'text-success hover:text-success')}
      />
      <span role="status" className="sr-only">
        {copied ? `Copied ${label}` : ''}
      </span>
    </span>
  )
}
