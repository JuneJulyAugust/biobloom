"""Lightweight validation for parsed USABO Open Exam Markdown files."""

from __future__ import annotations

from dataclasses import asdict
from dataclasses import dataclass
from enum import Enum
from pathlib import Path
import argparse
import json
import re
from typing import Iterable
from typing import Optional
from typing import Union


QUESTION_HEADING_RE = re.compile(r"(?m)^###\s+(\d{1,2})\.\s+")
CHOICE_RE = re.compile(r"(?m)^-\s+\[[ xX]?\]\s+\*\*([A-E])\.\*\*")
IMAGE_RE = re.compile(r"!\[[^\]]*\]\(([^)]+)\)")
ANSWER_TABLE_ROW_RE = re.compile(r"^\|\s*(\d{1,2})\s*\|\s*([A-E])\s*\|")


class AnswerStatus(str, Enum):
    """Normalized status for answer-key entries."""

    NORMAL = "normal"
    MISSING = "missing"
    DISREGARDED = "disregarded"
    OR_ANSWER = "or_answer"
    MULTI_ANSWER = "multi_answer"
    NEEDS_VERIFICATION = "needs_verification"


@dataclass(frozen=True)
class AnswerEntry:
    value: str
    status: AnswerStatus


@dataclass(frozen=True)
class AnswerKey:
    path: str
    answers: dict[int, str]
    notes: list[str]


@dataclass(frozen=True)
class QuestionBlock:
    number: int
    text: str
    choices: list[str]
    image_paths: list[str]


@dataclass(frozen=True)
class ExamValidationReport:
    year: int
    exam_path: str
    answer_key_path: Optional[str]
    question_count: int
    expected_question_count: int
    question_numbers: list[int]
    duplicate_question_numbers: list[int]
    missing_question_numbers: list[int]
    missing_answer_numbers: list[int]
    extra_answer_numbers: list[int]
    broken_image_paths: list[str]
    irregular_answers: dict[int, str]
    option_count_warnings: dict[int, int]
    warnings: list[str]
    errors: list[str]

    @property
    def ok(self) -> bool:
        return not self.errors


def extract_question_blocks(markdown: str) -> list[QuestionBlock]:
    """Extract question blocks from converted Open Exam Markdown."""
    matches = list(QUESTION_HEADING_RE.finditer(markdown))
    blocks: list[QuestionBlock] = []
    answer_key_start = _answer_key_start(markdown)

    for index, match in enumerate(matches):
        start = match.start()
        end = matches[index + 1].start() if index + 1 < len(matches) else len(markdown)
        if answer_key_start is not None and end > answer_key_start:
            end = answer_key_start
        text = markdown[start:end]
        blocks.append(
            QuestionBlock(
                number=int(match.group(1)),
                text=text,
                choices=CHOICE_RE.findall(text),
                image_paths=IMAGE_RE.findall(text),
            )
        )

    return blocks


def extract_embedded_answer_key(markdown: str) -> dict[int, str]:
    """Extract a simple answer-key table embedded in Markdown, used by 2003."""
    answers: dict[int, str] = {}
    in_answer_key = False

    for line in markdown.splitlines():
        stripped = line.strip()
        if stripped.startswith("## Answer Key"):
            in_answer_key = True
            continue
        if in_answer_key and stripped.startswith("## ") and not stripped.startswith("## Answer Key"):
            break
        if not in_answer_key:
            continue

        match = ANSWER_TABLE_ROW_RE.match(stripped)
        if match:
            answers[int(match.group(1))] = match.group(2).strip()

    return answers


def load_answer_key(path: Union[str, Path]) -> AnswerKey:
    """Load either flat answer JSON or nested `answers` JSON."""
    answer_path = Path(path)
    data = json.loads(answer_path.read_text(encoding="utf-8"))
    raw_answers = data.get("answers", data) if isinstance(data, dict) else {}
    notes = data.get("notes", []) if isinstance(data, dict) else []

    answers: dict[int, str] = {}
    for raw_number, raw_answer in raw_answers.items():
        if not str(raw_number).isdigit():
            continue
        answers[int(raw_number)] = str(raw_answer).strip()

    return AnswerKey(path=str(answer_path), answers=answers, notes=[str(note) for note in notes])


