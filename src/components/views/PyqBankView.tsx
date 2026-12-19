import Link from 'next/link'

import type { PyqBankData, PyqItem } from '@/lib/data/types'
import { pyqSlug } from '@/lib/data/pyq-slug'
import { getServerSideURL } from '@/lib/url'

import { Breadcrumbs, JsonLd } from '../ui/Breadcrumbs'
import { ThinkerChipLink, TopicChipLink } from '../ui/Chips'
import { PageHeader } from '../ui/PageHeader'

function buildPyqHref(base: { paper?: string; year?: number; topic?: string; page?: number }): string {
  const params = new URLSearchParams()
  if (base.paper) params.set('paper', base.paper)
  if (base.year) params.set('year', String(base.year))
  if (base.topic) params.set('topic', base.topic)
  if (base.page && base.page > 1) params.set('page', String(base.page))
  const qs = params.toString()
  return qs ? `/pyq?${qs}` : '/pyq'
}

export function PyqQuestionCard({ item }: { item: PyqItem }) {
  const href = `/pyq/q/${pyqSlug(item)}`
  return (
    <article className="rounded-card border-2 border-ink bg-paper-raised p-5 shadow-paper transition-colors hover:border-saffron-deep">
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
        <span className="rounded-chip border border-ink bg-pyq px-2.5 py-0.5 text-white">
          {item.year} · {item.paper === 'P1' ? 'Paper 1' : 'Paper 2'}
        </span>
        <span className="rounded-chip border border-ink/30 bg-pastel-yellow px-2.5 py-0.5 text-ink">
          {item.marks} marks
        </span>
        <span className="font-mono text-[11px] text-ink-mute">{item.qno}</span>
      </div>
      <h2 className="mt-3 font-display text-base font-bold leading-snug text-ink md:text-lg">
        <Link href={href} className="hover:text-saffron-deep hover:underline">
          {item.question}
        </Link>
      </h2>
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {item.topics.map((t) => <TopicChipLink key={t.href} topic={t} />)}
          {item.thinkers.map((t) => <ThinkerChipLink key={t.href} thinker={t} />)}
        </div>
        <Link href={href} className="shrink-0 text-xs font-extrabold text-saffron-deep hover:underline">
          Answer Framework →
        </Link>
      </div>
    </article>
  )
}

