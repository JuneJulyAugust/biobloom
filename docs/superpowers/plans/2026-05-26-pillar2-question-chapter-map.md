# Pillar 2 — Question→Chapter Map (Ch6 Pilot) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tag every Campbell-Ch6 USABO question with `primary_chapter` /
`secondary_chapters` / concept anchors on its own question page, and produce the
derived Ch6 chapter→questions view.

**Architecture:** Question pages (`wiki/usabo-open-exam/questions/YYYY/QNN.md`)
are the single source of truth. The chapter→questions list (`chapter-map.md`) is
derived. Selection is keyword-scan over raw markdown (existing tags too sparse),
then human/agent judgment per the structure-vs-process boundary rules. Tagging is
judgment work, not unit-testable; each task is verified by grep/resolution checks.

**Tech Stack:** Markdown + YAML frontmatter; bash (grep) for scanning and
verification. No new runtime code in the pilot (chapter-map generator deferred).

**Spec:** [2026-05-26-pillar2-question-chapter-map-design.md](../specs/2026-05-26-pillar2-question-chapter-map-design.md)
**Log:** [pillar2-tagging-log.md](../../campbell-wiki/pillar2-tagging-log.md) — update as you go; it is the resume anchor.

---

## File map

- Modify: `wiki/usabo-open-exam/schema.md` — document the three fields.
- Modify (many): `wiki/usabo-open-exam/questions/YYYY/QNN.md` — frontmatter only,
  for Ch6-primary questions and questions where Ch6 is secondary.
- Create: `wiki/usabo-open-exam/chapter-map.md` — derived Ch6 section.
- Modify: `docs/campbell-wiki/pillar2-tagging-log.md` — candidates, decisions, status.

Reference (read-only): `raw/usabo-open-exam/markdown/*/*.md` (full stems),
`wiki/campbell-12e/ch06-a-tour-of-the-cell/concepts/*.md` (concept slugs).

Valid Ch6 concept slugs (for `source_anchors.campbell` as `ch06/<slug>`):
`microscopy-and-cell-study`, `surface-area-to-volume`,
`prokaryotic-vs-eukaryotic-cells`, `nucleus-and-ribosomes`, `endomembrane-system`,
`mitochondria-and-chloroplasts`, `cytoskeleton`,
`extracellular-structures-and-junctions`.

---

## Task 1: Document the new fields in schema.md

**Files:**
- Modify: `wiki/usabo-open-exam/schema.md`

- [ ] **Step 1: Confirm current state**

Run: `grep -n "primary_chapter\|secondary_chapters" wiki/usabo-open-exam/schema.md`
Expected: no output (fields not documented yet).

- [ ] **Step 2: Add the fields to the Per-Question Record section**

In `wiki/usabo-open-exam/schema.md`, add a new subsection after the
`### source_anchors` block:

```markdown
### `primary_chapter` / `secondary_chapters` (pillar 2)

Question→chapter map ([pillar 2 design](../../docs/superpowers/specs/2026-05-26-pillar2-question-chapter-map-design.md)).

- `primary_chapter`: exactly one Campbell chapter slug (`ch01`..`ch56`, matching the
  `wiki/campbell-12e/chNN-...` prefix) — the chapter the question *mainly* tests.
  The sentinel `pending` (or an absent field) means "not yet tagged"; this is how
  coverage is measured.
- `secondary_chapters`: list of chapter slugs the question also draws on; `[]` when
  none; most-relevant first.

`source_anchors.campbell` entries (pillar 2) use the form `chXX/<concept-slug>`,
where `<concept-slug>` is a concept page `id:` under
`wiki/campbell-12e/chXX-.../concepts/`. List the concepts a question draws on
(pointers only — full analysis is pillar 3). If a touched chapter has no concept
page for the idea, list the chapter under `secondary_chapters` and omit a slug;
never invent a slug. The legacy `campbell_links` field migrates here when touched.
```

- [ ] **Step 3: Verify**

Run: `grep -n "primary_chapter\|secondary_chapters\|chXX/<concept-slug>" wiki/usabo-open-exam/schema.md`
Expected: matches in the new subsection.

- [ ] **Step 4: Commit**

```bash
git add wiki/usabo-open-exam/schema.md
git commit -m "docs(schema): add pillar 2 primary_chapter/secondary_chapters fields"
```

