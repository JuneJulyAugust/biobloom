# BioBloom Deployment Runbook

This runbook is for the first private hosted pilot of the BioBloom web app.

Target setup:

- Production site for Cindy: stable, private, no destructive admin reset.
- Dev site for Fang: private testing site, separate database, admin reset enabled.

The first hosted deployment uses Vercel Hobby for the Next.js app and Supabase
Free for PostgreSQL. The app remains platform-agnostic: any host that can run
Next.js plus PostgreSQL can use the same migrations, import scripts, and
environment variables.

## Why Two Apps and Two Databases

Use two Vercel projects and two Supabase projects.

```text
Production:
  Vercel project  biobloom-study-prod
  Git branch      main
  Supabase        biobloom-prod
  Admin reset     disabled

Dev:
  Vercel project  biobloom-study-dev
  Git branch      dev
  Supabase        biobloom-dev
  Admin reset     enabled
```

This keeps Cindy's production attempts safe while Fang tests imports, UI changes,
and resets in dev.

Official docs checked May 29, 2026:

- Vercel Git deployments and production branches:
  https://vercel.com/docs/git
- Vercel monorepo root directory setting:
  https://vercel.com/docs/monorepos
- Vercel Hobby plan:
  https://vercel.com/docs/plans
- Vercel Deployment Protection:
  https://vercel.com/docs/deployment-protection
- Vercel environment variables:
  https://vercel.com/docs/environment-variables
- Supabase Free project count:
  https://supabase.com/docs/guides/platform/billing-on-supabase
- Supabase PostgreSQL connection modes:
  https://supabase.com/docs/guides/database/connecting-to-postgres

Important: Vercel Hobby can protect preview/deployment URLs with Vercel
Authentication, but the production domain remains public. BioBloom therefore uses
its own `BIOBLOOM_SITE_PASSWORD` gate for the pilot.

## What Is Already Implemented

- `npm run db:bootstrap`: applies migrations and imports Markdown study content.
- `npm run deploy:check`: verifies deploy environment variables, schema, and
  imported study content.
- Site password gate:
  - disabled for ordinary local development,
  - enabled when `BIOBLOOM_SITE_PASSWORD` is set,
  - fails closed on Vercel/PostgreSQL if `BIOBLOOM_SITE_PASSWORD` is missing.
- Admin reset gate:
  - `/api/admin/reset` works only when `BIOBLOOM_ENABLE_ADMIN_RESET=true`.

## Before You Start

You need:

- Access to the GitHub repository.
- A Vercel account.
- A Supabase account.
- Node.js and npm on your Mac.
- PostgreSQL client tools are useful but not required for the app scripts.

From the repository:

```bash
cd web
npm install
npm test -- --run
BIOBLOOM_SITE_PASSWORD=local-test npm run build
```

If those pass, the code is locally ready for hosted setup.

## Choose Passwords

Prepare three secrets and store them in a password manager:

- `BIOBLOOM_SITE_PASSWORD`: shared private site password for Fang and Cindy.
- Supabase `biobloom-prod` database password.
- Supabase `biobloom-dev` database password.

For the database passwords, avoid characters that make connection URLs annoying
for the first deployment, such as `@`, `/`, `:`, `?`, and `#`. A long random
letters-and-numbers password is easiest. If you do use special characters, URL
encode them before placing them inside `DATABASE_URL`.

## Create Supabase Projects

Supabase Free currently grants two free projects across organizations where you
are an owner or administrator, which fits this pilot: one production project and
one dev project.

1. Go to https://supabase.com.
2. Sign up or sign in. GitHub sign-in is convenient.
3. Open the Supabase Dashboard.
4. Create a new project:
   - Project name: `biobloom-prod`
   - Region: choose the closest US region available to you.
   - Database password: use the production password from your password manager.
5. Wait until the project finishes provisioning.
6. Create a second project:
   - Project name: `biobloom-dev`
   - Region: use the same region as production.
   - Database password: use the dev password from your password manager.
7. Keep both project dashboard tabs open.

## Get Supabase Connection Strings

Do this once for `biobloom-prod` and once for `biobloom-dev`.

1. In the Supabase project dashboard, click `Connect`.
2. Choose the PostgreSQL connection string option.
3. For Vercel runtime traffic, use the `Transaction pooler` connection string.
   Supabase documents transaction pooler mode as the fit for serverless or edge
   functions with many transient connections.
4. Replace `[YOUR-PASSWORD]` with the database password for that project.
5. Add SSL if it is not already included:

```text
?sslmode=require
```

If the URL already has query parameters, append:

```text
&sslmode=require
```

Save the final URLs temporarily in your password manager notes:

```text
PROD_DATABASE_URL=postgres://...
DEV_DATABASE_URL=postgres://...
```

Do not commit these values.

## Bootstrap the Dev Database

From `web/` on your Mac:

```bash
DATABASE_URL='DEV_DATABASE_URL_HERE' npm run db:bootstrap
```

The default import is intentionally useful for testing:

