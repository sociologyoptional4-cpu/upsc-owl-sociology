import type { MetadataRoute } from 'next'
import { getPayloadClient } from '@/lib/queries'
import { getCAStaticParams, getRecentIssues } from '@/lib/data/current-affairs'
import { getAllPyqSitemapEntries } from '@/lib/data/pyq'
import { getSyllabusTree } from '@/lib/data/syllabus'
import { getThinkers } from '@/lib/data/thinkers'
import { urls } from '@/lib/data/urls'
import { getServerSideURL } from '@/lib/url'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadClient()
  const [pages, ca, issues, syllabus, thinkers, posts, categories, series, unitDates, topicDates, pyqEntries] = await Promise.all([
    payload.find({ collection: 'pages', where: { _status: { equals: 'published' } }, limit: 1000, depth: 0, select: { path: true, updatedAt: true }, draft: false, overrideAccess: false }),
    getCAStaticParams(1000),
    getRecentIssues(1000),
    getSyllabusTree(),
    getThinkers(),
    payload.find({ collection: 'posts', where: { _status: { equals: 'published' } }, limit: 1000, depth: 0, select: { slug: true, updatedAt: true }, draft: false, overrideAccess: false }),
    payload.find({ collection: 'blog-categories', limit: 200, depth: 0, select: { slug: true, updatedAt: true }, overrideAccess: false }),
    payload.find({ collection: 'blog-series', limit: 200, depth: 0, select: { slug: true, updatedAt: true }, overrideAccess: false }),
    payload.find({ collection: 'units', limit: 200, depth: 0, select: { slug: true, updatedAt: true }, overrideAccess: false }),
    payload.find({ collection: 'topics', where: { _status: { equals: 'published' } }, limit: 500, depth: 0, select: { slug: true, updatedAt: true }, draft: false, overrideAccess: false }),
    getAllPyqSitemapEntries(),
  ])

  const unitMod = new Map(unitDates.docs.flatMap((u) => (u.slug && u.updatedAt ? [[u.slug, u.updatedAt]] : [])))
  const topicMod = new Map(topicDates.docs.flatMap((t) => (t.slug && t.updatedAt ? [[t.slug, t.updatedAt]] : [])))
  const latestPostMod = posts.docs.reduce<string | undefined>((acc, p) => (!acc || (p.updatedAt && p.updatedAt > acc) ? p.updatedAt : acc), undefined)
  const latestCaMod = issues[0]?.date

  const entries: MetadataRoute.Sitemap = [
    { url: '/', lastModified: latestPostMod ?? latestCaMod, changeFrequency: 'daily', priority: 1 },
    { url: '/current-affairs', lastModified: latestCaMod, changeFrequency: 'daily', priority: 0.85 },
    { url: '/blog', lastModified: latestPostMod, changeFrequency: 'daily', priority: 0.85 },
    { url: '/syllabus', lastModified: latestPostMod, changeFrequency: 'weekly', priority: 0.9 },
    { url: '/thinkers', changeFrequency: 'weekly', priority: 0.85 },
    { url: '/pyq', changeFrequency: 'weekly', priority: 0.9 },
    { url: '/downloads', changeFrequency: 'weekly', priority: 0.85 },
    { url: '/downloads/upsc-sociology-optional-syllabus-paper-1-2.pdf', changeFrequency: 'monthly', priority: 0.8 },
    { url: '/downloads/upsc-sociology-pyq-bank-paper-1-2.pdf', changeFrequency: 'monthly', priority: 0.8 },
    { url: '/downloads/upsc-sociology-thinkers-cheat-sheet.pdf', changeFrequency: 'monthly', priority: 0.8 },
    { url: '/glossary', changeFrequency: 'weekly', priority: 0.85 },
    { url: '/pro', changeFrequency: 'weekly', priority: 0.7 },
  ]

  for (const page of pages.docs) if (page.path && page.path !== 'home') entries.push({ url: `/${page.path}`, lastModified: page.updatedAt })
  for (const post of posts.docs) if (post.slug) entries.push({ url: `/blog/${post.slug}`, lastModified: post.updatedAt, changeFrequency: 'weekly', priority: 0.8 })
  for (const cat of categories.docs) if (cat.slug) entries.push({ url: `/blog/category/${cat.slug}`, lastModified: cat.updatedAt, changeFrequency: 'weekly', priority: 0.65 })
  for (const one of series.docs) if (one.slug) entries.push({ url: `/blog/series/${one.slug}`, lastModified: one.updatedAt, changeFrequency: 'weekly', priority: 0.65 })
  for (const item of ca) entries.push({ url: urls.article(item.date, item.slug), lastModified: item.date, changeFrequency: 'weekly', priority: 0.75 })
  for (const issue of issues) entries.push({ url: issue.href, lastModified: issue.date, changeFrequency: 'daily', priority: 0.8 })

  for (const paper of syllabus) {
    entries.push({ url: paper.href, changeFrequency: 'weekly', priority: 0.85 })
    entries.push({ url: `/pyq/${paper.slug}`, changeFrequency: 'weekly', priority: 0.85 })
    for (const unit of paper.units) {
      const uMod = unitMod.get(unit.slug)
      entries.push({ url: unit.href, ...(uMod ? { lastModified: uMod } : {}), changeFrequency: 'weekly', priority: 0.8 })
      entries.push({ url: `/pyq/${paper.slug}/${unit.slug}`, ...(uMod ? { lastModified: uMod } : {}), changeFrequency: 'weekly', priority: 0.8 })
      for (const topic of unit.topics) {
        const tMod = topicMod.get(topic.slug)
        entries.push({ url: topic.href, ...(tMod ? { lastModified: tMod } : {}), changeFrequency: 'weekly', priority: 0.7 })
      }
    }
  }
  for (const thinker of thinkers) entries.push({ url: thinker.href, changeFrequency: 'weekly', priority: 0.75 })
  for (const q of pyqEntries) entries.push({ url: `/pyq/q/${q.slug}`, changeFrequency: 'monthly', priority: 0.65 })

  const base = getServerSideURL()
  return entries.map((entry) => ({ ...entry, url: new URL(entry.url, base).toString() }))
}
