# Student Chapter Dashboard Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the student's first screen a chapter progress dashboard, then let
the student enter chapter practice from that dashboard.

**Architecture:** Keep all logic inside the existing student workspace component
because the change uses the same chapter/question/attempt state. Add small pure
helpers for chapter metrics so tests and rendering share one invariant. Keep the
existing practice and chapter summary flow unchanged after a chapter is selected.

**Tech Stack:** React, TypeScript, Next.js App Router, Testing Library, Vitest,
CSS.

---

### Task 1: Dashboard-First Student Flow

**Files:**
- Modify: `web/src/components/student-study-workspace.tsx`
- Test: `web/src/__tests__/student-dashboard.test.tsx`

- [x] Write failing tests for dashboard-first rendering and chapter selection.
- [x] Verify tests fail because the dashboard does not exist.
- [x] Add chapter metric helpers and a dashboard view mode.
- [x] Render all chapters in a progress table.
- [x] Add a "Back to all chapters" action from practice.
- [x] Verify focused tests pass.

### Task 2: Visual Refinement

**Files:**
- Modify: `web/src/app/globals.css`
- Test: `web/src/__tests__/student-dashboard.test.tsx`

- [x] Refine the cream/matcha color variables.
- [x] Add dashboard table, progress bar, and action styles.
- [x] Keep mobile layout readable with stacked dashboard rows and practice controls.
- [x] Verify tests and browser smoke pass.

### Task 3: Full Verification

**Commands:**

```bash
cd web
npm test -- --run
npm run lint
BIOBLOOM_SITE_PASSWORD=local-test npm run build
```

Expected:

- unit/component tests pass,
- lint passes,
- build passes,
- browser smoke confirms dashboard -> practice navigation.
