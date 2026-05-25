from biobloom.campbell_chapter_map import build_chapter_map, ChapterRange


def _toc():
    # (level, title, 1-based pdf page) — mimics fitz doc.get_toc()
    return [
        (1, "Detailed Contents", 35),
        (1, "1 Evolution, the Themes of Biology, and Scientific Inquiry", 51),
        (2, "Concept 1.1 ...", 52),
        (1, "Unit 1 The Chemistry of Life", 76),
        (2, "2 The Chemical Context of Life", 77),
        (3, "3 Water and Life", 93),
        (1, "6 A Tour of the Cell", 142),
        (1, "Appendix A", 1480),
    ]


def test_chapter_starts_detected_in_order():
    chapters = build_chapter_map(_toc(), total_pages=1493)
    nums = [c.number for c in chapters]
    assert nums == [1, 2, 3, 6]


def test_chapter_one_starts_at_pdf_page_51():
    ch1 = build_chapter_map(_toc(), total_pages=1493)[0]
    assert ch1.number == 1
    assert ch1.pdf_start == 51
    assert ch1.pdf_end == 76  # page before chapter 2


def test_ranges_are_contiguous():
    chapters = build_chapter_map(_toc(), total_pages=1493)
    by_num = {c.number: c for c in chapters}
    assert by_num[2].pdf_start == 77 and by_num[2].pdf_end == 92
    assert by_num[3].pdf_start == 93 and by_num[3].pdf_end == 141


def test_last_chapter_ends_before_appendix():
    ch6 = build_chapter_map(_toc(), total_pages=1493)[-1]
    assert ch6.number == 6
    assert ch6.pdf_end == 1479  # Appendix A at 1480 minus 1


def test_slug_format():
    ch1 = build_chapter_map(_toc(), total_pages=1493)[0]
    assert ch1.slug.startswith("ch01_evolution")
