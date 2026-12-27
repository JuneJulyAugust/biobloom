# BioBloom Deployment

Use one Vercel project and two Supabase databases:

```text
main branch -> Vercel Production -> biobloom-prod -> production domain
dev branch  -> Vercel Preview    -> biobloom-dev  -> dev preview domain
```

This is simpler than two Vercel projects. Vercel already separates Production and
Preview environment variables inside one project, so the code can stay in one
place while the databases stay separate.

Finish dev end-to-end before production. Dev uses the light import profile for
fast testing. Production uses the full import profile.

For an existing deployment upgrading to v1.7.1, run `npm run db:migrate` with the target `DATABASE_URL` before deploying the web change. Migration 008 creates the private `mock_attempts` table. Run `npm run deploy:check` with that environment's settings. No content import or data reset is needed. Open the site in the original browser with the student signed in to import earlier mock attempts, then check that the same paper shows the same result in a different browser.

## Quick Checklist

```text
[ ] 1. Shared prep: accounts, site password, local commands from web/
[ ] 2. Create and push dev branch from current main
[ ] 3. Bootstrap dev database with light import
[ ] 4. Create one Vercel project
[ ] 5. Configure Preview for dev
[ ] 6. Smoke test dev
[ ] 7. Bootstrap production database with full import
[ ] 8. Configure Production
[ ] 9. Smoke test production
[ ] 10. Optional: create deploy-hook buttons
```

## Secrets

Store these in a password manager. Never commit them.

| Secret | Where it goes |
|---|---|
| `SITE_PASSWORD` | Vercel env `BIOBLOOM_SITE_PASSWORD` for Preview and Production |
| `DEV_DATABASE_URL` | Dev shell commands and Vercel Preview env |
| `PROD_DATABASE_URL` | Prod shell commands and Vercel Production env |
| Optional deploy hook URLs | Password manager only |

Important: `DEV_DATABASE_URL` and `PROD_DATABASE_URL` are local shell variable
names only. In Vercel, the runtime key is always `DATABASE_URL`; it just has a
different value per environment target.

Database password tip: avoid `@`, `/`, `:`, `?`, and `#` to keep connection
URLs simple.

## 1. Shared Prep

All local app commands run from `web/`:

```bash
cd web
```

Create or confirm accounts:

1. GitHub account has access to the BioBloom repository.
2. Vercel account can import GitHub repositories.
3. Supabase account can create projects.
4. Choose one `SITE_PASSWORD` for the private app gate.

Supabase transaction pooler URLs need one extra query parameter for
`node-postgres`. Quote the whole URL in shell commands because `&` has special
meaning:

```bash
DEV_DATABASE_URL='postgresql://postgres.<project-ref>:<password>@<pooler-host>:6543/postgres?sslmode=require&uselibpqcompat=true'
PROD_DATABASE_URL='postgresql://postgres.<project-ref>:<password>@<pooler-host>:6543/postgres?sslmode=require&uselibpqcompat=true'
```

`uselibpqcompat=true` keeps `node-postgres` from treating `sslmode=require` as
stricter certificate verification, which can fail against the Supabase pooler
with `SELF_SIGNED_CERT_IN_CHAIN`.

## Vercel Environment Variable Layout

Configure one runtime key, `DATABASE_URL`, with environment-specific values:

| Key | Vercel environment | Branch | Value |
|---|---|---|---|
| `DATABASE_URL` | Preview | all Preview branches, or custom branch `dev` | `<DEV_DATABASE_URL>` |
| `DATABASE_URL` | Production | `main` | `<PROD_DATABASE_URL>` |
| `BIOBLOOM_DATA_SOURCE` | Preview and Production | all | `postgres` |
| `BIOBLOOM_SITE_PASSWORD` | Preview and Production | all | `<SITE_PASSWORD>` |
| `BIOBLOOM_ENABLE_ADMIN_RESET` | Preview | same target as dev preview | `true` to enable bulk resets; chapter answer clearing does not require this flag |

Vercel allows the same key name in different environment targets. It does not
allow adding a duplicate key to the exact same target. If you see:

```text
A variable with the name `DATABASE_URL` already exists for the target preview on branch undefined
```

then `DATABASE_URL` already exists for generic Preview. Edit that existing
Preview variable, or delete it and recreate it. Do not add another generic
Preview `DATABASE_URL`.

If you want a dev-only Preview override, choose **Select a Custom Preview
Branch** and select `dev`. Branch-specific Preview variables override the generic
Preview value with the same name.

## 2. Create Dev Branch

The Vercel Preview dev site needs a real `dev` branch on GitHub.

If local `main` is already up to date, create and push `dev` from the repository
root without switching away from your current branch:

```bash
git branch dev main
git push -u origin dev
```

If `dev` already exists locally, do not recreate it. Push it instead:

```bash
git push -u origin dev
```

## 3. Bootstrap Dev Database

Create Supabase project `biobloom-dev`, then copy its transaction pooler URL into
`DEV_DATABASE_URL` using the quoted format from step 1.

