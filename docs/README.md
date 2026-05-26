# BioBloom Docs

Project overview: [proposal.md](proposal.md).

Docs are grouped by initiative. Dated implementation specs/plans live under
[`superpowers/`](superpowers/) (written by the brainstorming / writing-plans
workflow — left in place by convention).

## campbell-wiki/ — Campbell Biology textbook → concept wiki
- [concept-wiki-design.md](campbell-wiki/concept-wiki-design.md) — concept-page design + templates.
- [campbell-concept-wiki-build-plan.md](campbell-wiki/campbell-concept-wiki-build-plan.md) — consolidated Stage-2 (LLM-agent) wiki build plan.
- [campbell-ocr-run-runbook.md](campbell-wiki/campbell-ocr-run-runbook.md) — Stage-1 OCR run: detached launch + autonomous supervisor.

Related specs/plans: [superpowers/specs/2026-05-25-campbell-ocr-pipeline-design.md](superpowers/specs/2026-05-25-campbell-ocr-pipeline-design.md), [superpowers/plans/2026-05-25-campbell-ocr-pipeline.md](superpowers/plans/2026-05-25-campbell-ocr-pipeline.md).

## calibration/ — USABO exam calibration
- [usabo-calibration-wiki-design.md](calibration/usabo-calibration-wiki-design.md) — calibration wiki structure + workflow.
- [calibration-concept-wiki-design.md](calibration/calibration-concept-wiki-design.md) — calibration ↔ concept-wiki integration.
- [three-model-calibration-review-design.md](calibration/three-model-calibration-review-design.md) — three-model review workflow.
- [three-model-calibration-prompt-template.md](calibration/three-model-calibration-prompt-template.md) — review prompt template (runtime default for `usabo-review-consensus`).

## mastery/ — mastery-note generation
- [three-model-mastery-note-prompt-template.md](mastery/three-model-mastery-note-prompt-template.md) — mastery-note prompt template (runtime default for `usabo-mastery-pilot`).

## audit/
- [wiki-audit-deep-2026-05-08.md](audit/wiki-audit-deep-2026-05-08.md) — deep wiki audit.

## superpowers/ — dated specs + plans (workflow archive)
- `specs/` — design specs, `plans/` — implementation plans, named `YYYY-MM-DD-<topic>`.
