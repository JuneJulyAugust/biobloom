# Campbell DeepSeek-OCR Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the full Campbell Biology 12e PDF (1493 pages) to per-page Markdown + cropped figures with the local DeepSeek-OCR-2 model, organized by chapter, resumable across a multi-hour run, and able to continue autonomously across Claude's 5-hour usage limit.

**Architecture:** Pure testable core (`campbell_chapter_map`, `campbell_ocr_parse`) + thin model/IO shell (`campbell_ocr_pipeline`). Each page's raw model output is persisted so parsing fixes re-apply via `--reparse` without re-OCR. The OCR run is a **detached background process** on the M4 (independent of Claude's token budget); Claude acts as a supervisor that polls progress and restarts the process if it dies, timing wake-ups past the usage-limit reset.

**Tech Stack:** Python 3.9+, PyMuPDF (fitz), mlx-vlm (Apple-Silicon, optional `[ocr]` extra), Pillow, PyYAML, pytest.

**Spec:** `docs/superpowers/specs/2026-05-25-campbell-ocr-pipeline-design.md`

**Source to port from:** `/Users/fang/projects/Mac-M5-Deepseek-OCR-2/mlx/pdf_ocr.py` (authoritative grounding-parser implementations).

---

## File Structure

```
src/biobloom/
  campbell_chapter_map.py     # NEW pure: PDF outline -> ChapterRange list, page resolution
  campbell_ocr_parse.py       # NEW pure: raw grounding text (+img dims) -> markdown + figure boxes + meta
  campbell_ocr_pipeline.py    # NEW shell: render, OCR, persist raw, crop, resume/reparse/status, scaffold, CLI
tests/
  test_campbell_chapter_map.py    # NEW
  test_campbell_ocr_parse.py      # NEW
  test_campbell_ocr_pipeline.py   # NEW
docs/
  campbell-ocr-run-runbook.md          # NEW: detached launch + autonomous supervisor + kickstart prompt
  campbell-concept-wiki-build-plan.md  # NEW: consolidated Stage-2 wiki build plan

REMOVED:
  src/biobloom/campbell_pdf_parser.py
  src/biobloom/campbell_wiki_builder.py
  tests/test_campbell_pdf_parser.py
  tests/test_campbell_wiki_builder.py
  output/campbell-12e-md/  output/campbell-12e-html/
  pyproject entry: campbell-extract-chapter

MOVED:
  raw/Campbell_Biology_12e.pdf                  -> raw/campbell-12e/source/
  raw/Campbell_Biology_12e_Cell.pdf             -> raw/campbell-12e/source/
  raw/Campbell_Biology_12e_Cell_Chapter06.pdf   -> raw/campbell-12e/source/
  raw/Campbell_Biology_12e_Table_of_Contents.txt-> raw/campbell-12e/source/
```

---

## Phase A — Reorg + remove embedded-text path

### Task A1: Move Campbell sources, remove embedded-text code & artifacts

**Files:**
- Move 4 files into `raw/campbell-12e/source/`
- Delete: `src/biobloom/campbell_pdf_parser.py`, `src/biobloom/campbell_wiki_builder.py`, `tests/test_campbell_pdf_parser.py`, `tests/test_campbell_wiki_builder.py`
- Delete dirs: `output/campbell-12e-md/`, `output/campbell-12e-html/`
- Modify: `pyproject.toml` (remove `campbell-extract-chapter` entry point)

- [ ] **Step 1: Move source PDFs + TOC**

```bash
mkdir -p raw/campbell-12e/source
git mv raw/Campbell_Biology_12e.pdf raw/campbell-12e/source/
git mv raw/Campbell_Biology_12e_Cell.pdf raw/campbell-12e/source/
git mv raw/Campbell_Biology_12e_Cell_Chapter06.pdf raw/campbell-12e/source/
git mv raw/Campbell_Biology_12e_Table_of_Contents.txt raw/campbell-12e/source/
```

- [ ] **Step 2: Remove embedded-text modules, tests, artifacts**

```bash
git rm src/biobloom/campbell_pdf_parser.py src/biobloom/campbell_wiki_builder.py
git rm tests/test_campbell_pdf_parser.py tests/test_campbell_wiki_builder.py
git rm -r output/campbell-12e-md output/campbell-12e-html
```

- [ ] **Step 3: Remove the entry point**

In `pyproject.toml`, delete this line under `[project.scripts]`:

```
campbell-extract-chapter = "biobloom.campbell_wiki_builder:main"
```

- [ ] **Step 4: Verify nothing else imports the removed modules**

Run: `grep -rn "campbell_pdf_parser\|campbell_wiki_builder\|campbell-extract-chapter" src tests pyproject.toml`
Expected: no matches (egg-info is generated, ignore it).

- [ ] **Step 5: Verify the rest of the suite still passes**

Run: `source .venv/bin/activate && pip install -e . && pytest -q`
Expected: PASS (USABO tests unaffected; campbell tests now gone).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "refactor: remove PyMuPDF embedded-text campbell path; relocate Campbell sources under raw/campbell-12e/source"
```

---

## Phase B — Chapter map (pure)

### Task B1: `build_chapter_map` from a PDF outline

**Files:**
- Create: `src/biobloom/campbell_chapter_map.py`
- Test: `tests/test_campbell_chapter_map.py`

- [ ] **Step 1: Write the failing test**

```python
# tests/test_campbell_chapter_map.py
from biobloom.campbell_chapter_map import build_chapter_map, ChapterRange


def _toc():
    # (level, title, 1-based pdf page) — mimics fitz doc.get_toc()
    return [
        (1, "Detailed Contents", 35),
        (1, "1 Evolution, the Themes of Biology, and Scientific Inquiry", 51),
        (2, "Concept 1.1 ...", 52),
        (1, "Unit 1 The Chemistry of Life", 76),
        (2, "2 The Chemical Context of Life", 77),
        (3, "3 Water and Life", 93),
        (1, "6 A Tour of the Cell", 142),
        (1, "Appendix A", 1480),
    ]


def test_chapter_starts_detected_in_order():
    chapters = build_chapter_map(_toc(), total_pages=1493)
    nums = [c.number for c in chapters]
    assert nums == [1, 2, 3, 6]


def test_chapter_one_starts_at_pdf_page_51():
    ch1 = build_chapter_map(_toc(), total_pages=1493)[0]
    assert ch1.number == 1
    assert ch1.pdf_start == 51
    assert ch1.pdf_end == 76  # page before chapter 2


def test_ranges_are_contiguous():
    chapters = build_chapter_map(_toc(), total_pages=1493)
    by_num = {c.number: c for c in chapters}
    assert by_num[2].pdf_start == 77 and by_num[2].pdf_end == 92
    assert by_num[3].pdf_start == 93 and by_num[3].pdf_end == 141


def test_last_chapter_ends_before_appendix():
    ch6 = build_chapter_map(_toc(), total_pages=1493)[-1]
    assert ch6.number == 6
    assert ch6.pdf_end == 1479  # Appendix A at 1480 minus 1


def test_slug_format():
    ch1 = build_chapter_map(_toc(), total_pages=1493)[0]
    assert ch1.slug.startswith("ch01_evolution")
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/test_campbell_chapter_map.py -q`
Expected: FAIL with `ModuleNotFoundError: biobloom.campbell_chapter_map`.

- [ ] **Step 3: Write the implementation**

```python
# src/biobloom/campbell_chapter_map.py
"""Derive Campbell chapter -> PDF page ranges from the PDF outline (bookmarks)."""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path
from typing import Union

# Chapter start: integer with optional .subparts (ch29 is bookmarked only as
# "29.1 ...") then the title. "Concept 6.1 ..." starts with a word, so no match.
_CHAPTER_TITLE_RE = re.compile(r"^\s*(\d+)(?:\.\d+)*\s+(\S.*)$")
# A top-level outline entry that begins a non-chapter back-matter section.
_BACKMATTER_RE = re.compile(r"^\s*(Appendix|Glossary|Index|Credits|Answers)\b", re.IGNORECASE)


@dataclass(frozen=True)
class ChapterRange:
    number: int
    title: str
    slug: str
    pdf_start: int   # 1-based PDF page where the chapter begins
    pdf_end: int     # inclusive last page before the next chapter / back matter


def chapter_slug(number: int, title: str) -> str:
    rest = re.sub(r"[^a-z0-9]+", "_", title.lower()).strip("_")
    return f"ch{number:02d}" + (f"_{rest}"[:57] if rest else "")


