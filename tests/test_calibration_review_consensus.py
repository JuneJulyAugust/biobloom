from pathlib import Path

from biobloom.calibration_review_consensus import build_batch_report
from biobloom.calibration_review_consensus import collect_reviews
from biobloom.calibration_review_consensus import compare_question_reviews
from biobloom.calibration_review_consensus import prepare_prompts_from_calibration_set
from biobloom.calibration_review_consensus import prepare_sharded_prompts_from_questions
from biobloom.calibration_review_consensus import split_raw_model_outputs


def write_review(root: Path, model: str, question_id: str, body: str) -> None:
    path = root / model / f"{question_id}.yaml"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(body, encoding="utf-8")


def test_collect_reviews_groups_yaml_by_question_and_model(tmp_path):
    write_review(
        tmp_path,
        "codex",
        "2024-Q02",
        """
model_name: codex
question_id: 2024-Q02
subtopics:
  - lab_methods_biotechnology_molecular_tools
reasoning_tags:
  - visual_spatial
format_tags:
  - single_answer
difficulty_band: modern_medium
archetypes:
  - western_nativepage_blot
recommended_manual_status: reviewed
""",
    )

    grouped = collect_reviews(tmp_path)

    assert list(grouped) == ["2024-Q02"]
    assert grouped["2024-Q02"]["codex"]["difficulty_band"] == "modern_medium"


def test_collect_reviews_reads_raw_prompt_pack_yaml(tmp_path):
    raw_dir = tmp_path / "gemini" / "raw"
    raw_dir.mkdir(parents=True)
    (raw_dir / "pack-001.yaml").write_text(
        """
---
model_name: gemini
question_id: 2024-Q02
subtopics:
  - lab_methods_biotechnology_molecular_tools
reasoning_tags:
  - visual_spatial
format_tags:
  - single_answer
difficulty_band: modern_medium
archetypes:
  - western_nativepage_blot
recommended_manual_status: reviewed
---
model_name: gemini
question_id: 2024-Q11
subtopics:
  - plant_hormones_tropisms_environmental_responses
reasoning_tags:
  - mechanism_perturbation
format_tags:
  - single_answer
difficulty_band: modern_medium
archetypes: []
recommended_manual_status: reviewed
""",
        encoding="utf-8",
    )

    grouped = collect_reviews(tmp_path)

    assert list(grouped) == ["2024-Q02", "2024-Q11"]
    assert grouped["2024-Q02"]["gemini"]["difficulty_band"] == "modern_medium"
    assert grouped["2024-Q11"]["gemini"]["subtopics"] == ["plant_hormones_tropisms_environmental_responses"]


def test_collect_reviews_prefers_per_question_yaml_over_raw_pack_yaml(tmp_path):
    raw_dir = tmp_path / "codex" / "raw"
    raw_dir.mkdir(parents=True)
    (raw_dir / "pack-001.yaml").write_text(
        """
model_name: codex
question_id: 2024-Q02
difficulty_band: core_recall
subtopics: []
reasoning_tags: []
format_tags: []
archetypes: []
recommended_manual_status: reviewed
""",
        encoding="utf-8",
    )
    write_review(
        tmp_path,
        "codex",
        "2024-Q02",
        """
model_name: codex
question_id: 2024-Q02
difficulty_band: modern_medium
subtopics: []
reasoning_tags: []
format_tags: []
archetypes: []
recommended_manual_status: reviewed
""",
    )

    grouped = collect_reviews(tmp_path)

    assert grouped["2024-Q02"]["codex"]["difficulty_band"] == "modern_medium"


