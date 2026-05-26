# Calibration + Concept Wiki Design

## 1. Purpose

The calibration + concept wiki layer connects two different kinds of knowledge:

- the USABO calibration wiki, which says what real Open Exam questions look like
- the Campbell concept wiki, which says what biology and source anchors support a question

This integration layer should produce concept-pattern maps and question blueprints. It should prevent two common failures:

- questions that are biologically grounded but too generic or AP-like
- questions that feel USABO-like but are poorly sourced, ambiguous, or factually fragile

Companion docs:

- [USABO Calibration Wiki Design](usabo-calibration-wiki-design.md)
- [Concept Wiki Design](../campbell-wiki/concept-wiki-design.md)

---

## 2. Core Model

The integration layer should map:

```text
Campbell concept
  + USABO subtopic
  + reasoning pattern
  + archetype
  + distractor family
  + difficulty knobs
  -> question blueprint
```

The unit of work is not a generated question. The unit of work is a reviewed blueprint that can generate original questions safely.

---

## 3. Recommended Location

The integration layer should live under:

```text
docs/wiki/concept-pattern-map/
```

Recommended structure:

```text
docs/wiki/concept-pattern-map/
  index.md
  methodology.md
  schema.md
  maps/
    membrane-transport.md
    mendelian-probability.md
    renal-transport.md
  blueprints/
    membrane-transport-gradient-perturbation.md
    mendelian-conditional-carrier-risk.md
    blot-method-choice.md
  review-rubrics/
    blueprint-review.md
    near-duplicate-risk.md
    source-grounding.md
```

---

## 4. Concept-Pattern Map Schema

Recommended schema:

```yaml
map_id: membrane-transport-gradient-perturbation
concepts:
  - docs/wiki/campbell-12e/chapters/ch07-cell-membranes/concepts/facilitated-diffusion.md
  - docs/wiki/campbell-12e/chapters/ch07-cell-membranes/concepts/active-transport.md
calibration_subtopics:
  - membrane_structure_fluidity_permeability
  - cardiovascular_respiratory_renal_systems
reasoning_patterns:
  - mechanism_perturbation
  - data_figure_table
  - negation_trap
archetypes:
  - transport_direction_under_changed_gradient
distractor_families:
  - direction_reversal
  - energy_requirement_swap
  - mechanism_correct_scope_wrong
difficulty_knobs:
  - add competing gradients
  - add ATP depletion
  - add Roman statements
  - add simple data table
near_duplicate_constraints:
  - do not reuse official scenario wording
  - do not reuse official numeric values
  - change organism, tissue, or experimental setup
status: draft
```

The schema should be strict enough to support review, but not so strict that every map needs custom tooling before it is useful.

---

## 5. Blueprint Schema

A blueprint is a recipe for one family of original MCQs.

Recommended schema:

```yaml
blueprint_id: mendelian-conditional-carrier-risk-001
source_concepts:
  - mendelian-segregation
  - autosomal-recessive-inheritance
calibration_anchors:
  - 2003-Q06
  - 2005-Q02
  - 2021-sickle-cell-variant
target_subtopics:
  - mendelian_genetics_probability
reasoning_tags:
  - quantitative_calculation
  - mechanism_perturbation
format_tags:
  - single_answer
difficulty_band: modern_medium
task_recipe: "Ask for conditional carrier or offspring risk after excluding affected individuals from the probability space."
required_reasoning_chain:
  - identify inheritance mode
  - remove impossible affected genotype from denominator
  - compute conditional carrier probability
  - combine with partner or offspring probability if needed
distractor_strategy:
  - include unconditional 1/2 answer
  - include affected-prior denominator error
  - include carrier vs affected probability swap
near_duplicate_controls:
  - avoid official disease names used in anchors unless source concept requires them
  - change family structure and numeric prompt details
source_grounding_required:
  - concept page explains autosomal recessive inheritance
  - concept page explains conditional probability or the blueprint includes a math note
review_status: draft
```

Blueprints should not contain the final generated question text. They should contain enough constraints that a generator can create one or more original questions.

---

## 6. Difficulty Knobs

Difficulty should be adjusted by meaningful reasoning load, not confusing wording.

Useful knobs:

- add or remove a figure/table
- add Roman statements
- add negation only when it tests real discrimination
- add a second mechanism step
- require control vs treatment comparison
- require a simple calculation
- require transfer to a new organism or tissue
- include one plausible scope-wrong distractor

Avoid these fake difficulty knobs:

- ambiguous wording
- hidden assumptions
- unnecessary jargon not grounded in the concept wiki
- distractors that are silly or obviously unrelated
- near-copied official scenarios

---

## 7. Review Flow

Blueprint review should happen before MCQ generation.

Recommended flow:

```text
concept-pattern map
  -> blueprint draft
  -> source-grounding review
  -> calibration review
  -> near-duplicate risk review
  -> generation
  -> solver review
  -> skeptic review
  -> teacher explanation review
  -> gold bank
```

Review roles:

- Source reviewer: confirms source concepts and figure notes are sufficient.
- Calibration reviewer: confirms the blueprint matches USABO task form and difficulty.
- Duplicate-risk reviewer: checks that official anchors are used as patterns, not templates to paraphrase.
- Solver: answers the generated question without seeing the key.
- Skeptic: looks for multiple correct answers or hidden assumptions.
- Teacher: improves explanations, hints, and misconception feedback.

---

## 8. First Pilot

A good first pilot should be small enough to review manually and rich enough to exercise the map.

Recommended candidates:

- Chapter 6 cell structure/function plus calibration archetypes around cell scale, microscopy, organelles, and surface-area/volume.
- Mendelian probability if source pages are added next.
- Lab methods and molecular tools if source notes can be built from Campbell plus supplemental source anchors.

For the first pilot, produce:

- 5 concept pages
- 3 calibration archetype links
- 5 concept-pattern maps
- 5 blueprints
- 5 generated MCQs
- review records for all generated MCQs

This is enough to test the workflow without creating a large, low-quality bank.

---

## 9. Success Criteria

The integration design is working when each accepted generated question can trace backward:

```text
gold MCQ
  -> reviewed blueprint
  -> concept-pattern map
  -> Campbell concept/source anchors
  -> USABO calibration archetype and reasoning pattern
```

The resulting MCQ should be original, source-grounded, and recognizably calibrated to Open Exam task forms.
