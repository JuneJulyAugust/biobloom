# Study System Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add BioBloom branding, a more focused student practice screen, parent timing insight, and safer scoped admin deletes.

**Architecture:** Keep the existing Next.js client/server split. Derive timing from existing question attempts, add a narrow scoped admin reset API, and keep layout changes inside the existing role components.

**Tech Stack:** Next.js App Router, React, TypeScript, PostgreSQL, Vitest, Testing Library, Playwright.

---

### Task 1: Branding And Identity

**Files:**
- Create: `web/src/components/brand.tsx`
- Create: `web/src/app/icon.svg`
- Modify: `web/src/components/app-shell.tsx`
- Modify: `web/src/components/local-login.tsx`
- Modify: `web/src/app/globals.css`

- [x] Add a BioBloom logo component and deterministic role avatars.
- [x] Add an SVG app icon for favicon support.
- [x] Use logo and avatars in login and signed-in header.

### Task 2: Student Focused Practice Layout

**Files:**
- Modify: `web/src/components/student-study-workspace.tsx`
- Modify: `web/src/app/globals.css`
- Test: `web/src/__tests__/student-workspace-polish.test.tsx`

- [x] Add failing tests for compact progress/timer surfaces.
- [x] Derive chapter timing from existing attempts.
- [x] Move submit/retry actions into a sticky answer panel.
- [x] Simplify practice controls to essential chapter progress, wrong count, and elapsed time.

### Task 3: Parent Timing Dashboard

**Files:**
- Modify: `web/src/lib/study/types.ts`
- Modify: `web/src/lib/study/postgres-study-data.ts`
- Modify: `web/src/lib/study/mock-data.ts`
- Modify: `web/src/components/parent-progress.tsx`
- Test: `web/src/__tests__/parent-view.test.tsx`
- Test: `web/src/__tests__/postgres-mapper.test.ts`

- [x] Extend parent chapter progress with first/latest attempt timestamps and elapsed seconds.
- [x] Render a parent table with dates, elapsed time, completion status, and review pressure.
- [x] Preserve weak concept and recent activity behavior.

### Task 4: Scoped Admin Deletes

**Files:**
- Modify: `web/src/lib/study/postgres-actions.ts`
- Modify: `web/src/app/api/admin/reset/route.ts`
- Modify: `web/src/components/admin-panel.tsx`
- Test: `web/src/__tests__/admin-panel.test.tsx`
- Test: `web/src/__tests__/admin-reset-route.test.ts`

- [x] Add failing tests for confirmation and scoped reset payloads.
- [x] Add reset scopes: study, questions, all.
- [x] Confirm destructive actions before posting.
- [x] Show clearer admin counts and consequences.

### Task 5: Verification

- [x] Run focused tests for changed components and routes.
- [x] Run full unit tests.
- [x] Run lint.
- [x] Run production build.
- [x] Run browser or Playwright smoke checks.
- [x] Run full Playwright end-to-end tests.
- [ ] Commit and push the branch.
