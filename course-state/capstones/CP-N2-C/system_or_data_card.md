# Ficha del sistema: flujo RPA sintético CP-N2-C

Una ficha del sistema dice qué hace el programa, con qué datos y para qué no sirve.

| Campo | Valor |
|---|---|
| Capstone | CP-N2-C, flujo RPA con aprobación humana |
| Cierra | S26 |
| Fuente | `data/ventas.csv` y `data/directorio.csv`, escritos por `data/generate.py` con valores fijos |
| Datos de personas reales | **Ninguno** |
| Uso previsto | Aprender, mostrar en un portafolio, evaluar el cierre de S26 |
| Uso no previsto | Enviar correos o aprobar informes reales |
| Retención | Viven en tu equipo; el store es un dict en memoria |
| Calidad | La prueba 05 compara cada total con sumas hechas a mano; la 04, cada rechazo con su fila |
| Limitaciones | 9 filas y 3 contactos; `ai_assist` es una regla local, no un modelo |
| Revisión humana | Requerida: sin aprobación vigente con actor no hay borrador |
| Responsable | La persona que hace el curso |

## Campos
`ventas.csv`: `mes` (`AAAA-MM`), `region` y `monto` (PEN, punto decimal).
`directorio.csv`: `contacto_id`, `email` y `activo` (`si` o `no`).

## Controles
- No se registran claves ni correos en los logs.
- No se llama a servicios externos.
- La misma entrada da el mismo RpaAudit: la hora llega en `job["ahora"]`.
