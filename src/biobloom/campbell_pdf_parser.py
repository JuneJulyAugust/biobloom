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
