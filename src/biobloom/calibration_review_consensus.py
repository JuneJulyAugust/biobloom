"""Compare Codex, Claude, and Gemini calibration-review YAML outputs."""

from __future__ import annotations

from collections import Counter
from dataclasses import dataclass
from pathlib import Path
import math
import re
from typing import Any
from typing import Optional
from typing import Union

import fire
from loguru import logger
import yaml


MODEL_NAMES = ("codex", "claude", "gemini")
ANSWER_KEY_REVIEW_STATUSES = {
    "answer_key_missing",
    "answer_key_biology_ambiguous",
    "model_flagged_answer_key_issue",
}
COMPARE_FIELDS = (
    "subtopics",
    "reasoning_tags",
    "format_tags",
    "difficulty_band",
    "archetypes",
)
QUESTION_LINK_RE = re.compile(r"\[[^\]]*(\d{4}-Q\d{2})[^\]]*\]\(([^)]+questions/\d{4}/Q\d{2}\.md)\)")


@dataclass(frozen=True)
class QuestionComparison:
    question_id: str
    models_present: list[str]
    missing_models: list[str]
    agreement_level: str
    disputed_fields: list[str]
    suggested_status: str
    review_bucket: str
    majority_values: dict[str, Any]
    field_value_groups: dict[str, list[tuple[Any, list[str]]]]


def collect_reviews(reviews_root: Union[str, Path]) -> dict[str, dict[str, dict[str, Any]]]:
    """Load reviews from model raw pack YAML and optional per-question YAML files."""
    root = Path(reviews_root)
    grouped: dict[str, dict[str, dict[str, Any]]] = {}

    logger.info("Collecting review YAML files from {}", root)
    for model_dir in sorted(path for path in root.iterdir() if path.is_dir()):
        model = model_dir.name
        raw_dir = model_dir / "raw"
        if raw_dir.exists():
            for path in sorted(raw_dir.glob("*.y*ml")):
                for review in _load_yaml_documents(path):
                    _add_review(grouped, review, model=model, source_path=path)

        for path in sorted(model_dir.glob("*.y*ml")):
            review = _load_yaml(path)
            _add_review(grouped, review, model=model, source_path=path)

    logger.info("Loaded reviews for {} questions", len(grouped))
    return dict(sorted(grouped.items()))


def compare_question_reviews(
    question_id: str,
    reviews: dict[str, dict[str, Any]],
    *,
    expected_models: tuple[str, ...] = MODEL_NAMES,
) -> QuestionComparison:
    """Compare model reviews for one question."""
    models_present = sorted(reviews)
    missing_models = [model for model in expected_models if model not in reviews]
    disputed_fields = [
        field for field in COMPARE_FIELDS
        if len({_canonical_value(review.get(field)) for review in reviews.values()}) > 1
    ]
    majority_values = {
        field: _majority_value([review.get(field) for review in reviews.values()])
        for field in COMPARE_FIELDS
    }
    field_value_groups = {
        field: _group_field_values_by_model(reviews, field)
        for field in COMPARE_FIELDS
    }

    if missing_models:
        agreement_level = "incomplete"
    elif not disputed_fields:
        agreement_level = "full"
    elif all(majority_values.get(field) is not None for field in disputed_fields):
        agreement_level = "partial"
    else:
        agreement_level = "low"

    suggested_status = _suggested_status(reviews, agreement_level, disputed_fields, missing_models)
    return QuestionComparison(
        question_id=question_id,
        models_present=models_present,
        missing_models=missing_models,
        agreement_level=agreement_level,
        disputed_fields=disputed_fields,
        suggested_status=suggested_status,
        review_bucket=_review_bucket(agreement_level, disputed_fields, suggested_status),
        majority_values=majority_values,
        field_value_groups=field_value_groups,
    )


