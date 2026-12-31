#!/usr/bin/env python3
"""CP-N2-C: ejecuta la SOLUCIÓN DE REFERENCIA (reference/rpa.py) sobre data/.

Corre tres veces: con todo en orden, sin aprobación y con una falla permanente en draft_email.
Imprime una línea METRICS_JSON con los tres resultados. Nunca envía. Tu propio código va en
STARTER/rpa.py; para probarlo, corre las pruebas (RUN.md).
"""
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, os.path.join(HERE, "reference"))
sys.path.insert(1, os.path.join(HERE, "data"))

import generate  # noqa: E402
import rpa as ref  # noqa: E402  (the reference, not the learner's STARTER/rpa.py)


def _job(**extra):
    job = {"run_id": generate.RUN_ID, "data_dir": HERE / "data", "destinatario": "C001",
           "permitidos": list(generate.PERMITIDOS), "ahora": generate.AHORA,
           "aprobacion": dict(generate.APROBACION)}
    job.update(extra)
    return job


def main():
    ok = ref.run(_job())
    sin_aprobacion = ref.run(_job(aprobacion=None))
    falla = ref.run(_job(fallas={"draft_email": ["permanente"]}))
    corridas = (ok, sin_aprobacion, falla)
    passed = (all(e == "success" for e in ok["states"].values())
              and ok["draft"] is not None and not ok["draft"]["sent"]
              and sin_aprobacion["draft"] is None and falla["rollback"]["aplicado"]
              and all(r["logs_redacted"] for r in corridas))
    metrics = {
        "capstone_id": ref.CAPSTONE_ID,
        "status": "pass" if passed else "fail",
        "ok": {"states": ok["states"], "draft": ok["draft"], "analisis": ok["analisis"],
               "rechazadas": ok["rechazadas"], "audit_trail": ok["audit_trail"]},
        "sin_aprobacion": {"states": sin_aprobacion["states"], "draft": sin_aprobacion["draft"]},
        "falla_draft_email": {"states": falla["states"], "rollback": falla["rollback"]},
        "logs_redacted": all(r["logs_redacted"] for r in corridas),
    }
    print("METRICS_JSON: " + json.dumps(metrics, ensure_ascii=False, sort_keys=True))
    print(ok["reporte"]["body"])
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
