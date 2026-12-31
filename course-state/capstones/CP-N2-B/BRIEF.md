# Fábrica de Reportes Trazables

**Versión:** 3.0.0 · **Nivel:** 2 · **Cierra:** S21

Un *capstone* es el proyecto que integra lo aprendido en varias secciones. Este cierra S21 y
parte de su You Do, el *Reporting Factory*: las mismas funciones `build_docx`, `build_pdf`,
`extract_and_render` y `manifest`, con pruebas que dicen si las cumples. Una *fábrica de reportes*
es un programa que, a partir de los mismos datos, escribe cada vez el mismo informe en varios
formatos.

## Usuario y problema
- **Usuario:** una persona de analytics en Lima que debe entregar a un comité el informe del
  ticket mediano por región, en Word (DOCX) y en PDF.
- **Problema:** si cada formato se arma a mano, el DOCX dice 28 y el PDF 28.0, o una región sin
  datos aparece con 0. Hay que calcular las cifras una sola vez, escribirlas igual en los dos
  archivos, comprobar que coinciden leyendo los archivos ya guardados y dejar un registro de qué
  se entregó. Ese registro queda en `pending_review`: lo aprueba una persona, no el script.

## Qué archivo escribes
- **`STARTER/cp_n2_b.py`** es tu archivo. Ya tiene las funciones declaradas, con su regla y un
  ejemplo en cada docstring, y las constantes.
- **`reference/cp_n2_b.py`** es la solución de referencia. Ábrelo solo para comparar cuando tus
  pruebas pasen. `demo.py` ejecuta esa referencia.
- **`tests/test_demo.py`** prueba tu archivo. Al principio fallan las 13 pruebas, y cada fallo
  dice qué función escribir y qué regla de esta página mirar.

Si ya hiciste el You Do de S21, tienes casi todo. Aquí cada función recibe además `out_dir`, la
carpeta donde escribe, para que dos corridas no se pisen los archivos.

## Prerrequisitos
CP-N2-A. S18 (EDA, estadística descriptiva e incertidumbre), S19 (Visualización y comunicación
accesible) y S20 (Automatización robusta de Excel). S21 (Documentos, plantillas y reportes
trazables) es la sección que este capstone cierra.

## Secciones que contribuyen
S18, S19, S20, S21. Las cifras son las medianas y los n de S18. El dashboard de S19 y el Excel
de S20 no se generan aquí: entran por la checklist visual que marca una persona (regla 8).

## Datos
`data/generate.py` escribe `data/tickets.csv`, con columnas `ticket_id,region,canal,monto`. Son
57 tickets fijos, sin azar y sin datos de personas. Madrid y Bogota son etiquetas de laboratorio,
como en S18 y S19.

| Grupo | Tickets | Qué pone a prueba |
|---|---:|---|
| Lima, web | 40 | la mediana: el 20.º y el 21.º valor ordenado valen 28.00 |
| Lima, web, monto 0.00 | 1 | un ticket anulado; el filtro `monto > 0` lo deja fuera |
| Lima, tienda | 5 | el filtro `canal == "web"` los deja fuera |
| Madrid, web | 6 | mediana (26.00 + 26.50) / 2 = 26.25, que se escribe `26.3 PEN` |
| Madrid, tienda | 2 | fuera por el canal |
| Bogota, tienda | 3 | Bogota queda con n = 0 en web: su mediana falta y se escribe `—` |

`generate.py` también fija la corrida: `RUN_ID = "cpn2b-01"`, `REGIONES = ("Bogota", "Lima",
"Madrid")` y `KPI_REGION = "Lima"`.

## Reglas
Cada regla dice en qué subtema la viste.

1. **`fmt_pen(x)`** (S21-T4-A). Devuelve el monto con un decimal y la unidad: `28.0 PEN`. Redondea
   *half-up*, es decir, un 5 final sube: `26.25` → `26.3 PEN`. `None` se escribe `—` (raya), y
   `0.0` se escribe `0.0 PEN`, porque cero es un valor medido.
2. **`cargar(data_dir)`** (S15-T3-B y S16-T3-A). Lee `tickets.csv` con `dtype=str` y
   `keep_default_na=False`, y devuelve un DataFrame con `monto` como `float`. Lanza `ValueError`
   si:
   - las columnas no son exactamente `ticket_id,region,canal,monto`;
   - un `monto` está vacío o no es número, como `"5,00"`;
   - una fila trae más campos que la cabecera.
