# Pillar 5 Phase 0 Local Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local, database-free BioBloom frontend prototype that runs on a Mac with mock study data and proves the core student and parent workflows.

**Implementation status:** Phase 0 prototype is implemented under `web/` with mock data, local role switching, student chapter study, authored-question practice, and parent progress. The checklist below records the original implementation sequence and verification commands.

**Architecture:** Add a `web/` Next.js App Router project beside the existing Python utilities. UI components read through a narrow mock study-data provider so the same shapes can later be backed by local Postgres or Supabase. No real auth, database, content sync, or deployment is included in Phase 0.

**Tech Stack:** Next.js App Router, TypeScript, React, CSS Modules/global CSS, Vitest, React Testing Library, lucide-react icons.

---

## File Structure

- Create `web/package.json` - npm scripts and frontend dependencies.
- Create `web/tsconfig.json` - TypeScript config with `@/*` alias.
- Create `web/next.config.ts` - minimal Next config.
- Create `web/vitest.config.ts` and `web/src/test/setup.ts` - unit/component test setup.
- Create `web/src/app/layout.tsx`, `web/src/app/page.tsx`, `web/src/app/globals.css` - app shell.
- Create `web/src/lib/study/types.ts` - portable frontend domain types.
- Create `web/src/lib/study/mock-data.ts` - deterministic mock/fixture-like data.
- Create `web/src/lib/study/mock-provider.ts` - mock implementation of the future data-provider contract.
- Create `web/src/lib/auth/mock-session.ts` - local role/session switcher data.
- Create `web/src/components/*` - focused UI components for dashboard, chapter, practice, parent view, and role switcher.
- Create `web/src/__tests__/*` - tests for provider behavior and key rendered workflows.

---

### Task 1: Scaffold Local Frontend Tooling

**Files:**
- Create: `web/package.json`
- Create: `web/tsconfig.json`
- Create: `web/next.config.ts`
- Create: `web/vitest.config.ts`
- Create: `web/src/test/setup.ts`
- Create: `web/src/app/layout.tsx`
- Create: `web/src/app/page.tsx`
- Create: `web/src/app/globals.css`

- [ ] **Step 1: Add frontend package/config files**

Create the minimal Next/Vitest project under `web/`. Configuration files are allowed before behavioral tests because the test runner must exist first.

- [ ] **Step 2: Install dependencies**

Run:

```bash
cd web
npm install
```

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 3: Add an initial smoke test**

Create `web/src/__tests__/home.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Page from '@/app/page'

describe('BioBloom home page', () => {
  it('renders the local prototype heading', () => {
    render(<Page />)

    expect(
      screen.getByRole('heading', { name: 'BioBloom' }),
    ).toBeInTheDocument()
  })
})
```

- [ ] **Step 4: Run test to verify it fails before the page exists**

Run:

```bash
cd web
npm test -- --run src/__tests__/home.test.tsx
```

Expected: FAIL because the page/component is not implemented yet.

- [ ] **Step 5: Implement minimal home page**

Create `web/src/app/page.tsx` with:

```tsx
export default function Page() {
  return <h1>BioBloom</h1>
}
```

- [ ] **Step 6: Run test to verify it passes**

Run:

```bash
cd web
npm test -- --run src/__tests__/home.test.tsx
```

Expected: PASS.

---

### Task 2: Define Study Data Contract and Mock Provider

**Files:**
- Create: `web/src/lib/study/types.ts`
- Create: `web/src/lib/study/mock-data.ts`
- Create: `web/src/lib/study/mock-provider.ts`
- Test: `web/src/__tests__/mock-provider.test.ts`

- [ ] **Step 1: Write failing provider tests**

Create `web/src/__tests__/mock-provider.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { mockStudyDataProvider } from '@/lib/study/mock-provider'

describe('mockStudyDataProvider', () => {
  it('returns visible chapters with progress summaries', async () => {
    const chapters = await mockStudyDataProvider.listChapters()

    expect(chapters.map((chapter) => chapter.id)).toEqual(['ch05', 'ch15'])
    expect(chapters[0].progress.authoredAnswered).toBeGreaterThan(0)
  })

  it('returns a chapter detail with authored and official questions', async () => {
    const chapter = await mockStudyDataProvider.getChapter('ch15')

    expect(chapter.title).toContain('Chromosomal Basis')
    expect(chapter.authoredQuestions).toHaveLength(2)
    expect(chapter.officialQuestions).toHaveLength(2)
  })

  it('returns parent progress for linked students', async () => {
    const progress = await mockStudyDataProvider.getParentProgress('parent-demo')

    expect(progress.students).toHaveLength(1)
    expect(progress.students[0].chapters.map((chapter) => chapter.chapterId)).toContain('ch05')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
cd web
npm test -- --run src/__tests__/mock-provider.test.ts
```

Expected: FAIL because provider files do not exist.

- [ ] **Step 3: Implement types, mock data, and provider**

Define only the fields needed by Phase 0: chapters, concepts, questions, choices,
hints, explanation sections, progress summaries, and parent progress.

- [ ] **Step 4: Run provider tests**

Run:

