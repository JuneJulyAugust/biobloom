# Pillar 2 — Question → Chapter Tagging Log

Living ledger for the question→chapter mapping effort. **Any session/model resumes
from here** — read [the design spec](../superpowers/specs/2026-05-26-pillar2-question-chapter-map-design.md)
first, then this log, then continue from the in-progress chapter's "Next action".

Classification is **model-driven** (spec §4): the model reads each question + the
chapter+concept catalog and assigns chapter/concepts. Runs by year-batch. Source of
truth for progress is `primary_chapter` on each question page, not this log.

Coverage check:

```bash
grep -rl '^primary_chapter: ch' wiki/usabo-open-exam/questions/ | wc -l   # tagged
# remaining = 1082 - tagged
```

Commit after each year-batch.

**Resume protocol:** read the spec → read this log → confirm
`wiki/usabo-open-exam/chapter-catalog.md` exists → classify the next pending year
against the catalog → commit.

---

## Coverage

| Metric | Count |
| --- | --- |
| Total questions | 1082 |
| Tagged (`primary_chapter` set) | 0 |
| Remaining | 1082 |

---

## Per-year status

| Year | Status | Notes |
| --- | --- | --- |
| 2024 | not started | validation batch — do first, get sign-off |
| 2003–2023 | not started | after validation sign-off |

**Next action:** build the catalog (plan Task 2), then classify 2024 (Task 3).

---

## Decisions / notes

- 2026-05-26 — Pillar 2 design locked: primary+secondary model, map on question
  pages, concept anchors in `source_anchors.campbell` as `chXX/<slug>`.
- 2026-05-27 — Selection pivoted from keyword scan to **model-driven** classification
  grounded in a chapter+concept catalog. Unit of work = year-batch; validate on 2024
  before scaling.
