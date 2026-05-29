from collections import Counter
from pathlib import Path
import json
import re

import yaml


ROLLOUT_PATH = Path("wiki/campbell-12e/authored-question-rollout.json")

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


def parse_frontmatter(path: Path) -> tuple[str, dict]:
    text = path.read_text(encoding="utf-8")
    match = re.search(r"^```yaml\n(.*?)\n```", text, flags=re.DOTALL | re.MULTILINE)
    assert match, f"{path} is missing YAML frontmatter block"
    frontmatter = yaml.safe_load(match.group(1))
    assert isinstance(frontmatter, dict), f"{path} has invalid frontmatter"
    return text, frontmatter


def test_complete_authored_chapters_match_rollout_contract():
    rollout = json.loads(ROLLOUT_PATH.read_text(encoding="utf-8"))
    complete_chapters = [
        row for row in rollout["chapters"].values() if row["status"] == "complete"
    ]

    assert complete_chapters

    for chapter in complete_chapters:
        authored_root = Path("wiki/campbell-12e") / chapter["authored_question_dir"]
        question_files = sorted(authored_root.glob("Q*.md"))
        concept_targets = {
            row["concept"]: row["recommended_question_count"]
            for row in chapter["concept_targets"]
        }
        concept_counts = Counter()
        progression_counts = Counter()

        assert (authored_root / "index.md").exists()
        assert len(question_files) == chapter["target_question_count"]

        for index, path in enumerate(question_files, start=1):
            text, frontmatter = parse_frontmatter(path)
            expected_question_id = f"{chapter['chapter']}-AQ{index:03d}"

            assert path.name == f"Q{index:03d}.md"
            assert frontmatter["question_id"] == expected_question_id
            assert frontmatter["chapter"] == chapter["chapter"]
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
            assert text.count("Check yourself:") == 1

            concept_counts[frontmatter["concepts"][0]] += 1
            progression_counts[frontmatter["progression_stage"]] += 1

            for heading in REQUIRED_HEADINGS:
                assert heading in text, f"{expected_question_id} is missing {heading}"

        assert concept_counts == concept_targets
        assert progression_counts == chapter["progression_mix"]