- all Chapter 5 questions,
- six Chapter 15 questions.

Verify dev:

```bash
DATABASE_URL='DEV_DATABASE_URL_HERE' BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_SITE_PASSWORD='SITE_PASSWORD_HERE' npm run deploy:check
```

Expected output is a JSON count object with at least one chapter, questions,
choices, and migrations.

## Bootstrap the Production Database

For the first Cindy-facing production deployment, import Chapter 5 only. This keeps
production conservative while Chapter 15 and future content are tested in dev.

From `web/`:

```bash
DATABASE_URL='PROD_DATABASE_URL_HERE' BIOBLOOM_IMPORT_CHAPTER_IDS=ch05 BIOBLOOM_IMPORT_QUESTION_LIMIT_PER_CHAPTER=all npm run db:bootstrap
```

Verify production:

```bash
DATABASE_URL='PROD_DATABASE_URL_HERE' BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_SITE_PASSWORD='SITE_PASSWORD_HERE' npm run deploy:check
```

## Reimport Content Later

Import all currently supported questions:

```bash
DATABASE_URL='DATABASE_URL_HERE' BIOBLOOM_IMPORT_CHAPTER_IDS=all BIOBLOOM_IMPORT_QUESTION_LIMIT_PER_CHAPTER=all npm run db:import
```

Import a controlled chapter slice:

```bash
DATABASE_URL='DATABASE_URL_HERE' BIOBLOOM_IMPORT_QUESTION_LIMIT_BY_CHAPTER=ch15:6 npm run db:import
```

Content import is safe to rerun. It updates imported content rows and does not
delete student attempts.

## Clear Dev From Scratch

Use this only for dev unless you are intentionally wiping production.

```bash
DATABASE_URL='DEV_DATABASE_URL_HERE' npm run db:clear
DATABASE_URL='DEV_DATABASE_URL_HERE' npm run db:bootstrap
```

The hosted dev admin panel can also clear data only when
`BIOBLOOM_ENABLE_ADMIN_RESET=true` is set in the dev Vercel project.

## Create Vercel Account

1. Go to https://vercel.com.
2. Sign up or sign in. GitHub sign-in is easiest because the project is in GitHub.
3. When asked to import or connect GitHub, approve access to the BioBloom
   repository.
4. Stay on the Hobby plan for the pilot.

Hobby is enough for this small personal study pilot, but remember: Hobby's
production domain is publicly reachable. The BioBloom site password is required.

## Create the Dev Vercel Project

Create dev first so you can test without touching Cindy's production site.

1. In Vercel, click `Add New...` -> `Project`.
2. Import the BioBloom GitHub repository.
3. Project name: `biobloom-study-dev`.
4. Framework preset: `Next.js`.
5. Root directory: `web`.
6. Install command: `npm install`.
7. Build command: `npm run build`.
8. Output directory: leave default.
9. Environment variables:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<DEV_DATABASE_URL>
BIOBLOOM_SITE_PASSWORD=<SITE_PASSWORD>
BIOBLOOM_ENABLE_ADMIN_RESET=true
```

Apply these to the dev project's Production environment. Also apply
`BIOBLOOM_SITE_PASSWORD` to Preview so any feature-branch preview is still gated.
Only add the dev `DATABASE_URL` to Preview if you intentionally want preview
branches to write to the shared dev database.

10. Set the production branch for this Vercel project:
    - Preferred long-term branch: `dev`.
    - If the `dev` branch does not exist yet, deploy the current Phase 3 branch
      first, then switch to `dev` after the PR is merged and a `dev` branch is
      created.
11. Click `Deploy`.

## Create the Production Vercel Project

1. In Vercel, click `Add New...` -> `Project`.
2. Import the same BioBloom GitHub repository.
3. Project name: `biobloom-study-prod`.
4. Framework preset: `Next.js`.
5. Root directory: `web`.
6. Install command: `npm install`.
7. Build command: `npm run build`.
8. Output directory: leave default.
9. Production branch: `main`.
10. Production environment variables:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<PROD_DATABASE_URL>
BIOBLOOM_SITE_PASSWORD=<SITE_PASSWORD>
```

Do not set `BIOBLOOM_ENABLE_ADMIN_RESET` in production.

For the production Vercel project, also set `BIOBLOOM_SITE_PASSWORD` in Preview.
Do not point Preview environment variables at the production database unless you
intentionally want previews to use production data. The safer first setup is
production database env only, plus the site password in both Production and
Preview.

11. Click `Deploy`.

## First Dev Smoke Test

Open the dev Vercel URL.

1. You should see the private site password page.
2. Enter the site password.
3. You should see the BioBloom local family sign-in page.
4. Sign in as `cindy`.
5. Confirm the student workspace loads.
6. Confirm Chapter 5 appears with imported questions.
7. Answer one question incorrectly.
8. Confirm the app gives guided help but not full analysis after the first wrong
   try.
