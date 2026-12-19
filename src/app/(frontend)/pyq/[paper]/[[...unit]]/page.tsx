import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PyqUnitView } from '@/components/views/PyqUnitView'
import { getPyqPageData, getPyqUnitStaticParams } from '@/lib/data/pyq'

export const revalidate = 3600

type Props = { params: Promise<{ paper: string; unit?: string[] }> }

export async function generateStaticParams() {
  try {
    return await getPyqUnitStaticParams()
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { paper, unit = [] } = await params
  if (unit.length > 1) return {}
  const data = await getPyqPageData(paper, unit[0])
  if (!data) return {}
  const canonical = data.unit ? `/pyq/${data.paper.slug}/${data.unit.slug}` : `/pyq/${data.paper.slug}`
  const title = data.unit
    ? `Unit ${data.unit.number}: ${data.unit.title} — UPSC Sociology PYQs`
    : `${data.paper.title} — Complete UPSC Sociology PYQs`
  const description = data.unit
    ? `${data.totalQuestions} topic-wise UPSC Sociology Mains PYQs for Unit ${data.unit.number} (${data.unit.title}), linked directly to notes, thinkers & model answers.`
    : `All ${data.totalQuestions} UPSC Sociology Optional ${data.paper.code === 'P1' ? 'Paper 1' : 'Paper 2'} PYQs organized unit-wise & chapter-wise with notes and thinkers.`
  return {
    title,
    description: description.slice(0, 160),
    keywords: [
      data.unit ? `${data.unit.title} UPSC PYQ` : `UPSC Sociology ${data.paper.code === 'P1' ? 'Paper 1' : 'Paper 2'} PYQ`,
      'UPSC Sociology Optional PYQs',
      'Topic Wise Sociology Previous Year Questions',
    ],
    alternates: { canonical },
    openGraph: { title, description: description.slice(0, 160), url: canonical, type: 'article' },
  }
}

export default async function PyqUnitRoute({ params }: Props) {
  const { paper, unit = [] } = await params
  if (unit.length > 1) notFound()
  const data = await getPyqPageData(paper, unit[0])
  if (!data) notFound()
  return <PyqUnitView data={data} />
}
