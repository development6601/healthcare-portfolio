import { forwardRef, type InputHTMLAttributes } from 'react'
import { Input, type InputProps } from './Input'
import { applyMask, unmask } from './mask'

export interface MaskedInputProps extends Omit<InputProps, 'value' | 'onChange' | 'type'> {
  /** The formatted value, for example `123-45-6789`. */
  value: string
  /** Receives the formatted text and the raw characters. */
  onValueChange: (formatted: string, raw: string) => void
  /** `#` digit, `A` letter, `*` letter or digit; anything else is a literal. */
  mask: string
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode']
}

/** Text field that formats as you type according to `mask`. */
export const MaskedInput = forwardRef<HTMLInputElement, MaskedInputProps>(function MaskedInput(
  { value, onValueChange, mask, inputMode = 'text', maxLength, placeholder, ...rest },
  ref,
) {
  return (
    <Input
      ref={ref}
      type="text"
      value={value}
      inputMode={inputMode}
      autoComplete="off"
      maxLength={maxLength ?? mask.length}
      placeholder={placeholder ?? mask.replace(/#/g, '0').replace(/[A*]/g, 'X')}
      onChange={(event) => {
        const raw = unmask(event.target.value, mask)
        onValueChange(applyMask(raw, mask), raw)
      }}
      {...rest}
    />
  )
})

type PresetProps = Omit<MaskedInputProps, 'mask' | 'inputMode'>

/** Social Security number: `123-45-6789`. Autofill is off for privacy. */
export const SSNInput = forwardRef<HTMLInputElement, PresetProps>(function SSNInput(props, ref) {
  return <MaskedInput ref={ref} mask="###-##-####" inputMode="numeric" {...props} />
})

/** Practice medical record number: `MRN-118204`. The `MRN-` prefix is added for you. */
export const MrnInput = forwardRef<HTMLInputElement, PresetProps>(function MrnInput(props, ref) {
  return <MaskedInput ref={ref} mask="MRN-######" inputMode="numeric" {...props} />
})

/** US phone: `(555) 010-2398`. Opens the telephone keypad and offers autofill. */
export const PhoneInput = forwardRef<HTMLInputElement, PresetProps>(
  function PhoneInput(props, ref) {
    return (
      <MaskedInput
        ref={ref}
        mask="(###) ###-####"
        inputMode="tel"
        autoComplete="tel-national"
        {...props}
      />
    )
  },
)
