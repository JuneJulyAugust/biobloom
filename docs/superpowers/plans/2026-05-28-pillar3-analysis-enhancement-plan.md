# Pillar 3 — Per-Question Analysis Enhancement Plan (2026-05-28)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the existing analyses with a rubric-first quality pass: preserve official question fidelity, keep the teaching self-contained, add a crisp learner-facing core rule, train the exam-skill trap, and avoid noisy or gimmicky explanations.

**Architecture:** Do not bulk rewrite blindly. First run a hand-reviewed 2024 Q01-Q20 pilot that defines the new enhancement standard, then scale only after parent review. The analysis stays on each question page; the log records pilot status and recurring conventions.

**Spec:** [2026-05-27-pillar3-per-question-analysis-design.md](../specs/2026-05-27-pillar3-per-question-analysis-design.md) (updated 2026-05-28)

---

## Quality Rubric For Enhanced Analyses

Each enhanced question should pass this checklist:

- Official question text, heading number, options, and checkbox syntax are unchanged.
- `### In plain words` decodes the task before teaching biology.
- `### Core rule` gives one formula-first sentence or short bullet that tells the learner exactly what rule solves the question.
- `### What you need to know` defines the stem terms, answer-choice terms, hidden tested concepts, `Broader Concept:`, and `Rule:`.
- `### Word roots / memory hooks` gives roots or calm hooks for technical words; avoid jokes, brand-like hooks, or hooks that distract from the biology.
- `### Why this question is hard` names the exam trap in one sentence: negation, route tracing, Roman numerals, vocabulary bait, exception handling, quantitative conversion, image interpretation, timing, or mechanism ordering.
- `### Reasoning walkthrough` keeps the explicit five-step structure: deconstruct, principle, options/statements, pitfalls, conclude.
- `### Answer` explains the keyed answer and every distractor or Roman-numeral statement.
- Official-key problems use a consistent `**Official-key caveat:**` sentence instead of hiding uncertainty.
- `### Read more` citations are tied to the fact taught, not merely the chapter.

---

## Task 1: Rubric-First 2024 Q01-Q20 Pilot

**Files:**
- Modify: `wiki/usabo-open-exam/questions/2024/Q01.md` ... `Q20.md`
- Modify: `docs/campbell-wiki/pillar3-analysis-log.md`
- Modify: `docs/superpowers/plans/2026-05-28-pillar3-analysis-enhancement-plan.md`

- [x] **Step 1: Preserve official text fidelity**
Before editing an analysis, confirm that `## Official Question Text`, the `### N.` heading, and checkbox options match the source block. Do not revise official wording even when it has awkward spacing or typos.

- [x] **Step 2: Add the learner-facing core rule**
For each Q01-Q20 analysis, insert `### Core rule` after `### In plain words`. The core rule should be one sentence or two short bullets. It must be specific enough to solve the question without reading the whole explanation.

- [x] **Step 3: Add the exam-skill trap line**
For each Q01-Q20 analysis, insert `### Why this question is hard` after `### Try it yourself`. Keep it short and specific to the question. This is not another biology paragraph; it names the thinking failure the question is designed to exploit.

- [x] **Step 4: Tighten hooks and caveats**
Review Q01-Q20 for gimmicky hooks, misleading analogies, overconfident official-key treatment, and missing hidden concepts. Replace distracting hooks with calm roots or simple images. Use `**Official-key caveat:**` where the answer key is biologically context-dependent.

- [x] **Step 5: Update the log**
Update `docs/campbell-wiki/pillar3-analysis-log.md` to mark the 2024 Q01-Q20 rubric-first pilot done and record the new conventions:
- core rule after plain-words decoding
- why-hard line after active recall
- calm hooks over cute hooks
- explicit official-key caveats

- [x] **Step 6: Verify the pilot**

```bash
for n in 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20; do
  f=wiki/usabo-open-exam/questions/2024/Q$n.md
  grep -q '^## Official Question Text' "$f" || echo "MISSING official text $n"
  grep -q '^### Core rule' "$f" || echo "MISSING core rule $n"
  grep -q '^### Why this question is hard' "$f" || echo "MISSING why-hard $n"
  grep -q '^### Reasoning walkthrough' "$f" || echo "MISSING reasoning $n"
  grep -q '^### Answer' "$f" || echo "MISSING answer $n"
done
git diff --check
```

Expected: no output from the loop and no output from `git diff --check`.

- [x] **Step 7: Commit and push**

```bash
git add docs/superpowers/plans/2026-05-28-pillar3-analysis-enhancement-plan.md docs/campbell-wiki/pillar3-analysis-log.md wiki/usabo-open-exam/questions/2024/Q{01..20}.md
git commit -m "feat(pillar3): pilot rubric-first 2024 analysis enhancements"
git push origin main
```

---

## Task 2: Scale Enhancement After Parent Review

*(Do not start until the Q01-Q20 pilot is reviewed.)*

- [x] **Step 1: Choose the scaling method**
Prefer a year-by-year pass with a verification checkpoint after each year. Use subagents only when the platform supports strong review and the parent approves the style; otherwise execute inline in small batches.

- [x] **Step 2: Run the same rubric checks**
Every scaled batch must preserve official text, include `### Core rule`, include `### Why this question is hard`, retain five-step reasoning, and pass whitespace/link checks before commit.

**Completion note (2026-05-28):** Applied the rubric-first enhancement to the remaining
1062 analyses with a parser-assisted pass. The pass inserted `### Core rule` after
plain-words decoding, inserted `### Why this question is hard` after active recall,
kept official question text untouched, and standardized detected official-key caveat
phrasing.

---

## Task 3: Deep Q01-Q20-Style Content Scale

Parent review found the first scale pass was too structural: it added the rubric
headings, but did not consistently deepen `### What you need to know`,
`### Word roots / memory hooks`, or `### Reasoning walkthrough` to the approved
2024 Q01-Q20 standard.

- [x] **Step 1: Preserve the approved pilot**
Keep 2024 Q01-Q20 byte-for-byte unchanged during the scale pass. Those files define
the current standard.

- [x] **Step 2: Deepen knowledge bullets**
For every remaining analysis, ensure `### What you need to know` includes the
question-level vocabulary plus explicit `Broader Concept:` and `Rule:` bullets when
missing.

- [x] **Step 3: Upgrade roots and hooks**
Add explicit `*Memory hook:*` text to root bullets, repair obvious truncated hooks,
and prefer calm root/meaning hooks over joke-like mnemonics.

- [x] **Step 4: Rebuild reasoning walkthroughs**
Use the five labeled pilot steps in every remaining question:
deconstruct the stem, identify the principle, evaluate options/statements, identify
pitfalls, and conclude.

- [x] **Step 5: Repair official block drift**
Compare every current `## Official Question Text` block with `HEAD` and restore any
drift from the baseline official block without touching the upgraded analysis.
