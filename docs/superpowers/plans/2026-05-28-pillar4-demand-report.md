# Pillar 4 Demand Report Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the pillar 4 data-analysis slice: canonical JSON, human Markdown report, tables, and SVG plots that determine authored-question allocation and ch15 bridge-first authoring seeds.

**Architecture:** Add one focused Python module that parses existing question wiki frontmatter and analyses, computes chapter/concept demand, writes exact JSON data, renders Markdown tables, and generates dependency-free SVG plots. This first implementation slice stops before drafting authored questions; the generated report is reviewed before ch15 question authoring begins.

**Tech Stack:** Python 3.9, PyYAML, standard-library `dataclasses`, `collections`, `json`, `re`, `html`, `pathlib`, `argparse`, and `pytest`.

---

## File Structure

- Create `src/biobloom/pillar4_chapter_demand.py`
  - Responsibility: parse question records, compute demand metrics, allocate question targets, allocate ch15 concept quotas, render JSON/Markdown/SVG outputs, expose a CLI.
- Modify `pyproject.toml`
  - Responsibility: add `usabo-pillar4-demand = "biobloom.pillar4_chapter_demand:main"`.
- Create `tests/test_pillar4_chapter_demand.py`
  - Responsibility: cover frontmatter parsing, unique page coverage, chapter distributions, demand buckets, ch15 bridge seeds, JSON output, Markdown tables, and SVG creation.
- Generate during execution, not while writing this plan:
  - `wiki/usabo-open-exam/pillar4-chapter-demand.json`
  - `wiki/usabo-open-exam/pillar4-chapter-demand.md`
  - `wiki/usabo-open-exam/plots/pillar4-primary-chapter-distribution.svg`
  - `wiki/usabo-open-exam/plots/pillar4-primary-secondary-distribution.svg`
  - `wiki/usabo-open-exam/plots/pillar4-recent-distribution.svg`
  - `wiki/usabo-open-exam/plots/pillar4-ch15-concept-demand.svg`
  - `wiki/usabo-open-exam/plots/pillar4-ch15-bridge-coverage.svg`
  - `wiki/usabo-open-exam/plots/pillar4-ch15-progression-mix.svg`

## Implementation Tasks

### Task 1: Parser Tests

**Files:**
- Create: `tests/test_pillar4_chapter_demand.py`
- Create later in Task 2: `src/biobloom/pillar4_chapter_demand.py`

- [ ] **Step 1: Write failing parser tests**

Create `tests/test_pillar4_chapter_demand.py` with:

```python
import json
from pathlib import Path

from biobloom.pillar4_chapter_demand import load_question_records


def write_question(root: Path, year: int, number: int, frontmatter: str, analysis: str = "") -> Path:
    path = root / str(year) / f"Q{number:02d}.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        "\n".join(
            [
                f"# {year}-Q{number:02d}",
                "",
                "```yaml",
                frontmatter.strip(),
                "```",
                "",
                "## Analysis",
                "",
                analysis.strip(),
                "",
            ]
        ),
        encoding="utf-8",
    )
    return path


def test_load_question_records_parses_frontmatter_and_unique_book_pages(tmp_path):
    question_root = tmp_path / "questions"
    write_question(
        question_root,
        2024,
        35,
        """
question_id: 2024-Q35
year: 2024
number: 35
stage: Recent
primary_chapter: ch15
secondary_chapters: [ch14]
source_anchors:
  campbell:
    - ch15/sex-linked-inheritance
    - ch14/probability-rules
reasoning_tags:
  - quantitative
format_tags:
  - single_answer
difficulty_axes:
  recall: 2
  conceptual: 3
  data: 1
  experimental: 0
  integration: 2
""",
        "(ch15, book_page 299); repeated citation (ch15, book_page 299); (ch14, book_page 276)",
    )

    records = load_question_records(question_root)

    assert len(records) == 1
    record = records[0]
    assert record.question_id == "2024-Q35"
    assert record.primary_chapter == "ch15"
    assert record.secondary_chapters == ["ch14"]
    assert record.campbell_concepts == ["ch15/sex-linked-inheritance", "ch14/probability-rules"]
    assert record.book_pages == [276, 299]
    assert record.is_recent is True
