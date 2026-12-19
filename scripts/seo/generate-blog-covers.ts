import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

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

type CoverSpec = {
  slug: string
  kicker: string
  line1: string
  line2: string
  accent: string
  tint: string
}

export const SEO_BLOG_COVERS: CoverSpec[] = [
  { slug: 'upsc-sociology-optional-syllabus-paper-1-paper-2-unit-wise', kicker: 'FULL SYLLABUS MAP', line1: 'UPSC Sociology', line2: 'Paper 1 & 2 Syllabus', accent: '#ca8a04', tint: '#fef9c3' },
  { slug: 'sociology-optional-pyq-topic-wise-analysis-upsc', kicker: 'PYQ TREND ANALYSIS', line1: 'Topic-Wise PYQs', line2: 'Paper 1 & 2 Trends', accent: '#dc2626', tint: '#fee2e2' },
  { slug: 'karl-marx-historical-materialism-alienation-upsc-sociology', kicker: 'PAPER 1 · UNIT 4', line1: 'Karl Marx', line2: 'Materialism & Alienation', accent: '#dc2626', tint: '#fee2e2' },
  { slug: 'emile-durkheim-social-facts-suicide-upsc-sociology-notes', kicker: 'PAPER 1 · UNIT 4', line1: 'Émile Durkheim', line2: 'Social Facts & Suicide', accent: '#7c3aed', tint: '#ede9fe' },
  { slug: 'max-weber-bureaucracy-protestant-ethic-ideal-types-upsc', kicker: 'PAPER 1 · UNIT 4', line1: 'Max Weber', line2: 'Bureaucracy & Ideal Types', accent: '#0369a1', tint: '#e0f2fe' },
  { slug: 'talcott-parsons-pattern-variables-social-system-upsc-notes', kicker: 'PAPER 1 · UNIT 4', line1: 'Talcott Parsons', line2: 'AGIL & Pattern Variables', accent: '#15803d', tint: '#dcfce7' },
  { slug: 'robert-merton-reference-group-anomie-latent-manifest-upsc', kicker: 'PAPER 1 · UNIT 4', line1: 'Robert K. Merton', line2: 'Anomie & Reference Group', accent: '#c2410c', tint: '#ffedd5' },
  { slug: 'gh-mead-symbolic-interactionism-self-identity-upsc-sociology', kicker: 'PAPER 1 · UNIT 4', line1: 'G. H. Mead', line2: 'Self, I & Me Dialectic', accent: '#be185d', tint: '#fce7f3' },
  { slug: 'sociology-as-a-science-positivism-interpretivism-upsc', kicker: 'PAPER 1 · UNIT 2', line1: 'Sociology as Science', line2: 'Positivism vs Verstehen', accent: '#0f766e', tint: '#ccfbf1' },
  { slug: 'social-stratification-mobility-weber-marx-davis-moore-upsc', kicker: 'PAPER 1 · UNIT 5', line1: 'Stratification', line2: 'Marx, Weber & Mobility', accent: '#ca8a04', tint: '#fef9c3' },
  { slug: 'perspectives-on-indian-society-ghurye-srinivas-desai-upsc', kicker: 'PAPER 2 · UNIT 1', line1: 'Indian Society Views', line2: 'Ghurye, Srinivas & Desai', accent: '#15803d', tint: '#dcfce7' },
  { slug: 'caste-system-in-india-sanskritisation-dominant-caste-upsc', kicker: 'PAPER 2 · UNIT 4', line1: 'Caste System in India', line2: 'Dumont, Srinivas & Politics', accent: '#b91c1c', tint: '#fee2e2' },
  { slug: 'mn-srinivas-sanskritisation-westernisation-dominant-caste-upsc', kicker: 'INDIAN THINKER', line1: 'M. N. Srinivas', line2: 'Sanskritisation & Field View', accent: '#7c3aed', tint: '#ede9fe' },
  { slug: 'rural-agrarian-social-structure-green-revolution-upsc-sociology', kicker: 'PAPER 2 · UNIT 3', line1: 'Agrarian Structure', line2: 'Land Reforms & Green Rev', accent: '#166534', tint: '#dcfce7' },
  { slug: 'tribal-communities-in-india-integration-isolation-upsc-sociology', kicker: 'PAPER 2 · UNIT 5', line1: 'Tribal Communities', line2: 'Integration vs Isolation', accent: '#0369a1', tint: '#e0f2fe' },
  { slug: 'patriarchy-gender-family-marriage-changing-india-upsc-sociology', kicker: 'PAPER 2 · KINSHIP', line1: 'Patriarchy & Family', line2: 'Marriage in Changing India', accent: '#be185d', tint: '#fce7f3' },
  { slug: 'social-movements-india-farmers-dalit-women-environmental-upsc', kicker: 'PAPER 2 · UNIT 13', line1: 'Social Movements', line2: 'Dalit, Women & Farmers', accent: '#c2410c', tint: '#ffedd5' },
  { slug: 'communalism-secularism-regionalism-india-upsc-sociology', kicker: 'PAPER 2 · CHALLENGES', line1: 'Secularism & Society', line2: 'Communalism & Regionalism', accent: '#4338ca', tint: '#e0e7ff' },
  { slug: 'how-to-score-300-plus-in-upsc-sociology-optional-strategy', kicker: 'MAINS STRATEGY', line1: 'Score 300+ Strategy', line2: 'Interlinking & Frameworks', accent: '#ca8a04', tint: '#fef9c3' },
  { slug: 'best-sociology-optional-booklist-notes-comparison-upsc', kicker: 'BOOKLIST GUIDE', line1: 'Best Booklist (2026)', line2: 'Haralambos, Ritzer & IGNOU', accent: '#0f766e', tint: '#ccfbf1' },
]

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function buildSvg(spec: CoverSpec): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e5e7eb" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="#fffef9"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <circle cx="1070" cy="120" r="190" fill="${spec.tint}"/>
  <circle cx="1070" cy="120" r="145" fill="none" stroke="${spec.accent}" stroke-width="3" stroke-dasharray="10 8" opacity="0.5"/>
  <circle cx="140" cy="590" r="160" fill="${spec.tint}" opacity="0.7"/>
  <rect x="64" y="54" width="1072" height="522" rx="28" fill="#ffffff" stroke="#111111" stroke-width="5"/>
  <rect x="64" y="54" width="18" height="522" rx="8" fill="${spec.accent}"/>
  <rect x="128" y="114" width="290" height="44" rx="22" fill="${spec.tint}" stroke="#111111" stroke-width="3"/>
  <text x="273" y="143" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="800" letter-spacing="1.5" fill="#111111">${esc(spec.kicker)}</text>
  <text x="128" y="275" font-family="system-ui, -apple-system, sans-serif" font-size="78" font-weight="900" fill="#111111">${esc(spec.line1)}</text>
  <text x="128" y="362" font-family="system-ui, -apple-system, sans-serif" font-size="56" font-weight="800" fill="${spec.accent}">${esc(spec.line2)}</text>
  <line x1="128" y1="418" x2="720" y2="418" stroke="#111111" stroke-width="3" stroke-dasharray="8 8" opacity="0.25"/>
  <text x="128" y="476" font-family="system-ui, -apple-system, sans-serif" font-size="26" font-weight="700" fill="#374151">Notes · Thinkers · Mapped UPSC PYQs · English &amp; Hinglish</text>
  <rect x="128" y="502" width="320" height="42" rx="8" fill="#111111"/>
  <text x="288" y="530" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="800" fill="#facc15">UPSC OWL · sociology4upsc.com</text>
  <circle cx="1010" cy="450" r="78" fill="${spec.tint}" stroke="#111111" stroke-width="4"/>
  <text x="1010" y="466" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="54" font-weight="900" fill="#111111">PYQ</text>
