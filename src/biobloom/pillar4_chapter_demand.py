"""Build pillar 4 chapter-demand data, tables, and plots."""

from __future__ import annotations

from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path
from typing import Any
from typing import Optional
from typing import Union
import argparse
import html
import json
import re

import yaml


RECENT_YEARS = tuple(range(2018, 2025))
BOOK_PAGE_RE = re.compile(r"book_page\s+(\d+)")
FRONTMATTER_RE = re.compile(r"```yaml\n(.*?)\n```", re.S)


@dataclass(frozen=True)
class QuestionRecord:
    question_id: str
    year: int
    number: int
    primary_chapter: str
    secondary_chapters: list[str]
    campbell_concepts: list[str]
    reasoning_tags: list[str]
    format_tags: list[str]
    difficulty_axes: dict[str, int]
    book_pages: list[int]

    @property
    def is_recent(self) -> bool:
        return self.year in RECENT_YEARS

    @property
    def chapter_mentions(self) -> list[str]:
        return [self.primary_chapter, *self.secondary_chapters]


def load_question_records(question_root: Union[str, Path]) -> list[QuestionRecord]:
    root = Path(question_root)
    records: list[QuestionRecord] = []
    for path in sorted(root.glob("20*/Q*.md")):
        text = path.read_text(encoding="utf-8")
        frontmatter = _load_frontmatter(text, path)
        question_id = str(frontmatter.get("question_id", f"{path.parent.name}-{path.stem}"))
        year = int(frontmatter.get("year", path.parent.name))
        number = int(frontmatter.get("number", path.stem.removeprefix("Q")))
        source_anchors = frontmatter.get("source_anchors") or {}
        campbell_anchors = _as_list(source_anchors.get("campbell"))
        records.append(
            QuestionRecord(
                question_id=question_id,
                year=year,
                number=number,
                primary_chapter=str(frontmatter.get("primary_chapter", "pending")),
                secondary_chapters=_as_list(frontmatter.get("secondary_chapters")),
                campbell_concepts=[
                    anchor
                    for anchor in campbell_anchors
                    if isinstance(anchor, str) and anchor.startswith("ch") and "/" in anchor
                ],
                reasoning_tags=_as_list(frontmatter.get("reasoning_tags")),
                format_tags=_as_list(frontmatter.get("format_tags")),
                difficulty_axes=_int_axes(frontmatter.get("difficulty_axes") or {}),
                book_pages=sorted({int(page) for page in BOOK_PAGE_RE.findall(text)}),
            )
        )
    return records


def _load_frontmatter(text: str, path: Path) -> dict[str, Any]:
    match = FRONTMATTER_RE.search(text)
    if not match:
        raise ValueError(f"{path} is missing a yaml frontmatter block")
    data = yaml.safe_load(match.group(1))
    if not isinstance(data, dict):
        raise ValueError(f"{path} has invalid yaml frontmatter")
    return data


def _as_list(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, list):
        return [str(item) for item in value if str(item) != "pending"]
    if isinstance(value, str):
        if value in {"", "pending", "[]"}:
            return []
        return [value]
    return []


def _int_axes(value: dict[str, Any]) -> dict[str, int]:
    axes: dict[str, int] = {}
    for key, raw in value.items():
        try:
            axes[str(key)] = int(raw)
        except (TypeError, ValueError):
            continue
    return axes


CHAPTERS = tuple(f"ch{number:02d}" for number in range(1, 57))
PROGRESSION_STAGES = (
    "foundation_recall",
    "rule_application",
    "misconception_repair",
    "bridge_reasoning",
    "data_figure",
    "quantitative",
)


