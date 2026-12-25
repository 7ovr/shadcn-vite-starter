import { keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'

import { toast } from '@/components/ui/toast'
import { activityKeys } from '@/features/activity/api/queries'
import { createInvoice, fetchInvoices, payInvoices } from '@/features/invoices/api/api'
import type { InvoiceSearch } from '@/features/invoices/lib/search'
import { peopleKeys } from '@/features/people/api/queries'
import { revenueKeys } from '@/features/revenue/api/queries'
import { errorMessage } from '@/lib/api-error'
import { formatMoney } from '@/lib/format'
import { createQueryKeys } from '@/lib/key-factory'

export const invoiceKeys = createQueryKeys('invoices')

export const invoiceListOptions = (search: InvoiceSearch) =>
  queryOptions({
    queryKey: [...invoiceKeys.lists(), search] as const,
    // The signal cancels a search nobody is waiting for any more.
    queryFn: ({ signal }) => fetchInvoices(search, signal),
    // Keep the current rows on screen while the next ones load.
    placeholderData: keepPreviousData,
  })

// Everything that counts invoices: the list, what clients owe, the revenue and the activity.
function useInvoiceRefresh() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all(
      [invoiceKeys.all, peopleKeys.lists(), revenueKeys.all, activityKeys.all].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    )
}

export function useCreateInvoice() {
  const refresh = useInvoiceRefresh()
  return useMutation({
    mutationFn: createInvoice,
    onSuccess: (invoice) => {
      toast.add({
        title: `Invoice ${invoice.number} Sent`,
        description: `${formatMoney(invoice.amount)} to ${invoice.client.name}.`,
      })
      void refresh()
    },
    onError: (error) =>
      toast.add({
        type: 'error',
        title: 'The Invoice Was Not Sent',
        description: errorMessage(error),
      }),
  })
}

export function usePayInvoices() {
  const refresh = useInvoiceRefresh()
  const { mutate } = useMutation({
    mutationFn: ({ ids, isPaid }: { ids: string[]; isPaid: boolean }) => payInvoices(ids, isPaid),
    onSuccess: (invoices, { ids, isPaid }) => {
      if (isPaid) {
        const total = invoices.reduce((sum, invoice) => sum + invoice.amount, 0)
        toast.add({
          title:
            invoices.length === 1
              ? `Invoice ${invoices[0]!.number} Marked As Paid`
              : `${invoices.length} Invoices Marked As Paid`,
          description: `${formatMoney(total)} no longer counts as outstanding.`,
          actionProps: { children: 'Undo', onClick: () => mutate({ ids, isPaid: false }) },
        })
      }
      return refresh()
    },
    onError: (error) =>
      toast.add({ type: 'error', title: 'Nothing Was Changed', description: errorMessage(error) }),
  })
  return mutate
}
