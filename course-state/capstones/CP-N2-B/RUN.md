# Cómo ejecutar

```bash
python3 tests/test_demo.py   # prueba TU STARTER/cp_n2_b.py; al principio fallan las 13 pruebas
python3 demo.py              # ejecuta la solución de referencia sobre data/ e imprime METRICS_JSON
python3 data/generate.py     # vuelve a escribir data/tickets.csv
```

Para ver los archivos de tu propio código, ejecútalo sobre una carpeta tuya:

```bash
python3 -c "import sys; sys.path[:0] = ['STARTER', 'data']; import cp_n2_b, generate; print(cp_n2_b.run('data', 'out', generate.RUN_ID, list(generate.REGIONES), generate.KPI_REGION, {}))"
```

Luego abre `out/informe.docx` en Word o LibreOffice, `out/informe.pdf` y `out/informe-p1.png`, y
lee `out/manifest.json`. Mirar los tres archivos es lo que pide la checklist visual. La carpeta
`out/` es tuya; no la subas al repositorio.

Para probar la referencia en lugar de tu archivo (lo hace la integración continua):

```bash
CAPSTONE_TARGET=reference python3 tests/test_demo.py
```

Requisitos: Python 3.12 y las versiones que fija `requirements-content.txt` en la raíz del
repositorio: pandas 3.0.5, jinja2 3.1.6, python-docx 1.2.0, reportlab 5.1.0, pypdf 6.16.2 y
pymupdf 1.28.2. Instálalas con:

```bash
python3 -m pip install pandas==3.0.5 jinja2==3.1.6 python-docx==1.2.0 reportlab==5.1.0 pypdf==6.16.2 pymupdf==1.28.2
```

Sin claves, sin red y sin datos de personas reales.
