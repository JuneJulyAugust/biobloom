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

Follow the spec §2 template exactly, in this order: **In plain words → What you need
to know (formula-first, every stem-and-option term defined) → Word roots / memory
hooks → Hints (Orient / Concept / Apply — three levels) → Try it yourself →
Reasoning walkthrough → Answer + every option (name each distractor's trap) → Gap
check (recall list + reasoning-skill tag) → Read more (book_page refs + optional
[[chXX/slug]])**. Reading level: 5000-word English vocabulary; tone clear, concise,
accurate.

Worked reference — 2024-Q01 (*"Which organelle is not directly bound by a
phospholipid bilayer?"*, answer C, anchors ch06/nucleus-and-ribosomes,
ch06/endomembrane-system):

```markdown
## Analysis

### In plain words
Of these five cell parts, which one is NOT wrapped in its own membrane?

### What you need to know
- **Membrane** — a thin barrier sheet around a cell or organelle, made of a double layer of lipid molecules (ch06, book_page 98).
- **Phospholipid bilayer** — that double sheet of lipid molecules itself. An organelle "bound by a phospholipid bilayer" is wrapped in such a sheet.
- **Organelle** — a tiny working part inside a cell, usually with its own membrane (ch06, book_page 97).
- **Mitochondrion** — the energy-producing organelle; bounded by **two** membranes (ch06, book_page 110).
- **Nucleus** — the storage of the cell's DNA; bounded by a double membrane called the nuclear envelope (ch06, book_page 102).
- **Nucleolus** — a dense spot **inside** the nucleus where ribosome parts are built. It is just RNA + protein, with **no** membrane of its own (ch06, book_page 102).
- **Peroxisome** — a small organelle that breaks down certain fats and toxins; has one membrane (ch06, book_page 108).
- **Vacuole** — a storage sac in a cell; bounded by a single membrane (the tonoplast in plants) (ch06, book_page 108).
- **Rule:** most organelles are membrane-bound; the **nucleolus and ribosomes** are built from RNA + protein and have **no** membrane.

### Word roots / memory hooks
- **Organelle** — "little organ" (*-elle* = small).
- **Mitochondrion** — Gk. *mitos* "thread" + *chondros* "grain" → thread-like grains.
- **Nucleus** — L. "kernel"; **Nucleolus** = "little nucleus" (*-olus* = small).
- **Peroxisome** — "peroxide body" (*-some* = body) → handles peroxide.
- **Vacuole** — L. *vacuus* "empty" → an empty-looking sac.
- **Phospho-lipid bi-layer** — "phosphate fat, two-layer."

### Hints
1. **Orient** — the question wants the one part with no membrane of its own.
2. **Concept** — only RNA-and-protein structures (nucleolus, ribosomes) have no membrane; all the other listed organelles do.
3. **Apply** — cross off every choice that has a membrane; the leftover is the answer.

### Try it yourself
Name two cell structures that are NOT enclosed by a membrane, and say what they are made of.

### Reasoning walkthrough
1. Reading the stem: find the structure lacking its own phospholipid-bilayer membrane.
2. Rule: nucleolus and ribosomes have no membrane; other organelles do.
3. Apply: mitochondria, nucleus, peroxisome, vacuole all have membranes → eliminate.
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
  for h in '### In plain words' '### What you need to know' '### Word roots' '### Hints' '### Reasoning walkthrough' '### Answer' '### Gap check'; do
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

## Task 3: Essentials quick-reference sheets (all chapters)

Companion artifact (spec §7): a one-page, formula-first distillation of each chapter,
the antidote to Campbell's "text flood." Scope expanded on 2026-05-28 from the
original **ch06** pilot to one Essentials sheet for every Campbell chapter.

**Files:**
- Create: `wiki/campbell-12e/ch*/essentials.md` for every chapter missing one.
- Modify: `wiki/campbell-12e/ch*/index.md` to link each chapter's Essentials sheet.

- [x] **Step 1: Distill from the chapter concept pages**

Read each `wiki/campbell-12e/ch*/concepts/*.md` collection and pull only the
must-know terms, rules, process hooks, and traps. No prose derivation — formula-first.

- [x] **Step 2: Write the sheets**

```markdown
---
type: essentials
chapter: chNN
title: "Chapter N Essentials — <chapter title>"
---

# Chapter N Essentials — <chapter title>

## Must-know terms
- **<term>** — <one-line definition> (book_page N)
...

## Key rules
- <usable principle, one line> (book_page N)
...

## Processes at a glance
- <ordered steps, no prose> (book_page N)

## Common traps
- <misconception to avoid>
```

Keep each page compact. Define terms in plain language; cite `book_page` and link
back to source concept pages.

- [x] **Step 3: Verify book_page citations exist in the generated layer**

```bash
grep -rl '^type: essentials' wiki/campbell-12e/ch*/essentials.md | wc -l
grep -L 'book_page' wiki/campbell-12e/ch*/essentials.md
```
Expected: 56 Essentials sheets; no missing `book_page` output.

- [x] **Step 4: Commit**

```bash
git add wiki/campbell-12e docs/campbell-wiki/pillar3-analysis-log.md docs/superpowers/plans/2026-05-27-pillar3-per-question-analysis.md
git commit -m "feat(pillar3): add Essentials quick-reference sheets"
```

Present alongside the per-question analyses as the chapter-level quick-reference layer.

---

## Notes / deferred

- **Scaling analyses:** after pilot approval — even pass over all 1082 tagged
  questions, chapter by chapter, same format, resumable via the log.
- **Scaling Essentials:** complete — one `essentials.md` per chapter, linked from
  each chapter index.
- **Flashcards:** pillar 4. The "What you need to know" blocks and Essentials sheets
  are authored to be harvestable into flashcards then.
