"""Inventory the active PyArcana beginner course from a pinned checkout."""

import csv
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

repo = Path(sys.argv[1]).resolve()
destination = Path(sys.argv[2]).resolve()
sys.path.insert(0, str(repo / "scripts"))

from newbie_packet_builder import (  # noqa: E402
    _balanced_brace_pairs,
    active_section_files,
    extract_string_array,
    extract_string_field,
    parse_section_learner,
)

ACTION = re.compile(
    r"\b(abre|haz clic|cierra|vuelve a abrir|navega|entra|pulsa|selecciona|"
    r"presiona|busca|ve a|marca|desmarca|ubica|elige|localiza|dirígete|descarga)\b",
    re.I,
)
INTERFACE = re.compile(
    r"\b(terminal|menú|opción|comando|ventana|botón|sitio|página|carpeta|"
    r"panel|configuración|vscode|vs code|visual studio code|powershell|"
    r"github|código|explorador|pestaña|archivo|python\.org|ruta|app|aplicación"
    r"|repl|editor|repositorio|navegador)\b",
    re.I,
)


def source_blocks(path):
    source = path.read_text(encoding="utf8")
    theory = re.search(r"^  theory: \[", source, re.M)
    ido = re.search(r"^  iDo:", source, re.M)
    if not theory or not ido or theory.start() >= ido.start():
        raise ValueError(f"{path}: could not locate theory boundaries")
    region = source[theory.end():ido.start()]
    base_line = source.count("\n", 0, theory.end()) + 1
    pairs, container = _balanced_brace_pairs(region)
    section = re.search(r"^  id: ['\"]([^'\"]+)", source, re.M)[1]
    for start, end in sorted(pairs.items()):
        if container[start]:
            continue
        block = region[start:end + 1]
        heading = extract_string_field(block, "heading")
        paragraphs = extract_string_array(block, "paragraphs")
        if not heading or not paragraphs:
            raise ValueError(f"{path}:{base_line + region.count(chr(10), 0, start)}: theory object missing heading or paragraphs")
        props = {
            match.group(1): match
            for match in re.finditer(r"(?m)^\s*(\w+):\s*", region)
            if start < match.start(1) < end and container.get(match.start(1)) == (start,)
        }
        figure = None
        if match := props.get("figure"):
            fig = region[match.end():pairs[match.end()] + 1]
            figure = {n: extract_string_field(fig, n) for n in ["id", "caption", "alt"]}
            if not all(figure.values()):
                raise ValueError(f"{path}:{base_line}: incomplete figure metadata")
        shots = []
        if match := props.get("screenshots"):
            shot_props = re.search(r"^\[([^\]]*)\]", region[match.end():], re.S)
            if not shot_props:
                raise ValueError(f"{path}:{base_line}: nonliteral screenshot metadata")
            for shot in re.finditer(r"\{\s*id:\s*['\"]([^'\"]+)['\"],\s*after:\s*(\d+|'(?:code|callout)')", shot_props[1]):
                shots.append((shot[1], int(shot[2]) if shot[2].isdigit() else shot[2].strip("'")))
            if not shots:
                raise ValueError(f"{path}:{base_line}: could not read screenshot anchors")
        yield {
            "route": section,
            "canonical": extract_string_field(block, "subtopicId") if "subtopicId" in props else None,
            "heading": heading,
            "line": base_line + region.count("\n", 0, start),
            "figure": figure,
            "screenshots": shots,
            "has_code": "code" in props,
            "has_callout": "callout" in props,
            "optional": "optional" in props and region[props["optional"].end():].startswith("true"),
            "paragraphs": paragraphs,
        }


def nav_candidates(block):
    return [
        (i, paragraph)
        for i, paragraph in enumerate(block["paragraphs"])
        if ACTION.search(paragraph) and INTERFACE.search(paragraph)
    ]


def validate_coverage(number, blocks, packet):
    required = [f"S{number:02}-T{i}-{letter}" for i in range(1, 5) for letter in "AB"]
    actual = [b["canonical"] for b in blocks if b["canonical"]]
    demos = [b["subtopicId"] for b in packet["iDo"]["steps"]]
    if list(dict.fromkeys(actual)) != required or demos != required:
        raise ValueError(f"S{number:02}: expected {required}, found theory={actual}, demos={demos}")
    exercises = Counter(ex["id"].rsplit("-", maxsplit=1)[0] for ex in packet["weDo"]["exercises"])
    if set(exercises) != set(required) or set(exercises.values()) != {3}:
        raise ValueError(f"S{number:02}: expected three exercises per canonical block, found {exercises}")
    return exercises


