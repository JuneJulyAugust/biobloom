# Campbell PDF → Concept Wiki Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extract Campbell Biology 12e Chapter 06 PDF into per-page Markdown or HTML wiki files with embedded figures and YAML source anchors.

**Architecture:** Two modules — `campbell_pdf_parser.py` extracts PDF pages into `PageData`/`ChapterData` dataclasses; `campbell_wiki_builder.py` renders them to `.md` or `.html` files. Pure functions throughout; fitz (PyMuPDF) is isolated to the parser. CLI registered as `campbell-extract-chapter`.

**Tech Stack:** PyMuPDF (fitz) ≥1.26, PyYAML ≥6, Python stdlib (`argparse`, `html`, `re`, `dataclasses`). All already in `pyproject.toml`.

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `src/biobloom/campbell_pdf_parser.py` | Create | Dataclasses + PDF extraction (book_page, headings, images) |
| `src/biobloom/campbell_wiki_builder.py` | Create | MD/HTML renderers + `build_wiki` + `main` CLI |
| `tests/test_campbell_pdf_parser.py` | Create | Unit tests for pure helper functions (no live PDF) |
| `tests/test_campbell_wiki_builder.py` | Create | Unit tests for MD/HTML rendering from synthetic fixtures |
| `pyproject.toml` | Modify | Register `campbell-extract-chapter` entry point |
| `.gitignore` | Modify | Add `output/` to ignore list |

---

## Task 1: Project Setup

**Files:**
- Modify: `.gitignore`
- Modify: `pyproject.toml`
- Create: `src/biobloom/campbell_pdf_parser.py` (stub)
- Create: `src/biobloom/campbell_wiki_builder.py` (stub)

- [ ] **Step 1: Add output/ to .gitignore**

  Open `.gitignore` and append at the end (after `# Worktrees` section):

  ```
  # Generated wiki output
  output/
  ```

- [ ] **Step 2: Add entry point to pyproject.toml**

  In `pyproject.toml`, add to the `[project.scripts]` section:

  ```toml
  campbell-extract-chapter = "biobloom.campbell_wiki_builder:main"
  ```

  After the change, the scripts block should look like:

  ```toml
  [project.scripts]
  usabo-validate-markdown = "biobloom.usabo_markdown_validation:main"
  usabo-generate-question-wiki = "biobloom.usabo_question_wiki:main"
  usabo-mastery-pilot = "biobloom.usabo_mastery_pilot:main"
  usabo-mastery-consolidation = "biobloom.usabo_mastery_consolidation:main"
  usabo-review-consensus = "biobloom.calibration_review_consensus:main"
  usabo-run-model-reviews = "biobloom.model_review_runner:main"
  campbell-extract-chapter = "biobloom.campbell_wiki_builder:main"
  ```

- [ ] **Step 3: Create stub files**

  Create `src/biobloom/campbell_pdf_parser.py` with:

  ```python
  """Extract per-page text, headings, and figures from Campbell Biology PDF chapters."""

  from __future__ import annotations
  ```

  Create `src/biobloom/campbell_wiki_builder.py` with:

  ```python
  """Build per-page Markdown or HTML wiki files from extracted ChapterData."""

  from __future__ import annotations
  ```

- [ ] **Step 4: Re-install the package**

  ```bash
  source .venv/bin/activate && pip install -e .
  ```

  Expected: output ends with `Successfully installed biobloom-0.1.0`

- [ ] **Step 5: Commit**

  ```bash
  git add .gitignore pyproject.toml src/biobloom/campbell_pdf_parser.py src/biobloom/campbell_wiki_builder.py
  git commit -m "feat: scaffold campbell PDF extractor modules and entry point"
  ```

---

## Task 2: Data Model

**Files:**
- Modify: `src/biobloom/campbell_pdf_parser.py`

- [ ] **Step 1: Add dataclasses to campbell_pdf_parser.py**

  Replace the entire content of `src/biobloom/campbell_pdf_parser.py` with:

  ```python
  """Extract per-page text, headings, and figures from Campbell Biology PDF chapters."""

  from __future__ import annotations

  import re
  from dataclasses import dataclass
  from pathlib import Path
  from typing import Union


  @dataclass(frozen=True)
  class ImageRef:
      filename: str   # e.g. "page-093-fig-000.png"
      width: int
      height: int
      caption: str    # nearest Figure N.N text found, or ""


  @dataclass(frozen=True)
  class PageData:
      source_id: str          # "campbell12e-ch06-page-093"
      pdf_path: str
      pdf_page_index: int     # 0-based PDF page number
      book_page: int          # textbook page number (93, 94, ...)
      chapter: str            # "ch06"
      headings: list[str]     # spans with font size >= 14pt
      body_text: str          # full cleaned text
      images: list[ImageRef]


  @dataclass(frozen=True)
  class ChapterData:
      chapter: str    # "ch06"
      title: str      # "A Tour of the Cell"
      pdf_path: str
      pages: list[PageData]
  ```

- [ ] **Step 2: Verify import works**

  ```bash
  source .venv/bin/activate && python -c "
  from biobloom.campbell_pdf_parser import ImageRef, PageData, ChapterData
  p = PageData(source_id='campbell12e-ch06-page-093', pdf_path='x', pdf_page_index=0,
               book_page=93, chapter='ch06', headings=[], body_text='', images=[])
  print('source_id:', p.source_id)
  "
  ```

  Expected: `source_id: campbell12e-ch06-page-093`

- [ ] **Step 3: Commit**

  ```bash
  git add src/biobloom/campbell_pdf_parser.py
  git commit -m "feat: add ImageRef, PageData, ChapterData dataclasses"
  ```

---

## Task 3: Pure Parser Helpers + Tests (TDD)

**Files:**
- Create: `tests/test_campbell_pdf_parser.py`
- Modify: `src/biobloom/campbell_pdf_parser.py`

