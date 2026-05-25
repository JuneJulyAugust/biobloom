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
