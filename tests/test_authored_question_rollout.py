import json
from pathlib import Path

from biobloom.authored_question_rollout import build_rollout
from biobloom.authored_question_rollout import main
from biobloom.authored_question_rollout import render_markdown


def write_chapter(root: Path, dirname: str, title: str, authored_count: int = 0) -> None:
    chapter_root = root / dirname
    chapter_root.mkdir(parents=True)
    (chapter_root / "index.md").write_text(f"# {title}\n", encoding="utf-8")
    authored_root = chapter_root / "authored-questions"
    authored_root.mkdir()
    for number in range(1, authored_count + 1):
        (authored_root / f"Q{number:03d}.md").write_text(
            f"# ch{number:02d}-AQ{number:03d}\n",
            encoding="utf-8",
        )


def test_build_rollout_counts_chapter_status_and_remaining_questions(tmp_path):
    campbell_root = tmp_path / "campbell-12e"
    write_chapter(campbell_root, "ch01-first-chapter", "Chapter 1 - First", authored_count=12)
    write_chapter(campbell_root, "ch02-second-chapter", "Chapter 2 - Second", authored_count=4)
    demand_report = {
        "chapters": {
            "ch01": {
                "chapter": "ch01",
                "demand_bucket": "floor",
                "recommended_question_count": 12,
                "primary_count": 2,
                "primary_secondary_count": 3,
                "recent_primary_secondary_count": 1,
                "demand": 0.01,
                "progression_mix": {"foundation_recall": 2},
                "concepts": [{"concept": "ch01/example", "recommended_question_count": 12}],
            },
            "ch02": {
                "chapter": "ch02",
                "demand_bucket": "standard",
                "recommended_question_count": 20,
                "primary_count": 8,
                "primary_secondary_count": 9,
                "recent_primary_secondary_count": 2,
                "demand": 0.02,
                "progression_mix": {"foundation_recall": 3},
                "concepts": [{"concept": "ch02/example", "recommended_question_count": 20}],
            },
        }
    }

    rollout = build_rollout(demand_report, campbell_root)

    assert rollout["summary"]["target_question_count"] == 32
    assert rollout["summary"]["authored_question_count"] == 16
    assert rollout["summary"]["remaining_question_count"] == 16
    assert rollout["summary"]["complete_chapter_count"] == 1
    assert rollout["chapters"]["ch01"]["status"] == "complete"
    assert rollout["chapters"]["ch02"]["status"] == "in_progress"
    assert rollout["chapters"]["ch02"]["remaining_question_count"] == 16
    assert rollout["next_batches"][0]["chapters"] == ["ch02"]


def test_render_markdown_includes_summary_and_table(tmp_path):
    campbell_root = tmp_path / "campbell-12e"
    write_chapter(campbell_root, "ch01-first-chapter", "Chapter 1 - First")
    rollout = build_rollout(
        {
            "chapters": {
                "ch01": {
                    "chapter": "ch01",
                    "demand_bucket": "floor",
                    "recommended_question_count": 12,
                    "primary_count": 2,
                    "primary_secondary_count": 3,
                    "recent_primary_secondary_count": 1,
                    "demand": 0.01,
                    "progression_mix": {"foundation_recall": 2},
                    "concepts": [{"concept": "ch01/example", "recommended_question_count": 12}],
                }
            }
        },
        campbell_root,
    )

    markdown = render_markdown(rollout)

    assert "# Authored Question Rollout" in markdown
    assert "| Chapter | Status | Authored | Target | Remaining | Bucket | Primary + Secondary | Recent |" in markdown
    assert "| ch01 | not_started | 0 | 12 | 12 | floor | 3 | 1 |" in markdown
    assert "| Chapter | Concept | Target | Historical questions | Bridges |" in markdown
    assert "| ch01 | ch01/example |" in markdown


def test_main_writes_rollout_outputs(tmp_path):
    campbell_root = tmp_path / "campbell-12e"
    write_chapter(campbell_root, "ch01-first-chapter", "Chapter 1 - First")
    demand_path = tmp_path / "demand.json"
    demand_path.write_text(
        json.dumps(
            {
                "chapters": {
                    "ch01": {
                        "chapter": "ch01",
                        "demand_bucket": "floor",
                        "recommended_question_count": 12,
                        "primary_count": 2,
                        "primary_secondary_count": 3,
                        "recent_primary_secondary_count": 1,
                        "demand": 0.01,
                        "progression_mix": {"foundation_recall": 2},
                        "concepts": [],
                    }
                }
            }
        ),
        encoding="utf-8",
    )

    assert main(["--demand-report", str(demand_path), "--campbell-root", str(campbell_root)]) == 0

    assert (campbell_root / "authored-question-rollout.json").exists()
    assert (campbell_root / "authored-question-rollout.md").exists()
