#!/usr/bin/env python3
"""CP-N2-A: pruebas de tu cp_n2_a.py. Ejecuta:  python3 tests/test_demo.py

Cada valor esperado se calculó a mano desde BRIEF.md y data/generate.py, nunca copiando la salida
del código. Al principio fallan todas: cada fallo dice qué función escribir y qué regla mirar.
"""
import json
import sys
import traceback
from pathlib import Path

import pandas as pd

from _select import DATA, LOCATION, carpeta_temporal, error_de, generate, impl

CUTOFF = generate.CUTOFF
MESES = list(generate.MESES)


def igual(obtenido, esperado, que):
    """Falla con lo que se comprobaba, lo que salió y lo que se esperaba."""
    if obtenido != esperado:
        raise AssertionError(f"{que}\n           obtenido: {obtenido!r}\n           esperado: {esperado!r}")


def cerca(obtenido, esperado, que):
    """Como igual, para montos float: la diferencia debe ser menor que 1e-9 (S17-T4-A)."""
    if not isinstance(obtenido, float) or abs(obtenido - esperado) >= 1e-9:
        raise AssertionError(f"{que}\n           obtenido: {obtenido!r}\n           esperado: {esperado!r} (float)")


def datos_con(clientes_extra="", tx_extra=""):
    """Una copia de data/ en una carpeta temporal, con líneas añadidas al final de cada CSV."""
    d = carpeta_temporal()
    generate.write(d)
    with open(d / "clientes.csv", "a", encoding="utf-8") as f:
        f.write(clientes_extra)
    with open(d / "tx.csv", "a", encoding="utf-8") as f:
        f.write(tx_extra)
    return d


def fixture_s17():
    """El fixture del You Do de S17, tal como lo trae la lección."""
    clientes = pd.DataFrame({"cliente_id": ["C001", "C002", "C003"], "region": ["Lima", "Cusco", "Puno"]})
    tx = pd.DataFrame({
        "cliente_id": ["C001", "C001", "C002", "C009"],
        "fecha": pd.to_datetime(["2024-01-10", "2024-03-01", "2024-01-20", "2024-01-25"]),
        "monto": [10.0, 50.0, 5.0, 7.0],
    })
    return clientes, tx


def revisar_summary(s, esperado, que):
    for clave, valor in esperado.items():
        assert clave in s, f"{que}: falta la clave {clave!r}; claves: {sorted(s)}"
        if isinstance(valor, float):
            cerca(s[clave], valor, f"{que}: {clave}")
        else:
            igual(s[clave], valor, f"{que}: {clave}")
            igual(type(s[clave]), type(valor), f"{que}: tipo de {clave} (int y bool de Python, no de NumPy)")


def test_01_normalizar_ids():
    """regla 1: sin espacios a los lados y en mayúsculas, para que " c002 " encuentre a C002"""
    igual(impl.normalizar_ids(pd.Series([" c002 ", "C001", "c003"])).tolist(), ["C002", "C001", "C003"],
          "normalizar_ids de [' c002 ', 'C001', 'c003']")


