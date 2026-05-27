# Pillar 3 — Per-Question Analysis Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a grounded `## Analysis` section to each tagged USABO question —
what it tests, why the keyed answer is right, why each distractor is wrong, with
links into the Campbell concept wiki.

**Architecture:** Model reads each question + the concept pages named in its
pillar 2 `source_anchors.campbell` and writes the analysis on the question page
(single source of truth), citing `book_page` anchors. Runs per batch; validate
format first, then complete a chapter, then scale. Resumable via a log.

**Tech Stack:** Markdown question pages; bash (grep) for coverage/verification.
Agent-driven, in-session (no generation script), matching pillars 1–2.

**Spec:** [2026-05-27-pillar3-per-question-analysis-design.md](../specs/2026-05-27-pillar3-per-question-analysis-design.md)
**Log:** `docs/campbell-wiki/pillar3-analysis-log.md` (created in Task 1).

---

## File map

- Create: `docs/campbell-wiki/pillar3-analysis-log.md` — progress ledger.
- Modify (many): `wiki/usabo-open-exam/questions/YYYY/QNN.md` — append `## Analysis`.
- Read-only: each question's `source_anchors.campbell` concept pages under
  `wiki/campbell-12e/chXX-.../concepts/`; the question's `answer_key`.

---

## Task 1: Create the analysis log

**Files:**
- Create: `docs/campbell-wiki/pillar3-analysis-log.md`

- [ ] **Step 1: Write the log skeleton**

```markdown
# Pillar 3 — Per-Question Analysis Log

Resume anchor. Read the [pillar 3 spec](../superpowers/specs/2026-05-27-pillar3-per-question-analysis-design.md)
first, then this log, then analyze the next batch.

Progress source of truth: presence of `## Analysis` on a question page.

```bash
grep -rl '^## Analysis' wiki/usabo-open-exam/questions/ | wc -l   # analyzed
```

## Coverage
| Metric | Count |
| --- | --- |
| Tagged (pillar 2) | 1082 |
| Analyzed | 0 |

## Batches
| Batch | Status | Notes |
| --- | --- | --- |
| 2024 Q1–Q10 (format validation) | not started | do first, get sign-off |
| ch06-primary questions | not started | completes pilot chapter |
| remaining tagged | not started | by chapter, then year |

**Next action:** analyze 2024 Q1–Q10, present Q1 as a worked example for sign-off.

## Conventions / notes
- (none yet)
```

- [ ] **Step 2: Commit**

```bash
git add docs/campbell-wiki/pillar3-analysis-log.md
git commit -m "docs(pillar3): create per-question analysis log"
```

---

## Task 2: Format-validation batch (2024 Q1–Q10)

**Files:**
- Modify: `wiki/usabo-open-exam/questions/2024/Q01.md` … `Q10.md`
- Modify: `docs/campbell-wiki/pillar3-analysis-log.md`

- [ ] **Step 1: For each question, gather grounding**

For `QNN` read: the stem/options, `answer_key`, and the concept pages listed in its
`source_anchors.campbell`. Example — 2024-Q01 (`primary_chapter: ch06`,
anchors `ch06/nucleus-and-ribosomes`, `ch06/endomembrane-system`, answer C): read
those two concept pages for the `book_page` facts about the nucleolus and
membrane-bound organelles.

- [ ] **Step 2: Append the `## Analysis` section**

Use the spec §2 template. Worked example for 2024-Q01:

```markdown
## Analysis

**What it tests:** which organelle is not bounded by a phospholipid bilayer —
distinguishing membrane-bound organelles from the non-membranous nucleolus.

**Correct answer — C.** The nucleolus is a dense region inside the nucleus where
ribosomal RNA is made and ribosomal subunits assemble; it is not enclosed by its own
membrane (ch06, book_page 102). Mitochondria, nucleus, peroxisome, and vacuole are
all membrane-bounded.

**Why the others are wrong:**
- **A. Mitochondria** — bounded by a double membrane (ch06, book_page 109).
- **B. Nucleus** — enclosed by the nuclear envelope, a double membrane (ch06, book_page 102).
- **D. Peroxisome** — a single-membrane organelle.
- **E. Vacuole** — bounded by the tonoplast (ch06, book_page 108).

**Concept anchors:** [[ch06/nucleus-and-ribosomes]], [[ch06/endomembrane-system]].
```

