/**
 * S45 — Cloud, almacenamiento, colas e infraestructura
 *
 * The filename and the exported id ("iac") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section45: CourseSection = {
  id: "iac",
  index: 45,
  title: "Cloud, almacenamiento, colas e infraestructura",
  shortTitle: "Cloud y colas",
  tagline: "un job en segundo plano que guarda su resultado, sobrevive a un reinicio y aparta lo que falla, con permisos mínimos y costo presupuestado",
  estimatedHours: 9,
  level: "Producción gobernada",
  phase: 3,
  icon: "Cloud",
  accentColor: "bg-gradient-to-br from-amber-500 to-red-600",
  jobRelevance:
    "En los equipos de plataforma, muchos reportes, correos y cargas corren como un job asíncrono: una tarea en segundo plano que no hace esperar a quien la pidió. Aquí aprendes a que ese job sobreviva a un reinicio. El resultado va a un almacén de objetos (archivos que se guardan y se leen por clave) y el estado queda en una tabla. La cola reintenta lo que falló, y la DLQ, la cola de mensajes muertos, recibe lo que agotó sus intentos. También fijas permisos mínimos con IAM (*Identity and Access Management*, el control de quién puede hacer qué en la nube), mides el costo y ensayas la recuperación. Se practica el contrato del job con la biblioteca estándar, sin atarte a un proveedor como AWS, GCP o Azure.",
  learningOutcomes: [
    { text: "Elegir entre almacén de objetos, tabla relacional o caché según cómo se lee el dato, y declarar cuál es la fuente de verdad" },
    { text: "Definir la consistencia de cada operación y ensayar un restore que cumpla el RPO (cuántos datos aceptas perder) y el RTO (cuánto tiempo aceptas estar caído)" },
    { text: "Diseñar una cola con entrega al menos una vez (at-least-once), donde el ack llega después de guardar el resultado" },
    { text: "Evitar efectos repetidos con una clave, ordenar dentro de una partición y apartar en la DLQ lo que agotó sus intentos" },
    { text: "Decidir cuántos workers hacen falta según la cola pendiente (backlog) y frenar la entrada con backpressure cuando la cuota no alcanza" },
    { text: "Restringir permisos, rutas de red y salida de red (egress) a lo que el job usa, y probar lo que debe quedar denegado" },
    { text: "Declarar la infraestructura por entorno y rechazar los planes con secretos o con destrucciones" },
    { text: "Proyectar el gasto del mes contra el presupuesto (PEN sintéticos) y demostrar la recuperación con un ensayo" },
  ],
  theory: [
    {
      heading: "El worker se muere a la mitad del trabajo",
      paragraphs: [
        "Una máquina se reinicia, un despliegue reemplaza el proceso o la red se corta. En cualquiera de esos momentos hay un **worker**, el proceso que ejecuta los trabajos pendientes, con un reporte a medio hacer. Como no puedes impedirlo, el diseño tiene que responder qué queda guardado cuando ocurre y qué pasa cuando alguien repite el trabajo.",
        "Piensa en la barra de una cocina con los pedidos colgados en un riel. El pedido no vive en la cabeza del cocinero: está escrito y colgado, así que si el cocinero sale, otro toma el papel y sigue. Una **cola** es ese riel. Alguien toma el trabajo y, cuando termina, avisa que el papel puede retirarse; ese aviso es el **ack** (de *acknowledgement*, confirmación). Si el cocinero se va sin avisar, el pedido vuelve a aparecer y otro lo hace.",
        "De ahí sale la regla que ordena toda la sección: el ack va **después** del efecto, es decir, después de guardar el resultado. Si confirmas primero y fallas después, el trabajo desaparece del riel sin haberse hecho. Como el pedido puede reaparecer, el trabajo tiene que ser **idempotente**: repetirlo deja el mismo resultado que hacerlo una vez. La clave de idempotencia que usaste en S38 sirve aquí para reconocer un reintento.",
        "Cada cosa que guardas pide un lugar distinto según lo que ese lugar promete. Un **almacén de objetos** (*object store*) guarda archivos por clave y no mira qué contienen. Una base relacional sostiene invariantes, por ejemplo que un job no esté terminado y pendiente a la vez. Un **caché** es una copia descartable: si la usas como fuente de verdad, un día vence y las cifras dejan de cuadrar.",
        "La pregunta que te acompaña es sencilla de formular y molesta de responder: **si el proceso muere justo aquí, ¿qué queda y qué se repite?** Modelas todo con la biblioteca estándar sobre `CASO-IQU-045`, un job que imprime reportes sintéticos para una organización ficticia de Iquitos. No hace falta cuenta en la nube, ni credenciales, ni salida a internet.",
      ],
      callout: {
        type: "info",
        title: "Dónde encaja este job",
        content: "El job de esta sección es una pieza de CP-N4-B, el proyecto integrador «Plataforma de Datos y ML en Producción» que cierras en S47. Para aprobarlo, un reintento no duplica el resultado y quedan medidos la DLQ, los permisos, el backup y el costo. Los datos son sintéticos: sin PII ni secretos.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia. Reúne el entregable, el orden de los subtemas y los criterios de aprobación.",
        "**Producto incremental.** Una arquitectura distribuida mínima. Recibes un job idempotente, el artefacto de S44, una política de entrega, un presupuesto y permisos mínimos. Entregas el estado en una base que sobrevive al reinicio, el resultado en el almacén de objetos y los mensajes agotados en la DLQ. No se aprueba si el caché hace de fuente de verdad o si el ack ocurre antes del efecto. Tampoco si hay salida de red sin permiso o un restore sin medir.",
        "**Orden de los subtemas.** T1 decide dónde vive cada dato y cómo se recupera. T2 pasa a la cola, la deduplicación y la DLQ. T3 cubre cómputo, permisos y salida de red. T4 cierra con infraestructura como código, costo y recuperación.",
        "**Ritmo.** Reserva cerca de un tercio de tu tiempo para la teoría y las demos, algo más de un tercio para la práctica guiada y el resto para el proyecto.",
      ],
      code: {
        language: 'python',
        title: "s45_map_contract.py",
        code: `REGLAS = {
    "caché como fuente de verdad": "REDESIGN_PERSISTENCE",
    "ack antes del efecto": "NACK_AND_RETRY",
    "salida de red sin permiso": "DENY_IAM_OR_EGRESS",
    "restore fuera de plazo": "DECLARE_RECOVERY_RISK",
}

def revisar(hallazgos: list[str]) -> list[str]:
    # un hallazgo que no está en la tabla se revisa a mano
    return [REGLAS.get(h, "REVISION_HUMANA") for h in hallazgos]

print("sin hallazgos", revisar([]))
print("dos hallazgos", revisar(["ack antes del efecto", "salida de red sin permiso"]))
print("hallazgo nuevo", revisar(["región equivocada"]))`,
        output: `sin hallazgos []
dos hallazgos ['NACK_AND_RETRY', 'DENY_IAM_OR_EGRESS']
hallazgo nuevo ['REVISION_HUMANA']`,
      },
    },
    {
      heading: "Almacén de objetos, relacional y caché",
      subtopicId: "S45-T1-A",
      paragraphs: [
        "Tres preguntas deciden dónde va un dato: qué tamaño tiene, cómo se lee y qué pasa si se pierde. Un archivo grande que se lee entero por su nombre, como el PDF del reporte, va al **almacén de objetos**; a ese contenido binario también se le llama *blob*. El estado del job cambia varias veces y debe cuadrar con otros datos, así que va a una tabla **relacional**, donde una transacción aplica todos los cambios o ninguno. El **caché** guarda copias de lectura rápida con un **TTL** (*time to live*), los segundos que vive cada copia.",
        "La **fuente de verdad** es el lugar al que preguntas cuando dos copias no coinciden. El caché no puede serlo, porque su copia vence o se expulsa cuando falta memoria. En el código de abajo, el job terminó en el segundo 0 y el mensaje reaparece en el 400: el caché ya olvidó el estado y el worker imprime otra vez.",
        "La decisión se escribe en un ADR (S40) con cuatro campos: `blob_store`, `transactions`, `cache_authoritative` y `cache_ttl_s`. El último debe ser mayor que 0, porque en varios sistemas un 0 significa que la copia no vence nunca. Si el caché manda o guarda las transacciones, la salida es `REDESIGN_PERSISTENCE`. Si falta un campo, `WRITE_STORE_ADR` pide completar el ADR.",
      ],
      code: {
        language: 'python',
        title: "object_relational_cache.py",
        code: `class Cache:
    """Copias que vencen: ttl_s es cuántos segundos vive cada una."""
    def __init__(self, ttl_s: int) -> None:
        self.ttl_s = ttl_s
        self.copias: dict[str, tuple[str, int]] = {}

    def put(self, key: str, valor: str, ahora: int) -> None:
        self.copias[key] = (valor, ahora + self.ttl_s)

    def get(self, key: str, ahora: int) -> str | None:
        valor, vence = self.copias.get(key, (None, 0))
        return valor if ahora < vence else None

def al_reaparecer(estado: str | None) -> str:
    return "SKIP_DUP" if estado == "done" else "IMPRIME_OTRA_VEZ"

# El job termina en el segundo 0 y su mensaje reaparece en el 400
cache, tabla = Cache(ttl_s=300), {}
cache.put("job-iqu-1", "done", ahora=0)
tabla["job-iqu-1"] = "done"

# Error: el worker pregunta al caché, que ya venció
estado = cache.get("job-iqu-1", ahora=400)
print("error:", estado, al_reaparecer(estado))

# Corrección: el worker pregunta a la tabla, la fuente de verdad
estado = tabla.get("job-iqu-1")
print("correccion:", estado, al_reaparecer(estado))`,
        output: `error: None IMPRIME_OTRA_VEZ
correccion: done SKIP_DUP`,
      },
      callout: {
        type: "tip",
        title: "Contrato local: almacenes",
        content: "Evidencia mínima de un ADR de almacenes: vacía el caché, repite el job y compara. Si el resultado cambia, algún dato que creías guardado vivía solo en una copia.",
      },
    },
    {
      heading: "Quién ve una escritura, y cuándo",
      figure: {
        id: "S45-consistency-by-op",
        caption:
          "La consistencia se elige operación por operación. No es una etiqueta del sistema completo.",
        alt:
          "Embudo que asigna a cada operación la garantía de consistencia que necesita.",
      },
      paragraphs: [
        "Muchas bases escriben en una copia principal y leen de **réplicas**, copias que se actualizan un poco después. La **consistencia** es lo que el almacén promete sobre esas lecturas. Con *read-after-write*, quien escribió vuelve a leer y encuentra su propio cambio. Con consistencia **eventual**, las copias coinciden después de un rato, y eso basta para un índice de búsqueda.",
        "Para que cualquier otro lector vea la escritura al instante hace falta una garantía más fuerte, llamada **linealizable**. Los nombres varían entre proveedores: S3 llama *strong read-after-write* a una promesa que cubre a todos los lectores. Por eso conviene leer la definición y no quedarse con la etiqueta.",
        "El worker necesita *read-after-write* sobre el estado, porque al reiniciarse relee lo que él mismo guardó. En el código, la réplica todavía dice `running` y el worker repite un job terminado.",
      ],
      code: {
        language: 'python',
        title: "read_after_write.py",
        code: `principal = {"job-iqu-1": "done"}      # el worker acaba de escribir aquí
replica = {"job-iqu-1": "running"}    # esta copia aún no recibió el cambio

def al_reiniciar(lectura: dict) -> str:
    return "SKIP_DUP" if lectura["job-iqu-1"] == "done" else "REPITE_EL_JOB"

# Error: el worker relee su estado en una réplica atrasada
print("error:", al_reiniciar(replica))

# Corrección: relee donde escribió
print("correccion:", al_reiniciar(principal))

replica.update(principal)  # la réplica se pone al día
print("más tarde, en la réplica:", al_reiniciar(replica))`,
        output: `error: REPITE_EL_JOB
correccion: SKIP_DUP
más tarde, en la réplica: SKIP_DUP`,
      },
    },
    {
      heading: "Consistencia, lifecycle y backups",
      figure: {
        id: "S45-backup-cadence",
        caption:
          "Un restore rápido no compensa una cadencia lenta: el dato que nunca se copió no está en ningún sitio.",
        alt:
          "Un eje de horas con el RPO de 6 h marcado como línea vertical y dos cadencias de backup: cada cuatro horas y diaria.",
      },
      subtopicId: "S45-T1-B",
      paragraphs: [
        "El estado del job se relee con *read-after-write*, y falta decidir cuánto se conserva y qué pasa si la base se pierde. El **lifecycle** (ciclo de vida) resuelve lo primero con una regla: los reportes viejos pasan a un almacenamiento más barato y, al cumplir su plazo, se borran. Moverlos no los respalda, porque sigue habiendo una sola copia.",
        "Un backup solo cuenta si alguien lo restauró y midió. El **RPO** (*Recovery Point Objective*) es la mayor cantidad de datos, medida en horas, que aceptas perder. El **RTO** (*Recovery Time Objective*) es el mayor tiempo que aceptas estar caído. La cadencia del backup acota el RPO: si copias una vez al día, una falla en la hora 23 pierde 23 horas de escrituras.",
        "En `CASO-IQU-045`, el RPO es de 6 h y el RTO de 30 min. Un backup cada 4 h con un restore de 25 min cumple los dos. Si la edad del backup, los minutos de restore o la consistencia rompen lo acordado, la salida es `DECLARE_RECOVERY_RISK`. Cuando falta una medida, `RUN_RESTORE_DRILL` pide ensayar el restore.",
      ],
      code: {
        language: 'python',
        title: "consistency_lifecycle_backups.py",
        code: `RPO_H, RTO_MIN = 6, 30

def cumple(backup_age_h: int, restore_min: int) -> bool:
    return backup_age_h <= RPO_H and restore_min <= RTO_MIN

# Error: el backup es diario y el ensayo se hizo una hora después de la copia
print("error: ensayo aprobado", cumple(backup_age_h=1, restore_min=25))
print("error: falla en la hora 23", cumple(backup_age_h=23, restore_min=25))

# Corrección: se evalúa la peor edad posible, que es la cadencia completa
for cada_h in (24, 4):
    print("correccion: copia cada", cada_h, "h", cumple(cada_h, restore_min=25))

def lifecycle(edad_dias: int) -> str:
    if edad_dias < 30:
        return "caliente"
    return "frio" if edad_dias < 365 else "borrar"

print("lifecycle", {dias: lifecycle(dias) for dias in (3, 90, 400)})`,
        output: `error: ensayo aprobado True
error: falla en la hora 23 False
correccion: copia cada 24 h False
correccion: copia cada 4 h True
lifecycle {3: 'caliente', 90: 'frio', 400: 'borrar'}`,
      },
      callout: {
        type: "tip",
        title: "Contrato local: restore",
        content: "Evidencia mínima de un backup útil: cada cuánto se copia, cuántas horas tenía la copia que restauraste y cuántos minutos tardó en responder el servicio.",
      },
    },
    {
      heading: "Colas, eventos y semántica de entrega",
      subtopicId: "S45-T2-A",
      paragraphs: [
        "Una cola separa a quien pide el trabajo de quien lo hace: el pipeline de S44 encola un mensaje y el worker lo toma a su ritmo. Un **evento** se reparte de otra manera. Se publica un hecho, como «reporte listo», y cada servicio suscrito recibe su propia copia; una tarea encolada la toma un solo worker.",
        "La mayoría de las colas gestionadas promete entrega **at-least-once** (al menos una vez): el mensaje llega, y puede llegar repetido. Cuando un worker lo toma, la cola lo oculta durante el **visibility timeout** (tiempo de invisibilidad). Si el ack no llega antes de ese límite, el mensaje reaparece y otro worker puede tomarlo. Un ack a los 45 s con un límite de 30 s llega tarde: el mensaje volvió a la cola en el segundo 30.",
        "Por eso el orden de los pasos es guardar el artefacto, guardar el estado y hacer ack al final. Una política completa declara además la clave de idempotencia y el **backoff**, una espera que crece entre reintentos. Si el ack se adelanta, falta un guardado o la clave está vacía, la salida es `NACK_AND_RETRY`. El worker rechaza el mensaje (*nack*, lo contrario del ack) y la cola lo entrega otra vez, hasta que agota sus intentos. Si no sabes cómo está configurada la entrega, `VERIFY_DELIVERY_SEMANTICS` pide averiguarlo.",
      ],
      code: {
        language: 'python',
        title: "queue_event_delivery.py",
        code: `def worker(mensaje: str, cola: list, reportes: dict, pasos: tuple) -> None:
    """Hace solo el primer paso: el proceso muere antes del segundo."""
    if pasos[0] == "ack":
        cola.remove(mensaje)
    else:
        reportes[mensaje] = "pdf"

# Error: confirma y después trabaja
cola, reportes = ["job-iqu-1"], {}
worker("job-iqu-1", cola, reportes, pasos=("ack", "guardar"))
print("error: en cola", cola, "reportes", reportes)

# Corrección: trabaja y después confirma
cola, reportes = ["job-iqu-1"], {}
worker("job-iqu-1", cola, reportes, pasos=("guardar", "ack"))
print("correccion: en cola", cola, "reportes", reportes)

def reaparece(ack_s: int | None, visibility_timeout_s: int = 30) -> bool:
    """ack_s es el segundo en que llegó el ack; None si nunca llegó."""
    return ack_s is None or ack_s >= visibility_timeout_s

for ack_s in (20, 45, None):
    print("ack", ack_s, "reaparece", reaparece(ack_s))`,
        output: `error: en cola [] reportes {}
correccion: en cola ['job-iqu-1'] reportes {'job-iqu-1': 'pdf'}
ack 20 reaparece False
ack 45 reaparece True
ack None reaparece True`,
      },
      callout: {
        type: "tip",
        title: "Contrato local: colas",
        content: "La revisión de una cola incluye su reloj: un visibility timeout más corto que el trabajo provoca entregas repetidas aunque nada falle. Mide cuánto tarda el job y pon el límite por encima, o amplíalo mientras el worker sigue ocupado.",
      },
    },
    {
      heading: "Deduplicación, ordenamiento y dead-letter",
      subtopicId: "S45-T2-B",
      paragraphs: [
        "**Deduplicar** es reconocer un mensaje que ya se procesó. El worker busca la clave en una tabla: si no está, trabaja; si está, responde `dup` y hace ack sin repetir el efecto. El detalle delicado es cuándo se anota la clave. Si la anotas antes de trabajar y el worker muere, la reentrega dice `dup` y el reporte no se hace nunca.",
        "La corrección es anotar la clave y el resultado en la misma transacción de SQLite (S12), de modo que se guarden los dos o ninguno. El PDF vive fuera de la base y no entra en esa transacción. Se escribe antes, con la clave como nombre: si el worker muere en medio, la reentrega escribe el mismo archivo encima y no aparece un segundo reporte.",
        "El **orden** solo existe donde la cola lo promete, por lo general dentro de una **partición**, el carril al que van los mensajes con una misma clave. Pedir un orden único para la cola entera obliga a procesar de uno en uno. La **DLQ** (*dead-letter queue*), que conoces de S38, recibe el mensaje que agotó sus intentos, junto con el motivo y el número de intentos.",
        "En `CASO-IQU-045-2B` llegan `m1, m1, m2, p9`. El resultado sano es un efecto por mensaje, `m1` y `m2` en ese orden, con el venenoso `p9` en la DLQ. Un efecto repetido, un mensaje perdido o un orden cambiado devuelven `DEDUP_OR_DLQ`. Si nadie sabe qué hay en la DLQ, la salida es `INSPECT_MESSAGE_ORDER`.",
      ],
      code: {
        language: 'python',
        title: "dedup_ordering_dlq.py",
        code: `import sqlite3

def nueva_base() -> sqlite3.Connection:
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE vistos (key TEXT PRIMARY KEY)")
    db.execute("CREATE TABLE reportes (key TEXT)")
    db.execute("CREATE TABLE dlq (key TEXT, attempts INTEGER)")
    db.commit()
    return db

def visto(db: sqlite3.Connection, key: str) -> bool:
    return db.execute("SELECT 1 FROM vistos WHERE key = ?", (key,)).fetchone() is not None

# Error: la clave se guarda antes que el trabajo
def ingest_error(db, key: str, muere: bool = False) -> str:
    if visto(db, key):
        return "dup"
    with db:
        db.execute("INSERT INTO vistos VALUES (?)", (key,))
    if muere:
        return "caido"
    with db:
        db.execute("INSERT INTO reportes VALUES (?)", (key,))
    return "new"

# Corrección: clave y resultado entran juntos o no entra ninguno
def ingest(db, key: str, attempts: int = 0, muere: bool = False) -> str:
    if visto(db, key):
        return "dup"
    if attempts >= 3:
        with db:
            db.execute("INSERT INTO dlq VALUES (?, ?)", (key, attempts))
        return "dlq"
    try:
        with db:  # si algo falla aquí dentro, SQLite deshace todo
            db.execute("INSERT INTO vistos VALUES (?)", (key,))
            if muere:
                raise RuntimeError("worker caído")
            db.execute("INSERT INTO reportes VALUES (?)", (key,))
    except RuntimeError:
        return "caido"
    return "new"

for nombre, funcion in (("error:", ingest_error), ("correccion:", ingest)):
    db = nueva_base()
    salidas = [funcion(db, "m1", muere=True), funcion(db, "m1"), funcion(db, "m1")]
    print(nombre, salidas, "reportes", db.execute("SELECT count(*) FROM reportes").fetchone()[0])

print("venenoso", ingest(db, "p9", attempts=3), db.execute("SELECT * FROM dlq").fetchall())`,
        output: `error: ['caido', 'dup', 'dup'] reportes 0
correccion: ['caido', 'new', 'dup'] reportes 1
venenoso dlq [('p9', 3)]`,
      },
      callout: {
        type: "tip",
        title: "Contrato local: DLQ",
        content: "La revisión de la DLQ termina con una decisión por mensaje: corregirlo y devolverlo, o descartarlo con un motivo escrito. Si se borra sin registro, nadie sabrá qué reporte falta.",
      },
    },
    {
      heading: "Compute, autoscaling y redes",
      subtopicId: "S45-T3-A",
      paragraphs: [
        "**Autoscaling** es añadir o quitar workers según una señal medida. La CPU engaña cuando el worker pasa el tiempo esperando a la red: marca 20 % con 500 mensajes en fila. La señal que refleja el trabajo pendiente es el **backlog**, los mensajes que esperan en la cola. Aquí, por encima de un umbral de 100 mensajes decide el backlog; por debajo, se observa la CPU.",
        "La cuenta es una división. Si cada worker atiende bien 25 mensajes (`target_per_worker`), 80 pendientes piden 4 workers y 150 piden 6. La **cuota** es el máximo que el proveedor te permite, y aquí son 6. Con 500 pendientes harían falta 20, así que toca **backpressure** (S38): pedir a quien encola que espere, en vez de aceptar trabajo que no saldrá a tiempo.",
        "Cuando no hay trabajo se puede bajar hasta cero workers. El precio es el **arranque en frío**: la primera solicitud espera a que un worker vuelva a encenderse. Encendidos o no, los workers viven en una **red privada**, sin dirección pública: hablan con la cola y el almacén, y T3-B decide qué más entra o sale. Si la carga pasa de la cuota, supera lo que atienden los workers o no hay freno, la salida es `APPLY_BACKPRESSURE`. Si falta la cuota o el tamaño del pool (el grupo de workers), `REQUEST_CAPACITY` lo pregunta antes de escalar.",
      ],
      code: {
        language: 'python',
        title: "compute_autoscale_net.py",
        code: `from math import ceil

TARGET, CUOTA = 25, 6

def workers_por_cpu(cpu: int, actuales: int) -> int:
    return actuales + 1 if cpu > 70 else actuales

# Error: la CPU está ociosa porque los workers esperan a la red
print("error: backlog 500, workers", workers_por_cpu(cpu=20, actuales=4))

# Corrección: la cola dice cuántos hacen falta y la cuota pone el tope
def plan(backlog: int) -> tuple[int, str]:
    pedidos = ceil(backlog / TARGET)
    return min(pedidos, CUOTA), "ADMITE" if pedidos <= CUOTA else "APPLY_BACKPRESSURE"

for backlog in (0, 80, 150, 500):
    print("correccion: backlog", backlog, plan(backlog))

def scale_signal(backlog: int, umbral: int = 100) -> str:
    return "backlog" if backlog >= umbral else "cpu"

print("señal", scale_signal(50), scale_signal(150))`,
        output: `error: backlog 500, workers 4
correccion: backlog 0 (0, 'ADMITE')
correccion: backlog 80 (4, 'ADMITE')
correccion: backlog 150 (6, 'ADMITE')
correccion: backlog 500 (6, 'APPLY_BACKPRESSURE')
señal cpu backlog`,
      },
      callout: {
        type: "tip",
        title: "Contrato local: escala",
        content: "Evidencia mínima de una regla de escalado: cuántos mensajes atiende bien un worker, cuál es la cuota y a partir de qué backlog se frena la entrada.",
      },
    },
    {
      heading: "Del worker al contenedor: Docker y Kubernetes",
      paragraphs: [
        "Para tener seis workers iguales hay que poder copiar uno. En S43 construiste una **imagen** de contenedor: una plantilla con el intérprete, las librerías y tu código. Docker publicó su herramienta en 2013 y su formato de imagen se estandarizó después como OCI (*Open Container Initiative*). Un contenedor comparte el núcleo del sistema operativo con la máquina que lo ejecuta, así que una imagen para procesadores Intel puede no correr en uno ARM.",
        "El `Dockerfile` del código de abajo sigue el orden de S43. `WORKDIR` fija la carpeta de trabajo; las dependencias se copian e instalan antes que el código, para reutilizar el caché de capas, y `USER` deja de ser administrador. La última línea, `CMD`, es el comando de arranque. Entre corchetes, Docker la lee como un arreglo JSON, y JSON solo admite comillas dobles. Con comillas simples, la construcción termina, a lo sumo con un aviso: Docker entrega la línea a la shell y el contenedor falla al arrancar.",
        "**Kubernetes** (K8s), publicado por Google en 2014, reparte contenedores entre varias máquinas. Tú escribes en YAML el estado deseado, y el sistema trabaja para mantenerlo. Un **Pod** es la unidad mínima que se despliega, con uno o más contenedores. Un **Deployment** dice cuántas réplicas del Pod quieres y crea otra cuando una muere. Un **Service** les da una dirección estable, aunque los Pods cambien.",
        "Un **Ingress** describe cómo se llega a un Service desde fuera. Crear ese recurso no tiene efecto si el clúster no tiene un controlador de Ingress, el programa que lo lee y hace de proxy. El proyecto recomienda hoy Gateway, su sucesor, para lo nuevo. El **Horizontal Pod Autoscaler** cambia el número de réplicas según CPU u otra métrica, como el backlog que acabas de calcular.",
        "No todo equipo necesita Kubernetes. Muchos despliegan en plataformas gestionadas que esconden esa capa, y un worker que atiende 80 mensajes cabe en una sola máquina. Conviene conocer el modelo porque sus palabras aparecen en casi cualquier conversación sobre despliegue.",
      ],
      code: {
        language: 'python',
        title: "docker_exec_form.py",
        code: `import json

DOCKERFILE = """FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
USER 10001
CMD ["python", "main.py"]"""

def arranque(linea: str) -> str:
    """Imita la lectura de Docker: si es un arreglo JSON ejecuta el programa; si no, llama a la shell."""
    valor = linea.removeprefix("CMD ")
    try:
        return "programa " + " ".join(json.loads(valor))
    except json.JSONDecodeError:
        return "shell " + valor

# Error: comillas simples; la shell busca un programa llamado [python,
print("error:", arranque("CMD ['python', 'main.py']"))

# Corrección: comillas dobles, como pide JSON
print("correccion:", arranque(DOCKERFILE.splitlines()[-1]))`,
        output: `error: shell ['python', 'main.py']
correccion: programa python main.py`,
      },
    },
    {
      heading: "IAM, paths privados y egress",
      subtopicId: "S45-T3-B",
      paragraphs: [
        "**IAM** decide qué puede hacer cada identidad en la nube. **Mínimo privilegio** (*least privilege*) significa conceder una acción sobre un recurso, y solo la que el job usa. El worker de reportes necesita dos permisos: escribir en el bucket `reports-iqu`, un contenedor de archivos del almacén de objetos, y confirmar mensajes de la cola `jobs`. Permitir `object:put` sin decir sobre qué bucket también le abre el de los backups.",
        "La red pone otros dos límites. Una **ruta privada** (*private path*) hace que el puerto de administración del worker no se alcance desde internet. El **egress** es el tráfico que sale del worker. Con una **allowlist**, la lista de destinos permitidos, una dependencia alterada no puede enviar los reportes a un host desconocido.",
        "Comprobar que lo permitido funciona no dice nada sobre lo que sobra. Por eso la evidencia incluye **pruebas negativas**: pides una acción de administración, otro bucket y un host desconocido, y esperas tres rechazos. Cada rechazo devuelve `DENY_IAM_OR_EGRESS` y queda registrado. Si falta la allowlist, `REQUEST_SCOPED_POLICY` pide la política completa a quien administra los accesos.",
        "Queda la credencial con que el worker se identifica. Una clave de larga vida guardada en el CI sirve durante meses a quien la encuentre. Con un **rol temporal**, el CI presenta un token firmado mediante **OIDC** (*OpenID Connect*, un estándar de identidad) y recibe una credencial que vence en minutos.",
      ],
      code: {
        language: 'python',
        title: "iam_private_egress.py",
        code: `PERMISOS = {("object:put", "reports-iqu"), ("queue:ack", "jobs")}
EGRESS = {"api.internal"}

# Error: mira la acción y olvida sobre qué recurso
def allow_error(accion: str, recurso: str) -> bool:
    return accion in {permitida for permitida, _ in PERMISOS}

print("error: escribir en backups-iqu", allow_error("object:put", "backups-iqu"))

# Corrección: acción y recurso juntos, ruta privada y host en la lista
def allow(accion: str, recurso: str, host: str = "api.internal", privada: bool = True) -> bool:
    return (accion, recurso) in PERMISOS and privada and host in EGRESS

print("correccion: escribir en backups-iqu", allow("object:put", "backups-iqu"))
print("escribir en reports-iqu", allow("object:put", "reports-iqu"))
print("administrar", allow("iam:admin", "*"))
print("host desconocido", allow("object:put", "reports-iqu", host="unknown.example"))
print("ruta pública", allow("object:put", "reports-iqu", privada=False))`,
        output: `error: escribir en backups-iqu True
correccion: escribir en backups-iqu False
escribir en reports-iqu True
administrar False
host desconocido False
ruta pública False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local: IAM y egress",
        content: "La revisión de permisos lee juntas las solicitudes aceptadas y las rechazadas. Una política que nunca rechazó nada en las pruebas todavía no ha demostrado que restringe algo.",
      },
    },
    {
      heading: "Configuración declarativa y entornos",
      subtopicId: "S45-T4-A",
      paragraphs: [
        "**IaC** (*Infrastructure as Code*, infraestructura como código) describe en un archivo versionado los recursos que deben existir: la cola, el bucket, el rol. Antes de cambiar nada, la herramienta compara ese archivo con lo que hay en la nube y muestra un **plan** con lo que creará, modificará y destruirá. Aplicarlo se llama **apply**, y una persona lee el plan antes.",
        "El **drift** (deriva) es la diferencia que aparece cuando alguien cambia un recurso a mano y el código ya no describe la realidad. Comparar solo los nombres no lo detecta: el bucket sigue ahí, pero dejó de ser privado. Tampoco delata un **reemplazo**, donde el recurso se destruye y se crea otra vez con el mismo nombre. En una cola, eso borra los mensajes pendientes.",
        "Cada entorno (`dev`, `staging`, `prod`) tiene su propio estado y sus propias credenciales, para que un apply de prueba no toque producción. Los secretos tampoco van en el plan: Terraform guarda los planes en texto legible, aunque los oculte en pantalla. El código nombra el secreto y el valor llega al ejecutar.",
        "En los ejercicios, `declared_resources` son los recursos que pide el código y `planned_resources` los que quedarán después del apply. Si no coinciden, el entorno no es uno de los tres, hay un secreto o hay una destrucción, la salida es `REJECT_IAC_PLAN`. Una destrucción que sí quieres se aprueba aparte. Sin el número de destrucciones, `REVIEW_DRIFT` pide leer el plan completo.",
      ],
      code: {
        language: 'python',
        title: "declarative_config_envs.py",
        code: `declared = {"queue": {"retries": 3}, "bucket": {"private": True}}
real = {"queue": {"retries": 3}, "bucket": {"private": False}, "dlq": {"days": 14}}

# Error: solo pregunta si los nombres declarados existen
print("error: todo en orden", declared.keys() <= real.keys())

# Corrección: el plan compara también la configuración y lo que sobra
def plan(declared: dict, real: dict) -> dict:
    return {
        "create": sorted(declared.keys() - real.keys()),
        "update": sorted(k for k in declared.keys() & real.keys() if declared[k] != real[k]),
        "destroy": sorted(real.keys() - declared.keys()),
    }

def veredicto(cambios: dict, entorno: str, secretos: bool) -> str:
    limpio = entorno in {"dev", "staging", "prod"} and not secretos and not cambios["destroy"]
    return "APPLY" if limpio else "REJECT_IAC_PLAN"

cambios = plan(declared, real)
print("correccion:", cambios, veredicto(cambios, "staging", secretos=False))

declared["dlq"] = {"days": 14}  # la DLQ creada a mano pasa al código
cambios = plan(declared, real)
print("con la dlq declarada:", cambios, veredicto(cambios, "staging", secretos=False))`,
        output: `error: todo en orden True
correccion: {'create': [], 'update': ['bucket'], 'destroy': ['dlq']} REJECT_IAC_PLAN
con la dlq declarada: {'create': [], 'update': ['bucket'], 'destroy': []} APPLY`,
      },
      callout: {
        type: "tip",
        title: "Contrato local: plan IaC",
        content: "La revisión de un plan empieza por la línea de destrucciones. Si aparece la cola o el bucket, detente aunque el resto del plan esté bien: un apply no devuelve los mensajes borrados.",
      },
    },
    {
      heading: "Costos, cuotas, recovery y portabilidad",
      figure: {
        id: "S45-rto-vs-rollback",
        caption:
          "El RTO se mide hasta que el servicio responde. Que el rollback haya terminado no detiene el reloj.",
        alt:
          "Línea de tiempo del incidente: el rollback termina en el minuto 8, el RTO vence en el 30 y el servicio responde en el 60.",
      },
      subtopicId: "S45-T4-B",
      paragraphs: [
        "**FinOps** es la práctica de que cada equipo vea y decida el gasto de lo que opera. Mirar cuánto queda del presupuesto llega tarde, porque el gasto sigue corriendo. Lo que se compara es el **forecast** (pronóstico): el gasto diario de hoy multiplicado por los días del mes. En este curso los montos son sintéticos y van en **PEN**, soles peruanos.",
        "Con 700 PEN gastados el día 15 de un mes de 30, el pronóstico es de 1400. Si el presupuesto es de 1000, la salida es `FREEZE_SCALE_OUT`: el servicio sigue y se congela el **scale-out**, es decir, añadir más workers. La misma respuesta corresponde cuando se rebasa la cuota.",
        "La **recuperación** y la **portabilidad** se demuestran haciéndolas. Para la primera necesitas un restore ensayado; el RTO corre hasta que el servicio responde, aunque el rollback haya terminado antes. Para la segunda, una exportación en formatos abiertos que otra herramienta pueda leer. Los pasos, los responsables y los tiempos quedan en el **runbook** (S38), la guía que se sigue durante el incidente.",
        "Un job no crece si falta cualquiera de esas pruebas, porque escalar también agranda lo que habría que recuperar. Por eso un restore sin ensayar o una exportación fallida devuelven `FREEZE_SCALE_OUT`. Si nadie sabe si la exportación existe, `COST_OWNER_REVIEW` se lo pregunta a la persona responsable del costo.",
      ],
      code: {
        language: 'python',
        title: "cost_quotas_recovery_portability.py",
        code: `BUDGET_PEN, RTO_MIN = 1000, 30

def forecast_pen(gastado: int, dia: int, dias_mes: int = 30) -> int:
    return round(gastado / dia * dias_mes)

# Error: compara lo gastado hasta hoy
print("error: día 15, 700 PEN, bajo presupuesto", 700 <= BUDGET_PEN)

# Corrección: compara lo que se habrá gastado a fin de mes
for gastado in (410, 700):
    pronostico = forecast_pen(gastado, dia=15)
    print("correccion:", gastado, "->", pronostico, "CONTINUE" if pronostico <= BUDGET_PEN else "FREEZE_SCALE_OUT")

incidente = {"rollback terminado": 8, "servicio responde": 60}
for hito, minuto in incidente.items():
    print(hito, "min", minuto, "dentro del RTO", minuto <= RTO_MIN)`,
        output: `error: día 15, 700 PEN, bajo presupuesto True
correccion: 410 -> 820 CONTINUE
correccion: 700 -> 1400 FREEZE_SCALE_OUT
rollback terminado min 8 dentro del RTO True
servicio responde min 60 dentro del RTO False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local: costo y recuperación",
        content: "La revisión de costos funciona si es semanal y dice quién decide cuando el pronóstico se rebasa. A fin de mes, la factura solo confirma lo que el pronóstico ya decía.",
      },
    },
  ],
  iDo: {
    intro: "Ocho demos sobre el mismo job de reportes sintéticos (`CASO-IQU-045`), una por subtema. Cada una simula una falla y calcula qué queda guardado. Todo corre con la biblioteca estándar, sin cuenta en la nube ni salida a internet.",
    steps: [
      {
        demoId: "S45-T1-A-DEMO",
        subtopicId: "S45-T1-A",
        environment: "local-python",
        description: "El artefacto en el almacén de objetos, el estado en la tabla y un caché que se vacía",
        preamble:
          "El job terminó el reporte de `CASO-IQU-045`, y alguien reinicia el caché del panel justo antes de que el mensaje reaparezca. La demo guarda el artefacto y el estado en su sitio, vacía el caché y pregunta el estado a los dos lugares. No escribas aún: predice qué responde cada uno y cuántas veces se imprime el reporte.",
        code: {
          language: 'python',
          title: "demo_object_relational_cache.py",
          code: `almacen: dict[str, bytes] = {}
tabla: dict[str, str] = {}
cache: dict[str, str] = {}
impresiones = 0

def imprimir(key: str) -> None:
    global impresiones
    impresiones += 1
    almacen[f"reports/{key}.pdf"] = b"reporte sintetico"
    tabla[key] = "done"
    cache[key] = "done"  # copia para el panel

def reintento(key: str, fuente: dict[str, str]) -> str:
    if fuente.get(key) == "done":
        return "SKIP_DUP"
    imprimir(key)
    return "ACK"

imprimir("iqu-1")
cache.clear()  # el caché se reinicia
print("caché:", cache.get("iqu-1"), "| tabla:", tabla.get("iqu-1"))
print("reintento con la tabla:", reintento("iqu-1", tabla), "impresiones", impresiones)
print("reintento con el caché:", reintento("iqu-1", cache), "impresiones", impresiones)
print("artefactos", sorted(almacen))`,
          output: `caché: None | tabla: done
reintento con la tabla: SKIP_DUP impresiones 1
reintento con el caché: ACK impresiones 2
artefactos ['reports/iqu-1.pdf']`,
        },
        why: "Vaciar el caché no borró ningún dato: el artefacto sigue en el almacén y el estado en la tabla. El reintento que pregunta a la tabla responde `SKIP_DUP`. El que pregunta al caché encuentra un hueco, lo lee como «no se hizo» y sube las impresiones a 2. El archivo sigue siendo uno, porque la segunda impresión escribe sobre la misma clave.",
        retrospective:
          "El error clásico es preguntar al caché porque responde antes. Para reconocerlo en un diseño ajeno, imagina que el caché se vacía y sigue el camino del reintento. En We Do comprobarás ese diseño campo por campo: dónde va el archivo, dónde el estado y qué papel cumple la copia.",
      },
      {
        demoId: "S45-T1-B-DEMO",
        subtopicId: "S45-T1-B",
        environment: "local-python",
        description: "Backup y restore reales de una base SQLite, con las escrituras que se pierden",
        preamble:
          "El job termina un reporte por hora y la base falla después de la hora 10. La demo copia la base con el método `backup` de SQLite cada 4 h y luego repite el día con una sola copia al inicio. Después restaura la última copia y cuenta. Predice cuántos reportes se recuperan en cada caso, si el RPO es de 6 h.",
        code: {
          language: 'python',
          title: "demo_consistency_lifecycle_backups.py",
          code: `import sqlite3

RPO_H, FALLA_H = 6, 10

def simular(copia_cada_h: int) -> tuple[int, int]:
    db, respaldo = sqlite3.connect(":memory:"), sqlite3.connect(":memory:")
    db.execute("CREATE TABLE jobs (hora INTEGER, status TEXT)")
    db.commit()
    db.backup(respaldo)
    ultima_copia = 0
    for hora in range(1, FALLA_H + 1):
        with db:
            db.execute("INSERT INTO jobs VALUES (?, 'done')", (hora,))
        if hora % copia_cada_h == 0:
            db.backup(respaldo)
            ultima_copia = hora
    db.close()  # la base original se pierde
    recuperados = respaldo.execute("SELECT count(*) FROM jobs").fetchone()[0]
    return recuperados, FALLA_H - ultima_copia

for cada_h in (4, 24):
    recuperados, edad_h = simular(cada_h)
    print("copia cada", cada_h, "h: recuperados", recuperados, "de", FALLA_H,
          "| edad", edad_h, "h | cumple RPO", edad_h <= RPO_H)`,
          output: `copia cada 4 h: recuperados 8 de 10 | edad 2 h | cumple RPO True
copia cada 24 h: recuperados 0 de 10 | edad 10 h | cumple RPO False`,
        },
        why: "Con una copia cada 4 h, la última es la de la hora 8: se recuperan 8 reportes y se pierden los de las horas 9 y 10. Con una copia diaria, el respaldo sigue como estaba al empezar y se pierden los 10. El restore fue igual de rápido en los dos casos, porque el RTO y el RPO miden cosas distintas: minutos caído y datos perdidos.",
        retrospective:
          "Esta demo midió el RPO y dejó fuera el RTO, que exige cronometrar el restore hasta que el servicio responde. Pregunta: si la falla llega justo antes de la copia de la hora 8, ¿cuántas horas se pierden con la cadencia de 4 h? En We Do evaluarás las dos medidas y pedirás el ensayo cuando falte una.",
      },
      {
        demoId: "S45-T2-A-DEMO",
        subtopicId: "S45-T2-A",
        environment: "local-python",
        description: "Entrega al menos una vez: efecto antes del ack y clave que evita la segunda impresión",
        preamble:
          "Tres situaciones pasan por el mismo worker: una entrega normal, la misma entrega repetida y un trabajo de 45 s con un visibility timeout de 30 s. El trabajo lento termina bien, pero su mensaje ya había reaparecido. Predice las cuatro respuestas y cuántos reportes se imprimen en total.",
        code: {
          language: 'python',
          title: "demo_queue_event_delivery.py",
          code: `VISIBILITY_TIMEOUT_S = 30
hechos: set[str] = set()
impresos: list[str] = []

def process(key: str, processing_s: int = 5) -> str:
    if key in hechos:
        return "SKIP_DUP"
    impresos.append(key)  # el efecto va primero
    hechos.add(key)
    if processing_s >= VISIBILITY_TIMEOUT_S:
        return "ACK_TARDE"  # el mensaje ya volvió a la cola
    return "ACK"

print("primera entrega", process("job-iqu-1"))
print("reentrega", process("job-iqu-1"))
print("trabajo lento", process("job-lento", processing_s=45))
print("su reentrega", process("job-lento"))
print("impresos", impresos)`,
          output: `primera entrega ACK
reentrega SKIP_DUP
trabajo lento ACK_TARDE
su reentrega SKIP_DUP
impresos ['job-iqu-1', 'job-lento']`,
        },
        why: "Cuatro entregas producen dos reportes, uno por clave. `ACK_TARDE` avisa de que el trabajo terminó después del límite: la cola ya había puesto el mensaje a la vista de otro worker. La clave absorbe esa segunda entrega. Aquí `hechos` vive en memoria para que el recorrido se lea de un vistazo; en un worker real es una tabla, como en T2-B.",
        retrospective:
          "Dos defensas trabajan juntas: el orden evita perder el trabajo y la clave evita repetirlo. El error clásico es hacer ack al leer el mensaje «para vaciar la cola». Pregunta: ¿qué cambia en `impresos` si quitas la comprobación de la primera línea? En We Do revisarás el orden de los pasos y la clave.",
      },
      {
        demoId: "S45-T2-B-DEMO",
        subtopicId: "S45-T2-B",
        environment: "local-python",
        description: "Reintentos con tope: el venenoso termina en la DLQ con su motivo",
        preamble:
          "Llegan cuatro mensajes: `m1`, `m1` otra vez, `p9`, cuyo contenido está dañado, y `m2`. El worker intenta cada uno hasta tres veces. Predice qué pasa con `p9`, si detiene a `m2` y qué datos lo acompañan al llegar a la DLQ.",
        code: {
          language: 'python',
          title: "demo_dedup_ordering_dlq.py",
          code: `MAX_INTENTOS = 3
hechos: list[str] = []
dlq: list[dict] = []

def imprimir(msg: dict) -> None:
    if msg["monto"] is None:
        raise ValueError("monto vacío")
    hechos.append(msg["key"])

def consumir(msg: dict) -> str:
    if msg["key"] in hechos:
        return "dup"
    for intento in range(1, MAX_INTENTOS + 1):
        try:
            imprimir(msg)
            return "new"
        except ValueError as e:
            motivo = str(e)
    dlq.append({"key": msg["key"], "attempts": intento, "reason": motivo})
    return "dlq"

mensajes = [{"key": "m1", "monto": 80}, {"key": "m1", "monto": 80},
            {"key": "p9", "monto": None}, {"key": "m2", "monto": 45}]
print("salidas", [consumir(m) for m in mensajes])
print("hechos", hechos)
print("dlq", dlq)`,
          output: `salidas ['new', 'dup', 'dlq', 'new']
hechos ['m1', 'm2']
dlq [{'key': 'p9', 'attempts': 3, 'reason': 'monto vacío'}]`,
        },
        why: "`p9` falla las tres veces por el mismo motivo, y el tope evita que ocupe al worker para siempre. Por eso `m2` se procesa. La DLQ guarda la clave, los intentos y el motivo, que es lo que necesita quien decida si corregirlo o descartarlo. `hechos` conserva el orden de llegada porque aquí hay una sola partición y un solo worker.",
        retrospective:
          "Contar mensajes no sirve para comprobar este resultado: llegaron cuatro, se hicieron dos y uno está apartado. Pregunta: ¿qué comparación entre las tres listas demuestra que no se perdió ninguno? En We Do la escribirás con conjuntos y añadirás el orden.",
      },
      {
        demoId: "S45-T3-A-DEMO",
        subtopicId: "S45-T3-A",
        environment: "local-python",
        description: "Qué señal manda, cuántos workers hacen falta y cuándo se frena la entrada",
        preamble:
          "La cola del job pasa por tres momentos del día: 50, 150 y 500 mensajes pendientes. Un worker atiende bien 25 y la cuota es de 6. Predice, para cada momento, qué señal decide, cuántos workers se piden y qué se responde a quien quiere encolar más.",
        code: {
          language: 'python',
          title: "demo_compute_autoscale_net.py",
          code: `from math import ceil

UMBRAL, TARGET, CUOTA = 100, 25, 6

def scale_signal(backlog: int) -> str:
    return "backlog" if backlog >= UMBRAL else "cpu"

def capacidad(backlog: int) -> dict:
    pedidos = ceil(backlog / TARGET)
    return {
        "señal": scale_signal(backlog),
        "pedidos": pedidos,
        "asignados": min(pedidos, CUOTA),
        "entrada": "abierta" if pedidos <= CUOTA else "frenada",
    }

for backlog in (50, 150, 500):
    print(backlog, capacidad(backlog))`,
          output: `50 {'señal': 'cpu', 'pedidos': 2, 'asignados': 2, 'entrada': 'abierta'}
150 {'señal': 'backlog', 'pedidos': 6, 'asignados': 6, 'entrada': 'abierta'}
500 {'señal': 'backlog', 'pedidos': 20, 'asignados': 6, 'entrada': 'frenada'}`,
        },
        why: "Con 50 pendientes hay margen y la CPU puede decidir. Con 150, los 6 workers llegan justo a la cuota y la entrada sigue abierta. Con 500 se pedirían 20 workers que nadie va a conceder: se asignan 6 y se frena la entrada. Aceptar los 500 no los haría terminar antes; solo alargaría la espera de todos.",
        retrospective:
          "El error clásico es mirar la CPU de un worker que espera a la red y concluir que sobra capacidad. Pregunta: con 151 pendientes, ¿qué cambia en la salida? En We Do comprobarás la cuota, la carga por worker y el freno sobre casos que cumplen dos de los tres.",
      },
      {
        demoId: "S45-T3-B-DEMO",
        subtopicId: "S45-T3-B",
        environment: "local-python",
        description: "Cuatro solicitudes del worker contra una política de mínimo privilegio",
        preamble:
          "El worker de reportes hace cuatro solicitudes: guardar su reporte, escribir en el bucket de backups, pedir administración y mandar datos a un host desconocido. La política concede acciones sobre recursos concretos. Predice cuáles pasan y qué motivo se registra en cada rechazo.",
        code: {
          language: 'python',
          title: "demo_iam_private_egress.py",
          code: `PERMISOS = {("object:put", "reports-iqu"), ("queue:ack", "jobs")}
EGRESS = {"api.internal"}

def decidir(accion: str, recurso: str, host: str) -> str:
    if (accion, recurso) not in PERMISOS:
        return "DENY permiso"
    if host not in EGRESS:
        return "DENY host"
    return "ALLOW"

solicitudes = [
    ("object:put", "reports-iqu", "api.internal"),
    ("object:put", "backups-iqu", "api.internal"),
    ("iam:admin", "*", "api.internal"),
    ("object:put", "reports-iqu", "unknown.example"),
]
registro = [(accion, recurso, host, decidir(accion, recurso, host)) for accion, recurso, host in solicitudes]
for fila in registro:
    print(*fila)
print("rechazadas", sum(fila[3] != "ALLOW" for fila in registro), "de", len(registro))`,
          output: `object:put reports-iqu api.internal ALLOW
object:put backups-iqu api.internal DENY permiso
iam:admin * api.internal DENY permiso
object:put reports-iqu unknown.example DENY host
rechazadas 3 de 4`,
        },
        why: "Tres de las cuatro solicitudes se rechazan, y cada una prueba un límite distinto. La segunda es la más fácil de pasar por alto: la acción es correcta y el recurso no. La última tiene el permiso en regla y falla por el destino. El registro conserva la solicitud completa, así que se puede revisar después sin repetir la prueba.",
        retrospective:
          "El error clásico es conceder administración «mientras dura la demo» y no volver a quitarla. Pregunta: ¿qué solicitud negativa añadirías para comprobar que el worker no lee la cola de otro equipo? En We Do corregirás una política que acepta justo lo que debía rechazar.",
      },
      {
        demoId: "S45-T4-A-DEMO",
        subtopicId: "S45-T4-A",
        environment: "local-python",
        description: "Un plan que conserva los nombres y aun así borra la cola",
        preamble:
          "Tres planes llegan a revisión para el job de reportes. El primero no cambia nada, el segundo muestra un secreto y el tercero modifica una propiedad que obliga a reemplazar la cola. Los tres terminan con los mismos nombres de recursos. Predice cuáles se aprueban y qué motivo aparece en los otros dos.",
        code: {
          language: 'python',
          title: "demo_declarative_config_envs.py",
          code: `DECLARADOS = {"queue", "bucket"}

def motivos(plan: dict) -> list[str]:
    encontrados = []
    if set(plan["quedan"]) != DECLARADOS:
        encontrados.append("recursos distintos")
    if plan["entorno"] not in {"dev", "staging", "prod"}:
        encontrados.append("entorno desconocido")
    if plan["secretos"]:
        encontrados.append("secreto en el plan")
    if plan["destruye"]:
        encontrados.append("destruye " + ", ".join(plan["destruye"]))
    return encontrados

base = {"quedan": ["queue", "bucket"], "entorno": "staging", "secretos": False, "destruye": []}
planes = {
    "sin cambios": base,
    "con secreto": {**base, "entorno": "prod", "secretos": True},
    "reemplaza la cola": {**base, "destruye": ["queue"]},
}
for nombre, plan in planes.items():
    encontrados = motivos(plan)
    print(nombre, "| mismos nombres", set(plan["quedan"]) == DECLARADOS, "|", encontrados or "APPLY")`,
          output: `sin cambios | mismos nombres True | APPLY
con secreto | mismos nombres True | ['secreto en el plan']
reemplaza la cola | mismos nombres True | ['destruye queue']`,
        },
        why: "Los tres planes dejan `queue` y `bucket`, así que comparar nombres los aprobaría a todos. El tercero destruye la cola y crea otra igual: al terminar, el nombre está y los mensajes no. `motivos` reúne todo lo que encuentra en lugar de detenerse en lo primero, porque quien corrige el plan quiere la lista completa.",
        retrospective:
          "Un plan que se ejecuta sin errores también puede borrar datos. Pregunta: si de verdad necesitas reemplazar la cola, ¿qué harías con los mensajes antes del apply? En We Do separarás el plan limpio del que oculta un reemplazo, y decidirás qué hacer cuando no sabes cuántas destrucciones trae.",
      },
      {
        demoId: "S45-T4-B-DEMO",
        subtopicId: "S45-T4-B",
        environment: "local-python",
        description: "Pronóstico de gasto en PEN y pruebas de recuperación antes de añadir workers",
        preamble:
          "Es el día 15 y el equipo quiere añadir workers al job de reportes. El presupuesto del mes es de 1000 PEN sintéticos. La demo proyecta el gasto y revisa si el restore y la exportación se probaron. Predice qué caso puede crecer y qué bloquea a cada uno de los otros.",
        code: {
          language: 'python',
          title: "demo_cost_quotas_recovery_portability.py",
          code: `BUDGET_PEN, DIA, DIAS_MES = 1000, 15, 30

def bloqueos(gastado_pen: int, restore: bool, export: bool) -> list[str]:
    forecast = round(gastado_pen / DIA * DIAS_MES)
    encontrados = []
    if forecast > BUDGET_PEN:
        encontrados.append(f"forecast {forecast} PEN sobre {BUDGET_PEN}")
    if not restore:
        encontrados.append("restore sin ensayar")
    if not export:
        encontrados.append("exportación fallida")
    return encontrados

casos = {
    "410 PEN y todo probado": (410, True, True),
    "700 PEN y todo probado": (700, True, True),
    "410 PEN sin restore": (410, False, True),
}
for nombre, datos in casos.items():
    print(nombre, "->", bloqueos(*datos) or "puede crecer")`,
          output: `410 PEN y todo probado -> puede crecer
700 PEN y todo probado -> ['forecast 1400 PEN sobre 1000']
410 PEN sin restore -> ['restore sin ensayar']`,
        },
        why: "El primer caso proyecta 820 PEN y puede crecer. El segundo lleva 700, que todavía es menos que 1000, y su proyección de 1400 lo detiene a mitad de mes, cuando aún se puede corregir. El tercero gasta poco, pero nadie sabe si sus datos se recuperan. Añadir workers a ese job agranda lo que se podría perder.",
        retrospective:
          "El error clásico es dar por buena la frase «vamos por debajo del presupuesto» sin preguntar qué día del mes es. Pregunta: con 500 PEN el día 15, ¿el job puede crecer? En We Do combinarás monto, cuota y pruebas de recuperación en una sola decisión.",
      },
    ],
  },
  weDo: {
    intro: "Veinticuatro ejercicios sobre el job `CASO-IQU-045`, tres por subtema y con menos ayuda en cada paso. En E1 corriges una condición. En E2 separas el dato que falta (un campo ausente o con valor `None`) del dato que rompe una regla. En E3 decides con fichas incompletas: una regla ya rota detiene el job aunque falte otro dato, y una ficha con huecos nunca recibe `CONTINUE`. Cambia la decisión y deja los datos de los casos como están.",
    steps: [
      {
        id: "S45-T1-A-E1",
        subtopicId: "S45-T1-A",
        kind: "guided",
        title: "ADR: object y relacional, no cache",
        preamble:
          "- **Contexto:** el ADR de almacenes del job de reportes llega con cinco variantes, y el revisor actual aprueba justo las dos que ponen el caché al mando.\n- **Meta:** escribir la condición completa: archivo en `object`, transacciones en `relational`, caché sin autoridad y con vencimiento.\n- **Éxito:** solo `normal` imprime `PASS`.\n- **Límites:** no cambies los datos de los casos.",
        instruction:
          "S45-T1-A-E1 · 1. Ejecuta el starter y marca las líneas que no esperabas.\n2. Exige el almacén correcto para el archivo y para las transacciones.\n3. Añade las dos condiciones del caché.\n4. Salida: una línea por caso, con `PASS` o `REDESIGN_PERSISTENCE`.",
        hint: "El starter aprueba si algo está mal. ¿Qué debería ser cierto en un ADR sano?",
        hints: [
          "El starter aprueba si algo está mal. ¿Qué debería ser cierto en un ADR sano?",
          "Son cuatro condiciones unidas con `and`. La del caché se niega con `not`, y el TTL se compara con 0.",
        ],
        edgeCases: ["el PDF guardado en la tabla", "TTL en 0, una copia que no vence", "los datos de CASO-IQU-045-1A son sintéticos"],
        tests: "Cinco casos: `normal` pasa y cada uno de los otros rompe una sola condición.",
        feedback:
          "Cada caso adverso tiene un solo defecto, así que un predicado al que le falte una condición aprueba uno de ellos. `sin_vencimiento` es el más discreto: el caché no manda, pero su copia puede quedarse vieja sin límite.",
        retrospective:
          "El revisor original no tenía datos malos, tenía la pregunta al revés: buscaba fallas y las premiaba. Pregunta: ¿qué línea cambia si olvidas el TTL? En E2 la ficha puede llegar con un campo vacío.",
        starterCode: {
          language: 'python',
          title: "s45-t1-a-e1.py",
          code: `# CASO-IQU-045-1A · dónde vive cada dato (sintético)
base = {
    "case_id": "CASO-IQU-045-1A",
    "blob_store": "object", "transactions": "relational",
    "cache_authoritative": False, "cache_ttl_s": 300,
}
casos = {
    "normal": base,
    "pdf_en_tabla": {**base, "blob_store": "relational"},
    "estado_en_cache": {**base, "transactions": "cache"},
    "cache_manda": {**base, "cache_authoritative": True},
    "sin_vencimiento": {**base, "cache_ttl_s": 0},
}
for nombre, record in casos.items():
    # DEFECT: aprueba dos diseños rotos y rechaza el sano
    meets_contract = record["cache_authoritative"] or record["transactions"] == "cache"
    status = "PASS" if meets_contract else "REDESIGN_PERSISTENCE"
    print("S45-T1-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t1-a-e1.py",
          code: `base = {
    "case_id": "CASO-IQU-045-1A",
    "blob_store": "object", "transactions": "relational",
    "cache_authoritative": False, "cache_ttl_s": 300,
}
casos = {
    "normal": base,
    "pdf_en_tabla": {**base, "blob_store": "relational"},
    "estado_en_cache": {**base, "transactions": "cache"},
    "cache_manda": {**base, "cache_authoritative": True},
    "sin_vencimiento": {**base, "cache_ttl_s": 0},
}
for nombre, record in casos.items():
    meets_contract = (
        record["blob_store"] == "object"
        and record["transactions"] == "relational"
        and not record["cache_authoritative"]
        and record["cache_ttl_s"] > 0
    )
    status = "PASS" if meets_contract else "REDESIGN_PERSISTENCE"
    print("S45-T1-A", nombre, status)
`,
          output: `S45-T1-A normal PASS
S45-T1-A pdf_en_tabla REDESIGN_PERSISTENCE
S45-T1-A estado_en_cache REDESIGN_PERSISTENCE
S45-T1-A cache_manda REDESIGN_PERSISTENCE
S45-T1-A sin_vencimiento REDESIGN_PERSISTENCE`,
        },
      },
      {
        id: "S45-T1-A-E2",
        subtopicId: "S45-T1-A",
        kind: "independent",
        title: "Tres rutas de stores (PASS / REDESIGN / MISSING)",
        preamble:
          "- **Contexto:** algunas fichas del ADR llegan sin el campo del TTL y otras lo traen con `None`, porque nadie lo decidió todavía.\n- **Meta:** que `assess` devuelva `PASS`, `REDESIGN_PERSISTENCE` o `MISSING:cache_ttl_s`.\n- **Éxito:** `sin_campo_ttl` y `ttl_none` reciben la misma respuesta; `sin_vencimiento`, otra.\n- **Límites:** busca los huecos antes de juzgar el diseño y no inventes un TTL.",
        instruction:
          "S45-T1-A-E2 · 1. Ejecuta el starter y compara `sin_campo_ttl` con `ttl_none`.\n2. Haz que `missing` incluya también los campos que valen `None`.\n3. Completa la condición con las dos reglas que faltan.\n4. Salida: una línea por caso con su respuesta.",
        hint: "Restar conjuntos de nombres dice qué campos están escritos, y no si tienen un valor.",
        hints: [
          "Restar conjuntos de nombres dice qué campos están escritos, y no si tienen un valor.",
          "Recorre `CAMPOS` y conserva los que cumplen `record.get(campo) is None`. Con `not record.get(campo)`, un `False` o un 0 válidos también parecerían huecos.",
        ],
        edgeCases: ["campo ausente", "campo con None", "TTL en 0, que es un valor y rompe la regla"],
        tests: "Siete casos: un `PASS`, cuatro `REDESIGN_PERSISTENCE` y dos `MISSING:cache_ttl_s`.",
        feedback:
          "Un 0 y un `None` se parecen en un `if`, y aquí significan cosas distintas: el 0 es una decisión equivocada y el `None` es una decisión pendiente. Por eso la comparación es con `None`.",
        retrospective:
          "Separar «falta» de «está mal» cambia a quién le escribes: a quien debe completar el ADR o a quien debe rediseñar. Pregunta: ¿qué imprimiría `normal` si usaras `not record.get(campo)`? En E3 una ficha tendrá los dos problemas a la vez.",
        starterCode: {
          language: 'python',
          title: "s45-t1-a-e2.py",
          code: `# CASO-IQU-045-1A · tres respuestas para una ficha (sintético)
# DEFECT: un campo con None cuenta como dato y faltan dos reglas
CAMPOS = ("blob_store", "transactions", "cache_authoritative", "cache_ttl_s")

def assess(record: dict) -> str:
    missing = sorted(set(CAMPOS) - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["blob_store"] == "object"
        and record["transactions"] == "relational"
    )
    return "PASS" if cumple else "REDESIGN_PERSISTENCE"

base = {
    "case_id": "CASO-IQU-045-1A",
    "blob_store": "object", "transactions": "relational",
    "cache_authoritative": False, "cache_ttl_s": 300,
}
casos = {
    "normal": base,
    "pdf_en_tabla": {**base, "blob_store": "relational"},
    "estado_en_cache": {**base, "transactions": "cache"},
    "cache_manda": {**base, "cache_authoritative": True},
    "sin_vencimiento": {**base, "cache_ttl_s": 0},
    "sin_campo_ttl": {k: v for k, v in base.items() if k != "cache_ttl_s"},
    "ttl_none": {**base, "cache_ttl_s": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t1-a-e2.py",
          code: `CAMPOS = ("blob_store", "transactions", "cache_authoritative", "cache_ttl_s")

def assess(record: dict) -> str:
    missing = [campo for campo in CAMPOS if record.get(campo) is None]
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["blob_store"] == "object"
        and record["transactions"] == "relational"
        and not record["cache_authoritative"]
        and record["cache_ttl_s"] > 0
    )
    return "PASS" if cumple else "REDESIGN_PERSISTENCE"

base = {
    "case_id": "CASO-IQU-045-1A",
    "blob_store": "object", "transactions": "relational",
    "cache_authoritative": False, "cache_ttl_s": 300,
}
casos = {
    "normal": base,
    "pdf_en_tabla": {**base, "blob_store": "relational"},
    "estado_en_cache": {**base, "transactions": "cache"},
    "cache_manda": {**base, "cache_authoritative": True},
    "sin_vencimiento": {**base, "cache_ttl_s": 0},
    "sin_campo_ttl": {k: v for k, v in base.items() if k != "cache_ttl_s"},
    "ttl_none": {**base, "cache_ttl_s": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `normal PASS
pdf_en_tabla REDESIGN_PERSISTENCE
estado_en_cache REDESIGN_PERSISTENCE
cache_manda REDESIGN_PERSISTENCE
sin_vencimiento REDESIGN_PERSISTENCE
sin_campo_ttl MISSING:cache_ttl_s
ttl_none MISSING:cache_ttl_s`,
        },
      },
      {
        id: "S45-T1-A-E3",
        subtopicId: "S45-T1-A",
        kind: "transfer",
        title: "Decide stores: CONTINUE o WRITE_STORE_ADR",
        preamble:
          "- **Contexto:** antes de desplegar, el job consulta su ADR. Una de las fichas pone el caché al mando y además no dice el TTL.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REDESIGN_PERSISTENCE` o `WRITE_STORE_ADR`.\n- **Éxito:** `cache_manda_sin_ttl` se rediseña; `ttl_none` pide completar el ADR.\n- **Límites:** ninguna ficha con huecos recibe `CONTINUE`.",
        instruction:
          "S45-T1-A-E3 · 1. Ejecuta el starter: dos fichas incompletas siguen adelante.\n2. Cambia el orden: primero las reglas rotas, después los huecos.\n3. Corrige la respuesta de los huecos y añade a `REGLAS` la condición del archivo.\n4. Salida: una decisión por caso.",
        hint: "Si el caché ya manda, ¿saber el TTL cambiaría la decisión?",
        hints: [
          "Si el caché ya manda, ¿saber el TTL cambiaría la decisión?",
          "`rota` ya ignora las reglas cuyos datos faltan, así que puedes llamarla antes de mirar los huecos. La regla que falta lee solo `blob_store`.",
        ],
        edgeCases: ["regla rota y hueco en la misma ficha", "hueco sin ninguna regla rota", "TTL en 0"],
        tests: "Seis casos: un `CONTINUE`, cuatro `REDESIGN_PERSISTENCE` y un `WRITE_STORE_ADR`.",
        feedback:
          "En E2 el hueco iba primero porque el formulario se devolvía para completarlo. Aquí hay que decidir, y un dato que falta no puede arreglar una regla que ya está rota. Pedir el TTL de un diseño que se va a descartar solo retrasa el rediseño.",
        retrospective:
          "El orden de las preguntas cambió con el propósito: revisar un formulario o autorizar un despliegue. Pregunta: ¿qué ficha recibiría una respuesta distinta si dejaras los huecos primero?",
        starterCode: {
          language: 'python',
          title: "s45-t1-a-e3.py",
          code: `# CASO-IQU-045-1A · decidir con una ficha incompleta (sintético)
# DEFECT: la ficha con huecos sigue adelante y falta una regla en la lista
CAMPOS = ("blob_store", "transactions", "cache_authoritative", "cache_ttl_s")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("transactions",), lambda r: r["transactions"] == "relational"),
    (("cache_authoritative",), lambda r: not r["cache_authoritative"]),
    (("cache_ttl_s",), lambda r: r["cache_ttl_s"] > 0),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(record.get(c) is None for c in CAMPOS):
        return "CONTINUE"
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "REDESIGN_PERSISTENCE"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-1A",
    "blob_store": "object", "transactions": "relational",
    "cache_authoritative": False, "cache_ttl_s": 300,
}
casos = {
    "normal": base,
    "pdf_en_tabla": {**base, "blob_store": "relational"},
    "estado_en_cache": {**base, "transactions": "cache"},
    "ttl_none": {**base, "cache_ttl_s": None},
    "cache_manda_sin_ttl": {**base, "cache_authoritative": True, "cache_ttl_s": None},
    "sin_vencimiento": {**base, "cache_ttl_s": 0},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t1-a-e3.py",
          code: `CAMPOS = ("blob_store", "transactions", "cache_authoritative", "cache_ttl_s")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("blob_store",), lambda r: r["blob_store"] == "object"),
    (("transactions",), lambda r: r["transactions"] == "relational"),
    (("cache_authoritative",), lambda r: not r["cache_authoritative"]),
    (("cache_ttl_s",), lambda r: r["cache_ttl_s"] > 0),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "REDESIGN_PERSISTENCE"
    if any(record.get(c) is None for c in CAMPOS):
        return "WRITE_STORE_ADR"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-1A",
    "blob_store": "object", "transactions": "relational",
    "cache_authoritative": False, "cache_ttl_s": 300,
}
casos = {
    "normal": base,
    "pdf_en_tabla": {**base, "blob_store": "relational"},
    "estado_en_cache": {**base, "transactions": "cache"},
    "ttl_none": {**base, "cache_ttl_s": None},
    "cache_manda_sin_ttl": {**base, "cache_authoritative": True, "cache_ttl_s": None},
    "sin_vencimiento": {**base, "cache_ttl_s": 0},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `normal CONTINUE
pdf_en_tabla REDESIGN_PERSISTENCE
estado_en_cache REDESIGN_PERSISTENCE
ttl_none WRITE_STORE_ADR
cache_manda_sin_ttl REDESIGN_PERSISTENCE
sin_vencimiento REDESIGN_PERSISTENCE`,
        },
      },
      {
        id: "S45-T1-B-E1",
        subtopicId: "S45-T1-B",
        kind: "guided",
        title: "Restore dentro de RPO y RTO",
        preamble:
          "- **Contexto:** hay cinco ensayos de restore del job `CASO-IQU-045-1B`, con un RPO de 6 h y un RTO de 30 min.\n- **Meta:** aprobar solo los ensayos con copia reciente, restore a tiempo y lectura de las propias escrituras.\n- **Éxito:** pasan `normal` y `en_el_limite`; los otros tres declaran riesgo.\n- **Límites:** no cambies los plazos ni las medidas.",
        instruction:
          "S45-T1-B-E1 · 1. Ejecuta el starter y busca qué dos ensayos aprueba.\n2. Corrige el sentido de las dos comparaciones.\n3. Exige además `read-after-write`.\n4. Salida: una línea por caso, con `PASS` o `DECLARE_RECOVERY_RISK`.",
        hint: "Lee la condición en voz alta: aprueba si la copia es más vieja que el plazo.",
        hints: [
          "Lee la condición en voz alta: aprueba si la copia es más vieja que el plazo.",
          "Cumplir justo el plazo es cumplirlo, así que la comparación admite la igualdad. Las tres condiciones tienen que ser ciertas a la vez.",
        ],
        edgeCases: ["copia de 6 h con RPO de 6 h", "restore de 30 min con RTO de 30", "consistencia eventual con tiempos correctos"],
        tests: "Cinco casos: dos `PASS`, uno de ellos en el límite exacto, y tres `DECLARE_RECOVERY_RISK` con un solo defecto cada uno.",
        feedback:
          "`en_el_limite` distingue `<=` de `<`. `lectura_atrasada` tiene los tiempos en regla y no pasa: tras un reinicio, el worker podría leer un estado viejo y repetir el trabajo.",
        retrospective:
          "Tres medidas independientes necesitan tres condiciones. El error clásico es comprobar el RTO y suponer que el RPO viene incluido. Pregunta: ¿cuál de los dos mejoras si copias más seguido? En E2 aparecerán ensayos sin cronometrar.",
        starterCode: {
          language: 'python',
          title: "s45-t1-b-e1.py",
          code: `# CASO-IQU-045-1B · backup y restore medidos (sintético)
base = {
    "case_id": "CASO-IQU-045-1B",
    "consistency": "read-after-write", "backup_age_h": 4, "rpo_h": 6,
    "restore_minutes": 25, "rto_minutes": 30,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backup_age_h": 6, "restore_minutes": 30},
    "copia_vieja": {**base, "backup_age_h": 7},
    "restore_lento": {**base, "restore_minutes": 45},
    "lectura_atrasada": {**base, "consistency": "eventual"},
}
for nombre, record in casos.items():
    # DEFECT: aprueba lo que se pasó del plazo
    meets_contract = record["backup_age_h"] > record["rpo_h"] or record["restore_minutes"] > record["rto_minutes"]
    status = "PASS" if meets_contract else "DECLARE_RECOVERY_RISK"
    print("S45-T1-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t1-b-e1.py",
          code: `base = {
    "case_id": "CASO-IQU-045-1B",
    "consistency": "read-after-write", "backup_age_h": 4, "rpo_h": 6,
    "restore_minutes": 25, "rto_minutes": 30,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backup_age_h": 6, "restore_minutes": 30},
    "copia_vieja": {**base, "backup_age_h": 7},
    "restore_lento": {**base, "restore_minutes": 45},
    "lectura_atrasada": {**base, "consistency": "eventual"},
}
for nombre, record in casos.items():
    meets_contract = (
        record["consistency"] == "read-after-write"
        and record["backup_age_h"] <= record["rpo_h"]
        and record["restore_minutes"] <= record["rto_minutes"]
    )
    status = "PASS" if meets_contract else "DECLARE_RECOVERY_RISK"
    print("S45-T1-B", nombre, status)
`,
          output: `S45-T1-B normal PASS
S45-T1-B en_el_limite PASS
S45-T1-B copia_vieja DECLARE_RECOVERY_RISK
S45-T1-B restore_lento DECLARE_RECOVERY_RISK
S45-T1-B lectura_atrasada DECLARE_RECOVERY_RISK`,
        },
      },
      {
        id: "S45-T1-B-E2",
        subtopicId: "S45-T1-B",
        kind: "independent",
        title: "Tres rutas de restore (PASS / RIESGO / MISSING)",
        preamble:
          "- **Contexto:** dos fichas dicen que hubo backup y no traen los minutos del restore: en una falta el campo y en la otra vale `None`.\n- **Meta:** que `assess` devuelva `PASS`, `DECLARE_RECOVERY_RISK` o `MISSING:restore_minutes`.\n- **Éxito:** las dos fichas sin medida reciben la misma respuesta.\n- **Límites:** no declares un riesgo que nadie midió y no rellenes los minutos.",
        instruction:
          "S45-T1-B-E2 · 1. Ejecuta el starter y mira qué responde a `restore_none`.\n2. Trata igual el campo ausente y el campo con `None`.\n3. Añade las dos reglas que el starter no comprueba.\n4. Salida: una línea por caso con su respuesta.",
        hint: "El starter aprueba un restore de 45 min. ¿Qué regla no está mirando?",
        hints: [
          "El starter aprueba un restore de 45 min. ¿Qué regla no está mirando?",
          "Construye `missing` con los campos de `CAMPOS` cuyo `record.get(campo)` es `None`. Hazlo antes de comparar, porque Python no compara `None` con un número.",
        ],
        edgeCases: ["campo ausente", "campo con None", "medidas justo en el límite"],
        tests: "Siete casos: dos `PASS`, tres `DECLARE_RECOVERY_RISK` y dos `MISSING:restore_minutes`.",
        feedback:
          "Si comparas antes de buscar los huecos, `restore_none` detiene el programa con un `TypeError`. El orden de las ramas evita ese error y da una respuesta útil: falta un ensayo.",
        retrospective:
          "Un backup sin restore medido no es un éxito ni un fracaso, porque todavía no hay resultado. Pregunta: ¿a quién le pedirías el dato que falta? En E3 una ficha tendrá la copia vencida y el restore sin medir.",
        starterCode: {
          language: 'python',
          title: "s45-t1-b-e2.py",
          code: `# CASO-IQU-045-1B · tres respuestas para una ficha (sintético)
# DEFECT: un campo con None cuenta como dato y faltan dos reglas
CAMPOS = ("consistency", "backup_age_h", "rpo_h", "restore_minutes", "rto_minutes")

def assess(record: dict) -> str:
    missing = sorted(set(CAMPOS) - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = record["backup_age_h"] <= record["rpo_h"]
    return "PASS" if cumple else "DECLARE_RECOVERY_RISK"

base = {
    "case_id": "CASO-IQU-045-1B",
    "consistency": "read-after-write", "backup_age_h": 4, "rpo_h": 6,
    "restore_minutes": 25, "rto_minutes": 30,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backup_age_h": 6, "restore_minutes": 30},
    "copia_vieja": {**base, "backup_age_h": 7},
    "restore_lento": {**base, "restore_minutes": 45},
    "lectura_atrasada": {**base, "consistency": "eventual"},
    "sin_campo_restore": {k: v for k, v in base.items() if k != "restore_minutes"},
    "restore_none": {**base, "restore_minutes": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t1-b-e2.py",
          code: `CAMPOS = ("consistency", "backup_age_h", "rpo_h", "restore_minutes", "rto_minutes")

def assess(record: dict) -> str:
    missing = [campo for campo in CAMPOS if record.get(campo) is None]
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["consistency"] == "read-after-write"
        and record["backup_age_h"] <= record["rpo_h"]
        and record["restore_minutes"] <= record["rto_minutes"]
    )
    return "PASS" if cumple else "DECLARE_RECOVERY_RISK"

base = {
    "case_id": "CASO-IQU-045-1B",
    "consistency": "read-after-write", "backup_age_h": 4, "rpo_h": 6,
    "restore_minutes": 25, "rto_minutes": 30,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backup_age_h": 6, "restore_minutes": 30},
    "copia_vieja": {**base, "backup_age_h": 7},
    "restore_lento": {**base, "restore_minutes": 45},
    "lectura_atrasada": {**base, "consistency": "eventual"},
    "sin_campo_restore": {k: v for k, v in base.items() if k != "restore_minutes"},
    "restore_none": {**base, "restore_minutes": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `normal PASS
en_el_limite PASS
copia_vieja DECLARE_RECOVERY_RISK
restore_lento DECLARE_RECOVERY_RISK
lectura_atrasada DECLARE_RECOVERY_RISK
sin_campo_restore MISSING:restore_minutes
restore_none MISSING:restore_minutes`,
        },
      },
      {
        id: "S45-T1-B-E3",
        subtopicId: "S45-T1-B",
        kind: "transfer",
        title: "Decide recovery: drill o riesgo",
        preamble:
          "- **Contexto:** el equipo decide si el job puede depender de esta base. Una ficha tiene una copia de 24 h y ningún restore medido.\n- **Meta:** que `decide` devuelva `CONTINUE`, `DECLARE_RECOVERY_RISK` o `RUN_RESTORE_DRILL`.\n- **Éxito:** `copia_vieja_sin_restore` declara el riesgo; `restore_none` pide el ensayo.\n- **Límites:** no conviertas una medida ausente en permiso para seguir.",
        instruction:
          "S45-T1-B-E3 · 1. Ejecuta el starter y encuentra las fichas incompletas que dejó pasar.\n2. Pregunta primero por las reglas rotas y después por los huecos.\n3. Devuelve la petición de ensayo cuando falte una medida y añade a `REGLAS` la consistencia.\n4. Salida: una decisión por caso.",
        hint: "Una copia de 24 h ya rompe el RPO de 6 h, dure lo que dure el restore.",
        hints: [
          "Una copia de 24 h ya rompe el RPO de 6 h, dure lo que dure el restore.",
          "Mueve el bloque de `rota` por encima del bloque de huecos. La regla nueva lee el campo `consistency` y exige `read-after-write`.",
        ],
        edgeCases: ["copia vencida y restore sin medir", "restore sin medir y lo demás en regla", "consistencia eventual"],
        tests: "Seis casos: dos `CONTINUE`, tres `DECLARE_RECOVERY_RISK` y un `RUN_RESTORE_DRILL`.",
        feedback:
          "Ensayar el restore de una copia vencida mediría cuánto tardas en recuperar datos que ya no sirven. Por eso el riesgo se declara primero y el ensayo se pide cuando es lo único que falta.",
        retrospective:
          "La pregunta útil es qué dato podría cambiar la decisión. Con la copia vencida, ninguno. Pregunta: ¿qué harías si el ensayo pedido diera 45 min con un RTO de 30?",
        starterCode: {
          language: 'python',
          title: "s45-t1-b-e3.py",
          code: `# CASO-IQU-045-1B · decidir con una ficha incompleta (sintético)
# DEFECT: la ficha con huecos sigue adelante y falta una regla en la lista
CAMPOS = ("consistency", "backup_age_h", "rpo_h", "restore_minutes", "rto_minutes")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("backup_age_h", "rpo_h"), lambda r: r["backup_age_h"] <= r["rpo_h"]),
    (("restore_minutes", "rto_minutes"), lambda r: r["restore_minutes"] <= r["rto_minutes"]),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(record.get(c) is None for c in CAMPOS):
        return "CONTINUE"
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "DECLARE_RECOVERY_RISK"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-1B",
    "consistency": "read-after-write", "backup_age_h": 4, "rpo_h": 6,
    "restore_minutes": 25, "rto_minutes": 30,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backup_age_h": 6, "restore_minutes": 30},
    "restore_lento": {**base, "restore_minutes": 45},
    "lectura_atrasada": {**base, "consistency": "eventual"},
    "restore_none": {**base, "restore_minutes": None},
    "copia_vieja_sin_restore": {**base, "backup_age_h": 24, "restore_minutes": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t1-b-e3.py",
          code: `CAMPOS = ("consistency", "backup_age_h", "rpo_h", "restore_minutes", "rto_minutes")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("consistency",), lambda r: r["consistency"] == "read-after-write"),
    (("backup_age_h", "rpo_h"), lambda r: r["backup_age_h"] <= r["rpo_h"]),
    (("restore_minutes", "rto_minutes"), lambda r: r["restore_minutes"] <= r["rto_minutes"]),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "DECLARE_RECOVERY_RISK"
    if any(record.get(c) is None for c in CAMPOS):
        return "RUN_RESTORE_DRILL"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-1B",
    "consistency": "read-after-write", "backup_age_h": 4, "rpo_h": 6,
    "restore_minutes": 25, "rto_minutes": 30,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backup_age_h": 6, "restore_minutes": 30},
    "restore_lento": {**base, "restore_minutes": 45},
    "lectura_atrasada": {**base, "consistency": "eventual"},
    "restore_none": {**base, "restore_minutes": None},
    "copia_vieja_sin_restore": {**base, "backup_age_h": 24, "restore_minutes": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `normal CONTINUE
en_el_limite CONTINUE
restore_lento DECLARE_RECOVERY_RISK
lectura_atrasada DECLARE_RECOVERY_RISK
restore_none RUN_RESTORE_DRILL
copia_vieja_sin_restore DECLARE_RECOVERY_RISK`,
        },
      },
      {
        id: "S45-T2-A-E1",
        subtopicId: "S45-T2-A",
        kind: "guided",
        title: "At-least-once con ack post-efecto",
        preamble:
          "- **Contexto:** seis políticas describen los pasos del worker en `steps`, en el orden en que ocurren. El revisor aprueba dos que pierden o repiten reportes.\n- **Meta:** aprobar solo la política con entrega `at-least-once`, los dos guardados, el ack al final, una clave y espera entre reintentos.\n- **Éxito:** solo `normal` imprime `PASS`.\n- **Límites:** no reordenes los pasos de los casos.",
        instruction:
          "S45-T2-A-E1 · 1. Ejecuta el starter y mira los `steps` de lo que aprueba.\n2. Exige que `ack` sea el último paso.\n3. Exige los dos guardados, la clave, la entrega y el backoff.\n4. Salida: una línea por caso, con `PASS` o `NACK_AND_RETRY`.",
        hint: "`steps[-1]` es el último paso. ¿Cuál debería ser?",
        hints: [
          "`steps[-1]` es el último paso. ¿Cuál debería ser?",
          "Que `ack` esté al final no garantiza que se haya guardado todo antes. Compara el conjunto de los dos guardados con `set(record[\"steps\"])`.",
        ],
        edgeCases: ["ack al final sin guardar el estado", "clave vacía", "at-most-once, que puede perder el mensaje"],
        tests: "Seis casos: `normal` pasa y cada uno de los otros cinco rompe una sola condición.",
        feedback:
          "`sin_estado` termina en `ack` y aun así pierde información: el PDF existe y la tabla no lo sabe, de modo que una reentrega lo imprime otra vez. Por eso hace falta comprobar el orden y también los guardados.",
        retrospective:
          "Leer el orden real de los pasos dice más que un campo llamado `ack_correcto`. Pregunta: ¿qué se pierde con `at-most-once` si el worker muere al empezar? En E2 habrá políticas sin backoff declarado.",
        starterCode: {
          language: 'python',
          title: "s45-t2-a-e1.py",
          code: `# CASO-IQU-045-2A · política de entrega del worker (sintético)
base = {
    "case_id": "CASO-IQU-045-2A",
    "delivery": "at-least-once", "steps": ["save_artifact", "save_status", "ack"],
    "idempotency_key": "job-iqu-1", "backoff": True,
}
casos = {
    "normal": base,
    "ack_primero": {**base, "steps": ["ack", "save_artifact", "save_status"]},
    "sin_estado": {**base, "steps": ["save_artifact", "ack"]},
    "clave_vacia": {**base, "idempotency_key": ""},
    "entrega_unica": {**base, "delivery": "at-most-once"},
    "sin_espera": {**base, "backoff": False},
}
for nombre, record in casos.items():
    # DEFECT: aprueba dos políticas que pierden o repiten reportes
    meets_contract = record["steps"][0] == "ack" or record["idempotency_key"] == ""
    status = "PASS" if meets_contract else "NACK_AND_RETRY"
    print("S45-T2-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t2-a-e1.py",
          code: `base = {
    "case_id": "CASO-IQU-045-2A",
    "delivery": "at-least-once", "steps": ["save_artifact", "save_status", "ack"],
    "idempotency_key": "job-iqu-1", "backoff": True,
}
casos = {
    "normal": base,
    "ack_primero": {**base, "steps": ["ack", "save_artifact", "save_status"]},
    "sin_estado": {**base, "steps": ["save_artifact", "ack"]},
    "clave_vacia": {**base, "idempotency_key": ""},
    "entrega_unica": {**base, "delivery": "at-most-once"},
    "sin_espera": {**base, "backoff": False},
}
for nombre, record in casos.items():
    meets_contract = (
        record["delivery"] == "at-least-once"
        and record["steps"][-1] == "ack"
        and {"save_artifact", "save_status"} <= set(record["steps"])
        and record["idempotency_key"] != ""
        and record["backoff"]
    )
    status = "PASS" if meets_contract else "NACK_AND_RETRY"
    print("S45-T2-A", nombre, status)
`,
          output: `S45-T2-A normal PASS
S45-T2-A ack_primero NACK_AND_RETRY
S45-T2-A sin_estado NACK_AND_RETRY
S45-T2-A clave_vacia NACK_AND_RETRY
S45-T2-A entrega_unica NACK_AND_RETRY
S45-T2-A sin_espera NACK_AND_RETRY`,
        },
      },
      {
        id: "S45-T2-A-E2",
        subtopicId: "S45-T2-A",
        kind: "independent",
        title: "Tres rutas de delivery (PASS / NACK / MISSING)",
        preamble:
          "- **Contexto:** dos fichas no dicen si hay espera entre reintentos, y otra dice claramente que no la hay.\n- **Meta:** que `assess` devuelva `PASS`, `NACK_AND_RETRY` o `MISSING:backoff`.\n- **Éxito:** `sin_espera` es una política rota; `backoff_none` es una pregunta pendiente.\n- **Límites:** no supongas que hay backoff porque lo demás esté bien.",
        instruction:
          "S45-T2-A-E2 · 1. Ejecuta el starter y compara `sin_espera`, `sin_campo_backoff` y `backoff_none`.\n2. Incluye en `missing` los campos con `None`.\n3. Completa la condición con el orden del ack y el backoff.\n4. Salida: una línea por caso con su respuesta.",
        hint: "`False` y `None` no dicen lo mismo: uno responde «no» y el otro no responde.",
        hints: [
          "`False` y `None` no dicen lo mismo: uno responde «no» y el otro no responde.",
          "Con `record.get(campo) is None`, el `False` de `sin_espera` llega hasta las reglas. Allí lo rechaza la condición del backoff.",
        ],
        edgeCases: ["backoff en False", "backoff en None", "campo backoff ausente"],
        tests: "Ocho casos: un `PASS`, cinco `NACK_AND_RETRY` y dos `MISSING:backoff`.",
        feedback:
          "Reintentar sin espera insiste mil veces sobre un servicio caído, y eso ya es un problema conocido. No saber si hay espera pide mirar la configuración de la cola. Las dos respuestas mueven a personas distintas.",
        retrospective:
          "Un booleano con `None` tiene tres estados, y cada uno pide una acción. Pregunta: ¿qué pasaría en producción si leyeras `backoff_none` como «sí»? En E3 una ficha hace ack primero y tampoco declara el backoff.",
        starterCode: {
          language: 'python',
          title: "s45-t2-a-e2.py",
          code: `# CASO-IQU-045-2A · tres respuestas para una ficha (sintético)
# DEFECT: un campo con None cuenta como dato y faltan dos reglas
CAMPOS = ("delivery", "steps", "idempotency_key", "backoff")

def assess(record: dict) -> str:
    missing = sorted(set(CAMPOS) - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["delivery"] == "at-least-once"
        and {"save_artifact", "save_status"} <= set(record["steps"])
        and record["idempotency_key"] != ""
    )
    return "PASS" if cumple else "NACK_AND_RETRY"

base = {
    "case_id": "CASO-IQU-045-2A",
    "delivery": "at-least-once", "steps": ["save_artifact", "save_status", "ack"],
    "idempotency_key": "job-iqu-1", "backoff": True,
}
casos = {
    "normal": base,
    "ack_primero": {**base, "steps": ["ack", "save_artifact", "save_status"]},
    "sin_estado": {**base, "steps": ["save_artifact", "ack"]},
    "clave_vacia": {**base, "idempotency_key": ""},
    "entrega_unica": {**base, "delivery": "at-most-once"},
    "sin_espera": {**base, "backoff": False},
    "sin_campo_backoff": {k: v for k, v in base.items() if k != "backoff"},
    "backoff_none": {**base, "backoff": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t2-a-e2.py",
          code: `CAMPOS = ("delivery", "steps", "idempotency_key", "backoff")

def assess(record: dict) -> str:
    missing = [campo for campo in CAMPOS if record.get(campo) is None]
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["delivery"] == "at-least-once"
        and record["steps"][-1] == "ack"
        and {"save_artifact", "save_status"} <= set(record["steps"])
        and record["idempotency_key"] != ""
        and record["backoff"]
    )
    return "PASS" if cumple else "NACK_AND_RETRY"

base = {
    "case_id": "CASO-IQU-045-2A",
    "delivery": "at-least-once", "steps": ["save_artifact", "save_status", "ack"],
    "idempotency_key": "job-iqu-1", "backoff": True,
}
casos = {
    "normal": base,
    "ack_primero": {**base, "steps": ["ack", "save_artifact", "save_status"]},
    "sin_estado": {**base, "steps": ["save_artifact", "ack"]},
    "clave_vacia": {**base, "idempotency_key": ""},
    "entrega_unica": {**base, "delivery": "at-most-once"},
    "sin_espera": {**base, "backoff": False},
    "sin_campo_backoff": {k: v for k, v in base.items() if k != "backoff"},
    "backoff_none": {**base, "backoff": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `normal PASS
ack_primero NACK_AND_RETRY
sin_estado NACK_AND_RETRY
clave_vacia NACK_AND_RETRY
entrega_unica NACK_AND_RETRY
sin_espera NACK_AND_RETRY
sin_campo_backoff MISSING:backoff
backoff_none MISSING:backoff`,
        },
      },
      {
        id: "S45-T2-A-E3",
        subtopicId: "S45-T2-A",
        kind: "transfer",
        title: "Decide delivery: CONTINUE o VERIFY",
        preamble:
          "- **Contexto:** el worker va a conectarse a una cola nueva. Una ficha confirma antes de guardar y además no declara el backoff.\n- **Meta:** que `decide` devuelva `CONTINUE`, `NACK_AND_RETRY` o `VERIFY_DELIVERY_SEMANTICS`.\n- **Éxito:** `ack_primero_sin_backoff` se rechaza; `backoff_none` pide verificar.\n- **Límites:** una política a medias no recibe `CONTINUE`.",
        instruction:
          "S45-T2-A-E3 · 1. Ejecuta el starter y localiza las tres decisiones equivocadas.\n2. Evalúa las reglas rotas antes que los huecos.\n3. Cambia la respuesta de los huecos y añade a `REGLAS` la clave no vacía.\n4. Salida: una decisión por caso.",
        hint: "Una política que confirma antes de guardar pierde reportes con cualquier backoff.",
        hints: [
          "Una política que confirma antes de guardar pierde reportes con cualquier backoff.",
          "La clave vacía es un valor escrito, así que no cuenta como hueco. Necesita su propia regla, que lea `idempotency_key`.",
        ],
        edgeCases: ["ack primero y backoff sin declarar", "clave vacía", "entrega at-most-once"],
        tests: "Siete casos: un `CONTINUE`, cinco `NACK_AND_RETRY` y un `VERIFY_DELIVERY_SEMANTICS`.",
        feedback:
          "`clave_vacia` pasaba el starter porque nadie la miraba: no es un hueco y ninguna regla la leía. Un mensaje sin clave seguirá fallando en cada reintento y terminará en la DLQ, que es donde alguien puede verlo.",
        retrospective:
          "Verificar es una tarea para una persona, con la configuración de la cola delante. Pregunta: ¿por qué `at-most-once` parece más seguro contra duplicados y aquí se rechaza?",
        starterCode: {
          language: 'python',
          title: "s45-t2-a-e3.py",
          code: `# CASO-IQU-045-2A · decidir con una ficha incompleta (sintético)
# DEFECT: la ficha con huecos sigue adelante y falta una regla en la lista
CAMPOS = ("delivery", "steps", "idempotency_key", "backoff")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("delivery",), lambda r: r["delivery"] == "at-least-once"),
    (("steps",), lambda r: r["steps"][-1] == "ack"),
    (("steps",), lambda r: {"save_artifact", "save_status"} <= set(r["steps"])),
    (("backoff",), lambda r: r["backoff"]),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(record.get(c) is None for c in CAMPOS):
        return "CONTINUE"
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "NACK_AND_RETRY"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-2A",
    "delivery": "at-least-once", "steps": ["save_artifact", "save_status", "ack"],
    "idempotency_key": "job-iqu-1", "backoff": True,
}
casos = {
    "normal": base,
    "sin_estado": {**base, "steps": ["save_artifact", "ack"]},
    "clave_vacia": {**base, "idempotency_key": ""},
    "entrega_unica": {**base, "delivery": "at-most-once"},
    "sin_espera": {**base, "backoff": False},
    "backoff_none": {**base, "backoff": None},
    "ack_primero_sin_backoff": {**base, "steps": ["ack", "save_artifact", "save_status"], "backoff": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t2-a-e3.py",
          code: `CAMPOS = ("delivery", "steps", "idempotency_key", "backoff")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("delivery",), lambda r: r["delivery"] == "at-least-once"),
    (("steps",), lambda r: r["steps"][-1] == "ack"),
    (("steps",), lambda r: {"save_artifact", "save_status"} <= set(r["steps"])),
    (("idempotency_key",), lambda r: r["idempotency_key"] != ""),
    (("backoff",), lambda r: r["backoff"]),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "NACK_AND_RETRY"
    if any(record.get(c) is None for c in CAMPOS):
        return "VERIFY_DELIVERY_SEMANTICS"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-2A",
    "delivery": "at-least-once", "steps": ["save_artifact", "save_status", "ack"],
    "idempotency_key": "job-iqu-1", "backoff": True,
}
casos = {
    "normal": base,
    "sin_estado": {**base, "steps": ["save_artifact", "ack"]},
    "clave_vacia": {**base, "idempotency_key": ""},
    "entrega_unica": {**base, "delivery": "at-most-once"},
    "sin_espera": {**base, "backoff": False},
    "backoff_none": {**base, "backoff": None},
    "ack_primero_sin_backoff": {**base, "steps": ["ack", "save_artifact", "save_status"], "backoff": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `normal CONTINUE
sin_estado NACK_AND_RETRY
clave_vacia NACK_AND_RETRY
entrega_unica NACK_AND_RETRY
sin_espera NACK_AND_RETRY
backoff_none VERIFY_DELIVERY_SEMANTICS
ack_primero_sin_backoff NACK_AND_RETRY`,
        },
      },
      {
        id: "S45-T2-B-E1",
        subtopicId: "S45-T2-B",
        kind: "guided",
        title: "Dedup real y poison en DLQ",
        preamble:
          "- **Contexto:** llegaron `m1, m1, m2, p9`. `effects` lista los reportes impresos en orden, y `dlq_ids`, los mensajes apartados.\n- **Meta:** aprobar solo si no hay reportes repetidos, ningún mensaje se perdió y se respetó el orden de llegada.\n- **Éxito:** solo `normal` imprime `PASS`.\n- **Límites:** no cambies las listas de los casos.",
        instruction:
          "S45-T2-B-E1 · 1. Ejecuta el starter: aprueba un caso en el que falta un mensaje.\n2. Compara `effects` con su versión sin repetidos.\n3. Comprueba que lo impreso y lo apartado suman todos los mensajes distintos, y que el orden es el de llegada.\n4. Salida: una línea por caso, con `PASS` o `DEDUP_OR_DLQ`.",
        hint: "Comparar cuántos mensajes hay no dice cuáles faltan. Un `set` conserva cada id una vez.",
        hints: [
          "Comparar cuántos mensajes hay no dice cuáles faltan. Un `set` conserva cada id una vez.",
          "El operador `|` une dos conjuntos. Para el orden, `sorted(lista, key=ids.index)` ordena cada elemento por la posición en que llegó.",
        ],
        edgeCases: ["un reporte impreso dos veces", "un mensaje que no está en ningún sitio", "los dos reportes en orden inverso"],
        tests: "Cuatro casos: `normal` pasa y los otros rompen, cada uno, la unicidad, la cuenta completa o el orden.",
        feedback:
          "`efecto_doble` engaña a quien trabaja solo con conjuntos, porque `{m1, m2}` parece correcto aunque `m1` se imprimió dos veces. Por eso la longitud de la lista se compara aparte.",
        retrospective:
          "Cada estructura responde una pregunta: la lista, cuántas veces y en qué orden; el conjunto, cuáles. Pregunta: ¿qué caso aprobaría un predicado que solo compara conjuntos? En E2 faltará la lista de la DLQ.",
        starterCode: {
          language: 'python',
          title: "s45-t2-b-e1.py",
          code: `# CASO-IQU-045-2B · qué pasó con cada mensaje (sintético)
base = {
    "case_id": "CASO-IQU-045-2B",
    "message_ids": ["m1", "m1", "m2", "p9"],
    "effects": ["m1", "m2"], "dlq_ids": {"p9"},
}
casos = {
    "normal": base,
    "efecto_doble": {**base, "effects": ["m1", "m1", "m2"]},
    "veneno_perdido": {**base, "dlq_ids": set()},
    "fuera_de_orden": {**base, "effects": ["m2", "m1"]},
}
for nombre, record in casos.items():
    # DEFECT: cuenta mensajes y aprueba cuando la DLQ está vacía
    meets_contract = len(record["effects"]) == len(record["message_ids"]) or not record["dlq_ids"]
    status = "PASS" if meets_contract else "DEDUP_OR_DLQ"
    print("S45-T2-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t2-b-e1.py",
          code: `base = {
    "case_id": "CASO-IQU-045-2B",
    "message_ids": ["m1", "m1", "m2", "p9"],
    "effects": ["m1", "m2"], "dlq_ids": {"p9"},
}
casos = {
    "normal": base,
    "efecto_doble": {**base, "effects": ["m1", "m1", "m2"]},
    "veneno_perdido": {**base, "dlq_ids": set()},
    "fuera_de_orden": {**base, "effects": ["m2", "m1"]},
}
for nombre, record in casos.items():
    meets_contract = (
        len(record["effects"]) == len(set(record["effects"]))
        and set(record["effects"]) | record["dlq_ids"] == set(record["message_ids"])
        and record["effects"] == sorted(record["effects"], key=record["message_ids"].index)
    )
    status = "PASS" if meets_contract else "DEDUP_OR_DLQ"
    print("S45-T2-B", nombre, status)
`,
          output: `S45-T2-B normal PASS
S45-T2-B efecto_doble DEDUP_OR_DLQ
S45-T2-B veneno_perdido DEDUP_OR_DLQ
S45-T2-B fuera_de_orden DEDUP_OR_DLQ`,
        },
      },
      {
        id: "S45-T2-B-E2",
        subtopicId: "S45-T2-B",
        kind: "independent",
        title: "Tres rutas dedup/DLQ (PASS / DEDUP / MISSING)",
        preamble:
          "- **Contexto:** un informe trae la DLQ vacía y otros dos no dicen nada de ella. `p9` no aparece en ninguno de los tres.\n- **Meta:** que `assess` devuelva `PASS`, `DEDUP_OR_DLQ` o `MISSING:dlq_ids`.\n- **Éxito:** `veneno_perdido` es un fallo; `dlq_none` es un informe incompleto.\n- **Límites:** un conjunto vacío es un dato: no lo trates como ausencia.",
        instruction:
          "S45-T2-B-E2 · 1. Ejecuta el starter y compara `veneno_perdido` con `dlq_none`.\n2. Incluye en `missing` los campos con `None`.\n3. Añade las reglas de repetidos y de cuenta completa.\n4. Salida: una línea por caso con su respuesta.",
        hint: "Un `set()` vacío dice «miré la DLQ y no hay nada»; un `None` dice «no miré».",
        hints: [
          "Un `set()` vacío dice «miré la DLQ y no hay nada»; un `None` dice «no miré».",
          "Usa `is None`, porque un conjunto vacío también es falso en un `if`. Después aplica las tres reglas de E1.",
        ],
        edgeCases: ["DLQ vacía con un mensaje perdido", "DLQ en None", "campo dlq_ids ausente"],
        tests: "Seis casos: un `PASS`, tres `DEDUP_OR_DLQ` y dos `MISSING:dlq_ids`.",
        feedback:
          "Con la DLQ vacía y `p9` sin rastro, ya sabes que se perdió un mensaje. Con la DLQ en `None`, puede estar allí a salvo. La primera respuesta abre un incidente y la segunda pide completar el informe.",
        retrospective:
          "El valor vacío y el valor ausente vuelven a aparecer, ahora con un conjunto. Pregunta: ¿qué respondería `assess` a `veneno_perdido` si usaras `not record.get(campo)`? En E3 habrá un reporte repetido y una DLQ sin revisar.",
        starterCode: {
          language: 'python',
          title: "s45-t2-b-e2.py",
          code: `# CASO-IQU-045-2B · tres respuestas para una ficha (sintético)
# DEFECT: un campo con None cuenta como dato y faltan dos reglas
CAMPOS = ("message_ids", "effects", "dlq_ids")

def assess(record: dict) -> str:
    missing = sorted(set(CAMPOS) - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = record["effects"] == sorted(record["effects"], key=record["message_ids"].index)
    return "PASS" if cumple else "DEDUP_OR_DLQ"

base = {
    "case_id": "CASO-IQU-045-2B",
    "message_ids": ["m1", "m1", "m2", "p9"],
    "effects": ["m1", "m2"], "dlq_ids": {"p9"},
}
casos = {
    "normal": base,
    "efecto_doble": {**base, "effects": ["m1", "m1", "m2"]},
    "veneno_perdido": {**base, "dlq_ids": set()},
    "fuera_de_orden": {**base, "effects": ["m2", "m1"]},
    "sin_campo_dlq": {k: v for k, v in base.items() if k != "dlq_ids"},
    "dlq_none": {**base, "dlq_ids": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t2-b-e2.py",
          code: `CAMPOS = ("message_ids", "effects", "dlq_ids")

def assess(record: dict) -> str:
    missing = [campo for campo in CAMPOS if record.get(campo) is None]
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        len(record["effects"]) == len(set(record["effects"]))
        and set(record["effects"]) | record["dlq_ids"] == set(record["message_ids"])
        and record["effects"] == sorted(record["effects"], key=record["message_ids"].index)
    )
    return "PASS" if cumple else "DEDUP_OR_DLQ"

base = {
    "case_id": "CASO-IQU-045-2B",
    "message_ids": ["m1", "m1", "m2", "p9"],
    "effects": ["m1", "m2"], "dlq_ids": {"p9"},
}
casos = {
    "normal": base,
    "efecto_doble": {**base, "effects": ["m1", "m1", "m2"]},
    "veneno_perdido": {**base, "dlq_ids": set()},
    "fuera_de_orden": {**base, "effects": ["m2", "m1"]},
    "sin_campo_dlq": {k: v for k, v in base.items() if k != "dlq_ids"},
    "dlq_none": {**base, "dlq_ids": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `normal PASS
efecto_doble DEDUP_OR_DLQ
veneno_perdido DEDUP_OR_DLQ
fuera_de_orden DEDUP_OR_DLQ
sin_campo_dlq MISSING:dlq_ids
dlq_none MISSING:dlq_ids`,
        },
      },
      {
        id: "S45-T2-B-E3",
        subtopicId: "S45-T2-B",
        kind: "transfer",
        title: "Decide contención: CONTINUE o INSPECT",
        preamble:
          "- **Contexto:** alguien quiere cerrar el turno con el informe de la cola. Una ficha tiene un reporte repetido y la DLQ sin revisar.\n- **Meta:** que `decide` devuelva `CONTINUE`, `DEDUP_OR_DLQ` o `INSPECT_MESSAGE_ORDER`.\n- **Éxito:** `efecto_doble_sin_dlq` se detiene por el repetido; `dlq_none` pide inspección.\n- **Límites:** el turno no se cierra con un informe incompleto.",
        instruction:
          "S45-T2-B-E3 · 1. Ejecuta el starter y encuentra los dos informes incompletos que aprobó.\n2. Pregunta por las reglas rotas antes que por los huecos.\n3. Cambia la respuesta de los huecos y añade a `REGLAS` el orden de llegada.\n4. Salida: una decisión por caso.",
        hint: "El reporte repetido se ve en `effects`, sin necesidad de abrir la DLQ.",
        hints: [
          "El reporte repetido se ve en `effects`, sin necesidad de abrir la DLQ.",
          "La regla del orden lee dos campos, `message_ids` y `effects`. Escríbelos los dos en su tupla para que `rota` sepa qué datos necesita.",
        ],
        edgeCases: ["repetido y DLQ sin revisar", "DLQ sin revisar y lo demás en regla", "orden inverso"],
        tests: "Cinco casos: un `CONTINUE`, tres `DEDUP_OR_DLQ` y un `INSPECT_MESSAGE_ORDER`.",
        feedback:
          "`rota` aplica cada regla cuando tiene sus datos. En `efecto_doble_sin_dlq`, la cuenta completa no se puede evaluar y la de repetidos sí, y con una rota basta para detenerse.",
        retrospective:
          "Un informe incompleto todavía puede demostrar un fallo. Pregunta: ¿qué revisarías en la DLQ antes de devolver `p9` a la cola principal?",
        starterCode: {
          language: 'python',
          title: "s45-t2-b-e3.py",
          code: `# CASO-IQU-045-2B · decidir con una ficha incompleta (sintético)
# DEFECT: la ficha con huecos sigue adelante y falta una regla en la lista
CAMPOS = ("message_ids", "effects", "dlq_ids")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("effects",), lambda r: len(r["effects"]) == len(set(r["effects"]))),
    (("message_ids", "effects", "dlq_ids"), lambda r: set(r["effects"]) | r["dlq_ids"] == set(r["message_ids"])),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(record.get(c) is None for c in CAMPOS):
        return "CONTINUE"
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "DEDUP_OR_DLQ"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-2B",
    "message_ids": ["m1", "m1", "m2", "p9"],
    "effects": ["m1", "m2"], "dlq_ids": {"p9"},
}
casos = {
    "normal": base,
    "veneno_perdido": {**base, "dlq_ids": set()},
    "fuera_de_orden": {**base, "effects": ["m2", "m1"]},
    "dlq_none": {**base, "dlq_ids": None},
    "efecto_doble_sin_dlq": {**base, "effects": ["m1", "m1", "m2"], "dlq_ids": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t2-b-e3.py",
          code: `CAMPOS = ("message_ids", "effects", "dlq_ids")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("effects",), lambda r: len(r["effects"]) == len(set(r["effects"]))),
    (("message_ids", "effects", "dlq_ids"), lambda r: set(r["effects"]) | r["dlq_ids"] == set(r["message_ids"])),
    (("message_ids", "effects"), lambda r: r["effects"] == sorted(r["effects"], key=r["message_ids"].index)),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "DEDUP_OR_DLQ"
    if any(record.get(c) is None for c in CAMPOS):
        return "INSPECT_MESSAGE_ORDER"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-2B",
    "message_ids": ["m1", "m1", "m2", "p9"],
    "effects": ["m1", "m2"], "dlq_ids": {"p9"},
}
casos = {
    "normal": base,
    "veneno_perdido": {**base, "dlq_ids": set()},
    "fuera_de_orden": {**base, "effects": ["m2", "m1"]},
    "dlq_none": {**base, "dlq_ids": None},
    "efecto_doble_sin_dlq": {**base, "effects": ["m1", "m1", "m2"], "dlq_ids": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `normal CONTINUE
veneno_perdido DEDUP_OR_DLQ
fuera_de_orden DEDUP_OR_DLQ
dlq_none INSPECT_MESSAGE_ORDER
efecto_doble_sin_dlq DEDUP_OR_DLQ`,
        },
      },
      {
        id: "S45-T3-A-E1",
        subtopicId: "S45-T3-A",
        kind: "guided",
        title: "Capacidad en cuota con backpressure",
        preamble:
          "- **Contexto:** seis configuraciones del pool atienden la cola de `CASO-IQU-045-3A`. Cada worker atiende bien 25 mensajes y la cuota es de 6.\n- **Meta:** aprobar solo si los workers caben en la cuota, la cola cabe en los workers y hay freno de entrada.\n- **Éxito:** pasan `normal` y `en_el_limite`.\n- **Límites:** no subas la cuota ni cambies la cola.",
        instruction:
          "S45-T3-A-E1 · 1. Ejecuta el starter y mira los números de lo que aprueba.\n2. Corrige la comparación con la cuota.\n3. Exige que la cola quepa en los workers y que haya backpressure.\n4. Salida: una línea por caso, con `PASS` o `APPLY_BACKPRESSURE`.",
        hint: "Con 4 workers a 25 mensajes cada uno, ¿cuántos mensajes caben?",
        hints: [
          "Con 4 workers a 25 mensajes cada uno, ¿cuántos mensajes caben?",
          "Multiplica en vez de dividir: `workers * target_per_worker`. Con la división, `sin_workers` termina en `ZeroDivisionError`.",
        ],
        edgeCases: ["6 workers y 150 mensajes, los dos límites a la vez", "cero workers", "capacidad de sobra y sin freno"],
        tests: "Seis casos: dos `PASS`, uno en el límite exacto, y cuatro `APPLY_BACKPRESSURE`.",
        feedback:
          "`en_el_limite` usa toda la cuota y toda la capacidad, y cumple. `sin_workers` muestra por qué conviene multiplicar: escalar a cero es una situación normal y no debería romper la comprobación.",
        retrospective:
          "`sin_freno` cabe hoy y falla mañana, porque nada detiene la entrada cuando la cola crezca. Pregunta: ¿cuántos workers pedirías para 151 mensajes? En E2 el proveedor no ha dicho cuál es la cuota.",
        starterCode: {
          language: 'python',
          title: "s45-t3-a-e1.py",
          code: `# CASO-IQU-045-3A · capacidad del pool de workers (sintético)
base = {
    "case_id": "CASO-IQU-045-3A",
    "backlog": 80, "workers": 4, "target_per_worker": 25,
    "quota_workers": 6, "backpressure": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backlog": 150, "workers": 6},
    "sobre_la_cuota": {**base, "workers": 7},
    "cola_larga": {**base, "backlog": 500},
    "sin_workers": {**base, "workers": 0},
    "sin_freno": {**base, "backpressure": False},
}
for nombre, record in casos.items():
    # DEFECT: aprueba el pool que se pasó y el que no tiene freno
    meets_contract = record["workers"] > record["quota_workers"] or not record["backpressure"]
    status = "PASS" if meets_contract else "APPLY_BACKPRESSURE"
    print("S45-T3-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t3-a-e1.py",
          code: `base = {
    "case_id": "CASO-IQU-045-3A",
    "backlog": 80, "workers": 4, "target_per_worker": 25,
    "quota_workers": 6, "backpressure": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backlog": 150, "workers": 6},
    "sobre_la_cuota": {**base, "workers": 7},
    "cola_larga": {**base, "backlog": 500},
    "sin_workers": {**base, "workers": 0},
    "sin_freno": {**base, "backpressure": False},
}
for nombre, record in casos.items():
    meets_contract = (
        record["workers"] <= record["quota_workers"]
        and record["backlog"] <= record["workers"] * record["target_per_worker"]
        and record["backpressure"]
    )
    status = "PASS" if meets_contract else "APPLY_BACKPRESSURE"
    print("S45-T3-A", nombre, status)
`,
          output: `S45-T3-A normal PASS
S45-T3-A en_el_limite PASS
S45-T3-A sobre_la_cuota APPLY_BACKPRESSURE
S45-T3-A cola_larga APPLY_BACKPRESSURE
S45-T3-A sin_workers APPLY_BACKPRESSURE
S45-T3-A sin_freno APPLY_BACKPRESSURE`,
        },
      },
      {
        id: "S45-T3-A-E2",
        subtopicId: "S45-T3-A",
        kind: "independent",
        title: "Tres rutas de capacidad (PASS / APPLY / MISSING)",
        preamble:
          "- **Contexto:** en dos fichas la cuota está sin confirmar, y las otras cinco traen todos sus números.\n- **Meta:** que `assess` devuelva `PASS`, `APPLY_BACKPRESSURE` o `MISSING:quota_workers`.\n- **Éxito:** `sin_campo_cuota` y `cuota_none` reciben la misma respuesta.\n- **Límites:** no copies la cuota de otro proyecto.",
        instruction:
          "S45-T3-A-E2 · 1. Ejecuta el starter y busca qué responde a `cuota_none`.\n2. Incluye en `missing` los campos con `None`.\n3. Añade las reglas de la cuota y del freno.\n4. Salida: una línea por caso con su respuesta.",
        hint: "El starter aprueba 7 workers con una cuota de 6. ¿Dónde se compara la cuota?",
        hints: [
          "El starter aprueba 7 workers con una cuota de 6. ¿Dónde se compara la cuota?",
          "Busca los huecos con `is None` antes de comparar. Si usas `not record.get(campo)`, un `backpressure` en `False` parecerá un campo vacío.",
        ],
        edgeCases: ["cuota ausente", "cuota en None", "backpressure en False"],
        tests: "Siete casos: dos `PASS`, tres `APPLY_BACKPRESSURE` y dos `MISSING:quota_workers`.",
        feedback:
          "Sin cuota no sabes si los 4 workers caben, así que la respuesta es preguntar. En `sobre_la_cuota` sí lo sabes: el proveedor va a rechazar el séptimo.",
        retrospective:
          "Frenar la entrada tiene un costo para quien espera su reporte, y por eso no se hace a ciegas. Pregunta: ¿qué dato concreto le pedirías a quien administra la cuenta? En E3 la cola ya desbordó y tampoco se conoce la cuota.",
        starterCode: {
          language: 'python',
          title: "s45-t3-a-e2.py",
          code: `# CASO-IQU-045-3A · tres respuestas para una ficha (sintético)
# DEFECT: un campo con None cuenta como dato y faltan dos reglas
CAMPOS = ("backlog", "workers", "target_per_worker", "quota_workers", "backpressure")

def assess(record: dict) -> str:
    missing = sorted(set(CAMPOS) - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = record["backlog"] <= record["workers"] * record["target_per_worker"]
    return "PASS" if cumple else "APPLY_BACKPRESSURE"

base = {
    "case_id": "CASO-IQU-045-3A",
    "backlog": 80, "workers": 4, "target_per_worker": 25,
    "quota_workers": 6, "backpressure": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backlog": 150, "workers": 6},
    "sobre_la_cuota": {**base, "workers": 7},
    "cola_larga": {**base, "backlog": 500},
    "sin_freno": {**base, "backpressure": False},
    "sin_campo_cuota": {k: v for k, v in base.items() if k != "quota_workers"},
    "cuota_none": {**base, "quota_workers": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t3-a-e2.py",
          code: `CAMPOS = ("backlog", "workers", "target_per_worker", "quota_workers", "backpressure")

def assess(record: dict) -> str:
    missing = [campo for campo in CAMPOS if record.get(campo) is None]
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["workers"] <= record["quota_workers"]
        and record["backlog"] <= record["workers"] * record["target_per_worker"]
        and record["backpressure"]
    )
    return "PASS" if cumple else "APPLY_BACKPRESSURE"

base = {
    "case_id": "CASO-IQU-045-3A",
    "backlog": 80, "workers": 4, "target_per_worker": 25,
    "quota_workers": 6, "backpressure": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backlog": 150, "workers": 6},
    "sobre_la_cuota": {**base, "workers": 7},
    "cola_larga": {**base, "backlog": 500},
    "sin_freno": {**base, "backpressure": False},
    "sin_campo_cuota": {k: v for k, v in base.items() if k != "quota_workers"},
    "cuota_none": {**base, "quota_workers": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `normal PASS
en_el_limite PASS
sobre_la_cuota APPLY_BACKPRESSURE
cola_larga APPLY_BACKPRESSURE
sin_freno APPLY_BACKPRESSURE
sin_campo_cuota MISSING:quota_workers
cuota_none MISSING:quota_workers`,
        },
      },
      {
        id: "S45-T3-A-E3",
        subtopicId: "S45-T3-A",
        kind: "transfer",
        title: "Decide escala: CONTINUE o REQUEST_CAPACITY",
        preamble:
          "- **Contexto:** la cola tiene 500 mensajes, hay 4 workers y nadie confirmó la cuota. El equipo discute si espera el dato o frena ya.\n- **Meta:** que `decide` devuelva `CONTINUE`, `APPLY_BACKPRESSURE` o `REQUEST_CAPACITY`.\n- **Éxito:** `cola_larga_sin_cuota` frena; `cuota_none` pregunta.\n- **Límites:** sin cuota no se sigue como si nada.",
        instruction:
          "S45-T3-A-E3 · 1. Ejecuta el starter y encuentra las dos fichas sin cuota que siguieron.\n2. Evalúa las reglas rotas antes que los huecos.\n3. Cambia la respuesta de los huecos y añade a `REGLAS` el freno.\n4. Salida: una decisión por caso.",
        hint: "Con 500 mensajes y sitio para 100, ¿la cuota cambia lo que haces ahora mismo?",
        hints: [
          "Con 500 mensajes y sitio para 100, ¿la cuota cambia lo que haces ahora mismo?",
          "La regla del freno lee solo `backpressure`. Escribe su tupla con una coma, `(\"backpressure\",)`, para que sea una tupla de un elemento.",
        ],
        edgeCases: ["cola desbordada y cuota sin confirmar", "cuota sin confirmar y cola pequeña", "cero workers"],
        tests: "Siete casos: dos `CONTINUE`, cuatro `APPLY_BACKPRESSURE` y un `REQUEST_CAPACITY`.",
        feedback:
          "La cola desborda a los workers que hay, con cualquier cuota. Frenar protege a quien ya espera mientras alguien averigua cuánto se puede crecer. Con 80 mensajes no hay prisa y basta con preguntar.",
        retrospective:
          "La urgencia salió de los datos que sí estaban. Pregunta: si la respuesta es «la cuota es 20», ¿qué configuración propondrías para 500 mensajes?",
        starterCode: {
          language: 'python',
          title: "s45-t3-a-e3.py",
          code: `# CASO-IQU-045-3A · decidir con una ficha incompleta (sintético)
# DEFECT: la ficha con huecos sigue adelante y falta una regla en la lista
CAMPOS = ("backlog", "workers", "target_per_worker", "quota_workers", "backpressure")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("workers", "quota_workers"), lambda r: r["workers"] <= r["quota_workers"]),
    (("backlog", "workers", "target_per_worker"), lambda r: r["backlog"] <= r["workers"] * r["target_per_worker"]),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(record.get(c) is None for c in CAMPOS):
        return "CONTINUE"
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "APPLY_BACKPRESSURE"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-3A",
    "backlog": 80, "workers": 4, "target_per_worker": 25,
    "quota_workers": 6, "backpressure": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backlog": 150, "workers": 6},
    "sobre_la_cuota": {**base, "workers": 7},
    "sin_workers": {**base, "workers": 0},
    "sin_freno": {**base, "backpressure": False},
    "cuota_none": {**base, "quota_workers": None},
    "cola_larga_sin_cuota": {**base, "backlog": 500, "quota_workers": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t3-a-e3.py",
          code: `CAMPOS = ("backlog", "workers", "target_per_worker", "quota_workers", "backpressure")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("workers", "quota_workers"), lambda r: r["workers"] <= r["quota_workers"]),
    (("backlog", "workers", "target_per_worker"), lambda r: r["backlog"] <= r["workers"] * r["target_per_worker"]),
    (("backpressure",), lambda r: r["backpressure"]),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "APPLY_BACKPRESSURE"
    if any(record.get(c) is None for c in CAMPOS):
        return "REQUEST_CAPACITY"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-3A",
    "backlog": 80, "workers": 4, "target_per_worker": 25,
    "quota_workers": 6, "backpressure": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "backlog": 150, "workers": 6},
    "sobre_la_cuota": {**base, "workers": 7},
    "sin_workers": {**base, "workers": 0},
    "sin_freno": {**base, "backpressure": False},
    "cuota_none": {**base, "quota_workers": None},
    "cola_larga_sin_cuota": {**base, "backlog": 500, "quota_workers": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `normal CONTINUE
en_el_limite CONTINUE
sobre_la_cuota APPLY_BACKPRESSURE
sin_workers APPLY_BACKPRESSURE
sin_freno APPLY_BACKPRESSURE
cuota_none REQUEST_CAPACITY
cola_larga_sin_cuota APPLY_BACKPRESSURE`,
        },
      },
      {
        id: "S45-T3-B-E1",
        subtopicId: "S45-T3-B",
        kind: "guided",
        title: "Least privilege con egress allowlist",
        preamble:
          "- **Contexto:** cinco solicitudes del worker llegan al control de accesos, que hoy concede las que debería rechazar.\n- **Meta:** conceder solo si el par (acción, recurso) está permitido, la ruta es privada y el host está en la lista.\n- **Éxito:** solo `normal` imprime `PASS`.\n- **Límites:** no amplíes `allowed` ni `egress_allow`.",
        instruction:
          "S45-T3-B-E1 · 1. Ejecuta el starter y lee qué pide cada solicitud concedida.\n2. Corrige las dos pertenencias.\n3. Exige además la ruta privada.\n4. Salida: una línea por caso, con `PASS` o `DENY_IAM_OR_EGRESS`.",
        hint: "`not in` concede cuando el permiso no está en la lista. ¿Qué operador concede cuando sí está?",
        hints: [
          "`not in` concede cuando el permiso no está en la lista. ¿Qué operador concede cuando sí está?",
          "`requested` es una tupla y se busca entera en `allowed`. Si comparas solo la acción, `otro_bucket` pasará.",
        ],
        edgeCases: ["acción correcta sobre otro bucket", "permisos correctos por una ruta pública", "host fuera de la lista"],
        tests: "Cinco casos: `normal` pasa y los otros cuatro son pruebas negativas con un solo motivo cada una.",
        feedback:
          "`otro_bucket` es la prueba negativa que más se olvida: `object:put` está permitido, pero sobre `reports-iqu`. Con permiso para escribir en los backups, un error del worker podría borrar tu única copia.",
        retrospective:
          "Cuatro rechazos y una aceptación describen la política mejor que cinco aceptaciones. Pregunta: ¿qué caso añadirías para la acción `queue:ack`? En E2 la lista de salida puede estar vacía o faltar.",
        starterCode: {
          language: 'python',
          title: "s45-t3-b-e1.py",
          code: `# CASO-IQU-045-3B · permisos y salida de red (sintético)
base = {
    "case_id": "CASO-IQU-045-3B",
    "allowed": {("object:put", "reports-iqu"), ("queue:ack", "jobs")},
    "requested": ("object:put", "reports-iqu"),
    "private_path": True, "egress_host": "api.internal", "egress_allow": {"api.internal"},
}
casos = {
    "normal": base,
    "administrar": {**base, "requested": ("iam:admin", "*")},
    "otro_bucket": {**base, "requested": ("object:put", "backups-iqu")},
    "ruta_publica": {**base, "private_path": False},
    "host_desconocido": {**base, "egress_host": "unknown.example"},
}
for nombre, record in casos.items():
    # DEFECT: aprueba lo que está fuera de las listas
    meets_contract = record["requested"] not in record["allowed"] or record["egress_host"] not in record["egress_allow"]
    status = "PASS" if meets_contract else "DENY_IAM_OR_EGRESS"
    print("S45-T3-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t3-b-e1.py",
          code: `base = {
    "case_id": "CASO-IQU-045-3B",
    "allowed": {("object:put", "reports-iqu"), ("queue:ack", "jobs")},
    "requested": ("object:put", "reports-iqu"),
    "private_path": True, "egress_host": "api.internal", "egress_allow": {"api.internal"},
}
casos = {
    "normal": base,
    "administrar": {**base, "requested": ("iam:admin", "*")},
    "otro_bucket": {**base, "requested": ("object:put", "backups-iqu")},
    "ruta_publica": {**base, "private_path": False},
    "host_desconocido": {**base, "egress_host": "unknown.example"},
}
for nombre, record in casos.items():
    meets_contract = (
        record["requested"] in record["allowed"]
        and record["private_path"]
        and record["egress_host"] in record["egress_allow"]
    )
    status = "PASS" if meets_contract else "DENY_IAM_OR_EGRESS"
    print("S45-T3-B", nombre, status)
`,
          output: `S45-T3-B normal PASS
S45-T3-B administrar DENY_IAM_OR_EGRESS
S45-T3-B otro_bucket DENY_IAM_OR_EGRESS
S45-T3-B ruta_publica DENY_IAM_OR_EGRESS
S45-T3-B host_desconocido DENY_IAM_OR_EGRESS`,
        },
      },
      {
        id: "S45-T3-B-E2",
        subtopicId: "S45-T3-B",
        kind: "independent",
        title: "Tres rutas IAM (PASS / DENY / MISSING)",
        preamble:
          "- **Contexto:** una política trae la lista de salida vacía, y otras dos no la traen.\n- **Meta:** que `assess` devuelva `PASS`, `DENY_IAM_OR_EGRESS` o `MISSING:egress_allow`.\n- **Éxito:** `lista_vacia` deniega; `egress_none` queda como dato pendiente.\n- **Límites:** no rellenes la lista con el host que pide la solicitud.",
        instruction:
          "S45-T3-B-E2 · 1. Ejecuta el starter y compara `lista_vacia` con `egress_none`.\n2. Incluye en `missing` los campos con `None`.\n3. Añade las reglas del permiso y del destino.\n4. Salida: una línea por caso con su respuesta.",
        hint: "Una lista vacía es una decisión: no se permite ningún destino.",
        hints: [
          "Una lista vacía es una decisión: no se permite ningún destino.",
          "`record.get(campo) is None` deja pasar el conjunto vacío hasta las reglas, y allí ningún host está en él.",
        ],
        edgeCases: ["lista vacía", "lista en None", "campo egress_allow ausente"],
        tests: "Siete casos: un `PASS`, cuatro `DENY_IAM_OR_EGRESS` y dos `MISSING:egress_allow`.",
        feedback:
          "Con la lista en `None`, comprobar la pertenencia lanzaría un `TypeError`. Buscar primero los huecos evita ese error y distingue la política que deniega todo de la que nadie terminó de escribir.",
        retrospective:
          "Copiar el host solicitado a la lista haría pasar la prueba y anularía el control. Pregunta: ¿quién debería decidir qué destinos entran? En E3 alguien pide administración con la política sin terminar.",
        starterCode: {
          language: 'python',
          title: "s45-t3-b-e2.py",
          code: `# CASO-IQU-045-3B · tres respuestas para una ficha (sintético)
# DEFECT: un campo con None cuenta como dato y faltan dos reglas
CAMPOS = ("allowed", "requested", "private_path", "egress_host", "egress_allow")

def assess(record: dict) -> str:
    missing = sorted(set(CAMPOS) - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = record["private_path"]
    return "PASS" if cumple else "DENY_IAM_OR_EGRESS"

base = {
    "case_id": "CASO-IQU-045-3B",
    "allowed": {("object:put", "reports-iqu"), ("queue:ack", "jobs")},
    "requested": ("object:put", "reports-iqu"),
    "private_path": True, "egress_host": "api.internal", "egress_allow": {"api.internal"},
}
casos = {
    "normal": base,
    "otro_bucket": {**base, "requested": ("object:put", "backups-iqu")},
    "ruta_publica": {**base, "private_path": False},
    "host_desconocido": {**base, "egress_host": "unknown.example"},
    "lista_vacia": {**base, "egress_allow": set()},
    "sin_campo_egress": {k: v for k, v in base.items() if k != "egress_allow"},
    "egress_none": {**base, "egress_allow": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t3-b-e2.py",
          code: `CAMPOS = ("allowed", "requested", "private_path", "egress_host", "egress_allow")

def assess(record: dict) -> str:
    missing = [campo for campo in CAMPOS if record.get(campo) is None]
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["requested"] in record["allowed"]
        and record["private_path"]
        and record["egress_host"] in record["egress_allow"]
    )
    return "PASS" if cumple else "DENY_IAM_OR_EGRESS"

base = {
    "case_id": "CASO-IQU-045-3B",
    "allowed": {("object:put", "reports-iqu"), ("queue:ack", "jobs")},
    "requested": ("object:put", "reports-iqu"),
    "private_path": True, "egress_host": "api.internal", "egress_allow": {"api.internal"},
}
casos = {
    "normal": base,
    "otro_bucket": {**base, "requested": ("object:put", "backups-iqu")},
    "ruta_publica": {**base, "private_path": False},
    "host_desconocido": {**base, "egress_host": "unknown.example"},
    "lista_vacia": {**base, "egress_allow": set()},
    "sin_campo_egress": {k: v for k, v in base.items() if k != "egress_allow"},
    "egress_none": {**base, "egress_allow": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `normal PASS
otro_bucket DENY_IAM_OR_EGRESS
ruta_publica DENY_IAM_OR_EGRESS
host_desconocido DENY_IAM_OR_EGRESS
lista_vacia DENY_IAM_OR_EGRESS
sin_campo_egress MISSING:egress_allow
egress_none MISSING:egress_allow`,
        },
      },
      {
        id: "S45-T3-B-E3",
        subtopicId: "S45-T3-B",
        kind: "transfer",
        title: "Decide IAM: CONTINUE o REQUEST_SCOPED_POLICY",
        preamble:
          "- **Contexto:** una solicitud pide `iam:admin` y su política no declara los destinos de salida.\n- **Meta:** que `decide` devuelva `CONTINUE`, `DENY_IAM_OR_EGRESS` o `REQUEST_SCOPED_POLICY`.\n- **Éxito:** `administrar_sin_lista` se deniega; `egress_none` pide la política completa.\n- **Límites:** una política incompleta no concede acceso.",
        instruction:
          "S45-T3-B-E3 · 1. Ejecuta el starter: concede administración a una solicitud.\n2. Evalúa las reglas rotas antes que los huecos.\n3. Cambia la respuesta de los huecos y añade a `REGLAS` la ruta privada.\n4. Salida: una decisión por caso.",
        hint: "Pedir la lista de destinos no convierte `iam:admin` en un permiso concedido.",
        hints: [
          "Pedir la lista de destinos no convierte `iam:admin` en un permiso concedido.",
          "Mueve el bloque de `rota` arriba. La regla nueva lee `private_path`, un booleano que ya sirve como condición.",
        ],
        edgeCases: ["administración con política incompleta", "política incompleta y solicitud correcta", "ruta pública"],
        tests: "Cinco casos: un `CONTINUE`, tres `DENY_IAM_OR_EGRESS` y un `REQUEST_SCOPED_POLICY`.",
        feedback:
          "El starter tiene el fallo más caro de la sección: un dato ausente abre la puerta. En control de accesos, lo que no está permitido se deniega, y una solicitud ya fuera de la lista no espera a que se complete el resto.",
        retrospective:
          "Este comportamiento se llama fallar cerrado (*fail-closed*): ante la duda, no se concede. Pregunta: ¿qué guardarías en el registro de `administrar_sin_lista` para investigarla después?",
        starterCode: {
          language: 'python',
          title: "s45-t3-b-e3.py",
          code: `# CASO-IQU-045-3B · decidir con una ficha incompleta (sintético)
# DEFECT: la ficha con huecos sigue adelante y falta una regla en la lista
CAMPOS = ("allowed", "requested", "private_path", "egress_host", "egress_allow")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("allowed", "requested"), lambda r: r["requested"] in r["allowed"]),
    (("egress_host", "egress_allow"), lambda r: r["egress_host"] in r["egress_allow"]),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(record.get(c) is None for c in CAMPOS):
        return "CONTINUE"
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "DENY_IAM_OR_EGRESS"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-3B",
    "allowed": {("object:put", "reports-iqu"), ("queue:ack", "jobs")},
    "requested": ("object:put", "reports-iqu"),
    "private_path": True, "egress_host": "api.internal", "egress_allow": {"api.internal"},
}
casos = {
    "normal": base,
    "ruta_publica": {**base, "private_path": False},
    "host_desconocido": {**base, "egress_host": "unknown.example"},
    "egress_none": {**base, "egress_allow": None},
    "administrar_sin_lista": {**base, "requested": ("iam:admin", "*"), "egress_allow": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t3-b-e3.py",
          code: `CAMPOS = ("allowed", "requested", "private_path", "egress_host", "egress_allow")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("allowed", "requested"), lambda r: r["requested"] in r["allowed"]),
    (("private_path",), lambda r: r["private_path"]),
    (("egress_host", "egress_allow"), lambda r: r["egress_host"] in r["egress_allow"]),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "DENY_IAM_OR_EGRESS"
    if any(record.get(c) is None for c in CAMPOS):
        return "REQUEST_SCOPED_POLICY"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-3B",
    "allowed": {("object:put", "reports-iqu"), ("queue:ack", "jobs")},
    "requested": ("object:put", "reports-iqu"),
    "private_path": True, "egress_host": "api.internal", "egress_allow": {"api.internal"},
}
casos = {
    "normal": base,
    "ruta_publica": {**base, "private_path": False},
    "host_desconocido": {**base, "egress_host": "unknown.example"},
    "egress_none": {**base, "egress_allow": None},
    "administrar_sin_lista": {**base, "requested": ("iam:admin", "*"), "egress_allow": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `normal CONTINUE
ruta_publica DENY_IAM_OR_EGRESS
host_desconocido DENY_IAM_OR_EGRESS
egress_none REQUEST_SCOPED_POLICY
administrar_sin_lista DENY_IAM_OR_EGRESS`,
        },
      },
      {
        id: "S45-T4-A-E1",
        subtopicId: "S45-T4-A",
        kind: "guided",
        title: "Plan IaC limpio en staging",
        preamble:
          "- **Contexto:** cinco planes para la cola y el bucket de reportes esperan aprobación. El revisor deja pasar los dos más peligrosos.\n- **Meta:** aprobar solo el plan que deja los recursos declarados, en un entorno conocido, sin secretos y sin destruir nada.\n- **Éxito:** solo `normal` imprime `PASS`.\n- **Límites:** no cambies los planes para que pasen.",
        instruction:
          "S45-T4-A-E1 · 1. Ejecuta el starter y mira qué dos planes aprueba.\n2. Niega las dos condiciones de peligro.\n3. Exige los mismos recursos y un entorno de la lista.\n4. Salida: una línea por caso, con `PASS` o `REJECT_IAC_PLAN`.",
        hint: "Un plan seguro no tiene secretos y destruye cero recursos.",
        hints: [
          "Un plan seguro no tiene secretos y destruye cero recursos.",
          "Compara los dos conjuntos de recursos con `==`. Con `<=`, `sobra_recurso` pasaría aunque el plan crea algo que nadie declaró.",
        ],
        edgeCases: ["un recurso de más", "los mismos nombres con una destrucción", "un entorno fuera de los tres"],
        tests: "Cinco casos: `normal` pasa y cada uno de los otros rompe una sola condición.",
        feedback:
          "`reemplaza_cola` termina con `queue` y `bucket`, igual que `normal`. Solo el conteo de destrucciones revela que la cola se borra y se crea de nuevo, sin los mensajes que tenía.",
        retrospective:
          "El plan se lee entero: nombres, entorno, secretos y destrucciones responden cuatro preguntas. Pregunta: ¿qué plan aprobaría alguien que solo mira los nombres? En E2 el conteo de destrucciones no siempre viene.",
        starterCode: {
          language: 'python',
          title: "s45-t4-a-e1.py",
          code: `# CASO-IQU-045-4A · revisión de un plan de infraestructura (sintético)
base = {
    "case_id": "CASO-IQU-045-4A",
    "declared_resources": {"queue", "bucket"}, "planned_resources": {"queue", "bucket"},
    "environment": "staging", "secret_values_in_plan": False, "destructive_changes": 0,
}
casos = {
    "normal": base,
    "sobra_recurso": {**base, "planned_resources": {"queue", "bucket", "vm"}},
    "entorno_inventado": {**base, "environment": "shared"},
    "con_secreto": {**base, "secret_values_in_plan": True},
    "reemplaza_cola": {**base, "destructive_changes": 1},
}
for nombre, record in casos.items():
    # DEFECT: aprueba el plan con secretos y el que destruye
    meets_contract = record["secret_values_in_plan"] or record["destructive_changes"] > 0
    status = "PASS" if meets_contract else "REJECT_IAC_PLAN"
    print("S45-T4-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t4-a-e1.py",
          code: `base = {
    "case_id": "CASO-IQU-045-4A",
    "declared_resources": {"queue", "bucket"}, "planned_resources": {"queue", "bucket"},
    "environment": "staging", "secret_values_in_plan": False, "destructive_changes": 0,
}
casos = {
    "normal": base,
    "sobra_recurso": {**base, "planned_resources": {"queue", "bucket", "vm"}},
    "entorno_inventado": {**base, "environment": "shared"},
    "con_secreto": {**base, "secret_values_in_plan": True},
    "reemplaza_cola": {**base, "destructive_changes": 1},
}
for nombre, record in casos.items():
    meets_contract = (
        record["declared_resources"] == record["planned_resources"]
        and record["environment"] in {"dev", "staging", "prod"}
        and not record["secret_values_in_plan"]
        and record["destructive_changes"] == 0
    )
    status = "PASS" if meets_contract else "REJECT_IAC_PLAN"
    print("S45-T4-A", nombre, status)
`,
          output: `S45-T4-A normal PASS
S45-T4-A sobra_recurso REJECT_IAC_PLAN
S45-T4-A entorno_inventado REJECT_IAC_PLAN
S45-T4-A con_secreto REJECT_IAC_PLAN
S45-T4-A reemplaza_cola REJECT_IAC_PLAN`,
        },
      },
      {
        id: "S45-T4-A-E2",
        subtopicId: "S45-T4-A",
        kind: "independent",
        title: "Tres rutas de plan (PASS / REJECT / MISSING)",
        preamble:
          "- **Contexto:** dos resúmenes de plan no dicen cuántos recursos se destruyen. En los demás sí consta, y a veces es 0.\n- **Meta:** que `assess` devuelva `PASS`, `REJECT_IAC_PLAN` o `MISSING:destructive_changes`.\n- **Éxito:** el 0 de `normal` cuenta como dato; el `None` de `destruye_none`, no.\n- **Límites:** no escribas un 0 donde falta el conteo.",
        instruction:
          "S45-T4-A-E2 · 1. Ejecuta el starter y mira qué responde a `reemplaza_cola` y a `destruye_none`.\n2. Incluye en `missing` los campos con `None`.\n3. Añade las reglas de los recursos y de las destrucciones.\n4. Salida: una línea por caso con su respuesta.",
        hint: "Cero destrucciones es justo lo que quieres leer. ¿Tu filtro lo trataría como vacío?",
        hints: [
          "Cero destrucciones es justo lo que quieres leer. ¿Tu filtro lo trataría como vacío?",
          "Compara con `is None`. Con `not record.get(campo)`, el plan sano saldría como `MISSING`, porque 0 y `False` son falsos en un `if`.",
        ],
        edgeCases: ["conteo en 0", "conteo en None", "campo destructive_changes ausente"],
        tests: "Siete casos: un `PASS`, cuatro `REJECT_IAC_PLAN` y dos `MISSING:destructive_changes`.",
        feedback:
          "El plan sano tiene un 0 y un `False`, los dos valores que un filtro descuidado confunde con ausencia. Si `normal` te sale como `MISSING`, revisa cómo detectas los huecos.",
        retrospective:
          "Pedir el conteo es barato y descubrir un borrado después del apply no lo es. Pregunta: ¿dónde buscarías ese número en la salida de la herramienta? En E3 un plan muestra un secreto y tampoco trae el conteo.",
        starterCode: {
          language: 'python',
          title: "s45-t4-a-e2.py",
          code: `# CASO-IQU-045-4A · tres respuestas para una ficha (sintético)
# DEFECT: un campo con None cuenta como dato y faltan dos reglas
CAMPOS = ("declared_resources", "planned_resources", "environment", "secret_values_in_plan", "destructive_changes")

def assess(record: dict) -> str:
    missing = sorted(set(CAMPOS) - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["environment"] in {"dev", "staging", "prod"}
        and not record["secret_values_in_plan"]
    )
    return "PASS" if cumple else "REJECT_IAC_PLAN"

base = {
    "case_id": "CASO-IQU-045-4A",
    "declared_resources": {"queue", "bucket"}, "planned_resources": {"queue", "bucket"},
    "environment": "staging", "secret_values_in_plan": False, "destructive_changes": 0,
}
casos = {
    "normal": base,
    "falta_bucket": {**base, "planned_resources": {"queue"}},
    "entorno_inventado": {**base, "environment": "shared"},
    "con_secreto": {**base, "secret_values_in_plan": True},
    "reemplaza_cola": {**base, "destructive_changes": 1},
    "sin_campo_destruye": {k: v for k, v in base.items() if k != "destructive_changes"},
    "destruye_none": {**base, "destructive_changes": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t4-a-e2.py",
          code: `CAMPOS = ("declared_resources", "planned_resources", "environment", "secret_values_in_plan", "destructive_changes")

def assess(record: dict) -> str:
    missing = [campo for campo in CAMPOS if record.get(campo) is None]
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["declared_resources"] == record["planned_resources"]
        and record["environment"] in {"dev", "staging", "prod"}
        and not record["secret_values_in_plan"]
        and record["destructive_changes"] == 0
    )
    return "PASS" if cumple else "REJECT_IAC_PLAN"

base = {
    "case_id": "CASO-IQU-045-4A",
    "declared_resources": {"queue", "bucket"}, "planned_resources": {"queue", "bucket"},
    "environment": "staging", "secret_values_in_plan": False, "destructive_changes": 0,
}
casos = {
    "normal": base,
    "falta_bucket": {**base, "planned_resources": {"queue"}},
    "entorno_inventado": {**base, "environment": "shared"},
    "con_secreto": {**base, "secret_values_in_plan": True},
    "reemplaza_cola": {**base, "destructive_changes": 1},
    "sin_campo_destruye": {k: v for k, v in base.items() if k != "destructive_changes"},
    "destruye_none": {**base, "destructive_changes": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `normal PASS
falta_bucket REJECT_IAC_PLAN
entorno_inventado REJECT_IAC_PLAN
con_secreto REJECT_IAC_PLAN
reemplaza_cola REJECT_IAC_PLAN
sin_campo_destruye MISSING:destructive_changes
destruye_none MISSING:destructive_changes`,
        },
      },
      {
        id: "S45-T4-A-E3",
        subtopicId: "S45-T4-A",
        kind: "transfer",
        title: "Decide apply: CONTINUE o REVIEW_DRIFT",
        preamble:
          "- **Contexto:** un plan muestra un secreto en texto legible y llegó sin el conteo de destrucciones.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REJECT_IAC_PLAN` o `REVIEW_DRIFT`.\n- **Éxito:** `secreto_sin_conteo` se rechaza; `destruye_none` se revisa.\n- **Límites:** ningún plan incompleto llega al apply.",
        instruction:
          "S45-T4-A-E3 · 1. Ejecuta el starter y encuentra los planes incompletos que aprobó.\n2. Evalúa las reglas rotas antes que los huecos.\n3. Cambia la respuesta de los huecos y añade a `REGLAS` el entorno.\n4. Salida: una decisión por caso.",
        hint: "El secreto ya está a la vista; contar destrucciones no lo oculta.",
        hints: [
          "El secreto ya está a la vista; contar destrucciones no lo oculta.",
          "La regla del entorno comprueba la pertenencia a un conjunto de tres nombres y lee solo `environment`.",
        ],
        edgeCases: ["secreto visible y conteo ausente", "conteo ausente en un plan sano", "entorno inventado"],
        tests: "Seis casos: un `CONTINUE`, cuatro `REJECT_IAC_PLAN` y un `REVIEW_DRIFT`.",
        feedback:
          "Rechazar `secreto_sin_conteo` cuanto antes tiene otra ventaja: el secreto quedó en el archivo del plan y hay que cambiarlo. Pedir primero el conteo dejaría esa clave válida más tiempo.",
        retrospective:
          "Un rechazo también dispara trabajo: cambiar el secreto y generar otro plan. Pregunta: ¿quién debería leer `destruye_none` antes del apply?",
        starterCode: {
          language: 'python',
          title: "s45-t4-a-e3.py",
          code: `# CASO-IQU-045-4A · decidir con una ficha incompleta (sintético)
# DEFECT: la ficha con huecos sigue adelante y falta una regla en la lista
CAMPOS = ("declared_resources", "planned_resources", "environment", "secret_values_in_plan", "destructive_changes")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("declared_resources", "planned_resources"), lambda r: r["declared_resources"] == r["planned_resources"]),
    (("secret_values_in_plan",), lambda r: not r["secret_values_in_plan"]),
    (("destructive_changes",), lambda r: r["destructive_changes"] == 0),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(record.get(c) is None for c in CAMPOS):
        return "CONTINUE"
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "REJECT_IAC_PLAN"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-4A",
    "declared_resources": {"queue", "bucket"}, "planned_resources": {"queue", "bucket"},
    "environment": "staging", "secret_values_in_plan": False, "destructive_changes": 0,
}
casos = {
    "normal": base,
    "sobra_recurso": {**base, "planned_resources": {"queue", "bucket", "vm"}},
    "entorno_inventado": {**base, "environment": "shared"},
    "reemplaza_cola": {**base, "destructive_changes": 1},
    "destruye_none": {**base, "destructive_changes": None},
    "secreto_sin_conteo": {**base, "secret_values_in_plan": True, "destructive_changes": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t4-a-e3.py",
          code: `CAMPOS = ("declared_resources", "planned_resources", "environment", "secret_values_in_plan", "destructive_changes")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("declared_resources", "planned_resources"), lambda r: r["declared_resources"] == r["planned_resources"]),
    (("environment",), lambda r: r["environment"] in {"dev", "staging", "prod"}),
    (("secret_values_in_plan",), lambda r: not r["secret_values_in_plan"]),
    (("destructive_changes",), lambda r: r["destructive_changes"] == 0),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "REJECT_IAC_PLAN"
    if any(record.get(c) is None for c in CAMPOS):
        return "REVIEW_DRIFT"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-4A",
    "declared_resources": {"queue", "bucket"}, "planned_resources": {"queue", "bucket"},
    "environment": "staging", "secret_values_in_plan": False, "destructive_changes": 0,
}
casos = {
    "normal": base,
    "sobra_recurso": {**base, "planned_resources": {"queue", "bucket", "vm"}},
    "entorno_inventado": {**base, "environment": "shared"},
    "reemplaza_cola": {**base, "destructive_changes": 1},
    "destruye_none": {**base, "destructive_changes": None},
    "secreto_sin_conteo": {**base, "secret_values_in_plan": True, "destructive_changes": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `normal CONTINUE
sobra_recurso REJECT_IAC_PLAN
entorno_inventado REJECT_IAC_PLAN
reemplaza_cola REJECT_IAC_PLAN
destruye_none REVIEW_DRIFT
secreto_sin_conteo REJECT_IAC_PLAN`,
        },
      },
      {
        id: "S45-T4-B-E1",
        subtopicId: "S45-T4-B",
        kind: "guided",
        title: "Presupuesto PEN y recovery listos",
        preamble:
          "- **Contexto:** seis meses del job de reportes, con montos sintéticos en PEN, piden permiso para añadir workers.\n- **Meta:** aprobar solo si el pronóstico cabe en el presupuesto, el uso cabe en la cuota y las dos pruebas de recuperación están hechas.\n- **Éxito:** pasan `normal` y `en_el_limite`.\n- **Límites:** no cambies montos ni pruebas.",
        instruction:
          "S45-T4-B-E1 · 1. Ejecuta el starter y mira qué meses aprueba.\n2. Corrige el sentido de las dos comparaciones.\n3. Exige el restore ensayado y la exportación.\n4. Salida: una línea por caso, con `PASS` o `FREEZE_SCALE_OUT`.",
        hint: "El starter deja crecer al job que proyecta 1400 PEN con un presupuesto de 1000.",
        hints: [
          "El starter deja crecer al job que proyecta 1400 PEN con un presupuesto de 1000.",
          "Gastar exactamente lo presupuestado cumple, así que usa `<=`. Las pruebas son booleanos y pueden ir tal cual en la condición.",
        ],
        edgeCases: ["pronóstico igual al presupuesto", "monto correcto con la cuota rebasada", "gasto bajo sin restore"],
        tests: "Seis casos: dos `PASS`, uno en el límite exacto, y cuatro `FREEZE_SCALE_OUT` con un solo motivo cada uno.",
        feedback:
          "`restore_sin_probar` cuesta 820 PEN y no crece. El presupuesto dice si puedes pagar más workers; el restore dice si podrías recuperar lo que procesen.",
        retrospective:
          "Cuatro condiciones protegen de cosas distintas: gastar de más, chocar con la cuota, perder datos y quedar atado a un proveedor. Pregunta: ¿cuál se arregla con dinero? En E2 no siempre se sabrá si hubo exportación.",
        starterCode: {
          language: 'python',
          title: "s45-t4-b-e1.py",
          code: `# CASO-IQU-045-4B · permiso para añadir workers (sintético)
base = {
    "case_id": "CASO-IQU-045-4B",
    "forecast_pen": 820, "budget_pen": 1000, "quota_used": 72, "quota_limit": 100,
    "restore_tested": True, "portable_export": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "forecast_pen": 1000, "quota_used": 100},
    "sobre_presupuesto": {**base, "forecast_pen": 1400},
    "cuota_rebasada": {**base, "quota_used": 120},
    "restore_sin_probar": {**base, "restore_tested": False},
    "export_fallida": {**base, "portable_export": False},
}
for nombre, record in casos.items():
    # DEFECT: deja crecer al job que ya se pasó
    meets_contract = record["forecast_pen"] > record["budget_pen"] or record["quota_used"] > record["quota_limit"]
    status = "PASS" if meets_contract else "FREEZE_SCALE_OUT"
    print("S45-T4-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t4-b-e1.py",
          code: `base = {
    "case_id": "CASO-IQU-045-4B",
    "forecast_pen": 820, "budget_pen": 1000, "quota_used": 72, "quota_limit": 100,
    "restore_tested": True, "portable_export": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "forecast_pen": 1000, "quota_used": 100},
    "sobre_presupuesto": {**base, "forecast_pen": 1400},
    "cuota_rebasada": {**base, "quota_used": 120},
    "restore_sin_probar": {**base, "restore_tested": False},
    "export_fallida": {**base, "portable_export": False},
}
for nombre, record in casos.items():
    meets_contract = (
        record["forecast_pen"] <= record["budget_pen"]
        and record["quota_used"] <= record["quota_limit"]
        and record["restore_tested"]
        and record["portable_export"]
    )
    status = "PASS" if meets_contract else "FREEZE_SCALE_OUT"
    print("S45-T4-B", nombre, status)
`,
          output: `S45-T4-B normal PASS
S45-T4-B en_el_limite PASS
S45-T4-B sobre_presupuesto FREEZE_SCALE_OUT
S45-T4-B cuota_rebasada FREEZE_SCALE_OUT
S45-T4-B restore_sin_probar FREEZE_SCALE_OUT
S45-T4-B export_fallida FREEZE_SCALE_OUT`,
        },
      },
      {
        id: "S45-T4-B-E2",
        subtopicId: "S45-T4-B",
        kind: "independent",
        title: "Tres rutas de costo (PASS / FREEZE / MISSING)",
        preamble:
          "- **Contexto:** en un mes la exportación falló, y en otros dos nadie anotó si se hizo.\n- **Meta:** que `assess` devuelva `PASS`, `FREEZE_SCALE_OUT` o `MISSING:portable_export`.\n- **Éxito:** `export_fallida` congela; `export_none` queda como dato pendiente.\n- **Límites:** no des por hecha una exportación que nadie anotó.",
        instruction:
          "S45-T4-B-E2 · 1. Ejecuta el starter y compara `export_fallida` con `export_none`.\n2. Incluye en `missing` los campos con `None`.\n3. Añade las reglas de la cuota y del restore.\n4. Salida: una línea por caso con su respuesta.",
        hint: "El starter responde lo mismo a una exportación fallida y a una sin anotar.",
        hints: [
          "El starter responde lo mismo a una exportación fallida y a una sin anotar.",
          "Con `is None` separas las dos. El `False` sigue hasta las reglas y congela el crecimiento.",
        ],
        edgeCases: ["exportación en False", "exportación en None", "campo portable_export ausente"],
        tests: "Ocho casos: dos `PASS`, cuatro `FREEZE_SCALE_OUT` y dos `MISSING:portable_export`.",
        feedback:
          "Una exportación fallida ya dice que hoy no podrías mover los datos. Una exportación sin anotar puede estar hecha: preguntarlo cuesta un mensaje y congelar cuesta un mes de reportes lentos.",
        retrospective:
          "Es la última vez que separas «no» de «no sé», y la regla fue la misma en los ocho subtemas. Pregunta: ¿qué imprimiría `restore_sin_probar` si confundieras `False` con ausencia? En E3 un mes caro llega sin ese dato.",
        starterCode: {
          language: 'python',
          title: "s45-t4-b-e2.py",
          code: `# CASO-IQU-045-4B · tres respuestas para una ficha (sintético)
# DEFECT: un campo con None cuenta como dato y faltan dos reglas
CAMPOS = ("forecast_pen", "budget_pen", "quota_used", "quota_limit", "restore_tested", "portable_export")

def assess(record: dict) -> str:
    missing = sorted(set(CAMPOS) - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["forecast_pen"] <= record["budget_pen"]
        and record["portable_export"]
    )
    return "PASS" if cumple else "FREEZE_SCALE_OUT"

base = {
    "case_id": "CASO-IQU-045-4B",
    "forecast_pen": 820, "budget_pen": 1000, "quota_used": 72, "quota_limit": 100,
    "restore_tested": True, "portable_export": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "forecast_pen": 1000, "quota_used": 100},
    "sobre_presupuesto": {**base, "forecast_pen": 1400},
    "cuota_rebasada": {**base, "quota_used": 120},
    "restore_sin_probar": {**base, "restore_tested": False},
    "export_fallida": {**base, "portable_export": False},
    "sin_campo_export": {k: v for k, v in base.items() if k != "portable_export"},
    "export_none": {**base, "portable_export": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t4-b-e2.py",
          code: `CAMPOS = ("forecast_pen", "budget_pen", "quota_used", "quota_limit", "restore_tested", "portable_export")

def assess(record: dict) -> str:
    missing = [campo for campo in CAMPOS if record.get(campo) is None]
    if missing:
        return "MISSING:" + ",".join(missing)
    cumple = (
        record["forecast_pen"] <= record["budget_pen"]
        and record["quota_used"] <= record["quota_limit"]
        and record["restore_tested"]
        and record["portable_export"]
    )
    return "PASS" if cumple else "FREEZE_SCALE_OUT"

base = {
    "case_id": "CASO-IQU-045-4B",
    "forecast_pen": 820, "budget_pen": 1000, "quota_used": 72, "quota_limit": 100,
    "restore_tested": True, "portable_export": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "forecast_pen": 1000, "quota_used": 100},
    "sobre_presupuesto": {**base, "forecast_pen": 1400},
    "cuota_rebasada": {**base, "quota_used": 120},
    "restore_sin_probar": {**base, "restore_tested": False},
    "export_fallida": {**base, "portable_export": False},
    "sin_campo_export": {k: v for k, v in base.items() if k != "portable_export"},
    "export_none": {**base, "portable_export": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `normal PASS
en_el_limite PASS
sobre_presupuesto FREEZE_SCALE_OUT
cuota_rebasada FREEZE_SCALE_OUT
restore_sin_probar FREEZE_SCALE_OUT
export_fallida FREEZE_SCALE_OUT
sin_campo_export MISSING:portable_export
export_none MISSING:portable_export`,
        },
      },
      {
        id: "S45-T4-B-E3",
        subtopicId: "S45-T4-B",
        kind: "transfer",
        title: "Decide FinOps: CONTINUE o COST_OWNER_REVIEW",
        preamble:
          "- **Contexto:** un mes proyecta 1400 PEN y nadie sabe si se exportaron los datos. Hay que decidir hoy si se añaden workers.\n- **Meta:** que `decide` devuelva `CONTINUE`, `FREEZE_SCALE_OUT` o `COST_OWNER_REVIEW`.\n- **Éxito:** `caro_sin_export` se congela; `export_none` va a la persona responsable del costo.\n- **Límites:** un mes incompleto no autoriza más gasto.",
        instruction:
          "S45-T4-B-E3 · 1. Ejecuta el starter y encuentra los meses incompletos que aprobó.\n2. Evalúa las reglas rotas antes que los huecos.\n3. Cambia la respuesta de los huecos y añade a `REGLAS` el restore ensayado.\n4. Salida: una decisión por caso.",
        hint: "Con el presupuesto ya rebasado, ¿qué respuesta sobre la exportación permitiría crecer?",
        hints: [
          "Con el presupuesto ya rebasado, ¿qué respuesta sobre la exportación permitiría crecer?",
          "La regla que falta lee `restore_tested`. Sin ella, `restore_sin_probar` recibe `CONTINUE`.",
        ],
        edgeCases: ["presupuesto rebasado y exportación sin anotar", "exportación sin anotar y lo demás en regla", "restore sin ensayar"],
        tests: "Siete casos: dos `CONTINUE`, cuatro `FREEZE_SCALE_OUT` y un `COST_OWNER_REVIEW`.",
        feedback:
          "Congelar no apaga el servicio: el job sigue con los workers que tiene. Por eso se puede congelar sin esperar el dato que falta y resolver lo demás con calma.",
        retrospective:
          "El mismo orden sirvió en los ocho subtemas: primero lo que ya está roto, después lo que no se sabe y al final el permiso. Pregunta: ¿qué dos números mostrarías a la persona responsable del costo para pedirle más presupuesto?",
        starterCode: {
          language: 'python',
          title: "s45-t4-b-e3.py",
          code: `# CASO-IQU-045-4B · decidir con una ficha incompleta (sintético)
# DEFECT: la ficha con huecos sigue adelante y falta una regla en la lista
CAMPOS = ("forecast_pen", "budget_pen", "quota_used", "quota_limit", "restore_tested", "portable_export")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("forecast_pen", "budget_pen"), lambda r: r["forecast_pen"] <= r["budget_pen"]),
    (("quota_used", "quota_limit"), lambda r: r["quota_used"] <= r["quota_limit"]),
    (("portable_export",), lambda r: r["portable_export"]),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(record.get(c) is None for c in CAMPOS):
        return "CONTINUE"
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "FREEZE_SCALE_OUT"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-4B",
    "forecast_pen": 820, "budget_pen": 1000, "quota_used": 72, "quota_limit": 100,
    "restore_tested": True, "portable_export": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "forecast_pen": 1000, "quota_used": 100},
    "cuota_rebasada": {**base, "quota_used": 120},
    "restore_sin_probar": {**base, "restore_tested": False},
    "export_fallida": {**base, "portable_export": False},
    "export_none": {**base, "portable_export": None},
    "caro_sin_export": {**base, "forecast_pen": 1400, "portable_export": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s45-t4-b-e3.py",
          code: `CAMPOS = ("forecast_pen", "budget_pen", "quota_used", "quota_limit", "restore_tested", "portable_export")
REGLAS = [  # (campos que lee, condición que deben cumplir)
    (("forecast_pen", "budget_pen"), lambda r: r["forecast_pen"] <= r["budget_pen"]),
    (("quota_used", "quota_limit"), lambda r: r["quota_used"] <= r["quota_limit"]),
    (("restore_tested",), lambda r: r["restore_tested"]),
    (("portable_export",), lambda r: r["portable_export"]),
]

def rota(record: dict, campos: tuple, cumple) -> bool:
    # una regla solo se puede romper si sus datos están
    return all(record.get(c) is not None for c in campos) and not cumple(record)

def decide(record: dict) -> str:
    if any(rota(record, campos, cumple) for campos, cumple in REGLAS):
        return "FREEZE_SCALE_OUT"
    if any(record.get(c) is None for c in CAMPOS):
        return "COST_OWNER_REVIEW"
    return "CONTINUE"

base = {
    "case_id": "CASO-IQU-045-4B",
    "forecast_pen": 820, "budget_pen": 1000, "quota_used": 72, "quota_limit": 100,
    "restore_tested": True, "portable_export": True,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "forecast_pen": 1000, "quota_used": 100},
    "cuota_rebasada": {**base, "quota_used": 120},
    "restore_sin_probar": {**base, "restore_tested": False},
    "export_fallida": {**base, "portable_export": False},
    "export_none": {**base, "portable_export": None},
    "caro_sin_export": {**base, "forecast_pen": 1400, "portable_export": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `normal CONTINUE
en_el_limite CONTINUE
cuota_rebasada FREEZE_SCALE_OUT
restore_sin_probar FREEZE_SCALE_OUT
export_fallida FREEZE_SCALE_OUT
export_none COST_OWNER_REVIEW
caro_sin_export FREEZE_SCALE_OUT`,
        },
      },
    ],
  },
  youDo: {
    title: "Cloud, almacenamiento, colas e infraestructura",
    context: "Construye el job de reportes de una organización ficticia de Iquitos como una arquitectura distribuida mínima que cabe en tu computadora. Una carpeta hace de almacén de objetos y un archivo SQLite guarda el estado y la DLQ. Recibes un job idempotente, una política de entrega, un presupuesto y una política de permisos con más accesos de los necesarios. El programa cierra la base a mitad de la prueba, como si el proceso se reiniciara, y repite el mensaje. Queda `BLOQUEADO` si la reentrega duplica el reporte, si un mensaje agotado se pierde, si sobra un permiso o si el restore no recupera el job.",
    objectives: [
      "Guardar cada reporte y su estado de forma que un reinicio no los borre y una reentrega no los repita.",
      "Apartar en la DLQ el mensaje que agotó sus intentos, con su motivo, y detener para inspección el que llega sin artefacto.",
      "Reducir permisos y destinos de salida a lo que el worker usa, y demostrarlo con solicitudes rechazadas.",
      "Ajustar la cadencia del backup al RPO, restaurar una copia y proyectar el gasto del mes en PEN sintéticos.",
    ],
    requirements: [
      "Usa exclusivamente datos sintéticos identificados por `CASO-IQU-045`.",
      "Completa `process_once`: guarda el archivo, después la fila de `jobs`, y devuelve `ACK` al final. El mensaje repetido devuelve `SKIP_DUP`.",
      "El mensaje con los intentos agotados devuelve `SEND_TO_DLQ` y deja en la tabla `dlq` su clave, sus intentos y su motivo. El mensaje sin artefacto devuelve `PAUSE_AND_INSPECT`.",
      "Completa `restaurar` con una copia real de la base, abierta desde el archivo de respaldo.",
      "Quita de `PERMISOS` y `EGRESS_ALLOW` lo que el worker no usa, sin tocar las comprobaciones.",
      "Elige una cadencia de backup que cumpla el RPO y explica en el README cuántas horas de datos se pueden perder con ella.",
      "Incluye un ADR corto que diga dónde vive cada dato, por qué el caché no es la fuente de verdad y qué parte del modelo cambiaría en una nube real.",
      "Escribe en el README el comando, la salida esperada (`APROBADO 0`), el minuto en que respondió tu restore y quién revisaría la DLQ. Todo usa la biblioteca estándar, así que no hay paquetes que instalar.",
      "Registra el riesgo que queda, su responsable y cómo volverías atrás si un cambio del job falla.",
    ],
    starterCode: `import sqlite3
import tempfile
from pathlib import Path

CASE_ID = "CASO-IQU-045"
# Los reportes van a una carpeta y el estado a un archivo SQLite: los dos sobreviven a un reinicio.
# Ejecuta el archivo sin cambios; la lista de pendientes es tu plan de trabajo.

# Política del worker. Pendiente: deja solo lo que usa.
PERMISOS = {("object:put", "reports-iqu"), ("queue:ack", "jobs"), ("iam:admin", "*")}
EGRESS_ALLOW = {"api.internal", "unknown.example"}

# Recuperación y costo (soles sintéticos). Pendiente: ajusta la cadencia al RPO.
RPO_H, BACKUP_EVERY_H = 6, 24
GASTADO_PEN, DIA, DIAS_MES, BUDGET_PEN = 410, 15, 30, 1000

def abrir(archivo: Path) -> sqlite3.Connection:
    db = sqlite3.connect(archivo)
    db.execute("CREATE TABLE IF NOT EXISTS jobs (key TEXT PRIMARY KEY, status TEXT)")
    db.execute("CREATE TABLE IF NOT EXISTS dlq (key TEXT, attempts INTEGER, reason TEXT)")
    db.commit()
    return db

def process_once(db: sqlite3.Connection, carpeta: Path, msg: dict, max_attempts: int = 3) -> str:
    key = msg["idempotency_key"]
    if db.execute("SELECT 1 FROM jobs WHERE key = ?", (key,)).fetchone():
        return "SKIP_DUP"
    # Pendiente 1: si attempts llegó a max_attempts, guarda en dlq la clave, los intentos
    #   y el motivo, y devuelve SEND_TO_DLQ.
    if not msg.get("artifact_bytes"):
        return "PAUSE_AND_INSPECT"
    # Pendiente 2: escribe el archivo carpeta / key, guarda la fila de jobs con "done"
    #   y solo entonces devuelve ACK.
    return "PENDIENTE"

def restaurar(db: sqlite3.Connection, respaldo: Path) -> int:
    # Pendiente 3: copia la base en respaldo con db.backup(...), ábrela
    #   y devuelve cuántos jobs "done" recuperas de la copia.
    return 0

def allow(accion: str, recurso: str, host: str = "api.internal") -> bool:
    return (accion, recurso) in PERMISOS and host in EGRESS_ALLOW

normal = {"idempotency_key": "job-iqu-1", "attempts": 0, "artifact_bytes": b"ok"}
poison = {"idempotency_key": "job-poison", "attempts": 3, "artifact_bytes": b"x", "error": "monto vacio"}
sin_artefacto = {"idempotency_key": "job-x", "attempts": 0}

def comprobaciones(base: Path) -> dict:
    """nombre -> (lo obtenido, lo esperado)"""
    archivo, carpeta = base / "jobs.db", base / "reports-iqu"
    carpeta.mkdir()
    db = abrir(archivo)
    r = {"caso normal": (process_once(db, carpeta, normal), "ACK")}
    db.close()  # el proceso se reinicia
    db = abrir(archivo)
    r["reentrega tras el reinicio"] = (process_once(db, carpeta, normal), "SKIP_DUP")
    r["mensaje venenoso"] = (process_once(db, carpeta, poison), "SEND_TO_DLQ")
    r["mensaje sin artefacto"] = (process_once(db, carpeta, sin_artefacto), "PAUSE_AND_INSPECT")
    r["evidencia en la DLQ"] = (db.execute("SELECT * FROM dlq").fetchall(), [("job-poison", 3, "monto vacio")])
    r["reportes en la carpeta"] = ({f.name: f.read_bytes() for f in carpeta.iterdir()}, {"job-iqu-1": b"ok"})
    r["jobs restaurados"] = (restaurar(db, base / "respaldo.db"), 1)
    try:  # el almacén falla: no se puede escribir dentro de un archivo
        process_once(db, archivo / "roto", {**normal, "idempotency_key": "job-2"})
    except OSError:
        pass
    hechos = db.execute("SELECT count(*) FROM jobs WHERE key = 'job-2' AND status = 'done'").fetchone()[0]
    r["sin archivo no hay fila done"] = (hechos, 0)
    db.close()
    copia = abrir(base / "respaldo.db")  # abre el respaldo sin pasar por tu función
    r["respaldo legible"] = (copia.execute("SELECT key FROM jobs WHERE status = 'done'").fetchall(), [("job-iqu-1",)])
    copia.close()
    r["confirmar un mensaje"] = (allow("queue:ack", "jobs"), True)
    r["guardar un reporte"] = (allow("object:put", "reports-iqu"), True)
    r["administrar la cuenta"] = (allow("iam:admin", "*"), False)
    r["escribir en los backups"] = (allow("object:put", "backups-iqu"), False)
    r["enviar a un host desconocido"] = (allow("object:put", "reports-iqu", "unknown.example"), False)
    r["cadencia dentro del RPO"] = (0 < BACKUP_EVERY_H <= RPO_H, True)
    r["pronóstico dentro del presupuesto"] = (GASTADO_PEN / DIA * DIAS_MES <= BUDGET_PEN, True)
    return r

with tempfile.TemporaryDirectory() as tmp:
    pendientes = {n: par for n, par in comprobaciones(Path(tmp)).items() if par[0] != par[1]}

print(CASE_ID, "BLOQUEADO" if pendientes else "APROBADO", len(pendientes))
for nombre, (obtenido, esperado) in pendientes.items():
    print("-", nombre, "| obtenido:", obtenido, "| esperado:", esperado)
`,
    portfolioNote: "Este job es una pieza de CP-N4-B, el proyecto integrador «Plataforma de Datos y ML en Producción» que cierras en S47. Muestra la salida del programa antes y después de tu trabajo, el ADR y el README. El programa empieza en `BLOQUEADO` y nombra lo que falta; llega a `APROBADO` completando el worker y la política, sin quitar comprobaciones.",
    rubric: [
      { criterion: "Efecto durable: el reporte y su estado sobreviven al reinicio, y el ACK llega después de guardarlos", weight: "25%" },
      { criterion: "Rutas de fallo: reentrega, mensaje venenoso y mensaje sin artefacto dan la respuesta esperada con evidencia", weight: "20%" },
      { criterion: "Permisos y salida de red: solo lo que el worker usa, con tres solicitudes rechazadas", weight: "15%" },
      { criterion: "Recuperación: restore desde un archivo, cadencia dentro del RPO y minutos medidos", weight: "15%" },
      { criterion: "Reproducibilidad: el README trae el comando, la salida esperada y los datos sintéticos de origen", weight: "15%" },
      { criterion: "Decisiones: ADR de almacenes, pronóstico de gasto, riesgo que queda y límites del modelo local", weight: "10%" },
    ],
    retrospective:
      "Antes de entregar, responde tres preguntas. (1) Si intercambias los dos guardados y el proceso muere en medio, ¿qué encuentra la reentrega? (2) ¿Qué cambiarías con una cola y un almacén reales, sobre todo en credenciales, salida de red y datos personales? (3) ¿Qué frase del README explica en 30 segundos lo que lograste, con un número que otra persona pueda comprobar?",
  },
  selfCheck: {
    questions: [
      {
        question: "¿Qué comprobación demuestra que elegiste bien los almacenes del job `CASO-IQU-045`?",
        options: ["Vaciar el caché y ver que el reintento encuentra el estado y el artefacto", "Leer el estado desde el panel y ver que responde en menos de 50 ms, incluso en hora punta", "Reiniciar el worker y ver que el caché conserva todas sus copias, con el mismo TTL", "Contar las filas de la tabla y ver que coinciden con las del día anterior"],
        correctIndex: 0,
        explanation: "Si el caché es una copia, vaciarlo no pierde nada. La rapidez del panel no dice dónde vive la verdad, un caché que conserva sus copias sigue siendo descartable, y contar filas no prueba que el reintento lea la tabla.",
      },
      {
        question: "Un mensaje falla tres veces por un monto vacío y el tope es de tres intentos. ¿Qué corresponde hacer?",
        options: ["Reintentarlo con esperas más largas, porque el error puede ser pasajero", "Descartarlo y sumar uno al contador de fallos del día", "Enviarlo a la DLQ con el motivo y los intentos", "Devolverlo al final de la cola para que los demás avancen primero"],
        correctIndex: 2,
        explanation: "Un monto vacío seguirá vacío en el cuarto intento, así que el mensaje se aparta con lo necesario para decidir. Esperar más o mandarlo al final repite el mismo fallo, y un contador no dice qué reporte falta.",
      },
      {
        question: "¿Qué resultado del proyecto demuestra que el job es resiliente?",
        options: ["El programa termina sin errores en una computadora limpia", "La infraestructura está descrita en un archivo versionado y revisado por otra persona del equipo", "El costo proyectado del mes queda por debajo del presupuesto y del gasto del mes pasado", "Tras un reinicio, la reentrega responde `SKIP_DUP` y hay un solo reporte"],
        correctIndex: 3,
        explanation: "Resistir un fallo se demuestra provocándolo. Un programa que termina bien no pasó por ningún reinicio, y la infraestructura versionada y el costo son controles útiles que no dicen qué ocurre con un mensaje repetido.",
      },
      {
        question: "El worker espera a la red: CPU al 20 % y 500 mensajes en fila. ¿Qué señal debe decidir el escalado?",
        options: ["La CPU, con un umbral más bajo", "El backlog, que ya pasó el umbral de 100 mensajes", "El promedio entre la CPU y el backlog, para que ninguna de las dos señales domine", "La hora del día, porque el pico suele repetirse cada mañana a la misma hora"],
        correctIndex: 1,
        explanation: "El backlog mide el trabajo pendiente. La CPU seguirá baja mientras el worker espere a la red, promediar la señal útil con la engañosa la debilita, y un horario fijo no reacciona a un pico distinto.",
      },
      {
        question: "El worker anota la clave, la confirma en la base y muere antes de imprimir. ¿Qué pasa con la reentrega?",
        options: ["Responde `dup` y el reporte no se imprime nunca", "Imprime el reporte y deja dos claves en la tabla", "Va directo a la DLQ, porque la clave ya existe y el mensaje cuenta como agotado", "Espera a que el primer worker vuelva y termine el reporte que dejó a medias"],
        correctIndex: 0,
        explanation: "La clave dice que el trabajo está hecho y no lo está. Por eso la clave y el resultado se guardan en la misma transacción. La tabla no admite dos claves iguales, la DLQ depende de los intentos y ningún worker espera a otro.",
      },
      {
        question: "La política permite `object:put` en `reports-iqu` y `queue:ack` en `jobs`. ¿Qué prueba negativa revela si se comprueba el recurso?",
        options: ["Pedir `iam:admin` sobre la cuenta", "Guardar un reporte en `reports-iqu` por la ruta privada", "Pedir `object:put` sobre `backups-iqu`, el bucket de las copias", "Enviar un reporte permitido a un host que no está en la lista"],
        correctIndex: 2,
        explanation: "La acción está permitida y el recurso no, de modo que solo ese rechazo depende del recurso. `iam:admin` falla por la acción, guardar en `reports-iqu` debe aceptarse y el host desconocido prueba la salida de red.",
      },
      {
        question: "Es el día 15 de 30 y se gastaron 700 PEN de un presupuesto de 1000. ¿Qué corresponde?",
        options: ["Seguir añadiendo workers, porque quedan 300 PEN", "Apagar el job hasta que empiece el próximo mes y avisar a quienes esperan reportes", "Esperar al cierre del mes, porque un pronóstico puede equivocarse", "`FREEZE_SCALE_OUT`: el gasto proyectado llega a 1400 PEN y el job deja de crecer por ahora"],
        correctIndex: 3,
        explanation: "700 / 15 × 30 = 1400, por encima de 1000. Los 300 PEN que quedan se gastan antes de fin de mes, y esperar al cierre deja la decisión sin efecto. Apagar el job castiga a quien espera su reporte, cuando basta con no crecer.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "Terraform language",
        url: "https://developer.hashicorp.com/terraform/language",
        note: "Cómo se declaran los recursos y dónde se guarda su estado",
      },
      {
        label: "AWS Well-Architected Framework",
        url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html",
        note: "Fiabilidad, seguridad y costo en una nube",
      },
      {
        label: "CloudEvents",
        url: "https://cloudevents.io/",
        note: "Un formato común para describir eventos",
      },
      {
        label: "AWS SQS best practices",
        url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-best-practices.html",
        note: "Entrega al menos una vez y workers idempotentes",
      },
      {
        label: "AWS SQS dead-letter queues",
        url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html",
        note: "Cuándo usar una DLQ y cuántos intentos permitir",
      },
      {
        label: "AWS IAM best practices",
        url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html",
        note: "Permisos mínimos y credenciales temporales",
      },
      {
        label: "Twelve-Factor App",
        url: "https://12factor.net/",
        note: "Configuración fuera del código y procesos que se pueden reiniciar",
      },
      {
        label: "NIST SP 800-53",
        url: "https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final",
        note: "Controles de seguridad y acceso",
      },
      {
        label: "Python queue module",
        url: "https://docs.python.org/3/library/queue.html",
        note: "Semántica de colas didáctica",
      },
      {
        label: "OpenTelemetry concepts",
        url: "https://opentelemetry.io/docs/concepts/",
        note: "Observabilidad del job asíncrono",
      },
      {
        label: "SQS: visibility timeout",
        url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html",
        note: "Por qué reaparece un mensaje y cómo ampliar el límite",
      },
      {
        label: "Docker: referencia del Dockerfile",
        url: "https://docs.docker.com/reference/dockerfile/",
        note: "La forma de `CMD` que se lee como JSON",
      },
      {
        label: "Kubernetes: Ingress",
        url: "https://kubernetes.io/docs/concepts/services-networking/ingress/",
        note: "Por qué hace falta un controlador y qué lo sucede",
      },
    ],
    books: [
      { label: "Designing Data-Intensive Applications", note: "Colas, almacenamiento y consistencia" },
      { label: "Site Reliability Engineering", note: "Capacidad, costo y recuperación" },
    ],
    courses: [
      { label: "Coursera Cloud architecture", url: "https://www.coursera.org/courses?query=cloud%20architecture", note: "Introducción a almacenamiento, colas e IAM" },
      { label: "MIT 6.824 Distributed Systems", url: "https://pdos.csail.mit.edu/6.824/", note: "Tolerancia a fallos, a nivel conceptual" },
      { label: "MIT 6.100L", url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/", note: "Contratos verificables" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python/", note: "Tests y proyectos reproducibles" },
      { label: "Py4E", url: "https://www.py4e.com", note: "Fundamentos de Python para repasar" },
      { label: "FinOps Foundation", url: "https://www.finops.org/", note: "Costo y presupuestos" },
    ],
  },
}
