import 'dotenv/config'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

import { pyqSlug } from '../../src/lib/data/pyq-slug'

const isProd = process.argv.includes('--prod')
if (isProd) {
  ;(process.env as Record<string, string>).NODE_ENV = 'production'
  const prodUrl = process.env.PROD_DATABASE_URL
  if (!prodUrl) throw new Error('PROD_DATABASE_URL missing in .env')
  process.env.DATABASE_URL = prodUrl
  const caEnv = process.env.DATABASE_SSL_CA
  const caPath = path.resolve(process.cwd(), 'prod-ca-2021.crt')
  if (caEnv && !caEnv.includes('BEGIN CERTIFICATE') && fs.existsSync(caEnv)) {
    process.env.DATABASE_SSL_CA = fs.readFileSync(caEnv, 'utf8')
  } else if (!caEnv && fs.existsSync(caPath)) {
    process.env.DATABASE_SSL_CA = fs.readFileSync(caPath, 'utf8')
  }
}

const SITE = 'https://sociology4upsc.com'
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const OUT_DIR = path.resolve(process.cwd(), 'public/downloads')
const TMP_DIR = path.resolve(process.cwd(), '.pdf-tmp')

function esc(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function extractText(node: unknown, out: string[] = []): string[] {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    for (const child of node) extractText(child, out)
    return out
  }
  const obj = node as Record<string, unknown>
  if (typeof obj.text === 'string' && obj.text.trim()) out.push(obj.text.trim())
  if (typeof obj.body === 'string' && obj.body.trim()) out.push(obj.body.trim())
  if (typeof obj.heading === 'string' && obj.heading.trim()) out.push(obj.heading.trim())
  if (obj.content) extractText(obj.content, out)
  if (obj.root) extractText(obj.root, out)
  if (Array.isArray(obj.points)) extractText(obj.points, out)
  if (Array.isArray(obj.children)) extractText(obj.children, out)
  return out
}

