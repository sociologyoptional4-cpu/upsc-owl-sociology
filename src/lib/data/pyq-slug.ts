import { slugify } from '@/lib/slug'

import type { PaperCode } from './types'

export type PyqSlugInput = {
  year: number
  paper: PaperCode | string
  qno: string
  question: string
}

/** Pure, deterministic, SEO-friendly slug for an individual UPSC Sociology PYQ. */
export function pyqSlug(item: PyqSlugInput): string {
  const paperPart = item.paper.toString().toLowerCase() === 'p2' ? 'p2' : 'p1'
  const qnoPart = slugify(item.qno) || 'q'
  const wordsPart = slugify(item.question.split(/\s+/).slice(0, 7).join(' '))
    .slice(0, 52)
    .replace(/-+$/g, '')
  const base = `${item.year}-${paperPart}-${qnoPart}${wordsPart ? `-${wordsPart}` : ''}`
  return base.slice(0, 96).replace(/-+$/g, '')
}

/** Fast DB pre-filter extracted from a PYQ slug prefix (`2024-p1-...`). */
export function parsePyqSlugPrefix(slug: string): { year: number; paper: PaperCode } | null {
  const match = slug.match(/^(\d{4})-(p[12])-/)
  if (!match) return null
  const year = Number(match[1])
  if (!Number.isInteger(year) || year < 1990 || year > 2040) return null
  return { year, paper: match[2] === 'p2' ? 'P2' : 'P1' }
}

export type AnswerFrameworkStep = {
  label: string
  guidance: string
  wordShare: string
}

/** Tailored 4-step UPSC Mains answer-writing structure for a PYQ (used visibly & in QAPage schema). */
export function buildPyqFramework(params: {
  paper: PaperCode
  marks: number
  primaryTopic?: string
  thinkerNames: string[]
}): { targetWords: number; steps: AnswerFrameworkStep[]; schemaSummary: string } {
  const targetWords = params.marks >= 20 ? 250 : params.marks >= 15 ? 200 : 150
  const topicLabel = params.primaryTopic ?? 'this sociological theme'
  const thinkerList = params.thinkerNames.length > 0
    ? params.thinkerNames.slice(0, 3).join(', ')
    : params.paper === 'P1'
      ? 'classical & modern theorists (Marx, Durkheim, Weber, Merton)'
      : 'Indian sociological perspectives (Ghurye, Srinivas, Desai, Dumont, Beteille)'
  const linkageLine = params.paper === 'P1'
    ? 'Paper 2 linkage: connect the theory to caste, class, gender, rural/urban transformation, or welfare policy in contemporary India.'
    : 'Paper 1 linkage: ground the Indian case study in broader sociological concepts like stratification, modernity, social change, or power.'

  const steps: AnswerFrameworkStep[] = [
    {
      label: '1. Introduction',
      wordShare: params.marks >= 20 ? '25–35 words' : '15–25 words',
      guidance: `Define the core sociological concept in ${topicLabel} clearly and briefly state the central thesis of your answer.`,
    },
    {
      label: '2. Theoretical Core & Thinkers',
      wordShare: params.marks >= 20 ? '110–130 words' : '65–80 words',
      guidance: `Build 3–4 analytical sub-headings anchored in ${thinkerList}. Use exact sociological terminology, brief critiques, and contrasting viewpoints.`,
    },
    {
      label: '3. Contemporary Evidence & Inter-Paper Link',
      wordShare: params.marks >= 20 ? '60–75 words' : '35–45 words',
      guidance: `Add empirical examples (NFHS/PLFS/Census trends, landmark judgments, or recent news). ${linkageLine}`,
    },
    {
      label: '4. Balanced Conclusion',
      wordShare: params.marks >= 20 ? '25–30 words' : '15–20 words',
      guidance: 'Synthesise the debate without introducing new arguments; end with a forward-looking or nuanced sociological takeaway.',
    },
  ]

  const schemaSummary = `Target ${targetWords} words for ${params.marks} marks: (1) Intro defining ${topicLabel}; (2) Core arguments citing ${thinkerList}; (3) Empirical evidence and ${params.paper === 'P1' ? 'Paper 2 India linkage' : 'Paper 1 theory linkage'}; (4) Balanced sociological conclusion.`
  return { targetWords, steps, schemaSummary }
}
