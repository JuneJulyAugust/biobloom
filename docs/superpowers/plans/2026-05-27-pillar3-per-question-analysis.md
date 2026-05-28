# Pillar 3 — Per-Question Analysis (2024 Q1–Q10 Pilot) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a self-contained, textbook-grounded teaching analysis for the ten
2024 questions Q1–Q10, then stop for parent review before scaling.

**Architecture:** For each question, the model reads the question + the concept pages
named in its pillar 2 `source_anchors.campbell` and appends an `## Analysis` section
on the question page (single source of truth). The analysis teaches inline (defines
every term), gives graduated hints, walks the reasoning, explains every option, and
cites `book_page` pages. Agent-driven, no script.

**Tech Stack:** Markdown question pages; bash (grep) for verification.

**Spec:** [2026-05-27-pillar3-per-question-analysis-design.md](../specs/2026-05-27-pillar3-per-question-analysis-design.md)
**Learner context:** 9th grader, USABO-semifinal-by-10th goal, forgets basic
definitions cold → analyses must be fully self-contained teaching (spec "Learner
profile").

---

## File map

- Create: `docs/campbell-wiki/pillar3-analysis-log.md` — progress ledger.
- Modify: `wiki/usabo-open-exam/questions/2024/Q01.md` … `Q10.md` — append `## Analysis`.
- Read-only per question: its `source_anchors.campbell` concept pages under
  `wiki/campbell-12e/chXX-.../concepts/`; the question's `answer_key`.

Pillar 2 anchors already on the 2024 pilot questions (for reference while analyzing):
Q1 ch06 (nucleus-and-ribosomes, endomembrane-system); Q2 ch05 (protein-structure-levels);
Q3 ch03 (acids-bases-and-ph); Q4 ch17 (translation-mechanism); Q5 ch20
(biotechnology-applications); Q6 ch11 (signal-reception-receptors); Q7 ch06
(endomembrane-system, extracellular-structures-and-junctions); Q8 ch27
(prokaryote-structure); Q9 ch17 (genetic-code-and-reading-frame, translation-mechanism);
Q10 ch09 (oxidative-phosphorylation-chemiosmosis, redox-and-electron-carriers).

---

## Task 1: Create the analysis log

**Files:**
- Create: `docs/campbell-wiki/pillar3-analysis-log.md`

- [ ] **Step 1: Write the skeleton**

```markdown
# Pillar 3 — Per-Question Analysis Log

Resume anchor. Read the [pillar 3 spec](../superpowers/specs/2026-05-27-pillar3-per-question-analysis-design.md)
first, then this log. Progress = presence of `## Analysis` on a question page.

```bash
grep -rl '^## Analysis' wiki/usabo-open-exam/questions/ | wc -l
```

## Status
| Batch | Status | Notes |
| --- | --- | --- |
| 2024 Q1–Q10 (pilot) | not started | full self-contained format; STOP for parent review |
| scale (after review) | blocked | even pass, chapter-by-chapter |

**Next action:** analyze 2024 Q1–Q10, then stop for review.

## Teaching conventions
- Self-contained: define every term in stem/options inline (spec §2).
- (add recurring conventions as they emerge)
```

- [ ] **Step 2: Commit**

```bash
git add docs/campbell-wiki/pillar3-analysis-log.md
git commit -m "docs(pillar3): create analysis log"
```

---

## Task 2: Analyze 2024 Q1–Q10

Do these one at a time. For each `QNN`:

**Files:**
- Modify: `wiki/usabo-open-exam/questions/2024/QNN.md`

- [ ] **Step 1: Gather grounding**

Read the stem/options + `answer_key`, then read the concept pages listed in the
question's `source_anchors.campbell` (see the File map list). Note the definitions and
`book_page` numbers you will cite.

- [ ] **Step 2: Append the `## Analysis` section**

Follow the spec §2 template exactly, in this order: **Key terms → Hints (orient /
concept / apply) → Try it yourself → Reasoning walkthrough → Answer + every option
(name each distractor's trap) → Gap check (recall list + reasoning-skill tag) → Read
more (book_page refs + optional [[chXX/slug]])**.

Worked reference — 2024-Q01 (*"Which organelle is not directly bound by a
phospholipid bilayer?"*, answer C, anchors ch06/nucleus-and-ribosomes,
ch06/endomembrane-system):

```markdown
## Analysis

### Key terms
- **Organelle** — a specialized internal structure of a cell, often enclosed by its
  own membrane (ch06, book_page 97).
- **Phospholipid bilayer** — the double sheet of lipids that forms a cell's membranes;
  organelles "bound by" one are wrapped in such a membrane (ch06, book_page 98).
- **Nucleolus** — a dense region *inside* the nucleus where ribosomal RNA is made and
  ribosome subunits are assembled; it is **not** wrapped in its own membrane (ch06,
  book_page 102).
- **Peroxisome** — a single-membrane organelle that breaks down fatty acids and
  detoxifies (ch06, book_page 108).
- **Vacuole** — a membrane-bound (tonoplast) storage sac (ch06, book_page 108).

### Hints
1. **Orient** — every choice is a cell part; the question asks which one is *not*
   wrapped in its own membrane. Review the cell tour (ch06, book_page 97–102).
2. **Concept** — most organelles are membrane-bound; ribosomes and the nucleolus are
   built from RNA + protein and have no enclosing membrane.
3. **Apply** — cross off every choice that has its own membrane; the leftover is the
   answer.

### Try it yourself
Name two cell structures that are *not* enclosed by a membrane, and say what they are
made of.

### Reasoning walkthrough
1. The question wants the organelle lacking a phospholipid-bilayer membrane.
2. Mitochondria (double membrane), nucleus (nuclear envelope), peroxisome (single
   membrane), and vacuole (tonoplast) are all membrane-bound.
3. The nucleolus is a sub-region of the nucleus made of rRNA and proteins — it has no
   membrane of its own.
4. Therefore the answer is **C, Nucleolus**.

### Answer — C
The nucleolus is where ribosomal RNA is transcribed and ribosomal subunits assemble,
inside the nucleus but with no membrane of its own (ch06, book_page 102). Everything
else listed is enclosed by at least one phospholipid bilayer.

**Each option:**
- **A. Mitochondria** — has two membranes (ch06, book_page 109). **Trap:** "has
  membranes inside it" ≠ "has no membrane."
- **B. Nucleus** — enclosed by the nuclear envelope, a double membrane (ch06, book_page 102).
- **C. Nucleolus** — correct: no membrane (see above).
- **D. Peroxisome** — single-membrane organelle (ch06, book_page 108).
- **E. Vacuole** — bound by the tonoplast (ch06, book_page 108).

### Gap check
- **You needed to recall:** which organelles are membrane-bound, and that the
  nucleolus is a membraneless sub-structure of the nucleus.
- **Reasoning skill:** elimination.

### Read more
(ch06, book_page 97–102, 108–109); concept pages: [[ch06/nucleus-and-ribosomes]],
[[ch06/endomembrane-system]].
```

Produce the same depth for Q02–Q10, reading each one's own anchor pages.

- [ ] **Step 3: Verify the batch**

```bash
for n in 01 02 03 04 05 06 07 08 09 10; do
  f=wiki/usabo-open-exam/questions/2024/Q$n.md
  grep -q '^## Analysis' "$f" || echo "MISSING analysis $n"
  for h in '### Key terms' '### Hints' '### Reasoning walkthrough' '### Answer' '### Gap check'; do
    grep -qF "$h" "$f" || echo "MISSING '$h' in $n"
  done
done
# every [[chXX/slug]] link resolves
for s in $(grep -rhoE '\[\[ch[0-9]{2}/[a-z0-9-]+' wiki/usabo-open-exam/questions/2024/Q0[1-9].md wiki/usabo-open-exam/questions/2024/Q10.md | sed 's/\[\[//' | sort -u); do
  chap=${s%%/*}; slug=${s#*/}; ls wiki/campbell-12e/${chap}-*/concepts/${slug}.md >/dev/null 2>&1 || echo "MISSING LINK $s"
done
```
Expected: no `MISSING` lines.

- [ ] **Step 4: Commit and STOP for parent review**

```bash
git add wiki/usabo-open-exam/questions/2024/Q0[1-9].md wiki/usabo-open-exam/questions/2024/Q10.md docs/campbell-wiki/pillar3-analysis-log.md
git commit -m "feat(pillar3): self-contained analyses for 2024 Q1-Q10 (pilot)"
```
Push and present Q1 + one harder item (e.g. Q3 pH calc or Q9 reading frame) to the
parent. **Do not scale** until the format and depth are approved.

---

## Notes / deferred

- **Scaling:** after pilot approval — even pass over all 1082 tagged questions,
  chapter by chapter, same format, resumable via the log.
- **Flashcards:** pillar 4. The Key-terms block is authored to be harvestable into
  flashcards then.