def build_chapter_map(
    toc: list[tuple[int, str, int]], total_pages: int
) -> list[ChapterRange]:
    """toc entries are (level, title, 1-based page). Chapter starts are titles
    beginning with an integer (e.g. '6 A Tour of the Cell'), at any outline level.
    pdf_end of a chapter is the page before the next chapter start; the final
    chapter ends before the first back-matter top-level entry, else at total_pages.
    """
    # Dedupe by chapter number, keeping the lowest-page occurrence (chapter start),
    # so "29.1"/"29.2"/... collapse to a single ch29 start.
    start_by_num: dict[int, tuple[str, int]] = {}
    backmatter_pages: list[int] = []
    for _level, title, page in toc:
        m = _CHAPTER_TITLE_RE.match(title)
        if m:
            num = int(m.group(1))
            if num not in start_by_num or page < start_by_num[num][1]:
                start_by_num[num] = (m.group(2).strip(), page)
        elif _BACKMATTER_RE.match(title):
            backmatter_pages.append(page)

    starts = sorted(
        ((num, title, page) for num, (title, page) in start_by_num.items()),
        key=lambda t: t[2],
    )
    chapters: list[ChapterRange] = []
    for i, (number, title, start) in enumerate(starts):
        if i + 1 < len(starts):
            end = starts[i + 1][2] - 1
        else:
            later = [p for p in backmatter_pages if p > start]
            end = (min(later) - 1) if later else total_pages
        chapters.append(
            ChapterRange(
                number=number,
                title=title,
                slug=chapter_slug(number, title),
                pdf_start=start,
                pdf_end=end,
            )
        )
    return chapters
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest tests/test_campbell_chapter_map.py -q`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add src/biobloom/campbell_chapter_map.py tests/test_campbell_chapter_map.py
git commit -m "feat: derive Campbell chapter->page map from PDF outline"
```

### Task B2: `load_chapter_map` + `resolve_pages` (+ real-PDF integration check)

**Files:**
- Modify: `src/biobloom/campbell_chapter_map.py`
- Test: `tests/test_campbell_chapter_map.py`

- [ ] **Step 1: Write the failing tests**

```python
# append to tests/test_campbell_chapter_map.py
import pytest
from pathlib import Path
from biobloom.campbell_chapter_map import resolve_pages, load_chapter_map


def test_resolve_pages_for_chapters():
    chapters = build_chapter_map(_toc(), total_pages=1493)
    pages = resolve_pages(chapters, [1, 2])
    assert pages[0] == 51
    assert pages[-1] == 92
    assert pages == list(range(51, 93))


def test_resolve_pages_unknown_chapter_raises():
    chapters = build_chapter_map(_toc(), total_pages=1493)
    with pytest.raises(ValueError):
        resolve_pages(chapters, [999])


_REAL_PDF = Path("raw/campbell-12e/source/Campbell_Biology_12e.pdf")


@pytest.mark.skipif(not _REAL_PDF.exists(), reason="full Campbell PDF not present")
def test_real_outline_has_56_chapters_ch1_at_51():
    chapters = load_chapter_map(_REAL_PDF)
    assert len(chapters) == 56
    assert chapters[0].number == 1 and chapters[0].pdf_start == 51
    assert any(c.number == 6 and c.pdf_start == 142 for c in chapters)
```

- [ ] **Step 2: Run to verify failure**

Run: `pytest tests/test_campbell_chapter_map.py -q`
Expected: FAIL with `ImportError: cannot import name 'resolve_pages'`.

- [ ] **Step 3: Implement**

```python
# append to src/biobloom/campbell_chapter_map.py
def resolve_pages(
    chapters: list[ChapterRange], chapter_numbers: list[int]
) -> list[int]:
    by_num = {c.number: c for c in chapters}
    pages: list[int] = []
    for n in chapter_numbers:
        if n not in by_num:
            raise ValueError(f"chapter {n} not found in chapter map")
        c = by_num[n]
        pages.extend(range(c.pdf_start, c.pdf_end + 1))
    return pages


def load_chapter_map(pdf_path: Union[str, Path]) -> list[ChapterRange]:
    import fitz  # imported lazily so the dataclass/pure logic imports without fitz

    with fitz.open(str(pdf_path)) as doc:
        toc = doc.get_toc()  # list of [level, title, page]
        total = doc.page_count
    return build_chapter_map([(lvl, title, page) for lvl, title, page in toc], total)
```

- [ ] **Step 4: Run to verify pass**

Run: `pytest tests/test_campbell_chapter_map.py -q`
Expected: PASS (real-PDF test runs since sources were moved in Task A1).

- [ ] **Step 5: Commit**

```bash
git add src/biobloom/campbell_chapter_map.py tests/test_campbell_chapter_map.py
git commit -m "feat: resolve chapter numbers to PDF pages; load map from real outline"
```

---

## Phase C — Parse core (pure, ported from pdf_ocr.py)

> All functions in this phase are ported **verbatim** from
> `/Users/fang/projects/Mac-M5-Deepseek-OCR-2/mlx/pdf_ocr.py` unless a change is
> noted. The only behavioral change vs. the source is the **figure path / page
> zero-padding**: pages use 4-digit zero-padding (`page_0051`) because the book has
> 1493 pages, and per-page Markdown lives in a chapter subdir so the figure link
> prefix is `../../figures/`.

### Task C1: `parse_elements` + `_clean_inline`

**Files:**
- Create: `src/biobloom/campbell_ocr_parse.py`
- Test: `tests/test_campbell_ocr_parse.py`

- [ ] **Step 1: Write the failing test**

```python
# tests/test_campbell_ocr_parse.py
from biobloom.campbell_ocr_parse import parse_elements, _clean_inline

SAMPLE = (
    "<|ref|>title<|/ref|><|det|>[[100, 80, 900, 130]]<|/det|>"
    "# A Tour of the Cell\n"
    "<|ref|>text<|/ref|><|det|>[[100, 200, 480, 600]]<|/det|>"
    "Cells are the basic unit of life.\n"
    "<|ref|>image<|/ref|><|det|>[[520, 200, 900, 560]]<|/det|>"
)


def test_parse_elements_counts_and_types():
    els = parse_elements(SAMPLE)
    assert [e["type"] for e in els] == ["title", "text", "image"]


def test_parse_elements_coords():
    els = parse_elements(SAMPLE)
    assert els[2]["coords"] == [[520, 200, 900, 560]]


def test_parse_elements_content_text():
    els = parse_elements(SAMPLE)
    assert "basic unit of life" in els[1]["content"]


def test_clean_inline_strips_tags():
    assert _clean_inline("<|ref|>text<|/ref|><|det|>[[1,2,3,4]]<|/det|>hi") == "hi"
```

- [ ] **Step 2: Run to verify failure**

Run: `pytest tests/test_campbell_ocr_parse.py -q`
Expected: FAIL with `ModuleNotFoundError`.

- [ ] **Step 3: Implement (port from pdf_ocr.py lines 38–69 and 247–250)**

```python
# src/biobloom/campbell_ocr_parse.py
"""Pure parsing of DeepSeek-OCR-2 grounding output into Markdown + figure boxes.

Ported from Mac-M5-Deepseek-OCR-2/mlx/pdf_ocr.py. No MLX/model/Pillow imports —
this module is unit-testable on raw-text fixtures. The shell crops figures.
"""

from __future__ import annotations

import re

_TAG_RE = re.compile(
    r"<\|ref\|>(?P<type>.*?)<\|/ref\|><\|det\|>\[(?P<coords>.*?)\]<\|/det\|>"
)
_BOX_RE = re.compile(r"\[?(\d+),\s*(\d+),\s*(\d+),\s*(\d+)\]?")


def parse_elements(raw_text: str) -> list[dict]:
    matches = list(_TAG_RE.finditer(raw_text))
    elements: list[dict] = []
    for idx, match in enumerate(matches):
        coords = [
            [int(b.group(1)), int(b.group(2)), int(b.group(3)), int(b.group(4))]
            for b in _BOX_RE.finditer(match.group("coords"))
        ]
        start_idx = match.end()
        end_idx = matches[idx + 1].start() if idx + 1 < len(matches) else len(raw_text)
        elements.append(
            {
                "type": match.group("type"),
                "coords": coords,
                "content": raw_text[start_idx:end_idx].strip(),
            }
        )
    return elements


def _clean_inline(text: str) -> str:
    text = re.sub(r"<\|ref\|>.*?<\|/ref\|>", "", text)
    text = re.sub(r"<\|det\|>.*?<\|/det\|>", "", text)
    return text.strip()


def _element_bbox(coords: list[list[int]]) -> list[int] | None:
    if not coords:
        return None
    return [
        min(c[0] for c in coords),
        min(c[1] for c in coords),
        max(c[2] for c in coords),
        max(c[3] for c in coords),
    ]
```

- [ ] **Step 4: Run to verify pass**

Run: `pytest tests/test_campbell_ocr_parse.py -q`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add src/biobloom/campbell_ocr_parse.py tests/test_campbell_ocr_parse.py
git commit -m "feat: port grounding element parser to campbell_ocr_parse"
```

### Task C2: `merge_figures` (image-fragment union; never absorbs text)

**Files:**
- Modify: `src/biobloom/campbell_ocr_parse.py`
- Test: `tests/test_campbell_ocr_parse.py`

- [ ] **Step 1: Write the failing test**

```python
# append to tests/test_campbell_ocr_parse.py
from biobloom.campbell_ocr_parse import merge_figures


