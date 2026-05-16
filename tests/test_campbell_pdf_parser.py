"""Unit tests for campbell_pdf_parser pure helper functions."""

from __future__ import annotations

import pytest

from biobloom.campbell_pdf_parser import (
    ChapterData,
    ImageRef,
    PageData,
    _clean_body_text,
    _extract_book_page,
    _extract_headings,
    _find_figure_captions,
)


class TestExtractBookPage:
    def test_leading_number(self):
        assert _extract_book_page("93\nFigure 6.1 The cell", fallback=1) == 93

    def test_leading_number_with_space(self):
        assert _extract_book_page("94 \nUNIT TWO  The Cell", fallback=1) == 94

    def test_number_in_first_line_after_text(self):
        # "  CHAPTER 6  A Tour of the Cell  95 . Figure 6.3..."
        # Chapter number 6 is < 90; page number 95 is first match >= 90
        assert _extract_book_page("  CHAPTER 6  A Tour of the Cell  95 . Figure", fallback=1) == 95

    def test_fallback_when_no_match(self):
        assert _extract_book_page("CHAPTER 6  A Tour of the Cell", fallback=7) == 7

    def test_ignores_chapter_number_below_90(self):
        # "6" alone should not match; 96 should be returned
        assert _extract_book_page("6\n96\nsome text", fallback=1) == 96

    def test_ignores_year_numbers_above_999(self):
        # years like 2024 must not be mistaken for page numbers
        assert _extract_book_page("2024 some copyright text\n105\nmore", fallback=1) == 105

    def test_fallback_when_only_year_number(self):
        assert _extract_book_page("Copyright 2024", fallback=42) == 42


class TestExtractHeadings:
    def test_filters_by_font_size(self):
        text_dict = {
            "blocks": [
                {
                    "type": 0,
                    "lines": [
                        {"spans": [{"text": "Section Title", "size": 17.0}]},
                        {"spans": [{"text": "body text here", "size": 11.0}]},
                    ],
                }
            ]
        }
        assert _extract_headings(text_dict) == ["Section Title"]

    def test_threshold_at_14(self):
        text_dict = {
            "blocks": [
                {
                    "type": 0,
                    "lines": [
                        {"spans": [{"text": "Just Passes", "size": 14.0}]},
                        {"spans": [{"text": "Just Fails", "size": 13.9}]},
                    ],
                }
            ]
        }
        assert _extract_headings(text_dict) == ["Just Passes"]

    def test_deduplicates(self):
        text_dict = {
            "blocks": [
                {
                    "type": 0,
                    "lines": [
                        {"spans": [{"text": "Heading", "size": 15.0}]},
                        {"spans": [{"text": "Heading", "size": 15.0}]},
                    ],
                }
            ]
        }
        assert _extract_headings(text_dict) == ["Heading"]

    def test_skips_short_text(self):
        text_dict = {
            "blocks": [
                {"type": 0, "lines": [{"spans": [{"text": "Hi", "size": 16.0}]}]}
            ]
        }
        assert _extract_headings(text_dict) == []

    def test_skips_non_text_blocks(self):
        text_dict = {"blocks": [{"type": 1}]}  # type 1 = image block
        assert _extract_headings(text_dict) == []

    def test_empty_dict(self):
        assert _extract_headings({}) == []


class TestFindFigureCaptions:
    def test_finds_figure_refs(self):
        text = "Some body text\nFigure 6.3 Exploring Microscopy\nMore text"
        assert _find_figure_captions(text) == ["Figure 6.3 Exploring Microscopy"]

    def test_finds_multiple_figures(self):
        text = "Figure 6.1 The cell\nsome text\nFigure 6.2 Scale bar"
        captions = _find_figure_captions(text)
        assert len(captions) == 2
        assert captions[0] == "Figure 6.1 The cell"
        assert captions[1] == "Figure 6.2 Scale bar"

    def test_empty_when_no_figures(self):
        assert _find_figure_captions("No figures here.") == []

    def test_strips_leading_whitespace(self):
        text = "   Figure 6.5 Some diagram"
        captions = _find_figure_captions(text)
        assert captions == ["Figure 6.5 Some diagram"]


class TestCleanBodyText:
    def test_strips_trailing_whitespace(self):
        raw = "line one   \nline two  \n"
        lines = _clean_body_text(raw).splitlines()
        assert lines[0] == "line one"
        assert lines[1] == "line two"

    def test_collapses_excess_blank_lines(self):
        raw = "para one\n\n\n\n\npara two"
        result = _clean_body_text(raw)
        assert "\n\n\n" not in result

    def test_preserves_two_blank_lines(self):
        raw = "para one\n\n\npara two"
        result = _clean_body_text(raw)
        # 3 newlines (2 blank lines) should reduce to 2 newlines (1 blank line)
        assert "para one\n\npara two" in result

    def test_non_blank_lines_preserved(self):
        raw = "line one\nline two\nline three"
        result = _clean_body_text(raw)
        assert result == "line one\nline two\nline three"
