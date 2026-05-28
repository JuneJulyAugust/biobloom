"""Build the all-chapter authored-question rollout checkpoint."""

from __future__ import annotations

from pathlib import Path
from typing import Any
from typing import Optional
from typing import Union
import argparse
import json
import re


CHAPTER_DIR_RE = re.compile(r"^(ch\d{2})-")


def build_rollout(demand_report: dict[str, Any], campbell_root: Union[str, Path]) -> dict[str, Any]:
    root = Path(campbell_root)
    chapter_dirs = discover_chapter_dirs(root)
    chapters: dict[str, Any] = {}

    for chapter, demand in sorted(demand_report["chapters"].items()):
        target = int(demand["recommended_question_count"])
        chapter_dir = chapter_dirs.get(chapter)
        authored_count = count_authored_questions(chapter_dir) if chapter_dir else 0
        remaining = max(0, target - authored_count)
        chapters[chapter] = {
            "chapter": chapter,
            "title": read_chapter_title(chapter_dir) if chapter_dir else chapter,
            "chapter_path": str(chapter_dir.relative_to(root)) if chapter_dir else None,
            "authored_question_dir": str((chapter_dir / "authored-questions").relative_to(root))
            if chapter_dir
            else None,
            "status": status_for_count(authored_count, target),
            "authored_question_count": authored_count,
            "target_question_count": target,
            "remaining_question_count": remaining,
            "demand_bucket": demand["demand_bucket"],
            "demand": demand["demand"],
            "primary_count": demand["primary_count"],
            "primary_secondary_count": demand["primary_secondary_count"],
            "recent_primary_secondary_count": demand["recent_primary_secondary_count"],
            "progression_mix": demand["progression_mix"],
            "concept_targets": demand["concepts"],
        }

    summary = summarize(chapters)
    return {
        "generated_from": {
            "demand_report": "wiki/usabo-open-exam/pillar4-chapter-demand.json",
            "campbell_root": str(root),
            "chapter_count": len(chapters),
        },
        "summary": summary,
        "next_batches": next_batches(chapters),
        "chapters": chapters,
    }


def discover_chapter_dirs(campbell_root: Path) -> dict[str, Path]:
    chapter_dirs: dict[str, Path] = {}
    for path in sorted(campbell_root.glob("ch*-*/index.md")):
        match = CHAPTER_DIR_RE.match(path.parent.name)
        if match:
            chapter_dirs[match.group(1)] = path.parent
    return chapter_dirs


def read_chapter_title(chapter_dir: Optional[Path]) -> str:
    if chapter_dir is None:
        return "Unknown chapter"
    index = chapter_dir / "index.md"
    if not index.exists():
        return chapter_dir.name
    for line in index.read_text(encoding="utf-8").splitlines():
        if line.startswith("# "):
            return line.removeprefix("# ").strip()
    return chapter_dir.name


def count_authored_questions(chapter_dir: Optional[Path]) -> int:
    if chapter_dir is None:
        return 0
    authored_root = chapter_dir / "authored-questions"
    if not authored_root.exists():
        return 0
    return len(list(authored_root.glob("Q*.md")))


def status_for_count(authored_count: int, target: int) -> str:
    if authored_count == 0:
        return "not_started"
    if authored_count < target:
        return "in_progress"
    if authored_count == target:
        return "complete"
    return "over_target"


def summarize(chapters: dict[str, Any]) -> dict[str, int]:
    return {
        "chapter_count": len(chapters),
        "complete_chapter_count": sum(1 for row in chapters.values() if row["status"] == "complete"),
        "in_progress_chapter_count": sum(
            1 for row in chapters.values() if row["status"] == "in_progress"
        ),
        "not_started_chapter_count": sum(
            1 for row in chapters.values() if row["status"] == "not_started"
        ),
        "target_question_count": sum(row["target_question_count"] for row in chapters.values()),
        "authored_question_count": sum(row["authored_question_count"] for row in chapters.values()),
        "remaining_question_count": sum(row["remaining_question_count"] for row in chapters.values()),
    }


def next_batches(chapters: dict[str, Any]) -> list[dict[str, Any]]:
    remaining = [row for row in chapters.values() if row["remaining_question_count"] > 0]
    high_demand = [
        row["chapter"]
        for row in sorted(
            remaining,
            key=lambda row: (
                row["demand_bucket"] != "high",
                -row["primary_secondary_count"],
                row["chapter"],
            ),
        )
        if row["demand_bucket"] == "high"
    ]
    standard = [
        row["chapter"]
        for row in sorted(
            remaining,
            key=lambda row: (-row["primary_secondary_count"], row["chapter"]),
        )
        if row["demand_bucket"] == "standard"
    ]
    floor = [
        row["chapter"]
        for row in sorted(
            remaining,
            key=lambda row: (-row["primary_secondary_count"], row["chapter"]),
        )
        if row["demand_bucket"] == "floor"
    ]
    batches = []
    if high_demand:
        batches.append({"name": "high_demand", "chapters": high_demand})
    if standard:
        batches.append({"name": "standard_demand", "chapters": standard})
    if floor:
        batches.append({"name": "floor_demand", "chapters": floor})
    return batches


