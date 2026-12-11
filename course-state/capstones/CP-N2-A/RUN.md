# Cómo ejecutar

```bash
python3 tests/test_demo.py   # prueba TU STARTER/cp_n2_a.py; al principio fallan las 12 pruebas
python3 demo.py              # ejecuta la solución de referencia sobre data/ e imprime METRICS_JSON
python3 data/generate.py     # vuelve a escribir data/clientes.csv y data/tx.csv
```

Para ver las salidas de tu propio código, ejecútalo sobre una carpeta tuya:

```bash
python3 -c "import sys; sys.path[:0] = ['STARTER', 'data']; import cp_n2_a, generate; print(cp_n2_a.run('data', 'out', generate.CUTOFF, list(generate.MESES)))"
```

Luego abre `out/summary.json`, `out/por_mes.csv` y `out/memo.md`. La carpeta `out/` es tuya; no
la subas al repositorio.

Para probar la referencia en lugar de tu archivo (lo hace la integración continua):

```bash
CAPSTONE_TARGET=reference python3 tests/test_demo.py
```

Requisitos: Python 3.12 y pandas 3.0.5, la versión que fija `requirements-content.txt` en la raíz
del repositorio. Instálala con `python3 -m pip install pandas==3.0.5`. Sin claves, sin red y sin
datos de personas reales.
