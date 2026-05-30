# Pillar 5 Study Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add rendered chapter study-guide content for essentials, concepts, and misconceptions, and link question analysis `Read more` items to concept pages students can open in another tab.

**Architecture:** Markdown remains the source of truth in `wiki/campbell-12e`. The loader parses only document metadata, stable identifiers, summaries, and wiki-style links, then the app renders the Markdown through the existing `MarkdownContent` component. Questions continue storing concept IDs in `readMore`; the UI resolves those IDs against the chapter study-guide documents to build links.

**Tech Stack:** Next.js 16, React 19, TypeScript, Vitest, React Testing Library, PostgreSQL migrations, `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`.

---

### Task 1: Parse Study-Guide Markdown

**Files:**
- Modify: `web/scripts/lib/study-content-from-markdown.mjs`
- Test: `web/src/__tests__/markdown-loader.test.ts`

- [ ] **Step 1: Write failing loader tests**

Add tests proving `loadStudyContentFromMarkdown({ chapterIds: ['ch05'] })` returns one essentials document, one misconceptions document, all concept Markdown documents, and no figure Markdown documents. Assert that the `ch05/protein-structure-levels` concept preserves Markdown body text and exposes a title.

- [ ] **Step 2: Run red test**

Run: `npm test -- src/__tests__/markdown-loader.test.ts`

Expected: FAIL because chapter study-guide fields do not exist yet.

- [ ] **Step 3: Implement minimal parser**

Add `parseChapterStudyGuide`, `parseChapterDocument`, `stripFrontMatter`, and `summaryFromMarkdown`. Return `studyGuide: { essentials, concepts, misconceptions }` on each loaded chapter. Preserve full Markdown, skip `figures/`, and use IDs like `ch05/essentials`, `ch05/protein-structure-levels`, and `ch05/misconceptions`.

- [ ] **Step 4: Run green test**

Run: `npm test -- src/__tests__/markdown-loader.test.ts`

Expected: PASS.

### Task 2: Add App Types and Postgres Persistence

**Files:**
- Modify: `web/src/lib/study/types.ts`
- Modify: `web/scripts/db/import-markdown-study-content.mjs`
- Modify: `web/src/lib/study/postgres-study-data.ts`
- Create: `web/db/migrations/004_chapter_study_documents.sql`
- Test: `web/src/__tests__/postgres-mapper.test.ts`
- Test: `web/src/__tests__/postgres-study-data-loader.test.ts`

- [ ] **Step 1: Write failing mapper tests**

Add tests proving a chapter row plus document rows maps into `chapter.studyGuide`, and that concept IDs can be resolved by the UI without depending on question text.

- [ ] **Step 2: Run red tests**

Run: `npm test -- src/__tests__/postgres-mapper.test.ts src/__tests__/postgres-study-data-loader.test.ts`

Expected: FAIL because document rows and `studyGuide` do not exist.

- [ ] **Step 3: Implement storage shape**

Add `ChapterStudyDocument`, `ChapterStudyGuide`, and `ChapterDetail.studyGuide`. Create `chapter_study_documents` with `chapter_id`, `document_id`, `kind`, `title`, `summary`, `body_markdown`, and `position`. Import documents after chapters and load them in `loadPostgresStudyAppData`.

- [ ] **Step 4: Run green tests**

Run: `npm test -- src/__tests__/postgres-mapper.test.ts src/__tests__/postgres-study-data-loader.test.ts`

Expected: PASS.

### Task 3: Add Study-Guide UI and Dedicated URLs

**Files:**
- Modify: `web/src/app/page.tsx`
- Modify: `web/src/components/app-shell.tsx`
- Modify: `web/src/components/student-study-workspace.tsx`
- Modify: `web/src/app/globals.css`
- Test: `web/src/__tests__/student-workspace-edges.test.tsx`

- [ ] **Step 1: Write failing UI tests**

Add tests proving a chapter can open a `Study guide` view; `?chapter=ch05&guide=ch05/protein-structure-levels` selects the matching concept; and the guide renders Markdown headings from the stored body.

- [ ] **Step 2: Run red test**

Run: `npm test -- src/__tests__/student-workspace-edges.test.tsx`

Expected: FAIL because guide route parameters and view mode do not exist.

- [ ] **Step 3: Implement guide view**

Add `initialGuideId`, view mode `guide`, a `Study guide` control, URL replacement for `chapter` plus `guide`, and a `ChapterStudyGuideView` component with tabs for essentials, concepts, and misconceptions. Render the selected document with `MarkdownContent`.

- [ ] **Step 4: Add responsive styling**

Add CSS for the guide layout: compact navigation, readable article width, no nested card stacks, mobile single-column behavior, and typography compatible with long Markdown.

- [ ] **Step 5: Run green test**

Run: `npm test -- src/__tests__/student-workspace-edges.test.tsx`

Expected: PASS.

### Task 4: Link Question Analysis Read More

**Files:**
- Modify: `web/src/components/student-study-workspace.tsx`
- Test: `web/src/__tests__/practice-flow.test.tsx`

- [ ] **Step 1: Write failing link test**

Update the practice flow test to assert that a full-analysis `Read more` item is an anchor whose `href` includes `chapter=ch05&guide=ch05%2Fprotein-structure-levels` and whose `target` is `_blank`.

- [ ] **Step 2: Run red test**

Run: `npm test -- src/__tests__/practice-flow.test.tsx`

Expected: FAIL because `Read more` items are plain text.

- [ ] **Step 3: Implement concept links**

Build a chapter-local document lookup by ID. Render known `Read more` IDs as anchors with `target="_blank"` and `rel="noreferrer"`; render unknown items as text.

- [ ] **Step 4: Run green test**

Run: `npm test -- src/__tests__/practice-flow.test.tsx`

Expected: PASS.

### Task 5: Verification

**Files:**
- Existing tests and build checks only.

- [ ] **Step 1: Run focused tests**

Run: `npm test -- src/__tests__/markdown-loader.test.ts src/__tests__/postgres-mapper.test.ts src/__tests__/postgres-study-data-loader.test.ts src/__tests__/student-workspace-edges.test.tsx src/__tests__/practice-flow.test.tsx`

Expected: PASS.

- [ ] **Step 2: Run lint**

Run: `npm run lint`

Expected: PASS.

- [ ] **Step 3: Run build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 4: Manual UI check**

Run: `npm run dev`, open the student app, sign in as Cindy, open Chapter 5, submit a correct answer, verify `Read more` opens the guide concept in a new tab, and verify the guide tabs render essentials, concepts, and misconceptions.