Run migrations and import the default light profile:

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

Verify dev database readiness:

```bash
DATABASE_URL="$DEV_DATABASE_URL" \
  BIOBLOOM_DATA_SOURCE=postgres \
  BIOBLOOM_SITE_PASSWORD="$SITE_PASSWORD" \
  npm run deploy:check
```

## 4. Create One Vercel Project

Use the current Vercel New Project flow:

1. Open Vercel -> **New Project**.
2. Under **Import Git Repository**, click **Continue with GitHub**.
3. If prompted, authorize Vercel for the GitHub account or organization that owns BioBloom.
4. Find the BioBloom repository and click **Import**.
5. Configure the project:

| Setting | Value |
|---|---|
| Project name | `biobloom` |
| Framework Preset | Next.js |
| Root directory | `web` |
| Build command | `npm run build` |
| Install command | `npm install` |
| Output Directory | leave empty / framework default; do not set `public` |
| Production branch | `main` |

6. Click **Deploy**.
7. If the deploy says `No Output Directory named "public"`, clear the Output
   Directory setting and confirm Framework Preset is Next.js. The repository also
   includes `web/vercel.json` with `"framework": "nextjs"` to pin this.

## 5. Configure Preview Dev

Use Preview as the dev hosted environment.

1. Go to Project Settings -> Domains.
2. Add or confirm a dev domain such as `biobloom-dev.vercel.app`.
3. Assign that domain to the Preview environment for branch `dev`.
4. Go to Project Settings -> Environments -> Preview.
5. For the first setup, keep Preview Branch Tracking disabled if you only want
   dev deployments when you click the dev deploy hook.
6. If you prefer automatic dev deployments, enable Preview Branch Tracking. Know
   the tradeoff: non-`main` feature branches may also deploy as Preview and use
   Preview environment variables.
7. Go to Project Settings -> Environment Variables.
8. Add these variables scoped to Preview.

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<DEV_DATABASE_URL>
BIOBLOOM_SITE_PASSWORD=<SITE_PASSWORD>
BIOBLOOM_ENABLE_ADMIN_RESET=true
```

If `DATABASE_URL` already exists for Preview, open the existing row's menu and
edit it instead of adding another one. The duplicate error means you are trying
to create a second `DATABASE_URL` for the same Preview target. For a dev-only
override, choose **Select a Custom Preview Branch** and select `dev`.

9. Redeploy the dev preview after saving environment variables.

For a simple click-to-deploy dev flow, create the dev deploy hook now:

1. Go to Project Settings -> Git -> Deploy Hooks.
2. Create `deploy-dev-latest` for branch `dev`.
3. Save the hook URL in the password manager.
4. Trigger it when you want to deploy the latest `dev` branch:

```bash
curl -X POST 'DEV_VERCEL_DEPLOY_HOOK_URL_HERE'
```

Do not move to production until dev passes the smoke test.

## 6. Smoke Test Dev

Open the dev preview domain. Confirm:

- Site password gate appears.
- The deployment log says branch `dev`.
- Sign in as `cindy`; workspace loads and imported chapters are visible.
- Sign in as `fang`; parent progress loads.
- Sign in as `admin`; reset controls are visible.
- Admin reset works in dev.

## 7. Bootstrap Production Database

Create Supabase project `biobloom-prod`, then copy its transaction pooler URL
into `PROD_DATABASE_URL` using the quoted format from step 1.

Run migrations and import the full profile:

```bash
DATABASE_URL="$PROD_DATABASE_URL" \
  BIOBLOOM_IMPORT_PROFILE=full \
  npm run db:bootstrap
```

Verify production database readiness:

```bash
DATABASE_URL="$PROD_DATABASE_URL" \
  BIOBLOOM_DATA_SOURCE=postgres \
  BIOBLOOM_SITE_PASSWORD="$SITE_PASSWORD" \
  npm run deploy:check
```

## 8. Configure Production

Use the same Vercel project, but configure the Production environment separately.

1. Go to Project Settings -> Environments -> Production.
2. Confirm Branch Tracking is `main`.
3. Go to Project Settings -> Domains.
4. Confirm the production domain is assigned to Production.
5. Go to Project Settings -> Environment Variables.
6. Add these variables scoped to Production:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<PROD_DATABASE_URL>
BIOBLOOM_SITE_PASSWORD=<SITE_PASSWORD>
```

If Vercel warns that `DATABASE_URL` already exists, check the environment picker.
You are probably still targeting Preview. Production needs its own
`DATABASE_URL=<PROD_DATABASE_URL>` value.

Do not set `BIOBLOOM_ENABLE_ADMIN_RESET` in Production. Admins can clear one chapter's answers without this flag. Bulk resets of all attempts or imported content remain disabled, and their controls are hidden. The existing private-site password gate protects access to the deployed app and API; the workspace selector does not provide separate server-side role authentication.

Redeploy Production after saving environment variables. The normal production
deployment path is still Git: merging to `main` deploys Production.

## 9. Smoke Test Production