def test_merge_unions_touching_image_fragments():
    els = [
        {"type": "image", "coords": [[100, 100, 300, 300]]},
        {"type": "image", "coords": [[295, 100, 500, 300]]},  # touches the first
        {"type": "text", "coords": [[100, 700, 900, 780]]},
    ]
    crops, absorbed = merge_figures(els)
    assert absorbed == set()
    assert len(crops) == 1          # two fragments merged into one figure
    _, box = crops[0]
    assert box == [100, 100, 500, 300]


def test_merge_keeps_separate_distant_images():
    els = [
        {"type": "image", "coords": [[100, 100, 300, 300]]},
        {"type": "image", "coords": [[600, 600, 800, 800]]},
    ]
    crops, _ = merge_figures(els)
    assert len(crops) == 2
```

- [ ] **Step 2: Run to verify failure**

Run: `pytest tests/test_campbell_ocr_parse.py::test_merge_unions_touching_image_fragments -q`
Expected: FAIL with `ImportError: cannot import name 'merge_figures'`.

- [ ] **Step 3: Implement (port from pdf_ocr.py lines 72–125)**

```python
# append to src/biobloom/campbell_ocr_parse.py
def merge_figures(elements: list[dict]):
    """Union touching/overlapping *image* fragments into figure crop boxes.
    Text is never absorbed (avoids the multi-column gutter-jump bug). Returns
    (fig_crops, absorbed_idxs) where fig_crops is [(rep_element_idx, box)] and
    absorbed_idxs is always empty.
    """
    boxes = {}
    for idx, el in enumerate(elements):
        if el["type"] == "image":
            b = _element_bbox(el["coords"])
            if b:
                boxes[idx] = b

    def overlap(a, b):
        ox = min(a[2], b[2]) - max(a[0], b[0])
        oy = min(a[3], b[3]) - max(a[1], b[1])
        return ox > -10 and oy > -10

    idxs = list(boxes)
    parent = {i: i for i in idxs}

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for a in range(len(idxs)):
        for b in range(a + 1, len(idxs)):
            ia, ib = idxs[a], idxs[b]
            if overlap(boxes[ia], boxes[ib]):
                parent[find(ia)] = find(ib)

    groups: dict[int, list[int]] = {}
    for i in idxs:
        groups.setdefault(find(i), []).append(i)

    fig_crops = []
    for members in groups.values():
        rep = min(members)
        x1 = min(boxes[m][0] for m in members)
        y1 = min(boxes[m][1] for m in members)
        x2 = max(boxes[m][2] for m in members)
        y2 = max(boxes[m][3] for m in members)
        fig_crops.append((rep, [x1, y1, x2, y2]))
    return fig_crops, set()
```

- [ ] **Step 4: Run to verify pass**

Run: `pytest tests/test_campbell_ocr_parse.py -q`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/biobloom/campbell_ocr_parse.py tests/test_campbell_ocr_parse.py
git commit -m "feat: port figure-fragment merger"
```

### Task C3: `detect_uncovered_figure` + `_largest_empty_rect`

**Files:**
- Modify: `src/biobloom/campbell_ocr_parse.py`
- Test: `tests/test_campbell_ocr_parse.py`

- [ ] **Step 1: Write the failing test**

```python
# append to tests/test_campbell_ocr_parse.py
from biobloom.campbell_ocr_parse import detect_uncovered_figure


def test_no_uncovered_figure_on_plain_text_page():
    els = [
        {"type": "text", "coords": [[100, 100, 900, 200]]},
        {"type": "text", "coords": [[100, 220, 900, 320]]},
    ]
    assert detect_uncovered_figure(els) is None


def test_uncovered_figure_returns_box_when_central_void_flanked():
    # Label content on the far left and far right with a large empty middle band.
    els = [
        {"type": "text", "coords": [[10, 200, 60, 800]]},    # left labels
        {"type": "text", "coords": [[940, 200, 990, 800]]},  # right labels
        {"type": "image", "coords": [[0, 850, 1000, 980]]},  # bottom panel row
    ]
    box = detect_uncovered_figure(els)
    assert box is not None
    assert box[0] >= 0 and box[2] <= 1000 and box[3] > box[1]
```

- [ ] **Step 2: Run to verify failure**

Run: `pytest tests/test_campbell_ocr_parse.py::test_no_uncovered_figure_on_plain_text_page -q`
Expected: FAIL with `ImportError`.

- [ ] **Step 3: Implement (port from pdf_ocr.py lines 128–244, verbatim)**

Copy `_largest_empty_rect` (lines 139–161) and `detect_uncovered_figure`
(lines 164–244) **verbatim** from `mlx/pdf_ocr.py` into
`src/biobloom/campbell_ocr_parse.py`. They depend only on `_element_bbox`
(already added in C1) and the standard library. The full source of both functions
is:

```python
# append to src/biobloom/campbell_ocr_parse.py
def _largest_empty_rect(grid):
    """Largest all-False rectangle in a boolean grid (histogram method)."""
    n = len(grid)
    best = (0, None)
    heights = [0] * n
    for r in range(n):
        for c in range(n):
            heights[c] = 0 if grid[r][c] else heights[c] + 1
        stack = []
        for c in range(n + 1):
            cur = heights[c] if c < n else 0
            start = c
            while stack and stack[-1][1] > cur:
                s, h = stack.pop()
                area = h * (c - s)
                if area > best[0]:
                    best = (area, (s, r - h + 1, c - 1, r))
                start = s
            stack.append((start, cur))
    return best


def detect_uncovered_figure(elements):
    """Recover a large central diagram the model failed to emit as an image.
    Returns a per-mille crop box [x1,y1,x2,y2] or None. (Verbatim port.)"""
    boxes = [b for b in (_element_bbox(e["coords"]) for e in elements) if b]
    if not boxes:
        return None
    img_boxes = [
        b for b in (_element_bbox(e["coords"]) for e in elements if e["type"] == "image") if b
    ]
    prose_boxes = [
        b for b in (
            _element_bbox(e["coords"]) for e in elements
            if e["type"] in ("text", "sub_title")
        )
        if b and (b[2] - b[0]) >= 300 and (b[3] - b[1]) >= 120
    ]

    N = 50
    grid = [[False] * N for _ in range(N)]
    for x1, y1, x2, y2 in boxes:
        for gy in range(max(0, y1 * N // 1000), min(N, y2 * N // 1000 + 1)):
            for gx in range(max(0, x1 * N // 1000), min(N, x2 * N // 1000 + 1)):
                grid[gy][gx] = True

    area, rect = _largest_empty_rect(grid)
    if not rect:
        return None
    gx1, gy1, gx2, gy2 = rect
    px1, py1 = gx1 * 1000 // N, gy1 * 1000 // N
    px2, py2 = (gx2 + 1) * 1000 // N, (gy2 + 1) * 1000 // N

    width_pct, height_pct = px2 - px1, py2 - py1
    area_pct = area * 100 // (N * N)
    if area_pct < 8 or height_pct < 25 or width_pct < 18:
        return None
    if px1 < 50 or px2 > 950:
        return None

    def overlaps_y(b):
        return min(b[3], py2) - max(b[1], py1) > 0

    has_left = any(b[2] <= px1 + 20 and overlaps_y(b) for b in boxes)
    has_right = any(b[0] >= px2 - 20 and overlaps_y(b) for b in boxes)
    if not (has_left and has_right):
        return None

    bottom_band_top = min((b[1] for b in img_boxes if b[1] > 720), default=985)
    upper = [b for b in boxes if b[1] < bottom_band_top]
    crop_y1 = max(0, min(b[1] for b in upper) - 10)
    crop_y2 = min(bottom_band_top - 8, 990)
    if crop_y2 - crop_y1 < 30:
        return None

    def y_overlaps_crop(b):
        return min(b[3], crop_y2) - max(b[1], crop_y1) > 0

    left_x, right_x = 0, 1000
    right_prose = [b for b in prose_boxes if (b[0] + b[2]) / 2 > px2 and y_overlaps_crop(b)]
    if right_prose:
        right_x = max(px2, min(b[0] for b in right_prose) - 15)
    left_prose = [b for b in prose_boxes if (b[0] + b[2]) / 2 < px1 and y_overlaps_crop(b)]
    if left_prose:
        left_x = min(px1, max(b[2] for b in left_prose) + 15)
    if right_x - left_x < 150:
        return None
    return [left_x, crop_y1, right_x, crop_y2]
```

- [ ] **Step 4: Run to verify pass**

Run: `pytest tests/test_campbell_ocr_parse.py -q`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/biobloom/campbell_ocr_parse.py tests/test_campbell_ocr_parse.py
git commit -m "feat: port uncovered-diagram recovery"
```

### Task C4: `build_caption`, `reconstruct_markdown`, `_figure_block`

**Files:**
- Modify: `src/biobloom/campbell_ocr_parse.py`
- Test: `tests/test_campbell_ocr_parse.py`

- [ ] **Step 1: Write the failing test**

```python
# append to tests/test_campbell_ocr_parse.py
from biobloom.campbell_ocr_parse import build_caption, reconstruct_markdown