---

## Task 2: Build the Ch6 keyword set and scan for candidates

**Files:**
- Modify: `docs/campbell-wiki/pillar2-tagging-log.md`

- [ ] **Step 1: Derive the keyword set from Ch6 concept pages**

Run: `grep -rhi "^title:\|^# " wiki/campbell-12e/ch06-a-tour-of-the-cell/concepts/*.md`
Use the titles + the seed list in the log to finalize a keyword set. Seed (extend
if a concept page surfaces another term):

```
golgi, lysosom, endoplasmic reticulum, endomembrane, mitochondri, chloroplast,
cytoskeleton, microtubule, microfilament, intermediate filament, centrosome,
flagell, cilia, organelle, nucleolus, nuclear envelope, nuclear pore, ribosom,
rough ER, smooth ER, electron microscop, light microscop, cell fractionation,
plasmodesma, desmosome, tight junction, gap junction, cell wall,
extracellular matrix, surface area, vacuole, peroxisome
```

- [ ] **Step 2: Scan raw markdown per year for candidate questions**

Run (from repo root):

```bash
for f in raw/usabo-open-exam/markdown/2*/2*_OpenExam.md; do
  echo "=== $f ===";
  grep -niE "golgi|lysosom|endoplasmic|endomembrane|mitochondri|chloroplast|cytoskeleton|microtubule|microfilament|centrosome|flagell|cilia|organelle|nucleolus|nuclear (envelope|pore)|ribosom|electron microscop|cell fractionation|plasmodesma|desmosome|tight junction|gap junction|cell wall|extracellular matrix|peroxisome|vacuole" "$f";
done
```

For each hit, identify the enclosing question number (raw stems are numbered, e.g.
`2.` / `### 2.`). Use a context grep to find the question header above a hit:
`grep -nE "^#{0,3} *[0-9]+\." raw/usabo-open-exam/markdown/2024/2024_OpenExam.md`
then map hit line numbers to the nearest preceding question number.

- [ ] **Step 3: Record candidates in the log**

Edit `docs/campbell-wiki/pillar2-tagging-log.md` ch06 entry: set status
`in progress`, paste the final keyword set, and list candidate `YYYY-QNN` IDs.

- [ ] **Step 4: Commit**

```bash
git add docs/campbell-wiki/pillar2-tagging-log.md
git commit -m "docs(pillar2): record ch06 keyword set and candidate questions"
```

---

## Task 3: Classify each candidate and tag the question pages

Do this in **year-batches** (commit per year) so progress is durable across
sessions. For each candidate `YYYY-QNN`:

**Files:**
- Modify: `wiki/usabo-open-exam/questions/YYYY/QNN.md` (frontmatter only)
- Modify: `docs/campbell-wiki/pillar2-tagging-log.md`

- [ ] **Step 1: Read the question stem + options**

Read `wiki/usabo-open-exam/questions/YYYY/QNN.md`. Decide using the boundary table
in the spec §4: is Ch6 (cell *structure/tour*) what it MAINLY tests?
- mitochondria/chloroplast *structure*, organelle ID, endomembrane, cytoskeleton,
  microscopy, SA:V, junctions/ECM → **primary ch06**.
- respiration/ATP → ch09; photosynthesis → ch10; membrane transport → ch07;
  signaling → ch11; cell cycle → ch12; translation → ch17 → **ch06 is secondary**.

- [ ] **Step 2: Edit the frontmatter**

For a Ch6-primary question, set (replacing the `pending` source_anchors.campbell
list with real slugs):

```yaml
primary_chapter: ch06
secondary_chapters: []          # add other chapter slugs if it genuinely crosses
source_anchors:
  campbell:
    - ch06/cytoskeleton         # use only slugs from the valid list in the file map
```

For a question that only *touches* Ch6 (primary is elsewhere), set its true
primary and add ch06 as secondary:

```yaml
primary_chapter: ch17
secondary_chapters: [ch06]
source_anchors:
  campbell:
    - ch06/nucleus-and-ribosomes
```

Leave all other frontmatter fields untouched. Do not edit the question text.

- [ ] **Step 3: Verify the concept slugs resolve**

For each `ch06/<slug>` you wrote, confirm the concept page exists:

