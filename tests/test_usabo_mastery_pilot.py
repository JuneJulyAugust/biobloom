from pathlib import Path
import sys

import pytest

from biobloom.usabo_mastery_pilot import PilotValidationError
from biobloom.usabo_mastery_pilot import extract_manifest_question_links
from biobloom.usabo_mastery_pilot import main
from biobloom.usabo_mastery_pilot import prepare_mastery_prompts_from_manifest
from biobloom.usabo_mastery_pilot import validate_mastery_review_file
from biobloom.usabo_mastery_pilot import validate_pilot_manifest


def write_question(root: Path, question_id: str, *, answer_status: str = "normal") -> None:
    year, number = question_id.split("-Q")
    path = root / "questions" / year / f"Q{number}.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        "\n".join(
            [
                f"# {question_id}",
                "",
                "```yaml",
                f"question_id: {question_id}",
                f"year: {year}",
                f"number: {int(number)}",
                "stage: Recent",
                f"answer_key_status: {answer_status}",
                "manual_status: needs_review",
                "```",
                "",
            ]
        ),
        encoding="utf-8",
    )


def test_extract_manifest_question_links_reads_markdown_links(tmp_path):
    manifest = tmp_path / "pilot.md"
    manifest.write_text(
        "- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n"
        "- [2021-Q02](../questions/2021/Q02.md) | Recent | method\n",
        encoding="utf-8",
    )

    assert extract_manifest_question_links(manifest) == ["2024-Q01", "2021-Q02"]


def test_validate_pilot_manifest_accepts_exact_unique_existing_questions(tmp_path):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    for question_id in ("2024-Q01", "2021-Q02"):
        write_question(wiki_root, question_id)
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text(
        "- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n"
        "- [2021-Q02](../questions/2021/Q02.md) | Recent | method\n",
        encoding="utf-8",
    )

    result = validate_pilot_manifest(manifest, wiki_root=wiki_root, expected_count=2)

    assert result == {"question_count": 2, "unsafe_question_count": 0}


def test_validate_pilot_manifest_counts_answer_key_irregularities(tmp_path):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    write_question(wiki_root, "2024-Q01")
    write_question(wiki_root, "2007-Q14", answer_status="disregarded")
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text(
        "- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n"
        "- [2007-Q14](../questions/2007/Q14.md) | Early | irregular\n",
        encoding="utf-8",
    )

    result = validate_pilot_manifest(manifest, wiki_root=wiki_root, expected_count=2)

    assert result == {"question_count": 2, "unsafe_question_count": 1}


def test_validate_pilot_manifest_rejects_duplicate_question_ids(tmp_path):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    write_question(wiki_root, "2024-Q01")
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text(
        "- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n"
        "- [2024-Q01](../questions/2024/Q01.md) | Recent | duplicate\n",
        encoding="utf-8",
    )

    with pytest.raises(PilotValidationError, match="Duplicate question IDs"):
        validate_pilot_manifest(manifest, wiki_root=wiki_root, expected_count=2)


def test_validate_pilot_manifest_rejects_missing_question_page(tmp_path):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text("- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n", encoding="utf-8")

    with pytest.raises(PilotValidationError, match="Missing question pages"):
        validate_pilot_manifest(manifest, wiki_root=wiki_root, expected_count=1)


def test_main_prints_validation_summary(tmp_path, capsys):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    write_question(wiki_root, "2024-Q01")
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text("- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n", encoding="utf-8")

    assert main([str(manifest), "--wiki-root", str(wiki_root), "--expected-count", "1"]) == 0

    assert "Validated 1 questions (0 answer-key irregularities)" in capsys.readouterr().out


def test_main_preserves_legacy_manifest_argument_when_argv_is_none(tmp_path, capsys, monkeypatch):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    write_question(wiki_root, "2024-Q01")
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text("- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n", encoding="utf-8")
    monkeypatch.setattr(
        sys,
        "argv",
        [
            "usabo-mastery-pilot",
            str(manifest),
            "--wiki-root",
            str(wiki_root),
            "--expected-count",
            "1",
        ],
    )

    assert main() == 0

    assert "Validated 1 questions (0 answer-key irregularities)" in capsys.readouterr().out


