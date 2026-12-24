import { useQuery } from '@tanstack/react-query'
import { Link, getRouteApi } from '@tanstack/react-router'
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { MailIcon } from 'lucide-react'

import { ClientLogo } from '@/components/client-logo'
import { DataTable } from '@/components/data-table'
import { Face } from '@/components/face'
import { MediaPlaceholder, TextPlaceholder } from '@/components/placeholder'
import { Strong } from '@/components/strong'
import { SortHeader } from '@/components/table-tools'
import { buttonVariants } from '@/components/ui/button'
import { clientsOptions } from '@/features/people/api/queries'
import { PeoplePanel } from '@/features/people/components/people-panel'
import { matchesSearch } from '@/features/people/lib/search'
import type { ClientRecord } from '@/features/people/lib/types'
import { formatMoney, plural } from '@/lib/format'
import { cn } from '@/lib/utils'

const route = getRouteApi('/people')

// The whole list is in the cache, so the browser sorts it without asking the API again.
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { text: sortFn_text, basic: sortFn_basic },
})

const column = createColumnHelper<typeof features, ClientRecord>()

const columns = column.columns([
  column.accessor('name', {
    sortFn: 'text',
    header: ({ column: self }) => <SortHeader column={self}>Client</SortHeader>,
    meta: { skeleton: <MediaPlaceholder shape="logo" lines={1} /> },
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-3 max-sm:gap-2">
        <ClientLogo client={row.original} size="lg" />
        <Link
          to="/invoices"
          search={{ search: row.original.name }}
          aria-label={`Invoices For ${row.original.name}`}
          className="min-w-0 rounded-sm font-medium whitespace-normal outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:-my-3 pointer-coarse:py-3"
        >
          <span className="line-clamp-2">{row.original.name}</span>
        </Link>
      </div>
    ),
  }),
  column.accessor((client) => client.contact.name, {
    id: 'contact',
    enableSorting: false,
    header: 'Contact',
    meta: { width: 'w-64', hideBelow: 'sm', skeleton: <MediaPlaceholder shape="photo" /> },
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-3">
        <Face person={row.original.contact} />
        <div className="min-w-0">
          <p className="truncate">{row.original.contact.name}</p>
          <p className="truncate text-xs text-muted-foreground">{row.original.contact.role}</p>
        </div>
      </div>
    ),
  }),
  column.accessor((client) => client.contact.email, {
    id: 'email',
    enableSorting: false,
    header: 'Email',
    meta: { width: 'w-56', hideBelow: 'lg', skeleton: <TextPlaceholder className="w-36" /> },
    cell: (info) => <span className="text-muted-foreground">{info.getValue()}</span>,
  }),
  column.accessor('paid', {
    sortFn: 'basic',
    sortDescFirst: true,
    header: ({ column: self }) => (
      <SortHeader column={self} align="end">
        Paid
      </SortHeader>
    ),
    meta: {
      width: 'w-24',
      hideBelow: 'sm',
      skeleton: <TextPlaceholder className="ml-auto w-14" />,
    },
    cell: (info) => (
      <span className="block text-right text-muted-foreground tabular-nums">
        {formatMoney(info.getValue())}
      </span>
    ),
  }),
  column.accessor('outstanding', {
    sortFn: 'basic',
    sortDescFirst: true,
    header: ({ column: self }) => (
      <SortHeader column={self} align="end">
        Owed
      </SortHeader>
    ),
    meta: { width: 'w-24', skeleton: <TextPlaceholder className="ml-auto w-12" /> },
    cell: (info) => (
      <span
        className={cn(
          'block text-right tabular-nums',
          info.getValue() > 0 ? 'font-medium' : 'text-muted-foreground',
        )}
      >
        {formatMoney(info.getValue())}
      </span>
    ),
  }),
  column.display({
    id: 'actions',
    header: () => <span className="sr-only">Actions</span>,
    meta: { width: 'w-14 max-sm:w-13' },
    cell: ({ row }) => (
      <div className="-mr-1.5 flex justify-end">
        <a
          href={`mailto:${row.original.contact.email}`}
          aria-label={`Email ${row.original.contact.name}`}
          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        >
          <MailIcon aria-hidden="true" />
        </a>
      </div>
    ),
  }),
])

const NO_CLIENTS: ClientRecord[] = []

export function ClientsTable() {
  const { search } = route.useSearch()
  const query = useQuery({
    ...clientsOptions(),
    select: (clients) =>
      clients.filter(({ name, contact }) =>
        matchesSearch(search, name, contact.name, contact.role, contact.email),
      ),
  })
  const table = useTable({
    features,
    columns,
    data: query.data ?? NO_CLIENTS,
    getRowId: (client) => client.id,
    initialState: { sorting: [{ id: 'name', desc: false }] },
    enableSortingRemoval: false,
  })

  const owing = query.data?.filter((client) => client.outstanding > 0) ?? []
  const owed = owing.reduce((sum, client) => sum + client.outstanding, 0)
  return (
    <PeoplePanel
      what="Clients"
      minHeight="min-h-83 sm:min-h-90"
      query={query}
      footer={
        query.data ? (
          <>
            <Strong>{formatMoney(owed)}</Strong> owed by {plural(owing.length, 'client')}
          </>
        ) : null
      }
    >
      <DataTable
        label="Clients"
        layout={columns.map((definition) => definition.meta ?? {})}
        isLoading={!query.data}
        skeletonRows={6}
        headers={table.getHeaderGroups()[0]!.headers.map((header) => ({
          id: header.id,
          sorted: header.column.getCanSort() ? header.column.getIsSorted() : undefined,
          content: <table.FlexRender header={header} />,
        }))}
        rows={table.getRowModel().rows.map((row) => ({
          id: row.id,
          cells: row
            .getAllCells()
            .map((cell) => ({ id: cell.id, content: <table.FlexRender cell={cell} /> })),
        }))}
      />
    </PeoplePanel>
  )
}