</svg>`
}

async function generateFilesOnly(): Promise<void> {
  const outDir = path.resolve(process.cwd(), 'public/assets/blog')
  fs.mkdirSync(outDir, { recursive: true })
  for (const spec of SEO_BLOG_COVERS) {
    const filename = `seo-${spec.slug.slice(0, 40)}.webp`
    const filePath = path.join(outDir, filename)
    const svg = buildSvg(spec)
    await sharp(Buffer.from(svg)).webp({ quality: 86 }).toFile(filePath)
    console.log(`GEN ${filename}`)
  }
}

async function attachInDb(): Promise<void> {
  const [{ getPayload }, { default: config }] = await Promise.all([
    import('payload'),
    import('@payload-config'),
  ])
  const payload = await getPayload({ config })
  const outDir = path.resolve(process.cwd(), 'public/assets/blog')
  const CTX = { disableRevalidate: true, skipBlogOrganize: true, skipExternal: true }

  let attached = 0
  for (const spec of SEO_BLOG_COVERS) {
    const filename = `seo-${spec.slug.slice(0, 40)}.webp`
    const filePath = path.join(outDir, filename)
    if (!fs.existsSync(filePath)) {
      await sharp(Buffer.from(buildSvg(spec))).webp({ quality: 86 }).toFile(filePath)
    }

    const existingMedia = await payload.find({
      collection: 'media',
      where: { filename: { equals: filename } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    let mediaId: number
    if (existingMedia.docs[0]) {
      mediaId = existingMedia.docs[0].id
    } else {
      const buf = fs.readFileSync(filePath)
      const created = await payload.create({
        collection: 'media',
        data: {
          alt: `${spec.line1} — ${spec.line2} (UPSC Sociology Optional)`,
          credit: 'UPSC OWL Sociology',
          license: 'own',
        } as never,
        file: {
          data: buf,
          mimetype: 'image/webp',
          name: filename,
          size: buf.length,
        },
        overrideAccess: true,
        context: CTX,
      })
      mediaId = created.id
    }

    const postRes = await payload.find({
      collection: 'posts',
      where: { slug: { equals: spec.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const post = postRes.docs[0]
    if (!post) continue
    await payload.update({
      collection: 'posts',
      id: post.id,
      data: {
        cover: mediaId,
        seo: { ...(post.seo ?? {}), ogImage: mediaId },
      },
      draft: false,
      overrideAccess: true,
      context: CTX,
    })
    attached += 1
    console.log(`ATTACHED [${attached}/20] ${spec.slug} -> media#${mediaId} (${filename})`)
  }
  console.log(`DONE (${isProd ? 'PROD' : 'LOCAL'}): attached=${attached}`)
  process.exit(0)
}

if (process.argv.includes('--files-only')) {
  generateFilesOnly().catch((err) => {
    console.error(err)
    process.exit(1)
  })
} else {
  attachInDb().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
