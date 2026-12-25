/**
 * S38 — Concurrencia, observabilidad y workflows resilientes
 *
 * The filename and the exported id ("performance-extreme") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section38: CourseSection = {
  id: "performance-extreme",
  index: 38,
  title: "Concurrencia, observabilidad y workflows resilientes",
  shortTitle: "Concurrencia y resiliencia",
  tagline: "pipeline reanudable con una traza por caso, métricas de cola y respuesta probada ante proveedor lento, proceso caído y reejecución",
  estimatedHours: 9,
  level: "Integración avanzada",
  phase: 2,
  icon: "Activity",
  accentColor: "bg-gradient-to-br from-fuchsia-400 to-indigo-900",
  jobRelevance:
    "En la operación del triage, la cola que ordena qué casos revisa primero una persona, un lote de scoring no puede colgarse por un proveedor lento. Tampoco puede duplicar side effects al reiniciar, es decir, efectos sobre el mundo como un envío, una escritura o un gasto. Aquí eliges el modelo de concurrencia con una medición y haces observable el pipeline con logs, métricas y trazas. Después construyes un workflow, una secuencia de pasos con estado, que retoma donde quedó. Lo que evita el duplicado es la idempotencia: procesar dos veces el mismo evento deja el mismo resultado que procesarlo una. Los datos son sintéticos y los logs no llevan PII.",
  learningOutcomes: [
    { text: "Elegir hilos, procesos o async según el cuello de botella medido (I/O o CPU)" },
    { text: "Explicar qué limita el GIL y cuánto cuesta serializar datos entre procesos (IPC)" },
    { text: "Acotar la carga con pools, backpressure (una cola con `maxsize`) y rate limits (token bucket)" },
    { text: "Definir timeouts, cancelación y cierre de recursos en `finally`" },
    { text: "Emitir logs estructurados, métricas de cola y trazas unidas por `correlation_id`" },
    { text: "Redactar PII, evaluar un SLO con sus SLI y decidir con el error budget (el margen de fallos que el SLO permite)" },
    { text: "Implementar estados, checkpoint e idempotency keys sin duplicar side effects" },
    { text: "Operar reintentos con backoff, DLQ (la cola de mensajes que agotaron sus reintentos), replay controlado y runbook" },
  ],
  theory: [
    {
      heading: "El batch se cae al 80% y alguien pregunta si hay que volver a empezar",
      paragraphs: [
        "Esa pregunta no debería tener respuesta dramática. Si el proceso guardó por dónde iba y cada paso puede repetirse sin duplicar su efecto, se retoma donde estaba. Si no, hay que decidir entre rehacer horas de trabajo o arriesgarse a procesar dos veces lo mismo. La diferencia entre ambos escenarios se diseña antes, no durante el incidente.",
        "Antes de acelerar nada conviene saber qué está esperando el programa. Si pasa el tiempo esperando respuestas de red o disco, está limitado por **I/O** (entrada y salida), y lanzar más hilos ayuda porque casi todos están ociosos. Si pasa el tiempo calculando en Python, está limitado por **CPU** y más hilos no lo aceleran. La causa es el **GIL** (*global interpreter lock*), el candado de CPython que deja ejecutar bytecode a un solo hilo a la vez. Por eso mides cuál de los dos casos es el tuyo antes de elegir la herramienta.",
        "Al aumentar la concurrencia aparece un problema nuevo. Si produces trabajo más rápido de lo que se consume, la cola crece hasta agotar la memoria. Una cola con tamaño máximo frena al productor cuando el consumidor se atrasa. Ese freno se llama **backpressure**, y convierte una caída por falta de memoria en una espera que puedes ver y medir.",
        "Falta lo que pasa cuando el problema es de otro. Un proveedor lento no debe arrastrar a todo el pipeline: el reintento se aplica solo a errores transitorios y con espera creciente, el backoff de S26. Lo que sigue fallando termina en una cola aparte, la DLQ (*dead-letter queue*), en vez de bloquear la fila. Además, cada caso conserva su identificador de punta a punta, porque sin él un fallo intermitente no se puede reconstruir.",
        "La pregunta que gobierna la sección es operativa: **si esto se cae ahora, ¿puede retomar sin repetir efectos?** Un solo caso sintético, `c-synth-1`, recorre los cuatro subtemas para que la respuesta se compruebe con código.",
      ],
      callout: {
        type: "info",
        title: "Criterio de aprobación",
        content:
          "Entregas un pipeline reanudable con una traza por caso, logs sin PII real y un runbook para proveedor lento, proceso caído y reejecución. Sin la prueba de idempotencia, el proyecto no se aprueba.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Esta ficha resume qué recibes, qué entregas y con qué se aprueba. Úsala como lista de control cuando cierres el proyecto.",
        "**Lo que recibes y lo que entregas.** Recibes una cola de casos sintéticos, los límites de tasa de un proveedor simulado, un presupuesto de latencia p95 y las políticas de reintento y DLQ. Entregas un pipeline reanudable con una traza por caso, métricas de latencia y de cola, y un runbook.",
        "**Orden de los subtemas.** T1 identifica el cuello de botella: I/O o CPU, el GIL y el costo de serializar. T2 acota la carga con pools, backpressure y rate limits, y añade timeouts y cancelación. T3 hace observable lo que corre: logs, métricas, trazas, correlación y SLI/SLO. T4 cierra con la recuperación: estados, checkpoint, idempotencia, reintentos, DLQ y replay.",
        "**Aprobación.** El bloque revisa una entrega contra la lista y nombra la evidencia que falta. Sin la prueba de idempotencia no se aprueba, y ningún dato personal real entra en los logs.",
      ],
      code: {
        language: 'python',
        title: "s38_map_contract.py",
        code: `EVIDENCIAS = ("reanuda_sin_duplicar", "logs_sin_pii", "cola_acotada", "runbook")

def faltantes(entrega: dict) -> list[str]:
    return [e for e in EVIDENCIAS if not entrega.get(e)]

completa = {e: True for e in EVIDENCIAS}
sin_prueba = {**completa, "reanuda_sin_duplicar": False}

print("case", "CASO-LIM-038")
print("completa faltan", faltantes(completa))
print("sin_prueba faltan", faltantes(sin_prueba))
`,
        output: `case CASO-LIM-038
completa faltan []
sin_prueba faltan ['reanuda_sin_duplicar']`,
      },
    },
    {
      heading: "Threads, processes y async (elegir por bound)",
      subtopicId: "S38-T1-A",
      paragraphs: [
        "El **bound** es el recurso que limita un tramo: lo llamamos `io` si espera red o disco y `cpu` si calcula. De él depende el modelo de concurrencia. Los **hilos** (*threads*) convienen cuando el tramo espera I/O, porque mientras uno espera otro avanza. Los **procesos** (*processes*) convienen cuando el tramo calcula en Python puro, porque cada uno trae su propio intérprete y su propio GIL.",
        "**Async** atiende muchas esperas en un solo hilo. Una función `async def` se pausa cuando un `await` tiene que esperar, y el **bucle de eventos** (*event loop*) aprovecha la pausa para avanzar otra tarea. Si una tarea calcula sin ceder el turno, las demás se quedan quietas; el bloque que sigue a este lo muestra.",
        "**Mide primero.** En S37 comparaste wall time y CPU time; aquí usas esas dos lecturas para etiquetar el bound. Si el wall supera el doble del CPU, el tramo espera. Si el CPU cubre al menos el 80 % del wall, calcula, y entre ambos umbrales queda como `mixed`. Los dos umbrales son una regla de este laboratorio y los ajustas con tus propias mediciones.",
        "**Contrato.** Entrada: las dos lecturas del tramo más costoso y un tope de workers N. Salida: `async_or_threads`, `processes` o `batch_then_io`, que separa en lotes el cálculo y la espera de un tramo mixto. Sin lectura, la salida es `measure`. Los errores que evita son elegir async por moda y lanzar cientos de procesos para una espera trivial.",
        "En `CASO-LIM-038-T1A` (Red Andina, empresa ficticia), el caso `c-synth-1` pasa por dos tramos. La normalización espera al proveedor simulado, con 240 ms de wall y 12 ms de CPU, y pide async o hilos. Las features calculan en el equipo, con 100 ms y 95 ms, y piden procesos en un pool de 4.",
        "El mismo caso reaparece con cola y timeout en T2, con traza y SLO en T3 y con checkpoint y DLQ en T4. Todos los datos son inventados y no hay red real.",
      ],
      code: {
        language: 'python',
        title: "concurrency_pick.py",
        code: `def measure_bound(wall_ms: float, cpu_ms: float) -> str:
    # wall >> cpu: espera (I/O); wall ≈ cpu: cálculo
    if wall_ms > cpu_ms * 2:
        return "io"
    if cpu_ms >= wall_ms * 0.8:
        return "cpu"
    return "mixed"

def pick(bound: str) -> str:
    return {
        "io": "async_or_threads",
        "cpu": "processes",
        "mixed": "batch_then_io",
    }.get(bound, "measure")

def pool_plan(lectura, n_workers: int = 4) -> tuple[str, int]:
    if lectura is None:  # nadie midió este tramo
        return "measure", 0
    return pick(measure_bound(*lectura)), n_workers

# (wall_ms, cpu_ms) registrados para c-synth-1, tomados como en S37
LECTURAS = {
    "normalizacion": (240, 12),
    "features": (100, 95),
    "informe": (100, 70),
    "envio": None,
}
for tramo, lectura in LECTURAS.items():
    print(tramo, pool_plan(lectura))`,
        output: `normalizacion ('async_or_threads', 4)
features ('processes', 4)
informe ('batch_then_io', 4)
envio ('measure', 0)`,
      },
      callout: {
        type: "tip",
        title: "Mide primero",
        content:
          "No elijas async ni procesos por moda. Mide el tramo con el caso sintético y anota el bound y la elección en el runbook del lote.",
      },
    },
    {
      heading: "Tres esperas a la vez, comprobadas sin cronómetro",
      paragraphs: [
        "Un cronómetro da otro número en cada corrida, así que este bloque comprueba la concurrencia con el orden de los eventos. `ThreadPoolExecutor` reparte funciones entre un número fijo de hilos: `submit` entrega una y devuelve un *future*, el recibo al que luego pides `result()`.",
        "La `Barrier(3)` es una puerta que se abre cuando tres hilos la esperan al mismo tiempo. Con un pool de tres hilos se abre, y eso prueba que las tres esperas coincidieron. Con un pool de un hilo, el primer caso espera solo hasta agotar su límite y la puerta queda rota.",
        "La segunda mitad muestra la trampa de async. En `# Error`, `calculo` termina sus tres vueltas antes de que avance `latido`, la tarea que hace de los demás casos. En `# Corrección`, `await asyncio.sleep(0)` cede el turno en cada vuelta y las dos se alternan. Un cálculo largo se lleva a un proceso y se espera su resultado con `await`, para que el bucle siga libre.",
      ],
      code: {
        language: 'python',
        title: "esperas_sin_reloj.py",
        code: `import asyncio
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier, BrokenBarrierError

def esperan_juntos(n_hilos: int) -> bool:
    barrera = Barrier(3, timeout=1)

    def caso() -> bool:
        try:
            barrera.wait()
            return True
        except BrokenBarrierError:
            return False

    with ThreadPoolExecutor(max_workers=n_hilos) as pool:
        futuros = [pool.submit(caso) for _ in range(3)]
        return all(f.result() for f in futuros)

print("3 hilos, esperan juntos:", esperan_juntos(3))
print("1 hilo, esperan juntos:", esperan_juntos(1))

async def calculo(orden: list, cede: bool) -> None:
    for i in range(3):
        orden.append(f"calculo{i}")
        if cede:
            await asyncio.sleep(0)

async def latido(orden: list) -> None:
    for i in range(3):
        orden.append(f"latido{i}")
        await asyncio.sleep(0)

async def correr(cede: bool) -> list:
    orden: list = []
    await asyncio.gather(calculo(orden, cede), latido(orden))  # lanza las dos
    return orden

# Error: el cálculo no cede el turno
print(asyncio.run(correr(cede=False)))
# Corrección: cede en cada vuelta
print(asyncio.run(correr(cede=True)))`,
        output: `3 hilos, esperan juntos: True
1 hilo, esperan juntos: False
['calculo0', 'calculo1', 'calculo2', 'latido0', 'latido1', 'latido2']
['calculo0', 'latido0', 'calculo1', 'latido1', 'calculo2', 'latido2']`,
      },
    },
    {
      heading: "I/O vs. CPU, GIL y serialización",
      subtopicId: "S38-T1-B",
      paragraphs: [
        "El GIL limita el paralelismo de CPU entre hilos: varios hilos de Python puro casi no aceleran un cálculo denso. En cambio, un hilo suelta el GIL mientras espera I/O, y algunas rutinas compiladas, entre ellas varias de NumPy, también lo sueltan mientras calculan. Por eso la etiqueta `limited` se aplica a hilos que calculan en Python, no a cualquier hilo.",
        "Los procesos evitan ese límite, pero no comparten memoria y cobran otro costo. Sus argumentos y resultados se **serializan**, es decir, se convierten en bytes. Después viajan por **IPC** (*inter-process communication*, el canal entre procesos) y se reconstruyen al otro lado. Si el payload es grande, el pool puede tardar más que un solo proceso, porque el tiempo se va en copiar.",
        "`ProcessPoolExecutor` serializa con `pickle`, el formato que viste en S32; una cola entre servicios distintos suele usar JSON. El bloque mide el mismo caso en los dos. La cantidad de bytes cambia con el formato, pero el registro compacto gana en ambos.",
        "**Contrato.** Entrada: el registro del caso y los campos que el worker necesita. Salida: el payload compacto y su tamaño en bytes. El error que evita es enviar el DataFrame entero, o un registro con email, a un proceso que solo usa `case_id` y `score`.",
        "En `CASO-LIM-038-T1B`, `c1` (el alias corto de `c-synth-1`) viaja con esos dos campos y sin el email. Así pesa menos y no lleva PII a la cola del worker. Falta un límite: aunque cada mensaje sea chico, la cola todavía puede crecer sin tope, y de eso se ocupa T2.",
      ],
      code: {
        language: 'python',
        title: "gil_ser.py",
        code: `import json
import pickle

def to_compact(registro: dict, campos=("case_id", "score")) -> dict:
    return {c: registro[c] for c in campos}

def json_bytes(payload: dict) -> int:
    return len(json.dumps(payload).encode("utf-8"))

full = {"case_id": "c1", "email": "ana@example.pe", "score": 0.2, "notas": "x" * 200}
compact = to_compact(full)
print("json_bytes", json_bytes(full), json_bytes(compact))
print("pickle_tambien_menor", len(pickle.dumps(compact)) < len(pickle.dumps(full)))
print("email_en_payload", "email" in compact)`,
        output: `json_bytes 271 31
pickle_tambien_menor True
email_en_payload False`,
      },
      callout: {
        type: "warning",
        title: "Costo de IPC",
        content:
          "Un pool de procesos puede tardar más que un solo proceso. Compara el tiempo de serializar y copiar con el de calcular antes de subir N.",
      },
    },
    {
      heading: "Pools, backpressure y rate limits",
      figure: {
        id: "S38-backpressure",
        caption:
          "Sin maxsize la cola crece hasta agotar la memoria; con maxsize el productor espera o recibe queue.Full.",
        alt:
          "Dos barras: una cola sin maxsize que crece hasta agotar la memoria, y otra acotada donde el productor espera.",
      },
      subtopicId: "S38-T2-A",
      paragraphs: [
        "Un **pool** fija cuántos workers trabajan a la vez. Una cola con `maxsize` fija cuántos casos esperan su turno, y ahí aparece el backpressure: cuando se llena, el productor se bloquea o recibe un rechazo. En la biblioteca estándar es `queue.Queue(maxsize=Q)`, o `asyncio.Queue` si usas async.",
        "Para rechazar usa `put_nowait`, que lanza `queue.Full` si no hay sitio, o `put(..., timeout=…)`. `Queue.full()` solo orienta: entre tu consulta y tu `put`, otro hilo puede ocupar el último lugar. Ese hueco entre revisar y actuar se llama **TOCTOU** (*time of check to time of use*).",
        "Un **rate limit** protege al proveedor: acota cuántas llamadas recibe por unidad de tiempo. El **token bucket** lo implementa con fichas. Cada llamada gasta una, el cubo se recarga a R fichas por segundo y guarda, como máximo, las que caben en su capacidad.",
        "Sin recarga deja de ser una tasa y se vuelve una cuota total: en el `# Error` del bloque, la cuarta llamada se niega aunque ya pasó un segundo. Los ejercicios usan ese cubo sin recarga para practicar el permiso y el rechazo sin depender del reloj. El bloque recibe la hora como argumento por la misma razón.",
        "**Contrato.** Entrada: la tasa R, la capacidad del cubo, el tope de cola Q y una ráfaga de casos. Salida: qué casos entran, cuáles se rechazan y qué llamadas se permiten. Los errores que evita son la cola sin tope y seguir llamando después de un 429, el aviso de demasiadas solicitudes de S12.",
        "En `CASO-LIM-038-T2A`, tres casos llegan a una cola de dos lugares y el tercero queda fuera. Acotar la cola no basta si un worker espera sin límite a un proveedor que no responde, y eso lo resuelve el timeout de T2-B.",
      ],
      code: {
        language: 'python',
        title: "rate_limit.py",
        code: `from queue import Full, Queue

def encolar(q: Queue, casos: tuple) -> list:
    fuera = []
    for cid in casos:
        try:
            q.put_nowait(cid)  # revisa y ocupa el lugar en un solo paso
        except Full:
            fuera.append(cid)
    return fuera

casos = ("c-synth-1", "c2", "c3")
# Error: sin maxsize nadie frena al productor
print("sin maxsize, fuera:", encolar(Queue(), casos))
# Corrección: dos lugares y el tercero se rechaza
print("maxsize=2, fuera:", encolar(Queue(maxsize=2), casos))

class TokenBucket:
    def __init__(self, rate: float, capacity: int):
        self.rate = rate  # fichas por segundo
        self.capacity = capacity
        self.tokens = float(capacity)
        self.last = 0.0

    def allow(self, now: float) -> bool:
        recarga = (now - self.last) * self.rate
        self.tokens = min(self.capacity, self.tokens + recarga)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

horas = (0.0, 0.1, 0.2, 1.2)  # segundos, como argumento
# Error: rate=0 no recarga y se vuelve una cuota total
cuota = TokenBucket(rate=0, capacity=2)
print("sin recarga", [cuota.allow(t) for t in horas])
# Corrección: dos fichas por segundo
tasa = TokenBucket(rate=2, capacity=2)
print("con recarga", [tasa.allow(t) for t in horas])`,
        output: `sin maxsize, fuera: []
maxsize=2, fuera: ['c3']
sin recarga [True, True, False, False]
con recarga [True, True, False, True]`,
      },
      callout: {
        type: "tip",
        title: "maxsize es política",
        content:
          "Decide y documenta qué pasa con el caso rechazado: esperar, descartar o enviarlo a una cola de excedentes. `full()` solo orienta.",
      },
    },
    {
      heading: "Cancelación, timeout y recursos",
      subtopicId: "S38-T2-B",
      paragraphs: [
        "Sin **timeout** (un límite de espera), un proveedor lento retiene al worker sin fecha de salida y el lote incumple su plazo. La política dice cuántos segundos esperar y qué hacer al vencer. Aquí la acción es `retry_or_dlq`: reintentar y, si el fallo persiste, enviar a la DLQ.",
        "Vencer el plazo no siempre detiene el trabajo. Con hilos, `future.result(timeout=…)` deja de esperar, pero el hilo sigue ocupado; por eso el límite va también en la propia llamada de red, como el `timeout` de S12. Con async, `asyncio.wait_for` **cancela** la tarea: lanza `CancelledError` dentro de ella, su `finally` corre y quien llamó recibe `TimeoutError`.",
        "El cierre va en `finally`, o en un context manager (el objeto que abre y cierra con `with`, de S09), para que la conexión se libere también cuando algo falla. Una línea de cierre escrita después del `await` no se ejecuta si la tarea se cancela en ese punto.",
        "**Contrato.** Entrada: la latencia del proveedor, `timeout_s` y la política. Salida: `ok` o `timeout`, la acción siguiente y la conexión cerrada en ambos casos. Los errores que evita son la conexión abierta y el reintento sin tope.",
        "En `CASO-LIM-038-T2B`, `c-synth-1` pide una dirección a un proveedor que nunca responde, y el bloque lo intenta de las dos maneras con el mismo límite. Cuando un timeout aparece en producción, el on-call necesita saber a qué caso le pasó y en qué paso. Esa es la materia de T3.",
      ],
      code: {
        language: 'python',
        title: "timeout.py",
        code: `import asyncio
from concurrent.futures import ThreadPoolExecutor
from threading import Event

class Conn:
    def __init__(self) -> None:
        self.closed = False

    def close(self) -> None:
        self.closed = True

# Error: vence la espera, pero el hilo sigue ocupado
empezo, respuesta = Event(), Event()  # respuesta: nunca llega a tiempo

def fetch_en_hilo(conn: Conn) -> None:
    try:
        empezo.set()
        respuesta.wait()
    finally:
        conn.close()

conn = Conn()
with ThreadPoolExecutor(max_workers=1) as pool:
    futuro = pool.submit(fetch_en_hilo, conn)
    empezo.wait()
    try:
        futuro.result(timeout=0.05)
    except TimeoutError:
        print("hilo: timeout, ocupado", futuro.running(), "cerrada", conn.closed)
    respuesta.set()  # sin esta línea el pool no terminaría

# Corrección: wait_for cancela la tarea y su finally cierra
async def fetch_async(conn: Conn) -> None:
    try:
        await asyncio.Event().wait()  # el mismo proveedor mudo
    finally:
        conn.close()

async def main() -> None:
    conn = Conn()
    try:
        await asyncio.wait_for(fetch_async(conn), timeout=0.05)
    except TimeoutError:
        print("async: timeout, cerrada", conn.closed)

asyncio.run(main())`,
        output: `hilo: timeout, ocupado True cerrada False
async: timeout, cerrada True`,
      },
      callout: {
        type: "danger",
        title: "Sin timeout",
        content:
          "Un solo proveedor lento puede ocupar todos los workers y detener el lote. Antes de producción, cada llamada externa lleva un timeout y una acción al vencer.",
      },
    },
    {
      heading: "Logs, metrics y traces",
      subtopicId: "S38-T3-A",
      paragraphs: [
        "La **observabilidad** (o11y, por *observability*: la o, once letras y la y) es poder explicar qué hizo el sistema con lo que emite. Se apoya en tres señales. Un **log** registra un evento, una **métrica** (*metric*) resume muchos, como la profundidad de cola o los errores, y una **traza** (*trace*) une los pasos de un solo caso. Cada paso de la traza es un **span**, con su nombre y su duración.",
        "El `correlation_id` de S09 identificaba una corrida; aquí cada caso lleva el suyo y lo abreviamos `corr`. Va en todas las señales del caso y permite filtrarlas. Sin él, dos casos procesados a la vez dejan líneas mezcladas que ya no se pueden separar.",
        "**Contrato.** Entrada: el caso, el paso, su duración y su `corr`. Salida: un evento con campos fijos y sin PII, y una métrica con nombre y unidad. Los errores que evita son escribir el email o el teléfono en claro y publicar un número que nadie sabe leer.",
        "En `CASO-LIM-038-T3A` hay dos casos en curso y sus spans llegan intercalados. Filtrar por `corr-9` devuelve el recorrido de `c-synth-1` y muestra que el paso lento fue `score`. La métrica `queue_depth` cuenta cuántos casos esperan, y no dice qué le pasó a uno en concreto.",
        "Aquí las señales son diccionarios; en producción, herramientas como OpenTelemetry emiten las mismas tres. Con la traza completa falta decidir qué dato se oculta y qué nivel de servicio se promete, que es lo que sigue en T3-B.",
      ],
      code: {
        language: 'python',
        title: "observability.py",
        code: `def span(case_id: str, corr: str, step: str, ms: int) -> dict:
    return {"case_id": case_id, "corr": corr, "step": step, "ms": ms}

# dos casos a la vez: los spans llegan intercalados
spans = [
    span("c-synth-1", "corr-9", "intake", 12),
    span("c2", "corr-10", "intake", 11),
    span("c-synth-1", "corr-9", "score", 340),
    span("c2", "corr-10", "score", 35),
    span("c-synth-1", "corr-9", "notify", 20),
]
en_cola = ["c3", "c4"]
metrica = {"name": "queue_depth", "value": len(en_cola), "unit": "casos"}

traza = [s for s in spans if s["corr"] == "corr-9"]
print("recorrido", [s["step"] for s in traza])
print("paso_lento", max(traza, key=lambda s: s["ms"])["step"])
print("metrica", metrica["name"], metrica["value"], metrica["unit"])
print("email_en_spans", any("@" in str(s) for s in spans))`,
        output: `recorrido ['intake', 'score', 'notify']
paso_lento score
metrica queue_depth 2 casos
email_en_spans False`,
      },
      callout: {
        type: "tip",
        title: "Tres pilares",
        content:
          "Logs, métricas y trazas responden preguntas distintas sobre el mismo sistema. El `corr` del caso va en cada señal que hable de él.",
      },
    },
    {
      heading: "Correlation, redacción y SLI/SLO",
      subtopicId: "S38-T3-B",
      paragraphs: [
        "**Redactar** PII es reemplazarla por una máscara antes de escribir el log: `ana@example.pe` sale como `an***`. La regla vale también en el laboratorio, porque el código que hoy recibe un dato sintético mañana recibe uno real.",
        "Un **SLI** (*service level indicator*) es lo que mides, como la latencia p95 o la tasa de error. El **SLO** de S24 es el objetivo que te comprometes a sostener sobre ese indicador durante un periodo. Aquí hay dos: p95 ≤ 200 ms y tasa de error ≤ 0.02.",
        "El **error budget** (presupuesto de error) es el margen de fallos que el SLO permite. Con una tasa de error ≤ 0.02 y 1000 solicitudes en el periodo, son 20 fallos. Cada fallo gasta uno, también mientras el SLO se cumple: con 10 fallos queda la mitad. Cuando el saldo llega a cero o lo pasa, el equipo pausa los despliegues no urgentes y repara antes de lanzar features.",
        "**Contrato.** Entrada: los SLI del periodo y los umbrales del SLO. Salida: si el SLO se cumple, cuántos fallos quedan y qué acción toca. Los errores que evita son comparar al revés, mirar un solo SLI y enterarte del gasto cuando el margen ya se agotó.",
        "En `CASO-LIM-038-T3B` el servicio atendió 1000 solicitudes con un p95 de 120 ms. Con 10 fallos puede lanzar features. Con 27 el SLO está roto y el saldo es -7, así que toca congelar. Un p95 de 400 ms también rompe el SLO y abre un incidente: al menos el 5 % de las solicitudes tardó 400 ms o más.",
        "Medir y prometer no evita que un worker se caiga, así que T4 agrega el estado guardado que le permite retomar.",
      ],
      code: {
        language: 'python',
        title: "slo.py",
        code: `SLO = {"p95_ms": 200, "error_rate": 0.02}

def redact(s: str) -> str:
    return s[:2] + "***" if len(s) > 2 else "***"

def slo_status(p95_ms: float, requests: int, failures: int) -> dict:
    ok = p95_ms <= SLO["p95_ms"] and failures / requests <= SLO["error_rate"]
    # presupuesto: fallos que el SLO permite en el periodo
    quedan = round(requests * SLO["error_rate"]) - failures
    action = "ship_features" if ok and quedan > 0 else "freeze_nonurgent_deploys"
    return {"slo_ok": ok, "quedan": quedan, "action": action}

print("redacted", redact("ana@example.pe"))
print("10 fallos", slo_status(120, 1000, 10))
print("27 fallos", slo_status(120, 1000, 27))
print("p95 400", slo_status(400, 1000, 10))`,
        output: `redacted an***
10 fallos {'slo_ok': True, 'quedan': 10, 'action': 'ship_features'}
27 fallos {'slo_ok': False, 'quedan': -7, 'action': 'freeze_nonurgent_deploys'}
p95 400 {'slo_ok': False, 'quedan': 10, 'action': 'freeze_nonurgent_deploys'}`,
      },
      callout: {
        type: "warning",
        title: "PII en logs",
        content:
          "Registra `case_id` y `corr`, sin teléfono ni email en claro. Entre servicios viaja el `corr` en un header de la solicitud, no la identidad del cliente.",
      },
    },
    {
      heading: "States, checkpoint e idempotencia",
      figure: {
        id: "S38-retry-window",
        caption:
          "El checkpoint ahorra trabajo. Lo que evita el duplicado es que el paso sea repetible sin consecuencia.",
        alt:
          "Un eje de tiempo con envío, crash y reintento, y una banda donde el efecto existe y nadie lo ha anotado.",
      },
      subtopicId: "S38-T4-A",
      paragraphs: [
        "Un workflow de triage avanza por estados: `pending`, `running` y uno de dos finales, `done` o `failed`. Un **checkpoint** guarda en disco el último paso terminado, `last_done`. Al reiniciar, el worker retoma en `resume_from`, el paso que le sigue.",
        "El checkpoint ahorra trabajo, pero no evita el duplicado. Si el proceso cae después del efecto y antes de guardar, el reinicio repite el paso: es la ventana de la figura. Por eso cada efecto lleva una **idempotency key**, una clave `case:step:ver` que **identifica la operación, no el intento**. Todos los reintentos del mismo paso comparten la key, y el segundo se reconoce como repetido.",
        "`ver` es la versión de la lógica. Al subirla, la key cambia a propósito y el paso se ejecuta otra vez con el código nuevo. En un cálculo como `score` eso es lo que quieres. En `notify` repetiría el aviso al cliente, así que ahí la versión sube solo si quieres avisar de nuevo.",
        "La repetida se descarta donde ocurre el efecto. Si el efecto es una fila tuya, la key y la fila se guardan en una sola transacción. Si es un servicio externo, la key viaja en la solicitud y ese servicio recuerda cuáles ya atendió. En el bloque, `Receptor` hace ese papel.",
        "**Contrato.** Entrada: el caso, su checkpoint en disco y el receptor que recuerda las keys. Salida: los pasos pendientes ejecutados y un solo efecto por key. Los errores que evita son rehacer un paso `done` y crear dos tickets de revisión.",
        "En `CASO-LIM-038-T4A`, el proceso de `c1` termina `features`, aplica el efecto de `score` y cae antes de guardarlo. El segundo proceso lee el archivo y retoma en `score`. Con la key por intento, el receptor ve dos operaciones y duplica; con la key por operación, descarta la segunda. Si `score` fallara siempre, repetirlo no ayudaría, y ese caso es de T4-B.",
      ],
      code: {
        language: 'python',
        title: "checkpoint.py",
        code: `import json
import os
import tempfile
from pathlib import Path

NEXT = {"inicio": "features", "features": "score", "score": "notify", "notify": "done"}

class Receptor:
    """Aplica efectos y descarta las keys que ya atendió."""

    def __init__(self) -> None:
        self.efectos: dict = {}

    def aplicar(self, key: str, paso: str) -> None:
        if key not in self.efectos:
            self.efectos[key] = paso

def guardar(ruta: Path, cp: dict) -> None:
    tmp = ruta.with_suffix(".tmp")
    tmp.write_text(json.dumps(cp), encoding="utf-8")
    os.replace(tmp, ruta)  # publica el archivo completo, como en S08

def leer(ruta: Path) -> dict:
    if ruta.exists():
        return json.loads(ruta.read_text(encoding="utf-8"))
    return {"case": "c1", "last_done": "inicio"}

def proceso(ruta: Path, receptor: Receptor, sufijo: str, cae_en: str = "") -> list:
    cp, hechos = leer(ruta), []
    paso = NEXT[cp["last_done"]]  # resume_from
    while paso != "done":
        receptor.aplicar(f"{cp['case']}:{paso}:v3{sufijo}", paso)
        hechos.append(paso)
        if paso == cae_en:
            return hechos  # cae con el efecto hecho y sin guardar
        cp["last_done"] = paso
        guardar(ruta, cp)
        paso = NEXT[paso]
    return hechos

def con_caida(sufijos: tuple) -> None:
    with tempfile.TemporaryDirectory() as carpeta:
        ruta, receptor = Path(carpeta) / "c1.json", Receptor()
        print("primero", proceso(ruta, receptor, sufijos[0], cae_en="score"))
        print("segundo", proceso(ruta, receptor, sufijos[1]))
        print("efectos", list(receptor.efectos.values()))

# Error: la key lleva el número de intento
con_caida((":intento1", ":intento2"))
# Corrección: la key identifica la operación
con_caida(("", ""))`,
        output: `primero ['features', 'score']
segundo ['score', 'notify']
efectos ['features', 'score', 'score', 'notify']
primero ['features', 'score']
segundo ['score', 'notify']
efectos ['features', 'score', 'notify']`,
      },
      callout: {
        type: "tip",
        title: "Idempotency-Key",
        content:
          "La key sola no deduplica: quien aplica el efecto tiene que recordarla. El formato es `case:step:ver` y los reintentos no la cambian.",
      },
    },
    {
      heading: "Retry, dead-letter, replay y runbook",
      subtopicId: "S38-T4-B",
      paragraphs: [
        "Un fallo **transitorio**, como un timeout o un 429, se reintenta con backoff exponencial: la espera se duplica en cada intento. En producción se le suma *jitter*, la variación aleatoria de S09, para que muchos workers no reintenten a la vez. Los reintentos tienen un tope, `max_attempts`.",
        "A la **DLQ** llegan los mensajes que agotaron ese tope y los **venenosos** (*poison*), que fallarán siempre porque su contenido está mal. Reintentar un mensaje venenoso ocupa turnos de la cola sin ninguna posibilidad de éxito, así que va directo.",
        "El **replay** devuelve a la cola los mensajes cuya causa ya se corrigió, con su key original para que no dupliquen efectos. Reinyectar la DLQ entera hace que el veneno vuelva. El **runbook** dice, por cada síntoma, qué comprobar y qué hacer, y se ensaya con un simulacro (*drill*) antes de necesitarlo.",
        "**Contrato.** Entrada: la clase de fallo, el número de intento (desde 0) y el tope. Salida: la espera, la ruta `retry` o `dlq` y la entrada del runbook. Los errores que evita son el reintento infinito y borrar la DLQ sin analizarla.",
        "En `CASO-LIM-038-T4B`, un timeout de `c-synth-1` espera 0.1, 0.2 y 0.4 s en los intentos 0, 1 y 2. En el intento 3 alcanza el tope y va a la DLQ. Un payload malformado va directo, sin esperas. S39 usa estas reglas de operación en el proyecto de triage de casos.",
      ],
      code: {
        language: 'python',
        title: "retry_dlq.py",
        code: `def backoff(attempt: int, base: float = 0.1) -> float:
    return base * (2 ** attempt)

def route(kind: str, attempt: int, max_attempts: int = 3) -> str:
    if kind == "poison" or attempt >= max_attempts:
        return "dlq"
    return "retry"

def recorrido(kind: str) -> tuple[list, str]:
    esperas, attempt = [], 0
    while route(kind, attempt) == "retry":
        esperas.append(round(backoff(attempt), 3))
        attempt += 1
    return esperas, route(kind, attempt)

def replay(dlq: list, corregidos: set) -> list:
    return [m for m in dlq if m in corregidos]

RUNBOOK = {
    "proveedor_lento": ("mira p95 y 429", "baja la tasa y escala al proveedor"),
    "proceso_caido": ("lee last_done", "reinicia el worker"),
    "reejecucion": ("busca keys repetidas", "haz replay de lo corregido"),
}

print("transitorio", recorrido("transient"))
print("venenoso", recorrido("poison"))
print("replay", replay(["c-synth-1", "c7"], corregidos={"c-synth-1"}))
print("proceso_caido", RUNBOOK["proceso_caido"])`,
        output: `transitorio ([0.1, 0.2, 0.4], 'dlq')
venenoso ([], 'dlq')
replay ['c-synth-1']
proceso_caido ('lee last_done', 'reinicia el worker')`,
      },
      callout: {
        type: "info",
        title: "Runbook vivo",
        content:
          "Después de cada simulacro o incidente, agrega al runbook la comprobación o la acción que faltó.",
      },
    },
  ],
  iDo: {
    intro: "Ocho demos siguen a `c-synth-1` (CASO-LIM-038, sintético) en el orden en que reforzarías un lote en operación. Primero eliges el modelo de concurrencia y compactas el payload; después acotas la cola y la espera. Luego haces visible cada caso y evalúas el SLO, y al final guardas el avance y decides qué se reintenta.\n\nCada demo corre con la biblioteca estándar, sin red ni PII real. En el You Do unes las cuatro partes en la operación de CP-N3-C, el proyecto de triage que S39 completa.",
    steps: [
      {
        demoId: "S38-T1-A-DEMO",
        subtopicId: "S38-T1-A",
        environment: "local-python",
        description: "Demo: clasificar dos lecturas de wall y CPU y elegir el modelo de concurrencia para c-synth-1.",
        preamble:
          "En el lote de Red Andina (empresa ficticia), `c-synth-1` pasa por dos tramos: la normalización espera al proveedor simulado y las features calculan. Las lecturas ya están registradas, tomadas como en S37; esta demo las clasifica y solo entonces elige el modelo. Antes de leer la salida, predice qué pide cada tramo: 240 ms de wall con 12 de CPU, y 100 ms con 95. Predice también qué devuelve un tramo que nadie midió.",
        code: {
          language: 'python',
          title: "s38_t1_a_demo.py",
          code: `def measure_bound(wall_ms: float, cpu_ms: float) -> str:
    if wall_ms > cpu_ms * 2:
        return "io"
    if cpu_ms >= wall_ms * 0.8:
        return "cpu"
    return "mixed"

def pick(bound: str) -> str:
    return {
        "io": "async_or_threads",
        "cpu": "processes",
        "mixed": "batch_then_io",
    }.get(bound, "measure")

def elegir(lectura) -> str:
    if lectura is None:
        return "measure"
    return pick(measure_bound(*lectura))

print("normalizacion", elegir((240, 12)))
print("features", elegir((100, 95)))
print("sin_lectura", elegir(None))`,
          output: `normalizacion async_or_threads
features processes
sin_lectura measure`,
        },
        why:
          "En la normalización el wall es veinte veces el CPU: el tramo espera, y mientras un hilo espera otro puede avanzar. En las features el CPU cubre el 95 % del wall: el tramo calcula en Python, el GIL frena a los hilos y conviene un proceso. Sin lectura no hay con qué decidir, y por eso la función responde `measure` en vez de suponer. En We Do corriges un `pick` que ignora el bound.",
        retrospective:
          "Ya puedes defender la elección de procesos para las features con dos números. El error clásico es usar async en un tramo que solo calcula. En We Do corriges el mapa de bound a modelo y luego la función que etiqueta el bound.",
      },
      {
        demoId: "S38-T1-B-DEMO",
        subtopicId: "S38-T1-B",
        environment: "local-python",
        description: "Demo: comparar los bytes del registro completo y del compacto antes de enviarlos a otro proceso.",
        preamble:
          "Elegiste procesos para las features, y ahora cuenta lo que cruza de un proceso a otro: copiar el registro puede costar más que calcular con él. La demo mide en JSON el registro completo, con un email sintético, y el compacto, con `case_id` y `score`. Predice cuál pesa menos y qué campo sobra.",
        code: {
          language: 'python',
          title: "s38_t1_b_demo.py",
          code: `import json

def json_bytes(payload: dict) -> int:
    return len(json.dumps(payload).encode("utf-8"))

full = {"case_id": "c1", "email": "ana@example.pe", "score": 0.2}
compact = {campo: full[campo] for campo in ("case_id", "score")}
print("bytes", json_bytes(full), json_bytes(compact))
print("campos_de_mas", sorted(set(full) - set(compact)))
print("ok", json_bytes(compact) < json_bytes(full) and "email" not in compact)`,
          output: `bytes 58 31
campos_de_mas ['email']
ok True`,
        },
        why:
          "El worker usa `case_id` y `score`, así que el email viaja sin servir para nada. Quitarlo ahorra bytes y evita que la PII aparezca en la cola o en los logs del worker. La medida usa JSON; `ProcessPoolExecutor` serializa con `pickle`, y en la teoría viste que el compacto también gana ahí. En We Do serializas con JSON real en lugar de `str(dict)`.",
        retrospective:
          "El payload compacto gana en bytes y en privacidad. El error clásico es mandar el DataFrame completo o el email «por si acaso». Pregunta: si los dos pesaran lo mismo, ¿seguirías enviando el email? En We Do trabajas el JSON, la etiqueta del GIL y una preferencia medida.",
      },
      {
        demoId: "S38-T2-A-DEMO",
        subtopicId: "S38-T2-A",
        environment: "local-python",
        description: "Demo: Queue(maxsize) aplica backpressure y un token bucket niega el exceso de llamadas.",
        preamble:
          "El modelo ya está elegido, pero el productor todavía puede llenar la memoria si la cola no tiene tope. En esta demo una `Queue(maxsize=2)` rechaza el tercer `put_nowait` con `Full`, y un token bucket de 2 fichas niega la tercera llamada. El cubo va sin recarga para que la salida no dependa del reloj. Predice qué caso queda fuera y la lista de permisos.",
        code: {
          language: 'python',
          title: "s38_t2_a_demo.py",
          code: `from queue import Queue, Full

class TokenBucket:
    def __init__(self, rate: int):
        self.tokens = rate

    def allow(self) -> bool:
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

q: Queue[str] = Queue(maxsize=2)
enqueued, blocked = [], []
for cid in ("c-synth-1", "c2", "c3"):
    try:
        q.put_nowait(cid)
        enqueued.append(cid)
    except Full:
        blocked.append(cid)

b = TokenBucket(2)
print([b.allow() for _ in range(3)])
print("backpressure", blocked)
print("ok", blocked == ["c3"])`,
          output: `[True, True, False]
backpressure ['c3']
ok True`,
        },
        why:
          "`put_nowait` revisa y ocupa el lugar en una sola operación, así que la señal de rechazo es segura entre hilos; `full()` solo orienta. La cola protege la memoria del worker y el cubo protege al proveedor. Uno no reemplaza al otro: una cola corta no reduce las llamadas por segundo, y un cubo no limita cuántos casos esperan. En We Do reparas un cubo, una cola de 50 lugares y un envío que provoca el bloqueo del proveedor.",
        retrospective:
          "Backpressure y rate limit protegen a partes distintas: la memoria del worker y el proveedor. El error clásico es dejar la cola sin tope porque en las pruebas nunca se llenó. Pregunta: si el proveedor responde 429, ¿cuál de los dos límites ajustas?",
      },
      {
        demoId: "S38-T2-B-DEMO",
        subtopicId: "S38-T2-B",
        environment: "local-python",
        description: "Demo: timeout con latencia simulada y conexión cerrada en finally por los dos caminos.",
        preamble:
          "Con la cola acotada, una sola llamada sin límite todavía puede retener a un worker. En la demo el proveedor simulado tarda 300 ms y después 2500 ms, con un timeout de 1 s. Predice el estado de cada llamada, la acción que sigue y si la conexión queda cerrada en las dos.",
        code: {
          language: 'python',
          title: "s38_t2_b_demo.py",
          code: `class Conn:
    def __init__(self) -> None:
        self.closed = False

    def close(self) -> None:
        self.closed = True

def call_provider(conn: Conn, latency_ms: float, timeout_s: float = 1) -> tuple[str, str]:
    try:
        if latency_ms > timeout_s * 1000:
            raise TimeoutError(f"{latency_ms} ms")
        return "ok", "continue"
    except TimeoutError:
        return "timeout", "retry_or_dlq"
    finally:
        conn.close()

for latency_ms in (300, 2500):
    conn = Conn()
    print(latency_ms, call_provider(conn, latency_ms), "closed", conn.closed)`,
          output: `300 ('ok', 'continue') closed True
2500 ('timeout', 'retry_or_dlq') closed True`,
        },
        why:
          "El `finally` corre tanto si la función devuelve como si vence el plazo, así que la conexión se libera por los dos caminos. Un timeout suele ser pasajero, y por eso la acción es `retry_or_dlq`: en T4 decides cuántas veces reintentar. Aquí la latencia es un número y no se cancela nada; en la teoría viste cómo `asyncio.wait_for` cancela una tarea que de verdad espera. En We Do escribes la política, el cierre y la apertura del incidente.",
        retrospective:
          "Un límite de espera y un cierre garantizado son lo mínimo para llamar a un servicio externo. El error clásico es confiar en que el proveedor casi siempre responde. Pregunta: si `conn.close()` estuviera justo antes de `return \"ok\"`, ¿qué conexiones quedarían abiertas?",
      },
      {
        demoId: "S38-T3-A-DEMO",
        subtopicId: "S38-T3-A",
        environment: "local-python",
        description: "Demo: un evento scored por caso con su corr, una métrica con nombre y ningún email en el log.",
        preamble:
          "Cuando aparece un timeout, un `print` suelto no dice a qué caso le pasó. La demo emite un evento `scored` por caso, cada uno con su `corr` y una métrica de latencia con nombre. El registro de entrada trae un email sintético. Predice cuántos eventos quedan al filtrar por `corr-1` y si el email llega al log.",
        code: {
          language: 'python',
          title: "s38_t3_a_demo.py",
          code: `def emit_scored(caso: dict, corr: str, latency_ms: float) -> dict:
    return {
        "event": "scored",
        "case_id": caso["case_id"],
        "score": caso["score"],
        "corr": corr,
        "metric": {"name": "latency_ms", "value": latency_ms},
    }

ana = {"case_id": "c-synth-1", "email": "ana@example.pe", "score": 0.4}
luis = {"case_id": "c2", "email": "luis@example.pe", "score": 0.7}
eventos = [emit_scored(ana, "corr-1", 118), emit_scored(luis, "corr-2", 95)]

mios = [e for e in eventos if e["corr"] == "corr-1"]
print(len(mios), mios[0]["event"], mios[0]["case_id"])
print("metric", mios[0]["metric"]["name"], mios[0]["metric"]["value"])
print("email_en_log", any("@" in str(e) for e in eventos))`,
          output: `1 scored c-synth-1
metric latency_ms 118
email_en_log False`,
        },
        why:
          "El filtro por `corr-1` devuelve solo lo de `c-synth-1`, aunque los dos casos se procesaron a la vez. El evento copia `case_id` y `score` y deja fuera el email, y la última línea lo comprueba buscando una arroba en todo lo emitido. La métrica lleva la unidad en el nombre (`latency_ms`), así que se puede graficar sin adivinar. En We Do propagas el `corr`, detectas qué señal falta y redactas un email.",
        retrospective:
          "Con el `corr` reconstruyes el recorrido de un caso sin ver quién es el cliente. El error clásico es volcar el registro completo en el log «para depurar». Pregunta: si un servicio no propaga el `corr`, ¿qué tramo del recorrido pierdes?",
      },
      {
        demoId: "S38-T3-B-DEMO",
        subtopicId: "S38-T3-B",
        environment: "local-python",
        description: "Demo: dos semanas con el mismo p95, el error budget de cada una y un email redactado.",
        preamble:
          "El servicio promete p95 ≤ 200 ms y tasa de error ≤ 0.02. En la semana 1 hubo 10 fallos en 1000 solicitudes; en la semana 2 hubo 27, con el mismo p95 de 120 ms. Para cada semana, predice si el SLO se cumple, cuántos fallos quedan en el error budget y qué acción toca. Predice también cómo sale redactado `ana@example.pe`.",
        code: {
          language: 'python',
          title: "s38_t3_b_demo.py",
          code: `def redact(s: str) -> str:
    return s[:2] + "***" if len(s) > 2 else "***"

def slo_report(p95_ms: float, requests: int, failures: int) -> tuple:
    ok = p95_ms <= 200 and failures / requests <= 0.02
    quedan = round(requests * 0.02) - failures
    action = "ship_features" if ok and quedan > 0 else "freeze_nonurgent_deploys"
    return ok, quedan, action

print("semana 1", slo_report(120, 1000, 10))
print("semana 2", slo_report(120, 1000, 27))
print("redacted", redact("ana@example.pe"))`,
          output: `semana 1 (True, 10, 'ship_features')
semana 2 (False, -7, 'freeze_nonurgent_deploys')
redacted an***`,
        },
        why:
          "El SLO permite 20 fallos por cada 1000 solicitudes. La semana 1 gastó 10 y conserva la mitad del margen aunque el SLO se cumple, porque el presupuesto se gasta fallo a fallo. La semana 2 lo pasó por 7 y la acción cambia a congelar los despliegues no urgentes. El p95 fue bueno en las dos, así que mirarlo solo habría ocultado el problema. En We Do trabajas una máscara de teléfono, el SLO con dos SLI y el saldo agotado.",
        retrospective:
          "El error budget convierte el SLO en una decisión: lanzar o estabilizar. El error clásico es celebrar el p95 y no mirar la tasa de error. Pregunta: con 20 fallos exactos, ¿se cumple el SLO?, ¿y qué acción devuelve la función?",
      },
      {
        demoId: "S38-T4-A-DEMO",
        subtopicId: "S38-T4-A",
        environment: "local-python",
        description: "Demo: la idempotency key identifica la operación, el reintento no repite el efecto y resume_from avanza.",
        preamble:
          "Tras una caída a mitad del lote, el proceso nuevo no debe rehacer `features` si ya terminó. En la demo, `c1:features:v1` identifica la operación: el caso, el paso y la versión de la lógica. Un reintento del mismo paso usa la misma key. Predice qué devuelve la segunda llamada, cuántos efectos quedan y en qué paso retoma el proceso.",
        code: {
          language: 'python',
          title: "s38_t4_a_demo.py",
          code: `NEXT = {"features": "score", "score": "notify", "notify": "done"}
aplicadas: set[str] = set()
efectos: list[str] = []

def idem_key(case: str, step: str, ver: str) -> str:
    return f"{case}:{step}:{ver}"

def apply_once(case: str, step: str, ver: str) -> str:
    key = idem_key(case, step, ver)
    if key in aplicadas:
        return "repetida"
    aplicadas.add(key)
    efectos.append(key)
    return "aplicada"

def resume_from(last_done: str) -> str:
    return NEXT[last_done]

print("intento 1", apply_once("c1", "features", "v1"))
print("intento 2", apply_once("c1", "features", "v1"))
print("efectos", efectos)
print("resume_from", resume_from("features"))`,
          output: `intento 1 aplicada
intento 2 repetida
efectos ['c1:features:v1']
resume_from score`,
        },
        why:
          "La segunda llamada encuentra la key en `aplicadas` y no repite el efecto. Si la key llevara el número de intento, cada reintento parecería una operación nueva y duplicaría. La key es estable entre reintentos y cambia cuando subes la versión de la lógica, porque entonces quieres que el paso se ejecute de nuevo. Aquí el conjunto vive en memoria; en la teoría lo guarda quien aplica el efecto. En We Do defines los estados finales, la key con versión y el paso donde se retoma.",
        retrospective:
          "`last_done` nombra lo terminado y `resume_from`, lo que sigue. El error clásico es volver al inicio «por seguridad» y duplicar encolados y tickets. Pregunta: si `last_done` es `features`, ¿por qué `resume_from` no devuelve `features`?",
      },
      {
        demoId: "S38-T4-B-DEMO",
        subtopicId: "S38-T4-B",
        environment: "local-python",
        description: "Demo: backoff exponencial, tope de intentos, mensaje venenoso a la DLQ y consulta del runbook.",
        preamble:
          "Un fallo transitorio se reintenta con espera creciente; un mensaje venenoso no mejora con más intentos. La demo imprime la serie de esperas, la ruta de un fallo transitorio en los intentos 0 a 3 y la de un mensaje venenoso. Con un tope de 3, predice en qué intento el transitorio pasa a la DLQ. Predice también qué acción da el runbook para `worker_down` (proceso caído).",
        code: {
          language: 'python',
          title: "s38_t4_b_demo.py",
          code: `def backoff(attempt: int, base: float = 0.1) -> float:
    return base * (2 ** attempt)

def route(kind: str, attempt: int = 0, max_attempts: int = 3) -> str:
    if kind == "poison" or attempt >= max_attempts:
        return "dlq"
    return "retry"

RUNBOOK = {
    "provider_slow": {"check": "mira p95 y 429", "action": "escalate_provider"},
    "worker_down": {"check": "lee last_done", "action": "restart_worker"},
}

print("esperas", [round(backoff(i), 3) for i in range(3)])
print("transient", [route("transient", i) for i in range(4)])
print("poison", route("poison"))
print("worker_down", RUNBOOK["worker_down"]["action"])`,
          output: `esperas [0.1, 0.2, 0.4]
transient ['retry', 'retry', 'retry', 'dlq']
poison dlq
worker_down restart_worker`,
        },
        why:
          "La espera es base × 2 elevado al intento: 0.1, 0.2 y 0.4 s, para dar aire al proveedor. En el intento 3 se acaba el tope y el mensaje transitorio va a la DLQ, igual que el venenoso, que entra sin ningún reintento. El runbook es un dato que se consulta por síntoma y responde qué comprobar y qué hacer. En We Do trabajas la fórmula, las dos rutas, el replay de lo corregido y un runbook con tres síntomas.",
        retrospective:
          "Lo transitorio espera y lo venenoso se aparta. El error clásico es reinyectar la DLQ entera sin revisar la causa. Pregunta: ¿qué le pasa a un fallo transitorio si el tope baja a 1?",
      },
    ],
  },
  weDo: {
    intro: "Laboratorio de operación del triage: 24 retos sobre `c-synth-1` y los casos que lo acompañan, con datos CASO-LIM-038, sin red ni PII real.\n\nCada subtema tiene tres retos. **E1** repara un defecto, **E2** fija una regla con sus casos válidos e inválidos, y **E3** lleva el criterio a un incidente nuevo. La salida esperada incluye casos que una solución a medias no acierta.",
    steps: [
      {
        id: "S38-T1-A-E1",
        subtopicId: "S38-T1-A",
        kind: "guided",
        title: "CPU-bound pide processes, no async",
        preamble:
          "- **Contexto:** en `CASO-LIM-038-1A`, la lectura del tramo de features muestra wall ≈ CPU, y otro tramo salió `mixed`. El `pick` actual responde lo mismo para los dos.\n- **Meta:** implementar `pick(bound)` para que cada bound reciba su modelo.\n- **Éxito:** tres líneas: `cpu processes` · `mixed batch_then_io` · `ok True`.\n- **Límites:** no lances pools reales; usa un mapa de bound a modelo, no un texto fijo.",
        instruction:
          "1. Ejecuta el starter y observa que los dos bounds reciben la misma respuesta.\n2. Escribe el mapa: `io` → `async_or_threads`, `cpu` → `processes`, `mixed` → `batch_then_io`.\n3. Devuelve el modelo que corresponde al `bound` recibido.\n4. Comprueba que la última línea diga `ok True`.",
        hint: "Un tramo que calcula en Python choca con el GIL si usa hilos; piensa en qué modelo tiene un intérprete propio.",
        hints: [
          "Un tramo que calcula en Python choca con el GIL si usa hilos; piensa en qué modelo tiene un intérprete propio.",
          "Un diccionario con las tres claves y `.get(bound, \"measure\")` resuelve los casos y deja una salida para un bound desconocido.",
        ],
        edgeCases: ["bound mal etiquetado", "elegir async en un tramo que calcula", "tramo mixto"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "El proceso evita el GIL en las features de Python puro, y el tramo mixto se separa en lotes de cálculo y de espera. Una respuesta fija acierta un bound y falla en el otro, por eso el reto imprime los dos.",
        retrospective:
          "El mapa de bound a modelo es la primera decisión que anotas en el runbook del lote. El error clásico es usar async en un tramo de CPU. En E2, el tramo que espera red no debe pagar la copia de datos entre procesos.",
        starterCode: {
          language: 'python',
          title: "s38-t1-a-e1.py",
          code: `# CASO-LIM-038-1A — DEFECTO: responde lo mismo para cualquier bound
def pick(bound) -> str:
    return "async_or_threads"

for bound in ("cpu", "mixed"):
    print(bound, pick(bound))
print("ok", pick("cpu") == "processes" and pick("mixed") == "batch_then_io")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t1-a-e1.py",
          code: `def pick(bound) -> str:
    return {
        "io": "async_or_threads",
        "cpu": "processes",
        "mixed": "batch_then_io",
    }.get(bound, "measure")

for bound in ("cpu", "mixed"):
    print(bound, pick(bound))
print("ok", pick("cpu") == "processes" and pick("mixed") == "batch_then_io")
`,
          output: `cpu processes
mixed batch_then_io
ok True`,
        },
      },
      {
        id: "S38-T1-A-E2",
        subtopicId: "S38-T1-A",
        kind: "independent",
        title: "I/O-bound: async o threads, no processes",
        preamble:
          "- **Contexto:** el tramo de normalización de `CASO-LIM-038-1A2` espera al proveedor simulado (wall muy superior al CPU). Un copiar y pegar dejó todos los tramos en procesos, incluso uno que nadie midió.\n- **Meta:** que `pick` elija async o hilos para `io`, procesos para `cpu` y `measure` cuando no hay bound.\n- **Éxito:** cuatro líneas: `io async_or_threads` · `cpu processes` · `None measure` · `ok True`.\n- **Límites:** no lances procesos reales; un tramo sin medir no recibe un modelo por defecto.",
        instruction:
          "1. Ejecuta el starter: tres bounds distintos y una sola respuesta.\n2. Escribe el mapa de bound a modelo, también con `mixed`.\n3. Decide qué devuelve la función cuando `bound` es `None`.\n4. Comprueba la última línea.",
        hint: "Mientras un hilo espera la red, otro puede avanzar; un proceso agrega copia de datos sin acelerar la espera.",
        hints: [
          "Mientras un hilo espera la red, otro puede avanzar; un proceso agrega copia de datos sin acelerar la espera.",
          "`dict.get(clave, valor_por_defecto)` cubre el bound ausente sin otro `if`.",
        ],
        edgeCases: ["copia de datos innecesaria entre procesos", "tramo sin medir", "bound desconocido"],
        tests: "Salida exacta de cuatro líneas, sin red ni PII real.",
        feedback:
          "Async o hilos aprovechan la espera del proveedor; un proceso pagaría serialización sin acortar esa espera. El tramo sin lectura responde `measure`, porque elegir sin dato es la moda que la sección quiere evitar.",
        retrospective:
          "I/O y CPU no comparten modelo. Pregunta: ¿qué dos números le mostrarías a tu equipo para rechazar procesos en este tramo?",
        starterCode: {
          language: 'python',
          title: "s38-t1-a-e2.py",
          code: `# CASO-LIM-038-1A2 — DEFECTO: todo tramo termina en procesos
def pick(bound) -> str:
    return "processes"

for bound in ("io", "cpu", None):
    print(bound, pick(bound))
print("ok", pick("io") == "async_or_threads" and pick(None) == "measure")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t1-a-e2.py",
          code: `def pick(bound) -> str:
    return {
        "io": "async_or_threads",
        "cpu": "processes",
        "mixed": "batch_then_io",
    }.get(bound, "measure")

for bound in ("io", "cpu", None):
    print(bound, pick(bound))
print("ok", pick("io") == "async_or_threads" and pick(None) == "measure")
`,
          output: `io async_or_threads
cpu processes
None measure
ok True`,
        },
      },
      {
        id: "S38-T1-A-E3",
        subtopicId: "S38-T1-A",
        kind: "transfer",
        title: "Medir bound antes de elegir modelo",
        preamble:
          "- **Contexto:** en el incidente sintético `CASO-LIM-038-1A3` alguien eligió async para todo el lote sin mirar las lecturas. Tienes cuatro tramos medidos, dos de ellos justo en el borde de un umbral.\n- **Meta:** implementar `measure_bound(wall_ms, cpu_ms)` con los umbrales de la teoría.\n- **Éxito:** cinco líneas: `normalizacion async_or_threads` · `features processes` · `informe batch_then_io` · `export processes` · `ok True`.\n- **Límites:** `pick` ya es correcto, no lo cambies; no escribas el modelo de cada tramo a mano.",
        instruction:
          "1. Ejecuta el starter: los cuatro tramos salen como espera.\n2. Devuelve `io` si el wall supera el doble del CPU.\n3. Devuelve `cpu` si el CPU cubre al menos el 80 % del wall, y `mixed` en el resto.\n4. Revisa los bordes: 100/50 no supera el doble y 100/80 sí llega al 80 %.",
        hint: "Compara primero la espera (`wall_ms` contra el doble de `cpu_ms`) y después el cálculo.",
        hints: [
          "Compara primero la espera (`wall_ms` contra el doble de `cpu_ms`) y después el cálculo.",
          "«Supera» es `>` y «al menos» es `>=`; los tramos `informe` y `export` separan una comparación de la otra.",
        ],
        edgeCases: ["100/50 y 100/80 en el borde", "elegir async por moda", "tramo mixto"],
        tests: "Salida exacta de cinco líneas, sin red ni PII real.",
        feedback:
          "Con las lecturas, `features` pide procesos e `informe` queda como mixto. Los bordes importan porque `>` y `>=` clasifican distinto el mismo tramo, y el runbook tiene que decir cuál usaste.",
        retrospective:
          "Sin medición no hay elección que puedas defender, y el error clásico es etiquetar el bound por intuición. En T1-B mides lo que cuesta enviar cada caso a un proceso.",
        starterCode: {
          language: 'python',
          title: "s38-t1-a-e3.py",
          code: `# CASO-LIM-038-1A3 — DEFECTO: la etiqueta no depende de las lecturas
def measure_bound(wall_ms: float, cpu_ms: float) -> str:
    return "io"

def pick(bound) -> str:
    return {
        "io": "async_or_threads",
        "cpu": "processes",
        "mixed": "batch_then_io",
    }.get(bound, "measure")

LECTURAS = {
    "normalizacion": (240, 12),
    "features": (100, 95),
    "informe": (100, 50),
    "export": (100, 80),
}
modelos = {t: pick(measure_bound(w, c)) for t, (w, c) in LECTURAS.items()}
for tramo, modelo in modelos.items():
    print(tramo, modelo)
print("ok", modelos["features"] == "processes" and modelos["informe"] == "batch_then_io")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t1-a-e3.py",
          code: `def measure_bound(wall_ms: float, cpu_ms: float) -> str:
    if wall_ms > cpu_ms * 2:
        return "io"
    if cpu_ms >= wall_ms * 0.8:
        return "cpu"
    return "mixed"

def pick(bound: str) -> str:
    return {
        "io": "async_or_threads",
        "cpu": "processes",
        "mixed": "batch_then_io",
    }.get(bound, "measure")

LECTURAS = {
    "normalizacion": (240, 12),
    "features": (100, 95),
    "informe": (100, 50),
    "export": (100, 80),
}
modelos = {t: pick(measure_bound(w, c)) for t, (w, c) in LECTURAS.items()}
for tramo, modelo in modelos.items():
    print(tramo, modelo)
print("ok", modelos["features"] == "processes" and modelos["informe"] == "batch_then_io")
`,
          output: `normalizacion async_or_threads
features processes
informe batch_then_io
export processes
ok True`,
        },
      },
      {
        id: "S38-T1-B-E1",
        subtopicId: "S38-T1-B",
        kind: "guided",
        title: "Serializa IPC con JSON, no str(dict)",
        preamble:
          "- **Contexto:** el worker de `CASO-LIM-038-1B` recibe cada caso como texto JSON desde una cola, y el emisor lo escribe con `str(dict)`. El receptor no consigue leerlo.\n- **Meta:** que `to_blob(payload)` produzca bytes que el otro lado reconstruya igual.\n- **Éxito:** dos líneas: `8 True` · `29 True`.\n- **Límites:** no cambies `se_lee`, que hace de receptor; no armes el texto a mano.",
        instruction:
          "1. Ejecuta el starter y mira la segunda columna: el receptor no lee ningún payload.\n2. Serializa con la función de `json` que devuelve texto.\n3. Codifica ese texto en UTF-8.\n4. Comprueba que los dos payloads se leen de vuelta.",
        hint: "`str(dict)` escribe comillas simples y `True` con mayúscula; JSON exige comillas dobles y `true`.",
        hints: [
          "`str(dict)` escribe comillas simples y `True` con mayúscula; JSON exige comillas dobles y `true`.",
          "`json.dumps(payload)` devuelve el texto; `.encode(\"utf-8\")` lo pasa a bytes.",
        ],
        edgeCases: ["mismo largo y texto ilegible", "booleanos", "payload con PII"],
        tests: "Salida exacta de dos líneas, sin red ni PII real.",
        feedback:
          "En el primer payload los dos textos miden 8 bytes, y aun así uno no se puede leer. Que el tamaño coincida no prueba nada; la prueba es reconstruir el dato al otro lado.",
        retrospective:
          "El contrato entre dos programas es un formato que ambos leen, y la representación interna de Python no lo es. Pregunta: ¿por qué el payload con `True` delata el error aunque cambies las comillas a mano? En E2 etiquetas qué limita el GIL.",
        starterCode: {
          language: 'python',
          title: "s38-t1-b-e1.py",
          code: `# CASO-LIM-038-1B — DEFECTO: el receptor no puede leer estos bytes
import json

def to_blob(payload: dict) -> bytes:
    return str(payload).encode("utf-8")

def se_lee(blob: bytes, payload: dict) -> bool:
    try:
        return json.loads(blob) == payload
    except json.JSONDecodeError:
        return False

for payload in ({"x": 2}, {"case_id": "c1", "ok": True}):
    blob = to_blob(payload)
    print(len(blob), se_lee(blob, payload))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t1-b-e1.py",
          code: `import json

def to_blob(payload: dict) -> bytes:
    return json.dumps(payload).encode("utf-8")

def se_lee(blob: bytes, payload: dict) -> bool:
    try:
        return json.loads(blob) == payload
    except json.JSONDecodeError:
        return False

for payload in ({"x": 2}, {"case_id": "c1", "ok": True}):
    blob = to_blob(payload)
    print(len(blob), se_lee(blob, payload))
`,
          output: `8 True
29 True`,
        },
      },
      {
        id: "S38-T1-B-E2",
        subtopicId: "S38-T1-B",
        kind: "independent",
        title: "GIL limited en threads CPU",
        preamble:
          "- **Contexto:** el runbook del lote promete la misma aceleración para cualquier combinación de modelo y bound. En CPython no es así.\n- **Meta:** implementar `gil_status(model, bound)` con tres respuestas: `limited`, `released_while_waiting` y `bypassed`.\n- **Éxito:** cuatro líneas: `threads cpu limited` · `threads io released_while_waiting` · `processes cpu bypassed` · `ok True`.\n- **Límites:** no lances hilos reales; es una etiqueta para el runbook, no una medición.",
        instruction:
          "1. Ejecuta el starter y compara las tres filas.\n2. Con procesos, el GIL de uno no frena a los demás: `bypassed`.\n3. Con hilos que esperan I/O, el GIL se suelta durante la espera: `released_while_waiting`.\n4. Con hilos que calculan en Python, el paralelismo está limitado: `limited`.",
        hint: "Pregunta primero por el modelo y después por el bound.",
        hints: [
          "Pregunta primero por el modelo y después por el bound.",
          "`limited` depende de las dos cosas a la vez: hilos y cálculo en Python.",
        ],
        edgeCases: ["hilos que solo esperan", "procesos con payload grande"],
        tests: "Salida exacta de cuatro líneas, sin red ni PII real.",
        feedback:
          "La etiqueta evita prometer una aceleración que el lote no verá. Los hilos sirven cuando el tramo espera; con cálculo en Python, el GIL deja avanzar a uno a la vez.",
        retrospective:
          "`limited` no describe a los hilos en general, solo a los que calculan en Python. Pregunta: con las lecturas de T1-A, ¿qué etiqueta le toca a la normalización de `c-synth-1`? En E3 decides si el payload compacto justifica el proceso.",
        starterCode: {
          language: 'python',
          title: "s38-t1-b-e2.py",
          code: `# CASO-LIM-038-1B2 — DEFECTO: promete lo mismo en las tres filas
def gil_status(model: str, bound: str) -> str:
    return "unlimited"

casos = (("threads", "cpu"), ("threads", "io"), ("processes", "cpu"))
estados = [gil_status(model, bound) for model, bound in casos]
for (model, bound), estado in zip(casos, estados):
    print(model, bound, estado)
print("ok", estados == ["limited", "released_while_waiting", "bypassed"])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t1-b-e2.py",
          code: `def gil_status(model: str, bound: str) -> str:
    if model == "processes":
        return "bypassed"
    if bound == "io":
        return "released_while_waiting"
    return "limited"

casos = (("threads", "cpu"), ("threads", "io"), ("processes", "cpu"))
estados = [gil_status(model, bound) for model, bound in casos]
for (model, bound), estado in zip(casos, estados):
    print(model, bound, estado)
print("ok", estados == ["limited", "released_while_waiting", "bypassed"])
`,
          output: `threads cpu limited
threads io released_while_waiting
processes cpu bypassed
ok True`,
        },
      },
      {
        id: "S38-T1-B-E3",
        subtopicId: "S38-T1-B",
        kind: "transfer",
        title: "Prefiere compact_payload medido",
        preamble:
          "- **Contexto:** el lote envía el registro completo al pool de procesos, con un email sintético. El segundo caso ya venía sin campos de más.\n- **Meta:** medir los dos payloads en JSON y elegir `compact_payload` solo si pesa menos; si no, `full_record`.\n- **Éxito:** dos líneas: `58 31 compact_payload` · `31 31 full_record`.\n- **Límites:** no devuelvas una preferencia fija; no imprimas el email.",
        instruction:
          "1. Ejecuta el starter: los bytes salen en cero y la preferencia no cambia.\n2. Haz que `payload_bytes` mida el JSON en UTF-8.\n3. Haz que `choose` compare los dos tamaños.\n4. Revisa el segundo par: si pesan igual, no hay nada que recortar.",
        hint: "Reutiliza la serialización de E1 y mide su largo con `len`.",
        hints: [
          "Reutiliza la serialización de E1 y mide su largo con `len`.",
          "La condición es estricta: menor, no menor o igual.",
        ],
        edgeCases: ["los dos payloads pesan lo mismo", "email dentro de la cola"],
        tests: "Salida exacta de dos líneas, sin red ni PII real.",
        feedback:
          "En el primer caso, quitar el email baja de 58 a 31 bytes y saca la PII de la cola. En el segundo no hay ganancia, y una preferencia fija lo habría ocultado.",
        retrospective:
          "Medir primero también vale para los datos que mueves, no solo para el tiempo que tardas. El error clásico es enviar todo el registro «por si acaso», y en T2 acotas la cola que lo transporta.",
        starterCode: {
          language: 'python',
          title: "s38-t1-b-e3.py",
          code: `# CASO-LIM-038-1B3 — DEFECTO: elige sin medir
import json

def payload_bytes(payload: dict) -> int:
    return 0

def choose(full: dict, compact: dict) -> str:
    return "full_record"

PARES = [
    ({"case_id": "c1", "email": "ana@example.pe", "score": 0.2}, {"case_id": "c1", "score": 0.2}),
    ({"case_id": "c2", "score": 0.5}, {"case_id": "c2", "score": 0.5}),
]
for full, compact in PARES:
    print(payload_bytes(full), payload_bytes(compact), choose(full, compact))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t1-b-e3.py",
          code: `import json

def payload_bytes(payload: dict) -> int:
    return len(json.dumps(payload).encode("utf-8"))

def choose(full: dict, compact: dict) -> str:
    if payload_bytes(compact) < payload_bytes(full):
        return "compact_payload"
    return "full_record"

PARES = [
    ({"case_id": "c1", "email": "ana@example.pe", "score": 0.2}, {"case_id": "c1", "score": 0.2}),
    ({"case_id": "c2", "score": 0.5}, {"case_id": "c2", "score": 0.5}),
]
for full, compact in PARES:
    print(payload_bytes(full), payload_bytes(compact), choose(full, compact))
`,
          output: `58 31 compact_payload
31 31 full_record`,
        },
      },
      {
        id: "S38-T2-A-E1",
        subtopicId: "S38-T2-A",
        kind: "guided",
        title: "Token bucket: dos allows, tercero deny",
        preamble:
          "- **Contexto:** el lote lanza tres llamadas seguidas al proveedor simulado y su cubo tiene 2 fichas. El cubo actual nunca dice que no.\n- **Meta:** reparar `allow()` para que dos llamadas pasen y la tercera se niegue.\n- **Éxito:** cuatro líneas: `[True, True, False]` · `quedan 0` · `cubo_vacio False` · `ok True`.\n- **Límites:** no cambies el número de fichas; el cubo de este reto no se recarga.",
        instruction:
          "1. Ejecuta el starter y mira cuántas fichas quedan después de tres llamadas.\n2. Si queda al menos una ficha, gasta una y permite la llamada.\n3. Si no queda ninguna, niega la llamada sin tocar el contador.\n4. Comprueba que un cubo vacío niega desde la primera.",
        hint: "Consultar cuántas fichas hay no cambia cuántas hay; `allow()` tiene que modificar el estado.",
        hints: [
          "Consultar cuántas fichas hay no cambia cuántas hay; `allow()` tiene que modificar el estado.",
          "Resta una ficha dentro del `if`, antes de devolver `True`.",
        ],
        edgeCases: ["cubo vacío", "ráfaga mayor que la cuota"],
        tests: "Salida exacta de cuatro líneas, sin red ni PII real.",
        feedback:
          "Cada permiso gasta una ficha, así que la tercera llamada encuentra el cubo vacío. Subir el número de fichas haría pasar la prueba y dejaría al proveedor sin protección.",
        retrospective:
          "Un límite que no lleva la cuenta no limita. Pregunta: si en producción el cubo se recarga a 2 fichas por segundo, ¿cuándo pasaría la tercera llamada? En E2 acotas la cola del worker.",
        starterCode: {
          language: 'python',
          title: "s38-t2-a-e1.py",
          code: `# CASO-LIM-038-2A — DEFECTO: el cubo nunca se vacía
class TokenBucket:
    """Cubo sin recarga: reparte una cuota fija de fichas."""

    def __init__(self, rate: int):
        self.tokens = rate

    def allow(self) -> bool:
        return self.tokens >= 1

cubo = TokenBucket(2)
permisos = [cubo.allow() for _ in range(3)]
print(permisos)
print("quedan", cubo.tokens)
print("cubo_vacio", TokenBucket(0).allow())
print("ok", permisos == [True, True, False] and cubo.tokens == 0)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t2-a-e1.py",
          code: `class TokenBucket:
    """Cubo sin recarga: reparte una cuota fija de fichas."""

    def __init__(self, rate: int):
        self.tokens = rate

    def allow(self) -> bool:
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

cubo = TokenBucket(2)
permisos = [cubo.allow() for _ in range(3)]
print(permisos)
print("quedan", cubo.tokens)
print("cubo_vacio", TokenBucket(0).allow())
print("ok", permisos == [True, True, False] and cubo.tokens == 0)
`,
          output: `[True, True, False]
quedan 0
cubo_vacio False
ok True`,
        },
      },
      {
        id: "S38-T2-A-E2",
        subtopicId: "S38-T2-A",
        kind: "independent",
        title: "Cola maxsize=50 con backpressure",
        preamble:
          "- **Contexto:** un pico sintético envía 51 casos al worker de scoring, que solo debe guardar 50 en espera. La cola actual los acepta todos.\n- **Meta:** crear la cola con tope 50 y devolver `backpressure` para el caso que no entra.\n- **Éxito:** cuatro líneas: `enqueued 50` · `backpressure 1` · `maxsize 50` · `ok True`.\n- **Límites:** usa `put_nowait`; con `put` a secas el programa se quedaría esperando un lugar que nadie libera.",
        instruction:
          "1. Ejecuta el starter: `maxsize 0` significa cola sin tope.\n2. Crea la cola con `maxsize=50`.\n3. Vuelve a ejecutar: ahora `put_nowait` lanza una excepción con el caso 51.\n4. Captura `Full` y devuelve `backpressure`.",
        hint: "Son dos cambios: el tope de la cola y la respuesta cuando no hay lugar.",
        hints: [
          "Son dos cambios: el tope de la cola y la respuesta cuando no hay lugar.",
          "`try: q.put_nowait(cid)` con `except Full: return \"backpressure\"`.",
        ],
        edgeCases: ["caso 51", "`put` que se queda esperando", "cola sin tope"],
        tests: "Salida exacta de cuatro líneas, sin red ni PII real.",
        feedback:
          "El tope convierte un consumo de memoria sin límite en una señal que el productor puede atender. Capturar `Full` es la otra mitad: sin eso, el productor se cae con el primer rechazo.",
        retrospective:
          "Una cola sin tope funciona hasta el día del pico. Pregunta: con el caso rechazado, ¿esperas, lo descartas o lo mandas a una cola de excedentes, y dónde lo dejas escrito?",
        starterCode: {
          language: 'python',
          title: "s38-t2-a-e2.py",
          code: `# CASO-LIM-038-2A2 — DEFECTO: acepta cualquier cantidad de casos
from queue import Full, Queue

def encolar(q: Queue, cid: str) -> str:
    q.put_nowait(cid)
    return "enqueued"

q: Queue = Queue()

resultados = [encolar(q, f"c{i}") for i in range(51)]
print("enqueued", resultados.count("enqueued"))
print("backpressure", resultados.count("backpressure"))
print("maxsize", q.maxsize)
print("ok", resultados[-1] == "backpressure" and q.qsize() == 50)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t2-a-e2.py",
          code: `from queue import Full, Queue

def encolar(q: Queue, cid: str) -> str:
    try:
        q.put_nowait(cid)
    except Full:
        return "backpressure"
    return "enqueued"

q: Queue = Queue(maxsize=50)

resultados = [encolar(q, f"c{i}") for i in range(51)]
print("enqueued", resultados.count("enqueued"))
print("backpressure", resultados.count("backpressure"))
print("maxsize", q.maxsize)
print("ok", resultados[-1] == "backpressure" and q.qsize() == 50)
`,
          output: `enqueued 50
backpressure 1
maxsize 50
ok True`,
        },
      },
      {
        id: "S38-T2-A-E3",
        subtopicId: "S38-T2-A",
        kind: "transfer",
        title: "Rate limit evita ban del proveedor",
        preamble:
          "- **Contexto:** el proveedor simulado aplica un *ban*, el bloqueo de la cuenta, a quien pasa de 2 llamadas. El envío actual tiene un cubo a mano y no lo consulta.\n- **Meta:** que `enviar` llame solo con permiso del cubo y devuelva cuántas llamadas se negaron.\n- **Éxito:** dos líneas: `casos 5 llamadas 2 negadas 3 bloqueado False` · `casos 1 llamadas 1 negadas 0 bloqueado False`.\n- **Límites:** no subas el límite del proveedor ni las fichas; con un solo caso, la llamada tiene que salir.",
        instruction:
          "1. Ejecuta el starter: cinco llamadas y la cuenta bloqueada.\n2. Pregunta al cubo antes de cada llamada.\n3. Si el cubo niega, cuenta la negada y no llames.\n4. Comprueba el lote de un caso: debe salir una llamada y ninguna negada.",
        hint: "El permiso se pide antes de `proveedor.llamar()`, no después.",
        hints: [
          "El permiso se pide antes de `proveedor.llamar()`, no después.",
          "`if bucket.allow(): proveedor.llamar()` y, en el `else`, suma una negada.",
        ],
        edgeCases: ["lote de un solo caso", "429 repetidos", "cuota igual al límite"],
        tests: "Salida exacta de dos líneas, sin red ni PII real.",
        feedback:
          "Dos llamadas salen y tres quedan para después, con la cuenta activa. Un caso negado no se pierde: vuelve a la cola o espera, según la política que escribiste en E2.",
        retrospective:
          "El rate limit cuida al proveedor y también tu acceso a él. El error clásico es enviar sin freno «porque es una prueba». En T2-B, un proveedor lento retiene a los workers aunque la tasa esté bien.",
        starterCode: {
          language: 'python',
          title: "s38-t2-a-e3.py",
          code: `# CASO-LIM-038-2A3 — DEFECTO: el envío bloquea la cuenta
class TokenBucket:
    """Cubo sin recarga: reparte una cuota fija de fichas."""

    def __init__(self, rate: int):
        self.tokens = rate

    def allow(self) -> bool:
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

class Proveedor:
    """Bloquea la cuenta si recibe más llamadas que su límite."""

    def __init__(self, limite: int):
        self.limite = limite
        self.llamadas = 0

    def llamar(self) -> None:
        self.llamadas += 1

    def bloqueado(self) -> bool:
        return self.llamadas > self.limite

def enviar(n: int, bucket: TokenBucket, proveedor: Proveedor) -> int:
    negadas = 0
    for _ in range(n):
        proveedor.llamar()
    return negadas

for n in (5, 1):
    p = Proveedor(limite=2)
    negadas = enviar(n, TokenBucket(2), p)
    print("casos", n, "llamadas", p.llamadas, "negadas", negadas, "bloqueado", p.bloqueado())
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t2-a-e3.py",
          code: `class TokenBucket:
    """Cubo sin recarga: reparte una cuota fija de fichas."""

    def __init__(self, rate: int):
        self.tokens = rate

    def allow(self) -> bool:
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

class Proveedor:
    """Bloquea la cuenta si recibe más llamadas que su límite."""

    def __init__(self, limite: int):
        self.limite = limite
        self.llamadas = 0

    def llamar(self) -> None:
        self.llamadas += 1

    def bloqueado(self) -> bool:
        return self.llamadas > self.limite

def enviar(n: int, bucket: TokenBucket, proveedor: Proveedor) -> int:
    negadas = 0
    for _ in range(n):
        if bucket.allow():
            proveedor.llamar()
        else:
            negadas += 1
    return negadas

for n in (5, 1):
    p = Proveedor(limite=2)
    negadas = enviar(n, TokenBucket(2), p)
    print("casos", n, "llamadas", p.llamadas, "negadas", negadas, "bloqueado", p.bloqueado())
`,
          output: `casos 5 llamadas 2 negadas 3 bloqueado False
casos 1 llamadas 1 negadas 0 bloqueado False`,
        },
      },
      {
        id: "S38-T2-B-E1",
        subtopicId: "S38-T2-B",
        kind: "guided",
        title: "Timeout con on_fail retry_or_dlq",
        preamble:
          "- **Contexto:** el proveedor de direcciones de `c-synth-1` tardó 8000, 5000 y 3000 ms en tres llamadas. La política actual no fija límite y las da todas por buenas.\n- **Meta:** que `fetch_policy` devuelva `status`, `seconds` y `on_fail` según el límite de 5 s.\n- **Éxito:** tres líneas: `8000 timeout 5 retry_or_dlq` · `5000 ok 5 retry_or_dlq` · `3000 ok 5 retry_or_dlq`.\n- **Límites:** es una simulación: no uses `sleep` ni hilos; una latencia igual al límite todavía es `ok`.",
        instruction:
          "1. Ejecuta el starter: `seconds 0` es una espera sin límite declarado.\n2. Compara la latencia con el límite en la misma unidad.\n3. Devuelve `timeout` si lo supera y `ok` si no.\n4. Incluye el límite recibido y la acción `retry_or_dlq` en la política.",
        hint: "Los dos valores están en unidades distintas: uno en milisegundos y otro en segundos. Llévalos a la misma antes de compararlos.",
        hints: [
          "Los dos valores están en unidades distintas: uno en milisegundos y otro en segundos. Llévalos a la misma antes de compararlos.",
          "`latency_ms > timeout_s * 1000` decide el estado; `on_fail` es la misma en las tres filas porque describe qué hacer si falla.",
        ],
        edgeCases: ["latencia igual al límite", "milisegundos contra segundos"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "La fila de 3000 ms descubre una política que responde `timeout` siempre, y la de 5000 ms, una comparación con `>=`. Con `seconds 0` y `status ok`, una espera sin fin pasaba por éxito.",
        retrospective:
          "Un timeout sin acción siguiente deja el caso en el aire, y uno que compara milisegundos con segundos vence casi siempre. En E2 cierras la conexión también cuando la llamada falla.",
        starterCode: {
          language: 'python',
          title: "s38-t2-b-e1.py",
          code: `# CASO-LIM-038-2B — DEFECTO: ninguna latencia vence
def fetch_policy(latency_ms: float, timeout_s: float) -> dict:
    return {"seconds": 0, "on_fail": "ignore", "status": "ok"}

for latency_ms in (8000, 5000, 3000):
    pol = fetch_policy(latency_ms, timeout_s=5)
    print(latency_ms, pol["status"], pol["seconds"], pol["on_fail"])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t2-b-e1.py",
          code: `def fetch_policy(latency_ms: float, timeout_s: float) -> dict:
    vencio = latency_ms > timeout_s * 1000
    return {
        "seconds": timeout_s,
        "on_fail": "retry_or_dlq",
        "status": "timeout" if vencio else "ok",
    }

for latency_ms in (8000, 5000, 3000):
    pol = fetch_policy(latency_ms, timeout_s=5)
    print(latency_ms, pol["status"], pol["seconds"], pol["on_fail"])
`,
          output: `8000 timeout 5 retry_or_dlq
5000 ok 5 retry_or_dlq
3000 ok 5 retry_or_dlq`,
        },
      },
      {
        id: "S38-T2-B-E2",
        subtopicId: "S38-T2-B",
        kind: "independent",
        title: "Cierra la conn en finally",
        preamble:
          "- **Contexto:** bajo carga, el worker de scoring se queda sin conexiones. `fetch` las cierra solo cuando la llamada sale bien.\n- **Meta:** que la conexión se cierre exactamente una vez en los tres casos: éxito, timeout y un error que `fetch` no captura.\n- **Éxito:** tres líneas: `ok cierres 1` · `timeout cierres 1` · `error inesperado cierres 1`.\n- **Límites:** no agregues otro `except`; el `ValueError` debe seguir llegando a quien llamó.",
        instruction:
          "1. Ejecuta el starter y cuenta los cierres de cada caso.\n2. Mueve el cierre al bloque que corre siempre.\n3. Quita el cierre que quedó en el camino de éxito.\n4. Comprueba que las tres filas digan `cierres 1`.",
        hint: "Un cierre en el `except` cubre el timeout y deja fuera el error que nadie esperaba.",
        hints: [
          "Un cierre en el `except` cubre el timeout y deja fuera el error que nadie esperaba.",
          "`finally` corre después del `return`, del `except` y también cuando la excepción sigue hacia afuera.",
        ],
        edgeCases: ["error no capturado", "doble cierre"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "`finally` cubre los tres caminos con una sola línea. Con el cierre repartido entre `try` y `except`, el `JSON roto` dejaba una conexión abierta por cada caso malo.",
        retrospective:
          "Cerrar en `finally`, o usar un context manager con `with`, evita la fuga que solo aparece bajo carga. Pregunta: ¿qué líneas de este `fetch` desaparecen si `Conn` se abre con `with`?",
        starterCode: {
          language: 'python',
          title: "s38-t2-b-e2.py",
          code: `# CASO-LIM-038-2B2 — DEFECTO: quedan conexiones abiertas
class Conn:
    def __init__(self) -> None:
        self.cierres = 0

    def close(self) -> None:
        self.cierres += 1

def fetch(conn: Conn, error) -> str:
    try:
        if error is not None:
            raise error
        conn.close()
        return "ok"
    except TimeoutError:
        return "timeout"

def intentar(error) -> None:
    conn = Conn()
    try:
        resultado = fetch(conn, error)
    except ValueError:
        resultado = "error inesperado"
    print(resultado, "cierres", conn.cierres)

intentar(None)
intentar(TimeoutError("proveedor lento"))
intentar(ValueError("JSON roto"))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t2-b-e2.py",
          code: `class Conn:
    def __init__(self) -> None:
        self.cierres = 0

    def close(self) -> None:
        self.cierres += 1

def fetch(conn: Conn, error) -> str:
    try:
        if error is not None:
            raise error
        return "ok"
    except TimeoutError:
        return "timeout"
    finally:
        conn.close()

def intentar(error) -> None:
    conn = Conn()
    try:
        resultado = fetch(conn, error)
    except ValueError:
        resultado = "error inesperado"
    print(resultado, "cierres", conn.cierres)

intentar(None)
intentar(TimeoutError("proveedor lento"))
intentar(ValueError("JSON roto"))
`,
          output: `ok cierres 1
timeout cierres 1
error inesperado cierres 1`,
        },
      },
      {
        id: "S38-T2-B-E3",
        subtopicId: "S38-T2-B",
        kind: "transfer",
        title: "Incidente de timeout abre el runbook",
        preamble:
          "- **Contexto:** de tres llamadas de `CASO-LIM-038-2B3`, una superó su límite, otra corrió sin límite (`timeout_s=0`) y la tercera fue normal. La alarma actual no abre el runbook en ninguna.\n- **Meta:** corregir `needs_incident` y `action_for` para que las dos primeras abran el runbook y la tercera siga.\n- **Éxito:** tres líneas: `5000 1.0 incident True action open_runbook` · `5000 0 incident True action open_runbook` · `200 1.0 incident False action continue`.\n- **Límites:** un `timeout_s` de cero o negativo cuenta como incidente: nadie puso límite a esa espera.",
        instruction:
          "1. Ejecuta el starter y mira la segunda fila: 5000 ms sin límite y ningún incidente.\n2. Corrige la rama de `timeout_s <= 0`.\n3. Haz que `action_for` devuelva `open_runbook` si hay incidente y `continue` si no.\n4. Comprueba que la llamada de 200 ms no abre nada.",
        hint: "La falta de límite es el problema más grave de los tres, no el más leve.",
        hints: [
          "La falta de límite es el problema más grave de los tres, no el más leve.",
          "`action_for` recibe un booleano: usa los dos valores posibles, no uno solo.",
        ],
        edgeCases: ["`timeout_s=0`", "llamada normal que no debe alertar"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "La segunda fila es la que importa: sin límite no hay forma de decir que la espera venció, así que la ausencia de límite ya es el incidente. La tercera evita una alarma que suena siempre, que el equipo termina ignorando.",
        retrospective:
          "Una alarma útil distingue los tres casos. El error clásico es tratar la falta de límite como si todo estuviera bien. En T3, el on-call necesita saber a qué caso le pasó.",
        starterCode: {
          language: 'python',
          title: "s38-t2-b-e3.py",
          code: `# CASO-LIM-038-2B3 — DEFECTO: ninguna llamada abre el runbook
def needs_incident(latency_ms: float, timeout_s: float) -> bool:
    if timeout_s <= 0:
        return False
    return latency_ms > timeout_s * 1000

def action_for(hit: bool) -> str:
    return "ignore"

for latency_ms, timeout_s in ((5000, 1.0), (5000, 0), (200, 1.0)):
    hit = needs_incident(latency_ms, timeout_s)
    print(latency_ms, timeout_s, "incident", hit, "action", action_for(hit))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t2-b-e3.py",
          code: `def needs_incident(latency_ms: float, timeout_s: float) -> bool:
    if timeout_s <= 0:
        return True  # nadie puso límite a esta espera
    return latency_ms > timeout_s * 1000

def action_for(hit: bool) -> str:
    return "open_runbook" if hit else "continue"

for latency_ms, timeout_s in ((5000, 1.0), (5000, 0), (200, 1.0)):
    hit = needs_incident(latency_ms, timeout_s)
    print(latency_ms, timeout_s, "incident", hit, "action", action_for(hit))
`,
          output: `5000 1.0 incident True action open_runbook
5000 0 incident True action open_runbook
200 1.0 incident False action continue`,
        },
      },
      {
        id: "S38-T3-A-E1",
        subtopicId: "S38-T3-A",
        kind: "guided",
        title: "Evento scored con correlation_id",
        preamble:
          "- **Contexto:** dos casos llegan a `scored` a la vez, cada uno con su `corr`. Al filtrar por `corr`, el on-call no encuentra ninguno.\n- **Meta:** que `emit_scored` propague el `corr` que recibe.\n- **Éxito:** tres líneas: `corr-1 ['c-synth-1']` · `corr-2 ['c2']` · `ok True`.\n- **Límites:** no escribas un valor fijo: hay dos casos y cada uno conserva el suyo.",
        instruction:
          "1. Ejecuta el starter: los dos filtros salen vacíos.\n2. Revisa qué hace la función con el parámetro `corr`.\n3. Copia el valor recibido en el evento.\n4. Comprueba que cada `corr` devuelve su propio caso.",
        hint: "El parámetro llega bien; el problema está en lo que se guarda en el diccionario.",
        hints: [
          "El parámetro llega bien; el problema está en lo que se guarda en el diccionario.",
          "`\"corr\": corr` propaga el valor; un texto fijo acertaría un solo caso.",
        ],
        edgeCases: ["`corr` ausente", "dos casos a la vez"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "Cada `corr` devuelve su caso porque la función copia lo que recibe. Con un valor fijo, uno de los dos filtros habría mezclado los casos y el otro habría quedado vacío.",
        retrospective:
          "Propagar es copiar el identificador en cada señal, sin inventarlo de nuevo. El error clásico es registrar solo `case_id` y perder el hilo al pasar a otro servicio. En E2 revisas qué señales tiene encendidas un servicio.",
        starterCode: {
          language: 'python',
          title: "s38-t3-a-e1.py",
          code: `# CASO-LIM-038-3A — DEFECTO: los filtros por corr salen vacíos
def emit_scored(case_id: str, corr: str, score: float) -> dict:
    return {"event": "scored", "case_id": case_id, "corr": None, "score": score}

eventos = [
    emit_scored("c-synth-1", "corr-1", 0.4),
    emit_scored("c2", "corr-2", 0.7),
]
for corr in ("corr-1", "corr-2"):
    print(corr, [ev["case_id"] for ev in eventos if ev["corr"] == corr])
print("ok", all(ev["corr"] for ev in eventos))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t3-a-e1.py",
          code: `def emit_scored(case_id: str, corr: str, score: float) -> dict:
    return {"event": "scored", "case_id": case_id, "corr": corr, "score": score}

eventos = [
    emit_scored("c-synth-1", "corr-1", 0.4),
    emit_scored("c2", "corr-2", 0.7),
]
for corr in ("corr-1", "corr-2"):
    print(corr, [ev["case_id"] for ev in eventos if ev["corr"] == corr])
print("ok", all(ev["corr"] for ev in eventos))
`,
          output: `corr-1 ['c-synth-1']
corr-2 ['c2']
ok True`,
        },
      },
      {
        id: "S38-T3-A-E2",
        subtopicId: "S38-T3-A",
        kind: "independent",
        title: "Tres pilares activos de o11y",
        preamble:
          "- **Contexto:** el informe dice que `scoring` y `notify` solo tienen logs. `scoring` tiene las tres señales y a `notify` le faltan las trazas.\n- **Meta:** que `active_pillars` devuelva, en el orden de `ORDER`, las señales encendidas de cada servicio.\n- **Éxito:** dos líneas: `scoring ['logs', 'metrics', 'traces'] faltan []` · `notify ['logs', 'metrics'] faltan ['traces']`.\n- **Límites:** no devuelvas la lista completa sin mirar `signals`; no edites los servicios.",
        instruction:
          "1. Ejecuta el starter y compara el informe con el diccionario `servicios`.\n2. Quita la condición que deja pasar solo los logs.\n3. Conserva el recorrido por `ORDER`, para que el orden no cambie.\n4. Comprueba que a `notify` le falte exactamente una señal.",
        hint: "La condición debe depender de `signals`, no del nombre de la señal.",
        hints: [
          "La condición debe depender de `signals`, no del nombre de la señal.",
          "`[k for k in ORDER if signals.get(k)]`.",
        ],
        edgeCases: ["servicio con una señal apagada", "clave ausente en `signals`"],
        tests: "Salida exacta de dos líneas, sin red ni PII real.",
        feedback:
          "`scoring` queda completo y `notify` muestra lo que le falta. Sin trazas en `notify`, puedes ver que la cola crece y no puedes decir en qué paso se demoró un caso.",
        retrospective:
          "Los logs dicen qué pasó, las métricas cuánto y las trazas dónde. Pregunta: con métricas y sin trazas, ¿qué parte de un incidente de `c-synth-1` no puedes responder?",
        starterCode: {
          language: 'python',
          title: "s38-t3-a-e2.py",
          code: `# CASO-LIM-038-3A2 — DEFECTO: el informe no coincide con los servicios
ORDER = ("logs", "metrics", "traces")

def active_pillars(signals: dict) -> list:
    return [k for k in ORDER if k == "logs" and signals.get(k)]

servicios = {
    "scoring": {"logs": True, "metrics": True, "traces": True},
    "notify": {"logs": True, "metrics": True, "traces": False},
}
for nombre, signals in servicios.items():
    activos = active_pillars(signals)
    print(nombre, activos, "faltan", [k for k in ORDER if k not in activos])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t3-a-e2.py",
          code: `ORDER = ("logs", "metrics", "traces")

def active_pillars(signals: dict) -> list:
    return [k for k in ORDER if signals.get(k)]

servicios = {
    "scoring": {"logs": True, "metrics": True, "traces": True},
    "notify": {"logs": True, "metrics": True, "traces": False},
}
for nombre, signals in servicios.items():
    activos = active_pillars(signals)
    print(nombre, activos, "faltan", [k for k in ORDER if k not in activos])
`,
          output: `scoring ['logs', 'metrics', 'traces'] faltan []
notify ['logs', 'metrics'] faltan ['traces']`,
        },
      },
      {
        id: "S38-T3-A-E3",
        subtopicId: "S38-T3-A",
        kind: "transfer",
        title: "pii_raw False y email redactado",
        preamble:
          "- **Contexto:** el log del pipeline lleva emails completos. Son sintéticos, pero el mismo código recibirá datos reales en CP-N3-C.\n- **Meta:** que `redact` deje las dos primeras letras y `***`, y que un texto de dos caracteres o menos salga como `***`.\n- **Éxito:** tres líneas: `an*** pii_raw False` · `lu*** pii_raw False` · `*** pii_raw False`.\n- **Límites:** no toques el `case_id`, que el on-call necesita; `pii_raw` se calcula buscando el email en el evento.",
        instruction:
          "1. Ejecuta el starter: `pii_raw True` en las tres filas.\n2. Conserva los dos primeros caracteres y agrega `***`.\n3. Trata aparte el texto corto: dos letras de dos son el dato completo.\n4. Comprueba que las tres filas digan `pii_raw False`.",
        hint: "Un corte `s[:2]` toma las dos primeras letras.",
        hints: [
          "Un corte `s[:2]` toma las dos primeras letras.",
          "`s[:2] + \"***\" if len(s) > 2 else \"***\"`.",
        ],
        edgeCases: ["texto de dos caracteres", "PII en un log compartido"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "La última columna busca el email original dentro del evento, así que solo dice `False` cuando la máscara funciona. El texto corto muestra por qué una máscara necesita una longitud mínima.",
        retrospective:
          "La redacción se decide antes de escribir el log, porque después ya hay copias. Pregunta: ¿por qué el `case_id` sintético no se enmascara igual que el email? En T3-B redactas un teléfono y evalúas un SLO.",
        starterCode: {
          language: 'python',
          title: "s38-t3-a-e3.py",
          code: `# CASO-LIM-038-3A3 — DEFECTO: el email llega completo al log
def redact(s: str) -> str:
    return s

def safe_event(case_id: str, email: str) -> dict:
    return {"case_id": case_id, "email": redact(email)}

for email in ("ana@example.pe", "luis@example.pe", "x@"):
    ev = safe_event("c-synth-1", email)
    print(ev["email"], "pii_raw", email in str(ev))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t3-a-e3.py",
          code: `def redact(s: str) -> str:
    return s[:2] + "***" if len(s) > 2 else "***"

def safe_event(case_id: str, email: str) -> dict:
    return {"case_id": case_id, "email": redact(email)}

for email in ("ana@example.pe", "luis@example.pe", "x@"):
    ev = safe_event("c-synth-1", email)
    print(ev["email"], "pii_raw", email in str(ev))
`,
          output: `an*** pii_raw False
lu*** pii_raw False
*** pii_raw False`,
        },
      },
      {
        id: "S38-T3-B-E1",
        subtopicId: "S38-T3-B",
        kind: "guided",
        title: "Redacta teléfono sintético en logs",
        preamble:
          "- **Contexto:** un log de operación muestra el teléfono sintético completo. El on-call trabaja con `case_id` y `corr`, así que no lo necesita.\n- **Meta:** que `mask(phone)` deje dos dígitos al inicio y dos al final, con `****` en medio.\n- **Éxito:** tres líneas: `90****01 pii False` · `90****23 pii False` · `**** pii False`.\n- **Límites:** un número de cuatro dígitos o menos sale como `****`, porque dos y dos lo mostrarían entero.",
        instruction:
          "1. Ejecuta el starter: `pii True` en las tres filas.\n2. Toma los dos primeros y los dos últimos caracteres.\n3. Pon `****` entre ambos.\n4. Agrega el caso corto antes de cortar.",
        hint: "`phone[:2]` y `phone[-2:]` toman los extremos.",
        hints: [
          "`phone[:2]` y `phone[-2:]` toman los extremos.",
          "Comprueba `len(phone) <= 4` antes de armar la máscara.",
        ],
        edgeCases: ["número corto", "dos números distintos"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "Los dos primeros números salen distintos, así que la máscara depende del dato y no de un texto fijo. Con `9001`, el corte sin control habría escrito los cuatro dígitos alrededor de los asteriscos.",
        retrospective:
          "Una máscara se revisa con el dato más corto que puede llegar. El error clásico es registrar el número completo «solo un rato» para depurar. En E2 evalúas p95 y tasa de error juntos.",
        starterCode: {
          language: 'python',
          title: "s38-t3-b-e1.py",
          code: `# CASO-LIM-038-3B — DEFECTO: el teléfono sale completo en el log
def mask(phone: str) -> str:
    return phone

for phone in ("90000001", "90000023", "9001"):
    visto = mask(phone)
    print(visto, "pii", phone in visto)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t3-b-e1.py",
          code: `def mask(phone: str) -> str:
    if len(phone) <= 4:
        return "****"
    return phone[:2] + "****" + phone[-2:]

for phone in ("90000001", "90000023", "9001"):
    visto = mask(phone)
    print(visto, "pii", phone in visto)
`,
          output: `90****01 pii False
90****23 pii False
**** pii False`,
        },
      },
      {
        id: "S38-T3-B-E2",
        subtopicId: "S38-T3-B",
        kind: "independent",
        title: "SLO multi-SLI: p95 y error_rate",
        preamble:
          "- **Contexto:** el tablero del servicio de triage marca en rojo un periodo sano y en verde uno lento. Compara un solo SLI y lo hace al revés.\n- **Meta:** que `slo_ok` sea `True` solo cuando p95 y tasa de error respetan su límite.\n- **Éxito:** cuatro líneas: `ambos_bien True` · `muchos_errores False` · `lento False` · `en_el_limite True`.\n- **Límites:** los valores iguales al límite cumplen; no cambies el SLO.",
        instruction:
          "1. Ejecuta el starter y compara cada fila con el SLO de 200 ms y 0.02.\n2. Corrige el sentido de la comparación del p95.\n3. Agrega la tasa de error con la misma regla.\n4. Une las dos condiciones de modo que ambas sean necesarias.",
        hint: "«Respeta el límite» es menor o igual.",
        hints: [
          "«Respeta el límite» es menor o igual.",
          "Si una sola condición basta para dar `True`, una de las filas del medio saldrá mal.",
        ],
        edgeCases: ["errores altos con p95 bueno", "valores en el límite"],
        tests: "Salida exacta de cuatro líneas, sin red ni PII real.",
        feedback:
          "Cada fila cubre un fallo posible: `muchos_errores` descubre el SLI olvidado, `lento` el otro, y `en_el_limite` un `<` donde va `<=`. Con una sola fila sana, cualquiera de esas versiones habría parecido correcta.",
        retrospective:
          "Un SLO con dos SLI se cumple cuando se cumplen los dos. Pregunta: con p95 de 100 ms y tasa de error 0.05, ¿qué le dirías a quien celebra la latencia? En E3 mides cuánto margen queda.",
        starterCode: {
          language: 'python',
          title: "s38-t3-b-e2.py",
          code: `# CASO-LIM-038-3B2 — DEFECTO: el tablero contradice al SLO
slo = {"p95_ms": 200, "error_rate": 0.02}

def slo_ok(sli: dict, slo: dict) -> bool:
    return sli["p95_ms"] > slo["p95_ms"]

print("ambos_bien", slo_ok({"p95_ms": 100, "error_rate": 0.01}, slo))
print("muchos_errores", slo_ok({"p95_ms": 100, "error_rate": 0.05}, slo))
print("lento", slo_ok({"p95_ms": 250, "error_rate": 0.01}, slo))
print("en_el_limite", slo_ok({"p95_ms": 200, "error_rate": 0.02}, slo))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t3-b-e2.py",
          code: `slo = {"p95_ms": 200, "error_rate": 0.02}

def slo_ok(sli: dict, slo: dict) -> bool:
    return sli["p95_ms"] <= slo["p95_ms"] and sli["error_rate"] <= slo["error_rate"]

print("ambos_bien", slo_ok({"p95_ms": 100, "error_rate": 0.01}, slo))
print("muchos_errores", slo_ok({"p95_ms": 100, "error_rate": 0.05}, slo))
print("lento", slo_ok({"p95_ms": 250, "error_rate": 0.01}, slo))
print("en_el_limite", slo_ok({"p95_ms": 200, "error_rate": 0.02}, slo))
`,
          output: `ambos_bien True
muchos_errores False
lento False
en_el_limite True`,
        },
      },
      {
        id: "S38-T3-B-E3",
        subtopicId: "S38-T3-B",
        kind: "transfer",
        title: "Error budget agotado: freeze deploys",
        preamble:
          "- **Contexto:** el servicio de scoring promete una tasa de error ≤ 0.02 y atendió 1000 solicitudes por periodo. Hubo periodos con 10, 20 y 27 fallos, y el equipo lanzó features en los tres.\n- **Meta:** calcular los fallos que quedan en el error budget y decidir `ship_features` o `freeze_nonurgent_deploys`.\n- **Éxito:** tres líneas: `10 quedan 10 ship_features` · `20 quedan 0 freeze_nonurgent_deploys` · `27 quedan -7 freeze_nonurgent_deploys`.\n- **Límites:** el saldo puede ser negativo; congelar corresponde cuando no queda margen.",
        instruction:
          "1. Ejecuta el starter: el saldo no cambia con los fallos.\n2. Calcula el presupuesto: solicitudes por tasa permitida, redondeado a entero.\n3. Resta los fallos ocurridos.\n4. Congela cuando el saldo sea cero o menor.",
        hint: "El presupuesto de 1000 solicitudes con 0.02 es de 20 fallos.",
        hints: [
          "El presupuesto de 1000 solicitudes con 0.02 es de 20 fallos.",
          "`round(requests * allowed_rate) - failures` da el saldo; compáralo con `<= 0`, no con `== 0`.",
        ],
        edgeCases: ["saldo cero", "saldo negativo"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "Con 10 fallos queda la mitad del margen y se puede lanzar. Con 20 se agotó y con 27 está sobregirado en 7: una condición `== 0` habría congelado el segundo periodo y lanzado features en el peor de los tres.",
        retrospective:
          "El error budget pone un número a la discusión entre lanzar y estabilizar. El error clásico es mirarlo solo cuando el SLO ya se rompió. En T4 el workflow necesita checkpoint e idempotencia para retomar sin duplicar.",
        starterCode: {
          language: 'python',
          title: "s38-t3-b-e3.py",
          code: `# CASO-LIM-038-3B3 — DEFECTO: lanza features con cualquier saldo
def budget_remaining(requests: int, failures: int, allowed_rate: float) -> int:
    return 0

def budget_action(remaining: int) -> str:
    return "ship_features"

for failures in (10, 20, 27):
    quedan = budget_remaining(1000, failures, 0.02)
    print(failures, "quedan", quedan, budget_action(quedan))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t3-b-e3.py",
          code: `def budget_remaining(requests: int, failures: int, allowed_rate: float) -> int:
    return round(requests * allowed_rate) - failures

def budget_action(remaining: int) -> str:
    return "freeze_nonurgent_deploys" if remaining <= 0 else "ship_features"

for failures in (10, 20, 27):
    quedan = budget_remaining(1000, failures, 0.02)
    print(failures, "quedan", quedan, budget_action(quedan))
`,
          output: `10 quedan 10 ship_features
20 quedan 0 freeze_nonurgent_deploys
27 quedan -7 freeze_nonurgent_deploys`,
        },
      },
      {
        id: "S38-T4-A-E1",
        subtopicId: "S38-T4-A",
        kind: "guided",
        title: "Cuatro estados; failed es terminal",
        preamble:
          "- **Contexto:** un caso agotó sus reintentos y el workflow no tiene cómo decirlo: queda en `running` para siempre y nadie lo revisa.\n- **Meta:** completar los cuatro estados, en el orden `pending`, `running`, `done`, `failed`, y decir cuáles son finales.\n- **Éxito:** tres líneas: `['pending', 'running', 'done', 'failed']` · `terminales ['done', 'failed']` · `ok True`.\n- **Límites:** un estado final (terminal) es uno del que el caso ya no sale por su cuenta; `pending` y `running` no lo son.",
        instruction:
          "1. Ejecuta el starter y busca el estado que falta.\n2. Agrégalo al final de la lista.\n3. Haz que `is_terminal` reconozca los dos finales.\n4. Comprueba que la lista de terminales no incluya estados en curso.",
        hint: "Un caso termina bien o termina mal; los otros dos estados todavía avanzan.",
        hints: [
          "Un caso termina bien o termina mal; los otros dos estados todavía avanzan.",
          "`status in (\"done\", \"failed\")`.",
        ],
        edgeCases: ["caso en `running` para siempre", "marcar `pending` como final"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "`failed` dice que el caso terminó mal y espera una decisión, que en T4-B es la DLQ. Los reintentos ocurren antes, mientras el caso está en `running`.",
        retrospective:
          "Un error sin estado propio se confunde con trabajo en curso, y nadie lo busca. Pregunta: ¿qué consulta harías cada mañana si tuvieras el estado `failed`? En E2 das una clave estable a cada operación, para que un reintento no la duplique.",
        starterCode: {
          language: 'python',
          title: "s38-t4-a-e1.py",
          code: `# CASO-LIM-038-4A — DEFECTO: un caso que falla no tiene dónde terminar
WORKFLOW_STATES = ["pending", "running", "done"]

def is_terminal(status: str) -> bool:
    return status == "done"

terminales = [s for s in WORKFLOW_STATES if is_terminal(s)]
print(WORKFLOW_STATES)
print("terminales", terminales)
print("ok", terminales == ["done", "failed"])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t4-a-e1.py",
          code: `WORKFLOW_STATES = ["pending", "running", "done", "failed"]

def is_terminal(status: str) -> bool:
    return status in ("done", "failed")

terminales = [s for s in WORKFLOW_STATES if is_terminal(s)]
print(WORKFLOW_STATES)
print("terminales", terminales)
print("ok", terminales == ["done", "failed"])
`,
          output: `['pending', 'running', 'done', 'failed']
terminales ['done', 'failed']
ok True`,
        },
      },
      {
        id: "S38-T4-A-E2",
        subtopicId: "S38-T4-A",
        kind: "independent",
        title: "Idempotency key case:step:ver",
        preamble:
          "- **Contexto:** ayer `features` corrió con la lógica v2. Hoy se desplegó la v3 y el worker se salta el paso, porque cree que ya lo hizo.\n- **Meta:** que `idem_key` distinga la versión de la lógica y siga reconociendo un reintento de la misma versión.\n- **Éxito:** tres líneas: `c-synth-1:features:v3` · `se_salta_v3 False` · `reintento_repetido True`.\n- **Límites:** la key no lleva número de intento ni hora: tiene que salir igual en cada reintento.",
        instruction:
          "1. Ejecuta el starter: `se_salta_v3 True` es el problema.\n2. Agrega la versión a la clave, con el formato `case:step:ver`.\n3. Comprueba que la v3 ya no se confunde con la v2.\n4. Comprueba que el reintento de la v3 sí se reconoce como repetido.",
        hint: "Dos operaciones distintas necesitan claves distintas; dos intentos de la misma, la misma clave.",
        hints: [
          "Dos operaciones distintas necesitan claves distintas; dos intentos de la misma, la misma clave.",
          "Usa los tres parámetros de la función, separados por `:`.",
        ],
        edgeCases: ["cambio de versión", "reintento de la misma versión"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "Sin versión, la v3 encuentra la key de la v2 y el recálculo no ocurre. Con versión, la primera corrida de la v3 se ejecuta y su reintento se reconoce como repetido.",
        retrospective:
          "La key describe qué se hace, sobre qué caso y con qué lógica. Pregunta: si `notify` llevara la versión y la subieras, ¿qué recibiría el cliente? En E3 eliges el paso donde se retoma.",
        starterCode: {
          language: 'python',
          title: "s38-t4-a-e2.py",
          code: `# CASO-LIM-038-4A2 — DEFECTO: la lógica nueva no se ejecuta
def idem_key(case: str, step: str, ver: str) -> str:
    return f"{case}:{step}"

aplicadas = {idem_key("c-synth-1", "features", "v2")}  # la corrida de ayer
key = idem_key("c-synth-1", "features", "v3")
print(key)
print("se_salta_v3", key in aplicadas)
aplicadas.add(key)
reintento = idem_key("c-synth-1", "features", "v3")
print("reintento_repetido", reintento in aplicadas)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t4-a-e2.py",
          code: `def idem_key(case: str, step: str, ver: str) -> str:
    return f"{case}:{step}:{ver}"

aplicadas = {idem_key("c-synth-1", "features", "v2")}  # la corrida de ayer
key = idem_key("c-synth-1", "features", "v3")
print(key)
print("se_salta_v3", key in aplicadas)
aplicadas.add(key)
reintento = idem_key("c-synth-1", "features", "v3")
print("reintento_repetido", reintento in aplicadas)
`,
          output: `c-synth-1:features:v3
se_salta_v3 False
reintento_repetido True`,
        },
      },
      {
        id: "S38-T4-A-E3",
        subtopicId: "S38-T4-A",
        kind: "transfer",
        title: "Resume al siguiente, no al intake",
        preamble:
          "- **Contexto:** tres casos quedaron a medias tras una caída: `c1` terminó `features`, `c2` terminó `score` y `c3` no terminó ningún paso. El worker nuevo los manda a todos al inicio.\n- **Meta:** que `resume_from(state)` devuelva el paso siguiente al último terminado, o `intake` si no hay ninguno.\n- **Éxito:** tres líneas: `c1 score` · `c2 notify` · `c3 intake`.\n- **Límites:** no devuelvas `last_done`, que ya está hecho; no escribas el paso de cada caso a mano.",
        instruction:
          "1. Ejecuta el starter: `c1` y `c2` repetirían trabajo terminado.\n2. Busca el paso siguiente en `NEXT`.\n3. Atiende aparte el caso sin ningún paso terminado.\n4. Comprueba los tres casos.",
        hint: "`NEXT` va del paso terminado al paso que sigue.",
        hints: [
          "`NEXT` va del paso terminado al paso que sigue.",
          "Si `state[\"last_done\"] is None`, el caso empieza en `intake`; si no, `NEXT[state[\"last_done\"]]`.",
        ],
        edgeCases: ["caso sin pasos terminados", "repetir un paso `done`"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "`c1` sigue en `score`, `c2` en `notify` y `c3` empieza en `intake`. Mandar todo al inicio repite trabajo caro y, si algún efecto no tiene key, lo duplica.",
        retrospective:
          "`last_done` mira hacia atrás y `resume_from` hacia adelante; el error clásico es volver al inicio «por seguridad». En T4-B decides qué pasa cuando un paso falla una y otra vez.",
        starterCode: {
          language: 'python',
          title: "s38-t4-a-e3.py",
          code: `# CASO-LIM-038-4A3 — DEFECTO: todos los casos vuelven a empezar
NEXT = {"intake": "features", "features": "score", "score": "notify", "notify": "done"}

def resume_from(state: dict) -> str:
    return "intake"

estados = [
    {"case": "c1", "last_done": "features"},
    {"case": "c2", "last_done": "score"},
    {"case": "c3", "last_done": None},
]
for state in estados:
    print(state["case"], resume_from(state))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t4-a-e3.py",
          code: `NEXT = {"intake": "features", "features": "score", "score": "notify", "notify": "done"}

def resume_from(state: dict) -> str:
    if state["last_done"] is None:
        return "intake"
    return NEXT[state["last_done"]]

estados = [
    {"case": "c1", "last_done": "features"},
    {"case": "c2", "last_done": "score"},
    {"case": "c3", "last_done": None},
]
for state in estados:
    print(state["case"], resume_from(state))
`,
          output: `c1 score
c2 notify
c3 intake`,
        },
      },
      {
        id: "S38-T4-B-E1",
        subtopicId: "S38-T4-B",
        kind: "guided",
        title: "Backoff exponencial, no lineal",
        preamble:
          "- **Contexto:** los reintentos contra el proveedor simulado salen casi seguidos: la espera crece de a poco y el intento 0 ni siquiera espera.\n- **Meta:** que `backoff(attempt, base)` duplique la espera en cada intento, desde `base` en el intento 0.\n- **Éxito:** tres líneas: `[0.1, 0.2, 0.4, 0.8]` · `base 0.5, attempt 2: 2.0` · `ok True`.\n- **Límites:** sin jitter en este reto, para que la salida sea exacta; los intentos se numeran desde 0.",
        instruction:
          "1. Ejecuta el starter y mira la primera espera de la serie.\n2. Cambia el factor: en vez del número de intento, una potencia de 2.\n3. Comprueba la serie `0.1, 0.2, 0.4, 0.8`.\n4. Comprueba que `base` también cambia el resultado.",
        hint: "Fórmula didáctica: base * 2**attempt.",
        hints: [
          "Fórmula didáctica: base * 2**attempt.",
          "`2 ** 0` vale 1, así que el intento 0 espera exactamente `base`.",
        ],
        edgeCases: ["intento 0", "otra base"],
        tests: "Salida exacta de tres líneas, sin red ni PII real.",
        feedback:
          "La espera se duplica y el proveedor gana tiempo en cada vuelta. Con la fórmula lineal, el primer reintento salía sin pausa, justo cuando el proveedor estaba peor.",
        retrospective:
          "Lineal y exponencial empiezan parecido y se separan pronto. Pregunta: con base 0.1, ¿cuánto espera el intento 6 en cada fórmula? En E2 decides qué fallos no merecen otro intento.",
        starterCode: {
          language: 'python',
          title: "s38-t4-b-e1.py",
          code: `# CASO-LIM-038-4B — DEFECTO: el primer reintento sale sin espera
def backoff(attempt: int, base: float = 0.1) -> float:
    return base * attempt

serie = [round(backoff(i), 3) for i in range(4)]
print(serie)
print("base 0.5, attempt 2:", backoff(2, base=0.5))
print("ok", serie[3] == 0.8)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t4-b-e1.py",
          code: `def backoff(attempt: int, base: float = 0.1) -> float:
    return base * (2 ** attempt)

serie = [round(backoff(i), 3) for i in range(4)]
print(serie)
print("base 0.5, attempt 2:", backoff(2, base=0.5))
print("ok", serie[3] == 0.8)
`,
          output: `[0.1, 0.2, 0.4, 0.8]
base 0.5, attempt 2: 2.0
ok True`,
        },
      },
      {
        id: "S38-T4-B-E2",
        subtopicId: "S38-T4-B",
        kind: "independent",
        title: "Poison va a DLQ, no retry forever",
        preamble:
          "- **Contexto:** un payload malformado lleva horas reintentándose y ocupa la cola. Además, alguien reinyectó la DLQ entera y el veneno volvió.\n- **Meta:** que `route` envíe a la DLQ lo venenoso y lo que agotó el tope, y que `replay` devuelva solo lo corregido.\n- **Éxito:** cuatro líneas: `poison dlq` · `transient 0 retry` · `transient 3 dlq` · `replay ['c7']`.\n- **Límites:** un fallo transitorio en su primer intento sí se reintenta; no borres mensajes de la DLQ.",
        instruction:
          "1. Ejecuta el starter: las tres rutas son iguales.\n2. Envía a `dlq` si el mensaje es `poison`.\n3. Envía también a `dlq` si `attempt` llegó a `max_attempts`; si no, `retry`.\n4. Filtra la DLQ con el conjunto `corregidos`.",
        hint: "Hay dos motivos para ir a la DLQ y un solo motivo para reintentar.",
        hints: [
          "Hay dos motivos para ir a la DLQ y un solo motivo para reintentar.",
          "`[m for m in dlq if m in corregidos]` conserva el orden y deja el resto donde estaba.",
        ],
        edgeCases: ["tope alcanzado", "replay de un mensaje sin corregir"],
        tests: "Salida exacta de cuatro líneas, sin red ni PII real.",
        feedback:
          "El venenoso va directo, el transitorio tiene su oportunidad y el que llega al tope se aparta. El replay trae de vuelta `c7`, cuya causa ya se corrigió, y deja los otros en la DLQ.",
        retrospective:
          "La DLQ guarda mensajes para que alguien los mire, no para olvidarlos. Pregunta: ¿qué comprobarías antes de agregar `c5` a `corregidos`? En E3 escribes lo que el on-call lee a las tres de la mañana.",
        starterCode: {
          language: 'python',
          title: "s38-t4-b-e2.py",
          code: `# CASO-LIM-038-4B2 — DEFECTO: el veneno nunca sale de la cola
def route(kind: str, attempt: int, max_attempts: int = 3) -> str:
    return "retry"

def replay(dlq: list, corregidos: set) -> list:
    return list(dlq)

print("poison", route("poison", attempt=0))
print("transient 0", route("transient", attempt=0))
print("transient 3", route("transient", attempt=3))
print("replay", replay(["c5", "c7", "c9"], corregidos={"c7"}))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t4-b-e2.py",
          code: `def route(kind: str, attempt: int, max_attempts: int = 3) -> str:
    if kind == "poison" or attempt >= max_attempts:
        return "dlq"
    return "retry"

def replay(dlq: list, corregidos: set) -> list:
    return [m for m in dlq if m in corregidos]

print("poison", route("poison", attempt=0))
print("transient 0", route("transient", attempt=0))
print("transient 3", route("transient", attempt=3))
print("replay", replay(["c5", "c7", "c9"], corregidos={"c7"}))
`,
          output: `poison dlq
transient 0 retry
transient 3 dlq
replay ['c7']`,
        },
      },
      {
        id: "S38-T4-B-E3",
        subtopicId: "S38-T4-B",
        kind: "transfer",
        title: "Runbook on-call con restart_worker",
        preamble:
          "- **Contexto:** el simulacro de `c-synth-1` prueba tres síntomas: proveedor lento, proceso caído y un lote que hay que reejecutar. El runbook está vacío y todo termina en `escalate`, llamar a otra persona.\n- **Meta:** escribir una entrada por síntoma con `check` (qué comprobar) y `action` (`escalate_provider`, `restart_worker` o `replay_batch`).\n- **Éxito:** cinco líneas: `incompletos []` · `provider_slow escalate_provider` · `worker_down restart_worker` · `rerun_needed replay_batch` · `disk_full escalate`.\n- **Límites:** `disk_full` queda sin entrada a propósito, para ver qué pasa con un síntoma desconocido.",
        instruction:
          "1. Ejecuta el starter: los tres síntomas aparecen como incompletos.\n2. Escribe la entrada de `provider_slow` con su comprobación y su acción.\n3. Haz lo mismo con `worker_down` y `rerun_needed`.\n4. Comprueba que `incompletos` quede vacío.",
        hint: "Cada valor del runbook es un diccionario con las claves `check` y `action`.",
        hints: [
          "Cada valor del runbook es un diccionario con las claves `check` y `action`.",
          "Para `worker_down`, la comprobación útil es leer `last_done` antes de reiniciar; la acción es `restart_worker`.",
        ],
        edgeCases: ["síntoma sin entrada", "entrada sin comprobación"],
        tests: "Salida exacta de cinco líneas, sin red ni PII real.",
        feedback:
          "Cada síntoma lleva a una comprobación y una acción distintas, y lo desconocido se escala. Sin la comprobación, el on-call reiniciaría el worker sin saber en qué paso quedó.",
        retrospective:
          "Un runbook se escribe con calma para leerlo sin ella. El error clásico es confiar en que alguien recuerda el incidente anterior. En el You Do unes las cuatro partes y pruebas que una caída no cambia el resultado.",
        starterCode: {
          language: 'python',
          title: "s38-t4-b-e3.py",
          code: `# CASO-LIM-038-4B3 — DEFECTO: el on-call no tiene a dónde mirar
SINTOMAS = ("provider_slow", "worker_down", "rerun_needed")

runbook: dict = {}

def incompletos(runbook: dict) -> list:
    return [s for s in SINTOMAS if not {"check", "action"} <= set(runbook.get(s, {}))]

def action_for(runbook: dict, sintoma: str) -> str:
    return runbook.get(sintoma, {}).get("action", "escalate")

print("incompletos", incompletos(runbook))
for sintoma in SINTOMAS:
    print(sintoma, action_for(runbook, sintoma))
print("disk_full", action_for(runbook, "disk_full"))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s38-t4-b-e3.py",
          code: `SINTOMAS = ("provider_slow", "worker_down", "rerun_needed")

runbook = {
    "provider_slow": {"check": "p95 y respuestas 429", "action": "escalate_provider"},
    "worker_down": {"check": "last_done del checkpoint", "action": "restart_worker"},
    "rerun_needed": {"check": "keys ya aplicadas", "action": "replay_batch"},
}

def incompletos(runbook: dict) -> list:
    return [s for s in SINTOMAS if not {"check", "action"} <= set(runbook.get(s, {}))]

def action_for(runbook: dict, sintoma: str) -> str:
    return runbook.get(sintoma, {}).get("action", "escalate")

print("incompletos", incompletos(runbook))
for sintoma in SINTOMAS:
    print(sintoma, action_for(runbook, sintoma))
print("disk_full", action_for(runbook, "disk_full"))
`,
          output: `incompletos []
provider_slow escalate_provider
worker_down restart_worker
rerun_needed replay_batch
disk_full escalate`,
        },
      },
    ],
  },
  youDo: {
    title: "Pipeline reanudable con trace y runbook (CP-N3-C operación)",
    context:
      "Construyes un worker sintético que sobrevive a una caída. El starter ya simula una corrida seguida y otra que cae después de aplicar el efecto de `score`. Tu trabajo es que las dos terminen con los mismos efectos, y completar los límites, el SLO y el runbook alrededor. Integra lo que viste con `c-synth-1` en T1 a T4, solo con datos CASO-LIM-038, sin PII real ni servicios externos.",
    retrospective:
      "Antes de darlo por terminado, responde tres preguntas. (1) ¿Qué comprobación falla si la key lleva el número de intento, y cuál si `guardar` no escribe nada? (2) ¿Qué cambiarías con una red real: timeouts, jitter, dónde se recuerdan las keys? (3) Escribe en el README una frase con tu resultado, por ejemplo «mismos cuatro efectos tras una caída en `score`», que puedas explicar en 30 segundos cuando S39 revise CP-N3-C.",
    objectives: [
      "Elegir la concurrencia con el bound medido y acotarla con cola y timeout",
      "Conservar un `corr` por caso, redactar PII y evaluar el SLO con su error budget",
      "Guardar el checkpoint en disco y usar una key por operación",
      "Escribir el runbook de los tres fallos y ensayar uno",
    ],
    requirements: [
      "`mismos_efectos True` y `retoma_en_score True` en la salida del programa",
      "Ninguna línea `PENDIENTE`: bound, cola, timeout, SLO y runbook responden `True` o el modelo esperado",
      "`case_id` y `corr` en cada evento del log, y el email solo redactado",
      "Runbook con `check` y `action` para proveedor lento, proceso caído y reejecución",
      "README en español con las dos lecturas (wall y CPU) que justifican el modelo elegido",
      "Un simulacro escrito: qué síntoma ensayaste, qué paso del runbook usaste y qué le faltaba",
    ],
    starterCode: `# Workflow resiliente CASO-LIM-038. Completa las funciones marcadas TODO.
import json
import os
import tempfile
from pathlib import Path
from queue import Full, Queue

NEXT = {"intake": "features", "features": "score", "score": "notify", "notify": "done"}
SLO = {"p95_ms": 200, "error_rate": 0.02}
SINTOMAS = ("provider_slow", "worker_down", "rerun_needed")

class Receptor:
    """Servicio externo simulado: aplica cada key una sola vez."""

    def __init__(self) -> None:
        self.efectos: dict = {}

    def aplicar(self, key: str, step: str) -> None:
        if key not in self.efectos:
            self.efectos[key] = step

def redact(s: str) -> str:
    return s[:2] + "***" if len(s) > 2 else "***"

# --- 1. Concurrencia y límites ---
def measure_bound(wall_ms: float, cpu_ms: float) -> str:
    raise NotImplementedError("TODO: io, cpu o mixed según las dos lecturas")

def pick(bound: str) -> str:
    raise NotImplementedError("TODO: modelo de concurrencia para cada bound")

def encolar(q: Queue, case_id: str) -> str:
    raise NotImplementedError("TODO: enqueued o backpressure, con put_nowait")

def fetch_policy(latency_ms: float, timeout_s: float) -> dict:
    raise NotImplementedError("TODO: status, seconds y on_fail")

# --- 2. Observabilidad ---
def slo_status(p95_ms: float, requests: int, failures: int) -> dict:
    raise NotImplementedError("TODO: slo_ok y quedan (error budget)")

# --- 3. Estado, checkpoint e idempotencia ---
def idem_key(case_id: str, step: str, ver: str, intento: int) -> str:
    # TODO: la key debe identificar la operación
    return f"{case_id}:{step}:{ver}:{intento}"

def guardar(ruta: Path, cp: dict) -> None:
    pass  # TODO: JSON a un temporal y os.replace, como en S08

def leer(ruta: Path, case_id: str) -> dict:
    # TODO: si el archivo existe, devuelve lo que guardaste
    return {"case_id": case_id, "last_done": None}

def procesar(ruta: Path, receptor: Receptor, log: list, intento: int, cae_en: str = "") -> list:
    """Avanza c-synth-1 desde su checkpoint. Con cae_en, muere antes de guardar ese paso."""
    cp = leer(ruta, "c-synth-1")
    step = NEXT[cp["last_done"]] if cp["last_done"] else "intake"
    hechos = []
    while step != "done":
        receptor.aplicar(idem_key(cp["case_id"], step, "v1", intento), step)
        log.append({"event": step, "case_id": cp["case_id"], "corr": "corr-038",
                    "email": redact("ana@example.pe")})
        hechos.append(step)
        if step == cae_en:
            return hechos
        cp["last_done"] = step
        guardar(ruta, cp)
        step = NEXT[step]
    return hechos

# --- 4. Operación ---
def runbook() -> dict:
    raise NotImplementedError("TODO: check y action para cada síntoma")

# --- Comprobaciones ---
def comparar_con_caida() -> tuple[bool, bool]:
    """Una corrida sin caídas contra otra que cae en score y se reanuda."""
    with tempfile.TemporaryDirectory() as carpeta:
        seguida, cortada, log = Receptor(), Receptor(), []
        procesar(Path(carpeta) / "a.json", seguida, log, intento=1)
        procesar(Path(carpeta) / "b.json", cortada, log, intento=1, cae_en="score")
        segundo = procesar(Path(carpeta) / "b.json", cortada, log, intento=2)
    mismos_efectos = list(seguida.efectos.values()) == list(cortada.efectos.values())
    return mismos_efectos, segundo == ["score", "notify"]

def cola_ok() -> bool:
    q: Queue = Queue(maxsize=2)
    return [encolar(q, c) for c in ("c1", "c2", "c3")] == ["enqueued", "enqueued", "backpressure"]

def revisar(nombre: str, prueba) -> None:
    try:
        print(nombre, prueba())
    except NotImplementedError as pendiente:
        print(nombre, "PENDIENTE", pendiente)

if __name__ == "__main__":
    revisar("bound", lambda: [pick(measure_bound(240, 12)), pick(measure_bound(100, 95))])
    revisar("cola", cola_ok)
    revisar("timeout", lambda: [fetch_policy(ms, 1)["status"] for ms in (2500, 1000)] == ["timeout", "ok"])
    revisar("slo", lambda: slo_status(120, 1000, 27) == {"slo_ok": False, "quedan": -7})
    revisar("runbook", lambda: all(runbook().get(s, {}).get(k) for s in SINTOMAS for k in ("check", "action")))
    mismos_efectos, retoma = comparar_con_caida()
    print("mismos_efectos", mismos_efectos)
    print("retoma_en_score", retoma)
`,
    portfolioNote:
      "Es la parte de operación de CP-N3-C. Guarda en el portafolio la salida del programa antes y después de completar el paso 3: el cambio de `False` a `True` es la evidencia de idempotencia. Si quieres ir más lejos, detén el proceso de verdad con Ctrl+C entre dos pasos y vuelve a lanzarlo sobre el mismo archivo. Para eso cambia la carpeta temporal por una fija y guarda también en disco las keys del `Receptor`, porque en memoria se pierden al cerrar el programa.",
    rubric: [
      { criterion: "Recuperación: mismos efectos tras la caída y reanudación en el paso siguiente", weight: "25%" },
      { criterion: "Límites de carga: bound justificado con dos lecturas, cola con maxsize y timeout con acción", weight: "20%" },
      { criterion: "Observabilidad: corr en cada evento, SLO con dos SLI y error budget", weight: "15%" },
      { criterion: "Privacidad: ninguna PII en claro ni secretos en código, log o README", weight: "10%" },
      { criterion: "Runbook con comprobación y acción por síntoma, y un simulacro documentado", weight: "15%" },
      { criterion: "Casos de borde probados: reintento, cola llena, latencia igual al límite y saldo cero", weight: "10%" },
      { criterion: "Código legible y README en español claro", weight: "5%" },
    ],
  },
  selfCheck: {
    questions: [
      {
        question: "Para CPU bound en CPython suele preferirse:",
        options: ["Más threads, uno por cada núcleo", "Procesos, uno por cada núcleo", "Async, con una corrutina por tarea", "Una cola con maxsize más grande"],
        correctIndex: 1,
        explanation: "El GIL limita el paralelismo CPU multi-thread; processes (con costo de IPC) son la opción habitual para features densas.",
      },
      {
        question: "Backpressure evita:",
        options: ["Que los tests de carga tarden demasiado en CI", "Que un proveedor lento supere su timeout", "Que un paso se repita después de un reinicio", "Colas sin tope que agotan la memoria"],
        correctIndex: 3,
        explanation: "Una cola con maxsize acota memoria y fuerza al productor a esperar o rechazar bajo pico.",
      },
      {
        question: "Idempotencia permite:",
        options: ["Reejecutar sin side effects duplicados", "Reintentar sin límite, porque cada reintento deja el sistema en un estado nuevo", "Prescindir de la DLQ, porque ningún mensaje vuelve a fallar", "Omitir el correlation_id, porque la clave ya identifica el caso"],
        correctIndex: 0,
        explanation: "Con idempotency keys, reintentar un paso done no duplica enqueues ni notificaciones.",
      },
      {
        question: "En logs de prod debes:",
        options: ["Guardar la PII completa, con acceso solo para el equipo", "Registrar el payload completo de cada caso para poder depurar después", "Redactar PII y correlacionar", "Quitar también el case_id, aunque sea sintético"],
        correctIndex: 2,
        explanation: "Redacción + correlation_id permiten diagnosticar sin exponer identidad; case_id sintético es aceptable.",
      },
      {
        question: "Un proveedor sin timeout en el worker suele causar:",
        options: ["Errores 5xx inmediatos que el reintento resuelve", "Workers colgados y cola bloqueada", "Efectos duplicados, aunque haya una clave de idempotencia", "Más uso de CPU, porque el worker espera calculando"],
        correctIndex: 1,
        explanation: "Sin timeout un fetch lento satura el pool; es el incidente clásico de operación del batch.",
      },
      {
        question: "Cuando el error budget se agota, la política operativa suele:",
        options: ["Relajar el SLO hasta el próximo trimestre, para recuperar margen", "Seguir publicando mejoras, porque el margen se renueva cada mes", "Subir el número de reintentos hasta que baje la tasa de error", "Priorizar estabilidad (p. ej. pausar deploys no urgentes) y remediación"],
        correctIndex: 3,
        explanation: "El error budget convierte el SLO en decisión: al agotarse, se prioriza estabilidad sobre features.",
      },
      {
        question: "Un mensaje que falla siempre de forma no transitoria debe ir a:",
        options: ["DLQ con replay controlado", "Una cola de reintentos con espera creciente hasta que el mensaje pase", "Logs con PII completa", "Proceso sin timeout"],
        correctIndex: 0,
        explanation: "La DLQ aísla veneno; el replay se hace caso a caso tras inspección, no en bucle ciego.",
      },
      {
        question: "Antes de elegir threads, processes o async, la disciplina correcta es:",
        options: ["Adoptar el framework de moda del equipo", "Lanzar cientos de procesos por defecto", "Medir el bottleneck (wall vs. CPU) del path caliente y documentar el bound", "Desactivar timeouts para maximizar throughput"],
        correctIndex: 2,
        explanation: "S37 y S38 comparten la regla: medir primero. La elección de concurrencia se justifica con bound observado, no con preferencia de API.",
      },
      {
        question: "Tras un checkpoint con last_done='features', al reiniciar el worker resume_from debe ser:",
        options: ["features (rehacer el paso por seguridad)", "score (siguiente paso pendiente según el mapa del workflow)", "intake (siempre desde el inicio del batch)", "None (el checkpoint se borra al reiniciar y el caso queda cerrado)"],
        correctIndex: 1,
        explanation: "last_done nombra el paso terminado; resume_from avanza al siguiente pendiente. Reejecutar un paso done sin idempotency key arriesga side effects duplicados.",
      },
    ],
  },
  resources: {
    docs: [
      { label: "Python asyncio", url: "https://docs.python.org/3/library/asyncio.html", note: "Bucle de eventos, tareas y wait_for" },
      { label: "concurrent.futures", url: "https://docs.python.org/3/library/concurrent.futures.html", note: "Pools de hilos y de procesos" },
      { label: "multiprocessing", url: "https://docs.python.org/3/library/multiprocessing.html", note: "Procesos, pickle y por qué evitan el GIL" },
      { label: "queue (maxsize backpressure)", url: "https://docs.python.org/3/library/queue.html", note: "maxsize, put_nowait y Full" },
      { label: "logging", url: "https://docs.python.org/3/library/logging.html", note: "Logs estructurados sin PII" },
      { label: "OpenTelemetry concepts", url: "https://opentelemetry.io/docs/concepts/", note: "Logs, métricas, trazas y spans" },
      { label: "Google SRE — Service Level Objectives", url: "https://sre.google/sre-book/service-level-objectives/", note: "SLI, SLO y error budget" },
      { label: "SRE — Addressing Cascading Failures", url: "https://sre.google/sre-book/addressing-cascading-failures/", note: "Reintentos con jitter, sobrecarga y contención" },
      { label: "Twelve-Factor App", url: "https://12factor.net/", note: "Config, logs y procesos desechables" },
      { label: "Tenacity retries", url: "https://tenacity.readthedocs.io/", note: "Biblioteca de reintentos con backoff y jitter" },
    ],
    books: [
      { label: "Site Reliability Engineering (Google)", note: "Operación, SLOs y runbooks" },
      { label: "Release It! (Nygard)", note: "Backpressure, timeouts y aislamiento de fallos" },
    ],
    courses: [
      { label: "MIT 6.824 Distributed Systems", url: "https://pdos.csail.mit.edu/6.824/", note: "Tolerancia a fallos y reejecución" },
      { label: "MIT 6.031 Software Construction", url: "https://web.mit.edu/6.031/www/sp22/", note: "Concurrencia, hilos y corrección del código" },
      { label: "Stanford CS110", url: "https://web.stanford.edu/class/cs110/", note: "Procesos, hilos y sistemas" },
      { label: "Coursera — Cloud Computing (Illinois)", url: "https://www.coursera.org/learn/cloud-computing", note: "Introducción a sistemas distribuidos" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python", note: "Repaso de Python desde cero" },
      { label: "Py4E", url: "https://www.py4e.com", note: "Repaso de Python con la biblioteca estándar" },
    ],
  },
}
