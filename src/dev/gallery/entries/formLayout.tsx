import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, type FieldErrors } from 'react-hook-form'
import { z } from 'zod'
import {
  AddressFields,
  Checkbox,
  DatePicker,
  EMPTY_ADDRESS,
  EMPTY_COVERAGE,
  EmailInput,
  FieldRow,
  focusFirstInvalid,
  FormFooter,
  FormSection,
  Input,
  InsuranceFields,
  PhoneInput,
  RadioGroup,
  type Address,
  type InsuranceCoverage,
} from '@/components/forms'
import { InlineAlert } from '@/components/ui'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const registrationSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Enter a first name.'),
    lastName: z.string().trim().min(1, 'Enter a last name.'),
    dob: z.date({ error: 'Choose a date of birth.' }),
    sex: z.string().min(1, 'Choose one.'),
    phone: z
      .string()
      .refine((value) => value.replace(/\D/g, '').length === 10, 'Enter a 10-digit phone number.'),
    email: z.string().email('Enter a valid email address.'),
    address: z.object({
      line1: z.string().min(1, 'Enter a street address.'),
      line2: z.string(),
      city: z.string().min(1, 'Enter a city.'),
      state: z.string().min(1, 'Choose a state.'),
      zip: z.string().regex(/^\d{5}(-\d{4})?$/, 'Enter a 5-digit ZIP code.'),
    }),
    coverage: z.object({
      payer: z.string().min(1, 'Choose a carrier.'),
      planName: z.string(),
      memberId: z.string(),
      groupNumber: z.string(),
      subscriberName: z.string(),
      relationship: z.string(),
      effectiveDate: z.date().nullable(),
    }),
    consent: z.literal(true, { error: 'You must consent to treatment to continue.' }),
  })
  .superRefine((values, context) => {
    const { payer, memberId } = values.coverage
    if (payer && payer !== 'self-pay' && !memberId.trim()) {
      context.addIssue({
        code: 'custom',
        path: ['coverage', 'memberId'],
        message: 'Enter the member ID from the card.',
      })
    }
  })

type RegistrationValues = z.infer<typeof registrationSchema>

const DEFAULTS: Partial<RegistrationValues> = {
  firstName: '',
  lastName: '',
  dob: undefined,
  consent: undefined,
  phone: '',
  email: '',
  sex: '',
  address: EMPTY_ADDRESS,
  coverage: EMPTY_COVERAGE,
}

function countErrors(node: unknown): number {
  if (typeof node !== 'object' || node === null) return 0
  if ('message' in node && typeof node.message === 'string') return 1
  return Object.values(node).reduce<number>((total, child) => total + countErrors(child), 0)
}

/** Flattens one nested RHF error group into the `errors` prop shape of AddressFields/InsuranceFields. */
function nestedErrors<T extends object>(group: FieldErrors<T> | undefined) {
  const messages: Partial<Record<keyof T, string>> = {}
  for (const key of Object.keys(group ?? {}) as Array<keyof T>) {
    const message = group?.[key]?.message
    if (typeof message === 'string') messages[key] = message
  }
  return messages
}

