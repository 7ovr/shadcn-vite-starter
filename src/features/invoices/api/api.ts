import type { InvoiceSearch } from '@/features/invoices/lib/search'
import {
  PAGE_SIZE,
  type Invoice,
  type InvoicePage,
  type NewInvoice,
} from '@/features/invoices/lib/types'
import { http } from '@/integrations/axios'

export async function fetchInvoices(search: InvoiceSearch, signal?: AbortSignal) {
  const { data } = await http.get<InvoicePage>('/invoices', {
    params: { page: 1, ...search, size: PAGE_SIZE },
    signal,
  })
  return data
}

export async function createInvoice(invoice: NewInvoice) {
  const { data } = await http.post<Invoice>('/invoices', invoice)
  return data
}

export async function payInvoices(ids: string[], isPaid: boolean) {
  const { data } = await http.patch<Invoice[]>('/invoices', { ids, isPaid })
  return data
}
