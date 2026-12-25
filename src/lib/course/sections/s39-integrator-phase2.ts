/**
 * S39 — Responsible ML Case Triage y cierre de nivel
 *
 * The filename and the exported id ("integrator-phase2") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section39: CourseSection = {
  id: "integrator-phase2",
  index: 39,
  title: "Responsible ML Case Triage y cierre de nivel",
  shortTitle: "Case Triage N3",
  tagline: "Triaje responsable de casos con aprendizaje automático (Responsible ML Case Triage): baseline, calibración, abstención, monitoreo y revisión humana. Cierra el nivel 3 (N3) con la regresión de S27 a S39 y CF-3, el control de cierre",
  estimatedHours: 9,
  level: "Integración avanzada",
  phase: 2,
  icon: "Award",
  accentColor: "bg-gradient-to-br from-violet-500 to-fuchsia-900",
  jobRelevance:
    "En un equipo de riesgo o de calidad de datos (fintech, banca o retail en Perú), un modelo sirve si alguien puede defender lo que prioriza. Aquí unes las piezas de S27 a S38 en un triaje completo: ingreso de registros, resolución de entidades (ER), grafo, features, modelo y cola humana. El score solo ordena la revisión y no declara fraude ni parentesco. Entregas evidencia que otra persona puede volver a correr, y es esa persona quien cierra el nivel.",
  learningOutcomes: [
    { text: "Ensamblar el flujo canónico intake → ER → grafo → features → score → cola, con un contrato de datos en cada frontera" },
    { text: "Registrar el responsable, la versión semver y la política de compatibilidad de cada artefacto del triaje" },
    { text: "Armar la cola y el paquete de evidencia con las cuatro capas de S35, sin mostrar solo un número" },
    { text: "Operar la decisión automática, el override humano, el feedback y la apelación con un registro de auditoría" },
    { text: "Aplicar la lista de comprobación de privacidad, equidad por grupos y seguridad antes de abrir la cola" },
    { text: "Detectar drift, pasar a `human_only` ante un incidente y volver a la versión anterior del modelo y del umbral" },
    { text: "Definir criterios de aceptación, una demo de tres caminos y la regresión de S27 a S39 con sus comandos" },
    { text: "Publicar las fichas (*cards*) de modelo, datos y sistema, las métricas de valor y un post mórtem que busca causas de proceso" },
    { text: "Dejar listo el expediente de CF-3, el control de cierre del nivel 3, sin autodeclarar la promoción" },
  ],
  theory: [
    {
            heading: "El día a día no es reentrenar el modelo: es decidir caso por caso",
      paragraphs: [
        "En un equipo de riesgo, casi nadie pasa el día ajustando el **ranker**, el modelo que ordena los casos por prioridad. El día se va en mirar casos concretos, decidir cuáles necesitan atención y dejar escrito por qué. Esta sección arma ese sistema completo y cierra el nivel: ingreso de registros (intake), resolución de entidades (ER), grafo, features, score y cola humana.",
        "La pieza central es el **paquete de evidencia** (`packet` en el código), es decir, la ficha de caso de S35 lista para la cola. Guarda sus cuatro capas: la evidencia, con los hechos y el camino en el grafo; la contribución del modelo; la incertidumbre; y el espacio donde la persona que revisa deja su decisión. Con un número suelto, esa persona solo puede confiar en el modelo; con el paquete puede juzgar el caso.",
        "Por eso el sistema se mide también por algo que ninguna métrica de ranking recoge: si un revisor puede sostener su decisión frente a quien la cuestione, incluida la persona afectada. Para eso hacen falta una vía de apelación, un registro de quién decidió qué y un modo solo humano, en el que el sistema entrega el caso sin proponer una acción.",
        "En operación se vigila el **drift**, la deriva entre lo que entra hoy y lo que entraba cuando validaste el modelo. Un modelo que funcionaba puede degradarse porque cambió el mundo, sin que nadie toque el código. La equidad se vigila igual: es una métrica por grupo que se mira mientras el sistema siga en uso, además de la revisión previa al lanzamiento.",
        "La pregunta que cierra el nivel es la que hará quien evalúe tu trabajo: **¿puede un revisor defender esta decisión con lo que el sistema le entregó?** Tú dejas el expediente completo, y el cierre lo declara una revisión externa.",
      ],
      callout: {
        type: "info",
        title: "Cómo se cierra el nivel 3",
        content:
          "El nivel se cierra con tres proyectos (CP-N3-A, B y C), la regresión de S27 a S39 y **CF-3**. CF-3 es el control de cierre del Nivel 3, como CF-2 lo fue del Nivel 2 en S26. Comprueba que los contratos entre ER, grafo y triaje encajan, y lo firma un revisor externo, es decir, una persona que no escribió el código.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia. Entregable, orden de los subtemas y condiciones de promoción.",
        "**Qué recibes y qué entregas.** Recibes CP-N3-A, el motor de entity resolution que cerraste en S30, y CP-N3-B, el grafo, las features y el umbral que cerraste en S34. Entregas CP-N3-C: un triaje que corre de punta a punta, con paquetes de evidencia, registro de auditoría y fichas.",
        "**Orden de los subtemas.** T1 arma el flujo y reparte responsabilidades. T2 construye lo que ve el revisor: cola, paquete, decisión y apelación. T3 cubre riesgo y operación: privacidad, equidad, drift y modo solo humano. T4 cierra con aceptación, fichas y métricas de valor.",
        "**Promoción de nivel.** Requiere CP-N3-A, B y C, la regresión de S27 a S39 y CF-3 con revisión externa. El código revisa un expediente y dice qué falta. Marcarse uno mismo como promovido no cambia el resultado, porque la firma externa es una de las piezas.",
      ],
      code: {
        language: 'python',
        title: "s39_map_contract.py",
        code: `REQUISITOS = ("CP-N3-A", "CP-N3-B", "CP-N3-C", "regresion_S27_S39", "CF-3_revision_externa")

def faltantes(expediente):
    return [r for r in REQUISITOS if expediente.get(r) != "aprobado"]

expediente = {
    "CP-N3-A": "aprobado",
    "CP-N3-B": "aprobado",
    "CP-N3-C": "aprobado",
    "regresion_S27_S39": "aprobado",
    "CF-3_revision_externa": "pendiente",
}
print("faltan", faltantes(expediente))
expediente["autodeclarado"] = "aprobado"
print("tras autodeclararse, faltan", faltantes(expediente))`,
        output: `faltan ['CF-3_revision_externa']
tras autodeclararse, faltan ['CF-3_revision_externa']`,
      },
    },
    {
      heading: "Pipeline canónico: intake → ER → relación → features → modelo",
      figure: {
        id: "S39-triage-stages",
        caption:
          "Si una feature se calcula sobre la cola ya resuelta, el modelo entrena con su propio futuro.",
        alt:
          "Seis etapas: intake, ER, grafo, features, modelo y cola. La frontera va después del modelo, porque el score no es un veredicto y en la cola decide una persona.",
      },
      subtopicId: "S39-T1-A",
      paragraphs: [
        "El flujo canónico de N3 encadena seis etapas, y en cada frontera hay un contrato: qué entra, qué sale y quién responde. **Intake** normaliza los registros. **ER** decide si dos registros son la misma entidad, sin decir si son familia ni si alguien hizo algo malo. El **grafo** conecta entidades por lo que comparten, y las **features** resumen esas conexiones sin mirar etiquetas futuras. El **modelo** emite un score de prioridad y la **cola** entrega el caso a una persona, que decide: es el HITL (*human-in-the-loop*) de S22.",
        "El orden importa porque cada etapa confía en la anterior. Si el grafo se arma antes que ER, dos fichas de la misma persona parecen dos personas que comparten un teléfono. La feature cuenta un vínculo de más y el score sube sin que haya un hecho nuevo. La frontera entre features y modelo protege otra cosa: una feature solo puede mirar lo que se sabía al momento de decidir. Si se calcula sobre la cola ya resuelta, resume el desenlace que el modelo debía predecir, y eso es el leakage de S32.",
        "El código corre las etapas sobre tres registros sintéticos de `CASO-LIM-039-T1A`, la cola de alta de clientes de una fintech ficticia en Lima. Dos son de la misma persona, con el correo escrito distinto, y el tercero comparte el teléfono. Sin ER, la ficha principal tiene dos vínculos y score 0.97; con ER queda uno y el score baja a 0.66.",
        "La salida lleva dos marcas. `label_space` nombra las etiquetas que el sistema puede emitir, y aquí solo hay una: `needs_review`, «necesita revisión». `auto_fraud=False` prohíbe convertir el score en acusación. Un 0.66 justifica que un revisor mire el paquete, y no prueba fraude, parentesco ni intención.",
      ],
      code: {
        language: 'python',
        title: "pipeline.py",
        code: `STAGES = ("intake", "er", "relation_graph", "features", "model_score", "queue")

def intake(rows):
    return [{**r, "email": r["email"].strip().lower()} for r in rows]

def er(rows):
    # Misma entidad = mismo correo normalizado (el motor completo es el de S30)
    return [{**r, "entity": "E:" + r["email"]} for r in rows]

def relation_graph(rows, node):
    links = {}
    for r in rows:
        links.setdefault(r["phone"], set()).add(r[node])
    return links

def features(links, me):
    otros = {n for nodes in links.values() if me in nodes for n in nodes} - {me}
    return {"n_vinculos": len(otros)}

def model_score(feats):
    # Regla de juguete: base 0.35 más 0.31 por vínculo
    return round(min(1.0, 0.35 + 0.31 * feats["n_vinculos"]), 2)

def queue(case_id, score):
    return {"case_id": case_id, "score": score, "label_space": "needs_review", "auto_fraud": False}

rows = intake([
    {"record": "r1", "email": "titular1@example.pe", "phone": "ph:900"},
    {"record": "r2", "email": " Titular1@Example.pe ", "phone": "ph:900"},
    {"record": "r3", "email": "titular2@example.pe", "phone": "ph:900"},
])
print("etapas", " > ".join(STAGES))
# Error: armar el grafo con registros, sin pasar por ER
sin_er = features(relation_graph(rows, "record"), "r1")
print("error: sin ER", sin_er["n_vinculos"], "vinculos, score", model_score(sin_er))
# Corrección: primero ER, después el grafo
con_er = features(relation_graph(er(rows), "entity"), "E:titular1@example.pe")
caso = queue("CASO-LIM-039-T1A", model_score(con_er))
print("correccion: con ER", con_er["n_vinculos"], "vinculo, score", caso["score"])
print("label_space", caso["label_space"], "auto_fraud", caso["auto_fraud"])`,
        output: `etapas intake > er > relation_graph > features > model_score > queue
error: sin ER 2 vinculos, score 0.97
correccion: con ER 1 vinculo, score 0.66
label_space needs_review auto_fraud False`,
      },
      callout: {
        type: "tip",
        title: "Contratos por etapa",
        content:
          "El esquema de entrada y de salida de cada etapa lleva versión. Si ER falla, el flujo se detiene en esa frontera y deja el error en el registro de la corrida. No inventa features ni un score para poder seguir (fail-closed).",
      },
    },
    {
      heading: "Contratos, versiones y ownership (SemVer)",
      subtopicId: "S39-T1-B",
      paragraphs: [
        "Cada artefacto del triaje (motor de ER, `graph_schema`, `feature_set`, ranker, umbral y plantilla del paquete) lleva un **responsable** (`owner`), una **versión semver** (S10) y un aviso de compatibilidad (`breaking`). Sin responsable no hay a quién llamar cuando algo falla, y sin versión no se sabe qué volver a probar. Si falta el aviso, el revisor recibe un paquete que el resto del sistema ya no entiende.",
        "En semver, escrito `MAJOR.MINOR.PATCH`, un cambio incompatible sube el primer número. Si `graph_schema` elimina un tipo de nodo, los caminos guardados en paquetes anteriores dejan de existir. Por eso pasa de 2.4.0 a 3.0.0, aunque el cambio parezca pequeño. El código calcula el salto entre la versión anterior y la nueva y lo compara con el aviso `breaking`.",
        "En `CASO-LIM-039-T1B`, el inventario del equipo de Lima (`registry` en el código) tiene `er_engine` 1.2.1 (data-quality), `graph_schema` 3.0.0 (investigations), `feature_set` 3.1.0 (ml-platform) y `ranker` 2.1.0 (ml-risk). El id `fs-vN` de S32 lleva la versión principal: aquí, `fs-v3`. Publicar el cambio de `graph_schema` como 2.4.1 se rechaza. Con la versión correcta, la regresión de S27 a S39 vuelve a validar los caminos antes de reabrir la cola.",
      ],
      code: {
        language: 'python',
        title: "registry.py",
        code: `def bump(prev, new):
    a, b = [tuple(int(x) for x in v.split(".")) for v in (prev, new)]
    if b[0] > a[0]:
        return "major"
    return "minor" if b[1] > a[1] else "patch"

def release_error(meta):
    if not meta["owner"]:
        return "sin responsable"
    salto = bump(meta["prev"], meta["ver"])
    if meta["breaking"] and salto != "major":
        return "cambio incompatible publicado como " + salto
    return "ninguno"

registry = {
    "er_engine": {"prev": "1.2.0", "ver": "1.2.1", "owner": "data-quality", "breaking": False},
    "graph_schema": {"prev": "2.4.0", "ver": "3.0.0", "owner": "investigations", "breaking": True},
    "feature_set": {"prev": "3.0.0", "ver": "3.1.0", "owner": "ml-platform", "breaking": False},
    "ranker": {"prev": "2.0.3", "ver": "2.1.0", "owner": "ml-risk", "breaking": False},
}
for name, meta in registry.items():
    print(name, meta["ver"], bump(meta["prev"], meta["ver"]), meta["owner"])
# Error: el esquema del grafo rompe caminos guardados y sale como 2.4.1
print("error:", release_error({**registry["graph_schema"], "ver": "2.4.1"}))
# Corrección: el mismo cambio, con versión principal nueva
print("correccion: errores", release_error(registry["graph_schema"]))`,
        output: `er_engine 1.2.1 patch data-quality
graph_schema 3.0.0 major investigations
feature_set 3.1.0 minor ml-platform
ranker 2.1.0 minor ml-risk
error: cambio incompatible publicado como patch
correccion: errores ninguno`,
      },
      callout: {
        type: "warning",
        title: "Sin responsable",
        content:
          "Un artefacto sin `owner` bloquea el lanzamiento del triaje: nadie atiende el incidente ni firma la lista de comprobación de riesgos.",
      },
    },
    {
      heading: "Cola, evidence packet y explicación usable",
      subtopicId: "S39-T2-A",
      paragraphs: [
        "La cola ordena los casos por score y por lo que el equipo alcanza a revisar. Lo que el revisor abre es el **paquete de evidencia** (*evidence packet*), con las cuatro capas de S35. La evidencia reúne los hechos y el camino en el grafo (`evidence`, `graph_path`). La del modelo trae el `score` y lo que aportó cada feature (`model_contrib`). Después vienen la incertidumbre (`uncertainty`) y el espacio de la decisión humana (`human`).",
        "Los cortes que deciden qué entra a la cola se llaman aquí **umbrales operativos**. Se eligen en validación por el costo de equivocarse y por la capacidad del turno, como en S34. Es una decisión aparte de la calibración, que busca que el score se parezca a la frecuencia observada: primero calibras y después cortas.",
        "Esta cola tiene dos cortes. Desde 0.75 el caso va a `queue_now`, y entre 0.40 y 0.75 va a `queue_batch`, el lote de revisión del día. Esa franja cumple el papel de la banda de abstención de S34: el modelo no resuelve el caso y lo mira una persona. Por debajo de 0.40 el resultado es `skip`, prioridad baja.",
        "El paquete de `CASO-LIM-039-T2A` lleva score 0.81, evidencia `shared_phone_synth` y el camino `E1 → ph:900 → E2`, así que cae en `queue_now`. En un lote de cinco scores, el corte de 0.75 deja dos casos en cola inmediata. Con capacidad para tres, alcanza. Si la capacidad fuera uno, habría que subir el corte o pasar un caso al lote del día.",
        "Un caso con score 0.99 y nada más no entra a la cola, porque el revisor no tendría qué citar. El chequeo compara cada campo con `None` y con la lista vacía, en vez de usar `bool`. Un score de 0.0 es válido, y `bool(0.0)` es `False`: con `bool`, ese paquete completo se rechazaría.",
      ],
      code: {
        language: 'python',
        title: "evidence_packet.py",
        code: `LAYERS = {
    "evidencia": ("evidence", "graph_path"),
    "modelo": ("score", "model_contrib"),
    "incertidumbre": ("uncertainty",),
    "humano": ("human",),
}

def layers_ok(packet):
    # None o lista vacía = capa sin llenar; un score 0.0 sí cuenta
    return [name for name, keys in LAYERS.items()
            if all(packet.get(k) not in (None, []) for k in keys)]

def priority_bucket(score, thr_hi, thr_lo):
    if score >= thr_hi:
        return "queue_now"
    if score >= thr_lo:
        return "queue_batch"
    return "skip"

def queue_load(scores, thr_hi, capacity):
    n_now = sum(1 for s in scores if s >= thr_hi)
    return {"n_queue_now": n_now, "within_capacity": n_now <= capacity}

packet = {
    "case_id": "CASO-LIM-039-T2A",
    "evidence": ["shared_phone_synth", "tx_path_len_2"],
    "graph_path": ["E1", "ph:900", "E2"],
    "score": 0.81,
    "model_contrib": {"shared_phone": 0.4},
    "uncertainty": {"interval": [0.71, 0.91], "ood": False, "reason": None},
    "human": {"decision": None, "by": None},  # lo llena el revisor
}
print(packet["case_id"], packet["score"], priority_bucket(packet["score"], 0.75, 0.40))
print("capas", layers_ok(packet))
print("solo score 0.99, capas", layers_ok({"case_id": "x", "score": 0.99}))
print("score 0.0, capas", len(layers_ok({**packet, "score": 0.0})))
scores = [0.81, 0.55, 0.20, 0.92, 0.40]
print("capacidad 3", queue_load(scores, 0.75, capacity=3))
print("capacidad 1", queue_load(scores, 0.75, capacity=1))`,
        output: `CASO-LIM-039-T2A 0.81 queue_now
capas ['evidencia', 'modelo', 'incertidumbre', 'humano']
solo score 0.99, capas []
score 0.0, capas 4
capacidad 3 {'n_queue_now': 2, 'within_capacity': True}
capacidad 1 {'n_queue_now': 2, 'within_capacity': False}`,
      },
      callout: {
        type: "tip",
        title: "Paquete mínimo",
        content:
          "Para entrar a la cola hacen falta `case_id`, `score`, `evidence` y `graph_path`. Si la evidencia o el camino vienen vacíos, el caso vuelve con `REJECT_PACKET_INCOMPLETE`; el sistema no lo cierra solo.",
      },
    },
    {
      heading: "Decisión, override, feedback y apelación",
      subtopicId: "S39-T2-B",
      paragraphs: [
        "La política automática sugiere una acción: **`queue`**, revisar, o **`skip`**, dejar pasar. La persona puede confirmarla, cambiarla o escalar el caso, y su decisión prevalece. Un **override** es una decisión humana que cambia la automática. Si la persona confirma lo mismo, el evento se guarda como revisión y no cuenta como override, porque contarlo inflaría la tasa que mides en T4-B.",
        "El registro de auditoría prueba que la decisión fue de una persona. Cada evento guarda el caso, la acción automática, la final, quién actuó (`by`), por qué (`reason`) y cuándo (`ts`), igual que en S35. Una decisión humana sin `by` o sin `reason` se rechaza, porque nadie podría reconstruirla después.",
        "El **feedback** del revisor vuelve a los datos como etiqueta para entrenamientos futuros. Usarlo como feature del mismo score que originó la revisión es leakage: el modelo estaría leyendo la respuesta.",
        "En `CASO-LIM-039-T2B`, un score de 0.9 sugiere `queue` y el revisor elige `skip` por evidencia insuficiente; el registro marca el override. Aquí hay un solo corte, 0.70, para ver la precedencia sin los dos umbrales de T2-A. Si el cliente apela, el caso se reabre con **otro** revisor, porque quien decidió la primera vez no puede evaluarse a sí mismo.",
      ],
      code: {
        language: 'python',
        title: "decisions.py",
        code: `log = []

def decide(case_id, score, ts, human=None, by=None, reason=None):
    auto = "queue" if score >= 0.70 else "skip"
    if human is not None and not (by and reason):
        raise ValueError("decision humana sin by o sin reason")
    final = human if human is not None else auto
    log.append({"case_id": case_id, "auto": auto, "final": final,
                "override": final != auto, "by": by, "reason": reason, "ts": ts})
    return final

caso = "CASO-LIM-039-T2B"
print("automatica", decide(caso, 0.9, "2026-08-03T09:00"))
# Error: la persona cambia la decisión y no queda quién ni por qué
try:
    decide(caso, 0.9, "2026-08-03T09:05", human="skip")
except ValueError as e:
    print("error:", e)
# Corrección: la misma decisión, con autor y razón
print("correccion:", decide(caso, 0.9, "2026-08-03T09:06", "skip", "analyst_7", "evidencia_insuficiente"))
print("confirma", decide(caso, 0.9, "2026-08-03T09:09", "queue", "analyst_7", "camino_verificado"))
print("eventos", len(log), "overrides", sum(e["override"] for e in log))`,
        output: `automatica queue
error: decision humana sin by o sin reason
correccion: skip
confirma queue
eventos 3 overrides 1`,
      },
      callout: {
        type: "danger",
        title: "Sin registro no hay control",
        content:
          "Un override sin registro deja la decisión sin autor. Una apelación que revisa la misma persona que decidió no corrige nada.",
      },
    },
    {
      heading: "Privacidad, fairness y seguridad",
      subtopicId: "S39-T3-A",
      paragraphs: [
        "Antes de abrir el triaje a los revisores se revisan privacidad, equidad (*fairness*) y seguridad. **Minimizar** la PII es dejar en el paquete solo los campos que la decisión necesita. El **RBAC** (*role-based access control*, permisos por rol) separa lo que puede ver un revisor de lo que puede cambiar un administrador. Ningún secreto ni token va en el repositorio.",
        "La equidad se mide por grupo sintético de producto o canal: cuántos casos que no lo merecían terminaron en la cola. Ese número habla del daño que causa la cola, y no dice nada sobre la conducta del grupo.",
        "Estos controles no se compensan entre sí ni con la métrica del modelo. En el código, el primer paquete tiene AUC 0.97 y todo lo demás en regla, salvo un secreto en el repositorio, y aun así queda bloqueado. La función devuelve la lista de impedimentos, porque quien firma necesita saber qué corregir.",
        "Para `CASO-LIM-039-T3A`, `input_limits` agrupa dos límites sobre lo que entra al paquete: el tamaño de los adjuntos y la validación de las URL de evidencia. Sin esa validación, un paquete podría pedirle al servidor que abra una dirección interna; ese ataque se llama **SSRF** (*server-side request forgery*). Una lista sin impedimentos es la evidencia mínima de este lanzamiento, y la tasa por grupo se vuelve a medir con cada versión.",
      ],
      code: {
        language: 'python',
        title: "risk_checklist.py",
        code: `DEBE_ESTAR = ("pii_minimized", "rbac", "slice_metrics", "input_limits")
DEBE_FALTAR = ("secrets_in_repo", "auto_fraud")

def impedimentos(checklist):
    # Un control que nadie revisó (clave ausente) también bloquea
    faltan = [k for k in DEBE_ESTAR if checklist.get(k) is not True]
    sobran = [k for k in DEBE_FALTAR if checklist.get(k) is not False]
    return faltan + sobran

limpio = {
    "pii_minimized": True,
    "rbac": True,
    "slice_metrics": True,
    "input_limits": True,
    "secrets_in_repo": False,
    "auto_fraud": False,
}
con_secreto = {**limpio, "secrets_in_repo": True}
auc = 0.97
# Error: dejar que un AUC alto compense un secreto en el repositorio
print("error: lanza", auc > 0.9)
# Corrección: cada impedimento bloquea por sí solo
print("correccion: lanza", impedimentos(con_secreto) == [], impedimentos(con_secreto))
print("limpio: lanza", impedimentos(limpio) == [])`,
        output: `error: lanza True
correccion: lanza False ['secrets_in_repo']
limpio: lanza True`,
      },
      callout: {
        type: "tip",
        title: "Impedimentos absolutos",
        content:
          "Un secreto en el repositorio, el fraude automático o la falta de RBAC detienen el lanzamiento. El responsable de riesgos firma cuando la lista de impedimentos está vacía.",
      },
    },
    {
      heading: "Drift, incidentes, rollback y control humano",
      subtopicId: "S39-T3-B",
      paragraphs: [
        "Con la cola abierta vigilas la distribución de los scores, cuántos casos entran, la calibración, la latencia del paquete y la tasa de overrides. El **drift** avisa de que el ordenamiento puede estar desalineado, y la respuesta es abstenerse más y recalibrar. El código lo mide con una regla simple, la distancia entre la media del score en validación y la de hoy, como el skew de S32.",
        "Un **incidente** es otra cosa: algo ya salió mal, como un campo sensible expuesto. Los modos tienen prioridad fija, incidente > drift > normal. En `normal` actúa la política automática, mientras que `abstain_more` ensancha la franja que va a revisión humana. `human_only` corta la acción automática: todo caso espera a una persona, aunque la cola avance más lento.",
        "El **rollback** vuelve a un artefacto versionado. Modelo y umbral regresan juntos, porque el umbral se eligió para los scores de ese modelo (S34). Si el inventario no tiene una versión previa, la respuesta es pedirla con `REQUEST_PREV_MODEL`, sin adivinar un id.",
        "En `CASO-LIM-039-T3B`, la media del score sube de 0.42 a 0.61 con la misma cantidad de casos por día, y el modo pasa a `abstain_more`. Si además se expone un campo, el modo es `human_only` y vuelven `ranker-2.0.3` y `thr-v1`. Mientras se investiga, ningún score se convierte en etiqueta de fraude.",
      ],
      code: {
        language: 'python',
        title: "ops_modes.py",
        code: `from statistics import mean

def drift_high(ref_scores, today_scores, tol=0.10):
    return abs(mean(today_scores) - mean(ref_scores)) > tol

def mode(drift, incident):
    if incident:
        return "human_only"
    if drift:
        return "abstain_more"
    return "normal"

def rollback_target(prev):
    if not (prev.get("model") and prev.get("thr")):
        return "REQUEST_PREV_MODEL"
    return prev["model"] + " + " + prev["thr"]

validacion = [0.30, 0.35, 0.42, 0.48, 0.55]
hoy = [0.50, 0.55, 0.61, 0.66, 0.73]
drift = drift_high(validacion, hoy)
print("media", round(mean(validacion), 2), "->", round(mean(hoy), 2), "drift", drift)
print("solo drift", mode(drift, incident=False))
print("drift e incidente", mode(drift, incident=True))
print("rollback", rollback_target({"model": "ranker-2.0.3", "thr": "thr-v1"}))
print("sin version previa", rollback_target({"model": None, "thr": "thr-v1"}))`,
        output: `media 0.42 -> 0.61 drift True
solo drift abstain_more
drift e incidente human_only
rollback ranker-2.0.3 + thr-v1
sin version previa REQUEST_PREV_MODEL`,
      },
      callout: {
        type: "warning",
        title: "Modo solo humano",
        content:
          "El runbook dice quién activa `human_only` y cómo se sale de ese modo. El rollback apunta a una versión del inventario, nunca a «el commit que funcionaba en mi laptop».",
      },
    },
    {
      heading: "Aceptación, demo e2e y regresión N3 (cierre)",
      subtopicId: "S39-T4-A",
      paragraphs: [
        "La aceptación de CP-N3-C es una lista de criterios que se ejecutan sobre casos sintéticos; una captura de pantalla no prueba ninguno. Son seis. Los tres primeros miran el flujo: una corrida de extremo a extremo (e2e), el baseline junto a la métrica del modelo y un camino de abstención. Los otros tres miran los controles: el registro de auditoría, cero etiquetas automáticas de fraude y la regresión de S27 a S39.",
        "La demo recorre tres caminos. En el normal (`happy`), un paquete completo llega a `queue`; en `override`, una persona cambia la acción y el cambio queda en el registro. En `ood_abstain`, el caso está fuera de distribución (OOD, S35) y el sistema se abstiene con `reason=\"ood\"`. Una demo que solo muestra el primero no dice qué pasa cuando el modelo se equivoca o no sabe.",
        "La **regresión de nivel** vuelve a correr las pruebas que ya escribiste. De S27 a S30 vienen las del motor de ER y su almacén. De S31 a S34, las del grafo, las features sin leakage, el baseline y el umbral por costo. De S35 a S38, las de la ficha, el backtest temporal, `same_result` y el resume idempotente.",
        "Como en S26, cada comando deja su código de salida en un `regression_log`. El resultado es `pass` solo si hay comandos y todos salieron con 0; con el log vacío es `not_run`.",
        "En `CASO-LIM-039-T4A`, escribir en el expediente que la regresión se hizo no basta: el criterio sigue en la lista de faltantes hasta que el log lo respalda. Cuando no falta ninguno, el expediente está listo para el revisor externo, que es quien confirma la promoción.",
      ],
      code: {
        language: 'python',
        title: "acceptance.py",
        code: `CRITERIA = (
    "e2e_synthetic_run",
    "baseline_in_metrics",
    "abstention_path",
    "audit_log",
    "no_auto_fraud_label",
    "regression_smoke_s27_s39",
)

def regression_status(log):
    if not log:
        return "not_run"
    return "pass" if all(rc == 0 for _, rc in log) else "fail"

def missing_criteria(evidence, regression_log):
    met = set(evidence) - {"regression_smoke_s27_s39"}
    if regression_status(regression_log) == "pass":
        met.add("regression_smoke_s27_s39")
    return [c for c in CRITERIA if c not in met]

# Error: declarar la regresión sin haberla corrido
print("error:", regression_status([]), missing_criteria(CRITERIA, []))
# Corrección: el log guarda cada comando y su código de salida
log = [("python -m pytest s30_er/ -q", 0), ("python -m pytest s32_features/ -q", 1)]
print("correccion, primera corrida:", regression_status(log), missing_criteria(CRITERIA, log))
log = [(cmd, 0) for cmd, _ in log]  # tras arreglar s32 y repetir
print("correccion, segunda corrida:", regression_status(log), missing_criteria(CRITERIA, log))`,
        output: `error: not_run ['regression_smoke_s27_s39']
correccion, primera corrida: fail ['regression_smoke_s27_s39']
correccion, segunda corrida: pass []`,
      },
      callout: {
        type: "info",
        title: "El expediente de CF-3",
        content:
          "Reúne el log de regresión, los tres caminos de la demo, las fichas de T4-B y una prueba por cada contrato: ER → grafo y grafo → triaje. Lo aprueba un revisor externo, nunca el mismo script que lo genera.",
      },
    },
    {
      heading: "Model/data/system cards, métricas de valor y post mórtem",
      subtopicId: "S39-T4-B",
      paragraphs: [
        "Las **fichas** (*cards*) son lo que lee quien no abre el código. La **model card** de S35 declara el uso permitido (`use=\"queue_rank\"`), lo que queda fuera (`fraud_label`), el responsable y que el resultado se puede apelar (`contestability=True`). La **data card** describe las fuentes sintéticas, las ventanas de tiempo, qué PII se quitó y qué falta. La **system card** cuenta los modos de operación, los responsables y cómo se hace el rollback.",
        "Las métricas de valor describen cómo trabaja la cola. `precision_at_k` es la fracción de casos que sí merecían revisión entre los k primeros; `override_rate`, la fracción de decisiones automáticas que una persona cambió; y `median_review_s`, el tiempo mediano de revisión. Se calculan desde las revisiones registradas. Un número escrito a mano en la ficha no se puede volver a comprobar, y un AUC solo no dice cuánto trabajo da la cola.",
        "El **post mórtem** *blameless* analiza un incidente buscando la causa en el proceso, sin señalar culpables. Guarda la línea de tiempo, la causa (`root_cause`) y las acciones. «Se equivocó la persona de guardia» no sirve como causa, porque no dice qué cambiar para que no se repita.",
        "En `CASO-LIM-039-T4B`, ocho revisiones dan `precision_at_k` 0.75 con k=4, `override_rate` 0.25 y mediana de 90 segundos. Con ocho casos esos valores ilustran el cálculo y no describen el rendimiento de una cola real. Tras un incidente de calibración, el post mórtem lista rollback y recalibración. Con eso el expediente queda completo para CF-3.",
      ],
      code: {
        language: 'python',
        title: "value_pm.py",
        code: `from statistics import median

# (score, merecía revisión, acción automática, acción final, segundos)
reviews = [
    (0.95, 1, "queue", "queue", 85),
    (0.90, 1, "queue", "queue", 95),
    (0.86, 0, "queue", "skip", 150),
    (0.81, 1, "queue", "queue", 120),
    (0.74, 0, "queue", "skip", 200),
    (0.72, 1, "queue", "queue", 80),
    (0.33, 0, "skip", "skip", 60),
    (0.21, 0, "skip", "skip", 40),
]

def value_metrics(rows, k):
    top = sorted(rows, reverse=True)[:k]
    return {
        "precision_at_k": sum(r[1] for r in top) / k,
        "override_rate": sum(r[2] != r[3] for r in rows) / len(rows),
        "median_review_s": median(r[4] for r in rows),
    }

def card_ok(card):
    return (card.get("use") == "queue_rank" and "fraud_label" in card.get("out_of_scope", [])
            and bool(card.get("owner")) and card.get("contestability") is True)

def postmortem_ok(pm):
    return pm.get("blameless") is True and bool(pm.get("root_cause")) and bool(pm.get("actions"))

model_card = {"use": "queue_rank", "out_of_scope": ["fraud_label"], "owner": "ml-risk", "contestability": True}
postmortem = {"timeline": ["09:00 alerta", "09:10 human_only"], "root_cause": "calib_drift",
              "actions": ["rollback", "recalibrate"], "blameless": True}
print(value_metrics(reviews, k=4))
print("model card", card_ok(model_card), "sin apelacion", card_ok({**model_card, "contestability": False}))
print("post mortem", postmortem_ok(postmortem), "sin acciones", postmortem_ok({**postmortem, "actions": []}))`,
        output: `{'precision_at_k': 0.75, 'override_rate': 0.25, 'median_review_s': 90.0}
model card True sin apelacion False
post mortem True sin acciones False`,
      },
      callout: {
        type: "tip",
        title: "Qué lee el negocio",
        content:
          "Los overrides y el tiempo de revisión dicen cuánto trabajo da la cola; el AUC solo dice cómo ordena. Una model card que no nombra lo que el score no puede hacer está incompleta.",
      },
    },
  ],
  iDo: {
    intro: "Te muestro el cierre del nivel 3 en ocho demos. Las cuatro primeras recorren el orden del flujo, el inventario de versiones, el paquete de evidencia y el override. Las otras cuatro cubren la lista de riesgos, los modos de operación, la aceptación con regresión y las métricas de valor. Todo corre sobre casos sintéticos, y ninguna demo declara la promoción ni aprueba CF-3.",
    steps: [
      {
        demoId: "S39-T1-A-DEMO",
        subtopicId: "S39-T1-A",
        environment: "local-python",
        description: "Orden de las etapas en CASO-LIM-039: el código encuentra la primera etapa que corre antes de tiempo.",
        preamble:
          "Antes de armar lo que ve el revisor, el equipo de la fintech sintética en Lima fija el **orden de etapas** del triaje. `first_break` recorre una lista de etapas y devuelve la primera que no está en su lugar. La demo la corre con el orden canónico y con una versión que se salta ER. No escribas aún: predice en qué etapa se rompe la segunda y qué dicen `label_space` y `auto_fraud`.",
        code: {
          language: 'python',
          title: "pipe_demo.py",
          code: `CANON = ["intake", "er", "relation_graph", "features", "model_score", "queue"]

def first_break(stages):
    """Primera etapa fuera de su lugar; None si el orden es el canónico."""
    for real, esperada in zip(stages, CANON):
        if real != esperada:
            return real
    return None if len(stages) == len(CANON) else "faltan etapas"

def build_run(case_id, score, stages):
    return {
        "case_id": case_id,
        "stages": stages,
        "score": score,
        "label_space": "needs_review",
        "auto_fraud": False,
    }

run = build_run("CASO-LIM-039", 0.66, CANON)
sin_er = build_run("CASO-LIM-039", 0.97, [s for s in CANON if s != "er"])
print(" > ".join(run["stages"]))
print("canonico se rompe en", first_break(run["stages"]))
print("sin ER se rompe en", first_break(sin_er["stages"]))
print("label_space", run["label_space"], "auto_fraud", run["auto_fraud"])`,
          output: `intake > er > relation_graph > features > model_score > queue
canonico se rompe en None
sin ER se rompe en relation_graph
label_space needs_review auto_fraud False`,
        },
        why: "Sin ER, `relation_graph` ocupa el lugar que le tocaba a la resolución de entidades, y el grafo se arma sobre registros repetidos. Es el caso de la teoría: el score subía de 0.66 a 0.97 sin un hecho nuevo. Las dos marcas del final viajan con el caso hasta la cola, para que nadie lea el score como un veredicto ni como prueba de parentesco. En We Do corriges el predicado de orden y el alcance de ER.",
        retrospective:
          "Si puedes explicar por qué el flujo termina en una cola y no en «fraude detectado», ya sabes para qué sirve cada frontera. El error clásico es saltarse ER porque los datos «se ven limpios». Pregunta: ¿qué etapa devolvería `first_break` si alguien pone el modelo antes que las features?",
      },
      {
        demoId: "S39-T1-B-DEMO",
        subtopicId: "S39-T1-B",
        environment: "local-python",
        description: "Inventario de versiones: el salto semver se calcula y un cambio incompatible exige versión principal.",
        preamble:
          "Antes de lanzar, cada artefacto del triaje necesita responsable y versión. La demo calcula el salto semver entre la versión anterior y la nueva. Después revisa tres casos: un cambio compatible del ranker, un cambio incompatible del grafo bien publicado y el mismo cambio publicado como patch. No escribas: predice cuál de los tres se rechaza.",
        code: {
          language: 'python',
          title: "reg_demo.py",
          code: `def bump(prev, new):
    a, b = [tuple(int(x) for x in v.split(".")) for v in (prev, new)]
    if b[0] > a[0]:
        return "major"
    return "minor" if b[1] > a[1] else "patch"

def can_release(meta):
    salto = bump(meta["prev"], meta["ver"])
    return bool(meta["owner"]) and (not meta["breaking"] or salto == "major")

ranker = {"prev": "2.0.3", "ver": "2.1.0", "owner": "ml-risk", "breaking": False}
grafo = {"prev": "2.4.0", "ver": "3.0.0", "owner": "investigations", "breaking": True}
casos = {
    "ranker compatible": ranker,
    "grafo incompatible": grafo,
    "grafo como patch": {**grafo, "ver": "2.4.1"},
    "ranker sin owner": {**ranker, "owner": ""},
}
for nombre, meta in casos.items():
    print(nombre, bump(meta["prev"], meta["ver"]), "lanza", can_release(meta))`,
          output: `ranker compatible minor lanza True
grafo incompatible major lanza True
grafo como patch patch lanza False
ranker sin owner minor lanza False`,
        },
        why: "El cambio del grafo es el mismo en las dos líneas, y solo cambia lo que dice su versión. Publicado como 2.4.1, quien usa el esquema supone que nada se rompió y sigue citando caminos que ya no existen. El ranker sin responsable también se detiene, aunque su cambio sea compatible: si falla de madrugada, no hay a quién llamar. En We Do practicas las dos reglas por separado y después el inventario completo.",
        retrospective:
          "El responsable y la versión responden preguntas distintas: a quién llamo y qué tengo que volver a probar. El error clásico es publicar un cambio incompatible como patch porque «es solo un campo». Pregunta: si `graph_schema` elimina un tipo de nodo, ¿qué salto publicas y a qué equipo avisas?",
      },
      {
        demoId: "S39-T2-A-DEMO",
        subtopicId: "S39-T2-A",
        environment: "local-python",
        description: "Paquete de evidencia: qué campos exige la cola, qué pasa con un score solo y cuántos casos caben en el turno.",
        preamble:
          "El revisor de altas de clientes no puede trabajar con un número suelto. La demo pasa por el mismo chequeo un paquete completo y otro que solo trae un score de 0.99. Después ubica el score 0.81 con los umbrales 0.75 y 0.40, y compara la cola inmediata con una capacidad de tres casos. No escribas: predice qué campos le faltan al segundo paquete.",
        code: {
          language: 'python',
          title: "pkt_demo.py",
          code: `NEED = ("case_id", "score", "evidence", "graph_path")

def missing_fields(packet):
    return [k for k in NEED if packet.get(k) in (None, [])]

def priority_bucket(score, thr_hi, thr_lo):
    if score >= thr_hi:
        return "queue_now"
    if score >= thr_lo:
        return "queue_batch"
    return "skip"

completo = {
    "case_id": "CASO-LIM-039-T2A",
    "score": 0.81,
    "evidence": ["shared_phone_synth"],
    "graph_path": ["E1", "ph:900", "E2"],
}
solo_score = {"case_id": "CASO-LIM-039-T2A", "score": 0.99}
scores = [0.81, 0.55, 0.20, 0.92, 0.40]
n_now = sum(1 for s in scores if priority_bucket(s, 0.75, 0.40) == "queue_now")
print("completo falta", missing_fields(completo))
print("solo score falta", missing_fields(solo_score))
print("destino de 0.81", priority_bucket(0.81, 0.75, 0.40))
print("cola inmediata", n_now, "de capacidad 3, cabe", n_now <= 3)`,
          output: `completo falta []
solo score falta ['evidence', 'graph_path']
destino de 0.81 queue_now
cola inmediata 2 de capacidad 3, cabe True`,
        },
        why: "El segundo paquete tiene el score más alto y es el que no puede entrar: sin hechos ni camino, el revisor solo podría repetir lo que dijo el modelo. Los umbrales reparten el trabajo del turno. No dicen nada sobre culpa, y tampoco reemplazan a la calibración de S34, que se hace antes. En We Do corriges un predicado que mira solo el score y separas el campo vacío del campo ausente.",
        retrospective:
          "Un paquete trae hechos, camino, score y, para llegar a las cuatro capas de S35, incertidumbre y espacio para la decisión. El error clásico es encolar un 0.99 sin evidencia. Pregunta: con los mismos cinco scores y capacidad para un caso, ¿qué cambiarías, el corte o el turno?",
      },
      {
        demoId: "S39-T2-B-DEMO",
        subtopicId: "S39-T2-B",
        environment: "local-python",
        description: "Override humano: gana al automático, deja autor y razón, y confirmar no cuenta como override.",
        preamble:
          "El modelo prioriza y el revisor decide. Con un score de 0.9 el automático diría `queue`. La demo registra tres eventos sobre ese caso: nadie lo revisa, una persona lo cambia a `skip` y otra lo confirma. No escribas: predice la acción final de cada evento y cuántos overrides hay al final.",
        code: {
          language: 'python',
          title: "dec_demo.py",
          code: `log = []

def decide(case_id, score, human=None, by=None, reason=None):
    auto = "queue" if score >= 0.70 else "skip"
    final = human if human is not None else auto
    log.append({"case_id": case_id, "auto": auto, "final": final,
                "override": final != auto, "by": by, "reason": reason})
    return final

caso = "CASO-LIM-039-T2B"
print("nadie", decide(caso, 0.9))
print("cambia", decide(caso, 0.9, "skip", "analyst_7", "evidencia_insuficiente"))
print("confirma", decide(caso, 0.9, "queue", "analyst_9", "camino_verificado"))
overrides = [e for e in log if e["override"]]
print("overrides", len(overrides), "de", len(log))
print("con autor y razon", all(e["by"] and e["reason"] for e in overrides))`,
          output: `nadie queue
cambia skip
confirma queue
overrides 1 de 3
con autor y razon True`,
        },
        why: "Sin decisión humana vale la automática. Cuando hay una, vale la de la persona, y el registro guarda las dos para poder compararlas. El tercer evento coincide con el automático, así que no es un override; si contara, la tasa de overrides diría que el modelo falla más de lo que falla. La última línea revisa que cada cambio tenga autor y razón. En We Do corriges la precedencia, exiges otro revisor en la apelación y rechazas eventos sin autor.",
        retrospective:
          "La persona gana y deja rastro. El error clásico es el override silencioso: la acción cambia y nadie sabe quién la cambió. Pregunta: si borras `by` del segundo evento, ¿qué línea de la salida te avisa?",
      },
      {
        demoId: "S39-T3-A-DEMO",
        subtopicId: "S39-T3-A",
        environment: "local-python",
        description: "Lista de riesgos antes de lanzar: los impedimentos se calculan y ninguno se compensa con otro.",
        preamble:
          "Lanzar el triaje exige más que un modelo con buena métrica: alguien firma una lista de controles. La demo evalúa los seis de la teoría en un paquete limpio, en uno con un secreto en el repositorio y en uno donde nadie revisó el RBAC. No escribas: predice qué impedimento aparece en cada caso.",
        code: {
          language: 'python',
          title: "risk_demo.py",
          code: `DEBE_ESTAR = ("pii_minimized", "rbac", "slice_metrics", "input_limits")
DEBE_FALTAR = ("secrets_in_repo", "auto_fraud")

def impedimentos(c):
    faltan = [k for k in DEBE_ESTAR if c.get(k) is not True]
    return faltan + [k for k in DEBE_FALTAR if c.get(k) is not False]

limpio = {**{k: True for k in DEBE_ESTAR}, **{k: False for k in DEBE_FALTAR}}
con_secreto = {**limpio, "secrets_in_repo": True}
sin_rbac = {k: v for k, v in limpio.items() if k != "rbac"}
print("limpio", impedimentos(limpio))
print("con secreto", impedimentos(con_secreto))
print("rbac sin revisar", impedimentos(sin_rbac))`,
          output: `limpio []
con secreto ['secrets_in_repo']
rbac sin revisar ['rbac']`,
        },
        why: "Cada control bloquea por sí solo, así que un secreto detiene el lanzamiento aunque los otros cinco estén bien. El tercer caso muestra el fail-closed: si la clave `rbac` no está, la función lo trata como control pendiente, en vez de suponer que se cumple. La lista vacía es lo que firma el responsable de riesgos y lo que después mira el revisor de CF-3. En We Do separas el control que falta (`MISSING`) de la violación activa (`REJECT_SECRETS`).",
        retrospective:
          "El error clásico es tratar un secreto como un detalle que se arregla después del lanzamiento. Pregunta: si `secrets_in_repo` no aparece en la lista porque nadie lo revisó, ¿qué devuelve `impedimentos` y por qué conviene que sea así?",
      },
      {
        demoId: "S39-T3-B-DEMO",
        subtopicId: "S39-T3-B",
        environment: "local-python",
        description: "Modos de operación: el incidente gana al drift y el rollback apunta a una versión registrada.",
        preamble:
          "Ante un incidente se corta la automatización, aunque la cola avance más lento. La demo recorre las cuatro combinaciones de incidente y drift, y al final busca la versión a la que habría que volver. No escribas: predice el modo de cada combinación, sobre todo cuando ocurren las dos cosas a la vez.",
        code: {
          language: 'python',
          title: "ops_demo.py",
          code: `def ops_mode(incident, drift_high):
    if incident:
        return "human_only"
    if drift_high:
        return "abstain_more"
    return "normal"

for incident in (False, True):
    for drift_high in (False, True):
        print("incidente", incident, "drift", drift_high, "->", ops_mode(incident, drift_high))

versiones = ["ranker-2.0.2", "ranker-2.0.3", "ranker-2.1.0"]
actual = "ranker-2.1.0"
i = versiones.index(actual)
previa = versiones[i - 1] + " + thr-v1" if i > 0 else "REQUEST_PREV_MODEL"
print("rollback de", actual, "a", previa)`,
          output: `incidente False drift False -> normal
incidente False drift True -> abstain_more
incidente True drift False -> human_only
incidente True drift True -> human_only
rollback de ranker-2.1.0 a ranker-2.0.3 + thr-v1`,
        },
        why: "El orden de los `if` es la política de seguridad: con incidente y drift a la vez sale `human_only`, porque la pregunta por el incidente va primero. El drift solo pide más abstención, ya que todavía no hay daño que contener. El rollback busca la versión anterior en el inventario y la devuelve junto con su umbral; si no hay ninguna, la pide. En We Do fijas la prioridad, completas la tabla y decides entre rollback y monitoreo.",
        retrospective:
          "Incidente lleva a `human_only`; drift, a más abstención. El error clásico es abstenerse «un poco más» cuando ya hay datos expuestos. Pregunta: con drift alto y sin incidente, ¿revertirías el modelo?",
      },
      {
        demoId: "S39-T4-A-DEMO",
        subtopicId: "S39-T4-A",
        environment: "local-python",
        description: "Aceptación: los criterios se comparan con la evidencia, y la regresión cuenta solo si sus comandos corrieron.",
        preamble:
          "Cerrar el nivel pide más que un script que imprime OK. La demo compara los seis criterios de aceptación con la evidencia de un expediente. Primero falta el camino de abstención y la regresión no se corrió; después se agrega lo que faltaba. No escribas: predice qué criterios faltan en cada caso y quién firma al final.",
        code: {
          language: 'python',
          title: "acc_demo.py",
          code: `CRITERIA = {
    "e2e_synthetic_run", "baseline_in_metrics", "abstention_path",
    "audit_log", "no_auto_fraud_label", "regression_smoke_s27_s39",
}

def regression_status(log):
    if not log:
        return "not_run"
    return "pass" if all(rc == 0 for _, rc in log) else "fail"

def faltan(evidencia, regression_log):
    met = set(evidencia)
    if regression_status(regression_log) == "pass":
        met.add("regression_smoke_s27_s39")
    return sorted(CRITERIA - met)

evidencia = ["e2e_synthetic_run", "baseline_in_metrics", "audit_log", "no_auto_fraud_label"]
print("primera revision", faltan(evidencia, []))
evidencia.append("abstention_path")
log = [("python -m pytest s30_er/ -q", 0), ("python -m pytest s34_thr/ -q", 0)]
pendientes = faltan(evidencia, log)
print("segunda revision", pendientes)
print("siguiente paso", "firma externa de CF-3" if not pendientes else "completar")`,
          output: `primera revision ['abstention_path', 'regression_smoke_s27_s39']
segunda revision []
siguiente paso firma externa de CF-3`,
        },
        why: "La primera revisión lista dos faltantes en vez de un «casi listo», y eso le dice al equipo qué hacer. La regresión entra solo cuando el log tiene comandos y todos salieron con 0. Con la lista vacía, el script llega hasta donde puede: indica el siguiente paso, que es de otra persona. En We Do revisas el criterio de fraude, las notas de cierre y los tres caminos de la demo.",
        retrospective:
          "Un expediente completo todavía no es un nivel cerrado. El error clásico es que el mismo script que arma el expediente imprima también la promoción. Pregunta: si uno de los comandos del log sale con 1, ¿qué muestra la segunda revisión?",
      },
      {
        demoId: "S39-T4-B-DEMO",
        subtopicId: "S39-T4-B",
        environment: "local-python",
        description: "Métricas de valor calculadas desde las revisiones y un post mórtem que se rechaza si busca culpables.",
        preamble:
          "El negocio pregunta cuánto trabajo da la cola y qué se aprendió del último incidente. La demo calcula la tasa de overrides y el tiempo mediano desde cinco revisiones, y después valida tres versiones de un post mórtem. No escribas: calcula a mano la tasa y predice qué versión del post mórtem pasa.",
        code: {
          language: 'python',
          title: "val_demo.py",
          code: `from statistics import median

# (acción automática, acción final, segundos de revisión)
reviews = [("queue", "queue", 80), ("queue", "skip", 400), ("queue", "queue", 90),
           ("skip", "skip", 40), ("queue", "queue", 100)]

def postmortem_ready(pm):
    return (
        pm.get("blameless") is True
        and bool(pm.get("root_cause"))
        and bool(pm.get("actions"))
    )

override_rate = sum(auto != final for auto, final, _ in reviews) / len(reviews)
print("override_rate", override_rate)
print("median_review_s", median(s for _, _, s in reviews))
pm = {"blameless": True, "root_cause": "calib_drift", "actions": ["rollback", "recalibrate"]}
print("completo", postmortem_ready(pm))
print("con culpable", postmortem_ready({**pm, "blameless": False}))
print("sin acciones", postmortem_ready({**pm, "actions": []}))`,
          output: `override_rate 0.2
median_review_s 90
completo True
con culpable False
sin acciones False`,
        },
        why: "Una de cinco decisiones automáticas cambió, y por eso la tasa es 0.2; se puede volver a contar en la lista, cosa que un número escrito a mano no permite. El tiempo usa la mediana porque la revisión de 400 segundos sube el promedio a 142 y ninguna otra pasó de 100. El post mórtem sin acciones se rechaza igual que el que señala a una persona: ninguno de los dos evita que el incidente se repita. En We Do armas las tres fichas, las métricas de valor y los códigos del post mórtem.",
        retrospective:
          "Las métricas cuentan cómo trabaja la cola, y el post mórtem, qué se cambió después de un incidente. El error clásico es publicar solo el AUC. Pregunta: si la tasa de overrides pasa de 0.2 a 0.6 en una semana, ¿qué modo de operación revisarías primero?",
      },
    ],
  },
  weDo: {
    intro: "Laboratorio del triaje responsable sobre `CASO-LIM-039` (sintético, Perú): 24 retos que corren en tu máquina. **E1** corrige un predicado que acepta o rechaza mal; **E2** separa lo válido, lo que incumple y lo que falta; **E3** decide la acción y devuelve un código exacto. Como en S35, `REJECT_…` dice que el contenido rompe el contrato, y `REQUEST_…` o `MISSING:…`, que falta un dato. Cada fixture trae casos que una corrección a medias no pasa.",
    steps: [
      {
        id: "S39-T1-A-E1",
        subtopicId: "S39-T1-A",
        kind: "guided",
        title: "Orden canónico del pipeline N3",
        preamble:
          "- **Contexto:** en `CASO-LIM-039-T1A`, la cola de alta de clientes solo se puede auditar si las etapas siguen el orden intake → ER → grafo → features → score → cola.\n- **Meta:** corregir `meets`, que hoy compara las etapas con la lista invertida y no mira `auto_fraud`.\n- **Éxito:** `valido` da `PASS` y los otros tres casos dan `REJECT_PIPELINE`.\n- **Límites:** corrige solo el predicado; no cambies `CANON` ni los casos.",
        instruction:
          "1. Lee `meets`: compara `record[\"stages\"]` con `reversed(CANON)`.\n2. Compáralo con `CANON`, en el orden correcto.\n3. Exige `label_space == \"needs_review\"` y también `auto_fraud is False`.\n4. Corre los cuatro casos y revisa que solo pase `valido`.",
        hint: "Un registro correcto cumple tres condiciones a la vez: el orden de las etapas, la etiqueta permitida y la prohibición de fraude automático.",
        hints: [
          "Un registro correcto cumple tres condiciones a la vez: el orden de las etapas, la etiqueta permitida y la prohibición de fraude automático.",
          "Compara `record[\"stages\"]` con `CANON` y suma con `and` la condición sobre `auto_fraud`; mira qué caso pasa si la olvidas.",
        ],
        edgeCases: ["stages en orden inverso", "label_space fraud_certainty", "auto_fraud True con todo lo demás correcto"],
        tests: "Cuatro líneas: `valido PASS` y los otros tres casos con `REJECT_PIPELINE`.",
        feedback:
          "El orden de las etapas es el contrato de la corrida: si ER va después del grafo, las features cuentan vínculos de más. `needs_review` y `auto_fraud False` impiden que el score se lea como un veredicto de conducta.",
        retrospective:
          "Las tres condiciones forman la frontera del triaje, y basta que falle una para rechazar el registro. El error clásico es corregir el orden y olvidar `auto_fraud`: el caso `autofraude` pasa. Pregunta: ¿qué caso te avisa si borras la condición de `label_space`? Siguiente (E2): decir qué falló, no solo que falló.",
        starterCode: {
          language: 'python',
          title: "s39-t1-a-e1.py",
          code: `CANON = ["intake", "er", "relation_graph", "features", "model_score", "queue"]

def meets(record):
    # DEFECTO: compara contra el orden invertido y olvida una condición
    return record["stages"] == list(reversed(CANON)) and record["label_space"] == "needs_review"

valido = {
    "case_id": "CASO-LIM-039-T1A",
    "stages": list(CANON),
    "label_space": "needs_review",
    "auto_fraud": False,
}
casos = {
    "valido": valido,
    "orden_invertido": {**valido, "stages": list(reversed(CANON))},
    "etiqueta_fraude": {**valido, "label_space": "fraud_certainty"},
    "autofraude": {**valido, "auto_fraud": True},
}
for nombre, record in casos.items():
    print("S39-T1-A", nombre, "PASS" if meets(record) else "REJECT_PIPELINE")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t1-a-e1.py",
          code: `CANON = ["intake", "er", "relation_graph", "features", "model_score", "queue"]

def meets(record):
    return (
        record["stages"] == CANON
        and record["label_space"] == "needs_review"
        and record["auto_fraud"] is False
    )

valido = {
    "case_id": "CASO-LIM-039-T1A",
    "stages": list(CANON),
    "label_space": "needs_review",
    "auto_fraud": False,
}
casos = {
    "valido": valido,
    "orden_invertido": {**valido, "stages": list(reversed(CANON))},
    "etiqueta_fraude": {**valido, "label_space": "fraud_certainty"},
    "autofraude": {**valido, "auto_fraud": True},
}
for nombre, record in casos.items():
    print("S39-T1-A", nombre, "PASS" if meets(record) else "REJECT_PIPELINE")
`,
          output: `S39-T1-A valido PASS
S39-T1-A orden_invertido REJECT_PIPELINE
S39-T1-A etiqueta_fraude REJECT_PIPELINE
S39-T1-A autofraude REJECT_PIPELINE`,
        },
      },
      {
        id: "S39-T1-A-E2",
        subtopicId: "S39-T1-A",
        kind: "independent",
        title: "Schema incompleto vs. orden adverso",
        preamble:
          "- **Contexto:** un registro sin `label_space` no se arregla inventando la etiqueta: se devuelve diciendo qué campo falta.\n- **Meta:** completar `assess` para que distinga tres fallos: campo ausente, orden incorrecto y política incumplida.\n- **Éxito:** la línea `PASS REJECT_STAGE_ORDER MISSING:label_space REJECT_POLICY`.\n- **Límites:** revisa los campos ausentes antes que el contenido; no uses un solo código para todo fallo.",
        instruction:
          "1. Conserva el cálculo de `missing`: va primero.\n2. Si las etapas no son `CANON`, devuelve `REJECT_STAGE_ORDER`.\n3. Si `label_space` no es `needs_review` o `auto_fraud` es verdadero, devuelve `REJECT_POLICY`.\n4. En otro caso, `PASS`. Imprime las cuatro evaluaciones en una línea.",
        hint: "Hay tres preguntas en orden: ¿está todo?, ¿las etapas van en orden?, ¿la salida respeta la política? Cada una tiene su código.",
        hints: [
          "Hay tres preguntas en orden: ¿está todo?, ¿las etapas van en orden?, ¿la salida respeta la política? Cada una tiene su código.",
          "`bad_policy` tiene el orden correcto y todos los campos. Si te da `PASS`, falta mirar `auto_fraud`.",
        ],
        edgeCases: ["stages invertidos", "falta label_space", "auto_fraud True con orden correcto"],
        tests: "Salida exacta: PASS REJECT_STAGE_ORDER MISSING:label_space REJECT_POLICY",
        feedback:
          "Cada código manda el caso a quien puede arreglarlo: el campo ausente vuelve a quien envió el registro, el orden a quien opera el flujo y la política al responsable de riesgos. Un solo `REJECT` obligaría a investigar otra vez.",
        retrospective:
          "Tres códigos distintos abren tres incidencias distintas. El error clásico es devolver `REJECT_STAGE_ORDER` cuando el orden está bien y lo que falla es la política. Pregunta: si falta `label_space`, ¿por qué no conviene completarlo con un valor por defecto? Luego (E3): el alcance de ER.",
        starterCode: {
          language: 'python',
          title: "s39-t1-a-e2.py",
          code: `CANON = ["intake", "er", "relation_graph", "features", "model_score", "queue"]

def assess(record):
    required = {"case_id", "stages", "label_space", "auto_fraud"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    # DEFECTO: acepta el orden invertido y junta dos fallos en un solo código
    ok = record["stages"] == list(reversed(CANON)) and record["label_space"] == "needs_review"
    return "PASS" if ok else "REJECT_STAGE_ORDER"

valid = {
    "case_id": "CASO-LIM-039-T1A",
    "stages": list(CANON),
    "label_space": "needs_review",
    "auto_fraud": False,
}
bad_order = {**valid, "stages": list(reversed(CANON))}
incomplete = {k: v for k, v in valid.items() if k != "label_space"}
bad_policy = {**valid, "auto_fraud": True}
print(assess(valid), assess(bad_order), assess(incomplete), assess(bad_policy))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t1-a-e2.py",
          code: `CANON = ["intake", "er", "relation_graph", "features", "model_score", "queue"]

def assess(record):
    required = {"case_id", "stages", "label_space", "auto_fraud"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["stages"] != CANON:
        return "REJECT_STAGE_ORDER"
    if record["label_space"] != "needs_review" or record["auto_fraud"]:
        return "REJECT_POLICY"
    return "PASS"

valid = {
    "case_id": "CASO-LIM-039-T1A",
    "stages": list(CANON),
    "label_space": "needs_review",
    "auto_fraud": False,
}
bad_order = {**valid, "stages": list(reversed(CANON))}
incomplete = {k: v for k, v in valid.items() if k != "label_space"}
bad_policy = {**valid, "auto_fraud": True}
print(assess(valid), assess(bad_order), assess(incomplete), assess(bad_policy))
`,
          output: `PASS REJECT_STAGE_ORDER MISSING:label_space REJECT_POLICY`,
        },
      },
      {
        id: "S39-T1-A-E3",
        subtopicId: "S39-T1-A",
        kind: "transfer",
        title: "ER sin parentesco: fail-closed del pipeline",
        preamble:
          "- **Contexto:** ER solo decide si dos registros son la **misma entidad**. Afirmar que dos clientes son familia queda fuera de su alcance.\n- **Meta:** escribir `decide` para cinco registros, con un código por cada motivo.\n- **Éxito:** la línea `CONTINUE REJECT_STAGE_ORDER REJECT_ER_SCOPE REQUEST_STAGE_LIST REJECT_POLICY`.\n- **Límites:** no completes la lista de etapas por tu cuenta; que falte un dato no es lo mismo que afirmar un parentesco.",
        instruction:
          "1. Si falta `stages`, devuelve `REQUEST_STAGE_LIST`.\n2. Si `er_claims_parentesco` es verdadero, devuelve `REJECT_ER_SCOPE`.\n3. Si las etapas no son `CANON`, `REJECT_STAGE_ORDER`; si la política falla, `REJECT_POLICY`.\n4. En otro caso, `CONTINUE`. Imprime los cinco resultados.",
        hint: "Empieza por lo que falta: sin `stages` no puedes evaluar el orden, y leer la clave daría `KeyError`.",
        hints: [
          "Empieza por lo que falta: sin `stages` no puedes evaluar el orden, y leer la clave daría `KeyError`.",
          "`bad_scope` tiene el orden correcto; lo único que falla es que ER afirmó un parentesco.",
        ],
        edgeCases: ["er_claims_parentesco con orden correcto", "stages ausente", "label_space fraud_certainty"],
        tests: "Salida: CONTINUE REJECT_STAGE_ORDER REJECT_ER_SCOPE REQUEST_STAGE_LIST REJECT_POLICY",
        feedback:
          "ER responde por la misma entidad. Si el flujo deja pasar un parentesco afirmado por el motor, el revisor lo leerá en el paquete como si fuera un hecho comprobado.",
        retrospective:
          "Ante la duda, el flujo pide lo que falta o se detiene. El error clásico es un `CONTINUE` por defecto que deja pasar un parentesco inventado. Pregunta: ¿por qué a quien le falta la lista de etapas se le pide y a quien afirma un parentesco se le rechaza? En el You Do el mismo principio protege el paquete y el registro.",
        starterCode: {
          language: 'python',
          title: "s39-t1-a-e3.py",
          code: `CANON = ["intake", "er", "relation_graph", "features", "model_score", "queue"]

def decide(record):
    # DEFECTO: deja pasar todo registro sin revisar nada
    return "CONTINUE"

valid = {
    "case_id": "CASO-LIM-039-T1A",
    "stages": list(CANON),
    "label_space": "needs_review",
    "auto_fraud": False,
    "er_claims_parentesco": False,
}
bad_order = {**valid, "stages": list(reversed(CANON))}
bad_scope = {**valid, "er_claims_parentesco": True}
missing = {k: v for k, v in valid.items() if k != "stages"}
bad_policy = {**valid, "label_space": "fraud_certainty"}
print(*[decide(r) for r in (valid, bad_order, bad_scope, missing, bad_policy)])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t1-a-e3.py",
          code: `CANON = ["intake", "er", "relation_graph", "features", "model_score", "queue"]

def decide(record):
    if "stages" not in record:
        return "REQUEST_STAGE_LIST"
    if record["er_claims_parentesco"]:
        return "REJECT_ER_SCOPE"
    if record["stages"] != CANON:
        return "REJECT_STAGE_ORDER"
    if record["label_space"] != "needs_review" or record["auto_fraud"]:
        return "REJECT_POLICY"
    return "CONTINUE"

valid = {
    "case_id": "CASO-LIM-039-T1A",
    "stages": list(CANON),
    "label_space": "needs_review",
    "auto_fraud": False,
    "er_claims_parentesco": False,
}
bad_order = {**valid, "stages": list(reversed(CANON))}
bad_scope = {**valid, "er_claims_parentesco": True}
missing = {k: v for k, v in valid.items() if k != "stages"}
bad_policy = {**valid, "label_space": "fraud_certainty"}
print(*[decide(r) for r in (valid, bad_order, bad_scope, missing, bad_policy)])
`,
          output: `CONTINUE REJECT_STAGE_ORDER REJECT_ER_SCOPE REQUEST_STAGE_LIST REJECT_POLICY`,
        },
      },
      {
        id: "S39-T1-B-E1",
        subtopicId: "S39-T1-B",
        kind: "guided",
        title: "Breaking change exige bump major",
        preamble:
          "- **Contexto:** en `CASO-LIM-039-T1B`, un cambio de `graph_schema` rompe caminos ya guardados en paquetes, así que debe salir como versión principal (`major`).\n- **Meta:** corregir `meets`: un cambio incompatible exige `major`, uno compatible admite cualquier salto y todos exigen `owner`.\n- **Éxito:** `incompatible_major` y `compatible_patch` dan `PASS`; los otros dos, `REJECT_RELEASE`.\n- **Límites:** no cambies los casos ni aceptes un `owner` vacío.",
        instruction:
          "1. Lee `meets`: exige `breaking` y `bump == \"minor\"`.\n2. Escribe la regla del salto: `not breaking or bump == \"major\"`.\n3. Combínala con `bool(record[\"owner\"])`.\n4. Corre los cuatro casos.",
        hint: "La regla del `major` solo aplica cuando el cambio es incompatible. Un patch compatible también puede salir.",
        hints: [
          "La regla del `major` solo aplica cuando el cambio es incompatible. Un patch compatible también puede salir.",
          "Si `compatible_patch` se rechaza, tu predicado exige `breaking` en vez de usarlo como condición: prueba con `not record[\"breaking\"] or …`.",
        ],
        edgeCases: ["cambio incompatible con salto minor", "cambio compatible con patch", "owner vacío"],
        tests: "Cuatro líneas: `incompatible_major` y `compatible_patch` con `PASS`; `incompatible_minor` y `sin_owner` con `REJECT_RELEASE`.",
        feedback:
          "El salto a versión principal le avisa al equipo de investigations, y a la regresión de S27 a S39, que los caminos guardados cambiaron. Un minor silencioso deja en la cola paquetes que citan nodos que ya no existen.",
        retrospective:
          "Un cambio incompatible pide versión principal, y todo cambio pide una persona responsable. El error clásico es exigir `breaking` siempre: así ningún arreglo pequeño podría salir. Pregunta: ¿qué caso falla si escribes `bump == \"major\"` sin mirar `breaking`? Siguiente (E2): separar los dos motivos.",
        starterCode: {
          language: 'python',
          title: "s39-t1-b-e1.py",
          code: `def meets(record):
    # DEFECTO: acepta otro salto para un cambio incompatible y rechaza los compatibles
    return record["breaking"] and record["bump"] == "minor" and bool(record["owner"])

casos = {
    "incompatible_major": {"name": "graph_schema", "owner": "investigations", "breaking": True, "bump": "major"},
    "incompatible_minor": {"name": "graph_schema", "owner": "investigations", "breaking": True, "bump": "minor"},
    "compatible_patch": {"name": "er_engine", "owner": "data-quality", "breaking": False, "bump": "patch"},
    "sin_owner": {"name": "graph_schema", "owner": "", "breaking": True, "bump": "major"},
}
for nombre, record in casos.items():
    print("S39-T1-B", nombre, "PASS" if meets(record) else "REJECT_RELEASE")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t1-b-e1.py",
          code: `def meets(record):
    bump_ok = not record["breaking"] or record["bump"] == "major"
    return bump_ok and bool(record["owner"])

casos = {
    "incompatible_major": {"name": "graph_schema", "owner": "investigations", "breaking": True, "bump": "major"},
    "incompatible_minor": {"name": "graph_schema", "owner": "investigations", "breaking": True, "bump": "minor"},
    "compatible_patch": {"name": "er_engine", "owner": "data-quality", "breaking": False, "bump": "patch"},
    "sin_owner": {"name": "graph_schema", "owner": "", "breaking": True, "bump": "major"},
}
for nombre, record in casos.items():
    print("S39-T1-B", nombre, "PASS" if meets(record) else "REJECT_RELEASE")
`,
          output: `S39-T1-B incompatible_major PASS
S39-T1-B incompatible_minor REJECT_RELEASE
S39-T1-B compatible_patch PASS
S39-T1-B sin_owner REJECT_RELEASE`,
        },
      },
      {
        id: "S39-T1-B-E2",
        subtopicId: "S39-T1-B",
        kind: "independent",
        title: "Owner faltante vs. política de bump",
        preamble:
          "- **Contexto:** el ranker de `ml-risk` no puede salir sin responsable ni con un salto que esconda un cambio incompatible.\n- **Meta:** completar `assess` para que el responsable ausente y el salto incorrecto den códigos distintos.\n- **Éxito:** la línea `PASS REJECT_BUMP_POLICY MISSING:owner MISSING:owner PASS`.\n- **Límites:** si falta el responsable, no mires el salto; no inventes un `owner` por defecto.",
        instruction:
          "1. Conserva el cálculo de claves ausentes.\n2. Si `owner` viene vacío, devuelve también `MISSING:owner`.\n3. Si `breaking` y `bump != \"major\"`, devuelve `REJECT_BUMP_POLICY`; en otro caso, `PASS`.\n4. Imprime los cinco resultados.",
        hint: "Un `owner` vacío y un `owner` ausente dejan el mismo hueco: nadie a quien llamar. Los dos dan `MISSING:owner`.",
        hints: [
          "Un `owner` vacío y un `owner` ausente dejan el mismo hueco: nadie a quien llamar. Los dos dan `MISSING:owner`.",
          "`empty_owner` falla en las dos cosas, y gana el responsable. El orden de los `if` lo decide.",
        ],
        edgeCases: ["owner ausente", "owner vacío y salto incorrecto a la vez", "cambio compatible con patch"],
        tests: "Salida: PASS REJECT_BUMP_POLICY MISSING:owner MISSING:owner PASS",
        feedback:
          "El responsable y el salto son comprobaciones independientes: una permite contactar a alguien y la otra controla cómo evoluciona el contrato. Si las dos dan el mismo código, quien recibe el aviso no sabe qué corregir.",
        retrospective:
          "Un artefacto sin responsable se resuelve asignando a una persona; un salto incorrecto, publicando otra versión. El error clásico es poner un `owner` por defecto para que el lanzamiento pase. Pregunta: ¿por qué `empty_owner` devuelve `MISSING:owner` si su salto también está mal? Luego (E3): el inventario completo.",
        starterCode: {
          language: 'python',
          title: "s39-t1-b-e2.py",
          code: `def assess(record):
    required = {"name", "ver", "owner", "breaking", "bump"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    # DEFECTO: la regla del salto está al revés y el owner vacío se confunde con ella
    ok = (not record["breaking"]) or record["bump"] == "minor"
    return "PASS" if ok and bool(record["owner"]) else "REJECT_BUMP_POLICY"

valid = {
    "case_id": "CASO-LIM-039-T1B",
    "name": "ranker",
    "ver": "3.0.0",
    "owner": "ml-risk",
    "breaking": True,
    "bump": "major",
}
bad_bump = {**valid, "ver": "2.1.0", "bump": "minor"}
no_owner = {k: v for k, v in valid.items() if k != "owner"}
empty_owner = {**bad_bump, "owner": ""}
patch = {**valid, "ver": "2.0.4", "breaking": False, "bump": "patch"}
print(*[assess(r) for r in (valid, bad_bump, no_owner, empty_owner, patch)])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t1-b-e2.py",
          code: `def assess(record):
    required = {"name", "ver", "owner", "breaking", "bump"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if not record["owner"]:
        return "MISSING:owner"
    if record["breaking"] and record["bump"] != "major":
        return "REJECT_BUMP_POLICY"
    return "PASS"

valid = {
    "case_id": "CASO-LIM-039-T1B",
    "name": "ranker",
    "ver": "3.0.0",
    "owner": "ml-risk",
    "breaking": True,
    "bump": "major",
}
bad_bump = {**valid, "ver": "2.1.0", "bump": "minor"}
no_owner = {k: v for k, v in valid.items() if k != "owner"}
empty_owner = {**bad_bump, "owner": ""}
patch = {**valid, "ver": "2.0.4", "breaking": False, "bump": "patch"}
print(*[assess(r) for r in (valid, bad_bump, no_owner, empty_owner, patch)])
`,
          output: `PASS REJECT_BUMP_POLICY MISSING:owner MISSING:owner PASS`,
        },
      },
      {
        id: "S39-T1-B-E3",
        subtopicId: "S39-T1-B",
        kind: "transfer",
        title: "Registry completo o escala",
        preamble:
          "- **Contexto:** el triaje de Lima no se lanza por partes: basta un artefacto sin responsable para escalar el inventario completo (`registry` en el código).\n- **Meta:** escribir `decide` para que revise todos los artefactos y corregir el conteo.\n- **Éxito:** la línea `CONTINUE 4 ESCALATE_NO_OWNER REJECT_BUMP_POLICY`.\n- **Límites:** recorre el inventario entero antes de aprobar; usa `len(registry)` sin ajustes.",
        instruction:
          "1. Recorre `reg.values()` en `decide`.\n2. Sin `owner`, devuelve `ESCALATE_NO_OWNER`; con cambio incompatible y salto distinto de `major`, `REJECT_BUMP_POLICY`.\n3. Devuelve `CONTINUE` después del bucle, no dentro.\n4. Corrige el conteo e imprime la línea.",
        hint: "Un `return \"CONTINUE\"` dentro del bucle aprueba el inventario después de mirar solo el primer artefacto.",
        hints: [
          "Un `return \"CONTINUE\"` dentro del bucle aprueba el inventario después de mirar solo el primer artefacto.",
          "El artefacto sin responsable es el último, `ranker`. Si `decide(no_owner)` aprueba, tu bucle termina antes de llegar a él.",
        ],
        edgeCases: ["owner vacío en el último artefacto", "cambio incompatible sin major", "conteo con un artefacto de menos"],
        tests: "Salida: CONTINUE 4 ESCALATE_NO_OWNER REJECT_BUMP_POLICY",
        feedback:
          "El inventario se aprueba entero: un hueco en un artefacto detiene el lanzamiento aunque los otros tres estén bien. Y el conteo importa, porque decir 3 cuando hay 4 esconde el artefacto que nadie revisó.",
        retrospective:
          "El inventario sale completo o se escala. El error clásico es aprobar dentro del bucle, después del primer artefacto. Pregunta: ¿qué miraría primero un revisor de CF-3, los artefactos en regla o los que no tienen responsable? En el You Do ese mismo inventario va en la ficha del sistema.",
        starterCode: {
          language: 'python',
          title: "s39-t1-b-e3.py",
          code: `registry = {
    "er_engine": {"ver": "1.2.1", "owner": "data-quality", "breaking": False, "bump": "patch"},
    "graph_schema": {"ver": "3.0.0", "owner": "investigations", "breaking": True, "bump": "major"},
    "feature_set": {"ver": "3.1.0", "owner": "ml-platform", "breaking": False, "bump": "minor"},
    "ranker": {"ver": "2.0.4", "owner": "ml-risk", "breaking": False, "bump": "patch"},
}

def decide(reg):
    # DEFECTO: aprueba el inventario sin mirar ningún artefacto
    return "CONTINUE"

no_owner = {**registry, "ranker": {**registry["ranker"], "owner": ""}}
bad_bump = {**registry, "graph_schema": {**registry["graph_schema"], "bump": "minor"}}
# DEFECTO: el conteo no coincide con los artefactos del inventario
print(decide(registry), len(registry) - 1, decide(no_owner), decide(bad_bump))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t1-b-e3.py",
          code: `registry = {
    "er_engine": {"ver": "1.2.1", "owner": "data-quality", "breaking": False, "bump": "patch"},
    "graph_schema": {"ver": "3.0.0", "owner": "investigations", "breaking": True, "bump": "major"},
    "feature_set": {"ver": "3.1.0", "owner": "ml-platform", "breaking": False, "bump": "minor"},
    "ranker": {"ver": "2.0.4", "owner": "ml-risk", "breaking": False, "bump": "patch"},
}

def decide(reg):
    for meta in reg.values():
        if not meta["owner"]:
            return "ESCALATE_NO_OWNER"
        if meta["breaking"] and meta["bump"] != "major":
            return "REJECT_BUMP_POLICY"
    return "CONTINUE"

no_owner = {**registry, "ranker": {**registry["ranker"], "owner": ""}}
bad_bump = {**registry, "graph_schema": {**registry["graph_schema"], "bump": "minor"}}
print(decide(registry), len(registry), decide(no_owner), decide(bad_bump))
`,
          output: `CONTINUE 4 ESCALATE_NO_OWNER REJECT_BUMP_POLICY`,
        },
      },
      {
        id: "S39-T2-A-E1",
        subtopicId: "S39-T2-A",
        kind: "guided",
        title: "Packet mínimo con path y evidencia",
        preamble:
          "- **Contexto:** en `CASO-LIM-039-T2A`, el revisor necesita el camino `E1 → ph:900 → E2` y el hecho del teléfono compartido; el 0.81 solo no le sirve.\n- **Meta:** corregir `meets` para que exija `case_id`, `score`, `evidence` y `graph_path` con contenido.\n- **Éxito:** `completo` y `score_cero` dan `PASS`; los otros tres, `REJECT_PACKET_INCOMPLETE`.\n- **Límites:** no rechaces un score de 0.0: es un valor válido.",
        instruction:
          "1. Lee `meets`: acepta cualquier paquete con score mayor que 0.\n2. Revisa las cuatro claves con `packet.get(...)`.\n3. Trata como vacío `None`, `\"\"` y `[]`, y deja pasar 0.0.\n4. Corre los cinco casos.",
        hint: "`solo_score` tiene el score más alto y es el que menos puede entrar: el revisor no tendría qué citar.",
        hints: [
          "`solo_score` tiene el score más alto y es el que menos puede entrar: el revisor no tendría qué citar.",
          "`bool(0.0)` es `False`. Para no rechazar `score_cero`, compara con los valores vacíos: `packet.get(k) not in (None, \"\", [])`.",
        ],
        edgeCases: ["score 0.99 sin nada más", "evidence vacía", "graph_path vacío", "score 0.0 con paquete completo"],
        tests: "Cinco líneas: `completo` y `score_cero` con `PASS`; `solo_score`, `sin_hechos` y `sin_camino` con `REJECT_PACKET_INCOMPLETE`.",
        feedback:
          "Sin camino ni hechos, el caso no está listo para la cola: es un número que el revisor solo puede creer. Las cuatro claves son el mínimo para que pueda citar algo al decidir.",
        retrospective:
          "El paquete mínimo tiene cuatro piezas. Hay dos errores clásicos: confiar en un score alto y usar `bool(score)`, que rechaza un 0.0 legítimo. Pregunta: ¿qué caso pasa por error si corriges el predicado mirando solo `evidence`? Siguiente (E2): lista vacía frente a clave ausente.",
        starterCode: {
          language: 'python',
          title: "s39-t2-a-e1.py",
          code: `def meets(packet):
    # DEFECTO: decide mirando solo el score
    return packet.get("score", 0) > 0

completo = {
    "case_id": "CASO-LIM-039-T2A",
    "score": 0.81,
    "evidence": ["shared_phone_synth"],
    "graph_path": ["E1", "ph:900", "E2"],
}
casos = {
    "completo": completo,
    "solo_score": {"case_id": "CASO-LIM-039-T2A", "score": 0.99},
    "sin_hechos": {**completo, "evidence": []},
    "sin_camino": {**completo, "graph_path": []},
    "score_cero": {**completo, "score": 0.0},
}
for nombre, packet in casos.items():
    print("S39-T2-A", nombre, "PASS" if meets(packet) else "REJECT_PACKET_INCOMPLETE")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t2-a-e1.py",
          code: `def meets(packet):
    need = ("case_id", "score", "evidence", "graph_path")
    return all(packet.get(k) not in (None, "", []) for k in need)

completo = {
    "case_id": "CASO-LIM-039-T2A",
    "score": 0.81,
    "evidence": ["shared_phone_synth"],
    "graph_path": ["E1", "ph:900", "E2"],
}
casos = {
    "completo": completo,
    "solo_score": {"case_id": "CASO-LIM-039-T2A", "score": 0.99},
    "sin_hechos": {**completo, "evidence": []},
    "sin_camino": {**completo, "graph_path": []},
    "score_cero": {**completo, "score": 0.0},
}
for nombre, packet in casos.items():
    print("S39-T2-A", nombre, "PASS" if meets(packet) else "REJECT_PACKET_INCOMPLETE")
`,
          output: `S39-T2-A completo PASS
S39-T2-A solo_score REJECT_PACKET_INCOMPLETE
S39-T2-A sin_hechos REJECT_PACKET_INCOMPLETE
S39-T2-A sin_camino REJECT_PACKET_INCOMPLETE
S39-T2-A score_cero PASS`,
        },
      },
      {
        id: "S39-T2-A-E2",
        subtopicId: "S39-T2-A",
        kind: "independent",
        title: "Evidence vacía vs. path ausente",
        preamble:
          "- **Contexto:** en la cola de Lima, una lista vacía y una clave ausente se arreglan distinto. La primera dice que se buscó y no hubo nada; la segunda, que nadie llenó el campo.\n- **Meta:** completar `assess` para que las listas vacías den `REJECT_PACKET_INCOMPLETE`.\n- **Éxito:** la línea `PASS REJECT_PACKET_INCOMPLETE MISSING:graph_path REJECT_PACKET_INCOMPLETE`.\n- **Límites:** revisa las dos listas, `evidence` y `graph_path`.",
        instruction:
          "1. Conserva el cálculo de claves ausentes.\n2. Después, rechaza `evidence` o `graph_path` vacíos.\n3. En otro caso, `PASS`.\n4. Imprime las cuatro evaluaciones.",
        hint: "`{**valid, \"evidence\": []}` tiene la clave, así que `missing` no lo detecta. Hace falta mirar el contenido.",
        hints: [
          "`{**valid, \"evidence\": []}` tiene la clave, así que `missing` no lo detecta. Hace falta mirar el contenido.",
          "Si el cuarto resultado es `PASS`, revisaste `evidence` y te faltó `graph_path`.",
        ],
        edgeCases: ["evidence vacía", "graph_path ausente", "graph_path vacío"],
        tests: "Salida: PASS REJECT_PACKET_INCOMPLETE MISSING:graph_path REJECT_PACKET_INCOMPLETE",
        feedback:
          "Con dos códigos, quien arma el paquete sabe si debe completar un campo o volver a buscar evidencia. Con uno solo tendría que abrir cada caso para averiguarlo.",
        retrospective:
          "`MISSING` señala un campo que nadie llenó; `REJECT_PACKET_INCOMPLETE`, uno que llegó vacío. El error clásico es revisar solo las claves. Pregunta: si `evidence` está vacía y además falta `graph_path`, ¿qué código devuelve tu función? Luego (E3): incertidumbre y las cuatro capas de S35.",
        starterCode: {
          language: 'python',
          title: "s39-t2-a-e2.py",
          code: `def assess(packet):
    required = {"case_id", "score", "evidence", "graph_path"}
    missing = sorted(required - packet.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    # DEFECTO: que la clave exista no garantiza que traiga contenido
    return "PASS"

valid = {
    "case_id": "CASO-LIM-039-T2A",
    "score": 0.81,
    "evidence": ["shared_phone_synth"],
    "graph_path": ["E1", "ph:900", "E2"],
}
no_facts = {**valid, "evidence": []}
no_path_key = {k: v for k, v in valid.items() if k != "graph_path"}
empty_path = {**valid, "graph_path": []}
print(assess(valid), assess(no_facts), assess(no_path_key), assess(empty_path))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t2-a-e2.py",
          code: `def assess(packet):
    required = {"case_id", "score", "evidence", "graph_path"}
    missing = sorted(required - packet.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if not packet["evidence"] or not packet["graph_path"]:
        return "REJECT_PACKET_INCOMPLETE"
    return "PASS"

valid = {
    "case_id": "CASO-LIM-039-T2A",
    "score": 0.81,
    "evidence": ["shared_phone_synth"],
    "graph_path": ["E1", "ph:900", "E2"],
}
no_facts = {**valid, "evidence": []}
no_path_key = {k: v for k, v in valid.items() if k != "graph_path"}
empty_path = {**valid, "graph_path": []}
print(assess(valid), assess(no_facts), assess(no_path_key), assess(empty_path))
`,
          output: `PASS REJECT_PACKET_INCOMPLETE MISSING:graph_path REJECT_PACKET_INCOMPLETE`,
        },
      },
      {
        id: "S39-T2-A-E3",
        subtopicId: "S39-T2-A",
        kind: "transfer",
        title: "Capas de explicación o rechazo",
        preamble:
          "- **Contexto:** la ficha de S35 tiene cuatro capas: evidencia, modelo, incertidumbre y decisión humana. Un paquete solo explica el caso si las trae todas.\n- **Meta:** escribir `decide` para que devuelva el código y cuántas capas trae el paquete.\n- **Éxito:** `ok CONTINUE 4`, `score_only REJECT_SCORE_ALONE 1`, `no_facts REJECT_SCORE_ALONE 3`, `no_unc REQUEST_UNCERTAINTY 3` y `no_human REQUEST_HUMAN_SLOT 3`.\n- **Límites:** cuenta las capas del paquete, sin escribir el número; no completes la incertidumbre que falta.",
        instruction:
          "1. Cuenta cuántas claves de `LAYERS` traen contenido.\n2. Sin hechos o sin camino, devuelve `REJECT_SCORE_ALONE` con el conteo.\n3. Sin `uncertainty`, `REQUEST_UNCERTAINTY`; sin `human`, `REQUEST_HUMAN_SLOT`, los dos con el conteo.\n4. En otro caso, `CONTINUE` con el conteo. Corre los cinco paquetes.",
        hint: "El espacio `human` va lleno con un diccionario aunque su decisión sea `None`: la capa existe y espera al revisor.",
        hints: [
          "El espacio `human` va lleno con un diccionario aunque su decisión sea `None`: la capa existe y espera al revisor.",
          "Cuenta con `sum(packet.get(k) not in (None, []) for k in LAYERS)` antes de decidir, y devuelve ese número en todas las rutas.",
        ],
        edgeCases: [
          "solo score",
          "evidence vacía con incertidumbre presente",
          "sin uncertainty",
          "sin espacio para la decisión humana",
        ],
        tests: "Salida: ok CONTINUE 4 / score_only REJECT_SCORE_ALONE 1 / no_facts REJECT_SCORE_ALONE 3 / no_unc REQUEST_UNCERTAINTY 3 / no_human REQUEST_HUMAN_SLOT 3",
        feedback:
          "El conteo dice qué tan completo está el paquete, y el código dice qué hacer con él. `no_facts` trae tres capas y aun así se rechaza, porque la que falta es la que el revisor puede citar.",
        retrospective:
          "Las cuatro capas de S35 llegan juntas a la cola. El error clásico es devolver un 4 fijo cuando el paquete parece completo. Pregunta: si falta la incertidumbre, ¿por qué se pide en vez de escribir `\"ood\": False`? En el You Do, el paquete y las fichas deben contar la misma historia.",
        starterCode: {
          language: 'python',
          title: "s39-t2-a-e3.py",
          code: `# Una clave por capa de S35: evidencia, modelo, incertidumbre y decisión humana
LAYERS = ("evidence", "score", "uncertainty", "human")

def decide(packet):
    # DEFECTO: aprueba siempre y no cuenta las capas del paquete
    return "CONTINUE", 1

ok = {
    "case_id": "CASO-LIM-039-T2A",
    "evidence": ["shared_phone_synth"],
    "graph_path": ["E1", "ph:900", "E2"],
    "score": 0.81,
    "uncertainty": {"interval": [0.71, 0.91], "ood": False, "reason": None},
    "human": {"decision": None, "by": None},
}
score_only = {"case_id": "CASO-LIM-039-T2A", "score": 0.99}
no_facts = {**ok, "evidence": []}
no_unc = {k: v for k, v in ok.items() if k != "uncertainty"}
no_human = {k: v for k, v in ok.items() if k != "human"}
casos = {"ok": ok, "score_only": score_only, "no_facts": no_facts, "no_unc": no_unc, "no_human": no_human}
for nombre, packet in casos.items():
    print(nombre, *decide(packet))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t2-a-e3.py",
          code: `# Una clave por capa de S35: evidencia, modelo, incertidumbre y decisión humana
LAYERS = ("evidence", "score", "uncertainty", "human")

def decide(packet):
    n_layers = sum(packet.get(k) not in (None, []) for k in LAYERS)
    if not packet.get("evidence") or not packet.get("graph_path"):
        return "REJECT_SCORE_ALONE", n_layers
    if "uncertainty" not in packet:
        return "REQUEST_UNCERTAINTY", n_layers
    if "human" not in packet:
        return "REQUEST_HUMAN_SLOT", n_layers
    return "CONTINUE", n_layers

ok = {
    "case_id": "CASO-LIM-039-T2A",
    "evidence": ["shared_phone_synth"],
    "graph_path": ["E1", "ph:900", "E2"],
    "score": 0.81,
    "uncertainty": {"interval": [0.71, 0.91], "ood": False, "reason": None},
    "human": {"decision": None, "by": None},
}
score_only = {"case_id": "CASO-LIM-039-T2A", "score": 0.99}
no_facts = {**ok, "evidence": []}
no_unc = {k: v for k, v in ok.items() if k != "uncertainty"}
no_human = {k: v for k, v in ok.items() if k != "human"}
casos = {"ok": ok, "score_only": score_only, "no_facts": no_facts, "no_unc": no_unc, "no_human": no_human}
for nombre, packet in casos.items():
    print(nombre, *decide(packet))
`,
          output: `ok CONTINUE 4
score_only REJECT_SCORE_ALONE 1
no_facts REJECT_SCORE_ALONE 3
no_unc REQUEST_UNCERTAINTY 3
no_human REQUEST_HUMAN_SLOT 3`,
        },
      },
      {
        id: "S39-T2-B-E1",
        subtopicId: "S39-T2-B",
        kind: "guided",
        title: "Override humano gana al auto",
        preamble:
          "- **Contexto:** en `CASO-LIM-039-T2B`, el automático pondría `queue` (0.9 ≥ 0.7) y el revisor de Lima elige `skip` por evidencia insuficiente.\n- **Meta:** corregir `decide` para que la decisión humana prevalezca y `override` diga si cambió algo.\n- **Éxito:** `cambia skip override True`, `sin_persona queue override False`, `confirma queue override False` y `rescata queue override True`.\n- **Límites:** no toques el score ni el umbral; confirmar la acción automática no es un override.",
        instruction:
          "1. Conserva el cálculo de `auto`.\n2. Si `human` no es `None`, la acción final es `human`; si lo es, `auto`.\n3. Calcula `override` comparando la acción final con la automática.\n4. Corre los cuatro casos.",
        hint: "Son dos preguntas: qué acción vale (la de la persona, si la hay) y si esa acción es distinta de la automática.",
        hints: [
          "Son dos preguntas: qué acción vale (la de la persona, si la hay) y si esa acción es distinta de la automática.",
          "`human is not None` marca `confirma` como override, y ahí la persona no cambió nada. Compara `final != auto`.",
        ],
        edgeCases: [
          "humano elige skip con score alto",
          "sin persona",
          "humano confirma queue",
          "humano sube un caso de score bajo",
        ],
        tests: "Cuatro líneas; solo `cambia` y `rescata` terminan con `override True`.",
        feedback:
          "El score sugiere y la persona decide. Si contaras cada revisión como override, la tasa diría que el equipo corrige al modelo mucho más de lo que lo corrige, y alguien subiría el umbral por un error de conteo.",
        retrospective:
          "La precedencia humana es el centro del triaje, y el indicador `override` mide cuándo cambió el resultado. El error clásico es marcar `True` cada vez que alguien revisa. Pregunta: ¿qué caso de los cuatro separa las dos definiciones? Siguiente (E2): la apelación exige otro revisor.",
        starterCode: {
          language: 'python',
          title: "s39-t2-b-e1.py",
          code: `def decide(score, threshold, human):
    auto = "queue" if score >= threshold else "skip"
    # DEFECTO: ignora a la persona
    final = auto
    return final, False

casos = {
    "cambia": (0.9, 0.7, "skip"),
    "sin_persona": (0.9, 0.7, None),
    "confirma": (0.9, 0.7, "queue"),
    "rescata": (0.2, 0.7, "queue"),
}
for nombre, (score, threshold, human) in casos.items():
    final, override = decide(score, threshold, human)
    print("S39-T2-B", nombre, final, "override", override)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t2-b-e1.py",
          code: `def decide(score, threshold, human):
    auto = "queue" if score >= threshold else "skip"
    final = human if human is not None else auto
    return final, final != auto

casos = {
    "cambia": (0.9, 0.7, "skip"),
    "sin_persona": (0.9, 0.7, None),
    "confirma": (0.9, 0.7, "queue"),
    "rescata": (0.2, 0.7, "queue"),
}
for nombre, (score, threshold, human) in casos.items():
    final, override = decide(score, threshold, human)
    print("S39-T2-B", nombre, final, "override", override)
`,
          output: `S39-T2-B cambia skip override True
S39-T2-B sin_persona queue override False
S39-T2-B confirma queue override False
S39-T2-B rescata queue override True`,
        },
      },
      {
        id: "S39-T2-B-E2",
        subtopicId: "S39-T2-B",
        kind: "independent",
        title: "Apelación con segundo revisor",
        preamble:
          "- **Contexto:** si el cliente apela, el caso se reabre con **otro** revisor; quien decidió la primera vez no puede evaluarse a sí mismo.\n- **Meta:** completar la rama de apelación de `assess`.\n- **Éxito:** la línea `queue skip MISSING:second_reviewer REJECT_SAME_REVIEWER reopen`.\n- **Límites:** no reabras una apelación sin segundo revisor ni con la misma persona.",
        instruction:
          "1. Si hay apelación y falta `second_reviewer`, devuelve `MISSING:second_reviewer`.\n2. Si `second_reviewer` es igual a `reviewer`, devuelve `REJECT_SAME_REVIEWER`.\n3. Si es otra persona, `reopen`.\n4. Conserva las otras ramas e imprime los cinco resultados.",
        hint: "La clave `second_reviewer` no existe en todos los registros: usa `record.get(...)`.",
        hints: [
          "La clave `second_reviewer` no existe en todos los registros: usa `record.get(...)`.",
          "Que haya un segundo nombre no basta. Compáralo con `reviewer` antes de devolver `reopen`.",
        ],
        edgeCases: ["apelación sin segundo revisor", "mismo revisor en la apelación", "override sin apelación"],
        tests: "Salida: queue skip MISSING:second_reviewer REJECT_SAME_REVIEWER reopen",
        feedback:
          "Una apelación sirve cuando la mira alguien que no tomó la primera decisión. Con la misma persona, el registro mostraría dos revisiones y una sola opinión.",
        retrospective:
          "Apelar es pedir otra mirada, y el código lo comprueba con dos nombres distintos. El error clásico es aceptar cualquier valor en `second_reviewer`. Pregunta: ¿qué par de casos detecta ese error? Luego (E3): qué feedback puede volver a los datos.",
        starterCode: {
          language: 'python',
          title: "s39-t2-b-e2.py",
          code: `def assess(record):
    if record["appeal"]:
        return "reopen"  # DEFECTO: reabre sin mirar quién revisa
    if record["human_action"] is not None:
        return record["human_action"]
    return "queue" if record["score"] >= record["threshold"] else "skip"

base = {"case_id": "CASO-LIM-039-T2B", "score": 0.9, "threshold": 0.7,
        "human_action": None, "reviewer": "analyst_7", "appeal": False}
auto_q = dict(base)
changed = {**base, "human_action": "skip"}
no_second = {**changed, "appeal": True}
same = {**no_second, "second_reviewer": "analyst_7"}
other = {**no_second, "second_reviewer": "analyst_9"}
print(*[assess(r) for r in (auto_q, changed, no_second, same, other)])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t2-b-e2.py",
          code: `def assess(record):
    if record["appeal"]:
        second = record.get("second_reviewer")
        if not second:
            return "MISSING:second_reviewer"
        if second == record["reviewer"]:
            return "REJECT_SAME_REVIEWER"
        return "reopen"
    if record["human_action"] is not None:
        return record["human_action"]
    return "queue" if record["score"] >= record["threshold"] else "skip"

base = {"case_id": "CASO-LIM-039-T2B", "score": 0.9, "threshold": 0.7,
        "human_action": None, "reviewer": "analyst_7", "appeal": False}
auto_q = dict(base)
changed = {**base, "human_action": "skip"}
no_second = {**changed, "appeal": True}
same = {**no_second, "second_reviewer": "analyst_7"}
other = {**no_second, "second_reviewer": "analyst_9"}
print(*[assess(r) for r in (auto_q, changed, no_second, same, other)])
`,
          output: `queue skip MISSING:second_reviewer REJECT_SAME_REVIEWER reopen`,
        },
      },
      {
        id: "S39-T2-B-E3",
        subtopicId: "S39-T2-B",
        kind: "transfer",
        title: "Feedback solo con audit completo",
        preamble:
          "- **Contexto:** el feedback del revisor mejora los datos del siguiente entrenamiento, siempre que se sepa quién lo dio y para qué se va a usar.\n- **Meta:** escribir `decide` para cinco eventos del registro.\n- **Éxito:** la línea `LOGGED REJECT_NO_AUDIT REJECT_NO_AUDIT REQUEST_FEEDBACK_ID REJECT_LEAKAGE`.\n- **Límites:** el feedback puede volver como etiqueta (`label`) y nunca como feature del mismo score.",
        instruction:
          "1. Un override sin `by` o sin `reason` devuelve `REJECT_NO_AUDIT`.\n2. Sin `feedback_id`, devuelve `REQUEST_FEEDBACK_ID`.\n3. Si `feedback_use` es `\"feature\"`, hay leakage: devuelve `REJECT_LEAKAGE`.\n4. En otro caso, `LOGGED`. Imprime los cinco resultados.",
        hint: "Autor y razón son dos condiciones: `no_author` y `no_reason` deben fallar por separado.",
        hints: [
          "Autor y razón son dos condiciones: `no_author` y `no_reason` deben fallar por separado.",
          "Usar la decisión del revisor como feature le entrega al modelo la respuesta. Es el `REJECT_LEAKAGE` de S32.",
        ],
        edgeCases: ["override sin autor", "override sin razón", "feedback sin id", "feedback usado como feature"],
        tests: "Salida: LOGGED REJECT_NO_AUDIT REJECT_NO_AUDIT REQUEST_FEEDBACK_ID REJECT_LEAKAGE",
        feedback:
          "El autor y la razón permiten reconstruir la decisión, y el id permite encontrar el feedback después. El uso como etiqueta evita el leakage, es decir, que el modelo se entrene leyendo la respuesta.",
        retrospective:
          "Cada fallo tiene su código porque se corrige en un lugar distinto. El error clásico es guardar todo y revisar después, cuando ya nadie recuerda quién decidió. Pregunta: ¿por qué el mismo feedback vale como etiqueta y causa leakage como feature? En el You Do, `audit.jsonl` guarda estos eventos.",
        starterCode: {
          language: 'python',
          title: "s39-t2-b-e3.py",
          code: `def decide(event):
    # DEFECTO: guarda todo evento, venga como venga
    return "LOGGED"

happy = {
    "case_id": "CASO-LIM-039-T2B",
    "override": True,
    "by": "analyst_7",
    "reason": "evidencia_insuficiente",
    "feedback_id": "fb-01",
    "feedback_use": "label",
}
no_author = {**happy, "by": None}
no_reason = {**happy, "reason": ""}
no_fb_id = {**happy, "feedback_id": None}
as_feature = {**happy, "feedback_use": "feature"}
print(*[decide(e) for e in (happy, no_author, no_reason, no_fb_id, as_feature)])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t2-b-e3.py",
          code: `def decide(event):
    if event["override"] and not (event["by"] and event["reason"]):
        return "REJECT_NO_AUDIT"
    if not event["feedback_id"]:
        return "REQUEST_FEEDBACK_ID"
    if event["feedback_use"] == "feature":
        return "REJECT_LEAKAGE"
    return "LOGGED"

happy = {
    "case_id": "CASO-LIM-039-T2B",
    "override": True,
    "by": "analyst_7",
    "reason": "evidencia_insuficiente",
    "feedback_id": "fb-01",
    "feedback_use": "label",
}
no_author = {**happy, "by": None}
no_reason = {**happy, "reason": ""}
no_fb_id = {**happy, "feedback_id": None}
as_feature = {**happy, "feedback_use": "feature"}
print(*[decide(e) for e in (happy, no_author, no_reason, no_fb_id, as_feature)])
`,
          output: `LOGGED REJECT_NO_AUDIT REJECT_NO_AUDIT REQUEST_FEEDBACK_ID REJECT_LEAKAGE`,
        },
      },
      {
        id: "S39-T3-A-E1",
        subtopicId: "S39-T3-A",
        kind: "guided",
        title: "Secretos bloquean el release",
        preamble:
          "- **Contexto:** en el lanzamiento de `CASO-LIM-039-T3A`, un secreto en el repositorio bloquea aunque el resto de la lista esté en regla.\n- **Meta:** corregir `release_ok`, que hoy aprueba solo cuando **hay** un secreto.\n- **Éxito:** `limpio PASS`, `con_secreto REJECT_RELEASE` y `sin_rbac REJECT_RELEASE`.\n- **Límites:** no borres controles de la lista: cambia cómo se lee uno.",
        instruction:
          "1. Mira qué significa `True` en cada indicador.\n2. En `secrets_in_repo`, `True` es la mala noticia: niégalo con `not`.\n3. Conserva los otros cuatro controles.\n4. Corre los tres casos.",
        hint: "Cuatro indicadores dicen «el control está»; uno dice «el problema está».",
        hints: [
          "Cuatro indicadores dicen «el control está»; uno dice «el problema está».",
          "Si borras `secrets_in_repo` del `all`, `limpio` pasa y `con_secreto` también. El segundo caso te avisa.",
        ],
        edgeCases: ["secrets_in_repo True", "rbac False", "todos los controles en regla"],
        tests: "Tres líneas: `limpio PASS`, `con_secreto REJECT_RELEASE` y `sin_rbac REJECT_RELEASE`.",
        feedback:
          "El defecto hacía lo contrario de lo que se pedía: con un secreto en el repositorio aprobaba y sin él rechazaba. Un AUC alto o un RBAC en regla no compensan ese impedimento.",
        retrospective:
          "Antes de meter un indicador en un `all`, mira qué significa `True`. El error clásico es quitar `secrets_in_repo` para que el caso limpio pase. Pregunta: ¿qué nombre le pondrías al indicador para que `True` fuera la buena noticia? Siguiente (E2): control ausente frente a violación.",
        starterCode: {
          language: 'python',
          title: "s39-t3-a-e1.py",
          code: `def release_ok(c):
    # DEFECTO: lee todos los indicadores como si True fuera bueno
    return all([c["pii_minimized"], c["rbac"], c["secrets_in_repo"], c["slice_metrics"], c["input_limits"]])

limpio = {
    "pii_minimized": True,
    "rbac": True,
    "secrets_in_repo": False,
    "slice_metrics": True,
    "input_limits": True,
}
casos = {
    "limpio": limpio,
    "con_secreto": {**limpio, "secrets_in_repo": True},
    "sin_rbac": {**limpio, "rbac": False},
}
for nombre, checklist in casos.items():
    print("S39-T3-A", nombre, "PASS" if release_ok(checklist) else "REJECT_RELEASE")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t3-a-e1.py",
          code: `def release_ok(c):
    return all([c["pii_minimized"], c["rbac"], not c["secrets_in_repo"], c["slice_metrics"], c["input_limits"]])

limpio = {
    "pii_minimized": True,
    "rbac": True,
    "secrets_in_repo": False,
    "slice_metrics": True,
    "input_limits": True,
}
casos = {
    "limpio": limpio,
    "con_secreto": {**limpio, "secrets_in_repo": True},
    "sin_rbac": {**limpio, "rbac": False},
}
for nombre, checklist in casos.items():
    print("S39-T3-A", nombre, "PASS" if release_ok(checklist) else "REJECT_RELEASE")
`,
          output: `S39-T3-A limpio PASS
S39-T3-A con_secreto REJECT_RELEASE
S39-T3-A sin_rbac REJECT_RELEASE`,
        },
      },
      {
        id: "S39-T3-A-E2",
        subtopicId: "S39-T3-A",
        kind: "independent",
        title: "Missing de control vs. secrets activos",
        preamble:
          "- **Contexto:** un control que nadie revisó, un secreto en el repositorio y un control que falló se corrigen de tres maneras distintas.\n- **Meta:** completar `assess` con un código para cada situación.\n- **Éxito:** la línea `PASS REJECT_SECRETS MISSING:rbac REJECT_RELEASE`.\n- **Límites:** no confundas la clave ausente con un control en `False`.",
        instruction:
          "1. Conserva el cálculo de claves ausentes.\n2. Si `secrets_in_repo` es verdadero, devuelve `REJECT_SECRETS`.\n3. Si algún otro control está en `False`, `REJECT_RELEASE`.\n4. En otro caso, `PASS`. Imprime las cuatro evaluaciones.",
        hint: "`no_rbac_key` no trae la clave; `raw_pii` la trae con `False`. El primero es `MISSING` y el segundo, un rechazo.",
        hints: [
          "`no_rbac_key` no trae la clave; `raw_pii` la trae con `False`. El primero es `MISSING` y el segundo, un rechazo.",
          "Al revisar los otros controles, saca `secrets_in_repo` del grupo: ahí `False` es lo correcto.",
        ],
        edgeCases: ["secreto en el repositorio", "rbac ausente", "PII sin minimizar"],
        tests: "Salida: PASS REJECT_SECRETS MISSING:rbac REJECT_RELEASE",
        feedback:
          "`REJECT_SECRETS` tiene su propio código porque es urgente: hay que revocar la credencial antes de cualquier otra cosa. `MISSING` pide que alguien revise, y `REJECT_RELEASE`, que alguien corrija.",
        retrospective:
          "Tres códigos, tres respuestas: revisar, revocar o corregir. El error clásico es dar `PASS` en cuanto no hay secretos y olvidar los otros controles. Pregunta: ¿qué caso te avisa de ese olvido? Luego (E3): la tasa de envíos erróneos por canal.",
        starterCode: {
          language: 'python',
          title: "s39-t3-a-e2.py",
          code: `def assess(c):
    required = {"pii_minimized", "rbac", "secrets_in_repo", "slice_metrics", "input_limits"}
    missing = sorted(required - c.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    # DEFECTO: con las claves presentes ya aprueba
    return "PASS"

valid = {
    "pii_minimized": True,
    "rbac": True,
    "secrets_in_repo": False,
    "slice_metrics": True,
    "input_limits": True,
}
leak = {**valid, "secrets_in_repo": True}
no_rbac_key = {k: v for k, v in valid.items() if k != "rbac"}
raw_pii = {**valid, "pii_minimized": False}
print(assess(valid), assess(leak), assess(no_rbac_key), assess(raw_pii))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t3-a-e2.py",
          code: `def assess(c):
    required = {"pii_minimized", "rbac", "secrets_in_repo", "slice_metrics", "input_limits"}
    missing = sorted(required - c.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if c["secrets_in_repo"]:
        return "REJECT_SECRETS"
    controls = required - {"secrets_in_repo"}
    return "PASS" if all(c[k] for k in controls) else "REJECT_RELEASE"

valid = {
    "pii_minimized": True,
    "rbac": True,
    "secrets_in_repo": False,
    "slice_metrics": True,
    "input_limits": True,
}
leak = {**valid, "secrets_in_repo": True}
no_rbac_key = {k: v for k, v in valid.items() if k != "rbac"}
raw_pii = {**valid, "pii_minimized": False}
print(assess(valid), assess(leak), assess(no_rbac_key), assess(raw_pii))
`,
          output: `PASS REJECT_SECRETS MISSING:rbac REJECT_RELEASE`,
        },
      },
      {
        id: "S39-T3-A-E3",
        subtopicId: "S39-T3-A",
        kind: "transfer",
        title: "Fairness de cola por slice, no culpa",
        preamble:
          "- **Contexto:** en el lote sintético, `fp_rate` es la fracción de casos que no merecían revisión y aun así entraron a la cola. Un valor alto en un canal mide el daño que causa la cola ahí, y no dice que ese canal sea culpable de algo.\n- **Meta:** corregir `decide` para que calcule la tasa de cada canal y responda según el peor.\n- **Éxito:** la línea `CONTINUE canal_web REQUEST_SLICE_METRICS None REJECT_SLICE_FP canal_web`.\n- **Límites:** sin canales no hay tasa que evaluar: pide las métricas.",
        instruction:
          "1. Si `slices` está vacío, devuelve `REQUEST_SLICE_METRICS` y `None`.\n2. Calcula `queued_wrong / negatives` para cada canal.\n3. Busca el canal con la tasa más alta.\n4. Si supera `fp_threshold`, `REJECT_SLICE_FP`; si no, `CONTINUE`. Devuelve también el nombre del canal.",
        hint: "En `high_fp` la tasa global es 24/250 = 0.096, por debajo del límite de 0.15. La de `canal_web` es 20/50 = 0.40.",
        hints: [
          "En `high_fp` la tasa global es 24/250 = 0.096, por debajo del límite de 0.15. La de `canal_web` es 20/50 = 0.40.",
          "Con un diccionario `rates` de canal a tasa, `max(rates, key=rates.get)` devuelve el nombre del canal con la tasa más alta.",
        ],
        edgeCases: ["slices vacío", "tasa global baja con un canal alto", "peor canal en segunda posición"],
        tests: "Salida: CONTINUE canal_web REQUEST_SLICE_METRICS None REJECT_SLICE_FP canal_web",
        feedback:
          "El promedio global se ve bien porque `canal_app` tiene muchos más casos. En `canal_web`, cuatro de cada diez casos que no merecían revisión entran a la cola, y eso solo aparece al mirar canal por canal.",
        retrospective:
          "La equidad se mira por grupo y por el peor grupo, como en los slices de S35. El error clásico es aprobar con la tasa global. Pregunta: con solo 5 casos negativos en un canal, ¿confiarías en su tasa? En el You Do, la ficha del modelo lleva esta tabla por canal.",
        starterCode: {
          language: 'python',
          title: "s39-t3-a-e3.py",
          code: `def decide(payload):
    slices = payload["slices"]
    total = sum(s["negatives"] for s in slices) or 1
    # DEFECTO: una sola tasa global esconde al canal que va peor
    fp_rate = sum(s["queued_wrong"] for s in slices) / total
    return "CONTINUE" if fp_rate <= payload["fp_threshold"] else "REJECT_SLICE_FP", "global"

happy = {
    "case_id": "CASO-LIM-039-T3A",
    "fp_threshold": 0.15,
    "slices": [
        {"name": "canal_app", "queued_wrong": 16, "negatives": 200},
        {"name": "canal_web", "queued_wrong": 11, "negatives": 100},
    ],
}
empty = {**happy, "slices": []}
high_fp = {**happy, "slices": [
    {"name": "canal_app", "queued_wrong": 4, "negatives": 200},
    {"name": "canal_web", "queued_wrong": 20, "negatives": 50},
]}
print(*decide(happy), *decide(empty), *decide(high_fp))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t3-a-e3.py",
          code: `def decide(payload):
    slices = payload["slices"]
    if not slices:
        return "REQUEST_SLICE_METRICS", None
    rates = {s["name"]: s["queued_wrong"] / s["negatives"] for s in slices}
    worst = max(rates, key=rates.get)
    status = "REJECT_SLICE_FP" if rates[worst] > payload["fp_threshold"] else "CONTINUE"
    return status, worst

happy = {
    "case_id": "CASO-LIM-039-T3A",
    "fp_threshold": 0.15,
    "slices": [
        {"name": "canal_app", "queued_wrong": 16, "negatives": 200},
        {"name": "canal_web", "queued_wrong": 11, "negatives": 100},
    ],
}
empty = {**happy, "slices": []}
high_fp = {**happy, "slices": [
    {"name": "canal_app", "queued_wrong": 4, "negatives": 200},
    {"name": "canal_web", "queued_wrong": 20, "negatives": 50},
]}
print(*decide(happy), *decide(empty), *decide(high_fp))
`,
          output: `CONTINUE canal_web REQUEST_SLICE_METRICS None REJECT_SLICE_FP canal_web`,
        },
      },
      {
        id: "S39-T3-B-E1",
        subtopicId: "S39-T3-B",
        kind: "guided",
        title: "Incidente manda sobre drift",
        preamble:
          "- **Contexto:** en `CASO-LIM-039-T3B` hay incidente y drift a la vez. Con datos ya expuestos, abstenerse un poco más no alcanza.\n- **Meta:** corregir la prioridad de `mode(drift_high, incident)`.\n- **Éxito:** `ambos human_only`, `solo_drift abstain_more` y `estable normal`.\n- **Límites:** con incidente nunca devuelvas `abstain_more`; sin incidente, el drift conserva su modo.",
        instruction:
          "1. Pregunta primero por `incident`.\n2. Después, por `drift_high`.\n3. Si no hay ninguno, `normal`.\n4. Corre los tres casos.",
        hint: "Gana el primer `if` que se cumple. Con las dos condiciones en `True`, ¿cuál debería ganar?",
        hints: [
          "Gana el primer `if` que se cumple. Con las dos condiciones en `True`, ¿cuál debería ganar?",
          "Si `solo_drift` te da `normal`, borraste la rama del drift en vez de moverla.",
        ],
        edgeCases: ["incidente y drift a la vez", "solo drift", "sin ninguno"],
        tests: "Tres líneas: `ambos human_only`, `solo_drift abstain_more` y `estable normal`.",
        feedback:
          "En `human_only` el automático deja de saltarse casos y todo espera a una persona. La cola avanza más lento, y es la respuesta correcta mientras se contiene el daño.",
        retrospective:
          "El orden de los `if` es la política. El error clásico es escribir las dos reglas bien y ponerlas en el orden equivocado; solo el caso con las dos condiciones lo muestra. Pregunta: ¿qué harías si apareciera un tercer modo entre los dos? Siguiente (E2): la tabla completa.",
        starterCode: {
          language: 'python',
          title: "s39-t3-b-e1.py",
          code: `def mode(drift_high, incident):
    # DEFECTO: el orden de los if no respeta la prioridad del runbook
    if drift_high:
        return "abstain_more"
    if incident:
        return "human_only"
    return "normal"

record = {"case_id": "CASO-LIM-039-T3B", "drift_high": True, "incident": True}
solo_drift = {**record, "incident": False}
estable = {**solo_drift, "drift_high": False}
for nombre, r in (("ambos", record), ("solo_drift", solo_drift), ("estable", estable)):
    print("S39-T3-B", nombre, mode(r["drift_high"], r["incident"]))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t3-b-e1.py",
          code: `def mode(drift_high, incident):
    if incident:
        return "human_only"
    if drift_high:
        return "abstain_more"
    return "normal"

record = {"case_id": "CASO-LIM-039-T3B", "drift_high": True, "incident": True}
solo_drift = {**record, "incident": False}
estable = {**solo_drift, "drift_high": False}
for nombre, r in (("ambos", record), ("solo_drift", solo_drift), ("estable", estable)):
    print("S39-T3-B", nombre, mode(r["drift_high"], r["incident"]))
`,
          output: `S39-T3-B ambos human_only
S39-T3-B solo_drift abstain_more
S39-T3-B estable normal`,
        },
      },
      {
        id: "S39-T3-B-E2",
        subtopicId: "S39-T3-B",
        kind: "independent",
        title: "Tabla de modos ops del triage",
        preamble:
          "- **Contexto:** el runbook de la fintech sintética necesita la tabla con las cuatro combinaciones, porque quien está de guardia la lee a las tres de la mañana.\n- **Meta:** corregir `mode` para que cada combinación dé el modo del runbook.\n- **Éxito:** la línea `normal abstain_more human_only human_only`.\n- **Límites:** los argumentos van en el orden `(drift_high, incident)`; no imprimas la línea sin llamar a `mode`.",
        instruction:
          "1. Escribe a mano la tabla de las cuatro combinaciones.\n2. Compara tu tabla con lo que imprime el starter: hay dos filas cambiadas.\n3. Corrige qué modo devuelve cada condición y en qué orden se pregunta.\n4. Corre las cuatro llamadas.",
        hint: "Sin nada, `normal`; solo drift, `abstain_more`; con incidente, `human_only`, haya drift o no.",
        hints: [
          "Sin nada, `normal`; solo drift, `abstain_more`; con incidente, `human_only`, haya drift o no.",
          "El starter acierta la cuarta combinación por casualidad: pregunta por el drift primero y devuelve el modo del incidente.",
        ],
        edgeCases: ["las dos condiciones en True", "solo drift", "solo incidente"],
        tests: "Salida: normal abstain_more human_only human_only",
        feedback:
          "Con los modos cambiados, un drift leve cortaba la automatización y un incidente la dejaba andando. La tabla completa lo hace visible; una sola prueba no.",
        retrospective:
          "Con dos condiciones hay cuatro filas, y conviene probarlas todas. El error clásico es revisar solo la fila donde el código ya acertaba. Pregunta: ¿qué filas daban bien antes de corregir el código? Luego (E3): a qué versión volver.",
        starterCode: {
          language: 'python',
          title: "s39-t3-b-e2.py",
          code: `def mode(drift_high, incident):
    # DEFECTO: los modos están cambiados entre sí
    if drift_high:
        return "human_only"
    if incident:
        return "abstain_more"
    return "normal"

print(mode(False, False), mode(True, False), mode(False, True), mode(True, True))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t3-b-e2.py",
          code: `def mode(drift_high, incident):
    if incident:
        return "human_only"
    if drift_high:
        return "abstain_more"
    return "normal"

print(mode(False, False), mode(True, False), mode(False, True), mode(True, True))
`,
          output: `normal abstain_more human_only human_only`,
        },
      },
      {
        id: "S39-T3-B-E3",
        subtopicId: "S39-T3-B",
        kind: "transfer",
        title: "Rollback versionado o monitor de drift",
        preamble:
          "- **Contexto:** el rollback vuelve al modelo y al umbral anteriores, los dos con versión. El umbral `thr-v1` se eligió para los scores de `ranker-2.0.3`, así que viajan juntos.\n- **Meta:** escribir `decide` para seis situaciones de operación.\n- **Éxito:** `incidente` y `ambos` dan `ROLLBACK ranker-2.0.3 thr-v1`; los dos casos sin versión previa, `REQUEST_PREV_MODEL`; `solo_drift`, `MONITOR abstain_more`; y `estable`, `STAY current_model`.\n- **Límites:** si falta una versión previa, pídela; el drift sin incidente no revierte el modelo.",
        instruction:
          "1. Con incidente y las dos versiones previas, devuelve `ROLLBACK`, el modelo y el umbral.\n2. Con incidente y alguna versión ausente, `REQUEST_PREV_MODEL`.\n3. Solo con drift, `MONITOR abstain_more`.\n4. Sin nada, `STAY current_model`. Corre los seis casos.",
        hint: "Decide primero si hay incidente. Dentro de esa rama, comprueba que tienes las dos versiones antes de volver a ellas.",
        hints: [
          "Decide primero si hay incidente. Dentro de esa rama, comprueba que tienes las dos versiones antes de volver a ellas.",
          "`sin_umbral_previo` tiene modelo y no tiene umbral: volver a medias dejaría un corte elegido para otros scores.",
        ],
        edgeCases: ["incidente sin modelo previo", "incidente sin umbral previo", "incidente y drift a la vez", "solo drift"],
        tests: "Seis líneas: ROLLBACK ranker-2.0.3 thr-v1 en `incidente` y `ambos`; REQUEST_PREV_MODEL en los dos casos sin versión previa; MONITOR abstain_more en `solo_drift`; STAY current_model en `estable`.",
        feedback:
          "Revertir y abstenerse son controles distintos. Seguir con el modelo actual durante un incidente prolonga el daño, y revertir por un drift leve descarta un modelo que quizá solo hay que recalibrar.",
        retrospective:
          "El rollback necesita saber a dónde vuelve, y por eso las versiones se guardan antes de necesitarlas. El error clásico es volver al modelo anterior con el umbral nuevo. Pregunta: ¿por qué es mejor pedir la versión que adivinar un id? En el You Do, un incidente lleva el bundle a `human_only` y lo deja en el registro.",
        starterCode: {
          language: 'python',
          title: "s39-t3-b-e3.py",
          code: `def decide(ops):
    # DEFECTO: se queda siempre con la versión actual
    return "STAY current_model"

incidente = {
    "case_id": "CASO-LIM-039-T3B",
    "incident": True,
    "drift_high": False,
    "prev_model_id": "ranker-2.0.3",
    "prev_thr_id": "thr-v1",
}
casos = {
    "incidente": incidente,
    "sin_modelo_previo": {**incidente, "prev_model_id": None},
    "sin_umbral_previo": {**incidente, "prev_thr_id": None},
    "ambos": {**incidente, "drift_high": True},
    "solo_drift": {**incidente, "incident": False, "drift_high": True},
    "estable": {**incidente, "incident": False},
}
for nombre, ops in casos.items():
    print(nombre, decide(ops))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t3-b-e3.py",
          code: `def decide(ops):
    if ops["incident"]:
        if not (ops["prev_model_id"] and ops["prev_thr_id"]):
            return "REQUEST_PREV_MODEL"
        return "ROLLBACK " + ops["prev_model_id"] + " " + ops["prev_thr_id"]
    if ops["drift_high"]:
        return "MONITOR abstain_more"
    return "STAY current_model"

incidente = {
    "case_id": "CASO-LIM-039-T3B",
    "incident": True,
    "drift_high": False,
    "prev_model_id": "ranker-2.0.3",
    "prev_thr_id": "thr-v1",
}
casos = {
    "incidente": incidente,
    "sin_modelo_previo": {**incidente, "prev_model_id": None},
    "sin_umbral_previo": {**incidente, "prev_thr_id": None},
    "ambos": {**incidente, "drift_high": True},
    "solo_drift": {**incidente, "incident": False, "drift_high": True},
    "estable": {**incidente, "incident": False},
}
for nombre, ops in casos.items():
    print(nombre, decide(ops))
`,
          output: `incidente ROLLBACK ranker-2.0.3 thr-v1
sin_modelo_previo REQUEST_PREV_MODEL
sin_umbral_previo REQUEST_PREV_MODEL
ambos ROLLBACK ranker-2.0.3 thr-v1
solo_drift MONITOR abstain_more
estable STAY current_model`,
        },
      },
      {
        id: "S39-T4-A-E1",
        subtopicId: "S39-T4-A",
        kind: "guided",
        title: "Aceptación sin auto-label de fraude",
        preamble:
          "- **Contexto:** la lista de aceptación de `CASO-LIM-039-T4A` debe traer el criterio `no_auto_fraud_label`, que prohíbe convertir el score en etiqueta de fraude.\n- **Meta:** corregir `meets` para que exija los tres criterios de `ESENCIALES`.\n- **Éxito:** `completa` da `PASS`; `con_alias`, `sin_registro` y `sin_corrida`, `REJECT_ACCEPTANCE`.\n- **Límites:** no aceptes nombres parecidos ni cambies las listas.",
        instruction:
          "1. Lee `meets`: busca `auto_fraud_ok`, que no es un criterio del contrato.\n2. Comprueba que los tres nombres de `ESENCIALES` estén en la lista.\n3. Conserva los nombres exactos.\n4. Corre los cuatro casos.",
        hint: "`con_alias` trae un nombre que suena a lo mismo y dice lo contrario: `auto_fraud_ok` se lee como permiso.",
        hints: [
          "`con_alias` trae un nombre que suena a lo mismo y dice lo contrario: `auto_fraud_ok` se lee como permiso.",
          "Un conjunto está contenido en otro con `<=`: `ESENCIALES <= set(acceptance)`.",
        ],
        edgeCases: ["alias en lugar del criterio", "falta audit_log", "falta e2e_synthetic_run"],
        tests: "Cuatro líneas: `completa` con `PASS`; `con_alias`, `sin_registro` y `sin_corrida` con `REJECT_ACCEPTANCE`.",
        feedback:
          "Sin la prohibición escrita, la corrida de extremo a extremo puede terminar bien y aun así etiquetar fraude. El nombre exacto es lo que permite que otra persona, o un script, compruebe el criterio.",
        retrospective:
          "Los criterios se citan por su nombre exacto. El error clásico es cambiar el nombre buscado y olvidar los otros dos criterios. Pregunta: ¿qué casos pasan por error si tu función solo mira `no_auto_fraud_label`? Siguiente (E2): la regresión y la firma externa.",
        starterCode: {
          language: 'python',
          title: "s39-t4-a-e1.py",
          code: `ESENCIALES = {"e2e_synthetic_run", "audit_log", "no_auto_fraud_label"}

def meets(acceptance):
    # DEFECTO: busca un nombre que no está en el contrato
    return "auto_fraud_ok" in acceptance and "audit_log" in acceptance

completa = [
    "e2e_synthetic_run",
    "baseline_in_metrics",
    "abstention_path",
    "audit_log",
    "no_auto_fraud_label",
    "regression_smoke_s27_s39",
]
casos = {
    "completa": completa,
    "con_alias": [c.replace("no_auto_fraud_label", "auto_fraud_ok") for c in completa],
    "sin_registro": [c for c in completa if c != "audit_log"],
    "sin_corrida": [c for c in completa if c != "e2e_synthetic_run"],
}
for nombre, acceptance in casos.items():
    print("S39-T4-A", nombre, "PASS" if meets(acceptance) else "REJECT_ACCEPTANCE")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t4-a-e1.py",
          code: `ESENCIALES = {"e2e_synthetic_run", "audit_log", "no_auto_fraud_label"}

def meets(acceptance):
    return ESENCIALES <= set(acceptance)

completa = [
    "e2e_synthetic_run",
    "baseline_in_metrics",
    "abstention_path",
    "audit_log",
    "no_auto_fraud_label",
    "regression_smoke_s27_s39",
]
casos = {
    "completa": completa,
    "con_alias": [c.replace("no_auto_fraud_label", "auto_fraud_ok") for c in completa],
    "sin_registro": [c for c in completa if c != "audit_log"],
    "sin_corrida": [c for c in completa if c != "e2e_synthetic_run"],
}
for nombre, acceptance in casos.items():
    print("S39-T4-A", nombre, "PASS" if meets(acceptance) else "REJECT_ACCEPTANCE")
`,
          output: `S39-T4-A completa PASS
S39-T4-A con_alias REJECT_ACCEPTANCE
S39-T4-A sin_registro REJECT_ACCEPTANCE
S39-T4-A sin_corrida REJECT_ACCEPTANCE`,
        },
      },
      {
        id: "S39-T4-A-E2",
        subtopicId: "S39-T4-A",
        kind: "independent",
        title: "CF-3 externo, sin auto-promoción",
        preamble:
          "- **Contexto:** las notas de cierre dicen qué tramo cubrió la regresión, qué comandos corrieron y quién revisa CF-3. Declararse promovido uno mismo es motivo de rechazo.\n- **Meta:** completar `assess` con un código por cada problema de las notas.\n- **Éxito:** `completas PASS`, `autopromovidas REJECT_AUTO_PASS` y `sin_tramo MISSING:regression_scope`. `tramo_parcial` y `revision_propia` dan `REJECT_GATE_NOTES`; `sin_correr` y `un_fallo`, `REJECT_REGRESSION`.\n- **Límites:** el tramo es exactamente `S27-S39`; un log vacío o con un comando fallido no cuenta como regresión.",
        instruction:
          "1. Conserva el cálculo de claves ausentes.\n2. Con `self_declared_promotion` verdadero, devuelve `REJECT_AUTO_PASS`.\n3. Si el tramo no es `S27-S39` o `cf3_review` no es `external`, `REJECT_GATE_NOTES`.\n4. Si `regression_status` no da `pass`, `REJECT_REGRESSION`; en otro caso, `PASS`.",
        hint: "`regression_status` ya está escrita. Úsala con `notes[\"regression_log\"]` y compara el resultado con `\"pass\"`.",
        hints: [
          "`regression_status` ya está escrita. Úsala con `notes[\"regression_log\"]` y compara el resultado con `\"pass\"`.",
          "`sin_correr` trae la clave `regression_log`, pero vacía. `all([])` es `True`, y por eso la función pregunta primero si hay comandos.",
        ],
        edgeCases: [
          "self_declared_promotion True",
          "tramo incompleto",
          "revisión que no es externa",
          "log vacío",
          "un comando que salió con 1",
        ],
        tests: "Siete líneas, una por caso: PASS, REJECT_AUTO_PASS, MISSING:regression_scope, REJECT_GATE_NOTES dos veces y REJECT_REGRESSION dos veces.",
        feedback:
          "Las notas sirven si otra persona puede repetir lo que dicen. Un tramo recortado o un log vacío parecen una regresión y no lo son, y la promoción autodeclarada quita del medio al revisor externo.",
        retrospective:
          "Tú dejas la evidencia y otra persona cierra el nivel. El error clásico es escribir «regresión hecha» sin comandos detrás. Pregunta: ¿qué caso pasaría por error si solo comprobaras que el log no está vacío? En el You Do, el manifest guarda `self_declared_promotion: false` y el log completo.",
        starterCode: {
          language: 'python',
          title: "s39-t4-a-e2.py",
          code: `def regression_status(log):
    # La misma función de S26
    if not log:
        return "not_run"
    return "pass" if all(rc == 0 for _, rc in log) else "fail"

def assess(notes):
    required = {"regression_scope", "regression_log", "cf3_review", "self_declared_promotion"}
    missing = sorted(required - notes.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    # DEFECTO: con las claves presentes ya aprueba
    return "PASS"

valid = {
    "regression_scope": "S27-S39",
    "regression_log": [("python -m pytest s30_er/ -q", 0), ("python -m pytest s34_thr/ -q", 0)],
    "cf3_review": "external",
    "self_declared_promotion": False,
}
casos = {
    "completas": valid,
    "autopromovidas": {**valid, "self_declared_promotion": True},
    "sin_tramo": {k: v for k, v in valid.items() if k != "regression_scope"},
    "tramo_parcial": {**valid, "regression_scope": "S30-S39"},
    "revision_propia": {**valid, "cf3_review": "self"},
    "sin_correr": {**valid, "regression_log": []},
    "un_fallo": {**valid, "regression_log": [("python -m pytest s30_er/ -q", 0), ("python -m pytest s34_thr/ -q", 1)]},
}
for nombre, notes in casos.items():
    print(nombre, assess(notes))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t4-a-e2.py",
          code: `def regression_status(log):
    # La misma función de S26
    if not log:
        return "not_run"
    return "pass" if all(rc == 0 for _, rc in log) else "fail"

def assess(notes):
    required = {"regression_scope", "regression_log", "cf3_review", "self_declared_promotion"}
    missing = sorted(required - notes.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if notes["self_declared_promotion"]:
        return "REJECT_AUTO_PASS"
    if notes["regression_scope"] != "S27-S39" or notes["cf3_review"] != "external":
        return "REJECT_GATE_NOTES"
    if regression_status(notes["regression_log"]) != "pass":
        return "REJECT_REGRESSION"
    return "PASS"

valid = {
    "regression_scope": "S27-S39",
    "regression_log": [("python -m pytest s30_er/ -q", 0), ("python -m pytest s34_thr/ -q", 0)],
    "cf3_review": "external",
    "self_declared_promotion": False,
}
casos = {
    "completas": valid,
    "autopromovidas": {**valid, "self_declared_promotion": True},
    "sin_tramo": {k: v for k, v in valid.items() if k != "regression_scope"},
    "tramo_parcial": {**valid, "regression_scope": "S30-S39"},
    "revision_propia": {**valid, "cf3_review": "self"},
    "sin_correr": {**valid, "regression_log": []},
    "un_fallo": {**valid, "regression_log": [("python -m pytest s30_er/ -q", 0), ("python -m pytest s34_thr/ -q", 1)]},
}
for nombre, notes in casos.items():
    print(nombre, assess(notes))
`,
          output: `completas PASS
autopromovidas REJECT_AUTO_PASS
sin_tramo MISSING:regression_scope
tramo_parcial REJECT_GATE_NOTES
revision_propia REJECT_GATE_NOTES
sin_correr REJECT_REGRESSION
un_fallo REJECT_REGRESSION`,
        },
      },
      {
        id: "S39-T4-A-E3",
        subtopicId: "S39-T4-A",
        kind: "transfer",
        title: "Demo e2e: happy, override y abstención",
        preamble:
          "- **Contexto:** la demo de aceptación debe mostrar el camino normal (`happy`), una decisión humana que cambia el resultado (`override`) y una abstención fuera de distribución (`ood_abstain`).\n- **Meta:** escribir `decide` para que compruebe qué caminos cubre la demo.\n- **Éxito:** la línea `CONTINUE 3 REJECT_HAPPY_ONLY REQUEST_DEMO_PATH REQUEST_DEMO_PATH`.\n- **Límites:** usa los nombres de `CANON`; `ood` no es `ood_abstain`.",
        instruction:
          "1. Calcula qué caminos de `CANON` están en la lista.\n2. Si están los tres, devuelve `CONTINUE` y cuántos son.\n3. Si solo está `happy`, `REJECT_HAPPY_ONLY`.\n4. En otro caso, `REQUEST_DEMO_PATH`. Imprime los cuatro resultados.",
        hint: "Trabaja con conjuntos: `CANON & set(paths)` da los caminos cubiertos, sin importar el orden.",
        hints: [
          "Trabaja con conjuntos: `CANON & set(paths)` da los caminos cubiertos, sin importar el orden.",
          "`with_alias` tiene tres elementos y cubre dos caminos. Si te da `CONTINUE`, estás contando la lista.",
        ],
        edgeCases: ["solo happy", "falta ood_abstain", "tres nombres con un alias"],
        tests: "Salida: CONTINUE 3 REJECT_HAPPY_ONLY REQUEST_DEMO_PATH REQUEST_DEMO_PATH",
        feedback:
          "La demo prueba el control humano y la abstención, que son las partes que nadie ve cuando todo sale bien. Tres archivos en la carpeta no garantizan tres caminos.",
        retrospective:
          "Se compara qué caminos hay, no cuántos nombres hay. El error clásico es aprobar con `len(paths) == 3`. Pregunta: ¿por qué `ood` a secas no basta? No dice qué hizo el sistema con ese caso. En el You Do, los `demo_path` del registro cumplen este contrato.",
        starterCode: {
          language: 'python',
          title: "s39-t4-a-e3.py",
          code: `CANON = {"happy", "override", "ood_abstain"}

def decide(paths):
    # DEFECTO: cuenta los caminos sin mirar cuáles son
    return "CONTINUE", len(paths)

full = ["happy", "override", "ood_abstain"]
happy_only = ["happy"]
partial = ["happy", "override"]
with_alias = ["happy", "override", "ood"]
print(*decide(full), decide(happy_only)[0], decide(partial)[0], decide(with_alias)[0])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t4-a-e3.py",
          code: `CANON = {"happy", "override", "ood_abstain"}

def decide(paths):
    covered = CANON & set(paths)
    if covered == CANON:
        return "CONTINUE", len(covered)
    if covered == {"happy"}:
        return "REJECT_HAPPY_ONLY", len(covered)
    return "REQUEST_DEMO_PATH", len(covered)

full = ["happy", "override", "ood_abstain"]
happy_only = ["happy"]
partial = ["happy", "override"]
with_alias = ["happy", "override", "ood"]
print(*decide(full), decide(happy_only)[0], decide(partial)[0], decide(with_alias)[0])
`,
          output: `CONTINUE 3 REJECT_HAPPY_ONLY REQUEST_DEMO_PATH REQUEST_DEMO_PATH`,
        },
      },
      {
        id: "S39-T4-B-E1",
        subtopicId: "S39-T4-B",
        kind: "guided",
        title: "Tres cards: model, data, system",
        preamble:
          "- **Contexto:** el cierre de `CASO-LIM-039-T4B` necesita tres fichas: del modelo, de los datos y del sistema.\n- **Meta:** corregir `meets` para que exija esas tres y acepte que haya más.\n- **Éxito:** `completas` y `con_extra` dan `PASS`; `sin_system` y `ops_por_system`, `REJECT_CARDS`.\n- **Límites:** una ficha extra no reemplaza a una que falta.",
        instruction:
          "1. Saca `\"ops\"` del conjunto exigido.\n2. Comprueba que las tres fichas mínimas estén contenidas en `cards`.\n3. No exijas igualdad: una cuarta ficha no estorba.\n4. Corre los cuatro casos.",
        hint: "El mínimo es `{\"model\", \"data\", \"system\"}`. Pregúntate si está contenido, no si es igual.",
        hints: [
          "El mínimo es `{\"model\", \"data\", \"system\"}`. Pregúntate si está contenido, no si es igual.",
          "Contar tampoco sirve: `ops_por_system` tiene tres fichas y le falta la del sistema.",
        ],
        edgeCases: ["falta system", "ops en lugar de system", "ficha extra"],
        tests: "Cuatro líneas: `completas` y `con_extra` con `PASS`; `sin_system` y `ops_por_system` con `REJECT_CARDS`.",
        feedback:
          "La ficha del sistema es la que dice cómo se pasa a `human_only` y a qué versión se vuelve. Sin ella, el revisor externo sabe qué hace el modelo y no sabe qué pasa cuando falla.",
        retrospective:
          "Tres fichas responden tres preguntas: qué puede hacer el modelo, de dónde salen los datos y cómo se opera el sistema. El error clásico es comprobar solo cuántas hay. Pregunta: ¿qué caso falla si usas `==` en lugar de `<=`? Siguiente (E2): qué métricas llevan.",
        starterCode: {
          language: 'python',
          title: "s39-t4-b-e1.py",
          code: `def meets(cards):
    # DEFECTO: pide una ficha que no está en el mínimo
    return set(cards) == {"model", "data", "system", "ops"}

casos = {
    "completas": ["model", "data", "system"],
    "sin_system": ["model", "data"],
    "ops_por_system": ["model", "data", "ops"],
    "con_extra": ["model", "data", "system", "ops"],
}
for nombre, cards in casos.items():
    print("S39-T4-B", nombre, "PASS" if meets(cards) else "REJECT_CARDS")
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t4-b-e1.py",
          code: `def meets(cards):
    return {"model", "data", "system"} <= set(cards)

casos = {
    "completas": ["model", "data", "system"],
    "sin_system": ["model", "data"],
    "ops_por_system": ["model", "data", "ops"],
    "con_extra": ["model", "data", "system", "ops"],
}
for nombre, cards in casos.items():
    print("S39-T4-B", nombre, "PASS" if meets(cards) else "REJECT_CARDS")
`,
          output: `S39-T4-B completas PASS
S39-T4-B sin_system REJECT_CARDS
S39-T4-B ops_por_system REJECT_CARDS
S39-T4-B con_extra PASS`,
        },
      },
      {
        id: "S39-T4-B-E2",
        subtopicId: "S39-T4-B",
        kind: "independent",
        title: "Valor operativo, no solo AUC",
        preamble:
          "- **Contexto:** en la cola de altas de clientes, el cierre necesita las tres métricas de valor de la teoría. Un AUC suelto no dice cuánto trabajo da la cola.\n- **Meta:** corregir `assess` para que exija las tres claves de `KEYS`.\n- **Éxito:** la línea `PASS REJECT_VALUE_METRICS MISSING:value REJECT_VALUE_METRICS PASS`.\n- **Límites:** una tasa de overrides de 0.0 es un valor válido, no una métrica ausente.",
        instruction:
          "1. Conserva la rama `MISSING:value`.\n2. Quita `auc` de la condición.\n3. Comprueba que las tres claves de `KEYS` estén en `payload[\"value\"]`.\n4. Imprime los cinco resultados.",
        hint: "`no_time` trae dos métricas de valor y un AUC, y le falta el tiempo de revisión.",
        hints: [
          "`no_time` trae dos métricas de valor y un AUC, y le falta el tiempo de revisión.",
          "Compara claves, no valores: `KEYS <= payload[\"value\"].keys()`. Si revisas con `all(value.get(k) ...)`, `zero_rate` falla porque 0.0 cuenta como falso.",
        ],
        edgeCases: ["solo auc", "falta median_review_s", "override_rate 0.0"],
        tests: "Salida: PASS REJECT_VALUE_METRICS MISSING:value REJECT_VALUE_METRICS PASS",
        feedback:
          "`precision_at_k` dice si la cola acierta, `override_rate` cuánto la corrigen y `median_review_s` cuánto tiempo cuesta. Con una sola, el equipo no puede decidir si agranda el turno o recalibra el modelo.",
        retrospective:
          "El valor de la cola se ve en cómo trabaja. El error clásico es aceptar un AUC de 0.91 como métrica de valor. Pregunta: ¿qué código devuelve un `value` vacío, `{}`? Luego (E3): el post mórtem.",
        starterCode: {
          language: 'python',
          title: "s39-t4-b-e2.py",
          code: `KEYS = {"precision_at_k", "override_rate", "median_review_s"}

def assess(payload):
    if "value" not in payload:
        return "MISSING:value"
    # DEFECTO: se conforma con cualquier métrica conocida
    ok = "auc" in payload["value"] or "override_rate" in payload["value"]
    return "PASS" if ok else "REJECT_VALUE_METRICS"

complete = {"value": {"precision_at_k": 0.75, "override_rate": 0.25, "median_review_s": 90}}
only_auc = {"value": {"auc": 0.91}}
no_value = {"cards": ["model"]}
no_time = {"value": {"precision_at_k": 0.75, "override_rate": 0.25, "auc": 0.91}}
zero_rate = {"value": {"precision_at_k": 0.75, "override_rate": 0.0, "median_review_s": 90}}
print(*[assess(p) for p in (complete, only_auc, no_value, no_time, zero_rate)])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t4-b-e2.py",
          code: `KEYS = {"precision_at_k", "override_rate", "median_review_s"}

def assess(payload):
    if "value" not in payload:
        return "MISSING:value"
    return "PASS" if KEYS <= payload["value"].keys() else "REJECT_VALUE_METRICS"

complete = {"value": {"precision_at_k": 0.75, "override_rate": 0.25, "median_review_s": 90}}
only_auc = {"value": {"auc": 0.91}}
no_value = {"cards": ["model"]}
no_time = {"value": {"precision_at_k": 0.75, "override_rate": 0.25, "auc": 0.91}}
zero_rate = {"value": {"precision_at_k": 0.75, "override_rate": 0.0, "median_review_s": 90}}
print(*[assess(p) for p in (complete, only_auc, no_value, no_time, zero_rate)])
`,
          output: `PASS REJECT_VALUE_METRICS MISSING:value REJECT_VALUE_METRICS PASS`,
        },
      },
      {
        id: "S39-T4-B-E3",
        subtopicId: "S39-T4-B",
        kind: "transfer",
        title: "Post mórtem blameless con acciones",
        preamble:
          "- **Contexto:** el post mórtem *blameless* de un incidente del triaje busca la causa en el proceso y termina con acciones.\n- **Meta:** escribir `decide` para que revise `blameless`, `root_cause` y `actions`.\n- **Éxito:** la línea `CONTINUE True REJECT_BLAMEFUL REQUEST_ROOT_CAUSE REQUEST_ACTIONS`.\n- **Límites:** cada fallo tiene su código; el segundo valor dice si el documento se puede publicar.",
        instruction:
          "1. Si `blameless` no es `True`, devuelve `REJECT_BLAMEFUL` y `False`.\n2. Si `root_cause` está vacío, `REQUEST_ROOT_CAUSE` y `False`.\n3. Si `actions` está vacía, `REQUEST_ACTIONS` y `False`.\n4. En otro caso, `CONTINUE` y `True`. Imprime las cuatro rutas.",
        hint: "Señalar culpables rompe el contrato, y por eso se rechaza. Una causa o una acción que faltan se piden.",
        hints: [
          "Señalar culpables rompe el contrato, y por eso se rechaza. Una causa o una acción que faltan se piden.",
          "Una cadena vacía y una lista vacía cuentan como falso: `if not pm[\"actions\"]` detecta `[]`.",
        ],
        edgeCases: ["blameless False", "root_cause vacío", "actions vacía"],
        tests: "Salida: CONTINUE True REJECT_BLAMEFUL REQUEST_ROOT_CAUSE REQUEST_ACTIONS",
        feedback:
          "Si el documento señala a una persona, la próxima vez nadie contará qué pasó. Y si no trae acciones, el incidente se repite con el mismo proceso.",
        retrospective:
          "Un post mórtem útil tiene causa y acciones, y no tiene culpables. El error clásico es publicarlo con la lista de acciones vacía «para completarla después». Pregunta: ¿qué escribirías como causa si alguien publicó el umbral equivocado? En el You Do escribes uno sobre el incidente de tu bundle.",
        starterCode: {
          language: 'python',
          title: "s39-t4-b-e3.py",
          code: `def decide(pm):
    # DEFECTO: acepta cualquier post mórtem
    return "CONTINUE", True

happy = {
    "case_id": "CASO-LIM-039-T4B",
    "blameless": True,
    "root_cause": "calib_drift",
    "actions": ["rollback", "recalibrate"],
}
blameful = {**happy, "blameless": False}
no_rc = {**happy, "root_cause": ""}
no_actions = {**happy, "actions": []}
print(*decide(happy), decide(blameful)[0], decide(no_rc)[0], decide(no_actions)[0])
`,
        },
        solutionCode: {
          language: 'python',
          title: "s39-t4-b-e3.py",
          code: `def decide(pm):
    if pm["blameless"] is not True:
        return "REJECT_BLAMEFUL", False
    if not pm["root_cause"]:
        return "REQUEST_ROOT_CAUSE", False
    if not pm["actions"]:
        return "REQUEST_ACTIONS", False
    return "CONTINUE", True

happy = {
    "case_id": "CASO-LIM-039-T4B",
    "blameless": True,
    "root_cause": "calib_drift",
    "actions": ["rollback", "recalibrate"],
}
blameful = {**happy, "blameless": False}
no_rc = {**happy, "root_cause": ""}
no_actions = {**happy, "actions": []}
print(*decide(happy), decide(blameful)[0], decide(no_rc)[0], decide(no_actions)[0])
`,
          output: `CONTINUE True REJECT_BLAMEFUL REQUEST_ROOT_CAUSE REQUEST_ACTIONS`,
        },
      },
    ],
  },
  youDo: {
    title: "Responsible ML Case Triage (cierre CP-N3-C) + notas regresión N3/CF-3",
    context:
      "Arma el bundle (la carpeta con todo el expediente) de CP-N3-C: un triaje sintético que corre de extremo a extremo sobre `CASO-LIM-039`. El starter ya tiene el flujo, los paquetes de evidencia, el registro de auditoría y las tres fichas. Le faltan seis piezas, marcadas `TODO 1` a `TODO 6`, y por eso `aceptacion` imprime varios `False`. El modelo es de juguete: reemplázalo por el de tu proyecto de S33 si quieres, sin cambiar los contratos. El capstone CP-N3-C pide esta misma información como `triage.score(case) -> TriageDecision`: score, umbral, decisión de apoyo, abstención, calibración y tasas por canal. Todo eso ya sale de `build_bundle`. Al final corres la regresión de S27 a S39 y dejas el expediente de **CF-3** para un revisor externo.",
    objectives: [
      "Correr el flujo intake → cola con `label_space=\"needs_review\"` y `auto_fraud=False`",
      "Elegir el umbral por costo y capacidad, y compararlo con el baseline (TODO 1)",
      "Fijar la prioridad incidente > drift > normal, con rollback del modelo y del umbral (TODO 2)",
      "Rechazar overrides sin autor o razón y apelaciones con el mismo revisor (TODO 3)",
      "Calcular las métricas de valor desde el registro de auditoría (TODO 4)",
      "Completar el inventario de versiones, la lista de riesgos y el post mórtem (TODO 5)",
      "Correr la regresión de S27 a S39 y guardar cada comando con su código de salida (TODO 6)",
      "Entregar el expediente de CF-3 sin autodeclarar la promoción",
    ],
    requirements: [
      "La corrida usa solo datos sintéticos y la biblioteca estándar, y se repite con un comando",
      "`aceptacion` imprime `True` en sus diez criterios",
      "Ninguna salida etiqueta fraude ni parentesco",
      "Cada decisión queda en `audit.jsonl` con la acción automática, la final, `by`, `reason` y `ts`; la demo incluye un `queue`, un `skip` por umbral, un override y una abstención",
      "Las cifras de las fichas se calculan en la corrida; ninguna se escribe a mano",
      "La regresión tiene al menos trece comandos, uno por sección de S27 a S39, y todos salieron con 0",
      "Dos pruebas de contrato para CF-3: el grafo lee lo que entrega ER, y el triaje lee lo que entrega el grafo",
      "El README explica en español profesional cómo repetir la corrida, los límites de los datos y qué queda pendiente",
      "El manifest declara `self_declared_promotion=false` hasta la revisión externa, sin secretos ni PII real",
    ],
    starterCode: `# CP-N3-C: triaje de extremo a extremo sobre CASO-LIM-039 (sintético, solo biblioteca estándar)
# Corre desde el inicio, pero \`aceptacion\` imprime varios False. Completa los TODO 1 a 6.
from hashlib import sha256
from pathlib import Path
from statistics import median
import json
import shutil

STAGES = ("intake", "er", "relation_graph", "features", "model_score", "queue")
CANALES_TRAIN = {"canal_app", "canal_web"}  # un canal nuevo está fuera de distribución (S35)
CAPACITY = 5          # casos que el turno alcanza a revisar
C_FP, C_FN = 2, 10    # costo de una revisión de más y de un caso perdido (S34)
PREV = {"model": "ranker-2.0.3", "thr": "thr-v1"}

# Validación, aparte del entrenamiento: (score del modelo, regla del baseline, merecía revisión, canal)
VALIDATION = [
    (0.92, 1, 1, "canal_app"), (0.88, 1, 1, "canal_web"), (0.81, 0, 1, "canal_app"),
    (0.74, 1, 0, "canal_web"), (0.70, 1, 1, "canal_app"), (0.62, 0, 0, "canal_web"),
    (0.55, 1, 0, "canal_app"), (0.48, 0, 0, "canal_web"), (0.40, 0, 0, "canal_app"),
    (0.33, 0, 0, "canal_web"), (0.21, 0, 0, "canal_app"), (0.10, 0, 0, "canal_web"),
]
LABELS = [row[2] for row in VALIDATION]

# TODO 5: completa responsables, controles y post mórtem (T1-B, T3-A y T4-B)
REGISTRY = {
    "graph_schema": {"ver": "3.0.0", "owner": "investigations"},
    "feature_set": {"ver": "3.1.0", "owner": ""},
    "ranker": {"ver": "2.1.0", "owner": ""},
}
CHECKLIST = {"pii_minimized": True, "rbac": None, "slice_metrics": None,
             "input_limits": None, "secrets_in_repo": None}
POSTMORTEM = {"blameless": True, "timeline": [], "root_cause": "", "actions": []}

# TODO 6: un par (comando, código de salida) por sección, de S27 a S39 (13 como mínimo), con
# subprocess.run([sys.executable, "-m", "pytest", "s30_er/", "-q"]).returncode
REGRESSION_LOG = []


# --- Umbral y métricas de validación ---
def cost_and_load(scores, labels, thr):
    pred = [s >= thr for s in scores]
    fp = sum(p and not y for p, y in zip(pred, labels))
    fn = sum(not p and bool(y) for p, y in zip(pred, labels))
    return fp * C_FP + fn * C_FN, sum(pred)

def choose_threshold(scores, labels, capacity):
    # TODO 1: entre los scores observados, el de menor costo que no pase la capacidad (S34)
    return 0.5

def brier(scores, labels):
    return round(sum((s - y) ** 2 for s, y in zip(scores, labels)) / len(labels), 3)

def false_queue_by_slice(thr):
    rates = {}
    for canal in sorted(CANALES_TRAIN):
        negatives = [row[0] >= thr for row in VALIDATION if row[3] == canal and row[2] == 0]
        rates[canal] = {"false_queue": round(sum(negatives) / len(negatives), 2), "n": len(negatives)}
    return rates


# --- Paquete y decisión ---
def build_packet(case):
    ood = case["canal"] not in CANALES_TRAIN
    contrib = round(0.31 * min(case["n_vinculos"], 2), 2)
    score = None if ood else round(0.35 + contrib, 2)
    return {
        "case_id": case["case_id"],
        "evidence": case["evidence"],
        "graph_path": case["graph_path"],
        "score": score,
        "model_contrib": {} if ood else {"n_vinculos": contrib},
        "uncertainty": {
            "interval": None if ood else [round(score - 0.1, 2), round(min(1.0, score + 0.1), 2)],
            "ood": ood,
            "reason": "ood" if ood else None,
        },
        "human": {"decision": None, "by": None},
        "label_space": "needs_review",
        "auto_fraud": False,
    }

def ops_mode(incident, drift_high):
    # TODO 2: incidente > drift > normal (T3-B)
    return "normal"

def auto_action(packet, thr, mode):
    if packet["uncertainty"]["ood"]:
        return "ood_abstain"
    near = abs(packet["score"] - thr) < 0.10
    if mode == "human_only" or (mode == "abstain_more" and near):
        return "queued_for_human"
    return "queue" if packet["score"] >= thr else "skip"

def record_decision(audit, case_id, path, auto, ts, human=None, by=None, reason=None, review_s=None):
    # TODO 3a: rechaza con ValueError una decisión humana sin by o sin reason (T2-B)
    final = human if human is not None else auto
    event = {"case_id": case_id, "demo_path": path, "auto": auto, "final": final,
             "override": final != auto, "by": by, "reason": reason, "ts": ts, "review_s": review_s}
    audit.append(event)
    return event

def appeal(event, second_reviewer):
    # TODO 3b: exige un revisor distinto del que decidió (T2-B-E2)
    return "reopen"

def value_metrics(audit, k):
    # TODO 4: precision_at_k desde VALIDATION; override_rate y median_review_s desde audit (T4-B)
    return {}


# --- Fichas y expediente ---
def regression_status(log):
    if not log:
        return "not_run"
    return "pass" if all(rc == 0 for _, rc in log) else "fail"

def write_card(path, title, fields):
    lines = ["# " + title] + ["- **" + k + ":** " + json.dumps(v, ensure_ascii=False) for k, v in fields.items()]
    path.write_text("\\n".join(lines) + "\\n", encoding="utf-8")

DEMO_CASES = [
    {"case_id": "CASO-LIM-039-c001", "path": "happy", "canal": "canal_app", "n_vinculos": 2,
     "evidence": ["shared_phone_synth"], "graph_path": ["E1", "ph:900", "E2"],
     "human": {"human": "queue", "by": "analyst_7", "reason": "camino_verificado", "review_s": 90}},
    {"case_id": "CASO-LIM-039-c002", "path": "override", "canal": "canal_web", "n_vinculos": 2,
     "evidence": ["shared_phone_synth"], "graph_path": ["E3", "ph:901", "E4"],
     "human": {"human": "skip", "by": "analyst_7", "reason": "telefono_de_la_oficina", "review_s": 140}},
    {"case_id": "CASO-LIM-039-c003", "path": "ood_abstain", "canal": "billetera_qr", "n_vinculos": 1,
     "evidence": ["canal_nuevo"], "graph_path": ["E5", "ph:902", "E6"], "human": {}},
    {"case_id": "CASO-LIM-039-c004", "path": "bajo_umbral", "canal": "canal_app", "n_vinculos": 0,
     "evidence": ["alta_sin_vinculos"], "graph_path": ["E7"], "human": {}},
]

def fresh_dir(out):
    # Solo borra una carpeta que esta misma función generó antes (tiene manifest.json)
    if out.exists():
        if not (out / "manifest.json").exists():
            raise FileExistsError(str(out) + " existe y no es un bundle: elige otra carpeta")
        shutil.rmtree(out)
    out.mkdir(parents=True)

def build_bundle(out, *, incident=False, drift_high=False, run_id="run-001"):
    fresh_dir(out)
    scores = [row[0] for row in VALIDATION]
    thr = choose_threshold(scores, LABELS, CAPACITY)
    mode = ops_mode(incident, drift_high)
    audit, packets = [], []
    for i, case in enumerate(DEMO_CASES):
        packet = build_packet(case)
        ts = "2026-08-03T09:0" + str(i)
        event = record_decision(audit, case["case_id"], case["path"], auto_action(packet, thr, mode), ts, **case["human"])
        packet["human"] = {"decision": event["final"] if event["by"] else None, "by": event["by"]}
        packets.append(packet)
    cost_model, n_review = cost_and_load(scores, LABELS, thr)
    cost_base, _ = cost_and_load([row[1] for row in VALIDATION], LABELS, 1)
    validation = {"thr": thr, "n_review": n_review, "cost_model": cost_model, "cost_baseline": cost_base,
                  "brier": brier(scores, LABELS), "slices": false_queue_by_slice(thr)}
    model_card = {"use": "queue_rank", "out_of_scope": ["fraud_label", "parentesco"],
                  "owner": REGISTRY["ranker"]["owner"], "contestability": True,
                  "validacion": validation, "valor": value_metrics(audit, k=CAPACITY)}
    write_card(out / "model-card.md", "Ficha del modelo", model_card)
    write_card(out / "data-card.md", "Ficha de los datos", {
        "fuentes": "casos sintéticos CASO-LIM-039, sin PII real",
        "validacion": str(len(VALIDATION)) + " casos etiquetados, aparte del entrenamiento",
        "limites": "muestra mínima por canal: las tasas ilustran el cálculo"})
    write_card(out / "system-card.md", "Ficha del sistema", {
        "modo": mode, "prioridad": "incidente > drift > normal", "rollback": PREV,
        "inventario": REGISTRY, "controles": CHECKLIST})
    (out / "packets.json").write_text(json.dumps(packets, indent=2, ensure_ascii=False), encoding="utf-8")
    (out / "audit.jsonl").write_text("".join(json.dumps(e, sort_keys=True) + "\\n" for e in audit), encoding="utf-8")
    (out / "postmortem.json").write_text(json.dumps(POSTMORTEM, indent=2, ensure_ascii=False), encoding="utf-8")
    files = sorted(p.name for p in out.iterdir())
    manifest = {
        "run_id": run_id, "mode": mode, "stages": list(STAGES),
        "regression_scope": "S27-S39", "regression_log": REGRESSION_LOG,
        "regression": regression_status(REGRESSION_LOG),
        "cf3_review": "external", "self_declared_promotion": False,
        "artifact_sha256": {name: sha256((out / name).read_bytes()).hexdigest() for name in files},
    }
    (out / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return {"manifest": manifest, "packets": packets, "audit": audit, "model_card": model_card}


# --- Aceptación: mira lo que el código hizo, no lo que el manifest declara ---
def rejects_silent_override():
    try:
        record_decision([], "x", "prueba", "queue", "2026-08-03T10:00", human="skip")
    except ValueError:
        return True
    return False

def aceptacion(normal, incidente):
    val, audit = normal["model_card"]["validacion"], normal["audit"]
    scores = [row[0] for row in VALIDATION]
    costs = [cost_and_load(scores, LABELS, t) for t in scores]
    best = min(cost for cost, load in costs if load <= CAPACITY)
    top = sorted(VALIDATION, reverse=True)[:CAPACITY]
    decided = {"by": "analyst_7"}
    valor = normal["model_card"]["valor"]
    reviewed = [e["review_s"] for e in audit if e["review_s"] is not None]
    return {
        "umbral_por_costo": val["n_review"] <= CAPACITY and val["cost_model"] == best < val["cost_baseline"],
        "modos": (ops_mode(True, True), ops_mode(False, True), ops_mode(False, False))
        == ("human_only", "abstain_more", "normal"),
        "incidente_corta_automatico": all(e["auto"] not in ("queue", "skip") for e in incidente["audit"]),
        "override_con_autor": rejects_silent_override(),
        "apelacion_con_otro_revisor": appeal(decided, "analyst_7") != "reopen" and appeal(decided, "analyst_9") == "reopen",
        "metricas_desde_el_registro": valor.get("median_review_s") == median(reviewed)
        and valor.get("override_rate") == sum(e["override"] for e in audit) / len(audit)
        and valor.get("precision_at_k") == sum(row[2] for row in top) / CAPACITY,
        "caminos_de_la_demo": {"happy", "override", "ood_abstain"} <= {e["demo_path"] for e in audit}
        and [e["final"] for e in audit] == ["queue", "skip", "ood_abstain", "skip"],
        "sin_fraude_automatico": all(p["auto_fraud"] is False and p["label_space"] == "needs_review" for p in normal["packets"]),
        "inventario_controles_postmortem": all(m["owner"] for m in REGISTRY.values())
        and all(v is (k != "secrets_in_repo") for k, v in CHECKLIST.items())
        and POSTMORTEM["blameless"] is True and all(POSTMORTEM[k] for k in ("timeline", "root_cause", "actions")),
        "regresion_s27_s39": normal["manifest"]["regression"] == "pass" and len(REGRESSION_LOG) >= 13,
    }

if __name__ == "__main__":
    normal = build_bundle(Path("out/normal"), run_id="demo-normal")
    incidente = build_bundle(Path("out/incidente"), incident=True, run_id="demo-incidente")
    criterios = aceptacion(normal, incidente)
    for nombre, ok in criterios.items():
        print(nombre, ok)
    print("faltan", [n for n, ok in criterios.items() if not ok])
    print("promocion: la decide el revisor externo de CF-3")
`,
    portfolioNote:
      "Este bundle cierra CP-N3-C y alimenta CF-3. Publica el código, las fichas y el log de regresión; en el README, separa lo que comprobaste de lo que todavía depende del revisor externo.",
    retrospective:
      "Antes de entregar: (1) ¿Qué archivo le muestras a quien pregunte por qué el caso `c002` terminó en `skip`? (2) Cambia una etiqueta de `VALIDATION` y corre otra vez: ¿se movió el umbral?, ¿cambiaron las cifras de la ficha sin que la editaras? (3) Escribe en el README una frase de impacto con una métrica calculada y el número de casos que la respalda. La promoción de nivel la decide el revisor de CF-3.",
    rubric: [
      { criterion: "Triaje de extremo a extremo de CP-N3-C: paquete, registro de auditoría y los tres caminos de la demo", weight: "25%" },
      { criterion: "Los diez criterios de `aceptacion` dan True por lo que hace el código, y la corrida se repite", weight: "20%" },
      { criterion: "Privacidad y límites: sin PII real, sin secretos y con las tasas por canal en la ficha", weight: "20%" },
      { criterion: "Pruebas de los casos difíciles: override sin autor, caso fuera de distribución, incidente y apelación", weight: "15%" },
      { criterion: "Código legible, con una frontera clara por etapa", weight: "10%" },
      { criterion: "README en español profesional, con límites y pasos para repetir la corrida", weight: "10%" },
      { criterion: "Requisito eliminatorio: la regresión de S27 a S39 trae sus comandos y códigos de salida, y nadie autodeclara la promoción", weight: "gate" },
      { criterion: "Requisito eliminatorio: ninguna salida etiqueta fraude ni parentesco; ER solo afirma la misma entidad", weight: "gate" },
    ],
  },
  selfCheck: {
    questions: [
      {
        question: "El label_space del triage N3 es preferentemente:",
        options: ["fraud_certainty / probabilidad de fraude", "same_family / parentesco probable", "needs_review / prioridad de cola", "confirmed / caso ya resuelto"],
        correctIndex: 2,
        explanation:
          "El score ordena trabajo humano en la cola; needs_review (o prioridad de cola) es el espacio de etiquetas correcto. No declares fraude, parentesco ni culpabilidad automática a partir de ese ordenamiento.",
      },
      {
        question: "Sobre regresión S27–S39 y CF-3 en tu entrega de S39:",
        options: ["Documentas la regresión y el expediente; la promoción la confirma un revisor externo", "Tu script marca promoción automáticamente si el e2e imprime OK", "Entregas solo el expediente, porque el smoke ya corrió en cada sección", "Repites el smoke de S39; las secciones anteriores ya quedaron aprobadas"],
        correctIndex: 0,
        explanation:
          "Dejas smoke de regresión y el expediente CF-3 listos. La confirmación de promoción es una revisión externa sobre esa evidencia, no un auto-PASS del script.",
      },
      {
        question: "Evidence packet debe incluir:",
        options: ["Solo el score del modelo", "Evidencia y path además del score", "Solo la persona responsable del repositorio de ML", "Evidencia y path, sin el score, para no influir en el revisor"],
        correctIndex: 1,
        explanation:
          "Sin evidence y graph_path el revisor no puede comprobar nada. El score solo es insuficiente, y ocultarlo tampoco sirve: el revisor lo contrasta con la evidencia.",
      },
      {
        question: "Ante incidente grave el modo seguro es:",
        options: ["Ignorar y subir throughput", "Subir contamination del training set para que el modelo marque más casos", "Etiquetar fraude masivo con el score", "human_only / rollback a artefacto previo"],
        correctIndex: 3,
        explanation:
          "Fail-closed: human_only y rollback versionado. No conviertas el score en etiqueta masiva de fraude ni «arregles» el incidente contaminando datos.",
      },
      {
        question: "Un breaking change en graph_schema del triage exige:",
        options: ["Bump patch, porque el schema nuevo sigue aceptando los mismos tipos de nodo", "Bump minor, porque solo cambia un archivo", "Bump major, responsable contactable y revalidación de paths", "Reescribir los packets ya firmados con el schema nuevo"],
        correctIndex: 2,
        explanation:
          "Semver major + responsable + regresión de contratos (incluyendo paths del grafo) evitan packets incompatibles en cola humana.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "Google Model Cards",
        url: "https://modelcards.withgoogle.com/about",
        note: "Límites del score, label_space y no autofraude",
      },
      {
        label: "NIST AI RMF",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        note: "Gobernanza y riesgo de sistemas de IA",
      },
      {
        label: "SRE / embracing risk",
        url: "https://sre.google/sre-book/embracing-risk/",
        note: "Error budget, incidentes y trade-offs ops",
      },
      {
        label: "SRE postmortem culture",
        url: "https://sre.google/sre-book/postmortem-culture/",
        note: "Cultura de post mórtem blameless del triage",
      },
      {
        label: "sklearn model evaluation",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        note: "Métricas y calibración conceptual del ranker",
      },
      {
        label: "sklearn calibration",
        url: "https://scikit-learn.org/stable/modules/calibration.html",
        note: "Confiabilidad de scores de prioridad",
      },
      {
        label: "Python logging (audit trail)",
        url: "https://docs.python.org/3/library/logging.html",
        note: "Audit log sin PII real",
      },
      {
        label: "Twelve-Factor App",
        url: "https://12factor.net/",
        note: "Contratos ops del control plane",
      },
    ],
    books: [
      {
        label: "Building ML Powered Applications",
        note: "Sistemas ML end-to-end y feedback humano",
      },
      {
        label: "Incident management handbooks",
        note: "Post mórtem blameless y runbooks",
      },
    ],
    courses: [
      {
        label: "TensorFlow Responsible AI",
        url: "https://www.tensorflow.org/responsible_ai",
        note: "Oversight, fairness y documentación",
      },
      {
        label: "Coursera Machine Learning (Andrew Ng)",
        url: "https://www.coursera.org/learn/machine-learning",
        note: "Baselines y evaluación responsable",
      },
      {
        label: "deeplearning.ai — AI For Everyone",
        url: "https://www.deeplearning.ai/courses/ai-for-everyone/",
        note: "Framing responsable de IA en producto",
      },
      {
        label: "MIT 6.036 Intro ML",
        url: "https://ocw.mit.edu/courses/6-036-introduction-to-machine-learning-fall-2020/",
        note: "Fundamentos ML del score de prioridad",
      },
      {
        label: "Harvard CS50P",
        url: "https://cs50.harvard.edu/python",
        note: "Pedagogía progresiva",
      },
      {
        label: "Py4E",
        url: "https://www.py4e.com",
        note: "Stdlib-first progressive disclosure",
      },
    ],
  },
}
