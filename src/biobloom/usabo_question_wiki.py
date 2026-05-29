"""Generate private per-question wiki pages from parsed USABO Markdown."""

from __future__ import annotations

from pathlib import Path
import argparse
import re
from typing import Optional
from typing import Union

from biobloom.usabo_markdown_validation import AnswerKey
from biobloom.usabo_markdown_validation import QuestionBlock
from biobloom.usabo_markdown_validation import classify_answer
from biobloom.usabo_markdown_validation import extract_question_blocks
from biobloom.usabo_markdown_validation import load_answer_key_for_exam


IMAGE_LINK_RE = re.compile(r"(!\[[^\]]*\]\()([^)]+)(\))")
CHOICE_LINE_RE = re.compile(r"(?m)^-\s+\[[ xX]?\]\s+\*\*[A-E]\.\*\*.*$")
IMAGE_LINE_RE = re.compile(r"(?m)^!\[[^\]]*\]\([^)]+\)\s*$")


def generate_question_pages(
    corpus_root: Union[str, Path] = "raw/usabo-open-exam/markdown",
    wiki_root: Union[str, Path] = "wiki/usabo-open-exam",
) -> dict[str, int]:
    """Generate one full-text private wiki page per parsed official question."""
    corpus_path = Path(corpus_root)
    wiki_path = Path(wiki_root)
    question_count = 0
    year_count = 0

    questions_root = wiki_path / "questions"
    questions_root.mkdir(parents=True, exist_ok=True)

    year_dirs = sorted(path for path in corpus_path.iterdir() if path.is_dir() and path.name.isdigit())
    for year_dir in year_dirs:
        year = int(year_dir.name)
        exam_path = year_dir / f"{year}_OpenExam.md"
        if not exam_path.exists():
            continue

        markdown = exam_path.read_text(encoding="utf-8")
        answer_key = load_answer_key_for_exam(year_dir, markdown)
        blocks = extract_question_blocks(markdown)

        output_dir = questions_root / str(year)
        output_dir.mkdir(parents=True, exist_ok=True)
        for block in blocks:
            page_path = output_dir / f"Q{block.number:02d}.md"
            page_path.write_text(
                render_question_page(
                    year=year,
                    block=block,
                    answer_key=answer_key,
                    source_markdown=str(exam_path),
                ),
                encoding="utf-8",
            )
            question_count += 1

        _write_year_index(questions_root, year, blocks)
        year_count += 1

    _write_questions_index(questions_root, year_dirs)
    return {"year_count": year_count, "question_count": question_count}


def render_question_page(
    *,
    year: int,
    block: QuestionBlock,
    answer_key: AnswerKey,
    source_markdown: str,
) -> str:
    """Render one full-text private question page."""
    question_id = f"{year}-Q{block.number:02d}"
    answer = answer_key.answers.get(block.number, "")
    answer_entry = classify_answer(answer)
    official_answer_ref = answer_key.path or source_markdown
    question_text = _normalize_question_text(_rewrite_image_links(block.text.strip(), year))
    stem_word_count = _stem_word_count(block.text)
    stage = _stage_for_year(year)
    format_tags = _format_tags(answer_entry.status.value)

    return "\n".join(
        [
            f"# {question_id}",
            "",
            "```yaml",
            f"question_id: {question_id}",
            f"year: {year}",
            f"number: {block.number}",
            f"stage: {stage}",
            f"source_markdown: {source_markdown}",
            f"answer_key_status: {answer_entry.status.value}",
            f"official_answer_ref: {official_answer_ref}",
            f"answer_key: {answer_entry.value or 'pending'}",
            "content_policy: private_full_text_allowed",
            "include_full_text: true",
            "knowledge_pillars: []",
            "subtopics: []",
            "reasoning_tags: []",
            "format_tags:",
            *[f"  - {tag}" for tag in format_tags],
            "situational_tags: []",
            "distractor_roles: []",
            "difficulty_band: pending",
            "difficulty_axes:",
            "  recall: pending",
            "  conceptual: pending",
            "  data: pending",
            "  experimental: pending",
            "  integration: pending",
            f"stem_word_count: {stem_word_count}",
            "archetypes: []",
            "source_anchors:",
            "  campbell:",
            "    - pending",
            "  alberts:",
            "    - pending",
            "  vanders:",
            "    - pending",
            "  raven:",
            "    - pending",
            "  other:",
            "    - pending",
            'calibration_note: "pending"',
            "manual_status: needs_review",
            "```",
            "",
            "## Official Question Text",
            "",
            question_text,
            "",
            "## Calibration Review",
            "",
            "- Model reviews: pending",
            "- Consensus status: pending",
            "- Reviewer notes: pending",
            "",
        ]
    )


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--corpus-root", default="raw/usabo-open-exam/markdown")
    parser.add_argument("--wiki-root", default="wiki/usabo-open-exam")
    args = parser.parse_args(argv)
    result = generate_question_pages(args.corpus_root, args.wiki_root)
    print(f"Generated {result['question_count']} question pages across {result['year_count']} years")
    return 0


def _stage_for_year(year: int) -> str:
    if year <= 2008:
        return "Early"
    if year <= 2013:
        return "Middle"
    if year <= 2018:
        return "Late"
    return "Recent"


def _format_tags(answer_status: str) -> list[str]:
    if answer_status == "multi_answer":
        return ["select_all_multi_answer"]
    return ["single_answer"]


def _rewrite_image_links(text: str, year: int) -> str:
    def replace(match: re.Match[str]) -> str:
        target = match.group(2)
        if target.startswith(("http://", "https://", "../")):
            return match.group(0)
        return f"{match.group(1)}../../../../raw/usabo-open-exam/markdown/{year}/{target}{match.group(3)}"

    return IMAGE_LINK_RE.sub(replace, text)


def _normalize_question_text(text: str) -> str:
    return "\n".join(line.rstrip() for line in text.splitlines())


def _stem_word_count(text: str) -> int:
    without_choices = CHOICE_LINE_RE.sub("", text)
    without_images = IMAGE_LINE_RE.sub("", without_choices)
    without_heading = re.sub(r"^###\s+\d{1,2}\.\s+", "", without_images.strip())
    words = re.findall(r"[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)?", without_heading)
    return len(words)


def _write_year_index(questions_root: Path, year: int, blocks: list[QuestionBlock]) -> None:
    lines = [
        f"# {year} Question Pages",
        "",
        *[f"- [Q{block.number:02d}](Q{block.number:02d}.md)" for block in blocks],
        "",
    ]
    (questions_root / str(year) / "index.md").write_text("\n".join(lines), encoding="utf-8")


def _write_questions_index(questions_root: Path, year_dirs: list[Path]) -> None:
    lines = [
        "# Per-Question Records",
        "",
        "Private full-text records generated from `raw/usabo-open-exam/markdown`.",
        "",
        *[f"- [{year_dir.name}]({year_dir.name}/index.md)" for year_dir in year_dirs if year_dir.name.isdigit()],
        "",
    ]
    (questions_root / "index.md").write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    raise SystemExit(main())
