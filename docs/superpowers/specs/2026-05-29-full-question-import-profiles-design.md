# Full Question Import Profiles Design

## Goal

Load the complete authored-question set into PostgreSQL while keeping a small,
fast local database profile for frontend interaction testing.

## Invariants

- The Markdown importer remains the single source of truth for both lightweight
  and full databases.
- A profile changes only chapter selection and limits. It must not change schema,
  parsing, rendering, or attempt behavior.
- The lightweight profile remains compatible with existing browser tests.
- The full profile discovers all Campbell chapter authored-question directories
  so new completed chapters do not require code edits.
- Explicit legacy environment variables still override profile defaults.
- Local dev servers bind to `0.0.0.0` so the app is reachable from other devices
  on the local network.

## Profiles

- `light`: imports chapter 5 and chapter 15, with chapter 15 limited to six
  questions. This is the quick UI/debug database.
- `full`: imports all discovered chapter authored questions and all available
  practice-ready primary-chapter USABO questions. This is the full application
  database.
- `custom`: any explicit `BIOBLOOM_IMPORT_CHAPTER_IDS`,
  `BIOBLOOM_IMPORT_QUESTION_LIMIT_PER_CHAPTER`, or
  `BIOBLOOM_IMPORT_QUESTION_LIMIT_BY_CHAPTER` value overrides profile defaults.

The full profile currently imports 56 chapters, 976 authored questions, and
1,074 practice-ready official questions, for 2,050 total questions. Official
questions flagged `disregarded`, `missing`, or `or_answer` are excluded because
the current grading model stores one accepted choice set per question.

## Local Databases

Recommended local databases:

- `biobloom_dev_light` for fast UI testing.
- `biobloom_dev_full` for full study-system validation.
- Existing `biobloom_dev` remains the default for current end-to-end tests.

## Commands

Add profile-specific commands:

- `npm run db:bootstrap:light`
- `npm run db:bootstrap:full`
- `npm run db:import:light`
- `npm run db:import:full`
- `npm run dev:db:light`
- `npm run dev:db:full`

The generic `db:import` and `db:bootstrap` keep the lightweight default.
