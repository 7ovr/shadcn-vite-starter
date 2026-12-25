import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { http } from '@/integrations/axios'
import { renderRoute } from '@/lib/test-utils'

describe('router', () => {
  it.each([
    ['/', 'Projects', 'Projects - Malham'],
    ['/projects/byrness-booking-site', 'Byrness House Booking Site', null],
    ['/invoices', 'Invoices', 'Invoices - Malham'],
    ['/invoices/new', 'New Invoice', 'New Invoice - Malham'],
    ['/activity', 'Activity', 'Activity - Malham'],
    ['/people', 'People', 'People - Malham'],
    ['/revenue', 'Revenue', 'Revenue - Malham'],
  ])('renders %s with one heading, a title and a description', async (path, heading, title) => {
    await renderRoute(path)

    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    await waitFor(() => expect(document.title).toBe(title ?? `${heading} - Malham`))
    const description = document.querySelector('meta[name="description"]')?.getAttribute('content')
    expect(description?.length).toBeGreaterThan(40)
  })

  it('shows the not found page inside the shell, with a way back', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/does-not-exist')

    expect(await screen.findByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Back To Projects' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Projects' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })

  it('says when a project does not exist', async () => {
    await renderRoute('/projects/nothing-here')

    expect(await screen.findByRole('heading', { name: 'Project Not Found' })).toBeInTheDocument()
  })

  it.each([
    ['/does-not-exist', 'Page Not Found - Malham'],
    ['/projects/nothing-here', 'Project Not Found - Malham'],
  ])('titles %s "%s"', async (path, title) => {
    await renderRoute(path)

    await waitFor(() => expect(document.title).toBe(title))
  })

  it('does not call a project that failed to load missing', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(http, 'get').mockRejectedValue(new Error('Offline'))
    await renderRoute('/projects/byrness-booking-site')

    expect(await screen.findByRole('heading', { name: 'Something Went Wrong' })).toBeVisible()
    expect(document.title).toBe('Project - Malham')
  })
})
