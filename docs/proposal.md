# BioBloom Project Proposal

## 1. Purpose

BioBloom is a private USABO Open Exam preparation system for Cindy. It should help her move from Campbell Biology understanding to olympiad-style reasoning through calibrated practice, high-quality explanations, wrong-answer diagnosis, and targeted repair.

The project should not start by generating large volumes of questions. It should first build a reliable calibration and source-grounding pipeline so generated questions are biologically correct, unambiguous, and close to real USABO Open Exam style.

---

## 2. Overall Pipeline

The working pipeline is:

```text
USABO markdown files
  -> exam calibration wiki

Campbell PDF files
  -> concept/source wiki

calibration wiki + concept wiki
  -> concept-pattern map
  -> question blueprints
  -> generated original MCQs
  -> multi-agent review
  -> reviewed/gold question bank
```

The exam calibration wiki defines target style, difficulty, format pressure, and recurring templates. The Campbell concept/source wiki defines the biology and source anchors. The concept-pattern map connects the two before any question generation happens.

Detailed design docs:

- [USABO Calibration Wiki Design](calibration/usabo-calibration-wiki-design.md)
- [Concept Wiki Design](campbell-wiki/concept-wiki-design.md)
- [Calibration + Concept Wiki Design](calibration/calibration-concept-wiki-design.md)
- [Three-Model Calibration Review Design](calibration/three-model-calibration-review-design.md)

---

## 3. Current Source Material

The converted USABO Open Exam Markdown files live in `raw/markdown/{2003..2024}`. Manual and heuristic analysis lives in `raw/markdown/analysis`.

Important corpus facts from the first analysis pass:

- Years covered: 2003-2024.
- Parsed Open Exam questions: 1082.
- 2003 has 35 questions and 4 options.
- Most later years have 50 questions, but 2019 currently has 47 parsed questions and needs verification.
- Answer-key metadata includes irregular cases such as disregarded questions, `OR` answers, multi-answer keys, and a known 2013 answer-key gap.
- The current taxonomy is useful for prioritization, but not yet ground truth.
- `raw/markdown/analysis/data/open_exam_unclassified_questions.csv` contains 98 items that need manual classification.

The calibration layer should preserve uncertainty instead of pretending the corpus is already clean.

---

## 4. Guiding Principles

### Manual-first calibration

The failed automatic PDF/question extraction path has been removed. The next phase should treat the converted Markdown and analysis reports as source material for manual, LLM-assisted curation.

### Private full-text review, public-safe outputs

Official USABO materials and Campbell content are proprietary. BioBloom can use full official question text inside this private repository for local calibration review, but aggregate pages and any public/shareable outputs should emphasize metadata, paraphrased templates, source pointers, and original generated content.

### Separate content from task form

Modern USABO difficulty comes from both biology and presentation. Every calibrated item should track:

```text
knowledge target + task form
```

Examples:

- `Mendelian genetics + conditional probability`
- `plant transport + data figure`
- `molecular methods + experimental control`
- `cardiovascular physiology + pressure-flow reasoning`

### Build templates, not clones

Generated MCQs should imitate mechanism patterns, distractor styles, and difficulty bands without copying official wording, scenarios, or answer structures too closely.

---

## 5. Calibration Findings To Preserve

The first-round Open Exam analysis surfaced 32 subtopics across all four stages. The calibration wiki covers every one of them; pruning to a top-N list is rejected because lower-frequency subtopics still appear on the exam and modern differentiators (lab methods, immunology, plant transport, development) under-rank by raw hits while over-indexing in Recent style.

The 12 highest-frequency subtopics are kept here as **build-order guidance** for the calibration wiki, not as a coverage filter:

| Rank | Subtopic                                         | Calibration value                                          |
| ---: | ------------------------------------------------ | ---------------------------------------------------------- |
|    1 | Cardiovascular, respiratory, and renal systems   | pressure-flow, gas exchange, renal transport, homeostasis  |
|    2 | Mendelian genetics and probability               | crosses, carrier risk, conditional probability             |
|    3 | Microbiology, viruses, bacteria, and pathogens   | pathogen scenarios, plasmids, genetic exchange, resistance |
|    4 | Population/community ecology and biodiversity    | population models, community inference, diversity metrics  |
|    5 | Evolution, selection, adaptation, and speciation | selection logic, isolation, adaptation scenarios           |
|    6 | Plant tissues, xylem/phloem, and water transport | source-sink logic, water potential, tissue function        |
|    7 | Plant reproduction, development, and life cycles | ABC flower model, alternation of generations, mutants      |
|    8 | Neurophysiology, muscle, and sensory systems     | action potentials, synapses, muscle mechanism              |
|    9 | Lab methods, biotechnology, and molecular tools  | PCR, gels, blots, sequencing, CRISPR, method choice        |
|   10 | Development, reproduction, and embryology        | fate maps, morphogens, developmental perturbation          |
|   11 | Endocrine feedback and homeostasis               | axis feedback, perturbation prediction                     |
|   12 | Immunology, inflammation, and host defense       | immune cells, antibodies, pathogen response                |

