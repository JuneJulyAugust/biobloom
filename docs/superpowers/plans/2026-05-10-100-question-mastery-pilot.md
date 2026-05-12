# 100-Question Mastery Pilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first implementation slice for the 100-question mastery pilot: a pilot manifest, a validator, and tests that prove the manifest is usable before mastery notes are generated.

**Architecture:** Keep the first slice file-based. A focused Python module validates Markdown/YAML content against existing per-question pages, while the pilot manifest remains human-readable under `wiki/usabo-open-exam/calibration-sets/`.

**Tech Stack:** Python 3.9, PyYAML, pytest, existing `src/biobloom` package and console-script pattern.

---

## Downstream Update

This first-slice plan remains valid for manifest creation and validation. The downstream selection workflow has changed since this plan was written:

- the 100-question manifest feeds model-produced mastery notes,
- model notes feed `usabo_mastery_consolidation`,
- `consolidation-report.md` and `consolidation-scores.csv` provide `key_biology_confidence`,
- parent/student subset selection should use confidence thresholds instead of manual review of `student_use` or `recommended_mastery_status` labels.

The confidence consolidation plan lives in:

```text
docs/superpowers/plans/2026-05-11-mastery-confidence-consolidation.md
```

## File Structure

- Create `src/biobloom/usabo_mastery_pilot.py`: manifest parsing, question-page record parsing, and validation rules.
- Create `tests/test_usabo_mastery_pilot.py`: unit tests for parsing and validation behavior.
- Modify `pyproject.toml`: add `usabo-mastery-pilot` console script.
- Create `wiki/usabo-open-exam/calibration-sets/100-question-mastery-pilot.md`: 100 selected question links and selection notes.

## Task 1: Manifest Validator Core

**Files:**
- Create: `tests/test_usabo_mastery_pilot.py`
- Create: `src/biobloom/usabo_mastery_pilot.py`

- [ ] **Step 1: Write failing parser and validation tests**

Add tests that define the public API:

```python
from pathlib import Path

import pytest

from biobloom.usabo_mastery_pilot import PilotValidationError
from biobloom.usabo_mastery_pilot import extract_manifest_question_links
from biobloom.usabo_mastery_pilot import validate_pilot_manifest


def write_question(root: Path, question_id: str, *, answer_status: str = "normal") -> None:
    year, number = question_id.split("-Q")
    path = root / "questions" / year / f"Q{number}.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        "\n".join(
            [
                f"# {question_id}",
                "",
                "```yaml",
                f"question_id: {question_id}",
                f"year: {year}",
                f"number: {int(number)}",
                "stage: Recent",
                f"answer_key_status: {answer_status}",
                "manual_status: needs_review",
                "```",
                "",
            ]
        ),
        encoding="utf-8",
    )


def test_extract_manifest_question_links_reads_markdown_links(tmp_path):
    manifest = tmp_path / "pilot.md"
    manifest.write_text(
        "- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n"
        "- [2021-Q02](../questions/2021/Q02.md) | Recent | method\n",
        encoding="utf-8",
    )

    assert extract_manifest_question_links(manifest) == ["2024-Q01", "2021-Q02"]


def test_validate_pilot_manifest_accepts_exact_unique_existing_questions(tmp_path):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    for question_id in ("2024-Q01", "2021-Q02"):
        write_question(wiki_root, question_id)
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text(
        "- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n"
        "- [2021-Q02](../questions/2021/Q02.md) | Recent | method\n",
        encoding="utf-8",
    )

    result = validate_pilot_manifest(manifest, wiki_root=wiki_root, expected_count=2)

    assert result == {"question_count": 2, "unsafe_question_count": 0}


def test_validate_pilot_manifest_rejects_duplicate_question_ids(tmp_path):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    write_question(wiki_root, "2024-Q01")
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text(
        "- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n"
        "- [2024-Q01](../questions/2024/Q01.md) | Recent | duplicate\n",
        encoding="utf-8",
    )

    with pytest.raises(PilotValidationError, match="Duplicate question IDs"):
        validate_pilot_manifest(manifest, wiki_root=wiki_root, expected_count=2)


def test_validate_pilot_manifest_rejects_missing_question_page(tmp_path):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text("- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n", encoding="utf-8")

    with pytest.raises(PilotValidationError, match="Missing question pages"):
        validate_pilot_manifest(manifest, wiki_root=wiki_root, expected_count=1)
