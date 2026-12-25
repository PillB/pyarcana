/**
 * S40 — Arquitectura, DDD y decisiones técnicas
 *
 * The filename and the exported id ("architecture-ddd-decisions") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section40: CourseSection = {
  id: "architecture-ddd-decisions",
  index: 40,
  title: "Arquitectura, DDD y decisiones técnicas",
  shortTitle: "Arquitectura y DDD",
  tagline: "mapa de arquitectura que separa recepción de casos (intake), resolución de entidades (ER), relación, triage, reportes e IA, con contratos y responsables explícitos",
  estimatedHours: 9,
  level: "Producción gobernada",
  phase: 3,
  icon: "Network",
  accentColor: "bg-gradient-to-br from-amber-500 to-red-600",
  jobRelevance:
    "En equipos de plataforma y producto (banca, fintech y operaciones en LatAm), alguien tiene que convertir los requisitos en fronteras de código que otra persona pueda revisar. Aquí lo haces con DDD (*Domain-Driven Design*: diseñar software a partir del lenguaje del negocio). El resultado es un dossier, la carpeta de decisiones del proyecto, con escenarios de calidad, mapa de contextos y diagramas C4 (el sistema dibujado en niveles de zoom). Cada decisión queda en un ADR (*Architecture Decision Record*, registro de una decisión técnica) con sus alternativas, sus consecuencias y la forma de revertirla. Un comité técnico puede revisar ese material antes de aprobar un proyecto.",
  learningOutcomes: [
    { text: "Redactar requisitos funcionales y escenarios de calidad (quality-attribute scenarios) con fuente, estímulo, artefacto, entorno, respuesta, umbral y dueño contactable" },
    { text: "Comparar alternativas de diseño con un costo ponderado que calculas (menor es mejor) y un riesgo residual con el dueño que lo acepta" },
    { text: "Diseñar capas con alta cohesión (lo que cambia junto vive junto) y bajo acoplamiento, sin que la presentación ni el dominio importen infraestructura" },
    { text: "Aplicar ports/adapters: el dominio declara el puerto que necesita y cada adaptador lo implementa desde la infraestructura" },
    { text: "Delimitar bounded contexts (fronteras donde cada palabra tiene un solo significado) con un context map que traduce los términos entre intake, ER, triage y reporting" },
    { text: "Modelar entities (identidad), value objects (igualdad por valor) y servicios de dominio con invariantes comprobables" },
    { text: "Documentar C4 (context y container) y ADRs aceptados con alternativas, consecuencias y señal de rollback" },
    { text: "Evolucionar APIs y eventos de forma aditiva, con el contrato del consumidor (consumer contract) en verde y la deuda técnica con dueño y fecha de retiro" },
  ],
  theory: [
    {
      heading: "Arquitectura: poner por escrito la forma que hoy vive en tu cabeza",
      paragraphs: [
        "En S39 cerraste el triage con controles y evidencia. El sistema funciona, pero su forma existe sobre todo en tu memoria: qué habla con qué, quién puede cambiar qué, y qué se rompe si mañana alguien reemplaza el motor de reglas. Esta sección trata de escribir esa forma antes de que el equipo crezca y cada persona recuerde una versión distinta.",
        "Piensa en un plano de edificio y no en una fotografía. La foto muestra cómo se ve hoy. El plano señala cuáles son los muros de carga, que no se mueven sin consecuencias, y cuáles son tabiques que cualquiera puede correr un domingo. Un **bounded context** es uno de esos muros: la frontera dentro de la cual una palabra significa una sola cosa y alguien responde por el modelo. Fuera de ella, «cliente» puede significar algo distinto sin que nadie esté mintiendo.",
        "La arquitectura deja de ser opinión cuando empiezas a medir. Un **quality attribute** (atributo de calidad) es una propiedad del sistema, como la latencia o la disponibilidad, que se escribe como un escenario con número. En lugar de «el sistema debe ser rápido», dice «con 100 solicitudes por segundo, el 95 % de las respuestas llega en 300 ms o menos, y responde plataforma». Cada decisión se archiva en un **ADR**: en qué contexto la tomaste, qué decidiste, qué consecuencias aceptas y cómo se revierte. En esta sección, ningún **trade-off** (ganar algo a cambio de ceder algo) se aprueba sin medida, dueño y consecuencia.",
        "Falta la dirección de las dependencias. En un diseño de **ports y adapters**, el dominio no sabe si los datos llegan de SQLite, de una API o de un CSV. Declara un puerto (*port*), es decir, lo que necesita recibir, y otra pieza escribe el adaptador (*adapter*) que lo cumple. La pregunta que te acompaña durante toda la sección es corta: **si mañana cambio esta pieza, ¿qué más tengo que tocar?** Si la respuesta incluye el dominio, el dominio depende de un detalle externo. El principio que lo corrige se llama **inversión de dependencias** y hace que las flechas apunten hacia el dominio. Por eso `INVERT_DEPENDENCY`, que verás en T2, es la orden de aplicarlo y no el nombre del error.",
        "Aquí no orquestas agentes ni llamas servicios en la nube. Trabajas con la biblioteca estándar sobre el caso sintético `CASO-LIM-040`, porque se practica la forma de las decisiones y no la infraestructura que las ejecuta. Los puertos, contextos y ADRs que salgan de aquí son la base de la API con contrato que construyes en S41.",
      ],
      callout: {
        type: "info",
        title: "Contrato de la sección",
        content:
          "El dossier de esta sección es la primera pieza de CP-N4-A, el proyecto integrador «Plataforma de Servicio Python Gobernada» que cierras en S43. Exige fronteras explícitas y, en cada trade-off, medida, dueño y consecuencia. El caso es sintético (Red Andina, Lima): sin datos personales reales (PII) ni secretos en el repo.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia, no de lectura obligatoria: reúne el alcance, el orden de los subtemas y los criterios con que se evalúa la sección. Ábrelo si quieres saber exactamente qué se espera del entregable.",
        "**Producto incremental.** Un dossier de arquitectura. Recibes requisitos funcionales, escenarios de calidad, el vocabulario del dominio y las restricciones (latencia, dueños, secretos fuera del repo). Entregas capas y puertos, bounded contexts, un C4 en niveles context y container, y ADRs versionados con medida, dueño y consecuencia. El dossier se devuelve si una frontera queda ambigua, si el dominio depende de la infraestructura o si a un trade-off le falta la medida, el dueño o la consecuencia.",
        "**Orden de los subtemas.** T1 parte de los requisitos y los trade-offs, porque sin criterio medible no hay con qué decidir. T2 traduce esa decisión a capas y puertos. T3 dibuja las fronteras de significado y el modelo que vive dentro de cada una. T4 documenta todo en C4 y ADR, y cierra con la evolución de APIs sin romper a quien ya consume.",
        "**Alcance.** Arquitectura y DDD aplicados al recorrido intake → ER → triage → reporting. La orquestación de agentes LLM queda fuera a propósito. El stack es la biblioteca estándar (dicts y listas), para que la atención esté en las fronteras y no en las dependencias.",
      ],
      code: {
        language: 'python',
        title: "s40_map_contract.py",
        code: `def revisar_dossier(dossier: dict) -> dict[str, bool]:
    # Cada criterio se calcula leyendo el dossier; nadie marca casillas a mano
    return {
        "explicit_boundaries": len(dossier["contexts"]) >= 2 and bool(dossier["translations"]),
        "measure_owner_consequence": all(
            t.get("measure") and t.get("owner") and t.get("consequence")
            for t in dossier["tradeoffs"]
        ),
        "domain_points_inward": all(origen != "domain" for origen, _ in dossier["dependencies"]),
    }

borrador = {
    "case": "CASO-LIM-040",
    "contexts": ["intake", "er"],
    "translations": {"case": "record"},
    "tradeoffs": [
        {"measure": "p95 280 ms", "owner": "", "consequence": "más mensajes que vigilar"},
    ],
    "dependencies": [("application", "domain"), ("infrastructure", "domain")],
}
print("case", borrador["case"])
for criterio, cumple in revisar_dossier(borrador).items():
    print(criterio, cumple)
`,
        output: `case CASO-LIM-040
explicit_boundaries True
measure_owner_consequence False
domain_points_inward True`,
      },
      callout: {
        type: "info",
        title: "Qué mide este contrato",
        content:
          "Cada línea es un criterio de revisión del dossier. El borrador del ejemplo no cumple `measure_owner_consequence` porque su trade-off no tiene dueño. No hace falta memorizar los nombres.",
      },
    },
    {
      heading: "Requisitos funcionales y quality attributes",
      subtopicId: "S40-T1-A",
      paragraphs: [
        "Un **requisito funcional (FR)** describe una capacidad del negocio: «el triage de Red Andina acepta un lote sintético y devuelve scores de prioridad». Un **atributo de calidad** (*quality attribute*, abreviado QA en el código de esta sección) no se escribe con adjetivos como «rápido» o «escalable». Se escribe como **escenario medible** con seis partes: fuente, estímulo, artefacto (la parte del sistema que lo recibe), entorno, respuesta y medida con umbral. Aquí se añade el dueño, porque alguien tiene que responder por ese número cuando no se cumple.",
        "El escenario se revisa en dos pasos. Primero se buscan los campos ausentes o vacíos: si falta el dueño, la salida es `REQUEST_QA_OWNER`, una petición dirigida a una persona. Con la ficha completa se compara lo observado con el umbral, y un `observed_ms` mayor que `target_ms` devuelve `REJECT_QA_SCENARIO`. No inventes datos personales ni un dueño para completar la ficha.",
        "En `CASO-LIM-040` (Red Andina, Lima, sintético), un pico de 100 solicitudes por segundo llega al intake. El p95 observado, la latencia que el 95 % de las solicitudes no supera, es de 280 ms frente a un umbral de 300 ms, y el dueño es `platform`. Con 410 ms, el mismo escenario se incumple (*breach*). El resultado habla del sistema y no de las personas: no prueba fraude, parentesco ni intención.",
      ],
      code: {
        language: 'python',
        title: "functional_quality_attrs.py",
        code: `CAMPOS = ("source", "stimulus", "artifact", "environment", "response", "observed_ms", "target_ms", "owner")

def campos_vacios(qa: dict) -> list[str]:
    # un campo ausente y uno en blanco dejan el mismo hueco
    return [campo for campo in CAMPOS if not qa.get(campo)]

def qa_complete(qa: dict) -> bool:
    return not campos_vacios(qa) and qa["observed_ms"] <= qa["target_ms"]

# Error: con adjetivos no hay nada que medir ni a quién llamar
vago = {"stimulus": "mucha carga", "response": "rápido"}
print("error: faltan", campos_vacios(vago))

# Corrección: el mismo requisito como escenario medible
qa = {
    "source": "ops",
    "stimulus": "100 req/s",
    "artifact": "api de intake",
    "environment": "peak",
    "response": "serve",
    "observed_ms": 280,  # p95 medido
    "target_ms": 300,    # umbral acordado
    "owner": "platform",
}
print("correccion: complete", qa_complete(qa))
print("con 410 ms", qa_complete({**qa, "observed_ms": 410}))
print("sin dueño", qa_complete({**qa, "owner": ""}))`,
        output: `error: faltan ['source', 'artifact', 'environment', 'observed_ms', 'target_ms', 'owner']
correccion: complete True
con 410 ms False
sin dueño False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "Evidencia mínima de un escenario de calidad: sus seis partes con contenido, un umbral con número y un dueño contactable. Si falta el umbral o el dueño, nadie puede decir si el sistema cumple.",
      },
    },
    {
      heading: "Trade-offs, riesgos y criterios medibles",
      subtopicId: "S40-T1-B",
      paragraphs: [
        "Un **trade-off** compara alternativas contra criterios ponderados y registra el riesgo que queda después de mitigar. No existe la opción «siempre mejor». Una llamada síncrona simplifica la operación; una cola asíncrona baja la latencia que percibe el cliente, a costa de vigilar mensajes.",
        "El **costo ponderado** multiplica lo que cuesta una alternativa en cada criterio (1 barato, 5 caro) por el peso de ese criterio, y suma los resultados. Con pesos de 0.3 para operación y 0.7 para latencia, `sync` cuesta 0.3 × 1 + 0.7 × 5 = 3.8, y `async`, 0.3 × 5 + 0.7 × 1 = 2.2. Gana el menor, así que elegir con `max` firmaría la opción más cara. Si los pesos se intercambian gana la otra alternativa; por eso se acuerdan antes de calcular y quedan escritos junto a la tabla.",
        "El **riesgo residual** es probabilidad × impacto después de mitigar, con cada factor de 1 a 3, y aquí se acepta hasta 2. En `CASO-LIM-040`, perder el orden de los mensajes tiene probabilidad 1 e impacto 2, y lo acepta el dueño `arquitectura`. Una opción que no es la de menor costo o un residual alto devuelven `REOPEN_TRADEOFF`. Cuando nadie estimó el residual, la salida es `ESCALATE_RESIDUAL_RISK`. La tabla se guarda junto al ADR.",
      ],
      code: {
        language: 'python',
        title: "tradeoffs_risks_measurable.py",
        code: `COSTOS = {  # 1 = barato, 5 = caro
    "sync": {"operacion": 1, "latencia": 5},
    "async": {"operacion": 5, "latencia": 1},
}

def tabla_de_costos(pesos: dict) -> dict:
    return {
        nombre: round(sum(pesos[c] * costos[c] for c in pesos), 1)
        for nombre, costos in COSTOS.items()
    }

scores = tabla_de_costos({"operacion": 0.3, "latencia": 0.7})
print("scores", scores)

# Error: max trata el costo como si fuera un puntaje
print("error: elige", max(scores, key=scores.get))
# Corrección: en un costo, menor es mejor
print("correccion: elige", min(scores, key=scores.get))

# Los pesos deciden: con la operación en 0.7 gana la otra alternativa
otra = tabla_de_costos({"operacion": 0.7, "latencia": 0.3})
print("con otros pesos", min(otra, key=otra.get))

probabilidad, impacto = 1, 2  # después de mitigar, cada uno de 1 a 3
residual = probabilidad * impacto
print("residual", residual, "aceptable", residual <= 2)`,
        output: `scores {'sync': 3.8, 'async': 2.2}
error: elige sync
correccion: elige async
con otros pesos sync
residual 2 aceptable True`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "Antes de promover un trade-off al dossier, elige por costo ponderado (menor es mejor) y anota el riesgo residual con su umbral y el dueño que lo firma. Una decisión sin residual todavía no se puede aprobar.",
      },
    },
    {
      heading: "Cohesión, acoplamiento y capas",
      figure: {
        id: "S40-layer-imports",
        caption:
          "Si el dominio importa un framework web, cambiarlo obliga a reescribir las reglas de negocio. La cuarta capa del código, presentation, entra por aplicación.",
        alt:
          "Tres capas apiladas: dominio, aplicación e infraestructura.",
      },
      subtopicId: "S40-T2-A",
      paragraphs: [
        "La alta **cohesión** agrupa reglas que cambian por la misma razón (p. ej. el scoring de triage junto a su política de abstención). El bajo **acoplamiento** evita que la interfaz o el SQL dicten el lenguaje del dominio. La presentación habla con la aplicación, y el dominio no importa drivers de base de datos ni frameworks web. En el código, las cuatro capas se llaman `presentation`, `application`, `domain` e `infrastructure`. Si mañana cambias Postgres por un almacén de documentos, el lenguaje de triage no debería reescribirse.",
        "La revisión recibe las capas y sus flechas de dependencia, y busca dos prohibidas. `presentation→infrastructure` se salta la aplicación, y `domain→infrastructure` ata el dominio a un detalle externo. En cambio, `infrastructure→domain` está permitida, porque el adaptador mira hacia adentro. Esta revisión busca solo esos dos atajos. Otras flechas también rompen la regla, como `application→infrastructure` o cualquiera que salga de `domain`; en tu dossier, agrégalas a `FORBIDDEN`. Una flecha prohibida devuelve `REDRAW_BOUNDARY`. Un grafo ausente o vacío devuelve `REVIEW_LAYER_OWNER`: sin flechas no hay nada que revisar, y eso no equivale a tener capas limpias.",
        "En `CASO-LIM-040`, la interfaz de intake de Red Andina (formularios sintéticos de Lima) no llama al almacén ER directamente: pasa por `application`. El worker de infraestructura implementa el puerto que el dominio declara. Si en tu diagrama la interfaz consulta la base de datos, redibuja la frontera antes de aprobar el dossier, aunque el atajo ahorre un día de trabajo.",
      ],
      code: {
        language: 'python',
        title: "cohesion_coupling_layers.py",
        code: `FORBIDDEN = {("domain", "infrastructure"), ("presentation", "infrastructure")}

def saltos(deps: list[tuple[str, str]]) -> list[tuple[str, str]]:
    return [flecha for flecha in deps if flecha in FORBIDDEN]

def deps_ok(deps: list[tuple[str, str]]) -> bool:
    # sin flechas no hay evidencia: un grafo vacío no demuestra capas limpias
    return bool(deps) and not saltos(deps)

# Error: la interfaz consulta la base de datos sin pasar por application
atajo = [("presentation", "infrastructure"), ("application", "domain")]
print("error: deps_ok", deps_ok(atajo), saltos(atajo))

# Corrección: cada capa habla con la siguiente y el adaptador mira hacia adentro
deps = [
    ("presentation", "application"),
    ("application", "domain"),
    ("infrastructure", "domain"),
]
print("correccion: deps_ok", deps_ok(deps), saltos(deps))
print("grafo vacío: deps_ok", deps_ok([]))`,
        output: `error: deps_ok False [('presentation', 'infrastructure')]
correccion: deps_ok True []
grafo vacío: deps_ok False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "La revisión de capas lee el grafo: prohíbe presentation→infrastructure y domain→infrastructure, y acepta infrastructure→domain, porque el adaptador mira hacia adentro.",
      },
    },
    {
      heading: "Ports/adapters y dependencia hacia el dominio",
      figure: {
        id: "S40-ports-adapters",
        caption:
          "Si cambiar un adaptador obliga a tocar el dominio, el dominio depende de un detalle externo.",
        alt:
          "Grafo en el que dos adaptadores, HTTP y SQL, implementan un puerto definido por el dominio.",
      },
      subtopicId: "S40-T2-B",
      paragraphs: [
        "Un **port** (puerto) es el contrato que el dominio necesita (p. ej. «dame el caso por id»). Un **adapter** (adaptador) traduce HTTP, SQL o colas a ese contrato. El adaptador implementa el puerto y vive en infraestructura, así que las importaciones apuntan hacia el dominio. Este principio se conoce como **DIP** (*Dependency Inversion Principle*, inversión de dependencias), y al diseño completo también se le llama arquitectura **hexagonal**.",
        "En S11 escribiste un `Protocol` con `@runtime_checkable`, que permite preguntar con `isinstance` si un objeto tiene los métodos del puerto. Esa respuesta no dice si los métodos se comportan bien. Por eso cada adaptador pasa las mismas **pruebas de contrato** (*contract tests*), que dan los mismos casos a todos y esperan los mismos resultados. Los ejercicios resumen la evidencia en una ficha con `implements_port`, `domain_imports` y `contract_tests`, que aquí deben ser 3 o más. Si el dominio importa infraestructura, la salida es `INVERT_DEPENDENCY`; si faltan pruebas, `DEFINE_PORT_CONTRACT`.",
        "En `CASO-LIM-040`, `MemoryCaseRepository` guarda los casos en un diccionario y `SqlCaseRepository` los guarda en SQLite. `open_case` da el mismo resultado con los dos, sin cambiar una línea. La versión acoplada escribe SQL dentro de la regla de negocio, y por eso falla en cuanto recibe el adaptador en memoria.",
      ],
      code: {
        language: 'python',
        title: "ports_adapters_domain_dep.py",
        code: `import sqlite3
from typing import Protocol, runtime_checkable

@runtime_checkable
class CaseRepository(Protocol):
    def get(self, cid: str) -> dict | None: ...

class MemoryCaseRepository:
    def __init__(self, filas: dict) -> None:
        self.filas = filas

    def get(self, cid: str) -> dict | None:
        return {"case_id": cid, "status": self.filas[cid]} if cid in self.filas else None

class SqlCaseRepository:
    def __init__(self, filas: dict) -> None:
        self.db = sqlite3.connect(":memory:")
        self.db.execute("CREATE TABLE cases (case_id TEXT PRIMARY KEY, status TEXT)")
        self.db.executemany("INSERT INTO cases VALUES (?, ?)", filas.items())

    def get(self, cid: str) -> dict | None:
        fila = self.db.execute("SELECT status FROM cases WHERE case_id = ?", (cid,)).fetchone()
        return {"case_id": cid, "status": fila[0]} if fila else None

filas = {"CASE-1": "open", "CASE-2": "closed"}

# Error: la regla de negocio escribe SQL y queda atada a la base de datos
def open_case_acoplado(db, cid: str) -> str:
    return db.execute("SELECT status FROM cases WHERE case_id = ?", (cid,)).fetchone()[0]

try:
    open_case_acoplado(MemoryCaseRepository(filas), "CASE-1")
except AttributeError as e:
    print("error:", e)

# Corrección: la regla pide lo que necesita al puerto
def open_case(repo: CaseRepository, cid: str) -> str:
    return repo.get(cid)["status"]

def pruebas_de_contrato(repo: CaseRepository) -> int:
    return sum([
        repo.get("CASE-1")["status"] == "open",
        repo.get("CASE-2")["status"] == "closed",
        repo.get("CASE-9") is None,  # un caso inexistente no es un error
    ])

for repo in (MemoryCaseRepository(filas), SqlCaseRepository(filas)):
    print(type(repo).__name__, isinstance(repo, CaseRepository),
          pruebas_de_contrato(repo), open_case(repo, "CASE-1"))`,
        output: `error: 'MemoryCaseRepository' object has no attribute 'execute'
MemoryCaseRepository True 3 open
SqlCaseRepository True 3 open`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "Evidencia mínima de un puerto: el dominio no importa bibliotecas de bases de datos ni frameworks web, y cada adaptador pasa las mismas pruebas de contrato. Que una clase se llame `Repository` no demuestra ninguna de las dos cosas.",
      },
    },
    {
      heading: "Bounded contexts y lenguaje ubicuo",
      subtopicId: "S40-T3-A",
      paragraphs: [
        "Un **bounded context** (BC, contexto delimitado) da un significado local a cada término de su **lenguaje ubicuo**, el vocabulario que comparten el código y las personas del negocio. El «caso» de intake es una solicitud recibida, el «record» de ER es una fila que se compara con otras y el «ticket» de triage es trabajo en una cola. El **context map** (mapa de contextos) dibuja cómo se relacionan esos modelos y traduce sus términos para no fusionarlos por accidente.",
        "Las relaciones del mapa tienen nombre. En **customer/supplier** (cliente y proveedor), un contexto consume lo que otro produce y puede negociar cambios con él. En un **shared kernel** (núcleo compartido), dos contextos mantienen juntos una parte del modelo. Una **ACL** (*Anti-Corruption Layer*, capa anticorrupción) es el código que traduce en la frontera para que el modelo ajeno no entre en el propio.",
        "Dos contextos pueden usar la misma palabra con significados distintos, siempre que el mapa lo declare. Una palabra compartida que nadie explicó devuelve `SPLIT_CONTEXTS`. Cuando falta el mapa de traducciones, la salida es `WORKSHOP_UBIQUITOUS_LANGUAGE`, un taller para acordar los términos. En `CASO-LIM-040`, intake dice `case`, ER dice `record` y `score`, y el mapa declara `case→record`. Con esa traducción, el score de ER no llega a la pantalla de recepción como si fuera un dato de la solicitud.",
      ],
      code: {
        language: 'python',
        title: "bounded_contexts_ubiquitous.py",
        code: `def sin_declarar(intake: set, er: set, translations: dict) -> list[str]:
    # palabras que usan los dos contextos y el mapa no explica
    return sorted((intake & er) - set(translations))

def contexts_ok(intake: set, er: set, translations: dict) -> bool:
    return not sin_declarar(intake, er, translations) and translations.get("case") == "record"

translations = {"case": "record"}  # el case de intake es el record de ER

# Error: source es el canal en intake y el archivo de origen en ER; el mapa no lo dice
intake, er = {"case", "source"}, {"record", "score", "source"}
print("error:", contexts_ok(intake, er, translations), sin_declarar(intake, er, translations))

# Corrección: ER llama origin_file a lo suyo
er = {"record", "score", "origin_file"}
print("correccion:", contexts_ok(intake, er, translations), sin_declarar(intake, er, translations))

# Una palabra repetida es válida cuando el mapa la traduce
print("repetida y traducida:", contexts_ok({"case"}, {"case", "record"}, translations))`,
        output: `error: False ['source']
correccion: True []
repetida y traducida: True`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "El dueño de cada contexto responde por su glosario y por las traducciones hacia los demás. Una palabra compartida que el mapa no explica devuelve `SPLIT_CONTEXTS`.",
      },
    },
    {
      heading: "Entities, value objects y servicios de dominio",
      subtopicId: "S40-T3-B",
      paragraphs: [
        "Una **entity** se rastrea por **identidad** a lo largo del tiempo (`CASE-001` sigue siendo el mismo caso aunque cambie su estado). Un **value object (VO)** se compara por **valor** (150 PEN es igual a otro 150 PEN) y suele ser inmutable. Un **servicio de dominio** aloja una regla que no encaja naturalmente en una sola entidad (p. ej. fusionar scores sin guardar estado propio).",
        "Cada pieza trae una **invariante**, una condición que no puede dejar de cumplirse. El id de la entidad es estable y empieza con `CASE-`, y el monto de este caso está en `PEN`. El value object no cambia después de crearse, y el servicio devuelve lo mismo para la misma entrada, porque no recuerda llamadas anteriores. Una invariante rota devuelve `REJECT_DOMAIN_MODEL`. Si la ficha no dice si el servicio guarda estado, la salida es `CLARIFY_INVARIANT`: se pregunta en vez de suponer.",
        "Escribir `vo_frozen = True` junto a un diccionario no lo congela, porque el diccionario se sigue modificando. La inmutabilidad la da el tipo, como la dataclass con `frozen=True` de S11, que lanza un error cuando alguien intenta cambiar un campo. Otro error frecuente compara la moneda del monto con el id del caso, dos datos sin relación. En `CASO-LIM-040`, el servicio que fusiona scores propone una correspondencia sujeta a revisión humana; no prueba fraude ni parentesco.",
      ],
      code: {
        language: 'python',
        title: "entities_vo_services.py",
        code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Money:
    amount: int
    currency: str

def merge_scores(a: float, b: float, w: float = 0.5) -> float:
    # servicio de dominio: sin estado propio; no muta entidades
    return round(w * a + (1 - w) * b, 3)

# Error: la bandera anuncia inmutabilidad, pero el diccionario cambia
vo_frozen = True
vo = {"amount": 150, "currency": "PEN"}
vo["amount"] = 9999
print("error: vo_frozen", vo_frozen, "y el monto es", vo["amount"])

# Corrección: el tipo impide el cambio
money = Money(150, "PEN")
try:
    money.amount = 9999
except AttributeError as e:
    print("correccion:", e)

antes = {"entity_id": "CASE-001", "status": "open"}
despues = {"entity_id": "CASE-001", "status": "closed"}
print("entity_same", antes["entity_id"] == despues["entity_id"])  # identidad, no atributos
print("vo_equal", Money(150, "PEN") == Money(150, "PEN"), Money(150, "PEN") == Money(150, "USD"))
print("merged", merge_scores(0.8, 0.6))`,
        output: `error: vo_frozen True y el monto es 9999
correccion: cannot assign to field 'amount'
entity_same True
vo_equal True False
merged 0.7`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "Promoción de un modelo al dossier: distingue la identidad de la entity, la igualdad por valor del value object y el servicio sin estado. La inmutabilidad la da el tipo; una bandera solo la anuncia.",
      },
    },
    {
      heading: "Diagramas C4, flujo y ADRs",
      subtopicId: "S40-T4-A",
      paragraphs: [
        "**C4** comunica la arquitectura en cuatro niveles de zoom: context, container, component y code. **Context** muestra las personas y los sistemas externos. **Container** muestra lo que se ejecuta por separado, como api, worker, db y object store (almacén de archivos). Este laboratorio usa los dos primeros. Un **diagrama de flujo** los completa: muestra en qué orden pasa un caso por intake, ER y triage, y quién responde por cada paso. Un **ADR** acompaña al dibujo y registra el contexto, la decisión, su estado (**status**) y las **consecuencias**. Esta sección pide además las **alternativas** evaluadas y la señal de **rollback**, es decir, cómo se deshace la decisión si sale mal.",
        "La revisión exige contenido. Un ADR con el título `rollback` y el valor vacío pasa una comprobación de nombres, y deja al equipo sin salida el día que falle la cola. Si un campo está vacío, hay menos de dos alternativas o el estado no es `accepted`, la salida es `RETURN_ADR_TO_DRAFT`. Si el documento no dice en qué estado está, se pide `REQUEST_ARCH_REVIEW`.",
        "En `CASO-LIM-040`, el C4 de Red Andina muestra al analista de triage y al banco partner en context; en container aparecen api, worker, db y object_store. El ADR-001 documenta por qué se eligió una cola asíncrona (picos de intake en Lima) y qué alternativas se descartaron (HTTP síncrono y un lote nocturno). Para revertirla basta `feature_flag_off`: apagar un interruptor de configuración, sin desplegar código.",
        "**Rúbrica de calidad de un ADR**, que usarás en el You Do. El **contexto** nombra un estímulo real del negocio, y hay al menos dos **alternativas** evaluadas. Las **consecuencias** incluyen la ganancia y el costo que queda. El **rollback** se puede ejecutar en una release (una entrega de versión) o menos. El estado pasa a `accepted` cuando un dueño contactable firma en `accepted_by`.",
      ],
      code: {
        language: 'python',
        title: "c4_flow_adr.py",
        code: `CAMPOS = ("context", "decision", "alternatives", "consequences", "rollback", "accepted_by")

def campos_vacios(adr: dict) -> list[str]:
    return [campo for campo in CAMPOS if not adr.get(campo)]

def adr_ready(adr: dict) -> bool:
    return not campos_vacios(adr) and len(adr["alternatives"]) >= 2 and adr["status"] == "accepted"

c4 = {
    "context": ["analista_triage", "banco_partner"],
    "container": ["api", "worker", "db", "object_store"],
}
adr = {
    "id": "ADR-001",
    "context": "picos de intake en Lima",
    "decision": "cola asíncrona",
    "alternatives": ["HTTP síncrono", "lote nocturno"],
    "consequences": ["baja el p95", "hay mensajes que vigilar"],
    "rollback": "feature_flag_off",
    "accepted_by": "arquitectura",
    "status": "accepted",
}
sin_salida = {**adr, "rollback": ""}

# Error: comprobar que los títulos existen
print("error: títulos completos", set(CAMPOS) <= sin_salida.keys())
# Corrección: comprobar que tienen contenido
print("correccion:", adr_ready(sin_salida), campos_vacios(sin_salida))

print("c4_ok", all(c4[nivel] for nivel in ("context", "container")))
print("adr_ok", adr_ready(adr))`,
        output: `error: títulos completos True
correccion: False ['rollback']
c4_ok True
adr_ok True`,
      },
      callout: {
        type: "tip",
        title: "Contrato local + rúbrica ADR",
        content:
          "Cierre de la documentación: un C4 con context y container, más un ADR `accepted` con alternativas, consecuencias y un rollback que se pueda ejecutar. Anota también el riesgo residual y los límites de este laboratorio.",
      },
    },
    {
      heading: "APIs, eventos, deuda y evolución compatible",
      subtopicId: "S40-T4-B",
      paragraphs: [
        "Un cambio **aditivo** agrega campos o eventos y conserva los que ya existían, con su tipo y su significado. Es **compatible** cuando el consumidor, el programa que lee los datos, ignora los campos que no conoce; un lector que rechaza lo desconocido se rompe también con un campo nuevo. El **contrato del consumidor** (*consumer contract*) es la prueba que ejecuta la lectura de la versión previa sobre la versión nueva. La **deuda técnica**, el trabajo que se pospone a sabiendas, lleva dueño, fecha de retiro y criterio de aceptación.",
        "La revisión compara los campos de v1 con los de v1.1. Si falta alguno, la salida es `BLOCK_BREAKING_CHANGE`, porque quitar o renombrar un campo rompe a quien lo lee (*breaking change*). Una deuda sin dueño o sin fecha es otro problema y tiene otra salida, `NEGOTIATE_VERSION`. Cuando cambia el significado de un evento como `case.created`, publica una versión nueva (`case.created.v2`) y conserva la anterior mientras los consumidores migran.",
        "En `CASO-LIM-040`, v1 es `{case_id, status}` y v1.1 agrega `priority`, así que el consumidor antiguo sigue leyendo `CASE-1:open`. Si alguien renombra `status` a `state`, el número de campos no baja, pero la lectura antigua falla con `KeyError`. La deuda del job asíncrono de la cola de intake tiene dueño `platform` y retiro planificado para `2026-12-01`.",
      ],
      code: {
        language: 'python',
        title: "apis_events_debt_compat.py",
        code: `def consumer_view(payload: dict) -> str:
    # lo que lee un consumidor escrito para v1
    return f"{payload['case_id']}:{payload['status']}"

def additive_ok(v1: dict, v_next: dict) -> bool:
    return all(k in v_next and type(v_next[k]) is type(v1[k]) for k in v1)

v1 = {"case_id": "CASE-1", "status": "open"}

# Error: renombrar un campo conserva la cantidad, no el contrato
renombrado = {"case_id": "CASE-1", "state": "open"}
print("error: campos", len(v1), len(renombrado), "additive", additive_ok(v1, renombrado))
try:
    consumer_view(renombrado)
except KeyError as e:
    print("el consumidor de v1 no encuentra", e)

# Corrección: v1.1 conserva lo anterior y agrega un campo
v11 = {**v1, "priority": "normal"}
print("correccion: additive", additive_ok(v1, v11), consumer_view(v11))

debt = {"item": "job de la cola de intake", "owner": "platform", "retire_on": "2026-12-01"}
print("deuda con dueño y fecha", bool(debt["owner"] and debt["retire_on"]))`,
        output: `error: campos 2 2 additive False
el consumidor de v1 no encuentra 'status'
correccion: additive True CASE-1:open
deuda con dueño y fecha True`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Cierre de la evolución: la lectura de la versión previa sigue pasando sobre la nueva, y toda deuda lleva dueño y `retire_on`. Quitar o renombrar un campo de v1 devuelve `BLOCK_BREAKING_CHANGE`; una deuda sin fecha, `NEGOTIATE_VERSION`.",
      },
    },
  ],
  iDo: {
    intro: "Te muestro 8 demos, una por subtema, sobre el mismo caso de Red Andina. Cada demo calcula con la biblioteca estándar la evidencia que después pondrás en tu dossier, sin llamar servicios externos.",
    steps: [
      {
        demoId: "S40-T1-A-DEMO",
        subtopicId: "S40-T1-A",
        environment: "local-python",
        description: "Demo: escenario de calidad con umbral y dueño para el intake de Red Andina",
        preamble:
          "Antes de firmar un trade-off en el dossier de Red Andina (`CASO-LIM-040`), el arquitecto necesita un **escenario de calidad** que se pueda revisar, no un adjetivo. En esta demo, un pico de 100 solicitudes por segundo llega al intake de Lima, con un p95 observado de 250 ms, un umbral de 300 y dueño `platform`. No escribas aún: predice qué imprime el escenario completo, qué cambia si se borra el dueño y qué cambia si la latencia sube a 410 ms.",
        code: {
          language: 'python',
          title: "demo_functional_quality_attrs.py",
          code: `CAMPOS = ("source", "stimulus", "artifact", "environment", "response", "observed_ms", "target_ms", "owner")

def campos_vacios(qa: dict) -> list[str]:
    return [campo for campo in CAMPOS if not qa.get(campo)]

def qa_complete(qa: dict) -> bool:
    return not campos_vacios(qa) and qa["observed_ms"] <= qa["target_ms"]

qa = {
    "source": "ops",
    "stimulus": "100 req/s",
    "artifact": "api de intake",
    "environment": "peak_lima",
    "response": "serve",
    "observed_ms": 250,
    "target_ms": 300,
    "owner": "platform",
}
casos = {"completo": qa, "sin dueño": {**qa, "owner": ""}, "lento": {**qa, "observed_ms": 410}}
for nombre, caso in casos.items():
    print(nombre, qa_complete(caso), "vacíos:", campos_vacios(caso))`,
          output: `completo True vacíos: []
sin dueño False vacíos: ['owner']
lento False vacíos: []`,
        },
        why: "Los dos casos que fallan lo hacen por motivos distintos. Sin dueño hay un campo vacío, y eso se resuelve preguntando; con 410 ms la ficha está completa y el sistema incumple. «Rápido» o «escalable» no llegan ni a esa segunda comparación, porque no traen número. El caso es sintético, sin datos personales reales.",
        retrospective:
          "Si puedes explicar por qué un escenario sin dueño no se puede revisar, ya tienes el hábito de pedir medida y dueño. El error clásico es prometer «baja latencia» sin umbral. En We Do corregirás una comparación invertida y separarás el dato que falta del umbral que se incumple.",
      },
      {
        demoId: "S40-T1-B-DEMO",
        subtopicId: "S40-T1-B",
        environment: "local-python",
        description: "Demo: trade-off por costo ponderado (menor es mejor) + residual ≤ 2",
        preamble:
          "En las mesas de arquitectura de fintech no se elige «lo moderno»: se elige por **costo ponderado** (menor es mejor) y con un residual firmado. En esta demo, `sync` y `async` cuestan distinto en operación y en latencia, y los pesos son 0.3 y 0.7. No escribas: calcula a mano las dos sumas, predice `best` y piensa qué opción saldría con `max`.",
        code: {
          language: 'python',
          title: "demo_tradeoffs_risks_measurable.py",
          code: `PESOS = {"operacion": 0.3, "latencia": 0.7}  # suman 1
COSTOS = {  # 1 = barato, 5 = caro
    "sync": {"operacion": 1, "latencia": 5},
    "async": {"operacion": 5, "latencia": 1},
}
RESIDUAL_MAXIMO = 2

def costo_ponderado(costos: dict) -> float:
    return round(sum(PESOS[c] * costos[c] for c in PESOS), 1)

scores = {nombre: costo_ponderado(costos) for nombre, costos in COSTOS.items()}
residual = 1 * 2  # probabilidad × impacto, después de mitigar
print("best", min(scores, key=scores.get))
print("scores", scores)
print("con max saldría", max(scores, key=scores.get))
print("residual_ok", residual <= RESIDUAL_MAXIMO)`,
          output: `best async
scores {'sync': 3.8, 'async': 2.2}
con max saldría sync
residual_ok True`,
        },
        why: "El score es un **costo**, así que gana el menor: 2.2 de `async` frente a 3.8 de `sync`. `async` cuesta más de operar y aun así gana, porque la latencia pesa más del doble. El residual es 1 × 2 = 2, justo en el límite, y lo firma `arquitectura`. Si falta el umbral o el residual, la decisión se reabre o se escala.",
        retrospective:
          "El error clásico es maximizar por costumbre, porque en los rankings de ML el score alto gana. Pregunta: ¿qué pesos harían ganar a `sync` y quién debería acordarlos? En We Do cambiarás `max` por `min` y exigirás un residual de 2 o menos.",
      },
      {
        demoId: "S40-T2-A-DEMO",
        subtopicId: "S40-T2-A",
        environment: "local-python",
        description: "Demo: grafo de capas sin saltos prohibidos ni domain→infrastructure",
        preamble:
          "En Red Andina, la interfaz de intake no debe llamar al almacén ER: eso es un **salto de capa**. Esta demo revisa dos grafos, el del diseño aprobado y el de un cambio que ahorra un paso. No escribas: predice `deps_ok` en cada uno y qué flecha aparece en la lista. Observa por qué `infrastructure→domain` no está en `FORBIDDEN`.",
        code: {
          language: 'python',
          title: "demo_cohesion_coupling_layers.py",
          code: `FORBIDDEN = {("domain", "infrastructure"), ("presentation", "infrastructure")}

def saltos(deps: list[tuple[str, str]]) -> list[tuple[str, str]]:
    return [flecha for flecha in deps if flecha in FORBIDDEN]

aprobado = [
    ("presentation", "application"),
    ("application", "domain"),
    ("infrastructure", "domain"),
]
con_atajo = aprobado + [("presentation", "infrastructure")]

for nombre, deps in (("aprobado", aprobado), ("con_atajo", con_atajo)):
    print(nombre, "deps_ok", bool(deps) and not saltos(deps), saltos(deps))
print("domain_pure", all(origen != "domain" for origen, _ in con_atajo))`,
          output: `aprobado deps_ok True []
con_atajo deps_ok False [('presentation', 'infrastructure')]
domain_pure True`,
        },
        why: "La evidencia es el **grafo de dependencias**, no el número de módulos. El cambio agrega una sola flecha y basta para romper la frontera. `domain_pure` sigue en `True`, porque el dominio no importa nada: el salto lo dio la interfaz. Por eso se revisan las dos flechas prohibidas y no solo la del dominio.",
        retrospective:
          "Las flechas permitidas y prohibidas se demuestran en el grafo. El error clásico es conectar la interfaz al SQL por velocidad. Pregunta: ¿por qué `infrastructure→domain` es válida y `domain→infrastructure` no? En We Do corregirás una regla que exige que todo apunte a `infrastructure`.",
      },
      {
        demoId: "S40-T2-B-DEMO",
        subtopicId: "S40-T2-B",
        environment: "local-python",
        description: "Demo: el dominio depende del Protocol CaseRepository; dos adaptadores lo cumplen",
        preamble:
          "El dominio de triage de Red Andina no debe importar bibliotecas de bases de datos ni frameworks web: depende de un **puerto**. Esta demo pasa a la misma función `open_case` un adaptador en memoria y otro con SQLite. No escribas: predice las dos líneas y piensa qué habría que cambiar en `open_case` para usar un tercero.",
        code: {
          language: 'python',
          title: "demo_ports_adapters_domain_dep.py",
          code: `import sqlite3
from typing import Protocol, runtime_checkable

@runtime_checkable
class CaseRepository(Protocol):
    def get(self, cid: str) -> dict | None: ...

class MemoryCaseRepository:
    def __init__(self, filas: dict) -> None:
        self.filas = filas

    def get(self, cid: str) -> dict | None:
        return {"case_id": cid, "status": self.filas[cid]} if cid in self.filas else None

class SqlCaseRepository:
    def __init__(self, filas: dict) -> None:
        self.db = sqlite3.connect(":memory:")
        self.db.execute("CREATE TABLE cases (case_id TEXT PRIMARY KEY, status TEXT)")
        self.db.executemany("INSERT INTO cases VALUES (?, ?)", filas.items())

    def get(self, cid: str) -> dict | None:
        fila = self.db.execute("SELECT status FROM cases WHERE case_id = ?", (cid,)).fetchone()
        return {"case_id": cid, "status": fila[0]} if fila else None

class RepositorioRoto:
    # el nombre suena bien, pero no tiene el método que pide el puerto
    def buscar(self, cid: str) -> dict:
        return {"status": "open"}

def open_case(repo: CaseRepository, cid: str) -> str:
    # el dominio usa el puerto; no sabe si detrás hay SQL
    return repo.get(cid)["status"]

filas = {"CASE-9": "open"}
for repo in (MemoryCaseRepository(filas), SqlCaseRepository(filas)):
    print(type(repo).__name__, "implements_port", isinstance(repo, CaseRepository), open_case(repo, "CASE-9"))
print("RepositorioRoto implements_port", isinstance(RepositorioRoto(), CaseRepository))`,
          output: `MemoryCaseRepository implements_port True open
SqlCaseRepository implements_port True open
RepositorioRoto implements_port False`,
        },
        why: "`open_case` funciona igual con los dos adaptadores, y esa sustitución es la evidencia de DIP. `isinstance` descarta a `RepositorioRoto`, que no tiene `get`, aunque su nombre suene correcto. Tener el método no garantiza que responda bien; de eso se ocupan las pruebas de contrato que cuenta la ficha de We Do.",
        retrospective:
          "Las dependencias apuntan al dominio y no al framework. El error clásico es importar el ORM (la biblioteca que traduce objetos a tablas) en el núcleo «para ir más rápido». Pregunta: ¿qué cambia en `open_case` si mañana los casos llegan de una API? En We Do revisarás fichas con `implements_port`, importaciones y pruebas.",
      },
      {
        demoId: "S40-T3-A-DEMO",
        subtopicId: "S40-T3-A",
        environment: "local-python",
        description: "Demo: ACL de ER→intake que oculta score y expone solo case_id/source",
        preamble:
          "ER devuelve su resultado a intake, y el **score no debe aparecer en la pantalla de recepción** sin traducción. Esta demo compara el paquete crudo con el que pasa por la ACL, que solo deja `case_id` y `source`. No escribas: predice qué campos quedan en cada uno y qué imprime `fuga` en las dos líneas. Observa la función `translate_to_intake`.",
        code: {
          language: 'python',
          title: "demo_bounded_contexts_ubiquitous.py",
          code: `TERMINOS_INTAKE = {"case_id", "source"}

def translate_to_intake(raw: dict) -> dict:
    # ACL: renombra lo que intake entiende y deja fuera lo demás
    return {"case_id": raw["id"], "source": raw["channel"]}

def fuga(packet: dict) -> list[str]:
    # campos que intake recibiría sin tenerlos en su lenguaje
    return sorted(packet.keys() - TERMINOS_INTAKE)

raw = {"id": "T-100", "channel": "email", "score": 0.9}
packet = translate_to_intake(raw)
print("sin ACL", raw, "fuga", fuga(raw))
print("con ACL", packet, "fuga", fuga(packet))`,
          output: `sin ACL {'id': 'T-100', 'channel': 'email', 'score': 0.9} fuga ['channel', 'id', 'score']
con ACL {'case_id': 'T-100', 'source': 'email'} fuga []`,
        },
        why: "Sin la ACL llegan tres campos que intake no tiene en su vocabulario, entre ellos `score`. La función los traduce o los deja fuera, y `fuga` lo comprueba comparando contra los términos de intake. El problema es **mezclar modelos sin mapa**; que una palabra se repita en dos contextos es válido si el mapa la explica.",
        retrospective:
          "La ACL es una frontera de vocabulario escrita en código. El error clásico es mostrar el score de ER en la pantalla de intake «porque ya viene en el JSON». Pregunta: si ER agrega mañana un campo `match_reason`, ¿qué imprime `fuga` con ACL y sin ella? En We Do revisarás mapas con palabras repetidas.",
      },
      {
        demoId: "S40-T3-B-DEMO",
        subtopicId: "S40-T3-B",
        environment: "local-python",
        description: "Demo: entity identity + VO Money (PEN) + servicio de fusión sin estado",
        preamble:
          "En el modelo de Red Andina, `CASE-001` se rastrea por **identidad** y 150 PEN se compara por **valor**. Esta demo cambia el estado del caso, compara montos, intenta modificar un `Money` y llama dos veces al servicio que fusiona scores. No escribas: predice cada línea y piensa por qué el servicio da lo mismo en las dos llamadas.",
        code: {
          language: 'python',
          title: "demo_entities_vo_services.py",
          code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Money:
    amount: int
    currency: str

def merge_scores(a: float, b: float, w: float = 0.5) -> float:
    return round(w * a + (1 - w) * b, 3)  # servicio sin estado

antes = {"entity_id": "CASE-001", "status": "open"}
despues = {"entity_id": "CASE-001", "status": "closed"}
print("misma entity", antes["entity_id"] == despues["entity_id"], "mismos atributos", antes == despues)

money = Money(150, "PEN")
print("vo_equal", money == Money(150, "PEN"), "mismo objeto", money is Money(150, "PEN"))
try:
    money.amount = 9999
except AttributeError as e:
    print("vo inmutable:", e)
print("merged", merge_scores(0.8, 0.6), merge_scores(0.8, 0.6))`,
          output: `misma entity True mismos atributos False
vo_equal True mismo objeto False
vo inmutable: cannot assign to field 'amount'
merged 0.7 0.7`,
        },
        why: "El caso cambió de estado y sigue siendo el mismo, porque su identidad es el id. Los dos montos son iguales aunque ocupen objetos distintos en memoria. `frozen=True` impide el cambio de verdad; una variable `vo_frozen = True` junto a un diccionario no impediría nada. En We Do dejarás de comparar la moneda con el id del caso.",
        retrospective:
          "Son tres piezas con tres invariantes. El error clásico es usar el id de la entity como moneda del value object. Pregunta: si `merge_scores` guardara las llamadas anteriores en una lista, ¿por qué la segunda llamada podría dar otro número? En We Do repararás justo ese servicio.",
      },
      {
        demoId: "S40-T4-A-DEMO",
        subtopicId: "S40-T4-A",
        environment: "local-python",
        description: "Demo: C4 con context y container + ADR aceptado, con contenido y con rollback",
        preamble:
          "Un diagrama C4 sin ADR muestra qué hay, pero no por qué se eligió. Esta demo revisa los niveles context y container y dos ADRs con los mismos títulos: uno completo y otro con el rollback vacío. No escribas: predice `adr_ok` en cada uno y qué campo aparece en la lista.",
        code: {
          language: 'python',
          title: "demo_c4_flow_adr.py",
          code: `CAMPOS = ("context", "decision", "alternatives", "consequences", "rollback", "accepted_by")

def campos_vacios(adr: dict) -> list[str]:
    return [campo for campo in CAMPOS if not adr.get(campo)]

def adr_ready(adr: dict) -> bool:
    return not campos_vacios(adr) and len(adr["alternatives"]) >= 2 and adr["status"] == "accepted"

c4 = {"context": ["analista_triage", "banco_partner"], "container": ["api", "worker", "db", "object_store"]}
completo = {
    "context": "picos de intake en Lima",
    "decision": "cola asíncrona",
    "alternatives": ["HTTP síncrono", "lote nocturno"],
    "consequences": ["baja el p95", "hay mensajes que vigilar"],
    "rollback": "feature_flag_off",
    "accepted_by": "arquitectura",
    "status": "accepted",
}
sin_rollback = {**completo, "rollback": ""}

print("c4_ok", all(c4[nivel] for nivel in ("context", "container")))
for nombre, adr in (("completo", completo), ("sin_rollback", sin_rollback)):
    print(nombre, adr["status"], "adr_ok", adr_ready(adr), campos_vacios(adr))`,
          output: `c4_ok True
completo accepted adr_ok True []
sin_rollback accepted adr_ok False ['rollback']`,
        },
        why: "Los dos ADRs dicen `accepted` y tienen los mismos títulos, pero solo uno se puede revertir. La función lee el contenido, exige dos alternativas y una firma, y devuelve qué campo falta para que el autor sepa qué completar. Un ADR incompleto vuelve a borrador con `RETURN_ADR_TO_DRAFT`.",
        retrospective:
          "El mínimo es un C4 con context y container más un ADR aceptado que se pueda deshacer en una release o menos. El error clásico es un archivo con títulos vacíos que parece documentación. Pregunta: ¿qué cambia en la salida si `alternatives` trae una sola opción? En We Do revisarás el ADR-001.",
      },
      {
        demoId: "S40-T4-B-DEMO",
        subtopicId: "S40-T4-B",
        environment: "local-python",
        description: "Demo: evolución aditiva (v1 ⊆ v1.1) + deuda con dueño y retire_on",
        preamble:
          "El payload (los datos que viajan) de un caso de Red Andina evoluciona sin romper a sus consumidores si el cambio es **aditivo**. Esta demo compara dos candidatos a v1.1: uno agrega `priority` y otro, además, renombra `status` a `state`. No escribas: predice `additive` en cada uno y qué campo pierde el consumidor. Al final revisa la deuda del job asíncrono.",
        code: {
          language: 'python',
          title: "demo_apis_events_debt_compat.py",
          code: `def perdidos(v1: set, v11: set) -> list[str]:
    return sorted(v1 - v11)  # campos que un consumidor de v1 ya no encuentra

v1 = {"case_id", "status"}
candidatos = {
    "agrega": {"case_id", "status", "priority"},
    "renombra": {"case_id", "state", "priority"},
}
for nombre, v11 in candidatos.items():
    print(nombre, "additive", v1 <= v11, "perdidos", perdidos(v1, v11))

debt = {"owner": "platform", "retire_on": "2026-12-01", "item": "job de la cola de intake"}
print("debt_ok", bool(debt["owner"] and debt["retire_on"]), debt["owner"], debt["retire_on"])`,
          output: `agrega additive True perdidos []
renombra additive False perdidos ['status']
debt_ok True platform 2026-12-01`,
        },
        why: "Los dos candidatos tienen tres campos, así que contar no sirve: `v1 <= v11` pregunta si todo v1 sigue presente. El renombrado pierde `status` y se detiene con `BLOCK_BREAKING_CHANGE`. La deuda se revisa aparte, porque una fecha ausente no rompe a ningún consumidor; esa conversación es `NEGOTIATE_VERSION`.",
        retrospective:
          "Un cambio aditivo y una deuda con fecha se comprueban por separado. El error clásico es «limpiar» v1 quitando `status`. Pregunta: si v1.1 fuera `{case_id, priority}`, ¿qué imprimiría `perdidos`? En We Do corregirás un subconjunto invertido.",
      },
    ],
  },
  weDo: {
    intro: "Laboratorio del dossier de arquitectura de Red Andina (organización ficticia, Lima sintética): 24 ejercicios sobre `CASO-LIM-040`. En cada subtema, E1 repara una regla y la prueba con varios casos. E2 separa la ficha que cumple, la que incumple y la que llega incompleta. E3 decide qué hacer con cada una: seguir, detener o pedir a una persona el dato que falta, sin completar nada por su cuenta (fail-closed).",
    steps: [
      {
        id: "S40-T1-A-E1",
        subtopicId: "S40-T1-A",
        kind: "guided",
        title: "Latencia en budget con dueño",
        preamble:
          "- **Contexto:** el dossier de Red Andina exige que cada escenario de calidad tenga la latencia p95 bajo el umbral y un dueño. El revisor actual aprueba justo los casos lentos.\n- **Meta:** corregir la regla y probarla con cuatro casos.\n- **Éxito:** pasan `normal` y `en_el_umbral`; no pasan `lento` ni `sin_dueno`.\n- **Límites:** no cambies los datos de los casos ni inventes un dueño.",
        instruction:
          "S40-T1-A-E1 · 1. Ejecuta el starter y compara cada línea con lo que esperas del caso.\n2. Corrige el sentido de la comparación entre `observed_ms` y `target_ms`.\n3. Exige además que `owner` tenga contenido.\n4. Salida: una línea por caso, con `PASS` o `NO_PASS`.",
        hint: "Una latencia de 410 ms con umbral de 300 no debería pasar: mira hacia dónde apunta la comparación.",
        hints: [
          "Una latencia de 410 ms con umbral de 300 no debería pasar: mira hacia dónde apunta la comparación.",
          "Igualar el umbral cumple el acuerdo, así que la comparación admite la igualdad. Une la segunda condición con `and`: un texto vacío cuenta como falso.",
        ],
        edgeCases: ["latencia igual al umbral", "dueño vacío", "el caso CASO-LIM-040-1A es sintético"],
        tests: "Cuatro casos de `CASO-LIM-040-1A`: `normal` y `en_el_umbral` imprimen `PASS`; `lento` y `sin_dueno` imprimen `NO_PASS`.",
        feedback:
          "El caso `en_el_umbral` distingue `<=` de `<`: 300 ms con umbral de 300 cumple lo acordado. El caso `sin_dueno` tiene buena latencia y aun así no pasa, porque nadie responde por ese número.",
        retrospective:
          "Una sola prueba con 280 ms no habría mostrado la diferencia entre `<=` y `<`. Pregunta: ¿qué línea cambia si olvidas exigir el dueño y cuáles dos cambian si inviertes la comparación? En E2 separarás «falta un dato» de «no cumple».",
        starterCode: {
          language: 'python',
          title: "s40-t1-a-e1.py",
          code: `# CASO-LIM-040-1A · escenario de calidad del intake (sintético)
base = {
    "case_id": "CASO-LIM-040-1A", "source": "ops", "stimulus": "100 req/s", "artifact": "api de intake",
    "environment": "peak", "response": "serve", "observed_ms": 280, "target_ms": 300, "owner": "platform",
}
casos = {
    "normal": base,
    "en_el_umbral": {**base, "observed_ms": 300},
    "lento": {**base, "observed_ms": 410},
    "sin_dueno": {**base, "owner": ""},
}
for nombre, record in casos.items():
    # DEFECT: aprueba lo lento y no mira quién responde
    meets_contract = record["observed_ms"] >= record["target_ms"]
    status = "PASS" if meets_contract else "NO_PASS"
    print("S40-T1-A", nombre, status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t1-a-e1.py",
          code: `base = {
    "case_id": "CASO-LIM-040-1A", "source": "ops", "stimulus": "100 req/s", "artifact": "api de intake",
    "environment": "peak", "response": "serve", "observed_ms": 280, "target_ms": 300, "owner": "platform",
}
casos = {
    "normal": base,
    "en_el_umbral": {**base, "observed_ms": 300},
    "lento": {**base, "observed_ms": 410},
    "sin_dueno": {**base, "owner": ""},
}
for nombre, record in casos.items():
    meets_contract = record["observed_ms"] <= record["target_ms"] and bool(record["owner"])
    status = "PASS" if meets_contract else "NO_PASS"
    print("S40-T1-A", nombre, status)
` ,
          output: `S40-T1-A normal PASS
S40-T1-A en_el_umbral PASS
S40-T1-A lento NO_PASS
S40-T1-A sin_dueno NO_PASS` ,
        },
      },
      {
        id: "S40-T1-A-E2",
        subtopicId: "S40-T1-A",
        kind: "independent",
        title: "Tres rutas de escenario QA",
        preamble:
          "- **Contexto:** el dossier recibe fichas completas, fichas lentas y fichas con el dueño ausente o en blanco. Cada situación necesita una respuesta distinta.\n- **Meta:** que `assess` devuelva `PASS`, `REJECT_QA_SCENARIO` o `MISSING:owner` según el caso.\n- **Éxito:** `owner_vacio` recibe la misma respuesta que `sin_campo_owner`.\n- **Límites:** busca los huecos antes de comparar latencias; no rellenes el dueño.",
        instruction:
          "S40-T1-A-E2 · 1. Ejecuta el starter: solo detecta el campo ausente y aprueba lo lento.\n2. Haz que `missing` incluya también los campos con texto vacío.\n3. Corrige la comparación de latencia.\n4. Salida: una línea por caso con su veredicto.",
        hint: "`required - record.keys()` compara nombres de campos; nunca mira los valores.",
        hints: [
          "`required - record.keys()` compara nombres de campos; nunca mira los valores.",
          "Recorre `required` y conserva cada campo cuyo `record.get(campo)` sea `None` o `\"\"`. Así 0 y `False` siguen siendo valores válidos.",
        ],
        edgeCases: ["dueño ausente", "dueño vacío", "latencia igual al umbral", "el caso CASO-LIM-040-1A es sintético"],
        tests: "Cinco casos: dos `PASS`, un `REJECT_QA_SCENARIO` por latencia y dos `MISSING:owner`, uno por campo ausente y otro por campo vacío.",
        feedback:
          "Un campo ausente y uno en blanco dejan el mismo hueco, así que reciben la misma respuesta. `REJECT_QA_SCENARIO` queda para la ficha completa que supera el umbral: ahí ya hay una medida que discutir.",
        retrospective:
          "Primero se comprueba si hay datos y después si cumplen. Pregunta: ¿por qué 410 ms con dueño no es `MISSING`? En E3 el hueco dejará de ser un mensaje y se convertirá en una petición al dueño del escenario.",
        starterCode: {
          language: 'python',
          title: "s40-t1-a-e2.py",
          code: `# CASO-LIM-040-1A · tres respuestas para una ficha de calidad (sintético)
# DEFECT: un campo en blanco cuenta como dato y la comparación está al revés
def assess(record: dict) -> str:
    required = {"case_id", "source", "stimulus", "artifact", "environment", "response", "observed_ms", "target_ms", "owner"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["observed_ms"] >= record["target_ms"] else "REJECT_QA_SCENARIO"

base = {
    "case_id": "CASO-LIM-040-1A", "source": "ops", "stimulus": "100 req/s", "artifact": "api de intake",
    "environment": "peak", "response": "serve", "observed_ms": 280, "target_ms": 300, "owner": "platform",
}
casos = {
    "normal": base,
    "en_el_umbral": {**base, "observed_ms": 300},
    "lento": {**base, "observed_ms": 410},
    "sin_campo_owner": {k: v for k, v in base.items() if k != "owner"},
    "owner_vacio": {**base, "owner": ""},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t1-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "source", "stimulus", "artifact", "environment", "response", "observed_ms", "target_ms", "owner"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["observed_ms"] <= record["target_ms"] else "REJECT_QA_SCENARIO"

base = {
    "case_id": "CASO-LIM-040-1A", "source": "ops", "stimulus": "100 req/s", "artifact": "api de intake",
    "environment": "peak", "response": "serve", "observed_ms": 280, "target_ms": 300, "owner": "platform",
}
casos = {
    "normal": base,
    "en_el_umbral": {**base, "observed_ms": 300},
    "lento": {**base, "observed_ms": 410},
    "sin_campo_owner": {k: v for k, v in base.items() if k != "owner"},
    "owner_vacio": {**base, "owner": ""},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `normal PASS
en_el_umbral PASS
lento REJECT_QA_SCENARIO
sin_campo_owner MISSING:owner
owner_vacio MISSING:owner` ,
        },
      },
      {
        id: "S40-T1-A-E3",
        subtopicId: "S40-T1-A",
        kind: "transfer",
        title: "Fail-closed: CONTINUE o REQUEST_QA_OWNER",
        preamble:
          "- **Contexto:** en Red Andina no se inventa un dueño cuando falta: se pide. Una ficha puede estar incompleta y ser lenta a la vez.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REJECT_QA_SCENARIO` o `REQUEST_QA_OWNER`.\n- **Éxito:** `lento_y_sin_owner` pide primero el dueño.\n- **Límites:** un hueco no equivale a cumplir ni a incumplir; no asignes `platform` por defecto.",
        instruction:
          "S40-T1-A-E3 · 1. Ejecuta el starter: deja seguir las fichas sin dueño.\n2. Con cualquier hueco, `decide` debe devolver `REQUEST_QA_OWNER`.\n3. Con la ficha completa, sigue solo si la latencia cumple el umbral; si no, la rechaza.\n4. Salida: una decisión por caso.",
        hint: "Si falta un dato, todavía no sabes si la ficha cumple; resuelve esa rama antes de comparar.",
        hints: [
          "Si falta un dato, todavía no sabes si la ficha cumple; resuelve esa rama antes de comparar.",
          "La rama de `missing` va primero y termina la función. Debajo queda la misma regla de latencia de E2, con `CONTINUE` en lugar de `PASS`.",
        ],
        edgeCases: ["dueño vacío", "ficha lenta y además sin dueño", "el caso CASO-LIM-040-1A es sintético"],
        tests: "Cuatro casos: `CONTINUE`, `REJECT_QA_SCENARIO` y dos `REQUEST_QA_OWNER`, incluido el que también es lento.",
        feedback:
          "La ficha `lento_y_sin_owner` pide el dueño antes de rechazar, porque alguien tiene que confirmar la medida y recibir el rechazo. Rellenar `platform` por defecto cerraría la rama con un responsable que nunca aceptó.",
        retrospective:
          "`REQUEST_QA_OWNER` pide un dato y `REJECT_QA_SCENARIO` informa un incumplimiento. El error clásico es tratar la ausencia como permiso. Pregunta: ¿a quién enviarías la petición si el dueño anterior dejó el equipo?",
        starterCode: {
          language: 'python',
          title: "s40-t1-a-e3.py",
          code: `# CASO-LIM-040-1A · decidir con una ficha incompleta (sintético)
# DEFECT: la ficha con huecos sigue adelante y la comparación está al revés
def decide(record: dict) -> str:
    required = {"case_id", "source", "stimulus", "artifact", "environment", "response", "observed_ms", "target_ms", "owner"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["observed_ms"] >= record["target_ms"] else "REJECT_QA_SCENARIO"

base = {
    "case_id": "CASO-LIM-040-1A", "source": "ops", "stimulus": "100 req/s", "artifact": "api de intake",
    "environment": "peak", "response": "serve", "observed_ms": 280, "target_ms": 300, "owner": "platform",
}
casos = {
    "normal": base,
    "lento": {**base, "observed_ms": 410},
    "owner_vacio": {**base, "owner": ""},
    "lento_y_sin_owner": {**base, "observed_ms": 410, "owner": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t1-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "source", "stimulus", "artifact", "environment", "response", "observed_ms", "target_ms", "owner"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "REQUEST_QA_OWNER"
    return "CONTINUE" if record["observed_ms"] <= record["target_ms"] else "REJECT_QA_SCENARIO"

base = {
    "case_id": "CASO-LIM-040-1A", "source": "ops", "stimulus": "100 req/s", "artifact": "api de intake",
    "environment": "peak", "response": "serve", "observed_ms": 280, "target_ms": 300, "owner": "platform",
}
casos = {
    "normal": base,
    "lento": {**base, "observed_ms": 410},
    "owner_vacio": {**base, "owner": ""},
    "lento_y_sin_owner": {**base, "observed_ms": 410, "owner": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
          output: `normal CONTINUE
lento REJECT_QA_SCENARIO
owner_vacio REQUEST_QA_OWNER
lento_y_sin_owner REQUEST_QA_OWNER` ,
        },
      },
      {
        id: "S40-T1-B-E1",
        subtopicId: "S40-T1-B",
        kind: "guided",
        title: "Elegir por min_score y residual",
        preamble:
          "- **Contexto:** la mesa de arquitectura firma la opción de menor costo ponderado con un residual de 2 o menos. El revisor actual aprueba la más cara.\n- **Meta:** corregir la selección y exigir el límite del residual.\n- **Éxito:** solo `menor_costo` imprime `PASS`.\n- **Límites:** no cambies los costos ni la opción elegida en cada caso.",
        instruction:
          "S40-T1-B-E1 · 1. Ejecuta el starter y mira qué opción aprueba.\n2. Los `scores` son costos ponderados, como la tabla de la teoría: corrige la función que elige.\n3. Añade el límite del residual, que se acepta hasta 2.\n4. Salida: una línea por caso con `PASS` o `REOPEN_TRADEOFF`.",
        hint: "Un número alto en `scores` es más caro, no mejor.",
        hints: [
          "Un número alto en `scores` es más caro, no mejor.",
          "`min(d, key=d.get)` devuelve la clave con el valor más bajo. El residual es una segunda condición, unida con `and`.",
        ],
        edgeCases: ["opción más cara", "residual por encima de 2", "el caso CASO-LIM-040-1B es sintético"],
        tests: "Tres casos de `CASO-LIM-040-1B`: `menor_costo` imprime `PASS`; `mas_caro` y `residual_alto` imprimen `REOPEN_TRADEOFF`.",
        feedback:
          "`residual_alto` elige bien y aun así se reabre: el costo y el riesgo se aprueban por separado. Si solo cambias `max` por `min`, esa línea sigue en `PASS` y muestra que falta la segunda condición.",
        retrospective:
          "Con `max` se firma la opción cara. Pregunta: ¿por qué un residual de 2 pasa y uno de 4 reabre la decisión? En E2 aparecerán fichas sin residual o sin la persona que lo firma.",
        starterCode: {
          language: 'python',
          title: "s40-t1-b-e1.py",
          code: `# CASO-LIM-040-1B · costo ponderado y riesgo residual (sintético)
base = {
    "case_id": "CASO-LIM-040-1B", "scores": {"sync": 3.8, "async": 2.2},
    "selected": "async", "risk_owner": "arquitectura", "residual_risk": 2,
}
casos = {
    "menor_costo": base,
    "mas_caro": {**base, "selected": "sync"},
    "residual_alto": {**base, "residual_risk": 4},
}
for nombre, record in casos.items():
    # DEFECT: premia el costo más alto y no revisa el riesgo
    meets_contract = record["selected"] == max(record["scores"], key=record["scores"].get)
    status = "PASS" if meets_contract else "REOPEN_TRADEOFF"
    print("S40-T1-B", nombre, status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t1-b-e1.py",
          code: `base = {
    "case_id": "CASO-LIM-040-1B", "scores": {"sync": 3.8, "async": 2.2},
    "selected": "async", "risk_owner": "arquitectura", "residual_risk": 2,
}
casos = {
    "menor_costo": base,
    "mas_caro": {**base, "selected": "sync"},
    "residual_alto": {**base, "residual_risk": 4},
}
for nombre, record in casos.items():
    meets_contract = record["selected"] == min(record["scores"], key=record["scores"].get) and record["residual_risk"] <= 2
    status = "PASS" if meets_contract else "REOPEN_TRADEOFF"
    print("S40-T1-B", nombre, status)
` ,
          output: `S40-T1-B menor_costo PASS
S40-T1-B mas_caro REOPEN_TRADEOFF
S40-T1-B residual_alto REOPEN_TRADEOFF` ,
        },
      },
      {
        id: "S40-T1-B-E2",
        subtopicId: "S40-T1-B",
        kind: "independent",
        title: "Assess de trade-off en tres rutas",
        preamble:
          "- **Contexto:** a la mesa llegan decisiones elegidas por moda, con residual alto, sin residual o sin la firma de quien lo acepta.\n- **Meta:** separar `PASS`, `REOPEN_TRADEOFF` y `MISSING:` con el nombre del campo que falta.\n- **Éxito:** `residual_cero` pasa y `sin_firma` devuelve `MISSING:risk_owner`.\n- **Límites:** un residual de 0 es un dato, no un hueco; no inventes valores.",
        instruction:
          "S40-T1-B-E2 · 1. Ejecuta el starter y localiza los cuatro casos mal clasificados.\n2. Trata como hueco un campo ausente, `None` o un texto vacío, y conserva el 0 como valor.\n3. Aprueba solo la opción de menor costo con residual de 2 o menos.\n4. Salida: una línea por caso.",
        hint: "Preguntar `if not record[campo]` confundiría el residual 0 con un dato ausente.",
        hints: [
          "Preguntar `if not record[campo]` confundiría el residual 0 con un dato ausente.",
          "Usa la misma búsqueda de huecos de T1-A-E2, que compara con `None` y con el texto vacío. Después reutiliza la regla completa de E1.",
        ],
        edgeCases: ["residual 0", "residual ausente", "firma vacía", "el caso CASO-LIM-040-1B es sintético"],
        tests: "Seis casos: `PASS` para `menor_costo` y `residual_cero`; `REOPEN_TRADEOFF` para `mas_caro` y `residual_alto`; `MISSING:` con su campo para los dos incompletos.",
        feedback:
          "`sin_firma` tiene un buen costo y un buen residual, pero nadie aceptó ese riesgo. `residual_cero` pasa porque alguien lo estimó en 0, que no es lo mismo que no haberlo estimado.",
        retrospective:
          "Una decisión mal elegida se reabre y una ficha incompleta se completa: son dos trabajos distintos para la mesa. Pregunta: ¿qué pasaría en tu función si el residual llegara como el texto `\"2\"`? En E3 la ausencia se escala a una persona.",
        starterCode: {
          language: 'python',
          title: "s40-t1-b-e2.py",
          code: `# CASO-LIM-040-1B · clasificar decisiones de la mesa (sintético)
# DEFECT: aprueba la opción más cara y no ve los campos en blanco
def assess(record: dict) -> str:
    required = {"case_id", "scores", "selected", "risk_owner", "residual_risk"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["selected"] == max(record["scores"], key=record["scores"].get)
    return "PASS" if ok else "REOPEN_TRADEOFF"

base = {
    "case_id": "CASO-LIM-040-1B", "scores": {"sync": 3.8, "async": 2.2},
    "selected": "async", "risk_owner": "arquitectura", "residual_risk": 2,
}
casos = {
    "menor_costo": base,
    "mas_caro": {**base, "selected": "sync"},
    "residual_alto": {**base, "residual_risk": 4},
    "residual_cero": {**base, "residual_risk": 0},
    "sin_residual": {k: v for k, v in base.items() if k != "residual_risk"},
    "sin_firma": {**base, "risk_owner": ""},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t1-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "scores", "selected", "risk_owner", "residual_risk"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["selected"] == min(record["scores"], key=record["scores"].get) and record["residual_risk"] <= 2
    return "PASS" if ok else "REOPEN_TRADEOFF"

base = {
    "case_id": "CASO-LIM-040-1B", "scores": {"sync": 3.8, "async": 2.2},
    "selected": "async", "risk_owner": "arquitectura", "residual_risk": 2,
}
casos = {
    "menor_costo": base,
    "mas_caro": {**base, "selected": "sync"},
    "residual_alto": {**base, "residual_risk": 4},
    "residual_cero": {**base, "residual_risk": 0},
    "sin_residual": {k: v for k, v in base.items() if k != "residual_risk"},
    "sin_firma": {**base, "risk_owner": ""},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `menor_costo PASS
mas_caro REOPEN_TRADEOFF
residual_alto REOPEN_TRADEOFF
residual_cero PASS
sin_residual MISSING:residual_risk
sin_firma MISSING:risk_owner` ,
        },
      },
      {
        id: "S40-T1-B-E3",
        subtopicId: "S40-T1-B",
        kind: "transfer",
        title: "Fail-closed: ESCALATE_RESIDUAL_RISK",
        preamble:
          "- **Contexto:** sin riesgo residual, la mesa de Red Andina no firma: escala la pregunta a quien puede estimarlo.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REOPEN_TRADEOFF` o `ESCALATE_RESIDUAL_RISK`.\n- **Éxito:** `caro_y_sin_residual` se escala antes de reabrirse.\n- **Límites:** no supongas un residual de 0 para cerrar el caso.",
        instruction:
          "S40-T1-B-E3 · 1. Ejecuta el starter: las fichas sin residual siguen adelante.\n2. Con cualquier hueco, devuelve `ESCALATE_RESIDUAL_RISK`.\n3. Con la ficha completa, aplica la regla de costo y residual; si falla, reabre la decisión.\n4. Salida: una decisión por caso.",
        hint: "Comparar `None <= 2` lanza un error: la rama del hueco tiene que ir antes.",
        hints: [
          "Comparar `None <= 2` lanza un error: la rama del hueco tiene que ir antes.",
          "Cambia lo que devuelve la rama de `missing` y repite debajo la condición completa de E2, con `CONTINUE` y `REOPEN_TRADEOFF`.",
        ],
        edgeCases: ["residual `None`", "opción cara y además sin residual", "el caso CASO-LIM-040-1B es sintético"],
        tests: "Cinco casos: un `CONTINUE`, dos `REOPEN_TRADEOFF` (por costo y por residual) y dos `ESCALATE_RESIDUAL_RISK`.",
        feedback:
          "Escalar pide una estimación que nadie hizo; reabrir discute una elección que ya tiene números. Con el residual ausente no se puede saber cuál de las dos cosas pasa, así que se escala primero.",
        retrospective:
          "El error clásico es dejar seguir la ficha porque el costo se ve bien. Pregunta: ¿quién firma el residual en tu dossier del You Do y con qué umbral?",
        starterCode: {
          language: 'python',
          title: "s40-t1-b-e3.py",
          code: `# CASO-LIM-040-1B · decidir sin conocer el riesgo residual (sintético)
# DEFECT: la ficha con huecos sigue adelante y se premia el costo más alto
def decide(record: dict) -> str:
    required = {"case_id", "scores", "selected", "risk_owner", "residual_risk"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "CONTINUE"
    ok = record["selected"] == max(record["scores"], key=record["scores"].get)
    return "CONTINUE" if ok else "REOPEN_TRADEOFF"

base = {
    "case_id": "CASO-LIM-040-1B", "scores": {"sync": 3.8, "async": 2.2},
    "selected": "async", "risk_owner": "arquitectura", "residual_risk": 2,
}
casos = {
    "menor_costo": base,
    "mas_caro": {**base, "selected": "sync"},
    "residual_alto": {**base, "residual_risk": 4},
    "sin_residual": {**base, "residual_risk": None},
    "caro_y_sin_residual": {**base, "selected": "sync", "residual_risk": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t1-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "scores", "selected", "risk_owner", "residual_risk"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "ESCALATE_RESIDUAL_RISK"
    ok = record["selected"] == min(record["scores"], key=record["scores"].get) and record["residual_risk"] <= 2
    return "CONTINUE" if ok else "REOPEN_TRADEOFF"

base = {
    "case_id": "CASO-LIM-040-1B", "scores": {"sync": 3.8, "async": 2.2},
    "selected": "async", "risk_owner": "arquitectura", "residual_risk": 2,
}
casos = {
    "menor_costo": base,
    "mas_caro": {**base, "selected": "sync"},
    "residual_alto": {**base, "residual_risk": 4},
    "sin_residual": {**base, "residual_risk": None},
    "caro_y_sin_residual": {**base, "selected": "sync", "residual_risk": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
          output: `menor_costo CONTINUE
mas_caro REOPEN_TRADEOFF
residual_alto REOPEN_TRADEOFF
sin_residual ESCALATE_RESIDUAL_RISK
caro_y_sin_residual ESCALATE_RESIDUAL_RISK` ,
        },
      },
      {
        id: "S40-T2-A-E1",
        subtopicId: "S40-T2-A",
        kind: "guided",
        title: "Grafo de capas sin saltos",
        preamble:
          "- **Contexto:** Red Andina revisa el grafo de capas de cada cambio. La regla actual pide que todas las flechas terminen en `infrastructure`, lo contrario del diseño.\n- **Meta:** rechazar los dos saltos prohibidos y los diseños que no declaran el dominio.\n- **Éxito:** solo `limpio` imprime `PASS`.\n- **Límites:** `infrastructure→domain` está permitida; no borres flechas de los casos.",
        instruction:
          "S40-T2-A-E1 · 1. Ejecuta el starter: también rechaza el grafo limpio.\n2. Define `forbidden`, un conjunto con las dos flechas prohibidas de la teoría.\n3. Acepta el diseño si ninguna de sus flechas está ahí y `domain` figura entre las capas.\n4. Salida: una línea por caso y el grafo del diseño limpio.",
        hint: "Cada flecha ya es una tupla `(origen, destino)`, así que puedes buscarla con `in` dentro de un conjunto.",
        hints: [
          "Cada flecha ya es una tupla `(origen, destino)`, así que puedes buscarla con `in` dentro de un conjunto.",
          "Con `all(...)` compruebas que ninguna flecha pertenece a `forbidden`. La capa se busca en `record[\"layers\"]` y las dos condiciones se unen con `and`.",
        ],
        edgeCases: ["una sola flecha prohibida entre varias válidas", "capas sin dominio", "el caso CASO-LIM-040-2A es sintético"],
        tests: "Cuatro casos de `CASO-LIM-040-2A`: `limpio` imprime `PASS` y los otros tres, `REDRAW_BOUNDARY`; la última línea muestra el grafo limpio.",
        feedback:
          "Los dos saltos agregan una sola flecha a un grafo correcto, y eso basta para redibujar la frontera. `infrastructure→domain` se acepta porque el adaptador mira hacia adentro.",
        retrospective:
          "Una lista explícita de flechas prohibidas se puede discutir y probar; «sentir» las capas, no. Pregunta: ¿qué caso seguiría en `PASS` si `forbidden` tuviera solo la flecha del dominio? En E2 llegará un grafo vacío.",
        starterCode: {
          language: 'python',
          title: "s40-t2-a-e1.py",
          code: `# CASO-LIM-040-2A · grafo de capas (sintético)
base = {
    "case_id": "CASO-LIM-040-2A",
    "layers": ["presentation", "application", "domain", "infrastructure"],
    "dependencies": [("presentation", "application"), ("application", "domain"), ("infrastructure", "domain")],
}
casos = {
    "limpio": base,
    "salto_interfaz": {**base, "dependencies": base["dependencies"] + [("presentation", "infrastructure")]},
    "dominio_acoplado": {**base, "dependencies": base["dependencies"] + [("domain", "infrastructure")]},
    "sin_dominio": {**base, "layers": ["presentation", "application", "infrastructure"], "dependencies": [("presentation", "application")]},
}
for nombre, record in casos.items():
    # DEFECT: pide que todo apunte hacia afuera
    meets_contract = all(destino == "infrastructure" for _, destino in record["dependencies"])
    status = "PASS" if meets_contract else "REDRAW_BOUNDARY"
    print("S40-T2-A", nombre, status)
print("graph", base["dependencies"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t2-a-e1.py",
          code: `base = {
    "case_id": "CASO-LIM-040-2A",
    "layers": ["presentation", "application", "domain", "infrastructure"],
    "dependencies": [("presentation", "application"), ("application", "domain"), ("infrastructure", "domain")],
}
casos = {
    "limpio": base,
    "salto_interfaz": {**base, "dependencies": base["dependencies"] + [("presentation", "infrastructure")]},
    "dominio_acoplado": {**base, "dependencies": base["dependencies"] + [("domain", "infrastructure")]},
    "sin_dominio": {**base, "layers": ["presentation", "application", "infrastructure"], "dependencies": [("presentation", "application")]},
}
forbidden = {("domain", "infrastructure"), ("presentation", "infrastructure")}
for nombre, record in casos.items():
    meets_contract = all(flecha not in forbidden for flecha in record["dependencies"]) and "domain" in record["layers"]
    status = "PASS" if meets_contract else "REDRAW_BOUNDARY"
    print("S40-T2-A", nombre, status)
print("graph", base["dependencies"])
` ,
          output: `S40-T2-A limpio PASS
S40-T2-A salto_interfaz REDRAW_BOUNDARY
S40-T2-A dominio_acoplado REDRAW_BOUNDARY
S40-T2-A sin_dominio REDRAW_BOUNDARY
graph [('presentation', 'application'), ('application', 'domain'), ('infrastructure', 'domain')]` ,
        },
      },
      {
        id: "S40-T2-A-E2",
        subtopicId: "S40-T2-A",
        kind: "independent",
        title: "Assess: grafo limpio o REDRAW",
        preamble:
          "- **Contexto:** algunos dossiers llegan sin grafo o con la lista de flechas vacía. `all(...)` sobre una lista vacía da `True`, así que el diseño sin evidencia parece limpio.\n- **Meta:** separar `PASS`, `REDRAW_BOUNDARY` y `MISSING:dependencies`.\n- **Éxito:** `grafo_vacio` y `sin_grafo` reciben la misma respuesta.\n- **Límites:** busca los huecos primero; no agregues flechas para completar el grafo.",
        instruction:
          "S40-T2-A-E2 · 1. Ejecuta el starter y mira qué responde a `grafo_vacio`.\n2. Incluye la lista vacía entre los huecos que detecta `missing`.\n3. Aplica la regla de E1 a las fichas completas.\n4. Salida: una línea por caso.",
        hint: "Una lista vacía no tiene ninguna flecha prohibida, y tampoco demuestra nada.",
        hints: [
          "Una lista vacía no tiene ninguna flecha prohibida, y tampoco demuestra nada.",
          "Agrega `[]` a los valores con los que comparas: `record.get(campo) in (None, \"\", [])`. Después usa `forbidden` y la capa `domain`.",
        ],
        edgeCases: ["lista de flechas vacía", "campo dependencies ausente", "el caso CASO-LIM-040-2A es sintético"],
        tests: "Seis casos: un `PASS`, tres `REDRAW_BOUNDARY` y dos `MISSING:dependencies`, uno de ellos con la lista vacía.",
        feedback:
          "`REDRAW_BOUNDARY` afirma que hay una flecha prohibida o que falta el dominio en un grafo que existe. Con la lista vacía no puedes afirmar ni eso ni lo contrario, así que la respuesta es `MISSING:dependencies`.",
        retrospective:
          "`all([])` es `True`: una regla que recorre una lista vacía aprueba sin haber mirado nada. Pregunta: ¿en qué otra revisión de este curso podría colarse una lista vacía? En E3 el grafo ausente se envía al dueño de la capa.",
        starterCode: {
          language: 'python',
          title: "s40-t2-a-e2.py",
          code: `# CASO-LIM-040-2A · revisar grafos que pueden venir vacíos (sintético)
# DEFECT: no distingue un grafo vacío y pide que todo apunte hacia afuera
def assess(record: dict) -> str:
    required = {"case_id", "layers", "dependencies"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = all(destino == "infrastructure" for _, destino in record["dependencies"])
    return "PASS" if ok else "REDRAW_BOUNDARY"

base = {
    "case_id": "CASO-LIM-040-2A",
    "layers": ["presentation", "application", "domain", "infrastructure"],
    "dependencies": [("presentation", "application"), ("application", "domain"), ("infrastructure", "domain")],
}
casos = {
    "limpio": base,
    "salto_interfaz": {**base, "dependencies": base["dependencies"] + [("presentation", "infrastructure")]},
    "dominio_acoplado": {**base, "dependencies": base["dependencies"] + [("domain", "infrastructure")]},
    "sin_dominio": {**base, "layers": ["presentation", "application", "infrastructure"], "dependencies": [("presentation", "application")]},
    "grafo_vacio": {**base, "dependencies": []},
    "sin_grafo": {k: v for k, v in base.items() if k != "dependencies"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t2-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "layers", "dependencies"}
    missing = sorted(k for k in required if record.get(k) in (None, "", []))
    if missing:
        return "MISSING:" + ",".join(missing)
    forbidden = {("domain", "infrastructure"), ("presentation", "infrastructure")}
    ok = all(flecha not in forbidden for flecha in record["dependencies"]) and "domain" in record["layers"]
    return "PASS" if ok else "REDRAW_BOUNDARY"

base = {
    "case_id": "CASO-LIM-040-2A",
    "layers": ["presentation", "application", "domain", "infrastructure"],
    "dependencies": [("presentation", "application"), ("application", "domain"), ("infrastructure", "domain")],
}
casos = {
    "limpio": base,
    "salto_interfaz": {**base, "dependencies": base["dependencies"] + [("presentation", "infrastructure")]},
    "dominio_acoplado": {**base, "dependencies": base["dependencies"] + [("domain", "infrastructure")]},
    "sin_dominio": {**base, "layers": ["presentation", "application", "infrastructure"], "dependencies": [("presentation", "application")]},
    "grafo_vacio": {**base, "dependencies": []},
    "sin_grafo": {k: v for k, v in base.items() if k != "dependencies"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `limpio PASS
salto_interfaz REDRAW_BOUNDARY
dominio_acoplado REDRAW_BOUNDARY
sin_dominio REDRAW_BOUNDARY
grafo_vacio MISSING:dependencies
sin_grafo MISSING:dependencies` ,
        },
      },
      {
        id: "S40-T2-A-E3",
        subtopicId: "S40-T2-A",
        kind: "transfer",
        title: "Fail-closed: REVIEW_LAYER_OWNER",
        preamble:
          "- **Contexto:** cuando no hay grafo, Red Andina pregunta al dueño de la capa en lugar de suponer que está limpia.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REDRAW_BOUNDARY` o `REVIEW_LAYER_OWNER`.\n- **Éxito:** los dos casos sin flechas piden revisión, aunque uno también carezca de dominio.\n- **Límites:** no dibujes un grafo por defecto para desbloquear la revisión.",
        instruction:
          "S40-T2-A-E3 · 1. Ejecuta el starter: los grafos vacíos siguen adelante.\n2. Con cualquier hueco, devuelve `REVIEW_LAYER_OWNER`.\n3. Con el grafo presente, continúa solo si está limpio; si no, manda redibujar.\n4. Salida: una decisión por caso.",
        hint: "Sin flechas no sabes si hay un salto: resuelve esa rama antes de aplicar la regla.",
        hints: [
          "Sin flechas no sabes si hay un salto: resuelve esa rama antes de aplicar la regla.",
          "La rama de `missing` devuelve la petición de revisión. Debajo va la regla de E1 con `CONTINUE` y `REDRAW_BOUNDARY`.",
        ],
        edgeCases: ["lista de flechas vacía", "capas incompletas y además sin grafo", "el caso CASO-LIM-040-2A es sintético"],
        tests: "Cinco casos: un `CONTINUE`, dos `REDRAW_BOUNDARY` y dos `REVIEW_LAYER_OWNER`.",
        feedback:
          "El dueño de la capa puede aportar el grafo que falta; un algoritmo no. `REDRAW_BOUNDARY` queda para cuando hay una flecha que señalar, y así quien recibe el rechazo sabe qué corregir.",
        retrospective:
          "El error clásico es leer la ausencia de flechas como ausencia de problemas. Pregunta: si revisaras un sistema real, ¿qué flecha prohibida buscarías primero y en qué archivo?",
        starterCode: {
          language: 'python',
          title: "s40-t2-a-e3.py",
          code: `# CASO-LIM-040-2A · decidir sin el grafo de capas (sintético)
# DEFECT: el dossier sin grafo sigue adelante y la regla mira hacia afuera
def decide(record: dict) -> str:
    required = {"case_id", "layers", "dependencies"}
    missing = sorted(k for k in required if record.get(k) in (None, "", []))
    if missing:
        return "CONTINUE"
    ok = all(destino == "infrastructure" for _, destino in record["dependencies"])
    return "CONTINUE" if ok else "REDRAW_BOUNDARY"

base = {
    "case_id": "CASO-LIM-040-2A",
    "layers": ["presentation", "application", "domain", "infrastructure"],
    "dependencies": [("presentation", "application"), ("application", "domain"), ("infrastructure", "domain")],
}
casos = {
    "limpio": base,
    "salto_interfaz": {**base, "dependencies": base["dependencies"] + [("presentation", "infrastructure")]},
    "dominio_acoplado": {**base, "dependencies": base["dependencies"] + [("domain", "infrastructure")]},
    "grafo_vacio": {**base, "dependencies": []},
    "sin_dominio_ni_grafo": {**base, "layers": ["presentation"], "dependencies": []},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t2-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "layers", "dependencies"}
    missing = sorted(k for k in required if record.get(k) in (None, "", []))
    if missing:
        return "REVIEW_LAYER_OWNER"
    forbidden = {("domain", "infrastructure"), ("presentation", "infrastructure")}
    ok = all(flecha not in forbidden for flecha in record["dependencies"]) and "domain" in record["layers"]
    return "CONTINUE" if ok else "REDRAW_BOUNDARY"

base = {
    "case_id": "CASO-LIM-040-2A",
    "layers": ["presentation", "application", "domain", "infrastructure"],
    "dependencies": [("presentation", "application"), ("application", "domain"), ("infrastructure", "domain")],
}
casos = {
    "limpio": base,
    "salto_interfaz": {**base, "dependencies": base["dependencies"] + [("presentation", "infrastructure")]},
    "dominio_acoplado": {**base, "dependencies": base["dependencies"] + [("domain", "infrastructure")]},
    "grafo_vacio": {**base, "dependencies": []},
    "sin_dominio_ni_grafo": {**base, "layers": ["presentation"], "dependencies": []},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
          output: `limpio CONTINUE
salto_interfaz REDRAW_BOUNDARY
dominio_acoplado REDRAW_BOUNDARY
grafo_vacio REVIEW_LAYER_OWNER
sin_dominio_ni_grafo REVIEW_LAYER_OWNER` ,
        },
      },
      {
        id: "S40-T2-B-E1",
        subtopicId: "S40-T2-B",
        kind: "guided",
        title: "DIP con implements_port y tests",
        preamble:
          "- **Contexto:** la ficha de `CaseRepository` resume si el adaptador cumple el puerto, qué importa el dominio y cuántas pruebas de contrato pasan. `sqlalchemy` es una biblioteca para hablar con bases de datos SQL.\n- **Meta:** que la regla lea esa evidencia en vez de comparar nombres.\n- **Éxito:** solo `hexagonal` imprime `PASS`; `acoplado` muestra `domain->infra`.\n- **Límites:** no uses el nombre del adaptador como prueba de nada.",
        instruction:
          "S40-T2-B-E1 · 1. Ejecuta el starter: rechaza hasta el diseño correcto, porque compara nombres.\n2. Exige las tres evidencias de la teoría: cumple el puerto, el dominio no importa infraestructura y hay al menos 3 pruebas.\n3. Conserva la columna `dep`.\n4. Salida: una línea por caso.",
        hint: "`MemoryCaseRepository` no tiene por qué llamarse igual que el puerto que implementa.",
        hints: [
          "`MemoryCaseRepository` no tiene por qué llamarse igual que el puerto que implementa.",
          "Una lista vacía cuenta como falso, así que `not record[\"domain_imports\"]` es verdadero cuando el dominio está limpio. Une las tres condiciones con `and`.",
        ],
        edgeCases: ["dominio con una importación de infraestructura", "adaptador que no cumple el puerto", "2 pruebas de contrato", "el caso CASO-LIM-040-2B es sintético"],
        tests: "Cuatro casos de `CASO-LIM-040-2B`: `hexagonal` imprime `PASS`; `acoplado`, `sin_implementar` y `pocas_pruebas` imprimen `NO_PASS`.",
        feedback:
          "Cada caso rechazado incumple una sola condición, de modo que olvidar cualquiera deja una línea en `PASS`. `acoplado` tiene un adaptador con buen nombre y tres pruebas, pero el dominio importa una biblioteca de bases de datos.",
        retrospective:
          "El error clásico es confiar en que algo llamado `Repository` cumple el puerto. Pregunta: ¿qué caso pasaría si olvidas contar las pruebas? En E2 cada incumplimiento tendrá su propia respuesta.",
        starterCode: {
          language: 'python',
          title: "s40-t2-b-e1.py",
          code: `# CASO-LIM-040-2B · ficha de puertos y adaptadores (sintético)
base = {
    "case_id": "CASO-LIM-040-2B", "port": "CaseRepository", "adapter": "MemoryCaseRepository",
    "implements_port": True, "domain_imports": [], "contract_tests": 3,
}
casos = {
    "hexagonal": base,
    "acoplado": {**base, "adapter": "SqlCaseRepository", "domain_imports": ["sqlalchemy"]},
    "sin_implementar": {**base, "implements_port": False},
    "pocas_pruebas": {**base, "contract_tests": 2},
}
for nombre, record in casos.items():
    # DEFECT: compara nombres y premia que el dominio importe infraestructura
    meets_contract = record["adapter"] == record["port"] and bool(record["domain_imports"])
    status = "PASS" if meets_contract else "NO_PASS"
    dep = "domain->infra" if record["domain_imports"] else "domain<-adapters"
    print("S40-T2-B", nombre, status, dep)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t2-b-e1.py",
          code: `base = {
    "case_id": "CASO-LIM-040-2B", "port": "CaseRepository", "adapter": "MemoryCaseRepository",
    "implements_port": True, "domain_imports": [], "contract_tests": 3,
}
casos = {
    "hexagonal": base,
    "acoplado": {**base, "adapter": "SqlCaseRepository", "domain_imports": ["sqlalchemy"]},
    "sin_implementar": {**base, "implements_port": False},
    "pocas_pruebas": {**base, "contract_tests": 2},
}
for nombre, record in casos.items():
    meets_contract = record["implements_port"] and not record["domain_imports"] and record["contract_tests"] >= 3
    status = "PASS" if meets_contract else "NO_PASS"
    dep = "domain->infra" if record["domain_imports"] else "domain<-adapters"
    print("S40-T2-B", nombre, status, dep)
` ,
          output: `S40-T2-B hexagonal PASS domain<-adapters
S40-T2-B acoplado NO_PASS domain->infra
S40-T2-B sin_implementar NO_PASS domain<-adapters
S40-T2-B pocas_pruebas NO_PASS domain<-adapters` ,
        },
      },
      {
        id: "S40-T2-B-E2",
        subtopicId: "S40-T2-B",
        kind: "independent",
        title: "Assess hexagonal en tres rutas",
        preamble:
          "- **Contexto:** «no pasa» no dice qué arreglar. Un dominio que importa `sqlalchemy` se corrige aplicando la inversión de dependencias; un puerto con dos pruebas se corrige escribiendo más pruebas.\n- **Meta:** dar a cada caso su respuesta: `PASS`, `INVERT_DEPENDENCY`, `DEFINE_PORT_CONTRACT` o `MISSING:contract_tests`.\n- **Éxito:** `pocas_pruebas` no recibe la misma respuesta que `acoplado`.\n- **Límites:** busca los huecos primero; no uses el nombre del adaptador.",
        instruction:
          "S40-T2-B-E2 · 1. Ejecuta el starter: manda invertir la dependencia hasta en el diseño correcto.\n2. Con menos de 3 pruebas, devuelve `DEFINE_PORT_CONTRACT`.\n3. Si el adaptador no cumple el puerto o el dominio importa infraestructura, devuelve `INVERT_DEPENDENCY`.\n4. Salida: una línea por caso.",
        hint: "Son dos preguntas distintas: ¿hay pruebas suficientes? y ¿hacia dónde apuntan las importaciones?",
        hints: [
          "Son dos preguntas distintas: ¿hay pruebas suficientes? y ¿hacia dónde apuntan las importaciones?",
          "Después de la rama de `missing`, escribe un `if` para el número de pruebas. Debajo, combina `implements_port` con `not record[\"domain_imports\"]`.",
        ],
        edgeCases: ["2 pruebas de contrato", "campo contract_tests ausente", "importación de sqlalchemy en el dominio", "el caso CASO-LIM-040-2B es sintético"],
        tests: "Cinco casos: un `PASS`, dos `INVERT_DEPENDENCY`, un `DEFINE_PORT_CONTRACT` y un `MISSING:contract_tests`.",
        feedback:
          "`INVERT_DEPENDENCY` ordena aplicar DIP: el dominio declara el puerto y deja de importar infraestructura. `DEFINE_PORT_CONTRACT` no acusa al diseño; dice que todavía falta evidencia.",
        retrospective:
          "Una respuesta que nombra el arreglo ahorra una reunión. Pregunta: con `implements_port` en `True` y `domain_imports` con `sqlalchemy`, ¿qué debe devolver `assess` y por qué? En E3 decidirás qué hacer cuando fallan dos cosas a la vez.",
        starterCode: {
          language: 'python',
          title: "s40-t2-b-e2.py",
          code: `# CASO-LIM-040-2B · una respuesta para cada problema del puerto (sintético)
# DEFECT: compara nombres y da la misma respuesta a problemas distintos
def assess(record: dict) -> str:
    required = {"case_id", "port", "adapter", "implements_port", "domain_imports", "contract_tests"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["adapter"] == record["port"] and bool(record["domain_imports"])
    return "PASS" if ok else "INVERT_DEPENDENCY"

base = {
    "case_id": "CASO-LIM-040-2B", "port": "CaseRepository", "adapter": "MemoryCaseRepository",
    "implements_port": True, "domain_imports": [], "contract_tests": 3,
}
casos = {
    "hexagonal": base,
    "acoplado": {**base, "adapter": "SqlCaseRepository", "domain_imports": ["sqlalchemy"]},
    "sin_implementar": {**base, "implements_port": False},
    "pocas_pruebas": {**base, "contract_tests": 2},
    "sin_pruebas": {k: v for k, v in base.items() if k != "contract_tests"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t2-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "port", "adapter", "implements_port", "domain_imports", "contract_tests"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["contract_tests"] < 3:
        return "DEFINE_PORT_CONTRACT"
    ok = record["implements_port"] and not record["domain_imports"]
    return "PASS" if ok else "INVERT_DEPENDENCY"

base = {
    "case_id": "CASO-LIM-040-2B", "port": "CaseRepository", "adapter": "MemoryCaseRepository",
    "implements_port": True, "domain_imports": [], "contract_tests": 3,
}
casos = {
    "hexagonal": base,
    "acoplado": {**base, "adapter": "SqlCaseRepository", "domain_imports": ["sqlalchemy"]},
    "sin_implementar": {**base, "implements_port": False},
    "pocas_pruebas": {**base, "contract_tests": 2},
    "sin_pruebas": {k: v for k, v in base.items() if k != "contract_tests"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `hexagonal PASS
acoplado INVERT_DEPENDENCY
sin_implementar INVERT_DEPENDENCY
pocas_pruebas DEFINE_PORT_CONTRACT
sin_pruebas MISSING:contract_tests` ,
        },
      },
      {
        id: "S40-T2-B-E3",
        subtopicId: "S40-T2-B",
        kind: "transfer",
        title: "Fail-closed: DEFINE_PORT_CONTRACT",
        preamble:
          "- **Contexto:** antes de mover una importación conviene tener las pruebas que avisan si algo se rompe. Por eso Red Andina pide el contrato del puerto antes que el cambio de dependencia.\n- **Meta:** que `decide` devuelva `CONTINUE`, `INVERT_DEPENDENCY` o `DEFINE_PORT_CONTRACT`.\n- **Éxito:** `acoplado_sin_pruebas` pide primero las pruebas.\n- **Límites:** no des por hecho que un puerto sin pruebas funciona.",
        instruction:
          "S40-T2-B-E3 · 1. Ejecuta el starter: la ficha sin dato de pruebas sigue adelante.\n2. Con un hueco o con menos de 3 pruebas, devuelve `DEFINE_PORT_CONTRACT`.\n3. Con pruebas suficientes, revisa el puerto y las importaciones.\n4. Salida: una decisión por caso.",
        hint: "0 pruebas no es un hueco, pero tampoco llega al mínimo: necesita la segunda comprobación.",
        hints: [
          "0 pruebas no es un hueco, pero tampoco llega al mínimo: necesita la segunda comprobación.",
          "La rama de `missing` y la de menos de 3 pruebas devuelven lo mismo. Solo después se decide entre `CONTINUE` e `INVERT_DEPENDENCY`.",
        ],
        edgeCases: ["contract_tests en 0", "contract_tests sin dato", "dominio acoplado y además sin pruebas", "el caso CASO-LIM-040-2B es sintético"],
        tests: "Seis casos: un `CONTINUE`, dos `INVERT_DEPENDENCY` y tres `DEFINE_PORT_CONTRACT`, incluido el que además está acoplado.",
        feedback:
          "El caso `acoplado_sin_pruebas` tiene dos problemas y la decisión fija el orden: primero las pruebas, que después protegen el cambio de dependencia. Al revés, moverías código sin red.",
        retrospective:
          "La falta de pruebas no demuestra un dominio acoplado; solo impide afirmar que no lo está. Pregunta: ¿qué tres pruebas darías al adaptador SQL antes de reemplazar al de memoria?",
        starterCode: {
          language: 'python',
          title: "s40-t2-b-e3.py",
          code: `# CASO-LIM-040-2B · decidir el siguiente paso del puerto (sintético)
# DEFECT: la ficha sin dato de pruebas sigue adelante y la regla compara nombres
def decide(record: dict) -> str:
    required = {"case_id", "port", "adapter", "implements_port", "domain_imports", "contract_tests"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "CONTINUE"
    ok = record["adapter"] == record["port"] and bool(record["domain_imports"])
    return "CONTINUE" if ok else "INVERT_DEPENDENCY"

base = {
    "case_id": "CASO-LIM-040-2B", "port": "CaseRepository", "adapter": "MemoryCaseRepository",
    "implements_port": True, "domain_imports": [], "contract_tests": 3,
}
casos = {
    "hexagonal": base,
    "acoplado": {**base, "adapter": "SqlCaseRepository", "domain_imports": ["sqlalchemy"]},
    "sin_implementar": {**base, "implements_port": False},
    "pocas_pruebas": {**base, "contract_tests": 2},
    "sin_dato_de_pruebas": {**base, "contract_tests": None},
    "acoplado_sin_pruebas": {**base, "domain_imports": ["sqlalchemy"], "contract_tests": 0},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t2-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "port", "adapter", "implements_port", "domain_imports", "contract_tests"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "DEFINE_PORT_CONTRACT"
    if record["contract_tests"] < 3:
        return "DEFINE_PORT_CONTRACT"
    ok = record["implements_port"] and not record["domain_imports"]
    return "CONTINUE" if ok else "INVERT_DEPENDENCY"

base = {
    "case_id": "CASO-LIM-040-2B", "port": "CaseRepository", "adapter": "MemoryCaseRepository",
    "implements_port": True, "domain_imports": [], "contract_tests": 3,
}
casos = {
    "hexagonal": base,
    "acoplado": {**base, "adapter": "SqlCaseRepository", "domain_imports": ["sqlalchemy"]},
    "sin_implementar": {**base, "implements_port": False},
    "pocas_pruebas": {**base, "contract_tests": 2},
    "sin_dato_de_pruebas": {**base, "contract_tests": None},
    "acoplado_sin_pruebas": {**base, "domain_imports": ["sqlalchemy"], "contract_tests": 0},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
          output: `hexagonal CONTINUE
acoplado INVERT_DEPENDENCY
sin_implementar INVERT_DEPENDENCY
pocas_pruebas DEFINE_PORT_CONTRACT
sin_dato_de_pruebas DEFINE_PORT_CONTRACT
acoplado_sin_pruebas DEFINE_PORT_CONTRACT` ,
        },
      },
      {
        id: "S40-T3-A-E1",
        subtopicId: "S40-T3-A",
        kind: "guided",
        title: "Context map con ACL case→record",
        preamble:
          "- **Contexto:** intake provee casos y ER los consume como registros. El revisor actual aprueba los mapas en los que los dos contextos repiten palabras sin explicarlas.\n- **Meta:** aceptar el mapa si toda palabra compartida está traducida y `case` equivale a `record`.\n- **Éxito:** pasan `declarado` y `repetida_y_traducida`.\n- **Límites:** repetir una palabra es válido cuando el mapa la explica; no agregues traducciones a los casos.",
        instruction:
          "S40-T3-A-E1 · 1. Ejecuta el starter: aprueba la palabra repetida sin explicar y rechaza el mapa correcto.\n2. Calcula qué palabras usan los dos contextos y no aparecen en `translations`.\n3. Acepta el mapa si no queda ninguna y la traducción de `case` es `record`.\n4. Salida: una línea por caso y el mapa declarado.",
        hint: "`source` está en los dos conjuntos y no en `translations`: esa es la palabra que nadie explicó.",
        hints: [
          "`source` está en los dos conjuntos y no en `translations`: esa es la palabra que nadie explicó.",
          "La intersección `intake & er` da las palabras compartidas; réstale `set(record[\"translations\"])`. Después compara `record[\"translations\"].get(\"case\")`.",
        ],
        edgeCases: ["palabra repetida con traducción", "palabra repetida sin traducción", "traducción a un término equivocado", "el caso CASO-LIM-040-3A es sintético"],
        tests: "Cuatro casos de `CASO-LIM-040-3A`: `declarado` y `repetida_y_traducida` imprimen `PASS`; los otros dos, `SPLIT_CONTEXTS`; la última línea muestra el mapa.",
        feedback:
          "Exigir vocabularios sin ninguna palabra en común rechazaría `repetida_y_traducida`, que es un mapa correcto: ER también dice `case`, y la traducción aclara que el de intake es su `record`. Lo que se separa es la palabra que cada lado entiende a su manera sin decirlo.",
        retrospective:
          "Una frontera de lenguaje se demuestra con el mapa y sus traducciones. Pregunta: si `source` significa «canal» en intake y «archivo» en ER, ¿qué harías, traducirla o renombrarla en uno de los dos? En E2 llegarán mapas sin traducciones.",
        starterCode: {
          language: 'python',
          title: "s40-t3-a-e1.py",
          code: `# CASO-LIM-040-3A · mapa de contextos entre intake y ER (sintético)
def mapa(intake: set, er: set, translations: dict) -> dict:
    return {
        "case_id": "CASO-LIM-040-3A",
        "rows": [
            {"bc": "intake", "terms": intake, "relation": "supplier"},
            {"bc": "er", "terms": er, "relation": "customer"},
        ],
        "translations": translations,  # término de intake -> término de ER
    }

casos = {
    "declarado": mapa({"case"}, {"record", "score"}, {"case": "record"}),
    "repetida_sin_explicar": mapa({"case", "source"}, {"record", "score", "source"}, {"case": "record"}),
    "repetida_y_traducida": mapa({"case"}, {"case", "record", "score"}, {"case": "record"}),
    "traduccion_equivocada": mapa({"case"}, {"record", "score"}, {"case": "score"}),
}
for nombre, record in casos.items():
    intake, er = (row["terms"] for row in record["rows"])
    # DEFECT: aprueba las palabras repetidas aunque nadie las explique
    meets_contract = bool(intake & er)
    status = "PASS" if meets_contract else "SPLIT_CONTEXTS"
    print("S40-T3-A", nombre, status)
print("map", [(row["bc"], sorted(row["terms"])) for row in casos["declarado"]["rows"]])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t3-a-e1.py",
          code: `def mapa(intake: set, er: set, translations: dict) -> dict:
    return {
        "case_id": "CASO-LIM-040-3A",
        "rows": [
            {"bc": "intake", "terms": intake, "relation": "supplier"},
            {"bc": "er", "terms": er, "relation": "customer"},
        ],
        "translations": translations,  # término de intake -> término de ER
    }

casos = {
    "declarado": mapa({"case"}, {"record", "score"}, {"case": "record"}),
    "repetida_sin_explicar": mapa({"case", "source"}, {"record", "score", "source"}, {"case": "record"}),
    "repetida_y_traducida": mapa({"case"}, {"case", "record", "score"}, {"case": "record"}),
    "traduccion_equivocada": mapa({"case"}, {"record", "score"}, {"case": "score"}),
}
for nombre, record in casos.items():
    intake, er = (row["terms"] for row in record["rows"])
    sin_explicar = (intake & er) - set(record["translations"])
    meets_contract = not sin_explicar and record["translations"].get("case") == "record"
    status = "PASS" if meets_contract else "SPLIT_CONTEXTS"
    print("S40-T3-A", nombre, status)
print("map", [(row["bc"], sorted(row["terms"])) for row in casos["declarado"]["rows"]])
` ,
          output: `S40-T3-A declarado PASS
S40-T3-A repetida_sin_explicar SPLIT_CONTEXTS
S40-T3-A repetida_y_traducida PASS
S40-T3-A traduccion_equivocada SPLIT_CONTEXTS
map [('intake', ['case']), ('er', ['record', 'score'])]` ,
        },
      },
      {
        id: "S40-T3-A-E2",
        subtopicId: "S40-T3-A",
        kind: "independent",
        title: "Assess: SPLIT_CONTEXTS o MISSING",
        preamble:
          "- **Contexto:** un mapa con traducciones equivocadas y un proyecto sin mapa son problemas distintos. Para el primero hay algo que corregir; para el segundo, algo que escribir.\n- **Meta:** separar `PASS`, `SPLIT_CONTEXTS` y `MISSING:translations`.\n- **Éxito:** `mapa_vacio` recibe la misma respuesta que `sin_mapa`.\n- **Límites:** no inventes traducciones para que un caso pase.",
        instruction:
          "S40-T3-A-E2 · 1. Ejecuta el starter y anota los tres casos mal clasificados.\n2. Trata un diccionario de traducciones vacío como un hueco.\n3. Aplica a las fichas completas la regla de E1.\n4. Salida: una línea por caso.",
        hint: "`{}` existe como campo, pero no traduce nada.",
        hints: [
          "`{}` existe como campo, pero no traduce nada.",
          "Compara cada campo con `(None, \"\", {})`. Para la regla, resta las palabras traducidas a la intersección de los dos vocabularios.",
        ],
        edgeCases: ["traducciones vacías", "campo translations ausente", "palabra repetida con traducción", "el caso CASO-LIM-040-3A es sintético"],
        tests: "Seis casos: `PASS` para `declarado` y `repetida_y_traducida`; `SPLIT_CONTEXTS` para los dos mapas con error; `MISSING:translations` para el vacío y el ausente.",
        feedback:
          "`SPLIT_CONTEXTS` señala una palabra o una traducción concreta que hay que separar. Con el mapa vacío no hay traducción que evaluar, y por eso la respuesta pide el dato en vez de condenar los contextos.",
        retrospective:
          "Traducir en la pantalla de recepción «sobre la marcha» no deja un mapa que otro equipo pueda leer. Pregunta: ¿por qué `mapa_vacio` no pasa aunque sus vocabularios no compartan ninguna palabra? En E3 la falta de mapa convoca un taller.",
        starterCode: {
          language: 'python',
          title: "s40-t3-a-e2.py",
          code: `# CASO-LIM-040-3A · mapas con errores y mapas ausentes (sintético)
# DEFECT: aprueba palabras repetidas y no reconoce un mapa vacío
def assess(record: dict) -> str:
    required = {"case_id", "contexts", "translations"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    intake, er = record["contexts"]["intake"], record["contexts"]["er"]
    return "PASS" if intake & er else "SPLIT_CONTEXTS"

base = {
    "case_id": "CASO-LIM-040-3A",
    "contexts": {"intake": {"case"}, "er": {"record", "score"}},
    "translations": {"case": "record"},
}
casos = {
    "declarado": base,
    "repetida_sin_explicar": {**base, "contexts": {"intake": {"case", "source"}, "er": {"record", "source"}}},
    "repetida_y_traducida": {**base, "contexts": {"intake": {"case"}, "er": {"case", "record"}}},
    "traduccion_equivocada": {**base, "translations": {"case": "score"}},
    "mapa_vacio": {**base, "translations": {}},
    "sin_mapa": {k: v for k, v in base.items() if k != "translations"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t3-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "contexts", "translations"}
    missing = sorted(k for k in required if record.get(k) in (None, "", {}))
    if missing:
        return "MISSING:" + ",".join(missing)
    intake, er = record["contexts"]["intake"], record["contexts"]["er"]
    sin_explicar = (intake & er) - set(record["translations"])
    ok = not sin_explicar and record["translations"].get("case") == "record"
    return "PASS" if ok else "SPLIT_CONTEXTS"

base = {
    "case_id": "CASO-LIM-040-3A",
    "contexts": {"intake": {"case"}, "er": {"record", "score"}},
    "translations": {"case": "record"},
}
casos = {
    "declarado": base,
    "repetida_sin_explicar": {**base, "contexts": {"intake": {"case", "source"}, "er": {"record", "source"}}},
    "repetida_y_traducida": {**base, "contexts": {"intake": {"case"}, "er": {"case", "record"}}},
    "traduccion_equivocada": {**base, "translations": {"case": "score"}},
    "mapa_vacio": {**base, "translations": {}},
    "sin_mapa": {k: v for k, v in base.items() if k != "translations"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `declarado PASS
repetida_sin_explicar SPLIT_CONTEXTS
repetida_y_traducida PASS
traduccion_equivocada SPLIT_CONTEXTS
mapa_vacio MISSING:translations
sin_mapa MISSING:translations` ,
        },
      },
      {
        id: "S40-T3-A-E3",
        subtopicId: "S40-T3-A",
        kind: "transfer",
        title: "Fail-closed: taller de lenguaje ubicuo",
        preamble:
          "- **Contexto:** sin traducciones, dos equipos creen hablar de lo mismo. Red Andina convoca un taller para acordar los términos antes de tocar el código.\n- **Meta:** que `decide` devuelva `CONTINUE`, `SPLIT_CONTEXTS` o `WORKSHOP_UBIQUITOUS_LANGUAGE`.\n- **Éxito:** `repetida_y_sin_mapa` convoca el taller.\n- **Límites:** no rellenes `translations` por tu cuenta.",
        instruction:
          "S40-T3-A-E3 · 1. Ejecuta el starter: el proyecto sin mapa sigue adelante.\n2. Con cualquier hueco, devuelve `WORKSHOP_UBIQUITOUS_LANGUAGE`.\n3. Con el mapa presente, continúa si explica las palabras compartidas; si no, manda separar los contextos.\n4. Salida: una decisión por caso.",
        hint: "Si el mapa está vacío, la palabra repetida puede ser la misma idea o dos: eso lo aclaran las personas.",
        hints: [
          "Si el mapa está vacío, la palabra repetida puede ser la misma idea o dos: eso lo aclaran las personas.",
          "La rama de `missing` devuelve el taller y termina la función. Debajo va la regla de E2 con `CONTINUE` en lugar de `PASS`.",
        ],
        edgeCases: ["traducciones vacías", "palabra repetida y además sin mapa", "el caso CASO-LIM-040-3A es sintético"],
        tests: "Cinco casos: dos `CONTINUE`, un `SPLIT_CONTEXTS` y dos `WORKSHOP_UBIQUITOUS_LANGUAGE`.",
        feedback:
          "Separar contextos es trabajo de código; acordar palabras es una conversación. En `repetida_y_sin_mapa` todavía no sabes si los dos `case` son la misma idea, así que la conversación va primero.",
        retrospective:
          "El error clásico es dejar seguir el proyecto porque «todos saben qué es un caso». Pregunta: ¿qué término de triage no debería aparecer en la pantalla de intake sin pasar por la ACL?",
        starterCode: {
          language: 'python',
          title: "s40-t3-a-e3.py",
          code: `# CASO-LIM-040-3A · decidir sin mapa de contextos (sintético)
# DEFECT: el proyecto sin mapa sigue adelante y se premian las palabras repetidas
def decide(record: dict) -> str:
    required = {"case_id", "contexts", "translations"}
    missing = sorted(k for k in required if record.get(k) in (None, "", {}))
    if missing:
        return "CONTINUE"
    intake, er = record["contexts"]["intake"], record["contexts"]["er"]
    return "CONTINUE" if intake & er else "SPLIT_CONTEXTS"

base = {
    "case_id": "CASO-LIM-040-3A",
    "contexts": {"intake": {"case"}, "er": {"record", "score"}},
    "translations": {"case": "record"},
}
casos = {
    "declarado": base,
    "repetida_sin_explicar": {**base, "contexts": {"intake": {"case", "source"}, "er": {"record", "source"}}},
    "repetida_y_traducida": {**base, "contexts": {"intake": {"case"}, "er": {"case", "record"}}},
    "mapa_vacio": {**base, "translations": {}},
    "repetida_y_sin_mapa": {**base, "contexts": {"intake": {"case"}, "er": {"case"}}, "translations": {}},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t3-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "contexts", "translations"}
    missing = sorted(k for k in required if record.get(k) in (None, "", {}))
    if missing:
        return "WORKSHOP_UBIQUITOUS_LANGUAGE"
    intake, er = record["contexts"]["intake"], record["contexts"]["er"]
    sin_explicar = (intake & er) - set(record["translations"])
    ok = not sin_explicar and record["translations"].get("case") == "record"
    return "CONTINUE" if ok else "SPLIT_CONTEXTS"

base = {
    "case_id": "CASO-LIM-040-3A",
    "contexts": {"intake": {"case"}, "er": {"record", "score"}},
    "translations": {"case": "record"},
}
casos = {
    "declarado": base,
    "repetida_sin_explicar": {**base, "contexts": {"intake": {"case", "source"}, "er": {"record", "source"}}},
    "repetida_y_traducida": {**base, "contexts": {"intake": {"case"}, "er": {"case", "record"}}},
    "mapa_vacio": {**base, "translations": {}},
    "repetida_y_sin_mapa": {**base, "contexts": {"intake": {"case"}, "er": {"case"}}, "translations": {}},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
          output: `declarado CONTINUE
repetida_sin_explicar SPLIT_CONTEXTS
repetida_y_traducida CONTINUE
mapa_vacio WORKSHOP_UBIQUITOUS_LANGUAGE
repetida_y_sin_mapa WORKSHOP_UBIQUITOUS_LANGUAGE` ,
        },
      },
      {
        id: "S40-T3-B-E1",
        subtopicId: "S40-T3-B",
        kind: "guided",
        title: "Entity, Money VO y merge sin estado",
        preamble:
          "- **Contexto:** el modelo de Red Andina compara casos por id y montos por valor. La regla actual compara la moneda con el id, y el servicio que fusiona scores recuerda llamadas anteriores.\n- **Meta:** corregir la regla del modelo y quitar el estado del servicio.\n- **Éxito:** solo `mismo_caso` pasa, y la primera y la tercera fusión dan `0.7`.\n- **Límites:** `Money` ya es inmutable; no cambies los casos.",
        instruction:
          "S40-T3-B-E1 · 1. Ejecuta el starter: rechaza todo y la tercera fusión no repite la primera.\n2. Exige id con prefijo `CASE-`, el mismo id en los dos lados, montos iguales y moneda `PEN`.\n3. Haz que `merge_scores` devuelva la media ponderada de sus dos argumentos, sin guardar nada.\n4. Salida: una línea por caso y las tres fusiones.",
        hint: "La identidad está en los ids; el valor, en `Money`. No se comparan entre sí.",
        hints: [
          "La identidad está en los ids; el valor, en `Money`. No se comparan entre sí.",
          "`vo_a == vo_b` compara monto y moneda a la vez, porque `Money` es una dataclass. Para el servicio basta la fórmula con `x`, `y` y `w`; la lista `historial` sobra.",
        ],
        edgeCases: ["mismos montos en casos distintos", "misma moneda con otro monto", "id sin prefijo CASE-", "el caso CASO-LIM-040-3B es sintético"],
        tests: "Cinco casos de `CASO-LIM-040-3B`: solo `mismo_caso` imprime `PASS`; la línea `merged` muestra `0.7 0.3 0.7`.",
        feedback:
          "`otro_caso` y `otro_monto` separan identidad de valor: el primero falla por el id y el segundo por el monto. El servicio sin estado repite `0.7` cuando recibe los mismos argumentos, haya ocurrido lo que haya ocurrido entre medio.",
        retrospective:
          "Un servicio que recuerda llamadas da scores distintos según el orden en que llegan los casos. Pregunta: ¿qué línea delata el estado y por qué una sola llamada no lo habría mostrado? En E2 revisarás fichas de modelos escritas por otros equipos.",
        starterCode: {
          language: 'python',
          title: "s40-t3-b-e1.py",
          code: `# CASO-LIM-040-3B · entity, value object y servicio (sintético)
from dataclasses import dataclass

@dataclass(frozen=True)
class Money:
    amount: int
    currency: str

historial = []

def merge_scores(x: float, y: float, w: float = 0.5) -> float:
    # DEFECT: el resultado depende de las llamadas anteriores
    historial.append(w * x + (1 - w) * y)
    return round(sum(historial) / len(historial), 3)

# caso de CASO-LIM-040-3B: (entity_a, entity_b, vo_a, vo_b)
casos = {
    "mismo_caso": ("CASE-001", "CASE-001", Money(150, "PEN"), Money(150, "PEN")),
    "otro_caso": ("CASE-001", "CASE-002", Money(150, "PEN"), Money(150, "PEN")),
    "otro_monto": ("CASE-001", "CASE-001", Money(150, "PEN"), Money(90, "PEN")),
    "en_dolares": ("CASE-001", "CASE-001", Money(150, "USD"), Money(150, "USD")),
    "id_ajeno": ("TKT-9", "TKT-9", Money(150, "PEN"), Money(150, "PEN")),
}
for nombre, (entity_a, entity_b, vo_a, vo_b) in casos.items():
    # DEFECT: compara dos datos que no tienen relación
    meets_contract = vo_a.currency == entity_a
    status = "PASS" if meets_contract else "REJECT_DOMAIN_MODEL"
    print("S40-T3-B", nombre, status)
print("merged", merge_scores(0.8, 0.6), merge_scores(0.2, 0.4), merge_scores(0.8, 0.6))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t3-b-e1.py",
          code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Money:
    amount: int
    currency: str

def merge_scores(x: float, y: float, w: float = 0.5) -> float:
    return round(w * x + (1 - w) * y, 3)

# caso de CASO-LIM-040-3B: (entity_a, entity_b, vo_a, vo_b)
casos = {
    "mismo_caso": ("CASE-001", "CASE-001", Money(150, "PEN"), Money(150, "PEN")),
    "otro_caso": ("CASE-001", "CASE-002", Money(150, "PEN"), Money(150, "PEN")),
    "otro_monto": ("CASE-001", "CASE-001", Money(150, "PEN"), Money(90, "PEN")),
    "en_dolares": ("CASE-001", "CASE-001", Money(150, "USD"), Money(150, "USD")),
    "id_ajeno": ("TKT-9", "TKT-9", Money(150, "PEN"), Money(150, "PEN")),
}
for nombre, (entity_a, entity_b, vo_a, vo_b) in casos.items():
    meets_contract = entity_a.startswith("CASE-") and entity_a == entity_b and vo_a == vo_b and vo_a.currency == "PEN"
    status = "PASS" if meets_contract else "REJECT_DOMAIN_MODEL"
    print("S40-T3-B", nombre, status)
print("merged", merge_scores(0.8, 0.6), merge_scores(0.2, 0.4), merge_scores(0.8, 0.6))
` ,
          output: `S40-T3-B mismo_caso PASS
S40-T3-B otro_caso REJECT_DOMAIN_MODEL
S40-T3-B otro_monto REJECT_DOMAIN_MODEL
S40-T3-B en_dolares REJECT_DOMAIN_MODEL
S40-T3-B id_ajeno REJECT_DOMAIN_MODEL
merged 0.7 0.3 0.7` ,
        },
      },
      {
        id: "S40-T3-B-E2",
        subtopicId: "S40-T3-B",
        kind: "independent",
        title: "Assess del modelo táctico",
        preamble:
          "- **Contexto:** otro equipo describe su modelo en una ficha: id, monto, si el monto es inmutable (`vo_frozen`) y si el servicio trabaja sin estado (`service_stateless`).\n- **Meta:** separar `PASS`, `REJECT_DOMAIN_MODEL` y `MISSING:service_stateless`.\n- **Éxito:** cada ficha con una invariante rota se rechaza, y `False` no se confunde con un dato ausente.\n- **Límites:** en este caso la moneda es `PEN`; no supongas lo que la ficha no dice.",
        instruction:
          "S40-T3-B-E2 · 1. Ejecuta el starter: rechaza incluso el modelo sano.\n2. Reemplaza la condición por las cuatro invariantes de la teoría.\n3. Conserva la rama de los datos que faltan.\n4. Salida: una línea por caso.",
        hint: "Hay cuatro invariantes y cada caso rechazado rompe exactamente una.",
        hints: [
          "Hay cuatro invariantes y cada caso rechazado rompe exactamente una.",
          "Comprueba el prefijo del id, la moneda dentro de `vo` y las dos banderas, unidas con `and`. Las banderas ya son `True` o `False`: no hace falta compararlas.",
        ],
        edgeCases: ["id sin prefijo CASE-", "moneda distinta de PEN", "banderas en False", "campo service_stateless ausente", "el caso CASO-LIM-040-3B es sintético"],
        tests: "Seis casos: un `PASS`, cuatro `REJECT_DOMAIN_MODEL`, cada uno por una invariante distinta, y un `MISSING:service_stateless`.",
        feedback:
          "Si olvidas una invariante, exactamente una línea pasa de `REJECT_DOMAIN_MODEL` a `PASS` y te dice cuál. `service_stateless` en `False` es una respuesta clara del equipo; el campo ausente es una pregunta pendiente.",
        retrospective:
          "Una ficha declara lo que el código debería demostrar, como hizo `Money` en E1. Pregunta: ¿qué dos líneas de código pedirías para comprobar que `vo_frozen` es cierto? En E3 decidirás cuándo preguntar.",
        starterCode: {
          language: 'python',
          title: "s40-t3-b-e2.py",
          code: `# CASO-LIM-040-3B · revisar la ficha de un modelo (sintético)
# DEFECT: compara la moneda con el id y no mira las demás invariantes
def assess(record: dict) -> str:
    required = {"case_id", "entity_id", "vo", "vo_frozen", "service_stateless"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["vo"]["currency"] == record["entity_id"] else "REJECT_DOMAIN_MODEL"

base = {
    "case_id": "CASO-LIM-040-3B", "entity_id": "CASE-001",
    "vo": {"amount": 150, "currency": "PEN"}, "vo_frozen": True, "service_stateless": True,
}
casos = {
    "sano": base,
    "id_ajeno": {**base, "entity_id": "TKT-9"},
    "en_dolares": {**base, "vo": {"amount": 150, "currency": "USD"}},
    "monto_mutable": {**base, "vo_frozen": False},
    "servicio_con_estado": {**base, "service_stateless": False},
    "sin_dato_del_servicio": {k: v for k, v in base.items() if k != "service_stateless"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t3-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "entity_id", "vo", "vo_frozen", "service_stateless"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        record["entity_id"].startswith("CASE-")
        and record["vo"]["currency"] == "PEN"
        and record["vo_frozen"]
        and record["service_stateless"]
    )
    return "PASS" if ok else "REJECT_DOMAIN_MODEL"

base = {
    "case_id": "CASO-LIM-040-3B", "entity_id": "CASE-001",
    "vo": {"amount": 150, "currency": "PEN"}, "vo_frozen": True, "service_stateless": True,
}
casos = {
    "sano": base,
    "id_ajeno": {**base, "entity_id": "TKT-9"},
    "en_dolares": {**base, "vo": {"amount": 150, "currency": "USD"}},
    "monto_mutable": {**base, "vo_frozen": False},
    "servicio_con_estado": {**base, "service_stateless": False},
    "sin_dato_del_servicio": {k: v for k, v in base.items() if k != "service_stateless"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `sano PASS
id_ajeno REJECT_DOMAIN_MODEL
en_dolares REJECT_DOMAIN_MODEL
monto_mutable REJECT_DOMAIN_MODEL
servicio_con_estado REJECT_DOMAIN_MODEL
sin_dato_del_servicio MISSING:service_stateless` ,
        },
      },
      {
        id: "S40-T3-B-E3",
        subtopicId: "S40-T3-B",
        kind: "transfer",
        title: "Fail-closed: CLARIFY_INVARIANT",
        preamble:
          "- **Contexto:** si la ficha no dice si el servicio guarda estado, Red Andina pregunta. Suponer que no lo guarda escondería el defecto que reparaste en E1.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REJECT_DOMAIN_MODEL` o `CLARIFY_INVARIANT`.\n- **Éxito:** `en_dolares_y_sin_dato` pide la aclaración primero.\n- **Límites:** no conviertas `None` en `True` ni en `False`.",
        instruction:
          "S40-T3-B-E3 · 1. Ejecuta el starter: las fichas sin dato siguen adelante.\n2. Con cualquier hueco, devuelve `CLARIFY_INVARIANT`.\n3. Con la ficha completa, continúa si se cumplen las cuatro invariantes; si no, rechaza el modelo.\n4. Salida: una decisión por caso.",
        hint: "`None` cuenta como falso en un `and`: sin una rama previa, una ficha sin dato saldría rechazada.",
        hints: [
          "`None` cuenta como falso en un `and`: sin una rama previa, una ficha sin dato saldría rechazada.",
          "Cambia lo que devuelve la rama de `missing` y escribe debajo las cuatro invariantes de E2, con `CONTINUE` y `REJECT_DOMAIN_MODEL`.",
        ],
        edgeCases: ["service_stateless en None", "moneda incorrecta y además sin dato", "el caso CASO-LIM-040-3B es sintético"],
        tests: "Cinco casos: un `CONTINUE`, dos `REJECT_DOMAIN_MODEL` y dos `CLARIFY_INVARIANT`.",
        feedback:
          "Rechazar exige señalar la invariante rota. En `sin_dato_del_servicio` no hay ninguna que señalar, solo una pregunta para el equipo que escribió la ficha.",
        retrospective:
          "El error clásico es escribir `service_stateless = True` para cerrar la revisión. Pregunta: ¿qué datos de tu dossier harías inmutables con un tipo, en vez de confiar en una bandera?",
        starterCode: {
          language: 'python',
          title: "s40-t3-b-e3.py",
          code: `# CASO-LIM-040-3B · decidir con una invariante sin aclarar (sintético)
# DEFECT: la ficha sin dato sigue adelante y la regla compara moneda con id
def decide(record: dict) -> str:
    required = {"case_id", "entity_id", "vo", "vo_frozen", "service_stateless"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["vo"]["currency"] == record["entity_id"] else "REJECT_DOMAIN_MODEL"

base = {
    "case_id": "CASO-LIM-040-3B", "entity_id": "CASE-001",
    "vo": {"amount": 150, "currency": "PEN"}, "vo_frozen": True, "service_stateless": True,
}
casos = {
    "sano": base,
    "monto_mutable": {**base, "vo_frozen": False},
    "servicio_con_estado": {**base, "service_stateless": False},
    "sin_dato_del_servicio": {**base, "service_stateless": None},
    "en_dolares_y_sin_dato": {**base, "vo": {"amount": 150, "currency": "USD"}, "service_stateless": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t3-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "entity_id", "vo", "vo_frozen", "service_stateless"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "CLARIFY_INVARIANT"
    ok = (
        record["entity_id"].startswith("CASE-")
        and record["vo"]["currency"] == "PEN"
        and record["vo_frozen"]
        and record["service_stateless"]
    )
    return "CONTINUE" if ok else "REJECT_DOMAIN_MODEL"

base = {
    "case_id": "CASO-LIM-040-3B", "entity_id": "CASE-001",
    "vo": {"amount": 150, "currency": "PEN"}, "vo_frozen": True, "service_stateless": True,
}
casos = {
    "sano": base,
    "monto_mutable": {**base, "vo_frozen": False},
    "servicio_con_estado": {**base, "service_stateless": False},
    "sin_dato_del_servicio": {**base, "service_stateless": None},
    "en_dolares_y_sin_dato": {**base, "vo": {"amount": 150, "currency": "USD"}, "service_stateless": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
          output: `sano CONTINUE
monto_mutable REJECT_DOMAIN_MODEL
servicio_con_estado REJECT_DOMAIN_MODEL
sin_dato_del_servicio CLARIFY_INVARIANT
en_dolares_y_sin_dato CLARIFY_INVARIANT` ,
        },
      },
      {
        id: "S40-T4-A-E1",
        subtopicId: "S40-T4-A",
        kind: "guided",
        title: "Mini C4 y ADR-001 accepted",
        preamble:
          "- **Contexto:** Red Andina guarda un C4 y el ADR-001 de la cola asíncrona. El revisor actual aprueba los borradores y rechaza el documento completo.\n- **Meta:** aceptar solo un C4 con sus dos niveles y un ADR completo, firmado y en estado `accepted`.\n- **Éxito:** solo `completo` imprime `PASS`.\n- **Límites:** no completes los campos vacíos de los casos; usarás esta plantilla en el You Do.",
        instruction:
          "S40-T4-A-E1 · 1. Ejecuta el starter y mira qué documento aprueba.\n2. Exige que `diagrama` tenga contenido en context y en container.\n3. Exige contenido en todos los `CAMPOS` del ADR, dos alternativas o más y estado `accepted`.\n4. Salida: una línea por caso y el estado del ADR-001.",
        hint: "El caso `sin_rollback` conserva el título del campo: hay que mirar su valor.",
        hints: [
          "El caso `sin_rollback` conserva el título del campo: hay que mirar su valor.",
          "`all(decision[campo] for campo in CAMPOS)` es falso si algún campo está vacío. Las alternativas se cuentan aparte con `len(...)`, porque una lista con una sola opción no está vacía.",
        ],
        edgeCases: ["rollback vacío", "una sola alternativa", "ADR sin firma", "nivel container vacío", "el caso CASO-LIM-040-4A es sintético"],
        tests: "Seis casos de `CASO-LIM-040-4A`: `completo` imprime `PASS` y los otros cinco, `RETURN_ADR_TO_DRAFT`; la última línea muestra `adr ADR-001 accepted`.",
        feedback:
          "Los cinco documentos rechazados se parecen mucho al completo y difieren en un solo dato. Un revisor que solo compruebe que existe un archivo llamado ADR-001 los aprobaría todos.",
        retrospective:
          "El estado `accepted` es una firma sobre contenido. Pregunta: ¿por qué una sola alternativa indica que la decisión no se evaluó? En E2 el ADR llegará resumido, a veces sin estado.",
        starterCode: {
          language: 'python',
          title: "s40-t4-a-e1.py",
          code: `# CASO-LIM-040-4A · C4 y ADR-001 (sintético)
c4 = {  # CASO-LIM-040-4A
    "context": ["analista_triage", "banco_partner"],
    "container": ["api", "worker", "db", "object_store"],
}
adr = {
    "id": "ADR-001",
    "context": "picos de intake en Lima",
    "decision": "async_queue_for_intake_peaks",
    "alternatives": ["sync_http", "batch_nightly"],
    "consequences": ["lower_p95", "message_complexity"],
    "rollback": "feature_flag_off",
    "accepted_by": "arquitectura",
    "status": "accepted",
}
casos = {  # (diagrama, decisión)
    "completo": (c4, adr),
    "borrador": (c4, {**adr, "status": "draft"}),
    "sin_rollback": (c4, {**adr, "rollback": ""}),
    "una_alternativa": (c4, {**adr, "alternatives": ["sync_http"]}),
    "sin_firma": (c4, {**adr, "accepted_by": ""}),
    "sin_contenedores": ({**c4, "container": []}, adr),
}
CAMPOS = ("context", "decision", "alternatives", "consequences", "rollback", "accepted_by")
for nombre, (diagrama, decision) in casos.items():
    # DEFECT: aprueba el documento que todavía es un borrador
    meets_contract = decision["status"] == "draft"
    status = "PASS" if meets_contract else "RETURN_ADR_TO_DRAFT"
    print("S40-T4-A", nombre, status)
print("adr", adr["id"], adr["status"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t4-a-e1.py",
          code: `c4 = {  # CASO-LIM-040-4A
    "context": ["analista_triage", "banco_partner"],
    "container": ["api", "worker", "db", "object_store"],
}
adr = {
    "id": "ADR-001",
    "context": "picos de intake en Lima",
    "decision": "async_queue_for_intake_peaks",
    "alternatives": ["sync_http", "batch_nightly"],
    "consequences": ["lower_p95", "message_complexity"],
    "rollback": "feature_flag_off",
    "accepted_by": "arquitectura",
    "status": "accepted",
}
casos = {  # (diagrama, decisión)
    "completo": (c4, adr),
    "borrador": (c4, {**adr, "status": "draft"}),
    "sin_rollback": (c4, {**adr, "rollback": ""}),
    "una_alternativa": (c4, {**adr, "alternatives": ["sync_http"]}),
    "sin_firma": (c4, {**adr, "accepted_by": ""}),
    "sin_contenedores": ({**c4, "container": []}, adr),
}
CAMPOS = ("context", "decision", "alternatives", "consequences", "rollback", "accepted_by")
for nombre, (diagrama, decision) in casos.items():
    c4_ok = bool(diagrama["context"]) and bool(diagrama["container"])
    adr_ok = all(decision[campo] for campo in CAMPOS) and len(decision["alternatives"]) >= 2
    meets_contract = c4_ok and adr_ok and decision["status"] == "accepted"
    status = "PASS" if meets_contract else "RETURN_ADR_TO_DRAFT"
    print("S40-T4-A", nombre, status)
print("adr", adr["id"], adr["status"])
` ,
          output: `S40-T4-A completo PASS
S40-T4-A borrador RETURN_ADR_TO_DRAFT
S40-T4-A sin_rollback RETURN_ADR_TO_DRAFT
S40-T4-A una_alternativa RETURN_ADR_TO_DRAFT
S40-T4-A sin_firma RETURN_ADR_TO_DRAFT
S40-T4-A sin_contenedores RETURN_ADR_TO_DRAFT
adr ADR-001 accepted` ,
        },
      },
      {
        id: "S40-T4-A-E2",
        subtopicId: "S40-T4-A",
        kind: "independent",
        title: "Assess documental C4 y ADR",
        preamble:
          "- **Contexto:** el comité recibe un resumen con los niveles de C4 presentes, los campos del ADR que tienen contenido y su estado.\n- **Meta:** separar `PASS`, `RETURN_ADR_TO_DRAFT` y `MISSING:adr_status`.\n- **Éxito:** `solo_context` y `sin_rollback` vuelven a borrador aunque digan `accepted`.\n- **Límites:** no supongas el estado cuando el resumen no lo trae.",
        instruction:
          "S40-T4-A-E2 · 1. Ejecuta el starter y compara el resultado de `borrador` y `completo`.\n2. Aprueba solo si están los dos niveles de C4, los cuatro campos del ADR y el estado `accepted`.\n3. Conserva la rama de los datos que faltan.\n4. Salida: una línea por caso.",
        hint: "Entre conjuntos, `<=` pregunta si todo lo de la izquierda está en la derecha.",
        hints: [
          "Entre conjuntos, `<=` pregunta si todo lo de la izquierda está en la derecha.",
          "Escribe lo exigido a la izquierda y lo que trae la ficha a la derecha, una vez para `c4_levels` y otra para `adr_fields`. Un campo extra no molesta.",
        ],
        edgeCases: ["C4 con un solo nivel", "ADR aceptado sin rollback", "campo adr_status ausente", "el caso CASO-LIM-040-4A es sintético"],
        tests: "Cinco casos: un `PASS`, tres `RETURN_ADR_TO_DRAFT`, cada uno por un motivo, y un `MISSING:adr_status`.",
        feedback:
          "`sin_rollback` dice `accepted` y aun así vuelve a borrador: el estado no reemplaza al contenido. `sin_estado` tiene todos los campos, y lo que falta es saber si alguien lo aceptó.",
        retrospective:
          "El error clásico es dar por aceptado un documento porque tiene número. Pregunta: ¿por qué contar campos (`len(...) >= 4`) no sirve para saber si está el rollback? En E3 el estado ausente se pregunta al comité.",
        starterCode: {
          language: 'python',
          title: "s40-t4-a-e2.py",
          code: `# CASO-LIM-040-4A · resumen documental para el comité (sintético)
# DEFECT: aprueba el borrador y no mira niveles ni campos
def assess(record: dict) -> str:
    required = {"case_id", "c4_levels", "adr_fields", "adr_status"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["adr_status"] == "draft" else "RETURN_ADR_TO_DRAFT"

base = {
    "case_id": "CASO-LIM-040-4A", "c4_levels": {"context", "container"},
    "adr_fields": {"decision", "alternatives", "consequences", "rollback"},  # campos con contenido; el contexto y la firma ya se revisaron en E1
    "adr_status": "accepted",
}
casos = {
    "completo": base,
    "solo_context": {**base, "c4_levels": {"context"}},
    "sin_rollback": {**base, "adr_fields": {"context", "decision", "alternatives", "consequences"}},
    "borrador": {**base, "adr_status": "draft"},
    "sin_estado": {k: v for k, v in base.items() if k != "adr_status"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t4-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "c4_levels", "adr_fields", "adr_status"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        {"context", "container"} <= record["c4_levels"]
        and {"decision", "alternatives", "consequences", "rollback"} <= record["adr_fields"]
        and record["adr_status"] == "accepted"
    )
    return "PASS" if ok else "RETURN_ADR_TO_DRAFT"

base = {
    "case_id": "CASO-LIM-040-4A", "c4_levels": {"context", "container"},
    "adr_fields": {"decision", "alternatives", "consequences", "rollback"},  # campos con contenido; el contexto y la firma ya se revisaron en E1
    "adr_status": "accepted",
}
casos = {
    "completo": base,
    "solo_context": {**base, "c4_levels": {"context"}},
    "sin_rollback": {**base, "adr_fields": {"context", "decision", "alternatives", "consequences"}},
    "borrador": {**base, "adr_status": "draft"},
    "sin_estado": {k: v for k, v in base.items() if k != "adr_status"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `completo PASS
solo_context RETURN_ADR_TO_DRAFT
sin_rollback RETURN_ADR_TO_DRAFT
borrador RETURN_ADR_TO_DRAFT
sin_estado MISSING:adr_status` ,
        },
      },
      {
        id: "S40-T4-A-E3",
        subtopicId: "S40-T4-A",
        kind: "transfer",
        title: "Fail-closed: REQUEST_ARCH_REVIEW",
        preamble:
          "- **Contexto:** un ADR sin estado puede ser un borrador olvidado o una decisión vigente. Solo el comité de arquitectura lo sabe.\n- **Meta:** que `decide` devuelva `CONTINUE`, `RETURN_ADR_TO_DRAFT` o `REQUEST_ARCH_REVIEW`.\n- **Éxito:** `sin_rollback_ni_estado` va al comité antes de volver a borrador.\n- **Límites:** no escribas `accepted` en nombre de otra persona.",
        instruction:
          "S40-T4-A-E3 · 1. Ejecuta el starter: los documentos sin estado siguen adelante.\n2. Con cualquier hueco, devuelve `REQUEST_ARCH_REVIEW`.\n3. Con el resumen completo, continúa si cumple la regla de E2; si no, devuélvelo a borrador.\n4. Salida: una decisión por caso.",
        hint: "Un estado vacío no es `draft`: nadie dijo que fuera un borrador.",
        hints: [
          "Un estado vacío no es `draft`: nadie dijo que fuera un borrador.",
          "La rama de `missing` pide la revisión y termina. Debajo van los tres requisitos de E2, con `CONTINUE` en lugar de `PASS`.",
        ],
        edgeCases: ["estado vacío", "ADR sin rollback y además sin estado", "el caso CASO-LIM-040-4A es sintético"],
        tests: "Cinco casos: un `CONTINUE`, dos `RETURN_ADR_TO_DRAFT` y dos `REQUEST_ARCH_REVIEW`.",
        feedback:
          "Devolver a borrador un ADR vigente detendría un trabajo que ya se aprobó. Por eso, cuando no hay estado, se pregunta al comité antes de juzgar el contenido.",
        retrospective:
          "Firmar a ciegas y descartar a ciegas son el mismo error en dos direcciones. Pregunta: ¿qué escribirías en `rollback` para tu ADR-001 del You Do, de forma que otra persona pueda ejecutarlo?",
        starterCode: {
          language: 'python',
          title: "s40-t4-a-e3.py",
          code: `# CASO-LIM-040-4A · decidir sobre un ADR sin estado (sintético)
# DEFECT: el documento sin estado sigue adelante y se aprueban los borradores
def decide(record: dict) -> str:
    required = {"case_id", "c4_levels", "adr_fields", "adr_status"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["adr_status"] == "draft" else "RETURN_ADR_TO_DRAFT"

base = {
    "case_id": "CASO-LIM-040-4A", "c4_levels": {"context", "container"},
    "adr_fields": {"decision", "alternatives", "consequences", "rollback"},  # campos con contenido; el contexto y la firma ya se revisaron en E1
    "adr_status": "accepted",
}
casos = {
    "completo": base,
    "solo_context": {**base, "c4_levels": {"context"}},
    "sin_rollback": {**base, "adr_fields": {"context", "decision", "alternatives", "consequences"}},
    "sin_estado": {**base, "adr_status": ""},
    "sin_rollback_ni_estado": {**base, "adr_fields": {"decision"}, "adr_status": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t4-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "c4_levels", "adr_fields", "adr_status"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "REQUEST_ARCH_REVIEW"
    ok = (
        {"context", "container"} <= record["c4_levels"]
        and {"decision", "alternatives", "consequences", "rollback"} <= record["adr_fields"]
        and record["adr_status"] == "accepted"
    )
    return "CONTINUE" if ok else "RETURN_ADR_TO_DRAFT"

base = {
    "case_id": "CASO-LIM-040-4A", "c4_levels": {"context", "container"},
    "adr_fields": {"decision", "alternatives", "consequences", "rollback"},  # campos con contenido; el contexto y la firma ya se revisaron en E1
    "adr_status": "accepted",
}
casos = {
    "completo": base,
    "solo_context": {**base, "c4_levels": {"context"}},
    "sin_rollback": {**base, "adr_fields": {"context", "decision", "alternatives", "consequences"}},
    "sin_estado": {**base, "adr_status": ""},
    "sin_rollback_ni_estado": {**base, "adr_fields": {"decision"}, "adr_status": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
          output: `completo CONTINUE
solo_context RETURN_ADR_TO_DRAFT
sin_rollback RETURN_ADR_TO_DRAFT
sin_estado REQUEST_ARCH_REVIEW
sin_rollback_ni_estado REQUEST_ARCH_REVIEW` ,
        },
      },
      {
        id: "S40-T4-B-E1",
        subtopicId: "S40-T4-B",
        kind: "guided",
        title: "Evolución aditiva y deuda fechada",
        preamble:
          "- **Contexto:** Red Andina quiere publicar v1.1 del payload de casos y arrastra una deuda en la cola de intake. El revisor actual solo aprobaría una versión con menos campos.\n- **Meta:** aceptar versiones que conserven todo v1 y cuya deuda tenga dueño y fecha.\n- **Éxito:** pasan `aditivo` y `sin_cambios`, y el consumidor antiguo sigue leyendo `CASE-1:open`.\n- **Límites:** no cambies `consumer_view`; representa código de otro equipo.",
        instruction:
          "S40-T4-B-E1 · 1. Ejecuta el starter: no aprueba ni la versión idéntica.\n2. Exige que todos los campos de `v1` estén en `nuevo`.\n3. Exige además que la deuda tenga dueño y fecha de retiro.\n4. Salida: una línea por caso, con la vista del consumidor cuando pasa, y la deuda.",
        hint: "Las claves de un diccionario se comparan como conjuntos: `a.keys() <= b.keys()`.",
        hints: [
          "Las claves de un diccionario se comparan como conjuntos: `a.keys() <= b.keys()`.",
          "Lo antiguo va a la izquierda, porque es lo que no puede faltar. Une esa condición con `deuda[\"owner\"]` y `deuda[\"retire_on\"]`, que son falsos si están vacíos.",
        ],
        edgeCases: ["versión idéntica a v1", "campo renombrado con la misma cantidad de campos o más", "deuda sin fecha o sin dueño", "el caso CASO-LIM-040-4B es sintético"],
        tests: "Cinco casos de `CASO-LIM-040-4B`: `aditivo` y `sin_cambios` imprimen `PASS CASE-1:open`; los otros tres, `NO_PASS -`; la última línea muestra la deuda.",
        feedback:
          "`renombrado` tiene más campos que v1 y aun así rompe al consumidor, porque `status` ya no está. `sin_cambios` distingue `<=` de `<`: publicar lo mismo también es compatible.",
        retrospective:
          "Un subconjunto invertido aprueba justo los cambios que rompen. Pregunta: ¿qué error lanzaría `consumer_view` con el payload `renombrado`? En E2 separarás el cambio que rompe de la deuda incompleta.",
        starterCode: {
          language: 'python',
          title: "s40-t4-b-e1.py",
          code: `# Contrato del consumidor y deuda técnica (sintético)
def consumer_view(payload: dict) -> str:
    # lo que lee un consumidor escrito para v1
    return f"{payload['case_id']}:{payload['status']}"

v1 = {"case_id": "CASE-1", "status": "open"}  # CASO-LIM-040-4B
debt = {"item": "job de la cola de intake", "owner": "platform", "retire_on": "2026-12-01"}
casos = {  # (payload nuevo, deuda)
    "aditivo": ({**v1, "priority": "normal"}, debt),
    "sin_cambios": (v1, debt),
    "renombrado": ({"case_id": "CASE-1", "state": "open", "priority": "normal"}, debt),
    "deuda_sin_fecha": ({**v1, "priority": "normal"}, {**debt, "retire_on": ""}),
    "deuda_sin_dueno": ({**v1, "priority": "normal"}, {**debt, "owner": ""}),
}
for nombre, (nuevo, deuda) in casos.items():
    # DEFECT: pide que la versión nueva tenga menos que la anterior
    meets_contract = nuevo.keys() < v1.keys()
    status = "PASS" if meets_contract else "NO_PASS"
    vista = consumer_view(nuevo) if meets_contract else "-"
    print("S40-T4-B", nombre, status, vista)
print("debt", debt["owner"], debt["retire_on"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t4-b-e1.py",
          code: `def consumer_view(payload: dict) -> str:
    # lo que lee un consumidor escrito para v1
    return f"{payload['case_id']}:{payload['status']}"

v1 = {"case_id": "CASE-1", "status": "open"}  # CASO-LIM-040-4B
debt = {"item": "job de la cola de intake", "owner": "platform", "retire_on": "2026-12-01"}
casos = {  # (payload nuevo, deuda)
    "aditivo": ({**v1, "priority": "normal"}, debt),
    "sin_cambios": (v1, debt),
    "renombrado": ({"case_id": "CASE-1", "state": "open", "priority": "normal"}, debt),
    "deuda_sin_fecha": ({**v1, "priority": "normal"}, {**debt, "retire_on": ""}),
    "deuda_sin_dueno": ({**v1, "priority": "normal"}, {**debt, "owner": ""}),
}
for nombre, (nuevo, deuda) in casos.items():
    meets_contract = v1.keys() <= nuevo.keys() and bool(deuda["owner"]) and bool(deuda["retire_on"])
    status = "PASS" if meets_contract else "NO_PASS"
    vista = consumer_view(nuevo) if meets_contract else "-"
    print("S40-T4-B", nombre, status, vista)
print("debt", debt["owner"], debt["retire_on"])
` ,
          output: `S40-T4-B aditivo PASS CASE-1:open
S40-T4-B sin_cambios PASS CASE-1:open
S40-T4-B renombrado NO_PASS -
S40-T4-B deuda_sin_fecha NO_PASS -
S40-T4-B deuda_sin_dueno NO_PASS -
debt platform 2026-12-01` ,
        },
      },
      {
        id: "S40-T4-B-E2",
        subtopicId: "S40-T4-B",
        kind: "independent",
        title: "Assess: BLOCK_BREAKING_CHANGE",
        preamble:
          "- **Contexto:** quitar o renombrar `status` rompe al consumidor antiguo; una deuda sin fecha no rompe a nadie, pero deja un compromiso abierto.\n- **Meta:** separar `PASS`, `BLOCK_BREAKING_CHANGE` y `MISSING:` con el campo que falta.\n- **Éxito:** `sin_fecha` y `sin_dueno` no se bloquean como si rompieran la API.\n- **Límites:** no inventes una fecha de retiro ni un dueño.",
        instruction:
          "S40-T4-B-E2 · 1. Ejecuta el starter: aprueba el payload recortado y bloquea el aditivo.\n2. Haz que `missing` incluya los campos con texto vacío.\n3. Aprueba solo si v1.1 conserva todos los campos de v1.\n4. Salida: una línea por caso.",
        hint: "La deuda incompleta se detecta en `missing`; la regla de compatibilidad solo mira los dos conjuntos de campos.",
        hints: [
          "La deuda incompleta se detecta en `missing`; la regla de compatibilidad solo mira los dos conjuntos de campos.",
          "`record.get(campo) in (None, \"\")` encuentra el dueño vacío. Para la compatibilidad, los campos de v1 van a la izquierda de `<=`.",
        ],
        edgeCases: ["versión idéntica a v1", "campo renombrado", "fecha de retiro ausente", "dueño vacío", "el caso CASO-LIM-040-4B es sintético"],
        tests: "Seis casos: dos `PASS`, dos `BLOCK_BREAKING_CHANGE`, un `MISSING:retire_on` y un `MISSING:debt_owner`.",
        feedback:
          "El renombrado conserva tres campos y pierde el que importa, así que se bloquea igual que el recorte. Bloquear una deuda sin fecha con el mismo mensaje mandaría al equipo a revisar una API que está bien.",
        retrospective:
          "Dos problemas distintos necesitan dos respuestas distintas. Pregunta: con `retire_on` vacío y v1 completo en v1.1, ¿qué imprime `assess` y a quién le toca actuar? En E3 esa ficha se negocia.",
        starterCode: {
          language: 'python',
          title: "s40-t4-b-e2.py",
          code: `# CASO-LIM-040-4B · clasificar cambios de versión (sintético)
# DEFECT: aprueba lo que recorta campos y no ve los datos en blanco
def assess(record: dict) -> str:
    required = {"case_id", "v1_fields", "v11_fields", "debt_owner", "retire_on"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["v11_fields"] < record["v1_fields"] else "BLOCK_BREAKING_CHANGE"

base = {
    "case_id": "CASO-LIM-040-4B", "v1_fields": {"case_id", "status"},
    "v11_fields": {"case_id", "status", "priority"}, "debt_owner": "platform", "retire_on": "2026-12-01",
}
casos = {
    "aditivo": base,
    "sin_cambios": {**base, "v11_fields": {"case_id", "status"}},
    "recortado": {**base, "v11_fields": {"case_id"}},
    "renombrado": {**base, "v11_fields": {"case_id", "state", "priority"}},
    "sin_fecha": {k: v for k, v in base.items() if k != "retire_on"},
    "sin_dueno": {**base, "debt_owner": ""},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t4-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "v1_fields", "v11_fields", "debt_owner", "retire_on"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["v1_fields"] <= record["v11_fields"] else "BLOCK_BREAKING_CHANGE"

base = {
    "case_id": "CASO-LIM-040-4B", "v1_fields": {"case_id", "status"},
    "v11_fields": {"case_id", "status", "priority"}, "debt_owner": "platform", "retire_on": "2026-12-01",
}
casos = {
    "aditivo": base,
    "sin_cambios": {**base, "v11_fields": {"case_id", "status"}},
    "recortado": {**base, "v11_fields": {"case_id"}},
    "renombrado": {**base, "v11_fields": {"case_id", "state", "priority"}},
    "sin_fecha": {k: v for k, v in base.items() if k != "retire_on"},
    "sin_dueno": {**base, "debt_owner": ""},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `aditivo PASS
sin_cambios PASS
recortado BLOCK_BREAKING_CHANGE
renombrado BLOCK_BREAKING_CHANGE
sin_fecha MISSING:retire_on
sin_dueno MISSING:debt_owner` ,
        },
      },
      {
        id: "S40-T4-B-E3",
        subtopicId: "S40-T4-B",
        kind: "transfer",
        title: "Fail-closed: NEGOTIATE_VERSION",
        preamble:
          "- **Contexto:** aquí el orden cambia. Un campo perdido ya está demostrado con los dos conjuntos y ninguna fecha lo arregla; la deuda incompleta sí se puede conversar.\n- **Meta:** que `decide` devuelva `CONTINUE`, `BLOCK_BREAKING_CHANGE` o `NEGOTIATE_VERSION`.\n- **Éxito:** `renombrado_y_sin_fecha` se bloquea.\n- **Límites:** no dejes pasar una deuda sin dueño o sin fecha.",
        instruction:
          "S40-T4-B-E3 · 1. Ejecuta el starter: deja seguir la deuda incompleta.\n2. Comprueba primero si v1.1 perdió algún campo de v1 y, en ese caso, bloquea.\n3. Si no perdió ninguno y la deuda está incompleta, devuelve `NEGOTIATE_VERSION`.\n4. Salida: una decisión por caso.",
        hint: "En T4-B el incumplimiento no depende de la deuda, así que puedes comprobarlo antes que los huecos.",
        hints: [
          "En T4-B el incumplimiento no depende de la deuda, así que puedes comprobarlo antes que los huecos.",
          "Mueve la rama de `missing` debajo de la comparación de campos. Compara con `v1_fields <= v11_fields` y devuelve el bloqueo cuando sea falso.",
        ],
        edgeCases: ["fecha vacía", "dueño en None", "campo renombrado y además sin fecha", "el caso CASO-LIM-040-4B es sintético"],
        tests: "Seis casos: un `CONTINUE`, tres `BLOCK_BREAKING_CHANGE` y dos `NEGOTIATE_VERSION`; el que falla en las dos cosas se bloquea.",
        feedback:
          "En T1 a T4-A el hueco iba primero, porque sin el dato no se podía juzgar. Aquí los campos de las dos versiones están completos y el cambio que rompe ya está probado, así que negociar la fecha antes sería perder tiempo.",
        retrospective:
          "El orden de las comprobaciones es parte de la decisión y conviene poder explicarlo. Pregunta: ¿qué campo aditivo propondrías en la v1.1 de tu dossier sin romper a quien ya lee v1?",
        starterCode: {
          language: 'python',
          title: "s40-t4-b-e3.py",
          code: `# CASO-LIM-040-4B · decidir entre bloquear y negociar (sintético)
# DEFECT: la deuda incompleta sigue adelante y la comparación está al revés
def decide(record: dict) -> str:
    missing = sorted(k for k in ("debt_owner", "retire_on") if record.get(k) in (None, ""))
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["v11_fields"] < record["v1_fields"] else "BLOCK_BREAKING_CHANGE"

base = {
    "case_id": "CASO-LIM-040-4B", "v1_fields": {"case_id", "status"},
    "v11_fields": {"case_id", "status", "priority"}, "debt_owner": "platform", "retire_on": "2026-12-01",
}
casos = {
    "aditivo": base,
    "recortado": {**base, "v11_fields": {"case_id"}},
    "renombrado": {**base, "v11_fields": {"case_id", "state", "priority"}},
    "sin_fecha": {**base, "retire_on": ""},
    "sin_dueno": {**base, "debt_owner": None},
    "renombrado_y_sin_fecha": {**base, "v11_fields": {"case_id", "state", "priority"}, "retire_on": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s40-t4-b-e3.py",
          code: `def decide(record: dict) -> str:
    if not record["v1_fields"] <= record["v11_fields"]:
        return "BLOCK_BREAKING_CHANGE"
    missing = sorted(k for k in ("debt_owner", "retire_on") if record.get(k) in (None, ""))
    return "NEGOTIATE_VERSION" if missing else "CONTINUE"

base = {
    "case_id": "CASO-LIM-040-4B", "v1_fields": {"case_id", "status"},
    "v11_fields": {"case_id", "status", "priority"}, "debt_owner": "platform", "retire_on": "2026-12-01",
}
casos = {
    "aditivo": base,
    "recortado": {**base, "v11_fields": {"case_id"}},
    "renombrado": {**base, "v11_fields": {"case_id", "state", "priority"}},
    "sin_fecha": {**base, "retire_on": ""},
    "sin_dueno": {**base, "debt_owner": None},
    "renombrado_y_sin_fecha": {**base, "v11_fields": {"case_id", "state", "priority"}, "retire_on": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
` ,
          output: `aditivo CONTINUE
recortado BLOCK_BREAKING_CHANGE
renombrado BLOCK_BREAKING_CHANGE
sin_fecha NEGOTIATE_VERSION
sin_dueno NEGOTIATE_VERSION
renombrado_y_sin_fecha BLOCK_BREAKING_CHANGE` ,
        },
      },
    ],
  },
  youDo: {
    title: "Arquitectura, DDD y decisiones técnicas",
    context: "Prepara el dossier de arquitectura de Red Andina (organización ficticia) para una plataforma sintética de atención empresarial en Lima. La plataforma separa intake, resolución de entidades (ER), relación (los vínculos entre entidades), triage, reporting e IA auxiliar (borradores que una persona revisa). Recibes requisitos, 20 latencias medidas y un borrador con huecos. Entregas mapa C4, context map y dos ADRs con sus responsables. El revisor `review_dossier` lee esos artefactos: bloquea lo que rompe una regla y pide revisión cuando falta un dato.",
    objectives: [
      "Convertir requisitos, escenarios de calidad, vocabulario y restricciones en un mapa C4, un context map y ADRs versionados con responsables.",
      "Lograr que el revisor devuelva READY porque cada flujo cruza fronteras explícitas y cada trade-off conserva medida, dueño y consecuencia.",
      "Demostrar que el revisor se detiene: BLOCK_ARCHITECTURE ante una regla rota y REVIEW_ADR ante un dato que falta.",
      "Entregar evidencia que otra persona pueda repetir, sin datos personales reales, secretos ni servicios externos.",
    ],
    requirements: [
      "Usa exclusivamente fixtures sintéticos identificados por `CASO-LIM-040`.",
      "Incluye un escenario de calidad con fuente, estímulo, artefacto, entorno, respuesta, medida, umbral y dueño. `observed_ms` es el p95 que calculas con `muestras_ms`, no un número elegido.",
      "Incluye un context map con los seis contextos (intake, er, relacion, triage, reporting, ia), una relación para cada uno y las traducciones de las palabras compartidas.",
      "Incluye C4 de contexto y contenedores.",
      "Incluye dos ADRs con contexto, dos alternativas o más, consecuencias, riesgo residual, plan de reversión y la firma de quien acepta.",
      "Automatiza tres casos del revisor: uno normal (`READY`), uno que rompe una regla (`BLOCK_ARCHITECTURE`) y uno incompleto (`REVIEW_ADR`). El incompleto ya viene en el starter.",
      "Escribe en el README el comando que ejecuta el revisor y la salida esperada. Todo usa la biblioteca estándar, así que no hay paquetes que instalar.",
      "Registra la deuda técnica con dueño y fecha de retiro, la tabla de costo ponderado del ADR-001 y las limitaciones conocidas.",
    ],
    starterCode: `CASE_ID = "CASO-LIM-040"
# El revisor lee los artefactos: no hay casillas que marcar a mano.
# Ejecuta el archivo sin cambios; la lista de huecos es tu plan de trabajo.

# 20 latencias sintéticas del intake en hora punta, en ms.
# p95: ordénalas y toma la número 19, la que solo una muestra supera.
muestras_ms = [212, 198, 240, 251, 205, 233, 410, 222, 219, 247,
               262, 201, 229, 280, 238, 215, 226, 244, 209, 257]

def adr_vacio(adr_id: str) -> dict:
    return {
        "id": adr_id,
        "context": "",          # estímulo real del negocio
        "decision": "",
        "alternatives": [],     # dos opciones evaluadas o más
        "consequences": [],     # ganancia y costo que queda
        "residual_risk": None,  # probabilidad x impacto, cada uno de 1 a 3
        "rollback": "",         # se puede ejecutar en una release o menos
        "accepted_by": "",      # dueño contactable que firma
        "status": "draft",
    }

dossier = {
    "qa_scenarios": [{
        "source": "ops", "stimulus": "100 req/s", "artifact": "api de intake",
        "environment": "peak_lima", "response": "serve_with_queue", "measure": "latency_p95_ms",
        "observed_ms": None,    # calcula el p95 de muestras_ms
        "target_ms": 300, "owner": "platform",
    }],
    "dependencies": [
        ("presentation", "application"), ("application", "domain"), ("infrastructure", "domain"),
    ],
    # Pendiente: agrega los contextos relacion e ia, con sus relaciones
    "terms": {
        "intake": {"case"}, "er": {"record", "score"},
        "triage": {"ticket", "priority"}, "reporting": {"report"},
    },
    "relations": [  # (quien provee, quien consume, patrón)
        ("intake", "er", "customer/supplier"), ("er", "triage", "ACL"),
        ("triage", "reporting", "customer/supplier"),
    ],
    "translations": {"case": "record"},
    "c4": {
        "context": ["analista_triage", "banco_partner"],
        "container": ["api", "worker", "db", "object_store"],
    },
    "adrs": [adr_vacio("ADR-001"), adr_vacio("ADR-002")],
    "debt": {"item": "job de la cola de intake", "owner": "platform", "retire_on": ""},
}

FORBIDDEN = {("domain", "infrastructure"), ("presentation", "infrastructure")}
CONTEXTOS = {"intake", "er", "relacion", "triage", "reporting", "ia"}
VACIO = (None, "", [], {})

def reglas_rotas(d: dict) -> list[str]:
    # hechos que ningún dato pendiente puede arreglar
    rotas = [f"flecha prohibida {a}->{b}" for a, b in d["dependencies"] if (a, b) in FORBIDDEN]
    for qa in d["qa_scenarios"]:
        if None not in (qa["observed_ms"], qa["target_ms"]) and qa["observed_ms"] > qa["target_ms"]:
            rotas.append(f"latencia {qa['observed_ms']} sobre {qa['target_ms']}")
    vistas = set()
    for contexto, terminos in d["terms"].items():
        rotas += [f"palabra sin explicar en {contexto}: {t}"
                  for t in sorted((terminos & vistas) - set(d["translations"]))]
        vistas |= terminos
    rotas += [f"{adr['id']} con residual {adr['residual_risk']}"
              for adr in d["adrs"] if (adr["residual_risk"] or 0) > 2]
    return rotas

def huecos(d: dict) -> list[str]:
    faltan = [f"escenario sin {campo}" for qa in d["qa_scenarios"]
              for campo, valor in qa.items() if valor in VACIO]
    faltan += [f"falta {parte}" for parte in ("qa_scenarios", "dependencies", "translations")
               if d[parte] in VACIO]
    faltan += [f"falta el contexto {c}" for c in sorted(CONTEXTOS - d["terms"].keys())]
    unidos = {c for provee, consume, _ in d["relations"] for c in (provee, consume)}
    faltan += [f"{c} sin relación" for c in sorted(d["terms"].keys() - unidos)]
    faltan += [f"C4 sin {nivel}" for nivel in ("context", "container") if d["c4"].get(nivel) in VACIO]
    if len(d["adrs"]) < 2:
        faltan.append("faltan ADRs")
    for adr in d["adrs"]:
        faltan += [f"{adr['id']} sin {campo}" for campo, valor in adr.items() if valor in VACIO]
        if len(adr["alternatives"]) == 1:
            faltan.append(f"{adr['id']} con una sola alternativa")
        if adr["status"] != "accepted":
            faltan.append(f"{adr['id']} sin aceptar")
    faltan += [f"deuda sin {campo}" for campo, valor in d["debt"].items() if valor in VACIO]
    return faltan

def review_dossier(d: dict) -> tuple[str, list[str]]:
    rotas = reglas_rotas(d)
    if rotas:
        return "BLOCK_ARCHITECTURE", rotas
    faltan = huecos(d)
    return ("REVIEW_ADR", faltan) if faltan else ("READY", [])

estado, motivos = review_dossier(dossier)
print(CASE_ID, estado, len(motivos))
for motivo in motivos:
    print("-", motivo)

# Caso incompleto: un dossier con un solo ADR no se aprueba
incompleto = {**dossier, "adrs": dossier["adrs"][:1]}
assert review_dossier(incompleto)[0] == "REVIEW_ADR", "un solo ADR no debería aprobarse"
# Pendiente, caso que rompe una regla: copia el dossier, agrega una flecha prohibida
#   y comprueba con assert que el estado es BLOCK_ARCHITECTURE.
# Pendiente, caso normal: con tu dossier completo, comprueba que el estado es READY.
`,
    portfolioNote:
      "Este dossier es la primera evidencia de CP-N4-A, el proyecto integrador «Plataforma de Servicio Python Gobernada» que cierras en S43. Completa el escenario, los dos contextos que faltan y los dos ADRs con la rúbrica de T4-A: un archivo con títulos vacíos no cuenta. El revisor empieza en REVIEW_ADR y te dice qué falta. Llega a READY completando los artefactos, sin quitar comprobaciones.",
    retrospective:
      "Antes de dar por terminado el dossier, responde tres preguntas. (1) ¿Qué imprime el revisor si agregas la flecha `domain→infrastructure`, y qué imprime si borras el rollback de un ADR? (2) ¿Qué cambiarías si los datos fueran reales y no los sintéticos de `CASO-LIM-040`, sobre todo con la PII y los secretos? (3) ¿Qué frase del README explica en 30 segundos una mejora medible, como un trade-off que pasó de no tener residual a tenerlo firmado?",
    rubric: [
      { criterion: "Fronteras: seis contextos con su relación, capas sin flechas prohibidas y un escenario cuya medida se puede recalcular", weight: "25%" },
      { criterion: "Pruebas: los casos READY, BLOCK_ARCHITECTURE y REVIEW_ADR se ejecutan y cada uno muestra su motivo", weight: "20%" },
      { criterion: "Trade-offs: costo ponderado calculado, riesgo residual con quien lo firma y límites escritos", weight: "15%" },
      { criterion: "Reproducibilidad: el README trae el comando, la salida esperada y el origen de cada medida", weight: "15%" },
      { criterion: "Reversión: cada ADR se puede deshacer en una release y la deuda tiene dueño y fecha de retiro", weight: "15%" },
      { criterion: "Privacidad: solo datos sintéticos, sin PII ni secretos en el repo", weight: "10%" },
    ],
  },
  selfCheck: {
    questions: [
      {
        question: "¿Qué evidencia permite aprobar un quality-attribute scenario en CASO-LIM-040?",
        options: ["un print sin assert ni versión", "una captura de pantalla sin fuente", "datos personales reales para que parezca auténtico", "escenario QA completo con umbral y dueño"],
        correctIndex: 3,
        explanation: "La teoría exige escenario QA completo (fuente, estímulo, entorno, respuesta, medida/umbral y dueño); evidencia decorativa o PII no satisface el contrato.",
      },
      {
        question: "Si ocurre un breach de arquitectura en el You Do del dossier, ¿qué respuesta preserva seguridad y auditabilidad?",
        options: ["continuar y ocultar el warning", "emitir BLOCK_ARCHITECTURE y conservar evidencia", "inventar evidencia faltante", "registrar el warning y seguir, para no bloquear a los demás equipos del dossier"],
        correctIndex: 1,
        explanation: "El contrato falla cerrado con BLOCK_ARCHITECTURE; no convierte incertidumbre o breach en éxito silencioso.",
      },
      {
        question: "¿Cuál resultado demuestra el gate CP-N4-A (mapa de arquitectura gobernado)?",
        options: ["el dossier está completo, con todos los archivos en su carpeta", "el diagrama C4 muestra todos los componentes, aunque sin medidas", "cada flujo cruza fronteras explícitas y cada trade-off conserva medida, dueño y consecuencia", "cada decisión usa el patrón que el equipo ya conocía de otro proyecto"],
        correctIndex: 2,
        explanation: "El gate es conductual y medible: fronteras explícitas + medida, dueño y consecuencia en cada trade-off.",
      },
      {
        question: "¿Qué tratamiento de CASO-LIM-040 respeta el alcance del curso?",
        options: ["mantenerlo sintético, mínimo, trazable y sujeto a revisión humana", "reemplazarlo por datos reales sin consentimiento", "subir secretos para facilitar la demo", "enriquecerlo con datos de otros casos reales para que la demo sea más realista"],
        correctIndex: 0,
        explanation: "Los casos son sintéticos; ER solo propone correspondencia de entidad y no prueba fraude, parentesco ni riesgo.",
      },
      {
        question: "En ports & adapters (hexagonal), ¿qué dependencia es un breach de frontera?",
        options: ["el dominio importa solo puertos abstractos y los adapters implementan hacia infra", "el adapter de base de datos importa el puerto y devuelve objetos del dominio", "C4 context muestra intake, triage y reporting como cajas separadas", "el dominio importa directamente frameworks web y bibliotecas de acceso a bases de datos para ir más rápido"],
        correctIndex: 3,
        explanation: "Una dependencia del dominio hacia el framework acopla el núcleo a la infraestructura. Invertir la dependencia es la corrección: el dominio define el puerto y el adapter depende de él.",
      },
      {
        question: "En C4 para CASO-LIM-040, ¿qué pertenece al nivel container y no al context?",
        options: ["la persona «analista de triage» y el sistema «banco partner»", "api, worker, db y object_store dentro de la plataforma Red Andina", "los métodos de la clase Money, el objeto de valor del dominio", "la política de reintentos escrita dentro del código del worker"],
        correctIndex: 1,
        explanation: "Context muestra personas y sistemas externos; container descompone la aplicación en api/worker/db/object_store.",
      },
      {
        question: "¿Qué campos, además del contexto y la firma, necesita un ADR de evolución de API para aceptarse?",
        options: ["decision + consequences; las alternativas descartadas no se archivan", "alternatives + consequences, con la decisión abierta hasta el deploy", "decision + alternatives + consequences + rollback con status accepted", "decision y status accepted; las alternativas y el rollback se agregan después"],
        correctIndex: 2,
        explanation: "Un ADR accepted requiere contexto, decisión, al menos dos alternativas, consecuencias, señal de reversión (rollback) y la firma de quien lo aprueba, no solo un título o una imagen.",
      },
      {
        question: "En evolución de APIs (S40-T4-B), ¿cuándo el contrato del consumidor (consumer contract) de la versión previa permanece en verde?",
        options: ["cuando v1_fields ⊆ v11_fields: el cambio solo agrega campos y conserva los de v1", "cuando se eliminan campos de v1 para «limpiar» el schema", "cuando el README promete compatibilidad sin pruebas", "cuando se cambia el significado de case.created sin versionar el evento"],
        correctIndex: 0,
        explanation: "Compatibilidad aditiva conserva los campos de v1 en v1.1; borrar o redefinir un campo sin versión rompe al consumidor. El dueño y la fecha de retiro de la deuda son otro control: no cambian lo que el consumidor recibe.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "C4 model",
        url: "https://c4model.com/",
        note: "Diagramas de arquitectura con niveles y fronteras",
      },
      {
        label: "Martin Fowler — Bounded Context",
        url: "https://martinfowler.com/bliki/BoundedContext.html",
        note: "Fronteras de lenguaje ubicuo",
      },
      {
        label: "Hexagonal Architecture (Cockburn)",
        url: "https://alistair.cockburn.us/hexagonal-architecture/",
        note: "Ports/adapters y dependencia hacia el dominio",
      },
      {
        label: "Microsoft Azure Architecture Center",
        url: "https://learn.microsoft.com/azure/architecture/",
        note: "Quality attributes, patrones y trade-offs",
      },
      {
        label: "AWS Prescriptive Guidance — ADR",
        url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html",
        note: "Proceso y lifecycle de ADRs",
      },
      {
        label: "Architecture Decision Records (GitHub)",
        url: "https://github.com/joelparkerhenderson/architecture-decision-record",
        note: "Plantillas y ejemplos de ADR",
      },
      {
        label: "Domain-Driven Design Reference (Evans)",
        url: "https://www.domainlanguage.com/ddd/reference/",
        note: "Bounded contexts, entities y lenguaje ubicuo",
      },
      {
        label: "System Design Primer",
        url: "https://github.com/donnemartin/system-design-primer",
        note: "Trade-offs y escalado conceptual",
      },
      {
        label: "Twelve-Factor App",
        url: "https://12factor.net/",
        note: "Fronteras ops y config",
      },
    ],
    books: [
      { label: "Designing Data-Intensive Applications", note: "Contratos, consistencia y trade-offs operativos" },
      { label: "Implementing Domain-Driven Design (Vernon)", note: "Context maps y agregados en la práctica" },
    ],
    courses: [
      { label: "Stanford CS146S / systems design resources", url: "https://web.stanford.edu/class/cs146s/", note: "Diseño de sistemas a escala de curso" },
      { label: "MIT 6.100L", url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/", note: "Práctica incremental y contratos verificables" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python/", note: "Problem sets y tests reproducibles" },
      { label: "Coursera software architecture", url: "https://www.coursera.org/courses?query=software%20architecture", note: "Arquitectura y trade-offs" },
      { label: "Py4E", url: "https://www.py4e.com", note: "Stdlib-first progressive disclosure" },
    ],
  },
}
