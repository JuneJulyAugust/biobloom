from pathlib import Path

import pytest

from biobloom.usabo_mastery_pilot import PilotValidationError
from biobloom.usabo_mastery_pilot import extract_manifest_question_links
from biobloom.usabo_mastery_pilot import main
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
