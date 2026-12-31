"""CP-N2-C: flujo RPA con aprobación humana. SOLUCIÓN DE REFERENCIA.

Este archivo es la respuesta. Escribe la tuya en ../STARTER/rpa.py y léelo solo para comparar
cuando tus pruebas pasen.

El contrato está en BRIEF.md. Es la interfaz que nombra el You Do de S26, `rpa.run(job) ->
RpaAudit`, con los controles que ese You Do dice que el capstone reutiliza: idempotencia,
rollback, aprobación con actor y logs sin PII. Vienen de S22 (destinatario verificado, clave de
16 hex, aprobación con vencimiento, audit con actor), S23 (reintentar solo lo transitorio) y S26
(estados del flujo, skipped tras un fallo, blocked sin approve, report superseded).
"""
from __future__ import annotations

import csv
import hashlib
import re
from datetime import datetime
from pathlib import Path

CAPSTONE_ID = "CP-N2-C"
STEPS = ("ingest", "validate", "analyze", "ai_assist", "report", "approve", "draft_email")
VENTAS_COLUMNAS = ["mes", "region", "monto"]
DIRECTORIO_COLUMNAS = ["contacto_id", "email", "activo"]
#: Intentos por paso. Solo una falla transitoria se reintenta (S23).
MAX_INTENTOS = 3
EMAIL = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+")


def redactar(texto: str) -> str:
    """Cambia cada correo del texto por "[email]" (S22 y S25)."""
    return EMAIL.sub("[email]", texto)


def verificar(contacto_id: str, directorio: dict, permitidos: list[str]) -> dict:
    """{"estado": "verified" | "rejected" | "unresolved", "email": str o None} (S22-T3)."""
    contacto = directorio.get(contacto_id)
    if contacto is None:
        return {"estado": "unresolved", "email": None}
    email = contacto["email"]
    dominio = email.rsplit("@", 1)[-1] if email.count("@") == 1 else ""
    if dominio in permitidos and contacto["activo"] == "si":
        return {"estado": "verified", "email": email}
    return {"estado": "rejected", "email": None}


def clave_idempotencia(run_id: str, email: str, body_ver: str) -> str:
    """Los 16 primeros caracteres hex del SHA-256 de "run_id|email|body_ver" (S22-T4-B)."""
    return hashlib.sha256(f"{run_id}|{email}|{body_ver}".encode("utf-8")).hexdigest()[:16]


def _leer(path: Path, columnas: list[str]) -> list[dict]:
    with open(path, encoding="utf-8", newline="") as f:
        lector = csv.DictReader(f)
        if lector.fieldnames != columnas:
            raise ValueError(f"{Path(path).name}: columnas {lector.fieldnames}, se esperaban {columnas}")
        return list(lector)


def cargar(data_dir: Path) -> tuple[list[dict], dict]:
    """(filas de ventas.csv como texto, directorio por contacto_id). Columnas distintas: ValueError."""
    data_dir = Path(data_dir)
    ventas = _leer(data_dir / "ventas.csv", VENTAS_COLUMNAS)
    directorio = {f["contacto_id"]: f for f in _leer(data_dir / "directorio.csv", DIRECTORIO_COLUMNAS)}
    return ventas, directorio


def validar(filas: list[dict]) -> tuple[list[dict], list[dict]]:
    """(válidas con monto float, rechazadas con fila y motivo). La fila 2 es la primera de datos."""
    validas, rechazadas = [], []
    for i, f in enumerate(filas, start=2):
        if not f["mes"].strip():
            rechazadas.append({"fila": i, "motivo": "mes vacío"})
            continue
        try:
            monto = float(f["monto"])
        except ValueError:
            rechazadas.append({"fila": i, "motivo": "monto no numérico"})
            continue
        validas.append({"mes": f["mes"], "region": f["region"], "monto": monto})
    return validas, rechazadas


