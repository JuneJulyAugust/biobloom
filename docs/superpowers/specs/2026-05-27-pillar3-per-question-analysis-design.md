# Pillar 3 — Per-Question Analysis (Design)

For each USABO Open Exam question, write a **self-contained, textbook-grounded
teaching analysis**: define the vocabulary, give graduated hints, walk the reasoning
chain, explain the keyed answer and every distractor, and point to textbook pages for
deeper study. This is pillar 3 of the 5-pillar study system
([proposal.md](../../proposal.md) §2).

- **Depends on:** Pillar 1 (concept wiki, complete) and Pillar 2 (question→chapter
  map — all 1082 questions tagged, 2003–2024). Pillar 2 anchors tell pillar 3 which
  concept pages to read per question.
- **Feeds:** Pillar 4 (flashcards — the Key-terms block below is the flashcard
  source) and Pillar 5 (web app: read a chapter → practice with graduated hints and
  full explanations).

## Learner profile (drives every choice below)

The student is in 9th grade (finished AP Biology in 8th), scored 13 on the USABO 2026
Open Exam, and is aiming for the **semifinal by 10th grade**. She studies **solo**
(her parent can't help with biology), ~8 h/week in school plus a ~2.5-month summer
full-time push (the main window). Critically:
- She often **cannot recall a basic definition when she sees a question** (blanked on
  "axon"/"synapse").
- She **cannot reliably parse what a question is asking** — plain reading
  comprehension + general reasoning are a real bottleneck, independent of biology.
- She is a **formula-first learner**: hand her the rule and she applies it (like
  algebra); she dislikes derivations and **drowns in Campbell's "text flood,"** where
  the key definition is buried in prose.
- USABO's real difficulty is **reasoning**, but she needs the vocabulary and a clear
  question-reading first.

Consequences for the analysis format:
- **Decode the question first** — restate the stem in plain words before any biology.
- **Formula-first** — hand her the crisp, ready-to-use definition/rule; never make
  her derive or dig it out of prose.
- **Teach inline**, not via links — a link chased mid-problem is useless if the term
  isn't already in her head. Repetition across questions is a **feature**, not DRY waste.
- **Model the reasoning**, including domain-general "how to read and attack" moves.
- **Tone:** clear, concise, accurate, easy to understand. No rambling.

---

## 1. Locked decisions

1. **Analysis lives on the question page.** Append an `## Analysis` section to each
   `questions/YYYY/QNN.md`; the question page stays the single source of truth (same
   rule as pillar 2). No separate analysis files.
2. **Self-contained teaching, not pointers.** Embed textbook explanations and define
   every needed term inline. Wiki links and page refs are *additions* for going
   deeper — never a *substitute* for the explanation. (This reverses an earlier draft
   that said "link, don't restate.")
3. **Model-driven, wiki-grounded.** The model reads the question + the concept pages
   named in its pillar 2 `source_anchors.campbell` and writes the analysis, citing
   `book_page` anchors. No generation script (matches pillars 1–2).
4. **Answer is given, not guessed.** Use the `answer_key` field; explain that answer.
   For irregular `answer_key_status` (`disregarded`/`or_answer`/`multi_answer`/
   `missing`), flag it rather than asserting a single key.

---

## 2. Analysis section format

Appended after the official question text on each question page:

```markdown
## Analysis

### In plain words
*Restate what the question is actually asking, in one or two simple sentences,
stripping jargon and scenario fluff. (She often can't parse the stem — start here.)*

### Core rule
*One crisp rule, formula, or decision test that solves the question. This is the
student's first usable handle before the details.*

### What you need to know
*Formula-first: the crisp, ready-to-use definitions and the key rule/principle for
this question — handed over, not derived. Bullet form, plain language.*

**CRITICAL ENHANCEMENT: Broader Concept Coverage**
Expand beyond just the narrow rule. Include related fundamental concepts that provide a complete picture of the biological system in question.

**Define every term that appears in the stem and in every option** — including
technical adjectives, verbs, and scenario words ("denaturing," "quaternary," "serum
albumin," "ionizable"). She often *thinks* she knows a word and doesn't; assume she
doesn't.

- **Axon** — the long fiber of a neuron that carries the action potential away from
  the cell body toward other cells (ch48, book_page 1047).
- **Broader Concept:** <Explain the larger biological context or system at play>.
- **Rule:** <the principle that cracks this question, stated as a usable rule>.
- ...

### Word roots / memory hooks
*Short etymology hooks and calm, sticky memory hooks (roots, simple images, or concise mnemonics) for every complex term.*
- **Nucleolus** — Latin for "little nucleus" (*-olus* = small). *Memory hook: The nucleolus is the ribosome-assembly region inside the nucleus.*
- **Mitochondrion** — Gk. *mitos* "thread" + *chondros* "granule." *Memory hook: Mitochondria thread energy through the cell by making ATP.*
- **Peroxisome** — "peroxide body" (*-some* = body). *Memory hook: Peroxisomes handle peroxide and other reactive molecules.*

### Hints (three levels, reveal one at a time)
1. **Orient** — which fact above is the one to use here. Gives away no answer.
2. **Concept** — restate the rule in the wording the question is actually using.
3. **Apply** — how to use it against the options. Stops just short of the answer.

### Try it yourself
*One reworded, open-ended prompt that tests true understanding before she sees the
choices (active recall).*

### Why this question is hard
*One sentence naming the trap: vocabulary bait, negation, route tracing, Roman
numerals, exception handling, quantitative conversion, image interpretation,
timing, or mechanism ordering.*

### Reasoning walkthrough
*Explicit reasoning walkthrough from stem to answer — expanded into a robust, step-by-step cognitive model highlighting how to avoid common pitfalls.*
1. **Deconstruct the stem:** State the core biological question in plain language.
2. **Identify the biological principle:** State the concept that applies and why.
3. **Evaluate the options/statements:** Apply the principle to evaluate each option
   or Roman-numeral statement.
4. **Identify pitfalls:** What is the common misconception or trap that the distractors are trying to exploit?
5. **Conclude:** Therefore, the answer is C.

### Answer — C
*Why C is correct, taught in full with the textbook explanation inline and a citation
(chXX, book_page N).*

**Each option:**
- **A** — wrong because ... **Trap:** <the misconception it exploits>.
- **B** — wrong because ...
- **C** — correct (see above).
- **D** — wrong because ...
- **E** — wrong because ...

### Gap check
- **You needed to recall:** <the specific facts/concepts the question assumed>.
- **Reasoning skill:** <data-interpretation | elimination | mechanism-chain |
  quantitative | negation-trap | integration>.

### Read more
(chXX, book_page N–M) for the full treatment; concept page: [[chXX/slug]]. *CRITICAL: Before citing, double check that the cited book_page actually contains the biological fact being taught.*
```

Rules:
- **Reading level: 5000-word English vocabulary.** A learner with that vocabulary
  should fully understand the analysis. Plain English; define any jargon the moment
  it appears; no assumed words.
- **Define every term in the stem and every option.** Include technical adjectives,
  verbs, and scenario words ("denaturing," "quaternary," "serum albumin," "ionizable,"
  "hyperactive"). She often *thinks* she knows a word and doesn't — assume she doesn't.
- **Word-root hooks for technical terms** so the jargon sticks (Latin/Greek root +
  meaning, one short line each).
- **Three hint levels are required** — Orient → Concept → Apply. Do not collapse to
  two; the final hint stops just short of the answer.
- **Self-contained.** A student who remembers nothing should be able to learn the
  question fully from this section alone.
- **Grounded.** Every biological claim traces to a concept page or `(chXX, book_page
  N)`. Quality bar matches the concept wiki: biologically correct, source-anchored,
  clearly explained ([proposal.md](../../proposal.md) §8).
- **Option-by-option is required.** For Roman-numeral / select-all / true-false /
  shared-stem `format_tags`, explain each statement or group instead of a flat A–E
  list.
- **Reasoning over recall.** The walkthrough must show *how concepts combine to reach
  the answer*, since reasoning is the actual USABO skill.
- Private full text is allowed (repository is private, [proposal.md](../../proposal.md) §5).

---

## 3. Grounding workflow (per question)

1. Read the stem + options and the `answer_key`.
2. Read the concept pages named in `source_anchors.campbell` (and the
   `primary_chapter`/`secondary_chapters` pages for integrative items). Pull the
   definitions and `book_page` facts the question needs.
3. Write the `## Analysis` section per §2.
4. If a concept page lacks what the question needs, note the gap (do not invent
   biology) — it flags a concept-wiki hole to fill later.

Pillar 2 already resolved each question to its concepts, so pillar 3 reads a known,
small set of pages per question rather than searching the whole wiki.

---

## 4. Scope and acceptance

**Historical pilot:** 2024 Q1–Q10 established the first full self-contained format.
**Current enhancement pilot:** 2024 Q01–Q20 defines the rubric-first enhancement
standard used for the remaining questions.

A question's analysis is done when it has an `## Analysis` section containing:
1. **In plain words** — the stem restated in simple language.
2. **Core rule** — one crisp rule that solves the question.
3. **What you need to know** — formula-first definitions/rule, **every term in the
   stem and every option** defined from the textbook (including technical
   adjectives, verbs, scenario words).
4. **Word roots / memory hooks** — short Latin/Greek-root etymology for the
   technical terms.
5. **Hints — three levels** (Orient → Concept → Apply).
6. **Try-it-yourself** active-recall prompt.
7. **Why this question is hard** — one sentence naming the exam trap.
8. **Reasoning walkthrough** — explicit, student-facing reasoning path to the answer.
9. **Answer + every option** explained, each distractor's trap named.
10. **Gap check** (what to recall + reasoning-skill tag).
11. **Read more** — `(chXX, book_page N)` refs (+ optional `[[chXX/slug]]`).
12. Every biological claim grounded; answer-key irregularities flagged; reading
    level fits a 5000-word vocabulary; tone clear, concise, accurate.

Non-goals: authored questions (pillar 4); flashcard UI / spaced repetition (pillar 4
— but the Key-terms block is authored to be flashcard-ready); web app (pillar 5);
changing pillar 2 fields; scaling beyond the 10-question pilot before review.

---

## 5. Resumability

Source of truth for progress is the presence of an `## Analysis` section:

```bash
grep -rl '^## Analysis' wiki/usabo-open-exam/questions/ | wc -l
```

A living log `docs/campbell-wiki/pillar3-analysis-log.md` records batch status and
recurring teaching conventions, so a fresh session resumes cold (read spec → read log
→ analyze next batch → commit). For the pilot the log just tracks the 10 questions.

---

## 6. Decisions resolved (from parent review)

- **Format:** self-contained teaching that **leads with a plain-words restatement of
  the question** and **formula-first facts**, then graduated hints, active recall,
  reasoning chain, option traps, gap check, page refs. (Reversed "link, don't
  restate.")
- **Tone:** clear, concise, accurate, easy to understand.
- **Pilot:** 2024 Q1–Q10 only, then parent review.
- **Prioritization:** none — even pass (no per-question weak-area data available).
- **Flashcards:** deferred to pillar 4; the "What you need to know" block is written to
  be harvestable as flashcards later.
- **Goal/logistics:** semifinal by 10th grade; solo study; ~2.5-month summer is the
  main push — analyses serve both foundation-building and reasoning skill.

---

## 7. Recommended companion artifact (proposal — needs go-ahead)

The learner's biggest stated pain is being **lost in Campbell's "text flood."** The
single highest-leverage companion to per-question analyses is a **per-chapter
"Essentials" quick-reference sheet**: a one-page, formula-first distillation of each
chapter's must-know definitions, rules, and processes — the exact opposite of the
discursive textbook. It is derived from the existing concept wiki (pillar 1), so it is
aggregation, not new biology.

```text
wiki/campbell-12e/chXX-.../essentials.md
  # Chapter X Essentials
  ## Must-know terms (term — one-line definition)
  ## Key rules / formulas (the usable principles)
  ## Processes at a glance (ordered steps, no prose)
  ## Common traps
```

This would give her a place to build the foundation fast over the summer, feed pillar
4 flashcards directly, and shorten every per-question "What you need to know" block
(which can point to it). **Decision needed:** build essentials sheets (and if so, as a
pillar-1 addition or alongside pillar 3)? Defaulting to *not* building them until
approved, to keep the pilot focused.
