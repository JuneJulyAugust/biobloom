# Parent and Admin Role Use Cases

Status: Product contract for the local BioBloom parent and admin experience.

The parent role helps Fang understand Cindy's readiness and review pressure. The
admin role supports local development cycles: clear data, re-import content, and
verify the app from a blank state.

## Core Invariants

- Parent progress is derived from Cindy's latest attempts, not from hard-coded UI state.
- A question counts as answered when Cindy has at least one attempt.
- A question is in the wrong-question queue only when Cindy's latest attempt is wrong.
- Weak concepts are derived from latest wrong attempts.
- Parent and admin workspaces are hidden until the matching local user signs in.
- If one login maps to multiple local roles, the app asks the user to choose a
  workspace instead of silently selecting one.
- Admin reset clears imported content and study attempts while preserving migrations.
- After reset, the app must not crash; it must show a recoverable empty-content state.

## Parent Use Cases

### 1. Open Parent Dashboard

1. Fang opens the app.
2. Fang signs in with `fang`, `Fang`, `fAng`, or an allowlisted email.
3. Fang sees Cindy as the linked student.

Acceptance criteria:

- Student content is not visible before sign-in.
- The parent workspace heading is visible.
- Cindy's name is visible.
- The dashboard shows answered, wrong-question queue, and coverage metrics.

### 2. Review Chapter Progress

1. Cindy has attempts across one or more chapters.
2. Fang opens the parent dashboard.
3. Fang reviews progress by chapter.

Acceptance criteria:

- Each imported chapter appears in the chapter progress table.
- Answered count is grouped by chapter.
- Wrong-question count is grouped by chapter.

### 3. Review Weak Concepts

1. Cindy has a latest wrong attempt for a question tagged with concepts.
2. Fang opens the parent dashboard.
3. Fang sees weak concepts in the watch list.

Acceptance criteria:

- The watch list includes concepts from latest wrong attempts.
- If Cindy later answers that question correctly, the concept leaves the watch list
  unless another latest wrong attempt still uses it.

### 4. Confirm Wrong Queue Follows Latest Attempt

1. Cindy answers a question incorrectly.
2. Fang sees the question counted in the wrong-question queue.
3. Cindy practices again and answers correctly.
4. Fang refreshes the dashboard.

Acceptance criteria:

- The answered count remains one for that question.
- The wrong-question queue decreases after the latest attempt becomes correct.
- The old wrong attempt remains in history but no longer drives the queue.

## Admin Use Cases

### 1. Open Admin Controls

1. Admin opens the app.
2. Admin signs in with `admin` or chooses Admin from the shared email workspace chooser.
3. Admin sees local database controls.

Acceptance criteria:

- Student and parent workspaces are not visible before admin sign-in.
- The admin workspace heading is visible.
- The imported chapter count is visible.
- The reset action is visible.

### 2. Clear Local Database

1. Admin clicks Clear local database.
2. The backend truncates content and study tables.
3. The app confirms the reset.

Acceptance criteria:

- `chapters`, `questions`, and `question_attempts` are empty.
- Migration bookkeeping remains intact.
- The next student page load shows the empty-content state.

### 3. Recover After Reset

1. A developer runs the import command.
2. Admin or student reloads the app.

Acceptance criteria:

- Imported chapter count returns to two for the current pilot content.
- Student study content is available again.

## End-to-End Test Matrix

| Use case | Test type |
| --- | --- |
| Parent opens dashboard | Browser E2E |
| Parent reviews chapter progress | Browser E2E plus database-seeded attempts |
| Parent reviews weak concepts | Browser E2E plus database-seeded attempts |
| Wrong queue follows latest attempt | Browser E2E plus database assertion |
| Admin opens controls | Browser E2E |
| Admin clears local database | Browser E2E plus database assertion |
| Recover after reset | Browser E2E plus import assertion |
