import { describe, expect, it } from 'vitest'

import { pageMeta } from '@/lib/meta'

describe('pageMeta', () => {
  it('titles a page after the site, joined with a hyphen', () => {
    expect(pageMeta({ title: 'Invoices', description: 'Tools.' }).meta).toEqual([
      { title: 'Invoices - Malham' },
      { name: 'description', content: 'Tools.' },
      { property: 'og:title', content: 'Invoices' },
      { property: 'og:description', content: 'Tools.' },
    ])
  })

  it('uses the site name alone without a page title', () => {
    expect(pageMeta({ description: 'Home.' }).meta[0]).toEqual({ title: 'Malham' })
  })
})