def test_02_cargar_con_contrato():
    """regla 2: columnas exactas, ids normalizados, fecha datetime y monto float; lo que no convierte es ValueError"""
    clientes, tx = impl.cargar(DATA)
    igual(list(clientes.columns), ["cliente_id", "region"], "columnas de clientes")
    igual(list(tx.columns), ["tx_id", "cliente_id", "fecha", "monto"], "columnas de tx")
    igual((len(clientes), len(tx)), (5, 8), "filas de (clientes, tx)")
    igual(tx["cliente_id"].tolist(), ["C001", "C001", "C002", "C003", "C003", "C004", "C009", "C002"],
          "cliente_id de tx tras normalizar (T003 traía ' c002 ')")
    assert pd.api.types.is_datetime64_any_dtype(tx["fecha"]), f"fecha es {tx['fecha'].dtype}, no datetime64"
    igual(str(tx["monto"].dtype), "float64", "dtype de monto")
    igual(tx["fecha"].iloc[3], pd.Timestamp("2024-01-31"), "fecha de T004")
    for nombre, linea, cual in [("tx.csv", "T009,C001,31/01/2024,5.00\n", "una fecha dd/mm/aaaa"),
                                ("tx.csv", "T009,C001,2024-01-05,5,00\n", "un monto con coma decimal"),
                                ("tx.csv", 'T009,C001,2024-01-05,"5,00"\n', "un monto \"5,00\" entre comillas"),
                                ("tx.csv", "T009,C001,2024-01-05,abc\n", "un monto que no es número"),
                                # to_numeric("") da NaN y to_datetime("") da NaT, sin error: hay que mirarlo antes
                                ("tx.csv", "T009,C001,2024-01-05,\n", "un monto vacío"),
                                ("tx.csv", "T009,C001,,5.00\n", "una fecha vacía")]:
        d = datos_con(tx_extra=linea)
        # "5,00" crea una quinta columna, y pandas lanza ParserError, que es un tipo de ValueError
        assert error_de(impl.cargar, d) in ("ValueError", "ParserError"), \
            f"cargar con {cual} en {nombre} no lanzó ValueError: {error_de(impl.cargar, d)!r}"
    clientes_extra, _ = impl.cargar(datos_con(clientes_extra="C006, lima \n"))
    igual(clientes_extra["region"].tolist()[-1], "Lima", "region de la fila 'C006, lima '")
    d = carpeta_temporal()
    generate.write(d)
    (d / "clientes.csv").write_text("id,region\nC001,Lima\n", encoding="utf-8")
    igual(error_de(impl.cargar, d), "ValueError", "cargar con la columna id en lugar de cliente_id")


def test_03_summary_del_fixture_de_s17():
    """regla 3: el fixture del You Do de S17 da los valores que la lección escribe"""
    clientes, tx = fixture_s17()
    s = impl.portfolio_summary(clientes, tx, "2024-01-31")
    revisar_summary(s, {"rows_merge": 4, "n_huerfanos_left_only": 1, "total_monto": 65.0,
                        "total_pre_cutoff": 15.0, "leakage_delta": 50.0, "monto_tx_sin_cliente": 7.0,
                        "total_tx": 72.0, "reconciled": True, "rows_clientes": 3, "rows_tx": 4,
                        "clave_maestro_unica": True}, "fixture de S17")


def test_04_summary_de_data():
    """regla 3: con data/, C005 es huérfano, C009 queda fuera del merge y el 31 de enero cuenta como pasado"""
    clientes, tx = impl.cargar(DATA)
    s = impl.portfolio_summary(clientes, tx, CUTOFF)
    # merge: C001 120.50 + 80.00, C002 45.25 + 10.10, C003 200.00 + 60.00, C004 99.90 = 615.75
    # hasta el corte: 120.50 + 45.25 + 200.00 = 365.75; sin cliente: C009 30.00; detalle: 645.75
    revisar_summary(s, {"rows_clientes": 5, "rows_tx": 8, "rows_merge": 8, "clave_maestro_unica": True,
                        "n_huerfanos_left_only": 1, "total_monto": 615.75, "total_pre_cutoff": 365.75,
                        "leakage_delta": 250.0, "monto_tx_sin_cliente": 30.0, "total_tx": 645.75,
                        "reconciled": True}, "summary de data/")


def test_05_el_corte_incluye_su_dia():
    """regla 3: fecha <= cutoff; con el corte un día antes, T004 (200.00 del 31 de enero) pasa a leakage"""
    clientes, tx = impl.cargar(DATA)
    s = impl.portfolio_summary(clientes, tx, "2024-01-30")
    cerca(s["total_pre_cutoff"], 165.75, "total_pre_cutoff con corte 2024-01-30")
    cerca(s["leakage_delta"], 450.0, "leakage_delta con corte 2024-01-30")
    cerca(s["total_monto"], 615.75, "total_monto (no depende del corte)")


def test_06_maestro_duplicado_no_reconcilia():
    """regla 3: un cliente_id repetido en el maestro duplica sus montos y reconciled sale False"""
    clientes, tx = impl.cargar(datos_con(clientes_extra="C001,Lima\n"))
    s = impl.portfolio_summary(clientes, tx, CUTOFF)
    # C001 aparece dos veces: sus dos tx (200.50) se cuentan dos veces → 615.75 + 200.50
    revisar_summary(s, {"rows_clientes": 6, "rows_merge": 10, "clave_maestro_unica": False,
                        "total_monto": 816.25, "monto_tx_sin_cliente": 30.0, "total_tx": 645.75,
                        "reconciled": False}, "summary con C001 dos veces en el maestro")


