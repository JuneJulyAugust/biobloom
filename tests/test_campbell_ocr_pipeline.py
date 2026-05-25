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
    dest = page_md_dest(tmp_path, 101, "ch06_a_tour_of_the_cell")
    assert dest == tmp_path / "pages" / "ch06_a_tour_of_the_cell" / "page_0101.md"


# append to tests/test_campbell_ocr_pipeline.py
import pytest
from biobloom.campbell_ocr_pipeline import write_page_from_raw
from biobloom.campbell_chapter_map import ChapterRange

PIL = pytest.importorskip("PIL.Image")


def _make_page_png(path, w=1000, h=1000):
    from PIL import Image
    Image.new("RGB", (w, h), (255, 255, 255)).save(path)


def test_write_page_from_raw_emits_md_and_figure(tmp_path):
    out = tmp_path
    (out / "raw_ocr").mkdir()
    (out / "figures").mkdir()
    raw = (
        "<|ref|>sub_title<|/ref|><|det|>[[100, 80, 900, 130]]<|/det|>## The Cell\n"
        "<|ref|>image<|/ref|><|det|>[[100, 200, 500, 600]]<|/det|>"
    )
    raw_ocr_file = raw_ocr_path(out, 93)  # raw_ocr keyed by BOOK page
    raw_ocr_file.write_text(raw, encoding="utf-8")
    page_png = tmp_path / "page_0142.png"
    _make_page_png(page_png)

    ranges = [ChapterRange(6, "A Tour of the Cell", "ch06_a_tour_of_the_cell", 142, 165)]
    md_path = write_page_from_raw(
        output_dir=out, pdf_page=142, book_page=93, ranges=ranges,
        page_image_path=page_png, source_name="Campbell_Biology_12e.pdf",
        title_banner=None,
    )

    assert md_path.exists()
    text = md_path.read_text(encoding="utf-8")
    assert "book_page: 93" in text
    assert "pdf_page: 142" in text
    assert "chapter_slug: ch06_a_tour_of_the_cell" in text
    assert "## The Cell" in text
    assert (out / "figures" / "page_0093_fig_1.png").exists()


# append to tests/test_campbell_ocr_pipeline.py
from biobloom.campbell_ocr_pipeline import status_report


def test_status_report_counts_done_pages(tmp_path):
    (tmp_path / "raw_ocr").mkdir()
    ranges = [ChapterRange(1, "Evo", "ch01_evo", 51, 53)]  # pages 51,52,53
    raw_ocr_path(tmp_path, 51).write_text("ok", encoding="utf-8")
    raw_ocr_path(tmp_path, 52).write_text("ok", encoding="utf-8")
    rep = status_report(tmp_path, ranges, [1], offset=0)
    assert rep["total"] == 3
    assert rep["done"] == 2
    assert rep["complete"] is False
    assert rep["per_chapter"][1] == {"done": 2, "total": 3}


def test_status_report_complete(tmp_path):
    (tmp_path / "raw_ocr").mkdir()
    ranges = [ChapterRange(1, "Evo", "ch01_evo", 51, 52)]
    raw_ocr_path(tmp_path, 51).write_text("ok", encoding="utf-8")
    raw_ocr_path(tmp_path, 52).write_text("ok", encoding="utf-8")
    rep = status_report(tmp_path, ranges, [1], offset=0)
    assert rep["complete"] is True


def test_crop_and_save_handles_inverted_box(tmp_path):
    # The model sometimes emits x2<x1 / y2<y1; _crop_and_save must not raise.
    from PIL import Image
    from biobloom.campbell_ocr_pipeline import _crop_and_save

    img = Image.new("RGB", (1000, 1000), (255, 255, 255))
    out = tmp_path / "fig.png"
    _crop_and_save(img, 1000, 1000, [800, 600, 200, 100], out)  # right<left, bottom<top
    assert out.exists()
