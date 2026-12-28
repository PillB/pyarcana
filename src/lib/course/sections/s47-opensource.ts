/**
 * S47 — MLOps: experimentos, registro y serving
 *
 * The filename and the exported id ("opensource") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section47: CourseSection = {
  id: "opensource",
  index: 47,
  title: "MLOps: experimentos, registro y serving",
  shortTitle: "MLOps serving",
  tagline: "El camino de un modelo desde el experimento hasta el servicio: corridas que se repiten, versiones aprobadas y una vuelta atrás ensayada",
  estimatedHours: 9,
  level: "Producción gobernada",
  phase: 3,
  icon: "Server",
  accentColor: "bg-gradient-to-br from-amber-500 to-red-600",
  jobRelevance:
    "En un equipo de atención, un ranker (un modelo que ordena los casos por prioridad) decide qué se revisa primero. MLOps es la ingeniería que lleva ese modelo a producción y lo mantiene allí. Aquí aprendes a demostrar que un modelo nuevo mejora al que está en uso, a registrar cada versión y a responder dentro del tiempo prometido. Después lo pruebas con una parte pequeña del tráfico y, si algo empeora, vuelves a la versión anterior sin borrar lo que pasó.",
  learningOutcomes: [
    { text: "Registrar una corrida de experimento (*run*) con parámetros, semilla y métrica, y repetirla para comprobar que el resultado cabe en una tolerancia acordada" },
    { text: "Comparar un candidato con el modelo vigente solo si los dos se midieron con el mismo holdout (casos apartados para medir) y la misma métrica" },
    { text: "Promover una versión en el registro de modelos si su firma (qué recibe y qué devuelve) es la del servicio y alguien aprobó ese mismo archivo" },
    { text: "Comprobar la huella del archivo, la versión de las features y que la model card, la ficha del modelo, esté completa" },
    { text: "Comparar las features calculadas por lotes y en línea, y detener el servicio si difieren o si usan datos posteriores a la decisión" },
    { text: "Medir el p95 (el tiempo que no superan 95 de cada 100 solicitudes) y decidir cuándo activar el fallback, la respuesta de respaldo" },
    { text: "Observar un modelo en shadow (responde y nadie ve su salida), abrir un canary y decidir con errores, calidad y muestra" },
    { text: "Volver a la última versión buena, retirar versiones y dejar escrito quién lo decidió y por qué" },
  ],
  theory: [
    {
      heading: "Un modelo que nadie puede reproducir tampoco se puede defender",
      paragraphs: [
        "Entrenaste un modelo que funciona. Seis semanas después la métrica cae y alguien pregunta qué cambió: ¿los datos, el código, la versión de una librería, la semilla? Si nadie lo anotó, solo queda adivinar, y el equipo no puede reparar lo que no sabe reconstruir.",
        "Una **corrida** (*run*) es un intento de entrenamiento guardado con lo que hace falta para repetirlo: los parámetros, los datos, la semilla y la métrica que salió. Funciona como un cuaderno de laboratorio. Con ese registro comparas dos intentos y separas una mejora real de la suerte con que arrancó el entrenamiento.",
        "Cuando un candidato gana, entra al **registro de modelos** (*model registry*): el catálogo donde cada versión tiene un número, un estado y un enlace a la corrida que la produjo. También guarda la **firma**, es decir, qué columnas recibe el modelo y qué devuelve. Sin la firma, un cambio en el tipo de una columna llega a producción sin aviso.",
        "Uno de los fallos más difíciles de ver no lanza ninguna excepción. El modelo se entrena con features calculadas de una forma y el servicio las calcula de otra. S32 lo llamó **skew train–serve**, y se nota porque el modelo acierta menos que en el **holdout**, los casos apartados para medir. Por eso la sección compara las dos rutas de cálculo antes de abrir tráfico.",
        "Queda una pregunta para cuando algo falle a las tres de la tarde, con personas esperando: ¿puedes volver a la versión anterior sin perder la evidencia de lo que pasó? De ahí salen el despliegue gradual y el **rollback**, la vuelta a la versión previa que viste en S44.",
        "Todo el código usa la biblioteca estándar y un caso sintético, `CASO-TAC-047`: una mesa de atención ficticia de Tacna. Su modelo ordena las solicitudes y el equipo revisa las 50 primeras de cada día. Que una solicitud salga arriba indica prioridad de atención y no dice nada más sobre la persona.",
      ],
      callout: {
        type: "info",
        title: "La regla que se repite en los ocho temas",
        content:
          "Un fallo que ya se ve manda sobre un dato que falta: primero se detiene el daño y después se completa el registro. Fíjate también de dónde sale cada valor. Un campo `ok: True` escrito a mano cuenta lo que alguien esperaba; una medición cuenta lo que pasó.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de consulta: reúne lo que vas a construir, el orden de los temas y el lugar de la sección en el curso.",
        "**Qué construyes.** Llevas una versión del modelo de Tacna por todo el camino. Primero demuestras que su métrica se repite y que gana al modelo vigente. Después la registras con su firma y su aprobación, compruebas sus features y su latencia, y la expones al 5 % del tráfico con la vuelta atrás ensayada.",
        "**Orden de los temas.** T1 trata las corridas y la comparación. T2 registra la versión y su archivo. T3 la prepara para servir: features y latencia. T4 le da tráfico y sabe retirarla.",
        "**Dónde encaja.** El proyecto final cierra CP-N4-B, el proyecto integrador «Plataforma de Datos y ML en Producción» que empezó en S44. También alimenta CF-4, el control que revisa si ese despliegue se puede repetir y revertir. CF-3 hizo lo mismo al cerrar el nivel 3 en S39.",
      ],
      code: {
        language: 'python',
        title: "s47_map_contract.py",
        code: `REVISIONES = {
    "corrida_repetible": True,
    "aprobacion_de_este_digest": True,
    "features_iguales": True,
    "rollback_ensayado": False,
}

def puede_abrir_canary(revisiones: dict) -> tuple[bool, list[str]]:
    """El modelo recibe tráfico solo si no queda ninguna revisión pendiente."""
    pendientes = [nombre for nombre, cumple in revisiones.items() if not cumple]
    return not pendientes, pendientes

print("CASO-TAC-047", *puede_abrir_canary(REVISIONES))
print("con ensayo", *puede_abrir_canary({**REVISIONES, "rollback_ensayado": True}))`,
        output: `CASO-TAC-047 False ['rollback_ensayado']
con ensayo True []`,
      },
    },
    {
      heading: "Tracking y reproducibilidad de experiment runs",
      subtopicId: "S47-T1-A",
      paragraphs: [
        "El **tracking** (seguimiento de experimentos) guarda cada corrida con sus parámetros, su semilla, su métrica y los archivos que produjo. La **semilla** (*seed*) es el número que fija la secuencia pseudoaleatoria. Si no la anotas, el mismo código con los mismos parámetros puede dar otro modelo, y no tendrás cómo recuperar el primero.",
        "La métrica del caso es la **precision@50** de S34: cuántas de las 50 primeras solicitudes eran urgentes de verdad. Guardamos los **aciertos**, un número entero, porque así 41 y 40 se comparan sin los redondeos de `0.82 - 0.80`. Un modelo con 41 aciertos tiene una precision@50 de 0.82.",
        "Reproducir es volver a ejecutar con lo anotado y comparar. En la misma máquina y con las mismas librerías, este código da el mismo número. Con otra versión de una librería o con una GPU pueden aparecer diferencias pequeñas. Para eso el equipo acuerda una **tolerancia**: la diferencia máxima que acepta entre la corrida y su repetición.",
        "Una corrida sin semilla o sin parámetros no se puede repetir, así que recibe `MARK_RUN_NONREPRODUCIBLE`. La misma marca recibe la que se repitió y se alejó más de la tolerancia. En cambio, si falta la repetición o nadie acordó la tolerancia, todavía no sabes nada: la acción es `INVESTIGATE_RANDOMNESS`, es decir, probar varias semillas y medir cuánto varía la métrica.",
        "El código entrena de verdad. Prueba tres pesos al azar para combinar espera y gravedad, y se queda con el que más acierta en los casos de entrenamiento. Con la misma configuración, la semilla 2 da 40 aciertos y la 7 da 46.",
      ],
      code: {
        language: 'python',
        title: "tracking_reproducibility.py",
        code: `import random

def solicitudes(seed, n):
    """Casos sintéticos: espera y gravedad entre 0 y 1, y si eran urgentes."""
    azar, casos = random.Random(seed), []
    for _ in range(n):
        espera, gravedad = azar.random(), azar.random()
        ruido = azar.gauss(0, 0.15)  # sin ruido, el problema sería trivial
        casos.append((espera, gravedad, 0.3 * espera + 0.7 * gravedad + ruido > 0.6))
    return casos
TRAIN, HOLDOUT = solicitudes(1, 60), solicitudes(2, 200)

def aciertos(peso, casos, k):
    orden = sorted(casos, key=lambda c: peso * c[0] + (1 - peso) * c[1], reverse=True)
    return sum(urgente for _, _, urgente in orden[:k])

def entrenar(seed, params):
    azar = random.Random(seed)
    pesos = [azar.random() for _ in range(params["intentos"])]
    mejor = max(pesos, key=lambda peso: aciertos(peso, TRAIN, 15))
    return aciertos(mejor, HOLDOUT, 50)

# Error: anotar los parámetros y la métrica, pero no la semilla
print("error: misma configuración", [entrenar(s, {"intentos": 3}) for s in (2, 7)])

# Corrección: la corrida guarda la semilla y se comprueba repitiéndola
def revisar(run, repeticion, tolerancia):
    if run["seed"] is None or not run["params"]:
        return "MARK_RUN_NONREPRODUCIBLE"
    if repeticion is None or tolerancia is None:
        return "INVESTIGATE_RANDOMNESS"
    igual = abs(run["metric"] - repeticion) <= tolerancia
    return "PASS" if igual else "MARK_RUN_NONREPRODUCIBLE"

run = {"seed": 2, "params": {"intentos": 3}, "metric": entrenar(2, {"intentos": 3})}
print("correccion: repetida", revisar(run, entrenar(run["seed"], run["params"]), 1))
print("correccion: con otra semilla", revisar(run, entrenar(7, run["params"]), 1))
print("correccion: sin tolerancia", revisar(run, 40, None))`,
        output: `error: misma configuración [40, 46]
correccion: repetida PASS
correccion: con otra semilla MARK_RUN_NONREPRODUCIBLE
correccion: sin tolerancia INVESTIGATE_RANDOMNESS`,
      },
      callout: {
        type: "tip",
        title: "La semilla 0 existe",
        content:
          "Evidencia mínima de S47-T1-A: semilla, parámetros, métrica y una repetición dentro de la tolerancia. Comprueba la semilla con `is None`, porque `if not seed` rechaza la semilla 0, que es válida y muy común.",
      },
    },
    {
      heading: "Lineage data/code/env y comparación honesta",
      figure: {
        id: "S47-model-lineage",
        caption:
          "Los datos y el código cambian de una corrida a la otra, y cada una anota los suyos. El holdout y la métrica son los mismos, y por eso 41 y 39 se pueden comparar.",
        alt:
          "Dos tablas con las mismas filas. El modelo vigente usa los datos ds-v2 y el código 3b8e0d1, y tiene 39 aciertos. El candidato usa ds-v3 y 9f2c1ab, y tiene 41. Las filas de holdout y de métrica son iguales en las dos.",
      },
      subtopicId: "S47-T1-B",
      paragraphs: [
        "El **linaje** (*lineage*) de S46 decía de dónde salió una tabla. El de un modelo dice con qué **datos**, qué **código** y qué **entorno** (las versiones de sus librerías) se entrenó. Los tres se anotan con un identificador que no cambia: `latest` o `main` señalan hoy un código y mañana otro, mientras que un commit como `9f2c1ab` señala siempre el mismo.",
        "Ahora puedes comparar el candidato con el **modelo vigente**, el que atiende hoy y que sirve de *baseline*, el punto de comparación. Los datos de entrenamiento y el código pueden ser distintos, porque esa es la mejora que quieres probar. Lo que tiene que coincidir es la forma de medir: el mismo holdout y la misma métrica.",
        "¿Por qué importa tanto? Un modelo medido en sus propios casos de entrenamiento parece mejor de lo que es, porque ya los vio. Y 45 aciertos en `holdout-v2` no superan a 39 en `holdout-v1` si los casos del segundo eran más difíciles. La resta de esos dos números no mide al modelo.",
        "Hay cuatro respuestas. Si el candidato no tiene linaje fijo, se midió en train o usó otra medición, la comparación no vale: `INVALIDATE_COMPARISON`. Si falta la corrida del vigente, toca reconstruirla con `RESTORE_LINEAGE`. Con una comparación válida, el candidato gana (`PASS`) o el vigente se queda, `KEEP_BASELINE`. Un empate también deja al vigente, porque cambiar de modelo tiene costo y riesgo.",
      ],
      code: {
        language: 'python',
        title: "data_code_env_lineage_compare.py",
        code: `import re

vigente = {"id": "r-07", "data": "ds-v2", "code": "3b8e0d1", "env": "lock-52",
           "split": "holdout-v1", "metric": "precision@50", "aciertos": 39}
candidato = {**vigente, "id": "r-12", "data": "ds-v3", "code": "9f2c1ab", "aciertos": 41}
en_train = {**candidato, "id": "r-13", "split": "train", "aciertos": 45}
otro_holdout = {**candidato, "id": "r-14", "split": "holdout-v2", "aciertos": 45}
codigo_movil = {**candidato, "id": "r-15", "code": "main"}

# Error: quedarse con el número más alto
corridas = [vigente, candidato, en_train, otro_holdout, codigo_movil]
print("error: gana", max(corridas, key=lambda run: run["aciertos"])["id"])

# Corrección: primero comprobar que los dos números miden lo mismo
def linaje_fijo(run):
    es_commit = re.fullmatch(r"[0-9a-f]{7,40}", run["code"]) is not None
    return es_commit and bool(run["data"]) and bool(run["env"])

def comparar(run, base):
    if not linaje_fijo(run) or run["split"] == "train":
        return "INVALIDATE_COMPARISON"
    if base is None:
        return "RESTORE_LINEAGE"
    if (run["split"], run["metric"]) != (base["split"], base["metric"]):
        return "INVALIDATE_COMPARISON"
    return "PASS" if run["aciertos"] > base["aciertos"] else "KEEP_BASELINE"

for run in corridas[1:]:
    print("correccion:", run["id"], run["aciertos"], comparar(run, vigente))
print("correccion: empate", comparar({**candidato, "aciertos": 39}, vigente))
print("correccion: sin vigente", comparar(candidato, None))`,
        output: `error: gana r-13
correccion: r-12 41 PASS
correccion: r-13 45 INVALIDATE_COMPARISON
correccion: r-14 45 INVALIDATE_COMPARISON
correccion: r-15 41 INVALIDATE_COMPARISON
correccion: empate KEEP_BASELINE
correccion: sin vigente RESTORE_LINEAGE`,
      },
      callout: {
        type: "tip",
        title: "Qué puede cambiar y qué no",
        content:
          "Antes de promover un candidato, mira qué cambió entre las dos corridas. Si cambiaron los datos de entrenamiento o el código, comparas dos modelos. Si cambió el holdout o la métrica, comparas dos exámenes.",
      },
    },
    {
      heading: "Firmas de I/O, stages del registry y approvals",
      figure: {
        id: "S47-registry-promotion",
        caption:
          "Las guardas se leen de arriba abajo. Una firma distinta se rechaza aunque esté aprobada, y una aprobación de otra versión cuenta como si faltara.",
        alt:
          "Una versión pasa por tres guardas en orden. Con otra firma o fuera de staging, recibe DENY_MODEL_PROMOTION. Sin aprobación para su digest, REQUEST_MODEL_APPROVAL. Si la jefatura respondió no, DENY_MODEL_PROMOTION. En otro caso, recibe el alias challenger.",
      },
      subtopicId: "S47-T2-A",
      paragraphs: [
        "La **firma** de un modelo fija el nombre y el tipo de cada entrada y de la salida (I/O, *input/output*). El servicio de Tacna envía `espera_h: float` y `area: str`, y espera `prioridad: float`. La firma del candidato se compara con la del **servicio**. Si nadie las compara, un modelo que pide otra columna pasa la revisión y falla con la primera solicitud.",
        "El **stage** (etapa) dice en qué entorno está la versión. Aquí hay dos: `staging`, el entorno de prueba, y `production`. MLflow, uno de los registros más usados, marcó sus stages como obsoletos y recomienda etiquetas y **alias**. Un alias es un nombre que apunta a una versión y se puede mover: `champion` señala la que atiende hoy y `challenger`, la que aspira a reemplazarla.",
        "La **aprobación** es la decisión de una persona sobre una versión concreta, y por eso guarda el **digest** (la huella del archivo, de S44) que esa persona revisó. Si mañana alguien reemplaza el archivo, el digest cambia y la aprobación deja de servir. Un `approved=True` suelto no dice quién aprobó ni qué, así que serviría para cualquier archivo.",
        "Una firma distinta, un stage que no es `staging` o un rechazo explícito dan `DENY_MODEL_PROMOTION`. Si no hay aprobación, o es de otro digest, la acción es `REQUEST_MODEL_APPROVAL`: pedirla. Al aprobar, la versión recibe el alias `challenger`. El alias `champion` se mueve al final, después del canary de T4.",
      ],
      code: {
        language: 'python',
        title: "signatures_stages_approvals.py",
        code: `SERVICIO = {"input": {"espera_h": "float", "area": "str"}, "output": {"prioridad": "float"}}
HUELLA_120, HUELLA_121 = "sha256:" + "a1" * 32, "sha256:" + "b2" * 32

version = {
    "version": "1.2.0", "digest": HUELLA_120, "stage": "staging", "firma": SERVICIO,
    "aprobacion": {"approved": True, "por": "jefatura-atencion", "digest": HUELLA_120},
}
reemplazada = {**version, "version": "1.2.1", "digest": HUELLA_121}  # otro archivo, misma aprobación

# Error: mirar solo la marca de aprobado
print("error: 1.2.1 aprobada", reemplazada["aprobacion"]["approved"])

# Corrección: comparar la firma con la del servicio y la aprobación con el digest
def revisar(v):
    aprobacion = v["aprobacion"]
    if v["firma"] != SERVICIO or v["stage"] != "staging":
        return "DENY_MODEL_PROMOTION"
    if aprobacion is None or aprobacion["digest"] != v["digest"]:
        return "REQUEST_MODEL_APPROVAL"
    return "PASS" if aprobacion["approved"] else "DENY_MODEL_PROMOTION"

alias = {"champion": "1.1.0"}
for v in (reemplazada, version):
    decision = revisar(v)
    if decision == "PASS":
        alias["challenger"] = v["version"]
    print("correccion:", v["version"], decision, alias)

otra_firma = {"input": {"espera_h": "str", "area": "str"}, "output": {"prioridad": "float"}}
print("otra firma", revisar({**version, "firma": otra_firma}))
print("ya en production", revisar({**version, "stage": "production"}))`,
        output: `error: 1.2.1 aprobada True
correccion: 1.2.1 REQUEST_MODEL_APPROVAL {'champion': '1.1.0'}
correccion: 1.2.0 PASS {'champion': '1.1.0', 'challenger': '1.2.0'}
otra firma DENY_MODEL_PROMOTION
ya en production DENY_MODEL_PROMOTION`,
      },
      callout: {
        type: "tip",
        title: "Un rechazo no es una ausencia",
        content:
          "La revisión de S47-T2-A distingue dos cosas: `approved: False` es una respuesta y no se vuelve a pedir la firma sin cambiar algo. Una aprobación ausente, o de otro archivo, es una pregunta que nadie ha contestado.",
      },
    },
    {
      heading: "Artefactos, model card y compatibilidad de features",
      subtopicId: "S47-T2-B",
      paragraphs: [
        "El **artefacto** es el archivo del modelo entrenado. Antes de servirlo hay que comprobar que es el archivo aprobado y que las features se calculan igual que en el entrenamiento. También hace falta que alguien haya escrito para qué sirve y para qué no.",
        "Lo primero se comprueba con el digest, calculado de nuevo sobre los bytes del archivo. Mirar que el texto empiece por `sha256:` no comprueba nada: `sha256:modelo` también empieza así. Lo segundo compara la **versión de las features**, como `features-v3`, que registró el entrenamiento con la que usa el servicio.",
        "Lo tercero está en la **model card** de S35, la ficha del modelo. Aquí exige cuatro secciones con texto: uso previsto, límites, métricas y riesgos. Una sección vacía cuenta como ausente, porque quien la lee queda igual de desinformado. El código revisa que haya texto; si ese texto es cierto lo juzga una persona.",
        "Un digest que no coincide o una versión distinta de features dan `REJECT_MODEL_ARTIFACT`: ese archivo no se sirve. Una ficha ausente o incompleta da `COMPLETE_MODEL_CARD`, porque el archivo puede estar bien y lo que falta es escribir. Mientras tanto tampoco se sirve.",
      ],
      code: {
        language: 'python',
        title: "artifacts_card_compat.py",
        code: `import hashlib

SECCIONES = ("uso", "limites", "metricas", "riesgos")
aprobado, recibido = b"pesos del modelo 1.2.0", b"pesos del modelo 1.2.0-prueba"

def huella(contenido):
    return "sha256:" + hashlib.sha256(contenido).hexdigest()

ficha = {
    "uso": "ordenar solicitudes para revisión humana",
    "limites": "no usar fuera de la mesa de atención",
    "metricas": "precision@50 0.82 en holdout-v1",
    "riesgos": "deja abajo los casos de áreas con pocos datos",
}

# Error: mirar solo cómo empieza el digest
print("error: parece digest", "sha256:modelo".startswith("sha256:"))

# Corrección: calcular la huella del archivo que se va a servir
def revisar(contenido, digest, fv_train, fv_serve, card):
    if huella(contenido) != digest or fv_train != fv_serve:
        return "REJECT_MODEL_ARTIFACT"
    faltan = [s for s in SECCIONES if not (card or {}).get(s, "").strip()]
    return f"COMPLETE_MODEL_CARD {faltan}" if faltan else "PASS"

digest = huella(aprobado)
print("correccion: aprobado", revisar(aprobado, digest, "features-v3", "features-v3", ficha))
print("correccion: otro archivo", revisar(recibido, digest, "features-v3", "features-v3", ficha))
print("otras features", revisar(aprobado, digest, "features-v3", "features-v2", ficha))
print("ficha a medias", revisar(aprobado, digest, "features-v3", "features-v3", {**ficha, "riesgos": " "}))`,
        output: `error: parece digest True
correccion: aprobado PASS
correccion: otro archivo REJECT_MODEL_ARTIFACT
otras features REJECT_MODEL_ARTIFACT
ficha a medias COMPLETE_MODEL_CARD ['riesgos']`,
      },
      callout: {
        type: "tip",
        title: "La misma etiqueta no garantiza el mismo cálculo",
        content:
          "Contrato S47-T2-B: la versión de features detecta un cambio que alguien anotó. Si el servicio cambia el cálculo y conserva la etiqueta `features-v3`, esta revisión pasa. Por eso T3 compara los valores.",
      },
    },
    {
      heading: "Paridad batch/online y feature consistency",
      subtopicId: "S47-T3-A",
      paragraphs: [
        "Las mismas features se calculan en dos lugares. La ruta **por lotes** (*batch*) procesa muchos casos juntos para entrenar. La ruta **en línea** (*online*) calcula las de una sola solicitud mientras alguien espera. Suelen escribirlas personas distintas, y ahí nace el skew: una divide la espera entre 24 y la otra entre 12.",
        "Hay **paridad** cuando las dos rutas dan el mismo vector para el mismo caso. Se comprueba calculando unos casos por ambos caminos. La comparación usa `math.isclose`, que viste en S27, porque `0.1 + 0.2` y `0.3` difieren en el último decimal sin que haya error. La solución de fondo es que las dos rutas llamen a la misma función.",
        "La paridad no protege de la otra trampa. Si las dos rutas usan un dato posterior a la decisión, coinciden y las dos hacen **leakage** (información que no existía al decidir). Por eso cada feature guarda la hora de su dato, que debe ser anterior a la decisión. Vale la regla de S32: el instante de decidir queda fuera.",
        "Queda lo que hay que probar en cada cambio, las **pruebas de contrato**: valores vacíos, unidades y fechas. Una diferencia entre rutas, un dato posterior o una prueba fallida dan `DISABLE_INCONSISTENT_SERVING`: el modelo no atiende. Si nadie ejecutó las pruebas, la acción es `TRACE_FEATURE_PIPELINE`, seguir cada feature hasta su origen y probarla.",
      ],
      code: {
        language: 'python',
        title: "batch_online_feature_consistency.py",
        code: `import math

caso = {"espera_h": 6, "visitas": 3}
version = {"entrenamiento": "features-v3", "servicio": "features-v3"}

def por_lotes(c):
    return [c["espera_h"] / 24, c["visitas"] / 10]

def en_linea(c):  # otra persona la escribió y dividió entre 12
    return [c["espera_h"] / 12, c["visitas"] / 10]

# Error: comparar la versión anotada y confiar
print("error: misma versión", version["entrenamiento"] == version["servicio"], por_lotes(caso), en_linea(caso))

# Corrección: comparar los valores, las horas y las pruebas
def mismo_vector(a, b):
    return len(a) == len(b) and all(math.isclose(x, y, abs_tol=1e-9) for x, y in zip(a, b))

def revisar(lotes, linea, horas, decision, pruebas):
    if not mismo_vector(lotes, linea) or any(hora >= decision for hora in horas):
        return "DISABLE_INCONSISTENT_SERVING"
    if not pruebas:
        return "TRACE_FEATURE_PIPELINE"
    return "PASS" if all(pruebas.values()) else "DISABLE_INCONSISTENT_SERVING"

pruebas = {"vacios": True, "unidades": True, "fechas": True}
x = por_lotes(caso)
print("correccion: entre 12", revisar(x, en_linea(caso), [80, 95], 100, pruebas))
print("correccion: misma función", revisar(x, por_lotes(caso), [80, 95], 100, pruebas))
print("leakage", revisar(x, x, [80, 130], 100, pruebas))
print("sin pruebas", revisar(x, x, [80, 95], 100, {}))
print("redondeo", 0.1 + 0.2 == 0.3, mismo_vector([0.1 + 0.2], [0.3]))`,
        output: `error: misma versión True [0.25, 0.3] [0.5, 0.3]
correccion: entre 12 DISABLE_INCONSISTENT_SERVING
correccion: misma función PASS
leakage DISABLE_INCONSISTENT_SERVING
sin pruebas TRACE_FEATURE_PIPELINE
redondeo False True`,
      },
      callout: {
        type: "tip",
        title: "Prueba con casos raros",
        content:
          "Para S47-T3-A, elige casos con valores vacíos, ceros y fechas en el límite. Dos fórmulas distintas pueden coincidir en un caso cómodo: con cero horas de espera, dividir entre 12 o entre 24 da lo mismo.",
      },
    },
    {
      heading: "Latencia, batching y fallback seguro",
      subtopicId: "S47-T3-B",
      paragraphs: [
        "Con las features correctas, el servicio aún puede tardar demasiado. El **p95** es el tiempo que no superan 95 de cada 100 solicitudes, y muestra a quienes más esperan. El promedio los esconde: 90 solicitudes de 100 ms y 10 de 900 ms promedian 180 ms y cumplen un límite de 200, aunque una de cada diez espere casi un segundo.",
        "El **batching** (agrupar en lotes) calcula varias solicitudes a la vez y aprovecha mejor la máquina. A cambio, cada una espera a que se llene el lote. Por eso el tamaño máximo sale de una prueba de carga. En este laboratorio es 64, el mayor que se probó, y un número más alto no tiene ninguna medición que lo respalde.",
        "El **fallback** es la respuesta de respaldo para cuando el modelo no llega a tiempo: unas reglas fijas o la versión anterior. Ordena peor, pero responde. Hay que ensayarlo antes, midiendo cuánto tarda, porque un respaldo que nadie probó puede fallar en el mismo momento que el modelo.",
        "El servicio está listo con el p95 dentro del **SLO** (el límite prometido) y un respaldo que, en el ensayo, también cupo en él. Si el p95 se pasa y hay respaldo, la acción es `ACTIVATE_SAFE_FALLBACK`. Si se pasa y no hay respaldo, o el lote supera el máximo, queda ajustar: `TUNE_BATCH_OR_CAPACITY`, con lotes menores o más máquinas. Si solo falta el ensayo, `REHEARSE_FALLBACK`.",
      ],
      code: {
        language: 'python',
        title: "latency_batching_fallback.py",
        code: `import math

SLO_MS, MAX_LOTE = 200, 64
tiempos = [100] * 90 + [900] * 10

# Error: usar el promedio como medida de espera
promedio = sum(tiempos) / len(tiempos)
print("error: promedio", promedio, "cumple", promedio <= SLO_MS)

# Corrección: el p95 deja ver a los más lentos
def p95(valores):
    ordenados = sorted(valores)
    return ordenados[math.ceil(0.95 * len(ordenados)) - 1]
print("correccion: p95", p95(tiempos), "cumple", p95(tiempos) <= SLO_MS)

def decidir(tiempos, lote, ensayo_ms):
    respaldo = ensayo_ms is not None and ensayo_ms <= SLO_MS
    if not 1 <= lote <= MAX_LOTE:
        return "TUNE_BATCH_OR_CAPACITY"
    if p95(tiempos) > SLO_MS:
        return "ACTIVATE_SAFE_FALLBACK" if respaldo else "TUNE_BATCH_OR_CAPACITY"
    return "PASS" if respaldo else "REHEARSE_FALLBACK"

rapidos = [100] * 95 + [900] * 5
print("lento con respaldo", decidir(tiempos, 16, 40))
print("lento sin respaldo", decidir(tiempos, 16, None))
print("listo", decidir(rapidos, 16, 40))
print("sin ensayo", decidir(rapidos, 16, None))
print("lote sin probar", decidir(rapidos, 512, 40))`,
        output: `error: promedio 180.0 cumple True
correccion: p95 900 cumple False
lento con respaldo ACTIVATE_SAFE_FALLBACK
lento sin respaldo TUNE_BATCH_OR_CAPACITY
listo PASS
sin ensayo REHEARSE_FALLBACK
lote sin probar TUNE_BATCH_OR_CAPACITY`,
      },
      callout: {
        type: "tip",
        title: "Cómo se lee un p95",
        content:
          "Promoción de S47-T3-B: con 100 tiempos ordenados, el p95 es el que ocupa el puesto 95. `math.ceil` redondea hacia arriba para no elegir un puesto anterior, y el `- 1` aparece porque las listas empiezan en 0.",
      },
    },
    {
      heading: "Shadow: medir sin que nadie vea la respuesta",
      figure: {
        id: "S47-shadow-vs-canary",
        caption:
          "En shadow el modelo nuevo recibe copias y ninguna persona ve su respuesta. En el canary la ve un 5 %. El despliegue completo llega después de las dos etapas.",
        alt:
          "Tres barras con el porcentaje de personas que ve la respuesta del modelo nuevo: 0 % en shadow, 5 % en el canary y 100 % en el despliegue completo.",
      },
      paragraphs: [
        "El modelo ya cumple en las pruebas, pero nunca ha visto el tráfico de hoy. En **shadow** (en sombra) recibe una copia de cada solicitud real y responde, y su respuesta se guarda sin mostrarse. La persona siempre recibe la del modelo vigente, así que un error del candidato no la afecta.",
        "Shadow descubre fallos técnicos: solicitudes que rompen el modelo, tiempos altos y respuestas muy distintas a las del vigente. Lo que no puede medir es el efecto de usarlas, porque nadie trabajó con ese orden. Para eso hace falta el canary, que sí muestra la respuesta a unas pocas personas.",
        "Dos cuidados. La copia gasta máquina, así que el servicio vigente necesita capacidad de sobra. Y el candidato no debe escribir ni enviar nada: si guardara la prioridad en la tabla real, dejaría de ser una prueba.",
      ],
    },
    {
      heading: "Shadow, canary y monitoring hooks",
      figure: {
        id: "S47-canary-budget",
        caption:
          "El orden importa: primero se busca un daño visible y solo después se pregunta si la muestra alcanza. Tres errores en cinco solicitudes ya son motivo para parar.",
        alt:
          "Un canary al 5 % pasa por tres guardas en orden. Con errores sobre 1 % o una caída de calidad de más de 5 puntos recibe STOP_CANARY. Con menos de 200 solicitudes o un monitor apagado recibe COLLECT_MORE_SHADOW_EVIDENCE. En otro caso, PASS.",
      },
      subtopicId: "S47-T4-A",
      paragraphs: [
        "El **canary** de S44 daba a la versión nueva una parte pequeña del tráfico y medía sus errores. Con un modelo eso no alcanza, porque puede responder sin errores y ordenar mal. Por eso se mide también la **calidad**: qué proporción de las prioridades que dio cada modelo confirmó el equipo al revisar el caso.",
        "La calidad se compara con la del vigente **durante las mismas horas**. Si comparas el canary de un lunes con el promedio de la semana pasada, mides sobre todo la diferencia entre los días. Aquí el límite es una caída de 5 puntos y un 1 % de errores, y el tráfico del canary no pasa del 10 %.",
        "Los **hooks de monitoreo** son funciones que el servicio llama después de cada respuesta para registrar datos. Este canary necesita tres: errores, calidad y **drift** (el cambio en los datos que entran, de S46). Si uno está apagado, falta una de las señales con las que decides.",
        "Un límite superado detiene el canary con `STOP_CANARY`, aunque la muestra sea pequeña. Con menos de 100 solicitudes, un solo error ya pasa del 1 %, así que habrá alguna parada falsa; se acepta porque volver a abrir el canary cuesta poco. Si no hay daño visible, pero hay menos de 200 solicitudes o falta un monitor, la acción es `COLLECT_MORE_SHADOW_EVIDENCE`: volver a shadow, donde nadie queda expuesto, y reunir lo que falta.",
      ],
      code: {
        language: 'python',
        title: "shadow_canary_monitoring.py",
        code: `MONITORES = {"errores", "calidad", "drift"}
MAX_ERROR, MAX_CAIDA, MIN_MUESTRA = 0.01, 0.05, 200

vigente = {"n": 3800, "errores": 8, "aciertos": 3040}
canary = {"n": 200, "errores": 1, "aciertos": 140}

# Error: mirar todo el servicio junto
total = {k: vigente[k] + canary[k] for k in vigente}
print("error: calidad total", round(total["aciertos"] / total["n"], 3))

# Corrección: medir el canary aparte y compararlo con el vigente
def tasa(grupo, campo):
    return round(grupo[campo] / grupo["n"], 4)
print("correccion: canary", tasa(canary, "aciertos"), "vigente", tasa(vigente, "aciertos"))

def decidir(porcentaje, nuevo, base, monitores):
    if porcentaje > 10:
        return "STOP_CANARY"
    if tasa(nuevo, "errores") > MAX_ERROR:
        return "STOP_CANARY"
    if round(tasa(base, "aciertos") - tasa(nuevo, "aciertos"), 4) > MAX_CAIDA:
        return "STOP_CANARY"
    if nuevo["n"] < MIN_MUESTRA or not MONITORES <= monitores:
        return "COLLECT_MORE_SHADOW_EVIDENCE"
    return "PASS"

print("correccion:", decidir(5, canary, vigente, MONITORES))
print("sano", decidir(5, {**canary, "aciertos": 162}, vigente, MONITORES))
print("sin drift", decidir(5, {**canary, "aciertos": 162}, vigente, {"errores", "calidad"}))
print("cinco solicitudes, tres errores", decidir(5, {"n": 5, "errores": 3, "aciertos": 4}, vigente, MONITORES))`,
        output: `error: calidad total 0.795
correccion: canary 0.7 vigente 0.8
correccion: STOP_CANARY
sano PASS
sin drift COLLECT_MORE_SHADOW_EVIDENCE
cinco solicitudes, tres errores STOP_CANARY`,
      },
      callout: {
        type: "tip",
        title: "La calidad llega con retraso",
        content:
          "El dueño de S47-T4-A decide también cuánto esperar. Un error se ve al instante, pero saber si una solicitud era urgente toma lo que tarde el equipo en revisarla. Un canary que termina antes solo ha medido errores.",
      },
    },
    {
      heading: "Rollback, retirement y audit trail",
      subtopicId: "S47-T4-B",
      paragraphs: [
        "Detener un canary es sencillo, porque el modelo vigente sigue ahí y recupera ese 5 %. El rollback hace falta después: la versión nueva ya es `champion`, atiende a todos y el monitoreo descubre que ordena peor. Volver atrás es mover el alias `champion` a la última versión buena, la *last-known-good*.",
        "Para que funcione ese día, la versión previa cumple cuatro condiciones. Es distinta de la actual, no está retirada y usa las mismas features que el servicio calcula hoy. Además, su ensayo de vuelta cupo en el **RTO** (el tiempo máximo de recuperación, de S46).",
        "Tener listo el camino de vuelta no significa usarlo. Si la versión en uso falla y el camino está listo, la acción es `ROLLBACK_TO_LAST_GOOD`. Si falla y no hay adónde volver, una versión incompatible empeoraría las cosas: atiendes con el respaldo de T3, `ACTIVATE_SAFE_FALLBACK`. Con todo sano y sin camino, prepáralo antes de que haga falta: `REHEARSE_ROLLBACK`.",
        "El **retiro** (*retirement*) saca una versión de uso sin borrarla: deja de recibir tráfico y sus archivos y métricas se conservan. Cada versión retirada necesita una entrada de **auditoría** que diga quién la retiró y por qué. Si falta, la acción es `REVIEW_RETIREMENT`. Que no haya versiones retiradas no es un problema, porque no hay nada que explicar.",
        "El orden vuelve a contar. Si la versión en uso falla, primero vuelves atrás y luego completas la auditoría, porque las personas afectadas no pueden esperar un registro. Borrar las métricas de la versión que falló sería el error contrario: sin ellas, nadie sabrá qué evitar la próxima vez.",
      ],
      code: {
        language: 'python',
        title: "rollback_retire_audit.py",
        code: `RTO_S, FEATURES_HOY = 120, "features-v3"

estado = {
    "monitoreo": "falla",
    "actual": "1.2.0",
    "last_good": {"version": "1.1.0", "features": "features-v2", "ensayo_s": 40},
    "retiradas": {"1.0.0"},
    "auditoria": {"1.0.0": {"por": "jefatura-atencion", "motivo": "features-v1 sin soporte"}},
}

# Error: volver a la versión anterior sin comprobar que puede servir
print("error: champion", estado["last_good"]["version"], "espera", estado["last_good"]["features"])

# Corrección: comprobar el camino de vuelta y después elegir la acción
def vuelta_lista(e):
    previa = e["last_good"]
    return (
        previa is not None
        and previa["version"] != e["actual"]
        and previa["version"] not in e["retiradas"]
        and previa["features"] == FEATURES_HOY
        and previa["ensayo_s"] is not None
        and previa["ensayo_s"] <= RTO_S
    )

def decidir(e):
    if e["monitoreo"] == "falla":
        return "ROLLBACK_TO_LAST_GOOD" if vuelta_lista(e) else "ACTIVATE_SAFE_FALLBACK"
    if not vuelta_lista(e):
        return "REHEARSE_ROLLBACK"
    explicadas = all(
        e["auditoria"].get(v, {}).get("por") and e["auditoria"][v].get("motivo") for v in e["retiradas"]
    )
    return "PASS" if explicadas else "REVIEW_RETIREMENT"

print("correccion:", decidir(estado))
lista = {**estado, "last_good": {"version": "1.1.0", "features": "features-v3", "ensayo_s": 40}}
print("con vuelta lista", decidir(lista))
print("falla sin auditoría", decidir({**lista, "auditoria": {}}))
print("sano", decidir({**lista, "monitoreo": "sano"}))
print("sano sin auditoría", decidir({**lista, "monitoreo": "sano", "auditoria": {}}))
print("sano sin ensayo", decidir({**estado, "monitoreo": "sano"}))`,
        output: `error: champion 1.1.0 espera features-v2
correccion: ACTIVATE_SAFE_FALLBACK
con vuelta lista ROLLBACK_TO_LAST_GOOD
falla sin auditoría ROLLBACK_TO_LAST_GOOD
sano PASS
sano sin auditoría REVIEW_RETIREMENT
sano sin ensayo REHEARSE_ROLLBACK`,
      },
      callout: {
        type: "tip",
        title: "No retires la versión a la que volverías",
        content:
          "Cierre de S47-T4-B: antes de retirar una versión, comprueba que no sea tu `last_good`. Si la retiras, el día que falle la versión en uso encontrarás cerrado el camino de vuelta.",
      },
    },
  ],
  iDo: {
    intro: "Ocho demos, una por subtema, sobre la mesa de atención ficticia de Tacna (`CASO-TAC-047`). Lee el código, escribe en papel lo que va a imprimir y después ejecútalo. Todas incluyen al menos un caso que falla.",
    steps: [
      {
        demoId: "S47-T1-A-DEMO",
        subtopicId: "S47-T1-A",
        environment: "local-python",
        description: "Repite una corrida y mide cuánto varía la métrica entre semillas",
        preamble:
          "El equipo no ha acordado la **tolerancia** de su modelo. Esta demo entrena un modelo muy simple: busca el punto medio entre la espera de las solicitudes urgentes y la de las demás, usando una muestra al azar. Predice dos cosas: si repetir la semilla 4 cambia el resultado y con cuál de los dos tamaños de muestra varían menos los aciertos.",
        code: {
          language: 'python',
          title: "demo_tracking_reproducibility.py",
          code: `import random

azar = random.Random(47)
def horas(media, n):
    return [azar.gauss(media, 12) for _ in range(n)]
URGENTES, NORMALES = horas(30, 80), horas(18, 80)      # entrenamiento
HOLDOUT = [(h, True) for h in horas(30, 100)] + [(h, False) for h in horas(18, 100)]

def promedio(valores):
    return sum(valores) / len(valores)

def entrenar(seed, params):
    sorteo = random.Random(seed)
    altas = promedio(sorteo.sample(URGENTES, params["muestra"]))
    bajas = promedio(sorteo.sample(NORMALES, params["muestra"]))
    corte = (altas + bajas) / 2
    return sum((h > corte) == urgente for h, urgente in HOLDOUT)

for params in ({"muestra": 4}, {"muestra": 60}):
    metricas = [entrenar(seed, params) for seed in range(5)]
    print(params, metricas, "variación", max(metricas) - min(metricas))
print("semilla 4 dos veces", [entrenar(4, {"muestra": 4}) for _ in range(2)])`,
          output: `{'muestra': 4} [139, 140, 134, 141, 134] variación 7
{'muestra': 60} [134, 133, 134, 135, 137] variación 4
semilla 4 dos veces [134, 134]`,
        },
        why: "La semilla fija el sorteo, así que repetir la 4 da siempre 134. Entre semillas el resultado sí cambia: con 4 casos por clase la diferencia llega a 7 aciertos y con 60 baja a 4. El 141 de la semilla 3 parece un modelo mejor, pero su configuración es la misma. Con esa variación, una mejora de 3 aciertos podría ser suerte.",
        retrospective:
          "Esta medición es lo que pide `INVESTIGATE_RANDOMNESS`: varias semillas y la distancia entre la mejor y la peor. Con ese número el equipo acuerda una tolerancia. Un error común es probar semillas hasta que una dé el número deseado. En la práctica separarás la corrida que no se puede repetir de la que nadie ha repetido.",
      },
      {
        demoId: "S47-T1-B-DEMO",
        subtopicId: "S47-T1-B",
        environment: "local-python",
        description: "Muestra qué cambió entre dos corridas antes de restar sus métricas",
        preamble:
          "Antes de comparar dos números conviene ver en qué se diferencian sus corridas. Esta función lista los campos que cambiaron y separa los de la **medición** (holdout y métrica) de los del modelo. Predice cuál de las tres corridas se puede comparar con el modelo vigente, que tiene 39 aciertos.",
        code: {
          language: 'python',
          title: "demo_data_code_env_lineage_compare.py",
          code: `MEDICION = ("split", "metric")

vigente = {"data": "ds-v2", "code": "3b8e0d1", "env": "lock-52",
           "split": "holdout-v1", "metric": "precision@50", "aciertos": 39}
corridas = {
    "r-12": {**vigente, "data": "ds-v3", "code": "9f2c1ab", "aciertos": 41},
    "r-14": {**vigente, "split": "holdout-v2", "aciertos": 45},
    "r-16": {**vigente, "code": "c07d55e", "metric": "precision@20", "aciertos": 19},
}

def cambios(run, base):
    return [campo for campo in base if campo != "aciertos" and run[campo] != base[campo]]

for run_id, run in corridas.items():
    distintos = cambios(run, vigente)
    examen = [campo for campo in distintos if campo in MEDICION]
    if examen:
        print(run_id, "INVALIDATE_COMPARISON", examen)
    else:
        print(run_id, "se compara", distintos, "diferencia", run["aciertos"] - vigente["aciertos"])`,
          output: `r-12 se compara ['data', 'code'] diferencia 2
r-14 INVALIDATE_COMPARISON ['split']
r-16 INVALIDATE_COMPARISON ['metric']`,
        },
        why: "En `r-12` cambiaron los datos de entrenamiento y el código, que es lo que el equipo quería probar, y la diferencia de 2 aciertos tiene sentido. `r-14` se midió con otros casos, así que sus 45 no dicen nada frente a 39. En `r-16`, 19 de 20 es una proporción alta, pero responde a otra pregunta: qué tan buenas son las 20 primeras.",
        retrospective:
          "Una resta necesita que los dos números midan lo mismo. Un error común es ordenar la tabla de corridas por la métrica y quedarse con la primera fila. Para rescatar `r-14` bastaría medir al vigente en `holdout-v2` y comparar ahí. En la práctica también revisarás que el código sea un commit.",
      },
      {
        demoId: "S47-T2-A-DEMO",
        subtopicId: "S47-T2-A",
        environment: "local-python",
        description: "Registra tres versiones y mueve el alias solo cuando corresponde",
        preamble:
          "Un registro de modelos guarda versiones, y los **alias** señalan cuál se usa para qué. Aquí la jefatura aprobó el archivo de la 1.2.0. Después alguien subió la 1.2.1 copiando esa aprobación, y la 1.3.0 pide la espera como texto. Predice qué respuesta recibe cada una y a qué versión apunta `challenger` al final.",
        code: {
          language: 'python',
          title: "demo_signatures_stages_approvals.py",
          code: `SERVICIO = {"espera_h": "float", "area": "str"}

registro = {
    "1.2.0": {"digest": "a1", "entrada": SERVICIO, "aprobado_digest": "a1"},
    "1.2.1": {"digest": "b2", "entrada": SERVICIO, "aprobado_digest": "a1"},
    "1.3.0": {"digest": "c3", "entrada": {"espera_h": "str", "area": "str"}, "aprobado_digest": "c3"},
}
alias = {"champion": "1.1.0", "challenger": None}

def revisar(v):
    if v["entrada"] != SERVICIO:
        distintos = [c for c in SERVICIO if v["entrada"].get(c) != SERVICIO[c]]
        return "DENY_MODEL_PROMOTION", distintos
    if v["aprobado_digest"] != v["digest"]:
        return "REQUEST_MODEL_APPROVAL", [v["digest"]]
    return "PASS", []

for numero, v in registro.items():
    decision, motivo = revisar(v)
    if decision == "PASS":
        alias["challenger"] = numero
    print(numero, decision, motivo)
print(alias)`,
          output: `1.2.0 PASS []
1.2.1 REQUEST_MODEL_APPROVAL ['b2']
1.3.0 DENY_MODEL_PROMOTION ['espera_h']
{'champion': '1.1.0', 'challenger': '1.2.0'}`,
        },
        why: "La 1.2.1 lleva una aprobación verdadera, pero de otro archivo, así que hay que pedir la suya. La 1.3.0 está aprobada y aun así se rechaza, porque el servicio envía números y ella espera texto. El alias `champion` sigue en 1.1.0: entrar al registro como candidata no cambia lo que recibe la gente.",
        retrospective:
          "Los digests de la demo tienen dos letras para que se lean de un vistazo; los reales tienen 64 caracteres. Un error común es guardar «aprobado» como un sí o no sin decir de qué archivo. En la práctica separarás el rechazo, la aprobación ausente y la que pertenece a otra versión.",
      },
      {
        demoId: "S47-T2-B-DEMO",
        subtopicId: "S47-T2-B",
        environment: "local-python",
        description: "Cambia un byte del artefacto y vuelve a calcular su huella",
        preamble:
          "El digest se calcula con todos los bytes del **artefacto**, el archivo del modelo. Aquí se compara el archivo aprobado con otro al que le cambió un solo dígito. Después se revisan dos fichas. Predice cuántos de los 64 caracteres de la huella seguirán iguales y qué secciones le faltan a la segunda ficha.",
        code: {
          language: 'python',
          title: "demo_artifacts_card_compat.py",
          code: `import hashlib

SECCIONES = ("uso", "limites", "metricas", "riesgos")

def huella(contenido):
    return hashlib.sha256(contenido).hexdigest()

aprobado = b"peso_espera=0.31;peso_gravedad=0.69"
recibido = b"peso_espera=0.32;peso_gravedad=0.69"
a, b = huella(aprobado), huella(recibido)
print("largo", len(a), "iguales por posición", sum(x == y for x, y in zip(a, b)))
print("mismo archivo", huella(recibido) == a)

def faltan(card):
    return [s for s in SECCIONES if not card.get(s, "").strip()]

completa = {s: "texto revisado" for s in SECCIONES}
a_medias = {"uso": "ordenar solicitudes", "limites": "", "metricas": "0.82 en holdout-v1"}
for nombre, card in (("completa", completa), ("a_medias", a_medias)):
    print(nombre, "COMPLETE_MODEL_CARD" if faltan(card) else "PASS", faltan(card))`,
          output: `largo 64 iguales por posición 2
mismo archivo False
completa PASS []
a_medias COMPLETE_MODEL_CARD ['limites', 'riesgos']`,
        },
        why: "Un dígito distinto cambia la huella completa: solo 2 de los 64 caracteres coinciden por posición, y por azar. A la segunda ficha le faltan dos secciones, una vacía y otra que nadie escribió. Las dos se tratan igual, porque quien decide si usar el modelo necesita ese texto y no lo tiene.",
        retrospective:
          "Comprobar el prefijo o el largo del digest no detecta un archivo cambiado: los dos tienen 64 caracteres. Un error común es copiar el digest de la aprobación en el servicio sin calcularlo de nuevo sobre el archivo que se va a cargar. En la práctica harás ese cálculo y leerás una ficha escrita en Markdown.",
      },
      {
        demoId: "S47-T3-A-DEMO",
        subtopicId: "S47-T3-A",
        environment: "local-python",
        description: "Calcula la misma feature por lotes y en línea, con el historial a la fecha",
        preamble:
          "La feature es «cuántas visitas tuvo el caso antes de decidir». La tabla de visitas tiene una fila posterior a la decisión, porque el lote se calcula días después. Predice qué vector obtiene la ruta por lotes si cuenta toda la tabla y cuál si respeta la hora de la decisión.",
        code: {
          language: 'python',
          title: "demo_batch_online_feature_consistency.py",
          code: `DECISION = 100
visitas = [("C-1", 40), ("C-1", 90), ("C-1", 130), ("C-2", 60), ("C-2", 100)]  # (caso, hora)

def en_linea(caso, hasta=DECISION):
    # contar una visita posterior a la decisión sería leakage
    return sum(1 for c, hora in visitas if c == caso and hora < hasta)

def lotes_sin_fecha(caso):
    return sum(1 for c, _ in visitas if c == caso)

def lotes_a_la_fecha(caso):
    return en_linea(caso, hasta=DECISION)  # la misma función en las dos rutas

for nombre, lotes in (("sin fecha", lotes_sin_fecha), ("a la fecha", lotes_a_la_fecha)):
    vector = [lotes(c) for c in ("C-1", "C-2")]
    esperado = [en_linea(c) for c in ("C-1", "C-2")]
    print(nombre, vector, "en línea", esperado, "PASS" if vector == esperado else "DISABLE_INCONSISTENT_SERVING")`,
          output: `sin fecha [3, 2] en línea [2, 1] DISABLE_INCONSISTENT_SERVING
a la fecha [2, 1] en línea [2, 1] PASS`,
        },
        why: "La ruta sin fecha cuenta la visita de las 130, que ocurrió después de decidir, y la de las 100, que coincide con ese instante. El modelo entrenado con esos números aprendió de un futuro que el servicio no puede darle. Con la misma función en las dos rutas, el corte `hora < hasta` se escribe una vez y no se puede desalinear.",
        retrospective:
          "Este fallo reúne los dos problemas del tema: hay leakage en el entrenamiento y, por eso mismo, skew al servir. Un error común es corregirlo en línea, donde el dato futuro ni siquiera existe. En la práctica compararás vectores con tolerancia y revisarás la hora de cada dato.",
      },
      {
        demoId: "S47-T3-B-DEMO",
        subtopicId: "S47-T3-B",
        environment: "local-python",
        description: "Simula lotes de distinto tamaño y mira el p95",
        preamble:
          "Llega una solicitud cada 2 ms. El modelo tarda 10 ms fijos por lote y 1 ms más por cada caso. Con **batching**, cada solicitud espera a que se llene su lote y a que la máquina quede libre. Predice qué tamaños cumplen el SLO de 200 ms y por qué el lote de 1 podría ser el peor.",
        code: {
          language: 'python',
          title: "demo_latency_batching_fallback.py",
          code: `import math

SLO_MS, CADA_MS, SOLICITUDES = 200, 2, 640

def p95(valores):
    ordenados = sorted(valores)
    return ordenados[math.ceil(0.95 * len(ordenados)) - 1]

def esperas(lote):
    llegadas = [n * CADA_MS for n in range(SOLICITUDES)]
    libre, tiempos = 0, []
    for i in range(0, SOLICITUDES, lote):
        grupo = llegadas[i:i + lote]
        inicio = max(libre, grupo[-1])  # espera a que el lote se llene y la máquina se libere
        libre = inicio + 10 + lote
        tiempos += [libre - llegada for llegada in grupo]
    return tiempos

for lote in (1, 16, 64, 128):
    cola = p95(esperas(lote))
    print("lote", lote, "p95", cola, "dentro" if cola <= SLO_MS else "fuera")`,
          output: `lote 1 p95 5474 fuera
lote 16 p95 56 dentro
lote 64 p95 194 dentro
lote 128 p95 380 fuera`,
        },
        why: "Con lotes de 1, la máquina necesita 11 ms por solicitud y llega una cada 2 ms, así que la fila crece sin parar. Con 16 alcanza a tiempo y la espera es corta. Con 64 el p95 es 194 ms, justo dentro del límite, y con 128 la primera del lote espera demasiado. De una medición como esta sale el máximo de 64 que usa la sección.",
        retrospective:
          "Agrupar tiene un punto medio: el lote pequeño no da abasto y el grande hace esperar. Un error común es subir el tamaño porque el gráfico de uso de la máquina mejora, sin mirar el p95. En la práctica calcularás el p95 desde los tiempos y decidirás según el respaldo que tengas.",
      },
      {
        demoId: "S47-T4-A-DEMO",
        subtopicId: "S47-T4-A",
        environment: "local-python",
        description: "Sube el canary por pasos y se detiene en el primero que falla",
        preamble:
          "El equipo abre el modelo nuevo en tres pasos: 1 %, 5 % y 10 % del tráfico. En cada uno compara errores y calidad con el modelo **vigente durante las mismas horas**. Predice en qué paso se detiene y qué hace con el primero, que solo reunió 60 solicitudes.",
        code: {
          language: 'python',
          title: "demo_shadow_canary_monitoring.py",
          code: `MIN_MUESTRA, MAX_ERROR, MAX_CAIDA = 200, 0.01, 0.05

pasos = [  # porcentaje, canary (n, errores, aciertos), vigente (n, aciertos)
    (1, (60, 0, 48), (5900, 4720)),
    (5, (300, 2, 237), (5700, 4560)),
    (10, (600, 3, 432), (5400, 4320)),
]

def evaluar(canary, vigente):
    n, errores, aciertos = canary
    caida = round(vigente[1] / vigente[0] - aciertos / n, 3)
    if errores / n > MAX_ERROR or caida > MAX_CAIDA:
        return "STOP_CANARY", caida
    if n < MIN_MUESTRA:
        return "COLLECT_MORE_SHADOW_EVIDENCE", caida
    return "PASS", caida

for porcentaje, canary, vigente in pasos:
    decision, caida = evaluar(canary, vigente)
    print(f"{porcentaje} %", decision, "caída", caida)
    if decision == "STOP_CANARY":
        break`,
          output: `1 % COLLECT_MORE_SHADOW_EVIDENCE caída 0.0
5 % PASS caída 0.01
10 % STOP_CANARY caída 0.08`,
        },
        why: "Con 60 solicitudes no hay daño a la vista ni muestra para decidir, así que se junta más evidencia. El 5 % pasa con una caída de 1 punto. Al 10 % la calidad del canary es 0.72 y la del vigente 0.80: son 8 puntos y el límite es 5. El daño alcanzó a una parte pequeña de las personas porque el despliegue avanzaba por pasos.",
        retrospective:
          "El vigente mantiene 0.80 en los tres pasos, y por eso sabes que la caída viene del modelo nuevo y no de un día difícil. Un error común es subir el porcentaje porque «no hubo errores», sin mirar la calidad. En la práctica calcularás las tasas y decidirás qué hacer cuando un monitor está apagado.",
      },
      {
        demoId: "S47-T4-B-DEMO",
        subtopicId: "S47-T4-B",
        environment: "local-python",
        description: "Vuelve a la versión anterior y deja escrito lo que pasó",
        preamble:
          "La 1.2.0 pasó su canary, quedó en uso y hoy el monitoreo muestra que ordena peor. La función mueve el alias `champion`, que señala la versión en uso, solo si el ensayo de vuelta cupo en el **RTO**. También agrega una línea a la **auditoría**. Predice a qué versión apunta `champion` después de cada llamada y cuántas líneas tiene la auditoría al final.",
        code: {
          language: 'python',
          title: "demo_rollback_retire_audit.py",
          code: `RTO_S = 120
registro = {
    "1.0.0": {"estado": "retirada", "ensayo_s": 35},
    "1.1.0": {"estado": "lista", "ensayo_s": 40},
    "1.2.0": {"estado": "en uso", "ensayo_s": None},
}
alias = {"champion": "1.2.0"}
auditoria = []

def volver_a(version, por, motivo):
    destino = registro[version]
    listo = destino["estado"] == "lista" and destino["ensayo_s"] is not None and destino["ensayo_s"] <= RTO_S
    accion = "ROLLBACK_TO_LAST_GOOD" if listo else "ACTIVATE_SAFE_FALLBACK"
    auditoria.append({"accion": accion, "destino": version, "por": por, "motivo": motivo})
    if listo:
        registro[alias["champion"]]["estado"] = "detenida"
        alias["champion"] = version
    return accion

print(volver_a("1.0.0", "guardia", "calidad en producción"), alias)
print(volver_a("1.1.0", "guardia", "calidad en producción"), alias)
print({version: datos["estado"] for version, datos in registro.items()})
for linea in auditoria:
    print(linea["accion"], linea["destino"], linea["por"])`,
          output: `ACTIVATE_SAFE_FALLBACK {'champion': '1.2.0'}
ROLLBACK_TO_LAST_GOOD {'champion': '1.1.0'}
{'1.0.0': 'retirada', '1.1.0': 'lista', '1.2.0': 'detenida'}
ACTIVATE_SAFE_FALLBACK 1.0.0 guardia
ROLLBACK_TO_LAST_GOOD 1.1.0 guardia`,
        },
        why: "La 1.0.0 está retirada, así que no recibe tráfico y el servicio pasa al respaldo mientras alguien elige otra versión. La 1.1.0 está lista y su ensayo tomó 40 segundos, por lo que el alias se mueve. La 1.2.0 queda «detenida» con todos sus datos. La auditoría tiene dos líneas, porque el intento que no pudo volver también cuenta.",
        retrospective:
          "Volver atrás cambia un alias y no borra nada. Un error común es eliminar la versión que falló «para que nadie la use», y con ella los números que explican el fallo. En la práctica comprobarás las condiciones de la vuelta y las entradas de auditoría de cada versión retirada.",
      },
    ],
  },
  weDo: {
    intro: "Veinticuatro ejercicios sobre la mesa de atención ficticia de `CASO-TAC-047`, tres por subtema. El primero (E1) repara una función guiada. El segundo (E2) distingue el dato que cumple, el que incumple y el que falta. El tercero (E3) toma la misma decisión con el dato en otra forma: una tabla de corridas, una carpeta o un registro de eventos. Cada caso prueba una sola regla, así que la línea que no coincide te dice cuál revisar.",
    steps: [
      {
        id: "S47-T1-A-E1",
        subtopicId: "S47-T1-A",
        kind: "guided",
        title: "Rerun dentro de tolerancia con seed",
        preamble:
          "- **Contexto:** en `CASO-TAC-047-1A`, cada corrida llega con su repetición. La métrica es el número de aciertos entre las 50 primeras solicitudes.\n- **Meta:** reparar `estado` para que apruebe solo las corridas anotadas cuya repetición cabe en la tolerancia.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; no redondees la diferencia.",
        instruction:
          "S47-T1-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Ejecuta el starter y compara cada línea con lo que esperas.\n2. Una semilla o unos parámetros sin anotar impiden repetir la corrida: devuelve `MARK_RUN_NONREPRODUCIBLE`.\n3. Mide la distancia entre las dos métricas sin importar cuál es mayor.\n4. Acepta la distancia que es igual a la tolerancia.",
        hint: "La semilla 0 está anotada. Pregunta si el valor existe, no si es verdadero.",
        hints: [
          "`bool(0)` es `False`, así que `bool(record[\"seed\"])` confunde una semilla válida con una ausente.",
          "`abs(a - b)` da la distancia en los dos sentidos: 41 y 45 están tan lejos como 45 y 41.",
        ],
        edgeCases: [
          "Una semilla con valor 0.",
          "Una repetición que sale mejor que la corrida original.",
          "Una distancia igual a la tolerancia y otra mayor por 1.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `MARK_RUN_NONREPRODUCIBLE`.",
        feedback:
          "El starter perdía la corrida con semilla 0 y aceptaba una repetición con 4 aciertos más, porque la resta salía negativa. Una repetición mejor de lo esperado tampoco reproduce la corrida: indica que algo cambió entre las dos.",
        retrospective:
          "Una corrida se aprueba por lo que se puede repetir, no por su métrica. Pregunta: con tolerancia 0, ¿qué repetición se acepta? Solo la que da el mismo número de aciertos. En E2 faltarán datos y tendrás que decir cuáles.",
        starterCode: {
          language: 'python',
          title: "s47-t1-a-e1.py",
          code: `# CASO-TAC-047 · Rerun dentro de tolerancia con seed
# DEFECT: confunde la semilla 0 con una ausente y mira la diferencia en un solo sentido
def estado(record: dict) -> str:
    anotada = bool(record["seed"]) and bool(record["params"])
    repetida = record["metric"] - record["rerun_metric"] <= record["tolerance"]
    meets_contract = anotada and repetida
    return "PASS" if meets_contract else "MARK_RUN_NONREPRODUCIBLE"

BASE = {
    "case_id": "CASO-TAC-047-1A",
    "seed": 42,
    "params": {"depth": 4},
    "metric": 41,
    "rerun_metric": 40,
    "tolerance": 1,
}
CASOS = {
    "en_el_limite": BASE,
    "semilla_cero": {**BASE, "seed": 0},
    "sin_semilla": {**BASE, "seed": None},
    "sin_parametros": {**BASE, "params": {}},
    "lejos_por_uno": {**BASE, "rerun_metric": 39},
    "repeticion_mejor": {**BASE, "rerun_metric": 45},
}

for nombre, record in CASOS.items():
    print("S47-T1-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t1-a-e1.py",
          code: `def estado(record: dict) -> str:
    anotada = record["seed"] is not None and bool(record["params"])
    repetida = abs(record["metric"] - record["rerun_metric"]) <= record["tolerance"]
    meets_contract = anotada and repetida
    return "PASS" if meets_contract else "MARK_RUN_NONREPRODUCIBLE"

BASE = {
    "case_id": "CASO-TAC-047-1A",
    "seed": 42,
    "params": {"depth": 4},
    "metric": 41,
    "rerun_metric": 40,
    "tolerance": 1,
}
CASOS = {
    "en_el_limite": BASE,
    "semilla_cero": {**BASE, "seed": 0},
    "sin_semilla": {**BASE, "seed": None},
    "sin_parametros": {**BASE, "params": {}},
    "lejos_por_uno": {**BASE, "rerun_metric": 39},
    "repeticion_mejor": {**BASE, "rerun_metric": 45},
}

for nombre, record in CASOS.items():
    print("S47-T1-A", nombre, estado(record))
`,
          output: `S47-T1-A en_el_limite PASS
S47-T1-A semilla_cero PASS
S47-T1-A sin_semilla MARK_RUN_NONREPRODUCIBLE
S47-T1-A sin_parametros MARK_RUN_NONREPRODUCIBLE
S47-T1-A lejos_por_uno MARK_RUN_NONREPRODUCIBLE
S47-T1-A repeticion_mejor MARK_RUN_NONREPRODUCIBLE`,
        },
      },
      {
        id: "S47-T1-A-E2",
        subtopicId: "S47-T1-A",
        kind: "independent",
        title: "Tres rutas de tracking (PASS / MARK / MISSING)",
        preamble:
          "- **Contexto:** algunas corridas llegan sin repetición y otras sin tolerancia acordada. Quien las recibe necesita saber qué pedir.\n- **Meta:** implementar `assess` para que apruebe, marque la corrida o nombre el dato que falta.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no inventes una tolerancia; un 0 es un valor y no una ausencia.",
        instruction:
          "S47-T1-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Revisa primero lo que ya se ve mal: sin semilla o sin parámetros, `MARK_RUN_NONREPRODUCIBLE`.\n2. Si `rerun_metric` o `tolerance` no tienen valor, devuelve `MISSING:` seguido del nombre del campo.\n3. Con todo presente, compara la distancia con la tolerancia.",
        hint: "`record.get(campo) is None` cubre la clave ausente y el valor vacío, y deja pasar el 0.",
        hints: [
          "Recorre los dos campos con un `for` y devuelve el primero que falte.",
          "El caso `dos_problemas` no tiene parámetros ni tolerancia. Acordar la tolerancia no permitiría repetirla.",
        ],
        edgeCases: [
          "Una tolerancia de 0 con dos métricas iguales.",
          "Una repetición con 0 aciertos.",
          "Una corrida sin parámetros y sin tolerancia a la vez.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `MARK_RUN_NONREPRODUCIBLE`, `MISSING:tolerance`, `MISSING:rerun_metric`.",
        feedback:
          "El starter trataba la tolerancia 0 como si nadie la hubiera acordado y pedía datos para una corrida que ya no se podía repetir. Pedir solo lo que cambia la decisión le ahorra trabajo a la otra persona.",
        retrospective:
          "`MISSING` nombra un dato que alguien puede conseguir; `MARK` dice que la corrida no sirve como evidencia. Pregunta: ¿qué falta si `rerun_metric` está vacío? Volver a ejecutar la corrida. En E3 habrá varias repeticiones.",
        starterCode: {
          language: 'python',
          title: "s47-t1-a-e2.py",
          code: `# CASO-TAC-047 · Tres rutas de tracking (PASS / MARK / MISSING)
# DEFECT: usa la verdad del valor en lugar de preguntar si existe
def assess(record: dict) -> str:
    if not record.get("rerun_metric"):
        return "MISSING:rerun_metric"
    if not record.get("tolerance"):
        return "MISSING:tolerance"
    if record.get("seed") is None or not record.get("params"):
        return "MARK_RUN_NONREPRODUCIBLE"
    cerca = abs(record["metric"] - record["rerun_metric"]) <= record["tolerance"]
    return "PASS" if cerca else "MARK_RUN_NONREPRODUCIBLE"

BASE = {
    "case_id": "CASO-TAC-047-1A",
    "seed": 42,
    "params": {"depth": 4},
    "metric": 41,
    "rerun_metric": 40,
    "tolerance": 1,
}
CASOS = {
    "limpia": BASE,
    "lejana": {**BASE, "rerun_metric": 33},
    "tolerancia_cero": {**BASE, "rerun_metric": 41, "tolerance": 0},
    "cero_aciertos": {**BASE, "metric": 1, "rerun_metric": 0},
    "sin_acuerdo": {**BASE, "tolerance": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "tolerance"},
    "sin_repetir": {**BASE, "rerun_metric": None},
    "dos_problemas": {**BASE, "params": {}, "tolerance": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t1-a-e2.py",
          code: `def assess(record: dict) -> str:
    if record.get("seed") is None or not record.get("params"):
        return "MARK_RUN_NONREPRODUCIBLE"
    for campo in ("rerun_metric", "tolerance"):
        if record.get(campo) is None:
            return f"MISSING:{campo}"
    meets_contract = abs(record["metric"] - record["rerun_metric"]) <= record["tolerance"]
    return "PASS" if meets_contract else "MARK_RUN_NONREPRODUCIBLE"

BASE = {
    "case_id": "CASO-TAC-047-1A",
    "seed": 42,
    "params": {"depth": 4},
    "metric": 41,
    "rerun_metric": 40,
    "tolerance": 1,
}
CASOS = {
    "limpia": BASE,
    "lejana": {**BASE, "rerun_metric": 33},
    "tolerancia_cero": {**BASE, "rerun_metric": 41, "tolerance": 0},
    "cero_aciertos": {**BASE, "metric": 1, "rerun_metric": 0},
    "sin_acuerdo": {**BASE, "tolerance": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "tolerance"},
    "sin_repetir": {**BASE, "rerun_metric": None},
    "dos_problemas": {**BASE, "params": {}, "tolerance": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `limpia PASS
lejana MARK_RUN_NONREPRODUCIBLE
tolerancia_cero PASS
cero_aciertos PASS
sin_acuerdo MISSING:tolerance
sin_clave MISSING:tolerance
sin_repetir MISSING:rerun_metric
dos_problemas MARK_RUN_NONREPRODUCIBLE`,
        },
      },
      {
        id: "S47-T1-A-E3",
        subtopicId: "S47-T1-A",
        kind: "transfer",
        title: "Decide tracking: CONTINUE o INVESTIGATE",
        preamble:
          "- **Contexto:** el equipo repite cada corrida varias veces y guarda la lista de métricas. Hacen falta al menos dos repeticiones para opinar sobre la variación.\n- **Meta:** escribir `decide`: seguir, marcar la corrida o investigar la aleatoriedad.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no resumas la lista con un promedio; no cambies los casos.",
        instruction:
          "S47-T1-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Sin semilla o sin parámetros, `MARK_RUN_NONREPRODUCIBLE`.\n2. Sin tolerancia, o con menos de dos repeticiones, `INVESTIGATE_RANDOMNESS`.\n3. Devuelve `CONTINUE` solo si cada repetición cabe en la tolerancia.",
        hint: "37 y 45 promedian 41, la misma métrica de la corrida, y ninguna de las dos se le parece.",
        hints: [
          "`all(condición for r in lista)` exige que se cumpla en cada elemento.",
          "`all` de una lista vacía es `True`. Cuenta las repeticiones antes de usarlo.",
        ],
        edgeCases: [
          "Una repetición lejana entre dos cercanas.",
          "Dos repeticiones que se compensan en el promedio.",
          "Una lista vacía y otra con una sola repetición.",
          "Una corrida sin parámetros que además nadie repitió.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `MARK_RUN_NONREPRODUCIBLE`, `INVESTIGATE_RANDOMNESS`.",
        feedback:
          "El promedio borraba la variación que se quería medir: 37 y 45 son una corrida inestable aunque su media sea perfecta. La lista vacía también se colaba, porque una condición sobre cero elementos se cumple siempre.",
        retrospective:
          "Una colección se juzga elemento por elemento cuando un solo fallo importa. Pregunta: ¿qué harías con 20 repeticiones y una lejana? Revisar qué tuvo de distinto antes de descartarla. En T1-B compararás esta corrida con el modelo vigente.",
        starterCode: {
          language: 'python',
          title: "s47-t1-a-e3.py",
          code: `# CASO-TAC-047 · Decide tracking: CONTINUE o INVESTIGATE
# DEFECT: promedia las repeticiones y aprueba la lista vacía
def decide(record: dict) -> str:
    if record["seed"] is None or not record["params"]:
        return "MARK_RUN_NONREPRODUCIBLE"
    repeticiones = record["repeticiones"] or [record["metric"]]
    promedio = sum(repeticiones) / len(repeticiones)
    cerca = abs(record["metric"] - promedio) <= (record["tolerance"] or 0)
    return "CONTINUE" if cerca else "MARK_RUN_NONREPRODUCIBLE"

BASE = {
    "case_id": "CASO-TAC-047-1A",
    "seed": 42,
    "params": {"depth": 4},
    "metric": 41,
    "repeticiones": [41, 40, 42],
    "tolerance": 1,
}
CASOS = {
    "estable": BASE,
    "una_lejana": {**BASE, "repeticiones": [41, 40, 45]},
    "se_compensan": {**BASE, "repeticiones": [37, 45]},
    "una_sola": {**BASE, "repeticiones": [41]},
    "sin_repetir": {**BASE, "repeticiones": []},
    "sin_tolerancia": {**BASE, "tolerance": None},
    "sin_parametros": {**BASE, "params": {}, "repeticiones": []},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t1-a-e3.py",
          code: `def decide(record: dict) -> str:
    if record["seed"] is None or not record["params"]:
        return "MARK_RUN_NONREPRODUCIBLE"
    if record["tolerance"] is None or len(record["repeticiones"]) < 2:
        return "INVESTIGATE_RANDOMNESS"
    meets_contract = all(abs(record["metric"] - r) <= record["tolerance"] for r in record["repeticiones"])
    return "CONTINUE" if meets_contract else "MARK_RUN_NONREPRODUCIBLE"

BASE = {
    "case_id": "CASO-TAC-047-1A",
    "seed": 42,
    "params": {"depth": 4},
    "metric": 41,
    "repeticiones": [41, 40, 42],
    "tolerance": 1,
}
CASOS = {
    "estable": BASE,
    "una_lejana": {**BASE, "repeticiones": [41, 40, 45]},
    "se_compensan": {**BASE, "repeticiones": [37, 45]},
    "una_sola": {**BASE, "repeticiones": [41]},
    "sin_repetir": {**BASE, "repeticiones": []},
    "sin_tolerancia": {**BASE, "tolerance": None},
    "sin_parametros": {**BASE, "params": {}, "repeticiones": []},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `estable CONTINUE
una_lejana MARK_RUN_NONREPRODUCIBLE
se_compensan MARK_RUN_NONREPRODUCIBLE
una_sola INVESTIGATE_RANDOMNESS
sin_repetir INVESTIGATE_RANDOMNESS
sin_tolerancia INVESTIGATE_RANDOMNESS
sin_parametros MARK_RUN_NONREPRODUCIBLE`,
        },
      },
      {
        id: "S47-T1-B-E1",
        subtopicId: "S47-T1-B",
        kind: "guided",
        title: "Lineage completo y candidato > baseline",
        preamble:
          "- **Contexto:** en `CASO-TAC-047-1B`, un candidato quiere reemplazar al modelo vigente, el *baseline*. Cada corrida trae su linaje y sus aciertos.\n- **Meta:** reparar `estado` para que compruebe la medición antes de mirar quién acertó más.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; `es_commit` ya está completa.",
        instruction:
          "S47-T1-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Comprueba el linaje del candidato: código con forma de commit, datos y entorno anotados.\n2. Comprueba que las dos corridas comparten `split` y `metric`, y que ninguna se midió en `train`.\n3. Si algo de eso falla, devuelve `INVALIDATE_COMPARISON`.\n4. Con una comparación válida, devuelve `PASS` si gana el candidato y `KEEP_BASELINE` si no.",
        hint: "Escribe dos variables: `linaje` para el candidato y `misma_medicion` para la pareja.",
        hints: [
          "`main` es un nombre móvil, igual que `latest`. Rechazar una lista de palabras deja pasar la siguiente.",
          "Si las dos corridas se midieron en `train`, comparten `split` y la comparación sigue sin valer.",
        ],
        edgeCases: [
          "Un empate, que conserva al vigente.",
          "Las dos corridas medidas en `train`.",
          "Un código llamado `main` y un entorno sin anotar.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `KEEP_BASELINE`, `INVALIDATE_COMPARISON`.",
        feedback:
          "El starter comparaba números que medían cosas distintas y daba el puesto al candidato en un empate. También confundía dos respuestas: perder una comparación válida deja al vigente, mientras que una inválida no dice nada de ninguno de los dos.",
        retrospective:
          "Primero se valida la medición y después se comparan los números. Pregunta: el candidato usa otros datos de entrenamiento, ¿eso invalida la comparación? No, porque esa es la mejora que se está probando. En E2 faltará la corrida del vigente.",
        starterCode: {
          language: 'python',
          title: "s47-t1-b-e1.py",
          code: `import re

def es_commit(codigo: str) -> bool:
    """True si parece un commit: de 7 a 40 dígitos hexadecimales."""
    return re.fullmatch(r"[0-9a-f]{7,40}", codigo) is not None

# CASO-TAC-047 · Lineage completo y candidato > baseline
# DEFECT: compara los aciertos sin revisar cómo se midieron
def estado(run: dict, base: dict) -> str:
    meets_contract = run["code"] != "latest" and run["aciertos"] >= base["aciertos"]
    return "PASS" if meets_contract else "INVALIDATE_COMPARISON"

VIGENTE = {
    "case_id": "CASO-TAC-047-1B",
    "data": "ds-v2",
    "code": "3b8e0d1",
    "env": "lock-52",
    "split": "holdout-v1",
    "metric": "precision@50",
    "aciertos": 39,
}
NUEVO = {**VIGENTE, "data": "ds-v3", "code": "9f2c1ab", "aciertos": 41}
CASOS = {
    "gana": (NUEVO, VIGENTE),
    "empate": ({**NUEVO, "aciertos": 39}, VIGENTE),
    "pierde": ({**NUEVO, "aciertos": 36}, VIGENTE),
    "otro_holdout": ({**NUEVO, "split": "holdout-v2", "aciertos": 45}, VIGENTE),
    "otra_metrica": ({**NUEVO, "metric": "recall@50"}, VIGENTE),
    "los_dos_en_train": ({**NUEVO, "split": "train"}, {**VIGENTE, "split": "train"}),
    "codigo_movil": ({**NUEVO, "code": "main"}, VIGENTE),
    "sin_entorno": ({**NUEVO, "env": ""}, VIGENTE),
}

for nombre, (run, base) in CASOS.items():
    print("S47-T1-B", nombre, estado(run, base))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t1-b-e1.py",
          code: `import re

def es_commit(codigo: str) -> bool:
    """True si parece un commit: de 7 a 40 dígitos hexadecimales."""
    return re.fullmatch(r"[0-9a-f]{7,40}", codigo) is not None

def estado(run: dict, base: dict) -> str:
    linaje = es_commit(run["code"]) and bool(run["data"]) and bool(run["env"])
    misma_medicion = (run["split"], run["metric"]) == (base["split"], base["metric"])
    meets_contract = linaje and misma_medicion and run["split"] != "train"
    if not meets_contract:
        return "INVALIDATE_COMPARISON"
    return "PASS" if run["aciertos"] > base["aciertos"] else "KEEP_BASELINE"

VIGENTE = {
    "case_id": "CASO-TAC-047-1B",
    "data": "ds-v2",
    "code": "3b8e0d1",
    "env": "lock-52",
    "split": "holdout-v1",
    "metric": "precision@50",
    "aciertos": 39,
}
NUEVO = {**VIGENTE, "data": "ds-v3", "code": "9f2c1ab", "aciertos": 41}
CASOS = {
    "gana": (NUEVO, VIGENTE),
    "empate": ({**NUEVO, "aciertos": 39}, VIGENTE),
    "pierde": ({**NUEVO, "aciertos": 36}, VIGENTE),
    "otro_holdout": ({**NUEVO, "split": "holdout-v2", "aciertos": 45}, VIGENTE),
    "otra_metrica": ({**NUEVO, "metric": "recall@50"}, VIGENTE),
    "los_dos_en_train": ({**NUEVO, "split": "train"}, {**VIGENTE, "split": "train"}),
    "codigo_movil": ({**NUEVO, "code": "main"}, VIGENTE),
    "sin_entorno": ({**NUEVO, "env": ""}, VIGENTE),
}

for nombre, (run, base) in CASOS.items():
    print("S47-T1-B", nombre, estado(run, base))
`,
          output: `S47-T1-B gana PASS
S47-T1-B empate KEEP_BASELINE
S47-T1-B pierde KEEP_BASELINE
S47-T1-B otro_holdout INVALIDATE_COMPARISON
S47-T1-B otra_metrica INVALIDATE_COMPARISON
S47-T1-B los_dos_en_train INVALIDATE_COMPARISON
S47-T1-B codigo_movil INVALIDATE_COMPARISON
S47-T1-B sin_entorno INVALIDATE_COMPARISON`,
        },
      },
      {
        id: "S47-T1-B-E2",
        subtopicId: "S47-T1-B",
        kind: "independent",
        title: "Tres rutas de comparación (PASS / INVALIDATE / MISSING)",
        preamble:
          "- **Contexto:** a veces nadie guardó la corrida del modelo vigente, o la guardó sin sus aciertos. El candidato queda sin punto de comparación.\n- **Meta:** implementar `assess` y separar la comparación inválida del *baseline* que falta.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no uses 0 como si fueran los aciertos del vigente; no inventes su corrida.",
        instruction:
          "S47-T1-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Revisa el candidato: sin commit o medido en `train`, `INVALIDATE_COMPARISON`.\n2. Si no hay vigente, o no tiene aciertos anotados, devuelve `MISSING:baseline`.\n3. Si `split` o `metric` difieren, `INVALIDATE_COMPARISON`.\n4. Con una comparación válida, `PASS` o `KEEP_BASELINE`.",
        hint: "Un vigente con 0 aciertos sí se midió. Un vigente con `None` no.",
        hints: [
          "`base is None or base.get(\"aciertos\") is None` cubre los dos casos de ausencia.",
          "En `movil_y_sin_vigente`, conseguir al vigente no arregla un candidato cuyo código no sabes cuál es.",
        ],
        edgeCases: [
          "Un vigente con 0 aciertos.",
          "Un vigente guardado sin sus aciertos.",
          "Un candidato con código móvil y además sin vigente.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `KEEP_BASELINE`, `INVALIDATE_COMPARISON`, `MISSING:baseline`.",
        feedback:
          "El starter descartaba un vigente con 0 aciertos y restaba números de holdouts distintos. `MISSING:baseline` pide un trabajo concreto, que es medir al vigente en el mismo holdout.",
        retrospective:
          "La ausencia del vigente no hace ganar al candidato. Pregunta: si es el primer modelo del equipo, ¿contra qué lo comparas? Contra la regla que se usa hoy, por ejemplo atender por orden de llegada, medida en el mismo holdout. En E3 buscarás las corridas en una tabla.",
        starterCode: {
          language: 'python',
          title: "s47-t1-b-e2.py",
          code: `import re

def es_commit(codigo: str) -> bool:
    """True si parece un commit: de 7 a 40 dígitos hexadecimales."""
    return re.fullmatch(r"[0-9a-f]{7,40}", codigo) is not None

# CASO-TAC-047 · Tres rutas de comparación (PASS / INVALIDATE / MISSING)
# DEFECT: toma el 0 por ausencia y no compara la medición
def assess(run: dict, base: dict) -> str:
    if not base or not base.get("aciertos"):
        return "MISSING:baseline"
    if not es_commit(run["code"]) or run["split"] == "train":
        return "INVALIDATE_COMPARISON"
    return "PASS" if run["aciertos"] > base["aciertos"] else "KEEP_BASELINE"

VIGENTE = {
    "case_id": "CASO-TAC-047-1B",
    "data": "ds-v2",
    "code": "3b8e0d1",
    "env": "lock-52",
    "split": "holdout-v1",
    "metric": "precision@50",
    "aciertos": 39,
}
NUEVO = {**VIGENTE, "data": "ds-v3", "code": "9f2c1ab", "aciertos": 41}
CASOS = {
    "gana": (NUEVO, VIGENTE),
    "empate": ({**NUEVO, "aciertos": 39}, VIGENTE),
    "vigente_en_cero": (NUEVO, {**VIGENTE, "aciertos": 0}),
    "otro_holdout": ({**NUEVO, "split": "holdout-v2"}, VIGENTE),
    "medido_en_train": ({**NUEVO, "split": "train"}, VIGENTE),
    "sin_vigente": (NUEVO, None),
    "vigente_sin_medir": (NUEVO, {**VIGENTE, "aciertos": None}),
    "movil_y_sin_vigente": ({**NUEVO, "code": "main"}, None),
}

for nombre, (run, base) in CASOS.items():
    print(nombre, assess(run, base))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t1-b-e2.py",
          code: `import re

def es_commit(codigo: str) -> bool:
    """True si parece un commit: de 7 a 40 dígitos hexadecimales."""
    return re.fullmatch(r"[0-9a-f]{7,40}", codigo) is not None

def assess(run: dict, base: dict) -> str:
    if not es_commit(run["code"]) or run["split"] == "train":
        return "INVALIDATE_COMPARISON"
    if base is None or base.get("aciertos") is None:
        return "MISSING:baseline"
    meets_contract = (run["split"], run["metric"]) == (base["split"], base["metric"])
    if not meets_contract:
        return "INVALIDATE_COMPARISON"
    return "PASS" if run["aciertos"] > base["aciertos"] else "KEEP_BASELINE"

VIGENTE = {
    "case_id": "CASO-TAC-047-1B",
    "data": "ds-v2",
    "code": "3b8e0d1",
    "env": "lock-52",
    "split": "holdout-v1",
    "metric": "precision@50",
    "aciertos": 39,
}
NUEVO = {**VIGENTE, "data": "ds-v3", "code": "9f2c1ab", "aciertos": 41}
CASOS = {
    "gana": (NUEVO, VIGENTE),
    "empate": ({**NUEVO, "aciertos": 39}, VIGENTE),
    "vigente_en_cero": (NUEVO, {**VIGENTE, "aciertos": 0}),
    "otro_holdout": ({**NUEVO, "split": "holdout-v2"}, VIGENTE),
    "medido_en_train": ({**NUEVO, "split": "train"}, VIGENTE),
    "sin_vigente": (NUEVO, None),
    "vigente_sin_medir": (NUEVO, {**VIGENTE, "aciertos": None}),
    "movil_y_sin_vigente": ({**NUEVO, "code": "main"}, None),
}

for nombre, (run, base) in CASOS.items():
    print(nombre, assess(run, base))
`,
          output: `gana PASS
empate KEEP_BASELINE
vigente_en_cero PASS
otro_holdout INVALIDATE_COMPARISON
medido_en_train INVALIDATE_COMPARISON
sin_vigente MISSING:baseline
vigente_sin_medir MISSING:baseline
movil_y_sin_vigente INVALIDATE_COMPARISON`,
        },
      },
      {
        id: "S47-T1-B-E3",
        subtopicId: "S47-T1-B",
        kind: "transfer",
        title: "Decide comparación: CONTINUE o RESTORE",
        preamble:
          "- **Contexto:** todas las corridas del equipo están en una tabla. Recibes el id del candidato y el del modelo vigente, y la tabla está ordenada por aciertos.\n- **Meta:** escribir `decide`: buscar las dos corridas y elegir la acción.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no supongas que el vigente es la primera o la última fila; no cambies la tabla.",
        instruction:
          "S47-T1-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Busca cada corrida por su `id` con `buscar`, que ya está completa.\n2. Un candidato sin commit o medido en `train` da `INVALIDATE_COMPARISON`.\n3. Si el vigente no está en la tabla, `RESTORE_LINEAGE`.\n4. Compara la medición y después los aciertos: `CONTINUE` o `KEEP_BASELINE`.",
        hint: "La posición en la tabla cambia cada vez que alguien agrega una corrida. El `id` no cambia.",
        hints: [
          "`buscar(TABLA, \"r-03\")` devuelve `None`, porque esa corrida se perdió.",
          "`r-14` y `r-08` se midieron en `holdout-v2`, así que entre ellas sí hay comparación.",
        ],
        edgeCases: [
          "Un vigente que ya no está en la tabla.",
          "Dos corridas de `holdout-v2` que sí se comparan.",
          "Un candidato con código móvil y un vigente perdido.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `KEEP_BASELINE`, `INVALIDATE_COMPARISON`, `RESTORE_LINEAGE`.",
        feedback:
          "El starter comparaba siempre con la última fila, así que el resultado dependía de quién agregó la última corrida. Con el `id`, la decisión solo cambia si cambian las dos corridas.",
        retrospective:
          "`RESTORE_LINEAGE` no castiga al candidato: pide volver a medir al vigente. Pregunta: ¿por qué `r-14` pierde contra `r-08` con 45 aciertos? Porque `r-08` acertó 46 en el mismo holdout. En T2 el ganador entra al registro.",
        starterCode: {
          language: 'python',
          title: "s47-t1-b-e3.py",
          code: `import re

def es_commit(codigo: str) -> bool:
    """True si parece un commit: de 7 a 40 dígitos hexadecimales."""
    return re.fullmatch(r"[0-9a-f]{7,40}", codigo) is not None

# CASO-TAC-047 · Decide comparación: CONTINUE o RESTORE
# DEFECT: toma como vigente la última fila de la tabla
def decide(candidato: str, vigente: str) -> str:
    run, base = buscar(TABLA, candidato), TABLA[-1]
    if not es_commit(run["code"]) or run["split"] == "train":
        return "INVALIDATE_COMPARISON"
    return "CONTINUE" if run["aciertos"] > base["aciertos"] else "KEEP_BASELINE"

def buscar(tabla: list, run_id: str):
    return next((run for run in tabla if run["id"] == run_id), None)

COMUN = {"case_id": "CASO-TAC-047-1B", "metric": "precision@50"}
TABLA = [
    {**COMUN, "id": "r-13", "code": "9f2c1ab", "split": "train", "aciertos": 47},
    {**COMUN, "id": "r-08", "code": "77aa01c", "split": "holdout-v2", "aciertos": 46},
    {**COMUN, "id": "r-14", "code": "9f2c1ab", "split": "holdout-v2", "aciertos": 45},
    {**COMUN, "id": "r-15", "code": "main", "split": "holdout-v1", "aciertos": 42},
    {**COMUN, "id": "r-12", "code": "9f2c1ab", "split": "holdout-v1", "aciertos": 41},
    {**COMUN, "id": "r-07", "code": "3b8e0d1", "split": "holdout-v1", "aciertos": 39},
    {**COMUN, "id": "r-05", "code": "e41b9f0", "split": "holdout-v1", "aciertos": 30},
]
CASOS = [("r-12", "r-07"), ("r-05", "r-07"), ("r-13", "r-07"), ("r-14", "r-07"),
         ("r-14", "r-08"), ("r-12", "r-03"), ("r-15", "r-03")]

for candidato, vigente in CASOS:
    print(candidato, "contra", vigente, decide(candidato, vigente))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t1-b-e3.py",
          code: `import re

def es_commit(codigo: str) -> bool:
    """True si parece un commit: de 7 a 40 dígitos hexadecimales."""
    return re.fullmatch(r"[0-9a-f]{7,40}", codigo) is not None

def decide(candidato: str, vigente: str) -> str:
    run, base = buscar(TABLA, candidato), buscar(TABLA, vigente)
    if not es_commit(run["code"]) or run["split"] == "train":
        return "INVALIDATE_COMPARISON"
    if base is None:
        return "RESTORE_LINEAGE"
    meets_contract = (run["split"], run["metric"]) == (base["split"], base["metric"])
    if not meets_contract:
        return "INVALIDATE_COMPARISON"
    return "CONTINUE" if run["aciertos"] > base["aciertos"] else "KEEP_BASELINE"

def buscar(tabla: list, run_id: str):
    return next((run for run in tabla if run["id"] == run_id), None)

COMUN = {"case_id": "CASO-TAC-047-1B", "metric": "precision@50"}
TABLA = [
    {**COMUN, "id": "r-13", "code": "9f2c1ab", "split": "train", "aciertos": 47},
    {**COMUN, "id": "r-08", "code": "77aa01c", "split": "holdout-v2", "aciertos": 46},
    {**COMUN, "id": "r-14", "code": "9f2c1ab", "split": "holdout-v2", "aciertos": 45},
    {**COMUN, "id": "r-15", "code": "main", "split": "holdout-v1", "aciertos": 42},
    {**COMUN, "id": "r-12", "code": "9f2c1ab", "split": "holdout-v1", "aciertos": 41},
    {**COMUN, "id": "r-07", "code": "3b8e0d1", "split": "holdout-v1", "aciertos": 39},
    {**COMUN, "id": "r-05", "code": "e41b9f0", "split": "holdout-v1", "aciertos": 30},
]
CASOS = [("r-12", "r-07"), ("r-05", "r-07"), ("r-13", "r-07"), ("r-14", "r-07"),
         ("r-14", "r-08"), ("r-12", "r-03"), ("r-15", "r-03")]

for candidato, vigente in CASOS:
    print(candidato, "contra", vigente, decide(candidato, vigente))
`,
          output: `r-12 contra r-07 CONTINUE
r-05 contra r-07 KEEP_BASELINE
r-13 contra r-07 INVALIDATE_COMPARISON
r-14 contra r-07 INVALIDATE_COMPARISON
r-14 contra r-08 KEEP_BASELINE
r-12 contra r-03 RESTORE_LINEAGE
r-15 contra r-03 INVALIDATE_COMPARISON`,
        },
      },
      {
        id: "S47-T2-A-E1",
        subtopicId: "S47-T2-A",
        kind: "guided",
        title: "Firma, staging y approved=True",
        preamble:
          "- **Contexto:** en `CASO-TAC-047-2A`, una versión recibe el alias `challenger` si su firma es la del servicio, está en `staging` y la jefatura aprobó ese archivo.\n- **Meta:** reparar `estado` para que compare la firma completa y revise a qué archivo pertenece la aprobación.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies `SERVICE_SIG` ni los casos; la aprobación siempre está presente en este ejercicio.",
        instruction:
          "S47-T2-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Compara la firma con `SERVICE_SIG`: entradas, salida, nombres y tipos.\n2. Exige que `stage` sea `staging`.\n3. Si alguna de las dos falla, o `approved` es falso, devuelve `DENY_MODEL_PROMOTION`.\n4. Si la aprobación es de otro digest, devuelve `REQUEST_MODEL_APPROVAL`.",
        hint: "`==` entre dos diccionarios compara claves y valores, también los de los diccionarios de dentro.",
        hints: [
          "`!= \"production\"` acepta `archived` y cualquier etapa que aparezca mañana. Compara con la única que vale.",
          "Compara `record[\"approval\"][\"digest\"]` con `record[\"digest\"]`.",
        ],
        edgeCases: [
          "Una entrada con los mismos nombres y otro tipo.",
          "Una versión en la etapa `archived`.",
          "Una aprobación verdadera, pero de otro archivo.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `DENY_MODEL_PROMOTION`, `REQUEST_MODEL_APPROVAL`.",
        feedback:
          "El starter miraba los nombres de las entradas y no sus tipos, así que un `str` donde el servicio envía un número llegaba a producción. También daba por buena la aprobación de otro archivo.",
        retrospective:
          "Una aprobación vale para el archivo que la persona revisó. Pregunta: si corriges una línea y vuelves a entrenar, ¿sirve la aprobación de ayer? No, porque el digest es otro. En E2 separarás el rechazo de la ausencia.",
        starterCode: {
          language: 'python',
          title: "s47-t2-a-e1.py",
          code: `SERVICE_SIG = {
    "input": {"espera_h": "float", "area": "str"},
    "output": {"prioridad": "float"},
}
HUELLA, OTRA = "sha256:" + "a1" * 32, "sha256:" + "b2" * 32

# CASO-TAC-047 · Firma, staging y approved=True
# DEFECT: compara solo los nombres de las entradas y no mira a qué archivo pertenece la aprobación
def estado(record: dict) -> str:
    mismos_nombres = record["signature"]["input"].keys() == SERVICE_SIG["input"].keys()
    meets_contract = mismos_nombres and record["stage"] != "production"
    if meets_contract and record["approval"]["approved"]:
        return "PASS"
    return "DENY_MODEL_PROMOTION"

BASE = {
    "case_id": "CASO-TAC-047-2A",
    "digest": HUELLA,
    "stage": "staging",
    "signature": SERVICE_SIG,
    "approval": {"approved": True, "by": "jefatura-atencion", "digest": HUELLA},
}
OTRO_TIPO = {**SERVICE_SIG, "input": {"espera_h": "str", "area": "str"}}
OTRA_SALIDA = {**SERVICE_SIG, "output": {"clase": "str"}}
CASOS = {
    "lista": BASE,
    "otro_tipo": {**BASE, "signature": OTRO_TIPO},
    "otra_salida": {**BASE, "signature": OTRA_SALIDA},
    "en_production": {**BASE, "stage": "production"},
    "archivada": {**BASE, "stage": "archived"},
    "rechazada": {**BASE, "approval": {**BASE["approval"], "approved": False}},
    "aprobacion_ajena": {**BASE, "approval": {**BASE["approval"], "digest": OTRA}},
}

for nombre, record in CASOS.items():
    print("S47-T2-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t2-a-e1.py",
          code: `SERVICE_SIG = {
    "input": {"espera_h": "float", "area": "str"},
    "output": {"prioridad": "float"},
}
HUELLA, OTRA = "sha256:" + "a1" * 32, "sha256:" + "b2" * 32

def estado(record: dict) -> str:
    aprobacion = record["approval"]
    meets_contract = record["signature"] == SERVICE_SIG and record["stage"] == "staging"
    if not meets_contract:
        return "DENY_MODEL_PROMOTION"
    if aprobacion["digest"] != record["digest"]:
        return "REQUEST_MODEL_APPROVAL"
    return "PASS" if aprobacion["approved"] else "DENY_MODEL_PROMOTION"

BASE = {
    "case_id": "CASO-TAC-047-2A",
    "digest": HUELLA,
    "stage": "staging",
    "signature": SERVICE_SIG,
    "approval": {"approved": True, "by": "jefatura-atencion", "digest": HUELLA},
}
OTRO_TIPO = {**SERVICE_SIG, "input": {"espera_h": "str", "area": "str"}}
OTRA_SALIDA = {**SERVICE_SIG, "output": {"clase": "str"}}
CASOS = {
    "lista": BASE,
    "otro_tipo": {**BASE, "signature": OTRO_TIPO},
    "otra_salida": {**BASE, "signature": OTRA_SALIDA},
    "en_production": {**BASE, "stage": "production"},
    "archivada": {**BASE, "stage": "archived"},
    "rechazada": {**BASE, "approval": {**BASE["approval"], "approved": False}},
    "aprobacion_ajena": {**BASE, "approval": {**BASE["approval"], "digest": OTRA}},
}

for nombre, record in CASOS.items():
    print("S47-T2-A", nombre, estado(record))
`,
          output: `S47-T2-A lista PASS
S47-T2-A otro_tipo DENY_MODEL_PROMOTION
S47-T2-A otra_salida DENY_MODEL_PROMOTION
S47-T2-A en_production DENY_MODEL_PROMOTION
S47-T2-A archivada DENY_MODEL_PROMOTION
S47-T2-A rechazada DENY_MODEL_PROMOTION
S47-T2-A aprobacion_ajena REQUEST_MODEL_APPROVAL`,
        },
      },
      {
        id: "S47-T2-A-E2",
        subtopicId: "S47-T2-A",
        kind: "independent",
        title: "Tres rutas de promote (PASS / DENY / MISSING)",
        preamble:
          "- **Contexto:** a la jefatura le llegan versiones sin aprobación. Algunas además tienen una firma que el servicio no acepta.\n- **Meta:** implementar `assess` para no pedir una aprobación que no serviría.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no conviertas una aprobación ausente en un rechazo, ni al revés.",
        instruction:
          "S47-T2-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Una firma distinta o una etapa que no sea `staging` da `DENY_MODEL_PROMOTION`.\n2. Sin aprobación, o con la de otro digest, devuelve `MISSING:approval`.\n3. Con la aprobación de este digest, su valor decide entre `PASS` y `DENY_MODEL_PROMOTION`.",
        hint: "Hay tres respuestas posibles de una persona: sí, no y todavía nada.",
        hints: [
          "`record.get(\"approval\")` da `None` tanto si la clave falta como si está vacía.",
          "`rechazada` tiene `approved: False` para este digest: alguien ya contestó.",
        ],
        edgeCases: [
          "Un rechazo explícito.",
          "Una aprobación ausente, vacía o de otro archivo, con la misma respuesta.",
          "Una firma distinta que tampoco tiene aprobación.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `DENY_MODEL_PROMOTION`, `MISSING:approval`.",
        feedback:
          "El starter juntaba el rechazo con la ausencia: a quien ya dijo que no se le pedía firmar otra vez. También pedía la firma de versiones que el servicio no puede usar.",
        retrospective:
          "`MISSING:approval` manda la versión a una persona; `DENY` la devuelve a quien la entrenó. Pregunta: ¿qué haría la jefatura con una versión de firma incompatible? Perder tiempo, porque aprobada o no, el servicio no la puede llamar. En E3 leerás un historial de revisiones.",
        starterCode: {
          language: 'python',
          title: "s47-t2-a-e2.py",
          code: `SERVICE_SIG = {
    "input": {"espera_h": "float", "area": "str"},
    "output": {"prioridad": "float"},
}
HUELLA, OTRA = "sha256:" + "a1" * 32, "sha256:" + "b2" * 32

# CASO-TAC-047 · Tres rutas de promote (PASS / DENY / MISSING)
# DEFECT: trata el rechazo como si nadie hubiera contestado
def assess(record: dict) -> str:
    aprobacion = record.get("approval") or {"approved": False}
    if not aprobacion["approved"]:
        return "MISSING:approval"
    listo = record["signature"] == SERVICE_SIG and record["stage"] == "staging"
    return "PASS" if listo else "DENY_MODEL_PROMOTION"

BASE = {
    "case_id": "CASO-TAC-047-2A",
    "digest": HUELLA,
    "stage": "staging",
    "signature": SERVICE_SIG,
    "approval": {"approved": True, "by": "jefatura-atencion", "digest": HUELLA},
}
OTRO_TIPO = {**SERVICE_SIG, "input": {"espera_h": "str", "area": "str"}}
CASOS = {
    "lista": BASE,
    "rechazada": {**BASE, "approval": {**BASE["approval"], "approved": False}},
    "sin_respuesta": {**BASE, "approval": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "approval"},
    "aprobacion_ajena": {**BASE, "approval": {**BASE["approval"], "digest": OTRA}},
    "otra_firma": {**BASE, "signature": OTRO_TIPO},
    "otra_firma_sin_respuesta": {**BASE, "signature": OTRO_TIPO, "approval": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t2-a-e2.py",
          code: `SERVICE_SIG = {
    "input": {"espera_h": "float", "area": "str"},
    "output": {"prioridad": "float"},
}
HUELLA, OTRA = "sha256:" + "a1" * 32, "sha256:" + "b2" * 32

def assess(record: dict) -> str:
    meets_contract = record["signature"] == SERVICE_SIG and record["stage"] == "staging"
    if not meets_contract:
        return "DENY_MODEL_PROMOTION"
    aprobacion = record.get("approval")
    if aprobacion is None or aprobacion["digest"] != record["digest"]:
        return "MISSING:approval"
    return "PASS" if aprobacion["approved"] else "DENY_MODEL_PROMOTION"

BASE = {
    "case_id": "CASO-TAC-047-2A",
    "digest": HUELLA,
    "stage": "staging",
    "signature": SERVICE_SIG,
    "approval": {"approved": True, "by": "jefatura-atencion", "digest": HUELLA},
}
OTRO_TIPO = {**SERVICE_SIG, "input": {"espera_h": "str", "area": "str"}}
CASOS = {
    "lista": BASE,
    "rechazada": {**BASE, "approval": {**BASE["approval"], "approved": False}},
    "sin_respuesta": {**BASE, "approval": None},
    "sin_clave": {k: v for k, v in BASE.items() if k != "approval"},
    "aprobacion_ajena": {**BASE, "approval": {**BASE["approval"], "digest": OTRA}},
    "otra_firma": {**BASE, "signature": OTRO_TIPO},
    "otra_firma_sin_respuesta": {**BASE, "signature": OTRO_TIPO, "approval": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `lista PASS
rechazada DENY_MODEL_PROMOTION
sin_respuesta MISSING:approval
sin_clave MISSING:approval
aprobacion_ajena MISSING:approval
otra_firma DENY_MODEL_PROMOTION
otra_firma_sin_respuesta DENY_MODEL_PROMOTION`,
        },
      },
      {
        id: "S47-T2-A-E3",
        subtopicId: "S47-T2-A",
        kind: "transfer",
        title: "Decide promote: CONTINUE o REQUEST",
        preamble:
          "- **Contexto:** el registro guarda un historial de revisiones en orden de fecha, la más antigua primero. Una versión puede tener varias, y el historial mezcla las de todos los archivos.\n- **Meta:** escribir `decide` a partir del historial: seguir, rechazar o pedir la aprobación.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies el historial; la firma ya está comprobada en este ejercicio.",
        instruction:
          "S47-T2-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si la versión no está en `staging`, `DENY_MODEL_PROMOTION`.\n2. Quédate con las revisiones cuyo digest es el de la versión.\n3. Si no hay ninguna, `REQUEST_MODEL_APPROVAL`.\n4. Si las hay, decide la más reciente.",
        hint: "Filtra primero por digest y después toma el último elemento de la lista filtrada.",
        hints: [
          "`[r for r in historial if r[\"digest\"] == record[\"digest\"]]` conserva el orden.",
          "La última línea del historial puede ser de otra versión. Filtrar después de tomarla llega tarde.",
        ],
        edgeCases: [
          "Una versión aprobada y luego rechazada, y el caso contrario.",
          "Un historial cuya última línea es de otro archivo.",
          "Una versión aprobada que ya está en `production`.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `DENY_MODEL_PROMOTION`, `REQUEST_MODEL_APPROVAL`.",
        feedback:
          "Al starter le bastaba encontrar una aprobación en cualquier parte del historial, de este archivo o de otro. Un rechazo posterior quedaba sin efecto.",
        retrospective:
          "Un historial se lee filtrando por la clave y respetando el orden. Pregunta: ¿por qué conservar la revisión que quedó sin efecto? Porque explica qué se corrigió entre las dos. En T2-B comprobarás que el archivo es el que se aprobó.",
        starterCode: {
          language: 'python',
          title: "s47-t2-a-e3.py",
          code: `# CASO-TAC-047 · Decide promote: CONTINUE o REQUEST
# DEFECT: acepta cualquier aprobación del historial, sea de quien sea
def decide(record: dict) -> str:
    aprobada = any(r["decision"] == "approved" for r in record["historial"])
    return "CONTINUE" if aprobada else "REQUEST_MODEL_APPROVAL"

SI, NO = {"digest": "a1", "decision": "approved"}, {"digest": "a1", "decision": "rejected"}
AJENA_SI, AJENA_NO = {**SI, "digest": "b2"}, {**NO, "digest": "b2"}
BASE = {"case_id": "CASO-TAC-047-2A", "digest": "a1", "stage": "staging", "historial": [SI]}
CASOS = {
    "aprobada": BASE,
    "corregida_y_aprobada": {**BASE, "historial": [NO, SI]},
    "aprobada_y_rechazada": {**BASE, "historial": [SI, NO]},
    "ultima_linea_ajena": {**BASE, "historial": [SI, AJENA_NO]},
    "solo_revisiones_ajenas": {**BASE, "historial": [AJENA_SI]},
    "sin_historial": {**BASE, "historial": []},
    "ya_en_production": {**BASE, "stage": "production"},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t2-a-e3.py",
          code: `def decide(record: dict) -> str:
    if record["stage"] != "staging":
        return "DENY_MODEL_PROMOTION"
    propias = [r for r in record["historial"] if r["digest"] == record["digest"]]
    if not propias:
        return "REQUEST_MODEL_APPROVAL"
    meets_contract = propias[-1]["decision"] == "approved"
    return "CONTINUE" if meets_contract else "DENY_MODEL_PROMOTION"

SI, NO = {"digest": "a1", "decision": "approved"}, {"digest": "a1", "decision": "rejected"}
AJENA_SI, AJENA_NO = {**SI, "digest": "b2"}, {**NO, "digest": "b2"}
BASE = {"case_id": "CASO-TAC-047-2A", "digest": "a1", "stage": "staging", "historial": [SI]}
CASOS = {
    "aprobada": BASE,
    "corregida_y_aprobada": {**BASE, "historial": [NO, SI]},
    "aprobada_y_rechazada": {**BASE, "historial": [SI, NO]},
    "ultima_linea_ajena": {**BASE, "historial": [SI, AJENA_NO]},
    "solo_revisiones_ajenas": {**BASE, "historial": [AJENA_SI]},
    "sin_historial": {**BASE, "historial": []},
    "ya_en_production": {**BASE, "stage": "production"},
}

for nombre, record in CASOS.items():
    print(nombre, decide(record))
`,
          output: `aprobada CONTINUE
corregida_y_aprobada CONTINUE
aprobada_y_rechazada DENY_MODEL_PROMOTION
ultima_linea_ajena CONTINUE
solo_revisiones_ajenas REQUEST_MODEL_APPROVAL
sin_historial REQUEST_MODEL_APPROVAL
ya_en_production DENY_MODEL_PROMOTION`,
        },
      },
      {
        id: "S47-T2-B-E1",
        subtopicId: "S47-T2-B",
        kind: "guided",
        title: "Digest, features alineadas y card completa",
        preamble:
          "- **Contexto:** en `CASO-TAC-047-2B`, el servicio recibe el archivo del modelo, el digest aprobado, dos versiones de features y la ficha.\n- **Meta:** reparar `estado` para que calcule la huella del archivo y lea el texto de cada sección.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; `huella` ya está completa.",
        instruction:
          "S47-T2-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Calcula la huella de `archivo` y compárala con `digest`.\n2. Compara la versión de features del entrenamiento con la del servicio.\n3. Si una de las dos difiere, devuelve `REJECT_MODEL_ARTIFACT`.\n4. Si alguna sección de `SECCIONES` falta o está en blanco, devuelve `COMPLETE_MODEL_CARD`.",
        hint: "Contar cuatro secciones no dice cuáles son ni si tienen texto.",
        hints: [
          "`huella(record[\"archivo\"]) == record[\"digest\"]` detecta un cambio de un solo byte.",
          "`card.get(seccion, \"\").strip()` queda vacío si la sección falta o solo tiene espacios.",
        ],
        edgeCases: [
          "Un archivo modificado que conserva el digest aprobado.",
          "Un digest de adorno, `sha256:modelo`.",
          "Una ficha con cuatro secciones donde una sobra y otra falta, y una sección en blanco.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REJECT_MODEL_ARTIFACT`, `COMPLETE_MODEL_CARD`.",
        feedback:
          "El starter aprobaba el archivo modificado porque su digest tenía buen aspecto, y contaba secciones sin leerlas. Un digest solo protege si alguien vuelve a calcularlo sobre el archivo que se va a cargar.",
        retrospective:
          "Un archivo equivocado se rechaza y una ficha incompleta se termina de escribir. Pregunta: ¿puede el código saber si los límites de la ficha son ciertos? No, solo comprueba que alguien los escribió. En E2 dirás qué secciones faltan.",
        starterCode: {
          language: 'python',
          title: "s47-t2-b-e1.py",
          code: `import hashlib

SECCIONES = ("uso", "limites", "metricas", "riesgos")

def huella(contenido: bytes) -> str:
    return "sha256:" + hashlib.sha256(contenido).hexdigest()

# CASO-TAC-047 · Digest, features alineadas y card completa
# DEFECT: mira el aspecto del digest y cuenta las secciones de la ficha
def estado(record: dict) -> str:
    mismo_archivo = record["digest"].startswith("sha256:")
    meets_contract = mismo_archivo and record["feature_version"] == record["serving_feature_version"]
    if not meets_contract:
        return "REJECT_MODEL_ARTIFACT"
    return "PASS" if len(record["card"]) >= 4 else "COMPLETE_MODEL_CARD"

MODELO = b"pesos del modelo 1.2.0"
CARD = {
    "uso": "ordenar solicitudes",
    "limites": "solo la mesa de Tacna",
    "metricas": "0.82 en holdout-v1",
    "riesgos": "pocos datos de zonas rurales",
}
BASE = {
    "case_id": "CASO-TAC-047-2B",
    "archivo": MODELO,
    "digest": huella(MODELO),
    "feature_version": "features-v3",
    "serving_feature_version": "features-v3",
    "card": CARD,
}
CASOS = {
    "listo": BASE,
    "archivo_modificado": {**BASE, "archivo": MODELO + b" "},
    "digest_de_adorno": {**BASE, "digest": "sha256:modelo"},
    "otras_features": {**BASE, "serving_feature_version": "features-v2"},
    "seccion_en_blanco": {**BASE, "card": {**CARD, "riesgos": "  "}},
    "una_sobra_y_otra_falta": {
        **BASE, "card": {"autor": "datos", **{k: v for k, v in CARD.items() if k != "riesgos"}}
    },
}

for nombre, record in CASOS.items():
    print("S47-T2-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t2-b-e1.py",
          code: `import hashlib

SECCIONES = ("uso", "limites", "metricas", "riesgos")

def huella(contenido: bytes) -> str:
    return "sha256:" + hashlib.sha256(contenido).hexdigest()

def estado(record: dict) -> str:
    mismo_archivo = huella(record["archivo"]) == record["digest"]
    meets_contract = mismo_archivo and record["feature_version"] == record["serving_feature_version"]
    if not meets_contract:
        return "REJECT_MODEL_ARTIFACT"
    completa = all(record["card"].get(s, "").strip() for s in SECCIONES)
    return "PASS" if completa else "COMPLETE_MODEL_CARD"

MODELO = b"pesos del modelo 1.2.0"
CARD = {
    "uso": "ordenar solicitudes",
    "limites": "solo la mesa de Tacna",
    "metricas": "0.82 en holdout-v1",
    "riesgos": "pocos datos de zonas rurales",
}
BASE = {
    "case_id": "CASO-TAC-047-2B",
    "archivo": MODELO,
    "digest": huella(MODELO),
    "feature_version": "features-v3",
    "serving_feature_version": "features-v3",
    "card": CARD,
}
CASOS = {
    "listo": BASE,
    "archivo_modificado": {**BASE, "archivo": MODELO + b" "},
    "digest_de_adorno": {**BASE, "digest": "sha256:modelo"},
    "otras_features": {**BASE, "serving_feature_version": "features-v2"},
    "seccion_en_blanco": {**BASE, "card": {**CARD, "riesgos": "  "}},
    "una_sobra_y_otra_falta": {
        **BASE, "card": {"autor": "datos", **{k: v for k, v in CARD.items() if k != "riesgos"}}
    },
}

for nombre, record in CASOS.items():
    print("S47-T2-B", nombre, estado(record))
`,
          output: `S47-T2-B listo PASS
S47-T2-B archivo_modificado REJECT_MODEL_ARTIFACT
S47-T2-B digest_de_adorno REJECT_MODEL_ARTIFACT
S47-T2-B otras_features REJECT_MODEL_ARTIFACT
S47-T2-B seccion_en_blanco COMPLETE_MODEL_CARD
S47-T2-B una_sobra_y_otra_falta COMPLETE_MODEL_CARD`,
        },
      },
      {
        id: "S47-T2-B-E2",
        subtopicId: "S47-T2-B",
        kind: "independent",
        title: "Tres rutas de artefacto (PASS / REJECT / MISSING)",
        preamble:
          "- **Contexto:** quien escribe la ficha recibe solo un aviso de «incompleta» y tiene que adivinar qué falta.\n- **Meta:** implementar `assess` para que nombre las secciones pendientes, separadas por comas.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no rellenes secciones; una sección adicional no molesta.",
        instruction:
          "S47-T2-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Un archivo o unas features que no coinciden dan `REJECT_MODEL_ARTIFACT`.\n2. Si no hay ficha, devuelve `MISSING:card`.\n3. Si faltan secciones, devuelve `MISSING:` y sus nombres en el orden de `SECCIONES`.\n4. Con todo completo, `PASS`.",
        hint: "Recorre `SECCIONES`, no la ficha: lo que falta no aparece en la ficha.",
        hints: [
          "`\",\".join(lista)` une los nombres con comas y sin espacios.",
          "`not record.get(\"card\")` cubre la ficha ausente, `None` y el diccionario vacío.",
        ],
        edgeCases: [
          "Una ficha vacía y una que no existe, con la misma respuesta.",
          "Dos secciones pendientes, una ausente y otra en blanco.",
          "Un archivo modificado que tampoco tiene ficha.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `MISSING:limites,riesgos`, `MISSING:card`, `REJECT_MODEL_ARTIFACT`.",
        feedback:
          "El starter se quedaba en la primera sección pendiente, así que la persona corregía una, volvía a enviar y recibía la siguiente. También pedía la ficha de un archivo que no se iba a servir.",
        retrospective:
          "Un aviso útil lista todo lo que falta de una vez. Pregunta: ¿por qué el rechazo va antes que la ficha? Porque nadie debería documentar un archivo que se va a descartar. En E3 leerás la ficha de un archivo Markdown.",
        starterCode: {
          language: 'python',
          title: "s47-t2-b-e2.py",
          code: `import hashlib

SECCIONES = ("uso", "limites", "metricas", "riesgos")

def huella(contenido: bytes) -> str:
    return "sha256:" + hashlib.sha256(contenido).hexdigest()

# CASO-TAC-047 · Tres rutas de artefacto (PASS / REJECT / MISSING)
# DEFECT: avisa de una sección cada vez y pide la ficha antes de mirar el archivo
def assess(record: dict) -> str:
    card = record.get("card") or {}
    for seccion in SECCIONES:
        if not card.get(seccion):
            return f"MISSING:{seccion}"
    mismo = huella(record["archivo"]) == record["digest"]
    listo = mismo and record["feature_version"] == record["serving_feature_version"]
    return "PASS" if listo else "REJECT_MODEL_ARTIFACT"

MODELO = b"pesos del modelo 1.2.0"
CARD = {
    "uso": "ordenar solicitudes",
    "limites": "solo la mesa de Tacna",
    "metricas": "0.82 en holdout-v1",
    "riesgos": "pocos datos de zonas rurales",
}
BASE = {
    "case_id": "CASO-TAC-047-2B",
    "archivo": MODELO,
    "digest": huella(MODELO),
    "feature_version": "features-v3",
    "serving_feature_version": "features-v3",
    "card": CARD,
}
CASOS = {
    "listo": BASE,
    "seccion_adicional": {**BASE, "card": {**CARD, "autor": "datos"}},
    "a_medias": {**BASE, "card": {"uso": CARD["uso"], "limites": " ", "metricas": CARD["metricas"]}},
    "ficha_vacia": {**BASE, "card": {}},
    "sin_clave": {k: v for k, v in BASE.items() if k != "card"},
    "otras_features": {**BASE, "serving_feature_version": "features-v2"},
    "modificado_y_sin_ficha": {**BASE, "archivo": MODELO + b" ", "card": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t2-b-e2.py",
          code: `import hashlib

SECCIONES = ("uso", "limites", "metricas", "riesgos")

def huella(contenido: bytes) -> str:
    return "sha256:" + hashlib.sha256(contenido).hexdigest()

def assess(record: dict) -> str:
    mismo = huella(record["archivo"]) == record["digest"]
    if not mismo or record["feature_version"] != record["serving_feature_version"]:
        return "REJECT_MODEL_ARTIFACT"
    if not record.get("card"):
        return "MISSING:card"
    faltan = [s for s in SECCIONES if not record["card"].get(s, "").strip()]
    meets_contract = not faltan
    return "PASS" if meets_contract else "MISSING:" + ",".join(faltan)

MODELO = b"pesos del modelo 1.2.0"
CARD = {
    "uso": "ordenar solicitudes",
    "limites": "solo la mesa de Tacna",
    "metricas": "0.82 en holdout-v1",
    "riesgos": "pocos datos de zonas rurales",
}
BASE = {
    "case_id": "CASO-TAC-047-2B",
    "archivo": MODELO,
    "digest": huella(MODELO),
    "feature_version": "features-v3",
    "serving_feature_version": "features-v3",
    "card": CARD,
}
CASOS = {
    "listo": BASE,
    "seccion_adicional": {**BASE, "card": {**CARD, "autor": "datos"}},
    "a_medias": {**BASE, "card": {"uso": CARD["uso"], "limites": " ", "metricas": CARD["metricas"]}},
    "ficha_vacia": {**BASE, "card": {}},
    "sin_clave": {k: v for k, v in BASE.items() if k != "card"},
    "otras_features": {**BASE, "serving_feature_version": "features-v2"},
    "modificado_y_sin_ficha": {**BASE, "archivo": MODELO + b" ", "card": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `listo PASS
seccion_adicional PASS
a_medias MISSING:limites,riesgos
ficha_vacia MISSING:card
sin_clave MISSING:card
otras_features REJECT_MODEL_ARTIFACT
modificado_y_sin_ficha REJECT_MODEL_ARTIFACT`,
        },
      },
      {
        id: "S47-T2-B-E3",
        subtopicId: "S47-T2-B",
        kind: "transfer",
        title: "Decide artefacto: CONTINUE o COMPLETE",
        preamble:
          "- **Contexto:** el modelo llega como una carpeta con tres archivos: los pesos, un `modelo.sha256` con el formato que escribe `sha256sum` y la ficha en Markdown.\n- **Meta:** escribir `decide`: comprobar la huella y leer las secciones de la ficha.\n- **Éxito:** las 5 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los archivos; `secciones` ya está completa.",
        instruction:
          "S47-T2-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. `modelo.sha256` contiene la huella, dos espacios y el nombre del archivo. Quédate con la huella.\n2. Si no coincide con los pesos, `REJECT_MODEL_ARTIFACT`.\n3. Si no hay `card.md`, o una sección exigida no tiene texto, `COMPLETE_MODEL_CARD`.\n4. Si todo está bien, `CONTINUE`.",
        hint: "`texto.split()[0]` da la primera palabra de una línea.",
        hints: [
          "Que la palabra «riesgos» aparezca en un párrafo no significa que exista la sección.",
          "`secciones(texto)` devuelve un diccionario con el texto de cada título `## `.",
        ],
        edgeCases: [
          "Una ficha que menciona los riesgos dentro de otra sección.",
          "Un título sin texto debajo.",
          "Una carpeta sin ficha y otra con los pesos cambiados.",
        ],
        tests: "Imprime 5 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `REJECT_MODEL_ARTIFACT`, `COMPLETE_MODEL_CARD`.",
        feedback:
          "El starter buscaba palabras sueltas en la ficha, y la frase «no evaluamos riesgos» contaba como una sección de riesgos. Leer la estructura del documento evita ese error.",
        retrospective:
          "El formato cambió y las reglas son las mismas de E1. Pregunta: ¿por qué la huella viaja en un archivo aparte? Porque así se puede comparar con la que quedó en la aprobación. En T3 compararás los valores de las features.",
        starterCode: {
          language: 'python',
          title: "s47-t2-b-e3.py",
          code: `import hashlib

EXIGIDAS = ("uso", "limites", "metricas", "riesgos")

def secciones(texto: str) -> dict:
    """Texto que hay debajo de cada título «## » de un Markdown."""
    leidas, titulo = {}, None
    for linea in texto.splitlines():
        if linea.startswith("## "):
            titulo = linea[3:].strip()
            leidas[titulo] = ""
        elif titulo:
            leidas[titulo] += linea.strip()
    return leidas

# CASO-TAC-047 · Decide artefacto: CONTINUE o COMPLETE
# DEFECT: busca palabras en la ficha en lugar de leer sus secciones
def decide(carpeta: dict) -> str:
    texto = carpeta.get("card.md", "").lower()
    if all(palabra in texto for palabra in EXIGIDAS):
        return "CONTINUE"
    return "COMPLETE_MODEL_CARD"

PESOS = b"pesos del modelo 1.2.0"
CARD = """# Ficha del modelo (CASO-TAC-047-2B)
## uso
Ordenar solicitudes para revisión humana.
## limites
Solo la mesa de atención de Tacna.
## metricas
precision@50 de 0.82 en holdout-v1.
## riesgos
Pocos datos de zonas rurales.
"""
BASE = {
    "modelo.bin": PESOS,
    "modelo.sha256": hashlib.sha256(PESOS).hexdigest() + "  modelo.bin\\n",
    "card.md": CARD,
}
CASOS = {
    "lista": BASE,
    "pesos_cambiados": {**BASE, "modelo.bin": b"otros pesos"},
    "riesgos_en_un_parrafo": {**BASE, "card.md": CARD.split("## riesgos")[0] + "No evaluamos riesgos.\\n"},
    "titulo_sin_texto": {**BASE, "card.md": CARD.split("Pocos datos")[0]},
    "sin_ficha": {k: v for k, v in BASE.items() if k != "card.md"},
}

for nombre, carpeta in CASOS.items():
    print(nombre, decide(carpeta))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t2-b-e3.py",
          code: `import hashlib

EXIGIDAS = ("uso", "limites", "metricas", "riesgos")

def secciones(texto: str) -> dict:
    """Texto que hay debajo de cada título «## » de un Markdown."""
    leidas, titulo = {}, None
    for linea in texto.splitlines():
        if linea.startswith("## "):
            titulo = linea[3:].strip()
            leidas[titulo] = ""
        elif titulo:
            leidas[titulo] += linea.strip()
    return leidas

def decide(carpeta: dict) -> str:
    anotada = carpeta["modelo.sha256"].split()[0]
    if hashlib.sha256(carpeta["modelo.bin"]).hexdigest() != anotada:
        return "REJECT_MODEL_ARTIFACT"
    leidas = secciones(carpeta.get("card.md", ""))
    meets_contract = all(leidas.get(titulo) for titulo in EXIGIDAS)
    return "CONTINUE" if meets_contract else "COMPLETE_MODEL_CARD"

PESOS = b"pesos del modelo 1.2.0"
CARD = """# Ficha del modelo (CASO-TAC-047-2B)
## uso
Ordenar solicitudes para revisión humana.
## limites
Solo la mesa de atención de Tacna.
## metricas
precision@50 de 0.82 en holdout-v1.
## riesgos
Pocos datos de zonas rurales.
"""
BASE = {
    "modelo.bin": PESOS,
    "modelo.sha256": hashlib.sha256(PESOS).hexdigest() + "  modelo.bin\\n",
    "card.md": CARD,
}
CASOS = {
    "lista": BASE,
    "pesos_cambiados": {**BASE, "modelo.bin": b"otros pesos"},
    "riesgos_en_un_parrafo": {**BASE, "card.md": CARD.split("## riesgos")[0] + "No evaluamos riesgos.\\n"},
    "titulo_sin_texto": {**BASE, "card.md": CARD.split("Pocos datos")[0]},
    "sin_ficha": {k: v for k, v in BASE.items() if k != "card.md"},
}

for nombre, carpeta in CASOS.items():
    print(nombre, decide(carpeta))
`,
          output: `lista CONTINUE
pesos_cambiados REJECT_MODEL_ARTIFACT
riesgos_en_un_parrafo COMPLETE_MODEL_CARD
titulo_sin_texto COMPLETE_MODEL_CARD
sin_ficha COMPLETE_MODEL_CARD`,
        },
      },
      {
        id: "S47-T3-A-E1",
        subtopicId: "S47-T3-A",
        kind: "guided",
        title: "Paridad batch/online sin leakage",
        preamble:
          "- **Contexto:** en `CASO-TAC-047-3A`, el mismo caso pasa por la ruta por lotes y por la ruta en línea. Cada feature trae la hora de su dato.\n- **Meta:** reparar `estado` para que compare los dos vectores completos y revise horas y pruebas.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no redondees los valores a mano; no cambies los casos.",
        instruction:
          "S47-T3-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Los dos vectores deben tener el mismo largo.\n2. Compara cada par con `math.isclose(x, y, abs_tol=1e-9)`.\n3. La hora de cada dato debe ser anterior a `decision_time`; el mismo instante ya es leakage.\n4. Todas las pruebas deben haber pasado. Si algo falla, `DISABLE_INCONSISTENT_SERVING`.",
        hint: "`zip` se detiene en la lista más corta y no avisa de lo que sobra.",
        hints: [
          "`0.1 + 0.2 == 0.3` es `False`, y la diferencia está en el último decimal.",
          "`all(...)` aplicado a `contract_tests.values()` detecta una sola prueba fallida.",
        ],
        edgeCases: [
          "Dos valores que difieren solo por redondeo.",
          "Un vector al que le falta una feature.",
          "Un dato registrado en el instante de la decisión.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `DISABLE_INCONSISTENT_SERVING`.",
        feedback:
          "El starter apagaba el servicio por un redondeo y lo dejaba encendido cuando una ruta olvidaba una feature. Comparar el largo primero evita que `zip` esconda la diferencia.",
        retrospective:
          "La paridad compara valores y el control de horas protege del futuro; hacen falta los dos. Pregunta: ¿qué pasa si ambas rutas usan el mismo dato posterior? Coinciden, y solo la hora lo descubre. En E2 faltarán las pruebas.",
        starterCode: {
          language: 'python',
          title: "s47-t3-a-e1.py",
          code: `import math

# CASO-TAC-047 · Paridad batch/online sin leakage
# DEFECT: compara con ==, corta en la lista más corta y acepta el instante de la decisión
def estado(record: dict) -> str:
    lotes, linea = record["batch_features"], record["online_features"]
    mismos_valores = all(x == y for x, y in zip(lotes, linea))
    sin_leakage = max(record["feature_times"]) <= record["decision_time"]
    meets_contract = mismos_valores and sin_leakage and any(record["contract_tests"].values())
    return "PASS" if meets_contract else "DISABLE_INCONSISTENT_SERVING"

BASE = {
    "case_id": "CASO-TAC-047-3A",
    "batch_features": [0.25, 0.3],
    "online_features": [0.25, 0.3],
    "feature_times": [80, 95],
    "decision_time": 100,
    "contract_tests": {"vacios": True, "unidades": True, "fechas": True},
}
CASOS = {
    "iguales": BASE,
    "solo_redondeo": {**BASE, "batch_features": [0.25, 0.1 + 0.2]},
    "otra_unidad": {**BASE, "online_features": [0.5, 0.3]},
    "falta_una_feature": {**BASE, "online_features": [0.25]},
    "dato_en_el_instante": {**BASE, "feature_times": [80, 100]},
    "dato_posterior": {**BASE, "feature_times": [80, 130]},
    "prueba_fallida": {**BASE, "contract_tests": {"vacios": True, "unidades": False, "fechas": True}},
}

for nombre, record in CASOS.items():
    print("S47-T3-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t3-a-e1.py",
          code: `import math

def estado(record: dict) -> str:
    lotes, linea = record["batch_features"], record["online_features"]
    mismos_valores = len(lotes) == len(linea) and all(
        math.isclose(x, y, abs_tol=1e-9) for x, y in zip(lotes, linea)
    )
    sin_leakage = max(record["feature_times"]) < record["decision_time"]
    meets_contract = mismos_valores and sin_leakage and all(record["contract_tests"].values())
    return "PASS" if meets_contract else "DISABLE_INCONSISTENT_SERVING"

BASE = {
    "case_id": "CASO-TAC-047-3A",
    "batch_features": [0.25, 0.3],
    "online_features": [0.25, 0.3],
    "feature_times": [80, 95],
    "decision_time": 100,
    "contract_tests": {"vacios": True, "unidades": True, "fechas": True},
}
CASOS = {
    "iguales": BASE,
    "solo_redondeo": {**BASE, "batch_features": [0.25, 0.1 + 0.2]},
    "otra_unidad": {**BASE, "online_features": [0.5, 0.3]},
    "falta_una_feature": {**BASE, "online_features": [0.25]},
    "dato_en_el_instante": {**BASE, "feature_times": [80, 100]},
    "dato_posterior": {**BASE, "feature_times": [80, 130]},
    "prueba_fallida": {**BASE, "contract_tests": {"vacios": True, "unidades": False, "fechas": True}},
}

for nombre, record in CASOS.items():
    print("S47-T3-A", nombre, estado(record))
`,
          output: `S47-T3-A iguales PASS
S47-T3-A solo_redondeo PASS
S47-T3-A otra_unidad DISABLE_INCONSISTENT_SERVING
S47-T3-A falta_una_feature DISABLE_INCONSISTENT_SERVING
S47-T3-A dato_en_el_instante DISABLE_INCONSISTENT_SERVING
S47-T3-A dato_posterior DISABLE_INCONSISTENT_SERVING
S47-T3-A prueba_fallida DISABLE_INCONSISTENT_SERVING`,
        },
      },
      {
        id: "S47-T3-A-E2",
        subtopicId: "S47-T3-A",
        kind: "independent",
        title: "Tres rutas de features (PASS / DISABLE / MISSING)",
        preamble:
          "- **Contexto:** algunas entregas llegan sin resultados de las pruebas de contrato, o con una prueba que nadie ejecutó.\n- **Meta:** implementar `assess` para distinguir una diferencia real de una prueba pendiente.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no supongas que una prueba ausente pasó; no cambies `PRUEBAS`.",
        instruction:
          "S47-T3-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Vectores distintos, o leakage por un dato que no es anterior a la decisión, dan `DISABLE_INCONSISTENT_SERVING`.\n2. Una prueba fallida también.\n3. Si falta alguna de `PRUEBAS`, devuelve `MISSING:contract_tests`.\n4. Con todo ejecutado y aprobado, `PASS`.",
        hint: "`all([])` es `True`: cero pruebas ejecutadas parecen cero problemas.",
        hints: [
          "`PRUEBAS <= pruebas.keys()` comprueba que estén todas.",
          "Mira primero si alguna falló. Que además falte otra no cambia esa respuesta.",
        ],
        edgeCases: [
          "Un diccionario de pruebas vacío y uno ausente.",
          "Una prueba de las tres sin ejecutar.",
          "Vectores distintos sin pruebas ejecutadas.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `DISABLE_INCONSISTENT_SERVING`, `MISSING:contract_tests`.",
        feedback:
          "Con cero pruebas, el starter respondía `PASS`. Es el mismo error que aprobar un examen porque nadie marcó respuestas malas.",
        retrospective:
          "Un control ausente no es un control superado. Pregunta: ¿por qué no pedir las pruebas cuando los vectores ya difieren? Porque el servicio debe detenerse ahora; las pruebas ayudarán después a encontrar la causa. En E3 compararás dos registros.",
        starterCode: {
          language: 'python',
          title: "s47-t3-a-e2.py",
          code: `import math

PRUEBAS = {"vacios", "unidades", "fechas"}

def mismo_vector(record: dict) -> bool:
    a, b = record["batch_features"], record["online_features"]
    return len(a) == len(b) and all(math.isclose(x, y, abs_tol=1e-9) for x, y in zip(a, b))

# CASO-TAC-047 · Tres rutas de features (PASS / DISABLE / MISSING)
# DEFECT: aprueba cuando nadie ejecutó las pruebas
def assess(record: dict) -> str:
    pruebas = record.get("contract_tests") or {}
    if not all(pruebas.values()):
        return "DISABLE_INCONSISTENT_SERVING"
    return "PASS" if mismo_vector(record) else "DISABLE_INCONSISTENT_SERVING"

BASE = {
    "case_id": "CASO-TAC-047-3A",
    "batch_features": [0.25, 0.3],
    "online_features": [0.25, 0.3],
    "feature_times": [80, 95],
    "decision_time": 100,
    "contract_tests": {"vacios": True, "unidades": True, "fechas": True},
}
CASOS = {
    "todo_probado": BASE,
    "prueba_fallida": {**BASE, "contract_tests": {"vacios": True, "unidades": False, "fechas": True}},
    "falta_una_prueba": {**BASE, "contract_tests": {"vacios": True, "fechas": True}},
    "sin_pruebas": {**BASE, "contract_tests": {}},
    "sin_clave": {k: v for k, v in BASE.items() if k != "contract_tests"},
    "dato_en_el_instante": {**BASE, "feature_times": [80, 100]},
    "distintos_y_sin_pruebas": {**BASE, "online_features": [0.5, 0.3], "contract_tests": {}},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t3-a-e2.py",
          code: `import math

PRUEBAS = {"vacios", "unidades", "fechas"}

def mismo_vector(record: dict) -> bool:
    a, b = record["batch_features"], record["online_features"]
    return len(a) == len(b) and all(math.isclose(x, y, abs_tol=1e-9) for x, y in zip(a, b))

def assess(record: dict) -> str:
    pruebas = record.get("contract_tests") or {}
    sin_leakage = max(record["feature_times"]) < record["decision_time"]
    if not mismo_vector(record) or not sin_leakage or not all(pruebas.values()):
        return "DISABLE_INCONSISTENT_SERVING"
    meets_contract = PRUEBAS <= pruebas.keys()
    return "PASS" if meets_contract else "MISSING:contract_tests"

BASE = {
    "case_id": "CASO-TAC-047-3A",
    "batch_features": [0.25, 0.3],
    "online_features": [0.25, 0.3],
    "feature_times": [80, 95],
    "decision_time": 100,
    "contract_tests": {"vacios": True, "unidades": True, "fechas": True},
}
CASOS = {
    "todo_probado": BASE,
    "prueba_fallida": {**BASE, "contract_tests": {"vacios": True, "unidades": False, "fechas": True}},
    "falta_una_prueba": {**BASE, "contract_tests": {"vacios": True, "fechas": True}},
    "sin_pruebas": {**BASE, "contract_tests": {}},
    "sin_clave": {k: v for k, v in BASE.items() if k != "contract_tests"},
    "dato_en_el_instante": {**BASE, "feature_times": [80, 100]},
    "distintos_y_sin_pruebas": {**BASE, "online_features": [0.5, 0.3], "contract_tests": {}},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `todo_probado PASS
prueba_fallida DISABLE_INCONSISTENT_SERVING
falta_una_prueba MISSING:contract_tests
sin_pruebas MISSING:contract_tests
sin_clave MISSING:contract_tests
dato_en_el_instante DISABLE_INCONSISTENT_SERVING
distintos_y_sin_pruebas DISABLE_INCONSISTENT_SERVING`,
        },
      },
      {
        id: "S47-T3-A-E3",
        subtopicId: "S47-T3-A",
        kind: "transfer",
        title: "Decide features: CONTINUE o TRACE",
        preamble:
          "- **Contexto:** cada ruta escribe un registro con pares (caso, valor). El de lotes sale ordenado por caso y el de línea, por hora de llegada.\n- **Meta:** escribir `decide`: comparar los dos registros caso por caso.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no compares por posición; no descartes en silencio los casos que faltan.",
        instruction:
          "S47-T3-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Convierte cada registro en un diccionario por caso.\n2. Si algún caso presente en los dos tiene valores distintos, `DISABLE_INCONSISTENT_SERVING`.\n3. Si los casos no son los mismos, o no hay ninguno, `TRACE_FEATURE_PIPELINE`.\n4. Si todo coincide, `CONTINUE`.",
        hint: "`dict(lista_de_pares)` crea el diccionario, y `a.keys() & b.keys()` da los casos en común.",
        hints: [
          "Los dos registros traen los mismos casos en otro orden, y eso no es skew.",
          "Una diferencia que ya se ve manda sobre un caso que falta.",
        ],
        edgeCases: [
          "Los mismos casos en distinto orden.",
          "Un caso que solo aparece en una de las rutas.",
          "Un caso ausente y otro distinto a la vez.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `DISABLE_INCONSISTENT_SERVING`, `TRACE_FEATURE_PIPELINE`.",
        feedback:
          "Comparar por posición mezclaba el valor de un caso con el de otro. También hacía pasar por iguales dos registros cuando a uno le faltaban filas al final.",
        retrospective:
          "Dos registros se cruzan por su clave. Pregunta: ¿qué te dice que un caso esté solo en la ruta por lotes? Que la ruta en línea falló o lo descartó, y hay que seguir su rastro. En T3-B medirás cuánto tarda la respuesta.",
        starterCode: {
          language: 'python',
          title: "s47-t3-a-e3.py",
          code: `import math

# CASO-TAC-047 · Decide features: CONTINUE o TRACE
# DEFECT: compara fila por fila aunque los registros tengan otro orden
def decide(lotes: list, linea: list) -> str:
    iguales = all(a == b for (_, a), (_, b) in zip(lotes, linea))
    return "CONTINUE" if iguales else "DISABLE_INCONSISTENT_SERVING"

LOTES = [("C-1", 0.25), ("C-2", 0.5), ("C-3", 0.1 + 0.2)]  # CASO-TAC-047-3A
CASOS = {
    "mismo_orden": (LOTES, [("C-1", 0.25), ("C-2", 0.5), ("C-3", 0.3)]),
    "otro_orden": (LOTES, [("C-3", 0.3), ("C-1", 0.25), ("C-2", 0.5)]),
    "un_valor_distinto": (LOTES, [("C-1", 0.25), ("C-2", 1.0), ("C-3", 0.3)]),
    "falta_un_caso": (LOTES, [("C-1", 0.25), ("C-2", 0.5)]),
    "falta_uno_y_otro_difiere": (LOTES, [("C-1", 0.5), ("C-2", 0.5)]),
    "sin_registros": ([], []),
}

for nombre, (lotes, linea) in CASOS.items():
    print(nombre, decide(lotes, linea))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t3-a-e3.py",
          code: `import math

def decide(lotes: list, linea: list) -> str:
    a, b = dict(lotes), dict(linea)
    if any(not math.isclose(a[c], b[c], abs_tol=1e-9) for c in a.keys() & b.keys()):
        return "DISABLE_INCONSISTENT_SERVING"
    meets_contract = bool(a) and a.keys() == b.keys()
    return "CONTINUE" if meets_contract else "TRACE_FEATURE_PIPELINE"

LOTES = [("C-1", 0.25), ("C-2", 0.5), ("C-3", 0.1 + 0.2)]  # CASO-TAC-047-3A
CASOS = {
    "mismo_orden": (LOTES, [("C-1", 0.25), ("C-2", 0.5), ("C-3", 0.3)]),
    "otro_orden": (LOTES, [("C-3", 0.3), ("C-1", 0.25), ("C-2", 0.5)]),
    "un_valor_distinto": (LOTES, [("C-1", 0.25), ("C-2", 1.0), ("C-3", 0.3)]),
    "falta_un_caso": (LOTES, [("C-1", 0.25), ("C-2", 0.5)]),
    "falta_uno_y_otro_difiere": (LOTES, [("C-1", 0.5), ("C-2", 0.5)]),
    "sin_registros": ([], []),
}

for nombre, (lotes, linea) in CASOS.items():
    print(nombre, decide(lotes, linea))
`,
          output: `mismo_orden CONTINUE
otro_orden CONTINUE
un_valor_distinto DISABLE_INCONSISTENT_SERVING
falta_un_caso TRACE_FEATURE_PIPELINE
falta_uno_y_otro_difiere DISABLE_INCONSISTENT_SERVING
sin_registros TRACE_FEATURE_PIPELINE`,
        },
      },
      {
        id: "S47-T3-B-E1",
        subtopicId: "S47-T3-B",
        kind: "guided",
        title: "p95 bajo SLO y fallback probado",
        preamble:
          "- **Contexto:** en `CASO-TAC-047-3B`, cada registro trae veinte tiempos de respuesta, el tamaño del lote y los milisegundos que tardó el respaldo en su ensayo.\n- **Meta:** reparar `estado`: medir el p95 y elegir la acción según el respaldo.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no uses el promedio; no actives un respaldo que nadie ensayó.",
        instruction:
          "S47-T3-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Calcula el p95: ordena los tiempos y toma el puesto `math.ceil(0.95 * n)`.\n2. Un lote fuera de 1 a `MAX_LOTE` da `TUNE_BATCH_OR_CAPACITY`.\n3. Con el p95 por encima del SLO, `ACTIVATE_SAFE_FALLBACK` si hay respaldo y `TUNE_BATCH_OR_CAPACITY` si no.\n4. Con el p95 dentro, `PASS` si hay respaldo y `REHEARSE_FALLBACK` si no.",
        hint: "Con veinte tiempos, el p95 es el que ocupa el puesto 19, es decir, el índice 18.",
        hints: [
          "Un solo tiempo lento entre veinte queda fuera del p95. Dos ya no.",
          "`respaldo` es verdadero si el ensayo existe y cupo en el SLO.",
        ],
        edgeCases: [
          "Un tiempo lento de veinte, y dos de veinte.",
          "Un p95 igual al SLO.",
          "Un respaldo que en el ensayo tardó más que el SLO.",
          "Un lote de 128, que nadie midió.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `ACTIVATE_SAFE_FALLBACK`, `TUNE_BATCH_OR_CAPACITY`, `REHEARSE_FALLBACK`.",
        feedback:
          "El promedio de dieciocho tiempos de 100 y dos de 900 es 180, y el starter lo daba por bueno. Además activaba el respaldo sin preguntar si alguien lo había probado.",
        retrospective:
          "El p95 decide si actuar y el respaldo decide cómo. Pregunta: ¿por qué un p95 de 100 ms con un tiempo de 900 aprueba? Porque el SLO acepta que hasta 5 de cada 100 tarden más. En E2 faltarán mediciones.",
        starterCode: {
          language: 'python',
          title: "s47-t3-b-e1.py",
          code: `import math

MAX_LOTE = 64

# CASO-TAC-047 · p95 bajo SLO y fallback probado
# DEFECT: mide el promedio y activa el respaldo sin comprobar el ensayo
def estado(record: dict) -> str:
    promedio = sum(record["latencias_ms"]) / len(record["latencias_ms"])
    meets_contract = promedio <= record["slo_ms"] and record["batch_size"] >= 1
    return "PASS" if meets_contract else "ACTIVATE_SAFE_FALLBACK"

BASE = {
    "case_id": "CASO-TAC-047-3B",
    "latencias_ms": [100] * 20,
    "slo_ms": 200,
    "batch_size": 16,
    "fallback_ms": 40,
}
CASOS = {
    "listo": BASE,
    "uno_lento": {**BASE, "latencias_ms": [900] + [100] * 19},
    "dos_lentos": {**BASE, "latencias_ms": [900] * 2 + [100] * 18},
    "justo_en_el_slo": {**BASE, "latencias_ms": [100] * 10 + [200] * 10},
    "dos_lentos_sin_respaldo": {**BASE, "latencias_ms": [900] * 2 + [100] * 18, "fallback_ms": None},
    "respaldo_lento": {**BASE, "fallback_ms": 450},
    "lote_sin_medir": {**BASE, "batch_size": 128},
}

for nombre, record in CASOS.items():
    print("S47-T3-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t3-b-e1.py",
          code: `import math

MAX_LOTE = 64

def estado(record: dict) -> str:
    ordenados = sorted(record["latencias_ms"])
    p95 = ordenados[math.ceil(0.95 * len(ordenados)) - 1]
    ensayo = record["fallback_ms"]
    respaldo = ensayo is not None and ensayo <= record["slo_ms"]
    if not 1 <= record["batch_size"] <= MAX_LOTE:
        return "TUNE_BATCH_OR_CAPACITY"
    meets_contract = p95 <= record["slo_ms"]
    if not meets_contract:
        return "ACTIVATE_SAFE_FALLBACK" if respaldo else "TUNE_BATCH_OR_CAPACITY"
    return "PASS" if respaldo else "REHEARSE_FALLBACK"

BASE = {
    "case_id": "CASO-TAC-047-3B",
    "latencias_ms": [100] * 20,
    "slo_ms": 200,
    "batch_size": 16,
    "fallback_ms": 40,
}
CASOS = {
    "listo": BASE,
    "uno_lento": {**BASE, "latencias_ms": [900] + [100] * 19},
    "dos_lentos": {**BASE, "latencias_ms": [900] * 2 + [100] * 18},
    "justo_en_el_slo": {**BASE, "latencias_ms": [100] * 10 + [200] * 10},
    "dos_lentos_sin_respaldo": {**BASE, "latencias_ms": [900] * 2 + [100] * 18, "fallback_ms": None},
    "respaldo_lento": {**BASE, "fallback_ms": 450},
    "lote_sin_medir": {**BASE, "batch_size": 128},
}

for nombre, record in CASOS.items():
    print("S47-T3-B", nombre, estado(record))
`,
          output: `S47-T3-B listo PASS
S47-T3-B uno_lento PASS
S47-T3-B dos_lentos ACTIVATE_SAFE_FALLBACK
S47-T3-B justo_en_el_slo PASS
S47-T3-B dos_lentos_sin_respaldo TUNE_BATCH_OR_CAPACITY
S47-T3-B respaldo_lento REHEARSE_FALLBACK
S47-T3-B lote_sin_medir TUNE_BATCH_OR_CAPACITY`,
        },
      },
      {
        id: "S47-T3-B-E2",
        subtopicId: "S47-T3-B",
        kind: "independent",
        title: "Tres rutas de SLO (PASS / ACTIVATE / MISSING)",
        preamble:
          "- **Contexto:** el tablero ya entrega el p95 calculado. A veces falta esa medición y a veces nadie ensayó el respaldo.\n- **Meta:** implementar `assess` para que nombre la medición que falta sin tapar un problema visible.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** un respaldo que respondió en 0 ms está medido; no lo trates como ausente.",
        instruction:
          "S47-T3-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Un lote fuera de 1 a 64 da `TUNE_BATCH_OR_CAPACITY`.\n2. Sin p95, devuelve `MISSING:p95_ms`.\n3. Con el p95 por encima del SLO, actúa según el respaldo, como en E1.\n4. Con el p95 dentro y sin ensayo, devuelve `MISSING:fallback_ms`.",
        hint: "El respaldo solo cambia la respuesta después de conocer el p95.",
        hints: [
          "`fallback_ms` puede valer 0 si la respuesta ya estaba guardada. Compara con `None`.",
          "`lento_sin_ensayo` tiene personas esperando ahora: ajustar el lote no necesita el ensayo.",
        ],
        edgeCases: [
          "Un respaldo de 0 ms.",
          "Un p95 sin medir.",
          "Un servicio lento cuyo respaldo nadie ensayó.",
          "Un lote sin medir que además no tiene p95.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `ACTIVATE_SAFE_FALLBACK`, `TUNE_BATCH_OR_CAPACITY`, `MISSING:fallback_ms`, `MISSING:p95_ms`.",
        feedback:
          "El starter pedía el ensayo aunque el servicio ya estuviera lento, y perdía un respaldo de 0 ms. Una medición ausente se pide cuando puede cambiar la decisión.",
        retrospective:
          "`MISSING:fallback_ms` pide un ensayo mientras todo va bien, que es el mejor momento para hacerlo. Pregunta: ¿por qué se pide el p95 antes que el ensayo? Porque sin él no sabes si el servicio cumple. En E3 elegirás el tamaño del lote con una prueba de carga.",
        starterCode: {
          language: 'python',
          title: "s47-t3-b-e2.py",
          code: `# CASO-TAC-047 · Tres rutas de SLO (PASS / ACTIVATE / MISSING)
# DEFECT: pide el ensayo antes de mirar la latencia y pierde el valor 0
def assess(record: dict) -> str:
    if not record.get("fallback_ms"):
        return "MISSING:fallback_ms"
    if record.get("p95_ms") is None:
        return "MISSING:p95_ms"
    listo = record["p95_ms"] <= record["slo_ms"] and 1 <= record["batch_size"] <= 64
    return "PASS" if listo else "ACTIVATE_SAFE_FALLBACK"

BASE = {
    "case_id": "CASO-TAC-047-3B",
    "p95_ms": 120,
    "slo_ms": 200,
    "batch_size": 16,
    "fallback_ms": 40,
}
CASOS = {
    "listo": BASE,
    "respaldo_inmediato": {**BASE, "fallback_ms": 0},
    "lento": {**BASE, "p95_ms": 900},
    "lento_sin_ensayo": {**BASE, "p95_ms": 900, "fallback_ms": None},
    "sin_ensayo": {k: v for k, v in BASE.items() if k != "fallback_ms"},
    "sin_medir": {**BASE, "p95_ms": None},
    "lote_enorme_sin_medir": {**BASE, "batch_size": 512, "p95_ms": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t3-b-e2.py",
          code: `def assess(record: dict) -> str:
    p95, ensayo = record.get("p95_ms"), record.get("fallback_ms")
    respaldo = ensayo is not None and ensayo <= record["slo_ms"]
    if not 1 <= record["batch_size"] <= 64:
        return "TUNE_BATCH_OR_CAPACITY"
    if p95 is None:
        return "MISSING:p95_ms"
    if p95 > record["slo_ms"]:
        return "ACTIVATE_SAFE_FALLBACK" if respaldo else "TUNE_BATCH_OR_CAPACITY"
    meets_contract = respaldo
    return "PASS" if meets_contract else "MISSING:fallback_ms"

BASE = {
    "case_id": "CASO-TAC-047-3B",
    "p95_ms": 120,
    "slo_ms": 200,
    "batch_size": 16,
    "fallback_ms": 40,
}
CASOS = {
    "listo": BASE,
    "respaldo_inmediato": {**BASE, "fallback_ms": 0},
    "lento": {**BASE, "p95_ms": 900},
    "lento_sin_ensayo": {**BASE, "p95_ms": 900, "fallback_ms": None},
    "sin_ensayo": {k: v for k, v in BASE.items() if k != "fallback_ms"},
    "sin_medir": {**BASE, "p95_ms": None},
    "lote_enorme_sin_medir": {**BASE, "batch_size": 512, "p95_ms": None},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `listo PASS
respaldo_inmediato PASS
lento ACTIVATE_SAFE_FALLBACK
lento_sin_ensayo TUNE_BATCH_OR_CAPACITY
sin_ensayo MISSING:fallback_ms
sin_medir MISSING:p95_ms
lote_enorme_sin_medir TUNE_BATCH_OR_CAPACITY`,
        },
      },
      {
        id: "S47-T3-B-E3",
        subtopicId: "S47-T3-B",
        kind: "transfer",
        title: "Decide SLO: CONTINUE o TUNE",
        preamble:
          "- **Contexto:** una prueba de carga guardó los tiempos de respuesta con cada tamaño de lote. El equipo quiere el lote más grande que cumpla el SLO, porque aprovecha mejor la máquina.\n- **Meta:** escribir `decide`: elegir el lote o la acción cuando ninguno cumple.\n- **Éxito:** las 5 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no elijas un tamaño que no se midió; `p95` ya está completa.",
        instruction:
          "S47-T3-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Calcula el p95 de cada tamaño medido.\n2. Entre los que cumplen el SLO, elige el mayor.\n3. Sin respaldo ensayado, ese lote todavía no se usa: `REHEARSE_FALLBACK`. Con respaldo, `CONTINUE lote N`.\n4. Si ninguno cumple, `ACTIVATE_SAFE_FALLBACK` con respaldo y `TUNE_BATCH_OR_CAPACITY` sin él.",
        hint: "El p95 no siempre crece con el lote: con lotes de 1 la máquina puede no dar abasto.",
        hints: [
          "`[lote for lote, ms in prueba.items() if p95(ms) <= SLO_MS]` da los que cumplen.",
          "`max` de una lista vacía lanza `ValueError`. Comprueba antes si hay candidatos.",
        ],
        edgeCases: [
          "Un lote de 1 que incumple y otros mayores que cumplen.",
          "Una prueba en la que ningún tamaño cumple, con respaldo y sin él.",
          "Un lote válido sin respaldo ensayado.",
        ],
        tests: "Imprime 5 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE lote 64`, `REHEARSE_FALLBACK`, `CONTINUE lote 16`, `ACTIVATE_SAFE_FALLBACK`, `TUNE_BATCH_OR_CAPACITY`.",
        feedback:
          "El starter tomaba el tamaño con el mejor tiempo suelto. Un mínimo cuenta la solicitud con más suerte y no describe a las otras noventa y nueve.",
        retrospective:
          "Una tabla de mediciones permite elegir y también mostrar por qué. Pregunta: si mañana llega el doble de solicitudes, ¿sirve la misma tabla? No, hay que repetir la prueba, porque la espera depende del ritmo de llegada. En T4 el modelo recibirá tráfico real.",
        starterCode: {
          language: 'python',
          title: "s47-t3-b-e3.py",
          code: `import math

SLO_MS = 200

def p95(valores: list) -> int:
    ordenados = sorted(valores)
    return ordenados[math.ceil(0.95 * len(ordenados)) - 1]

# CASO-TAC-047 · Decide SLO: CONTINUE o TUNE
# DEFECT: elige el lote con la solicitud más rápida
def decide(prueba: dict, respaldo_ms) -> str:
    mejor = min(prueba, key=lambda lote: min(prueba[lote]))
    if p95(prueba[mejor]) <= SLO_MS:
        return f"CONTINUE lote {mejor}"
    return "ACTIVATE_SAFE_FALLBACK"

def tiempos(normal: int, lento: int, lentos: int) -> list:
    return [lento] * lentos + [normal] * (100 - lentos)

NORMAL = {  # CASO-TAC-047-3B
    1: tiempos(90, 5000, 40),
    16: tiempos(56, 300, 2),
    64: tiempos(170, 194, 10),
    128: tiempos(210, 380, 10),
}
SATURADA = {1: tiempos(90, 5000, 60), 16: tiempos(150, 700, 20)}
CASOS = {
    "normal": (NORMAL, 40),
    "normal_sin_ensayo": (NORMAL, None),
    "solo_lotes_chicos": ({1: NORMAL[1], 16: NORMAL[16]}, 40),
    "saturada": (SATURADA, 40),
    "saturada_sin_ensayo": (SATURADA, None),
}

for nombre, (prueba, respaldo_ms) in CASOS.items():
    print(nombre, decide(prueba, respaldo_ms))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t3-b-e3.py",
          code: `import math

SLO_MS = 200

def p95(valores: list) -> int:
    ordenados = sorted(valores)
    return ordenados[math.ceil(0.95 * len(ordenados)) - 1]

def decide(prueba: dict, respaldo_ms) -> str:
    respaldo = respaldo_ms is not None and respaldo_ms <= SLO_MS
    cumplen = [lote for lote, tiempos in prueba.items() if p95(tiempos) <= SLO_MS]
    meets_contract = bool(cumplen)
    if not meets_contract:
        return "ACTIVATE_SAFE_FALLBACK" if respaldo else "TUNE_BATCH_OR_CAPACITY"
    return f"CONTINUE lote {max(cumplen)}" if respaldo else "REHEARSE_FALLBACK"

def tiempos(normal: int, lento: int, lentos: int) -> list:
    return [lento] * lentos + [normal] * (100 - lentos)

NORMAL = {  # CASO-TAC-047-3B
    1: tiempos(90, 5000, 40),
    16: tiempos(56, 300, 2),
    64: tiempos(170, 194, 10),
    128: tiempos(210, 380, 10),
}
SATURADA = {1: tiempos(90, 5000, 60), 16: tiempos(150, 700, 20)}
CASOS = {
    "normal": (NORMAL, 40),
    "normal_sin_ensayo": (NORMAL, None),
    "solo_lotes_chicos": ({1: NORMAL[1], 16: NORMAL[16]}, 40),
    "saturada": (SATURADA, 40),
    "saturada_sin_ensayo": (SATURADA, None),
}

for nombre, (prueba, respaldo_ms) in CASOS.items():
    print(nombre, decide(prueba, respaldo_ms))
`,
          output: `normal CONTINUE lote 64
normal_sin_ensayo REHEARSE_FALLBACK
solo_lotes_chicos CONTINUE lote 16
saturada ACTIVATE_SAFE_FALLBACK
saturada_sin_ensayo TUNE_BATCH_OR_CAPACITY`,
        },
      },
      {
        id: "S47-T4-A-E1",
        subtopicId: "S47-T4-A",
        kind: "guided",
        title: "Canary ≤10% con hooks activos",
        preamble:
          "- **Contexto:** en `CASO-TAC-047-4A`, el modelo nuevo está en shadow o en canary. `served_pct` es el porcentaje de personas que ve su respuesta.\n- **Meta:** reparar `estado` para que mida el modelo nuevo por separado y respete el límite de cada modo.\n- **Éxito:** las 10 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no juntes los dos grupos; `tasa` ya está completa.",
        instruction:
          "S47-T4-A-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. En `shadow`, `served_pct` debe ser 0. En `canary`, mayor que 0 y como máximo 10. Otro modo no vale.\n2. La tasa de error del modelo nuevo no puede pasar de `MAX_ERROR`.\n3. La caída de calidad frente al vigente no puede pasar de `MAX_CAIDA`.\n4. Si algo falla, `STOP_CANARY`. Si falta un monitor, `COLLECT_MORE_SHADOW_EVIDENCE`.",
        hint: "La caída es la tasa de aciertos del vigente menos la del nuevo.",
        hints: [
          "3 errores en 200 son 1.5 %. Sumados al vigente son 11 en 4000 y casi no se ven.",
          "Un shadow con `served_pct` mayor que 0 ya está mostrando respuestas.",
        ],
        edgeCases: [
          "Un shadow que muestra respuestas.",
          "Un canary al 10 % y otro al 11 %.",
          "2 errores en 200, justo en el límite, y 3 en 200.",
          "Una caída de calidad sin ningún error.",
        ],
        tests: "Imprime 10 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `STOP_CANARY`, `COLLECT_MORE_SHADOW_EVIDENCE`.",
        feedback:
          "El starter dividía entre todo el tráfico, así que el grupo sano escondía al canary, igual que en S44. Tampoco miraba la calidad, y un modelo puede responder a tiempo y ordenar mal.",
        retrospective:
          "El canary se mide solo y se compara con el vigente en las mismas horas. Pregunta: ¿por qué no basta comparar con el holdout? Porque los casos de hoy pueden ser distintos a los de entonces. En E2 la muestra será pequeña.",
        starterCode: {
          language: 'python',
          title: "s47-t4-a-e1.py",
          code: `MONITORES = {"errores", "calidad", "drift"}
MAX_ERROR, MAX_CAIDA, MIN_MUESTRA = 0.01, 0.05, 200

def tasa(grupo: dict, campo: str) -> float:
    return round(grupo[campo] / grupo["n"], 4)

# CASO-TAC-047 · Canary ≤10% con hooks activos
# DEFECT: suma los dos grupos antes de medir y no mira la calidad
def estado(record: dict) -> str:
    nuevo, vigente = record["nuevo"], record["vigente"]
    error = (nuevo["errores"] + vigente["errores"]) / (nuevo["n"] + vigente["n"])
    meets_contract = record["served_pct"] <= 10 and error <= MAX_ERROR
    if not meets_contract:
        return "STOP_CANARY"
    return "PASS" if record["hooks"] else "COLLECT_MORE_SHADOW_EVIDENCE"

BASE = {
    "case_id": "CASO-TAC-047-4A",
    "mode": "canary",
    "served_pct": 5,
    "nuevo": {"n": 200, "errores": 1, "aciertos": 162},
    "vigente": {"n": 3800, "errores": 8, "aciertos": 3040},
    "hooks": {"errores", "calidad", "drift"},
}
CASOS = {
    "canary_sano": BASE,
    "shadow": {**BASE, "mode": "shadow", "served_pct": 0},
    "shadow_visible": {**BASE, "mode": "shadow"},
    "diez_por_ciento": {**BASE, "served_pct": 10},
    "once_por_ciento": {**BASE, "served_pct": 11},
    "modo_full": {**BASE, "mode": "full"},
    "error_en_el_limite": {**BASE, "nuevo": {**BASE["nuevo"], "errores": 2}},
    "error_alto": {**BASE, "nuevo": {**BASE["nuevo"], "errores": 3}},
    "ordena_peor": {**BASE, "nuevo": {**BASE["nuevo"], "aciertos": 140}},
    "sin_drift": {**BASE, "hooks": {"errores", "calidad"}},
}

for nombre, record in CASOS.items():
    print("S47-T4-A", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t4-a-e1.py",
          code: `MONITORES = {"errores", "calidad", "drift"}
MAX_ERROR, MAX_CAIDA, MIN_MUESTRA = 0.01, 0.05, 200

def tasa(grupo: dict, campo: str) -> float:
    return round(grupo[campo] / grupo["n"], 4)

def estado(record: dict) -> str:
    nuevo, vigente = record["nuevo"], record["vigente"]
    if record["mode"] == "shadow":
        exposicion_ok = record["served_pct"] == 0
    else:
        exposicion_ok = record["mode"] == "canary" and 0 < record["served_pct"] <= 10
    caida = round(tasa(vigente, "aciertos") - tasa(nuevo, "aciertos"), 4)
    meets_contract = exposicion_ok and tasa(nuevo, "errores") <= MAX_ERROR and caida <= MAX_CAIDA
    if not meets_contract:
        return "STOP_CANARY"
    return "PASS" if MONITORES <= record["hooks"] else "COLLECT_MORE_SHADOW_EVIDENCE"

BASE = {
    "case_id": "CASO-TAC-047-4A",
    "mode": "canary",
    "served_pct": 5,
    "nuevo": {"n": 200, "errores": 1, "aciertos": 162},
    "vigente": {"n": 3800, "errores": 8, "aciertos": 3040},
    "hooks": {"errores", "calidad", "drift"},
}
CASOS = {
    "canary_sano": BASE,
    "shadow": {**BASE, "mode": "shadow", "served_pct": 0},
    "shadow_visible": {**BASE, "mode": "shadow"},
    "diez_por_ciento": {**BASE, "served_pct": 10},
    "once_por_ciento": {**BASE, "served_pct": 11},
    "modo_full": {**BASE, "mode": "full"},
    "error_en_el_limite": {**BASE, "nuevo": {**BASE["nuevo"], "errores": 2}},
    "error_alto": {**BASE, "nuevo": {**BASE["nuevo"], "errores": 3}},
    "ordena_peor": {**BASE, "nuevo": {**BASE["nuevo"], "aciertos": 140}},
    "sin_drift": {**BASE, "hooks": {"errores", "calidad"}},
}

for nombre, record in CASOS.items():
    print("S47-T4-A", nombre, estado(record))
`,
          output: `S47-T4-A canary_sano PASS
S47-T4-A shadow PASS
S47-T4-A shadow_visible STOP_CANARY
S47-T4-A diez_por_ciento PASS
S47-T4-A once_por_ciento STOP_CANARY
S47-T4-A modo_full STOP_CANARY
S47-T4-A error_en_el_limite PASS
S47-T4-A error_alto STOP_CANARY
S47-T4-A ordena_peor STOP_CANARY
S47-T4-A sin_drift COLLECT_MORE_SHADOW_EVIDENCE`,
        },
      },
      {
        id: "S47-T4-A-E2",
        subtopicId: "S47-T4-A",
        kind: "independent",
        title: "Tres rutas de canary (PASS / STOP / MISSING)",
        preamble:
          "- **Contexto:** un canary recién abierto tiene pocas solicitudes, y a veces un monitor no está conectado. Aun así puede haber errores a la vista.\n- **Meta:** implementar `assess` para que detenga el daño, nombre lo que falta o apruebe.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no dividas entre cero; una muestra pequeña sin errores no es una aprobación.",
        instruction:
          "S47-T4-A-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si no hay solicitudes, devuelve `MISSING:muestra`.\n2. Con errores o caída por encima del límite, `STOP_CANARY`, aunque la muestra sea pequeña.\n3. Con menos de `MIN_MUESTRA` solicitudes, `MISSING:muestra`.\n4. Si falta un monitor, `MISSING:hooks`. Si no falta nada, `PASS`.",
        hint: "3 errores en 10 solicitudes ya son motivo para parar; 0 errores en 10 no dicen casi nada.",
        hints: [
          "Comprueba `n == 0` antes de llamar a `tasa`.",
          "`MONITORES <= (record.get(\"hooks\") or set())` cubre el monitor ausente y la clave que falta.",
        ],
        edgeCases: [
          "Un canary sin ninguna solicitud.",
          "Una muestra pequeña con errores y otra sin ellos.",
          "Los monitores vacíos, ausentes o incompletos.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `MISSING:muestra`, `STOP_CANARY`, `MISSING:hooks`.",
        feedback:
          "El starter esperaba a tener muestra antes de mirar los errores, y mientras tanto las personas del canary seguían recibiendo fallos. La muestra mínima hace falta para aprobar y no para detener.",
        retrospective:
          "Detener y aprobar piden evidencias distintas. Pregunta: ¿es justo parar por 3 errores en 10? Puede ser mala suerte, pero parar cuesta poco y puedes volver a abrir el canary. En E3 contarás los eventos tú.",
        starterCode: {
          language: 'python',
          title: "s47-t4-a-e2.py",
          code: `MONITORES = {"errores", "calidad", "drift"}
MAX_ERROR, MAX_CAIDA, MIN_MUESTRA = 0.01, 0.05, 200

def tasa(grupo: dict, campo: str) -> float:
    return round(grupo[campo] / grupo["n"], 4)

# CASO-TAC-047 · Tres rutas de canary (PASS / STOP / MISSING)
# DEFECT: espera la muestra completa antes de mirar los errores
def assess(record: dict) -> str:
    nuevo = record["nuevo"]
    if nuevo["n"] < MIN_MUESTRA:
        return "MISSING:muestra"
    caida = tasa(record["vigente"], "aciertos") - tasa(nuevo, "aciertos")
    if tasa(nuevo, "errores") > MAX_ERROR or caida > MAX_CAIDA:
        return "STOP_CANARY"
    return "PASS" if record.get("hooks") else "MISSING:hooks"

BASE = {
    "case_id": "CASO-TAC-047-4A",
    "mode": "canary",
    "served_pct": 5,
    "nuevo": {"n": 200, "errores": 1, "aciertos": 162},
    "vigente": {"n": 3800, "errores": 8, "aciertos": 3040},
    "hooks": {"errores", "calidad", "drift"},
}
CASOS = {
    "sano": BASE,
    "sin_solicitudes": {**BASE, "nuevo": {"n": 0, "errores": 0, "aciertos": 0}},
    "pocas_y_sanas": {**BASE, "nuevo": {"n": 10, "errores": 0, "aciertos": 9}},
    "pocas_con_errores": {**BASE, "nuevo": {"n": 10, "errores": 3, "aciertos": 9}},
    "ordena_peor": {**BASE, "nuevo": {**BASE["nuevo"], "aciertos": 140}},
    "falta_drift": {**BASE, "hooks": {"errores", "calidad"}},
    "sin_clave": {k: v for k, v in BASE.items() if k != "hooks"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t4-a-e2.py",
          code: `MONITORES = {"errores", "calidad", "drift"}
MAX_ERROR, MAX_CAIDA, MIN_MUESTRA = 0.01, 0.05, 200

def tasa(grupo: dict, campo: str) -> float:
    return round(grupo[campo] / grupo["n"], 4)

def assess(record: dict) -> str:
    nuevo = record["nuevo"]
    if nuevo["n"] == 0:
        return "MISSING:muestra"
    caida = round(tasa(record["vigente"], "aciertos") - tasa(nuevo, "aciertos"), 4)
    if tasa(nuevo, "errores") > MAX_ERROR or caida > MAX_CAIDA:
        return "STOP_CANARY"
    if nuevo["n"] < MIN_MUESTRA:
        return "MISSING:muestra"
    meets_contract = MONITORES <= (record.get("hooks") or set())
    return "PASS" if meets_contract else "MISSING:hooks"

BASE = {
    "case_id": "CASO-TAC-047-4A",
    "mode": "canary",
    "served_pct": 5,
    "nuevo": {"n": 200, "errores": 1, "aciertos": 162},
    "vigente": {"n": 3800, "errores": 8, "aciertos": 3040},
    "hooks": {"errores", "calidad", "drift"},
}
CASOS = {
    "sano": BASE,
    "sin_solicitudes": {**BASE, "nuevo": {"n": 0, "errores": 0, "aciertos": 0}},
    "pocas_y_sanas": {**BASE, "nuevo": {"n": 10, "errores": 0, "aciertos": 9}},
    "pocas_con_errores": {**BASE, "nuevo": {"n": 10, "errores": 3, "aciertos": 9}},
    "ordena_peor": {**BASE, "nuevo": {**BASE["nuevo"], "aciertos": 140}},
    "falta_drift": {**BASE, "hooks": {"errores", "calidad"}},
    "sin_clave": {k: v for k, v in BASE.items() if k != "hooks"},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `sano PASS
sin_solicitudes MISSING:muestra
pocas_y_sanas MISSING:muestra
pocas_con_errores STOP_CANARY
ordena_peor STOP_CANARY
falta_drift MISSING:hooks
sin_clave MISSING:hooks`,
        },
      },
      {
        id: "S47-T4-A-E3",
        subtopicId: "S47-T4-A",
        kind: "transfer",
        title: "Decide canary: CONTINUE o COLLECT",
        preamble:
          "- **Contexto:** los hooks escriben un evento por solicitud: qué modelo respondió, si hubo error y si el equipo confirmó la prioridad. `acierto` queda en `None` hasta que alguien la revisa.\n- **Meta:** escribir `decide`: contar los eventos de cada modelo y elegir la acción.\n- **Éxito:** las 6 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cuentes como fallo una solicitud que nadie revisó; `eventos` ya está completa.",
        instruction:
          "S47-T4-A-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Separa los eventos del `nuevo` y los del `vigente`.\n2. La tasa de error usa todas las solicitudes del modelo nuevo. Si pasa de `MAX_ERROR`, `STOP_CANARY`.\n3. La calidad usa solo las revisadas. Si alguno de los dos modelos tiene menos de `MIN_REVISADAS`, `COLLECT_MORE_SHADOW_EVIDENCE`.\n4. Con una caída mayor que `MAX_CAIDA`, `STOP_CANARY`. En otro caso, `CONTINUE`.",
        hint: "Errores y calidad se dividen entre números distintos: solicitudes en un caso y revisiones en el otro.",
        hints: [
          "`[e for e in filas if e[\"acierto\"] is not None]` deja las revisadas.",
          "`sum` sobre valores `True` y `False` cuenta los `True`.",
        ],
        edgeCases: [
          "Solicitudes que nadie ha revisado todavía.",
          "Errores altos con pocas revisiones.",
          "Un registro sin eventos del modelo nuevo.",
        ],
        tests: "Imprime 6 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `STOP_CANARY`, `COLLECT_MORE_SHADOW_EVIDENCE`.",
        feedback:
          "El starter dividía los aciertos entre todas las solicitudes, y cada caso sin revisar contaba como un desacierto. Un canary bueno se detenía solo porque la revisión humana iba con retraso. La calidad espera a las 100 revisiones porque, con 10, un solo caso la mueve 10 puntos; un error, en cambio, se cuenta desde la primera solicitud.",
        retrospective:
          "Una tasa necesita el denominador que corresponde a su pregunta. Pregunta: ¿por qué se puede parar por errores sin tener revisiones? Porque el error se ve al instante. En T4-B prepararás la vuelta atrás para una versión que ya atiende a todos.",
        starterCode: {
          language: 'python',
          title: "s47-t4-a-e3.py",
          code: `MAX_ERROR, MAX_CAIDA, MIN_REVISADAS = 0.01, 0.05, 100

# CASO-TAC-047 · Decide canary: CONTINUE o COLLECT
# DEFECT: divide los aciertos entre todas las solicitudes, revisadas o no
def decide(registro: list) -> str:
    def calidad(modelo):
        filas = [e for e in registro if e["modelo"] == modelo]
        return sum(e["acierto"] is True for e in filas) / max(len(filas), 1)
    if calidad("vigente") - calidad("nuevo") > MAX_CAIDA:
        return "STOP_CANARY"
    return "CONTINUE"

def eventos(modelo: str, aciertos: int, desaciertos: int, sin_revisar: int = 0, errores: int = 0) -> list:
    acierto = [True] * aciertos + [False] * desaciertos + [None] * sin_revisar
    return [{"modelo": modelo, "acierto": a, "error": i < errores} for i, a in enumerate(acierto)]

VIGENTE = eventos("vigente", 160, 40)  # CASO-TAC-047-4A
CASOS = {
    "revision_al_dia": VIGENTE + eventos("nuevo", 82, 18),
    "revision_atrasada": VIGENTE + eventos("nuevo", 82, 18, sin_revisar=100),
    "ordena_peor": VIGENTE + eventos("nuevo", 70, 30),
    "pocas_revisiones": VIGENTE + eventos("nuevo", 8, 2, sin_revisar=190),
    "errores_y_pocas_revisiones": VIGENTE + eventos("nuevo", 8, 2, sin_revisar=190, errores=3),
    "sin_eventos_del_nuevo": VIGENTE,
}

for nombre, registro in CASOS.items():
    print(nombre, decide(registro))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t4-a-e3.py",
          code: `MAX_ERROR, MAX_CAIDA, MIN_REVISADAS = 0.01, 0.05, 100

def decide(registro: list) -> str:
    calidad = {}
    for modelo in ("nuevo", "vigente"):
        filas = [e for e in registro if e["modelo"] == modelo]
        errores = sum(e["error"] for e in filas)
        if modelo == "nuevo" and filas and errores / len(filas) > MAX_ERROR:
            return "STOP_CANARY"
        revisadas = [e["acierto"] for e in filas if e["acierto"] is not None]
        if len(revisadas) < MIN_REVISADAS:
            return "COLLECT_MORE_SHADOW_EVIDENCE"
        calidad[modelo] = sum(revisadas) / len(revisadas)
    meets_contract = round(calidad["vigente"] - calidad["nuevo"], 4) <= MAX_CAIDA
    return "CONTINUE" if meets_contract else "STOP_CANARY"

def eventos(modelo: str, aciertos: int, desaciertos: int, sin_revisar: int = 0, errores: int = 0) -> list:
    acierto = [True] * aciertos + [False] * desaciertos + [None] * sin_revisar
    return [{"modelo": modelo, "acierto": a, "error": i < errores} for i, a in enumerate(acierto)]

VIGENTE = eventos("vigente", 160, 40)  # CASO-TAC-047-4A
CASOS = {
    "revision_al_dia": VIGENTE + eventos("nuevo", 82, 18),
    "revision_atrasada": VIGENTE + eventos("nuevo", 82, 18, sin_revisar=100),
    "ordena_peor": VIGENTE + eventos("nuevo", 70, 30),
    "pocas_revisiones": VIGENTE + eventos("nuevo", 8, 2, sin_revisar=190),
    "errores_y_pocas_revisiones": VIGENTE + eventos("nuevo", 8, 2, sin_revisar=190, errores=3),
    "sin_eventos_del_nuevo": VIGENTE,
}

for nombre, registro in CASOS.items():
    print(nombre, decide(registro))
`,
          output: `revision_al_dia CONTINUE
revision_atrasada CONTINUE
ordena_peor STOP_CANARY
pocas_revisiones COLLECT_MORE_SHADOW_EVIDENCE
errores_y_pocas_revisiones STOP_CANARY
sin_eventos_del_nuevo COLLECT_MORE_SHADOW_EVIDENCE`,
        },
      },
      {
        id: "S47-T4-B-E1",
        subtopicId: "S47-T4-B",
        kind: "guided",
        title: "Rollback a last-good con audit",
        preamble:
          "- **Contexto:** en `CASO-TAC-047-4B`, el registro dice si la versión en uso va bien, cuál es la última versión buena y qué versiones se retiraron.\n- **Meta:** reparar `estado` para que vuelva atrás solo cuando hay adónde volver.\n- **Éxito:** las 10 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies los casos; el servicio calcula hoy `FEATURES_HOY`.",
        instruction:
          "S47-T4-B-E1 · Salida: una línea por caso, con su nombre y su decisión.\n1. Calcula `vuelta`: la versión previa es distinta de la actual, no está retirada, usa `FEATURES_HOY` y su ensayo cupo en `RTO_S`.\n2. Si `health` es `failing`, `ROLLBACK_TO_LAST_GOOD` si hay vuelta y `ACTIVATE_SAFE_FALLBACK` si no.\n3. Si todo va bien y no hay vuelta, `REHEARSE_ROLLBACK`.\n4. Si una versión retirada no tiene su entrada en `audit`, `REVIEW_RETIREMENT`. En otro caso, `PASS`.",
        hint: "Hay dos preguntas separadas: ¿hace falta volver?, ¿se puede volver?",
        hints: [
          "Una versión previa con otras features recibiría columnas que no entiende.",
          "`record[\"retired\"] <= record[\"audit\"].keys()` pregunta si cada retirada tiene su entrada. Con cero retiradas es verdadero.",
        ],
        edgeCases: [
          "Una versión que falla sin otra compatible a la cual volver.",
          "Una versión previa que ya se retiró.",
          "Una versión que falla con la auditoría incompleta.",
          "Un registro sin versiones retiradas.",
        ],
        tests: "Imprime 10 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `REVIEW_RETIREMENT`, `REHEARSE_ROLLBACK`, `ROLLBACK_TO_LAST_GOOD`, `ACTIVATE_SAFE_FALLBACK`.",
        feedback:
          "El starter respondía «vuelve a la versión anterior» justo cuando esa versión era incompatible o nadie la había ensayado. Eso cambia un modelo que ordena mal por uno que no puede responder.",
        retrospective:
          "Volver atrás exige un destino que funcione. Pregunta: si la versión en uso falla y la auditoría está incompleta, ¿qué va primero? El rollback, porque hay personas afectadas; la entrada se completa después. En E2 dirás qué dato falta.",
        starterCode: {
          language: 'python',
          title: "s47-t4-b-e1.py",
          code: `RTO_S, FEATURES_HOY = 120, "features-v3"

# CASO-TAC-047 · Rollback a last-good con audit
# DEFECT: ordena volver atrás justo cuando la versión previa no sirve
def estado(record: dict) -> str:
    previa = record["last_good"]
    meets_contract = previa["features"] == FEATURES_HOY and previa["drill_s"] <= RTO_S
    if not meets_contract or not record["retired"]:
        return "ROLLBACK_TO_LAST_GOOD"
    return "PASS" if record["audit"] else "REVIEW_RETIREMENT"

BASE = {
    "case_id": "CASO-TAC-047-4B",
    "health": "ok",
    "current": "1.2.0",
    "last_good": {"version": "1.1.0", "features": "features-v3", "drill_s": 40},
    "retired": {"1.0.0"},
    "audit": {"1.0.0": {"by": "jefatura-atencion", "reason": "features-v1 sin soporte"}},
}
FALLANDO = {**BASE, "health": "failing"}
VIEJA = {**BASE["last_good"], "features": "features-v2"}
CASOS = {
    "sano": BASE,
    "sin_retiradas": {**BASE, "retired": set(), "audit": {}},
    "sano_sin_auditoria": {**BASE, "audit": {}},
    "sano_otras_features": {**BASE, "last_good": VIEJA},
    "ensayo_lento": {**BASE, "last_good": {**BASE["last_good"], "drill_s": 121}},
    "es_la_misma_version": {**BASE, "last_good": {**BASE["last_good"], "version": "1.2.0"}},
    "falla": FALLANDO,
    "falla_sin_auditoria": {**FALLANDO, "audit": {}},
    "falla_otras_features": {**FALLANDO, "last_good": VIEJA},
    "falla_y_previa_retirada": {**FALLANDO, "retired": {"1.0.0", "1.1.0"}},
}

for nombre, record in CASOS.items():
    print("S47-T4-B", nombre, estado(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t4-b-e1.py",
          code: `RTO_S, FEATURES_HOY = 120, "features-v3"

def estado(record: dict) -> str:
    previa = record["last_good"]
    libre = previa["version"] != record["current"] and previa["version"] not in record["retired"]
    vuelta = libre and previa["features"] == FEATURES_HOY and previa["drill_s"] <= RTO_S
    if record["health"] == "failing":
        return "ROLLBACK_TO_LAST_GOOD" if vuelta else "ACTIVATE_SAFE_FALLBACK"
    if not vuelta:
        return "REHEARSE_ROLLBACK"
    meets_contract = record["retired"] <= record["audit"].keys()
    return "PASS" if meets_contract else "REVIEW_RETIREMENT"

BASE = {
    "case_id": "CASO-TAC-047-4B",
    "health": "ok",
    "current": "1.2.0",
    "last_good": {"version": "1.1.0", "features": "features-v3", "drill_s": 40},
    "retired": {"1.0.0"},
    "audit": {"1.0.0": {"by": "jefatura-atencion", "reason": "features-v1 sin soporte"}},
}
FALLANDO = {**BASE, "health": "failing"}
VIEJA = {**BASE["last_good"], "features": "features-v2"}
CASOS = {
    "sano": BASE,
    "sin_retiradas": {**BASE, "retired": set(), "audit": {}},
    "sano_sin_auditoria": {**BASE, "audit": {}},
    "sano_otras_features": {**BASE, "last_good": VIEJA},
    "ensayo_lento": {**BASE, "last_good": {**BASE["last_good"], "drill_s": 121}},
    "es_la_misma_version": {**BASE, "last_good": {**BASE["last_good"], "version": "1.2.0"}},
    "falla": FALLANDO,
    "falla_sin_auditoria": {**FALLANDO, "audit": {}},
    "falla_otras_features": {**FALLANDO, "last_good": VIEJA},
    "falla_y_previa_retirada": {**FALLANDO, "retired": {"1.0.0", "1.1.0"}},
}

for nombre, record in CASOS.items():
    print("S47-T4-B", nombre, estado(record))
`,
          output: `S47-T4-B sano PASS
S47-T4-B sin_retiradas PASS
S47-T4-B sano_sin_auditoria REVIEW_RETIREMENT
S47-T4-B sano_otras_features REHEARSE_ROLLBACK
S47-T4-B ensayo_lento REHEARSE_ROLLBACK
S47-T4-B es_la_misma_version REHEARSE_ROLLBACK
S47-T4-B falla ROLLBACK_TO_LAST_GOOD
S47-T4-B falla_sin_auditoria ROLLBACK_TO_LAST_GOOD
S47-T4-B falla_otras_features ACTIVATE_SAFE_FALLBACK
S47-T4-B falla_y_previa_retirada ACTIVATE_SAFE_FALLBACK`,
        },
      },
      {
        id: "S47-T4-B-E2",
        subtopicId: "S47-T4-B",
        kind: "independent",
        title: "Tres rutas de rollback (PASS / ROLLBACK / MISSING)",
        preamble:
          "- **Contexto:** a algunos registros les falta el ensayo de vuelta y a otros, la explicación de una versión retirada. `falta_vuelta` ya calcula el primer motivo.\n- **Meta:** implementar `assess`: actuar si la versión en uso falla y, si no, nombrar lo que falta.\n- **Éxito:** las 8 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no pidas papeles mientras hay personas afectadas; no trates una entrada sin motivo como completa.",
        instruction:
          "S47-T4-B-E2 · Salida: una línea por caso, con su nombre y su decisión.\n1. Si `health` es `failing`, `ROLLBACK_TO_LAST_GOOD` si no falta nada para volver y `ACTIVATE_SAFE_FALLBACK` si falta.\n2. Si todo va bien, devuelve `MISSING:rollback_drill` si no hay ensayo o no cupo en el RTO.\n3. Si una versión retirada no tiene responsable o motivo, devuelve `MISSING:audit_entry`.\n4. En otro caso, `PASS`.",
        hint: "Una entrada de auditoría tiene dos campos, y los dos deben traer texto.",
        hints: [
          "`record[\"audit\"].get(version, {})` devuelve un diccionario vacío si no hay entrada.",
          "`all(entrada.get(campo) for campo in (\"by\", \"reason\"))` revisa los dos campos.",
        ],
        edgeCases: [
          "Una versión retirada sin motivo.",
          "Dos versiones retiradas y una sola explicada.",
          "Una versión que falla sin ensayo de vuelta y sin auditoría.",
        ],
        tests: "Imprime 8 líneas, una por caso, con la decisión que corresponde a cada uno: `PASS`, `MISSING:audit_entry`, `MISSING:rollback_drill`, `ROLLBACK_TO_LAST_GOOD`, `ACTIVATE_SAFE_FALLBACK`.",
        feedback:
          "Al starter le bastaba que existiera alguna entrada de auditoría, aunque quedaran retiradas sin explicar. También pedía completar el registro antes de ayudar a las personas afectadas.",
        retrospective:
          "`MISSING:audit_entry` pide una explicación, mientras que `ROLLBACK_TO_LAST_GOOD` es una acción inmediata. Pregunta: ¿basta con anotar quién retiró la versión? No: sin el motivo, alguien puede volver a usarla dentro de un año. En E3 leerás el registro completo.",
        starterCode: {
          language: 'python',
          title: "s47-t4-b-e2.py",
          code: `RTO_S = 120

def falta_vuelta(previa: dict) -> bool:
    """True si no hay ensayo de vuelta o si tardó más que el RTO."""
    return previa["drill_s"] is None or previa["drill_s"] > RTO_S

# CASO-TAC-047 · Tres rutas de rollback (PASS / ROLLBACK / MISSING)
# DEFECT: revisa los papeles primero y se conforma con una entrada cualquiera
def assess(record: dict) -> str:
    if record["retired"] and not record["audit"]:
        return "MISSING:audit_entry"
    if falta_vuelta(record["last_good"]):
        return "MISSING:rollback_drill"
    return "ROLLBACK_TO_LAST_GOOD" if record["health"] == "failing" else "PASS"

BASE = {
    "case_id": "CASO-TAC-047-4B",
    "health": "ok",
    "current": "1.2.0",
    "last_good": {"version": "1.1.0", "features": "features-v3", "drill_s": 40},
    "retired": {"1.0.0"},
    "audit": {"1.0.0": {"by": "jefatura-atencion", "reason": "features-v1 sin soporte"}},
}
FALLANDO = {**BASE, "health": "failing"}
SIN_ENSAYO = {**BASE["last_good"], "drill_s": None}
CASOS = {
    "sano": BASE,
    "sin_retiradas": {**BASE, "retired": set(), "audit": {}},
    "sin_motivo": {**BASE, "audit": {"1.0.0": {"by": "jefatura-atencion", "reason": ""}}},
    "una_de_dos_explicada": {**BASE, "retired": {"0.9.0", "1.0.0"}},
    "sin_ensayo": {**BASE, "last_good": SIN_ENSAYO},
    "falla": FALLANDO,
    "falla_sin_auditoria": {**FALLANDO, "audit": {}},
    "falla_sin_ensayo": {**FALLANDO, "last_good": SIN_ENSAYO, "audit": {}},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t4-b-e2.py",
          code: `RTO_S = 120

def falta_vuelta(previa: dict) -> bool:
    """True si no hay ensayo de vuelta o si tardó más que el RTO."""
    return previa["drill_s"] is None or previa["drill_s"] > RTO_S

def assess(record: dict) -> str:
    sin_vuelta = falta_vuelta(record["last_good"])
    if record["health"] == "failing":
        return "ACTIVATE_SAFE_FALLBACK" if sin_vuelta else "ROLLBACK_TO_LAST_GOOD"
    if sin_vuelta:
        return "MISSING:rollback_drill"
    entradas = [record["audit"].get(version, {}) for version in record["retired"]]
    meets_contract = all(e.get("by") and e.get("reason") for e in entradas)
    return "PASS" if meets_contract else "MISSING:audit_entry"

BASE = {
    "case_id": "CASO-TAC-047-4B",
    "health": "ok",
    "current": "1.2.0",
    "last_good": {"version": "1.1.0", "features": "features-v3", "drill_s": 40},
    "retired": {"1.0.0"},
    "audit": {"1.0.0": {"by": "jefatura-atencion", "reason": "features-v1 sin soporte"}},
}
FALLANDO = {**BASE, "health": "failing"}
SIN_ENSAYO = {**BASE["last_good"], "drill_s": None}
CASOS = {
    "sano": BASE,
    "sin_retiradas": {**BASE, "retired": set(), "audit": {}},
    "sin_motivo": {**BASE, "audit": {"1.0.0": {"by": "jefatura-atencion", "reason": ""}}},
    "una_de_dos_explicada": {**BASE, "retired": {"0.9.0", "1.0.0"}},
    "sin_ensayo": {**BASE, "last_good": SIN_ENSAYO},
    "falla": FALLANDO,
    "falla_sin_auditoria": {**FALLANDO, "audit": {}},
    "falla_sin_ensayo": {**FALLANDO, "last_good": SIN_ENSAYO, "audit": {}},
}

for nombre, record in CASOS.items():
    print(nombre, assess(record))
`,
          output: `sano PASS
sin_retiradas PASS
sin_motivo MISSING:audit_entry
una_de_dos_explicada MISSING:audit_entry
sin_ensayo MISSING:rollback_drill
falla ROLLBACK_TO_LAST_GOOD
falla_sin_auditoria ROLLBACK_TO_LAST_GOOD
falla_sin_ensayo ACTIVATE_SAFE_FALLBACK`,
        },
      },
      {
        id: "S47-T4-B-E3",
        subtopicId: "S47-T4-B",
        kind: "transfer",
        title: "Decide rollback: CONTINUE o REVIEW",
        preamble:
          "- **Contexto:** el registro de modelos guarda el estado de cada versión y dos alias: `champion`, la que está en uso, y `last_good`, la de vuelta. La auditoría es una lista de líneas con todas las acciones del equipo.\n- **Meta:** escribir `decide` para que cruce el registro con la auditoría.\n- **Éxito:** las 7 líneas impresas coinciden con la salida esperada, una por caso.\n- **Límites:** no cambies el registro; una línea de otra acción no explica un retiro.",
        instruction:
          "S47-T4-B-E3 · Salida: una línea por caso, con su nombre y su decisión.\n1. Sigue el alias `last_good` hasta su versión. La vuelta está lista si su `estado` es `lista` y `ensayo_s` no pasa de `RTO_S`.\n2. Si `monitoreo` es `falla`, `ROLLBACK_TO_LAST_GOOD` o `ACTIVATE_SAFE_FALLBACK`.\n3. Si todo va bien y no hay vuelta, `REHEARSE_ROLLBACK`.\n4. Cada versión con estado `retirada` necesita una línea con `accion` igual a `retirar`. Si falta, `REVIEW_RETIREMENT`; si no, `CONTINUE`.",
        hint: "El alias da un nombre de versión; los datos están en `versiones[nombre]`.",
        hints: [
          "`{l[\"version\"] for l in auditoria if l[\"accion\"] == \"retirar\"}` son los retiros explicados.",
          "Un alias puede apuntar a una versión que alguien retiró después.",
        ],
        edgeCases: [
          "Un alias que apunta a una versión retirada.",
          "Una versión retirada cuya única línea es de su aprobación.",
          "Una versión que falla con un retiro sin explicar.",
        ],
        tests: "Imprime 7 líneas, una por caso, con la decisión que corresponde a cada uno: `CONTINUE`, `REVIEW_RETIREMENT`, `REHEARSE_ROLLBACK`, `ROLLBACK_TO_LAST_GOOD`, `ACTIVATE_SAFE_FALLBACK`.",
        feedback:
          "El starter buscaba la versión en cualquier línea de la auditoría, y la de su aprobación contaba como si explicara el retiro. Tampoco comprobaba que el alias señalara una versión utilizable.",
        retrospective:
          "Un alias es un nombre que se mueve, así que hay que seguirlo hasta los datos cada vez. Pregunta final: ¿qué tres cosas mostrarías a quien revise esta vuelta atrás? El ensayo con su tiempo, el alias antes y después, y la línea de auditoría.",
        starterCode: {
          language: 'python',
          title: "s47-t4-b-e3.py",
          code: `RTO_S = 120

# CASO-TAC-047 · Decide rollback: CONTINUE o REVIEW
# DEFECT: acepta cualquier línea de la auditoría y no mira adónde apunta el alias
def decide(registro: dict, monitoreo: str) -> str:
    if monitoreo == "falla":
        return "ROLLBACK_TO_LAST_GOOD"
    nombradas = {linea["version"] for linea in registro["auditoria"]}
    retiradas = {v for v, datos in registro["versiones"].items() if datos["estado"] == "retirada"}
    return "CONTINUE" if retiradas <= nombradas else "REVIEW_RETIREMENT"

VERSIONES = {
    "1.0.0": {"estado": "retirada", "ensayo_s": 35},
    "1.1.0": {"estado": "lista", "ensayo_s": 40},
    "1.2.0": {"estado": "en uso", "ensayo_s": None},
}
APROBAR, RETIRAR = {"accion": "aprobar", "version": "1.0.0"}, {"accion": "retirar", "version": "1.0.0"}
BASE = {  # CASO-TAC-047-4B
    "versiones": VERSIONES,
    "alias": {"champion": "1.2.0", "last_good": "1.1.0"},
    "auditoria": [APROBAR, RETIRAR],
}
A_RETIRADA = {**BASE, "alias": {"champion": "1.2.0", "last_good": "1.0.0"}}
SIN_ENSAYO = {**BASE, "versiones": {**VERSIONES, "1.1.0": {"estado": "lista", "ensayo_s": None}}}
SIN_RETIRO = {**BASE, "auditoria": [APROBAR]}
CASOS = {
    "sano": (BASE, "sano"),
    "retiro_sin_explicar": (SIN_RETIRO, "sano"),
    "alias_a_retirada": (A_RETIRADA, "sano"),
    "falla": (BASE, "falla"),
    "falla_sin_explicar": (SIN_RETIRO, "falla"),
    "falla_alias_a_retirada": (A_RETIRADA, "falla"),
    "falla_sin_ensayo": (SIN_ENSAYO, "falla"),
}

for nombre, (registro, monitoreo) in CASOS.items():
    print(nombre, decide(registro, monitoreo))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s47-t4-b-e3.py",
          code: `RTO_S = 120

def decide(registro: dict, monitoreo: str) -> str:
    versiones = registro["versiones"]
    previa = versiones[registro["alias"]["last_good"]]
    vuelta = previa["estado"] == "lista" and previa["ensayo_s"] is not None and previa["ensayo_s"] <= RTO_S
    if monitoreo == "falla":
        return "ROLLBACK_TO_LAST_GOOD" if vuelta else "ACTIVATE_SAFE_FALLBACK"
    if not vuelta:
        return "REHEARSE_ROLLBACK"
    explicadas = {linea["version"] for linea in registro["auditoria"] if linea["accion"] == "retirar"}
    meets_contract = {v for v, datos in versiones.items() if datos["estado"] == "retirada"} <= explicadas
    return "CONTINUE" if meets_contract else "REVIEW_RETIREMENT"

VERSIONES = {
    "1.0.0": {"estado": "retirada", "ensayo_s": 35},
    "1.1.0": {"estado": "lista", "ensayo_s": 40},
    "1.2.0": {"estado": "en uso", "ensayo_s": None},
}
APROBAR, RETIRAR = {"accion": "aprobar", "version": "1.0.0"}, {"accion": "retirar", "version": "1.0.0"}
BASE = {  # CASO-TAC-047-4B
    "versiones": VERSIONES,
    "alias": {"champion": "1.2.0", "last_good": "1.1.0"},
    "auditoria": [APROBAR, RETIRAR],
}
A_RETIRADA = {**BASE, "alias": {"champion": "1.2.0", "last_good": "1.0.0"}}
SIN_ENSAYO = {**BASE, "versiones": {**VERSIONES, "1.1.0": {"estado": "lista", "ensayo_s": None}}}
SIN_RETIRO = {**BASE, "auditoria": [APROBAR]}
CASOS = {
    "sano": (BASE, "sano"),
    "retiro_sin_explicar": (SIN_RETIRO, "sano"),
    "alias_a_retirada": (A_RETIRADA, "sano"),
    "falla": (BASE, "falla"),
    "falla_sin_explicar": (SIN_RETIRO, "falla"),
    "falla_alias_a_retirada": (A_RETIRADA, "falla"),
    "falla_sin_ensayo": (SIN_ENSAYO, "falla"),
}

for nombre, (registro, monitoreo) in CASOS.items():
    print(nombre, decide(registro, monitoreo))
`,
          output: `sano CONTINUE
retiro_sin_explicar REVIEW_RETIREMENT
alias_a_retirada REHEARSE_ROLLBACK
falla ROLLBACK_TO_LAST_GOOD
falla_sin_explicar ROLLBACK_TO_LAST_GOOD
falla_alias_a_retirada ACTIVATE_SAFE_FALLBACK
falla_sin_ensayo ACTIVATE_SAFE_FALLBACK`,
        },
      },
    ],
  },
  youDo: {
    title: "Proyecto: plataforma MLOps de experimentos, registro y serving (CP-N4-B + CF-4)",
    context: "Lleva un modelo desde el experimento hasta el servicio en la mesa de atención ficticia de Tacna. El vigente es una regla simple: atender primero a quien más espera. El candidato aprende a combinar espera y gravedad. Tú escribes seis funciones de decisión y completas la model card; el armado que las ejecuta en orden, mueve los alias y anota la auditoría ya está listo. El programa termina con la lista de revisiones que aún fallan.",
    objectives: [
      "Demostrar que la métrica del candidato se repite y que gana a la regla vigente en el mismo holdout.",
      "Registrar la versión solo con su firma, su archivo, su ficha y su aprobación en regla.",
      "Comprobar la paridad de features, el p95 y el respaldo antes de recibir tráfico.",
      "Decidir el canary con errores, calidad, muestra y monitores.",
      "Volver a la versión anterior con un movimiento de alias y conservar la auditoría completa.",
      "Escribir los límites y los riesgos del modelo para quien tenga que decidir si usarlo.",
    ],
    requirements: [
      "Usa solo los datos sintéticos de `CASO-TAC-047` y la biblioteca estándar.",
      "Completa `repetible`, `comparar`, `registrar`, `servible`, `decidir_canary` y `vuelta_lista` sin cambiar `desplegar`, `vigilar` ni `revisar`.",
      "La lista de revisiones pendientes queda vacía.",
      "Caso normal: con `limites` y `riesgos` escritos en `CARD`, el despliegue responde `EN USO` y el alias `champion` apunta a la 1.2.0.",
      "Caso que incumple: una versión en uso que ordena peor provoca `ROLLBACK_TO_LAST_GOOD`, y `champion` vuelve a la 1.1.0.",
      "Caso al que le falta un dato: una ficha sin texto devuelve `COMPLETE_MODEL_CARD`, y una vuelta sin ensayo termina en `ACTIVATE_SAFE_FALLBACK`.",
      "Agrega un despliegue tuyo que se detenga en un paso distinto y muestra las líneas que dejó en `auditoria`.",
      "Escribe en comentarios quién responde por el modelo, qué riesgo queda sin cubrir y qué harías antes de usar datos reales.",
    ],
    starterCode: `import hashlib
import json
import math
import random

CASE_ID = "CASO-TAC-047"
FEATURES_HOY, SLO_MS, MAX_LOTE, RTO_S = "features-v3", 200, 64, 120
MAX_ERROR, MAX_CAIDA, MIN_MUESTRA = 0.01, 0.05, 200
MONITORES = {"errores", "calidad", "drift"}
SERVICE_SIG = {"input": {"espera_h": "float", "gravedad": "float"}, "output": {"prioridad": "float"}}
SECCIONES = ("uso", "limites", "metricas", "riesgos")
CARD = {
    "uso": "ordenar solicitudes para revisión humana",
    "limites": "",   # escribe para qué no debe usarse
    "metricas": "precision@50 en holdout-v1",
    "riesgos": "",   # escribe a quién podría dejar abajo y cómo lo vigilarías
}

# --- Datos sintéticos y entrenamiento: ya están completos ---
def solicitudes(seed: int, n: int) -> list:
    azar, casos = random.Random(seed), []
    for _ in range(n):
        espera, gravedad = azar.random(), azar.random()
        urgente = 0.3 * espera + 0.7 * gravedad + azar.gauss(0, 0.15) > 0.6
        casos.append((espera, gravedad, urgente))
    return casos

TRAIN, HOLDOUT = solicitudes(1, 60), solicitudes(2, 200)

def aciertos(peso: float, casos: list, k: int) -> int:
    orden = sorted(casos, key=lambda c: peso * c[0] + (1 - peso) * c[1], reverse=True)
    return sum(urgente for _, _, urgente in orden[:k])

def entrenar(seed: int, params: dict) -> float:
    """Prueba pesos al azar y devuelve el que más acierta en TRAIN."""
    azar = random.Random(seed)
    pesos = [azar.random() for _ in range(params["intentos"])]
    return max(pesos, key=lambda peso: aciertos(peso, TRAIN, 15))

# --- Lo que escribes tú ---
def repetible(run: dict, repeticion, tolerancia) -> str:
    # Completa: PASS, MARK_RUN_NONREPRODUCIBLE o INVESTIGATE_RANDOMNESS (T1-A)
    return "PENDIENTE"

def comparar(run: dict, base) -> str:
    # Completa: PASS, KEEP_BASELINE, INVALIDATE_COMPARISON o RESTORE_LINEAGE (T1-B)
    # Aquí basta con split y metric; el commit lo revisa quien aprueba
    return "PENDIENTE"

def registrar(version: dict) -> str:
    # Completa: DENY_MODEL_PROMOTION, REJECT_MODEL_ARTIFACT, COMPLETE_MODEL_CARD,
    #           REQUEST_MODEL_APPROVAL o PASS, en ese orden de revisión (T2)
    return "PENDIENTE"

def servible(lotes: list, linea: list, tiempos: list, lote: int, respaldo_ms) -> str:
    # Completa: primero la paridad y después lote, p95 y respaldo (T3)
    return "PENDIENTE"

def decidir_canary(nuevo: dict, vigente: dict, monitores: set) -> str:
    # Completa: STOP_CANARY, COLLECT_MORE_SHADOW_EVIDENCE o PASS (T4-A)
    return "PENDIENTE"

def vuelta_lista(registro: dict) -> bool:
    # Completa: sigue el alias last_good y revisa features, estado y ensayo (T4-B)
    return False

# --- El armado de aquí abajo ya está completo: léelo, no lo cambies ---
def huella(peso: float) -> str:
    return "sha256:" + hashlib.sha256(json.dumps(peso).encode()).hexdigest()

def corrida(run_id: str, peso: float, **datos) -> dict:
    return {"id": run_id, "split": "holdout-v1", "metric": "precision@50",
            "aciertos": aciertos(peso, HOLDOUT, 50), **datos}

SEED, PARAMS = 5, {"intentos": 5}
PESO = entrenar(SEED, PARAMS)
VIGENTE = corrida("r-07", 1.0)  # la regla de hoy: primero quien más espera
CANDIDATO = corrida("r-12", PESO, seed=SEED, params=PARAMS)
VERSION = {
    "version": "1.2.0", "peso": PESO, "digest": huella(PESO), "stage": "staging",
    "signature": SERVICE_SIG, "feature_version": FEATURES_HOY, "card": CARD,
    "approval": {"approved": True, "by": "jefatura-atencion", "digest": huella(PESO)},
}
SANO = {"n": 200, "errores": 1, "aciertos": 152}
BASE_CANARY = {"n": 3800, "errores": 8, "aciertos": 1748}

def registro_nuevo() -> dict:
    versiones = {
        "1.0.0": {"estado": "retirada", "features": "features-v1", "ensayo_s": 35},
        "1.1.0": {"estado": "en uso", "features": FEATURES_HOY, "ensayo_s": 40},
        "1.2.0": {"estado": "candidata", "features": FEATURES_HOY, "ensayo_s": None},
    }
    return {"versiones": versiones, "alias": {"champion": "1.1.0", "last_good": "1.0.0"}, "auditoria": []}

def anotar(registro: dict, paso: str, decision: str) -> str:
    registro["auditoria"].append({"paso": paso, "decision": decision, "por": "guardia-ml"})
    return decision

def desplegar(registro: dict, version: dict, medicion: dict = SANO) -> str:
    """Ejecuta las revisiones en orden y se detiene en la primera que no pasa."""
    peso = entrenar(CANDIDATO["seed"], CANDIDATO["params"])
    pasos = [
        ("repetir", lambda: repetible(CANDIDATO, aciertos(peso, HOLDOUT, 50), 1)),
        ("comparar", lambda: comparar(CANDIDATO, VIGENTE)),
        ("registrar", lambda: registrar(version)),
        ("servir", lambda: servible([0.25, 0.3], [0.25, 0.1 + 0.2], [100] * 95 + [900] * 5, 16, 40)),
        ("canary", lambda: decidir_canary(medicion, BASE_CANARY, MONITORES)),
    ]
    for paso, revision in pasos:
        decision = anotar(registro, paso, revision())
        if decision != "PASS":
            return f"{paso}: {decision}"
    registro["alias"] = {"champion": version["version"], "last_good": "1.1.0"}
    registro["versiones"]["1.1.0"]["estado"] = "lista"
    return "EN USO"

def vigilar(registro: dict, medicion: dict) -> str:
    """Después del despliegue, un 5 % sigue con la regla anterior para poder comparar.
    Si la versión en uso falla, vuelve atrás o usa el respaldo."""
    if decidir_canary(medicion, BASE_CANARY, MONITORES) != "STOP_CANARY":
        return anotar(registro, "vigilar", "PASS")
    if not vuelta_lista(registro):
        return anotar(registro, "vigilar", "ACTIVATE_SAFE_FALLBACK")
    registro["alias"]["champion"] = registro["alias"]["last_good"]
    return anotar(registro, "vigilar", "ROLLBACK_TO_LAST_GOOD")

def revisar() -> list[str]:
    """Nombres de las revisiones que aún fallan."""
    completa = {**VERSION, "card": {s: "texto" for s in SECCIONES}}
    peor = {"n": 200, "errores": 1, "aciertos": 70}
    tiempos, lentos = [100] * 95 + [900] * 5, [100] * 90 + [900] * 10
    otra_firma = {**SERVICE_SIG, "input": {"espera_h": "str", "gravedad": "float"}}
    run = {"seed": 0, "params": {"intentos": 1}, "aciertos": 41}
    registro = registro_nuevo()
    llegada = desplegar(registro, completa)
    antes = dict(registro["alias"])
    respuesta = vigilar(registro, peor)
    def con_previa(estado: str, features: str, ensayo_s) -> dict:
        previa = {"estado": estado, "features": features, "ensayo_s": ensayo_s}
        return {"versiones": {"1.1.0": previa}, "alias": {"champion": "1.2.0", "last_good": "1.1.0"}}
    revisiones = {
        "repetible": [repetible(run, 41, 0), repetible(run, 45, 1), repetible({**run, "seed": None}, None, 1),
                      repetible(run, 40, None)]
        == ["PASS", "MARK_RUN_NONREPRODUCIBLE", "MARK_RUN_NONREPRODUCIBLE", "INVESTIGATE_RANDOMNESS"],
        "comparar": [comparar(CANDIDATO, VIGENTE), comparar(VIGENTE, VIGENTE), comparar(CANDIDATO, None),
                     comparar({**CANDIDATO, "split": "holdout-v2"}, VIGENTE), comparar({**CANDIDATO, "split": "train"}, None)]
        == ["PASS", "KEEP_BASELINE", "RESTORE_LINEAGE", "INVALIDATE_COMPARISON", "INVALIDATE_COMPARISON"],
        "registrar": [registrar({**completa, **cambio}) for cambio in (
            {}, {"signature": otra_firma, "approval": None}, {"stage": "production"}, {"peso": 0.5},
            {"feature_version": "features-v2"}, {"card": {"uso": "ordenar"}}, {"approval": None},
            {"approval": {"approved": True, "digest": huella(0.5)}},
            {"approval": {"approved": False, "digest": huella(PESO)}})]
        == ["PASS", "DENY_MODEL_PROMOTION", "DENY_MODEL_PROMOTION", "REJECT_MODEL_ARTIFACT", "REJECT_MODEL_ARTIFACT",
            "COMPLETE_MODEL_CARD", "REQUEST_MODEL_APPROVAL", "REQUEST_MODEL_APPROVAL", "DENY_MODEL_PROMOTION"],
        "servible": [servible([0.3], [0.1 + 0.2], tiempos, 16, 40), servible([0.3, 0.1], [0.3], tiempos, 16, 40),
                     servible([0.3], [0.6], lentos, 16, 40), servible([0.3], [0.3], lentos, 16, 40),
                     servible([0.3], [0.3], lentos, 16, None), servible([0.3], [0.3], tiempos, 128, 40),
                     servible([0.3], [0.3], tiempos, 16, None), servible([0.3], [0.3], tiempos, 16, 450),
                     servible([0.3], [0.3], lentos, 16, 450)]
        == ["PASS", "DISABLE_INCONSISTENT_SERVING", "DISABLE_INCONSISTENT_SERVING", "ACTIVATE_SAFE_FALLBACK",
            "TUNE_BATCH_OR_CAPACITY", "TUNE_BATCH_OR_CAPACITY", "REHEARSE_FALLBACK",
            "REHEARSE_FALLBACK", "TUNE_BATCH_OR_CAPACITY"],
        "canary": [decidir_canary(SANO, BASE_CANARY, MONITORES), decidir_canary(peor, BASE_CANARY, MONITORES),
                   decidir_canary({**SANO, "errores": 3}, BASE_CANARY, MONITORES),
                   decidir_canary({"n": 10, "errores": 3, "aciertos": 9}, BASE_CANARY, MONITORES),
                   decidir_canary({"n": 0, "errores": 0, "aciertos": 0}, BASE_CANARY, MONITORES),
                   decidir_canary(SANO, BASE_CANARY, {"errores"})]
        == ["PASS", "STOP_CANARY", "STOP_CANARY", "STOP_CANARY",
            "COLLECT_MORE_SHADOW_EVIDENCE", "COLLECT_MORE_SHADOW_EVIDENCE"],
        "vuelta_lista": [bool(vuelta_lista(con_previa(*previa))) for previa in (
            ("lista", FEATURES_HOY, 120), ("lista", FEATURES_HOY, None), ("lista", FEATURES_HOY, 121),
            ("lista", "features-v2", 40), ("retirada", FEATURES_HOY, 40))]
        == [True, False, False, False, False],
        "ida_y_vuelta": llegada == "EN USO" and antes["champion"] == "1.2.0"
        and respuesta == "ROLLBACK_TO_LAST_GOOD" and registro["alias"]["champion"] == "1.1.0",
        "auditoria": [linea["paso"] for linea in registro["auditoria"]]
        == ["repetir", "comparar", "registrar", "servir", "canary", "vigilar"],
    }
    return [nombre for nombre, cumple in revisiones.items() if not cumple]

registro = registro_nuevo()
print(CASE_ID, "aciertos: regla de hoy", VIGENTE["aciertos"], "candidato", CANDIDATO["aciertos"])
print("despliegue", desplegar(registro, VERSION))
print("alias", registro["alias"])
pendientes = revisar()
print("revisiones pendientes", len(pendientes), pendientes)
`,
    portfolioNote: "Este proyecto cierra CP-N4-B, el proyecto integrador «Plataforma de Datos y ML en Producción», y aporta evidencia a CF-4, el control que revisa si el despliegue se puede repetir y revertir. Guarda la salida con cero revisiones pendientes, la ficha escrita y la auditoría de tu propio caso. Para CF-4 enlaza también el digest de S44, la cola de S45 y el linaje de S46: este programa no los comprueba.",
    rubric: [
      { criterion: "Corrida repetible y comparación en el mismo holdout", weight: "20%" },
      { criterion: "Registro: firma, digest, ficha y aprobación del mismo archivo", weight: "20%" },
      { criterion: "Servicio: paridad, p95 y respaldo ensayado", weight: "15%" },
      { criterion: "Canary, rollback y auditoría", weight: "20%" },
      { criterion: "Model card con límites y riesgos concretos", weight: "15%" },
      { criterion: "Código reproducible con la biblioteca estándar y caso propio explicado", weight: "10%" },
    ],
    retrospective:
      "Antes de darlo por terminado, responde tres preguntas. (1) Cambia `SEED` y vuelve a ejecutar: ¿el candidato sigue ganando a la regla?, ¿por cuánto varía? (2) la aprobación la escribe el mismo programa que despliega; ¿qué cambiarías para que nadie pueda aprobar su propio modelo? (3) ¿Qué falta para usar datos reales? Piensa en datos personales, en permisos sobre el registro y en que aquí las mediciones del canary son números de ejemplo.",
  },
  selfCheck: {
    questions: [
      {
        question: "Una corrida obtuvo 41 aciertos con semilla 0 y parámetros anotados. Su repetición da 40 y la tolerancia acordada es 1. ¿Qué respuesta recibe?",
        options: [
          "MARK_RUN_NONREPRODUCIBLE, porque la semilla 0 equivale a no tener semilla",
          "MARK_RUN_NONREPRODUCIBLE, porque la repetición debe dar el mismo número",
          "PASS, porque está anotada y la diferencia cabe en la tolerancia",
          "INVESTIGATE_RANDOMNESS, porque la repetición salió peor que la corrida",
        ],
        correctIndex: 2,
        explanation: "La semilla 0 es un valor como cualquier otro, y por eso se pregunta con `is None`. La tolerancia existe para aceptar diferencias pequeñas. Que la repetición salga peor o mejor no cambia la distancia. Investigar la aleatoriedad corresponde cuando falta la repetición o nadie acordó la tolerancia.",
      },
      {
        question: "El candidato y el modelo vigente se midieron en holdout-v1 con precision@50, y los dos tienen 39 aciertos. ¿Qué decides?",
        options: [
          "Conservar el vigente, porque el candidato no lo supera",
          "Promover el candidato, porque se entrenó con datos más nuevos",
          "Invalidar la comparación, porque dos métricas iguales no se pueden comparar",
          "Medir los dos en train, donde la diferencia se notará más",
        ],
        correctIndex: 0,
        explanation: "La comparación es válida y termina en empate: `KEEP_BASELINE`. Cambiar de modelo tiene costo y riesgo, así que hace falta una mejora medida. Que los datos sean nuevos no la garantiza. En train los números suben para los dos y dejan de decir qué pasará con casos nuevos.",
      },
      {
        question: "Una versión en staging tiene la firma del servicio y una aprobación con el digest de otro archivo. ¿Qué respuesta recibe?",
        options: [
          "PASS, porque la firma es correcta y la jefatura ya aprobó",
          "REQUEST_MODEL_APPROVAL, porque nadie ha revisado este archivo",
          "DENY_MODEL_PROMOTION, porque la jefatura rechazó esta versión",
          "REJECT_MODEL_ARTIFACT, porque el modelo pide otras features",
        ],
        correctIndex: 1,
        explanation: "La aprobación pertenece al contenido que alguien revisó, y ese contenido es otro. Darle PASS publicaría un archivo sin revisar. Tampoco hay un rechazo: nadie ha contestado sobre este archivo. Las features no intervienen en el dato que se muestra.",
      },
      {
        question: "El digest anotado coincide con la huella calculada del archivo y las features tienen la misma versión. La ficha no dice nada sobre los riesgos. ¿Qué haces?",
        options: [
          "Servir el modelo y completar la ficha cuando alguien pregunte",
          "Rechazar el archivo y volver a entrenar el modelo",
          "Copiar los riesgos de la ficha de otro modelo del equipo",
          "Completar la ficha antes de servir el modelo",
        ],
        correctIndex: 3,
        explanation: "El archivo está bien, así que la acción es `COMPLETE_MODEL_CARD`. Servirlo mientras tanto deja a la gente sin saber cuándo desconfiar del orden. Volver a entrenar no escribe la sección que falta, y los riesgos de otro modelo describen otros datos.",
      },
      {
        question: "Las rutas por lotes y en línea dan el mismo vector, pero una feature usa un dato registrado después de la decisión. ¿Qué respuesta corresponde?",
        options: [
          "PASS, porque la paridad demuestra que las dos rutas calculan bien",
          "TRACE_FEATURE_PIPELINE, porque falta ejecutar las pruebas de contrato",
          "DISABLE_INCONSISTENT_SERVING, porque hay leakage aunque los vectores coincidan",
          "PASS, si las pruebas de contrato de valores vacíos y unidades pasaron",
        ],
        correctIndex: 2,
        explanation: "La paridad dice que las dos rutas coinciden, y pueden coincidir en el mismo error. Un dato posterior a la decisión no existe cuando llega una solicitud real. Las pruebas de vacíos y unidades no miran la hora. El rastreo corresponde cuando faltan pruebas, y aquí el fallo ya se ve.",
      },
      {
        question: "El p95 supera el SLO y hay un respaldo ensayado que respondió en 40 ms. ¿Qué acción corresponde?",
        options: [
          "Activar el respaldo mientras se corrige la causa",
          "Esperar a que el promedio también supere el SLO",
          "Aumentar el lote para que la máquina atienda más casos",
          "Repetir el ensayo del respaldo antes de usarlo",
        ],
        correctIndex: 0,
        explanation: "Con un respaldo probado, `ACTIVATE_SAFE_FALLBACK` protege a quienes esperan ahora. El promedio tarda en moverse porque esconde a los más lentos. Un lote mayor alarga la espera de cada solicitud, y el ensayo ya está hecho: repetirlo solo retrasa la acción.",
      },
      {
        question: "Un canary lleva 10 solicitudes y 3 terminaron en error. La muestra mínima es 200 y el límite, 1 %. ¿Qué haces?",
        options: [
          "Esperar a las 200 solicitudes para tener una tasa fiable",
          "Detenerlo ahora, aunque la muestra sea pequeña",
          "Subirlo al 10 % para reunir la muestra más rápido",
          "Sumar los errores del modelo vigente para ampliar la muestra",
        ],
        correctIndex: 1,
        explanation: "La muestra mínima hace falta para aprobar. Para detener basta un daño visible, porque parar cuesta poco y se puede volver a empezar. Esperar o subir el tráfico expone a más personas al fallo, y mezclar los dos grupos esconde los errores del modelo nuevo.",
      },
      {
        question: "La versión en uso falla. La anterior es compatible y su ensayo de vuelta cupo en el RTO, pero falta la nota de auditoría de una versión retirada hace un mes. ¿Qué va primero?",
        options: [
          "Completar la nota, porque sin auditoría no se puede mover ningún alias",
          "Activar el respaldo de reglas, porque la auditoría está incompleta",
          "Borrar los datos de la versión retirada, para que no haga falta la nota",
          "Volver a la versión anterior, y después completar la nota",
        ],
        correctIndex: 3,
        explanation: "Hay personas afectadas y un camino de vuelta listo: `ROLLBACK_TO_LAST_GOOD`. La nota explica un retiro antiguo y puede escribirse una hora después. El respaldo es para cuando no hay adónde volver, y borrar la versión destruye justo lo que la nota debía explicar.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "MLflow",
        url: "https://mlflow.org/docs/latest/",
        note: "Seguimiento de experimentos, registro y servicio de modelos",
      },
      {
        label: "MLflow Tracking",
        url: "https://mlflow.org/docs/latest/tracking.html",
        note: "Qué guarda una corrida: parámetros, métricas y artefactos",
      },
      {
        label: "MLflow Model Registry",
        url: "https://mlflow.org/docs/latest/model-registry.html",
        note: "Versiones, alias y etiquetas",
      },
      {
        label: "MLflow Model Registry — workflows",
        url: "https://mlflow.org/docs/latest/ml/model-registry/workflow.html",
        note: "Cómo mover el alias champion y por qué los stages quedaron obsoletos",
      },
      {
        label: "Rules of Machine Learning (Google)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml/",
        note: "Causas del skew entre entrenamiento y servicio, y cómo vigilarlo",
      },
      {
        label: "Canarying Releases (Google SRE)",
        url: "https://sre.google/workbook/canarying-releases/",
        note: "Por qué el canary se compara con un grupo de control en las mismas horas",
      },
      {
        label: "Istio — Mirroring",
        url: "https://istio.io/docs/tasks/traffic-management/mirroring/",
        note: "Tráfico en sombra: se envía una copia y se descarta la respuesta",
      },
      {
        label: "KServe",
        url: "https://kserve.github.io/website/latest/",
        note: "Servicio de modelos y canary sobre Kubernetes",
      },
      {
        label: "Feast feature store",
        url: "https://github.com/feast-dev/feast",
        note: "Un catálogo de features compartido por entrenamiento y servicio",
      },
      {
        label: "Google Model Cards",
        url: "https://modelcards.withgoogle.com/about",
        note: "Uso previsto, métricas y límites de un modelo",
      },
      {
        label: "scikit-learn: control de la aleatoriedad",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        note: "Qué fija random_state y qué no",
      },
      {
        label: "sklearn model evaluation",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        note: "Métricas comparables entre corridas",
      },
      {
        label: "TFX / ML Metadata (concepts)",
        url: "https://www.tensorflow.org/tfx/guide/mlmd",
        note: "Linaje de los artefactos de un modelo",
      },
      {
        label: "Google MLOps whitepaper",
        url: "https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning",
        note: "Niveles de automatización en MLOps",
      },
      {
        label: "NIST AI RMF",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        note: "Gestión de riesgos y supervisión humana",
      },
    ],
    books: [
      { label: "Building Machine Learning Powered Applications", note: "Serving y feedback loops" },
      { label: "Site Reliability Engineering", note: "SLO, canary y rollback" },
    ],
    courses: [
      { label: "Coursera MLOps courses", url: "https://www.coursera.org/courses?query=mlops", note: "Experiment tracking y deployment" },
      { label: "MIT 6.100 L", url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/", note: "Contratos verificables" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python/", note: "Tests y proyectos reproducibles" },
      { label: "Py4E", url: "https://www.py4e.com", note: "Stdlib-first progressive disclosure" },
      { label: "SRE release engineering", url: "https://sre.google/sre-book/release-engineering/", note: "Canary y rollback conceptual" },
    ],
  },
}
