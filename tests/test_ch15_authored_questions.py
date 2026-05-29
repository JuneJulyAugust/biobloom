from collections import Counter
from pathlib import Path
import re

import yaml


QUESTION_ROOT = Path(
    "wiki/campbell-12e/ch15-the-chromosomal-basis-of-inheritance/authored-questions"
)

EXPECTED_CONCEPT_COUNTS = {
    "ch15/sex-linked-inheritance": 10,
    "ch15/chromosome-alterations": 6,
    "ch15/linkage-and-recombination": 6,
    "ch15/nonmendelian-inheritance": 3,
    "ch15/sex-determination-systems": 2,
    "ch15/x-inactivation": 2,
    "ch15/chromosome-theory-of-inheritance": 1,
}

EXPECTED_PROGRESSION_COUNTS = {
    "foundation_recall": 5,
    "rule_application": 8,
    "misconception_repair": 6,
    "bridge_reasoning": 8,
    "data_figure": 1,
    "quantitative": 2,
}

REQUIRED_HEADINGS = [
    "## Question",
    "## Analysis",
    "### In plain words",
    "### Core rule",
    "### What you need to know",
    "### Word roots / memory hooks",
    "### Hints",
    "### Try it yourself",
    "### Why this question is hard",
    "### Reasoning walkthrough",
    "### Gap check",
    "### Read more",
]

REVIEW_ROLES = {
    "middle_school_student",
    "undergraduate",
    "phd",
    "teacher",
    "exam_ramp",
}


def parse_question(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    match = re.search(r"^```yaml\n(.*?)\n```", text, flags=re.DOTALL | re.MULTILINE)
    assert match, f"{path} is missing YAML frontmatter block"
    return {"path": path, "text": text, "frontmatter": yaml.safe_load(match.group(1))}


def test_ch15_pilot_has_demand_guided_quota_and_format():
    question_files = sorted(QUESTION_ROOT.glob("Q*.md"))

    assert (QUESTION_ROOT / "index.md").exists()
    assert len(question_files) == 30

    concept_counts = Counter()
    progression_counts = Counter()

    for index, path in enumerate(question_files, start=1):
        parsed = parse_question(path)
        frontmatter = parsed["frontmatter"]
        text = parsed["text"]
        expected_question_id = f"ch15-AQ{index:03d}"

        assert path.name == f"Q{index:03d}.md"
        assert frontmatter["question_id"] == expected_question_id
        assert frontmatter["chapter"] == "ch15"
        assert frontmatter["question_type"] == "single_answer"
        assert frontmatter["status"] == "accepted"
        assert frontmatter["difficulty"] in {"foundation", "exam_ramp"}
        assert frontmatter["concepts"], f"{expected_question_id} has no concept tag"
        assert frontmatter["historical_bridges"], f"{expected_question_id} has no bridge"
        assert frontmatter["bridge_objective"], f"{expected_question_id} has no bridge objective"
        assert set(frontmatter["review"]) == REVIEW_ROLES
        assert set(frontmatter["review"].values()) == {"accepted"}
        assert f"# {expected_question_id}" in text
        assert re.search(r"### Answer - [A-E]", text), f"{expected_question_id} has no answer heading"

        primary_concept = frontmatter["concepts"][0]
        concept_counts[primary_concept] += 1
        progression_counts[frontmatter["progression_stage"]] += 1

        for heading in REQUIRED_HEADINGS:
            assert heading in text, f"{expected_question_id} is missing {heading}"

    assert concept_counts == EXPECTED_CONCEPT_COUNTS
    assert progression_counts == EXPECTED_PROGRESSION_COUNTS
