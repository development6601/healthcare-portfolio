import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export type PrintVariant = 'summary' | 'invoice' | 'wristband' | 'label'

export interface FacilityPrintInfo {
  name: string
  address: string
  phone?: string
  logoText?: string
}

interface PrintLayoutProps {
  facility: FacilityPrintInfo
  title: string
  /** Shown under the title, for example a patient name or invoice number. */
  subtitle?: string
  variant?: PrintVariant
  children: ReactNode
  className?: string
  /** Extra class on the printable page surface. */
  pageClassName?: string
}

const VARIANT_PAGE: Record<PrintVariant, string> = {
  summary: 'min-h-[11in] w-full max-w-[8.5in] p-8',
  invoice: 'min-h-[11in] w-full max-w-[8.5in] p-8',
  wristband: 'w-full max-w-[8.5in] px-4 py-2',
  label: 'w-[4in] max-w-full p-3',
}

/**
 * Printable document chrome: facility header, title, body, and a page-number footer.
 * Pair with `.no-print` on app chrome; print styles hide everything outside `.print-root`.
 */
export function PrintLayout({
  facility,
  title,
  subtitle,
  variant = 'summary',
  children,
  className,
  pageClassName,
}: PrintLayoutProps) {
  return (
    <article
      className={cn(
        'print-root shadow-sm mx-auto bg-ink-0 text-ink-900',
        VARIANT_PAGE[variant],
        pageClassName,
        className,
      )}
    >
      <header
        className={cn(
          'print-header flex items-start justify-between gap-4 border-b pb-3',
          variant === 'wristband' && 'border-0 pb-1',
          variant === 'label' && 'border-0 pb-1',
        )}
      >
        <div>
          <p className="text-body font-semibold text-primary-800">
            {facility.logoText ?? facility.name}
          </p>
          {variant !== 'label' && variant !== 'wristband' && (
            <>
              <p className="text-small text-ink-600">{facility.address}</p>
              {facility.phone && <p className="text-small text-ink-600">{facility.phone}</p>}
            </>
          )}
        </div>
        {variant !== 'wristband' && variant !== 'label' && (
          <p className="text-caption uppercase tracking-wide text-ink-500">CareSuite</p>
        )}
      </header>

      <div className={cn('py-4', variant === 'wristband' && 'py-1', variant === 'label' && 'py-1')}>
        <h1
          className={cn(
            'font-semibold text-ink-900',
            variant === 'wristband' || variant === 'label' ? 'text-body' : 'text-h2',
          )}
        >
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-small text-ink-600">{subtitle}</p>}
        <div className="mt-4">{children}</div>
      </div>

      {variant !== 'wristband' && variant !== 'label' && (
        <footer className="print-footer mt-8 flex items-center justify-between border-t pt-3 text-caption text-ink-500">
          <span>{facility.name}</span>
          <span className="print-page-number">Page </span>
        </footer>
      )}
    </article>
  )
}
