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
        yaml.dump(frontmatter, default_flow_style=False, allow_unicode=True, sort_keys=False).rstrip(),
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
        headings_str = ("; ".join(page.headings[:2]) or "—").replace("|", "\\|")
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


def build_wiki(
    chapter_data: ChapterData,
    output_dir: Path,
    fmt: str,
) -> dict[str, int]:
    """Write all wiki files for one chapter and update the book-level index.

    The book-level index at output_dir/index.{fmt} is overwritten each call
    with only this chapter. For multi-chapter builds, call with all chapters
    at once or manage the book index separately.
    """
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
        help="Output format: md or html",
    )
    parser.add_argument(
        "--output-dir", default=None,
        help="Output root dir (default: output/campbell-12e-md or output/campbell-12e-html)",
    )
    parser.add_argument(
        "--image-min-pixels", type=int, default=5000, dest="image_min_pixels",
        help="Min width*height pixel count for images to keep (default: 5000)",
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
        image_min_size=args.image_min_pixels,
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
