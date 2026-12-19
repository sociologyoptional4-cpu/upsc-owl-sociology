import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'

const isProd = process.argv.includes('--prod')

function loadEnv(): Record<string, string> {
  const envPath = path.resolve(process.cwd(), '.env')
  const raw = fs.readFileSync(envPath, 'utf8')
  const out: Record<string, string> = {}
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!m) continue
    let v = m[2]!.trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
    out[m[1]!] = v
  }
  return out
}

const FIXED_BLOG_SEO: { slug: string; title: string; description: string }[] = [
  {
    slug: 'upsc-sociology-optional-syllabus-paper-1-paper-2-unit-wise',
    title: 'UPSC Sociology Optional Syllabus (Paper 1 & 2) Unit-Wise',
    description: 'Complete UPSC Sociology Optional syllabus for Paper 1 (10 units) & Paper 2 (15 units) with PYQ weightage, thinker links, and smart interlinking tips.',
  },
  {
    slug: 'sociology-optional-pyq-topic-wise-analysis-upsc',
    title: 'UPSC Sociology Optional PYQ Topic-Wise Analysis (2013–25)',
    description: 'Topic-wise UPSC Sociology Optional PYQ trends across Paper 1 and Paper 2. Identify repeat themes, high-weightage units, and thinker-linked answer cues.',
  },
  {
    slug: 'karl-marx-historical-materialism-alienation-upsc-sociology',
    title: 'Karl Marx Notes: Materialism, Alienation & Class Struggle',
    description: 'Master Karl Marx for UPSC Sociology Paper 1: Historical Materialism, Mode of Production, Alienation, Class Struggle, critiques, and Mains PYQ answers.',
  },
  {
    slug: 'emile-durkheim-social-facts-suicide-upsc-sociology-notes',
    title: 'Emile Durkheim Notes: Social Facts, Suicide & Religion',
    description: 'Complete Emile Durkheim notes for UPSC Sociology Paper 1: Social Facts, Division of Labour, Suicide typology, Sacred-Profane, critiques, and PYQs.',
  },
  {
    slug: 'max-weber-bureaucracy-protestant-ethic-ideal-types-upsc',
    title: 'Max Weber Notes: Bureaucracy, Ideal Types & Capitalism',
    description: 'Study Max Weber for UPSC Sociology Paper 1: Social Action, Ideal Types, Authority, Bureaucracy, Protestant Ethic, Iron Cage critique, and PYQs.',
  },
  {
    slug: 'talcott-parsons-pattern-variables-social-system-upsc-notes',
    title: 'Talcott Parsons Notes: AGIL, Social System & Variables',
    description: 'Structured Talcott Parsons notes for UPSC Sociology Paper 1: Social Action, AGIL model, Pattern Variables, Functionalist equilibrium, and critiques.',
  },
  {
    slug: 'robert-merton-reference-group-anomie-latent-manifest-upsc',
    title: 'Robert K. Merton Notes: Anomie, Reference Group & Functions',
    description: 'Robert K. Merton notes for UPSC Sociology Paper 1: Latent & Manifest Functions, Strain Theory (Anomie), Reference Groups, Middle-Range Theory & PYQs.',
  },
  {
    slug: 'gh-mead-symbolic-interactionism-self-identity-upsc-sociology',
    title: 'G.H. Mead Notes: Symbolic Interactionism, Self & I vs Me',
    description: 'G.H. Mead notes for UPSC Sociology Paper 1: Symbolic Interactionism, Play & Game stages, Generalized Other, I vs Me dialectic, critiques, and PYQs.',
  },
  {
    slug: 'sociology-as-a-science-positivism-interpretivism-upsc',
    title: 'Sociology as a Science: Positivism vs Interpretivism',
    description: 'Paper 1 Unit 2 notes: scientific method, Positivism & its critique, fact-value objectivity, non-positivist traditions, and mapped UPSC Sociology PYQs.',
  },
  {
    slug: 'social-stratification-mobility-weber-marx-davis-moore-upsc',
    title: 'Social Stratification & Mobility: Marx, Weber & Davis-Moore',
    description: 'UPSC Sociology Paper 1 Unit 5 notes comparing Functionalist, Marxist & Weberian stratification, class-status-gender dimensions, mobility, and PYQs.',
  },
  {
    slug: 'perspectives-on-indian-society-ghurye-srinivas-desai-upsc',
    title: 'Perspectives on Indian Society: Ghurye, Srinivas & Desai',
    description: 'UPSC Sociology Paper 2 Unit 1 notes comparing G.S. Ghurye (Indology), M.N. Srinivas (Structural-Functionalism), and A.R. Desai (Marxist) approaches.',
  },
  {
    slug: 'caste-system-in-india-sanskritisation-dominant-caste-upsc',
    title: 'Caste System in India: Ghurye, Dumont, Srinivas & Beteille',
    description: 'Comprehensive UPSC Sociology Paper 2 notes on Caste System: purity-pollution, untouchability, dominant caste, Sanskritisation, politics & PYQs.',
  },
  {
    slug: 'mn-srinivas-sanskritisation-westernisation-dominant-caste-upsc',
    title: 'M.N. Srinivas Notes: Sanskritisation & Dominant Caste',
    description: 'M.N. Srinivas notes for UPSC Sociology Paper 2: Field View, Sanskritisation, Westernisation, Dominant Caste, Rampura village study & critiques.',
  },
  {
    slug: 'rural-agrarian-social-structure-green-revolution-upsc-sociology',
    title: 'Rural & Agrarian Structure: Land Reforms & Green Revolution',
    description: 'UPSC Sociology Paper 2 notes on agrarian class structure, land reforms, Green Revolution inequalities, Panchayati Raj, and rural social change PYQs.',
  },
  {
    slug: 'tribal-communities-in-india-integration-isolation-upsc-sociology',
    title: 'Tribal Communities in India: Integration vs Isolation',
    description: 'UPSC Sociology Paper 2 notes on tribes: definitional problems, colonial policies, Elwin-Ghurye debate, Panchsheel, Xaxa Committee, FRA & PYQs.',
  },
  {
    slug: 'patriarchy-gender-family-marriage-changing-india-upsc-sociology',
    title: 'Patriarchy, Family & Marriage in Changing India Notes',
    description: 'UPSC Sociology notes on Indian family, joint household debate, lineage, patriarchy, sexual division of labour, live-in trends, and Mains PYQs.',
  },
  {
    slug: 'social-movements-india-farmers-dalit-women-environmental-upsc',
    title: 'Social Movements in Modern India: Dalit, Women & Farmers',
    description: 'UPSC Sociology Paper 2 notes on peasant, Dalit, backward class, women, environmental, and identity movements with thinkers and Mains PYQs.',
  },
  {
    slug: 'communalism-secularism-regionalism-india-upsc-sociology',
    title: 'Communalism, Secularism & Regionalism in India Notes',
    description: 'UPSC Sociology Paper 2 notes on communalism, Indian secularism debates (Madan, Nandy), regionalism, ethnic conflict, and national integration PYQs.',
  },
  {
    slug: 'how-to-score-300-plus-in-upsc-sociology-optional-strategy',
    title: 'How to Score 300+ in UPSC Sociology Optional Strategy',
    description: 'Actionable UPSC Sociology strategy to score 300+: Paper 1–2 interlinking, thinker citations, answer frameworks, current affairs linkage & revision.',
  },
  {
    slug: 'best-sociology-optional-booklist-notes-comparison-upsc',
    title: 'Best UPSC Sociology Optional Booklist & Notes Guide (2026)',
    description: 'Compare Haralambos, Ritzer, IGNOU, Ram Ahuja & Yogendra Singh. Pick the leanest high-yield UPSC Sociology Optional booklist and notes strategy.',
  },
  {
    slug: 'new',
    title: 'Objectivity in Sociology: Value Neutrality & Exam Validity',
    description: 'Explore objectivity, fact-value debates, and value neutrality in sociology with Max Weber, Gunnar Myrdal, and contemporary education case studies.',
  },
]

