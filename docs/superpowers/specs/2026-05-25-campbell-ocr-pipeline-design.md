# Campbell DeepSeek-OCR Pipeline + Concept Wiki Build — Design Spec

**Date:** 2026-05-25
**Status:** Draft (awaiting review)
**Supersedes:** `2026-05-15-campbell-pdf-to-concept-wiki-design.md` (PyMuPDF embedded-text path)
**Pilot:** Chapters 1 and 2 (validates front-matter offset + boundary handling, then a second chapter)

---

## 1. Purpose

Convert the full Campbell Biology 12e PDF (1493 pages) into per-page Markdown plus
cropped semantic figures using the local **DeepSeek-OCR-2** model (MLX / Apple
Silicon), organized by chapter, resumable across a multi-hour run. This raw layer
feeds the source-grounded **concept wiki** described in `docs/campbell-wiki/concept-wiki-design.md`.

This replaces the PyMuPDF embedded-text extraction path. Embedded text loses
multi-column reading order, figure semantics, and figure cropping. DeepSeek-OCR-2
grounding mode is layout-aware: it emits Markdown, detects figures as
`<|ref|>image<|/ref|>` regions with bounding boxes, and lets us crop each figure
and attach a caption/label block so a downstream LLM can use the figure without
opening the image.

The work splits into two stages:

- **Stage 1 (code, built now):** PDF → per-page Markdown + figures + scaffold.
- **Stage 2 (LLM-agent process, documented now):** Markdown → synthesized concept
  wiki. Per Karpathy's LLM-wiki pattern, there is intentionally **no script** for
  stage 2; an agent reads the raw layer and writes/maintains the wiki.

---

## 2. Why DeepSeek-OCR-2 and the ~20-hour reality

- The full book is 1493 pages. PDF page 51 is the first page of Chapter 1
  (pages 1–50 are front matter).
- A full grounding-mode OCR run takes >20 hours on an M4. Therefore the pipeline
  must be **resumable** (kill/restart loses at most one page) and must **persist
  the raw model output** per page so that parsing-logic changes can be re-applied
  in seconds (`--reparse`) instead of triggering a 20-hour re-OCR.
- We validate on Chapters 1–2 before committing to the full run.

---

## 3. Scope decisions (confirmed)

- **Parallel module, embedded-text path removed.** PyMuPDF/fitz is used only by
  the campbell embedded-text modules; the USABO open-exam pipeline reads
  pre-existing `raw/usabo-open-exam/markdown/` files and does not depend on them. We remove:
  - `src/biobloom/campbell_pdf_parser.py`
  - `src/biobloom/campbell_wiki_builder.py`
  - `tests/test_campbell_pdf_parser.py`
  - `tests/test_campbell_wiki_builder.py`
  - the `campbell-extract-chapter` entry point in `pyproject.toml`
  - the generated artifacts `output/campbell-12e-md/` and `output/campbell-12e-html/`
- **`pymupdf` dependency stays** — the OCR pipeline uses fitz to render pages to
  images and to read the PDF outline for the chapter map.
- **Chapter boundaries from an explicit map** derived from the PDF outline
  (`doc.get_toc()`), not from OCR footer detection. The outline yields 55 chapter
  starts (Ch1@51, Ch2@77, Ch6@142, … Ch56@1309). The map is generated, written to
  disk as JSON for inspection, and is the authoritative source for chapter ranges.
- **Output lands under `raw/`, not `wiki/`.** Only synthesized wiki files live
  under `wiki/`. Raw OCR output is immutable source material.

---

## 4. `raw/` reorganization (path-safe)

`usabo_question_wiki.py` and `usabo_markdown_validation.py` hardcode `raw/usabo-open-exam/markdown/`,
so that subtree and `raw/official_past_exams_pdf/` stay where they are.

New and moved paths:

