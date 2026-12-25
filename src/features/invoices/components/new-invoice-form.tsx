import { useForm, useStore } from '@tanstack/react-form'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { PlusIcon, SendIcon, Trash2Icon } from 'lucide-react'

import { ClientLogo } from '@/components/client-logo'
import { PageHeader } from '@/components/page-header'
import { Button, buttonVariants } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCreateInvoice } from '@/features/invoices/api/queries'
import { InvoicePreview } from '@/features/invoices/components/invoice-preview'
import {
  EMPTY_DRAFT,
  EMPTY_LINE,
  TERMS,
  newInvoiceSchema,
  toNewInvoice,
} from '@/features/invoices/lib/new-invoice'
import { METHODS } from '@/features/invoices/lib/types'
import { clientsOptions } from '@/features/people/api/queries'
import { projectListOptions } from '@/features/projects/api/queries'
import { cn } from '@/lib/utils'

const METHOD_ITEMS = METHODS.map((method) => ({ value: method, label: method }))

export function NewInvoiceForm() {
  const navigate = useNavigate()
  const createInvoice = useCreateInvoice()
  const form = useForm({
    defaultValues: EMPTY_DRAFT,
    validators: { onChange: newInvoiceSchema, onSubmit: newInvoiceSchema },
    onSubmit: async ({ value }) => {
      try {
        await createInvoice.mutateAsync(toNewInvoice(value))
      } catch {
        // The mutation has told the person; the form keeps what they typed.
        return
      }
      await navigate({ to: '/invoices' })
    },
    onSubmitInvalid: () => {
      // The fields mark themselves on the next render; then the first one takes the focus.
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>('#new-invoice [aria-invalid=true]')?.focus(),
      )
    },
  })
  // Only what changes the form itself; typing re-renders its own field and the preview.
  const clientId = useStore(form.store, (state) => state.values.clientId)
  const projectId = useStore(form.store, (state) => state.values.projectId)
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting)
  // Errors wait for the first submit, then follow every change.
  const isSubmitted = useStore(form.store, (state) => state.submissionAttempts > 0)
  const errorsFor = (errors: unknown[]) => (isSubmitted ? (errors as { message?: string }[]) : [])

  const clients = useQuery(clientsOptions())
  // Asked for once a client is chosen, and cached for each one.
  const projects = useQuery({
    ...projectListOptions(clientId),
    enabled: clientId !== '',
  })
  const client = clients.data?.find((item) => item.id === clientId)
  const project = projects.data?.find((item) => item.id === projectId)
  const clientItems = (clients.data ?? []).map((item) => ({ value: item.id, label: item.name }))
  const projectItems = (projects.data ?? []).map((item) => ({ value: item.id, label: item.name }))

  return (
    <>
      <PageHeader title="New Invoice" />
      <div className="mt-6 grid items-start gap-x-12 gap-y-10 lg:grid-cols-2">
        <form
          id="new-invoice"
          noValidate
          className="flex min-w-0 flex-col gap-8"
          onSubmit={(event) => {
            event.preventDefault()
            void form.handleSubmit()
          }}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <form.Field name="clientId">
              {(field) => {
                const errors = errorsFor(field.state.meta.errors)
                return (
                  <Field data-invalid={errors.length > 0}>
                    <FieldLabel htmlFor="client">Client</FieldLabel>
                    <Select
                      items={clientItems}
                      value={field.state.value || null}
                      onValueChange={(value) => {
                        if (!value || value === field.state.value) return
                        field.handleChange(value)
                        // The old project belongs to another client.
                        form.setFieldValue('projectId', '')
                      }}
                    >
                      <SelectTrigger
                        id="client"
                        disabled={!clients.data}
                        aria-invalid={errors.length > 0}
                        aria-describedby={errors.length > 0 ? 'client-error' : undefined}
                      >
                        <SelectValue
                          placeholder={
                            clients.data
                              ? 'Choose A Client'
                              : clients.isError
                                ? 'Could Not Load'
                                : 'Loading…'
                          }
                        />
                      </SelectTrigger>
                      <SelectContent align="start" alignItemWithTrigger={false}>
                        {clients.data?.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            <ClientLogo client={item} />
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldError id="client-error" errors={errors} />
                  </Field>
                )
              }}
            </form.Field>

            <form.Field name="projectId">
              {(field) => {
                const errors = errorsFor(field.state.meta.errors)
                return (
                  <Field data-invalid={errors.length > 0}>
                    <FieldLabel htmlFor="project">Project</FieldLabel>
                    <Select
                      items={projectItems}
                      value={field.state.value || null}
                      onValueChange={(value) => field.handleChange(value ?? '')}
                    >
                      <SelectTrigger
                        id="project"
                        disabled={!projects.data}
                        aria-invalid={errors.length > 0}
                        aria-describedby={errors.length > 0 ? 'project-error' : undefined}
                      >
                        <SelectValue
                          placeholder={
                            projects.isError
                              ? 'Could Not Load'
                              : projects.isFetching
                                ? 'Loading…'
                                : clientId
                                  ? 'Choose A Project'
                                  : 'Choose A Client First'
                          }
                        />
                      </SelectTrigger>
                      <SelectContent align="start" alignItemWithTrigger={false}>
                        {projectItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldError id="project-error" errors={errors} />
                  </Field>
                )
              }}
            </form.Field>
          </div>

          <form.Field name="lines" mode="array">
            {(lines) => (
              <fieldset className="flex min-w-0 flex-col gap-5 sm:gap-3">
                <legend className="mb-4 font-heading text-base font-semibold">Work</legend>
                {lines.state.value.map((line, index) => (
                  <div
                    key={line.id}
                    role="group"
                    aria-label={`Line ${index + 1}`}
                    className={cn(
                      'grid items-start gap-5 sm:grid-cols-2',
                      index > 0 && 'max-sm:border-t max-sm:pt-5',
                    )}
                  >
                    <div className="min-w-0">
                      <form.Field name={`lines[${index}].description`}>
                        {(field) => (
                          <LineField
                            id={`${line.id}-description`}
                            label="Description"
                            placeholder="Late Checkout Option"
                            isFirst={index === 0}
                            field={field}
                            errors={errorsFor(field.state.meta.errors)}
                          />
                        )}
                      </form.Field>
                    </div>
                    {/* As wide as the fields above and below, with the bin's icon on their edge. */}
                    <div className="-mr-2 flex min-w-0 items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <form.Field name={`lines[${index}].hours`}>
                          {(field) => (
                            <LineField
                              id={`${line.id}-hours`}
                              label="Hours"
                              placeholder="6"
                              isNumber
                              isFirst={index === 0}
                              field={field}
                              errors={errorsFor(field.state.meta.errors)}
                            />
                          )}
                        </form.Field>
                      </div>
                      <div className="min-w-0 flex-1">
                        <form.Field name={`lines[${index}].rate`}>
                          {(field) => (
                            <LineField
                              id={`${line.id}-rate`}
                              label="Rate"
                              placeholder="90"
                              isNumber
                              isFirst={index === 0}
                              field={field}
                              errors={errorsFor(field.state.meta.errors)}
                            />
                          )}
                        </form.Field>
                      </div>
                      <div className={cn('-ml-2', index === 0 ? 'pt-7' : 'max-sm:pt-7')}>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={lines.state.value.length === 1}
                          aria-label={`Remove Line ${index + 1}`}
                          onClick={() => {
                            const rest = lines.state.value.filter((item) => item !== line)
                            const next = rest[index] ?? rest.at(-1)
                            lines.removeValue(index)
                            // The button is gone, so the focus goes to the line that took its place.
                            requestAnimationFrame(() =>
                              document.getElementById(`${next?.id}-description`)?.focus(),
                            )
                          }}
                        >
                          <Trash2Icon aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => lines.pushValue({ ...EMPTY_LINE, id: crypto.randomUUID() })}
                  >
                    <PlusIcon aria-hidden="true" />
                    Add Line
                  </Button>
                </div>
              </fieldset>
            )}
          </form.Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <form.Field name="termDays">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor="terms">Due In</FieldLabel>
                  <Select
                    items={TERMS}
                    value={field.state.value}
                    onValueChange={(value) => {
                      if (value) field.handleChange(value)
                    }}
                  >
                    <SelectTrigger id="terms">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start" alignItemWithTrigger={false}>
                      {TERMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            </form.Field>
            <form.Field name="method">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor="method">Paid By</FieldLabel>
                  <Select
                    items={METHOD_ITEMS}
                    value={field.state.value}
                    onValueChange={(value) => {
                      if (value) field.handleChange(value)
                    }}
                  >
                    <SelectTrigger id="method">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start" alignItemWithTrigger={false}>
                      {METHOD_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            </form.Field>
          </div>

          <div className="flex flex-col gap-3 border-t pt-6">
            <div className="flex gap-2">
              <Button type="submit" disabled={isSubmitting}>
                <SendIcon aria-hidden="true" />
                {isSubmitting ? 'Sending…' : 'Send Invoice'}
              </Button>
              <Link to="/invoices" className={buttonVariants({ variant: 'ghost' })}>
                Cancel
              </Link>
            </div>
            {client ? (
              <FieldDescription>
                {client.contact.name} gets it by email at {client.contact.email}.
              </FieldDescription>
            ) : null}
          </div>
        </form>

        <div className="min-w-0 lg:sticky lg:top-8">
          <form.Subscribe selector={(state) => state.values}>
            {(draft) => (
              <InvoicePreview draft={draft} client={client} projectName={project?.name} />
            )}
          </form.Subscribe>
        </div>
      </div>
    </>
  )
}

function LineField({
  id,
  label,
  placeholder,
  isNumber = false,
  isFirst,
  field,
  errors,
}: {
  id: string
  label: string
  placeholder: string
  isNumber?: boolean
  isFirst: boolean
  field: { state: { value: string }; handleChange: (value: string) => void; handleBlur: () => void }
  errors: { message?: string }[]
}) {
  const isInvalid = errors.length > 0
  return (
    <Field data-invalid={isInvalid}>
      {/* On wide screens the first line's labels head the columns for the rest. */}
      <span className={cn('flex h-5', !isFirst && 'sm:sr-only')}>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
      </span>
      <Input
        id={id}
        value={field.state.value}
        placeholder={placeholder}
        autoComplete="off"
        inputMode={isNumber ? 'decimal' : undefined}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? `${id}-error` : undefined}
        onBlur={field.handleBlur}
        onChange={(event) => field.handleChange(event.target.value)}
      />
      <FieldError id={`${id}-error`} errors={errors} />
    </Field>
  )
}
