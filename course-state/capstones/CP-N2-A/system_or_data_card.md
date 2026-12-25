# Ficha de datos: portafolio sintético CP-N2-A

Una ficha de datos dice de dónde vienen los datos, para qué sirven y para qué no.

| Campo | Valor |
|---|---|
| Capstone | CP-N2-A, portafolio de calidad y análisis de clientes y transacciones |
| Cierra | S17 |
| Fuente | `data/clientes.csv` y `data/tx.csv`, escritos por `data/generate.py` con valores fijos |
| Datos de personas reales | **Ninguno** |
| Uso previsto | Aprender, mostrar en un portafolio, evaluar el cierre de S17 |
| Uso no previsto | Decisiones comerciales, de crédito o de personal |
| Retención | Viven en tu equipo; no se envían a ningún lado |
| Calidad | Las pruebas 04 a 06 comprueban cada total con valores calculados a mano |
| Limitaciones | 5 clientes y 8 transacciones; no representa a ningún mercado real |
| Responsable | La persona que hace el curso |

## Campos
`clientes.csv`: `cliente_id`, `region`. `tx.csv`: `tx_id`, `cliente_id`, `fecha` (AAAA-MM-DD) y
`monto` (punto decimal).

## Controles
- No se registran claves.
- No se llama a servicios externos.
- Repetir la corrida da los mismos tres archivos, byte por byte.
