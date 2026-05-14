"""Consolidate three-model mastery outputs into key-confidence scores."""

from __future__ import annotations

from pathlib import Path
import argparse
import csv
import io
from typing import Any
from typing import Optional
from typing import Union

import yaml


MODEL_ORDER = ("codex", "gemini", "claude")
QUESTION_ID_REPR = str


def load_model_reviews(batch_root: Union[str, Path]) -> dict[str, dict[str, dict[str, Any]]]:
    """Load raw model YAML packs keyed by model then question ID."""
    root = Path(batch_root)
    loaded: dict[str, dict[str, dict[str, Any]]] = {}
    for model in MODEL_ORDER:
        model_docs: dict[str, dict[str, Any]] = {}
        for path in sorted((root / model / "raw").glob("pack-*.yaml")):
            documents = [document for document in yaml.safe_load_all(path.read_text(encoding="utf-8")) if document]
            for document in documents:
                question_id = str(document.get("question_id", ""))
                if question_id:
                    model_docs[question_id] = document
        loaded[model] = model_docs
    return loaded


def build_confidence_rows(batch_root: Union[str, Path]) -> list[dict[str, Any]]:
    """Build one confidence row per question from existing model outputs."""
    reviews = load_model_reviews(batch_root)
    question_ids = sorted(set.intersection(*(set(reviews[model]) for model in MODEL_ORDER)))
    return [
        confidence_row_for_question(
            question_id,
            {model: reviews[model][question_id] for model in MODEL_ORDER},
        )
        for question_id in question_ids
    ]


def confidence_row_for_question(question_id: str, model_reviews: dict[str, dict[str, Any]]) -> dict[str, Any]:
    """Score official-key biological correctness confidence from model review signals."""
    votes = {model: _vote(model_reviews[model]) for model in MODEL_ORDER}
    selected_answers = {
        model: str(model_reviews[model].get("answer_check", {}).get("selected_answer", "")).strip()
        for model in MODEL_ORDER
    }
    model_scores = {model: _model_confidence(model_reviews[model]) for model in MODEL_ORDER}
    model_score_sources = {
        model: "explicit" if _explicit_confidence(model_reviews[model]) is not None else "fallback"
        for model in MODEL_ORDER
    }
    score = round(sum(model_scores.values()) / len(model_scores), 2)
    explicit_scores = {
        model: _explicit_confidence(model_reviews[model])
        for model in MODEL_ORDER
        if _explicit_confidence(model_reviews[model]) is not None
    }

    vote_values = set(votes.values())
    false_count = list(votes.values()).count("false")
    true_count = list(votes.values()).count("true")
    selected_answer_disagreement = (
        len({answer for answer in selected_answers.values() if answer}) > 1
        and set(votes.values()) != {"true"}
    )

    if explicit_scores:
        score = round(sum(explicit_scores.values()) / len(explicit_scores), 2)
    else:
        if false_count >= 2:
            score = min(score, 0.35)
        elif false_count == 1 and true_count >= 1:
            score = min(score, 0.55)
        elif "uncertain" in vote_values and true_count >= 1:
            score = min(score, 0.75)

    score = round(max(0.0, min(1.0, score)), 2)
    return {
        "question_id": question_id,
        "key_biology_confidence": score,
        "student_subset": _subset_for_score(score),
        "model_key_votes": votes,
        "model_scores": {model: round(value, 2) for model, value in model_scores.items()},
        "model_score_sources": model_score_sources,
        "selected_answers": selected_answers,
        "confidence_reason": _confidence_reason(
            votes=votes,
            model_reviews=model_reviews,
            selected_answer_disagreement=selected_answer_disagreement,
            score=score,
            used_explicit_scores=bool(explicit_scores),
        ),
        "caution_note": _caution_note(votes, model_reviews),
    }


