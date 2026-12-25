// Dates travel as plain days such as 2026-12-24, so they are read and shown in UTC.
const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const fullDay = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  // $90, but $92.50.
  trailingZeroDisplay: 'stripIfInteger',
})
const compactUsd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export const formatDay = (date: string) => day.format(new Date(date))
export const formatFullDay = (date: string) => fullDay.format(new Date(date))
export const formatMoney = (amount: number) => usd.format(amount)
export const formatCompactMoney = (amount: number) => compactUsd.format(amount)

export const plural = (count: number, word: string, many = `${word}s`) =>
  `${count} ${count === 1 ? word : many}`
