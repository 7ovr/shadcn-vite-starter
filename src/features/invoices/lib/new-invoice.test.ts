import { describe, expect, it } from 'vitest'

import {
  EMPTY_LINE,
  draftTotal,
  lineTotal,
  newInvoiceSchema,
  toNewInvoice,
  type InvoiceDraft,
} from '@/features/invoices/lib/new-invoice'

const DRAFT: InvoiceDraft = {
  clientId: 'byrness',
  projectId: 'byrness-booking-site',
  termDays: 14,
  method: 'Card',
  lines: [
    { id: 'a', description: ' Late Checkout Option ', hours: '6', rate: '90' },
    { id: 'b', description: 'Gift Cards', hours: '2.5', rate: '80' },
  ],
}

const messages = (draft: InvoiceDraft) =>
  newInvoiceSchema.safeParse(draft).error?.issues.map((issue) => issue.message) ?? []

describe('newInvoiceSchema', () => {
  it('accepts a complete draft', () => {
    expect(messages(DRAFT)).toEqual([])
  })

  it('says what is missing', () => {
    expect(messages({ ...DRAFT, clientId: '', projectId: '', lines: [EMPTY_LINE] })).toEqual([
      'Choose a client.',
      'Choose a project.',
      'Describe the work.',
      'Add hours.',
      'Add a rate.',
    ])
  })

  it('refuses hours that are not a positive number', () => {
    for (const hours of ['0', '-2', 'six'])
      expect(messages({ ...DRAFT, lines: [{ ...DRAFT.lines[0]!, hours }] })).toEqual(['Add hours.'])
  })
})

it('says when an amount is too large', () => {
  expect(messages({ ...DRAFT, lines: [{ ...DRAFT.lines[0]!, hours: '20000' }] })).toEqual([
    'Up to 10,000.',
  ])
})

it('adds up the lines, counting unfinished ones as nothing', () => {
  expect(draftTotal([...DRAFT.lines, { ...EMPTY_LINE, hours: 'x' }])).toBe(740)
})

it('rounds every line, so the total matches the lines on the page', () => {
  const half = { ...EMPTY_LINE, hours: '0.5', rate: '92.55' }
  expect(lineTotal(half)).toBe(46.28)
  expect(draftTotal([half, half])).toBe(92.56)
})

it('sends numbers and trimmed text', () => {
  expect(toNewInvoice(DRAFT).lines[0]).toEqual({
    description: 'Late Checkout Option',
    hours: 6,
    rate: 90,
  })
})