def render_confidence_report(rows: list[dict[str, Any]]) -> str:
    """Render a Markdown confidence report for parent/student subset decisions."""
    ordered = sorted(rows, key=lambda row: (-row["key_biology_confidence"], row["question_id"]))
    counts = {subset: sum(1 for row in rows if row["student_subset"] == subset) for subset in _SUBSET_ORDER}
    all_true_count = sum(
        1 for row in rows if set(row.get("model_key_votes", {}).values()) == {"true"}
    )
    caution_count = sum(1 for row in rows if str(row.get("caution_note", "")).strip())
    review_first_count = len(rows) - counts["core_practice"]
    lines = [
        "# 100-Question Mastery Consolidation Report",
        "",
        "Generated from the current Codex, Gemini, and Claude mastery-note YAML. Regenerate this report after any model rerun.",
        "",
        "If model outputs include `key_biology_confidence`, the report averages those model-provided scores. If they do not, the report falls back to key-agreement votes and uncertainty notes.",
        "",
        "## Executive Summary",
        "",
        f"- `{counts['core_practice']}` questions are ready for the main practice subset at the `>= 0.85` threshold.",
        f"- `{review_first_count}` questions should be reviewed before normal practice because they fall below `0.85`.",
        f"- `{all_true_count}` questions have all three models agreeing with the official key.",
        f"- `{caution_count}` questions include at least one model caution note; use these notes as teaching caveats even when the final score is high.",
        f"- Mean key-biology confidence across the 100-question pilot is `{_mean_score(rows):.2f}`.",
        "",
        "## Selection Rule",
        "",
        "`key_biology_confidence` is a 0.00-1.00 score estimating whether the official key is biologically correct and safe to teach as-is.",
        "",
        "| Score band | Student subset | Use |",
        "| --- | --- | --- |",
        "| `>= 0.85` | `core_practice` | Use for the main mastery subset. |",
        "| `0.65-0.84` | `practice_with_caution` | Usable only with a visible caution note. |",
        "| `0.35-0.64` | `exam_ambiguity` | Use only to teach ambiguity, wording traps, or answer-key risk. |",
        "| `< 0.35` | `exclude_from_core` | Do not use in the main practice subset. |",
        "",
        "## Model Score Coverage",
        "",
        "| Model | Explicit confidence | Fallback scoring |",
        "| --- | ---: | ---: |",
    ]
    for model in MODEL_ORDER:
        explicit_count = sum(
            1 for row in rows if row.get("model_score_sources", {}).get(model) == "explicit"
        )
        lines.append(f"| {_model_label(model)} | {explicit_count} | {len(rows) - explicit_count} |")

    lines.extend(
        [
            "",
            "## Subset Counts",
            "",
            "| Subset | Count |",
            "| --- | ---: |",
        ]
    )
    for subset in _SUBSET_ORDER:
        lines.append(f"| `{subset}` | {counts[subset]} |")

    lines.extend(
        [
            "",
            "## Operational Recommendation",
            "",
            "- Start the student-facing mastery queue with `core_practice` only.",
            "- Use `practice_with_caution` after the student has the concept wiki link and the caution note visible.",
            "- Use `exam_ambiguity` only for teaching wording, ambiguity, or why an answer key can be imperfect.",
            "- Keep `exclude_from_core` out of normal practice until a human or later model rerun resolves the concern.",
            "",
            "## Review-First Queue",
            "",
            "| Question | Score | Subset | Main reason to review first |",
            "| --- | ---: | --- | --- |",
        ]
    )
    for row in sorted(rows, key=lambda item: (item["key_biology_confidence"], item["question_id"])):
        if row["student_subset"] == "core_practice":
            continue
        lines.append(
            "| "
            + " | ".join(
                [
                    row["question_id"],
                    f"{row['key_biology_confidence']:.2f}",
                    row["student_subset"],
                    _escape_table_text(row["caution_note"] or row["confidence_reason"]),
                ]
            )
            + " |"
        )

    lines.extend(
        [
            "",
            "## Question Scores",
            "",
            "| Question | Score | Subset | Votes (Codex / Gemini / Claude) | Confidence reason | Caution note |",
            "| --- | ---: | --- | --- | --- | --- |",
        ]
    )
    for row in ordered:
        votes = row["model_key_votes"]
        vote_text = f"{votes['codex']} / {votes['gemini']} / {votes['claude']}"
        lines.append(
            "| "
            + " | ".join(
                [
                    row["question_id"],
                    f"{row['key_biology_confidence']:.2f}",
                    row["student_subset"],
                    vote_text,
                    _escape_table_text(row["confidence_reason"]),
                    _escape_table_text(row["caution_note"]),
                ]
            )
            + " |"
        )

    lines.extend(
        [
            "",
            "## Interpretation",
            "",
            "- The score is a model-derived selector, not a claim that the official key is certainly correct.",
            "- Explanations, distractor analysis, and ambiguity notes remain valuable even for lower-confidence questions.",
            "- Low-confidence questions can be shown as exam-quality caveats: why a model thinks the key or wording is not perfect.",
            "- The simplest operational threshold is `>= 0.85` for the first student-facing full-practice subset.",
            "",
        ]
    )
    return "\n".join(lines)


def render_scores_csv(rows: list[dict[str, Any]]) -> str:
    """Render score rows as CSV for threshold filtering."""
    output = io.StringIO()
    fieldnames = [
        "question_id",
        "key_biology_confidence",
        "student_subset",
        "codex_vote",
        "gemini_vote",
        "claude_vote",
        "confidence_reason",
        "caution_note",
    ]
    writer = csv.DictWriter(output, fieldnames=fieldnames, lineterminator="\n")
    writer.writeheader()
    for row in sorted(rows, key=lambda item: (-item["key_biology_confidence"], item["question_id"])):
        votes = row["model_key_votes"]
        writer.writerow(
            {
                "question_id": row["question_id"],
                "key_biology_confidence": f"{row['key_biology_confidence']:.2f}",
                "student_subset": row["student_subset"],
                "codex_vote": votes["codex"],
                "gemini_vote": votes["gemini"],
                "claude_vote": votes["claude"],
                "confidence_reason": row["confidence_reason"],
                "caution_note": row["caution_note"],
            }
        )
    return output.getvalue()