def build_batch_report(
    reviews_root: Union[str, Path],
    *,
    batch_name: str = "batch",
    questions_root: Optional[Union[str, Path]] = None,
) -> str:
    """Build a Markdown comparison report for a batch of model reviews."""
    grouped = collect_reviews(reviews_root)
    comparisons = [
        compare_question_reviews(question_id, reviews)
        for question_id, reviews in grouped.items()
    ]
    final_records = _collect_question_records(comparisons, questions_root) if questions_root else {}

    lines = [
        f"# Calibration Review Consensus: {batch_name}",
        "",
        "Generated from model YAML outputs. This report is for human review; it does not write consensus decisions back to question pages.",
        "",
        "## Summary",
        "",
        f"- Questions reviewed: {len(comparisons)}",
        f"- Full agreement: {sum(c.agreement_level == 'full' for c in comparisons)}",
        f"- Partial agreement: {sum(c.agreement_level == 'partial' for c in comparisons)}",
        f"- Low agreement: {sum(c.agreement_level == 'low' for c in comparisons)}",
        f"- Incomplete: {sum(c.agreement_level == 'incomplete' for c in comparisons)}",
        "",
        "Suggested statuses come from model outputs only. Final page-level statuses, when available, are listed under Human Review Decisions.",
        "",
        "## Recommended Review Order",
        "",
    ]

    for heading, bucket in (
        ("1. Model-flagged answer-key issues", "answer-key"),
        ("2. Low agreement", "low-agreement"),
        ("3. Subtopic / archetype disputes", "content-dispute"),
        ("4. Metadata-only disagreements", "metadata-dispute"),
        ("5. Full agreement spot-checks", "full-agreement"),
    ):
        lines.extend([f"### {heading}", ""])
        bucket_items = [comparison for comparison in comparisons if comparison.review_bucket == bucket]
        if not bucket_items:
            lines.extend(["- None", ""])
            continue
        for comparison in bucket_items:
            disputed = ", ".join(comparison.disputed_fields) if comparison.disputed_fields else "-"
            lines.append(
                f"- {comparison.question_id}: {comparison.agreement_level}, "
                f"{disputed}, `{comparison.suggested_status}`"
            )
        lines.append("")

    lines.extend([
        "## Question Comparison",
        "",
        "| Question | Agreement | Review bucket | Disputed fields | Model split | Suggested status |",
        "| --- | --- | --- | --- | --- | --- |",
    ])

    for comparison in comparisons:
        disputed = ", ".join(comparison.disputed_fields) if comparison.disputed_fields else "-"
        model_split = _format_model_split(comparison)
        lines.append(
            f"| {comparison.question_id} | {comparison.agreement_level} | {comparison.review_bucket} | "
            f"{disputed} | {model_split} | {comparison.suggested_status} |"
        )

    if final_records:
        lines.extend([
            "",
            "## Human Review Decisions",
            "",
            "| Question | Final status | Final subtopics | Final archetypes |",
            "| --- | --- | --- | --- |",
        ])
        for comparison in comparisons:
            record = final_records.get(comparison.question_id)
            if not record:
                continue
            lines.append(
                f"| {comparison.question_id} | {record.get('manual_status', '-')} | "
                f"{_format_value(record.get('subtopics'))} | {_format_value(record.get('archetypes'))} |"
            )

    lines.extend(["", "## Details", ""])
    for comparison in comparisons:
        lines.extend(_comparison_detail_lines(comparison))

    return "\n".join(lines) + "\n"


def split_raw_model_outputs(batch_root: Union[str, Path], *, model: str) -> dict[str, int]:
    """Split `<batch>/<model>/raw/*.yaml` multi-document streams into per-question files."""
    batch_path = Path(batch_root)
    model_path = batch_path / model
    raw_path = model_path / "raw"
    written_count = 0

    logger.info("Splitting raw {} outputs from {}", model, raw_path)
    for path in sorted(raw_path.glob("*.y*ml")):
        for document in yaml.safe_load_all(path.read_text(encoding="utf-8")):
            if not document:
                continue
            if not isinstance(document, dict):
                raise ValueError(f"Raw YAML document must be a mapping: {path}")
            question_id = document.get("question_id")
            if not question_id:
                raise ValueError(f"Raw YAML document missing question_id: {path}")
            output_path = model_path / f"{question_id}.yaml"
            output_path.write_text(
                yaml.safe_dump(document, sort_keys=False, allow_unicode=True),
                encoding="utf-8",
            )
            written_count += 1
            logger.debug("Wrote {}", output_path)

    logger.info("Wrote {} per-question YAML files for {}", written_count, model)
    return {"written_count": written_count}


