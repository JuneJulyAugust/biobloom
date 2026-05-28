# Pillar 4 — Authored Chapter Questions (Design)

Build original, chapter-organized practice questions that strengthen Cindy's core
Campbell understanding and prepare her to solve the real USABO Open Exam questions
mapped to each chapter. This is pillar 4 of the five-pillar BioBloom study system
([proposal.md](../../proposal.md) §2).

- **Depends on:** Pillar 1 concept wiki and essentials sheets, pillar 2
  question→chapter tags, and pillar 3 per-question analyses.
- **Feeds:** Pillar 5 web app: read a chapter → practice authored questions →
  practice mapped USABO questions with analyses.
- **Pilot chapter:** `ch15` — The Chromosomal Basis of Inheritance.

## 1. Purpose and Invariant

Authored questions are a **learning ramp**, not fake USABO exams. Each question must
train one clear concept, misconception, or reasoning move from a Campbell chapter,
then explain it with the same learner-facing care used in the real-question
analyses.

The invariant:

> Every authored question must be original, chapter-grounded, easier than a typical
> USABO item, and useful before the student attempts the historical USABO questions
> for that chapter.

Consequences:

- Questions may use USABO-style reasoning patterns, but they must not copy official
  stems, answer choices, figures, or distinctive scenarios.
- Difficulty comes from clean concept use, not tricky wording.
- The explanation is part of the artifact, not an afterthought.
- Every biological claim must trace to a Campbell concept page, essentials sheet, or
  book-page anchor.

## 2. Locked Decisions

1. **Data first.** Before authoring, build chapter and concept distribution tables
   from the existing tagged USABO corpus. The authored-question allocation follows
   evidence, not intuition.
2. **Floor + evidence weighting.** Every chapter gets a minimum practice set; extra
   questions go to chapters and concepts that are frequent, recent, integrative, or
   repeatedly cited in historical question analyses.
3. **Pilot on `ch15`.** The first authored bank will be `ch15`, because recent
   USABO years heavily test chromosomal inheritance, linkage, recombination, sex
   linkage, chromosome alterations, and non-Mendelian inheritance.
4. **Organized chapter bank.** Authored questions live beside the chapter they teach,
   under `wiki/campbell-12e/<chapter>/authored-questions/`.
5. **Same analysis standard as pillar 3.** Every authored question includes an
   `## Analysis` section with the same core structure as USABO question analyses:
   plain-words decoding, core rule, what to know, hints, active recall,
   walkthrough, answer, distractor traps, gap check, and read-more anchors.
6. **Bridge-first drafting.** Historical USABO bridge questions are selected before
   a stem is drafted, so the authored item intentionally prepares the student for
   real mapped questions.
7. **Multi-agent review after drafting.** Generation creates candidates; role review
   decides whether a question is accepted, revised, or rejected.

## 3. Data Analysis Phase

The data phase produces a structured data artifact plus a human-readable report
before any question authoring:

```text
wiki/usabo-open-exam/plots/pillar4-primary-chapter-distribution.svg
wiki/usabo-open-exam/plots/pillar4-primary-secondary-distribution.svg
wiki/usabo-open-exam/plots/pillar4-recent-distribution.svg
wiki/usabo-open-exam/plots/pillar4-ch15-concept-demand.svg
wiki/usabo-open-exam/plots/pillar4-ch15-bridge-coverage.svg
wiki/usabo-open-exam/plots/pillar4-ch15-progression-mix.svg
wiki/usabo-open-exam/pillar4-chapter-demand.json
wiki/usabo-open-exam/pillar4-chapter-demand.md
```

The JSON file is the canonical machine-readable artifact for downstream authoring
agents and scripts. The Markdown report is for human review and must include both
tables and plots, generated from the same in-memory data so the artifacts cannot
drift.

The report uses the existing source of truth:

- `wiki/usabo-open-exam/questions/{year}/QNN.md` frontmatter:
  `primary_chapter`, `secondary_chapters`, `source_anchors.campbell`,
  `reasoning_tags`, `format_tags`, `difficulty_axes`, `stage`, `year`.
