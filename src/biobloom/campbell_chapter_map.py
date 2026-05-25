"""Derive Campbell chapter -> PDF page ranges from the PDF outline (bookmarks)."""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path
from typing import Union

# A chapter start: an integer (optionally with .subparts, as ch29 appears only as
# "29.1 ...") followed by the title. Concept entries ("Concept 6.1 ...") start with
# a word, not a digit, so they don't match.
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
    # Dedupe by chapter number, keeping the lowest-page occurrence (chapter start).
    # This collapses "29.1"/"29.2"/... section bookmarks to a single ch29 start.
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