3. **`construir_context(tickets, run_id, regiones, kpi_region, data_sha1_8)`** (S18-T1 y
   S21-T1-A). Devuelve el *context*, el único dict del que salen todos los archivos:
   - `run_id`, `data_sha1_8`, `kpi_region` y `filtros`: `["canal=web", "monto>0"]`;
   - `regiones`: una entrada por región, en el orden de `regiones`, con `region`, `n` (un `int`)
     y `median` (un `float`, o `None` si `n` es 0). Solo cuentan los tickets con canal `web` y
     monto mayor que 0;
   - `limits`: primero `Solo canal web y montos mayores que 0.`, y luego una línea por cada región
     sin tickets web, como `Bogota: sin tickets web; su mediana se muestra como —.`;
   - `hallazgos`: si al menos dos regiones tienen mediana, un hallazgo `H1` que nombra la más alta
     y la más baja, con `evidencia` `Tabla1` y `decision` `None`. Con menos de dos no hay
     hallazgo.

   Lanza `ValueError` si `kpi_region` no está en `regiones`. No modifica `tickets`.
4. **`fila(r)` y `render_kpi(ctx)`** (S21-T1-A y T1-B). `fila` devuelve la fila de la Tabla 1
   como tres textos: `("Lima", "40", "28.0 PEN")`. `render_kpi` renderiza `KPI_TEMPLATE` con
   Jinja para `ctx["kpi_region"]`, y da `Lima: ticket mediano 28.0 PEN (n=40). Solo canal web.`
   La plantilla presenta; las cifras llegan ya calculadas.
5. **`build_docx(ctx, out_dir)` y `build_pdf(ctx, out_dir)`** (S21-T2-A y T2-B). Escriben
   `out_dir/informe.docx` y `out_dir/informe.pdf` y devuelven su ruta. Los dos llevan, en este
   orden:
   - el título `Resumen ejecutivo` y la línea de `render_kpi`;
   - el título `TITULO_TABLA` y la Tabla 1: el encabezado `Región`, `n`, `Mediana` y una fila
     por región;
   - la fuente: `Fuente: tickets sintéticos, run cpn2b-01, datos <data_sha1_8>.`;
   - el título `Hallazgos`, y por cada hallazgo dos líneas: `H1: <texto>` y `Evidencia: Tabla1.
     Decisión: pendiente de revisión.`;
   - el título `Límites` y una línea por límite.

   En el DOCX, `Resumen ejecutivo`, `Hallazgos` y `Límites` son `Heading 1`, y el título de la
   tabla es `Heading 2`. La Tabla 1 es una tabla real (`add_table`). En el PDF, cada línea va con
   `drawString`, y una fila de la tabla se escribe con sus tres textos separados por ` | `.
6. **`extract_and_render(pdf, out_dir)`** (S21-T2-B). Devuelve el texto que `pypdf` extrae de
   todas las páginas y la ruta de `out_dir/informe-p1.png`, la página 1 renderizada con PyMuPDF.
   Un PDF sin capa de texto, como un escaneo, da texto vacío y un PNG igual de válido.
7. **`paridad(ctx, docx_path, pdf_text)`** (S21-T3-B). *Paridad* es que cada superficie muestre
   el mismo número. Compara `fila(r)` de cada región con la Tabla 1 del DOCX **reabierto** y con
   las líneas del texto del PDF. Devuelve `{"ok": True, "primera_diferencia": None}`, o `ok`
   `False` con `[superficie, región, esperado, encontrado]`. Por ejemplo, un DOCX con Lima a 30.0
   da `["docx", "Lima", "Lima | 40 | 28.0 PEN", "Lima | 40 | 30.0 PEN"]`. Una tabla con filas de
   más o de menos también da `False`.
8. **`manifest(ctx, artifacts, checklist, pdf_text)`** (S21-T4-B). El *manifiesto* es el registro
   de qué se entregó. `artifacts` es `{"docx": ruta, "pdf": ruta, "png": ruta}`. Devuelve:
   - `run_id` y `data_sha1_8`;
   - `artifacts`: por **nombre** de archivo, `{"sha256": ...}`, el SHA-256 de sus bytes. Una huella
     SHA-256 cambia si cambia un solo byte;
   - `checks`: por nombre de archivo, si existe, pesa más de 0 bytes y empieza con sus bytes de
     formato (`INICIO`), y `docx_heading_1`: si el DOCX reabierto tiene un `Heading 1`;
   - `needs_ocr`: `True` si `pdf_text` está vacío. *OCR* es reconocer texto en una imagen;
   - `visual_checklist`: `dashboard`, `xlsx` y `doc`, tomados de `checklist`, en `False` si faltan.
     Otras claves se ignoran;
   - `ready_for_review`: todos los `checks`, sin `needs_ocr` y con los tres de la checklist;
   - `approval`: siempre `{"status": "pending_review"}`.
