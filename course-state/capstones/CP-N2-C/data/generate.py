#!/usr/bin/env python3
"""CP-N2-C: escribe data/ventas.csv y data/directorio.csv. Datos fijos, sin azar y sin PII.

Los correos usan example.pe, el dominio de laboratorio que S22 pone en la allowlist, y
correo-externo.test, un dominio que no está en ella. Ningún dato es de una persona real. Ejecuta
`python3 data/generate.py` para volver a escribir los archivos.

Lo que cada fila pone a prueba:
- ventas.csv: 7 filas válidas de Lima, Cusco y Arequipa, una con monto "n/d" y una sin mes.
  Las dos últimas van a rechazadas, con su motivo; no se pierden en silencio.
- directorio.csv: C001 está activo y en example.pe (verified); C002 está en un dominio externo
  (rejected); C003 está inactivo (rejected). C404 no está en el archivo (unresolved).
"""
from __future__ import annotations

from pathlib import Path

CAPSTONE_ID = "CP-N2-C"
#: El id de la corrida que usa demo.py.
RUN_ID = "cpn2c-01"
#: El dominio que S22 pone en la allowlist del curso.
PERMITIDOS = ("example.pe",)
#: La hora de la corrida en demo.py, y la aprobación de ejemplo: vence una hora después.
AHORA = "2026-03-02T10:00:00+00:00"
APROBACION = {"actor": "revisora-01", "expires_at": "2026-03-02T11:00:00+00:00"}

VENTAS_COLUMNAS = ("mes", "region", "monto")
DIRECTORIO_COLUMNAS = ("contacto_id", "email", "activo")

VENTAS = (
    ("2026-01", "Lima", "1200.50"),
    ("2026-01", "Cusco", "430.00"),
    ("2026-01", "Arequipa", "615.25"),
    ("2026-02", "Lima", "980.00"),
    ("2026-02", "Cusco", "512.75"),
    ("2026-02", "Arequipa", "700.00"),
    ("2026-02", "Lima", "150.00"),
    ("2026-02", "Cusco", "n/d"),
    ("", "Arequipa", "300.00"),
)
DIRECTORIO = (
    ("C001", "ana@example.pe", "si"),
    ("C002", "luis@correo-externo.test", "si"),
    ("C003", "rosa@example.pe", "no"),
)


def _csv(columnas, filas) -> str:
    return "\n".join([",".join(columnas)] + [",".join(f) for f in filas]) + "\n"


def write(data_dir: Path) -> None:
    """Escribe data_dir/ventas.csv y data_dir/directorio.csv."""
    data_dir = Path(data_dir)
    data_dir.mkdir(parents=True, exist_ok=True)
    (data_dir / "ventas.csv").write_bytes(_csv(VENTAS_COLUMNAS, VENTAS).encode("utf-8"))
    (data_dir / "directorio.csv").write_bytes(_csv(DIRECTORIO_COLUMNAS, DIRECTORIO).encode("utf-8"))


if __name__ == "__main__":
    write(Path(__file__).resolve().parent)
    print("ventas.csv y directorio.csv escritos")
