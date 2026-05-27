# Pillar 2 — Question→Chapter Map (Model-Driven) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tag every USABO question with `primary_chapter` / `secondary_chapters` /
concept anchors by having the model classify each question against a compact
catalog of the Campbell wiki — reasoning, not keyword matching.

**Architecture:** Build a chapter+concept catalog from the wiki index pages. The
model reads catalog + question (stem/options) and returns primary/secondary/concept
slugs, written to the question page frontmatter (single source of truth). Runs in
year-batches; validate on one year, then scale. Resumable via the tagging log.

**Tech Stack:** Markdown + YAML frontmatter; bash (grep) for catalog build and
verification. Agent-driven classification in-session (no API script in this plan).

**Spec:** [2026-05-26-pillar2-question-chapter-map-design.md](../specs/2026-05-26-pillar2-question-chapter-map-design.md)
**Log:** [pillar2-tagging-log.md](../../campbell-wiki/pillar2-tagging-log.md) — resume anchor; update per year-batch.

---

## File map

- Done: `wiki/usabo-open-exam/schema.md` — fields documented (Task 1, committed).
- Create: `wiki/usabo-open-exam/chapter-catalog.md` — grounding catalog (Task 2).
- Modify (many): `wiki/usabo-open-exam/questions/YYYY/QNN.md` — frontmatter only.
- Create: `wiki/usabo-open-exam/chapter-map.md` — derived view (Task 5).
- Modify: `docs/campbell-wiki/pillar2-tagging-log.md` — per-year status + coverage.

Read-only grounding: `wiki/campbell-12e/index.md`, each
`wiki/campbell-12e/chNN-.../index.md`, concept `id:`/`title:` frontmatter.

---

## Task 1: Schema fields — DONE

Committed (`docs(schema): add pillar 2 primary_chapter/secondary_chapters fields`).
No action.

---

## Task 2: Build the chapter+concept catalog

**Files:**
- Create: `wiki/usabo-open-exam/chapter-catalog.md`

- [ ] **Step 1: Extract chapter slugs + titles**

```bash
for d in wiki/campbell-12e/ch*/; do
  slug=$(basename "$d" | grep -oE '^ch[0-9]{2}');
  title=$(grep -m1 '^title:' "$d/index.md" | sed 's/^title: *//; s/"//g');
  echo "$slug — $title";
done | sort
```

- [ ] **Step 2: Extract each chapter's concept slugs + one-line descriptions**

For each chapter dir, read concept `id:` and `title:`, plus the one-line summary
already present in the chapter `index.md` "Concept Pages" list. Pull descriptions:

```bash
for d in wiki/campbell-12e/ch*/concepts/; do
  for f in "$d"*.md; do
    id=$(grep -m1 '^id:' "$f" | sed 's/^id: *//');
    chap=$(grep -m1 '^chapter:' "$f" | sed 's/^chapter: *//');
    title=$(grep -m1 '^title:' "$f" | sed 's/^title: *//');
    echo "$chap/$id — $title";
  done;
done | sort
```

- [ ] **Step 3: Write the catalog**

Create `wiki/usabo-open-exam/chapter-catalog.md`. One block per chapter (slug +
title), then its concepts as `chXX/slug — short description`. Prefer the richer
one-line descriptions from each chapter `index.md` "Concept Pages" list over bare
titles where available. Header note:

```markdown
# Campbell Chapter + Concept Catalog (pillar 2 grounding)

Distilled from wiki/campbell-12e index + concept frontmatter. The model selects
primary/secondary chapters and concept slugs FROM this catalog when classifying
questions (pillar 2 design §4). Regenerate when the wiki changes.
```

- [ ] **Step 4: Verify coverage — all 56 chapters present, slugs resolve**

```bash
grep -cE '^ch[0-9]{2} ' wiki/usabo-open-exam/chapter-catalog.md   # expect 56
# every concept slug in the catalog must resolve to a real page:
for s in $(grep -oE 'ch[0-9]{2}/[a-z0-9_-]+' wiki/usabo-open-exam/chapter-catalog.md | sort -u); do
  chap=${s%%/*}; slug=${s#*/};
  ls wiki/campbell-12e/${chap}-*/concepts/${slug}.md >/dev/null 2>&1 || echo "MISSING: $s";
done
```
Expected: `56`, and no `MISSING` lines.

- [ ] **Step 5: Commit**

```bash
git add wiki/usabo-open-exam/chapter-catalog.md
git commit -m "feat(pillar2): chapter+concept catalog for question classification"
```

---

## Task 3: Classify the validation batch (year 2024)

**Files:**
- Modify: `wiki/usabo-open-exam/questions/2024/QNN.md` (frontmatter only)
- Modify: `docs/campbell-wiki/pillar2-tagging-log.md`

- [ ] **Step 1: Load grounding + the year's questions**

Read `wiki/usabo-open-exam/chapter-catalog.md` (full) and the 2024 stems/options:
`raw/usabo-open-exam/markdown/2024/2024_OpenExam.md` (full text) — cross-reference
question numbers to `wiki/usabo-open-exam/questions/2024/QNN.md`.

- [ ] **Step 2: Classify each 2024 question**

