#!/usr/bin/env python3
"""CP-N2-A: escribe las dos fuentes sintéticas, data/clientes.csv y data/tx.csv.

Los datos son fijos (no hay azar): cada ejecución escribe los mismos bytes, y
tests/test_demo.py comprueba que los archivos de data/ son exactamente estos. Cada fila rara
muestra una regla de BRIEF.md. Ningún dato es de una persona real: los ids son `C00x` y las
regiones son etiquetas de laboratorio.

Ejecuta:  python3 data/generate.py
"""
from pathlib import Path

HERE = Path(__file__).resolve().parent

CLIENTES_CSV = (
    "cliente_id,region\n"
    "C001,Lima\n"
    "C002,Cusco\n"
    "C003,Arequipa\n"
    "C004,Lima\n"
    "C005,Cusco\n"           # sin transacciones: huérfano del maestro (left_only)
)

TX_CSV = (
    "tx_id,cliente_id,fecha,monto\n"
    "T001,C001,2024-01-10,120.50\n"
    "T002,C001,2024-02-03,80.00\n"
    "T003, c002 ,2024-01-20,45.25\n"   # id con espacios y minúscula: se normaliza a C002 (regla 1)
    "T004,C003,2024-01-31,200.00\n"    # el mismo día del corte: cuenta como pasado (regla 3)
    "T005,C003,2024-02-15,60.00\n"
    "T006,C004,2024-02-01,99.90\n"
    "T007,C009,2024-01-25,30.00\n"     # C009 no está en el maestro: monto_tx_sin_cliente (regla 3)
    "T008,C002,2024-03-05,10.10\n"
)

#: El corte que usan demo.py y las pruebas: lo que pasó hasta el 31 de enero de 2024, incluido.
CUTOFF = "2024-01-31"
#: Los meses del reporte ancho, en orden (regla 4).
MESES = ("2024-01", "2024-02", "2024-03")


def write(data_dir: Path = HERE) -> None:
    (data_dir / "clientes.csv").write_text(CLIENTES_CSV, encoding="utf-8", newline="")
    (data_dir / "tx.csv").write_text(TX_CSV, encoding="utf-8", newline="")


if __name__ == "__main__":
    write()
    print("escrito data/clientes.csv y data/tx.csv")
