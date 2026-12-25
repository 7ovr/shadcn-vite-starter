import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { bodyRows, renderRoute } from '@/lib/test-utils'

const rowOf = async (number: string) =>
  (await screen.findByText(`Invoice ${number}`)).closest<HTMLElement>('tr')!

describe('InvoiceTable', () => {
  it('pages through the invoices in the address', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/invoices')
    await rowOf('042')
    expect(screen.getByText('1-8')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Next Page' }))

    await rowOf('034')
    expect(router.state.location.search).toEqual({ page: 2 })
    expect(screen.getByText('9-16')).toBeInTheDocument()
  })

  it('reads the search, the filters and the order from the address', async () => {
    await renderRoute('/invoices?search=burslem&sort=amount&desc=false')

    await screen.findAllByText('Burslem')
    const amounts = bodyRows(screen.getByRole('table', { name: 'Invoices' })).map((row) =>
      Number(/\$([\d,]+)/.exec(row.textContent ?? '')?.[1]?.replace(',', '')),
    )
    expect(amounts.length).toBeGreaterThan(1)
    expect(amounts).toEqual(amounts.toSorted((a, b) => a - b))
    expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
  })

  it('starts from page one when the search changes, and offers a way out of no results', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/invoices?page=2')
    await rowOf('034')

    await user.type(screen.getByRole('searchbox'), 'zzz')
    expect(await screen.findByText('No Invoices Found')).toBeInTheDocument()
    expect(router.state.location.search).toEqual({ search: 'zzz' })

    await user.click(screen.getByRole('button', { name: 'Clear Filters' }))
    await rowOf('042')
    expect(router.state.location.search).toEqual({})
  })

  it('marks an invoice as paid and takes it back', async () => {
    const user = userEvent.setup()
    await renderRoute('/invoices')
    expect(await rowOf('042')).toHaveTextContent('Pending')

    await user.click(screen.getByRole('button', { name: 'Actions For Invoice 042' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Mark As Paid' }))
    await waitFor(async () => expect(await rowOf('042')).toHaveTextContent('Paid'))

    await user.click(await screen.findByRole('button', { name: 'Undo' }))
    await waitFor(async () => expect(await rowOf('042')).toHaveTextContent('Pending'))
  })

  it('pays the selected invoices together', async () => {
    const user = userEvent.setup()
    await renderRoute('/invoices')
    await rowOf('042')
    await user.click(screen.getByRole('checkbox', { name: 'Select Invoice 042' }))
    await user.click(screen.getByRole('checkbox', { name: 'Select Invoice 040' }))

    await user.click(screen.getByRole('button', { name: 'Mark As Paid' }))

    expect(await screen.findByText('2 Invoices Marked As Paid')).toBeInTheDocument()
    await waitFor(async () => expect(await rowOf('040')).toHaveTextContent('Paid'))
  })

  it('follows the address in the search field, after typing too', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/invoices?search=42')
    await rowOf('042')
    const field = screen.getByRole('searchbox')
    expect(field).toHaveValue('42')

    await user.clear(field)
    await user.type(field, 'tarset')
    await waitFor(() => expect(router.state.location.search).toEqual({ search: 'tarset' }))
    await act(() => router.navigate({ to: '/invoices', search: { search: 'hepple' } }))

    await waitFor(() => expect(field).toHaveValue('hepple'))
  })

  it('says when a page is past the last match', async () => {
    await renderRoute('/invoices?search=burslem&page=9')

    expect(await screen.findByRole('link', { name: 'Back To First Page' })).toHaveAttribute(
      'href',
      '/invoices?search=burslem',
    )
  })
})
