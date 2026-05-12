# 100-Question Mastery Review Report

Generated: 2026-05-11

This report supersedes the earlier label-based mastery review. The old readiness/status label system has been removed from the active design and prompt. Use the confidence artifacts for subset selection:

- `consolidation-report.md`
- `consolidation-scores.csv`

## Current Decision System

The primary selector is:

```yaml
key_biology_confidence: 0.00-1.00
```

Meaning: how confident the model evidence is that the official key is biologically correct and safe to teach as-is.

Thresholds:

- `>= 0.85`: use for the first core-practice subset.
- `0.65-0.84`: use only with a visible caution note.
- `0.35-0.64`: use only as an exam-ambiguity example.
- `< 0.35`: leave out of normal practice.

## Active Output Fields

Future model reruns should emit confidence and explanation fields, not readiness/status labels:

```yaml
model_name: codex|claude|gemini
question_id: YYYY-QNN
answer_check:
  selected_answer: ...
  agrees_with_key: true|false|uncertain
  note: "short answer-key safety note"
key_biology_confidence: 0.00-1.00
confidence_reason: "why this score was assigned"
caution_note: "student-visible caveat, or empty string"
correct_answer_explanation: "why the keyed answer is correct"
distractor_analysis: {}
hint_ladder: []
core_concepts: []
source_anchors: {}
misconception_tags: []
reasoning_pattern: "the solving move"
generalization_note: "how to transfer this skill"
similar_questions: []
mastery_checklist: []
uncertainties: []
```

## Existing Artifacts

The current raw model YAML files are historical artifacts from earlier prompts. They may still contain old label fields. Do not use those fields for new design decisions.

Tomorrow's planned three-model rerun should use the regenerated label-free prompt packs under:

```text
wiki/usabo-open-exam/mastery-reviews/pilot-100/prompts/
```

After rerunning the three models, regenerate:

```bash
.venv/bin/python -m biobloom.usabo_mastery_consolidation \
  --batch-root wiki/usabo-open-exam/mastery-reviews/pilot-100
```

## Why This Is Simpler

The parent does not need to adjudicate biology manually. The parent chooses a threshold and the system keeps the model explanations, distractor analysis, hints, and caution notes attached to each selected question.

Lower-confidence questions are still useful. They should teach why an exam item, figure, wording, or official key may be imperfect.