def analyze_demand(records: list[QuestionRecord]) -> dict[str, Any]:
    primary_counts = Counter(record.primary_chapter for record in records)
    primary_secondary_counts = Counter(
        chapter for record in records for chapter in record.chapter_mentions if chapter.startswith("ch")
    )
    recent_counts = Counter(
        chapter
        for record in records
        if record.is_recent
        for chapter in record.chapter_mentions
        if chapter.startswith("ch")
    )
    concept_counts = Counter(concept for record in records for concept in record.campbell_concepts)
    concept_bridges: dict[str, set[str]] = defaultdict(set)
    for record in records:
        for concept in record.campbell_concepts:
            concept_bridges[concept].add(record.question_id)

    page_counts: Counter[str] = Counter()
    for record in records:
        for page in record.book_pages:
            page_counts[str(page)] += 1

    primary_total = sum(primary_counts.values()) or 1
    primary_secondary_total = sum(primary_secondary_counts.values()) or 1
    recent_total = sum(recent_counts.values()) or 1
    concept_count_by_chapter = _concept_count_by_chapter(concept_counts)
    concept_total = sum(concept_counts.values()) or 1
    complexity_by_chapter = _complexity_by_chapter(records)
    complexity_total = sum(complexity_by_chapter.values()) or 1

    chapters: dict[str, Any] = {}
    for chapter in CHAPTERS:
        primary_share = primary_counts[chapter] / primary_total
        primary_secondary_share = primary_secondary_counts[chapter] / primary_secondary_total
        recent_share = recent_counts[chapter] / recent_total
        concept_recurrence_share = concept_count_by_chapter[chapter] / concept_total
        reasoning_complexity_share = complexity_by_chapter[chapter] / complexity_total
        demand = (
            0.35 * primary_share
            + 0.20 * primary_secondary_share
            + 0.25 * recent_share
            + 0.10 * concept_recurrence_share
            + 0.10 * reasoning_complexity_share
        )
        bucket, target = bucket_for_demand(demand, primary_share, recent_share)
        concept_rows = _concept_rows_for_chapter(chapter, concept_counts, concept_bridges)
        chapters[chapter] = {
            "chapter": chapter,
            "primary_count": primary_counts[chapter],
            "primary_secondary_count": primary_secondary_counts[chapter],
            "recent_primary_secondary_count": recent_counts[chapter],
            "primary_share": round(primary_share, 6),
            "primary_secondary_share": round(primary_secondary_share, 6),
            "recent_primary_secondary_share": round(recent_share, 6),
            "concept_recurrence_share": round(concept_recurrence_share, 6),
            "reasoning_complexity_share": round(reasoning_complexity_share, 6),
            "demand": round(demand, 6),
            "demand_bucket": bucket,
            "recommended_question_count": target,
            "progression_mix": progression_mix_for_chapter(target, chapter, records),
            "concepts": allocate_concept_targets(concept_rows, target),
        }

    return {
        "generated_from": {
            "question_root": "wiki/usabo-open-exam/questions",
            "recent_years": list(RECENT_YEARS),
            "question_count": len(records),
        },
        "chapters": chapters,
        "page_coverage": [
            {"book_page": int(page), "question_count": count}
            for page, count in page_counts.most_common()
        ],
    }


def bucket_for_demand(
    demand: float, primary_share: float, recent_primary_secondary_share: float
) -> tuple[str, int]:
    if primary_share == 0 and recent_primary_secondary_share < 0.015:
        return "floor", 12
    if demand >= 0.050:
        return "very_high", 36
    if demand >= 0.030:
        return "high", 30
    if demand >= 0.015:
        return "standard", 20
    return "floor", 12


