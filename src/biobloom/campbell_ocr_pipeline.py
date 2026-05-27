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


def raw_ocr_path(output_dir: Path, page: int) -> Path:
    return Path(output_dir) / "raw_ocr" / f"page_{page:04d}.txt"


def is_page_done(output_dir: Path, page: int) -> bool:
    p = raw_ocr_path(output_dir, page)
    if not p.exists():
        return False
    head = p.read_text(encoding="utf-8")[: len(ERROR_MARKER)]
    return head != ERROR_MARKER


def _chapter_for_page(pdf_page: int, ranges: list[ChapterRange]) -> ChapterRange | None:
    for r in ranges:
        if r.pdf_start <= pdf_page <= r.pdf_end:
            return r
    return None


def page_md_dest(output_dir: Path, book_page: int, slug: str) -> Path:
    return Path(output_dir) / "pages" / slug / f"page_{book_page:04d}.md"


# append to src/biobloom/campbell_ocr_pipeline.py
def _crop_and_save(page_image, img_w, img_h, box, out_path, pad=5):
    x1, y1, x2, y2 = box
    # The model occasionally emits an inverted box (x2<x1 or y2<y1); normalize so
    # PIL.crop never gets right<left. Clamp to >=1px so a crop always succeeds.
    x1, x2 = sorted((x1, x2))
    y1, y2 = sorted((y1, y2))
    px1 = max(0, int(x1 / 1000.0 * img_w) - pad)
    py1 = max(0, int(y1 / 1000.0 * img_h) - pad)
    px2 = min(img_w, int(x2 / 1000.0 * img_w) + pad)
    py2 = min(img_h, int(y2 / 1000.0 * img_h) + pad)
    px2 = max(px2, px1 + 1)
    py2 = max(py2, py1 + 1)
    page_image.crop((px1, py1, px2, py2)).save(str(out_path), "PNG")


def write_page_from_raw(
    output_dir: Path, pdf_page: int, book_page: int, ranges: list[ChapterRange],
    page_image_path: Path, source_name: str, title_banner: str | None,
) -> Path:
    """Build page .md + cropped figures from the saved raw OCR text. Pure of the
    model (the figure-title banner, if any, is passed in already-OCR'd).

    Files are keyed by book_page; chapter membership is resolved by pdf_page
    (the chapter map ranges are in PDF pages)."""
    from PIL import Image

    output_dir = Path(output_dir)
    raw_text = raw_ocr_path(output_dir, book_page).read_text(encoding="utf-8")
    clean_md, crops, meta = parse_grounding_to_crops(raw_text, book_page)

    figures_dir = output_dir / "figures"
    figures_dir.mkdir(parents=True, exist_ok=True)
    figure_names: list[str] = []
    with Image.open(page_image_path) as im:
        img_w, img_h = im.size
        for fig_idx, box in crops:
            name = f"page_{book_page:04d}_fig_{fig_idx}.png"
            _crop_and_save(im, img_w, img_h, box, figures_dir / name)
            figure_names.append(name)

    if title_banner:
        clean_md = f"# {title_banner}\n\n{clean_md}"

    r = _chapter_for_page(pdf_page, ranges)
    chapter = f"{r.number} — {r.title}" if r else None
    slug = r.slug if r else "frontmatter"
    cslug = r.slug if r else None
    title = title_banner or (meta["headings"][0] if meta["headings"] else f"Page {book_page}")
    fm = build_frontmatter(
        source=source_name, book_page=book_page, pdf_page=pdf_page, title=title,
        chapter=chapter, chapter_slug=cslug,
        figures=figure_names, headings=meta["headings"],
    )

    dest = page_md_dest(output_dir, book_page, slug)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(f"{fm}\n\n{clean_md}".strip() + "\n", encoding="utf-8")
    return dest


# append to src/biobloom/campbell_ocr_pipeline.py
def status_report(output_dir: Path, ranges: list[ChapterRange], chapters: list[int], offset: int) -> dict:
    by_num = {c.number: c for c in ranges}
    per_chapter: dict[int, dict] = {}
    total = done = 0
    for n in chapters:
        c = by_num[n]
        pages = range(c.pdf_start, c.pdf_end + 1)
        d = sum(1 for p in pages if is_page_done(output_dir, p - offset))
        t = c.pdf_end - c.pdf_start + 1
        per_chapter[n] = {"done": d, "total": t}
        total += t
        done += d
    return {"done": done, "total": total, "complete": done >= total, "per_chapter": per_chapter}