Open the production domain. Confirm:

- Site password gate appears.
- The deployment log says branch `main`.
- Sign in as `cindy`; imported chapters load.
- Sign in as `admin`; chapter answer clearing is available, and bulk reset controls are hidden.
- Do not clear production data.

After this passes, send Cindy only the production URL and site password.

## 10. Normal Workflow

Feature workflow:

```text
feature branch -> PR to dev
merge to dev   -> click dev deploy hook or rely on Preview Branch Tracking
test dev URL   -> merge dev to main
main deploy    -> production URL updates
```

Release workflow:

```text
dev is tested
create release branch from dev
bump version and changelog on release branch
open release PR to dev
merge release PR into dev
merge dev into main
main deploys Production
tag the released main commit
push the tag
```

Do not open release PRs directly to `main`. `main` should receive production
releases from `dev`, so the same commit has already passed the dev preview flow.
Create and push the version tag only after `dev` has been merged into `main`.

Pre-merge checks:

```bash
npm test -- --run
npm run lint
BIOBLOOM_SITE_PASSWORD=local-test npm run build
npm run e2e
```

## Button Redeploy

Automatic Git deploys are the default for Production. Preview can be either
automatic or click-to-deploy, depending on Preview Branch Tracking.

Recommended first setup:

1. One Vercel project: `biobloom`.
2. Dev hook: `deploy-dev-latest` for branch `dev`.
3. Optional production hook: `deploy-prod-latest` for branch `main`.
4. Save hook URLs in the password manager.

Click option: save the hook URL as a private browser bookmark or macOS Shortcut.
Command-line option:

```bash
curl -X POST 'VERCEL_DEPLOY_HOOK_URL_HERE'
```

The hook deploys the latest commit on its configured branch. Treat hook URLs like
secrets. Never trigger production until dev has passed smoke testing.

## Common Commands

```bash
# Bootstrap fresh (migrate + import)
DATABASE_URL="$DEV_DATABASE_URL" npm run db:bootstrap

# Reimport content (safe to rerun, preserves attempts)
DATABASE_URL="$DEV_DATABASE_URL" npm run db:import

# Import specific chapters
DATABASE_URL="$DEV_DATABASE_URL" BIOBLOOM_IMPORT_CHAPTER_IDS=ch05,ch15 npm run db:import

# Clear dev (NEVER on prod)
DATABASE_URL="$DEV_DATABASE_URL" npm run db:clear
DATABASE_URL="$DEV_DATABASE_URL" npm run db:bootstrap

# Deploy check
DATABASE_URL="$DEV_DATABASE_URL" BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_SITE_PASSWORD="$SITE_PASSWORD" npm run deploy:check

# Export from Supabase (use direct connection, not pooler)
pg_dump 'DIRECT_PROD_URL' > biobloom-prod-backup.sql
psql 'TARGET_URL' < biobloom-prod-backup.sql
```

## Troubleshooting

| Symptom | Check |
|---|---|
| `npm` cannot find `package.json` | Run app commands from `web/` |
| Shell says part of the URL is a command | Quote the database URL; `&` is shell syntax |
| `SELF_SIGNED_CERT_IN_CHAIN` | Database URL includes `sslmode=require&uselibpqcompat=true` |
| Duplicate `DATABASE_URL` for target Preview on branch `undefined` | Edit the existing generic Preview `DATABASE_URL`, or select custom branch `dev` |
| Need production database URL but `DATABASE_URL` already exists | Add or edit `DATABASE_URL` scoped to Production, not Preview |
| Dev site does not deploy after pushing `dev` | Preview Branch Tracking is disabled; click the dev deploy hook or enable Preview Branch Tracking |
| Feature branch deploys use the dev database | Expected if Preview Branch Tracking is enabled; Preview env vars apply to preview deployments |
| Dev site deploy log says `Branch: main` | You deployed Production or the dev domain is assigned to the wrong branch/environment |
| Deploy says `No Output Directory named "public"` | Framework Preset must be Next.js and Output Directory must be empty/default, not `public` |
| Site shows config error | Vercel env vars set for the correct environment? Redeployed after setting them? |
| App shows mock data | `BIOBLOOM_DATA_SOURCE=postgres` is missing |
| Bulk reset controls missing | Correct for Production. Chapter answer clearing stays available. For Preview dev bulk resets, verify `BIOBLOOM_ENABLE_ADMIN_RESET=true` then redeploy |
| Wrong data on wrong site | Fix the scoped `DATABASE_URL` in Vercel, redeploy immediately |

## Rollback

**Bad deployment:** Vercel -> Deployments -> pick last good deploy -> Promote or
Rollback.

**Bad content import:** Fix importer -> reimport dev first -> verify -> reimport
production. Content import is idempotent: it updates rows and preserves attempts.
Never `db:clear` on production.

## Export / Migrate Off Supabase

PostgreSQL is portable. Dump from Supabase using a direct connection, not the
pooler, then restore to any PostgreSQL host. Update `DATABASE_URL` and run
`deploy:check` to confirm.
