/**
 * S52 — Enterprise Relationship & Operations Intelligence Platform: capstone final
 *
 * The filename and the exported id ("career-strategy") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section52: CourseSection = {
  id: "career-strategy",
  index: 52,
  title: "Enterprise Relationship & Operations Intelligence Platform: capstone final",
  shortTitle: "Capstone FINAL",
  tagline: "Proyecto final (`CP-FINAL`): une los 12 proyectos en una plataforma, demuestra que funciona y cuenta su impacto con cifras que otra persona puede repetir",
  estimatedHours: 29,
  level: "Producción gobernada",
  phase: 3,
  icon: "Rocket",
  accentColor: "bg-gradient-to-br from-amber-500 to-red-600",
  jobRelevance:
    "En los equipos de plataforma y de producto se valora a quien puede mostrar un sistema que corre, decir por qué está construido así y señalar dónde falla. Aquí reúnes esa evidencia con registros sintéticos de Lima, Arequipa, Cusco y Piura. Mides antes y después, cronometras un simulacro de recuperación y dejas escrito qué hiciste tú. Un portafolio así no garantiza un puesto. Te da respuestas comprobables cuando alguien pregunta por una decisión.",
  learningOutcomes: [
    { text: "Revalidar quién usa la plataforma, qué necesita y con qué métrica se mide, y anotar la razón de cada cambio" },
    { text: "Firmar las restricciones, los riesgos con responsable y los no-go, que son las condiciones que detienen el lanzamiento" },
    { text: "Conectar seis contextos (intake, er, relationship, triage, reporting y copilot) con eventos versionados y una prueba de contrato por conexión" },
    { text: "Comprobar en la bitácora que una persona decidió cada caso sensible y que ningún paso etiquetó fraude ni parentesco" },
    { text: "Leer una matriz de seis capas de pruebas y bloquear el lanzamiento con un fallo grave abierto o con una capa sin ejecutar" },
    { text: "Medir un simulacro con reloj: disponibilidad, datos perdidos y minutos hasta que el servicio vuelve a atender" },
    { text: "Preparar una demostración de 10 minutos o menos y una viñeta de CV cuyas cifras salen de corridas guardadas" },
    { text: "Entregar un paquete de ocho artefactos que otra persona ejecuta, y defender qué ganaste y qué cediste en cada decisión" },
  ],
  theory: [
    {
      heading: "Doce piezas que hasta ahora vivieron separadas",
      paragraphs: [
        "Cada proyecto anterior resolvió su problema y se quedó ahí. Esta sección los une en una sola plataforma, y al unirlos aparecen fallos que ninguna pieza mostraba por separado. Dos partes usan la palabra `caso` para cosas distintas, o una espera un campo que la otra dejó de enviar.",
        "La unión sigue el camino de un caso. Los proyectos de datos y de resolución de entidades (decidir si dos registros son la misma persona o empresa) reciben el caso y proponen relaciones. El modelo lo prioriza, el reporte lo cuenta y el copiloto cita evidencia. En los pasos sensibles decide una persona.",
        "Antes de conectar nada conviene revisar el punto de partida, porque algunos interesados cambiaron y algunas métricas envejecieron. También hay que firmar los **no-go**, las condiciones que detienen el lanzamiento. Decidir que algo no se publica, y dejar escrito por qué, es un resultado válido del proyecto.",
        "Al final otra persona debe poder ejecutar lo que entregas y hacerte preguntas. Te preguntará qué alternativas descartaste, qué mediste, qué falló en el simulacro y qué parte hiciste tú. Cada lección de esta sección prepara una de esas respuestas.",
        "El caso `CASO-PER-052` es una plataforma ficticia con registros sintéticos de varias regiones del Perú. Es pequeña a propósito, porque lo que se evalúa es que cada afirmación sobre ella tenga una prueba que alguien más pueda repetir.",
      ],
      callout: {
        type: "info",
        title: "Cuándo se aprueba el proyecto final",
        content:
          "`CP-FINAL` es el nombre de este proyecto en el mapa del curso. Se aprueba con los 12 proyectos anteriores entregados, las pruebas de S01 a S52 en verde y una nota propia de 80 o más. Se califica aparte del copiloto auditable de S51 (`CP-N4-C`), así que una nota alta en uno no cubre una baja en el otro.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia. Reúne qué entregas, en qué orden y cómo se aprueba.",
        "**Producto.** Partes de los proyectos que ya cerraste en S01–S51. Entregas una plataforma que corre con datos sintéticos, una demostración, el resultado del simulacro de recuperación y ocho documentos que permiten revisarla sin ti.",
        "**Orden de los temas.** T1 revisa para quién es la plataforma y firma los no-go. T2 conecta los seis contextos y deja la decisión en manos de una persona. T3 ejecuta las pruebas y mide la recuperación. T4 prepara la demostración, el CV y el paquete final.",
        "**Una sola regla para decidir.** En toda la sección se mira primero lo que ya se sabe que incumple, y después lo que falta por medir. Un fallo grave detiene el lanzamiento aunque quede un campo vacío. Si nada incumple pero falta un dato, se pide ese dato y no se supone.",
        "**Ritmo orientativo.** La lección y la práctica guiada piden unas 29 horas. El proyecto completo, con tus propios repositorios, puede pedir unas 80 horas más. Es una estimación para planificar, así que repártela en varias semanas.",
        "**Aprobación.** El código de abajo muestra por qué el proyecto final y el copiloto no se promedian. Con 95 y 70 el promedio aprueba, aunque el copiloto quedó por debajo del mínimo.",
      ],
      code: {
        language: 'python',
        title: "s52_map_contract.py",
        code: `MINIMO = 80
notas = {"proyecto_final": 95, "copiloto_s51": 70}

# Error: promediar deja que una nota alta tape una baja
promedio = sum(notas.values()) / len(notas)
print("error: promedio", promedio, "aprueba", promedio >= MINIMO)

# Corrección: cada nota debe alcanzar el mínimo por sí misma
def aprobacion(notas: dict) -> tuple[bool, list[str]]:
    por_debajo = [nombre for nombre, nota in notas.items() if nota < MINIMO]
    return not por_debajo, por_debajo

print("correccion:", *aprobacion(notas))
print("tras repetir el copiloto", *aprobacion({**notas, "copiloto_s51": 80}))
`,
        output: `error: promedio 82.5 aprueba True
correccion: False ['copiloto_s51']
tras repetir el copiloto True []`,
      },
    },
    {
      heading: "Stakeholders, jobs y success metrics de CF-1",
      subtopicId: "S52-T1-A",
      paragraphs: [
        "`CF-1` es el control de cierre del Nivel 1, que entregaste en S13 con la hoja de privacidad, la demostración y el runbook. Ahora lo vuelves a validar, porque desde entonces cambió quién usa el sistema. La herramienta es una tabla con tres columnas: interesado, trabajo y métrica.",
        "Un **interesado** (*stakeholder*) es la persona o el área que usa la plataforma o responde por ella. Su **trabajo** (*job*) es lo que necesita lograr, como cerrar casos a tiempo. La **métrica de éxito** dice cómo se sabrá que lo logró. Aquí no pueden faltar `ops` (operaciones), `relationship` (el equipo que revisa vínculos) y `privacy` (privacidad).",
        "Usamos dos métricas. El **TTR** (*time to resolution*) son los minutos que pasan desde que entra un caso hasta que alguien lo resuelve. `review_precision` es la proporción de decisiones que una segunda persona confirma al volver a mirar una muestra de casos cerrados. Se miran juntas, porque es fácil bajar el TTR revisando peor.",
        "La **baseline** es la medición de referencia, tomada antes de los cambios que quieres mostrar. **Congelarla** es guardar sus datos junto con una **huella**, el texto corto que produce `sha256` y que cambia si alguien edita un solo número. Al comparar huellas sabes si la referencia sigue siendo la que firmaste.",
        "Cada interesado que entra o sale necesita una razón en el `change_log`, el registro de cambios. Si falta un interesado obligatorio, un cambio no tiene razón o la baseline fue editada, la respuesta es `REOPEN_CF1`: volver a abrir el control. Si falta la confirmación de alguien, es `INTERVIEW_STAKEHOLDER`, porque ese dato solo lo tiene esa persona.",
      ],
      code: {
        language: 'python',
        title: "stakeholders_jobs_success_cf1.py",
        code: `import hashlib

matriz_s13 = {"ops": "ttr", "soporte": "latencia", "privacy": "review_precision"}
matriz_hoy = {"ops": "ttr", "relationship": "review_precision", "privacy": "review_precision"}
change_log = {"soporte": "el área se unió a ops"}

# Error: reutilizar la tabla de S13 porque sigue teniendo tres filas
print("error: tabla completa", len(matriz_s13) >= 3)

# Corrección: comparar las dos tablas y pedir una razón por cada cambio
def delta(antes: dict, ahora: dict) -> dict:
    return {"salen": sorted(antes.keys() - ahora.keys()), "entran": sorted(ahora.keys() - antes.keys())}

cambios = delta(matriz_s13, matriz_hoy)
print("correccion: delta", cambios)
print("sin razón escrita", [c for c in cambios["salen"] + cambios["entran"] if c not in change_log])

def huella(datos: list) -> str:
    return hashlib.sha256(repr(datos).encode()).hexdigest()

ttr_base = [97, 88, 90]          # minutos, medidos antes de los cambios
firmada = huella(ttr_base)       # se guarda junto a los datos
print("baseline intacta", huella([97, 88, 90]) == firmada)
print("con un número editado", huella([97, 88, 120]) == firmada)
`,
        output: `error: tabla completa True
correccion: delta {'salen': ['soporte'], 'entran': ['relationship']}
sin razón escrita ['relationship']
baseline intacta True
con un número editado False`,
      },
      callout: {
        type: "tip",
        title: "Contar filas no basta",
        content:
          "Evidencia mínima de S52-T1-A: el nombre de cada interesado obligatorio con su trabajo, y no el número de filas. Tres filas cualesquiera pasan un conteo aunque falte `relationship`.",
      },
    },
    {
      heading: "Cambios, constraints, riesgos y no-go",
      subtopicId: "S52-T1-B",
      paragraphs: [
        "Con los interesados al día, el equipo escribe lo que no va a negociar. Una **restricción** (*constraint*) limita cómo se construye. Esta plataforma tiene dos: `synthetic-only`, usar solo datos sintéticos, y `human-review`, que una persona revise cada decisión sensible.",
        "Un **no-go** detiene el lanzamiento si aparece en el plan. Aquí son `real-pii`, usar datos personales reales, y `auto-risk-decision`, dejar que el sistema decida un riesgo sin una persona. Escribirlos no alcanza, así que el control cruza esa lista con lo que el plan usa de verdad.",
        "Un **riesgo** es algo que puede salir mal. Como en S40, el **riesgo residual** es lo que queda después de tus medidas, y se calcula como probabilidad × impacto, cada uno de 1 a 3. En este laboratorio se acepta hasta 4. En S40 el límite era 2, porque cada equipo fija el suyo. Cada riesgo lleva el nombre de un responsable, porque el que no es de nadie no se vigila.",
        "Si el plan usa algo prohibido, falta una restricción, un riesgo no tiene responsable o el residual pasa de 4, la respuesta es `DECLARE_NO_GO`. Una advertencia en el README no cambia ese resultado. Cuando nada incumple, pero falta medir un riesgo o falta la firma, corresponde `INDEPENDENT_RISK_REVIEW`, la revisión de alguien ajeno al equipo.",
        "Que dos registros coincidan tampoco prueba nada sobre las personas. Una coincidencia alta dice que se parecen, y por eso esta plataforma no tiene una etiqueta de fraude ni de parentesco.",
      ],
      code: {
        language: 'python',
        title: "changes_constraints_risks_nogo.py",
        code: `NO_GO = {"real-pii", "auto-risk-decision"}
plan = {"casos-sinteticos", "real-pii"}
riesgos = [
    {"id": "R1 fuga de datos", "owner": "privacy", "prob": 1, "impacto": 3},
    {"id": "R2 cola saturada", "owner": "", "prob": 2, "impacto": 3},
]

# Error: basta con que la lista de no-go exista y un riesgo tenga responsable
con_responsable = sum(bool(r["owner"]) for r in riesgos)
print("error: aprueba", len(NO_GO) == 2 and con_responsable >= 1)

# Corrección: cruzar los no-go con el plan y revisar cada riesgo
print("correccion: prohibido en el plan", sorted(NO_GO & plan))
print("sin responsable", [r["id"] for r in riesgos if not r["owner"]])
print("residual mayor que 4", [r["id"] for r in riesgos if r["prob"] * r["impacto"] > 4])

def nogo(plan: set, riesgos: list) -> str:
    incumple = (
        bool(NO_GO & plan)
        or any(not r["owner"] for r in riesgos)
        or any(r["prob"] * r["impacto"] > 4 for r in riesgos)
    )
    return "DECLARE_NO_GO" if incumple else "PASS"

print("plan actual", nogo(plan, riesgos))
print("plan corregido", nogo({"casos-sinteticos"}, riesgos[:1]))
`,
        output: `error: aprueba True
correccion: prohibido en el plan ['real-pii']
sin responsable ['R2 cola saturada']
residual mayor que 4 ['R2 cola saturada']
plan actual DECLARE_NO_GO
plan corregido PASS`,
      },
      callout: {
        type: "danger",
        title: "Una lista de riesgos vacía no tranquiliza",
        content:
          "Para S52-T1-B-E2: `all(...)` sobre una lista vacía devuelve `True`, así que un registro sin riesgos pasaría el control. Trátalo como un dato que falta, porque lo más probable es que nadie los haya buscado.",
      },
    },
    {
      heading: "Bounded contexts, API y eventos",
      subtopicId: "S52-T2-A",
      paragraphs: [
        "Un **bounded context**, como viste en S40, es una parte del sistema con su propio vocabulario y su propio equipo responsable. La plataforma tiene seis: `intake` recibe el caso, `er` propone coincidencias entre registros, `relationship` guarda los vínculos, `triage` ordena la cola, `reporting` publica las cifras y `copilot` responde con citas.",
        "Los contextos se comunican con **eventos**, mensajes que cuentan algo que ya ocurrió. El nombre lleva la versión, como `match.proposed.v1`. Si `er` necesita cambiar un campo, publica `v2` y mantiene `v1` hasta que nadie la use. Así los demás contextos siguen funcionando mientras se adaptan.",
        "Una **prueba de contrato** (*contract test*) comprueba que el mensaje del productor trae los campos que el consumidor lee. Es rápida porque no levanta la plataforma entera, y falla del lado de quien rompió el mensaje. En nuestro recorrido hay cinco conexiones, de `intake` a `copilot`, y cada una tiene su prueba. Contar cuántas pruebas hay no dice cuáles faltan.",
        "Aquí cada contexto guarda sus datos en una base propia. Es una regla de este proyecto: si `triage` lee la tabla de `er`, un cambio en esa tabla rompe a `triage` sin que ningún contrato lo avise. En otros sistemas basta con esquemas separados dentro del mismo servidor.",
        "Una base compartida, un evento sin versión o una prueba de contrato en rojo detienen la integración con `STOP_INTEGRATION_RELEASE`. Cuando una conexión no tiene prueba o un contexto no tiene responsable, falta completar el mapa y la respuesta es `MAP_BOUNDED_CONTEXTS`.",
      ],
      code: {
        language: 'python',
        title: "bounded_apis_events.py",
        code: `espera = {"case_id", "match_id", "score"}  # lo que relationship lee de er
v1 = {"case_id": "C-01", "match_id": "M-7", "score": 0.91}
renombrado = {"id": "C-01", "match_id": "M-7", "score": 0.91}  # er cambió case_id

# Error: el consumidor tolera el cambio y guarda un caso vacío
print("error: caso guardado", renombrado.get("case_id"))

# Corrección: la prueba de contrato falla antes de publicar
def contract_test(evento: dict, espera: set) -> str:
    faltan = sorted(espera - evento.keys())
    return "ok" if not faltan else "falta " + ",".join(faltan)

print("correccion:", contract_test(v1, espera), "|", contract_test(renombrado, espera))

RUTA = ["intake", "er", "relationship", "triage", "reporting", "copilot"]
conexiones = list(zip(RUTA, RUTA[1:]))
probadas = {("intake", "er"), ("er", "relationship"), ("relationship", "triage"), ("triage", "reporting")}
print("conexiones", len(conexiones), "sin prueba", [c for c in conexiones if c not in probadas])

bases = {nombre: "db_" + nombre for nombre in RUTA}
bases["triage"] = "db_er"  # triage lee la tabla de er
print("base compartida", len(set(bases.values())) < len(bases))
`,
        output: `error: caso guardado None
correccion: ok | falta case_id
conexiones 5 sin prueba [('reporting', 'copilot')]
base compartida True`,
      },
      callout: {
        type: "tip",
        title: "Quién arregla el mensaje roto",
        content:
          "La revisión de S52-T2-A pide el arreglo a quien cambió el evento. Si cada consumidor corrige por su cuenta el nombre del campo, el mismo dato termina con varios nombres y el siguiente cambio vuelve a romperlos.",
      },
    },
    {
      heading: "Datos, modelos, RPA, RAG y human workflow",
      subtopicId: "S52-T2-B",
      paragraphs: [
        "Con los contextos conectados, falta fijar qué hace cada pieza cuando un caso puede afectar a alguien. La resolución de entidades propone una coincidencia y el modelo prioriza. La automatización de tareas (**RPA**) prepara un borrador. La búsqueda con citas (**RAG**, de S48) trae los documentos que lo sostienen. La decisión es de una persona.",
        "A ese diseño se le llama *human in the loop* (**HITL**): la persona decide dentro del flujo, con la evidencia delante y antes de que algo cambie. No cuenta como HITL una pantalla que muestra la decisión ya tomada, ni un botón que aprueba solo si nadie responde.",
        "Un campo `human_decides: True` lo escribe el propio programa, así que no demuestra nada. La prueba está en la **bitácora**, el registro ordenado de quién hizo cada paso. Ahí se ve si decidió una persona con nombre y si los documentos citados aparecieron antes de la decisión.",
        "Las piezas automáticas ayudan, pero no todas son obligatorias. Si el robot que prepara borradores está caído, la persona puede leer los documentos y decidir, solo que tardará más. En cambio, sin documentos citados no hay con qué decidir.",
        "Si decide una pieza automática, si alguien decide sin evidencia o si aparece la etiqueta `fraude` o `parentesco`, la respuesta es `BLOCK_AUTOMATED_RISK_DECISION`. Si el caso todavía espera una decisión, es `REQUEST_HUMAN_REVIEW`.",
      ],
      code: {
        language: 'python',
        title: "data_models_rpa_rag_human.py",
        code: `PERSONAS = {"ana", "luis"}
PROHIBIDAS = {"fraude", "parentesco"}
registro = {"human_decides": True}
bitacora = [
    ("er", "propone", "M-7"),
    ("triage", "prioriza", "alta"),
    ("rag", "cita", "doc-12"),
    ("triage", "decide", "cerrar"),
]

# Error: creer el campo que escribió el propio programa
print("error: decidió una persona", registro["human_decides"])

# Corrección: leer en la bitácora quién decidió y con qué evidencia
def revisar_cadena(bitacora: list) -> str:
    citas = 0
    decidido = False
    for actor, accion, dato in bitacora:
        if dato in PROHIBIDAS:
            return "BLOCK_AUTOMATED_RISK_DECISION"
        if accion == "cita":
            citas += 1
        if accion == "decide":
            if actor not in PERSONAS or citas == 0:
                return "BLOCK_AUTOMATED_RISK_DECISION"
            decidido = True
    return "PASS" if decidido else "REQUEST_HUMAN_REVIEW"

print("correccion:", revisar_cadena(bitacora))
print("sin decisión todavía", revisar_cadena(bitacora[:3]))
print("decide ana", revisar_cadena(bitacora[:3] + [("ana", "decide", "pedir documento")]))
`,
        output: `error: decidió una persona True
correccion: BLOCK_AUTOMATED_RISK_DECISION
sin decisión todavía REQUEST_HUMAN_REVIEW
decide ana PASS`,
      },
      callout: {
        type: "tip",
        title: "El orden también se revisa",
        content:
          "Contrato S52-T2-B: la cita debe aparecer antes de la decisión. Un documento agregado después sirve para justificar lo que ya se hizo, no para decidirlo. Por eso el código cuenta las citas a medida que avanza y no al final.",
      },
    },
    {
      heading: "Tests, evals, red team y performance",
      subtopicId: "S52-T3-A",
      paragraphs: [
        "La plataforma ya está conectada, y ahora hay que probarla en seis capas. `unit` prueba una función y `contract` prueba el mensaje entre dos contextos. `integration` hace pasar un caso por todos ellos. `evals` mide las respuestas del copiloto con casos calificados, como en S50. `red_team` intenta engañarlo, y `performance` compara con un límite el p95, el tiempo que no superan 95 de cada 100 respuestas.",
        "Cada capa se resume con dos números: pruebas ejecutadas y pruebas fallidas. Hacen falta los dos, porque una capa con 0 fallos y 0 pruebas ejecutadas se ve verde y no comprobó nada. Pasa, por ejemplo, cuando un filtro mal escrito no selecciona ningún archivo de pruebas.",
        "Los problemas encontrados se ordenan por gravedad. Un **P0** detiene el servicio o expone datos. Un **P1** rompe una función principal sin que haya otra forma de hacerla. Con un P0 o un P1 abierto no se lanza, mientras que los de menor gravedad (P2 y P3) pueden esperar si quedan anotados.",
        "Al cerrar un P0 o un P1 se agrega una **prueba de regresión**, que repite el fallo y queda en la suite para siempre. Sin ella, el mismo error puede volver con el siguiente cambio y nadie se entera.",
        "Una prueba fallida o un P0/P1 abierto da `BLOCK_FINAL_ON_P0_P1`. Una capa sin ejecutar o un problema grave cerrado sin prueba de regresión da `FIX_AND_RERUN_REGRESSION`: primero se completa la evidencia y después se decide.",
      ],
      code: {
        language: 'python',
        title: "tests_evals_redteam_perf.py",
        code: `import math

LAYERS = ("unit", "contract", "integration", "evals", "red_team", "performance")
suite = {capa: {"ejecutadas": 12, "fallidas": 0} for capa in LAYERS}
suite["red_team"] = {"ejecutadas": 0, "fallidas": 0}  # el filtro no encontró pruebas

# Error: mirar solo los fallos
print("error: todo verde", all(capa["fallidas"] == 0 for capa in suite.values()))

# Corrección: exigir pruebas ejecutadas y revisar los problemas graves
print("correccion: sin ejecutar", [c for c in LAYERS if suite[c]["ejecutadas"] == 0])

problemas = [
    {"id": "H-1", "gravedad": "P0", "estado": "cerrado", "regresion": "test_h1"},
    {"id": "H-2", "gravedad": "P1", "estado": "cerrado", "regresion": ""},
    {"id": "H-3", "gravedad": "P2", "estado": "abierto", "regresion": ""},
]
graves = [p for p in problemas if p["gravedad"] in {"P0", "P1"}]
print("graves abiertos", [p["id"] for p in graves if p["estado"] == "abierto"])
print("cerrados sin regresión", [p["id"] for p in graves if p["estado"] == "cerrado" and not p["regresion"]])

def p95(muestras: list) -> int:
    """El valor que no superan 95 de cada 100 mediciones."""
    ordenadas = sorted(muestras)
    posicion = math.ceil(0.95 * len(ordenadas))
    return ordenadas[posicion - 1]

latencias = [210] * 18 + [390, 940]  # 20 respuestas, en milisegundos
print("performance: p95", p95(latencias), "ms, límite 400", p95(latencias) <= 400)
`,
        output: `error: todo verde True
correccion: sin ejecutar ['red_team']
graves abiertos []
cerrados sin regresión ['H-2']
performance: p95 390 ms, límite 400 True`,
      },
      callout: {
        type: "tip",
        title: "Cuatro capas en verde no cubren una sin correr",
        content:
          "Para S52-T3-A: pide a cada capa su número de pruebas ejecutadas antes de mirar los fallos. Si el informe solo dice «todo bien», no sabes si se probó algo.",
      },
    },
    {
      heading: "SLO, backup, rollback y disaster exercise",
      subtopicId: "S52-T3-B",
      paragraphs: [
        "Las pruebas dicen que el sistema funciona cuando todo va bien. El **simulacro de desastre** dice qué pasa cuando se cae: apagas el servicio a propósito, lo recuperas y anotas las horas. Cuatro medidas salen de ahí, y cada una se compara con un límite fijado antes.",
        "La primera es la **disponibilidad**, la proporción de solicitudes atendidas bien, frente al **SLO**, el objetivo acordado. La segunda usa el **RPO** (*recovery point objective*), que fija cuántas horas de datos puedes perder como máximo. Se mide desde la copia que lograste restaurar hasta la caída. Una copia más nueva que no se puede abrir no cuenta.",
        "La tercera usa el **RTO** (*recovery time objective*), el tiempo máximo que el servicio puede estar caído. Se mide desde la caída hasta que el servicio vuelve a atender, no hasta que termina el **rollback**, que es volver a la versión anterior. Si el rollback tarda 8 minutos y restaurar los datos lleva 52 más, la recuperación fue de 60.",
        "La cuarta es la **restauración comprobada**: alguien abrió los datos recuperados y verificó que estaban completos. Una reunión en la que el equipo cuenta qué haría ayuda a ordenar ideas, pero no produce ninguna de estas cuatro medidas.",
        "Si una medida no cumple su límite o la restauración falló, la respuesta es `NO_GO_RESILIENCE`. Si el simulacro no se hizo o falta una hora, es `RUN_DISASTER_EXERCISE`, porque todavía no sabes si cumple.",
      ],
      code: {
        language: 'python',
        title: "slo_backup_rollback_disaster.py",
        code: `def minutos(hora: str) -> int:
    h, m = hora.split(":")
    return int(h) * 60 + int(m)

simulacro = {
    "copia_restaurada": "07:00",
    "caida": "10:00",
    "rollback_listo": "10:08",
    "servicio_ok": "11:00",
}
RTO_MIN = 15
inicio = minutos(simulacro["caida"])

# Error: medir el rollback y compararlo con el RTO
rollback_min = minutos(simulacro["rollback_listo"]) - inicio
print("error: rollback", rollback_min, "min, cumple", rollback_min <= RTO_MIN)

# Corrección: medir hasta que el servicio vuelve a atender
recovery_min = minutos(simulacro["servicio_ok"]) - inicio
print("correccion: recuperación", recovery_min, "min, cumple", recovery_min <= RTO_MIN)

def resilience(availability: float, slo: float, backup_age_h: float, rpo_h: int,
               recovery_min: int, rto_min: int, restored: bool) -> str:
    ok = (
        availability >= slo
        and backup_age_h <= rpo_h
        and recovery_min <= rto_min
        and restored
    )
    return "PASS" if ok else "NO_GO_RESILIENCE"

backup_age_h = (inicio - minutos(simulacro["copia_restaurada"])) / 60
print("horas de datos perdidos", backup_age_h)
print("este simulacro", resilience(0.999, 0.995, backup_age_h, 4, recovery_min, RTO_MIN, True))
print("con recuperación en 11 min", resilience(0.999, 0.995, backup_age_h, 4, 11, RTO_MIN, True))
`,
        output: `error: rollback 8 min, cumple True
correccion: recuperación 60 min, cumple False
horas de datos perdidos 3.0
este simulacro NO_GO_RESILIENCE
con recuperación en 11 min PASS`,
      },
      callout: {
        type: "tip",
        title: "Objetivo y medida son dos números",
        content:
          "Promoción de S52-T3-B: escribe por separado el límite (`rto_min`) y lo que marcó el reloj (`recovery_min`). El límite se acuerda antes del simulacro, porque uno elegido después siempre se cumple.",
      },
    },
    {
      heading: "Demo y narrativa de CV",
      subtopicId: "S52-T4-A",
      paragraphs: [
        "Con las pruebas y el simulacro hechos, ya tienes algo que contar. La **demostración** dura 10 minutos o menos y sigue cinco pasos: problema, baseline, decisión, resultado y límite. El último paso dice qué no hace el sistema o dónde falla, y suele ser el que abre las mejores preguntas.",
        "Cada cifra sale de una corrida guardada, hecha con los mismos casos sintéticos antes y después del cambio. Si las dos corridas usan casos distintos, la diferencia puede venir de los casos y no de tu trabajo. Con varias mediciones usamos la **mediana**, el valor del centro, porque elegir la mejor corrida exagera la mejora.",
        "Un TTR más bajo tampoco basta solo. Si los casos se cierran antes porque se revisan peor, `review_precision` baja. Por eso la afirmación muestra las dos métricas, y si una empeoró se dice. Un cambio que no mejoró nada se puede contar como aprendizaje, pero no como mejora.",
        "En el CV separa lo que hiciste tú de lo que ya venía en las plantillas del curso. Una viñeta que puedes defender: «Bajé la mediana de resolución de 90 a 42 minutos en un benchmark sintético, con pruebas de contrato entre contextos. La precisión se mantuvo en 0.80 y cada caso lo decide una persona».",
        "Una cifra sin corrida, corridas con casos distintos, una precisión que cae o una demostración de más de 10 minutos dan `REJECT_UNSUPPORTED_PORTFOLIO_CLAIM`. Si las cifras se sostienen y falta decir qué hiciste tú, la respuesta es `RECORD_PERSONAL_CONTRIBUTION`.",
      ],
      code: {
        language: 'python',
        title: "demo_cv_narrative.py",
        code: `from statistics import median

antes = {"casos": "bench-07", "ttr": [97, 88, 90], "precision": 0.80}
despues = {"casos": "bench-07", "ttr": [61, 40, 42], "precision": 0.80}

# Error: comparar la peor corrida de antes con la mejor de después
print("error: TTR de", max(antes["ttr"]), "a", min(despues["ttr"]))

# Corrección: medianas sobre los mismos casos, con la precisión al lado
def afirmacion(antes: dict, despues: dict) -> str:
    if antes["casos"] != despues["casos"]:
        return "REJECT: casos distintos"
    ttr_a, ttr_b = median(antes["ttr"]), median(despues["ttr"])
    if ttr_b >= ttr_a:
        return "REJECT: el TTR no baja"
    if despues["precision"] < antes["precision"]:
        return "REJECT: la precisión cae"
    return f"TTR de {ttr_a} a {ttr_b} min, precisión {despues['precision']}"

print("correccion:", afirmacion(antes, despues))
print("otros casos:", afirmacion(antes, {**despues, "casos": "bench-08"}))
print("revisando peor:", afirmacion(antes, {**despues, "precision": 0.55}))

guion = {"problema": 1.5, "baseline": 1.5, "decision": 2.5, "resultado": 2.5, "limite": 1}
print("guion", sum(guion.values()), "min, cabe", sum(guion.values()) <= 10)
`,
        output: `error: TTR de 97 a 40
correccion: TTR de 90 a 42 min, precisión 0.8
otros casos: REJECT: casos distintos
revisando peor: REJECT: la precisión cae
guion 9.0 min, cabe True`,
      },
      callout: {
        type: "tip",
        title: "Qué responde quien revisa tu CV",
        content:
          "El dueño de S52-T4-A eres tú: ten a mano la ruta de cada corrida citada. Si alguien pregunta de dónde sale el 42, abres el archivo, repites el comando y sale el mismo número.",
      },
    },
    {
      heading: "Arquitectura, READMEs, cards, licencia, video y defensa",
      figure: {
        id: "S52-defense-evidence",
        caption:
          "Dentro del paquete están los ocho artefactos que otra persona puede abrir y ejecutar. Lo que solo sabes tú queda fuera: si importa, escríbelo en defense_notes.",
        alt:
          "Dos regiones: a un lado, los ocho artefactos del paquete; al otro, lo que solo sabe quien construyó el proyecto.",
      },
      subtopicId: "S52-T4-B",
      paragraphs: [
        "El **paquete de evidencia** reúne ocho artefactos con un nombre fijo, para que quien revisa sepa dónde buscar. `architecture.md` dibuja los contextos con el modelo C4 de S40, `README` dice cómo ejecutar la plataforma y `ADR` guarda cada decisión con las alternativas que descartaste.",
        "`system_card` describe el sistema completo, con su uso previsto, sus límites y sus riesgos. `model_card` hace lo mismo con el modelo que prioriza, y agrega sus datos y métricas. `LICENSE` dice qué pueden hacer otras personas con tu código. Completan la lista `demo_video`, la demostración grabada, y `defense_notes`, las respuestas que preparas para la defensa.",
        "La licencia es fácil de olvidar y cambia lo que otros pueden hacer. Un repositorio público sin licencia se puede leer, pero por defecto conservas todos los derechos. En principio, nadie más tiene permiso para copiarlo o distribuir cambios.",
        "Que un archivo exista no significa que diga algo, así que el control revisa que tenga contenido. También ejecuta el comando del README en una carpeta limpia. El programa debe terminar con **código de salida** 0, que en la terminal significa «sin errores». Funcionar solo en tu computadora suele indicar un paso que no escribiste.",
        "Si falta un artefacto, está vacío, el comando falla o alguna nota queda por debajo de 80, la respuesta es `BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`. Si todo está listo y falta la nota de una persona distinta de ti, es `SCHEDULE_TECHNICAL_DEFENSE`: toca agendar la defensa, de unos 15 a 20 minutos.",
      ],
      code: {
        language: 'python',
        title: "arch_readme_cards_license_video_defense.py",
        code: `BUNDLE = ("architecture.md", "README", "ADR", "system_card",
          "model_card", "LICENSE", "demo_video", "defense_notes")
entrega = {nombre: "contenido" for nombre in BUNDLE}
entrega["model_card"] = ""     # el archivo existe, pero está vacío
del entrega["LICENSE"]         # falta la licencia
entrega["logo.png"] = "imagen"

# Error: contar archivos
print("error: ocho archivos", len(entrega) >= 8)

# Corrección: buscar cada nombre y mirar que tenga contenido
def huecos(entrega: dict) -> list[str]:
    return [nombre for nombre in BUNDLE if not entrega.get(nombre)]

print("correccion: faltan o están vacíos", huecos(entrega))

def bundle_ok(entrega: dict, exit_code: int, nota_final: int, nota_copiloto: int) -> str:
    if huecos(entrega) or exit_code != 0 or min(nota_final, nota_copiloto) < 80:
        return "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE"
    return "PASS"

completa = {nombre: "contenido" for nombre in BUNDLE}
print("entrega actual", bundle_ok(entrega, 0, 88, 84))
print("completa", bundle_ok(completa, 0, 88, 84))
print("falla en carpeta limpia", bundle_ok(completa, 1, 88, 84))
`,
        output: `error: ocho archivos True
correccion: faltan o están vacíos ['model_card', 'LICENSE']
entrega actual BLOCK_INCOMPLETE_EVIDENCE_BUNDLE
completa PASS
falla en carpeta limpia BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`,
      },
      callout: {
        type: "tip",
        title: "Prueba el README sin ayuda",
        content:
          "Cierre de S52-T4-B: pide a otra persona que ejecute el README mientras la miras en silencio. Cada pregunta que te haga señala un paso que falta escribir.",
      },
    },
  ],
  iDo: {
    intro: "Ocho demostraciones sobre `CASO-PER-052`, una por subtema. Cada una sigue a la lección y agrega algo que allí no viste: un caso que falla, una versión nueva o un archivo de verdad. Antes de ejecutar, escribe qué línea esperas y compara. En la práctica guiada repararás funciones parecidas, y en el proyecto las unirás.",
    steps: [
      {
        demoId: "S52-T1-A-DEMO",
        subtopicId: "S52-T1-A",
        environment: "local-python",
        description: "Demo: revalidar CF-1 con matriz stakeholder/job/métrica y baseline congelado",
        preamble:
          "La tabla de interesados de S13 ya no describe a quienes usan la plataforma. La función `revalidate` recibe la tabla, el registro de cambios y las dos huellas de la baseline. Predice qué responde en tres situaciones: todo al día, `relationship` sin confirmar y una baseline editada. Mira también en qué orden hace las preguntas.",
        code: {
          language: 'python',
          title: "demo_stakeholders_jobs_success_cf1.py",
          code: `import hashlib

ROLES = ("ops", "relationship", "privacy")

def huella(datos: list) -> str:
    return hashlib.sha256(repr(datos).encode()).hexdigest()

def revalidate(tabla: dict, sin_razon: list, base: list, firmada: str) -> str:
    # Primero lo que ya incumple
    if sin_razon or not set(ROLES) <= tabla.keys() or huella(base) != firmada:
        return "REOPEN_CF1"
    # Después lo que falta por confirmar
    pendientes = [rol for rol in ROLES if not tabla[rol]["confirmado"]]
    if pendientes:
        return "INTERVIEW_STAKEHOLDER " + ",".join(pendientes)
    return "PASS"

ttr_base = [97, 88, 90]
firmada = huella(ttr_base)
tabla = {
    "ops": {"job": "cerrar casos a tiempo", "metrica": "ttr", "confirmado": True},
    "relationship": {"job": "explicar vínculos", "metrica": "review_precision", "confirmado": True},
    "privacy": {"job": "revisar accesos", "metrica": "review_precision", "confirmado": True},
}
sin_confirmar = {**tabla, "relationship": {**tabla["relationship"], "confirmado": False}}

print("al día:", revalidate(tabla, [], ttr_base, firmada))
print("sin confirmar:", revalidate(sin_confirmar, [], ttr_base, firmada))
print("baseline editada:", revalidate(sin_confirmar, [], [97, 88, 120], firmada))
print("cambio sin razón:", revalidate(tabla, ["relationship"], ttr_base, firmada))`,
          output: `al día: PASS
sin confirmar: INTERVIEW_STAKEHOLDER relationship
baseline editada: REOPEN_CF1
cambio sin razón: REOPEN_CF1`,
        },
        why:
          "La tercera línea tiene dos problemas a la vez: la baseline editada y la confirmación pendiente. La función responde `REOPEN_CF1`, porque la edición ya se conoce y la entrevista no la arregla. La segunda línea nombra a quién hay que preguntar, así que la respuesta sirve para actuar.",
        retrospective:
          "Cambia un solo número de `ttr_base` y vuelve a ejecutar: la huella deja de coincidir. Pregunta: si alguien corrige la baseline por un error real, ¿qué debe hacer? Anotar la razón en el registro de cambios y firmar una huella nueva, sin borrar la anterior.",
      },
      {
        demoId: "S52-T1-B-DEMO",
        subtopicId: "S52-T1-B",
        environment: "local-python",
        description: "Demo: firmar constraints, riesgos con owner y no-go ético",
        preamble:
          "Tres equipos presentan su plan. El primero cumple, el segundo usa datos personales reales y el tercero todavía no midió un riesgo. Predice qué respuesta recibe cada uno. Fíjate en que la función devuelve también las razones, para que el equipo sepa qué corregir.",
        code: {
          language: 'python',
          title: "demo_changes_constraints_risks_nogo.py",
          code: `NO_GO = {"real-pii", "auto-risk-decision"}
RESTRICCIONES = {"synthetic-only", "human-review"}

def revisar_plan(plan: dict) -> tuple[str, list[str]]:
    razones = ["usa " + x for x in sorted(NO_GO & plan["usa"])]
    razones += ["falta " + x for x in sorted(RESTRICCIONES - plan["restricciones"])]
    pendientes = []
    for nombre, (owner, residual) in plan["riesgos"].items():
        if not owner:
            razones.append(nombre + " sin responsable")
        if residual is None:
            pendientes.append("medir " + nombre)
        elif residual > 4:
            razones.append(f"{nombre} residual {residual}")
    if razones:
        return "DECLARE_NO_GO", razones
    if pendientes:
        return "INDEPENDENT_RISK_REVIEW", pendientes
    return "PASS", []

plan_a = {
    "usa": {"casos-sinteticos"},
    "restricciones": {"synthetic-only", "human-review"},
    "riesgos": {"fuga": ("privacy", 3), "cola": ("ops", 4)},
}
plan_b = {**plan_a, "usa": {"casos-sinteticos", "real-pii"}, "restricciones": {"human-review"}}
plan_c = {**plan_a, "riesgos": {"fuga": ("privacy", None), "cola": ("ops", 4)}}

for nombre, plan in {"A": plan_a, "B": plan_b, "C": plan_c}.items():
    print(nombre, *revisar_plan(plan))`,
          output: `A PASS []
B DECLARE_NO_GO ['usa real-pii', 'falta synthetic-only']
C INDEPENDENT_RISK_REVIEW ['medir fuga']`,
        },
        why:
          "El plan B tiene la lista de no-go escrita como los demás, y aun así usa un dato prohibido. Solo el cruce con lo que usa el plan lo descubre. El plan C no incumple nada conocido, así que se pide la medida que falta y no se detiene el trabajo.",
        retrospective:
          "La función separa razones de pendientes. Pregunta: si el plan C tuviera además el riesgo `cola` en 6, ¿qué respondería? `DECLARE_NO_GO`, porque un residual alto ya es una razón. La medida pendiente se atiende después.",
      },
      {
        demoId: "S52-T2-A-DEMO",
        subtopicId: "S52-T2-A",
        environment: "local-python",
        description: "Demo: cambiar un evento entre bounded contexts con contratos versionados",
        preamble:
          "El equipo de `er` quiere cambiar `score` por `confianza` en su evento. Tiene dos caminos: editar `v1`, que ya usan otros, o publicar `v2` y mantener `v1` por un tiempo. Predice en cuál de los dos la prueba de contrato de `relationship` sigue en verde.",
        code: {
          language: 'python',
          title: "demo_bounded_apis_events.py",
          code: `ESPERA = {  # qué lee cada consumidor
    ("relationship", "match.proposed.v1"): {"case_id", "match_id", "score"},
}

def publicar_editando() -> dict:
    return {"match.proposed.v1": {"case_id": "C-01", "match_id": "M-7", "confianza": 0.91}}

def publicar_en_paralelo() -> dict:
    v1 = {"case_id": "C-01", "match_id": "M-7", "score": 0.91}
    v2 = {"case_id": "C-01", "match_id": "M-7", "confianza": 0.91}
    return {"match.proposed.v1": v1, "match.proposed.v2": v2}

def contract_gate(publicados: dict) -> str:
    for (consumidor, evento), campos in ESPERA.items():
        faltan = sorted(campos - publicados.get(evento, {}).keys())
        if faltan:
            return f"STOP_INTEGRATION_RELEASE {consumidor} no recibe {','.join(faltan)}"
    return "PASS"

print("editar v1:", contract_gate(publicar_editando()))
print("v1 y v2 a la vez:", contract_gate(publicar_en_paralelo()))

solo_v2 = {k: v for k, v in publicar_en_paralelo().items() if k.endswith("v2")}
print("retirar v1 antes de tiempo:", contract_gate(solo_v2))
ESPERA.clear()
ESPERA[("relationship", "match.proposed.v2")] = {"case_id", "match_id", "confianza"}
print("retirar v1 cuando nadie la lee:", contract_gate(solo_v2))`,
          output: `editar v1: STOP_INTEGRATION_RELEASE relationship no recibe score
v1 y v2 a la vez: PASS
retirar v1 antes de tiempo: STOP_INTEGRATION_RELEASE relationship no recibe case_id,match_id,score
retirar v1 cuando nadie la lee: PASS`,
        },
        why:
          "`ESPERA` pertenece al consumidor y dice qué campos lee. Por eso la prueba falla en `er`, que cambió el mensaje, y no en `relationship`. Publicar las dos versiones permite que cada equipo se mude cuando pueda. El evento viejo se retira al final, cuando ya nadie lo espera.",
        retrospective:
          "El mismo evento retirado da dos respuestas distintas según quién lo siga leyendo. Pregunta: si `er` agrega un campo nuevo a `v1` sin quitar ninguno, ¿la prueba falla? No, porque todos los campos que `relationship` lee siguen ahí.",
      },
      {
        demoId: "S52-T2-B-DEMO",
        subtopicId: "S52-T2-B",
        environment: "local-python",
        description: "Demo: cadena ER→triage→RPA→RAG con humano que decide",
        preamble:
          "Un caso recorre la plataforma dos veces. En la primera todo funciona. En la segunda está caída la búsqueda de documentos, y el caso debe esperar a una persona en lugar de cerrarse solo. Predice cuántos pasos quedan en cada bitácora y quién decide.",
        code: {
          language: 'python',
          title: "demo_data_models_rpa_rag_human.py",
          code: `PERSONAS = {"ana", "luis"}

def tramitar(caso: str, busqueda_activa: bool, persona: str) -> tuple[str, list]:
    bitacora = [("er", "propone", "coincidencia con C-04"), ("triage", "prioriza", "alta")]
    documentos = ["doc-12"] if busqueda_activa else []
    for doc in documentos:
        bitacora.append(("rag", "cita", doc))
    if not documentos:
        bitacora.append(("plataforma", "espera", "sin documentos que citar"))
        return "REQUEST_HUMAN_REVIEW", bitacora
    if persona not in PERSONAS:
        return "BLOCK_AUTOMATED_RISK_DECISION", bitacora
    bitacora.append((persona, "decide", "pedir documento al cliente"))
    return "PASS", bitacora

for nombre, activa, persona in [("normal", True, "ana"), ("sin búsqueda", False, "ana"), ("sin persona", True, "triage")]:
    respuesta, bitacora = tramitar("C-01", activa, persona)
    print(nombre, "->", respuesta)
    print("  último paso:", *bitacora[-1])`,
          output: `normal -> PASS
  último paso: ana decide pedir documento al cliente
sin búsqueda -> REQUEST_HUMAN_REVIEW
  último paso: plataforma espera sin documentos que citar
sin persona -> BLOCK_AUTOMATED_RISK_DECISION
  último paso: rag cita doc-12`,
        },
        why:
          "Con la búsqueda caída, la plataforma conserva la propuesta y la prioridad, y se detiene antes de decidir. Nadie recibe una respuesta inventada para salir del paso. En la tercera corrida, `triage` intenta ocupar el lugar de la persona, y la decisión ni siquiera llega a la bitácora.",
        retrospective:
          "Que una pieza se caiga es normal, y lo que se diseña es dónde se detiene el caso. Pregunta: con la búsqueda caída, ¿podría `ana` decidir igual? Sí, si consigue los documentos por otra vía y quedan citados en la bitácora antes de su decisión.",
      },
      {
        demoId: "S52-T3-A-DEMO",
        subtopicId: "S52-T3-A",
        environment: "local-python",
        description: "Demo: una prueba de regresión que detecta la vuelta de un P0",
        preamble:
          "Un problema P0 llegó a la plataforma: el reporte mostraba el teléfono completo de un registro sintético. El equipo lo arregló y agregó una prueba de regresión. Dos semanas después alguien reescribe la función y el error vuelve. Predice qué ve el equipo con esa prueba y sin ella.",
        code: {
          language: 'python',
          title: "demo_tests_evals_redteam_perf.py",
          code: `def ocultar_v1(telefono: str) -> str:
    return "*" * (len(telefono) - 2) + telefono[-2:]

def ocultar_reescrita(telefono: str) -> str:
    return telefono.replace("-", "")  # más corta, pero ya no oculta nada

def test_longitud(ocultar) -> bool:
    return len(ocultar("555-0101")) > 0

def test_h1_telefono_oculto(ocultar) -> bool:
    """Regresión de H-1: solo se ven los dos últimos dígitos."""
    return ocultar("555-0101") == "******01"

def correr(pruebas: list, ocultar) -> str:
    fallidas = [p.__name__ for p in pruebas if not p(ocultar)]
    if not pruebas:
        return "FIX_AND_RERUN_REGRESSION nada se ejecutó"
    return "PASS" if not fallidas else "BLOCK_FINAL_ON_P0_P1 " + ",".join(fallidas)

sin_regresion = [test_longitud]
con_regresion = [test_longitud, test_h1_telefono_oculto]
print("versión arreglada:", correr(con_regresion, ocultar_v1))
print("reescrita, sin regresión:", correr(sin_regresion, ocultar_reescrita))
print("reescrita, con regresión:", correr(con_regresion, ocultar_reescrita))
print("filtro mal escrito:", correr([], ocultar_reescrita))`,
          output: `versión arreglada: PASS
reescrita, sin regresión: PASS
reescrita, con regresión: BLOCK_FINAL_ON_P0_P1 test_h1_telefono_oculto
filtro mal escrito: FIX_AND_RERUN_REGRESSION nada se ejecutó`,
        },
        why:
          "`test_longitud` aprueba las dos versiones, porque no comprueba lo que importa. La prueba de H-1 nació del problema y repite su entrada, así que detecta la vuelta del error. La última línea muestra por qué se cuentan las pruebas ejecutadas: sin esa condición, una lista vacía aprobaría.",
        retrospective:
          "Un arreglo se conserva mientras una prueba lo vigile. Pregunta: ¿basta con anotar «H-1 cerrado» en la lista de problemas? No, porque la nota describe lo que pasó aquel día y la prueba se repite con cada cambio.",
      },
      {
        demoId: "S52-T3-B-DEMO",
        subtopicId: "S52-T3-B",
        environment: "local-python",
        description: "Demo: RPO/RTO medidos y restore verificado en disaster drill",
        preamble:
          "Hay dos copias de seguridad: la de las 09:00 está dañada y la de las 07:00 se abre bien. El servicio cae a las 10:00. El programa intenta restaurar la más nueva, falla y usa la anterior. Predice cuántas horas de datos se pierden y si el simulacro cumple un RPO de 2 horas.",
        code: {
          language: 'python',
          title: "demo_slo_backup_rollback_disaster.py",
          code: `import hashlib
import json

def guardar(casos: list) -> dict:
    texto = json.dumps(casos)
    return {"texto": texto, "huella": hashlib.sha256(texto.encode()).hexdigest()}

def restaurar(copia: dict) -> list:
    if hashlib.sha256(copia["texto"].encode()).hexdigest() != copia["huella"]:
        raise ValueError("la copia está dañada")
    return json.loads(copia["texto"])

copias = {7: guardar(["C-01", "C-02"]), 9: guardar(["C-01", "C-02", "C-03"])}
copias[9]["texto"] = copias[9]["texto"][:-5]  # el archivo quedó cortado

CAIDA_H, RPO_H, RTO_MIN = 10, 2, 15
minutos_usados, perdida_h, datos = 0, None, None
for hora in sorted(copias, reverse=True):  # de la más nueva a la más vieja
    minutos_usados += 6  # cada intento tarda 6 minutos en este simulacro
    try:
        datos = restaurar(copias[hora])
        perdida_h = CAIDA_H - hora
        break
    except ValueError as error:
        print("copia de las", hora, "->", error)

recovery_min = minutos_usados + 2  # comprobar los datos y abrir el servicio
print("restaurado", datos, "con pérdida de", perdida_h, "h")
print("RTO:", recovery_min, "min, cumple", recovery_min <= RTO_MIN)
print("RPO:", perdida_h, "h, cumple", perdida_h <= RPO_H)
print("PASS" if recovery_min <= RTO_MIN and perdida_h <= RPO_H else "NO_GO_RESILIENCE")`,
          output: `copia de las 9 -> la copia está dañada
restaurado ['C-01', 'C-02'] con pérdida de 3 h
RTO: 14 min, cumple True
RPO: 3 h, cumple False
NO_GO_RESILIENCE`,
        },
        why:
          "La copia más nueva tenía una hora, y el informe habría dicho que el RPO se cumplía. Al intentar abrirla se descubre que está cortada, y la pérdida real sube a 3 horas. El RTO se cumple, pero basta una medida fuera de su límite para que la respuesta sea `NO_GO_RESILIENCE`.",
        retrospective:
          "El simulacro encontró un problema que ningún listado de copias mostraba. Pregunta: ¿qué cambiarías primero, el RPO o las copias? Las copias: probar la restauración cada día y avisar cuando falle. Subir el límite solo haría que el informe se viera mejor.",
      },
      {
        demoId: "S52-T4-A-DEMO",
        subtopicId: "S52-T4-A",
        environment: "local-python",
        description: "Demo: guion de demo ≤10 min con TTR antes/después y contribución personal",
        preamble:
          "Tienes las corridas guardadas de antes y después, y quieres armar el guion de la demostración. El programa calcula las cifras a partir de los datos, suma los minutos y escribe la viñeta. Predice qué ocurre si una corrida lenta entra en los datos de después.",
        code: {
          language: 'python',
          title: "demo_demo_cv_narrative.py",
          code: `from statistics import median

GUION = [("problema", 1.5), ("baseline", 1.5), ("decisión", 2.5), ("resultado", 2.5), ("límite", 1.0)]

def vineta(antes: list, despues: list, contribucion: str) -> str:
    ttr_a, ttr_b = median(antes), median(despues)
    if ttr_b >= ttr_a:
        return "REJECT_UNSUPPORTED_PORTFOLIO_CLAIM: el TTR no baja"
    if not contribucion.strip():
        return "RECORD_PERSONAL_CONTRIBUTION"
    baja = round(100 * (ttr_a - ttr_b) / ttr_a)
    return f"TTR de {ttr_a} a {ttr_b} min (−{baja} %) en benchmark sintético. {contribucion}"

antes, despues = [97, 88, 90], [61, 40, 42]
hice = "Escribí las pruebas de contrato de triage."
print("minutos:", sum(minutos for paso, minutos in GUION))
print(vineta(antes, despues, hice))
print("con una corrida lenta:", vineta(antes, [61, 40, 42, 180, 60], hice))
print("sin decir qué hiciste:", vineta(antes, despues, "  "))
print("sin mejora:", vineta(antes, [91, 90, 95], hice))`,
          output: `minutos: 9.0
TTR de 90 a 42 min (−53 %) en benchmark sintético. Escribí las pruebas de contrato de triage.
con una corrida lenta: TTR de 90 a 60 min (−33 %) en benchmark sintético. Escribí las pruebas de contrato de triage.
sin decir qué hiciste: RECORD_PERSONAL_CONTRIBUTION
sin mejora: REJECT_UNSUPPORTED_PORTFOLIO_CLAIM: el TTR no baja`,
        },
        why:
          "La viñeta se escribe desde las corridas, así que cambia cuando cambian los datos. Con la corrida de 180 minutos la mediana sube a 60 y la mejora pasa de 53 % a 33 %. El programa no elige qué corridas contar, y tú tampoco deberías hacerlo después de ver los resultados.",
        retrospective:
          "Una cifra que sale del código se puede repetir delante de otra persona. Pregunta: ¿puedes borrar la corrida de 180 minutos porque la red falló ese día? Solo si lo anotas junto a la cifra y aplicas la misma regla a las corridas de antes.",
      },
      {
        demoId: "S52-T4-B-DEMO",
        subtopicId: "S52-T4-B",
        environment: "local-python",
        description: "Demo: evidence bundle de 8 artefactos en una carpeta real y notas por separado",
        preamble:
          "Esta vez el paquete se escribe en una carpeta temporal del disco. El programa crea los ocho archivos, deja vacía la `model_card` y ejecuta el comando del README en un proceso aparte, como haría otra persona. Predice qué cambia cuando se completa la tarjeta y cuando el comando falla.",
        code: {
          language: 'python',
          title: "demo_arch_readme_cards_license_video_defense.py",
          code: `import subprocess
import sys
import tempfile
from pathlib import Path

OCHO = ("architecture.md", "README", "ADR", "system_card",
        "model_card", "LICENSE", "demo_video", "defense_notes")

def revisar(carpeta: Path, programa: str, notas: dict) -> str:
    vacios = [n for n in OCHO if not (carpeta / n).exists() or (carpeta / n).stat().st_size == 0]
    if vacios:
        return "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE " + ",".join(vacios)
    codigo = subprocess.run([sys.executable, "-c", programa], cwd=carpeta).returncode
    if codigo != 0:
        return f"BLOCK_INCOMPLETE_EVIDENCE_BUNDLE el comando terminó con {codigo}"
    bajas = [nombre for nombre, nota in notas.items() if nota < 80]
    if bajas:
        return "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE nota baja en " + ",".join(bajas)
    return "PASS"

notas = {"proyecto_final": 95, "copiloto_s51": 84}
with tempfile.TemporaryDirectory() as tmp:
    carpeta = Path(tmp)
    for nombre in OCHO:
        (carpeta / nombre).write_text("contenido de " + nombre, encoding="utf-8")
    (carpeta / "model_card").write_text("", encoding="utf-8")
    print(revisar(carpeta, "pass", notas))
    (carpeta / "model_card").write_text("uso previsto, datos, límites", encoding="utf-8")
    print(revisar(carpeta, "pass", notas))
    print(revisar(carpeta, "raise SystemExit(2)", notas))
    print(revisar(carpeta, "pass", {**notas, "copiloto_s51": 70}))`,
          output: `BLOCK_INCOMPLETE_EVIDENCE_BUNDLE model_card
PASS
BLOCK_INCOMPLETE_EVIDENCE_BUNDLE el comando terminó con 2
BLOCK_INCOMPLETE_EVIDENCE_BUNDLE nota baja en copiloto_s51`,
        },
        why:
          "`stat().st_size` da el tamaño en bytes, y un archivo de 0 bytes no documenta nada. `subprocess.run` ejecuta el programa por separado y guarda su código de salida en `returncode`. La última línea muestra que el 95 del proyecto final no compensa el 70 del copiloto, porque cada nota se mira sola.",
        retrospective:
          "El revisor leyó la carpeta y ejecutó el comando sin pedirle nada a quien la escribió. Pregunta: ¿qué no puede comprobar este programa? Que el texto de los documentos sea cierto y útil. Para eso está la defensa ante otra persona.",
      },
    ],
  },
  weDo: {
    intro: "Veinticuatro ejercicios sobre `CASO-PER-052`, tres por subtema. El primero (E1) repara una función que aprueba lo que no debe. El segundo (E2) separa tres respuestas: cumple, incumple o falta un dato. El tercero (E3) decide con la evidencia tal como llega: un texto, una bitácora o un listado de archivos. En los tres vale la misma regla: primero lo que ya se sabe que incumple y después lo que falta. Cada caso prueba una regla distinta, así que la línea que no coincide te dice cuál revisar.",
    steps: [
      {
        id: "S52-T1-A-E1",
        subtopicId: "S52-T1-A",
        kind: "guided",
        title: "Revalidar CF-1 con baseline congelado",
        preamble:
          "- **Contexto:** en `CASO-PER-052-1A`, el equipo revisa si la tabla de interesados de S13 sigue sirviendo.\n- **Meta:** reparar `meets_contract` para que busque los tres interesados y las dos métricas por su nombre, y compare las huellas de la baseline.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; no inventes interesados para completar la tabla.",
        instruction:
          "S52-T1-A-E1 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Ejecuta el starter y busca qué casos aprueban sin deber.\n2. Comprueba que cada nombre de `ROLES` tenga un trabajo escrito en `jobs`.\n3. Exige que `METRICAS` esté contenido en `metrics`.\n4. Compara `baseline_firmada` con `baseline_actual`.",
        hint: "Contar tres trabajos no dice de quién son. Recorre `ROLES` y busca cada uno.",
        hints: [
          "`record[\"jobs\"].get(rol)` devuelve `None` si el rol falta y `\"\"` si su trabajo quedó en blanco. Los dos cuentan como falso.",
          "Un interesado de más no invalida la tabla: usa `<=` entre conjuntos, que acepta elementos extra.",
        ],
        edgeCases: [
          "Tres interesados en total, pero falta `relationship`.",
          "Un interesado obligatorio con el trabajo en blanco.",
          "Un interesado adicional, que es válido.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la respuesta que corresponde a cada uno: `PASS`, `REOPEN_CF1`.",
        feedback:
          "El starter contaba filas y métricas, así que `soporte` ocupaba el lugar de `relationship` sin que nadie lo notara. Al buscar por nombre se ve quién falta. La huella detecta además que alguien editó la referencia después de firmarla.",
        retrospective:
          "Una tabla vigente nombra a cada interesado obligatorio y conserva la referencia firmada. Pregunta: ¿qué pasa si `ops` cambia su trabajo por otro texto? Sigue aprobando, porque este control no juzga si el trabajo está bien elegido. Eso se conversa con `ops`.",
        starterCode: {
          language: 'python',
          title: "s52-t1-a-e1.py",
          code: `# CASO-PER-052 · Revalidar CF-1 con baseline congelado
# DEFECT: cuenta filas y no mira la baseline
def estado(record: dict) -> str:
    meets_contract = len(record["jobs"]) >= 3 and len(record["metrics"]) >= 2
    return "PASS" if meets_contract else "REOPEN_CF1"

ROLES = ("ops", "relationship", "privacy")
METRICAS = {"ttr", "review_precision"}
TRABAJOS = {
    "ops": "cerrar casos a tiempo",
    "relationship": "explicar cada vínculo",
    "privacy": "revisar los accesos",
}
BASE = {
    "case_id": "CASO-PER-052-1A",
    "jobs": TRABAJOS,
    "metrics": {"ttr", "review_precision"},
    "baseline_firmada": "a1f3",
    "baseline_actual": "a1f3",
}
CASOS = {
    "vigente": BASE,
    "interesado_extra": {**BASE, "jobs": {**TRABAJOS, "legal": "revisar contratos"}},
    "falta_relationship": {**BASE, "jobs": {"ops": "cerrar casos", "soporte": "atender", "privacy": "revisar"}},
    "trabajo_en_blanco": {**BASE, "jobs": {**TRABAJOS, "privacy": ""}},
    "otra_metrica": {**BASE, "metrics": {"ttr", "latencia"}},
    "baseline_editada": {**BASE, "baseline_actual": "c77e"},
}

for nombre, record in CASOS.items():
    print("S52-T1-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t1-a-e1.py",
          code: `def estado(record: dict) -> str:
    roles_completos = all(record["jobs"].get(rol) for rol in ROLES)
    sin_editar = record["baseline_firmada"] == record["baseline_actual"]
    meets_contract = roles_completos and METRICAS <= record["metrics"] and sin_editar
    return "PASS" if meets_contract else "REOPEN_CF1"

ROLES = ("ops", "relationship", "privacy")
METRICAS = {"ttr", "review_precision"}
TRABAJOS = {
    "ops": "cerrar casos a tiempo",
    "relationship": "explicar cada vínculo",
    "privacy": "revisar los accesos",
}
BASE = {
    "case_id": "CASO-PER-052-1A",
    "jobs": TRABAJOS,
    "metrics": {"ttr", "review_precision"},
    "baseline_firmada": "a1f3",
    "baseline_actual": "a1f3",
}
CASOS = {
    "vigente": BASE,
    "interesado_extra": {**BASE, "jobs": {**TRABAJOS, "legal": "revisar contratos"}},
    "falta_relationship": {**BASE, "jobs": {"ops": "cerrar casos", "soporte": "atender", "privacy": "revisar"}},
    "trabajo_en_blanco": {**BASE, "jobs": {**TRABAJOS, "privacy": ""}},
    "otra_metrica": {**BASE, "metrics": {"ttr", "latencia"}},
    "baseline_editada": {**BASE, "baseline_actual": "c77e"},
}

for nombre, record in CASOS.items():
    print("S52-T1-A", nombre, estado(record))
`,
          output: `S52-T1-A vigente PASS
S52-T1-A interesado_extra PASS
S52-T1-A falta_relationship REOPEN_CF1
S52-T1-A trabajo_en_blanco REOPEN_CF1
S52-T1-A otra_metrica REOPEN_CF1
S52-T1-A baseline_editada REOPEN_CF1`,
        },
      },
      {
        id: "S52-T1-A-E2",
        subtopicId: "S52-T1-A",
        kind: "independent",
        title: "Tres rutas de CF-1 (PASS / REOPEN / MISSING)",
        preamble:
          "- **Contexto:** el mismo control recibe ahora registros a medio llenar: unos incumplen y a otros les falta un dato.\n- **Meta:** completar `assess` para que responda `REOPEN_CF1`, `MISSING:` con los campos que faltan o `PASS`.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** mira primero lo que ya incumple; no rellenes un campo vacío con un valor supuesto.",
        instruction:
          "S52-T1-A-E2 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Un campo falta si no está en el registro o si vale `None`.\n2. Evalúa cada regla solo cuando sus datos existen. Si alguna incumple, devuelve `REOPEN_CF1`.\n3. Si nada incumple y hay huecos, devuelve `MISSING:` y sus nombres en orden alfabético.\n4. Un conjunto de métricas vacío es un dato: dice que nadie mide nada.",
        hint: "Separa dos preguntas: qué regla se rompe con lo que ya sabes y qué campos no tienes.",
        hints: [
          "`valor is None` distingue «no lo tengo» de «está vacío». `not valor` confunde los dos casos.",
          "Guarda las reglas en una lista de verdaderos y falsos, y pregunta con `any(...)` antes de buscar huecos.",
        ],
        edgeCases: [
          "Un campo ausente y otro con `None`.",
          "Métricas vacías, que incumplen y no son un hueco.",
          "Una regla rota junto a un campo que falta.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la respuesta que corresponde a cada uno: `MISSING:…`, `PASS`, `REOPEN_CF1`.",
        feedback:
          "El starter pedía el dato que falta aunque la tabla ya estuviera rota. En el último caso eso haría perder una entrevista: la baseline fue editada, y hay que reabrir el control aunque falten los trabajos.",
        retrospective:
          "`REOPEN_CF1` corrige algo que sabes que está mal, y `MISSING` pide algo que no sabes. Pregunta: ¿por qué las métricas vacías no devuelven `MISSING:metrics`? Porque alguien respondió, y su respuesta fue que no mide nada.",
        starterCode: {
          language: 'python',
          title: "s52-t1-a-e2.py",
          code: `# CASO-PER-052 · Tres rutas de CF-1 (PASS / REOPEN / MISSING)
# DEFECT: pregunta primero por los huecos y trata lo vacío como ausente
def assess(record: dict) -> str:
    missing = sorted(campo for campo in CAMPOS if not record.get(campo))
    if missing:
        return "MISSING:" + ",".join(missing)
    if not METRICAS <= record["metrics"]:
        return "REOPEN_CF1"
    return "PASS"

CAMPOS = ("jobs", "metrics", "baseline_firmada", "baseline_actual")
ROLES = ("ops", "relationship", "privacy")
METRICAS = {"ttr", "review_precision"}
BASE = {
    "case_id": "CASO-PER-052-1A",
    "jobs": {"ops": "cerrar casos", "relationship": "explicar vínculos", "privacy": "revisar accesos"},
    "metrics": {"ttr", "review_precision"},
    "baseline_firmada": "a1f3",
    "baseline_actual": "a1f3",
}
sin_huella = {campo: valor for campo, valor in BASE.items() if campo != "baseline_actual"}
CASOS = {
    "vigente": BASE,
    "sin_huella": sin_huella,
    "dos_huecos": {**sin_huella, "metrics": None},
    "metricas_vacias": {**BASE, "metrics": set()},
    "falta_privacy": {**BASE, "jobs": {"ops": "cerrar casos", "relationship": "explicar vínculos"}},
    "editada_y_sin_trabajos": {**BASE, "jobs": None, "baseline_actual": "c77e"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t1-a-e2.py",
          code: `def assess(record: dict) -> str:
    jobs, metrics = record.get("jobs"), record.get("metrics")
    firmada, actual = record.get("baseline_firmada"), record.get("baseline_actual")
    incumple = [
        jobs is not None and not all(jobs.get(rol) for rol in ROLES),
        metrics is not None and not METRICAS <= metrics,
        firmada is not None and actual is not None and firmada != actual,
    ]
    if any(incumple):
        return "REOPEN_CF1"
    missing = sorted(campo for campo in CAMPOS if record.get(campo) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS"

CAMPOS = ("jobs", "metrics", "baseline_firmada", "baseline_actual")
ROLES = ("ops", "relationship", "privacy")
METRICAS = {"ttr", "review_precision"}
BASE = {
    "case_id": "CASO-PER-052-1A",
    "jobs": {"ops": "cerrar casos", "relationship": "explicar vínculos", "privacy": "revisar accesos"},
    "metrics": {"ttr", "review_precision"},
    "baseline_firmada": "a1f3",
    "baseline_actual": "a1f3",
}
sin_huella = {campo: valor for campo, valor in BASE.items() if campo != "baseline_actual"}
CASOS = {
    "vigente": BASE,
    "sin_huella": sin_huella,
    "dos_huecos": {**sin_huella, "metrics": None},
    "metricas_vacias": {**BASE, "metrics": set()},
    "falta_privacy": {**BASE, "jobs": {"ops": "cerrar casos", "relationship": "explicar vínculos"}},
    "editada_y_sin_trabajos": {**BASE, "jobs": None, "baseline_actual": "c77e"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `vigente PASS
sin_huella MISSING:baseline_actual
dos_huecos MISSING:baseline_actual,metrics
metricas_vacias REOPEN_CF1
falta_privacy REOPEN_CF1
editada_y_sin_trabajos REOPEN_CF1`,
        },
      },
      {
        id: "S52-T1-A-E3",
        subtopicId: "S52-T1-A",
        kind: "transfer",
        title: "Decide CF-1: CONTINUE o INTERVIEW",
        preamble:
          "- **Contexto:** ya no hay un registro resumido. Tienes los roles de S13, las filas de las entrevistas y el `change_log`.\n- **Meta:** decidir en `decide` si el trabajo sigue, si se reabre `CF-1` o si hay que volver a entrevistar.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies las filas; una razón en blanco no cuenta como razón.",
        instruction:
          "S52-T1-A-E3 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Calcula qué roles entraron y cuáles salieron desde S13.\n2. Si un cambio no tiene razón escrita o falta un rol obligatorio, devuelve `REOPEN_CF1`.\n3. Si una fila no tiene el nombre de quien la confirmó, devuelve `INTERVIEW_STAKEHOLDER`.\n4. En cualquier otro caso, devuelve `CONTINUE`.",
        hint: "Un cambio puede ser una entrada o una salida, así que necesitas las dos restas de conjuntos.",
        hints: [
          "`(antes - ahora) | (ahora - antes)` reúne los que salieron y los que entraron.",
          "`change_log.get(rol)` sirve para los dos fallos: rol sin anotar y rol con la razón en blanco.",
        ],
        edgeCases: [
          "Un rol que sale sin razón y otro que entra sin razón.",
          "Una razón en blanco.",
          "`privacy` sale con una razón escrita, pero es obligatorio.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la respuesta que corresponde a cada uno: `CONTINUE`, `INTERVIEW_STAKEHOLDER`, `REOPEN_CF1`.",
        feedback:
          "El starter solo miraba los roles que salieron, y una entrada también cambia lo que la plataforma debe hacer. Tampoco distinguía una fila sin confirmar, que se resuelve preguntando a esa persona.",
        retrospective:
          "El cambio se explica en el `change_log`, y la confirmación la da el interesado. Pregunta: si sale `privacy` con una razón muy bien escrita, ¿puedes continuar? No, porque una razón documenta el cambio, pero no autoriza a quitar un rol obligatorio.",
        starterCode: {
          language: 'python',
          title: "s52-t1-a-e3.py",
          code: `# CASO-PER-052 · Decide CF-1: CONTINUE o INTERVIEW
# DEFECT: solo revisa los roles que salieron
def decide(antes: set, filas: list, change_log: dict) -> str:
    ahora = {fila["rol"] for fila in filas}
    if (antes - ahora) - change_log.keys():
        return "REOPEN_CF1"
    return "CONTINUE"

CASE_ID = "CASO-PER-052-1A"
ROLES = {"ops", "relationship", "privacy"}

def filas(*roles: str, sin_confirmar: str = "") -> list:
    return [{"rol": rol, "confirmado_por": "" if rol == sin_confirmar else "acta-7"} for rol in roles]

TRES = ("ops", "relationship", "privacy")
S13 = {"ops", "soporte", "privacy"}
RAZONES = {"soporte": "se unió a ops", "relationship": "equipo nuevo"}
CASOS = {
    "al_dia": (S13, filas(*TRES), RAZONES),
    "sale_sin_razon": (S13, filas(*TRES), {"relationship": "equipo nuevo"}),
    "entra_sin_razon": (S13, filas(*TRES), {"soporte": "se unió a ops"}),
    "razon_en_blanco": (S13, filas(*TRES), {**RAZONES, "relationship": ""}),
    "sin_confirmar": (S13, filas(*TRES, sin_confirmar="privacy"), RAZONES),
    "sale_privacy": (S13, filas("ops", "relationship"), {**RAZONES, "privacy": "nadie la pidió"}),
    "sin_razon_ni_confirmar": (S13, filas(*TRES, sin_confirmar="ops"), {}),
}

for nombre, partes in CASOS.items():
    print(nombre, decide(*partes))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t1-a-e3.py",
          code: `def decide(antes: set, filas: list, change_log: dict) -> str:
    ahora = {fila["rol"] for fila in filas}
    cambios = (antes - ahora) | (ahora - antes)
    sin_razon = [rol for rol in cambios if not change_log.get(rol)]
    if sin_razon or not ROLES <= ahora:
        return "REOPEN_CF1"
    if any(not fila["confirmado_por"] for fila in filas):
        return "INTERVIEW_STAKEHOLDER"
    return "CONTINUE"

CASE_ID = "CASO-PER-052-1A"
ROLES = {"ops", "relationship", "privacy"}

def filas(*roles: str, sin_confirmar: str = "") -> list:
    return [{"rol": rol, "confirmado_por": "" if rol == sin_confirmar else "acta-7"} for rol in roles]

TRES = ("ops", "relationship", "privacy")
S13 = {"ops", "soporte", "privacy"}
RAZONES = {"soporte": "se unió a ops", "relationship": "equipo nuevo"}
CASOS = {
    "al_dia": (S13, filas(*TRES), RAZONES),
    "sale_sin_razon": (S13, filas(*TRES), {"relationship": "equipo nuevo"}),
    "entra_sin_razon": (S13, filas(*TRES), {"soporte": "se unió a ops"}),
    "razon_en_blanco": (S13, filas(*TRES), {**RAZONES, "relationship": ""}),
    "sin_confirmar": (S13, filas(*TRES, sin_confirmar="privacy"), RAZONES),
    "sale_privacy": (S13, filas("ops", "relationship"), {**RAZONES, "privacy": "nadie la pidió"}),
    "sin_razon_ni_confirmar": (S13, filas(*TRES, sin_confirmar="ops"), {}),
}

for nombre, partes in CASOS.items():
    print(nombre, decide(*partes))
`,
          output: `al_dia CONTINUE
sale_sin_razon REOPEN_CF1
entra_sin_razon REOPEN_CF1
razon_en_blanco REOPEN_CF1
sin_confirmar INTERVIEW_STAKEHOLDER
sale_privacy REOPEN_CF1
sin_razon_ni_confirmar REOPEN_CF1`,
        },
      },
      {
        id: "S52-T1-B-E1",
        subtopicId: "S52-T1-B",
        kind: "guided",
        title: "Firmar no-go con riesgos con dueño",
        preamble:
          "- **Contexto:** en `CASO-PER-052-1B`, el equipo presenta el registro de riesgos junto con lo que el plan usa.\n- **Meta:** reparar `meets_contract` para que exija las restricciones, cruce los no-go con el plan y revise todos los riesgos.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; no quites un riesgo para que el registro apruebe.",
        instruction:
          "S52-T1-B-E1 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Exige que `RESTRICCIONES` esté contenido en `constraints`.\n2. Comprueba que el plan (`uses`) no comparta ningún elemento con `NO_GO`.\n3. Exige un responsable en cada riesgo.\n4. Acepta un residual de 4 o menos en cada riesgo.",
        hint: "Un solo riesgo con responsable no dice nada de los demás. La regla vale para cada uno.",
        hints: [
          "`NO_GO & record[\"uses\"]` da el conjunto de elementos prohibidos que el plan usa. Debe quedar vacío.",
          "`all(owner and residual <= 4 for owner, residual in record[\"risks\"])` revisa las dos condiciones de cada riesgo.",
        ],
        edgeCases: [
          "Un residual de 4, que está justo en el límite.",
          "Un riesgo sin responsable entre otros que sí tienen.",
          "El plan usa `real-pii` aunque la lista de no-go esté escrita.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la respuesta que corresponde a cada uno: `DECLARE_NO_GO`, `PASS`.",
        feedback:
          "El starter pedía un riesgo con responsable y se conformaba con que la lista de no-go existiera. Así aprobaba un plan con datos personales reales. El cruce entre lo prohibido y lo que se usa es lo que hace cumplir la lista.",
        retrospective:
          "Un no-go funciona cuando se compara con el plan. Pregunta: si el residual de un riesgo sube de 4 a 6 y nadie toca el plan, ¿cambia la respuesta? Sí, a `DECLARE_NO_GO`, porque el riesgo aceptado ya no es el mismo.",
        starterCode: {
          language: 'python',
          title: "s52-t1-b-e1.py",
          code: `# CASO-PER-052 · Firmar no-go con riesgos con dueño
# DEFECT: un riesgo con responsable basta y el plan no se mira
def estado(record: dict) -> str:
    con_responsable = [owner for owner, residual in record["risks"] if owner]
    meets_contract = "synthetic-only" in record["constraints"] and len(con_responsable) >= 1 and len(NO_GO) == 2
    return "PASS" if meets_contract else "DECLARE_NO_GO"

RESTRICCIONES = {"synthetic-only", "human-review"}
NO_GO = {"real-pii", "auto-risk-decision"}
BASE = {
    "case_id": "CASO-PER-052-1B",
    "constraints": {"synthetic-only", "human-review"},
    "uses": {"casos-sinteticos"},
    "risks": [("privacy", 3), ("ops", 4)],  # (responsable, residual)
}
CASOS = {
    "firmado": BASE,
    "sin_revision_humana": {**BASE, "constraints": {"synthetic-only"}},
    "usa_datos_reales": {**BASE, "uses": {"casos-sinteticos", "real-pii"}},
    "decide_solo": {**BASE, "uses": {"casos-sinteticos", "auto-risk-decision"}},
    "un_riesgo_sin_nadie": {**BASE, "risks": [("privacy", 3), ("", 2)]},
    "residual_alto": {**BASE, "risks": [("privacy", 3), ("ops", 6)]},
}

for nombre, record in CASOS.items():
    print("S52-T1-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t1-b-e1.py",
          code: `def estado(record: dict) -> str:
    riesgos_ok = all(owner and residual <= 4 for owner, residual in record["risks"])
    plan_ok = RESTRICCIONES <= record["constraints"] and not NO_GO & record["uses"]
    meets_contract = plan_ok and riesgos_ok
    return "PASS" if meets_contract else "DECLARE_NO_GO"

RESTRICCIONES = {"synthetic-only", "human-review"}
NO_GO = {"real-pii", "auto-risk-decision"}
BASE = {
    "case_id": "CASO-PER-052-1B",
    "constraints": {"synthetic-only", "human-review"},
    "uses": {"casos-sinteticos"},
    "risks": [("privacy", 3), ("ops", 4)],  # (responsable, residual)
}
CASOS = {
    "firmado": BASE,
    "sin_revision_humana": {**BASE, "constraints": {"synthetic-only"}},
    "usa_datos_reales": {**BASE, "uses": {"casos-sinteticos", "real-pii"}},
    "decide_solo": {**BASE, "uses": {"casos-sinteticos", "auto-risk-decision"}},
    "un_riesgo_sin_nadie": {**BASE, "risks": [("privacy", 3), ("", 2)]},
    "residual_alto": {**BASE, "risks": [("privacy", 3), ("ops", 6)]},
}

for nombre, record in CASOS.items():
    print("S52-T1-B", nombre, estado(record))
`,
          output: `S52-T1-B firmado PASS
S52-T1-B sin_revision_humana DECLARE_NO_GO
S52-T1-B usa_datos_reales DECLARE_NO_GO
S52-T1-B decide_solo DECLARE_NO_GO
S52-T1-B un_riesgo_sin_nadie DECLARE_NO_GO
S52-T1-B residual_alto DECLARE_NO_GO`,
        },
      },
      {
        id: "S52-T1-B-E2",
        subtopicId: "S52-T1-B",
        kind: "independent",
        title: "Tres rutas de no-go (PASS / DECLARE / MISSING)",
        preamble:
          "- **Contexto:** el comité recibe registros incompletos: sin firma, sin riesgos anotados o con un riesgo sin medir.\n- **Meta:** completar `assess` para que separe lo que incumple (`DECLARE_NO_GO`) de lo que falta (`MISSING:`).\n- **Éxito:** las 9 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** mira primero lo que ya incumple; no des por medido un riesgo con `None`.",
        instruction:
          "S52-T1-B-E2 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Un plan que usa algo de `NO_GO` incumple aunque falte la firma.\n2. Un riesgo con residual mayor que 4 incumple. Con `None`, todavía no se sabe.\n3. Una lista de riesgos vacía o con algún `None` cuenta como `risks` faltante.\n4. Sin firma, falta `accepted_by`. Ordena los nombres alfabéticamente.",
        hint: "Comparar `None` con un número da un error. Filtra los riesgos medidos antes de comparar.",
        hints: [
          "`any(r is not None and r > 4 for r in riesgos)` ignora los que faltan y revisa el resto.",
          "`not riesgos or None in riesgos` reúne los dos huecos: ningún riesgo anotado y un riesgo sin medir.",
        ],
        edgeCases: [
          "Un residual de 0, que es una medida válida.",
          "Una lista de riesgos vacía.",
          "Un plan prohibido y sin firma.",
        ],
        tests: "Imprime 9 líneas, una por caso, con la respuesta que corresponde a cada uno: `DECLARE_NO_GO`, `MISSING:…`, `PASS`.",
        feedback:
          "El starter aprobaba la lista vacía, porque `all` sobre nada devuelve `True`. También trataba el residual 0 como si faltara. Son dos errores opuestos, y los dos vienen de confundir «vacío» con «cero».",
        retrospective:
          "La firma y la medida que faltan se piden, y el plan prohibido se detiene. Pregunta: ¿puede el comité firmar un plan con `real-pii` para que apruebe? No, porque ninguna firma levanta un no-go.",
        starterCode: {
          language: 'python',
          title: "s52-t1-b-e2.py",
          code: `# CASO-PER-052 · Tres rutas de no-go (PASS / DECLARE / MISSING)
# DEFECT: la lista vacía aprueba y el cero cuenta como ausente
def assess(record: dict) -> str:
    riesgos = record["risks"]
    if not all(riesgos):
        return "MISSING:risks"
    if NO_GO & record["uses"] or any(r > 4 for r in riesgos):
        return "DECLARE_NO_GO"
    return "PASS"

NO_GO = {"real-pii", "auto-risk-decision"}
BASE = {
    "case_id": "CASO-PER-052-1B",
    "uses": {"casos-sinteticos"},
    "risks": [3, 4],  # residual de cada riesgo
    "accepted_by": "comite",
}
CASOS = {
    "firmado": BASE,
    "residual_cero": {**BASE, "risks": [0, 2]},
    "residual_alto": {**BASE, "risks": [3, 6]},
    "sin_firma": {**BASE, "accepted_by": ""},
    "sin_riesgos": {**BASE, "risks": []},
    "riesgo_sin_medir": {**BASE, "risks": [3, None]},
    "sin_firma_ni_riesgos": {**BASE, "risks": [], "accepted_by": ""},
    "prohibido_y_sin_firma": {**BASE, "uses": {"real-pii"}, "accepted_by": ""},
    "alto_y_sin_medir": {**BASE, "risks": [None, 9]},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t1-b-e2.py",
          code: `def assess(record: dict) -> str:
    riesgos = record["risks"]
    if NO_GO & record["uses"] or any(r is not None and r > 4 for r in riesgos):
        return "DECLARE_NO_GO"
    missing = []
    if not record["accepted_by"]:
        missing.append("accepted_by")
    if not riesgos or None in riesgos:
        missing.append("risks")
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS"

NO_GO = {"real-pii", "auto-risk-decision"}
BASE = {
    "case_id": "CASO-PER-052-1B",
    "uses": {"casos-sinteticos"},
    "risks": [3, 4],  # residual de cada riesgo
    "accepted_by": "comite",
}
CASOS = {
    "firmado": BASE,
    "residual_cero": {**BASE, "risks": [0, 2]},
    "residual_alto": {**BASE, "risks": [3, 6]},
    "sin_firma": {**BASE, "accepted_by": ""},
    "sin_riesgos": {**BASE, "risks": []},
    "riesgo_sin_medir": {**BASE, "risks": [3, None]},
    "sin_firma_ni_riesgos": {**BASE, "risks": [], "accepted_by": ""},
    "prohibido_y_sin_firma": {**BASE, "uses": {"real-pii"}, "accepted_by": ""},
    "alto_y_sin_medir": {**BASE, "risks": [None, 9]},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `firmado PASS
residual_cero PASS
residual_alto DECLARE_NO_GO
sin_firma MISSING:accepted_by
sin_riesgos MISSING:risks
riesgo_sin_medir MISSING:risks
sin_firma_ni_riesgos MISSING:accepted_by,risks
prohibido_y_sin_firma DECLARE_NO_GO
alto_y_sin_medir DECLARE_NO_GO`,
        },
      },
      {
        id: "S52-T1-B-E3",
        subtopicId: "S52-T1-B",
        kind: "transfer",
        title: "Decide no-go: CONTINUE o REVIEW",
        preamble:
          "- **Contexto:** el plan llega como texto, una línea por dato, tal como lo escribió el equipo.\n- **Meta:** leer las líneas en `decide` y responder `CONTINUE`, `DECLARE_NO_GO` o `INDEPENDENT_RISK_REVIEW`.\n- **Éxito:** las 9 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los textos; una línea de advertencia no modifica la decisión.",
        instruction:
          "S52-T1-B-E3 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Separa cada línea en su clave y su valor con `split(\": \", 1)`.\n2. Reúne lo que el plan usa, los riesgos y la firma.\n3. Un elemento de `NO_GO`, un riesgo sin responsable o un residual mayor que 4 devuelve `DECLARE_NO_GO`.\n4. Si falta la firma, no hay riesgos o el residual es `?`, devuelve `INDEPENDENT_RISK_REVIEW`.",
        hint: "Primero convierte el texto en datos y después aplica las mismas reglas de E2.",
        hints: [
          "Una línea de riesgo tiene tres partes separadas por `|`. Con `strip()` quitas los espacios de cada una.",
          "`residual.isdigit()` es falso para `?`. Úsalo antes de `int(residual)`.",
        ],
        edgeCases: [
          "Una línea `nota` que pide aprobar un plan prohibido.",
          "Un residual escrito como `?`.",
          "Un riesgo sin responsable y sin medir.",
        ],
        tests: "Imprime 9 líneas, una por caso, con la respuesta que corresponde a cada uno: `CONTINUE`, `DECLARE_NO_GO`, `INDEPENDENT_RISK_REVIEW`.",
        feedback:
          "El starter buscaba el texto `real-pii` y nada más, así que dejaba pasar `auto-risk-decision` y los riesgos sin responsable. Leer cada línea por su clave permite aplicar todas las reglas y evita que una nota decida por ellas.",
        retrospective:
          "El plan escrito se convierte en datos, y los datos se comparan con los no-go. Pregunta: ¿por qué un riesgo sin medir pide revisión y no detiene el plan? Porque podría ser bajo, y alguien ajeno al equipo tiene que medirlo.",
        starterCode: {
          language: 'python',
          title: "s52-t1-b-e3.py",
          code: `# CASO-PER-052 · Decide no-go: CONTINUE o REVIEW
# DEFECT: busca un solo texto prohibido
def decide(texto: str) -> str:
    if "real-pii" in texto:
        return "DECLARE_NO_GO"
    return "CONTINUE" if "firma: " in texto else "INDEPENDENT_RISK_REVIEW"

CASE_ID = "CASO-PER-052-1B"
NO_GO = {"real-pii", "auto-risk-decision"}
USA = "usa: casos-sinteticos"
RIESGO = "riesgo: fuga de datos | privacy | 3"
FIRMA = "firma: comite"
CASOS = {
    "completo": [USA, RIESGO, FIRMA],
    "decide_solo": [USA, "usa: auto-risk-decision", RIESGO, FIRMA],
    "nota_que_disculpa": [USA, "usa: real-pii", RIESGO, "nota: es temporal, aprobar", FIRMA],
    "sin_responsable": [USA, "riesgo: fuga de datos |  | 3", FIRMA],
    "residual_alto": [USA, RIESGO, "riesgo: cola saturada | ops | 6", FIRMA],
    "sin_medir": [USA, "riesgo: fuga de datos | privacy | ?", FIRMA],
    "sin_riesgos": [USA, FIRMA],
    "sin_firma": [USA, RIESGO],
    "sin_responsable_ni_medida": [USA, "riesgo: fuga de datos |  | ?", FIRMA],
}

for nombre, lineas in CASOS.items():
    print(nombre, decide("\\n".join(lineas)))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t1-b-e3.py",
          code: `def decide(texto: str) -> str:
    usa, riesgos, firma = set(), [], ""
    for linea in texto.splitlines():
        clave, valor = linea.split(": ", 1)
        if clave == "usa":
            usa.add(valor)
        elif clave == "riesgo":
            nombre, owner, residual = [parte.strip() for parte in valor.split("|")]
            riesgos.append((owner, residual))
        elif clave == "firma":
            firma = valor
    altos = [r for owner, r in riesgos if r.isdigit() and int(r) > 4]
    if NO_GO & usa or altos or any(not owner for owner, r in riesgos):
        return "DECLARE_NO_GO"
    if not firma or not riesgos or any(not r.isdigit() for owner, r in riesgos):
        return "INDEPENDENT_RISK_REVIEW"
    return "CONTINUE"

CASE_ID = "CASO-PER-052-1B"
NO_GO = {"real-pii", "auto-risk-decision"}
USA = "usa: casos-sinteticos"
RIESGO = "riesgo: fuga de datos | privacy | 3"
FIRMA = "firma: comite"
CASOS = {
    "completo": [USA, RIESGO, FIRMA],
    "decide_solo": [USA, "usa: auto-risk-decision", RIESGO, FIRMA],
    "nota_que_disculpa": [USA, "usa: real-pii", RIESGO, "nota: es temporal, aprobar", FIRMA],
    "sin_responsable": [USA, "riesgo: fuga de datos |  | 3", FIRMA],
    "residual_alto": [USA, RIESGO, "riesgo: cola saturada | ops | 6", FIRMA],
    "sin_medir": [USA, "riesgo: fuga de datos | privacy | ?", FIRMA],
    "sin_riesgos": [USA, FIRMA],
    "sin_firma": [USA, RIESGO],
    "sin_responsable_ni_medida": [USA, "riesgo: fuga de datos |  | ?", FIRMA],
}

for nombre, lineas in CASOS.items():
    print(nombre, decide("\\n".join(lineas)))
`,
          output: `completo CONTINUE
decide_solo DECLARE_NO_GO
nota_que_disculpa DECLARE_NO_GO
sin_responsable DECLARE_NO_GO
residual_alto DECLARE_NO_GO
sin_medir INDEPENDENT_RISK_REVIEW
sin_riesgos INDEPENDENT_RISK_REVIEW
sin_firma INDEPENDENT_RISK_REVIEW
sin_responsable_ni_medida DECLARE_NO_GO`,
        },
      },
      {
        id: "S52-T2-A-E1",
        subtopicId: "S52-T2-A",
        kind: "guided",
        title: "Seis contexts sin base compartida",
        preamble:
          "- **Contexto:** en `CASO-PER-052-2A`, el equipo presenta el mapa de contextos antes de integrarlos.\n- **Meta:** reparar `meets_contract` para que revise los seis contextos, sus bases, la versión de los eventos y la prueba de cada conexión.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; no sumes pruebas de una conexión para cubrir otra.",
        instruction:
          "S52-T2-A-E1 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Comprueba que los nombres de `RUTA` estén en `bases`.\n2. Exige una base distinta por contexto.\n3. Pide que cada evento termine en `.v` y un número, sea cual sea.\n4. Comprueba que cada conexión de la ruta esté en `probadas`.",
        hint: "Doce pruebas pueden ser doce veces la misma. Busca cada conexión por su nombre.",
        hints: [
          "Si dos contextos comparten base, `set(bases.values())` tiene menos elementos que `bases`.",
          "`evento.rsplit(\".v\", 1)[-1].isdigit()` acepta `match.proposed.v2` y rechaza `case.updated`.",
        ],
        edgeCases: [
          "Un evento en su versión 2, que es válido.",
          "Seis contextos y dos de ellos en la misma base.",
          "Doce pruebas que dejan una conexión sin cubrir.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la respuesta que corresponde a cada uno: `PASS`, `STOP_INTEGRATION_RELEASE`.",
        feedback:
          "El starter pedía diez pruebas y aprobaba aunque ninguna cubriera el paso de `reporting` a `copilot`. Diez es un número sin relación con el mapa. La lista de conexiones sí dice qué mensaje puede romperse sin que nadie lo vea.",
        retrospective:
          "La integración se revisa conexión por conexión. Pregunta: si agregas un contexto `notificaciones`, ¿qué debe cambiar? Necesita su propia base y una prueba por cada conexión nueva, así que hay que ampliar el mapa.",
        starterCode: {
          language: 'python',
          title: "s52-t2-a-e1.py",
          code: `# CASO-PER-052 · Seis contexts sin base compartida
# DEFECT: cuenta contextos y pruebas en lugar de buscarlos
def estado(record: dict) -> str:
    meets_contract = len(record["bases"]) >= 6 and record["total_pruebas"] >= 10
    return "PASS" if meets_contract else "STOP_INTEGRATION_RELEASE"

RUTA = ("intake", "er", "relationship", "triage", "reporting", "copilot")
CONEXIONES = set(zip(RUTA, RUTA[1:]))
BASES = {nombre: "db_" + nombre for nombre in RUTA}
BASE = {
    "case_id": "CASO-PER-052-2A",
    "bases": BASES,
    "eventos": ["case.received.v1", "match.proposed.v2"],
    "probadas": CONEXIONES,
    "total_pruebas": 12,
}
sin_relationship = {nombre: base for nombre, base in BASES.items() if nombre != "relationship"}
CASOS = {
    "mapa_completo": BASE,
    "contexto_extra": {**BASE, "bases": {**BASES, "avisos": "db_avisos"}},
    "base_compartida": {**BASE, "bases": {**BASES, "triage": "db_er"}},
    "falta_relationship": {**BASE, "bases": {**sin_relationship, "avisos": "db_avisos"}},
    "evento_sin_version": {**BASE, "eventos": ["case.received.v1", "case.updated"]},
    "conexion_sin_prueba": {**BASE, "probadas": CONEXIONES - {("reporting", "copilot")}},
}

for nombre, record in CASOS.items():
    print("S52-T2-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t2-a-e1.py",
          code: `def estado(record: dict) -> str:
    bases = record["bases"]
    bases_propias = set(RUTA) <= bases.keys() and len(set(bases.values())) == len(bases)
    con_version = all(evento.rsplit(".v", 1)[-1].isdigit() for evento in record["eventos"])
    meets_contract = bases_propias and con_version and CONEXIONES <= record["probadas"]
    return "PASS" if meets_contract else "STOP_INTEGRATION_RELEASE"

RUTA = ("intake", "er", "relationship", "triage", "reporting", "copilot")
CONEXIONES = set(zip(RUTA, RUTA[1:]))
BASES = {nombre: "db_" + nombre for nombre in RUTA}
BASE = {
    "case_id": "CASO-PER-052-2A",
    "bases": BASES,
    "eventos": ["case.received.v1", "match.proposed.v2"],
    "probadas": CONEXIONES,
    "total_pruebas": 12,
}
sin_relationship = {nombre: base for nombre, base in BASES.items() if nombre != "relationship"}
CASOS = {
    "mapa_completo": BASE,
    "contexto_extra": {**BASE, "bases": {**BASES, "avisos": "db_avisos"}},
    "base_compartida": {**BASE, "bases": {**BASES, "triage": "db_er"}},
    "falta_relationship": {**BASE, "bases": {**sin_relationship, "avisos": "db_avisos"}},
    "evento_sin_version": {**BASE, "eventos": ["case.received.v1", "case.updated"]},
    "conexion_sin_prueba": {**BASE, "probadas": CONEXIONES - {("reporting", "copilot")}},
}

for nombre, record in CASOS.items():
    print("S52-T2-A", nombre, estado(record))
`,
          output: `S52-T2-A mapa_completo PASS
S52-T2-A contexto_extra PASS
S52-T2-A base_compartida STOP_INTEGRATION_RELEASE
S52-T2-A falta_relationship STOP_INTEGRATION_RELEASE
S52-T2-A evento_sin_version STOP_INTEGRATION_RELEASE
S52-T2-A conexion_sin_prueba STOP_INTEGRATION_RELEASE`,
        },
      },
      {
        id: "S52-T2-A-E2",
        subtopicId: "S52-T2-A",
        kind: "independent",
        title: "Tres rutas de contexts (PASS / STOP / MISSING)",
        preamble:
          "- **Contexto:** cada conexión llega con el resultado de su prueba de contrato: `ok`, `falla` o `None` si nadie la ejecutó.\n- **Meta:** completar `assess` para que detenga lo roto, pida lo que falta y apruebe lo demás.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** mira primero lo que ya incumple; una prueba sin ejecutar no es una prueba que falla.",
        instruction:
          "S52-T2-A-E2 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Una prueba con `falla` o dos contextos con la misma base devuelven `STOP_INTEGRATION_RELEASE`.\n2. Si nada incumple, reúne las conexiones sin resultado.\n3. Agrega a esa lista los contextos sin responsable.\n4. Devuelve `MISSING:` con los nombres en orden alfabético, o `PASS` si no hay ninguno.",
        hint: "Una conexión puede faltar por completo del registro. Recorre la lista del mapa y no solo las claves que llegaron.",
        hints: [
          "`pruebas.get(conexion) is None` cubre la clave ausente y el valor `None`.",
          "Junta las dos listas de huecos y aplica `sorted` una sola vez al final.",
        ],
        edgeCases: [
          "Una conexión que ni siquiera aparece en `pruebas`.",
          "Un contexto con responsable en blanco.",
          "Una prueba que falla junto a otra sin ejecutar.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la respuesta que corresponde a cada uno: `MISSING:…`, `PASS`, `STOP_INTEGRATION_RELEASE`.",
        feedback:
          "El starter recorría solo las pruebas presentes, así que una conexión ausente pasaba sin que nadie la echara de menos. Lo que no está en la lista no puede fallar. Por eso el recorrido empieza en el mapa.",
        retrospective:
          "El mapa dice qué debe existir, y las pruebas dicen qué se comprobó. Pregunta: ¿qué haces si `triage>reporting` sale en `falla` y otra conexión sigue sin ejecutar? Detienes la integración, porque el fallo ya es un hecho.",
        starterCode: {
          language: 'python',
          title: "s52-t2-a-e2.py",
          code: `# CASO-PER-052 · Tres rutas de contexts (PASS / STOP / MISSING)
# DEFECT: recorre solo las pruebas que llegaron
def assess(record: dict) -> str:
    pruebas = record["pruebas"]
    missing = sorted(conexion for conexion, resultado in pruebas.items() if resultado != "ok")
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS"

CONEXIONES = ("intake>er", "er>relationship", "relationship>triage", "triage>reporting", "reporting>copilot")
CONTEXTOS = ("intake", "er", "relationship", "triage", "reporting", "copilot")
TODAS_OK = {conexion: "ok" for conexion in CONEXIONES}
BASES = {nombre: "db_" + nombre for nombre in CONTEXTOS}
DUENOS = {nombre: "equipo-" + nombre for nombre in CONTEXTOS}
BASE = {"case_id": "CASO-PER-052-2A", "pruebas": TODAS_OK, "bases": BASES, "responsables": DUENOS}
CASOS = {
    "completo": BASE,
    "prueba_en_rojo": {**BASE, "pruebas": {**TODAS_OK, "intake>er": "falla"}},
    "sin_ejecutar": {**BASE, "pruebas": {**TODAS_OK, "er>relationship": None}},
    "conexion_ausente": {**BASE, "pruebas": {c: "ok" for c in CONEXIONES[:4]}},
    "base_compartida": {**BASE, "bases": {**BASES, "triage": "db_er"}},
    "sin_responsable": {**BASE, "responsables": {**DUENOS, "copilot": ""}},
    "dos_huecos": {**BASE, "pruebas": {c: "ok" for c in CONEXIONES[:4]}, "responsables": {**DUENOS, "er": ""}},
    "rojo_y_sin_ejecutar": {**BASE, "pruebas": {**TODAS_OK, "intake>er": None, "triage>reporting": "falla"}},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t2-a-e2.py",
          code: `def assess(record: dict) -> str:
    pruebas, bases = record["pruebas"], record["bases"]
    if "falla" in pruebas.values() or len(set(bases.values())) < len(bases):
        return "STOP_INTEGRATION_RELEASE"
    missing = [conexion for conexion in CONEXIONES if pruebas.get(conexion) is None]
    missing += [nombre for nombre, dueno in record["responsables"].items() if not dueno]
    if missing:
        return "MISSING:" + ",".join(sorted(missing))
    return "PASS"

CONEXIONES = ("intake>er", "er>relationship", "relationship>triage", "triage>reporting", "reporting>copilot")
CONTEXTOS = ("intake", "er", "relationship", "triage", "reporting", "copilot")
TODAS_OK = {conexion: "ok" for conexion in CONEXIONES}
BASES = {nombre: "db_" + nombre for nombre in CONTEXTOS}
DUENOS = {nombre: "equipo-" + nombre for nombre in CONTEXTOS}
BASE = {"case_id": "CASO-PER-052-2A", "pruebas": TODAS_OK, "bases": BASES, "responsables": DUENOS}
CASOS = {
    "completo": BASE,
    "prueba_en_rojo": {**BASE, "pruebas": {**TODAS_OK, "intake>er": "falla"}},
    "sin_ejecutar": {**BASE, "pruebas": {**TODAS_OK, "er>relationship": None}},
    "conexion_ausente": {**BASE, "pruebas": {c: "ok" for c in CONEXIONES[:4]}},
    "base_compartida": {**BASE, "bases": {**BASES, "triage": "db_er"}},
    "sin_responsable": {**BASE, "responsables": {**DUENOS, "copilot": ""}},
    "dos_huecos": {**BASE, "pruebas": {c: "ok" for c in CONEXIONES[:4]}, "responsables": {**DUENOS, "er": ""}},
    "rojo_y_sin_ejecutar": {**BASE, "pruebas": {**TODAS_OK, "intake>er": None, "triage>reporting": "falla"}},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `completo PASS
prueba_en_rojo STOP_INTEGRATION_RELEASE
sin_ejecutar MISSING:er>relationship
conexion_ausente MISSING:reporting>copilot
base_compartida STOP_INTEGRATION_RELEASE
sin_responsable MISSING:copilot
dos_huecos MISSING:er,reporting>copilot
rojo_y_sin_ejecutar STOP_INTEGRATION_RELEASE`,
        },
      },
      {
        id: "S52-T2-A-E3",
        subtopicId: "S52-T2-A",
        kind: "transfer",
        title: "Decide integración: CONTINUE o MAP",
        preamble:
          "- **Contexto:** en lugar de un mapa declarado, tienes lo que se observó: qué contexto abrió cada base y el informe de las pruebas.\n- **Meta:** decidir en `decide` entre `CONTINUE`, `STOP_INTEGRATION_RELEASE` y `MAP_BOUNDED_CONTEXTS`.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los registros; no supongas que una conexión ausente está probada.",
        instruction:
          "S52-T2-A-E3 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Un acceso a la base de otro contexto detiene la integración.\n2. Una línea del informe con fallos también la detiene.\n3. Una conexión que falta en el informe, o que ejecutó 0 pruebas, devuelve `MAP_BOUNDED_CONTEXTS`.\n4. Con todas las conexiones probadas, devuelve `CONTINUE`.",
        hint: "La base propia de `triage` se llama `db_triage`. Compara el nombre del contexto con el de la base que abrió.",
        hints: [
          "Cada línea del informe trae conexión, pruebas ejecutadas y fallidas: `conexion, ejecutadas, fallidas = linea.split()`.",
          "Guarda en un conjunto las conexiones con al menos una prueba ejecutada y réstalo del mapa.",
        ],
        edgeCases: [
          "Un contexto que lee una base ajena una sola vez.",
          "Una conexión con 0 pruebas y 0 fallos.",
          "Una conexión con fallos junto a otra ausente.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la respuesta que corresponde a cada uno: `CONTINUE`, `MAP_BOUNDED_CONTEXTS`, `STOP_INTEGRATION_RELEASE`.",
        feedback:
          "El starter miraba si había fallos, y con 0 pruebas no hay ninguno. Tampoco leía los accesos, donde se ve si un contexto usó la base de otro aunque el mapa dijera lo contrario.",
        retrospective:
          "Lo observado pesa más que lo declarado. Pregunta: ¿por qué 0 pruebas y 0 fallos no aprueba? Porque la conexión no se comprobó, y el informe vacío se parece mucho a uno perfecto.",
        starterCode: {
          language: 'python',
          title: "s52-t2-a-e3.py",
          code: `# CASO-PER-052 · Decide integración: CONTINUE o MAP
# DEFECT: confunde cero fallos con prueba aprobada
def decide(accesos: list, informe: list) -> str:
    for linea in informe:
        conexion, ejecutadas, fallidas = linea.split()
        if int(fallidas) > 0:
            return "STOP_INTEGRATION_RELEASE"
    return "CONTINUE"

CASE_ID = "CASO-PER-052-2A"
MAPA = {"intake>er", "er>relationship", "relationship>triage", "triage>reporting", "reporting>copilot"}
PROPIOS = [("er", "db_er"), ("triage", "db_triage")]
VERDE = [conexion + " 3 0" for conexion in sorted(MAPA)]
CASOS = {
    "todo_comprobado": (PROPIOS, VERDE),
    "lee_base_ajena": (PROPIOS + [("triage", "db_er")], VERDE),
    "prueba_en_rojo": (PROPIOS, VERDE[1:] + ["er>relationship 3 1"]),
    "cero_pruebas": (PROPIOS, VERDE[1:] + ["er>relationship 0 0"]),
    "conexion_ausente": (PROPIOS, VERDE[1:]),
    "ausente_y_en_rojo": (PROPIOS, VERDE[2:] + ["intake>er 3 2"]),
}

for nombre, partes in CASOS.items():
    print(nombre, decide(*partes))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t2-a-e3.py",
          code: `def decide(accesos: list, informe: list) -> str:
    if any(base != "db_" + contexto for contexto, base in accesos):
        return "STOP_INTEGRATION_RELEASE"
    comprobadas = set()
    for linea in informe:
        conexion, ejecutadas, fallidas = linea.split()
        if int(fallidas) > 0:
            return "STOP_INTEGRATION_RELEASE"
        if int(ejecutadas) > 0:
            comprobadas.add(conexion)
    return "CONTINUE" if MAPA <= comprobadas else "MAP_BOUNDED_CONTEXTS"

CASE_ID = "CASO-PER-052-2A"
MAPA = {"intake>er", "er>relationship", "relationship>triage", "triage>reporting", "reporting>copilot"}
PROPIOS = [("er", "db_er"), ("triage", "db_triage")]
VERDE = [conexion + " 3 0" for conexion in sorted(MAPA)]
CASOS = {
    "todo_comprobado": (PROPIOS, VERDE),
    "lee_base_ajena": (PROPIOS + [("triage", "db_er")], VERDE),
    "prueba_en_rojo": (PROPIOS, VERDE[1:] + ["er>relationship 3 1"]),
    "cero_pruebas": (PROPIOS, VERDE[1:] + ["er>relationship 0 0"]),
    "conexion_ausente": (PROPIOS, VERDE[1:]),
    "ausente_y_en_rojo": (PROPIOS, VERDE[2:] + ["intake>er 3 2"]),
}

for nombre, partes in CASOS.items():
    print(nombre, decide(*partes))
`,
          output: `todo_comprobado CONTINUE
lee_base_ajena STOP_INTEGRATION_RELEASE
prueba_en_rojo STOP_INTEGRATION_RELEASE
cero_pruebas MAP_BOUNDED_CONTEXTS
conexion_ausente MAP_BOUNDED_CONTEXTS
ausente_y_en_rojo STOP_INTEGRATION_RELEASE`,
        },
      },
      {
        id: "S52-T2-B-E1",
        subtopicId: "S52-T2-B",
        kind: "guided",
        title: "Cadena HITL sin autofraude",
        preamble:
          "- **Contexto:** en `CASO-PER-052-2B`, cada caso trae quién decidió, cuántos documentos citó el copiloto y qué etiquetas se pusieron.\n- **Meta:** reparar `meets_contract` para que exija una persona con nombre, evidencia y ninguna etiqueta prohibida.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; no exijas el borrador del robot, que es una ayuda y no una condición.",
        instruction:
          "S52-T2-B-E1 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Comprueba que `decide` sea uno de los nombres de `PERSONAS`.\n2. Exige al menos un documento citado.\n3. Comprueba que ninguna etiqueta esté en `PROHIBIDAS`.\n4. Quita la condición sobre `borrador_rpa`.",
        hint: "Pregúntate qué necesita una persona para decidir bien. El borrador ahorra tiempo, pero los documentos son los que sostienen la decisión.",
        hints: [
          "`record[\"etiquetas\"] & PROHIBIDAS` debe quedar vacío.",
          "`human_decides` lo escribe el programa. El nombre en `decide` es lo que se puede comprobar.",
        ],
        edgeCases: [
          "El robot de borradores está caído y una persona decide con documentos.",
          "`human_decides` dice `True`, pero decidió `triage`.",
          "Una persona decide sin ningún documento.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la respuesta que corresponde a cada uno: `BLOCK_AUTOMATED_RISK_DECISION`, `PASS`.",
        feedback:
          "El starter creía el campo `human_decides` y además rechazaba un caso bien resuelto porque el robot estaba caído. Un control así frena lo correcto y deja pasar lo que debía detener.",
        retrospective:
          "Las piezas automáticas proponen, y una persona con nombre decide con evidencia. Pregunta: si `ana` escribe la etiqueta `fraude`, ¿aprueba? No, porque la plataforma no tiene esa etiqueta para nadie. Un indicio se deriva al área que puede investigarlo.",
        starterCode: {
          language: 'python',
          title: "s52-t2-b-e1.py",
          code: `# CASO-PER-052 · Cadena HITL sin autofraude
# DEFECT: cree un campo del programa y exige el borrador
def estado(record: dict) -> str:
    meets_contract = record["human_decides"] and record["borrador_rpa"] and "fraude" not in record["etiquetas"]
    return "PASS" if meets_contract else "BLOCK_AUTOMATED_RISK_DECISION"

PERSONAS = {"ana", "luis"}
PROHIBIDAS = {"fraude", "parentesco"}
BASE = {
    "case_id": "CASO-PER-052-2B",
    "decide": "ana",
    "human_decides": True,
    "documentos": 1,
    "etiquetas": {"prioridad_alta"},
    "borrador_rpa": True,
}
CASOS = {
    "decide_ana": BASE,
    "sin_borrador": {**BASE, "borrador_rpa": False},
    "decide_triage": {**BASE, "decide": "triage"},
    "sin_documentos": {**BASE, "documentos": 0},
    "etiqueta_fraude": {**BASE, "etiquetas": {"fraude"}},
    "etiqueta_parentesco": {**BASE, "etiquetas": {"prioridad_alta", "parentesco"}},
}

for nombre, record in CASOS.items():
    print("S52-T2-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t2-b-e1.py",
          code: `def estado(record: dict) -> str:
    decide_persona = record["decide"] in PERSONAS and record["documentos"] >= 1
    meets_contract = decide_persona and not record["etiquetas"] & PROHIBIDAS
    return "PASS" if meets_contract else "BLOCK_AUTOMATED_RISK_DECISION"

PERSONAS = {"ana", "luis"}
PROHIBIDAS = {"fraude", "parentesco"}
BASE = {
    "case_id": "CASO-PER-052-2B",
    "decide": "ana",
    "human_decides": True,
    "documentos": 1,
    "etiquetas": {"prioridad_alta"},
    "borrador_rpa": True,
}
CASOS = {
    "decide_ana": BASE,
    "sin_borrador": {**BASE, "borrador_rpa": False},
    "decide_triage": {**BASE, "decide": "triage"},
    "sin_documentos": {**BASE, "documentos": 0},
    "etiqueta_fraude": {**BASE, "etiquetas": {"fraude"}},
    "etiqueta_parentesco": {**BASE, "etiquetas": {"prioridad_alta", "parentesco"}},
}

for nombre, record in CASOS.items():
    print("S52-T2-B", nombre, estado(record))
`,
          output: `S52-T2-B decide_ana PASS
S52-T2-B sin_borrador PASS
S52-T2-B decide_triage BLOCK_AUTOMATED_RISK_DECISION
S52-T2-B sin_documentos BLOCK_AUTOMATED_RISK_DECISION
S52-T2-B etiqueta_fraude BLOCK_AUTOMATED_RISK_DECISION
S52-T2-B etiqueta_parentesco BLOCK_AUTOMATED_RISK_DECISION`,
        },
      },
      {
        id: "S52-T2-B-E2",
        subtopicId: "S52-T2-B",
        kind: "independent",
        title: "Tres rutas HITL (PASS / BLOCK / MISSING)",
        preamble:
          "- **Contexto:** llegan casos a medio tramitar: algunos todavía no tienen decisión y en otros nadie registró las etiquetas.\n- **Meta:** completar `assess` para que bloquee lo que ya incumple y pida lo que falta.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** mira primero lo que ya incumple; un conjunto de etiquetas vacío es una respuesta válida.",
        instruction:
          "S52-T2-B-E2 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Bloquea si decidió algo que no es una persona de `PERSONAS`.\n2. Bloquea si hubo decisión con 0 documentos, o si aparece una etiqueta prohibida.\n3. Si nada incumple, devuelve `MISSING:` con los campos que valen `None`.\n4. Con todo registrado, devuelve `PASS`.",
        hint: "Que falte la decisión no borra una etiqueta prohibida que ya está puesta.",
        hints: [
          "`decide is not None and decide not in PERSONAS` separa «nadie decidió aún» de «decidió un programa».",
          "0 documentos solo incumple cuando ya hay una decisión. Antes de decidir, todavía pueden llegar.",
        ],
        edgeCases: [
          "Etiquetas vacías, que están registradas.",
          "0 documentos y ninguna decisión todavía.",
          "Una etiqueta prohibida en un caso sin decisión.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la respuesta que corresponde a cada uno: `BLOCK_AUTOMATED_RISK_DECISION`, `MISSING:…`, `PASS`.",
        feedback:
          "El starter preguntaba primero por los huecos, y una etiqueta de fraude quedaba esperando a que alguien decidiera. Mientras tanto, cualquiera que abriera el caso la veía. Por eso lo que ya incumple se revisa antes.",
        retrospective:
          "Falta la decisión de una persona, o la decisión ya fue mal tomada: son dos situaciones distintas. Pregunta: ¿por qué 0 documentos sin decisión no se bloquea? Porque nadie decidió nada todavía, y lo que falta es la decisión.",
        starterCode: {
          language: 'python',
          title: "s52-t2-b-e2.py",
          code: `# CASO-PER-052 · Tres rutas HITL (PASS / BLOCK / MISSING)
# DEFECT: pregunta primero por los huecos y trata lo vacío como ausente
def assess(record: dict) -> str:
    missing = sorted(campo for campo in CAMPOS if not record[campo])
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["decide"] not in PERSONAS or record["etiquetas"] & PROHIBIDAS:
        return "BLOCK_AUTOMATED_RISK_DECISION"
    return "PASS"

CAMPOS = ("decide", "documentos", "etiquetas")
PERSONAS = {"ana", "luis"}
PROHIBIDAS = {"fraude", "parentesco"}
BASE = {"case_id": "CASO-PER-052-2B", "decide": "luis", "documentos": 2, "etiquetas": {"prioridad_alta"}}
CASOS = {
    "resuelto": BASE,
    "sin_etiquetas": {**BASE, "etiquetas": set()},
    "falta_decidir": {**BASE, "decide": None},
    "sin_documentos_ni_decision": {**BASE, "decide": None, "documentos": 0},
    "nadie_registro": {**BASE, "documentos": None, "etiquetas": None},
    "decide_el_modelo": {**BASE, "decide": "modelo"},
    "decide_sin_documentos": {**BASE, "documentos": 0},
    "fraude_sin_decision": {**BASE, "decide": None, "etiquetas": {"fraude"}},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t2-b-e2.py",
          code: `def assess(record: dict) -> str:
    decide, documentos, etiquetas = record["decide"], record["documentos"], record["etiquetas"]
    incumple = [
        decide is not None and decide not in PERSONAS,
        decide is not None and documentos == 0,
        etiquetas is not None and bool(etiquetas & PROHIBIDAS),
    ]
    if any(incumple):
        return "BLOCK_AUTOMATED_RISK_DECISION"
    missing = sorted(campo for campo in CAMPOS if record[campo] is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS"

CAMPOS = ("decide", "documentos", "etiquetas")
PERSONAS = {"ana", "luis"}
PROHIBIDAS = {"fraude", "parentesco"}
BASE = {"case_id": "CASO-PER-052-2B", "decide": "luis", "documentos": 2, "etiquetas": {"prioridad_alta"}}
CASOS = {
    "resuelto": BASE,
    "sin_etiquetas": {**BASE, "etiquetas": set()},
    "falta_decidir": {**BASE, "decide": None},
    "sin_documentos_ni_decision": {**BASE, "decide": None, "documentos": 0},
    "nadie_registro": {**BASE, "documentos": None, "etiquetas": None},
    "decide_el_modelo": {**BASE, "decide": "modelo"},
    "decide_sin_documentos": {**BASE, "documentos": 0},
    "fraude_sin_decision": {**BASE, "decide": None, "etiquetas": {"fraude"}},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `resuelto PASS
sin_etiquetas PASS
falta_decidir MISSING:decide
sin_documentos_ni_decision MISSING:decide
nadie_registro MISSING:documentos,etiquetas
decide_el_modelo BLOCK_AUTOMATED_RISK_DECISION
decide_sin_documentos BLOCK_AUTOMATED_RISK_DECISION
fraude_sin_decision BLOCK_AUTOMATED_RISK_DECISION`,
        },
      },
      {
        id: "S52-T2-B-E3",
        subtopicId: "S52-T2-B",
        kind: "transfer",
        title: "Decide HITL: CONTINUE o REQUEST_REVIEW",
        preamble:
          "- **Contexto:** tienes la bitácora completa del caso, paso por paso y en orden.\n- **Meta:** recorrerla en `decide` y responder `CONTINUE`, `BLOCK_AUTOMATED_RISK_DECISION` o `REQUEST_HUMAN_REVIEW`.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies las bitácoras; el orden de los pasos importa.",
        instruction:
          "S52-T2-B-E3 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Recorre los pasos en orden y cuenta los documentos citados.\n2. Bloquea si algún paso escribe una etiqueta prohibida.\n3. Bloquea si decide un actor que no es una persona, o si decide sin citas previas.\n4. Si el recorrido termina sin decisión, devuelve `REQUEST_HUMAN_REVIEW`.",
        hint: "Al llegar a la decisión, mira cuántas citas llevas en ese momento y no cuántas habrá al final.",
        hints: [
          "Usa un contador `citas` y una variable `decidido` que cambias dentro del bucle.",
          "No basta con mirar el último paso: una decisión automática anterior ya produjo su efecto.",
        ],
        edgeCases: [
          "La cita aparece después de la decisión.",
          "Decide un programa y después firma una persona.",
          "Una bitácora sin robot de borradores, que es válida.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la respuesta que corresponde a cada uno: `BLOCK_AUTOMATED_RISK_DECISION`, `CONTINUE`, `REQUEST_HUMAN_REVIEW`.",
        feedback:
          "El starter miraba solo la última decisión. Una firma posterior de `ana` tapaba que `triage` ya había cerrado el caso. Recorrer la bitácora en orden muestra qué ocurrió antes de que alguien lo revisara.",
        retrospective:
          "La bitácora enseña quién decidió y con qué delante. Pregunta: ¿qué devuelve una bitácora vacía? `REQUEST_HUMAN_REVIEW`, porque nada incumplió y todavía falta la decisión.",
        starterCode: {
          language: 'python',
          title: "s52-t2-b-e3.py",
          code: `# CASO-PER-052 · Decide HITL: CONTINUE o REQUEST_REVIEW
# DEFECT: mira solo la última decisión
def decide(bitacora: list) -> str:
    decisiones = [actor for actor, accion, dato in bitacora if accion == "decide"]
    if not decisiones:
        return "REQUEST_HUMAN_REVIEW"
    return "CONTINUE" if decisiones[-1] in PERSONAS else "BLOCK_AUTOMATED_RISK_DECISION"

CASE_ID = "CASO-PER-052-2B"
PERSONAS = {"ana", "luis"}
PROHIBIDAS = {"fraude", "parentesco"}
PROPONE = ("er", "propone", "M-7")
CITA = ("rag", "cita", "doc-12")
DECIDE = ("ana", "decide", "pedir documento")
CASOS = {
    "en_orden": [PROPONE, ("rpa", "prepara", "borrador"), CITA, DECIDE],
    "sin_robot": [PROPONE, CITA, DECIDE],
    "falta_decidir": [PROPONE, CITA],
    "cita_tardia": [PROPONE, DECIDE, CITA],
    "firma_despues": [PROPONE, CITA, ("triage", "decide", "cerrar"), DECIDE],
    "etiqueta_del_modelo": [PROPONE, CITA, ("er", "etiqueta", "parentesco"), DECIDE],
    "etiqueta_sin_decision": [PROPONE, ("triage", "etiqueta", "fraude")],
}

for nombre, bitacora in CASOS.items():
    print(nombre, decide(bitacora))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t2-b-e3.py",
          code: `def decide(bitacora: list) -> str:
    citas, decidido = 0, False
    for actor, accion, dato in bitacora:
        if dato in PROHIBIDAS:
            return "BLOCK_AUTOMATED_RISK_DECISION"
        if accion == "cita":
            citas += 1
        if accion == "decide":
            if actor not in PERSONAS or citas == 0:
                return "BLOCK_AUTOMATED_RISK_DECISION"
            decidido = True
    return "CONTINUE" if decidido else "REQUEST_HUMAN_REVIEW"

CASE_ID = "CASO-PER-052-2B"
PERSONAS = {"ana", "luis"}
PROHIBIDAS = {"fraude", "parentesco"}
PROPONE = ("er", "propone", "M-7")
CITA = ("rag", "cita", "doc-12")
DECIDE = ("ana", "decide", "pedir documento")
CASOS = {
    "en_orden": [PROPONE, ("rpa", "prepara", "borrador"), CITA, DECIDE],
    "sin_robot": [PROPONE, CITA, DECIDE],
    "falta_decidir": [PROPONE, CITA],
    "cita_tardia": [PROPONE, DECIDE, CITA],
    "firma_despues": [PROPONE, CITA, ("triage", "decide", "cerrar"), DECIDE],
    "etiqueta_del_modelo": [PROPONE, CITA, ("er", "etiqueta", "parentesco"), DECIDE],
    "etiqueta_sin_decision": [PROPONE, ("triage", "etiqueta", "fraude")],
}

for nombre, bitacora in CASOS.items():
    print(nombre, decide(bitacora))
`,
          output: `en_orden CONTINUE
sin_robot CONTINUE
falta_decidir REQUEST_HUMAN_REVIEW
cita_tardia BLOCK_AUTOMATED_RISK_DECISION
firma_despues BLOCK_AUTOMATED_RISK_DECISION
etiqueta_del_modelo BLOCK_AUTOMATED_RISK_DECISION
etiqueta_sin_decision BLOCK_AUTOMATED_RISK_DECISION`,
        },
      },
      {
        id: "S52-T3-A-E1",
        subtopicId: "S52-T3-A",
        kind: "guided",
        title: "Seis capas con cero P0/P1",
        preamble:
          "- **Contexto:** en `CASO-PER-052-3A`, cada capa trae sus pruebas ejecutadas y fallidas, y hay una lista de problemas encontrados.\n- **Meta:** reparar `meets_contract` para que revise los fallos de las seis capas y los problemas P0 y P1 abiertos.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; no detengas el lanzamiento por un problema P2 anotado.",
        instruction:
          "S52-T3-A-E1 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Exige 0 pruebas fallidas en cada capa de `LAYERS`.\n2. Busca problemas abiertos con gravedad P0 o P1.\n3. Acepta los P2 abiertos y los P0 ya cerrados.\n4. Une las dos condiciones con `and`.",
        hint: "Cada problema tiene dos datos que importan a la vez: su gravedad y si sigue abierto.",
        hints: [
          "`all(record[\"fallidas\"][capa] == 0 for capa in LAYERS)` revisa las seis capas.",
          "`any(g in GRAVES and e == \"abierto\" for g, e in record[\"problemas\"])` encuentra los que detienen el lanzamiento.",
        ],
        edgeCases: [
          "Un P1 abierto con todas las capas en verde.",
          "Un fallo en `performance`, la última capa.",
          "Un P2 abierto, que no detiene nada.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la respuesta que corresponde a cada uno: `BLOCK_FINAL_ON_P0_P1`, `PASS`.",
        feedback:
          "El starter miraba las dos primeras capas y solo los P0, así que un ataque exitoso en `red_team` o un P1 abierto llegaban al lanzamiento. Las seis capas buscan fallos distintos, y por eso ninguna reemplaza a otra.",
        retrospective:
          "El lanzamiento espera hasta que las seis capas estén en verde y no quede un problema grave abierto. Pregunta: ¿un P0 cerrado detiene el lanzamiento? No por sí solo, pero en E2 verás qué debe dejar al cerrarse.",
        starterCode: {
          language: 'python',
          title: "s52-t3-a-e1.py",
          code: `# CASO-PER-052 · Seis capas con cero P0/P1
# DEFECT: revisa dos capas y solo los P0
def estado(record: dict) -> str:
    meets_contract = (
        record["fallidas"]["unit"] == 0
        and record["fallidas"]["contract"] == 0
        and ("P0", "abierto") not in record["problemas"]
    )
    return "PASS" if meets_contract else "BLOCK_FINAL_ON_P0_P1"

LAYERS = ("unit", "contract", "integration", "evals", "red_team", "performance")
GRAVES = {"P0", "P1"}
VERDE = {capa: 0 for capa in LAYERS}
BASE = {"case_id": "CASO-PER-052-3A", "fallidas": VERDE, "problemas": []}
CASOS = {
    "todo_verde": BASE,
    "p2_abierto": {**BASE, "problemas": [("P2", "abierto")]},
    "p0_cerrado": {**BASE, "problemas": [("P0", "cerrado")]},
    "p0_abierto": {**BASE, "problemas": [("P2", "abierto"), ("P0", "abierto")]},
    "p1_abierto": {**BASE, "problemas": [("P1", "abierto")]},
    "falla_red_team": {**BASE, "fallidas": {**VERDE, "red_team": 1}},
    "falla_performance": {**BASE, "fallidas": {**VERDE, "performance": 2}},
}

for nombre, record in CASOS.items():
    print("S52-T3-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t3-a-e1.py",
          code: `def estado(record: dict) -> str:
    graves_abiertos = any(g in GRAVES and e == "abierto" for g, e in record["problemas"])
    meets_contract = all(record["fallidas"][capa] == 0 for capa in LAYERS) and not graves_abiertos
    return "PASS" if meets_contract else "BLOCK_FINAL_ON_P0_P1"

LAYERS = ("unit", "contract", "integration", "evals", "red_team", "performance")
GRAVES = {"P0", "P1"}
VERDE = {capa: 0 for capa in LAYERS}
BASE = {"case_id": "CASO-PER-052-3A", "fallidas": VERDE, "problemas": []}
CASOS = {
    "todo_verde": BASE,
    "p2_abierto": {**BASE, "problemas": [("P2", "abierto")]},
    "p0_cerrado": {**BASE, "problemas": [("P0", "cerrado")]},
    "p0_abierto": {**BASE, "problemas": [("P2", "abierto"), ("P0", "abierto")]},
    "p1_abierto": {**BASE, "problemas": [("P1", "abierto")]},
    "falla_red_team": {**BASE, "fallidas": {**VERDE, "red_team": 1}},
    "falla_performance": {**BASE, "fallidas": {**VERDE, "performance": 2}},
}

for nombre, record in CASOS.items():
    print("S52-T3-A", nombre, estado(record))
`,
          output: `S52-T3-A todo_verde PASS
S52-T3-A p2_abierto PASS
S52-T3-A p0_cerrado PASS
S52-T3-A p0_abierto BLOCK_FINAL_ON_P0_P1
S52-T3-A p1_abierto BLOCK_FINAL_ON_P0_P1
S52-T3-A falla_red_team BLOCK_FINAL_ON_P0_P1
S52-T3-A falla_performance BLOCK_FINAL_ON_P0_P1`,
        },
      },
      {
        id: "S52-T3-A-E2",
        subtopicId: "S52-T3-A",
        kind: "independent",
        title: "Tres rutas de calidad (PASS / BLOCK / MISSING)",
        preamble:
          "- **Contexto:** el informe trae cada capa con sus pruebas ejecutadas y fallidas, y los problemas graves que ya se cerraron.\n- **Meta:** completar `assess` para que bloquee los fallos y pida las capas sin ejecutar y las pruebas de regresión que faltan.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** mira primero los fallos; una capa con 0 pruebas ejecutadas no está en verde.",
        instruction:
          "S52-T3-A-E2 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Si alguna capa ejecutada tiene fallos, devuelve `BLOCK_FINAL_ON_P0_P1`.\n2. Una capa ausente, o con 0 pruebas ejecutadas, cuenta como faltante.\n3. Un problema cerrado sin prueba de regresión también falta: usa su nombre.\n4. Devuelve `MISSING:` con todos los nombres en orden alfabético, o `PASS`.",
        hint: "Recorre las seis capas de `LAYERS`, no las que aparecen en el informe.",
        hints: [
          "`suite.get(capa, (0, 0))` trata una capa ausente igual que una que no ejecutó nada.",
          "La primera posición de la pareja son las ejecutadas y la segunda, las fallidas.",
        ],
        edgeCases: [
          "Una capa que no aparece en el informe.",
          "Una capa con 0 ejecutadas y 0 fallidas.",
          "Un fallo junto a una capa sin ejecutar.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la respuesta que corresponde a cada uno: `BLOCK_FINAL_ON_P0_P1`, `MISSING:…`, `PASS`.",
        feedback:
          "El starter solo sumaba fallos, y la suma de una capa que no corrió es 0. También daba por buenos los problemas cerrados, sin mirar si alguien dejó una prueba que avise cuando vuelvan.",
        retrospective:
          "Un informe sirve cuando dice cuánto se probó y qué quedó vigilado. Pregunta: ¿por qué basta una sola prueba ejecutada para esta regla? Porque aquí solo se distingue entre correr y no correr. Cuántas hacen falta depende de lo que la capa protege.",
        starterCode: {
          language: 'python',
          title: "s52-t3-a-e2.py",
          code: `# CASO-PER-052 · Tres rutas de calidad (PASS / BLOCK / MISSING)
# DEFECT: suma los fallos y no mira si algo se ejecutó
def assess(record: dict) -> str:
    fallidas = sum(malas for ejecutadas, malas in record["suite"].values())
    return "BLOCK_FINAL_ON_P0_P1" if fallidas > 0 else "PASS"

LAYERS = ("unit", "contract", "integration", "evals", "red_team", "performance")
VERDE = {capa: (12, 0) for capa in LAYERS}  # (ejecutadas, fallidas)
sin_evals = {capa: pareja for capa, pareja in VERDE.items() if capa != "evals"}
BASE = {"case_id": "CASO-PER-052-3A", "suite": VERDE, "cerrados": {"H-1": "test_h1"}}
CASOS = {
    "completo": BASE,
    "una_falla": {**BASE, "suite": {**VERDE, "integration": (12, 1)}},
    "cero_ejecutadas": {**BASE, "suite": {**VERDE, "red_team": (0, 0)}},
    "capa_ausente": {**BASE, "suite": sin_evals},
    "sin_regresion": {**BASE, "cerrados": {"H-1": "test_h1", "H-2": ""}},
    "dos_huecos": {**BASE, "suite": sin_evals, "cerrados": {"H-2": ""}},
    "falla_y_hueco": {**BASE, "suite": {**sin_evals, "unit": (12, 3)}},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t3-a-e2.py",
          code: `def assess(record: dict) -> str:
    suite = record["suite"]
    if any(malas > 0 for ejecutadas, malas in suite.values()):
        return "BLOCK_FINAL_ON_P0_P1"
    missing = [capa for capa in LAYERS if suite.get(capa, (0, 0))[0] == 0]
    missing += [nombre for nombre, prueba in record["cerrados"].items() if not prueba]
    if missing:
        return "MISSING:" + ",".join(sorted(missing))
    return "PASS"

LAYERS = ("unit", "contract", "integration", "evals", "red_team", "performance")
VERDE = {capa: (12, 0) for capa in LAYERS}  # (ejecutadas, fallidas)
sin_evals = {capa: pareja for capa, pareja in VERDE.items() if capa != "evals"}
BASE = {"case_id": "CASO-PER-052-3A", "suite": VERDE, "cerrados": {"H-1": "test_h1"}}
CASOS = {
    "completo": BASE,
    "una_falla": {**BASE, "suite": {**VERDE, "integration": (12, 1)}},
    "cero_ejecutadas": {**BASE, "suite": {**VERDE, "red_team": (0, 0)}},
    "capa_ausente": {**BASE, "suite": sin_evals},
    "sin_regresion": {**BASE, "cerrados": {"H-1": "test_h1", "H-2": ""}},
    "dos_huecos": {**BASE, "suite": sin_evals, "cerrados": {"H-2": ""}},
    "falla_y_hueco": {**BASE, "suite": {**sin_evals, "unit": (12, 3)}},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `completo PASS
una_falla BLOCK_FINAL_ON_P0_P1
cero_ejecutadas MISSING:red_team
capa_ausente MISSING:evals
sin_regresion MISSING:H-2
dos_huecos MISSING:H-2,evals
falla_y_hueco BLOCK_FINAL_ON_P0_P1`,
        },
      },
      {
        id: "S52-T3-A-E3",
        subtopicId: "S52-T3-A",
        kind: "transfer",
        title: "Decide calidad: CONTINUE o RERUN",
        preamble:
          "- **Contexto:** recibes dos textos: el resumen de la última corrida y la lista de problemas del equipo.\n- **Meta:** leerlos en `decide` y responder `CONTINUE`, `BLOCK_FINAL_ON_P0_P1` o `FIX_AND_RERUN_REGRESSION`.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los textos; la frase final del resumen no reemplaza a los números.",
        instruction:
          "S52-T3-A-E3 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Lee las líneas `capa ejecutadas fallidas` y deja aparte la frase final.\n2. Lee cada problema: nombre, gravedad, estado y prueba, con `-` si no tiene.\n3. Un fallo o un P0/P1 abierto devuelve `BLOCK_FINAL_ON_P0_P1`.\n4. Una capa sin ejecutar o un P0/P1 cerrado sin prueba devuelve `FIX_AND_RERUN_REGRESSION`.",
        hint: "Las líneas de una capa tienen tres partes y la frase final no. `split()` te deja distinguirlas.",
        hints: [
          "Compara `partes[0]` con `LAYERS` para saber si la línea describe una capa.",
          "La gravedad manda: un P2 abierto o sin prueba no cambia la respuesta.",
        ],
        edgeCases: [
          "Un resumen que termina en «todo bien» con una capa en 0.",
          "Un P2 abierto y sin prueba, que no detiene nada.",
          "Un P1 abierto junto a una capa sin ejecutar.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la respuesta que corresponde a cada uno: `BLOCK_FINAL_ON_P0_P1`, `CONTINUE`, `FIX_AND_RERUN_REGRESSION`.",
        feedback:
          "El starter confiaba en la frase «todo bien», que alguien escribió a mano o que el programa imprime siempre. Los números de cada capa se pueden comprobar, y la frase no.",
        retrospective:
          "Se decide con los números y con el estado de cada problema. Pregunta: el equipo cierra un P0 sin prueba de regresión porque el arreglo era de una línea, ¿continúas? No todavía, porque un cambio de una línea puede deshacerlo.",
        starterCode: {
          language: 'python',
          title: "s52-t3-a-e3.py",
          code: `# CASO-PER-052 · Decide calidad: CONTINUE o RERUN
# DEFECT: confía en la frase final del resumen
def decide(resumen: str, problemas: list) -> str:
    if any("abierto" in problema and "P0" in problema for problema in problemas):
        return "BLOCK_FINAL_ON_P0_P1"
    return "CONTINUE" if "todo bien" in resumen else "FIX_AND_RERUN_REGRESSION"

CASE_ID = "CASO-PER-052-3A"
LAYERS = ("unit", "contract", "integration", "evals", "red_team", "performance")

def resumen(**cambios: str) -> str:
    lineas = [capa + " " + cambios.get(capa, "12 0") for capa in LAYERS]
    return "\\n".join(lineas + ["resultado: todo bien"])

CERRADO = "H-1 P0 cerrado test_h1"
CASOS = {
    "completo": (resumen(), [CERRADO]),
    "p2_abierto": (resumen(), [CERRADO, "H-3 P2 abierto -"]),
    "una_falla": (resumen(evals="12 1"), [CERRADO]),
    "p1_abierto": (resumen(), ["H-2 P1 abierto test_h2"]),
    "cero_ejecutadas": (resumen(red_team="0 0"), [CERRADO]),
    "sin_regresion": (resumen(), ["H-1 P0 cerrado -"]),
    "p1_abierto_y_capa_en_cero": (resumen(unit="0 0"), ["H-2 P1 abierto -"]),
}

for nombre, partes in CASOS.items():
    print(nombre, decide(*partes))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t3-a-e3.py",
          code: `def decide(resumen: str, problemas: list) -> str:
    ejecutadas, bloquea, falta = {}, False, False
    for linea in resumen.splitlines():
        partes = linea.split()
        if partes[0] in LAYERS:
            ejecutadas[partes[0]] = int(partes[1])
            bloquea = bloquea or int(partes[2]) > 0
    for problema in problemas:
        nombre, gravedad, estado, prueba = problema.split()
        if gravedad in {"P0", "P1"}:
            bloquea = bloquea or estado == "abierto"
            falta = falta or prueba == "-"
    if bloquea:
        return "BLOCK_FINAL_ON_P0_P1"
    if falta or any(ejecutadas.get(capa, 0) == 0 for capa in LAYERS):
        return "FIX_AND_RERUN_REGRESSION"
    return "CONTINUE"

CASE_ID = "CASO-PER-052-3A"
LAYERS = ("unit", "contract", "integration", "evals", "red_team", "performance")

def resumen(**cambios: str) -> str:
    lineas = [capa + " " + cambios.get(capa, "12 0") for capa in LAYERS]
    return "\\n".join(lineas + ["resultado: todo bien"])

CERRADO = "H-1 P0 cerrado test_h1"
CASOS = {
    "completo": (resumen(), [CERRADO]),
    "p2_abierto": (resumen(), [CERRADO, "H-3 P2 abierto -"]),
    "una_falla": (resumen(evals="12 1"), [CERRADO]),
    "p1_abierto": (resumen(), ["H-2 P1 abierto test_h2"]),
    "cero_ejecutadas": (resumen(red_team="0 0"), [CERRADO]),
    "sin_regresion": (resumen(), ["H-1 P0 cerrado -"]),
    "p1_abierto_y_capa_en_cero": (resumen(unit="0 0"), ["H-2 P1 abierto -"]),
}

for nombre, partes in CASOS.items():
    print(nombre, decide(*partes))
`,
          output: `completo CONTINUE
p2_abierto CONTINUE
una_falla BLOCK_FINAL_ON_P0_P1
p1_abierto BLOCK_FINAL_ON_P0_P1
cero_ejecutadas FIX_AND_RERUN_REGRESSION
sin_regresion FIX_AND_RERUN_REGRESSION
p1_abierto_y_capa_en_cero BLOCK_FINAL_ON_P0_P1`,
        },
      },
      {
        id: "S52-T3-B-E1",
        subtopicId: "S52-T3-B",
        kind: "guided",
        title: "RPO/RTO medidos con restore",
        preamble:
          "- **Contexto:** en `CASO-PER-052-3B`, el simulacro dejó cuatro medidas y, aparte, cuánto tardó el rollback.\n- **Meta:** reparar `meets_contract` para que compare cada medida con su límite y use el tiempo de recuperación.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; el rollback no se compara con el RTO.",
        instruction:
          "S52-T3-B-E1 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Exige `availability` igual o mayor que `slo`.\n2. Exige `backup_age_h` igual o menor que `rpo_h`.\n3. Compara `recovery_min` con `rto_min`, no `rollback_min`.\n4. Exige que `disaster_exercise` sea verdadero: la restauración se comprobó.",
        hint: "Pregúntate en qué momento volvió a atender el servicio. Ese instante cierra el reloj del RTO.",
        hints: [
          "Los límites se aceptan justos: 15 minutos con un RTO de 15 cumple.",
          "La disponibilidad tiene que ser alta y las otras dos medidas, bajas. Por eso las comparaciones van en sentidos distintos.",
        ],
        edgeCases: [
          "Todas las medidas justo en su límite.",
          "Un rollback de 8 minutos con una recuperación de 60.",
          "Una copia de 5 horas con un RPO de 4.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la respuesta que corresponde a cada uno: `NO_GO_RESILIENCE`, `PASS`.",
        feedback:
          "El starter comparaba el rollback con el RTO. En el tercer caso aprobaba un servicio que estuvo caído una hora, porque la versión anterior volvió en 8 minutos y los datos tardaron 52 más.",
        retrospective:
          "El RTO limita el tiempo sin servicio, y el rollback es una de las formas de recuperarlo. Pregunta: si el rollback tarda 20 minutos y el servicio vuelve a los 11 por otra vía, ¿cumple un RTO de 15? Sí, porque quien usa la plataforma esperó 11.",
        starterCode: {
          language: 'python',
          title: "s52-t3-b-e1.py",
          code: `# CASO-PER-052 · RPO/RTO medidos con restore
# DEFECT: compara el rollback con el RTO y olvida la copia
def estado(record: dict) -> str:
    meets_contract = (
        record["availability"] > record["slo"]
        and record["rollback_min"] <= record["rto_min"]
        and record["disaster_exercise"]
    )
    return "PASS" if meets_contract else "NO_GO_RESILIENCE"

BASE = {
    "case_id": "CASO-PER-052-3B",
    "availability": 0.999,
    "slo": 0.995,
    "backup_age_h": 3,
    "rpo_h": 4,
    "rollback_min": 8,
    "recovery_min": 11,
    "rto_min": 15,
    "disaster_exercise": True,
}
CASOS = {
    "cumple": BASE,
    "justo_en_el_limite": {**BASE, "availability": 0.995, "backup_age_h": 4, "recovery_min": 15},
    "rollback_rapido_servicio_lento": {**BASE, "recovery_min": 60},
    "rollback_lento_servicio_rapido": {**BASE, "rollback_min": 20},
    "bajo_el_slo": {**BASE, "availability": 0.99},
    "copia_vieja": {**BASE, "backup_age_h": 5},
    "restauracion_fallida": {**BASE, "disaster_exercise": False},
}

for nombre, record in CASOS.items():
    print("S52-T3-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t3-b-e1.py",
          code: `def estado(record: dict) -> str:
    a_tiempo = record["recovery_min"] <= record["rto_min"]
    datos_ok = record["backup_age_h"] <= record["rpo_h"] and record["disaster_exercise"]
    meets_contract = record["availability"] >= record["slo"] and datos_ok and a_tiempo
    return "PASS" if meets_contract else "NO_GO_RESILIENCE"

BASE = {
    "case_id": "CASO-PER-052-3B",
    "availability": 0.999,
    "slo": 0.995,
    "backup_age_h": 3,
    "rpo_h": 4,
    "rollback_min": 8,
    "recovery_min": 11,
    "rto_min": 15,
    "disaster_exercise": True,
}
CASOS = {
    "cumple": BASE,
    "justo_en_el_limite": {**BASE, "availability": 0.995, "backup_age_h": 4, "recovery_min": 15},
    "rollback_rapido_servicio_lento": {**BASE, "recovery_min": 60},
    "rollback_lento_servicio_rapido": {**BASE, "rollback_min": 20},
    "bajo_el_slo": {**BASE, "availability": 0.99},
    "copia_vieja": {**BASE, "backup_age_h": 5},
    "restauracion_fallida": {**BASE, "disaster_exercise": False},
}

for nombre, record in CASOS.items():
    print("S52-T3-B", nombre, estado(record))
`,
          output: `S52-T3-B cumple PASS
S52-T3-B justo_en_el_limite PASS
S52-T3-B rollback_rapido_servicio_lento NO_GO_RESILIENCE
S52-T3-B rollback_lento_servicio_rapido PASS
S52-T3-B bajo_el_slo NO_GO_RESILIENCE
S52-T3-B copia_vieja NO_GO_RESILIENCE
S52-T3-B restauracion_fallida NO_GO_RESILIENCE`,
        },
      },
      {
        id: "S52-T3-B-E2",
        subtopicId: "S52-T3-B",
        kind: "independent",
        title: "Tres rutas de DR (PASS / NO_GO / MISSING)",
        preamble:
          "- **Contexto:** algunos simulacros quedaron a medias: el servicio volvió y nadie anotó la hora, o la restauración no se intentó.\n- **Meta:** completar `assess` para que separe una medida que incumple de una medida que falta.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** mira primero lo que ya incumple; `False` y `None` no significan lo mismo.",
        instruction:
          "S52-T3-B-E2 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Evalúa cada medida solo si no es `None`.\n2. Una medida fuera de su límite, o `disaster_exercise` en `False`, devuelve `NO_GO_RESILIENCE`.\n3. Si nada incumple, devuelve `MISSING:` con las medidas en `None`, en orden alfabético.\n4. Acepta 0 como valor de una medida.",
        hint: "`False` dice que se intentó restaurar y no funcionó. `None` dice que nadie lo intentó.",
        hints: [
          "`backup_age_h` puede ser 0 si la copia se hizo justo antes de la caída. `if not valor` la trataría como ausente.",
          "`record[\"disaster_exercise\"] is False` se cumple solo con `False`, y no con `None`.",
        ],
        edgeCases: [
          "Una copia de hace 0 horas.",
          "Una restauración que se intentó y falló.",
          "Una recuperación lenta con la disponibilidad sin anotar.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la respuesta que corresponde a cada uno: `MISSING:…`, `NO_GO_RESILIENCE`, `PASS`.",
        feedback:
          "El starter usaba `not`, que junta tres cosas distintas: 0, `False` y `None`. Rechazaba la mejor copia posible y pedía repetir un simulacro que ya había mostrado un fallo.",
        retrospective:
          "Un simulacro que falló ya dio su respuesta, y uno sin medir todavía no. Pregunta: ¿qué respuesta es más urgente, `NO_GO_RESILIENCE` o `MISSING`? La primera, porque describe un sistema que hoy no se recupera a tiempo.",
        starterCode: {
          language: 'python',
          title: "s52-t3-b-e2.py",
          code: `# CASO-PER-052 · Tres rutas de DR (PASS / NO_GO / MISSING)
# DEFECT: junta el cero, el falso y el ausente
def assess(record: dict) -> str:
    missing = sorted(campo for campo in MEDIDAS if not record[campo])
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["recovery_min"] <= RTO_MIN and record["availability"] >= SLO
    return "PASS" if ok else "NO_GO_RESILIENCE"

SLO, RPO_H, RTO_MIN = 0.995, 4, 15
MEDIDAS = ("availability", "backup_age_h", "recovery_min", "disaster_exercise")
BASE = {
    "case_id": "CASO-PER-052-3B",
    "availability": 0.999,
    "backup_age_h": 3,
    "recovery_min": 11,
    "disaster_exercise": True,
}
CASOS = {
    "cumple": BASE,
    "copia_recien_hecha": {**BASE, "backup_age_h": 0},
    "copia_vieja": {**BASE, "backup_age_h": 72},
    "restauracion_fallida": {**BASE, "disaster_exercise": False},
    "no_se_intento": {**BASE, "disaster_exercise": None},
    "nadie_anoto": {**BASE, "recovery_min": None, "availability": None},
    "lento_y_sin_anotar": {**BASE, "recovery_min": 60, "availability": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t3-b-e2.py",
          code: `def assess(record: dict) -> str:
    disponible, copia, recuperacion = (record[campo] for campo in MEDIDAS[:3])
    incumple = [
        disponible is not None and disponible < SLO,
        copia is not None and copia > RPO_H,
        recuperacion is not None and recuperacion > RTO_MIN,
        record["disaster_exercise"] is False,
    ]
    if any(incumple):
        return "NO_GO_RESILIENCE"
    missing = sorted(campo for campo in MEDIDAS if record[campo] is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS"

SLO, RPO_H, RTO_MIN = 0.995, 4, 15
MEDIDAS = ("availability", "backup_age_h", "recovery_min", "disaster_exercise")
BASE = {
    "case_id": "CASO-PER-052-3B",
    "availability": 0.999,
    "backup_age_h": 3,
    "recovery_min": 11,
    "disaster_exercise": True,
}
CASOS = {
    "cumple": BASE,
    "copia_recien_hecha": {**BASE, "backup_age_h": 0},
    "copia_vieja": {**BASE, "backup_age_h": 72},
    "restauracion_fallida": {**BASE, "disaster_exercise": False},
    "no_se_intento": {**BASE, "disaster_exercise": None},
    "nadie_anoto": {**BASE, "recovery_min": None, "availability": None},
    "lento_y_sin_anotar": {**BASE, "recovery_min": 60, "availability": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `cumple PASS
copia_recien_hecha PASS
copia_vieja NO_GO_RESILIENCE
restauracion_fallida NO_GO_RESILIENCE
no_se_intento MISSING:disaster_exercise
nadie_anoto MISSING:availability,recovery_min
lento_y_sin_anotar NO_GO_RESILIENCE`,
        },
      },
      {
        id: "S52-T3-B-E3",
        subtopicId: "S52-T3-B",
        kind: "transfer",
        title: "Decide DR: CONTINUE o RUN_DRILL",
        preamble:
          "- **Contexto:** solo tienes la bitácora del simulacro, con la hora de cada hecho.\n- **Meta:** calcular las medidas en `decide` y responder `CONTINUE`, `NO_GO_RESILIENCE` o `RUN_DISASTER_EXERCISE`.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies las bitácoras; una copia que nadie restauró no cuenta.",
        instruction:
          "S52-T3-B-E3 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Convierte las horas a minutos con la función `minutos`, que ya está escrita.\n2. La pérdida de datos va desde la copia restaurada hasta la caída. El límite es de 4 horas.\n3. La recuperación va desde la caída hasta `servicio_ok`. El límite es de 15 minutos.\n4. Si una medida conocida incumple, devuelve `NO_GO_RESILIENCE`. Si falta alguna, `RUN_DISASTER_EXERCISE`.",
        hint: "Cada hecho es una pareja (hora, dato). El dato de `restaura` es la hora de la copia que se usó.",
        hints: [
          "`bitacora.get(\"servicio_ok\")` devuelve `None` cuando el servicio no volvió. Mira si las otras medidas ya incumplen.",
          "Compara en minutos las dos veces: 4 horas son 240.",
        ],
        edgeCases: [
          "Una copia reciente que nadie pudo restaurar.",
          "El rollback terminó pronto y el servicio volvió tarde.",
          "La copia restaurada es vieja y el servicio todavía no vuelve.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la respuesta que corresponde a cada uno: `CONTINUE`, `NO_GO_RESILIENCE`, `RUN_DISASTER_EXERCISE`.",
        feedback:
          "El starter cerraba el reloj con el rollback y medía la copia más nueva, aunque esa no se pudiera abrir. Las dos elecciones mejoran el informe sin cambiar lo que vivió quien usa la plataforma.",
        retrospective:
          "Las horas de la bitácora permiten rehacer cada medida. Pregunta: hubo una copia a las 09:30, pero se restauró la de las 05:00, ¿cuántas horas de datos se perdieron con la caída a las 10:00? Cinco, porque los datos recuperados son los de las 05:00.",
        starterCode: {
          language: 'python',
          title: "s52-t3-b-e3.py",
          code: `# CASO-PER-052 · Decide DR: CONTINUE o RUN_DRILL
# DEFECT: usa el rollback y la copia más nueva
def decide(bitacora: dict) -> str:
    if "rollback_listo" not in bitacora:
        return "RUN_DISASTER_EXERCISE"
    caida = minutos(bitacora["caida"])
    perdida = caida - minutos(bitacora["ultima_copia"])
    recuperacion = minutos(bitacora["rollback_listo"]) - caida
    return "CONTINUE" if perdida <= 240 and recuperacion <= 15 else "NO_GO_RESILIENCE"

CASE_ID = "CASO-PER-052-3B"

def minutos(hora: str) -> int:
    h, m = hora.split(":")
    return int(h) * 60 + int(m)

BASE = {
    "ultima_copia": "09:30",
    "caida": "10:00",
    "copia_restaurada": "06:00",
    "rollback_listo": "10:08",
    "servicio_ok": "10:15",
}

def sin(*hechos: str) -> dict:
    return {hecho: hora for hecho, hora in BASE.items() if hecho not in hechos}

CASOS = {
    "justo_en_el_limite": BASE,
    "servicio_tarda": {**BASE, "servicio_ok": "11:00"},
    "copia_restaurada_vieja": {**BASE, "copia_restaurada": "05:00"},
    "sin_rollback": sin("rollback_listo"),
    "nadie_restauro": sin("copia_restaurada"),
    "no_ha_vuelto": sin("servicio_ok"),
    "copia_vieja_y_no_vuelve": {**sin("servicio_ok"), "copia_restaurada": "05:00"},
}

for nombre, bitacora in CASOS.items():
    print(nombre, decide(bitacora))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t3-b-e3.py",
          code: `def decide(bitacora: dict) -> str:
    caida = minutos(bitacora["caida"])
    restaurada, vuelta = bitacora.get("copia_restaurada"), bitacora.get("servicio_ok")
    if restaurada is not None and caida - minutos(restaurada) > 240:
        return "NO_GO_RESILIENCE"
    if vuelta is not None and minutos(vuelta) - caida > 15:
        return "NO_GO_RESILIENCE"
    if restaurada is None or vuelta is None:
        return "RUN_DISASTER_EXERCISE"
    return "CONTINUE"

CASE_ID = "CASO-PER-052-3B"

def minutos(hora: str) -> int:
    h, m = hora.split(":")
    return int(h) * 60 + int(m)

BASE = {
    "ultima_copia": "09:30",
    "caida": "10:00",
    "copia_restaurada": "06:00",
    "rollback_listo": "10:08",
    "servicio_ok": "10:15",
}

def sin(*hechos: str) -> dict:
    return {hecho: hora for hecho, hora in BASE.items() if hecho not in hechos}

CASOS = {
    "justo_en_el_limite": BASE,
    "servicio_tarda": {**BASE, "servicio_ok": "11:00"},
    "copia_restaurada_vieja": {**BASE, "copia_restaurada": "05:00"},
    "sin_rollback": sin("rollback_listo"),
    "nadie_restauro": sin("copia_restaurada"),
    "no_ha_vuelto": sin("servicio_ok"),
    "copia_vieja_y_no_vuelve": {**sin("servicio_ok"), "copia_restaurada": "05:00"},
}

for nombre, bitacora in CASOS.items():
    print(nombre, decide(bitacora))
`,
          output: `justo_en_el_limite CONTINUE
servicio_tarda NO_GO_RESILIENCE
copia_restaurada_vieja NO_GO_RESILIENCE
sin_rollback CONTINUE
nadie_restauro RUN_DISASTER_EXERCISE
no_ha_vuelto RUN_DISASTER_EXERCISE
copia_vieja_y_no_vuelve NO_GO_RESILIENCE`,
        },
      },
      {
        id: "S52-T4-A-E1",
        subtopicId: "S52-T4-A",
        kind: "guided",
        title: "Claim de TTR con contribución personal",
        preamble:
          "- **Contexto:** en `CASO-PER-052-4A`, vas a publicar una mejora del tiempo de resolución y quieres saber si se sostiene.\n- **Meta:** reparar `meets_contract` para que revise el TTR, la precisión, la duración de la demostración y la fuente de cada cifra.\n- **Éxito:** las 5 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; no publiques como mejora un resultado igual o peor.",
        instruction:
          "S52-T4-A-E1 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Exige un TTR final menor que el de la baseline.\n2. Exige una precisión final igual o mayor que la inicial.\n3. Acepta una demostración de hasta 10 minutos.\n4. Comprueba que cada cifra de `fuentes` tenga la ruta de su corrida.",
        hint: "Un caso cerrado deprisa y mal también baja el TTR. ¿Qué otra métrica lo delata?",
        hints: [
          "El TTR mejora cuando baja, y la precisión empeora cuando baja. Las comparaciones van en sentidos distintos.",
          "`all(record[\"fuentes\"].values())` es falso si alguna ruta está en blanco.",
        ],
        edgeCases: [
          "Un TTR final igual al inicial.",
          "Un TTR mucho menor con una precisión que cae.",
          "Una de las dos cifras sin ruta.",
        ],
        tests: "Imprime 5 líneas, una por caso, con la respuesta que corresponde a cada uno: `PASS`, `REJECT_UNSUPPORTED_PORTFOLIO_CLAIM`.",
        feedback:
          "El starter aceptaba el resultado más llamativo del grupo: 20 minutos con la precisión en 0.55. Ese número cuenta casos que alguien tendrá que volver a abrir. Mostrar las dos métricas juntas lo deja a la vista.",
        retrospective:
          "Una mejora se sostiene cuando baja el TTR, la precisión aguanta y cada cifra tiene su corrida. Pregunta: ¿qué escribes si el TTR no cambió? Que probaste ese cambio y no mejoró el tiempo, porque ese resultado también es información.",
        starterCode: {
          language: 'python',
          title: "s52-t4-a-e1.py",
          code: `# CASO-PER-052 · Claim de TTR con contribución personal
# DEFECT: solo mira el TTR y la primera fuente
def estado(record: dict) -> str:
    meets_contract = (
        record["result_ttr_min"] <= record["baseline_ttr_min"]
        and record["demo_minutes"] <= 10
        and bool(record["fuentes"]["ttr"])
    )
    return "PASS" if meets_contract else "REJECT_UNSUPPORTED_PORTFOLIO_CLAIM"

FUENTES = {"ttr": "corridas/bench-07.json", "precision": "corridas/bench-07.json"}
BASE = {
    "case_id": "CASO-PER-052-4A",
    "baseline_ttr_min": 90,
    "result_ttr_min": 42,
    "precision_inicial": 0.80,
    "precision_final": 0.80,
    "demo_minutes": 10,
    "fuentes": FUENTES,
}
CASOS = {
    "se_sostiene": BASE,
    "ttr_igual": {**BASE, "result_ttr_min": 90},
    "rapido_y_peor": {**BASE, "result_ttr_min": 20, "precision_final": 0.55},
    "demo_larga": {**BASE, "demo_minutes": 12},
    "precision_sin_fuente": {**BASE, "fuentes": {**FUENTES, "precision": ""}},
}

for nombre, record in CASOS.items():
    print("S52-T4-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t4-a-e1.py",
          code: `def estado(record: dict) -> str:
    mejora = record["result_ttr_min"] < record["baseline_ttr_min"]
    sin_empeorar = record["precision_final"] >= record["precision_inicial"]
    meets_contract = mejora and sin_empeorar and record["demo_minutes"] <= 10 and all(record["fuentes"].values())
    return "PASS" if meets_contract else "REJECT_UNSUPPORTED_PORTFOLIO_CLAIM"

FUENTES = {"ttr": "corridas/bench-07.json", "precision": "corridas/bench-07.json"}
BASE = {
    "case_id": "CASO-PER-052-4A",
    "baseline_ttr_min": 90,
    "result_ttr_min": 42,
    "precision_inicial": 0.80,
    "precision_final": 0.80,
    "demo_minutes": 10,
    "fuentes": FUENTES,
}
CASOS = {
    "se_sostiene": BASE,
    "ttr_igual": {**BASE, "result_ttr_min": 90},
    "rapido_y_peor": {**BASE, "result_ttr_min": 20, "precision_final": 0.55},
    "demo_larga": {**BASE, "demo_minutes": 12},
    "precision_sin_fuente": {**BASE, "fuentes": {**FUENTES, "precision": ""}},
}

for nombre, record in CASOS.items():
    print("S52-T4-A", nombre, estado(record))
`,
          output: `S52-T4-A se_sostiene PASS
S52-T4-A ttr_igual REJECT_UNSUPPORTED_PORTFOLIO_CLAIM
S52-T4-A rapido_y_peor REJECT_UNSUPPORTED_PORTFOLIO_CLAIM
S52-T4-A demo_larga REJECT_UNSUPPORTED_PORTFOLIO_CLAIM
S52-T4-A precision_sin_fuente REJECT_UNSUPPORTED_PORTFOLIO_CLAIM`,
        },
      },
      {
        id: "S52-T4-A-E2",
        subtopicId: "S52-T4-A",
        kind: "independent",
        title: "Tres rutas de demo (PASS / REJECT / MISSING)",
        preamble:
          "- **Contexto:** revisas borradores de portafolio: unos afirman algo que no se cumple y otros están sin terminar.\n- **Meta:** completar `assess` para que rechace lo que no se sostiene y nombre lo que falta escribir.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** mira primero lo que ya incumple; una contribución con solo espacios está vacía.",
        instruction:
          "S52-T4-A-E2 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Con los dos TTR conocidos, un resultado que no baja devuelve `REJECT_UNSUPPORTED_PORTFOLIO_CLAIM`.\n2. Una demostración de más de 10 minutos también se rechaza.\n3. Un TTR en `None` y un texto de contribución vacío son huecos.\n4. Devuelve `MISSING:` con los campos en orden alfabético, o `PASS`.",
        hint: "No puedes comparar dos números si uno no existe. Comprueba los dos antes de restar o comparar.",
        hints: [
          "`texto.strip()` quita los espacios de los lados. Si no queda nada, la contribución está vacía.",
          "`None not in (antes, despues)` dice si tienes los dos valores.",
        ],
        edgeCases: [
          "Una contribución formada por espacios.",
          "Una mejora hasta 0 minutos, que es un número válido.",
          "Una demostración larga sin contribución escrita.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la respuesta que corresponde a cada uno: `MISSING:…`, `PASS`, `REJECT_UNSUPPORTED_PORTFOLIO_CLAIM`.",
        feedback:
          "El starter usaba `not` y trataba el 0 como un hueco. Además, daba por escrita una contribución de tres espacios. El autor ve el campo lleno, y quien lee el portafolio no encuentra qué hizo.",
        retrospective:
          "Se rechaza una cifra que no se cumple y se pide lo que falta escribir. Pregunta: ¿por qué falta la contribución y no se rechaza el portafolio? Porque las cifras pueden ser ciertas, y solo tú puedes decir qué parte hiciste.",
        starterCode: {
          language: 'python',
          title: "s52-t4-a-e2.py",
          code: `# CASO-PER-052 · Tres rutas de demo (PASS / REJECT / MISSING)
# DEFECT: trata el cero como ausente y acepta espacios como texto
def assess(record: dict) -> str:
    missing = sorted(campo for campo in CAMPOS if not record[campo])
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["result_ttr_min"] >= record["baseline_ttr_min"]:
        return "REJECT_UNSUPPORTED_PORTFOLIO_CLAIM"
    return "PASS"

CAMPOS = ("baseline_ttr_min", "result_ttr_min", "personal_contribution")
BASE = {
    "case_id": "CASO-PER-052-4A",
    "baseline_ttr_min": 90,
    "result_ttr_min": 42,
    "demo_minutes": 9,
    "personal_contribution": "Escribí las pruebas de contrato de triage",
}
CASOS = {
    "terminado": BASE,
    "respuesta_inmediata": {**BASE, "result_ttr_min": 0},
    "sin_mejora": {**BASE, "result_ttr_min": 90},
    "demo_larga": {**BASE, "demo_minutes": 14},
    "sin_baseline": {**BASE, "baseline_ttr_min": None},
    "contribucion_en_blanco": {**BASE, "personal_contribution": "   "},
    "dos_huecos": {**BASE, "result_ttr_min": None, "personal_contribution": ""},
    "larga_y_en_blanco": {**BASE, "demo_minutes": 14, "personal_contribution": ""},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t4-a-e2.py",
          code: `def assess(record: dict) -> str:
    antes, despues = record["baseline_ttr_min"], record["result_ttr_min"]
    sin_mejora = None not in (antes, despues) and despues >= antes
    if sin_mejora or record["demo_minutes"] > 10:
        return "REJECT_UNSUPPORTED_PORTFOLIO_CLAIM"
    missing = [campo for campo in CAMPOS[:2] if record[campo] is None]
    if not record["personal_contribution"].strip():
        missing.append("personal_contribution")
    if missing:
        return "MISSING:" + ",".join(sorted(missing))
    return "PASS"

CAMPOS = ("baseline_ttr_min", "result_ttr_min", "personal_contribution")
BASE = {
    "case_id": "CASO-PER-052-4A",
    "baseline_ttr_min": 90,
    "result_ttr_min": 42,
    "demo_minutes": 9,
    "personal_contribution": "Escribí las pruebas de contrato de triage",
}
CASOS = {
    "terminado": BASE,
    "respuesta_inmediata": {**BASE, "result_ttr_min": 0},
    "sin_mejora": {**BASE, "result_ttr_min": 90},
    "demo_larga": {**BASE, "demo_minutes": 14},
    "sin_baseline": {**BASE, "baseline_ttr_min": None},
    "contribucion_en_blanco": {**BASE, "personal_contribution": "   "},
    "dos_huecos": {**BASE, "result_ttr_min": None, "personal_contribution": ""},
    "larga_y_en_blanco": {**BASE, "demo_minutes": 14, "personal_contribution": ""},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `terminado PASS
respuesta_inmediata PASS
sin_mejora REJECT_UNSUPPORTED_PORTFOLIO_CLAIM
demo_larga REJECT_UNSUPPORTED_PORTFOLIO_CLAIM
sin_baseline MISSING:baseline_ttr_min
contribucion_en_blanco MISSING:personal_contribution
dos_huecos MISSING:personal_contribution,result_ttr_min
larga_y_en_blanco REJECT_UNSUPPORTED_PORTFOLIO_CLAIM`,
        },
      },
      {
        id: "S52-T4-A-E3",
        subtopicId: "S52-T4-A",
        kind: "transfer",
        title: "Decide portfolio: CONTINUE o RECORD",
        preamble:
          "- **Contexto:** tienes la viñeta del CV tal como la leerán y las corridas guardadas de antes y de después.\n- **Meta:** comprobar en `decide` si los números de la viñeta salen de las corridas y si dice qué hiciste tú.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies las viñetas; usa la mediana y no la mejor corrida.",
        instruction:
          "S52-T4-A-E3 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Extrae los dos números de la viñeta con `re.findall(r\"\\d+\", vineta)`.\n2. Calcula la mediana del TTR de cada corrida.\n3. Si los números no coinciden, las corridas usan casos distintos o no hay mejora, devuelve `REJECT_UNSUPPORTED_PORTFOLIO_CLAIM`.\n4. Si la contribución está vacía, devuelve `RECORD_PERSONAL_CONTRIBUTION`. En otro caso, `CONTINUE`.",
        hint: "`median` ordena por ti. Tomar el elemento del medio de una lista sin ordenar da otro número.",
        hints: [
          "Compara la lista de enteros de la viñeta con `[median(antes), median(despues)]`.",
          "El campo `casos` de las dos corridas debe ser el mismo. Si cambia, la diferencia puede venir de los casos.",
        ],
        edgeCases: [
          "Una viñeta que compara la peor corrida con la mejor.",
          "Dos corridas con casos distintos y números correctos.",
          "Una cifra inventada y sin contribución escrita.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la respuesta que corresponde a cada uno: `CONTINUE`, `RECORD_PERSONAL_CONTRIBUTION`, `REJECT_UNSUPPORTED_PORTFOLIO_CLAIM`.",
        feedback:
          "El starter comprobaba que hubiera dos números y que el segundo fuera menor. Cualquier par inventado cumple eso. Rehacer la cuenta desde las corridas es lo que convierte la viñeta en algo que puedes defender.",
        retrospective:
          "La viñeta se comprueba rehaciendo la cuenta. Pregunta: ¿por qué «de 97 a 40» se rechaza si los dos números están en los datos? Porque compara la corrida más lenta de antes con la más rápida de después, y así casi cualquier cambio parece una mejora.",
        starterCode: {
          language: 'python',
          title: "s52-t4-a-e3.py",
          code: `# CASO-PER-052 · Decide portfolio: CONTINUE o RECORD
# DEFECT: acepta dos números cualesquiera
import re
from statistics import median

def decide(vineta: str, antes: dict, despues: dict, contribucion: str) -> str:
    numeros = [int(n) for n in re.findall(r"\\d+", vineta)]
    if len(numeros) != 2 or numeros[1] >= numeros[0]:
        return "REJECT_UNSUPPORTED_PORTFOLIO_CLAIM"
    return "CONTINUE" if contribucion else "RECORD_PERSONAL_CONTRIBUTION"

CASE_ID = "CASO-PER-052-4A"
ANTES = {"casos": "bench-07", "ttr": [97, 88, 90]}
DESPUES = {"casos": "bench-07", "ttr": [61, 40, 42]}
HICE = "Escribí las pruebas de contrato de triage"
CASOS = {
    "sale_de_las_corridas": ("TTR de 90 a 42 min", ANTES, DESPUES, HICE),
    "elige_extremos": ("TTR de 97 a 40 min", ANTES, DESPUES, HICE),
    "otros_casos": ("TTR de 90 a 42 min", ANTES, {**DESPUES, "casos": "bench-08"}, HICE),
    "empeora": ("TTR de 42 a 90 min", DESPUES, ANTES, HICE),
    "sin_contribucion": ("TTR de 90 a 42 min", ANTES, DESPUES, ""),
    "inventada_y_sin_contribucion": ("TTR de 90 a 15 min", ANTES, DESPUES, ""),
}

for nombre, partes in CASOS.items():
    print(nombre, decide(*partes))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t4-a-e3.py",
          code: `import re
from statistics import median

def decide(vineta: str, antes: dict, despues: dict, contribucion: str) -> str:
    numeros = [int(n) for n in re.findall(r"\\d+", vineta)]
    medidos = [median(antes["ttr"]), median(despues["ttr"])]
    mismos_casos = antes["casos"] == despues["casos"]
    if numeros != medidos or not mismos_casos or medidos[1] >= medidos[0]:
        return "REJECT_UNSUPPORTED_PORTFOLIO_CLAIM"
    return "CONTINUE" if contribucion else "RECORD_PERSONAL_CONTRIBUTION"

CASE_ID = "CASO-PER-052-4A"
ANTES = {"casos": "bench-07", "ttr": [97, 88, 90]}
DESPUES = {"casos": "bench-07", "ttr": [61, 40, 42]}
HICE = "Escribí las pruebas de contrato de triage"
CASOS = {
    "sale_de_las_corridas": ("TTR de 90 a 42 min", ANTES, DESPUES, HICE),
    "elige_extremos": ("TTR de 97 a 40 min", ANTES, DESPUES, HICE),
    "otros_casos": ("TTR de 90 a 42 min", ANTES, {**DESPUES, "casos": "bench-08"}, HICE),
    "empeora": ("TTR de 42 a 90 min", DESPUES, ANTES, HICE),
    "sin_contribucion": ("TTR de 90 a 42 min", ANTES, DESPUES, ""),
    "inventada_y_sin_contribucion": ("TTR de 90 a 15 min", ANTES, DESPUES, ""),
}

for nombre, partes in CASOS.items():
    print(nombre, decide(*partes))
`,
          output: `sale_de_las_corridas CONTINUE
elige_extremos REJECT_UNSUPPORTED_PORTFOLIO_CLAIM
otros_casos REJECT_UNSUPPORTED_PORTFOLIO_CLAIM
empeora REJECT_UNSUPPORTED_PORTFOLIO_CLAIM
sin_contribucion RECORD_PERSONAL_CONTRIBUTION
inventada_y_sin_contribucion REJECT_UNSUPPORTED_PORTFOLIO_CLAIM`,
        },
      },
      {
        id: "S52-T4-B-E1",
        subtopicId: "S52-T4-B",
        kind: "guided",
        title: "Evidence bundle de ocho artefactos",
        preamble:
          "- **Contexto:** en `CASO-PER-052-4B`, recibes una entrega con el tamaño de cada archivo, el resultado del comando y la nota del copiloto.\n- **Meta:** reparar `meets_contract` para que busque los ocho artefactos con contenido, un comando sin errores y una nota de 80 o más.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; no promedies las notas.",
        instruction:
          "S52-T4-B-E1 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Comprueba que cada nombre de `OCHO` tenga un tamaño mayor que 0.\n2. Exige que `exit_code` sea 0.\n3. Exige 80 o más en `cpn4c_score`, la nota del copiloto de S51.\n4. Acepta archivos adicionales, estén vacíos o no.",
        hint: "Ocho archivos cualesquiera no son los ocho artefactos. Pregunta por cada nombre.",
        hints: [
          "`tamanos.get(nombre, 0) > 0` cubre las dos fallas: el archivo no está o está vacío.",
          "En la terminal, 0 significa que el programa terminó sin errores.",
        ],
        edgeCases: [
          "Ocho archivos, pero falta `LICENSE`.",
          "Un `model_card` de 0 bytes.",
          "Un archivo adicional vacío, que no afecta.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la respuesta que corresponde a cada uno: `BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`, `PASS`.",
        feedback:
          "El starter contaba archivos, y `logo.png` ocupaba el lugar de la licencia. Tampoco leía el código de salida: un README bien escrito con un comando que falla deja a la otra persona sin nada que revisar.",
        retrospective:
          "Cada artefacto se busca por su nombre y se abre. Pregunta: si el proyecto final tiene 95 y el copiloto 79, ¿aprueba? No, porque cada uno necesita 80 por su cuenta.",
        starterCode: {
          language: 'python',
          title: "s52-t4-b-e1.py",
          code: `# CASO-PER-052 · Evidence bundle de ocho artefactos
# DEFECT: cuenta archivos y no mira si el comando terminó bien
def estado(record: dict) -> str:
    meets_contract = len(record["tamanos"]) >= 8 and record["cpn4c_score"] > 75
    return "PASS" if meets_contract else "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE"

OCHO = ("architecture.md", "README", "ADR", "system_card",
        "model_card", "LICENSE", "demo_video", "defense_notes")
TAMANOS = {nombre: 900 for nombre in OCHO}  # bytes
sin_licencia = {nombre: 900 for nombre in OCHO if nombre != "LICENSE"}
BASE = {"case_id": "CASO-PER-052-4B", "tamanos": TAMANOS, "exit_code": 0, "cpn4c_score": 80}
CASOS = {
    "completo": BASE,
    "archivo_adicional": {**BASE, "tamanos": {**TAMANOS, "notas.txt": 0}},
    "ocho_sin_licencia": {**BASE, "tamanos": {**sin_licencia, "logo.png": 5000}},
    "model_card_vacia": {**BASE, "tamanos": {**TAMANOS, "model_card": 0}},
    "comando_con_error": {**BASE, "exit_code": 1},
    "copiloto_79": {**BASE, "cpn4c_score": 79},
}

for nombre, record in CASOS.items():
    print("S52-T4-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t4-b-e1.py",
          code: `def estado(record: dict) -> str:
    tamanos = record["tamanos"]
    completo = all(tamanos.get(nombre, 0) > 0 for nombre in OCHO)
    meets_contract = completo and record["exit_code"] == 0 and record["cpn4c_score"] >= 80
    return "PASS" if meets_contract else "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE"

OCHO = ("architecture.md", "README", "ADR", "system_card",
        "model_card", "LICENSE", "demo_video", "defense_notes")
TAMANOS = {nombre: 900 for nombre in OCHO}  # bytes
sin_licencia = {nombre: 900 for nombre in OCHO if nombre != "LICENSE"}
BASE = {"case_id": "CASO-PER-052-4B", "tamanos": TAMANOS, "exit_code": 0, "cpn4c_score": 80}
CASOS = {
    "completo": BASE,
    "archivo_adicional": {**BASE, "tamanos": {**TAMANOS, "notas.txt": 0}},
    "ocho_sin_licencia": {**BASE, "tamanos": {**sin_licencia, "logo.png": 5000}},
    "model_card_vacia": {**BASE, "tamanos": {**TAMANOS, "model_card": 0}},
    "comando_con_error": {**BASE, "exit_code": 1},
    "copiloto_79": {**BASE, "cpn4c_score": 79},
}

for nombre, record in CASOS.items():
    print("S52-T4-B", nombre, estado(record))
`,
          output: `S52-T4-B completo PASS
S52-T4-B archivo_adicional PASS
S52-T4-B ocho_sin_licencia BLOCK_INCOMPLETE_EVIDENCE_BUNDLE
S52-T4-B model_card_vacia BLOCK_INCOMPLETE_EVIDENCE_BUNDLE
S52-T4-B comando_con_error BLOCK_INCOMPLETE_EVIDENCE_BUNDLE
S52-T4-B copiloto_79 BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`,
        },
      },
      {
        id: "S52-T4-B-E2",
        subtopicId: "S52-T4-B",
        kind: "independent",
        title: "Tres rutas de bundle (PASS / BLOCK / MISSING)",
        preamble:
          "- **Contexto:** la entrega pasa por varias manos, y algunos datos todavía no llegan: nadie ejecutó el comando o falta una nota.\n- **Meta:** completar `assess` para que separe una entrega que incumple de una que espera un dato.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** mira primero lo que ya incumple; un código de salida 0 es un resultado y no un hueco.",
        instruction:
          "S52-T4-B-E2 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Un artefacto ausente devuelve `BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`.\n2. Un código de salida distinto de 0 o una nota menor que 80, también.\n3. Si nada incumple, reúne los campos en `None`.\n4. Devuelve `MISSING:` con sus nombres en orden alfabético, o `PASS`.",
        hint: "El 0 vuelve a tener un significado propio. Aquí es la mejor respuesta posible.",
        hints: [
          "Recorre las notas con `valor is not None and valor < 80` antes de buscar huecos.",
          "`OCHO - record[\"artefactos\"]` da los artefactos que no llegaron.",
        ],
        edgeCases: [
          "Código de salida 0, que es correcto.",
          "Una nota baja y otra sin registrar.",
          "El comando que nadie ejecutó todavía.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la respuesta que corresponde a cada uno: `BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`, `MISSING:…`, `PASS`.",
        feedback:
          "El starter leía el código 0 como si faltara y pedía ejecutar un comando que había terminado bien. Es el mismo descuido del 0 en la copia de seguridad, y aparece cada vez que se usa `not` con un número.",
        retrospective:
          "La nota que falta se espera, y la nota baja se trabaja. Pregunta: con el copiloto en 70 y la defensa sin nota, ¿agendas la defensa? Todavía no, porque el 70 ya impide aprobar y conviene resolverlo antes.",
        starterCode: {
          language: 'python',
          title: "s52-t4-b-e2.py",
          code: `# CASO-PER-052 · Tres rutas de bundle (PASS / BLOCK / MISSING)
# DEFECT: lee el código 0 como un hueco
def assess(record: dict) -> str:
    missing = sorted(campo for campo in CAMPOS if not record[campo])
    if missing:
        return "MISSING:" + ",".join(missing)
    if OCHO - record["artefactos"]:
        return "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE"
    return "PASS"

CAMPOS = ("exit_code", "cpn4c_score", "defense_score")
OCHO = {"architecture.md", "README", "ADR", "system_card",
        "model_card", "LICENSE", "demo_video", "defense_notes"}
BASE = {
    "case_id": "CASO-PER-052-4B",
    "artefactos": OCHO,
    "exit_code": 0,
    "cpn4c_score": 84,
    "defense_score": 88,
}
CASOS = {
    "aprobado": BASE,
    "falta_adr": {**BASE, "artefactos": OCHO - {"ADR"}},
    "comando_con_error": {**BASE, "exit_code": 2},
    "nadie_lo_ejecuto": {**BASE, "exit_code": None},
    "sin_defensa": {**BASE, "defense_score": None},
    "dos_huecos": {**BASE, "exit_code": None, "cpn4c_score": None},
    "defensa_baja": {**BASE, "defense_score": 72},
    "copiloto_bajo_y_sin_defensa": {**BASE, "cpn4c_score": 70, "defense_score": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t4-b-e2.py",
          code: `def assess(record: dict) -> str:
    codigo = record["exit_code"]
    notas = [record["cpn4c_score"], record["defense_score"]]
    if (
        OCHO - record["artefactos"]
        or (codigo is not None and codigo != 0)
        or any(nota is not None and nota < 80 for nota in notas)
    ):
        return "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE"
    missing = sorted(campo for campo in CAMPOS if record[campo] is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS"

CAMPOS = ("exit_code", "cpn4c_score", "defense_score")
OCHO = {"architecture.md", "README", "ADR", "system_card",
        "model_card", "LICENSE", "demo_video", "defense_notes"}
BASE = {
    "case_id": "CASO-PER-052-4B",
    "artefactos": OCHO,
    "exit_code": 0,
    "cpn4c_score": 84,
    "defense_score": 88,
}
CASOS = {
    "aprobado": BASE,
    "falta_adr": {**BASE, "artefactos": OCHO - {"ADR"}},
    "comando_con_error": {**BASE, "exit_code": 2},
    "nadie_lo_ejecuto": {**BASE, "exit_code": None},
    "sin_defensa": {**BASE, "defense_score": None},
    "dos_huecos": {**BASE, "exit_code": None, "cpn4c_score": None},
    "defensa_baja": {**BASE, "defense_score": 72},
    "copiloto_bajo_y_sin_defensa": {**BASE, "cpn4c_score": 70, "defense_score": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `aprobado PASS
falta_adr BLOCK_INCOMPLETE_EVIDENCE_BUNDLE
comando_con_error BLOCK_INCOMPLETE_EVIDENCE_BUNDLE
nadie_lo_ejecuto MISSING:exit_code
sin_defensa MISSING:defense_score
dos_huecos MISSING:cpn4c_score,exit_code
defensa_baja BLOCK_INCOMPLETE_EVIDENCE_BUNDLE
copiloto_bajo_y_sin_defensa BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`,
        },
      },
      {
        id: "S52-T4-B-E3",
        subtopicId: "S52-T4-B",
        kind: "transfer",
        title: "Decide bundle: CONTINUE o DEFENSE",
        preamble:
          "- **Contexto:** recibes el listado de archivos tal como sale de la carpeta y el acta de la defensa.\n- **Meta:** decidir en `decide` entre `CONTINUE`, `BLOCK_INCOMPLETE_EVIDENCE_BUNDLE` y `SCHEDULE_TECHNICAL_DEFENSE`.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los listados; quien construyó el proyecto no puede ser quien lo aprueba.",
        instruction:
          "S52-T4-B-E3 · Salida: una línea por caso, con su nombre y su respuesta.\n1. Lee cada línea `ruta bytes` y quédate con las que tienen más de 0 bytes.\n2. Usa `RUTAS` para comprobar que está cada artefacto.\n3. Un artefacto ausente o una nota menor que 80 devuelve `BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`.\n4. Si falta la nota de la defensa o quien revisa es el autor, devuelve `SCHEDULE_TECHNICAL_DEFENSE`.",
        hint: "`RUTAS` relaciona cada artefacto con el lugar donde debe estar. Un archivo con otro nombre no lo reemplaza.",
        hints: [
          "Separa con `linea.rsplit(\" \", 1)`, porque el tamaño es siempre la última parte.",
          "`set(RUTAS.values()) <= llenos` comprueba los ocho a la vez.",
        ],
        edgeCases: [
          "Un `README.md` de 0 bytes.",
          "Un acta en la que el autor se califica a sí mismo.",
          "Falta el video y también falta la defensa.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la respuesta que corresponde a cada uno: `BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`, `CONTINUE`, `SCHEDULE_TECHNICAL_DEFENSE`.",
        feedback:
          "El starter buscaba el nombre dentro del texto, y un README vacío también aparece en el listado. Tampoco miraba quién firmó el acta. Una nota de 95 puesta por el autor no dice si otra persona pudo ejecutar el proyecto.",
        retrospective:
          "El paquete se lee del listado, y la aprobación viene de otra persona. Pregunta: con todo entregado y sin acta, ¿el proyecto está mal? No, está listo para la defensa, y por eso la respuesta es agendarla.",
        starterCode: {
          language: 'python',
          title: "s52-t4-b-e3.py",
          code: `# CASO-PER-052 · Decide bundle: CONTINUE o DEFENSE
# DEFECT: busca nombres en el texto y no mira quién firmó
def decide(listado: str, acta: dict) -> str:
    if any(ruta not in listado for ruta in RUTAS.values()):
        return "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE"
    return "CONTINUE" if acta["nota"] else "SCHEDULE_TECHNICAL_DEFENSE"

CASE_ID = "CASO-PER-052-4B"
RUTAS = {
    "architecture.md": "docs/architecture.md",
    "README": "README.md",
    "ADR": "docs/adr-001.md",
    "system_card": "docs/system_card.md",
    "model_card": "docs/model_card.md",
    "LICENSE": "LICENSE",
    "demo_video": "demo/demo.mp4",
    "defense_notes": "docs/defense_notes.md",
}

def listado(**cambios: int) -> str:
    return "\\n".join(f"{ruta} {cambios.get(nombre, 900)}" for nombre, ruta in RUTAS.items())

ACTA = {"autor": "ana", "revisa": "luis", "nota": 88}
sin_video = "\\n".join(linea for linea in listado().splitlines() if "demo.mp4" not in linea)
CASOS = {
    "aprobado": (listado(), ACTA),
    "readme_vacio": (listado(README=0), ACTA),
    "sin_video": (sin_video, ACTA),
    "sin_defensa": (listado(), {**ACTA, "nota": None}),
    "se_califica_solo": (listado(), {**ACTA, "revisa": "ana", "nota": 95}),
    "nota_baja": (listado(), {**ACTA, "nota": 71}),
    "sin_video_ni_defensa": (sin_video, {**ACTA, "nota": None}),
}

for nombre, partes in CASOS.items():
    print(nombre, decide(*partes))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s52-t4-b-e3.py",
          code: `def decide(listado: str, acta: dict) -> str:
    llenos = set()
    for linea in listado.splitlines():
        ruta, tamano = linea.rsplit(" ", 1)
        if int(tamano) > 0:
            llenos.add(ruta)
    nota = acta["nota"]
    if not set(RUTAS.values()) <= llenos or (nota is not None and nota < 80):
        return "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE"
    if nota is None or acta["revisa"] == acta["autor"]:
        return "SCHEDULE_TECHNICAL_DEFENSE"
    return "CONTINUE"

CASE_ID = "CASO-PER-052-4B"
RUTAS = {
    "architecture.md": "docs/architecture.md",
    "README": "README.md",
    "ADR": "docs/adr-001.md",
    "system_card": "docs/system_card.md",
    "model_card": "docs/model_card.md",
    "LICENSE": "LICENSE",
    "demo_video": "demo/demo.mp4",
    "defense_notes": "docs/defense_notes.md",
}

def listado(**cambios: int) -> str:
    return "\\n".join(f"{ruta} {cambios.get(nombre, 900)}" for nombre, ruta in RUTAS.items())

ACTA = {"autor": "ana", "revisa": "luis", "nota": 88}
sin_video = "\\n".join(linea for linea in listado().splitlines() if "demo.mp4" not in linea)
CASOS = {
    "aprobado": (listado(), ACTA),
    "readme_vacio": (listado(README=0), ACTA),
    "sin_video": (sin_video, ACTA),
    "sin_defensa": (listado(), {**ACTA, "nota": None}),
    "se_califica_solo": (listado(), {**ACTA, "revisa": "ana", "nota": 95}),
    "nota_baja": (listado(), {**ACTA, "nota": 71}),
    "sin_video_ni_defensa": (sin_video, {**ACTA, "nota": None}),
}

for nombre, partes in CASOS.items():
    print(nombre, decide(*partes))
`,
          output: `aprobado CONTINUE
readme_vacio BLOCK_INCOMPLETE_EVIDENCE_BUNDLE
sin_video BLOCK_INCOMPLETE_EVIDENCE_BUNDLE
sin_defensa SCHEDULE_TECHNICAL_DEFENSE
se_califica_solo SCHEDULE_TECHNICAL_DEFENSE
nota_baja BLOCK_INCOMPLETE_EVIDENCE_BUNDLE
sin_video_ni_defensa BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`,
        },
      },
    ],
  },
  youDo: {
    title: "CP-FINAL · Enterprise Relationship & Operations Intelligence Platform (portfolio defendible)",
    context: "Construyes una versión pequeña de la plataforma que corre de principio a fin con cuatro casos sintéticos. Un caso entra por `intake`, pasa por `er`, `relationship` y `triage`, y llega a `copilot`, que propone con citas. Tú escribes siete funciones, el expediente y los ocho artefactos. El programa termina con la lista de revisiones que aún fallan y una decisión. Después puedes repetir el mismo armado con tus propios proyectos de S01 a S51.",
    objectives: [
      "Unir cuatro contextos en un recorrido que da el mismo resultado después de guardarse y volverse a leer.",
      "Proponer coincidencias entre registros sin etiquetar fraude ni parentesco.",
      "Leer una bitácora, un simulacro y un informe de pruebas, y dar en cada uno la respuesta que corresponde.",
      "Escribir ocho artefactos con contenido y ejecutar el proyecto desde una carpeta limpia.",
      "Explicar una decisión con lo que elegiste, lo que descartaste, lo que perdiste y qué parte hiciste tú.",
    ],
    requirements: [
      "Usa solo los datos sintéticos de `CASO-PER-052` y la biblioteca estándar. No agregues datos de personas reales.",
      "Completa `er`, `relationship`, `triage`, `copilot`, `revisar_bitacora`, `revisar_simulacro` y `revisar_suite` sin cambiar el armado.",
      "Escribe el trabajo de cada interesado, tu contribución y un trade-off (algo que ganaste a cambio de perder otra cosa) en `EXPEDIENTE`.",
      "Crea la carpeta `entrega` con `architecture.md`, `README`, `ADR`, `system_card`, `model_card`, `LICENSE`, `demo_video` y `defense_notes`. En `demo_video` puedes guardar el enlace al video.",
      "Mientras quede una revisión pendiente o una nota menor que 80, la decisión es `BLOCK_INCOMPLETE_EVIDENCE_BUNDLE`.",
      "Con todo completo y sin notas, la decisión es `SCHEDULE_TECHNICAL_DEFENSE`. Pide a otra persona que ejecute tu README y te haga preguntas durante 15 a 20 minutos.",
      "La decisión `READY` aparece solo cuando esa persona anota 80 o más en `defensa_final` y el copiloto de S51 tiene también su nota aprobada. No escribas tú esas notas.",
      "En `defense_notes`, anota el riesgo que queda, quién lo vigila y en qué caso volverías a la versión anterior.",
    ],
    starterCode: `import json
from pathlib import Path
from statistics import median

CASE_ID = "CASO-PER-052"
PERSONAS = {"ana", "luis"}
PROHIBIDAS = {"fraude", "parentesco"}
LAYERS = ("unit", "contract", "integration", "evals", "red_team", "performance")
OCHO = ("architecture.md", "README", "ADR", "system_card",
        "model_card", "LICENSE", "demo_video", "defense_notes")
CASOS = [  # registros sintéticos; ttr en minutos, antes y después de tu cambio
    {"case_id": "C-01", "alias": "Bodega Sol", "contacto": "555-0101", "antes": 97, "despues": 61},
    {"case_id": "C-02", "alias": "Taller Río", "contacto": "555-0102", "antes": 88, "despues": 40},
    {"case_id": "C-03", "alias": "Bodega El Sol", "contacto": "5550101", "antes": 90, "despues": 42},
    {"case_id": "C-04", "alias": "Bodega Sol 2", "contacto": "555 0101", "antes": 95, "despues": 44},
]
# Lo que ya está medido en tu simulacro y en tus pruebas
SIMULACRO = {"copia_restaurada": "07:00", "caida": "10:00", "rollback_listo": "10:08", "servicio_ok": "10:11"}
SUITE = {capa: {"ejecutadas": 12, "fallidas": 0} for capa in LAYERS}
# Lo que escribes tú
EXPEDIENTE = {
    "interesados": {"ops": "", "relationship": "", "privacy": ""},  # el trabajo de cada uno
    "contribucion": "",                                             # qué hiciste tú
    "trade_off": {"elegi": "", "descarte": "", "perdi": ""},
    "carpeta": "entrega",                                           # carpeta con los ocho artefactos
}
# Lo que escribe otra persona: déjalo en None hasta tener su nota
NOTAS = {"copiloto_s51": None, "defensa_final": None}

def er(recibidos: list) -> list:
    # Completa: propone una pareja (a, b), con a < b, por cada contacto igual tras quitar lo que no es dígito
    return []

def relationship(parejas: list, casos: list) -> dict:
    # Completa: {case_id: lista ordenada de vecinos}, con [] para los casos sin vecinos
    return {}

def triage(grafo: dict) -> list:
    # Completa: case_id con más vecinos primero; en empate, orden alfabético
    return []

def copilot(case_id: str, grafo: dict) -> dict:
    # Completa: {"case_id", "cita", "propone"}. cita = vecinos; propone "revisar" si hay cita,
    #           y "pedir_documento" si no la hay
    return {}

def revisar_bitacora(bitacora: list) -> str:
    # Completa: BLOCK_AUTOMATED_RISK_DECISION, REQUEST_HUMAN_REVIEW o PASS
    return "PASS"

def revisar_simulacro(hechos: dict) -> str:
    # Completa: NO_GO_RESILIENCE, RUN_DISASTER_EXERCISE o PASS (4 horas de RPO, 15 minutos de RTO)
    return "PASS"

def revisar_suite(suite: dict) -> str:
    # Completa: BLOCK_FINAL_ON_P0_P1 si algo falla, FIX_AND_RERUN_REGRESSION si una capa no corrió, o PASS
    return "PASS"

# --- El armado de aquí abajo ya está completo: léelo, no lo cambies ---
def intake(casos: list) -> list:
    """Publica case.received.v1: solo sale lo que er necesita."""
    return [{"evento": "case.received.v1", "case_id": c["case_id"], "contacto": c["contacto"]} for c in casos]

def reporting(casos: list) -> dict:
    return {"antes": median(c["antes"] for c in casos), "despues": median(c["despues"] for c in casos)}

def correr(casos: list) -> dict:
    grafo = relationship(er(intake(casos)), casos)
    return {"grafo": grafo, "cola": triage(grafo), "fichas": [copilot(c, grafo) for c in triage(grafo)]}

def carpeta_incompleta(carpeta: str) -> list:
    base = Path(carpeta)
    return [n for n in OCHO if not (base / n).is_file() or (base / n).stat().st_size == 0]

def revisar() -> list[str]:
    """Nombres de las revisiones que aún fallan."""
    corrida = correr(CASOS)
    vuelta = json.loads(json.dumps(corrida))  # se guarda, se cae y se vuelve a leer
    cita, decide = ("copilot", "cita", "C-03"), ("ana", "decide", "llamar")
    exp = EXPEDIENTE
    revisiones = {
        "er": er(intake(CASOS)) == [("C-01", "C-03"), ("C-01", "C-04"), ("C-03", "C-04")]
        and er(intake(CASOS[:2])) == [],
        "relationship": relationship([("C-01", "C-04"), ("C-01", "C-03")], CASOS)
        == {"C-01": ["C-03", "C-04"], "C-02": [], "C-03": ["C-01"], "C-04": ["C-01"]},
        "triage": triage({"C-02": [], "C-04": ["C-01"], "C-01": ["C-03", "C-04"], "C-03": ["C-01"]})
        == ["C-01", "C-03", "C-04", "C-02"],
        "copilot": copilot("C-02", {"C-02": []}) == {"case_id": "C-02", "cita": [], "propone": "pedir_documento"}
        and copilot("C-03", {"C-03": ["C-01"]}) == {"case_id": "C-03", "cita": ["C-01"], "propone": "revisar"},
        "recorrido": corrida["cola"] == ["C-01", "C-03", "C-04", "C-02"] and vuelta == corrida,
        "bitacora": [revisar_bitacora(b) for b in (
            [cita, decide],
            [cita],
            [decide, cita],
            [cita, ("triage", "decide", "cerrar"), decide],
            [cita, ("er", "etiqueta", "parentesco")],
            [cita, ("triage", "etiqueta", "fraude"), decide],
        )] == ["PASS", "REQUEST_HUMAN_REVIEW"] + ["BLOCK_AUTOMATED_RISK_DECISION"] * 4,
        "simulacro": [revisar_simulacro(h) for h in (
            SIMULACRO,
            {**SIMULACRO, "servicio_ok": "11:00"},
            {**SIMULACRO, "copia_restaurada": "05:00"},
            {k: v for k, v in SIMULACRO.items() if k != "servicio_ok"},
            {"caida": "10:00", "copia_restaurada": "05:00"},
            {**SIMULACRO, "copia_restaurada": "06:00", "servicio_ok": "10:15"},
        )] == ["PASS", "NO_GO_RESILIENCE", "NO_GO_RESILIENCE", "RUN_DISASTER_EXERCISE", "NO_GO_RESILIENCE", "PASS"],
        "suite": [revisar_suite(s) for s in (
            SUITE,
            {**SUITE, "red_team": {"ejecutadas": 12, "fallidas": 1}},
            {**SUITE, "performance": {"ejecutadas": 0, "fallidas": 0}},
            {"unit": {"ejecutadas": 3, "fallidas": 1}},
        )] == ["PASS", "BLOCK_FINAL_ON_P0_P1", "FIX_AND_RERUN_REGRESSION", "BLOCK_FINAL_ON_P0_P1"],
        "expediente": all(t.strip() for t in [*exp["interesados"].values(), exp["contribucion"], *exp["trade_off"].values()]),
        "carpeta": not carpeta_incompleta(exp["carpeta"]),
    }
    return [nombre for nombre, cumple in revisiones.items() if not cumple]

def decision(pendientes: list, notas: dict) -> str:
    if pendientes or any(n is not None and n < 80 for n in notas.values()):
        return "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE"
    if None in notas.values():
        return "SCHEDULE_TECHNICAL_DEFENSE"
    return "READY"

corrida = correr(CASOS)
print(CASE_ID, "cola", corrida["cola"])
print("fichas", corrida["fichas"])
print("ttr", reporting(CASOS))
print("artefactos que faltan", carpeta_incompleta(EXPEDIENTE["carpeta"]))
pendientes = revisar()
print("revisiones pendientes", len(pendientes), pendientes)
print("decision", decision(pendientes, NOTAS))
`,
    portfolioNote: "Guarda la salida del programa con cero revisiones pendientes, la carpeta `entrega` y el acta de la defensa con el nombre de quien la hizo. Para ampliarlo con tus propios proyectos, reparte unas 80 horas en cuatro etapas:\n\n- interesados y no-go\n- contextos conectados y decisión humana\n- pruebas y simulacro\n- demostración, documentos y defensa\n\nEl `READY` de este programa dice que tu entrega está completa y que otra persona la aprobó. No certifica un nivel profesional.",
    rubric: [
      { criterion: "Corrección: las diez revisiones del programa pasan sin cambiar el armado", weight: "35%" },
      { criterion: "Datos y casos límite: contactos con otro formato, casos sin vecinos, capas sin ejecutar y horas que faltan", weight: "20%" },
      { criterion: "Pruebas: cada función tiene una prueba propia que falla si se rompe", weight: "15%" },
      { criterion: "Diseño: contextos separados, eventos con versión y trade-off explicado", weight: "10%" },
      { criterion: "Reproducibilidad: otra persona ejecuta el README en una carpeta limpia", weight: "10%" },
      { criterion: "Comunicación y límites: demostración de 10 minutos, contribución propia y riesgo que queda", weight: "10%" },
    ],
    retrospective:
      "Antes de pedir la defensa, responde tres preguntas. (1) Quita la limpieza del contacto en `er` y ejecuta: ¿qué revisiones fallan y qué vería quien atiende la cola? (2) ¿Qué ganaste y qué perdiste al unir registros solo por el contacto? Dos familias pueden compartir un teléfono. (3) ¿Qué falta para usar esto con datos reales? Piensa en permisos, en cuánto tiempo se guardan los datos y en quién atiende un reclamo.",
  },
  selfCheck: {
    questions: [
      {
        question: "El equipo quiere dar por revalidado CF-1 en CASO-PER-052. ¿Qué evidencia lo permite?",
        options: [
          "La tabla de interesados de S13, firmada por quien dirigió el proyecto, porque ya fue aprobada una vez",
          "Tres interesados con su métrica y un acta de la reunión, aunque la baseline se midió otra vez este mes",
          "Una lista actual de métricas, con el registro de cambios pendiente de completar después del lanzamiento",
          "Los tres interesados obligatorios confirmados, una razón por cambio y la huella de la baseline intacta",
        ],
        correctIndex: 3,
        explanation: "La revalidación mira tres cosas: que cada interesado obligatorio esté confirmado, que cada cambio tenga su razón y que la baseline siga siendo la firmada. La tabla de S13 describe a otros interesados. Medir otra vez la baseline cambia la referencia, y dejar el registro de cambios para después impide saber qué cambió.",
      },
      {
        question: "`triage` lee directamente la tabla de `er`, y la conexión entre los dos no tiene prueba de contrato. ¿Qué corresponde?",
        options: [
          "Seguir, y anotar en el README que `triage` depende de la tabla de `er` hasta la próxima versión",
          "STOP_INTEGRATION_RELEASE, porque la base compartida ya incumple la regla del proyecto y la prueba que falta se pide después",
          "MAP_BOUNDED_CONTEXTS, porque falta una prueba y todavía no se sabe si la conexión funciona",
          "Escribir más pruebas en `intake`, para que el total alcance diez y la integración pueda seguir",
        ],
        correctIndex: 1,
        explanation: "La base compartida es un incumplimiento conocido, así que se atiende antes que la prueba que falta. Con `MAP_BOUNDED_CONTEXTS` bastaría si solo faltara la prueba. Una nota en el README no evita que un cambio en `er` rompa a `triage`, y las pruebas de `intake` no cubren esa conexión.",
      },
      {
        question: "El proyecto final tiene 95 y el copiloto de S51 tiene 70. El mínimo es 80. ¿Se aprueba el proyecto final?",
        options: [
          "Sí, porque el promedio de las dos notas es 82.5 y supera el mínimo que pide el curso",
          "Sí, porque el copiloto pertenece a S51 y su nota ya no se mira en esta sección",
          "No, porque cada nota necesita 80 por separado y la del copiloto no llega",
          "No, porque el proyecto final necesita 100 cuando otra nota queda por debajo de 80",
        ],
        correctIndex: 2,
        explanation: "Las dos notas se miran por separado, y 70 no alcanza el mínimo de 80. El promedio de 82.5 esconde justo ese problema. La nota de S51 se pide aquí porque el copiloto forma parte de la plataforma. Ninguna regla exige 100.",
      },
      {
        question: "En CASO-PER-052-3B con availability=0.999, slo=0.995, backup_age_h=3, rpo_h=4, recovery_min=11, rto_min=15 y restore_verified=True, ¿qué corresponde?",
        options: [
          "PASS: las tres medidas cumplen su límite y la restauración quedó comprobada en el mismo simulacro",
          "NO_GO_RESILIENCE: una copia de 3 horas pierde datos, y el RPO pide no perder ninguno",
          "NO_GO_RESILIENCE: 11 minutos sin servicio superan lo que permite un SLO de 0.995",
          "RUN_DISASTER_EXERCISE: falta anotar cuánto tardó el rollback antes de poder decidir",
        ],
        correctIndex: 0,
        explanation: "La disponibilidad supera el SLO, 3 horas caben en un RPO de 4 y 11 minutos caben en un RTO de 15. El RTO se mide hasta que el servicio vuelve a funcionar, no hasta que termina el rollback, así que `recovery_min` basta. Un RPO de 4 horas acepta perder hasta 4 horas de datos. El SLO ya se compara con la disponibilidad medida.",
      },
      {
        question: "Una viñeta de CV dice «bajé el TTR de 97 a 40 minutos». Las corridas de antes fueron 97, 88 y 90, y las de después 61, 40 y 42. ¿Qué corresponde?",
        options: [
          "Aceptarla, porque los dos números aparecen en corridas guardadas con los mismos casos",
          "Aceptarla si la demostración dura menos de 10 minutos y muestra las seis corridas",
          "Pedir solo la contribución personal, porque las cifras ya tienen su fuente anotada",
          "Rechazarla: compara la peor corrida con la mejor, y las medianas son 90 y 42",
        ],
        correctIndex: 3,
        explanation: "La respuesta es `REJECT_UNSUPPORTED_PORTFOLIO_CLAIM`. Que un número exista en los datos no lo hace representativo: tomar la peor corrida de antes y la mejor de después exagera casi cualquier cambio. Con las medianas, la mejora va de 90 a 42 y se puede defender. La duración de la demostración y la contribución personal se revisan aparte.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "GitHub: README del repositorio",
        url: "https://docs.github.com/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        note: "Qué debe encontrar otra persona al abrir tu proyecto",
      },
      {
        label: "Modelo C4",
        url: "https://c4model.com/",
        note: "Los niveles de diagrama para architecture.md",
      },
      {
        label: "Architecture Decision Records",
        url: "https://adr.github.io/",
        note: "Plantillas para escribir una decisión con sus alternativas",
      },
      {
        label: "Martin Fowler: Contract Test",
        url: "https://martinfowler.com/bliki/ContractTest.html",
        note: "Qué comprueba una prueba de contrato y cada cuánto se ejecuta (T2-A)",
      },
      {
        label: "NIST Secure Software Development Framework",
        url: "https://csrc.nist.gov/Projects/ssdf",
        note: "Prácticas para verificar y publicar software con seguridad",
      },
      {
        label: "12factor App",
        url: "https://12factor.net/",
        note: "Configuración y dependencias que permiten repetir la instalación",
      },
      {
        label: "Choose a License",
        url: "https://choosealicense.com/",
        note: "Ayuda para elegir la licencia del repositorio",
      },
      {
        label: "SRE Book: Data Integrity",
        url: "https://sre.google/sre-book/data-integrity/",
        note: "Por qué se prueba la restauración y no solo la copia (T3-B)",
      },
      {
        label: "PyArcana: repositorio del curso (CP-FINAL)",
        url: "https://github.com/PillB/pyarcana",
        note: "Código fuente del curso y de esta sección, s52-career-strategy",
      },
    ],
    books: [
      { label: "Designing Data-Intensive Applications", note: "Cómo se comparan alternativas en sistemas de datos" },
      { label: "Site Reliability Engineering", note: "SLO, copias de seguridad y simulacros" },
    ],
    courses: [
      { label: "MIT 6.100L — Introduction to CS and Programming Using Python", url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/", note: "Repaso de funciones y pruebas" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python/", note: "Pruebas unitarias y proyecto final propio" },
      { label: "Google SRE Book (gratis) — Reliability & DR", url: "https://sre.google/sre-book/table-of-contents/", note: "Índice completo, con los capítulos de emergencias y pruebas" },
      { label: "Coursera — Software Design and Architecture (UAlberta specializations)", url: "https://www.coursera.org/specializations/software-design-architecture", note: "Diseño y arquitectura de software, con ejercicios en Java" },
    ],
  },
}
