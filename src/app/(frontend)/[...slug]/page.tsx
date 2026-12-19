import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { getPrerenderPagePaths, getPublishedPageByPath } from '@/lib/queries'

// Safety net; publishing in /admin revalidates instantly via the afterChange hook.
export const revalidate = 3600
export const dynamicParams = true

type Props = { params: Promise<{ slug: string[] }> }

const toPath = (segments: string[]) => segments.map(decodeURIComponent).join('/')

export async function generateStaticParams() {
  try {
    const paths = await getPrerenderPagePaths()
    return paths.map((path) => ({ slug: path.split('/') }))
  } catch {
    // DB unreachable at build time (e.g. preview deploys): render everything on demand.
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const slugPath = toPath(slug)
  const page = await getPublishedPageByPath(slugPath)
  if (!page) return {}
  const title = page.seo?.title || page.title
  const description =
    page.seo?.description ||
    `${page.title} — Complete guide for UPSC Sociology Optional Paper 1 & Paper 2 on UPSC OWL Sociology (sociology4upsc.com).`
  return {
    title,
    description,
    alternates: { canonical: `/${slugPath}` },
    openGraph: { title, description, url: `/${slugPath}`, type: 'article' },
  }
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params
  const page = await getPublishedPageByPath(toPath(slug))
  if (!page) notFound()
  return (
    <article>
      <RenderBlocks blocks={page.layout} />
    </article>
  )
}
