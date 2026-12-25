import { infiniteQueryOptions } from '@tanstack/react-query'

import { fetchActivity } from '@/features/activity/api/api'
import { createQueryKeys } from '@/lib/key-factory'

export const activityKeys = createQueryKeys('activity')

// Each page says where the next one starts, so new events never shift the older pages.
export const activityOptions = () =>
  infiniteQueryOptions({
    queryKey: activityKeys.lists(),
    queryFn: ({ pageParam, signal }) => fetchActivity(pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
  })
