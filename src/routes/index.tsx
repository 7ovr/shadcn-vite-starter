import { createFileRoute } from '@tanstack/react-router'

import { projectListOptions } from '@/features/projects/api/queries'
import { ProjectGrid } from '@/features/projects/components/project-grid'
import { pageMeta } from '@/lib/meta'

export const Route = createFileRoute('/')({
  // Not awaited: the page renders at once and only the cards wait for their data.
  loader: ({ context: { queryClient } }) => {
    void queryClient.prefetchQuery(projectListOptions())
  },
  head: () =>
    pageMeta({
      title: 'Projects',
      description:
        'Every client project at the studio, what is next in each and when it goes live.',
    }),
  component: ProjectGrid,
})
