import type { ClientRecord, Member } from '@/features/people/lib/types'
import { http } from '@/integrations/axios'
import type { Person } from '@/lib/types'

export const fetchMe = async (signal?: AbortSignal) =>
  (await http.get<Person>('/me', { signal })).data

export const fetchClients = async (signal?: AbortSignal) =>
  (await http.get<ClientRecord[]>('/clients', { signal })).data

export const fetchTeam = async (signal?: AbortSignal) =>
  (await http.get<Member[]>('/team', { signal })).data
