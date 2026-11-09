# BioBloom Web App

BioBloom is a private Campbell Biology question-practice and study-guide app.
This directory contains the Next.js web app, local PostgreSQL import scripts,
tests, and deployment checks.

Run all commands below from `web/` unless a command says otherwise:

```bash
cd web
```

## Current Status

- Student dashboard is the main entry point.
- Each chapter shows two separate actions: `Practice` and `Study guide`.
- Practice stays focused on timed question work.
- Study guides live outside the practice flow and can be opened from the
  dashboard or from analysis `Read more` links.
- Chapter study guides import and render `essentials.md`, concept Markdown files
  under `concepts/`, and `misconceptions.md`.
- Figure Markdown files are not imported into the study guide.
- Question analysis `Read more` links can open the matching concept document in a
  new browser tab without losing the current question.
- The local PostgreSQL importer supports `light` and `full` profiles.
- `light` imports all Chapter 5 questions plus six Chapter 15 questions.
- `full` imports all currently supported Campbell chapters and practice-ready
  questions.
- Last local verification for this branch: `npm run test:coverage` passed with
  100% statements, branches, functions, and lines.

## Profiles At A Glance

| Profile | Local database | Bootstrap command | Dev server command | Content |
| --- | --- | --- | --- | --- |
| Mock | none | none | `npm run dev` | generated in-repo mock data |
| Light DB | `biobloom_dev` | `npm run db:bootstrap:light` | `npm run dev:db:light` | all ch05 + ch15 AQ001-AQ006 |
| Full DB | `biobloom_dev_full` | `npm run db:bootstrap:full` | `npm run dev:db:full` | all supported imported content |

Use the light profile for everyday local work. Use the full profile before
testing chapter coverage, long navigation, or hosted full-content imports.

## Prerequisites

Install dependencies once:

```bash
npm install
```

For PostgreSQL-backed workflows on macOS:

```bash
brew install postgresql@16
brew services start postgresql@16
```

Create local databases once:

```bash
createdb biobloom_dev
createdb biobloom_dev_full
```

If a database already exists, `createdb` may report that it already exists. That
is fine.

## Run Without Database

This is the fastest UI smoke test. It uses mock/generated in-repo data and does
not persist attempts to PostgreSQL.

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

The dev server binds to `0.0.0.0`, so another device on the same network can use:

```text
http://<your-mac-ip>:3000
```

## Light Local Workflow With Database

Use this for the normal local development loop.

1. Bootstrap the light database:

```bash
npm run db:bootstrap:light
```

2. Start the light PostgreSQL-backed dev server:

```bash
npm run dev:db:light
```

3. Open:

```text
http://localhost:3000
```

This uses:

```text
DATABASE_URL=postgres://localhost/biobloom_dev
BIOBLOOM_DATA_SOURCE=postgres
BIOBLOOM_ENABLE_ADMIN_RESET=true
BIOBLOOM_IMPORT_PROFILE=light
```

The light profile imports all Chapter 5 questions and Chapter 15 authored
questions `ch15-AQ001` through `ch15-AQ006`.

`npm run dev:db` is an alias-style local command that also uses
`biobloom_dev`. Prefer `npm run dev:db:light` when you want the README and the
command name to match exactly.

## Full Local Workflow With Database

Use this when you need the full imported content set.

1. Bootstrap the full database:

```bash
npm run db:bootstrap:full
```

2. Start the full PostgreSQL-backed dev server:

```bash
npm run dev:db:full
```

3. Open:

```text
http://localhost:3000
```

This uses:

```text
DATABASE_URL=postgres://localhost/biobloom_dev_full
BIOBLOOM_DATA_SOURCE=postgres
BIOBLOOM_ENABLE_ADMIN_RESET=true
BIOBLOOM_IMPORT_PROFILE=full
```

The full profile imports all currently supported chapters, authored questions,
practice-ready primary-chapter USABO questions, and chapter study-guide
documents.

## Reset Or Reimport Local Data

The import scripts are safe to rerun. They update imported content and preserve
student attempts unless you explicitly clear data.

Re-run migrations and reimport light content:

```bash
npm run db:bootstrap:light
```

Re-run migrations and reimport full content:

```bash
npm run db:bootstrap:full
```

Clear all study/content tables in the light database, then reimport:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:clear
npm run db:bootstrap:light
```

Clear all study/content tables in the full database, then reimport:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev_full npm run db:clear
npm run db:bootstrap:full
```

Reset only attempts in the light database:

```bash
psql postgres://localhost/biobloom_dev -c "truncate table question_attempts restart identity cascade"
```

Check imported question counts:

```bash
psql postgres://localhost/biobloom_dev -c "select chapter_id, count(*) from questions group by chapter_id order by chapter_id;"
```

