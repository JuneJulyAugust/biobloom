# BioBloom Docs

Project overview: [proposal.md](proposal.md) — the 5-pillar study system.

Docs are grouped by initiative. Dated implementation specs/plans live under
[`superpowers/`](superpowers/) (written by the brainstorming / writing-plans
workflow — left in place by convention).

## campbell-wiki/ — Pillar 1: Campbell textbook → concept wiki
- [concept-wiki-design.md](campbell-wiki/concept-wiki-design.md) — unified concept-page model, chapter-organized.
- [campbell-concept-wiki-build-plan.md](campbell-wiki/campbell-concept-wiki-build-plan.md) — LLM-agent build process.
- [campbell-ocr-run-runbook.md](campbell-wiki/campbell-ocr-run-runbook.md) — Stage-1 OCR run (complete): detached launch + supervisor.

Related: [superpowers/specs/2026-05-25-campbell-ocr-pipeline-design.md](superpowers/specs/2026-05-25-campbell-ocr-pipeline-design.md), [superpowers/plans/2026-05-25-campbell-ocr-pipeline.md](superpowers/plans/2026-05-25-campbell-ocr-pipeline.md).

## audit/
- [wiki-audit-deep-2026-05-08.md](audit/wiki-audit-deep-2026-05-08.md) — earlier wiki audit (predates the pivot; kept for reference).

## superpowers/ — dated specs + plans (workflow archive)
- `specs/` — design specs, `plans/` — implementation plans, named `YYYY-MM-DD-<topic>`.

---

**Retired:** the earlier calibration / original-question-generation / mastery
direction (and its docs, code, and generated wiki outputs) was removed when the
project pivoted to the 5-pillar study system. See [proposal.md](proposal.md) §3.
Pillars 2–5 (question→chapter mapping, per-question analysis, authored questions,
web app) will each get their own design doc here.