```
raw/
  campbell-12e/
    source/
      Campbell_Biology_12e.pdf                 # moved from raw/ (full book)
      Campbell_Biology_12e_Cell.pdf            # moved from raw/
      Campbell_Biology_12e_Cell_Chapter06.pdf  # moved from raw/
      Campbell_Biology_12e_Table_of_Contents.txt  # moved from raw/
    chapter_map.json            # generated, inspectable
    raw_ocr/
      page_0051.txt             # raw model grounding output, immutable
      ...
    pages/
      ch01_evolution_the_themes.../page_0051.md
      ...
    figures/
      page_0051_fig_1.png       # flat, globally unique by PDF page
      ...
    images/
      page_0051.png             # only when --keep-page-images is set
    index.md
    log.md
    CLAUDE.md                   # stage-2 LLM-wiki schema for the ingest agent
  markdown/                     # unchanged (USABO open-exam, hardcoded paths)
  official_past_exams_pdf/      # unchanged
```

The four loose `raw/Campbell_*.pdf` files (and the TOC txt) move into
`raw/campbell-12e/source/`. The removed campbell tests are the only code that
referenced those paths.

---

## 5. Module layout — pure core, thin shell

```
src/biobloom/
  campbell_chapter_map.py   # pure: PDF outline -> chapter ranges
  campbell_ocr_parse.py     # pure: raw grounding text (+ image dims) -> markdown + figure boxes + meta
  campbell_ocr_pipeline.py  # shell: fitz render, mlx generate, PIL crop, disk IO, resume, CLI
```

This honors the project's testable-core / thin-shell bias: all parsing and
mapping logic is pure and unit-testable on fixtures with no model load; the shell
only does model inference, image rendering/cropping, and file IO.

### 5.1 `campbell_chapter_map.py` (pure)

```python
@dataclass(frozen=True)
class ChapterRange:
    number: int        # 1..56
    title: str         # "Evolution, the Themes of Biology, and Scientific Inquiry"
    slug: str          # "ch01_evolution_the_themes_of_biology"
    pdf_start: int     # 1-based PDF page where the chapter begins (Ch1 -> 51)
    pdf_end: int       # inclusive; last page before the next chapter (or back-matter)

def build_chapter_map(toc: list[tuple[int, str, int]]) -> list[ChapterRange]: ...
def load_chapter_map(pdf_path: str | Path) -> list[ChapterRange]: ...   # opens PDF, reads toc
def resolve_pages(ranges: list[ChapterRange], chapters: list[int]) -> list[int]: ...
```

- A chapter start = an outline entry whose title matches `^(\d+)\s+(.+)`.
- `pdf_end` of chapter N = `pdf_start` of chapter N+1 minus 1; the final chapter
  ends at the first post-chapter top-level outline entry (e.g. an Appendix) minus
  1, or the last PDF page if none is found.
- `slug` = `ch{NN}_<title-slug>` (lowercased, non-alphanumeric → `_`, truncated),
  matching the Mac-M5 `chapter_slug` convention.

### 5.2 `campbell_ocr_parse.py` (pure)

Ported from Mac-M5 `mlx/pdf_ocr.py`, with model/IO stripped out:

- `parse_elements(raw_text)` — grounding tags → element list.
- `merge_figures(elements)` — union adjacent image fragments into figure crop boxes
  (never absorbs body text — the gutter-jump bug fix is preserved).
- `detect_uncovered_figure(elements)` — recover a large central diagram the model
  failed to emit, returning a full-width crop box.
- `build_caption(fig_box, elements)` — formal "Figure N.N" caption + overlay labels.
- `reconstruct_markdown(elements, fig_info, page_num)` — clean markdown, dedup
  consecutive repeated blocks.
- `parse_figure_title(raw_strip_text, clean_md)` — pure half of the title-banner
  recovery (the OCR of the top strip stays in the shell; the text parsing is pure).
- `build_frontmatter(...)`, `chapter_slug(...)`.

