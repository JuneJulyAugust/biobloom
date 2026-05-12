# Model-Produced Mastery Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prepare model-produced mastery-note content for the 100-question pilot by adding prompt generation, a prompt template, and output validation.

**Architecture:** Reuse the existing file-based model-review workflow. Keep mastery-note prompts and outputs under a separate `mastery-reviews` batch root so calibration-review artifacts remain unchanged.

**Tech Stack:** Python 3.9, PyYAML, pytest, existing `biobloom` package utilities.

---

## Confidence-Scoring Update

This plan originally produced model mastery-note drafts and validation. The downstream decision system has since been simplified:

- `student_use` and `recommended_mastery_status` are supporting model signals, not the primary parent-facing selection mechanism.
- `key_biology_confidence` is the primary selector for whether a question enters the student practice subset.
- `confidence_reason` explains the score.
- `caution_note` carries student-visible ambiguity or key-quality caveats.
- Parent workflow should choose a threshold, for example `key_biology_confidence >= 0.85`, instead of manually reviewing biological correctness.

Follow-up implementation lives in:

```text
docs/superpowers/plans/2026-05-11-mastery-confidence-consolidation.md
```

Do not rerun Codex or Claude for the current 100-question set unless the scoring design changes materially. Gemini can be rerun later to test explicit confidence fields after the confidence schema is stable.

## File Structure

- Modify `src/biobloom/usabo_mastery_pilot.py`: add prompt preparation and mastery YAML validation functions.
- Modify `tests/test_usabo_mastery_pilot.py`: add TDD coverage for prompt generation and output validation.
- Create `docs/three-model-mastery-note-prompt-template.md`: model prompt for learning-note generation.

## Task 1: Prompt Preparation

**Files:**
- Modify: `tests/test_usabo_mastery_pilot.py`
- Modify: `src/biobloom/usabo_mastery_pilot.py`
- Create: `docs/three-model-mastery-note-prompt-template.md`

- [ ] **Step 1: Add failing tests for prompt generation**

Add tests that call `prepare_mastery_prompts_from_manifest()` with two linked question pages and assert that `pack-001.md` includes the template, schema, question text, and batch YAML instruction.

- [ ] **Step 2: Run focused tests**

Run:

```bash
.venv/bin/python -m pytest tests/test_usabo_mastery_pilot.py -q
```

Expected: FAIL because `prepare_mastery_prompts_from_manifest` does not exist.

- [ ] **Step 3: Add prompt template and implementation**

Implement `prepare_mastery_prompts_from_manifest()`, `render_mastery_prompt_pack()`, and helper functions in `src/biobloom/usabo_mastery_pilot.py`. Create `docs/three-model-mastery-note-prompt-template.md` with explicit YAML output requirements for solver, teacher, concept mapping, distractor analysis, hint ladder, and similar-question links.

- [ ] **Step 4: Run focused tests**

Run:

```bash
.venv/bin/python -m pytest tests/test_usabo_mastery_pilot.py -q
```

Expected: PASS.

## Task 2: Mastery Output Validation

**Files:**
- Modify: `tests/test_usabo_mastery_pilot.py`
- Modify: `src/biobloom/usabo_mastery_pilot.py`

- [ ] **Step 1: Add failing tests for model output validation**

Add tests for `validate_mastery_review_file()` that accept a valid YAML document and reject missing required fields and invalid `similar_questions` entries.

- [ ] **Step 2: Run focused tests**

Run:

```bash
.venv/bin/python -m pytest tests/test_usabo_mastery_pilot.py -q
```

Expected: FAIL because `validate_mastery_review_file` does not exist.

- [ ] **Step 3: Implement validation**

Implement required-field checks for mastery-note YAML documents, including `model_name`, `question_id`, `student_use`, `correct_answer_explanation`, `distractor_analysis`, `hint_ladder`, `core_concepts`, `misconception_tags`, `reasoning_pattern`, `generalization_note`, `similar_questions`, and `mastery_checklist`.

- [ ] **Step 4: Run focused tests**

Run:

```bash
.venv/bin/python -m pytest tests/test_usabo_mastery_pilot.py -q
```

Expected: PASS.

## Task 3: Generate Pilot Prompt Packs

**Files:**
- Create: `wiki/usabo-open-exam/mastery-reviews/pilot-100/prompts/*.md`

- [ ] **Step 1: Generate prompt packs**

Run:

```bash
.venv/bin/python -m biobloom.usabo_mastery_pilot prepare-prompts \
  wiki/usabo-open-exam/calibration-sets/100-question-mastery-pilot.md \
  wiki/usabo-open-exam/mastery-reviews/pilot-100 \
  --questions-per-prompt 5
```

Expected: creates 20 prompt packs for 100 questions.

- [ ] **Step 2: Validate generated prompts are tracked artifacts**

Run:

```bash
find wiki/usabo-open-exam/mastery-reviews/pilot-100/prompts -name '*.md' | wc -l
```

Expected: `20`.

## Task 4: Verification And Commit

**Files:**
- All files changed in Tasks 1-3.

- [ ] **Step 1: Run all tests**

Run:

```bash
.venv/bin/python -m pytest -q
```

Expected: all tests pass.

- [ ] **Step 2: Validate the pilot manifest**

Run:

```bash
.venv/bin/python -m biobloom.usabo_mastery_pilot wiki/usabo-open-exam/calibration-sets/100-question-mastery-pilot.md
```

Expected: `Validated 100 questions (11 answer-key irregularities)`.

- [ ] **Step 3: Check git diff**

Run:

```bash
git diff --check
git status --short
```

Expected: no whitespace errors; status shows only intended files.

- [ ] **Step 4: Commit**

Run:

```bash
git add docs/three-model-mastery-note-prompt-template.md docs/superpowers/plans/2026-05-10-model-produced-mastery-content.md src/biobloom/usabo_mastery_pilot.py tests/test_usabo_mastery_pilot.py wiki/usabo-open-exam/mastery-reviews/pilot-100
git commit -m "feat: prepare mastery note model prompts"
```
