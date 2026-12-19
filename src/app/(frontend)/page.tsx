import type { Metadata } from 'next'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { getPublishedPageByPath } from '@/lib/queries'
import { getHomeData } from '@/lib/data/home'
import { HomeView } from '@/components/views/HomeView'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageByPath('home')
  const title = 'UPSC Sociology Optional Notes, PYQs & Current Affairs'
  const description =
    page?.seo?.description ||
    'Complete UPSC Sociology Optional Paper 1 & Paper 2 notes, 597 topic-wise PYQs, classical & Indian thinkers, and daily current affairs in English & Hinglish.'
  return {
    title,
    description,
    alternates: { canonical: '/' },
    openGraph: { title, description, url: '/', type: 'website' },
  }
}

/** Homepage = the CMS page with slug "home". Until it exists, a designed placeholder shows. */
export default async function HomePage() {
  const page = await getPublishedPageByPath('home')
  if (!page) return <HomeView data={await getHomeData()} />
  return <RenderBlocks blocks={page.layout} />
}
