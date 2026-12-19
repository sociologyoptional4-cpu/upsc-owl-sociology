import 'server-only'
import { cache } from 'react'
import type { Paper, Pyq, Thinker, Topic, Unit } from '@/payload-types'
import type { Where } from 'payload'
import { getPayloadClient } from '@/lib/queries'
import { getSyllabusTree } from './syllabus'
import type { PaperCode, PyqBankData, PyqItem, TopicChip, ThinkerChip } from './types'
import { isChapterLocked } from '@/lib/billing/plans'
import { parsePyqParams, type PyqParams } from './pyq-params'
import { parsePyqSlugPrefix, pyqSlug } from './pyq-slug'

export { pyqSlug }

type PopTopic = Topic & { unit?: number | (Unit & { paper?: number | Paper }) }
const docs = <T extends { id: number }>(values: (number | T)[] | null | undefined): T[] =>
  (values ?? []).filter((value): value is T => typeof value === 'object' && value !== null)

function mapItem(pyq: Pyq & { topics?: (number | PopTopic)[]; thinkers?: (number | Thinker)[] }): PyqItem {
  const topics: TopicChip[] = docs(pyq.topics).flatMap((topic) => {
    const unit = typeof topic.unit === 'object' ? topic.unit : null
    const paper = unit && typeof unit.paper === 'object' ? unit.paper : null
    return unit?.slug && topic.slug && (paper?.code === 'P1' || paper?.code === 'P2')
      ? [{ title: topic.title, slug: topic.slug, paper: paper.code as PaperCode, href: `/syllabus/${paper.slug}/${unit.slug}/${topic.slug}` }]
      : []
  })
  const thinkers: ThinkerChip[] = docs(pyq.thinkers).flatMap((thinker) =>
    thinker.slug ? [{ name: thinker.name, slug: thinker.slug, href: `/thinkers/${thinker.slug}` }] : [],
  )
  return { id: pyq.id, year: pyq.year, paper: pyq.paper as PaperCode, qno: pyq.qno, marks: pyq.marks, question: pyq.question, topics, thinkers }
}

export type PyqUnitGroup = {
  topicTitle: string
  topicSlug: string
  topicHref: string
  isLocked: boolean
  questions: PyqItem[]
}

export type PyqUnitPageData = {
  paper: { code: PaperCode; title: string; slug: string; href: string }
  unit?: { number: number; title: string; slug: string; href: string; isLocked: boolean }
  allUnits: { number: number; title: string; slug: string; href: string; pyqHref: string; count: number; isLocked: boolean }[]
  groups: PyqUnitGroup[]
  totalQuestions: number
  minYear: number | null
  maxYear: number | null
}

export { parsePyqParams }

export const getPyqBank = cache(async (input: PyqParams = {}): Promise<PyqBankData> => {
  const parsed = parsePyqParams(input as Record<string, unknown>)
  if (!parsed.success) throw new Error('Invalid PYQ filter parameters')
  const { paper, topic, year, page, limit } = parsed.data
  const payload = await getPayloadClient()
  const conditions: Where[] = [{ _status: { equals: 'published' } }]
  if (paper) conditions.push({ paper: { equals: paper } })
  if (year) conditions.push({ year: { equals: year } })
  if (topic) conditions.push({ 'topics.slug': { equals: topic } })
  const [result, all] = await Promise.all([
    payload.find({ collection: 'pyqs', where: { and: conditions }, limit, page, sort: '-year,qno', depth: 3, overrideAccess: false, draft: false }),
    payload.find({ collection: 'pyqs', where: { _status: { equals: 'published' } }, limit: 1000, depth: 2, overrideAccess: false, draft: false }),
  ])
  const years = new Map<number, number>()
  const topics = new Map<string, { title: string; count: number }>()
  for (const row of all.docs) {
    years.set(row.year, (years.get(row.year) ?? 0) + 1)
    for (const related of docs(row.topics as (number | PopTopic)[])) if (related.slug) {
      const previous = topics.get(related.slug)
      topics.set(related.slug, { title: related.title, count: (previous?.count ?? 0) + 1 })
    }
  }
  return {
    items: result.docs.map((doc) => mapItem(doc as Pyq & { topics?: (number | PopTopic)[]; thinkers?: (number | Thinker)[] })),
    total: result.totalDocs,
    page: result.page ?? page,
    totalPages: result.totalPages,
    filters: { ...(paper ? { paper } : {}), ...(topic ? { topic } : {}), ...(year ? { year } : {}) },
    facets: {
      years: [...years].map(([y, count]) => ({ year: y, count })).sort((a, b) => b.year - a.year),
      topics: [...topics].map(([slug, value]) => ({ slug, ...value })).sort((a, b) => a.title.localeCompare(b.title)),
    },
  }
})