```

- [ ] **Step 2: Run parser test to verify it fails**

Run:

```bash
source .venv/bin/activate
pytest tests/test_pillar4_chapter_demand.py::test_load_question_records_parses_frontmatter_and_unique_book_pages -v
```

Expected: FAIL with `ModuleNotFoundError: No module named 'biobloom.pillar4_chapter_demand'`.

### Task 2: Parser Implementation

**Files:**
- Create: `src/biobloom/pillar4_chapter_demand.py`
- Test: `tests/test_pillar4_chapter_demand.py`

- [ ] **Step 1: Implement question-record parsing**

Create `src/biobloom/pillar4_chapter_demand.py` with:

```python
"""Build pillar 4 chapter-demand data, tables, and plots."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import argparse
import html
import json
import re
from collections import Counter, defaultdict
from typing import Any
from typing import Optional
from typing import Union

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
```

- [ ] **Step 2: Run parser test to verify it passes**

Run:

```bash
source .venv/bin/activate
pytest tests/test_pillar4_chapter_demand.py::test_load_question_records_parses_frontmatter_and_unique_book_pages -v
```

Expected: PASS.

### Task 3: Demand Calculation Tests

**Files:**
- Modify: `tests/test_pillar4_chapter_demand.py`
- Modify later in Task 4: `src/biobloom/pillar4_chapter_demand.py`

- [ ] **Step 1: Add tests for chapter demand and allocation buckets**

Append to `tests/test_pillar4_chapter_demand.py`:

```python
from biobloom.pillar4_chapter_demand import analyze_demand


def test_analyze_demand_counts_primary_secondary_recent_and_ch15_bridges(tmp_path):
    question_root = tmp_path / "questions"
    write_question(
        question_root,
        2024,
        35,
        """
question_id: 2024-Q35
year: 2024
number: 35
primary_chapter: ch15
secondary_chapters: [ch14]
source_anchors:
  campbell:
    - ch15/sex-linked-inheritance
reasoning_tags:
  - quantitative
format_tags:
  - single_answer
difficulty_axes:
  data: 0
  experimental: 0
  integration: 2
""",
        "(ch15, book_page 299)",
    )
    write_question(
        question_root,
        2023,
        12,
        """
question_id: 2023-Q12
year: 2023
number: 12
primary_chapter: ch15
secondary_chapters: []
source_anchors:
  campbell:
    - ch15/linkage-and-recombination
reasoning_tags:
  - quantitative
format_tags:
  - single_answer
difficulty_axes:
  data: 0
  experimental: 0
  integration: 3
""",
        "(ch15, book_page 303)",
    )
    write_question(
        question_root,
        2010,
        9,
        """
question_id: 2010-Q09
year: 2010
number: 9
primary_chapter: ch05
secondary_chapters: [ch15]
source_anchors:
  campbell:
    - ch05/protein-structure-levels
    - ch15/chromosome-alterations
reasoning_tags: []
format_tags:
  - single_answer
difficulty_axes:
  data: 0
  experimental: 0
  integration: 1
