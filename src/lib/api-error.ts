import { isAxiosError } from 'axios'

export const isNotFound = (error: unknown) => isAxiosError(error) && error.response?.status === 404

// The sentence the API sent with a refusal, or a general one when the request never got there.
export function errorMessage(error: unknown) {
  const message = isAxiosError<{ message?: string }>(error) && error.response?.data?.message
  return message || 'Check your connection and try again.'
}
