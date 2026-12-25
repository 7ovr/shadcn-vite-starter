import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { KeyRoundIcon, MailIcon } from 'lucide-react'

import { DataTable } from '@/components/data-table'
import { Face } from '@/components/face'
import { MediaPlaceholder, Placeholder, TextPlaceholder } from '@/components/placeholder'
import { Strong } from '@/components/strong'
import { FacetFilter, SortHeader } from '@/components/table-tools'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { teamOptions } from '@/features/people/api/queries'
import { PeoplePanel } from '@/features/people/components/people-panel'
import { matchesSearch } from '@/features/people/lib/search'
import { ACCESS_LEVELS, type Member } from '@/features/people/lib/types'
import { timeAgo, toDay } from '@/lib/days'
import { formatDay, plural } from '@/lib/format'

const route = getRouteApi('/people')

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { text: sortFn_text, basic: sortFn_basic },
})

const column = createColumnHelper<typeof features, Member>()

const columns = column.columns([
  column.accessor('name', {
    sortFn: 'text',
    header: ({ column: self }) => <SortHeader column={self}>Member</SortHeader>,
    meta: { skeleton: <MediaPlaceholder shape="photo" /> },
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-3 max-sm:gap-2">
        <Face person={row.original} />
        <div className="min-w-0">
          <p className="truncate font-medium">{row.original.name}</p>
          <p className="truncate text-xs text-muted-foreground">{row.original.role}</p>
        </div>
      </div>
    ),
  }),
  column.accessor('email', {
    enableSorting: false,
    header: 'Email',
    meta: { width: 'w-64', hideBelow: 'lg', skeleton: <TextPlaceholder className="w-36" /> },
    cell: (info) => <span className="text-muted-foreground">{info.getValue()}</span>,
  }),
  column.accessor('access', {
    enableSorting: false,
    header: 'Access',
    meta: {
      width: 'w-28',
      hideBelow: 'sm',
      skeleton: <Placeholder className="h-5 w-14 rounded-full" />,
    },
    cell: (info) => (
      <span className="flex">
        <Badge variant={info.getValue() === 'Editor' ? 'outline' : 'secondary'}>
          {info.getValue()}
        </Badge>
      </span>
    ),
  }),
  column.accessor('lastActiveAt', {
    sortFn: 'basic',
    sortDescFirst: true,
    header: ({ column: self }) => <SortHeader column={self}>Last Active</SortHeader>,
    meta: { width: 'w-32', hideBelow: 'sm', skeleton: <TextPlaceholder className="w-16" /> },
    cell: (info) => {
      const at = info.getValue()
      const day = toDay(new Date(at))
      return (
        <span className="text-muted-foreground">
          {day === toDay() ? timeAgo(at) : formatDay(day)}
        </span>
      )
    },
  }),
  column.accessor('openTasks', {
    sortFn: 'basic',
    sortDescFirst: true,
    header: ({ column: self }) => (
      <SortHeader column={self} align="end">
        <span>
          <span className="max-sm:sr-only">Open </span>Tasks
        </span>
      </SortHeader>
    ),
    meta: { width: 'w-28 max-sm:w-18', skeleton: <TextPlaceholder className="ml-auto w-4" /> },
    cell: (info) => (
      <span className="block text-right font-medium tabular-nums">{info.getValue()}</span>
    ),
  }),
  column.display({
    id: 'actions',
    header: () => <span className="sr-only">Actions</span>,
    meta: { width: 'w-14 max-sm:w-13' },
    cell: ({ row }) => (
      <div className="-mr-1.5 flex justify-end">
        <a
          href={`mailto:${row.original.email}`}
          aria-label={`Email ${row.original.name}`}
          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        >
          <MailIcon aria-hidden="true" />
        </a>
      </div>
    ),
  }),
])

const NO_MEMBERS: Member[] = []

export function TeamTable() {
  const { search, access } = route.useSearch()
  const navigate = route.useNavigate()
  const query = useQuery({
    ...teamOptions(),
    select: (team) =>
      team.filter(
        (member) =>
          (!access?.length || access.includes(member.access)) &&
          matchesSearch(search, member.name, member.role, member.email),
      ),
  })
  const table = useTable({
    features,
    columns,
    data: query.data ?? NO_MEMBERS,
    getRowId: (member) => member.id,
    enableSortingRemoval: false,
  })

  const openTasks = query.data?.reduce((sum, member) => sum + member.openTasks, 0) ?? 0
  return (
    <PeoplePanel
      what="Members"
      minHeight="min-h-116.5"
      filters={
        <FacetFilter
          label="Access"
          icon={KeyRoundIcon}
          options={ACCESS_LEVELS}
          selected={access ?? []}
          onChange={(next) =>
            void navigate({
              search: (previous) => ({ ...previous, access: next.length ? next : undefined }),
              replace: true,
              resetScroll: false,
            })
          }
        />
      }
      query={query}
      footer={
        query.data ? (
          <>
            <Strong>{plural(openTasks, 'open task')}</Strong> across{' '}
            {plural(query.data.length, 'person', 'people')}
          </>
        ) : null
      }
    >
      <DataTable
        label="Team"
        layout={columns.map((definition) => definition.meta ?? {})}
        isLoading={!query.data}
        skeletonRows={8}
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
