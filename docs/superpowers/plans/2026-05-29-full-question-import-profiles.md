# Full Question Import Profiles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add lightweight and full PostgreSQL import profiles and bind local dev servers to `0.0.0.0`.

**Architecture:** Keep the existing importer and schema. Move profile/env parsing into a small testable module, extend the Markdown loader to discover all chapter directories only when explicitly requested, and add package scripts for light/full databases.

**Tech Stack:** Node.js import scripts, Next.js, PostgreSQL, Vitest.

---

### Task 1: Import Profile Parser

**Files:**
- Create: `web/scripts/lib/import-profile.mjs`
- Test: `web/src/__tests__/import-profile.test.ts`

- [x] Write failing tests for `light`, `full`, explicit overrides, and invalid limits.
- [x] Implement profile parsing as a pure function.
- [x] Wire the database importer to use the parser.

### Task 2: Full Chapter Discovery

**Files:**
- Modify: `web/scripts/lib/study-content-from-markdown.mjs`
- Test: `web/src/__tests__/markdown-loader.test.ts`

- [x] Write a failing test that `chapterIds: 'all'` discovers 56 chapters.
- [x] Discover chapter metadata from Campbell chapter index files.
- [x] Keep default loader behavior scoped to the lightweight ch05/ch15 fixture set.

### Task 3: Local Scripts And Docs

**Files:**
- Modify: `web/package.json`
- Modify: `web/README.md`
- Test: `web/src/__tests__/deployment-scripts.test.ts`

- [x] Add scripts for light/full import, bootstrap, and dev server startup.
- [x] Set local dev/start scripts to bind to `0.0.0.0`.
- [x] Document light/full database creation and startup.

### Task 4: Verification

- [x] Run focused importer tests.
- [x] Run full web unit tests.
- [x] Run lint.
- [x] Run build.
- [x] Bootstrap a light database and verify counts.
- [x] Bootstrap a full database and verify counts.
- [x] Commit and push the branch.
