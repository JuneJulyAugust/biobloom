# Pillar 5 Phase 3 Vercel and Supabase Deployment Plan

> **For agentic workers:** implement this plan with small verified steps. Keep
> production private, avoid destructive production database operations, and update
> `web/DEPLOYMENT.md` whenever an operational step changes.

**Goal:** Prepare BioBloom for a two-site hosted pilot: one production site for
Cindy and one dev site for Fang's testing.

**Success Criteria:**

- The repository contains a clear deployment runbook.
- The app can run on Vercel against Supabase PostgreSQL.
- The production app fails closed if the site password is missing.
- The admin reset endpoint is disabled unless explicitly enabled.
- A local deploy check verifies schema, content, and required deployment env vars.
- Tests, lint, build, and database-backed browser tests pass locally before the PR
  is considered ready to deploy.

## Architecture Decision

Use two Vercel projects and two Supabase projects:

- `biobloom-study-prod` -> `main` branch -> `biobloom-prod` database.
- `biobloom-study-dev` -> `dev` branch -> `biobloom-dev` database.

This is simpler and safer than one Vercel project with environment overrides,
because Fang can test content import, reset data, and run destructive admin flows
without touching Cindy's production attempts.

## Task 1: Deployment Safety Gates

Files:

- `web/src/lib/auth/site-access.ts`
- `web/src/middleware.ts`
- `web/src/app/site-access/page.tsx`
- `web/src/app/api/site-access/route.ts`
- `web/src/app/api/admin/reset/route.ts`
- `web/src/__tests__/site-access.test.ts`
- `web/src/__tests__/admin-reset-route.test.ts`

Steps:

- [x] Add a site-password gate that is disabled for ordinary local development.
- [x] Fail closed on Vercel/PostgreSQL deployments without
  `BIOBLOOM_SITE_PASSWORD`.
- [x] Protect app pages, study APIs, and content assets.
- [x] Keep `/site-access` and `/api/site-access` public so users can unlock the
  site.
- [x] Gate admin reset behind `BIOBLOOM_ENABLE_ADMIN_RESET=true`.
- [x] Verify with focused tests.

## Task 2: Deployment Scripts

Files:

- `web/package.json`
- `web/scripts/deploy/check-deployment.mjs`
- `web/src/__tests__/deployment-scripts.test.ts`

Steps:

- [x] Add `npm run db:bootstrap` as the one-command database migration and import.
- [x] Add `npm run deploy:check`.
- [x] Require `BIOBLOOM_DATA_SOURCE=postgres`.
- [x] Require `DATABASE_URL`.
- [x] Require `BIOBLOOM_SITE_PASSWORD`.
- [x] Check required study tables.
- [x] Check that chapters, questions, choices, and migrations are present.
- [x] Print counts for inspection.

## Task 3: Operator Documentation

Files:

- `web/DEPLOYMENT.md`
- `web/README.md`
- `docs/superpowers/specs/2026-05-29-pillar5-phase3-deployment-design.md`

Steps:

- [x] Document the Vercel/Supabase facts that drive the design.
- [x] Document account creation and project setup.
- [x] Document two Vercel project setup.
- [x] Document two Supabase project setup.
- [x] Document environment variables.
- [x] Document database bootstrap commands.
- [x] Document first-deploy smoke tests.
- [x] Document rollback, export, and self-hosting paths.

## Task 4: Local Verification

Commands:

```bash
cd web
npm test -- --run
npm run lint
BIOBLOOM_SITE_PASSWORD=local-test npm run build
DATABASE_URL=postgres://localhost/biobloom_dev BIOBLOOM_DATA_SOURCE=postgres BIOBLOOM_SITE_PASSWORD=local-test npm run deploy:check
npm run e2e
```

Expected:

- Unit/component tests pass.
- Lint passes.
- Production build passes with the site gate compiled.
- Deploy check prints database counts.
- End-to-end tests pass against local PostgreSQL.

## Task 5: Deployment Morning Checklist

Fang runs these from the detailed runbook:

- [ ] Create/login to Vercel account.
- [ ] Create/login to Supabase account.
- [ ] Create Supabase project `biobloom-prod`.
- [ ] Create Supabase project `biobloom-dev`.
- [ ] Save both database passwords in a password manager.
- [ ] Copy each project's transaction pooler connection string.
- [ ] Bootstrap dev database.
- [ ] Bootstrap production database with Chapter 5 only.
- [ ] Run deploy checks for both databases.
- [ ] Create Vercel project `biobloom-study-dev` with root directory `web`.
- [ ] Create Vercel project `biobloom-study-prod` with root directory `web`.
- [ ] Set project-specific environment variables.
- [ ] Deploy dev first.
- [ ] Smoke test dev.
- [ ] Deploy production.
- [ ] Smoke test production with Cindy login.

## Guardrails

- Never set `BIOBLOOM_ENABLE_ADMIN_RESET=true` in production.
- Never point the dev Vercel project at the production Supabase database.
- Never paste a database password into source files or documentation.
- Use the app-level site password even though Cindy/Fang local role selection still
  exists.
- Apply the site password to Vercel Preview too; checked-in mock content should
  not be casually browsable from preview URLs.
- If deploy check fails, do not deploy that environment until schema/content/env
  problems are fixed.
