import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'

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

type ThinkerSeed = {
  name: string
  slug: string
  era: string
  keyIdeas: string[]
  summaryPoints: string[]
  topicKeywords: string[]
}

const MISSING_THINKERS: ThinkerSeed[] = [
  {
    name: 'Talcott Parsons',
    slug: 'talcott-parsons',
    era: '1902–1979',
    keyIdeas: ['Social System', 'AGIL Paradigm', 'Pattern Variables', 'Structural Functionalism', 'Voluntaristic Action'],
    summaryPoints: [
      'Architect of grand Structural-Functionalism who theorised how social order persists via shared value consensus.',
      'AGIL framework maps four functional prerequisites: Adaptation, Goal Attainment, Integration, and Latency.',
      'Pattern Variables classify social action along five dichotomous dilemmas (traditional vs modern societies).',
      'Critiqued by C. Wright Mills for grand theory abstraction and by Ralf Dahrendorf for ignoring conflict.',
    ],
    topicKeywords: ['parsons', 'social system', 'pattern variables'],
  },
  {
    name: 'George Herbert Mead',
    slug: 'gh-mead',
    era: '1863–1931',
    keyIdeas: ['Symbolic Interactionism', 'I and Me Self', 'Generalized Other', 'Play & Game Stages', 'Role-Taking'],
    summaryPoints: [
      'Founding figure of Symbolic Interactionism; argued the Mind and Self emerge strictly through social communication.',
      'Stages of self-development progress from Preparatory (imitation) to Play (significant others) to Game (generalized other).',
      'Dialectical Self balances the spontaneous, creative "I" with the socially internalised, normative "Me".',
      'Essential for Paper 1 Unit 4 questions on identity, socialisation, and critiques of macro-determinism.',
    ],
    topicKeywords: ['mead', 'self and identity', 'symbolic'],
  },
  {
    name: 'G. S. Ghurye',
    slug: 'gs-ghurye',
    era: '1893–1983',
    keyIdeas: ['Indological Perspective', 'Six Features of Caste', 'Backward Hindus (Tribes)', 'Cultural Assimilation', 'Rurbanization'],
    summaryPoints: [
      'Father of Indian Sociology; pioneered the book-view / Indological study of Indian society using Sanskritic texts.',
      'Outlined six defining features of caste in Caste and Race in India (1932): segmental division, hierarchy, commensality, disabilities, occupation, endogamy.',
      'Famous debate with Verrier Elwin: labelled tribes "Backward Hindus" advocating assimilation rather than isolation.',
      'Critiqued by M.N. Srinivas and Dalit scholars for over-relying on Brahmanical textual norms over lived reality.',
    ],
    topicKeywords: ['ghurye', 'indology', 'caste', 'tribes'],
  },
  {
    name: 'A. R. Desai',
    slug: 'ar-desai',
    era: '1915–1994',
    keyIdeas: ['Marxist Sociology in India', 'Social Background of Indian Nationalism', 'Path of Development Critique', 'Agrarian Class Struggle'],
    summaryPoints: [
      'Leading Indian Marxist sociologist who analysed Indian nationalism and state policy through historical materialism.',
      'In Social Background of Indian Nationalism (1948), linked freedom struggle phases to rising Indian bourgeoisie interests.',
      'Critiqued India’s post-independence welfare state and Green Revolution as capitalist modernisation favoring propertied elites.',
      'Direct bridge between Paper 1 (Karl Marx) and Paper 2 (Colonial rule, Rural transformation, State & Movements).',
    ],
    topicKeywords: ['desai', 'marxist', 'nationalism', 'agrarian'],
  },
  {
    name: 'Louis Dumont',
    slug: 'louis-dumont',
    era: '1911–1998',
    keyIdeas: ['Homo Hierarchicus', 'Purity and Pollution', 'Structuralist Study of Caste', 'Hierarchy vs Egalitarianism'],
    summaryPoints: [
      'French structuralist who analysed Indian caste in Homo Hierarchicus (1966) as an ideological system rooted in purity and pollution.',
      'Contrasted Western Homo Aequalis (individualism, equality) with Indian Homo Hierarchicus (holism, ritual hierarchy).',
      'Distinguished ritual status (Brahmin) as encompassing secular political-economic power (Kshatriya).',
      'Strongly critiqued by André Béteille, Gerald Berreman, and Joan Mencher for ignoring power, exploitation, and change.',
    ],
    topicKeywords: ['dumont', 'caste', 'untouchability'],
  },
  {
    name: 'André Béteille',
    slug: 'andre-beteille',
    era: '1934–present',
    keyIdeas: ['Caste, Class and Power', 'Harmonic vs Disharmonic Systems', 'Field View Critique of Dumont', 'Social Stratification'],
    summaryPoints: [
      'Conducted the classic Sripuram village study (Caste, Class and Power, 1965) applying Weber’s class-status-party triad in India.',
      'Showed how caste, class, and power moved from cumulative (closed) inequality toward dispersed (open) inequality.',
      'Distinguished harmonic systems (norm matches practice) from disharmonic systems (egalitarian Constitution vs unequal reality).',
      'Critiqued reservation debates and Indological/Dumontian cultural reductionism using rigorous comparative sociology.',
    ],
    topicKeywords: ['beteille', 'caste', 'agrarian', 'stratification'],
  },
  {
    name: 'Irawati Karve',
    slug: 'irawati-karve',
    era: '1905–1970',
    keyIdeas: ['Four Kinship Zones of India', 'Kinship Organization in India', 'Indology + Field View', 'Yuganta'],
    summaryPoints: [
      'India’s pioneering woman anthropologist and sociologist; synthesized Indology, linguistics, and empirical fieldwork.',
      'Mapped India into four distinct kinship zones (Northern, Central, Southern, Eastern) in Kinship Organization in India (1953).',
      'Contrasted North Indian exogamy and village distance with South Indian cross-cousin marriage and close-knit alliances.',
      'Core thinker for Paper 2 Kinship, Marriage, Family, and Gender inequality Mains answers.',
    ],
    topicKeywords: ['karve', 'kinship', 'lineage', 'family'],
  },
  {
    name: 'S. C. Dube',
    slug: 'sc-dube',
    era: '1922–1996',
    keyIdeas: ['Indian Village (Shamirpet)', 'Multiple Tradition Model', 'Community Development Critique', 'Modernization in India'],
    summaryPoints: [
      'Authored Indian Village (1955), a landmark holistic monograph on Shamirpet village integrating caste, ritual, economy, and leadership.',
      'Proposed the Multiple Tradition model (classical, regional, local, Western, emergent) refining Redfield’s Great/Little Tradition.',
      'Critiqued India’s early Community Development Programmes for ignoring village factionalism and caste-based power structures.',
    ],
    topicKeywords: ['village', 'rural', 'community development', 'modernization'],
  },
  {
    name: 'Auguste Comte',
    slug: 'auguste-comte',
    era: '1798–1857',
    keyIdeas: ['Positivism', 'Law of Three Stages', 'Hierarchy of Sciences', 'Social Statics & Dynamics'],
    summaryPoints: [
      'Coined the term "Sociology" and positioned it as the "Queen of Sciences" using empirical observation and experimentation.',
      'Law of Three Stages traces human thought from Theological to Metaphysical to Positive (scientific) stage.',
      'Distinguished Social Statics (order/integration) from Social Dynamics (progress/social change).',
      'Essential anchor for Paper 1 Unit 1 (Emergence) and Unit 2 (Positivism and its critique).',
    ],
    topicKeywords: ['comte', 'positivism', 'emergence', 'scientific method'],
  },
  {
    name: 'C. Wright Mills',
    slug: 'c-wright-mills',
    era: '1916–1962',
    keyIdeas: ['Sociological Imagination', 'The Power Elite', 'Personal Troubles vs Public Issues', 'Critique of Grand Theory'],
    summaryPoints: [
      'Coined "Sociological Imagination" (1959): connecting personal troubles of milieu to public issues of social structure and history.',
      'In The Power Elite (1956), argued interlocking corporate, political, and military leaders dominate modern democracy.',
      'Critiqued both Parsons’ "Grand Theory" (empty abstraction) and rigid "Abstracted Empiricism" (data without theory).',
    ],
    topicKeywords: ['mills', 'power elite', 'common sense', 'scope'],
  },
  {
    name: 'T. N. Madan',
    slug: 'tn-madan',
    era: '1933–present',
    keyIdeas: ['Critique of Indian Secularism', 'Religious Pluralism', 'Family & Kinship in Kashmir', 'Secularism in Its Place'],
    summaryPoints: [
      'Distinguished Western secularism (separation of church and state) from Indian society where religion pervades everyday life.',
      'Argued aggressive Western-style secularism alienates believers and fuels revivalism in South Asia (Secularism in Its Place, 1987).',
      'Core citation for Paper 1 Unit 8 (Religion & Secularization) and Paper 2 Unit 12/15 (Secularism & Communalism).',
    ],
    topicKeywords: ['secularism', 'communalism', 'religion', 'minorities'],
  },
  {
    name: 'Dipankar Gupta',
    slug: 'dipankar-gupta',
    era: '1949–present',
    keyIdeas: ['Hierarchy vs Difference in Caste', 'Whither the Indian Village', 'Interrogating Caste', 'Rurban Transformations'],
    summaryPoints: [
      'Challenged Dumont’s pure hierarchy thesis: argued castes view themselves through distinct pride and "difference", not inferiority.',
      'Highlighted the shrinking agrarian village ("Whither the Indian Village", 2005) as youth migrate toward non-farm urban livelihoods.',
      'Crucial contemporary Indian thinker for Paper 2 answers on caste politics, agrarian crisis, and citizenship.',
    ],
    topicKeywords: ['caste', 'village', 'urban', 'agrarian'],
  },
  {
    name: 'Antonio Gramsci',
    slug: 'antonio-gramsci',
    era: '1891–1937',
    keyIdeas: ['Cultural Hegemony', 'Organic Intellectuals', 'War of Position vs Maneuver', 'Civil Society & Ideology'],
    summaryPoints: [
      'Neo-Marxist thinker who explained how ruling classes maintain power via consent and ideology (Cultural Hegemony), not just coercion.',
      'Highlighted civil society institutions (media, schools, religion) as sites of ideological struggle ("War of Position").',
      'Used effectively in UPSC Paper 1 (Ideology, Power, Media) and Paper 2 (Subaltern studies, Caste dominance, Social movements).',
    ],
    topicKeywords: ['ideology', 'power', 'civil society', 'social movements'],
  },
  {
    name: 'Pierre Bourdieu',
    slug: 'pierre-bourdieu',
    era: '1930–2002',
    keyIdeas: ['Cultural Capital', 'Social Capital', 'Habitus & Field', 'Symbolic Violence', 'Educational Reproduction'],
    summaryPoints: [
      'Extended Marxian class analysis into Cultural, Social, and Symbolic Capital alongside economic wealth.',
      'Showed how schools reproduce inequality by rewarding dominant-class "Habitus" and linguistic codes as "merit".',
      'High-scoring thinker for Indian answers on coaching inequality, caste-class capital, and digital divide.',
    ],
    topicKeywords: ['education', 'stratification', 'inequality', 'class'],
  },
]