def test_build_caption_picks_nearby_formal_figure_label():
    els = [
        {"type": "image", "coords": [[100, 100, 400, 400]]},
        {"type": "text", "coords": [[100, 410, 400, 450]],
         "content": "Figure 6.6 The endomembrane system. Details follow."},
    ]
    cap = build_caption([100, 100, 400, 400], els)
    assert cap.startswith("Figure 6.6")


def test_reconstruct_markdown_inserts_figure_block_and_dedups():
    els = [
        {"type": "text", "coords": [[0, 0, 10, 10]], "content": "Intro line."},
        {"type": "text", "coords": [[0, 0, 10, 10]], "content": "Intro line."},  # dup
        {"type": "image", "coords": [[0, 0, 10, 10]], "content": ""},
    ]
    md = reconstruct_markdown(els, {2: (1, "Caption")}, 51)
    assert md.count("Intro line.") == 1
    assert "![Figure 1](../../figures/page_0051_fig_1.png)" in md
    assert "**Figure 1** — Caption" in md
```

- [ ] **Step 2: Run to verify failure**

Run: `pytest tests/test_campbell_ocr_parse.py::test_reconstruct_markdown_inserts_figure_block_and_dedups -q`
Expected: FAIL with `ImportError`.

- [ ] **Step 3: Implement (port from pdf_ocr.py lines 253–332; figure path changed to `../../figures/` and 4-digit page)**

```python
# append to src/biobloom/campbell_ocr_parse.py
def build_caption(fig_box, elements) -> str:
    """Formal 'Figure N.N ...' caption near the figure + short overlay labels.
    Verbatim port from pdf_ocr.py build_caption."""
    fx1, fy1, fx2, fy2 = fig_box
    formal = None
    labels: list[str] = []
    for el in elements:
        if el["type"] == "image":
            continue
        b = _element_bbox(el["coords"])
        if not b:
            continue
        content = re.sub(r"^#+\s*", "", _clean_inline(el["content"])).strip()
        if not content:
            continue
        bcx, bcy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2

        m = re.match(r"^[\W]*Figure\s+\d+\.\d+\b[.\s:–-]*(.*)", content, re.IGNORECASE)
        if m and formal is None:
            near = (fx1 - 120 <= bcx <= fx2 + 120) and (fy1 - 120 <= bcy <= fy2 + 120)
            if near:
                formal = re.split(r"(?<=[.])\s", content)[0][:200]
                continue

        inside = (fx1 <= bcx <= fx2) and (fy1 <= bcy <= fy2)
        below = (fx1 - 30 <= bcx <= fx2 + 30) and (fy2 <= bcy <= fy2 + 45)
        if not (inside or below):
            continue
        for line in content.split("\n"):
            head = line.split(":")[0].strip()
            if ":" in line and 0 < len(head) <= 40:
                labels.append(head)
            elif 0 < len(line.strip()) <= 50:
                labels.append(line.strip())

    parts = []
    if formal:
        parts.append(formal)
    if labels:
        uniq = list(dict.fromkeys(labels))[:12]
        parts.append("Labels: " + ", ".join(uniq))
    return " — ".join(parts)[:300]


def _figure_block(fig_idx: int, caption: str, page_num: int) -> str:
    ref = f"![Figure {fig_idx}](../../figures/page_{page_num:04d}_fig_{fig_idx}.png)"
    if caption:
        return f"**Figure {fig_idx}** — {caption}\n\n{ref}"
    return f"**Figure {fig_idx}**\n\n{ref}"


def reconstruct_markdown(elements, fig_info: dict, page_num: int) -> str:
    """fig_info maps an image element index -> (fig_idx, caption)."""
    parts = []
    for idx, el in enumerate(elements):
        if el["type"] == "image":
            info = fig_info.get(idx)
            if info:
                parts.append(_figure_block(info[0], info[1], page_num))
        else:
            parts.append(_clean_inline(el["content"]))

    raw_md = "\n\n".join(p for p in parts if p.strip())
    raw_md = re.sub(r"\n{3,}", "\n\n", raw_md)

    def norm(s):
        return re.sub(r"^\W+", "", s.strip())

    blocks = raw_md.split("\n\n")
    deduped: list[str] = []
    for b in blocks:
        if deduped and norm(b) and norm(b) == norm(deduped[-1]):
            continue
        deduped.append(b)
    return "\n\n".join(deduped).strip()
```

- [ ] **Step 4: Run to verify pass**

Run: `pytest tests/test_campbell_ocr_parse.py -q`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/biobloom/campbell_ocr_parse.py tests/test_campbell_ocr_parse.py
git commit -m "feat: port caption builder and markdown reconstruction"
```

### Task C5: `parse_grounding_to_crops` (top-level pure parse) + `build_frontmatter` + `parse_figure_title`

**Files:**
- Modify: `src/biobloom/campbell_ocr_parse.py`
- Test: `tests/test_campbell_ocr_parse.py`

This is the single entry point the shell calls. It returns figure **crop boxes**
(per-mille) + a fig_info map + clean markdown + meta. The shell does the PIL crop.

- [ ] **Step 1: Write the failing test**

```python
# append to tests/test_campbell_ocr_parse.py
from biobloom.campbell_ocr_parse import (
    parse_grounding_to_crops, build_frontmatter, parse_figure_title,
)


def test_parse_grounding_to_crops_basic():
    raw = (
        "<|ref|>sub_title<|/ref|><|det|>[[100, 80, 900, 130]]<|/det|>"
        "## The Cell\n"
        "<|ref|>text<|/ref|><|det|>[[100, 200, 900, 600]]<|/det|>"
        "Body text about cells.\n"
        "<|ref|>image<|/ref|><|det|>[[100, 650, 500, 950]]<|/det|>"
        "<|ref|>text<|/ref|><|det|>[[100, 955, 500, 985]]<|/det|>"
        "Figure 6.1 A cell."
    )
    md, crops, meta = parse_grounding_to_crops(raw, page_num=142)
    assert "## The Cell" in md
    assert "Body text about cells." in md
    assert len(crops) == 1                     # (fig_idx, per-mille box)
    assert crops[0][0] == 1
    assert "![Figure 1](../../figures/page_0142_fig_1.png)" in md
    assert "The Cell" in meta["headings"]


def test_build_frontmatter_shape():
    fm = build_frontmatter(
        source="Campbell_Biology_12e.pdf", pdf_page=142,
        title="A Tour of the Cell", chapter="6 — A Tour of the Cell",
        chapter_slug="ch06_a_tour_of_the_cell",
        figures=["page_0142_fig_1.png"], headings=["The Cell"],
    )
    assert fm.startswith("---")
    assert "pdf_page: 142" in fm
    assert "chapter_slug: ch06_a_tour_of_the_cell" in fm
    assert "figure_count: 1" in fm


def test_parse_figure_title_only_with_figure_pattern():
    assert parse_figure_title("Figure 6.8 Exploring Eukaryotic Cells\n", "") \
        == "Figure 6.8 Exploring Eukaryotic Cells"
    assert parse_figure_title("random banner text\n", "") is None
    # skipped when body already references the figure
    assert parse_figure_title("Figure 6.8 X\n", "see Figure 6.8 here") is None
```

- [ ] **Step 2: Run to verify failure**

Run: `pytest tests/test_campbell_ocr_parse.py::test_parse_grounding_to_crops_basic -q`
Expected: FAIL with `ImportError`.

- [ ] **Step 3: Implement**

`parse_grounding_to_crops` adapts pdf_ocr.py's `parse_grounding_output`
(lines 335–411) but returns per-mille crop boxes instead of doing the PIL crop.
`build_frontmatter` adapts lines 480–507 (adds `chapter_slug`, renames `page` ->
`pdf_page`). `parse_figure_title` is the pure half of `extract_figure_title`
(lines 448–477; the strip-OCR call stays in the shell).

