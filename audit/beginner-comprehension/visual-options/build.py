"""Build a self-contained, source-traceable comparison gallery for S01–S15."""

import csv
import hashlib
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
PINNED_PARAGRAPHS_SHA256 = "c2048c8a7f5d772658c997262fb1e1213f97d5c90cf6350e0230223f366d43df"
sys.argv = [str(HERE / "build.py"), str(REPO), str(HERE)]
sys.path.insert(0, str(HERE.parent))

from inventory import source_blocks  # noqa: E402
from curated import CASES, verify_examples  # noqa: E402
from navigation import read_json, validate_navigation  # noqa: E402


def kind(paragraph):
    lower = paragraph.lower()
    if re.search(r"\b(ejecuta|escribe|abre|pulsa|selecciona|instala|crea|comprueba|verifica|haz clic)\b", lower):
        return "procedimiento"
    if re.search(r"\b(si |en cambio|mientras que|a diferencia|pero |versus|frente a)\b", lower):
        return "contraste"
    if re.search(r"\b(resultado|salida|evidencia|prueba|falla|error|assert|espera)\b", lower):
        return "comprobación"
    return "concepto"


def main():
    rows = list(csv.DictReader((HERE.parent / "curriculum-blocks.csv").open(encoding="utf8")))
    entries = []
    source_paragraphs = []
    for row in rows:
        path = REPO / row["source"]
        block = next(
            (block for block in source_blocks(path)
             if block["line"] == int(row["line"]) and block["heading"] == row["heading"]),
            None,
        )
        if block is None or len(block["paragraphs"]) != int(row["paragraph_count"]):
            raise RuntimeError(f"Source drift at {path}:{row['line']} ({row['heading']})")
        source_paragraphs.extend(block["paragraphs"])
        for index, paragraph in enumerate(block["paragraphs"], 1):
            entries.append({
                "section": row["section"], "route": row["route"],
                "subtopic": row["canonical_id"] or "Bloque de apoyo",
                "block": int(row["block_position"]), "heading": row["heading"],
                "paragraph": index, "text": paragraph,
                "kind": kind(paragraph), "optional": row["optional"] == "True",
                "source": f"{row['source']}:{row['line']}",
                "figure": row["inline_figure_id"],
                "screenshots": row["screenshots_zero_based"],
                "existingCaption": row["figure_caption"],
            })
    if len(rows) != 303 or len(entries) != 1065:
        raise RuntimeError(f"Inventory changed: {len(rows)} blocks, {len(entries)} paragraphs")
    digest = hashlib.sha256(json.dumps(source_paragraphs, ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()
    if digest != PINNED_PARAGRAPHS_SHA256:
        raise RuntimeError(f"Theory content drifted from pinned S01–S15 baseline: {digest} != {PINNED_PARAGRAPHS_SHA256}")
    source = (HERE / "template.html").read_text(encoding="utf8")
    available = {f"{row['section']}/B{row['block']}/P{row['paragraph']}" for row in entries}
    missing = CASES.keys() - available
    if missing:
        raise RuntimeError(f"Curated visual anchors absent: {sorted(missing)}")
    queue = read_json(HERE.parent / "navigation-candidates.json")["candidates"]
    navigation = read_json(HERE / "navigation-designs.json")
    candidates = validate_navigation(queue, navigation, entries)
    overlap = CASES.keys() & navigation.keys()
    if overlap:
        raise RuntimeError(f"Ambiguous option family for these anchors: {sorted(overlap)}")
    profiles = read_json(HERE / "concept-profiles.json")
    canonical = {row["subtopic"] for row in entries if row["subtopic"] != "Bloque de apoyo"}
    if len(canonical) != 120 or profiles.keys() != canonical:
        raise ValueError(f"Concept coverage mismatch: missing={sorted(canonical - profiles.keys())}, unexpected={sorted(profiles.keys() - canonical)}")
    for key, profile in profiles.items():
        if not isinstance(profile, list) or len(profile) != 4 or not all(isinstance(item, str) and item.strip() for item in profile):
            raise ValueError(f"{key}: expected concept, misconception, transfer question and feedback")
    verify_examples()
    script_marker = "__SOURCE_DESIGNS_JS__"
    script = (HERE / "source-designs.js").read_text(encoding="utf8")
    if source.count(script_marker) != 1 or "</script" in script.lower():
        raise RuntimeError("Unsafe or missing source designs script insertion")
    output = source.replace(script_marker, script)
    data_sets = (
        ("__GALLERY_DATA__", entries),
        ("__CURATED_DATA__", CASES),
        ("__PROFILE_DATA__", profiles),
        ("__NAVIGATION_DATA__", {"designs": navigation, "queue": list(candidates)}),
    )
    for placeholder, data in data_sets:
        if output.count(placeholder) != 1:
            raise RuntimeError(f"Template insertion point absent or duplicated: {placeholder}")
        payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
        output = output.replace(placeholder, payload)
    (HERE / "index.html").write_text(output, encoding="utf8")
    print(f"Built {len(entries)} paragraphs, {len(navigation)}/{len(candidates)} navigation designs, {len(output):,} characters")


if __name__ == "__main__":
    main()
