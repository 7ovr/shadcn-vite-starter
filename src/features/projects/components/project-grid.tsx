import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CircleCheckIcon, CircleDotIcon, CircleIcon, EyeIcon, RocketIcon } from 'lucide-react'

import { ClientLogo } from '@/components/client-logo'
import { Face } from '@/components/face'
import { LoadError } from '@/components/load-error'
import { PageHeader } from '@/components/page-header'
import { TextPlaceholder } from '@/components/placeholder'
import { Strong } from '@/components/strong'
import { AvatarGroup } from '@/components/ui/avatar'
import { buttonVariants } from '@/components/ui/button'
import { projectListOptions } from '@/features/projects/api/queries'
import { ProjectGridSkeleton } from '@/features/projects/components/project-skeletons'
import type { LaneId, ProjectSummary } from '@/features/projects/lib/types'
import { formatDay } from '@/lib/format'

export function ProjectGrid() {
  const query = useQuery(projectListOptions())
  const next = query.data?.[0]

  return (
    <>
      <PageHeader title="Projects">
        {next ? (
          <p className="text-sm text-muted-foreground">
            <Strong>{next.name}</Strong> goes live first, on {formatDay(next.liveOn)}.
          </p>
        ) : query.isPending ? (
          <TextPlaceholder className="w-48" />
        ) : null}
      </PageHeader>
      {query.data ? (
        <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {query.data.map((project, index) => (
            <ProjectCard key={project.id} project={project} isFirstRow={index < 3} />
          ))}
        </ul>
      ) : query.isError ? (
        <LoadError what="The projects" query={query} />
      ) : (
        <ProjectGridSkeleton />
      )}
    </>
  )
}

function ProjectCard({ project, isFirstRow }: { project: ProjectSummary; isFirstRow: boolean }) {
  return (
    // Four shared rows keep the parts of neighbouring cards level.
    <li className="group/project relative row-span-4 grid grid-cols-1 gap-0 sm:grid-rows-subgrid">
      <div className="overflow-hidden rounded-2xl bg-muted">
        <img
          src={project.cover}
          alt={project.coverAlt}
          width={960}
          height={640}
          loading={isFirstRow ? 'eager' : 'lazy'}
          className="aspect-3/2 w-full object-cover transition-transform duration-300 ease-out motion-safe:group-hover/project:scale-103"
        />
      </div>
      <div className="min-w-0 pt-4">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <ClientLogo client={project.client} />
          <span className="min-w-0 flex-1 truncate">{project.client.name}</span>
          <span className="flex shrink-0 items-center gap-1.5 font-medium text-foreground tabular-nums">
            <RocketIcon aria-hidden="true" className="size-4" />
            <span className="sr-only">Goes live</span>
            {formatDay(project.liveOn)}
          </span>
        </p>
        <h2 className="mt-2 font-heading text-xl font-semibold tracking-tight">{project.name}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{project.brief}</p>
      </div>
      <ul aria-label={`Next In ${project.name}`} className="mt-4 divide-y self-start border-y">
        {project.nextTasks.map((task) => (
          <li key={task.id} className="flex min-h-12 items-center gap-3 py-1.5 text-sm">
            <LaneIcon lane={task.lane} />
            <span className="min-w-0 flex-1 truncate font-medium">{task.title}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              <span className="sr-only">Due </span>
              {formatDay(task.dueOn)}
            </span>
            <Face person={task.owner} size="sm" named />
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-4 pt-4">
        <AvatarGroup>
          {project.team.map((person) => (
            <Face key={person.id} person={person} size="sm" named />
          ))}
        </AvatarGroup>
        <span className="flex items-center gap-1.5 text-sm font-medium tabular-nums">
          <CircleCheckIcon aria-hidden="true" className="size-4 shrink-0 text-success" />
          {project.signedOffCount}/{project.taskCount}
          <span className="sr-only">signed off</span>
        </span>
        {/* The link covers the whole card, so hovering anywhere preloads the board. */}
        <Link
          to="/projects/$projectId"
          params={{ projectId: project.id }}
          aria-label={`Open ${project.client.name} ${project.name}`}
          className={buttonVariants({
            variant: 'secondary',
            className: 'ml-auto after:absolute after:inset-0 after:rounded-2xl',
          })}
        >
          Open Project
        </Link>
      </div>
    </li>
  )
}

const LANE_ICONS = {
  todo: { icon: CircleIcon, tone: 'text-muted-foreground', label: 'To do' },
  progress: { icon: CircleDotIcon, tone: 'text-foreground', label: 'In progress' },
  review: { icon: EyeIcon, tone: 'text-info', label: 'With the client' },
  done: { icon: CircleCheckIcon, tone: 'text-success', label: 'Signed off' },
} satisfies Record<LaneId, object>

function LaneIcon({ lane }: { lane: LaneId }) {
  const { icon: Icon, tone, label } = LANE_ICONS[lane]
  return (
    <span className={tone} title={label}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span className="sr-only">{label}</span>
    </span>
  )
}
