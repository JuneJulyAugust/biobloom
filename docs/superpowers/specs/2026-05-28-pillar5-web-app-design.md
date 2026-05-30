# Pillar 5 - Web App Design

Status: Draft for discussion. This document captures the high-level design decisions
from the Pillar 5 planning conversation. It is not an implementation plan yet.

BioBloom Pillar 5 is a private web app for studying Campbell Biology and preparing
for the USABO Open Exam. It should turn the existing wiki, question mapping,
per-question analyses, and authored questions into a clean study workflow with
authentication, progress tracking, wrong-question review, and parent analytics.

Development should start locally on a Mac. The first implementation target is a
pure frontend prototype with mock or small fixture data. The database, backend
persistence, content import, and hosted deployment come later.

The first hosted proof of concept may run on Vercel and Supabase Free, but the
architecture must not depend on those vendors. The app should also be deployable on
a Linux workstation at home or on a small VPS.

---

## 1. Goals

The web app should let the student:

- sign in privately,
- choose a chapter,
- read the chapter essentials and concept pages,
- practice authored chapter questions first,
- practice mapped official USABO questions after the learning ramp,
- reveal hints and explanations,
- track progress by chapter, concept, and question,
- review wrong questions,
- re-practice weak concepts over time.

The parent should be able to:

- sign in privately,
- see student progress by chapter and concept,
- inspect wrong-answer patterns,
- identify what the student should review next,
- export attempt/progress data for deeper analysis.

Non-goals for the first proof of concept:

- public marketing site,
- public content pages,
- multi-school or classroom management,
- payment/billing,
- collaborative editing of wiki content in the browser,
- AI generation inside the web app.

---

## 2. Core Invariants

### Content and Progress Are Separate

Markdown files in the repository are the authoring source of truth for study
content. The database is the private serving/query store. Student progress is app
state and must never be written back into Markdown.

Content sync owns content tables. The app owns progress tables. A content sync must
not delete or rewrite student attempts.

### Access Is Private by Default

No Campbell content, official USABO content, authored questions, analyses, figures,
or progress data should be publicly accessible. Every study page and asset must be
behind authentication.

### Deployment Is Adapter-Based

The application core should depend on portable contracts:

- a web runtime that can run a Next.js app,
- a PostgreSQL database,
- an authentication provider,
- an asset store,
- environment variables,
- SQL migrations,
- one-command deploy/seed scripts.

Vercel and Supabase are one proof-of-concept deployment profile, not the architecture
itself.

### Sync Is Deterministic

The same Markdown input should produce the same normalized database records. Sync
must be idempotent, validated before write, and safe to run repeatedly.

### Frontend Can Run Without the Backend

The study interface should be developed against a narrow data-provider contract.
During the first phase, that contract is backed by mock data or small checked-in
fixtures. Later, the same interface is backed by API/database queries.

This keeps visual design, study workflow, and interaction quality from being blocked
by database setup or full content readiness.

---

## 3. Recommended Technical Shape

### Application

Use Next.js App Router with TypeScript for the first web app.

Reasons:

- deploys easily to Vercel,
- can also run as a normal Node server on Linux/VPS,
- supports server-rendered authenticated pages,
- works well with Markdown rendering, math rendering, and data dashboards,
- keeps the frontend and backend in one small codebase for the pilot.

The app should be organized so Supabase-specific code stays in adapters, not in the
study domain logic.

### Frontend Data Provider

The frontend should consume study data through a small provider interface, not by
calling Supabase or database queries directly from components.

Initial providers:

- `mockStudyDataProvider`: hand-authored mock data for fast UI iteration.
- `fixtureStudyDataProvider`: a tiny local batch generated from real Markdown, such
  as `ch05`, `ch15`, and a few official questions with analyses.

Later provider:

- `databaseStudyDataProvider`: reads the same shapes from local/Postgres-backed API
  routes or server functions.

The provider shape should reflect the future product model: chapters, concepts,
question lists, practice sessions, attempts, explanations, hints, and progress
summaries. Mock data should not invent UI-only concepts that cannot map to real
content later.

### Database

Use PostgreSQL as the database contract.

The design is database-platform agnostic in the sense that it should work on:

- Supabase Postgres for the proof of concept,
- local PostgreSQL in Docker on a home workstation,
- PostgreSQL on a VPS,
- another managed PostgreSQL provider later.

The design does not try to support every SQL database. PostgreSQL is the stable
contract because it is portable, strong enough for analytics, and directly available
through Supabase.

### Authentication

Use an authentication adapter.

Proof of concept:

- Supabase Auth,
- allowlist only the parent and student email addresses,
- app-level roles: `student`, `parent`, `admin`.

