# Mastery Confidence Consolidation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the confusing readiness-label decision path with a model-derived `key_biology_confidence` score and threshold-selectable student subsets.

**Architecture:** Keep raw Codex/Gemini/Claude YAML as audit artifacts. Add a derived consolidation utility that reads those outputs, computes one score per question, writes a Markdown report and CSV, and leaves model reruns optional.

**Tech Stack:** Python 3.9, PyYAML, pytest, existing `biobloom` package utilities.

---

## File Structure

- Create `src/biobloom/usabo_mastery_consolidation.py`: load model outputs, compute confidence rows, render Markdown and CSV reports, and expose a CLI.
- Create `tests/test_usabo_mastery_consolidation.py`: TDD coverage for clean agreement, disputed keys, excluded questions, Markdown rendering, and CSV rendering.
- Modify `pyproject.toml`: add `usabo-mastery-consolidation` console script.
- Modify `docs/three-model-mastery-note-prompt-template.md`: add future explicit confidence fields for model reruns.
- Regenerate `wiki/usabo-open-exam/mastery-reviews/pilot-100/prompts/*.md`: keep saved prompt packs aligned with the prompt template.
- Create `wiki/usabo-open-exam/mastery-reviews/pilot-100/consolidation-report.md`: threshold-based confidence report.
- Create `wiki/usabo-open-exam/mastery-reviews/pilot-100/consolidation-scores.csv`: filterable score table.
- Modify `wiki/usabo-open-exam/mastery-reviews/pilot-100/mastery-review-report.md`: point users to the confidence artifacts as the primary selection system.

## Task 1: Confidence Scoring Core

**Files:**
- Create: `tests/test_usabo_mastery_consolidation.py`
- Create: `src/biobloom/usabo_mastery_consolidation.py`

- [x] **Step 1: Write failing tests for confidence rows**

Test these behaviors:

- clean three-model agreement scores `1.00` and maps to `core_practice`,
- one model key dispute caps confidence at `0.55` and maps to `exam_ambiguity`,
- all-model excluded questions score `0.00` and map to `exclude_from_core`.

- [x] **Step 2: Run focused tests and verify red**

Run:

```bash
.venv/bin/python -m pytest tests/test_usabo_mastery_consolidation.py -q
```

Expected initial failure: `ModuleNotFoundError` for `biobloom.usabo_mastery_consolidation`.

- [x] **Step 3: Implement minimal scoring code**

Implement:

- `load_model_reviews(batch_root)`,
- `build_confidence_rows(batch_root)`,
- `confidence_row_for_question(question_id, model_reviews)`,
- score bands: `core_practice`, `practice_with_caution`, `exam_ambiguity`, `exclude_from_core`.

Scoring inputs:

- `answer_check.agrees_with_key`,
- selected-answer disagreement,
- `student_use`,
- `recommended_mastery_status`,
- `uncertainties`,
- excluded/disregarded signals.

- [x] **Step 4: Run focused tests and verify green**

Run:

```bash
.venv/bin/python -m pytest tests/test_usabo_mastery_consolidation.py -q
```

Expected: PASS.

## Task 2: Report And CSV Rendering

**Files:**
- Modify: `tests/test_usabo_mastery_consolidation.py`
- Modify: `src/biobloom/usabo_mastery_consolidation.py`

- [x] **Step 1: Add failing rendering tests**

Test:

- Markdown report includes threshold bands and question rows,
- CSV includes `question_id`, `key_biology_confidence`, `student_subset`, and model votes.

- [x] **Step 2: Implement renderers**

Implement:

- `render_confidence_report(rows)`,
- `render_scores_csv(rows)`,
- `write_confidence_report(batch_root, output_path=None)`.

Markdown output should explain:

- `>= 0.85`: `core_practice`,
- `0.65-0.84`: `practice_with_caution`,
- `0.35-0.64`: `exam_ambiguity`,
- `< 0.35`: `exclude_from_core`.

- [x] **Step 3: Generate artifacts**

