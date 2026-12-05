# S01–S15 visual alternatives atlas

Run `build.py` below and open the generated `index.html` directly. It is a single, self-contained HTML file with the full source text of every theory paragraph and three selectable compositions per paragraph. Search, section, block, and paragraph selectors navigate the 1,065 entries. The JSON download stores choices by stable section, block, and paragraph position. Positions must be reconciled against the source if a future revision reorders blocks.

Seven passages have concept-specific designs. The atlas offers three visual alternatives and an independent “Solo texto” editorial decision. The other passages offer preliminary composition sketches made from literal excerpts. See the V2 review below for the design comparison, evidence and release criteria.

The pinned source is the [curriculum inventory](../curriculum-blocks.csv) at `6252e548ac7286453d61137cb142c5061af80af5`. `build.py` parses active theory blocks, joins them to inventory records by source line and heading, rejects changed paragraph contents through a SHA-256 digest, and checks the expected 303 blocks and 1,065 paragraphs. Its source text is embedded as JSON with HTML script delimiters escaped. Browser rendering inserts source fragments through `textContent`. The digest covers the paragraph text, while the inventory identifies the existing figure, screenshot, block, and source position.

```bash
python3 audit/beginner-comprehension/visual-options/build.py
python3 audit/beginner-comprehension/visual-options/build-check.py
node audit/beginner-comprehension/visual-options/browser-check.cjs
```

`PW_CHROMIUM_PATH` chooses an installed compatible Chromium. The negative build check changes a paragraph without changing its line or count and requires the digest gate to reject it. Browser checks cover four viewport widths, 303 blocks and 120 subtopics, navigation, three alternatives, a command and filename splitting probe, S15, empty search, export contents, names, horizontal overflow, script errors, and unexpected network requests. An actual learner study is still needed to determine which diagrams improve understanding. No learner outcome is claimed.

## Initial version review rounds

1. **Source fidelity and teaching.** An independent reviewer found that splitting on every period corrupted `requirements.txt` and inline commands. Sentence extraction now respects inline code and filenames, and a command probe fails on the original splitter. The same review found that 1,062 entries show composition variations, which are labeled as such in the gallery.
2. **Mutation and navigation.** An independent coverage review found that the initial generator accepted changed paragraph text with the same length of the array. The pinned digest now refuses that mutation. Browser checks cover empty search, export content and data coverage.
3. **Responsive and accessibility.** Chromium checks four widths from 320 to 1,363 CSS pixels, accessible names, overflow, external requests, and navigation into S15. This is not a screen-reader, WebKit, physical-device, or human-learning outcome test.

## Revisión V2 · 5 de diciembre de 2026

El estándar propuesto combina cuatro exigencias. Cada figura responde a un error concreto de principiante. Cada afirmación técnica tiene fuente o prueba reproducible. La variante se puede usar con teclado y a 320 px. Su utilidad se prueba con una tarea nueva de transferencia y una condición de comparación. La V2 cumple parcialmente este estándar.

| Ruta probada en S02/B4/P2, S02/B14/P3, S03/B1/P1 y S15/B1/P3 | Opciones en la muestra | Salida ejecutada y comprobable | Predicción con respuesta | Decisión |
|---|---:|---:|---:|---|
| Reorganizar fragmentos literales del párrafo | 12 | 0 de 4 | 0 de 4 | Conservar como inventario de composición |
| Escribir matriz semántica, traza y predicción para el mismo objetivo | 12 | 4 de 4 | 4 de 4 | Usar para la revisión editorial de estos cuatro puntos |

La comparación inspeccionó los mismos cuatro anclajes. Los conteos miden funciones del prototipo. El impacto en aprendizaje sigue sin medirse. Se revisaron los tipos en Python, la identidad de listas anidadas, el cero y la ausencia, y la inferencia de una columna de CSV.

### Diseño y fuentes