""",
        "(ch15, book_page 307)",
    )

    report = analyze_demand(load_question_records(question_root))

    ch15 = report["chapters"]["ch15"]
    assert ch15["primary_count"] == 2
    assert ch15["primary_secondary_count"] == 3
    assert ch15["recent_primary_secondary_count"] == 2
    assert ch15["recommended_question_count"] in {20, 30, 36}
    assert ch15["concepts"][0]["historical_bridges"]
    assert "2024-Q35" in {
        bridge
        for concept in ch15["concepts"]
        for bridge in concept["historical_bridges"]
    }
```

- [ ] **Step 2: Add bucket boundary tests**

Append to `tests/test_pillar4_chapter_demand.py`:

```python
from biobloom.pillar4_chapter_demand import bucket_for_demand


def test_bucket_for_demand_uses_exact_thresholds():
    assert bucket_for_demand(0.051, 0.04, 0.04) == ("very_high", 36)
    assert bucket_for_demand(0.030, 0.02, 0.02) == ("high", 30)
    assert bucket_for_demand(0.015, 0.01, 0.01) == ("standard", 20)
    assert bucket_for_demand(0.014, 0.01, 0.01) == ("floor", 12)
    assert bucket_for_demand(0.040, 0.0, 0.0) == ("floor", 12)
```

- [ ] **Step 3: Run demand tests to verify they fail**

Run:

```bash
source .venv/bin/activate
pytest tests/test_pillar4_chapter_demand.py::test_analyze_demand_counts_primary_secondary_recent_and_ch15_bridges tests/test_pillar4_chapter_demand.py::test_bucket_for_demand_uses_exact_thresholds -v
```

Expected: FAIL with import errors for `analyze_demand` and `bucket_for_demand`.

### Task 4: Demand Calculation Implementation

**Files:**
- Modify: `src/biobloom/pillar4_chapter_demand.py`
- Test: `tests/test_pillar4_chapter_demand.py`

- [ ] **Step 1: Implement scoring, buckets, concept rows, and progression mix**

Append to `src/biobloom/pillar4_chapter_demand.py`:

```python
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
    concept_counts = Counter(
        concept for record in records for concept in record.campbell_concepts
    )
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
    complexity_by_chapter = _complexity_by_chapter(records)
    complexity_total = sum(complexity_by_chapter.values()) or 1

    chapters: dict[str, Any] = {}
    for chapter in CHAPTERS:
        primary_share = primary_counts[chapter] / primary_total
        primary_secondary_share = primary_secondary_counts[chapter] / primary_secondary_total
        recent_share = recent_counts[chapter] / recent_total
        concept_recurrence_share = concept_count_by_chapter[chapter] / (sum(concept_counts.values()) or 1)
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


def bucket_for_demand(demand: float, primary_share: float, recent_primary_secondary_share: float) -> tuple[str, int]:
    if primary_share == 0 and recent_primary_secondary_share < 0.015:
        return "floor", 12
    if demand >= 0.050:
        return "very_high", 36
    if demand >= 0.030:
        return "high", 30
    if demand >= 0.015:
        return "standard", 20
    return "floor", 12


def progression_mix_for_chapter(target: int, chapter: str, records: list[QuestionRecord]) -> dict[str, int]:
    chapter_records = [
        record
        for record in records
        if chapter in record.chapter_mentions
    ]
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
        if tag in {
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
```

- [ ] **Step 2: Run demand tests to verify they pass**

Run:

```bash
source .venv/bin/activate
pytest tests/test_pillar4_chapter_demand.py::test_analyze_demand_counts_primary_secondary_recent_and_ch15_bridges tests/test_pillar4_chapter_demand.py::test_bucket_for_demand_uses_exact_thresholds -v
```

Expected: PASS.

### Task 5: Output Rendering Tests

**Files:**
- Modify: `tests/test_pillar4_chapter_demand.py`
- Modify later in Task 6: `src/biobloom/pillar4_chapter_demand.py`

- [ ] **Step 1: Add JSON, Markdown, and SVG output tests**

Append to `tests/test_pillar4_chapter_demand.py`:

```python
from biobloom.pillar4_chapter_demand import write_outputs


def test_write_outputs_creates_json_markdown_tables_and_svg_plots(tmp_path):
    question_root = tmp_path / "questions"
    write_question(
        question_root,
        2024,
        35,
        """
question_id: 2024-Q35
year: 2024
number: 35
primary_chapter: ch15
secondary_chapters: [ch14]
source_anchors:
  campbell:
    - ch15/sex-linked-inheritance
reasoning_tags:
  - quantitative
format_tags:
  - single_answer
difficulty_axes:
  data: 1
  experimental: 0
  integration: 3
