import { QueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'

// A refused request (4xx) will be refused again, so only outages are retried.
const isRefusal = (error: Error) => isAxiosError(error) && (error.response?.status ?? 500) < 500

export const queryClient = new QueryClient({
  defaultOptions: {
    // One retry covers a dropped request without making a real outage wait through several.
    queries: { staleTime: 60_000, retry: (count, error) => count < 1 && !isRefusal(error) },
  },
})
