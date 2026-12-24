import { createFileRoute } from '@tanstack/react-router'

import { invoiceListOptions } from '@/features/invoices/api/queries'
import { InvoiceTable } from '@/features/invoices/components/invoice-table'
import { invoiceSearchSchema } from '@/features/invoices/lib/search'
import { pageMeta } from '@/lib/meta'

export const Route = createFileRoute('/invoices/')({
  validateSearch: invoiceSearchSchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) => {
    void queryClient.prefetchQuery(invoiceListOptions(deps))
  },
  head: () =>
    pageMeta({
      title: 'Invoices',
      description: 'Search, filter and settle every invoice the studio has sent its clients.',
    }),
  component: InvoiceTable,
})