""",
        "(ch15, book_page 299)",
    )
    report = analyze_demand(load_question_records(question_root))
    output_root = tmp_path / "wiki" / "usabo-open-exam"

    write_outputs(report, output_root)

    data = json.loads((output_root / "pillar4-chapter-demand.json").read_text(encoding="utf-8"))
    markdown = (output_root / "pillar4-chapter-demand.md").read_text(encoding="utf-8")
    plot = output_root / "plots" / "pillar4-ch15-concept-demand.svg"

    assert data["chapters"]["ch15"]["concepts"][0]["concept"] == "ch15/sex-linked-inheritance"
    assert "# Pillar 4 Chapter Demand" in markdown
    assert "| Chapter | Primary | Primary + Secondary | Recent | Demand | Bucket | Target |" in markdown
    assert "![ch15 concept demand](plots/pillar4-ch15-concept-demand.svg)" in markdown
    assert plot.exists()
    assert "<svg" in plot.read_text(encoding="utf-8")
```

- [ ] **Step 2: Run output test to verify it fails**

Run:

```bash
source .venv/bin/activate
pytest tests/test_pillar4_chapter_demand.py::test_write_outputs_creates_json_markdown_tables_and_svg_plots -v
```

Expected: FAIL with import error for `write_outputs`.

### Task 6: Output Rendering Implementation

**Files:**
- Modify: `src/biobloom/pillar4_chapter_demand.py`
- Test: `tests/test_pillar4_chapter_demand.py`

- [ ] **Step 1: Implement JSON, Markdown, and SVG writers**

Append to `src/biobloom/pillar4_chapter_demand.py`:

```python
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
            f"{row['recent_primary_secondary_count']} | {row['demand']:.3f} | "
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
        [(ch, row["primary_secondary_count"]) for ch, row in chapters.items() if row["primary_secondary_count"] > 0],
    )
    _write_bar_plot(
        plot_dir / PLOT_FILES["recent"],
        "Recent primary + secondary distribution",
        [(ch, row["recent_primary_secondary_count"]) for ch, row in chapters.items() if row["recent_primary_secondary_count"] > 0],
    )
    ch15 = chapters["ch15"]
    _write_bar_plot(
        plot_dir / PLOT_FILES["ch15_concept"],
        "ch15 concept demand",
        [(row["concept"].split("/", 1)[1], row["recommended_question_count"]) for row in ch15["concepts"]],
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
```

- [ ] **Step 2: Run output test to verify it passes**

Run:

```bash
source .venv/bin/activate
pytest tests/test_pillar4_chapter_demand.py::test_write_outputs_creates_json_markdown_tables_and_svg_plots -v
```

Expected: PASS.

### Task 7: CLI and Console Script

**Files:**
- Modify: `src/biobloom/pillar4_chapter_demand.py`
- Modify: `pyproject.toml`
- Modify: `tests/test_pillar4_chapter_demand.py`

- [ ] **Step 1: Add CLI test**

Append to `tests/test_pillar4_chapter_demand.py`:

```python
from biobloom.pillar4_chapter_demand import main


def test_main_writes_outputs_from_cli_arguments(tmp_path):
    question_root = tmp_path / "questions"
    write_question(
        question_root,
        2024,
        35,
        """
question_id: 2024-Q35
year: 2024
number: 35
primary_chapter: ch15
secondary_chapters: []
source_anchors:
  campbell:
    - ch15/sex-linked-inheritance
reasoning_tags: []
format_tags:
  - single_answer
difficulty_axes:
  data: 0
  experimental: 0
  integration: 1
