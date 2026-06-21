import json
from pathlib import Path
import re

from biobloom.usabo_question_wiki import generate_question_pages


EXAM_SECTION_HEADING_RE = re.compile(
    r"(?m)^## [A-Z][A-Z0-9 &,/%()'’.-]+\([0-9]+%, [0-9]+ questions\)\s*$"
)


def test_generate_question_pages_writes_full_text_question_page(tmp_path):
    corpus_root = tmp_path / "raw" / "markdown"
    year_dir = corpus_root / "2024"
    image_dir = year_dir / "images"
    image_dir.mkdir(parents=True)
    (image_dir / "q1.png").write_bytes(b"image")
    (year_dir / "2024_OpenExam.md").write_text(
        """# Exam

### 1. First question with figure

![Figure](images/q1.png)

- [ ] **A.** Alpha
- [ ] **B.** Beta
- [ ] **C.** Gamma
- [ ] **D.** Delta
- [ ] **E.** Epsilon

## Answer Key

| Question | Answer |
| --- | --- |
| 1 | A |
""",
        encoding="utf-8",
    )
    (year_dir / "answer_key.json").write_text(json.dumps({"1": "A"}), encoding="utf-8")

    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    result = generate_question_pages(corpus_root, wiki_root)

    assert result == {"year_count": 1, "question_count": 1}
    page = wiki_root / "questions" / "2024" / "Q01.md"
    text = page.read_text(encoding="utf-8")
    assert "# 2024-Q01" in text
    assert "content_policy: private_full_text_allowed" in text
    assert "include_full_text: true" in text
    assert "answer_key: A" in text
    assert "answer_key_status: normal" in text
    assert "### 1. First question with figure" in text
    assert "../../../../raw/usabo-open-exam/markdown/2024/images/q1.png" in text
    assert "## Answer Key" not in text


def test_generate_question_pages_keeps_shared_group_stems_with_each_question(tmp_path):
    corpus_root = tmp_path / "raw" / "markdown"
    year_dir = corpus_root / "2018"
    year_dir.mkdir(parents=True)
    (year_dir / "2018_OpenExam.md").write_text(
        """# Exam

### 20. Previous standalone question

- [ ] **A.** Alpha
- [ ] **B.** Beta
- [ ] **C.** Gamma
- [ ] **D.** Delta
- [ ] **E.** Epsilon

## Questions 21 & 22. Shared animal-development setup.

Use this same setup for both questions.

### 21. First grouped question?

- [ ] **A.** Alpha
- [ ] **B.** Beta
- [ ] **C.** Gamma
- [ ] **D.** Delta
- [ ] **E.** Epsilon

### 22. Second grouped question?

- [ ] **A.** Alpha
- [ ] **B.** Beta
- [ ] **C.** Gamma
- [ ] **D.** Delta
- [ ] **E.** Epsilon

## Answer Key

| Question | Answer |
| --- | --- |
| 20 | A |
| 21 | B |
| 22 | C |
""",
        encoding="utf-8",
    )
    (year_dir / "answer_key.json").write_text(
        json.dumps({"20": "A", "21": "B", "22": "C"}),
        encoding="utf-8",
    )

    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    generate_question_pages(corpus_root, wiki_root)

    q20 = (wiki_root / "questions" / "2018" / "Q20.md").read_text(encoding="utf-8")
    q21 = (wiki_root / "questions" / "2018" / "Q21.md").read_text(encoding="utf-8")
    q22 = (wiki_root / "questions" / "2018" / "Q22.md").read_text(encoding="utf-8")

    assert "Shared animal-development setup" not in q20
    assert "Shared animal-development setup" in q21
    assert "Shared animal-development setup" in q22


def test_existing_question_pages_do_not_include_exam_section_headings_in_official_text():
    question_root = Path("wiki/usabo-open-exam/questions")
    leaked_headings: list[str] = []

    for question_path in sorted(question_root.glob("*/Q*.md")):
        markdown = question_path.read_text(encoding="utf-8")
        official_text = _markdown_section(markdown, "Official Question Text")
        if EXAM_SECTION_HEADING_RE.search(official_text):
            leaked_headings.append(str(question_path))

    assert leaked_headings == []


def _markdown_section(markdown: str, heading: str) -> str:
    marker = f"## {heading}"
    start = markdown.find(marker)
    if start == -1:
        return ""
    section_start = start + len(marker)
    rest = markdown[section_start:]
    next_heading = re.search(r"(?m)^## Analysis\b", rest)
    return rest if next_heading is None else rest[:next_heading.start()]
