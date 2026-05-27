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
| Tagged (`primary_chapter` set) | 1082 |
| Remaining | 0 |

---

## Per-year status

| Year | Status | Notes |
| --- | --- | --- |
| 2024 | done | 50 Q; validation batch, user-approved |
| 2023 | done | 50 Q |
| 2022 | done | 50 Q |
| 2021 | done | 50 Q |
| 2020 | done | 50 Q |
| 2019 | done | 47 Q (48-50 absent in source) |
| 2018 | done | 50 Q |
| 2017 | done | 50 Q |
| 2016 | done | 50 Q |
| 2015 | done | 50 Q |
| 2014 | done | 50 Q |
| 2013 | done | 50 Q |
| 2012 | done | 50 Q |
| 2011 | done | 50 Q |
| 2010 | done | 50 Q |
| 2009 | done | 50 Q |
| 2008 | done | 50 Q |
| 2007 | done | 50 Q |
| 2006 | done | 50 Q |
| 2005 | done | 50 Q |
| 2004 | done | 50 Q |
| 2003 | done | 35 Q |

**Next action:** all available question years are tagged. Run follow-up audits or
review sampling before downstream use.

### 2024 boundary calls (for consistency in later years)
- Western blot / gel technique that hinges on a biology concept → primary = the
  concept chapter, technique chapter secondary (Q2: protein subunits ch05 > ch20).
- "Which structure binds X" where X names machinery (ribosome/16S) → primary the
  process chapter if the stem is about the process (Q4 translation ch17), the
  organelle as secondary (ch06).
- Hardy-Weinberg / pedigree / probability items → primary the genetics chapter that
  owns the model (ch23 HW, ch15 sex-linked), ch14 probability as secondary.
- Plant hormone + genetics crosses (Q16) → ch39 primary, ch14 secondary.
- Ambiguous Q24 (tryptophan/sleep): chose ch05 amino acids primary (the
  discriminating fact is the amino acid), ch41 nutrition secondary.

### 2018 boundary calls
- Regulatory DNA / expression changes in plant traits → ch18 primary when the
  discriminating rule is gene regulation, with ch17 secondary only for mutation-type
  reasoning (Q13).
- Method surfaces stay secondary when the biological inference is regulatory
  logic (Q14 microarray: ch18 primary, ch20 secondary).
- Conservation genetics terms split by question center: effective population size
  for minimum viable population → ch56 primary, ch23 secondary (Q47).

### 2017 boundary calls
- Sequencing-read and barcode arithmetic items → ch20 primary when the
  discriminating work is sequencing/count interpretation, with genome annotation
  or mutation mechanics secondary only when needed (Q38-Q41).
- Endocrine disorders caused by autoantibodies → ch45 primary when hormone
  feedback/receptor activation is the center, ch43 secondary for immune mechanism
  (Q25).
- Structure-vs-process items follow the tested invariant: virus capsid packaging
  Q1 is ch19 primary with protein chemistry secondary; steroid receptor signaling
  Q20 is ch45 primary with receptor signaling secondary.

### 2016 boundary calls
- Molecular biology apparatus questions split by tested concept: expression vectors
  and restriction digests → ch20 primary; operon complementation logic → ch18 primary
  (Q3, Q6, Q36).
- Phylogenetic-tree interpretation, even when the organism is memorable, stays ch26
  primary; organism chapter is secondary only when it carries useful context (Q39-Q40).
- Population-genetic diversity, drift, and sex-ratio fitness questions → ch23 primary;
  behavior chapters are secondary only when the model is Hamilton's rule or mating
  strategy (Q37-Q43).

### 2015 boundary calls
- Experimental-control questions without a more specific biological mechanism use
  ch01/scientific-inquiry as primary, with the organism chapter secondary only for
  context (Q19).
- Plant diversity questions split by tested rule: land-plant derived traits → ch29;
  seed/spore and angiosperm dominance details → ch30; anatomy traits → ch35 (Q11-Q14).
- Taxonomy true/false blocks use the organism chapter as primary when the named
  clades carry the discriminating fact, with ch26 secondary for tree interpretation
  (Q47-Q50).

### 2014 boundary calls
- RNA-processing and red-blood-cell/no-nucleus items use ch17 primary when the
  discriminating rule is splicing machinery, with blood/cell-structure chapters only
  secondary (Q3, Q5).
- Plant water/nutrition/hormone items split by mechanism: water potential/stomata
  → ch36, mineral deficiency → ch37, auxin → ch39 (Q15-Q17).
- Broad organism ecology and evolution are kept distinct: allele-frequency migration
  and selection modes → ch23; coevolution/Red Queen → ch22; ecosystem pyramids →
  ch55 (Q34, Q38, Q45-Q46).

### 2013 boundary calls
- Protein stability/degradation questions stay in ch05 unless the question is really
  about regulation of expression or replication damage (Q1, Q3-Q8).
- Organism examples do not override the mechanism: Euglena contractile vacuole is
  osmoregulation ch44 primary; whelk-dropping crows and strawberry selection are
  optimal foraging ch51 primary (Q30-Q32).
- Speciation/polyploidy and species-concept items use ch24 primary; map-distance and
  sex-linked inheritance remain ch15 primary (Q34, Q37, Q39-Q43).

### 2012 boundary calls
- Membrane permeability and channel-selectivity questions use ch07 primary even when
  the discriminating side chain is an amino acid (Q1, Q5, Q7).
- Technique-only protein separation questions use ch20 primary; protein chemistry is
  secondary when the method is the tested rule (Q2).
