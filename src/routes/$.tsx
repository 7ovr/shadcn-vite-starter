import { createFileRoute } from '@tanstack/react-router'

import { NotFound } from '@/components/not-found'
import { pageMeta } from '@/lib/meta'

// Every address no other route takes, so the tab gets a title too.
export const Route = createFileRoute('/$')({
  head: () =>
    pageMeta({
      title: 'Page Not Found',
      description: 'The page you are looking for does not exist or has moved.',
    }),
  component: NotFound,
})
