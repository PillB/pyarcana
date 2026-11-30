#!/usr/bin/env python3
"""CP-N2-A: ejecuta la SOLUCIÓN DE REFERENCIA (reference/cp_n2_a.py) sobre data/.

Escribe la salida en una carpeta temporal que borra al terminar, e imprime una línea METRICS_JSON con
el resumen y el reporte por mes. Tu propio código va en STARTER/cp_n2_a.py; para probarlo, corre las
pruebas (RUN.md).
"""
import json
import os
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, os.path.join(HERE, "reference"))
sys.path.insert(1, os.path.join(HERE, "data"))

import cp_n2_a as ref  # noqa: E402  (the reference, not the learner's STARTER/cp_n2_a.py)
import generate  # noqa: E402


def main():
    with tempfile.TemporaryDirectory(prefix="cp_n2_a_") as tmp:
        out = Path(tmp)
        code = ref.run(HERE / "data", out, generate.CUTOFF, list(generate.MESES))
        summary = json.loads((out / "summary.json").read_text(encoding="utf-8")) if code == 0 else None
        por_mes = (out / "por_mes.csv").read_text(encoding="utf-8") if code == 0 else ""
        memo = (out / "memo.md").read_text(encoding="utf-8") if code == 0 else ""
    metrics = {
        "capstone_id": ref.CAPSTONE_ID,
        "status": "pass" if code == 0 and summary["reconciled"] else "fail",
        "exit_code": code,
        "cutoff": generate.CUTOFF,
        "summary": summary,
    }
    print("METRICS_JSON: " + json.dumps(metrics, ensure_ascii=False, sort_keys=True))
    print(por_mes)
    print(memo)
    return code


if __name__ == "__main__":
    sys.exit(main())
