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
4. **Selection is model-driven, not keyword-driven.** The model reads each question
   and reasons about which chapter it tests, grounded in a compact chapter+concept
   catalog distilled from the wiki (§4). Keyword scanning is rejected: it
   over-recalls and silently misses implied-chapter questions.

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

## 4. Chapter assignment method — model-driven, wiki-grounded

Selection is **not** keyword matching. Keyword search has no understanding: it
over-recalls ("vacuole" appears in physiology questions) and silently misses
questions whose chapter is implied, not named. Instead the model reads each
question and reasons about which chapter it tests, grounded in the textbook wiki we
built.

The model cannot hold all 56 chapters' full pages in context per question, so the
grounding is a compact **chapter+concept catalog** distilled from the wiki index
pages.

### The catalog (grounding artifact)

`wiki/usabo-open-exam/chapter-catalog.md` — generated from
`wiki/campbell-12e/index.md` and each chapter's `index.md` + concept `id:`/`title:`
frontmatter. One block per chapter:

```text
ch06 — A Tour of the Cell
  concepts:
    ch06/microscopy-and-cell-study — light vs electron microscopy; fractionation
    ch06/surface-area-to-volume — why cells stay small
    ch06/nucleus-and-ribosomes — nuclear envelope/pores; ribosome structure
    ch06/endomembrane-system — ER, Golgi, lysosomes, vesicle traffic
    ch06/mitochondria-and-chloroplasts — structure + endosymbiont theory
    ch06/cytoskeleton — microtubules/microfilaments; motor proteins
    ...
```

The whole catalog (~56 chapters × ~7 concepts, one line each) fits in a single
prompt. Because the model selects slugs **from the catalog**, it cannot invent
slugs — grounding is enforced by construction.

### Per-question classification

For each question the model is given: the catalog + the question stem and options
(from the wiki page, or raw markdown for full text). It returns:

```yaml
primary_chapter: ch06
secondary_chapters: [ch17]
campbell_concepts: [ch06/nucleus-and-ribosomes]
```

These map directly onto the frontmatter fields in §2 (`campbell_concepts` →
`source_anchors.campbell`). The model assigns the single best-fit primary by what
the question *mainly* tests, lists genuine cross-chapter touches as secondary, and
anchors concepts only when the catalog has a matching slug (else chapter-level only,
per §3).

Classification runs in **year-batches** (one exam year at a time) so the work is
durable and reviewable; this naturally tags the whole corpus across all chapters,
and any single chapter's question set falls out by filtering the results.

### Chapter boundary discipline (structure vs process)

The model must respect that a chapter mentioned on the surface is not always the
chapter tested. Ch6 "A Tour of the Cell" is **structure/tour only**; adjacent
chapters own the *processes*:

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
a fresh session resume without re-deriving context. Because classification runs by
year-batch, it records:

- a per-year status table (`done` / `in progress` / `not started`) for 2003–2024,
- the running coverage count,
- one-line notes on non-obvious calls or recurring boundary decisions,
- a "next action" line naming the next year to classify.

Resume protocol for a new session: read this spec → read the progress log → confirm
the catalog exists → classify the next pending year against the catalog → commit.
Commit after each year-batch so progress is durable.

---

## 7. Scope and acceptance

The model-driven pass assigns a primary chapter to **every** question, so the unit
of work is the year-batch, not a single chapter. To control risk, validate before
scaling:

- **Validation batch (first):** classify one exam year (start with **2024**, which
  has clear cell-biology items). Confirm the catalog grounds the model well, the
  primary/secondary/concept calls are biologically right, and the frontmatter writes
  cleanly. Get user sign-off on quality.
- **Full corpus (after sign-off):** classify the remaining years, one batch at a
  time, resumable via the log.
- **Ch06 view:** once enough batches are done, `chapter-map.md`'s ch06 section
  (and every other chapter's) falls out by filtering frontmatter — no separate ch06
  pass.

A batch is done when, for every question in the year:

1. `primary_chapter` is a valid chapter slug (no `pending` left in the batch).
2. `secondary_chapters` lists genuine cross-chapter touches (`[]` is fine).
3. `source_anchors.campbell` holds `chXX/<slug>` anchors that resolve to real
   concept pages (or is left coarse when no concept page fits, per §3).
4. The log's per-year table marks the year `done` and coverage is updated.

Repo-wide prerequisites (once): the catalog exists (§4); `schema.md` documents the
fields (§8).

Non-goals: pillar-3 prose, the chapter-map generator script (optional, §5), web-app
wiring.

---

## 8. Schema doc update

`wiki/usabo-open-exam/schema.md` (already flagged for a 5-pillar rewrite) gains:

- `primary_chapter` field + the `pending` sentinel.
- `secondary_chapters` field.
- `source_anchors.campbell` value format `chXX/<concept-slug>` and the
  "anchor at chapter level when no concept page exists" rule.

No other schema fields change in pillar 2.
