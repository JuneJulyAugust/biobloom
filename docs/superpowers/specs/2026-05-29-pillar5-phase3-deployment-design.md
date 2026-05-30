# Pillar 5 Phase 3 Deployment Design

Status: Ready for local implementation and pilot deployment.

Phase 3 makes the BioBloom web app deployable as two private hosted apps:

- Production: the stable site Cindy uses.
- Dev: Fang's testing site for validating changes before Cindy sees them.

The first hosted profile is Vercel Hobby plus Supabase Free. This is a deployment
profile, not a hard architectural dependency. The app remains a Next.js app backed
by PostgreSQL and environment variables, so the same code can later run on a Linux
workstation, VPS, or another managed PostgreSQL provider.

Official platform facts checked on May 29, 2026:

- Vercel Git deployments support production deployments from a production branch
  and preview deployments from other branches:
  https://vercel.com/docs/git
- Vercel monorepos require selecting the deployed root directory:
  https://vercel.com/docs/monorepos
- Vercel Hobby includes base personal project features, Git integration, automatic
  HTTPS, and preview deployments:
  https://vercel.com/docs/plans
- Vercel Hobby deployment protection does not protect the production domain; the
  production domain remains publicly accessible unless using paid protection:
  https://vercel.com/docs/deployment-protection
- Supabase Free grants two free projects, enough for one production project and one
  dev project:
  https://supabase.com/docs/guides/platform/billing-on-supabase
- Supabase recommends transaction pooler mode for temporary/serverless traffic:
  https://supabase.com/docs/guides/database/connecting-to-postgres

## Core Invariants

### Production Is Private Even on a Public URL

Vercel Hobby can host the production URL, but it does not privately protect that
production URL. Therefore BioBloom must protect the app itself.

Phase 3 uses an app-level site password gate:

- If `BIOBLOOM_SITE_PASSWORD` is set, all study pages, API routes, and content
  assets require the gate cookie.
- If the app is running on Vercel with `BIOBLOOM_DATA_SOURCE=postgres` and the site
  password is missing, the app fails closed with a configuration error.
- Local development remains simple: without Vercel and without
  `BIOBLOOM_REQUIRE_SITE_PASSWORD=true`, the gate is disabled.

This is not the final family authentication system. It is the minimum private
pilot boundary needed before Supabase Auth or another real auth adapter is added.
The existing Cindy/Fang/Admin local login remains the role selector behind the site
gate.

### Dev and Production Never Share a Database

The dev site and production site must use separate Supabase projects and separate
database connection strings.

Production can preserve Cindy's attempts while Fang imports and tests changes in
dev. Dev may enable destructive admin reset. Production must not.

### Database Is Bootstrapped Outside Vercel

Vercel builds should not mutate the database. Migrations and content import run
from Fang's Mac using explicit `DATABASE_URL` values.

The hosted app only reads and writes runtime study data through the application.
This avoids accidental schema/content mutation during preview builds.

### Content Import Is Idempotent

The Markdown import can be run repeatedly. It upserts chapter/question content and
replaces child rows for imported question content. Student attempts are stored in
separate tables and are not rewritten by content import.

### Admin Reset Is Dev-Only

The `/api/admin/reset` endpoint clears content and study tables. Phase 3 gates it
behind `BIOBLOOM_ENABLE_ADMIN_RESET=true`.

Recommended environment behavior:

- Production Vercel project: do not set `BIOBLOOM_ENABLE_ADMIN_RESET`.
- Dev Vercel project: set `BIOBLOOM_ENABLE_ADMIN_RESET=true`.
- Local end-to-end tests: set `BIOBLOOM_ENABLE_ADMIN_RESET=true` in the test server.

## Deployment Topology

```text
GitHub repository
      |
      | main branch
      v
Vercel project: biobloom-study-prod
      |
      v
Supabase project: biobloom-prod

GitHub repository
      |
      | dev branch
      v
Vercel project: biobloom-study-dev
      |
      v
Supabase project: biobloom-dev
```

Both Vercel projects import the same GitHub repository and set root directory
`web`. They differ only in branch tracking and environment variables.

## Branch Workflow

1. Feature work happens in pull requests.
2. Fang validates locally.
3. Merge into `dev`.
4. Vercel dev deploys automatically from `dev`.
5. Fang tests the dev URL against the dev database.
6. Merge `dev` into `main`.
7. Vercel production deploys automatically from `main`.

For the first deployment, the current feature branch can be used to create the
initial dev deployment, then a long-lived `dev` branch can be created after the
Phase 3 pull request is merged.

## Environment Variables

Required for both hosted Vercel projects:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<that environment's Supabase pooler connection string>
BIOBLOOM_SITE_PASSWORD=<private shared password for Fang and Cindy>
```

For Vercel, apply `BIOBLOOM_SITE_PASSWORD` to both Production and Preview
environments. Preview deployments can still render checked-in mock content, so the
site gate should protect previews even when Preview does not use PostgreSQL.

Required only in dev:

```text
BIOBLOOM_ENABLE_ADMIN_RESET=true
```

Optional for non-Vercel hosts:

```text
BIOBLOOM_REQUIRE_SITE_PASSWORD=true
```

Use this on a Linux workstation or VPS when the app is reachable outside the home
network and must fail closed if the site password is missing.

## Platform-Agnostic Deployment Contract

The deployable contract is:

- Node.js runtime capable of running Next.js.
- PostgreSQL database.
- `DATABASE_URL`.
- SQL migrations in `web/db/migrations`.
- Content import from repository Markdown.
- App-level private site gate.
- Environment-specific role/reset flags.

On a VPS or home Linux workstation:

1. Install Node.js and PostgreSQL.
2. Run `npm install`.
3. Set `BIOBLOOM_DATA_SOURCE=postgres`, `DATABASE_URL`, and
   `BIOBLOOM_REQUIRE_SITE_PASSWORD=true`.
4. Run `npm run db:bootstrap`.
5. Run `npm run build`.
6. Run `npm run start` behind a reverse proxy such as Caddy or nginx.

No Vercel or Supabase-specific code path is required for that profile.

## Migration and Export Path

Supabase is just hosted PostgreSQL for the current app.

Data can be moved out by:

- exporting PostgreSQL with `pg_dump` from the Supabase connection details,
- importing into another PostgreSQL database with `psql` or `pg_restore`,
- setting the new deployment's `DATABASE_URL`,
- rerunning `npm run deploy:check`.

For serverless runtime traffic, use Supabase transaction pooler mode. For `pg_dump`
or database administration, prefer a direct connection when the client network
supports it, because Supabase documents direct connections for single-session tools
such as backup and restore.

## Current Limitations

- The app-level site password is a pilot privacy gate, not final per-user
  authentication.
- Cindy/Fang/Admin sign-in is still local mock role selection.
- The first production content import should be conservative: Chapter 5 only until
  Fang is satisfied with Chapter 15 in dev.
- Automated CI database migration to Supabase is intentionally deferred; local
  explicit bootstrap is easier to inspect for the first family deployment.
