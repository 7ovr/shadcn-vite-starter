import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'

import { renderRoute } from '@/lib/test-utils'

it('groups events by day and loads earlier ones until there are none', async () => {
  const user = userEvent.setup()
  await renderRoute('/activity')

  const today = await screen.findByRole('region', { name: /^Today/ })
  expect(within(today).getByText('Late Checkout Option')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Show Earlier' }))
  expect(await screen.findByText('16 events shown')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Show Earlier' }))

  expect(await screen.findByText('That is everything so far.')).toBeInTheDocument()
})
