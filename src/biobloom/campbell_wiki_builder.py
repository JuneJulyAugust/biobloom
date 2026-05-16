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


def main() -> None:
    """CLI entry point for Campbell PDF wiki extraction."""
    pass
