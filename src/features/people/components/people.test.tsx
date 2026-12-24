import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { bodyRows, renderRoute } from '@/lib/test-utils'

describe('People', () => {
  it('sorts the clients by what they owe', async () => {
    const user = userEvent.setup()
    await renderRoute('/people')
    await screen.findByText('Hepple Tea')

    await user.click(screen.getByRole('button', { name: 'Owed' }))

    const [first] = bodyRows(screen.getByRole('table', { name: 'Clients' }))
    expect(within(first!).getByText('Hepple Tea')).toBeInTheDocument()
  })

  it('switches to the team, and the address says so', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/people')

    await user.click(await screen.findByRole('link', { name: 'Team' }))

    expect(await screen.findByText('Milan Gray')).toBeInTheDocument()
    expect(router.state.location.search).toEqual({ view: 'team' })
  })
})
