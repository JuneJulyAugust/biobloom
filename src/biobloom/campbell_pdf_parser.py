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


_BOOK_PAGE_RE = re.compile(r'\b(\d{2,4})\b')
_FIGURE_RE = re.compile(r'Figure\s+\d+\.\d+')


def _extract_book_page(text: str, fallback: int) -> int:
    """Return first integer in [90, 999] in first 300 chars of page text, or fallback."""
    for match in _BOOK_PAGE_RE.finditer(text[:300]):
        n = int(match.group(1))
        if 90 <= n <= 999:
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
    """Strip trailing whitespace per line; collapse 2+ blank lines to 1."""
    lines = [line.rstrip() for line in raw.splitlines()]
    result: list[str] = []
    blank_run = 0
    for line in lines:
        if line == "":
            blank_run += 1
            if blank_run <= 1:
                result.append(line)
        else:
            blank_run = 0
            result.append(line)
    return "\n".join(result)
