# Pillar 5 Vercel Deployment Operations Plan

Goal: set up a simple hosted pilot with one Vercel project, one dev Preview
deployment, one Production deployment, and optional Vercel deploy-hook buttons.

Invariant: finish dev before production. Preview uses the dev database and light
data. Production uses the production database and full import.

## Files

- Modify: `web/DEPLOYMENT.md`
- Modify: `web/README.md`
- Modify: `web/src/__tests__/deployment-scripts.test.ts`
- Create: `web/vercel.json`
- Reference: `docs/superpowers/specs/2026-05-30-pillar5-vercel-deployment-operations-design.md`

## Task 1: Make the Runbook Executable

- [ ] Document that all app commands run from `web/`.
- [ ] Document quoted Supabase pooler URLs:

```bash
DEV_DATABASE_URL='postgresql://postgres.<project-ref>:<password>@<pooler-host>:6543/postgres?sslmode=require&uselibpqcompat=true'
PROD_DATABASE_URL='postgresql://postgres.<project-ref>:<password>@<pooler-host>:6543/postgres?sslmode=require&uselibpqcompat=true'
```

- [ ] Document dev bootstrap:

```bash
DATABASE_URL="$DEV_DATABASE_URL" npm run db:bootstrap
```

- [ ] Document production bootstrap:

```bash
DATABASE_URL="$PROD_DATABASE_URL" \
  BIOBLOOM_IMPORT_PROFILE=full \
  npm run db:bootstrap
```

- [ ] Document deploy checks with `BIOBLOOM_DATA_SOURCE=postgres` and
  `BIOBLOOM_SITE_PASSWORD`.

Verification:

- Dev is described as light import: Chapter 5 plus Chapter 15 sample.
- Production is described as full import.
- No production step says to import Chapter 5 only.
- No command exposes a real database password.

## Task 2: Create or Confirm the Dev Branch

- [ ] Check whether local `dev` exists:

```bash
git branch --list dev
```

- [ ] If missing and local `main` is up to date, create and push `dev`:

```bash
git branch dev main
git push -u origin dev
```

Verification:

- `dev` exists on GitHub before configuring Preview dev.
- The feature branch remains `codex/pillar-5-vercel-deployment`.

## Task 3: Fix the Vercel Output Contract

- [ ] Add `web/vercel.json`:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs"
}
```

- [ ] In `web/DEPLOYMENT.md`, set the Vercel project to:

```text
Framework Preset: Next.js
Root directory: web
Install command: npm install
Build command: npm run build
Output Directory: empty / framework default
Production branch: main
```

Verification:

- Vercel does not look for an Output Directory named `public`.
- Production deployments come from `main`.

## Task 4: Finish Dev First

- [ ] Create Supabase project `biobloom-dev`.
- [ ] Save `DEV_DATABASE_URL` with `sslmode=require&uselibpqcompat=true`.
- [ ] Bootstrap dev:

```bash
DATABASE_URL="$DEV_DATABASE_URL" npm run db:bootstrap
```

- [ ] Verify dev:

```bash
DATABASE_URL="$DEV_DATABASE_URL" \
  BIOBLOOM_DATA_SOURCE=postgres \
  BIOBLOOM_SITE_PASSWORD="$SITE_PASSWORD" \
  npm run deploy:check
```

- [ ] Create one Vercel project named `biobloom`.
- [ ] Assign a Preview domain such as `biobloom-dev.vercel.app` to branch `dev`.
- [ ] Set Preview environment variables:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<DEV_DATABASE_URL>
BIOBLOOM_SITE_PASSWORD=<SITE_PASSWORD>
BIOBLOOM_ENABLE_ADMIN_RESET=true
```

- [ ] Keep Preview Branch Tracking disabled for the first setup, unless automatic
  deployments for all non-`main` preview branches are desired.
- [ ] Create deploy hook `deploy-dev-latest` for branch `dev`.
- [ ] Trigger the hook and smoke test site password, `cindy`, `fang`, and
  dev-only admin reset.

Verification:

- Dev deploy passes before any production setup begins.
- Dev database contains light data only.
- The dev deployment log says branch `dev`.

## Task 5: Then Finish Production

- [ ] Create Supabase project `biobloom-prod`.
- [ ] Save `PROD_DATABASE_URL` with `sslmode=require&uselibpqcompat=true`.
- [ ] Bootstrap production:

```bash
DATABASE_URL="$PROD_DATABASE_URL" \
  BIOBLOOM_IMPORT_PROFILE=full \
  npm run db:bootstrap
```

- [ ] Verify production:

```bash
DATABASE_URL="$PROD_DATABASE_URL" \
  BIOBLOOM_DATA_SOURCE=postgres \
  BIOBLOOM_SITE_PASSWORD="$SITE_PASSWORD" \
  npm run deploy:check
```

- [ ] In the same Vercel project, confirm Production Branch Tracking is `main`.
- [ ] Set Production environment variables:

```text
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=<PROD_DATABASE_URL>
BIOBLOOM_SITE_PASSWORD=<SITE_PASSWORD>
```

- [ ] Leave `BIOBLOOM_ENABLE_ADMIN_RESET` unset in Production.
- [ ] Smoke test site password and `cindy`; do not clear production data.

Verification:

- Production deploys from `main`.
- Production database contains the full import.
- Admin reset is unavailable in production.

## Task 6: Add Simple Redeploy Buttons

- [ ] In the `biobloom` Vercel project, create deploy hook `deploy-dev-latest`
  for branch `dev`.
- [ ] Optionally create deploy hook `deploy-prod-latest` for branch `main`.
- [ ] Save hook URLs in the password manager only.
- [ ] Use the dev hook first:

```bash
curl -X POST 'DEV_VERCEL_DEPLOY_HOOK_URL_HERE'
```

- [ ] Use the production hook only after dev smoke testing:

```bash
curl -X POST 'PROD_VERCEL_DEPLOY_HOOK_URL_HERE'
```

Verification:

- Hook URLs trigger deployments for their configured branch.
- Hook URLs are never committed.

## Task 7: Defer GitHub Button Workflow

Do not add a GitHub Actions `workflow_dispatch` deploy button in the first
setup. Vercel already deploys Production from Git, and deploy hooks cover manual
Preview redeploys. Add GitHub Actions later only if the deploy-hook bookmark or
shortcut feels insufficient.

## Final Verification

Run from `web/`:

```bash
npm test -- --run src/__tests__/deployment-scripts.test.ts
npm run lint
BIOBLOOM_SITE_PASSWORD=local-test npm run build
```

Run from the repository root:

```bash
git diff --check
rg -n 'TA''IC|uqhaivgdsgokwf''hipref|83''84|d''wem|12''13' web/DEPLOYMENT.md web/README.md docs/superpowers
```

Expected:

- Tests, lint, build, and whitespace check pass.
- Secret scan prints no matches.
