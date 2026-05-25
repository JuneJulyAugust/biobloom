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


# append to tests/test_campbell_ocr_parse.py
from biobloom.campbell_ocr_parse import merge_figures


def test_merge_unions_touching_image_fragments():
    els = [
        {"type": "image", "coords": [[100, 100, 300, 300]]},
        {"type": "image", "coords": [[295, 100, 500, 300]]},  # touches the first
        {"type": "text", "coords": [[100, 700, 900, 780]]},
    ]
    crops, absorbed = merge_figures(els)
    assert absorbed == set()
    assert len(crops) == 1          # two fragments merged into one figure
    _, box = crops[0]
    assert box == [100, 100, 500, 300]


def test_merge_keeps_separate_distant_images():
    els = [
        {"type": "image", "coords": [[100, 100, 300, 300]]},
        {"type": "image", "coords": [[600, 600, 800, 800]]},
    ]
    crops, _ = merge_figures(els)
    assert len(crops) == 2


# append to tests/test_campbell_ocr_parse.py
from biobloom.campbell_ocr_parse import detect_uncovered_figure


def test_no_uncovered_figure_on_plain_text_page():
    els = [
        {"type": "text", "coords": [[100, 100, 900, 200]]},
        {"type": "text", "coords": [[100, 220, 900, 320]]},
    ]
    assert detect_uncovered_figure(els) is None


def test_uncovered_figure_returns_box_when_central_void_flanked():
    # Label content on the far left and far right with a large empty middle band.
    els = [
        {"type": "text", "coords": [[10, 200, 60, 800]]},    # left labels
        {"type": "text", "coords": [[940, 200, 990, 800]]},  # right labels
        {"type": "image", "coords": [[0, 850, 1000, 980]]},  # bottom panel row
    ]
    box = detect_uncovered_figure(els)
    assert box is not None
    assert box[0] >= 0 and box[2] <= 1000 and box[3] > box[1]
