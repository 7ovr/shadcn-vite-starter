import { useQuery } from '@tanstack/react-query'
import { Link, getRouteApi } from '@tanstack/react-router'
import {
  createColumnHelper,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type RowSelectionState,
} from '@tanstack/react-table'
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleDashedIcon,
  EllipsisIcon,
  FolderIcon,
  PlusIcon,
  SearchXIcon,
  WalletIcon,
  XIcon,
} from 'lucide-react'
import { useState } from 'react'

import { ClientLogo } from '@/components/client-logo'
import { DataTable } from '@/components/data-table'
import { LoadError } from '@/components/load-error'
import { PageHeader } from '@/components/page-header'
import { MediaPlaceholder, Placeholder, TextPlaceholder } from '@/components/placeholder'
import { SectionState } from '@/components/state-view'
import { FacetFilter, SearchField, SortHeader } from '@/components/table-tools'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { invoiceListOptions, usePayInvoices } from '@/features/invoices/api/queries'
import {
  InvoiceStatusBadge,
  InvoiceStatusIcon,
} from '@/features/invoices/components/invoice-status'
import type { InvoiceSearch } from '@/features/invoices/lib/search'
import {
  METHODS,
  PAGE_SIZE,
  STATUSES,
  type Invoice,
  type InvoicePage,
  type InvoiceSort,
} from '@/features/invoices/lib/types'
import { formatFullDay, formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

const route = getRouteApi('/invoices/')

const features = tableFeatures({ rowSelectionFeature, rowSortingFeature })

const column = createColumnHelper<typeof features, Invoice>()

const columns = column.columns([
  column.display({
    id: 'select',
    meta: { width: 'w-12', hideBelow: 'sm', skeleton: <Placeholder className="size-4" /> },
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllRowsSelected()}
        indeterminate={table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()}
        onCheckedChange={(isChecked) => table.toggleAllRowsSelected(isChecked === true)}
        aria-label="Select Every Invoice On This Page"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(isChecked) => row.toggleSelected(isChecked === true)}
        aria-label={`Select Invoice ${row.original.number}`}
      />
    ),
  }),
  column.accessor('client', {
    sortDescFirst: false,
    header: ({ column: self }) => <SortHeader column={self}>Client</SortHeader>,
    meta: { skeleton: <MediaPlaceholder shape="logo" /> },
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-3 max-sm:gap-2">
        <ClientLogo client={row.original.client} size="lg" />
        <div className="min-w-0">
          <p className="truncate font-medium">{row.original.client.name}</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <span className="sm:hidden">
              <InvoiceStatusIcon status={row.original.status} />
            </span>
            <span className="truncate">Invoice {row.original.number}</span>
          </p>
        </div>
      </div>
    ),
  }),
  column.accessor('project', {
    enableSorting: false,
    header: 'Project',
    meta: { width: 'w-52', hideBelow: 'lg', skeleton: <TextPlaceholder className="w-36" /> },
    cell: (info) => (
      <span className="block truncate text-muted-foreground" title={info.getValue()}>
        {info.getValue()}
      </span>
    ),
  }),
  column.accessor('method', {
    enableSorting: false,
    header: 'Method',
    meta: { width: 'w-32', hideBelow: 'lg', skeleton: <TextPlaceholder className="w-20" /> },
    cell: (info) => <span className="text-muted-foreground">{info.getValue()}</span>,
  }),
  column.accessor('dueOn', {
    id: 'due',
    sortDescFirst: false,
    header: ({ column: self }) => <SortHeader column={self}>Due</SortHeader>,
    meta: { width: 'w-32', hideBelow: 'sm', skeleton: <TextPlaceholder className="w-20" /> },
    cell: (info) => <span className="text-muted-foreground">{formatFullDay(info.getValue())}</span>,
  }),
  column.accessor('status', {
    enableSorting: false,
    header: 'Status',
    meta: {
      width: 'w-28',
      hideBelow: 'sm',
      skeleton: <Placeholder className="h-5 w-18 rounded-full" />,
    },
    cell: (info) => (
      <span className="flex">
        <InvoiceStatusBadge status={info.getValue()} />
      </span>
    ),
  }),
  column.accessor('amount', {
    sortDescFirst: true,
    header: ({ column: self }) => (
      <SortHeader column={self} align="end">
        Amount
      </SortHeader>
    ),
    meta: { width: 'w-24', skeleton: <TextPlaceholder className="ml-auto w-12" /> },
    cell: (info) => (
      <span className="block text-right font-medium tabular-nums">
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
        <RowActions invoice={row.original} />
      </div>
    ),
  }),
])

