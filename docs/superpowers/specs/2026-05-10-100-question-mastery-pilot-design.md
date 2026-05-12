# 100-Question Mastery Pilot Design

## Purpose

BioBloom should pivot the next milestone away from new question generation and toward deep mastery of official USABO Open Exam questions already present in the private corpus.

The pilot will select 100 official questions and turn each one into a high-quality learning record that helps Cindy understand the biology, the reasoning pattern, the distractors, and the transfer skill needed for similar future questions.

This pilot is not a student-facing web app milestone. It is a content-quality and learning-workflow milestone. The parent-facing selection mechanism should be simple: choose a confidence threshold, then use the selected subset with model-produced explanations and caution notes.

## Source Context

The repository already contains:

- 1082 per-question wiki records under `wiki/usabo-open-exam/questions/`.
- The existing 25-question `wiki/usabo-open-exam/calibration-sets/gold-stratified-sample.md`.
- A schema for question metadata under `wiki/usabo-open-exam/schema.md`.
- A three-model calibration review workflow under `docs/three-model-calibration-review-design.md`.

The 100-question pilot should extend the current calibration wiki structure instead of creating a parallel system.

## Selection Strategy

The pilot set will be a stratified mastery sample.

Selection rules:

- Include all 25 questions from the existing gold stratified sample.
- Add 75 more questions from the 1082-question corpus.
- Cover all four exam stages: Early, Middle, Late, and Recent.
- Bias the added questions toward Recent style because it better reflects current Open Exam pressure.
- Preserve enough older questions to cover durable fundamentals that recur across years.
- Cover major high-yield subtopics, including genetics, physiology, ecology/evolution, plants, molecular/cell biology, lab methods, immunology, and metabolism.
- Include all difficulty bands: `core_recall`, `applied_medium`, `modern_medium`, and `upper_bound_hard`.
- Include representative reasoning formats: calculation, visual/data interpretation, experimental control, mechanism perturbation, negation traps, Roman statements, and cross-topic integration.
- Include answer-key irregularities only when useful for calibration or audit; unsafe questions should not be treated as clean student mastery items.

The initial pilot manifest will live beside the existing calibration sets:

```text
wiki/usabo-open-exam/calibration-sets/100-question-mastery-pilot.md
```

## Mastery Learning Note

Each selected question will receive a mastery learning note. The note may live inside the per-question page at first, because those pages already hold private full official text.

Required fields:

- `mastery_status`: `not_started`, `drafted`, `model_reviewed`, `human_reviewed`, or `student_ready`.
- `student_use`: `mastery`, `calibration_only`, or `excluded`.
- `key_biology_confidence`: 0.00-1.00 confidence that the official key is biologically correct and safe to teach as-is.
- `confidence_reason`: compact explanation of why the confidence score was assigned.
- `caution_note`: student-visible caveat when the key, wording, figure, or biology is imperfect.
- `correct_answer_explanation`: why the keyed answer is correct.
- `distractor_analysis`: why each wrong option is wrong.
- `hint_ladder`: progressive hints from light nudge to near-solution.
- `core_concepts`: concept wiki or textbook-linked concepts needed to solve the question.
- `source_anchors`: Campbell or other textbook anchors when available.
- `misconception_tags`: common wrong ideas exposed by the distractors.
- `reasoning_pattern`: the solving move, not just the content topic.
- `generalization_note`: how to recognize and solve a similar question with different surface details.
- `similar_questions`: links to other official questions requiring similar knowledge, skill, or reasoning.
- `mastery_checklist`: student-facing checks for whether the question is truly understood.

The learning note should be explanatory and student-useful, but it should remain private if it depends on full official question text.

Status and selection semantics:

The original status fields are supporting evidence, not the primary selection system. The primary selector is `key_biology_confidence`.

- `key_biology_confidence >= 0.85` means the item can enter the first core-practice subset.
- `key_biology_confidence 0.65-0.84` means the item may be used with a visible caution note.
- `key_biology_confidence 0.35-0.64` means the item should be used only as an exam-ambiguity example.
- `key_biology_confidence < 0.35` means the item should be excluded from normal practice.

- `student_use: mastery` means the question is eligible to become a student practice/mastery item if the explanations are accepted.
- `student_use: calibration_only` means the item is useful for understanding exam style, traps, or answer-key problems, but should not be presented as a clean mastery exercise until a human resolves the issue.
- `student_use: excluded` means the item should not be used for student mastery because the official item is disregarded, biologically unsafe, or otherwise not a clean anchor.
- `mastery_status: drafted` means a model or script has produced a draft note. It is not a quality judgment.
- `mastery_status: model_reviewed` means at least one model output passed schema validation.
- `mastery_status: human_reviewed` means a human has checked answer safety, explanation quality, and similar-question links.
- `mastery_status: student_ready` means a human accepted the note for Cindy-facing use.

Model outputs should not mark a note `student_ready`. Models may recommend `ready_for_human_review`, `needs_human_review`, `calibration_only`, or `excluded`; the consolidation step should convert those labels into confidence evidence instead of asking the parent to adjudicate biology manually.

## Confidence-Based Selection

The project should not depend on expert human review before selecting a useful student subset. Instead, the system derives a confidence score from all available model evidence:

- model agreement with the official key,
- selected-answer agreement or disagreement,
- uncertainty notes,
- `student_use` recommendations,
- `recommended_mastery_status` recommendations,
- excluded/disregarded-answer signals.

The confidence layer emits:

