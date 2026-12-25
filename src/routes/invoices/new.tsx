import { createFileRoute } from '@tanstack/react-router'

import { NewInvoiceForm } from '@/features/invoices/components/new-invoice-form'
import { clientsOptions } from '@/features/people/api/queries'
import { pageMeta } from '@/lib/meta'

export const Route = createFileRoute('/invoices/new')({
  loader: ({ context: { queryClient } }) => {
    void queryClient.prefetchQuery(clientsOptions())
  },
  head: () =>
    pageMeta({
      title: 'New Invoice',
      description: 'Bill a client for the work on a project and see the invoice as they will.',
    }),
  component: NewInvoiceForm,
})