def test_compare_question_reviews_identifies_full_agreement(tmp_path):
    body = """
question_id: 2024-Q02
subtopics:
  - lab_methods_biotechnology_molecular_tools
reasoning_tags:
  - visual_spatial
format_tags:
  - single_answer
difficulty_band: modern_medium
archetypes:
  - western_nativepage_blot
recommended_manual_status: reviewed
"""
    reviews = {
        "codex": {"model_name": "codex", **collect_one(body)},
        "claude": {"model_name": "claude", **collect_one(body)},
        "gemini": {"model_name": "gemini", **collect_one(body)},
    }

    comparison = compare_question_reviews("2024-Q02", reviews)

    assert comparison.agreement_level == "full"
    assert comparison.disputed_fields == []
    assert comparison.suggested_status == "reviewed"


def test_compare_question_reviews_uses_specific_answer_key_statuses(tmp_path):
    body = """
question_id: 2024-Q02
subtopics: []
reasoning_tags: []
format_tags:
  - single_answer
difficulty_band: modern_medium
archetypes: []
answer_check:
  selected_answer: A
  agrees_with_key: false
recommended_manual_status: reviewed
"""
    reviews = {
        "codex": {"model_name": "codex", **collect_one(body)},
        "claude": {"model_name": "claude", **collect_one(body)},
        "gemini": {"model_name": "gemini", **collect_one(body)},
    }

    comparison = compare_question_reviews("2024-Q02", reviews)

    assert comparison.suggested_status == "answer_key_biology_ambiguous"
    assert comparison.review_bucket == "answer-key"


def test_compare_question_reviews_maps_legacy_answer_key_status(tmp_path):
    body = """
question_id: 2024-Q02
subtopics: []
reasoning_tags: []
format_tags:
  - single_answer
difficulty_band: modern_medium
archetypes: []
recommended_manual_status: needs_answer_key_check
"""
    reviews = {
        "codex": {"model_name": "codex", **collect_one(body)},
        "claude": {"model_name": "claude", **collect_one(body)},
        "gemini": {"model_name": "gemini", **collect_one(body)},
    }

    comparison = compare_question_reviews("2024-Q02", reviews)

    assert comparison.suggested_status == "model_flagged_answer_key_issue"
    assert comparison.review_bucket == "answer-key"


def test_build_batch_report_surfaces_disputed_fields(tmp_path):
    common = """
question_id: 2024-Q02
format_tags:
  - single_answer
recommended_manual_status: reviewed
"""
    write_review(
        tmp_path,
        "codex",
        "2024-Q02",
        common
        + """
subtopics:
  - lab_methods_biotechnology_molecular_tools
reasoning_tags:
  - visual_spatial
difficulty_band: modern_medium
archetypes:
  - western_nativepage_blot
""",
    )
    write_review(
        tmp_path,
        "claude",
        "2024-Q02",
        common
        + """
subtopics:
  - lab_methods_biotechnology_molecular_tools
reasoning_tags:
  - visual_spatial
difficulty_band: modern_medium
archetypes:
  - western_nativepage_blot
""",
    )
    write_review(
        tmp_path,
        "gemini",
        "2024-Q02",
        common
        + """
subtopics:
  - immunology_inflammation_host_defense
reasoning_tags:
  - visual_spatial
difficulty_band: applied_medium
archetypes: []
""",
    )

    report = build_batch_report(tmp_path, batch_name="batch-001")

    assert "# Calibration Review Consensus: batch-001" in report
    assert "## Recommended Review Order" in report
    assert "- 2024-Q02: partial, subtopics, difficulty_band, archetypes, `needs_review`" in report
    assert "| 2024-Q02 | partial | content-dispute | subtopics, difficulty_band, archetypes |" in report
    assert "subtopics: codex, claude -> `lab_methods_biotechnology_molecular_tools` / gemini -> `immunology_inflammation_host_defense`" in report
    assert "Model choices for disputed fields:" in report
    assert "- `subtopics`:" in report
    assert "  - `lab_methods_biotechnology_molecular_tools`: codex, claude" in report
    assert "  - `immunology_inflammation_host_defense`: gemini" in report
    assert "  - `modern_medium`: codex, claude" in report
    assert "  - `applied_medium`: gemini" in report


