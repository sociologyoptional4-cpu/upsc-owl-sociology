import fs from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import Link from 'next/link'

import { Breadcrumbs, JsonLd } from '@/components/ui/Breadcrumbs'
import { PageHeader } from '@/components/ui/PageHeader'
import { TELEGRAM_URL } from '@/components/ui/links'
import { getServerSideURL } from '@/lib/url'

export const revalidate = 86400

const PDF_ITEMS = [
  {
    slug: 'syllabus',
    title: 'Complete Sociology Optional Syllabus PDF (Paper 1 & Paper 2)',
    filename: 'upsc-sociology-optional-syllabus-paper-1-2.pdf',
    badge: '25 Units · 98 Chapters',
    tone: 'bg-pastel-yellow',
    description: 'Official UPSC Paper 1 & Paper 2 syllabus mapped chapter-by-chapter with concise summaries, PYQ frequency counts, and clickable links to free bilingual notes.',
    browseHref: '/syllabus',
    browseLabel: 'Browse Interactive Syllabus →',
  },
  {
    slug: 'pyq-bank',
    title: '597 Topic-Mapped PYQs Bank PDF (Paper 1 & Paper 2)',
    filename: 'upsc-sociology-pyq-bank-paper-1-2.pdf',
    badge: '597 Mains Questions',
    tone: 'bg-pastel-lavender',
    description: 'Year-wise & paper-wise UPSC Sociology Mains previous year questions with marks, question numbers, topic tags, thinker hints, and clickable links to answer frameworks.',
    browseHref: '/pyq',
    browseLabel: 'Open Interactive PYQ Bank →',
  },
  {
    slug: 'thinkers',
    title: '22 Essential Thinkers Cheat Sheet PDF (Classical + Indian)',
    filename: 'upsc-sociology-thinkers-cheat-sheet.pdf',
    badge: '22 Thinkers · Print-Ready A4',
    tone: 'bg-pastel-mint',
    description: 'Rapid revision sheet covering Marx, Durkheim, Weber, Parsons, Merton, Mead, Ghurye, Srinivas, Desai, Dumont, Beteille, and 11 more thinkers with key concepts & eras.',
    browseHref: '/thinkers',
    browseLabel: 'Explore All 22 Thinkers →',
  },
] as const

function getFileSizeLabel(filename: string): string {
  try {
    const filePath = path.join(process.cwd(), 'public', 'downloads', filename)
    const bytes = fs.statSync(filePath).size
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  } catch {
    return 'PDF'
  }
}

export const metadata: Metadata = {
  title: 'Free UPSC Sociology Optional PDFs — Syllabus, 597 PYQs & 22 Thinkers',
  description: 'Download 3 free print-ready A4 PDFs for UPSC Sociology Optional: complete Paper 1 & 2 syllabus, 597 topic-mapped PYQs bank, and 22 essential thinkers cheat sheet.',
  keywords: [
    'UPSC Sociology Optional Syllabus PDF',
    'UPSC Sociology PYQ PDF Paper 1 Paper 2',
    'Sociology Thinkers Cheat Sheet PDF',
    'Free UPSC Sociology Notes PDF',
  ],
  alternates: { canonical: '/downloads' },
  openGraph: {
    title: 'Free UPSC Sociology Optional PDF Downloads — UPSC OWL Sociology',
    description: 'Download complete Paper 1 & 2 Syllabus, 597 PYQs Bank, and 22 Thinkers Cheat Sheet PDFs for free.',
    url: '/downloads',
    type: 'website',
  },
}

export default function DownloadsPage() {
  const base = getServerSideURL()
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Free UPSC Sociology Optional PDF Downloads',
    url: `${base}/downloads`,
    inLanguage: 'en-IN',
    hasPart: PDF_ITEMS.map((item) => ({
      '@type': 'DigitalDocument',
      name: item.title,
      description: item.description,
      url: `${base}/downloads/${item.filename}`,
      encodingFormat: 'application/pdf',
      isAccessibleForFree: true,
      publisher: { '@type': 'Organization', name: 'UPSC OWL Sociology', url: base },
    })),
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 md:px-8">
      <JsonLd data={schema} />
      <Breadcrumbs items={[{ label: 'Free PDF Downloads', href: '/downloads' }]} />

      <div className="mt-4">
        <PageHeader
          kicker="Free Print-Ready A4 PDFs"
          title="UPSC Sociology Optional Free PDF Downloads"
          highlight="Free PDF Downloads"
          description="Teeno high-yield revision PDFs bilkul free hain — koi login required nahi. Seedha download karein, print karein, ya interactive links se direct notes kholein."
        />
      </div>

      <section aria-label="Downloadable PDFs" className="mt-10 grid gap-6 md:grid-cols-3">
        {PDF_ITEMS.map((item) => {
          const sizeLabel = getFileSizeLabel(item.filename)
          const href = `/downloads/${item.filename}`
          return (
            <article key={item.slug} className="flex flex-col justify-between rounded-sheet border-2 border-ink bg-paper-raised p-6 shadow-paper">
              <div>
                <span className={`inline-block rounded-chip border border-ink px-3 py-1 text-xs font-extrabold text-ink ${item.tone}`}>
                  {item.badge}
                </span>
                <h2 className="mt-4 font-display text-xl font-extrabold leading-snug text-ink">
                  {item.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                  {item.description}
                </p>
              </div>
              <div className="mt-6 space-y-2.5 border-t border-rule pt-4">
                <a
                  href={href}
                  download={item.filename}
                  className="btn-cta flex w-full items-center justify-center rounded-md border-2 border-ink px-4 py-2.5 text-sm font-extrabold"
                >
                  Download PDF ({sizeLabel}) ↓
                </a>
                <Link
                  href={item.browseHref}
                  className="block text-center text-xs font-bold text-ink-soft hover:text-ink hover:underline"
                >
                  {item.browseLabel}
                </Link>
              </div>
            </article>
          )
        })}
      </section>

      <section className="mt-12 grid gap-5 md:grid-cols-2">
        <div className="rounded-sheet border-2 border-ink bg-pastel-yellow p-6 text-ink shadow-paper">
          <h2 className="font-display text-xl font-extrabold">Bilingual Notes + Solved PYQs Chahiye?</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Paper 1 Units 1–5 aur Paper 2 Unit 1 bilkul free hain. Saare 25 units ke English + Hinglish notes, visual mind maps aur model answers Pro Pass mein unlock karein.
          </p>
          <Link href="/pro" className="btn-cta mt-4 inline-flex rounded-md border-2 border-ink px-5 py-2.5 text-sm font-extrabold">
            Unlock Full Pro Pass →
          </Link>
        </div>

        <div className="rounded-sheet border-2 border-ink bg-[#e0f2fe] p-6 text-ink shadow-paper">
          <h2 className="font-display text-xl font-extrabold">Daily Sociology Current Affairs on Telegram</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Har subah The Hindu aur Indian Express se linked Sociology Paper 1 &amp; Paper 2 notes aur free PDF updates seedha Telegram channel par.
          </p>
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex rounded-md border-2 border-ink bg-[#229ED9] px-5 py-2.5 text-sm font-extrabold text-white hover:opacity-95"
          >
            Join Telegram Channel →
          </a>
        </div>
      </section>
    </div>
  )
}
