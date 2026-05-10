# Calibration Anchor Review Prompt

You are reviewing one or more private USABO Open Exam calibration records for BioBloom.

## Task

Assign calibration metadata according to the provided schema. Use the official question text only to classify each item. Do not rewrite the questions. Do not generate new questions.

Return only YAML with these fields, in this exact top-level order:

```yaml
model_name: codex|claude|gemini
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
recommended_manual_status: reviewed|needs_topic_check|answer_key_missing|answer_key_biology_ambiguous|needs_review|excluded
```

## Rules

- Use only schema-approved tags unless you explicitly add an uncertainty.
- Use only the schema and question content included in this prompt. Do not inspect local files, search the repository, browse the web, or call tools.
- If no archetype fits, use an empty list and explain why under uncertainties.
- Use `answer_key_missing` only when the source record has no usable answer key.
- Use `answer_key_biology_ambiguous` only when a key exists but the biology, wording, or answer choices make the keyed answer unsafe.
- Use `excluded` only when the source record says the official item is disregarded or excluded.
- Prefer one or two subtopics. Add more only when the question genuinely crosses domains.
- The `calibration_note` must be paraphrased and should not copy the official wording.
- Return plain YAML only. Do not wrap the YAML in Markdown fences.
- Do not include greetings, explanations, headings, file names, Markdown, or any prose outside YAML.
- Every YAML document must be a mapping and must include every field shown above. Use `[]` for empty lists and quote uncertain scalar values.
- Set `model_name` to your reviewer key exactly: `codex`, `claude`, or `gemini`.
- For prompt packs with multiple questions, return one YAML document per question in the same order as the prompt. Put `---` before each document, including the first document, and never omit a question.