export const getTopicPyqs = cache(async (topicSlug: string, limit = 10): Promise<PyqItem[]> => {
  if (!topicSlug || topicSlug.length > 120 || !Number.isInteger(limit) || limit < 1 || limit > 50) return []
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'pyqs',
    where: { and: [{ 'topics.slug': { equals: topicSlug } }, { _status: { equals: 'published' } }] },
    limit,
    sort: '-year,qno',
    depth: 3,
    overrideAccess: false,
    draft: false,
  })
  return result.docs.map((doc) => mapItem(doc as Pyq & { topics?: (number | PopTopic)[]; thinkers?: (number | Thinker)[] }))
})

/** Loads all published PYQs grouped by syllabus topic for a Paper hub or Unit PYQ page. */
export const getPyqPageData = cache(async (paperSlug: string, unitSlug?: string): Promise<PyqUnitPageData | null> => {
  const [tree, payload] = await Promise.all([getSyllabusTree(), getPayloadClient()])
  const paper = tree.find((p) => p.slug === paperSlug)
  if (!paper) return null
  const targetUnit = unitSlug ? paper.units.find((u) => u.slug === unitSlug) : undefined
  if (unitSlug && !targetUnit) return null

  const allRes = await payload.find({
    collection: 'pyqs',
    where: { and: [{ _status: { equals: 'published' } }, { paper: { equals: paper.code } }] },
    limit: 1000,
    sort: '-year,qno',
    depth: 3,
    overrideAccess: false,
    draft: false,
  })
  const items = allRes.docs.map((doc) => mapItem(doc as Pyq & { topics?: (number | PopTopic)[]; thinkers?: (number | Thinker)[] }))

  const unitCounts = new Map<string, number>()
  const topicBuckets = new Map<string, PyqItem[]>()
  for (const item of items) {
    const matchedUnits = new Set<string>()
    for (const t of item.topics) {
      const m = t.href.match(/^\/syllabus\/([^/]+)\/([^/]+)\/([^/]+)$/)
      if (!m || m[1] !== paperSlug) continue
      const uSlug = m[2]!
      matchedUnits.add(uSlug)
      if (!unitSlug || uSlug === unitSlug) {
        const list = topicBuckets.get(t.slug) ?? []
        list.push(item)
        topicBuckets.set(t.slug, list)
      }
    }
    for (const uSlug of matchedUnits) unitCounts.set(uSlug, (unitCounts.get(uSlug) ?? 0) + 1)
  }

  const allUnits = paper.units.map((u) => ({
    number: u.number,
    title: u.title,
    slug: u.slug,
    href: u.href,
    pyqHref: `/pyq/${paper.slug}/${u.slug}`,
    count: unitCounts.get(u.slug) ?? u.topics.reduce((s, t) => s + (t.pyqCount ?? 0), 0),
    isLocked: Boolean(u.isLocked),
  }))

  const relevantUnits = targetUnit ? [targetUnit] : paper.units
  const groups: PyqUnitGroup[] = []
  let minYear: number | null = null
  let maxYear: number | null = null
  const seenIds = new Set<number>()

  for (const u of relevantUnits) {
    for (const t of u.topics) {
      const qs = topicBuckets.get(t.slug) ?? []
      if (qs.length === 0) continue
      for (const q of qs) {
        seenIds.add(q.id)
        if (minYear === null || q.year < minYear) minYear = q.year
        if (maxYear === null || q.year > maxYear) maxYear = q.year
      }
      groups.push({ topicTitle: t.title, topicSlug: t.slug, topicHref: t.href, isLocked: Boolean(t.isLocked), questions: qs })
    }
  }

  return {
    paper: { code: paper.code, title: paper.title, slug: paper.slug, href: paper.href },
    unit: targetUnit
      ? { number: targetUnit.number, title: targetUnit.title, slug: targetUnit.slug, href: targetUnit.href, isLocked: Boolean(targetUnit.isLocked) }
      : undefined,
    allUnits,
    groups,
    totalQuestions: unitSlug ? seenIds.size : items.length,
    minYear,
    maxYear,
  }
})