- [ ] **Step 1: Write the failing tests**

  Create `tests/test_campbell_pdf_parser.py`:

  ```python
  """Unit tests for campbell_pdf_parser pure helper functions."""

  from __future__ import annotations

  import pytest

  from biobloom.campbell_pdf_parser import (
      ChapterData,
      ImageRef,
      PageData,
      _clean_body_text,
      _extract_book_page,
      _extract_headings,
      _find_figure_captions,
  )


  class TestExtractBookPage:
      def test_leading_number(self):
          assert _extract_book_page("93\nFigure 6.1 The cell", fallback=1) == 93

      def test_leading_number_with_space(self):
          assert _extract_book_page("94 \nUNIT TWO  The Cell", fallback=1) == 94

      def test_number_in_first_line_after_text(self):
          # "  CHAPTER 6  A Tour of the Cell  95 . Figure 6.3..."
          # Chapter number 6 is < 90; page number 95 is first match >= 90
          assert _extract_book_page("  CHAPTER 6  A Tour of the Cell  95 . Figure", fallback=1) == 95

      def test_fallback_when_no_match(self):
          assert _extract_book_page("CHAPTER 6  A Tour of the Cell", fallback=7) == 7

      def test_ignores_chapter_number_below_90(self):
          # "6" alone should not match; 96 should be returned
          assert _extract_book_page("6\n96\nsome text", fallback=1) == 96


  class TestExtractHeadings:
      def test_filters_by_font_size(self):
          text_dict = {
              "blocks": [
                  {
                      "type": 0,
                      "lines": [
                          {"spans": [{"text": "Section Title", "size": 17.0}]},
                          {"spans": [{"text": "body text here", "size": 11.0}]},
                      ],
                  }
              ]
          }
          assert _extract_headings(text_dict) == ["Section Title"]

      def test_threshold_at_14(self):
          text_dict = {
              "blocks": [
                  {
                      "type": 0,
                      "lines": [
                          {"spans": [{"text": "Just Passes", "size": 14.0}]},
                          {"spans": [{"text": "Just Fails", "size": 13.9}]},
                      ],
                  }
              ]
          }
          assert _extract_headings(text_dict) == ["Just Passes"]

      def test_deduplicates(self):
          text_dict = {
              "blocks": [
                  {
                      "type": 0,
                      "lines": [
                          {"spans": [{"text": "Heading", "size": 15.0}]},
                          {"spans": [{"text": "Heading", "size": 15.0}]},
                      ],
                  }
              ]
          }
          assert _extract_headings(text_dict) == ["Heading"]

      def test_skips_short_text(self):
          text_dict = {
              "blocks": [
                  {"type": 0, "lines": [{"spans": [{"text": "Hi", "size": 16.0}]}]}
              ]
          }
          assert _extract_headings(text_dict) == []

      def test_skips_non_text_blocks(self):
          text_dict = {"blocks": [{"type": 1}]}  # type 1 = image block
          assert _extract_headings(text_dict) == []

      def test_empty_dict(self):
          assert _extract_headings({}) == []


  class TestFindFigureCaptions:
      def test_finds_figure_refs(self):
          text = "Some body text\nFigure 6.3 Exploring Microscopy\nMore text"
          assert _find_figure_captions(text) == ["Figure 6.3 Exploring Microscopy"]

      def test_finds_multiple_figures(self):
          text = "Figure 6.1 The cell\nsome text\nFigure 6.2 Scale bar"
          captions = _find_figure_captions(text)
          assert len(captions) == 2
          assert captions[0] == "Figure 6.1 The cell"
          assert captions[1] == "Figure 6.2 Scale bar"

      def test_empty_when_no_figures(self):
          assert _find_figure_captions("No figures here.") == []

      def test_strips_leading_whitespace(self):
          text = "   Figure 6.5 Some diagram"
          captions = _find_figure_captions(text)
          assert captions == ["Figure 6.5 Some diagram"]


  class TestCleanBodyText:
      def test_strips_trailing_whitespace(self):
          raw = "line one   \nline two  \n"
          lines = _clean_body_text(raw).splitlines()
          assert lines[0] == "line one"
          assert lines[1] == "line two"

      def test_collapses_excess_blank_lines(self):
          raw = "para one\n\n\n\n\npara two"
          result = _clean_body_text(raw)
          assert "\n\n\n" not in result

      def test_preserves_two_blank_lines(self):
          raw = "para one\n\n\npara two"
          result = _clean_body_text(raw)
          # should reduce 3 newlines (2 blank lines) to 2 newlines (1 blank line)
          assert "para one\n\npara two" in result

      def test_non_blank_lines_preserved(self):
          raw = "line one\nline two\nline three"
          result = _clean_body_text(raw)
          assert "line one\nline two\nline three" == result
  ```

- [ ] **Step 2: Run to verify tests fail**

  ```bash
  source .venv/bin/activate && pytest tests/test_campbell_pdf_parser.py -v 2>&1 | head -30
  ```

  Expected: `ImportError` or `FAILED` — functions not yet defined.

