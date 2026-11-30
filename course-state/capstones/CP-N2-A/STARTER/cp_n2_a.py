"""CP-N2-A: portfolio de calidad y análisis. TU ARCHIVO.

Escribe cada función según su regla en BRIEF.md. Las pruebas (python3 tests/test_demo.py) prueban
este archivo y, al principio, fallan todas: cada fallo dice qué función escribir.

Si hiciste el You Do de S17, tu portfolio_summary ya está casi lista: aquí devuelve además
rows_clientes, rows_tx, clave_maestro_unica y total_tx (regla 3).
"""
from __future__ import annotations

import json
from pathlib import Path

import pandas as pd

CAPSTONE_ID = "CP-N2-A"
CLIENTES_COLUMNS = ("cliente_id", "region")
TX_COLUMNS = ("tx_id", "cliente_id", "fecha", "monto")
#: Tolerancia de la reconciliación, la misma del gate de S17-T4-A.
EPS = 1e-9
#: Palabras que afirman una causa. El memo describe sumas y conteos, así que no usa ninguna.
PALABRAS_CAUSALES = ("causa", "provoc", "debido a", "gracias a", "impuls", "generó", "explica por")


def normalizar_ids(serie: pd.Series) -> pd.Series:
    """El id como texto sin espacios a los lados y en mayúsculas: " c002 " → "C002" (S16).

    Ejemplo: normalizar_ids(pd.Series([" c002 ", "C001"])).tolist() == ["C002", "C001"]
    """
    raise NotImplementedError("Escribe normalizar_ids(): ver BRIEF.md, regla 1")


def cargar(data_dir: Path) -> tuple[pd.DataFrame, pd.DataFrame]:
    """Lee data_dir/clientes.csv y data_dir/tx.csv → (clientes, tx).

    - Lee todo como texto (dtype=str, keep_default_na=False) y comprueba que las columnas sean
      exactamente CLIENTES_COLUMNS y TX_COLUMNS; si no, ValueError.
    - cliente_id normalizado en las dos tablas; region con .str.strip().str.title() (" lima " → "Lima").
    - fecha con pd.to_datetime(..., format="%Y-%m-%d"); monto con pd.to_numeric, como float.
    Una fecha o un monto vacíos, o que no se pueden convertir, lanzan ValueError (regla 2).
    Ojo: pd.to_numeric("") da NaN y pd.to_datetime("") da NaT sin error; mira los vacíos antes.
    """
    raise NotImplementedError("Escribe cargar(): ver BRIEF.md, regla 2")


def portfolio_summary(clientes: pd.DataFrame, tx: pd.DataFrame, cutoff: str) -> dict:
    """El dict del You Do de S17 más cuatro claves (regla 3). No modifica clientes ni tx.

    Claves: rows_clientes, rows_tx, rows_merge, clave_maestro_unica, n_huerfanos_left_only,
    total_monto, total_pre_cutoff, leakage_delta, monto_tx_sin_cliente, total_tx, reconciled.
    Con el fixture del You Do de S17 (corte "2024-01-31"): rows_merge 4, n_huerfanos_left_only 1,
    total_monto 65.0, total_pre_cutoff 15.0, leakage_delta 50.0, monto_tx_sin_cliente 7.0,
    total_tx 72.0, reconciled True.
    """
    raise NotImplementedError("Escribe portfolio_summary(): ver BRIEF.md, regla 3")


def monto_por_mes(clientes: pd.DataFrame, tx: pd.DataFrame, meses: list[str]) -> pd.DataFrame:
    """Una fila por región (orden alfabético) y una columna monto_AAAA-MM por mes de `meses`.

    Columnas, en este orden: ["region"] + [f"monto_{mes}" for mes in meses]. aggfunc="sum"
    explícito; un mes sin ventas vale 0.0; un mes de los datos que no está en `meses` lanza
    ValueError; un cliente_id repetido en el maestro lanza MergeError (regla 4).
    """
    raise NotImplementedError("Escribe monto_por_mes(): ver BRIEF.md, regla 4")


def memo(summary: dict, cutoff: str) -> str:
    """El memo en Markdown con las cinco secciones de la regla 5 y las cifras con dos decimales."""
    raise NotImplementedError("Escribe memo(): ver BRIEF.md, regla 5")


def run(data_dir: Path, out_dir: Path, cutoff: str, meses: list[str]) -> int:
    """Escribe out_dir/summary.json, por_mes.csv y memo.md y devuelve 0; si no reconcilia, 1 sin
    escribir nada (regla 6). Usa json.dumps(..., indent=2, sort_keys=True) para summary.json."""
    raise NotImplementedError("Escribe run(): ver BRIEF.md, regla 6")
