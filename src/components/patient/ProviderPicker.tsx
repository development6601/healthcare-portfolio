import { Lock } from 'lucide-react'
import { Combobox } from '@/components/forms/Combobox'
import type { FieldProps } from '@/components/forms/Field'
import type { Option } from '@/components/forms/options'
import { InlineAlert } from '@/components/ui/InlineAlert'
import { cn } from '@/utils/cn'
import { ProviderCell } from './ProviderCell'
import { isProviderSchedulable, providerLockReason, type ProviderRecord } from './types'

interface ProviderPickerProps extends FieldProps {
  providers: ProviderRecord[]
  value: string | null
  onChange: (providerId: string | null) => void
  placeholder?: string
  disabled?: boolean
}

function toOption(provider: ProviderRecord): Option {
  const lock = providerLockReason(provider.credentialingStatus)
  return {
    value: provider.id,
    label: `${provider.name}, ${provider.credentials}`,
    description: `${provider.specialty} · ${provider.credentialingStatus}`,
    code: provider.npi,
    disabled: !isProviderSchedulable(provider.credentialingStatus),
    // description already carries status; lock reason is shown in the row
    ...(lock ? {} : {}),
  }
}

/**
 * Searchable provider picker with the credentialing lock rule: In Process, Expired, and Suspended
 * cannot be selected; Expiring can, with a warning under the field.
 */
export function ProviderPicker({
  providers,
  value,
  onChange,
  placeholder = 'Search providers…',
  disabled,
  ...field
}: ProviderPickerProps) {
  const selected = providers.find((provider) => provider.id === value) ?? null
  const options = providers.map(toOption)
  const warning =
    selected?.credentialingStatus === 'Expiring'
      ? `${selected.name}'s credentials are expiring soon. You can still schedule, but renew them before they lapse.`
      : null

  return (
    <div className="flex flex-col gap-2">
      <Combobox
        {...field}
        value={selected ? toOption(selected) : null}
        onChange={(option) => onChange(option?.value ?? null)}
        options={options}
        placeholder={placeholder}
        disabled={disabled}
        emptyMessage="No providers match"
        renderOption={(option) => {
          const provider = providers.find((item) => item.id === option.value)
          if (!provider) return option.label
          const locked = !isProviderSchedulable(provider.credentialingStatus)
          return (
            <span className={cn('flex w-full items-center gap-2', locked && 'opacity-60')}>
              <span className="min-w-0 flex-1">
                <ProviderCell provider={provider} compact />
              </span>
              {locked && (
                <Lock
                  aria-hidden="true"
                  className="size-4 shrink-0 text-ink-500"
                  strokeWidth={1.5}
                />
              )}
            </span>
          )
        }}
      />
      {warning && (
        <InlineAlert tone="warning" title="Credentials expiring">
          {warning}
        </InlineAlert>
      )}
    </div>
  )
}
