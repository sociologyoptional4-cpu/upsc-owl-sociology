import Link from 'next/link'

import type { PyqDetailData } from '@/lib/data/pyq'
import { buildPyqFramework } from '@/lib/data/pyq-slug'
import { getServerSideURL } from '@/lib/url'

import { Breadcrumbs, JsonLd } from '../ui/Breadcrumbs'
import { ThinkerChipLink } from '../ui/Chips'

/** SEO-first individual page for a single UPSC Sociology Optional Mains PYQ. */
export function PyqQuestionView({ data }: { data: PyqDetailData }) {
  const base = getServerSideURL()
  const paperSlug = data.paper === 'P1' ? 'paper-1' : 'paper-2'
  const paperLabel = data.paper === 'P1' ? 'Paper 1' : 'Paper 2'
  const primaryTopic = data.linkedTopics[0]
  const canonicalPath = `/pyq/q/${data.slug}`
  const pageUrl = `${base}${canonicalPath}`

  const framework = buildPyqFramework({
    paper: data.paper,
    marks: data.marks,
    primaryTopic: primaryTopic?.title,
    thinkerNames: data.thinkers.map((t) => t.name),
  })

  const crumbs = [
    { label: 'PYQ Bank', href: '/pyq' },
    { label: paperLabel, href: `/pyq/${paperSlug}` },
    ...(primaryTopic ? [{ label: `Unit ${primaryTopic.unitNumber}`, href: primaryTopic.unitPyqHref }] : []),
    { label: `${data.year} · ${data.qno}`, href: canonicalPath },
  ]

  const qaSchema = {
    '@context': 'https://schema.org',
    '@type': 'QAPage',
    url: pageUrl,
    inLanguage: 'en-IN',
    mainEntity: {
      '@type': 'Question',
      name: `${data.question} (UPSC Sociology ${data.year}, ${paperLabel}, ${data.marks} Marks)`,
      text: data.question,
      answerCount: 1,
      dateCreated: `${data.year}-09-15`,
      author: { '@type': 'Organization', name: 'UPSC', url: 'https://upsc.gov.in' },
      acceptedAnswer: {
        '@type': 'Answer',
        text: framework.schemaSummary,
        url: `${pageUrl}#answer-framework`,
        upvoteCount: 1,
        dateCreated: `${data.year}-09-15`,
        author: { '@type': 'Organization', name: 'UPSC OWL Sociology', url: base },
      },
    },
  }

  return (
    <article className="mx-auto max-w-4xl px-5 pb-20 pt-8 md:px-8">
      <JsonLd data={qaSchema} />
      <Breadcrumbs items={crumbs} />

      <header className="mt-6 rounded-sheet border-2 border-ink bg-paper-raised p-6 shadow-paper md:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <span className="rounded-chip border border-ink bg-pyq px-3 py-1 text-white">
            UPSC Mains {data.year} · {paperLabel}
          </span>
          <span className="rounded-chip border border-ink/40 bg-pastel-yellow px-3 py-1 text-ink">
            {data.marks} Marks · ~{framework.targetWords} Words
          </span>
          <span className="rounded-chip border border-rule bg-paper px-2.5 py-1 font-mono text-[11px] font-semibold text-ink-mute">
            {data.qno}
          </span>
        </div>

        <h1 className="mt-5 font-display text-2xl font-extrabold leading-snug text-ink md:text-3xl">
          {data.question}
        </h1>

        {data.thinkers.length > 0 ? (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-rule pt-4">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-mute">Relevant Thinkers:</span>
            {data.thinkers.map((t) => <ThinkerChipLink key={t.href} thinker={t} />)}
          </div>
        ) : null}
      </header>

      {/* Answer-writing framework */}
      <section id="answer-framework" className="mt-8">
        <h2 className="font-display text-xl font-extrabold text-ink md:text-2xl">
          Structured {framework.targetWords}-Word Answer Framework
        </h2>
        <p className="mt-1.5 text-sm text-ink-soft">
          High-scoring UPSC Sociology Mains structure for this {data.marks}-mark question (Paper {data.paper === 'P1' ? '1' : '2'}).
        </p>

        <ol className="mt-5 grid gap-3.5 sm:grid-cols-2">
          {framework.steps.map((step) => (
            <li key={step.label} className="rounded-card border-2 border-ink bg-paper-raised p-4 shadow-paper">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-extrabold text-ink">{step.label}</h3>
                <span className="rounded-chip bg-pastel-mint px-2 py-0.5 text-[11px] font-bold text-ink">{step.wordShare}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.guidance}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Linked syllabus chapters */}
      {data.linkedTopics.length > 0 ? (
        <section className="mt-10" aria-labelledby="linked-chapters-heading">
          <h2 id="linked-chapters-heading" className="font-display text-xl font-extrabold text-ink">
            Mapped Syllabus Notes &amp; Chapters
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {data.linkedTopics.map((topic) => (
              <div key={topic.href} className="flex flex-col justify-between rounded-card border-2 border-ink bg-paper-raised p-4 shadow-paper">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink-mute">
                    {topic.paper === 'P1' ? 'Paper 1' : 'Paper 2'} · Unit {topic.unitNumber}: {topic.unitTitle}
                  </p>
                  <p className="mt-1 font-display text-base font-extrabold text-ink">{topic.title}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={topic.href}
                    className={`rounded-md border-2 border-ink px-3.5 py-1.5 text-xs font-extrabold ${
                      topic.isLocked ? 'bg-pastel-yellow text-ink hover:bg-saffron' : 'bg-pastel-mint text-ink hover:bg-ink hover:text-paper'
                    }`}
                  >
                    {topic.isLocked ? 'Preview & Unlock Notes →' : 'Read Free Notes & Answers →'}
                  </Link>
                  <Link
                    href={topic.unitPyqHref}
                    className="rounded-md border border-rule bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft hover:border-ink hover:text-ink"
                  >
                    Unit {topic.unitNumber} PYQs
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Full model answer CTA */}
      <section className="mt-10 rounded-sheet border-2 border-ink bg-pastel-yellow p-6 text-ink shadow-paper md:p-7">
        <h2 className="font-display text-xl font-extrabold">
          Full Model Answer, Mind Map &amp; Hinglish Notes chahiye?
        </h2>
        <p className="mt-2 max-w-[60ch] text-sm text-ink-soft">
          Paper 1 Units 1–5 aur Paper 2 Unit 1 bilkul free hain. Saare 25 units ke bilingual notes, visual mind maps aur 597 solved PYQs Pro Pass mein unlock karein.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {primaryTopic && !primaryTopic.isLocked ? (
            <Link href={primaryTopic.href} className="rounded-md border-2 border-ink bg-paper px-5 py-2.5 text-sm font-bold text-ink hover:bg-pastel-mint">
              Open Free Chapter Notes →
            </Link>
          ) : null}
          <Link href="/pro" className="btn-cta rounded-md border-2 border-ink px-5 py-2.5 text-sm font-extrabold">
            Unlock Full Pro Pass →
          </Link>
          <Link href="/downloads" className="rounded-md border border-ink bg-paper px-4 py-2.5 text-sm font-bold text-ink hover:bg-pastel-lavender">
            Free PYQ Bank PDF
          </Link>
        </div>
      </section>

      {/* Related PYQs */}
      {data.relatedPyqs.length > 0 ? (
        <section className="mt-12" aria-labelledby="related-pyqs-heading">
          <h2 id="related-pyqs-heading" className="font-display text-xl font-extrabold text-ink">
            Related Previous Year Questions
          </h2>
          <ul className="mt-4 space-y-3">
            {data.relatedPyqs.map((q) => (
              <li key={q.id}>
                <Link
                  href={`/pyq/q/${q.slug}`}
                  className="block rounded-card border-2 border-ink bg-paper-raised p-4 shadow-paper transition-colors hover:border-saffron-deep"
                >
                  <p className="text-xs font-bold text-ink-mute">
                    {q.year} · {q.paper === 'P1' ? 'Paper 1' : 'Paper 2'} · {q.marks} Marks · {q.qno}
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-ink">{q.question}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  )
}