/** SEO-first semantic HTML view for all 597 Paper 1 & Paper 2 UPSC Sociology Optional PYQs. */
export function PyqBankView({ data }: { data: PyqBankData }) {
  const base = getServerSideURL()
  const { paper, year, topic } = data.filters
  const minYear = data.facets.years[data.facets.years.length - 1]?.year
  const maxYear = data.facets.years[0]?.year
  const topYears = data.facets.years.slice(0, 12)

  const pageNumbers: number[] = []
  const startPage = Math.max(1, data.page - 2)
  const endPage = Math.min(data.totalPages, data.page + 2)
  for (let p = startPage; p <= endPage; p += 1) pageNumbers.push(p)

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `UPSC Sociology Optional Previous Year Questions${paper ? ` (${paper === 'P1' ? 'Paper 1' : 'Paper 2'})` : ''}`,
    url: `${base}/pyq`,
    numberOfItems: data.total,
    itemListElement: data.items.map((q, idx) => ({
      '@type': 'ListItem',
      position: (data.page - 1) * 20 + idx + 1,
      name: `[${q.year} · ${q.paper} · ${q.marks}M] ${q.question}`,
    })),
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-20 pt-8 md:px-8">
      <JsonLd data={itemListSchema} />
      <Breadcrumbs items={[{ label: 'PYQ Bank', href: '/pyq' }]} />

      <div className="mt-4">
        <PageHeader
          kicker="PYQ Bank · Paper 1 & Paper 2"
          title="UPSC Sociology Optional Previous Year Questions"
          highlight="Previous Year Questions"
          description={
            <>
              <strong>{data.total}</strong> topic-wise mapped UPSC Mains questions
              {minYear && maxYear ? ` (${minYear}–${maxYear})` : ''} — har question seedha syllabus chapter notes aur thinkers se juda hua.
            </>
          }
        />
      </div>

      {/* Unit-wise dedicated SEO hub links */}
      <section aria-label="Browse PYQs by paper" className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/pyq/paper-1"
          className="group rounded-card border-2 border-ink bg-pastel-lavender p-5 text-ink shadow-paper transition-transform hover:-translate-y-0.5"
        >
          <p className="text-xs font-extrabold uppercase tracking-wider text-ink-mute">Paper 1 · 10 Units</p>
          <p className="mt-1 font-display text-xl font-extrabold">Fundamentals of Sociology PYQs →</p>
          <p className="mt-1 text-xs text-ink-soft">Marx, Durkheim, Weber, Parsons, Merton, Mead, Stratification, Kinship &amp; more.</p>
        </Link>
        <Link
          href="/pyq/paper-2"
          className="group rounded-card border-2 border-ink bg-pastel-mint p-5 text-ink shadow-paper transition-transform hover:-translate-y-0.5"
        >
          <p className="text-xs font-extrabold uppercase tracking-wider text-ink-mute">Paper 2 · 15 Units</p>
          <p className="mt-1 font-display text-xl font-extrabold">Indian Society: Structure &amp; Change PYQs →</p>
          <p className="mt-1 text-xs text-ink-soft">Ghurye, Srinivas, Desai, Caste, Tribes, Agrarian Change, Movements &amp; Challenges.</p>
        </Link>
      </section>

      {/* Filter links */}
      <nav aria-label="Filter PYQs" className="mt-8 flex flex-wrap items-center gap-2 border-y border-rule py-4">
        <Link
          href={buildPyqHref({ year, topic })}
          className={`rounded-chip border-2 border-ink px-3.5 py-1.5 text-xs font-extrabold ${!paper ? 'bg-ink text-paper' : 'bg-paper-raised text-ink hover:bg-pastel-yellow'}`}
        >
          All Papers
        </Link>
        <Link
          href={buildPyqHref({ paper: 'P1', year, topic })}
          className={`rounded-chip border-2 border-ink px-3.5 py-1.5 text-xs font-extrabold ${paper === 'P1' ? 'bg-ink text-paper' : 'bg-paper-raised text-ink hover:bg-pastel-lavender'}`}
        >
          Paper 1
        </Link>
        <Link
          href={buildPyqHref({ paper: 'P2', year, topic })}
          className={`rounded-chip border-2 border-ink px-3.5 py-1.5 text-xs font-extrabold ${paper === 'P2' ? 'bg-ink text-paper' : 'bg-paper-raised text-ink hover:bg-pastel-mint'}`}
        >
          Paper 2
        </Link>
        <span aria-hidden className="mx-1 text-ink-mute">|</span>
        {topYears.map((y) => (
          <Link
            key={y.year}
            href={buildPyqHref({ paper, topic, year: year === y.year ? undefined : y.year })}
            className={`rounded-chip border px-2.5 py-1 text-xs font-semibold ${year === y.year ? 'border-ink bg-pastel-yellow font-bold text-ink' : 'border-rule bg-paper text-ink-soft hover:border-ink hover:text-ink'}`}
          >
            {y.year} <span className="opacity-65">({y.count})</span>
          </Link>
        ))}
      </nav>

      {/* Questions list */}
      <ol className="mt-8 grid gap-4">
        {data.items.map((item) => (
          <li key={item.id}>
            <PyqQuestionCard item={item} />
          </li>
        ))}
      </ol>

      {/* Crawl-friendly Pagination */}
      {data.totalPages > 1 ? (
        <nav aria-label="PYQ Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {data.page > 1 ? (
            <Link href={buildPyqHref({ paper, year, topic, page: data.page - 1 })} className="rounded-chip border-2 border-ink bg-paper-raised px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-pastel-yellow">
              ← Previous
            </Link>
          ) : null}
          {startPage > 1 ? (
            <>
              <Link href={buildPyqHref({ paper, year, topic, page: 1 })} className="rounded-chip border border-rule px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink">1</Link>
              {startPage > 2 ? <span className="px-1 text-xs text-ink-mute">…</span> : null}
            </>
          ) : null}
          {pageNumbers.map((num) => (
            <Link
              key={num}
              href={buildPyqHref({ paper, year, topic, page: num })}
              aria-current={num === data.page ? 'page' : undefined}
              className={`rounded-chip border px-3 py-1.5 text-xs font-bold ${num === data.page ? 'border-ink bg-ink text-paper' : 'border-rule bg-paper-raised text-ink hover:border-ink'}`}
            >
              {num}
            </Link>
          ))}
          {endPage < data.totalPages ? (
            <>
              {endPage < data.totalPages - 1 ? <span className="px-1 text-xs text-ink-mute">…</span> : null}
              <Link href={buildPyqHref({ paper, year, topic, page: data.totalPages })} className="rounded-chip border border-rule px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink">{data.totalPages}</Link>
            </>
          ) : null}
          {data.page < data.totalPages ? (
            <Link href={buildPyqHref({ paper, year, topic, page: data.page + 1 })} className="rounded-chip border-2 border-ink bg-paper-raised px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-pastel-yellow">
              Next →
            </Link>
          ) : null}
        </nav>
      ) : null}

      {/* Pro Model Answers CTA */}
      <section className="mt-12 rounded-sheet border-2 border-ink bg-pastel-yellow p-6 text-ink shadow-paper md:p-8">
        <h2 className="font-display text-xl font-extrabold md:text-2xl">Saare 597 PYQs ke Model Answers &amp; Thinker Frameworks chahiye?</h2>
        <p className="mt-2 max-w-[60ch] text-sm text-ink-soft">
          Paper 1 Units 1–5 ke solved answers bilkul free hain. Units 6–10 aur complete Paper 2 (English + Hinglish notes + mind maps + solved PYQs) Pro Pass mein unlock karein.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/syllabus" className="rounded-md border-2 border-ink bg-paper px-5 py-2.5 text-sm font-bold text-ink hover:bg-pastel-mint">
            Browse Syllabus Notes →
          </Link>
          <Link href="/pro" className="btn-cta rounded-md border-2 border-ink px-5 py-2.5 text-sm font-extrabold">
            Unlock Full Pro Pass →
          </Link>
        </div>
      </section>
    </div>
  )
}
