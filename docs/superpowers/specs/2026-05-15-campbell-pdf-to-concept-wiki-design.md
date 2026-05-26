# Campbell PDF to Concept Wiki — Design Spec

**Date:** 2026-05-15
**Pilot:** Chapter 06 — A Tour of the Cell
**Status:** Superseded by `2026-05-25-campbell-ocr-pipeline-design.md` (PyMuPDF embedded-text path replaced by DeepSeek-OCR-2)

---

## 1. Purpose

Convert Campbell Biology 12e PDF chapters into per-page concept wiki files. Each page becomes a structured source anchor with extracted text, detected headings, and saved figures. Output drives the concept/source wiki defined in `docs/campbell-wiki/concept-wiki-design.md`.

No LLM involvement at this stage. Pure extraction and formatting.

---

## 2. Source Input

- `raw/Campbell_Biology_12e_Cell_Chapter06.pdf` — 33 pages, book pages 93–125
- PyMuPDF (already in project deps) for PDF parsing

---

## 3. Output Structure

```
output/campbell-12e/
  index.md  OR  index.html          (book-level index)
  ch06/
    index.md  OR  index.html        (chapter index: all pages, headings, image counts)
    pages/
      page-093.md  OR  page-093.html
      page-094.md  OR  page-094.html
      ...
    images/
      page-093-fig-001.png
      page-093-fig-002.png
      ...
```

Images are always extracted regardless of `--format`. Per-page wiki files and index files are format-specific (one type per run).

---

## 4. Data Model

```python
@dataclass(frozen=True)
class ImageRef:
    filename: str    # e.g. "page-093-fig-001.png"
    width: int
    height: int
    caption: str     # nearest "Figure N.N" text found, or ""

@dataclass(frozen=True)
class PageData:
    source_id: str          # "campbell12e-ch06-page-093"
    pdf_path: str
    pdf_page_index: int     # 0-based PDF page number
    book_page: int          # textbook page number (93, 94, ...)
    chapter: str            # "ch06"
    headings: list[str]     # spans with font size >= 14pt
    body_text: str          # full cleaned text (trailing whitespace stripped)
    images: list[ImageRef]

@dataclass(frozen=True)
class ChapterData:
    chapter: str            # "ch06"
    title: str              # "A Tour of the Cell"
    pdf_path: str
    pages: list[PageData]
```

---

## 5. Module Layout

```
src/biobloom/
  campbell_pdf_parser.py    -- pure extraction: PDF → ChapterData
  campbell_wiki_builder.py  -- pure rendering: ChapterData → .md or .html files
```

Entry point registered in `pyproject.toml`:
```
campbell-extract-chapter = "biobloom.campbell_wiki_builder:main"
```

---

## 6. Extraction Logic (`campbell_pdf_parser.py`)

### Key functions

```python
def extract_chapter(
    pdf_path: str | Path,
    chapter: str,
    image_min_bytes: int = 5000,
    output_images_dir: str | Path | None = None,
) -> ChapterData
```

**Per page:**

1. **Book page number** — first standalone integer token in the top portion of the page text (e.g. `93` from `"93\nFigure 6.1…"`).
2. **Headings** — iterate `page.get_text("dict")` blocks/lines/spans; collect `span["text"]` where `span["size"] >= 14.0` and text length > 3.
3. **Body text** — `page.get_text()`, strip trailing whitespace per line, collapse 3+ blank lines to 2.
4. **Images** — `page.get_images(full=True)` → for each xref, render pixmap via `fitz.Pixmap(doc, xref)`, skip if `len(pixmap.tobytes()) < image_min_bytes`, save as PNG to `images/` dir, detect caption from nearby "Figure" text.

**Caption detection heuristic:** search body text for `Figure 6.\d+` patterns; match closest figure reference to each image by order of appearance on page.

### Invariants

- `book_page` must be a positive integer; if undetectable, fall back to `pdf_page_index + 1`.
- Image filenames are zero-padded: `page-{book_page:03d}-fig-{i:03d}.png`.
- `source_id` format: `campbell12e-{chapter}-page-{book_page:03d}`.

---

## 7. Rendering Logic (`campbell_wiki_builder.py`)

### Markdown per page (`page-{book_page:03d}.md`)

```markdown
---
source_id: campbell12e-ch06-page-093
pdf_path: raw/Campbell_Biology_12e_Cell_Chapter06.pdf
pdf_page_index: 0
book_page: 93
chapter: ch06
headings:
  - "A Tour of the Cell"
images:
  - page-093-fig-001.png
---

# Page 93

## Headings

- A Tour of the Cell

## Text

<body text>

## Figures

![page-093-fig-001](../images/page-093-fig-001.png)
```

### HTML per page (`page-{book_page:03d}.html`)

Self-contained HTML with inline CSS. Sections:
- `<aside>` — source metadata (source_id, pdf_path, book_page, chapter)
- `<section class="headings">` — headings as `<h2>` elements
- `<section class="body">` — body text as `<p>` elements (paragraph-split on double newline)
- `<section class="figures">` — each image as `<figure><img><figcaption>`

Inline CSS: clean readable typography, metadata box with light background, figure images max-width 100%.

### Chapter index (`ch06/index.md` or `ch06/index.html`)

Table with columns: book page, headings (joined), image count, link to per-page file.

### Book index (`output/campbell-12e/index.md` or `.html`)

One row per chapter: chapter ID, title, page range, link to chapter index.

---

## 8. CLI Interface

```
campbell-extract-chapter \
  --pdf-path raw/Campbell_Biology_12e_Cell_Chapter06.pdf \
  --chapter ch06 \
  --format md           # required: md | html
  --output-dir <dir>    # default: output/campbell-12e-md/ or output/campbell-12e-html/
  --image-min-bytes 5000              # default
```

- `--format md` → writes only `.md` files, default output dir: `output/campbell-12e-md/`
- `--format html` → writes only `.html` files, default output dir: `output/campbell-12e-html/`
- Default output dir is format-specific so both formats can coexist without collision
- Images always written to `{output-dir}/{chapter}/images/` regardless of format
- Book index updated at `{output-dir}/index.{md,html}` with each run
- `--chapter` is a free-form label (e.g. `ch06`); not validated against PDF filename
- Prints summary: pages processed, images saved, files written

---

## 9. Tests

- `test_campbell_pdf_parser.py` — unit tests on mock/minimal page data; test book_page detection, heading extraction, image filter threshold, source_id format.
- `test_campbell_wiki_builder.py` — test MD and HTML rendering from synthetic `PageData` fixtures; assert YAML frontmatter fields, HTML tag structure, image link paths.
- No live PDF required for unit tests (fixtures use synthetic `PageData`).

---

## 10. Success Criteria

Running:
```bash
campbell-extract-chapter \
  --pdf-path raw/Campbell_Biology_12e_Cell_Chapter06.pdf \
  --chapter ch06 --format html
```

should produce:
- `output/campbell-12e/ch06/pages/page-093.html` through `page-125.html`
- `output/campbell-12e/ch06/images/page-*-fig-*.png` (filtered)
- `output/campbell-12e/ch06/index.html`
- `output/campbell-12e/index.html`

Each HTML page opens in browser with readable source metadata, body text, and inline figures. Each MD page has valid YAML frontmatter with `source_id`.
