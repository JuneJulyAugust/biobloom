# Clinical And Pathogen Narrative Skins

| Field | Value |
| --- | --- |
| Situational tag | `clinical_narrative_skin` |

Source: `raw/markdown/analysis/open_exam_analysis_claude.md` §2 ("Pathogen / clinical realism" drift) and `raw/markdown/analysis/open_exam_analysis_gemini.md` §3B.

## What This Pattern Is

A surface format, not a reasoning class. A clinical or pathogen narrative skin wraps a core biological mechanism in a paraphrased clinical or pathogen scenario without changing what the student must compute or recognize. The biology is unchanged; the framing is contemporary.

Recent Open Exams use this skin heavily. Claude's drift table:

| Stage | Clinical / pathogen content |
| --- | --- |
| Early 2003-2008 | minimal |
| Middle 2009-2013 | Zooxanthellae, Vibrio, mycosporines |
| Late 2014-2018 | Zika, chronic granulomatous disease, prolactinoma |
| Recent 2019-2024 | Ebola persistence, SARS-CoV-2 D614G, avian flu seroprevalence, antibiotic susceptibility, sickle-cell + fetal-Hb double mutation |

## Why It Matters For Practice Generation

A practice item whose biology is correct but whose framing is decade-stale will feel wrong even if the mechanism load matches. Recent calibration is partly about narrative texture, not just content.

Conversely, a generated item should never *invent* clinical claims that do not match real biology. The skin is paraphrase, not fabrication.

## Common Skins

| Skin | Underlying mechanism family |
| --- | --- |
| Named genetic disease (sickle cell, Hurler, Pompe, chronic granulomatous disease) | inheritance modes, biochemistry, immunology |
| Named virus (SARS-CoV-2, Zika, Ebola, influenza) | viral life cycle, mutation, immune response |
| Named bacterium and antibiotic (linezolid + 23S rRNA, streptomycin + 16S rRNA) | drug-target mapping, resistance acquisition |
| Vaccine or therapy delivery (lipid nanoparticles, mRNA vaccine) | molecular methods, immunology |
| Clinical lab panel (ELISA, hyperchromicity, antibiogram) | technique mapping, data interpretation |

## Failure Modes

- Mistaking the skin for the mechanism and answering on disease facts rather than the underlying biology.
- Picking an option that is correct for the disease but wrong for the specific scenario.
- Letting the narrative complexity hide a single-pillar mechanism question.

## Generation Constraints

- Ground the skin in real, paraphrased biology; do not invent diseases or pathogens.
- Avoid copying named studies or stems verbatim from real exams.
- Pair the skin with a load-bearing mechanism question; do not let the clinical framing be decorative.
- Track the skin and the underlying archetype separately on per-question records (`situational_tags` vs `archetypes`).

## Calibration Anchors

| Question | Skin | Underlying archetype | Status |
| --- | --- | --- | --- |
| _pending review_ | | | needs_review |

## Related Pages

- [cross-domain-integration](cross-domain-integration.md) — clinical skins frequently carry cross-domain integration as their load.
- [../subtopics/microbiology-viruses-bacteria-pathogens.md](../subtopics/microbiology-viruses-bacteria-pathogens.md)
- [../subtopics/immunology-inflammation-host-defense.md](../subtopics/immunology-inflammation-host-defense.md)