def prepare_prompts_from_calibration_set(
    calibration_set_path: Union[str, Path],
    batch_root: Union[str, Path],
    *,
    prompt_template_path: Union[str, Path] = "docs/calibration/three-model-calibration-prompt-template.md",
    schema_path: Union[str, Path] = "wiki/usabo-open-exam/schema.md",
    questions_per_prompt: int = 1,
) -> dict[str, int]:
    """Create prompt files by reading question links from a calibration-set Markdown file."""
    calibration_path = Path(calibration_set_path)
    batch_path = Path(batch_root)
    prompt_dir = batch_path / "prompts"
    prompt_dir.mkdir(parents=True, exist_ok=True)

    template = Path(prompt_template_path).read_text(encoding="utf-8")
    schema = Path(schema_path).read_text(encoding="utf-8")
    links = extract_question_links(calibration_path)
    logger.info("Preparing {} prompts from {}", len(links), calibration_path)

    prompt_count = _write_prompt_packs(
        prompt_dir=prompt_dir,
        question_items=[(question_id, question_path) for question_id, question_path in links],
        template=template,
        schema=schema,
        questions_per_prompt=questions_per_prompt,
    )

    _ensure_model_dirs(batch_path)
    return {"prompt_count": prompt_count, "question_count": len(links)}


def _write_prompt_packs(
    *,
    prompt_dir: Path,
    question_items: list[tuple[str, Path]],
    template: str,
    schema: str,
    questions_per_prompt: int,
) -> int:
    if questions_per_prompt <= 0:
        raise ValueError("questions_per_prompt must be positive")

    prompt_count = 0
    for pack_index, start in enumerate(range(0, len(question_items), questions_per_prompt), start=1):
        pack = question_items[start:start + questions_per_prompt]
        question_texts = [
            (question_id, question_path.read_text(encoding="utf-8"))
            for question_id, question_path in pack
        ]
        if questions_per_prompt == 1:
            output_name = f"{pack[0][0]}.md"
        else:
            output_name = f"pack-{pack_index:03d}.md"
        (prompt_dir / output_name).write_text(
            render_prompt_pack(template=template, schema=schema, question_texts=question_texts),
            encoding="utf-8",
        )
        prompt_count += 1

    return prompt_count


def prepare_sharded_prompts_from_questions(
    questions_root: Union[str, Path],
    model_reviews_root: Union[str, Path],
    *,
    prompt_template_path: Union[str, Path] = "docs/calibration/three-model-calibration-prompt-template.md",
    schema_path: Union[str, Path] = "wiki/usabo-open-exam/schema.md",
    shard_size: int = 50,
    questions_per_prompt: int = 1,
    batch_prefix: str = "full",
) -> dict[str, int]:
    """Create sharded prompt batches from every per-question page."""
    if shard_size <= 0:
        raise ValueError("shard_size must be positive")

    question_paths = sorted(Path(questions_root).glob("20??/Q??.md"))
    template = Path(prompt_template_path).read_text(encoding="utf-8")
    schema = Path(schema_path).read_text(encoding="utf-8")
    root = Path(model_reviews_root)
    batch_count = math.ceil(len(question_paths) / shard_size) if question_paths else 0
    logger.info("Preparing {} prompts in {} batches", len(question_paths), batch_count)

    total_prompt_count = 0
    for batch_number, start in enumerate(range(0, len(question_paths), shard_size), start=1):
        batch_question_paths = question_paths[start:start + shard_size]
        batch_path = root / f"{batch_prefix}-{batch_number:03d}"
        prompt_dir = batch_path / "prompts"
        prompt_dir.mkdir(parents=True, exist_ok=True)
        _ensure_model_dirs(batch_path)

        question_items = [
            (f"{question_path.parent.name}-{question_path.stem}", question_path)
            for question_path in batch_question_paths
        ]
        total_prompt_count += _write_prompt_packs(
            prompt_dir=prompt_dir,
            question_items=question_items,
            template=template,
            schema=schema,
            questions_per_prompt=questions_per_prompt,
        )

    return {"batch_count": batch_count, "prompt_count": total_prompt_count, "question_count": len(question_paths)}


