import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { SearchXIcon } from 'lucide-react'

import { PageState } from '@/components/state-view'
import { buttonVariants } from '@/components/ui/button'
import { projectOptions } from '@/features/projects/api/queries'
import { ProjectBoard } from '@/features/projects/components/project-board'
import { BoardSkeleton } from '@/features/projects/components/project-skeletons'
import { isNotFound } from '@/lib/api-error'
import { pageMeta } from '@/lib/meta'

export const Route = createFileRoute('/projects/$projectId')({
  // Awaited: a board that does not exist must become a 404 before anything renders.
  loader: async ({ context: { queryClient }, params }) => {
    if (!/^[\w-]+$/.test(params.projectId)) throw notFound()
    try {
      const { name, client } = await queryClient.ensureQueryData(projectOptions(params.projectId))
      return { title: `${client.name} ${name}` }
    } catch (error) {
      if (isNotFound(error)) throw notFound()
      throw error
    }
  },
  head: ({ loaderData, match }) =>
    pageMeta({
      title: loaderData?.title ?? (match.status === 'notFound' ? 'Project Not Found' : 'Project'),
      description: 'What is being built, what waits for the client and what they have signed off.',
    }),
  pendingComponent: BoardSkeleton,
  notFoundComponent: ProjectNotFound,
  component: ProjectPage,
})

function ProjectPage() {
  const { projectId } = Route.useParams()
  const { data: project } = useSuspenseQuery(projectOptions(projectId))
  return <ProjectBoard key={project.id} project={project} />
}

function ProjectNotFound() {
  return (
    <PageState
      icon={SearchXIcon}
      title="Project Not Found"
      description="It may have been renamed, or the link is missing a part."
      action={
        <Link to="/" className={buttonVariants()}>
          Back To Projects
        </Link>
      }
    />
  )
}
