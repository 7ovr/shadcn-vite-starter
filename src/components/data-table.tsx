import { TableColGroup, type ColumnLayout } from '@/components/table-columns'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ariaSort } from '@/lib/aria-sort'

// Draws the rows of a TanStack table with fixed columns, or skeleton rows of the same height.
export function DataTable({
  label,
  layout,
  headers,
  rows,
  isLoading,
  isBusy = isLoading,
  skeletonRows,
}: {
  label: string
  layout: readonly ColumnLayout[]
  // `sorted` is left out for columns that cannot be sorted.
  headers: { id: string; sorted?: false | 'asc' | 'desc'; content: React.ReactNode }[]
  rows: {
    id: string
    isSelected?: boolean
    cells: { id: string; content: React.ReactNode }[]
  }[]
  isLoading: boolean
  isBusy?: boolean
  skeletonRows: number
}) {
  return (
    <Table layout="fixed" inset aria-label={label} aria-busy={isBusy}>
      <TableColGroup columns={layout} />
      <TableHeader>
        <TableRow>
          {headers.map((header, index) => (
            <TableHead
              key={header.id}
              hideBelow={layout[index]?.hideBelow}
              aria-sort={header.sorted === undefined ? undefined : ariaSort(header.sorted)}
            >
              {header.content}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading
          ? Array.from({ length: skeletonRows }, (_, row) => `loading-${row}`).map((key) => (
              <TableRow key={key}>
                <TableCell colSpan={layout.length}>
                  <div className="h-9">
                    <Skeleton fill />
                  </div>
                </TableCell>
              </TableRow>
            ))
          : rows.map((row) => (
              <TableRow key={row.id} data-state={row.isSelected ? 'selected' : undefined}>
                {row.cells.map((cell, index) => (
                  <TableCell key={cell.id} hideBelow={layout[index]?.hideBelow}>
                    {cell.content}
                  </TableCell>
                ))}
              </TableRow>
            ))}
      </TableBody>
    </Table>
  )
}
