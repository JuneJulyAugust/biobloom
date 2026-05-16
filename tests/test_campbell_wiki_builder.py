"""Unit tests for campbell_wiki_builder rendering functions."""

from __future__ import annotations

import pytest
import yaml

from biobloom.campbell_pdf_parser import ChapterData, ImageRef, PageData


def _make_page(
    book_page: int = 93,
    headings: list[str] | None = None,
    images: list[ImageRef] | None = None,
    body_text: str = "Cell biology intro text.\n\nSecond paragraph.",
) -> PageData:
    return PageData(
        source_id=f"campbell12e-ch06-page-{book_page:03d}",
        pdf_path="raw/Campbell_Biology_12e_Cell_Chapter06.pdf",
        pdf_page_index=book_page - 93,
        book_page=book_page,
        chapter="ch06",
        headings=headings if headings is not None else ["A Tour of the Cell"],
        body_text=body_text,
        images=images if images is not None else [],
    )


def _make_chapter(pages: list[PageData] | None = None) -> ChapterData:
    return ChapterData(
        chapter="ch06",
        title="A Tour of the Cell",
        pdf_path="raw/Campbell_Biology_12e_Cell_Chapter06.pdf",
        pages=pages if pages is not None else [_make_page(93), _make_page(94)],
    )


def _make_image(filename: str = "page-093-fig-000.png", caption: str = "") -> ImageRef:
    return ImageRef(filename=filename, width=100, height=100, caption=caption)


class TestRenderPageMd:
    def test_starts_with_yaml_frontmatter(self):
        from biobloom.campbell_wiki_builder import render_page_md
        md = render_page_md(_make_page())
        assert md.startswith("---\n")

    def test_frontmatter_contains_source_id(self):
        from biobloom.campbell_wiki_builder import render_page_md
        md = render_page_md(_make_page())
        parts = md.split("---\n", 2)
        meta = yaml.safe_load(parts[1])
        assert meta["source_id"] == "campbell12e-ch06-page-093"

    def test_frontmatter_contains_book_page(self):
        from biobloom.campbell_wiki_builder import render_page_md
        md = render_page_md(_make_page(94))
        meta = yaml.safe_load(md.split("---\n", 2)[1])
        assert meta["book_page"] == 94

    def test_frontmatter_contains_chapter(self):
        from biobloom.campbell_wiki_builder import render_page_md
        md = render_page_md(_make_page())
        meta = yaml.safe_load(md.split("---\n", 2)[1])
        assert meta["chapter"] == "ch06"

    def test_frontmatter_images_list(self):
        from biobloom.campbell_wiki_builder import render_page_md
        img = _make_image("page-093-fig-000.png")
        md = render_page_md(_make_page(images=[img]))
        meta = yaml.safe_load(md.split("---\n", 2)[1])
        assert meta["images"] == ["page-093-fig-000.png"]

    def test_page_heading(self):
        from biobloom.campbell_wiki_builder import render_page_md
        md = render_page_md(_make_page(93))
        assert "# Page 93" in md

    def test_body_text_present(self):
        from biobloom.campbell_wiki_builder import render_page_md
        md = render_page_md(_make_page())
        assert "Cell biology intro text." in md

    def test_image_link_uses_relative_images_path(self):
        from biobloom.campbell_wiki_builder import render_page_md
        img = _make_image("page-093-fig-000.png", caption="Fig 6.1")
        md = render_page_md(_make_page(images=[img]))
        assert "../images/page-093-fig-000.png" in md

    def test_no_figures_section_when_no_images(self):
        from biobloom.campbell_wiki_builder import render_page_md
        md = render_page_md(_make_page(images=[]))
        assert "## Figures" not in md


class TestRenderPageHtml:
    def test_is_valid_html_document(self):
        from biobloom.campbell_wiki_builder import render_page_html
        html = render_page_html(_make_page())
        assert "<!DOCTYPE html>" in html
        assert "<html" in html
        assert "</html>" in html

    def test_has_source_metadata_aside(self):
        from biobloom.campbell_wiki_builder import render_page_html
        html = render_page_html(_make_page())
        assert "<aside>" in html
        assert "campbell12e-ch06-page-093" in html

    def test_metadata_contains_book_page(self):
        from biobloom.campbell_wiki_builder import render_page_html
        html = render_page_html(_make_page(94))
        assert "94" in html

    def test_body_text_in_paragraphs(self):
        from biobloom.campbell_wiki_builder import render_page_html
        html = render_page_html(_make_page())
        assert "<p>" in html
        assert "Cell biology intro text." in html

    def test_figure_img_tag(self):
        from biobloom.campbell_wiki_builder import render_page_html
        img = _make_image("page-093-fig-000.png", caption="A figure caption")
        html = render_page_html(_make_page(images=[img]))
        assert '<img src="../images/page-093-fig-000.png"' in html
        assert "<figcaption>A figure caption</figcaption>" in html

    def test_figure_uses_filename_as_figcaption_when_no_caption(self):
        from biobloom.campbell_wiki_builder import render_page_html
        img = _make_image("page-093-fig-000.png", caption="")
        html = render_page_html(_make_page(images=[img]))
        assert "<figcaption>page-093-fig-000.png</figcaption>" in html

    def test_has_inline_css_style_tag(self):
        from biobloom.campbell_wiki_builder import render_page_html
        html = render_page_html(_make_page())
        assert "<style>" in html

    def test_escapes_special_chars_in_headings(self):
        from biobloom.campbell_wiki_builder import render_page_html
        page = _make_page(headings=["Heat & Mass <Transfer>"])
        html = render_page_html(page)
        assert "Heat &amp; Mass &lt;Transfer&gt;" in html

    def test_no_figures_section_when_no_images(self):
        from biobloom.campbell_wiki_builder import render_page_html
        html = render_page_html(_make_page(images=[]))
        assert 'class="figures"' not in html
