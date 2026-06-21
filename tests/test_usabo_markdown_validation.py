import json

from biobloom.usabo_markdown_validation import AnswerStatus
from biobloom.usabo_markdown_validation import classify_answer
from biobloom.usabo_markdown_validation import extract_embedded_answer_key
from biobloom.usabo_markdown_validation import extract_question_blocks
from biobloom.usabo_markdown_validation import load_answer_key
from biobloom.usabo_markdown_validation import validate_exam_directory


def test_extract_question_blocks_tracks_numbers_options_and_images():
    markdown = """# Exam

### 1. First question

![Figure](images/q1.png)

- [ ] **A.** Alpha
- [ ] **B.** Beta

### 3. Third question

- [ ] **A.** Alpha
"""

    blocks = extract_question_blocks(markdown)

    assert [block.number for block in blocks] == [1, 3]
    assert blocks[0].choices == ["A", "B"]
    assert blocks[0].image_paths == ["images/q1.png"]
    assert blocks[1].choices == ["A"]


def test_extract_question_blocks_stops_last_block_before_answer_key():
    markdown = """# Exam

### 1. First question

- [ ] **A.** Alpha
- [ ] **B.** Beta

## Answer Key

| # | Answer |
| 1 | A |
"""

    blocks = extract_question_blocks(markdown)

    assert len(blocks) == 1
    assert "## Answer Key" not in blocks[0].text


def test_extract_question_blocks_stops_before_single_hash_answer_key():
    markdown = """# Exam

### 50. Final question

- [ ] **A.** Alpha
- [ ] **B.** Beta

# Answer Key

| Question | Answer |
| 50 | A |
"""

    blocks = extract_question_blocks(markdown)

    assert len(blocks) == 1
    assert "# Answer Key" not in blocks[0].text


def test_extract_question_blocks_stops_before_single_hash_explanations():
    markdown = """# Exam

### 50. Final question

- [ ] **A.** Alpha
- [ ] **B.** Beta

# Explanations

Explanation text from the source answer document.

# Answer Key

| Question | Answer |
| 50 | A |
"""

    blocks = extract_question_blocks(markdown)

    assert len(blocks) == 1
    assert "# Explanations" not in blocks[0].text
    assert "Explanation text" not in blocks[0].text


def test_extract_question_blocks_attaches_shared_group_stem_to_each_target_question():
    markdown = """# Exam

### 20. Standalone previous question

- [ ] **A.** Alpha
- [ ] **B.** Beta

## Questions 21 & 22. Shared sea urchin setup.

Use the same fertilization experiment for both questions.

- [ ] **A.** Shared option A
- [ ] **B.** Shared option B
- [ ] **C.** Shared option C
- [ ] **D.** Shared option D
- [ ] **E.** Shared option E

### 21. First grouped question?

### 22. Second grouped question?

### 23. Standalone following question

- [ ] **A.** Alpha
"""

    blocks = extract_question_blocks(markdown)

    by_number = {block.number: block for block in blocks}
    assert "Shared sea urchin setup" not in by_number[20].text
    assert "Shared sea urchin setup" in by_number[21].text
    assert "Shared sea urchin setup" in by_number[22].text
    assert "Shared sea urchin setup" not in by_number[23].text
    assert by_number[21].choices == ["A", "B", "C", "D", "E"]
    assert by_number[22].choices == ["A", "B", "C", "D", "E"]


def test_extract_question_blocks_attaches_shared_group_stem_when_questions_are_named_later():
    markdown = """# Exam

### 8. Previous standalone question

- [ ] **A.** Alpha

## Use the following pathway to answer Questions 9 and 10. Shared pathway setup.

`A --(E1)--> B`

### 9. First pathway question?

- [ ] **A.** Alpha
- [ ] **B.** Beta

### 10. Second pathway question?

- [ ] **A.** Alpha
- [ ] **B.** Beta
"""

    blocks = extract_question_blocks(markdown)

    by_number = {block.number: block for block in blocks}
    assert "Shared pathway setup" not in by_number[8].text
    assert "Shared pathway setup" in by_number[9].text
    assert "Shared pathway setup" in by_number[10].text
    assert "`A --(E1)--> B`" in by_number[9].text
    assert "`A --(E1)--> B`" in by_number[10].text


