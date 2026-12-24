import { expect, it } from 'vitest'

import { summarize } from '@/features/revenue/lib/summary'
import type { Revenue } from '@/features/revenue/lib/types'

const REVENUE: Revenue = {
  months: ['2026-10', '2026-11', '2026-12'],
  clients: [],
  entries: [
    { month: '2026-10', clientId: 'a', billed: 900, paid: 0 },
    { month: '2026-11', clientId: 'a', billed: 100, paid: 900 },
    { month: '2026-11', clientId: 'b', billed: 300, paid: 50 },
    { month: '2026-12', clientId: 'b', billed: 0, paid: 250 },
  ],
}

it('adds up every client by month and finds the best month', () => {
  expect(summarize(REVENUE, { monthCount: 12 })).toEqual({
    paid: 1200,
    billed: 1300,
    bestMonth: 'Nov',
    points: [
      { month: 'Oct', billed: 900, paid: 0, isBest: false },
      { month: 'Nov', billed: 400, paid: 950, isBest: true },
      { month: 'Dec', billed: 0, paid: 250, isBest: false },
    ],
  })
})

it('narrows to one client and the last months', () => {
  const summary = summarize(REVENUE, { monthCount: 2, clientId: 'b' })
  expect(summary).toMatchObject({ paid: 300, billed: 300, bestMonth: 'Dec' })
  expect(summary.points).toHaveLength(2)
})

it('has no best month without a payment', () => {
  expect(summarize({ ...REVENUE, entries: [] }, { monthCount: 12 }).bestMonth).toBeUndefined()
})