## Import Overrides

Most work should use `db:bootstrap:light` or `db:bootstrap:full`. Use overrides
only for a one-off dataset.

Import one chapter:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev BIOBLOOM_IMPORT_CHAPTER_IDS=ch05 npm run db:bootstrap
```

Import all chapters:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev_full BIOBLOOM_IMPORT_CHAPTER_IDS=all BIOBLOOM_IMPORT_QUESTION_LIMIT_PER_CHAPTER=all npm run db:bootstrap
```

Import a controlled chapter slice:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev BIOBLOOM_IMPORT_QUESTION_LIMIT_BY_CHAPTER=ch15:6 npm run db:import
```

`BIOBLOOM_IMPORT_PROFILE` may be `light` or `full`. The explicit npm scripts set
that for you.

## Supabase Hosted Database URLs

For Supabase, use the transaction pooler connection string and append
`sslmode=require&uselibpqcompat=true`. The compatibility flag keeps
`node-postgres` from treating `sslmode=require` as stricter certificate
verification, which can fail against the Supabase pooler certificate chain.

Save URLs in a password manager, not in source files:

```bash
DEV_DATABASE_URL='postgresql://postgres.<project-ref>:<password>@<pooler-host>:6543/postgres?sslmode=require&uselibpqcompat=true'
PROD_DATABASE_URL='postgresql://postgres.<project-ref>:<password>@<pooler-host>:6543/postgres?sslmode=require&uselibpqcompat=true'
```

All hosted bootstrap commands still run from `web/`:

```bash
cd web
```

## Deploy Dev Light Version

Use a light hosted deployment for private pilot testing, fast preview
validation, or resettable dev data.

1. Create or choose a hosted PostgreSQL database.
2. Set `DEV_DATABASE_URL` to the Supabase pooler URL above.
3. Run migrations and import the default light profile:

```bash
DATABASE_URL="$DEV_DATABASE_URL" npm run db:bootstrap
```

Expected import output includes Chapter 5 and a Chapter 15 sample:

```text
Import profile: light
chapter_id  count
ch05        67
ch15        6
```

4. Verify the hosted database before pointing the app at it:

```bash
DATABASE_URL="$DEV_DATABASE_URL" \
  BIOBLOOM_DATA_SOURCE=postgres \
  BIOBLOOM_SITE_PASSWORD='SITE_PASSWORD_HERE' \
  npm run deploy:check
```

5. Configure the hosting environment:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<DEV_DATABASE_URL>
BIOBLOOM_SITE_PASSWORD=SITE_PASSWORD_HERE
```

6. For dev/staging, add:

```text
BIOBLOOM_ENABLE_ADMIN_RESET=true
```

7. Build command:

```bash
npm run build
```

8. Start command for a self-hosted Node server:

```bash
npm run start
```

On Vercel, set the project root directory to `web`, install command to
`npm install`, and build command to `npm run build`. Leave
`BIOBLOOM_ENABLE_ADMIN_RESET` unset for production.

## Deploy Production Full Version

Use a full hosted deployment when the database should contain all supported
chapters and imported study guides.

1. Create or choose a hosted PostgreSQL database separate from any light/pilot
   database.
2. Set `PROD_DATABASE_URL` to the Supabase pooler URL above.
3. Run migrations and import the full profile:

```bash
DATABASE_URL="$PROD_DATABASE_URL" \
  BIOBLOOM_IMPORT_PROFILE=full \
  npm run db:bootstrap
```

4. Verify the hosted full database:

```bash
DATABASE_URL="$PROD_DATABASE_URL" \
  BIOBLOOM_DATA_SOURCE=postgres \
  BIOBLOOM_SITE_PASSWORD='SITE_PASSWORD_HERE' \
  npm run deploy:check
```

5. Configure the hosting environment:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<PROD_DATABASE_URL>
BIOBLOOM_SITE_PASSWORD=SITE_PASSWORD_HERE
```

6. For a dev/staging deployment only, optionally add:

```text
BIOBLOOM_ENABLE_ADMIN_RESET=true
```

Do not set `BIOBLOOM_ENABLE_ADMIN_RESET` in production.

7. Build and deploy with the same Next.js settings as the light version:

```bash
npm run build
```

Full imports are larger. Run the full import against a dev/staging database
first, smoke test it, and then repeat the import for production.

## Hosted Environment Variables

Required for any PostgreSQL-backed hosted app:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<postgres connection string>
BIOBLOOM_SITE_PASSWORD=<private site password>
```

Dev/staging only:

```text
BIOBLOOM_ENABLE_ADMIN_RESET=true
```