```python
# append to src/biobloom/campbell_ocr_parse.py
def _yaml_str(s) -> str:
    return '"' + str(s).replace("\\", "\\\\").replace('"', "'") + '"'


def parse_grounding_to_crops(raw_text: str, page_num: int):
    """Parse grounding output. Returns (clean_markdown, crops, meta) where
    crops = [(fig_idx, [x1,y1,x2,y2] per-mille)] in reading order (the recovered
    central diagram, if any, is fig 1). The shell crops the image from these boxes.
    """
    elements = parse_elements(raw_text)
    if not elements:
        return _clean_inline(raw_text), [], {"headings": [], "chapter": None}

    fig_crops, _ = merge_figures(elements)
    fig_crops_dict = dict(fig_crops)

    crops: list[tuple[int, list[int]]] = []
    fig_info: dict[int, tuple[int, str]] = {}
    fig_idx = 1
    main_fig_block = None

    main_box = detect_uncovered_figure(elements)
    if main_box:
        crops.append((fig_idx, main_box))
        main_fig_block = _figure_block(fig_idx, build_caption(main_box, elements), page_num)
        fig_idx += 1

    for idx, el in enumerate(elements):
        if el["type"] == "image" and idx in fig_crops_dict:
            box = fig_crops_dict[idx]
            crops.append((fig_idx, box))
            fig_info[idx] = (fig_idx, build_caption(box, elements))
            fig_idx += 1

    clean_md = reconstruct_markdown(elements, fig_info, page_num)
    if main_fig_block:
        clean_md = f"{main_fig_block}\n\n{clean_md}"

    headings = [
        re.sub(r"^#+\s*", "", _clean_inline(el["content"])).strip()
        for el in elements if el["type"] == "sub_title"
    ]
    headings = [h for h in headings if h]
    chap = re.search(r"CHAPTER\s+(\d+)\s+([A-Z][^\n]{2,45})", raw_text)
    chapter = f"{chap.group(1)} — {chap.group(2).strip()}" if chap else None
    return clean_md, crops, {"headings": headings, "chapter": chapter}


def build_frontmatter(source, pdf_page, title, chapter, chapter_slug, figures, headings) -> str:
    lines = ["---", f"source: {source}", f"pdf_page: {pdf_page}", f"title: {_yaml_str(title)}"]
    if chapter:
        lines.append(f"chapter: {_yaml_str(chapter)}")
    if chapter_slug:
        lines.append(f"chapter_slug: {chapter_slug}")
    lines.append(f"figure_count: {len(figures)}")
    if figures:
        lines.append("figures:")
        lines += [f"  - {f}" for f in figures]
    uniq = list(dict.fromkeys(headings))[:12]
    if uniq:
        lines.append("headings:")
        lines += [f"  - {_yaml_str(h)}" for h in uniq]
    lines.append("---")
    return "\n".join(lines)


_FIGURE_TITLE_RE = re.compile(r"^[\s\W]*?(Figure\s+\d+(?:\.\d+)?\b.*)", re.IGNORECASE)


def parse_figure_title(strip_ocr_text: str, clean_md: str):
    """Pure half of figure-title-banner recovery. Input is the free-OCR text of the
    page's top strip; output is the title string or None. Verbatim port of the
    text-parsing portion of pdf_ocr.py extract_figure_title (lines 448–477)."""
    lines = [ln.strip() for ln in strip_ocr_text.splitlines()]
    start = next((i for i, ln in enumerate(lines) if ln and _FIGURE_TITLE_RE.match(ln)), None)
    if start is None:
        return None
    m = _FIGURE_TITLE_RE.match(lines[start])
    parts = [m.group(1).strip()]
    for ln in lines[start + 1:]:
        if not ln:
            break
        if ln.startswith("---") or _FIGURE_TITLE_RE.match(ln):
            break
        if not re.search(r"\w", ln):
            break
        parts.append(ln)
        if sum(len(p) for p in parts) > 90:
            break
    title = re.sub(r"[*_`]", "", " ".join(parts))
    title = re.sub(r"\s{2,}", " ", title).strip().rstrip(".").strip()
    if len(title) > 90:
        return None
    fig_id = re.match(r"Figure\s+\d+(?:\.\d+)?", title, re.IGNORECASE)
    if fig_id and fig_id.group(0).lower() in clean_md.lower():
        return None
    return title
```

- [ ] **Step 4: Run to verify pass**

Run: `pytest tests/test_campbell_ocr_parse.py -q`
Expected: PASS (all parse tests).

- [ ] **Step 5: Commit**

```bash
git add src/biobloom/campbell_ocr_parse.py tests/test_campbell_ocr_parse.py
git commit -m "feat: top-level grounding parse, frontmatter, figure-title parser"
```

---

## Phase D — Pipeline shell

### Task D1: Dependencies + optional `[ocr]` extra + entry point

**Files:**
- Modify: `pyproject.toml`

- [ ] **Step 1: Add Pillow to core deps, mlx-vlm as optional extra, register CLI**

In `pyproject.toml`:

Add to `[project] dependencies` (Pillow is needed by the shell + its tests):
```
  "Pillow>=10,<12",
```

Add a new optional-dependencies group (keep the existing `dev`):
```toml
[project.optional-dependencies]
dev = [
  "pytest>=8,<9",
]
ocr = [
  "mlx-vlm>=0.1",   # Apple-Silicon only; pin exact version after pilot validation
]
```

Add under `[project.scripts]`:
```
campbell-ocr = "biobloom.campbell_ocr_pipeline:main"
```

- [ ] **Step 2: Install and confirm core still imports without mlx-vlm**

Run: `source .venv/bin/activate && pip install -e . && python -c "import PIL; print('pillow ok')"`
Expected: prints `pillow ok` (mlx-vlm not required for core import).

- [ ] **Step 3: Commit**

```bash
git add pyproject.toml
git commit -m "build: add Pillow core dep, mlx-vlm [ocr] extra, campbell-ocr entry point"
```

### Task D2: Pipeline pure helpers — done-detection, page→dest path, page selection

**Files:**
- Create: `src/biobloom/campbell_ocr_pipeline.py`
- Test: `tests/test_campbell_ocr_pipeline.py`

These helpers are pure (no model/fitz) so resume logic is unit-tested directly.

- [ ] **Step 1: Write the failing test**

```python
# tests/test_campbell_ocr_pipeline.py
from pathlib import Path
from biobloom.campbell_ocr_pipeline import (
    raw_ocr_path, is_page_done, page_md_dest, ERROR_MARKER,
)
from biobloom.campbell_chapter_map import ChapterRange


def test_raw_ocr_path_is_4_digit(tmp_path):
    assert raw_ocr_path(tmp_path, 51).name == "page_0051.txt"


def test_is_page_done_false_when_missing(tmp_path):
    assert is_page_done(tmp_path, 51) is False


def test_is_page_done_true_when_present_and_clean(tmp_path):
    (tmp_path / "raw_ocr").mkdir()
    raw_ocr_path(tmp_path, 51).write_text("some grounding text", encoding="utf-8")
    assert is_page_done(tmp_path, 51) is True


def test_is_page_done_false_when_error_marker(tmp_path):
    (tmp_path / "raw_ocr").mkdir()
    raw_ocr_path(tmp_path, 51).write_text(ERROR_MARKER + " boom", encoding="utf-8")
    assert is_page_done(tmp_path, 51) is False


def test_page_md_dest_groups_by_chapter_slug(tmp_path):
    ranges = [ChapterRange(6, "A Tour of the Cell", "ch06_a_tour_of_the_cell", 142, 165)]
    dest = page_md_dest(tmp_path, 150, ranges)
    assert dest == tmp_path / "pages" / "ch06_a_tour_of_the_cell" / "page_0150.md"
```

- [ ] **Step 2: Run to verify failure**

Run: `pytest tests/test_campbell_ocr_pipeline.py -q`
Expected: FAIL with `ModuleNotFoundError`.

- [ ] **Step 3: Implement the pure helpers (top of the new module)**

```python
# src/biobloom/campbell_ocr_pipeline.py
"""Shell: render Campbell PDF pages, run DeepSeek-OCR-2, persist raw output,
crop figures, write per-page Markdown, with resume/reparse/status. CLI: campbell-ocr.

Model + fitz + Pillow are imported lazily inside the functions that need them so
the pure helpers (and their tests) import without mlx-vlm installed.
"""

from __future__ import annotations

import argparse
import sys
import time
from pathlib import Path

from biobloom.campbell_chapter_map import (
    ChapterRange, load_chapter_map, resolve_pages, chapter_slug as _slug,
)
from biobloom.campbell_ocr_parse import (
    parse_grounding_to_crops, build_frontmatter, parse_figure_title,
)

ERROR_MARKER = "[ERROR]"
GROUNDING_PROMPT = "<|grounding|>Convert the document to markdown."


def raw_ocr_path(output_dir: Path, pdf_page: int) -> Path:
    return Path(output_dir) / "raw_ocr" / f"page_{pdf_page:04d}.txt"


def is_page_done(output_dir: Path, pdf_page: int) -> bool:
    p = raw_ocr_path(output_dir, pdf_page)
    if not p.exists():
        return False
    head = p.read_text(encoding="utf-8")[: len(ERROR_MARKER)]
    return head != ERROR_MARKER


def _chapter_for_page(pdf_page: int, ranges: list[ChapterRange]) -> ChapterRange | None:
    for r in ranges:
        if r.pdf_start <= pdf_page <= r.pdf_end:
            return r
    return None


def page_md_dest(output_dir: Path, pdf_page: int, ranges: list[ChapterRange]) -> Path:
    r = _chapter_for_page(pdf_page, ranges)
    slug = r.slug if r else "frontmatter"
    return Path(output_dir) / "pages" / slug / f"page_{pdf_page:04d}.md"
```

- [ ] **Step 4: Run to verify pass**

Run: `pytest tests/test_campbell_ocr_pipeline.py -q`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add src/biobloom/campbell_ocr_pipeline.py tests/test_campbell_ocr_pipeline.py
git commit -m "feat: pipeline pure helpers (resume detection, dest paths)"
```

### Task D3: `write_page_from_raw` (reparse path) — crop figures + write markdown from saved raw text

**Files:**
- Modify: `src/biobloom/campbell_ocr_pipeline.py`
- Test: `tests/test_campbell_ocr_pipeline.py`

This function takes already-OCR'd raw text + a rendered page image and writes the
page `.md` + cropped figure PNGs. It is the core of `--reparse` and is reused by
the live OCR loop. Tested with a synthetic PNG and raw-text fixture — no model.

