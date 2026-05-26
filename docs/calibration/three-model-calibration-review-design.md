# Three-Model Calibration Review Workflow

## Purpose

Use Codex, Claude CLI, and Gemini CLI as independent local reviewers for private USABO Open Exam calibration records. The workflow should be automated, resumable, and logged. Human review happens after the consensus report, focused on disagreements and answer-key concerns.

Batch 1 source:

```text
wiki/usabo-open-exam/calibration-sets/gold-stratified-sample.md
```

Prompt template:

```text
docs/calibration/three-model-calibration-prompt-template.md
```

## Batch Layout

```text
wiki/usabo-open-exam/model-reviews/batch-001/
  prompts/
    pack-001.md
    pack-002.md
  codex/
    raw/
      pack-001.yaml
    logs/
    failures/
  claude/
    raw/
    logs/
    failures/
  gemini/
    raw/
    logs/
    failures/
  consensus-report.md
```

Raw YAML files are prompt-pack outputs. They may contain multiple YAML documents, one per question. The consensus report reads these raw packs directly; do not split them by hand for normal use.

Per-question YAML files under `codex/`, `claude/`, or `gemini/` are still supported as an override/debug format, but they are not the default workflow.

## Automated Workflow

Use the installed console scripts. They create prompts, run each reviewer, validate raw YAML, write logs, and skip completed packs on rerun.

Set up the shell once per workspace:

```bash
source .venv/bin/activate
pip install -e .
```

After activation, use `python` and the `usabo-*` scripts directly. Do not repeat `PYTHONPATH=src` or `./.venv/bin/python` in normal workflow commands.

```bash
BATCH=wiki/usabo-open-exam/model-reviews/batch-001

usabo-review-consensus prepare_from_set \
  --calibration-set wiki/usabo-open-exam/calibration-sets/gold-stratified-sample.md \
  --batch-root "$BATCH" \
  --prompt-template docs/calibration/three-model-calibration-prompt-template.md \
  --schema wiki/usabo-open-exam/schema.md \
  --questions-per-prompt 5

usabo-run-model-reviews run_model \
  --batch-root "$BATCH" \
  --model codex \
  --provider-models gpt-5.5 \
  --max-attempts 2 \
  --retry-seconds 60

usabo-run-model-reviews run_model \
  --batch-root "$BATCH" \
  --model claude \
  --provider-models opus \
  --max-attempts 2 \
  --retry-seconds 60

usabo-run-model-reviews run_model \
  --batch-root "$BATCH" \
  --model gemini \
  --provider-models gemini-3.1-pro-preview \
  --max-attempts 1 \
  --retry-seconds 300 \
  --cooldown-seconds 30

usabo-review-consensus report \
  --reviews-root "$BATCH" \
  --output "$BATCH/consensus-report.md" \
  --batch-name "$(basename "$BATCH")"
```

The runner disables agent plugins inside reviewer subprocesses by default to keep review prompts lean. This does not change normal Codex, Claude, or Gemini startup outside the runner.

## Logs And Reruns

Each reviewer writes:

- `raw/pack-NNN.yaml`: validated YAML used by consensus
- `logs/pack-NNN.<provider>.attempt-N.log`: full stdout/stderr for audit
- `failures/pack-NNN.txt`: final error if all attempts fail

Rerun the same `run_model` command after capacity or rate-limit failures. Valid raw packs are skipped automatically. If a model returns one YAML stream inside a Markdown fence, the runner strips the fence before validation.

Gemini preview capacity failures are server-side. Rerun later, or use an explicit fallback provider list only after deciding the model change is acceptable:

```bash
--provider-models gemini-3.1-pro-preview,<fallback-gemini-model>
```

## Consensus Report

`calibration_review_consensus report` loads both:

- default raw pack streams: `<batch>/<model>/raw/*.yaml`
- optional per-question overrides: `<batch>/<model>/<question_id>.yaml`

The report summarizes:

- missing model outputs
- full, partial, low, or incomplete agreement
- disputed fields
- majority values
- suggested manual status
- final human decisions read back from per-question pages, when present

It does not write decisions back to question pages. It only reports model consensus and, after you update per-question records, reflects those final page-level decisions.

## Human Review

Use the report as a triage queue. The report now includes a recommended review order so you can work from the highest-risk disagreements down to simple spot checks:

| Report state | Action |
| --- | --- |
| Model-flagged answer-key issues | Resolve first, then classify as `answer_key_missing`, `answer_key_biology_ambiguous`, `excluded`, or `reviewed` |
| Low agreement | Review next; these need the most manual attention |
| Subtopic / archetype disputes | Check taxonomy and topic placement |
| Metadata-only disagreements | Usually accept the majority unless the rationale is weak |
| Full agreement | Spot-check and promote if the rationale is sound |
| Missing model | Rerun that reviewer before finalizing |

Use precise final `manual_status` values:

| Final status | Meaning |
| --- | --- |
| `reviewed` | Human accepted the metadata for calibration use |
| `needs_review` | Not yet manually reviewed |
| `needs_topic_check` | Biology/key are acceptable, but taxonomy is still uncertain |
| `answer_key_missing` | Local or official key is absent |
| `answer_key_biology_ambiguous` | A key exists, but wording or biology makes the keyed answer unsafe |
| `excluded` | Do not use as a clean calibration anchor |

Do not promote a record to `validated` only because models agree. `validated` requires a separate human or later audit pass.

## Quality Checks

Before accepting a final calibration record:

- answer-key status matches `schema.md`
- `format_tags` describe answer format
- `reasoning_tags` describe the solving process
- `difficulty_axes` support the chosen `difficulty_band`
- `archetypes` are schema-approved and useful for future blueprints
- `calibration_note` is paraphrased and does not copy official wording
- real uncertainty is captured in `uncertainties`

## Scaling

After Batch 1, generate sharded batches from all question pages:

```bash
usabo-review-consensus prepare_from_questions \
  --questions-root wiki/usabo-open-exam/questions \
  --model-reviews-root wiki/usabo-open-exam/model-reviews \
  --prompt-template docs/calibration/three-model-calibration-prompt-template.md \
  --schema wiki/usabo-open-exam/schema.md \
  --shard-size 50 \
  --questions-per-prompt 5 \
  --batch-prefix full
```

Then run the same automated model and report commands per shard. Review one shard before scaling to the next so schema or prompt issues are caught early.
