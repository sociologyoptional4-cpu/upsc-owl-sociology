import 'server-only'

import { cache } from 'react'
import { draftMode } from 'next/headers'
import { z } from 'zod'
import type { Media, Paper, Topic, Unit } from '@/payload-types'
import { extractToc, lexicalToPlain, type LexRoot } from '@/lib/blog/text'
import { getPayloadClient } from '@/lib/queries'
import { isChapterLocked } from '@/lib/billing/plans'
import {
  mindMapDataSchema,
  pyqAnswerItemSchema,
  unitStudyStepSchema,
  type MindMapData,
  type PyqAnswerItem,
  type UnitInfographic,
  type UnitStudyStep,
} from '@/lib/notes/notebook-types'
import { resolveNotebookBlocks } from '@/lib/notes/resolve-blocks'
import type { PaperCode, SyllabusPaper, TopicChip, TopicDetail, UnitPageData } from './types'
import { relationDocs } from './types'
import { mapCACard, mapThinkerChip, mapTopicChip } from './mappers'
import { urls } from './urls'
import { compareOrder } from './syllabus-order'
import { getTopicPosts } from './blog'

export const LIGHT_POPULATE = {
  topics: { title: true, slug: true, unit: true },
  units: { title: true, slug: true, paper: true, number: true },
  papers: { code: true, title: true, slug: true },
  thinkers: { name: true, slug: true },
} as const

type UnitWithPaper = Unit & { paper: number | Paper }
const isDoc = <T extends { id: number }>(value: number | T | null | undefined): value is T => typeof value === 'object' && value !== null
const refId = (value: number | { id: number } | null | undefined): number | null => (typeof value === 'number' ? value : value?.id ?? null)

const TREE_TTL_MS = 60_000
let cachedTree: { data: SyllabusPaper[]; expiresAt: number } | null = null

function countByTopicId(docs: { topics?: (number | { id: number })[] | null }[]): Map<number, number> {
  const counts = new Map<number, number>()
  for (const doc of docs) {
    for (const item of doc.topics ?? []) {
      const id = typeof item === 'number' ? item : item.id
      counts.set(id, (counts.get(id) ?? 0) + 1)
    }
  }
  return counts
}

function parseMindMap(raw: unknown): MindMapData | null {
  const parsed = mindMapDataSchema.safeParse(raw)
  return parsed.success ? parsed.data : null
}

function parseStudySequence(raw: unknown): UnitStudyStep[] {
  const parsed = z.array(unitStudyStepSchema).safeParse(raw)
  return parsed.success ? parsed.data : []
}

function parsePyqAnswers(raw: unknown): PyqAnswerItem[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((row) => {
    if (!row || typeof row !== 'object') return []
    const r = row as Record<string, unknown>
    const points = Array.isArray(r.points) ? r.points.map((pt) => (typeof pt === 'string' ? pt : (pt as { text?: unknown }).text)) : []
    const parsed = pyqAnswerItemSchema.safeParse({
      year: r.year,
      paper: r.paper,
      marks: r.marks,
      question: r.question,
      theme: r.theme ?? null,
      intro: r.intro,
      points,
      thinkers: r.thinkers ?? null,
      example: r.example ?? null,
      conclusion: r.conclusion,
    })
    return parsed.success ? [parsed.data] : []
  })
}

function normalizeMediaUrl(url: string | null | undefined): string {
  if (!url) return ''
  return url.replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?/, '')
}

function mapUnitInfographics(raw: Unit['infographics']): UnitInfographic[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((row) => {
    const media = isDoc<Media>(row.image) ? row.image : null
    const url = row.staticSrc || normalizeMediaUrl(media?.url)
    if (!url) return []
    return [{
      title: row.title,
      titleHinglish: row.titleHinglish ?? null,
      caption: row.caption ?? null,
      captionHinglish: row.captionHinglish ?? null,
      badge: row.badge ?? null,
      badgeHinglish: row.badgeHinglish ?? null,
      url,
      width: media?.width ?? 819,
      height: media?.height ?? 1024,
    }]
  })
}