def classify_answer(value: Optional[str]) -> AnswerEntry:
    """Classify answer-key values into wiki status buckets."""
    normalized = "" if value is None else str(value).strip()
    compact = normalized.upper()

    if not normalized:
        return AnswerEntry(value=normalized, status=AnswerStatus.MISSING)
    if "DISREGARDED" in compact:
        return AnswerEntry(value=normalized, status=AnswerStatus.DISREGARDED)
    if " OR " in compact:
        return AnswerEntry(value=normalized, status=AnswerStatus.OR_ANSWER)
    if "," in compact or len(re.findall(r"[A-E]", compact)) > 1:
        return AnswerEntry(value=normalized, status=AnswerStatus.MULTI_ANSWER)
    if re.fullmatch(r"[A-E]", compact):
        return AnswerEntry(value=normalized, status=AnswerStatus.NORMAL)
    return AnswerEntry(value=normalized, status=AnswerStatus.NEEDS_VERIFICATION)


def validate_exam_directory(year_dir: Union[str, Path]) -> ExamValidationReport:
    """Validate one `raw/usabo-open-exam/markdown/YYYY` exam directory."""
    exam_dir = Path(year_dir)
    year = _year_from_dir(exam_dir)
    exam_path = _find_exam_markdown(exam_dir, year)
    markdown = exam_path.read_text(encoding="utf-8")
    question_blocks = extract_question_blocks(markdown)
    answer_key = _load_answer_key_for_exam(exam_dir, markdown)

    question_numbers = [block.number for block in question_blocks]
    unique_question_numbers = sorted(set(question_numbers))
    expected_question_count = expected_count_for_year(year)

    duplicate_question_numbers = _duplicates(question_numbers)
    missing_question_numbers = [
        number for number in range(1, max(unique_question_numbers or [0]) + 1)
        if number not in set(unique_question_numbers)
    ]
    answer_numbers = set(answer_key.answers)
    question_number_set = set(unique_question_numbers)

    missing_answer_numbers = sorted(question_number_set - answer_numbers)
    extra_answer_numbers = sorted(answer_numbers - question_number_set)
    broken_image_paths = _find_broken_image_paths(exam_dir, question_blocks)
    irregular_answers = {
        number: entry.status.value
        for number, answer in sorted(answer_key.answers.items())
        if (entry := classify_answer(answer)).status != AnswerStatus.NORMAL
    }
    option_count_warnings = _option_count_warnings(year, question_blocks)

    warnings: list[str] = []
    errors: list[str] = []
    if len(question_blocks) != expected_question_count:
        warnings.append(f"expected {expected_question_count} questions, found {len(question_blocks)}")
    if duplicate_question_numbers:
        errors.append(f"duplicate question numbers: {_join_numbers(duplicate_question_numbers)}")
    if missing_question_numbers:
        errors.append(f"missing question numbers: {_join_numbers(missing_question_numbers)}")
    if not answer_key.answers:
        errors.append("missing or empty answer key")

    return ExamValidationReport(
        year=year,
        exam_path=str(exam_path),
        answer_key_path=answer_key.path or None,
        question_count=len(question_blocks),
        expected_question_count=expected_question_count,
        question_numbers=question_numbers,
        duplicate_question_numbers=duplicate_question_numbers,
        missing_question_numbers=missing_question_numbers,
        missing_answer_numbers=missing_answer_numbers,
        extra_answer_numbers=extra_answer_numbers,
        broken_image_paths=broken_image_paths,
        irregular_answers=irregular_answers,
        option_count_warnings=option_count_warnings,
        warnings=warnings,
        errors=errors,
    )


def validate_corpus(root: Union[str, Path] = "raw/usabo-open-exam/markdown") -> list[ExamValidationReport]:
    """Validate every year directory under a Markdown corpus root."""
    root_path = Path(root)
    reports = []
    for year_dir in sorted(path for path in root_path.iterdir() if path.is_dir() and path.name.isdigit()):
        reports.append(validate_exam_directory(year_dir))
    return reports