def extract_question_links(calibration_set_path: Union[str, Path]) -> list[tuple[str, Path]]:
    """Extract unique per-question links from a calibration-set Markdown file."""
    calibration_path = Path(calibration_set_path)
    text = calibration_path.read_text(encoding="utf-8")
    links: list[tuple[str, Path]] = []
    seen: set[str] = set()

    for match in QUESTION_LINK_RE.finditer(text):
        question_id = match.group(1)
        if question_id in seen:
            continue
        target = match.group(2)
        question_path = (calibration_path.parent / target).resolve()
        links.append((question_id, question_path))
        seen.add(question_id)

    return links


def render_prompt(*, template: str, schema: str, question_text: str) -> str:
    """Render one model prompt packet."""
    return render_prompt_pack(template=template, schema=schema, question_texts=[("question", question_text)])


def render_prompt_pack(*, template: str, schema: str, question_texts: list[tuple[str, str]]) -> str:
    """Render one model prompt packet containing one or more questions."""
    if len(question_texts) == 1:
        question_section = question_texts[0][1].rstrip()
        instruction = ""
    else:
        chunks = []
        for question_id, question_text in question_texts:
            chunks.extend([f"## {question_id}", "", question_text.rstrip(), ""])
        question_section = "\n".join(chunks).rstrip()
        instruction = (
            "\n\n# Batch Output Requirement\n\n"
            "Return a multi-document YAML stream with one YAML document per question. "
            "Separate documents with `---`. Each document must include its own `question_id`.\n"
        )

    return (
        template.rstrip()
        + instruction
        + "\n\n# Schema\n\n"
        + schema.rstrip()
        + "\n\n# Questions\n\n"
        + question_section
        + "\n"
    )


class CalibrationReviewConsensusCli:
    """CLI for comparing local model-review YAML outputs."""

    def report(
        self,
        reviews_root: str = "wiki/usabo-open-exam/model-reviews/batch-001",
        output: str = "wiki/usabo-open-exam/model-reviews/batch-001/consensus-report.md",
        batch_name: str = "batch-001",
        questions_root: Optional[str] = "wiki/usabo-open-exam/questions",
    ) -> str:
        """Read model YAML outputs and write a Markdown consensus report."""
        report = build_batch_report(reviews_root, batch_name=batch_name, questions_root=questions_root)
        output_path = Path(output)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(report, encoding="utf-8")
        logger.info("Wrote consensus report to {}", output_path)
        return str(output_path)

    def split_raw(
        self,
        batch_root: str = "wiki/usabo-open-exam/model-reviews/batch-001",
        model: str = "codex",
    ) -> dict[str, int]:
        """Split one model's raw multi-document YAML outputs into per-question YAML files."""
        return split_raw_model_outputs(batch_root, model=model)

    def prepare_from_set(
        self,
        calibration_set: str = "wiki/usabo-open-exam/calibration-sets/gold-stratified-sample.md",
        batch_root: str = "wiki/usabo-open-exam/model-reviews/batch-001",
        prompt_template: str = "docs/calibration/three-model-calibration-prompt-template.md",
        schema: str = "wiki/usabo-open-exam/schema.md",
        questions_per_prompt: int = 1,
    ) -> dict[str, int]:
        """Prepare prompt files directly from a calibration-set Markdown file."""
        return prepare_prompts_from_calibration_set(
            calibration_set_path=calibration_set,
            batch_root=batch_root,
            prompt_template_path=prompt_template,
            schema_path=schema,
            questions_per_prompt=questions_per_prompt,
        )

    def prepare_from_questions(
        self,
        questions_root: str = "wiki/usabo-open-exam/questions",
        model_reviews_root: str = "wiki/usabo-open-exam/model-reviews",
        prompt_template: str = "docs/calibration/three-model-calibration-prompt-template.md",
        schema: str = "wiki/usabo-open-exam/schema.md",
        shard_size: int = 50,
        questions_per_prompt: int = 1,
        batch_prefix: str = "full",
    ) -> dict[str, int]:
        """Prepare sharded prompt batches from every generated question page."""
        return prepare_sharded_prompts_from_questions(
            questions_root=questions_root,
            model_reviews_root=model_reviews_root,
            prompt_template_path=prompt_template,
            schema_path=schema,
            shard_size=shard_size,
            questions_per_prompt=questions_per_prompt,
            batch_prefix=batch_prefix,
        )


