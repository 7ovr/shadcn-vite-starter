import { z } from 'zod'

import { METHODS, type NewInvoice } from '@/features/invoices/lib/types'
import { lineAmount, linesAmount } from '@/lib/money'

export const TERMS = [
  { value: 7, label: '7 Days' },
  { value: 14, label: '14 Days' },
  { value: 30, label: '30 Days' },
]

// Hours and rates stay text while they are typed, so "2." is not rewritten under the cursor.
const amount = (message: string) =>
  z
    .string()
    .refine((value) => Number(value) > 0, message)
    .refine((value) => !(Number(value) > 10_000), 'Up to 10,000.')

export const newInvoiceSchema = z.object({
  clientId: z.string().min(1, 'Choose a client.'),
  projectId: z.string().min(1, 'Choose a project.'),
  termDays: z.number(),
  method: z.enum(METHODS),
  lines: z
    .array(
      z.object({
        id: z.string(),
        description: z
          .string()
          .trim()
          .min(1, 'Describe the work.')
          .max(60, 'Keep it to 60 characters or fewer.'),
        hours: amount('Add hours.'),
        rate: amount('Add a rate.'),
      }),
    )
    .min(1),
})

export type InvoiceDraft = z.infer<typeof newInvoiceSchema>
export type DraftLine = InvoiceDraft['lines'][number]

export const EMPTY_LINE: DraftLine = { id: 'first', description: '', hours: '', rate: '' }

export const EMPTY_DRAFT: InvoiceDraft = {
  clientId: '',
  projectId: '',
  termDays: 14,
  method: 'Bank Transfer',
  lines: [EMPTY_LINE],
}

export const lineTotal = ({ hours, rate }: DraftLine) => lineAmount(Number(hours), Number(rate))

export const draftTotal = (lines: DraftLine[]) =>
  linesAmount(lines.map(({ hours, rate }) => ({ hours: Number(hours), rate: Number(rate) })))

export function toNewInvoice({ lines, ...draft }: InvoiceDraft): NewInvoice {
  return {
    ...draft,
    lines: lines.map(({ description, hours, rate }) => ({
      description: description.trim(),
      hours: Number(hours),
      rate: Number(rate),
    })),
  }
}
