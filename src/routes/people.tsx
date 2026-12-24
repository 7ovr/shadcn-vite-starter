import { Link, createFileRoute } from '@tanstack/react-router'
import { catch as withFallback, literal, object, optional } from 'zod/mini'

import { PageHeader } from '@/components/page-header'
import { buttonVariants } from '@/components/ui/button'
import { clientsOptions, teamOptions } from '@/features/people/api/queries'
import { ClientsTable } from '@/features/people/components/clients-table'
import { TeamTable } from '@/features/people/components/team-table'
import { pageMeta } from '@/lib/meta'

export const Route = createFileRoute('/people')({
  validateSearch: object({ view: withFallback(optional(literal('team')), undefined) }),
  loaderDeps: ({ search }) => search,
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
        <nav aria-label="People Views" className="flex gap-1">
          {VIEWS.map((item) => (
            <Link
              key={item.label}
              to="/people"
              search={{ view: item.view }}
              aria-current={item.view === view ? 'page' : undefined}
              className={buttonVariants({ variant: item.view === view ? 'secondary' : 'ghost' })}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </PageHeader>
      <div className="mt-6 overflow-hidden rounded-xl border px-2">
        {view === 'team' ? <TeamTable /> : <ClientsTable />}
      </div>
    </>
  )
}
