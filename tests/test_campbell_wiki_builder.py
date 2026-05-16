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


class TestRenderChapterIndex:
    def test_md_has_chapter_title(self):
        from biobloom.campbell_wiki_builder import render_chapter_index_md
        md = render_chapter_index_md(_make_chapter())
        assert "A Tour of the Cell" in md

    def test_md_has_table_header_row(self):
        from biobloom.campbell_wiki_builder import render_chapter_index_md
        md = render_chapter_index_md(_make_chapter())
        assert "| Book Page |" in md

    def test_md_has_separator_row(self):
        from biobloom.campbell_wiki_builder import render_chapter_index_md
        md = render_chapter_index_md(_make_chapter())
        assert "| --------- |" in md

    def test_md_has_page_links(self):
        from biobloom.campbell_wiki_builder import render_chapter_index_md
        md = render_chapter_index_md(_make_chapter())
        assert "page-093" in md
        assert "page-094" in md

    def test_md_links_use_md_extension(self):
        from biobloom.campbell_wiki_builder import render_chapter_index_md
        md = render_chapter_index_md(_make_chapter())
        assert ".md)" in md

    def test_html_has_table_element(self):
        from biobloom.campbell_wiki_builder import render_chapter_index_html
        html = render_chapter_index_html(_make_chapter())
        assert "<table>" in html

    def test_html_has_page_links(self):
        from biobloom.campbell_wiki_builder import render_chapter_index_html
        html = render_chapter_index_html(_make_chapter())
        assert "page-093" in html

    def test_html_links_use_html_extension(self):
        from biobloom.campbell_wiki_builder import render_chapter_index_html
        html = render_chapter_index_html(_make_chapter())
        assert ".html" in html

    def test_html_has_image_count(self):
        from biobloom.campbell_wiki_builder import render_chapter_index_html
        img = _make_image()
        chapter = _make_chapter(pages=[_make_page(93, images=[img])])
        html = render_chapter_index_html(chapter)
        assert ">1<" in html  # image count cell

    def test_md_escapes_pipe_in_heading(self):
        from biobloom.campbell_wiki_builder import render_chapter_index_md
        page = _make_page(headings=["Prokaryotes | Bacteria"])
        md = render_chapter_index_md(_make_chapter(pages=[page]))
        # pipe in heading must not break the table column structure
        assert "Prokaryotes \\| Bacteria" in md


class TestRenderBookIndex:
    def test_md_has_book_title(self):
        from biobloom.campbell_wiki_builder import render_book_index_md
        md = render_book_index_md([_make_chapter()])
        assert "Campbell Biology" in md

    def test_md_has_chapter_id(self):
        from biobloom.campbell_wiki_builder import render_book_index_md
        md = render_book_index_md([_make_chapter()])
        assert "ch06" in md

    def test_md_chapter_link_uses_md_extension(self):
        from biobloom.campbell_wiki_builder import render_book_index_md
        md = render_book_index_md([_make_chapter()])
        assert "ch06/index.md" in md

    def test_md_has_page_range(self):
        from biobloom.campbell_wiki_builder import render_book_index_md
        md = render_book_index_md([_make_chapter()])
        assert "93" in md
        assert "94" in md

    def test_html_chapter_link_uses_html_extension(self):
        from biobloom.campbell_wiki_builder import render_book_index_html
        html = render_book_index_html([_make_chapter()])
        assert "ch06/index.html" in html

    def test_html_has_chapter_title(self):
        from biobloom.campbell_wiki_builder import render_book_index_html
        html = render_book_index_html([_make_chapter()])
        assert "A Tour of the Cell" in html


class TestBuildWiki:
    def test_creates_pages_directory(self, tmp_path):
        from biobloom.campbell_wiki_builder import build_wiki
        chapter = _make_chapter()
        build_wiki(chapter, tmp_path, "md")
        assert (tmp_path / "ch06" / "pages").is_dir()

    def test_writes_per_page_files(self, tmp_path):
        from biobloom.campbell_wiki_builder import build_wiki
        chapter = _make_chapter()
        result = build_wiki(chapter, tmp_path, "md")
        assert (tmp_path / "ch06" / "pages" / "page-093.md").exists()
        assert (tmp_path / "ch06" / "pages" / "page-094.md").exists()
        assert result["pages_written"] == 2

    def test_writes_chapter_index_md(self, tmp_path):
        from biobloom.campbell_wiki_builder import build_wiki
        build_wiki(_make_chapter(), tmp_path, "md")
        assert (tmp_path / "ch06" / "index.md").exists()

    def test_writes_book_index_md(self, tmp_path):
        from biobloom.campbell_wiki_builder import build_wiki
        build_wiki(_make_chapter(), tmp_path, "md")
        assert (tmp_path / "index.md").exists()

    def test_html_format_uses_html_extension(self, tmp_path):
        from biobloom.campbell_wiki_builder import build_wiki
        build_wiki(_make_chapter(), tmp_path, "html")
        assert (tmp_path / "ch06" / "pages" / "page-093.html").exists()
        assert (tmp_path / "ch06" / "index.html").exists()
        assert (tmp_path / "index.html").exists()

    def test_page_file_content_matches_render(self, tmp_path):
        from biobloom.campbell_wiki_builder import build_wiki, render_page_md
        page = _make_page(93)
        chapter = _make_chapter(pages=[page])
        build_wiki(chapter, tmp_path, "md")
        written = (tmp_path / "ch06" / "pages" / "page-093.md").read_text()
        assert written == render_page_md(page)


class TestMain:
    def test_help_exits_zero(self):
        from biobloom.campbell_wiki_builder import main
        import pytest
        with pytest.raises(SystemExit) as exc:
            main(["--help"])
        assert exc.value.code == 0

    def test_format_choices_reject_invalid(self):
        from biobloom.campbell_wiki_builder import main
        import pytest
        with pytest.raises(SystemExit) as exc:
            main(["--pdf-path", "x.pdf", "--chapter", "ch06", "--format", "pdf"])
        assert exc.value.code != 0

    def test_missing_required_args_exits_nonzero(self):
        from biobloom.campbell_wiki_builder import main
        import pytest
        with pytest.raises(SystemExit) as exc:
            main([])
        assert exc.value.code != 0