- Comparative animal physiology stays mechanism-first: fish gill gradients → ch42,
  countercurrent heat exchange → ch40, loop-of-Henle/antidiuretic hormone → ch44
  (Q10, Q25, Q27, Q30).

### 2011 boundary calls
- General chemical-bonding questions can use ch02 primary when they cut across DNA,
  water, enzyme binding, and protein folding rather than testing one molecule class
  (Q1).
- Basic lab quantification without a Campbell biotechnology-specific method uses
  ch01/scientific-inquiry primary (Q4).
- Social behavior questions involving reciprocal altruism or relatedness use ch51
  primary, with Mendelian probability secondary only for pedigree arithmetic (Q31-Q32).

### 2010 boundary calls
- Mixed membrane/osmoregulation questions use ch07 primary when permeability is the
  shared rule, with kidney regulation secondary if antidiuretic hormone is only one
  statement in the set (Q7).
- Climate/coral bleaching items use ch56 primary when temperature-change effects are
  the tested cause, even when the example includes coral symbionts (Q19).
- Multi-domain false-statement items are anchored to the answer-determining concept,
  not every true distractor domain (Q22, Q31, Q35).

### 2009 boundary calls
- Disregarded/ambiguous answer-key items still receive biology anchors when the stem
  has a clear concept, but the key uncertainty remains in existing answer metadata
  (Q26).
- Physiological disease examples use the mechanism chapter as primary: Graves disease
  → ch45 with immune disruption secondary; diabetic insulin response → ch45 with
  kidney effects secondary (Q12, Q26).
- Environmental-impact and ecosystem-chemistry items split by level: lawns/resource
  use → ch56/ch55, stratified lake chemistry → ch52/ch55, ocean carbon/productivity
  → ch55 (Q19, Q22, Q38, Q43).

### 2008 boundary calls
- Repeated concepts from later years kept the same anchors: polygenic height → ch14,
  tree-house branch height → ch35, mitochondrial ATP synthase poison → ch09 (Q5,
  Q8, Q22).
- Comparative anatomy/homology items use ch22/ch34 when the tested rule is analogy
  or vertebrate traits, not the specific animal example alone (Q6, Q24).
- Graph-reading distribution items use ch52 primary when altitude/temperature/biome
  context determines species occurrence, with population-distribution secondary
  (Q49-Q50).

### 2007 boundary calls
- Method/measurement questions use ch01 primary when the tested rule is experimental
  design or estimation rather than the biological specimen itself (Q24-Q25, Q36).
- Disregarded pedigree items still get ch14 anchors because the stem is a clear
  inheritance-mode problem; answer uncertainty stays in answer-key metadata (Q14).
- Plant transport/storage questions split by tissue path: long-distance xylem → ch36,
  Golgi/cell-wall formation → ch06/ch35, root storage parenchyma → ch35/ch36
  (Q29-Q33).

### 2006 boundary calls
- General chemistry/quantitative items stay in early foundation chapters when no
  organism-level concept controls the answer (Q4 first-order half-life, Q15 molarity).
- Method examples defer to the biological mechanism when the method is incidental:
  recombinant insulin → ch20 with endocrine secondary, phage sulfur labeling → virus
  structure primary (Q1, Q7).
- Physiology mechanism questions use the organ-system chapter as primary, with
  molecular or neural anchors secondary only when they explain the mechanism (Q26,
  Q28, Q30, Q34).

### 2005 boundary calls
- Engineered-crop examples use the tested endpoint as primary when the question asks
  why the crop matters: golden rice → nutrition primary, plant biotechnology secondary
  (Q1).
- Mixed genetics probability items use the model that determines the calculation as
  primary: Hardy-Weinberg → ch23, X-linked inheritance → ch15, independent assortment
  → ch14 (Q2, Q26, Q36).
- Organism examples stay secondary when the actual answer is a cross-cutting rule:
  eosinophils → immunity primary with platyhelminth secondary, anadromous migration
  → behavior/foraging primary (Q21, Q44).

### 2004 boundary calls
- Hormone and nervous-system questions use the regulatory circuit as primary, with
  organ examples secondary only when needed (cortisol feedback, parasympathetic
  function, urine volume regulation; Q1, Q6, Q22).
- Molecular-method items use ch20 as primary when the method interpretation is the
  question itself (ethidium bromide gels, RNA blot expression assay; Q16, Q25).
- Ecology examples keep mechanism primary: inverted biomass and productivity → ch55,
  vole crowding/population growth → ch53, lake phytoplankton zones → ch52 (Q11, Q12,
  Q31, Q36).

### 2003 boundary calls
- Compact molecular recall follows the exact mechanism: HIV reverse transcriptase →
  virus/HIV, promoters/transcription → ch17, prokaryote traits → ch27 (Q1-Q3).
- Steroid hormone membrane diffusion follows the same convention as later years:
  membrane permeability primary, endocrine signaling secondary (Q19).
- Behavior/navigation items without a narrower catalog concept use the behavior
  chapter anchor closest to the tested rule: habituation and migration cues → ch51
  animal learning (Q29, Q31).

---

## Decisions / notes

- 2026-05-26 — Pillar 2 design locked: primary+secondary model, map on question
  pages, concept anchors in `source_anchors.campbell` as `chXX/<slug>`.
- 2026-05-27 — Selection pivoted from keyword scan to **model-driven** classification
  grounded in a chapter+concept catalog. Unit of work = year-batch; validate on 2024
  before scaling.
- 2026-05-27 — Normalized all 360 concept slugs to kebab-case (`refactor(wiki)`),
  renaming 68 snake_case/dotted/prefixed pages. Concept anchors now resolve with a
  single pattern `[a-z0-9-]+` — no per-chapter/per-year regex needed.
