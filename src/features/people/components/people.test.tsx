import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { http } from '@/integrations/axios'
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

  it('finds people and totals the ones it shows', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/people?view=team&access=["Admin"]')
    await screen.findByText('Milan Gray')
    expect(screen.queryByText('Oskar Nyholm')).not.toBeInTheDocument()

    await user.type(screen.getByRole('searchbox'), 'design lead')

    expect(await screen.findByText(/across 1 person/)).toBeInTheDocument()
    expect(router.state.location.search).toMatchObject({ search: 'design lead' })
  })

  it('keeps the search in place when the list fails to load', async () => {
    vi.spyOn(http, 'get').mockRejectedValue(new Error('Offline'))
    await renderRoute('/people')

    expect(await screen.findByText(/The clients could not load/)).toBeInTheDocument()
    expect(screen.getByRole('searchbox')).toBeInTheDocument()
  })
})
