import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'

import { DataTable } from '@/components/data-table'

it('gives loading rows one cell per column, so the heads keep their places', () => {
  render(
    <DataTable
      label="People"
      layout={[{}, { hideBelow: 'sm' }, { width: 'w-24' }]}
      headers={['name', 'role', 'tasks'].map((id) => ({ id, content: id }))}
      rows={[]}
      isLoading
      skeletonRows={4}
    />,
  )

  const table = screen.getByRole('table', { name: 'People' })
  expect(table).toHaveAttribute('aria-busy', 'true')
  const [, ...rows] = within(table).getAllByRole('row')
  expect(rows).toHaveLength(4)
  for (const row of rows) expect(within(row).getAllByRole('cell')).toHaveLength(3)
})
