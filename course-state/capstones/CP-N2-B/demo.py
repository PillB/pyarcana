#!/usr/bin/env python3
"""CP-N2-B: ejecuta la SOLUCIÓN DE REFERENCIA (reference/cp_n2_b.py) sobre data/.

Escribe el paquete en una carpeta temporal que borra al terminar, e imprime una línea METRICS_JSON
con el manifiesto y el texto extraído del PDF. La checklist visual va en False: ningún script la
marca solo. Tu propio código va en STARTER/cp_n2_b.py; para probarlo, corre las pruebas (RUN.md).
"""
import json
import os
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, os.path.join(HERE, "reference"))
sys.path.insert(1, os.path.join(HERE, "data"))

import cp_n2_b as ref  # noqa: E402  (the reference, not the learner's STARTER/cp_n2_b.py)
import generate  # noqa: E402


def main():
    checklist = {"dashboard": False, "xlsx": False, "doc": False}
    with tempfile.TemporaryDirectory(prefix="cp_n2_b_") as tmp:
        out = Path(tmp)
        code = ref.run(HERE / "data", out, generate.RUN_ID, list(generate.REGIONES),
                       generate.KPI_REGION, checklist)
        pack = json.loads((out / "manifest.json").read_text(encoding="utf-8")) if code == 0 else None
        texto = ref.extract_and_render(out / "informe.pdf", out)[0] if code == 0 else ""
    metrics = {
        "capstone_id": ref.CAPSTONE_ID,
        "status": "pass" if code == 0 and not pack["needs_ocr"] else "fail",
        "exit_code": code,
        "manifest": pack,
    }
    print("METRICS_JSON: " + json.dumps(metrics, ensure_ascii=False, sort_keys=True))
    print(texto)
    return code


if __name__ == "__main__":
    sys.exit(main())
