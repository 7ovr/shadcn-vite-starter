import type { Revenue } from '@/features/revenue/lib/types'
import { http } from '@/integrations/axios'

export const fetchRevenue = async (signal?: AbortSignal) =>
  (await http.get<Revenue>('/revenue', { signal })).data
