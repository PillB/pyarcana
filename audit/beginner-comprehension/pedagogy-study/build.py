"""Build a supervised study from the exact Atlas V4 renderer."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ATLAS = HERE.parent / "visual-options" / "index.html"
ANCHORS = ["S02/B4/P2", "S02/B14/P3", "S03/B1/P1", "S03/B17/P2", "S13/B15/P3"]


def main():
    html = ATLAS.read_text(encoding="utf8")
    if "designRevision:4" not in html:
        raise RuntimeError("Build the pinned Atlas V4 first")
    items = json.loads((HERE / "items.json").read_text(encoding="utf8"))
    ids = ["types", "alias", "absence", "policy", "priority"]
    for form, entries in items.items():
        if [item["id"] for item in entries] != ids:
            raise ValueError(f"{form}: expected items {ids}")
        for item in entries:
            if len(set(item["options"])) != 4 or item["correct"] not in range(4):
                raise ValueError(f"{form}/{item['id']}: invalid options or key")
    if set(items) != {"A", "B"}:
        raise ValueError("Both parallel forms are required")
    data = {
        "anchors": ANCHORS,
        "forms": {form: [{key: item[key] for key in ("id", "prompt", "options")} for item in entries]
                  for form, entries in items.items()},
    }
    serial = json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")
    script = (HERE / "study.js").read_text(encoding="utf8")
    if html.count("</body>") != 1 or "</script" in script.lower():
        raise ValueError("Refusing unexpected HTML insertion boundary")
    payload = f'<script id="study-data" type="application/json">{serial}</script><script>{script}</script>'
    (HERE / "pilot.html").write_text(html.replace("</body>", payload + "</body>"), encoding="utf8")


if __name__ == "__main__":
    main()