```bash
ls wiki/campbell-12e/ch06-a-tour-of-the-cell/concepts/<slug>.md
```
Expected: the file exists. If not, you invented a slug — fix it (use the valid
list) or drop the anchor.

- [ ] **Step 4: Update the log for this question**

In the ch06 ledger entry, move the ID into "Assigned primary", "Assigned ch06 as
secondary", or "Rejected" (with a one-line process-vs-structure reason).

- [ ] **Step 5: Commit the year-batch**

```bash
git add wiki/usabo-open-exam/questions/YYYY/ docs/campbell-wiki/pillar2-tagging-log.md
git commit -m "feat(pillar2): tag ch06 questions for YYYY"
```

Repeat Task 3 until every candidate is classified.

---

## Task 4: Author the derived Ch6 chapter-map section

**Files:**
- Create: `wiki/usabo-open-exam/chapter-map.md`

- [ ] **Step 1: Collect tagged questions from frontmatter**

```bash
grep -rl '^primary_chapter: ch06' wiki/usabo-open-exam/questions/   # primary set
grep -rl 'secondary_chapters:.*ch06\|- ch06' wiki/usabo-open-exam/questions/  # secondary set
```

- [ ] **Step 2: Write the file**

Create `wiki/usabo-open-exam/chapter-map.md`:

```markdown
# USABO Question → Campbell Chapter Map

Derived from question-page frontmatter (source of truth). Regenerate when tags
change. See [pillar 2 design](../../docs/superpowers/specs/2026-05-26-pillar2-question-chapter-map-design.md).

## ch06 — A Tour of the Cell

### Primary
- [[questions/YYYY/QNN]] — one-line topic
...

### Also relevant (secondary)
- [[questions/YYYY/QNN]] — one-line topic (primary: chNN)
...
```

Fill from Step 1's results; one line per question.

- [ ] **Step 3: Verify links resolve**

For each `questions/YYYY/QNN` listed, confirm the file exists:

```bash
for q in $(grep -oE 'questions/[0-9]{4}/Q[0-9]{2}' wiki/usabo-open-exam/chapter-map.md | sort -u); do
  test -f "wiki/usabo-open-exam/$q.md" || echo "MISSING: $q";
done
```
Expected: no `MISSING` output.

- [ ] **Step 4: Commit**

```bash
git add wiki/usabo-open-exam/chapter-map.md
git commit -m "feat(pillar2): derived ch06 chapter→questions map"
```

---

## Task 5: Finalize the log and verify pilot acceptance

**Files:**
- Modify: `docs/campbell-wiki/pillar2-tagging-log.md`

- [ ] **Step 1: Update coverage + ch06 status**

Run the coverage check and write the numbers into the log's Coverage table; set the
ch06 entry status to `done`:

```bash
echo "tagged: $(grep -rl '^primary_chapter: ch' wiki/usabo-open-exam/questions/ | wc -l)"
```

- [ ] **Step 2: Verify all pilot acceptance criteria (spec §7)**

```bash
# (1) every ch06-primary question has non-pending campbell anchors
for f in $(grep -rl '^primary_chapter: ch06' wiki/usabo-open-exam/questions/); do
  grep -q 'campbell:' "$f" && grep -A3 'campbell:' "$f" | grep -q 'ch06/' || echo "NO ANCHOR: $f";
done
# (5) schema documents the fields
grep -q 'primary_chapter' wiki/usabo-open-exam/schema.md || echo "SCHEMA MISSING FIELDS"
```
Expected: no `NO ANCHOR` / `SCHEMA MISSING` lines (a Ch6-primary question with no
suitable concept page is the only allowed exception — note it in the log).

- [ ] **Step 3: Commit**

```bash
git add docs/campbell-wiki/pillar2-tagging-log.md
git commit -m "docs(pillar2): ch06 pilot complete; coverage updated"
```

---

## Notes / deferred

- **chapter-map generator script:** deferred (spec §5). The pilot hand-authors the
  Ch6 section. When scaling beyond a few chapters, add a read-only aggregator under
  `src/` that scans frontmatter → regenerates `chapter-map.md`; build it TDD with a
  fixture of 2-3 mock question files.
- **Other chapters:** out of pilot scope. The same Task 2→4 loop repeats per chapter
  using the log; the boundary discipline (structure vs process) generalizes.