```yaml
question_id: 2024-Q01
key_biology_confidence: 0.92
student_subset: core_practice|practice_with_caution|exam_ambiguity|exclude_from_core
model_key_votes:
  codex: true|false|uncertain
  gemini: true|false|uncertain
  claude: true|false|uncertain
confidence_reason: "why the score was assigned"
caution_note: "student-visible caveat, or empty string"
```

The initial confidence scores can be derived from existing model outputs without rerunning models. Future model prompts may ask Gemini, Codex, or Claude to emit explicit `key_biology_confidence`, but reruns should wait until the scoring schema is stable.

## Similar-Question Association

Similar-question links are first-class pilot output, but they should be high-precision rather than high-volume.

Each selected question should link to related questions through at least one of these relationship types:

- `same_concept`: questions requiring the same biological knowledge.
- `same_reasoning`: questions solved with the same reasoning move, such as perturbation prediction or conditional probability.
- `same_skill`: questions requiring the same test-taking skill, such as reading a blot, rejecting a negation trap, or interpreting a graph.
- `same_misconception`: questions where the same wrong idea causes common errors.
- `same_archetype`: questions matching an existing calibration archetype.

For each similar-question link, the record should include a short reason. A useful link says why the questions belong together, not just that they share a tag. Model drafts should propose at most two high-confidence links per question; the consolidation step can expand the graph later from reviewed links and metadata.

Example shape:

```yaml
similar_questions:
  - question_id: 2021-Q02
    relationship: same_skill
    reason: "Both require interpreting protein-assay evidence rather than recalling the method name."
  - question_id: 2019-Q06
    relationship: same_reasoning
    reason: "Both ask which molecular tool best tests a causal mechanism."
```

Associations can initially be model-suggested and human-reviewed. They do not need to be perfect globally in the first pass, but links shown to Cindy should be reviewed.

## Multi-Model Review Workflow

The existing three-model review workflow should be adapted from calibration review to learning-note review.

Recommended roles:

- Solver: answers the question and explains the reasoning without relying on the key.
- Teacher: writes the hint ladder, distractor explanations, and mastery checklist.
- Concept mapper: links the question to concept wiki entries, textbook anchors, and similar questions.
- Skeptic: checks for ambiguity, weak explanations, misleading hints, or unsafe answer-key assumptions.

The consensus/confidence step should identify:

- agreement on the correct answer and reasoning,
- disagreements in distractor analysis,
- missing concepts or weak source anchors,
- questionable similar-question links,
- a model-derived `key_biology_confidence`,
- a student subset band based on the selected threshold,
- a caution note for imperfect but still educational questions.

Human expert review is no longer assumed for selecting the first subset. The parent can choose a threshold, for example `>= 0.85`, and rely on model-produced explanations plus caution notes.

## Crystal-Clear Completion Criteria

A question is crystal clear when Cindy can:

- explain why the keyed answer is correct without relying on the option letter,
- reject every distractor using a specific biological reason,
- name the core concept being tested,
- identify the reasoning move required by the question,
- recognize at least one similar question pattern,
- know exactly what to review if she misses the question,
- solve a related question without memorizing the original surface wording.

The system should avoid marking a question as mastered only because the final answer was correct.

## Architecture Boundaries

The pilot should keep these concerns separate:

- Selection manifest: which 100 questions are in scope and why.
- Per-question metadata: existing calibration fields from `schema.md`.
- Mastery learning note: explanation, hints, distractors, concepts, and mastery checklist.
- Confidence consolidation: per-question key-correctness confidence and subset recommendation.
- Similar-question graph: reviewed relationships among questions.
- Model review artifacts: raw model outputs, consensus, and review logs.

This separation keeps the content usable before a web app exists and avoids coupling the pilot to one future interface.

## Data Flow

Proposed flow:

```text
existing question pages
  -> 100-question pilot manifest
  -> model-generated mastery note drafts
  -> model-generated similar-question suggestions
  -> confidence consolidation report and CSV
  -> threshold-selected practice subset
  -> mastery notes with explanations, distractor analysis, hints, and caution notes
  -> later practice or review UI
```

## Error Handling And Safety

Answer-key irregularities should be explicit:

- `normal` questions can become student mastery items.
- `missing`, `disregarded`, `or_answer`, `multi_answer`, and `needs_verification` questions require special handling.
- A question with unresolved answer-key or biology ambiguity should be marked `calibration_only` or `excluded`, not `student_ready`.

Source copyright boundaries remain unchanged:

- Full official text may remain in private per-question pages.
- Public or shareable outputs should use paraphrased descriptions and original explanations.
- Campbell anchors should identify relevant source locations or concepts without redistributing long textbook passages.

## Testing And Validation

Validation should cover:

- The pilot manifest contains exactly 100 unique question IDs.
- All included question IDs resolve to existing per-question pages.
- Every selected question has a `student_use` value.
- Every confidence row has `question_id`, `key_biology_confidence`, `student_subset`, model key votes, `confidence_reason`, and `caution_note`.
- `key_biology_confidence` values are between 0.00 and 1.00.
- Confidence reports include threshold bands and one row per pilot question.
- Every `student_ready` question has all required mastery-note fields.
- Every `student_ready` question has either at least one reviewed high-confidence similar-question link or an explicit `similar_questions: []` decision.
- Similar-question links resolve to existing question IDs.
- Unsafe answer-key statuses cannot be marked `student_ready` without an explicit human override.

Initial implementation can use lightweight Markdown/YAML validation before any database or web UI exists.

## Out Of Scope

The pilot does not include:

- generating new original questions,
- building the full student-facing web app,
- completing all 1082 question notes,
- making public/shareable official-question explanations,
- perfect global graph clustering across the full corpus.

Those can follow after the 100-question pilot proves the note format, review process, and similar-question association model.