def test_07_no_modifica_las_entradas():
    """reglas 3 y 4: portfolio_summary y monto_por_mes no agregan ni cambian columnas de clientes o tx"""
    clientes, tx = impl.cargar(DATA)
    antes_c, antes_t = clientes.copy(), tx.copy()
    impl.portfolio_summary(clientes, tx, CUTOFF)
    impl.monto_por_mes(clientes, tx, MESES)
    igual(list(tx.columns), list(antes_t.columns), "columnas de tx después de las dos funciones")
    igual(list(clientes.columns), list(antes_c.columns), "columnas de clientes después de las dos funciones")
    assert tx.equals(antes_t) and clientes.equals(antes_c), "los valores de clientes o tx cambiaron"


def test_08_monto_por_mes():
    """regla 4: una fila por región en orden alfabético, aggfunc sum y nombres monto_AAAA-MM en orden"""
    clientes, tx = impl.cargar(DATA)
    wide = impl.monto_por_mes(clientes, tx, MESES)
    igual(list(wide.columns), ["region", "monto_2024-01", "monto_2024-02", "monto_2024-03"], "columnas")
    igual(wide["region"].tolist(), ["Arequipa", "Cusco", "Lima"], "regiones")
    # Lima feb: C001 80.00 + C004 99.90; C009 no tiene región y no entra
    esperado = {"Arequipa": [200.0, 60.0, 0.0], "Cusco": [45.25, 0.0, 10.10], "Lima": [120.50, 179.90, 0.0]}
    for fila in wide.itertuples(index=False):
        for valor, objetivo, mes in zip(fila[1:], esperado[fila[0]], MESES):
            cerca(float(valor), objetivo, f"{fila[0]} {mes}")


def test_09_schema_estable_y_cardinalidad():
    """regla 4: un mes sin ventas vale 0.0; un mes sin columna es ValueError; un maestro duplicado es MergeError"""
    clientes, tx = impl.cargar(DATA)
    wide = impl.monto_por_mes(clientes, tx, MESES + ["2024-04"])
    igual(list(wide.columns)[-1], "monto_2024-04", "última columna con el mes 2024-04 pedido")
    igual([float(v) for v in wide["monto_2024-04"]], [0.0, 0.0, 0.0], "monto_2024-04 (sin ventas)")
    igual(error_de(impl.monto_por_mes, clientes, tx, MESES[:2]), "ValueError",
          "monto_por_mes sin 2024-03, que tiene 10.10 de Cusco")
    clientes_dup, tx_dup = impl.cargar(datos_con(clientes_extra="C001,Lima\n"))
    igual(error_de(impl.monto_por_mes, clientes_dup, tx_dup, MESES), "MergeError",
          "monto_por_mes con C001 dos veces en el maestro")


def test_10_memo():
    """regla 5: cinco secciones, las cifras con dos decimales y ninguna afirmación de causa"""
    clientes, tx = impl.cargar(DATA)
    texto = impl.memo(impl.portfolio_summary(clientes, tx, CUTOFF), CUTOFF)
    for seccion in ("## Qué medimos", "## Reconciliación", "## Corte anti-leakage", "## Límites",
                    "## Lo que no afirmamos"):
        assert seccion in texto, f"el memo no tiene la sección {seccion!r}"
    for cifra in ("615.75", "30.00", "645.75", "365.75", "250.00", "2024-01-31"):
        assert cifra in texto, f"el memo no muestra {cifra}"
    assert "reconcilia" in texto and "NO reconcilia" not in texto, "el memo no dice que reconcilia"
    for palabra in impl.PALABRAS_CAUSALES:
        assert palabra not in texto.lower(), f"el memo afirma una causa: contiene {palabra!r}"
    clientes_dup, tx_dup = impl.cargar(datos_con(clientes_extra="C001,Lima\n"))
    texto_dup = impl.memo(impl.portfolio_summary(clientes_dup, tx_dup, CUTOFF), CUTOFF)
    assert "NO reconcilia" in texto_dup, "con el maestro duplicado, el memo no dice NO reconcilia"
    assert "816.25" in texto_dup, "con el maestro duplicado, el memo no muestra el total inflado 816.25"


