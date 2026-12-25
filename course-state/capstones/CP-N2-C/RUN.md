# Cómo ejecutar

```bash
python3 tests/test_demo.py   # prueba TU STARTER/rpa.py; al principio fallan las 15 pruebas
python3 demo.py              # ejecuta la solución de referencia sobre data/ e imprime METRICS_JSON
python3 data/generate.py     # vuelve a escribir data/ventas.csv y data/directorio.csv
```

Para ver el RpaAudit de tu propio código con los datos de `data/`:

```bash
python3 -c "import sys, pprint; sys.path[:0] = ['STARTER', 'data']; import rpa, generate; pprint.pprint(rpa.run({'run_id': generate.RUN_ID, 'data_dir': 'data', 'destinatario': 'C001', 'permitidos': list(generate.PERMITIDOS), 'ahora': generate.AHORA, 'aprobacion': dict(generate.APROBACION)}))"
```

Cambia `'C001'` por `'C002'`, quita la `aprobacion` o agrega `'fallas': {'draft_email': ['permanente']}`
y compara cada resultado con las reglas 8 y 10 de `BRIEF.md`.

Para probar la referencia en lugar de tu archivo (lo hace la integración continua):

```bash
CAPSTONE_TARGET=reference python3 tests/test_demo.py
```

Requisitos: Python 3.12. Solo la biblioteca estándar: `csv`, `hashlib`, `re` y `datetime`. Sin
claves, sin red y sin datos de personas reales.
