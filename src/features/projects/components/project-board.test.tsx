import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import type { Task } from '@/features/projects/lib/types'
import { http } from '@/integrations/axios'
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

  it('sends two quick changes in order, so the first answer cannot undo the second', async () => {
    const user = userEvent.setup()
    await openBoard()
    const patch = vi.spyOn(http, 'patch')
    let answer: (() => void) | undefined
    const first = new Promise<void>((resolve) => {
      answer = resolve
    })
    const send = http.patch.bind(http)
    patch.mockImplementationOnce(async (...args) => {
      await first
      patch.mockRestore()
      return send(...args)
    })

    await user.click(screen.getByRole('checkbox', { name: 'Forest Rooms' }))
    await user.click(screen.getByRole('checkbox', { name: 'Phone Layout' }))
    expect(patch).toHaveBeenCalledTimes(1)
    answer?.()

    await waitFor(async () => {
      const { data } = await http.get('/projects/byrness-booking-site')
      const task = data.tasks.find((item: Task) => item.title === 'Design The Room Pages')
      expect(task.steps.every((step: { isDone: boolean }) => step.isDone)).toBe(true)
    })
    expect(screen.getByRole('checkbox', { name: 'Phone Layout' })).toBeChecked()
  })

  it('keeps the focus on a card that was approved', async () => {
    const user = userEvent.setup()
    await openBoard()

    await user.click(screen.getByRole('button', { name: 'Approve Confirm The Room Rates' }))

    const done = await lane(/Signed Off/)
    await waitFor(() =>
      expect(within(done).getByRole('button', { name: 'Confirm The Room Rates' })).toHaveFocus(),
    )
  })
})
