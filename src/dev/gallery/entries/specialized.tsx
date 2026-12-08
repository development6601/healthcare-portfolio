import { useState } from 'react'
import {
  CurrencyInput,
  DatePicker,
  DateRangePicker,
  FileDropzone,
  MrnInput,
  NumberInput,
  OTPInput,
  PhoneInput,
  SignaturePad,
  SSNInput,
  TimePicker,
  type DateRangeValue,
} from '@/components/forms'
import { Button } from '@/components/ui'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

function DateExamples() {
  const [dob, setDob] = useState<Date | null>(null)
  const [range, setRange] = useState<DateRangeValue>({ from: null, to: null })
  const [time, setTime] = useState('09:15')
  return (
    <DemoStack>
      <Demo
        title="DatePicker"
        note="Month and year pickers make a date of birth quick. Phones open a bottom sheet."
        className="w-full max-w-sm flex-col"
      >
        <DatePicker
          label="Date of birth"
          required
          value={dob}
          onChange={setDob}
          maxDate={new Date()}
          clearable
          className="w-full"
        />
      </Demo>
      <Demo
        title="DateRangePicker"
        note="Presets plus two months on desktop; chips, one month, and Apply on phones."
        className="w-full max-w-md flex-col"
      >
        <DateRangePicker
          label="Reporting period"
          value={range}
          onChange={setRange}
          className="w-full"
        />
      </Demo>
      <Demo
        title="TimePicker"
        note="15-minute steps. Type in the search box, for example 9:3."
        className="w-full max-w-xs flex-col"
      >
        <TimePicker
          label="Appointment time"
          startHour={7}
          endHour={19}
          value={time}
          onValueChange={setTime}
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function DateStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="w-full max-w-sm flex-col">
        <DatePicker
          label="Admission date"
          value={null}
          onChange={() => undefined}
          error="Choose an admission date."
          className="w-full"
        />
      </Demo>
      <Demo title="Disabled" className="w-full max-w-sm flex-col">
        <DatePicker
          label="Admission date"
          value={new Date()}
          onChange={() => undefined}
          disabled
          className="w-full"
        />
        <TimePicker
          label="Time"
          value=""
          onValueChange={() => undefined}
          disabled
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function NumericExamples() {
  const [pulse, setPulse] = useState<number | null>(72)
  const [dose, setDose] = useState<number | null>(500)
  const [amount, setAmount] = useState<number | null>(1240)
  return (
    <DemoStack>
      <Demo
        title="NumberInput"
        note="Arrow Up/Down and the steppers change the value; it clamps to min and max on blur."
        className="w-full max-w-xs flex-col"
      >
        <NumberInput
          label="Heart rate"
          unit="bpm"
          min={20}
          max={250}
          value={pulse}
          onChange={setPulse}
          className="w-full"
        />
        <NumberInput
          label="Dose"
          unit="mg"
          step={250}
          min={0}
          value={dose}
          onChange={setDose}
          className="w-full"
        />
      </Demo>
      <Demo
        title="CurrencyInput"
        note="Formats to $1,240.00 when you leave the field."
        className="w-full max-w-xs flex-col"
      >
        <CurrencyInput
          label="Payment amount"
          value={amount}
          onChange={setAmount}
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function NumericStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="w-full max-w-xs flex-col">
        <NumberInput
          label="Heart rate"
          unit="bpm"
          value={400}
          onChange={() => undefined}
          error="Enter a rate between 20 and 250."
          className="w-full"
        />
      </Demo>
      <Demo title="Disabled" className="w-full max-w-xs flex-col">
        <CurrencyInput
          label="Balance"
          value={45}
          onChange={() => undefined}
          disabled
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function MaskedExamples() {
  const [phone, setPhone] = useState('')
  const [ssn, setSsn] = useState('')
  const [mrn, setMrn] = useState('')
  return (
    <DemoStack>
      <Demo
        title="Masked formats"
        note="Numeric keyboards open on phones; the MRN- prefix is added for you."
        className="w-full max-w-sm flex-col"
      >
        <PhoneInput
          label="Mobile phone"
          value={phone}
          onValueChange={setPhone}
          className="w-full"
        />
        <SSNInput
          label="Social Security number"
          value={ssn}
          onValueChange={setSsn}
          className="w-full"
        />
        <MrnInput
          label="Medical record number"
          value={mrn}
          onValueChange={setMrn}
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function MaskedStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="w-full max-w-sm flex-col">
        <PhoneInput
          label="Mobile phone"
          value="(555) 01"
          onValueChange={() => undefined}
          error="Enter a 10-digit phone number."
          className="w-full"
        />
      </Demo>
      <Demo title="Disabled" className="w-full max-w-sm flex-col">
        <SSNInput
          label="Social Security number"
          value="123-45-6789"
          onValueChange={() => undefined}
          disabled
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

const CODE = '482913'
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function OtpDemo({ replayKey = 0 }: { replayKey?: number }) {
  const [value, setValue] = useState('')
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle')

  const verify = async (entered: string) => {
    await wait(350)
    if (entered === CODE) {
      setStatus('success')
    } else {
      setStatus('error')
      await wait(900)
      setStatus('idle')
      setValue('')
    }
  }

  return (
    <div key={replayKey} className="flex flex-col gap-3">
      <OTPInput
        label="Verification code"
        helperText={`Demo code: ${CODE}. Any other code shakes the boxes. Pasting works.`}
        value={value}
        onChange={setValue}
        onComplete={(entered) => void verify(entered)}
        status={status}
      />
      <Button
        variant="secondary"
        size="sm"
        className="w-fit"
        onClick={() => {
          setValue('')
          setStatus('idle')
        }}
      >
        Reset
      </Button>
    </div>
  )
}

function OtpExamples() {
  return (
    <DemoStack>
      <OtpDemo />
    </DemoStack>
  )
}

function OtpMotion({ replayKey }: { replayKey: number }) {
  return (
    <DemoStack>
      <OtpDemo replayKey={replayKey} />
    </DemoStack>
  )
}

function OtpStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="flex-col">
        <OTPInput
          label="Verification code"
          value="123"
          onChange={() => undefined}
          status="error"
          error="That code is not valid."
        />
      </Demo>
      <Demo title="Success" className="flex-col">
        <OTPInput
          label="Verification code"
          value={CODE}
          onChange={() => undefined}
          status="success"
        />
      </Demo>
      <Demo title="Disabled" className="flex-col">
        <OTPInput label="Verification code" value="" onChange={() => undefined} disabled />
      </Demo>
    </DemoStack>
  )
}

function UploadExamples() {
  return (
    <DemoStack>
      <Demo
        title="FileDropzone"
        note="Drag files over to see the border march. Files over 5 MB or of other types are rejected with a message."
        className="w-full max-w-xl flex-col"
      >
        <FileDropzone
          label="Insurance card and ID"
          accept={['.pdf', 'image/*']}
          maxSizeMb={5}
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function UploadStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="w-full max-w-xl flex-col">
        <FileDropzone
          label="Consent form"
          accept={['.pdf']}
          error="Upload the signed consent form."
          className="w-full"
        />
      </Demo>
      <Demo title="Disabled" className="w-full max-w-xl flex-col">
        <FileDropzone label="Consent form" accept={['.pdf']} disabled className="w-full" />
      </Demo>
    </DemoStack>
  )
}

function SignatureExamples() {
  const [data, setData] = useState<string | null>(null)
  return (
    <DemoStack>
      <Demo title="SignaturePad" className="w-full flex-col">
        <SignaturePad
          label="Patient signature"
          required
          helperText="By signing, you acknowledge the discharge instructions."
          onChange={setData}
        />
        <p aria-live="polite" className="text-small text-ink-600">
          {data ? 'Signature captured.' : 'No signature yet.'}
        </p>
      </Demo>
    </DemoStack>
  )
}

function SignatureStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="w-full flex-col">
        <SignaturePad
          label="Patient signature"
          error="A signature is required."
          onChange={() => undefined}
        />
      </Demo>
    </DemoStack>
  )
}

export const specializedEntries: GalleryEntry[] = [
  {
    id: 'date-pickers',
    name: 'DatePicker / DateRangePicker / TimePicker',
    group: 'Inputs and forms',
    description: 'Dates, ranges with presets, and times in 15-minute steps.',
    Examples: DateExamples,
    States: DateStates,
    a11y: ['The calendar is a grid with arrow-key, Page Up/Down, and Home/End navigation.'],
  },
  {
    id: 'number-inputs',
    name: 'NumberInput / CurrencyInput',
    group: 'Inputs and forms',
    description: 'Numeric entry with steppers, units, and currency formatting.',
    Examples: NumericExamples,
    States: NumericStates,
  },
  {
    id: 'masked-inputs',
    name: 'PhoneInput / MaskedInput (SSN, MRN)',
    group: 'Inputs and forms',
    description: 'Formats as you type with the right mobile keyboard.',
    Examples: MaskedExamples,
    States: MaskedStates,
  },
  {
    id: 'otp-input',
    name: 'OTPInput',
    group: 'Inputs and forms',
    description: 'Six-box one-time code entry with pop, shake, and success animations.',
    Examples: OtpExamples,
    States: OtpStates,
    Motion: OtpMotion,
  },
  {
    id: 'file-dropzone',
    name: 'FileDropzone',
    group: 'Inputs and forms',
    description: 'Drag and drop uploads with type and size checks and simulated progress.',
    Examples: UploadExamples,
    States: UploadStates,
  },
  {
    id: 'signature-pad',
    name: 'SignaturePad',
    group: 'Inputs and forms',
    description: 'Smoothed canvas signature with a fading Clear.',
    Examples: SignatureExamples,
    States: SignatureStates,
  },
]
