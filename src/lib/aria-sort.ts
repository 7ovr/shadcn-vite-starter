// What aria-sort calls a column's order.
export function ariaSort(sorted: false | 'asc' | 'desc') {
  if (sorted === 'asc') return 'ascending' as const
  if (sorted === 'desc') return 'descending' as const
  return 'none' as const
}