def progression_mix_for_chapter(
    target: int, chapter: str, records: list[QuestionRecord]
) -> dict[str, int]:
    chapter_records = [record for record in records if chapter in record.chapter_mentions]
    quantitative_signal = sum(
        1
        for record in chapter_records
        if "quantitative" in record.reasoning_tags
        or record.difficulty_axes.get("data", 0) > 0
        or record.difficulty_axes.get("integration", 0) >= 3
    )
    data_signal = sum(
        1
        for record in chapter_records
        if "data_figure" in record.reasoning_tags
        or "visual_spatial" in record.reasoning_tags
        or record.difficulty_axes.get("data", 0) >= 2
    )
    mix = {
        "foundation_recall": max(2, target // 6),
        "rule_application": max(3, target // 4),
        "misconception_repair": max(2, target // 6),
        "bridge_reasoning": max(3, target // 4),
        "data_figure": 2 if data_signal else 1,
        "quantitative": 3 if quantitative_signal else 1,
    }
    return _rebalance_mix(mix, target)


def allocate_concept_targets(concept_rows: list[dict[str, Any]], target: int) -> list[dict[str, Any]]:
    if not concept_rows:
        return []
    total_hits = sum(row["historical_question_count"] for row in concept_rows) or len(concept_rows)
    remaining = target
    allocated: list[dict[str, Any]] = []
    for row in concept_rows:
        count = max(1, round(target * row["historical_question_count"] / total_hits))
        allocated.append({**row, "recommended_question_count": count})
        remaining -= count
    while remaining != 0:
        ordered = sorted(allocated, key=lambda row: (-row["historical_question_count"], row["concept"]))
        for row in ordered:
            if remaining == 0:
                break
            if remaining > 0:
                row["recommended_question_count"] += 1
                remaining -= 1
            elif row["recommended_question_count"] > 1:
                row["recommended_question_count"] -= 1
                remaining += 1
    return sorted(allocated, key=lambda row: (-row["recommended_question_count"], row["concept"]))


def _concept_rows_for_chapter(
    chapter: str,
    concept_counts: Counter[str],
    concept_bridges: dict[str, set[str]],
) -> list[dict[str, Any]]:
    rows = []
    prefix = f"{chapter}/"
    for concept, count in concept_counts.items():
        if concept.startswith(prefix):
            rows.append(
                {
                    "concept": concept,
                    "historical_question_count": count,
                    "historical_bridges": sorted(concept_bridges[concept]),
                }
            )
    return sorted(rows, key=lambda row: (-row["historical_question_count"], row["concept"]))


def _concept_count_by_chapter(concept_counts: Counter[str]) -> Counter[str]:
    by_chapter: Counter[str] = Counter()
    for concept, count in concept_counts.items():
        chapter = concept.split("/", 1)[0]
        by_chapter[chapter] += count
    return by_chapter


def _complexity_by_chapter(records: list[QuestionRecord]) -> Counter[str]:
    scores: Counter[str] = Counter()
    for record in records:
        score = _reasoning_complexity(record)
        for chapter in record.chapter_mentions:
            if chapter.startswith("ch"):
                scores[chapter] += score
    return scores


def _reasoning_complexity(record: QuestionRecord) -> int:
    tag_score = sum(
        1
        for tag in record.reasoning_tags + record.format_tags
        if tag
        in {
            "data_figure",
            "visual_spatial",
            "experimental_control",
            "experimental_design",
            "quantitative",
            "calculation_quantitative",
            "multi_statement",
            "select_all_multi_answer",
            "negation",
        }
    )
    axis_score = sum(record.difficulty_axes.get(axis, 0) for axis in ("data", "experimental", "integration"))
    return tag_score + axis_score


def _rebalance_mix(mix: dict[str, int], target: int) -> dict[str, int]:
    ordered = [
        "bridge_reasoning",
        "rule_application",
        "quantitative",
        "misconception_repair",
        "foundation_recall",
        "data_figure",
    ]
    while sum(mix.values()) < target:
        for key in ordered:
            if sum(mix.values()) == target:
                break
            mix[key] += 1
    while sum(mix.values()) > target:
        for key in reversed(ordered):
            if sum(mix.values()) == target:
                break
            if mix[key] > 1:
                mix[key] -= 1
    return {key: mix[key] for key in PROGRESSION_STAGES}


PLOT_FILES = {
    "primary": "pillar4-primary-chapter-distribution.svg",
    "primary_secondary": "pillar4-primary-secondary-distribution.svg",
    "recent": "pillar4-recent-distribution.svg",
    "ch15_concept": "pillar4-ch15-concept-demand.svg",
    "ch15_bridge": "pillar4-ch15-bridge-coverage.svg",
    "ch15_progression": "pillar4-ch15-progression-mix.svg",
}


def write_outputs(report: dict[str, Any], output_root: Union[str, Path]) -> None:
    root = Path(output_root)
    plot_dir = root / "plots"
    root.mkdir(parents=True, exist_ok=True)
    plot_dir.mkdir(parents=True, exist_ok=True)

    (root / "pillar4-chapter-demand.json").write_text(
        json.dumps(report, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )

    _write_plots(report, plot_dir)
    (root / "pillar4-chapter-demand.md").write_text(render_markdown(report), encoding="utf-8")


def render_markdown(report: dict[str, Any]) -> str:
    chapters = sorted(
        report["chapters"].values(),
        key=lambda row: (-row["demand"], row["chapter"]),
    )
    ch15 = report["chapters"]["ch15"]
    lines = [
        "# Pillar 4 Chapter Demand",
        "",
        "Source of truth: `pillar4-chapter-demand.json`. Plots visualize the same values shown in the tables.",
        "",
        "## Plots",
        "",
        "![primary chapter distribution](plots/pillar4-primary-chapter-distribution.svg)",
        "",
        "![primary plus secondary distribution](plots/pillar4-primary-secondary-distribution.svg)",
        "",
        "![recent distribution](plots/pillar4-recent-distribution.svg)",
        "",
        "![ch15 concept demand](plots/pillar4-ch15-concept-demand.svg)",
        "",
        "![ch15 bridge coverage](plots/pillar4-ch15-bridge-coverage.svg)",
        "",
        "![ch15 progression mix](plots/pillar4-ch15-progression-mix.svg)",
        "",
        "## Chapter Allocation",
        "",
        "| Chapter | Primary | Primary + Secondary | Recent | Demand | Bucket | Target |",
        "| --- | ---: | ---: | ---: | ---: | --- | ---: |",
    ]
    for row in chapters:
        lines.append(
            f"| {row['chapter']} | {row['primary_count']} | {row['primary_secondary_count']} | "
            f"{row['recent_primary_secondary_count']} | {row['demand']:.4f} | "
            f"{row['demand_bucket']} | {row['recommended_question_count']} |"
        )
    lines.extend(
        [
            "",
            "## ch15 Concept Seeds",
            "",
            "| Concept | Historical Q | Bridges | Target |",
            "| --- | ---: | --- | ---: |",
        ]
    )
    for concept in ch15["concepts"]:
        bridges = ", ".join(concept["historical_bridges"])
        lines.append(
            f"| {concept['concept']} | {concept['historical_question_count']} | "
            f"{bridges} | {concept['recommended_question_count']} |"
        )
    lines.extend(
        [
            "",
            "## ch15 Progression Mix",
            "",
            "| Progression stage | Target |",
            "| --- | ---: |",
        ]
    )
    for stage, count in ch15["progression_mix"].items():
        lines.append(f"| {stage} | {count} |")
    lines.extend(
        [
            "",
            "## Top Page Coverage",
            "",
            "| Book page | Unique historical questions |",
            "| ---: | ---: |",
        ]
    )
    for row in report["page_coverage"][:25]:
        lines.append(f"| {row['book_page']} | {row['question_count']} |")
    lines.append("")
    return "\n".join(lines)


def _write_plots(report: dict[str, Any], plot_dir: Path) -> None:
    chapters = report["chapters"]
    _write_bar_plot(
        plot_dir / PLOT_FILES["primary"],
        "Primary chapter distribution",
        [(ch, row["primary_count"]) for ch, row in chapters.items() if row["primary_count"] > 0],
    )
    _write_bar_plot(
        plot_dir / PLOT_FILES["primary_secondary"],
        "Primary + secondary chapter distribution",
        [
            (ch, row["primary_secondary_count"])
            for ch, row in chapters.items()
            if row["primary_secondary_count"] > 0
        ],
    )
    _write_bar_plot(
        plot_dir / PLOT_FILES["recent"],
        "Recent primary + secondary distribution",
        [
            (ch, row["recent_primary_secondary_count"])
            for ch, row in chapters.items()
            if row["recent_primary_secondary_count"] > 0
        ],
    )
    ch15 = chapters["ch15"]
    _write_bar_plot(
        plot_dir / PLOT_FILES["ch15_concept"],
        "ch15 concept demand",
        [
            (row["concept"].split("/", 1)[1], row["recommended_question_count"])
            for row in ch15["concepts"]
        ],
    )
    _write_bar_plot(
        plot_dir / PLOT_FILES["ch15_bridge"],
        "ch15 bridge coverage",
        [(row["concept"].split("/", 1)[1], len(row["historical_bridges"])) for row in ch15["concepts"]],
    )
    _write_bar_plot(
        plot_dir / PLOT_FILES["ch15_progression"],
        "ch15 progression mix",
        list(ch15["progression_mix"].items()),
    )


def _write_bar_plot(path: Path, title: str, rows: list[tuple[str, int]]) -> None:
    rows = sorted(rows, key=lambda row: (-row[1], row[0]))[:25]
    width = 960
    left = 260
    row_height = 26
    top = 56
    bottom = 32
    height = max(160, top + bottom + row_height * max(1, len(rows)))
    max_value = max((value for _, value in rows), default=1)
    plot_width = width - left - 80
    output = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">',
        "<style>text{font-family:Arial,sans-serif;font-size:12px}.title{font-size:18px;font-weight:700}.label{fill:#222}.value{fill:#222}</style>",
        f'<text class="title" x="20" y="30">{html.escape(title)}</text>',
    ]
    for index, (label, value) in enumerate(rows):
        y = top + index * row_height
        bar_width = 0 if max_value == 0 else int(plot_width * value / max_value)
        output.append(f'<text class="label" x="20" y="{y + 16}">{html.escape(label)}</text>')
        output.append(f'<rect x="{left}" y="{y}" width="{bar_width}" height="18" fill="#4f6f9f" />')
        output.append(f'<text class="value" x="{left + bar_width + 6}" y="{y + 14}">{value}</text>')
    output.append("</svg>")
    path.write_text("\n".join(output) + "\n", encoding="utf-8")


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--question-root", default="wiki/usabo-open-exam/questions")
    parser.add_argument("--output-root", default="wiki/usabo-open-exam")
    args = parser.parse_args(argv)
    records = load_question_records(args.question_root)
    report = analyze_demand(records)
    write_outputs(report, args.output_root)
    print(f"Wrote pillar 4 demand report for {len(records)} questions")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
