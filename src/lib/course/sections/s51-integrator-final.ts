/**
 * S51 — Observabilidad, gobernanza y UX del copiloto
 *
 * The filename and the exported id ("integrator-final") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section51: CourseSection = {
  id: "integrator-final",
  index: 51,
  title: "Observabilidad, gobernanza y UX del copiloto",
  shortTitle: "Obs y UX copiloto",
  tagline: "Un asistente de IA que puedes auditar: qué versión respondió, qué documento citó, quién aprobó el cambio, cómo volver atrás y cómo reclamar",
  estimatedHours: 9,
  level: "Producción gobernada",
  phase: 3,
  icon: "Crown",
  accentColor: "bg-gradient-to-br from-amber-500 to-red-600",
  jobRelevance:
    "En bancos, empresas de tecnología financiera y operaciones digitales de América Latina, el trabajo sigue después de publicar un copiloto, un asistente de IA que busca documentos, llama herramientas y propone respuestas. Te van a preguntar qué versión respondió, qué citó, quién aprobó el cambio y cómo se vuelve a la versión anterior. Aquí aprendes a contestar con registros que no exponen datos personales, objetivos de servicio con responsable y una pantalla donde la persona puede corregir y reclamar.",
  learningOutcomes: [
    { text: "Reconstruir una respuesta a partir de su traza (el registro de todos los pasos de una petición): qué documentos se buscaron, qué se citó, qué herramienta se llamó y con qué versión" },
    { text: "Calcular el costo de una petición con un precio por cada cosa que se cobra, leer la latencia por percentil y dejar fuera del registro los datos personales y los secretos" },
    { text: "Fijar las versiones de una publicación y detectar que alguien cambió un contenido sin cambiarle el nombre" },
    { text: "Revisar un cambio: dos personas distintas, permisos ajustados a la tarea, un plazo de retención y un registro de auditoría en el que se nota cualquier edición" },
    { text: "Decidir con varias medidas del servicio, por tipo de consulta y con un responsable, antes de volver a entrenar" },
    { text: "Responder a un incidente en orden: contener, volver a la última versión buena dentro del plazo, avisar y escribir el post mortem" },
    { text: "Mostrar la duda y las citas, y pedir confirmación para el efecto exacto que se va a ejecutar" },
    { text: "Comprobar el contraste, el teclado, las etiquetas y el camino para corregir y apelar ante una persona" },
  ],
  theory: [
    {
      heading: "Cuando el copiloto se equivoca delante de un usuario",
      paragraphs: [
        "El copiloto que armaste en S48 y S49, y que evaluaste en S50, se equivocará alguna vez delante de una persona. Esta sección prepara lo que ocurre después: cómo te enteras, con qué lo investigas y qué puede pedir quien recibió la respuesta equivocada.",
        "Todo depende de poder reconstruir un caso concreto. Una **traza** es el registro de todos los pasos de una petición, unidos por un mismo identificador: la pregunta, los documentos recuperados, las herramientas llamadas y la respuesta. Guarda también la versión del modelo, del prompt y del índice. Sin ella, «ayer respondió mal» es un reporte que nadie puede investigar.",
        "Esos registros traen un riesgo. Lo que sirve para entender un fallo puede contener el correo o el documento de la persona que lo sufrió, y termina copiado en un sistema que mucha gente consulta. Por eso los datos personales y los secretos se quitan antes de exportar la traza.",
        "La operación necesita números con un responsable. Un objetivo de servicio dice qué se prometió, cuándo hay un incidente y quién responde por él. Los hallazgos de S50, como una evaluación que empeora o un prompt que se dejó manipular, se vuelven aquí alertas que alguien atiende.",
        "Del otro lado de la pantalla hay una persona con otra pregunta: **si el sistema se equivoca conmigo, ¿puedo saber por qué y pedir que se corrija?** Una interfaz que le responde a eso se llama **contestable**, porque permite discutir la decisión. Trabajarás con la biblioteca estándar y con datos inventados de una entidad ficticia de Moquegua.",
      ],
      callout: {
        type: "info",
        title: "Gate de promoción",
        content:
          "Un *gate* es un punto de control: si la revisión no pasa, el cambio no avanza. En esta sección cada tema trae el suyo, con un error que corre y su corrección sobre los mismos datos. Ejecuta las dos mitades y cambia un número antes de ir a los ejercicios.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de consulta: reúne lo que vas a construir, el orden de los temas y la regla que comparten todas las revisiones.",
        "**Qué construyes.** La parte operativa del «Copiloto y Harness Auditable de Operaciones Multi-Agente con IA» (`CP-N4-C`), el proyecto que cierras aquí. Entregas trazas sin datos personales, versiones fijadas, cambios aprobados por otra persona, objetivos de servicio, un simulacro de incidente y un panel que cualquiera puede usar y discutir.",
        "**La regla de orden.** Las ocho revisiones miran primero lo que ya está mal y actúan. Si nada está mal, buscan lo que falta medir o decidir y lo piden. Solo si no hay ninguna de las dos cosas dan el visto bueno. Así, un dato ausente no tapa un daño que ya conoces.",
        "**El cierre de integración.** `CF-5` es la lista de evidencias que se reúne antes del proyecto final de S52. Incluye los doce proyectos integradores localizables, sus interfaces fijadas, una ficha por sistema, el plan de demostración, las pruebas del nivel 4 en verde y ningún fallo grave abierto. Esta sección aporta la ficha del copiloto y la lista; por sí sola no la cierra.",
      ],
      code: {
        language: 'python',
        title: "s51_map_contract.py",
        code: `CF5 = {  # evidencia -> ruta del archivo que la demuestra
    "doce_proyectos_localizables": "",
    "interfaces_fijadas": "",
    "fichas_de_sistema": "fichas/copiloto.md",
    "plan_de_demostracion": "",
    "pruebas_nivel_4": "",
    "sin_fallos_graves": "",
}

def sin_evidencia(lista: dict) -> list[str]:
    """Una evidencia cuenta cuando tiene una ruta que otra persona puede abrir."""
    return [nombre for nombre, ruta in lista.items() if not ruta]

faltan = sin_evidencia(CF5)
print("CASO-MOQ-051 CF-5", "CERRADO" if not faltan else "ABIERTO", "faltan", len(faltan))
print("primera pendiente", faltan[0])`,
        output: `CASO-MOQ-051 CF-5 ABIERTO faltan 5
primera pendiente doce_proyectos_localizables`,
      },
    },
    {
      heading: "Traces de prompts, retrieval y tools",
      figure: {
        id: "S51-trace-spans",
        caption:
          "Cada paso guarda el identificador de su padre, y de ahí sale el árbol. La llamada a la tool cuelga de la generación que la pidió, no de la petición.",
        alt:
          "Un árbol de cuatro pasos. La petición, con su trace_id, tiene dos hijos: retrieval y generación. De la generación cuelga la llamada a la tool.",
      },
      subtopicId: "S51-T1-A",
      paragraphs: [
        "Una traza se compone de **spans**. Un span es el registro de un paso: su nombre, cuándo empezó y terminó, y sus atributos, por ejemplo los documentos que devolvió una búsqueda. Todos los spans de una petición comparten el `trace_id`, y cada uno guarda en `parent_id` el identificador del paso que lo inició.",
        "Con esos dos campos el registro deja de ser una lista de líneas y se vuelve un árbol. La **raíz** es la petición, el único span sin padre. De ella cuelgan el *retrieval* (la búsqueda de documentos de S48) y la generación de la respuesta. De la generación cuelga la llamada a la *tool*, que es la función externa que pide el modelo, como en S49.",
        "En `CASO-MOQ-051`, el copiloto de una entidad ficticia de Moquegua atiende consultas de expedientes. Toda respuesta consulta el expediente con la tool `get_case`, así que aquí exigimos los cuatro spans. En otro copiloto, una respuesta sin tool puede ser correcta. También comprobamos que cada cita figure entre los documentos que trajo la búsqueda.",
        "La revisión tiene tres salidas. Si algún atributo contiene un dato personal, la traza se aparta y se limpia: `REDACT_AND_QUARANTINE_TRACE`. Aquí buscamos una arroba, que delata un correo; un detector real busca también teléfonos y documentos. Si falta un span, un padre, la versión publicada o el documento de una cita, no puedes explicar la respuesta y hay que reponer el contexto: `RESTORE_TRACE_CONTEXT`. Si nada de eso ocurre, `PASS`.",
        "En el código llegan dos peticiones a la vez. En un registro de texto, dos búsquedas trajeron el documento `c1` y no hay forma de saber cuál alimentó la respuesta. Con spans, la misma pregunta tiene una sola contestación.",
      ],
      code: {
        language: 'python',
        title: "traces_prompts_retrieval_tools.py",
        code: `lineas = ["retrieval c1,c4", "retrieval c1,c9", "generacion cita c1", "tool get_case"]

# Error: líneas sueltas de dos peticiones que llegaron a la vez
print("error: búsquedas que trajeron c1", sum("retrieval c1" in linea for linea in lineas))

# Corrección: cada paso guarda su traza, su identificador y el de su padre
SPANS = [
    {"trace_id": "tr-moq-51", "span_id": "a", "parent_id": None, "name": "peticion", "release": "copilot-7"},
    {"trace_id": "tr-moq-51", "span_id": "b", "parent_id": "a", "name": "retrieval", "docs": ["c1", "c4"]},
    {"trace_id": "tr-moq-52", "span_id": "e", "parent_id": None, "name": "peticion", "release": "copilot-7"},
    {"trace_id": "tr-moq-52", "span_id": "f", "parent_id": "e", "name": "retrieval", "docs": ["c1", "c9"]},
    {"trace_id": "tr-moq-51", "span_id": "c", "parent_id": "a", "name": "generacion", "cites": ["c1"]},
    {"trace_id": "tr-moq-51", "span_id": "d", "parent_id": "c", "name": "tool", "call": "get_case"},
]
NECESARIOS = {"peticion", "retrieval", "generacion", "tool"}

def revisar_traza(spans: list) -> str:
    if any("@" in str(valor) for span in spans for valor in span.values()):
        return "REDACT_AND_QUARANTINE_TRACE"
    paso = {span["name"]: span for span in spans}
    if not NECESARIOS <= paso.keys():
        return "RESTORE_TRACE_CONTEXT"
    ids = {span["span_id"] for span in spans}
    arbol = all(s["parent_id"] in ids for s in spans if s["name"] != "peticion")
    citas = set(paso["generacion"]["cites"]) <= set(paso["retrieval"]["docs"])
    completa = arbol and citas and bool(paso["peticion"]["release"])
    return "PASS" if completa else "RESTORE_TRACE_CONTEXT"

una = [span for span in SPANS if span["trace_id"] == "tr-moq-51"]
otra = [span for span in SPANS if span["trace_id"] == "tr-moq-52"]
paso = {span["name"]: span for span in una}
print("correccion:", paso["peticion"]["release"], "citó", paso["generacion"]["cites"], "y llamó", paso["tool"]["call"])
print("tr-moq-51", revisar_traza(una))
print("tr-moq-52", revisar_traza(otra))
con_correo = una[:-1] + [{**una[-1], "error": "no se avisó a ana@example.pe"}]
print("con un correo", revisar_traza(con_correo))`,
        output: `error: búsquedas que trajeron c1 2
correccion: copilot-7 citó ['c1'] y llamó get_case
tr-moq-51 PASS
tr-moq-52 RESTORE_TRACE_CONTEXT
con un correo REDACT_AND_QUARANTINE_TRACE`,
      },
      callout: {
        type: "danger",
        title: "PII en el sink = incidente",
        content:
          "Evidencia mínima de S51-T1-A: una traza de la que sacas la versión, la cita y la tool. PII significa datos que identifican a una persona, y el *sink* es el sistema donde se guardan los registros. Un correo que llega ahí es un incidente, aunque la respuesta fuera correcta.",
      },
    },
    {
      heading: "Tokens, costo, latencia y redacción",
      figure: {
        id: "S51-redaction-classes",
        caption:
          "Solo sale lo que está en la lista de permitidos. Un dato personal y un secreto se tachan los dos, pero el secreto además se cambia.",
        alt:
          "Un atributo del registro pasa por cuatro guardas. Si está en la lista de permitidos, se exporta. Si es un correo o un teléfono, se quita y se avisa a privacidad. Si es una clave de acceso, se quita y se reemplaza por otra. Cualquier otro campo no sale.",
      },
      subtopicId: "S51-T1-B",
      paragraphs: [
        "El **costo** de una petición suma cosas que se cobran de forma distinta. El modelo cobra por token, y casi siempre a un precio los de entrada (el prompt completo) y a otro los de salida (la respuesta). La búsqueda de documentos se cobra aparte, por consulta o por almacenamiento, según el proveedor.",
        "Hay una trampa con los documentos recuperados. Viajan **dentro** del prompt, así que sus tokens ya están en el contador de entrada; sumarlos otra vez los cuenta dos veces. En el ejemplo, el prompt tiene 1200 tokens y 400 son de documentos. Con los 300 de la respuesta, el total que factura el modelo es 1500, y la búsqueda se agrega con su propio precio.",
        "La **latencia** es lo que espera la persona. El **p95** (percentil 95) es el tiempo que no superan 95 de cada 100 peticiones. Con 18 respuestas de 200 ms y 2 de 5000 ms, el promedio es 680 ms y parece aceptable; el p95 es 5000 ms y muestra la espera que el promedio diluye.",
        "**Redactar** es quitar o tachar un dato antes de exportar el registro. Tachar solo las claves conocidas, como `email`, deja pasar un correo escrito dentro de un mensaje de error. Es más seguro partir de una lista de atributos permitidos y dejar fuera todo lo demás. Si se escapó una clave de acceso, tacharla no alcanza: hay que **rotarla**, es decir, anularla y emitir otra.",
        "Las salidas de esta revisión son dos acciones y un `PASS`. Si el export contiene un dato sensible, o nadie lo revisó, se repara el exportador: `FIX_REDACTION_PIPELINE`. Si el export está limpio y los tokens no cuadran, el costo pasa el presupuesto o el p95 supera el objetivo, se avisa: `ALERT_COST_LATENCY`.",
      ],
      code: {
        language: 'python',
        title: "tokens_cost_latency_redaction.py",
        code: `import math

# El prompt ya lleva dentro los 400 tokens de los documentos recuperados
uso = {"prompt_tokens": 1200, "retrieved_tokens": 400, "answer_tokens": 300, "consultas": 2}
PRECIO = {"entrada_1k": 0.002, "salida_1k": 0.008, "consulta": 0.001}  # USD inventados

# Error: sumar los documentos aparte y cobrar todo a un solo precio
tokens = uso["prompt_tokens"] + uso["retrieved_tokens"] + uso["answer_tokens"]
print("error:", tokens, "tokens, USD", round(tokens / 1000 * PRECIO["entrada_1k"], 6))

# Corrección: entrada y salida con su precio, y la búsqueda por consulta
def costo_usd(uso: dict) -> float:
    modelo = (uso["prompt_tokens"] * PRECIO["entrada_1k"] + uso["answer_tokens"] * PRECIO["salida_1k"]) / 1000
    busqueda = uso["consultas"] * PRECIO["consulta"]
    return round(modelo + busqueda, 6)
print("correccion:", uso["prompt_tokens"] + uso["answer_tokens"], "tokens, USD", costo_usd(uso))

latencias = [200] * 18 + [5000] * 2
# Error: mirar el promedio
print("error: promedio", sum(latencias) / len(latencias), "ms")
# Corrección: ordenar y tomar el valor que cubre al 95 % de las peticiones
print("correccion: p95", sorted(latencias)[math.ceil(len(latencias) * 95 / 100) - 1], "ms")

atributos = {"model": "m2", "tokens": 1500, "email": "ana@example.pe", "error": "no se avisó a ana@example.pe"}
# Error: tachar solo la clave conocida
print("error:", {k: "[REDACTED]" if k == "email" else v for k, v in atributos.items() if k != "tokens"})
# Corrección: exportar solo lo que está en la lista de permitidos
PERMITIDOS = {"model", "tokens", "latencia_ms"}
print("correccion:", {k: v for k, v in atributos.items() if k in PERMITIDOS})`,
        output: `error: 1900 tokens, USD 0.0038
correccion: 1500 tokens, USD 0.0068
error: promedio 680.0 ms
correccion: p95 5000 ms
error: {'model': 'm2', 'email': '[REDACTED]', 'error': 'no se avisó a ana@example.pe'}
correccion: {'model': 'm2', 'tokens': 1500}`,
      },
      callout: {
        type: "warning",
        title: "Percentil, no solo media",
        content:
          "Antes de promover S51-T1-B, mira el p95 junto al promedio. Dos peticiones de 5 segundos entre veinte casi no se notan en el promedio, y son una de cada diez personas esperando.",
      },
    },
    {
      heading: "Registro de modelo, prompt y dataset",
      subtopicId: "S51-T2-A",
      paragraphs: [
        "La traza dice que respondió `copilot-7`. Para que ese nombre sirva, tiene que apuntar siempre a lo mismo. Un **registro de versiones** (*registry*) guarda, para cada publicación o *release*, qué modelo, prompt, conjunto de datos de evaluación, índice de documentos y evaluador la componen. Ese paquete de cinco piezas se llama **bundle**.",
        "El problema típico es `latest`, un alias que significa «la versión más nueva». Hoy apunta a `m2` y mañana a `m3`, sin que nadie cambie el bundle. Cuando una respuesta sale mal, ya no puedes volver a ejecutar lo que respondió aquel día. En producción cada pieza lleva una versión fija.",
        "Un nombre fijo tampoco alcanza si alguien edita el contenido de `p3` y le deja el mismo nombre. Para notarlo se guarda el **digest** de cada pieza, la huella de su contenido que usaste en S43 y S44. Si el digest de hoy difiere del registrado, el contenido cambió. Un bundle es **inmutable** cuando cualquier cambio obliga a crear una versión nueva.",
        "A cada release la acompaña una **system card**: una ficha pública que explica para qué sirve el sistema completo, qué límites tiene, con qué evaluación se aprobó y quién responde por él. La *model card* de S47 describe solo el modelo; esta describe el copiloto entero, con su búsqueda y sus tools.",
        "Las salidas son dos acciones y un `PASS`. Si aparece `latest`, o un digest no coincide, el release se congela, es decir, no se publica ni se modifica hasta aclararlo: `FREEZE_RELEASE_BUNDLE`. Si falta la versión de una pieza, se anota antes de seguir: `REGISTER_MISSING_VERSION`.",
      ],
      code: {
        language: 'python',
        title: "registry_model_prompt_dataset.py",
        code: `import hashlib

def digest(contenido: str) -> str:
    """Los primeros 8 caracteres de la huella sha256 del contenido."""
    return hashlib.sha256(contenido.encode()).hexdigest()[:8]

# Error: publicar con un alias que se mueve
alias = {"latest": "m2"}
lunes = alias["latest"]
alias["latest"] = "m3"  # el proveedor publica otra versión
print("error: el lunes respondió", lunes, "y hoy latest es", alias["latest"])

# Corrección: versiones fijas, cada una con el digest de su contenido
contenidos = {"m2": "pesos de marzo", "p3": "Cita la fuente.", "d5": "40 casos", "i4": "indice de abril", "e2": "rubrica 0-3"}
bundle = {"model": "m2", "prompt": "p3", "dataset": "d5", "index": "i4", "evaluator": "e2"}
registrados = {version: digest(texto) for version, texto in contenidos.items()}

def revisar_release(bundle: dict, contenidos: dict) -> str:
    versiones = [version for version in bundle.values() if version]
    movil = "latest" in versiones
    editada = any(digest(contenidos[v]) != registrados[v] for v in versiones if v in registrados)
    if movil or editada:
        return "FREEZE_RELEASE_BUNDLE"
    return "PASS" if len(versiones) == 5 else "REGISTER_MISSING_VERSION"

print("correccion: copilot-7", revisar_release(bundle, contenidos))
print("con latest", revisar_release({**bundle, "model": "latest"}, contenidos))
print("sin indice", revisar_release({**bundle, "index": ""}, contenidos))
editado = {**contenidos, "p3": "Responde aunque no haya fuente."}
print("p3 editado sin cambiar de nombre", revisar_release(bundle, editado))`,
        output: `error: el lunes respondió m2 y hoy latest es m3
correccion: copilot-7 PASS
con latest FREEZE_RELEASE_BUNDLE
sin indice REGISTER_MISSING_VERSION
p3 editado sin cambiar de nombre FREEZE_RELEASE_BUNDLE`,
      },
      callout: {
        type: "warning",
        title: "Prohibido latest en prod",
        content:
          "La revisión de S51-T2-A compara nombres y contenidos. Con `latest` no sabes qué respondió ayer; con un prompt editado bajo el mismo nombre, crees saberlo y te equivocas.",
      },
    },
    {
      heading: "Cambio, acceso, retención y auditoría",
      subtopicId: "S51-T2-B",
      paragraphs: [
        "Publicar `copilot-7` es un cambio, y alguien tiene que responder por él. La **segregación de funciones** pide dos personas: una propone y otra aprueba. Quien escribió el cambio tiende a no ver sus propios errores, y por eso su aprobación no cuenta. El ticket guarda además el riesgo estimado.",
        "El **mínimo privilegio** da a cada cuenta solo los permisos que necesita su tarea. Para revisar trazas basta `traces:read`. Mirar si el nombre del permiso termina en `-read` no sirve: `global-admin-read` también termina así y abre todo. Se compara con la lista exacta de lo que la tarea necesita.",
        "La **retención** es el plazo que guardas un registro. Con muy poco no puedes investigar una queja; con años, acumulas datos personales que ya nadie usa. El plazo lo fijan la ley y la política de cada organización. En este laboratorio son 30 días como máximo.",
        "El **registro de auditoría** anota quién hizo qué, y es *append-only*: solo se agregan líneas al final, nunca se editan las anteriores. Una lista común no impide editar. Un truco sencillo lo deja en evidencia: cada línea guarda el digest de la anterior, y al cambiar una, la siguiente ya no coincide. La última línea queda cubierta cuando se agrega otra o cuando guardas su digest aparte. Eso delata la edición; impedirla exige además que nadie pueda reescribir el archivo completo.",
        "Las salidas siguen la regla de orden. Una regla rota, y aprobarse a uno mismo es una de ellas, rechaza el cambio: `REJECT_UNGOVERNED_CHANGE`. Si todo está bien y todavía nadie aprobó, se pide la firma que falta: `REQUEST_INDEPENDENT_APPROVAL`.",
      ],
      code: {
        language: 'python',
        title: "change_access_retention_audit.py",
        code: `import hashlib

NECESARIOS = {"traces:read"}  # lo que esta tarea necesita
# Error: decidir por la terminación del nombre
print("error: global-admin-read pasa", "global-admin-read".endswith("-read"))
# Corrección: comparar con la lista exacta
print("correccion: permisos de sobra", sorted({"traces:read", "global-admin-read"} - NECESARIOS))

def encadenar(eventos: list) -> list:
    """Cada línea guarda el digest de la línea anterior."""
    filas, previo = [], "inicio"
    for evento in eventos:
        filas.append({"evento": evento, "previo": previo})
        previo = hashlib.sha256((previo + evento).encode()).hexdigest()[:8]
    return filas

def intacta(filas: list) -> bool:
    return filas == encadenar([fila["evento"] for fila in filas])

# Error: en una lista común nadie nota que se editó una línea
simple = ["dev-a propone copilot-7", "owner-b aprueba"]
simple[1] = "dev-a aprueba"
print("error: la lista editada no avisa", simple)
# Corrección: en una lista encadenada, la edición rompe la cadena
filas = encadenar(["dev-a propone copilot-7", "owner-b aprueba", "publicado"])
print("correccion: intacta", intacta(filas))
filas[1]["evento"] = "dev-a aprueba"
print("correccion: tras editar", intacta(filas))

def revisar_cambio(cambio: dict) -> str:
    solo = cambio["author"] == cambio["approver"]
    de_sobra = cambio["scopes"] - NECESARIOS
    if solo or de_sobra or not 1 <= cambio["retention_days"] <= 30:
        return "REJECT_UNGOVERNED_CHANGE"
    return "PASS" if cambio["approver"] else "REQUEST_INDEPENDENT_APPROVAL"

cambio = {"author": "dev-a", "approver": "owner-b", "scopes": {"traces:read"}, "retention_days": 30}
print(revisar_cambio(cambio), revisar_cambio({**cambio, "approver": "dev-a"}), revisar_cambio({**cambio, "approver": ""}))`,
        output: `error: global-admin-read pasa True
correccion: permisos de sobra ['global-admin-read']
error: la lista editada no avisa ['dev-a propone copilot-7', 'dev-a aprueba']
correccion: intacta True
correccion: tras editar False
PASS REJECT_UNGOVERNED_CHANGE REQUEST_INDEPENDENT_APPROVAL`,
      },
      callout: {
        type: "warning",
        title: "Self-approve = change no gobernado",
        content:
          "Contrato S51-T2-B: quien propone un cambio no lo aprueba (eso es el *self-approve* del título). Si la única persona disponible es la autora, el cambio espera, porque un aprobador ausente es una firma pendiente y no un permiso.",
      },
    },
    {
      heading: "SLO, feedback y drift",
      subtopicId: "S51-T3-A",
      paragraphs: [
        "En S38 separaste el **SLI**, que es lo que mides, del **SLO**, que es el objetivo prometido. Un copiloto necesita varios SLI. Puede contestar siempre, y contestar mal, así que además de la **disponibilidad** se mide la **faithfulness** (fidelidad): la proporción de respuestas cuyas afirmaciones están respaldadas por los documentos que citan.",
        "El **error budget** es el margen de fallos que deja el SLO. Con una disponibilidad prometida de 0.995 y 1000 peticiones, caben 5 fallos. Uno solo gasta la quinta parte del margen, y el servicio puede seguir publicando cambios. Al gastarlo todo, se detienen las publicaciones y se estabiliza.",
        "El **feedback**, por ejemplo los pulgares arriba o abajo, llega de quien quiso votar, y suele votar quien se molestó. Con 8 votos negativos de 10 parecería que el copiloto falla en el 80 % de los casos. Una muestra elegida al azar y revisada por personas da una medida que sí representa al conjunto; los votos sirven para encontrar casos que mirar.",
        "El **drift** (deriva) es un cambio respecto de una medida de partida, la línea base. Se mira por **slice**, un grupo de consultas del mismo tipo, como en S50. En el ejemplo, el total llega justo al objetivo de 90 % mientras las consultas de licencias bajan 22 puntos. En esta sección una caída de más de 8 puntos abre un incidente.",
        "Antes de volver a entrenar hacen falta tres cosas: saber qué slice cayó, tener muestra suficiente y contar con un responsable. Un SLI por debajo del objetivo, o una caída grande, abre `OPEN_COPILOT_INCIDENT`. Si las medidas están bien y falta el responsable o la muestra es muy chica, el resultado es `TRIAGE_DRIFT_SLICE`: se completa la información antes de actuar.",
      ],
      code: {
        language: 'python',
        title: "slo_feedback_drift.py",
        code: `# Error: juzgar el copiloto por los votos de quien quiso votar
votos = ["mal"] * 8 + ["bien"] * 2  # 10 votos en 1000 respuestas
print("error: votos negativos", votos.count("mal") / len(votos))

# Muestra al azar revisada por personas; base es el porcentaje de partida
muestra = {
    "tramites": {"bien": 190, "n": 200, "base": 93, "owner": "ai-oncall"},
    "licencias": {"bien": 35, "n": 50, "base": 92, "owner": "ai-oncall"},
}
# Error: mirar solo el total
bien, n = sum(s["bien"] for s in muestra.values()), sum(s["n"] for s in muestra.values())
print("error: el total llega a 90 %", 100 * bien / n >= 90)

# Corrección: comparar cada tipo de consulta con su propia línea base
MAX_CAIDA, MIN_MUESTRA = 8, 30
def revisar_slice(s: dict) -> str:
    if s["n"] >= MIN_MUESTRA and s["base"] - 100 * s["bien"] / s["n"] > MAX_CAIDA:
        return "OPEN_COPILOT_INCIDENT"
    return "PASS" if s["owner"] and s["n"] >= MIN_MUESTRA else "TRIAGE_DRIFT_SLICE"
for nombre, s in muestra.items():
    print("correccion:", nombre, "cambio", 100 * s["bien"] / s["n"] - s["base"], revisar_slice(s))
print("dos respuestas y una mala", revisar_slice({"bien": 1, "n": 2, "base": 92, "owner": "ai-oncall"}))

def fallos_permitidos(slo: float, peticiones: int) -> int:
    return round((1 - slo) * peticiones)
permitidos = fallos_permitidos(0.995, 1000)
print("error budget: 1 fallo de", permitidos, "gasta", 1 / permitidos)`,
        output: `error: votos negativos 0.8
error: el total llega a 90 % True
correccion: tramites cambio 2.0 PASS
correccion: licencias cambio -22.0 OPEN_COPILOT_INCIDENT
dos respuestas y una mala TRIAGE_DRIFT_SLICE
error budget: 1 fallo de 5 gasta 0.2`,
      },
      callout: {
        type: "warning",
        title: "Owner antes de reentrenar",
        content:
          "Para S51-T3-A: el *owner* es la persona que responde por ese slice. Si nadie tiene ese papel, se asigna primero; un modelo nuevo sin responsable repite el problema con otra versión.",
      },
    },
    {
      heading: "Incidentes, rollback y post mortem",
      subtopicId: "S51-T3-B",
      paragraphs: [
        "Un incidente del copiloto se atiende en este orden: **contener**, **volver atrás**, **comunicar** y **aprender**. Contener es frenar el daño, por ejemplo dejando de publicar respuestas de la versión defectuosa. La causa se investiga después, con los registros a salvo, porque cada minuto de búsqueda suma personas afectadas.",
        "Volver atrás, o **rollback**, es servir otra vez la **última versión buena**: la más reciente que el registro marca como aprobada. No basta con que el nombre se parezca. `copilot-7` también empieza por `copilot-`, y es justo la que falló.",
        "El **RTO** de S46 es el tiempo máximo acordado para recuperar el servicio, y se compara con lo que tardaste de verdad, desde la caída hasta el rollback. Un simulacro sin horas anotadas no demuestra que llegas a tiempo.",
        "Al final se escribe el **post mortem**, el informe de lo ocurrido: impacto, cronología, causas y acciones con responsable y fecha. Es *blameless*, sin culpables, porque la gente cuenta mejor lo que pasó cuando no teme un castigo. «Marta se equivocó» no se puede arreglar; «el control aceptaba `latest`» sí.",
        "Las salidas son dos acciones y un `PASS`. Si no se contuvo, el destino es incorrecto o se pasó el RTO, la respuesta no sirve y se rehace: `ROLLBACK_AND_CONTAIN`. Si el servicio ya está bien y falta el post mortem, o alguna acción no tiene responsable, se convoca la revisión: `CONVENE_INCIDENT_REVIEW`.",
      ],
      code: {
        language: 'python',
        title: "incidents_rollback_postmortem.py",
        code: `RELEASES = [("copilot-5", "aprobado"), ("copilot-6", "aprobado"), ("copilot-7", "defectuoso")]

# Error: aceptar cualquier destino que se llame copilot-
print("error: volver a copilot-7 pasa", "copilot-7".startswith("copilot-"))
# Corrección: la más reciente que el registro marca como aprobada
def ultima_buena(releases: list) -> str:
    return [nombre for nombre, estado in releases if estado == "aprobado"][-1]
print("correccion: volver a", ultima_buena(RELEASES))

POR_MINUTO = 12  # respuestas que da el copiloto en un minuto
# Error: investigar la causa y contener al minuto 40
print("error: respuestas afectadas", 40 * POR_MINUTO)
# Corrección: contener al minuto 3 e investigar después
print("correccion: respuestas afectadas", 3 * POR_MINUTO)

def revisar_incidente(r: dict) -> str:
    contenido = r["contenido_min"] is not None
    if not contenido or r["destino"] != ultima_buena(RELEASES) or r["rollback_min"] > r["rto_min"]:
        return "ROLLBACK_AND_CONTAIN"
    acciones = r["acciones"]
    return "PASS" if acciones and all(acciones.values()) else "CONVENE_INCIDENT_REVIEW"

simulacro = {"contenido_min": 3, "destino": "copilot-6", "rollback_min": 7, "rto_min": 10,
             "acciones": {"rechazar latest en el control": "dev-a"}}
print("simulacro", revisar_incidente(simulacro))
print("destino equivocado", revisar_incidente({**simulacro, "destino": "copilot-7"}))
print("accion sin responsable", revisar_incidente({**simulacro, "acciones": {"avisar antes": ""}}))`,
        output: `error: volver a copilot-7 pasa True
correccion: volver a copilot-6
error: respuestas afectadas 480
correccion: respuestas afectadas 36
simulacro PASS
destino equivocado ROLLBACK_AND_CONTAIN
accion sin responsable CONVENE_INCIDENT_REVIEW`,
      },
      callout: {
        type: "danger",
        title: "Contener antes de debatir",
        content:
          "Promoción de S51-T3-B: guarda las trazas y contén; el debate sobre la causa viene después. Una discusión de media hora con el copiloto respondiendo mal son 360 respuestas más que corregir.",
      },
    },
    {
      heading: "Incertidumbre, citas y confirmaciones",
      subtopicId: "S51-T4-A",
      paragraphs: [
        "La persona que usa el copiloto no ve la traza. Ve una pantalla, y ahí debe quedar claro cuánta confianza merece la respuesta. Mostrar la **incertidumbre** es decir, con palabras sencillas, qué tan respaldada está. En S50 el copiloto se abstenía si el apoyo de sus fuentes no llegaba a 0.5; por encima, aquí etiquetamos la duda como media hasta 0.8 y como baja desde ahí.",
        "Una **cita resoluble** es la que abre el documento de donde salió la afirmación, uno de los que trajo la búsqueda. Si `c9` no estaba entre ellos, el enlace no respalda nada, aunque se vea igual que los demás.",
        "Algunas tools solo preparan algo, como un borrador. Otras tienen un **efecto** que no se deshace, como enviar un mensaje. Para esas se pide confirmación. Quién la necesita lo decide una tabla del sistema; si lo decidiera la propia petición, bastaría con mandar `confirmar=False` para saltársela. Una tool que no está en la tabla se trata como irreversible.",
        "La confirmación vale para **un efecto concreto**. Si la persona aceptó «enviar a mesa-1» y lo que se va a ejecutar es «enviar a todos», ese «sí» no sirve. Por eso se guarda el texto que vio junto con su respuesta, y se compara antes de ejecutar.",
        "Hay dos formas de no avanzar. Si la duda está oculta, el copiloto se abstuvo, una cita no abre, la persona dijo que no o el efecto cambió, se bloquea: `BLOCK_UNCONFIRMED_ACTION`. Si todo está a la vista y solo falta la respuesta, se pregunta: `ASK_USER_TO_CONFIRM`. Un «no» y un silencio son casos distintos.",
      ],
      code: {
        language: 'python',
        title: "uncertainty_cites_confirm.py",
        code: `REVERSIBLE = {"preparar_borrador"}  # las demás tools exigen confirmación

# Error: la propia petición dice si hace falta confirmar
peticion = {"tool": "enviar_respuesta", "confirmar": False}
print("error: envía sin preguntar", not peticion["confirmar"])
# Corrección: lo decide la tabla del sistema, y lo desconocido se confirma
def pide_confirmacion(tool: str) -> bool:
    return tool not in REVERSIBLE
print("correccion:", {t: pide_confirmacion(t) for t in ("preparar_borrador", "enviar_respuesta", "borrar_caso")})

vio, ejecuta = "enviar a mesa-1", "enviar a todos"
# Error: guardar solo que la persona dijo que sí
guardado = {"respuesta": "si"}
print("error: se ejecuta", ejecuta if guardado["respuesta"] == "si" else "nada")
# Corrección: guardar también el efecto que vio y compararlo
guardado = {"respuesta": "si", "efecto": vio}
print("correccion: se ejecuta", ejecuta if guardado["efecto"] == ejecuta else "nada")

def nivel_de_duda(apoyo: float) -> str:
    if apoyo < 0.5:
        return "se abstiene"
    return "media" if apoyo < 0.8 else "baja"

def revisar_accion(r: dict) -> str:
    a_la_vista = r["duda"] in {"media", "baja"} and set(r["cites"]) <= set(r["docs"])
    if not a_la_vista or r["respuesta"] == "no":
        return "BLOCK_UNCONFIRMED_ACTION"
    if pide_confirmacion(r["tool"]) and r["respuesta"] is None:
        return "ASK_USER_TO_CONFIRM"
    return "PASS"

base = {"duda": nivel_de_duda(0.7), "cites": ["c1"], "docs": ["c1", "c4"], "tool": "enviar_respuesta", "respuesta": "si"}
print("duda", [nivel_de_duda(apoyo) for apoyo in (0.1, 0.7, 0.9)])
print("confirmada", revisar_accion(base))
print("sin responder", revisar_accion({**base, "respuesta": None}))
print("cita que no abre", revisar_accion({**base, "cites": ["c9"]}))`,
        output: `error: envía sin preguntar True
correccion: {'preparar_borrador': False, 'enviar_respuesta': True, 'borrar_caso': True}
error: se ejecuta enviar a todos
correccion: se ejecuta nada
duda ['se abstiene', 'media', 'baja']
confirmada PASS
sin responder ASK_USER_TO_CONFIRM
cita que no abre BLOCK_UNCONFIRMED_ACTION`,
      },
      callout: {
        type: "warning",
        title: "Side-effect sin confirmación = bloqueo",
        content:
          "El dueño de S51-T4-A es quien mantiene la tabla de tools reversibles. Cada tool nueva entra como irreversible (con *side-effect*, un efecto fuera del copiloto) hasta que esa persona la revise.",
      },
    },
    {
      heading: "Accesibilidad, corrección y contestabilidad",
      subtopicId: "S51-T4-B",
      paragraphs: [
        "Un panel que solo funciona con ratón deja fuera a quien usa el teclado o un **lector de pantalla**, el programa que lee la interfaz en voz alta. Las **WCAG** son las pautas de accesibilidad web del W3C, y el nivel que suele pedirse es el **AA**. Aquí compruebas cuatro cosas: contraste, teclado, etiquetas y un camino para reclamar.",
        "El **contraste** compara la luminosidad de dos colores y va de 1:1 a 21:1. El mínimo depende del elemento. El texto normal pide 4.5:1. El texto grande, desde 24 px o 18.66 px en negrita, pide 3:1, igual que los bordes de los botones y los iconos que transmiten información.",
        "El resultado se compara sin redondear, como indican las propias pautas. Un gris `#777777` sobre blanco da 4.478. Redondeado a un decimal parece 4.5 y pasa; en realidad no llega. El gris siguiente, `#767676`, da 4.54 y cumple.",
        "Pasar estas comprobaciones no convierte el panel en «conforme con AA», porque las pautas tienen muchos más criterios. Varios piden que una persona recorra la pantalla: usar todos los pasos con el teclado, ver siempre dónde está el foco y oír un nombre claro en cada control.",
        "**Contestabilidad** es poder discutir la respuesta. Hace falta un modo de **corregir** el dato equivocado y otro de **apelar** ante una persona, con un plazo de respuesta. La apelación guarda el `trace_id`, para que quien la atienda vea qué versión respondió y qué citó. Si falla la accesibilidad, el resultado es `FAIL_ACCESSIBILITY_GATE`; si falta el camino hacia una persona, `ROUTE_CONTESTATION`.",
      ],
      code: {
        language: 'python',
        title: "a11y_correction_contestability.py",
        code: `def luminancia(color: str) -> float:
    canales = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in canales]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def contraste(uno: str, otro: str) -> float:
    claro, oscuro = sorted((luminancia(uno), luminancia(otro)), reverse=True)
    return (claro + 0.05) / (oscuro + 0.05)

gris = contraste("#777777", "#ffffff")
# Error: redondear antes de comparar
print("error:", round(gris, 1), "cumple", round(gris, 1) >= 4.5)
# Corrección: comparar el valor completo
print("correccion:", round(gris, 3), "cumple", gris >= 4.5)

borde = contraste("#8a8a8a", "#ffffff")
# Error: pedir 4.5 a todo
print("error: el borde del botón se rechaza", round(borde, 2), borde < 4.5)
# Corrección: cada elemento tiene su mínimo
MINIMO = {"texto": 4.5, "texto_grande": 3.0, "componente": 3.0}
print("correccion: borde cumple", borde >= MINIMO["componente"])

def revisar_panel(panel: dict) -> str:
    legible = all(ratio >= MINIMO[tipo] for tipo, ratio in panel["contrastes"])
    if not legible or panel["pasos_sin_teclado"] or panel["controles_sin_etiqueta"]:
        return "FAIL_ACCESSIBILITY_GATE"
    return "PASS" if panel["puede_corregir"] and panel["atiende_apelacion"] else "ROUTE_CONTESTATION"

panel = {"contrastes": [("texto", 5.1), ("componente", borde)], "pasos_sin_teclado": [],
         "controles_sin_etiqueta": [], "puede_corregir": True, "atiende_apelacion": "mesa-ayuda"}
print("panel", revisar_panel(panel))
print("apelar pide ratón", revisar_panel({**panel, "pasos_sin_teclado": ["apelar"]}))
print("sin persona", revisar_panel({**panel, "atiende_apelacion": ""}))`,
        output: `error: 4.5 cumple True
correccion: 4.478 cumple False
error: el borde del botón se rechaza 3.45 True
correccion: borde cumple True
panel PASS
apelar pide ratón FAIL_ACCESSIBILITY_GATE
sin persona ROUTE_CONTESTATION`,
      },
      callout: {
        type: "warning",
        title: "a11y incompleta bloquea CF-5",
        content:
          "Cierre de S51-T4-B: *a11y* abrevia «accesibilidad» en inglés (*accessibility*, con 11 letras entre la a y la y). Un botón de apelar que solo responde al ratón falla dos veces: excluye a quien usa teclado y le quita la forma de reclamar.",
      },
    },
  ],
  iDo: {
    intro: "Ocho demostraciones, una por tema. Cada una toma los datos inventados de `CASO-MOQ-051`, calcula una decisión y muestra al menos un caso que falla. Lee la introducción, predice la salida y recién entonces mira el resultado.",
    steps: [
      {
        demoId: "S51-T1-A-DEMO",
        subtopicId: "S51-T1-A",
        environment: "local-python",
        description: "Dibuja el árbol de una traza y encuentra el paso que quedó suelto",
        preamble:
          "Los spans llegan en cualquier orden, y el árbol se arma con `parent_id`. La función `pintar` escribe un paso y después se llama a sí misma con cada hijo, con más sangría. En la segunda parte falta el span de la generación. Predice qué paso desaparece del dibujo aunque sí esté en el registro.",
        code: {
          language: 'python',
          title: "demo_traces_prompts_retrieval_tools.py",
          code: `SPANS = [
    {"span_id": "d", "parent_id": "c", "name": "tool", "ms": 120},
    {"span_id": "a", "parent_id": None, "name": "peticion", "ms": 900},
    {"span_id": "c", "parent_id": "a", "name": "generacion", "ms": 610},
    {"span_id": "b", "parent_id": "a", "name": "retrieval", "ms": 180},
]

def pintar(spans: list, padre=None, nivel: int = 0) -> int:
    """Escribe el árbol y devuelve cuántos pasos pudo colocar."""
    pintados = 0
    for span in spans:
        if span["parent_id"] == padre:
            print("  " * nivel + span["name"], span["ms"], "ms")
            pintados += 1 + pintar(spans, span["span_id"], nivel + 1)
    return pintados

print("en el árbol", pintar(SPANS), "de", len(SPANS))
sin_generacion = [span for span in SPANS if span["name"] != "generacion"]
print("en el árbol", pintar(sin_generacion), "de", len(sin_generacion))`,
          output: `peticion 900 ms
  generacion 610 ms
    tool 120 ms
  retrieval 180 ms
en el árbol 4 de 4
peticion 900 ms
  retrieval 180 ms
en el árbol 2 de 3`,
        },
        why: "La generación aparece antes que la búsqueda porque el dibujo sigue el orden de llegada; para la cronología hacen falta las horas de inicio. Al faltar la generación, la tool apunta a un padre que no existe y queda fuera. Los dos números, 2 de 3, delatan el hueco sin leer el dibujo.",
        retrospective:
          "Una lista completa de nombres puede esconder un árbol roto: comprueba también que cada `parent_id` exista. En la práctica revisarás los cuatro spans, las citas y los datos personales. Pregunta: ¿qué dirías de una traza con dos raíces? Que mezcla dos peticiones o que perdió un padre.",
      },
      {
        demoId: "S51-T1-B-DEMO",
        subtopicId: "S51-T1-B",
        environment: "local-python",
        description: "Compara el costo de tres peticiones y decide si el tablero está sano",
        preamble:
          "Tres peticiones usan los mismos 1500 tokens. La segunda hace cinco búsquedas y la tercera escribe una respuesta más larga con un prompt más corto. Si el costo dependiera solo del total de tokens, las tres costarían igual. Predice cuál es la más cara y qué pasa con un export que contiene un correo.",
        code: {
          language: 'python',
          title: "demo_tokens_cost_latency_redaction.py",
          code: `PRECIO = {"entrada_1k": 0.002, "salida_1k": 0.008, "consulta": 0.001}  # USD inventados
PRESUPUESTO, SLO_MS = 0.009, 1200

def costo_usd(entrada: int, salida: int, consultas: int) -> float:
    modelo = (entrada * PRECIO["entrada_1k"] + salida * PRECIO["salida_1k"]) / 1000
    return round(modelo + consultas * PRECIO["consulta"], 6)

def revisar(costo: float, p95_ms: int, exportado: str) -> str:
    if "@" in exportado:
        return "FIX_REDACTION_PIPELINE"
    return "PASS" if costo <= PRESUPUESTO and p95_ms <= SLO_MS else "ALERT_COST_LATENCY"

for nombre, entrada, salida, consultas in (
    ("normal", 1200, 300, 2),
    ("cinco_busquedas", 1200, 300, 5),
    ("respuesta_larga", 600, 900, 2),
):
    costo = costo_usd(entrada, salida, consultas)
    print(nombre, entrada + salida, "tokens, USD", costo, revisar(costo, 900, "model=m2"))
print("correo en el export", revisar(0.0068, 5000, "error=no se avisó a ana@example.pe"))`,
          output: `normal 1500 tokens, USD 0.0068 PASS
cinco_busquedas 1500 tokens, USD 0.0098 ALERT_COST_LATENCY
respuesta_larga 1500 tokens, USD 0.0104 ALERT_COST_LATENCY
correo en el export FIX_REDACTION_PIPELINE`,
        },
        why: "Los tokens de salida cuestan aquí cuatro veces más que los de entrada, así que mover 600 tokens a la respuesta encarece la petición. Cada búsqueda suma su propio precio. La última línea tiene también un p95 de 5000 ms, y aun así la primera acción es reparar el exportador: el correo se sigue copiando mientras tanto.",
        retrospective:
          "El total de tokens sirve para comprobar que el contador cuadra; el costo necesita los precios por separado. En la práctica reconciliarás los tokens, calcularás el p95 y buscarás datos sensibles en el export. Pregunta: ¿qué precio cambiarías si tu proveedor cobra la búsqueda por gigabyte guardado?",
      },
      {
        demoId: "S51-T2-A-DEMO",
        subtopicId: "S51-T2-A",
        environment: "local-python",
        description: "Encuentra qué pieza cambió entre lo aprobado y lo que respondió",
        preamble:
          "El registro guarda el digest de cada pieza de `copilot-7`, y la traza trae el digest de lo que se usó al responder. Alguien corrigió una coma del prompt en producción sin crear `p4`. Los nombres siguen iguales en los dos lados. Predice qué línea dice que todo coincide y cuál encuentra el cambio.",
        code: {
          language: 'python',
          title: "demo_registry_model_prompt_dataset.py",
          code: `import hashlib

def digest(contenido: str) -> str:
    return hashlib.sha256(contenido.encode()).hexdigest()[:8]

aprobado = {"model": ("m2", digest("pesos")), "prompt": ("p3", digest("Cita la fuente.")), "index": ("i4", digest("abril"))}
usado = {**aprobado, "prompt": ("p3", digest("Cita, la fuente."))}

nombres_iguales = all(aprobado[pieza][0] == usado[pieza][0] for pieza in aprobado)
print("nombres iguales", nombres_iguales)
cambiadas = [pieza for pieza in aprobado if aprobado[pieza] != usado[pieza]]
print("piezas cambiadas", cambiadas)
print("decision", "FREEZE_RELEASE_BUNDLE" if cambiadas else "PASS")

con_p4 = {**usado, "prompt": ("p4", usado["prompt"][1])}
print("con nombre nuevo", [pieza for pieza in aprobado if aprobado[pieza][0] != con_p4[pieza][0]])`,
          output: `nombres iguales True
piezas cambiadas ['prompt']
decision FREEZE_RELEASE_BUNDLE
con nombre nuevo ['prompt']`,
        },
        why: "Una coma basta para otro digest, y esa coma puede cambiar la respuesta del modelo. Al llamar `p4` al texto nuevo, el cambio se ve en el nombre y puede pasar por la aprobación de T2-B. El digest de la traza y el del registro se comparan sin leer el prompt, que podría contener datos que no deben salir.",
        retrospective:
          "Fijar una versión es prometer que ese nombre no cambiará de contenido, y el digest comprueba la promesa. En la práctica buscarás `latest`, piezas sin versión y contenidos editados. Pregunta: ¿qué anotarías en la system card al publicar `p4`? La evaluación nueva, porque la anterior midió otro prompt.",
      },
      {
        demoId: "S51-T2-B-DEMO",
        subtopicId: "S51-T2-B",
        environment: "local-python",
        description: "Busca una aprobación que siga siendo válida después de la última edición",
        preamble:
          "El registro de auditoría de un cambio tiene cuatro líneas. `owner-b` aprobó, pero después `dev-a` volvió a editar el prompt. La función recorre los eventos en orden y guarda quién aprobó lo último. Predice la decisión de cada historia antes de mirar la salida.",
        code: {
          language: 'python',
          title: "demo_change_access_retention_audit.py",
          code: `def aprobador_vigente(eventos: list) -> str:
    """Una edición anula la aprobación anterior."""
    vigente = ""
    for persona, accion in eventos:
        if accion in {"propone", "edita"}:
            vigente = ""
        elif accion == "aprueba":
            vigente = persona
    return vigente

def decidir(eventos: list) -> str:
    autores = {persona for persona, accion in eventos if accion in {"propone", "edita"}}
    vigente = aprobador_vigente(eventos)
    if vigente in autores:
        return "REJECT_UNGOVERNED_CHANGE"
    return "PASS" if vigente else "REQUEST_INDEPENDENT_APPROVAL"

historia = [("dev-a", "propone"), ("owner-b", "aprueba")]
print("aprobado", decidir(historia))
print("editado despues", decidir(historia + [("dev-a", "edita")]))
print("aprobado otra vez", decidir(historia + [("dev-a", "edita"), ("owner-b", "aprueba")]))
print("se aprueba solo", decidir([("dev-a", "propone"), ("dev-a", "aprueba")]))`,
          output: `aprobado PASS
editado despues REQUEST_INDEPENDENT_APPROVAL
aprobado otra vez PASS
se aprueba solo REJECT_UNGOVERNED_CHANGE`,
        },
        why: "`owner-b` aprobó un texto que ya no es el que se publicaría, así que hay que pedir otra firma. En la última historia sí hay una firma, y es de quien escribió el cambio. Son dos respuestas distintas: una firma que falta se pide; una que rompe la regla se rechaza.",
        retrospective:
          "Una casilla de «aprobado» sin saber quién, cuándo y sobre qué contenido no permite responder por el cambio. En la práctica revisarás personas, permisos, retención y ediciones del registro. Pregunta: ¿qué pasa si `owner-b` edita una línea y después aprueba? Se volvió autor, y tiene que firmar otra persona.",
      },
      {
        demoId: "S51-T3-A-DEMO",
        subtopicId: "S51-T3-A",
        environment: "local-python",
        description: "Sigue el error budget de tres semanas y decide si se publica",
        preamble:
          "El servicio promete una disponibilidad de 0.995 y recibe 2000 peticiones por semana. En la segunda semana gasta casi todo su margen y en la tercera se pasa. Calcula a mano cuántos fallos caben en 2000 peticiones, y predice en qué semana conviene dejar de publicar cambios.",
        code: {
          language: 'python',
          title: "demo_slo_feedback_drift.py",
          code: `SLO = 0.995

def fallos_permitidos(slo: float, peticiones: int) -> int:
    return round((1 - slo) * peticiones)

def decidir(peticiones: int, fallos: int, faithfulness: float, owner: str) -> str:
    if fallos > fallos_permitidos(SLO, peticiones) or faithfulness < 0.9:
        return "OPEN_COPILOT_INCIDENT"
    return "PASS" if owner else "TRIAGE_DRIFT_SLICE"

print("caben", fallos_permitidos(SLO, 2000), "fallos por semana")
for semana, fallos, faithfulness in ((1, 2, 0.93), (2, 9, 0.93), (3, 13, 0.93)):
    quedan = fallos_permitidos(SLO, 2000) - fallos
    print("semana", semana, "quedan", quedan, decidir(2000, fallos, faithfulness, "ai-oncall"))
print("disponible y equivocado", decidir(2000, 0, 0.4, "ai-oncall"))
print("sano y sin responsable", decidir(2000, 2, 0.93, ""))`,
          output: `caben 10 fallos por semana
semana 1 quedan 8 PASS
semana 2 quedan 1 PASS
semana 3 quedan -3 OPEN_COPILOT_INCIDENT
disponible y equivocado OPEN_COPILOT_INCIDENT
sano y sin responsable TRIAGE_DRIFT_SLICE`,
        },
        why: "El margen de 10 fallos convierte la conversación en una resta. En la semana 2 queda uno: el objetivo se cumple y conviene frenar los cambios arriesgados. La penúltima línea tiene cero caídas y un incidente, porque seis de cada diez respuestas no están respaldadas por sus fuentes.",
        retrospective:
          "Un copiloto que contesta siempre puede contestar mal siempre; por eso cada medida lleva su objetivo. En la práctica sumarás el drift por slice y el tamaño de la muestra. Pregunta: ¿qué harías en la semana 2 con un cambio urgente? Publicarlo con más cuidado, sabiendo que un fallo más agota el margen.",
      },
      {
        demoId: "S51-T3-B-DEMO",
        subtopicId: "S51-T3-B",
        environment: "local-python",
        description: "Reconstruye la cronología de un incidente a partir de sus anotaciones",
        preamble:
          "Durante un incidente la gente anota cuando puede, así que las líneas quedan desordenadas. Las horas están en minutos desde medianoche. La función ordena, calcula cuánto duró cada etapa y revisa que contener haya ido antes que volver atrás. Predice los minutos hasta el rollback, con un RTO de 10.",
        code: {
          language: 'python',
          title: "demo_incidents_rollback_postmortem.py",
          code: `RTO_MIN = 10
notas = [(607, "rollback", "copilot-6"), (600, "caida", "copilot-7 cita un índice latest"),
         (612, "comunicar", "36 personas"), (603, "contener", "sin respuestas nuevas")]

def cronologia(notas: list) -> dict:
    return {accion: minuto for minuto, accion, _ in sorted(notas)}

def decidir(notas: list, acciones: dict) -> str:
    hora = cronologia(notas)
    if "contener" not in hora or "rollback" not in hora or hora["contener"] > hora["rollback"]:
        return "ROLLBACK_AND_CONTAIN"
    if hora["rollback"] - hora["caida"] > RTO_MIN:
        return "ROLLBACK_AND_CONTAIN"
    return "PASS" if acciones and all(acciones.values()) else "CONVENE_INCIDENT_REVIEW"

hora = cronologia(notas)
print("orden", list(hora))
print("contenido en", hora["contener"] - hora["caida"], "min, recuperado en", hora["rollback"] - hora["caida"], "min")
print("con post mortem", decidir(notas, {"rechazar latest": "dev-a"}))
print("sin post mortem", decidir(notas, {}))
print("sin contener", decidir([nota for nota in notas if nota[1] != "contener"], {"rechazar latest": "dev-a"}))`,
          output: `orden ['caida', 'contener', 'rollback', 'comunicar']
contenido en 3 min, recuperado en 7 min
con post mortem PASS
sin post mortem CONVENE_INCIDENT_REVIEW
sin contener ROLLBACK_AND_CONTAIN`,
        },
        why: "La duración sale de restar la caída, y por eso 607 significa 7 minutos. Sin la nota de contención no puedes afirmar que el daño se frenó, así que la respuesta se da por incompleta. Con el servicio recuperado y sin post mortem, el siguiente paso es reunir a la gente y asignar acciones.",
        retrospective:
          "Anotar las horas durante el incidente cuesta poco y es lo único que permite comparar con el RTO. En la práctica comprobarás el destino del rollback, el orden y los responsables. Pregunta: ¿qué anotarías además del minuto 612? A cuántas personas se avisó y con qué texto.",
      },
      {
        demoId: "S51-T4-A-DEMO",
        subtopicId: "S51-T4-A",
        environment: "local-python",
        description: "Una confirmación que caduca cuando el efecto cambia",
        preamble:
          "La persona ve «enviar a mesa-1», responde que sí, y después el copiloto cambia el destinatario. La función recorre la conversación y recuerda qué efecto se aceptó. Cada vez que se muestra un efecto nuevo, el «sí» anterior deja de valer. Predice en qué historia se vuelve a preguntar.",
        code: {
          language: 'python',
          title: "demo_uncertainty_cites_confirm.py",
          code: `def efecto_aceptado(historia: list) -> str:
    """El efecto que la persona aceptó, o vacío si no hay un sí vigente."""
    a_la_vista, aceptado = "", ""
    for quien, texto in historia:
        if quien == "copiloto":
            a_la_vista, aceptado = texto, ""
        elif texto == "si":
            aceptado = a_la_vista
    return aceptado

def decidir(historia: list, efecto: str) -> str:
    if historia[-1] == ("persona", "no"):
        return "BLOCK_UNCONFIRMED_ACTION"
    return "PASS" if efecto_aceptado(historia) == efecto else "ASK_USER_TO_CONFIRM"

historia = [("copiloto", "enviar a mesa-1"), ("persona", "si")]
print("acepta y se ejecuta", decidir(historia, "enviar a mesa-1"))
cambio = historia + [("copiloto", "enviar a todos")]
print("el efecto cambia", decidir(cambio, "enviar a todos"))
print("dice que no", decidir(cambio + [("persona", "no")], "enviar a todos"))
print("sí al nuevo", decidir(cambio + [("persona", "si")], "enviar a todos"))`,
          output: `acepta y se ejecuta PASS
el efecto cambia ASK_USER_TO_CONFIRM
dice que no BLOCK_UNCONFIRMED_ACTION
sí al nuevo PASS`,
        },
        why: "El «sí» queda unido al último efecto que la persona vio. Al aparecer «enviar a todos», la aceptación se borra y toca preguntar. Con un «no» se bloquea sin insistir, porque volver a preguntar hasta que alguien acepte por cansancio anula la confirmación.",
        retrospective:
          "Guarda el efecto junto a la respuesta: así el registro de auditoría de T2-B puede mostrar qué autorizó cada persona. En la práctica revisarás además la duda y las citas. Pregunta: ¿«preparar borrador» y «enviar» deben compartir confirmación? No, porque el segundo no se deshace.",
      },
      {
        demoId: "S51-T4-B-DEMO",
        subtopicId: "S51-T4-B",
        environment: "local-python",
        description: "Mide los colores de un panel y sigue una apelación hasta una persona",
        preamble:
          "El panel tiene tres elementos sobre fondo blanco: un texto normal, un título de 28 px y el borde de un botón. La función del contraste es la de la teoría. Después llega una apelación con un plazo de 48 horas. Predice qué color falla y qué ocurre cuando responde el propio copiloto.",
        code: {
          language: 'python',
          title: "demo_a11y_correction_contestability.py",
          code: `def luminancia(color: str) -> float:
    canales = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in canales]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def contraste_con_blanco(color: str) -> float:
    return 1.05 / (luminancia(color) + 0.05)

MINIMO = {"texto": 4.5, "texto_grande": 3.0, "componente": 3.0}
for elemento, color in (("texto", "#8a8a8a"), ("texto_grande", "#8a8a8a"), ("componente", "#c0c0c0")):
    ratio = contraste_con_blanco(color)
    print(elemento, color, round(ratio, 2), "cumple" if ratio >= MINIMO[elemento] else "no cumple")

PLAZO_H = 48
def revisar_apelacion(atiende: str, horas: int) -> str:
    return "PASS" if atiende == "persona" and horas <= PLAZO_H else "ROUTE_CONTESTATION"

print("responde una persona en 20 h", revisar_apelacion("persona", 20))
print("responde el copiloto en 1 h", revisar_apelacion("copiloto", 1))
print("responde una persona en 72 h", revisar_apelacion("persona", 72))`,
          output: `texto #8a8a8a 3.45 no cumple
texto_grande #8a8a8a 3.45 cumple
componente #c0c0c0 1.82 no cumple
responde una persona en 20 h PASS
responde el copiloto en 1 h ROUTE_CONTESTATION
responde una persona en 72 h ROUTE_CONTESTATION`,
        },
        why: "El mismo gris falla en el texto normal y cumple en el título, porque el mínimo depende del tamaño. Una respuesta automática en una hora no es una apelación atendida: la dio el mismo sistema que se está discutiendo. Setenta y dos horas pasan el plazo, y la persona se quedó esperando.",
        retrospective:
          "Mide los colores con código y recorre la pantalla con el teclado; una prueba no reemplaza a la otra. En la práctica combinarás contraste, teclado, etiquetas y apelación. Pregunta: ¿qué guardarías con cada apelación? El `trace_id`, el release y la hora, para poder responder con la evidencia delante.",
      },
    ],
  },
  weDo: {
    intro: "S51 · 24 ejercicios sobre los datos inventados de `CASO-MOQ-051`, tres por tema. En E1 reparas una revisión. En E2 separas lo correcto, lo que incumple y lo que falta. En E3 calculas la evidencia a partir de registros sin resumir. Cada caso rompe una sola regla, y algunos juntan un daño con un dato ausente para comprobar el orden.",
    steps: [
      {
        id: "S51-T1-A-E1",
        subtopicId: "S51-T1-A",
        kind: "guided",
        title: "Traza limpia con cuatro spans y sin PII",
        preamble:
          "- **Contexto:** en `CASO-MOQ-051-1A`, cada traza llega resumida: el padre de cada span, el release y el texto que se exportó.\n- **Meta:** reparar `estado` para que distinga una traza limpia, una con datos personales y una que no permite reconstruir la respuesta.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** un quinto span no estorba; no cambies los casos.",
        instruction:
          "S51-T1-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si `texto_exportado` contiene una arroba, devuelve `REDACT_AND_QUARANTINE_TRACE`.\n2. Comprueba que los cuatro nombres de `SPANS` estén en `padres`.\n3. Comprueba que cada padre exista, salvo el de la petición, que es `None`.\n4. Exige un `release` con valor. Si falla algo de los puntos 2 a 4, devuelve `RESTORE_TRACE_CONTEXT`.",
        hint: "Compara conjuntos: `SPANS <= padres.keys()` es verdadero si están los cuatro, aunque haya más.",
        hints: [
          "Contar cuatro spans no dice cuáles son.",
          "En `padre_perdido`, la generación apunta a `borrado`, que no es ninguno de los spans del registro.",
        ],
        edgeCases: [
          "Un span extra de caché.",
          "Cuatro spans con un nombre equivocado.",
          "Un padre que no está en el registro.",
          "Un correo en una traza que además está incompleta.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `RESTORE_TRACE_CONTEXT`, `REDACT_AND_QUARANTINE_TRACE`.",
        feedback:
          "El starter contaba spans. Así aceptaba una traza sin tool y con otro paso en su lugar, y rechazaba una sana que tenía un paso de más.",
        retrospective:
          "El orden importa: el correo se atiende aunque falten spans. Pregunta: si solo quedara el span de la petición, ¿qué sabrías? Que alguien preguntó y con qué release, pero no qué se citó ni qué se llamó. En E2 faltarán medidas.",
        starterCode: {
          language: 'python',
          title: "s51-t1-a-e1.py",
          code: `# CASO-MOQ-051 · ¿la traza permite reconstruir la respuesta?
# DEFECT: cuenta los spans en vez de mirar cuáles son, y no revisa el texto exportado
def estado(record: dict) -> str:
    meets_contract = len(record["padres"]) == 4 and record["release"] != ""
    return "PASS" if meets_contract else "RESTORE_TRACE_CONTEXT"

SPANS = {"peticion", "retrieval", "generacion", "tool"}
ARBOL = {"peticion": None, "retrieval": "peticion", "generacion": "peticion", "tool": "generacion"}
BASE = {
    "case_id": "CASO-MOQ-051-1A",
    "trace_id": "tr-moq-51",
    "release": "copilot-7",
    "padres": ARBOL,
    "texto_exportado": "consulta del expediente",
}
CASOS = {
    "sana": BASE,
    "con_cache": {**BASE, "padres": {**ARBOL, "cache": "retrieval"}},
    "tool_por_cache": {**BASE, "padres": {"peticion": None, "retrieval": "peticion", "generacion": "peticion", "cache": "retrieval"}},
    "padre_perdido": {**BASE, "padres": {**ARBOL, "generacion": "borrado"}},
    "sin_release": {**BASE, "release": ""},
    "con_correo": {**BASE, "texto_exportado": "avisar a ana@example.pe"},
    "correo_y_sin_release": {**BASE, "release": "", "texto_exportado": "avisar a ana@example.pe"},
}

for nombre, record in CASOS.items():
    print("S51-T1-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t1-a-e1.py",
          code: `def estado(record: dict) -> str:
    if "@" in record["texto_exportado"]:
        return "REDACT_AND_QUARANTINE_TRACE"
    padres = record["padres"]
    arbol = all(padre in padres for padre in padres.values() if padre is not None)
    meets_contract = SPANS <= padres.keys() and arbol and bool(record["release"])
    return "PASS" if meets_contract else "RESTORE_TRACE_CONTEXT"

SPANS = {"peticion", "retrieval", "generacion", "tool"}
ARBOL = {"peticion": None, "retrieval": "peticion", "generacion": "peticion", "tool": "generacion"}
BASE = {
    "case_id": "CASO-MOQ-051-1A",
    "trace_id": "tr-moq-51",
    "release": "copilot-7",
    "padres": ARBOL,
    "texto_exportado": "consulta del expediente",
}
CASOS = {
    "sana": BASE,
    "con_cache": {**BASE, "padres": {**ARBOL, "cache": "retrieval"}},
    "tool_por_cache": {**BASE, "padres": {"peticion": None, "retrieval": "peticion", "generacion": "peticion", "cache": "retrieval"}},
    "padre_perdido": {**BASE, "padres": {**ARBOL, "generacion": "borrado"}},
    "sin_release": {**BASE, "release": ""},
    "con_correo": {**BASE, "texto_exportado": "avisar a ana@example.pe"},
    "correo_y_sin_release": {**BASE, "release": "", "texto_exportado": "avisar a ana@example.pe"},
}

for nombre, record in CASOS.items():
    print("S51-T1-A", nombre, estado(record))
`,
          output: `S51-T1-A sana PASS
S51-T1-A con_cache PASS
S51-T1-A tool_por_cache RESTORE_TRACE_CONTEXT
S51-T1-A padre_perdido RESTORE_TRACE_CONTEXT
S51-T1-A sin_release RESTORE_TRACE_CONTEXT
S51-T1-A con_correo REDACT_AND_QUARANTINE_TRACE
S51-T1-A correo_y_sin_release REDACT_AND_QUARANTINE_TRACE`,
        },
      },
      {
        id: "S51-T1-A-E2",
        subtopicId: "S51-T1-A",
        kind: "independent",
        title: "Tres rutas de traza (PASS / cuarentena / MISSING)",
        preamble:
          "- **Contexto:** un proceso cuenta los datos personales de cada traza antes de exportarla. A veces ese proceso no corrió.\n- **Meta:** implementar `assess` para que diga `PASS`, aparte la traza o nombre lo que falta.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** 0 datos personales es una medida buena; `None` significa que nadie contó.",
        instruction:
          "S51-T1-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si `pii_encontrada` es mayor que cero, devuelve `REDACT_AND_QUARANTINE_TRACE`.\n2. Reúne los campos sin valor (`None` o texto vacío) y también los que no están.\n3. Agrega las citas que no figuran en `docs`.\n4. Con algún hueco devuelve `MISSING:` y los nombres; sin huecos, `PASS`.",
        hint: "`record.get(c) in (None, \"\")` encuentra lo ausente y lo vacío sin confundirlo con 0.",
        hints: [
          "`sin_citas` trae una lista vacía: el copiloto no citó nada, y eso no es un campo sin llenar.",
          "En `cita_huerfana` el hueco es el documento `c9`, así que el nombre que se informa es `c9`.",
        ],
        edgeCases: [
          "Cero datos personales encontrados.",
          "Un conteo que nadie hizo y una clave ausente.",
          "Una lista de citas vacía.",
          "Un dato personal en una traza sin release.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REDACT_AND_QUARANTINE_TRACE`, `MISSING:pii_encontrada`, `MISSING:c9`.",
        feedback:
          "El starter usaba `not record.get(c)`, y para Python 0 y una lista vacía son falsos. Pedía un dato que ya tenía. Tampoco miraba si las citas venían de la búsqueda.",
        retrospective:
          "«Contamos y hay cero» autoriza a exportar; «nadie contó», no. Pregunta: ¿por qué una cita sin documento es un hueco de la traza? Porque no puedes mostrar de dónde salió la afirmación. En E3 leerás el registro completo.",
        starterCode: {
          language: 'python',
          title: "s51-t1-a-e2.py",
          code: `# CASO-MOQ-051 · traza limpia, con datos personales o incompleta
# DEFECT: trata el 0 y la lista vacía como huecos, y no compara las citas con los documentos
def assess(record: dict) -> str:
    if record.get("pii_encontrada"):
        return "REDACT_AND_QUARANTINE_TRACE"
    huecos = sorted(c for c in BASE if not record.get(c))
    return "MISSING:" + ",".join(huecos) if huecos else "PASS"

BASE = {
    "case_id": "CASO-MOQ-051-1A",
    "release": "copilot-7",
    "docs": ["c1", "c4"],
    "cites": ["c1"],
    "pii_encontrada": 0,
}
CASOS = {
    "sana": BASE,
    "sin_citas": {**BASE, "cites": []},
    "con_pii": {**BASE, "pii_encontrada": 2},
    "nadie_conto": {**BASE, "pii_encontrada": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "pii_encontrada"},
    "cita_huerfana": {**BASE, "cites": ["c1", "c9"]},
    "pii_y_sin_release": {**BASE, "pii_encontrada": 1, "release": ""},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t1-a-e2.py",
          code: `def assess(record: dict) -> str:
    if record.get("pii_encontrada"):
        return "REDACT_AND_QUARANTINE_TRACE"
    huecos = [c for c in BASE if record.get(c) in (None, "")]
    huecos += [cita for cita in record["cites"] if cita not in record["docs"]]
    return "MISSING:" + ",".join(sorted(huecos)) if huecos else "PASS"

BASE = {
    "case_id": "CASO-MOQ-051-1A",
    "release": "copilot-7",
    "docs": ["c1", "c4"],
    "cites": ["c1"],
    "pii_encontrada": 0,
}
CASOS = {
    "sana": BASE,
    "sin_citas": {**BASE, "cites": []},
    "con_pii": {**BASE, "pii_encontrada": 2},
    "nadie_conto": {**BASE, "pii_encontrada": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "pii_encontrada"},
    "cita_huerfana": {**BASE, "cites": ["c1", "c9"]},
    "pii_y_sin_release": {**BASE, "pii_encontrada": 1, "release": ""},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `sana PASS
sin_citas PASS
con_pii REDACT_AND_QUARANTINE_TRACE
nadie_conto MISSING:pii_encontrada
sin_clave MISSING:pii_encontrada
cita_huerfana MISSING:c9
pii_y_sin_release REDACT_AND_QUARANTINE_TRACE`,
        },
      },
      {
        id: "S51-T1-A-E3",
        subtopicId: "S51-T1-A",
        kind: "transfer",
        title: "Decide traza: CONTINUE o RESTORE",
        preamble:
          "- **Contexto:** tienes el registro tal como llega, con los spans de varias peticiones mezclados. Cada fila trae traza, span, padre, nombre y detalle.\n- **Meta:** escribir `decide`: seguir con el análisis, apartar la traza o reponer lo que falta.\n- **Éxito:** las 5 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** mira solo los spans de la traza que te piden; no cambies el registro.",
        instruction:
          "S51-T1-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Separa las filas cuyo primer campo es el `trace_id` pedido.\n2. Si algún detalle contiene una arroba, devuelve `REDACT_AND_QUARANTINE_TRACE`.\n3. Comprueba los cuatro nombres y que cada padre sea un span de esa misma traza.\n4. Devuelve `CONTINUE` si todo está; si no, `RESTORE_TRACE_CONTEXT`.",
        hint: "Los identificadores de span se repiten entre trazas: `a` existe en todas.",
        hints: [
          "`tr-2` no tiene retrieval, aunque el registro completo sí contiene otros.",
          "Una traza que no existe da una lista vacía, y una lista vacía no contiene los cuatro nombres.",
        ],
        edgeCases: [
          "Un paso que falta en una traza y aparece en otra.",
          "Un padre que solo existe en otra traza.",
          "Un correo dentro del error de una tool.",
          "Una traza que no está en el registro.",
        ],
        tests: "Imprime 5 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `RESTORE_TRACE_CONTEXT`, `REDACT_AND_QUARANTINE_TRACE`.",
        feedback:
          "El starter juntaba todas las peticiones. Con que una tuviera cada paso, las demás parecían completas, y el correo de `tr-4` condenaba a todas.",
        retrospective:
          "Filtrar por `trace_id` es lo primero en cualquier investigación. Pregunta: ¿por qué apartar una traza y reponerla son acciones distintas? En la primera el dato sobra y hay que quitarlo; en la segunda falta y hay que buscarlo.",
        starterCode: {
          language: 'python',
          title: "s51-t1-a-e3.py",
          code: `# CASO-MOQ-051 · del registro mezclado a la decisión sobre una traza
# DEFECT: revisa el registro completo y no solo la traza pedida
def decide(trace_id: str) -> str:
    propias = REGISTRO
    if any("@" in detalle for *_, detalle in propias):
        return "REDACT_AND_QUARANTINE_TRACE"
    nombres = {nombre for _, _, _, nombre, _ in propias}
    return "CONTINUE" if SPANS <= nombres else "RESTORE_TRACE_CONTEXT"

SPANS = {"peticion", "retrieval", "generacion", "tool"}
REGISTRO = [
    ("tr-1", "a", "", "peticion", "copilot-7"),
    ("tr-2", "a", "", "peticion", "copilot-7"),
    ("tr-1", "b", "a", "retrieval", "c1,c4"),
    ("tr-1", "c", "a", "generacion", "cita c1"),
    ("tr-2", "c", "a", "generacion", "cita c1"),
    ("tr-1", "d", "c", "tool", "get_case"),
    ("tr-2", "d", "c", "tool", "get_case"),
    ("tr-3", "a", "", "peticion", "copilot-7"),
    ("tr-3", "b", "a", "retrieval", "c2"),
    ("tr-3", "x", "a", "generacion", "cita c2"),
    ("tr-3", "d", "c", "tool", "get_case"),
    ("tr-4", "a", "", "peticion", "copilot-7"),
    ("tr-4", "d", "a", "tool", "no se avisó a ana@example.pe"),
]
CASOS = {"completa": "tr-1", "sin_retrieval": "tr-2", "padre_de_otra": "tr-3", "con_correo": "tr-4", "no_existe": "tr-9"}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t1-a-e3.py",
          code: `def decide(trace_id: str) -> str:
    propias = [fila for fila in REGISTRO if fila[0] == trace_id]
    if any("@" in detalle for *_, detalle in propias):
        return "REDACT_AND_QUARANTINE_TRACE"
    nombres = {nombre for _, _, _, nombre, _ in propias}
    ids = {span for _, span, _, _, _ in propias}
    huerfanos = [span for _, span, padre, _, _ in propias if padre and padre not in ids]
    return "CONTINUE" if SPANS <= nombres and not huerfanos else "RESTORE_TRACE_CONTEXT"

SPANS = {"peticion", "retrieval", "generacion", "tool"}
REGISTRO = [
    ("tr-1", "a", "", "peticion", "copilot-7"),
    ("tr-2", "a", "", "peticion", "copilot-7"),
    ("tr-1", "b", "a", "retrieval", "c1,c4"),
    ("tr-1", "c", "a", "generacion", "cita c1"),
    ("tr-2", "c", "a", "generacion", "cita c1"),
    ("tr-1", "d", "c", "tool", "get_case"),
    ("tr-2", "d", "c", "tool", "get_case"),
    ("tr-3", "a", "", "peticion", "copilot-7"),
    ("tr-3", "b", "a", "retrieval", "c2"),
    ("tr-3", "x", "a", "generacion", "cita c2"),
    ("tr-3", "d", "c", "tool", "get_case"),
    ("tr-4", "a", "", "peticion", "copilot-7"),
    ("tr-4", "d", "a", "tool", "no se avisó a ana@example.pe"),
]
CASOS = {"completa": "tr-1", "sin_retrieval": "tr-2", "padre_de_otra": "tr-3", "con_correo": "tr-4", "no_existe": "tr-9"}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `completa CONTINUE
sin_retrieval RESTORE_TRACE_CONTEXT
padre_de_otra RESTORE_TRACE_CONTEXT
con_correo REDACT_AND_QUARANTINE_TRACE
no_existe RESTORE_TRACE_CONTEXT`,
        },
      },
      {
        id: "S51-T1-B-E1",
        subtopicId: "S51-T1-B",
        kind: "guided",
        title: "Tokens reconciliados, p95 bajo SLO y redacción",
        preamble:
          "- **Contexto:** en `CASO-MOQ-051-1B`, el tablero compara lo que contó el copiloto con el total que informa el proveedor del modelo.\n- **Meta:** reparar `estado` para que reconcilie los tokens, compare el p95 con su objetivo y atienda primero un dato sensible exportado.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** `retrieved_tokens` ya forma parte de `prompt_tokens`; un p95 igual al objetivo cumple.",
        instruction:
          "S51-T1-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si `sin_redactar` es mayor que cero, devuelve `FIX_REDACTION_PIPELINE`.\n2. Suma los tokens que cobra el modelo: el prompt y la respuesta.\n3. Compara la suma con `total_tokens` y el p95 con `slo_ms`.\n4. Devuelve `PASS` si las dos cumplen; si no, `ALERT_COST_LATENCY`.",
        hint: "1200 del prompt y 300 de la respuesta son los 1500 que informa el proveedor.",
        hints: [
          "Los 400 tokens de documentos viajan dentro del prompt. Si los sumas otra vez, la petición sana parece descuadrada.",
          "Tres campos bien redactados no compensan uno que quedó a la vista.",
        ],
        edgeCases: [
          "Un p95 exactamente en el objetivo.",
          "Un total que solo cuadra si cuentas dos veces los documentos.",
          "Un campo sin redactar en una petición lenta.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `ALERT_COST_LATENCY`, `FIX_REDACTION_PIPELINE`.",
        feedback:
          "El starter sumaba los documentos aparte. Marcaba como descuadrada la petición sana y aceptaba la de 1900 tokens, que tiene el error de contarlos dos veces.",
        retrospective:
          "Reconciliar es comparar dos conteos hechos por separado. Pregunta: ¿qué harías si el proveedor informa 40 tokens de más? Buscar qué parte del prompt no estás contando, por ejemplo las instrucciones fijas. En E2 entran los precios.",
        starterCode: {
          language: 'python',
          title: "s51-t1-b-e1.py",
          code: `# CASO-MOQ-051 · ¿el tablero de costo y latencia está sano?
# DEFECT: suma los documentos recuperados además del prompt, y no revisa la redacción
def estado(record: dict) -> str:
    tokens = record["prompt_tokens"] + record["retrieved_tokens"] + record["answer_tokens"]
    meets_contract = tokens == record["total_tokens"] and record["p95_ms"] < record["slo_ms"]
    return "PASS" if meets_contract else "ALERT_COST_LATENCY"

BASE = {
    "case_id": "CASO-MOQ-051-1B",
    "prompt_tokens": 1200,
    "retrieved_tokens": 400,  # ya incluidos en prompt_tokens
    "answer_tokens": 300,
    "total_tokens": 1500,
    "p95_ms": 900,
    "slo_ms": 1200,
    "sin_redactar": 0,
}
CASOS = {
    "sana": BASE,
    "p95_en_el_objetivo": {**BASE, "p95_ms": 1200},
    "documentos_dos_veces": {**BASE, "total_tokens": 1900},
    "p95_alto": {**BASE, "p95_ms": 5000},
    "un_campo_a_la_vista": {**BASE, "sin_redactar": 1},
    "lenta_y_a_la_vista": {**BASE, "p95_ms": 5000, "sin_redactar": 1},
}

for nombre, record in CASOS.items():
    print("S51-T1-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t1-b-e1.py",
          code: `def estado(record: dict) -> str:
    if record["sin_redactar"] > 0:
        return "FIX_REDACTION_PIPELINE"
    tokens = record["prompt_tokens"] + record["answer_tokens"]
    meets_contract = tokens == record["total_tokens"] and record["p95_ms"] <= record["slo_ms"]
    return "PASS" if meets_contract else "ALERT_COST_LATENCY"

BASE = {
    "case_id": "CASO-MOQ-051-1B",
    "prompt_tokens": 1200,
    "retrieved_tokens": 400,  # ya incluidos en prompt_tokens
    "answer_tokens": 300,
    "total_tokens": 1500,
    "p95_ms": 900,
    "slo_ms": 1200,
    "sin_redactar": 0,
}
CASOS = {
    "sana": BASE,
    "p95_en_el_objetivo": {**BASE, "p95_ms": 1200},
    "documentos_dos_veces": {**BASE, "total_tokens": 1900},
    "p95_alto": {**BASE, "p95_ms": 5000},
    "un_campo_a_la_vista": {**BASE, "sin_redactar": 1},
    "lenta_y_a_la_vista": {**BASE, "p95_ms": 5000, "sin_redactar": 1},
}

for nombre, record in CASOS.items():
    print("S51-T1-B", nombre, estado(record))
`,
          output: `S51-T1-B sana PASS
S51-T1-B p95_en_el_objetivo PASS
S51-T1-B documentos_dos_veces ALERT_COST_LATENCY
S51-T1-B p95_alto ALERT_COST_LATENCY
S51-T1-B un_campo_a_la_vista FIX_REDACTION_PIPELINE
S51-T1-B lenta_y_a_la_vista FIX_REDACTION_PIPELINE`,
        },
      },
      {
        id: "S51-T1-B-E2",
        subtopicId: "S51-T1-B",
        kind: "independent",
        title: "Tres rutas de costo/latencia (PASS / ALERT / MISSING)",
        preamble:
          "- **Contexto:** el presupuesto es de 0.009 dólares por petición. La búsqueda se cobra por consulta, y a veces nadie anotó cuántas hubo.\n- **Meta:** implementar `assess` para que calcule el costo con sus tres precios y separe un aviso de un dato que falta.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** los precios son inventados; cero consultas es un conteo válido.",
        instruction:
          "S51-T1-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si el p95 conocido supera `SLO_MS`, devuelve `ALERT_COST_LATENCY`.\n2. Si falta algún campo, devuelve `MISSING:` y su nombre.\n3. Suma entrada, salida y consultas, cada una con su precio.\n4. Devuelve `PASS` si el costo no pasa de `PRESUPUESTO`; si no, `ALERT_COST_LATENCY`.",
        hint: "Los precios de entrada y salida son por cada 1000 tokens; el de la consulta es por unidad.",
        hints: [
          "`muchas_busquedas` cuesta 0.0024 + 0.0024 + 0.005 = 0.0098.",
          "`lenta_y_sin_contar` ya incumple el p95, así que el aviso no espera al conteo.",
        ],
        edgeCases: [
          "Cero consultas.",
          "Un conteo de consultas ausente.",
          "Una respuesta larga con pocos tokens de entrada.",
          "Una petición lenta y además sin conteo.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `ALERT_COST_LATENCY`, `MISSING:consultas`.",
        feedback:
          "El starter cobraba todos los tokens al precio de entrada y olvidaba la búsqueda. Una respuesta tres veces más larga, o cinco consultas, le parecían dentro del presupuesto.",
        retrospective:
          "Un costo subestimado no se nota hasta la factura. Pregunta: ¿qué registrarías por petición para poder explicarla? Los tokens de entrada, los de salida, las consultas y la versión de los precios. En E3 partirás de las latencias sueltas.",
        starterCode: {
          language: 'python',
          title: "s51-t1-b-e2.py",
          code: `# CASO-MOQ-051 · costo dentro del presupuesto, aviso o dato que falta
# DEFECT: cobra todos los tokens al precio de entrada y no cobra las consultas
def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if record.get(c) is None)
    if huecos:
        return "MISSING:" + ",".join(huecos)
    costo = (record["prompt_tokens"] + record["answer_tokens"]) * ENTRADA_1K / 1000
    meets_contract = costo <= PRESUPUESTO and record["p95_ms"] <= SLO_MS
    return "PASS" if meets_contract else "ALERT_COST_LATENCY"

ENTRADA_1K, SALIDA_1K, POR_CONSULTA = 0.002, 0.008, 0.001  # USD inventados
PRESUPUESTO, SLO_MS = 0.009, 1200
BASE = {
    "case_id": "CASO-MOQ-051-1B",
    "prompt_tokens": 1200,
    "answer_tokens": 300,
    "consultas": 2,
    "p95_ms": 900,
}
CASOS = {
    "sana": BASE,
    "sin_busqueda": {**BASE, "consultas": 0},
    "muchas_busquedas": {**BASE, "consultas": 5},
    "respuesta_larga": {**BASE, "answer_tokens": 900},
    "nadie_conto": {**BASE, "consultas": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "consultas"},
    "lenta_y_sin_contar": {**BASE, "p95_ms": 5000, "consultas": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t1-b-e2.py",
          code: `def assess(record: dict) -> str:
    if (record.get("p95_ms") or 0) > SLO_MS:
        return "ALERT_COST_LATENCY"
    huecos = sorted(c for c in BASE if record.get(c) is None)
    if huecos:
        return "MISSING:" + ",".join(huecos)
    modelo = (record["prompt_tokens"] * ENTRADA_1K + record["answer_tokens"] * SALIDA_1K) / 1000
    meets_contract = modelo + record["consultas"] * POR_CONSULTA <= PRESUPUESTO
    return "PASS" if meets_contract else "ALERT_COST_LATENCY"

ENTRADA_1K, SALIDA_1K, POR_CONSULTA = 0.002, 0.008, 0.001  # USD inventados
PRESUPUESTO, SLO_MS = 0.009, 1200
BASE = {
    "case_id": "CASO-MOQ-051-1B",
    "prompt_tokens": 1200,
    "answer_tokens": 300,
    "consultas": 2,
    "p95_ms": 900,
}
CASOS = {
    "sana": BASE,
    "sin_busqueda": {**BASE, "consultas": 0},
    "muchas_busquedas": {**BASE, "consultas": 5},
    "respuesta_larga": {**BASE, "answer_tokens": 900},
    "nadie_conto": {**BASE, "consultas": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "consultas"},
    "lenta_y_sin_contar": {**BASE, "p95_ms": 5000, "consultas": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `sana PASS
sin_busqueda PASS
muchas_busquedas ALERT_COST_LATENCY
respuesta_larga ALERT_COST_LATENCY
nadie_conto MISSING:consultas
sin_clave MISSING:consultas
lenta_y_sin_contar ALERT_COST_LATENCY`,
        },
      },
      {
        id: "S51-T1-B-E3",
        subtopicId: "S51-T1-B",
        kind: "transfer",
        title: "Decide costo: CONTINUE o FIX redacción",
        preamble:
          "- **Contexto:** tienes las veinte latencias de la última hora y las líneas que salieron hacia el sistema de registros.\n- **Meta:** escribir `decide`: seguir, avisar por la latencia o reparar el exportador.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no uses el promedio; `None` en `exportado` significa que nadie guardó la salida para revisarla.",
        instruction:
          "S51-T1-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si `exportado` es `None`, devuelve `FIX_REDACTION_PIPELINE`.\n2. Si alguna línea contiene una arroba o la palabra `Bearer`, devuelve lo mismo.\n3. Ordena las latencias y toma la posición `ceil(95 % de n) - 1`.\n4. Compara ese p95 con `SLO_MS`: `CONTINUE` o `ALERT_COST_LATENCY`.",
        hint: "Con veinte latencias ordenadas, el p95 está en el índice 18.",
        hints: [
          "`Bearer` es la palabra que precede a la clave en una cabecera `Authorization`.",
          "En `dos_lentas`, el promedio es 680 ms y parece sano; el p95 es 5000 ms.",
        ],
        edgeCases: [
          "Una sola petición lenta entre veinte.",
          "Dos peticiones lentas que el promedio esconde.",
          "Un correo y una clave dentro de textos de error.",
          "Un export que nadie guardó.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `ALERT_COST_LATENCY`, `FIX_REDACTION_PIPELINE`.",
        feedback:
          "El promedio callaba con dos peticiones de 5 segundos. Y buscar solo la arroba dejaba salir una clave de acceso, que es un secreto y no se parece a un correo.",
        retrospective:
          "Una clave exportada tiene un paso más: rotarla, porque ya la vio alguien que no debía. Pregunta: ¿por qué `None` no es lo mismo que una lista vacía? La lista vacía dice que no salió nada; `None`, que no lo sabes.",
        starterCode: {
          language: 'python',
          title: "s51-t1-b-e3.py",
          code: `# CASO-MOQ-051 · de las latencias y el export a la decisión
# DEFECT: promedia las latencias y busca un solo tipo de dato sensible
import math

def decide(record: dict) -> str:
    if any("@" in linea for linea in record["exportado"] or []):
        return "FIX_REDACTION_PIPELINE"
    promedio = sum(record["latencias"]) / len(record["latencias"])
    return "CONTINUE" if promedio <= SLO_MS else "ALERT_COST_LATENCY"

SLO_MS = 1200
BASE = {"latencias": [900] + [200] * 19, "exportado": ["model=m2", "tokens=1500"]}
CASOS = {
    "sana": BASE,
    "una_lenta": {**BASE, "latencias": [5000] + [200] * 19},
    "dos_lentas": {**BASE, "latencias": [5000, 5000] + [200] * 18},
    "correo_en_un_error": {**BASE, "exportado": ["error=no se avisó a ana@example.pe"]},
    "clave_en_un_error": {**BASE, "exportado": ["model=m2", "error=401 con Bearer demo"]},
    "nada_exportado": {**BASE, "exportado": []},
    "nadie_guardo": {**BASE, "exportado": None},
    "lenta_y_con_correo": {"latencias": [5000] * 20, "exportado": ["error=no se avisó a ana@example.pe"]},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t1-b-e3.py",
          code: `import math

def decide(record: dict) -> str:
    exportado = record["exportado"]
    if exportado is None or any("@" in linea or "Bearer" in linea for linea in exportado):
        return "FIX_REDACTION_PIPELINE"
    ordenadas = sorted(record["latencias"])
    p95 = ordenadas[math.ceil(len(ordenadas) * 95 / 100) - 1]
    return "CONTINUE" if p95 <= SLO_MS else "ALERT_COST_LATENCY"

SLO_MS = 1200
BASE = {"latencias": [900] + [200] * 19, "exportado": ["model=m2", "tokens=1500"]}
CASOS = {
    "sana": BASE,
    "una_lenta": {**BASE, "latencias": [5000] + [200] * 19},
    "dos_lentas": {**BASE, "latencias": [5000, 5000] + [200] * 18},
    "correo_en_un_error": {**BASE, "exportado": ["error=no se avisó a ana@example.pe"]},
    "clave_en_un_error": {**BASE, "exportado": ["model=m2", "error=401 con Bearer demo"]},
    "nada_exportado": {**BASE, "exportado": []},
    "nadie_guardo": {**BASE, "exportado": None},
    "lenta_y_con_correo": {"latencias": [5000] * 20, "exportado": ["error=no se avisó a ana@example.pe"]},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `sana CONTINUE
una_lenta CONTINUE
dos_lentas ALERT_COST_LATENCY
correo_en_un_error FIX_REDACTION_PIPELINE
clave_en_un_error FIX_REDACTION_PIPELINE
nada_exportado CONTINUE
nadie_guardo FIX_REDACTION_PIPELINE
lenta_y_con_correo FIX_REDACTION_PIPELINE`,
        },
      },
      {
        id: "S51-T2-A-E1",
        subtopicId: "S51-T2-A",
        kind: "guided",
        title: "Bundle pinneado e inmutable (sin latest)",
        preamble:
          "- **Contexto:** en `CASO-MOQ-051-2A`, el equipo quiere publicar `copilot-7`. El registro guarda el digest aprobado y el de lo que hay hoy en producción.\n- **Meta:** reparar `estado` para que congele un bundle que se mueve o cambió, y pida la versión que falta.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** las cinco piezas cuentan por igual; un digest distinto congela aunque los nombres coincidan.",
        instruction:
          "S51-T2-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Recorre las cinco claves de `PIEZAS`, y no solo el modelo.\n2. Si alguna vale `latest`, o los dos digests difieren, devuelve `FREEZE_RELEASE_BUNDLE`.\n3. Si alguna está vacía, devuelve `REGISTER_MISSING_VERSION`.\n4. En los demás casos, `PASS`.",
        hint: "`[record[p] for p in PIEZAS]` te da las cinco versiones en una lista.",
        hints: [
          "En `prompt_editado` los nombres están bien; mira los dos digests.",
          "Cuando hay `latest` y además falta una pieza, se congela primero.",
        ],
        edgeCases: [
          "`latest` en una pieza que no es el modelo.",
          "Un contenido editado con el mismo nombre.",
          "Una pieza vacía.",
          "Las dos cosas a la vez.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `FREEZE_RELEASE_BUNDLE`, `REGISTER_MISSING_VERSION`.",
        feedback:
          "El starter solo miraba el modelo. Un índice en `latest` cambia los documentos que se citan, y con ellos la respuesta, aunque el modelo sea el mismo.",
        retrospective:
          "«Pinneado» en el título quiere decir fijado: cada pieza con una versión que no se mueve. Pregunta: ¿alcanza con llamar `copilot-7` al release si el evaluador es `latest`? No, porque la nota con la que se aprobó podría salir distinta mañana. En E2 aparece la system card.",
        starterCode: {
          language: 'python',
          title: "s51-t2-a-e1.py",
          code: `# CASO-MOQ-051 · ¿este release apunta siempre a lo mismo?
# DEFECT: revisa una sola de las cinco piezas y no compara los digests
def estado(record: dict) -> str:
    meets_contract = record["model"] not in ("", "latest")
    return "PASS" if meets_contract else "FREEZE_RELEASE_BUNDLE"

PIEZAS = ("model", "prompt", "dataset", "index", "evaluator")
BASE = {
    "case_id": "CASO-MOQ-051-2A",
    "release": "copilot-7",
    "model": "m2",
    "prompt": "p3",
    "dataset": "d5",
    "index": "i4",
    "evaluator": "e2",
    "digest_aprobado": "b07c41",
    "digest_actual": "b07c41",
}
CASOS = {
    "fijado": BASE,
    "modelo_latest": {**BASE, "model": "latest"},
    "indice_latest": {**BASE, "index": "latest"},
    "prompt_editado": {**BASE, "digest_actual": "9ae310"},
    "sin_dataset": {**BASE, "dataset": ""},
    "latest_y_sin_dataset": {**BASE, "evaluator": "latest", "dataset": ""},
}

for nombre, record in CASOS.items():
    print("S51-T2-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t2-a-e1.py",
          code: `def estado(record: dict) -> str:
    versiones = [record[pieza] for pieza in PIEZAS]
    if "latest" in versiones or record["digest_actual"] != record["digest_aprobado"]:
        return "FREEZE_RELEASE_BUNDLE"
    meets_contract = all(versiones)
    return "PASS" if meets_contract else "REGISTER_MISSING_VERSION"

PIEZAS = ("model", "prompt", "dataset", "index", "evaluator")
BASE = {
    "case_id": "CASO-MOQ-051-2A",
    "release": "copilot-7",
    "model": "m2",
    "prompt": "p3",
    "dataset": "d5",
    "index": "i4",
    "evaluator": "e2",
    "digest_aprobado": "b07c41",
    "digest_actual": "b07c41",
}
CASOS = {
    "fijado": BASE,
    "modelo_latest": {**BASE, "model": "latest"},
    "indice_latest": {**BASE, "index": "latest"},
    "prompt_editado": {**BASE, "digest_actual": "9ae310"},
    "sin_dataset": {**BASE, "dataset": ""},
    "latest_y_sin_dataset": {**BASE, "evaluator": "latest", "dataset": ""},
}

for nombre, record in CASOS.items():
    print("S51-T2-A", nombre, estado(record))
`,
          output: `S51-T2-A fijado PASS
S51-T2-A modelo_latest FREEZE_RELEASE_BUNDLE
S51-T2-A indice_latest FREEZE_RELEASE_BUNDLE
S51-T2-A prompt_editado FREEZE_RELEASE_BUNDLE
S51-T2-A sin_dataset REGISTER_MISSING_VERSION
S51-T2-A latest_y_sin_dataset FREEZE_RELEASE_BUNDLE`,
        },
      },
      {
        id: "S51-T2-A-E2",
        subtopicId: "S51-T2-A",
        kind: "independent",
        title: "Tres rutas de registry (PASS / FREEZE / MISSING)",
        preamble:
          "- **Contexto:** cada release va con su system card, la ficha que explica el sistema. El registro guarda para qué release se escribió esa ficha.\n- **Meta:** implementar `assess` para que nombre las piezas sin versión y congele una ficha que habla de otro release.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** una pieza puede faltar de dos formas: con valor vacío o sin su clave.",
        instruction:
          "S51-T2-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si alguna pieza vale `latest`, devuelve `FREEZE_RELEASE_BUNDLE`.\n2. Si la ficha existe y es de otro release, devuelve lo mismo.\n3. Reúne las piezas de `PIEZAS` sin versión, y `ficha` si no hay.\n4. Con huecos, `MISSING:` y sus nombres en orden alfabético; sin huecos, `PASS`.",
        hint: "Recorre `PIEZAS`, no `record[\"piezas\"]`: una clave ausente no aparece al recorrer el diccionario.",
        hints: [
          "`record[\"piezas\"].get(p)` da `None` si la clave no está.",
          "`ficha_vieja` describe `copilot-6`: sus límites y su evaluación son de otro sistema.",
        ],
        edgeCases: [
          "Una pieza vacía y una clave ausente.",
          "Dos piezas ausentes.",
          "Una ficha de la versión anterior.",
          "`latest` junto con una pieza ausente.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `MISSING:index`, `MISSING:dataset,index`, `MISSING:ficha`, `FREEZE_RELEASE_BUNDLE`.",
        feedback:
          "El starter recorría las piezas que venían en el registro, así que una clave ausente era invisible. También aceptaba cualquier ficha, incluso la de la versión anterior.",
        retrospective:
          "Una lista de lo exigido te permite notar lo que no llegó. Pregunta: ¿qué se rompe si la ficha es de `copilot-6`? Quien la lee confía en una evaluación que midió otra versión. En E3 compararás el registro con lo que respondió de verdad.",
        starterCode: {
          language: 'python',
          title: "s51-t2-a-e2.py",
          code: `# CASO-MOQ-051 · release completo, congelado o con piezas sin registrar
# DEFECT: recorre las piezas que llegaron y no las exigidas; no mira de qué release es la ficha
def assess(record: dict) -> str:
    if "latest" in record["piezas"].values():
        return "FREEZE_RELEASE_BUNDLE"
    huecos = sorted(p for p, version in record["piezas"].items() if not version)
    return "MISSING:" + ",".join(huecos) if huecos else "PASS"

PIEZAS = ("model", "prompt", "dataset", "index", "evaluator")
COMPLETAS = {"model": "m2", "prompt": "p3", "dataset": "d5", "index": "i4", "evaluator": "e2"}
BASE = {
    "case_id": "CASO-MOQ-051-2A",
    "release": "copilot-7",
    "piezas": COMPLETAS,
    "ficha_de": "copilot-7",
}
CASOS = {
    "completo": BASE,
    "indice_vacio": {**BASE, "piezas": {**COMPLETAS, "index": ""}},
    "sin_dos_claves": {**BASE, "piezas": {"model": "m2", "prompt": "p3", "evaluator": "e2"}},
    "sin_ficha": {**BASE, "ficha_de": None},
    "ficha_vieja": {**BASE, "ficha_de": "copilot-6"},
    "evaluador_latest": {**BASE, "piezas": {**COMPLETAS, "evaluator": "latest"}},
    "latest_y_sin_ficha": {**BASE, "piezas": {**COMPLETAS, "model": "latest"}, "ficha_de": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t2-a-e2.py",
          code: `def assess(record: dict) -> str:
    ficha = record.get("ficha_de")
    if "latest" in record["piezas"].values() or (ficha and ficha != record["release"]):
        return "FREEZE_RELEASE_BUNDLE"
    huecos = [p for p in PIEZAS if not record["piezas"].get(p)]
    huecos += [] if ficha else ["ficha"]
    meets_contract = not huecos
    return "PASS" if meets_contract else "MISSING:" + ",".join(sorted(huecos))

PIEZAS = ("model", "prompt", "dataset", "index", "evaluator")
COMPLETAS = {"model": "m2", "prompt": "p3", "dataset": "d5", "index": "i4", "evaluator": "e2"}
BASE = {
    "case_id": "CASO-MOQ-051-2A",
    "release": "copilot-7",
    "piezas": COMPLETAS,
    "ficha_de": "copilot-7",
}
CASOS = {
    "completo": BASE,
    "indice_vacio": {**BASE, "piezas": {**COMPLETAS, "index": ""}},
    "sin_dos_claves": {**BASE, "piezas": {"model": "m2", "prompt": "p3", "evaluator": "e2"}},
    "sin_ficha": {**BASE, "ficha_de": None},
    "ficha_vieja": {**BASE, "ficha_de": "copilot-6"},
    "evaluador_latest": {**BASE, "piezas": {**COMPLETAS, "evaluator": "latest"}},
    "latest_y_sin_ficha": {**BASE, "piezas": {**COMPLETAS, "model": "latest"}, "ficha_de": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `completo PASS
indice_vacio MISSING:index
sin_dos_claves MISSING:dataset,index
sin_ficha MISSING:ficha
ficha_vieja FREEZE_RELEASE_BUNDLE
evaluador_latest FREEZE_RELEASE_BUNDLE
latest_y_sin_ficha FREEZE_RELEASE_BUNDLE`,
        },
      },
      {
        id: "S51-T2-A-E3",
        subtopicId: "S51-T2-A",
        kind: "transfer",
        title: "Decide registry: CONTINUE o FREEZE",
        preamble:
          "- **Contexto:** cada traza anota el release y las piezas que usó de verdad. El registro dice qué piezas se aprobaron para ese release.\n- **Meta:** escribir `decide`: seguir, congelar el release o registrar la versión que nadie anotó.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** compara cada traza con su propio release; `copilot-6` sigue respondiendo a una parte de las personas.",
        instruction:
          "S51-T2-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si el release de la traza no está en `REGISTRO`, devuelve `REGISTER_MISSING_VERSION`.\n2. Compara las piezas usadas con las aprobadas para ese release.\n3. Si son iguales, devuelve `CONTINUE`.\n4. Si alguna difiere, sobra o falta, devuelve `FREEZE_RELEASE_BUNDLE`.",
        hint: "Dos diccionarios son iguales con `==` si tienen las mismas claves y los mismos valores.",
        hints: [
          "`REGISTRO.get(release)` da `None` cuando el release no está.",
          "`pieza_de_mas` usó un reordenador que nadie aprobó, aunque las otras piezas coincidan.",
        ],
        edgeCases: [
          "Una traza sana de la versión anterior.",
          "Una pieza distinta que no es el modelo.",
          "Una pieza que el registro no nombra.",
          "Un release desconocido y una traza sin release.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `FREEZE_RELEASE_BUNDLE`, `REGISTER_MISSING_VERSION`.",
        feedback:
          "El starter comparaba todo con la versión más nueva y solo miraba el modelo. Congelaba respuestas correctas de `copilot-6` y no veía el prompt cambiado.",
        retrospective:
          "Lo aprobado y lo ejecutado son dos registros, y conviene compararlos a diario. Pregunta: ¿qué investigas primero cuando difieren? Quién publicó y a qué hora, con el registro de auditoría de T2-B.",
        starterCode: {
          language: 'python',
          title: "s51-t2-a-e3.py",
          code: `# CASO-MOQ-051 · lo que se aprobó contra lo que respondió
# DEFECT: compara siempre con el último release y mira solo el modelo
def decide(traza: dict) -> str:
    aprobadas = REGISTRO["copilot-7"]
    igual = traza["piezas"]["model"] == aprobadas["model"]
    return "CONTINUE" if igual else "FREEZE_RELEASE_BUNDLE"

REGISTRO = {
    "copilot-6": {"model": "m1", "prompt": "p2", "index": "i4"},
    "copilot-7": {"model": "m2", "prompt": "p3", "index": "i4"},
}
SIETE = REGISTRO["copilot-7"]
CASOS = {
    "igual_al_registro": {"release": "copilot-7", "piezas": dict(SIETE)},
    "version_anterior": {"release": "copilot-6", "piezas": {"model": "m1", "prompt": "p2", "index": "i4"}},
    "otro_prompt": {"release": "copilot-7", "piezas": {**SIETE, "prompt": "p4"}},
    "pieza_de_mas": {"release": "copilot-7", "piezas": {**SIETE, "reordenador": "r1"}},
    "release_desconocido": {"release": "copilot-8", "piezas": dict(SIETE)},
    "sin_release": {"release": None, "piezas": dict(SIETE)},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t2-a-e3.py",
          code: `def decide(traza: dict) -> str:
    aprobadas = REGISTRO.get(traza["release"])
    if aprobadas is None:
        return "REGISTER_MISSING_VERSION"
    return "CONTINUE" if traza["piezas"] == aprobadas else "FREEZE_RELEASE_BUNDLE"

REGISTRO = {
    "copilot-6": {"model": "m1", "prompt": "p2", "index": "i4"},
    "copilot-7": {"model": "m2", "prompt": "p3", "index": "i4"},
}
SIETE = REGISTRO["copilot-7"]
CASOS = {
    "igual_al_registro": {"release": "copilot-7", "piezas": dict(SIETE)},
    "version_anterior": {"release": "copilot-6", "piezas": {"model": "m1", "prompt": "p2", "index": "i4"}},
    "otro_prompt": {"release": "copilot-7", "piezas": {**SIETE, "prompt": "p4"}},
    "pieza_de_mas": {"release": "copilot-7", "piezas": {**SIETE, "reordenador": "r1"}},
    "release_desconocido": {"release": "copilot-8", "piezas": dict(SIETE)},
    "sin_release": {"release": None, "piezas": dict(SIETE)},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `igual_al_registro CONTINUE
version_anterior CONTINUE
otro_prompt FREEZE_RELEASE_BUNDLE
pieza_de_mas FREEZE_RELEASE_BUNDLE
release_desconocido REGISTER_MISSING_VERSION
sin_release REGISTER_MISSING_VERSION`,
        },
      },
      {
        id: "S51-T2-B-E1",
        subtopicId: "S51-T2-B",
        kind: "guided",
        title: "Dual-control con scope read y audit append-only",
        preamble:
          "- **Contexto:** en `CASO-MOQ-051-2B`, el ticket trae el registro de auditoría de ayer y el de hoy, además de las personas y los permisos.\n- **Meta:** reparar `estado` para que rechace un cambio que rompe una regla y pida la firma que falta.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** el permiso necesario es uno solo; 30 días de retención cumple.",
        instruction:
          "S51-T2-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Rechaza si autor y aprobador son la misma persona o si sobra algún permiso.\n2. Rechaza si la retención queda fuera de 1 a 30 días.\n3. Rechaza si el registro de hoy no empieza con las líneas de ayer.\n4. Sin aprobador, devuelve `REQUEST_INDEPENDENT_APPROVAL`; con todo en orden, `PASS`.",
        hint: "`record[\"hoy\"][:len(record[\"ayer\"])]` son las líneas que ya estaban ayer.",
        hints: [
          "`global-admin-read` termina en `-read` y aun así sobra: la tarea no lo necesita.",
          "En `sin_firma`, el aprobador es una cadena vacía: es distinta de la autora, y no es nadie.",
        ],
        edgeCases: [
          "Un permiso amplio con nombre de lectura.",
          "Una línea antigua modificada.",
          "Un ticket sin aprobador.",
          "Un permiso de sobra en un ticket sin aprobador.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REJECT_UNGOVERNED_CHANGE`, `REQUEST_INDEPENDENT_APPROVAL`.",
        feedback:
          "El starter preguntaba si el aprobador era distinto de la autora. Una cadena vacía también es distinta, así que un ticket sin firma pasaba.",
        retrospective:
          "«Dual-control» es el control de dos personas, y «audit append-only», el registro que solo crece. Pregunta: ¿por qué comparar el registro de hoy con el de ayer? Porque una casilla que dice «no se edita» no demuestra nada; las líneas repetidas, sí.",
        starterCode: {
          language: 'python',
          title: "s51-t2-b-e1.py",
          code: `# CASO-MOQ-051 · ¿alguien responde por este cambio?
# DEFECT: compara dos nombres sin comprobar que haya aprobador, y confía en la terminación del permiso
def estado(record: dict) -> str:
    lectura = all(scope.endswith("read") for scope in record["scopes"])
    meets_contract = record["author"] != record["approver"] and lectura
    return "PASS" if meets_contract else "REJECT_UNGOVERNED_CHANGE"

NECESARIOS = {"traces:read"}
BASE = {
    "case_id": "CASO-MOQ-051-2B",
    "author": "dev-a",
    "approver": "owner-b",
    "scopes": {"traces:read"},
    "retention_days": 30,
    "ayer": ["dev-a propone"],
    "hoy": ["dev-a propone", "owner-b aprueba"],
}
CASOS = {
    "gobernado": BASE,
    "se_aprueba_sola": {**BASE, "approver": "dev-a"},
    "permiso_amplio": {**BASE, "scopes": {"traces:read", "global-admin-read"}},
    "diez_anos": {**BASE, "retention_days": 3650},
    "linea_editada": {**BASE, "hoy": ["owner-b propone", "owner-b aprueba"]},
    "sin_firma": {**BASE, "approver": "", "hoy": ["dev-a propone"]},
    "amplio_y_sin_firma": {**BASE, "approver": "", "scopes": {"global-admin-read"}},
}

for nombre, record in CASOS.items():
    print("S51-T2-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t2-b-e1.py",
          code: `def estado(record: dict) -> str:
    personas = record["author"] != record["approver"]
    minimo = record["scopes"] <= NECESARIOS and 1 <= record["retention_days"] <= 30
    intacto = record["hoy"][:len(record["ayer"])] == record["ayer"]
    meets_contract = personas and minimo and intacto
    if not meets_contract:
        return "REJECT_UNGOVERNED_CHANGE"
    return "PASS" if record["approver"] else "REQUEST_INDEPENDENT_APPROVAL"

NECESARIOS = {"traces:read"}
BASE = {
    "case_id": "CASO-MOQ-051-2B",
    "author": "dev-a",
    "approver": "owner-b",
    "scopes": {"traces:read"},
    "retention_days": 30,
    "ayer": ["dev-a propone"],
    "hoy": ["dev-a propone", "owner-b aprueba"],
}
CASOS = {
    "gobernado": BASE,
    "se_aprueba_sola": {**BASE, "approver": "dev-a"},
    "permiso_amplio": {**BASE, "scopes": {"traces:read", "global-admin-read"}},
    "diez_anos": {**BASE, "retention_days": 3650},
    "linea_editada": {**BASE, "hoy": ["owner-b propone", "owner-b aprueba"]},
    "sin_firma": {**BASE, "approver": "", "hoy": ["dev-a propone"]},
    "amplio_y_sin_firma": {**BASE, "approver": "", "scopes": {"global-admin-read"}},
}

for nombre, record in CASOS.items():
    print("S51-T2-B", nombre, estado(record))
`,
          output: `S51-T2-B gobernado PASS
S51-T2-B se_aprueba_sola REJECT_UNGOVERNED_CHANGE
S51-T2-B permiso_amplio REJECT_UNGOVERNED_CHANGE
S51-T2-B diez_anos REJECT_UNGOVERNED_CHANGE
S51-T2-B linea_editada REJECT_UNGOVERNED_CHANGE
S51-T2-B sin_firma REQUEST_INDEPENDENT_APPROVAL
S51-T2-B amplio_y_sin_firma REJECT_UNGOVERNED_CHANGE`,
        },
      },
      {
        id: "S51-T2-B-E2",
        subtopicId: "S51-T2-B",
        kind: "independent",
        title: "Tres rutas de change (PASS / REJECT / MISSING)",
        preamble:
          "- **Contexto:** los tickets llegan de un formulario, y cada quien escribe su nombre como quiere.\n- **Meta:** implementar `assess` para que rechace una regla rota y nombre el campo sin llenar.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** los nombres se comparan sin mayúsculas ni espacios de los extremos; 0 días es una retención que incumple, no un campo vacío.",
        instruction:
          "S51-T2-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Rechaza si autora y aprobadora son la misma persona al normalizar los nombres.\n2. Rechaza un riesgo que no está en `RIESGOS` y una retención fuera de 1 a 30.\n3. Reúne los campos sin valor y devuelve `MISSING:` con sus nombres.\n4. Si no hay reglas rotas ni huecos, devuelve `PASS`.",
        hint: "`nombre.strip().lower()` deja iguales `dev-a` y ` Dev-A `.",
        hints: [
          "Un campo vacío no puede incumplir su regla; por eso cada regla pregunta antes si hay valor.",
          "`cero_dias` tiene un valor, y el valor es malo.",
        ],
        edgeCases: [
          "El mismo nombre escrito de dos formas.",
          "Una retención de 0 días.",
          "Un riesgo que no existe en la escala.",
          "Una aprobación vacía junto con una retención de años.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REJECT_UNGOVERNED_CHANGE`, `MISSING:approver`, `MISSING:risk`.",
        feedback:
          "Con una comparación exacta, ` Dev-A ` y `dev-a` eran dos personas y el cambio se aprobaba solo. Y `not` convertía los 0 días en un campo vacío.",
        retrospective:
          "Un control que compara textos hereda los errores de quien los escribe; en un sistema real se comparan cuentas. Pregunta: ¿por qué 0 días incumple? Porque borras la evidencia el mismo día que la necesitas. En E3 leerás la historia completa.",
        starterCode: {
          language: 'python',
          title: "s51-t2-b-e2.py",
          code: `# CASO-MOQ-051 · cambio aprobado, rechazado o con campos sin llenar
# DEFECT: compara los nombres letra por letra y toma el 0 por un campo vacío
def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if not record.get(c))
    if huecos:
        return "MISSING:" + ",".join(huecos)
    meets_contract = record["author"] != record["approver"] and record["retention_days"] <= 30
    return "PASS" if meets_contract else "REJECT_UNGOVERNED_CHANGE"

RIESGOS = {"bajo", "medio", "alto"}

def normalizar(nombre: str) -> str:
    return nombre.strip().lower()

BASE = {
    "case_id": "CASO-MOQ-051-2B",
    "author": "dev-a",
    "approver": "owner-b",
    "risk": "medio",
    "retention_days": 30,
}
CASOS = {
    "gobernado": BASE,
    "misma_persona": {**BASE, "approver": " Dev-A "},
    "riesgo_inventado": {**BASE, "risk": "ninguno"},
    "cero_dias": {**BASE, "retention_days": 0},
    "sin_firma": {**BASE, "approver": None},
    "sin_riesgo": {**BASE, "risk": ""},
    "sin_firma_y_diez_anos": {**BASE, "approver": None, "retention_days": 3650},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t2-b-e2.py",
          code: `def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if record.get(c) in (None, ""))
    rotas = [
        "approver" not in huecos and normalizar(record["author"]) == normalizar(record["approver"]),
        "risk" not in huecos and record["risk"] not in RIESGOS,
        "retention_days" not in huecos and not 1 <= record["retention_days"] <= 30,
    ]
    if any(rotas):
        return "REJECT_UNGOVERNED_CHANGE"
    meets_contract = huecos == []
    return "PASS" if meets_contract else "MISSING:" + ",".join(huecos)

RIESGOS = {"bajo", "medio", "alto"}

def normalizar(nombre: str) -> str:
    return nombre.strip().lower()

BASE = {
    "case_id": "CASO-MOQ-051-2B",
    "author": "dev-a",
    "approver": "owner-b",
    "risk": "medio",
    "retention_days": 30,
}
CASOS = {
    "gobernado": BASE,
    "misma_persona": {**BASE, "approver": " Dev-A "},
    "riesgo_inventado": {**BASE, "risk": "ninguno"},
    "cero_dias": {**BASE, "retention_days": 0},
    "sin_firma": {**BASE, "approver": None},
    "sin_riesgo": {**BASE, "risk": ""},
    "sin_firma_y_diez_anos": {**BASE, "approver": None, "retention_days": 3650},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `gobernado PASS
misma_persona REJECT_UNGOVERNED_CHANGE
riesgo_inventado REJECT_UNGOVERNED_CHANGE
cero_dias REJECT_UNGOVERNED_CHANGE
sin_firma MISSING:approver
sin_riesgo MISSING:risk
sin_firma_y_diez_anos REJECT_UNGOVERNED_CHANGE`,
        },
      },
      {
        id: "S51-T2-B-E3",
        subtopicId: "S51-T2-B",
        kind: "transfer",
        title: "Decide change: CONTINUE o pedir aprobación",
        preamble:
          "- **Contexto:** tienes la historia de cada cambio en orden: quién propuso, editó, aprobó o publicó.\n- **Meta:** escribir `decide` para que la aprobación valga solo para lo último que se escribió.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** una edición anula la firma anterior; quien edita también es autor.",
        instruction:
          "S51-T2-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Recorre los eventos en orden y guarda la firma vigente.\n2. Una propuesta o una edición borra la firma y suma a la persona como autora.\n3. Rechaza si alguien firma su propio trabajo o si se publica sin firma vigente.\n4. Al final: `CONTINUE` con firma vigente; si no, `REQUEST_INDEPENDENT_APPROVAL`.",
        hint: "Necesitas dos variables mientras recorres: el conjunto de autores y la firma vigente.",
        hints: [
          "En `editado_despues` hay una firma, pero es anterior a la edición.",
          "En `publicado_sin_firma`, el daño ya ocurrió: es un rechazo y no una firma pendiente.",
        ],
        edgeCases: [
          "Una edición después de aprobar.",
          "Una segunda aprobación tras la edición.",
          "Una coautora que aprueba.",
          "Una publicación sin firma.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `REQUEST_INDEPENDENT_APPROVAL`, `REJECT_UNGOVERNED_CHANGE`.",
        feedback:
          "El starter buscaba la palabra `aprueba` en cualquier punto de la historia. Le bastaba una firma puesta sobre un texto que después cambió.",
        retrospective:
          "La pregunta útil es quién aprobó **este** contenido. Pregunta: ¿cómo lo harías sin confiar en el orden de los eventos? Guardando en la firma el digest de lo aprobado, y comparándolo con el que se publica.",
        starterCode: {
          language: 'python',
          title: "s51-t2-b-e3.py",
          code: `# CASO-MOQ-051 · de la historia del cambio a la decisión
# DEFECT: acepta cualquier aprobación, aunque sea anterior a la última edición
def decide(eventos: list) -> str:
    acciones = [accion for _, accion in eventos]
    return "CONTINUE" if "aprueba" in acciones else "REQUEST_INDEPENDENT_APPROVAL"

PROPUESTA = [("dev-a", "propone")]
FIRMADA = PROPUESTA + [("owner-b", "aprueba")]
CASOS = {
    "firmado": FIRMADA,
    "publicado_con_firma": FIRMADA + [("dev-a", "publica")],
    "sin_firma": PROPUESTA,
    "editado_despues": FIRMADA + [("dev-a", "edita")],
    "firmado_otra_vez": FIRMADA + [("dev-a", "edita"), ("owner-b", "aprueba")],
    "firma_la_coautora": PROPUESTA + [("dev-c", "edita"), ("dev-c", "aprueba")],
    "publicado_sin_firma": FIRMADA + [("dev-a", "edita"), ("dev-a", "publica")],
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t2-b-e3.py",
          code: `def decide(eventos: list) -> str:
    autores, firma = set(), ""
    for persona, accion in eventos:
        if accion in {"propone", "edita"}:
            autores.add(persona)
            firma = ""
        elif accion == "aprueba":
            firma = persona
        if firma in autores or (accion == "publica" and not firma):
            return "REJECT_UNGOVERNED_CHANGE"
    return "CONTINUE" if firma else "REQUEST_INDEPENDENT_APPROVAL"

PROPUESTA = [("dev-a", "propone")]
FIRMADA = PROPUESTA + [("owner-b", "aprueba")]
CASOS = {
    "firmado": FIRMADA,
    "publicado_con_firma": FIRMADA + [("dev-a", "publica")],
    "sin_firma": PROPUESTA,
    "editado_despues": FIRMADA + [("dev-a", "edita")],
    "firmado_otra_vez": FIRMADA + [("dev-a", "edita"), ("owner-b", "aprueba")],
    "firma_la_coautora": PROPUESTA + [("dev-c", "edita"), ("dev-c", "aprueba")],
    "publicado_sin_firma": FIRMADA + [("dev-a", "edita"), ("dev-a", "publica")],
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `firmado CONTINUE
publicado_con_firma CONTINUE
sin_firma REQUEST_INDEPENDENT_APPROVAL
editado_despues REQUEST_INDEPENDENT_APPROVAL
firmado_otra_vez CONTINUE
firma_la_coautora REJECT_UNGOVERNED_CHANGE
publicado_sin_firma REJECT_UNGOVERNED_CHANGE`,
        },
      },
      {
        id: "S51-T3-A-E1",
        subtopicId: "S51-T3-A",
        kind: "guided",
        title: "Multi-SLI con owner antes de reentrenar",
        preamble:
          "- **Contexto:** en `CASO-MOQ-051-3A`, el servicio informa sus peticiones, sus fallos, la faithfulness y el drift de la semana.\n- **Meta:** reparar `estado` para que revise las tres medidas y recién después el responsable.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** un valor igual a su límite cumple; un servicio roto sin responsable sigue siendo un incidente.",
        instruction:
          "S51-T3-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Calcula la disponibilidad: peticiones sin fallo entre el total.\n2. Compara disponibilidad y faithfulness con su mínimo, y el drift con su máximo.\n3. Si alguna incumple, devuelve `OPEN_COPILOT_INCIDENT`.\n4. Si cumplen y no hay responsable, `TRIAGE_DRIFT_SLICE`; con responsable, `PASS`.",
        hint: "995 peticiones buenas de 1000 dan 0.995, justo el objetivo.",
        hints: [
          "`contesta_mal` no tuvo ninguna caída: mira la faithfulness.",
          "El responsable se pregunta al final, para que su ausencia no tape un incidente.",
        ],
        edgeCases: [
          "Las tres medidas justo en su límite.",
          "Cada medida incumplida por separado.",
          "Un servicio sano sin responsable.",
          "Un servicio con drift y sin responsable.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `OPEN_COPILOT_INCIDENT`, `TRIAGE_DRIFT_SLICE`.",
        feedback:
          "El starter solo miraba la disponibilidad. Un copiloto que responde siempre y se inventa seis de cada diez respuestas le parecía sano.",
        retrospective:
          "Tres medidas, tres límites y un nombre. Pregunta: ¿por qué no promediar las tres? Porque una disponibilidad alta compensaría en el número una faithfulness inaceptable. En E2 faltarán datos.",
        starterCode: {
          language: 'python',
          title: "s51-t3-a-e1.py",
          code: `# CASO-MOQ-051 · ¿el copiloto cumple lo que prometió?
# DEFECT: mira la disponibilidad y olvida la faithfulness, el drift y el responsable
def estado(record: dict) -> str:
    disponibilidad = (record["peticiones"] - record["fallos"]) / record["peticiones"]
    meets_contract = disponibilidad > record["availability_slo"]
    return "PASS" if meets_contract else "OPEN_COPILOT_INCIDENT"

BASE = {
    "case_id": "CASO-MOQ-051-3A",
    "peticiones": 1000,
    "fallos": 1,
    "availability_slo": 0.995,
    "faithfulness": 0.93,
    "faithfulness_slo": 0.9,
    "drift": 0.04,
    "max_drift": 0.08,
    "owner": "ai-oncall",
}
CASOS = {
    "sano": BASE,
    "justo_en_los_limites": {**BASE, "fallos": 5, "faithfulness": 0.9, "drift": 0.08},
    "se_cae": {**BASE, "fallos": 20},
    "contesta_mal": {**BASE, "fallos": 0, "faithfulness": 0.4},
    "drift_alto": {**BASE, "drift": 0.3},
    "sin_owner": {**BASE, "owner": ""},
    "drift_y_sin_owner": {**BASE, "drift": 0.3, "owner": ""},
}

for nombre, record in CASOS.items():
    print("S51-T3-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t3-a-e1.py",
          code: `def estado(record: dict) -> str:
    disponibilidad = (record["peticiones"] - record["fallos"]) / record["peticiones"]
    calidad = record["faithfulness"] >= record["faithfulness_slo"] and record["drift"] <= record["max_drift"]
    meets_contract = disponibilidad >= record["availability_slo"] and calidad
    if not meets_contract:
        return "OPEN_COPILOT_INCIDENT"
    return "PASS" if record["owner"] else "TRIAGE_DRIFT_SLICE"

BASE = {
    "case_id": "CASO-MOQ-051-3A",
    "peticiones": 1000,
    "fallos": 1,
    "availability_slo": 0.995,
    "faithfulness": 0.93,
    "faithfulness_slo": 0.9,
    "drift": 0.04,
    "max_drift": 0.08,
    "owner": "ai-oncall",
}
CASOS = {
    "sano": BASE,
    "justo_en_los_limites": {**BASE, "fallos": 5, "faithfulness": 0.9, "drift": 0.08},
    "se_cae": {**BASE, "fallos": 20},
    "contesta_mal": {**BASE, "fallos": 0, "faithfulness": 0.4},
    "drift_alto": {**BASE, "drift": 0.3},
    "sin_owner": {**BASE, "owner": ""},
    "drift_y_sin_owner": {**BASE, "drift": 0.3, "owner": ""},
}

for nombre, record in CASOS.items():
    print("S51-T3-A", nombre, estado(record))
`,
          output: `S51-T3-A sano PASS
S51-T3-A justo_en_los_limites PASS
S51-T3-A se_cae OPEN_COPILOT_INCIDENT
S51-T3-A contesta_mal OPEN_COPILOT_INCIDENT
S51-T3-A drift_alto OPEN_COPILOT_INCIDENT
S51-T3-A sin_owner TRIAGE_DRIFT_SLICE
S51-T3-A drift_y_sin_owner OPEN_COPILOT_INCIDENT`,
        },
      },
      {
        id: "S51-T3-A-E2",
        subtopicId: "S51-T3-A",
        kind: "independent",
        title: "Tres rutas de SLO (PASS / OPEN / MISSING)",
        preamble:
          "- **Contexto:** la faithfulness sale de una muestra que revisan personas: cuántas respuestas estaban respaldadas y cuántas se miraron.\n- **Meta:** implementar `assess` para que no invente una medida cuando nadie revisó.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** un drift de 0.0 es una buena noticia; una muestra de 0 no permite calcular nada.",
        instruction:
          "S51-T3-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si el drift conocido supera `MAX_DRIFT`, devuelve `OPEN_COPILOT_INCIDENT`.\n2. Con muestra mayor que cero, calcula la faithfulness; si no llega a `SLO`, devuelve lo mismo.\n3. Reúne los campos sin valor, y `revisadas` si vale 0.\n4. Con huecos, `MISSING:` y sus nombres; sin huecos, `PASS`.",
        hint: "Divide solo cuando `revisadas` es mayor que cero; si no, Python lanza `ZeroDivisionError`.",
        hints: [
          "`record.get(\"drift\") or 0` convierte `None` en 0 para poder comparar.",
          "`mal_y_sin_owner` ya tiene una medida mala: el nombre que falta no la tapa.",
        ],
        edgeCases: [
          "Un drift de exactamente cero.",
          "Una muestra vacía.",
          "Un drift que nadie midió.",
          "Una faithfulness baja sin responsable.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `OPEN_COPILOT_INCIDENT`, `MISSING:revisadas`, `MISSING:drift`, `MISSING:owner`.",
        feedback:
          "El starter pedía el drift cuando valía 0.0, su mejor valor posible, y nunca lo comparaba con el máximo.",
        retrospective:
          "No tener muestra también informa: esta semana nadie revisó las respuestas. Pregunta: ¿qué harías con `sin_muestra` antes de publicar? Elegir unas 50 respuestas al azar y revisarlas con la rúbrica de S50. En E3 verás varios slices a la vez.",
        starterCode: {
          language: 'python',
          title: "s51-t3-a-e2.py",
          code: `# CASO-MOQ-051 · servicio sano, incidente o medida que falta
# DEFECT: trata el drift 0.0 como ausente y no lo compara con su máximo
def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if not record.get(c))
    if huecos:
        return "MISSING:" + ",".join(huecos)
    meets_contract = record["respaldadas"] / record["revisadas"] >= SLO
    return "PASS" if meets_contract else "OPEN_COPILOT_INCIDENT"

SLO, MAX_DRIFT = 0.9, 0.08
BASE = {
    "case_id": "CASO-MOQ-051-3A",
    "respaldadas": 47,
    "revisadas": 50,
    "drift": 0.04,
    "owner": "ai-oncall",
}
CASOS = {
    "sano": BASE,
    "sin_cambio": {**BASE, "drift": 0.0},
    "contesta_mal": {**BASE, "respaldadas": 40},
    "drift_alto": {**BASE, "drift": 0.3},
    "sin_muestra": {**BASE, "respaldadas": 0, "revisadas": 0},
    "drift_sin_medir": {**BASE, "drift": None},
    "owner_vacio": {**BASE, "owner": ""},
    "mal_y_sin_owner": {**BASE, "respaldadas": 40, "owner": ""},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t3-a-e2.py",
          code: `def assess(record: dict) -> str:
    n = record.get("revisadas") or 0
    baja = n > 0 and record["respaldadas"] / n < SLO
    if baja or (record.get("drift") or 0) > MAX_DRIFT:
        return "OPEN_COPILOT_INCIDENT"
    huecos = [c for c in BASE if record.get(c) in (None, "") or (c == "revisadas" and n == 0)]
    meets_contract = len(huecos) == 0
    return "PASS" if meets_contract else "MISSING:" + ",".join(sorted(huecos))

SLO, MAX_DRIFT = 0.9, 0.08
BASE = {
    "case_id": "CASO-MOQ-051-3A",
    "respaldadas": 47,
    "revisadas": 50,
    "drift": 0.04,
    "owner": "ai-oncall",
}
CASOS = {
    "sano": BASE,
    "sin_cambio": {**BASE, "drift": 0.0},
    "contesta_mal": {**BASE, "respaldadas": 40},
    "drift_alto": {**BASE, "drift": 0.3},
    "sin_muestra": {**BASE, "respaldadas": 0, "revisadas": 0},
    "drift_sin_medir": {**BASE, "drift": None},
    "owner_vacio": {**BASE, "owner": ""},
    "mal_y_sin_owner": {**BASE, "respaldadas": 40, "owner": ""},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `sano PASS
sin_cambio PASS
contesta_mal OPEN_COPILOT_INCIDENT
drift_alto OPEN_COPILOT_INCIDENT
sin_muestra MISSING:revisadas
drift_sin_medir MISSING:drift
owner_vacio MISSING:owner
mal_y_sin_owner OPEN_COPILOT_INCIDENT`,
        },
      },
      {
        id: "S51-T3-A-E3",
        subtopicId: "S51-T3-A",
        kind: "transfer",
        title: "Decide SLO: CONTINUE o TRIAGE del slice",
        preamble:
          "- **Contexto:** la muestra viene repartida por tipo de consulta. Cada slice trae respuestas buenas, revisadas, su porcentaje de partida y su responsable.\n- **Meta:** escribir `decide`: seguir, abrir un incidente o completar la información de un slice.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no sumes los slices; con menos de 30 revisadas todavía no se concluye nada.",
        instruction:
          "S51-T3-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Para cada slice con 30 revisadas o más, calcula cuántos puntos bajó desde `base`.\n2. Si alguno bajó más de `MAX_CAIDA`, devuelve `OPEN_COPILOT_INCIDENT`.\n3. Si alguno no tiene responsable o tiene poca muestra, devuelve `TRIAGE_DRIFT_SLICE`.\n4. En los demás casos, `CONTINUE`.",
        hint: "La caída es `base - 100 * bien / n`: positiva si empeoró.",
        hints: [
          "Recorre todos los slices buscando incidentes antes de buscar huecos.",
          "En `poca_muestra`, una mala de dos parece una caída de 42 puntos, y son dos respuestas.",
        ],
        edgeCases: [
          "Un slice pequeño que se hunde mientras el total sube.",
          "Una caída de exactamente 8 puntos.",
          "Un slice que mejoró mucho.",
          "Una muestra de dos respuestas.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `OPEN_COPILOT_INCIDENT`, `TRIAGE_DRIFT_SLICE`.",
        feedback:
          "Al sumar todo, 900 consultas de trámites taparon a 100 de licencias. El total decía 94 % y uno de cada tres usuarios de licencias recibía una respuesta sin respaldo.",
        retrospective:
          "Un total responde por el promedio de las personas, y nadie es el promedio. Pregunta: ¿por qué no abrir un incidente con dos respuestas? Porque una casualidad pesa la mitad de la muestra. Primero se revisan más.",
        starterCode: {
          language: 'python',
          title: "s51-t3-a-e3.py",
          code: `# CASO-MOQ-051 · de la muestra por slice a la decisión
# DEFECT: junta todos los slices y pierde de vista el que cayó
def decide(slices: dict) -> str:
    bien = sum(s["bien"] for s in slices.values())
    n = sum(s["n"] for s in slices.values())
    return "CONTINUE" if 100 * bien / n >= 90 else "OPEN_COPILOT_INCIDENT"

MAX_CAIDA, MIN_MUESTRA = 8, 30
TRAMITES = {"bien": 873, "n": 900, "base": 93, "owner": "ai-oncall"}
LICENCIAS = {"bien": 90, "n": 100, "base": 92, "owner": "ai-oncall"}
CASOS = {
    "sano": {"tramites": TRAMITES, "licencias": LICENCIAS},
    "cae_licencias": {"tramites": TRAMITES, "licencias": {**LICENCIAS, "bien": 67}},
    "cae_ocho_justos": {"tramites": TRAMITES, "licencias": {**LICENCIAS, "bien": 84}},
    "mejora_mucho": {"tramites": TRAMITES, "licencias": {**LICENCIAS, "base": 60}},
    "poca_muestra": {"tramites": TRAMITES, "licencias": {**LICENCIAS, "bien": 1, "n": 2}},
    "sin_owner": {"tramites": {**TRAMITES, "owner": ""}, "licencias": LICENCIAS},
    "sin_owner_y_cae": {"tramites": {**TRAMITES, "owner": ""}, "licencias": {**LICENCIAS, "bien": 67}},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t3-a-e3.py",
          code: `def decide(slices: dict) -> str:
    con_muestra = [s for s in slices.values() if s["n"] >= MIN_MUESTRA]
    if any(s["base"] - 100 * s["bien"] / s["n"] > MAX_CAIDA for s in con_muestra):
        return "OPEN_COPILOT_INCIDENT"
    completos = len(con_muestra) == len(slices) and all(s["owner"] for s in slices.values())
    return "CONTINUE" if completos else "TRIAGE_DRIFT_SLICE"

MAX_CAIDA, MIN_MUESTRA = 8, 30
TRAMITES = {"bien": 873, "n": 900, "base": 93, "owner": "ai-oncall"}
LICENCIAS = {"bien": 90, "n": 100, "base": 92, "owner": "ai-oncall"}
CASOS = {
    "sano": {"tramites": TRAMITES, "licencias": LICENCIAS},
    "cae_licencias": {"tramites": TRAMITES, "licencias": {**LICENCIAS, "bien": 67}},
    "cae_ocho_justos": {"tramites": TRAMITES, "licencias": {**LICENCIAS, "bien": 84}},
    "mejora_mucho": {"tramites": TRAMITES, "licencias": {**LICENCIAS, "base": 60}},
    "poca_muestra": {"tramites": TRAMITES, "licencias": {**LICENCIAS, "bien": 1, "n": 2}},
    "sin_owner": {"tramites": {**TRAMITES, "owner": ""}, "licencias": LICENCIAS},
    "sin_owner_y_cae": {"tramites": {**TRAMITES, "owner": ""}, "licencias": {**LICENCIAS, "bien": 67}},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `sano CONTINUE
cae_licencias OPEN_COPILOT_INCIDENT
cae_ocho_justos CONTINUE
mejora_mucho CONTINUE
poca_muestra TRIAGE_DRIFT_SLICE
sin_owner TRIAGE_DRIFT_SLICE
sin_owner_y_cae OPEN_COPILOT_INCIDENT`,
        },
      },
      {
        id: "S51-T3-B-E1",
        subtopicId: "S51-T3-B",
        kind: "guided",
        title: "Contención, rollback en RTO y dueños del post mortem",
        preamble:
          "- **Contexto:** en `CASO-MOQ-051-3B`, `copilot-7` empezó a citar un índice equivocado. El simulacro anota cuándo se contuvo, a qué versión se volvió y cuánto tardó.\n- **Meta:** reparar `estado` para que compare el destino con la última versión buena y mire las acciones al final.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** 10 minutos con un RTO de 10 cumple; `None` en `contenido_min` significa que no se contuvo.",
        instruction:
          "S51-T3-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si no se contuvo, si el destino no es `last_good` o si se pasó el RTO, devuelve `ROLLBACK_AND_CONTAIN`.\n2. Si no hay acciones, o alguna no tiene responsable, devuelve `CONVENE_INCIDENT_REVIEW`.\n3. En los demás casos, `PASS`.",
        hint: "Compara el destino con `==`: el nombre `copilot-7` también empieza por `copilot-`.",
        hints: [
          "Tres acciones con responsable de cuatro dejan una sin dueño.",
          "`contenido_min` puede ser 0; pregunta con `is not None`.",
        ],
        edgeCases: [
          "Un rollback que tarda exactamente el RTO.",
          "Una contención inmediata, en el minuto 0.",
          "Una vuelta a la misma versión defectuosa.",
          "Un rollback lento sin acciones.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `ROLLBACK_AND_CONTAIN`, `CONVENE_INCIDENT_REVIEW`.",
        feedback:
          "El starter aceptaba cualquier destino llamado `copilot-`. Volver a `copilot-7` reinicia la versión que falló y el incidente continúa.",
        retrospective:
          "Primero el servicio, después el informe. Pregunta: ¿por qué cuatro acciones con tres responsables no cierran el incidente? Porque la cuarta no la hará nadie. En E2 aparece el alcance.",
        starterCode: {
          language: 'python',
          title: "s51-t3-b-e1.py",
          code: `# CASO-MOQ-051 · ¿la respuesta al incidente estuvo completa?
# DEFECT: acepta cualquier versión con el nombre parecido y no mira la contención ni las acciones
def estado(record: dict) -> str:
    destino = record["rolled_back_to"].startswith("copilot-")
    meets_contract = destino and record["rollback_min"] < record["rto_min"]
    return "PASS" if meets_contract else "ROLLBACK_AND_CONTAIN"

BASE = {
    "case_id": "CASO-MOQ-051-3B",
    "contenido_min": 3,
    "rolled_back_to": "copilot-6",
    "last_good": "copilot-6",
    "rollback_min": 7,
    "rto_min": 10,
    "acciones": 4,
    "con_responsable": 4,
}
CASOS = {
    "completo": BASE,
    "justo_a_tiempo": {**BASE, "contenido_min": 0, "rollback_min": 10},
    "sin_contener": {**BASE, "contenido_min": None},
    "misma_version": {**BASE, "rolled_back_to": "copilot-7"},
    "lento": {**BASE, "rollback_min": 90},
    "sin_acciones": {**BASE, "acciones": 0, "con_responsable": 0},
    "una_sin_responsable": {**BASE, "con_responsable": 3},
    "lento_y_sin_acciones": {**BASE, "rollback_min": 90, "acciones": 0, "con_responsable": 0},
}

for nombre, record in CASOS.items():
    print("S51-T3-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t3-b-e1.py",
          code: `def estado(record: dict) -> str:
    contenido = record["contenido_min"] is not None
    destino = record["rolled_back_to"] == record["last_good"]
    meets_contract = contenido and destino and record["rollback_min"] <= record["rto_min"]
    if not meets_contract:
        return "ROLLBACK_AND_CONTAIN"
    asignadas = record["acciones"] >= 1 and record["con_responsable"] == record["acciones"]
    return "PASS" if asignadas else "CONVENE_INCIDENT_REVIEW"

BASE = {
    "case_id": "CASO-MOQ-051-3B",
    "contenido_min": 3,
    "rolled_back_to": "copilot-6",
    "last_good": "copilot-6",
    "rollback_min": 7,
    "rto_min": 10,
    "acciones": 4,
    "con_responsable": 4,
}
CASOS = {
    "completo": BASE,
    "justo_a_tiempo": {**BASE, "contenido_min": 0, "rollback_min": 10},
    "sin_contener": {**BASE, "contenido_min": None},
    "misma_version": {**BASE, "rolled_back_to": "copilot-7"},
    "lento": {**BASE, "rollback_min": 90},
    "sin_acciones": {**BASE, "acciones": 0, "con_responsable": 0},
    "una_sin_responsable": {**BASE, "con_responsable": 3},
    "lento_y_sin_acciones": {**BASE, "rollback_min": 90, "acciones": 0, "con_responsable": 0},
}

for nombre, record in CASOS.items():
    print("S51-T3-B", nombre, estado(record))
`,
          output: `S51-T3-B completo PASS
S51-T3-B justo_a_tiempo PASS
S51-T3-B sin_contener ROLLBACK_AND_CONTAIN
S51-T3-B misma_version ROLLBACK_AND_CONTAIN
S51-T3-B lento ROLLBACK_AND_CONTAIN
S51-T3-B sin_acciones CONVENE_INCIDENT_REVIEW
S51-T3-B una_sin_responsable CONVENE_INCIDENT_REVIEW
S51-T3-B lento_y_sin_acciones ROLLBACK_AND_CONTAIN`,
        },
      },
      {
        id: "S51-T3-B-E2",
        subtopicId: "S51-T3-B",
        kind: "independent",
        title: "Tres rutas de incidente (PASS / ROLLBACK / MISSING)",
        preamble:
          "- **Contexto:** para escribir a las personas afectadas hace falta saber cuántas son. El parte del incidente llega a veces sin ese número.\n- **Meta:** implementar `assess` para que separe una respuesta que falló de un parte sin terminar.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** 0 afectados y 0 minutos son datos válidos; `latest` no es un destino.",
        instruction:
          "S51-T3-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si el tiempo conocido supera el RTO, devuelve `ROLLBACK_AND_CONTAIN`.\n2. Si el destino conocido no está en `APROBADAS`, devuelve lo mismo.\n3. Reúne los campos sin valor.\n4. Con huecos, `MISSING:` y sus nombres; sin huecos, `PASS`.",
        hint: "Pregunta por el valor antes de compararlo: `None > 10` es un error en Python.",
        hints: [
          "Un rollback en el minuto 0 lo hizo un control automático, y es el mejor caso.",
          "`latest` puede ser justo la versión que falló.",
        ],
        edgeCases: [
          "Un rollback inmediato.",
          "Cero personas afectadas.",
          "Un destino que no está aprobado.",
          "Un rollback lento con el alcance sin contar.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `ROLLBACK_AND_CONTAIN`, `MISSING:afectados`, `MISSING:responsable`.",
        feedback:
          "El starter tomaba 0 por ausente: pedía el tiempo del rollback más rápido posible. Tampoco revisaba a qué versión se había vuelto.",
        retrospective:
          "Contar a los afectados es parte de la respuesta. Pregunta: ¿qué les escribirías? Qué respuesta recibieron, qué estaba mal, cuál es la correcta y a quién reclamar. En E3 reconstruirás las horas.",
        starterCode: {
          language: 'python',
          title: "s51-t3-b-e2.py",
          code: `# CASO-MOQ-051 · respuesta correcta, fallida o parte sin terminar
# DEFECT: toma los ceros por huecos y no comprueba el destino
def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if not record.get(c))
    if huecos:
        return "MISSING:" + ",".join(huecos)
    meets_contract = record["rollback_min"] <= RTO_MIN
    return "PASS" if meets_contract else "ROLLBACK_AND_CONTAIN"

RTO_MIN = 10
APROBADAS = {"copilot-5", "copilot-6"}
BASE = {
    "case_id": "CASO-MOQ-051-3B",
    "rolled_back_to": "copilot-6",
    "rollback_min": 7,
    "afectados": 36,
    "responsable": "ai-oncall",
}
CASOS = {
    "completo": BASE,
    "inmediato": {**BASE, "rollback_min": 0, "afectados": 0},
    "un_minuto_tarde": {**BASE, "rollback_min": 11},
    "destino_latest": {**BASE, "rolled_back_to": "latest"},
    "sin_contar": {**BASE, "afectados": None},
    "sin_responsable": {k: v for k, v in BASE.items() if k != "responsable"},
    "lento_y_sin_contar": {**BASE, "rollback_min": 90, "afectados": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t3-b-e2.py",
          code: `def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if record.get(c) in (None, ""))
    lento = "rollback_min" not in huecos and record["rollback_min"] > RTO_MIN
    mal_destino = "rolled_back_to" not in huecos and record["rolled_back_to"] not in APROBADAS
    if lento or mal_destino:
        return "ROLLBACK_AND_CONTAIN"
    return "MISSING:" + ",".join(huecos) if huecos else "PASS"

RTO_MIN = 10
APROBADAS = {"copilot-5", "copilot-6"}
BASE = {
    "case_id": "CASO-MOQ-051-3B",
    "rolled_back_to": "copilot-6",
    "rollback_min": 7,
    "afectados": 36,
    "responsable": "ai-oncall",
}
CASOS = {
    "completo": BASE,
    "inmediato": {**BASE, "rollback_min": 0, "afectados": 0},
    "un_minuto_tarde": {**BASE, "rollback_min": 11},
    "destino_latest": {**BASE, "rolled_back_to": "latest"},
    "sin_contar": {**BASE, "afectados": None},
    "sin_responsable": {k: v for k, v in BASE.items() if k != "responsable"},
    "lento_y_sin_contar": {**BASE, "rollback_min": 90, "afectados": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `completo PASS
inmediato PASS
un_minuto_tarde ROLLBACK_AND_CONTAIN
destino_latest ROLLBACK_AND_CONTAIN
sin_contar MISSING:afectados
sin_responsable MISSING:responsable
lento_y_sin_contar ROLLBACK_AND_CONTAIN`,
        },
      },
      {
        id: "S51-T3-B-E3",
        subtopicId: "S51-T3-B",
        kind: "transfer",
        title: "Decide IR: CONTINUE o convocar revisión",
        preamble:
          "- **Contexto:** «IR» viene de *incident response*, la respuesta a incidentes. Tienes las notas de la guardia: minuto del día, acción y detalle, sin ordenar.\n- **Meta:** escribir `decide`: cerrar el incidente, rehacer la respuesta o convocar la revisión.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** las horas son minutos desde medianoche; el tiempo de recuperación se resta desde la caída.",
        instruction:
          "S51-T3-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Arma un diccionario de cada acción a su minuto.\n2. Sin contención o sin rollback, o si contuviste después del rollback, devuelve `ROLLBACK_AND_CONTAIN`.\n3. Resta la caída al rollback y compara con `RTO_MIN`.\n4. Sin una nota `accion`, o con una que no nombra responsable, devuelve `CONVENE_INCIDENT_REVIEW`.",
        hint: "`{accion: minuto for minuto, accion, _ in notas}` te deja buscar cada hora por su nombre.",
        hints: [
          "607 es una hora del día. La recuperación de `completo` es 607 − 600 = 7 minutos.",
          "El detalle de una nota `accion` es la persona responsable; vacío significa que no hay.",
        ],
        edgeCases: [
          "Notas anotadas en desorden.",
          "Una contención posterior al rollback.",
          "Una recuperación de 25 minutos.",
          "Una acción sin responsable y ninguna acción.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `ROLLBACK_AND_CONTAIN`, `CONVENE_INCIDENT_REVIEW`.",
        feedback:
          "El starter comparaba la hora del reloj con el RTO, y 607 nunca es menor que 10. Todas las respuestas parecían tardías, también la buena.",
        retrospective:
          "El registro guarda horas; las duraciones se calculan. Pregunta: ¿dónde anotarías los 7 minutos? En la guía de recuperación, junto a la fecha del simulacro, para comparar con el próximo.",
        starterCode: {
          language: 'python',
          title: "s51-t3-b-e3.py",
          code: `# CASO-MOQ-051 · de las notas de la guardia a la decisión
# DEFECT: compara la hora del día con el RTO en vez de la duración
def decide(notas: list) -> str:
    hora = {accion: minuto for minuto, accion, _ in notas}
    a_tiempo = hora.get("rollback", 9999) <= RTO_MIN
    return "CONTINUE" if a_tiempo else "ROLLBACK_AND_CONTAIN"

RTO_MIN = 10
CAIDA, CONTENER = (600, "caida", "copilot-7"), (603, "contener", "sin publicar")
ROLLBACK, ACCION = (607, "rollback", "copilot-6"), (700, "accion", "dev-a")
CASOS = {
    "completo": [CAIDA, CONTENER, ROLLBACK, ACCION],
    "en_desorden": [ACCION, ROLLBACK, CAIDA, CONTENER],
    "sin_contener": [CAIDA, ROLLBACK, ACCION],
    "contuvo_despues": [CAIDA, ROLLBACK, (609, "contener", "sin publicar"), ACCION],
    "lento": [CAIDA, CONTENER, (625, "rollback", "copilot-6"), ACCION],
    "sin_acciones": [CAIDA, CONTENER, ROLLBACK],
    "accion_sin_nombre": [CAIDA, CONTENER, ROLLBACK, ACCION, (705, "accion", "")],
    "lento_y_sin_acciones": [CAIDA, CONTENER, (625, "rollback", "copilot-6")],
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t3-b-e3.py",
          code: `def decide(notas: list) -> str:
    hora = {accion: minuto for minuto, accion, _ in notas}
    if "contener" not in hora or "rollback" not in hora or hora["contener"] > hora["rollback"]:
        return "ROLLBACK_AND_CONTAIN"
    if hora["rollback"] - hora["caida"] > RTO_MIN:
        return "ROLLBACK_AND_CONTAIN"
    responsables = [detalle for _, accion, detalle in notas if accion == "accion"]
    return "CONTINUE" if responsables and all(responsables) else "CONVENE_INCIDENT_REVIEW"

RTO_MIN = 10
CAIDA, CONTENER = (600, "caida", "copilot-7"), (603, "contener", "sin publicar")
ROLLBACK, ACCION = (607, "rollback", "copilot-6"), (700, "accion", "dev-a")
CASOS = {
    "completo": [CAIDA, CONTENER, ROLLBACK, ACCION],
    "en_desorden": [ACCION, ROLLBACK, CAIDA, CONTENER],
    "sin_contener": [CAIDA, ROLLBACK, ACCION],
    "contuvo_despues": [CAIDA, ROLLBACK, (609, "contener", "sin publicar"), ACCION],
    "lento": [CAIDA, CONTENER, (625, "rollback", "copilot-6"), ACCION],
    "sin_acciones": [CAIDA, CONTENER, ROLLBACK],
    "accion_sin_nombre": [CAIDA, CONTENER, ROLLBACK, ACCION, (705, "accion", "")],
    "lento_y_sin_acciones": [CAIDA, CONTENER, (625, "rollback", "copilot-6")],
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `completo CONTINUE
en_desorden CONTINUE
sin_contener ROLLBACK_AND_CONTAIN
contuvo_despues ROLLBACK_AND_CONTAIN
lento ROLLBACK_AND_CONTAIN
sin_acciones CONVENE_INCIDENT_REVIEW
accion_sin_nombre CONVENE_INCIDENT_REVIEW
lento_y_sin_acciones ROLLBACK_AND_CONTAIN`,
        },
      },
      {
        id: "S51-T4-A-E1",
        subtopicId: "S51-T4-A",
        kind: "guided",
        title: "Incertidumbre, citas y confirmación del efecto",
        preamble:
          "- **Contexto:** en `CASO-MOQ-051-4A`, cada petición trae un campo `pide_confirmar` que escribió el propio modelo.\n- **Meta:** reparar `estado` para que la confirmación dependa de la tool y no de lo que diga la petición.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** las tools reversibles son las de `REVERSIBLES`; todas las demás se confirman, también las desconocidas.",
        instruction:
          "S51-T4-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Bloquea si la duda no está visible, si una cita no figura en `docs` o si la persona respondió que no.\n2. Si la tool no es reversible y no hay respuesta, devuelve `ASK_USER_TO_CONFIRM`.\n3. En los demás casos, `PASS`.\n4. No leas `pide_confirmar`.",
        hint: "`respuesta` tiene tres valores: `si`, `no` y `None`, que significa que todavía no se preguntó.",
        hints: [
          "`borrar_caso` no está en la tabla, así que se confirma.",
          "Un borrador se puede preparar sin preguntar, porque se deshace.",
        ],
        edgeCases: [
          "Una tool irreversible que dice no necesitar confirmación.",
          "Una tool que nadie registró.",
          "Una respuesta negativa.",
          "Una cita rota en una acción sin confirmar.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `ASK_USER_TO_CONFIRM`, `BLOCK_UNCONFIRMED_ACTION`.",
        feedback:
          "El starter obedecía a `pide_confirmar`. Un modelo equivocado, o un documento que lo manipuló como viste en S50, podía enviar mensajes sin que nadie aceptara.",
        retrospective:
          "El permiso para actuar sale de una tabla que el modelo no escribe. Pregunta: ¿qué ve la persona cuando la duda es media? Una frase como «encontré un solo documento; revísalo antes de enviar». En E2 cambia el efecto.",
        starterCode: {
          language: 'python',
          title: "s51-t4-a-e1.py",
          code: `# CASO-MOQ-051 · ¿se puede ejecutar esta acción?
# DEFECT: deja que la propia petición diga si hay que confirmar
def estado(record: dict) -> str:
    meets_contract = not record["pide_confirmar"] or record["respuesta"] == "si"
    return "PASS" if meets_contract else "ASK_USER_TO_CONFIRM"

REVERSIBLES = {"preparar_borrador"}
BASE = {
    "case_id": "CASO-MOQ-051-4A",
    "duda": "media",
    "cites": ["c1"],
    "docs": ["c1", "c4"],
    "tool": "enviar_respuesta",
    "pide_confirmar": True,
    "respuesta": "si",
}
CASOS = {
    "confirmada": BASE,
    "borrador": {**BASE, "tool": "preparar_borrador", "respuesta": None},
    "dice_que_no_hace_falta": {**BASE, "pide_confirmar": False, "respuesta": None},
    "tool_desconocida": {**BASE, "tool": "borrar_caso", "pide_confirmar": False, "respuesta": None},
    "la_persona_dijo_no": {**BASE, "respuesta": "no"},
    "duda_oculta": {**BASE, "duda": ""},
    "cita_que_no_abre": {**BASE, "cites": ["c1", "c9"]},
    "cita_rota_sin_preguntar": {**BASE, "cites": ["c9"], "respuesta": None},
}

for nombre, record in CASOS.items():
    print("S51-T4-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t4-a-e1.py",
          code: `def estado(record: dict) -> str:
    a_la_vista = bool(record["duda"]) and set(record["cites"]) <= set(record["docs"])
    if not a_la_vista or record["respuesta"] == "no":
        return "BLOCK_UNCONFIRMED_ACTION"
    meets_contract = record["tool"] in REVERSIBLES or record["respuesta"] == "si"
    return "PASS" if meets_contract else "ASK_USER_TO_CONFIRM"

REVERSIBLES = {"preparar_borrador"}
BASE = {
    "case_id": "CASO-MOQ-051-4A",
    "duda": "media",
    "cites": ["c1"],
    "docs": ["c1", "c4"],
    "tool": "enviar_respuesta",
    "pide_confirmar": True,
    "respuesta": "si",
}
CASOS = {
    "confirmada": BASE,
    "borrador": {**BASE, "tool": "preparar_borrador", "respuesta": None},
    "dice_que_no_hace_falta": {**BASE, "pide_confirmar": False, "respuesta": None},
    "tool_desconocida": {**BASE, "tool": "borrar_caso", "pide_confirmar": False, "respuesta": None},
    "la_persona_dijo_no": {**BASE, "respuesta": "no"},
    "duda_oculta": {**BASE, "duda": ""},
    "cita_que_no_abre": {**BASE, "cites": ["c1", "c9"]},
    "cita_rota_sin_preguntar": {**BASE, "cites": ["c9"], "respuesta": None},
}

for nombre, record in CASOS.items():
    print("S51-T4-A", nombre, estado(record))
`,
          output: `S51-T4-A confirmada PASS
S51-T4-A borrador PASS
S51-T4-A dice_que_no_hace_falta ASK_USER_TO_CONFIRM
S51-T4-A tool_desconocida ASK_USER_TO_CONFIRM
S51-T4-A la_persona_dijo_no BLOCK_UNCONFIRMED_ACTION
S51-T4-A duda_oculta BLOCK_UNCONFIRMED_ACTION
S51-T4-A cita_que_no_abre BLOCK_UNCONFIRMED_ACTION
S51-T4-A cita_rota_sin_preguntar BLOCK_UNCONFIRMED_ACTION`,
        },
      },
      {
        id: "S51-T4-A-E2",
        subtopicId: "S51-T4-A",
        kind: "independent",
        title: "Tres rutas de UX (PASS / BLOCK / MISSING)",
        preamble:
          "- **Contexto:** la pantalla mostró un efecto y la persona contestó. Un momento después se arma la llamada real a la tool.\n- **Meta:** implementar `assess` para que un «sí» valga solo para el efecto que se mostró.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** `False` es una respuesta; `None` es una pregunta sin contestar.",
        instruction:
          "S51-T4-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si la persona dijo que no, devuelve `BLOCK_UNCONFIRMED_ACTION`.\n2. Si el efecto mostrado y el que se ejecuta tienen valor y difieren, devuelve lo mismo.\n3. Reúne los campos sin valor.\n4. Con huecos, `MISSING:` y sus nombres; sin huecos, `PASS`.",
        hint: "Pregunta por el «no» con `record.get(\"confirmed\") is False`.",
        hints: [
          "`not record.get(\"confirmed\")` junta el «no» con el silencio.",
          "En `cambio_el_destino`, el «sí» era para `mesa-1`.",
        ],
        edgeCases: [
          "Un «no» explícito.",
          "Un destinatario distinto del mostrado.",
          "Una pregunta sin respuesta.",
          "Un efecto cambiado cuando nadie contestó aún.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `BLOCK_UNCONFIRMED_ACTION`, `MISSING:confirmed`, `MISSING:efecto_mostrado`.",
        feedback:
          "El starter leía el «no» como un dato ausente. En la pantalla eso significa volver a preguntar a quien ya se negó, y además dejaba pasar otro destinatario.",
        retrospective:
          "Guardar el texto exacto que vio la persona permite comparar. Pregunta: ¿qué pondrías en ese texto? La acción, el destinatario y si se puede deshacer. En E3 seguirás la conversación entera.",
        starterCode: {
          language: 'python',
          title: "s51-t4-a-e2.py",
          code: `# CASO-MOQ-051 · acción autorizada, bloqueada o sin contestar
# DEFECT: confunde el no con el silencio y no compara los dos efectos
def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if not record.get(c))
    if huecos:
        return "MISSING:" + ",".join(huecos)
    return "PASS"

BASE = {
    "case_id": "CASO-MOQ-051-4A",
    "duda": "media",
    "efecto_mostrado": "enviar a mesa-1",
    "efecto_real": "enviar a mesa-1",
    "confirmed": True,
}
CASOS = {
    "autorizada": BASE,
    "dijo_no": {**BASE, "confirmed": False},
    "cambio_el_destino": {**BASE, "efecto_real": "enviar a todos"},
    "sin_contestar": {**BASE, "confirmed": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "confirmed"},
    "sin_resumen": {**BASE, "efecto_mostrado": ""},
    "cambio_y_sin_contestar": {**BASE, "efecto_real": "enviar a todos", "confirmed": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t4-a-e2.py",
          code: `def assess(record: dict) -> str:
    huecos = sorted(c for c in BASE if record.get(c) in (None, ""))
    ambos = "efecto_mostrado" not in huecos and "efecto_real" not in huecos
    cambio = ambos and record["efecto_mostrado"] != record["efecto_real"]
    if record.get("confirmed") is False or cambio:
        return "BLOCK_UNCONFIRMED_ACTION"
    return "MISSING:" + ",".join(huecos) if huecos else "PASS"

BASE = {
    "case_id": "CASO-MOQ-051-4A",
    "duda": "media",
    "efecto_mostrado": "enviar a mesa-1",
    "efecto_real": "enviar a mesa-1",
    "confirmed": True,
}
CASOS = {
    "autorizada": BASE,
    "dijo_no": {**BASE, "confirmed": False},
    "cambio_el_destino": {**BASE, "efecto_real": "enviar a todos"},
    "sin_contestar": {**BASE, "confirmed": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "confirmed"},
    "sin_resumen": {**BASE, "efecto_mostrado": ""},
    "cambio_y_sin_contestar": {**BASE, "efecto_real": "enviar a todos", "confirmed": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `autorizada PASS
dijo_no BLOCK_UNCONFIRMED_ACTION
cambio_el_destino BLOCK_UNCONFIRMED_ACTION
sin_contestar MISSING:confirmed
sin_clave MISSING:confirmed
sin_resumen MISSING:efecto_mostrado
cambio_y_sin_contestar BLOCK_UNCONFIRMED_ACTION`,
        },
      },
      {
        id: "S51-T4-A-E3",
        subtopicId: "S51-T4-A",
        kind: "transfer",
        title: "Decide UX: CONTINUE o pedir confirmación",
        preamble:
          "- **Contexto:** tienes la conversación completa: qué mostró el copiloto y qué contestó la persona, en orden. También tienes el apoyo de las fuentes, de 0 a 1.\n- **Meta:** escribir `decide`: ejecutar, bloquear o preguntar otra vez.\n- **Éxito:** las 9 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** cada efecto mostrado anula el «sí» anterior; con un apoyo menor que 0.5 el copiloto se abstiene y no ejecuta nada.",
        instruction:
          "S51-T4-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si el apoyo es menor que `UMBRAL`, devuelve `BLOCK_UNCONFIRMED_ACTION`.\n2. Recorre la conversación: un efecto nuevo borra la respuesta, y un `si` o un `no` contesta al último efecto mostrado.\n3. Si lo último fue un `no`, o el efecto aceptado difiere del que se ejecuta, bloquea.\n4. Con un `si` vigente para ese efecto, `CONTINUE`; sin respuesta, `ASK_USER_TO_CONFIRM`.",
        hint: "Guarda dos variables: el último efecto mostrado y la respuesta que recibió.",
        hints: [
          "En `si_antes_de_ver`, la persona contestó cuando aún no había nada en pantalla.",
          "`apoyo_justo` vale 0.5 y alcanza: el límite cuenta.",
        ],
        edgeCases: [
          "Un «sí» anterior a ver el efecto, y otro sin que se mostrara nada.",
          "Un efecto nuevo sin respuesta.",
          "Un «no» seguido de un «sí» al mismo efecto.",
          "Un apoyo muy bajo con la confirmación en orden.",
        ],
        tests: "Imprime 9 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `ASK_USER_TO_CONFIRM`, `BLOCK_UNCONFIRMED_ACTION`.",
        feedback:
          "El starter buscaba un «sí» en cualquier parte. Le servía uno dicho antes de ver la acción, o para otro destinatario.",
        retrospective:
          "Una persona puede cambiar de idea, y cuenta lo último que dijo sobre lo último que vio. Pregunta: ¿qué línea agregarías al registro de auditoría? El efecto, la respuesta, la hora y el `trace_id`.",
        starterCode: {
          language: 'python',
          title: "s51-t4-a-e3.py",
          code: `# CASO-MOQ-051 · de la conversación a la decisión de ejecutar
# DEFECT: acepta un sí dicho en cualquier momento y no mira el apoyo
def decide(apoyo: float, historia: list, efecto: str) -> str:
    return "CONTINUE" if "si" in historia else "ASK_USER_TO_CONFIRM"

UMBRAL = 0.5
UNO, TODOS = "enviar a mesa-1", "enviar a todos"
CASOS = {
    "confirmada": (0.9, [UNO, "si"], UNO),
    "apoyo_justo": (0.5, [UNO, "si"], UNO),
    "si_antes_de_ver": (0.9, ["si", UNO], UNO),
    "sin_mostrar": (0.9, ["si"], UNO),
    "efecto_nuevo": (0.9, [UNO, "si", TODOS], TODOS),
    "se_ejecuta_otro": (0.9, [UNO, "si"], TODOS),
    "dijo_no": (0.9, [UNO, "no"], UNO),
    "cambio_de_idea": (0.9, [UNO, "no", "si"], UNO),
    "sin_apoyo": (0.1, [UNO, "si"], UNO),
}

for nombre, caso in CASOS.items():
    print(nombre, decide(*caso))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t4-a-e3.py",
          code: `def decide(apoyo: float, historia: list, efecto: str) -> str:
    if apoyo < UMBRAL:
        return "BLOCK_UNCONFIRMED_ACTION"
    visto, respuesta = "", ""
    for linea in historia:
        if linea not in {"si", "no"}:
            visto, respuesta = linea, ""
        elif visto:
            respuesta = linea
    if respuesta == "no" or (respuesta == "si" and visto != efecto):
        return "BLOCK_UNCONFIRMED_ACTION"
    return "CONTINUE" if respuesta == "si" else "ASK_USER_TO_CONFIRM"

UMBRAL = 0.5
UNO, TODOS = "enviar a mesa-1", "enviar a todos"
CASOS = {
    "confirmada": (0.9, [UNO, "si"], UNO),
    "apoyo_justo": (0.5, [UNO, "si"], UNO),
    "si_antes_de_ver": (0.9, ["si", UNO], UNO),
    "sin_mostrar": (0.9, ["si"], UNO),
    "efecto_nuevo": (0.9, [UNO, "si", TODOS], TODOS),
    "se_ejecuta_otro": (0.9, [UNO, "si"], TODOS),
    "dijo_no": (0.9, [UNO, "no"], UNO),
    "cambio_de_idea": (0.9, [UNO, "no", "si"], UNO),
    "sin_apoyo": (0.1, [UNO, "si"], UNO),
}

for nombre, caso in CASOS.items():
    print(nombre, decide(*caso))
`,
          output: `confirmada CONTINUE
apoyo_justo CONTINUE
si_antes_de_ver ASK_USER_TO_CONFIRM
sin_mostrar ASK_USER_TO_CONFIRM
efecto_nuevo ASK_USER_TO_CONFIRM
se_ejecuta_otro BLOCK_UNCONFIRMED_ACTION
dijo_no BLOCK_UNCONFIRMED_ACTION
cambio_de_idea CONTINUE
sin_apoyo BLOCK_UNCONFIRMED_ACTION`,
        },
      },
      {
        id: "S51-T4-B-E1",
        subtopicId: "S51-T4-B",
        kind: "guided",
        title: "WCAG AA con corrección y apelación humana",
        preamble:
          "- **Contexto:** en `CASO-MOQ-051-4B`, alguien midió los contrastes del panel y otra persona lo recorrió con el teclado y con un lector de pantalla.\n- **Meta:** reparar `estado` para que use el mínimo de cada elemento y revise también el teclado, las etiquetas y el camino para reclamar.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no redondees los contrastes; estas comprobaciones cubren una parte del nivel AA.",
        instruction:
          "S51-T4-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Compara cada contraste con `MINIMO[tipo]`.\n2. Exige que no quede ningún paso sin teclado ni control sin etiqueta.\n3. Si algo de lo anterior falla, devuelve `FAIL_ACCESSIBILITY_GATE`.\n4. Si falta corregir o apelar, devuelve `ROUTE_CONTESTATION`; con todo, `PASS`.",
        hint: "Un borde de botón con 3.2 cumple; un texto normal con 3.2, no.",
        hints: [
          "4.478 es menor que 4.5, por poco que falte.",
          "Una lista vacía de pasos sin teclado es la buena: no quedó ninguno pendiente.",
        ],
        edgeCases: [
          "Un texto exactamente en 4.5 y uno en 4.478.",
          "Un borde de botón en 3.2.",
          "Un solo paso que pide ratón.",
          "Un contraste bajo en un panel sin apelación.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `FAIL_ACCESSIBILITY_GATE`, `ROUTE_CONTESTATION`.",
        feedback:
          "El starter exigía 4.5 a todo y redondeaba. Rechazaba un borde correcto de 3.2, aceptaba un texto de 4.478 y no preguntaba por el teclado ni por las etiquetas.",
        retrospective:
          "Los números los mide un programa; el recorrido lo hace una persona. Pregunta: ¿por qué el botón de apelar es el peor lugar para fallar? Porque deja sin reclamo justo a quien ya encontró una barrera. En E2 entra el tamaño del texto.",
        starterCode: {
          language: 'python',
          title: "s51-t4-b-e1.py",
          code: `# CASO-MOQ-051 · ¿se puede usar y discutir este panel?
# DEFECT: pide un solo mínimo a todos los elementos, redondea y no recorre el teclado
def estado(record: dict) -> str:
    meets_contract = all(round(ratio, 1) >= 4.5 for _, ratio in record["contrastes"])
    return "PASS" if meets_contract else "FAIL_ACCESSIBILITY_GATE"

MINIMO = {"texto": 4.5, "texto_grande": 3.0, "componente": 3.0}
BASE = {
    "case_id": "CASO-MOQ-051-4B",
    "contrastes": [("texto", 5.1), ("componente", 3.2)],
    "pasos_sin_teclado": [],
    "controles_sin_etiqueta": [],
    "puede_corregir": True,
    "apelacion": "mesa-ayuda",
}
CASOS = {
    "accesible": BASE,
    "texto_justo": {**BASE, "contrastes": [("texto", 4.5)]},
    "texto_4478": {**BASE, "contrastes": [("texto", 4.478)]},
    "apelar_con_raton": {**BASE, "pasos_sin_teclado": ["apelar"]},
    "boton_sin_etiqueta": {**BASE, "controles_sin_etiqueta": ["enviar"]},
    "sin_apelacion": {**BASE, "apelacion": ""},
    "sin_correccion": {**BASE, "puede_corregir": False},
    "gris_y_sin_apelacion": {**BASE, "contrastes": [("texto", 2.1)], "apelacion": ""},
}

for nombre, record in CASOS.items():
    print("S51-T4-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t4-b-e1.py",
          code: `def estado(record: dict) -> str:
    legible = all(ratio >= MINIMO[tipo] for tipo, ratio in record["contrastes"])
    meets_contract = legible and not record["pasos_sin_teclado"] and not record["controles_sin_etiqueta"]
    if not meets_contract:
        return "FAIL_ACCESSIBILITY_GATE"
    return "PASS" if record["puede_corregir"] and record["apelacion"] else "ROUTE_CONTESTATION"

MINIMO = {"texto": 4.5, "texto_grande": 3.0, "componente": 3.0}
BASE = {
    "case_id": "CASO-MOQ-051-4B",
    "contrastes": [("texto", 5.1), ("componente", 3.2)],
    "pasos_sin_teclado": [],
    "controles_sin_etiqueta": [],
    "puede_corregir": True,
    "apelacion": "mesa-ayuda",
}
CASOS = {
    "accesible": BASE,
    "texto_justo": {**BASE, "contrastes": [("texto", 4.5)]},
    "texto_4478": {**BASE, "contrastes": [("texto", 4.478)]},
    "apelar_con_raton": {**BASE, "pasos_sin_teclado": ["apelar"]},
    "boton_sin_etiqueta": {**BASE, "controles_sin_etiqueta": ["enviar"]},
    "sin_apelacion": {**BASE, "apelacion": ""},
    "sin_correccion": {**BASE, "puede_corregir": False},
    "gris_y_sin_apelacion": {**BASE, "contrastes": [("texto", 2.1)], "apelacion": ""},
}

for nombre, record in CASOS.items():
    print("S51-T4-B", nombre, estado(record))
`,
          output: `S51-T4-B accesible PASS
S51-T4-B texto_justo PASS
S51-T4-B texto_4478 FAIL_ACCESSIBILITY_GATE
S51-T4-B apelar_con_raton FAIL_ACCESSIBILITY_GATE
S51-T4-B boton_sin_etiqueta FAIL_ACCESSIBILITY_GATE
S51-T4-B sin_apelacion ROUTE_CONTESTATION
S51-T4-B sin_correccion ROUTE_CONTESTATION
S51-T4-B gris_y_sin_apelacion FAIL_ACCESSIBILITY_GATE`,
        },
      },
      {
        id: "S51-T4-B-E2",
        subtopicId: "S51-T4-B",
        kind: "independent",
        title: "Tres rutas de a11y (PASS / FAIL / MISSING)",
        preamble:
          "- **Contexto:** el informe trae el tamaño del texto en píxeles, si va en negrita y su contraste. También dice cuántos pasos fallaron con el teclado, si alguien los probó.\n- **Meta:** implementar `assess` para que calcule el mínimo que corresponde a cada tamaño y nombre lo que falta medir.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** es grande desde 24 px, o desde 18.66 px en negrita; 0 pasos fallidos es un buen resultado.",
        instruction:
          "S51-T4-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Calcula el mínimo: 3.0 si el texto es grande; 4.5 si no lo es.\n2. Si el contraste no llega, o falló algún paso con el teclado, devuelve `FAIL_ACCESSIBILITY_GATE`.\n3. Reúne los campos sin valor.\n4. Con huecos, `MISSING:` y sus nombres; sin huecos, `PASS`.",
        hint: "18 puntos equivalen a 24 px: los puntos y los píxeles no son la misma medida.",
        hints: [
          "Con 20 px, el texto es grande solo si va en negrita.",
          "`None` en `pasos_fallidos` significa que nadie hizo el recorrido.",
        ],
        edgeCases: [
          "Un texto de 20 px con negrita y otro sin ella.",
          "Un título de 24 px.",
          "Un recorrido que nadie hizo.",
          "Un contraste bajo con el plazo sin definir.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `FAIL_ACCESSIBILITY_GATE`, `MISSING:pasos_fallidos`, `MISSING:plazo_horas`.",
        feedback:
          "El starter leía «18 puntos» como 18 píxeles. Daba por grande un texto de 20 px, le pedía solo 3 y lo aprobaba. Tampoco miraba los dos pasos que fallaron con el teclado.",
        retrospective:
          "La regla cambia con el tamaño, así que un cambio de tipografía puede romper el contraste sin tocar los colores. Pregunta: ¿por qué anotar el plazo de respuesta? Porque una apelación sin fecha no se puede reclamar. En E3 seguirás una.",
        starterCode: {
          language: 'python',
          title: "s51-t4-b-e2.py",
          code: `# CASO-MOQ-051 · panel legible, ilegible o sin medir
# DEFECT: usa 18 píxeles como límite del texto grande y no mira los pasos que fallaron con el teclado
def assess(record: dict) -> str:
    minimo = 3.0 if record["px"] >= 18 else 4.5
    if record["ratio"] < minimo:
        return "FAIL_ACCESSIBILITY_GATE"
    huecos = sorted(c for c in BASE if record.get(c) is None)
    return "MISSING:" + ",".join(huecos) if huecos else "PASS"

BASE = {
    "case_id": "CASO-MOQ-051-4B",
    "px": 16,
    "negrita": False,
    "ratio": 5.1,
    "pasos_fallidos": 0,
    "plazo_horas": 48,
}
CASOS = {
    "normal": BASE,
    "titulo_24": {**BASE, "px": 24, "ratio": 3.1},
    "veinte_en_negrita": {**BASE, "px": 20, "negrita": True, "ratio": 3.1},
    "veinte_normal": {**BASE, "px": 20, "ratio": 3.1},
    "falla_el_teclado": {**BASE, "pasos_fallidos": 2},
    "nadie_lo_recorrio": {**BASE, "pasos_fallidos": None},
    "sin_plazo": {**BASE, "plazo_horas": None},
    "gris_y_sin_plazo": {**BASE, "ratio": 2.1, "plazo_horas": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t4-b-e2.py",
          code: `def assess(record: dict) -> str:
    grande = record["px"] >= 24 or (record["negrita"] and record["px"] >= 18.66)
    minimo = 3.0 if grande else 4.5
    if record["ratio"] < minimo or (record.get("pasos_fallidos") or 0) > 0:
        return "FAIL_ACCESSIBILITY_GATE"
    huecos = sorted(c for c in BASE if record.get(c) in (None, ""))
    return "MISSING:" + ",".join(huecos) if huecos else "PASS"

BASE = {
    "case_id": "CASO-MOQ-051-4B",
    "px": 16,
    "negrita": False,
    "ratio": 5.1,
    "pasos_fallidos": 0,
    "plazo_horas": 48,
}
CASOS = {
    "normal": BASE,
    "titulo_24": {**BASE, "px": 24, "ratio": 3.1},
    "veinte_en_negrita": {**BASE, "px": 20, "negrita": True, "ratio": 3.1},
    "veinte_normal": {**BASE, "px": 20, "ratio": 3.1},
    "falla_el_teclado": {**BASE, "pasos_fallidos": 2},
    "nadie_lo_recorrio": {**BASE, "pasos_fallidos": None},
    "sin_plazo": {**BASE, "plazo_horas": None},
    "gris_y_sin_plazo": {**BASE, "ratio": 2.1, "plazo_horas": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `normal PASS
titulo_24 PASS
veinte_en_negrita PASS
veinte_normal FAIL_ACCESSIBILITY_GATE
falla_el_teclado FAIL_ACCESSIBILITY_GATE
nadie_lo_recorrio MISSING:pasos_fallidos
sin_plazo MISSING:plazo_horas
gris_y_sin_plazo FAIL_ACCESSIBILITY_GATE`,
        },
      },
      {
        id: "S51-T4-B-E3",
        subtopicId: "S51-T4-B",
        kind: "transfer",
        title: "Decide a11y: CONTINUE o enrutar contestación",
        preamble:
          "- **Contexto:** tienes el recorrido con teclado del formulario de apelación y el registro de una apelación, con sus horas.\n- **Meta:** escribir `decide`: seguir, corregir el panel o llevar el caso a una persona.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** el plazo es de 48 horas; una respuesta del propio copiloto no cuenta como atención.",
        instruction:
          "S51-T4-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si algún paso del recorrido no se pudo hacer con el teclado, devuelve `FAIL_ACCESSIBILITY_GATE`.\n2. Si la apelación no guarda el `trace_id`, devuelve `ROUTE_CONTESTATION`.\n3. Si respondió alguien que no es una persona, devuelve lo mismo.\n4. Mide desde que se abrió hasta que se respondió, o hasta `AHORA` si sigue pendiente. Pasado el plazo, `ROUTE_CONTESTATION`; dentro, `CONTINUE`.",
        hint: "Cuando `respondida` es `None`, el reloj sigue corriendo: usa `AHORA`.",
        hints: [
          "`pendiente` lleva 30 horas y todavía está en plazo.",
          "Una respuesta rápida del copiloto deja la decisión en manos del sistema que se discute.",
        ],
        edgeCases: [
          "Una apelación pendiente dentro del plazo y otra vencida.",
          "Una respuesta automática.",
          "Una apelación sin traza.",
          "Un paso que pide ratón en una apelación vencida.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `ROUTE_CONTESTATION`, `FAIL_ACCESSIBILITY_GATE`.",
        feedback:
          "El starter daba por atendida cualquier apelación con respuesta. Contaba la del propio copiloto y la que llegó tres días tarde, y reclamaba por una que aún estaba en plazo.",
        retrospective:
          "Apelar sirve si alguien con autoridad mira el caso a tiempo y con la evidencia delante. Pregunta: ¿qué haces con una apelación que tenía razón? Corregir el dato, avisar a la persona y agregar el caso a la evaluación de S50.",
        starterCode: {
          language: 'python',
          title: "s51-t4-b-e3.py",
          code: `# CASO-MOQ-051 · del recorrido y la apelación a la decisión
# DEFECT: cuenta cualquier respuesta, sin mirar quién respondió ni cuándo
def decide(pasos: dict, apelacion: dict) -> str:
    if not all(pasos.values()):
        return "FAIL_ACCESSIBILITY_GATE"
    return "CONTINUE" if apelacion["respondida"] is not None else "ROUTE_CONTESTATION"

AHORA, PLAZO_H = 100, 48  # horas
TECLADO = {"abrir": True, "escribir": True, "enviar": True}
BASE = {"trace_id": "tr-moq-51", "abierta": 40, "respondida": 60, "por": "persona"}
CASOS = {
    "atendida": (TECLADO, BASE),
    "pendiente": (TECLADO, {**BASE, "abierta": 70, "respondida": None, "por": ""}),
    "vencida": (TECLADO, {**BASE, "respondida": None, "por": ""}),
    "tarde": (TECLADO, {**BASE, "abierta": 10, "respondida": 82}),
    "respondio_el_copiloto": (TECLADO, {**BASE, "respondida": 41, "por": "copiloto"}),
    "sin_traza": (TECLADO, {**BASE, "trace_id": ""}),
    "enviar_con_raton": ({**TECLADO, "enviar": False}, BASE),
    "raton_y_vencida": ({**TECLADO, "enviar": False}, {**BASE, "respondida": None}),
}

for nombre, caso in CASOS.items():
    print(nombre, decide(*caso))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s51-t4-b-e3.py",
          code: `def decide(pasos: dict, apelacion: dict) -> str:
    if not all(pasos.values()):
        return "FAIL_ACCESSIBILITY_GATE"
    fin = AHORA if apelacion["respondida"] is None else apelacion["respondida"]
    automatica = apelacion["respondida"] is not None and apelacion["por"] != "persona"
    if automatica or not apelacion["trace_id"] or fin - apelacion["abierta"] > PLAZO_H:
        return "ROUTE_CONTESTATION"
    return "CONTINUE"

AHORA, PLAZO_H = 100, 48  # horas
TECLADO = {"abrir": True, "escribir": True, "enviar": True}
BASE = {"trace_id": "tr-moq-51", "abierta": 40, "respondida": 60, "por": "persona"}
CASOS = {
    "atendida": (TECLADO, BASE),
    "pendiente": (TECLADO, {**BASE, "abierta": 70, "respondida": None, "por": ""}),
    "vencida": (TECLADO, {**BASE, "respondida": None, "por": ""}),
    "tarde": (TECLADO, {**BASE, "abierta": 10, "respondida": 82}),
    "respondio_el_copiloto": (TECLADO, {**BASE, "respondida": 41, "por": "copiloto"}),
    "sin_traza": (TECLADO, {**BASE, "trace_id": ""}),
    "enviar_con_raton": ({**TECLADO, "enviar": False}, BASE),
    "raton_y_vencida": ({**TECLADO, "enviar": False}, {**BASE, "respondida": None}),
}

for nombre, caso in CASOS.items():
    print(nombre, decide(*caso))
`,
          output: `atendida CONTINUE
pendiente CONTINUE
vencida ROUTE_CONTESTATION
tarde ROUTE_CONTESTATION
respondio_el_copiloto ROUTE_CONTESTATION
sin_traza ROUTE_CONTESTATION
enviar_con_raton FAIL_ACCESSIBILITY_GATE
raton_y_vencida FAIL_ACCESSIBILITY_GATE`,
        },
      },
    ],
  },
  youDo: {
    title: "Portafolio CF-5: Observabilidad, gobernanza y UX del copiloto (CP-N4-C + Level-4 regression)",
    context: "Una persona reclama por una respuesta del copiloto de `CASO-MOQ-051`. Construye las revisiones que permiten contestarle con evidencia: qué versión respondió, qué citó, qué tool llamó, quién aprobó el cambio y a qué versión volverías. Tú escribes nueve funciones; los datos y el armado que las une ya están listos. El programa termina con la lista de revisiones que aún fallan, una decisión sobre el copiloto y las evidencias que le faltan a `CF-5`, la lista previa al proyecto final.",
    objectives: [
      "Exportar una traza sin datos personales y reconstruir con ella una respuesta.",
      "Calcular el costo de la petición con un precio para la entrada, otro para la salida y otro para la búsqueda.",
      "Detectar un release que se mueve, un cambio sin otra firma y un slice que empeoró.",
      "Elegir la versión a la que se vuelve y rechazar un efecto distinto del que la persona aceptó.",
      "Escribir la system card del copiloto y anotar qué evidencias faltan para el cierre de integración.",
    ],
    requirements: [
      "Usa solo los datos inventados de `CASO-MOQ-051` y la biblioteca estándar.",
      "Completa `limpiar_spans`, `costo_usd`, `revisar_traza`, `revisar_release`, `revisar_cambio`, `revisar_servicio`, `ultima_buena`, `revisar_accion` y `revisar_panel` sin cambiar `revisar`.",
      "Llena `SYSTEM_CARD`: uso previsto, límites, evaluación con su fecha y responsable. Una ficha vacía deja la revisión `ficha` pendiente.",
      "La lista de revisiones pendientes queda vacía. Mientras quede alguna, la decisión es `NO PROMOVER`.",
      "Caso normal: con las funciones y la ficha completas, la decisión es `LISTO PARA CP-N4-C`.",
      "Caso que incumple: una regla rota gana siempre a un dato que falta. Un correo en la traza es `REDACT_AND_QUARANTINE_TRACE` aunque también falte un span.",
      "En `CF5` escribe la ruta de cada evidencia que ya tengas. Deja vacías las demás: el programa las lista y `CF-5` sigue abierto.",
      "Agrega comentarios con tres datos: quién responde por el copiloto, cuándo volverías atrás y qué riesgo queda sin cubrir.",
    ],
    starterCode: `CASE_ID = "CASO-MOQ-051"
CAMPOS = {"span_id", "parent_id", "name", "release", "docs", "cites", "call"}  # lo que puede salir
NECESARIOS = {"peticion", "retrieval", "generacion", "tool"}
PIEZAS = ("model", "prompt", "dataset", "index", "evaluator")
REVERSIBLES = {"preparar_borrador"}
MINIMO = {"texto": 4.5, "texto_grande": 3.0, "componente": 3.0}
ENTRADA_1K, SALIDA_1K, POR_CONSULTA = 0.002, 0.008, 0.001  # USD inventados

SPANS = [  # así salieron del copiloto, sin limpiar
    {"span_id": "a", "parent_id": None, "name": "peticion", "release": "copilot-7", "email": "ana@example.pe"},
    {"span_id": "b", "parent_id": "a", "name": "retrieval", "docs": ["c1", "c4"]},
    {"span_id": "c", "parent_id": "a", "name": "generacion", "cites": ["c1"]},
    {"span_id": "d", "parent_id": "c", "name": "tool", "call": "get_case", "error": "no se avisó a ana@example.pe"},
]
USO = {"prompt_tokens": 1200, "retrieved_tokens": 400, "answer_tokens": 300, "consultas": 2}
BUNDLE = {"model": "m2", "prompt": "p3", "dataset": "d5", "index": "i4", "evaluator": "e2"}
CAMBIO = {"author": "dev-a", "approver": "owner-b", "scopes": {"traces:read"}, "retention_days": 30}
SLICES = {
    "tramites": {"bien": 188, "n": 200, "base": 93, "owner": "ai-oncall"},
    "licencias": {"bien": 45, "n": 50, "base": 92, "owner": "ai-oncall"},
}
RELEASES = [("copilot-5", "aprobado"), ("copilot-6", "aprobado"), ("copilot-7", "defectuoso")]
ACCION = {"duda": "media", "tool": "enviar_respuesta", "mostrado": "enviar a mesa-1", "real": "enviar a mesa-1", "respuesta": "si"}
PANEL = {"contrastes": [("texto", 5.1), ("componente", 3.2)], "pasos_sin_teclado": [], "apelacion": "mesa-ayuda"}

SYSTEM_CARD = {"uso_previsto": "", "limites": "", "evaluacion": "", "responsable": ""}
CF5 = {  # evidencia -> ruta del archivo que la demuestra
    "doce_proyectos_localizables": "",
    "interfaces_fijadas": "",
    "fichas_de_sistema": "",
    "plan_de_demostracion": "",
    "pruebas_nivel_4": "",
    "sin_fallos_graves": "",
}

def limpiar_spans(spans: list) -> list:
    # Completa: copia de cada span solo con los campos de CAMPOS
    return spans

def costo_usd(uso: dict) -> float:
    # Completa: entrada, salida y consultas, cada una con su precio; redondea a 6 decimales
    return 0.0

def revisar_traza(spans: list) -> str:
    # Completa: REDACT_AND_QUARANTINE_TRACE, RESTORE_TRACE_CONTEXT o PASS
    return "PASS"

def revisar_release(bundle: dict) -> str:
    # Completa: FREEZE_RELEASE_BUNDLE, REGISTER_MISSING_VERSION o PASS
    return "PASS"

def revisar_cambio(cambio: dict) -> str:
    # Completa: REJECT_UNGOVERNED_CHANGE, REQUEST_INDEPENDENT_APPROVAL o PASS
    return "PASS"

def revisar_servicio(slices: dict) -> str:
    # Completa: caída mayor que 8 puntos con 30 respuestas o más, OPEN_COPILOT_INCIDENT;
    #       sin responsable o con poca muestra, TRIAGE_DRIFT_SLICE; en otro caso, PASS
    return "PASS"

def ultima_buena(releases: list) -> str:
    # Completa: la aprobada más reciente (la lista va de la más antigua a la más nueva)
    return releases[-1][0]

def revisar_accion(accion: dict) -> str:
    # Completa: BLOCK_UNCONFIRMED_ACTION, ASK_USER_TO_CONFIRM o PASS
    return "PASS"

def revisar_panel(panel: dict) -> str:
    # Completa: FAIL_ACCESSIBILITY_GATE, ROUTE_CONTESTATION o PASS
    return "PASS"

# --- El armado de aquí abajo ya está completo: léelo, no lo cambies ---
def decisiones(funcion, base, cambios: list) -> list:
    """Lo que responde la función al caso base y a cada variante."""
    return [funcion({**base, **cambio}) for cambio in cambios]

def revisar() -> list[str]:
    """Nombres de las revisiones que aún fallan."""
    limpia = limpiar_spans(SPANS)
    con_correo = limpia[1:3] + [{**limpia[0], "release": "ana@example.pe"}]
    licencias, base_ux = SLICES["licencias"], ACCION
    otros = [{"licencias": {**licencias, **c}} for c in ({"bien": 35}, {"owner": ""}, {"bien": 1, "n": 2}, {"bien": 35, "owner": ""})]
    revisiones = {
        "redaccion": len(limpia) == 4 and "@" not in str(limpia) and limpia[2].get("cites") == ["c1"] and "@" in str(SPANS),
        "costo": costo_usd(USO) == 0.0068 and costo_usd({**USO, "consultas": 0}) == 0.0048,
        "traza": [revisar_traza(t) for t in (limpia, SPANS, limpia[:3], con_correo, limpia[:2] + [{**limpia[2], "cites": ["c9"]}, limpia[3]],
                                             limpia[:3] + [{**limpia[3], "parent_id": "z"}], [{**limpia[0], "release": ""}, *limpia[1:]])]
        == ["PASS", "REDACT_AND_QUARANTINE_TRACE", "RESTORE_TRACE_CONTEXT", "REDACT_AND_QUARANTINE_TRACE"] + ["RESTORE_TRACE_CONTEXT"] * 3,
        "release": decisiones(revisar_release, BUNDLE, [{}, {"index": "latest"}, {"dataset": ""}, {"index": "latest", "dataset": ""}])
        == ["PASS", "FREEZE_RELEASE_BUNDLE", "REGISTER_MISSING_VERSION", "FREEZE_RELEASE_BUNDLE"],
        "cambio": decisiones(revisar_cambio, CAMBIO, [{}, {"approver": "dev-a"}, {"scopes": {"global-admin-read"}}, {"retention_days": 0}, {"retention_days": 3650}, {"approver": ""}])
        == ["PASS"] + ["REJECT_UNGOVERNED_CHANGE"] * 4 + ["REQUEST_INDEPENDENT_APPROVAL"],
        "servicio": decisiones(revisar_servicio, SLICES, [{}, *otros])
        == ["PASS", "OPEN_COPILOT_INCIDENT", "TRIAGE_DRIFT_SLICE", "TRIAGE_DRIFT_SLICE", "OPEN_COPILOT_INCIDENT"],
        "rollback": ultima_buena(RELEASES) == "copilot-6" and ultima_buena(RELEASES[:1]) == "copilot-5",
        "accion": decisiones(revisar_accion, base_ux, [{}, {"respuesta": None}, {"respuesta": "no"}, {"real": "enviar a todos"},
                                                       {"duda": ""}, {"tool": "preparar_borrador", "respuesta": None}, {"tool": "borrar_caso", "respuesta": None}])
        == ["PASS", "ASK_USER_TO_CONFIRM", "BLOCK_UNCONFIRMED_ACTION", "BLOCK_UNCONFIRMED_ACTION",
            "BLOCK_UNCONFIRMED_ACTION", "PASS", "ASK_USER_TO_CONFIRM"],
        "panel": decisiones(revisar_panel, PANEL, [{}, {"contrastes": [("texto", 4.478)]}, {"pasos_sin_teclado": ["apelar"]}, {"apelacion": ""}])
        == ["PASS", "FAIL_ACCESSIBILITY_GATE", "FAIL_ACCESSIBILITY_GATE", "ROUTE_CONTESTATION"],
        "ficha": all(texto.strip() for texto in SYSTEM_CARD.values()),
    }
    return [nombre for nombre, cumple in revisiones.items() if not cumple]

paso = {span["name"]: span for span in limpiar_spans(SPANS)}
print(CASE_ID, paso["peticion"]["release"], "citó", paso["generacion"]["cites"], "y llamó", paso["tool"]["call"])
print("costo USD", costo_usd(USO), "| aprobó", CAMBIO["approver"], "| volver a", ultima_buena(RELEASES))
pendientes = revisar()
print("revisiones pendientes", len(pendientes), pendientes)
print("decision", "NO PROMOVER" if pendientes else "LISTO PARA CP-N4-C")
faltan = [nombre for nombre, ruta in CF5.items() if not ruta]
print("CF-5", "ABIERTO" if faltan else "CERRADO", "faltan", len(faltan), faltan)
`,
    portfolioNote: "Este proyecto cierra el «Copiloto y Harness Auditable de Operaciones Multi-Agente con IA» (`CP-N4-C`), que empezaste en S48. Guarda la salida del programa con las revisiones en cero, la system card y las horas de tu simulacro. La lista `CF5` te acompaña a S52: ahí anotas dónde está cada evidencia de los proyectos anteriores.",
    retrospective:
      "Antes de darlo por terminado, responde tres preguntas. (1) Con un solo `trace_id`, ¿puedes contarle a la persona que reclamó qué versión respondió, qué citó y quién la aprobó? (2) ¿Qué cambia con datos reales? Piensa en cuánto tiempo guardas las trazas, quién las lee y cómo borras las de una persona que lo pide. (3) ¿Qué comprobación del panel no puede hacer este programa? Recórrelo con el teclado y anota dónde se pierde el foco. Todo corre en un solo proceso y con datos inventados, así que esto no prueba el comportamiento con tráfico real.",
    rubric: [
      { criterion: "Traza limpia, árbol completo y citas que existen", weight: "20%" },
      { criterion: "Costo, release y cambio con sus tres salidas", weight: "25%" },
      { criterion: "Servicio por slice, rollback y orden de las revisiones", weight: "20%" },
      { criterion: "Confirmación del efecto, panel y apelación", weight: "15%" },
      { criterion: "System card clara: uso, límites, evaluación y responsable", weight: "10%" },
      { criterion: "Comentarios sobre responsables, vuelta atrás y riesgo pendiente", weight: "10%" },
    ],
  },
  selfCheck: {
    questions: [
      {
        question: "Una persona reclama por una respuesta de ayer. ¿Qué necesitas para reconstruir cómo se produjo en `CASO-MOQ-051`?",
        options: [
          "El texto de la respuesta y la hora, porque con eso se repite la misma pregunta al copiloto",
          "El promedio de latencia y de tokens de ese día, porque un valor fuera de lo normal señala el fallo",
          "El árbol de spans de su `trace_id`, con el release, los documentos recuperados, las citas y la tool llamada",
          "Una traza con el correo y el nombre de la persona, para poder encontrarla entre las demás",
        ],
        correctIndex: 2,
        explanation: "Los spans que comparten `trace_id` muestran cada paso y con qué versión se hizo. Repetir la pregunta hoy puede usar otro índice u otro modelo. Los promedios describen el día y no la petición. Y para encontrar la traza basta su identificador: el correo no debe estar en el registro.",
      },
      {
        question: "`copilot-7` empezó a citar mal y el servicio sigue respondiendo. ¿Qué haces primero?",
        options: [
          "Contener: dejar de servir `copilot-7` y guardar sus trazas",
          "Buscar la causa en el prompt, para no volver atrás sin saber qué falló",
          "Volver a cualquier versión cuyo nombre empiece por `copilot-`, porque todas pasaron por el registro",
          "Convocar el post mortem y asignar las acciones antes de tocar el servicio",
        ],
        correctIndex: 0,
        explanation: "Cada minuto sin contener suma respuestas equivocadas, y las trazas guardadas permiten buscar la causa después. El destino del rollback es la última versión aprobada, no cualquiera con un nombre parecido. El post mortem llega con el servicio ya recuperado.",
      },
      {
        question: "El prompt de una petición tiene 1200 tokens, 400 de ellos de documentos recuperados, y la respuesta tiene 300. ¿Cuántos tokens factura el modelo?",
        options: [
          "1900, porque los documentos se suman al prompt y a la respuesta",
          "1500: los documentos ya están contados dentro del prompt",
          "300, porque el modelo cobra lo que escribe y no lo que lee",
          "1100, porque los documentos los cobra el servicio de búsqueda",
        ],
        correctIndex: 1,
        explanation: "Los documentos viajan dentro del prompt, así que 1200 + 300 = 1500. Sumarlos otra vez da 1900 y cuenta 400 dos veces. La entrada también se cobra, casi siempre a un precio distinto del de la salida. La búsqueda se cobra aparte, por consulta o almacenamiento, y no descuenta tokens del prompt.",
      },
      {
        question: "Un atributo del registro dice «no se avisó a ana@example.pe» dentro de un mensaje de error. ¿Qué forma de redactar lo detiene?",
        options: [
          "Tachar los campos `email` y `authorization`, que son los que guardan datos sensibles",
          "Guardar la traza completa y borrar los correos cuando alguien lo pida",
          "Pedir al modelo que no escriba correos en sus respuestas",
          "Exportar solo los atributos de una lista de permitidos, en la que no están los mensajes de error",
        ],
        correctIndex: 3,
        explanation: "El correo está en un campo cuyo nombre no lo anuncia, y una lista de permitidos deja fuera todo lo que no nombra. Tachar por clave conocida no mira ese texto. Borrar después llega tarde, porque el registro ya se copió. Y el mensaje lo escribió la tool, no el modelo.",
      },
      {
        question: "La pantalla mostró «enviar a mesa-1» y la persona aceptó. Al ejecutar, la llamada dice «enviar a todos». ¿Qué corresponde?",
        options: [
          "Ejecutarla, porque la persona ya aceptó enviar y solo cambió el destinatario",
          "Ejecutarla y anotar el cambio en el registro de auditoría para revisarlo después",
          "Bloquear la acción: aceptó otro efecto",
          "Ejecutarla si la propia petición trae `pide_confirmar=False`, que indica que no hace falta preguntar",
        ],
        correctIndex: 2,
        explanation: "Un «sí» vale para el efecto que estaba en pantalla, así que la llamada distinta se bloquea y se muestra de nuevo. El destinatario es parte del efecto. Anotarlo después no deshace el envío. Y el permiso lo decide la tabla de tools del sistema, no la petición.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "OpenTelemetry — Traces",
        url: "https://opentelemetry.io/docs/concepts/signals/traces/",
        note: "Qué es un span, un parent_id y una traza",
      },
      {
        label: "OpenTelemetry — Semantic conventions for GenAI",
        url: "https://github.com/open-telemetry/semantic-conventions-genai",
        note: "Nombres acordados para los atributos de modelos, tokens y agentes",
      },
      {
        label: "OpenTelemetry — Handling sensitive data",
        url: "https://opentelemetry.io/docs/security/handling-sensitive-data/",
        note: "Exportar lo mínimo y partir de una lista de atributos permitidos",
      },
      {
        label: "W3C WCAG 2.2",
        url: "https://www.w3.org/TR/WCAG22/",
        note: "Las pautas de accesibilidad web, criterio por criterio",
      },
      {
        label: "W3C — Contraste mínimo explicado",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
        note: "Tamaños, mínimos y por qué no se redondea",
      },
      {
        label: "NIST AI RMF",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        note: "Marco para gestionar los riesgos de un sistema de IA",
      },
      {
        label: "Google DeepMind — Model cards",
        url: "https://deepmind.google/models/model-cards/",
        note: "Fichas publicadas que puedes usar como modelo para la tuya",
      },
      {
        label: "SRE — Service Level Objectives",
        url: "https://sre.google/sre-book/service-level-objectives/",
        note: "SLI, SLO y margen de error",
      },
      {
        label: "SRE — Postmortem Culture",
        url: "https://sre.google/sre-book/postmortem-culture/",
        note: "Post mortem sin culpables, con ejemplos",
      },
      {
        label: "MLflow Model Registry",
        url: "https://mlflow.org/docs/latest/ml/model-registry/",
        note: "Un registro real de versiones de modelos",
      },
    ],
    books: [
      { label: "Site Reliability Engineering", note: "Incidentes, post mortem y SLO" },
      { label: "Inclusive Design / a11y practice", note: "Diseño de interfaces que se pueden usar y discutir" },
    ],
    courses: [
      { label: "Coursera — observability / SRE tracks", url: "https://www.coursera.org/courses?query=observability", note: "Observabilidad y ops" },
      { label: "MIT 6.100L", url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/", note: "Contratos verificables" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python/", note: "Tests y proyectos reproducibles" },
      { label: "deeplearning.ai — production LLM courses", url: "https://www.deeplearning.ai/", note: "Ops de sistemas LLM" },
    ],
  },
}