Output of the top-level parse function:
`(clean_markdown, figure_crop_boxes, meta)` where `figure_crop_boxes` is a list of
`(figure_index, [x1,y1,x2,y2] per-mille)` and `meta` carries headings. The shell
performs the actual PIL crop using `image_width/height`.

### 5.3 `campbell_ocr_pipeline.py` (shell)

Responsibilities:

1. Load chapter map; resolve the requested pages.
2. For each page (skipping done pages when `--resume`):
   - Render the PDF page to PNG at `--dpi` (fitz).
   - Run grounding OCR via `mlx_vlm.generate(...)`.
   - **Persist raw output** to `raw_ocr/page_NNNN.txt` immediately.
   - Parse via `campbell_ocr_parse`, crop+save figures (PIL), run the title-strip
     OCR pass, write `pages/<chapter-slug>/page_NNNN.md` with frontmatter.
   - Optionally keep the full-page image (`--keep-page-images`); otherwise discard.
   - `mx.metal.clear_cache()` between pages.
3. Regenerate `index.md`, append to `log.md`, write `CLAUDE.md` once.

`--reparse` runs step 2's parse/crop/write **from saved `raw_ocr/*.txt`** with no
model load — but figure cropping needs the page image, so reparse requires either
`--keep-page-images` from the original run or re-rendering the page from the PDF
(cheap, ~tens of ms). The pipeline re-renders on demand during reparse.

---

## 6. Page numbering, frontmatter, resume semantics

- **Page key = 1-based PDF page number**, zero-padded to 4 digits (`page_0051`).
  PDF page number is authoritative and matches the chapter map. The book/printed
  page number, if OCR'd, is recorded in frontmatter but is not the key.
- **Frontmatter** (YAML) per page: `source`, `pdf_page`, `chapter`
  (`"N — Title"`), `chapter_slug`, `title`, `figure_count`, `figures[]`,
  `headings[]`. Compatible with the Mac-M5 schema so `building-the-wiki.md`
  applies unchanged.
- **Done detection:** a page is done if `raw_ocr/page_NNNN.txt` exists and does not
  start with an error marker. `--resume` (default) skips done pages; `--force`
  re-OCRs; `--reparse` rebuilds markdown/figures from saved raw text.
- **Failure isolation:** an exception on one page writes an error marker to its
  `raw_ocr` file and continues; the page can be retried later with `--force` on
  that page range.

---

## 7. CLI

Entry point `campbell-ocr = "biobloom.campbell_ocr_pipeline:main"`.

```
campbell-ocr --chapters 1,2                 # pilot: OCR chapters 1 and 2
campbell-ocr --pages 51-76                  # explicit PDF page range
campbell-ocr --all                          # full book (the >20h run)
campbell-ocr --chapters 1 --reparse         # rebuild md/figures, no model
campbell-ocr --chapters 1 --force           # re-OCR even if done

Options:
  --pdf-path   default raw/campbell-12e/source/Campbell_Biology_12e.pdf
  --output-dir default raw/campbell-12e
  --model      default mlx-community/DeepSeek-OCR-2-bf16
  --dpi        default 300
  --max-tokens default 8192
  --min-patches / --max-patches  (dynamic tiling; defaults 2 / 12)
  --keep-page-images   default off (1493 full-page PNGs is large)
  --resume / --force / --reparse
```

Mutually exclusive selectors: exactly one of `--chapters`, `--pages`, `--all`.

---

## 8. Dependencies

`mlx-vlm` is Apple-Silicon-only, so it must not break a cross-platform core install:

```toml
[project.optional-dependencies]
ocr = ["mlx-vlm>=0.1"]    # pin to the version validated on the M4
```

`pymupdf` and `Pillow` move to / stay in core deps (Pillow is needed for figure
cropping and is already pulled transitively). Install for OCR work:
`pip install -e ".[ocr]"`.

---

## 9. Testing strategy (Stage 1)

No model load in unit tests. All tests are fast and deterministic.