- [ ] **Step 1: Write the failing test**

```python
# append to tests/test_campbell_ocr_pipeline.py
import pytest
from biobloom.campbell_ocr_pipeline import write_page_from_raw
from biobloom.campbell_chapter_map import ChapterRange

PIL = pytest.importorskip("PIL.Image")


def _make_page_png(path, w=1000, h=1000):
    from PIL import Image
    Image.new("RGB", (w, h), (255, 255, 255)).save(path)


def test_write_page_from_raw_emits_md_and_figure(tmp_path):
    out = tmp_path
    (out / "raw_ocr").mkdir()
    (out / "figures").mkdir()
    raw = (
        "<|ref|>sub_title<|/ref|><|det|>[[100, 80, 900, 130]]<|/det|>## The Cell\n"
        "<|ref|>image<|/ref|><|det|>[[100, 200, 500, 600]]<|/det|>"
    )
    raw_ocr_file = out / "raw_ocr" / "page_0142.txt"
    raw_ocr_file.write_text(raw, encoding="utf-8")
    page_png = tmp_path / "page_0142.png"
    _make_page_png(page_png)

    ranges = [ChapterRange(6, "A Tour of the Cell", "ch06_a_tour_of_the_cell", 142, 165)]
    md_path = write_page_from_raw(
        output_dir=out, pdf_page=142, ranges=ranges,
        page_image_path=page_png, source_name="Campbell_Biology_12e.pdf",
        title_banner=None,
    )

    assert md_path.exists()
    text = md_path.read_text(encoding="utf-8")
    assert "pdf_page: 142" in text
    assert "chapter_slug: ch06_a_tour_of_the_cell" in text
    assert "## The Cell" in text
    assert (out / "figures" / "page_0142_fig_1.png").exists()
```

- [ ] **Step 2: Run to verify failure**

Run: `pytest tests/test_campbell_ocr_pipeline.py::test_write_page_from_raw_emits_md_and_figure -q`
Expected: FAIL with `ImportError: cannot import name 'write_page_from_raw'`.

- [ ] **Step 3: Implement**

```python
# append to src/biobloom/campbell_ocr_pipeline.py
def _crop_and_save(page_image, img_w, img_h, box, out_path, pad=5):
    x1, y1, x2, y2 = box
    px1 = max(0, int(x1 / 1000.0 * img_w) - pad)
    py1 = max(0, int(y1 / 1000.0 * img_h) - pad)
    px2 = min(img_w, int(x2 / 1000.0 * img_w) + pad)
    py2 = min(img_h, int(y2 / 1000.0 * img_h) + pad)
    page_image.crop((px1, py1, px2, py2)).save(str(out_path), "PNG")


def write_page_from_raw(
    output_dir: Path, pdf_page: int, ranges: list[ChapterRange],
    page_image_path: Path, source_name: str, title_banner: str | None,
) -> Path:
    """Build page .md + cropped figures from the saved raw OCR text. Pure of the
    model (the figure-title banner, if any, is passed in already-OCR'd)."""
    from PIL import Image

    output_dir = Path(output_dir)
    raw_text = raw_ocr_path(output_dir, pdf_page).read_text(encoding="utf-8")
    clean_md, crops, meta = parse_grounding_to_crops(raw_text, pdf_page)

    figures_dir = output_dir / "figures"
    figures_dir.mkdir(parents=True, exist_ok=True)
    figure_names: list[str] = []
    with Image.open(page_image_path) as im:
        img_w, img_h = im.size
        for fig_idx, box in crops:
            name = f"page_{pdf_page:04d}_fig_{fig_idx}.png"
            _crop_and_save(im, img_w, img_h, box, figures_dir / name)
            figure_names.append(name)

    if title_banner:
        clean_md = f"# {title_banner}\n\n{clean_md}"

    r = _chapter_for_page(pdf_page, ranges)
    chapter = f"{r.number} — {r.title}" if r else None
    cslug = r.slug if r else None
    title = title_banner or (meta["headings"][0] if meta["headings"] else f"Page {pdf_page}")
    fm = build_frontmatter(
        source=source_name, pdf_page=pdf_page, title=title,
        chapter=chapter, chapter_slug=cslug,
        figures=figure_names, headings=meta["headings"],
    )

    dest = page_md_dest(output_dir, pdf_page, ranges)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(f"{fm}\n\n{clean_md}".strip() + "\n", encoding="utf-8")
    return dest
```

- [ ] **Step 4: Run to verify pass**

Run: `pytest tests/test_campbell_ocr_pipeline.py -q`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/biobloom/campbell_ocr_pipeline.py tests/test_campbell_ocr_pipeline.py
git commit -m "feat: write page markdown + crop figures from saved raw OCR (reparse core)"
```

### Task D4: `status_report` — done/total per chapter + completion flag

**Files:**
- Modify: `src/biobloom/campbell_ocr_pipeline.py`
- Test: `tests/test_campbell_ocr_pipeline.py`

The supervisor (Phase E) uses this as the deterministic progress signal.

- [ ] **Step 1: Write the failing test**

```python
# append to tests/test_campbell_ocr_pipeline.py
from biobloom.campbell_ocr_pipeline import status_report


def test_status_report_counts_done_pages(tmp_path):
    (tmp_path / "raw_ocr").mkdir()
    ranges = [ChapterRange(1, "Evo", "ch01_evo", 51, 53)]  # pages 51,52,53
    raw_ocr_path(tmp_path, 51).write_text("ok", encoding="utf-8")
    raw_ocr_path(tmp_path, 52).write_text("ok", encoding="utf-8")
    rep = status_report(tmp_path, ranges, [1])
    assert rep["total"] == 3
    assert rep["done"] == 2
    assert rep["complete"] is False
    assert rep["per_chapter"][1] == {"done": 2, "total": 3}


def test_status_report_complete(tmp_path):
    (tmp_path / "raw_ocr").mkdir()
    ranges = [ChapterRange(1, "Evo", "ch01_evo", 51, 52)]
    raw_ocr_path(tmp_path, 51).write_text("ok", encoding="utf-8")
    raw_ocr_path(tmp_path, 52).write_text("ok", encoding="utf-8")
    rep = status_report(tmp_path, ranges, [1])
    assert rep["complete"] is True
```

- [ ] **Step 2: Run to verify failure**

Run: `pytest tests/test_campbell_ocr_pipeline.py::test_status_report_complete -q`
Expected: FAIL with `ImportError`.

- [ ] **Step 3: Implement**

```python
# append to src/biobloom/campbell_ocr_pipeline.py
def status_report(output_dir: Path, ranges: list[ChapterRange], chapters: list[int]) -> dict:
    by_num = {c.number: c for c in ranges}
    per_chapter: dict[int, dict] = {}
    total = done = 0
    for n in chapters:
        c = by_num[n]
        pages = range(c.pdf_start, c.pdf_end + 1)
        d = sum(1 for p in pages if is_page_done(output_dir, p))
        t = c.pdf_end - c.pdf_start + 1
        per_chapter[n] = {"done": d, "total": t}
        total += t
        done += d
    return {"done": done, "total": total, "complete": done >= total, "per_chapter": per_chapter}
```

- [ ] **Step 4: Run to verify pass**

Run: `pytest tests/test_campbell_ocr_pipeline.py -q`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/biobloom/campbell_ocr_pipeline.py tests/test_campbell_ocr_pipeline.py
git commit -m "feat: status_report for progress/completion supervision"
```

### Task D5: Model loop, scaffold writers, and CLI `main`

**Files:**
- Modify: `src/biobloom/campbell_ocr_pipeline.py`

This task wires the live model loop and CLI. The `generate()`/`load()` calls are
the only untested seam — exercised in the Phase F pilot, not in unit tests.

- [ ] **Step 1: Implement the model loop + scaffold + CLI**

