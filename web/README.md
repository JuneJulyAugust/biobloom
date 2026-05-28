# BioBloom Web App

Local prototype for Pillar 5. The app can run from fixture data, and the next
local development path imports ch05/ch15 Markdown question files into PostgreSQL.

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

If port `3000` is busy, Next.js will print the port it chose.

To run against local PostgreSQL after import:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run dev:db
```

## Useful Commands

```bash
npm test -- --run
npm run e2e
npm run lint
npm run build
npm run dev:db
npm run sync:mock-data
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:migrate
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:import
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:clear
```

## Local PostgreSQL

Install PostgreSQL on macOS with Homebrew:

```bash
brew install postgresql@16
brew services start postgresql@16
createdb biobloom_dev
```

Apply the schema and import Markdown content:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:migrate
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:import
```

Clear imported content and study attempts when testing from scratch:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:clear
```

Check imported question counts:

```bash
psql postgres://localhost/biobloom_dev -c "select chapter_id, count(*) from questions group by chapter_id order by chapter_id;"
```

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

## Current Study Flow

- Sign in as Cindy, Fang, or Admin.
- Select a chapter from the top chapter control.
- Move through questions with Previous/Next, the number strip, or Jump to question.
- Answer in the main question workspace.
- Reveal hints, submit, and read the real Markdown-derived analysis.
- Submitted answers are persisted in local PostgreSQL when running `npm run dev:db`.
- Reopening a submitted question shows the latest submitted answer and analysis.
- Use Practice again to create another attempt without deleting history.
- Sign out and sign in as Fang to view parent progress.
- Sign out and sign in as Admin to clear local content and study tables for a clean test cycle.

## Student End-to-End Tests

Run the student role browser tests against local PostgreSQL:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run e2e
```

The test suite migrates the database, clears and re-imports ch05/ch15 content for
each case, starts the built Next.js app on port `3100`, and drives the app as
Cindy, Fang, and Admin. Use cases are documented in:

- `../docs/superpowers/specs/2026-05-28-student-role-use-cases.md`
- `../docs/superpowers/specs/2026-05-28-parent-admin-use-cases.md`

## Current Fixture Content

The prototype includes real-content fixtures generated from the repository
Markdown:

- Chapter 5: 30 accepted authored questions and 37 primary-chapter USABO questions.
- Chapter 15: 30 accepted authored questions and 39 primary-chapter USABO questions.

Run `npm run sync:mock-data` after changing source Markdown. The script regenerates
`src/lib/study/generated-question-fixtures.ts` from authored-question Markdown and
USABO question Markdown. The app renders Markdown tables, figures, and math-ready
notation through the shared Markdown renderer.

## Design Notes

- High-level design: `../docs/superpowers/specs/2026-05-28-pillar5-web-app-design.md`
- Phase 0 plan: `../docs/superpowers/plans/2026-05-28-pillar5-phase0-local-frontend.md`
- Local PostgreSQL plan: `../docs/superpowers/plans/2026-05-28-pillar5-local-postgres-import.md`

Add authentication, progress persistence, and deployment instructions here as
those pieces are implemented.