Non-Vercel public hosts only:

```text
BIOBLOOM_REQUIRE_SITE_PASSWORD=true
```

Vercel/PostgreSQL deployments require `BIOBLOOM_SITE_PASSWORD` automatically.
The app fails closed if that password is missing.

## Source Content Maintenance

Run this after changing source Markdown questions or official-question Markdown:

```bash
npm run sync:mock-data
```

This regenerates `src/lib/study/generated-question-fixtures.ts` for the mock
data path. PostgreSQL-backed apps use the database import commands instead:

```bash
npm run db:bootstrap:light
npm run db:bootstrap:full
```

## Verification Commands

Run unit tests:

```bash
npm test -- --run
```

Run coverage:

```bash
npm run test:coverage
```

Run lint:

```bash
npm run lint
```

Run production build:

```bash
BIOBLOOM_SITE_PASSWORD=local-test npm run build
```

Run PostgreSQL-backed browser tests:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run e2e
```

After building, run the production chapter-reset regression against a local test database with the private-site password gate enabled and bulk resets disabled:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev BIOBLOOM_ENABLE_ADMIN_RESET=false BIOBLOOM_SITE_PASSWORD=local-test PLAYWRIGHT_PORT=3101 npx playwright test e2e/production-admin-role.spec.mjs
```

Run deployment check against a local or hosted PostgreSQL database:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_SITE_PASSWORD=local-test npm run deploy:check
```

The coverage report is written to `coverage/`.

## Local Users

The local pilot uses a simple role selector, not production authentication.

| Role | Name | Login aliases |
| --- | --- | --- |
| Student | Cindy | `cindy`, `cindy.cute.xu@gmail.com` |
| Parent | Fang | `fang`, `xufango@gmail.com` |
| Admin | Admin | `admin`, `xufango@gmail.com` |

Alias matching is case-insensitive. Because Fang and Admin share
`xufango@gmail.com`, that email opens a workspace chooser. Use `fang` or `admin`
to go directly to one workspace.

## Study Flow Smoke Test

In the Admin workspace, select a chapter under **Clear chapter answers**, then confirm the chapter name. This permanently deletes all students' submitted answers and retry history for that chapter while preserving imported content and answers in other chapters. Chapter clearing requires PostgreSQL and works in production without `BIOBLOOM_ENABLE_ADMIN_RESET`. The existing private-site password gate protects the deployed app and API; the workspace selector does not provide separate server-side role authentication. The flag enables bulk resets of all study attempts or imported content and should remain unset in production.

1. Open the app.
2. Pass the site password gate if the deployment has one.
3. Sign in as `cindy`.
4. Confirm the dashboard shows chapters.
5. Use `Study guide` on a chapter row and confirm essentials, concepts, and
   misconceptions render.
6. Return to all chapters.
7. Use `Practice` on a chapter row.
8. Answer a question incorrectly and confirm guided help appears without the
   final answer.
9. Answer correctly and confirm full analysis appears.
10. Use an analysis `Read more` link and confirm it opens the study-guide concept
    without losing the original question tab.
11. Sign out and sign in as `fang` to inspect parent progress.
12. Sign out and sign in as `admin` to inspect chapter clearing. Use bulk reset controls only in a dev environment.

## Troubleshooting

### `DATABASE_URL is required`

You ran a database script without a database URL. Use one of the profile scripts
or set `DATABASE_URL` explicitly:

```bash
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:bootstrap
```

### Hosted App Shows Mock Data

Set:

```text
BIOBLOOM_DATA_SOURCE=postgres
```

Then redeploy.

### Hosted App Shows A Password Configuration Error

Set:

```text
BIOBLOOM_SITE_PASSWORD=<private password>
```

Then redeploy. Vercel/PostgreSQL deployments intentionally fail closed without
this password.

### Bulk Reset Controls Are Missing

Chapter answer clearing is available with PostgreSQL in production. Bulk reset controls stay hidden and their API requests are rejected unless explicitly enabled. For dev/staging bulk resets only, set:

```text
BIOBLOOM_ENABLE_ADMIN_RESET=true
```

Then redeploy.

### Full Import Feels Slow

That is expected compared with the light profile. Use `db:bootstrap:light` for
daily work and reserve `db:bootstrap:full` for full-content checks.

### Port 3000 Is Busy

Next.js prints the alternate port it selected. Open that URL instead.

## Related Documents

- Deployment runbook: `DEPLOYMENT.md`
- Deployment environment example: `env.deployment.example`
- Pillar 5 design: `../docs/superpowers/specs/2026-05-28-pillar5-web-app-design.md`
- Current phase plan: `../docs/superpowers/plans/2026-05-30-pillar-5-study-content.md`
