# Pillar 5 Vercel Deployment Operations Design

Status: Ready for review before first hosted setup.

This design uses one Vercel project and two Supabase databases:

```text
main branch -> Vercel Production -> biobloom-prod
dev branch  -> Vercel Preview    -> biobloom-dev
```

Vercel separates Production and Preview environment variables inside one project.
That is enough for the first BioBloom pilot, while Supabase still provides true
data separation.

## Assumptions

- `main` is the production branch.
- `dev` is the long-lived pre-production branch.
- The web app lives under `web/`, so the Vercel project root directory is `web`.
- The first hosted pilot uses Vercel Hobby and Supabase Free.
- Dev uses the light import profile: Chapter 5 plus a Chapter 15 sample.
- Production uses the full import profile.
- Dev can enable admin reset. Production cannot.

## Platform Facts Checked May 30, 2026

- Vercel creates production deployments from the configured production branch and
  preview deployments for other branches:
  https://vercel.com/docs/deployments/git
- Vercel provides Production and Preview environments, and each environment can
  define its own environment variables:
  https://vercel.com/docs/deployments/custom-environments
- Vercel supports assigning domains to preview branches:
  https://vercel.com/docs/deployments/git
- Vercel monorepo projects require selecting the deployed root directory:
  https://vercel.com/docs/monorepos
- Vercel deploy hooks trigger a deployment for a configured project/repository
  branch via a generated URL:
  https://vercel.com/docs/deploy-hooks
- On Vercel Hobby, standard deployment protection does not protect the production
  domain, so BioBloom still needs its own site password gate:
  https://vercel.com/docs/security/deployment-protection
- Supabase Free currently grants two active free projects, enough for one dev and
  one production database:
  https://supabase.com/docs/guides/platform/billing-on-supabase
- Supabase recommends transaction pooler mode for temporary/serverless
  application traffic and direct connections for single-session tools such as
  dumps and migrations when available:
  https://supabase.com/docs/guides/database/connecting-to-postgres/serverless-drivers

## Core Invariants

### Vercel Environment Decides the Database

The Vercel project has two hosted environments:

```text
Production -> DATABASE_URL=<PROD_DATABASE_URL> -> biobloom-prod
Preview    -> DATABASE_URL=<DEV_DATABASE_URL>  -> biobloom-dev
```

The branch selects the Vercel environment. The Vercel environment variables
select the database. Code does not choose the database dynamically.

### Databases Never Cross

Dev and production use separate Supabase projects and separate `DATABASE_URL`
values. Dev can clear/rebootstrap a small representative dataset. Production must
never run `db:clear` and must not enable admin reset.

### Preview Branch Tracking Is a Policy Choice

If Preview Branch Tracking is enabled, non-`main` branch pushes can create
Preview deployments and use Preview variables. That is convenient, but feature
branches may write to the dev database.

If Preview Branch Tracking is disabled, the dev site can still be deployed with a
Vercel deploy hook for branch `dev`. That is the safer first setup because only
intentional dev deploys touch the dev hosted database.

### Vercel Builds Do Not Mutate Supabase

Vercel runs `npm run build`. It does not run migrations, imports, clears, or
bootstrap commands. Fang runs database setup from `web/` with an explicit
`DATABASE_URL`, then verifies with `npm run deploy:check`.

### Vercel Uses the Next.js Output Contract

The Vercel project uses the Next.js framework preset, root directory `web`, and
the framework default output directory. The app must not set Vercel's Output
Directory to `public`, because Next.js writes its deployable build artifacts under
`.next`. The repository pins this with `web/vercel.json`:

```json
{
  "framework": "nextjs"
}
```

## Recommended Approach

Use one Vercel project named `biobloom`.

Recommended first setup:

1. Production branch is `main`.
2. Preview domain is assigned to branch `dev`.
3. Preview environment variables point to `biobloom-dev`.
4. Production environment variables point to `biobloom-prod`.
5. Preview Branch Tracking stays disabled at first.
6. A dev deploy hook deploys latest `dev` on demand.
7. Production deploys automatically when `main` changes.

This keeps the operational model small and avoids a second Vercel project.

## Alternatives Considered

### Two Vercel Projects

Two projects give completely separate project settings and deployment histories.

Tradeoff: it duplicates project setup and is unnecessary while Vercel
environment variables already separate Preview and Production for this pilot.

### Preview Branch Tracking Enabled

This makes pushes to `dev` deploy automatically.

Tradeoff: other non-`main` branches may also deploy as Preview and use the dev
database. This is acceptable later if that behavior is wanted.

### GitHub Actions or Vercel CLI

A manual GitHub Actions workflow can provide a visible GitHub button, and Vercel
CLI can deploy from the terminal.

Tradeoff: both add setup complexity and secrets before the pilot needs them. They
are deferred until the deploy-hook flow feels insufficient.

## First Setup Flow

1. Create or push the `dev` branch if missing.
2. Create `biobloom-dev` in Supabase.
3. Save the dev transaction pooler URL with
   `sslmode=require&uselibpqcompat=true`.
4. Bootstrap dev with the default light import profile.
5. Verify the dev database with `npm run deploy:check`.
6. Create one Vercel project named `biobloom` with root `web`, Next.js preset,
   default output directory, and production branch `main`.
7. Configure Preview with the dev database env vars, site password, admin reset,
   and a dev branch domain.
8. Create a dev deploy hook for branch `dev`.
9. Smoke test dev.
10. Create `biobloom-prod` in Supabase.
11. Save the production transaction pooler URL with
   `sslmode=require&uselibpqcompat=true`.
12. Bootstrap production with the full import profile.
13. Verify the production database with `npm run deploy:check`.
14. Configure Production with production database env vars and site password.
15. Smoke test production as Cindy.

## Verification

Before a branch is promoted:

```bash
cd web
npm test -- --run
npm run lint
BIOBLOOM_SITE_PASSWORD=local-test npm run build
npm run e2e
```

Before a database is connected to Vercel:

```bash
DATABASE_URL='DATABASE_URL_HERE' \
  BIOBLOOM_DATA_SOURCE=postgres \
  BIOBLOOM_SITE_PASSWORD='SITE_PASSWORD_HERE' \
  npm run deploy:check
```

After each hosted deploy, run the smoke tests in `web/DEPLOYMENT.md`.

## PostgreSQL SSL Behavior

`node-postgres` currently treats `sslmode=require` as certificate-verified TLS
unless libpq compatibility is requested. Supabase transaction pooler connections
can fail with `SELF_SIGNED_CERT_IN_CHAIN` under that default. BioBloom therefore
documents pooler URLs with `sslmode=require&uselibpqcompat=true`.

This keeps the first deployment simple and encrypted. If the deployment later
needs stricter certificate validation, use a Supabase-supported root certificate
with `sslrootcert` and `sslmode=verify-full`.

## Deferred Work

- Enable Preview Branch Tracking for automatic non-production Git deploys.
- GitHub `workflow_dispatch` button that calls the deploy hooks.
- Automated production database migration/import from CI.
- Per-user hosted authentication beyond the pilot site password and local family
  role selector.
