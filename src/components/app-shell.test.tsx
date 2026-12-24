import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { openCommandMenu, renderRoute } from '@/lib/test-utils'

describe('AppShell', () => {
  it('marks the section you are in, a board included', async () => {
    await renderRoute('/projects/byrness-booking-site')

    const nav = await screen.findByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { current: 'page' })).toHaveTextContent('Projects')
  })

  it('switches between projects', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/')

    await user.click(await screen.findByRole('button', { name: 'All Projects' }))
    await user.click(await screen.findByRole('menuitem', { name: /Hepple Tea/ }))

    expect(await screen.findByRole('heading', { level: 1, name: /Hepple Tea/ })).toBeInTheDocument()
    expect(router.state.location.pathname).toMatch(/^\/projects\/hepple/)
  })

  it('opens the command menu with the keyboard and goes to a project', async () => {
    const user = userEvent.setup()
    await renderRoute('/')

    const dialog = await openCommandMenu(user)
    await user.type(within(dialog).getByRole('combobox'), 'glanton{Enter}')

    expect(
      await screen.findByRole('heading', { level: 1, name: /Glanton Brewing/ }),
    ).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('changes the theme from the account menu', async () => {
    const user = userEvent.setup()
    await renderRoute('/')
    const wasDark = document.documentElement.classList.contains('dark')

    await user.click(await screen.findByRole('button', { name: 'Account' }))
    await user.click(await screen.findByRole('menuitem', { name: /Theme|Dark|Light/ }))

    expect(document.documentElement.classList.contains('dark')).toBe(!wasDark)
  })
})