For each question, decide using catalog + biology reasoning + the structure-vs-process
boundary discipline (spec §4):
- `primary_chapter`: the single chapter it MAINLY tests.
- `secondary_chapters`: genuine cross-chapter touches (`[]` if none).
- `campbell_concepts`: `chXX/<slug>` from the catalog the question draws on; coarse
  (omit slug) when no concept page fits.

- [ ] **Step 3: Write frontmatter per question**

Edit each `wiki/usabo-open-exam/questions/2024/QNN.md`:

```yaml
primary_chapter: ch20
secondary_chapters: [ch05, ch06]
source_anchors:
  campbell:
    - ch06/nucleus-and-ribosomes
```
Set `secondary_chapters: []` when none. Replace the `pending` campbell list with
resolved slugs, or leave a single coarse note when no slug fits. Touch no other
fields and no question text.

- [ ] **Step 4: Verify the batch**

```bash
# no pending primary left in 2024
grep -rl '^primary_chapter: pending\|primary_chapter:$' wiki/usabo-open-exam/questions/2024/ ; echo "(empty = good)"
# every primary is a real chapter slug
grep -rh '^primary_chapter:' wiki/usabo-open-exam/questions/2024/ | grep -vE 'ch[0-5][0-9]' && echo "BAD SLUG" || echo "slugs ok"
# every campbell anchor resolves
for s in $(grep -rhoE 'ch[0-9]{2}/[a-z0-9_-]+' wiki/usabo-open-exam/questions/2024/ | sort -u); do
  chap=${s%%/*}; slug=${s#*/};
  ls wiki/campbell-12e/${chap}-*/concepts/${slug}.md >/dev/null 2>&1 || echo "MISSING ANCHOR: $s";
done
```
Expected: empty pending list, `slugs ok`, no `MISSING ANCHOR`.

- [ ] **Step 5: Update log + commit**

In the log, mark 2024 `done`, bump coverage, note any recurring boundary call.

```bash
git add wiki/usabo-open-exam/questions/2024/ docs/campbell-wiki/pillar2-tagging-log.md
git commit -m "feat(pillar2): classify 2024 questions to chapters (validation batch)"
```

- [ ] **Step 6: STOP — present 2024 results for user sign-off**

Show a sample of assignments. Do not proceed to Task 4 until the user approves the
quality of the validation batch.

---

## Task 4: Classify remaining years (repeat per year)

Only after Task 3 sign-off. For each year in 2003–2023 (any order; recent years are
richer), repeat Task 3 Steps 1–5 against that year's files. Commit per year. Update
the log's per-year table after each.

Watch points carried from validation:
- 2003 has 35 questions / 4 options; some years have disregarded/`OR`/multi-answer
  keys — classify by stem content regardless of key oddities.
- Keep the structure-vs-process discipline; record any new recurring call in the log.

---

## Task 5: Author the derived chapter-map

**Files:**
- Create: `wiki/usabo-open-exam/chapter-map.md`

- [ ] **Step 1: Aggregate from frontmatter**

```bash
grep -rl '^primary_chapter: ch06' wiki/usabo-open-exam/questions/        # primary per chapter
grep -rlE 'secondary_chapters:.*ch06|- ch06' wiki/usabo-open-exam/questions/  # secondary
```
Repeat per chapter that has questions (or script it later, spec §5).

- [ ] **Step 2: Write the file**

```markdown
# USABO Question → Campbell Chapter Map

Derived from question-page frontmatter (source of truth). See
[pillar 2 design](../../docs/superpowers/specs/2026-05-26-pillar2-question-chapter-map-design.md).

## ch06 — A Tour of the Cell
### Primary
- [[questions/2024/Q01]] — organelle not bound by phospholipid bilayer
### Also relevant (secondary)
- [[questions/2024/Q04]] — streptomycin/16S rRNA (primary: ch17)
```
One line per question; fill from Step 1.

- [ ] **Step 3: Verify links resolve**

```bash
for q in $(grep -oE 'questions/[0-9]{4}/Q[0-9]{2}' wiki/usabo-open-exam/chapter-map.md | sort -u); do
  test -f "wiki/usabo-open-exam/$q.md" || echo "MISSING: $q";
done
```
Expected: no `MISSING`.

- [ ] **Step 4: Commit**

```bash
git add wiki/usabo-open-exam/chapter-map.md
git commit -m "feat(pillar2): derived chapter→questions map"
```

---

## Task 6: Finalize log + coverage

- [ ] **Step 1: Coverage check**

```bash
echo "tagged: $(grep -rl '^primary_chapter: ch' wiki/usabo-open-exam/questions/ | wc -l) / 1082"
```

- [ ] **Step 2: Update log table, commit**

```bash
git add docs/campbell-wiki/pillar2-tagging-log.md
git commit -m "docs(pillar2): update coverage; pillar 2 corpus tagged"
```

---

## Notes / deferred

- **chapter-map generator script:** deferred (spec §5). When scaling, add a
  read-only aggregator under `src/` (TDD with 2–3 fixture question files) that
  regenerates `chapter-map.md` from frontmatter.
- **API classification pipeline:** the agent-driven choice keeps it in-session. If
  later automated, a `src/` script sending catalog + question to the Claude API and
  parsing the YAML reply implements the same design.
