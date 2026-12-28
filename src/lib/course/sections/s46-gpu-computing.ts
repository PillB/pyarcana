/**
 * S46 — Ingeniería de datos y orquestación de producción
 *
 * The filename and the exported id ("gpu-computing") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section46: CourseSection = {
  id: "gpu-computing",
  index: 46,
  title: "Ingeniería de datos y orquestación de producción",
  shortTitle: "Data eng producción",
  tagline: "Pipeline (cadena de pasos de datos) incremental que puedes rehacer sin duplicar filas, con la procedencia de cada dato y alertas si llega tarde o cambia de forma",
  estimatedHours: 9,
  level: "Producción gobernada",
  phase: 3,
  icon: "GitBranch",
  accentColor: "bg-gradient-to-br from-amber-500 to-red-600",
  jobRelevance:
    "En equipos de datos de LatAm, este trabajo lleva el job asíncrono de S45 a un pipeline: una cadena de pasos que lee, transforma y publica datos. Aquí aprendes a cerrar totales aunque falten eventos por llegar, y a ordenar los pasos según de qué dependen. También aprendes a rehacer un tramo del pasado sin duplicar filas en el sink, que es el destino donde se escriben los resultados. Cuando algo falla, el equipo necesita saber qué corrida produjo cada dato, quién responde por él y cuánto tarda en recuperarse.",
  learningOutcomes: [
    { text: "Clasificar un evento como a tiempo, tardío admitido, tardío o de otra ventana, según su ventana, el watermark (la hora hasta la que crees tener todo) y la gracia acordada" },
    { text: "Lograr un solo efecto por evento aunque la fuente reintente, con checkpoint (punto de avance guardado), escritura por clave en el sink y una política para lo tardío" },
    { text: "Validar un grafo de dependencias entre tablas: nodos declarados, un tipo por cada arista y ningún ciclo" },
    { text: "Planificar un backfill (rehacer un tramo del pasado) sin pisar otra corrida y reanudar desde el checkpoint" },
    { text: "Evaluar un contrato de datos con schema, dueño y atraso máximo, y no publicar si algo falla" },
    { text: "Registrar el linaje de una corrida (qué leyó, qué escribió, con qué versión del código y de quién es) y medir su calidad por separado" },
    { text: "Cargar solo lo nuevo de una partición y comprobar que la segunda corrida cambia cero filas" },
    { text: "Comparar lo medido con el objetivo de servicio y el tiempo de recuperación, y cerrar cada incidente con acciones" },
  ],
  theory: [
    {
      heading: "Los hechos no llegan en orden",
      paragraphs: [
        "Un evento ocurre a las 10:03 y tu sistema lo recibe a las 10:47, porque un teléfono estuvo sin señal. Tu código no tiene ningún error, y aun así el total de las diez de la mañana está incompleto cuando lo calculas. Una parte de lo que ocurrió a esa hora todavía viene en camino.",
        "Hay dos relojes en juego. El **event time** es la hora en que pasó el hecho, y el **processing time** es la hora en que tu sistema lo procesó. Cada uno responde una pregunta distinta: agrupar por processing time mide la carga del sistema, no la actividad real. El pico de las 10:47 sería entonces el atasco de la red.",
        "¿Cuándo cierras la cuenta? Un periódico tiene la misma duda: a cierta hora la imprenta arranca, aunque alguna noticia llegue después. Un **watermark** es esa hora de cierre: una estimación de que ya no llegarán eventos anteriores a cierto instante. Como es una estimación, a veces falla, y necesitas una política para lo que llegue tarde.",
        "La sección usa tres políticas. Con **update** corriges el resultado ya publicado, y con **side-output** guardas el evento aparte para que alguien lo revise. Con **drop** lo descartas y dejas constancia de cuántos descartaste. La cola DLQ de S45 se parece al side-output, porque también aparta lo que no siguió el camino normal, pero guarda mensajes que fallaron y no eventos tardíos.",
        "Después viene el orden de los cálculos. Un **DAG** (grafo dirigido acíclico) dibuja qué tabla depende de cuál. Si A espera a B y B espera a A, no hay un primer paso, y el orquestador rechaza el grafo. Con el grafo sano puedes hacer un **backfill**: rehacer un tramo del pasado sin tocar el resto.",
        "Así que la sección responde dos preguntas: cuándo puedes cerrar una ventana de tiempo y qué haces con lo que llegue después. Todo el código usa la biblioteca estándar, para que veas las reglas que un motor de datos aplica por dentro.",
      ],
      callout: {
        type: "info",
        title: "Cómo trabajar esta sección",
        content:
          "Cada bloque de teoría trae un error que corre y su corrección con los mismos datos. Ejecuta las dos mitades y cambia un número antes de pasar a los ejercicios.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de consulta: reúne lo que vas a construir, el orden de los temas y lo que se revisa al final.",
        "**Qué construyes.** Un pipeline que recibe eventos con su hora de ocurrencia, un schema, un atraso máximo y un identificador por evento. Entrega ventanas cerradas con una política para lo tardío, un sink sin duplicados, un grafo sin ciclos y alertas de calidad.",
        "**Orden de los temas.** T1 trata el tiempo de los eventos y el efecto único. T2 ordena las tablas y rehace tramos del pasado. T3 revisa contratos, atraso y procedencia. T4 cierra con la carga incremental, los objetivos de servicio y la recuperación.",
        "**De dónde viene y a dónde va.** La clave de idempotencia de S45, que hacía inofensivo un reintento, identifica aquí cada fila del sink. Las tablas que salen de este pipeline son las que S47 convierte en variables para un modelo.",
      ],
      code: {
        language: 'python',
        title: "s46_map_contract.py",
        code: `REVISIONES = {
    "politica_para_lo_tardio": True,
    "segunda_corrida_sin_cambios": True,
    "grafo_sin_ciclos": True,
    "linaje_registrado": False,
}

def puede_promoverse(revisiones: dict) -> tuple[bool, list[str]]:
    """Se promueve solo si no queda ninguna revisión pendiente."""
    pendientes = [nombre for nombre, cumple in revisiones.items() if not cumple]
    return not pendientes, pendientes

print("CASO-HYO-046", *puede_promoverse(REVISIONES))
print("con linaje", *puede_promoverse({**REVISIONES, "linaje_registrado": True}))`,
        output: `CASO-HYO-046 False ['linaje_registrado']
con linaje True []`,
      },
    },
    {
      heading: "Ventanas, event time y watermarks",
      figure: {
        id: "S46-event-time",
        caption:
          "El watermark está en 110. La ventana que termina en 120 sigue abierta, la que termina en 110 está en su gracia hasta 115, y la que termina en 100 ya la agotó. Los eventos 100 y 105 comparten ventana, así que reciben la misma etiqueta.",
        alt:
          "Un eje de event time con tres ventanas seguidas: de 90 a 100, de 100 a 110 y de 110 a 120. Una línea vertical marca el watermark en 110. El evento 98 cae en la primera ventana y es LATE. Los eventos 100 y 105 caen en la segunda y son ALLOWED_LATE. El evento 112 cae en la tercera y es ON_TIME.",
      },
      subtopicId: "S46-T1-A",
      paragraphs: [
        "Una **ventana** agrupa los eventos de un tramo de event time, por ejemplo de 100 a 110. Escribimos `[100, 110)` porque incluye el 100 y deja fuera el 110, que abre la ventana siguiente. Así cada evento cae en una sola ventana, la que da la división entera: `event_time // 10 * 10`. A esta ventana, de tamaño fijo y sin solape con la siguiente, se le llama *tumbling*.",
        "El watermark se calcula con el evento más nuevo visto hasta ahora: `max_event_time − lag`. El **lag** es el atraso que esperas de la red. Si has visto 115 y el lag es 5, el watermark es 110: estimas que ya llegó todo lo anterior a 110. El watermark no retrocede cuando entra un lote viejo, así que guardas el máximo de toda la corrida y no el de cada lote.",
        "La etiqueta compara el watermark con el **fin de la ventana**, no con el evento. Mientras `watermark < window_end`, la ventana sigue abierta y el evento es `ON_TIME`. Al cerrarse empieza la gracia, **`allowed_lateness`**: el tiempo extra durante el que aceptas un evento tardío y corriges el total. Hasta `window_end + allowed_lateness` el evento es `ALLOWED_LATE`, y desde ahí es `LATE`.",
        "Sigue el ejemplo con watermark 110 y gracia 5. El evento 112 pertenece a `[110, 120)`, que está abierta. Los eventos 100 y 105 pertenecen a `[100, 110)`, que cerró en 110 y admite tardíos hasta 115. El evento 98 pertenece a `[90, 100)`, cuya gracia terminó en 105, así que va a la política para lo tardío.",
        "Una gracia larga completa mejor los totales, pero obliga a guardar cada ventana más tiempo y a corregir cifras que alguien ya leyó. Por eso se acuerda con quien usa el dato. En `CASO-HYO-046`, una clínica ficticia de Huancayo, el equipo la elige según lo que tardan los partes de atención en llegar.",
      ],
      code: {
        language: 'python',
        title: "windows_event_time_watermarks.py",
        code: `def ventana_de(event_time: int, tamano: int = 10) -> tuple[int, int]:
    """La ventana [inicio, fin) del evento: incluye el inicio y excluye el fin."""
    inicio = event_time // tamano * tamano
    return inicio, inicio + tamano

LAG, GRACIA = 5, 5
lotes = [[100, 108, 115], [98, 100, 105]]  # el segundo lote llegó tarde

# Error: recalcular el watermark en cada lote y compararlo con el evento
print("error: watermark por lote", [max(lote) - LAG for lote in lotes])
def por_evento(event_time: int, watermark: int) -> str:
    return "aceptado" if watermark - event_time <= GRACIA else "LATE"
print("error: 105", por_evento(105, 110), "y 100", por_evento(100, 110), "en la misma ventana")

# Corrección: el watermark no retrocede y se compara con el fin de la ventana
max_visto, historial = 0, []
for lote in lotes:
    max_visto = max(max_visto, *lote)
    historial.append(max_visto - LAG)
print("correccion: watermark acumulado", historial)

def classify(event_time: int, window_end: int, watermark: int, allowed_lateness: int) -> str:
    if watermark < window_end:
        return "ON_TIME"
    if watermark < window_end + allowed_lateness:
        return "ALLOWED_LATE"
    return "LATE"

for event_time in (112, 105, 100, 98):
    inicio, fin = ventana_de(event_time)
    print("correccion:", event_time, f"[{inicio}, {fin})", classify(event_time, fin, historial[-1], GRACIA))`,
        output: `error: watermark por lote [110, 100]
error: 105 aceptado y 100 LATE en la misma ventana
correccion: watermark acumulado [110, 110]
correccion: 112 [110, 120) ON_TIME
correccion: 105 [100, 110) ALLOWED_LATE
correccion: 100 [100, 110) ALLOWED_LATE
correccion: 98 [90, 100) LATE`,
      },
      callout: {
        type: "tip",
        title: "Una etiqueta de más: OUT_OF_WINDOW",
        content:
          "Para S46-T1-A-E1: cuando calculas una ventana concreta, un evento de otra ventana no es tardío: pertenece a otra cuenta. Se etiqueta `OUT_OF_WINDOW` y se compara así: `window_start <= event_time < window_end`. Con `<=` en el fin, el evento 110 entraría en dos ventanas.",
      },
    },
    {
      heading: "Late data y exactly-once como propiedad compuesta",
      figure: {
        id: "S46-exactly-once",
        caption:
          "Cada etapa cubre un fallo distinto: la fuente reintenta, el checkpoint dice desde dónde seguir y el sink reescribe la misma clave. Si falta una, el tablero cuenta doble o le faltan eventos.",
        alt:
          "Tres etapas —fuente at-least-once, motor con checkpoint, sink idempotente— unidas por flechas.",
      },
      subtopicId: "S46-T1-B",
      paragraphs: [
        "**Exactly-once** significa que cada evento deja un solo efecto en el resultado final. La cola de S45 entrega **at-least-once** (al menos una vez): si no recibe la confirmación, vuelve a enviar el mensaje. Por eso el efecto único no se activa en la cola, sino que lo construyes con varias piezas a lo largo del pipeline.",
        "La primera pieza es el **checkpoint**, el número de entregas ya procesadas, guardado fuera de la memoria del proceso. Tras una caída, el worker lee el checkpoint y sigue desde ahí. Si murió después de escribir y antes de guardarlo, repetirá algunas entregas. Para que repetir sea inofensivo hace falta la segunda pieza: un **sink idempotente**, que escribe por `event_id`, de modo que la misma clave se reescribe y no se suma.",
        "Otra forma válida es guardar el resultado y el checkpoint en la misma transacción, de modo que se confirman los dos o ninguno. Aquí usamos la escritura por clave, porque se ve completa en pocas líneas. En ambos casos falta decidir qué pasa con lo tardío: la política debe ser `update`, `side-output` o `drop`. Sin política, o con un nombre desconocido, el evento no se escribe hasta que alguien decida.",
        "En el código, la fuente reintenta `e1` y el worker se reinicia. Quien recuerda los eventos vistos en un `set` pierde esa memoria con el proceso, y el total sube de 100 a 140 minutos. Con la escritura por clave, repetir desde el principio deja el mismo total.",
      ],
      code: {
        language: 'python',
        title: "late_data_exactly_once.py",
        code: `entregas = [("e1", 40), ("e1", 40), ("e2", 60)]  # la fuente reintentó e1

# Error: sumar y recordar los eventos vistos solo en memoria
total, vistos = 0, set()
for posicion, (event_id, minutos) in enumerate(entregas):
    if posicion == 1:
        vistos = set()  # el worker se reinicia y pierde su memoria
    if event_id not in vistos:
        vistos.add(event_id)
        total += minutos
print("error: total", total)

# Corrección: escribir por clave y guardar cuántas entregas van
def procesar(entregas: list, sink: dict, desde: int) -> int:
    for event_id, minutos in entregas[desde:]:
        sink[event_id] = minutos  # la misma clave se reescribe, no se suma
    return len(entregas)  # el nuevo checkpoint

sink = {}  # hace de tabla durable: sobrevive al worker
procesar(entregas[:2], sink, desde=0)  # cae antes de guardar el checkpoint
checkpoint = procesar(entregas, sink, desde=0)  # por eso repite desde 0
print("correccion: total", sum(sink.values()), "checkpoint", checkpoint)
checkpoint = procesar(entregas + [("e3", 20)], sink, desde=checkpoint)
print("correccion: con e3", sum(sink.values()), "checkpoint", checkpoint)

def handle_late(policy: str, event_id: str) -> str:
    if policy not in {"update", "side-output", "drop"}:
        return "CHOOSE_LATE_POLICY"
    return f"{policy}:{event_id}"
print(handle_late("side-output", "e4"), handle_late("ignorar", "e4"))`,
        output: `error: total 140
correccion: total 100 checkpoint 3
correccion: con e3 120 checkpoint 4
side-output:e4 CHOOSE_LATE_POLICY`,
      },
      callout: {
        type: "tip",
        title: "Qué demuestra el efecto único",
        content:
          "Para S46-T1-B-E1: compara las claves del sink con las claves distintas que envió la fuente, y el checkpoint con el número de entregas. Contar filas no basta: `[e1, e1]` tiene tantas filas como `[e1, e2]`.",
      },
    },
    {
      heading: "DAG, assets y dependencias",
      subtopicId: "S46-T2-A",
      paragraphs: [
        "Un **asset** es un producto de datos con nombre: una tabla, una partición o un reporte. Cuando los nodos del DAG son assets, cada **arista** (la flecha entre dos nodos) dice qué dato necesita otro dato. Que dos tareas corran a la misma hora no es una dependencia: si una se atrasa, la otra lee datos incompletos sin que nadie lo note.",
        "Cada arista declara además el **tipo** de lo que viaja, como `atencion_v1`. Con ese nombre se sabe qué forma espera el consumidor. Una arista sin tipo no está mal construida, sino a medio declarar, así que la acción es completarla: `DECLARE_ASSET_DEPENDENCY`. Un ciclo o un nodo que nadie declaró sí invalidan el grafo: `REJECT_DAG`.",
        "Para encontrar ciclos usamos el **algoritmo de Kahn**. Cuenta cuántas flechas entran a cada nodo y procesa los que tienen cero. Al procesar uno, resta una entrada a cada nodo que dependía de él, y los que llegan a cero pasan a la cola. Si al final quedan nodos sin procesar, se esperan entre sí: hay un ciclo.",
        "El mismo grafo responde qué hay que recalcular. Si cambias `normalize`, sus descendientes `clean` y `report` quedan desactualizados, e `ingest` no. En sentido contrario, para rehacer `report` sigues las flechas hacia atrás y listas de qué depende.",
      ],
      code: {
        language: 'python',
        title: "dag_assets_dependency.py",
        code: `from collections import defaultdict, deque

nodes = {"ingest", "normalize", "clean", "report"}
linea = {("ingest", "normalize"), ("normalize", "clean"), ("clean", "report")}
ciclo = {("ingest", "normalize"), ("normalize", "clean"), ("clean", "normalize"), ("clean", "report")}

# Error: buscar solo flechas de un nodo hacia sí mismo
def sin_autociclos(edges: set) -> bool:
    return all(a != b for a, b in edges)
print("error: el ciclo pasa", sin_autociclos(ciclo))

# Corrección: Kahn procesa los nodos que ya no esperan a nadie
def is_acyclic(nodes: set, edges: set) -> bool:
    if any(a not in nodes or b not in nodes for a, b in edges):
        return False
    siguientes = defaultdict(list)  # crea una lista vacía por cada nodo nuevo
    entradas = {n: 0 for n in nodes}
    for a, b in edges:
        siguientes[a].append(b)
        entradas[b] += 1
    cola = deque(n for n in nodes if entradas[n] == 0)
    procesados = 0
    while cola:
        actual = cola.popleft()  # saca el primero de la cola
        procesados += 1
        for hijo in siguientes[actual]:
            entradas[hijo] -= 1
            if entradas[hijo] == 0:
                cola.append(hijo)
    return procesados == len(nodes)
print("correccion: linea", is_acyclic(nodes, linea), "ciclo", is_acyclic(nodes, ciclo))

def descendientes(origen: str, edges: set) -> set:
    directos = {b for a, b in edges if a == origen}
    return directos.union(*(descendientes(hijo, edges) for hijo in directos))
print("recalcular tras normalize:", sorted(descendientes("normalize", linea)))`,
        output: `error: el ciclo pasa True
correccion: linea True ciclo False
recalcular tras normalize: ['clean', 'report']`,
      },
      callout: {
        type: "tip",
        title: "Primero el ciclo, después los descendientes",
        content:
          "Para S46-T2-A: `descendientes` se llama a sí misma por cada hijo, así que con un ciclo no terminaría: Python la detiene con `RecursionError`. Comprueba `is_acyclic` antes de recorrer el grafo.",
      },
    },
    {
      heading: "Schedules, backfills y state recovery",
      subtopicId: "S46-T2-B",
      paragraphs: [
        "Un **schedule** (horario) lanza corridas a horas fijas. No garantiza que terminen bien ni que corran una sola vez. Cuando un tramo salió mal, un **backfill** lo vuelve a calcular: el viernes se perdieron los eventos de 09:00 a 12:00, y los rehaces con el intervalo `[9, 12)`.",
        "El riesgo es que dos corridas escriban a la vez sobre las mismas horas. Los intervalos incluyen el inicio y excluyen el fin, así que `[9, 12)` y el job vivo `[12, 13)` se tocan en las 12:00 sin pisarse. En cambio, `[9, 13)` sí pisa al job. Para detectarlo, ordena por inicio y compara cada fin con el inicio siguiente. Hay solape si el fin es mayor.",
        "Aquí seguimos una regla prudente: dos corridas no escriben el mismo intervalo al mismo tiempo. Un orquestador como Airflow permite volver a procesar un intervalo ya terminado, y con un sink idempotente el resultado es el mismo. Lo peligroso es la escritura simultánea.",
        "El plan también dice desde dónde seguir. `resume_from` debe ser igual al checkpoint, que aquí es la última hora completa guardada. Empezar a medianoche «por si acaso» repite horas de trabajo, y con un sink que suma también duplica filas. Si el checkpoint se perdió, no lo inventes: recupéralo primero con `RECOVER_CHECKPOINT`.",
      ],
      code: {
        language: 'python',
        title: "schedules_backfills_state.py",
        code: `job_vivo = [12, 13]
ticket = {"backfill": [[9, 13]], "overlap": False}  # el campo lo escribió una persona

# Error: creer el campo del ticket
print("error: overlap", ticket["overlap"])

# Corrección: medir el solape en los intervalos, con el job vivo incluido
def se_solapan(intervals: list) -> bool:
    ordenados = sorted(intervals)
    return any(
        ordenados[i][1] > ordenados[i + 1][0] for i in range(len(ordenados) - 1)
    )

def backfill_plan(backfill: list, checkpoint, resume_from) -> str:
    if checkpoint is None or resume_from is None:
        return "RECOVER_CHECKPOINT"
    ok = (
        all(inicio < fin for inicio, fin in backfill)
        and not se_solapan(backfill + [job_vivo])
        and resume_from == checkpoint
    )
    return "PASS" if ok else "STOP_OVERLAPPING_BACKFILL"

print("correccion: overlap", se_solapan(ticket["backfill"] + [job_vivo]))
print("[9, 13)", backfill_plan([[9, 13]], checkpoint=9, resume_from=9))
print("[9, 12)", backfill_plan([[9, 12]], checkpoint=9, resume_from=9))
print("desde medianoche", backfill_plan([[9, 12]], checkpoint=9, resume_from=0))
print("sin checkpoint", backfill_plan([[9, 12]], checkpoint=None, resume_from=9))`,
        output: `error: overlap False
correccion: overlap True
[9, 13) STOP_OVERLAPPING_BACKFILL
[9, 12) PASS
desde medianoche STOP_OVERLAPPING_BACKFILL
sin checkpoint RECOVER_CHECKPOINT`,
      },
      callout: {
        type: "tip",
        title: "La hora 0 también es un checkpoint",
        content:
          "Para S46-T2-B-E2: comprueba si falta el valor con `is None`. La forma `if not checkpoint` trata la medianoche (0) como si no hubiera estado guardado.",
      },
    },
    {
      heading: "Contratos y freshness",
      subtopicId: "S46-T3-A",
      paragraphs: [
        "Un **contrato de datos** es el acuerdo entre quien produce una tabla y quien la usa. Fija el schema (columnas y tipos), qué significa cada columna, quién es su dueño (**owner**) y cuánto atraso se tolera. Ese atraso máximo es la **freshness** (frescura). En `atenciones_diarias`, el tablero de operaciones tolera 15 minutos.",
        "El schema y la frescura fallan por separado. Una tabla con el schema correcto y datos de ayer incumple la frescura. Una tabla recién llegada con `event_time` convertido en texto incumple el schema. A este segundo cambio, cuando nadie lo anunció, se le llama **drift**.",
        "Ante un incumplimiento, la partición no se publica: se aparta con `QUARANTINE_DATASET` hasta que alguien la revise. Si falta el dueño, nadie recibiría ese aviso. Por eso la primera acción es `PAGE_DATA_OWNER` (avisar para que se nombre un responsable), y la partición tampoco se publica mientras tanto.",
        "Este laboratorio usa un contrato estricto, en el que cualquier diferencia de schema aparta la partición. Otros equipos aceptan columnas nuevas sin cambiar de versión, porque no rompen a quien ignora los campos que no conoce. Lo que no se acepta es publicar con una advertencia. El código muestra por qué: con texto, el máximo de 995 y 1005 sale 995 y Python no avisa.",
      ],
      code: {
        language: 'python',
        title: "contracts_freshness.py",
        code: `esperado = {"case_id": "str", "event_time": "int"}
observado = {"case_id": "str", "event_time": "str"}

# Error: comparar solo los nombres de las columnas y publicar
print("error: mismas columnas", esperado.keys() == observado.keys())
print("error: el evento más nuevo es", max(["995", "1005"]))  # compara letra por letra

# Corrección: comparar nombres y tipos, medir el atraso y exigir un dueño
def check_contract(schema: dict, observed: dict, lag_min: int, slo_min: int, owner: str) -> str:
    if not owner:
        return "PAGE_DATA_OWNER"
    if schema != observed or lag_min > slo_min:
        return "QUARANTINE_DATASET"
    return "PASS"

print("correccion: tipo roto", check_contract(esperado, observado, 8, 15, "data-ops"))
print("correccion: atrasado", check_contract(esperado, esperado, 80, 15, "data-ops"))
print("correccion: sin dueño", check_contract(esperado, esperado, 8, 15, ""))
print("correccion: limpio", check_contract(esperado, esperado, 8, 15, "data-ops"))`,
        output: `error: mismas columnas True
error: el evento más nuevo es 995
correccion: tipo roto QUARANTINE_DATASET
correccion: atrasado QUARANTINE_DATASET
correccion: sin dueño PAGE_DATA_OWNER
correccion: limpio PASS`,
      },
      callout: {
        type: "tip",
        title: "Un dueño vacío es un dueño que falta",
        content:
          "Para S46-T3-A-E2: `owner=''`, `owner=None` y la clave ausente significan lo mismo: nadie responde por el dato. Trátalos igual en todas las revisiones.",
      },
    },
    {
      heading: "Lineage, observability y ownership",
      subtopicId: "S46-T3-B",
      paragraphs: [
        "El **linaje** (*lineage*) registra de dónde salió cada tabla: qué corrida la produjo (`run_id`), qué leyó (`inputs`), qué escribió (`outputs`), con qué versión del código y quién responde por ella. Con ese registro sigues un dato hacia atrás hasta su fuente. En sentido contrario, encuentras qué tablas quedaron afectadas por un error.",
        "La **observabilidad de datos** mide la corrida: filas, duración, atraso y proporción de valores vacíos (`null_rate`). Es otra pregunta. Una corrida con 30 % de nulos puede tener el linaje completo, y gracias a él encuentras la causa. Si el linaje está incompleto, el primer trabajo es reconstruirlo.",
        "Por eso hay dos acciones. Si falta la corrida, las entradas, las salidas o el dueño, la acción es `TRACE_LINEAGE`. Si el rastro está completo y el `null_rate` supera 0.02, el umbral de este laboratorio, abres `OPEN_QUALITY_INCIDENT` con el `run_id` en el ticket.",
        "En el código, `clean-v3` sale con 30 % de nulos. Con solo la métrica sabes que está mal, pero no qué revisar. Con el linaje llegas a `run-46`, ves que leyó `raw-v2` y sigues hasta `run-45`, que lo trajo de la API. Después del incidente, el equipo escribe un **post mórtem**: un informe con lo que pasó, la causa y lo que cambiará.",
      ],
      code: {
        language: 'python',
        title: "lineage_obs_ownership.py",
        code: `MAX_NULL = 0.02

# Error: guardar solo la métrica
metrica = {"dataset": "clean-v3", "null_rate": 0.3}
print("error: corrida que lo produjo", metrica.get("run_id"))

# Corrección: cada corrida registra qué leyó, qué escribió, con qué código y de quién es
corridas = [
    {"run_id": "run-45", "inputs": {"api"}, "outputs": {"raw-v2"}, "code_version": "a41f", "owner": "ingesta"},
    {"run_id": "run-46", "inputs": {"raw-v2"}, "outputs": {"clean-v3"}, "code_version": "b07c", "owner": "analytics"},
]

def rastrear(dataset: str) -> list[str]:
    """Las corridas que llevan hasta el dataset, de la más cercana a la más lejana."""
    camino = []
    for corrida in corridas:
        if dataset in corrida["outputs"]:
            camino.append(corrida["run_id"])
            for origen in sorted(corrida["inputs"]):
                camino += rastrear(origen)
    return camino
print("correccion: camino", rastrear("clean-v3"))

def revisar(corrida: dict, null_rate: float) -> str:
    if not all(corrida.get(c) for c in ("run_id", "inputs", "outputs", "code_version", "owner")):
        return "TRACE_LINEAGE"
    return "PASS" if null_rate <= MAX_NULL else "OPEN_QUALITY_INCIDENT"
print("correccion: 30 % de nulos", revisar(corridas[1], 0.3))
print("correccion: sin entradas", revisar({**corridas[1], "inputs": set()}, 0.01))
print("correccion: sana", revisar(corridas[1], 0.01))`,
        output: `error: corrida que lo produjo None
correccion: camino ['run-46', 'run-45']
correccion: 30 % de nulos OPEN_QUALITY_INCIDENT
correccion: sin entradas TRACE_LINEAGE
correccion: sana PASS`,
      },
      callout: {
        type: "tip",
        title: "Linaje completo no significa datos buenos",
        content:
          "Para S46-T3-B-E1: el linaje dice de dónde vino el dato; la métrica dice si sirve. Guarda las dos cosas, porque la métrica abre el incidente y el linaje permite resolverlo.",
      },
    },
    {
      heading: "Partitions e incremental loads",
      subtopicId: "S46-T4-A",
      paragraphs: [
        "Una **partición** es un trozo de tabla que se guarda y se rehace por separado, casi siempre un día. Limita el **blast radius** (el alcance del daño): si la corrida del 22 de julio sale mal, rehaces ese día y no toda la tabla. En el DAG, cada partición se vuelve a ejecutar por su intervalo.",
        "Una **carga incremental** trae solo las filas nuevas o cambiadas y las une a la tabla con un **merge**: si la clave ya existe, actualiza la fila; si no existe, la inserta. La prueba de que está bien hecha es repetir el mismo lote. La segunda corrida debe cambiar **cero** filas. Con `append`, que solo agrega al final, cada repetición duplica el lote.",
        "Contar cambios también descubre un lote defectuoso. Si trae dos versiones de la misma clave, el merge escribe una y después la otra, y cada repetición vuelve a cambiar filas. Antes de unir hay que decidir qué versión vale.",
        "Al cerrar la partición comparas sus claves con **todas** las claves que la fuente tiene para ese día, no solo con las del último lote. Si sobra o falta una, la partición se rehace: `REBUILD_PARTITION`.",
        "La partición también ayuda a leer, como viste en S15: una consulta que filtra por fecha se salta los días que no pide. Partir de más destruye esa ventaja, porque abrir miles de archivos pequeños (**small files**) cuesta más que leerlos. Por eso el equipo acuerda un máximo de archivos por partición, y sin ese número la acción es revisar el diseño: `REVIEW_INCREMENTAL_KEY`.",
      ],
      code: {
        language: 'python',
        title: "partitions_incremental.py",
        code: `lote = [{"id": "a", "v": 1}, {"id": "b", "v": 2}]

# Error: agregar al final en cada corrida
tabla = []
for corrida in (1, 2):
    tabla.extend(lote)
print("error: filas tras repetir", len(tabla))

# Corrección: merge por clave que cuenta solo lo que cambió
def merge_incremental(target: dict, rows: list, key: str) -> int:
    cambios = 0
    for row in rows:
        if target.get(row[key]) != row:
            target[row[key]] = dict(row)
            cambios += 1
    return cambios

particion = {}
print("correccion: primera", merge_incremental(particion, lote, "id"))
print("correccion: segunda", merge_incremental(particion, lote, "id"), "filas", len(particion))
print("valor corregido", merge_incremental(particion, [{"id": "a", "v": 9}], "id"))

dos_versiones = [{"id": "a", "v": 9}, {"id": "a", "v": 1}]
print("dos versiones", [merge_incremental(particion, dos_versiones, "id") for _ in range(3)])`,
        output: `error: filas tras repetir 4
correccion: primera 2
correccion: segunda 0 filas 2
valor corregido 1
dos versiones [1, 2, 2]`,
      },
      callout: {
        type: "tip",
        title: "Mide la segunda corrida",
        content:
          "Para S46-T4-A-E1: ejecuta el mismo lote dos veces y cuenta los cambios de la segunda. Un campo `sin_duplicados: true` escrito a mano no prueba nada.",
      },
    },
    {
      heading: "SLO, incidentes y data recovery",
      subtopicId: "S46-T4-B",
      paragraphs: [
        "Un **SLI** (indicador de nivel de servicio) es lo que mides, y un **SLO** (objetivo de nivel de servicio) es el valor que prometes alcanzar. Aquí el SLI es la proporción de ventanas que llegaron a tiempo y el SLO es 0.99. Son dos números con unidades distintas: los 15 minutos de T3 deciden si **una** ventana llegó a tiempo, y 0.99 es la proporción de ventanas que debe lograrlo.",
        "El promedio de atrasos no sirve como SLI. Nueve ventanas con 5 minutos y una con 100 promedian 14.5 y parecen cumplir los 15. La proporción es 9 de 10, es decir 0.90, y muestra que un grupo de usuarios vio datos viejos.",
        "El **RTO** (objetivo de tiempo de recuperación) es el máximo que te comprometes a tardar en restablecer el servicio. No es una medición. Lo que mides es cuánto tardó la recuperación en un simulacro o en un incidente real, y lo comparas con el RTO.",
        "El servicio está sano si el SLI alcanza el SLO, la recuperación cabe en el RTO y el último post mórtem dejó al menos una acción. Si algo falla, la acción es `DECLARE_DATA_INCIDENT`: dejas de publicar, avisas y rehaces las particiones dañadas. Los pasos están en el **runbook**, la guía escrita de recuperación.",
        "Un incidente necesita a alguien que lo dirija. Si no hay dueño, la acción es `ACTIVATE_RECOVERY_RUNBOOK`, porque el primer paso de la guía es nombrar un responsable de guardia. Con ese nombre vuelves a evaluar las medidas.",
      ],
      code: {
        language: 'python',
        title: "slo_incidents_data_recovery.py",
        code: `atrasos = [5, 5, 5, 5, 5, 5, 5, 5, 5, 100]  # minutos por ventana

# Error: usar el promedio como indicador
promedio = sum(atrasos) / len(atrasos)
print("error: promedio", promedio, "cumple", promedio <= 15)

# Corrección: proporción de ventanas que llegaron a tiempo
def sli_frescura(atrasos: list, umbral_min: int) -> float:
    return sum(1 for atraso in atrasos if atraso <= umbral_min) / len(atrasos)

def data_ops_status(sli: float, slo: float, recuperacion: int, rto: int, acciones: int, owner: str) -> str:
    if not owner:
        return "ACTIVATE_RECOVERY_RUNBOOK"
    ok = sli >= slo and recuperacion <= rto and acciones >= 1
    return "PASS" if ok else "DECLARE_DATA_INCIDENT"

sli = sli_frescura(atrasos, umbral_min=15)
print("correccion: sli", sli, data_ops_status(sli, 0.99, 25, 30, 3, "data-oncall"))
print("sano", data_ops_status(0.995, 0.99, 25, 30, 3, "data-oncall"))
print("recuperación lenta", data_ops_status(0.995, 0.99, 90, 30, 3, "data-oncall"))
print("sin dueño", data_ops_status(0.995, 0.99, 25, 30, 3, ""))`,
        output: `error: promedio 14.5 cumple True
correccion: sli 0.9 DECLARE_DATA_INCIDENT
sano PASS
recuperación lenta DECLARE_DATA_INCIDENT
sin dueño ACTIVATE_RECOVERY_RUNBOOK`,
      },
      callout: {
        type: "tip",
        title: "Un simulacro se mide",
        content:
          "Para S46-T4-B-E3: anota la hora de la caída y la hora en que el tablero volvió a ser correcto. La resta es tu tiempo de recuperación, y es el número que comparas con el RTO.",
      },
    },
  ],
  iDo: {
    intro: "Ocho demos, una por subtema, sobre la clínica ficticia de Huancayo (`CASO-HYO-046`). En cada una, lee el código, escribe en papel lo que va a imprimir y después ejecútalo. Todas incluyen al menos un caso que falla.",
    steps: [
      {
        demoId: "S46-T1-A-DEMO",
        subtopicId: "S46-T1-A",
        environment: "local-python",
        description: "Clasifica cinco llegadas mientras el watermark avanza",
        preamble:
          "El **watermark** cambia con cada llegada, así que la etiqueta de un evento depende de cuándo llega. Aquí entran cinco eventos, en orden de llegada, con ventanas de 10, lag de 5 y gracia de 5. Antes de ejecutar, calcula el watermark después de cada uno. Fíjate en los dos últimos: ocurrieron antes que el 115, pero llegaron después.",
        code: {
          language: 'python',
          title: "demo_windows_event_time_watermarks.py",
          code: `LAG, GRACIA, TAMANO = 5, 5, 10

def classify(event_time, window_end, watermark, allowed_lateness):
    if watermark < window_end:
        return "ON_TIME"
    if watermark < window_end + allowed_lateness:
        return "ALLOWED_LATE"
    return "LATE"

max_visto = 0
for event_time in (100, 108, 115, 105, 98):  # en orden de llegada
    max_visto = max(max_visto, event_time)
    watermark = max_visto - LAG
    fin = event_time // TAMANO * TAMANO + TAMANO
    print(event_time, "ventana hasta", fin, "watermark", watermark,
          classify(event_time, fin, watermark, GRACIA))`,
          output: `100 ventana hasta 110 watermark 95 ON_TIME
108 ventana hasta 110 watermark 103 ON_TIME
115 ventana hasta 120 watermark 110 ON_TIME
105 ventana hasta 110 watermark 110 ALLOWED_LATE
98 ventana hasta 100 watermark 110 LATE`,
        },
        why: "Con la llegada del 115, el watermark sube a 110 y cierra la ventana `[100, 110)`. El 105 entra durante la gracia, que dura hasta 115, así que corrige ese total. La ventana del 98 terminó en 100 y su gracia acabó en 105. Los eventos viejos no bajan el watermark, porque `max_visto` guarda el máximo de toda la corrida.",
        retrospective:
          "Si el 105 hubiera llegado antes que el 115, sería `ON_TIME`: la hora del hecho es la misma y cambia el momento de llegada. Un error común es comparar el watermark con el evento y no con el fin de su ventana. En la práctica repararás esa comparación.",
      },
      {
        demoId: "S46-T1-B-DEMO",
        subtopicId: "S46-T1-B",
        environment: "local-python",
        description: "Reanuda desde el checkpoint y envía lo tardío a su política",
        preamble:
          "Un worker procesa tres entregas, se cae y arranca de nuevo. La fuente había enviado `e1` dos veces. En esta demo el estado se guarda como texto JSON y se vuelve a leer, igual que haría un proceso nuevo con un archivo. Predice cuántas filas tendrá el sink al final y qué entregas se leen después del reinicio.",
        code: {
          language: 'python',
          title: "demo_late_data_exactly_once.py",
          code: `import json

entregas = [("e1", 40), ("e1", 40), ("e2", 60), ("e3", 20)]

def procesar(estado, entregas):
    leidas = []
    for event_id, minutos in entregas[estado["checkpoint"]:]:
        estado["sink"][event_id] = minutos
        estado["checkpoint"] += 1
        leidas.append(event_id)
    return leidas

estado = {"sink": {}, "checkpoint": 0}
print("primera corrida", procesar(estado, entregas[:3]))
guardado = json.dumps(estado)  # lo que sobrevive a la caída

nuevo = json.loads(guardado)   # otro proceso, sin memoria del anterior
print("tras el reinicio", procesar(nuevo, entregas))
print("sink", nuevo["sink"], "total", sum(nuevo["sink"].values()))

guardado_viejo = {"sink": dict(nuevo["sink"]), "checkpoint": 0}
print("si repite todo", procesar(guardado_viejo, entregas), sum(guardado_viejo["sink"].values()))`,
          output: `primera corrida ['e1', 'e1', 'e2']
tras el reinicio ['e3']
sink {'e1': 40, 'e2': 60, 'e3': 20} total 120
si repite todo ['e1', 'e1', 'e2', 'e3'] 120`,
        },
        why: "El reintento de `e1` reescribe la misma clave, así que el total es 120 y no 160. Tras el reinicio solo se lee `e3`, porque el checkpoint quedó en 3. La última línea repite las cuatro entregas y conserva el total: el checkpoint ahorra trabajo y la escritura por clave evita el doble conteo.",
        retrospective:
          "El estado que guardas debe salir del proceso. Un `set` en memoria parece deduplicar hasta el primer reinicio. En la práctica compararás las claves del sink con las de la fuente, revisarás el checkpoint y tratarás la política ausente como una decisión pendiente.",
      },
      {
        demoId: "S46-T2-A-DEMO",
        subtopicId: "S46-T2-A",
        environment: "local-python",
        description: "Ordena un grafo con Kahn y encuentra los nodos atrapados en un ciclo",
        preamble:
          "Un **orquestador** es el programa que lanza las tareas en orden, y para eso necesita saber cuál va primero. Esta versión de Kahn devuelve el orden y los nodos que quedaron sin procesar. Predice el orden de la línea y qué nodos aparecen atrapados cuando `raw` y `clean` dependen uno del otro.",
        code: {
          language: 'python',
          title: "demo_dag_assets_dependency.py",
          code: `def ordenar(nodes, edges):
    entradas = {n: 0 for n in nodes}
    for a, b in edges:
        entradas[b] += 1
    cola = sorted(n for n in nodes if entradas[n] == 0)
    orden = []
    while cola:
        actual = cola.pop(0)
        orden.append(actual)
        for a, b in sorted(edges):
            if a == actual:
                entradas[b] -= 1
                if entradas[b] == 0:
                    cola.append(b)
    atrapados = sorted(set(nodes) - set(orden))
    return orden, atrapados

nodes = {"raw", "clean", "report"}
print("linea", *ordenar(nodes, {("raw", "clean"), ("clean", "report")}))
print("ciclo", *ordenar(nodes, {("raw", "clean"), ("clean", "raw"), ("clean", "report")}))`,
          output: `linea ['raw', 'clean', 'report'] []
ciclo [] ['clean', 'raw', 'report']`,
        },
        why: "En la línea, `raw` no espera a nadie y libera a `clean`, que libera a `report`. En el ciclo ningún nodo empieza con cero entradas, así que la cola nace vacía. `report` también queda atrapado aunque no forme parte del ciclo, porque depende de `clean`.",
        retrospective:
          "Ninguna flecha del ciclo sale y entra en el mismo nodo, así que buscar autociclos no lo encuentra. Lo que lo delata es la cuenta: se procesaron menos nodos de los que hay. En la práctica escribirás Kahn y separarás un grafo inválido de una arista a la que le falta el tipo.",
      },
      {
        demoId: "S46-T2-B-DEMO",
        subtopicId: "S46-T2-B",
        environment: "local-python",
        description: "Mide el solape de un backfill con el job vivo",
        preamble:
          "El viernes se perdieron los eventos de 09:00 a 12:00 y hay un job vivo de 12:00 a 13:00. La función devuelve el motivo por el que un plan no puede correr. Predice cuál de los cuatro planes pasa y qué motivo da cada uno de los otros.",
        code: {
          language: 'python',
          title: "demo_schedules_backfills_state.py",
          code: `JOB_VIVO = (12, 13)

def motivo(backfill, checkpoint, resume_from):
    if any(inicio >= fin for inicio, fin in backfill):
        return "intervalo sin duración"
    tramos = sorted([*backfill, JOB_VIVO])
    for actual, siguiente in zip(tramos, tramos[1:]):
        if actual[1] > siguiente[0]:
            return f"{actual} pisa a {siguiente}"
    if resume_from != checkpoint:
        return f"reanuda en {resume_from} y el checkpoint es {checkpoint}"
    return "PASS"

print(motivo([(9, 11), (11, 12)], checkpoint=9, resume_from=9))
print(motivo([(9, 13)], checkpoint=9, resume_from=9))
print(motivo([(12, 9)], checkpoint=9, resume_from=9))
print(motivo([(9, 12)], checkpoint=9, resume_from=0))`,
          output: `PASS
(9, 13) pisa a (12, 13)
intervalo sin duración
reanuda en 0 y el checkpoint es 9`,
        },
        why: "`(9, 11)`, `(11, 12)` y `(12, 13)` se tocan sin pisarse, porque cada intervalo excluye su fin. `(9, 13)` termina después de que el job empiece. El tercer plan está invertido y no cubre ninguna hora. El último repetiría desde la medianoche lo que ya estaba completo hasta las 09:00.",
        retrospective:
          "Un horario que dice «toca correr» no revisa quién más está escribiendo. Un error común es creer el campo `overlap` que alguien anotó en el ticket. En la práctica calcularás el solape con los números y recuperarás el checkpoint cuando no exista.",
      },
      {
        demoId: "S46-T3-A-DEMO",
        subtopicId: "S46-T3-A",
        environment: "local-python",
        description: "Mide el schema y el atraso de tres particiones",
        preamble:
          "El contrato de `atenciones_diarias` pide dos columnas con su tipo y un atraso máximo de 15 minutos. Aquí el schema observado se obtiene de una fila real con `type(valor).__name__`, que devuelve el nombre del tipo como texto. Predice la decisión para cada partición y qué diferencia muestra la segunda.",
        code: {
          language: 'python',
          title: "demo_contracts_freshness.py",
          code: `CONTRATO = {"case_id": "str", "event_time": "int"}

def schema_de(fila):
    return {campo: type(valor).__name__ for campo, valor in fila.items()}

def evaluate(fila, lag_min, owner, slo_min=15):
    if not owner:
        return "PAGE_DATA_OWNER"
    diferencias = sorted(set(CONTRATO.items()) ^ set(schema_de(fila).items()))
    if diferencias or lag_min > slo_min:
        return f"QUARANTINE_DATASET {diferencias} atraso {lag_min}"
    return "PASS"

print(evaluate({"case_id": "C-1", "event_time": 1080}, 8, "data-ops"))
print(evaluate({"case_id": "C-1", "event_time": "1080"}, 8, "data-ops"))
print(evaluate({"case_id": "C-1", "event_time": 1080}, 80, "data-ops"))
print(evaluate({"case_id": "C-1", "event_time": 1080}, 8, ""))`,
          output: `PASS
QUARANTINE_DATASET [('event_time', 'int'), ('event_time', 'str')] atraso 8
QUARANTINE_DATASET [] atraso 80
PAGE_DATA_OWNER`,
        },
        why: "El operador `^` deja los pares que están en uno solo de los dos conjuntos, así que muestra el tipo prometido junto al recibido. La tercera partición tiene el schema correcto y aun así se aparta, porque llegó con 80 minutos de atraso. La cuarta no tiene dueño: antes de apartarla o publicarla hace falta alguien que responda.",
        retrospective:
          "Guarda el motivo junto a la decisión. Si solo guardas `QUARANTINE_DATASET`, quien atienda el aviso no sabe si debe arreglar un tipo o esperar datos. En la práctica usarás la misma regla para un dueño vacío y para uno ausente.",
      },
      {
        demoId: "S46-T3-B-DEMO",
        subtopicId: "S46-T3-B",
        environment: "local-python",
        description: "Separa el rastro de una corrida de su calidad",
        preamble:
          "Tres corridas escriben tablas de la clínica. La función revisa primero si la corrida se puede rastrear y después su `null_rate`, la proporción de valores vacíos. Predice qué acción recibe cada una. La segunda tiene mala calidad y la tercera, muy buena.",
        code: {
          language: 'python',
          title: "demo_lineage_obs_ownership.py",
          code: `RASTRO = ("run_id", "inputs", "outputs", "code_version", "owner")

def revisar(corrida, max_null=0.02):
    faltan = [campo for campo in RASTRO if not corrida.get(campo)]
    if faltan:
        return "TRACE_LINEAGE", faltan
    if corrida["null_rate"] > max_null:
        return "OPEN_QUALITY_INCIDENT", [corrida["run_id"], corrida["owner"]]
    return "PASS", []

base = {
    "run_id": "run-46", "inputs": ["raw-v2"], "outputs": ["clean-v3"],
    "code_version": "b07c", "owner": "analytics", "null_rate": 0.01,
}
print(*revisar(base))
print(*revisar({**base, "null_rate": 0.3}))
print(*revisar({**base, "inputs": [], "null_rate": 0.0}))`,
          output: `PASS []
OPEN_QUALITY_INCIDENT ['run-46', 'analytics']
TRACE_LINEAGE ['inputs']`,
        },
        why: "La segunda corrida tiene 30 % de nulos y un rastro completo, así que el incidente nace con la corrida y el dueño a los que preguntar. La tercera no tiene nulos, pero nadie sabe qué leyó. Si mañana su fuente resulta equivocada, no podrás decir si esta tabla quedó afectada.",
        retrospective:
          "El rastro y la calidad responden preguntas distintas y se arreglan de forma distinta. Un error común es abrir un incidente de calidad cuando falta el linaje, porque el ticket queda sin corrida ni dueño. En la práctica harás esa separación y buscarás la corrida que produjo una tabla.",
      },
      {
        demoId: "S46-T4-A-DEMO",
        subtopicId: "S46-T4-A",
        environment: "local-python",
        description: "Une un lote por clave y mide la segunda corrida",
        preamble:
          "El job horario se cortó por la red y volvió a enviar el mismo lote. Esta función devuelve qué claves insertó, cuáles actualizó y cuántas dejó igual. Predice los tres números de cada corrida. La tercera trae el valor corregido de una sola atención.",
        code: {
          language: 'python',
          title: "demo_partitions_incremental.py",
          code: `def merge_incremental(target, rows, key):
    cuenta = {"insertadas": 0, "actualizadas": 0, "iguales": 0}
    for row in rows:
        clave = row[key]
        if clave not in target:
            cuenta["insertadas"] += 1
        elif target[clave] != row:
            cuenta["actualizadas"] += 1
        else:
            cuenta["iguales"] += 1
        target[clave] = dict(row)
    return cuenta

particion = {}
lote = [{"id": "a", "v": 1}, {"id": "b", "v": 2}]
print("primera", merge_incremental(particion, lote, "id"))
print("segunda", merge_incremental(particion, lote, "id"))
print("correccion", merge_incremental(particion, [{"id": "a", "v": 9}], "id"))
print("filas", sorted(particion), "a vale", particion["a"]["v"])`,
          output: `primera {'insertadas': 2, 'actualizadas': 0, 'iguales': 0}
segunda {'insertadas': 0, 'actualizadas': 0, 'iguales': 2}
correccion {'insertadas': 0, 'actualizadas': 1, 'iguales': 0}
filas ['a', 'b'] a vale 9`,
        },
        why: "La segunda corrida deja las dos filas iguales: ningún insertado y ningún actualizado. Esa es la prueba de que repetir es inofensivo. La tercera actualiza `a` sin crear otra fila. Un merge que solo insertara claves nuevas también daría cero en la segunda corrida, pero perdería la corrección.",
        retrospective:
          "Prueba siempre las dos cosas: repetir el lote y enviar un valor corregido. Un error común es contar las filas leídas y llamarlas cambios. En la práctica medirás la segunda corrida, compararás claves y contarás archivos.",
      },
      {
        demoId: "S46-T4-B-DEMO",
        subtopicId: "S46-T4-B",
        environment: "local-python",
        description: "Calcula el SLI y la recuperación antes de decidir",
        preamble:
          "El equipo hizo un simulacro: provocó una caída y anotó las horas en minutos desde la medianoche. La función calcula el **SLI** (lo medido) y la recuperación, y los compara con el SLO y el RTO, que son los límites acordados. Predice qué falla en cada uno de los cuatro casos.",
        code: {
          language: 'python',
          title: "demo_slo_incidents_data_recovery.py",
          code: `SLO, RTO_MIN, UMBRAL_MIN = 0.99, 30, 15

def ops_decision(atrasos, caida, recuperado, acciones, owner):
    if not owner:
        return "ACTIVATE_RECOVERY_RUNBOOK", {}
    sli = sum(1 for a in atrasos if a <= UMBRAL_MIN) / len(atrasos)
    medido = {"sli": sli, "recuperacion": recuperado - caida, "acciones": len(acciones)}
    ok = sli >= SLO and medido["recuperacion"] <= RTO_MIN and medido["acciones"] >= 1
    return ("PASS" if ok else "DECLARE_DATA_INCIDENT"), medido

sanas = [5] * 200
print(*ops_decision(sanas, 600, 625, ["alerta de atraso"], "data-oncall"))
print(*ops_decision([5] * 160 + [80] * 40, 600, 625, ["alerta de atraso"], "data-oncall"))
print(*ops_decision(sanas, 600, 690, ["alerta de atraso"], "data-oncall"))
print(*ops_decision(sanas, 600, 625, ["alerta de atraso"], ""))`,
          output: `PASS {'sli': 1.0, 'recuperacion': 25, 'acciones': 1}
DECLARE_DATA_INCIDENT {'sli': 0.8, 'recuperacion': 25, 'acciones': 1}
DECLARE_DATA_INCIDENT {'sli': 1.0, 'recuperacion': 90, 'acciones': 1}
ACTIVATE_RECOVERY_RUNBOOK {}`,
        },
        why: "En el segundo caso, 40 de 200 ventanas llegaron tarde y el SLI baja a 0.8. En el tercero la frescura es perfecta, pero la recuperación tardó 90 minutos y el RTO es 30. Basta un límite incumplido para declarar el incidente. En el cuarto nadie dirige la respuesta, así que la guía empieza por nombrar a esa persona.",
        retrospective:
          "El SLI y la recuperación se miden; el SLO y el RTO se acuerdan. Un error común es anotar el RTO como si fuera el tiempo real del simulacro. En la práctica calcularás ambos desde el registro.",
      },
    ],
  },
  weDo: {
    intro: "Veinticuatro ejercicios sobre la clínica ficticia de `CASO-HYO-046`, tres por subtema. El primero (E1) repara una función guiada. El segundo (E2) separa tres respuestas: dato correcto, dato que incumple y dato que falta. El tercero (E3) decide qué hacer con el dato en otra forma: un manifiesto, un registro o una lista de archivos. Cada caso rompe una sola regla, así que la línea que no coincide te dice cuál revisar.",
    steps: [
      {
        id: "S46-T1-A-E1",
        subtopicId: "S46-T1-A",
        kind: "guided",
        title: "Aceptar ventana: ON_TIME o ALLOWED_LATE",
        preamble:
          "- **Contexto:** en `CASO-HYO-046-1A`, un parte de atención entra al total si su ventana sigue abierta o está en su gracia.\n- **Meta:** reparar `estado` para que compare el watermark con el fin de la ventana.\n- **Éxito:** las 5 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; no uses la hora de proceso.",
        instruction:
          "S46-T1-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Ejecuta el starter y mira qué casos coinciden con lo que esperas.\n2. La ventana incluye el inicio y excluye el fin: corrige `in_window`.\n3. `on_time` es verdadero mientras el watermark no alcance `window_end`.\n4. `allowed_late` cubre desde `window_end` hasta agotar la gracia, sin incluir el último instante.",
        hint: "Escribe en una recta `window_end` y `window_end + allowed_lateness`. El watermark está antes del primero, entre los dos o después.",
        hints: [
          "El evento 101 con watermark 109 está detrás del watermark, pero su ventana termina en 110 y sigue abierta.",
          "Las dos comparaciones son `wm < fin` y `fin <= wm < fin + gracia`.",
        ],
        edgeCases: [
          "Un evento detrás del watermark cuya ventana sigue abierta.",
          "El último instante de la gracia (watermark 114) y el primero fuera de ella (115).",
          "Un evento igual a `window_end`, que pertenece a la ventana siguiente.",
        ],
        tests: "Imprime 5 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `SIDE_OUTPUT_LATE_EVENT`, `OUT_OF_WINDOW`.",
        feedback:
          "El starter medía la distancia entre el watermark y el evento. Así apartaba el evento 101, aunque su total todavía no se había publicado. Al comparar con el fin de la ventana, todos los eventos de la misma ventana reciben el mismo trato.",
        retrospective:
          "La etiqueta depende de la ventana del evento y de cuánto avanzó el watermark. Pregunta: con watermark 112 y gracia 5, ¿qué recibe un evento de 109? Es `ALLOWED_LATE`, porque su ventana cerró en 110 y admite tardíos hasta 115. En E2 calcularás la ventana y tratarás la gracia ausente.",
        starterCode: {
          language: 'python',
          title: "s46-t1-a-e1.py",
          code: `# CASO-HYO-046 · ¿el evento entra a su ventana?
# DEFECT: compara el watermark con el evento, no con el fin de su ventana
def estado(record: dict) -> str:
    et, wm = record["event_time"], record["watermark"]
    inicio, fin = record["window_start"], record["window_end"]
    gracia = record["allowed_lateness"]
    in_window = inicio <= et <= fin
    on_time = et >= wm
    allowed_late = wm - et <= gracia
    meets_contract = on_time or allowed_late
    if not in_window:
        return "OUT_OF_WINDOW"
    return "PASS" if meets_contract else "SIDE_OUTPUT_LATE_EVENT"

BASE = {
    "case_id": "CASO-HYO-046-1A",
    "event_time": 105,
    "window_start": 100,
    "window_end": 110,
    "watermark": 104,
    "allowed_lateness": 5,
}
CASOS = {
    "ventana_abierta": BASE,
    "detras_del_watermark": {**BASE, "event_time": 101, "watermark": 109},
    "en_gracia": {**BASE, "event_time": 100, "watermark": 114},
    "gracia_agotada": {**BASE, "watermark": 115},
    "ventana_siguiente": {**BASE, "event_time": 110},
}

for nombre, record in CASOS.items():
    print("S46-T1-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t1-a-e1.py",
          code: `def estado(record: dict) -> str:
    et, wm = record["event_time"], record["watermark"]
    inicio, fin = record["window_start"], record["window_end"]
    gracia = record["allowed_lateness"]
    in_window = inicio <= et < fin
    on_time = wm < fin
    allowed_late = fin <= wm < fin + gracia
    meets_contract = on_time or allowed_late
    if not in_window:
        return "OUT_OF_WINDOW"
    return "PASS" if meets_contract else "SIDE_OUTPUT_LATE_EVENT"

BASE = {
    "case_id": "CASO-HYO-046-1A",
    "event_time": 105,
    "window_start": 100,
    "window_end": 110,
    "watermark": 104,
    "allowed_lateness": 5,
}
CASOS = {
    "ventana_abierta": BASE,
    "detras_del_watermark": {**BASE, "event_time": 101, "watermark": 109},
    "en_gracia": {**BASE, "event_time": 100, "watermark": 114},
    "gracia_agotada": {**BASE, "watermark": 115},
    "ventana_siguiente": {**BASE, "event_time": 110},
}

for nombre, record in CASOS.items():
    print("S46-T1-A", nombre, estado(record))
`,
          output: `S46-T1-A ventana_abierta PASS
S46-T1-A detras_del_watermark PASS
S46-T1-A en_gracia PASS
S46-T1-A gracia_agotada SIDE_OUTPUT_LATE_EVENT
S46-T1-A ventana_siguiente OUT_OF_WINDOW`,
        },
      },
      {
        id: "S46-T1-A-E2",
        subtopicId: "S46-T1-A",
        kind: "independent",
        title: "Tres rutas de watermark (PASS / SIDE_OUTPUT / MISSING)",
        preamble:
          "- **Contexto:** el equipo recibe eventos con el tamaño de ventana, y a veces la gracia no está configurada.\n- **Meta:** implementar `assess` con tres respuestas: el evento entra, va aparte o falta un dato para decidir.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no inventes una gracia por defecto; una gracia de 0 es una decisión válida.",
        instruction:
          "S46-T1-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Busca primero los campos sin valor: ausentes o con `None`.\n2. Si hay huecos, devuelve `MISSING:` seguido de sus nombres en orden alfabético.\n3. Calcula la ventana con división entera, como en la teoría.\n4. Compara el watermark con el fin de la ventana más la gracia.",
        hint: "`record.get(campo)` devuelve `None` tanto si la clave falta como si su valor es `None`.",
        hints: [
          "`or 5` cambia un 0 por un 5: así desaparece la decisión de no admitir tardíos.",
          "El inicio es `event_time // window_size * window_size`, y el fin es el inicio más el tamaño.",
        ],
        edgeCases: [
          "`allowed_lateness` en 0: la ventana admite eventos hasta que cierra.",
          "`allowed_lateness` en `None` y la clave ausente reciben la misma respuesta.",
          "Watermark igual a `fin + gracia`: la gracia ya terminó.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `SIDE_OUTPUT_LATE_EVENT`, `MISSING:allowed_lateness`.",
        feedback:
          "Un 0 es una política y un `None` es una pregunta sin responder. El starter los confundía con `or`, y aceptaba eventos con una gracia que nadie acordó.",
        retrospective:
          "Falta un dato para decidir o el dato dice que no: son respuestas distintas. Pregunta: si pones una gracia enorme para no perder filas, ¿qué le pasa al total publicado? Seguiría cambiando sin que nadie sepa cuándo es definitivo. En E3 el watermark tampoco viene dado.",
        starterCode: {
          language: 'python',
          title: "s46-t1-a-e2.py",
          code: `# CASO-HYO-046 · tres rutas para un evento
# DEFECT: si falta la gracia, la inventa
def assess(record: dict) -> str:
    gracia = record.get("allowed_lateness") or 5
    inicio = record["event_time"] // record["window_size"] * record["window_size"]
    fin = inicio + record["window_size"]
    return "PASS" if record["watermark"] < fin + gracia else "SIDE_OUTPUT_LATE_EVENT"

BASE = {
    "case_id": "CASO-HYO-046-1A",
    "event_time": 105,
    "window_size": 10,
    "watermark": 104,
    "allowed_lateness": 5,
}
CASOS = {
    "abierta": BASE,
    "en_gracia": {**BASE, "watermark": 114},
    "agotada": {**BASE, "watermark": 115},
    "gracia_cero_abierta": {**BASE, "watermark": 109, "allowed_lateness": 0},
    "gracia_cero_cerrada": {**BASE, "watermark": 110, "allowed_lateness": 0},
    "gracia_vacia": {**BASE, "allowed_lateness": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "allowed_lateness"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t1-a-e2.py",
          code: `def assess(record: dict) -> str:
    campos = ("event_time", "window_size", "watermark", "allowed_lateness")
    huecos = sorted(c for c in campos if record.get(c) is None)
    if huecos:
        return "MISSING:" + ",".join(huecos)
    inicio = record["event_time"] // record["window_size"] * record["window_size"]
    fin = inicio + record["window_size"]
    meets_contract = record["watermark"] < fin + record["allowed_lateness"]
    return "PASS" if meets_contract else "SIDE_OUTPUT_LATE_EVENT"

BASE = {
    "case_id": "CASO-HYO-046-1A",
    "event_time": 105,
    "window_size": 10,
    "watermark": 104,
    "allowed_lateness": 5,
}
CASOS = {
    "abierta": BASE,
    "en_gracia": {**BASE, "watermark": 114},
    "agotada": {**BASE, "watermark": 115},
    "gracia_cero_abierta": {**BASE, "watermark": 109, "allowed_lateness": 0},
    "gracia_cero_cerrada": {**BASE, "watermark": 110, "allowed_lateness": 0},
    "gracia_vacia": {**BASE, "allowed_lateness": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "allowed_lateness"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `abierta PASS
en_gracia PASS
agotada SIDE_OUTPUT_LATE_EVENT
gracia_cero_abierta PASS
gracia_cero_cerrada SIDE_OUTPUT_LATE_EVENT
gracia_vacia MISSING:allowed_lateness
sin_clave MISSING:allowed_lateness`,
        },
      },
      {
        id: "S46-T1-A-E3",
        subtopicId: "S46-T1-A",
        kind: "transfer",
        title: "Decide late data: CONTINUE o WAIT",
        preamble:
          "- **Contexto:** el worker recibe el evento más nuevo visto (`max_event_time`) y el lag, y con ellos calcula el watermark.\n- **Meta:** escribir `decide`: seguir, apartar el evento o esperar.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no uses 0 cuando la fuente no ha enviado nada; no cambies los casos.",
        instruction:
          "S46-T1-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si falta el máximo visto, el lag o la gracia, la decisión es `WAIT_FOR_WATERMARK`.\n2. Calcula el watermark con `max_event_time` y `lag`.\n3. Calcula la ventana del evento, como en E2.\n4. Devuelve `CONTINUE` si el evento todavía cuenta; si no, `SIDE_OUTPUT_LATE_EVENT`.",
        hint: "El watermark es el máximo visto menos el lag. Con máximo 119 y lag 5 vale 114.",
        hints: [
          "`fuente_muda` tiene `max_event_time` en `None`: sin eventos no hay reloj con el que comparar.",
          "Con lag 0 la resta no cambia nada, pero el lag sí está definido.",
        ],
        edgeCases: [
          "Un watermark de 114, dentro de la gracia, y uno de 115, fuera.",
          "Una fuente que aún no envió eventos.",
          "Un lag de 0, que es válido.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `SIDE_OUTPUT_LATE_EVENT`, `WAIT_FOR_WATERMARK`.",
        feedback:
          "Sin el lag, el starter cerraba las ventanas cinco unidades antes y apartaba eventos admitidos. Además convertía una fuente muda en permiso para seguir. Esperar no aparta ni publica el evento.",
        retrospective:
          "Esperar significa que aún no puedes calcular el watermark; apartar significa que lo calculaste y el evento llegó tarde. Pregunta: si una fuente deja de enviar durante una hora, ¿avanza el watermark? No, y las ventanas quedan abiertas. Por eso los motores vigilan las fuentes inactivas.",
        starterCode: {
          language: 'python',
          title: "s46-t1-a-e3.py",
          code: `# CASO-HYO-046 · el watermark se calcula, no viene dado
# DEFECT: olvida el lag y sigue adelante con datos que no tiene
def decide(record: dict) -> str:
    watermark = record["max_event_time"] or 0
    gracia = record.get("allowed_lateness", 0)
    inicio = record["event_time"] // record["window_size"] * record["window_size"]
    fin = inicio + record["window_size"]
    return "CONTINUE" if watermark < fin + gracia else "SIDE_OUTPUT_LATE_EVENT"

BASE = {
    "case_id": "CASO-HYO-046-1A",
    "event_time": 105,
    "window_size": 10,
    "max_event_time": 112,
    "lag": 5,
    "allowed_lateness": 5,
}
CASOS = {
    "abierta": BASE,
    "en_gracia": {**BASE, "max_event_time": 119},
    "agotada": {**BASE, "max_event_time": 120},
    "sin_lag": {**BASE, "max_event_time": 114, "lag": 0},
    "fuente_muda": {**BASE, "max_event_time": None},
    "sin_politica": {k: v for k, v in BASE.items() if k != "allowed_lateness"},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t1-a-e3.py",
          code: `def decide(record: dict) -> str:
    campos = ("event_time", "window_size", "max_event_time", "lag", "allowed_lateness")
    if any(record.get(c) is None for c in campos):
        return "WAIT_FOR_WATERMARK"
    watermark = record["max_event_time"] - record["lag"]
    inicio = record["event_time"] // record["window_size"] * record["window_size"]
    fin = inicio + record["window_size"]
    meets_contract = watermark < fin + record["allowed_lateness"]
    return "CONTINUE" if meets_contract else "SIDE_OUTPUT_LATE_EVENT"

BASE = {
    "case_id": "CASO-HYO-046-1A",
    "event_time": 105,
    "window_size": 10,
    "max_event_time": 112,
    "lag": 5,
    "allowed_lateness": 5,
}
CASOS = {
    "abierta": BASE,
    "en_gracia": {**BASE, "max_event_time": 119},
    "agotada": {**BASE, "max_event_time": 120},
    "sin_lag": {**BASE, "max_event_time": 114, "lag": 0},
    "fuente_muda": {**BASE, "max_event_time": None},
    "sin_politica": {k: v for k, v in BASE.items() if k != "allowed_lateness"},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `abierta CONTINUE
en_gracia CONTINUE
agotada SIDE_OUTPUT_LATE_EVENT
sin_lag CONTINUE
fuente_muda WAIT_FOR_WATERMARK
sin_politica WAIT_FOR_WATERMARK`,
        },
      },
      {
        id: "S46-T1-B-E1",
        subtopicId: "S46-T1-B",
        kind: "guided",
        title: "Exactly-once: set, checkpoint y policy",
        preamble:
          "- **Contexto:** en `CASO-HYO-046-1B`, la fuente reenvió `e1`, y el sink debe tener una fila por evento.\n- **Meta:** reparar `estado` para que compruebe las filas, el checkpoint y la política.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cuentes filas para deduplicar; no aceptes un nombre de política desconocido.",
        instruction:
          "S46-T1-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si `late_policy` no está en `POLITICAS`, devuelve `CHOOSE_LATE_POLICY`.\n2. Compara las filas del sink con los eventos distintos que envió la fuente.\n3. El checkpoint debe ser igual al número de entregas, contando los reintentos.\n4. Si falla una comprobación, devuelve `REPLAY_IDEMPOTENTLY`.",
        hint: "`sorted(set(lista))` da los valores distintos en orden; `sorted(lista)` conserva los repetidos.",
        hints: [
          "`[e1, e1, e2]` tiene tres entregas y dos eventos. Con la longitud no distingues una fila duplicada de un evento nuevo.",
          "Compara `sorted(sink_ids)` con `sorted(set(event_ids))`, y `checkpoint` con `len(event_ids)`.",
        ],
        edgeCases: [
          "Un reintento que el sink absorbió bien.",
          "Una fila duplicada, una perdida y una que la fuente no envió.",
          "Un checkpoint que quedó una entrega atrás.",
          "Una política con un nombre que no existe.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REPLAY_IDEMPOTENTLY`, `CHOOSE_LATE_POLICY`.",
        feedback:
          "El starter aprobaba cualquier sink que no tuviera más filas que entregas, y así pasaban un duplicado y una pérdida. Comparar las claves distingue los dos casos. El checkpoint atrasado también pide reprocesar, y con escritura por clave eso no daña nada.",
        retrospective:
          "El efecto único se comprueba con tres evidencias: claves, checkpoint y política. Pregunta: si el checkpoint quedó atrás y las filas están bien, ¿qué pasa al reprocesar? Se reescribe la misma clave y el checkpoint se pone al día. En E2 tratarás la política que falta.",
        starterCode: {
          language: 'python',
          title: "s46-t1-b-e1.py",
          code: `# CASO-HYO-046 · un efecto por evento, aunque la fuente reintente
# DEFECT: cuenta filas en lugar de comparar claves, y no mira el checkpoint
POLITICAS = {"update", "side-output", "drop"}

def estado(record: dict) -> str:
    una_fila_por_evento = len(record["sink_ids"]) <= len(record["event_ids"])
    if una_fila_por_evento and record["late_policy"]:
        return "PASS"
    return "REPLAY_IDEMPOTENTLY"

BASE = {
    "case_id": "CASO-HYO-046-1B",
    "event_ids": ["e1", "e1", "e2"],
    "sink_ids": ["e1", "e2"],
    "checkpoint": 3,
    "late_policy": "update",
}
CASOS = {
    "reintento_absorbido": BASE,
    "fila_duplicada": {**BASE, "sink_ids": ["e1", "e1", "e2"]},
    "fila_perdida": {**BASE, "sink_ids": ["e1"]},
    "fila_ajena": {**BASE, "sink_ids": ["e1", "e9"]},
    "checkpoint_atrasado": {**BASE, "checkpoint": 2},
    "politica_desconocida": {**BASE, "late_policy": "ignorar"},
}

for nombre, record in CASOS.items():
    print("S46-T1-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t1-b-e1.py",
          code: `POLITICAS = {"update", "side-output", "drop"}

def estado(record: dict) -> str:
    if record["late_policy"] not in POLITICAS:
        return "CHOOSE_LATE_POLICY"
    una_fila_por_evento = sorted(record["sink_ids"]) == sorted(set(record["event_ids"]))
    al_dia = record["checkpoint"] == len(record["event_ids"])
    meets_contract = una_fila_por_evento and al_dia
    return "PASS" if meets_contract else "REPLAY_IDEMPOTENTLY"

BASE = {
    "case_id": "CASO-HYO-046-1B",
    "event_ids": ["e1", "e1", "e2"],
    "sink_ids": ["e1", "e2"],
    "checkpoint": 3,
    "late_policy": "update",
}
CASOS = {
    "reintento_absorbido": BASE,
    "fila_duplicada": {**BASE, "sink_ids": ["e1", "e1", "e2"]},
    "fila_perdida": {**BASE, "sink_ids": ["e1"]},
    "fila_ajena": {**BASE, "sink_ids": ["e1", "e9"]},
    "checkpoint_atrasado": {**BASE, "checkpoint": 2},
    "politica_desconocida": {**BASE, "late_policy": "ignorar"},
}

for nombre, record in CASOS.items():
    print("S46-T1-B", nombre, estado(record))
`,
          output: `S46-T1-B reintento_absorbido PASS
S46-T1-B fila_duplicada REPLAY_IDEMPOTENTLY
S46-T1-B fila_perdida REPLAY_IDEMPOTENTLY
S46-T1-B fila_ajena REPLAY_IDEMPOTENTLY
S46-T1-B checkpoint_atrasado REPLAY_IDEMPOTENTLY
S46-T1-B politica_desconocida CHOOSE_LATE_POLICY`,
        },
      },
      {
        id: "S46-T1-B-E2",
        subtopicId: "S46-T1-B",
        kind: "independent",
        title: "Tres rutas de sink (PASS / REPLAY / MISSING)",
        preamble:
          "- **Contexto:** la persona de guardia necesita saber si reprocesa el sink o si antes alguien debe elegir la política para lo tardío.\n- **Meta:** implementar `assess` con sus tres respuestas.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no conviertas el sink en `set`; trata igual la política vacía, desconocida y ausente.",
        instruction:
          "S46-T1-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Revisa primero la política con `record.get`.\n2. Compara las filas sin perder los repetidos.\n3. Compara el checkpoint con el número de entregas.\n4. Devuelve `PASS` solo si las dos comparaciones se cumplen.",
        hint: "Un `set` elimina los duplicados, y aquí los duplicados son justo lo que buscas.",
        hints: [
          "`record.get(\"late_policy\") not in POLITICAS` cubre los tres casos: vacía, desconocida y ausente.",
          "El lote vacío tiene cero entregas, cero filas y checkpoint 0: todo coincide.",
        ],
        edgeCases: [
          "Un lote sin entregas, que está bien.",
          "Una fila duplicada que un `set` escondería.",
          "La política vacía, desconocida o ausente, con la misma respuesta.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REPLAY_IDEMPOTENTLY`, `MISSING:late_policy`.",
        feedback:
          "El starter pasaba las dos listas a `set` antes de comparar, así que el duplicado desaparecía de la revisión y seguía en la tabla. También aceptaba una política vacía, porque solo miraba si la clave existía.",
        retrospective:
          "Reprocesar arregla un sink dañado, pero no elige una política. Pregunta: ¿por qué no reprocesar cuando falta la política? Porque el evento tardío volvería a quedar sin destino. En E3 recibirás un conteo de filas por clave.",
        starterCode: {
          language: 'python',
          title: "s46-t1-b-e2.py",
          code: `# CASO-HYO-046 · sink sano, sink por reprocesar o política sin decidir
# DEFECT: un set borra los duplicados que debía encontrar
POLITICAS = {"update", "side-output", "drop"}

def assess(record: dict) -> str:
    if "late_policy" not in record:
        return "MISSING:late_policy"
    meets_contract = (
        set(record["sink_ids"]) == set(record["event_ids"])
        and record["checkpoint"] == len(record["event_ids"])
    )
    return "PASS" if meets_contract else "REPLAY_IDEMPOTENTLY"

BASE = {
    "case_id": "CASO-HYO-046-1B",
    "event_ids": ["e1", "e1", "e2"],
    "sink_ids": ["e1", "e2"],
    "checkpoint": 3,
    "late_policy": "update",
}
CASOS = {
    "limpio": BASE,
    "lote_vacio": {**BASE, "event_ids": [], "sink_ids": [], "checkpoint": 0},
    "duplicado": {**BASE, "sink_ids": ["e1", "e1", "e2"]},
    "checkpoint_atrasado": {**BASE, "checkpoint": 1},
    "politica_vacia": {**BASE, "late_policy": ""},
    "politica_desconocida": {**BASE, "late_policy": "ignorar"},
    "sin_clave": {k: v for k, v in BASE.items() if k != "late_policy"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t1-b-e2.py",
          code: `POLITICAS = {"update", "side-output", "drop"}

def assess(record: dict) -> str:
    if record.get("late_policy") not in POLITICAS:
        return "MISSING:late_policy"
    meets_contract = (
        sorted(record["sink_ids"]) == sorted(set(record["event_ids"]))
        and record["checkpoint"] == len(record["event_ids"])
    )
    return "PASS" if meets_contract else "REPLAY_IDEMPOTENTLY"

BASE = {
    "case_id": "CASO-HYO-046-1B",
    "event_ids": ["e1", "e1", "e2"],
    "sink_ids": ["e1", "e2"],
    "checkpoint": 3,
    "late_policy": "update",
}
CASOS = {
    "limpio": BASE,
    "lote_vacio": {**BASE, "event_ids": [], "sink_ids": [], "checkpoint": 0},
    "duplicado": {**BASE, "sink_ids": ["e1", "e1", "e2"]},
    "checkpoint_atrasado": {**BASE, "checkpoint": 1},
    "politica_vacia": {**BASE, "late_policy": ""},
    "politica_desconocida": {**BASE, "late_policy": "ignorar"},
    "sin_clave": {k: v for k, v in BASE.items() if k != "late_policy"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `limpio PASS
lote_vacio PASS
duplicado REPLAY_IDEMPOTENTLY
checkpoint_atrasado REPLAY_IDEMPOTENTLY
politica_vacia MISSING:late_policy
politica_desconocida MISSING:late_policy
sin_clave MISSING:late_policy`,
        },
      },
      {
        id: "S46-T1-B-E3",
        subtopicId: "S46-T1-B",
        kind: "transfer",
        title: "Decide sink: CONTINUE o elige policy",
        preamble:
          "- **Contexto:** una consulta al sink devuelve cuántas filas hay por clave, y con eso decides antes de cerrar el turno.\n- **Meta:** escribir `decide`: seguir, reprocesar o elegir la política.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no mires solo las claves; si fallan dos cosas, primero se elige la política.",
        instruction:
          "S46-T1-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Sin política válida, devuelve `CHOOSE_LATE_POLICY`.\n2. Construye el conteo esperado: una fila por cada evento distinto.\n3. Compara ese conteo con `filas_por_id` y revisa el checkpoint.\n4. Devuelve `CONTINUE` si todo coincide; si no, `REPLAY_IDEMPOTENTLY`.",
        hint: "Dos diccionarios son iguales cuando tienen las mismas claves con los mismos valores.",
        hints: [
          "`{event_id: 1 for event_id in event_ids}` deja una sola entrada por evento, aunque la lista repita alguno.",
          "`filas_por_id.keys()` no distingue `{e1: 1}` de `{e1: 2}`.",
        ],
        edgeCases: [
          "Una clave con dos filas.",
          "Una clave que falta.",
          "Un sink duplicado que además no tiene política.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `REPLAY_IDEMPOTENTLY`, `CHOOSE_LATE_POLICY`.",
        feedback:
          "Las claves del starter coincidían aunque `e1` tuviera dos filas. El conteo por clave muestra el duplicado. Cuando faltan las dos cosas, elegir la política va primero, porque el reproceso la necesita.",
        retrospective:
          "Cada decisión lleva a otra persona: quien opera reprocesa y quien es dueño del dato elige la política. Pregunta: el viernes a las 18:00 falta la política y hay filas duplicadas, ¿a quién llamas primero? Al dueño del dato; después reprocesas con la regla que elija.",
        starterCode: {
          language: 'python',
          title: "s46-t1-b-e3.py",
          code: `# CASO-HYO-046 · ¿sigo, reproceso o decido la política?
# DEFECT: mira qué claves hay y no cuántas filas tiene cada una
POLITICAS = {"update", "side-output", "drop"}

def decide(record: dict) -> str:
    meets_contract = record["filas_por_id"].keys() == set(record["event_ids"])
    return "CONTINUE" if meets_contract else "REPLAY_IDEMPOTENTLY"

BASE = {
    "case_id": "CASO-HYO-046-1B",
    "event_ids": ["e1", "e1", "e2"],
    "filas_por_id": {"e1": 1, "e2": 1},
    "checkpoint": 3,
    "late_policy": "side-output",
}
CASOS = {
    "limpio": BASE,
    "duplicado": {**BASE, "filas_por_id": {"e1": 2, "e2": 1}},
    "fila_perdida": {**BASE, "filas_por_id": {"e1": 1}},
    "checkpoint_atrasado": {**BASE, "checkpoint": 2},
    "sin_politica": {**BASE, "late_policy": None},
    "duplicado_y_sin_politica": {**BASE, "filas_por_id": {"e1": 2, "e2": 1}, "late_policy": ""},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t1-b-e3.py",
          code: `POLITICAS = {"update", "side-output", "drop"}

def decide(record: dict) -> str:
    if record.get("late_policy") not in POLITICAS:
        return "CHOOSE_LATE_POLICY"
    esperado = {event_id: 1 for event_id in record["event_ids"]}
    meets_contract = (
        record["filas_por_id"] == esperado
        and record["checkpoint"] == len(record["event_ids"])
    )
    return "CONTINUE" if meets_contract else "REPLAY_IDEMPOTENTLY"

BASE = {
    "case_id": "CASO-HYO-046-1B",
    "event_ids": ["e1", "e1", "e2"],
    "filas_por_id": {"e1": 1, "e2": 1},
    "checkpoint": 3,
    "late_policy": "side-output",
}
CASOS = {
    "limpio": BASE,
    "duplicado": {**BASE, "filas_por_id": {"e1": 2, "e2": 1}},
    "fila_perdida": {**BASE, "filas_por_id": {"e1": 1}},
    "checkpoint_atrasado": {**BASE, "checkpoint": 2},
    "sin_politica": {**BASE, "late_policy": None},
    "duplicado_y_sin_politica": {**BASE, "filas_por_id": {"e1": 2, "e2": 1}, "late_policy": ""},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `limpio CONTINUE
duplicado REPLAY_IDEMPOTENTLY
fila_perdida REPLAY_IDEMPOTENTLY
checkpoint_atrasado REPLAY_IDEMPOTENTLY
sin_politica CHOOSE_LATE_POLICY
duplicado_y_sin_politica CHOOSE_LATE_POLICY`,
        },
      },
      {
        id: "S46-T2-A-E1",
        subtopicId: "S46-T2-A",
        kind: "guided",
        title: "DAG tipado y sin ciclos (Kahn)",
        preamble:
          "- **Contexto:** en `CASO-HYO-046-2A`, el orquestador solo acepta grafos sin ciclos y con el tipo de cada arista.\n- **Meta:** escribir `is_acyclic` con el algoritmo de Kahn y revisar los tipos en `estado`.\n- **Éxito:** las 5 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no basta con buscar autociclos; no cambies los grafos.",
        instruction:
          "S46-T2-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Rechaza las aristas que nombran un nodo no declarado.\n2. Cuenta cuántas flechas entran a cada nodo y pon en la cola los que tienen cero.\n3. Al procesar un nodo, resta una entrada a cada hijo; si llega a cero, entra a la cola.\n4. Hay un ciclo si procesaste menos nodos de los que hay.\n5. Si una arista no tiene tipo, devuelve `DECLARE_ASSET_DEPENDENCY`.",
        hint: "Lleva la cuenta de nodos procesados y compárala con `len(nodes)` al final.",
        hints: [
          "En el rombo, `report` recibe dos flechas. No entra a la cola hasta que se procesan `clean` y `sedes`.",
          "`edges <= typed_io.keys()` es verdadero cuando cada arista tiene su tipo.",
        ],
        edgeCases: [
          "Un rombo: dos caminos que llegan al mismo nodo sin formar un ciclo.",
          "Un ciclo entre dos nodos, con otro nodo que sí se procesa.",
          "Una arista hacia un nodo que nadie declaró.",
          "Una arista sin tipo.",
        ],
        tests: "Imprime 5 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REJECT_DAG`, `DECLARE_ASSET_DEPENDENCY`.",
        feedback:
          "El starter solo encontraba una flecha de un nodo hacia sí mismo, y el ciclo entre `clean` y `report` pasaba. Kahn lo detecta porque ninguno de los dos llega a cero entradas. El rombo sí pasa: llegar dos veces a un nodo no es un ciclo.",
        retrospective:
          "Un grafo sirve si existe un orden para calcularlo. Pregunta: ¿por qué falta procesar algún nodo cuando hay un ciclo? Porque cada nodo del ciclo espera a otro del mismo ciclo. En E2 separarás un grafo inválido de uno a medio declarar.",
        starterCode: {
          language: 'python',
          title: "s46-t2-a-e1.py",
          code: `# CASO-HYO-046 · grafo con tipos declarados y sin ciclos
from collections import defaultdict, deque

def is_acyclic(nodes: set, edges: set) -> bool:
    # DEFECT: solo busca flechas de un nodo hacia sí mismo
    return all(a != b for a, b in edges)

def estado(record: dict) -> str:
    if not record["typed_io"]:
        return "DECLARE_ASSET_DEPENDENCY"
    return "PASS" if is_acyclic(record["nodes"], record["edges"]) else "REJECT_DAG"

LINEA = {("raw", "clean"): "atencion_v1", ("clean", "report"): "atencion_limpia_v1"}
CICLO = {**LINEA, ("report", "clean"): "conteo_v1"}
ROMBO = {
    ("raw", "clean"): "atencion_v1",
    ("raw", "sedes"): "sede_v1",
    ("clean", "report"): "atencion_limpia_v1",
    ("sedes", "report"): "sede_v1",
}
TRES = {"raw", "clean", "report"}
CASOS = {
    "linea": {"nodes": TRES, "edges": set(LINEA), "typed_io": LINEA},
    "rombo": {"nodes": TRES | {"sedes"}, "edges": set(ROMBO), "typed_io": ROMBO},
    "ciclo": {"nodes": TRES, "edges": set(CICLO), "typed_io": CICLO},
    "nodo_no_declarado": {"nodes": {"raw", "clean"}, "edges": set(LINEA), "typed_io": LINEA},
    "arista_sin_tipo": {
        "nodes": TRES,
        "edges": set(LINEA),
        "typed_io": {("raw", "clean"): "atencion_v1"},
    },
}

for nombre, record in CASOS.items():
    print("S46-T2-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t2-a-e1.py",
          code: `from collections import defaultdict, deque

def is_acyclic(nodes: set, edges: set) -> bool:
    if any(a not in nodes or b not in nodes for a, b in edges):
        return False
    siguientes = defaultdict(list)
    entradas = {n: 0 for n in nodes}
    for a, b in edges:
        siguientes[a].append(b)
        entradas[b] += 1
    cola = deque(n for n in nodes if entradas[n] == 0)
    procesados = 0
    while cola:
        actual = cola.popleft()
        procesados += 1
        for hijo in siguientes[actual]:
            entradas[hijo] -= 1
            if entradas[hijo] == 0:
                cola.append(hijo)
    return procesados == len(nodes)

def estado(record: dict) -> str:
    if not record["edges"] <= record["typed_io"].keys():
        return "DECLARE_ASSET_DEPENDENCY"
    meets_contract = is_acyclic(record["nodes"], record["edges"])
    return "PASS" if meets_contract else "REJECT_DAG"

LINEA = {("raw", "clean"): "atencion_v1", ("clean", "report"): "atencion_limpia_v1"}
CICLO = {**LINEA, ("report", "clean"): "conteo_v1"}
ROMBO = {
    ("raw", "clean"): "atencion_v1",
    ("raw", "sedes"): "sede_v1",
    ("clean", "report"): "atencion_limpia_v1",
    ("sedes", "report"): "sede_v1",
}
TRES = {"raw", "clean", "report"}
CASOS = {
    "linea": {"nodes": TRES, "edges": set(LINEA), "typed_io": LINEA},
    "rombo": {"nodes": TRES | {"sedes"}, "edges": set(ROMBO), "typed_io": ROMBO},
    "ciclo": {"nodes": TRES, "edges": set(CICLO), "typed_io": CICLO},
    "nodo_no_declarado": {"nodes": {"raw", "clean"}, "edges": set(LINEA), "typed_io": LINEA},
    "arista_sin_tipo": {
        "nodes": TRES,
        "edges": set(LINEA),
        "typed_io": {("raw", "clean"): "atencion_v1"},
    },
}

for nombre, record in CASOS.items():
    print("S46-T2-A", nombre, estado(record))
`,
          output: `S46-T2-A linea PASS
S46-T2-A rombo PASS
S46-T2-A ciclo REJECT_DAG
S46-T2-A nodo_no_declarado REJECT_DAG
S46-T2-A arista_sin_tipo DECLARE_ASSET_DEPENDENCY`,
        },
      },
      {
        id: "S46-T2-A-E2",
        subtopicId: "S46-T2-A",
        kind: "independent",
        title: "Tres rutas de DAG (PASS / REJECT / MISSING)",
        preamble:
          "- **Contexto:** el orquestador rechaza un grafo roto, pero pide completar uno al que solo le faltan tipos.\n- **Meta:** implementar `assess` con sus tres respuestas.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** trata igual `typed_io` ausente, vacío o incompleto; reutiliza tu `is_acyclic` de E1.",
        instruction:
          "S46-T2-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Corrige `is_acyclic`: todos los nodos deben quedar procesados.\n2. Obtén los tipos con `record.get`, y usa `{}` si faltan.\n3. Si alguna arista no tiene tipo, devuelve `MISSING:typed_io`.\n4. Con los tipos completos, decide entre `PASS` y `REJECT_DAG`.",
        hint: "En el ciclo de dos, `report` no tiene entradas y sí se procesa. Un nodo procesado no prueba nada sobre los otros.",
        hints: [
          "`record.get(\"typed_io\") or {}` convierte la clave ausente en un diccionario vacío.",
          "Con `{}` ninguna arista tiene tipo, así que la misma comparación cubre los tres huecos.",
        ],
        edgeCases: [
          "Un ciclo de dos nodos junto a un nodo suelto.",
          "Un `typed_io` con un tipo de los dos.",
          "Un `typed_io` vacío y uno ausente.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REJECT_DAG`, `MISSING:typed_io`.",
        feedback:
          "`procesados > 0` se cumple en cuanto hay un nodo libre, aunque el resto esté atrapado. Y mirar solo si la clave existe dejaba pasar un diccionario vacío.",
        retrospective:
          "Un hueco se completa y un ciclo se rediseña. Pregunta: si `raw` depende de `clean` y `clean` de `raw`, ¿qué tabla calculas primero? Ninguna puede ir primero, y por eso se rechaza. En E3 leerás las dependencias desde un manifiesto.",
        starterCode: {
          language: 'python',
          title: "s46-t2-a-e2.py",
          code: `# CASO-HYO-046 · grafo válido, grafo rechazado o tipos por declarar
# DEFECT: basta con procesar un nodo, y un dict de tipos vacío pasa
from collections import defaultdict, deque

def is_acyclic(nodes: set, edges: set) -> bool:
    if any(a not in nodes or b not in nodes for a, b in edges):
        return False
    siguientes = defaultdict(list)
    entradas = {n: 0 for n in nodes}
    for a, b in edges:
        siguientes[a].append(b)
        entradas[b] += 1
    cola = deque(n for n in nodes if entradas[n] == 0)
    procesados = 0
    while cola:
        actual = cola.popleft()
        procesados += 1
        for hijo in siguientes[actual]:
            entradas[hijo] -= 1
            if entradas[hijo] == 0:
                cola.append(hijo)
    return procesados > 0

def assess(record: dict) -> str:
    if "typed_io" not in record:
        return "MISSING:typed_io"
    return "PASS" if is_acyclic(record["nodes"], record["edges"]) else "REJECT_DAG"

LINEA = {("raw", "clean"): "atencion_v1", ("clean", "report"): "atencion_limpia_v1"}
BASE = {
    "case_id": "CASO-HYO-046-2A",
    "nodes": {"raw", "clean", "report"},
    "edges": set(LINEA),
    "typed_io": LINEA,
}
CASOS = {
    "linea": BASE,
    "ciclo_de_dos": {
        **BASE,
        "edges": {("raw", "clean"), ("clean", "raw")},
        "typed_io": {("raw", "clean"): "atencion_v1", ("clean", "raw"): "atencion_v1"},
    },
    "nodo_no_declarado": {**BASE, "nodes": {"raw", "clean"}},
    "tipo_a_medias": {**BASE, "typed_io": {("raw", "clean"): "atencion_v1"}},
    "tipos_vacios": {**BASE, "typed_io": {}},
    "sin_clave": {k: v for k, v in BASE.items() if k != "typed_io"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t2-a-e2.py",
          code: `from collections import defaultdict, deque

def is_acyclic(nodes: set, edges: set) -> bool:
    if any(a not in nodes or b not in nodes for a, b in edges):
        return False
    siguientes = defaultdict(list)
    entradas = {n: 0 for n in nodes}
    for a, b in edges:
        siguientes[a].append(b)
        entradas[b] += 1
    cola = deque(n for n in nodes if entradas[n] == 0)
    procesados = 0
    while cola:
        actual = cola.popleft()
        procesados += 1
        for hijo in siguientes[actual]:
            entradas[hijo] -= 1
            if entradas[hijo] == 0:
                cola.append(hijo)
    return procesados == len(nodes)

def assess(record: dict) -> str:
    tipos = record.get("typed_io") or {}
    if not record["edges"] <= tipos.keys():
        return "MISSING:typed_io"
    return "PASS" if is_acyclic(record["nodes"], record["edges"]) else "REJECT_DAG"

LINEA = {("raw", "clean"): "atencion_v1", ("clean", "report"): "atencion_limpia_v1"}
BASE = {
    "case_id": "CASO-HYO-046-2A",
    "nodes": {"raw", "clean", "report"},
    "edges": set(LINEA),
    "typed_io": LINEA,
}
CASOS = {
    "linea": BASE,
    "ciclo_de_dos": {
        **BASE,
        "edges": {("raw", "clean"), ("clean", "raw")},
        "typed_io": {("raw", "clean"): "atencion_v1", ("clean", "raw"): "atencion_v1"},
    },
    "nodo_no_declarado": {**BASE, "nodes": {"raw", "clean"}},
    "tipo_a_medias": {**BASE, "typed_io": {("raw", "clean"): "atencion_v1"}},
    "tipos_vacios": {**BASE, "typed_io": {}},
    "sin_clave": {k: v for k, v in BASE.items() if k != "typed_io"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `linea PASS
ciclo_de_dos REJECT_DAG
nodo_no_declarado REJECT_DAG
tipo_a_medias MISSING:typed_io
tipos_vacios MISSING:typed_io
sin_clave MISSING:typed_io`,
        },
      },
      {
        id: "S46-T2-A-E3",
        subtopicId: "S46-T2-A",
        kind: "transfer",
        title: "Decide DAG: CONTINUE o declara dependencia",
        preamble:
          "- **Contexto:** cada equipo entrega un manifiesto: un diccionario en el que cada asset lista de quién depende y con qué tipo.\n- **Meta:** escribir `decide`: seguir, rechazar o pedir que declaren la dependencia.\n- **Éxito:** las 5 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies el manifiesto; un asset que nadie declaró no es un hueco de tipo.",
        instruction:
          "S46-T2-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Lee las aristas del manifiesto: el código ya las arma.\n2. Reúne todos los tipos y comprueba que ninguno esté vacío.\n3. Corrige `is_acyclic` como en E2.\n4. Devuelve `CONTINUE`, `REJECT_DAG` o `DECLARE_ASSET_DEPENDENCY`.",
        hint: "El manifiesto va del consumidor a su origen: `clean` dice que depende de `raw`. La arista es `(raw, clean)`.",
        hints: [
          "`ciclo_lateral` tiene un asset que depende de sí mismo, lejos de la línea principal. Los otros tres sí se procesan.",
          "`all(tipos)` es falso si algún tipo es un texto vacío.",
        ],
        edgeCases: [
          "Un ciclo que cierra la línea completa.",
          "Un asset aislado que depende de sí mismo.",
          "Un nombre mal escrito: `crudo` en lugar de `raw`.",
          "Una dependencia con el tipo vacío.",
        ],
        tests: "Imprime 5 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `REJECT_DAG`, `DECLARE_ASSET_DEPENDENCY`.",
        feedback:
          "El starter aceptaba `ciclo_lateral`, porque la línea principal sí se procesaba. Contar los nodos descubre al que quedó esperando. El nombre `crudo` se rechaza porque ningún asset lo produce.",
        retrospective:
          "El mismo grafo puede llegar como lista de aristas o como manifiesto, y la regla no cambia. Pregunta: ¿por qué conviene que cada equipo declare solo sus propias entradas? Porque es lo que conoce, y el orquestador arma el resto.",
        starterCode: {
          language: 'python',
          title: "s46-t2-a-e3.py",
          code: `# CASO-HYO-046 · el grafo llega como manifiesto: cada asset dice de quién depende
# DEFECT: basta con procesar un nodo, y nadie lee los tipos
from collections import defaultdict, deque

def is_acyclic(nodes: set, edges: set) -> bool:
    if any(a not in nodes or b not in nodes for a, b in edges):
        return False
    siguientes = defaultdict(list)
    entradas = {n: 0 for n in nodes}
    for a, b in edges:
        siguientes[a].append(b)
        entradas[b] += 1
    cola = deque(n for n in nodes if entradas[n] == 0)
    procesados = 0
    while cola:
        actual = cola.popleft()
        procesados += 1
        for hijo in siguientes[actual]:
            entradas[hijo] -= 1
            if entradas[hijo] == 0:
                cola.append(hijo)
    return procesados > 0

def decide(manifiesto: dict) -> str:
    edges = {
        (origen, asset)
        for asset, ficha in manifiesto.items()
        for origen in ficha["depende_de"]
    }
    return "CONTINUE" if is_acyclic(set(manifiesto), edges) else "REJECT_DAG"

BASE = {
    "raw": {"depende_de": {}},
    "clean": {"depende_de": {"raw": "atencion_v1"}},
    "report": {"depende_de": {"clean": "atencion_limpia_v1"}},
}
CASOS = {
    "linea": BASE,
    "ciclo": {**BASE, "raw": {"depende_de": {"report": "conteo_v1"}}},
    "ciclo_lateral": {**BASE, "alerta": {"depende_de": {"alerta": "aviso_v1"}}},
    "asset_fantasma": {**BASE, "clean": {"depende_de": {"crudo": "atencion_v1"}}},
    "tipo_vacio": {**BASE, "report": {"depende_de": {"clean": ""}}},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t2-a-e3.py",
          code: `from collections import defaultdict, deque

def is_acyclic(nodes: set, edges: set) -> bool:
    if any(a not in nodes or b not in nodes for a, b in edges):
        return False
    siguientes = defaultdict(list)
    entradas = {n: 0 for n in nodes}
    for a, b in edges:
        siguientes[a].append(b)
        entradas[b] += 1
    cola = deque(n for n in nodes if entradas[n] == 0)
    procesados = 0
    while cola:
        actual = cola.popleft()
        procesados += 1
        for hijo in siguientes[actual]:
            entradas[hijo] -= 1
            if entradas[hijo] == 0:
                cola.append(hijo)
    return procesados == len(nodes)

def decide(manifiesto: dict) -> str:
    edges = {
        (origen, asset)
        for asset, ficha in manifiesto.items()
        for origen in ficha["depende_de"]
    }
    tipos = [tipo for ficha in manifiesto.values() for tipo in ficha["depende_de"].values()]
    if not all(tipos):
        return "DECLARE_ASSET_DEPENDENCY"
    return "CONTINUE" if is_acyclic(set(manifiesto), edges) else "REJECT_DAG"

BASE = {
    "raw": {"depende_de": {}},
    "clean": {"depende_de": {"raw": "atencion_v1"}},
    "report": {"depende_de": {"clean": "atencion_limpia_v1"}},
}
CASOS = {
    "linea": BASE,
    "ciclo": {**BASE, "raw": {"depende_de": {"report": "conteo_v1"}}},
    "ciclo_lateral": {**BASE, "alerta": {"depende_de": {"alerta": "aviso_v1"}}},
    "asset_fantasma": {**BASE, "clean": {"depende_de": {"crudo": "atencion_v1"}}},
    "tipo_vacio": {**BASE, "report": {"depende_de": {"clean": ""}}},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `linea CONTINUE
ciclo REJECT_DAG
ciclo_lateral REJECT_DAG
asset_fantasma REJECT_DAG
tipo_vacio DECLARE_ASSET_DEPENDENCY`,
        },
      },
      {
        id: "S46-T2-B-E1",
        subtopicId: "S46-T2-B",
        kind: "guided",
        title: "Backfill sin solape y resume = checkpoint",
        preamble:
          "- **Contexto:** en `CASO-HYO-046-2B`, un backfill de 09:00 a 12:00 convive con el job de 12:00 a 13:00.\n- **Meta:** reparar el cálculo del solape y completar las reglas de `estado`.\n- **Éxito:** las 5 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** calcula con los intervalos; tocarse en el borde no es pisarse.",
        instruction:
          "S46-T2-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Ordena los intervalos por su inicio antes de comparar.\n2. Hay solape si un fin es mayor que el inicio siguiente.\n3. Exige que cada intervalo empiece antes de terminar.\n4. Exige que `resume_from` sea igual al checkpoint.",
        hint: "`sorted(intervals)` ordena por el primer número de cada pareja.",
        hints: [
          "`[9, 12]` y `[12, 13]` comparten el 12 y no se pisan, porque cada uno excluye su fin.",
          "Son tres condiciones: intervalos válidos, sin solape, y `resume_from == checkpoint`.",
        ],
        edgeCases: [
          "Los mismos intervalos en otro orden.",
          "Dos intervalos que comparten solo el borde.",
          "Un intervalo invertido, de 12 a 9.",
          "Reanudar desde la medianoche con un checkpoint de las 09:00.",
        ],
        tests: "Imprime 5 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `STOP_OVERLAPPING_BACKFILL`.",
        feedback:
          "El starter comparaba en el orden en que llegaban los intervalos y usaba `>=`. Por eso detenía un plan correcto y dejaba pasar uno invertido. Ordenar primero permite comparar cada tramo solo con el siguiente.",
        retrospective:
          "Un plan seguro se comprueba con números y no con un campo del ticket. Pregunta: ¿por qué basta comparar cada intervalo con el siguiente después de ordenar? Porque si dos tramos se pisan, alguna pareja vecina también se pisa. En E2 faltará el estado.",
        starterCode: {
          language: 'python',
          title: "s46-t2-b-e1.py",
          code: `# CASO-HYO-046 · ¿el plan de backfill pisa a otra corrida?
# DEFECT: compara sin ordenar, castiga el borde común y no mira el checkpoint
def se_solapan(intervals: list) -> bool:
    return any(
        intervals[i][1] >= intervals[i + 1][0] for i in range(len(intervals) - 1)
    )

def estado(record: dict) -> str:
    meets_contract = not se_solapan(record["intervals"])
    return "PASS" if meets_contract else "STOP_OVERLAPPING_BACKFILL"

BASE = {
    "case_id": "CASO-HYO-046-2B",
    "intervals": [[9, 12], [12, 13]],
    "checkpoint": 9,
    "resume_from": 9,
}
CASOS = {
    "backfill_y_job": BASE,
    "en_desorden": {**BASE, "intervals": [[12, 13], [9, 12]]},
    "solapado": {**BASE, "intervals": [[9, 13], [12, 14]]},
    "invertido": {**BASE, "intervals": [[12, 9]]},
    "desde_medianoche": {**BASE, "resume_from": 0},
}

for nombre, record in CASOS.items():
    print("S46-T2-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t2-b-e1.py",
          code: `def se_solapan(intervals: list) -> bool:
    ordenados = sorted(intervals)
    return any(
        ordenados[i][1] > ordenados[i + 1][0] for i in range(len(ordenados) - 1)
    )

def estado(record: dict) -> str:
    meets_contract = (
        all(inicio < fin for inicio, fin in record["intervals"])
        and not se_solapan(record["intervals"])
        and record["resume_from"] == record["checkpoint"]
    )
    return "PASS" if meets_contract else "STOP_OVERLAPPING_BACKFILL"

BASE = {
    "case_id": "CASO-HYO-046-2B",
    "intervals": [[9, 12], [12, 13]],
    "checkpoint": 9,
    "resume_from": 9,
}
CASOS = {
    "backfill_y_job": BASE,
    "en_desorden": {**BASE, "intervals": [[12, 13], [9, 12]]},
    "solapado": {**BASE, "intervals": [[9, 13], [12, 14]]},
    "invertido": {**BASE, "intervals": [[12, 9]]},
    "desde_medianoche": {**BASE, "resume_from": 0},
}

for nombre, record in CASOS.items():
    print("S46-T2-B", nombre, estado(record))
`,
          output: `S46-T2-B backfill_y_job PASS
S46-T2-B en_desorden PASS
S46-T2-B solapado STOP_OVERLAPPING_BACKFILL
S46-T2-B invertido STOP_OVERLAPPING_BACKFILL
S46-T2-B desde_medianoche STOP_OVERLAPPING_BACKFILL`,
        },
      },
      {
        id: "S46-T2-B-E2",
        subtopicId: "S46-T2-B",
        kind: "independent",
        title: "Tres rutas de backfill (PASS / STOP / MISSING)",
        preamble:
          "- **Contexto:** el planificador recibe planes con el punto de reanudación vacío, y también planes que empiezan a medianoche.\n- **Meta:** implementar `assess` con sus tres respuestas.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** la hora 0 es un valor; compara con `is None`.",
        instruction:
          "S46-T2-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Busca huecos en `checkpoint` y `resume_from` con `is None`.\n2. Exige intervalos con duración: inicio menor que fin.\n3. Comprueba el solape con la función que ya tienes.\n4. Exige que `resume_from` sea igual al checkpoint.",
        hint: "`not 0` es verdadero en Python, así que `if not resume_from` confunde la medianoche con un hueco.",
        hints: [
          "`[9, 9]` no contiene ninguna hora: el inicio debe ser menor que el fin.",
          "`MISSING:` lleva los nombres de los huecos en orden, separados por comas.",
        ],
        edgeCases: [
          "Un plan que empieza a las 0 con checkpoint 0.",
          "Un intervalo sin duración.",
          "Reanudar a las 11 cuando el checkpoint es 9.",
          "`resume_from` en `None` y la clave ausente.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `STOP_OVERLAPPING_BACKFILL`, `MISSING:resume_from`.",
        feedback:
          "El starter pedía el dato que ya tenía, porque trataba el 0 como vacío. También aceptaba reanudar a las 11 y dejaba sin calcular las horas de 9 a 11.",
        retrospective:
          "Un plan que choca se corrige; un estado perdido se busca. Pregunta: ¿qué se pierde al reanudar a las 11 con checkpoint 9? Las horas 9 y 10, y nada avisa de ese hueco. En E3 leerás el estado guardado y el job vivo.",
        starterCode: {
          language: 'python',
          title: "s46-t2-b-e2.py",
          code: `# CASO-HYO-046 · plan seguro, plan que choca o estado perdido
# DEFECT: trata la hora 0 como si faltara, y no compara con el checkpoint
def se_solapan(intervals: list) -> bool:
    ordenados = sorted(intervals)
    return any(
        ordenados[i][1] > ordenados[i + 1][0] for i in range(len(ordenados) - 1)
    )

def assess(record: dict) -> str:
    if not record.get("resume_from"):
        return "MISSING:resume_from"
    meets_contract = not se_solapan(record["intervals"])
    return "PASS" if meets_contract else "STOP_OVERLAPPING_BACKFILL"

BASE = {
    "case_id": "CASO-HYO-046-2B",
    "intervals": [[9, 12], [12, 13]],
    "checkpoint": 9,
    "resume_from": 9,
}
CASOS = {
    "limpio": BASE,
    "desde_cero": {**BASE, "intervals": [[0, 3]], "checkpoint": 0, "resume_from": 0},
    "solapado": {**BASE, "intervals": [[9, 13], [12, 14]]},
    "intervalo_vacio": {**BASE, "intervals": [[9, 9]]},
    "otro_punto": {**BASE, "resume_from": 11},
    "resume_vacio": {**BASE, "resume_from": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "resume_from"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t2-b-e2.py",
          code: `def se_solapan(intervals: list) -> bool:
    ordenados = sorted(intervals)
    return any(
        ordenados[i][1] > ordenados[i + 1][0] for i in range(len(ordenados) - 1)
    )

def assess(record: dict) -> str:
    huecos = sorted(c for c in ("checkpoint", "resume_from") if record.get(c) is None)
    if huecos:
        return "MISSING:" + ",".join(huecos)
    meets_contract = (
        all(inicio < fin for inicio, fin in record["intervals"])
        and not se_solapan(record["intervals"])
        and record["resume_from"] == record["checkpoint"]
    )
    return "PASS" if meets_contract else "STOP_OVERLAPPING_BACKFILL"

BASE = {
    "case_id": "CASO-HYO-046-2B",
    "intervals": [[9, 12], [12, 13]],
    "checkpoint": 9,
    "resume_from": 9,
}
CASOS = {
    "limpio": BASE,
    "desde_cero": {**BASE, "intervals": [[0, 3]], "checkpoint": 0, "resume_from": 0},
    "solapado": {**BASE, "intervals": [[9, 13], [12, 14]]},
    "intervalo_vacio": {**BASE, "intervals": [[9, 9]]},
    "otro_punto": {**BASE, "resume_from": 11},
    "resume_vacio": {**BASE, "resume_from": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "resume_from"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `limpio PASS
desde_cero PASS
solapado STOP_OVERLAPPING_BACKFILL
intervalo_vacio STOP_OVERLAPPING_BACKFILL
otro_punto STOP_OVERLAPPING_BACKFILL
resume_vacio MISSING:resume_from
sin_clave MISSING:resume_from`,
        },
      },
      {
        id: "S46-T2-B-E3",
        subtopicId: "S46-T2-B",
        kind: "transfer",
        title: "Decide backfill: CONTINUE o recupera checkpoint",
        preamble:
          "- **Contexto:** el backfill se compara con un job vivo que nadie escribió en el ticket.\n- **Meta:** escribir `decide`: seguir, detener el plan o recuperar el checkpoint.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** incluye `JOB_VIVO` en la comparación; no inventes un checkpoint.",
        instruction:
          "S46-T2-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Lee el checkpoint desde `record[\"estado\"]`.\n2. Si no está, devuelve `RECOVER_CHECKPOINT`.\n3. Busca solapes en el backfill junto con el job vivo.\n4. Compara `resume_from` con el checkpoint.",
        hint: "`backfill + [JOB_VIVO]` crea una lista nueva con todos los tramos que se escriben ese día.",
        hints: [
          "`dentro_del_job` repite exactamente el tramo de 12 a 13: sin el job vivo parece correcto.",
          "Sin checkpoint no puedes juzgar el plan, así que recuperarlo va primero.",
        ],
        edgeCases: [
          "Un backfill que termina una hora tarde.",
          "Un backfill que repite el tramo del job.",
          "Dos partes del mismo backfill que se pisan.",
          "Un estado perdido junto a un plan que choca.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `STOP_OVERLAPPING_BACKFILL`, `RECOVER_CHECKPOINT`.",
        feedback:
          "El starter revisaba el backfill contra sí mismo y daba por bueno un plan que escribía a la vez que el job. Cuando se pierde el estado y además hay solape, recuperar el estado va primero, y nada se escribe mientras tanto.",
        retrospective:
          "El plan se compara con todo lo que está corriendo. Pregunta: si necesitas rehacer también la hora de las 12, ¿qué haces? Esperas a que termine el job y lanzas otro backfill para `[12, 13)`.",
        starterCode: {
          language: 'python',
          title: "s46-t2-b-e3.py",
          code: `# CASO-HYO-046 · el backfill convive con el job de las 12:00
# DEFECT: no compara con la corrida viva ni lee el estado guardado
def se_solapan(intervals: list) -> bool:
    ordenados = sorted(intervals)
    return any(
        ordenados[i][1] > ordenados[i + 1][0] for i in range(len(ordenados) - 1)
    )

def decide(record: dict) -> str:
    meets_contract = not se_solapan(record["backfill"])
    return "CONTINUE" if meets_contract else "STOP_OVERLAPPING_BACKFILL"

JOB_VIVO = [12, 13]
BASE = {
    "backfill": [[9, 11], [11, 12]],
    "estado": {"corrida": "run-046", "checkpoint": 9},
    "resume_from": 9,
}
CASOS = {
    "limpio": BASE,
    "pisa_al_job": {**BASE, "backfill": [[9, 13]]},
    "dentro_del_job": {**BASE, "backfill": [[9, 12], [12, 13]]},
    "se_pisa_solo": {**BASE, "backfill": [[9, 11], [10, 12]]},
    "otro_punto": {**BASE, "resume_from": 0},
    "estado_perdido": {**BASE, "estado": {}},
    "perdido_y_pisa": {**BASE, "estado": {}, "backfill": [[9, 13]]},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t2-b-e3.py",
          code: `def se_solapan(intervals: list) -> bool:
    ordenados = sorted(intervals)
    return any(
        ordenados[i][1] > ordenados[i + 1][0] for i in range(len(ordenados) - 1)
    )

def decide(record: dict) -> str:
    checkpoint = record["estado"].get("checkpoint")
    if checkpoint is None:
        return "RECOVER_CHECKPOINT"
    meets_contract = (
        not se_solapan(record["backfill"] + [JOB_VIVO])
        and record["resume_from"] == checkpoint
    )
    return "CONTINUE" if meets_contract else "STOP_OVERLAPPING_BACKFILL"

JOB_VIVO = [12, 13]
BASE = {
    "backfill": [[9, 11], [11, 12]],
    "estado": {"corrida": "run-046", "checkpoint": 9},
    "resume_from": 9,
}
CASOS = {
    "limpio": BASE,
    "pisa_al_job": {**BASE, "backfill": [[9, 13]]},
    "dentro_del_job": {**BASE, "backfill": [[9, 12], [12, 13]]},
    "se_pisa_solo": {**BASE, "backfill": [[9, 11], [10, 12]]},
    "otro_punto": {**BASE, "resume_from": 0},
    "estado_perdido": {**BASE, "estado": {}},
    "perdido_y_pisa": {**BASE, "estado": {}, "backfill": [[9, 13]]},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `limpio CONTINUE
pisa_al_job STOP_OVERLAPPING_BACKFILL
dentro_del_job STOP_OVERLAPPING_BACKFILL
se_pisa_solo STOP_OVERLAPPING_BACKFILL
otro_punto STOP_OVERLAPPING_BACKFILL
estado_perdido RECOVER_CHECKPOINT
perdido_y_pisa RECOVER_CHECKPOINT`,
        },
      },
      {
        id: "S46-T3-A-E1",
        subtopicId: "S46-T3-A",
        kind: "guided",
        title: "Contrato schema + freshness + owner",
        preamble:
          "- **Contexto:** en `CASO-HYO-046-3A`, la tabla `atenciones_diarias` se publica si cumple su contrato y tiene dueño.\n- **Meta:** reparar `estado` para que compare tipos, mida el atraso y exija un dueño.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no publiques con una advertencia; el atraso igual al máximo sí cumple.",
        instruction:
          "S46-T3-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si `owner` está vacío, devuelve `PAGE_DATA_OWNER`.\n2. Compara los dos schemas completos: nombres y tipos.\n3. Acepta un atraso menor o igual que el máximo.\n4. Si algo no se cumple, devuelve `QUARANTINE_DATASET`.",
        hint: "Dos diccionarios son iguales cuando coinciden sus claves y sus valores, y aquí los valores son los tipos.",
        hints: [
          "`event_time` pasó de `int` a `str`: el nombre de la columna es el mismo.",
          "El contrato es estricto: `sede` no estaba acordada, así que también aparta la partición.",
        ],
        edgeCases: [
          "Un atraso de 15 minutos con un máximo de 15.",
          "Una columna con el nombre correcto y otro tipo.",
          "Una columna que nadie acordó.",
          "Un dueño vacío.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `QUARANTINE_DATASET`, `PAGE_DATA_OWNER`.",
        feedback:
          "El starter comparaba nombres de columnas, y `event_time` llegaba como texto sin que nadie lo notara. También rechazaba un atraso de 15 minutos exactos, que el contrato permite.",
        retrospective:
          "Un contrato se cumple completo o la tabla no se publica. Pregunta: ¿por qué avisar al dueño va antes que apartar la tabla? Porque alguien debe recibir la cuarentena, y mientras tanto tampoco se publica. En E2 el dueño puede faltar de dos maneras.",
        starterCode: {
          language: 'python',
          title: "s46-t3-a-e1.py",
          code: `# CASO-HYO-046 · ¿se publica la partición?
# DEFECT: mira los nombres de las columnas y no sus tipos, y nadie revisa el dueño
def estado(record: dict) -> str:
    meets_contract = (
        record["schema"].keys() <= record["observed_schema"].keys()
        and record["freshness_min"] < record["slo_min"]
    )
    return "PASS" if meets_contract else "QUARANTINE_DATASET"

ESPERADO = {"case_id": "str", "event_time": "int"}
BASE = {
    "case_id": "CASO-HYO-046-3A",
    "schema": ESPERADO,
    "observed_schema": ESPERADO,
    "freshness_min": 8,
    "slo_min": 15,
    "owner": "data-ops",
}
CASOS = {
    "limpio": BASE,
    "en_el_limite": {**BASE, "freshness_min": 15},
    "tipo_roto": {**BASE, "observed_schema": {"case_id": "str", "event_time": "str"}},
    "columna_nueva": {**BASE, "observed_schema": {**ESPERADO, "sede": "str"}},
    "atrasado": {**BASE, "freshness_min": 80},
    "sin_owner": {**BASE, "owner": ""},
}

for nombre, record in CASOS.items():
    print("S46-T3-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t3-a-e1.py",
          code: `def estado(record: dict) -> str:
    if not record["owner"]:
        return "PAGE_DATA_OWNER"
    meets_contract = (
        record["observed_schema"] == record["schema"]
        and record["freshness_min"] <= record["slo_min"]
    )
    return "PASS" if meets_contract else "QUARANTINE_DATASET"

ESPERADO = {"case_id": "str", "event_time": "int"}
BASE = {
    "case_id": "CASO-HYO-046-3A",
    "schema": ESPERADO,
    "observed_schema": ESPERADO,
    "freshness_min": 8,
    "slo_min": 15,
    "owner": "data-ops",
}
CASOS = {
    "limpio": BASE,
    "en_el_limite": {**BASE, "freshness_min": 15},
    "tipo_roto": {**BASE, "observed_schema": {"case_id": "str", "event_time": "str"}},
    "columna_nueva": {**BASE, "observed_schema": {**ESPERADO, "sede": "str"}},
    "atrasado": {**BASE, "freshness_min": 80},
    "sin_owner": {**BASE, "owner": ""},
}

for nombre, record in CASOS.items():
    print("S46-T3-A", nombre, estado(record))
`,
          output: `S46-T3-A limpio PASS
S46-T3-A en_el_limite PASS
S46-T3-A tipo_roto QUARANTINE_DATASET
S46-T3-A columna_nueva QUARANTINE_DATASET
S46-T3-A atrasado QUARANTINE_DATASET
S46-T3-A sin_owner PAGE_DATA_OWNER`,
        },
      },
      {
        id: "S46-T3-A-E2",
        subtopicId: "S46-T3-A",
        kind: "independent",
        title: "Tres rutas de contrato (PASS / QUARANTINE / MISSING)",
        preamble:
          "- **Contexto:** los contratos llegan de varios equipos, algunos sin dueño y otros sin la medición del atraso.\n- **Meta:** implementar `assess` con sus tres respuestas.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** trata igual un valor vacío y una clave ausente; un atraso de 0 es válido.",
        instruction:
          "S46-T3-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Recorre los campos de `BASE` y reúne los que faltan o están vacíos.\n2. Si hay huecos, devuelve `MISSING:` con sus nombres.\n3. Con el contrato completo, compara schema y atraso.\n4. Devuelve `PASS` o `QUARANTINE_DATASET`.",
        hint: "`record.get(campo) in (None, \"\")` cubre la clave ausente, `None` y el texto vacío.",
        hints: [
          "`not record.get(campo)` también atraparía el 0 de `recien_llegado`.",
          "`or 0` convierte un atraso sin medir en un atraso perfecto.",
        ],
        edgeCases: [
          "Un atraso de 0 minutos.",
          "Un dueño vacío y un dueño ausente, con la misma respuesta.",
          "Un atraso que nadie midió.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `QUARANTINE_DATASET`, `MISSING:owner`, `MISSING:freshness_min`.",
        feedback:
          "`owner=\"\"` pasaba la revisión del starter porque la clave existía. Un atraso en `None` se convertía en 0 y la tabla se publicaba sin haberla medido.",
        retrospective:
          "Que la clave exista no significa que tenga un valor. Pregunta: ¿por qué no poner `data-ops` cuando falta el dueño? Porque el aviso llegaría a un equipo que no conoce la tabla. En E3 medirás el schema y el atraso desde una fila.",
        starterCode: {
          language: 'python',
          title: "s46-t3-a-e2.py",
          code: `# CASO-HYO-046 · dataset sano, dataset roto o contrato incompleto
# DEFECT: detecta la clave ausente, pero no el valor vacío
def assess(record: dict) -> str:
    huecos = sorted(BASE.keys() - record.keys())
    if huecos:
        return "MISSING:" + ",".join(huecos)
    meets_contract = (
        record["observed_schema"] == record["schema"]
        and (record["freshness_min"] or 0) <= record["slo_min"]
    )
    return "PASS" if meets_contract else "QUARANTINE_DATASET"

ESPERADO = {"case_id": "str", "event_time": "int"}
BASE = {
    "case_id": "CASO-HYO-046-3A",
    "schema": ESPERADO,
    "observed_schema": ESPERADO,
    "freshness_min": 8,
    "slo_min": 15,
    "owner": "data-ops",
}
CASOS = {
    "limpio": BASE,
    "recien_llegado": {**BASE, "freshness_min": 0},
    "tipo_roto": {**BASE, "observed_schema": {"case_id": "int", "event_time": "int"}},
    "atrasado": {**BASE, "freshness_min": 16},
    "owner_vacio": {**BASE, "owner": ""},
    "sin_clave": {k: v for k, v in BASE.items() if k != "owner"},
    "sin_medicion": {**BASE, "freshness_min": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t3-a-e2.py",
          code: `def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if record.get(c) in (None, ""))
    if huecos:
        return "MISSING:" + ",".join(huecos)
    meets_contract = (
        record["observed_schema"] == record["schema"]
        and record["freshness_min"] <= record["slo_min"]
    )
    return "PASS" if meets_contract else "QUARANTINE_DATASET"

ESPERADO = {"case_id": "str", "event_time": "int"}
BASE = {
    "case_id": "CASO-HYO-046-3A",
    "schema": ESPERADO,
    "observed_schema": ESPERADO,
    "freshness_min": 8,
    "slo_min": 15,
    "owner": "data-ops",
}
CASOS = {
    "limpio": BASE,
    "recien_llegado": {**BASE, "freshness_min": 0},
    "tipo_roto": {**BASE, "observed_schema": {"case_id": "int", "event_time": "int"}},
    "atrasado": {**BASE, "freshness_min": 16},
    "owner_vacio": {**BASE, "owner": ""},
    "sin_clave": {k: v for k, v in BASE.items() if k != "owner"},
    "sin_medicion": {**BASE, "freshness_min": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `limpio PASS
recien_llegado PASS
tipo_roto QUARANTINE_DATASET
atrasado QUARANTINE_DATASET
owner_vacio MISSING:owner
sin_clave MISSING:owner
sin_medicion MISSING:freshness_min`,
        },
      },
      {
        id: "S46-T3-A-E3",
        subtopicId: "S46-T3-A",
        kind: "transfer",
        title: "Decide contrato: CONTINUE o page al owner",
        preamble:
          "- **Contexto:** llega una fila real, la hora en que se produjo y la hora en que la revisas, en minutos desde la medianoche.\n- **Meta:** escribir `decide`: seguir, apartar o avisar al dueño.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** calcula el schema y el atraso; no los supongas.",
        instruction:
          "S46-T3-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si no hay dueño, devuelve `PAGE_DATA_OWNER`.\n2. Obtén el tipo de cada valor con `type(valor).__name__`.\n3. Calcula el atraso restando las dos horas.\n4. Compara con `CONTRATO` y con `slo_min`.",
        hint: "Recorre `record[\"fila\"].items()` y construye un diccionario de campo a nombre del tipo.",
        hints: [
          "`type(1080).__name__` es `\"int\"` y `type(\"1080\").__name__` es `\"str\"`.",
          "El atraso de `atrasado` es 1160 − 1080 = 80 minutos.",
        ],
        edgeCases: [
          "Una hora que llegó como texto.",
          "Una columna perdida.",
          "Una fila con 80 minutos de atraso.",
          "Una fila atrasada y además sin dueño.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `QUARANTINE_DATASET`, `PAGE_DATA_OWNER`.",
        feedback:
          "El starter veía las dos columnas y seguía. Medir el tipo descubre la hora en texto, y restar descubre el atraso. Cuando además falta el dueño, primero se avisa, y la partición sigue sin publicarse.",
        retrospective:
          "El contrato declara lo esperado y la fila muestra lo que llegó. Pregunta: la fila atrasada recibe un dueño, ¿qué decide la función en la segunda vuelta? `QUARANTINE_DATASET`, porque el atraso sigue ahí.",
        starterCode: {
          language: 'python',
          title: "s46-t3-a-e3.py",
          code: `# CASO-HYO-046 · llega una fila real: el schema y el atraso se miden
# DEFECT: compara los nombres de las columnas y nada más
def decide(record: dict) -> str:
    meets_contract = record["fila"].keys() == CONTRATO.keys()
    return "CONTINUE" if meets_contract else "QUARANTINE_DATASET"

CONTRATO = {"case_id": "str", "event_time": "int"}
BASE = {
    "fila": {"case_id": "CASO-HYO-046-3A", "event_time": 1080},
    "producido_min": 1080,
    "revisado_min": 1088,
    "slo_min": 15,
    "owner": "data-ops",
}
CASOS = {
    "limpio": BASE,
    "hora_como_texto": {**BASE, "fila": {**BASE["fila"], "event_time": "1080"}},
    "columna_perdida": {**BASE, "fila": {"case_id": "CASO-HYO-046-3A"}},
    "atrasado": {**BASE, "revisado_min": 1160},
    "sin_owner": {**BASE, "owner": None},
    "roto_y_sin_owner": {**BASE, "revisado_min": 1160, "owner": ""},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t3-a-e3.py",
          code: `def decide(record: dict) -> str:
    if not record.get("owner"):
        return "PAGE_DATA_OWNER"
    observado = {campo: type(valor).__name__ for campo, valor in record["fila"].items()}
    atraso = record["revisado_min"] - record["producido_min"]
    meets_contract = observado == CONTRATO and atraso <= record["slo_min"]
    return "CONTINUE" if meets_contract else "QUARANTINE_DATASET"

CONTRATO = {"case_id": "str", "event_time": "int"}
BASE = {
    "fila": {"case_id": "CASO-HYO-046-3A", "event_time": 1080},
    "producido_min": 1080,
    "revisado_min": 1088,
    "slo_min": 15,
    "owner": "data-ops",
}
CASOS = {
    "limpio": BASE,
    "hora_como_texto": {**BASE, "fila": {**BASE["fila"], "event_time": "1080"}},
    "columna_perdida": {**BASE, "fila": {"case_id": "CASO-HYO-046-3A"}},
    "atrasado": {**BASE, "revisado_min": 1160},
    "sin_owner": {**BASE, "owner": None},
    "roto_y_sin_owner": {**BASE, "revisado_min": 1160, "owner": ""},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `limpio CONTINUE
hora_como_texto QUARANTINE_DATASET
columna_perdida QUARANTINE_DATASET
atrasado QUARANTINE_DATASET
sin_owner PAGE_DATA_OWNER
roto_y_sin_owner PAGE_DATA_OWNER`,
        },
      },
      {
        id: "S46-T3-B-E1",
        subtopicId: "S46-T3-B",
        kind: "guided",
        title: "Lineage: run, IO, null_rate y owner",
        preamble:
          "- **Contexto:** en `CASO-HYO-046-3B`, una corrida debe poder rastrearse, y sus datos deben tener pocos valores vacíos.\n- **Meta:** reparar `estado` para que revise primero el rastro y después la calidad.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no abras un incidente de calidad por un rastro incompleto; 0.02 exacto cumple.",
        instruction:
          "S46-T3-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Comprueba que los cinco campos del rastro tengan valor.\n2. Si falta alguno, devuelve `TRACE_LINEAGE`.\n3. Compara `null_rate` con `MAX_NULL`, incluido el límite.\n4. Devuelve `PASS` u `OPEN_QUALITY_INCIDENT`.",
        hint: "Los cinco campos son la corrida, las entradas, las salidas, la versión del código y el dueño.",
        hints: [
          "`set()` y `\"\"` cuentan como falso, así que `all(...)` detecta los vacíos.",
          "Un `null_rate` de 0.01 no dice nada sobre las entradas: son dos revisiones.",
        ],
        edgeCases: [
          "Un `null_rate` igual al umbral.",
          "Un rastro sin corrida, sin entradas, sin salidas, sin versión o sin dueño.",
          "Un rastro completo con mala calidad.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `OPEN_QUALITY_INCIDENT`, `TRACE_LINEAGE`.",
        feedback:
          "El starter daba por buena una corrida sin entradas porque tenía pocos nulos. Y cuando faltaba el dueño abría un incidente de calidad, que nadie podía atender.",
        retrospective:
          "Rastro y calidad se revisan por separado porque se arreglan distinto. Pregunta: una corrida con 30 % de nulos y rastro completo, ¿tiene un problema de linaje? No, y gracias a ese linaje encontrarás la causa. En E2 verás huecos en varias formas.",
        starterCode: {
          language: 'python',
          title: "s46-t3-b-e1.py",
          code: `# CASO-HYO-046 · ¿se puede rastrear la corrida, y es buena?
# DEFECT: mezcla la calidad con la procedencia
def estado(record: dict) -> str:
    meets_contract = record["null_rate"] < MAX_NULL and bool(record["owner"])
    return "PASS" if meets_contract else "OPEN_QUALITY_INCIDENT"

MAX_NULL = 0.02
BASE = {
    "case_id": "CASO-HYO-046-3B",
    "run_id": "run-hyo-46",
    "inputs": {"raw-v2"},
    "outputs": {"clean-v3"},
    "code_version": "b07c",
    "null_rate": 0.01,
    "owner": "analytics",
}
CASOS = {
    "completo": BASE,
    "en_el_limite": {**BASE, "null_rate": 0.02},
    "muchos_nulos": {**BASE, "null_rate": 0.3},
    "sin_corrida": {**BASE, "run_id": ""},
    "sin_inputs": {**BASE, "inputs": set()},
    "sin_outputs": {**BASE, "outputs": set()},
    "sin_version": {**BASE, "code_version": ""},
    "sin_owner": {**BASE, "owner": ""},
}

for nombre, record in CASOS.items():
    print("S46-T3-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t3-b-e1.py",
          code: `def estado(record: dict) -> str:
    rastro = ("run_id", "inputs", "outputs", "code_version", "owner")
    trazable = all(record[c] for c in rastro)
    if not trazable:
        return "TRACE_LINEAGE"
    meets_contract = record["null_rate"] <= MAX_NULL
    return "PASS" if meets_contract else "OPEN_QUALITY_INCIDENT"

MAX_NULL = 0.02
BASE = {
    "case_id": "CASO-HYO-046-3B",
    "run_id": "run-hyo-46",
    "inputs": {"raw-v2"},
    "outputs": {"clean-v3"},
    "code_version": "b07c",
    "null_rate": 0.01,
    "owner": "analytics",
}
CASOS = {
    "completo": BASE,
    "en_el_limite": {**BASE, "null_rate": 0.02},
    "muchos_nulos": {**BASE, "null_rate": 0.3},
    "sin_corrida": {**BASE, "run_id": ""},
    "sin_inputs": {**BASE, "inputs": set()},
    "sin_outputs": {**BASE, "outputs": set()},
    "sin_version": {**BASE, "code_version": ""},
    "sin_owner": {**BASE, "owner": ""},
}

for nombre, record in CASOS.items():
    print("S46-T3-B", nombre, estado(record))
`,
          output: `S46-T3-B completo PASS
S46-T3-B en_el_limite PASS
S46-T3-B muchos_nulos OPEN_QUALITY_INCIDENT
S46-T3-B sin_corrida TRACE_LINEAGE
S46-T3-B sin_inputs TRACE_LINEAGE
S46-T3-B sin_outputs TRACE_LINEAGE
S46-T3-B sin_version TRACE_LINEAGE
S46-T3-B sin_owner TRACE_LINEAGE`,
        },
      },
      {
        id: "S46-T3-B-E2",
        subtopicId: "S46-T3-B",
        kind: "independent",
        title: "Tres rutas de lineage (PASS / INCIDENT / MISSING)",
        preamble:
          "- **Contexto:** los registros de corridas llegan con campos vacíos, ausentes o sin medir.\n- **Meta:** implementar `assess` con sus tres respuestas.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** un `null_rate` de 0.0 es la mejor medida posible y no un hueco.",
        instruction:
          "S46-T3-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Reúne los campos sin valor: `None`, texto vacío o conjunto vacío.\n2. Si hay huecos, nómbralos en orden después de `MISSING:`.\n3. Con todo completo, compara `null_rate` con el umbral.\n4. Devuelve `PASS` u `OPEN_QUALITY_INCIDENT`.",
        hint: "`record.get(campo) in (None, \"\", set())` cubre los tres vacíos y deja pasar el 0.0.",
        hints: [
          "`not 0.0` es verdadero en Python, y por eso el starter trataba la corrida perfecta como un hueco.",
          "`sin_rastro` tiene dos huecos, y la respuesta nombra los dos.",
        ],
        edgeCases: [
          "Una corrida sin ningún valor vacío: 0.0.",
          "Un dueño vacío y uno ausente.",
          "Dos huecos a la vez.",
          "Una calidad que nadie midió.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `OPEN_QUALITY_INCIDENT`, `MISSING:owner`, `MISSING:inputs,run_id`, `MISSING:null_rate`.",
        feedback:
          "El starter abría un incidente para la corrida perfecta y otro para la que no tenía rastro. Nombrar los huecos dice qué completar.",
        retrospective:
          "Un hueco pide un dato y un incidente pide una reparación. Pregunta: ¿qué harías con un `null_rate` en `None`? Medirlo; mientras tanto no sabes si la tabla es buena. En E3 buscarás la corrida a partir de la tabla.",
        starterCode: {
          language: 'python',
          title: "s46-t3-b-e2.py",
          code: `# CASO-HYO-046 · corrida sana, corrida con mala calidad o rastro incompleto
# DEFECT: un null_rate de 0.0 cuenta como hueco, y los huecos abren incidente
def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if not record.get(c))
    if huecos == ["owner"]:
        return "MISSING:owner"
    return "OPEN_QUALITY_INCIDENT" if huecos or record["null_rate"] > MAX_NULL else "PASS"

MAX_NULL = 0.02
BASE = {
    "case_id": "CASO-HYO-046-3B",
    "run_id": "run-hyo-46",
    "inputs": {"raw-v2"},
    "outputs": {"clean-v3"},
    "code_version": "b07c",
    "null_rate": 0.01,
    "owner": "analytics",
}
CASOS = {
    "completo": BASE,
    "sin_nulos": {**BASE, "null_rate": 0.0},
    "muchos_nulos": {**BASE, "null_rate": 0.3},
    "owner_vacio": {**BASE, "owner": ""},
    "sin_clave": {k: v for k, v in BASE.items() if k != "owner"},
    "sin_rastro": {**BASE, "run_id": "", "inputs": set()},
    "sin_medir": {**BASE, "null_rate": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t3-b-e2.py",
          code: `def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if record.get(c) in (None, "", set()))
    if huecos:
        return "MISSING:" + ",".join(huecos)
    return "PASS" if record["null_rate"] <= MAX_NULL else "OPEN_QUALITY_INCIDENT"

MAX_NULL = 0.02
BASE = {
    "case_id": "CASO-HYO-046-3B",
    "run_id": "run-hyo-46",
    "inputs": {"raw-v2"},
    "outputs": {"clean-v3"},
    "code_version": "b07c",
    "null_rate": 0.01,
    "owner": "analytics",
}
CASOS = {
    "completo": BASE,
    "sin_nulos": {**BASE, "null_rate": 0.0},
    "muchos_nulos": {**BASE, "null_rate": 0.3},
    "owner_vacio": {**BASE, "owner": ""},
    "sin_clave": {k: v for k, v in BASE.items() if k != "owner"},
    "sin_rastro": {**BASE, "run_id": "", "inputs": set()},
    "sin_medir": {**BASE, "null_rate": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `completo PASS
sin_nulos PASS
muchos_nulos OPEN_QUALITY_INCIDENT
owner_vacio MISSING:owner
sin_clave MISSING:owner
sin_rastro MISSING:inputs,run_id
sin_medir MISSING:null_rate`,
        },
      },
      {
        id: "S46-T3-B-E3",
        subtopicId: "S46-T3-B",
        kind: "transfer",
        title: "Decide lineage: CONTINUE o traza",
        preamble:
          "- **Contexto:** alguien reporta un problema en una tabla, y tú tienes el registro de corridas.\n- **Meta:** escribir `decide`: seguir, abrir un incidente o reconstruir el linaje.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** busca la corrida por sus salidas; no uses el nombre de la tabla para adivinarla.",
        instruction:
          "S46-T3-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Encuentra la corrida que tiene la tabla en sus `outputs`.\n2. Comprueba que esa corrida tenga entradas, versión y dueño.\n3. Si no hay corrida o le falta algo, devuelve `TRACE_LINEAGE`.\n4. Con el rastro completo, decide por `null_rate`.",
        hint: "Una lista por comprensión con `if dataset in corrida[\"outputs\"]` devuelve cero o una corrida.",
        hints: [
          "`clean-v9` no aparece en ninguna salida: nadie registró quién lo produjo.",
          "`bool(origen) and ...` evita leer `origen[0]` cuando la lista está vacía.",
        ],
        edgeCases: [
          "Una tabla cuya corrida no registró entradas.",
          "Una tabla cuya corrida no tiene dueño.",
          "Una tabla que ninguna corrida produjo, con pocos y con muchos nulos.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `OPEN_QUALITY_INCIDENT`, `TRACE_LINEAGE`.",
        feedback:
          "El starter solo miraba los nulos, así que daba por buena una tabla que nadie sabe de dónde salió. Con muchos nulos y sin rastro, reconstruir el linaje va primero, porque sin él no sabes dónde buscar la causa.",
        retrospective:
          "El linaje se usa hacia atrás: de la tabla a la corrida y de ahí a sus entradas. Pregunta: ¿qué tres datos copias al ticket? La corrida, sus entradas y su dueño, para que otra persona repita la búsqueda.",
        starterCode: {
          language: 'python',
          title: "s46-t3-b-e3.py",
          code: `# CASO-HYO-046 · del dataset roto a la corrida que lo produjo
# DEFECT: solo mira la calidad y nunca busca la corrida
def decide(dataset: str, null_rate: float) -> str:
    return "CONTINUE" if null_rate <= MAX_NULL else "OPEN_QUALITY_INCIDENT"

MAX_NULL = 0.02
CORRIDAS = [
    {"run_id": "run-45", "inputs": {"api"}, "outputs": {"raw-v2"}, "code_version": "a41f", "owner": "ingesta"},
    {"run_id": "run-46", "inputs": {"raw-v2"}, "outputs": {"clean-v3"}, "code_version": "b07c", "owner": "analytics"},
    {"run_id": "run-47", "inputs": set(), "outputs": {"sedes-v1"}, "code_version": "b07c", "owner": "analytics"},
    {"run_id": "run-48", "inputs": {"clean-v3"}, "outputs": {"report-v5"}, "code_version": "c93d", "owner": ""},
]
CASOS = {
    "sano": ("clean-v3", 0.01),
    "muchos_nulos": ("clean-v3", 0.3),
    "sin_inputs": ("sedes-v1", 0.01),
    "sin_owner": ("report-v5", 0.01),
    "huerfano": ("clean-v9", 0.01),
    "huerfano_y_nulos": ("clean-v9", 0.3),
}

for nombre, record in CASOS.items():
    print(nombre, decide(*record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t3-b-e3.py",
          code: `def decide(dataset: str, null_rate: float) -> str:
    origen = [corrida for corrida in CORRIDAS if dataset in corrida["outputs"]]
    trazable = bool(origen) and all(
        origen[0][campo] for campo in ("run_id", "inputs", "code_version", "owner")
    )
    if not trazable:
        return "TRACE_LINEAGE"
    meets_contract = null_rate <= MAX_NULL
    return "CONTINUE" if meets_contract else "OPEN_QUALITY_INCIDENT"

MAX_NULL = 0.02
CORRIDAS = [
    {"run_id": "run-45", "inputs": {"api"}, "outputs": {"raw-v2"}, "code_version": "a41f", "owner": "ingesta"},
    {"run_id": "run-46", "inputs": {"raw-v2"}, "outputs": {"clean-v3"}, "code_version": "b07c", "owner": "analytics"},
    {"run_id": "run-47", "inputs": set(), "outputs": {"sedes-v1"}, "code_version": "b07c", "owner": "analytics"},
    {"run_id": "run-48", "inputs": {"clean-v3"}, "outputs": {"report-v5"}, "code_version": "c93d", "owner": ""},
]
CASOS = {
    "sano": ("clean-v3", 0.01),
    "muchos_nulos": ("clean-v3", 0.3),
    "sin_inputs": ("sedes-v1", 0.01),
    "sin_owner": ("report-v5", 0.01),
    "huerfano": ("clean-v9", 0.01),
    "huerfano_y_nulos": ("clean-v9", 0.3),
}

for nombre, record in CASOS.items():
    print(nombre, decide(*record))
`,
          output: `sano CONTINUE
muchos_nulos OPEN_QUALITY_INCIDENT
sin_inputs TRACE_LINEAGE
sin_owner TRACE_LINEAGE
huerfano TRACE_LINEAGE
huerfano_y_nulos TRACE_LINEAGE`,
        },
      },
      {
        id: "S46-T4-A-E1",
        subtopicId: "S46-T4-A",
        kind: "guided",
        title: "Merge incremental: keys y cero delta",
        preamble:
          "- **Contexto:** en `CASO-HYO-046-4A`, cada lote se une a la partición y se repite para comprobar que nada cambia.\n- **Meta:** reparar `merge_incremental` y completar las reglas de `estado`.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** cuenta cambios y no filas leídas; no edites los lotes.",
        instruction:
          "S46-T4-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Suma un cambio solo cuando la fila es nueva o distinta de la guardada.\n2. Comprueba que la partición tenga las mismas claves que la fuente; en este ejercicio, `rows` trae todas las filas que la fuente tiene para ese día.\n3. Exige que la segunda corrida cambie cero filas.\n4. Compara `small_files` con su máximo.",
        hint: "`target.get(row[key]) != row` es verdadero si la clave falta o si algún valor cambió.",
        hints: [
          "`valor_corregido` cambia una fila en la primera corrida: si solo insertas claves nuevas, pierdes esa corrección.",
          "En `dos_versiones`, el lote trae `a` con 1 y con 9: cada repetición escribe las dos.",
        ],
        edgeCases: [
          "Una corrección de un valor que ya existía.",
          "Una clave en la partición que la fuente no tiene.",
          "Un lote con dos versiones de la misma clave.",
          "Un número de archivos igual al máximo y otro por encima.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REBUILD_PARTITION`.",
        feedback:
          "El starter devolvía cuántas filas leyó, así que la segunda corrida nunca daba cero. Al contar cambios, las corridas limpias llegan a cero y queda a la vista el lote con dos versiones.",
        retrospective:
          "Cada línea muestra los cambios de la primera corrida, los de la segunda y la decisión. Pregunta: ¿qué arreglas en `dos_versiones`, el merge o el lote? El lote: alguien debe decidir qué versión vale. En E2 recibirás las medidas ya tomadas.",
        starterCode: {
          language: 'python',
          title: "s46-t4-a-e1.py",
          code: `# CASO-HYO-046 · el segundo run debe cambiar cero filas
# DEFECT: devuelve las filas leídas, no las que cambiaron
def merge_incremental(target: dict, rows: list, key: str) -> int:
    for row in rows:
        target[row[key]] = dict(row)
    return len(rows)

def estado(record: dict) -> str:
    sink = dict(record["target"])
    primera = merge_incremental(sink, record["rows"], "id")
    segunda = merge_incremental(sink, record["rows"], "id")
    meets_contract = segunda == 0
    return f"{primera} {segunda} " + ("PASS" if meets_contract else "REBUILD_PARTITION")

A, B = {"id": "a", "v": 1}, {"id": "b", "v": 2}
A9 = {"id": "a", "v": 9}
BASE = {"target": {}, "rows": [A, B], "small_files": 2, "max_small_files": 5}
CASOS = {
    "particion_nueva": BASE,
    "valor_corregido": {**BASE, "target": {"a": A, "b": B}, "rows": [A9, B]},
    "en_el_techo": {**BASE, "small_files": 5},
    "clave_sobrante": {**BASE, "target": {"z": {"id": "z", "v": 7}}},
    "dos_versiones": {**BASE, "rows": [A, A9]},
    "muchos_archivos": {**BASE, "small_files": 6},
}

for nombre, record in CASOS.items():
    print("S46-T4-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t4-a-e1.py",
          code: `def merge_incremental(target: dict, rows: list, key: str) -> int:
    cambios = 0
    for row in rows:
        if target.get(row[key]) != row:
            target[row[key]] = dict(row)
            cambios += 1
    return cambios

def estado(record: dict) -> str:
    sink = dict(record["target"])
    primera = merge_incremental(sink, record["rows"], "id")
    segunda = merge_incremental(sink, record["rows"], "id")
    meets_contract = (
        sink.keys() == {row["id"] for row in record["rows"]}
        and segunda == 0
        and record["small_files"] <= record["max_small_files"]
    )
    return f"{primera} {segunda} " + ("PASS" if meets_contract else "REBUILD_PARTITION")

A, B = {"id": "a", "v": 1}, {"id": "b", "v": 2}
A9 = {"id": "a", "v": 9}
BASE = {"target": {}, "rows": [A, B], "small_files": 2, "max_small_files": 5}
CASOS = {
    "particion_nueva": BASE,
    "valor_corregido": {**BASE, "target": {"a": A, "b": B}, "rows": [A9, B]},
    "en_el_techo": {**BASE, "small_files": 5},
    "clave_sobrante": {**BASE, "target": {"z": {"id": "z", "v": 7}}},
    "dos_versiones": {**BASE, "rows": [A, A9]},
    "muchos_archivos": {**BASE, "small_files": 6},
}

for nombre, record in CASOS.items():
    print("S46-T4-A", nombre, estado(record))
`,
          output: `S46-T4-A particion_nueva 2 0 PASS
S46-T4-A valor_corregido 1 0 PASS
S46-T4-A en_el_techo 2 0 PASS
S46-T4-A clave_sobrante 2 0 REBUILD_PARTITION
S46-T4-A dos_versiones 2 2 REBUILD_PARTITION
S46-T4-A muchos_archivos 2 0 REBUILD_PARTITION`,
        },
      },
      {
        id: "S46-T4-A-E2",
        subtopicId: "S46-T4-A",
        kind: "independent",
        title: "Tres rutas de merge (PASS / REBUILD / MISSING)",
        preamble:
          "- **Contexto:** la revisión nocturna recibe las medidas de cada partición, y a veces nadie acordó el máximo de archivos.\n- **Meta:** implementar `assess` con sus tres respuestas.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no inventes un máximo; una clave que sobra también es un error.",
        instruction:
          "S46-T4-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Reúne los campos sin valor y nómbralos después de `MISSING:`.\n2. Exige que las claves de la fuente y de la partición sean las mismas.\n3. Exige cero cambios en la segunda corrida.\n4. Compara los archivos con el máximo acordado.",
        hint: "`<=` entre conjuntos pregunta si uno está dentro del otro. Para exigir que sean iguales usa `==`.",
        hints: [
          "Con `target_keys` igual a `{a, b, c, z}`, la fuente está contenida, pero `z` ya no existe en ella.",
          "`second_run_changes` vale 0 en una partición sana: no lo trates como hueco.",
        ],
        edgeCases: [
          "Una clave que falta y otra que sobra.",
          "Cambios en la segunda corrida.",
          "Un máximo en `None` y uno ausente.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REBUILD_PARTITION`, `MISSING:max_small_files`.",
        feedback:
          "El starter inventaba un máximo de 100 y aprobaba particiones que nadie había diseñado. También dejaba pasar una fila que la fuente ya borró.",
        retrospective:
          "Rehacer una partición corrige los datos, pero no decide el diseño. Pregunta: ¿por qué no rehacer cuando falta el máximo? Porque volverías a crear la misma partición sin saber si está bien. En E3 inspeccionarás los archivos.",
        starterCode: {
          language: 'python',
          title: "s46-t4-a-e2.py",
          code: `# CASO-HYO-046 · partición sana, partición por rehacer o techo sin acordar
# DEFECT: inventa un techo de 100 y no ve las claves que sobran
def assess(record: dict) -> str:
    techo = record.get("max_small_files") or 100
    meets_contract = (
        record["source_keys"] <= record["target_keys"]
        and record["second_run_changes"] == 0
        and record["small_files"] <= techo
    )
    return "PASS" if meets_contract else "REBUILD_PARTITION"

BASE = {
    "case_id": "CASO-HYO-046-4A",
    "partition": "2026-07-22",
    "source_keys": {"a", "b", "c"},
    "target_keys": {"a", "b", "c"},
    "second_run_changes": 0,
    "small_files": 2,
    "max_small_files": 5,
}
CASOS = {
    "limpia": BASE,
    "en_el_techo": {**BASE, "small_files": 5},
    "falta_una_clave": {**BASE, "target_keys": {"a", "b"}},
    "sobra_una_clave": {**BASE, "target_keys": {"a", "b", "c", "z"}},
    "delta_en_el_rerun": {**BASE, "second_run_changes": 3},
    "muchos_archivos": {**BASE, "small_files": 30},
    "techo_vacio": {**BASE, "max_small_files": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "max_small_files"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t4-a-e2.py",
          code: `def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if record.get(c) in (None, ""))
    if huecos:
        return "MISSING:" + ",".join(huecos)
    meets_contract = (
        record["source_keys"] == record["target_keys"]
        and record["second_run_changes"] == 0
        and record["small_files"] <= record["max_small_files"]
    )
    return "PASS" if meets_contract else "REBUILD_PARTITION"

BASE = {
    "case_id": "CASO-HYO-046-4A",
    "partition": "2026-07-22",
    "source_keys": {"a", "b", "c"},
    "target_keys": {"a", "b", "c"},
    "second_run_changes": 0,
    "small_files": 2,
    "max_small_files": 5,
}
CASOS = {
    "limpia": BASE,
    "en_el_techo": {**BASE, "small_files": 5},
    "falta_una_clave": {**BASE, "target_keys": {"a", "b"}},
    "sobra_una_clave": {**BASE, "target_keys": {"a", "b", "c", "z"}},
    "delta_en_el_rerun": {**BASE, "second_run_changes": 3},
    "muchos_archivos": {**BASE, "small_files": 30},
    "techo_vacio": {**BASE, "max_small_files": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "max_small_files"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `limpia PASS
en_el_techo PASS
falta_una_clave REBUILD_PARTITION
sobra_una_clave REBUILD_PARTITION
delta_en_el_rerun REBUILD_PARTITION
muchos_archivos REBUILD_PARTITION
techo_vacio MISSING:max_small_files
sin_clave MISSING:max_small_files`,
        },
      },
      {
        id: "S46-T4-A-E3",
        subtopicId: "S46-T4-A",
        kind: "transfer",
        title: "Decide merge: CONTINUE o revisa la clave",
        preamble:
          "- **Contexto:** recibes la lista de archivos de una partición, con las claves que contiene cada uno.\n- **Meta:** escribir `decide`: seguir, rehacer o revisar el diseño.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no pases las claves a un `set` antes de buscar repetidas; el máximo está en `MAX_FILES`.",
        instruction:
          "S46-T4-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Busca el máximo de la partición en `MAX_FILES`.\n2. Si no hay máximo acordado, devuelve `REVIEW_INCREMENTAL_KEY`.\n3. Reúne las claves de todos los archivos y compáralas con la fuente, sin perder repetidas.\n4. Revisa la segunda corrida y cuenta los archivos.",
        hint: "Una lista conserva las repetidas; `sorted(lista) == sorted(conjunto)` falla si alguna sobra.",
        hints: [
          "En `clave_en_dos_archivos`, `b` está en dos archivos: la tabla tendría dos filas para `b`.",
          "`MAX_FILES.get(particion)` devuelve `None` si el valor es `None` o si la partición no está.",
        ],
        edgeCases: [
          "Una clave escrita en dos archivos.",
          "Dos archivos vacíos que superan el máximo.",
          "Una partición sin máximo acordado y otra sin registrar.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `REBUILD_PARTITION`, `REVIEW_INCREMENTAL_KEY`.",
        feedback:
          "El `set` del starter juntaba las dos copias de `b` y la partición parecía sana. Contar los archivos descubre los que quedaron vacíos después de un proceso cortado.",
        retrospective:
          "La evidencia sale de los archivos y no de un campo que dice que todo está bien. Pregunta: ¿qué demuestra `second_run_changes == 0` que las claves no demuestran? Que los valores tampoco cambian al repetir.",
        starterCode: {
          language: 'python',
          title: "s46-t4-a-e3.py",
          code: `# CASO-HYO-046 · la partición se inspecciona archivo por archivo
# DEFECT: un set esconde la clave repetida, y nadie cuenta los archivos
def decide(record: dict) -> str:
    claves = {clave for filas in record["archivos"].values() for clave in filas}
    meets_contract = claves == record["source_keys"]
    return "CONTINUE" if meets_contract else "REBUILD_PARTITION"

MAX_FILES = {"2026-07-22": 3, "2026-07-23": None}
BASE = {
    "partition": "2026-07-22",
    "source_keys": {"a", "b"},
    "archivos": {"parte-0": ["a"], "parte-1": ["b"]},
    "second_run_changes": 0,
}
CASOS = {
    "limpia": BASE,
    "clave_en_dos_archivos": {**BASE, "archivos": {"parte-0": ["a", "b"], "parte-1": ["b"]}},
    "falta_una_clave": {**BASE, "archivos": {"parte-0": ["a"]}},
    "delta_en_el_rerun": {**BASE, "second_run_changes": 2},
    "muchos_archivos": {
        **BASE,
        "archivos": {"parte-0": ["a"], "parte-1": ["b"], "parte-2": [], "parte-3": []},
    },
    "techo_sin_acordar": {**BASE, "partition": "2026-07-23"},
    "particion_sin_registrar": {**BASE, "partition": "2026-07-24"},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t4-a-e3.py",
          code: `def decide(record: dict) -> str:
    techo = MAX_FILES.get(record["partition"])
    if techo is None:
        return "REVIEW_INCREMENTAL_KEY"
    claves = [clave for filas in record["archivos"].values() for clave in filas]
    meets_contract = (
        sorted(claves) == sorted(record["source_keys"])
        and record["second_run_changes"] == 0
        and len(record["archivos"]) <= techo
    )
    return "CONTINUE" if meets_contract else "REBUILD_PARTITION"

MAX_FILES = {"2026-07-22": 3, "2026-07-23": None}
BASE = {
    "partition": "2026-07-22",
    "source_keys": {"a", "b"},
    "archivos": {"parte-0": ["a"], "parte-1": ["b"]},
    "second_run_changes": 0,
}
CASOS = {
    "limpia": BASE,
    "clave_en_dos_archivos": {**BASE, "archivos": {"parte-0": ["a", "b"], "parte-1": ["b"]}},
    "falta_una_clave": {**BASE, "archivos": {"parte-0": ["a"]}},
    "delta_en_el_rerun": {**BASE, "second_run_changes": 2},
    "muchos_archivos": {
        **BASE,
        "archivos": {"parte-0": ["a"], "parte-1": ["b"], "parte-2": [], "parte-3": []},
    },
    "techo_sin_acordar": {**BASE, "partition": "2026-07-23"},
    "particion_sin_registrar": {**BASE, "partition": "2026-07-24"},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `limpia CONTINUE
clave_en_dos_archivos REBUILD_PARTITION
falta_una_clave REBUILD_PARTITION
delta_en_el_rerun REBUILD_PARTITION
muchos_archivos REBUILD_PARTITION
techo_sin_acordar REVIEW_INCREMENTAL_KEY
particion_sin_registrar REVIEW_INCREMENTAL_KEY`,
        },
      },
      {
        id: "S46-T4-B-E1",
        subtopicId: "S46-T4-B",
        kind: "guided",
        title: "SLI, RTO, post mórtem y owner",
        preamble:
          "- **Contexto:** en `CASO-HYO-046-4B`, el tablero de atenciones promete 99 % de ventanas a tiempo y recuperarse en 30 minutos.\n- **Meta:** reparar `estado` para que revise la frescura, la recuperación, las acciones y el dueño.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** los valores iguales al límite cumplen; no uses el RTO como si fuera una medida.",
        instruction:
          "S46-T4-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si no hay dueño, devuelve `ACTIVATE_RECOVERY_RUNBOOK`.\n2. Calcula el SLI: ventanas frescas entre ventanas totales.\n3. Compara la recuperación medida con el RTO.\n4. Exige al menos una acción de post mórtem.",
        hint: "El SLI debe ser mayor o igual que su objetivo; la recuperación, menor o igual que su límite.",
        hints: [
          "198 de 200 es 0.99: justo el objetivo, y cumple.",
          "Un solo límite incumplido basta para `DECLARE_DATA_INCIDENT`.",
        ],
        edgeCases: [
          "Los tres límites alcanzados con exactitud.",
          "Cada límite incumplido por separado.",
          "Un servicio sano sin dueño.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `DECLARE_DATA_INCIDENT`, `ACTIVATE_RECOVERY_RUNBOOK`.",
        feedback:
          "El starter solo miraba la frescura, y con `>` rechazaba el objetivo cumplido con exactitud. Así una recuperación de 90 minutos pasaba sin que nadie la revisara.",
        retrospective:
          "El SLO y el RTO se acuerdan; el SLI y la recuperación se miden. Pregunta: ¿qué te dice un simulacro sin acciones? Que nadie anotó qué mejorar, así que el próximo fallo costará lo mismo. En E2 faltará evidencia.",
        starterCode: {
          language: 'python',
          title: "s46-t4-b-e1.py",
          code: `# CASO-HYO-046 · ¿el servicio cumple lo que prometió?
# DEFECT: mide la frescura y olvida la recuperación, las acciones y el dueño
def estado(record: dict) -> str:
    sli = record["ventanas_frescas"] / record["ventanas_totales"]
    meets_contract = sli > record["freshness_slo"]
    return "PASS" if meets_contract else "DECLARE_DATA_INCIDENT"

BASE = {
    "case_id": "CASO-HYO-046-4B",
    "ventanas_frescas": 199,
    "ventanas_totales": 200,
    "freshness_slo": 0.99,
    "recovery_minutes": 25,
    "rto_minutes": 30,
    "postmortem_actions": 3,
    "owner": "data-oncall",
}
CASOS = {
    "sano": BASE,
    "justo_en_los_limites": {
        **BASE,
        "ventanas_frescas": 198,
        "recovery_minutes": 30,
        "postmortem_actions": 1,
    },
    "poca_frescura": {**BASE, "ventanas_frescas": 160},
    "recuperacion_lenta": {**BASE, "recovery_minutes": 90},
    "sin_acciones": {**BASE, "postmortem_actions": 0},
    "sin_owner": {**BASE, "owner": ""},
}

for nombre, record in CASOS.items():
    print("S46-T4-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t4-b-e1.py",
          code: `def estado(record: dict) -> str:
    if not record["owner"]:
        return "ACTIVATE_RECOVERY_RUNBOOK"
    sli = record["ventanas_frescas"] / record["ventanas_totales"]
    meets_contract = (
        sli >= record["freshness_slo"]
        and record["recovery_minutes"] <= record["rto_minutes"]
        and record["postmortem_actions"] >= 1
    )
    return "PASS" if meets_contract else "DECLARE_DATA_INCIDENT"

BASE = {
    "case_id": "CASO-HYO-046-4B",
    "ventanas_frescas": 199,
    "ventanas_totales": 200,
    "freshness_slo": 0.99,
    "recovery_minutes": 25,
    "rto_minutes": 30,
    "postmortem_actions": 3,
    "owner": "data-oncall",
}
CASOS = {
    "sano": BASE,
    "justo_en_los_limites": {
        **BASE,
        "ventanas_frescas": 198,
        "recovery_minutes": 30,
        "postmortem_actions": 1,
    },
    "poca_frescura": {**BASE, "ventanas_frescas": 160},
    "recuperacion_lenta": {**BASE, "recovery_minutes": 90},
    "sin_acciones": {**BASE, "postmortem_actions": 0},
    "sin_owner": {**BASE, "owner": ""},
}

for nombre, record in CASOS.items():
    print("S46-T4-B", nombre, estado(record))
`,
          output: `S46-T4-B sano PASS
S46-T4-B justo_en_los_limites PASS
S46-T4-B poca_frescura DECLARE_DATA_INCIDENT
S46-T4-B recuperacion_lenta DECLARE_DATA_INCIDENT
S46-T4-B sin_acciones DECLARE_DATA_INCIDENT
S46-T4-B sin_owner ACTIVATE_RECOVERY_RUNBOOK`,
        },
      },
      {
        id: "S46-T4-B-E2",
        subtopicId: "S46-T4-B",
        kind: "independent",
        title: "Tres rutas de ops (PASS / INCIDENT / MISSING)",
        preamble:
          "- **Contexto:** la persona de guardia recibe el resumen del servicio, a veces sin dueño o sin simulacro.\n- **Meta:** implementar `assess` con sus tres respuestas.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** cero acciones es una medida mala y no un dato ausente.",
        instruction:
          "S46-T4-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Reúne los campos sin valor y nómbralos.\n2. Compara el SLI con el SLO y la recuperación con el RTO.\n3. Exige al menos una acción.\n4. Devuelve `PASS` o `DECLARE_DATA_INCIDENT`.",
        hint: "Usa `in (None, \"\")` para buscar huecos: con `not`, el 0 de `sin_acciones` parecería ausente.",
        hints: [
          "Con 31 minutos y un RTO de 30, la recuperación no cabe en el límite.",
          "`sin_simulacro` tiene la recuperación en `None`: nadie la midió, así que falta el dato.",
        ],
        edgeCases: [
          "Una recuperación un minuto por encima del RTO.",
          "Cero acciones registradas.",
          "Un dueño vacío y uno ausente.",
          "Una recuperación que nadie midió.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `DECLARE_DATA_INCIDENT`, `MISSING:owner`, `MISSING:recovery_minutes`.",
        feedback:
          "El starter pedía el número de acciones cuando ya lo tenía: era 0, y eso es un incumplimiento. Tampoco comparaba la recuperación con el RTO.",
        retrospective:
          "Un incidente se declara con números. Pregunta: el SLI baja y además no hay acciones, ¿abres un incidente o dos? Uno, con las dos medidas dentro. En E3 calcularás el SLI y la recuperación.",
        starterCode: {
          language: 'python',
          title: "s46-t4-b-e2.py",
          code: `# CASO-HYO-046 · servicio sano, incidente o evidencia incompleta
# DEFECT: cero acciones cuenta como hueco, y la recuperación no se compara
def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if not record.get(c))
    if huecos:
        return "MISSING:" + ",".join(huecos)
    meets_contract = record["freshness_sli"] >= record["freshness_slo"]
    return "PASS" if meets_contract else "DECLARE_DATA_INCIDENT"

BASE = {
    "case_id": "CASO-HYO-046-4B",
    "freshness_sli": 0.995,
    "freshness_slo": 0.99,
    "recovery_minutes": 25,
    "rto_minutes": 30,
    "postmortem_actions": 3,
    "owner": "data-oncall",
}
CASOS = {
    "sano": BASE,
    "poca_frescura": {**BASE, "freshness_sli": 0.8},
    "recuperacion_lenta": {**BASE, "recovery_minutes": 31},
    "sin_acciones": {**BASE, "postmortem_actions": 0},
    "owner_vacio": {**BASE, "owner": ""},
    "sin_clave": {k: v for k, v in BASE.items() if k != "owner"},
    "sin_simulacro": {**BASE, "recovery_minutes": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t4-b-e2.py",
          code: `def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if record.get(c) in (None, ""))
    if huecos:
        return "MISSING:" + ",".join(huecos)
    meets_contract = (
        record["freshness_sli"] >= record["freshness_slo"]
        and record["recovery_minutes"] <= record["rto_minutes"]
        and record["postmortem_actions"] >= 1
    )
    return "PASS" if meets_contract else "DECLARE_DATA_INCIDENT"

BASE = {
    "case_id": "CASO-HYO-046-4B",
    "freshness_sli": 0.995,
    "freshness_slo": 0.99,
    "recovery_minutes": 25,
    "rto_minutes": 30,
    "postmortem_actions": 3,
    "owner": "data-oncall",
}
CASOS = {
    "sano": BASE,
    "poca_frescura": {**BASE, "freshness_sli": 0.8},
    "recuperacion_lenta": {**BASE, "recovery_minutes": 31},
    "sin_acciones": {**BASE, "postmortem_actions": 0},
    "owner_vacio": {**BASE, "owner": ""},
    "sin_clave": {k: v for k, v in BASE.items() if k != "owner"},
    "sin_simulacro": {**BASE, "recovery_minutes": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `sano PASS
poca_frescura DECLARE_DATA_INCIDENT
recuperacion_lenta DECLARE_DATA_INCIDENT
sin_acciones DECLARE_DATA_INCIDENT
owner_vacio MISSING:owner
sin_clave MISSING:owner
sin_simulacro MISSING:recovery_minutes`,
        },
      },
      {
        id: "S46-T4-B-E3",
        subtopicId: "S46-T4-B",
        kind: "transfer",
        title: "Decide ops: CONTINUE o activa runbook",
        preamble:
          "- **Contexto:** tienes el registro del día: los atrasos por ventana, la hora de la caída y la de la recuperación.\n- **Meta:** escribir `decide`: seguir, declarar un incidente o activar la guía de recuperación.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no promedies los atrasos; una ventana está a tiempo hasta los 15 minutos.",
        instruction:
          "S46-T4-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Sin dueño, devuelve `ACTIVATE_RECOVERY_RUNBOOK`.\n2. Calcula la proporción de atrasos de 15 minutos o menos.\n3. Calcula la recuperación restando las dos horas.\n4. Compara con `slo` y `RTO_MIN`, y exige una acción.",
        hint: "La proporción es la cantidad de ventanas a tiempo entre el total.",
        hints: [
          "En `dos_ventanas_tarde`, el promedio es 12.25 y parece sano, pero solo 2 de 4 ventanas llegaron a tiempo.",
          "La recuperación de `recuperacion_lenta` es 690 − 600 = 90 minutos.",
        ],
        edgeCases: [
          "Una ventana muy atrasada que el objetivo de este registro sí tolera.",
          "Dos ventanas apenas tardías que un promedio esconde.",
          "Una lista de acciones vacía.",
          "Una recuperación lenta y además sin dueño.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `DECLARE_DATA_INCIDENT`, `ACTIVATE_RECOVERY_RUNBOOK`.",
        feedback:
          "El promedio fallaba en los dos sentidos: declaraba un incidente por una sola ventana muy tardía y callaba cuando la mitad llegaba tarde. Sin dueño, la guía empieza por nombrarlo, y después se vuelven a mirar las medidas.",
        retrospective:
          "Del registro salen las dos medidas que comparas con los acuerdos. Pregunta: ¿dónde anotas el tiempo de recuperación del simulacro? En el runbook, junto a la fecha, para compararlo con el siguiente.",
        starterCode: {
          language: 'python',
          title: "s46-t4-b-e3.py",
          code: `# CASO-HYO-046 · del registro de atrasos a la decisión de guardia
# DEFECT: promedia los atrasos, y el promedio esconde las ventanas tardías
def decide(record: dict) -> str:
    promedio = sum(record["atrasos_min"]) / len(record["atrasos_min"])
    return "CONTINUE" if promedio <= 15 else "DECLARE_DATA_INCIDENT"

RTO_MIN = 30
BASE = {
    "atrasos_min": [5, 8, 12, 9],
    "slo": 0.75,
    "caida_min": 600,
    "recuperado_min": 625,
    "acciones": ["alerta de atraso"],
    "owner": "data-oncall",
}
CASOS = {
    "sano": BASE,
    "una_ventana_tarde": {**BASE, "atrasos_min": [5, 8, 12, 80]},
    "dos_ventanas_tarde": {**BASE, "atrasos_min": [5, 8, 16, 20]},
    "recuperacion_lenta": {**BASE, "recuperado_min": 690},
    "sin_acciones": {**BASE, "acciones": []},
    "sin_owner": {**BASE, "owner": None},
    "lento_y_sin_owner": {**BASE, "recuperado_min": 690, "owner": ""},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s46-t4-b-e3.py",
          code: `def decide(record: dict) -> str:
    if not record.get("owner"):
        return "ACTIVATE_RECOVERY_RUNBOOK"
    frescas = [atraso for atraso in record["atrasos_min"] if atraso <= 15]
    sli = len(frescas) / len(record["atrasos_min"])
    recuperacion = record["recuperado_min"] - record["caida_min"]
    meets_contract = sli >= record["slo"] and recuperacion <= RTO_MIN and len(record["acciones"]) >= 1
    return "CONTINUE" if meets_contract else "DECLARE_DATA_INCIDENT"

RTO_MIN = 30
BASE = {
    "atrasos_min": [5, 8, 12, 9],
    "slo": 0.75,
    "caida_min": 600,
    "recuperado_min": 625,
    "acciones": ["alerta de atraso"],
    "owner": "data-oncall",
}
CASOS = {
    "sano": BASE,
    "una_ventana_tarde": {**BASE, "atrasos_min": [5, 8, 12, 80]},
    "dos_ventanas_tarde": {**BASE, "atrasos_min": [5, 8, 16, 20]},
    "recuperacion_lenta": {**BASE, "recuperado_min": 690},
    "sin_acciones": {**BASE, "acciones": []},
    "sin_owner": {**BASE, "owner": None},
    "lento_y_sin_owner": {**BASE, "recuperado_min": 690, "owner": ""},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `sano CONTINUE
una_ventana_tarde CONTINUE
dos_ventanas_tarde DECLARE_DATA_INCIDENT
recuperacion_lenta DECLARE_DATA_INCIDENT
sin_acciones DECLARE_DATA_INCIDENT
sin_owner ACTIVATE_RECOVERY_RUNBOOK
lento_y_sin_owner ACTIVATE_RECOVERY_RUNBOOK`,
        },
      },
    ],
  },
  youDo: {
    title: "Pipeline incremental Huancayo (CASO-HYO-046)",
    context: "Construye un pipeline pequeño con siete llegadas de la clínica ficticia de Huancayo: un reintento, un evento tardío admitido, uno fuera de plazo y un valor corregido. Tú escribes seis funciones, y el armado que las une ya está listo. Cada evento termina en un solo destino: el sink o la lista `aparte`, que hace de side-output. El programa termina con la lista de revisiones que aún fallan y una decisión.",
    objectives: [
      "Etiquetar cada evento como ON_TIME, ALLOWED_LATE o LATE según el fin de su ventana.",
      "Unir filas por `event_id` y demostrar que repetir el lote cambia cero filas.",
      "Reanudar tras una caída y obtener el mismo resultado que en una corrida sin interrupciones.",
      "Validar un grafo sin ciclos y un backfill que no pisa otra corrida.",
      "Registrar el linaje de la corrida y decidir con el contrato, la calidad y la recuperación.",
      "Dejar una nota de diseño: qué clave de partición eliges, qué consultas se saltan particiones gracias a ella y cuánto se rehace si un día sale mal.",
    ],
    requirements: [
      "Usa solo los datos sintéticos de `CASO-HYO-046` y la biblioteca estándar.",
      "Completa `classify_event`, `merge_incremental`, `is_acyclic`, `backfill_ok`, `lineage_record` y `ops_status` sin cambiar `procesar` ni `revisar`.",
      "La lista de revisiones pendientes queda vacía. Mientras quede alguna, la decisión es `NO PROMOVER`.",
      "Caso normal: con al menos una acción escrita en `EVIDENCIA`, la decisión final es `PASS`.",
      "Caso que incumple: un schema distinto o un atraso mayor que el acordado devuelve `QUARANTINE_DATASET`; demasiados nulos, `OPEN_QUALITY_INCIDENT`; una recuperación lenta o sin acciones, `DECLARE_DATA_INCIDENT`.",
      "Caso sin dueño: devuelve `PAGE_DATA_OWNER` antes que cualquier otra decisión.",
      "Escribe en comentarios quién responde por el pipeline, cuándo volverías atrás, qué política aplicas a `aparte` y qué riesgo queda sin cubrir.",
    ],
    starterCode: `import json

CASE_ID = "CASO-HYO-046"
TAMANO, LAG, GRACIA = 10, 5, 5
LLEGADAS = [  # en orden de llegada
    {"event_id": "e1", "event_time": 101, "minutos": 40},
    {"event_id": "e2", "event_time": 108, "minutos": 25},
    {"event_id": "e1", "event_time": 101, "minutos": 40},  # reintento
    {"event_id": "e3", "event_time": 115, "minutos": 30},
    {"event_id": "e4", "event_time": 104, "minutos": 15},
    {"event_id": "e5", "event_time": 96, "minutos": 20},
    {"event_id": "e2", "event_time": 108, "minutos": 90},  # valor corregido
]
SCHEMA = {"event_id": "str", "event_time": "int", "minutos": "int"}
EVIDENCIA = {
    "schema": SCHEMA,
    "observed_schema": SCHEMA,
    "atraso_min": 8,
    "slo_min": 15,
    "null_rate": 0.01,
    "max_null": 0.02,
    "caida_min": 600,       # hora de la caída en el simulacro
    "recuperado_min": 624,  # hora en que el tablero volvió a ser correcto
    "rto_min": 30,
    "acciones": [],         # escribe aquí al menos una acción con su responsable
    "owner": "data-ops",
}

def classify_event(event_time: int, watermark: int) -> str:
    # Completa: calcula la ventana del evento y devuelve ON_TIME, ALLOWED_LATE o LATE
    return "PENDIENTE"

def merge_incremental(target: dict, rows: list, key: str) -> int:
    # Completa: inserta o actualiza por clave y devuelve cuántas filas cambiaron
    return -1

def is_acyclic(nodes: set, edges: set) -> bool:
    # Completa: algoritmo de Kahn; rechaza ciclos y nodos no declarados
    return True

def backfill_ok(intervals: list, checkpoint, resume_from) -> bool:
    # Completa: intervalos con duración, sin solape y resume_from igual al checkpoint
    return True

def lineage_record(run_id: str, inputs: set, outputs: set, code_version: str, owner: str) -> dict:
    # Completa: devuelve los cinco campos; inputs y outputs como listas ordenadas
    return {}

def ops_status(evidencia: dict) -> str:
    # Completa: PAGE_DATA_OWNER, QUARANTINE_DATASET, OPEN_QUALITY_INCIDENT,
    #       DECLARE_DATA_INCIDENT o PASS, en ese orden de revisión
    return "PASS"

# --- El armado de aquí abajo ya está completo: léelo, no lo cambies ---
def estado_nuevo() -> dict:
    return {"sink": {}, "aparte": [], "etiquetas": [], "max_visto": 0, "checkpoint": 0}

def procesar(estado: dict, llegadas: list) -> dict:
    """Procesa desde el checkpoint. El watermark usa el máximo guardado y no retrocede."""
    for evento in llegadas[estado["checkpoint"]:]:
        estado["max_visto"] = max(estado["max_visto"], evento["event_time"])
        etiqueta = classify_event(evento["event_time"], estado["max_visto"] - LAG)
        estado["etiquetas"].append(etiqueta)
        if etiqueta in {"ON_TIME", "ALLOWED_LATE"}:
            merge_incremental(estado["sink"], [evento], "event_id")
        else:
            estado["aparte"].append(evento["event_id"])
        estado["checkpoint"] += 1
    return estado

def reiniciar(estado: dict) -> dict:
    """Guarda el estado como texto y lo vuelve a leer, como haría un proceso nuevo."""
    return json.loads(json.dumps(estado))

def revisar() -> list[str]:
    """Nombres de las revisiones que aún fallan."""
    completo = procesar(estado_nuevo(), LLEGADAS)
    reanudado = procesar(reiniciar(procesar(estado_nuevo(), LLEGADAS[:4])), LLEGADAS)
    filas = [{"id": "a", "v": 1}, {"id": "b", "v": 2}]
    tabla = {}
    cambios = [merge_incremental(tabla, lote, "id") for lote in (filas, filas, [{"id": "a", "v": 9}])]
    linea = {("raw", "clean"), ("clean", "report")}
    sano = {**EVIDENCIA, "acciones": ["alerta de atraso: data-ops"]}
    revisiones = {
        "ventanas": [classify_event(*caso) for caso in ((101, 109), (109, 114), (101, 115), (110, 119))]
        == ["ON_TIME", "ALLOWED_LATE", "LATE", "ON_TIME"],
        "merge": cambios == [2, 0, 1] and tabla.get("a") == {"id": "a", "v": 9},
        "destino_unico": set(completo["sink"]) == {"e1", "e2", "e3", "e4"} and completo["aparte"] == ["e5"],
        "reinicio": bool(completo["sink"]) and reanudado == completo,
        "grafo": is_acyclic({"raw", "clean", "report"}, linea)
        and not is_acyclic({"raw", "clean", "report"}, linea | {("report", "raw")})
        and not is_acyclic({"raw", "clean"}, linea),
        "backfill": backfill_ok([[12, 13], [9, 12]], 9, 9)
        and not backfill_ok([[9, 13], [12, 14]], 9, 9)
        and not backfill_ok([[9, 9]], 9, 9)
        and not backfill_ok([[9, 12]], 9, 0),
        "linaje": lineage_record("run-46", {"b", "a"}, {"c"}, "b07c", "analytics")
        == {"run_id": "run-46", "inputs": ["a", "b"], "outputs": ["c"], "code_version": "b07c", "owner": "analytics"},
        "decisiones": [ops_status({**sano, **cambio}) for cambio in (
            {},
            {"owner": ""},
            {"atraso_min": 80},
            {"observed_schema": {**SCHEMA, "minutos": "str"}},
            {"null_rate": 0.3},
            {"recuperado_min": 690},
            {"acciones": []},
            {"owner": "", "atraso_min": 80, "null_rate": 0.3, "acciones": []},
            {"atraso_min": 80, "null_rate": 0.3, "acciones": []},
            {"null_rate": 0.3, "acciones": []},
        )] == ["PASS", "PAGE_DATA_OWNER", "QUARANTINE_DATASET", "QUARANTINE_DATASET",
               "OPEN_QUALITY_INCIDENT", "DECLARE_DATA_INCIDENT", "DECLARE_DATA_INCIDENT",
               "PAGE_DATA_OWNER", "QUARANTINE_DATASET", "OPEN_QUALITY_INCIDENT"],
    }
    return [nombre for nombre, cumple in revisiones.items() if not cumple]

corrida = procesar(estado_nuevo(), LLEGADAS)
print(CASE_ID, "etiquetas", corrida["etiquetas"])
print("sink", corrida["sink"])
print("aparte", corrida["aparte"])
pendientes = revisar()
print("revisiones pendientes", len(pendientes), pendientes)
print("decision", "NO PROMOVER" if pendientes else ops_status(EVIDENCIA))
`,
    portfolioNote: "Este proyecto es la parte de S46 de la «Plataforma de Datos y ML en Producción» (`CP-N4-B`), que cierras en S47. Guarda la salida del programa con las revisiones en cero, la nota de diseño y el tiempo de recuperación del simulacro.",
    rubric: [
      { criterion: "Ventanas, watermark y política para lo tardío", weight: "25%" },
      { criterion: "Merge por clave, segunda corrida con cero cambios y reinicio", weight: "20%" },
      { criterion: "Grafo sin ciclos y backfill sin solape", weight: "15%" },
      { criterion: "Contrato, linaje, calidad y decisión de operación", weight: "20%" },
      { criterion: "Código reproducible con la biblioteca estándar y salida legible", weight: "10%" },
      { criterion: "Nota de diseño: clave de partición, gracia elegida y costo de rehacer", weight: "10%" },
    ],
    retrospective:
      "Antes de darlo por terminado, responde tres preguntas. (1) ¿Por qué `max_visto` forma parte del estado guardado? Ponlo en 0 dentro de `reiniciar` y mira qué revisión falla. (2) ¿Qué harías con `e5` si el dueño del dato eligiera `update` en lugar de apartarlo? (3) ¿Qué cambia con datos reales? Piensa en datos personales, en varios workers a la vez y en un sink que sea una tabla de verdad. Este laboratorio corre en un solo proceso, así que no prueba la escritura simultánea.",
  },
  selfCheck: {
    questions: [
      {
        question: "En un pipeline de streaming (datos que llegan sin parar), ¿qué mide el event time frente al processing time?",
        options: [
          "Event time es la hora en que el worker lee el evento; processing time es la hora en que ocurrió el hecho",
          "Event time es la hora en que ocurrió el hecho; processing time es la hora en que lo procesó el worker",
          "Las dos horas coinciden siempre que el watermark esté al día, así que da igual cuál uses",
          "Processing time se usa para los lotes nocturnos y event time para los datos en streaming",
        ],
        correctIndex: 1,
        explanation: "Las ventanas se arman con event time, para que un atraso de la red no mueva un hecho a otra hora. Processing time sirve para medir la carga y el atraso del sistema. La primera opción las invierte, y un watermark al día no las iguala: un evento puede llegar tarde de todos modos.",
      },
      {
        question: "El schema observado de una partición de CASO-HYO-046 no coincide con el contrato. ¿Qué hace el pipeline de esta sección?",
        options: [
          "Publica la partición y deja una advertencia en el registro para que el consumidor la lea",
          "Agrega la columna que falta con valores vacíos y publica la partición corregida",
          "Actualiza el contrato con el schema que llegó, porque describe los datos actuales",
          "Emite QUARANTINE_DATASET y guarda la diferencia para revisarla",
        ],
        correctIndex: 3,
        explanation: "Ante un incumplimiento, la partición se aparta y no se publica. Una advertencia no protege a quien lee la tabla. Rellenar con vacíos inventa datos, y cambiar el contrato sin acordarlo rompe a los consumidores que confiaban en él.",
      },
      {
        question: "En operación de datos, ¿qué diferencia un SLI de un SLO de frescura?",
        options: [
          "El SLI es la proporción medida de ventanas a tiempo; el SLO es la proporción acordada",
          "El SLI es el atraso máximo que tolera el consumidor; el SLO es el atraso promedio que tuvo el día",
          "El SLI se calcula en cada worker y el SLO se calcula una vez al día para toda la tabla publicada",
          "El SLI vigila la frescura y el SLO vigila que el schema cumpla el contrato",
        ],
        correctIndex: 0,
        explanation: "Uno se mide y el otro se promete: 0.90 de ventanas a tiempo no alcanza un objetivo de 0.99. El atraso máximo de 15 minutos decide si una ventana llegó a tiempo, y el promedio esconde las ventanas muy tardías. Los dos hablan de la misma frescura.",
      },
      {
        question: "El watermark está en 110 y allowed_lateness es 5. Llega un evento con event_time 100, cuya ventana es [100, 110). ¿Qué etiqueta recibe?",
        options: [
          "LATE, porque el watermark ya superó al evento por 10 y la gracia es 5",
          "ON_TIME, porque el evento cae dentro de los límites de su ventana",
          "ALLOWED_LATE, porque la ventana cerró en 110 y admite tardíos hasta 115",
          "OUT_OF_WINDOW, porque la ventana ya cerró cuando llegó el evento",
        ],
        correctIndex: 2,
        explanation: "La gracia se cuenta desde el fin de la ventana: 110 + 5 = 115, y el watermark está en 110. Restar el evento al watermark daría etiquetas distintas a dos eventos de la misma ventana. ON_TIME exige que la ventana siga abierta, y OUT_OF_WINDOW es para eventos de otra ventana.",
      },
      {
        question: "Un grafo raw→clean→raw declara el tipo de sus dos aristas. ¿Qué hace el orquestador?",
        options: [
          "Lo acepta, porque ninguna arista sale de un nodo y vuelve al mismo nodo",
          "Lo rechaza, porque ningún nodo puede ir primero",
          "Lo acepta, porque los nodos y los tipos de las aristas están declarados",
          "Lo acepta y calcula raw primero, por orden alfabético inverso",
        ],
        correctIndex: 1,
        explanation: "raw espera a clean y clean espera a raw, así que no existe un orden para calcularlos. Buscar solo autociclos no lo detecta, y declarar los tipos no elimina la espera. El orquestador no elige un orden cualquiera: con un ciclo, el primer nodo leería una tabla que aún no existe.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "Apache Beam Programming Guide",
        url: "https://beam.apache.org/documentation/programming-guide/",
        note: "Event time, windows y watermarks",
      },
      {
        label: "Apache Beam — Basics of the Beam model",
        url: "https://beam.apache.org/documentation/basics/",
        note: "Qué es un watermark y cuándo vence una ventana con allowed lateness",
      },
      {
        label: "Flink — Event Time concepts",
        url: "https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/",
        note: "Event time vs. processing time y watermarks",
      },
      {
        label: "Apache Airflow",
        url: "https://airflow.apache.org/docs/",
        note: "DAGs, scheduling y backfills",
      },
      {
        label: "Dagster software-defined assets",
        url: "https://docs.dagster.io/concepts/assets/software-defined-assets",
        note: "Assets y dependencias tipadas",
      },
      {
        label: "OpenLineage",
        url: "https://openlineage.io/docs/",
        note: "Modelo de lineage de jobs/datasets/runs",
      },
      {
        label: "dbt docs — incremental models",
        url: "https://docs.getdbt.com/docs/build/incremental-models",
        note: "Cargas incrementales y merge keys",
      },
      {
        label: "Great Expectations",
        url: "https://docs.greatexpectations.io/",
        note: "Data contracts y validaciones",
      },
      {
        label: "SRE workbook — monitoring",
        url: "https://sre.google/workbook/monitoring/",
        note: "SLO de freshness y alertas",
      },
      {
        label: "Prefect docs",
        url: "https://docs.prefect.io/",
        note: "Workflow orchestration alternativa",
      },
      {
        label: "Spark Structured Streaming",
        url: "https://spark.apache.org/docs/latest/structured-streaming-programming-guide.html",
        note: "Stream processing conceptual",
      },
    ],
    books: [
      { label: "Designing Data-Intensive Applications", note: "Streams, ventanas y storage" },
      { label: "Fundamentals of Data Engineering", note: "Pipelines, ownership y SLO de datos" },
    ],
    courses: [
      { label: "deeplearning.ai Data Engineering Specialization", url: "https://www.deeplearning.ai/specializations/data-engineering", note: "Pipelines y contratos" },
      { label: "Stanford CS246 Mining Massive Data Sets", url: "http://web.stanford.edu/class/cs246/", note: "Large-scale data processing" },
      { label: "Coursera Data Engineering", url: "https://www.coursera.org/courses?query=data%20engineering", note: "DE MOOCs" },
      { label: "MIT 6.100L", url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/", note: "Contratos verificables" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python/", note: "Tests y proyectos reproducibles" },
      { label: "Py4E", url: "https://www.py4e.com", note: "Stdlib-first progressive disclosure" },
    ],
  },
}
