# I Do (Yo demuestro)

El instructor modela el proceso paso a paso en voz alta, con los archivos de `data/`.

1. Ejecuta `python3 demo.py` y lee `states`: los siete pasos en `success`. Lee el `audit_trail` y
   señala quién aprobó: `revisora-01`, no el script. Pregunta qué pasaría a las 11:00.
2. Quita la `aprobacion` del job y vuelve a correr. `approve` queda `pending`, `draft_email` queda
   `blocked` y no hay borrador. Muestra que el informe sí se escribió: falta solo la decisión.
3. Corre dos veces con el mismo `store`. La segunda vez el audit dice `retry_hit` y el store sigue
   con un solo borrador. Luego agrega `'fallas': {'draft_email': ['permanente']}` y lee el
   `rollback`: el borrador sale y el informe queda `superseded`.
