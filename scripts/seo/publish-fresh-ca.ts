import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import OpenAI from 'openai'
import { z } from 'zod'

const isProd = process.argv.includes('--prod')
if (isProd) {
  ;(process.env as Record<string, string>).NODE_ENV = 'production'
  const prodUrl = process.env.PROD_DATABASE_URL
  if (!prodUrl) throw new Error('PROD_DATABASE_URL missing in .env')
  process.env.DATABASE_URL = prodUrl
  const caPath = path.resolve(process.cwd(), 'prod-ca-2021.crt')
  if (!process.env.DATABASE_SSL_CA && fs.existsSync(caPath)) {
    process.env.DATABASE_SSL_CA = fs.readFileSync(caPath, 'utf8')
  }
}

const FEEDS = [
  { name: 'The Hindu National', url: 'https://www.thehindu.com/news/national/feeder/default.rss' },
  { name: 'The Hindu Editorial', url: 'https://www.thehindu.com/opinion/editorial/feeder/default.rss' },
  { name: 'Indian Express Explained', url: 'https://indianexpress.com/section/explained/feed/' },
  { name: 'Down To Earth', url: 'https://www.downtoearth.org.in/feed/' },
]

const SOCIO_RE = /\b(caste|dalit|tribal|adivasi|women|gender|patriarchy|marriage|family|labour|worker|gig|unemployment|poverty|inequality|education|literacy|health|rural|agrarian|farmer|urban|slum|migration|population|ageing|census|religion|secularism|communal|minority|reservation|sc\/st|obc|ews|welfare|panchayat|digital divide|ai|displacement|climate|forest rights|fra|nfhs|plfs|ncrb|social|society|youth|suicide|mental health|housing|sc |supreme court)\b/i

type RssEntry = { source: string; title: string; link: string; pubDate: string; desc: string }

function stripXml(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

async function fetchRss(feed: { name: string; url: string }): Promise<RssEntry[]> {
  try {
    const res = await fetch(feed.url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; UPSC-OWL-RSS/1.0)' },
      signal: AbortSignal.timeout(12_000),
    })
    if (!res.ok) return []
    const xml = await res.text()
    const items: RssEntry[] = []
    for (const m of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
      const block = m[1] ?? ''
      const title = stripXml(block.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '')
      const link = stripXml(block.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1] ?? '')
      const pubDate = stripXml(block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] ?? '')
      const desc = stripXml(block.match(/<description[^>]*>([\s\S]*?)<\/description>/i)?.[1] ?? '')
      if (title && link.startsWith('http')) items.push({ source: feed.name, title, link, pubDate, desc: desc.slice(0, 500) })
    }
    return items
  } catch {
    return []
  }
}

const caGenSchema = z.object({
  headline: z.string().min(15).max(160),
  slug: z.string().min(5).max(100),
  paper: z.enum(['P1', 'P2', 'Both']),
  summary: z.string().min(50).max(280),
  seoTitle: z.string().min(15).max(60),
  seoDescription: z.string().min(60).max(160),
  bullets: z.array(z.string().min(20)).min(3).max(5),
  analysisMarkdown: z.string().min(500),
  keyTerms: z.array(z.object({ term: z.string().min(2), meaning: z.string().min(15) })).min(3).max(5),
  answerTip: z.string().min(30).max(240),
  topicKeywords: z.array(z.string()).min(1).max(5),
  thinkerSlugs: z.array(z.string()).min(0).max(4),
})

const CACHE_FILE = '/tmp/sociology-seo-growth/.fresh-ca-cache.json'

