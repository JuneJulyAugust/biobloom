# Pillar 5 Vercel Deployment Operations Design

Status: Ready for review before first hosted setup.

This design turns the first BioBloom hosted deployment into a simple, repeatable
operation:

- Vercel deploys automatically from Git.
- Fang can manually redeploy the latest branch commit with a Vercel deploy hook.
- Supabase schema/content changes remain explicit local commands, not hidden
  Vercel build side effects.

## Assumptions

- `main` is the production branch and is up to date before this work starts.
- A long-lived `dev` branch may need to be created before configuring the dev
  Vercel project.
- The web app lives under `web/`, so both Vercel projects use `web` as the root
  directory.
- The first hosted pilot uses Vercel Hobby and Supabase Free.
- Dev uses the light import profile: Chapter 5 plus a Chapter 15 sample.
- Production uses the full import profile.
- Dev can enable admin reset.

## Platform Facts Checked May 30, 2026

- Vercel Git deployments create preview deployments for branch pushes and
  production deployments when commits land on the configured production branch:
  https://vercel.com/docs/deployments/git
- Vercel lets each project choose a production branch:
  https://vercel.com/docs/deployments/git#production-branch
- Vercel Preview environment variables apply to branches that do not match the
  production branch:
  https://vercel.com/docs/projects/environment-variables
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
- Supabase recommends transaction pooler mode for temporary/serverless application
  traffic and direct connections for single-session tools such as dumps and
  migrations when available:
  https://supabase.com/docs/guides/database/connecting-to-postgres/serverless-drivers

## Core Invariants

### Branch Decides the App Environment

Each Vercel project tracks one production branch:

```text
biobloom-study-dev  -> dev  -> biobloom-dev
biobloom-study-prod -> main -> biobloom-prod
```

The branch is the deployment selector. A deploy hook or Git push must not choose a
database dynamically; the Vercel project environment variables do that.

### Databases Never Cross

Dev and production use separate Supabase projects and separate `DATABASE_URL`
values. Dev can clear/rebootstrap a small representative dataset. Production must
never run `db:clear` and must not enable admin reset.

### Vercel Builds Do Not Mutate Supabase

Vercel runs `npm run build`. It does not run migrations, imports, clears, or
bootstrap commands. Fang runs database setup from `web/` with an explicit
`DATABASE_URL`, then verifies with `npm run deploy:check`.

### Vercel Uses the Next.js Output Contract

Both Vercel projects use the Next.js framework preset, root directory `web`, and
the framework default output directory. The app must not set Vercel's Output
Directory to `public`, because Next.js writes its deployable build artifacts under
`.next`. The repository pins this with `web/vercel.json`:

```json
{
  "framework": "nextjs"
}
```

### Button Redeploy Means Rebuild Latest Code

The simplest button is a Vercel deploy hook:

- dev hook: deploy latest `dev`
- prod hook: deploy latest `main`

Deploy hooks are branch-specific secret URLs. They are useful after changing
Vercel environment variables or settings. The URL can be kept as a private
bookmark, macOS Shortcut, or terminal command. It is not a substitute for merging
code through the right branch.

## Recommended Approach

Use Vercel Git deployments as the default and add deploy hooks after both projects
exist.

This keeps the first setup small:

1. Push/merge code to the tracked branch.
2. Vercel deploys automatically.
3. If a redeploy is needed without a new commit, press the deploy hook button or
   run `curl -X POST`.

Do not add a GitHub Actions deploy workflow for the first deployment. It would add
new secrets and another operational path before there is a real need. If Fang later
wants a GitHub `Run workflow` button, it can wrap the same deploy hook URLs.

## Alternatives Considered

### Git-Only Deployment

Git-only is the smallest setup. It is enough for normal code changes because
Vercel deploys automatically on branch pushes and merges.

Tradeoff: after changing an environment variable, Fang still needs to click
redeploy in Vercel or push an empty commit.

### Git Deployment Plus Deploy Hooks

Deploy hooks add one secret URL per environment and give Fang a repeatable manual
redeploy trigger.

Tradeoff: hook URLs must be protected like credentials, because Vercel does not
require an auth header for them.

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
6. Create `biobloom-study-dev` in Vercel with root `web`, production branch `dev`,
   dev database env vars, site password, and admin reset enabled.
7. Smoke test dev.
8. Create `biobloom-prod` in Supabase.
9. Save the production transaction pooler URL with
   `sslmode=require&uselibpqcompat=true`.
10. Bootstrap production with the full import profile.
11. Verify the production database with `npm run deploy:check`.
12. Create `biobloom-study-prod` in Vercel with root `web`, production branch
   `main`, production database env vars, and admin reset omitted.
13. Smoke test production as Cindy.
14. Create deploy hooks and store them in the password manager.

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

- GitHub `workflow_dispatch` button that calls the deploy hooks.
- Automated production database migration/import from CI.
- Per-user hosted authentication beyond the pilot site password and local family
  role selector.