def render_markdown(rollout: dict[str, Any]) -> str:
    summary = rollout["summary"]
    lines = [
        "# Authored Question Rollout",
        "",
        "Source of truth: `wiki/usabo-open-exam/pillar4-chapter-demand.json`.",
        "",
        "## Summary",
        "",
        f"- Chapters: {summary['chapter_count']}",
        f"- Complete chapters: {summary['complete_chapter_count']}",
        f"- In-progress chapters: {summary['in_progress_chapter_count']}",
        f"- Not-started chapters: {summary['not_started_chapter_count']}",
        f"- Authored questions: {summary['authored_question_count']}",
        f"- Target questions: {summary['target_question_count']}",
        f"- Remaining questions: {summary['remaining_question_count']}",
        "",
        "## Next Batches",
        "",
    ]
    for batch in rollout["next_batches"]:
        lines.append(f"- **{batch['name']}**: {', '.join(batch['chapters'])}")
    if not rollout["next_batches"]:
        lines.append("- All chapters have met their current targets.")

    lines.extend(
        [
            "",
            "## Chapter Status",
            "",
            "| Chapter | Status | Authored | Target | Remaining | Bucket | Primary + Secondary | Recent |",
            "| --- | --- | ---: | ---: | ---: | --- | ---: | ---: |",
        ]
    )
    for row in sorted(
        rollout["chapters"].values(),
        key=lambda row: (
            row["status"] == "complete",
            -row["target_question_count"],
            -row["primary_secondary_count"],
            row["chapter"],
        ),
    ):
        lines.append(
            f"| {row['chapter']} | {row['status']} | {row['authored_question_count']} | "
            f"{row['target_question_count']} | {row['remaining_question_count']} | "
            f"{row['demand_bucket']} | {row['primary_secondary_count']} | "
            f"{row['recent_primary_secondary_count']} |"
        )

    lines.extend(
        [
            "",
            "## Concept Targets",
            "",
            "| Chapter | Concept | Target | Historical questions | Bridges |",
            "| --- | --- | ---: | ---: | --- |",
        ]
    )
    for row in sorted(rollout["chapters"].values(), key=lambda row: row["chapter"]):
        for concept in row["concept_targets"]:
            bridges = ", ".join(concept.get("historical_bridges", []))
            lines.append(
                f"| {row['chapter']} | {concept['concept']} | "
                f"{concept['recommended_question_count']} | "
                f"{concept.get('historical_question_count', 0)} | {bridges} |"
            )

    lines.extend(["", "## Completed Chapter Details", ""])
    completed = [row for row in rollout["chapters"].values() if row["status"] == "complete"]
    if not completed:
        lines.append("No chapter has met its target yet.")
    for row in sorted(completed, key=lambda row: row["chapter"]):
        lines.extend(
            [
                f"### {row['chapter']} - {row['title']}",
                "",
                f"- Authored: {row['authored_question_count']} / {row['target_question_count']}",
                f"- Demand bucket: {row['demand_bucket']}",
                f"- Authored directory: `{row['authored_question_dir']}`",
                "",
            ]
        )
    return "\n".join(lines).rstrip() + "\n"


def write_outputs(rollout: dict[str, Any], campbell_root: Union[str, Path]) -> None:
    root = Path(campbell_root)
    (root / "authored-question-rollout.json").write_text(
        json.dumps(rollout, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )
    (root / "authored-question-rollout.md").write_text(render_markdown(rollout), encoding="utf-8")


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--demand-report", default="wiki/usabo-open-exam/pillar4-chapter-demand.json")
    parser.add_argument("--campbell-root", default="wiki/campbell-12e")
    args = parser.parse_args(argv)
    demand_report = json.loads(Path(args.demand_report).read_text(encoding="utf-8"))
    rollout = build_rollout(demand_report, args.campbell_root)
    write_outputs(rollout, args.campbell_root)
    print(
        "Wrote authored question rollout: "
        f"{rollout['summary']['authored_question_count']} authored, "
        f"{rollout['summary']['remaining_question_count']} remaining"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
