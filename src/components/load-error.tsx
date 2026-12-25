import { CircleAlertIcon } from 'lucide-react'

import { SectionState } from '@/components/state-view'
import { Button } from '@/components/ui/button'

// A section whose query failed, with a retry. `what` reads as "The invoices".
export function LoadError({
  what,
  query,
}: {
  what: string
  query: { isFetching: boolean; refetch: () => Promise<unknown> }
}) {
  return (
    <SectionState
      icon={CircleAlertIcon}
      title="Something Went Wrong"
      description={`${what} could not load. Check your connection and try again.`}
      action={
        <Button disabled={query.isFetching} onClick={() => void query.refetch()}>
          {query.isFetching ? 'Retrying…' : 'Try Again'}
        </Button>
      }
    />
  )
}
