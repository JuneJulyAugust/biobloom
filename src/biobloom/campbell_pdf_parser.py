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

    pages: list[PageData] = []

    with fitz.open(str(pdf_path)) as doc:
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
                        # Caption matched by appearance order — may mis-align if
                        # a filtered/broken image precedes a captioned figure.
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
