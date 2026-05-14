from biobloom.usabo_mastery_consolidation import confidence_row_for_question
from biobloom.usabo_mastery_consolidation import render_confidence_report
from biobloom.usabo_mastery_consolidation import render_scores_csv


def review(
    model_name: str,
    *,
    agrees=True,
    confidence=None,
    selected_answer: str = "C",
    uncertainties=None,
):
    data = {
        "model_name": model_name,
        "question_id": "2024-Q01",
        "answer_check": {
            "selected_answer": selected_answer,
            "agrees_with_key": agrees,
            "note": f"{model_name} note",
        },
        "confidence_reason": f"{model_name} confidence reason",
        "caution_note": "",
        "uncertainties": [] if uncertainties is None else uncertainties,
    }
    if confidence is not None:
        data["key_biology_confidence"] = confidence
    return data


def test_confidence_row_scores_clean_three_model_agreement_as_core_practice():
    row = confidence_row_for_question(
        "2024-Q01",
        {
            "codex": review("codex"),
            "gemini": review("gemini"),
            "claude": review("claude"),
        },
    )

    assert row["key_biology_confidence"] == 1.0
    assert row["student_subset"] == "core_practice"
    assert row["model_key_votes"] == {"codex": "true", "gemini": "true", "claude": "true"}
    assert row["caution_note"] == ""


def test_confidence_row_caps_disputed_key_below_practice_threshold():
    row = confidence_row_for_question(
        "2024-Q01",
        {
            "codex": review("codex"),
            "gemini": review("gemini", agrees=False, selected_answer="D"),
            "claude": review("claude"),
        },
    )

    assert row["key_biology_confidence"] == 0.55
    assert row["student_subset"] == "exam_ambiguity"
    assert "selected-answer disagreement" in row["confidence_reason"]
    assert "Gemini" in row["caution_note"]


def test_confidence_row_uses_explicit_model_confidence_scores():
    row = confidence_row_for_question(
        "2024-Q01",
        {
            "codex": review("codex", confidence=0.1),
            "gemini": review("gemini", confidence=0.2),
            "claude": review("claude", confidence=0.0),
        },
    )

    assert row["key_biology_confidence"] == 0.1
    assert row["student_subset"] == "exclude_from_core"
    assert "Model-provided confidence scores" in row["confidence_reason"]


def test_render_confidence_report_lists_threshold_bands():
    rows = [
        {
            "question_id": "2024-Q01",
            "key_biology_confidence": 1.0,
            "student_subset": "core_practice",
            "model_key_votes": {"codex": "true", "gemini": "true", "claude": "true"},
            "model_score_sources": {"codex": "explicit", "gemini": "explicit", "claude": "fallback"},
            "confidence_reason": "All three models agree.",
            "caution_note": "",
        }
    ]

    report = render_confidence_report(rows)

    assert "# 100-Question Mastery Consolidation Report" in report
    assert "## Executive Summary" in report
    assert "`>= 0.85`" in report
    assert "| Claude | 0 | 1 |" in report
    assert "## Operational Recommendation" in report
    assert "## Review-First Queue" in report
    assert "| 2024-Q01 | 1.00 | core_practice | true / true / true |" in report


def test_render_scores_csv_writes_threshold_columns():
    rows = [
        {
            "question_id": "2024-Q01",
            "key_biology_confidence": 1.0,
            "student_subset": "core_practice",
            "model_key_votes": {"codex": "true", "gemini": "true", "claude": "true"},
            "confidence_reason": "All three models agree.",
            "caution_note": "",
        }
    ]

    csv_text = render_scores_csv(rows)

    assert "question_id,key_biology_confidence,student_subset,codex_vote,gemini_vote,claude_vote" in csv_text
    assert "2024-Q01,1.00,core_practice,true,true,true" in csv_text
