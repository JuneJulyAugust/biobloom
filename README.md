# BioBloom

[![Vercel Preview](https://img.shields.io/badge/vercel-preview%20passing-000000?logo=vercel&logoColor=white)](https://vercel.com/fang-xu-s-projects/biobloom/4ShyuXLH9NFgKLXLW7kup5RqmdHE)
[![Web App CI](https://github.com/JuneJulyAugust/biobloom/actions/workflows/web.yml/badge.svg)](https://github.com/JuneJulyAugust/biobloom/actions/workflows/web.yml)
[![Web Coverage Gate](https://img.shields.io/badge/web%20branch%20coverage-91%25%2B-brightgreen)](web/vitest.config.ts)
[![Web CodeQL Quality](https://github.com/JuneJulyAugust/biobloom/actions/workflows/web-codeql.yml/badge.svg)](https://github.com/JuneJulyAugust/biobloom/actions/workflows/web-codeql.yml)
[![Release](https://img.shields.io/badge/release-v1.10.0-2f855a)](web/CHANGELOG.md)

BioBloom is a private biology practice companion for building real USABO-style
reasoning, one concept at a time.

It is not a random quiz pile. BioBloom is designed to help a student study
Campbell Biology, practice competition-style questions, recover from mistakes,
and come back stronger through targeted review.

## Open BioBloom

| Site | Link | Purpose |
|---|---|---|
| Production | [biobloom-usabo.vercel.app](https://biobloom-usabo.vercel.app/) | Stable student-facing release |
| Dev Preview | [biobloom-dev.vercel.app](https://biobloom-dev.vercel.app/) | Test new content, imports, and reset flows |
| Release Log | [web/CHANGELOG.md](web/CHANGELOG.md) | What changed and why it matters |
| Deployment Guide | [web/DEPLOYMENT.md](web/DEPLOYMENT.md) | How dev, production, Supabase, and Vercel fit together |

Both hosted sites are password-gated for the pilot.

## Why It Exists

Biology competition prep is not just memorizing more facts. Students need to
notice patterns, reason from mechanisms, interpret experiments, and repair weak
spots before they become habits.

BioBloom supports that loop:

```text
study a concept
practice an exam-style question
get guided help when wrong
identify the misconception
review the repaired idea later
```

The product goal is simple: make steady biology study feel more directed, more
honest, and more encouraging.

## What BioBloom Does

- Presents focused USABO-style multiple-choice practice.
- Uses layered hints instead of immediately giving away the answer.
- Tracks attempts so progress becomes visible.
- Separates the student workspace, parent progress view, and dev-only admin
  reset tools.
- Supports a small dev dataset for testing and a full production import for real
  study.

## BioBloom Log

### v1.0.0 Release Candidate

Status: release PR open, dev preview deployment passing.

- Shipped the hosted deployment path on one Vercel project.
- Connected Vercel Preview to the dev Supabase database and Vercel Production to
  the production Supabase database.
- Added the dev preview site and production site links.
- Pinned Vercel to the Next.js framework preset so deployments use the correct
  framework output.
- Documented the GitFlow release path: release PR to `dev`, merge `dev` into
  `main`, then tag the released `main` commit.

Current deployment signal:
[JuneJulyAugust/biobloom#8](https://github.com/JuneJulyAugust/biobloom/pull/8)
reports `Vercel` as passing with "Deployment has completed."

## For Builders

Most app work happens in [web/](web/).

```bash
cd web
npm install
npm test -- --run
npm run lint
BIOBLOOM_SITE_PASSWORD=local-test npm run build
```

Release flow:

```text
feature or release branch -> PR to dev -> smoke test dev -> merge dev to main -> tag main
```

Content and operations references:

- [Deployment runbook](web/DEPLOYMENT.md)
- [Release changelog](web/CHANGELOG.md)
- [Original product proposal](docs/proposal.md)
