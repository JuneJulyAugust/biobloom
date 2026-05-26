"""Validate the 100-question USABO mastery pilot manifest."""

from __future__ import annotations

from pathlib import Path
import argparse
import re
import sys
from typing import Any
from typing import Optional
from typing import Union

import yaml


QUESTION_LINK_RE = re.compile(r"\[(\d{4}-Q\d{2})\]\((?:\.\./)?questions/(\d{4})/Q(\d{2})\.md\)")
YAML_BLOCK_RE = re.compile(r"```yaml\n(.*?)\n```", re.DOTALL)
SAFE_STUDENT_ANSWER_KEY_STATUSES = {"normal"}
MODEL_NAMES = ("codex", "claude", "gemini")
REQUIRED_MASTERY_FIELDS = (
    "model_name",
    "question_id",
    "answer_check",
    "key_biology_confidence",
    "confidence_reason",
    "caution_note",
    "correct_answer_explanation",
    "distractor_analysis",
    "hint_ladder",
    "core_concepts",
    "source_anchors",
    "misconception_tags",
    "reasoning_pattern",
    "generalization_note",
    "similar_questions",
    "mastery_checklist",
    "uncertainties",
)
SIMILAR_QUESTION_RELATIONSHIPS = {
    "same_concept",
    "same_reasoning",
    "same_skill",
    "same_misconception",
    "same_archetype",
}


class PilotValidationError(ValueError):
    """Raised when a mastery pilot manifest is not safe to use."""


def extract_manifest_question_links(manifest_path: Union[str, Path]) -> list[str]:
    """Return question IDs linked from a pilot manifest."""
    text = Path(manifest_path).read_text(encoding="utf-8")
    return [match.group(1) for match in QUESTION_LINK_RE.finditer(text)]


def prepare_mastery_prompts_from_manifest(
    manifest_path: Union[str, Path],
    batch_root: Union[str, Path],
    *,
    prompt_template_path: Union[str, Path] = "docs/mastery/three-model-mastery-note-prompt-template.md",
    schema_path: Union[str, Path] = "wiki/usabo-open-exam/schema.md",
    questions_per_prompt: int = 5,
) -> dict[str, int]:
    """Create mastery-note prompt packs from a pilot manifest."""
    if questions_per_prompt <= 0:
        raise ValueError("questions_per_prompt must be positive")

    manifest = Path(manifest_path)
    batch = Path(batch_root)
    prompt_dir = batch / "prompts"
    prompt_dir.mkdir(parents=True, exist_ok=True)

    template = Path(prompt_template_path).read_text(encoding="utf-8")
    schema = Path(schema_path).read_text(encoding="utf-8")
    question_items = extract_manifest_question_items(manifest)

    prompt_count = 0
    for pack_index, start in enumerate(range(0, len(question_items), questions_per_prompt), start=1):
        pack = question_items[start:start + questions_per_prompt]
        output_name = pack[0][0] + ".md" if len(pack) == 1 else f"pack-{pack_index:03d}.md"
        question_texts = [
            (question_id, question_path.read_text(encoding="utf-8"))
            for question_id, question_path in pack
        ]
        (prompt_dir / output_name).write_text(
            render_mastery_prompt_pack(template=template, schema=schema, question_texts=question_texts),
            encoding="utf-8",
        )
        prompt_count += 1

    _ensure_model_output_dirs(batch)
    return {"prompt_count": prompt_count, "question_count": len(question_items)}


def extract_manifest_question_items(manifest_path: Union[str, Path]) -> list[tuple[str, Path]]:
    """Return unique `(question_id, page_path)` pairs linked from a pilot manifest."""
    manifest = Path(manifest_path)
    text = manifest.read_text(encoding="utf-8")
    items: list[tuple[str, Path]] = []
    seen: set[str] = set()
    for match in QUESTION_LINK_RE.finditer(text):
        question_id = match.group(1)
        if question_id in seen:
            continue
        year = match.group(2)
        number = match.group(3)
        items.append((question_id, (manifest.parent / f"../questions/{year}/Q{number}.md").resolve()))
        seen.add(question_id)
    return items


