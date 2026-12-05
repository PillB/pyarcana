# Validación pedagógica de PyArcana V4

## Pregunta y alcance

¿Ofrecer las ayudas de V4 mejora la capacidad de aplicar conceptos de Python a casos nuevos frente a leer el mismo material? El efecto estimado corresponde a ofrecer **el conjunto** de ayudas. Este diseño no estima la contribución de A, B o C por separado. Cinco pasajes elegidos por diversidad de errores permiten un piloto. No representan por sí solos los 1.065 párrafos. Los formularios A y B prueban transferencia cercana con variantes no vistas. Sus dificultades todavía deben calibrarse.

| Estrato de contenido | Ancla | Conducta observable |
|---|---|---|
| Diseñado | S02/B4/P2 | Distingue texto numérico y entero, y predice igualdad |
| Diseñado | S02/B14/P3 | Predice efectos distintos en la lista exterior y el contenido compartido |
| Diseñado | S03/B1/P1 | Detecta ausencia sin confundirla con cero |
| Derivado | S03/B17/P2 | Aplica una regla explícita y el caso por defecto a códigos nuevos |
| Derivado | S13/B15/P3–P9 | Respeta la prioridad de incertidumbre antes del corte numérico |

La V4 se reutiliza dentro del instrumento. Ambos brazos reciben los mismos párrafos y las mismas tablas legibles. El brazo V recibe además las tarjetas y, donde existen, los perfiles del subtema. El brazo T lee el material sin esos controles. El formulario de transferencia oculta material y ayudas en ambos brazos. Se preserva la redacción literal de los pasajes con Markdown. Los casos de pares usan datos sintéticos.

## Secuencia y decisiones de avance

1. **Revisión editorial.** Dos personas califican de forma independiente exactitud técnica, vínculo entre pregunta y objetivo, claridad sin jerga nueva, plausibilidad de distractores, y uso sin depender solo de color. Usar 0 = problema, 1 = mejora menor, 2 = cumple. Toda duda de exactitud o fuga de respuesta bloquea el ítem hasta resolverla. Registrar persona revisora con código, ancla, versión y cambio. No sumar notas para pasar por alto una inexactitud. Los agentes ya hicieron una revisión de diseño y una revisión de las tareas, pero no sustituyen las sesiones con principiantes.
2. **Prueba moderada.** Hacer 6–8 sesiones con personas adultas principiantes, repartidas entre brazos y dispositivos. Incluir acceso por teclado y al menos una sesión con tecnología de asistencia real si es viable. Pedir primero una respuesta sin ayuda y después una explicación en voz alta. Registrar dónde busca, qué interpreta y qué decisión toma, con datos seudónimos. Usar las explicaciones para comprobar que la alternativa correcta refleja un modelo mental. No incorporar estas personas al ensayo posterior.
3. **Piloto de viabilidad.** Reclutar 16–24 principiantes diferentes. Asignar tras completar la misma pantalla de elegibilidad y una pregunta de base neutral, por ejemplo distinguir el valor de `n` tras `n = 2; n = n + 1`. Registrar experiencia previa y modalidad de acceso. Usar bloques balanceados por nivel de base si cada estrato permite completarlos. Mantener la lista de asignación en poder de quien coordina y entregar cada código solo después de la medición base. Apuntar a 12 minutos de lectura y 12 minutos de tareas por brazo, supervisados con reloj del facilitador. El HTML no cierra respuestas automáticamente. Prespecificar acomodaciones equivalentes y registrar interrupciones o ayuda. Entre días 6 y 8, abrir el mismo archivo en «Seguimiento» con el código original. El formulario cambia A↔B y no muestra material. Dar retroalimentación solo tras completar el seguimiento o cerrar su ventana.
4. **Congelación y ensayo.** Avanzar si no quedan errores graves de contenido/accesibilidad, al menos 90% de las sesiones iniciales exporta una respuesta válida y al menos 80% vuelve en la ventana. Investigar distractores que no se usan, ítems demasiado fáciles/difíciles y diferencias observadas entre formas. Son criterios operativos, no evidencia de eficacia. Congelar protocolo, materiales, análisis y un efecto mínimo útil antes de reclutar para el ensayo. No usar el estimado ruidoso del piloto como tamaño de efecto esperado único.

## Medidas, corrección y análisis

- **Primaria.** Fracción asignada que resuelve correctamente los tres casos diseñados en la primera sesión. Un caso vale 1 solo si elige la opción correcta completa. Una omisión explícita es 0. La falta del archivo se registra aparte.
- **Secundarias.** Puntaje 0–3, dominio de los tres a siete días, dos casos del nivel automático 0–2, omisiones, tiempo y pérdidas. Comparar el nivel automático por separado y reportar como exploratorio. En sesiones moderadas, recoger la explicación posterior al ítem y clasificarla como correcta por mecanismo, correcta sin mecanismo o incorrecta. No sobreinterpretar aciertos de elección múltiple. El seguimiento también incluye el efecto compartido de haber realizado la primera prueba.
- **Análisis.** Mantener el brazo asignado aunque no use las tarjetas. La CLI muestra denominadores, proporciones observadas, faltantes y cotas extremas de datos ausentes. Los archivos fuera de ventana aparecen por separado. Para el ensayo, especificar análisis primario e intervalo de confianza antes de revelar grupos. Como cálculo ilustrativo, 55% frente a 70%, alfa bilateral 0,05 y potencia 80% requiere unos 163 resultados por grupo, o 192 reclutados por grupo si se prevé 15% de pérdidas. Ajustar las cifras al estimando, diseño y viabilidad.
- **Sesgos conocidos.** Quien participa ve su interfaz y puede examinar el HTML o reabrirlo. El código de acceso comunica brazo y forma a la aplicación. La prueba es supervisada y la persona que puntúa recibe JSON sin brazo. El análisis cruza el brazo solo tras fijar las puntuaciones. Se deben separar los archivos de respuesta de la lista de códigos. La hora del dispositivo no acredita por sí sola el seguimiento. La revisión registra fecha real, desviaciones, autoestudio intermedio y cualquier asistencia en un registro separado.

El diseño adopta criterios de avance de los estudios piloto y trata la práctica de recuperación como hipótesis, no como evidencia ya obtenida para PyArcana. [Eldridge et al., CONSORT para pilotos](https://www.bmj.com/content/355/bmj.i5239) · [Karpicke y Blunt, práctica de recuperación](https://pubmed.ncbi.nlm.nih.gov/21252317/)

## Reproducción

Desde la raíz del repositorio:

```bash
python3 audit/beginner-comprehension/visual-options/build.py
python3 audit/beginner-comprehension/pedagogy-study/build.py
node audit/beginner-comprehension/pedagogy-study/check.cjs
cd audit/beginner-comprehension/pedagogy-study
python3 pilot.py allocate 8 base-0 asignaciones-privadas.csv
python3 pilot.py score respuestas/*.json
python3 pilot.py summarize inscritos.csv respuestas/*.json
```

Entregar a participantes únicamente `pilot.html` y el código individual, nunca los archivos de protocolo con clave. `inscritos.csv` contiene únicamente filas realmente asignadas, incluso si luego faltó una respuesta. Emplear secuencias separadas por estrato y reservar las filas restantes fuera de `inscritos.csv`. El instrumento no transmite datos. Obtener consentimiento voluntario y autorización aplicable antes de cualquier sesión real. Para demostración técnica, los códigos `AABBCCAABB-T-A` y `AABBCCAABB-V-A` ejercitan los dos brazos. Ningún dato de demostración debe unirse al registro del estudio.
