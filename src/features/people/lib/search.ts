import {
  array,
  catch as withFallback,
  enum as oneOf,
  literal,
  number,
  object,
  optional,
  pipe,
  string,
  transform,
  union,
  type infer as Infer,
} from 'zod/mini'

import { ACCESS_LEVELS } from '@/features/people/lib/types'

export const peopleSearchSchema = object({
  view: withFallback(optional(literal('team')), undefined),
  // The router reads ?search=42 as a number.
  search: withFallback(optional(pipe(union([string(), number()]), transform(String))), undefined),
  access: withFallback(optional(array(oneOf(ACCESS_LEVELS))), undefined),
})

export type PeopleSearch = Infer<typeof peopleSearchSchema>

export function matchesSearch(search: string | undefined, ...texts: string[]) {
  const text = texts.join(' ').toLowerCase()
  return (search ?? '')
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
}
