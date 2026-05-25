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
