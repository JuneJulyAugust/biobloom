# BioBloom Web App

Local prototype for Pillar 5. The default local PostgreSQL import loads all
chapter 5 questions plus a six-question chapter 15 slice so long-chapter
navigation and short wrong-question review are both easy to test. A separate
full profile loads all discovered chapter content for full application testing.

## Start Locally

From this directory:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

The dev server binds to `0.0.0.0`, so it is also reachable from another device
on the same network at `http://<your-mac-ip>:3000`. If port `3000` is busy,
Next.js will print the port it chose.

To run against the lightweight local PostgreSQL database after import:

```bash
npm run dev:db:light
```

To run against the full local PostgreSQL database after import:

```bash
npm run dev:db:full
```

## Useful Commands

```bash
npm test -- --run
npm run test:coverage
npm run e2e
npm run lint
npm run build
npm run dev:db
npm run dev:db:light
npm run dev:db:full
npm run sync:mock-data
BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_SITE_PASSWORD=local-test DATABASE_URL=postgres://localhost/biobloom_dev npm run deploy:check
```

### Database Import Profiles

The default and light commands intentionally use the same local database. This
keeps the common local flow simple: bootstrap `biobloom_dev`, then run either
`dev:db` or `dev:db:light`. The full profile uses a separate database so full
testing never disturbs the fast local testing set.

| Profile | Command | Database | Content |
|---------|---------|----------|---------|
| Default (E2E) | `DATABASE_URL=... db:bootstrap` | `biobloom_dev` | All ch05 + 6 ch15 questions |
| Light | `npm run db:bootstrap:light` | `biobloom_dev` | All ch05 + 6 ch15 questions |
| Full | `npm run db:bootstrap:full` | `biobloom_dev_full` | All 56 chapters, ~2,050 questions |

A bootstrap runs migrations then imports content. It is safe to rerun — content
import is idempotent and does not touch student attempts.

### Clearing and Re-importing

`db:clear` truncates all study data and content tables. It preserves migration
tracking because schema history is database control metadata, not student
content. After clearing, re-bootstrap to import content again:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:clear
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:bootstrap
```

Or for a specific profile:

```bash
npm run db:bootstrap:light   # clear + re-import not needed unless schema changed
npm run db:bootstrap:full    # same for full profile
```

If you only want to reset attempts without touching content:

```bash
# Via admin panel (dev only, BIOBLOOM_ENABLE_ADMIN_RESET=true)
# Or via psql:
psql postgres://localhost/biobloom_dev -c "truncate table question_attempts restart identity cascade"
```

### Re-importing After Schema Changes

When migrations change (new columns, new tables), apply migrations, then
re-import content if needed:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:migrate
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:import
```

For a fully fresh local schema, drop and recreate the local database, then run
`db:bootstrap`. Do not clear `schema_migrations` inside an existing schema.

## Local PostgreSQL

Install PostgreSQL on macOS with Homebrew:

```bash
brew install postgresql@16
brew services start postgresql@16
```

Create the two local databases:

```bash
createdb biobloom_dev
createdb biobloom_dev_full
```

Bootstrap each (migrations + content import):

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:bootstrap
npm run db:bootstrap:full
```

The `dev:db` and `dev:db:light` scripts choose `biobloom_dev` by default. The
`dev:db:full` script chooses `biobloom_dev_full`. All three enable
`BIOBLOOM_ENABLE_ADMIN_RESET=true` for local development only.

To override chapters or per-chapter limits:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev BIOBLOOM_IMPORT_QUESTION_LIMIT_BY_CHAPTER=ch15:6 npm run db:import
```

Verify a deployment-style PostgreSQL database before pointing a hosted app at it:

```bash
BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_SITE_PASSWORD=local-test DATABASE_URL=postgres://localhost/biobloom_dev npm run deploy:check
```

Check imported question counts:

```bash
psql postgres://localhost/biobloom_dev -c "select chapter_id, count(*) from questions group by chapter_id order by chapter_id;"
```

## Coverage And Continuous Integration

Run local unit coverage:

```bash
npm run test:coverage
```

Coverage reports are written to `coverage/` with text, HTML, LCOV, and JSON
summary outputs. GitHub Actions runs lint, coverage, production build, and
PostgreSQL-backed Playwright tests on web app changes. A separate GitHub CodeQL
workflow scans `web/` with the `security-and-quality` query suite. The root
repository README shows badges for web CI, the coverage gate, and CodeQL quality
scanning.

## Local Mock Users

The local prototype uses a small sign-in form backed by seeded mock users. It is
not production authentication, but it keeps the role boundary visible while local
backend work continues.

- Student: Cindy, `cindy.cute.xu@gmail.com`
- Parent: Fang, `xufango@gmail.com`
- Admin: Admin, `xufango@gmail.com`

