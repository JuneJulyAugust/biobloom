# Pillar 2 — Question → Chapter Map (Design)

Tag every USABO Open Exam question with the Campbell 12e chapter(s) it tests, so
questions can be served per chapter when Cindy studies a chapter. This is pillar 2
of the 5-pillar study system ([proposal.md](../../proposal.md) §2).

- **Depends on:** Pillar 1 textbook wiki (`wiki/campbell-12e/`), now complete for
  all 56 chapters.
- **Feeds:** Pillar 3 (per-question analysis) and Pillar 5 (web app: pick a
  chapter → practice its questions).
- **Corpus:** 1082 generated question pages under
  `wiki/usabo-open-exam/questions/{2003..2024}/QNN.md`.

---

## 1. Locked decisions

These were settled during brainstorming and are not open questions:

1. **Mapping model: primary + secondary.** Each question gets exactly one
   `primary_chapter` (the chapter it *mainly* tests) plus an optional
   `secondary_chapters` list (chapters it also touches). The primary field is the
   single-chapter assignment used to serve a chapter's core practice set;
   secondaries let an integrative question resurface when Cindy reaches a related
   chapter (free spaced review).
2. **Storage: on the question page.** The question's own
   `questions/YYYY/QNN.md` frontmatter is the single source of truth. No central
   map file (would duplicate `question_id` and drift); no chapter-side list (would
   duplicate a many-to-many question across chapter files). The chapter → questions
   view is **derived** from the question pages.
3. **Concept anchors reuse the existing field.** The schema already reserves
   `source_anchors.campbell` (currently `pending`). We fill it — no new field.

---

## 2. Data model

Each `questions/YYYY/QNN.md` frontmatter gains two fields and fills one existing
field:

```yaml
primary_chapter: ch06            # exactly one chapter slug; "pending" until tagged
secondary_chapters: [ch05]       # optional; [] when none
source_anchors:
  campbell:
    - ch06/endomembrane-system   # concept-level anchors, best-effort (replaces "pending")
    - ch06/cytoskeleton
```

Field rules:

- `primary_chapter`: one chapter slug (`ch01`..`ch56`), matching the wiki
  directory prefix. Value `pending` means "not yet tagged" — this is how coverage
  is measured (see §6). Every question resolves to exactly one primary chapter once
  tagged; integrative questions still pick the single best fit.
- `secondary_chapters`: list of chapter slugs the question also draws on. May be
  empty. Order: most-relevant first.
- `source_anchors.campbell`: list of `chXX/<concept-slug>` pointers, where
  `<concept-slug>` is a concept page `id:` under
  `wiki/campbell-12e/chXX-.../concepts/`. Best-effort; see §3 for the depth
  boundary. If a touched chapter has no concept page for the idea, anchor at chapter
  granularity only by listing the chapter under `secondary_chapters` and omitting a
  slug — never invent a slug.

The legacy `source_anchors.campbell_links` field (older records) migrates into
`source_anchors.campbell` when a question is touched.

---

## 3. Scope boundary: pillar 2 vs pillar 3

Concept linking can balloon into full analysis. Hold the line:

- **Pillar 2 (this spec):** chapter assignment + lightweight concept *pointers*.
  List the concept slug(s) a question draws on. No prose, no option-by-option
  reasoning, no "why each distractor is wrong."
- **Pillar 3 (later):** the grounded explanation — what it tests, why each option
  is right/wrong, links into the wiki.

If filling concept anchors for a question requires reading the textbook to decide
what it tests, that is pillar-3 work — record the chapter assignment, leave the
campbell anchor list at a coarse level, and move on. Pillar 2 must stay cheap
enough to run across 1082 questions.

---

## 4. Chapter assignment method

Existing per-question tags are unreliable for selection: only ~25 of 1082 pages
have `subtopics`/`knowledge_pillars` filled; the rest are `[]`/`pending`. So
selection is keyword-driven, not tag-driven.

Per chapter, the workflow is:

1. **Build a keyword set** for the chapter from its concept pages
   (`wiki/campbell-12e/chXX/concepts/*.md` titles + key terms).
2. **Scan raw markdown** (`raw/usabo-open-exam/markdown/*/*.md`, the immutable
   source) for those keywords to produce a candidate question list. Raw markdown is
   used (not the wiki pages) because it carries the full stem text.
3. **Read each candidate** and decide: is this chapter what the question *mainly*
   tests? If yes → `primary_chapter`. If it only touches the chapter →
   `secondary_chapters` on whatever its primary is.
4. **Fill** `secondary_chapters` and `source_anchors.campbell` per §2–§3.