- [ ] **Step 3: Implement the helpers in campbell_pdf_parser.py**

  Append these functions to `src/biobloom/campbell_pdf_parser.py` (after the dataclasses):

  ```python
  _BOOK_PAGE_RE = re.compile(r'\b(\d{2,4})\b')
  _FIGURE_RE = re.compile(r'Figure\s+\d+\.\d+')


  def _extract_book_page(text: str, fallback: int) -> int:
      """Return first integer >= 90 in first 300 chars of page text, or fallback."""
      for match in _BOOK_PAGE_RE.finditer(text[:300]):
          n = int(match.group(1))
          if n >= 90:
              return n
      return fallback


  def _extract_headings(text_dict: dict) -> list[str]:
      """Return heading texts from fitz get_text('dict') where font size >= 14pt."""
      seen: set[str] = set()
      headings: list[str] = []
      for block in text_dict.get("blocks", []):
          if block.get("type") != 0:
              continue
          for line in block.get("lines", []):
              for span in line.get("spans", []):
                  if span.get("size", 0) >= 14.0:
                      text = span.get("text", "").strip()
                      if len(text) > 3 and text not in seen:
                          seen.add(text)
                          headings.append(text)
      return headings


  def _find_figure_captions(body_text: str) -> list[str]:
      """Return lines containing 'Figure N.N ...' in order of appearance."""
      captions = []
      for line in body_text.splitlines():
          if _FIGURE_RE.search(line):
              captions.append(line.strip())
      return captions


  def _clean_body_text(raw: str) -> str:
      """Strip trailing whitespace per line; collapse 3+ blank lines to 2."""
      lines = [line.rstrip() for line in raw.splitlines()]
      result: list[str] = []
      blank_run = 0
      for line in lines:
          if line == "":
              blank_run += 1
              if blank_run <= 2:
                  result.append(line)
          else:
              blank_run = 0
              result.append(line)
      return "\n".join(result)
  ```

- [ ] **Step 4: Run tests to verify they pass**

  ```bash
  source .venv/bin/activate && pytest tests/test_campbell_pdf_parser.py -v
  ```

  Expected: all tests `PASSED`.

- [ ] **Step 5: Commit**

  ```bash
  git add tests/test_campbell_pdf_parser.py src/biobloom/campbell_pdf_parser.py
  git commit -m "feat: add pure parser helpers with tests (book_page, headings, captions, clean)"
  ```

---

## Task 4: extract_chapter Integration

**Files:**
- Modify: `src/biobloom/campbell_pdf_parser.py`

- [ ] **Step 1: Append extract_chapter and _derive_chapter_title to campbell_pdf_parser.py**

  Append to `src/biobloom/campbell_pdf_parser.py`:

  ```python
  def extract_chapter(
      pdf_path: Union[str, Path],
      chapter: str,
      image_min_size: int = 5000,
      output_images_dir: Union[str, Path, None] = None,
  ) -> ChapterData:
      """Extract per-page data from a Campbell Biology PDF chapter.

      image_min_size: minimum width*height pixel count to keep an image.
      output_images_dir: if given, images are saved here as PNGs.
      """
      import fitz  # PyMuPDF — imported here to keep dataclasses importable without fitz

      pdf_path = Path(pdf_path)
      images_dir: Path | None = None
      if output_images_dir is not None:
          images_dir = Path(output_images_dir)
          images_dir.mkdir(parents=True, exist_ok=True)

      doc = fitz.open(str(pdf_path))
      pages: list[PageData] = []

      for idx in range(doc.page_count):
          page = doc[idx]
          raw_text = page.get_text()
          text_dict = page.get_text("dict")

          book_page = _extract_book_page(raw_text, fallback=idx + 1)
          headings = _extract_headings(text_dict)
          body_text = _clean_body_text(raw_text)
          captions = _find_figure_captions(body_text)

          images: list[ImageRef] = []
          if images_dir is not None:
              fig_num = 0
              for xref_tuple in page.get_images(full=True):
                  xref = xref_tuple[0]
                  img_width = xref_tuple[2]
                  img_height = xref_tuple[3]
                  if img_width * img_height < image_min_size:
                      continue
                  try:
                      pix = fitz.Pixmap(doc, xref)
                      if pix.n - pix.alpha > 3:  # CMYK → RGB conversion
                          pix = fitz.Pixmap(fitz.csRGB, pix)
                      filename = f"page-{book_page:03d}-fig-{fig_num:03d}.png"
                      pix.save(str(images_dir / filename))
                      caption = captions[fig_num] if fig_num < len(captions) else ""
                      images.append(ImageRef(
                          filename=filename,
                          width=pix.width,
                          height=pix.height,
                          caption=caption,
                      ))
                      fig_num += 1
                  except Exception:
                      continue  # skip masks and inline images that can't be rendered

          source_id = f"campbell12e-{chapter}-page-{book_page:03d}"
          pages.append(PageData(
              source_id=source_id,
              pdf_path=str(pdf_path),
              pdf_page_index=idx,
              book_page=book_page,
              chapter=chapter,
              headings=headings,
              body_text=body_text,
              images=images,
          ))

      return ChapterData(
          chapter=chapter,
          title=_derive_chapter_title(pages),
          pdf_path=str(pdf_path),
          pages=pages,
      )


  def _derive_chapter_title(pages: list[PageData]) -> str:
      """Extract chapter title from first page headings."""
      if pages and pages[0].headings:
          return pages[0].headings[0]
      return ""
  ```

- [ ] **Step 2: Run smoke test against real PDF**

  ```bash
  source .venv/bin/activate && python -c "
  from biobloom.campbell_pdf_parser import extract_chapter
  ch = extract_chapter('raw/Campbell_Biology_12e_Cell_Chapter06.pdf', 'ch06')
  print('Chapter:', ch.chapter, '|', ch.title)
  print('Pages:', len(ch.pages))
  print('First page source_id:', ch.pages[0].source_id)
  print('First page book_page:', ch.pages[0].book_page)
  print('First page headings:', ch.pages[0].headings[:2])
  "
  ```

  Expected output (approximate):
  ```
  Chapter: ch06 | A Tour of the Cell
  Pages: 33
  First page source_id: campbell12e-ch06-page-093
  First page book_page: 93
  First page headings: ['A Tour of the Cell', ...]
  ```

- [ ] **Step 3: Run existing tests to ensure no regression**

  ```bash
  source .venv/bin/activate && pytest tests/ -v
  ```

  Expected: all tests pass.

- [ ] **Step 4: Commit**

  ```bash
  git add src/biobloom/campbell_pdf_parser.py
  git commit -m "feat: implement extract_chapter with image extraction and book page detection"
  ```

---

## Task 5: render_page_md + Tests (TDD)