Run:

```bash
.venv/bin/python -m biobloom.usabo_mastery_consolidation \
  --batch-root wiki/usabo-open-exam/mastery-reviews/pilot-100
```

Expected:

- `wiki/usabo-open-exam/mastery-reviews/pilot-100/consolidation-report.md`,
- `wiki/usabo-open-exam/mastery-reviews/pilot-100/consolidation-scores.csv`.

## Task 3: Prompt And CLI Integration

**Files:**
- Modify: `pyproject.toml`
- Modify: `docs/three-model-mastery-note-prompt-template.md`
- Modify: `wiki/usabo-open-exam/mastery-reviews/pilot-100/prompts/*.md`

- [x] **Step 1: Register console script**

Add:

```toml
usabo-mastery-consolidation = "biobloom.usabo_mastery_consolidation:main"
```

- [x] **Step 2: Add future model confidence fields**

Add these fields to the prompt template:

```yaml
key_biology_confidence: 0.00-1.00
confidence_reason: "why you assigned this key-correctness confidence"
caution_note: "student-visible caveat if the key, wording, image, or biology is imperfect; otherwise empty string"
```

- [x] **Step 3: Regenerate prompt packs**

Run:

```bash
.venv/bin/python -m biobloom.usabo_mastery_pilot prepare-prompts \
  wiki/usabo-open-exam/calibration-sets/100-question-mastery-pilot.md \
  wiki/usabo-open-exam/mastery-reviews/pilot-100 \
  --questions-per-prompt 5
```

Expected: all 20 saved prompt packs include the confidence fields.

## Task 4: Documentation Update

**Files:**
- Modify: `docs/superpowers/specs/2026-05-10-100-question-mastery-pilot-design.md`
- Modify: `docs/superpowers/plans/2026-05-10-model-produced-mastery-content.md`
- Modify: `wiki/usabo-open-exam/mastery-reviews/pilot-100/mastery-review-report.md`

- [x] **Step 1: Update design**

Clarify that:

- old labels are supporting model evidence,
- `key_biology_confidence` is the primary selection mechanism,
- the parent chooses thresholds instead of manually reviewing biology,
- lower-confidence items can still teach ambiguity with caution notes.

- [x] **Step 2: Update model-content plan**

Add a confidence-scoring addendum so future model generation keeps explanations, distractor analysis, ambiguity notes, and confidence fields aligned.

- [x] **Step 3: Update report**

Point the old mastery-review report to:

- `consolidation-report.md`,
- `consolidation-scores.csv`.

## Task 5: Verification And Commit

**Files:**
- All files changed in Tasks 1-4.

- [x] **Step 1: Run tests**

Run:

```bash
.venv/bin/python -m pytest -q
```

Expected: `45 passed`.

- [x] **Step 2: Validate manifest**

Run:

```bash
.venv/bin/python -m biobloom.usabo_mastery_pilot wiki/usabo-open-exam/calibration-sets/100-question-mastery-pilot.md
```

Expected: `Validated 100 questions (11 answer-key irregularities)`.

- [x] **Step 3: Validate model YAML**

Run:

```bash
.venv/bin/python - <<'PY'
from pathlib import Path
from biobloom.usabo_mastery_pilot import validate_mastery_review_file
for model in ['codex','gemini','claude']:
    root = Path(f'wiki/usabo-open-exam/mastery-reviews/pilot-100/{model}/raw')
    files = sorted(root.glob('pack-*.yaml'))
    docs = sum(validate_mastery_review_file(path, model=model)['document_count'] for path in files)
    print(model, {'file_count': len(files), 'document_count': docs})
PY
```

Expected: 20 files and 100 documents for each model.

- [x] **Step 4: Check whitespace and git status**

Run:

```bash
git diff --check
git status --short
```

Expected: no whitespace errors; status shows only intended files.

- [x] **Step 5: Commit and push**

Commit:

```bash
git commit -m "feat: add mastery confidence consolidation"
```

Expected commit: `c6c1af0`.
