# Concept Wiki Design

## 1. Purpose

The concept wiki is BioBloom's source-grounded biology layer. It converts Campbell PDF material into original, reviewable concept notes that can support explanations, misconception diagnosis, and USABO-style question generation.

The concept wiki should not be a textbook clone. It should be a structured learning and authoring layer that records:

- what the student must understand
- which source pages and figures support the concept
- how the concept is commonly misunderstood
- which USABO calibration patterns can test it
- what kind of original question blueprints it can safely support

The companion exam-style layer is [USABO Calibration Wiki Design](../calibration/usabo-calibration-wiki-design.md). The integration layer is [Calibration + Concept Wiki Design](../calibration/calibration-concept-wiki-design.md).

---

## 2. Source Inputs

Initial source material:

- `raw/Campbell_Biology_12e_Cell.pdf`
- `raw/Campbell_Biology_12e_Cell_Chapter06.pdf`
- `raw/Campbell_Biology_12e_Table_of_Contents.txt`

The source pipeline should preserve page-level traceability:

```text
Campbell PDF files
  -> rendered page images
  -> source-preserving raw Markdown
  -> concept/source wiki
  -> concept cards
  -> figure notes
  -> misconception notes
```

Private local processing can use source PDFs and page images. Durable wiki notes should use original summaries and source anchors rather than copied textbook passages.

---

## 3. Wiki Location

The concept wiki should live under:

```text
docs/wiki/campbell-12e/
```

Recommended structure:

```text
docs/wiki/campbell-12e/
  index.md
  methodology.md
  source-map.md
  glossary.md
  chapters/
    ch06-cell-structure-function/
      index.md
      source-pages.md
      concepts/
        microscopy-and-cell-scale.md
        membrane-bound-organelles.md
        surface-area-volume.md
      figures/
        figure-6-7-surface-area-volume.md
        figure-6-8-eukaryotic-cells.md
      misconceptions.md
      usabo-links.md
```

Keep the first version Markdown-first. Add structured JSON/YAML only when generation or validation needs it.

---

## 4. Page-Level Source Layer

The raw source layer should preserve enough context for later review:

- source PDF path
- PDF page number
- textbook page number when known
- rendered page image path
- raw extracted text path
- detected headings
- detected figure captions
- notes about diagrams, tables, or layout that need manual review

Example:

```yaml
source_id: campbell12e-ch06-page-102
source_pdf: raw/Campbell_Biology_12e_Cell_Chapter06.pdf
pdf_page: 10
book_page: 102
rendered_image: raw/campbell_12e/ch06/pages/page_102.png
raw_markdown: raw/campbell_12e/ch06/extracted/page_102.raw.md
manual_status: needs_review
```

This layer is not the study wiki. It is the evidence layer for concept pages.

---

## 5. Concept Pages

Each concept page should be short enough to review and specific enough to generate questions from.

Recommended sections:

- core idea
- why it matters
- prerequisite concepts
- mechanism or process model
- must-know facts
- common misconceptions
- diagnostic distractors
- important figures
- source anchors
- USABO-style angles
- related concept pages

Example outline:

```markdown
# Surface Area To Volume Constraints

## Core Idea

As a cell grows, volume increases faster than surface area, making exchange across the plasma membrane limiting unless shape, folding, or specialization compensates.

## Mechanism Model

- Surface area scales with length squared.
- Volume scales with length cubed.
- Exchange capacity depends on membrane area and transport rate.
- Metabolic demand often tracks volume.

## Common Misconceptions

- Larger cells always exchange materials faster.
- Surface area and volume increase at the same rate.
- Microvilli increase cell volume rather than exchange surface.

## Diagnostic Distractors

- reverses surface-area and volume scaling
- treats diffusion distance and membrane area as the same variable
- ignores shape changes

## Source Anchors

- `campbell12e-ch06-page-102`
```

---

## 6. Figure Pages

Figures should become first-class wiki objects when they can support question generation.

Useful figure types:

- cell structure diagrams
- microscopy images
- pathway diagrams
- process models
- experimental setups
- tables or scientific-skills data
- graphs suitable for data interpretation

Figure pages should include:

- source anchor
- figure purpose
- labels or visual elements to know
- what the figure helps distinguish
- likely misconceptions
- possible USABO task forms
- whether the figure can inspire original schematic variants

Avoid copying the figure into public-facing docs unless rights and repo policy permit it. Use local paths as private source anchors.

---

## 7. Misconception And Distractor Notes

Misconceptions should be reusable across concepts because they drive wrong-answer explanations.

Examples:

- energy requirement swap: passive transport described as ATP-dependent
- direction reversal: flow goes from low to high concentration without a pump
- structure/function swap: organelle function assigned to the wrong compartment
- scale error: molecule, organelle, cell, tissue, and organism levels confused
- cause/consequence swap: phenotype described as the cause of the mechanism

Each misconception should eventually map to:

- diagnostic distractors
- repair explanations
- concept review cards
- targeted follow-up questions

---

## 8. Pilot Area

Choose one high-yield pilot area before scaling.

Good candidates:

- cardiovascular/respiratory/renal physiology
- Mendelian genetics and probability
- lab methods and molecular tools
- plant transport
- cell structure and membranes from Campbell Chapter 6/7

Given the current local source files, Chapter 6 cell structure/function is a practical first pilot because source PDFs are already present. It is not the highest overall USABO subtopic, but it can validate the source-preserving concept workflow before larger physiology or genetics chapters are added.

---

## 9. Build Sequence

1. Create `docs/wiki/campbell-12e/index.md`, `methodology.md`, and `source-map.md`.
2. Pick one pilot chapter or concept cluster.
3. Create page-level source anchors for the pilot.
4. Create 5-10 concept pages.
5. Create figure pages only for figures with question-generation value.
6. Add misconception notes linked to concept pages.
7. Add `usabo-links.md` to record likely calibration connections.
8. Use the integration design to map concepts to calibration archetypes.

Do not summarize an entire textbook chapter before testing whether the concept pages can support blueprints and reviewed MCQs.

---

## 10. Success Criteria

The concept wiki is useful when a reviewer can open a concept page and quickly answer:

- What must the student understand?
- Which source pages support this?
- Which figure or model matters?
- What misconceptions are likely?
- What distractors would diagnose those misconceptions?
- Which USABO calibration patterns can test this concept?
- What original blueprint could be generated from it?

The concept wiki is ready for integration when its source anchors, concepts, figures, and misconception notes are specific enough to support source-grounded question review.
