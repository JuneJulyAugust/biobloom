# Changelog

## v1.0.0 - 2026-05-30

### Added

- Added the first hosted deployment runbook for BioBloom on one Vercel project
  with separate Preview and Production environment variables.
- Added Supabase dev and production database bootstrap instructions, including
  light dev import and full production import flows.
- Added deployment operations design and implementation plan docs for the
  Vercel/Supabase pilot.
- Added deployment regression checks for the runbook and Vercel project config.

### Changed

- Set the web package release version to `1.0.0`.
- Documented `DATABASE_URL` scoping across Vercel Preview and Production
  environments while keeping separate Supabase databases.

### Fixed

- Pinned Vercel to the Next.js framework preset with `web/vercel.json` so hosted
  builds use the framework default output directory instead of looking for
  `public`.
- Documented the Supabase pooler SSL compatibility flag
  `uselibpqcompat=true` to avoid certificate-chain failures in `node-postgres`.
