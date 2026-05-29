# BioBloom Study System Polish Design

## Goal

Make the local pilot feel like a focused private study product, not a generic
prototype. The student view should keep the active question and answer actions
visible with minimal navigation noise. Parent and admin workspaces should expose
useful operational data without adding speculative backend complexity.

## Product Invariants

- Student practice is chapter-first from the dashboard, then question-focused in
  the practice view.
- The current question, answer choices, submit or retry action, progress, and
  elapsed time should be visible without hunting through the page on a normal
  laptop viewport.
- Full analytics must be derived from persisted attempts where possible. Do not
  add a timing table until there is a need to pause/resume sessions explicitly.
- Admin destructive actions must be scoped and confirmed before the request is
  sent to the server.
- Branding should be consistent across login, header, favicon, and user identity
  surfaces.

## Branding

BioBloom uses a simple matcha sprout mark on a cream field. The mark appears in:

- the browser icon,
- the login screen,
- the app header,
- compact user avatars.

Avatars are deterministic by role: Cindy uses the student treatment, Fang uses
the parent treatment, and Admin uses a system treatment. The avatars identify the
workspace quickly without requiring more text in the header.

## Student Practice Layout

The student dashboard remains the first screen. Once a chapter is selected, the
practice screen becomes a focused workspace:

- a compact top row with "All chapters", chapter summary, submitted count, wrong
  count, elapsed time, and chapter summary action;
- a small question navigator by ranges and number buttons;
- a two-column practice card on desktop: prompt on the left, answer choices and
  submit/retry actions on the right;
- a sticky answer action block inside the answer column so the student can submit
  or retry without scrolling to the bottom.

Long questions, tables, images, or analyses may still scroll inside the document,
but the primary answer action remains reachable. Mobile keeps the same order but
stacks the columns.

## Timing Model

Chapter elapsed time is derived from attempts:

- `firstSubmittedAt`: earliest submitted attempt in the chapter;
- `latestSubmittedAt`: latest submitted attempt in the chapter;
- live student elapsed time: from `firstSubmittedAt` to the current browser time;
- parent chapter span: from `firstSubmittedAt` to `latestSubmittedAt`;
- completed chapter time: shown only when all chapter questions have been
  submitted.

This is intentionally simple. It measures elapsed study span, not active
keyboard time. A future explicit pause/resume session table can replace it
without changing question attempts.

## Parent Workspace

The parent view should show:

- total answered, coverage, wrong-question queue, and completed chapters;
- chapter table with progress, wrong queue, first worked date, latest worked
  date, and elapsed/completion time;
- weak concept watch list and recent activity.

The parent table is a decision surface: it should answer "What did Cindy work
on, when, how long did it take, and where is review pressure?"

## Admin Workspace

The admin view exposes three scoped delete actions:

- delete study data: clears attempts only;
- delete questions: clears imported content and dependent attempts;
- delete all: clears both study and imported question content.

Each action opens an inline confirmation panel with exact consequences and
Cancel/Delete controls. Production should continue to gate the endpoint behind
`BIOBLOOM_ENABLE_ADMIN_RESET=true`.

## Verification

- Component tests cover branding/header visibility, student elapsed-time display,
  parent timing rows, and admin confirmation/scoped reset payloads.
- Route tests cover invalid reset scopes and disabled reset safety.
- Existing practice, parent, admin, lint, build, and end-to-end tests must remain
  green.
