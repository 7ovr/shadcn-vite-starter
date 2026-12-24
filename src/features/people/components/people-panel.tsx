import { getRouteApi } from '@tanstack/react-router'
import { SearchXIcon } from 'lucide-react'

import { LoadError } from '@/components/load-error'
import { TextPlaceholder } from '@/components/placeholder'
import { SectionState } from '@/components/state-view'
import { SearchField } from '@/components/table-tools'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const route = getRouteApi('/people')

// The search, the table and the totals around either view. The whole list is cached, so nothing here asks the API.
export function PeoplePanel({
  what,
  filters,
  minHeight,
  query,
  footer,
  children,
}: {
  what: string
  filters?: React.ReactNode
  // As tall as the whole list, so searching never moves the footer.
  minHeight: string
  query: {
    data?: unknown[]
    isPending: boolean
    isError: boolean
    isFetching: boolean
    refetch: () => Promise<unknown>
  }
  footer: React.ReactNode
  children: React.ReactNode
}) {
  const { search } = route.useSearch()
  const navigate = route.useNavigate()
  const isEmpty = query.data?.length === 0
  return (
    <div className="mt-6 overflow-hidden rounded-xl border">
      <div className="flex min-h-13 flex-wrap items-center gap-2 border-b px-4 py-2.5">
        <div className="w-full sm:w-60">
          <SearchField
            label={`Search ${what}`}
            value={search ?? ''}
            onChange={(value) =>
              void navigate({
                search: (previous) => ({ ...previous, search: value || undefined }),
                replace: true,
                resetScroll: false,
              })
            }
          />
        </div>
        {filters}
      </div>
      <div className={cn('flex flex-col', minHeight)}>
        {query.isError && !query.data ? (
          <LoadError what={`The ${what.toLowerCase()}`} query={query} />
        ) : isEmpty ? (
          <SectionState
            icon={SearchXIcon}
            title={`No ${what} Found`}
            description="Nobody matches this search. Try a name, a role or an email."
            action={
              <Button
                onClick={() =>
                  void navigate({
                    search: ({ view }) => ({ view }),
                    replace: true,
                    resetScroll: false,
                  })
                }
              >
                Clear Filters
              </Button>
            }
          />
        ) : (
          children
        )}
      </div>
      <div className="flex min-h-13 items-center border-t px-4 py-2.5 text-sm text-muted-foreground">
        {query.isPending ? <TextPlaceholder className="w-40" /> : null}
        <p aria-live="polite">{isEmpty ? null : footer}</p>
      </div>
    </div>
  )
}
