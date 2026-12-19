import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getThinkers, getThinkerDetail } from '@/lib/data/thinkers'
import { ThinkerView } from '@/components/views/ThinkerView'
import { slugParamSchema } from '@/lib/data/route-schemas'

export const revalidate = 3600
type Props = { params: Promise<{ slug: string }> }
export async function generateStaticParams() { return (await getThinkers()).map(({ slug }) => ({ slug })) }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  if (!slugParamSchema.safeParse(slug).success) return {}
  const data = await getThinkerDetail(slug)
  if (!data) return {}
  const ideaText = data.keyIdeas.slice(0, 3).join(', ')
  const title = `${data.name} — UPSC Sociology Notes, Concepts & PYQs`
  const rawDesc = ideaText
    ? `${data.name}${data.era ? ` (${data.era})` : ''} for UPSC Sociology Optional: ${ideaText}. Notes, critiques & PYQs.`
    : `${data.name} for UPSC Sociology Optional: key sociological concepts, syllabus notes, critiques & PYQs.`
  const description = rawDesc.length <= 160 ? rawDesc : `${rawDesc.slice(0, 157).replace(/\s+\S*$/, '')}...`
  return {
    title,
    description,
    keywords: [data.name, `${data.name} UPSC Sociology`, `${data.name} notes`, 'UPSC Sociology Thinkers', ...data.keyIdeas.slice(0, 5)],
    alternates: { canonical: data.href },
    openGraph: { title, description, url: data.href, type: 'article' },
  }
}
export default async function ThinkerPage({ params }: Props) { const { slug } = await params; if (!slugParamSchema.safeParse(slug).success) notFound(); const data = await getThinkerDetail(slug); if (!data) notFound(); return <ThinkerView data={data} /> }
