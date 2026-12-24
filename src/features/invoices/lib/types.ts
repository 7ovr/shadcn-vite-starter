import type { Client } from '@/lib/types'

export const STATUSES = ['Pending', 'Overdue', 'Paid'] as const
export type InvoiceStatus = (typeof STATUSES)[number]

export const METHODS = ['Bank Transfer', 'Card', 'Direct Debit'] as const
export type PaymentMethod = (typeof METHODS)[number]

export const SORTS = ['number', 'client', 'due', 'amount'] as const
export type InvoiceSort = (typeof SORTS)[number]

export const PAGE_SIZE = 8

export type Invoice = {
  id: string
  number: string
  client: Client
  project: string
  method: PaymentMethod
  issuedOn: string
  dueOn: string
  paidOn: string | null
  status: InvoiceStatus
  amount: number
}

export type InvoicePage = {
  invoices: Invoice[]
  total: number
  outstanding: number
  overdue: number
  overdueClients: Client[]
}

export type NewInvoice = {
  clientId: string
  projectId: string
  termDays: number
  method: PaymentMethod
  lines: { description: string; hours: number; rate: number }[]
}
