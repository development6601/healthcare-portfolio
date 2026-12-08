import { useMemo } from 'react'
import type { FieldProps } from './Field'
import type { Option } from './options'
import { Select } from './Select'

export interface TimePickerProps extends FieldProps {
  /** 24-hour "HH:mm", or an empty string for no selection. */
  value: string
  onValueChange: (value: string) => void
  /** Minutes between choices. Defaults to 15. */
  stepMinutes?: number
  /** First and last selectable hour (0–24). */
  startHour?: number
  endHour?: number
  disabled?: boolean
  placeholder?: string
}

function to12Hour(hours: number, minutes: number): string {
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const hour = hours % 12 === 0 ? 12 : hours % 12
  return `${hour}:${String(minutes).padStart(2, '0')} ${suffix}`
}

/** Time of day in 15-minute steps by default. Typing in the search box jumps to a time, for example "9:3". */
export function TimePicker({
  stepMinutes = 15,
  startHour = 0,
  endHour = 24,
  placeholder = 'Select time',
  ...selectProps
}: TimePickerProps) {
  const options = useMemo<Option[]>(() => {
    const list: Option[] = []
    for (let minutes = startHour * 60; minutes < endHour * 60; minutes += stepMinutes) {
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      list.push({
        value: `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`,
        label: to12Hour(hours, mins),
      })
    }
    return list
  }, [stepMinutes, startHour, endHour])

  return <Select options={options} placeholder={placeholder} {...selectProps} />
}
