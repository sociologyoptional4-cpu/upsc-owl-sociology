import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PyqBankView } from '@/components/views/PyqBankView'
import { getPyqBank, parsePyqParams } from '@/lib/data/pyq'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const raw = await searchParams
  const input = Object.fromEntries(
    Object.entries(raw)
      .map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
      .filter(([, value]) => value !== undefined),
  )
  const parsed = parsePyqParams(input)
  const paperLabel = parsed.success && parsed.data.paper === 'P1' ? ' Paper 1' : parsed.success && parsed.data.paper === 'P2' ? ' Paper 2' : ' Paper 1 & 2'
  const pageNum = parsed.success ? parsed.data.page : 1
  const title = `UPSC Sociology Optional PYQ Bank${paperLabel}${pageNum > 1 ? ` (Page ${pageNum})` : ''}`
  const description =
    'Browse all 597 UPSC Sociology Optional Previous Year Questions (Paper 1 & Paper 2), mapped unit-wise and topic-wise with syllabus notes, thinkers & model answers.'
  const canonical = pageNum > 1 ? `/pyq?page=${pageNum}` : '/pyq'
  return {
    title,
    description,
    keywords: [
      'UPSC Sociology PYQs',
      'Sociology Optional Previous Year Questions',
      'UPSC Sociology Paper 1 PYQ',
      'UPSC Sociology Paper 2 PYQ',
      'Topic Wise Sociology PYQ UPSC',
    ],
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website' },
  }
}

export default async function PyqPage({ searchParams }: Props) {
  const raw = await searchParams
  const input = Object.fromEntries(
    Object.entries(raw)
      .map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
      .filter(([, value]) => value !== undefined),
  )
  const parsed = parsePyqParams(input)
  if (!parsed.success) notFound()
  const data = await getPyqBank(parsed.data)
  return <PyqBankView data={data} />
}