""",
        "(ch15, book_page 299)",
    )
    output_root = tmp_path / "wiki" / "usabo-open-exam"

    assert main(["--question-root", str(question_root), "--output-root", str(output_root)]) == 0

    assert (output_root / "pillar4-chapter-demand.json").exists()
    assert (output_root / "pillar4-chapter-demand.md").exists()
```

- [ ] **Step 2: Add CLI implementation**

Append to `src/biobloom/pillar4_chapter_demand.py`:

```python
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
```

- [ ] **Step 3: Add console script**

Modify `pyproject.toml` under `[project.scripts]`:

```toml
usabo-pillar4-demand = "biobloom.pillar4_chapter_demand:main"
```

- [ ] **Step 4: Run CLI test**

Run:

```bash
source .venv/bin/activate
pytest tests/test_pillar4_chapter_demand.py::test_main_writes_outputs_from_cli_arguments -v
```

Expected: PASS.

### Task 8: Full Verification and Artifact Generation

**Files:**
- Generated: `wiki/usabo-open-exam/pillar4-chapter-demand.json`
- Generated: `wiki/usabo-open-exam/pillar4-chapter-demand.md`
- Generated: `wiki/usabo-open-exam/plots/pillar4-*.svg`

- [ ] **Step 1: Run targeted tests**

Run:

```bash
source .venv/bin/activate
pytest tests/test_pillar4_chapter_demand.py -v
```

Expected: all tests in `tests/test_pillar4_chapter_demand.py` PASS.

- [ ] **Step 2: Run broader test suite**

Run:

```bash
source .venv/bin/activate
pytest -v
```

Expected: existing tests plus new tests PASS.

- [ ] **Step 3: Generate real demand artifacts**

Run:

```bash
source .venv/bin/activate
usabo-pillar4-demand
```

Expected terminal output:

```text
Wrote pillar 4 demand report for 1082 questions
```

- [ ] **Step 4: Verify generated files exist**

Run:

```bash
test -s wiki/usabo-open-exam/pillar4-chapter-demand.json
test -s wiki/usabo-open-exam/pillar4-chapter-demand.md
test -s wiki/usabo-open-exam/plots/pillar4-primary-chapter-distribution.svg
test -s wiki/usabo-open-exam/plots/pillar4-primary-secondary-distribution.svg
test -s wiki/usabo-open-exam/plots/pillar4-recent-distribution.svg
test -s wiki/usabo-open-exam/plots/pillar4-ch15-concept-demand.svg
test -s wiki/usabo-open-exam/plots/pillar4-ch15-bridge-coverage.svg
test -s wiki/usabo-open-exam/plots/pillar4-ch15-progression-mix.svg
```

Expected: command exits 0 with no output.

- [ ] **Step 5: Inspect ch15 output values**

Run:

```bash
python - <<'PY'
import json
from pathlib import Path

data = json.loads(Path("wiki/usabo-open-exam/pillar4-chapter-demand.json").read_text())
ch15 = data["chapters"]["ch15"]
print(ch15["recommended_question_count"])
print(ch15["demand_bucket"])
print(ch15["progression_mix"])
print([row["concept"] for row in ch15["concepts"][:5]])
PY
```

Expected: first line is one of `20`, `30`, or `36`; concept rows include `ch15/sex-linked-inheritance` or `ch15/linkage-and-recombination` when those appear in historical anchors.

### Task 9: Commit Data-Analysis Slice

**Files:**
- Stage implementation, tests, pyproject update, and generated demand artifacts.

- [ ] **Step 1: Check worktree**

Run:

```bash
git status --short
```

Expected output includes these paths; status markers may be unstaged (` M`, `??`) or
staged (`M `, `A `) depending on whether the implementer has already staged files:

```text
pyproject.toml
src/biobloom/pillar4_chapter_demand.py
tests/test_pillar4_chapter_demand.py
wiki/usabo-open-exam/pillar4-chapter-demand.json
wiki/usabo-open-exam/pillar4-chapter-demand.md
wiki/usabo-open-exam/plots/pillar4-ch15-bridge-coverage.svg
wiki/usabo-open-exam/plots/pillar4-ch15-concept-demand.svg
wiki/usabo-open-exam/plots/pillar4-ch15-progression-mix.svg
wiki/usabo-open-exam/plots/pillar4-primary-chapter-distribution.svg
wiki/usabo-open-exam/plots/pillar4-primary-secondary-distribution.svg
wiki/usabo-open-exam/plots/pillar4-recent-distribution.svg
```

- [ ] **Step 2: Stage files**

Run:

```bash
git add pyproject.toml src/biobloom/pillar4_chapter_demand.py tests/test_pillar4_chapter_demand.py wiki/usabo-open-exam/pillar4-chapter-demand.json wiki/usabo-open-exam/pillar4-chapter-demand.md wiki/usabo-open-exam/plots/pillar4-*.svg
```

- [ ] **Step 3: Commit**

Run:

```bash
git commit -m "feat(pillar4): generate chapter demand report"
```

Expected: commit succeeds.

## After This Plan

When this plan is implemented, review `wiki/usabo-open-exam/pillar4-chapter-demand.md`
with its plots and tables. If the ch15 allocation looks right, the next plan should
cover bridge-first authoring for `wiki/campbell-12e/ch15-the-chromosomal-basis-of-inheritance/authored-questions/`,
including role-review records and accepted question files.

## Self-Review Checklist

- Spec coverage: data-first phase, JSON source of truth, Markdown tables, embedded
  plots, exact allocation buckets, ch15 bridge seeds, and progression-stage mix are
  all covered.
- Scope control: this plan intentionally implements the data-analysis phase only;
  authored stems wait until the report is reviewed.
- Dependency control: SVG is generated with the standard library, matching the
  existing analysis pipeline's no-extra-dependency approach.
