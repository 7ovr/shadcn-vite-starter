import { queryOptions } from '@tanstack/react-query'

import { fetchClients, fetchMe, fetchTeam } from '@/features/people/api/api'
import { createQueryKeys } from '@/lib/key-factory'

export const peopleKeys = createQueryKeys('people')

export const meOptions = () =>
  queryOptions({
    queryKey: peopleKeys.detail('me'),
    queryFn: ({ signal }) => fetchMe(signal),
    staleTime: Infinity,
  })

export const clientsOptions = () =>
  queryOptions({
    queryKey: [...peopleKeys.lists(), 'clients'] as const,
    queryFn: ({ signal }) => fetchClients(signal),
  })

export const teamOptions = () =>
  queryOptions({
    queryKey: [...peopleKeys.lists(), 'team'] as const,
    queryFn: ({ signal }) => fetchTeam(signal),
  })
