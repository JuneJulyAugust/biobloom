# Pillar 5 Backend Use Cases

Status: Implementation guide for the local PostgreSQL backend milestone.

## Assumptions

- Local development uses a mock sign-in adapter until real authentication is added.
- Cindy maps to `student-demo`; Fang maps to `parent-demo`; Admin maps to `admin-demo`.
- The repository Markdown remains the authoring source of truth.
- PostgreSQL is the local serving database.
- The first backend milestone should be useful locally before any hosted deployment work.

## Use Cases

### Student Practices a Question

1. Cindy opens the app.
2. Cindy signs in with her local alias or email.
3. Cindy selects a chapter and a question.
4. The app renders the question prompt, answer choices, tables, and figures from database content.
5. Cindy selects one or more choices.
6. Cindy submits the answer.
7. The backend records an immutable attempt with selected choices, correctness, and timestamp.
8. The app shows the submitted state and the real analysis.

Expected behavior:

- The submitted answer is locked for the current attempt.
- Cindy can click "Practice again" to create a new attempt without deleting the previous attempt.
- The latest attempt controls the visible submitted state when Cindy revisits a question.

### Student Revisits an Already Submitted Question

1. Cindy reloads the app or returns to a previously submitted question.
2. The app loads the latest attempt for that question.
3. The selected choices are shown, inputs are disabled, and the analysis is visible.

Expected behavior:

- A previously submitted question stays submitted across reloads.
- A new practice attempt is allowed only after Cindy explicitly starts again.
- Attempt history remains available for parent analysis.

### Parent Reviews Progress

1. Fang signs in to the parent view.
2. The app summarizes Cindy's progress by chapter.
3. Fang sees answered totals and wrong-question queue counts.
4. Fang sees weak concepts derived from the latest incorrect attempts.

Expected behavior:

- Answered count means the student has at least one attempt for that question.
- Wrong-question queue means the latest attempt for that question is incorrect.
- If Cindy later answers the same question correctly, it leaves the wrong-question queue.

### Admin Clears Local Data

1. Admin signs in to the admin view.
2. Admin clicks the reset action.
3. The backend clears imported content tables and study progress tables.
4. The app reports that the local database is empty.

Expected behavior:

- SQL migration bookkeeping is preserved.
- Content can be imported again with `npm run db:import`.
- This reset is local-development functionality, not production user management.

### Developer Imports Markdown Content

1. A developer runs migrations.
2. A developer runs the Markdown import command.
3. The importer validates question ids, answer keys, duplicate choices, and content structure.
4. The importer writes normalized text and original Markdown to PostgreSQL.

Expected behavior:

- Tables in prompts remain tables.
- Figure image links are rewritten to app asset URLs.
- Clean text remains available for labels, search, summaries, and tests.
- Import is idempotent and safe to run repeatedly.

## Current Scope

Included now:

- ch05/ch15 content import into local PostgreSQL.
- Markdown table and figure preservation for question prompts and choices.
- Student attempt persistence for the local Cindy profile.
- Parent progress derived from attempts.
- Admin reset endpoint and local admin panel.
- Mock local sign-in for Cindy, Fang, and Admin.

Deferred:

- Real authentication.
- Server-enforced authorization checks beyond local mock role intent.
- Hosted private asset storage.
- Full math rendering validation across every source file.
- Longitudinal analytics dashboards.
