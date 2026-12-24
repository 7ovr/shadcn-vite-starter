// zod/mini keeps this schema small: it is part of the route config, which loads with every page.
import {
  array,
  boolean,
  catch as withFallback,
  enum as oneOf,
  gte,
  int,
  number,
  object,
  optional,
  pipe,
  string,
  transform,
  union,
  type infer as Infer,
} from 'zod/mini'

import { METHODS, SORTS, STATUSES } from '@/features/invoices/lib/types'

// A missing or broken value falls back to the default instead of an error.
export const invoiceSearchSchema = object({
  // The router reads ?search=42 as a number.
  search: withFallback(optional(pipe(union([string(), number()]), transform(String))), undefined),
  status: withFallback(optional(array(oneOf(STATUSES))), undefined),
  method: withFallback(optional(array(oneOf(METHODS))), undefined),
  sort: withFallback(optional(oneOf(SORTS)), undefined),
  desc: withFallback(optional(boolean()), undefined),
  page: withFallback(optional(int().check(gte(1))), undefined),
})

export type InvoiceSearch = Infer<typeof invoiceSearchSchema>