def write_confidence_report(
    batch_root: Union[str, Path] = "wiki/usabo-open-exam/mastery-reviews/pilot-100",
    output_path: Optional[Union[str, Path]] = None,
) -> dict[str, int]:
    """Build and write the Markdown consolidation report."""
    root = Path(batch_root)
    target = Path(output_path) if output_path else root / "consolidation-report.md"
    rows = build_confidence_rows(root)
    target.write_text(render_confidence_report(rows), encoding="utf-8")
    target.with_name("consolidation-scores.csv").write_text(render_scores_csv(rows), encoding="utf-8")
    return {"question_count": len(rows)}


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--batch-root", default="wiki/usabo-open-exam/mastery-reviews/pilot-100")
    parser.add_argument("--output", default=None)
    args = parser.parse_args(argv)

    result = write_confidence_report(args.batch_root, args.output)
    print(f"Wrote confidence report for {result['question_count']} questions")
    return 0


def _model_confidence(review: dict[str, Any]) -> float:
    explicit = _explicit_confidence(review)
    if explicit is not None:
        return explicit

    vote = _vote(review)
    if vote == "true":
        score = 1.0
    elif vote == "uncertain":
        score = 0.55
    else:
        score = 0.15

    if _uncertainties(review):
        score = min(score, 0.85)
    return score


def _explicit_confidence(review: dict[str, Any]) -> Optional[float]:
    value = review.get("key_biology_confidence")
    if value is None:
        return None
    try:
        score = float(value)
    except (TypeError, ValueError):
        return None
    return max(0.0, min(1.0, score))


def _vote(review: dict[str, Any]) -> str:
    value = review.get("answer_check", {}).get("agrees_with_key")
    if value is True:
        return "true"
    if value is False:
        return "false"
    text = str(value).strip().lower()
    if text == "true":
        return "true"
    if text == "false":
        return "false"
    return "uncertain"


def _uncertainties(review: dict[str, Any]) -> list[Any]:
    value = review.get("uncertainties")
    return value if isinstance(value, list) else []


_SUBSET_ORDER = ("core_practice", "practice_with_caution", "exam_ambiguity", "exclude_from_core")


def _subset_for_score(score: float) -> str:
    if score >= 0.85:
        return "core_practice"
    if score >= 0.65:
        return "practice_with_caution"
    if score >= 0.35:
        return "exam_ambiguity"
    return "exclude_from_core"


def _mean_score(rows: list[dict[str, Any]]) -> float:
    if not rows:
        return 0.0
    return sum(float(row["key_biology_confidence"]) for row in rows) / len(rows)


def _confidence_reason(
    *,
    votes: dict[str, str],
    model_reviews: dict[str, dict[str, Any]],
    selected_answer_disagreement: bool,
    score: float,
    used_explicit_scores: bool,
) -> str:
    if used_explicit_scores:
        return f"Model-provided confidence scores averaged to {score:.2f}."

    true_models = [_model_label(model) for model, vote in votes.items() if vote == "true"]
    false_models = [_model_label(model) for model, vote in votes.items() if vote == "false"]
    uncertain_models = [_model_label(model) for model, vote in votes.items() if vote == "uncertain"]
    concerns = []
    if false_models:
        concerns.append(f"{', '.join(false_models)} dispute the key")
    if uncertain_models:
        concerns.append(f"{', '.join(uncertain_models)} are uncertain")
    if selected_answer_disagreement:
        concerns.append("selected-answer disagreement exists")
    caution_models = [
        _model_label(model)
        for model, review in model_reviews.items()
        if _uncertainties(review) or str(review.get("caution_note", "")).strip()
    ]
    if caution_models:
        concerns.append(f"{', '.join(caution_models)} flag caution")
    if not concerns:
        return f"All three models agree with the key; score {score:.2f}."
    if true_models:
        concerns.insert(0, f"{', '.join(true_models)} agree with the key")
    return f"{'; '.join(concerns)}; score {score:.2f}."


def _caution_note(votes: dict[str, str], model_reviews: dict[str, dict[str, Any]]) -> str:
    parts = []
    for model in MODEL_ORDER:
        review = model_reviews[model]
        model_concerns = []
        if votes[model] != "true":
            model_concerns.append(f"vote={votes[model]}")
        explicit = _explicit_confidence(review)
        if explicit is not None and explicit < 0.85:
            model_concerns.append(f"confidence={explicit:.2f}")
        caution_note = str(review.get("caution_note", "")).strip()
        if caution_note:
            model_concerns.append(f"caution={caution_note}")
        if _uncertainties(review):
            model_concerns.append("has uncertainty note")
        if model_concerns:
            parts.append(f"{_model_label(model)}: {', '.join(model_concerns)}")
    return "; ".join(parts)


def _model_label(model: str) -> str:
    return {"codex": "Codex", "gemini": "Gemini", "claude": "Claude"}.get(model, model.title())


def _escape_table_text(text: str) -> str:
    return str(text).replace("|", "\\|").replace("\n", " ").strip()


if __name__ == "__main__":
    raise SystemExit(main())
