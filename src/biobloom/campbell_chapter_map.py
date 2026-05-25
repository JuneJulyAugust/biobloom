"""Derive Campbell chapter -> PDF page ranges from the PDF outline (bookmarks)."""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path
from typing import Union

_CHAPTER_TITLE_RE = re.compile(r"^\s*(\d+)\s+(\S.*)$")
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
    starts: list[tuple[int, str, int]] = []
    backmatter_pages: list[int] = []
    for _level, title, page in toc:
        m = _CHAPTER_TITLE_RE.match(title)
        if m:
            starts.append((int(m.group(1)), m.group(2).strip(), page))
        elif _BACKMATTER_RE.match(title):
            backmatter_pages.append(page)

    starts.sort(key=lambda t: t[2])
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