**Files:**
- Create: `tests/test_campbell_wiki_builder.py`
- Modify: `src/biobloom/campbell_wiki_builder.py`

- [ ] **Step 1: Write failing tests for render_page_md**

  Create `tests/test_campbell_wiki_builder.py`:

  ```python
  """Unit tests for campbell_wiki_builder rendering functions."""

  from __future__ import annotations

  import pytest
  import yaml

  from biobloom.campbell_pdf_parser import ChapterData, ImageRef, PageData


  def _make_page(
      book_page: int = 93,
      headings: list[str] | None = None,
      images: list[ImageRef] | None = None,
      body_text: str = "Cell biology intro text.\n\nSecond paragraph.",
  ) -> PageData:
      return PageData(
          source_id=f"campbell12e-ch06-page-{book_page:03d}",
          pdf_path="raw/Campbell_Biology_12e_Cell_Chapter06.pdf",
          pdf_page_index=book_page - 93,
          book_page=book_page,
          chapter="ch06",
          headings=headings if headings is not None else ["A Tour of the Cell"],
          body_text=body_text,
          images=images if images is not None else [],
      )


  def _make_chapter(pages: list[PageData] | None = None) -> ChapterData:
      return ChapterData(
          chapter="ch06",
          title="A Tour of the Cell",
          pdf_path="raw/Campbell_Biology_12e_Cell_Chapter06.pdf",
          pages=pages if pages is not None else [_make_page(93), _make_page(94)],
      )


  def _make_image(filename: str = "page-093-fig-000.png", caption: str = "") -> ImageRef:
      return ImageRef(filename=filename, width=100, height=100, caption=caption)


  class TestRenderPageMd:
      def test_starts_with_yaml_frontmatter(self):
          from biobloom.campbell_wiki_builder import render_page_md
          md = render_page_md(_make_page())
          assert md.startswith("---\n")

      def test_frontmatter_contains_source_id(self):
          from biobloom.campbell_wiki_builder import render_page_md
          md = render_page_md(_make_page())
          parts = md.split("---\n", 2)
          meta = yaml.safe_load(parts[1])
          assert meta["source_id"] == "campbell12e-ch06-page-093"

      def test_frontmatter_contains_book_page(self):
          from biobloom.campbell_wiki_builder import render_page_md
          md = render_page_md(_make_page(94))
          meta = yaml.safe_load(md.split("---\n", 2)[1])
          assert meta["book_page"] == 94

      def test_frontmatter_contains_chapter(self):
          from biobloom.campbell_wiki_builder import render_page_md
          md = render_page_md(_make_page())
          meta = yaml.safe_load(md.split("---\n", 2)[1])
          assert meta["chapter"] == "ch06"

      def test_frontmatter_images_list(self):
          from biobloom.campbell_wiki_builder import render_page_md
          img = _make_image("page-093-fig-000.png")
          md = render_page_md(_make_page(images=[img]))
          meta = yaml.safe_load(md.split("---\n", 2)[1])
          assert meta["images"] == ["page-093-fig-000.png"]

      def test_page_heading(self):
          from biobloom.campbell_wiki_builder import render_page_md
          md = render_page_md(_make_page(93))
          assert "# Page 93" in md

      def test_body_text_present(self):
          from biobloom.campbell_wiki_builder import render_page_md
          md = render_page_md(_make_page())
          assert "Cell biology intro text." in md

      def test_image_link_uses_relative_images_path(self):
          from biobloom.campbell_wiki_builder import render_page_md
          img = _make_image("page-093-fig-000.png", caption="Fig 6.1")
          md = render_page_md(_make_page(images=[img]))
          assert "../images/page-093-fig-000.png" in md

      def test_no_figures_section_when_no_images(self):
          from biobloom.campbell_wiki_builder import render_page_md
          md = render_page_md(_make_page(images=[]))
          assert "## Figures" not in md
  ```

- [ ] **Step 2: Run to verify tests fail**

  ```bash
  source .venv/bin/activate && pytest tests/test_campbell_wiki_builder.py::TestRenderPageMd -v 2>&1 | head -20
  ```

  Expected: `ImportError` — `render_page_md` not yet defined.

- [ ] **Step 3: Implement render_page_md in campbell_wiki_builder.py**

  Replace content of `src/biobloom/campbell_wiki_builder.py` with:

  ```python
  """Build per-page Markdown or HTML wiki files from extracted ChapterData."""

  from __future__ import annotations

  import argparse
  import html as html_lib
  from pathlib import Path
  from typing import Optional

  import yaml

  from biobloom.campbell_pdf_parser import ChapterData, PageData, extract_chapter


  def render_page_md(page: PageData) -> str:
      """Render a single page as Markdown with YAML frontmatter."""
      frontmatter = {
          "source_id": page.source_id,
          "pdf_path": page.pdf_path,
          "pdf_page_index": page.pdf_page_index,
          "book_page": page.book_page,
          "chapter": page.chapter,
          "headings": list(page.headings),
          "images": [img.filename for img in page.images],
      }
      lines: list[str] = [
          "---",
          yaml.dump(frontmatter, default_flow_style=False, allow_unicode=True).rstrip(),
          "---",
          "",
          f"# Page {page.book_page}",
          "",
      ]
      if page.headings:
          lines += ["## Headings", ""]
          lines += [f"- {h}" for h in page.headings]
          lines.append("")
      lines += ["## Text", "", page.body_text.strip(), ""]
      if page.images:
          lines += ["## Figures", ""]
          for img in page.images:
              alt = img.caption or img.filename
              lines.append(f"![{alt}](../images/{img.filename})")
              lines.append("")
      return "\n".join(lines)
  ```

- [ ] **Step 4: Run tests to verify they pass**

  ```bash
  source .venv/bin/activate && pytest tests/test_campbell_wiki_builder.py::TestRenderPageMd -v
  ```

  Expected: all `TestRenderPageMd` tests `PASSED`.

