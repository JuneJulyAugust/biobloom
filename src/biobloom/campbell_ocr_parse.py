# src/biobloom/campbell_ocr_parse.py
"""Pure parsing of DeepSeek-OCR-2 grounding output into Markdown + figure boxes.

Ported from Mac-M5-Deepseek-OCR-2/mlx/pdf_ocr.py. No MLX/model/Pillow imports —
this module is unit-testable on raw-text fixtures. The shell crops figures.
"""

from __future__ import annotations

import re

_TAG_RE = re.compile(
    r"<\|ref\|>(?P<type>.*?)<\|/ref\|><\|det\|>\[(?P<coords>.*?)\]<\|/det\|>"
)
_BOX_RE = re.compile(r"\[?(\d+),\s*(\d+),\s*(\d+),\s*(\d+)\]?")


def parse_elements(raw_text: str) -> list[dict]:
    matches = list(_TAG_RE.finditer(raw_text))
    elements: list[dict] = []
    for idx, match in enumerate(matches):
        coords = [
            [int(b.group(1)), int(b.group(2)), int(b.group(3)), int(b.group(4))]
            for b in _BOX_RE.finditer(match.group("coords"))
        ]
        start_idx = match.end()
        end_idx = matches[idx + 1].start() if idx + 1 < len(matches) else len(raw_text)
        elements.append(
            {
                "type": match.group("type"),
                "coords": coords,
                "content": raw_text[start_idx:end_idx].strip(),
            }
        )
    return elements


def _clean_inline(text: str) -> str:
    text = re.sub(r"<\|ref\|>.*?<\|/ref\|>", "", text)
    text = re.sub(r"<\|det\|>.*?<\|/det\|>", "", text)
    return text.strip()


def _element_bbox(coords: list[list[int]]) -> list[int] | None:
    if not coords:
        return None
    return [
        min(c[0] for c in coords),
        min(c[1] for c in coords),
        max(c[2] for c in coords),
        max(c[3] for c in coords),
    ]