def report_to_dict(report: ExamValidationReport) -> dict[str, object]:
    return asdict(report) | {"ok": report.ok}


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", nargs="?", default="raw/usabo-open-exam/markdown", help="Corpus root or one year directory")
    parser.add_argument("--json", action="store_true", help="Write JSON instead of a text summary")
    args = parser.parse_args(argv)

    root = Path(args.root)
    reports = [validate_exam_directory(root)] if root.name.isdigit() else validate_corpus(root)

    if args.json:
        print(json.dumps([report_to_dict(report) for report in reports], indent=2, sort_keys=True))
    else:
        _print_text_summary(reports)

    return 1 if any(report.errors for report in reports) else 0


def expected_count_for_year(year: int) -> int:
    return 35 if year == 2003 else 50


def _year_from_dir(exam_dir: Path) -> int:
    if not exam_dir.name.isdigit():
        raise ValueError(f"Expected year directory, got {exam_dir}")
    return int(exam_dir.name)


def _find_exam_markdown(exam_dir: Path, year: int) -> Path:
    candidates = sorted(exam_dir.glob(f"{year}_OpenExam.md"))
    if not candidates:
        raise FileNotFoundError(f"No {year}_OpenExam.md found in {exam_dir}")
    return candidates[0]


def load_answer_key_for_exam(exam_dir: Union[str, Path], markdown: str) -> AnswerKey:
    """Load a year directory's answer key, falling back to an embedded table."""
    return _load_answer_key_for_exam(Path(exam_dir), markdown)


def _load_answer_key_for_exam(exam_dir: Path, markdown: str) -> AnswerKey:
    candidates = sorted(exam_dir.glob("*answer_key*.json")) + sorted(exam_dir.glob("answer_key.json"))
    # Preserve order but remove duplicate paths when answer_key.json matches both patterns.
    unique_candidates = list(dict.fromkeys(candidates))
    if unique_candidates:
        return load_answer_key(unique_candidates[0])

    embedded_answers = extract_embedded_answer_key(markdown)
    return AnswerKey(path="", answers=embedded_answers, notes=["embedded Markdown answer table"])


def _answer_key_start(markdown: str) -> Optional[int]:
    match = re.search(r"(?m)^##\s+Answer Key\b", markdown)
    return match.start() if match else None


def _duplicates(values: Iterable[int]) -> list[int]:
    seen: set[int] = set()
    duplicates: set[int] = set()
    for value in values:
        if value in seen:
            duplicates.add(value)
        seen.add(value)
    return sorted(duplicates)


def _find_broken_image_paths(exam_dir: Path, question_blocks: list[QuestionBlock]) -> list[str]:
    broken: set[str] = set()
    for block in question_blocks:
        for image_path in block.image_paths:
            if image_path.startswith(("http://", "https://")):
                continue
            if not (exam_dir / image_path).exists():
                broken.add(image_path)
    return sorted(broken)


def _option_count_warnings(year: int, question_blocks: list[QuestionBlock]) -> dict[int, int]:
    expected_options = 4 if year == 2003 else 5
    warnings = {}
    for block in question_blocks:
        if len(block.choices) != expected_options:
            warnings[block.number] = len(block.choices)
    return warnings


def _join_numbers(numbers: Iterable[int]) -> str:
    return ", ".join(str(number) for number in numbers)


def _print_text_summary(reports: list[ExamValidationReport]) -> None:
    for report in reports:
        status = "ERROR" if report.errors else "OK"
        print(f"{status} {report.year}: {report.question_count}/{report.expected_question_count} questions")
        for warning in report.warnings:
            print(f"  warning: {warning}")
        for error in report.errors:
            print(f"  error: {error}")
        if report.missing_answer_numbers:
            print(f"  missing answers: {_join_numbers(report.missing_answer_numbers)}")
        if report.extra_answer_numbers:
            print(f"  extra answers: {_join_numbers(report.extra_answer_numbers)}")
        if report.broken_image_paths:
            print(f"  broken images: {len(report.broken_image_paths)}")
        if report.irregular_answers:
            print(f"  irregular answers: {len(report.irregular_answers)}")
        if report.option_count_warnings:
            print(f"  option-count warnings: {len(report.option_count_warnings)}")


if __name__ == "__main__":
    raise SystemExit(main())