function RegistrationForm({ replayKey = 0 }: { replayKey?: number }) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting, submitCount, isSubmitSuccessful },
  } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: DEFAULTS,
    mode: 'onBlur',
    reValidateMode: 'onChange',
    shouldFocusError: false,
  })

  const errorCount = countErrors(errors)

  return (
    <form
      key={replayKey}
      noValidate
      onSubmit={handleSubmit(
        async () => {
          await wait(900)
          reset(DEFAULTS)
        },
        (_errors, event) =>
          focusFirstInvalid(event?.target instanceof Element ? event.target.closest('form') : null),
      )}
      className="flex flex-col"
    >
      {submitCount > 0 && errorCount > 0 && (
        <InlineAlert
          tone="critical"
          title={`Fix ${errorCount} ${errorCount === 1 ? 'item' : 'items'} to continue`}
          className="mb-4"
        >
          Fields with problems are marked below.
        </InlineAlert>
      )}
      {isSubmitSuccessful && errorCount === 0 && (
        <InlineAlert tone="success" title="Patient registered" className="mb-4">
          HID-2026-004512 · Aaron Adams
        </InlineAlert>
      )}
      <FormSection
        title="Patient"
        description="Legal name and contact details as they appear on the ID."
      >
        <FieldRow>
          <Controller
            control={control}
            name="firstName"
            render={({ field }) => (
              <Input
                label="First name"
                required
                autoComplete="given-name"
                error={errors.firstName?.message}
                submitCount={submitCount}
                {...field}
              />
            )}
          />
          <Controller
            control={control}
            name="lastName"
            render={({ field }) => (
              <Input
                label="Last name"
                required
                autoComplete="family-name"
                error={errors.lastName?.message}
                submitCount={submitCount}
                {...field}
              />
            )}
          />
        </FieldRow>
        <FieldRow>
          <Controller
            control={control}
            name="dob"
            render={({ field }) => (
              <DatePicker
                label="Date of birth"
                required
                maxDate={new Date()}
                value={field.value ?? null}
                onChange={(next) => field.onChange(next ?? undefined)}
                error={errors.dob?.message}
                submitCount={submitCount}
              />
            )}
          />
          <Controller
            control={control}
            name="sex"
            render={({ field }) => (
              <RadioGroup
                label="Sex at birth"
                required
                orientation="horizontal"
                value={field.value}
                onValueChange={field.onChange}
                error={errors.sex?.message}
                submitCount={submitCount}
                options={[
                  { value: 'f', label: 'Female' },
                  { value: 'm', label: 'Male' },
                ]}
              />
            )}
          />
        </FieldRow>
        <FieldRow>
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <PhoneInput
                label="Mobile phone"
                required
                value={field.value}
                onValueChange={(formatted) => field.onChange(formatted)}
                onBlur={field.onBlur}
                error={errors.phone?.message}
                submitCount={submitCount}
              />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <EmailInput
                label="Email"
                required
                error={errors.email?.message}
                submitCount={submitCount}
                {...field}
              />
            )}
          />
        </FieldRow>
      </FormSection>
      <FormSection title="Address" description="Used for statements and appointment reminders.">
        <Controller
          control={control}
          name="address"
          render={({ field }) => (
            <AddressFields
              required
              value={field.value as Address}
              onChange={field.onChange}
              errors={nestedErrors<Address>(errors.address)}
              submitCount={submitCount}
            />
          )}
        />
      </FormSection>
      <FormSection
        title="Insurance"
        description="Primary coverage. Choose self-pay if there is none."
      >
        <Controller
          control={control}
          name="coverage"
          render={({ field }) => (
            <InsuranceFields
              required
              value={field.value as InsuranceCoverage}
              onChange={field.onChange}
              errors={nestedErrors<InsuranceCoverage>(errors.coverage)}
              submitCount={submitCount}
            />
          )}
        />
      </FormSection>
      <FormSection title="Consent">
        <Controller
          control={control}
          name="consent"
          render={({ field }) => (
            <Checkbox
              label="I consent to treatment and the financial policy"
              required
              checked={field.value === true}
              onCheckedChange={(checked) => field.onChange(checked === true ? true : undefined)}
              error={errors.consent?.message}
            />
          )}
        />
      </FormSection>
      <FormFooter
        dirty={isDirty}
        saving={isSubmitting}
        saveLabel="Register patient"
        savingLabel="Registering…"
        onCancel={() => reset(DEFAULTS)}
      />
    </form>
  )
}

function FormExamples() {
  return (
    <DemoStack>
      <Demo
        title="Registration form"
        note="Validates on blur and again on submit. Submitting with errors shakes the invalid fields once, shows a summary, and focuses the first problem."
        className="w-full flex-col"
      >
        <div className="w-full">
          <RegistrationForm />
        </div>
      </Demo>
    </DemoStack>
  )
}

function FormMotion({ replayKey }: { replayKey: number }) {
  return (
    <DemoStack>
      <Demo
        title="Submit empty to see validation motion"
        note="Messages slide down 4px; fields shake once on submit only. Replay resets the form."
        className="w-full flex-col"
      >
        <div className="w-full">
          <RegistrationForm replayKey={replayKey} />
        </div>
      </Demo>
    </DemoStack>
  )
}

export const formLayoutEntries: GalleryEntry[] = [
  {
    id: 'form-layout',
    name: 'FormSection / FieldRow / AddressFields / InsuranceFields / FormFooter',
    group: 'Inputs and forms',
    description: 'Form building blocks with a sticky footer, address, and insurance groups.',
    Examples: FormExamples,
    Motion: FormMotion,
    a11y: [
      'On a failed submit, focus moves to the first invalid field and an alert summarizes the error count.',
    ],
  },
]
