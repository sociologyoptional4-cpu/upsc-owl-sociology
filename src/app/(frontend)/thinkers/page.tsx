import type { Metadata } from 'next'
import { getThinkers } from '@/lib/data/thinkers'
import { ThinkersView } from '@/components/views/ThinkersView'

export const revalidate = 3600
export const metadata: Metadata = {
  title: 'UPSC Sociology Thinkers — Classical & Indian (Paper 1 & 2)',
  description:
    'Master Karl Marx, Emile Durkheim, Max Weber, Talcott Parsons, Robert Merton, B.R. Ambedkar, M.N. Srinivas & Yogendra Singh with notes, concepts and UPSC PYQs.',
  alternates: { canonical: '/thinkers' },
}
export default async function ThinkersPage() { return <ThinkersView data={await getThinkers()} /> }
