import json
from pathlib import Path

from biobloom.pillar4_chapter_demand import analyze_demand
from biobloom.pillar4_chapter_demand import bucket_for_demand
from biobloom.pillar4_chapter_demand import load_question_records
from biobloom.pillar4_chapter_demand import main
from biobloom.pillar4_chapter_demand import write_outputs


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


def test_bucket_for_demand_uses_exact_thresholds():
    assert bucket_for_demand(0.051, 0.04, 0.04) == ("very_high", 36)
    assert bucket_for_demand(0.030, 0.02, 0.02) == ("high", 30)
    assert bucket_for_demand(0.015, 0.01, 0.01) == ("standard", 20)
    assert bucket_for_demand(0.014, 0.01, 0.01) == ("floor", 12)
    assert bucket_for_demand(0.040, 0.0, 0.0) == ("floor", 12)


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