def main() -> None:
    fire.Fire(CalibrationReviewConsensusCli)


def _load_yaml(path: Path) -> dict[str, Any]:
    data = yaml.safe_load(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"Review YAML must be a mapping: {path}")
    return data


def _load_yaml_documents(path: Path) -> list[dict[str, Any]]:
    documents: list[dict[str, Any]] = []
    for index, document in enumerate(yaml.safe_load_all(path.read_text(encoding="utf-8")), start=1):
        if not document:
            continue
        if not isinstance(document, dict):
            raise ValueError(f"Raw YAML document must be a mapping: {path} document {index}")
        if not document.get("question_id"):
            raise ValueError(f"Raw YAML document missing question_id: {path} document {index}")
        documents.append(document)
    return documents


def _collect_question_records(
    comparisons: list[QuestionComparison],
    questions_root: Union[str, Path],
) -> dict[str, dict[str, Any]]:
    root = Path(questions_root)
    records: dict[str, dict[str, Any]] = {}
    for comparison in comparisons:
        year, number = comparison.question_id.split("-Q", maxsplit=1)
        path = root / year / f"Q{number}.md"
        if not path.exists():
            continue
        text = path.read_text(encoding="utf-8")
        match = re.search(r"^```yaml\n(.*?)\n```", text, flags=re.S | re.M)
        if not match:
            continue
        record = yaml.safe_load(match.group(1))
        if isinstance(record, dict):
            records[comparison.question_id] = record
    return records


def _add_review(
    grouped: dict[str, dict[str, dict[str, Any]]],
    review: dict[str, Any],
    *,
    model: str,
    source_path: Path,
) -> None:
    question_id = str(review.get("question_id") or source_path.stem)
    review.setdefault("model_name", model)
    grouped.setdefault(question_id, {})[model] = review
    logger.trace("Loaded {} review for {} from {}", model, question_id, source_path)


def _ensure_model_dirs(batch_path: Path) -> None:
    for model in MODEL_NAMES:
        (batch_path / model).mkdir(parents=True, exist_ok=True)


def _canonical_value(value: Any) -> tuple[Any, ...]:
    if value is None:
        return tuple()
    if isinstance(value, list):
        return tuple(sorted(str(item) for item in value))
    if isinstance(value, dict):
        return tuple(sorted((str(key), _canonical_value(item)) for key, item in value.items()))
    return (str(value),)


def _majority_value(values: list[Any]) -> Any:
    if not values:
        return None
    counts = Counter(_canonical_value(value) for value in values)
    canonical, count = counts.most_common(1)[0]
    if count < 2:
        return None
    for value in values:
        if _canonical_value(value) == canonical:
            return value
    return None