- [ ] **Step 5: Commit**

  ```bash
  git add tests/test_campbell_wiki_builder.py src/biobloom/campbell_wiki_builder.py
  git commit -m "feat: implement render_page_md with YAML frontmatter and figure links"
  ```

---

## Task 6: render_page_html + Tests (TDD)

**Files:**
- Modify: `tests/test_campbell_wiki_builder.py`
- Modify: `src/biobloom/campbell_wiki_builder.py`

- [ ] **Step 1: Add TestRenderPageHtml to test file**

  Append to `tests/test_campbell_wiki_builder.py`:

  ```python
  class TestRenderPageHtml:
      def test_is_valid_html_document(self):
          from biobloom.campbell_wiki_builder import render_page_html
          html = render_page_html(_make_page())
          assert "<!DOCTYPE html>" in html
          assert "<html" in html
          assert "</html>" in html

      def test_has_source_metadata_aside(self):
          from biobloom.campbell_wiki_builder import render_page_html
          html = render_page_html(_make_page())
          assert "<aside>" in html
          assert "campbell12e-ch06-page-093" in html

      def test_metadata_contains_book_page(self):
          from biobloom.campbell_wiki_builder import render_page_html
          html = render_page_html(_make_page(94))
          assert "94" in html

      def test_body_text_in_paragraphs(self):
          from biobloom.campbell_wiki_builder import render_page_html
          html = render_page_html(_make_page())
          assert "<p>" in html
          assert "Cell biology intro text." in html

      def test_figure_img_tag(self):
          from biobloom.campbell_wiki_builder import render_page_html
          img = _make_image("page-093-fig-000.png", caption="A figure caption")
          html = render_page_html(_make_page(images=[img]))
          assert '<img src="../images/page-093-fig-000.png"' in html
          assert "<figcaption>A figure caption</figcaption>" in html

      def test_figure_uses_filename_as_figcaption_when_no_caption(self):
          from biobloom.campbell_wiki_builder import render_page_html
          img = _make_image("page-093-fig-000.png", caption="")
          html = render_page_html(_make_page(images=[img]))
          assert "<figcaption>page-093-fig-000.png</figcaption>" in html

      def test_has_inline_css_style_tag(self):
          from biobloom.campbell_wiki_builder import render_page_html
          html = render_page_html(_make_page())
          assert "<style>" in html

      def test_escapes_special_chars_in_headings(self):
          from biobloom.campbell_wiki_builder import render_page_html
          page = _make_page(headings=["Heat & Mass <Transfer>"])
          html = render_page_html(page)
          assert "Heat &amp; Mass &lt;Transfer&gt;" in html

      def test_no_figures_section_when_no_images(self):
          from biobloom.campbell_wiki_builder import render_page_html
          html = render_page_html(_make_page(images=[]))
          assert 'class="figures"' not in html
  ```

- [ ] **Step 2: Run to verify tests fail**

  ```bash
  source .venv/bin/activate && pytest tests/test_campbell_wiki_builder.py::TestRenderPageHtml -v 2>&1 | head -20
  ```

  Expected: `ImportError` — `render_page_html` not yet defined.

- [ ] **Step 3: Add _HTML_CSS constant and render_page_html to campbell_wiki_builder.py**

  Insert after the imports block and before `render_page_md` in `src/biobloom/campbell_wiki_builder.py`:

  ```python
  _HTML_CSS = """
  body { font-family: Georgia, serif; max-width: 900px; margin: 2em auto; padding: 0 1em; color: #222; }
  aside { background: #f5f5f5; border-left: 4px solid #888; padding: 1em; margin-bottom: 1.5em; font-family: monospace; font-size: 0.85em; }
  aside h2 { font-size: 1em; margin: 0 0 0.5em; color: #555; }
  aside table { border-collapse: collapse; }
  aside td { padding: 0.15em 0.5em 0.15em 0; vertical-align: top; }
  aside td:first-child { color: #777; white-space: nowrap; }
  h1 { font-size: 1.6em; border-bottom: 2px solid #ccc; padding-bottom: 0.3em; }
  h2 { font-size: 1.2em; color: #444; margin-top: 1.5em; }
  .body-text p { line-height: 1.6; }
  .figures { margin-top: 1.5em; }
  figure { margin: 1.5em 0; }
  figure img { max-width: 100%; border: 1px solid #ddd; }
  figcaption { font-size: 0.85em; color: #555; margin-top: 0.4em; font-style: italic; }
  """.strip()
  ```

  Then append `render_page_html` after `render_page_md`:

  ```python
  def render_page_html(page: PageData) -> str:
      """Render a single page as self-contained HTML with inline CSS."""
      e = html_lib.escape

      meta_rows = [
          ("source_id", page.source_id),
          ("pdf_path", page.pdf_path),
          ("pdf_page_index", str(page.pdf_page_index)),
          ("book_page", str(page.book_page)),
          ("chapter", page.chapter),
      ]
      meta_html = "\n".join(
          f"<tr><td>{e(k)}</td><td>{e(v)}</td></tr>" for k, v in meta_rows
      )

      headings_html = ""
      if page.headings:
          items = "\n".join(f"<h2>{e(h)}</h2>" for h in page.headings)
          headings_html = f'<section class="headings">\n{items}\n</section>\n'

      paragraphs = [p.strip() for p in page.body_text.split("\n\n") if p.strip()]
      body_paragraphs = "\n".join(f"<p>{e(p)}</p>" for p in paragraphs)

      figures_html = ""
      if page.images:
          figs = []
          for img in page.images:
              cap = e(img.caption) if img.caption else e(img.filename)
              figs.append(
                  f"<figure>"
                  f'<img src="../images/{e(img.filename)}" alt="{e(img.filename)}">'
                  f"<figcaption>{cap}</figcaption>"
                  f"</figure>"
              )
          figures_html = '<section class="figures">\n' + "\n".join(figs) + "\n</section>\n"

      return (
          f"<!DOCTYPE html>\n"
          f'<html lang="en">\n'
          f"<head>\n"
          f'<meta charset="utf-8">\n'
          f"<title>Page {page.book_page} — {e(page.chapter)}</title>\n"
          f"<style>{_HTML_CSS}</style>\n"
          f"</head>\n"
          f"<body>\n"
          f"<aside>\n"
          f"<h2>Source Metadata</h2>\n"
          f"<table>{meta_html}</table>\n"
          f"</aside>\n"
          f"{headings_html}"
          f'<section class="body-text">\n'
          f"{body_paragraphs}\n"
          f"</section>\n"
          f"{figures_html}"
          f"</body>\n"
          f"</html>"
      )
  ```

