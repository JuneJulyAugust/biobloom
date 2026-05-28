# BioBloom Web App

Local frontend prototype for Pillar 5. This app is currently fixture-data only: no
real authentication, database, backend persistence, or Markdown sync is wired yet.

## Start Locally

From this directory:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

If port `3000` is busy, Next.js will print the port it chose.

## Useful Commands

```bash
npm test -- --run
npm run lint
npm run build
npm run sync:mock-data
```

## Local Mock Users

The local prototype uses a role switcher instead of real login.

- Student: Cindy, `cindy.cute.xu@gmail.com`
- Parent: Fang, `xufango@gmail.com`
- Admin: Admin, `xufango@gmail.com`

Alias matching for later local-auth work is case-insensitive. `Fang`, `fang`,
`fAng`, `cindy`, and the emails above resolve to the expected mock user. The
temporary alias list also accepts `xufango@gmai.com` for Fang.

## Current Study Flow

- Select a chapter from the left study navigation.
- Select an authored or USABO question from the question list.
- Answer in the main question workspace.
- Reveal hints, submit, and read the explanation.
- Switch to Fang to view parent progress.

## Current Fixture Content

The prototype includes real-content fixtures generated from the repository
Markdown:

- Chapter 5: 30 accepted authored questions and 37 primary-chapter USABO questions.
- Chapter 15: 30 accepted authored questions and 39 primary-chapter USABO questions.

Run `npm run sync:mock-data` after changing source Markdown. The script regenerates
`src/lib/study/generated-question-fixtures.ts` from authored-question Markdown and
USABO question Markdown. Image and math rendering are still frontend work items;
the current fixture preserves their Markdown text placeholders.

## Design Notes

- High-level design: `../docs/superpowers/specs/2026-05-28-pillar5-web-app-design.md`
- Phase 0 plan: `../docs/superpowers/plans/2026-05-28-pillar5-phase0-local-frontend.md`

Add backend, database, content sync, and deployment instructions here as those
pieces are implemented.
