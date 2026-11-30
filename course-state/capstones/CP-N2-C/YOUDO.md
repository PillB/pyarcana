# You Do (Haces tú)

Trabajo independiente.

1. Completa `STARTER/rpa.py` hasta que pasen las 15 pruebas de `tests/test_demo.py`.
2. Escribe a mano, antes de ejecutar, el `audit_trail` de una corrida con
   `'fallas': {'draft_email': ['transitoria', 'transitoria', 'transitoria']}`. Compáralo con el
   resultado y conviértelo en una prueba.
3. Agrega a una copia de `directorio.csv` un contacto activo en `ventas.example.pe` y decide si
   debe quedar `verified`. Escribe en tu README por qué, citando la regla 2.

## Criterios de éxito
- El código corre en un entorno limpio con Python 3.12 y solo la biblioteca estándar.
- Pasan las pruebas del paquete y las tuyas.
- No hay datos de personas reales ni claves.
- Ningún correo aparece en los logs ni en el audit, y ningún borrador tiene `sent` en `True`.