const COLUMN_LAYOUT = columns.map((definition) => definition.meta ?? {})

const NO_ROWS: Invoice[] = []

export function InvoiceTable() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const query = useQuery(invoiceListOptions(search))
  const page = search.page ?? 1
  const [selection, setSelection] = useState<RowSelectionState>({})
  const payInvoices = usePayInvoices()

  // Any new question starts from page one, and does not add a step to the browser history.
  function ask(change: InvoiceSearch) {
    setSelection({})
    void navigate({
      search: (previous) => ({ ...previous, ...change, page: undefined }),
      replace: true,
      resetScroll: false,
    })
  }

  const sorting = [{ id: search.sort ?? 'number', desc: search.desc ?? true }]
  const table = useTable({
    features,
    columns,
    data: query.data?.invoices ?? NO_ROWS,
    getRowId: (invoice) => invoice.id,
    // The API sorts, filters and pages; the table only draws what comes back.
    manualSorting: true,
    enableSortingRemoval: false,
    state: { sorting, rowSelection: selection },
    onRowSelectionChange: setSelection,
    onSortingChange: (updater) => {
      const [next] = typeof updater === 'function' ? updater(sorting) : updater
      if (next) ask({ sort: next.id as InvoiceSort, desc: next.desc })
    },
  })

  const selected = table.getSelectedRowModel().rows.map((row) => row.original)
  const openIds = selected.filter((invoice) => invoice.status !== 'Paid').map(({ id }) => id)
  const isFiltered = Boolean(search.search || search.status?.length || search.method?.length)
  // Nothing matches, as opposed to a page past the last match.
  const isNoMatch = isFiltered && query.data?.total === 0
  const reset = () => ask({ search: undefined, status: undefined, method: undefined })

  return (
    <>
      <PageHeader title="Invoices">
        <Link to="/invoices/new" className={buttonVariants()}>
          <PlusIcon aria-hidden="true" />
          New Invoice
        </Link>
      </PageHeader>
      <div className="mt-6 overflow-hidden rounded-xl border">
        <div className="flex min-h-13 flex-wrap items-center gap-2 px-4 py-2.5">
          {selected.length > 0 ? (
            <>
              <p role="status" className="mr-1 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{selected.length}</span> Selected
              </p>
              <Button
                variant="secondary"
                disabled={openIds.length === 0}
                onClick={() => {
                  payInvoices({ ids: openIds, isPaid: true })
                  setSelection({})
                }}
              >
                <CheckIcon aria-hidden="true" />
                Mark As Paid
              </Button>
              <div className="-mr-2.5 ml-auto">
                <Button variant="ghost" onClick={() => setSelection({})}>
                  Clear
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="w-full sm:w-60">
                <SearchField
                  label="Search Invoices By Client, Project Or Number"
                  value={search.search ?? ''}
                  onChange={(value) => ask({ search: value || undefined })}
                />
              </div>
              <FacetFilter
                label="Status"
                icon={CircleDashedIcon}
                options={STATUSES}
                selected={search.status ?? []}
                onChange={(status) => ask({ status: status.length ? status : undefined })}
              />
              <FacetFilter
                label="Method"
                icon={WalletIcon}
                options={METHODS}
                selected={search.method ?? []}
                onChange={(method) => ask({ method: method.length ? method : undefined })}
              />
              {/* Wide screens keep its place, small phones have no room to spare. */}
              <div className={cn(!isFiltered && 'max-sm:hidden sm:invisible')}>
                <Button variant="destructive" onClick={reset}>
                  <XIcon aria-hidden="true" />
                  Reset
                </Button>
              </div>
            </>
          )}
        </div>

        {/* As tall as a full page, so searching and paging never move the footer. */}
        <div className="flex min-h-116.5 flex-col border-t">
          {query.isError && !query.data ? (
            <LoadError what="The invoices" query={query} />
          ) : query.data?.invoices.length === 0 ? (
            <SectionState
              icon={SearchXIcon}
              title="No Invoices Found"
              description={
                isNoMatch
                  ? 'Nothing matches this search and these filters. Try a client, a project or an invoice number.'
                  : 'This page is past the last invoice.'
              }
              action={
                isNoMatch ? (
                  <Button onClick={reset}>Clear Filters</Button>
                ) : (
                  <Link
                    from="/invoices/"
                    to="/invoices"
                    search={(previous) => ({ ...previous, page: undefined })}
                    className={buttonVariants()}
                  >
                    Back To First Page
                  </Link>
                )
              }
            />
          ) : (
            <div
              className={cn(
                'transition-opacity duration-200',
                query.isPlaceholderData && 'opacity-60 delay-150',
              )}
            >
              <DataTable
                label="Invoices"
                layout={COLUMN_LAYOUT}
                isLoading={!query.data}
                isBusy={query.isFetching}
                skeletonRows={PAGE_SIZE}
                headers={table.getHeaderGroups()[0]!.headers.map((header) => ({
                  id: header.id,
                  sorted: header.column.getCanSort() ? header.column.getIsSorted() : undefined,
                  content: <table.FlexRender header={header} />,
                }))}
                rows={table.getRowModel().rows.map((row) => ({
                  id: row.id,
                  isSelected: row.getIsSelected(),
                  cells: row
                    .getAllCells()
                    .map((cell) => ({ id: cell.id, content: <table.FlexRender cell={cell} /> })),
                }))}
              />
            </div>
          )}
        </div>
        <InvoiceFooter data={query.data} isLoading={query.isPending} page={page} />
      </div>
    </>
  )
}