Self-hosted/VPS option:

- Auth.js or another standard email/password or magic-link provider,
- same app-level `profiles` and role tables,
- no content/progress schema changes.

The app should not scatter Supabase Auth calls throughout product logic. It should
normalize the authenticated user into an internal profile and role before loading
study data.

### Asset Storage

Use an asset storage adapter.

Proof of concept:

- Supabase Storage private bucket.

Self-hosted/VPS options:

- local filesystem volume served through authenticated app routes,
- S3-compatible storage such as MinIO,
- object storage from another provider.

The database stores asset metadata and stable storage keys. The app decides how to
turn a key into an authenticated URL for the active deployment profile.

---

## 4. Deployment Profiles

### Profile 0: Local Mac Development

Purpose: build and test the app locally before any hosted deployment.

Phase 0 frontend-only components:

- Next.js development server on the Mac,
- TypeScript,
- mock study data provider,
- small fixture data provider,
- no required database,
- local-only mocked login/session state.

Phase 1 local persistence:

- local PostgreSQL, preferably through Docker Compose,
- SQL migrations,
- seed script for a tiny content batch,
- local filesystem asset adapter,
- simple local auth adapter or mocked auth until Supabase/Auth.js integration is
  needed.

Expected fit:

- fastest product iteration,
- no cloud quota pressure,
- no private content uploaded before the workflow is proven,
- lets UI and learning workflow stabilize before backend work begins.

### Profile A: Proof of Concept - Vercel + Supabase Free

Purpose: fastest private pilot for two users.

Components:

- Vercel Hobby for the Next.js app,
- Supabase Free for Auth, Postgres, and private asset storage,
- GitHub/Vercel environment variables,
- SQL migrations,
- content sync command run locally or from a protected admin script.

Expected fit:

- enough for one student and one parent,
- simple public URL with authentication,
- no server maintenance.

Known constraints:

- Supabase Free quotas are finite,
- free projects may pause after inactivity,
- storage and database size need monitoring,
- vendor-specific conveniences must remain behind adapters.

### Profile B: Home Workstation

Purpose: run privately on a Linux workstation at home.

Components:

- Docker Compose,
- Next.js app container,
- PostgreSQL container,
- local asset volume or MinIO,
- Auth.js or another self-hostable auth adapter,
- optional reverse proxy such as Caddy or Nginx,
- optional Tailscale or VPN for private access.

Expected fit:

- no platform quota pressure,
- content remains fully under local control,
- more maintenance than Vercel/Supabase.

### Profile C: VPS

Purpose: portable low-cost hosted deployment.

Components:

- Docker Compose or systemd services,
- Next.js app,
- managed or local PostgreSQL,
- local/S3-compatible asset storage,
- reverse proxy with HTTPS,
- same sync/export commands.

Expected fit:

- more durable than a home workstation,
- still platform independent,
- requires server administration.

---

## 5. One-Command Operations

Each deployment profile should expose simple commands.

Local frontend-only:

```bash
pnpm dev
pnpm test
```

Local with database:

```bash
pnpm local:up
pnpm db:migrate
pnpm content:sync:fixture
pnpm dev
```

Proof of concept:

```bash
pnpm deploy:poc
pnpm db:migrate
pnpm content:sync
pnpm export:data
```

Self-hosted:

```bash
pnpm deploy:selfhost
pnpm db:migrate
pnpm content:sync
pnpm export:data
```

The implementation plan can decide exact command names, but the invariant is that
setup and updates should be scriptable and repeatable. Deployment must not require
clicking through a long manual checklist after initial secret configuration.

---

## 6. Development Sequence

Build Pillar 5 in phases.

### Phase 0: Local Frontend Prototype

Goal: make the study workflow feel right using mock or tiny fixture data.

Build:

- app shell and navigation,
- student chapter dashboard,
- chapter page,
- essentials/concept reader,
- authored-question practice flow,
- official-question practice flow,
- hint reveal interaction,
- answer submission interaction,
- explanation view,
- wrong-question review queue,
- simple parent progress view using mock data.

Use mock data first. Add a tiny real fixture batch only when it helps validate
rendering of real Markdown, math, images, and long explanations.

Exit criteria:

- the frontend can run locally with `pnpm dev`,
- the main student workflow is clickable end to end,
- UI handles realistic question length, explanations, images, and math,
- no database is required.

### Phase 1: Local Backend and Database

Goal: add local persistence without changing the user workflow.

Build:

- Docker Compose PostgreSQL,
- SQL migrations,
- app-owned progress tables,
- content-owned tables,
- local API/server functions,
- local auth/session adapter,
- fixture content seed,
- attempt/progress persistence.