def render_mastery_prompt_pack(*, template: str, schema: str, question_texts: list[tuple[str, str]]) -> str:
    """Render one mastery-note prompt pack."""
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


def validate_pilot_manifest(
    manifest_path: Union[str, Path],
    *,
    wiki_root: Union[str, Path] = "wiki/usabo-open-exam",
    expected_count: int = 100,
) -> dict[str, int]:
    """Validate that a pilot manifest is complete and points to existing records."""
    manifest = Path(manifest_path)
    wiki = Path(wiki_root)
    question_ids = extract_manifest_question_links(manifest)

    errors: list[str] = []
    if len(question_ids) != expected_count:
        errors.append(f"Expected {expected_count} questions, found {len(question_ids)}")

    duplicates = sorted({question_id for question_id in question_ids if question_ids.count(question_id) > 1})
    if duplicates:
        errors.append(f"Duplicate question IDs: {', '.join(duplicates)}")

    missing = [
        question_id for question_id in question_ids
        if not _question_page_path(wiki, question_id).exists()
    ]
    if missing:
        errors.append(f"Missing question pages: {', '.join(missing)}")

    unsafe_count = 0
    for question_id in question_ids:
        page_path = _question_page_path(wiki, question_id)
        if not page_path.exists():
            continue
        record = load_question_record(page_path)
        answer_status = str(record.get("answer_key_status", ""))
        if answer_status not in SAFE_STUDENT_ANSWER_KEY_STATUSES:
            unsafe_count += 1

    if errors:
        raise PilotValidationError("; ".join(errors))

    return {"question_count": len(question_ids), "unsafe_question_count": unsafe_count}


def validate_mastery_review_file(review_path: Union[str, Path], *, model: Optional[str] = None) -> dict[str, int]:
    """Validate one model-produced mastery-note YAML file."""
    path = Path(review_path)
    try:
        documents = [document for document in yaml.safe_load_all(path.read_text(encoding="utf-8")) if document]
    except yaml.YAMLError as exc:
        raise PilotValidationError(f"Invalid mastery YAML in {path}: {exc}") from exc

    if not documents:
        raise PilotValidationError(f"Invalid mastery YAML in {path}: no YAML documents found")

    for index, document in enumerate(documents, start=1):
        if not isinstance(document, dict):
            raise PilotValidationError(f"Invalid mastery YAML in {path}: document {index} is not a mapping")
        _validate_mastery_document(document, path=path, index=index, model=model)

    return {"document_count": len(documents)}


def load_question_record(question_page_path: Union[str, Path]) -> dict[str, Any]:
    """Load the first YAML record embedded in a per-question Markdown page."""
    text = Path(question_page_path).read_text(encoding="utf-8")
    match = YAML_BLOCK_RE.search(text)
    if not match:
        raise PilotValidationError(f"Missing YAML record: {question_page_path}")
    data = yaml.safe_load(match.group(1))
    if not isinstance(data, dict):
        raise PilotValidationError(f"YAML record must be a mapping: {question_page_path}")
    return data


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    subparsers = parser.add_subparsers(dest="command")

    validate_parser = subparsers.add_parser("validate-manifest")
    validate_parser.add_argument("manifest_path")
    validate_parser.add_argument("--wiki-root", default="wiki/usabo-open-exam")
    validate_parser.add_argument("--expected-count", type=int, default=100)

    prompt_parser = subparsers.add_parser("prepare-prompts")
    prompt_parser.add_argument("manifest_path")
    prompt_parser.add_argument("batch_root")
    prompt_parser.add_argument("--prompt-template", default="docs/mastery/three-model-mastery-note-prompt-template.md")
    prompt_parser.add_argument("--schema", default="wiki/usabo-open-exam/schema.md")
    prompt_parser.add_argument("--questions-per-prompt", type=int, default=5)

    if argv is None:
        argv = sys.argv[1:]
    if argv and argv[0] not in {"validate-manifest", "prepare-prompts"}:
        argv = ["validate-manifest", *argv]
    args = parser.parse_args(argv)

    if args.command == "prepare-prompts":
        result = prepare_mastery_prompts_from_manifest(
            args.manifest_path,
            args.batch_root,
            prompt_template_path=args.prompt_template,
            schema_path=args.schema,
            questions_per_prompt=args.questions_per_prompt,
        )
        print(f"Prepared {result['prompt_count']} mastery prompt packs for {result['question_count']} questions")
        return 0

    result = validate_pilot_manifest(
        args.manifest_path,
        wiki_root=args.wiki_root,
        expected_count=args.expected_count,
    )
    print(
        f"Validated {result['question_count']} questions "
        f"({result['unsafe_question_count']} answer-key irregularities)"
    )
    return 0


