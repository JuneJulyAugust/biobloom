"""Validate the 100-question USABO mastery pilot manifest."""

from __future__ import annotations

from pathlib import Path
import argparse
import re
from typing import Any
from typing import Optional
from typing import Union

import yaml


QUESTION_LINK_RE = re.compile(r"\[(\d{4}-Q\d{2})\]\((?:\.\./)?questions/(\d{4})/Q(\d{2})\.md\)")
YAML_BLOCK_RE = re.compile(r"```yaml\n(.*?)\n```", re.DOTALL)
SAFE_STUDENT_ANSWER_KEY_STATUSES = {"normal"}


class PilotValidationError(ValueError):
    """Raised when a mastery pilot manifest is not safe to use."""


def extract_manifest_question_links(manifest_path: Union[str, Path]) -> list[str]:
    """Return question IDs linked from a pilot manifest."""
    text = Path(manifest_path).read_text(encoding="utf-8")
    return [match.group(1) for match in QUESTION_LINK_RE.finditer(text)]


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
    parser.add_argument("manifest_path")
    parser.add_argument("--wiki-root", default="wiki/usabo-open-exam")
    parser.add_argument("--expected-count", type=int, default=100)
    args = parser.parse_args(argv)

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


if __name__ == "__main__":
    raise SystemExit(main())