export const getSyllabusTree = cache(async (): Promise<SyllabusPaper[]> => {
  const now = Date.now()
  if (cachedTree && cachedTree.expiresAt > now) {
    return cachedTree.data
  }

  const payload = await getPayloadClient()
  const [papers, units, topics, notedTopics, affairs, pyqs] = await Promise.all([
    payload.find({
      collection: 'papers',
      limit: 100,
      depth: 0,
      sort: 'code',
      select: { code: true, title: true, slug: true },
      overrideAccess: false,
      draft: false,
    }),
    payload.find({
      collection: 'units',
      limit: 500,
      depth: 0,
      sort: 'order',
      select: { paper: true, number: true, title: true, slug: true, order: true },
      overrideAccess: false,
      draft: false,
    }),
    payload.find({
      collection: 'topics',
      where: { _status: { equals: 'published' } },
      limit: 1000,
      depth: 0,
      sort: 'order',
      select: { title: true, slug: true, order: true, unit: true, summary: true, summaryHinglish: true },
      overrideAccess: false,
      draft: false,
    }),
    payload.find({
      collection: 'topics',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { or: [{ notebookContent: { exists: true } }, { notebookContentHinglish: { exists: true } }] },
        ],
      },
      limit: 1000,
      depth: 0,
      select: { slug: true },
      overrideAccess: false,
      draft: false,
    }),
    payload.find({ collection: 'current-affairs', where: { _status: { equals: 'published' } }, limit: 1000, depth: 0, select: { topics: true }, overrideAccess: false, draft: false }),
    payload.find({ collection: 'pyqs', where: { _status: { equals: 'published' } }, limit: 2000, depth: 0, select: { topics: true }, overrideAccess: false, draft: false }),
  ])
  const caCounts = countByTopicId(affairs.docs)
  const pyqCounts = countByTopicId(pyqs.docs)
  const notedIds = new Set(notedTopics.docs.map((doc) => doc.id))

  const result: SyllabusPaper[] = papers.docs.map((paper) => {
    const paperSlug = paper.slug ?? ''
    const paperUnits = units.docs.filter((unit) => refId(unit.paper as number | { id: number } | null) === paper.id).sort(compareOrder)
    return {
      code: paper.code as PaperCode,
      title: paper.title,
      slug: paperSlug,
      href: urls.paper(paperSlug),
      units: paperUnits.map((unit) => {
        const paperCode = paper.code as PaperCode
        const locked = isChapterLocked(paperCode, unit.number)
        const unitTopics = topics.docs.filter((topic) => refId(topic.unit as number | { id: number } | null) === unit.id).sort(compareOrder)
        return {
          number: unit.number,
          title: unit.title,
          slug: unit.slug ?? '',
          href: urls.unit(paperSlug, unit.slug ?? ''),
          isLocked: locked,
          topics: unitTopics.map((topic) => ({
            title: topic.title,
            slug: topic.slug ?? '',
            href: urls.topic(paperSlug, unit.slug ?? '', topic.slug ?? ''),
            caCount: caCounts.get(topic.id) ?? 0,
            summary: topic.summary ?? null,
            summaryHinglish: topic.summaryHinglish ?? null,
            pyqCount: pyqCounts.get(topic.id) ?? 0,
            hasNotes: notedIds.has(topic.id),
            isLocked: locked,
          })),
        }
      }),
    }
  })

  cachedTree = { data: result, expiresAt: now + TREE_TTL_MS }
  return result
})

export const getUnitPageData = cache(async (paperSlug: string, unitSlug: string): Promise<UnitPageData | null> => {
  const tree = await getSyllabusTree()
  const paper = tree.find((item) => item.slug === paperSlug)
  const unit = paper?.units.find((item) => item.slug === unitSlug)
  if (!paper || !unit) return null

  const payload = await getPayloadClient()
  const found = await payload.find({ collection: 'units', where: { slug: { equals: unitSlug } }, limit: 20, depth: 1, populate: LIGHT_POPULATE, overrideAccess: false })
  const unitDoc = found.docs.find((doc) => isDoc(doc.paper) && doc.paper.slug === paperSlug)
  const studySequence: UnitStudyStep[] = (unitDoc?.studySequence ?? []).map((item) => ({
    step: item.step,
    detail: item.detail ?? null,
  }))
  const totalPyqs = unit.topics.reduce((sum, item) => sum + (item.pyqCount ?? 0), 0)

  return {
    paper: { code: paper.code, title: paper.title, slug: paper.slug, href: paper.href },
    unit,
    overview: unitDoc?.overview ?? null,
    overviewHinglish: unitDoc?.overviewHinglish ?? null,
    studySequence,
    studySequenceHinglish: parseStudySequence(unitDoc?.studySequenceHinglish),
    mindMap: parseMindMap(unitDoc?.mindMap),
    mindMapHinglish: parseMindMap(unitDoc?.mindMapHinglish),
    infographics: mapUnitInfographics(unitDoc?.infographics),
    totalPyqs,
    createdAt: unitDoc?.createdAt ?? null,
    updatedAt: unitDoc?.updatedAt ?? null,
  }
})