def _question_page_path(wiki_root: Path, question_id: str) -> Path:
    year, number = question_id.split("-Q")
    return wiki_root / "questions" / year / f"Q{number}.md"


def _ensure_model_output_dirs(batch_path: Path) -> None:
    for model in MODEL_NAMES:
        for dirname in ("raw", "logs", "failures"):
            (batch_path / model / dirname).mkdir(parents=True, exist_ok=True)


def _validate_mastery_document(
    document: dict[str, Any],
    *,
    path: Path,
    index: int,
    model: Optional[str],
) -> None:
    missing = [field for field in REQUIRED_MASTERY_FIELDS if field not in document]
    if missing:
        raise PilotValidationError(
            f"Invalid mastery YAML in {path}: document {index} missing required fields: {', '.join(missing)}"
        )
    if model and document.get("model_name") != model:
        raise PilotValidationError(
            f"Invalid mastery YAML in {path}: document {index} model_name "
            f"{document.get('model_name')!r} does not match {model!r}"
        )
    if not re.fullmatch(r"\d{4}-Q\d{2}", str(document.get("question_id"))):
        raise PilotValidationError(f"Invalid mastery YAML in {path}: document {index} invalid question_id")

    _require_mapping(document, "answer_check", path, index)
    _require_mapping(document, "distractor_analysis", path, index)
    for field in ("hint_ladder", "core_concepts", "misconception_tags", "mastery_checklist", "uncertainties"):
        _require_list(document, field, path, index)

    similar_questions = _require_list(document, "similar_questions", path, index)
    for item_index, item in enumerate(similar_questions, start=1):
        if not isinstance(item, dict):
            raise PilotValidationError(
                f"Invalid mastery YAML in {path}: document {index} similar_questions item {item_index} is not a mapping"
            )
        if not re.fullmatch(r"\d{4}-Q\d{2}", str(item.get("question_id"))):
            raise PilotValidationError(
                f"Invalid mastery YAML in {path}: document {index} similar_questions item {item_index} invalid question_id"
            )
        if item.get("relationship") not in SIMILAR_QUESTION_RELATIONSHIPS:
            raise PilotValidationError(
                f"Invalid mastery YAML in {path}: document {index} "
                f"invalid similar question relationship: {item.get('relationship')!r}"
            )
        if not str(item.get("reason", "")).strip():
            raise PilotValidationError(
                f"Invalid mastery YAML in {path}: document {index} similar_questions item {item_index} missing reason"
            )


def _require_mapping(document: dict[str, Any], field: str, path: Path, index: int) -> dict[str, Any]:
    value = document.get(field)
    if not isinstance(value, dict):
        raise PilotValidationError(f"Invalid mastery YAML in {path}: document {index} field {field} must be a mapping")
    return value


def _require_list(document: dict[str, Any], field: str, path: Path, index: int) -> list[Any]:
    value = document.get(field)
    if not isinstance(value, list):
        raise PilotValidationError(f"Invalid mastery YAML in {path}: document {index} field {field} must be a list")
    return value


if __name__ == "__main__":
    raise SystemExit(main())
