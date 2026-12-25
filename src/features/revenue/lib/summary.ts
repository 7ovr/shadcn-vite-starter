import type { Revenue } from '@/features/revenue/lib/types'

const monthName = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })

export type RevenuePoint = { month: string; billed: number; paid: number; isBest: boolean }

export type RevenueView = { monthCount: number; clientId?: string }

// Turns the one cached response into whatever the page shows, so changing the view asks for nothing.
export function summarize({ months, entries }: Revenue, { monthCount, clientId }: RevenueView) {
  const totals = months.slice(-monthCount).map((month) => {
    const own = entries.filter(
      (entry) => entry.month === month && (!clientId || entry.clientId === clientId),
    )
    return {
      month: monthName.format(new Date(month)),
      billed: own.reduce((sum, entry) => sum + entry.billed, 0),
      paid: own.reduce((sum, entry) => sum + entry.paid, 0),
    }
  })
  const best = Math.max(0, ...totals.map((point) => point.paid))
  const points: RevenuePoint[] = totals.map(({ month, billed, paid }) => ({
    month,
    billed,
    paid,
    isBest: best > 0 && paid === best,
  }))
  return {
    points,
    paid: points.reduce((sum, point) => sum + point.paid, 0),
    billed: points.reduce((sum, point) => sum + point.billed, 0),
    bestMonth: points.find((point) => point.isBest)?.month,
  }
}