export const getTopicDetail = cache(async (paperSlug: string, unitSlug: string, topicSlug: string, stripLockedContent = false): Promise<TopicDetail | null> => {
  const payload = await getPayloadClient()
  const isPreview = (await draftMode()).isEnabled
  const found = await payload.find({
    collection: 'topics',
    where: { and: [{ slug: { equals: topicSlug } }, ...(!isPreview ? [{ _status: { equals: 'published' } }] : [])] },
    limit: 1,
    depth: 3,
    populate: LIGHT_POPULATE,
    draft: isPreview,
    overrideAccess: isPreview,
  })
  const topic = found.docs[0]
  if (!topic || !isDoc(topic.unit) || !isDoc(topic.unit.paper) || topic.unit.slug !== unitSlug || topic.unit.paper.slug !== paperSlug) return null

  const paper = topic.unit.paper.code as PaperCode
  const unitNumber = topic.unit.number
  const isLocked = isChapterLocked(paper, unitNumber)
  const shouldStrip = stripLockedContent && isLocked

  const [affairs, posts, resolvedBlocks, resolvedBlocksHinglish, tree] = await Promise.all([
    payload.find({ collection: 'current-affairs', where: { and: [{ topics: { contains: topic.id } }, { _status: { equals: 'published' } }] }, limit: 6, sort: '-date', depth: 3, populate: LIGHT_POPULATE, draft: false, overrideAccess: false }),
    getTopicPosts(topic.id, 4),
    !shouldStrip && topic.notebookContent ? resolveNotebookBlocks(topic.notebookContent) : Promise.resolve(undefined),
    !shouldStrip && topic.notebookContentHinglish ? resolveNotebookBlocks(topic.notebookContentHinglish) : Promise.resolve(undefined),
    getSyllabusTree(),
  ])

  const unitTopics = tree.find((p) => p.slug === paperSlug)?.units.find((u) => u.slug === unitSlug)?.topics ?? []
  const idx = unitTopics.findIndex((item) => item.slug === topicSlug)
  const prevTopic = idx > 0 ? { title: unitTopics[idx - 1]!.title, href: unitTopics[idx - 1]!.href } : null
  const nextTopic = idx >= 0 && idx < unitTopics.length - 1 ? { title: unitTopics[idx + 1]!.title, href: unitTopics[idx + 1]!.href } : null

  const pyqsEn = parsePyqAnswers(topic.pyqAnswers)
  const pyqsHi = parsePyqAnswers(topic.pyqAnswersHinglish)
  const pyqTotalCount = Math.max(pyqsEn.length, pyqsHi.length)
  const previewExcerpt = shouldStrip && topic.notebookContent
    ? lexicalToPlain(topic.notebookContent as LexRoot, { skipHeadings: true })
        .replace(/\{\{[^|]+\|([^}]+)\}\}/g, '$1')
        .replace(/\[\[thinker:([^\]]+)\]\]/g, '$1')
        .replace(/==(.+?)==/g, '$1')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 190)
        .join(' ')
    : null
  const previewPyqPrompts = shouldStrip
    ? pyqsEn.slice(0, 3).map((q) => ({ year: q.year, marks: q.marks, question: q.question }))
    : []

  const topicChip: TopicChip = { title: topic.title, slug: topic.slug ?? '', href: urls.topic(paperSlug, unitSlug, topic.slug ?? ''), paper }
  const crumbs = [{ label: 'Syllabus', href: '/syllabus' }, { label: topic.unit.paper.title, href: urls.paper(paperSlug) }, { label: topic.unit.title, href: urls.unit(paperSlug, unitSlug) }, { label: topic.title, href: topicChip.href }]

  return {
    title: topic.title,
    slug: topic.slug ?? '',
    href: topicChip.href,
    unitNumber,
    isLocked,
    pyqTotalCount,
    previewExcerpt: previewExcerpt ? `${previewExcerpt}...` : null,
    previewPyqPrompts,
    summary: topic.summary ?? null,
    summaryHinglish: topic.summaryHinglish ?? null,
    paper,
    breadcrumbs: crumbs,
    layout: shouldStrip ? [] : (topic.layout ?? []),
    thinkers: relationDocs(topic.thinkers).map(mapThinkerChip).filter((item): item is NonNullable<typeof item> => item !== null),
    relatedTopics: relationDocs(topic.relatedTopics).map((item) => mapTopicChip(item as Topic & { unit: UnitWithPaper })).filter((item): item is TopicChip => item !== null),
    latestCA: affairs.docs.map(mapCACard),
    caCount: affairs.totalDocs,
    posts,
    notebookContent: shouldStrip ? undefined : (topic.notebookContent ?? undefined),
    notebookContentHinglish: shouldStrip ? undefined : (topic.notebookContentHinglish ?? undefined),
    resolvedBlocks,
    resolvedBlocksHinglish,
    toc: topic.notebookContent ? extractToc(topic.notebookContent) : [],
    tocHinglish: topic.notebookContentHinglish ? extractToc(topic.notebookContentHinglish) : [],
    mindMap: shouldStrip ? null : parseMindMap(topic.mindMap),
    mindMapHinglish: shouldStrip ? null : parseMindMap(topic.mindMapHinglish),
    pyqAnswers: shouldStrip ? [] : pyqsEn,
    pyqAnswersHinglish: shouldStrip ? [] : pyqsHi,
    prevTopic,
    nextTopic,
    createdAt: topic.createdAt ?? null,
    updatedAt: topic.updatedAt ?? null,
  }
})

export const getTopicStaticParams = cache(async (): Promise<{ paper: string; path: string[] }[]> => {
  const tree = await getSyllabusTree()
  return tree.flatMap((paper) => [
    ...paper.units.map((unit) => ({ paper: paper.slug, path: [unit.slug] })),
    ...paper.units.filter((unit) => !unit.isLocked).flatMap((unit) => unit.topics.map((topic) => ({ paper: paper.slug, path: [unit.slug, topic.slug] }))),
  ])
})
