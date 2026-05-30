# BioBloom Deployment

Use two Vercel projects and two Supabase databases:

```text
dev  branch -> biobloom-study-dev  -> biobloom-dev
main branch -> biobloom-study-prod -> biobloom-prod
```

Finish dev end-to-end before starting production. Dev uses the light import
profile for fast testing. Production uses the full import profile.

## Quick Checklist

```text
[ ] 1. Shared prep: accounts, site password, local commands from web/
[ ] 2. Create and push dev branch from current main
[ ] 3. Bootstrap dev database with light import
[ ] 4. Create dev Vercel project
[ ] 5. Smoke test dev
[ ] 6. Bootstrap production database with full import
[ ] 7. Create production Vercel project
[ ] 8. Smoke test production
[ ] 9. Optional: create deploy-hook buttons
```

## Secrets

Store these in a password manager. Never commit them.

| Secret | Where it goes |
|---|---|
| `SITE_PASSWORD` | Vercel env `BIOBLOOM_SITE_PASSWORD` for both projects |
| `DEV_DATABASE_URL` | Dev shell commands and dev Vercel env |
| `PROD_DATABASE_URL` | Prod shell commands and prod Vercel env |
| Optional deploy hook URLs | Password manager only |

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

## 2. Create Dev Branch

The dev Vercel project needs a real `dev` branch on GitHub.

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

## 4. Create Dev Vercel Project

Use the current Vercel New Project flow:

1. Open Vercel -> **New Project**.
2. Under **Import Git Repository**, click **Continue with GitHub**.
3. If prompted, authorize Vercel for the GitHub account or organization that owns BioBloom.
4. Find the BioBloom repository and click **Import**.
5. Configure the project:

| Setting | Value |
|---|---|
| Project name | `biobloom-study-dev` |
| Framework Preset | Next.js |
| Root directory | `web` |
| Build command | `npm run build` |
| Install command | `npm install` |
| Output Directory | leave empty / framework default; do not set `public` |

6. Add Production environment variables:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<DEV_DATABASE_URL>
BIOBLOOM_SITE_PASSWORD=<SITE_PASSWORD>
BIOBLOOM_ENABLE_ADMIN_RESET=true
```

7. Also add `BIOBLOOM_SITE_PASSWORD` to the Preview environment so feature-branch
   previews stay gated.
8. If Vercel shows production branch during setup, choose `dev`.
9. Click **Deploy**.
10. If setup did not show production branch, go to Project Settings ->
    Environments -> Production -> Branch Tracking, set branch to `dev`, save,
    then redeploy.
11. If the first deploy log says `Branch: main`, branch tracking is still wrong;
    fix it to `dev` before continuing.
12. If the deploy says `No Output Directory named "public"`, clear the Output
    Directory setting and confirm Framework Preset is Next.js. The repository also
    includes `web/vercel.json` with `"framework": "nextjs"` to pin this.

Do not move to production until dev passes the smoke test.

## 5. Smoke Test Dev

Open the dev Vercel URL. Confirm:

- Site password gate appears.
- Sign in as `cindy`; workspace loads and imported chapters are visible.
- Sign in as `fang`; parent progress loads.
- Sign in as `admin`; reset controls are visible.
- Admin reset works in dev.

## 6. Bootstrap Production Database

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

## 7. Create Production Vercel Project

Use **New Project** again, choose **Continue with GitHub**, import the same
repository, and configure a separate production project.

| Setting | Value |
|---|---|
| Project name | `biobloom-study-prod` |
| Framework Preset | Next.js |
| Root directory | `web` |
| Build command | `npm run build` |
| Install command | `npm install` |
| Output Directory | leave empty / framework default; do not set `public` |
| Production branch | `main` |

Add Production environment variables:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<PROD_DATABASE_URL>
BIOBLOOM_SITE_PASSWORD=<SITE_PASSWORD>
```

Do not set `BIOBLOOM_ENABLE_ADMIN_RESET` in production.

Also add `BIOBLOOM_SITE_PASSWORD` to the Preview environment. Do not point
Preview at the production database unless you intentionally want previews to
read/write production data.

If Vercel shows production branch during setup, choose `main`. Otherwise confirm
after deploy in Project Settings -> Environments -> Production -> Branch
Tracking.

## 8. Smoke Test Production

Open the production Vercel URL. Confirm:

- Site password gate appears.
- Sign in as `cindy`; imported chapters load.
- Sign in as `admin`; reset controls are not available.
- Do not clear production data.

After this passes, send Cindy only the production URL and site password.

## 9. Normal Workflow

Once both Vercel projects exist:

```text
feature branch push -> Vercel preview deployment
PR or merge to dev  -> Vercel dev deployment -> Fang smoke test
merge dev to main   -> Vercel prod deployment -> Cindy uses prod
```

Pre-merge checks:

```bash
npm test -- --run
npm run lint
BIOBLOOM_SITE_PASSWORD=local-test npm run build
npm run e2e
```

## Button Redeploy

Automatic Git deploys are the default. Use a button only when you need to
redeploy the latest code on a branch after changing Vercel settings or
environment variables.

Recommended first setup:

1. In `biobloom-study-dev`: Settings -> Git -> Deploy Hooks.
2. Create `deploy-dev-latest` for branch `dev`.
3. In `biobloom-study-prod`: Settings -> Git -> Deploy Hooks.
4. Create `deploy-prod-latest` for branch `main`.
5. Save each hook URL in the password manager.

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
| Dev site deploy log says `Branch: main` | Dev project Branch Tracking is wrong; set Production branch to `dev` |
| Deploy says `No Output Directory named "public"` | Framework Preset must be Next.js and Output Directory must be empty/default, not `public` |
| Site shows config error | Vercel env vars set? Redeployed after setting them? |
| App shows mock data | `BIOBLOOM_DATA_SOURCE=postgres` is missing |
| Admin reset missing | Correct for prod. For dev, verify `BIOBLOOM_ENABLE_ADMIN_RESET=true` then redeploy |
| Wrong data on wrong site | Fix `DATABASE_URL` in Vercel, redeploy immediately |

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