The full subtopic list (including biomolecules/tests, protein structure/enzymes, photosynthesis, transcription/translation, phylogeny, ecosystems, pedigrees, membrane transport, organelles, DNA replication, cell cycle/cancer, behavior/ethology, digestion/metabolism, plant hormones, Hardy-Weinberg, membrane structure, cell signaling, linkage/recombination, polygenic traits) lives in `raw/markdown/analysis/data/open_exam_subtopic_summary.csv` and is mirrored in the wiki's `schema.md`.

Important task-form findings:

- Negation traps appear in about 27% of parsed questions.
- Quantitative/calculation cues appear in about 15%.
- Data/figure/table reasoning appears in about 15% and rises in recent exams.
- Experimental/control reasoning appears in about 9%.
- Roman/multi-statement prompts rise in the Recent stage.
- Select-all/multi-answer format is concentrated in 2010-2017 and absent in the parsed 2019-2024 files.

These findings should guide both the calibration wiki and the later blueprint generator.

---

## 6. Campbell Concept/Source Wiki

The Campbell pipeline should run after the exam calibration wiki has enough structure to identify which concepts and patterns matter.

Recommended flow:

```text
Campbell PDF files
  -> page images + source-preserving raw Markdown
  -> concept/source wiki
  -> concept cards
  -> figure notes
  -> misconception notes
```

The concept/source wiki should contain original summarized learning material with source anchors, not redistributed textbook text. Important figures should become first-class learning objects when they support question generation.

---

## 7. Concept-Pattern Map

The concept-pattern map is the integration layer between the source wiki and calibration wiki.

It should answer:

- Which Campbell concepts support each high-yield USABO subtopic?
- Which reasoning patterns are natural for each concept?
- Which distractor families are biologically plausible?
- Which difficulty knobs create USABO-style depth without unfair ambiguity?

This map should drive question blueprints rather than letting a model invent questions directly from a chapter title.

---

## 8. Blueprint And Review Pipeline

A blueprint is a constrained recipe for creating one original question. It should specify source anchors, calibration archetype, difficulty band, allowed task forms, reasoning chain, distractor strategy, near-duplicate risks, explanation requirements, and hint requirements.

Pipeline:

```text
concept-pattern map
  -> question blueprint
  -> generated original MCQ
  -> independent solver review
  -> skeptic ambiguity review
  -> source-grounding review
  -> USABO-style calibration review
  -> teacher explanation review
  -> reviewed/gold question bank
```

Agent roles should be distinct:

- Generator: creates original MCQs from blueprints.
- Solver: answers without seeing the key.
- Skeptic: looks for ambiguity, multiple correct answers, or hidden assumptions.
- Fact checker: verifies source grounding against the concept wiki.
- Calibrator: compares task form and difficulty to the exam calibration wiki.
- Teacher: improves hints, explanations, and wrong-answer feedback.

A question is accepted only when the review record explains why it is biologically correct, unambiguous, source-grounded, and appropriately calibrated.

---

## 9. Near-Term Plan

1. Clean stale extraction scaffold: completed. The failed automatic extraction modules and tests were removed from `src/biobloom` and `tests`.
2. Build the USABO calibration wiki skeleton under `wiki/usabo-open-exam/`, following [USABO Calibration Wiki Design](calibration/usabo-calibration-wiki-design.md). Cover every subtopic in the consolidated taxonomy, not just a top-N slice.
3. Hand-label a stratified gold calibration sample instead of attempting all 1082 questions in one pass.
4. Build a Campbell concept/source wiki for one high-yield pilot area, following [Concept Wiki Design](campbell-wiki/concept-wiki-design.md).
5. Create the first concept-pattern map and 5-10 archetype-backed blueprints, following [Calibration + Concept Wiki Design](calibration/calibration-concept-wiki-design.md).
6. Generate a small original question batch and run multi-agent review.

The first meaningful content milestone is not a large bank. It is a small, defensible reviewed set that proves the pipeline works.

---

## 10. Success Criteria

The project is on track when BioBloom can produce original MCQs that are:

- biologically correct
- unambiguous
- source-grounded
- calibrated to USABO style
- equipped with hints and explanations
- tagged by concept, reasoning pattern, difficulty, and misconception
- reviewed before entering the gold bank

The student-facing system can come later. The current priority is building the content-quality machinery that will make the practice system worth using.

---

## 11. Summary

BioBloom should be built from calibration outward:

```text
first understand USABO style
then build source-grounded Campbell concepts
then map concepts to patterns
then generate blueprints
then generate original MCQs
then review hard before accepting anything
```

The immediate next artifact is the USABO Open Exam calibration wiki, seeded from `raw/markdown/analysis` and refined by manual review.