- `## Analysis` sections for unique Campbell `book_page` citation coverage.
- `wiki/usabo-open-exam/chapter-catalog.md` for valid chapter/concept slugs.
- `wiki/campbell-12e/<chapter>/index.md`, `essentials.md`, concept pages, and
  misconceptions pages for authored-question source material.

The report must include:

- **Primary chapter distribution:** one count per question by `primary_chapter`.
- **Primary + secondary distribution:** a question counts for its primary and every
  secondary chapter. This captures integrative resurfacing.
- **Recent distribution:** the same counts restricted to `2018–2024`, because recent
  exams better reflect current style.
- **Concept-anchor distribution:** counts by `source_anchors.campbell` concept slug.
- **Page coverage:** unique historical questions per Campbell `book_page`, not raw
  citation mentions. A page cited ten times in one analysis still counts once for
  that question.
- **Concept coverage gaps:** chapter concepts with many historical anchors, few
  anchors, or no historical anchors.
- **Reasoning-skill profile:** per chapter, count data/figure, experimental,
  quantitative, multi-statement, elimination, and negation patterns when available.
- **Recommended authored-question allocation:** per chapter and per concept.

The Markdown report must include embedded SVG plots for the main comparisons:

- primary chapter distribution,
- primary+secondary chapter distribution,
- recent primary+secondary chapter distribution,
- `ch15` concept demand,
- `ch15` historical bridge coverage by concept,
- and `ch15` recommended progression-stage mix.

Plots are explanatory, not the source of truth. The JSON data and Markdown tables
remain the exact values; plots visualize those values for review.

The JSON artifact must expose exact quotas and bridge seeds without requiring a
reader to parse Markdown tables. Its top-level shape:

```json
{
  "generated_from": {
    "question_root": "wiki/usabo-open-exam/questions",
    "recent_years": [2018, 2019, 2020, 2021, 2022, 2023, 2024]
  },
  "chapters": {
    "ch15": {
      "recommended_question_count": 30,
      "demand_bucket": "high",
      "concepts": [
        {
          "concept": "ch15/sex-linked-inheritance",
          "recommended_question_count": 5,
          "historical_bridges": ["2024-Q35"]
        }
      ]
    }
  }
}
```

Early read-only profiling of the existing corpus showed that all 1082 parsed
questions are tagged and analyzed; `secondary_chapters` are common enough to include
in allocation; and `ch04` has no primary historical questions, so the allocation
must preserve a floor for low-frequency but foundational chapters.

## 4. Allocation Rule

The allocation is deliberately simple and inspectable.

Each chapter receives:

- **Minimum floor:** 12 authored questions.
- **Standard target:** 20 authored questions for moderate-demand chapters.
- **High-demand target:** 30 authored questions for frequent or recent chapters.
- **Very-high-demand target:** 36 authored questions by default; may increase to 40
  only when human review records a reason in the demand report.

The demand score should be computed from normalized evidence:

```text
demand =
  0.35 * primary_share
+ 0.20 * primary_plus_secondary_share
+ 0.25 * recent_primary_plus_secondary_share
+ 0.10 * concept_recurrence_share
+ 0.10 * reasoning_complexity_share
```

Each share is normalized across chapters for that metric. For example,
`primary_share` is the chapter's primary-question count divided by the total primary
question count; `recent_primary_plus_secondary_share` is the chapter's recent
primary+secondary count divided by the total recent primary+secondary count.

Rules:

- `primary_share` prevents secondary mentions from overwhelming what the exam mainly
  tests.
- `primary_plus_secondary_share` keeps integrative chapters visible.
- `recent_primary_plus_secondary_share` gives current exam style real influence.
- `concept_recurrence_share` identifies concepts and pages tested again and again.
- `reasoning_complexity_share` gives extra authored practice to chapters where
  students need calculations, diagrams, experiments, or multi-step reasoning.