```python
# append to src/biobloom/campbell_ocr_pipeline.py
WIKI_SCHEMA = """\
# Wiki Schema — Campbell Biology 12e (raw source layer)

This directory is the **immutable raw source layer** for an LLM-built concept wiki.
Do NOT edit anything here. The synthesized wiki lives in `wiki/campbell-12e/`.
See `docs/campbell-wiki/campbell-concept-wiki-build-plan.md` for the ingest/query/lint process and
the biobloom concept-page templates (core idea, mechanism, must-know facts, common
misconceptions, diagnostic distractors, important figures, source anchors, USABO
angles, related pages).

Layout:
- `pages/<chapter-slug>/page_NNNN.md` — one transcribed PDF page; YAML frontmatter
  (source, pdf_page, chapter, chapter_slug, title, figure_count, figures, headings).
- `figures/page_NNNN_fig_K.png` — cropped figures (flat, globally unique).
- `raw_ocr/page_NNNN.txt` — raw model output (provenance; enables re-parsing).
- `index.md` / `log.md` — catalog + chronological log.
"""


def _render_page_image(doc, pdf_page: int, dpi: int, dest: Path) -> tuple[Path, int, int]:
    import fitz

    page = doc.load_page(pdf_page - 1)  # fitz is 0-based
    matrix = fitz.Matrix(dpi / 72.0, dpi / 72.0)
    pix = page.get_pixmap(matrix=matrix)
    dest.parent.mkdir(parents=True, exist_ok=True)
    pix.save(str(dest))
    return dest, pix.width, pix.height


def _ocr_page(model, processor, image_path: Path, args) -> str:
    from mlx_vlm import generate
    from mlx_vlm.prompt_utils import apply_chat_template

    prompt = apply_chat_template(processor, model.config, GROUNDING_PROMPT, num_images=1)
    result = generate(
        model, processor, prompt, [str(image_path)],
        max_tokens=args.max_tokens, temperature=0.0,
        repetition_penalty=1.2, repetition_context_size=20,
        verbose=False, min_patches=args.min_patches, max_patches=args.max_patches,
    )
    return result.text if hasattr(result, "text") else str(result)


def _ocr_title_strip(model, processor, image_path: Path) -> str:
    from PIL import Image
    from mlx_vlm import generate
    from mlx_vlm.prompt_utils import apply_chat_template

    with Image.open(image_path) as im:
        w, h = im.size
        strip_path = str(image_path).replace(".png", "_titlestrip.png")
        im.crop((0, 0, w, int(h * 0.085))).save(strip_path)
    try:
        prompt = apply_chat_template(processor, model.config, "Free OCR.", num_images=1)
        result = generate(
            model, processor, prompt, [strip_path], max_tokens=128, temperature=0.0,
            repetition_penalty=1.2, repetition_context_size=20, verbose=False, cropping=False,
        )
        return result.text if hasattr(result, "text") else str(result)
    finally:
        Path(strip_path).unlink(missing_ok=True)


def _write_scaffold(output_dir: Path, source_name: str, ranges: list[ChapterRange],
                    pages: list[int]) -> None:
    import json

    output_dir = Path(output_dir)
    (output_dir / "chapter_map.json").write_text(
        json.dumps([r.__dict__ for r in ranges], indent=2), encoding="utf-8"
    )
    schema = output_dir / "CLAUDE.md"
    if not schema.exists():
        schema.write_text(WIKI_SCHEMA, encoding="utf-8")
    done = sum(1 for p in pages if is_page_done(output_dir, p))
    index = [
        f"# Index — Campbell Biology 12e (raw OCR layer)",
        "",
        f"Source: `{source_name}`. {done}/{len(pages)} requested pages transcribed.",
        "",
        "See `chapter_map.json` for chapter ranges and `pages/<slug>/` for transcriptions.",
        "",
    ]
    (output_dir / "index.md").write_text("\n".join(index) + "\n", encoding="utf-8")
    log = output_dir / "log.md"
    if not log.exists():
        log.write_text("# Log — Campbell Biology 12e OCR\n\n", encoding="utf-8")
    with log.open("a", encoding="utf-8") as f:
        span = f"{pages[0]}–{pages[-1]}" if pages else "-"
        f.write(f"## [{time.strftime('%Y-%m-%d %H:%M')}] run | pages {span} | {done} done\n\n")


def _select_pages(args, ranges: list[ChapterRange]) -> list[int]:
    if args.all:
        return resolve_pages(ranges, sorted(c.number for c in ranges))
    if args.chapters:
        nums = [int(x) for x in args.chapters.split(",") if x.strip()]
        return resolve_pages(ranges, nums)
    if args.pages:
        start_s, _, end_s = args.pages.partition("-")
        start = int(start_s)
        end = int(end_s) if end_s else start
        return list(range(start, end + 1))
    raise SystemExit("specify exactly one of --chapters, --pages, --all")


def run(args) -> int:
    output_dir = Path(args.output_dir)
    (output_dir / "raw_ocr").mkdir(parents=True, exist_ok=True)
    ranges = load_chapter_map(args.pdf_path)
    pages = _select_pages(args, ranges)
    source_name = Path(args.pdf_path).name

    if args.status:
        chapters = sorted({(_chapter_for_page(p, ranges).number) for p in pages
                           if _chapter_for_page(p, ranges)})
        rep = status_report(output_dir, ranges, chapters)
        print(f"{rep['done']}/{rep['total']} pages done | complete={rep['complete']}")
        for n, c in rep["per_chapter"].items():
            print(f"  ch{n:02d}: {c['done']}/{c['total']}")
        return 0

    import fitz

    model = processor = None
    if not args.reparse:
        from mlx_vlm import load
        print(f"Loading model {args.model} ...")
        model, processor = load(args.model, trust_remote_code=True)

    with fitz.open(args.pdf_path) as doc:
        images_dir = output_dir / "images"
        for pdf_page in pages:
            if args.resume and not args.force and not args.reparse and is_page_done(output_dir, pdf_page):
                print(f"page {pdf_page}: skip (done)")
                continue

            page_png = images_dir / f"page_{pdf_page:04d}.png"
            try:
                _render_page_image(doc, pdf_page, args.dpi, page_png)

                if not args.reparse:
                    raw_text = _ocr_page(model, processor, page_png, args)
                    raw_ocr_path(output_dir, pdf_page).write_text(raw_text, encoding="utf-8")

                clean_preview, _, _ = parse_grounding_to_crops(
                    raw_ocr_path(output_dir, pdf_page).read_text(encoding="utf-8"), pdf_page
                )
                banner = None
                if not args.reparse:
                    banner = parse_figure_title(
                        _ocr_title_strip(model, processor, page_png), clean_preview
                    )
                write_page_from_raw(
                    output_dir=output_dir, pdf_page=pdf_page, ranges=ranges,
                    page_image_path=page_png, source_name=source_name, title_banner=banner,
                )
                print(f"page {pdf_page}: done")
            except Exception as e:  # isolate per-page failure; allow later --force retry
                raw_ocr_path(output_dir, pdf_page).write_text(
                    f"{ERROR_MARKER} page {pdf_page}: {e}", encoding="utf-8"
                )
                print(f"page {pdf_page}: ERROR {e}", file=sys.stderr)
            finally:
                if not args.keep_page_images:
                    page_png.unlink(missing_ok=True)
                if model is not None:
                    import mlx.core as mx
                    mx.metal.clear_cache()

    _write_scaffold(output_dir, source_name, ranges, pages)
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description="OCR Campbell Biology PDF to per-page Markdown.")
    p.add_argument("--pdf-path", default="raw/campbell-12e/source/Campbell_Biology_12e.pdf")
    p.add_argument("--output-dir", default="raw/campbell-12e")
    sel = p.add_mutually_exclusive_group()
    sel.add_argument("--chapters", help="comma-separated chapter numbers, e.g. 1,2")
    sel.add_argument("--pages", help="PDF page range, e.g. 51-76")
    sel.add_argument("--all", action="store_true", help="entire book")
    p.add_argument("--model", default="mlx-community/DeepSeek-OCR-2-bf16")
    p.add_argument("--dpi", type=int, default=300)
    p.add_argument("--max-tokens", type=int, default=8192)
    p.add_argument("--min-patches", type=int, default=2)
    p.add_argument("--max-patches", type=int, default=12)
    p.add_argument("--keep-page-images", action="store_true")
    p.add_argument("--resume", action="store_true", default=True)
    p.add_argument("--force", action="store_true")
    p.add_argument("--reparse", action="store_true", help="rebuild md/figures from saved raw OCR; no model")
    p.add_argument("--status", action="store_true", help="print progress and exit")
    args = p.parse_args(argv)
    return run(args)


if __name__ == "__main__":
    raise SystemExit(main())
```

- [ ] **Step 2: Confirm the module imports and CLI parses without a model**

