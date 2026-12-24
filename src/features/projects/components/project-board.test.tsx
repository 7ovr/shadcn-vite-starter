import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { renderRoute } from '@/lib/test-utils'

const lane = (name: RegExp) => screen.findByRole('region', { name })

async function openBoard() {
  await renderRoute('/projects/byrness-booking-site')
  await screen.findByRole('heading', { level: 1, name: 'Byrness House Booking Site' })
}

async function moveTo(user: ReturnType<typeof userEvent.setup>, task: string, target: string) {
  await user.click(screen.getByRole('button', { name: task }))
  const dialog = await screen.findByRole('dialog', { name: task })
  await user.click(within(dialog).getByRole('combobox', { name: 'Lane' }))
  await user.click(await screen.findByRole('option', { name: target }))
}

describe('ProjectBoard', () => {
  it('signs a task off for the client', async () => {
    const user = userEvent.setup()
    await openBoard()

    await user.click(screen.getByRole('button', { name: 'Approve Confirm The Room Rates' }))

    expect(
      await within(await lane(/Signed Off/)).findByRole('button', {
        name: 'Confirm The Room Rates',
      }),
    ).toBeInTheDocument()
  })

  it('moves a task to another lane from its details', async () => {
    const user = userEvent.setup()
    await openBoard()

    await moveTo(user, 'Write The Spring Offers Page', 'In Progress')
    await user.keyboard('{Escape}')

    expect(
      await within(await lane(/In Progress/)).findByRole('button', {
        name: 'Write The Spring Offers Page',
      }),
    ).toBeInTheDocument()
  })

  it('puts a task back and says why when the server refuses the move', async () => {
    const user = userEvent.setup()
    await openBoard()

    await moveTo(user, 'Connect Room Availability', 'Signed Off')

    expect(
      await screen.findByText('Finish its checklist before the client signs it off.'),
    ).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(async () =>
      expect(
        within(await lane(/To Do/)).getByRole('button', { name: 'Connect Room Availability' }),
      ).toBeInTheDocument(),
    )
  })

  it('ticks a step on the card', async () => {
    const user = userEvent.setup()
    await openBoard()

    const step = screen.getByRole('checkbox', { name: 'Confirmation Email' })
    await user.click(step)

    await waitFor(() => expect(step).toBeChecked())
  })
})