- Python for Everybody (Universidad de Michigan) ofrece instalación y una demostración de «Hello World». CS50P separa notas, código fuente, videos cortos y práctica. Helsinki coloca problemas cercanos al texto. Python Tutor permite inspeccionar estados de ejecución. Estas referencias orientaron las tareas pequeñas, los resultados observables y la separación entre figura y práctica. [Michigan](https://online.umich.edu/courses/programming-for-everybody-getting-started-with-python/) · [CS50P](https://cs50.harvard.edu/python/weeks/0/) · [Helsinki](https://programming-26.mooc.fi/part-1/) · [Python Tutor](https://pythontutor.com/visualize.html)
- Noetel y colegas encontraron respaldo para la contigüidad y las señales visuales al sintetizar 29 revisiones. El diseño coloca la evidencia junto a la afirmación y permite mantener el texto como opción editorial. Esta evidencia orienta la intervención y la prueba con principiantes. [Revisión de Noetel et al.](https://doi.org/10.3102/00346543211052329)
- El umbral de 320 px sigue el criterio de reflujo de WCAG 2.2. El ejemplo de CSV fija una versión y explicita delimitador, separador decimal y tipo. La precisión monetaria y el esquema completo son decisiones adicionales. [WCAG 2.2](https://www.w3.org/TR/WCAG22/#reflow) · [pandas](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html)

### Resultados de la segunda revisión adversarial

1. **Cobertura y anclaje.** 1.065 párrafos, 120 subsecciones, 303 bloques. Siete párrafos tienen 21 opciones diseñadas. Los 1.058 restantes conservan bocetos. La figura existente en S02-T2-B aborda ausencia y se documenta por separado del diseño que enseña alias. El control de texto cambiado sin variar el número de párrafos falla con el diagnóstico del digest.
2. **Semántica y ejecución.** Las cuatro trazas nuevas coinciden con stdout. La revisión independiente aclaró que la copia superficial del ejemplo contiene una lista interior compartida, separó la corrección de la codificación de un dato ausente y acotó el ejemplo de pandas a una columna y versión. Un cambio deliberado del resultado esperado para un caso debe identificar anclaje y salida discrepante.
3. **Interfaz y regresión.** El barrido en Chromium abre las 1.065 entradas a 320 px en ambos temas. Comprueba texto exacto y tres fichas. Retirar el ajuste de títulos vuelve a producir 330 px en S13/B10/P1–P4. Se comprobaron las cuatro trazas en sus anclajes renderizados, los radios con flechas, el despliegue con Enter, la decisión de solo texto y su JSON. Una prueba independiente trató un fragmento de HTML como texto y confirmó que no se ejecutaba. El contraste medido para las etiquetas azules fue de 5,35 a 6,70:1. Quedan pendientes lector de pantalla real, Safari y dispositivos físicos.

La V2 necesita Python con pandas 2.2.3 para reconstruir el HTML. El archivo descargado abre sin Python ni red. El formato de exportación 2 guarda los índices A=0, B=1, C=2 y el valor `text-only`, además de la revisión fuente. La exportación se conserva al navegar dentro de la sesión. Descargarla antes de cerrar el archivo.

```bash
python3 audit/beginner-comprehension/visual-options/build.py
python3 audit/beginner-comprehension/visual-options/build-check.py
node audit/beginner-comprehension/visual-options/browser-check.cjs
node audit/beginner-comprehension/visual-options/full-check.cjs
```

### Criterio de aceptación para ampliar y publicar

Primero reconstruir los 38 bloques con figura existente y revisar las 48 señales de navegación marcadas por la heurística. Siete de estas señales caen en bloques que ya tienen figura y 41 están fuera. Para cada candidato, conservar el párrafo exacto, mostrar la figura existente cuando aplique, proponer tres representaciones para el mismo objetivo, identificar el error que pretende evitar, demostrar un resultado y revisar el equivalente textual. Registrar explícitamente la decisión de solo texto donde convenga. Pasar después por los subtemas centrales y los párrafos de apoyo.

Antes de la publicación, hacer una ronda moderada con principiantes para identificar bloqueos y fijar la variante a evaluar. Comparar la lección original y la variante seleccionada con asignación individual aleatoria, estratificación por experiencia y plataforma, una tarea primaria de transferencia sin ayuda, evaluación ciega y retención a siete días. Elegir y registrar un umbral útil con el equipo antes de reclutar. Como cálculo ilustrativo, 55% a 70% con potencia de 80% y alfa bilateral 0,05 requiere aproximadamente 163 participantes con resultado por grupo en dos grupos independientes. Con 15% de pérdidas previstas, serían 192 reclutados por grupo. Estas tasas son supuestos, sujetos al piloto y al diseño final. Reportar diferencia absoluta, intervalo de confianza, denominadores, pérdidas, errores y tiempo. Conservar el diseño que ayude a resolver la tarea y cumpla reflujo y accesibilidad.
