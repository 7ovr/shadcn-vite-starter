import { expect, it } from 'vitest'

import { dayLabel, groupByDay } from '@/features/activity/lib/days'
import type { ActivityEvent } from '@/features/activity/lib/types'

const NOW = new Date(2026, 11, 24, 15, 0)
const at = (day: number, hour: number) =>
  ({ id: `${day}-${hour}`, at: new Date(2026, 11, day, hour).toISOString() }) as ActivityEvent

it('groups events by the day they happened on', () => {
  const groups = groupByDay([at(24, 14), at(24, 9), at(23, 18)])
  expect(groups.map((group) => [group.day, group.events.length])).toEqual([
    ['2026-12-24', 2],
    ['2026-12-23', 1],
  ])
})

it('names today and yesterday, and dates the rest', () => {
  expect(dayLabel('2026-12-24', NOW)).toBe('Today')
  expect(dayLabel('2026-12-23', NOW)).toBe('Yesterday')
  expect(dayLabel('2026-12-20', NOW)).toBe('Sunday')
})