```bash
cd web
npm test -- --run src/__tests__/mock-provider.test.ts
```

Expected: PASS.

---

### Task 3: Build Student Dashboard and Chapter View

**Files:**
- Modify: `web/src/app/page.tsx`
- Create: `web/src/components/role-switcher.tsx`
- Create: `web/src/components/student-dashboard.tsx`
- Create: `web/src/components/chapter-study-panel.tsx`
- Create: `web/src/lib/auth/mock-session.ts`
- Test: `web/src/__tests__/student-workflow.test.tsx`

- [ ] **Step 1: Write failing render tests**

Create `web/src/__tests__/student-workflow.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Page from '@/app/page'

describe('student workflow', () => {
  it('shows chapter cards and opens a chapter study panel', async () => {
    const user = userEvent.setup()
    render(<Page />)

    expect(screen.getByRole('heading', { name: 'BioBloom' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Chapter 15/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Chapter 15/ }))

    expect(screen.getByRole('heading', { name: /Chromosomal Basis/ })).toBeInTheDocument()
    expect(screen.getByText(/Practice authored questions first/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
cd web
npm test -- --run src/__tests__/student-workflow.test.tsx
```

Expected: FAIL because dashboard components are not implemented.

- [ ] **Step 3: Implement dashboard and chapter panel**

Build a clean single-screen prototype with role switcher, chapter cards, selected
chapter overview, concept list, and progress summary. Use normal buttons for
interactions and keep state local.

- [ ] **Step 4: Run student workflow test**

Run:

```bash
cd web
npm test -- --run src/__tests__/student-workflow.test.tsx
```

Expected: PASS.

---

### Task 4: Build Practice Interaction

**Files:**
- Create: `web/src/components/practice-panel.tsx`
- Modify: `web/src/components/chapter-study-panel.tsx`
- Test: `web/src/__tests__/practice-flow.test.tsx`

- [ ] **Step 1: Write failing practice-flow test**

Create `web/src/__tests__/practice-flow.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Page from '@/app/page'

describe('practice flow', () => {
  it('reveals hints, accepts an answer, and shows explanation feedback', async () => {
    const user = userEvent.setup()
    render(<Page />)

    await user.click(screen.getByRole('button', { name: /Chapter 15/ }))
    await user.click(screen.getByRole('button', { name: /Start authored practice/ }))
    await user.click(screen.getByRole('button', { name: /Show hint/ }))

    expect(screen.getByText(/Orient/)).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /X-linked recessive/ }))
    await user.click(screen.getByRole('button', { name: /Submit answer/ }))

    expect(screen.getByText(/Correct/)).toBeInTheDocument()
    expect(screen.getByText(/Read more/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
cd web
npm test -- --run src/__tests__/practice-flow.test.tsx
```

Expected: FAIL because practice interaction is not implemented.

- [ ] **Step 3: Implement practice panel**

Support authored/official question modes, one-at-a-time hints, radio choices,
submission, correctness feedback, and explanation sections. Persist attempts only
in local React state for Phase 0.

- [ ] **Step 4: Run practice-flow test**

Run:

```bash
cd web
npm test -- --run src/__tests__/practice-flow.test.tsx
```

Expected: PASS.

---

### Task 5: Build Parent Progress View

**Files:**
- Create: `web/src/components/parent-progress.tsx`
- Modify: `web/src/app/page.tsx`
- Test: `web/src/__tests__/parent-view.test.tsx`

- [ ] **Step 1: Write failing parent-view test**

Create `web/src/__tests__/parent-view.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Page from '@/app/page'

describe('parent view', () => {
  it('switches to parent view and shows student progress', async () => {
    const user = userEvent.setup()
    render(<Page />)

    await user.click(screen.getByRole('button', { name: /Parent/ }))

    expect(screen.getByRole('heading', { name: /Parent Progress/ })).toBeInTheDocument()
    expect(screen.getByText(/Wrong-question queue/)).toBeInTheDocument()
    expect(screen.getByText(/Cindy/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
cd web
npm test -- --run src/__tests__/parent-view.test.tsx
```

Expected: FAIL because parent view is not implemented.

- [ ] **Step 3: Implement parent progress view**

Show linked student, chapter progress, weak concepts, wrong-question queue count,
and recent activity from mock data.

- [ ] **Step 4: Run parent-view test**

Run:

```bash
cd web
npm test -- --run src/__tests__/parent-view.test.tsx
```

Expected: PASS.

---

### Task 6: Phase 0 Verification and Local Run

**Files:**
- Modify as needed only for failing verification.

- [ ] **Step 1: Run all frontend tests**

Run:

```bash
cd web
npm test -- --run
```

Expected: PASS.

- [ ] **Step 2: Run production build**

Run:

```bash
cd web
npm run build
```

Expected: PASS.

- [ ] **Step 3: Start local development server**

Run:

```bash
cd web
npm run dev
```

Expected: app starts at `http://localhost:3000` or the next available port.

- [ ] **Step 4: Report Phase 0 status**

Report the URL, tests/build result, and any remaining limitations. Do not claim
database/auth/content sync exists; Phase 0 is mock/local frontend only.
