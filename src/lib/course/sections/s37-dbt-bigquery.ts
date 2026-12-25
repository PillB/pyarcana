/**
 * S37 — Profiling, algoritmos y rendimiento
 *
 * The filename and the exported id ("dbt-bigquery") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section37: CourseSection = {
  id: "dbt-bigquery",
  index: 37,
  title: "Profiling, algoritmos y rendimiento",
  shortTitle: "Profiling y rendimiento",
  tagline: "Reporte antes/después con el mismo resultado, dataset, hardware y límites; optimización reversible y justificada.",
  estimatedHours: 9,
  level: "Integración avanzada",
  phase: 2,
  icon: "Timer",
  accentColor: "bg-gradient-to-br from-purple-400 to-indigo-900",
  jobRelevance:
    "Escalar el triage significa medir antes y después con el mismo dataset, no declarar victoria porque «se siente más rápido». En data engineering y ML ops, un speedup (aceleración) cuenta solo con same_result: la comprobación de que el resultado funcional es idéntico antes y después de optimizar. Sin ella es una regresión disfrazada, porque el job termina antes pero con otro resultado. También necesita un budget, el umbral acordado de milisegundos o de memoria que el CI puede romper. Aquí aprendes a optimizar sin saltarte la privacidad ni los tests.",
  learningOutcomes: [
    { text: "Perfilar wall y CPU (`perf_counter` / `process_time`) y anotar memoria con `n` explícito." },
    { text: "Medir con benchmark: warmup, mediana y una nota de variabilidad (rango o IQR simple)." },
    { text: "Analizar complejidad O(n²) y medir reducción por blocking sin abandonar el recall." },
    { text: "Reducir candidatos con estructuras e índices invertidos antes del scorer." },
    { text: "Aplicar dtypes estrechos, chunks y lectura columnar mínima con bound de memoria." },
    { text: "Diseñar caché con invalidación por versión/cutoff y estrategia out-of-core." },
    { text: "Fijar performance budgets y tests de regresión que pueden fallar en CI light." },
    { text: "Priorizar costo total y claridad sobre microoptimización del 2 % sin medición." },
  ],
  theory: [
    {
            heading: "Optimizar sin medir es cambiar código y esperar",
      paragraphs: [
        "La intuición sobre qué parte de un programa es lenta suele estar equivocada, y no por falta de experiencia: los cuellos de botella se esconden en lugares poco vistosos. Reescribir la función que *parece* costosa produce a menudo un código más difícil de leer y exactamente el mismo tiempo total.",
        "Medir tiene su propia disciplina. El **wall time** es el tiempo transcurrido de principio a fin, lo que espera una persona; el **CPU time** es lo que realmente trabajó el procesador. Cuando difieren mucho, el programa está esperando algo, y optimizar el cálculo no cambiará nada. Qué está esperando es una segunda pregunta, y disco y red son lo habitual. Pero un `sleep`, un candado (lock) que otra parte del programa retiene o un procesador ocupado por otros programas producen la misma brecha, y confundirlos manda a optimizar el lugar equivocado. Además, la primera corrida suele mentir —cachés fríos, importaciones, compilaciones—, así que se descarta un **warmup** antes de tomar números. «Suele», no «siempre»: si lo que te importa es cuánto tarda el arranque en frío, esa primera corrida es la medición que buscas, y descartarla borra tu dato.",
        "Con la medición en mano aparece la regla que gobierna la sección, y es una restricción más que una técnica: la versión optimizada debe producir **el mismo resultado** que la original. Un cambio que acelera y altera la salida no es una optimización, es otro programa. Por eso cada mejora viene acompañada de una comprobación de equivalencia, no solo de un cronómetro.",
        "En este dominio concreto, la palanca grande no es hacer el cálculo más rápido sino hacer menos cálculos. Comparar todos los pares crece con el cuadrado del número de registros; el blocking que viste en S30 recorta ese universo. Ahí está el orden de magnitud — y también el precio, porque un bloque mal elegido descarta pares verdaderos y eso hay que medirlo junto con la velocidad.",
        "La pregunta que atraviesa la sección tiene dos mitades inseparables: **¿es más rápido, y sigue dando lo mismo?** Un reporte de escala sin dataset, hardware y límites declarados no es evidencia: es una anécdota con números.",
      ],
      callout: {
        type: "info",
        title: "Gate de escala: cuándo se acepta una optimización",
        content:
          "El gate de escala es el criterio que un cambio debe pasar para aceptarse: da el mismo resultado y trae un reporte antes/después con dataset, hardware y límites. Además se puede revertir, está justificado y no se salta la privacidad ni los tests.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Este bloque resume qué recibes y qué entregas al final de la sección; vuelve a él cuando armes el reporte antes/después.",
        "**Contrato del gate de escala.** Recibes el fixture sintético, métricas de reloj y CPU con nota de memoria, el conteo de pares candidatos y los presupuestos acordados. Entregas un reporte antes/después con la aceleración y la reducción de pares, más las pruebas que demuestran el mismo resultado funcional. La optimización debe ser reversible y justificada, y no puede saltarse privacidad ni pruebas.",
        "**Orden de la sección.** Los bloques se agrupan en cuatro temas, T1 a T4, y los ejercicios los citan con esos nombres. T1 mide tiempo y memoria, T2 reduce pares con algoritmos y blocking, T3 cuida estructuras y memoria, y T4 arma el reporte y fija los límites.",
        "**Hilo entre secciones.** En S14 mediste trabajo denso con NumPy; en S30 mediste el recall del blocking. Aquí se juntan las dos líneas: se mide el costo —pares y tiempo— sin abandonar la equivalencia de resultados.",
      ],
      code: {
        language: 'python',
        title: "s37_map_contract.py",
        code: `GATE = ("same_result", "before_after", "budget")

def gate_missing(report):
    """Devuelve las piezas del gate que el reporte todavía no trae."""
    return [k for k in GATE if not report.get(k)]

incompleto = {"case": "CASO-LIM-037", "before_after": True, "budget": True}
completo = dict(incompleto, same_result=True)
print("case", completo["case"])
print("faltan_incompleto", gate_missing(incompleto))
print("faltan_completo", gate_missing(completo))`,
        output: `case CASO-LIM-037
faltan_incompleto ['same_result']
faltan_completo []`,
      },
    },
    {
      heading: "Wall, CPU y profiling de memoria",
      figure: {
        id: "S37-percentiles",
        caption:
          "Un p95 de 5 s con media de 200 ms es un incidente de experiencia, no un pico normal.",
        alt:
          "Tres barras: media, mediana y percentil 95 de latencia.",
      },
      subtopicId: "S37-T1-A",
      paragraphs: [
        "Wall time es el tiempo transcurrido que percibe el usuario o el batch; se mide con `time.perf_counter`, un reloj monótono que no salta como `time.time`, el reloj del sistema que S14 descartó. CPU time es el tiempo de procesador (`time.process_time`). Cuando wall >> CPU, el job espera I/O o al sistema operativo; cuando ambos crecen juntos, el path es **compute-bound** (acotado por cómputo, no por I/O). La memoria pico decide si el job cabe en el worker, y aquí hay que ser preciso con qué mide cada herramienta. `tracemalloc` rastrea lo que se reserva **a través del asignador de Python**, en el mismo path que estás midiendo, y sirve para saber qué línea tuya acumula objetos. Lo que **no** te da es la memoria residente del proceso (RSS, *resident set size*: la memoria que el sistema operativo tiene asignada al proceso). Esa es la cifra contra la que el worker te mata. Quedan fuera los buffers de extensiones en C que no avisan a `tracemalloc` (NumPy sí avisa: sus arrays aparecen en el conteo). También queda fuera la memoria que el intérprete liberó pero todavía no devolvió al sistema. Para el límite del contenedor, mira el RSS del proceso; para saber qué parte de tu código lo empuja, `tracemalloc`. Cuando el wall ya indicó *qué tramo* es caro, `cProfile` nombra la **función** exacta del hot path (la ruta o tramo más costoso del código) sin adivinar.",
        "Mecanismo: envuelve el path caliente, anota `n` del fixture, verifica el resultado funcional en el mismo run y solo entonces publicas los ms. Un número sin `n` no sirve para decidir. Orden profesional: primero wall+CPU con `n`; si el wall no basta, `cProfile` del pipeline para ver qué función domina. Si hay riesgo de OOM (*out of memory*: el sistema mata el proceso por falta de memoria), usa `tracemalloc` sobre el path real, no sobre una alocación aparte. El profile apunta al matching/grafo o features del batch sintético — no a un tramo frío del `import`.",
        "Aplicación al caso sintético T1-A: un pipeline con `cheap` y `expensive`, más una función `esperar` que duerme 50 ms. Tus milisegundos cambian con la máquina, así que el bloque los mide pero imprime una corrida de referencia del laboratorio. En `path` el wall y el CPU casi coinciden (calcula); en `esperar`, el wall es cientos de veces el CPU (espera). Después comprueba con `tracemalloc` que el pico cubre la lista del path y, con `cProfile`, que `expensive` es la función caliente. Sin PII ni datos productivos en el laboratorio del curso.",
      ],
      code: {
        language: 'python',
        title: "wall_cpu_mem_cprofile.py",
        code: `import cProfile
import time
import tracemalloc

def expensive(n: int) -> int:
    # alocación en el hot path (lista de cuadrados)
    acc = [i * i for i in range(n)]
    return sum(acc)

def cheap(n: int) -> int:
    return n

def path(n: int) -> int:
    cheap(n)
    return expensive(n)

def wall_cpu_ms(fn, n: int):
    fn(n)  # warmup: la primera llamada no entra en la medición
    t0, c0 = time.perf_counter(), time.process_time()
    fn(n)
    return (time.perf_counter() - t0) * 1000, (time.process_time() - c0) * 1000

def peak_kb(fn, n: int) -> float:
    tracemalloc.start()
    fn(n)  # el path real, no una alocación aparte
    _current, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return peak / 1024

def hot_function(n: int) -> str:
    """cProfile: nombra la función con más tiempo propio en el pipeline."""
    pr = cProfile.Profile()
    pr.enable()
    path(n)
    pr.disable()
    times = {}
    for e in pr.getstats():
        if hasattr(e.code, "co_name"):
            times[e.code.co_name] = times.get(e.code.co_name, 0.0) + e.inlinetime
    return max(["cheap", "expensive"], key=lambda f: times.get(f, 0.0))

def diagnostico(wall_ms: float, cpu_ms: float) -> str:
    """Wall mucho mayor que CPU: el proceso espera. Parecidos: calcula (compute-bound)."""
    return "espera" if wall_ms > 2 * cpu_ms else "calcula"

def esperar(n: int) -> int:
    time.sleep(0.05)  # el procesador no trabaja mientras duerme
    return n

n = 20_000
wall_cpu_ms(path, n)  # tus ms: imprímelos con print(wall_cpu_ms(path, n), wall_cpu_ms(esperar, n))
# Corrida de referencia del laboratorio (wall_ms, cpu_ms); en tu máquina serán otros números.
REF = {"path": (1.31, 1.30), "esperar": (50.08, 0.02)}
for nombre, (wall_ms, cpu_ms) in REF.items():
    print(nombre, "wall", wall_ms, "cpu", cpu_ms, "->", diagnostico(wall_ms, cpu_ms))
print("n", n, "resultado", path(n))
print("peak_kb_mayor_que_la_lista", peak_kb(path, n) > n * 8 / 1024)
print("hot_fn", hot_function(n))`,
        output: `path wall 1.31 cpu 1.3 -> calcula
esperar wall 50.08 cpu 0.02 -> espera
n 20000 resultado 2666466670000
peak_kb_mayor_que_la_lista True
hot_fn expensive`,
      },
      callout: {
        type: "tip",
        title: "Orden: wall → cProfile → tracemalloc",
        content:
          "`perf_counter` (wall) y `process_time` (CPU) primero, siempre con `n`. `cProfile` nombra la función caliente del pipeline. `tracemalloc` acota el pico del **path medido**. No empieces por micro-shaving (recorte minucioso de líneas sueltas) de un loop que ni siquiera es el hot path (la ruta o tramo más costoso del código).",
      },
    },
    {
      heading: "Benchmark: fixture, warmup y variabilidad",
      figure: {
        id: "S37-where-time-goes",
        caption:
          "Optimizar antes de medir habría atacado el 21% y dejado intacto el 64%.",
        alt:
          "Cuatro barras horizontales con el porcentaje de tiempo de cada etapa del job.",
      },
      subtopicId: "S37-T1-B",
      paragraphs: [
        "La primera corrida suele mentir: las memorias caché de CPU, el `import` y la compilación JIT (*just in time*) de librerías como Numba distorsionan el cold start (arranque en frío). Esa compilación traduce el código a instrucciones de máquina la primera vez que se ejecuta, y las corridas siguientes ya no la pagan. El warmup descarta esa corrida. Luego se reporta la mediana (robusta frente a un outlier) y, con más muestras, un proxy de cola (p. ej. el máximo con N chico, o el p95 con N grande). El fixture fija el dataset sintético y una nota de hardware del laboratorio.",
        "Mecanismo: ejecuta `work()`; luego N runs post-warmup; mediana en ms; anota `n_runs` y, si hace falta, el rango o el IQR simple como nota de variabilidad. Error: publicar un solo run sin warmup como «verdad». Si la variabilidad es alta, sube N o aísla el ruido (otras apps, thermal); no presentes un speedup con una sola medición.",
        "Aplicación al caso sintético T1-B: la primera llamada a `work` construye una tabla de 5000 cuadrados y las siguientes la reutilizan, como un caché que se llena una vez. El bloque cuenta cuántas corridas medidas pagaron esa construcción: sin warmup es 1 de 5, con warmup es 0 de 5. El mismo fixture viaja a CI light más adelante, y se reproduce en la laptop del estudiante sin credenciales externas.",
      ],
      code: {
        language: 'python',
        title: "bench.py",
        code: `import statistics
import time

tabla = {}
contador = {"construcciones": 0}

def work():
    """La primera llamada construye la tabla (costo en frío); las siguientes la reutilizan."""
    if not tabla:
        contador["construcciones"] += 1
        tabla.update((i, i * i) for i in range(5000))
    return sum(tabla.values())

def medir(runs=5):
    """Mide runs llamadas y cuenta cuántas pagaron la construcción de la tabla."""
    times, con_arranque = [], 0
    for _ in range(runs):
        antes = contador["construcciones"]
        t0 = time.perf_counter()
        work()
        times.append(time.perf_counter() - t0)
        con_arranque += contador["construcciones"] - antes
    return times, con_arranque

# Error: sin warmup, la primera corrida medida paga la construcción
tabla.clear()
times, con_arranque = medir()
print("error: corridas_con_arranque", con_arranque, "de", len(times))

# Corrección: el warmup paga la construcción fuera de la medición
tabla.clear()
work()  # warmup (descartada)
times, con_arranque = medir()
med = statistics.median(times)
spread = max(times) - min(times)
# Tus ms cambian con la máquina: míralos con print(round(med * 1000, 3), round(spread * 1000, 3)).
print("correccion: corridas_con_arranque", con_arranque, "de", len(times))`,
        output: `error: corridas_con_arranque 1 de 5
correccion: corridas_con_arranque 0 de 5`,
      },
      callout: {
        type: "warning",
        title: "Sin warmup",
        content:
          "La primera corrida suele mentir. Publicar el cold start (arranque en frío) como performance del algoritmo engaña al equipo y al PR; el bloque de arriba muestra la corrida que lo paga.",
      },
    },
    {
      heading: "Complejidad y blocking",
      subtopicId: "S37-T2-A",
      paragraphs: [
        "Comparar todos los pares es O(n²) e inutiliza el entity resolution y el grafo cuando `n` crece. El blocking particiona por clave (ciudad, prefijo, ventana) y solo genera candidatos dentro del bloque. La métrica de costo principal es el conteo de pares antes y después del blocking.",
        "Mecanismo: `all_pairs = n*(n-1)//2`; con B bloques de tamaño ~n/B, `blocked_pairs ≈ B * size*(size-1)//2`; `reduction = 1 − blocked/all` (fracción de pares eliminados, en [0,1]). Error: bajar un 1 % el inner loop y dejar n² intacto. Criterio: la reducción de pares se mide y se reporta junto con el mismo resultado de matching sobre el fixture sintético.",
        "Aplicación al caso sintético T2-A: n=100, 10 bloques → all_pairs=4950, blocked=450, reduction≈0.909. En S30 mediste recall de pares útiles; aquí el tradeoff es explícito: un blocking más agresivo que baje el recall no es victoria de escala aunque los pares caigan. Primero se cuenta el costo; el recall sigue siendo el gate del matching.",
      ],
      code: {
        language: 'python',
        title: "blocking_cost.py",
        code: `def blocking_cost(n: int, blocks: int):
    pairs_all = n * (n - 1) // 2
    size = n // blocks
    pairs_b = blocks * size * (size - 1) // 2
    reduction = round(1 - pairs_b / pairs_all, 3)  # fracción eliminada [0,1]
    return pairs_all, pairs_b, reduction

all_pairs, blocked_pairs, reduction = blocking_cost(100, 10)
print("all_pairs", all_pairs)
print("blocked_pairs", blocked_pairs)
print("reduction", reduction)`,
        output: `all_pairs 4950
blocked_pairs 450
reduction 0.909`,
      },
      callout: {
        type: "tip",
        title: "Cuenta pares y recall",
        content:
          "La métrica de costo principal del entity resolution (ER) y el grafo es el conteo de candidatos. Si no cuentas los pares, no sabes si el blocking funciona; si no mides el recall (S30), puedes «ganar» costo y perder matches verdaderos.",
      },
    },
    {
      heading: "Estructuras, vectorización y reducción de candidatos",
      subtopicId: "S37-T2-B",
      paragraphs: [
        "Los `dict`/`set` y los índices invertidos evitan scans O(n) repetidos. La vectorización de S14, que opera sobre arrays enteros en código compilado, ayuda cuando hay arrays densos, pero no sustituye reducir los candidatos antes de features caras. El orden correcto del path de escala es bloquear, indexar y recién después **puntuar** con el modelo o reglas.",
        "Mecanismo: construye el inverted index una vez (ciudad → lista de `entity_id`); la verificación de membership con `set`/`dict` es O(1) en promedio frente a un list scan O(n). Un `set` calcula el hash del valor y va directo a su casilla, mientras que `x in lista` compara elemento por elemento. Error: puntuar el producto cartesiano y luego «optimizar» el scorer. Criterio: los candidatos salen del bloque, no de un scan global costoso.",
        "Aplicación al caso sintético T2-B: filas Lima/Lima/Cusco → bloques {Lima:2, Cusco:1}, y solo comparamos dentro de Lima. Luego el bloque cuenta los pasos de `x in lista` para el último de 10 000 ids: recorre los 10 000, mientras que el `set` lo encuentra sin recorrer. Sin afirmar parentesco ni fraude a partir de la ciudad; es solo clave de blocking sintética de laboratorio.",
      ],
      code: {
        language: 'python',
        title: "inv_index.py",
        code: `from collections import defaultdict

def inverted_index(rows):
    inv = defaultdict(list)
    for city, e in rows:
        inv[city].append(e)
    return {k: len(v) for k, v in inv.items()}

def pasos_en_lista(xs, x):
    """Lo que hace x in lista: compara elemento por elemento hasta encontrarlo."""
    pasos = 0
    for v in xs:
        pasos += 1
        if v == x:
            break
    return pasos

rows = [("Lima", "e1"), ("Lima", "e2"), ("Cusco", "e3")]
blocks = inverted_index(rows)
print("blocks", blocks)

ids = [f"e{i}" for i in range(10_000)]
vistos = set(ids)  # se construye una vez; cada consulta va directo por el hash
print("lista_pasos_para_e9999", pasos_en_lista(ids, "e9999"))
print("set_encuentra_e9999", "e9999" in vistos)`,
        output: `blocks {'Lima': 2, 'Cusco': 1}
lista_pasos_para_e9999 10000
set_encuentra_e9999 True`,
      },
      callout: {
        type: "tip",
        title: "Primero el índice",
        content:
          "Construye el índice o la clave de blocking primero; el scorer caro opera sobre candidatos ya reducidos.",
      },
    },
    {
      heading: "Generadores: procesar un lote a la vez",
      paragraphs: [
        "Una **función generadora** entrega valores de uno en uno: conserva el punto donde quedó y continúa cuando un `for` pide el siguiente. Existe para procesar datos por partes sin crear primero una lista con todos los resultados en memoria.",
        "Dentro de esta función, `yield` entrega un valor y pausa el trabajo; no termina la función como lo haría `return`. En el ejemplo, `chunks` entrega primero `[0, 1, 2]`, luego `[3, 4, 5]` y continúa hasta el lote final `[9]`.",
        "El `for` recibe cada lote, lo imprime y suma su tamaño antes de pedir el siguiente. Así se recorren los diez valores sin guardar a la vez una segunda lista con todos los lotes.",
        "Paso guiado: cambia el tamaño de 3 a 4 y predice los lotes antes de ejecutar; lo correcto es `[0, 1, 2, 3]`, `[4, 5, 6, 7]` y `[8, 9]`. Después, devuelve el tamaño a 3 y ejecuta el bloque: deben aparecer cuatro lotes y `completo True`.",
      ],
      code: {
        language: 'python',
        title: "generator_chunks.py",
        code: `def chunks(xs, size):
    for i in range(0, len(xs), size):
        yield xs[i:i + size]

data = list(range(10))
total = 0
for lote in chunks(data, 3):
    print("lote", lote)
    total += len(lote)
print("completo", total == len(data))`,
        output: `lote [0, 1, 2]
lote [3, 4, 5]
lote [6, 7, 8]
lote [9]
completo True`,
      },
    },
    {
      heading: "Dtypes, chunking y lectura columnar",
      subtopicId: "S37-T3-A",
      paragraphs: [
        "Elegir `dtypes` más estrechos (`int32` vs. `int64`, categorías) reduce memoria: un `int32` ocupa la mitad que un `int64` por elemento si el dominio cabe. El chunking procesa el dataset por ventanas para no caer en OOM. El enfoque columnar lee solo las columnas usadas (`id`, `amount`) en lugar del registro ancho. Ese registro arrastra un blob (un campo grande, como un archivo o un texto libre) que el scorer no usa.",
        "Mecanismo: mide bytes por elemento (`array.itemsize` o el dtype de la librería que uses) y declara una cota (bound) de memoria, el máximo de bytes que el lote puede ocupar. Elige el tamaño de chunk como tradeoff entre el overhead del bucle y el pico de RAM, y proyecta las columnas antes de calcular features. Error: cargar todo en RAM «porque en mi laptop cabe». Criterio: el job documenta `chunk_sizes`, `col_subset` y un bound de bytes medible sobre el fixture sintético.",
        "Aplicación al caso sintético T3-A: `range(10)` en chunks de 3 → `[3,3,3,1]`; subset `['id','amount']`; `int32` vs. `int64` con `itemsize`, contra una cota de 48 bytes: 10 valores `int32` ocupan 40 y caben, 10 `int64` ocupan 80 y no. Didáctica con listas y `array.array`; el mismo criterio aplica a formatos columnares cuando el stack del curso ya los introdujo.",
      ],
      code: {
        language: 'python',
        title: "chunks_dtype.py",
        code: `import array

def chunks(xs, size):
    for i in range(0, len(xs), size):
        yield xs[i:i + size]

def project(row, cols):
    """Proyección columnar: solo las columnas que usa el scorer."""
    return {c: row[c] for c in cols}

data = list(range(10))
sizes = [len(c) for c in chunks(data, 3)]
row = {"id": 1, "amount": 10, "blob": "xx", "notes": "n/a"}
i32, i64 = array.array("i").itemsize, array.array("q").itemsize
LIMITE_BYTES = 48  # cota (bound) de memoria acordada para este lote
print("chunk_sizes", sizes)
print("col_subset", list(project(row, ["id", "amount"])))
print("bytes_int32", len(data) * i32, "cabe", len(data) * i32 <= LIMITE_BYTES)
print("bytes_int64", len(data) * i64, "cabe", len(data) * i64 <= LIMITE_BYTES)`,
        output: `chunk_sizes [3, 3, 3, 1]
col_subset ['id', 'amount']
bytes_int32 40 cabe True
bytes_int64 80 cabe False`,
      },
      callout: {
        type: "tip",
        title: "Chunk size y bound",
        content:
          "Tradeoff overhead vs. memoria. Demasiado pequeño: overhead; demasiado grande: OOM. Mide `itemsize` y el pico; no adivines el dtype.",
      },
    },
    {
      heading: "Caché, invalidación y out-of-core",
      subtopicId: "S37-T3-B",
      paragraphs: [
        "**Guardar en caché** features o resultados de blocking acelera las re-runs, pero un cache stale (obsoleto) miente. La clave incluye la versión del feature set y el cutoff de datos (punto de corte temporal de los datos). **Out-of-core** (fuera de memoria principal) significa no asumir que todo cabe en RAM: chunk o spill (volcar a disco) cuando `n` crece en el batch de triage.",
        "Mecanismo: `put(key, value)`; hit si `key ∈ store`; al cambiar la versión del feature set (p. ej. `fs-v1 → fs-v2`) o el cutoff, la key nueva no pega y se recomputa. Error: cache infinito sin versión de schema. Criterio: se documenta `invalidate_on = version_or_cutoff` y `ooc = chunk_if_needed` de forma explícita.",
        "Aplicación al caso sintético T3-B: con la clave `'scores'`, sin versión, la consulta de `fs-v2` pega y devuelve los scores de `fs-v1`. Con la clave `('fs-v1', '2026-01-01')`, la misma consulta falla y obliga a recalcular. Solo estructuras en memoria didácticas; sin Redis ni servicios externos en el ejercicio del estudiante.",
      ],
      code: {
        language: 'python',
        title: "cache.py",
        code: `# Error: la clave solo lleva el nombre del resultado, sin versión ni cutoff
cache = {"scores": "scores-fs-v1"}
pedido = "fs-v2"  # el feature set cambió
print("error: hit", "scores" in cache, "valor", cache.get("scores"), "pedido", pedido)

# Corrección: la clave incluye la versión del feature set y el cutoff
cache = {("fs-v1", "2026-01-01"): "scores-fs-v1"}
key = (pedido, "2026-01-01")
hit = key in cache
print("correccion: hit", hit, "valor", cache.get(key, "recalcular"))`,
        output: `error: hit True valor scores-fs-v1 pedido fs-v2
correccion: hit False valor recalcular`,
      },
      callout: {
        type: "warning",
        title: "Cache stale",
        content:
          "Invalidar es parte del diseño. Mantén versionadas las features y el cutoff; no reutilices scores de un schema viejo.",
      },
    },
    {
      heading: "Performance budget y tests",
      subtopicId: "S37-T4-A",
      paragraphs: [
        "Un **performance budget** fija límites: p95 latency < X ms, memoria < Y, pares candidatos < Z. Un test de regresión de performance falla el PR si se rompe el budget sobre el mismo fixture. Como el tiempo varía entre máquinas y corridas, el test compara la mediana de varias corridas con un margen, o una métrica estable como el número de pares. CI light corre un bench corto; el nightly puede ser más largo y estricto.",
        "Mecanismo: `pass = measured_ms ≤ budget_ms` (y análogos para memoria/pares). Error: «en mi máquina pasa» sin umbral en CI. Criterio: el budget se acuerda con el dueño del servicio de triage y se versiona junto al dataset de bench sintético del repositorio.",
        "Aplicación al caso sintético T4-A: budget de 50 ms, measured 12 ms → `pass = True`. Si un cambio de scorer sube a 80 ms, el bloque imprime `pass False`: el test falla y se exige justificar o revertir. Sin red real; medición local del proxy de trabajo del laboratorio.",
      ],
      code: {
        language: 'python',
        title: "budget.py",
        code: `def budget_pass(budget_ms: float, measured_ms: float):
    return measured_ms <= budget_ms, budget_ms, measured_ms

for measured in (12, 80):
    ok, budget_ms, measured_ms = budget_pass(50, measured)
    print("pass", ok, "budget_ms", budget_ms, "measured_ms", measured_ms)`,
        output: `pass True budget_ms 50 measured_ms 12
pass False budget_ms 50 measured_ms 80`,
      },
      callout: {
        type: "tip",
        title: "CI light",
        content:
          "Bench corto en PR; largo en nightly. Mismo dataset de bench; no cambies `n` en silencio.",
      },
    },
    {
      heading: "Costo total, claridad y no microoptimización",
      subtopicId: "S37-T4-B",
      paragraphs: [
        "El costo total incluye ingeniería humana, cómputo y riesgo de bugs. Una microoptimización del 2 % que oscurece el código suele ser pérdida neta. El entregable de escala es el reporte antes/después **con el mismo resultado**, dataset y límites. No es un leaderboard (tabla de clasificación) de microbenchmarks, pruebas de velocidad aisladas y desconectadas del path de producción.",
        "Mecanismo: `speedup = before_ms / after_ms` (ratio, no resta). `pair_factor = round(before_pairs / after_pairs, 1)` dice «cuántas veces menos pares»; no lo confundas con `reduction = 1 − after/before` de T2-A (fracción eliminada). `micro_only` es True cuando los pares no bajaron, es decir, cuando la ganancia vino solo de pulir el código. El PR explica el tradeoff en español profesional.",
        "Aplicación al caso sintético T4-B: before 100 ms / 1e6 pares → after 20 ms / 5e4 pares. Eso da `speedup = 5×` y `pair_factor = 20×`, o `reduction = 0.95` si lo reportas como fracción. El cambio ahorra el 80 % del tiempo (gain 0.80), y el equipo lo prefiere al rewrite opaco de un 2 %. La regla del laboratorio: si la microoptimización ahorra menos del 5 % (`micro_gain < 0.05`) y el cambio de algoritmo ahorra más, se queda el código claro. Datos sintéticos del path de Red Andina ficticia.",
      ],
      code: {
        language: 'python',
        title: "before_after.py",
        code: `def speedup(before_ms, after_ms):
    return before_ms / after_ms

def pair_factor(before_pairs, after_pairs):
    """Cuántas veces menos pares (un ratio). No es la reduction [0,1] de T2-A."""
    return round(before_pairs / after_pairs, 1)

before = {"ms": 100, "pairs": 1_000_000}
after = {"ms": 20, "pairs": 50_000}
print("speedup", speedup(before["ms"], after["ms"]))
print("pair_factor", pair_factor(before["pairs"], after["pairs"]))
print("micro_only", after["pairs"] == before["pairs"])`,
        output: `speedup 5.0
pair_factor 20.0
micro_only False`,
      },
      callout: {
        type: "info",
        title: "Entregable",
        content:
          "El mismo resultado, dataset, hardware y límites. Before/after legible para el revisor humano del PR.",
      },
    },
  ],
  iDo: {
    intro: "Te muestro 8 demos de medición, blocking, memoria y budgets del path de escala del triage sobre el caso sintético Red Andina (sin PII real).",
    steps: [
      {
        demoId: "S37-T1-A-DEMO",
        subtopicId: "S37-T1-A",
        environment: "local-python",
        description: "Demo: wall, CPU, pico de memoria y hot path (cProfile) del trabajo sintético con n.",
        preamble:
          "En el path de escala del triage sintético (`CASO-LIM-037`), un «se siente más rápido» no pasa el gate: necesitas wall, CPU, pico de alocaciones y el nombre de la función caliente. En esta demo un `path` llama a `cheap` y luego a `expensive` con `n=10000`. No escribas aún: predice qué función gana en `cProfile` y por qué la demo imprime `same_result` y el pico en lugar de los milisegundos, que cambian con cada máquina. Si omites `n` o mides un tramo frío del `import`, el revisor no puede comparar PRs.",
        code: {
          language: 'python',
          title: "s37_t1_a_demo.py",
          code: `import cProfile
import time
import tracemalloc

def expensive(n: int) -> int:
    acc = [i * i for i in range(n)]
    return sum(acc)

def cheap(n: int) -> int:
    return n

def path(n: int) -> int:
    cheap(n)
    return expensive(n)

def wall_cpu_mem(n: int):
    first = path(n)  # warmup: la primera llamada no se mide
    t0, c0 = time.perf_counter(), time.process_time()
    result = path(n)
    wall = (time.perf_counter() - t0) * 1000
    cpu = (time.process_time() - c0) * 1000
    tracemalloc.start()
    path(n)  # peak del path real, no de una alocación aparte
    _cur, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return round(wall, 3), round(cpu, 3), first == result, peak

def hot_fn(n: int) -> str:
    pr = cProfile.Profile()
    pr.enable()
    path(n)
    pr.disable()
    times = {}
    for e in pr.getstats():
        if hasattr(e.code, "co_name"):
            times[e.code.co_name] = times.get(e.code.co_name, 0.0) + e.inlinetime
    return max(["cheap", "expensive"], key=lambda f: times.get(f, 0.0))

n = 10_000
wall_ms, cpu_ms, same_result, peak = wall_cpu_mem(n)
# Tus ms cambian con la máquina: míralos con print(wall_ms, cpu_ms).
print("n", n)
print("same_result", same_result)
print("peak_cubre_la_lista", peak > n * 8)
print("hot_fn", hot_fn(n))`,
          output: `n 10000
same_result True
peak_cubre_la_lista True
hot_fn expensive`,
        },
        why: "`perf_counter` mide el wall time con un reloj monótono; `process_time`, el CPU del proceso; `tracemalloc` debe envolver el **work real**, no una alocación aparte; `cProfile` nombra el hot path después de saber que el wall importa. Los ms exactos varían por máquina, así que la demo los mide después de un warmup y publica lo que no cambia: `same_result`, si el pico cubre la lista y `hot_fn expensive`. En We Do repararás `n=0` y medirás CPU/peak del work.",
        retrospective:
          "Si puedes explicar por qué un wall sin `n` no es comparable y por qué `expensive` debe ganar a `cheap` sin mirar el código, ya tienes el hábito de medir el path caliente. El error clásico es micro-shave de un loop que ni es hot. En We Do corregirás el reporte de medición y el predicado `same_result`.",
      },
      {
        demoId: "S37-T1-B-DEMO",
        subtopicId: "S37-T1-B",
        environment: "local-python",
        description: "Demo: el warmup paga la construcción en frío; luego mediana y spread de 5 runs.",
        preamble:
          "Un solo run frío mezcla `import`, cachés de CPU y el algoritmo; el PR de escala del triage no puede basarse en eso. En esta demo la primera llamada a `work()` construye una tabla, el warmup paga esa construcción y luego se miden 5 runs con su mediana y su spread. No escribas: predice cuántas construcciones caen dentro de las 5 corridas medidas y por qué la demo imprime ese conteo en lugar de milisegundos. Si publicas el cold start, engañas al equipo y al budget.",
        code: {
          language: 'python',
          title: "s37_t1_b_demo.py",
          code: `import statistics
import time

tabla = {}
contador = {"construcciones": 0}

def work():
    """Primera llamada: construye la tabla (costo en frío). Las demás la reutilizan."""
    if not tabla:
        contador["construcciones"] += 1
        tabla.update((i, i * i) for i in range(3000))
    return sum(tabla.values())

work()  # warmup (descartada): aquí se paga la construcción
en_warmup = contador["construcciones"]
times = []
for _ in range(5):
    t0 = time.perf_counter()
    work()
    times.append(time.perf_counter() - t0)
med = statistics.median(times)
spread = max(times) - min(times)
# Tus ms cambian con la máquina: míralos con print(round(med * 1000, 3), round(spread * 1000, 3)).
print("construcciones_en_warmup", en_warmup)
print("construcciones_medidas", contador["construcciones"] - en_warmup)
print("n_runs", len(times))`,
          output: `construcciones_en_warmup 1
construcciones_medidas 0
n_runs 5`,
        },
        why: "El warmup descarta distorsión de arranque; la mediana es robusta a un outlier; el spread (max−min) es nota de variabilidad con N chico, no un p95 de producción. No uses el promedio de tiempos inventados ni un solo run frío como «verdad». En We Do medirás de verdad y forzarás `discard_first`.",
        retrospective:
          "Bench serio = warmup + N runs + mediana + nota de variabilidad. El error clásico es el promedio de números inventados o un solo run frío vendido como performance del algoritmo. Pregunta: si publicas el cold start y el budget de CI light es justo, ¿quién paga el flaky? We Do: medir de verdad, `discard_first` y proxy de cola con nombre.",
      },
      {
        demoId: "S37-T2-A-DEMO",
        subtopicId: "S37-T2-A",
        environment: "local-python",
        description: "Demo: all_pairs vs. blocked_pairs derivados de n y bloques.",
        preamble:
          "Escalar entity resolution no empieza por shave del scorer: empieza por contar cuántos pares entran al scorer. En la demo, `n=4` y 2 bloques: 6 pares completos vs. 2 bloqueados. No escribas: predice por qué `all_p > blk` y qué implica para el wall del matching. Si no cuentas pares, no sabes si el blocking sirve; si bajas recall por un blocking ciego, no es victoria de escala (puente S30).",
        code: {
          language: 'python',
          title: "s37_t2_a_demo.py",
          code: `def pair_count(n: int) -> int:
    return n * (n - 1) // 2

def blocked_pairs(n: int, blocks: int) -> int:
    size = n // blocks
    return blocks * size * (size - 1) // 2

n, blocks = 4, 2
all_p = pair_count(n)
blk = blocked_pairs(n, blocks)
print("all_pairs", all_p)
print("blocked", blk)
print("ok", all_p > blk)`,
          output: `all_pairs 6
blocked 2
ok True`,
        },
        why: "`n*(n-1)//2` son pares no ordenados sin diagonal; el blocked asume bloques de tamaño `n//blocks`; la métrica de costo del path de Red Andina es el conteo de candidatos, no el «feeling» del loop. Un blocking agresivo que baje el recall no es victoria. En We Do corregirás `n*n` y calcularás `reduction`.",
        retrospective:
          "Contar pares es el primer instrumento de escala del matching. El error clásico es mirar solo ms del scorer con n² intacto o celebrar un blocking que baje recall (S30). Pregunta: si `all_p` no cae, ¿qué ganas micro-shaveando el inner loop? We Do: fórmula correcta, `reduction` y preferir blocking a microopt.",
      },
      {
        demoId: "S37-T2-B-DEMO",
        subtopicId: "S37-T2-B",
        environment: "local-python",
        description: "Demo: tamaño de bloque Lima en inverted index.",
        preamble:
          "Antes de features caras del matching, se reduce el espacio de candidatos. En la demo un índice invertido por ciudad sintética (Lima×2, Cusco×1) muestra tamaños de bloque. No escribas: predice el tamaño de Lima y el flag `ok`. La ciudad es solo clave de blocking de laboratorio: no afirma parentesco ni fraude. Si puntúas el producto cartesiano y «optimizas» el scorer después, invertiste el orden del path de escala.",
        code: {
          language: 'python',
          title: "s37_t2_b_demo.py",
          code: `from collections import defaultdict

def block_sizes(rows):
    inv = defaultdict(list)
    for city, eid in rows:
        inv[city].append(eid)
    return {k: len(v) for k, v in inv.items()}

sizes = block_sizes([("Lima", "e1"), ("Lima", "e2"), ("Cusco", "e3")])
print("blocks", sizes)
print("structure", "inverted_index")
print("ok", sizes.get("Lima") == 2)`,
          output: `blocks {'Lima': 2, 'Cusco': 1}
structure inverted_index
ok True`,
        },
        why: "`defaultdict(list)` agrupa `entity_id` por clave; el scorer opera dentro del bloque; membership con set/dict es O(1) en promedio frente a un list scan, que en la teoría recorre los 10 000 ids. Ciudad es clave de lab, no señal de parentesco. En We Do practicarás set vs. list_scan, count de Lima y el orden block→score.",
        retrospective:
          "Indexar primero es optimización de verdad: el scorer opera dentro del bloque. El error clásico es scan lineal repetido o puntuar el cartesiano «porque el scorer es el cuello». Pregunta: si Cusco tuviera 3 filas, ¿cuántos pares locales predices dentro de Cusco? We Do: set vs. list_scan, count del bloque y orden block→score.",
      },
      {
        demoId: "S37-T3-A-DEMO",
        subtopicId: "S37-T3-A",
        environment: "local-python",
        description: "Demo: tamaños de chunk, subset columnar y bound de memoria por itemsize.",
        preamble:
          "El batch de features del triage puede caber en la laptop del lab y reventar en el worker nocturno. En esta demo se planifican chunks de 10 con size 3 (`[3,3,3,1]`), se proyectan solo `id`/`amount` (sin `blob`) y se compara bound int32 vs. int64. No escribas: predice por qué `blob` no debe viajar y por qué el bound de int32 es menor. Si cargas la tabla ancha «porque cabe», el OOM llega en silencio con `n` real.",
        code: {
          language: 'python',
          title: "s37_t3_a_demo.py",
          code: `import array

def chunk_sizes(n: int, size: int):
    return [size] * (n // size) + ([n % size] if n % size else [])

def project(row, cols):
    return {c: row[c] for c in cols}

sizes = chunk_sizes(10, 3)
row = {"id": 1, "amount": 10, "blob": "xx", "notes": "n/a"}
subset = project(row, ["id", "amount"])
i32 = array.array("i").itemsize
i64 = array.array("q").itemsize
bound_i32 = 10 * i32
bound_i64 = 10 * i64
print("chunk_sizes", sizes)
print("col_subset", list(subset.keys()))
print("bound_i32", bound_i32)
print("ok", sizes == [3, 3, 3, 1] and "blob" not in subset and bound_i32 < bound_i64)`,
          output: `chunk_sizes [3, 3, 3, 1]
col_subset ['id', 'amount']
bound_i32 40
ok True`,
        },
        why: "El chunk acota el pico de RAM; el subset columnar reduce I/O y memoria al dejar fuera blobs; `itemsize` justifica dtype angosto con bytes medibles, no con intuición de «int64 siempre seguro». En We Do planificarás chunks con ceil, proyectarás columnas y elegirás int32 por itemsize.",
        retrospective:
          "Memoria se diseña: chunks, columnas y dtypes con bound medible. El error clásico es `load_all` + int64 por defecto «porque en mi laptop cabe». Pregunta: si `blob` viaja al worker, ¿qué crece aunque el scorer no lo use? We Do: ceil de chunks, proyección y itemsize.",
      },
      {
        demoId: "S37-T3-B-DEMO",
        subtopicId: "S37-T3-B",
        environment: "local-python",
        description: "Demo: put, hit e invalidación por cambio de versión.",
        preamble:
          "Guardar features o pares de blocking acelera re-runs del triage, pero un cache sin versión de feature set miente al matching. En la demo se hace put con `fs-v1` (hit) y se consulta `fs-v2` (miss). No escribas: predice ambos hits y el `ok`. Si reutilizas scores de un schema viejo, el «speedup» es stale y puede romper `same_result` en silencio.",
        code: {
          language: 'python',
          title: "s37_t3_b_demo.py",
          code: `def cache_put(store, key, value):
    store[key] = value

store = {}
key_v1 = ("fs-v1", "2026-01-01")
cache_put(store, key_v1, {"n_pairs": 1000})
hit_v1 = key_v1 in store
key_v2 = ("fs-v2", "2026-01-01")
hit_v2 = key_v2 in store  # miss tras cambio de versión
print("hit_v1", hit_v1)
print("hit_v2", hit_v2)
print("ok", hit_v1 and not hit_v2)`,
          output: `hit_v1 True
hit_v2 False
ok True`,
        },
        why: "La key incluye versión y cutoff; el miss tras bump de versión es la invalidación visible; out-of-core (chunk) se documenta junto a la política de cache. Un hit con schema viejo no es victoria de performance. En We Do armarás la key completa, detectarás stale y acotarás RAM con chunks.",
        retrospective:
          "Hit/miss y versión son parte del diseño del path de triage, no un añadido de último momento. El error clásico es cache infinito sin schema de feature set. Pregunta: si `hit_v2` fuera True con solo `fs-v1` guardado, ¿qué dato falso recibiría el matching? We Do: key completa, miss por versión y OOC por chunks.",
      },
      {
        demoId: "S37-T4-A-DEMO",
        subtopicId: "S37-T4-A",
        environment: "local-python",
        description: "Demo: un budget que pasa con 10 ms y se rompe con 80 ms.",
        preamble:
          "El PR de escala del triage no se aprueba porque «se siente más rápido»: se aprueba si measured ≤ budget en el fixture acordado. En la demo, measured 10 ms cabe en el budget de 50 ms y 80 ms lo rompe; un `assert` final detiene el script si el caso de 10 ms dejara de pasar. No escribas: predice los dos booleanos y fíjate que se publican ambos números. Si el test no puede fallar, no es un budget; es decoración de CI.",
        code: {
          language: 'python',
          title: "s37_t4_a_demo.py",
          code: `def under_budget(budget_ms: float, measured_ms: float) -> bool:
    return measured_ms <= budget_ms

budget = 50
for measured in (10, 80):
    print("measured", measured, "budget", budget, "pasa", under_budget(budget, measured))
assert under_budget(budget, 10), "10 ms debe caber en el budget de 50 ms"`,
          output: `measured 10 budget 50 pasa True
measured 80 budget 50 pasa False`,
        },
        why: "El test de regresión de performance compara measured contra umbral versionado con el dataset de bench; CI light corre bench corto; nightly puede ser más estricto. Publicar budget y measured juntos deja evidencia en el PR. En We Do practicarás signo correcto, fail real y multi-métrica.",
        retrospective:
          "Budget = umbral versionado que el PR puede romper en rojo. El error clásico es assert siempre verde o publicar solo el booleano sin budget/measured. Pregunta: si measured es 10 y budget 50, ¿qué falta en el PR si omites los dos números? We Do: pass, fail real y tres dimensiones a la vez.",
      },
      {
        demoId: "S37-T4-B-DEMO",
        subtopicId: "S37-T4-B",
        environment: "local-python",
        description: "Demo: speedup y pair_factor con same_result.",
        preamble:
          "El entregable de escala no es un leaderboard de microbenchmarks: es before/after con el mismo resultado, ratio de wall y factor de pares. En la demo, 100→25 ms (speedup 4×), 1e6→5e4 pares (factor 20) y `result=42` en ambos lados. No escribas: predice speedup, pair_factor y por qué `micro_only` es False. Si omites dataset/hardware o rompes `same_result`, el PR no es comparable.",
        code: {
          language: 'python',
          title: "s37_t4_b_demo.py",
          code: `def speedup(before_ms: float, after_ms: float) -> float:
    return before_ms / after_ms

def pair_factor(before_pairs: int, after_pairs: int) -> float:
    return round(before_pairs / after_pairs, 1)

before = {"ms": 100, "pairs": 1_000_000, "result": 42}
after = {"ms": 25, "pairs": 50_000, "result": 42}
same = before["result"] == after["result"]
print(speedup(before["ms"], after["ms"]))
print("pair_factor", pair_factor(before["pairs"], after["pairs"]))
print("same_result", same)
print("micro_only", after["pairs"] == before["pairs"])`,
          output: `4.0
pair_factor 20.0
same_result True
micro_only False`,
        },
        why: "`speedup = before/after` (ratio, no resta ni inverso); `pair_factor` es «cuántas veces menos pares» (un ratio con un decimal), distinto de `reduction` en [0,1] de T2-A; `same_result` se calcula sobre salidas. `micro_only` se calcula: es True si los pares no bajaron, y aquí bajaron porque ganó el blocking. En We Do practicarás ratio correcto, claridad vs. 2 % y las claves del reporte.",
        retrospective:
          "Before/after con ratio, pares y `same_result` es el lenguaje del PR de escala. El error clásico es publicar after/before o un 2 % opaco sin dataset. Pregunta: ¿por qué `pair_factor` no es lo mismo que `reduction`? We Do: speedup, preferencia de claridad y reporte completo.",
      },
    ],
  },
  weDo: {
    intro: "Laboratorio de escala del triage (24 retos). E1 repara el defecto de medición o de costo, E2 fija la política y E3 transfiere el criterio al reporte before/after. Fixtures sintéticos Red Andina; sin PII real. Cada reto exige un predicado calculado, no solo imprimir un lema.",
    steps: [
      {
        id: "S37-T1-A-E1",
        subtopicId: "S37-T1-A",
        kind: "guided",
        title: "Wall con n del fixture",
        preamble:
          "- **Contexto:** en el lab de Red Andina el primer dato del reporte de escala es el wall del work sintético; sin el tamaño del input, dos PRs no son comparables.\n- **Meta:** medir wall con `perf_counter` y reportar el `n` real del fixture (`1000`).\n- **Éxito:** `n 1000` / `metric wall` / `ok True`.\n- **Límites:** no dejes `n=0`; no inventes ms fijos; solo fixture sintético sin PII.",
        instruction:
          "1. Abre el starter: el wall se mide bien, pero `print(\"n\", 0)` ignora el fixture.\n2. Usa el `n = 1000` ya definido al reportar.\n3. Mantén `metric` en `\"wall\"`; `ok` comprueba que `work` devolvió la suma de 0 a n-1, `n*(n-1)//2`.\n4. Imprime solo `n`, `metric` y `ok` en ese orden.",
        hint: "Todo wall_ms viaja con su n.",
        hints: ["Todo wall_ms viaja con su n.", "print('n', n) con n=1000 del fixture."],
        edgeCases: ["ms sin n", "fixture sintético Red Andina"],
        tests: "Salida alinea con solution output; predicado de dominio sobre fixture sintético.",
        feedback:
          "Un `wall_ms` sin `n` no sirve al revisor: no sabes si el fixture creció en silencio. El número viaja con su tamaño; si no, el «speedup» es teatro entre datasets distintos.",
        retrospective:
          "Toda métrica de tiempo de un path de triage lleva el `n` del fixture. El error clásico es medir bien y reportar mal. Siguiente (E2): sumar CPU y peak del **mismo** work.",
        starterCode: {
          language: 'python',
          title: "s37-t1-a-e1.py",
          code: `# E1 — wall con n (Red Andina sintético, sin PII real)
# DEFECT: mide wall pero reporta n=0 (el fixture n no viaja al reporte)
import time
n = 1000

def work(n: int) -> int:
    return sum(range(n))

t0 = time.perf_counter()
result = work(n)
wall_ms = round((time.perf_counter() - t0) * 1000, 3)  # tus ms: print(wall_ms)
print("n", 0)  # DEFECT: debe ser n
print("metric", "wall")
print("ok", result == n * (n - 1) // 2)  # la suma de 0 a n-1 que debe dar work
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t1-a-e1.py",
          code: `import time
n = 1000

def work(n: int) -> int:
    return sum(range(n))

t0 = time.perf_counter()
result = work(n)
wall_ms = round((time.perf_counter() - t0) * 1000, 3)  # tus ms: print(wall_ms)
print("n", n)
print("metric", "wall")
print("ok", result == n * (n - 1) // 2)  # la suma de 0 a n-1 que debe dar work
`,
          output: `n 1000
metric wall
ok True`,
        },
      },
      {
        id: "S37-T1-A-E2",
        subtopicId: "S37-T1-A",
        kind: "independent",
        title: "Wall, CPU y peak del work",
        preamble:
          "- **Contexto:** un solo wall no dice si el path es I/O-bound o si se va de RAM; en CI light del triage necesitas wall, CPU y pico del **work medido**.\n- **Meta:** completar medición con `perf_counter`, `process_time` y `tracemalloc` sobre `work(n)` con `n=5000`.\n- **Éxito:** `metricas ['cpu_ms', 'peak_kb', 'wall_ms']` / `peak_cubre_la_lista True` / `n 5000`.\n- **Límites:** no midas el peak de una alocación aparte; no dejes `n 0`; no escribas un resultado a mano en lugar de medirlo.",
        instruction:
          "1. Revisa el starter: solo mide wall, `work` no reserva ninguna lista y `n` sale en `0`.\n2. Cambia `work` para que construya `acc = list(range(n))` y devuelva `sum(acc)`: así `tracemalloc` tiene algo que medir.\n3. Mide CPU con `process_time` alrededor de `work(n)` y guárdalo como `cpu_ms` en `medidas`.\n4. Envuelve `work(n)` con `tracemalloc.start/stop`, guarda el peak en KB como `peak_kb` e imprime si cubre la lista y el `n` del fixture.",
        hint: "Wall=reloj; CPU=process_time; peak=tracemalloc del work medido.",
        hints: [
          "Mide wall con perf_counter y CPU con process_time.",
          "Envuelve work(n) con tracemalloc.start/stop y lee get_traced_memory()[1] como peak del path.",
          "Una lista de n enteros ocupa al menos n * 8 bytes de punteros: el peak del work debe superarlo.",
        ],
        edgeCases: ["solo wall", "peak de alocación ajena al work"],
        tests: "Salida alinea con solution output; predicado de dominio sobre fixture sintético.",
        feedback:
          "Wall, CPU y peak del path juntos evitan optimizar la métrica equivocada o ignorar OOM. Un peak medido fuera de `work` engaña al budget de memoria del PR de escala.",
        retrospective:
          "Medir tres señales del mismo `work` es política de CI light, no un checklist vacío. El error clásico es escribir el resultado a mano o envolver con `tracemalloc` una alocación aparte. Pregunta: si wall es bajo pero peak del path real supera el budget de RAM, ¿qué optimizas primero y por qué? Luego (E3): `same_result` se calcula, no se declara.",
        starterCode: {
          language: 'python',
          title: "s37-t1-a-e2.py",
          code: `# E2 — wall + CPU + peak del work con n (sintético, sin PII)
# DEFECT: no mide CPU ni peak; reporta n=0
import time
import tracemalloc
n = 5000

def work(n: int) -> int:
    return sum(range(n))  # no reserva ninguna lista: tracemalloc no vería nada

t0 = time.perf_counter()
work(n)
wall_ms = (time.perf_counter() - t0) * 1000
# DEFECT: falta process_time y tracemalloc sobre work
medidas = {"wall_ms": wall_ms}
print("metricas", sorted(medidas))
print("peak_cubre_la_lista", None)  # DEFECT: falta medir el peak
print("n", 0)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t1-a-e2.py",
          code: `import time
import tracemalloc
n = 5000

def work(n: int) -> int:
    acc = list(range(n))  # la lista que tracemalloc debe ver en el path
    return sum(acc)

t0 = time.perf_counter()
work(n)
wall_ms = (time.perf_counter() - t0) * 1000
t1 = time.process_time()
work(n)
cpu_ms = (time.process_time() - t1) * 1000
tracemalloc.start()
work(n)  # peak del work, no de una alocación aparte
_cur, peak = tracemalloc.get_traced_memory()
tracemalloc.stop()
medidas = {"wall_ms": wall_ms, "cpu_ms": cpu_ms, "peak_kb": peak / 1024}
print("metricas", sorted(medidas))
print("peak_cubre_la_lista", medidas["peak_kb"] > n * 8 / 1024)
print("n", n)
`,
          output: `metricas ['cpu_ms', 'peak_kb', 'wall_ms']
peak_cubre_la_lista True
n 5000`,
        },
      },
      {
        id: "S37-T1-A-E3",
        subtopicId: "S37-T1-A",
        kind: "transfer",
        title: "same_result se calcula, no se declara",
        preamble:
          "- **Contexto:** el gate de escala de `CASO-LIM-037` exige el mismo resultado funcional antes y después del «optimizar»; un speedup que cambia el score del matching es regresión.\n- **Meta:** hacer que `after_fn` preserve la semántica de `before_fn` y reportar `same_result` como predicado medible.\n- **Éxito:** `same_result True` / `ok True` / `n 3`.\n- **Límites:** no hardcodees `True`; no «arregles» el print sin corregir la función; sin PII.",
        instruction:
          "1. Lee el starter: `after_fn` hace `v + 2` en lugar de `v * 2` (cambia semántica).\n2. Alinea `after_fn` a la misma semántica que `before_fn`.\n3. Calcula `same_result` sobre las tres entradas de `xs` con `all(before_fn(x) == after_fn(x) for x in xs)`: una sola entrada puede coincidir por casualidad.\n4. Imprime `same_result`, `ok` (igual a ese predicado) y `n`, la cantidad de entradas.",
        hint: "Performance sin same_result es regresión.",
        hints: ["Compara before_fn(x) == after_fn(x) para cada x de xs.", "Corrige after_fn para preservar el resultado; ok debe reflejar same_result."],
        edgeCases: ["cambio silencioso de semántica", "fixture sintético Red Andina"],
        tests: "Salida alinea con solution output; predicado de dominio sobre fixture sintético.",
        feedback:
          "`same_result` se calcula comparando salidas de las funciones, no se declara por fe. Con la entrada 10, `v + 10` y `v * 2` coinciden; con 0 y 3 ya no. Sin ese predicado, el PR de escala es regresión disfrazada de optimización.",
        retrospective:
          "Performance sin `same_result` es regresión disfrazada. El error clásico es «optimizar» cambiando el contrato. En el You Do compararás las salidas de `before_path` y `after_path` antes de publicar el speedup.",
        starterCode: {
          language: 'python',
          title: "s37-t1-a-e3.py",
          code: `# E3 — same_result es predicado medible (sintético, sin PII)
# DEFECT: after_fn cambia el resultado funcional
xs = [0, 3, 10]

def before_fn(v):
    return v * 2

def after_fn(v):  # DEFECT: «optimiza» cambiando semántica
    return v + 2

same_result = all(before_fn(x) == after_fn(x) for x in xs)
print("same_result", same_result)
print("ok", same_result)  # queda False hasta corregir after_fn
print("n", len(xs))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t1-a-e3.py",
          code: `xs = [0, 3, 10]  # varias entradas del fixture: una sola puede coincidir por casualidad

def before_fn(v):
    return v * 2

def after_fn(v):
    return v * 2  # misma semántica; el speedup vendría de otra capa

same_result = all(before_fn(x) == after_fn(x) for x in xs)
print("same_result", same_result)
print("ok", same_result)
print("n", len(xs))
`,
          output: `same_result True
ok True
n 3`,
        },
      },
      {
        id: "S37-T1-B-E1",
        subtopicId: "S37-T1-B",
        kind: "guided",
        title: "Mediana de runs reales con warmup",
        preamble:
          "- **Contexto:** el bench del path sintético debe basarse en tiempos medidos, no en enteros de juguete que «se ven bien».\n- **Meta:** ejecutar warmup, medir 3 runs con `perf_counter` y resumir con la mediana, también una corrida de referencia que trae un pico de ruido.\n- **Éxito:** `mediana_ref 2.1` / `n_runs 3` / `llamadas 4`.\n- **Límites:** no uses la media; no publiques ms exactos como contrato (varían por máquina).",
        instruction:
          "1. Abre el starter: `vals = [5, 1, 4]` no son tiempos, `work()` nunca se llama y `ref` se resume con la media.\n2. Llama `work()` una vez (descartada).\n3. Mide 3 runs con `perf_counter` y toma `statistics.median(times)`; tus ms cambian con la máquina, así que no se imprimen.\n4. Resume con la mediana la corrida de referencia `ref` e imprime `mediana_ref`, `n_runs` y `llamadas`.",
        hint: "Mediana de los tiempos medidos, no la media de números inventados.",
        hints: ["Descarta cold start con un work() previo.", "statistics.median(times) sobre los 3 runs post-warmup."],
        edgeCases: ["un solo run", "sintético"],
        tests: "Salida alinea con solution output de S37-T1-B-E1; predicado de dominio sobre fixture sintético.",
        feedback:
          "Mediana + warmup sobre tiempos reales es higiene mínima de bench. Con `ref = [2.1, 2.0, 9.8]` la media da 4.63 por un solo pico; la mediana da 2.1. Inventar enteros «que se ven bien» rompe el PR de escala: el revisor no puede reproducir ni comparar fixtures.",
        retrospective:
          "Inventar enteros «que se ven bien» rompe reproducibilidad del PR de escala: el revisor no puede re-ejecutar el fixture. El error clásico es `statistics.mean` de una lista de juguete. Pregunta: ¿por qué el lab imprime la mediana de una corrida de referencia y no tus ms? Luego (E2): hacer explícito el `discard_first`.",
        starterCode: {
          language: 'python',
          title: "s37-t1-b-e1.py",
          code: `# E1 — mediana de runs reales (sintético, sin PII)
# DEFECT: media de enteros inventados; sin warmup ni medición
import time, statistics

llamadas = {"work": 0}

def work():
    llamadas["work"] += 1
    return sum(i * i for i in range(2000))

vals = [5, 1, 4]  # DEFECT: no son tiempos medidos
ref = [2.1, 2.0, 9.8]
print("mediana_ref", statistics.mean(ref))  # DEFECT: media, no mediana
print("n_runs", len(vals))
print("llamadas", llamadas["work"])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t1-b-e1.py",
          code: `import time, statistics

llamadas = {"work": 0}

def work():
    llamadas["work"] += 1
    return sum(i * i for i in range(2000))

work()  # warmup
times = []
for _ in range(3):
    t0 = time.perf_counter()
    work()
    times.append(time.perf_counter() - t0)
med_ms = statistics.median(times) * 1000  # tus ms: print(round(med_ms, 3))
# Corrida de referencia (ms) con un pico de ruido: la mediana lo ignora, la media no.
ref = [2.1, 2.0, 9.8]
print("mediana_ref", statistics.median(ref))
print("n_runs", len(times))
print("llamadas", llamadas["work"])
`,
          output: `mediana_ref 2.1
n_runs 3
llamadas 4`,
        },
      },
      {
        id: "S37-T1-B-E2",
        subtopicId: "S37-T1-B",
        kind: "independent",
        title: "Warmup: descarta el cold start",
        preamble:
          "- **Contexto:** si el primer run entra a la mediana, el «algoritmo» se carga con el arranque en frío y el budget de CI light se vuelve flaky o engañoso.\n- **Meta:** implementar warmup real: contar las llamadas a `work` y comprobar que sobra exactamente una, la descartada.\n- **Éxito:** `llamadas 4` / `n_runs 3` / `discard_first True`.\n- **Límites:** no cuentes el warmup dentro de `n_runs`; no imprimas `discard_first` a mano: sale de contar llamadas.",
        instruction:
          "1. El starter mide 3 runs sin corrida previa: `llamadas` y `n_runs` coinciden y `discard_first` sale False.\n2. Ejecuta `work()` una vez antes del bucle (descartada).\n3. Mide solo las 3 corridas siguientes.\n4. Imprime `llamadas` (warmup incluido), `n_runs` (solo las medidas) y `discard_first`.",
        hint: "Descarta la primera corrida (cold start).",
        hints: ["Llama work() una vez antes del bucle de medición.", "n_runs es la cantidad de runs post-warmup."],
        edgeCases: ["cold start publicado", "sintético"],
        tests: "Salida alinea con solution output de S37-T1-B-E2; predicado de dominio sobre fixture sintético.",
        feedback:
          "`discard_first` evita reportar el cold start como performance del algoritmo. Si el warmup falla, le mientes al revisor del PR con un número inflado o flaky.",
        retrospective:
          "`discard_first` es política de bench documentada, no un booleano cosmético que se imprime en `True` sin cambiar el flujo. El error clásico es meter el primer run en la mediana y culpar al algoritmo. Pregunta: si `n_runs` incluye el warmup, ¿qué le mientes al revisor del budget? Luego (E3): proxy de cola con N chico.",
        starterCode: {
          language: 'python',
          title: "s37-t1-b-e2.py",
          code: `# E2 — warmup de bench (sintético, sin PII)
# DEFECT: no descarta el primer run
import time

llamadas = {"work": 0}

def work():
    llamadas["work"] += 1
    return sum(range(2000))

times = []
for _ in range(3):
    t0 = time.perf_counter()
    work()
    times.append(time.perf_counter() - t0)
print("llamadas", llamadas["work"])
print("n_runs", len(times))
print("discard_first", llamadas["work"] - len(times) == 1)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t1-b-e2.py",
          code: `import time

llamadas = {"work": 0}

def work():
    llamadas["work"] += 1
    return sum(range(2000))

work()  # warmup descartada
times = []
for _ in range(3):
    t0 = time.perf_counter()
    work()
    times.append(time.perf_counter() - t0)
print("llamadas", llamadas["work"])
print("n_runs", len(times))
print("discard_first", llamadas["work"] - len(times) == 1)
`,
          output: `llamadas 4
n_runs 3
discard_first True`,
        },
      },
      {
        id: "S37-T1-B-E3",
        subtopicId: "S37-T1-B",
        kind: "transfer",
        title: "Proxy de cola y spread (N chico)",
        preamble:
          "- **Contexto:** con pocas muestras no inventas un p95 de producción; reportas un proxy pesimista y el spread, con el nombre del proxy a la vista.\n- **Meta:** de `runs=[1,2,9]` obtener cola `max=9`, `spread=8` y etiqueta `p95_small_n`.\n- **Éxito:** `9` / `spread 8` / `proxy p95_small_n` / `ok True`.\n- **Límites:** no uses `min` como cola; no digas que esto es el p95 real de prod; sintético.",
        instruction:
          "1. Lee el starter: imprime `min` y `spread 0`.\n2. Calcula `tail = max(xs)` y `spread = max - min`.\n3. Mantén el nombre del proxy.\n4. `ok` si `tail == 9` y `spread == 8`.",
        hint: "Con N tiny, max es proxy pesimista; spread = max-min es nota de variabilidad.",
        hints: ["max(xs) y max(xs)-min(xs).", "En prod usa percentil real con más muestras."],
        edgeCases: ["variabilidad alta", "sintético"],
        tests: "Salida alinea con solution output de S37-T1-B-E3; predicado de dominio sobre fixture sintético.",
        feedback:
          "Nombra el proxy y reporta el spread; no lo confundes con un p95 de producción. Con N chico el max es pesimista honesto, no un SLI de prod.",
        retrospective:
          "Nombrar el proxy evita que el equipo trate un max de 3 runs como SLI de producción. El error clásico es esconder la cola o no reportar variabilidad. En budgets (T4) la mediana/p95 reales necesitan más muestras.",
        starterCode: {
          language: 'python',
          title: "s37-t1-b-e3.py",
          code: `# E3 — proxy de cola + spread (sintético, sin PII)
xs = [1, 2, 9]
# DEFECT: usa min y no calcula spread
print(min(xs))
print("spread", 0)
print("proxy", "p95_small_n")
print("ok", True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t1-b-e3.py",
          code: `xs = [1, 2, 9]
tail = max(xs)
spread = max(xs) - min(xs)
print(tail)
print("spread", spread)
print("proxy", "p95_small_n")
print("ok", tail == 9 and spread == 8)
`,
          output: `9
spread 8
proxy p95_small_n
ok True`,
        },
      },
      {
        id: "S37-T2-A-E1",
        subtopicId: "S37-T2-A",
        kind: "guided",
        title: "Pares no ordenados: n*(n-1)//2",
        preamble:
          "- **Contexto:** el costo base del matching sintético se expresa en pares candidatos, no en `n²` con diagonal y dobles.\n- **Meta:** calcular `all_pairs` para `n=10` con la fórmula de combinaciones.\n- **Éxito:** `45` / `n 10` / `ok True`.\n- **Límites:** no uses `n*n` ni `n`; no inventes el 45 sin fórmula.",
        instruction:
          "1. Starter imprime `n * n` (100).\n2. Calcula `pairs = n * (n - 1) // 2`.\n3. Imprime pares, `n` y `ok` si `pairs == 45`.",
        hint: "Pares no ordenados: n*(n-1)//2.",
        hints: ["Pares no ordenados: n*(n-1)//2.", "No cuentes n² ni n. Usa `//`: con `/` Python devuelve `45.0` (float) y un conteo de pares es entero."],
        edgeCases: ["doble conteo", "sintético"],
        tests: "Salida alinea con solution output de S37-T2-A-E1; predicado de dominio sobre fixture sintético.",
        feedback:
          "La fórmula de pares es la base del costo de escala. `n*n` incluye diagonal y dobles: el revisor del path de matching no puede confiar en ese conteo.",
        retrospective:
          "`n*(n-1)//2` excluye diagonal y dobles: es el conteo que el revisor del path de matching puede confiar. El error clásico es `n*n` o inventar el 45 sin fórmula. Pregunta: con `n=10`, ¿qué sobra en el 100 de `n*n`? Luego (E2): `reduction` como fracción eliminada, no residual.",
        starterCode: {
          language: 'python',
          title: "s37-t2-a-e1.py",
          code: `# E1 — pares n*(n-1)/2 (sintético, sin PII)
n = 10
# DEFECT: usa n*n (cuenta diagonales / dobles)
print(n * n)
print("n", n)
print("ok", True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t2-a-e1.py",
          code: `n = 10
pairs = n * (n - 1) // 2
print(pairs)
print("n", n)
print("ok", pairs == 45)
`,
          output: `45
n 10
ok True`,
        },
      },
      {
        id: "S37-T2-A-E2",
        subtopicId: "S37-T2-A",
        kind: "independent",
        title: "Reduction: fracción de pares eliminada",
        preamble:
          "- **Contexto:** el reporte de blocking no basta con «bajaron los pares»: necesitas la fracción eliminada en [0,1], comparable entre fixtures.\n- **Meta:** con `blocked=10` y `all=45`, calcular `round(1 - blocked/all, 3)`.\n- **Éxito:** `0.778` / `ok True` / `blocking True`.\n- **Límites:** no reportes `blocked/all` como reduction; no lo confundas con `pair_factor = all / blocked`, cuántas veces menos pares, que verás en T4-B.",
        instruction:
          "1. Starter imprime `blocked/all_p` (0.222).\n2. Calcula la reducción: qué fracción de los pares evita el bloqueo, redondeada a 3 decimales.\n3. Imprime reduction, `ok` si es 0.778 y `blocking`, que dice si quedaron menos pares que antes.",
        hint: "reduction = 1 - blocked/all (fracción en [0,1]).",
        hints: ["reduction = 1 - blocked/all.", "No confundas con pair_factor = all / blocked de T4-B."],
        edgeCases: ["blocking sin métrica", "sintético"],
        tests: "Salida alinea con solution output de S37-T2-A-E2; predicado de dominio sobre fixture sintético.",
        feedback:
          "`blocked/all` es el residual de candidatos, no la fracción eliminada. `reduction = 1 − blocked/all` vive en [0,1] y se compara entre fixtures; no lo confundas con `pair_factor = all / blocked`, el ratio de T4-B.",
        retrospective:
          "La fracción eliminada es la métrica comparable del blocking; el residual `blocked/all` solo describe lo que quedó. Pregunta: si reduction sube pero el recall de S30 cae, ¿celebras o reabres el gate de matching? Luego (E3): preferir blocking a microopt con números de pares.",
        starterCode: {
          language: 'python',
          title: "s37-t2-a-e2.py",
          code: `# E2 — reducción por blocking (sintético, sin PII)
all_p, blocked = 45, 10
# DEFECT: reporta blocked/all_p en vez de 1 - blocked/all_p
reduction = round(blocked / all_p, 3)
print(reduction)
print("ok", reduction == 0.778)
print("blocking", blocked < all_p)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t2-a-e2.py",
          code: `all_p, blocked = 45, 10
reduction = round(1 - blocked / all_p, 3)
print(reduction)
print("ok", reduction == 0.778)
print("blocking", blocked < all_p)
`,
          output: `0.778
ok True
blocking True`,
        },
      },
      {
        id: "S37-T2-A-E3",
        subtopicId: "S37-T2-A",
        kind: "transfer",
        title: "Preferir blocking a microopt del 1 %",
        preamble:
          "- **Contexto:** en el path O(n²) del triage, bajar un 1 % el inner loop y dejar casi todos los pares es teatro; el blocking de 4950→450 gana en números.\n- **Meta:** comparar los dos caminos en la misma unidad, el costo total: la microoptimización deja todos los pares y abarata cada uno un 1 %; el blocking deja menos pares al costo de siempre.\n- **Éxito:** `caso_a blocking` / `caso_b microopt` / `micro_en_a False`.\n- **Límites:** no devuelvas una opción fija; no compares pares con pares cuando una opción cambia el costo por par.",
        instruction:
          "1. El starter devuelve `\"microopt\"` sin calcular nada.\n2. Calcula `costo_micro = all_pairs * (1 - ahorro_micro)` y `costo_blocking = blocked * 1.0`.\n3. Devuelve la opción de menor costo.\n4. Imprime los dos casos: en `caso_b` los bloques casi no recortan (4920 pares) y gana la microoptimización.",
        hint: "Bajar pares O(n²) domina micro-optimizar.",
        hints: ["Misma unidad: pares × costo por par.", "costo_micro = all_pairs * (1 - ahorro_micro); costo_blocking = blocked * 1.0."],
        edgeCases: ["teatro de 1%", "sintético"],
        tests: "Salida alinea con solution output de S37-T2-A-E3; predicado de dominio sobre fixture sintético.",
        feedback:
          "Priorizar blocking se decide con el costo total (pares por costo de cada par), no con lemas de «código más ingenioso». Con bloques que recortan (450 pares) gana el blocking; con bloques casi inútiles (4920 pares) gana la microoptimización. El PR del 1 % con n² intacto es teatro de escala.",
        retrospective:
          "El PR del 1–2 % con n² casi intacto es teatro de escala: los números de pares deciden, no el lema de «código más ingenioso». El error clásico es devolver `'blocking'` sin calcular los dos costos. Pregunta: si la microoptimización ahorrara el 95 % por par, ¿qué devolvería `elegir(4950, 450, 0.95)` y por qué? En T2-B el orden operativo será block→score.",
        starterCode: {
          language: 'python',
          title: "s37-t2-a-e3.py",
          code: `# E3 — preferir blocking a microopt (sintético, sin PII)
# DEFECT: prefiere microoptimización sin comparar costos
def elegir(all_pairs, blocked, ahorro_micro):
    return "microopt"  # DEFECT: no calcula costo_micro ni costo_blocking

caso_a = elegir(4950, 450, 0.01)
caso_b = elegir(4950, 4920, 0.01)
print("caso_a", caso_a)
print("caso_b", caso_b)
print("micro_en_a", caso_a == "microopt")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t2-a-e3.py",
          code: `def elegir(all_pairs, blocked, ahorro_micro):
    """Compara en la misma unidad: costo = pares × costo por par (1.0 antes de optimizar)."""
    costo_micro = all_pairs * (1 - ahorro_micro)  # todos los pares, cada uno un poco más barato
    costo_blocking = blocked * 1.0                # menos pares, cada uno al costo de siempre
    return "blocking" if costo_blocking < costo_micro else "microopt"

caso_a = elegir(4950, 450, 0.01)   # bloques que sí recortan pares
caso_b = elegir(4950, 4920, 0.01)  # bloques casi inútiles: quedan 4920 pares
print("caso_a", caso_a)
print("caso_b", caso_b)
print("micro_en_a", caso_a == "microopt")
`,
          output: `caso_a blocking
caso_b microopt
micro_en_a False`,
        },
      },
      {
        id: "S37-T2-B-E1",
        subtopicId: "S37-T2-B",
        kind: "guided",
        title: "Membership con set, no list scan",
        preamble:
          "- **Contexto:** en el hot path del triage, consultar si un id ya se vio con un scan de lista O(n) se multiplica por cada par candidato.\n- **Meta:** construir un `set` una vez y consultar en él tres ids.\n- **Éxito:** `structure set` / `found [True, False, True]` / `lookups 3`.\n- **Límites:** no consultes la lista; no inventes `found` sin consulta; sintético.",
        instruction:
          "1. El starter deja `index = ids`, así que cada consulta recorre la lista.\n2. Construye `index = set(ids)` una vez, antes de las consultas.\n3. Imprime el tipo de `index`, la lista `found` de las tres consultas y `lookups`.",
        hint: "set/dict evitan scan lineal repetido.",
        hints: ["Construye set(ids) y consulta target in s.", "type(index).__name__ dice qué estructura usaste de verdad."],
        edgeCases: ["O(n) en loop caliente", "sintético"],
        tests: "Salida alinea con solution output de S37-T2-B-E1; predicado de dominio sobre fixture sintético.",
        feedback:
          "Elegir la estructura correcta (set vs. list scan) es optimización de verdad, no micro-shave de sintaxis. En el hot path del triage el O(n) se multiplica por cada par. Construir el `set` cuesta una pasada por la lista, así que conviene cuando se construye una vez y se consulta muchas veces.",
        retrospective:
          "Imprimir el tipo de `index` muestra la estructura que usaste, no un nombre escrito a mano. El error clásico es list membership en bucle caliente del triage (O(n) × pares). Pregunta: con una lista, `found` da lo mismo; ¿qué cambia cuando las consultas son miles? Luego (E2): tamaño del bloque Lima.",
        starterCode: {
          language: 'python',
          title: "s37-t2-b-e1.py",
          code: `# E1 — estructura de índice (sintético, sin PII)
# DEFECT: membership sobre la lista: cada consulta la recorre (O(n) por consulta)
ids = [1, 2, 3, 4, 5]
targets = [4, 9, 2]
index = ids  # DEFECT: sigue siendo una lista
found = [t in index for t in targets]
print("structure", type(index).__name__)
print("found", found)
print("lookups", len(targets))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t2-b-e1.py",
          code: `ids = [1, 2, 3, 4, 5]
targets = [4, 9, 2]
index = set(ids)  # se construye una vez y se consulta varias veces
found = [t in index for t in targets]
print("structure", type(index).__name__)
print("found", found)
print("lookups", len(targets))
`,
          output: `structure set
found [True, False, True]
lookups 3`,
        },
      },
      {
        id: "S37-T2-B-E2",
        subtopicId: "S37-T2-B",
        kind: "independent",
        title: "Tamaño del bloque Lima",
        preamble:
          "- **Contexto:** el índice invertido solo es útil si el scorer opera dentro del bloque; el tamaño de Lima predice cuántos pares locales se generarán.\n- **Meta:** contar filas con ciudad `\"Lima\"` en el fixture sintético (sin inferir parentesco).\n- **Éxito:** `2` / `city Lima` / `ok True`.\n- **Límites:** no cuentes Cusco dentro de Lima; no inventes PII ni parentesco.",
        instruction:
          "1. Starter deja `count = 0` sin filtrar.\n2. Cuenta filas donde la ciudad es Lima.\n3. Imprime el conteo, la ciudad y `ok` si es 2.",
        hint: "Cuenta entidades por clave de blocking.",
        hints: ["Cuenta entidades por clave de blocking.", "Cusco no entra en el bloque Lima."],
        edgeCases: ["bloque vacío", "sintético"],
        tests: "Salida alinea con solution output de S37-T2-B-E2; predicado de dominio sobre fixture sintético.",
        feedback:
          "El tamaño del bloque predice los pares locales del scorer (`size*(size-1)//2` dentro de Lima). Ciudad es clave de lab: no afirma parentesco ni fraude. Contar Cusco dentro de Lima miente al costo del matching.",
        retrospective:
          "Contar Lima fuerza a mirar el skew del fixture antes de celebrar el blocking global. Pregunta: si Lima concentra el 90 % de las filas, ¿el blocking «global» sigue salvándote? Luego (E3): el orden operativo es block→score, no al revés.",
        starterCode: {
          language: 'python',
          title: "s37-t2-b-e2.py",
          code: `# E2 — count Lima rows (sintético, sin PII)
# DEFECT: count queda en 0 (no filtra por ciudad Lima)
rows = [("Lima", "e1"), ("Lima", "e2"), ("Cusco", "e3")]
count = 0
print(count)
print("city", "Lima")
print("ok", True)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t2-b-e2.py",
          code: `rows = [("Lima", "e1"), ("Lima", "e2"), ("Cusco", "e3")]
count = sum(1 for c, _ in rows if c == "Lima")
print(count)
print("city", "Lima")
print("ok", count == 2)
`,
          output: `2
city Lima
ok True`,
        },
      },
      {
        id: "S37-T2-B-E3",
        subtopicId: "S37-T2-B",
        kind: "transfer",
        title: "Orden operativo: block luego score",
        preamble:
          "- **Contexto:** el path de escala del matching no es «puntuar todo y luego filtrar»: primero se bloquea, luego se puntúa sobre candidatos reducidos.\n- **Meta:** con `n=10` y 5 bloques, fijar el orden correcto y reportar pares después del block.\n- **Éxito:** `order ['block', 'score']` / `pairs_after_block 5` / `ok True`.\n- **Límites:** no inviertas a score→block; no dejes `pairs_after = all_pairs`.",
        instruction:
          "1. Starter pone `order = [\"score\", \"block\"]` y `pairs_after = all_pairs`.\n2. Usa el `blocked` ya calculado (pares dentro de bloques iguales).\n3. Asigna `order = [\"block\", \"score\"]` y `pairs_after = blocked`.\n4. Imprime order, pares y `ok` si pares < all_pairs.",
        hint: "Primero reduces candidatos; luego features.",
        hints: ["blocked ya cuenta los pares dentro de bloques iguales.", "order debe ser ['block','score']."],
        edgeCases: ["features O(n²)", "sintético"],
        tests: "Salida alinea con solution output de S37-T2-B-E3; predicado de dominio sobre fixture sintético.",
        feedback:
          "El orden block→score se demuestra con el conteo de pares, no con un lema. Features O(n²) «porque el scorer es el cuello» invierten el path de escala.",
        retrospective:
          "Features O(n²) «porque el scorer es el cuello» invierten el path de escala: primero se reduce el espacio de candidatos. El error clásico es dejar `pairs_after = all_pairs` con un lema de block. Pregunta: con `pairs_after_block 5` y `all_pairs 45`, ¿qué evidencia llevas al revisor? En memoria (T3) acotarás el pico con chunks y dtypes.",
        starterCode: {
          language: 'python',
          title: "s37-t2-b-e3.py",
          code: `# E3 — orden block → score (sintético, sin PII)
# DEFECT: invierte el orden y no reduce pares
n, blocks = 10, 5
all_pairs = n * (n - 1) // 2
size = n // blocks
blocked = blocks * size * (size - 1) // 2
order = ["score", "block"]  # DEFECT
pairs_after = all_pairs     # DEFECT: puntúa el cartesiano
print("order", order)
print("pairs_after_block", pairs_after)
print("ok", pairs_after < all_pairs)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t2-b-e3.py",
          code: `n, blocks = 10, 5
all_pairs = n * (n - 1) // 2
size = n // blocks
blocked = blocks * size * (size - 1) // 2
order = ["block", "score"]
pairs_after = blocked
print("order", order)
print("pairs_after_block", pairs_after)
print("ok", pairs_after < all_pairs)
`,
          output: `order ['block', 'score']
pairs_after_block 5
ok True`,
        },
      },
      {
        id: "S37-T3-A-E1",
        subtopicId: "S37-T3-A",
        kind: "guided",
        title: "Número de chunks con ceil",
        preamble:
          "- **Contexto:** planificar el job out-of-core del fixture sintético exige saber cuántas ventanas habrá; truncar con `//` pierde el resto.\n- **Meta:** con `size=4`, calcular 3 chunks para `n=10` (el último más corto) y 2 para `n=8` (sin resto).\n- **Éxito:** `n 10 chunks 3` / `n 8 chunks 2` / `size 4`.\n- **Límites:** no uses solo `n//size`, ni `n//size + 1`, que sobra un chunk cuando no hay resto.",
        instruction:
          "1. El starter usa `n // size` y da 2 chunks en los dos casos.\n2. Usa `(n + size - 1) // size`.\n3. Imprime, para cada `n`, el número de chunks, y al final `size`.",
        hint: "Ceil: (n+size-1)//size.",
        hints: ["Ceil: (n+size-1)//size.", "Sumar size-1 hace que cualquier resto empuje al siguiente entero; sin resto, la suma no alcanza al siguiente entero. El último chunk puede ser más corto."],
        edgeCases: ["OOM sin chunks", "sintético"],
        tests: "Salida alinea con solution output de S37-T3-A-E1; predicado de dominio sobre fixture sintético.",
        feedback:
          "Contar chunks con ceil planifica el job out-of-core. `n//size` reporta 2 en vez de 3 y el revisor del budget de memoria no ve el último lote del fixture sintético.",
        retrospective:
          "Truncar con `//` «pierde» el último lote: el plan del nightly queda incompleto y el resto se procesa en silencio o se cae. El error clásico es asumir chunks uniformes sin resto. Pregunta: con `n=10` y `size=4`, ¿qué filas quedarían fuera si usas solo `n//size`? Luego (E2): no cargar columnas basura.",
        starterCode: {
          language: 'python',
          title: "s37-t3-a-e1.py",
          code: `# E1 — número de chunks (sintético, sin PII)
size = 4
for n in (10, 8):  # con resto y sin resto
    n_chunks = n // size  # DEFECT: truncamiento (pierde el resto)
    print("n", n, "chunks", n_chunks)
print("size", size)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t3-a-e1.py",
          code: `size = 4
for n in (10, 8):  # con resto y sin resto
    n_chunks = (n + size - 1) // size
    print("n", n, "chunks", n_chunks)
print("size", size)
`,
          output: `n 10 chunks 3
n 8 chunks 2
size 4`,
        },
      },
      {
        id: "S37-T3-A-E2",
        subtopicId: "S37-T3-A",
        kind: "independent",
        title: "Subset columnar sin blobs",
        preamble:
          "- **Contexto:** el scorer del triage usa pocas columnas; arrastrar `blob` y `notes` multiplica I/O y RAM sin ganar recall.\n- **Meta:** proyectar solo `['id','amt']` y marcar `columnar True`.\n- **Éxito:** `['id', 'amt']` / `ok True` / `columnas_leidas 2 de 4`.\n- **Límites:** no imprimas todas las claves del row; no copies la fila entera.",
        instruction:
          "1. El starter copia la fila entera con `dict(row)`.\n2. Recorre `keep` y guarda en un nuevo `dict` cada clave `c` con su valor `row[c]`.\n3. Imprime las claves del subset, `ok` si no hay blob y cuántas columnas leíste de las que tiene la fila.",
        hint: "Lee solo columnas usadas por el scorer.",
        hints: ["En una expresión entre llaves, escribe primero `c: row[c]` y después `for c in keep`.", "blob y notes no deben quedar en el subset."],
        edgeCases: ["tabla ancha", "sintético"],
        tests: "Salida alinea con solution output de S37-T3-A-E2; predicado de dominio sobre fixture sintético.",
        feedback:
          "Columnar es reducción de I/O, no solo de RAM. Aquí `row` simula la fila ya cargada; en un formato columnar pasas `keep` al lector y `blob` nunca se lee del disco. Si el scorer solo usa `id` y `amt`, leer `notes` no se justifica ante el revisor del budget de memoria.",
        retrospective:
          "Proyectar solo las columnas del scorer es el bound de I/O del batch sintético; arrastrar `blob` multiplica bytes sin recall. Pregunta: si el scorer solo usa `id` y `amt`, ¿qué justificas al revisor por leer `notes`? Luego (E3): dtype estrecho por `itemsize`.",
        starterCode: {
          language: 'python',
          title: "s37-t3-a-e2.py",
          code: `# E2 — subset columnar (sintético, sin PII)
# DEFECT: carga todas las columnas
row = {"id": 1, "amt": 10, "blob": "xx", "notes": "n/a"}
subset = dict(row)  # DEFECT: sin proyección
print(list(subset.keys()))
print("ok", "blob" not in subset)
print("columnas_leidas", len(subset), "de", len(row))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t3-a-e2.py",
          code: `row = {"id": 1, "amt": 10, "blob": "xx", "notes": "n/a"}
keep = ["id", "amt"]
subset = {c: row[c] for c in keep}
print(list(subset.keys()))
print("ok", "blob" not in subset)
print("columnas_leidas", len(subset), "de", len(row))
`,
          output: `['id', 'amt']
ok True
columnas_leidas 2 de 4`,
        },
      },
      {
        id: "S37-T3-A-E3",
        subtopicId: "S37-T3-A",
        kind: "transfer",
        title: "dtype estrecho por itemsize",
        preamble:
          "- **Contexto:** el bound de memoria del batch sintético se discute en bytes, no en intuición de «int64 siempre seguro».\n- **Meta:** elegir el dtype mirando los valores: int32 si todos caben en su rango, int64 si no.\n- **Éxito:** `montos int32 bytes 12` / `ids_grandes int64` / `itemsize_int32 4`.\n- **Límites:** no fuerces int64 sin mirar los valores; no elijas int32 si un valor no cabe (overflow).",
        instruction:
          "1. El starter devuelve `\"int64\"` sin mirar los valores.\n2. Calcula `fits`: el mínimo es al menos `-2**31` y el máximo es menor que `2**31`.\n3. Devuelve `\"int32\"` si `fits` y `\"int64\"` si no.\n4. Imprime el dtype de `montos` con sus bytes, el de `ids_grandes` y el `itemsize` de int32.",
        hint: "Si el rango cabe en int32, ahorras memoria.",
        hints: ["int32 guarda enteros en [-2**31, 2**31), unos ±2147 millones.", "3_000_000_000 no cabe en int32: ese fixture debe dar int64."],
        edgeCases: ["overflow si no cabe", "sintético"],
        tests: "Salida alinea con solution output de S37-T3-A-E3; predicado de dominio sobre fixture sintético.",
        feedback:
          "El dtype se elige mirando el rango de los datos: int32 ocupa 4 bytes por valor (`itemsize`) frente a 8 de int64, pero solo si todos los valores caben. Un id de 3000 millones desborda int32 y obliga a int64.",
        retrospective:
          "El overflow es el riesgo de un dtype estrecho, por eso la decisión mira los datos y no solo los bytes. El error clásico es forzar int64 por costumbre, o int32 sin mirar el máximo. Pregunta: si mañana llega un monto de 2500 millones, ¿qué devuelve `dtype_para(montos)`? En caché (T3-B) el riesgo pasa a ser datos stale, no solo bytes.",
        starterCode: {
          language: 'python',
          title: "s37-t3-a-e3.py",
          code: `# E3 — dtype estrecho (sintético, sin PII)
# DEFECT: usa int64 por defecto sin mirar los valores
import array

def dtype_para(values):
    return "int64"  # DEFECT: no comprueba si el dominio cabe en int32

montos = [120, 3_500, 98_000]
ids_grandes = [1, 3_000_000_000]
i32 = array.array("i").itemsize
print("montos", dtype_para(montos), "bytes", len(montos) * i32)
print("ids_grandes", dtype_para(ids_grandes))
print("itemsize_int32", i32)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t3-a-e3.py",
          code: `import array

def dtype_para(values):
    """int32 solo si todos los valores caben en [-2**31, 2**31); si no, int64."""
    fits = min(values) >= -2**31 and max(values) < 2**31
    return "int32" if fits else "int64"

montos = [120, 3_500, 98_000]
ids_grandes = [1, 3_000_000_000]
i32 = array.array("i").itemsize
print("montos", dtype_para(montos), "bytes", len(montos) * i32)
print("ids_grandes", dtype_para(ids_grandes))
print("itemsize_int32", i32)
`,
          output: `montos int32 bytes 12
ids_grandes int64
itemsize_int32 4`,
        },
      },
      {
        id: "S37-T3-B-E1",
        subtopicId: "S37-T3-B",
        kind: "guided",
        title: "Cache key: versión + cutoff",
        preamble:
          "- **Contexto:** reutilizar features del triage con solo la versión de feature set colisiona: distinto cutoff, mismos scores viejos.\n- **Meta:** armar la key completa `(versión, cutoff)` para que la corrida de febrero no reciba los scores de enero.\n- **Éxito:** `key ('fs-v1', '2026-02-01')` / `hit False` / `valor recalcular`.\n- **Límites:** no dejes la key de un solo elemento; no hardcodees hit sin `in cache`.",
        instruction:
          "1. El starter guarda los scores de enero con la clave `(\"fs-v1\",)` y los devuelve aunque el corte de hoy es febrero.\n2. Guarda la entrada de enero con la clave `(\"fs-v1\", \"2026-01-01\")`.\n3. Consulta con `key = (\"fs-v1\", cutoff)` y calcula `hit = key in cache`.\n4. Imprime key, hit y el valor, o `recalcular` si no hay hit.",
        hint: "Key = versión de features + cutoff.",
        hints: ["Key = versión de features + cutoff.", "Sin cutoff reutilizas scores viejos."],
        edgeCases: ["cache stale", "sintético"],
        tests: "Salida alinea con solution output de S37-T3-B-E1; predicado de dominio sobre fixture sintético.",
        feedback:
          "La key completa (versión + cutoff) evita colisiones entre corridas del triage. Sin cutoff reutilizas scores viejos y el matching miente en silencio aunque el print «se vea limpio».",
        retrospective:
          "Sin cutoff, distinto lote temporal colisiona con scores viejos y el hit «verde» es mentira. El error clásico es key de un solo elemento o hardcodear `hit True`. Pregunta: si la corrida de hoy usara otra vez el corte de enero, ¿qué imprimiría `hit` y por qué ahí sí está bien reutilizar? Luego (E2): miss explícito al cambiar versión.",
        starterCode: {
          language: 'python',
          title: "s37-t3-b-e1.py",
          code: `# E1 — cache key con cutoff (sintético, sin PII)
# DEFECT: la clave solo lleva la versión → devuelve los scores de enero con el corte de febrero
cache = {("fs-v1",): "scores-ene"}  # guardado con el corte de enero
cutoff = "2026-02-01"               # la corrida de hoy usa el corte de febrero
key = ("fs-v1",)
hit = key in cache
print("key", key)
print("hit", hit)
print("valor", cache.get(key, "recalcular"))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t3-b-e1.py",
          code: `cache = {("fs-v1", "2026-01-01"): "scores-ene"}  # guardado con el corte de enero
cutoff = "2026-02-01"                            # la corrida de hoy usa el corte de febrero
key = ("fs-v1", cutoff)
hit = key in cache
print("key", key)
print("hit", hit)
print("valor", cache.get(key, "recalcular"))
`,
          output: `key ('fs-v1', '2026-02-01')
hit False
valor recalcular`,
        },
      },
      {
        id: "S37-T3-B-E2",
        subtopicId: "S37-T3-B",
        kind: "independent",
        title: "Miss al cambiar feature set",
        preamble:
          "- **Contexto:** al subir de `fs-v1` a `fs-v2` los pares o features cacheados no deben pegar; el miss es la señal de recompute.\n- **Meta:** consultar tres claves y explicar cada miss: cambió la versión o cambió el cutoff.\n- **Éxito:** `('fs-v1', 'cut') hit True reason hit` / `('fs-v2', 'cut') hit False reason version_change` / `('fs-v1', 'cut2') hit False reason cutoff_change`.\n- **Límites:** no inventes `hit True`; no uses `keep_forever` como política.",
        instruction:
          "1. El starter responde `hit` para todo, como una caché `keep_forever`.\n2. En `motivo`, devuelve `\"hit\"` si la clave está en `store`.\n3. Si no está, compara la versión `key[0]` con la de la clave guardada: si difiere es `\"version_change\"`; si no, cambió el cutoff.\n4. Imprime cada clave con `key in store` y su motivo.",
        hint: "Al cambiar feature set, la key nueva no pega.",
        hints: ["hit = key in store.", "Compara key[0] con guardada[0] para separar un cambio de versión de un cambio de cutoff."],
        edgeCases: ["cutoff change", "sintético"],
        tests: "Salida alinea con solution output de S37-T3-B-E2; predicado de dominio sobre fixture sintético.",
        feedback:
          "Invalidar al cambiar el feature set o el cutoff es parte del diseño de la caché, no un añadido de último momento. Servir scores de `fs-v1` con el scorer de `fs-v2` rompe `same_result` en silencio: ese hit verde devolvería un valor stale.",
        retrospective:
          "Un miss por `version_change` es la señal de recompute, no un fallo cosmético del cache. El error clásico es `keep_forever` o forzar `hit True`. Pregunta: ¿qué rompe en el matching si sirves scores de `fs-v1` con el scorer de `fs-v2`? Luego (E3): out-of-core por chunks acota RAM del batch.",
        starterCode: {
          language: 'python',
          title: "s37-t3-b-e2.py",
          code: `# E2 — invalidación por versión (sintético, sin PII)
# DEFECT: política keep_forever: responde hit aunque la clave no esté guardada
store = {("fs-v1", "cut"): {"n_pairs": 100}}

def motivo(key):
    return "hit"  # DEFECT: keep_forever

for key in [("fs-v1", "cut"), ("fs-v2", "cut"), ("fs-v1", "cut2")]:
    print(key, "hit", True, "reason", motivo(key))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t3-b-e2.py",
          code: `store = {("fs-v1", "cut"): {"n_pairs": 100}}
guardada = next(iter(store))  # la única clave guardada: ("fs-v1", "cut")

def motivo(key):
    if key in store:
        return "hit"
    if key[0] != guardada[0]:
        return "version_change"
    return "cutoff_change"

for key in [("fs-v1", "cut"), ("fs-v2", "cut"), ("fs-v1", "cut2")]:
    print(key, "hit", key in store, "reason", motivo(key))
`,
          output: `('fs-v1', 'cut') hit True reason hit
('fs-v2', 'cut') hit False reason version_change
('fs-v1', 'cut2') hit False reason cutoff_change`,
        },
      },
      {
        id: "S37-T3-B-E3",
        subtopicId: "S37-T3-B",
        kind: "transfer",
        title: "Out-of-core por chunks",
        preamble:
          "- **Contexto:** el batch de triage puede crecer de noche; asumir `load_all` en RAM es OOM programado.\n- **Meta:** procesar `range(10)` con un generador de chunks de 4, como el de la teoría, y medir el lote más grande dentro del `for`.\n- **Éxito:** `tipo generator` / `lotes 3 max_chunk 4` / `procesados 10 de 10`.\n- **Límites:** no armes una lista con todos los lotes; no reportes `max_chunk=len(data)`.",
        instruction:
          "1. El starter devuelve un único lote con todos los datos, como un `load_all`.\n2. Reescribe `chunks` como generador: un `for` sobre `range(0, len(xs), size)` que hace `yield` de cada ventana.\n3. Deja el bucle como está: cuenta lotes, guarda el más grande y suma lo procesado.\n4. Imprime el tipo de `chunks(data, size)`, los lotes con `max_chunk` y lo procesado.",
        hint: "chunk/spill acotan RAM.",
        hints: ["yield xs[i:i + size] entrega un lote por vez.", "Una lista de lotes los guarda todos a la vez; el generador, uno."],
        edgeCases: ["OOM en nightly", "sintético"],
        tests: "Salida alinea con solution output de S37-T3-B-E3; predicado de dominio sobre fixture sintético.",
        feedback:
          "Out-of-core se demuestra con el tamaño máximo de chunk y con un generador que entrega un lote por vez, no con un lema. Una lista con todos los lotes vuelve a tener el dataset entero en memoria. «En mi laptop cabe» no es un bound de memoria para el nightly.",
        retrospective:
          "«En mi laptop cabe» no es un bound de memoria para el nightly del triage. El error clásico es reportar `max_chunk=len(data)` con `ooc load_all`. Pregunta: si `max_chunk` es 4 y `size` es 4, ¿qué evidencia de RAM acotada llevas al budget de T4? En T4 el umbral podrá fallar en CI light.",
        starterCode: {
          language: 'python',
          title: "s37-t3-b-e3.py",
          code: `# E3 — out-of-core (sintético, sin PII)
# DEFECT: carga todo en una sola lista (load_all)
def chunks(xs, size):
    return [xs]  # DEFECT: un único «lote» con todos los datos

data = list(range(10))
size = 4
lotes, max_chunk, procesados = 0, 0, 0
for lote in chunks(data, size):
    lotes += 1
    max_chunk = max(max_chunk, len(lote))
    procesados += len(lote)
print("tipo", type(chunks(data, size)).__name__)
print("lotes", lotes, "max_chunk", max_chunk)
print("procesados", procesados, "de", len(data))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t3-b-e3.py",
          code: `def chunks(xs, size):
    for i in range(0, len(xs), size):
        yield xs[i:i + size]

data = list(range(10))
size = 4
lotes, max_chunk, procesados = 0, 0, 0
for lote in chunks(data, size):  # un lote en memoria a la vez
    lotes += 1
    max_chunk = max(max_chunk, len(lote))
    procesados += len(lote)
print("tipo", type(chunks(data, size)).__name__)
print("lotes", lotes, "max_chunk", max_chunk)
print("procesados", procesados, "de", len(data))
`,
          output: `tipo generator
lotes 3 max_chunk 4
procesados 10 de 10`,
        },
      },
      {
        id: "S37-T4-A-E1",
        subtopicId: "S37-T4-A",
        kind: "guided",
        title: "Budget pass: measured ≤ budget",
        preamble:
          "- **Contexto:** el assert del PR sintético de performance del triage debe ser `measured <= budget`, no al revés.\n- **Meta:** con budget 10, reportar si pasan measured 9 y measured 10, el caso justo en el límite.\n- **Éxito:** `measured 9 pasa True` / `measured 10 pasa True` / `budget 10`.\n- **Límites:** no inviertas el signo; no omitas publicar budget y measured.",
        instruction:
          "1. El starter compara `measured > budget` y da False en los dos casos, que deberían pasar.\n2. Cambia a `measured <= budget`.\n3. Imprime cada measured con su resultado y al final el budget.",
        hint: "pass si measured <= budget.",
        hints: ["pass si measured <= budget.", "Con `<`, el caso de 10 contra 10 falla: el límite se cumple con igualdad."],
        edgeCases: ["flaky sin warmup", "sintético"],
        tests: "Salida alinea con solution output de S37-T4-A-E1; predicado de dominio sobre fixture sintético.",
        feedback:
          "El signo del budget es el assert del PR de escala. Comparar al revés hace «pasar» cuando se viola el umbral y engaña a CI light: el revisor ve verde con measured por encima del umbral.",
        retrospective:
          "Comparar al revés hace «pasar» cuando se viola el umbral y engaña a CI light. El error clásico es `measured > budget` copiado de un test de «exceso». Pregunta: con measured 9 y budget 10, ¿qué imprime un signo invertido y por qué el revisor lo rechaza? Luego (E2): el caso fail debe imprimir `False` calculado.",
        starterCode: {
          language: 'python',
          title: "s37-t4-a-e1.py",
          code: `# E1 — budget pass bajo umbral (sintético, sin PII)
budget = 10
for measured in (9, 10):  # bajo el umbral y justo en el umbral
    print("measured", measured, "pasa", measured > budget)  # DEFECT: compara al revés
print("budget", budget)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t4-a-e1.py",
          code: `budget = 10
for measured in (9, 10):  # bajo el umbral y justo en el umbral
    print("measured", measured, "pasa", measured <= budget)
print("budget", budget)
`,
          output: `measured 9 pasa True
measured 10 pasa True
budget 10`,
        },
      },
      {
        id: "S37-T4-A-E2",
        subtopicId: "S37-T4-A",
        kind: "independent",
        title: "Budget fail: el test puede poner rojo",
        preamble:
          "- **Contexto:** un budget que siempre imprime `True` no protege el path de escala; en CI light el rojo es salud del sistema.\n- **Meta:** con budget 10, evaluar measured 12 (lo rompe) y measured 9 (lo respeta) con el mismo predicado.\n- **Éxito:** `measured 12 pasa False` / `measured 9 pasa True` / `budget 10`.\n- **Límites:** no hardcodees `True`; no «arregles» el caso cambiando measured.",
        instruction:
          "1. El starter imprime `True` en los dos casos, aunque 12 supera el budget.\n2. Usa el predicado `measured <= budget`.\n3. Imprime cada measured con su resultado y al final el budget.",
        hint: "El test debe poder fallar.",
        hints: ["El test debe poder fallar.", "False aquí es salud del sistema."],
        edgeCases: ["assert True hardcode", "sintético"],
        tests: "Salida alinea con solution output de S37-T4-A-E2; predicado de dominio sobre fixture sintético.",
        feedback:
          "Un budget que no puede fallar no es un budget. Si el scorer sube de 10 a 80 ms y el test sigue verde, nadie se entera antes de prod.",
        retrospective:
          "Hardcodear `print(True)` es decoración de CI, no regresión de performance. El error clásico es «arreglar» el caso bajando measured en el test. Pregunta: si el scorer sube de 10 a 80 ms y el test sigue verde, ¿quién se entera antes de prod? Luego (E3): budget en latency + memory + pairs a la vez.",
        starterCode: {
          language: 'python',
          title: "s37-t4-a-e2.py",
          code: `# E2 — budget fail sobre umbral (sintético, sin PII)
budget = 10
for measured in (12, 9):  # un cambio que rompe el budget y uno que lo respeta
    print("measured", measured, "pasa", True)  # DEFECT: hardcodea True
print("budget", budget)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t4-a-e2.py",
          code: `budget = 10
for measured in (12, 9):  # un cambio que rompe el budget y uno que lo respeta
    print("measured", measured, "pasa", measured <= budget)
print("budget", budget)
`,
          output: `measured 12 pasa False
measured 9 pasa True
budget 10`,
        },
      },
      {
        id: "S37-T4-A-E3",
        subtopicId: "S37-T4-A",
        kind: "transfer",
        title: "Budget en tres dimensiones",
        preamble:
          "- **Contexto:** bajar p95 inflando pares candidatos o memoria es un tradeoff oculto; el gate de escala del triage mira las tres dimensiones.\n- **Meta:** con límites de latency, memory y pairs, calcular `all_pass` para dos PR: uno dentro de los tres límites y otro con la memoria fuera.\n- **Éxito:** `['latency_p95', 'memory', 'pairs']` / `pr_a all_pass True` / `pr_b all_pass False`.\n- **Límites:** no fijes presupuesto solo para latency; no hardcodees `all_pass True`.",
        instruction:
          "1. Starter deja `budget` solo con latency y fuerza `all_pass True`.\n2. Completa budget con memory 512 y pairs 10000.\n3. `all_pass` es verdadero solo si cada métrica medida cabe dentro de su presupuesto.\n4. Imprime las keys y el `all_pass` de cada PR.",
        hint: "Latencia sola no basta: cada dimensión debe cumplir measured <= budget.",
        hints: ["Incluye las tres claves en el dict de límites.", "all_pass = all(measured[k] <= budget[k] for k in keys)."],
        edgeCases: ["solo p95", "sintético"],
        tests: "Salida alinea con solution output de S37-T4-A-E3; predicado de dominio sobre fixture sintético.",
        feedback:
          "Bajar p95 inflando pares candidatos o memoria es un tradeoff oculto. El gate de escala exige `measured[k] <= budget[k]` en latency, memory y pairs — no un `all_pass True` hardcodeado con solo latency en el dict.",
        retrospective:
          "El error clásico es «pasa p95» con el cartesiano intacto. Pregunta: `pr_b` tiene el mismo p95 que `pr_a`; ¿qué le dirías a quien solo mira la latencia? En T4-B el entregable será el reporte before/after legible con dataset y hardware.",
        starterCode: {
          language: 'python',
          title: "s37-t4-a-e3.py",
          code: `# E3 — dimensiones del budget (sintético, sin PII)
# DEFECT: solo fija presupuesto para latency y hardcodea all_pass
budget = {"latency_p95": 50}
corridas = {
    "pr_a": {"latency_p95": 12, "memory": 400, "pairs": 8000},
    "pr_b": {"latency_p95": 12, "memory": 600, "pairs": 8000},  # p95 igual, memoria fuera
}
keys = sorted(budget)
print(keys)
for nombre, measured in corridas.items():
    print(nombre, "all_pass", True)  # DEFECT: no compara las tres métricas
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t4-a-e3.py",
          code: `budget = {"latency_p95": 50, "memory": 512, "pairs": 10_000}
corridas = {
    "pr_a": {"latency_p95": 12, "memory": 400, "pairs": 8000},
    "pr_b": {"latency_p95": 12, "memory": 600, "pairs": 8000},  # p95 igual, memoria fuera
}
keys = sorted(budget)
print(keys)
for nombre, measured in corridas.items():
    print(nombre, "all_pass", all(measured[k] <= budget[k] for k in keys))
`,
          output: `['latency_p95', 'memory', 'pairs']
pr_a all_pass True
pr_b all_pass False`,
        },
      },
      {
        id: "S37-T4-B-E1",
        subtopicId: "S37-T4-B",
        kind: "guided",
        title: "Speedup = before / after",
        preamble:
          "- **Contexto:** el revisor del PR de escala lee un ratio «cuántas veces más rápido», no el inverso ni una resta de ms.\n- **Meta:** con before 80 y after 20, calcular speedup 4.0 y calcular `micro_only` a partir de los pares.\n- **Éxito:** `4.0` / `ok True` / `micro_only False`.\n- **Límites:** no uses after/before; no marques micro_only si ganó el algoritmo/blocking.",
        instruction:
          "1. Starter imprime `after / before` (0.25) y `micro_only True`.\n2. Calcula `speedup = before / after`.\n3. Imprime speedup, `ok` si es 4.0 y `micro_only`, que es True solo si los pares no bajaron.",
        hint: "speedup = before_ms / after_ms.",
        hints: ["speedup = before_ms / after_ms.", "micro_only = pairs_after == pairs_before."],
        edgeCases: ["división por cero", "sintético"],
        tests: "Salida alinea con solution output de S37-T4-B-E1; predicado de dominio sobre fixture sintético.",
        feedback:
          "`speedup` es un ratio, no una diferencia ni el inverso. after/before (0.25) confunde al revisor del PR; `micro_only True` solo si el gain fue cosmético, no cuando ganó blocking o algoritmo.",
        retrospective:
          "after/before (0.25) confunde al revisor: no es «cuántas veces más rápido». El error clásico es marcar `micro_only True` cuando ganó blocking/algoritmo. Pregunta: con before 80 y after 20, ¿qué ratio debe ver el PR y por qué `micro_only` es False? Luego (E2): claridad vs. shave del 2 %.",
        starterCode: {
          language: 'python',
          title: "s37-t4-b-e1.py",
          code: `# E1 — speedup before/after (sintético, sin PII)
before, after = 80, 20
pairs_before, pairs_after = 4950, 450  # el blocking recortó pares
speedup = after / before  # DEFECT: inverso
print(speedup)
print("ok", speedup == 4.0)
print("micro_only", True)  # DEFECT: no mira si los pares bajaron
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t4-b-e1.py",
          code: `before, after = 80, 20
pairs_before, pairs_after = 4950, 450  # el blocking recortó pares
speedup = before / after
print(speedup)
print("ok", speedup == 4.0)
print("micro_only", pairs_after == pairs_before)
`,
          output: `4.0
ok True
micro_only False`,
        },
      },
      {
        id: "S37-T4-B-E2",
        subtopicId: "S37-T4-B",
        kind: "independent",
        title: "Claridad sobre un shave del 2 %",
        preamble:
          "- **Contexto:** el costo total del path de escala incluye bugs y review humana; un 2 % opaco suele ser pérdida neta frente a un cambio de algoritmo medido. Aquí gain = fracción de tiempo que ahorra el cambio (0.80 = 80 % menos).\n- **Meta:** aplicar la regla de T4-B: elegir `'algoritmo'` y dejar el código claro cuando `micro_gain < 0.05` y `algo_gain > micro_gain`; si no, el micro se gana su lugar.\n- **Éxito:** `caso_a algoritmo` / `caso_b micro_shave` / `shave_2pct False`.\n- **Límites:** no devuelvas una opción fija; aplica la regla de gains a los dos casos.",
        instruction:
          "1. El starter devuelve `\"micro_shave\"` sin mirar los gains.\n2. Devuelve `\"algoritmo\"` si `micro_gain < 0.05` y `algo_gain > micro_gain`.\n3. En otro caso devuelve `\"micro_shave\"`: en `caso_b` el micro ahorra el 12 %, más que el algoritmo.\n4. Imprime los dos casos y `shave_2pct`, que dice si en `caso_a` se aceptó el recorte del 2 %.",
        hint: "Costo total incluye bugs y review.",
        hints: ["Compara algo_gain vs. micro_gain con la regla del umbral 0.05.", "2% opaco suele ser pérdida neta frente a un gain algorítmico medido."],
        edgeCases: ["heroics sin medición", "sintético"],
        tests: "Salida alinea con solution output de S37-T4-B-E2; predicado de dominio sobre fixture sintético.",
        feedback:
          "La claridad es performance de equipo medida con gains, no un lema. Un shave del 2 % que oscurece el scorer se paga a las 3 a. m. con un bug.",
        retrospective:
          "Aplicar la regla de gains (`micro_gain < 0.05` y `algo_gain > micro_gain`) es la decisión medible; devolver `'algoritmo'` sin la condición es teatro. El error clásico es el PR del 2 % opaco sin medición. Pregunta: con micro_gain 0.04 y algo_gain 0.03, ¿qué devuelve `decidir` y por qué? En E3: claves del reporte completo.",
        starterCode: {
          language: 'python',
          title: "s37-t4-b-e2.py",
          code: `# E2 — claridad > shave 2% (sintético, sin PII)
# DEFECT: prefiere micro-shave sin aplicar la regla de gains
def decidir(algo_gain, micro_gain):
    return "micro_shave"  # DEFECT: ignora el umbral 0.05 y la comparación de gains

caso_a = decidir(0.80, 0.02)
caso_b = decidir(0.10, 0.12)
print("caso_a", caso_a)
print("caso_b", caso_b)
print("shave_2pct", caso_a == "micro_shave")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t4-b-e2.py",
          code: `def decidir(algo_gain, micro_gain):
    """gain = fracción de tiempo que ahorra el cambio (0.80 = 80 % menos)."""
    if micro_gain < 0.05 and algo_gain > micro_gain:
        return "algoritmo"    # el recorte del 2 % no compensa el código más oscuro
    return "micro_shave"      # el micro gana lo suficiente en un hot path medido

caso_a = decidir(0.80, 0.02)
caso_b = decidir(0.10, 0.12)
print("caso_a", caso_a)
print("caso_b", caso_b)
print("shave_2pct", caso_a == "micro_shave")
`,
          output: `caso_a algoritmo
caso_b micro_shave
shave_2pct False`,
        },
      },
      {
        id: "S37-T4-B-E3",
        subtopicId: "S37-T4-B",
        kind: "transfer",
        title: "Reporte: dataset y hardware incluidos",
        preamble:
          "- **Contexto:** un speedup sin dataset ni hardware no es comparable entre laptops ni entre PRs; el gate de `CASO-LIM-037` exige el reporte completo.\n- **Meta:** construir un dict con `before`, `after`, `dataset` y `hardware` y listar las cuatro keys.\n- **Éxito:** `['after', 'before', 'dataset', 'hardware']` / `ok True` / `n 4`.\n- **Límites:** no dejes solo before/after; no inventes PII en el dataset (usa etiqueta sintética).",
        instruction:
          "1. Starter solo tiene before/after.\n2. Añade `dataset` y `hardware` del lab sintético.\n3. Imprime las claves del report ordenadas (`sorted(report)`) y `ok` si su conjunto coincide con `required`.\n4. Imprime `n`, el número de claves del report.",
        hint: "Sin hardware/dataset el speedup no es comparable.",
        hints: ["Cuatro claves mínimas del reporte.", "n = len(report)."],
        edgeCases: ["bench no reproducible", "sintético"],
        tests: "Salida alinea con solution output de S37-T4-B-E3; predicado de dominio sobre fixture sintético.",
        feedback:
          "El reporte completo es el entregable, no el «feeling» del PR. Sin dataset/hardware el speedup no es comparable entre laptops ni entre revisores del gate de escala.",
        retrospective:
          "Publicar solo ms before/after no es comparable entre laptops ni entre PRs. El error clásico es dejar `ok True` con dos claves. Pregunta: si el set del report no coincide con `{before, after, dataset, hardware}`, ¿qué falla en el gate de CASO-LIM-037? En You Do armarás el dict `report` con pares, reduction, same_result y budget.",
        starterCode: {
          language: 'python',
          title: "s37-t4-b-e3.py",
          code: `# E3 — reporte before/after completo (sintético, sin PII)
# DEFECT: omite dataset y hardware
report = {"before": 100, "after": 20}
required = {"before", "after", "dataset", "hardware"}
print(sorted(report))
print("ok", set(report) == required)
print("n", len(report))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s37-t4-b-e3.py",
          code: `report = {
    "before": 100,
    "after": 20,
    "dataset": "red-andina-synth",
    "hardware": "laptop-lab",
}
required = {"before", "after", "dataset", "hardware"}
print(sorted(report))
print("ok", set(report) == required)
print("n", len(report))
`,
          output: `['after', 'before', 'dataset', 'hardware']
ok True
n 4`,
        },
      },
    ],
  },
  youDo: {
    title: "Reporte antes/después de escala del triage",
    context:
      "En `CASO-LIM-037` cierras el gate de escala del triage: mides el path caro O(n²), aplicas blocking, demuestras `same_result` comparando los matches que devuelven las funciones cronometradas y publicas un `report` con ms, pares, reduction, budget, dataset y hardware del lab. Los dos paths devuelven la lista de pares que cumplen la regla de matching, así que un bloque mal elegido pierde matches y `same_result` sale False. Solo fixture sintético Red Andina; sin PII real ni inferencia de fraude. El speedup sin `same_result` o sin dataset anotado no cuenta para el portfolio. No hardcodees `same_result=True`; anota hardware real del lab (p. ej. M2-16GB); si el budget falla con n=200, justifica o ajusta la clave de blocking o el budget con transparencia.",
    objectives: [
      "Perfilar wall (y CPU si aplica) con `n` y `same_result` calculado sobre las funciones medibles.",
      "Medir blocking reduction (pares before/after) sin abandonar el recall como gate de matching.",
      "Aplicar caché/chunks con invalidación o bound de memoria.",
      "Publicar budget que puede fallar + reporte before/after con dataset y hardware.",
    ],
    requirements: [
      "El mismo resultado funcional (salidas de before/after, no un campo inventado)",
      "Dataset y hardware anotados",
      "Documentación en español profesional",
      "Budget que puede fallar en CI light",
      "Una caché de los matches con clave (versión, cutoff) que falla al cambiar cualquiera de los dos, o el procesamiento por chunks con su cota de memoria anotada en el report",
    ],
    starterCode: `import time
import statistics

def bench(fn, n=5):
    fn()  # warmup
    ts = []
    for _ in range(n):
        t0 = time.perf_counter()
        fn()
        ts.append(time.perf_counter() - t0)
    return statistics.median(ts)

def make_records(n: int):
    """Fixture sintético: (id, bloque, valor). El bloque es la clave de blocking."""
    return [(f"CLI-{i:04d}", f"B{i % 10}", i // 10) for i in range(n)]

def is_match(a, b) -> bool:
    """Regla de matching sintética: mismo bloque y valores a distancia 1 o menos."""
    return a[1] == b[1] and abs(a[2] - b[2]) <= 1

def all_pairs(n: int) -> int:
    return n * (n - 1) // 2

def before_path(records):
    """Path caro: recorre los pares O(n²) y devuelve los matches encontrados."""
    found = []
    for i in range(len(records)):
        for j in range(i + 1, len(records)):
            if is_match(records[i], records[j]):
                found.append((records[i][0], records[j][0]))
    return sorted(found)

def after_path(records):
    """Path reducido: agrupa por bloque y compara solo dentro de cada bloque."""
    blocks = {}
    for r in records:
        blocks.setdefault(r[1], []).append(r)
    found, pairs = [], 0
    for block in blocks.values():
        for i in range(len(block)):
            for j in range(i + 1, len(block)):
                pairs += 1
                if is_match(block[i], block[j]):
                    found.append((block[i][0], block[j][0]))
    return sorted(found), pairs

# TODO (objetivo 3): guarda los matches en una caché con clave (versión, cutoff),
# o procesa los registros por chunks y anota el bound de memoria en el reporte.

if __name__ == "__main__":
    n = 200
    records = make_records(n)  # fixture sintético compartido
    # same_result se calcula sobre las salidas de las funciones cronometradas
    before_val = before_path(records)
    after_val, pairs_after = after_path(records)
    ok_same = before_val == after_val
    before_ms = bench(lambda: before_path(records)) * 1000
    after_ms = bench(lambda: after_path(records)) * 1000
    pairs_before = all_pairs(n)
    budget_ms = 50.0
    budget_pass = after_ms <= budget_ms
    reduction = round(1 - pairs_after / pairs_before, 3)
    report = {
        "before_ms": round(before_ms, 3),
        "after_ms": round(after_ms, 3),
        "pairs_before": pairs_before,
        "pairs_after": pairs_after,
        "reduction": reduction,
        "matches": len(after_val),
        "same_result": ok_same,
        "budget_ms": budget_ms,
        "budget_pass": budget_pass,
        "dataset": "",   # completa: el fixture exacto, p. ej. red-andina-synth-n200
        "hardware": "",  # completa: tu máquina, p. ej. M2-16GB
    }
    assert ok_same, "same_result falló: no publiques speedup con semántica distinta"
    print("report", report)
    print("report_keys", sorted(report.keys()))
    print("gate_ok", ok_same and bool(report["dataset"]) and bool(report["hardware"]))
`,
    portfolioNote:
      "Escala del triage: adjunta el dict `report` (before/after ms, pares, `reduction`, `same_result`, `budget`, `dataset`, `hardware`) y una nota breve del tradeoff en español profesional. Traspaso a S38: colas y reintentos sobre el mismo gate.",
    retrospective:
      "Antes de marcar listo: (1) ¿qué invariante demuestras con el assert de `same_result` y el `budget_pass` calculado? (2) ¿qué harías distinto con datos reales vs. sintéticos (PII, n mayor, recall de S30)? (3) Escribe en el README una frase de impacto medible (p. ej. «pares 19900→1900, same_result True, budget documentado») que puedas defender en 30 segundos ante un revisor. Puente a S38: colas y reintentos sobre el mismo gate.",
    rubric: [
      { criterion: "Alineación al gate de escala de la sección (same_result + before/after + budget)", weight: "25%" },
      { criterion: "Correctitud técnica en entorno declarado", weight: "20%" },
      { criterion: "Privacidad / sin PII real / sin secretos / sin inferencia de fraude", weight: "20%" },
      { criterion: "Pruebas o casos de borde documentados", weight: "15%" },
      { criterion: "Código legible y límites claros", weight: "10%" },
      { criterion: "Documentación en español profesional", weight: "10%" },
      { criterion: "Before/after con el mismo resultado (los matches de las funciones medidas): requisito eliminatorio, si `same_result` es False la entrega no aprueba", weight: "gate" },
    ],
  },
  selfCheck: {
    questions: [
      {
        question: "Warmup sirve para:",
        options: ["Estabilizar benches descartando cold start", "Reemplazar la mediana por un solo run frío", "Eliminar la necesidad de reportar n", "Sustituir same_result en el gate de escala"],
        correctIndex: 0,
        explanation: "La primera corrida incluye cold start (arranque en frío); el warmup la descarta para reportar el estado estacionario del algoritmo.",
      },
      {
        question: "Blocking reduce:",
        options: ["La necesidad de medir recall de pares útiles", "Solo el tamaño del log de auditoría", "Pares candidatos O(n²) (con tradeoff de recall)", "La obligación de anotar hardware en el reporte"],
        correctIndex: 2,
        explanation: "Particionar por clave reduce el número de pares que entran al scorer caro; el recall sigue siendo el gate (S30).",
      },
      {
        question: "Performance budget en CI:",
        options: ["Es opcional si el PR «se siente» más rápido en la máquina de quien lo escribió", "Solo se mide en prod un año después", "Reemplaza tests funcionales de matching", "Falla si se rompe el límite acordado sobre el fixture"],
        correctIndex: 3,
        explanation: "El test de regresión de performance debe poder poner en rojo el PR cuando se viola el budget.",
      },
      {
        question: "Microoptimizar un 2 % sin medición:",
        options: ["Buena práctica: un 2 % acumulado en muchos PR termina siendo una mejora grande", "Teatro; prioriza claridad y cambios algorítmicos medidos", "Obligatorio antes de todo blocking", "Invalida la mediana del bench"],
        correctIndex: 1,
        explanation: "El costo total incluye bugs y review; sin medición, el 2 % es ruido y a menudo pérdida neta.",
      },
      {
        question: "Un wall_ms sin n en el reporte:",
        options: ["No es comparable entre cambios de dataset", "Es suficiente para el gate de escala si publicas hardware", "Reemplaza same_result cuando el budget pasa", "Hace innecesario el warmup si usas mediana"],
        correctIndex: 0,
        explanation: "Sin el tamaño del input no puedes comparar benches ni validar que el fixture no cambió en silencio. El hardware ayuda, pero no sustituye `n`.",
      },
    ],
  },
  resources: {
    docs: [
      { label: "Python time.perf_counter", url: "https://docs.python.org/3/library/time.html#time.perf_counter", note: "Reloj monótono para el wall time" },
      { label: "Python time.process_time", url: "https://docs.python.org/3/library/time.html#time.process_time", note: "CPU del proceso" },
      { label: "Python timeit", url: "https://docs.python.org/3/library/timeit.html", note: "Microbenchmarks" },
      { label: "Python profilers (cProfile)", url: "https://docs.python.org/3/library/profile.html", note: "Nombra la función caliente tras medir wall" },
      { label: "Python tracemalloc", url: "https://docs.python.org/3/library/tracemalloc.html", note: "Memoria" },
      { label: "collections.defaultdict", url: "https://docs.python.org/3/library/collections.html#collections.defaultdict", note: "Índice invertido" },
      { label: "Big-O cheat sheet", url: "https://www.bigocheatsheet.com/", note: "Complejidad" },
      { label: "SRE workbook — monitoring", url: "https://sre.google/workbook/monitoring/", note: "Budgets y SLI" },
      { label: "pytest docs", url: "https://docs.pytest.org/", note: "Regresión de performance en CI" },
    ],
    books: [
      { label: "High Performance Python", note: "Profiling y memoria" },
      { label: "Algorithms (Sedgewick) / CLRS", note: "Complejidad y diseño" },
    ],
    courses: [
      { label: "MIT 6.006 Introduction to Algorithms (OCW)", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", note: "Asymptotics" },
      { label: "Coursera: Algorithms, Part I (Princeton)", url: "https://www.coursera.org/learn/algorithms-part1", note: "Big-O y costos" },
      { label: "Stanford CS161 Algorithms", url: "https://web.stanford.edu/class/cs161/", note: "Diseño algorítmico" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python", note: "Pedagogía progresiva" },
      { label: "Py4E", url: "https://www.py4e.com", note: "Python con stdlib primero" },
    ],
  },
}