Run: `source .venv/bin/activate && python -c "from biobloom.campbell_ocr_pipeline import main; main(['--status','--chapters','1'])"`
Expected: prints a `0/26 pages done | complete=False` style line (no pages OCR'd yet); no model load. (Requires sources moved in A1.)

- [ ] **Step 3: Run the full unit suite**

Run: `pytest -q`
Expected: PASS (chapter_map, parse, pipeline helper tests).

- [ ] **Step 4: Commit**

```bash
git add src/biobloom/campbell_ocr_pipeline.py
git commit -m "feat: campbell-ocr model loop, scaffold, resume/reparse/status CLI"
```

---

## Phase E — Autonomous run supervisor (cross 5-hour limit)

**Why this works:** the OCR run is a **detached OS process** (`nohup … &`) that
keeps converting pages even while Claude is locked out by the usage limit. Claude is
only the *supervisor*: it polls `campbell-ocr --status`, restarts the process if it
died, and schedules its next wake-up. Because every restart uses `--resume`, no work
is ever lost or duplicated. When Claude approaches/hits the 5-hour limit, it
schedules its next wake-up **past the reset window**, so the supervisor survives the
lockout while the detached process continues uninterrupted.

### Task E1: Runbook doc — detached launch, kickstart prompt, supervisor loop

**Files:**
- Create: `docs/campbell-wiki/campbell-ocr-run-runbook.md`

- [ ] **Step 1: Write the runbook**

````markdown
# Campbell OCR Run Runbook

## 1. One-time setup
```bash
source .venv/bin/activate
pip install -e ".[ocr]"          # installs mlx-vlm (Apple Silicon)
campbell-ocr --status --all      # sanity: prints 0/1443 done, complete=False
```

## 2. Pilot (chapters 1 + 2) — do this before the full run
```bash
campbell-ocr --chapters 1,2 --keep-page-images 2>&1 | tee raw/campbell-12e/pilot.log
campbell-ocr --status --chapters 1,2
```
Inspect `raw/campbell-12e/pages/ch01_*/` and `ch02_*/` for reading order, figure
crops, and captions. Re-tune parsing then `campbell-ocr --chapters 1,2 --reparse`
(seconds, no model).

## 3. Full detached run (survives terminal close + Claude limit)
```bash
nohup campbell-ocr --all >> raw/campbell-12e/run.log 2>&1 &
echo $! > raw/campbell-12e/run.pid
```
The process is independent of any Claude session. Progress at any time:
```bash
campbell-ocr --status --all
tail -n 5 raw/campbell-12e/run.log
```
Restart after a crash/reboot (idempotent — skips done pages):
```bash
nohup campbell-ocr --all >> raw/campbell-12e/run.log 2>&1 &
echo $! > raw/campbell-12e/run.pid
```

## 4. Claude supervisor kickstart prompt (paste into Claude Code)

> Supervise the Campbell OCR run to completion across usage-limit resets.
> Loop:
> 1. Run `campbell-ocr --status --all`. If `complete=True`, stop and report.
> 2. Check the process: `kill -0 $(cat raw/campbell-12e/run.pid) 2>/dev/null`.
>    If dead and not complete, relaunch:
>    `nohup campbell-ocr --all >> raw/campbell-12e/run.log 2>&1 & echo $! > raw/campbell-12e/run.pid`.
> 3. Note `done`/`total` and the delta since last check (detect a stalled process:
>    done unchanged across two checks while the process is alive → log tail, then
>    restart it).
> 4. Schedule the next wake-up:
>    - If far from the 5-hour limit: wake in ~20–30 min (the detached process does
>      the real work; frequent polling wastes tokens).
>    - If near/at the 5-hour limit: schedule the next wake **past the reset**
>      (e.g. ~5h10m out) so the loop resumes after the lockout clears. The OCR
>      process keeps running during the lockout.
> Continue until `complete=True`. Then run `campbell-ocr --status --all` once more
> and report total pages + any pages whose `raw_ocr/page_NNNN.txt` starts with
> `[ERROR]` (retry those with `campbell-ocr --pages N --force`).
````

- [ ] **Step 2: Commit**

```bash
git add docs/campbell-wiki/campbell-ocr-run-runbook.md
git commit -m "docs: campbell OCR run runbook with autonomous cross-limit supervisor"
```

### Task E2 (operational, not code): wire the supervisor in the live session

This step is performed by the operator/agent at run time, not in code:

- [ ] Start the detached full run (runbook §3).
- [ ] Paste the kickstart prompt (runbook §4) into Claude Code.
- [ ] The agent uses `ScheduleWakeup` for the self-paced loop: ~20–30 min delays
      normally; when approaching the 5-hour limit, a single long delay (~5h10m)
      that lands after the reset. Each wake re-runs the status/restart check.

---

## Phase F — Pilot run + acceptance (chapters 1 & 2)

### Task F1: Execute and validate the pilot

**Files:** none (operational verification, gates the full run)

- [ ] **Step 1: Install OCR extra**

Run: `source .venv/bin/activate && pip install -e ".[ocr]"`
Expected: mlx-vlm installs.

- [ ] **Step 2: Run the pilot**

Run: `campbell-ocr --chapters 1,2 --keep-page-images 2>&1 | tee raw/campbell-12e/pilot.log`
Expected: pages 51–92 OCR'd; `pages/ch01_*/page_0051.md` … `pages/ch02_*/page_0092.md` written; figures under `figures/`.

- [ ] **Step 3: Validate resume**

Kill mid-run (Ctrl-C), then rerun the same command.
Expected: already-done pages print `skip (done)`; no duplicate figures.

- [ ] **Step 4: Validate reparse (no model)**

Run: `campbell-ocr --chapters 1,2 --reparse`
Expected: completes in seconds, rewrites `.md` + figures from `raw_ocr/`, no model load.

- [ ] **Step 5: Manual spot check**

Open 3–4 pages (e.g. the Ch1 opener at 51, a figure-dense page, a multi-column page).
Confirm: reading order correct; figures cropped to the right regions; caption blocks
present; frontmatter `chapter`/`chapter_slug`/`pdf_page` correct.

- [ ] **Step 6: Record acceptance**

Append findings to `raw/campbell-12e/log.md` (quality notes, any OCR artifacts).
Decision gate: if quality is acceptable, proceed to the full run (Phase E §3).

- [ ] **Step 7: Commit pilot artifacts (optional — large)**

Per repo policy, raw OCR output may be git-ignored. If committing the pilot:
```bash
git add raw/campbell-12e/pages raw/campbell-12e/chapter_map.json raw/campbell-12e/index.md
git commit -m "data: Campbell ch1-2 OCR pilot output"
```
Otherwise add `raw/campbell-12e/` (or its `images/`, `figures/`, `raw_ocr/`) to
`.gitignore` and commit that instead.

---

## Phase G — Stage 2 consolidated concept-wiki build plan (doc)

### Task G1: Write the consolidated build-plan doc

**Files:**
- Create: `docs/campbell-wiki/campbell-concept-wiki-build-plan.md`

- [ ] **Step 1: Write the doc**

Consolidate `docs/campbell-wiki/concept-wiki-design.md`, `docs/calibration/usabo-calibration-wiki-design.md`,
and `docs/calibration/calibration-concept-wiki-design.md` into one build plan that:
- Defines the raw→wiki flow: raw layer `raw/campbell-12e/` (immutable, from Stage 1)
  → synthesized wiki `wiki/campbell-12e/` (agent-built; only wiki files under `wiki/`).
- Specifies `wiki/campbell-12e/` layout: flat shared `concepts/` and `entities/`
  (knowledge), per-chapter `chapters/<slug>.md` (reading/navigation), `overview.md`,
  `index.md`. Citations use `(ch6, page 142)`.
- Records the biobloom concept-page template from `concept-wiki-design.md` §5
  (core idea, mechanism, must-know facts, common misconceptions, diagnostic
  distractors, important figures, source anchors, USABO angles, related pages).
- Records the ingest / query / lint prompts adapted from
  `Mac-M5-Deepseek-OCR-2/docs/building-the-wiki.md` for biobloom (batch ingest,
  figure-opening guidance, query-with-citations, lint for contradictions/orphans).
- Links the calibration integration via `calibration-concept-wiki-design.md`.

- [ ] **Step 2: Commit**

```bash
git add docs/campbell-wiki/campbell-concept-wiki-build-plan.md
git commit -m "docs: consolidated Campbell concept-wiki Stage-2 build plan"
```

---

## Self-Review

**Spec coverage:**
- §3 remove embedded-text path → Task A1. ✓
- §3 chapter map from outline → Tasks B1, B2. ✓
- §4 raw/ reorg → Task A1 (moves + new tree under raw/campbell-12e/). ✓
- §5.1 chapter_map module → B1, B2. ✓
- §5.2 parse module (all ported fns) → C1–C5. ✓
- §5.3 shell (render/OCR/persist/crop/resume/reparse/scaffold/CLI) → D2–D5. ✓
- §6 page numbering/frontmatter/resume → D2 (4-digit, done-detection), C5 (frontmatter). ✓
- §7 CLI flags → D5 (`--chapters/--pages/--all/--reparse/--force/--status/--keep-page-images`). ✓
- §8 deps `[ocr]` extra → D1. ✓
- §9 tests (map/parse/pipeline) → B,C,D tests + F manual pilot. ✓
- §10 Stage 2 consolidation → Task G1. ✓
- §11 success criteria → F1 acceptance + status completion. ✓
- **User requirement: autonomous cross-5h-limit continuation → Phase E (detached process + supervisor loop + ScheduleWakeup wake past reset).** ✓

**Placeholder scan:** No "TBD"/"handle edge cases". The one deferred specific is the
mlx-vlm exact version pin (D1) — intentionally pinned after pilot validation, noted
inline. Task G1 describes doc content by pointing at exact source sections rather
than reproducing prose (acceptable for a doc-writing task).

**Type consistency:** `ChapterRange(number, title, slug, pdf_start, pdf_end)` used
consistently (B1, D2, D3, D4). `parse_grounding_to_crops(raw_text, page_num) ->
(md, crops, meta)` with `crops=[(fig_idx, box)]` consumed identically in D3 and D5.
`is_page_done`/`raw_ocr_path`/`ERROR_MARKER` consistent across D2/D4/D5. Figure path
`../../figures/page_NNNN_fig_K.png` consistent (C4 `_figure_block`, D3 crop names).
`build_frontmatter(source, pdf_page, title, chapter, chapter_slug, figures, headings)`
signature matches its call in D3.
````