def test_prepare_mastery_prompts_from_manifest_writes_prompt_pack(tmp_path):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    for question_id in ("2024-Q01", "2024-Q02"):
        write_question(wiki_root, question_id)
        year, number = question_id.split("-Q")
        page = wiki_root / "questions" / year / f"Q{number}.md"
        page.write_text(page.read_text(encoding="utf-8") + "\n## Official Question Text\n\nQuestion text\n", encoding="utf-8")
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text(
        "- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n"
        "- [2024-Q02](../questions/2024/Q02.md) | Recent | method\n",
        encoding="utf-8",
    )
    template = tmp_path / "mastery-template.md"
    template.write_text("MASTERY TEMPLATE", encoding="utf-8")
    schema = wiki_root / "schema.md"
    schema.write_text("# Schema", encoding="utf-8")

    result = prepare_mastery_prompts_from_manifest(
        manifest,
        wiki_root / "mastery-reviews" / "pilot",
        prompt_template_path=template,
        schema_path=schema,
        questions_per_prompt=2,
    )

    prompt = wiki_root / "mastery-reviews" / "pilot" / "prompts" / "pack-001.md"
    text = prompt.read_text(encoding="utf-8")
    assert result == {"prompt_count": 1, "question_count": 2}
    assert "MASTERY TEMPLATE" in text
    assert "# Schema" in text
    assert "# 2024-Q01" in text
    assert "# 2024-Q02" in text
    assert "Return a multi-document YAML stream" in text
    assert (wiki_root / "mastery-reviews" / "pilot" / "codex" / "raw").is_dir()
    assert (wiki_root / "mastery-reviews" / "pilot" / "claude" / "raw").is_dir()
    assert (wiki_root / "mastery-reviews" / "pilot" / "gemini" / "raw").is_dir()


def test_validate_mastery_review_file_accepts_required_learning_note_fields(tmp_path):
    review = tmp_path / "pack-001.yaml"
    review.write_text(
        """
model_name: codex
question_id: 2024-Q01
answer_check:
  selected_answer: C
  agrees_with_key: true
  note: "key is safe"
key_biology_confidence: 1.0
confidence_reason: "All evidence supports the official key."
caution_note: ""
correct_answer_explanation: "The correct option matches the relevant cell structure."
distractor_analysis:
  A: "Wrong structure."
  B: "Wrong structure."
  C: "Correct structure."
  D: "Wrong structure."
  E: "Wrong structure."
hint_ladder:
  - "Think about membrane-bound compartments."
  - "Separate organelles from subnuclear structures."
  - "Identify the structure not bounded by a phospholipid bilayer."
core_concepts:
  - "membrane-bound organelles"
source_anchors:
  campbell:
    - "cell structure"
misconception_tags:
  - "treating every named cell structure as an organelle"
reasoning_pattern: "classification by defining structural feature"
generalization_note: "For similar questions, classify by the property named in the stem before comparing options."
similar_questions:
  - question_id: 2021-Q02
    relationship: same_skill
    reason: "Both require classifying evidence by a structural criterion."
mastery_checklist:
  - "Can explain the defining property without using the option letter."
uncertainties: []
""",
        encoding="utf-8",
    )

    assert validate_mastery_review_file(review, model="codex") == {"document_count": 1}


def test_validate_mastery_review_file_rejects_missing_required_field(tmp_path):
    review = tmp_path / "pack-001.yaml"
    review.write_text(
        """
model_name: codex
question_id: 2024-Q01
""",
        encoding="utf-8",
    )

    with pytest.raises(PilotValidationError, match="missing required fields"):
        validate_mastery_review_file(review, model="codex")


def test_validate_mastery_review_file_rejects_invalid_similar_question_entry(tmp_path):
    review = tmp_path / "pack-001.yaml"
    review.write_text(
        """
model_name: codex
question_id: 2024-Q01
answer_check:
  selected_answer: C
  agrees_with_key: true
  note: "key is safe"
key_biology_confidence: 1.0
confidence_reason: "All evidence supports the official key."
caution_note: ""
correct_answer_explanation: "The correct option matches the relevant cell structure."
distractor_analysis:
  A: "Wrong structure."
hint_ladder:
  - "Hint one."
  - "Hint two."
  - "Hint three."
core_concepts:
  - "membrane-bound organelles"
source_anchors:
  campbell:
    - "cell structure"
misconception_tags:
  - "misclassification"
reasoning_pattern: "classification by defining structural feature"
generalization_note: "Classify by the property named in the stem."
similar_questions:
  - question_id: 2021-Q02
    relationship: vague_overlap
    reason: "Same topic."
mastery_checklist:
  - "Can explain the defining property."
uncertainties: []
""",
        encoding="utf-8",
    )

    with pytest.raises(PilotValidationError, match="invalid similar question relationship"):
        validate_mastery_review_file(review, model="codex")
