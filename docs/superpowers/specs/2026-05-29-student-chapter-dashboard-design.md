# Student Chapter Dashboard Design

Status: Approved by user for direct implementation.

## Goal

The student should land on a calm, motivating dashboard that shows every available
chapter, progress, status, and the next action. Practice starts only after the
student chooses a chapter.

## Core Rules

- The dashboard is the default student view.
- A chapter row shows total questions, submitted questions, correct answers, wrong
  answers, and a simple status.
- Clicking a chapter opens that chapter's practice flow.
- The existing question practice, chapter summary, wrong-question review, and
  attempt rules remain intact.
- The dashboard uses only existing loaded chapter/question/latest-attempt data.
  There are no schema changes.

## Student Experience

The first screen should answer three questions quickly:

- What chapters are available?
- How much have I completed?
- What should I do next?

The table should feel like a progress board, not an admin report. It should include
short encouragement tied to actual progress:

- "Start" for untouched chapters.
- "Continue" for in-progress chapters.
- "Review wrong questions" when a chapter is fully submitted and has wrong answers.
- "Review" or "Done" when all questions are submitted.

The tone should be direct and supportive without noisy badges or motivational
copy. Visible achievement comes from progress bars, completed counts, and status
pills.

## Visual Direction

Use the existing cream and matcha palette, but reduce the heavy card feeling:

- warmer cream page background,
- softer surface borders,
- restrained matcha highlights,
- larger whitespace around the main dashboard,
- sharper typography hierarchy,
- no decorative blobs or marketing hero layout.

The dashboard should resemble a focused learning workspace: quiet, premium,
readable, and fast to scan.

## Testing

Add tests that prove:

- after Cindy signs in, the first student view is the chapter dashboard,
- the dashboard lists available chapters with progress and status,
- selecting a chapter opens practice,
- the student can return to all chapters from practice.
