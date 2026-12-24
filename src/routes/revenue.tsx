import { createFileRoute } from '@tanstack/react-router'
import { catch as withFallback, literal, object, optional, string } from 'zod/mini'

import { revenueOptions } from '@/features/revenue/api/queries'
import { RevenueReport } from '@/features/revenue/components/revenue-report'
import { loadRevenueChart } from '@/features/revenue/lib/load-chart'
import { pageMeta } from '@/lib/meta'

export const Route = createFileRoute('/revenue')({
  validateSearch: object({
    client: withFallback(optional(string()), undefined),
    months: withFallback(optional(literal([6, 12])), undefined),
  }),
  loader: ({ context: { queryClient } }) => {
    void queryClient.prefetchQuery(revenueOptions())
    // Both start together; the page shows the error if the chart's code never arrives.
    void loadRevenueChart().catch(() => {})
  },
  head: () =>
    pageMeta({
      title: 'Revenue',
      description: 'What clients paid each month against what the studio billed them.',
    }),
  component: RevenueReport,
})