9. **`run(data_dir, out_dir, run_id, regiones, kpi_region, checklist)`**. Carga, calcula
   `data_sha1_8` (los 8 primeros caracteres del SHA-1 de los bytes de `tickets.csv`), construye
   el context y escribe el DOCX, el PDF y el PNG.
   - Si el PDF no tiene texto, imprime `ERROR` con la palabra `needs_ocr` y devuelve 1.
   - Si la paridad falla, imprime `ERROR` con la primera diferencia y devuelve 1.
   - Si todo cuadra, escribe `out_dir/manifest.json` con `indent=2` y `sort_keys=True` y devuelve 0.
   - Sin manifiesto, el paquete no entra a la cola de revisión. Un CSV que no cumple la regla 2
     lanza `ValueError` antes de escribir nada.

## Interfaz
`cp_n2_b.run(data_dir, out_dir, run_id, regiones, kpi_region, checklist) -> int`. Devuelve 0 si
escribió `informe.docx`, `informe.pdf`, `informe-p1.png` y `manifest.json`, y 1 si el PDF no tiene
texto o la paridad falla.

Con los datos de `data/`, el context da:

| Región | n | Mediana | Se escribe | De dónde sale |
|---|---:|---:|---|---|
| Bogota | 0 | `None` | `—` | sus 3 tickets son de tienda |
| Lima | 40 | 28.0 | `28.0 PEN` | 41 tickets web menos el anulado; el 20.º y el 21.º valen 28.00 |
| Madrid | 6 | 26.25 | `26.3 PEN` | (26.00 + 26.50) / 2; half-up sube el 5 |

## Criterios de aceptación
- cargar se detiene ante otras columnas, un monto vacío o no numérico y una fila con campos de más
- solo cuentan los tickets web con monto mayor que 0, y una región sin ellos tiene `n` 0 y
  mediana `—`, no 0
- un solo `fmt_pen` escribe cada monto, con un decimal, half-up y `PEN`
- el DOCX y el PDF son archivos reales, y sus cifras se comprueban reabriéndolos
- la paridad nombra la primera fila que no cuadra, en el DOCX o en el PDF
- el manifiesto guarda el SHA-256 de cada archivo y checks medidos, y nunca dice `approved`
- un PDF sin texto marca `needs_ocr` y detiene la corrida
- repetir la corrida da el mismo contenido en el DOCX y el PDF, y el mismo PNG

## Fallos críticos (P0)
Un fallo crítico invalida la entrega aunque el resto esté bien:
- un dato que falta se escribe como 0;
- una mediana se publica sin su `n`;
- un hallazgo no tiene evidencia, o trae una decisión de negocio;
- el script escribe `approved`, o marca la checklist visual por su cuenta;
- el DOCX y el PDF muestran cifras distintas y la corrida termina en 0.

## ¿Por qué el SHA-256 del DOCX cambia en cada corrida?
El DOCX es un ZIP, y cada archivo dentro del ZIP guarda la hora en que se escribió. El PDF de
ReportLab guarda la fecha de creación. Por eso dos corridas dan huellas distintas aunque el texto
sea el mismo. La huella sirve para comprobar que nadie editó el archivo **después** de esa corrida:
compárala con el manifiesto de la misma corrida, no con el de ayer. El PNG sí sale igual, porque
la fecha no se dibuja en la página.

## ¿Por qué `fmt_pen` no usa `f"{x:.1f}"`?
`f"{26.25:.1f}"` da `26.2`. El formato de Python redondea un empate al dígito par, y 26.25 es un
empate exacto en binario. `Decimal` con `ROUND_HALF_UP` sube el 5, como se hace a mano. Con dos
reglas de redondeo, el Excel y el informe pueden mostrar números distintos.

## ¿Por qué `cargar` revisa los vacíos y el índice?
`pd.to_numeric("")` no lanza error: devuelve `NaN`, y la mediana salta los `NaN` sin aviso.
Además, si la primera fila de datos trae un campo de más (un `5,00` sin comillas), `read_csv`
tampoco falla. Usa la primera columna como índice y corre las demás, y `monto` pasa a valer `00`.
Por eso `cargar` busca montos vacíos y comprueba que `df.index.tolist()` sea `[0, 1, 2, …]`,
el índice que `read_csv` pone cuando cada fila tiene tantos campos como la cabecera.

## Limitaciones
Procesamiento local de un archivo pequeño, sin red. El informe describe medianas y conteos de una
muestra sintética del canal web, y no dice por qué una región tiene un ticket mayor. Un n de 6
deja una mediana poco estable, y el informe muestra el n junto a cada mediana para que se vea. La
checklist visual del dashboard (S19) y del Excel (S20) la marca una persona; este paquete no
genera esos dos archivos.

## Remediación
- Si `paridad` falla en el DOCX, busca dónde se escribió una cifra sin `fmt_pen`.
- Si falla en el PDF, revisa que cada fila vaya en su propia línea de `drawString`, con ` | `.
- Si una región sin datos muestra `0.0 PEN`, revisa que la mediana sea `None` cuando `n` es 0.
- Si `needs_ocr` sale `True`, el PDF no tiene capa de texto: genera el PDF con `drawString`, no
  como imagen.
