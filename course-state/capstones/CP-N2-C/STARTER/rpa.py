"""CP-N2-C: flujo RPA con aprobación humana. TU ARCHIVO.

Escribe cada función según su regla en BRIEF.md. Las pruebas (python3 tests/test_demo.py) prueban
este archivo y, al principio, fallan todas: cada fallo dice qué función escribir.

El archivo se llama rpa.py porque el You Do de S26 nombra la interfaz del capstone así:
rpa.run(job) -> RpaAudit. Reusa lo que construiste en S22 (destinatario verificado, clave de 16
hex, aprobación con vencimiento) y en S26 (estados, skipped, blocked, superseded).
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
#: Un correo: usuario, @, dominio con al menos un punto (S07 enseña re).
EMAIL = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+")


def redactar(texto: str) -> str:
    """Cambia cada correo por "[email]": redactar("para ana@example.pe") == "para [email]" (regla 1)."""
    raise NotImplementedError("Escribe redactar(): ver BRIEF.md, regla 1")


def verificar(contacto_id: str, directorio: dict, permitidos: list[str]) -> dict:
    """{"estado": "verified" | "rejected" | "unresolved", "email": str o None} (regla 2).

    Ejemplo con data/: verificar("C001", ...) == {"estado": "verified", "email": "ana@example.pe"}
    """
    raise NotImplementedError("Escribe verificar(): ver BRIEF.md, regla 2")


def clave_idempotencia(run_id: str, email: str, body_ver: str) -> str:
    """Los 16 primeros hex de sha256(f"{run_id}|{email}|{body_ver}") (regla 3)."""
    raise NotImplementedError("Escribe clave_idempotencia(): ver BRIEF.md, regla 3")


def cargar(data_dir: Path) -> tuple[list[dict], dict]:
    """(filas de ventas.csv como dicts de texto, directorio {contacto_id: fila}) con
    csv.DictReader; columnas distintas de VENTAS_COLUMNAS o DIRECTORIO_COLUMNAS: ValueError (regla 4)."""
    raise NotImplementedError("Escribe cargar(): ver BRIEF.md, regla 4")


def validar(filas: list[dict]) -> tuple[list[dict], list[dict]]:
    """(válidas con monto float, rechazadas {"fila", "motivo"}); la fila 2 es la primera de
    datos (regla 4)."""
    raise NotImplementedError("Escribe validar(): ver BRIEF.md, regla 4")


def analizar(validas: list[dict]) -> dict:
    """{región: suma de montos, redondeada a 2 decimales}, regiones en orden alfabético (regla 5)."""
    raise NotImplementedError("Escribe analizar(): ver BRIEF.md, regla 5")


def resumir(analisis: dict) -> str:
    """"Lima tiene el monto más alto: 2330.50 PEN."; sin regiones, "Sin ventas válidas." (regla 5)."""
    raise NotImplementedError("Escribe resumir(): ver BRIEF.md, regla 5")


def cuerpo_reporte(run_id: str, analisis: dict, resumen: str, n_rechazadas: int) -> str:
    """El texto del informe, con una línea por región y las filas rechazadas (regla 5)."""
    raise NotImplementedError("Escribe cuerpo_reporte(): ver BRIEF.md, regla 5")


def aprobacion_vigente(aprobacion: dict | None, ahora: str) -> str:
    """"falta", "invalida" (actor vacío), "vencida" (ahora >= expires_at) o "vigente" (regla 6)."""
    raise NotImplementedError("Escribe aprobacion_vigente(): ver BRIEF.md, regla 6")


def run(job: dict) -> dict:
    """Recorre STEPS y devuelve el RpaAudit, un dict. Nunca envía nada (reglas 7 a 10)."""
    raise NotImplementedError("Escribe run(): ver BRIEF.md, reglas 7 a 10")
