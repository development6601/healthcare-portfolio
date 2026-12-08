import type { ReactNode } from 'react'
import { CopyButton } from '@/components/ui/CopyButton'
import { cn } from '@/utils/cn'

export type CodeLanguage = 'json' | 'hl7' | 'text'

const JSON_TOKEN =
  /("(?:\\.|[^"\\])*"(?=\s*:))|("(?:\\.|[^"\\])*")|(-?\b\d+(?:\.\d+)?\b)|\b(true|false|null)\b/g

function highlightJson(line: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let cursor = 0
  for (const match of line.matchAll(JSON_TOKEN)) {
    const index = match.index ?? 0
    if (index > cursor) nodes.push(line.slice(cursor, index))
    const [text, key, string, number] = match
    const className = key
      ? 'text-primary-800'
      : string
        ? 'text-success'
        : number
          ? 'text-info'
          : 'text-warning'
    nodes.push(
      <span key={index} className={className}>
        {text}
      </span>,
    )
    cursor = index + text.length
  }
  if (cursor < line.length) nodes.push(line.slice(cursor))
  return nodes
}

function highlightHl7(line: string): ReactNode[] {
  const [segment = '', ...fields] = line.split('|')
  return [
    <span key="segment" className="font-bold text-primary-800">
      {segment}
    </span>,
    ...fields.flatMap((field, index) => [
      <span key={`bar-${index}`} className="text-ink-400">
        |
      </span>,
      field,
    ]),
  ]
}

interface CodeBlockProps {
  code: string
  language?: CodeLanguage
  /** Names the snippet for the copy button and screen readers, for example "ADT A01 message". */
  label: string
  className?: string
}

/** Monospace snippet with light syntax coloring (JSON keys, strings, HL7 segments) and a copy button. */
export function CodeBlock({ code, language = 'text', label, className }: CodeBlockProps) {
  const lines = code.split('\n')
  return (
    <figure className={cn('relative rounded-lg border bg-ink-50', className)}>
      <figcaption className="sr-only">{label}</figcaption>
      <div className="absolute right-1 top-1">
        <CopyButton value={code} label={label} />
      </div>
      <pre
        tabIndex={0}
        className="overflow-x-auto rounded-lg p-4 pr-12 font-mono text-mono text-ink-800 focus-visible:shadow-focus focus-visible:outline-none"
      >
        <code>
          {lines.map((line, index) => (
            <span key={`${index}:${line}`} className="block">
              {language === 'json'
                ? highlightJson(line)
                : language === 'hl7'
                  ? highlightHl7(line)
                  : line}
              {line === '' && ' '}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}