function RowActions({ invoice }: { invoice: Invoice }) {
  const payInvoices = usePayInvoices()
  const isPaid = invoice.status === 'Paid'
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions For Invoice ${invoice.number}`}
          >
            <EllipsisIcon aria-hidden="true" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" size="sm">
        <DropdownMenuItem onClick={() => payInvoices({ ids: [invoice.id], isPaid: !isPaid })}>
          {isPaid ? <CircleDashedIcon aria-hidden="true" /> : <CheckIcon aria-hidden="true" />}
          {isPaid ? 'Mark As Unpaid' : 'Mark As Paid'}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/invoices" search={{ search: invoice.client.name }} />}>
          <FolderIcon aria-hidden="true" />
          Only {invoice.client.name}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function InvoiceFooter({
  data,
  isLoading,
  page,
}: {
  data: InvoicePage | undefined
  isLoading: boolean
  page: number
}) {
  const total = data?.total ?? 0
  const first = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const last = Math.min(total, page * PAGE_SIZE)
  return (
    <div className="flex min-h-13 flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5 text-sm">
      {data ? (
        <div className="flex items-center gap-2.5">
          {data.overdueClients.length > 0 ? (
            <div className="flex -space-x-1.5">
              {data.overdueClients.map((client) => (
                <ClientLogo key={client.id} client={client} size="md" isRinged />
              ))}
            </div>
          ) : null}
          <p className="text-muted-foreground">
            <span className="font-medium text-foreground">{formatMoney(data.outstanding)}</span>{' '}
            outstanding
            {data.overdue > 0 ? (
              <>
                , <span className="font-medium text-destructive">{formatMoney(data.overdue)}</span>{' '}
                overdue
              </>
            ) : null}
          </p>
        </div>
      ) : isLoading ? (
        <>
          <TextPlaceholder className="h-6 w-60" />
          <div className="ml-auto flex h-7 items-center">
            <TextPlaceholder className="w-28" />
          </div>
        </>
      ) : null}
      {total > 0 && first <= total ? (
        <nav aria-label="Invoice Pages" className="-mr-1.5 ml-auto flex items-center gap-1">
          <p aria-live="polite" className="mr-2 text-muted-foreground">
            <span className="font-medium text-foreground">
              {first}-{last}
            </span>{' '}
            of {total}
          </p>
          <PageLink page={page - 1} isOff={page <= 1} label="Previous Page">
            <ChevronLeftIcon aria-hidden="true" />
          </PageLink>
          <PageLink page={page + 1} isOff={last >= total} label="Next Page">
            <ChevronRightIcon aria-hidden="true" />
          </PageLink>
        </nav>
      ) : null}
    </div>
  )
}

// A link, so hovering it preloads that page. At either end there is nowhere to go.
function PageLink({
  page,
  isOff,
  label,
  children,
}: {
  page: number
  isOff: boolean
  label: string
  children: React.ReactNode
}) {
  if (isOff)
    return (
      <Button variant="ghost" size="icon-sm" disabled aria-label={label}>
        {children}
      </Button>
    )
  return (
    <Link
      from="/invoices/"
      to="/invoices"
      search={(previous) => ({ ...previous, page: page > 1 ? page : undefined })}
      resetScroll={false}
      aria-label={label}
      className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
    >
      {children}
    </Link>
  )
}