def _suggested_status(
    reviews: dict[str, dict[str, Any]],
    agreement_level: str,
    disputed_fields: list[str],
    missing_models: list[str],
) -> str:
    if missing_models:
        return "needs_review"

    recommended = {
        str(review.get("recommended_manual_status", "needs_review"))
        for review in reviews.values()
    }
    answer_flags = {
        str(review.get("answer_check", {}).get("agrees_with_key", "")).lower()
        for review in reviews.values()
        if isinstance(review.get("answer_check"), dict)
    }
    if "answer_key_missing" in recommended:
        return "answer_key_missing"
    if "answer_key_biology_ambiguous" in recommended or "false" in answer_flags:
        return "answer_key_biology_ambiguous"
    if "needs_answer_key_check" in recommended:
        return "model_flagged_answer_key_issue"
    if "subtopics" in disputed_fields:
        return "needs_review"
    if agreement_level == "full":
        return "reviewed"
    return "needs_review"


def _review_bucket(
    agreement_level: str,
    disputed_fields: list[str],
    suggested_status: str,
) -> str:
    if suggested_status in ANSWER_KEY_REVIEW_STATUSES:
        return "answer-key"
    if agreement_level == "low":
        return "low-agreement"
    if agreement_level == "full":
        return "full-agreement"
    if any(field in {"subtopics", "archetypes"} for field in disputed_fields):
        return "content-dispute"
    return "metadata-dispute"


def _format_model_split(comparison: QuestionComparison) -> str:
    if not comparison.disputed_fields:
        return "-"

    field_summaries: list[str] = []
    for field in comparison.disputed_fields:
        value_groups = comparison.field_value_groups.get(field, [])
        if not value_groups:
            continue
        group_summaries = [
            f"{', '.join(models)} -> `{_format_value(value)}`"
            for value, models in value_groups
        ]
        field_summaries.append(f"{field}: " + " / ".join(group_summaries))

    return "; ".join(field_summaries) if field_summaries else "-"


def _comparison_detail_lines(comparison: QuestionComparison) -> list[str]:
    lines = [
        f"### {comparison.question_id}",
        "",
        f"- Agreement: `{comparison.agreement_level}`",
        f"- Models present: {', '.join(comparison.models_present) if comparison.models_present else '-'}",
        f"- Missing models: {', '.join(comparison.missing_models) if comparison.missing_models else '-'}",
        f"- Suggested status: `{comparison.suggested_status}`",
        f"- Disputed fields: {', '.join(comparison.disputed_fields) if comparison.disputed_fields else '-'}",
        "",
        "Majority values:",
        "",
    ]
    for field in COMPARE_FIELDS:
        value = comparison.majority_values.get(field)
        lines.append(f"- `{field}`: `{_format_value(value)}`")
    lines.append("")

    if comparison.disputed_fields:
        lines.extend(["Model choices for disputed fields:", ""])
        for field in comparison.disputed_fields:
            lines.append(f"- `{field}`:")
            for value, models in comparison.field_value_groups.get(field, []):
                lines.append(f"  - `{_format_value(value)}`: {', '.join(models)}")
        lines.append("")
    return lines


def _group_field_values_by_model(
    reviews: dict[str, dict[str, Any]],
    field: str,
) -> list[tuple[Any, list[str]]]:
    grouped: dict[tuple[Any, ...], tuple[Any, list[str]]] = {}
    ordered_models = [model for model in MODEL_NAMES if model in reviews]
    ordered_models.extend(sorted(model for model in reviews if model not in MODEL_NAMES))
    for model in ordered_models:
        review = reviews[model]
        value = review.get(field)
        canonical = _canonical_value(value)
        if canonical not in grouped:
            grouped[canonical] = (value, [])
        grouped[canonical][1].append(model)

    return sorted(
        grouped.values(),
        key=lambda item: (-len(item[1]), _format_value(item[0])),
    )


def _format_value(value: Optional[Any]) -> str:
    if value is None:
        return "no majority"
    if isinstance(value, list):
        return ", ".join(str(item) for item in value) if value else "[]"
    return str(value)


if __name__ == "__main__":
    main()