def analizar(validas: list[dict]) -> dict:
    """{región: suma de montos redondeada a 2 decimales}, con las regiones en orden alfabético."""
    totales = {}
    for f in validas:
        totales[f["region"]] = totales.get(f["region"], 0.0) + f["monto"]
    return {r: round(totales[r], 2) for r in sorted(totales)}


def resumir(analisis: dict) -> str:
    """La frase del paso ai_assist: una regla local, no un modelo (ver BRIEF.md, límites)."""
    if not analisis:
        return "Sin ventas válidas."
    region = max(analisis, key=analisis.get)
    return f"{region} tiene el monto más alto: {analisis[region]:.2f} PEN."


def cuerpo_reporte(run_id: str, analisis: dict, resumen: str, n_rechazadas: int) -> str:
    """El texto del informe que va en el borrador."""
    lineas = [f"Informe {run_id}: ventas por región."]
    lineas += [f"{r}: {m:.2f} PEN" for r, m in analisis.items()]
    lineas += [resumen, f"Filas rechazadas: {n_rechazadas}."]
    return "\n".join(lineas)


def aprobacion_vigente(aprobacion: dict | None, ahora: str) -> str:
    """"falta", "invalida" (sin actor), "vencida" (ahora >= expires_at) o "vigente" (S22)."""
    if not aprobacion:
        return "falta"
    if not str(aprobacion.get("actor", "")).strip():
        return "invalida"
    if datetime.fromisoformat(ahora) >= datetime.fromisoformat(aprobacion["expires_at"]):
        return "vencida"
    return "vigente"


def _crear_borrador(c: dict, email: str, key: str) -> None:
    """Crea el borrador en el store, o reusa el de la misma clave (S22-T4-B: retry_hit)."""
    store = c["store"]
    if key in store:
        c["audit"].append({"accion": "retry_hit", "paso": "draft_email", "actor": "sistema"})
        c["logs"].append(f"draft_email: reuso {store[key]['draft_id']} para {email}")
    else:
        store[key] = {"draft_id": f"d{len(store) + 1:03d}", "key": key, "to": email,
                      "status": "draft", "sent": False}
        c["creados"].append(key)
        c["audit"].append({"accion": "create", "paso": "draft_email", "actor": "sistema"})
        c["logs"].append(f"draft_email: borrador {store[key]['draft_id']} para {email}")
    c["draft"] = store[key]


def _hacer(paso: str, c: dict) -> str:
    """El trabajo de un paso del sistema. Devuelve "success" o "blocked"."""
    job = c["job"]
    if paso == "ingest":
        c["logs"].append(f"ingest: {len(c['ventas'])} filas leídas")
    elif paso == "validate":
        c["validas"], c["rechazadas"] = validar(c["ventas"])
    elif paso == "analyze":
        c["analisis"] = analizar(c["validas"])
    elif paso == "ai_assist":
        c["resumen"] = resumir(c["analisis"])
    elif paso == "report":
        body = cuerpo_reporte(job["run_id"], c["analisis"], c["resumen"], len(c["rechazadas"]))
        c["reporte"] = {"body": body, "status": "vigente"}
    elif paso == "draft_email":
        dest = verificar(job["destinatario"], c["directorio"], job["permitidos"])
        if dest["estado"] != "verified":
            c["audit"].append({"accion": f"recipient_{dest['estado']}", "paso": paso, "actor": "sistema"})
            c["logs"].append(f"draft_email: destinatario {dest['estado']}")
            return "blocked"
        body_ver = hashlib.sha256(c["reporte"]["body"].encode("utf-8")).hexdigest()[:8]
        _crear_borrador(c, dest["email"], clave_idempotencia(job["run_id"], dest["email"], body_ver))
    return "success"


