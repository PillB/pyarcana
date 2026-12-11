"""CP-N2-A: portfolio de calidad y análisis de clientes y transacciones. SOLUCIÓN DE REFERENCIA.

Este archivo es la respuesta. Escribe la tuya en ../STARTER/cp_n2_a.py y léelo solo para comparar
cuando tus pruebas pasen.

El contrato está en BRIEF.md. Es el You Do de S17 (`portfolio_summary`) con las piezas que lo
rodean: tipos y claves normalizados antes de unir (S15, S16 y S17-T1-A), left merge con
indicator y anti-join (T1-B), pivot_table con aggfunc explícito y nombres estables (T2), y
reconciliación y corte anti-leakage (T4).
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
    """El id como texto sin espacios a los lados y en mayúsculas: " c002 " → "C002" (S16)."""
    return serie.astype(str).str.strip().str.upper()


def _leer(path: Path, columnas: tuple[str, ...]) -> pd.DataFrame:
    df = pd.read_csv(path, dtype=str, keep_default_na=False)
    if tuple(df.columns) != columnas:
        raise ValueError(f"{Path(path).name}: columnas {list(df.columns)}, se esperaban {list(columnas)}")
    return df


def _sin_vacios(df: pd.DataFrame, columnas: tuple[str, ...]) -> None:
    """Una celda vacía lanza ValueError: to_numeric y to_datetime la convertirían en NaN o NaT."""
    for col in columnas:
        vacias = df[col].str.strip() == ""
        if vacias.any():
            raise ValueError(f"{col} vacío en {int(vacias.sum())} fila(s)")


def cargar(data_dir: Path) -> tuple[pd.DataFrame, pd.DataFrame]:
    """Lee clientes.csv y tx.csv con su contrato de columnas y tipos → (clientes, tx).

    Todo se lee como texto y luego se convierte: cliente_id normalizado en las dos tablas, region
    con strip y title (" lima " → "Lima"), fecha con formato %Y-%m-%d y monto como número. Una
    columna distinta, una fecha o un monto vacíos o que no se pueden convertir lanzan ValueError
    antes de calcular nada (S15 y S16). Vacíos también: to_numeric("") y to_datetime("") no fallan,
    devuelven NaN y NaT, y la fila desaparecería de las sumas sin aviso.
    """
    data_dir = Path(data_dir)
    clientes = _leer(data_dir / "clientes.csv", CLIENTES_COLUMNS)
    tx = _leer(data_dir / "tx.csv", TX_COLUMNS)
    clientes["cliente_id"] = normalizar_ids(clientes["cliente_id"])
    clientes["region"] = clientes["region"].str.strip().str.title()
    tx["cliente_id"] = normalizar_ids(tx["cliente_id"])
    _sin_vacios(tx, ("fecha", "monto"))
    tx["fecha"] = pd.to_datetime(tx["fecha"], format="%Y-%m-%d")
    tx["monto"] = pd.to_numeric(tx["monto"]).astype(float)
    return clientes, tx


def portfolio_summary(clientes: pd.DataFrame, tx: pd.DataFrame, cutoff: str) -> dict:
    """El dict del You Do de S17, con las filas de cada tabla y si la clave del maestro es única.

    - rows_merge: filas del left merge clientes → tx (un cliente sin tx cuenta una fila).
    - n_huerfanos_left_only: clientes del maestro sin ninguna tx (anti-join, T1-B).
    - total_monto: suma de montos del merge, con fechas antes y después del corte.
    - total_pre_cutoff: solo las filas con fecha <= cutoff (el corte está incluido).
    - leakage_delta = total_monto - total_pre_cutoff.
    - monto_tx_sin_cliente: montos de tx cuyo cliente_id no está en el maestro.
    - reconciled: abs(total_monto + monto_tx_sin_cliente - total_tx) < 1e-9.
    No modifica clientes ni tx.
    """
    corte = pd.Timestamp(cutoff)
    m = clientes.merge(tx, on="cliente_id", how="left", indicator=True)
    total_monto = float(m["monto"].sum())
    total_pre = float(m.loc[m["fecha"] <= corte, "monto"].sum())
    sin_cliente = ~tx["cliente_id"].isin(clientes["cliente_id"])
    monto_sin = float(tx.loc[sin_cliente, "monto"].sum())
    total_tx = float(tx["monto"].sum())
    return {
        "rows_clientes": len(clientes),
        "rows_tx": len(tx),
        "rows_merge": len(m),
        "clave_maestro_unica": bool(clientes["cliente_id"].is_unique),
        "n_huerfanos_left_only": int((m["_merge"] == "left_only").sum()),
        "total_monto": total_monto,
        "total_pre_cutoff": total_pre,
        "leakage_delta": total_monto - total_pre,
        "monto_tx_sin_cliente": monto_sin,
        "total_tx": total_tx,
        "reconciled": bool(abs(total_monto + monto_sin - total_tx) < EPS),
    }


def monto_por_mes(clientes: pd.DataFrame, tx: pd.DataFrame, meses: list[str]) -> pd.DataFrame:
    """Tabla ancha: una fila por región y una columna monto_AAAA-MM por mes de `meses`, en ese orden.

    - Une tx con el maestro (inner, validate="many_to_one"): un id repetido en el maestro lanza
      MergeError, porque duplicaría montos (T1-B). Las tx sin cliente no tienen región y no entran.
    - pivot_table con aggfunc="sum" explícito y fill_value=0.0 (T2-A).
    - Un mes de `meses` sin ventas sale con 0.0; un mes de los datos que no está en `meses` lanza
      ValueError, para no perder su monto en silencio (schema estable, T2-B).
    """
    con_region = tx.merge(clientes, on="cliente_id", how="inner", validate="many_to_one")
    con_region = con_region.assign(mes=con_region["fecha"].dt.to_period("M").astype(str))
    fuera = sorted(set(con_region["mes"]) - set(meses))
    if fuera:
        raise ValueError(f"meses con ventas que no están en el reporte: {fuera}")
    wide = con_region.pivot_table(index="region", columns="mes", values="monto",
                                  aggfunc="sum", fill_value=0.0)
    wide = wide.reindex(columns=list(meses), fill_value=0.0)
    wide = wide.rename(columns={mes: f"monto_{mes}" for mes in meses}).reset_index()
    wide.columns.name = None
    esperadas = ["region"] + [f"monto_{mes}" for mes in meses]
    if list(wide.columns) != esperadas:
        raise ValueError(f"columnas {list(wide.columns)}, se esperaban {esperadas}")
    return wide.sort_values("region", ignore_index=True)


def memo(summary: dict, cutoff: str) -> str:
    """El memo de límites y no-claims en Markdown, con las cifras de summary (dos decimales)."""
    s = summary
    estado = "reconcilia" if s["reconciled"] else "NO reconcilia"
    lineas = [
        "# Memo de calidad y análisis (CP-N2-A)",
        "",
        "## Qué medimos",
        f"- Maestro: {s['rows_clientes']} clientes. Detalle: {s['rows_tx']} transacciones. "
        f"El left merge tiene {s['rows_merge']} filas.",
        f"- Clientes sin transacciones (left_only): {s['n_huerfanos_left_only']}.",
        "",
        "## Reconciliación",
        f"- Merge {s['total_monto']:.2f} + transacciones sin cliente {s['monto_tx_sin_cliente']:.2f} "
        f"frente al detalle {s['total_tx']:.2f}: {estado}.",
    ]
    if not s["clave_maestro_unica"]:
        lineas.append("- El maestro repite un cliente_id, y el merge cuenta dos veces sus montos.")
    lineas += [
        "",
        "## Corte anti-leakage",
        f"- Corte: {cutoff}, incluido. Hasta el corte: {s['total_pre_cutoff']:.2f}.",
        f"- Después del corte: {s['leakage_delta']:.2f} (leakage_delta). No entra en métricas del pasado.",
        "",
        "## Límites",
        "- Datos sintéticos de laboratorio; las regiones son etiquetas, no un mercado real.",
        f"- {s['monto_tx_sin_cliente']:.2f} de transacciones sin cliente no tienen región "
        "y quedan fuera del reporte por región.",
        "",
        "## Lo que no afirmamos",
        "- Estas cifras son sumas y conteos. No dicen por qué una región vende más "
        "ni qué pasaría si algo cambia.",
        "",
    ]
    return "\n".join(lineas)


def run(data_dir: Path, out_dir: Path, cutoff: str, meses: list[str]) -> int:
    """Carga, resume y publica summary.json, por_mes.csv y memo.md en out_dir. Devuelve 0 o 1.

    Calcula todo antes de escribir. Si no reconcilia, imprime ERROR y devuelve 1 sin publicar
    nada. Un archivo con columnas o tipos distintos lanza ValueError, también sin publicar.
    """
    clientes, tx = cargar(data_dir)
    summary = portfolio_summary(clientes, tx, cutoff)
    if not summary["reconciled"]:
        print(f"ERROR: no reconcilia: merge {summary['total_monto']:.2f} + sin cliente "
              f"{summary['monto_tx_sin_cliente']:.2f} != detalle {summary['total_tx']:.2f}")
        return 1
    wide = monto_por_mes(clientes, tx, meses)
    texto_memo = memo(summary, cutoff)
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    (out_dir / "por_mes.csv").write_text(
        wide.to_csv(index=False, float_format="%.2f", lineterminator="\n"), encoding="utf-8")
    (out_dir / "memo.md").write_text(texto_memo, encoding="utf-8")
    return 0
