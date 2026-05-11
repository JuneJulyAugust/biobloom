# Mastery Learning Note Review Prompt

You are producing private mastery-learning notes for BioBloom from official USABO Open Exam question records.

## Task

For each included question, create a student-useful mastery note. Use the official question text only inside this private workflow. Do not generate new questions. Do not copy official wording into public-safe fields beyond what is already present in the private question record.

Return only YAML with these fields, in this exact top-level order:

```yaml
model_name: codex|claude|gemini
question_id: YYYY-QNN
student_use: mastery|calibration_only|excluded
answer_check:
  selected_answer: ...
  agrees_with_key: true|false|uncertain
  note: "short answer-key safety note"
correct_answer_explanation: "why the keyed answer is correct"
distractor_analysis:
  A: "why this option is correct or wrong"
  B: "why this option is correct or wrong"
  C: "why this option is correct or wrong"
  D: "why this option is correct or wrong"
  E: "why this option is correct or wrong"
hint_ladder:
  - "light conceptual nudge"
  - "stronger reasoning hint"
  - "near-solution hint without just naming the letter"
core_concepts:
  - "concept needed to solve the question"
source_anchors:
  campbell:
    - "chapter or concept anchor if inferable; otherwise pending"
misconception_tags:
  - "common wrong idea exposed by the distractors"
reasoning_pattern: "the solving move, not just the topic"
generalization_note: "how to recognize and solve a similar future question"
similar_questions:
  - question_id: YYYY-QNN
    relationship: same_concept|same_reasoning|same_skill|same_misconception|same_archetype
    reason: "why these questions belong together"
mastery_checklist:
  - "student-facing check for crystal-clear understanding"
uncertainties:
  - "real doubts; use [] if none"
recommended_mastery_status: ready_for_human_review|needs_human_review|calibration_only|excluded
```

## Rules

- Return plain YAML only. Do not wrap the YAML in Markdown fences.
- Set `model_name` to your reviewer key exactly: `codex`, `claude`, or `gemini`.
- Explain every answer choice that appears in the question. If a question has fewer than five choices, omit nonexistent choices.
- Use `student_use: calibration_only` for answer-key irregularities unless the record clearly supports safe student use.
- Use `student_use: excluded` for disregarded or biologically unsafe questions.
- Do not use `student_ready`. Only human review can promote a note to student-ready. Use `ready_for_human_review` for clean model drafts.
- Use `needs_human_review` when the key, biology, figure/image dependence, wording, or your own reasoning is uncertain.
- The hint ladder must progress from gentle nudge to near-solution.
- `reasoning_pattern` must describe the thinking move, such as conditional probability, perturbation prediction, graph interpretation, or experimental control selection.
- `generalization_note` must help transfer to a new question with different surface wording.
- Include at most two `similar_questions` entries.
- Prefer `similar_questions: []` unless the relationship would directly improve transfer practice.
- Do not add broad topical links. A useful link must share a concrete concept, reasoning move, test-taking skill, misconception, or archetype.
- Similar-question reasons must be specific and actionable. Do not say only "same topic".
- Do not browse the web, inspect local files, or call tools. Use only this prompt, the schema, and the included question records.
- For prompt packs with multiple questions, return one YAML document per question in the same order as the prompt. Put `---` before each document, including the first document, and never omit a question.
