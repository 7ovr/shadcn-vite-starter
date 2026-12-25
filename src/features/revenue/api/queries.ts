import { queryOptions } from '@tanstack/react-query'

import { fetchRevenue } from '@/features/revenue/api/api'
import { createQueryKeys } from '@/lib/key-factory'

export const revenueKeys = createQueryKeys('revenue')

export const revenueOptions = () =>
  queryOptions({
    queryKey: revenueKeys.all,
    queryFn: ({ signal }) => fetchRevenue(signal),
  })
