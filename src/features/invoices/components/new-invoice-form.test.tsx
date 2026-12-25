import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { renderRoute } from '@/lib/test-utils'

type User = ReturnType<typeof userEvent.setup>

async function choose(user: User, label: string, option: string) {
  const field = screen.getByRole('combobox', { name: label })
  await waitFor(() => expect(field).toBeEnabled())
  await user.click(field)
  await user.click(await screen.findByRole('option', { name: option }))
}

describe('NewInvoiceForm', () => {
  it('previews the invoice, sends it and shows it in the list', async () => {
    const user = userEvent.setup()
    const { router } = await renderRoute('/invoices/new')
    await screen.findByRole('heading', { level: 1, name: 'New Invoice' })

    await choose(user, 'Client', 'Byrness House')
    await choose(user, 'Project', 'Booking Site')
    await user.click(screen.getByRole('textbox', { name: 'Description' }))
    await user.paste('Late Checkout Option')
    await user.type(screen.getByRole('textbox', { name: 'Hours' }), '6')
    await user.type(screen.getByRole('textbox', { name: 'Rate' }), '90')

    const preview = screen.getByRole('article', { name: 'Invoice Preview' })
    expect(within(preview).getAllByText('$540')).toHaveLength(2)
    expect(within(preview).getByText('signe@byrness.example')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Send Invoice' }))

    expect(await screen.findByText('Invoice 043 Sent')).toBeInTheDocument()
    await waitFor(() => expect(router.state.location.pathname).toBe('/invoices'))
    expect(await screen.findByText('Invoice 043')).toBeInTheDocument()
  })

  it('says what is missing and focuses the first field', async () => {
    const user = userEvent.setup()
    await renderRoute('/invoices/new')
    await screen.findByRole('heading', { level: 1, name: 'New Invoice' })
    const client = screen.getByRole('combobox', { name: 'Client' })
    await waitFor(() => expect(client).toBeEnabled())

    await user.click(screen.getByRole('button', { name: 'Send Invoice' }))

    expect(await screen.findByText('Choose a client.')).toBeInTheDocument()
    expect(screen.getByText('Describe the work.')).toBeInTheDocument()
    await waitFor(() => expect(client).toHaveFocus())
  })

  it('clears the project when the client changes', async () => {
    const user = userEvent.setup()
    await renderRoute('/invoices/new')
    await screen.findByRole('heading', { level: 1, name: 'New Invoice' })
    await choose(user, 'Client', 'Byrness House')
    await choose(user, 'Project', 'Booking Site')

    await choose(user, 'Client', 'Hepple Tea')

    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: 'Project' })).toHaveTextContent(
        'Choose A Project',
      ),
    )
  })

  it('adds and removes lines, and keeps at least one', async () => {
    const user = userEvent.setup()
    await renderRoute('/invoices/new')
    await screen.findByRole('heading', { level: 1, name: 'New Invoice' })
    expect(screen.getByRole('button', { name: 'Remove Line 1' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Add Line' }))
    await user.type(screen.getAllByRole('textbox', { name: 'Description' })[1]!, 'Gift Cards')
    await user.click(screen.getByRole('button', { name: 'Remove Line 1' }))

    expect(screen.getByRole('textbox', { name: 'Description' })).toHaveValue('Gift Cards')
  })
})