def test_build_batch_report_can_include_final_question_decisions(tmp_path):
    body = """
question_id: 2024-Q02
subtopics:
  - lab_methods_biotechnology_molecular_tools
reasoning_tags: []
format_tags:
  - single_answer
difficulty_band: modern_medium
archetypes: []
recommended_manual_status: reviewed
"""
    for model in ["codex", "claude", "gemini"]:
        write_review(tmp_path / "reviews", model, "2024-Q02", body)

    question_page = tmp_path / "questions" / "2024" / "Q02.md"
    question_page.parent.mkdir(parents=True)
    question_page.write_text(
        """
# 2024-Q02

```yaml
question_id: 2024-Q02
manual_status: reviewed
subtopics:
  - lab_methods_biotechnology_molecular_tools
  - protein_structure_amino_acids_enzymes
archetypes:
  - western_nativepage_blot
```
""",
        encoding="utf-8",
    )

    report = build_batch_report(
        tmp_path / "reviews",
        batch_name="batch-001",
        questions_root=tmp_path / "questions",
    )

    assert "## Human Review Decisions" in report
    assert "| 2024-Q02 | reviewed | lab_methods_biotechnology_molecular_tools, protein_structure_amino_acids_enzymes | western_nativepage_blot |" in report


def test_prepare_prompts_from_calibration_set_reads_question_links(tmp_path):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    question_page = wiki_root / "questions" / "2024" / "Q02.md"
    question_page.parent.mkdir(parents=True)
    question_page.write_text("# 2024-Q02\n\nQuestion text", encoding="utf-8")
    calibration_set = wiki_root / "calibration-sets" / "gold.md"
    calibration_set.parent.mkdir(parents=True)
    calibration_set.write_text(
        "| [2024-Q02](../questions/2024/Q02.md) | reason | target |\n",
        encoding="utf-8",
    )
    template = tmp_path / "template.md"
    template.write_text("PROMPT TEMPLATE", encoding="utf-8")
    schema = wiki_root / "schema.md"
    schema.write_text("# Schema", encoding="utf-8")

    result = prepare_prompts_from_calibration_set(
        calibration_set_path=calibration_set,
        batch_root=wiki_root / "model-reviews" / "batch-001",
        prompt_template_path=template,
        schema_path=schema,
    )

    prompt = wiki_root / "model-reviews" / "batch-001" / "prompts" / "2024-Q02.md"
    text = prompt.read_text(encoding="utf-8")
    assert result == {"prompt_count": 1, "question_count": 1}
    assert "PROMPT TEMPLATE" in text
    assert "# Schema" in text
    assert "# 2024-Q02" in text


def test_prepare_prompts_from_calibration_set_can_pack_multiple_questions(tmp_path):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    for question_id in ["2024-Q02", "2024-Q11"]:
        year, number = question_id.split("-Q")
        question_page = wiki_root / "questions" / year / f"Q{number}.md"
        question_page.parent.mkdir(parents=True, exist_ok=True)
        question_page.write_text(f"# {question_id}\n\nQuestion text", encoding="utf-8")
    calibration_set = wiki_root / "calibration-sets" / "gold.md"
    calibration_set.parent.mkdir(parents=True)
    calibration_set.write_text(
        "\n".join(
            [
                "| [2024-Q02](../questions/2024/Q02.md) | reason | target |",
                "| [2024-Q11](../questions/2024/Q11.md) | reason | target |",
            ]
        ),
        encoding="utf-8",
    )
    template = tmp_path / "template.md"
    template.write_text("PROMPT TEMPLATE", encoding="utf-8")
    schema = wiki_root / "schema.md"
    schema.write_text("# Schema", encoding="utf-8")

    result = prepare_prompts_from_calibration_set(
        calibration_set_path=calibration_set,
        batch_root=wiki_root / "model-reviews" / "batch-001",
        prompt_template_path=template,
        schema_path=schema,
        questions_per_prompt=2,
    )

    prompt = wiki_root / "model-reviews" / "batch-001" / "prompts" / "pack-001.md"
    text = prompt.read_text(encoding="utf-8")
    assert result == {"prompt_count": 1, "question_count": 2}
    assert "# 2024-Q02" in text
    assert "# 2024-Q11" in text
    assert "Return a multi-document YAML stream" in text