- No chapter may fall below the floor unless we explicitly decide the chapter should
  not be practiced.

Bucket mapping:

| Demand rule | Bucket | Target |
| --- | --- | --- |
| `demand >= 0.050` | very_high | 36 |
| `0.030 <= demand < 0.050` | high | 30 |
| `0.015 <= demand < 0.030` | standard | 20 |
| `demand < 0.015` | floor | 12 |
| `primary_share == 0` and `recent_primary_plus_secondary_share < 0.015` | floor | 12 |

If a chapter lands near a threshold, the deterministic score still controls the
initial allocation; human review can adjust the target only by recording a note in
the demand report. The only allowed automatic targets are 12, 20, 30, and 36; a
manual review may raise a `very_high` chapter from 36 to 40.

For `ch15`, the first pilot should target **30 questions** unless the final data
report argues for a smaller or larger count.

## 5. Authored Question Organization

Each chapter gets a small, navigable question bank:

```text
wiki/campbell-12e/ch15-the-chromosomal-basis-of-inheritance/
  authored-questions/
    index.md
    Q001.md
    Q002.md
    Q003.md
```

Additional files continue the same `QNNN.md` numbering pattern.

The `index.md` file is the chapter control panel:

```markdown
# Chapter 15 Authored Questions

| ID | Concept | Progression | Skill | Difficulty | Status | Historical bridge |
| --- | --- | --- | --- | --- | --- | --- |
| ch15-AQ001 | ch15/sex-linked-inheritance | rule_application | sex-linked probability | foundation | accepted | 2024-Q35 |
```

Each question file uses one YAML frontmatter block with these required fields:

```yaml
question_id: ch15-AQ001
chapter: ch15
concepts:
  - ch15/sex-linked-inheritance
source_anchors:
  campbell:
    - ch15/sex-linked-inheritance
    - book_page 299
historical_bridges:
  - 2024-Q35
bridge_objective: "Practice the sex-linked inheritance rule in a simpler one-step setup before attempting the historical bridge."
question_type: single_answer
progression_stage: rule_application
skill:
  - sex_linked_probability
difficulty: foundation
misconceptions:
  - treating_fathers_as_carriers_for_x_linked_traits
status: draft
review:
  middle_school_student: pending
  undergraduate: pending
  phd: pending
  teacher: pending
  exam_ramp: pending
```

The authoring seed must be chosen before the stem is drafted:

1. Pick the concept and quota from `pillar4-chapter-demand.json`.
2. Pick at least one `historical_bridges` ID from that concept's bridge list.
3. Write `bridge_objective` in one sentence: what smaller skill this authored
   question teaches before the student attempts the historical bridge.
4. Draft the question and analysis from that seed.

`historical_bridges: []` is allowed only when the demand report shows no historical
bridge for the target concept. An accepted question must either list at least one
real `YYYY-QNN` bridge or carry `bridge_objective: "No historical bridge; foundation
coverage for an untested chapter concept."`

Use `ch15-AQNNN` IDs so authored questions never collide with official
`YYYY-QNN` IDs.

## 6. Authored Question Format

The first pilot uses single-answer multiple choice with five options, because that
keeps the student practicing USABO-style elimination while the biological task stays
easier than a real exam question.

Required body order:

1. `# ch15-AQNNN`
2. YAML frontmatter.
3. `## Question` with one original stem and five answer choices.
4. `## Analysis`.
5. `### In plain words` — restate the task in simple language.
6. `### Core rule` — state the one rule or decision test that solves the item.
7. `### What you need to know` — define the required terms and facts.
8. `### Word roots / memory hooks` — short hooks for technical vocabulary.
9. `### Hints` — exactly three hints: Orient, Concept, Apply.
10. `### Try it yourself` — one active-recall prompt.
11. `### Why this question is hard` — name the trap or reasoning obstacle.
12. `### Reasoning walkthrough` — deconstruct the stem, identify the principle,
    evaluate options, identify pitfalls, and conclude.