async function run(): Promise<void> {
  const [{ getPayload }, { default: config }, { markdownToLexical }, { sourceHash }, { slugify }] = await Promise.all([
    import('payload'),
    import('@payload-config'),
    import('@/lib/ingest/markdownToLexical'),
    import('@/lib/ingest/hash'),
    import('@/lib/slug'),
  ])

  const payload = await getPayload({ config })
  const [topicsRes, thinkersRes] = await Promise.all([
    payload.find({ collection: 'topics', limit: 500, depth: 0, draft: true, overrideAccess: true }),
    payload.find({ collection: 'thinkers', limit: 100, depth: 0, draft: true, overrideAccess: true }),
  ])
  const topics = topicsRes.docs
  const validThinkers = new Map(thinkersRes.docs.flatMap((t) => (t.slug ? [[t.slug, t.id]] : [])))

  let generated: { source: RssEntry; date: string; data: z.infer<typeof caGenSchema> }[] = []

  if (fs.existsSync(CACHE_FILE)) {
    generated = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'))
    console.log(`Loaded ${generated.length} cached fresh CA items`)
  } else {
    const allFeeds = (await Promise.all(FEEDS.map(fetchRss))).flat()
    const matched = allFeeds.filter((item) => SOCIO_RE.test(`${item.title} ${item.desc}`))
    const seenTitle = new Set<string>()
    const picked: RssEntry[] = []
    for (const item of matched) {
      const k = item.title.toLowerCase().slice(0, 48)
      if (seenTitle.has(k)) continue
      seenTitle.add(k)
      picked.push(item)
      if (picked.length >= 6) break
    }
    if (picked.length === 0) {
      console.log('No matching RSS items fetched.')
      process.exit(0)
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const model = process.env.WRITER_MODEL || 'gpt-4o-mini'
    const thinkerList = [...validThinkers.keys()].join(', ')

    for (const item of picked) {
      const parsedDate = item.pubDate && !Number.isNaN(Date.parse(item.pubDate))
        ? new Date(item.pubDate).toISOString().slice(0, 10)
        : new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())

      const completion = await openai.chat.completions.create({
        model,
        response_format: { type: 'json_object' },
        max_completion_tokens: 4000,
        messages: [
          {
            role: 'system',
            content:
              'You are a senior UPSC Sociology Optional current affairs editor. Convert ONLY the provided real news headline/description into a grounded, syllabus-linked sociology note in crisp Hinglish (Roman script + exact English sociological terms). Never invent fake statistics or quotes not implied by the source; use established sociological concepts/thinkers accurately. Strictly obey max chars: seoTitle <= 58, seoDescription <= 158 (complete sentence), summary <= 260.',
          },
          {
            role: 'user',
            content: `Real News Source: ${item.source}
Title: ${item.title}
Description: ${item.desc}
Available thinker slugs: ${thinkerList}

Return strict JSON with keys:
- headline (crisp UPSC sociology framing)
- slug (url-safe kebab-case, 5-9 words)
- paper ("P1" | "P2" | "Both")
- summary (130-240 chars)
- seoTitle (<=58 chars, complete)
- seoDescription (120-158 chars, complete sentence ending with period)
- bullets (4 crisp summary points)
- analysisMarkdown (550+ words with ## headings: 1. News Context, 2. Sociological Perspectives & Thinkers, 3. Paper 1 & Paper 2 Linkage, 4. Mains Answer Approach)
- keyTerms (4 items of { term, meaning })
- answerTip (80-200 chars)
- topicKeywords (2-4 syllabus keywords like "caste", "gender", "poverty", "education", "urban", "labour", "tribal", "religion")
- thinkerSlugs (1-3 slugs strictly from the available list)`,
          },
        ],
      })
      const raw = completion.choices[0]?.message?.content?.trim() ?? '{}'
      const parsed = caGenSchema.parse(JSON.parse(raw))
      generated.push({ source: item, date: parsedDate, data: parsed })
      console.log(`GEN CA [${generated.length}/${picked.length}] ${parsedDate} | ${parsed.slug}`)
    }
    fs.writeFileSync(CACHE_FILE, JSON.stringify(generated, null, 2), 'utf8')
  }

  const CTX = { disableRevalidate: true, skipExternal: true, ingestValidated: true }
  let created = 0
  let updated = 0

  for (const { source, date, data } of generated) {
    const cleanSlug = slugify(data.slug).slice(0, 100)
    const richContent = await markdownToLexical(payload, data.analysisMarkdown)
    const topicIds = topics
      .filter((t) => {
        const hay = `${t.title} ${t.slug ?? ''}`.toLowerCase()
        return data.topicKeywords.some((kw) => hay.includes(kw.toLowerCase()))
      })
      .map((t) => t.id)
      .slice(0, 3)
    const thinkerIds = data.thinkerSlugs
      .map((s) => validThinkers.get(s))
      .filter((id): id is number => typeof id === 'number')
      .slice(0, 4)

    const caDocData = {
      headline: data.headline,
      slug: cleanSlug,
      date: `${date}T06:00:00.000Z`,
      paper: data.paper,
      topics: topicIds,
      thinkers: thinkerIds,
      sources: [{ name: source.source, url: source.link }],
      summary: data.summary.slice(0, 280),
      seo: { title: data.seoTitle.slice(0, 60), description: data.seoDescription.slice(0, 160) },
      reviewStatus: 'approved' as const,
      sourceHash: sourceHash(`rss:${source.link}`),
      layout: [
        { blockType: 'summary', heading: 'Khabar ek nazar mein', points: data.bullets.map((text) => ({ text })) },
        { blockType: 'richText', content: richContent },
        { blockType: 'keyTerms', caption: 'Sociological Key Terms', rows: data.keyTerms },
        { blockType: 'callout', tone: 'tip', title: 'UPSC Mains Answer Tip', body: data.answerTip },
      ] as never,
      isAiGenerated: true,
      aiMeta: { model: process.env.WRITER_MODEL || 'gpt-4o-mini', promptVersion: 'fresh-rss-v1', relevance: 0.92, costUsd: 0 },
      _status: 'published' as const,
    }

    const existing = await payload.find({
      collection: 'current-affairs',
      where: { slug: { equals: cleanSlug } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
    if (existing.docs[0]) {
      await payload.update({ collection: 'current-affairs', id: existing.docs[0].id, data: caDocData, draft: false, overrideAccess: true, context: CTX })
      updated += 1
    } else {
      await payload.create({ collection: 'current-affairs', data: caDocData, draft: false, overrideAccess: true, context: CTX })
      created += 1
    }
    console.log(`[${existing.docs[0] ? 'UPDATED' : 'CREATED'}] /current-affairs/${date}/${cleanSlug}`)
  }

  console.log(`DONE CA (${isProd ? 'PROD' : 'LOCAL'}): created=${created}, updated=${updated}`)
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
