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
Open Exam, and is aiming for the **semifinal by 10th grade**. Critically, she often
**cannot recall a basic definition when she sees a question** (e.g. blanked on
"axon"/"synapse"). USABO's real difficulty is **reasoning**, but she needs the
vocabulary in working memory before she can reason.

Consequences:
- Analyses must **teach inline**, not point away. A link she has to chase mid-problem
  is useless if the term isn't in her head.
- Repetition of the same definition across many questions is a **feature** (it builds
  the foundation), not DRY waste.
- Every analysis must model **how to reason**, not just state the fact.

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

### Key terms
*Every term a student must know to read this question, defined in plain language from
the textbook. Self-contained — assume she remembers nothing.*
- **Axon** — the long fiber of a neuron that carries the action potential away from
  the cell body toward other cells (ch48, book_page 1047).
- **Synapse** — the junction where a neuron passes a signal to another cell ...
- ...

### Hints (reveal one at a time)
1. **Orient** — what the question is actually asking, and where in the book to look
   (chXX, book_page N). Gives away no biology.
2. **Concept** — the key idea or definition needed to crack it.
3. **Apply** — how to use that concept against the options. Stops just short of naming
   the answer.

### Try it yourself
*One reworded, open-ended prompt that tests true understanding before she sees the
choices (active recall).*

### Reasoning walkthrough
*Explicit chain of thought from stem to answer — the model of expert reasoning.*
1. The question gives ... so it is asking ...
2. The relevant concept is ... which means ...
3. Apply it to the options: ... eliminate ...
4. Therefore the answer is C.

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
(chXX, book_page N–M) for the full treatment; concept page: [[chXX/slug]].
```

Rules:
- **Self-contained.** A student who remembers nothing should be able to learn the
  question fully from this section alone. Define jargon the moment it appears.
- **Grounded.** Every biological claim traces to a concept page or `(chXX, book_page
  N)`. Quality bar matches the concept wiki: biologically correct, source-anchored,
  clearly explained ([proposal.md](../../proposal.md) §8).
- **Graduated hints are mandatory** and must be independently revealable (pillar 5
  shows them one at a time).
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

**Pilot: 2024 Q1–Q10 only.** Produce the full self-contained analysis for these ten
questions, then **stop for the parent to review** the depth, tone, and usefulness
before any scaling. Build order beyond the pilot (chapter-by-chapter, even pass over
all tagged questions) is deferred until the pilot format is approved.

A question's analysis is done when it has an `## Analysis` section containing:
1. **Key terms** — every term in the stem/options defined from the textbook.
2. **Graduated hints** (orient → concept → apply).
3. **Try-it-yourself** active-recall prompt.
4. **Reasoning walkthrough** — explicit chain of thought to the answer.
5. **Answer + every option** explained, each distractor's trap named.
6. **Gap check** (what to recall + reasoning-skill tag).
7. **Read more** — `(chXX, book_page N)` refs (+ optional `[[chXX/slug]]`).
8. Every biological claim grounded; answer-key irregularities flagged.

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

- **Format:** self-contained teaching with key-terms, graduated hints, active recall,
  reasoning chain, option traps, gap check, page refs. (Reversed "link, don't
  restate.")
- **Pilot:** 2024 Q1–Q10 only, then parent review.
- **Prioritization:** none — even pass over questions (no weak-area targeting for now).
- **Flashcards:** deferred to pillar 4; pillar 3's Key-terms block is written to be
  harvestable as flashcards later.
- **Goal context:** semifinal by 10th grade — analyses serve both foundation-building
  and reasoning/exam skill.
