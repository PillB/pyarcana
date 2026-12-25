# I Do (Yo demuestro)

El instructor modela el proceso paso a paso en voz alta, con los archivos de `data/`.

1. Abre `data/tx.csv` y lee la fila `T003`: el id es ` c002 `. Pregunta qué pasa si se une sin
   normalizar: `T003` no encuentra a `C002`, y sus 45.25 cuentan como venta sin cliente.
2. Ejecuta `python3 demo.py` y lee `summary`: `rows_merge` es 8, como las filas de `tx.csv`,
   pero por otra razón. Cuenta en voz alta: siete ventas de clientes del maestro y una fila de
   `C005`, que no tiene ventas. `T007`, de `C009`, no entra.
3. Lee la reconciliación del memo: 615.75 + 30.00 = 645.75. Muestra que comparar solo 615.75 con
   645.75 daría una alarma falsa.
