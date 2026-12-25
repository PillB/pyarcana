# Ficha de datos: fábrica de reportes sintética CP-N2-B

Una ficha de datos dice de dónde vienen los datos, para qué sirven y para qué no.

| Campo | Valor |
|---|---|
| Capstone | CP-N2-B, fábrica de reportes trazables |
| Cierra | S21 |
| Fuente | `data/tickets.csv`, escrito por `data/generate.py` con valores fijos |
| Datos de personas reales | **Ninguno** |
| Uso previsto | Aprender, mostrar en un portafolio, evaluar el cierre de S21 |
| Uso no previsto | Decisiones comerciales o de precios |
| Retención | Viven en tu equipo; no se envían a ningún lado |
| Calidad | Las pruebas 03 y 04 comprueban cada n y cada mediana con valores calculados a mano |
| Limitaciones | 57 tickets; Madrid tiene n = 6 y Bogota ninguno en web; no representa a ningún mercado real |
| Revisión humana | Requerida: el paquete queda en `pending_review` |
| Responsable | La persona que hace el curso |

## Campos
`tickets.csv`: `ticket_id`, `region`, `canal` (`web` o `tienda`) y `monto` (PEN, punto decimal).

## Controles
- No se registran claves.
- No se llama a servicios externos.
- Repetir la corrida da el mismo contenido y el mismo PNG; el SHA-256 del DOCX y del PDF cambia
  porque guardan la hora en que se escribieron.
