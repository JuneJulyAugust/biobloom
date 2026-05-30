# Pillar 5 Local PostgreSQL Import Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Run the BioBloom web app locally against PostgreSQL data imported from the real ch05 and ch15 Markdown question files.

**Architecture:** Keep Markdown parsing as one source of truth, then use it for both frontend fixtures and database import. Store chapters, questions, choices, hints, explanations, and rich analysis sections in normalized PostgreSQL tables. Let the Next.js page load from PostgreSQL when `BIOBLOOM_DATA_SOURCE=postgres` is set, with the current mock data as a fallback.

**Tech Stack:** Next.js App Router, React, TypeScript, Vitest, PostgreSQL, `pg`, Node.js migration/import scripts.

---

### Task 1: Shared Markdown Content Loader

**Files:**
- Create: `web/scripts/lib/study-content-from-markdown.mjs`
- Modify: `web/scripts/sync-markdown-fixtures.mjs`
- Test: `web/src/__tests__/markdown-loader.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest'

describe('Markdown study content loader', () => {
  it('loads ch05 and ch15 questions with rich analysis from Markdown', async () => {
    const { loadStudyContentFromMarkdown } = await import('../../scripts/lib/study-content-from-markdown.mjs')
    const content = await loadStudyContentFromMarkdown()

    expect(content.chapters.map((chapter) => chapter.id)).toEqual(['ch05', 'ch15'])
    expect(content.questions.filter((question) => question.chapterId === 'ch05')).toHaveLength(67)
    expect(content.questions.filter((question) => question.chapterId === 'ch15')).toHaveLength(69)
    expect(content.questions.find((question) => question.id === 'ch15-AQ001')?.analysis.whatYouNeedToKnow).toContain(
      'Fathers pass their X chromosome to daughters, not sons.',
    )
  })
})
```

- [ ] **Step 2: Verify it fails**

Run: `npm test -- --run markdown-loader`

Expected: fails because `scripts/lib/study-content-from-markdown.mjs` does not exist.

- [ ] **Step 3: Extract the existing parser**

Move the parser logic from `web/scripts/sync-markdown-fixtures.mjs` into `web/scripts/lib/study-content-from-markdown.mjs`. Export `loadStudyContentFromMarkdown()` returning:

```ts
type LoadedStudyContent = {
  chapters: Array<{ id: string; number: number; title: string; focus: string }>
  questions: Array<StudyQuestion & { chapterId: string; sourceOrder: number }>
}
```

- [ ] **Step 4: Reuse the loader for fixture generation**

Update `web/scripts/sync-markdown-fixtures.mjs` so it imports `loadStudyContentFromMarkdown()` and renders the same generated TypeScript constants as before.

- [ ] **Step 5: Verify**

Run:

```bash
npm run sync:mock-data
npm test -- --run markdown-loader mock-provider
```

Expected: all tests pass, and generated fixture counts remain ch05 = 67, ch15 = 69.

### Task 2: PostgreSQL Schema and Import Scripts

**Files:**
- Create: `web/db/migrations/001_study_content.sql`
- Create: `web/scripts/db/apply-migrations.mjs`
- Create: `web/scripts/db/import-markdown-study-content.mjs`
- Modify: `web/package.json`
- Modify: `web/README.md`

- [ ] **Step 1: Add schema**

Create tables for `chapters`, `questions`, `question_choices`, `question_hints`, and `question_analysis_sections`. Store explanation text on `questions`; store analysis section items as `jsonb`.

- [ ] **Step 2: Add migration script**

`web/scripts/db/apply-migrations.mjs` should read `DATABASE_URL`, connect with `pg`, and apply all `.sql` files in `web/db/migrations` in filename order.

- [ ] **Step 3: Add import script**

`web/scripts/db/import-markdown-study-content.mjs` should call `loadStudyContentFromMarkdown()`, upsert ch05/ch15 chapters and questions, replace child rows for imported questions, and print imported chapter/question counts.

- [ ] **Step 4: Add npm scripts**

Add:

```json
{
  "db:migrate": "node scripts/db/apply-migrations.mjs",
  "db:import": "node scripts/db/import-markdown-study-content.mjs"
}
```

- [ ] **Step 5: Verify with local PostgreSQL**

Run:

```bash
createdb biobloom_dev
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:migrate
DATABASE_URL=postgres://localhost/biobloom_dev npm run db:import
psql postgres://localhost/biobloom_dev -c "select chapter_id, count(*) from questions group by chapter_id order by chapter_id;"
```

Expected rows: `ch05 | 67`, `ch15 | 69`.

### Task 3: PostgreSQL-Backed App Data

**Files:**
- Create: `web/src/lib/study/postgres-study-data.ts`
- Create: `web/src/lib/study/load-study-app-data.ts`
- Create: `web/src/components/app-shell.tsx`
- Modify: `web/src/app/page.tsx`
- Test: `web/src/__tests__/postgres-mapper.test.ts`

- [ ] **Step 1: Write mapper tests**

Test that raw database rows reconstruct a `StudyQuestion` with choices, hints, explanation, and analysis sections.

- [ ] **Step 2: Add DB loader**

Implement `loadPostgresStudyAppData(databaseUrl)` to return `ChapterDetail[]` and `ParentProgress`.

- [ ] **Step 3: Split client shell from server page**

Move the current client state in `web/src/app/page.tsx` into `web/src/components/app-shell.tsx`. Make `page.tsx` an async server component that calls `loadStudyAppData()`.

- [ ] **Step 4: Add environment switch**

Use PostgreSQL only when:

```bash
BIOBLOOM_DATA_SOURCE=postgres
DATABASE_URL=postgres://localhost/biobloom_dev
```

Otherwise load the current mock data.

- [ ] **Step 5: Verify full app**

Run:

```bash
BIOBLOOM_DATA_SOURCE=postgres DATABASE_URL=postgres://localhost/biobloom_dev npm run build
BIOBLOOM_DATA_SOURCE=postgres DATABASE_URL=postgres://localhost/biobloom_dev npm run dev
```

Expected: the app renders ch05/ch15 from PostgreSQL, including 67/69 question counts and rich analysis after submission.

