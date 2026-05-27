# Pillar 3 — Per-Question Analysis (Design)

For each USABO Open Exam question, write a comprehensive, textbook-grounded
explanation: what it tests, why the keyed answer is correct, why each distractor is
wrong, and links into the Campbell concept wiki. This is pillar 3 of the 5-pillar
study system ([proposal.md](../../proposal.md) §2).

- **Depends on:** Pillar 1 (concept wiki, complete) and Pillar 2 (question→chapter
  map). A question can only be grounded once it has a `primary_chapter` and concept
  anchors, so pillar 3 operates on **tagged** questions.
- **Feeds:** Pillar 5 (web app: read a chapter → practice its questions with full
  explanations).
- **Corpus:** 1082 question pages, all tagged by pillar 2 (`primary_chapter` set on
  every question, 2003–2024). Pillar 3 can therefore cover the entire corpus.

---

## 1. Locked decisions (carried from pillar 2, consistent by design)

1. **Analysis lives on the question page.** Append an `## Analysis` section to each
   `questions/YYYY/QNN.md`. The question page stays the single source of truth — same
   rule pillar 2 established. No separate analysis files (would duplicate the
   question id and drift); no per-chapter analysis docs.
2. **Model-driven, wiki-grounded.** The model reads the question + its
   `primary_chapter`/`secondary_chapters`/`source_anchors.campbell` concept pages and
   writes the analysis, citing Campbell `book_page` anchors. Same "agent maintains the
   wiki" approach as pillars 1–2; no generation script.
3. **Answer is given, not guessed.** The `answer_key` field already holds the keyed
   answer. The analysis explains that answer; it does not re-derive a different one.
   Where `answer_key_status` is `disregarded`/`or_answer`/`multi_answer`/`missing`,
   the analysis flags the irregularity rather than asserting a single key.

---

## 2. Analysis section format

Appended after the official question text on each question page:

```markdown
## Analysis

**What it tests:** <one or two sentences naming the concept and the reasoning skill>.

**Correct answer — C.** <why C is right, grounded in the concept, with a Campbell
citation (chXX, book_page N)>.

**Why the others are wrong:**
- **A.** <specific reason this distractor fails>
- **B.** <reason>
- **D.** <reason>
- **E.** <reason>

**Concept anchors:** [[ch06/endomembrane-system]], [[ch06/nucleus-and-ribosomes]]
(from the pillar 2 `source_anchors.campbell` list).

**Approach (optional):** <one line on how a strong student should attack this — e.g.
"eliminate by membrane structure," "set up the Hardy-Weinberg equation first">.
```

Rules:
- **Every claim grounded.** Each correctness/incorrectness statement should trace to
  a concept page or a `(chXX, book_page N)` citation. The quality bar matches the
  concept wiki: biologically correct, source-anchored, clearly explained
  ([proposal.md](../../proposal.md) §8).
- **Option-by-option is required** for single-answer items. For Roman-numeral,
  select-all, true/false, and shared-stem formats (`format_tags`), explain each
  statement/option group instead.
- **Link, don't restate.** Point into the concept wiki with `[[chXX/slug]]` rather
  than re-teaching the whole concept. Pillar 3 is the bridge from a question to the
  wiki, not a duplicate of it.
- **Private full text is fine** (repository is private, [proposal.md](../../proposal.md) §5).

---

## 3. Grounding workflow (per question)

1. Read the question stem + options and its `answer_key`.
2. Read the concept pages named in `source_anchors.campbell` (and the
   `primary_chapter` index if no slug fits), plus `secondary_chapters` pages when the
   question is integrative.
3. Write the `## Analysis` section per §2, citing `book_page` anchors found on those
   concept pages.
4. If the concept pages do not cover what the question needs, note the gap (do not
   invent biology); this surfaces concept-wiki coverage holes for later.

Because pillar 2 already resolved each question to its concepts, pillar 3 does not
re-search the whole wiki — it reads a known, small set of pages per question.

---

## 4. Scope and acceptance

Pillar 3 runs per **chapter** so a chapter becomes end-to-end usable (the proposal's
"one chapter fully usable" milestone): a student reads the chapter, then practices
its mapped questions with full explanations.

- **Validation batch (first):** analyze ~10 questions spanning several chapters (e.g.
  2024 Q1–Q10) to lock the `## Analysis` format and the grounding depth. Get user
  sign-off on one worked example before scaling.
- **Pilot chapter:** analyze every question whose `primary_chapter` is the pilot
  chapter (**ch06**), completing that chapter end-to-end across pillars 1→2→3.
- **Scale:** analyze the remaining tagged questions, batched by chapter (preferred)
  or by year, resumable via the log.

A question's analysis is done when:
1. It has an `## Analysis` section with: what-it-tests, correct-answer rationale,
   option-by-option treatment, and at least one `[[chXX/slug]]` concept link.
2. Every biological claim is grounded in a concept page or `(chXX, book_page N)`.
3. Answer-key irregularities (`answer_key_status`) are flagged, not hidden.

Non-goals: authored questions (pillar 4); web app (pillar 5); changing pillar 2
fields.

---

## 5. Resumability

Same model as pillar 2. Source of truth for progress is the presence of an
`## Analysis` section on a question page:

```bash
# analyzed questions
grep -rl '^## Analysis' wiki/usabo-open-exam/questions/ | wc -l
# candidates = tagged but not yet analyzed
comm -23 \
  <(grep -rl '^primary_chapter: ch' wiki/usabo-open-exam/questions/ | sort) \
  <(grep -rl '^## Analysis' wiki/usabo-open-exam/questions/ | sort)
```

With all 1082 questions tagged, the candidate set for analysis is the whole corpus.
A living log `docs/campbell-wiki/pillar3-analysis-log.md` records per-batch status,
recurring explanation conventions, and the next batch — so a fresh session or another
model resumes cold (read spec → read log → analyze next batch → commit).

---

## 6. Open decisions for review

1. **Pilot unit:** ch06-primary questions (chapter-complete, but only a handful), or
   a full year (2024, broader format validation)? Recommendation: validate format on
   2024 Q1–Q10, then complete ch06.
2. **Depth ceiling:** how long should an analysis be? Recommendation: tight — 2–6
   sentences of rationale plus the option list, linking out to the wiki rather than
   re-teaching. Confirm this matches how Cindy will study.
3. **Distractor labeling:** reuse the retired `distractor_roles` vocabulary
   (vocab_swap, half_mechanism, …) as tags on each wrong option, or keep prose-only?
   Recommendation: prose-only for pillar 3; tags can be revisited if the app needs
   them.
