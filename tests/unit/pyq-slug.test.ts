import { describe, expect, it } from 'vitest'

import { buildPyqFramework, parsePyqSlugPrefix, pyqSlug } from '@/lib/data/pyq-slug'

describe('pyq-slug helpers', () => {
  it('builds deterministic SEO-friendly slugs', () => {
    const slug = pyqSlug({
      year: 2024,
      paper: 'P1',
      qno: '1(a)',
      question: 'Examine the relevance of Karl Marx theory of alienation in gig economy.',
    })
    expect(slug).toBe('2024-p1-1-a-examine-the-relevance-of-karl-marx-theory')
    expect(parsePyqSlugPrefix(slug)).toEqual({ year: 2024, paper: 'P1' })
  })

  it('rejects malformed prefixes', () => {
    expect(parsePyqSlugPrefix('invalid-slug')).toBeNull()
    expect(parsePyqSlugPrefix('2024-p3-1a-foo')).toBeNull()
    expect(parsePyqSlugPrefix('1980-p1-1a-foo')).toBeNull()
  })

  it('builds a tailored 4-step answer framework matching marks', () => {
    const fw20 = buildPyqFramework({ paper: 'P1', marks: 20, primaryTopic: 'Alienation', thinkerNames: ['Karl Marx'] })
    expect(fw20.targetWords).toBe(250)
    expect(fw20.steps).toHaveLength(4)
    expect(fw20.schemaSummary).toContain('Karl Marx')
    expect(fw20.schemaSummary).toContain('Paper 2 India linkage')

    const fw10 = buildPyqFramework({ paper: 'P2', marks: 10, thinkerNames: [] })
    expect(fw10.targetWords).toBe(150)
    expect(fw10.schemaSummary).toContain('Paper 1 theory linkage')
  })
})
