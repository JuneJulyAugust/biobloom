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


# append to src/biobloom/campbell_ocr_parse.py
def merge_figures(elements: list[dict]):
    """Union touching/overlapping *image* fragments into figure crop boxes.
    Text is never absorbed (avoids the multi-column gutter-jump bug). Returns
    (fig_crops, absorbed_idxs) where fig_crops is [(rep_element_idx, box)] and
    absorbed_idxs is always empty.
    """
    boxes = {}
    for idx, el in enumerate(elements):
        if el["type"] == "image":
            b = _element_bbox(el["coords"])
            if b:
                boxes[idx] = b

    def overlap(a, b):
        ox = min(a[2], b[2]) - max(a[0], b[0])
        oy = min(a[3], b[3]) - max(a[1], b[1])
        return ox > -10 and oy > -10

    idxs = list(boxes)
    parent = {i: i for i in idxs}

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for a in range(len(idxs)):
        for b in range(a + 1, len(idxs)):
            ia, ib = idxs[a], idxs[b]
            if overlap(boxes[ia], boxes[ib]):
                parent[find(ia)] = find(ib)

    groups: dict[int, list[int]] = {}
    for i in idxs:
        groups.setdefault(find(i), []).append(i)

    fig_crops = []
    for members in groups.values():
        rep = min(members)
        x1 = min(boxes[m][0] for m in members)
        y1 = min(boxes[m][1] for m in members)
        x2 = max(boxes[m][2] for m in members)
        y2 = max(boxes[m][3] for m in members)
        fig_crops.append((rep, [x1, y1, x2, y2]))
    return fig_crops, set()