Exit criteria:

- the same frontend workflow works against local Postgres,
- mock provider and database provider share the same domain shapes,
- attempts and wrong-question reviews persist locally.

### Phase 2: Robust Content Sync

Goal: import real Markdown content into the database safely.

Build:

- Markdown parser for the required content types,
- validators for frontmatter, sections, choices, links, images, and math,
- content hashing and import-run tracking,
- fixture sync for a small batch,
- full sync once authored questions are ready.

Exit criteria:

- small-batch sync is deterministic and idempotent,
- bad content fails with clear file/line errors,
- synced content renders through the same frontend workflow.

### Phase 3: Hosted Proof of Concept

Goal: deploy the proven workflow privately.

Build:

- Supabase Auth/Postgres/Storage adapter,
- Vercel deployment profile,
- allowlisted users,
- production environment variables,
- export/migration commands.

Exit criteria:

- parent and student can sign in from anywhere,
- private content remains private,
- local export can reconstruct progress data.

---

## 7. Content Sync Design

### Source of Truth

The repository Markdown remains the source of truth for content:

- `wiki/campbell-12e/` chapter wiki, concepts, essentials, misconceptions, figures,
- `wiki/usabo-open-exam/questions/` official questions and analyses,
- `wiki/campbell-12e/*/authored-questions/` authored questions,
- `wiki/usabo-open-exam/pillar4-chapter-demand.json`,
- derived chapter/question metadata from frontmatter.

### Sync Pipeline

The sync command should run this pipeline:

1. Parse Markdown, YAML frontmatter, headings, sections, choices, wikilinks, image
   links, tables, and math.
2. Validate required fields, stable IDs, answer keys, chapter/concept references,
   image paths, and supported math syntax.
3. Normalize into records for chapters, concepts, questions, choices, explanations,
   assets, and relationships.
4. Compute content hashes for files and assets.
5. Upsert changed records inside a transaction.
6. Mark missing files inactive rather than hard-deleting them.
7. Record the import run, source commit, counts, warnings, and failures.

The sync should fail before writing if a structural error would create broken study
content. Warnings are acceptable for non-blocking quality issues, but must be
recorded.

### Approved vs Synced

Recommendation: sync all structurally valid content, but expose only approved or
usable content in the student-facing app.

This keeps the database complete for admin review and analytics while preserving a
clean learning experience.

Examples:

- `status: accepted` authored questions are visible to the student.
- draft/rejected authored questions are hidden by default.
- official questions with full analyses are visible for guided practice.
- structurally valid but incomplete questions can be visible only to admin views.

---

## 8. Images, Figures, and Plots

Images must be treated as first-class private assets, not loose public files.

For each referenced image, store:

- source path,
- content hash,
- MIME type,
- width and height when available,
- storage key,
- private/public visibility flag,
- relationship to the content records that use it.

The pilot should sync only referenced/needed assets first. The repository currently
contains many image assets, and syncing everything immediately may consume free-tier
storage without improving the first study experience.

Rendering rule:

- Markdown keeps relative image references.
- Sync resolves each image reference to an asset record.
- The app renders the image through an authenticated URL generated by the active
  asset adapter.

---

## 9. Math and Scientific Notation

Math should remain as Markdown/LaTeX source and render in the app.

Supported source forms:

- inline LaTeX: `\( ... \)`,
- inline dollar math: `$...$`,
- block LaTeX: `\[ ... \]`,
- simple HTML-style subscripts/superscripts already present in Markdown,
- tables containing math.

The web app should render math with a client/server Markdown pipeline using a math
renderer such as KaTeX. The sync validator should detect unsupported or malformed
math and fail or warn with file/line context.

Do not convert formulas to images unless a specific expression cannot render
correctly.

---

## 10. Initial Data Model

Content-owned tables:

- `content_import_runs`
- `content_sources`
- `chapters`
- `concepts`
- `concept_sections`
- `official_questions`
- `authored_questions`
- `question_choices`
- `question_sections`
- `question_concept_links`
- `question_bridge_links`
- `content_assets`
- `content_asset_links`

App-owned tables:

- `profiles`
- `student_parent_links`
- `practice_sessions`
- `question_attempts`
- `wrong_question_reviews`
- `concept_progress`
- `study_assignments`

The exact table shape belongs in the implementation plan. The design invariant is
that content records are versioned/sync-owned and progress records are
append-friendly/app-owned.

---

## 11. Product Workflow

### Student Workflow