- [ ] **Step 4: Run tests to verify they pass**

  ```bash
  source .venv/bin/activate && pytest tests/test_campbell_wiki_builder.py::TestRenderPageHtml -v
  ```

  Expected: all `TestRenderPageHtml` tests `PASSED`.

- [ ] **Step 5: Run all tests to verify no regressions**

  ```bash
  source .venv/bin/activate && pytest tests/ -v
  ```

  Expected: all tests pass.

- [ ] **Step 6: Commit**

  ```bash
  git add tests/test_campbell_wiki_builder.py src/biobloom/campbell_wiki_builder.py
  git commit -m "feat: implement render_page_html with inline CSS and source metadata aside"
  ```

---

## Task 7: Index Rendering + Tests (TDD)

**Files:**
- Modify: `tests/test_campbell_wiki_builder.py`
- Modify: `src/biobloom/campbell_wiki_builder.py`

- [ ] **Step 1: Add TestRenderChapterIndex and TestRenderBookIndex to test file**

  Append to `tests/test_campbell_wiki_builder.py`:

  ```python
  class TestRenderChapterIndex:
      def test_md_has_chapter_title(self):
          from biobloom.campbell_wiki_builder import render_chapter_index_md
          md = render_chapter_index_md(_make_chapter())
          assert "A Tour of the Cell" in md

      def test_md_has_table_header_row(self):
          from biobloom.campbell_wiki_builder import render_chapter_index_md
          md = render_chapter_index_md(_make_chapter())
          assert "| Book Page |" in md

      def test_md_has_separator_row(self):
          from biobloom.campbell_wiki_builder import render_chapter_index_md
          md = render_chapter_index_md(_make_chapter())
          assert "| --------- |" in md

      def test_md_has_page_links(self):
          from biobloom.campbell_wiki_builder import render_chapter_index_md
          md = render_chapter_index_md(_make_chapter())
          assert "page-093" in md
          assert "page-094" in md

      def test_md_links_use_md_extension(self):
          from biobloom.campbell_wiki_builder import render_chapter_index_md
          md = render_chapter_index_md(_make_chapter())
          assert ".md)" in md

      def test_html_has_table_element(self):
          from biobloom.campbell_wiki_builder import render_chapter_index_html
          html = render_chapter_index_html(_make_chapter())
          assert "<table>" in html

      def test_html_has_page_links(self):
          from biobloom.campbell_wiki_builder import render_chapter_index_html
          html = render_chapter_index_html(_make_chapter())
          assert "page-093" in html

      def test_html_links_use_html_extension(self):
          from biobloom.campbell_wiki_builder import render_chapter_index_html
          html = render_chapter_index_html(_make_chapter())
          assert ".html" in html

      def test_html_has_image_count(self):
          from biobloom.campbell_wiki_builder import render_chapter_index_html
          img = _make_image()
          chapter = _make_chapter(pages=[_make_page(93, images=[img])])
          html = render_chapter_index_html(chapter)
          assert ">1<" in html  # image count cell


  class TestRenderBookIndex:
      def test_md_has_book_title(self):
          from biobloom.campbell_wiki_builder import render_book_index_md
          md = render_book_index_md([_make_chapter()])
          assert "Campbell Biology" in md

      def test_md_has_chapter_id(self):
          from biobloom.campbell_wiki_builder import render_book_index_md
          md = render_book_index_md([_make_chapter()])
          assert "ch06" in md

      def test_md_chapter_link_uses_md_extension(self):
          from biobloom.campbell_wiki_builder import render_book_index_md
          md = render_book_index_md([_make_chapter()])
          assert "ch06/index.md" in md

      def test_md_has_page_range(self):
          from biobloom.campbell_wiki_builder import render_book_index_md
          md = render_book_index_md([_make_chapter()])
          assert "93" in md
          assert "94" in md

      def test_html_chapter_link_uses_html_extension(self):
          from biobloom.campbell_wiki_builder import render_book_index_html
          html = render_book_index_html([_make_chapter()])
          assert "ch06/index.html" in html

      def test_html_has_chapter_title(self):
          from biobloom.campbell_wiki_builder import render_book_index_html
          html = render_book_index_html([_make_chapter()])
          assert "A Tour of the Cell" in html
  ```

- [ ] **Step 2: Run to verify tests fail**

  ```bash
  source .venv/bin/activate && pytest tests/test_campbell_wiki_builder.py::TestRenderChapterIndex tests/test_campbell_wiki_builder.py::TestRenderBookIndex -v 2>&1 | head -20
  ```

  Expected: `ImportError` for missing functions.

