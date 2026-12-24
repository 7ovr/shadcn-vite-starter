import { getRouteApi } from '@tanstack/react-router'
import { SearchXIcon } from 'lucide-react'

import { SectionState } from '@/components/state-view'
import { SearchField } from '@/components/table-tools'
import { Button } from '@/components/ui/button'

const route = getRouteApi('/people')

// The search, the table and the totals around either view. The whole list is cached, so nothing here asks the API.
export function PeoplePanel({
  what,
  filters,
  isEmpty,
  footer,
  children,
}: {
  what: string
  filters?: React.ReactNode
  isEmpty: boolean
  footer: React.ReactNode
  children: React.ReactNode
}) {
  const { search } = route.useSearch()
  const navigate = route.useNavigate()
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
      {isEmpty ? (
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
      <p
        aria-live="polite"
        className="flex min-h-13 items-center border-t px-4 py-2.5 text-sm text-muted-foreground"
      >
        <span>{footer}</span>
      </p>
    </div>
  )
}