1. Sign in.
2. Land on chapter dashboard.
3. Pick a chapter.
4. Read essentials and selected concept pages.
5. Practice authored questions as the learning ramp.
6. Practice mapped official USABO questions.
7. Reveal hints one at a time.
8. Submit an answer.
9. Read the explanation and option-by-option analysis.
10. Mark confidence or confusion.
11. Re-practice wrong questions from a review queue.

### Parent Workflow

1. Sign in.
2. View student dashboard.
3. See progress by chapter, concept, question type, and recent activity.
4. Inspect wrong-answer clusters.
5. Identify recommended review chapters/concepts.
6. Export attempts and progress for deeper analysis.

---

## 12. Privacy and Authorization

The app starts with two users: one student and one parent.

### Auth Strategy

Use passwordless email magic-link auth for the hosted proof of concept.

Reasons:

- no password storage or password reset flow to design,
- works well for two private users,
- scales to a small number of students/parents later,
- supported by Supabase Auth,
- can be replaced by Auth.js email magic links in a self-hosted deployment.

Local frontend-only development should use a mocked session switcher, not real auth.
The developer can choose "student", "parent", or "admin" from local mock state so the
UI can be built before backend auth exists.

Local backend development can keep using the mocked adapter until real auth is
needed. The important boundary is that product code asks the auth adapter for a
normalized internal user, not for Supabase-specific objects.

### Allowed Users

The first hosted deployment should use an allowlist.

Allowed-user records should include:

- email,
- intended role,
- display name,
- optional invited-by/admin note,
- active/inactive status.

Only allowlisted email addresses can complete sign-in. This prevents accidental
public signup even though the deployment URL is public.

### Roles

Use simple app-level roles:

- `student` - can study content and see only their own progress.
- `parent` - can see linked student progress and analytics.
- `admin` - can manage allowed users, preview hidden content, view sync status, and
  export data.

For the initial family deployment, the parent account can also have `admin`
capabilities. Do not create a separate complex permission system yet.

### Student-Parent Links

Progress visibility should be controlled by an explicit link table, not by assuming
there is only one student forever.

Example model:

```text
profiles
  id
  auth_subject
  email
  display_name
  role

student_parent_links
  student_profile_id
  parent_profile_id
  relationship
  active
```

This is still simple for one student and one parent, but it lets the app later add a
second student, another parent, or a tutor without changing the progress tables.

### Authorization Boundary

Every server-side read/write should answer:

1. Who is the authenticated profile?
2. What role does the profile have?
3. Which student scope is being requested?
4. Is the profile allowed to access that student scope?

Do not rely only on frontend hiding. Server routes and database policies must enforce
the same rule.

Rules:

- All study content requires authentication.
- The student can only see her own progress.
- The parent can see linked student progress.
- Admin-only operations include content sync status, hidden/draft content previews,
  and exports.
- Database row-level security is useful in Supabase, but app-level authorization
  must also be explicit so self-hosted deployments remain safe.

---

## 13. Export and Migration

Export is a first-class feature, not a later rescue plan.

Required exports:

- SQL schema migrations,
- content export as JSON or JSONL,
- progress export as JSON or CSV,
- asset manifest with source paths and storage keys,
- optional full database dump for Postgres deployments.

Migration rule:

The app must be able to reconstruct a deployment from:

1. Git repository content,
2. SQL migrations,
3. exported progress data,
4. exported asset manifest or asset files,
5. environment variables for the target deployment profile.

This keeps the project movable from Supabase to a home workstation or VPS.

---

## 14. Open Design Questions

These should be resolved before writing the implementation plan:

1. Should the frontend fixture batch use hand-authored mock data only at first, or
   include a tiny real-content fixture from `ch05`/`ch15` immediately?
2. Should the first student-facing release expose only `ch05` and `ch15`, since
   those currently have accepted authored questions, or expose all analyzed official
   questions by chapter?
3. Should self-hosting use Auth.js as the default non-Supabase auth adapter?
4. Should local/VPS asset storage default to filesystem or MinIO?
5. Should the sync command upload image assets during every sync, or use a separate
   `content:sync-assets` step?
6. Should the first proof of concept include parent analytics dashboards, or only
   data capture plus a simple parent progress view?

---

## 15. Current Locked Decisions

- Start with local Mac development.
- Implement the pure frontend first, using mock data or a tiny fixture batch.
- Add backend/database after the frontend study workflow is clear.
- Import full content only after authorized/authored questions are ready.
- Use Supabase Free for both authentication and database in the proof of concept.
- Document export/migration from the beginning.
- Keep Markdown as the authoring source.
- Convert Markdown to normalized database records through a robust sync command.
- Pay explicit attention to images and math equations.
- Keep deployment and database architecture platform agnostic.
- Treat Vercel/Supabase as one proof-of-concept profile, not the only deployment
  model.
