# tests/test_campbell_ocr_pipeline.py
from pathlib import Path
from biobloom.campbell_ocr_pipeline import (
    raw_ocr_path, is_page_done, page_md_dest, ERROR_MARKER,
)
from biobloom.campbell_chapter_map import ChapterRange


def test_raw_ocr_path_is_4_digit(tmp_path):
    assert raw_ocr_path(tmp_path, 51).name == "page_0051.txt"


def test_is_page_done_false_when_missing(tmp_path):
    assert is_page_done(tmp_path, 51) is False


def test_is_page_done_true_when_present_and_clean(tmp_path):
    (tmp_path / "raw_ocr").mkdir()
    raw_ocr_path(tmp_path, 51).write_text("some grounding text", encoding="utf-8")
    assert is_page_done(tmp_path, 51) is True


def test_is_page_done_false_when_error_marker(tmp_path):
    (tmp_path / "raw_ocr").mkdir()
    raw_ocr_path(tmp_path, 51).write_text(ERROR_MARKER + " boom", encoding="utf-8")
    assert is_page_done(tmp_path, 51) is False


def test_page_md_dest_groups_by_chapter_slug(tmp_path):
    ranges = [ChapterRange(6, "A Tour of the Cell", "ch06_a_tour_of_the_cell", 142, 165)]
    dest = page_md_dest(tmp_path, 150, ranges)
    assert dest == tmp_path / "pages" / "ch06_a_tour_of_the_cell" / "page_0150.md"
