import { CanceledError } from 'axios'
import { describe, expect, it } from 'vitest'

import type { InvoicePage } from '@/features/invoices/lib/types'
import type { Project } from '@/features/projects/lib/types'
import type { Revenue } from '@/features/revenue/lib/types'
import { http } from '@/integrations/axios'

const byrness = () => http.get<Project>('/projects/byrness-booking-site').then((r) => r.data)
const invoices = (params: object) =>
  http
    .get<InvoicePage>('/invoices', { params: { page: 1, size: 8, ...params } })
    .then((r) => r.data)

describe('fake API', () => {
  it('answers an unknown path with a 404', async () => {
    await expect(http.get('/projects/nope')).rejects.toMatchObject({ response: { status: 404 } })
    await expect(http.get('/nothing-here')).rejects.toMatchObject({ response: { status: 404 } })
  })

  it('stops a request that was aborted', async () => {
    const controller = new AbortController()
    const request = http.get('/projects', { signal: controller.signal })
    controller.abort()
    await expect(request).rejects.toBeInstanceOf(CanceledError)
  })

  it('keeps a change for the next request', async () => {
    const task = (await byrness()).tasks.find((item) => item.lane === 'todo')!
    await http.patch(`/projects/byrness-booking-site/tasks/${task.id}`, {
      lane: 'progress',
      position: 0,
    })
    const first = (await byrness()).tasks.find((item) => item.lane === 'progress')
    expect(first?.id).toBe(task.id)
  })

  it('refuses to sign off a task with open steps', async () => {
    const task = (await byrness()).tasks.find((item) => item.steps.some((step) => !step.isDone))!
    await expect(
      http.patch(`/projects/byrness-booking-site/tasks/${task.id}`, { lane: 'done', position: 0 }),
    ).rejects.toMatchObject({ response: { status: 409 } })
  })

  it('searches, filters, sorts and pages invoices', async () => {
    expect((await invoices({ search: 'byrness' })).invoices.map((row) => row.number)).toEqual([
      '042',
      '041',
    ])
    const overdue = await invoices({ status: ['Overdue'] })
    expect(overdue.invoices.every((row) => row.status === 'Overdue')).toBe(true)
    const [largest, next] = (await invoices({ sort: 'amount', desc: true })).invoices
    expect(largest!.amount).toBeGreaterThanOrEqual(next!.amount)
    expect((await invoices({ page: 2 })).invoices[0]!.id).not.toBe(
      (await invoices({ page: 1 })).invoices[0]!.id,
    )
  })

  it('numbers a new invoice and counts it as outstanding', async () => {
    const before = await invoices({})
    const { data } = await http.post('/invoices', {
      clientId: 'byrness',
      projectId: 'byrness-booking-site',
      termDays: 14,
      method: 'Card',
      lines: [{ description: 'Late Checkout Option', hours: 6, rate: 90 }],
    })
    expect(data).toMatchObject({ number: '043', amount: 540, status: 'Pending' })
    expect((await invoices({})).outstanding).toBe(before.outstanding + 540)
  })

  it('reports the same paid money by month as the invoices hold', async () => {
    const { data } = await http.get<Revenue>('/revenue')
    const paid = await invoices({ status: ['Paid'], size: 100 })
    const inRange = paid.invoices.filter((row) => row.paidOn!.slice(0, 7) >= data.months[0]!)
    expect(data.months).toHaveLength(12)
    expect(data.entries.reduce((sum, entry) => sum + entry.paid, 0)).toBe(
      inRange.reduce((sum, row) => sum + row.amount, 0),
    )
  })
})

const paid = async () => {
  const { data } = await http.get('/activity')
  return data.events.some(
    (event: { type: string; invoice?: string }) => event.type === 'paid' && event.invoice === '042',
  )
}

it('adds a payment to the activity, and takes it out on undo', async () => {
  await http.patch('/invoices', { ids: ['invoice-42'], isPaid: true })
  expect(await paid()).toBe(true)
  await http.patch('/invoices', { ids: ['invoice-42'], isPaid: false })
  expect(await paid()).toBe(false)
})