def main():
    destination.mkdir(parents=True, exist_ok=True)
    sha = subprocess.check_output(["git", "-C", str(repo), "rev-parse", "HEAD"], text=True).strip()
    files = active_section_files()
    if len(files) != 52:
        raise ValueError(f"{sha}: expected 52 active registry imports, found {len(files)}")
    registry = "".join(file.read_text() for file in (repo / "src/components/course/figures/data").glob("*.ts"))
    registry += (repo / "src/components/course/figures/index.tsx").read_text()
    registered = set(re.findall(r"['\"](S\d\d-[^'\"]+)['\"]:\s", registry))
    info = []
    visual_coverage = set()
    details = []
    for number, path in enumerate(files[:15], start=1):
        blocks = list(source_blocks(path))
        packet = parse_section_learner(path)
        exercises = validate_coverage(number, blocks, packet)
        section = f"S{number:02}"
        visual_coverage.update(b["canonical"] for b in blocks if b["canonical"] and (b["figure"] or b["screenshots"]))
        first_cards = set()
        for position, block in enumerate(blocks, start=1):
            visual = block["figure"]
            if visual and visual["id"] not in registered:
                raise ValueError(f"{path}:{block['line']}: figure ID missing from registry: {visual['id']}")
            nav = nav_candidates(block)
            anchors = {anchor for _, anchor in block["screenshots"]}
            first_card = bool(block["canonical"] and block["canonical"] not in first_cards)
            first_cards.add(block["canonical"])
            row = {
                "section": section,
                "route": block["route"],
                "source": str(path.relative_to(repo)),
                "line": block["line"],
                "block_position": position,
                "canonical_id": block["canonical"] or "",
                "heading": block["heading"],
                "optional": block["optional"],
                "paragraph_count": len(block["paragraphs"]),
                "inline_figure_id": visual["id"] if visual else "",
                "figure_alt": visual["alt"] if visual else "",
                "figure_caption": visual["caption"] if visual else "",
                "screenshots_zero_based": ", ".join(f"{shot}@{anchor}" for shot, anchor in block["screenshots"]),
                "has_code": block["has_code"],
                "has_callout": block["has_callout"],
                "paired_demo_count": int(first_card),
                "paired_exercise_count": exercises.get(block["canonical"], 0) if first_card else 0,
                "navigation_candidate_paragraphs_one_based": " ".join(str(i + 1) for i, _ in nav),
                "navigation_candidates_with_screenshot_one_based": " ".join(str(i + 1) for i, _ in nav if i in anchors),
            }
            info.append(row)
            for i, paragraph in nav:
                details.append({
                    "section": section,
                    "canonical_id": block["canonical"],
                    "block_position": position,
                    "heading": block["heading"],
                    "source_line_of_block": block["line"],
                    "paragraph_one_based": i + 1,
                    "screenshot_at_paragraph": i in anchors,
                    "inline_figure_id": visual["id"] if visual else None,
                    "paragraph": paragraph,
                })
    with (destination / "curriculum-blocks.csv").open("w", newline="", encoding="utf8") as file:
        writer = csv.DictWriter(file, fieldnames=list(info[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(info)
    with (destination / "navigation-candidates.json").open("w", encoding="utf8") as file:
        json.dump({"source_sha": sha, "candidates": details}, file, ensure_ascii=False, indent=2)
    for n in range(1, 16):
        rows = [row for row in info if row["section"] == f"S{n:02}"]
        print(rows[0]["section"], rows[0]["route"], len(rows), sum(value.startswith(f"S{n:02}-") for value in visual_coverage), sum(bool(not row["canonical_id"] and (row["inline_figure_id"] or row["screenshots_zero_based"])) for row in rows), sum(row["paragraph_count"] for row in rows), sum(bool(row["screenshots_zero_based"]) for row in rows), sum(bool(row["navigation_candidate_paragraphs_one_based"]) for row in rows))
    print(f"HEAD={sha}, blocks={len(info)}, canonical={len({row['canonical_id'] for row in info if row['canonical_id']})}, canonical_with_media={len(visual_coverage)}, nav_candidates={len(details)}")


if __name__ == "__main__":
    main()
