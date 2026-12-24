import { describe, expect, it } from 'vitest'

import { addDays, timeAgo } from '@/lib/days'

const NOW = new Date(2026, 11, 24, 15, 0)

it('adds days across a month and a year', () => {
  expect(addDays('2026-12-24', 14)).toBe('2027-01-07')
  expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
})

describe('timeAgo', () => {
  it('counts up through today and shows the clock for older days', () => {
    expect(timeAgo(new Date(2026, 11, 24, 14, 46).toISOString(), NOW)).toBe('14 min ago')
    expect(timeAgo(new Date(2026, 11, 24, 12, 0).toISOString(), NOW)).toBe('3 h ago')
    expect(timeAgo(new Date(2026, 11, 24, 14, 59, 40).toISOString(), NOW)).toBe('Now')
    expect(timeAgo(new Date(2026, 11, 23, 16, 5).toISOString(), NOW)).toBe('4:05 PM')
  })
})
