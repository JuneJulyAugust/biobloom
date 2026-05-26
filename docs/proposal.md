# BioBloom Project Proposal

## 1. Purpose

BioBloom is a private Campbell-Biology → USABO study system for Cindy. The goal is
concrete: she reads a Campbell chapter, learns its core concepts, then practices
the real USABO Open Exam questions that test that chapter, plus a small set of
authored questions that build the chapter's core understanding.

This replaces the project's earlier direction (generating *original* calibrated
MCQs through a concept-pattern map and multi-agent review). We no longer generate
exam questions. Instead we **ground the real USABO questions in the textbook** and
organize practice around chapters. The result is simpler to build and directly
useful for studying.

---

## 2. The Five Pillars

```text
1. Textbook wiki            Campbell 12e -> chapter-organized concept pages
        |
2. Question -> chapter map  tag every real USABO question to the chapter(s) it tests
        |
3. Per-question analysis    wiki-grounded explanation + interpretation for each USABO question
        |
4. Authored questions       ~30 core-concept questions per chapter, bridging to real USABO items
        |
5. Web app                  read a chapter -> practice authored Qs -> practice mapped USABO Qs
```

Each pillar is its own design + plan cycle. Build order is 1 → 2 → 3/4 → 5;
pillar 1 is the foundation everything else cites.

- **Pillar 1 — Textbook wiki.** Chapter-organized concept pages synthesized from
  the OCR raw layer. One unified page type (structure / process / concept), not a
  separate entity tree. Design: [Concept Wiki Design](campbell-wiki/concept-wiki-design.md);
  build process: [Concept Wiki Build Plan](campbell-wiki/campbell-concept-wiki-build-plan.md).
- **Pillar 2 — Question→chapter map.** Each USABO question (already transcribed to
  Markdown) gets tagged with the Campbell chapter(s) it draws on, so questions can
  be served per chapter. Design: TBD (own spec).
- **Pillar 3 — Per-question analysis.** For each real question: a comprehensive,
  textbook-grounded explanation — what it tests, why each option is right/wrong,
  the underlying concept, and links into the textbook wiki. Design: TBD.
- **Pillar 4 — Authored questions.** ~30 questions per chapter targeting the core
  knowledge USABO tests most often, written to prepare Cindy for the real items.
  Design: TBD.
- **Pillar 5 — Web app.** A private app: pick a chapter, read its concepts,
  practice authored then real questions with analyses and progress tracking.
  Design: TBD.

---

## 3. What Changed (and Why)

The original proposal aimed to *generate* original USABO-style MCQs via a
calibration wiki, a concept-pattern map, question blueprints, and a six-role
multi-agent review pipeline feeding a "gold bank." That machinery was heavy and
upstream of any studying.

After reflection, the more feasible and directly useful system is to **use the
real exam** as the practice material and the **textbook as the ground truth**.
Real USABO questions are already the best calibration; we explain them rather than
imitate them. The retired pieces (calibration archetype library, reasoning-pattern
taxonomy as a generator, multi-agent generation/review, mastery-note generation)
are removed. The USABO **question corpus** they were built around is kept — it is
central to pillars 2–4.

---

## 4. Source Material

- **Textbook (Campbell Biology 12e).** OCR raw layer at `raw/campbell-12e/`:
  per-page Markdown keyed by printed **book page**, cropped figures, and the raw
  model output. 1286 chapter pages across 56 chapters are transcribed. Source PDFs
  live in `raw/campbell-12e/source/`.
- **USABO Open Exams.** Per-year question Markdown at
  `raw/usabo-open-exam/markdown/{2003..2024}` (with `analysis/`), source PDFs at
  `raw/usabo-open-exam/source/`. ~1082 parsed questions. Per-question wiki pages
  are generated under `wiki/usabo-open-exam/questions/`.

Corpus caveats to respect: 2003 has 35 questions / 4 options; 2019 parsed count
needs verification; answer keys include disregarded questions, `OR` answers,
multi-answer keys, and a known 2013 gap. Preserve this uncertainty rather than
assuming the corpus is clean.

---

## 5. Privacy

BioBloom is private and self-hosted for one student. Official USABO materials and
Campbell content stay inside this repository and the private app; nothing is
published. Because distribution is private, full official question and textbook
text may be used directly in the wiki, analyses, and app — there is no need for
public-safe paraphrasing.

---

## 6. Wiki Layout

```text
wiki/
  campbell-12e/                 # pillar 1: textbook concept wiki (chapter-organized)
    ch06/concepts/...
    ...
  usabo-open-exam/              # USABO question corpus + (later) per-question analysis
    questions/{year}/...        # generated per-question pages (kept)
    years/  subtopics/          # indexes + taxonomy (kept)
```

The synthesized textbook wiki lives under `wiki/campbell-12e/`; raw OCR source
stays under `raw/campbell-12e/` (immutable). Only wiki files live under `wiki/`.

---

## 7. Near-Term Plan

1. Build the textbook concept wiki for one pilot chapter (pillar 1), following the
   Concept Wiki Design and Build Plan. Validate that a chapter's concept pages are
   specific enough to anchor question analysis.
2. Design pillar 2 (question→chapter mapping) and tag the pilot chapter's questions.
3. Design pillar 3 (per-question analysis) and analyze that chapter's USABO questions.
4. Author ~30 questions for the pilot chapter (pillar 4).
5. Once one chapter is end-to-end useful, design the web app (pillar 5) and scale
   to more chapters.

The first milestone is one chapter, fully usable for study — not the whole book.

---

## 8. Success Criteria

The system works when Cindy can:

- open a chapter and read clear, source-grounded concept pages,
- practice the real USABO questions for that chapter with thorough explanations,
- practice authored questions that build the chapter's core concepts,
- and track what she has and hasn't mastered.

Quality bar for every study artifact: biologically correct, grounded in a Campbell
source anchor (`book_page`), and clearly explained.
