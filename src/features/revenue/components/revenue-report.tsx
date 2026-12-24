import { useQuery } from '@tanstack/react-query'
import { CatchBoundary, getRouteApi } from '@tanstack/react-router'
import { ChartColumnIcon } from 'lucide-react'
import { lazy, Suspense } from 'react'

import { LoadError } from '@/components/load-error'
import { PageHeader } from '@/components/page-header'
import { SectionState } from '@/components/state-view'
import { Strong } from '@/components/strong'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { revenueOptions } from '@/features/revenue/api/queries'
import { loadRevenueChart } from '@/features/revenue/lib/load-chart'
import { summarize, type RevenuePoint } from '@/features/revenue/lib/summary'
import { formatMoney } from '@/lib/format'

const route = getRouteApi('/revenue')

// Recharts is the largest library here, so it loads with the first chart and not before.
const RevenueChart = lazy(() =>
  loadRevenueChart().then((module) => ({ default: module.RevenueChart })),
)

const RANGES = [
  { value: 12, label: '12 Months' },
  { value: 6, label: '6 Months' },
]

const ALL_CLIENTS = 'all'

export function RevenueReport() {
  const { client: askedFor, months: monthCount = 12 } = route.useSearch()
  const navigate = route.useNavigate()
  // One cached response, read twice: neither picker sends a request.
  const { data: clients = [] } = useQuery({
    ...revenueOptions(),
    select: (revenue) => revenue.clients,
  })
  // A client the address made up counts as none.
  const clientId = clients.find((client) => client.id === askedFor)?.id
  const query = useQuery({
    ...revenueOptions(),
    select: (revenue) => summarize(revenue, { monthCount, clientId }),
  })
  const clientItems = [
    { value: ALL_CLIENTS, label: 'All Clients' },
    ...clients.map((client) => ({ value: client.id, label: client.name })),
  ]

  return (
    <div className="mx-auto w-full max-w-4xl">
      <PageHeader title="Revenue">
        <div className="flex gap-2 max-sm:w-full">
          <Select
            items={clientItems}
            value={clientId ?? ALL_CLIENTS}
            onValueChange={(value) =>
              void navigate({
                search: (previous) => ({
                  ...previous,
                  client: !value || value === ALL_CLIENTS ? undefined : value,
                }),
                replace: true,
              })
            }
          >
            <SelectTrigger aria-label="Client">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end" alignItemWithTrigger={false}>
              {clientItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            items={RANGES}
            value={monthCount}
            onValueChange={(value) =>
              void navigate({
                search: (previous) => ({ ...previous, months: value === 6 ? 6 : undefined }),
                replace: true,
              })
            }
          >
            <SelectTrigger aria-label="Range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end" alignItemWithTrigger={false}>
              {RANGES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      {query.isError && !query.data ? (
        <LoadError what="The revenue" query={query} />
      ) : (
        <>
          <div className="mt-6 flex min-h-23 flex-col justify-between gap-x-8 gap-y-2 border-t pt-6 sm:min-h-18 sm:flex-row sm:items-end">
            {query.data ? (
              <>
                <p className="font-heading text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                  {formatMoney(query.data.paid)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Paid of <Strong>{formatMoney(query.data.billed)}</Strong> billed
                  {query.data.bestMonth ? (
                    <>
                      , led by <Strong>{query.data.bestMonth}</Strong>
                    </>
                  ) : null}
                </p>
              </>
            ) : (
              <div className="h-10 w-56 sm:h-12">
                <Skeleton fill />
              </div>
            )}
          </div>
          <div className="mt-6 h-64 sm:h-80">
            {query.data ? (
              <CatchBoundary getResetKey={() => 0} errorComponent={ChartError}>
                <Suspense fallback={<Skeleton fill />}>
                  <RevenueChart
                    label={`Revenue by month, ${formatMoney(query.data.paid)} in total`}
                    points={query.data.points}
                  />
                </Suspense>
              </CatchBoundary>
            ) : (
              <Skeleton fill />
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-sm bg-primary/40" />
              Paid
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-sm bg-primary" />
              Best Month
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="w-4 border-t-2 border-dashed border-foreground" />
              Billed That Month
            </span>
          </div>
          {query.data ? <PointsForScreenReaders points={query.data.points} /> : null}
        </>
      )}
    </div>
  )
}

// Browsers remember a failed module, so only a reload downloads it again.
function ChartError() {
  return (
    <SectionState
      icon={ChartColumnIcon}
      title="The Chart Could Not Load"
      description="Check your connection and reload the page."
      action={<Button onClick={() => window.location.reload()}>Reload</Button>}
    />
  )
}

function PointsForScreenReaders({ points }: { points: RevenuePoint[] }) {
  return (
    <div className="sr-only">
      <table>
        <caption>Paid And Billed By Month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Paid</th>
            <th scope="col">Billed</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.month}>
              <th scope="row">{point.month}</th>
              <td>{formatMoney(point.paid)}</td>
              <td>{formatMoney(point.billed)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