- **`test_campbell_chapter_map.py`** — `build_chapter_map` on a synthetic outline:
  assert Ch1 = 51–76, Ch2 = 77–92, contiguous ranges, correct slug, last-chapter
  end handling. One integration check reads the real PDF outline (fast: outline
  only, no rendering) and asserts 56 chapters with Ch1@51.
- **`test_campbell_ocr_parse.py`** — port Mac-M5 `test_parser.py`, `test_merger.py`,
  `test_fig_extract.py` fixtures: figure-box merging never swallows prose, central-
  diagram recovery, caption assembly, markdown dedup, frontmatter shape.
- **`test_campbell_ocr_pipeline.py`** — resume logic with a temp dir (fake
  `raw_ocr/*.txt` → skipped); `--reparse` on a captured raw-text fixture + a small
  synthetic page PNG produces the expected `.md` and cropped figure files. Model
  inference is not invoked (the `generate` call is the only untested seam, exercised
  manually in the pilot).
- **Pilot acceptance (manual):** run `campbell-ocr --chapters 1,2`, inspect a
  sample of pages for reading-order correctness, figure crops, and caption quality;
  confirm resume (kill mid-run, restart, no duplicate work) and `--reparse`.

---

## 10. Stage 2 — consolidated concept-wiki build plan (documentation)

Stage 2 is LLM-agent-driven, following `Mac-M5-Deepseek-OCR-2/docs/building-the-wiki.md`
and biobloom's `docs/campbell-wiki/concept-wiki-design.md`. No script is built.

- **Raw layer (immutable):** `raw/campbell-12e/` — Stage 1 output. The agent reads,
  never edits.
- **Wiki layer (synthesized):** `wiki/campbell-12e/` — agent-created, sits beside
  the existing `wiki/usabo-open-exam/`. Honors the rule that only wiki files live
  under `wiki/`.
- **Schema:** Stage 1 writes a biobloom-tailored `CLAUDE.md` into
  `raw/campbell-12e/` describing the layout plus biobloom's concept-page templates
  (core idea, mechanism, must-know facts, common misconceptions, diagnostic
  distractors, important figures, source anchors, USABO angles, related pages) from
  `concept-wiki-design.md`.
- **Knowledge organization:** chapters organize *reading*; concepts/entities
  organize *knowledge*. `wiki/campbell-12e/concepts/` and `entities/` are flat and
  shared across chapters; `wiki/campbell-12e/chapters/<slug>.md` are per-chapter
  navigation overviews that link into the shared pages. Source citations use
  `(ch6, page 142)` form.
- **Consolidation deliverable:** a single build-plan doc
  (`docs/campbell-wiki/campbell-concept-wiki-build-plan.md`) that ties the raw→wiki flow to the
  three existing wiki design docs (`concept-wiki-design.md`,
  `usabo-calibration-wiki-design.md`, `calibration-concept-wiki-design.md`) and
  records the ingest / query / lint prompts adapted for biobloom. (Written as part
  of implementation, after Stage 1 lands.)

---

## 11. Success criteria

- `campbell-ocr --chapters 1,2` produces `raw/campbell-12e/pages/ch01_*/…` and
  `ch02_*/…` Markdown with correct reading order, cropped figures with caption
  blocks, and valid frontmatter; `chapter_map.json`, `index.md`, `log.md`,
  `CLAUDE.md` are written.
- Killing the run mid-chapter and rerunning resumes without redoing finished pages.
- `--reparse` rebuilds Markdown + figures from saved raw OCR with no model load.
- Unit tests (map, parse, pipeline resume/reparse) pass without a model.
- The embedded-text path and its artifacts are removed; `usabo-*` commands and
  tests still pass.
- After Stage 1 acceptance, the consolidated Stage 2 build-plan doc exists and an
  agent can ingest the pilot chapters into `wiki/campbell-12e/`.

---

## 12. Out of scope

- Building the concept wiki content itself (Stage 2 execution).
- Any change to the USABO open-exam pipeline beyond leaving its paths intact.
- The full >20-hour book run — gated on pilot acceptance.
