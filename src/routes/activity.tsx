import { createFileRoute } from '@tanstack/react-router'

import { activityOptions } from '@/features/activity/api/queries'
import { ActivityFeed } from '@/features/activity/components/activity-feed'
import { pageMeta } from '@/lib/meta'

export const Route = createFileRoute('/activity')({
  loader: ({ context: { queryClient } }) => {
    void queryClient.prefetchInfiniteQuery(activityOptions())
  },
  head: () =>
    pageMeta({
      title: 'Activity',
      description: 'Every approval, comment, upload and payment across the studio, newest first.',
    }),
  component: ActivityFeed,
})
