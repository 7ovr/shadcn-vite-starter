import type { Client } from '@/lib/types'

// One client's money in one month, such as 2026-12.
export type RevenueEntry = { month: string; clientId: string; billed: number; paid: number }

export type Revenue = { months: string[]; clients: Client[]; entries: RevenueEntry[] }