Alias matching is case-insensitive. `Fang`, `fang`, `fAng`, `cindy`, and the
emails above resolve to local users. The temporary alias list also accepts
`xufango@gmai.com` for Fang.

Because Fang and Admin intentionally share `xufango@gmail.com`, that email opens
a workspace chooser. Use `fang` to go straight to the parent dashboard and
`admin` to go straight to the admin workspace.

## Private Site Gate

The local family login is a role selector for the pilot. Hosted deployments also
need a site-level password because Vercel Hobby production URLs are public.

Set `BIOBLOOM_SITE_PASSWORD` to enable the private site gate. When the app is
deployed on Vercel with `BIOBLOOM_DATA_SOURCE=postgres`, the app fails closed if
that password is missing.

For a non-Vercel host that is reachable outside your private network, also set:

```bash
BIOBLOOM_REQUIRE_SITE_PASSWORD=true
```

## Current Study Flow

- Sign in as Cindy, Fang, or Admin.
- Signing in or signing out resets the browser URL to `/` so stale chapter and question query params do not linger across sessions.
- Select a chapter from the top chapter control.
- Move through questions with Previous/Next, 10-question range chips, and the number grid.
- Answer in the main question workspace.
- Reveal hints, submit, and read the allowed Markdown-derived guidance.
- Submitted answers are persisted in local PostgreSQL when running `npm run dev:db`.
- Reopening a submitted question shows the latest submitted answer state.
- Use Chapter summary to inspect question status, result, and try count.
- Each question allows two initial tries. Wrong answers show guided help without revealing the answer.
- Wrong-question review unlocks only after every question in the chapter has been submitted.
- Wrong questions then get two more review tries.
- Full analysis appears after a correct answer, or after four wrong tries total.
- Sign out and sign in as Fang to view parent progress.
- Sign out and sign in as Admin to clear local content and study tables for a clean test cycle.

## Student End-to-End Tests

Run the student role browser tests against local PostgreSQL:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run e2e
```

The test suite migrates the database, clears and re-imports the default local
testing set for each case, starts the built Next.js app on port `3100`, and
drives the app as Cindy, Fang, and Admin. Use cases are documented in:

- `../docs/superpowers/specs/2026-05-28-student-role-use-cases.md`
- `../docs/superpowers/specs/2026-05-28-parent-admin-use-cases.md`

## Current Fixture Content

The prototype includes real-content fixtures generated from the repository
Markdown. The local mock app still uses a small chapter 5 slice for fast
component tests. The local PostgreSQL import uses a larger test set.

- Default PostgreSQL import: all chapter 5 questions and chapter 15 questions `ch15-AQ001` through `ch15-AQ006`.
- Light profile database: same as the default PostgreSQL import, stored in `biobloom_dev`.
- Full profile database: all 56 Campbell chapters, 976 authored questions, and 1,074 practice-ready primary-chapter USABO questions, for 2,050 imported questions total.
- Default mock slice: Chapter 5 authored questions `ch05-AQ001` through `ch05-AQ006`.
- Full generated fixture set: Chapter 5 and Chapter 15 authored plus primary-chapter USABO questions.

Run `npm run sync:mock-data` after changing source Markdown. The script regenerates
`src/lib/study/generated-question-fixtures.ts` from authored-question Markdown and
USABO question Markdown. The app renders Markdown tables, figures, and math-ready
notation through the shared Markdown renderer.

The full profile excludes official questions whose answer keys are marked
`disregarded`, `missing`, or `or_answer`. The current grading model supports one
accepted answer set per question; those official records need a separate answer
model before they can become student-facing practice questions.

## Design Notes

- High-level design: `../docs/superpowers/specs/2026-05-28-pillar5-web-app-design.md`
- Phase 0 plan: `../docs/superpowers/plans/2026-05-28-pillar5-phase0-local-frontend.md`
- Local PostgreSQL plan: `../docs/superpowers/plans/2026-05-28-pillar5-local-postgres-import.md`
- Phase 3 deployment design: `../docs/superpowers/specs/2026-05-29-pillar5-phase3-deployment-design.md`
- Phase 3 deployment plan: `../docs/superpowers/plans/2026-05-29-pillar5-phase3-vercel-supabase-deployment.md`
- Deployment runbook: `DEPLOYMENT.md`
- Deployment environment variable example: `env.deployment.example`
- Full import profiles design: `../docs/superpowers/specs/2026-05-29-full-question-import-profiles-design.md`
- Full import profiles plan: `../docs/superpowers/plans/2026-05-29-full-question-import-profiles.md`

## Local Dev Notes

- `127.0.0.1` is allowed as a Next.js dev origin so local hydration and login work when the browser uses `http://127.0.0.1:3000`, not only `http://localhost:3000`.
