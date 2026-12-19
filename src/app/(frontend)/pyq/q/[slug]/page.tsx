import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PyqQuestionView } from '@/components/views/PyqQuestionView'
import { getPyqBySlug } from '@/lib/data/pyq'

export const revalidate = 86400
export const dynamicParams = true

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return []
}

function truncateAtWord(text: string, max: number): string {
  if (text.length <= max) return text
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await getPyqBySlug(slug)
  if (!data) return {}
  const paperLabel = data.paper === 'P1' ? 'Paper 1' : 'Paper 2'
  const topicTitle = data.linkedTopics[0]?.title ?? 'UPSC Sociology Optional'
  const title = truncateAtWord(`UPSC ${data.year} ${data.paper}: ${data.question}`, 62)
  const rawDesc = `UPSC Sociology Mains ${data.year} ${paperLabel} (${data.marks}M): "${truncateAtWord(data.question, 88)}" — 4-step answer framework, thinkers & ${topicTitle} notes.`
  const description = truncateAtWord(rawDesc, 160)
  const canonical = `/pyq/q/${data.slug}`
  return {
    title,
    description,
    keywords: [
      `UPSC Sociology ${data.year} PYQ`,
      `Sociology ${paperLabel} ${data.year}`,
      topicTitle,
      ...data.thinkers.map((t) => `${t.name} UPSC Sociology`),
      'UPSC Sociology Optional Model Answer',
    ],
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'article' },
  }
}

export default async function PyqQuestionRoute({ params }: Props) {
  const { slug } = await params
  const data = await getPyqBySlug(slug)
  if (!data) notFound()
  return <PyqQuestionView data={data} />
}