9. Try again.
10. Sign out.
11. Sign in as `fang`.
12. Confirm parent progress loads.
13. Sign out.
14. Sign in as `admin`.
15. Confirm local database controls are visible.
16. If you want to reset dev, run the admin clear flow.

## First Production Smoke Test

Open the production Vercel URL.

1. You should see the private site password page.
2. Enter the site password.
3. Sign in as `cindy`.
4. Confirm Chapter 5 loads.
5. Confirm production does not show admin reset unless you sign in as admin and the
   environment has explicitly enabled it. For production, it should be disabled.
6. Do not clear production.

## Normal Delivery Workflow

Use this once both Vercel projects exist.

1. Make changes locally in a feature branch.
2. Run local verification:

```bash
npm test -- --run
npm run lint
BIOBLOOM_SITE_PASSWORD=local-test npm run build
npm run e2e
```

3. Merge to `dev`.
4. Vercel deploys the dev project.
5. Fang tests the dev URL.
6. If dev is good, merge to `main`.
7. Vercel deploys the production project.
8. Cindy keeps using the production URL.

## Rollback

If a Vercel deployment is bad:

1. Open the Vercel project.
2. Go to `Deployments`.
3. Select the last known good deployment.
4. Use Vercel's rollback or promote option to restore it.

If content import is bad:

1. Fix the Markdown or importer locally.
2. Re-run import against dev first.
3. Verify dev.
4. Re-run import against production only after dev is correct.

Do not use `npm run db:clear` on production as a rollback method.

## Export and Migration Path

Because the database is PostgreSQL, you can export from Supabase and move to
another PostgreSQL host later.

Recommended export path:

1. In Supabase, get the direct database connection string when your network
   supports it.
2. Run `pg_dump` from your Mac:

```bash
pg_dump 'DIRECT_PROD_DATABASE_URL_HERE' > biobloom-prod-backup.sql
```

3. Create a new PostgreSQL database on the target host.
4. Restore:

```bash
psql 'TARGET_DATABASE_URL_HERE' < biobloom-prod-backup.sql
```

5. Point the app at the new database:

```bash
DATABASE_URL='TARGET_DATABASE_URL_HERE' BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_SITE_PASSWORD='SITE_PASSWORD_HERE' npm run deploy:check
```

Supabase documents direct connections as the right fit for single-session tools
such as `pg_dump`, migrations, and backup/restore when the client supports IPv6.
For Vercel runtime traffic, keep using the pooler connection.

## Self-Hosted Linux or VPS Profile

On a Linux workstation or VPS:

1. Install Node.js and PostgreSQL.
2. Clone the repository.
3. From `web/`, run:

```bash
npm install
DATABASE_URL='postgres://...' npm run db:bootstrap
BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_REQUIRE_SITE_PASSWORD=true BIOBLOOM_SITE_PASSWORD='SITE_PASSWORD_HERE' npm run build
BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_REQUIRE_SITE_PASSWORD=true BIOBLOOM_SITE_PASSWORD='SITE_PASSWORD_HERE' DATABASE_URL='postgres://...' npm run start
```

4. Put a reverse proxy such as Caddy or nginx in front of the app for HTTPS.

Use the same production/dev split: two databases, or at least two schemas with
separate connection URLs.

## Troubleshooting

### The Hosted Site Shows a Configuration Error

Check Vercel environment variables:

- `BIOBLOOM_DATA_SOURCE=postgres`
- `DATABASE_URL` is set.
- `BIOBLOOM_SITE_PASSWORD` is set.

Environment variable changes apply only to new deployments. Redeploy after saving
them.

### The App Builds But Shows Mock Data

`BIOBLOOM_DATA_SOURCE` is missing or not exactly `postgres`.

### Database Connection Fails

Check:

- the Supabase project is running,
- the password was inserted into the URL,
- special characters in the password are URL encoded,
- `sslmode=require` is included,
- you used the dev URL for dev and production URL for production.

### Admin Reset Is Disabled

That is correct for production. For dev, set:

```text
BIOBLOOM_ENABLE_ADMIN_RESET=true
```

Then redeploy the dev Vercel project.

### Wrong Site Points to Wrong Data

Immediately fix the Vercel `DATABASE_URL` for that project and redeploy. Then
inspect the database attempts before doing any reset.

## Tomorrow Morning One-Shot Checklist

```text
[ ] Run local tests and build.
[ ] Create Supabase prod project.
[ ] Create Supabase dev project.
[ ] Save both database passwords.
[ ] Copy both transaction pooler connection strings.
[ ] Bootstrap dev database.
[ ] Bootstrap production database with Chapter 5 only.
[ ] Run deploy check for dev.
[ ] Run deploy check for production.
[ ] Create Vercel dev project with root directory web.
[ ] Add dev env vars, including admin reset enabled.
[ ] Deploy dev.
[ ] Smoke test dev.
[ ] Create Vercel production project with root directory web.
[ ] Add production env vars, leaving admin reset disabled.
[ ] Deploy production.
[ ] Smoke test production as Cindy.
[ ] Send Cindy only the production URL and the site password.
```
