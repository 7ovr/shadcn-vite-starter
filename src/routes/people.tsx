import { Link, createFileRoute } from '@tanstack/react-router'

import { PageHeader } from '@/components/page-header'
import { clientsOptions, teamOptions } from '@/features/people/api/queries'
import { ClientsTable } from '@/features/people/components/clients-table'
import { TeamTable } from '@/features/people/components/team-table'
import { peopleSearchSchema } from '@/features/people/lib/search'
import { pageMeta } from '@/lib/meta'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/people')({
  validateSearch: peopleSearchSchema,
  loaderDeps: ({ search }) => ({ view: search.view }),
  loader: ({ context: { queryClient }, deps }) => {
    if (deps.view === 'team') void queryClient.prefetchQuery(teamOptions())
    else void queryClient.prefetchQuery(clientsOptions())
  },
  head: () =>
    pageMeta({
      title: 'People',
      description: 'The clients the studio works for and the team that does the work.',
    }),
  component: PeoplePage,
})

const VIEWS = [
  { label: 'Clients', view: undefined },
  { label: 'Team', view: 'team' },
] as const

function PeoplePage() {
  const { view } = Route.useSearch()
  return (
    <>
      <PageHeader title="People">
        {/* Links, not tabs: each view has an address and preloads on hover. */}
        <nav aria-label="People Views" className="flex h-8 rounded-lg bg-secondary p-0.5">
          {VIEWS.map((item) => (
            <Link
              key={item.label}
              to="/people"
              search={{ view: item.view }}
              aria-current={item.view === view ? 'page' : undefined}
              className={cn(
                'flex items-center rounded-md px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                item.view === view
                  ? 'bg-background text-foreground shadow-xs dark:bg-input'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </PageHeader>
      {view === 'team' ? <TeamTable /> : <ClientsTable />}
    </>
  )
}
