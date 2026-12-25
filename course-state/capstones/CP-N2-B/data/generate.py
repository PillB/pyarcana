#!/usr/bin/env python3
"""CP-N2-B: escribe data/tickets.csv. Datos fijos, sin azar y sin PII.

Las regiones son etiquetas de laboratorio, como en S18 y S19: Madrid y Bogota no son regiones del
Perú. Ejecuta `python3 data/generate.py` para volver a escribir el archivo.

Lo que cada grupo de filas pone a prueba:
- Lima, canal web: 40 tickets con mediana 28.0 (el 20.º y el 21.º valor ordenado valen 28.0).
- Lima, canal web, monto 0.00: un ticket anulado; el filtro monto > 0 lo deja fuera.
- Lima, canal tienda: 5 tickets de 90.00; el filtro canal = web los deja fuera.
- Madrid, canal web: 6 tickets con mediana (26.0 + 26.5) / 2 = 26.25, que se escribe 26.3 PEN.
- Madrid, canal tienda: 2 tickets.
- Bogota: solo canal tienda, así que tiene n = 0 en web y su mediana falta (se escribe —).
"""
from __future__ import annotations

from pathlib import Path

CAPSTONE_ID = "CP-N2-B"
#: El id de la corrida que usa demo.py (S21-T4-B).
RUN_ID = "cpn2b-01"
#: Las regiones del reporte, en el orden de la Tabla 1.
REGIONES = ("Bogota", "Lima", "Madrid")
#: La región de la línea de KPI del resumen (S21-T1-A).
KPI_REGION = "Lima"

COLUMNAS = ("ticket_id", "region", "canal", "monto")

_LIMA_WEB = [18.0 + 0.5 * k for k in range(19)] + [28.0, 28.0] + [29.0 + 0.5 * k for k in range(19)]
_GRUPOS = (
    ("Lima", "web", _LIMA_WEB),
    ("Lima", "web", [0.0]),
    ("Lima", "tienda", [90.0] * 5),
    ("Madrid", "web", [22.0, 24.0, 26.0, 26.5, 27.0, 29.0]),
    ("Madrid", "tienda", [35.0, 41.0]),
    ("Bogota", "tienda", [30.0, 32.5, 33.0]),
)


def filas() -> list[tuple[str, str, str, str]]:
    """Las filas de tickets.csv, ya como texto, en el orden del archivo."""
    out = []
    for region, canal, montos in _GRUPOS:
        for monto in montos:
            out.append((f"T{len(out) + 1:03d}", region, canal, f"{monto:.2f}"))
    return out


def csv_text() -> str:
    """El contenido exacto de tickets.csv, con saltos de línea \\n."""
    lineas = [",".join(COLUMNAS)] + [",".join(f) for f in filas()]
    return "\n".join(lineas) + "\n"


def write(data_dir: Path) -> Path:
    """Escribe data_dir/tickets.csv y devuelve su ruta."""
    data_dir = Path(data_dir)
    data_dir.mkdir(parents=True, exist_ok=True)
    path = data_dir / "tickets.csv"
    path.write_bytes(csv_text().encode("utf-8"))
    return path


if __name__ == "__main__":
    print(write(Path(__file__).resolve().parent))