function truncateWord(raw: string, max: number): string {
  const clean = raw.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '')}…`
}

const CLASSIC_THINKER_FALLBACK: Record<string, { era: string; ideas: string[]; summary: string }> = {
  'karl-marx': {
    era: '1818–1883',
    ideas: ['Historical Materialism', 'Mode of Production', 'Alienation', 'Class Struggle'],
    summary: 'Analyzed capitalism as an antagonistic mode of production rooted in surplus extraction, alienation, false consciousness, and revolutionary class struggle.',
  },
  'emile-durkheim': {
    era: '1858–1917',
    ideas: ['Social Facts', 'Division of Labour', 'Suicide Typology', 'Elementary Forms of Religion'],
    summary: 'Established sociology as an empirical science studying sui generis social facts, mechanical vs. organic solidarity, anomie, and collective conscience.',
  },
  'max-weber': {
    era: '1864–1920',
    ideas: ['Social Action & Verstehen', 'Ideal Types', 'Bureaucracy', 'Protestant Ethic'],
    summary: 'Advocated interpretive sociology integrating meaning and causality; examined authority types, rationalization, iron cage, and class-status-party stratification.',
  },
  'robert-k-merton': {
    era: '1910–2003',
    ideas: ['Middle-Range Theories', 'Latent & Manifest Functions', 'Anomie & Strain', 'Reference Groups'],
    summary: 'Refined structural functionalism by distinguishing manifest/latent functions, dysfunctions, functional alternatives, and modes of individual adaptation to strain.',
  },
  'vilfredo-pareto': {
    era: '1848–1923',
    ideas: ['Circulation of Elites', 'Lions & Foxes', 'Logical vs Non-Logical Action', 'Residues & Derivations'],
    summary: 'Formulated the classic elite theory arguing history is a graveyard of aristocracies, oscillating between rentier (lion) and speculator (fox) governing elites.',
  },
  'br-ambedkar': {
    era: '1891–1956',
    ideas: ['Annihilation of Caste', 'Graded Inequality', 'Endogamy & Gender', 'Constitutional Morality'],
    summary: 'Critiqued caste as graded inequality sustained by endogamy and scriptural authority; championed social democracy, liberty, equality, and fraternity.',
  },
  'm-n-srinivas': {
    era: '1916–1999',
    ideas: ['Sanskritisation', 'Westernisation', 'Dominant Caste', 'Field View vs Book View'],
    summary: 'Pioneered intensive ethnographic village studies in India (Rampura), analyzing dynamic caste mobility, secularisation, and vote-bank politics.',
  },
  'yogendra-singh': {
    era: '1932–2020',
    ideas: ['Modernization of Indian Tradition', 'Little & Great Traditions', 'Orthogenetic vs Heterogenetic Change'],
    summary: 'Synthesized internal and external forces shaping Indian modernity, arguing traditional institutions adapt structurally rather than disappearing.',
  },
}

function baseCss(subtitle: string): string {
  return `
  @page {
    size: A4;
    margin: 16mm 13mm 18mm 13mm;
    @bottom-left {
      content: "UPSC OWL Sociology · sociology4upsc.com";
      font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
      font-size: 7.5pt;
      color: #6b7280;
    }
    @bottom-center {
      content: "${subtitle}";
      font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
      font-size: 7.5pt;
      color: #9ca3af;
    }
    @bottom-right {
      content: "Page " counter(page) " of " counter(pages);
      font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
      font-size: 7.5pt;
      font-weight: 600;
      color: #374151;
    }
  }
  @page :first {
    @bottom-left { content: none; }
    @bottom-center { content: none; }
    @bottom-right { content: none; }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Arial, sans-serif;
    color: #141414;
    font-size: 9pt;
    line-height: 1.45;
    background: #ffffff;
  }
  a { color: #991b1b; text-decoration: none; }
  .cover {
    border: 2.5px solid #141414;
    border-radius: 14px;
    padding: 28px 30px;
    background: linear-gradient(155deg, #fffdf5 0%, #fef3c7 52%, #e0f2fe 100%);
    page-break-after: always;
    min-height: 245mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .brand { font-size: 13pt; font-weight: 900; letter-spacing: 0.04em; text-transform: uppercase; }
  .brand span { color: #b91c1c; }
  .badge {
    display: inline-block;
    background: #141414;
    color: #ffffff;
    font-size: 8pt;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 5px 12px;
    border-radius: 4px;
    margin-bottom: 18px;
  }
  .cover h1 { font-size: 28pt; line-height: 1.12; margin: 0 0 14px; font-weight: 900; letter-spacing: -0.02em; }
  .cover p.lead { font-size: 11.5pt; color: #374151; max-width: 92%; margin: 0 0 24px; line-height: 1.5; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 20px; }
  .stat {
    background: #ffffff;
    border: 2px solid #141414;
    border-radius: 10px;
    padding: 12px 14px;
  }
  .stat strong { display: block; font-size: 19pt; font-weight: 900; color: #141414; }
  .stat span { font-size: 8pt; color: #4b5563; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
  .cover-footer {
    border-top: 2px solid #141414;
    padding-top: 14px;
    display: flex;
    justify-content: space-between;
    font-size: 8.5pt;
    color: #374151;
    font-weight: 600;
  }
  h2.paper-banner {
    background: #141414;
    color: #ffffff;
    padding: 8px 14px;
    border-radius: 7px;
    font-size: 13pt;
    margin: 0 0 12px;
    page-break-after: avoid;
  }
  h2.paper-banner.p2 { background: #1e3a5f; }
  .unit-block { margin-bottom: 14px; break-inside: auto; }
  .unit-head {
    background: #fef3c7;
    border: 1.5px solid #141414;
    border-radius: 6px;
    padding: 6px 10px;
    font-size: 10pt;
    font-weight: 800;
    margin-bottom: 6px;
    display: flex;
    justify-content: space-between;
    page-break-after: avoid;
  }
  .unit-head.p2 { background: #dcfce7; }
  .topic-card {
    border: 1px solid #d1d5db;
    border-left: 3.5px solid #141414;
    border-radius: 5px;
    padding: 7px 10px;
    margin-bottom: 6px;
    break-inside: avoid;
  }
  .topic-title { font-weight: 800; font-size: 9pt; color: #111827; margin-bottom: 2px; }
  .topic-meta { font-size: 7.5pt; color: #6b7280; margin-top: 3px; }
  .pyq-item {
    border: 1px solid #e5e7eb;
    border-left: 3px solid #b91c1c;
    border-radius: 4px;
    padding: 6px 9px;
    margin-bottom: 5px;
    break-inside: avoid;
  }
  .pyq-meta { font-size: 7.2pt; font-weight: 700; color: #b91c1c; margin-bottom: 2px; text-transform: uppercase; letter-spacing: 0.03em; }
  .pyq-q { font-size: 8.6pt; color: #111827; font-weight: 600; }
  .pyq-tags { font-size: 7.2pt; color: #4b5563; margin-top: 2px; }
  .thinker-card {
    border: 1.5px solid #141414;
    border-radius: 8px;
    padding: 10px 13px;
    margin-bottom: 9px;
    background: #fafafa;
    break-inside: avoid;
  }
  .thinker-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; margin-bottom: 6px; }
  .thinker-name { font-size: 11.5pt; font-weight: 900; color: #111827; }
  .thinker-era { font-size: 8pt; font-weight: 700; color: #6b7280; }
  .chips { display: flex; flex-wrap: wrap; gap: 4px; margin: 5px 0; }
  .chip { background: #fef3c7; border: 1px solid #141414; border-radius: 999px; padding: 1.5px 7px; font-size: 7.2pt; font-weight: 700; color: #111827; }
  .cta-page {
    border: 2.5px solid #141414;
    border-radius: 14px;
    padding: 26px;
    background: #fef9c3;
    margin-top: 18px;
    break-inside: avoid;
    text-align: center;
  }
  .cta-page h3 { font-size: 16pt; margin: 0 0 8px; font-weight: 900; }
  .cta-page p { font-size: 9.5pt; color: #374151; max-width: 85%; margin: 0 auto 14px; }
  .cta-links { display: flex; justify-content: center; gap: 14px; font-size: 9pt; font-weight: 800; }
  .cta-btn { border: 2px solid #141414; background: #141414; color: #ffffff !important; padding: 8px 16px; border-radius: 6px; }
  .cta-btn.alt { background: #ffffff; color: #141414 !important; }
  .page-break { page-break-before: always; }
  `
}

function ctaBox(): string {
  return `
  <div class="cta-page">
    <h3>Unlock Complete Bilingual Notes, Mind Maps &amp; 597 Solved PYQs</h3>
    <p>Paper 1 Units 1–5 and Paper 2 Unit 1 are FREE forever on UPSC OWL Sociology. Upgrade to Pro for complete Paper 1 &amp; Paper 2 coverage, daily current affairs linkages, and model answers in English + Hinglish.</p>
    <div class="cta-links">
      <a class="cta-btn" href="${SITE}/pro">Unlock Pro Pass → sociology4upsc.com/pro</a>
      <a class="cta-btn alt" href="https://t.me/sociologyoptional4">Join Free Telegram Channel</a>
    </div>
  </div>`
}

function renderPdf(htmlName: string, html: string, outFile: string): void {
  const htmlPath = path.join(TMP_DIR, htmlName)
  fs.writeFileSync(htmlPath, html, 'utf8')
  const outPath = path.join(OUT_DIR, outFile)
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-pdf-header-footer',
    `--print-to-pdf=${outPath}`,
    `file://${htmlPath}`,
  ], { stdio: 'pipe' })
  const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1)
  console.log(`[PDF] ${outFile} (${sizeKb} KB)`)
}

async function run(): Promise<void> {
  if (!fs.existsSync(CHROME)) throw new Error(`Chrome binary not found at ${CHROME}`)
  fs.mkdirSync(OUT_DIR, { recursive: true })
  fs.mkdirSync(TMP_DIR, { recursive: true })

  const [{ getPayload }, { default: config }] = await Promise.all([
    import('payload'),
    import('@payload-config'),
  ])
  const payload = await getPayload({ config })

  const [papersRes, unitsRes, topicsRes, pyqsRes, thinkersRes] = await Promise.all([
    payload.find({ collection: 'papers', limit: 10, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'units', limit: 100, depth: 1, sort: 'number', overrideAccess: true }),
    payload.find({ collection: 'topics', where: { _status: { equals: 'published' } }, limit: 500, depth: 2, draft: false, overrideAccess: true }),
    payload.find({ collection: 'pyqs', where: { _status: { equals: 'published' } }, limit: 1500, depth: 2, sort: '-year,qno', draft: false, overrideAccess: true }),
    payload.find({ collection: 'thinkers', where: { _status: { equals: 'published' } }, limit: 100, depth: 2, sort: 'name', draft: false, overrideAccess: true }),
  ])

  const papers = papersRes.docs.sort((a, b) => (a.code === 'P1' ? -1 : b.code === 'P1' ? 1 : 0))
  const units = unitsRes.docs
  const topics = topicsRes.docs
  const pyqs = pyqsRes.docs
  const thinkers = [...thinkersRes.docs].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))

  // Verify pyqSlug uniqueness across all live PYQs
  const slugCounts = new Map<string, number>()
  for (const q of pyqs) {
    const s = pyqSlug({ year: q.year, paper: q.paper, qno: q.qno, question: q.question })
    slugCounts.set(s, (slugCounts.get(s) ?? 0) + 1)
  }
  const collisions = [...slugCounts.entries()].filter(([, c]) => c > 1)
  console.log(`Data loaded: papers=${papers.length} units=${units.length} topics=${topics.length} pyqs=${pyqs.length} thinkers=${thinkers.length} pyq_slug_collisions=${collisions.length}`)
  if (collisions.length > 0) console.log('Collisions sample:', collisions.slice(0, 5))

  const today = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date())

  // Count PYQs per topic
  const topicPyqCount = new Map<number, number>()
  for (const q of pyqs) {
    for (const t of q.topics ?? []) {
      const id = typeof t === 'object' ? t.id : t
      if (typeof id === 'number') topicPyqCount.set(id, (topicPyqCount.get(id) ?? 0) + 1)
    }
  }

  // ── 1. SYLLABUS PDF ──
  const syllabusSections = papers.map((paper, pIdx) => {
    const pUnits = units
      .filter((u) => (typeof u.paper === 'object' ? u.paper?.id : u.paper) === paper.id)
      .sort((a, b) => a.number - b.number)
    const unitHtml = pUnits.map((u) => {
      const uTopics = topics
        .filter((t) => (typeof t.unit === 'object' ? t.unit?.id : t.unit) === u.id)
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
      const isFree = (paper.code === 'P1' && u.number <= 5) || (paper.code === 'P2' && u.number <= 1)
      const tHtml = uTopics.map((t) => {
        const href = `${SITE}/syllabus/${paper.slug}/${u.slug}/${t.slug}`
        const count = topicPyqCount.get(t.id) ?? 0
        return `
        <div class="topic-card">
          <div class="topic-title"><a href="${href}">${esc(t.title)}</a></div>
          ${t.summary ? `<div>${esc(truncateWord(t.summary, 320))}</div>` : ''}
          <div class="topic-meta">${count} Mapped PYQs · <a href="${href}">Read notes online →</a></div>
        </div>`
      }).join('')
      return `
      <div class="unit-block">
        <div class="unit-head ${paper.code === 'P2' ? 'p2' : ''}">
          <span>Unit ${u.number}: ${esc(u.title)}</span>
          <span>${isFree ? 'FREE ONLINE' : 'PRO NOTES'} · ${uTopics.length} chapters</span>
        </div>
        ${tHtml}
      </div>`
    }).join('')
    const cleanPaperTitle = paper.title.replace(/^Paper\s+[12]\s*[:–—-]\s*/i, '')
    return `${pIdx > 0 ? '<div class="page-break"></div>' : ''}<h2 class="paper-banner ${paper.code === 'P2' ? 'p2' : ''}">${paper.code === 'P1' ? 'Paper 1' : 'Paper 2'}: ${esc(cleanPaperTitle)}</h2>${unitHtml}`
  }).join('')

  const syllabusHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>UPSC Sociology Optional Syllabus (Paper 1 &amp; 2)</title><style>${baseCss('Complete Sociology Syllabus P1 + P2')}</style></head><body>
    <section class="cover">
      <div>
        <div class="brand">UPSC <span>OWL</span> Sociology</div>
        <div style="margin-top:42px;">
          <span class="badge">Free Revision PDF · Updated ${esc(today)}</span>
          <h1>UPSC Sociology Optional<br>Complete Syllabus<br>(Paper 1 &amp; Paper 2)</h1>
          <p class="lead">Every official unit and chapter mapped cleanly with concise summaries, PYQ frequency counts, and direct links to interactive bilingual notes (English + Hinglish) on sociology4upsc.com.</p>
          <div class="stats">
            <div class="stat"><strong>${papers.length}</strong><span>Papers</span></div>
            <div class="stat"><strong>${units.length}</strong><span>Units</span></div>
            <div class="stat"><strong>${topics.length}</strong><span>Chapters Mapped</span></div>
          </div>
        </div>
      </div>
      <div class="cover-footer">
        <span>Paper 1 Units 1–5 &amp; Paper 2 Unit 1 FREE</span>
        <a href="${SITE}/syllabus">${SITE}/syllabus</a>
      </div>
    </section>
    ${syllabusSections}
    ${ctaBox()}
  </body></html>`
  renderPdf('syllabus.html', syllabusHtml, 'upsc-sociology-optional-syllabus-paper-1-2.pdf')

  // ── 2. PYQ BANK PDF ──
  const minYear = pyqs.reduce((m, q) => Math.min(m, q.year), 9999)
  const maxYear = pyqs.reduce((m, q) => Math.max(m, q.year), 0)
  const pyqSections = (['P1', 'P2'] as const).map((code, pIdx) => {
    const paper = papers.find((p) => p.code === code)
    const pQs = pyqs.filter((q) => q.paper === code).sort((a, b) => b.year - a.year || a.qno.localeCompare(b.qno, undefined, { numeric: true }))
    const byYear = new Map<number, typeof pQs>()
    for (const q of pQs) {
      const list = byYear.get(q.year) ?? []
      list.push(q)
      byYear.set(q.year, list)
    }
    const yearBlocks = [...byYear.entries()].map(([yr, list]) => {
      const itemsHtml = list.map((q) => {
        const s = pyqSlug({ year: q.year, paper: q.paper, qno: q.qno, question: q.question })
        const topicNames = (q.topics ?? []).map((t) => (typeof t === 'object' ? t.title : '')).filter(Boolean).slice(0, 2)
        const thinkerNames = (q.thinkers ?? []).map((t) => (typeof t === 'object' ? t.name : '')).filter(Boolean).slice(0, 3)
        return `
        <div class="pyq-item">
          <div class="pyq-meta">${yr} · ${code === 'P1' ? 'Paper 1' : 'Paper 2'} · ${esc(q.qno)} · ${q.marks} Marks</div>
          <div class="pyq-q"><a href="${SITE}/pyq/q/${s}" style="color:#111827;">${esc(q.question)}</a></div>
          ${(topicNames.length || thinkerNames.length) ? `<div class="pyq-tags">${topicNames.length ? `<strong>Topic:</strong> ${esc(topicNames.join(' · '))}` : ''}${topicNames.length && thinkerNames.length ? ' &nbsp;|&nbsp; ' : ''}${thinkerNames.length ? `<strong>Thinkers:</strong> ${esc(thinkerNames.join(', '))}` : ''}</div>` : ''}
        </div>`
      }).join('')
      return `<div class="unit-block"><div class="unit-head ${code === 'P2' ? 'p2' : ''}"><span>UPSC Mains ${yr} — ${code === 'P1' ? 'Paper 1' : 'Paper 2'}</span><span>${list.length} questions</span></div>${itemsHtml}</div>`
    }).join('')
    const cleanPaperTitle = (paper?.title ?? code).replace(/^Paper\s+[12]\s*[:–—-]\s*/i, '')
    return `${pIdx > 0 ? '<div class="page-break"></div>' : ''}<h2 class="paper-banner ${code === 'P2' ? 'p2' : ''}">${code === 'P1' ? 'Paper 1' : 'Paper 2'}: ${esc(cleanPaperTitle)} (${pQs.length} PYQs)</h2>${yearBlocks}`
  }).join('')

  const pyqHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>UPSC Sociology Optional PYQ Bank (${minYear}–${maxYear})</title><style>${baseCss(`UPSC Sociology PYQ Bank ${minYear}–${maxYear}`)}</style></head><body>
    <section class="cover">
      <div>
        <div class="brand">UPSC <span>OWL</span> Sociology</div>
        <div style="margin-top:42px;">
          <span class="badge">Complete Topic-Mapped Bank · ${minYear}–${maxYear}</span>
          <h1>UPSC Sociology Optional<br>${pyqs.length} Previous Year<br>Questions (P1 &amp; P2)</h1>
          <p class="lead">Every Mains question arranged year-wise and paper-wise with marks, question number, mapped syllabus topics, relevant thinkers, and clickable links to its 4-step answer-writing framework online.</p>
          <div class="stats">
            <div class="stat"><strong>${pyqs.length}</strong><span>Total PYQs</span></div>
            <div class="stat"><strong>${pyqs.filter((q) => q.paper === 'P1').length}</strong><span>Paper 1 Qs</span></div>
            <div class="stat"><strong>${pyqs.filter((q) => q.paper === 'P2').length}</strong><span>Paper 2 Qs</span></div>
          </div>
        </div>
      </div>
      <div class="cover-footer">
        <span>Click any question to open its online answer framework</span>
        <a href="${SITE}/pyq">${SITE}/pyq</a>
      </div>
    </section>
    ${pyqSections}
    ${ctaBox()}
  </body></html>`
  renderPdf('pyq-bank.html', pyqHtml, 'upsc-sociology-pyq-bank-paper-1-2.pdf')

  // Map linked topics & PYQ counts per thinker
  const thinkerTopicNames = new Map<number, string[]>()
  for (const t of topics) {
    for (const ref of t.thinkers ?? []) {
      const id = typeof ref === 'object' ? ref.id : ref
      if (typeof id === 'number') {
        const list = thinkerTopicNames.get(id) ?? []
        if (list.length < 3) list.push(t.title)
        thinkerTopicNames.set(id, list)
      }
    }
  }
  const thinkerPyqCount = new Map<number, number>()
  for (const q of pyqs) {
    for (const ref of q.thinkers ?? []) {
      const id = typeof ref === 'object' ? ref.id : ref
      if (typeof id === 'number') thinkerPyqCount.set(id, (thinkerPyqCount.get(id) ?? 0) + 1)
    }
  }

  // ── 3. THINKERS CHEAT SHEET PDF ──
  const thinkerCards = thinkers.map((th) => {
    const fb = th.slug ? CLASSIC_THINKER_FALLBACK[th.slug] : undefined
    const dbIdeas = (th.keyIdeas ?? []).map((k) => (typeof k === 'object' && k?.idea ? k.idea : '')).filter(Boolean)
    const ideas = dbIdeas.length > 0 ? dbIdeas : (fb?.ideas ?? [])
    const era = th.era || fb?.era || ''
    const rawOverview = extractText(th.layout).join(' ').replace(/\s+/g, ' ').trim()
    const excerpt = truncateWord(rawOverview || fb?.summary || '', 300)
    const linked = thinkerTopicNames.get(th.id) ?? []
    const pyqCount = thinkerPyqCount.get(th.id) ?? 0
    const href = `${SITE}/thinkers/${th.slug}`
    return `
    <div class="thinker-card">
      <div class="thinker-head">
        <a class="thinker-name" href="${href}">${esc(th.name)}</a>
        <span class="thinker-era">${esc(era)}</span>
      </div>
      ${ideas.length ? `<div class="chips">${ideas.map((i) => `<span class="chip">${esc(i)}</span>`).join('')}</div>` : ''}
      ${excerpt ? `<div style="font-size:8.3pt;color:#374151;margin-top:4px;">${esc(excerpt)}</div>` : ''}
      <div class="topic-meta">${pyqCount > 0 ? `<strong>${pyqCount} mapped PYQs</strong> · ` : ''}${linked.length ? `Syllabus: ${esc(linked.slice(0, 2).join('; '))} · ` : ''}<a href="${href}">Open notes →</a></div>
    </div>`
  }).join('')

  const thinkersHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>UPSC Sociology ${thinkers.length} Thinkers Cheat Sheet</title><style>${baseCss(`${thinkers.length} Key Thinkers Cheat Sheet`)}</style></head><body>
    <section class="cover">
      <div>
        <div class="brand">UPSC <span>OWL</span> Sociology</div>
        <div style="margin-top:42px;">
          <span class="badge">High-Yield Revision Sheet · Updated ${esc(today)}</span>
          <h1>${thinkers.length} Essential Sociological<br>Thinkers Cheat Sheet<br>(Paper 1 &amp; Paper 2)</h1>
          <p class="lead">Classical European theorists, modern American functionalists &amp; interactionists, and Indian sociologists — key concepts, eras, and quick revision summaries compiled for rapid Mains recall.</p>
          <div class="stats">
            <div class="stat"><strong>${thinkers.length}</strong><span>Thinkers</span></div>
            <div class="stat"><strong>P1 + P2</strong><span>Full Coverage</span></div>
            <div class="stat"><strong>Free</strong><span>Print-Ready A4</span></div>
          </div>
        </div>
      </div>
      <div class="cover-footer">
        <span>Use alongside Paper 1 Unit 4 &amp; Paper 2 Unit 1 notes</span>
        <a href="${SITE}/thinkers">${SITE}/thinkers</a>
      </div>
    </section>
    <h2 class="paper-banner">Complete Thinker Reference (${thinkers.length} Sociologists)</h2>
    ${thinkerCards}
    ${ctaBox()}
  </body></html>`
  renderPdf('thinkers.html', thinkersHtml, 'upsc-sociology-thinkers-cheat-sheet.pdf')

  fs.rmSync(TMP_DIR, { recursive: true, force: true })
  console.log('ALL 3 PDFs GENERATED SUCCESSFULLY.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