- [ ] **Step 3: Append all four index renderers to campbell_wiki_builder.py**

  Append after `render_page_html`:

  ```python
  def render_chapter_index_md(chapter: ChapterData) -> str:
      """Render chapter index as a Markdown table with links to per-page .md files."""
      lines = [
          f"# Chapter {chapter.chapter} — {chapter.title}",
          "",
          f"PDF: `{chapter.pdf_path}`",
          "",
          "| Book Page | Headings | Images | Link |",
          "| --------- | -------- | ------ | ---- |",
      ]
      for page in chapter.pages:
          headings_str = "; ".join(page.headings[:2]) or "—"
          link = f"[page-{page.book_page:03d}](pages/page-{page.book_page:03d}.md)"
          lines.append(f"| {page.book_page} | {headings_str} | {len(page.images)} | {link} |")
      lines.append("")
      return "\n".join(lines)


  def render_chapter_index_html(chapter: ChapterData) -> str:
      """Render chapter index as self-contained HTML table."""
      e = html_lib.escape
      rows = []
      for page in chapter.pages:
          headings_str = e("; ".join(page.headings[:2]) or "—")
          link = f'<a href="pages/page-{page.book_page:03d}.html">page-{page.book_page:03d}</a>'
          rows.append(
              f"<tr>"
              f"<td>{page.book_page}</td>"
              f"<td>{headings_str}</td>"
              f"<td>{len(page.images)}</td>"
              f"<td>{link}</td>"
              f"</tr>"
          )
      rows_html = "\n".join(rows)
      return (
          f"<!DOCTYPE html>\n"
          f'<html lang="en">\n'
          f"<head>\n"
          f'<meta charset="utf-8">\n'
          f"<title>{e(chapter.chapter)} — {e(chapter.title)}</title>\n"
          f"<style>{_HTML_CSS}</style>\n"
          f"</head>\n"
          f"<body>\n"
          f"<h1>{e(chapter.chapter)} — {e(chapter.title)}</h1>\n"
          f"<p>PDF: <code>{e(chapter.pdf_path)}</code></p>\n"
          f"<table>\n"
          f"<thead><tr><th>Book Page</th><th>Headings</th><th>Images</th><th>Link</th></tr></thead>\n"
          f"<tbody>{rows_html}</tbody>\n"
          f"</table>\n"
          f"</body>\n"
          f"</html>"
      )


  def render_book_index_md(chapters: list[ChapterData]) -> str:
      """Render book-level index as Markdown."""
      lines = [
          "# Campbell Biology 12e — Concept Wiki Index",
          "",
          "| Chapter | Title | Pages | Link |",
          "| ------- | ----- | ----- | ---- |",
      ]
      for ch in chapters:
          pages = ch.pages
          page_range = f"{pages[0].book_page}–{pages[-1].book_page}" if pages else "—"
          link = f"[{ch.chapter}]({ch.chapter}/index.md)"
          lines.append(f"| {ch.chapter} | {ch.title} | {page_range} | {link} |")
      lines.append("")
      return "\n".join(lines)


  def render_book_index_html(chapters: list[ChapterData]) -> str:
      """Render book-level index as self-contained HTML."""
      e = html_lib.escape
      rows = []
      for ch in chapters:
          pages = ch.pages
          page_range = f"{pages[0].book_page}–{pages[-1].book_page}" if pages else "—"
          link = f'<a href="{e(ch.chapter)}/index.html">{e(ch.chapter)}</a>'
          rows.append(
              f"<tr>"
              f"<td>{link}</td>"
              f"<td>{e(ch.title)}</td>"
              f"<td>{e(page_range)}</td>"
              f"</tr>"
          )
      rows_html = "\n".join(rows)
      return (
          f"<!DOCTYPE html>\n"
          f'<html lang="en">\n'
          f"<head>\n"
          f'<meta charset="utf-8">\n'
          f"<title>Campbell Biology 12e — Concept Wiki</title>\n"
          f"<style>{_HTML_CSS}</style>\n"
          f"</head>\n"
          f"<body>\n"
          f"<h1>Campbell Biology 12e — Concept Wiki Index</h1>\n"
          f"<table>\n"
          f"<thead><tr><th>Chapter</th><th>Title</th><th>Pages</th></tr></thead>\n"
          f"<tbody>{rows_html}</tbody>\n"
          f"</table>\n"
          f"</body>\n"
          f"</html>"
      )
  ```

- [ ] **Step 4: Run new tests to verify they pass**

  ```bash
  source .venv/bin/activate && pytest tests/test_campbell_wiki_builder.py::TestRenderChapterIndex tests/test_campbell_wiki_builder.py::TestRenderBookIndex -v
  ```

  Expected: all tests `PASSED`.

- [ ] **Step 5: Run full test suite**

  ```bash
  source .venv/bin/activate && pytest tests/ -v
  ```

  Expected: all tests pass.

- [ ] **Step 6: Commit**

  ```bash
  git add tests/test_campbell_wiki_builder.py src/biobloom.campbell_wiki_builder.py
  git commit -m "feat: implement chapter and book index renderers for md and html"
  ```

---

## Task 8: build_wiki + CLI + End-to-End Test

**Files:**
- Modify: `src/biobloom/campbell_wiki_builder.py`

