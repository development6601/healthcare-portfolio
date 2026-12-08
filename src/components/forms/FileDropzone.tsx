import { AlertCircle, FileText, UploadCloud, X } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useEffect, useRef, useState, type DragEvent } from 'react'
import { AnimatedCheck } from '@/components/ui/AnimatedCheck'
import { Button } from '@/components/ui/Button'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { FieldGroup, type FieldProps } from './Field'

interface UploadItem {
  id: string
  file: File
  progress: number
  /** A validation message; the file is rejected and not counted as uploaded. */
  problem?: string
}

export interface FileDropzoneProps extends FieldProps {
  /** Accepted types: extensions (`.pdf`) or MIME patterns (`image/*`). */
  accept?: string[]
  maxSizeMb?: number
  multiple?: boolean
  /** Fires with every accepted file whenever files are added or removed. */
  onFilesChange?: (files: File[]) => void
  disabled?: boolean
}

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`

function matchesAccept(file: File, accept: string[]): boolean {
  if (accept.length === 0) return true
  return accept.some((rule) =>
    rule.startsWith('.')
      ? file.name.toLowerCase().endsWith(rule.toLowerCase())
      : rule.endsWith('/*')
        ? file.type.startsWith(rule.slice(0, -1))
        : file.type === rule,
  )
}

/**
 * Drag and drop or browse. Files validate for type and size, then show simulated upload progress, a
 * drawn check when complete, and a remove button. The dashed border marches while a file is dragged over.
 */
export function FileDropzone({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  accept = [],
  maxSizeMb = 10,
  multiple = true,
  onFilesChange,
  disabled,
}: FileDropzoneProps) {
  const { variants } = useMotionPrefs()
  const [items, setItems] = useState<UploadItem[]>([])
  const [dragging, setDragging] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const uploading = items.some((item) => !item.problem && item.progress < 100)

  useEffect(() => {
    if (!uploading) return
    const timer = setInterval(() => {
      setItems((current) =>
        current.map((item) =>
          item.problem || item.progress >= 100
            ? item
            : {
                ...item,
                progress: Math.min(100, item.progress + 10 + Math.round(Math.random() * 15)),
              },
        ),
      )
    }, 180)
    return () => clearInterval(timer)
  }, [uploading])

  const notify = (next: UploadItem[]) =>
    onFilesChange?.(next.filter((item) => !item.problem).map((item) => item.file))

  const addFiles = (list: FileList | File[]) => {
    const incoming = Array.from(list)
    const created = incoming.map<UploadItem>((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      progress: 0,
      problem: !matchesAccept(file, accept)
        ? `Unsupported type. Use ${accept.join(', ')}.`
        : file.size > maxSizeMb * 1024 * 1024
          ? `Larger than ${maxSizeMb} MB.`
          : undefined,
    }))
    const next = multiple ? [...items, ...created] : created.slice(0, 1)
    setItems(next)
    notify(next)
    const rejected = created.filter((item) => item.problem).length
    setAnnouncement(
      `${created.length - rejected} file${created.length - rejected === 1 ? '' : 's'} added${rejected ? `, ${rejected} rejected` : ''}`,
    )
  }

  const remove = (id: string) => {
    const next = items.filter((item) => item.id !== id)
    setItems(next)
    notify(next)
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    if (!disabled && event.dataTransfer.files.length > 0) addFiles(event.dataTransfer.files)
  }

  return (
    <FieldGroup
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      hideLabel={hideLabel}
      submitCount={submitCount}
      className={className}
    >
      {() => (
        <div className="flex flex-col gap-3">
          <div
            onDragOver={(event) => {
              event.preventDefault()
              if (!disabled) setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              'relative flex flex-col items-center gap-2 rounded-lg px-4 py-6 text-center transition-colors',
              dragging ? 'bg-primary-50' : 'bg-ink-25',
              disabled && 'opacity-50',
            )}
          >
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
              <rect
                x="1"
                y="1"
                rx="8"
                style={{ width: 'calc(100% - 2px)', height: 'calc(100% - 2px)' }}
                fill="none"
                strokeWidth="1.5"
                strokeDasharray="6 4"
                className={cn(dragging ? 'animate-march stroke-primary-700' : 'stroke-ink-300')}
              />
            </svg>
            <UploadCloud
              aria-hidden="true"
              className={cn('size-6', dragging ? 'text-primary-700' : 'text-ink-400')}
            />
            <p className="text-body text-ink-800">
              {dragging ? 'Drop to upload' : 'Drag files here, or'}
            </p>
            <Button
              variant="secondary"
              size="sm"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
            >
              Browse files
            </Button>
            <p className="text-small text-ink-500">
              {accept.length > 0 ? `${accept.join(', ')} · ` : ''}up to {maxSizeMb} MB each
            </p>
            <input
              ref={inputRef}
              type="file"
              className="sr-only"
              tabIndex={-1}
              aria-label={`${label} file chooser`}
              multiple={multiple}
              accept={accept.join(',')}
              disabled={disabled}
              onChange={(event) => {
                if (event.target.files) addFiles(event.target.files)
                event.target.value = ''
              }}
            />
          </div>
          <ul className="flex flex-col gap-2" aria-label="Selected files">
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const done = !item.problem && item.progress >= 100
                return (
                  <m.li
                    key={item.id}
                    variants={variants.fadeUp}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className={cn(
                      'flex items-center gap-3 rounded-md border bg-ink-0 p-3',
                      item.problem && 'border-primary-700',
                    )}
                  >
                    <FileText aria-hidden="true" className="size-5 shrink-0 text-ink-400" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body text-ink-800">{item.file.name}</p>
                      {item.problem ? (
                        <p className="flex items-center gap-1 text-small text-primary-800">
                          <AlertCircle
                            aria-hidden="true"
                            className="size-4 shrink-0"
                            strokeWidth={1.5}
                          />
                          {item.problem}
                        </p>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div
                            role="progressbar"
                            aria-label={`Upload progress for ${item.file.name}`}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={item.progress}
                            className="h-1 flex-1 overflow-hidden rounded-full bg-ink-100"
                          >
                            <div
                              className={cn(
                                'h-full origin-left rounded-full transition-transform duration-base',
                                done ? 'bg-success' : 'bg-primary-700',
                              )}
                              style={{ transform: `scaleX(${item.progress / 100})` }}
                            />
                          </div>
                          <span className="num text-caption text-ink-500">
                            {formatSize(item.file.size)}
                          </span>
                        </div>
                      )}
                    </div>
                    {done && <AnimatedCheck className="text-success" drawDuration={0.3} />}
                    <button
                      type="button"
                      aria-label={`Remove ${item.file.name}`}
                      onClick={() => remove(item.id)}
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-ink-500 hover:bg-ink-50"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  </m.li>
                )
              })}
            </AnimatePresence>
          </ul>
          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>
        </div>
      )}
    </FieldGroup>
  )
}