13. `### Answer — <letter>` — explain the correct choice.
14. `**Each option:**` — explain why every answer choice is correct or wrong and
    name the trap when a distractor is diagnostic.
15. `### Gap check` — list recall needs and reasoning skill.
16. `### Read more` — cite Campbell pages and concept links.

The analysis should be slightly shorter than a real USABO analysis when the concept
is simple, but it must not omit the teaching moves Cindy needs: plain-language
decoding, formula-first rule, hints, option traps, and source anchors.

`progression_stage` must use one of these enum values:

- `foundation_recall`
- `rule_application`
- `misconception_repair`
- `bridge_reasoning`
- `data_figure`
- `quantitative`

## 7. Question Mix

Each chapter allocation should be split into a small progression:

1. **`foundation_recall`:** definitions and direct recognition.
2. **`rule_application`:** one-step use of a model or decision rule.
3. **`misconception_repair`:** plausible wrong ideas made explicit.
4. **`bridge_reasoning`:** simplified versions of the reasoning moves seen in mapped
   USABO questions.
5. **`data_figure`:** graph, figure, pedigree, table, or image interpretation.
6. **`quantitative`:** calculations, proportions, map distances, probabilities, or
   numerical prediction.

The chapter index and JSON demand artifact must count questions by
`progression_stage` so the pilot mix can be verified mechanically.

For `ch15`, the expected pilot mix is:

- Linkage and recombination/map distance.
- Sex-linked inheritance and sex-determination systems.
- Chromosome theory of inheritance.
- X inactivation.
- Chromosome number and structure alterations.
- Organelle inheritance, imprinting, and other non-Mendelian exceptions.
- One-step and two-step calculations under `quantitative`, but at a lower difficulty
  than official USABO questions.

## 8. Multi-Agent Review

Each drafted question is reviewed by role, with one tight responsibility per role:

- **Middle school student:** flags confusing wording, undefined vocabulary, and
  whether the question can be understood without extra context.
- **Undergraduate biology student:** checks whether the intended reasoning path is
  learnable and fair for a strong high-school student.
- **PhD/domain expert:** checks biological correctness, exceptions, and whether any
  distractor is accidentally true.
- **Teacher:** checks pedagogy: concept focus, hint ladder, explanation quality, and
  whether the distractors diagnose real misconceptions.
- **Exam-ramp reviewer:** checks whether the item prepares Cindy for the linked
  historical USABO questions without becoming too hard.

These are logical review responsibilities. For the `ch15` pilot, keep all five
responsibilities and record a separate outcome for each role. The implementation may
batch multiple roles into one model call if the output still preserves separate
role verdicts and comments. At larger scale, roles may be merged only after the
pilot shows that a merge preserves the same defect detection quality.

Review outcomes:

- `accepted`: all major concerns resolved.
- `needs_revision`: useful question, but wording, biology, or pedagogy needs repair.
- `rejected`: concept target is wrong, too close to official material, too hard, or
  not worth salvaging.

Do not count a question toward the chapter allocation until it is `accepted`.

## 9. Pilot Acceptance Criteria

The `ch15` pilot is complete when:

1. The chapter demand JSON and Markdown report exist and include the data listed in
   §3.
2. `ch15` has an authored-question index and the approved pilot count.
3. Each authored question has valid frontmatter, an original stem, five options, a
   correct answer, same-style analysis, source anchors, progression stage, and
   historical bridges selected before drafting.
4. Multi-agent review marks each counted question `accepted`.
5. The bank covers the major `ch15` concepts and the high-frequency historical
   bridges identified by the data report.
6. A short manual audit confirms no official USABO stem, answer choice set, or
   distinctive scenario was copied.

## 10. Non-Goals

- Do not build the web app in pillar 4.
- Do not create adaptive scheduling or spaced repetition yet.
- Do not scale all 56 chapters before the `ch15` pilot is reviewed.
- Do not create speculative question types beyond the first single-answer pilot.
- Do not rewrite pillar 2 tags or pillar 3 analyses unless the data report exposes a
  concrete tagging error that affects allocation.