export const getPyqUnitStaticParams = cache(async (): Promise<{ paper: string; unit: string[] }[]> => {
  const tree = await getSyllabusTree()
  return tree.flatMap((paper) => [
    { paper: paper.slug, unit: [] },
    ...paper.units.map((unit) => ({ paper: paper.slug, unit: [unit.slug] })),
  ])
})

export type PyqDetailTopic = TopicChip & {
  unitTitle: string
  unitNumber: number
  unitPyqHref: string
  isLocked: boolean
}

export type PyqDetailData = PyqItem & {
  slug: string
  linkedTopics: PyqDetailTopic[]
  relatedPyqs: (PyqItem & { slug: string })[]
}

/** Loads one published PYQ by deterministic slug plus syllabus lock status and related questions. */
export const getPyqBySlug = cache(async (slug: string): Promise<PyqDetailData | null> => {
  if (!slug || slug.length > 100 || !/^[a-z0-9-]+$/.test(slug)) return null
  const prefix = parsePyqSlugPrefix(slug)
  if (!prefix) return null
  const payload = await getPayloadClient()
  const candidates = await payload.find({
    collection: 'pyqs',
    where: { and: [{ _status: { equals: 'published' } }, { year: { equals: prefix.year } }, { paper: { equals: prefix.paper } }] },
    limit: 120,
    depth: 3,
    overrideAccess: false,
    draft: false,
  })
  const matchedDoc = candidates.docs.find((doc) => pyqSlug({ year: doc.year, paper: doc.paper, qno: doc.qno, question: doc.question }) === slug)
  if (!matchedDoc) return null

  const item = mapItem(matchedDoc as Pyq & { topics?: (number | PopTopic)[]; thinkers?: (number | Thinker)[] })
  const linkedTopics: PyqDetailTopic[] = docs((matchedDoc as Pyq & { topics?: (number | PopTopic)[] }).topics).flatMap((topic) => {
    const unit = typeof topic.unit === 'object' ? topic.unit : null
    const paper = unit && typeof unit.paper === 'object' ? unit.paper : null
    if (!unit?.slug || !topic.slug || (paper?.code !== 'P1' && paper?.code !== 'P2')) return []
    return [{
      title: topic.title,
      slug: topic.slug,
      paper: paper.code as PaperCode,
      href: `/syllabus/${paper.slug}/${unit.slug}/${topic.slug}`,
      unitTitle: unit.title,
      unitNumber: unit.number,
      unitPyqHref: `/pyq/${paper.slug}/${unit.slug}`,
      isLocked: isChapterLocked(paper.code as PaperCode, unit.number),
    }]
  })

  const primarySlug = linkedTopics[0]?.slug
  let relatedPyqs: (PyqItem & { slug: string })[] = []
  if (primarySlug) {
    const related = await payload.find({
      collection: 'pyqs',
      where: { and: [{ _status: { equals: 'published' } }, { 'topics.slug': { equals: primarySlug } }, { id: { not_equals: item.id } }] },
      limit: 5,
      sort: '-year,qno',
      depth: 3,
      overrideAccess: false,
      draft: false,
    })
    relatedPyqs = related.docs.map((doc) => {
      const mapped = mapItem(doc as Pyq & { topics?: (number | PopTopic)[]; thinkers?: (number | Thinker)[] })
      return { ...mapped, slug: pyqSlug(mapped) }
    })
  }

  return { ...item, slug, linkedTopics, relatedPyqs }
})

/** Lightweight sitemap entry list for all published individual PYQ pages. */
export const getAllPyqSitemapEntries = cache(async (): Promise<{ slug: string; year: number }[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'pyqs',
    where: { _status: { equals: 'published' } },
    limit: 1500,
    depth: 0,
    select: { year: true, paper: true, qno: true, question: true },
    overrideAccess: false,
    draft: false,
  })
  const seen = new Set<string>()
  const out: { slug: string; year: number }[] = []
  for (const doc of res.docs) {
    const slug = pyqSlug({ year: doc.year, paper: doc.paper, qno: doc.qno, question: doc.question })
    if (seen.has(slug)) continue
    seen.add(slug)
    out.push({ slug, year: doc.year })
  }
  return out
})