```

- [ ] **Step 2: Run tests and verify they fail because the module is missing**

Run:

```bash
.venv/bin/python -m pytest tests/test_usabo_mastery_pilot.py -q
```

Expected: FAIL with `ModuleNotFoundError: No module named 'biobloom.usabo_mastery_pilot'`.

- [ ] **Step 3: Implement minimal validator**

Create `src/biobloom/usabo_mastery_pilot.py` with:

```python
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
SAFE_STUDENT_STATUSES = {"normal"}


class PilotValidationError(ValueError):
    """Raised when a mastery pilot manifest is not safe to use."""


def extract_manifest_question_links(manifest_path: Union[str, Path]) -> list[str]:
    text = Path(manifest_path).read_text(encoding="utf-8")
    return [match.group(1) for match in QUESTION_LINK_RE.finditer(text)]


def validate_pilot_manifest(
    manifest_path: Union[str, Path],
    *,
    wiki_root: Union[str, Path] = "wiki/usabo-open-exam",
    expected_count: int = 100,
) -> dict[str, int]:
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
        if answer_status not in SAFE_STUDENT_STATUSES:
            unsafe_count += 1

    if errors:
        raise PilotValidationError("; ".join(errors))

    return {"question_count": len(question_ids), "unsafe_question_count": unsafe_count}


def load_question_record(question_page_path: Union[str, Path]) -> dict[str, Any]:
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
```

- [ ] **Step 4: Run tests and verify the validator passes**

Run:

```bash
.venv/bin/python -m pytest tests/test_usabo_mastery_pilot.py -q
```

Expected: PASS.

## Task 2: Console Script

**Files:**
- Modify: `pyproject.toml`
- Test: `tests/test_usabo_mastery_pilot.py`

- [ ] **Step 1: Add failing CLI test**

Add:

```python
from biobloom.usabo_mastery_pilot import main


def test_main_prints_validation_summary(tmp_path, capsys):
    wiki_root = tmp_path / "wiki" / "usabo-open-exam"
    write_question(wiki_root, "2024-Q01")
    manifest = wiki_root / "calibration-sets" / "pilot.md"
    manifest.parent.mkdir(parents=True)
    manifest.write_text("- [2024-Q01](../questions/2024/Q01.md) | Recent | seed\n", encoding="utf-8")

    assert main([str(manifest), "--wiki-root", str(wiki_root), "--expected-count", "1"]) == 0

    assert "Validated 1 questions (0 answer-key irregularities)" in capsys.readouterr().out
```

- [ ] **Step 2: Run the test**

Run:

```bash
.venv/bin/python -m pytest tests/test_usabo_mastery_pilot.py::test_main_prints_validation_summary -q
```

Expected: PASS if Task 1 implemented `main`; if it fails, correct `main` before proceeding.

- [ ] **Step 3: Register console script**

Add to `[project.scripts]`:

```toml
usabo-mastery-pilot = "biobloom.usabo_mastery_pilot:main"
```

- [ ] **Step 4: Run focused tests**

Run:

```bash
.venv/bin/python -m pytest tests/test_usabo_mastery_pilot.py -q
```

Expected: PASS.

## Task 3: 100-Question Pilot Manifest

**Files:**
- Create: `wiki/usabo-open-exam/calibration-sets/100-question-mastery-pilot.md`

- [ ] **Step 1: Create the pilot manifest**

Create a Markdown manifest with:

- a title,
- selection rules,
- all 25 existing gold sample questions,
- 75 added questions,
- one Markdown link per selected question,
- a stage column,
- a selection reason column.

Each link must use this shape:

```markdown
- [2024-Q01](../questions/2024/Q01.md) | Recent | Recent short-stem cell biology anchor
```

- [ ] **Step 2: Validate the manifest**

Run:

```bash
.venv/bin/python -m biobloom.usabo_mastery_pilot wiki/usabo-open-exam/calibration-sets/100-question-mastery-pilot.md
```

Expected: prints `Validated 100 questions (...)` and exits 0.

## Task 4: Full Verification

**Files:**
- All files changed in Tasks 1-3.

- [ ] **Step 1: Run all tests**

Run:

```bash
.venv/bin/python -m pytest -q
```

Expected: all tests pass.

- [ ] **Step 2: Run manifest validator**

Run:

```bash
.venv/bin/python -m biobloom.usabo_mastery_pilot wiki/usabo-open-exam/calibration-sets/100-question-mastery-pilot.md
```

Expected: `Validated 100 questions (...)`.

- [ ] **Step 3: Check git diff**

Run:

```bash
git diff --check
git status --short
```

Expected: no whitespace errors; status shows only intended files.