POR_MES_CSV = ("region,monto_2024-01,monto_2024-02,monto_2024-03\n"
               "Arequipa,200.00,60.00,0.00\n"
               "Cusco,45.25,0.00,10.10\n"
               "Lima,120.50,179.90,0.00\n")


def test_11_run_publica_o_no_publica_nada():
    """regla 6: con data/ publica 3 archivos iguales en cada corrida; si no reconcilia o un archivo no cumple, nada"""
    a, b = carpeta_temporal(), carpeta_temporal()
    igual(impl.run(DATA, a, CUTOFF, MESES), 0, "código de run con data/")
    igual(sorted(p.name for p in a.iterdir()), ["memo.md", "por_mes.csv", "summary.json"], "archivos en out/")
    igual((a / "por_mes.csv").read_text(encoding="utf-8"), POR_MES_CSV, "por_mes.csv")
    s = json.loads((a / "summary.json").read_text(encoding="utf-8"))
    claves = list(json.loads((a / "summary.json").read_text(encoding="utf-8"), object_pairs_hook=dict))
    igual(claves, sorted(claves), "orden de las claves en summary.json (sort_keys=True)")
    igual((s["rows_merge"], s["n_huerfanos_left_only"], s["reconciled"]), (8, 1, True),
          "rows_merge, n_huerfanos_left_only y reconciled en summary.json")
    impl.run(DATA, b, CUTOFF, MESES)
    for nombre in ("memo.md", "por_mes.csv", "summary.json"):
        igual((b / nombre).read_bytes(), (a / nombre).read_bytes(), f"{nombre} de la segunda corrida")
    out = carpeta_temporal()
    igual(impl.run(datos_con(clientes_extra="C001,Lima\n"), out, CUTOFF, MESES), 1,
          "código de run con C001 dos veces en el maestro")
    igual(sorted(p.name for p in out.iterdir()), [], "lo publicado cuando no reconcilia")
    roto = carpeta_temporal()
    generate.write(roto)
    (roto / "tx.csv").write_text("id,cliente,fecha,monto\n", encoding="utf-8")
    out = carpeta_temporal()
    igual(error_de(impl.run, roto, out, CUTOFF, MESES), "ValueError", "run con tx.csv de otras columnas")
    igual(sorted(p.name for p in out.iterdir()), [], "lo publicado con tx.csv de otras columnas")


def test_12_los_datos_son_los_del_generador():
    """data/: los dos archivos son exactamente los que escribe data/generate.py"""
    d = carpeta_temporal()
    generate.write(d)
    for nombre in ("clientes.csv", "tx.csv"):
        assert (d / nombre).read_bytes() == (DATA / nombre).read_bytes(), \
            f"data/{nombre} no es lo que escribe data/generate.py: vuelve a ejecutarlo"
    for de_copia, de_data, que in zip(impl.cargar(d), impl.cargar(DATA), ("clientes", "tx")):
        assert de_copia.equals(de_data), f"cargar da otro {que} con la copia recién generada"


def main():
    print(f"Probando {LOCATION}\n")
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_")]  # test_01, test_02, ...
    passed = failed = 0
    for t in tests:
        try:
            t()
            print(f"  PASA   {t.__name__}")
            passed += 1
        except NotImplementedError as e:
            print(f"  FALTA  {t.__name__}: {e}")
            failed += 1
        except Exception as e:
            marcos = traceback.extract_tb(e.__traceback__)
            linea = next((f for f in reversed(marcos) if f.name.startswith("test_")), marcos[-1])
            print(f"  FALLA  {t.__name__}: {t.__doc__}\n         {type(e).__name__}: {e}"
                  f"\n         en {Path(linea.filename).name}:{linea.lineno}: {linea.line}")
            failed += 1
    print(f"\n{passed} pasan, {failed} fallan, {len(tests)} en total")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