# append to src/biobloom/campbell_ocr_pipeline.py
WIKI_SCHEMA = """\
# Wiki Schema — Campbell Biology 12e (raw source layer)

This directory is the **immutable raw source layer** for an LLM-built concept wiki.
Do NOT edit anything here. The synthesized wiki lives in `wiki/campbell-12e/`.
See `docs/campbell-wiki/campbell-concept-wiki-build-plan.md` for the ingest/query/lint process and
the biobloom concept-page templates (core idea, mechanism, must-know facts, common
misconceptions, diagnostic distractors, important figures, source anchors, USABO
angles, related pages).

Layout (NNNN is the printed BOOK page = pdf_page - offset):
- `pages/<chapter-slug>/page_NNNN.md` — one transcribed page, named by BOOK page;
  YAML frontmatter has book_page (primary id) and pdf_page (provenance), plus
  source, chapter, chapter_slug, title, figure_count, figures, headings.
- `figures/page_NNNN_fig_K.png` — cropped figures, book-page-keyed (flat, globally unique).
- `raw_ocr/page_NNNN.txt` — raw model output, book-page-keyed (provenance; enables re-parsing).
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
                    pages: list[int], offset: int) -> None:
    import json

    output_dir = Path(output_dir)
    (output_dir / "chapter_map.json").write_text(
        json.dumps([r.__dict__ for r in ranges], indent=2), encoding="utf-8"
    )
    schema = output_dir / "CLAUDE.md"
    if not schema.exists():
        schema.write_text(WIKI_SCHEMA, encoding="utf-8")
    done = sum(1 for p in pages if is_page_done(output_dir, p - offset))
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
    offset = args.book_page_offset
    (output_dir / "raw_ocr").mkdir(parents=True, exist_ok=True)
    ranges = load_chapter_map(args.pdf_path)
    pages = _select_pages(args, ranges)
    source_name = Path(args.pdf_path).name

    if args.status:
        chapters = sorted({(_chapter_for_page(p, ranges).number) for p in pages
                           if _chapter_for_page(p, ranges)})
        rep = status_report(output_dir, ranges, chapters, offset)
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
            book_page = pdf_page - offset
            if args.resume and not args.force and not args.reparse and is_page_done(output_dir, book_page):
                print(f"page {pdf_page}: skip (done)")
                continue

            page_png = images_dir / f"page_{pdf_page:04d}.png"
            try:
                _render_page_image(doc, pdf_page, args.dpi, page_png)

                if not args.reparse:
                    raw_text = _ocr_page(model, processor, page_png, args)
                    raw_ocr_path(output_dir, book_page).write_text(raw_text, encoding="utf-8")

                clean_preview, _, _ = parse_grounding_to_crops(
                    raw_ocr_path(output_dir, book_page).read_text(encoding="utf-8"), book_page
                )
                banner = None
                if not args.reparse:
                    banner = parse_figure_title(
                        _ocr_title_strip(model, processor, page_png), clean_preview
                    )
                write_page_from_raw(
                    output_dir=output_dir, pdf_page=pdf_page, book_page=book_page, ranges=ranges,
                    page_image_path=page_png, source_name=source_name, title_banner=banner,
                )
                print(f"page {pdf_page}: done")
            except Exception as e:  # isolate per-page failure; allow later --force retry
                raw_ocr_path(output_dir, book_page).write_text(
                    f"{ERROR_MARKER} page {pdf_page}: {e}", encoding="utf-8"
                )
                print(f"page {pdf_page}: ERROR {e}", file=sys.stderr)
            finally:
                if not args.keep_page_images:
                    page_png.unlink(missing_ok=True)
                if model is not None:
                    import mlx.core as mx
                    # mx.clear_cache replaced the deprecated mx.metal.clear_cache.
                    clear = getattr(mx, "clear_cache", None) or mx.metal.clear_cache
                    clear()

    _write_scaffold(output_dir, source_name, ranges, pages, offset)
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
    p.add_argument("--book-page-offset", type=int, default=49,
                   help="book_page = pdf_page - offset (Campbell 12e: 49)")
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
