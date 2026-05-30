# Web App Test Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Increase confidence in BioBloom backend, frontend, import, and end-to-end behavior with targeted regression tests.

**Architecture:** Add tests at trust boundaries: API payload validation, content asset path confinement, Markdown import edge cases, progress mapping, and browser workflows. Keep production changes limited to defects exposed by tests.

**Tech Stack:** Next.js route handlers, Vitest, Testing Library, Playwright, PostgreSQL import scripts.

---

### Task 1: Backend Route Boundaries

**Files:**
- Create: `web/src/__tests__/attempts-route.test.ts`
- Create: `web/src/__tests__/content-assets-route.test.ts`
- Modify if needed: `web/src/app/api/content-assets/[...path]/route.ts`

- [x] Add tests for invalid attempt payloads, unconfigured PostgreSQL, and attempt policy conflicts.
- [x] Add tests that content assets serve allowed images and reject path traversal.
- [x] Fix only route-boundary defects exposed by those tests.

### Task 2: Import And Mapping Edge Cases

**Files:**
- Modify: `web/src/__tests__/markdown-loader.test.ts`
- Modify: `web/src/__tests__/postgres-mapper.test.ts`

- [x] Add tests for official visual-choice synthesis and excluded answer-key statuses.
- [x] Add tests for parent timing/latest-attempt behavior across multiple students and same-timestamp attempts.

### Task 3: Frontend And End-To-End Workflows

**Files:**
- Modify: `web/src/__tests__/student-dashboard.test.tsx`
- Modify: `web/e2e/support/local-db.mjs`
- Create: `web/e2e/full-content.spec.mjs`

- [x] Add frontend tests for completed chapter status and wrong-question counts.
- [x] Add a Playwright full-content smoke test using the full import profile.
- [x] Keep existing light-profile e2e tests unchanged for fast interaction coverage.

### Task 4: Verification

- [x] Run focused failing tests before fixes.
- [x] Run focused passing tests after fixes.
- [x] Run `npm test -- --run`.
- [x] Run `npm run lint`.
- [x] Run `BIOBLOOM_SITE_PASSWORD=local-test npm run build`.
- [x] Run `npm run e2e`.
- [x] Commit and push the branch.
