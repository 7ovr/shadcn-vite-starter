import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'

import { bodyRows, renderRoute } from '@/lib/test-utils'

it('shows half a year for one client, and keeps both in the address', async () => {
  const user = userEvent.setup()
  const { router } = await renderRoute('/revenue')
  const table = await screen.findByRole('table', { name: 'Paid And Billed By Month' })
  expect(bodyRows(table)).toHaveLength(12)

  await user.click(screen.getByRole('combobox', { name: 'Range' }))
  await user.click(await screen.findByRole('option', { name: '6 Months' }))
  await waitFor(() => expect(bodyRows(table)).toHaveLength(6))

  await user.click(screen.getByRole('combobox', { name: 'Client' }))
  await user.click(await screen.findByRole('option', { name: 'Byrness House' }))

  await waitFor(() =>
    expect(router.state.location.search).toEqual({ client: 'byrness', months: 6 }),
  )
  expect(await screen.findByText('$1,200', { selector: 'p' })).toBeInTheDocument()
})
