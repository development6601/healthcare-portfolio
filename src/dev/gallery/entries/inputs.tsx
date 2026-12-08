import { Activity, Ambulance } from 'lucide-react'
import { useState } from 'react'
import {
  Checkbox,
  Combobox,
  EmailInput,
  Input,
  MultiSelect,
  RadioCards,
  RadioGroup,
  SearchInput,
  Select,
  Slider,
  Switch,
  TagInput,
  Textarea,
  type Option,
} from '@/components/forms'
import { Demo, DemoStack } from '../DemoBlocks'
import {
  searchDiagnoses,
  searchPatients,
  SPECIALTY_OPTIONS,
  VISIT_TYPE_OPTIONS,
} from '../sampleData'
import type { GalleryEntry } from '../types'

function InputExamples() {
  const [name, setName] = useState('Aaron Adams')
  const [weight, setWeight] = useState('82')
  const [email, setEmail] = useState('')
  return (
    <DemoStack>
      <Demo
        title="Text input"
        note="Label above, helper text below, required asterisk, clear button, and counter."
        className="w-full max-w-md flex-col"
      >
        <Input
          label="Patient name"
          required
          helperText="As it appears on the insurance card."
          value={name}
          maxLength={40}
          showCount
          onClear={() => setName('')}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          className="w-full"
        />
        <Input
          label="Weight"
          suffixText="kg"
          inputMode="decimal"
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
          className="w-full"
        />
        <Input
          label="Copay"
          prefixText="$"
          inputMode="decimal"
          defaultValue="45.00"
          className="w-full"
        />
        <EmailInput
          label="Email"
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function InputStates() {
  return (
    <DemoStack>
      <Demo title="Error (message slides in)" className="w-full max-w-md flex-col">
        <Input
          label="Date of birth"
          defaultValue="13/45/1974"
          error="Enter a valid date."
          className="w-full"
        />
      </Demo>
      <Demo title="Disabled" className="w-full max-w-md flex-col">
        <Input label="Hospital ID" defaultValue="HID-2026-004512" disabled className="w-full" />
      </Demo>
      <Demo title="Hidden label (named for screen readers)" className="w-full max-w-md flex-col">
        <Input label="Search notes" hideLabel placeholder="Search notes" className="w-full" />
      </Demo>
    </DemoStack>
  )
}

function TextareaExamples() {
  const [note, setNote] = useState(
    'Patient reports chest pain for two days.\nDenies shortness of breath.',
  )
  return (
    <DemoStack>
      <Demo
        title="Auto-grow textarea"
        note="Grows up to 12 rows, then scrolls."
        className="w-full max-w-lg flex-col"
      >
        <Textarea
          label="Clinical note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function TextareaStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="w-full max-w-lg flex-col">
        <Textarea
          label="Reason for visit"
          error="Add a short reason for the visit."
          className="w-full"
        />
      </Demo>
      <Demo title="Disabled" className="w-full max-w-lg flex-col">
        <Textarea
          label="Signed note"
          defaultValue="Locked after signing."
          disabled
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function SelectExamples() {
  const [visit, setVisit] = useState('follow-up')
  const [specialty, setSpecialty] = useState('')
  const [many, setMany] = useState<string[]>(['cardiology', 'family'])
  return (
    <DemoStack>
      <Demo
        title="Select (up to 8 options)"
        note="Stays a popover on every screen size."
        className="w-full max-w-sm flex-col"
      >
        <Select
          label="Visit type"
          options={VISIT_TYPE_OPTIONS}
          value={visit}
          onValueChange={setVisit}
          className="w-full"
        />
      </Demo>
      <Demo
        title="Searchable select (more than 8 options)"
        note="Adds a search box; phones open a bottom sheet."
        className="w-full max-w-sm flex-col"
      >
        <Select
          label="Specialty"
          required
          options={SPECIALTY_OPTIONS}
          value={specialty}
          onValueChange={setSpecialty}
          className="w-full"
        />
      </Demo>
      <Demo
        title="MultiSelect"
        note="Chips inside the field plus Select all."
        className="w-full max-w-md flex-col"
      >
        <MultiSelect
          label="Departments"
          options={SPECIALTY_OPTIONS}
          value={many}
          onValueChange={setMany}
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function SelectStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="w-full max-w-sm flex-col">
        <Select
          label="Visit type"
          options={VISIT_TYPE_OPTIONS}
          value=""
          onValueChange={() => undefined}
          error="Choose a visit type."
          className="w-full"
        />
      </Demo>
      <Demo title="Disabled" className="w-full max-w-sm flex-col">
        <Select
          label="Visit type"
          options={VISIT_TYPE_OPTIONS}
          value="new"
          onValueChange={() => undefined}
          disabled
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function ComboboxExamples() {
  const [patient, setPatient] = useState<Option | null>(null)
  const [diagnosis, setDiagnosis] = useState<Option | null>(null)
  return (
    <DemoStack>
      <Demo
        title="Async patient search"
        note='Top 8 results with the match highlighted. Try "ad", "118", or "error". Arrow keys and Enter work.'
        className="w-full max-w-md flex-col"
      >
        <Combobox
          label="Patient"
          required
          value={patient}
          onChange={setPatient}
          loadOptions={searchPatients}
          placeholder="Name, HID/MRN, or DOB"
          footerAction={{
            label: (query) => (query ? `Register new patient "${query}"` : 'Register new patient'),
            onSelect: () => undefined,
          }}
          className="w-full"
        />
      </Demo>
      <Demo title="Code + description" note="ICD-10 lookup." className="w-full max-w-md flex-col">
        <Combobox
          label="Diagnosis (ICD-10)"
          value={diagnosis}
          onChange={setDiagnosis}
          loadOptions={searchDiagnoses}
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function ComboboxStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="w-full max-w-md flex-col">
        <Combobox
          label="Patient"
          value={null}
          onChange={() => undefined}
          loadOptions={searchPatients}
          error="Select a patient."
          className="w-full"
        />
      </Demo>
      <Demo title="Disabled" className="w-full max-w-md flex-col">
        <Combobox
          label="Patient"
          value={null}
          onChange={() => undefined}
          loadOptions={searchPatients}
          disabled
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function ChoiceExamples() {
  const [agree, setAgree] = useState<boolean | 'indeterminate'>(true)
  const [contact, setContact] = useState('email')
  const [admission, setAdmission] = useState('elective')
  const [wifi, setWifi] = useState(false)
  return (
    <DemoStack>
      <Demo
        title="Checkbox"
        note="The check draws in 80ms. Indeterminate is for Select all."
        className="flex-col"
      >
        <Checkbox
          label="I consent to treatment"
          description="Required before registration is complete."
          checked={agree}
          onCheckedChange={setAgree}
        />
        <Checkbox label="Select all" checked="indeterminate" onCheckedChange={() => undefined} />
      </Demo>
      <Demo title="Radio group" note="Arrow keys move and select." className="flex-col">
        <RadioGroup
          label="Preferred contact"
          value={contact}
          onValueChange={setContact}
          options={[
            { value: 'email', label: 'Email' },
            { value: 'sms', label: 'Text message', description: 'Standard rates may apply.' },
            { value: 'phone', label: 'Phone call' },
          ]}
        />
      </Demo>
      <Demo title="Radio cards" className="w-full max-w-lg flex-col">
        <RadioCards
          label="Admission type"
          required
          value={admission}
          onValueChange={setAdmission}
          className="w-full"
          options={[
            {
              value: 'elective',
              label: 'Elective',
              description: 'Planned admission',
              icon: Activity,
            },
            {
              value: 'emergency',
              label: 'Emergency',
              description: 'Through the ER',
              icon: Ambulance,
            },
          ]}
        />
      </Demo>
      <Demo title="Switch" note="The thumb slides with a snappy spring.">
        <Switch aria-label="Wi-Fi" checked={wifi} onCheckedChange={setWifi} />
      </Demo>
    </DemoStack>
  )
}

function ChoiceStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="flex-col">
        <Checkbox
          label="I accept the financial policy"
          error="You must accept the policy to continue."
        />
      </Demo>
      <Demo title="Disabled" className="flex-col">
        <Checkbox label="Notify me by text" disabled />
        <Checkbox label="Locked option" disabled checked />
        <Switch aria-label="Locked switch" disabled checked />
      </Demo>
      <Demo title="Radio group error" className="flex-col">
        <RadioGroup
          label="Sex at birth"
          error="Choose one."
          options={[
            { value: 'f', label: 'Female' },
            { value: 'm', label: 'Male' },
          ]}
        />
      </Demo>
    </DemoStack>
  )
}

function SearchExamples() {
  const [last, setLast] = useState('')
  return (
    <DemoStack>
      <Demo
        title="SearchInput"
        note="Debounced 300ms. Press / anywhere on the page to focus it. Enter searches immediately."
        className="w-full max-w-md flex-col"
      >
        <SearchInput
          placeholder="Search patients"
          shortcut="/"
          onSearch={setLast}
          className="w-full"
        />
        <p aria-live="polite" className="text-small text-ink-600">
          Last search: {last ? `"${last}"` : 'none yet'}
        </p>
      </Demo>
    </DemoStack>
  )
}

function TagExamples() {
  const [tags, setTags] = useState(['Penicillin', 'Latex'])
  const [score, setScore] = useState(4)
  return (
    <DemoStack>
      <Demo
        title="TagInput"
        note="Enter or comma adds. Backspace removes the last tag. Pasting a comma list adds several."
        className="w-full max-w-md flex-col"
      >
        <TagInput label="Allergies" value={tags} onChange={setTags} className="w-full" />
      </Demo>
      <Demo title="Slider" className="w-full max-w-sm flex-col">
        <Slider
          label="Pain score"
          unit="/10"
          value={score}
          onValueChange={setScore}
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

function TagStates() {
  return (
    <DemoStack>
      <Demo title="Error" className="w-full max-w-md flex-col">
        <TagInput
          label="Allergies"
          value={[]}
          onChange={() => undefined}
          error="Add at least one allergy, or choose NKDA."
          className="w-full"
        />
      </Demo>
      <Demo title="Disabled" className="w-full max-w-md flex-col">
        <TagInput
          label="Allergies"
          value={['Latex']}
          onChange={() => undefined}
          disabled
          className="w-full"
        />
      </Demo>
    </DemoStack>
  )
}

export const inputEntries: GalleryEntry[] = [
  {
    id: 'input',
    name: 'Input / EmailInput',
    group: 'Inputs and forms',
    description: 'Single-line text with prefix, suffix, clear button, and character counter.',
    Examples: InputExamples,
    States: InputStates,
    a11y: [
      'Label, helper text, and error are wired with aria-describedby; invalid fields set aria-invalid.',
    ],
  },
  {
    id: 'textarea',
    name: 'Textarea',
    group: 'Inputs and forms',
    description: 'Multi-line notes that grow to 12 rows.',
    Examples: TextareaExamples,
    States: TextareaStates,
  },
  {
    id: 'select',
    name: 'Select / MultiSelect',
    group: 'Inputs and forms',
    description: 'Single and multiple choice; search and a bottom sheet for long lists on phones.',
    Examples: SelectExamples,
    States: SelectStates,
    a11y: [
      'Combobox pattern: arrow keys, Home/End, Enter, and Esc; the active option uses aria-activedescendant.',
    ],
  },
  {
    id: 'combobox',
    name: 'Combobox',
    group: 'Inputs and forms',
    description: 'Async search for patients, providers, drugs, and codes.',
    Examples: ComboboxExamples,
    States: ComboboxStates,
    a11y: ['Results are announced in a live region ("n results found").'],
  },
  {
    id: 'choice',
    name: 'Checkbox / Radio / RadioCards / Switch',
    group: 'Inputs and forms',
    description: 'Boolean and single-choice controls, including radio cards.',
    Examples: ChoiceExamples,
    States: ChoiceStates,
  },
  {
    id: 'search-input',
    name: 'SearchInput',
    group: 'Inputs and forms',
    description: 'Debounced search with a clear button and the / shortcut.',
    Examples: SearchExamples,
  },
  {
    id: 'tag-input',
    name: 'TagInput / Slider',
    group: 'Inputs and forms',
    description: 'Free-form tags and a single-value slider.',
    Examples: TagExamples,
    States: TagStates,
  },
]