const DUPLICATE_SLUGS_TO_DRAFT = [
  'karl-marx-alienation-gig-economy-upsc',
  'emile-durkheim-social-fact-anomie-suicide-upsc',
  'max-weber-bureaucracy-ideal-types-upsc',
  'talcott-parsons-agil-pattern-variables-upsc',
  'robert-k-merton-strain-theory-reference-group-upsc',
  'gh-mead-symbolic-interactionism-self-identity',
  'mn-srinivas-sanskritization-dominant-caste-upsc',
  'upsc-sociology-mains-answer-writing-300-plus-framework',
  'ig-nou-haralambos-ritzer-best-sociology-booklist-upsc',
]

async function run(): Promise<void> {
  const env = loadEnv()
  const config = (() => {
    if (!isProd) return { connectionString: env.DATABASE_URL }
    const caPath = env.PROD_DATABASE_SSL_CA || path.resolve(process.cwd(), 'prod-ca-2021.crt')
    const ssl = caPath && fs.existsSync(caPath) ? { ca: fs.readFileSync(caPath, 'utf8'), rejectUnauthorized: true } : { rejectUnauthorized: false }
    const prodUrl = new URL(env.PROD_DATABASE_URL!)
    prodUrl.searchParams.delete('sslmode')
    prodUrl.searchParams.delete('sslrootcert')
    return { connectionString: prodUrl.toString(), ssl }
  })()

  const client = new pg.Client(config)
  await client.connect()

  let seoUpdated = 0
  for (const item of FIXED_BLOG_SEO) {
    if (item.title.length > 60) throw new Error(`Title > 60 chars: ${item.slug}`)
    if (item.description.length > 160) throw new Error(`Desc > 160 chars: ${item.slug}`)
    const res = await client.query(
      `UPDATE posts SET seo_title = $1, seo_description = $2, updated_at = NOW() WHERE slug = $3`,
      [item.title, item.description, item.slug],
    )
    seoUpdated += res.rowCount ?? 0
  }

  const draftRes = await client.query(
    `UPDATE posts SET _status = 'draft', updated_at = NOW() WHERE slug = ANY($1::text[]) AND _status = 'published'`,
    [DUPLICATE_SLUGS_TO_DRAFT],
  )

  const pageDescRes = await client.query(
    `UPDATE pages SET seo_description = $1, updated_at = NOW() WHERE path = $2 AND (seo_description IS NULL OR length(trim(seo_description)) < 20)`,
    [
      'Step-by-step UPSC Sociology Optional Mains answer writing guide: intro-body-conclusion templates, thinker citations, Paper 1–2 interlinking & diagrams.',
      'guides/answer-writing',
    ],
  )

  const countRes = await client.query(`SELECT count(*)::int AS live_posts FROM posts WHERE _status = 'published'`)
  await client.end()

  console.log(`DONE (${isProd ? 'PROD' : 'LOCAL'}):`, {
    seoUpdated,
    duplicatesUnpublishedToDraft: draftRes.rowCount ?? 0,
    pagesSeoFixed: pageDescRes.rowCount ?? 0,
    livePublishedPosts: countRes.rows[0]?.live_posts,
  })
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
