# Three-Model Calibration Review Design

## 1. Purpose

Use ChatGPT, Claude, and Gemini as independent reviewers to populate calibration anchors for USABO Open Exam questions. The goal is not model voting by popularity. The goal is to expose agreement, disagreement, and uncertainty so a human reviewer can promote records from `needs_review` to `reviewed` or `validated`.

This workflow operates on private per-question pages under:

```text
wiki/usabo-open-exam/questions/YYYY/QNN.md
```

The first target set is:

```text
wiki/usabo-open-exam/calibration-sets/gold-stratified-sample.md
```

---

## 2. Inputs Per Question

Give each model the same packet:

- the full private question page content
- the relevant schema vocabulary from `wiki/usabo-open-exam/schema.md`
- the current subtopic/archetype/reasoning page list
- the answer key and answer-key status
- the requested output schema below

For private review, full official question text is allowed inside this repository. When sending to external AI tools, keep batches small and use the content only for private calibration. Do not ask models to reproduce full exams, produce answer-key compilations, or generate public derivative datasets from official content.

---

## 3. Model Prompt Template

Use this prompt with each model independently:

```text
You are reviewing one private USABO Open Exam calibration record for BioBloom.

Task:
Assign calibration metadata according to the provided schema. Use the official question text only to classify the item. Do not rewrite the question. Do not generate a new question.

Return only YAML with these fields:

model_name: ChatGPT|Claude|Gemini
question_id: YYYY-QNN
answer_check:
  selected_answer: ...
  agrees_with_key: true|false|uncertain
  note: "short note"
knowledge_pillars:
  - ...
subtopics:
  - ...
reasoning_tags:
  - ...
format_tags:
  - ...
situational_tags:
  - ...
difficulty_band: core_recall|applied_medium|modern_medium|upper_bound_hard
difficulty_axes:
  recall: 1-5
  conceptual: 1-5
  data: 1-5
  experimental: 1-5
  integration: 1-5
archetypes:
  - ...
distractor_roles:
  A: ...
  B: ...
  C: ...
  D: ...
  E: ...
calibration_note: "one sentence: what this official item calibrates"
uncertainties:
  - "list real doubts; leave empty if none"
recommended_manual_status: reviewed|needs_topic_check|needs_answer_key_check|needs_review

Rules:
- Use only schema-approved tags unless you explicitly add an uncertainty.
- If no archetype fits, use an empty list and explain why under uncertainties.
- If the answer key seems wrong or missing, set recommended_manual_status accordingly.
- Prefer one or two subtopics. Add more only when the question genuinely crosses domains.
- The calibration_note must be paraphrased and should not copy the official wording.
```

---

## 4. Consensus Record

After collecting three model reviews, create or update a consensus block on the question page:

```yaml
model_reviews:
  chatgpt:
    status: complete
    file: pending
  claude:
    status: complete
    file: pending
  gemini:
    status: complete
    file: pending
consensus:
  agreement_level: full|partial|low
  agreed_fields:
    - subtopics
    - reasoning_tags
  disputed_fields:
    - difficulty_band
  final_decision:
    knowledge_pillars:
      - ...
    subtopics:
      - ...
    reasoning_tags:
      - ...
    format_tags:
      - ...
    situational_tags:
      - ...
    difficulty_band: ...
    difficulty_axes:
      recall: ...
      conceptual: ...
      data: ...
      experimental: ...
      integration: ...
    archetypes:
      - ...
    calibration_note: "paraphrased final note"
  human_reviewer: pending
  manual_status: reviewed
```

The model raw outputs can be pasted under a collapsible Markdown section on the question page or stored later in a structured review folder. Keep the final consensus block compact.

---

## 5. Agreement Rules

Use these rules for promotion:

| Pattern | Action |
| --- | --- |
| All three agree on subtopic, reasoning tags, difficulty band, and archetype | Set `manual_status: reviewed`; candidate for `validated` after human spot-check |
| Two agree and one differs slightly | Human reviewer chooses final tags; set `manual_status: reviewed` if rationale is clear |
| Models agree on subtopic but disagree on difficulty | Use five-axis scores to derive final band; keep note in consensus |
| Models disagree on subtopic | Set `manual_status: needs_topic_check` |
| Any model flags answer-key mismatch | Set `manual_status: needs_answer_key_check` until resolved |
| No archetype fits | Leave `archetypes: []`; add uncertainty and consider whether schema needs a new archetype |

Do not promote a record to `validated` only because models agree. `validated` requires a second human or later audit pass.

---

## 6. Batch Workflow

For `gold-stratified-sample.md` Batch 1:

1. Open each linked question page.
2. Copy the full page and schema vocabulary into ChatGPT, Claude, and Gemini separately.
3. Paste each model's YAML output into the question page under `## Calibration Review`.
4. Compare the three outputs.
5. Write the consensus block.
6. Update the top YAML metadata on the question page with the final consensus fields.
7. Add a compact row in `gold-stratified-sample.md` under `Reviewed Records`.
8. If the item becomes a useful anchor, add `YYYY-QNN` to the relevant subtopic, reasoning-pattern, archetype, and year pages.

Review one batch before scaling. Do not ask models to label all 1082 questions until the first batch has exposed schema gaps and recurring disagreements.

---

## 7. Quality Checks

Before accepting a consensus:

- The answer-key status matches `schema.md`.
- `format_tags` reflect answer-key format, not just stem style.
- `reasoning_tags` describe the solving process, not the biological topic.
- `difficulty_axes` support the chosen `difficulty_band`.
- `archetypes` are specific enough to guide blueprints.
- `calibration_note` explains what the official item calibrates without copying wording.
- Any uncertain field is explicitly listed.

---

## 8. Expected Outcomes

After the first batch:

- `gold-stratified-sample.md` has reviewed rows.
- Several subtopic, reasoning, and archetype pages have real calibration anchors.
- The team has examples of full, partial, and low model agreement.
- Schema gaps are visible before the full corpus is reviewed.
- Future concept-pattern maps have trustworthy calibration targets.
