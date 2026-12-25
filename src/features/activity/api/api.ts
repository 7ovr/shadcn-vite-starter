import type { ActivityPage } from '@/features/activity/lib/types'
import { http } from '@/integrations/axios'

export async function fetchActivity(cursor: string | null, signal?: AbortSignal) {
  const { data } = await http.get<ActivityPage>('/activity', { params: { cursor }, signal })
  return data
}