def test_extract_question_blocks_attaches_shared_group_stem_without_space_after_questions():
    markdown = """# Exam

### 48. Previous standalone question

- [ ] **A.** Alpha

## Questions49 and 50: Use the following figure.

![Figure](images/question49.png)

### 49. First figure question?

- [ ] **A.** Alpha
- [ ] **B.** Beta

### 50. Second figure question?

- [ ] **A.** Alpha
- [ ] **B.** Beta
"""

    blocks = extract_question_blocks(markdown)

    by_number = {block.number: block for block in blocks}
    assert "Questions49 and 50" not in by_number[48].text
    assert "Questions49 and 50" in by_number[49].text
    assert "Questions49 and 50" in by_number[50].text
    assert by_number[49].image_paths == ["images/question49.png"]
    assert by_number[50].image_paths == ["images/question49.png"]


def test_extract_question_blocks_does_not_keep_section_heading_before_shared_stem():
    markdown = """# Exam

### 48. Previous standalone question

- [ ] **A.** Alpha

## BIOSYSTEMATICS (5%, 2 questions)

## Questions49 and 50: Use the following figure.

![Figure](images/question49.png)

### 49. First figure question?

- [ ] **A.** Alpha
- [ ] **B.** Beta

### 50. Second figure question?

- [ ] **A.** Alpha
- [ ] **B.** Beta
"""

    blocks = extract_question_blocks(markdown)

    by_number = {block.number: block for block in blocks}
    assert "BIOSYSTEMATICS" not in by_number[48].text
    assert "BIOSYSTEMATICS" not in by_number[49].text
    assert "Questions49 and 50" in by_number[49].text
    assert "Questions49 and 50" in by_number[50].text


def test_load_answer_key_accepts_flat_and_nested_json(tmp_path):
    flat_path = tmp_path / "answer_key.json"
    flat_path.write_text(json.dumps({"1": "A", "2": "B"}), encoding="utf-8")

    nested_path = tmp_path / "2013_answer_key.json"
    nested_path.write_text(
        json.dumps({"year": 2013, "answers": {"1": "C", "3": "D"}}),
        encoding="utf-8",
    )

    assert load_answer_key(flat_path).answers == {1: "A", 2: "B"}
    assert load_answer_key(nested_path).answers == {1: "C", 3: "D"}


def test_extract_embedded_answer_key_reads_2003_table():
    markdown = """# Exam

## Answer Key

| # | Answer | Answer text |
| ---: | :----: | --- |
| 1 | C | Correct |
| 2 | D | Correct |

## Answer Key - Compact

1C, 2D
"""

    assert extract_embedded_answer_key(markdown) == {1: "C", 2: "D"}


def test_classify_answer_identifies_irregular_statuses():
    assert classify_answer("A").status == AnswerStatus.NORMAL
    assert classify_answer("B OR D").status == AnswerStatus.OR_ANSWER
    assert classify_answer("A,C,E").status == AnswerStatus.MULTI_ANSWER
    assert classify_answer("DISREGARDED").status == AnswerStatus.DISREGARDED
    assert classify_answer("").status == AnswerStatus.MISSING


def test_validate_exam_directory_reports_missing_answer_and_broken_image(tmp_path):
    year_dir = tmp_path / "2013"
    image_dir = year_dir / "images"
    image_dir.mkdir(parents=True)
    (image_dir / "q1.png").write_bytes(b"image")

    (year_dir / "2013_OpenExam.md").write_text(
        """# Exam

### 1. First question

![Figure](images/q1.png)

- [ ] **A.** Alpha
- [ ] **B.** Beta
- [ ] **C.** Gamma
- [ ] **D.** Delta
- [ ] **E.** Epsilon

### 2. Second question

![Missing](images/missing.png)

- [ ] **A.** Alpha
- [ ] **B.** Beta
- [ ] **C.** Gamma
- [ ] **D.** Delta
- [ ] **E.** Epsilon
""",
        encoding="utf-8",
    )
    (year_dir / "2013_answer_key.json").write_text(
        json.dumps({"answers": {"1": "A"}}),
        encoding="utf-8",
    )

    report = validate_exam_directory(year_dir)

    assert report.year == 2013
    assert report.question_count == 2
    assert report.missing_answer_numbers == [2]
    assert report.broken_image_paths == ["images/missing.png"]
    assert report.errors == []
    assert "expected 50 questions, found 2" in report.warnings
