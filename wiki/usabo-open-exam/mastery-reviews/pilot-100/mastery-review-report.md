# 100-Question Mastery Review Report

Generated: 2026-05-11

This report summarizes model-produced mastery notes for the 100-question pilot under `wiki/usabo-open-exam/mastery-reviews/pilot-100/`.

## Status Summary

| Model | Raw packs | Mastery documents | Missing packs | Validation |
| --- | ---: | ---: | --- | --- |
| Codex | 20 | 100 | None | Pass |
| Gemini | 20 | 100 | None | Pass |
| Claude | 17 | 85 | `pack-014`, `pack-015`, `pack-020` | Pass for present files |

Coverage by question:

- 85 questions currently have three-model mastery notes.
- 15 questions currently have Codex + Gemini only.
- The 15 questions missing Claude are the questions contained in `pack-014`, `pack-015`, and `pack-020`.

Missing-Claude question IDs:

```text
2015-Q20
2016-Q16
2016-Q38
2020-Q26
2024-Q38
2014-Q27
2017-Q09
2008-Q31
2020-Q14
2022-Q29
2009-Q45
2011-Q04
2010-Q25
2004-Q21
2010-Q49
```

## Model Output Profile

### Codex

- `student_use`: 84 mastery, 14 calibration-only, 2 excluded.
- `recommended_mastery_status`: 80 student-ready, 13 calibration-only, 5 needs-human-review, 2 excluded.
- Similar-question links: 81 total links across 80 documents.
- Pattern: strongest at producing usable similar-question associations and student-facing mastery structure.

### Gemini

- `student_use`: 89 mastery, 8 calibration-only, 3 excluded.
- `recommended_mastery_status`: 51 student-ready, 38 drafted, 8 calibration-only, 3 excluded.
- Similar-question links: 9 total links across 9 documents.
- Pattern: more conservative about final readiness, but much weaker at generating similar-question associations.

### Claude

- `student_use`: 75 mastery, 8 calibration-only, 2 excluded across the 85 present documents.
- `recommended_mastery_status`: 72 student-ready, 7 needs-human-review, 4 calibration-only, 2 excluded.
- Similar-question links: 25 total links across 23 documents.
- Pattern: strongest at flagging biological/key ambiguity, but currently incomplete because of usage limits.

## High-Risk Human Review Queue

These items should be reviewed before any student-ready consolidation. They either have answer-key disagreement, model disagreement, image-dependence, or biological ambiguity.

| Question | Risk | Current model signal |
| --- | --- | --- |
| `2016-Q41` | Official key likely conflicts with neutral-theory math | Gemini and Claude say the mathematically correct comparison differs from the key; Codex follows key. |
| `2009-Q45` | Conditional probability dispute | Codex and Gemini flag key concern; Claude is missing until `pack-020` backfill. |
| `2010-Q35` | Multi-answer/key incompleteness | All models flag that the official key may omit an additional incorrect statement. |
| `2019-Q05` | Pathway/figure-dependent biochemical interpretation | Codex follows key; Gemini disputes; Claude flags uncertainty. |
| `2010-Q44` | Polygenic calculation disagreement | Codex follows key, Claude disputes, Gemini follows key; requires manual recalculation. |
| `2018-Q11` | Plant hormone receptor logic ambiguity | Models keep it calibration-only or excluded because canonical ethylene signaling may conflict with keyed logic. |
| `2021-Q36` | Tetrad wording/interpretation risk | Models flag wording as difficult or image-dependent; keep human review before student-ready. |
| `2013-Q10` | Growth-efficiency biology/key concern | Models accept the key only cautiously; biology is debatable. |
| `2016-Q16` | Image-dependent plant anatomy | Codex requires image-level verification; Claude missing until `pack-014` backfill. |
| `2024-Q38` | Image-dependent pedigree probability | Codex requires image-level verification; Claude missing until `pack-015` backfill. |

## Selected-Answer Disagreement Review

Raw selected-answer disagreements appear in 13 questions, but many are only formatting differences:

- Formatting-only or expected irregularity: `2007-Q14`, `2009-Q21`, `2010-Q01`, `2010-Q04`, `2010-Q25`, `2011-Q08`, `2014-Q14`, `2016-Q36`.
- Content-bearing disagreement: `2010-Q35`, `2010-Q44`, `2013-Q10`, `2016-Q41`, `2019-Q05`.

The content-bearing disagreements should be part of the first human review pass.

## Similar-Question Association Review

Similar-question association is currently uneven:

- Codex produced broad coverage and is the best initial source for the relationship graph.
- Gemini produced very few links and should not be used alone for association completeness.
- Claude produced moderate coverage and often gives stronger reasons for links when present.

Recommended consolidation rule:

- Use the union of model-suggested links as candidates.
- Require human review before showing a link to Cindy.
- Keep the relationship label only when the reason clearly distinguishes `same_concept`, `same_reasoning`, `same_skill`, `same_misconception`, or `same_archetype`.

## Backfill Plan

Claude still needs:

```text
pack-014
pack-015
pack-020
```

Claude account limit blocked these packs on 2026-05-11. Retry after the reset window with:

```bash
.venv/bin/python - <<'PY'
from biobloom.model_review_runner import run_prompt_pack

for pack in ["014", "015", "020"]:
    result = run_prompt_pack(
        prompt_path=f"wiki/usabo-open-exam/mastery-reviews/pilot-100/prompts/pack-{pack}.md",
        batch_root="wiki/usabo-open-exam/mastery-reviews/pilot-100",
        model="claude",
        provider_models=["opus"],
        max_attempts=1,
        retry_seconds=0,
        skip_existing=False,
        disable_agent_plugins=False,
    )
    print(result)
PY
```

Then validate all Claude files:

```bash
.venv/bin/python - <<'PY'
from pathlib import Path
from biobloom.usabo_mastery_pilot import validate_mastery_review_file

root = Path("wiki/usabo-open-exam/mastery-reviews/pilot-100/claude/raw")
count = 0
for path in sorted(root.glob("pack-*.yaml")):
    count += validate_mastery_review_file(path, model="claude")["document_count"]
print({"file_count": len(list(root.glob("pack-*.yaml"))), "document_count": count})
PY
```

## Next Implementation Step

After Claude backfill completes, build a consolidation report that compares model notes per question and emits:

- answer-key safety status,
- best correct-answer explanation,
- merged distractor analysis,
- reviewed candidate similar-question links,
- human-review queue by risk level,
- final `student_ready` or `calibration_only` recommendation.

Do not write consolidated student-facing notes until the high-risk queue above is reviewed.
