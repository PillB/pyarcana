"""Prove a same-line, same-count prose mutation is rejected by the pinned digest."""

import build


original = build.source_blocks


def mutated(path):
    for block in original(path):
        if path.name == "s01-setup.ts" and block["heading"] == "Dos equipos, dos unidades, una nave perdida":
            block["paragraphs"][0] += " CONTENIDO MUTADO"
        yield block


build.source_blocks = mutated
try:
    build.main()
except RuntimeError as error:
    if "Theory content drifted" not in str(error):
        raise
    print("PASS same-count paragraph mutation refused")
else:
    raise AssertionError("Same-count content mutation escaped the pinned digest")
