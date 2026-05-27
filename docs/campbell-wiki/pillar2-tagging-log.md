# Pillar 2 — Question → Chapter Tagging Log

Living ledger for the question→chapter mapping effort. **Any session/model resumes
from here** — read [the design spec](../superpowers/specs/2026-05-26-pillar2-question-chapter-map-design.md)
first, then this log, then continue from the in-progress chapter's "Next action".

Source of truth for progress is `primary_chapter` on each question page, not this
log. Coverage check:

```bash
grep -rl '^primary_chapter: ch' wiki/usabo-open-exam/questions/ | wc -l   # tagged
# remaining = 1082 - tagged
```

Commit after each chapter (or year-batch within a chapter).

---

## Coverage

| Metric | Count |
| --- | --- |
| Total questions | 1082 |
| Tagged (`primary_chapter` set) | 0 |
| Remaining | 1082 |

Chapters: `not started` ×56. (Pilot: ch06.)

---

## Per-chapter ledger

### ch06 — A Tour of the Cell  · status: not started

- **Keyword set:** _(to fill at scan time — derive from
  `wiki/campbell-12e/ch06-a-tour-of-the-cell/concepts/*.md`: golgi, lysosome,
  endoplasmic reticulum, endomembrane, mitochondria/chloroplast structure,
  cytoskeleton, microtubule, microfilament, organelle, nucleolus, ribosome
  structure, electron microscopy, plasmodesmata, desmosome, tight junction, gap
  junction, cell wall, extracellular matrix, surface-area-to-volume)._
- **Candidates found:** _(none yet)_
- **Assigned primary (ch06):** _(none yet)_
- **Assigned ch06 as secondary on other chapters:** _(none yet)_
- **Rejected (keyword match but not Ch6):** _(none yet)_ — note process-vs-structure
  reason per the boundary table in the spec.
- **Next action:** build the keyword set, scan `raw/usabo-open-exam/markdown/*/*.md`
  per question, produce candidate list.

---

## Decisions / notes

- 2026-05-26 — Pillar 2 design locked (primary+secondary, map on question pages,
  concept anchors in `source_anchors.campbell` as `chXX/<slug>`). Pilot = ch06.
