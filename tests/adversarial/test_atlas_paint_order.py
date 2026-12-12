"""Revealing a figure part only ever adds on top of what is already on screen.

PartsDrawing paints parts in reveal order. If the generator puts an element the source drew
*underneath* into a later part, revealing it covers labels the learner is already reading;
"Ver todo" then shows an incomplete figure. Codex found this on PR 228 in seven contrast
figures (S02-new-b0: the row backgrounds hid the operation names and results).

Run: python3 -m unittest -v tests/adversarial/test_atlas_paint_order.py
"""
from __future__ import annotations

import glob
import json
import os
import sys
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import build_atlas_figures as atlas


def box(raw: str) -> tuple[float, float, float, float] | None:
    return atlas.extent(ET.fromstring(raw))


def touch(a, b) -> bool:
    # Written out here, not imported, so the check does not lean on the code it checks.
    return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]


def covered(children: list[str], parts: list[list[str]]) -> list[str]:
    """Each (under, over) pair the source paints in that order and the parts paint reversed."""
    where = {raw: n for n, part in enumerate(parts) for raw in part}
    seq = [raw for part in parts for raw in part]
    pos = {raw: n for n, raw in enumerate(seq)}
    out = []
    for i, under in enumerate(children):
        for over in children[i + 1:]:
            a, b = box(under), box(over)
            if a and b and touch(a, b) and pos[under] > pos[over]:
                out.append(f"part {where[under]} paints {under[:60]!r} over part {where[over]}'s {over[:60]!r}")
    return out


ROW = '<rect x="10" y="{y}" width="580" height="44" fill="#eef"/>'
LEFT = '<text x="20" y="{y}" font-size="14">{w}</text>'
RIGHT = '<text x="330" y="{y}" font-size="14">{w}</text>'


class PaintOrder(unittest.TestCase):
    def test_contrast_row_backgrounds_stay_under_both_columns(self) -> None:
        kids = ['<text x="20" y="24" font-size="16">Antes y después</text>']
        for k, y in enumerate((60, 120, 180)):
            kids += [ROW.format(y=y), LEFT.format(y=y + 28, w=f"izq {k}"), RIGHT.format(y=y + 28, w=f"der {k}")]
        parts = atlas.segment(kids, "0 0 600 240", "contrast")
        self.assertIsNotNone(parts, "the contrast should still be revealed in parts")
        self.assertGreaterEqual(len(parts) - 1, 2, "both columns collapsed into one part")
        # Wrong: the full-width rows went into the last part and painted over the left labels.
        self.assertEqual(covered(kids, parts), [])
        # The split itself still teaches: the right column comes after the left one.
        later = "".join(raw for part in parts[2:] for raw in part)
        self.assertIn("der 0", later)
        self.assertNotIn("izq 0", later)

    def test_no_atlas_figure_reveals_a_part_that_hides_another(self) -> None:
        checked, problems = 0, []
        for path in sorted(glob.glob(os.path.join(atlas.SRC, "*.json"))):
            with open(path, encoding="utf-8") as fh:
                d = json.load(fh)
            opt = next(o for o in d["options"] if o["key"] == d["recommended"])
            if opt.get("steps"):
                continue
            vb, kids = atlas.split_root(atlas.scope_ids(opt["svg"], "t"))
            parts = atlas.segment(kids, vb, opt["format"])
            if not parts:
                continue
            checked += 1
            problems += [f"{d['id']}: {p}" for p in covered(kids, parts)]
        # Wrong: the loop found no split figures and so checked nothing.
        self.assertGreaterEqual(checked, 100, f"only {checked} split figures checked")
        self.assertEqual(problems, [], "\n".join(problems[:20]))


if __name__ == "__main__":
    unittest.main()
