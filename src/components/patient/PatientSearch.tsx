import { Combobox } from '@/components/forms/Combobox'
import type { FieldProps } from '@/components/forms/Field'
import type { Option } from '@/components/forms/options'
import { calculateAge, formatAgeSex, formatDate, maskPhi } from '@/utils/format'
import { PatientAvatar } from './PatientAvatar'
import type { PatientRecord } from './types'

interface PatientSearchProps extends FieldProps {
  patients: PatientRecord[]
  value: string | null
  onChange: (patientId: string | null) => void
  /** Opens HMS registration with the typed name prefilled. */
  onRegister?: (typedName: string) => void
  placeholder?: string
  disabled?: boolean
  loadOptions?: (query: string) => Promise<Option[]>
}

function patientToOption(patient: PatientRecord): Option {
  const age = calculateAge(patient.dateOfBirth)
  const id = patient.hospitalId ?? patient.mrn ?? patient.id
  return {
    value: patient.id,
    label: patient.masked ? 'Masked patient' : patient.name,
    code: patient.masked ? maskPhi(id) : id,
    description: patient.masked
      ? 'PHI masked'
      : `${formatAgeSex(age, patient.sex)} · DOB ${formatDate(patient.dateOfBirth)}`,
  }
}

function matchesPatient(patient: PatientRecord, query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  const haystack = [
    patient.name,
    patient.hospitalId,
    patient.mrn,
    patient.phone,
    patient.dateOfBirth,
    formatDate(patient.dateOfBirth),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(needle)
}

/**
 * Patient combobox: search by name, HID/MRN, DOB, or phone. Each row shows avatar, name, age/sex,
 * DOB, and ID. The last row is "+ Register new patient" when `onRegister` is set.
 */
export function PatientSearch({
  patients,
  value,
  onChange,
  onRegister,
  placeholder = 'Search by name, HID, MRN, DOB, or phone…',
  disabled,
  loadOptions,
  ...field
}: PatientSearchProps) {
  const selected = patients.find((patient) => patient.id === value) ?? null
  const options = patients.map(patientToOption)

  return (
    <Combobox
      {...field}
      value={selected ? patientToOption(selected) : null}
      onChange={(option) => onChange(option?.value ?? null)}
      options={loadOptions ? undefined : options}
      loadOptions={
        loadOptions ??
        (async (query) =>
          patients.filter((patient) => matchesPatient(patient, query)).map(patientToOption))
      }
      placeholder={placeholder}
      disabled={disabled}
      emptyMessage="No patients match"
      footerAction={
        onRegister
          ? {
              label: (query) =>
                query.trim() ? `+ Register “${query.trim()}”` : '+ Register new patient',
              onSelect: onRegister,
            }
          : undefined
      }
      renderOption={(option) => {
        const patient = patients.find((item) => item.id === option.value)
        if (!patient) return option.label
        return (
          <span className="flex w-full items-center gap-3">
            <PatientAvatar name={patient.name} size="sm" masked={patient.masked} decorative />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-ink-900">{option.label}</span>
              <span className="block truncate text-small text-ink-500">
                {option.description}
                {option.code ? ` · ${option.code}` : ''}
              </span>
            </span>
          </span>
        )
      }}
    />
  )
}