### Chapter boundary rules (Ch6 pilot)

Ch6 "A Tour of the Cell" is **structure/tour only**. Adjacent chapters own the
*processes*, and a keyword match alone does not make a question Ch6:

| Surface cue | Likely primary chapter | Not Ch6 because |
| --- | --- | --- |
| mitochondria / chloroplast **structure**, endomembrane, cytoskeleton, organelle ID, microscopy, SA:V, ECM, junctions, plasmodesmata, nucleolus/ribosome **structure** | **ch06** | these are the tour itself |
| membrane **transport**, osmosis, electrochemical gradient | ch07 | Membrane Structure & Function |
| cellular respiration / ATP synthesis / electron transport | ch09 | mitochondria as a *reaction site* |
| photosynthesis / carbon fixation | ch10 | chloroplast as a *reaction site* |
| signal transduction, second messengers, receptors | ch11 | Cell Communication |
| cell cycle, mitosis, checkpoints, cancer | ch12 | The Cell Cycle |
| translation mechanism, ribosome *function in protein synthesis* | ch17 | Gene Expression |

A question mentioning a ribosome but testing translation → `primary_chapter: ch17`,
`secondary_chapters: [ch06]`. The same discipline (structure vs process) generalizes
to other chapters when scaling.

---

## 5. Derived chapter → questions index

Source of truth is the question pages; the chapter view is generated, not authored.

- **Artifact:** `wiki/usabo-open-exam/chapter-map.md` — one section per chapter,
  listing its **primary** questions then its **also-relevant** (secondary)
  questions, each linking to the question page.
- **Regeneration:** a read-only aggregation over question frontmatter. This only
  *aggregates* existing data (it does not synthesize), so a tiny generator script is
  acceptable here even though Stage-2 wiki *content* is agent-written. The script
  may live under `src/`; the committed `chapter-map.md` is the reviewable output.
  Until the script exists, the agent maintains the file by hand for tagged chapters.

The web app (pillar 5) reads the same frontmatter directly; `chapter-map.md` is a
human-reviewable convenience, not the app's data source.

---

## 6. Resumability across sessions and models

The corpus is large (1082 questions) and tagging will outlast a single context
window. The work must be resumable by any model with no prior conversation state.

### Source of truth for progress

`primary_chapter` on each question page **is** the progress state:

- `primary_chapter: pending` (or field absent) → not yet tagged.
- any chapter slug → tagged.

Coverage is a grep, runnable anytime:

```bash
# tagged questions
grep -rl '^primary_chapter: ch' wiki/usabo-open-exam/questions/ | wc -l
# remaining (pending or missing field) = 1082 - tagged
```

### Living progress log

`docs/campbell-wiki/pillar2-tagging-log.md` is an agent-maintained ledger that lets
a fresh session resume without re-deriving context. It records, per chapter:

- status (`not started` / `in progress` / `done`),
- the keyword set used for the scan (so the scan is reproducible),
- the candidate question IDs found,
- which were assigned primary vs secondary vs rejected, with one-line reasons for
  non-obvious calls,
- a "next action" line for the in-progress chapter.

Resume protocol for a new session: read this spec → read the progress log → pick the
in-progress or next chapter → continue from its "next action". Commit after each
chapter (or each year-batch within a chapter) so progress is durable.

---

## 7. Pilot scope and acceptance

**Pilot chapter: ch06** (matches pillar 1's pilot). Estimated pool ~10–25 questions
across 2003–2024.

Done when:

1. Every question whose primary content is Ch6 has `primary_chapter: ch06` and
   best-effort `source_anchors.campbell` slugs into Ch6 concept pages.
2. Questions that merely touch Ch6 carry `ch06` in their `secondary_chapters`
   (primary set to their true chapter).
3. `chapter-map.md` has a populated Ch6 section.
4. The progress log's Ch6 entry is complete and shows the keyword set + decisions.
5. `schema.md` documents `primary_chapter`, `secondary_chapters`, and the
   `source_anchors.campbell` `chXX/<slug>` convention.

Non-goals: tagging other chapters (pilot only), pillar-3 prose, the generator
script (optional), web-app wiring.

---

## 8. Schema doc update

`wiki/usabo-open-exam/schema.md` (already flagged for a 5-pillar rewrite) gains:

- `primary_chapter` field + the `pending` sentinel.
- `secondary_chapters` field.
- `source_anchors.campbell` value format `chXX/<concept-slug>` and the
  "anchor at chapter level when no concept page exists" rule.

No other schema fields change in pillar 2.
