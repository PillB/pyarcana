/**
 * S04 — Iteración y resúmenes transaccionales
 *
 * Renamed from the pre-V3 id "functions-modules" to match what this section actually teaches.
 * The id is the URL hash and a learner save key; saved progress is carried across
 * by migrateSectionIds in src/lib/section-id-migrations.ts.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section04: CourseSection = {
  id: "iteration-summaries",
  index: 4,
  title: "Iteración y resúmenes transaccionales",
  shortTitle: "Iteración y resúmenes",
  tagline: "Aprendes `for` —la instrucción que repite un bloque de código para cada elemento de un grupo—, `while`, contadores y comprensiones —formas compactas de crear listas y diccionarios—. Con ellos cierras CP-N1-A, el proyecto acumulativo de captura y calidad de datos del Nivel 1.",
  estimatedHours: 9,
  level: "Principiante",
  phase: 0,
  icon: "Repeat",
  accentColor: "bg-gradient-to-br from-amber-500 to-orange-600",
  jobRelevance:
    "Una regla aplicada a una sola fila es una demostración; aplicada con cuidado a miles de filas es un sistema. Aquí conviertes un validador registro por registro en un procesador por lotes. Este programa maneja muchos registros en una misma ejecución y, por lo común, un bucle los visita uno tras otro. Aprendes cuándo seguir, cuándo detenerte y qué contar. También aprendes a demostrar que el resumen no perdió ni duplicó registros. El mismo criterio sirve para pedidos, sensores, matrículas o transacciones.",
  learningOutcomes: [
    { text: "Recorrer grupos ordenados de valores con `for` y producir números consecutivos con `range`, cuyo límite final no se incluye" },
    { text: "Numerar valores con `enumerate` y emparejar dos grupos con `zip(..., strict=True)` sin ocultar diferencias de longitud" },
    { text: "Escribir `while` con una salida alcanzable y usar un centinela, un valor especial que marca el final" },
    { text: "Usar `continue` para saltar una vuelta, `break` para terminar el bucle y límites para evitar repeticiones infinitas" },
    { text: "Implementar contadores, sumas acumuladas y búsquedas con costo O(n), es decir, proporcional al número de elementos" },
    { text: "Escribir comprensiones de lista —formas compactas de crear listas— y de diccionario para filtros simples" },
    { text: "Registrar el estado de un bucle paso a paso para localizar errores en los contadores" },
    { text: "Distinguir el costo lineal O(n) del cuadrático O(n²) y corregir accesos que se desvían una posición" },
  ],
  theory: [
    {
            heading: "Cuando la tasa mejora sola porque el denominador encogió",
            figure: {
              id: "S04-denominator",
              caption:
                "Las dos fórmulas usan los mismos tres aciertos. Solo cambia contra cuántas filas se comparan, y esa diferencia es la que hace subir el número sin que el trabajo mejore.",
              alt:
                "Seis filas avanzan por una cinta; una se desvía antes de la decisión, así que cinco llegan. Abajo, dos tarjetas comparan las fórmulas: tres entre seis da 50 %, tres entre cinco da 60 %.",
            },
      paragraphs: [
        "Imagina una cinta transportadora: cada registro entra una vez, recibe una decisión y deja una marca en el resumen. El **bucle** mueve la cinta; el **centinela** (`\"\"`, `\"END\"`) indica que no llegan más cajas; la **tasa** compara un contador con todas las cajas intentadas. Si no llegó ninguna, la respuesta honesta es `None`, no una división inventada.",
        "Desde **S03** ya validas un registro a la vez: aceptar, rechazar o revisar. Lo nuevo aquí es sostener esa decisión a lo largo de muchas filas sin degradarla. Para lograrlo, mantienes tres promesas, y ninguna puede romperse ni una sola vez.",
        "Cada fila se procesa exactamente una vez: ni dos, ni ninguna. Los contadores suman exactamente el total de filas intentadas. Y el texto original de cada fila sobrevive intacto, porque es lo único que permite auditar la decisión después.",
        "La segunda promesa —que los contadores sumen exactamente el total de filas intentadas— es la que más se rompe sin querer, y casi siempre por el denominador. Un registro **intentado** es cualquiera que entró al lote; uno **procesado** es el que llegó a la decisión final. Si divides los aceptados entre los procesados en vez de entre los intentados, la tasa mejora sola cada vez que una fila falla antes de tiempo. El número sube, el trabajo empeora, y el informe se ve mejor. Por eso la pregunta que atraviesa la sección es de aritmética elemental: **¿sobre cuántas cosas estoy calculando esto, exactamente?**",
        "Para estos contadores suele bastar un solo recorrido. Ese costo se llama **O(n)**: el trabajo crece en proporción al número de filas. Dos o tres recorridos sucesivos también son O(n), y a veces permiten separar mejor las responsabilidades. Evita anidar recorridos que vuelvan a examinar todo el lote por cada fila sin necesidad.",
        "El hilo conductor es un **script de intake por lotes**: lee líneas sintéticas, valida cada registro, imprime un resumen y conserva el original de cada fila. Los ejemplos centrales de esta sección ejecutan los bucles directamente. En S05 convertirás esos pasos en funciones reutilizables y estudiarás sus parámetros, resultados y contratos.",
      ],
      callout: {
        type: "info",
        title: "Alcance de esta sección",
        content:
          "La entrega es **CP-N1-A, el proyecto acumulativo de captura y calidad de datos del Nivel 1**. Debe procesar lotes, calcular contadores y tasas con el denominador correcto y conservar intacto el texto original de cada fila. Aquí no se estudia el empaquetado, que llega con los módulos. Cuando llegues a módulos, a la interfaz de línea de comandos y a los objetos de dominio, reutilizarás estos bucles en el mismo proceso de captura.",
      },
     },
     {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia. Orden de los subtemas, ritmo y criterio de cierre.",
        "**Orden de los subtemas.** T1 trata el recorrido: `for` y `range`, después `enumerate` y `zip`. T2 pasa a la repetición: `while`, centinelas, `break` y `continue`. T3 cubre los patrones: contadores, acumuladores y comprensiones. T4 cierra con el razonamiento: trazar el estado paso a paso, el costo y los errores de uno en uno.",
        "**Ritmo orientativo (unas 9 horas).** De esas, tres para el núcleo: al terminarlo ya tienes un bucle que cuenta bien y sabe sobre cuántas cosas está calculando. El resto se va en la práctica guiada, el proyecto del bloque y el autochequeo. No hace falta hacerlo de una sentada.",
        "**Criterio de cierre.** CP-N1-A, el proyecto acumulativo de captura y calidad de datos del Nivel 1: lotes, contadores, tasas con el denominador correcto y el original intacto.",
        "**Límites.** `CASO-LIM-004` es el caso sintético de procesamiento por lotes. Utiliza datos ficticios, como direcciones de `example.com` y teléfonos inventados. Aquí no se estudian el empaquetado ni los decoradores. Un decorador es una marca que modifica el comportamiento de una función o clase; llegará con los objetos de dominio. Más adelante reutilizarás estos bucles al estudiar módulos, la interfaz de línea de comandos y los objetos de dominio.",
      ],
     },
     {
      heading: "Cómo leer un dict en estos ejemplos",
      paragraphs: [
        "Un **`dict`** guarda pares formados por una clave y un valor. La clave es el nombre que aparece a la izquierda de `:`; sirve para recuperar el valor de la derecha sin buscar una posición. En `ficha = {\"id\": \"C001\", \"edad\": 30}`, `id` y `edad` son claves, mientras que `C001` y `30` son sus valores.",
        "Yo hago: `ficha[\"edad\"]` pide el valor guardado bajo la clave `edad`, por eso devuelve `30`. Los corchetes no recorren toda la ficha: señalan la clave concreta que quieres consultar. Un dict también guarda contadores: `cuenta[\"accept\"] += 1` lee el valor bajo `accept`, le suma 1 y lo guarda de nuevo. `\"accept\" in cuenta` pregunta si `accept` es una de sus claves.",
        "Hacemos juntos: cambia `30` por `31`, predice qué imprimirá la segunda línea y ejecuta el bloque. Lo correcto es `31`; si aparece `30`, todavía no cambiaste el valor asociado con `edad`.",
        "Tú haces: crea `otra = {\"id\": \"C002\", \"edad\": 17}` e imprime primero `otra[\"id\"]` y después `otra[\"edad\"]`. La comprobación correcta muestra `C002` y `17`, cada uno en su propia línea.",
      ],
      code: {
        language: 'python',
        title: "leer_dict.py",
        code: `ficha = {"id": "C001", "edad": 30}
print(ficha["id"])
print(ficha["edad"])

cuenta = {"accept": 0, "reject": 0}
cuenta["accept"] += 1
print(cuenta, "accept" in cuenta)
`,
        output: `C001
30
{'accept': 1, 'reject': 0} True`,
      },
    },
    {
      heading: "for, range y secuencias",
      figure: {
        id: "S04-loop-invariant",
        caption:
          "Dividir las 3 aceptadas entre las 5 procesadas da 0.60; entre las 6 intentadas, 0.50. La tasa mejora sola cada vez que una fila falla antes de tiempo.",
        alt:
          "Tres barras sobre la misma escala: filas intentadas, procesadas y aceptadas.",
      },
      subtopicId: "S04-T1-A",
      paragraphs: [
        "Una **lista** es un grupo ordenado de valores, como tres regiones guardadas en orden. Cuando la pregunta es «¿qué hago con cada valor de este grupo?», piensa primero en **`for`**. **`for`** recorre el grupo y entrega cada valor una vez, en orden. En `for x in lista`, la variable `x` guarda el valor de la vuelta actual. El índice es innecesario hasta que una necesidad concreta, como mostrar la posición, lo justifique.",
        "**`range(stop)`**, **`range(start, stop)`**, **`range(start, stop, step)`** producen enteros sin materializar una lista gigante. El **stop es exclusivo**: `range(3)` → 0,1,2. Eso evita el off-by-one clásico al numerar N filas. `list(range(3))` convierte el rango en una lista, `[0, 1, 2]`, para que puedas verla. `len(lote)` devuelve cuántos elementos tiene la lista: con cuatro filas, `len(lote)` es 4.",
        "En lotes de clientes sintéticos, el patrón base es `for registro in filas:` y, más adelante en el You Do, llamar a `validate_record` dentro del bucle. No mutes la lista mientras la recorres salvo que sepas lo que haces; acumula resultados en otra lista. Prefiere el for por valor; `range(len(...))` solo cuando el índice es imprescindible.",
      ],
      code: {
        language: 'python',
        title: "for_registros.py",
        code: `regiones = ["Lima", "Cusco", "Arequipa"]
for region in regiones:
    print(region)

for i in range(3):
    print("posición", i)
`,
        output: `Lima
Cusco
Arequipa
posición 0
posición 1
posición 2`,
      },
      callout: {
        type: "tip",
        title: "Regla de intake",
        content:
          "Prefiere `for reg in filas` sobre `for i in range(len(filas))`. `range(len(filas))` se justifica cuando el cuerpo usa la posición y no el valor, por ejemplo para escribir `filas[i] = ...`; si necesitas número y valor, `enumerate` (siguiente subtema) es más claro. Menos índices = menos off-by-one.",
      },
    },
    {
      heading: "Contraejemplo: borrar de una lista mientras la recorres",
      paragraphs: [
        "`montos.remove(monto)` borra de la lista el primer elemento igual a `monto`. Si lo haces dentro del `for` que recorre esa misma lista, los elementos siguientes se corren una posición hacia atrás y el bucle salta uno. Al borrar el `0`, el `-2` ocupa su lugar; el `for` avanza a la posición siguiente y el `-2` queda sin revisar.",
        "La corrección recorre la lista original sin tocarla y guarda en `positivos` los montos que cumplen la condición. Así obtienes `[10, 5]` y conservas además el lote completo, que es la evidencia de lo que llegó.",
      ],
      code: {
        language: 'python',
        title: 'borrar_al_recorrer.py',
        code: `# Error: borrar elementos de la lista mientras el for la recorre
montos = [10, 0, -2, 5]
for monto in montos:
    if monto <= 0:
        montos.remove(monto)
print("después de borrar en el recorrido:", montos)

# Corrección: recorrer el original y guardar lo útil en otra lista
montos = [10, 0, -2, 5]
positivos = []
for monto in montos:
    if monto > 0:
        positivos.append(monto)
print("positivos:", positivos)
print("original intacto:", montos)`,
        output: `después de borrar en el recorrido: [10, -2, 5]
positivos: [10, 5]
original intacto: [10, 0, -2, 5]`,
      },
    },
    {
      heading: "enumerate y zip sin desalinear",
      subtopicId: "S04-T1-B",
      paragraphs: [
        "Dos problemas parecen iguales y no lo son: **numerar** una sola secuencia y **alinear** dos secuencias. `enumerate(seq, start=1)` resuelve lo primero sin llevar un contador manual; `zip(a, b)` resuelve lo segundo, pero solo si puedes defender que ambas columnas tienen la misma longitud.",
        "**`zip(a, b)`** empareja valores que ocupan la misma posición. Sin `strict=True`, se detiene en el grupo más corto. Si `nombres` tiene 3 valores y `edades` tiene 2, el tercer nombre desaparece en silencio. En el entorno Python 3.12 del curso, usa `zip(a, b, strict=True)` cuando las longitudes deban coincidir. Si no coinciden, Python lanza un `ValueError` al llegar al final del grupo más corto, después de entregar las parejas completas. Este error indica que los valores recibidos no cumplen ese requisito.",
        "**Nunca** asumas que dos columnas CSV llegaron alineadas solo porque “deberían”. Comprueba sus longitudes (`len(a)==len(b)` o `zip(..., strict=True)`) antes de procesarlas juntas. Un zip corto silencioso infla o reduce las tasas de reject del resumen.",
      ],
      code: {
        language: 'python',
        title: "enumerate_zip.py",
        code: `ids = ["C001", "C002", "C003"]
regiones = ["Lima", "Cusco", "Arequipa"]

for fila, rid in enumerate(ids, start=1):
    print(f"fila {fila}: {rid}")

for rid, region in zip(ids, regiones, strict=True):
    print(rid, "→", region)
`,
        output: `fila 1: C001
fila 2: C002
fila 3: C003
C001 → Lima
C002 → Cusco
C003 → Arequipa`,
      },
      callout: {
        type: "warning",
        title: "Control de alineación",
        content:
          "Es un punto de control: el lote no se cuenta hasta que las longitudes coinciden. Desalineación en zip produce resúmenes incorrectos y tasas infladas o reducidas. En el entorno Python 3.12 del curso, usa `zip(..., strict=True)` cuando ambas columnas deban tener la misma longitud.",
      },
    },
    {
      heading: "Contraejemplo: zip se detiene sin avisar cuando una columna es corta",
      paragraphs: [
        "`zip` empareja hasta que se acaba la columna más corta, y no avisa. Aquí `estados` llegó con una fila menos, así que `C004` nunca entra al bucle. La tasa se calcula sobre 3 filas de 4 y se publica como si describiera el lote completo, aunque el estado que falta podía cambiarla.",
        "La corrección compara `len(ids)` con `len(estados)` antes de emparejar y, si no coinciden, no publica ninguna tasa. `zip(ids, estados, strict=True)` también detecta la diferencia, pero solo al llegar al final. Procesa `C001` a `C003` y después se detiene con `ValueError: zip() argument 2 is shorter than argument 1`, cuando los contadores ya avanzaron.",
      ],
      code: {
        language: 'python',
        title: 'zip_corto.py',
        code: `# Error: zip se detiene en la columna más corta y no avisa
ids = ["C001", "C002", "C003", "C004"]
estados = ["accept", "accept", "reject"]  # la columna llegó con una fila menos

n_total = 0
n_reject = 0
for rid, estado in zip(ids, estados):
    n_total += 1
    if estado == "reject":
        n_reject += 1
print("filas emparejadas:", n_total, "de", len(ids))
print("tasa_reject:", round(n_reject / n_total, 4))

# Corrección: comparar longitudes antes de emparejar
if len(ids) != len(estados):
    print("desalineado:", len(ids), "ids y", len(estados), "estados; no se calcula la tasa")
else:
    n_total = 0
    n_reject = 0
    for rid, estado in zip(ids, estados):
        n_total += 1
        if estado == "reject":
            n_reject += 1
    print("tasa_reject:", round(n_reject / n_total, 4))`,
        output: `filas emparejadas: 3 de 4
tasa_reject: 0.3333
desalineado: 4 ids y 3 estados; no se calcula la tasa`,
      },
    },
    {
      heading: "while, centinelas y terminación",
      subtopicId: "S04-T2-A",
      paragraphs: [
        "Elige **`while`** cuando conoces la condición de salida, pero no el número de vueltas: leer hasta `END`, reintentar hasta éxito o consumir un flujo mientras haya trabajo. Su pregunta central no es «¿cuántos elementos hay?», sino «¿qué debe cambiar para que esto termine?».",
        "Un **centinela** es un valor especial que marca el fin (p. ej. `\"\"`, `None`, `\"END\"`). Todo bucle necesita una salida alcanzable. En el ejemplo, el índice avanza en cada vuelta, y la condición `i < len(lineas)` dejaría de cumplirse al acabar la lista. Antes llega el centinela `\"\"`, y `break`, la orden que sale del bucle de inmediato, lo termina ahí. El subtema siguiente estudia `break` y `continue` con más casos.",
        "En las demostraciones del navegador no usamos `input()` de forma interactiva; empleamos una **lista que simula las líneas pendientes de leer**. El patrón es el mismo: leer la siguiente línea → avanzar el índice → comprobar el centinela (`\"END\"` / `\"\"`) → procesar. Si olvidas avanzar el índice, el while es **infinito**.",
      ],
      code: {
        language: 'python',
        title: "while_centinela.py",
        code: `lineas = ["C001|Lima", "C002|Cusco", "", "C003|Piura"]
i = 0
while i < len(lineas):
    linea = lineas[i]
    i += 1
    if linea == "":
        break
    print("procesada:", linea)
print("siguiente posición:", i)
`,
        output: `procesada: C001|Lima
procesada: C002|Cusco
siguiente posición: 3`,
      },
      callout: {
        type: "tip",
        title: "Terminación",
        content:
          "Antes de escribir while, responde: ¿qué valor cambia en cada vuelta? ¿Cuándo se vuelve falsa la condición? Si no puedes contestar, reescribe con for o añade un contador de seguridad.",
      },
    },
    {
      heading: "Contraejemplo: un índice que no avanza en el while",
      paragraphs: [
        "En el bucle con error, `i` no cambia dentro del `while`, así que `i < len(lineas)` es verdadera en cada vuelta y el programa procesa `C001|R-NORTE` una y otra vez. El tope `vueltas < 4` existe solo para que veas el error; sin él, el programa no terminaría y tendrías que detenerlo con Ctrl+C.",
        "La corrección avanza `i` en cada vuelta, de modo que la condición se acerca a `False` y el centinela `END` corta el recorrido. La última línea confirma que el bucle se detuvo en la posición 3, después de leer el centinela.",
      ],
      code: {
        language: 'python',
        title: 'indice_que_no_avanza.py',
        code: `# Error: el índice no avanza, así que la condición nunca cambia
lineas = ["C001|R-NORTE", "C002|R-SUR", "END"]

i = 0
vueltas = 0
while i < len(lineas) and vueltas < 4:  # tope solo para ver el error sin colgar
    vueltas += 1
    print("vuelta", vueltas, "i =", i, lineas[i])
print("terminó por el tope, no por la condición:", vueltas == 4)

# Corrección: el índice avanza en cada vuelta
i = 0
while i < len(lineas):
    linea = lineas[i]
    i += 1
    if linea == "END":
        break
    print("procesada:", linea)
print("siguiente posición:", i)`,
        output: `vuelta 1 i = 0 C001|R-NORTE
vuelta 2 i = 0 C001|R-NORTE
vuelta 3 i = 0 C001|R-NORTE
vuelta 4 i = 0 C001|R-NORTE
terminó por el tope, no por la condición: True
procesada: C001|R-NORTE
procesada: C002|R-SUR
siguiente posición: 3`,
      },
    },
    {
      heading: "break, continue y prevención de bucles infinitos",
      subtopicId: "S04-T2-B",
      paragraphs: [
        "Antes de escribir `break` o `continue`, clasifica el hecho: ¿esta fila es ruido o anuncia que el lote ya no es confiable? **`continue`** descarta una vuelta y conserva el proceso; **`break`** termina el bucle actual. Confundirlos cambia qué datos llegan al resumen, no solo el estilo del código.",
        "Para prevenir una repetición infinita, identifica una salida alcanzable: la condición puede volverse falsa o un `break` puede terminar el bucle. Además, usa un contador de vueltas con un máximo explícito cuando necesites una red de seguridad.",
        "Un `while True` puede ser correcto si tiene un `break` alcanzable y comprobado, pero primero practica condiciones que progresan hacia `False`: hacen visible por qué el bucle termina.",
      ],
      code: {
        language: 'python',
        title: "break_continue.py",
        code: `lineas = ["SKIP", "C001|Lima", "SKIP", "C002|Cusco", "END"]
i = 0
vueltas = 0
MAX_VUELTAS = 3
while i < len(lineas) and vueltas < MAX_VUELTAS:
    linea = lineas[i]
    i += 1
    vueltas += 1
    print("vuelta", vueltas, linea)
print("límite alcanzado:", vueltas == MAX_VUELTAS)

for linea in ["", "Lima", "SKIP", "Cusco", "END"]:
    if linea == "" or linea == "SKIP":
        continue
    if linea == "END":
        break
    print("conservada:", linea)
`,
        output: `vuelta 1 SKIP
vuelta 2 C001|Lima
vuelta 3 SKIP
límite alcanzado: True
conservada: Lima
conservada: Cusco`,
      },
      callout: {
        type: "warning",
        title: "while True sin salida",
        content:
          "Un bucle infinito no deseado impide que el proceso avance y, según lo que haga su cuerpo, puede consumir CPU u otros recursos. En los ejercicios de `while`, define una salida alcanzable y, cuando corresponda, un límite como `MAX_VUELTAS`.",
      },
    },
    {
      heading: "Contraejemplo: break y continue ante el mismo fallo",
      paragraphs: [
        "Las mismas seis líneas dan tres resultados según la instrucción que elijas. Con `break` ante la fila vacía, el bucle termina en la primera vuelta y no conserva nada. Con `continue` ante `ERROR`, el bucle salta el error y sigue, así que `ok:3` entra al resumen aunque llegó después de un fallo fatal.",
        "La corrección usa `continue` para el ruido, que aquí es la fila vacía, y `break` para el fallo que invalida el resto del lote. Por eso conserva `ok:1` y `ok:2`, que llegaron antes de `ERROR`, y deja fuera todo lo posterior.",
      ],
      code: {
        language: 'python',
        title: 'break_vs_continue.py',
        code: `# Error 1: break ante una fila vacía corta el lote antes de empezar
lineas = ["", "ok:1", "", "ok:2", "ERROR", "ok:3"]

conservadas = []
for linea in lineas:
    if linea == "":
        break
    if linea == "ERROR":
        break
    conservadas.append(linea)
print("break en vacío:", conservadas)

# Error 2: continue ante ERROR deja pasar las filas posteriores
conservadas = []
for linea in lineas:
    if linea == "":
        continue
    if linea == "ERROR":
        continue
    conservadas.append(linea)
print("continue en ERROR:", conservadas)

# Corrección: continue para el ruido, break para el fallo fatal
conservadas = []
for linea in lineas:
    if linea == "":
        continue
    if linea == "ERROR":
        break
    conservadas.append(linea)
print("corregido:", conservadas)`,
        output: `break en vacío: []
continue en ERROR: ['ok:1', 'ok:2', 'ok:3']
corregido: ['ok:1', 'ok:2']`,
      },
    },
    {
      heading: "Contraejemplo: continue antes de avanzar el índice",
      paragraphs: [
        "En un `while`, `continue` vuelve al inicio del bucle en ese mismo momento, y las líneas que siguen dentro del cuerpo no se ejecutan. Si `i += 1` está después del `continue`, la línea vacía nunca queda atrás y el bucle repite la misma vuelta. El tope `vueltas < 5` existe solo para que veas el error sin colgar el programa.",
        "La corrección lee la línea y avanza `i` antes de decidir si la salta, como en el contraejemplo del índice que no avanza. Así `continue` descarta la línea vacía y el bucle sigue con `C002|R-SUR`.",
      ],
      code: {
        language: 'python',
        title: 'continue_antes_de_avanzar.py',
        code: `# Error: continue vuelve arriba sin pasar por i += 1
lineas = ["C001|R-NORTE", "", "C002|R-SUR"]

i = 0
vueltas = 0
while i < len(lineas) and vueltas < 5:  # tope solo para ver el error sin colgar
    vueltas += 1
    if lineas[i] == "":
        continue
    print("procesada:", lineas[i])
    i += 1
print("atascado en i =", i, "tras", vueltas, "vueltas")

# Corrección: avanza el índice antes de decidir si saltas la línea
i = 0
while i < len(lineas):
    linea = lineas[i]
    i += 1
    if linea == "":
        continue
    print("procesada:", linea)
print("siguiente posición:", i)`,
        output: `procesada: C001|R-NORTE
atascado en i = 1 tras 5 vueltas
procesada: C001|R-NORTE
procesada: C002|R-SUR
siguiente posición: 3`,
      },
    },
    {
      heading: "Contadores, acumuladores y búsqueda",
      subtopicId: "S04-T3-A",
      paragraphs: [
        "Un resumen fiable responde tres preguntas distintas: «¿cuántas veces ocurrió?» (**contador**), «¿cuánto acumularon los valores?» (**acumulador**) y «¿dónde apareció el primer caso?» (**búsqueda**). Separar esas intenciones evita mezclar unidades y producir cifras plausibles pero falsas.",
        "Para las **tasas** del proyecto CP-N1-A: `tasa_reject = n_reject / n_total` solo si **`n_total > 0`**. El denominador es el número de registros **intentados**, no solo los aceptados. Si no hay filas, reporta `None` o “N/A”, no dividas por cero. Prueba el bloque con `statuses = []`: imprime `N/A` en lugar de dividir.",
        "Buscar el primer reject es O(n); contar todos también es O(n). No anides dos bucles sobre el mismo lote “por si acaso” sin necesidad.",
      ],
      code: {
        language: 'python',
        title: "contadores_tasa.py",
        code: `statuses = ["accept", "reject", "accept", "review", "reject", "accept"]
n_total = n_reject = 0
first_reject_idx = None
for i, s in enumerate(statuses):
    n_total += 1
    if s == "reject":
        n_reject += 1
        if first_reject_idx is None:
            first_reject_idx = i
if n_total > 0:
    tasa = n_reject / n_total
else:
    tasa = None
if tasa is None:
    print("total", n_total, "reject", n_reject, "tasa", "N/A")
else:
    print("total", n_total, "reject", n_reject, "tasa", round(tasa, 4))
print("first_reject_idx", first_reject_idx)
`,
        output: `total 6 reject 2 tasa 0.3333
first_reject_idx 1`,
      },
      callout: {
        type: "tip",
        title: "Denominador correcto",
        content:
          "Tasa de rechazo = rechazos / registros intentados. Un registro intentado es uno que entró al lote, aunque falle antes de completar todo el proceso. No uses solo los aceptados en el denominador: cambiarías la población que mide la tasa.",
      },
    },
    {
      heading: "Contraejemplo: un contador que suma montos",
      paragraphs: [
        "Un contador responde cuántas filas hubo y un acumulador responde cuánto suman sus montos. En el error, `n_filas += monto` mezcla las dos preguntas: el contador termina en `235`, que es una suma de montos. El promedio sale `1.0`, una cifra de aspecto razonable que no describe el lote.",
        "La corrección suma 1 por fila en `n_filas` y el monto en `total_monto`. Con 4 filas y un total de 235, el promedio correcto es `58.75`.",
      ],
      code: {
        language: 'python',
        title: 'contador_vs_acumulador.py',
        code: `# Error: el contador de filas suma montos
montos = [120, 0, 75, 40]

n_filas = 0
total_monto = 0
for monto in montos:
    n_filas += monto
    total_monto += monto
print("filas:", n_filas, "| promedio:", total_monto / n_filas)

# Corrección: el contador sube 1 por fila; el acumulador suma el monto
n_filas = 0
total_monto = 0
for monto in montos:
    n_filas += 1
    total_monto += monto
print("filas:", n_filas, "| promedio:", total_monto / n_filas)`,
        output: `filas: 235 | promedio: 1.0
filas: 4 | promedio: 58.75`,
      },
    },
    {
      heading: "Contraejemplo: la tasa con el denominador de aceptados",
      paragraphs: [
        "El lote tiene seis registros intentados y dos rechazos. Si divides los rechazos entre los aceptados, la tasa sale `0.6667`. El número compara rechazos con aceptados y deja fuera el registro en `review`; ya no responde qué fracción del lote se rechazó.",
        "Con el total intentado como denominador, la misma cuenta de rechazos da `0.3333`, es decir, dos de cada seis. Las dos líneas usan los mismos contadores: solo cambia la población por la que divides, y con ella el significado del número.",
      ],
      code: {
        language: 'python',
        title: 'denominador_aceptados.py',
        code: `# Error: el denominador son solo los aceptados
estados = ["accept", "reject", "accept", "reject", "accept", "review"]
n_total = n_accept = n_reject = 0
for estado in estados:
    n_total += 1
    if estado == "accept":
        n_accept += 1
    elif estado == "reject":
        n_reject += 1

print("reject / aceptados:", round(n_reject / n_accept, 4))

# Corrección: el denominador son todos los registros intentados
print("reject / intentados:", round(n_reject / n_total, 4))`,
        output: `reject / aceptados: 0.6667
reject / intentados: 0.3333`,
      },
    },
    {
      heading: "Contraejemplo: buscar sin break devuelve el último caso",
      paragraphs: [
        "Sin `break`, el bucle sigue después del primer `review` y cada coincidencia nueva reemplaza a la anterior. Por eso la búsqueda devuelve la posición 2, `C3`, que es el último `review` del lote y no el primero.",
        "Con `break`, el recorrido se detiene en la primera coincidencia y devuelve `1 C2`. Además deja de revisar las filas restantes, algo que se nota cuando el lote es largo.",
      ],
      code: {
        language: 'python',
        title: 'busqueda_sin_break.py',
        code: `# Error: sin break, la búsqueda sigue y se queda con el último review
ids = ["C1", "C2", "C3"]
estados = ["accept", "review", "review"]

idx = -1
for i, estado in enumerate(estados):
    if estado == "review":
        idx = i
print("sin break:", idx, ids[idx])

# Corrección: break detiene el recorrido en el primer review
idx = -1
for i, estado in enumerate(estados):
    if estado == "review":
        idx = i
        break
print("con break:", idx, ids[idx])`,
        output: `sin break: 2 C3
con break: 1 C2`,
      },
    },
    {
      heading: "Contraejemplo: un lote vacío con tasa 0.0",
      paragraphs: [
        "Si el lote vacío recibe `0.0`, el reporte no se distingue del de un lote con tres aceptados y ningún rechazo. Las dos tasas de la primera línea son iguales, aunque una describe un lote sin errores y la otra no describe nada.",
        "Con `None`, la segunda línea separa los dos casos: `None` dice que no hubo filas que medir, y `0.0` sigue significando que hubo filas y ninguna se rechazó. Quien lee el resumen ya no confunde un lote que no llegó con un lote limpio.",
      ],
      code: {
        language: 'python',
        title: 'lote_vacio.py',
        code: `# Error: un lote vacío recibe tasa 0.0, igual que un lote sin rechazos
estados = []
n_total = n_reject = 0
for estado in estados:
    n_total += 1
    if estado == "reject":
        n_reject += 1
if n_total > 0:
    tasa_vacio = n_reject / n_total
else:
    tasa_vacio = 0.0

estados = ["accept", "accept", "accept"]
n_total = n_reject = 0
for estado in estados:
    n_total += 1
    if estado == "reject":
        n_reject += 1
if n_total > 0:
    tasa_limpio = n_reject / n_total
else:
    tasa_limpio = 0.0
print("vacío →", tasa_vacio, "| sin rechazos →", tasa_limpio)

# Corrección: None dice que no hubo filas que medir
estados = []
n_total = n_reject = 0
for estado in estados:
    n_total += 1
    if estado == "reject":
        n_reject += 1
if n_total > 0:
    tasa_vacio = n_reject / n_total
else:
    tasa_vacio = None
print("vacío →", tasa_vacio, "| sin rechazos →", tasa_limpio)`,
        output: `vacío → 0.0 | sin rechazos → 0.0
vacío → None | sin rechazos → 0.0`,
      },
    },
    {
      heading: "Cómo leer una comprensión de lista",
      paragraphs: [
        "Con un `for`, crear una lista nueva exige iniciar esa lista, recorrer la anterior y agregar los resultados. Una **comprensión de lista** reúne esos pasos entre `[` y `]`. Existe para crear una lista con una regla breve; si necesitas varias decisiones o mensajes, conserva el `for` explícito.",
        "Yo hago: `montos = [10, 0, -5, 20]` y `[m for m in montos if m > 0]`. Python toma cada monto por turno, comprueba `m > 0` y agrega `m` solo cuando la comparación es verdadera. El resultado exacto es `[10, 20]`; la lista `montos` no cambia.",
        "La parte inicial también puede calcular otro valor. Con `numeros = [1, 2, 3]`, `[n * n for n in numeros]` produce `[1, 4, 9]`. Como no hay un `if`, cada número aporta un resultado.",
        "Hacemos juntos: el bloque conserva los negativos de `valores = [3, -1, 5, 0]` y muestra `[-1]`. Cambia la condición después de `if` para conservar solo los positivos y predice el resultado antes de ejecutar: debe ser `[3, 5]`. Si aparece también `0`, la condición incluye el cero.",
      ],
      code: {
        language: 'python',
        title: "comprobar_comprension_lista.py",
        code: `valores = [3, -1, 5, 0]
negativos = [v for v in valores if v < 0]
print(negativos)
`,
        output: `[-1]`,
      },
    },
    {
      heading: "Cómo crear un dict con una regla breve",
      paragraphs: [
        "Una **comprensión de diccionario** crea un `dict` con una regla breve repetida por un `for`. En inglés también se llama `dict comprehension`. Existe para producir un par clave-valor por cada elemento cuando no hacen falta varias decisiones. Su forma es `{clave: valor for elemento in lista}`; a la izquierda de `:` va la clave y a la derecha, el valor que quedará asociado.",
        "Yo hago: en `{r[\"id\"]: r[\"status\"] for r in filas}`, `for` visita cada ficha. En cada vuelta, el id se convierte en clave y el estado se convierte en su valor. Con C1 aceptado y C2 rechazado, el resultado es `{'C1': 'accept', 'C2': 'reject'}`.",
        "Hacemos juntos: añade `C3` con estado `review` a `filas` y predice el nuevo par antes de ejecutar. La salida correcta conserva los dos pares anteriores y añade `'C3': 'review'`.",
        "Tú haces: crea dos fichas, C4 con `reject` y C5 con `accept`, y escribe la misma comprensión sin copiar el resultado. Ejecuta `print(por_id)` para comprobarlo: debe mostrar `{'C4': 'reject', 'C5': 'accept'}`.",
      ],
      code: {
        language: 'python',
        title: "comprobar_comprension_dict.py",
        code: `filas = [
    {"id": "C1", "status": "accept"},
    {"id": "C2", "status": "reject"},
]
por_id = {r["id"]: r["status"] for r in filas}
print(por_id)
`,
        output: `{'C1': 'accept', 'C2': 'reject'}`,
      },
      callout: {
        type: "tip",
        title: "Cuándo conservar el for explícito",
        content:
          "Usa esta forma solo cuando cada ficha produce un par mediante una regla breve. Si necesitas varias ramas, mensajes o cambios de contadores, conserva el `for` explícito.",
      },
    },
    {
      heading: "Comprensiones legibles",
      subtopicId: "S04-T3-B",
      paragraphs: [
        "Una **comprensión de lista** es una forma compacta de crear una lista a partir de otra: puede transformar cada valor o conservar solo los que cumplen una condición. Por ejemplo, `[m for m in montos if m > 0]` conserva los montos positivos.",
        "Lee la expresión en este orden: qué valor conservar, de qué lista viene y qué condición debe cumplir. Si necesitas varias ramas, mensajes o cambios de estado, el `for` explícito comunica mejor.",
        "Con llaves y sin `:` obtienes un **set**, un grupo sin duplicados: `{s for s in estados}` guarda cada estado una sola vez. Un set no tiene un orden fijo, así que `sorted(...)` lo convierte en una lista nueva ordenada alfabéticamente antes de imprimirlo. En S06 estudiarás sets y diccionarios a fondo.",
      ],
      code: {
        language: 'python',
        title: "comprensiones_resumen.py",
        code: `montos = [10, 0, -5, 20]
positivos = [m for m in montos if m > 0]
print("positivos", positivos)

estados = ["reject", "accept", "reject"]
print("sin duplicados", sorted({s for s in estados}))
`,
        output: `positivos [10, 20]
sin duplicados ['accept', 'reject']`,
      },
      callout: {
        type: "tip",
        title: "Cuándo no usar una comprensión",
        content:
          "Si necesitas varios contadores, distintas ramas o mensajes, el `for` clásico es más claro. Una comprensión no siempre es la mejor opción.",
      },
    },
    {
      heading: "Trazado de estado",
      subtopicId: "S04-T4-A",
      paragraphs: [
        "Cuando el resultado final sorprende, deja de mirar solo el final. Una **traza de estado** muestra cada vuelta: dato de entrada, valores después de la vuelta y decisión tomada. El valor de antes es el de la fila anterior de la tabla. Busca la primera vuelta que rompe el **invariante**, la condición que esperabas conservar. Allí suele empezar el defecto.",
        "Dibuja entre tres y cinco filas de la traza con valores concretos. Cuando el estado real se separe del esperado, inspecciona la condición y la actualización que produjeron esa primera diferencia.",
        "En las demostraciones usamos `print` para ver el estado en cada vuelta; en los ejercicios We Do, la consigna indica el formato. Más adelante estudiarás herramientas de registro; aquí el objetivo es razonar paso a paso y comprobar, sin declarar culpable de antemano al validador, al contador o al texto mostrado.",
      ],
      code: {
        language: 'python',
        title: "traza_estado.py",
        code: `montos = [10, 0, -5, 20]
total = 0
n_pos = 0
print("i | m | total | n_pos | decisión")
for i, m in enumerate(montos):
    if m > 0:
        total += m
        n_pos += 1
        decision = "suma"
    else:
        decision = "omite"
    print(f"{i} | {m} | {total} | {n_pos} | {decision}")
print("final total=", total, "n_pos=", n_pos)
`,
        output: `i | m | total | n_pos | decisión
0 | 10 | 10 | 1 | suma
1 | 0 | 10 | 1 | omite
2 | -5 | 10 | 1 | omite
3 | 20 | 30 | 2 | suma
final total= 30 n_pos= 2`,
      },
      callout: {
        type: "tip",
        title: "Traza mínima",
        content:
          "Columnas: índice, dato de entrada de la fila, contadores y acumuladores después de la vuelta, decisión. Si no puedes llenar la tabla a mano, el código es demasiado opaco.",
      },
    },
    {
      heading: "Costo lineal/cuadrático y off-by-one",
      subtopicId: "S04-T4-B",
      paragraphs: [
        "Dos programas pueden imprimir el mismo resumen y, sin embargo, no ser equivalentes. Un pase sobre n filas crece de forma **O(n)**; comparar cada fila con todas las demás crece **O(n²)**. La diferencia parece pequeña en un juguete y domina cuando el lote crece.",
        "Un error **off-by-one** ocurre cuando un índice o conteo se desvía una posición. `range(len(xs))` produce los índices válidos de 0 a n−1. Si usas `for i in range(len(xs)+1)` para acceder a `xs[i]`, añades una vuelta de más. Esa vuelta intenta acceder a `xs[len(xs)]`, que no existe, y produce `IndexError`. Elegir `>=` en vez de `>` es otro error, de **frontera o inclusividad**: en S03 viste que `edad >= 18` y `edad > 18` deciden distinto justo en el 18. Con enteros puede parecerse a un off-by-one, pero describe una regla distinta.",
        "Para el proyecto CP-N1-A: cuenta registros con un contador **O(n)**; **no** recalcules la tasa dentro de un doble bucle. Depura los índices imprimiendo `i` y `len`. `tasa_reject = n_reject / n_total` solo si `n_total > 0`; si no, reporta `None` (lote vacío) en lugar de dejar que un `ZeroDivisionError` detenga el resumen.",
      ],
      code: {
        language: 'python',
        title: "costo_off_by_one.py",
        code: `valores = [10, 20, 30]
lineal = 0
for valor in valores:
    lineal += 1

cuadratico = 0
for valor in valores:
    for otro in valores:
        cuadratico += 1

print("lineal", lineal, "cuadrático", cuadratico)
print("último índice válido", len(valores) - 1)
print("primer índice inválido", len(valores))
`,
        output: `lineal 3 cuadrático 9
último índice válido 2
primer índice inválido 3`,
      },
      callout: {
        type: "warning",
        title: "n² en resúmenes",
        content:
          "Si tu resumen de calidad anida dos for sobre todos los registros solo para contar, reescribe a un solo pase. El proyecto CP-N1-A espera un lote que se pueda procesar y ejecuciones rápidas.",
      },
    },
  ],
  iDo: {
    intro: "Hay ocho demostraciones **I Do**, una por subtema. Antes de pulsar Run, predice una línea de salida y nombra el invariante que esperas conservar. Después comprueba tu explicación, no solo los caracteres impresos. Cada demostración aporta una decisión al procesador por lotes de CP-N1-A. Si aparece `def nombre(...)`, léelo por ahora como una receta con nombre. Todos los datos son sintéticos. El `output` te permite comprobar qué debe imprimir el código.",
    steps: [
      {
        demoId: "S04-T1-A-DEMO",
        subtopicId: "S04-T1-A",
        environment: "browser-pyodide",
        description: "Recorrer lote sintético con for por valor y ver range(n)",
        preamble:
          "Predice primero el último número de `list(range(n))` cuando `n` vale 3. Luego sigue cada ficha del lote por el `for`: cada una entra como dict, se imprime y no cambia. La demostración contrasta el recorrido por **valor**, que basta para las edades, con `range(n)`, que representa posiciones 0..n−1. Si tu predicción incluye 3, localiza la frontera exclusiva antes de continuar.",
        code: {
          language: 'python',
          title: "S04-T1-A-DEMO — for_lote",
          code: `lote = [
    {"id": "C001", "edad": 30},
    {"id": "C002", "edad": 17},
    {"id": "C003", "edad": 45},
]
for reg in lote:
    print(reg["id"], "edad=", reg["edad"])
n = len(lote)
print("n=", n, "range →", list(range(n)))
`,
          output: `C001 edad= 30
C002 edad= 17
C003 edad= 45
n= 3 range → [0, 1, 2]`,
        },
        why: "Prefiere `for reg in lote` cuando solo te importa el valor: menos índices, menos errores off-by-one. Usa `range(n)` solo si el índice es imprescindible, por ejemplo, para reportes o posiciones. `range` no incluye su límite final: `range(3)` produce 0,1,2. Así evitas numerar de más al recorrer N filas del lote.",
        retrospective:
          "Prueba de comprensión: explica por qué hay tres iteraciones aunque el mayor índice sea 2. Esa separación entre cantidad e índice evita el off-by-one. Transfiérela a cualquier colección —eventos, pedidos o lecturas— antes de practicar contadores en We Do.",
      },
      {
        demoId: "S04-T1-B-DEMO",
        subtopicId: "S04-T1-B",
        environment: "browser-pyodide",
        description: "enumerate para reportar fila y zip strict para columnas",
        preamble:
          "Antes de ejecutar, separa dos predicciones: `enumerate(..., start=1)` imprimirá tres rótulos humanos, mientras que columnas de longitudes 3 y 2 deben avisar de forma visible. La línea `print(list(zip(ids, mal)))` te muestra primero lo que `zip` hace sin la comprobación. Comparar `len` antes de emparejar convierte una pérdida silenciosa en una señal auditable. Pregúntate qué registro desaparecería si usaras `zip` sin la comprobación.",
        code: {
          language: 'python',
          title: "S04-T1-B-DEMO — enumerate_zip",
          code: `ids = ["C001", "C002", "C003"]
regiones = ["Lima", "Cusco", "Arequipa"]

for i, (rid, reg) in enumerate(zip(ids, regiones), start=1):
    print(f"fila {i}: {rid} @ {reg}")
mal = ["Lima", "Cusco"]
print(list(zip(ids, mal)))
if len(ids) != len(mal):
    print("desalineado detectado")`,
          output: `fila 1: C001 @ Lima
fila 2: C002 @ Cusco
fila 3: C003 @ Arequipa
[('C001', 'Lima'), ('C002', 'Cusco')]
desalineado detectado`,
        },
        why: "`start=1` numera para humanos (“fila 1…”); el índice interno de la lista sigue siendo 0-based. Validar `len(a)==len(b)` (o `zip(..., strict=True)` en 3.10+) evita el truncamiento silencioso de `zip`, que corrompe tasas de reject cuando una columna llega incompleta. El aviso visible sustituye a la pérdida silenciosa de datos.",
        retrospective:
          "Un resultado corto puede parecer ordenado y seguir siendo falso. La evidencia correcta no es «zip funcionó», sino «demostré que las longitudes coinciden». Lleva esa regla a importaciones CSV, respuestas de API o cualquier par de columnas antes de practicar el fallo ruidoso.",
      },
      {
        demoId: "S04-T2-A-DEMO",
        subtopicId: "S04-T2-A",
        environment: "browser-pyodide",
        description: "while con centinela END sobre una lista de líneas pendientes",
        preamble:
          "Haz una traza de tres columnas —`i`, `line`, `out`— antes de pulsar Run. El buffer (la lista `buf` de líneas pendientes) contiene dos datos, `END` y una línea posterior que jamás debe entrar. La garantía de terminación combina dos hechos: `i` avanza en cada vuelta y el centinela provoca `break`. Predice el índice final y justifícalo.",
        code: {
          language: 'python',
          title: "S04-T2-A-DEMO — while_end",
          code: `buf = ["Ana|Lima", "Luis|Cusco", "END", "ignorada"]
i = 0
out = []
while i < len(buf):
    line = buf[i]
    i += 1
    if line == "END":
        break
    out.append(line)
print(out)
print("indice final", i)
`,
          output: `['Ana|Lima', 'Luis|Cusco']
indice final 3`,
        },
        why: "El centinela marca el fin del lote: `END` no se procesa y lo posterior no contamina contadores. Avanzar `i` en cada vuelta evita el bucle infinito; si la condición nunca cambia, el while no termina. El `indice final 3` es intencional: ya pasaste el END.",
        retrospective:
          "Una prueba de terminación cabe en una frase: «`i` aumenta y no puede superar la longitud; `END` puede detener antes». Si no puedes escribir una frase equivalente para tu `while`, todavía no está listo. Usa esa disciplina en reintentos, colas y lecturas de flujo.",
      },
      {
        demoId: "S04-T2-B-DEMO",
        subtopicId: "S04-T2-B",
        environment: "browser-pyodide",
        description: "continue salta vacíos; break corta en ERROR fatal",
        preamble:
          "Clasifica cada entrada antes de ejecutar: vacío = ruido recuperable; `ERROR` = condición fatal; `ok:*` = dato conservable. Ahora predice si `ok:3` aparecerá. El orden de las ramas importa: `continue` omite solo la vuelta actual, mientras `break` protege el resumen de todo lo posterior.",
        code: {
          language: 'python',
          title: "S04-T2-B-DEMO — break_continue",
          code: `lines = ["", "ok:1", "", "ok:2", "ERROR", "ok:3"]
kept = []
for ln in lines:
    if not ln:
        continue  # salta vacíos
    if ln.startswith("ERROR"):
        print("fatal, stop")
        break  # corta el lote
    kept.append(ln)
print("kept", kept)
`,
          output: `fatal, stop
kept ['ok:1', 'ok:2']`,
        },
        why: "`continue` limpia ruido (filas vacías) y sigue con la siguiente. `break` detiene el lote ante un error fatal de configuración: las filas posteriores no deben inflar contadores de éxito. Confundir ambos deja pasar basura o corta demasiado pronto. `ln.startswith(\"ERROR\")` pregunta si el texto empieza por ERROR.",
        retrospective:
          "La pregunta no es «¿qué palabra clave recuerdo?», sino «¿sigue siendo confiable continuar?». Si sí, `continue`; si no, `break`. Aplica la misma clasificación a una línea vacía, a un error del servidor y a un centinela: pueden parecer anomalías, pero no tienen la misma consecuencia. Un error del servidor llega con un código 5xx, el grupo de códigos HTTP que empieza por 5.",
      },
      {
        demoId: "S04-T3-A-DEMO",
        subtopicId: "S04-T3-A",
        environment: "browser-pyodide",
        description: "Contadores accept/reject/review y tasa con denominador",
        preamble:
          "Predice dos invariantes antes de ejecutar: la suma de `accept`, `reject` y `review` debe ser 5, y la tasa de reject debe usar esas cinco decisiones intentadas. El bucle hace un solo pase; el denominador no se negocia después de ver el resultado. Comprueba por qué 2/5 es honesto y 2/3 no lo sería: 3 serían los aceptados (2) más el revisado (1), y ese denominador dejaría fuera los rechazos. `counts[s] += 1` suma 1 al valor guardado bajo la clave `s`. Un estado que no está en `counts` va a `desconocido`; sin esa rama, se perdería en silencio mientras `n` sí lo cuenta, y la suma ya no sería `n`. La última línea de cálculo se lee así: si `n` es 0, la tasa es `None`; si no, es la división.",
        code: {
          language: 'python',
          title: "S04-T3-A-DEMO — contadores",
          code: `statuses = ["accept", "reject", "review", "accept", "reject"]
counts = {"accept": 0, "reject": 0, "review": 0, "desconocido": 0}
for s in statuses:
    if s in counts:
        counts[s] += 1
    else:
        counts["desconocido"] += 1  # un estado inesperado también se cuenta
n = len(statuses)
suma = counts["accept"] + counts["reject"] + counts["review"] + counts["desconocido"]
tasa_reject = counts["reject"] / n if n else None
print(counts)
print("suma igual a n:", suma == n)
print("n", n, "tasa_reject", tasa_reject)
`,
          output: `{'accept': 2, 'reject': 2, 'review': 1, 'desconocido': 0}
suma igual a n: True
n 5 tasa_reject 0.4`,
        },
        why: "Un solo pase O(n) llena los contadores del resumen. La tasa usa el total de registros **intentados**, no “solo accepts”. Si el lote estuviera vacío, `n` sería 0 y reportarías `None` en vez de dividir (eso lo practicas en We Do).",
        retrospective:
          "Una tasa sin población de referencia es decoración. Di en voz alta: «dos rejects entre cinco intentos». Cambia también el último estado a `\"aceptado\"`, un error de tipeo: `desconocido` sube a 1 y la suma sigue siendo `n`. Luego cambia mentalmente el lote a vacío: `None` expresa ausencia de observaciones; cero afirmaría que observaste una tasa perfecta. Esa distinción reaparece en cualquier indicador operativo.",
      },
      {
        demoId: "S04-T3-B-DEMO",
        subtopicId: "S04-T3-B",
        environment: "browser-pyodide",
        description: "Comprensiones para filtrar rejects del resumen",
        preamble:
          "Lee la comprensión como una oración: «toma el id de cada fila si su status es reject». Predice la lista resultante y conserva aparte el denominador del lote completo. Si necesitas insertar prints, excepciones o varias decisiones dentro de esa oración, ya descubriste el límite de esta forma compacta.",
        code: {
          language: 'python',
          title: "S04-T3-B-DEMO — comp_rejects",
          code: `rows = [
    {"id": "C1", "status": "accept"},
    {"id": "C2", "status": "reject"},
    {"id": "C3", "status": "reject"},
]
rejects = [r["id"] for r in rows if r["status"] == "reject"]
if len(rows) > 0:
    tasa = len(rejects) / len(rows)
else:
    tasa = None
print(rejects, "tasa", tasa)
`,
          output: `['C2', 'C3'] tasa 0.6666666666666666`,
        },
        why: "Una comprensión legible filtra sin un for largo cuando el criterio es simple. El denominador de la tasa sigue siendo `len(rows)` del lote completo. Si hay varias ramas, mensajes o cambios de contadores, vuelve al for clásico.",
        retrospective:
          "La brevedad solo ayuda cuando preserva la intención a primera lectura. Usa una comprensión para una transformación o filtro simple; vuelve al `for` cuando necesites guardar estado entre vueltas, mensajes o varias ramas. El criterio es la claridad del próximo lector, no el menor número de líneas.",
      },
      {
        demoId: "S04-T4-A-DEMO",
        subtopicId: "S04-T4-A",
        environment: "browser-pyodide",
        description: "Tabla TRACE de contador durante el lote",
        preamble:
          "Cubre el `output` y construye cuatro filas de una tabla con `i`, `flag` y `n_ok`. El invariante es sencillo: `n_ok` equivale a la cantidad de `True` observados hasta ese instante. La fila con `False` debe conservar el contador. Solo después compara tu película mental con la traza ejecutada.",
        code: {
          language: 'python',
          title: "S04-T4-A-DEMO — traza",
          code: `flags = [True, False, True, True]
n_ok = 0
print("i flag n_ok")
for i, f in enumerate(flags):
    if f:
        n_ok += 1
    print(i, f, n_ok)
print("FINAL", n_ok)
`,
          output: `i flag n_ok
0 True 1
1 False 1
2 True 2
3 True 3
FINAL 3`,
        },
        why: "La traza hace visible cuándo y por qué sube el contador. Si la tabla no cuadra con el print final, el bug está en la actualización del estado — no en “Python raro”. Es la base para depurar los resúmenes de CP-N1-A.",
        retrospective:
          "No corrijas el total final al azar: busca la primera fila donde estado esperado y estado real se separan. Allí vive el defecto. Esta técnica funciona igual para saldos, inventarios y contadores de eventos; la tabla cambia, el método permanece.",
      },
      {
        demoId: "S04-T4-B-DEMO",
        subtopicId: "S04-T4-B",
        environment: "browser-pyodide",
        description: "Detectar O(n²) ingenuo y off-by-one en range",
        preamble:
          "Antes de ejecutar, calcula los pasos para `n=4`: un recorrido visita 4 elementos; el doble recorrido visita 16 pares. Luego inspecciona `range(1, len(vals))` y predice qué valor queda invisible. Rendimiento e integridad se unen aquí: un algoritmo puede ser lento y, además, contar una población incompleta.",
        code: {
          language: 'python',
          title: "S04-T4-B-DEMO — costo_obo",
          code: `n = 4
steps_linear = 0
for _ in range(n):
    steps_linear += 1
steps_quad = 0
for _ in range(n):
    for __ in range(n):
        steps_quad += 1
print("linear", steps_linear, "quad", steps_quad)
vals = [10, 20, 30]
skipped_first = []
for i in range(1, len(vals)):  # omite el índice 0: el primer registro queda fuera
    skipped_first.append(vals[i])
print("skipped_first", skipped_first)
`,
          output: `linear 4 quad 16
skipped_first [20, 30]`,
        },
        why: "Con n=4 ves 4 pasos lineales frente a 16 cuadráticos: el doble for no es “más rigor”, es más costo. `range(1, len(vals))` omite el índice 0: es un off-by-one que deja el primer registro fuera del resumen. El nombre `_` indica que el valor de la vuelta no se usa. Prefiere un solo pase O(n) para tasas.",
        retrospective:
          "Pregunta primero qué relación exige el problema. Contar rechazos requiere mirar cada fila una vez; comparar cada fila con todas las demás sería otro problema. Y si solo necesitas el valor, elimina el índice: `for x in xs` borra de raíz una familia completa de off-by-one.",
      },
    ],
  },
  weDo: {
    intro: "En cada subtema resuelves tres ejercicios: primero uno guiado, luego uno independiente y al final uno de transferencia. Antes de editar, predice el fallo. Después de corregirlo, explica qué invariante recuperaste y prueba un caso límite. Son 24 ejercicios, no una carrera. Trabaja un trío por vez y usa las pistas de menor a mayor ayuda. El `output` sirve para comprobar el resultado y todos los datos son sintéticos.",
    steps: [
      {
        subtopicId: "S04-T1-A",
        kind: "guided",
        title: "Imprimir regiones y range(3)",
        preamble:
          "- **Contexto:** un equipo internacional recibe filas de distintas oficinas y, a veces, necesita numerar posiciones con `range`.\n- **Meta:** practicar `for` por valor y ver el stop exclusivo de `range`.\n- **Éxito:** tres líneas `Quito` / `Bogotá` / `Madrid` y luego `[0, 1, 2]`.\n- **Límites:** un for simple sin índices manuales; no mutes `regiones`; no dejes el `print('ok', True)` del starter.",
        id: "S04-T1-A-E1",
        instruction:
          "1. Revisa el starter: el for de regiones ya está bien.\n2. El DEFECT es no imprimir `list(range(3))` (hay un `print('ok', True)` de relleno).\n3. Sustituye ese print por `print(list(range(3)))`.\n4. Ejecuta y compara con la salida esperada (sin texto extra).",
        hint: "El for sobre regiones ya imprime bien; el problema está en el print final de relleno.",
        hints: [
          "El for sobre regiones ya imprime bien; el problema está en el print final de relleno.",
          "El stop de range es exclusivo: con 3 posiciones debes ver 0, 1 y 2 — no 1..3. Sustituye solo el print de relleno.",
        ],
        edgeCases: ["range stop exclusivo"],
        tests: "Quito / Bogotá / Madrid + [0,1,2]",
        feedback:
          "El for de regiones ya estaba bien: el fallo era el print de relleno. Si tu salida termina en `[0, 1, 2]` y no en `ok True`, cerraste el contrato del stop exclusivo.",
        retrospective:
          "Compara `list(range(3))` con `list(range(1, 4))`: ambas listas tienen tres valores, pero representan fronteras distintas. Explica cuál usarías para posiciones internas y cuál para rótulos humanos. Luego traslada esa elección a un lote de tamaño cero: el recorrido debe producir cero filas sin tratamiento especial.",
        starterCode: {
          language: 'python',
          title: "for_regiones.py",
          code: `# CASO-LIM-004 · for sobre lista
# DEFECT: no imprime range(3)
regiones = ["Quito", "Bogotá", "Madrid"]
for r in regiones:
    print(r)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "for_regiones.py",
          code: `regiones = ["Quito", "Bogotá", "Madrid"]
for r in regiones:
    print(r)
print(list(range(3)))`,
          output: `Quito
Bogotá
Madrid
[0, 1, 2]`,
        },
      },
      {
        subtopicId: "S04-T1-A",
        kind: "independent",
        title: "Contar adultos con un recorrido explícito",
        preamble:
          "- **Contexto:** en el resumen de un lote necesitas tasas por condición, no solo listar filas.\n- **Meta:** practicar un contador manual: el `for` recorre las edades y el contador sube solo cuando una cumple la condición.\n- **Éxito:** imprimes un solo entero; con `edades = [30, 17, 45, 22, 18]` el valor es `4`, porque el 18 cuenta.\n- **Límites:** resuélvelo con el `for` mostrado; conserva la lista; la frontera `>= 18` es inclusiva.",
        id: "S04-T1-A-E2",
        instruction:
          "1. El starter cuenta *todas* las edades (DEFECT).\n2. Dentro del for, incrementa solo si `e >= 18`.\n3. Imprime únicamente el contador (sin `ok True`).",
        hint: "Inicializa n=0; dentro del for decide con if antes de incrementar.",
        hints: [
          "Inicializa n=0; dentro del for decide con if antes de incrementar.",
          "Frontera inclusiva: 18 cuenta. Esperado: 4 (30, 45, 22, 18).",
        ],
        edgeCases: ["frontera 18 inclusiva"],
        tests: "assert n == 4",
        feedback:
          "El contador manual en un pase entrena el mismo hábito que `n_accept`/`n_reject` del resumen. Sin la condición, cuentas el tamaño de la lista y la tasa miente.",
        retrospective:
          "El contador debe subir por un evento definido, no por cada vuelta sin más. Cambia `>= 18` por `> 18`, predice el resultado y ejecuta: sale 3, porque el 18 deja de contar. Esa única frontera puede alterar una métrica de negocio. Describe también qué ocurre con una lista vacía.",
        starterCode: {
          language: 'python',
          title: "contar_mayores.py",
          code: `# CASO-LIM-004 · contar >=18
# DEFECT: cuenta todos
edades = [30, 17, 45, 22, 18]
n = 0
for e in edades:
    n += 1
print(n)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "contar_mayores.py",
          code: `edades = [30, 17, 45, 22, 18]
n = 0
for e in edades:
    if e >= 18:
        n += 1
print(n)`,
          output: `4`,
        },
      },
      {
        subtopicId: "S04-T1-A",
        kind: "transfer",
        title: "Reportar ids con monto positivo",
        preamble:
          "- **Contexto:** en auditoría de intake a veces reportas solo filas con monto usable, sin borrar el raw del lote.\n- **Meta:** filtrar al *imprimir* con `for` + `if` sobre dicts (misma lógica de T1, nueva superficie).\n- **Éxito:** líneas `C1` y `C4`; luego `n_original 4` (lista intacta).\n- **Límites:** no mutes `lote`; no imprimas montos 0 ni negativos; resuélvelo con `for` e `if`, sin una comprensión de lista.",
        id: "S04-T1-A-E3",
        instruction:
          "1. El starter imprime todos los ids y montos (DEFECT).\n2. Imprime solo `reg[\"id\"]` cuando `reg[\"monto\"] > 0`.\n3. Al final imprime `n_original` con `len(lote)` para demostrar que no mutaste.",
        hint: "Filtra con if sobre reg['monto']; no borres elementos de la lista.",
        hints: [
          "Filtra con if sobre reg['monto']; no borres elementos de la lista.",
          "0 y negativos fuera. Al final: print(\"n_original\", len(lote)).",
        ],
        edgeCases: ["monto 0 excluido", "lista no mutada"],
        tests: "C1 y C4; len 4",
        feedback:
          "Si imprimiste C2 o C3, el filtro `> 0` no se aplicó. Si no ves `n_original 4`, no demostraste que el lote quedó intacto — el reporte y el almacenamiento no son el mismo acto.",
        retrospective:
          "Filtrar una vista y modificar la fuente son operaciones distintas. La línea `n_original 4` funciona como evidencia de que el lote sobrevivió intacto. Piensa en una auditoría posterior: ¿qué explicación perderías si borrases los registros con cero o negativo en vez de conservarlos y decidir qué mostrar?",
        starterCode: {
          language: 'python',
          title: "filtrar_montos.py",
          code: `# CASO-LIM-004 · filtrar montos >0
# DEFECT: incluye 0 y negativos
lote = [{"id": "C1", "monto": 10}, {"id": "C2", "monto": 0}, {"id": "C3", "monto": -2}, {"id": "C4", "monto": 5}]
for reg in lote:
    print(reg["id"], reg["monto"])
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "filtrar_montos.py",
          code: `lote = [{"id": "C1", "monto": 10}, {"id": "C2", "monto": 0}, {"id": "C3", "monto": -2}, {"id": "C4", "monto": 5}]
for reg in lote:
    if reg["monto"] > 0:
        print(reg["id"])
print("n_original", len(lote))`,
          output: `C1
C4
n_original 4`,
        },
      },
      {
        subtopicId: "S04-T1-B",
        kind: "guided",
        title: "Numerar filas con enumerate(start=1)",
        preamble:
          "- **Contexto:** al diagnosticar un reject, el humano lee “fila 1”, no “índice 0”.\n- **Meta:** usar `enumerate` con `start=1` sin armar el índice a mano.\n- **Éxito:** exactamente `fila 1: A`, `fila 2: B`, `fila 3: C`.\n- **Límites:** no uses `range(len(ids))`; no dejes `start` en 0.",
        id: "S04-T1-B-E1",
        instruction:
          "1. El starter usa `enumerate(ids)` sin `start` (DEFECT → fila 0).\n2. Cambia a `enumerate(ids, start=1)`.\n3. Mantén el f-string `fila {i}: {x}`; quita el print de relleno.",
        hint: "enumerate acepta un segundo argumento start; por defecto es 0.",
        hints: [
          "enumerate acepta un segundo argumento start; por defecto es 0.",
          "Pasa el start humano en el segundo argumento; quita el print de relleno al final.",
        ],
        edgeCases: ["start=1"],
        tests: "fila 1..3",
        feedback:
          "Si ves `fila 0:`, el `start` no se pasó (default 0). Con `start=1` las tres líneas deben ser `fila 1: A` … `fila 3: C`, sin relleno.",
        retrospective:
          "Un rótulo para personas puede empezar en 1 sin cambiar la posición real de la lista. Explica por qué «fila 2» puede corresponder al índice 1 y qué error aparecería si reutilizaras ese rótulo para acceder a `ids[i]`. La presentación y el almacenamiento no comparten necesariamente la misma numeración.",
        starterCode: {
          language: 'python',
          title: "enumerate_filas.py",
          code: `# CASO-LIM-004 · enumerate start=1
# DEFECT: start=0
ids = ["A", "B", "C"]
for i, x in enumerate(ids):
    print(f"fila {i}: {x}")
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "enumerate_filas.py",
          code: `ids = ["A", "B", "C"]
for i, x in enumerate(ids, start=1):
    print(f"fila {i}: {x}")`,
          output: `fila 1: A
fila 2: B
fila 3: C`,
        },
      },
      {
        subtopicId: "S04-T1-B",
        kind: "independent",
        title: "Emparejar columnas con zip (y ver el silencio)",
        preamble:
          "- **Contexto:** nombres y edades de un intake deben ir en paralelo, no en producto cartesiano.\n- **Meta:** emparejar con `zip` y observar el truncamiento silencioso al acortar una columna.\n- **Éxito:** `Ana=30`, `Luis=25`, `María=40` y luego `zip corto [('Ana', 30)]`.\n- **Límites:** un solo for sobre `zip`; no bucles anidados; aquí solo *observas* el silencio (en código real validarías `len`).",
        id: "S04-T1-B-E2",
        instruction:
          "1. El starter anida dos fors (DEFECT: 9 líneas basura).\n2. Recorre `zip(nombres, edades)` e imprime `nombre=edad`.\n3. Imprime `zip corto` con `list(zip(nombres, edades[:1]))` para ver la pérdida; `edades[:1]` toma solo el primer elemento de la lista.",
        hint: "zip empareja en paralelo y se detiene en la secuencia más corta.",
        hints: [
          "zip empareja en paralelo y se detiene en la secuencia más corta.",
          "Tras los 3 pares, imprime zip corto con edades recortadas a un elemento.",
        ],
        edgeCases: ["truncamiento silencioso"],
        tests: "3 pares + 1 par en zip corto",
        feedback:
          "Bucles anidados multiplican pares (9 líneas); `zip` alinea en paralelo. Si viste `zip corto` con un solo par, ya sentiste el truncamiento silencioso que miente resúmenes.",
        retrospective:
          "El doble `for` crea combinaciones; `zip` crea pares posicionales. Sin embargo, un `zip` corto puede ocultar justo la fila problemática y mejorar artificialmente una tasa. Formula el control previo que convertiría esa omisión silenciosa en un error visible.",
        starterCode: {
          language: 'python',
          title: "zip_columnas.py",
          code: `# CASO-LIM-004 · zip nombres edades
# DEFECT: nested loops (producto cartesiano)
nombres = ["Ana", "Luis", "María"]
edades = [30, 25, 40]
for n in nombres:
    for e in edades:
        print(f"{n}={e}")
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "zip_columnas.py",
          code: `nombres = ["Ana", "Luis", "María"]
edades = [30, 25, 40]
for n, e in zip(nombres, edades):
    print(f"{n}={e}")
print("zip corto", list(zip(nombres, edades[:1])))`,
          output: `Ana=30
Luis=25
María=40
zip corto [('Ana', 30)]`,
        },
      },
      {
        subtopicId: "S04-T1-B",
        kind: "transfer",
        title: "Comprobar longitudes antes de emparejar",
        preamble:
          "- **Contexto:** al comprobar la calidad de dos columnas, una diferencia de longitud debe producir un aviso visible, no una pérdida silenciosa.\n- **Meta:** comprobar las longitudes antes de emparejar. `zip(..., strict=True)` hace una comprobación parecida, pero solo avisa al llegar al final y con un error.\n- **Éxito:** imprime `DESALINEADO`, `OK` y `DESALINEADO`, una línea por par.\n- **Límites:** usa `len`, `if` y `else` en cada par; imprime `DESALINEADO` cuando `len(a) != len(b)` y `OK` en otro caso. No hace falta lanzar errores: las excepciones llegan en S09.",
        id: "S04-T1-B-E3",
        instruction:
          "1. Compara `len(a)` con `len(b)` antes de emparejar: si difieren, imprime `DESALINEADO`; si no, `OK`.\n2. Primer par, longitudes 3 y 2: debe salir `DESALINEADO`.\n3. Segundo par, longitudes 2 y 2: debe salir `OK`.\n4. Tercer par, longitudes 2 y 3: debe salir `DESALINEADO`. Este par detecta una comparación que solo mira si `a` es más larga.",
        hint: "Compara len(a) y len(b) antes de emparejar; si difieren, imprime DESALINEADO.",
        hints: [
          "Compara len(a) y len(b) antes de emparejar; si difieren, imprime DESALINEADO.",
          "Son tres comprobaciones iguales seguidas; cada una decide con if y else según sus propias longitudes.",
        ],
        edgeCases: ["strict alignment"],
        tests: "DESALINEADO / OK / DESALINEADO (tres líneas)",
        feedback:
          "Si la salida es una lista de pares, la comprobación de longitudes no va antes del emparejamiento. Si el tercer par imprime `OK`, tu comparación solo detecta cuando `a` es más larga; usa `!=`, que detecta la diferencia en las dos direcciones.",
        retrospective:
          "Aquí fallar pronto es una forma de cuidar los datos. Si tres ids llegan con dos edades, no existe un emparejamiento total que puedas defender. Explica por qué un aviso visible conserva más verdad que una lista de dos pares aparentemente correctos, y dónde pondrías esta comprobación en una importación real.",
        starterCode: {
          language: 'python',
          title: "longitudes_antes_de_zip.py",
          code: `# CASO-LIM-004 · comprobar longitudes antes de emparejar
a = [1, 2, 3]
b = [10, 20]
# DEFECT: empareja sin comprobar longitudes; zip calla la fila sobrante
print(list(zip(a, b)))
`,
        },
        solutionCode: {
          language: 'python',
          title: "longitudes_antes_de_zip.py",
          code: `a = [1, 2, 3]
b = [10, 20]
if len(a) != len(b):
    print("DESALINEADO")
else:
    print("OK")
a = [1, 2]
b = [3, 4]
if len(a) != len(b):
    print("DESALINEADO")
else:
    print("OK")
a = [1, 2]
b = [10, 20, 30]
if len(a) != len(b):
    print("DESALINEADO")
else:
    print("OK")`,
          output: `DESALINEADO
OK
DESALINEADO`,
        },
      },
      {
        subtopicId: "S04-T2-A",
        kind: "guided",
        title: "While hasta centinela vacío",
        preamble:
          "- **Contexto:** un archivo de intake a veces trae basura *después* de una línea en blanco que marca fin de lote.\n- **Meta:** con `while` e índice, cortar en string vacío **sin incluirlo**.\n- **Éxito:** imprime `['r1', 'r2']` (sin `r3`).\n- **Límites:** el blank es centinela → `break`, no `continue`; avanza `i` siempre.",
        id: "S04-T2-A-E1",
        instruction:
          "1. El starter hace `continue` en blank (DEFECT: sigue y se come `r3`).\n2. Cambia a `break` cuando `line == \"\"`.\n3. Imprime solo `out`.",
        hint: "continue salta la fila y sigue; break cierra el lote. Aquí el blank es fin, no basura intermitente.",
        hints: [
          "continue salta la fila y sigue; break cierra el lote. Aquí el blank es fin, no basura intermitente.",
          "Resultado: ['r1','r2']; r3 queda fuera porque el centinela cortó.",
        ],
        edgeCases: ["centinela vacío"],
        tests: "['r1','r2']",
        feedback:
          "Si tu lista incluye `r3`, usaste `continue` (saltas el blank y sigues). Con `break` en `\"\"` el centinela cierra el lote y la basura posterior no entra.",
        retrospective:
          "La misma cadena vacía puede significar ruido o fin de lote según el contrato. En este ejercicio es centinela: usar `continue` incluiría `r3` y rompería el límite del batch. Escribe una frase de contrato que permita a otro programador decidir entre ambas palabras clave sin mirar la solución.",
        starterCode: {
          language: 'python',
          title: "while_vacio.py",
          code: `# CASO-LIM-004 · while break en blank
# DEFECT: continue en blank (no corta)
lines = ["r1", "r2", "", "r3"]
i = 0
out = []
while i < len(lines):
    line = lines[i]
    i += 1
    if line == "":
        continue
    out.append(line)
print(out)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "while_vacio.py",
          code: `lines = ["r1", "r2", "", "r3"]
i = 0
out = []
while i < len(lines):
    line = lines[i]
    i += 1
    if line == "":
        break
    out.append(line)
print(out)`,
          output: `['r1', 'r2']`,
        },
      },
      {
        subtopicId: "S04-T2-A",
        kind: "independent",
        title: "Reintentos con tope MAX",
        preamble:
          "- **Contexto:** un reintento de red o de parseo no puede colgarse: siempre hay cota superior.\n- **Meta:** usar `while intentos < MAX`; `intentos` sube en cada vuelta y acerca el bucle a su salida.\n- **Éxito:** `intento 1`, `intento 2`, `intento 3`, luego `done 3`.\n- **Límites:** incrementa *dentro* del while; no pongas `while True` aquí; no omitas los prints por intento.",
        id: "S04-T2-A-E2",
        instruction:
          "1. El starter ya incrementa y imprime `done`, pero no reporta cada intento (DEFECT).\n2. Dentro del while, tras `intentos += 1`, imprime `f\"intento {intentos}\"`.\n3. Mantén `print(\"done\", intentos)` al salir.",
        hint: "Una variable es un nombre que conserva un valor; aquí `intentos` es la variable de control porque cambia en cada vuelta y acerca la condición a su salida.",
        hints: [
          "intentos += 1 dentro del while es la variable de control que evita el infinito.",
          "Tras cada incremento, imprime el número de intento con f-string; al salir, done.",
        ],
        edgeCases: ["variable de control"],
        tests: "3 intentos + done 3",
        feedback:
          "Si solo ves `done 3` sin `intento 1..3`, el contador sube pero no reportas cada vuelta. El f-string va **dentro** del while, tras el incremento.",
        retrospective:
          "Demuestra la terminación: `intentos` empieza en 0, aumenta en uno y `MAX` vale 3. Si mueves el incremento fuera, la condición nunca cambia durante el bucle. En un sistema real, añade además tiempo límite y registro de intentos; una cota numérica no explica por sí sola por qué falló el servicio.",
        starterCode: {
          language: 'python',
          title: "while_reintentos.py",
          code: `# CASO-LIM-004 · reintentos while
# DEFECT: no imprime intentos
intentos = 0
MAX = 3
while intentos < MAX:
    intentos += 1
print("done", intentos)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "while_reintentos.py",
          code: `intentos = 0
MAX = 3
while intentos < MAX:
    intentos += 1
    print(f"intento {intentos}")
print("done", intentos)`,
          output: `intento 1
intento 2
intento 3
done 3`,
        },
      },
      {
        subtopicId: "S04-T2-A",
        kind: "transfer",
        title: "Cola con pause y break",
        preamble:
          "- **Contexto:** un worker saca jobs de una cola hasta una condición de negocio (pausa), no hasta vaciar siempre.\n- **Meta:** `while cola` + `pop(0)` + `break` condicional, dejando el resto visible.\n- **Éxito:** `job1`, `job2`, `PAUSE`, `rest ['job3']`.\n- **Límites:** no uses `for` sobre una copia si practicas while; no vacíes la cola tras el break.",
        id: "S04-T2-A-E3",
        instruction:
          "1. El starter imprime jobs y hace break en `job2`, pero no imprime `PAUSE` ni la cola restante (DEFECT parcial).\n2. Tras detectar `job2`, imprime `PAUSE` y `break`.\n3. Fuera del while, un solo print: `print(\"rest\", cola)` (debe quedar `['job3']`).",
        hint: "while cola: saca con pop(0), que quita el primer elemento de la lista y lo devuelve; el break deja el resto en la lista.",
        hints: [
          "while cola: saca con pop(0), que quita el primer elemento de la lista y lo devuelve; el break deja el resto en la lista.",
          "Un solo print al final: print(\"rest\", cola) — debe quedar ['job3'].",
        ],
        edgeCases: ["break deja resto"],
        tests: "job1 job2 PAUSE rest [job3]",
        feedback:
          "Si falta `PAUSE` o `rest ['job3']`, el break cortó sin reportar. Un print al final con la cola residual cierra el contrato de auditoría.",
        retrospective:
          "Detener una cola no equivale a perderla: el trabajo residual debe quedar visible y auditable. Predice qué jobs se procesarían si `PAUSE` usara `continue`; después explica por qué ese comportamiento incumple el contrato aunque el programa termine sin excepción.",
        starterCode: {
          language: 'python',
          title: "while_cola.py",
          code: `# CASO-LIM-004 · cola con pause
# DEFECT: no imprime PAUSE
cola = ["job1", "job2", "job3"]
while cola:
    job = cola.pop(0)
    print(job)
    if job == "job2":
        break
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "while_cola.py",
          code: `cola = ["job1", "job2", "job3"]
while cola:
    job = cola.pop(0)
    print(job)
    if job == "job2":
        print("PAUSE")
        break
print("rest", cola)`,
          output: `job1
job2
PAUSE
rest ['job3']`,
        },
      },
      {
        subtopicId: "S04-T2-B",
        kind: "guided",
        title: "Saltar vacíos con continue",
        preamble:
          "- **Contexto:** archivos de intake traen filas en blanco o solo espacios que no son regiones.\n- **Meta:** filtrar con `continue` cuando `not x.strip()`.\n- **Éxito:** dos líneas, una por cada región no vacía.\n- **Límites:** no uses `break` (no es fin de lote, solo basura); no mutes `raw`.",
        id: "S04-T2-B-E1",
        instruction:
          "1. El starter imprime también blanks (DEFECT).\n2. Si `not x.strip()`, `continue`.\n3. Si no, `print(x)`.",
        hint: "strip quita espacios; si el resultado es vacío, salta con continue.",
        hints: [
          "strip quita espacios; si el resultado es vacío, salta con continue.",
          "Deben quedar solo dos líneas de región real; break aquí cerraría el lote por error.",
        ],
        edgeCases: ["whitespace only"],
        tests: "Lima / Cusco (dos líneas)",
        feedback:
          "Si aún imprime líneas en blanco, falta el `if not x.strip(): continue` **antes** del print. `break` aquí cerraría el lote por error.",
        retrospective:
          "`\"  \"` es una cadena que Python evalúa como verdadera (truthy) y, aun así, está vacía para el negocio. `strip()` traduce esa diferencia de representación. Contrasta este caso recuperable con un centinela: ambos pueden parecer blancos, pero uno se salta y el otro detiene según el contrato de entrada.",
        starterCode: {
          language: 'python',
          title: "continue_vacios.py",
          code: `# CASO-LIM-004 · continue blanks
# DEFECT: imprime blanks
raw = ["  ", "Lima", "", "Cusco"]
for x in raw:
    print(x)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "continue_vacios.py",
          code: `raw = ["  ", "Lima", "", "Cusco"]
for x in raw:
    if not x.strip():
        continue
    print(x)`,
          output: `Lima
Cusco`,
        },
      },
      {
        subtopicId: "S04-T2-B",
        kind: "independent",
        title: "Cortar el lote en error fatal (5xx)",
        preamble:
          "- **Contexto:** un 5xx de configuración no es “otra fila más”: debe detener el procesamiento del lote.\n- **Meta:** `break` en `code >= 500`, contar solo los `ok` previos.\n- **Éxito:** `ok`, `ok`, `STOP`, `n_ok 2` (el 200 final no se procesa).\n- **Límites:** no solo imprimas error y sigas; no cuentes el 500 como ok.",
        id: "S04-T2-B-E2",
        instruction:
          "1. El starter imprime `ERR` y sigue (DEFECT: no break; el último 200 se cuenta).\n2. Si `c >= 500`: imprime `STOP`, `break`.\n3. Si no: imprime `ok` e incrementa `n_ok`.\n4. Al final imprime `n_ok` con etiqueta.",
        hint: "break no procesa el 200 final; el 500 no es un ok.",
        hints: [
          "break no procesa el 200 final; el 500 no es un ok.",
          "Salida esperada: ok, ok, STOP, n_ok 2.",
        ],
        edgeCases: ["break corta el lote"],
        tests: "ok ok STOP n_ok 2",
        feedback:
          "Si procesas el 200 final, no hubo `break`. Si imprimiste `ERR` en vez de `STOP`, el contrato de salida no cuadra aunque el conteo sea 2.",
        retrospective:
          "El 500 no es una fila rechazada: indica que ya no puedes confiar en el proceso. Por eso ni él ni el 200 posterior cuentan como éxito. Explica qué evidencia necesitarías para cambiar ese `break` por reintento; sin ese contrato adicional, continuar sería fingir disponibilidad.",
        starterCode: {
          language: 'python',
          title: "break_fatal.py",
          code: `# CASO-LIM-004 · break en 5xx
# DEFECT: no break
codes = [200, 200, 500, 200]
n_ok = 0
for c in codes:
    if c >= 500:
        print("ERR")
    else:
        print("ok")
        n_ok += 1
print(n_ok)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "break_fatal.py",
          code: `codes = [200, 200, 500, 200]
n_ok = 0
for c in codes:
    if c >= 500:
        print("STOP")
        break
    print("ok")
    n_ok += 1
print("n_ok", n_ok)`,
          output: `ok
ok
STOP
n_ok 2`,
        },
      },
      {
        subtopicId: "S04-T2-B",
        kind: "transfer",
        title: "while True con END y salvaguarda",
        preamble:
          "- **Contexto:** a veces el patrón natural es `while True` + break; es legítimo solo si la salida es obvia y hay red de seguridad.\n- **Meta:** leer el buffer con un índice, hacer `break` en `END` y conservar la salvaguarda, que corta si el índice llega al final de la lista o a `MAX_VUELTAS`.\n- **Éxito:** imprime `['a', 'b']` (sin `END`).\n- **Límites:** no proceses END como dato; no quites la salvaguarda; avanza `i` siempre.",
        id: "S04-T2-B-E3",
        instruction:
          "1. El starter agrega todo al `out`, incluido END (DEFECT).\n2. Tras leer `item`, si es `END` haz `break` *antes* de append.\n3. Mantén la salvaguarda `if i >= len(buf) or i >= MAX_VUELTAS:`; sin ella, un buffer sin `END` leería fuera de la lista.",
        hint: "while True es aceptable si el break del centinela y la salvaguarda están claros.",
        hints: [
          "while True es aceptable si el break del centinela y la salvaguarda están claros.",
          "No proceses END como dato: break antes del append.",
        ],
        edgeCases: ["while True + break + max"],
        tests: "['a','b']",
        feedback:
          "Si `out` incluye `END`, el break llegó tarde (o no llegó). El centinela se chequea **antes** del append; la salvaguarda se mantiene intacta. Si ves `salvaguarda: se acabó el buffer sin cortar en END`, el bucle leyó todo sin detenerse en el centinela.",
        retrospective:
          "`while True` no es una promesa de infinito si la salida es visible, alcanzable y testeada. Señala aquí el `break` de negocio y el límite de seguridad; luego imagina que falta cada uno por separado. Para una lista ya materializada, explica por qué `for` expresaría mejor la intención.",
        starterCode: {
          language: 'python',
          title: "while_true_guard.py",
          code: `# CASO-LIM-004 · while True + END
# BUG intencional: no rompe en END
buf = ["a", "b", "END"]
MAX_VUELTAS = 10
i = 0
out = []
while True:
    if i >= len(buf) or i >= MAX_VUELTAS:
        print("salvaguarda: se acabó el buffer sin cortar en END")
        break
    item = buf[i]
    i += 1
    out.append(item)
print(out)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "while_true_guard.py",
          code: `buf = ["a", "b", "END"]
MAX_VUELTAS = 10
i = 0
out = []
while True:
    if i >= len(buf) or i >= MAX_VUELTAS:
        print("salvaguarda: se acabó el buffer sin cortar en END")
        break
    item = buf[i]
    i += 1
    if item == "END":
        break
    out.append(item)
print(out)`,
          output: `['a', 'b']`,
        },
      },
      {
        subtopicId: "S04-T3-A",
        kind: "guided",
        title: "Contadores accept/reject/total en un pase",
        preamble:
          "- **Contexto:** el resumen del lote necesita tres números honestos: accept, reject y total intentado.\n- **Meta:** incrementar contadores en un solo `for` O(n).\n- **Éxito:** imprime `2 1 3` (accept, reject, total).\n- **Límites:** `n_total` sube en *cada* fila, no solo en accept; no uses comprensiones aquí.",
        id: "S04-T3-A-E1",
        instruction:
          "1. El starter no toca `n_total` (DEFECT → imprime 0 al final).\n2. Al inicio de cada iteración (o al final simétrico), `n_total += 1`.\n3. Mantén los if de accept/reject; imprime los tres en ese orden.",
        hint: "n_total debe subir por cada fila del lote, no solo cuando hay accept.",
        hints: [
          "n_total debe subir por cada fila del lote, no solo cuando hay accept.",
          "Esperado: 2 accept, 1 reject, total 3.",
        ],
        edgeCases: ["un pase"],
        tests: "2 1 3",
        feedback:
          "Si al final ves `2 1 0`, accept/reject van bien pero `n_total` nunca subió. El `+= 1` de total va en **cada** iteración, no solo en accept.",
        retrospective:
          "Comprueba el invariante `n_accept + n_reject == n_total` para este fixture (los datos fijos de prueba con los que corres el ejercicio). Si olvidas la rama reject, el programa aún imprime números, pero ya no puede explicar el lote. Añade mentalmente un status review y decide si el invariante debe ampliarse o si review queda fuera por contrato.",
        starterCode: {
          language: 'python',
          title: "contadores_base.py",
          code: `# CASO-LIM-004 · conteo accept/reject
# DEFECT: no incrementa n_total bien
sts = ["accept", "reject", "accept"]
n_accept = n_reject = n_total = 0
for s in sts:
    if s == "accept":
        n_accept += 1
    elif s == "reject":
        n_reject += 1
print(n_accept, n_reject, n_total)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "contadores_base.py",
          code: `sts = ["accept", "reject", "accept"]
n_accept = n_reject = n_total = 0
for s in sts:
    n_total += 1
    if s == "accept":
        n_accept += 1
    elif s == "reject":
        n_reject += 1
print(n_accept, n_reject, n_total)`,
          output: `2 1 3`,
        },
      },
      {
        subtopicId: "S04-T3-A",
        kind: "independent",
        title: "Tasa de reject sin división por cero",
        preamble:
          "- **Contexto:** un lote vacío no es tasa 0 automática ni crash: se reporta `None`.\n- **Meta:** `tasa_reject = n_reject / n_total` solo si `n_total > 0`.\n- **Éxito:** con `[\"accept\",\"reject\",\"accept\",\"review\"]` imprime `0.25`; con `[]` imprime `None`.\n- **Límites:** cuenta **reject**, no accept; no dejes que `[]` lance `ZeroDivisionError`.",
        id: "S04-T3-A-E2",
        instruction:
          "1. El starter divide siempre y además cuenta accepts como si fueran rejects (DEFECT doble).\n2. Si `n_total == 0`, deja la tasa en `None`.\n3. Si no, cuenta `status == \"reject\"` y divide.\n4. Imprime `round(..., 4)` del primer caso y la tasa del lote vacío.",
        hint: "Si n_total es 0, asigna None a la tasa; si no, divide n_reject / n_total.",
        hints: [
          "Si n_total es 0, asigna None a la tasa; si no, divide n_reject / n_total.",
          "Cuenta status == \"reject\" (no accept) y divide entre las cuatro filas, también la review. Primera tasa redondeada a 4 decimales: 0.25.",
        ],
        edgeCases: ["división por cero"],
        tests: "0.25 y None",
        feedback:
          "Si el vacío crashea, faltó el guard `n_total == 0 → None`. Si la primera tasa es `0.5`, contaste accept en vez de reject: el numerador es **reject**. Si sale `0.3333`, dividiste entre accept y reject y dejaste fuera la fila review: el denominador son las cuatro filas intentadas.",
        retrospective:
          "Distingue dos hechos: cero rejects observados y ninguna observación. El primero puede producir `0.0`; el segundo produce `None`. Esa diferencia evita que un lote vacío parezca perfecto. Explica qué texto mostraría una interfaz para cada caso sin borrar la distinción del dato.",
                starterCode: {
          language: 'python',
          title: "tasa_segura.py",
          code: `# CASO-LIM-004 · tasa_reject
sts = ["accept", "reject", "accept", "review"]
# BUG intencional: cuenta accept como reject y no protege el lote vacío
n_total = len(sts)
n_reject = 0
for status in sts:
    if status == "accept":
        n_reject += 1
print(round(n_reject / n_total, 4))
vacio = []
print(n_reject / len(vacio))
`,
        },
        solutionCode: {
          language: 'python',
          title: "tasa_segura.py",
          code: `sts = ["accept", "reject", "accept", "review"]
n_total = len(sts)
n_reject = 0
for status in sts:
    if status == "reject":
        n_reject += 1
if n_total == 0:
    tasa = None
else:
    tasa = n_reject / n_total
print(round(tasa, 4))
vacio = []
n_total = len(vacio)
n_reject = 0
if n_total == 0:
    tasa_vacia = None
else:
    tasa_vacia = n_reject / n_total
print(tasa_vacia)`,
          output: `0.25
None`,
        },
      },
      {
        subtopicId: "S04-T3-A",
        kind: "transfer",
        title: "Primer review con búsqueda y break",
        preamble:
          "- **Contexto:** en triaje de calidad a veces basta el *primer* registro en review, no el catálogo completo.\n- **Meta:** búsqueda lineal con `enumerate` + `break`, sin `.index()`. `lista.index(valor)` busca un valor y falla con `ValueError` si no lo encuentra; tu bucle devuelve `-1` en ese caso.\n- **Éxito:** imprime `1 C2` (índice e id); si no hubiera review, `-1`.\n- **Límites:** no uses `.index()`; no sigas el bucle tras el primer match; no busques `accept`.",
        id: "S04-T3-A-E3",
        instruction:
          "1. El starter busca `accept` y solo imprime el índice (DEFECT).\n2. Cambia la condición a `status == \"review\"`.\n3. Si `idx == -1` imprime `-1`; si no, imprime índice e `id`.",
        hint: "Recorre con enumerate; al primer review guarda el índice y break.",
        hints: [
          "Recorre con enumerate; al primer review guarda el índice y break.",
          "No uses .index(); imprime índice e id (esperado: 1 C2).",
        ],
        edgeCases: ["primer match", "break"],
        tests: "1 C2",
        feedback:
          "Si imprimiste índice de `accept` o solo un número sin id, la condición o el print final no cuadra. Esperado: `1 C2` tras el primer `review` con break.",
        retrospective:
          "La búsqueda pide el **primer** review, así que continuar después de C2 gasta trabajo y puede reemplazar la evidencia correcta. Cambia el fixture a uno sin review y predice `-1`: un valor centinela explícito es preferible a una excepción accidental de `.index()`.",
        starterCode: {
          language: 'python',
          title: "buscar_review.py",
          code: `# CASO-LIM-004 · primer review index
# DEFECT: busca accept
rows = [{"id": "C1", "status": "accept"}, {"id": "C2", "status": "review"}, {"id": "C3", "status": "review"}]
idx = -1
for i, r in enumerate(rows):
    if r["status"] == "accept":
        idx = i
        break
print(idx)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "buscar_review.py",
          code: `rows = [{"id": "C1", "status": "accept"}, {"id": "C2", "status": "review"}, {"id": "C3", "status": "review"}]
idx = -1
for i, r in enumerate(rows):
    if r["status"] == "review":
        idx = i
        break
if idx == -1:
    print(-1)
else:
    print(idx, rows[idx]["id"])`,
          output: `1 C2`,
        },
      },
      {
        subtopicId: "S04-T3-B",
        kind: "guided",
        title: "Cuadrados y pares con comprensiones de lista",
        preamble:
          "- **Contexto:** antes de filtrar rejects del batch, practicas una comprensión que transforma y otra que filtra, con números sintéticos (misma forma que filtrar ids por status).\n- **Meta:** una comprensión de transformación y una de filtro.\n- **Éxito:** `[1, 4, 9, 16, 25]` y `[2, 4]`.\n- **Límites:** sin `for` explícito en este ejercicio; una comprensión por lista.",
        id: "S04-T3-B-E1",
        instruction:
          "1. El starter imprime la lista identidad y un filtro imposible `> 10` (DEFECT).\n2. Primera línea: cuadrados `x * x`.\n3. Segunda: pares con `x % 2 == 0`.",
        hint: "Una comprensión transforma (x*x); otra filtra con if (pares).",
        hints: [
          "Una comprensión transforma (x*x); otra filtra con if (pares).",
          "Pares esperados: 2 y 4.",
        ],
        edgeCases: ["filtro if"],
        tests: "cuadrados y pares",
        feedback:
          "Si ves la lista identidad o un `[]` del filtro `> 10`, aún no reescribiste las comprensiones. Para transformar, cambia la expresión inicial; para filtrar, añade el `if` al final.",
        retrospective:
          "Lee cada comprensión de izquierda a derecha como transformación y luego filtro. Si no puedes decirla en una oración breve, despliega un `for`. Transfiere la forma a ids reject, pero no a una validación con varias ramas y mensajes: compactar no debe ocultar decisiones.",
        starterCode: {
          language: 'python',
          title: "comp_basica.py",
          code: `# CASO-LIM-004 · list comps
# DEFECT: solo identity
nums = [1, 2, 3, 4, 5]
print([x for x in nums])
print([x for x in nums if x > 10])
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "comp_basica.py",
          code: `nums = [1, 2, 3, 4, 5]
print([x * x for x in nums])
print([x for x in nums if x % 2 == 0])`,
          output: `[1, 4, 9, 16, 25]
[2, 4]`,
        },
      },
      {
        subtopicId: "S04-T3-B",
        kind: "independent",
        title: "Categorías únicas con una comprensión de set —forma compacta de crear un grupo sin duplicados—",
        preamble:
          "- **Contexto:** el reporte de calidad lista qué statuses *aparecieron*, sin duplicar.\n- **Meta:** una comprensión de set y `sorted` para un catálogo estable.\n- **Éxito:** `['accept', 'reject', 'review']`.\n- **Límites:** no dejes la lista sucia con duplicados; no hardcodees las tres cadenas.",
        id: "S04-T3-B-E2",
        instruction:
          "1. El starter hace una comprensión de lista y repite `reject` (DEFECT).\n2. Usa `{r[\"status\"] for r in rows}` y envuélvelo en `sorted(...)`.\n3. Imprime esa lista ordenada.",
        hint: "Un set elimina duplicados. sorted(x) devuelve una lista nueva con los valores en orden alfabético; un set no tiene orden fijo.",
        hints: [
          "Un set elimina duplicados. sorted(x) devuelve una lista nueva con los valores en orden alfabético; un set no tiene orden fijo.",
          "Esperado alfabético: accept, reject, review.",
        ],
        edgeCases: ["comprensión de set"],
        tests: "['accept','reject','review']",
        feedback:
          "Si aún ves `reject` dos veces, usaste lista y no set. `sorted({...})` da el catálogo estable; hardcodear las tres cadenas “pasa” el fixture y miente con un status nuevo.",
        retrospective:
          "El set responde «¿qué categorías aparecieron?» y `sorted` hace estable la presentación. Si mañana llega `pending`, la comprensión lo descubre sin editar una lista fija. Explica por qué ese comportamiento es más mantenible y por qué ordenar sigue siendo útil en tests y reportes.",
        starterCode: {
          language: 'python',
          title: "comp_set_status.py",
          code: `# CASO-LIM-004 · set de status
# DEFECT: lista con duplicados
rows = [{"status": "reject"}, {"status": "accept"}, {"status": "reject"}, {"status": "review"}]
print([r["status"] for r in rows])
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "comp_set_status.py",
          code: `rows = [{"status": "reject"}, {"status": "accept"}, {"status": "reject"}, {"status": "review"}]
print(sorted({r["status"] for r in rows}))`,
          output: `['accept', 'reject', 'review']`,
        },
      },
      {
        subtopicId: "S04-T3-B",
        kind: "transfer",
        title: "Resumen con una comprensión de diccionario —forma compacta de crear pares clave-valor—",
        preamble:
          "- **Contexto:** el resumen del lote combina un mapa por id y una tasa sobre el lote completo.\n- **Meta:** comprensión de diccionario + lista de rejects + `len(rejects)/len(rows)`.\n- **Éxito:** imprime `reject ['C2', 'C4'] 0.5` (status de C2, lista, tasa).\n- **Límites:** denominador = `len(rows)`; no mutes `rows`; datos sintéticos del starter con 4 filas.",
        id: "S04-T3-B-E3",
        instruction:
          "1. El fixture ya trae cuatro filas (C1–C4); no lo reduzcas.\n2. Construye `by = {id: status ...}`.\n3. Arma `rejects` desde `rows` con una comprensión de lista; calcula tasa; imprime `by[\"C2\"]`, rejects y tasa.",
        hint: "Comprensión de diccionario id→status; luego filtra rejects desde rows y divide por len(rows).",
        hints: [
          "Comprensión de diccionario id→status; luego filtra rejects desde rows y divide por len(rows).",
          "Con 2 reject de 4, tasa 0.5. Imprime status de C2, lista de rejects y tasa.",
        ],
        edgeCases: ["dict comp + tasa"],
        tests: "reject [C2,C4] 0.5",
        feedback:
          "Con 2 reject de 4 filas la tasa es `0.5` y C2 debe salir como `reject`. Si el denominador no es `len(rows)`, el resumen del lote miente aunque la lista de rejects se vea bien.",
        retrospective:
          "El dict permite consultar una decisión por id; la lista de rejects permite agrupar; la tasa compara con el lote completo. Son tres vistas de los mismos datos y deben concordar. Comprueba que dos ids reject, cuatro filas y tasa 0.5 cuentan una sola historia.",
        starterCode: {
          language: 'python',
          title: "comp_resumen.py",
          code: `# CASO-LIM-004 · dict id→status
# DEFECT: solo ids; fixture incompleto
rows = [
    {"id": "C1", "status": "accept"},
    {"id": "C2", "status": "reject"},
    {"id": "C3", "status": "accept"},
    {"id": "C4", "status": "reject"},
]
print([r["id"] for r in rows])
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "comp_resumen.py",
          code: `rows = [{"id": "C1", "status": "accept"}, {"id": "C2", "status": "reject"}, {"id": "C3", "status": "accept"}, {"id": "C4", "status": "reject"}]
by = {r["id"]: r["status"] for r in rows}
rejects = [r["id"] for r in rows if r["status"] == "reject"]
if len(rows) > 0:
    tasa = len(rejects) / len(rows)
else:
    tasa = None
print(by["C2"], rejects, tasa)`,
          output: `reject ['C2', 'C4'] 0.5`,
        },
      },
      {
        subtopicId: "S04-T4-A",
        kind: "guided",
        title: "Traza de acumulador (solo positivos)",
        preamble:
          "- **Contexto:** depurar un acumulador del resumen exige ver el estado *por fila*.\n- **Meta:** sumar solo `val > 0` e imprimir traza `i, val, s`.\n- **Éxito:** filas `0 2 2`, `1 -1 2`, `2 3 5` y `final 5`.\n- **Límites:** el negativo no mueve `s`; imprime la traza en cada paso, no solo el final.",
        id: "S04-T4-A-E1",
        instruction:
          "1. El starter suma todos los valores (DEFECT: en i=1, s baja a 1).\n2. Envuelve la suma en `if val > 0`.\n3. Mantén `print(i, val, s)` y `final`.",
        hint: "Suma solo si val > 0; la traza se imprime siempre para ver que el negativo no movió s.",
        hints: [
          "Suma solo si val > 0; la traza se imprime siempre para ver que el negativo no movió s.",
          "Final s=5 con filas 0 2 2 / 1 -1 2 / 2 3 5.",
        ],
        edgeCases: ["no sumar negativos"],
        tests: "traza + final 5",
        feedback:
          "En la fila `i=1` el valor es -1: si `s` bajó, sumaste sin filtro. La traza debe mostrar `1 -1 2` (s sin moverse) y `final 5`.",
        retrospective:
          "La fila con -1 es el experimento decisivo: el acumulador debe permanecer en 2. Si cambiaras la condición a `>= 0`, este fixture no distinguiría ambas reglas porque no contiene cero. Diseña el dato mínimo que sí detectaría esa mutación y predice la traza.",
        starterCode: {
          language: 'python',
          title: "traza_acum.py",
          code: `# CASO-LIM-004 · running sum positivos
# DEFECT: suma todos
vals = [2, -1, 3]
s = 0
for i, val in enumerate(vals):
    s += val
    print(i, val, s)
print("final", s)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "traza_acum.py",
          code: `vals = [2, -1, 3]
s = 0
for i, val in enumerate(vals):
    if val > 0:
        s += val
    print(i, val, s)
print("final", s)`,
          output: `0 2 2
1 -1 2
2 3 5
final 5`,
        },
      },
      {
        subtopicId: "S04-T4-A",
        kind: "independent",
        title: "Corregir doble conteo por fila",
        preamble:
          "- **Contexto:** un resumen que cuenta el doble destruye las tasas (parecen 200%).\n- **Meta:** localizar el DEFECT de incremento duplicado y dejar un solo `n += 1` por fila.\n- **Éxito:** imprime `3` para el lote de tres filas y `4` para el de cuatro.\n- **Límites:** no escribas los números a mano; cada número sale de un `for` que suma 1 por fila.",
        id: "S04-T4-A-E2",
        instruction:
          "1. Traza mental: 3 filas × 2 incrementos = 6 (DEFECT visible en el starter).\n2. Elimina el segundo `n += 1`.\n3. Imprime solo `n`.\n4. Repite el mismo conteo para `filas2`, que tiene cuatro filas: debe salir `4`.",
        hint: "Busca un segundo n += 1 en el cuerpo del for.",
        hints: [
          "Busca un segundo n += 1 en el cuerpo del for.",
          "Deja un solo incremento por fila; esperado: 3 y luego 4.",
        ],
        edgeCases: ["doble incremento"],
        tests: "3 / 4 (dos líneas)",
        feedback:
          "Con 3 filas y dos `n += 1`, el resultado es 6. Borra **una** de las dos líneas de incremento. Un `print(3)` escrito a mano falla con el segundo lote, que debe dar 4.",
        retrospective:
          "El número 3 no basta como prueba si fue hardcodeado: debe emerger de un incremento por cada fila. Traza `n` como 0→1→2→3 y señala el punto exacto donde una segunda actualización produciría 6. El recorrido explica el resultado; el print solo lo muestra.",
        starterCode: {
          language: 'python',
          title: "fix_doble_count.py",
          code: `# CASO-LIM-004 · conteo filas
# DEFECT: n se incrementa dos veces por fila
filas = ["a", "b", "c"]
n = 0
for f in filas:
    n += 1
    n += 1  # bug: doble conteo
print(n)
filas2 = ["d", "e", "f", "g"]
n = 0
for f in filas2:
    n += 1
    n += 1  # bug: doble conteo
print(n)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "fix_doble_count.py",
          code: `filas = ["a", "b", "c"]
n = 0
for f in filas:
    n += 1
print(n)
filas2 = ["d", "e", "f", "g"]
n = 0
for f in filas2:
    n += 1
print(n)`,
          output: `3
4`,
        },
      },
      {
        subtopicId: "S04-T4-A",
        kind: "transfer",
        title: "Traza del dict de contadores",
        preamble:
          "- **Contexto:** cuando los contadores viven en un dict, un typo de clave o un “pisado” deja el resumen incoherente.\n- **Meta:** incrementar con `get` e imprimir TRACE del estado completo por registro.\n- **Éxito:** tres líneas `TRACE i status {...}` crecientes y `FINAL {'accept': 2, 'reject': 1}`.\n- **Límites:** no asignes `counts[st] = 1` (pisa); no omitas TRACE intermedias.",
        id: "S04-T4-A-E3",
        instruction:
          "1. El starter pisa el contador a 1 (DEFECT).\n2. Usa `counts[st] = counts.get(st, 0) + 1`.\n3. Cada iteración: `print(\"TRACE\", i, st, counts)`.\n4. Al final: `print(\"FINAL\", counts)`.",
        hint: "Incrementa con get(st, 0)+1: counts.get(st, 0) devuelve el valor de la clave st, o 0 si la clave no existe. Imprime TRACE en cada paso, no solo al final.",
        hints: [
          "Incrementa con get(st, 0)+1: counts.get(st, 0) devuelve el valor de la clave st, o 0 si la clave no existe. Imprime TRACE en cada paso, no solo al final.",
          "Formato: TRACE i status {dict}; al final FINAL con el dict completo.",
        ],
        edgeCases: ["estado completo por paso"],
        tests: "3 TRACE + FINAL",
        feedback:
          "Si `FINAL` muestra 1 y 1 con tres filas, el `= 1` pisó en vez de acumular. Con `get(st, 0) + 1` y TRACE por paso debes ver accept crecer a 2.",
        retrospective:
          "`counts[st] = 1` recuerda presencia; `counts.get(st, 0) + 1` recuerda frecuencia. La tercera fila accept separa ambos significados. Llega un estado nuevo, `review`, que no está entre las claves iniciales: explica por qué `get(st, 0) + 1` lo cuenta sin error y qué campo registrarías además en un log real.",
        starterCode: {
          language: 'python',
          title: "traza_dict.py",
          code: `# CASO-LIM-004 · counts por status
# DEFECT: no usa get
regs = ["accept", "reject", "accept"]
counts = {"accept": 0, "reject": 0}
for i, st in enumerate(regs):
    counts[st] = 1  # pisa
print(counts)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "traza_dict.py",
          code: `regs = ["accept", "reject", "accept"]
counts = {"accept": 0, "reject": 0}
for i, st in enumerate(regs):
    counts[st] = counts.get(st, 0) + 1
    print("TRACE", i, st, counts)
print("FINAL", counts)`,
          output: `TRACE 0 accept {'accept': 1, 'reject': 0}
TRACE 1 reject {'accept': 1, 'reject': 1}
TRACE 2 accept {'accept': 2, 'reject': 1}
FINAL {'accept': 2, 'reject': 1}`,
        },
      },
      {
        subtopicId: "S04-T4-B",
        kind: "guided",
        title: "Contar pasos O(n) vs. O(n²)",
        preamble:
          "- **Contexto:** con n chico el cuadrático no “se siente”, pero el conteo de pasos sí lo delata.\n- **Meta:** derivar pasos de un for simple y de un doble for con `n=5`.\n- **Éxito:** imprime `5 25`.\n- **Límites:** no inventes los números; cuéntalos con incrementos reales en bucles.",
        id: "S04-T4-B-E1",
        instruction:
          "1. El starter sube `lin` y `quad` en el mismo for (DEFECT: ambos 5).\n2. Deja el for lineal como está.\n3. Añade doble for anidado solo para `quad`.\n4. Imprime `lin, quad`.",
        hint: "Un for cuenta n pasos; dos fors anidados cuentan n*n.",
        hints: [
          "Un for cuenta n pasos; dos fors anidados cuentan n*n.",
          "Con n=5: 5 y 25.",
        ],
        edgeCases: ["n vs. n²"],
        tests: "5 25",
        feedback:
          "Si ambos números son 5, `quad` se incrementó en el for lineal. Necesitas un **segundo** par de fors anidados solo para contar pasos cuadráticos; con `n=5` debes ver `5 25`.",
        retrospective:
          "Con n=5, 5 frente a 25 parece pequeño; con n=1,000, serían 1,000 frente a 1,000,000. No memorices solo la letra O: explica qué trabajo adicional crea el segundo bucle. Cambia `n` a 3 y ejecuta: debes ver `3 9` sin haber escrito `n * n`. Un triple recorrido sobre el mismo lote elevaría la comparación a n³.",
        starterCode: {
          language: 'python',
          title: "count_steps.py",
          code: `# CASO-LIM-004 · lineal vs. cuadrático
# DEFECT: ambos usan un solo bucle
n = 5
lin = quad = 0
for i in range(n):
    lin += 1
    quad += 1
print(lin, quad)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "count_steps.py",
          code: `n = 5
lin = quad = 0
for i in range(n):
    lin += 1
for i in range(n):
    for j in range(n):
        quad += 1
print(lin, quad)`,
          output: `5 25`,
        },
      },
      {
        subtopicId: "S04-T4-B",
        kind: "independent",
        title: "Corregir off-by-one en range",
        preamble:
          "- **Contexto:** un IndexError al final del lote suele ser stop exclusivo mal usado, no “lista rota”.\n- **Meta:** recorrer todos los índices válidos con `range(len(data))`.\n- **Éxito:** `r0`, `r1`, `r2` (una por línea).\n- **Límites:** corrige el `range`, no parches con `if i < len` sobre el range roto; no uses `range(1, len+1)`.",
        id: "S04-T4-B-E2",
        instruction:
          "1. El starter usa `range(1, len(data)+1)` (DEFECT: intenta `data[3]`).\n2. Cámbialo a `range(len(data))`.\n3. Imprime `data[i]` en cada paso.",
        hint: "range(len(data)) produce 0..n-1; el stop es exclusivo.",
        hints: [
          "range(len(data)) produce 0..n-1; el stop es exclusivo.",
          "No uses range(1, len+1): el último índice no existe.",
        ],
        edgeCases: ["IndexError off-by-one"],
        tests: "r0 r1 r2",
        feedback:
          "Si hay `IndexError` en el último paso, el `range` llegó a `len` (stop mal puesto). Con `range(len(data))` salen `r0` `r1` `r2` sin parche de `if i < len`.",
        retrospective:
          "Para n elementos, los índices válidos son 0..n−1; `range(n)` expresa exactamente ese intervalo. Predice `list(range(len([\"a\", \"b\"])))` y luego simplifica: si el índice no participa en la decisión, `for x in data` vuelve imposible este error concreto.",
        starterCode: {
          language: 'python',
          title: "fix_range_obo.py",
          code: `# CASO-LIM-004 · off-by-one
# BUG intencional: range(1, len+1) provoca IndexError en el último índice
data = ["r0", "r1", "r2"]
for i in range(1, len(data) + 1):
    print(data[i])
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "fix_range_obo.py",
          code: `data = ["r0", "r1", "r2"]
for i in range(len(data)):
    print(data[i])`,
          output: `r0
r1
r2`,
        },
      },
      {
        subtopicId: "S04-T4-B",
        kind: "transfer",
        title: "Reescribe conteo n² a O(n)",
        preamble:
          "- **Contexto:** alguien “contó pares reject-reject” con doble for para una tasa que solo necesita rejects.\n- **Meta:** reescribir a conteo O(n) de rejects y tasa `n_reject/n`.\n- **Éxito:** `3 0.6` y exactamente `nota: la tasa solo necesita conteo O(n), no pares O(n2)`.\n- **Límites:** no dejes el doble for; no inventes otra métrica de pares.",
        id: "S04-T4-B-E3",
        instruction:
          "1. El starter anida fors y cuenta mal (DEFECT).\n2. Calcula `n` y `n_reject` en un pase, con un `for` que suma 1 a `n_reject` en cada reject.\n3. Imprime `n_reject` y `round(n_reject/n, 2)`.\n4. Imprime **exactamente**: `print(\"nota: la tasa solo necesita conteo O(n), no pares O(n2)\")`.",
        hint: "La tasa de reject no necesita combinar pares: basta un conteo O(n).",
        hints: [
          "La tasa de reject no necesita combinar pares: basta un conteo O(n).",
          "Tras 3 0.6, imprime la nota con el texto exacto del éxito (O(n) vs. pares O(n2)).",
        ],
        edgeCases: ["evitar n² innecesario"],
        tests: "3 0.6 + nota",
        feedback:
          "Si ves un número enorme (p. ej. 15), el doble for sigue contando pares. Con 5 filas y 3 rejects, un pase da `3 0.6`; la línea `nota:` debe coincidir **letra por letra** con el contrato.",
        retrospective:
          "La tasa pregunta por filas individuales, no por pares, de modo que un pase contiene toda la información necesaria. Un doble bucle sería legítimo para comparar cada registro con todos los demás —por ejemplo, detectar similitudes—, pero resolvería otra pregunta. Nombra la pregunta antes de elegir el algoritmo. Para comprobar que tu solución es un pase, cuenta las vueltas del bucle con otra variable: deben ser `n`, no `n * n`.",
        starterCode: {
          language: 'python',
          title: "rewrite_on.py",
          code: `# CASO-LIM-004 · n_reject O(n)
# DEFECT: O(n^2) pairs
sts = ["reject", "accept", "reject", "reject", "accept"]
pairs = 0
for i in range(len(sts)):
    for j in range(len(sts)):
        if sts[i] == "reject":
            pairs += 1
print(pairs)
print('ok', True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "rewrite_on.py",
          code: `sts = ["reject", "accept", "reject", "reject", "accept"]
n = len(sts)
n_reject = 0
for s in sts:
    if s == "reject":
        n_reject += 1
print(n_reject, round(n_reject / n, 2))
print("nota: la tasa solo necesita conteo O(n), no pares O(n2)")`,
          output: `3 0.6
nota: la tasa solo necesita conteo O(n), no pares O(n2)`,
        },
      },
    ],
  },
  youDo: {
    title: "Client Intake & Data Quality Script (cierre CP-N1-A)",
    context:
      "Ahora reúnes las piezas en una promesa verificable: cada registro sintético entra una vez, conserva su raw y contribuye exactamente una vez al resumen. Recorre cada lote con un `for` **O(n)** sobre sus filas y escribe dentro de ese recorrido las cadenas `if`/`elif`/`else` que S03 usó para edad, región y monto. Acumula los contadores accept/reject/review y calcula `tasa_reject` sobre `len(lote)`. Un lote vacío no es una tasa perfecta: es ausencia de observaciones y se representa con `None`. Antes de ejecutar, escribe los invariantes que los `assert` deben proteger y predice los contadores y la tasa. Después ejecuta el recorrido hasta que los contadores y la tasa coincidan con tu predicción.",
    objectives: [
      "Procesar ≥3 registros sintéticos con un `for` sobre cada lote",
      "Decidir cada campo dentro del recorrido con cadenas `if`/`elif`/`else`",
      "Acumular los contadores accept/reject/review y construir un `dict` resumen",
      "Calcular `tasa_reject` con `len(lote)` como denominador",
      "Conservar el raw de cada registro y comprobar los invariantes con `assert`",
    ],
    requirements: [
      "Cada fila usa el esquema `{edad, region, monto_ingreso, raw_line}` recibido de S03",
      "El `for` externo recorre los tres lotes (`rows`, `limites` y el lote vacío) y el `for` interno visita cada fila de cada lote una vez; no compares filas entre sí",
      "Cada campo conserva `estado`, `codigo` y `mensaje`; `registro_estado` es `reject` si algún campo se rechaza, `review` si ninguno se rechaza y alguno requiere revisión, o `accept` en los demás casos",
      "El resumen contiene n_total, n_accept, n_reject, n_review, tasa_reject y resultados",
      "`tasa_reject = n_reject / len(lote)` cuando hay filas; para un lote vacío vale `None`. La plantilla ya trae esa línea: si `lote` está vacío, la tasa es `None`; si no, es la división",
      "El lote `limites` prueba cada frontera de S03: edad 18 y 120 se aceptan, 17 se revisa, 121 y `True` se rechazan, el monto 50000 se acepta, 50001 se revisa y `R-COSTA` está en el catálogo",
      "Los `assert` fijan los cuatro conteos, la suma de estados, el estado de cada registro, los códigos de los campos que deciden, la tasa de los dos lotes con filas, el raw original y el caso vacío. Python se detiene en el primer `assert` que falla: corrige esa causa, vuelve a ejecutar y sigue con el siguiente",
      "La salida exacta tiene tres líneas: `resumen 4 1 1 2 0.25`, `limites 6 2 2 2 0.3333` y `tests OK`",
      "Sin datos personales reales y sin herramientas que se enseñan después de S04",
    ],
    starterCode: `"""intake_quality_batch.py — cierre CP-N1-A (S04).
Un solo recorrido, decisiones por campo y resumen comprobable.
Datos sintéticos únicamente.
"""

from decimal import Decimal

# Esquema recibido de S03:
# {"edad": ..., "region": ..., "monto_ingreso": ..., "raw_line": ...}
rows = [
    {"edad": 30, "region": "R-NORTE", "monto_ingreso": Decimal("0.00"), "raw_line": "30|R-NORTE|0"},
    {"edad": None, "region": "R-SUR", "monto_ingreso": 10, "raw_line": "|R-SUR|10"},
    {"edad": 25, "region": "R-CENTRO", "monto_ingreso": -1, "raw_line": "25|R-CENTRO|-1"},
    {"edad": 40, "region": "R-FUERA", "monto_ingreso": 100, "raw_line": "40|R-FUERA|100"},
]
# Un registro por frontera de S03: cada uno cae justo a un lado del límite.
limites = [
    {"edad": 18, "region": "R-COSTA", "monto_ingreso": 50000, "raw_line": "18|R-COSTA|50000"},
    {"edad": 17, "region": "R-NORTE", "monto_ingreso": 10, "raw_line": "17|R-NORTE|10"},
    {"edad": 121, "region": "R-SUR", "monto_ingreso": 10, "raw_line": "121|R-SUR|10"},
    {"edad": 30, "region": "R-SUR", "monto_ingreso": 50001, "raw_line": "30|R-SUR|50001"},
    {"edad": True, "region": "R-NORTE", "monto_ingreso": 10, "raw_line": "True|R-NORTE|10"},
    {"edad": 120, "region": "R-CENTRO", "monto_ingreso": 0, "raw_line": "120|R-CENTRO|0"},
]
lotes = [rows, limites, []]  # el tercer lote está vacío a propósito

resumenes = []
for lote in lotes:
    n_accept = 0
    n_reject = 0
    n_review = 0
    resultados = []

    for row in lote:
        edad = row["edad"]
        region = row["region"]
        monto_ingreso = row["monto_ingreso"]

        # TODO 1: decide edad con if/elif/else (S03). None -> review MISSING;
        #   no int o bool -> reject BAD_TYPE; fuera de 0..120 -> reject OUT_OF_RANGE;
        #   menor de 18 -> review NEEDS_REVIEW; si no, accept OK.
        # TODO 2: decide region. None -> review MISSING; en el catálogo de S03
        #   (R-NORTE, R-SUR, R-CENTRO, R-COSTA) -> accept OK; si no -> review NOT_IN_ALLOWLIST.
        # TODO 3: decide monto. None -> review MISSING; no int ni Decimal, o bool -> reject BAD_TYPE;
        #   negativo -> reject OUT_OF_RANGE; mayor que 50000 -> review NEEDS_REVIEW; si no, accept OK.
        # TODO 4: registro_estado es reject si algún campo rechaza, review si ninguno rechaza
        #   y alguno revisa, o accept en los demás casos.
        # TODO 5: suma el contador del estado y añade a resultados un dict con raw, estado y campos.
        pass  # borra esta línea cuando escribas los TODO 1 a 5

    # Si el lote está vacío, la tasa es None; si no, es la división.
    tasa_reject = n_reject / len(lote) if lote else None
    pares_resumen = [
        ("n_total", len(lote)),
        ("n_accept", n_accept),
        ("n_reject", n_reject),
        ("n_review", n_review),
        ("tasa_reject", tasa_reject),
        ("resultados", resultados),
    ]
    resumenes.append({clave: valor for clave, valor in pares_resumen})

resumen = resumenes[0]
resumen_limites = resumenes[1]
resumen_vacio = resumenes[2]

assert resumen["n_total"] == 4
assert resumen["n_accept"] == 1
assert resumen["n_reject"] == 1
assert resumen["n_review"] == 2
assert resumen["n_accept"] + resumen["n_reject"] + resumen["n_review"] == resumen["n_total"]
assert [r["estado"] for r in resumen["resultados"]] == ["accept", "review", "reject", "review"]
assert resumen["resultados"][2]["campos"]["monto_ingreso"]["codigo"] == "OUT_OF_RANGE"
assert resumen["resultados"][3]["campos"]["region"]["codigo"] == "NOT_IN_ALLOWLIST"
assert resumen["tasa_reject"] == 0.25
assert resumen["resultados"][0]["raw"]["raw_line"] == "30|R-NORTE|0"

lim = resumen_limites["resultados"]
assert resumen_limites["n_total"] == 6
assert [r["estado"] for r in lim] == ["accept", "review", "reject", "review", "reject", "accept"]
assert lim[0]["campos"]["edad"]["codigo"] == "OK"  # 18 es adulto
assert lim[0]["campos"]["region"]["codigo"] == "OK"  # R-COSTA está en el catálogo
assert lim[0]["campos"]["monto_ingreso"]["codigo"] == "OK"  # 50000 no supera el tope
assert lim[1]["campos"]["edad"]["codigo"] == "NEEDS_REVIEW"  # 17 es menor
assert lim[2]["campos"]["edad"]["codigo"] == "OUT_OF_RANGE"  # 121 supera 120
assert lim[3]["campos"]["monto_ingreso"]["codigo"] == "NEEDS_REVIEW"  # 50001 supera el tope
assert lim[4]["campos"]["edad"]["codigo"] == "BAD_TYPE"  # True no es una edad
assert lim[5]["campos"]["edad"]["codigo"] == "OK"  # 120 está dentro del rango
assert resumen_limites["tasa_reject"] == 2 / 6

assert resumen_vacio["n_total"] == 0
assert resumen_vacio["tasa_reject"] is None
assert resumen_vacio["resultados"] == []

print(
    "resumen",
    resumen["n_total"],
    resumen["n_accept"],
    resumen["n_reject"],
    resumen["n_review"],
    resumen["tasa_reject"],
)
print(
    "limites",
    resumen_limites["n_total"],
    resumen_limites["n_accept"],
    resumen_limites["n_reject"],
    resumen_limites["n_review"],
    round(resumen_limites["tasa_reject"], 4),
)
print("tests OK")
`,
    solutionCode: {
      language: 'python',
      title: "intake_quality_batch.py",
      code: `"""intake_quality_batch.py — cierre CP-N1-A (S04).
Un solo recorrido, decisiones por campo y resumen comprobable.
Datos sintéticos únicamente.
"""

from decimal import Decimal

# Esquema recibido de S03:
# {"edad": ..., "region": ..., "monto_ingreso": ..., "raw_line": ...}
rows = [
    {"edad": 30, "region": "R-NORTE", "monto_ingreso": Decimal("0.00"), "raw_line": "30|R-NORTE|0"},
    {"edad": None, "region": "R-SUR", "monto_ingreso": 10, "raw_line": "|R-SUR|10"},
    {"edad": 25, "region": "R-CENTRO", "monto_ingreso": -1, "raw_line": "25|R-CENTRO|-1"},
    {"edad": 40, "region": "R-FUERA", "monto_ingreso": 100, "raw_line": "40|R-FUERA|100"},
]
# Un registro por frontera de S03: cada uno cae justo a un lado del límite.
limites = [
    {"edad": 18, "region": "R-COSTA", "monto_ingreso": 50000, "raw_line": "18|R-COSTA|50000"},
    {"edad": 17, "region": "R-NORTE", "monto_ingreso": 10, "raw_line": "17|R-NORTE|10"},
    {"edad": 121, "region": "R-SUR", "monto_ingreso": 10, "raw_line": "121|R-SUR|10"},
    {"edad": 30, "region": "R-SUR", "monto_ingreso": 50001, "raw_line": "30|R-SUR|50001"},
    {"edad": True, "region": "R-NORTE", "monto_ingreso": 10, "raw_line": "True|R-NORTE|10"},
    {"edad": 120, "region": "R-CENTRO", "monto_ingreso": 0, "raw_line": "120|R-CENTRO|0"},
]
lotes = [rows, limites, []]  # el tercer lote está vacío a propósito

resumenes = []
for lote in lotes:
    n_accept = 0
    n_reject = 0
    n_review = 0
    resultados = []

    for row in lote:
        edad = row["edad"]
        region = row["region"]
        monto_ingreso = row["monto_ingreso"]

        if edad is None:
            edad_estado = "review"
            edad_codigo = "MISSING"
            edad_mensaje = "Edad ausente; revisa el caso."
        elif not isinstance(edad, int) or isinstance(edad, bool):
            edad_estado = "reject"
            edad_codigo = "BAD_TYPE"
            edad_mensaje = "Edad no numérica; corrige el dato."
        elif edad < 0 or edad > 120:
            edad_estado = "reject"
            edad_codigo = "OUT_OF_RANGE"
            edad_mensaje = "Edad fuera de rango; corrige el dato."
        elif edad < 18:
            edad_estado = "review"
            edad_codigo = "NEEDS_REVIEW"
            edad_mensaje = "Edad menor de 18; revisa el caso."
        else:
            edad_estado = "accept"
            edad_codigo = "OK"
            edad_mensaje = "Edad aceptada."

        if region is None:
            region_estado = "review"
            region_codigo = "MISSING"
            region_mensaje = "Región ausente; revisa el caso."
        elif region == "R-NORTE" or region == "R-SUR" or region == "R-CENTRO" or region == "R-COSTA":
            region_estado = "accept"
            region_codigo = "OK"
            region_mensaje = "Región aceptada."
        else:
            region_estado = "review"
            region_codigo = "NOT_IN_ALLOWLIST"
            region_mensaje = "Región fuera del catálogo; revisa el caso."

        if monto_ingreso is None:
            monto_estado = "review"
            monto_codigo = "MISSING"
            monto_mensaje = "Monto ausente; revisa el caso."
        elif not (isinstance(monto_ingreso, int) or isinstance(monto_ingreso, Decimal)) or isinstance(monto_ingreso, bool):
            monto_estado = "reject"
            monto_codigo = "BAD_TYPE"
            monto_mensaje = "Monto no numérico; corrige el dato."
        elif monto_ingreso < 0:
            monto_estado = "reject"
            monto_codigo = "OUT_OF_RANGE"
            monto_mensaje = "Monto negativo; usa cero o un valor mayor."
        elif monto_ingreso > 50000:
            monto_estado = "review"
            monto_codigo = "NEEDS_REVIEW"
            monto_mensaje = "Monto mayor que 50000; revisa el caso."
        else:
            monto_estado = "accept"
            monto_codigo = "OK"
            monto_mensaje = "Monto aceptado."

        if edad_estado == "reject" or region_estado == "reject" or monto_estado == "reject":
            registro_estado = "reject"
        elif edad_estado == "review" or region_estado == "review" or monto_estado == "review":
            registro_estado = "review"
        else:
            registro_estado = "accept"

        if registro_estado == "accept":
            n_accept += 1
        elif registro_estado == "reject":
            n_reject += 1
        else:
            n_review += 1

        resultados.append({
            "raw": row,
            "estado": registro_estado,
            "campos": {
                "edad": {"estado": edad_estado, "codigo": edad_codigo, "mensaje": edad_mensaje},
                "region": {"estado": region_estado, "codigo": region_codigo, "mensaje": region_mensaje},
                "monto_ingreso": {"estado": monto_estado, "codigo": monto_codigo, "mensaje": monto_mensaje},
            },
        })

    # Si el lote está vacío, la tasa es None; si no, es la división.
    tasa_reject = n_reject / len(lote) if lote else None
    pares_resumen = [
        ("n_total", len(lote)),
        ("n_accept", n_accept),
        ("n_reject", n_reject),
        ("n_review", n_review),
        ("tasa_reject", tasa_reject),
        ("resultados", resultados),
    ]
    resumenes.append({clave: valor for clave, valor in pares_resumen})

resumen = resumenes[0]
resumen_limites = resumenes[1]
resumen_vacio = resumenes[2]

assert resumen["n_total"] == 4
assert resumen["n_accept"] == 1
assert resumen["n_reject"] == 1
assert resumen["n_review"] == 2
assert resumen["n_accept"] + resumen["n_reject"] + resumen["n_review"] == resumen["n_total"]
assert [r["estado"] for r in resumen["resultados"]] == ["accept", "review", "reject", "review"]
assert resumen["resultados"][2]["campos"]["monto_ingreso"]["codigo"] == "OUT_OF_RANGE"
assert resumen["resultados"][3]["campos"]["region"]["codigo"] == "NOT_IN_ALLOWLIST"
assert resumen["tasa_reject"] == 0.25
assert resumen["resultados"][0]["raw"]["raw_line"] == "30|R-NORTE|0"

lim = resumen_limites["resultados"]
assert resumen_limites["n_total"] == 6
assert [r["estado"] for r in lim] == ["accept", "review", "reject", "review", "reject", "accept"]
assert lim[0]["campos"]["edad"]["codigo"] == "OK"  # 18 es adulto
assert lim[0]["campos"]["region"]["codigo"] == "OK"  # R-COSTA está en el catálogo
assert lim[0]["campos"]["monto_ingreso"]["codigo"] == "OK"  # 50000 no supera el tope
assert lim[1]["campos"]["edad"]["codigo"] == "NEEDS_REVIEW"  # 17 es menor
assert lim[2]["campos"]["edad"]["codigo"] == "OUT_OF_RANGE"  # 121 supera 120
assert lim[3]["campos"]["monto_ingreso"]["codigo"] == "NEEDS_REVIEW"  # 50001 supera el tope
assert lim[4]["campos"]["edad"]["codigo"] == "BAD_TYPE"  # True no es una edad
assert lim[5]["campos"]["edad"]["codigo"] == "OK"  # 120 está dentro del rango
assert resumen_limites["tasa_reject"] == 2 / 6

assert resumen_vacio["n_total"] == 0
assert resumen_vacio["tasa_reject"] is None
assert resumen_vacio["resultados"] == []

print(
    "resumen",
    resumen["n_total"],
    resumen["n_accept"],
    resumen["n_reject"],
    resumen["n_review"],
    resumen["tasa_reject"],
)
print(
    "limites",
    resumen_limites["n_total"],
    resumen_limites["n_accept"],
    resumen_limites["n_reject"],
    resumen_limites["n_review"],
    round(resumen_limites["tasa_reject"], 4),
)
print("tests OK")
`,
      output: `resumen 4 1 1 2 0.25
limites 6 2 2 2 0.3333
tests OK`,
    },
    portfolioNote:
      "En el README escribe primero el esquema `{edad, region, monto_ingreso, raw_line}`. Luego cuenta la historia de un lote pequeño: tabla de entradas, decisiones, suma de contadores y cálculo `n_reject / len(rows)`. Incluye el caso vacío y una captura reproducible de stdout. Explica qué auditoría permite el raw intacto y qué decisión de diseño mantiene el procesamiento en O(n); esas razones valen más que una captura aislada.",
    rubric: [
      { criterion: "Procesa lote multi-registro en O(n)", weight: "25%" },
      { criterion: "Tasas con denominador correcto / vacío seguro", weight: "25%" },
      { criterion: "Conserva raw y valida tri-estado, también en cada frontera del lote `limites`", weight: "20%" },
      { criterion: "Reporte stdout legible y demo reproducible", weight: "15%" },
      { criterion: "Sin infinito / sin n² innecesario", weight: "10%" },
      { criterion: "Documentación en español del resumen", weight: "5%" },
    ],
    retrospective:
      "Defiende tu solución sin mirar el código. ¿Por qué la suma de estados debe explicar `n_total`? ¿Por qué `None` distingue un lote vacío de uno con cero rejects? ¿Cómo demuestras que el raw no cambió? ¿Qué línea garantiza un solo pase? Luego altera un caso: usa un lote vacío, un primer registro inválido o 100,000 filas. Predice el comportamiento. Si tu explicación y tus tests cuentan la misma historia, el proyecto está listo.",
  },
  selfCheck: {
    questions: [
      {
        question: "¿Qué produce list(range(3))?",
        options: ["1,2,3 (empieza en 1)", "0,1,2,3 (incluye el stop)", "3 (solo el argumento)", "0,1,2 (empieza en 0, excluye stop)"],
        correctIndex: 3,
        explanation:
          "`range(stop)` empieza en 0 y se detiene antes de `stop`. Por eso tres posiciones son 0, 1 y 2; el valor 3 sería una cuarta posición. Este límite exclusivo encaja con los índices válidos de una lista de longitud 3.",
      },
      {
        question: "¿Qué hace zip([1,2,3],[10,20]) sin strict?",
        options: ["Lanza ValueError porque las longitudes no coinciden", "Empareja (1,10) y (2,20); el 3 se pierde sin aviso", "Empareja (1,10), (2,20) y el 3 con None", "Cruza cada valor de la primera con los de la segunda"],
        correctIndex: 1,
        explanation:
          "`zip` común se detiene en la secuencia más corta: produce dos pares y oculta el 3. Si perder un elemento corrompe el resumen, valida longitudes o usa `strict=True` en Python 3.10+ para convertir el silencio en un error visible.",
      },
      {
        question: "Para la tasa de reject del resumen, ¿cuál debe ser el denominador?",
        options: ["n_accept: solo los registros que se aceptaron", "100, porque toda tasa se expresa en porcentaje", "n_total: todos los registros intentados del lote", "n_review: solo los registros que se enviaron a revisión"],
        correctIndex: 2,
        explanation:
          "La pregunta es «¿qué fracción de todos los registros intentados fue reject?», así que el denominador es `n_total`, todos los registros que entraron al lote. Dividir solo entre accepts cambiaría la población. Si `n_total == 0`, `None` dice que no hubo observaciones; no debes dividir ni fingir una tasa cero.",
      },
      {
        question: "¿Qué hace continue en un for de líneas de intake?",
        options: ["Salta al siguiente ciclo del bucle", "Termina todo el programa", "Borra la lista", "Convierte la línea en None"],
        correctIndex: 0,
        explanation:
          "`continue` omite lo que queda del cuerpo y empieza la siguiente iteración. Es apropiado para una fila recuperablemente vacía; no termina el lote. Si la condición fuera fatal o un centinela de cierre, necesitarías `break`.",
      },
      {
        question: "¿Un doble for anidado sobre n elementos es aproximadamente?",
        options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
        correctIndex: 3,
        explanation:
          "Cada una de las n vueltas exteriores ejecuta otras n vueltas: n×n pasos, es decir, O(n²). Un resumen que solo cuenta estados no necesita comparar pares; un pase O(n) conserva la misma respuesta y escala mejor.",
      },
      {
        question: "En un while con centinela \"END\", ¿qué debe pasar cada iteración para no colgarte?",
        options: ["Nada, porque Python corta el bucle solo", "Avanzar el índice y comprobar el centinela", "Usar continue en lugar de avanzar el índice", "Duplicar n_total para salir antes del lote"],
        correctIndex: 1,
        explanation:
          "Un `while` necesita una prueba de salida. Avanzar el índice acerca la condición a falsa y comprobar `END` permite salir antes. Si el estado no cambia y ningún `break` alcanzable interviene, la condición puede permanecer verdadera indefinidamente.",
      },
      {
        question:
          "En un lote de líneas de intake, ¿cuál es la diferencia correcta entre continue y break?",
        options: ["continue y break terminan los dos el bucle actual", "break salta la fila actual; continue termina el bucle", "continue salta a la siguiente vuelta; break termina el bucle", "continue solo existe en un while; break solo existe en un for"],
        correctIndex: 2,
        explanation:
          "`continue` conserva el proceso y salta solo la fila actual; `break` termina el bucle. La elección depende del contrato: ruido recuperable frente a fin o fallo fatal. Confundirlos cambia qué registros se cuentan, no solo el flujo visual del programa.",
      },
      {
        question: "¿Para qué sirve enumerate(ids, start=1) en un reporte de intake?",
        options: ["Numera filas desde 1 sin contador manual", "Ordena alfabéticamente la lista de ids del lote", "Elimina los ids duplicados del lote", "Convierte la lista de ids en un dict"],
        correctIndex: 0,
        explanation:
          "`enumerate` entrega número y valor sin mantener un contador manual. `start=1` mejora el rótulo para personas, pero no transforma la lista: su primera posición interna sigue siendo 0. No reutilices el número mostrado como índice sin ajustar el contrato.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "Python Tutorial — for / range",
        url: "https://docs.python.org/3/tutorial/controlflow.html#for-statements",
        note: "for, range, break, continue",
      },
      {
        label: "enumerate",
        url: "https://docs.python.org/3/library/functions.html#enumerate",
        note: "Índices sin range(len) manual",
      },
      {
        label: "zip",
        url: "https://docs.python.org/3/library/functions.html#zip",
        note: "strict=True desde 3.10",
      },
      {
        label: "List comprehensions",
        url: "https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions",
        note: "Forma legible de map/filter simple",
      },
      {
        label: "Python for Everybody — loops",
        url: "https://www.py4e.com/html3/05-iterations",
        note: "while/for progressive disclosure",
      },
      {
        label: "TimeComplexity (wiki Python)",
        url: "https://wiki.python.org/moin/TimeComplexity",
        note: "Costo de operaciones comunes",
      },
    ],
    books: [
      {
        label: "Python Crash Course (Matthes)",
        note: "Capítulos de bucles; aplicar a lotes de intake del curso.",
      },
      {
        label: "Automate the Boring Stuff",
        note: "Patrones de procesamiento por líneas; no copiar PII real.",
      },
    ],
    courses: [
      {
        label: "CS50P — Loops",
        url: "https://cs50.harvard.edu/python/",
        note: "Práctica de for/while; adaptar al dominio sintético CP-N1-A.",
      },
      {
        label: "MIT 6.100L",
        url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/",
        note: "Iteración y depuración",
      },
      {
        label: "Coursera — Python for Everybody",
        url: "https://www.coursera.org/specializations/python",
        note: "Loops e I/O por lotes",
      },
      {
        label: "Kaggle Learn — Python",
        url: "https://www.kaggle.com/learn/python",
        note: "Micro-práctica de bucles",
      },
    ],
  },
}