def _paso_con_reintentos(paso: str, c: dict) -> str:
    """Hace el paso; una falla transitoria lo repite, hasta MAX_INTENTOS. Otra falla: "failed" (S23).

    La falla prevista ocurre al confirmar el paso, después de su trabajo: por eso un reintento de
    draft_email encuentra el borrador del intento anterior y lo reusa.
    """
    previstas = c["job"].get("fallas", {}).get(paso, [])
    for intento in range(MAX_INTENTOS):
        resultado = _hacer(paso, c)
        tipo = previstas[intento] if intento < len(previstas) else None
        if resultado == "blocked" or tipo is None:
            return resultado
        if tipo == "transitoria" and intento < MAX_INTENTOS - 1:
            c["audit"].append({"accion": "retry", "paso": paso, "actor": "sistema"})
            c["logs"].append(f"{paso}: falla transitoria en el intento {intento + 1}; se reintenta")
            continue
        break
    c["audit"].append({"accion": "step_failed", "paso": paso, "actor": "sistema"})
    c["logs"].append(f"{paso}: falló")
    return "failed"


def _aprobar(c: dict) -> str:
    """El paso approve: lee la decisión humana del job; nunca la escribe el script (S22 y S26)."""
    aprobacion = c["job"].get("aprobacion")
    estado = aprobacion_vigente(aprobacion, c["job"]["ahora"])
    if estado != "vigente":
        c["audit"].append({"accion": f"approval_{estado}", "paso": "approve", "actor": "sistema"})
        c["logs"].append(f"approve: aprobación {estado}")
        return "expired" if estado == "vencida" else "pending"
    c["approvals"].append({"actor": aprobacion["actor"], "expires_at": aprobacion["expires_at"]})
    c["audit"].append({"accion": "approve", "paso": "approve", "actor": aprobacion["actor"]})
    return "success"


def _compensar(c: dict) -> dict:
    """Rollback de S26: el borrador de esta corrida sale del store; el informe queda superseded."""
    for key in c["creados"]:
        c["store"].pop(key)
    c["draft"] = None
    c["reporte"]["status"] = "superseded"
    c["audit"].append({"accion": "rollback", "paso": "report", "actor": "sistema"})
    c["logs"].append("rollback: borrador retirado; informe superseded")
    return {"aplicado": True, "report_status": "superseded"}


def run(job: dict) -> dict:
    """Recorre STEPS y devuelve el RpaAudit, un dict. Nunca envía: el borrador queda en el store.

    job: run_id, data_dir, destinatario, permitidos, ahora; opcionales: aprobacion, fallas, store.
    Si job no trae store, se crea uno y queda en job["store"], para que otra corrida lo reuse.
    """
    ventas, directorio = cargar(job["data_dir"])
    c = {"job": job, "ventas": ventas, "directorio": directorio, "store": job.setdefault("store", {}),
         "states": {s: "pending" for s in STEPS}, "audit": [], "logs": [], "approvals": [],
         "validas": [], "rechazadas": [], "analisis": {}, "resumen": "", "reporte": None,
         "draft": None, "creados": []}
    for i, paso in enumerate(STEPS):
        estado = _aprobar(c) if paso == "approve" else _paso_con_reintentos(paso, c)
        c["states"][paso] = estado
        if estado != "success":
            despues = "skipped" if estado == "failed" else "blocked"
            for otro in STEPS[i + 1:]:
                c["states"][otro] = despues
            break
        c["logs"].append(f"{paso}: ok")
    rollback = {"aplicado": False, "report_status": c["reporte"]["status"] if c["reporte"] else None}
    if "failed" in c["states"].values() and c["reporte"] is not None:
        rollback = _compensar(c)
    logs = [redactar(linea) for linea in c["logs"]]
    return {
        "run_id": job["run_id"],
        "states": c["states"],
        "analisis": c["analisis"],
        "rechazadas": c["rechazadas"],
        "reporte": c["reporte"],
        "approvals": c["approvals"],
        "draft": c["draft"],
        "audit_trail": c["audit"],
        "rollback": rollback,
        "logs": logs,
        "logs_redacted": not any("@" in linea for linea in logs),
    }
