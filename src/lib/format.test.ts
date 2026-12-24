import { expect, it } from 'vitest'

import { formatMoney } from '@/lib/format'

it('shows cents only when there are any', () => {
  expect([90, 1200, 92.5].map(formatMoney)).toEqual(['$90', '$1,200', '$92.50'])
})
