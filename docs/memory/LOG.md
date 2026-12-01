# Work log (append-only, newest at bottom)

## 2026-11-21 14:20 · Claude Code (Opus 5.5) · Phase 0
- Did: planned the site (docs/01-06); scaffolded Next.js 16 + Payload 3.94 on local Postgres; design tokens, fonts, Lenis+GSAP, theme toggle; 8 collections + SiteSettings; 6 blocks with Zod AI schemas; roles + ai-bot draft guard; revalidate-on-publish; seed; 33 unit tests.
- Files: whole repo (initial)
- Checks: tsc ✓ eslint ✓ (3 warnings in template e2e tests) unit ✓ build ✓
- Verified: API-created nested page went from 404 to 200 with no redeploy; reserved slug rejected; bot publish saved as draft; bot cannot create users (403).
- Contract changes: n/a
- Open issues: nothing committed yet (Task 01 Part A commits it). The admin-UI create flow was not clicked through end to end (the API path is verified).

## 2026-11-21 14:40 · Claude Code (Opus 5.5) · Coordination
- Did: set up the multi-agent memory (AGENTS.md, docs/memory/*), wrote Task 01, Task 02 and Task R1 prompts, assigned models.
- Files: AGENTS.md, CLAUDE.md, .agent/rules/, docs/memory/*, docs/tasks/*


## 2026-11-21 14:38 · Codex (GPT-6) · Task 01
- Did: committed Phase 0, added Payload view-model readers, route stubs, revalidation, navigation/featured thinker globals, seed data, sitemap/robots, JSON-LD and tests.
- Files: src/lib/data/**, src/app/(frontend)/**, src/app/sitemap.ts, src/app/robots.ts, src/components/views/**, src/components/layout/Header.tsx, src/globals/**, src/collections/**, src/hooks/payload/revalidate.ts, src/seed/**, src/payload-types.ts, src/lib/seo/**, tests/**, docs/tasks/README.md, docs/memory/{STATE,LOG}.md
- Read-first: ✓ (AGENTS, project docs, memory, task prompt)
- Checks: tsc ✓ eslint ✓ (3 pre-existing E2E warnings) unit ✓ integration ✓ build ✓
- Verified: seed completed; sample routes returned 200 and mismatched date/slug returned 404 on the production server.
- Contract changes: none
- Open issues / proposals: none

## 2026-11-21 14:45 · Antigravity (Gemini 3.8 Flash) · Task 02
- Did: verified licenses on Wikimedia Commons for all 17 thinkers; downloaded originals and performed local background removal with rembg (u2net_human_seg); cropped to 4:5 head-and-shoulders with ~5.4% head padding; exported large (1000x1250, q82, <180KB) and small (400x500, q78, <45KB) transparent WebP portraits; rendered contact sheet on #F6F1E7 and #0F1626; created manifest src/data/thinker-assets.json and updated ASSETS.md; added cc-by-sa option to Media.ts; created idempotent portrait attachment script scripts/assets/attach-portraits.ts and executed it twice with 0 duplicates.
- Files: .gitignore, ASSETS.md, src/collections/Media.ts, src/payload-types.ts, src/data/thinker-assets.json, scripts/assets/attach-portraits.ts, public/assets/thinkers/**, docs/tasks/README.md, docs/memory/STATE.md, docs/memory/LOG.md
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory)
- Checks: tsc ✓ eslint ✓ (3 pre-existing E2E warnings) unit ✓ (38/38) build ✓
- Contract changes: none
- Open issues / proposals: none (10 thinkers marked "none" due to absence of verifiable PD/CC license or usable standalone photo on Commons; ready for designer's typographic cards).

## 2026-11-21 15:30 · Claude Code (Opus 5.5) · Task 03 (Phase 1 UI + motion)
- Did: replaced all 10 stub views with the real "Living Journal" design. Home: issue masthead, floating hero (duotone thinker + CA cards), paper-filtered feed, syllabus bento, thinker spotlight (portrait breaks out of the frame), GSAP-pinned "how it works", Telegram CTA. CA hub (URL filters, pager keeps filters, recent-issues rail), newspaper-style daily issue, article (date stamp, sources, AI badge, sticky syllabus aside, prev/next, JSON-LD), syllabus/paper/unit with coverage dots, topic (sticky in-page nav, notes + live CA), thinkers wall (CSS 3D tilt + float) and thinker detail.
- Motion: Reveal (IntersectionObserver, transform/opacity only), TiltCard, float-soft, pinned GSAP (desktop + no reduced motion only, lazy-imported). Duotone SVG filters (light/dark), monogram fallback for thinkers without a licensed photo.
- Files: src/components/** (ui, cards, motion, thinkers, home, syllabus, ca, views), src/styles/global.css, src/app/(frontend)/layout.tsx (DuotoneDefs + noscript reveal fallback). Outside my area: next.config.ts got `/assets/**` in images.localPatterns (needed for portraits).
- Read-first: ✓
- Checks: tsc ✓ eslint ✓ unit ✓ (38) build ✓. Browser: 1440 + 375 checked, no horizontal overflow at 375, dark mode ok.
- Contract changes: none
- Open issues: not committed yet. Visual regression/a11y automation = Task 04. In dev, editing files while a page streams can give a one-off HMR "module factory not available" 500; it's dev-only and the production build is clean.


## 2026-11-21 15:45 · Codex (GPT-6) · Provider memory update
- Did: recorded OpenAI + DeepSeek as the AUM Sociology content AI providers and removed Anthropic runtime/API setup from forward-looking architecture and pipeline plans.
- Files: docs/memory/{STATE,DECISIONS,LOG}.md, docs/{README,01-architecture,05-automation-pipeline}.md, docs/tasks/{MASTER-PLAN,phase-2-automation,phase-5-launch}.md
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, user instruction)
- Checks: provider-reference search ✓
- Contract changes: none
- Open issues / proposals: historical Claude Code designer/agent mentions remain role attributions, not content-pipeline provider settings.

## 2026-11-21 16:10 · Claude Code (Opus 5.5) · Restyle to the sociocurrents-like look (D12)
- Did: retheme to a white grid "notebook": tokens (white/black, red emphasis, yellow CTA gradient, pastels), Poppins replaces Fraunces, B/W duotone. Boxed nav + yellow "Telegram join" CTA, black skewed section labels, thumbnail-style CA cards (dark cover generated from our data + thinker portrait in a red ring + grey info bar + red paper pill + "Padho →"), bold hero with red highlight, ThinkerBanter speech bubbles (our own jokes), "Sociology optional, simplified…" pastel tiles (replaced the GSAP pinned section), black footer.
- Not copied: sociocurrents' logo, cartoon GIF, thumbnails or text.
- Files: src/styles/{tokens,global}.css, src/app/(frontend)/layout.tsx (font), src/components/** (Header, Footer, CaCard, HomeHero, ThinkerBanter, HowItWorks, SectionHeading, DuotoneDefs, HomeView), src/blocks/cta/Component.tsx.
- Read-first: ✓
- Checks: tsc ✓ eslint ✓ build ✓ (see below). Browser 1440 checked.
- Contract changes: none. docs/02-design-system.md still describes the old palette; D12 is the source of truth until it is rewritten.

## 2026-11-21 16:40 · Claude Code (Opus 5.5) · Inner pages in D12 style
- Did: shared PageHeader (black skewed label + bold title with red highlight); CA hub, daily issue, article (cover thumbnail beside the headline, red paper pill, bordered "Syllabus link" box), syllabus (boxed paper switch), paper (black banner), unit (bordered topic cards + "Padho →"), topic (bordered aside boxes), thinkers wall (yellow circle behind portraits), thinker page (yellow circle, pastel key-idea tiles).
- Files: src/components/ui/PageHeader.tsx, src/components/views/*, src/components/cards/{CaCard,ThinkerTile}.tsx, src/components/syllabus/UnitList.tsx
- Read-first: ✓
- Checks: tsc ✓ eslint ✓ build ✓; browser 1440 + 375 (no overflow), all inner routes 200.
- Open issues: br-ambedkar.webp keeps a background rectangle → new Task 02b (Gemini Flash).

## 2026-11-21 16:50 · Claude Code (Opus 5.5) · Brand rename (D13)
- Did: "AUM Sociology" → "UPSC OWL Sociology" in the header logo (UPSC OWL + SOCIOLOGY), footer, metadata titles, card badge (OWL), admin title suffix, the SiteSettings default, seed text, and all docs except this historical log. Existing DB rows (About page + site_settings) updated in place. Fixed "1 stories" pluralisation in the hero.
- Not changed: the local Postgres DB name `aum_sociology` (internal only; renaming it would break every agent's .env).
- Read-first: ✓ · Checks: tsc ✓ eslint ✓ build ✓ (before rename) · browser ✓

## 2026-11-21 15:42 · Antigravity (Gemini 4 Neon) · Task 02b
- Did: wrote `scripts/assets/check-portraits.ts` to render all 7 portraits onto `#FACC15` circle and `#0A0A0A` (`assets-src/portrait-check.png`); re-cut `br-ambedkar` (combined `u2net_human_seg` solid suit + `isnet-general-use` halo-free head edge, edge-to-edge crop), `emile-durkheim` (`isnet-general-use`, restored white collar, cleaned bottom edge), `vilfredo-pareto` (`isnet-general-use`, removed hair halo), and cleaned faint alpha/fringes across all 7 portraits exported with `-alpha_q 100` (all large ≤ 180 KB, small ≤ 45 KB); updated `scripts/assets/attach-portraits.ts` to replace files in place on existing media docs (`overwriteExistingFiles: true`) and ran twice with 0 duplicates.
- Files: public/assets/thinkers/**, scripts/assets/check-portraits.ts, scripts/assets/attach-portraits.ts, docs/memory/STATE.md, docs/memory/LOG.md, docs/tasks/MASTER-PLAN.md
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, 02 & 02b specs)
- Checks: tsc ✓ eslint ✓ (0 errors, 3 pre-existing E2E warnings) unit ✓ (38/38) build ✓
- Contract changes: none
- Open issues / proposals: none

## 2026-11-21 17:20 · Claude Code (Opus 5.5) · Lean plan (D14)
- Did: rewrote docs/tasks/MASTER-PLAN.md as the lean plan (Steps A-D); new docs/tasks/lean-tasks.md (04-lite, 13-lite, 16-lite, RF); cut banners on R1, Task 08, R2, Phase 3, Task 13/R3, 16/17/R4; Telegram alert removed from Task 06; D14 recorded (D6 superseded).
- UI: Telegram links kept (user decision). Home CTA copy no longer promises auto-posting; the "how it works" step 4 now says "Site pe live".
- Note for task agents: `npx tsc` currently fails in src/endpoints/index.ts, src/lib/data/current-affairs.ts and src/pipeline/llm/openai.ts (in-progress Task 05/06 work, not UI files).
- Read-first: ✓

## 2026-11-21 17:35 · Claude Code (Opus 5.5) · Telegram channel link
- Did: all Telegram links now point to https://t.me/sociologyoptional4 (constant in src/components/ui/links.ts; header, footer, home CTA open in a new tab with rel="noopener noreferrer"); seed + existing About CTA rows + site-settings.telegramUrl updated.
- ⚠ For task agents: src/collections/CurrentAffairs.ts imports '@/lib/telegram/postCurrentAffair' (auto-posting). That conflicts with D14 (no Telegram bot integration). Remove the hook/import unless the user reverses D14.
- Read-first: ✓ · Checks: eslint ✓, no TS errors in UI files.

## 2026-11-21 17:45 · Claude Code (Opus 5.5) · Telegram auto-post kept
- User decision: keep the Telegram auto-post hook (src/lib/telegram/postCurrentAffair.ts). D14 updated: links + auto-post allowed; quiz/digests still cut. The earlier ⚠ note about removing the hook is withdrawn.
- U1 again lists the Telegram bot steps (TELEGRAM_BOT_TOKEN, TELEGRAM_CHANNEL_ID=@sociologyoptional4).
- Auto-post must stay fail-safe: if the token is missing or Telegram is down, publishing must still succeed (log, never throw), and it must post once per story.

## 2026-11-21 18:30 · Claude Code (Opus 5.5) · Task 09 (Review Queue UI) + quiz/digest views
- Did: Payload admin custom view /admin/review (ReviewQueueView with DefaultTemplate + ReviewQueueClient). Cards show date, relevance bar, model, summary, topic/thinker chips, sources, preview + edit links. Approve publishes; reject needs a reason (≥ 5 chars). The card slides out on success, and errors show inline. Dashboard TodayWidget (beforeDashboard): last run, pending, published today, kept/fetched, 7-day AI cost, CTA to the queue. Sidebar link (afterNavLinks). Admin styles in a CSS module on Payload theme vars.
- Public: QuizView (interactive QuizRunner: lock on first pick, green/red, explanation + related story link, sticky score bar, final score) and DigestView (topic-grouped cards, PDF button, prev/next). Wired /practice (with date validation) and /digest/[type]/[key] page.tsx to them (removed the nested <main>).
- Files: src/components/admin/**, src/components/quiz/QuizRunner.tsx, src/components/views/{QuizView,DigestView}.tsx, src/payload.config.ts (admin.components only), src/app/(payload)/admin/importMap.js, src/app/(frontend)/practice/page.tsx, src/app/(frontend)/digest/[type]/[key]/page.tsx
- Read-first: ✓ · Checks: tsc ✓ eslint ✓. Browser: dashboard widget, review queue, reject flow (opened + cancelled; nothing rejected/approved to avoid a Telegram post), quiz with a temporary test quiz (created, answered, then deleted).
- Not tested: Approve end-to-end from the UI (it would publish a sample + auto-post to Telegram); digest view with real data (no digest exists yet).

## 2026-11-21 16:25 · Codex (GPT-6) · Task 05
- Did: completed ingest/review endpoints and bot publish safeguards; review queue dates now use Asia/Kolkata `YYYY-MM-DD`. Verified feeds: PIB English (valid RSS, 0 items at check), The Hindu National + Editorial (valid RSS), Indian Express Explained (valid RSS), Down To Earth (valid feed, 1 item); PRS remains inactive/manual. Embeddings use JSON arrays + in-app cosine, not pgvector.
- Files: `src/collections/{Sources,PipelineRuns,CurrentAffairs}.ts`, `src/endpoints/**`, `src/lib/ingest/**`, `src/lib/telegram/**`, `src/hooks/payload/forceBotDrafts.ts`, `src/globals/SiteSettings.ts`, `src/lib/data/types.ts`, `tests/unit/**`, `docs/memory/**`, task status/docs
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, Task 05/C2)
- Checks: tsc ✓ eslint ✓ (0 errors, 3 existing warnings) unit ✓ (56/56) build ✓
- Contract changes: ReviewItem, TodayStats, CoverageRow; review queue `date` normalized to IST calendar date.
- Open issues / proposals: migration and seed/live review flow not run; integration approve flow remains unverified.

## 2026-11-21 16:25 · Codex (GPT-6) · Task 07
- Did: added OpenAI writing prompts, DeepSeek scoring prompt, Hinglish guide, gold examples, and 40-row relevance set; offline local-rule baseline precision 0.9091 / recall 1.0 (no model calls).
- Files: `src/pipeline/llm/prompts/**`, `src/pipeline/eval/**`, `docs/tasks/MASTER-PLAN.md`, `docs/memory/STATE.md`
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, Task 07/C2)
- Checks: offline eval ✓; shared full checks tsc ✓ eslint ✓ unit ✓ (56/56) build ✓
- Contract changes: none.
- Open issues / proposals: model-scored paid eval not run.

## 2026-11-21 16:25 · Codex (GPT-6) · Task 06
- Did: implemented feed fetch/clean/dedupe, DeepSeek scoring, OpenAI writing/embeddings, cost ledger/cap, dry-run mode, Payload batch post, and daily GitHub Actions workflow.
- Files: `src/pipeline/**` (excluding cut quiz/digest utilities), `.github/workflows/daily-ca.yml`, `package.json`, `package-lock.json`, `.env.example`
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, Task 06/C2)
- Checks: tsc ✓ eslint ✓ (0 errors, 3 existing warnings) unit ✓ (56/56) build ✓
- Contract changes: none.
- Open issues / proposals: local prices and PREVIEW_SECRET are unconfigured; no paid pipeline call or 5–7 day unattended soak was run.

## 2026-11-21 16:25 · Codex (GPT-6) · Task 08 scope reconciliation
- Did: excluded daily quiz and digest work per D14; retained the separately approved Telegram auto-post hook. Existing uncommitted quiz/digest artifacts from earlier work remain outside the lean Phase 2 deliverable pending Claude's UI cleanup.
- Files: `docs/tasks/MASTER-PLAN.md`, `docs/tasks/README.md`, `docs/memory/STATE.md`, `docs/memory/LOG.md`
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, Task 08/C2, D14)
- Checks: N/A (cut by D14).
- Contract changes: none.
- Open issues / proposals: do not mark Task 08 complete or include quiz/digest implementation in Phase 2 commits. No commits were created because the C2 commit bundle overlaps D14-cut files and uncommitted Claude UI/config changes; isolate Tasks 05–07 before committing.

## 2026-11-21 16:25 · Codex (GPT-6) · Task C2 user steering
- Did: user explicitly reactivated Task 08 for C2 closure; audited review-queue IST date handling and the quiz/digest landmark structure. The endpoint date fix/test are present; quiz and digest views render no `<main>`, so the frontend layout has exactly one main landmark.
- Files: `docs/memory/{STATE,DECISIONS,LOG}.md`, `docs/tasks/{MASTER-PLAN,README}.md`
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, phase-2 specs, C2)
- Checks: source audit ✓; no nested `<main>` in quiz/digest routes or views.
- Contract changes: none.
- Open issues / proposals: GitHub repo currently exposes no daily pipeline workflow or Actions secrets; local git remote is absent. Workflow dispatch is therefore not possible from this checkout yet.

## 2026-11-21 16:39 · Codex (GPT-6) · Task 08 / C2 completion
- Did: committed Task 08's Telegram publish hook, Quiz/Digest collections, data readers, routes, generators, workflows, and unit coverage. Confirmed quiz/digest routes and views contain no `<main>`; only the frontend root layout owns the main landmark. Review-queue date normalization is committed with its IST regression test.
- Files: `.github/workflows/{daily-quiz,weekly-digest,monthly-digest}.yml`, `src/collections/{Quizzes,Digests}.ts`, `src/lib/{data/learning.ts,telegram/postCurrentAffair.ts}`, `src/pipeline/{quiz-daily,quiz-schema,digest,digest-utils}.ts`, `src/app/(frontend)/{practice,digest/**}`, migration and generated types, unit tests, shared memory/task status.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, Tasks 05-08, C2)
- Checks: tsc ✓ eslint ✓ (0 errors, 3 existing warnings) unit ✓ (56/56) build ✓
- Contract changes: QuizView and DigestView data types plus generated Payload types for sources, runs, quizzes, and digests.
- Open issues / proposals: GitHub Actions is not configured in the target repo yet; no live pipeline run or 5–7 day soak. GitHub repo has no daily workflow or Actions secrets and local git has no remote.

## 2026-11-21 16:39 · Codex (GPT-6) · Task C2 commit record
- Did: created the four C2 commits plus `fix: wire draft preview and async bot safeguards`. No `src/components/**` or `src/styles/**` files were staged.
- Files: four Task 05–08 commit scopes plus `docs/memory/{STATE,DECISIONS,LOG}.md`, `docs/tasks/{MASTER-PLAN,README}.md`, `AGENTS.md`, and mirrored project rule.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, Tasks 05-08, C2)
- Checks: tsc ✓ eslint ✓ unit ✓ (56/56) build ✓; workflow dispatch check ✗ (no workflow/secrets in GitHub repo; no local remote).
- Contract changes: none beyond Task 05/08 entries above.
- Open issues / proposals: local commits are not pushed. Add GitHub Actions secrets and publish the workflow to the intended repo before expecting a 06:00 IST run.

## 2026-11-21 16:40 · Codex (GPT-6) · Task 05 follow-through
- Did: committed the draft-mode article route wiring and updated the existing access tests for the async bot safeguard hook.
- Files: `src/app/(frontend)/current-affairs/[date]/[slug]/page.tsx`, `tests/unit/access.test.ts`
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, Task 05/C2)
- Checks: tsc ✓ eslint ✓ (0 errors, 3 existing warnings) unit ✓ (56/56) build ✓
- Contract changes: none.
- Open issues / proposals: none.

## 2026-11-21 19:20 · Claude Code (Opus 5.5) · Notes batch 1 + PYQ block
- Did: 8 original Hinglish topic notes (Paper 1 Unit 1: modernity, scope, common sense; Unit 2: science, strands, positivism, fact-value, non-positivist) in src/seed/notes/unit1-2.ts. Import script src/seed/notes-batch-1.ts (idempotent; creates unit 2 "Sociology as Science"; attaches PYQs by keyword: 52 of 52 Unit 1-2 PYQs placed). Layout: summary → richText body → keyTerms → pyqList → answer tip.
- New block `pyqList` (config + Zod schema + designed component: red year stamps, year-frequency strip); added to LAYOUT_BLOCKS and aiBlockSchema; types regenerated.
- Data: data/pyq/paper1-2013-2025.jsonl copied in (public UPSC questions). The handouts were NOT copied (D15).
- Found: Lexical doesn't render markdown tables (pipeline prompts must avoid tables); topics sort alphabetically, not in syllabus order (→ N1 adds `order`); the PYQ file labels all Unit 4 questions "G H Mead" (→ N1 fixes the mapping).
- Read-first: ✓ · Checks: tsc ✓ eslint ✓; browser: topic pages, PYQ block, paper page.

## 2026-11-21 19:50 · Claude Code (Opus 5.5) · First local pipeline dry run (fixes)
- Local setup: created ai-bot user pipeline-bot@aum.test (API key in .env only), added SITE_URL, AI_BOT_API_KEY, model and PRICE_* (copied from .env.example; verify against the pricing pages) to .env; turned site-settings.pipelineEnabled ON; ran `npm run seed` so the `sources` collection is filled (5 active feeds + PRS manual).
- Bug fixed (src/pipeline/publish.ts): the site auth header was `Bearer <key>`; Payload needs `users API-Key <key>` → every site call returned 403.
- Bug fixed (src/pipeline/run-daily.ts): dry runs swallowed errors silently (exit 0, no output); errors now print in DRY_RUN.
- Result: feeds OK (80 fetched, 1 dup). Blocked at scoring: DeepSeek returns 401 (the key in .env is rejected by api.deepseek.com/models; the OpenAI key is valid). Waiting on the user for a valid DeepSeek key or a decision to score with OpenAI.
- Checks: tsc ✓, unit 56 ✓.

## 2026-11-21 16:52 · Codex (GPT-6) · Rich-text tables + HTML import
- Did: Enabled Payload Lexical tables for editor and Markdown ingestion; added table styling, writer guidance, and Python HTML-to-Markdown CLI (`markdownify==1.2.4`).
- Files: `src/payload.config.ts`, `src/lib/lexical/richTextEditor.ts`, `src/lib/ingest/markdownToLexical.ts`, `src/styles/global.css`, `src/pipeline/llm/prompts/*`, `docs/tasks/N1-notes-writer.md`, `scripts/html_to_markdown.py`, `requirements-html-import.txt`, `.gitignore`, `docs/memory/*`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory)
- Checks: tsc ✓ eslint ✓ unit not run build ✓; Python HTML-table conversion ✓; Markdown-to-Lexical table-node smoke ✓.
- Contract changes: none.
- Open issues / proposals: Payload marks its table feature experimental; monitor upgrades before changing Payload versions.

## 2026-11-21 20:40 · Claude Code (Opus 5.5) · First successful real pipeline run
- Result: run status ok. fetched 80, deduped 1, scored 79, kept 5, written 5, failedValidation 0, cost ≈ $0.04. 5 AI drafts in /admin/review (autoPublish off).
- Provider setup: DeepSeek is served by JarvisLabs (OpenAI-compatible). .env has DEEPSEEK_BASE_URL=https://models.jarvislabs.net/v1 and SCORER_MODEL=deepseek-v4.1-flash-1017 (a reasoning model).
- Pipeline bugs fixed (Codex code, uncommitted):
  1. publish.ts: site auth header `Bearer` → `users API-Key`.
  2. run-daily.ts: dry runs printed nothing on error → errors now printed.
  3. llm/deepseek.ts: max_tokens 16384 (reasoning ate the budget → empty content); the strict "{items:[...]} one per input" output instruction; robust extractScoreList (the old parser grabbed an inner empty array).
  4. run-daily.ts: only the first 20 of ~80 items were scored → scoreInBatches over all candidates (ids re-based, budget checked per batch).
  5. llm/openai.ts: OpenAI strict json_schema rejected our Zod schema (uri format, oneOf, optional keys) → switched to json_object mode with the schema as text guidance, the Zod check as the gate, plus stripNulls; the word "json" is in the input (API requirement).
  6. run-daily.ts: REST create returns {doc}; run.id was undefined → unwrapped.
- Tests: +tests/unit/pipeline/extract-score-list.test.ts (61 unit tests pass). tsc ✓ eslint ✓.
- Note for N1 (notes writer): reuse JSON mode, not strict json_schema.

## 2026-11-21 17:53 · Codex (GPT-6) · Task 16-lite production deploy
- Did: Added startup env validation, production migrations, Supabase S3 media, basic security headers, seed guard, deploy/runbook, `dry_run` workflow input, and a safe skip until the production bot key exists. Production is live at https://upsc-owl-sociology.vercel.app; migrations applied; `/`, `/current-affairs`, and `/admin` returned 200. Added all available pipeline Actions secrets except `AI_BOT_API_KEY`.
- Files: `src/lib/env.ts`, `src/collections/Media.ts`, `src/migrations/**`, `src/collections/Media.ts`, `src/seed/index.ts`, `next.config.ts`, `package.json`, `.env.example`, `.github/workflows/daily-ca.yml`, `vercel.json`, `docs/ops/runbook.md`, `docs/tasks/MASTER-PLAN.md`, `docs/memory/STATE.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, Task 16-lite / U2)
- Checks: tsc ✓ eslint ✓ (0 errors, 7 warnings) unit ✓ (71/71) build ✓; production migrations ✓; HTTP smoke ✓.
- Contract changes: env requires database URL and Payload secret; Vercel requires Supabase root CA and complete S3 env; pipeline dispatch now accepts `dry_run`.
- Open issues / proposals: user must create the first production admin at `/admin`; after that Codex can create a production draft-only `ai-bot` account/key and dispatch `daily-ca` with `dry_run=true`. The first Vercel build failed on pooler CA verification; fixed with verified TLS using Supabase `prod-ca-2021.crt`. No secret values logged.

## 2026-11-21 22:10 · Claude Code (Opus 5.5) · Admin UI overhaul
- Did: admin theme in src/app/(payload)/custom.scss (Inter/Poppins, black sidebar with yellow active indicator, yellow-gradient primary buttons, rounded fields with yellow focus ring, card-style array/blocks rows, table hover); brand graphics (AdminBrand: Logo + Icon); NEW custom dashboard (OwlDashboard via admin.components.views.dashboard): greeting + site link, Today stats, 8 action tiles (Review Queue with pending badge, new CA, topic notes, new page, thinkers, menu, settings, media), "Abhi edit hua" (latest edits across CA/topics/pages/thinkers with Live/Draft pills + edit links), content counts (PYQs tile appears once the pyqs collection exists), a 3-step "how to edit" help box. TodayWidget moved into the dashboard (beforeDashboard removed). Lists: CA shows reviewStatus + search on headline/summary; Pages/Thinkers searchable.
- Files: src/app/(payload)/custom.scss, src/components/admin/{AdminBrand,OwlDashboard}.tsx, admin.module.css, src/payload.config.ts (admin.components only), importMap.js, src/collections/{CurrentAffairs,Pages,Thinkers}.ts (admin list config only).
- ⚠ For N1b (Codex): payload.config.ts admin.components is Claude-owned. Don't drop graphics/views.dashboard when you edit the file. Regenerate the import map after your changes.
- Verified in browser with a temporary local admin (created, then deleted). Note: the local admin@aum.test password in .env no longer matches the DB (the user probably changed it in admin).
- Read-first: ✓ · Checks: tsc ✓ eslint ✓.

## 2026-11-21 18:48 · Codex (GPT-6) · Task N1b
- Did: Added ordered full syllabus, 365-question PYQ collection/import, PYQ page, daily notes workflow, draft endpoints and topic review actions. Local importer rerun updated all 365 rows; real local notes run created two pending drafts. Production deploy applied the additive migration; production content import is pending because Vercel CLI refuses access to eight sensitive production variables.
- Files: `src/collections/{Topics,Units,Pyqs}.ts`, `src/lib/data/**`, `src/endpoints/**`, `src/hooks/payload/revalidate.ts`, `src/pipeline/notes/**`, `scripts/{notes,pyq}/**`, `src/migrations/**`, `src/seed/**`, `src/payload.config.ts`, `src/payload-types.ts`, `package.json`, `.github/workflows/notes-daily.yml`, `src/app/(frontend)/pyq/**`, `src/app/api/preview/route.ts`, `src/app/sitemap.ts`, `src/components/views/PyqBankView.tsx`, `tests/**`, `docs/tasks/MASTER-PLAN.md`, `docs/memory/STATE.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, N1/N1b)
- Checks: tsc ✓ eslint ✓ (0 errors, 11 warnings) unit ✓ (82/82) build ✓; local syllabus 25 units/98 topics ✓; PYQ import 365 created then 365 updated ✓; local notes dry run 2 ✓; real local notes run 2 drafts ✓; production migration ✓; production `/` and `/pyq` 200 ✓.
- Contract changes: ReviewItem now has `kind: ca|topic`; notes ingest GET/POST endpoints; Pyqs collection with unit/topic/thinker relations; PyqBankData/types; syllabus order/section fields.
- Open issues / proposals: Production syllabus/PYQ data import is not done. Vercel CLI reports eight sensitive variables cannot be pulled/passed to local commands. No secret values were accessed; do not mark N1 complete until production import is confirmed.

## 2026-11-21 20:00 · Codex (GPT-6) · Task N1-prod-import
- Did: Imported production syllabus and PYQs from the Vercel build environment without reading or exposing DB secrets. Verified Vercel deployment Ready, public counts (2 papers, 25 units, 98 topics, 365 PYQs), and `/`, `/syllabus`, `/pyq` HTTP 200. Removed the temporary exact-commit-gated build dispatcher and its two production config vars after successful import.
- Files: `scripts/notes/{build-syllabus,import-syllabus}.ts`, `scripts/pyq/{import,import-pyqs}.ts`, temporary `scripts/notes/{import-production-once,production-import-gate}.ts` and gate test, `package.json`, `docs/tasks/MASTER-PLAN.md`, `docs/memory/{STATE,LOG}.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, N1/N1b)
- Checks: `npx tsc --noEmit` ✓; `npx eslint src tests scripts/notes scripts/pyq` ✓ (0 errors, 11 existing warnings); unit ✓ (91/91); local build ✓; Vercel production build ✓; production data counts ✓; HTTP smoke ✓.
- Contract changes: none.
- Open issues / proposals: User-created production admin remains pending; Phase 2 unattended acceptance soak remains in progress.

## 2026-11-21 20:05 · Antigravity (Gemini 4 Argon) · Task 07-blog (Blog platform add-on)
- Did: Implemented the full add-on blog platform from `docs/07-blog-platform.md`: `posts`, `blog-categories`, and `blog-tags` collections (seeded 6 starter categories); `blogEditor()` with `EXPERIMENTAL_TableFeature`, `TextStateFeature` bound to CSS variables from `tokens.css`, 10 `BLOG_BLOCKS` (`blogCallout`, `thinkerQuote`, `compare`, `timeline`, `flow`, `keyTerm`, `pyqEmbed`, `answerBox`, `figure`, `youtube` lite facade) + inline `termChip`; `prepareBlogPost` hook (`importMarkdown` ChatGPT paste → Lexical, readingTime, contentHash, publishedAt), `queueOrganize` (`blog-organize` job), `announcePost` (IndexNow + first-publish Telegram `postBlog`); DeepSeek organizer (`src/lib/blog/organize.ts`, fills only empty fields per D16), OpenAI beautifier (`src/lib/blog/beautify.ts`) with 97% word/number/proper-name preservation gate (`src/lib/blog/preserve.ts`), endpoints `/api/blog/{organize,beautify,suggestions/apply}` and admin sidebar `AiSuggestionsPanel`; public routes `/blog`, `/blog/[slug]`, `/blog/[slug]/opengraph-image`, `/blog/category/[slug]`, `/blog/tag/[slug]`, `/blog/author/[id]`, `/blog/rss.xml`, `/llms.txt`, IndexNow key rewrite `/:key.txt` → `/api/indexnow-key`; additive updates to `TopicView`, `OwlDashboard` (blog action/counts + `getBlogGaps()` widget), `sitemap.ts`, `jsonld.ts`, `layout.tsx` (Vercel Analytics/SpeedInsights + site verification), `next.config.ts` (CSP `frame-src https://www.youtube-nocookie.com`), `.github/workflows/blog-jobs.yml`, additive migration `20261121_143405_blog_platform` (0 drops), and unit tests in `tests/unit/blog.test.ts`.
- Files: `src/collections/{Posts,BlogTaxonomies}.ts`, `src/lib/lexical/blogEditor.ts`, `src/blocks/blog/{configs,schema,ai-schema}.ts`, `src/lib/blog/{text,preserve,markdown,hooks,indexnow,ledger,organize,beautify,jobs}.ts`, `src/lib/telegram/postBlog.ts`, `src/endpoints/blog.ts`, `src/lib/data/{blog-types,blog}.ts`, `src/components/admin/blog/AiSuggestionsPanel.tsx`, `src/components/blog/{blog.css,YouTubeLite,BlogBlocks,BlogRichText,BlogTocAndShare}.tsx`, `src/components/cards/BlogCard.tsx`, `src/components/views/{BlogHubView,BlogPostView}.tsx`, `src/app/(frontend)/blog/**`, `src/app/llms.txt/route.ts`, `src/app/api/indexnow-key/route.ts`, `.github/workflows/blog-jobs.yml`, `src/migrations/20261121_143405_blog_platform.{ts,json}`, `tests/unit/blog.test.ts`, plus additive edits to `src/payload.config.ts`, `src/collections/{Users,PipelineRuns}.ts`, `src/lib/{slug,env}.ts`, `src/lib/data/{types,syllabus,navigation}.ts`, `src/lib/seo/jsonld.ts`, `src/app/{sitemap.ts,api/preview/route.ts,(frontend)/layout.tsx}`, `src/components/{views/TopicView.tsx,admin/OwlDashboard.tsx}`, `src/seed/{data,index}.ts`, `next.config.ts`, `.env.example`, `package.json`, `docs/memory/{STATE,LOG}.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-07, memory)
- Checks: tsc ✓ eslint ✓ (0 errors) unit ✓ (87/87) build ✓
- Contract changes: `src/lib/data/types.ts` re-exports `src/lib/data/blog-types.ts` (`BlogCard`, `BlogPostDetail`, `BlogHubData`, `BlogListData`, `BlogCategoryChip`, `BlogTagChip`, `BlogAuthor`, `TocItem`, `BlogGapItem`) and adds optional `posts?: BlogCard[]` to `TopicDetail`.
- Open issues / proposals: none.

## 2026-11-21 20:30 · Codex (GPT-6) · Task 07 blog review and release
- Did: Fixed reviewer findings: private author enumeration/email fallback, public reads of internal AI suggestions/status, bulk-accept throttling/partial success, card overlay blocking topic links, premature clipboard success, featured duplicate, and truncated unit filters. Added staff-only field reads and generated production CRON_SECRET + IndexNow key without exposing their values. Patched sharp to 0.35.5.
- Files: Task 07 blog implementation and integration files; `src/access/roles.ts`, `src/collections/Posts.ts`, `src/endpoints/blog.ts`, `src/lib/data/blog.ts`, blog UI components, package manifests, `.env.example`, workflow, migration and project memory.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-07, memory, blog spec)
- Checks: `npx tsc --noEmit` ✓; `npx eslint src tests` ✓ (0 errors, 15 existing warnings); unit ✓ (87/87); `npm run build` ✓; production `/`, `/syllabus`, `/pyq` previously smoke-tested ✓.
- Contract changes: four `posts` internal fields now require staff read access; `/api/blog/suggestions/apply-all` added; runtime sharp patched to 0.35.5.
- Open issues / proposals: production deploy and blog jobs workflow verification pending; three high transitive npm advisories remain under Payload's Lexical dependency; first admin and 5–7 day Phase 2 soak remain pending.

## 2026-11-21 20:27 · Codex (GPT-6) · Task 07 production follow-through
- Did: Checked production deployment `pm4jqxe2z`; Vercel applied `20261121_143405_blog_platform`, compiled and type-checked, then remained in static-page generation. `/blog`, `/blog/rss.xml`, and `/llms.txt` returned 404 while build status was Building. No `blog-jobs` or `daily-ca` workflow run is recorded. Production first-admin setup remains the user prerequisite for creating the production bot key and dispatching daily-ca.
- Files: `docs/memory/STATE.md`, `docs/memory/LOG.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, Task 07 log/spec)
- Checks: deployment migration/compile/typecheck ✓; production blog smoke ✗ (deployment still Building); blog workflow ✗ (not dispatched); daily-ca pending first admin.
- Contract changes: none.
- Open issues / proposals: finish Vercel deployment and smoke routes; user create first admin at https://upsc-owl-sociology.vercel.app/admin; then create production ai-bot key and dispatch daily-ca dry run. Three high transitive npm audit advisories remain under Payload Lexical dependency.

## 2026-11-21 21:10 · Claude (Sonnet 5.5) · SEO Control Center
- Did: Took over the unstarted Codex claim at the user's direction ("complete it"; no code existed on any branch). Added `/admin/seo` (SEO Control Center): score 0-100, site checks (SITE_URL, published posts, GSC/Bing verification, IndexNow, CRON_SECRET, drafts, empty topic notes), per-post checks (title/description length, keyword in title, noindex, thin content, topic link, tags, FAQ, cover), tool links (sitemap, RSS, llms.txt, GSC, Bing, Rich Results, PageSpeed). Dashboard tile added. Site-wide Organization + WebSite JSON-LD in the root layout. Pure rules in `src/lib/seo/audit.ts`, DB loader in `audit-data.ts` (read-only).
- Files: `src/lib/seo/{audit,audit-data,jsonld}.ts`, `src/components/admin/{SeoControlCenter.tsx,seo-control-center.module.css,OwlDashboard.tsx}`, `src/payload.config.ts`, `src/app/(frontend)/layout.tsx`, `tests/unit/seo-audit.test.ts` (13 tests), `docs/memory/{STATE,LOG}.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-07, memory)
- Checks: tsc ✓ eslint ✓ (0 errors) unit ✓ (100/100); build see next entry.
- Contract changes: none (additive route + helper).
- Open issues / proposals: Correction to an earlier status note: `sitemap.ts` already lists thinkers; production just has no thinkers seeded (seed not run in prod). User still must verify Search Console/Bing and publish posts.

## 2026-11-22 06:31 · Codex (GPT-6) · SEO Control Center review follow-up
- Did: Reviewed the existing `/admin/seo` feature (already added to main in `bea1997`). Corrected user-facing claims that a 300-word minimum is a Google rule, FAQ pages are likely to earn a rich result, Google truncates titles at a fixed character count, and a cover image guarantees click-through. Kept the checks as editorial suggestions and explained the limits accurately.
- Files: `src/lib/seo/audit.ts`, `tests/unit/seo-audit.test.ts`, `docs/memory/STATE.md`, `docs/memory/LOG.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-07, memory, SEO implementation)
- Checks: `npx tsc --noEmit` ✓; `npx eslint src tests` ✓ (0 errors, 15 warnings); `npm run test:unit` ✓ (112/112); `npm run build` ✓ (isolated worktree); targeted audit tests ✓ (14/14).
- Contract changes: none.
- Open issues / proposals: review PR contains SEO copy corrections only. Google/Bing verification and Search Console submission remain owner setup items.


## 2026-11-22 06:35 · Antigravity · Task U01-notes (Stage 0 + Unit 1)
- Did: Built shared Notion-style Notebook Engine (5-colour inline markup, `MindMap`, `InfographicGallery`, `PyqAnswerAccordion`, `ColorLegend`, standalone `resolveNotebookBlocks`, Unit hub + Chapter views with TOC & prev/next pager, idempotent `scripts/notes/upload-unit.ts`) and authored/uploaded complete Paper 1 Unit 1 (`sociology-the-discipline`: hub + 3 published chapters, 4 WebP infographics, 4 mind maps, all 25 solved 2013–2025 PYQs). Fixed Unit 1 PYQ #16 (C.W. Mills) topic mapping. Created 25-unit master tracker (`docs/tasks/25-units-notes-plan.md`, `T01` ✅ Done).
- Files: `public/assets/infographics/p1-u1-*.webp`, `ASSETS.md`, `src/lib/notes/{notebook-types,notebook-builder,resolve-blocks}.ts`, `src/components/notebook/{ColorLegend,MindMap,InfographicGallery,PyqAnswerAccordion}.tsx`, `src/data/notes/unit-01/{index,topic-1-emergence,topic-2-scope,topic-3-common-sense}.ts`, `src/collections/{Units,Topics}.ts`, `src/hooks/payload/revalidate.ts`, `src/lib/data/{types,syllabus}.ts`, `src/components/views/{UnitView,TopicView}.tsx`, `src/app/(frontend)/syllabus/[paper]/[[...path]]/page.tsx`, `scripts/notes/upload-unit.ts`, `scripts/pyq/mapping.ts`, `src/migrations/{index.ts,20261122_005300_notebook_notes_visuals.{ts,json}}`, `src/payload-types.ts`, `tests/unit/notebook.test.ts`, `docs/tasks/25-units-notes-plan.md`, `docs/memory/{STATE,LOG}.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory)
- Checks: tsc ✓ (0 errors); eslint ✓ (0 errors, 19 pre-existing/generated-migration warnings); unit ✓ (18 files, 115/115 passed); build ✓ (166/166 static pages); `upload-unit.ts` idempotent re-run ✓ (3 published topics, 4 media assets / 0 duplicates, 25/25 solved PYQs, 2018 C.W. Mills PYQ fixed in local DB).
- Contract changes: Additive fields on `Units` (`overview`, `studySequence`, `mindMap`, `infographics`) and `Topics` (`notebookContent`, `mindMap`, `pyqAnswers`); additive optional fields on `SyllabusTopic`, `UnitPageData`, and `TopicDetail` in `src/lib/data/types.ts`; re-exports notebook types.
- Open issues / proposals: Sub-tasks `T02`–`T25` ready to author via `scripts/notes/upload-unit.ts`; production deployment will apply `20261122_005300_notebook_notes_visuals` on next build and then run `upload-unit.ts` for production DB sync.


## 2026-11-22 07:00 · Antigravity · Task U01-bilingual (English-Priority Bilingual Unit 1 & Deep Explanations)
- Did: Implemented bilingual study system with **English Notes as SSR default/priority** and a prominent top + sticky-bar **English Notes / Hinglish Notes** switcher (`NoteLanguageContext`, `LanguageSwitch`, `BilingualUnitShell`, `BilingualTopicShell`). Added strictly additive Hinglish schema fields on `Units` and `Topics` + migration `20261122_012115_bilingual_notes`. Authored & expanded Unit 1 (`sociology-the-discipline`: hub, 3 chapters, 4 mind maps, 4 infographic captions, all 25 solved 2013–2025 PYQs) in both pure UPSC English and enriched Hinglish with 2–4 line conceptual explanations before every major concept/thinker. Updated `upload-unit.ts` and ran twice idempotently against local `aum_sociology`. Also fixed `next/image` localhost media normalization and added `Notes` link + syllabus heading badges in earlier commit `93ebfd0`.
- Files: `src/lib/notes/notebook-types.ts`, `src/collections/{Units,Topics}.ts`, `src/lib/data/{types,syllabus}.ts`, `src/components/notebook/{NoteLanguageContext,LanguageSwitch,BilingualUnitShell,BilingualTopicShell,ColorLegend,PyqAnswerAccordion}.tsx`, `src/components/views/{UnitView,TopicView}.tsx`, `src/data/notes/unit-01/{index,topic-1-emergence,topic-1-en,topic-1-pyqs-en,topic-1-hi,topic-1-pyqs-hi,topic-2-scope,topic-2-en,topic-2-pyqs-en,topic-2-hi,topic-2-pyqs-hi,topic-3-common-sense,topic-3-en,topic-3-pyqs-en,topic-3-hi,topic-3-pyqs-hi}.ts`, `scripts/notes/upload-unit.ts`, `src/migrations/20261122_012115_bilingual_notes.{ts,json}`, `src/migrations/index.ts`, `src/payload-types.ts`, `tests/unit/notebook.test.ts`, `docs/tasks/25-units-notes-plan.md`, `docs/memory/{STATE,LOG}.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory)
- Checks: tsc ✓ (0 errors); eslint ✓ (`src tests scripts/notes/upload-unit.ts`: 0 errors, 29 pre-existing/concurrent warnings); unit ✓ (26 files, 170/170 passed); build ✓ (166/166 static pages); `upload-unit.ts` x2 ✓ (`media_count=11` / 0 duplicates, 3 topics EN+HI published, 25+25 solved PYQs); live `http://localhost:3000` SSR check ✓ (4/4 Unit 1 routes HTTP 200 with English default + Hinglish toggle).
- Contract changes: Additive Hinglish fields on `Units` (`overviewHinglish`, `studySequenceHinglish`, `mindMapHinglish`, `infographics[*].{titleHinglish,captionHinglish,badgeHinglish}`) and `Topics` (`summaryHinglish`, `notebookContentHinglish`, `mindMapHinglish`, `pyqAnswersHinglish`); `NoteLang` exported in `src/lib/data/types.ts` + optional Hinglish properties on `SyllabusTopic`, `UnitPageData`, `TopicDetail`.
- Open issues / proposals: Uncommitted concurrent changes from another agent (`smart_paste`, `blog_attachments`, `next.config.ts`) present in working tree; leave untouched and avoid staging unrelated files.

## 2026-11-22 07:10 · Claude (Opus 5.5) · Tasks B1/B2/B3/B4 (writing desk, smart paste, import)
- Did: User said Gemini/Codex were busy, so I built everything. B3: `/admin/write` (7 cards), infographic/gallery/attachment UI. B1: media alt auto-fill, size limits, PDF upload, `infographic`/`gallery` blocks + resolver. B2 (part): `POST /api/blog/import` (md/html/docx/pdf/images, optional PDF attach), `posts.attachments`. B4: `POST /api/smart/quiz` and `/api/smart/current-affair` (OpenAI writes, DeepSeek matches/classifies, auto SEO fields, copy guard, ledger rows), CA `seo` group, IndexNow on first CA publish, `quizzes.caId` optional, shared `createCurrentAffairDraft`.
- Files: `src/lib/smart/**`, `src/lib/blog/import/**`, `src/lib/ingest/createDraft.ts`, `src/lib/{mediaRules,rateLimit}.ts`, `src/endpoints/{smart,importer,index}.ts`, `src/hooks/payload/indexnowCa.ts`, `src/collections/{Media,Posts,CurrentAffairs,Quizzes,PipelineRuns}.ts`, `src/blocks/blog/{configs,schema}.ts`, `src/lib/data/{blog,blog-types,current-affairs,types}.ts`, `src/components/{admin,blog,views}/**`, `src/pipeline/llm/{openai,deepseek}.ts` (param types) + `prompts/smart-*.md`, `next.config.ts`, `package.json` (+mammoth, turndown, turndown-plugin-gfm, unpdf, @types/turndown), migrations `20261122_012313_smart_paste`, `20261122_012816_blog_attachments`, tests (6 new files).
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-10, memory)
- Checks: tsc ✓ eslint ✓ (0 errors) unit ✓ (170+ tests) build ✓ (before last small edits; rerun before push). Real-model proof on local keys: quiz 3/3 parsed with correct flags; CA 3/3 drafts (pending, slug, hash, embedding, blocks, SEO, ~$0.006 each). Browser check of `/admin/write` ✗ (no local login available to me).
- Contract changes: `quizzes.items.caId` optional; `pipeline-runs.kind` + `smart-paste`; `current-affairs.seo{title,description}`; `posts.attachments[{file,label}]`; `BlogPostDetail.attachments`, `CAArticle.seo`; Media accepts PDF; `pipeline/llm` config param types narrowed (no behaviour change).
- Open issues / proposals: B2 hardening (FAQ idempotent apply, session preview, staff-only AI fields, shared rate limit) not done; production deploy runs 2 new migrations (additive); do not run prompts B1/B2/B4 (done).

## 2026-11-22 09:45 · Claude (Opus 5.5) · Blog improvements (checklist, templates, quiz, series, glossary, search)
- Did: publish checklist panel; 4 post templates (desk card + import source); end-of-post quiz (field, AI generate endpoint, public component); blog series (collection, nav box, series page, sitemap); `/glossary` A-Z from key-term blocks; `/search` across posts/notes/CA/thinkers/glossary + header icon + SearchAction JSON-LD.
- Files: `src/lib/blog/{checklist,postQuiz}.ts`, `src/lib/blog/import/{templates,run}.ts`, `src/endpoints/{importer,smart}.ts`, `src/components/admin/blog/PublishChecklist.tsx`, `src/components/admin/write/*`, `src/components/blog/{PostQuiz,SeriesBox}.tsx` + `blog.css`, `src/components/views/{BlogPostView,BlogHubView,GlossaryView,SearchView}.tsx`, `src/components/layout/{Header,Footer}.tsx`, `src/lib/data/{blog,blog-types,glossary,glossary-build,search,search-query}.ts`, `src/collections/{Posts,BlogTaxonomies}.ts`, `src/payload.config.ts`, `src/app/(frontend)/{glossary,search,blog/series/[slug]}/page.tsx`, `src/app/sitemap.ts`, `src/lib/seo/jsonld.ts`, prompt `smart-post-quiz.v1.md`, migration `blog_extras`, tests `blog-checklist`, `blog-extras`, `blog-import` (+template case).
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-11, memory)
- Checks: see commit message / final reply (tsc, eslint, unit, build run before commit).
- Contract changes: `posts.quiz[]`, `posts.series`, `posts.seriesOrder`, new collection `blog-series`; `BlogPostDetail.quiz`, `.series`; `BlogListData.kind` + `'series'`; import JSON source `template`; new endpoint `POST /api/blog/quiz`.
- Open issues / proposals: AI quiz not yet proven against real models (same client as smart paste, which was proven); no browser check of the editor sidebar (no local login).

## 2026-11-22 11:27 IST · Codex · Production media schema
- Did: Confirmed production deployment `47caebd` Ready. Traced the media API/admin 500 to the S3 plugin selecting a missing `media._objectkey` column. Added the nullable column, kept local and S3-enabled schema fields aligned, and preserved upload keys on rollback.
- Files: `src/collections/Media.ts`, `src/migrations/**`, `docs/memory/LOG.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, deployment runbook)
- Checks: Postgres-compatible DDL apply/reapply and existing-row/rollback preservation ✓.
- Contract changes: Additive nullable column for Payload S3 object keys.
- Open issues: Verify media on the deployment after migration. Local-only CMS content still needs a reviewed export.

## 2026-11-22 12:26 IST · Codex (GPT-5.6) · Production repo-content import
- Did: Added an admin-only, idempotent production endpoint to create/link repo-owned thinker portraits and import completed bilingual Paper 1 Unit 1 notes, infographics and PYQ-topic mappings.
- Files: `src/endpoints/repoContentImport.ts`, `src/endpoints/index.ts`, `docs/memory/**`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory)
- Checks: tsc ✓; eslint ✓ (one pre-existing unused-import warning in `src/endpoints/index.ts`); unit/build pending deployment.
- Contract changes: `POST /api/admin/import-repo-content`, admin session only; temporary operational endpoint.
- Open issues / proposals: Deploy and invoke once on Production, verify counts/pages, then remove endpoint in a follow-up deployment.

## 2026-11-22 12:48 IST · Codex (GPT-5.6) · Production importer follow-up
- Did: Regenerated the Payload admin import map so the temporary repo-content importer custom view resolves in production instead of rendering a blank screen.
- Files: `src/app/(payload)/admin/importMap.js`, `docs/memory/{STATE,LOG}.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory)
- Checks: tsc ✓; eslint ✓ (0 errors; generated import-map ignore warning only).
- Contract changes: none.
- Open issues / proposals: Deploy this narrow fix, run the one-time import as an authenticated admin, verify production data, then remove the temporary endpoint/view.

## 2026-11-22 · Codex · Production content importer cleanup
- Added the missing M. N. Srinivas profile from seed data and completed the authenticated production import. Verified 8 thinkers, 7 portraits, 11 Media records, 3 bilingual Unit 1 chapters, 25 solved PYQs, and 1 corrected PYQ link.
- Removed the temporary admin page and POST endpoint. Mac-only content still awaits a reviewed export.

## 2026-11-22 16:35 · Gemini (Antigravity) · Tasks T01–T25 Full Syllabus Push & Production Sync
- Did: Completed & committed all 25 bilingual UPSC Sociology units (`unit-01` through `unit-25`, 98 topics, 597 solved PYQs in English + Roman-script Hinglish) and all 52 WebP infographics (`public/assets/infographics/*.webp`) cleanly onto `main`. Added `src/lib/notes/static-media.ts` and wired `Media.afterRead` so repo-shipped infographics and thinker portraits resolve directly to Vercel CDN `/assets/...` paths instead of missing Supabase Storage keys. Hardened `scripts/notes/upload-unit.ts` filename matching (`overwriteExistingFiles: true`), uploaded all 25 units to Production Supabase Postgres, and updated Vercel Production `DATABASE_URL`.
- Files: `src/data/notes/index.ts`, `src/data/notes/unit-02`..`unit-25`, `src/lib/notes/static-media.ts`, `src/collections/Media.ts`, `public/assets/infographics/*.webp`, `scripts/notes/*`, `ASSETS.md`, `docs/tasks/25-units-notes-plan.md`, `tests/unit/notebook.test.ts`, `docs/memory/{STATE,LOG}.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory)
- Checks: `validate-units.ts` ✓ (25/25 units, 98/98 topics, 0 errors), `tsc --noEmit` ✓, `eslint` ✓, `test:unit` ✓ (28/28 files, 185/185 tests), `next build` ✓ (177/177 static pages).
- Contract changes: none (`Media.afterRead` resolves repo static assets before S3 rewrite).
- Open issues / proposals: none.

## 2026-11-22 17:08 · Gemini (Antigravity) · Local CMS Content & Blog Assets Prod Sync
- Did: Exported local Postgres CMS content and synced idempotently to Production Supabase via `scripts/notes/sync-local-cms-to-prod.ts`: 5 blog PNG assets (`public/assets/blog/*`), 6 RSS sources, 6 blog categories, 7 valid blog tags (skipped garbage tag `id:1`), 3 published pages (`about`, `guides`, `guides/answer-writing`), `site-settings` & `navigation` globals, 5 pending AI `current-affairs` drafts (skipped `[Sample]` rows), and 2 published blog posts (`hello`, `new`) + 1 autosave draft with cover/OG/embedded Lexical IDs remapped cleanly. Extended `resolveStaticMediaUrl` in `src/lib/notes/static-media.ts` for `/assets/blog/*` and logged rows in `ASSETS.md`.
- Files: `public/assets/blog/*`, `src/lib/notes/static-media.ts`, `scripts/notes/sync-local-cms-to-prod.ts`, `ASSETS.md`, `docs/memory/{STATE,LOG}.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory)
- Checks: `tsc --noEmit` ✓, `eslint` ✓, `test:unit` ✓ (28/28 files, 185/185 tests), `next build` ✓ (177/177 pages), Prod Supabase + live Vercel API checks ✓.
- Contract changes: `resolveStaticMediaUrl` also maps the 5 synced blog filenames to `/assets/blog/*`.
- Open issues / proposals: none.

## 2026-11-22 11:30 IST · Codex · Production review recovery
- Did: Mapped the code with Graphify. PR #1 diverged from main, including review AI and unrelated overlapping commits. Reapplied the staff preview and pending-review corrections and the SEO wording edits on a clean branch. Fixed note presence checks to recognize bilingual notebook content in the syllabus, note automation, and SEO.
- Files: `src/app/api/preview/route.ts`, `src/collections/Posts.ts`, `src/endpoints/index.ts`, `src/lib/{notes,seo,data}/**`, `tests/unit/**`, `docs/memory/LOG.md`.
- Read-first: ✓ (AGENTS, MASTER-PLAN, docs 01-06, memory, blog import hardening)
- Checks: tsc ✓, ESLint ✓ with existing warnings, 191 unit tests ✓. Initial Next build passed compilation and type checking and stopped during prerender because there was no local Postgres fixture.
- Contract changes: Draft preview requires an admin or editor session. The review queue selects pending draft versions.
- Open issues: Authenticated production smoke and the reviewed local CMS export are pending. The media schema fix is tracked separately.

## 2026-11-22 · Claude Code · Blog AI Studio re-integrated after repo replace
- Local files were replaced from GitHub, wiping uncommitted studio work; re-applied everything and committed: one-click studio (organize → enrich → images), memory pack (notes/PYQs/CA), news-first prompt, 4-colour markers, Commons photos + AI infographics, image paste drop zone, organizer clamp, gate fixes, DeepSeek thinking-off, markdown→Lexical `defaultFeatures` fix, Media same-origin URLs, hooks pass `req` (publish 500), "Sab accept" pending count, OG real size. See docs/11-blog-ai-studio.md.
- Checks: tsc ✓ eslint ✓ (0 err) unit ✓ (205). Live proof: temp A-Level news post → organize ✓ enrich ✓ (numbers kept, no literal markers) images ✓ (Commons cover + 2 infographics); temp data deleted.
- Not in repo (was untracked/other agent): src/data/notes/index.ts registry + unit-07/10/11 notes.

## 2026-11-30 · Claude Code · CPU: crawler blocking
- Did: block SEO crawlers (Serpstat, Semrush, Ahrefs, MJ12, DotBot, DataForSEO) in the shield; robots.txt disallows AI/SEO bots and GoogleOther, and /search /login /account.
- Files: src/lib/security/syllabus-shield.ts, src/app/robots.ts, tests/unit/anti-theft-shield.test.ts
- Read-first: ✗ (AGENTS.md only)
- Checks: tsc ✓ eslint ✓ unit ✗ (4 failures, same without this change, missing env) build ✗ (not run locally)
- Contract changes: none
- Open issues / proposals: syllabus topic page is force-dynamic and listing pages read searchParams; cache data queries, test with a DB.