Repeat for Q02–Q10, reading each question's own anchor pages. Match the format
exactly; keep rationale tight (spec §2).

- [ ] **Step 3: Verify the batch**

```bash
# all 10 have an Analysis section
for n in 01 02 03 04 05 06 07 08 09 10; do
  grep -q '^## Analysis' wiki/usabo-open-exam/questions/2024/Q$n.md || echo "MISSING $n";
done
# every [[chXX/slug]] link in the batch resolves
for s in $(grep -rhoE '\[\[ch[0-9]{2}/[a-z0-9-]+' wiki/usabo-open-exam/questions/2024/Q0*.md wiki/usabo-open-exam/questions/2024/Q10.md | sed 's/\[\[//' | sort -u); do
  chap=${s%%/*}; slug=${s#*/}; ls wiki/campbell-12e/${chap}-*/concepts/${slug}.md >/dev/null 2>&1 || echo "MISSING LINK $s";
done
```
Expected: no `MISSING` / `MISSING LINK`.

- [ ] **Step 4: Commit and STOP for sign-off**

```bash
git add wiki/usabo-open-exam/questions/2024/Q0*.md wiki/usabo-open-exam/questions/2024/Q10.md docs/campbell-wiki/pillar3-analysis-log.md
git commit -m "feat(pillar3): analyze 2024 Q1-Q10 (format validation)"
```
Present 2024-Q01 (and one harder item) to the user. Do not scale until the format
and depth are approved.

---

## Task 3: Complete the pilot chapter (ch06-primary questions)

Only after Task 2 sign-off.

**Files:**
- Modify: question pages where `primary_chapter: ch06`.

- [ ] **Step 1: List ch06-primary questions**

```bash
grep -rl '^primary_chapter: ch06' wiki/usabo-open-exam/questions/
```

- [ ] **Step 2: Analyze each** per the approved format (spec §2), reading the ch06
  concept pages each cites. Append `## Analysis`.

- [ ] **Step 3: Verify** with the Task 2 Step 3 checks (adjusted to the file list).

- [ ] **Step 4: Commit**

```bash
git add wiki/usabo-open-exam/questions/ docs/campbell-wiki/pillar3-analysis-log.md
git commit -m "feat(pillar3): analyze ch06 pilot-chapter questions"
```

---

## Task 4: Scale to remaining tagged questions

Only after Task 3. Analyze remaining tagged questions, batched by **chapter**
(preferred — completes chapters end-to-end) or by **year**. Per batch: gather
grounding (Step from Task 2) → append `## Analysis` → verify links resolve → commit →
update the log's coverage table and batch status.

Watch points:
- Honor `answer_key_status` irregularities — flag, don't assert a single key.
- For Roman/select-all/true-false/shared-stem `format_tags`, explain each
  statement/group rather than a flat A–E list (spec §2).
- If a concept page lacks what a question needs, note the wiki gap; don't invent.

---

## Task 5: Finalize log

- [ ] **Step 1: Coverage check**

```bash
echo "analyzed: $(grep -rl '^## Analysis' wiki/usabo-open-exam/questions/ | wc -l) of $(grep -rl '^primary_chapter: ch' wiki/usabo-open-exam/questions/ | wc -l) tagged"
```

- [ ] **Step 2: Update log table; commit**

```bash
git add docs/campbell-wiki/pillar3-analysis-log.md
git commit -m "docs(pillar3): update analysis coverage"
```

---

## Notes / deferred

- **Distractor-role tags:** spec §6 leaves these out for now (prose-only). Revisit if
  pillar 5 needs structured distractor metadata.
- **Whole corpus available:** all 1082 questions are tagged (pillar 2 complete,
  2003–2024), so analysis is not blocked anywhere.
