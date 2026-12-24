import { useQuery } from '@tanstack/react-query'
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'

import { DataTable } from '@/components/data-table'
import { Face } from '@/components/face'
import { LoadError } from '@/components/load-error'
import { SortHeader } from '@/components/table-tools'
import { Badge } from '@/components/ui/badge'
import { teamOptions } from '@/features/people/api/queries'
import type { Member } from '@/features/people/lib/types'
import { timeAgo, toDay } from '@/lib/days'
import { formatDay } from '@/lib/format'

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
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-3">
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
    meta: { width: 'w-64', hideBelow: 'lg' },
    cell: (info) => <span className="text-muted-foreground">{info.getValue()}</span>,
  }),
  column.accessor('access', {
    enableSorting: false,
    header: 'Access',
    meta: { width: 'w-28', hideBelow: 'sm' },
    cell: (info) => (
      <Badge variant={info.getValue() === 'Editor' ? 'outline' : 'secondary'}>
        {info.getValue()}
      </Badge>
    ),
  }),
  column.accessor('lastActiveAt', {
    sortFn: 'basic',
    sortDescFirst: true,
    header: ({ column: self }) => <SortHeader column={self}>Last Active</SortHeader>,
    meta: { width: 'w-32', hideBelow: 'sm' },
    cell: (info) => {
      const at = info.getValue()
      const day = toDay(new Date(at))
      return (
        <span className="text-muted-foreground tabular-nums">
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
        Open Tasks
      </SortHeader>
    ),
    meta: { width: 'w-28' },
    cell: (info) => (
      <span className="block text-right font-medium tabular-nums">{info.getValue()}</span>
    ),
  }),
])

const NO_MEMBERS: Member[] = []

export function TeamTable() {
  const query = useQuery(teamOptions())
  const table = useTable({
    features,
    columns,
    data: query.data ?? NO_MEMBERS,
    getRowId: (member) => member.id,
    enableSortingRemoval: false,
  })

  if (query.isError) return <LoadError what="The team" query={query} />
  return (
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
  )
}