- [ ] **Step 1: Append build_wiki and main to campbell_wiki_builder.py**

  Append after `render_book_index_html`:

  ```python
  def build_wiki(
      chapter_data: ChapterData,
      output_dir: Path,
      fmt: str,
  ) -> dict[str, int]:
      """Write all wiki files for one chapter. Returns page count written."""
      chapter_dir = output_dir / chapter_data.chapter
      pages_dir = chapter_dir / "pages"
      pages_dir.mkdir(parents=True, exist_ok=True)

      pages_written = 0
      for page in chapter_data.pages:
          filename = f"page-{page.book_page:03d}.{fmt}"
          content = render_page_md(page) if fmt == "md" else render_page_html(page)
          (pages_dir / filename).write_text(content, encoding="utf-8")
          pages_written += 1

      index_content = (
          render_chapter_index_md(chapter_data)
          if fmt == "md"
          else render_chapter_index_html(chapter_data)
      )
      (chapter_dir / f"index.{fmt}").write_text(index_content, encoding="utf-8")

      book_content = (
          render_book_index_md([chapter_data])
          if fmt == "md"
          else render_book_index_html([chapter_data])
      )
      (output_dir / f"index.{fmt}").write_text(book_content, encoding="utf-8")

      return {"pages_written": pages_written}


  def main(argv: Optional[list[str]] = None) -> int:
      parser = argparse.ArgumentParser(
          description="Extract a Campbell Biology PDF chapter into per-page wiki files."
      )
      parser.add_argument("--pdf-path", required=True, help="Path to chapter PDF")
      parser.add_argument("--chapter", required=True, help="Chapter label, e.g. ch06")
      parser.add_argument(
          "--format", dest="fmt", required=True, choices=["md", "html"],
          help="Output format: md or html"
      )
      parser.add_argument(
          "--output-dir", default=None,
          help="Output root dir (default: output/campbell-12e-md or output/campbell-12e-html)"
      )
      parser.add_argument(
          "--image-min-bytes", type=int, default=5000, dest="image_min_bytes",
          help="Min width*height pixel count for images to keep (default: 5000)"
      )
      args = parser.parse_args(argv)

      output_dir = (
          Path(args.output_dir)
          if args.output_dir
          else Path(f"output/campbell-12e-{args.fmt}")
      )
      images_dir = output_dir / args.chapter / "images"

      print(f"Extracting: {args.pdf_path}")
      print(f"Chapter: {args.chapter} | Format: {args.fmt} | Output: {output_dir}")

      chapter_data = extract_chapter(
          pdf_path=args.pdf_path,
          chapter=args.chapter,
          image_min_size=args.image_min_bytes,
          output_images_dir=images_dir,
      )

      result = build_wiki(chapter_data, output_dir, args.fmt)
      image_count = sum(len(p.images) for p in chapter_data.pages)

      print(f"Pages processed: {len(chapter_data.pages)}")
      print(f"Images saved:    {image_count}")
      print(f"Wiki files written: {result['pages_written']}")
      print(f"Chapter index: {output_dir / args.chapter / f'index.{args.fmt}'}")
      print(f"Book index:    {output_dir / f'index.{args.fmt}'}")
      return 0


  if __name__ == "__main__":
      raise SystemExit(main())
  ```

- [ ] **Step 2: Reinstall to ensure entry point is registered**

  ```bash
  source .venv/bin/activate && pip install -e . -q
  ```

- [ ] **Step 3: Run end-to-end test with HTML format**

  ```bash
  source .venv/bin/activate && campbell-extract-chapter \
    --pdf-path raw/Campbell_Biology_12e_Cell_Chapter06.pdf \
    --chapter ch06 \
    --format html
  ```

  Expected output (approximate):
  ```
  Extracting: raw/Campbell_Biology_12e_Cell_Chapter06.pdf
  Chapter: ch06 | Format: html | Output: output/campbell-12e-html
  Pages processed: 33
  Images saved:    <N>
  Wiki files written: 33
  Chapter index: output/campbell-12e-html/ch06/index.html
  Book index:    output/campbell-12e-html/index.html
  ```

- [ ] **Step 4: Verify output files exist**

  ```bash
  ls output/campbell-12e-html/ch06/pages/ | head -10
  ls output/campbell-12e-html/ch06/images/ | head -10
  ls output/campbell-12e-html/ch06/index.html output/campbell-12e-html/index.html
  ```

  Expected: `page-093.html` through `page-125.html` in `pages/`, PNG files in `images/`, both index files present.

- [ ] **Step 5: Open and inspect a sample page in browser**

  ```bash
  open output/campbell-12e-html/ch06/index.html
  ```

  Verify: chapter index table loads, links to per-page files work, source metadata aside is visible, figures render.

- [ ] **Step 6: Run end-to-end test with Markdown format**

  ```bash
  source .venv/bin/activate && campbell-extract-chapter \
    --pdf-path raw/Campbell_Biology_12e_Cell_Chapter06.pdf \
    --chapter ch06 \
    --format md
  ```

  Expected: `output/campbell-12e-md/ch06/pages/page-093.md` through `page-125.md` created.

- [ ] **Step 7: Spot-check a Markdown page**

  ```bash
  source .venv/bin/activate && python -c "
  from pathlib import Path
  import yaml
  text = Path('output/campbell-12e-md/ch06/pages/page-093.md').read_text()
  parts = text.split('---\n', 2)
  meta = yaml.safe_load(parts[1])
  print('source_id:', meta['source_id'])
  print('book_page:', meta['book_page'])
  print('headings:', meta['headings'][:2])
  print('images:', meta['images'][:2])
  "
  ```

  Expected:
  ```
  source_id: campbell12e-ch06-page-093
  book_page: 93
  headings: ['A Tour of the Cell', ...]
  images: [...]
  ```

- [ ] **Step 8: Run full test suite one final time**

  ```bash
  source .venv/bin/activate && pytest tests/ -v
  ```

  Expected: all tests pass.

- [ ] **Step 9: Commit**

  ```bash
  git add src/biobloom/campbell_wiki_builder.py
  git commit -m "feat: implement build_wiki and CLI entry point for campbell chapter extraction"
  ```

---

## Self-Review Checklist

**Spec coverage:**

| Spec Section | Covered By |
|---|---|
| Per-page output (pages/) | Task 8 step 3 |
| Chapter index (index.md/html) | Task 7 + Task 8 |
| Book index (output root index) | Task 7 + Task 8 |
| Images extracted to images/ | Task 4 step 1 |
| Image size filter | Task 4 step 1 |
| YAML frontmatter with source_id | Task 5 |
| HTML self-contained with inline CSS | Task 6 |
| --format md vs html flag | Task 8 step 1 |
| Format-specific output dir default | Task 8 step 1 |
| --chapter label free-form | Task 4 step 1 |
| CLI entry point campbell-extract-chapter | Task 1 step 2 |
| output/ gitignored | Task 1 step 1 |
| Tests without live PDF | Tasks 3, 5, 6, 7 |
| CMYK image handling | Task 4 step 1 |

**No gaps found.**
