# tests/test_campbell_ocr_parse.py
from biobloom.campbell_ocr_parse import parse_elements, _clean_inline

SAMPLE = (
    "<|ref|>title<|/ref|><|det|>[[100, 80, 900, 130]]<|/det|>"
    "# A Tour of the Cell\n"
    "<|ref|>text<|/ref|><|det|>[[100, 200, 480, 600]]<|/det|>"
    "Cells are the basic unit of life.\n"
    "<|ref|>image<|/ref|><|det|>[[520, 200, 900, 560]]<|/det|>"
)


def test_parse_elements_counts_and_types():
    els = parse_elements(SAMPLE)
    assert [e["type"] for e in els] == ["title", "text", "image"]


def test_parse_elements_coords():
    els = parse_elements(SAMPLE)
    assert els[2]["coords"] == [[520, 200, 900, 560]]


def test_parse_elements_content_text():
    els = parse_elements(SAMPLE)
    assert "basic unit of life" in els[1]["content"]


def test_clean_inline_strips_tags():
    assert _clean_inline("<|ref|>text<|/ref|><|det|>[[1,2,3,4]]<|/det|>hi") == "hi"
