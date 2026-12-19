import Link from 'next/link'

import type { PyqUnitPageData } from '@/lib/data/pyq'
import { getServerSideURL } from '@/lib/url'

import { Breadcrumbs, JsonLd } from '../ui/Breadcrumbs'
import { PageHeader } from '../ui/PageHeader'
import { PyqQuestionCard } from './PyqBankView'

/** Renders all UPSC Sociology PYQs for a Paper or Unit grouped cleanly by Syllabus Topic. */
export function PyqUnitView({ data }: { data: PyqUnitPageData }) {
  const base = getServerSideURL()
  const canonicalPath = data.unit ? `/pyq/${data.paper.slug}/${data.unit.slug}` : `/pyq/${data.paper.slug}`
  const crumbs = [
    { label: 'PYQ Bank', href: '/pyq' },
    { label: data.paper.code === 'P1' ? 'Paper 1' : 'Paper 2', href: `/pyq/${data.paper.slug}` },
    ...(data.unit ? [{ label: `Unit ${data.unit.number}: ${data.unit.title}`, href: canonicalPath }] : []),
  ]
  const pageTitle = data.unit
    ? `Unit ${data.unit.number}: ${data.unit.title} — UPSC Sociology PYQs`
    : `${data.paper.title} — Complete UPSC Sociology PYQs`

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: pageTitle,
    url: `${base}${canonicalPath}`,
    inLanguage: 'en-IN',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: data.totalQuestions,
      itemListElement: data.groups.flatMap((g) => g.questions).slice(0, 100).map((q, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `[${q.year} · ${q.marks}M] ${q.question}`,
      })),
    },
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-20 pt-8 md:px-8">
      <JsonLd data={schema} />
      <Breadcrumbs items={crumbs} />

      <div className="mt-4">
        <PageHeader
          kicker={data.unit ? `${data.paper.code === 'P1' ? 'Paper 1' : 'Paper 2'} · Unit ${data.unit.number} PYQs` : `${data.paper.code === 'P1' ? 'Paper 1' : 'Paper 2'} PYQ Hub`}
          title={pageTitle}
          highlight={data.unit ? data.unit.title : 'Complete UPSC Sociology PYQs'}
          description={
            <>
              <strong>{data.totalQuestions}</strong> mapped UPSC Mains questions
              {data.minYear && data.maxYear ? ` (${data.minYear}–${data.maxYear})` : ''}, grouped chapter-wise with direct links to notes &amp; thinkers.
            </>
          }
        />
      </div>

      {/* Unit navigation chips */}
      <nav aria-label="Units in this paper" className="mt-8 flex flex-wrap gap-2">
        <Link
          href={`/pyq/${data.paper.slug}`}
          className={`rounded-chip border-2 border-ink px-3 py-1 text-xs font-extrabold ${!data.unit ? 'bg-ink text-paper' : 'bg-paper-raised text-ink hover:bg-pastel-yellow'}`}
        >
          All {data.paper.code === 'P1' ? 'Paper 1' : 'Paper 2'} Units
        </Link>
        {data.allUnits.map((u) => {
          const active = data.unit?.slug === u.slug
          return (
            <Link
              key={u.slug}
              href={u.pyqHref}
              className={`rounded-chip border px-3 py-1 text-xs font-semibold ${active ? 'border-ink bg-pastel-yellow font-extrabold text-ink' : 'border-rule bg-paper-raised text-ink-soft hover:border-ink hover:text-ink'}`}
            >
              {u.number}. {u.title} <span className="opacity-65">({u.count})</span>
            </Link>
          )
        })}
      </nav>

      {/* Topic-grouped questions */}
      <div className="mt-10 space-y-12">
        {data.groups.map((group) => (
          <section key={group.topicSlug} aria-labelledby={`pyq-g-${group.topicSlug}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-3">
              <h2 id={`pyq-g-${group.topicSlug}`} className="font-display text-xl font-extrabold text-ink">
                {group.topicTitle}
              </h2>
              <Link
                href={group.topicHref}
                className="rounded-chip border border-ink bg-pastel-yellow px-3 py-1 text-xs font-extrabold text-ink hover:bg-saffron"
              >
                {group.isLocked ? 'Unlock Chapter Notes & Answers →' : 'Read Free Notes & Model Answers →'}
              </Link>
            </div>
            <ol className="mt-5 grid gap-4">
              {group.questions.map((q) => (
                <li key={`${group.topicSlug}-${q.id}`}>
                  <PyqQuestionCard item={q} />
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}