def test_prepare_sharded_prompts_from_questions_splits_full_corpus(tmp_path):
    questions_root = tmp_path / "questions"
    for question_id in ["2024-Q01", "2024-Q02", "2024-Q03"]:
        year, number = question_id.split("-Q")
        page = questions_root / year / f"Q{number}.md"
        page.parent.mkdir(parents=True, exist_ok=True)
        page.write_text(f"# {question_id}", encoding="utf-8")
    template = tmp_path / "template.md"
    template.write_text("PROMPT TEMPLATE", encoding="utf-8")
    schema = tmp_path / "schema.md"
    schema.write_text("# Schema", encoding="utf-8")

    result = prepare_sharded_prompts_from_questions(
        questions_root=questions_root,
        model_reviews_root=tmp_path / "model-reviews",
        prompt_template_path=template,
        schema_path=schema,
        shard_size=2,
        batch_prefix="full",
    )

    assert result == {"batch_count": 2, "prompt_count": 3, "question_count": 3}
    assert (tmp_path / "model-reviews" / "full-001" / "prompts" / "2024-Q01.md").exists()
    assert (tmp_path / "model-reviews" / "full-001" / "prompts" / "2024-Q02.md").exists()
    assert (tmp_path / "model-reviews" / "full-002" / "prompts" / "2024-Q03.md").exists()


def test_prepare_sharded_prompts_from_questions_can_pack_questions(tmp_path):
    questions_root = tmp_path / "questions"
    for question_id in ["2024-Q01", "2024-Q02", "2024-Q03"]:
        year, number = question_id.split("-Q")
        page = questions_root / year / f"Q{number}.md"
        page.parent.mkdir(parents=True, exist_ok=True)
        page.write_text(f"# {question_id}", encoding="utf-8")
    template = tmp_path / "template.md"
    template.write_text("PROMPT TEMPLATE", encoding="utf-8")
    schema = tmp_path / "schema.md"
    schema.write_text("# Schema", encoding="utf-8")

    result = prepare_sharded_prompts_from_questions(
        questions_root=questions_root,
        model_reviews_root=tmp_path / "model-reviews",
        prompt_template_path=template,
        schema_path=schema,
        shard_size=3,
        questions_per_prompt=2,
        batch_prefix="full",
    )

    assert result == {"batch_count": 1, "prompt_count": 2, "question_count": 3}
    assert (tmp_path / "model-reviews" / "full-001" / "prompts" / "pack-001.md").exists()
    assert (tmp_path / "model-reviews" / "full-001" / "prompts" / "pack-002.md").exists()


def test_split_raw_model_outputs_writes_one_file_per_question(tmp_path):
    raw_dir = tmp_path / "codex" / "raw"
    raw_dir.mkdir(parents=True)
    (raw_dir / "pack-001.yaml").write_text(
        """
question_id: 2024-Q02
subtopics:
  - lab_methods_biotechnology_molecular_tools
---
question_id: 2024-Q11
subtopics:
  - plant_hormones_tropisms_environmental_responses
""",
        encoding="utf-8",
    )

    result = split_raw_model_outputs(tmp_path, model="codex")

    assert result == {"written_count": 2}
    assert (tmp_path / "codex" / "2024-Q02.yaml").exists()
    assert (tmp_path / "codex" / "2024-Q11.yaml").exists()


def collect_one(body: str) -> dict:
    import yaml

    return yaml.safe_load(body)