const CTX = { disableRevalidate: true, skipExternal: true }

async function run(): Promise<void> {
  const [{ getPayload }, { default: config }] = await Promise.all([
    import('payload'),
    import('@payload-config'),
  ])
  const payload = await getPayload({ config })
  const topicsRes = await payload.find({ collection: 'topics', limit: 500, depth: 0, draft: true, overrideAccess: true })
  const topics = topicsRes.docs

  let created = 0
  let updated = 0

  for (const t of MISSING_THINKERS) {
    const matchedTopicIds = topics
      .filter((topic) => {
        const hay = `${topic.title} ${topic.slug ?? ''} ${topic.summary ?? ''}`.toLowerCase()
        return t.topicKeywords.some((kw) => hay.includes(kw))
      })
      .map((topic) => topic.id)
      .slice(0, 6)

    const docData = {
      name: t.name,
      slug: t.slug,
      era: t.era,
      keyIdeas: t.keyIdeas.map((idea) => ({ idea })),
      layout: [
        {
          blockType: 'summary' as const,
          heading: `${t.name} — Core Contributions for UPSC Sociology`,
          points: t.summaryPoints.map((text) => ({ text })),
        },
        {
          blockType: 'callout' as const,
          tone: 'tip' as const,
          title: 'Mains Answer Writing Tip',
          body: `Link ${t.name}'s core concepts (${t.keyIdeas.slice(0, 3).join(', ')}) across Paper 1 theory and Paper 2 Indian case studies for high-scoring analytical answers.`,
        },
      ],
      _status: 'published' as const,
    }

    const existing = await payload.find({
      collection: 'thinkers',
      where: { slug: { equals: t.slug } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })

    let thinkerId: number
    if (existing.docs[0]) {
      const res = await payload.update({ collection: 'thinkers', id: existing.docs[0].id, data: docData, draft: false, overrideAccess: true, context: CTX })
      thinkerId = res.id
      updated += 1
    } else {
      const res = await payload.create({ collection: 'thinkers', data: docData, draft: false, overrideAccess: true, context: CTX })
      thinkerId = res.id
      created += 1
    }

    // Link thinker back to relevant topics if not already linked (so ThinkerView "Syllabus mein kahan" populates!)
    for (const topicId of matchedTopicIds) {
      const topicDoc = await payload.findByID({ collection: 'topics', id: topicId, depth: 0, overrideAccess: true })
      const current = Array.isArray(topicDoc.thinkers)
        ? topicDoc.thinkers.map((x) => (typeof x === 'number' ? x : x.id))
        : []
      if (!current.includes(thinkerId)) {
        await payload.update({
          collection: 'topics',
          id: topicId,
          data: { thinkers: [...current, thinkerId] },
          draft: false,
          overrideAccess: true,
          context: CTX,
        })
      }
    }

    console.log(`[${existing.docs[0] ? 'UPDATED' : 'CREATED'}] /thinkers/${t.slug} (linkedTopics=${matchedTopicIds.length})`)
  }

  console.log(`DONE (${isProd ? 'PROD' : 'LOCAL'}): created=${created}, updated=${updated}, total=${MISSING_THINKERS.length}`)
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
