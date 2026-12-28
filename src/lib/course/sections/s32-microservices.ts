/**
 * S32 — Feature engineering y pipelines sin leakage
 *
 * The filename and the exported id ("microservices") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section32: CourseSection = {
  id: "microservices",
  index: 32,
  title: "Feature engineering y pipelines sin leakage",
  shortTitle: "Features sin leakage",
  tagline:
    "Una tabla de features versionada que transforma igual al entrenar y al servir, sin datos del futuro ni etiquetas de la decisión. Ritmo sugerido: unas 9 h para la ruta completa de esta sección según la calibración actual.",
  estimatedHours: 9,
  level: "Integración avanzada",
  phase: 2,
  icon: "TableProperties",
  accentColor: "bg-gradient-to-br from-indigo-500 to-violet-800",
  jobRelevance:
    "Las features mal hechas filtran el futuro (usan datos que solo existirán después de la decisión) y producen modelos que fallan en producción. Aquí aprendes a construir una tabla de features versionada con la misma lógica en entrenamiento e inferencia, sin timestamps futuros ni labels de decisión. Las features de grafo o contacto compartido son señales para el modelo o la cola humana, no etiquetas de fraude ni de parentesco.",
  learningOutcomes: [
    { text: "Diseñar un feature catalog, la lista de columnas numéricas, categóricas y de texto que el modelo acepta, y comprobar que cada columna de una fila está en él antes del ajuste. Evidencia: `catalog_ok` y la lista `unknown_keys`." },
    { text: "Marcar los valores ausentes con un indicador y rellenarlos con la mediana de train. Estandarizar con el z-score, (x − μ) / σ, usando la media μ y la desviación σ de train sin recalcularlas; demostrar `silent_fill=False`." },
    { text: "Construir features relacionales (dirección compartida, grado y camino mínimo en el grafo) sin usar la etiqueta de la decisión como entrada." },
    { text: "Calcular conteos y frecuencias en ventanas half-open [t−w, t), que incluyen t−w y excluyen el instante t de la decisión, documentadas en el catálogo." },
    { text: "Componer transformers propios con fit→transform (fit aprende el estado en train, transform lo aplica) y una cadena por tipo de columna, numérica o categórica." },
    { text: "Persistir el estado del ajuste (mediana, vocabulario, versión) como JSON con id `fs-vN` y reutilizarlo en el lote de serve." },
    { text: "Partir por tiempo y excluir del test las entidades que train ya vio, con un informe de split: `n_train`, `n_test` y overlap de entidades = 0." },
    { text: "Escanear los nombres que delatan la respuesta (`label`, `decision`), alertar del skew train–serve (la misma feature con otra distribución en producción) y promover solo con un id `fs-vN` válido." },
  ],
  theory: [
    {
            heading: "El modelo que brilla en el notebook y se derrumba en producción",
      paragraphs: [
        "El AUC (una medida de 0 a 1 de qué tan bien el score ordena los casos positivos por encima de los negativos: 1 es perfecto y 0,5 es azar) era excelente. Se despliega, y el score colapsa. No hubo un error de código ni un cambio de datos: el modelo entrenó con información que, en el momento real de decidir, todavía no existía. Eso es **leakage**, y es el fallo más caro de esta parte del curso porque no lanza ninguna excepción — solo produce una promesa que la realidad no cumple.",
        "Vale la pena ver el mecanismo en concreto, porque enunciado suena obvio y en la práctica no lo es. Un notebook cuenta eventos con `ts <= t`, incluyendo el instante mismo de la decisión; el AUC sube. En producción, con la ventana correcta, ese conteo es otro. Segunda variante, más sutil: la mediana usada para normalizar se calculó sobre todo el dataset, entrenamiento y prueba juntos — así que el conjunto de prueba influyó en cómo se transformó a sí mismo.",
        "De ahí sale la pregunta que hay que hacerle a cada feature, una por una: **¿este valor existiría, con este número, en el instante en que el sistema tiene que decidir?** Si la respuesta necesita un «bueno, en realidad…», la feature no entra.",
        "Hay un segundo tipo de fuga que no tiene que ver con el tiempo sino con la respuesta. Una columna llamada `decision_final` o `label_revisado` describe el resultado que intentas predecir. Entrenar con ella da métricas perfectas y un modelo inútil, porque en el momento de predecir esa columna está vacía.",
        "La consecuencia práctica ordena toda la sección: la transformación que aplicas al entrenar y la que aplicas al servir tienen que ser **la misma pieza de código**, no dos implementaciones que se parecen. Cuando son dos, divergen, y la divergencia se nota como una caída de rendimiento sin causa aparente. Trabajas con eventos y el grafo sintético que viene de S31.",
      ],
      callout: {
        type: "info",
        title: "Qué debe cumplir la tabla de features",
        content:
          "La misma transformación al entrenar y al servir (train≡serve), sin leakage temporal ni de etiqueta. Trabajas solo con datos sintéticos del caso Red Andina y del workbench CP-N3-B, sin PII real.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Este bloque resume, para consulta rápida, qué entregas al terminar y con qué criterio se da por cerrada la sección.",
        "**Producto incremental.** Un catálogo de features y transformadores cuyo ajuste y aplicación son idénticos en entrenamiento e inferencia, sin información futura ni etiquetas de decisión usadas como feature. La entrada son los eventos y el grafo sintético que continúa el de S31 — dirección compartida, teléfono compartido, transferencias.",
        "**Criterio de cierre.** Equivalencia entre entrenamiento y servicio, sin fuga temporal ni de etiqueta. Si quedan timestamps futuros en las features, la sección no se considera superada. Solo datos sintéticos.",
      ],
    },
    {
      heading: "Diccionario mínimo de la sección",
      paragraphs: [
        "**Leakage:** usar en el entrenamiento información que no existiría en el momento de decidir — el futuro, o la etiqueta. La **contaminación del split** es pariente pero no es lo mismo: cuando una misma entidad aparece en train y en test, la información sí existía en el momento de la decisión; lo que falla es la evaluación, porque el modelo puede reconocer la entidad en vez de generalizar. Se arreglan en sitios distintos: la fuga, revisando cómo se construye el feature; la contaminación, agrupando el split por entidad. **Train≡serve:** el código y el estado (mediana, vocabulario, μ/σ) que transforman filas en train son los mismos que en inferencia. Si solo el notebook de train conoce un fill o un vocab, hay skew silencioso.",
        "**Ventana half-open [t−w, t):** cuenta eventos con timestamp ≥ t−w y **estrictamente < t**; no incluye el instante de decisión. **Feature set `fs-vN`:** identificador versionado del catálogo + transformers fit; un cambio de vocab o schema sube N. **Skew train–serve:** divergencia de distribuciones o de lógica entre entrenamiento e inferencia; se monitorea (p. ej. |mean_serve − mean_train| > tol).",
        "**Fail-closed en features:** si falta catálogo, estado fit o ventana documentada, no inventes valores: devuelve `REQUEST_*` (pedir el prerequisito). Si detectas futuro, label-as-feature, silent fill u overlap de entidades, devuelve `REJECT_*` (incumplimiento demostrado). Ausencia ≠ incumplimiento.",
      ],
      callout: {
        type: "tip",
        title: "Cómo leer este diccionario",
        content:
          "Vuelve aquí cuando veas train≡serve, half-open, fs-vN o skew. Cada subtema reutiliza estas definiciones con un mini-demo computable.",
      },
    },
    {
      heading: "Features numéricas, categóricas y de texto",
      subtopicId: "S32-T1-A",
      paragraphs: [
        "Diseña con **semántica temporal**: ¿la feature está **disponible en el instante t de la decisión**? Las numéricas (montos, conteos), las categóricas (canal, región) y las de texto viven en un **feature catalog**. Es un registro que guarda, para cada columna, su tipo (dtype) y qué hacer si falta (su política de ausentes). Una columna inventada solo en serve rompe train≡serve y suele delatar un notebook improvisado.",
        "La función recibe el schema, que agrupa las columnas por tipo, y una fila; devuelve las numéricas y la lista de columnas que no están en el catálogo. El criterio es tener el **catálogo completo antes del ajuste**, porque una feature desconocida en serve no tiene estado aprendido que aplicar. El texto crudo `note` entra al catálogo como columna de entrada. A su lado, el catálogo documenta el derivado `note_len` (su longitud) con la fórmula que lo calcula, para que train y serve obtengan el mismo número.",
        "Aplicación al caso sintético Red Andina: el schema tiene la numérica `amount_7d`, la categórica `canal` y el texto `note`, con su derivado `note_len`. La fila de serve trae además `unknown_feat`, que no está en el catálogo. Por eso el resultado es `REJECT_UNKNOWN_FEATURE`, en lugar de un ajuste que ignora la columna en silencio.",
      ],
      code: {
        language: 'python',
        title: "catalog.py",
        code: `def catalog_check(schema: dict, row: dict) -> tuple:
    known = set(schema["numeric"] + schema["categorical"] + schema["text"])
    unknown_keys = sorted(k for k in row if k not in known)
    # note_len es el derivado documentado de note: train y serve lo calculan igual
    note_len = len(row["note"]) if "note" in row else 0
    catalog_ok = len(unknown_keys) == 0
    return sorted(schema["numeric"]), note_len, catalog_ok, unknown_keys

schema = {"numeric": ["amount_7d"], "categorical": ["canal"], "text": ["note"]}
row = {"amount_7d": 10.0, "canal": "app", "note": "hola mundo"}
nums, note_len, ok, unknown = catalog_check(schema, row)
print(nums)
print("note_len", note_len)
print("catalog_ok", ok, "unknown", unknown)
serve_row = {"amount_7d": 3.0, "canal": "web", "unknown_feat": 1}
_, _, ok, unknown = catalog_check(schema, serve_row)
print("serve", "PASS" if ok else "REJECT_UNKNOWN_FEATURE", unknown)`,
        output: `['amount_7d']
note_len 10
catalog_ok True unknown []
serve REJECT_UNKNOWN_FEATURE ['unknown_feat']`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Contrato local — catálogo y keys. Si el catálogo existe y el row lo viola: `REJECT_UNKNOWN_FEATURE`. Si falta el catálogo: `REQUEST_CATALOG`.",
      },
    },
    {
      heading: "Missing indicators, escalamiento y encoding",
      figure: {
        id: "S32-feature-pipeline",
        caption:
          "Llamar a fit_transform (ajustar y transformar en un solo paso) sobre todo el dataset pone el ajuste antes del split: el test influye en su propia transformación.",
        alt:
          "Cuatro etapas —split, fit, transform, evaluar— con la frontera dibujada tras el split.",
      },
      subtopicId: "S32-T1-B",
      paragraphs: [
        "Un **missing indicator** (1 si el valor era ausente) junto al relleno con la mediana o la moda **de train** preserva la **señal de ausencia**. Rellenar sin indicador es **silent fill**, y sus dos formas habituales fallan de manera distinta. Con la mediana del set completo sí hay fuga: esa mediana vio el test y entra en la transformación. Con 0 no la hay, porque el test no interviene, pero escondes la ausencia y desplazas la distribución. Ninguna de las dos es aceptable sin indicador, y solo la primera contamina.",
        "El **z-score** (puntuación estándar) expresa cada valor como su distancia a la media, medida en desviaciones estándar: z = (x − μ) / σ, con μ la media y σ la desviación estándar. Ambas se calculan **solo con train**, en el ajuste, y quedan congeladas. Si las recalculas sobre el conjunto de prueba, la prueba influye en su propia transformación, y eso es leakage. En cambio, recalcularlas sobre un lote de producción aplica una transformación distinta de la que el modelo aprendió: eso es skew, el fallo que describe el bloque de persistencia. En sklearn, `fit_transform` ajusta y transforma en un solo paso; llamarlo sobre todo el dataset, antes del split, comete esa fuga.",
        "La función recibe una serie con `None` y el estado aprendido en train (relleno, μ y σ); devuelve el indicador, la serie rellena y su z. El **one-hot** convierte una columna categórica en una columna por categoría: marca con 1 la categoría de cada fila y con 0 las demás. Con una columna `unknown` sigue la misma idea: usa el vocabulario de train y envía las categorías nuevas a `unknown`, en vez de aprenderlas del lote de serve.",
        "Aplicación al caso sintético Red Andina: los montos de train son `[0, 0, 4, 4]`, con mediana 2, media μ=2 y desviación σ=2. La serie `[1, None, 3]` se marca, se rellena con 2 y se estandariza con esos valores congelados: z vale `[-0.5, 0.0, 0.5]`. El bloque `# Error` recalcula μ y σ sobre la propia serie, y los mismos montos reciben otros z. `silent_fill` queda en False porque el indicador viaja junto al valor.",
      ],
      code: {
        language: 'python',
        title: "missing_scale.py",
        code: `from statistics import fmean, median, pstdev

def fit_stats(train):
    return {"fill": median(train), "mu": fmean(train), "sd": pstdev(train)}

def missing_and_scale(vals, stats):
    ind = [v is None for v in vals]
    filled = [stats["fill"] if v is None else float(v) for v in vals]
    # μ y σ vienen del ajuste en train; no se recalculan sobre esta serie
    z = [(x - stats["mu"]) / stats["sd"] for x in filled]
    return ind, filled, z

vals = [1, None, 3]
stats = fit_stats([0, 0, 4, 4])
print("train", stats)
ind, filled, z = missing_and_scale(vals, stats)
print(ind, filled)
print("z", z)
print("silent_fill", None in vals and not any(ind))
# Error: recalcular μ y σ sobre la serie que se transforma
refit = fit_stats(filled)
print("z_recalculado", [round((x - refit["mu"]) / refit["sd"], 3) for x in filled])`,
        output: `train {'fill': 2.0, 'mu': 2.0, 'sd': 2.0}
[False, True, False] [1.0, 2.0, 3.0]
z [-0.5, 0.0, 0.5]
silent_fill False
z_recalculado [-1.225, 0.0, 1.225]`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Contrato local — indicator y stats de train. Si rellenas sin marcar la ausencia: `REJECT_SILENT_FILL`. Si falta la mediana de train: `REQUEST_MEDIAN`.",
      },
    },
    {
      heading: "Contacto compartido, distancia y features de grafo",
      subtopicId: "S32-T2-A",
      paragraphs: [
        "Las features **relacionales** resumen evidencia del grafo de S31: `shared_address` (dos entidades comparten dirección), el grado o *degree* (cuántos vecinos tiene un nodo) y el camino mínimo o *min path* (cuántas aristas separan dos nodos). **No** conviertas el score de matching ni la centralidad en label de parentesco o fraude: son inputs para el modelo o la cola, no veredictos. Un path ausente se codifica con default alto (p. ej. 99), no con inventar aristas. El mini-fixture de vecinos y paths que usas aquí es la misma forma conceptual del grafo de evidencia de S31 (contacto compartido, aristas sintéticas), empaquetado como columnas de feature — no como veredicto.",
        "La función recibe los atributos de dos entidades, la lista de vecinos y la tabla de caminos; devuelve `shared` (0 o 1), el grado y la longitud del camino, con 99 si falta. El error que se rechaza es usar una **etiqueta de decisión** o un dato posterior al resultado como feature, por ejemplo `label_fraud` o `decision_final`. Solo entran la topología y los atributos **observados en t**; si falta el grafo, pide `REQUEST_GRAPH_FEAT` en lugar de inventar `degree=0`.",
        "Aplicación al caso sintético Red Andina: `shared_address=1` porque las dos entidades comparten `Av1`, y el grado de E1 es 2 (vecinos `E2` y `E3`). El camino E1–E9 no está en la tabla, así que vale 99. Un 0 sería engañoso, porque 0 aristas significa que E1 y E9 son el mismo nodo, la máxima cercanía posible. El 99 queda lejos de cualquier camino real, y el modelo lo aprende como «sin camino conocido». Estas features alimentan el score o la cola humana, **nunca** un veredicto de parentesco o fraude.",
      ],
      code: {
        language: 'python',
        title: "graph_feat.py",
        code: `def graph_feats(a: dict, b: dict, neighbors: dict, paths: dict, e="E1", other="E9") -> tuple:
    shared = int(a.get("addr") == b.get("addr"))
    degree = len(neighbors.get(e, []))
    key = e + "-" + other
    path = paths.get(key, 99)
    return shared, degree, path

# mini-fixture alineado al grafo de evidencia S31 (sintético, sin PII real)
shared, degree, path = graph_feats(
    {"addr": "Av1"},
    {"addr": "Av1"},
    {"E1": ["E2", "E3"]},
    {"E1-E2": 1},  # E1-E9 ausente → default 99
)
print("shared", shared)
print("degree", degree)
print("path", path)`,
        output: `shared 1
degree 2
path 99`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Contrato local — features de grafo. Si usas label de decisión como input: `REJECT_LABEL_AS_FEATURE`. Si falta el grafo: `REQUEST_GRAPH_FEAT`.",
      },
    },
    {
      heading: "Ventanas temporales y frecuencia",
      figure: {
        id: "S32-leakage",
        caption:
          "El mismo feature, la misma fórmula. La única diferencia es dónde termina la ventana, y esa diferencia es toda la fuga.",
        alt:
          "Dos barras horizontales sobre una línea vertical que marca el corte temporal entre train y test. La barra superior, en rojo, cruza el corte y se extiende sobre la zona de test con la nota «ya leyó el futuro». La inferior, en verde, se detiene exactamente en el corte.",
      },
      subtopicId: "S32-T2-B",
      paragraphs: [
        "Ventanas **half-open** `[t−w, t)` cuentan eventos **sin** incluir el instante de decisión `t`. Incluir `ts==t` o **futuro** es **leakage temporal clásico**: el modelo “ve” el outcome o el mismo evento de decisión. Documenta la política en el feature catalog para que train y serve no diverjan.",
        "La función recibe la lista de timestamps `ts`, el instante `t` y el ancho `w`; devuelve el conteo en la ventana, y con él se calcula la frecuencia por canal. El error es contar algún `ts >= t`. Por eso la política half-open se **documenta** y se prueba con un único evento situado justo en `t`: una función correcta no lo cuenta. Compara también el conteo **cerrado** (mal) con el **half-open** (bien) en el mismo fixture; si el score offline solo sube con el cerrado, sospecha leakage.",
        "Aplicación al caso sintético Red Andina: eventos `[1, 2, 3, 5]` con `t=5` y `w=3`. La ventana half-open cuenta `2` y `3` (`count=2`), y la cerrada contaría también `5` (`count=3`). La frecuencia por canal se calcula solo con los eventos de la ventana: de `2` (web) y `3` (app) sale una frecuencia de `app` de 0.5.",
      ],
      code: {
        language: 'python',
        title: "window.py",
        code: `def window_count(events, t, w, closed=False):
    if closed:
        return sum(1 for ts in events if t - w <= ts <= t)  # mal: incluye t
    return sum(1 for ts in events if t - w <= ts < t)  # bien: half-open

events, t, w = [1, 2, 3, 5], 5, 3
canal = {1: "web", 2: "web", 3: "app", 5: "app"}
count = window_count(events, t, w)
bad = window_count(events, t, w, closed=True)
# prueba de la política: un único evento justo en t no debe contarse
includes_t = window_count([t], t, w) > 0
includes_t_closed = window_count([t], t, w, closed=True) > 0
in_window = [ts for ts in events if t - w <= ts < t]
freq_app = sum(1 for ts in in_window if canal[ts] == "app") / len(in_window)
print("count", count, "closed_bad", bad)
print("includes_t", includes_t, "closed", includes_t_closed)
print("freq_app", freq_app)`,
        output: `count 2 closed_bad 3
includes_t False closed True
freq_app 0.5`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Contrato local — ventana half-open. Si incluyes el instante t o el futuro: `REJECT_FUTURE_TS`. Si falta el ancho w: `REQUEST_WINDOW`.",
      },
    },
    {
      heading: "Transformers custom y cadena fit→transform",
      subtopicId: "S32-T3-A",
      paragraphs: [
        "Un **transformer** tiene `fit` (aprende estado) y `transform` (aplica). Encadenar fill luego scale exige `fitted=True`; **transform antes de fit debe fallar** de forma explícita — no silent default en serve. En sklearn el mismo contrato se formaliza con `Pipeline` (pasos en serie) y `ColumnTransformer` (pasos por columnas); aquí lo modelamos en Python puro para ver el contrato sin magia de librería y sin riesgo de APIs no instaladas en el workbench.",
        "La entrada es una serie categórica, o un lote con varias columnas, y la lista de pasos. La salida es la moda aprendida, la serie con cada `None` reemplazado por esa moda y un error si el transformer no se ajustó. Para columnas de tipos distintos, un **router por tipo** (análogo de ColumnTransformer) aplica relleno y escala a las numéricas y la moda a las categóricas. Un **MiniPipeline** encadena pasos con un solo `fit` y un solo `transform`, la idea de sklearn Pipeline en pocas líneas.",
        "El criterio es una **secuencia determinista**: el mismo train debe dar el mismo estado en cada ejecución. Por eso la moda se calcula con `statistics.mode` sobre los valores no ausentes, que en un empate devuelve el primero que aparece en los datos. La versión corta `max(set(xs), key=xs.count)` no lo garantiza, porque el orden de un `set` de strings cambia de un proceso a otro. Además cuenta `None` como un valor más, y un train con muchos ausentes aprendería `None` como moda.",
        "Aplicación al caso sintético Red Andina: moda de canal `app`; cadena numérica fill0 luego *2 sobre montos; `not_fitted` levanta error si transform se llama antes de fit. Cuando migres a sklearn en el stack de producción, reutilizas el mismo orden mental: fit solo en train, transform en serve con estado congelado.",
      ],
      code: {
        language: 'python',
        title: "transformer.py",
        code: `from statistics import mode

class ModeImputer:
    def __init__(self):
        self.mode = None
    def fit(self, xs):
        seen = [x for x in xs if x is not None]
        if not seen:
            raise ValueError("train sin valores: no hay moda que aprender")
        # en un empate, mode devuelve el primero que aparece: el mismo en cada ejecución
        self.mode = mode(seen)
        return self
    def transform(self, xs):
        if self.mode is None:
            raise RuntimeError("not fitted")
        return [self.mode if x is None else x for x in xs]

class MiniPipeline:
    """Analogía de sklearn.Pipeline: fit en orden, transform en orden."""
    def __init__(self, steps):
        self.steps = steps  # lista de (nombre, transformer)
    def fit(self, xs):
        for _, t in self.steps:
            t.fit(xs)
            xs = t.transform(xs)
        return self
    def transform(self, xs):
        for _, t in self.steps:
            xs = t.transform(xs)
        return xs

def column_router(batch, numeric_cols, cat_cols, num_state, cat_imputer):
    out = {}
    for c in numeric_cols:
        fill = num_state["fill"]
        out[c] = [(fill if v is None else v) * num_state["scale"] for v in batch[c]]
    for c in cat_cols:
        out[c] = cat_imputer.transform(batch[c])
    return out

imp = ModeImputer().fit(["app", "app", "web"])
print(imp.transform([None, "web"]))
pipe = MiniPipeline([("impute", ModeImputer())])
print("pipe", pipe.fit(["app", "app", "web"]).transform([None, "web"]))
routed = column_router(
    {"amount": [None, 3], "canal": [None, "web"]},
    ["amount"], ["canal"],
    {"fill": 0, "scale": 2},
    imp,
)
print("amount", routed["amount"], "canal", routed["canal"])
print("empate", ModeImputer().fit(["web", "app", None, None]).mode)`,
        output: `['app', 'web']
pipe ['app', 'web']
amount [0, 6] canal ['app', 'web']
empate web`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Contrato local — fit→transform y router por columnas. Si transformas sin fit: `REJECT_TRANSFORM_BEFORE_FIT`. Si falta el state de fit: `REQUEST_FIT_STATE`.",
      },
    },
    {
      heading: "Fit, transform y persistencia del estado",
      subtopicId: "S32-T3-B",
      paragraphs: [
        "El **estado** (mediana, vocab, μ/σ) se serializa a JSON y se **reutiliza en serve**. Si el vocab o el schema cambian, hay **version bump** del feature set (`fs-v1` → `fs-v2`). Aplicar la mediana de train al batch de serve evita **skew silencioso**. Y conviene llamarlo por su nombre, porque no es leakage: reestimar en inferencia no contamina el entrenamiento con nada, aplica una transformación distinta de la que el modelo aprendió. El síntoma también es distinto — la fuga infla tus métricas offline, el skew las deja intactas y degrada en producción. **joblib** almacena objetos de Python en un archivo binario y, en producción, cumple el rol de este JSON; **pickle** almacena esos objetos del mismo modo. Cargar un archivo pickle o joblib ejecuta código, así que solo se cargan archivos que tu propio equipo generó y guardó en un lugar de confianza. La documentación de `pickle` lo advierte en un recuadro rojo. El JSON de esta sección no ejecuta nada al cargarse y se inspecciona a ojo.",
        "La entrada es un diccionario de estado con `median` y `version`; la salida es ese estado tras la ida y vuelta por JSON y el lote de serve con la mediana aplicada. El error es servir **sin versión** o con la versión vacía. El criterio exige `fs-vN` en los artefactos, schema congelado y la misma función de aplicación en train e inferencia. Un serve sin `version` es `REJECT_UNVERSIONED`; sin JSON de estado, `REQUEST_STATE_JSON`.",
        "Aplicación al caso sintético Red Andina: state `median=2`, `version=fs-v1` sobrevive al round-trip; al batch de serve `[None, 4]` se aplica → `[2, 4]`. Si mañana el vocab de `canal` crece, subes a `fs-v2` y el baseline S33 debe citar el id nuevo — no reutilizar el viejo en silencio. Este artefacto JSON es el **contrato de entrada** del baseline de S33.",
      ],
      code: {
        language: 'python',
        title: "persist.py",
        code: `import json

def load_state(state: dict) -> dict:
    return json.loads(json.dumps(state))

def apply_median(batch, state):
    m = state["median"]
    return [m if x is None else x for x in batch]

loaded = load_state({"median": 2, "version": "fs-v1"})
print(loaded["median"])
print("version", loaded["version"])
print("serve", apply_median([None, 4], loaded))`,
        output: `2
version fs-v1
serve [2, 4]`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Contrato local — state versionado. Si sirves sin version: `REJECT_UNVERSIONED`. Si falta el JSON de state: `REQUEST_STATE_JSON`.",
      },
    },
    {
      heading: "Split por entidad, grupo y tiempo",
      subtopicId: "S32-T4-A",
      paragraphs: [
        "El **split temporal** (`train ts < cutoff`) impide que train vea el futuro, pero no basta: una entidad con filas a ambos lados del corte queda en train y en test. Eso es la **contaminación del split** del diccionario. El modelo reconoce la entidad en vez de aprender un patrón que generalice, y la evaluación sale optimista. En un workbench de investigación relacional eso infla el AUC offline y genera colas que confían en scores irreales.",
        "La defensa combina tiempo y entidad: después del corte, el test conserva solo las entidades que train no vio, y el informe dice cuántas filas descartó. La función recibe filas con `ts` y `entity`; devuelve las particiones y el `overlap`, la cantidad de entidades presentes en ambas. Un gate de promote con `overlap > 0` falla, y el informe muestra `n_train`, `n_test` y `overlap` como números, no como un «ok» suelto. Cuando los datos no tienen orden temporal, sklearn ofrece `GroupKFold` y `GroupShuffleSplit`, que asignan cada grupo entero a un solo lado.",
        "Aplicación al caso sintético Red Andina: con corte `'2026-02-01'`, e1 tiene filas en enero y en febrero. El split solo por tiempo da `overlap 1`, y el gate respondería `REJECT_ENTITY_OVERLAP`. Al excluir del test a e1 queda `overlap 0` con una fila descartada, y sobre ese split se entrena el baseline de S33.",
      ],
      code: {
        language: 'python',
        title: "split.py",
        code: `def time_split(rows, cut):
    train = [r for r in rows if r["ts"] < cut]
    test = [r for r in rows if r["ts"] >= cut]
    return train, test

def entities(rows):
    return {r["entity"] for r in rows}

def time_group_split(rows, cut):
    train, test = time_split(rows, cut)
    seen = entities(train)
    clean_test = [r for r in test if r["entity"] not in seen]
    return train, clean_test, len(test) - len(clean_test)

rows = [
    {"ts": "2026-01-10", "entity": "e1"},
    {"ts": "2026-01-20", "entity": "e2"},
    {"ts": "2026-02-05", "entity": "e1"},
    {"ts": "2026-02-10", "entity": "e3"},
]
# Error: solo tiempo; e1 queda a ambos lados del corte
train, test = time_split(rows, "2026-02-01")
print("solo_tiempo n_train", len(train), "n_test", len(test), "overlap", len(entities(train) & entities(test)))
# Corrección: tiempo y entidad
train, test, dropped = time_group_split(rows, "2026-02-01")
print("tiempo_y_entidad n_train", len(train), "n_test", len(test), "overlap", len(entities(train) & entities(test)), "descartadas", dropped)`,
        output: `solo_tiempo n_train 2 n_test 2 overlap 1
tiempo_y_entidad n_train 2 n_test 1 overlap 0 descartadas 1`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Contrato local — split temporal o por grupo. Si hay overlap de entidades: `REJECT_ENTITY_OVERLAP`. Si faltan filas o keys de split: `REQUEST_SPLIT_KEYS`.",
      },
    },
    {
      heading: "Leakage, skew train–serve y versionado",
      subtopicId: "S32-T4-B",
      paragraphs: [
        "Nombres con `label` o `decision` en el catálogo de features son **red flags** de leakage: el modelo estaría entrenando con la respuesta. Si `serve_mean` se desvía **> tol** de `train_mean` sobre la misma feature, hay **train–serve skew** (lógica o distribución distinta entre notebook e inferencia). El feature set id `fs-vN` **congela** el contrato promovido hacia S33. Promover con leakage o skew es fallo de gate, no un “warning opcional”.",
        "La entrada es la lista de nombres, las medias de train y serve, la tolerancia y el id; la salida es la decisión de promote. Si falta un id que empiece por `fs-v`, la respuesta es pedirlo (`REQUEST_FEATURE_SET_ID`). Un nombre que delata la respuesta es leakage (`REJECT_LEAKAGE`), y una media de serve fuera de tolerancia es skew (`REJECT_SKEW`): son fallos distintos con códigos distintos. El escaneo de nombres y la medición de skew corren en CI **antes** del baseline.",
        "Aplicación al caso sintético Red Andina: el escaneo marca `label_decision`, y el skew salta porque `|0.8 − 0.0| > 0.5`. Con esa columna, `promote` devuelve `REJECT_LEAKAGE`; sin ella, devuelve `REJECT_SKEW`. Solo con las dos comprobaciones limpias imprime `PROMOTE fs-v2`, el id que S33 puede citar.",
      ],
      code: {
        language: 'python',
        title: "leakage.py",
        code: `def leak_scan(names):
    return [n for n in names if "label" in n or "decision" in n]

def skew_alert(train_mean, serve_mean, tol=0.5):
    return abs(serve_mean - train_mean) > tol

def promote(names, train_mean, serve_mean, feature_set, tol=0.5):
    if not str(feature_set).startswith("fs-v"):
        return "REQUEST_FEATURE_SET_ID"
    if leak_scan(names):
        return "REJECT_LEAKAGE"
    if skew_alert(train_mean, serve_mean, tol):
        return "REJECT_SKEW"
    return "PROMOTE " + feature_set

print("leaky", leak_scan(["amount_7d", "label_decision"]))
print("skew", skew_alert(0.0, 0.8))
print(promote(["amount_7d", "label_decision"], 0.0, 0.8, "fs-v2"))
print(promote(["amount_7d", "canal_mode"], 0.0, 0.8, "fs-v2"))
print(promote(["amount_7d", "canal_mode"], 0.0, 0.1, "fs-v2"))`,
        output: `leaky ['label_decision']
skew True
REJECT_LEAKAGE
REJECT_SKEW
PROMOTE fs-v2`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Contrato local — escaneo, skew y fs-vN. Si un nombre delata la respuesta: `REJECT_LEAKAGE`. Si la media de serve se aleja más que la tolerancia: `REJECT_SKEW`. Si falta el id del feature set: `REQUEST_FEATURE_SET_ID`.",
      },
    }
  ],
  iDo: {
    intro: "S32 · **Yo hago**: te muestro catálogo, missing/scale, grafo (puente S31), ventanas half-open, transformers fit→transform y anti-leakage sobre `run_id=cpn3b-feat`. Cada demo **calcula** el concepto a partir de datos sintéticos — no flags prebakeados. Luego en We Do reparas el mismo kernel; en You Do empaquetas el `fs-vN` para S33.",
    steps: [
      {
        demoId: "S32-T1-A-DEMO",
        subtopicId: "S32-T1-A",
        environment: "local-python",
        description: "Valida keys del row contra el catálogo y reporta note_len como feature derivada.",
        preamble:
          "Antes de fittear un imputer o un z-score, el workbench CP-N3-B exige un **catálogo** de features: sin él, serve inventa columnas y rompe train≡serve. En esta demo un row sintético Red Andina (`amount_7d`, `canal`, `note`) se valida contra schema tipado y se deriva `note_len`. No escribas aún: predice la lista numérica, la longitud de `\"hola\"` y si `catalog_ok` es True. La segunda fila trae `unknown_feat`, una key fuera del catálogo: predice también qué responde el gate, que no la ignora en silencio.",
        code: {
          language: 'python',
          title: "cat_demo.py",
          code: `def catalog_check(schema, row):
    known = set(schema["numeric"] + schema["categorical"] + schema["text"])
    unknown = sorted(k for k in row if k not in known)
    note_len = len(row.get("note", ""))
    return sorted(schema["numeric"]), note_len, len(unknown) == 0, unknown

schema = {"numeric": ["amount_7d"], "categorical": ["canal"], "text": ["note"]}
row = {"amount_7d": 10.0, "canal": "app", "note": "hola"}
nums, note_len, ok, _ = catalog_check(schema, row)
print(nums)
print("note_len", note_len)
print("catalog_ok", ok)
_, _, ok, unknown = catalog_check(schema, {"amount_7d": 3.0, "unknown_feat": 1})
print("serve", "PASS" if ok else "REJECT_UNKNOWN_FEATURE", unknown)`,
          output: `['amount_7d']
note_len 4
catalog_ok True
serve REJECT_UNKNOWN_FEATURE ['unknown_feat']`,
        },
        why: "El catálogo es la fuente de verdad de dtypes y política de missing. `note_len` se documenta como feature derivada, no se inventa en serve. Keys del row ⊆ catálogo es el contrato local antes de cualquier fit: una feature desconocida en producción es `REJECT_UNKNOWN_FEATURE`, no un warning opcional. Sin catálogo, train y serve divergen en silencio.",
        retrospective:
          "Si puedes explicar por qué una columna “solo en el notebook de serve” rompe train≡serve sin mirar el código, ya tienes el hábito de catálogo primero. El error clásico es confiar en el dict del row. En We Do practicarás unknown keys y `REQUEST_CATALOG`.",
      },
      {
        demoId: "S32-T1-B-DEMO",
        subtopicId: "S32-T1-B",
        environment: "local-python",
        description: "Missing indicator, fill mediana y z-score sobre la serie rellena con stats de train.",
        preamble:
          "Un `None` en montos del caso Red Andina no es “cero barato”: la ausencia es señal. Esta demo aprende de los montos de train `[0, 0, 4, 4]` la mediana (2.0), la media μ y la desviación σ. Después marca los ausentes, rellena con la mediana y aplica a la serie rellena el z-score, z = (x − μ) / σ, con μ y σ **congelados**. No escribas: predice `ind`, `filled` y `z` para `[1, None, 3]`; observa que no se reestiman stats en serve. Si rellenas sin indicator, cometes silent fill.",
        code: {
          language: 'python',
          title: "ms_demo.py",
          code: `from statistics import fmean, median, pstdev

train = [0, 0, 4, 4]
fill, mu, sd = median(train), fmean(train), pstdev(train)

def missing_and_scale(vals):
    ind = [v is None for v in vals]
    filled = [fill if v is None else float(v) for v in vals]
    z = [(x - mu) / sd for x in filled]
    return ind, filled, z

ind, filled, z = missing_and_scale([1, None, 3])
print("fill", fill, "mu", mu, "sd", sd)
print(ind)
print(filled)
print(z)`,
          output: `fill 2.0 mu 2.0 sd 2.0
[False, True, False]
[1.0, 2.0, 3.0]
[-0.5, 0.0, 0.5]`,
        },
        why: "El indicator preserva la señal de ausencia; fill y μ/σ solo de train bloquean leakage de test. El z se calcula sobre `filled`, no sobre constantes ni sobre stats reestimadas en serve. Rellenar sin indicator es silent fill (`REJECT_SILENT_FILL`): el modelo cree que no faltó nada y la cola de revisión confía en un score mentiroso.",
        retrospective:
          "Indicator + stats de train = contrato de missing/scale: la ausencia es señal, no un cero barato. El error clásico es rellenar en silencio o reestimar μ/σ en serve y creer que el z “se ve bien”. Pregunta: ¿por qué el z se calcula sobre `filled` y no sobre la lista original con `None`? We Do: corregir z y fallar closed sin mediana.",
      },
      {
        demoId: "S32-T2-A-DEMO",
        subtopicId: "S32-T2-A",
        environment: "local-python",
        description: "Shared address, degree y path con default 99 cuando falta la arista en el grafo sintético.",
        preamble:
          "Las features relacionales del grafo de evidencia (S31) resumen topología: dirección compartida, degree, min path. En esta demo, dos entidades con `Av1`, vecinos de E1 y path a E9 **ausente** producen shared=1, degree=2, path=99. No escribas: predice los tres números. Recuerda: shared address **no** es etiqueta de parentesco ni de fraude — es input para el modelo o la cola humana.",
        code: {
          language: 'python',
          title: "g_demo.py",
          code: `def graph_feats(a_addr, b_addr, neighbors, paths, src="E1", dst="E9"):
    shared = int(a_addr == b_addr)
    degree = len(neighbors.get(src, []))
    path = paths.get(src + "-" + dst, 99)
    return shared, degree, path

shared, degree, path = graph_feats(
    "Av1", "Av1",
    {"E1": ["E2", "E3"]},
    {"E1-E2": 1},
)
print("shared", shared)
print("degree", degree)
print("path", path)`,
          output: `shared 1
degree 2
path 99`,
        },
        why: "Solo topología y atributos observados en t entran como feature. Un path ausente usa un valor alto (99) y no un 0, porque 0 aristas significa que las dos entidades son el mismo nodo, lo contrario de «sin camino». Label de decisión como input es `REJECT_LABEL_AS_FEATURE`; sin grafo se pide `REQUEST_GRAPH_FEAT`. Features de contacto (puente S31) resumen evidencia para el score o la cola, nunca un veredicto de parentesco o fraude.",
        retrospective:
          "Path missing → default alto (99), no arista inventada ni degree=0 “por si acaso”. El error clásico es convertir matching o shared address en veredicto de parentesco o fraude. Pregunta: si E1 y E9 no tienen camino en la tabla, ¿qué leería el modelo si el valor fuera 0 en vez de 99? We Do: shared/degree/path y rechazo de label-as-feature.",
      },
      {
        demoId: "S32-T2-B-DEMO",
        subtopicId: "S32-T2-B",
        environment: "local-python",
        description: "Cuenta eventos en ventana half-open [t-w, t), contrasta con el conteo cerrado (mal) y devuelve `includes_t=False`.",
        preamble:
          "Incluir el instante de decisión `t` en un conteo de eventos es **leakage temporal clásico**: el score offline sube y en serve colapsa. Esta demo contrasta half-open `[t−w, t)` (count=2) con cerrado `<= t` (count=3) sobre eventos `[1,2,3,5]`, t=5, w=3. No escribas: predice count, closed_bad e includes_t. Observa `ok True` solo con la política half-open.",
        code: {
          language: 'python',
          title: "w_demo.py",
          code: `def count_window(events, t, w, closed=False):
    if closed:
        return sum(1 for ts in events if t - w <= ts <= t)
    return sum(1 for ts in events if t - w <= ts < t)

events, t, w = [1, 2, 3, 5], 5, 3
count = count_window(events, t, w)
bad = count_window(events, t, w, closed=True)
# prueba: un único evento justo en t no debe contarse
includes_t = count_window([t], t, w) > 0
print("count", count, "closed_bad", bad)
print("includes_t", includes_t)
print("ok", count == 2 and includes_t is False and bad == 3)`,
          output: `count 2 closed_bad 3
includes_t False
ok True`,
        },
        why: "Half-open elimina leakage temporal: el modelo no ve el instante de decisión. El cerrado infla features y el AUC offline (la historia del fallo del intro). `includes_t` prueba la función con un único evento situado justo en t: con `<= t` saldría True. Sin ancho `w` documentado no hay feature temporal legítima (`REQUEST_WINDOW`).",
        retrospective:
          "Si el score offline solo sube con ventana cerrada, sospecha leakage temporal: en serve el instante t no existe igual. El error clásico es `ts <= t` “por redondeo” o “porque se ve más estable”. Pregunta: con eventos `[1,2,3,5]`, t=5, w=3, ¿por qué half-open da 2 y cerrado 3? We Do: forzar half-open y `REQUEST_WINDOW`.",
      },
      {
        demoId: "S32-T3-A-DEMO",
        subtopicId: "S32-T3-A",
        environment: "local-python",
        description: "Fit de moda, transform de None, fallo si no hay fit, y router numérico/categórico (análogo ColumnTransformer).",
        preamble:
          "Un transformer tiene contrato: **fit** aprende estado, **transform** aplica; transformar sin fit debe fallar ruidoso. Esta demo fitea la moda de canal (`app`), rellena None, muestra `not fitted` si se llama antes, y enruta amount/canal con fill y scale de train. No escribas: predice la salida de transform, el mensaje before_fit y el routed de amount. Es la idea de sklearn Pipeline/ColumnTransformer sin runtime extra.",
        code: {
          language: 'python',
          title: "tf_demo.py",
          code: `from statistics import mode

class ModeImputer:
    def __init__(self):
        self.mode = None
    def fit(self, xs):
        seen = [x for x in xs if x is not None]
        if not seen:
            raise ValueError("train sin valores: no hay moda que aprender")
        self.mode = mode(seen)  # en un empate, el primero que aparece
        return self
    def transform(self, xs):
        if self.mode is None:
            raise RuntimeError("not fitted")
        return [self.mode if x is None else x for x in xs]

def column_router(batch, num_cols, cat_cols, num_state, cat_imputer):
    out = {}
    for c in num_cols:
        f, s = num_state["fill"], num_state["scale"]
        out[c] = [(f if v is None else v) * s for v in batch[c]]
    for c in cat_cols:
        out[c] = cat_imputer.transform(batch[c])
    return out

imp = ModeImputer().fit(["app", "app", "web"])
print(imp.transform([None, "web"]))
print("fitted", imp.mode is not None)
try:
    ModeImputer().transform([None])
except RuntimeError as e:
    print("before_fit", str(e))
routed = column_router(
    {"amount": [None, 3], "canal": [None, "web"]},
    ["amount"], ["canal"], {"fill": 0, "scale": 2}, imp,
)
print("routed", routed["amount"], routed["canal"])`,
          output: `['app', 'web']
fitted True
before_fit not fitted
routed [0, 6] ['app', 'web']`,
        },
        why: "fit→transform ordenado es train≡serve: hardcodear fill en transform rompe el state versionable y el audit del notebook. El router por tipo separa numéricas y categóricas (idea de ColumnTransformer). Transform before fit debe fallar ruidoso (`REJECT_TRANSFORM_BEFORE_FIT`), no inventar silent defaults en serve. Puente a We Do: aprender moda real y fallar closed sin train_xs.",
        retrospective:
          "Estado fitted se demuestra con fit real sobre datos de train, no con un flag `fitted=True` prebakeado. El error clásico es silent default en serve (“siempre app”). Pregunta: ¿qué debe ocurrir si llamas `transform` antes de `fit`? We Do: aprender moda y `REQUEST_FIT_STATE`.",
      },
      {
        demoId: "S32-T3-B-DEMO",
        subtopicId: "S32-T3-B",
        environment: "local-python",
        description: "Round-trip JSON del state y apply de mediana versionada al batch de serve.",
        preamble:
          "El estado fit (mediana, vocab, μ/σ) debe **sobrevivir** al notebook: se serializa y se aplica igual en serve. Esta demo hace round-trip JSON de `{median: 2, version: fs-v1}` y rellena `[None, 4]` → `[2, 4]`. No escribas: predice median, version y serve. Si mañana cambia el vocab de `canal`, subes a `fs-v2` — S33 debe citar el id nuevo, no reutilizar el viejo en silencio.",
        code: {
          language: 'python',
          title: "ps_demo.py",
          code: `import json

state = {"median": 2, "version": "fs-v1"}
loaded = json.loads(json.dumps(state))
serve = [loaded["median"] if x is None else x for x in [None, 4]]
print(loaded["median"])
print("version", loaded["version"])
print("serve", serve)`,
          output: `2
version fs-v1
serve [2, 4]`,
        },
        why: "Persistir estado versionado evita skew silencioso entre train e inferencia. Apply de mediana de train es el mismo en ambos lados. Sin version legible no se promueve (`REJECT_UNVERSIONED`); sin JSON de state se pide el artefacto (`REQUEST_STATE_JSON`). `fs-vN` es lo que el baseline S33 citará.",
        retrospective:
          "`fs-vN` es el contrato de entrada del baseline: S33 debe citar el id, no reutilizar un state viejo en silencio. El error clásico es reestimar la mediana en serve o “solo imprimir version” sin apply. Pregunta: si cambia el vocab de `canal`, ¿reutilizas fs-v1 o subes a fs-v2? We Do: round-trip + discipline de version.",
      },
      {
        demoId: "S32-T4-A-DEMO",
        subtopicId: "S32-T4-A",
        environment: "local-python",
        description: "Time split por cutoff, exclusión de las entidades que train ya vio y overlap medido desde las filas.",
        preamble:
          "Si la misma entidad aparece en train y test, el modelo reconoce la identidad en vez de aprender un patrón: es la **contaminación del split**. Esta demo parte filas sintéticas por el corte `2026-02-01`; e1 tiene filas en enero y en febrero, y e2 solo en febrero. Primero mide el overlap del split solo temporal y después excluye del test las entidades que train ya vio. No escribas: predice los dos overlaps, n_train, n_test y ok.",
        code: {
          language: 'python',
          title: "sp_demo.py",
          code: `rows = [
    {"ts": "2026-01-10", "entity": "e1"},
    {"ts": "2026-02-05", "entity": "e1"},
    {"ts": "2026-02-10", "entity": "e2"},
]
cut = "2026-02-01"
train = [r for r in rows if r["ts"] < cut]
test = [r for r in rows if r["ts"] >= cut]
seen = {r["entity"] for r in train}
print("solo_tiempo overlap", len(seen & {r["entity"] for r in test}))
test = [r for r in test if r["entity"] not in seen]
overlap = seen & {r["entity"] for r in test}
print("n_train", len(train), "n_test", len(test))
print("overlap", len(overlap))
print("ok", len(overlap) == 0)`,
          output: `solo_tiempo overlap 1
n_train 1 n_test 1
overlap 0
ok True`,
        },
        why: "El split temporal más la exclusión de las entidades ya vistas es la defensa principal contra la contaminación del split. Overlap > 0 → `REJECT_ENTITY_OVERLAP`. El informe debe listar n_train, n_test y overlap explícitos (no un print “ok” vacío). Sin filas de split no hay auditoría (`REQUEST_SPLIT_KEYS`). Random split sobre filas con entidades repetidas infla el AUC y engaña a la cola.",
        retrospective:
          "Overlap de entidades infla métricas offline y engaña a la cola de revisión: el modelo memoriza identidad, no patrón. El error clásico es split aleatorio sobre filas con entidades repetidas o un print “ok” sin n_train/n_test/overlap. Pregunta: ¿cuántas filas de test descartó la exclusión, y por qué el informe debe decirlo? We Do: calcular overlap, no hardcodearlo.",
      },
      {
        demoId: "S32-T4-B-DEMO",
        subtopicId: "S32-T4-B",
        environment: "local-python",
        description: "Scan de nombres leaky, alerta de skew y decisión de promote calculada, con el id del feature set comprobado.",
        preamble:
          "Nombres con `label` o `decision` en el catálogo son **red flags**: el modelo entrenaría con la respuesta. Esta demo escanea `['amount_7d', 'label_decision']`, mide skew |0.8−0.0| > 0.5 y decide el promote dos veces. No escribas: predice leaky, skew y las dos decisiones. En un promote limpio hacia S33, leaky vacío, skew False e id `fs-v*` son obligatorios, no avisos opcionales.",
        code: {
          language: 'python',
          title: "lk_demo.py",
          code: `def leaky_names(names):
    return [n for n in names if "label" in n or "decision" in n]

def skew_alert(train_mean, serve_mean, tol=0.5):
    return abs(serve_mean - train_mean) > tol

def promote(names, train_mean, serve_mean, feature_set, tol=0.5):
    if not str(feature_set).startswith("fs-v"):
        return "REQUEST_FEATURE_SET_ID"
    if leaky_names(names):
        return "REJECT_LEAKAGE"
    if skew_alert(train_mean, serve_mean, tol):
        return "REJECT_SKEW"
    return "PROMOTE " + feature_set

names = ["amount_7d", "label_decision"]
print(leaky_names(names))
print("skew", skew_alert(0.0, 0.8))
print(promote(names, 0.0, 0.8, "fs-v2"))
print(promote(["amount_7d"], 0.0, 0.1, "v2"))`,
          output: `['label_decision']
skew True
REJECT_LEAKAGE
REQUEST_FEATURE_SET_ID`,
        },
        why: "Scan de nombres y skew en CI cierran el promote antes del baseline. Promover con leaky o skew es fallo de gate, no un warning, y cada fallo tiene su código: `REJECT_LEAKAGE` o `REJECT_SKEW`. El id debe empezar por `fs-v`; con `v2` la función pide el prerequisito (`REQUEST_FEATURE_SET_ID`). Esta demo muestra **detección**; el lab E1 añade el caso limpio que sí promueve.",
        retrospective:
          "Scan + skew + fs-vN cierran el promote: no son warnings opcionales. El error clásico es colar `label_decision` “solo para el notebook” o promover con skew alto porque el AUC offline se ve bien. Pregunta: ¿esta demo muestra promote limpio o detección de fallos? (detección). We Do: corregir el gate invertido y exigir el id.",
      }
    ],
  },
  weDo: {
    intro: "S32 · **Hacemos juntos** (E1) → **tú validas** (E2) → **transfieres fail-closed** (E3): 24 retos sobre CP-N3-B. Cada lab **recalcula** catálogo, escala, grafo, ventana, fit/persist o split desde datos sintéticos — no inviertes un booleano precomputado. Si falta un prerequisito, `REQUEST_*`; si hay leakage, `REJECT_*`.",
    steps: [
      {
        id: "S32-T1-A-E1",
        subtopicId: "S32-T1-A",
        kind: "guided",
        title: "Keys del row ⊆ catálogo (catalog_ok)",
        preamble:
          "- **Contexto:** en el feature set sintético Red Andina (`cpn3b-feat`), el ajuste solo arranca si la fila no trae columnas inventadas.\n- **Meta:** calcular unknown keys como «en la fila y no en known» y dejar `catalog_ok` correcto para las dos filas.\n- **Éxito:** una línea exacta `S32-T1-A PASS REJECT_UNKNOWN_FEATURE`.\n- **Límites:** no inviertas el booleano final; no hardcodees los códigos; solo datos sintéticos.",
        instruction:
          "1. Abre el starter: `unknown` usa `k in known` (DEFECT).\n2. Cambia a `k not in known`.\n3. Deja `catalog_ok = len(unknown) == 0` y el status PASS/REJECT.\n4. Ejecuta: `row_ok` pasa aunque le falte `note`, y `row_bad` se rechaza por `unknown_feat`.",
        hint: "Une las listas del schema en un set known y recorre las keys de la fila: sobra la que no está en known.",
        hints: ["Une las listas del schema en un set known y recorre las keys de la fila: sobra la que no está en known.", "Una columna ausente (`note` en row_ok) no es una columna desconocida: el catálogo la cubre con su política de ausentes."],
        edgeCases: ["fila a la que le falta una columna del catálogo (`note`): debe pasar", "fila con `unknown_feat` fuera del catálogo: debe rechazarse", "predicado al revés (`known − fila`): rechaza la fila válida"],
        tests: "Imprime `S32-T1-A PASS REJECT_UNKNOWN_FEATURE`: la fila válida pasa y la fila con `unknown_feat` se rechaza.",
        feedback:
          "Sin keys desconocidas el catálogo pasa. El predicado al revés aprueba basura: una feature inventada en serve exige `REJECT_UNKNOWN_FEATURE`, no un fit optimista que engaña a la cola de revisión.",
        retrospective:
          "Unknown = row − catálogo, no al revés: si inviertes el predicado, “pasas” siempre y el fit arranca sobre basura. El error clásico es creer que “cualquier key del schema cuenta” en lugar de “solo las del row deben estar en known”. Pregunta: si el row trae solo `amount_7d` y el schema lista tres columnas, ¿qué sale en `unknown`? Siguiente (E2): tres rutas PASS / REJECT / MISSING.",
        starterCode: {
          language: 'python',
          title: "s32-t1-a-e1.py",
          code: `# E1 — catálogo de features (Red Andina sintético, sin PII real)
# DEFECT: unknown se calcula al revés (keys que sí están en known)
schema = {"numeric": ["amount_7d"], "categorical": ["canal"], "text": ["note"]}
known = set(schema["numeric"] + schema["categorical"] + schema["text"])

def status(row):
    unknown = [k for k in row if k in known]  # DEFECT
    catalog_ok = len(unknown) == 0
    return "PASS" if catalog_ok else "REJECT_UNKNOWN_FEATURE"

row_ok = {"amount_7d": 1.0, "canal": "app"}  # sin note: falta un valor, no sobra una columna
row_bad = {"amount_7d": 1.0, "unknown_feat": 7}
print("S32-T1-A", status(row_ok), status(row_bad))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t1-a-e1.py",
          code: `schema = {"numeric": ["amount_7d"], "categorical": ["canal"], "text": ["note"]}
known = set(schema["numeric"] + schema["categorical"] + schema["text"])

def status(row):
    unknown = [k for k in row if k not in known]
    catalog_ok = len(unknown) == 0
    return "PASS" if catalog_ok else "REJECT_UNKNOWN_FEATURE"

row_ok = {"amount_7d": 1.0, "canal": "app"}
row_bad = {"amount_7d": 1.0, "unknown_feat": 7}
results = [status(row_ok), status(row_bad)]
print("S32-T1-A", *results)
assert results == ["PASS", "REJECT_UNKNOWN_FEATURE"]
` ,
          output: `S32-T1-A PASS REJECT_UNKNOWN_FEATURE` ,
        },
      },
      {
        id: "S32-T1-A-E2",
        subtopicId: "S32-T1-A",
        kind: "independent",
        title: "Assess: PASS, unknown y MISSING schema",
        preamble:
          "- **Contexto:** el gate de catálogo no es un booleano suelto: debe distinguir row válido, feature inventada y prerequisito ausente.\n- **Meta:** implementar `assess` calculando unknown keys (sin flag prebakeado).\n- **Éxito:** `PASS REJECT_UNKNOWN_FEATURE MISSING:schema`.\n- **Límites:** primero keys requeridas; no resuelvas el adverso cambiando `case_id`; no inventes schema.",
        instruction:
          "1. Revisa el starter: devuelve PASS cuando hay unknown (DEFECT).\n2. Si faltan keys → `MISSING:…`.\n3. Si hay unknown → `REJECT_UNKNOWN_FEATURE`; si no → `PASS`.\n4. Imprime las tres rutas en una línea.",
        hint: "Primero valida keys requeridas; solo si hay schema y row calculas unknown.",
        hints: [
          "Primero valida keys requeridas; solo si hay schema y row calculas unknown.",
          "El adverso falla por contenido (feature fuera del catálogo), no por schema ausente.",
        ],
        edgeCases: ["falta schema", "fixture adverso: unknown_feat no listada en schema", "el adverso sí trae schema: su fallo es de contenido, no MISSING"],
        tests: "Produce exactamente `PASS REJECT_UNKNOWN_FEATURE MISSING:schema`.",
        feedback:
          "El cálculo de unknown es la evidencia del gate. El adverso falla por *contenido* (feature fuera del catálogo), no por schema ausente: confundir ambos deja logs inútiles para la cola.",
        retrospective:
          "Tres códigos distintos son tres historias de ops: PASS (contrato sano), REJECT (violación demostrada), MISSING (falta prerequisito). Confundir “feature inventada” con “schema ausente” deja logs que nadie puede triagear en el promote. Pregunta: ¿por qué el adverso con `unknown_feat` no debe devolver `MISSING:schema`? Luego (E3) separas `REQUEST_CATALOG` de `REJECT`.",
        starterCode: {
          language: 'python',
          title: "s32-t1-a-e2.py",
          code: `# E2 — assess unknown feature (Red Andina sintético, sin PII real)
# DEFECT: PASS cuando hay unknown keys
def assess(record: dict) -> str:
    required = {"case_id", "schema", "row"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    schema, row = record["schema"], record["row"]
    known = set(schema["numeric"] + schema["categorical"] + schema["text"])
    unknown = [k for k in row if k not in known]
    # DEFECT: invierte el criterio
    return "PASS" if unknown else "REJECT_UNKNOWN_FEATURE"

valid = {"case_id": "caso-ra-1a", "schema": {"numeric": ["amount_7d"], "categorical": ["canal"], "text": []}, "row": {"amount_7d": 1.0, "canal": "app"}}
invalid = {"case_id": "caso-ra-1a", "schema": {"numeric": ["amount_7d"], "categorical": [], "text": []}, "row": {"unknown_feat": 1}}
incomplete = {**valid}
incomplete.pop("schema")
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t1-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "schema", "row"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    schema, row = record["schema"], record["row"]
    known = set(schema["numeric"] + schema["categorical"] + schema["text"])
    unknown = [k for k in row if k not in known]
    return "PASS" if not unknown else "REJECT_UNKNOWN_FEATURE"

valid = {"case_id": "caso-ra-1a", "schema": {"numeric": ["amount_7d"], "categorical": ["canal"], "text": []}, "row": {"amount_7d": 1.0, "canal": "app"}}
invalid = {"case_id": "caso-ra-1a", "schema": {"numeric": ["amount_7d"], "categorical": [], "text": []}, "row": {"unknown_feat": 1}}
incomplete = {**valid}
incomplete.pop("schema")
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
          output: `PASS REJECT_UNKNOWN_FEATURE MISSING:schema` ,
        },
      },
      {
        id: "S32-T1-A-E3",
        subtopicId: "S32-T1-A",
        kind: "transfer",
        title: "Fail-closed: REQUEST_CATALOG frente a REJECT",
        preamble:
          "- **Contexto:** en promote hacia S33, faltar el catálogo no es “seguir igual”: es pedir el prerequisito.\n- **Meta:** enrutar válido → CONTINUE, unknown → REJECT, sin schema → REQUEST_CATALOG.\n- **Éxito:** `CONTINUE REJECT_UNKNOWN_FEATURE REQUEST_CATALOG`.\n- **Límites:** ausencia ≠ incumplimiento; no inventes schema vacío para “pasar”.",
        instruction:
          "1. Lee el DEFECT: missing→CONTINUE y predicado invertido.\n2. Si faltan keys → `REQUEST_CATALOG`.\n3. Con schema: CONTINUE solo si no hay unknown.\n4. Imprime las tres decisiones.",
        hint: "Ausencia ≠ incumplimiento: enruta a REQUEST_CATALOG antes de mirar el row.",
        hints: [
          "Ausencia ≠ incumplimiento: enruta a REQUEST_CATALOG antes de mirar el row.",
          "CONTINUE solo si known cubre todas las keys del row.",
        ],
        edgeCases: ["falta schema", "fixture adverso: unknown_feat", "schema presente y fila limpia: CONTINUE"],
        tests: "Salida: `CONTINUE REJECT_UNKNOWN_FEATURE REQUEST_CATALOG`.",
        feedback:
          "`REQUEST_CATALOG` protege el fit pidiendo el artefacto. `REJECT` solo cuando el catálogo existe y el row lo viola: continuar ciego deja el baseline S33 sobre columnas inventadas.",
        retrospective:
          "`REQUEST_*` pide artefacto; `REJECT_*` demuestra violación del contrato existente. El error clásico es CONTINUE cuando falta el catálogo o inventar un schema vacío “para pasar”. Pregunta: ¿qué imprimirías si el row trae `unknown_feat` y el schema sí existe? Ese hábito (pedir vs. rechazar) se reutiliza en todo el promote hacia S33.",
        starterCode: {
          language: 'python',
          title: "s32-t1-a-e3.py",
          code: `# E3 — decide REQUEST_CATALOG (Red Andina sintético, sin PII real)
# DEFECT: missing→CONTINUE; predicado de keys invertido
def decide(record: dict) -> str:
    required = {"case_id", "schema", "row"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    schema, row = record["schema"], record["row"]
    known = set(schema["numeric"] + schema["categorical"] + schema["text"])
    unknown = [k for k in row if k not in known]
    return "CONTINUE" if unknown else "REJECT_UNKNOWN_FEATURE"

valid = {"case_id": "caso-ra-1a", "schema": {"numeric": ["amount_7d"], "categorical": ["canal"], "text": []}, "row": {"amount_7d": 1.0, "canal": "app"}}
invalid = {"case_id": "caso-ra-1a", "schema": {"numeric": ["amount_7d"], "categorical": [], "text": []}, "row": {"unknown_feat": 1}}
uncertain = {**valid}
uncertain.pop("schema")
print(*[decide(r) for r in (valid, invalid, uncertain)])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t1-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "schema", "row"}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_CATALOG"
    schema, row = record["schema"], record["row"]
    known = set(schema["numeric"] + schema["categorical"] + schema["text"])
    unknown = [k for k in row if k not in known]
    return "CONTINUE" if not unknown else "REJECT_UNKNOWN_FEATURE"

valid = {"case_id": "caso-ra-1a", "schema": {"numeric": ["amount_7d"], "categorical": ["canal"], "text": []}, "row": {"amount_7d": 1.0, "canal": "app"}}
invalid = {"case_id": "caso-ra-1a", "schema": {"numeric": ["amount_7d"], "categorical": [], "text": []}, "row": {"unknown_feat": 1}}
uncertain = {**valid}
uncertain.pop("schema")
results = [decide(r) for r in (valid, invalid, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_UNKNOWN_FEATURE", "REQUEST_CATALOG"]
` ,
          output: `CONTINUE REJECT_UNKNOWN_FEATURE REQUEST_CATALOG` ,
        },
      },
      {
        id: "S32-T1-B-E1",
        subtopicId: "S32-T1-B",
        kind: "guided",
        title: "Z-score sobre la serie rellena",
        preamble:
          "- **Contexto:** en el pipeline numérico de CP-N3-B, el z-score no puede usar una lista copiada: debe seguir a `filled` en cada lote.\n- **Meta:** indicator + relleno con la mediana + z = (x − μ) / σ sobre filled, con μ=2 y σ=2 aprendidos en train; `silent_fill=False`.\n- **Éxito:** `S32-T1-B PASS` para dos lotes distintos.\n- **Límites:** no copies valores de z; no pongas silent_fill True; las stats de train ya están dadas.",
        instruction:
          "1. Abre el starter: `z` usa `[2, 4]` (DEFECT).\n2. Cambia a `for x in filled`.\n3. Comprueba que los dos lotes, `[1, None, 3]` y `[None, 6]`, dan los valores esperados.\n4. Imprime `S32-T1-B` y el status.",
        hint: "z = (x - mu) / sd para cada x en filled, no sobre una lista copiada.",
        hints: ["z = (x - mu) / sd para cada x en filled, no sobre una lista copiada.", "Un z copiado del primer lote falla en el segundo: por eso el check usa dos lotes."],
        edgeCases: ["segundo lote `[None, 6]`: un z copiado del primer lote no lo cumple", "lote con `None`: el indicador lo marca antes de rellenar", "recalcular μ y σ sobre el lote cambia los z"],
        tests: "Imprime `S32-T1-B PASS` cuando filled y z son correctos en los dos lotes.",
        feedback:
          "Escalar la serie rellena es el patrón de stats solo de train. Un z “bonito” sobre constantes no se puede servir: silent fill o desalineación es `REJECT_SILENT_FILL` y engaña al score de la cola.",
        retrospective:
          "El z sigue a `filled`, no a un ejemplo de pizarra: si hardcodeas la salida, train≡serve se rompe en el primer batch real. El error clásico es copiar constantes del notebook “porque el assert pasa”. Pregunta: ¿qué se rompe si mañana la mediana de train deja de ser 2.0? Siguiente (E2): validar indicator vs. values.",
        starterCode: {
          language: 'python',
          title: "s32-t1-b-e1.py",
          code: `# E1 — silent fill ban + scale (Red Andina sintético, sin PII real)
# Estado aprendido en train [0, 0, 4, 4]: mediana 2, media 2, desviación 2
# DEFECT: el z-score ignora filled y usa constantes [2, 4]
fill, mu, sd = 2.0, 2.0, 2.0

def transform(vals):
    ind = [v is None for v in vals]
    filled = [fill if v is None else float(v) for v in vals]
    z = [(x - mu) / sd for x in [2, 4]]  # DEFECT
    return ind, filled, z

a = transform([1, None, 3])
b = transform([None, 6])
silent_fill = not any(a[0])
meets = (
    a == ([False, True, False], [1.0, 2.0, 3.0], [-0.5, 0.0, 0.5])
    and b == ([True, False], [2.0, 6.0], [0.0, 2.0])
    and silent_fill is False
)
status = "PASS" if meets else "REJECT_SILENT_FILL"
print("S32-T1-B", status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t1-b-e1.py",
          code: `fill, mu, sd = 2.0, 2.0, 2.0

def transform(vals):
    ind = [v is None for v in vals]
    filled = [fill if v is None else float(v) for v in vals]
    z = [(x - mu) / sd for x in filled]
    return ind, filled, z

a = transform([1, None, 3])
b = transform([None, 6])
silent_fill = not any(a[0])
meets = (
    a == ([False, True, False], [1.0, 2.0, 3.0], [-0.5, 0.0, 0.5])
    and b == ([True, False], [2.0, 6.0], [0.0, 2.0])
    and silent_fill is False
)
status = "PASS" if meets else "REJECT_SILENT_FILL"
print("S32-T1-B", status)
assert meets is True
` ,
          output: `S32-T1-B PASS` ,
        },
      },
      {
        id: "S32-T1-B-E2",
        subtopicId: "S32-T1-B",
        kind: "independent",
        title: "Assess silent fill y mediana de train",
        preamble:
          "- **Contexto:** un indicator todo False con huecos reales es silent fill: el modelo cree que no faltó nada.\n- **Meta:** PASS si median presente e indicator marca cada None; adverso → REJECT; sin median → MISSING.\n- **Éxito:** `PASS REJECT_SILENT_FILL MISSING:median`.\n- **Límites:** detecta falta de median antes de filled; no “arregles” el indicator del adverso.",
        instruction:
          "1. Starter: PASS solo por median (DEFECT).\n2. Calcula `expected_ind` desde values.\n3. Si indicator ≠ expected → REJECT_SILENT_FILL.\n4. Imprime las tres rutas.",
        hint: "Falta median se detecta antes de construir filled; silent_fill si hay None e indicator no lo marca.",
        hints: [
          "Falta median se detecta antes de construir filled; silent_fill si hay None e indicator no lo marca.",
          "expected_ind = [v is None for v in values]; PASS si indicator == expected_ind y median no es None.",
        ],
        edgeCases: ["falta median", "fixture adverso: silent_fill=True o indicator que oculta None", "indicador que marca cada None, con mediana presente: PASS"],
        tests: "Salida: `PASS REJECT_SILENT_FILL MISSING:median`.",
        feedback:
          "La mediana de train es prerequisito del transform. Silent fill es incumplimiento de contrato, no un atajo de notebook: el score offline miente a quien revisa el caso.",
        retrospective:
          "Un indicator todo `False` con huecos reales es un mentiroso: el modelo cree que no faltó nada y la cola confía en un score inflado. La mediana de train es prerequisito; silent fill es rechazo de contrato, no un atajo de notebook. Pregunta: si `values` tiene un `None` y el indicator no lo marca, ¿PASS o REJECT y por qué? Luego (E3): `REQUEST_MEDIAN`.",
        starterCode: {
          language: 'python',
          title: "s32-t1-b-e2.py",
          code: `# E2 — assess silent fill (Red Andina sintético, sin PII real)
# DEFECT: PASS cuando el indicator no marca los None
def assess(record: dict) -> str:
    required = {"case_id", "values", "median", "indicator"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    # DEFECT: no verifica indicator vs. values
    return "PASS" if record["median"] is not None else "REJECT_SILENT_FILL"

valid = {
    "case_id": "caso-ra-1b",
    "values": [1, None, 3],
    "median": 2,
    "indicator": [False, True, False],
}
invalid = {
    "case_id": "caso-ra-1b",
    "values": [1, None, 3],
    "median": 2,
    "indicator": [False, False, False],  # oculta el missing
}
incomplete = {k: v for k, v in valid.items() if k != "median"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t1-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "values", "median", "indicator"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    vals = record["values"]
    expected_ind = [v is None for v in vals]
    silent = record["indicator"] != expected_ind
    ok = record["median"] is not None and silent is False
    return "PASS" if ok else "REJECT_SILENT_FILL"

valid = {
    "case_id": "caso-ra-1b",
    "values": [1, None, 3],
    "median": 2,
    "indicator": [False, True, False],
}
invalid = {
    "case_id": "caso-ra-1b",
    "values": [1, None, 3],
    "median": 2,
    "indicator": [False, False, False],
}
incomplete = {k: v for k, v in valid.items() if k != "median"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
          output: `PASS REJECT_SILENT_FILL MISSING:median` ,
        },
      },
      {
        id: "S32-T1-B-E3",
        subtopicId: "S32-T1-B",
        kind: "transfer",
        title: "Fail-closed: REQUEST_MEDIAN sin inventar fill",
        preamble:
          "- **Contexto:** sin mediana de train no hay transform legítimo hacia serve.\n- **Meta:** enrutar válido → CONTINUE, silent fill → REJECT, sin median → REQUEST_MEDIAN.\n- **Éxito:** `CONTINUE REJECT_SILENT_FILL REQUEST_MEDIAN`.\n- **Límites:** no rellenes con 0 en silencio; REQUEST antes de comparar indicator.",
        instruction:
          "1. DEFECT: missing→CONTINUE y siempre CONTINUE.\n2. Sin keys → `REQUEST_MEDIAN`.\n3. Compara indicator con values; CONTINUE solo si ok.\n4. Imprime las tres decisiones.",
        hint: "REQUEST_MEDIAN antes de comparar indicator con values.",
        hints: [
          "REQUEST_MEDIAN antes de comparar indicator con values.",
          "CONTINUE solo con median presente e indicator == [v is None for v in values].",
        ],
        edgeCases: ["falta median", "fixture adverso: indicator que oculta None (silent fill)", "indicador correcto y mediana presente: CONTINUE"],
        tests: "Salida: `CONTINUE REJECT_SILENT_FILL REQUEST_MEDIAN`.",
        feedback:
          "Sin mediana no hay transform legítimo hacia serve. Pedirla es fail-closed, no rellenar con 0: silent fill deja al baseline S33 con stats inventadas.",
        retrospective:
          "Pedir la mediana es fail-closed, no inventar fill con 0: sin stats de train no hay transform legítimo hacia serve. El error clásico es silent default “porque el assert local pasaba”. Pregunta: ¿REJECT o REQUEST si falta `median` en el record? Ese matiz (ausencia ≠ silent fill) se reutiliza en el promote.",
        starterCode: {
          language: 'python',
          title: "s32-t1-b-e3.py",
          code: `# E3 — decide REQUEST_MEDIAN (Red Andina sintético, sin PII real)
# DEFECT: missing→CONTINUE; no valida indicator
def decide(record: dict) -> str:
    required = {"case_id", "values", "median", "indicator"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE"  # DEFECT: siempre CONTINUE

valid = {
    "case_id": "caso-ra-1b",
    "values": [1, None, 3],
    "median": 2,
    "indicator": [False, True, False],
}
invalid = {
    "case_id": "caso-ra-1b",
    "values": [1, None, 3],
    "median": 2,
    "indicator": [False, False, False],
}
uncertain = {k: v for k, v in valid.items() if k != "median"}
print(*[decide(r) for r in (valid, invalid, uncertain)])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t1-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "values", "median", "indicator"}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_MEDIAN"
    expected = [v is None for v in record["values"]]
    silent = record["indicator"] != expected
    ok = record["median"] is not None and silent is False
    return "CONTINUE" if ok else "REJECT_SILENT_FILL"

valid = {
    "case_id": "caso-ra-1b",
    "values": [1, None, 3],
    "median": 2,
    "indicator": [False, True, False],
}
invalid = {
    "case_id": "caso-ra-1b",
    "values": [1, None, 3],
    "median": 2,
    "indicator": [False, False, False],
}
uncertain = {k: v for k, v in valid.items() if k != "median"}
results = [decide(r) for r in (valid, invalid, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_SILENT_FILL", "REQUEST_MEDIAN"]
` ,
          output: `CONTINUE REJECT_SILENT_FILL REQUEST_MEDIAN` ,
        },
      },
      {
        id: "S32-T2-A-E1",
        subtopicId: "S32-T2-A",
        kind: "guided",
        title: "Shared, degree y path sin label",
        preamble:
          "- **Contexto:** el mini-grafo sintético Red Andina alimenta features, no veredictos.\n- **Meta:** calcular shared, degree y los caminos E1–E2 (en la tabla) y E1–E9 (ausente, 99) con `uses_label=False`.\n- **Éxito:** `S32-T2-A PASS`.\n- **Límites:** no uses la etiqueta de decisión en el cómputo; lee los caminos de `paths`.",
        instruction:
          "1. DEFECT: los caminos no leen `paths`, y meets exige uses_label True.\n2. `path_e2 = paths.get(\"E1-E2\", 99)` y `path_e9 = paths.get(\"E1-E9\", 99)`.\n3. meets con uses_label **False** y shared, degree y caminos correctos.\n4. Imprime `S32-T2-A` y el status.",
        hint: "paths.get('E1-E2', 99) da 1 porque la arista existe; paths.get('E1-E9', 99) da 99 porque falta.",
        hints: ["paths.get('E1-E2', 99) da 1 porque la arista existe; paths.get('E1-E9', 99) da 99 porque falta.", "shared = int(a_addr == b_addr); degree = len(neighbors['E1']); uses_label debe ser False."],
        edgeCases: ["camino presente en la tabla (E1–E2 = 1)", "camino ausente (E1–E9): 99, no 0", "uses_label True: la feature usaría la respuesta"],
        tests: "Imprime `S32-T2-A PASS` con los dos caminos leídos de `paths` y uses_label False.",
        feedback:
          "Shared, degree y path son topología observada en t. Exigir `uses_label=True` para “pasar” es entrenar con la respuesta: `REJECT_LABEL_AS_FEATURE` y un score que miente a la cola humana.",
        retrospective:
          "Features de grafo ≠ label: shared, degree y path son topología observada en t, no la respuesta del caso. El error clásico es colar `label_fraud` «porque ayuda al AUC» o exigir `uses_label=True` para «pasar». Pregunta: si E1-E9 no está en `paths`, ¿por qué el contrato es 99 y no 0? Siguiente (E2): escanear las columnas que lee el cálculo.",
        starterCode: {
          language: 'python',
          title: "s32-t2-a-e1.py",
          code: `# E1 — shared/graph features + no label (Red Andina sintético, sin PII real)
# DEFECT: los caminos no leen paths; uses_label tratado como requerido True
a_addr, b_addr = "Av1", "Av1"
neighbors = {"E1": ["E2", "E3"]}
paths = {"E1-E2": 1}
uses_label = False
shared = int(a_addr == b_addr)
degree = len(neighbors.get("E1", []))
path_e2 = path_e9 = 99  # DEFECT: ignora la tabla paths
meets = shared == 1 and degree == 2 and path_e2 == 1 and path_e9 == 99 and uses_label is True  # DEFECT
status = "PASS" if meets else "REJECT_LABEL_AS_FEATURE"
print("S32-T2-A", status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t2-a-e1.py",
          code: `a_addr, b_addr = "Av1", "Av1"
neighbors = {"E1": ["E2", "E3"]}
paths = {"E1-E2": 1}
uses_label = False
shared = int(a_addr == b_addr)
degree = len(neighbors.get("E1", []))
path_e2 = paths.get("E1-E2", 99)
path_e9 = paths.get("E1-E9", 99)
meets = shared == 1 and degree == 2 and path_e2 == 1 and path_e9 == 99 and uses_label is False
status = "PASS" if meets else "REJECT_LABEL_AS_FEATURE"
print("S32-T2-A", status)
assert meets is True
` ,
          output: `S32-T2-A PASS` ,
        },
      },
      {
        id: "S32-T2-A-E2",
        subtopicId: "S32-T2-A",
        kind: "independent",
        title: "Assess grafo y ban de label",
        preamble:
          "- **Contexto:** un cálculo de features de grafo que lee `decision_final` entrena con la respuesta y no debe promover.\n- **Meta:** PASS si ninguna columna de `inputs` delata la decisión; REJECT si alguna contiene `label` o `decision`; MISSING sin neighbors.\n- **Éxito:** `PASS REJECT_LABEL_AS_FEATURE MISSING:neighbors`.\n- **Límites:** escanea los nombres de `inputs` por subcadena; sin neighbors no hay features de grafo que evaluar.",
        instruction:
          "1. DEFECT: devuelve PASS sin mirar `inputs`.\n2. Missing keys primero.\n3. Escanea `inputs`: si algún nombre contiene `label` o `decision`, REJECT_LABEL_AS_FEATURE; si no, PASS.\n4. Imprime las tres rutas.",
        hint: "Missing keys primero; después, leaky = [c for c in inputs if 'label' in c or 'decision' in c].",
        hints: ["Missing keys primero; después, leaky = [c for c in inputs if 'label' in c or 'decision' in c].", "El adverso usa `decision_final`, no `label_*`: buscar solo 'label' lo deja pasar."],
        edgeCases: ["columna `decision_final` en inputs: es la respuesta, aunque no diga label", "falta `neighbors`: MISSING antes de escanear", "nombre exacto frente a subcadena: `'label' in inputs` no detecta `label_fraud`"],
        tests: "Salida: `PASS REJECT_LABEL_AS_FEATURE MISSING:neighbors`.",
        feedback:
          "El grafo no autoriza parentesco ni fraude: solo topología observada en t. Un label como feature infla el AUC y deja a la cola humana con un veredicto disfrazado de score.",
        retrospective:
          "La prueba de que una feature de grafo no usa la respuesta está en los nombres de lo que lee, no en un flag puesto a mano. `decision_final` delata la respuesta igual que `label_fraud`. Pregunta: si `inputs` trae `label_fraud_v2`, ¿PASS o REJECT, y por qué basta la subcadena? Luego (E3): `REQUEST_GRAPH_FEAT`.",
        starterCode: {
          language: 'python',
          title: "s32-t2-a-e2.py",
          code: `# E2 — assess graph+label ban (Red Andina sintético, sin PII real)
# DEFECT: PASS sin mirar qué columnas lee el cálculo
def assess(record: dict) -> str:
    required = {"case_id", "a_addr", "b_addr", "neighbors", "paths", "inputs"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS"  # DEFECT: no escanea inputs

valid = {
    "case_id": "caso-ra-2a",
    "a_addr": "Av1", "b_addr": "Av1",
    "neighbors": {"E1": ["E2", "E3"]},
    "paths": {"E1-E2": 1},
    "inputs": ["shared_address", "degree", "path_len"],
}
invalid = {**valid, "inputs": ["shared_address", "degree", "decision_final"]}
incomplete = {k: v for k, v in valid.items() if k != "neighbors"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t2-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "a_addr", "b_addr", "neighbors", "paths", "inputs"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    leaky = [c for c in record["inputs"] if "label" in c or "decision" in c]
    return "PASS" if not leaky else "REJECT_LABEL_AS_FEATURE"

valid = {
    "case_id": "caso-ra-2a",
    "a_addr": "Av1", "b_addr": "Av1",
    "neighbors": {"E1": ["E2", "E3"]},
    "paths": {"E1-E2": 1},
    "inputs": ["shared_address", "degree", "path_len"],
}
invalid = {**valid, "inputs": ["shared_address", "degree", "decision_final"]}
incomplete = {k: v for k, v in valid.items() if k != "neighbors"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
          output: `PASS REJECT_LABEL_AS_FEATURE MISSING:neighbors` ,
        },
      },
      {
        id: "S32-T2-A-E3",
        subtopicId: "S32-T2-A",
        kind: "transfer",
        title: "Fail-closed: REQUEST_GRAPH_FEAT sin inventar 0",
        preamble:
          "- **Contexto:** sin vecinos no hay feature de grado legítima: pedir el grafo es mejor que inventar 0.\n- **Meta:** columnas limpias → CONTINUE; etiqueta de decisión en `inputs` → REJECT; sin neighbors → REQUEST_GRAPH_FEAT.\n- **Éxito:** `CONTINUE REJECT_LABEL_AS_FEATURE REQUEST_GRAPH_FEAT`.\n- **Límites:** no inventes degree=0; escanea `inputs` por subcadena.",
        instruction:
          "1. DEFECT: missing→CONTINUE, y CONTINUE sin mirar `inputs`.\n2. Sin neighbors → REQUEST_GRAPH_FEAT.\n3. Con grafo: CONTINUE solo si ningún nombre de `inputs` contiene `label` o `decision`.\n4. Imprime las tres decisiones.",
        hint: "Sin neighbors → REQUEST_GRAPH_FEAT, antes de escanear.",
        hints: ["Sin neighbors → REQUEST_GRAPH_FEAT, antes de escanear.", "CONTINUE solo si ningún nombre de inputs contiene 'label' o 'decision'."],
        edgeCases: ["falta `neighbors`: REQUEST_GRAPH_FEAT, no degree=0", "`decision_final` en inputs: REJECT", "inputs limpios: CONTINUE"],
        tests: "Salida: `CONTINUE REJECT_LABEL_AS_FEATURE REQUEST_GRAPH_FEAT`.",
        feedback:
          "Pedir la feature de grafo es mejor que inventar degree=0 en silencio. El `CONTINUE` se gana escaneando las columnas que el cálculo lee, no leyendo un flag: los valores por defecto silenciosos contaminan el baseline S33.",
        retrospective:
          "Pedir la feature de grafo evita valores por defecto silenciosos que contaminan el baseline S33. El error clásico es inventar degree=0 «por si acaso» cuando faltan vecinos. Pregunta: ¿qué código sale si falta `neighbors` y el resto del registro está completo?",
        starterCode: {
          language: 'python',
          title: "s32-t2-a-e3.py",
          code: `# E3 — decide REJECT_LABEL_AS_FEATURE (Red Andina sintético, sin PII real)
# DEFECT: missing→CONTINUE; no escanea inputs
def decide(record: dict) -> str:
    required = {"case_id", "a_addr", "b_addr", "neighbors", "paths", "inputs"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE"  # DEFECT: no escanea inputs

valid = {
    "case_id": "caso-ra-2a",
    "a_addr": "Av1", "b_addr": "Av1",
    "neighbors": {"E1": ["E2", "E3"]},
    "paths": {"E1-E2": 1},
    "inputs": ["shared_address", "degree", "path_len"],
}
invalid = {**valid, "inputs": ["shared_address", "degree", "decision_final"]}
uncertain = {k: v for k, v in valid.items() if k != "neighbors"}
print(*[decide(r) for r in (valid, invalid, uncertain)])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t2-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "a_addr", "b_addr", "neighbors", "paths", "inputs"}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_GRAPH_FEAT"
    leaky = [c for c in record["inputs"] if "label" in c or "decision" in c]
    return "CONTINUE" if not leaky else "REJECT_LABEL_AS_FEATURE"

valid = {
    "case_id": "caso-ra-2a",
    "a_addr": "Av1", "b_addr": "Av1",
    "neighbors": {"E1": ["E2", "E3"]},
    "paths": {"E1-E2": 1},
    "inputs": ["shared_address", "degree", "path_len"],
}
invalid = {**valid, "inputs": ["shared_address", "degree", "decision_final"]}
uncertain = {k: v for k, v in valid.items() if k != "neighbors"}
results = [decide(r) for r in (valid, invalid, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_LABEL_AS_FEATURE", "REQUEST_GRAPH_FEAT"]
` ,
          output: `CONTINUE REJECT_LABEL_AS_FEATURE REQUEST_GRAPH_FEAT` ,
        },
      },
      {
        id: "S32-T2-B-E1",
        subtopicId: "S32-T2-B",
        kind: "guided",
        title: "Ventana half-open sin incluir t",
        preamble:
          "- **Contexto:** en features de frecuencia del caso Red Andina, contar el evento en t filtra el futuro al modelo.\n- **Meta:** corregir el predicado a `t−w <= ts < t` (count=2) y comprobarlo con un evento justo en t (`includes_t=False`).\n- **Éxito:** `S32-T2-B PASS`.\n- **Límites:** no uses `<= t`; includes_t prueba la función, no es un booleano escrito a mano.",
        instruction:
          "1. DEFECT: `<= t` en `window_count`.\n2. Cambia el predicado a `ts < t`.\n3. Ejecuta: `includes_t` pasa la lista `[t]` por la misma función y debe salir False.\n4. Imprime `S32-T2-B` y el status.",
        hint: "Predicado correcto: t - w <= ts < t (estricto en t).",
        hints: ["Predicado correcto: t - w <= ts < t (estricto en t).", "includes_t llama a window_count con un solo evento en t: si la función lo cuenta, incluye el instante de decisión."],
        edgeCases: ["evento justo en t (ts=5): no se cuenta", "evento en el borde izquierdo t−w (ts=2): sí se cuenta", "evento anterior a la ventana (ts=1): no se cuenta"],
        tests: "Imprime `S32-T2-B PASS` con count 2 e includes_t False.",
        feedback:
          "Incluir t es leakage temporal. La política half-open es el contrato documentado en el catálogo: train y serve deben usar el mismo predicado o el score offline engaña a la cola.",
        retrospective:
          "Estricto en t protege el momento de decisión: el modelo no debe ver el evento que dispara el score. El error clásico es «cerrado se ve más estable» o redondear con `<= t`. Pregunta: ¿qué count esperas si un evento cae exactamente en t? Siguiente (E2): recontar desde los eventos el número que trae el registro.",
        starterCode: {
          language: 'python',
          title: "s32-t2-b-e1.py",
          code: `# E1 — ventana half-open (Red Andina sintético, sin PII real)
# DEFECT: usa <= t (incluye el instante de decisión)
def window_count(events, t, w):
    return sum(1 for ts in events if t - w <= ts <= t)  # DEFECT

events, t, w = [1, 2, 3, 5], 5, 3
count = window_count(events, t, w)
# prueba de la política: un único evento justo en t no debe contarse
includes_t = window_count([t], t, w) > 0
meets = count == 2 and includes_t is False
status = "PASS" if meets else "REJECT_FUTURE_TS"
print("S32-T2-B", status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t2-b-e1.py",
          code: `def window_count(events, t, w):
    return sum(1 for ts in events if t - w <= ts < t)

events, t, w = [1, 2, 3, 5], 5, 3
count = window_count(events, t, w)
includes_t = window_count([t], t, w) > 0
meets = count == 2 and includes_t is False
status = "PASS" if meets else "REJECT_FUTURE_TS"
print("S32-T2-B", status)
assert meets is True
` ,
          output: `S32-T2-B PASS` ,
        },
      },
      {
        id: "S32-T2-B-E2",
        subtopicId: "S32-T2-B",
        kind: "independent",
        title: "Assess ventana: recuenta desde los eventos",
        preamble:
          "- **Contexto:** el registro trae el `count` que calculó el pipeline; un pipeline con ventana cerrada cuenta también el evento en t.\n- **Meta:** recontar half-open desde `events` y comparar: PASS si coincide, REJECT si el pipeline contó otra cosa; MISSING sin w.\n- **Éxito:** `PASS REJECT_FUTURE_TS MISSING:w`.\n- **Límites:** si falta w no intentes el conteo; no compares con un número fijo.",
        instruction:
          "1. DEFECT: aprueba cualquier `count` sin recontar.\n2. Missing w → MISSING:w.\n3. Recuenta `t - w <= ts < t` sobre `events` y compara con `record[\"count\"]`.\n4. Imprime las tres rutas.",
        hint: "Si falta w no intentes el conteo.",
        hints: ["Si falta w no intentes el conteo.", "En el adverso, half-open [2, 5) cuenta solo el 4; el registro dice 2 porque incluyó el 5."],
        edgeCases: ["falta `w`: MISSING:w", "registro con el count de la ventana cerrada (2) cuando half-open da 1: REJECT", "comparar con un 2 fijo aprueba el adverso"],
        tests: "Salida: `PASS REJECT_FUTURE_TS MISSING:w`.",
        feedback:
          "El adverso modela un pipeline que contó el evento en t: es leakage de la política de ventana, no un schema roto. Recontar desde `events` es la prueba; un número fijo o un flag del registro no lo son.",
        retrospective:
          "El registro dice `count=2` en los dos casos; solo recontar desde `events` separa el limpio del que contó t. Pregunta: si falta `w`, ¿intentas el conteo o devuelves MISSING? Luego (E3): `REQUEST_WINDOW` sin inventar w=7.",
        starterCode: {
          language: 'python',
          title: "s32-t2-b-e2.py",
          code: `# E2 — assess window features (Red Andina sintético, sin PII real)
# DEFECT: confía en el count que trae el registro
def assess(record: dict) -> str:
    required = {"case_id", "events", "t", "w", "count"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["count"] >= 0 else "REJECT_FUTURE_TS"  # DEFECT

valid = {"case_id": "caso-ra-2b", "events": [1, 2, 3, 5], "t": 5, "w": 3, "count": 2}
# el pipeline contó también el evento en t=5 (ventana cerrada)
invalid = {"case_id": "caso-ra-2b", "events": [1, 4, 5], "t": 5, "w": 3, "count": 2}
incomplete = {k: v for k, v in valid.items() if k != "w"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t2-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "events", "t", "w", "count"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    events, t, w = record["events"], record["t"], record["w"]
    half_open = sum(1 for ts in events if t - w <= ts < t)
    return "PASS" if record["count"] == half_open else "REJECT_FUTURE_TS"

valid = {"case_id": "caso-ra-2b", "events": [1, 2, 3, 5], "t": 5, "w": 3, "count": 2}
# el pipeline contó también el evento en t=5 (ventana cerrada)
invalid = {"case_id": "caso-ra-2b", "events": [1, 4, 5], "t": 5, "w": 3, "count": 2}
incomplete = {k: v for k, v in valid.items() if k != "w"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
          output: `PASS REJECT_FUTURE_TS MISSING:w` ,
        },
      },
      {
        id: "S32-T2-B-E3",
        subtopicId: "S32-T2-B",
        kind: "transfer",
        title: "Fail-closed: REQUEST_WINDOW sin inventar w",
        preamble:
          "- **Contexto:** sin ancho `w` no hay feature de frecuencia legítima hacia S33.\n- **Meta:** count igual al recuento half-open → CONTINUE; count que incluyó t → REJECT; sin w → REQUEST_WINDOW.\n- **Éxito:** `CONTINUE REJECT_FUTURE_TS REQUEST_WINDOW`.\n- **Límites:** no inventes w; recuenta desde events, no compares con un número fijo.",
        instruction:
          "1. DEFECT: missing→CONTINUE, y compara con un 2 fijo.\n2. Sin w → REQUEST_WINDOW.\n3. Con w: recuenta half-open y CONTINUE solo si coincide con `record[\"count\"]`.\n4. Imprime las tres decisiones.",
        hint: "Sin w → REQUEST_WINDOW. Con w presente, recuenta desde events.",
        hints: ["Sin w → REQUEST_WINDOW. Con w presente, recuenta desde events.", "CONTINUE solo si record['count'] == sum(1 for ts in events if t - w <= ts < t)."],
        edgeCases: ["falta `w`: REQUEST_WINDOW, no w=7 por costumbre", "count de ventana cerrada: REJECT", "count fijo en 2: aprueba el adverso"],
        tests: "Salida: `CONTINUE REJECT_FUTURE_TS REQUEST_WINDOW`.",
        feedback:
          "Sin ancho de ventana no hay feature temporal legítima hacia S33. Inventar w=7 “por costumbre” es silent default: pide el prerequisito, no improvises, o el score offline y serve divergen en silencio.",
        retrospective:
          "Sin ancho de ventana no hay feature de frecuencia legítima hacia S33: pedir `w` es fail-closed, no improvisar 7 “por costumbre”. El error clásico es CONTINUE cuando falta el prerequisito. Pregunta: ¿REJECT o REQUEST si falta `w` y el record trae events y t? Ese matiz (ausencia ≠ incumplimiento) se reutiliza en todo el promote.",
        starterCode: {
          language: 'python',
          title: "s32-t2-b-e3.py",
          code: `# E3 — decide REQUEST_WINDOW (Red Andina sintético, sin PII real)
# DEFECT: missing→CONTINUE; compara con un número fijo
def decide(record: dict) -> str:
    required = {"case_id", "events", "t", "w", "count"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["count"] == 2 else "REJECT_FUTURE_TS"  # DEFECT

valid = {"case_id": "caso-ra-2b", "events": [1, 2, 3, 5], "t": 5, "w": 3, "count": 2}
# el pipeline contó también el evento en t=5 (ventana cerrada)
invalid = {"case_id": "caso-ra-2b", "events": [1, 4, 5], "t": 5, "w": 3, "count": 2}
uncertain = {k: v for k, v in valid.items() if k != "w"}
print(*[decide(r) for r in (valid, invalid, uncertain)])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t2-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "events", "t", "w", "count"}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_WINDOW"
    events, t, w = record["events"], record["t"], record["w"]
    # recuento half-open; no confiar en el número que trae el registro
    half_open = sum(1 for ts in events if t - w <= ts < t)
    return "CONTINUE" if record["count"] == half_open else "REJECT_FUTURE_TS"

valid = {"case_id": "caso-ra-2b", "events": [1, 2, 3, 5], "t": 5, "w": 3, "count": 2}
# el pipeline contó también el evento en t=5 (ventana cerrada)
invalid = {"case_id": "caso-ra-2b", "events": [1, 4, 5], "t": 5, "w": 3, "count": 2}
uncertain = {k: v for k, v in valid.items() if k != "w"}
results = [decide(r) for r in (valid, invalid, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_FUTURE_TS", "REQUEST_WINDOW"]
` ,
          output: `CONTINUE REJECT_FUTURE_TS REQUEST_WINDOW` ,
        },
      },
      {
        id: "S32-T3-A-E1",
        subtopicId: "S32-T3-A",
        kind: "guided",
        title: "ModeImputer: fit real y transform",
        preamble:
          "- **Contexto:** en el pipeline categórico de canal, la moda debe aprenderse de train, no adivinarse.\n- **Meta:** fit aprende la moda de los valores no ausentes con `statistics.mode`; transform rellena None con `self.mode` y falla si no hubo fit.\n- **Éxito:** `S32-T3-A PASS`: dos trains distintos dan modas distintas y el transform sin fit lanza error.\n- **Límites:** no escribas \"app\" en transform; raise si mode is None.",
        instruction:
          "1. DEFECT: fit deja mode=None y transform escribe \"app\" a mano.\n2. En fit, aprende la moda de los valores de xs que no son None.\n3. En transform, lanza RuntimeError si no hubo fit y usa self.mode.\n4. Imprime `S32-T3-A` y el status.",
        hint: "En transform, si self.mode is None: raise RuntimeError('not fitted').",
        hints: ["En transform, si self.mode is None: raise RuntimeError('not fitted').", "fit usa mode([x for x in xs if x is not None]); el segundo train tiene moda 'web'."],
        edgeCases: ["segundo train con moda `web`: un \"app\" escrito a mano falla", "train con None: no cuenta como valor", "transform antes de fit: RuntimeError"],
        tests: "Imprime `S32-T3-A PASS`: modas `app` y `web` aprendidas y error al transformar sin fit.",
        feedback:
          "El orden fit→transform es el contrato. Un transform “que siempre pone app” no se puede versionar ni servir de forma auditable hacia el baseline S33.",
        retrospective:
          "La moda se aprende en fit y se reutiliza en serve: escribir `\"app\"` en transform no se puede versionar ni auditar. El error clásico es «ya sé cuál es la mayoritaria del fixture» y copiarla en el código. Pregunta: si train fuera `[\"web\", \"app\"]`, un empate, ¿qué moda devuelve `statistics.mode` y por qué es la misma en cada ejecución? Siguiente (E2): comparar lo servido con la moda de train.",
        starterCode: {
          language: 'python',
          title: "s32-t3-a-e1.py",
          code: `# E1 — ModeImputer fit order (Red Andina sintético, sin PII real)
# DEFECT: fit no aprende; transform no exige fit y escribe "app" a mano
from statistics import mode

class ModeImputer:
    def __init__(self):
        self.mode = None
    def fit(self, xs):
        self.mode = None  # DEFECT: no aprende
        return self
    def transform(self, xs):
        return ["app" if x is None else x for x in xs]  # DEFECT: hardcode sin estado

a = ModeImputer().fit(["app", "app", "web"]).transform([None, "web"])
b = ModeImputer().fit(["web", "web", None, "app"]).transform([None, "app"])
try:
    ModeImputer().transform([None])
    raised = False
except RuntimeError:
    raised = True
meets = a == ["app", "web"] and b == ["web", "app"] and raised
status = "PASS" if meets else "REJECT_TRANSFORM_BEFORE_FIT"
print("S32-T3-A", status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t3-a-e1.py",
          code: `from statistics import mode

class ModeImputer:
    def __init__(self):
        self.mode = None
    def fit(self, xs):
        self.mode = mode([x for x in xs if x is not None])
        return self
    def transform(self, xs):
        if self.mode is None:
            raise RuntimeError("not fitted")
        return [self.mode if x is None else x for x in xs]

a = ModeImputer().fit(["app", "app", "web"]).transform([None, "web"])
b = ModeImputer().fit(["web", "web", None, "app"]).transform([None, "app"])
try:
    ModeImputer().transform([None])
    raised = False
except RuntimeError:
    raised = True
meets = a == ["app", "web"] and b == ["web", "app"] and raised
status = "PASS" if meets else "REJECT_TRANSFORM_BEFORE_FIT"
print("S32-T3-A", status)
assert meets is True
` ,
          output: `S32-T3-A PASS` ,
        },
      },
      {
        id: "S32-T3-A-E2",
        subtopicId: "S32-T3-A",
        kind: "independent",
        title: "Assess fit real frente a lo servido",
        preamble:
          "- **Contexto:** un notebook que transforma antes del fit rellena con un valor por defecto y no deja estado reproducible para serve.\n- **Meta:** ajustar la moda con `train_xs`, transformar `serve_xs` y comparar con `served`: PASS si coincide, REJECT si no; MISSING sin train_xs.\n- **Éxito:** `PASS REJECT_TRANSFORM_BEFORE_FIT MISSING:train_xs`.\n- **Límites:** no confíes en un flag `fitted`; la moda sale de train_xs.",
        instruction:
          "1. DEFECT: aprueba lo servido sin ajustar nada.\n2. Missing train_xs primero.\n3. Ajusta la moda de train_xs, transforma serve_xs y compara con `served`.\n4. Imprime las tres rutas.",
        hint: "Missing train_xs primero; después mode([x for x in train_xs if x is not None]).",
        hints: ["Missing train_xs primero; después mode([x for x in train_xs if x is not None]).", "En el adverso la moda de train es 'web', pero lo servido rellenó con 'app': ese relleno no salió del fit."],
        edgeCases: ["falta `train_xs`: MISSING, no REJECT", "lo servido rellena con `app` cuando la moda de train es `web`: REJECT", "train sin valores (solo None): no hay moda que aprender"],
        tests: "Salida: `PASS REJECT_TRANSFORM_BEFORE_FIT MISSING:train_xs`.",
        feedback:
          "El estado ajustado se demuestra recalculando la moda con train_xs y reproduciendo lo servido. Un flag no es evidencia: sin estado serializable no hay train≡serve ni baseline auditable.",
        retrospective:
          "Un flag `fitted` no es evidencia de estado: o la moda de `train_xs` explica lo servido, o el notebook transformó antes de ajustar. Sin estado serializable no hay train≡serve ni baseline auditable. Pregunta: ¿por qué la falta de `train_xs` es MISSING y no REJECT_TRANSFORM_BEFORE_FIT? Luego (E3): `REQUEST_FIT_STATE`.",
        starterCode: {
          language: 'python',
          title: "s32-t3-a-e2.py",
          code: `# E2 — assess transformer fit (Red Andina sintético, sin PII real)
# DEFECT: aprueba lo servido sin ajustar la moda de train
from statistics import mode

def assess(record: dict) -> str:
    required = {"case_id", "train_xs", "serve_xs", "served"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if None not in record["served"] else "REJECT_TRANSFORM_BEFORE_FIT"  # DEFECT

valid = {
    "case_id": "caso-ra-3a",
    "train_xs": ["app", "app", "web"],
    "serve_xs": [None, "web"],
    "served": ["app", "web"],
}
# el notebook transformó antes del fit y rellenó con un "app" por defecto
invalid = {
    "case_id": "caso-ra-3a",
    "train_xs": ["web", "web", "app"],
    "serve_xs": [None, "app"],
    "served": ["app", "app"],
}
incomplete = {k: v for k, v in valid.items() if k != "train_xs"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t3-a-e2.py",
          code: `from statistics import mode

def assess(record: dict) -> str:
    required = {"case_id", "train_xs", "serve_xs", "served"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    seen = [x for x in record["train_xs"] if x is not None]
    if not seen:
        return "REJECT_TRANSFORM_BEFORE_FIT"
    m = mode(seen)
    expected = [m if x is None else x for x in record["serve_xs"]]
    return "PASS" if record["served"] == expected else "REJECT_TRANSFORM_BEFORE_FIT"

valid = {
    "case_id": "caso-ra-3a",
    "train_xs": ["app", "app", "web"],
    "serve_xs": [None, "web"],
    "served": ["app", "web"],
}
# el notebook transformó antes del fit y rellenó con un "app" por defecto
invalid = {
    "case_id": "caso-ra-3a",
    "train_xs": ["web", "web", "app"],
    "serve_xs": [None, "app"],
    "served": ["app", "app"],
}
incomplete = {k: v for k, v in valid.items() if k != "train_xs"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
          output: `PASS REJECT_TRANSFORM_BEFORE_FIT MISSING:train_xs` ,
        },
      },
      {
        id: "S32-T3-A-E3",
        subtopicId: "S32-T3-A",
        kind: "transfer",
        title: "Fail-closed: REQUEST_FIT_STATE hacia fs-vN",
        preamble:
          "- **Contexto:** sin train_xs no hay estado de fit que serializar hacia `fs-vN`.\n- **Meta:** lo servido coincide con la moda de train → CONTINUE; no coincide → REJECT; sin train → REQUEST_FIT_STATE.\n- **Éxito:** `CONTINUE REJECT_TRANSFORM_BEFORE_FIT REQUEST_FIT_STATE`.\n- **Límites:** no inventes mode='app' sin fit; compara `served` con el transform recalculado.",
        instruction:
          "1. DEFECT: missing→CONTINUE, y CONTINUE sin ajustar.\n2. Sin train_xs → REQUEST_FIT_STATE.\n3. Con train: ajusta la moda, transforma serve_xs y CONTINUE solo si coincide con `served`.\n4. Imprime las tres decisiones.",
        hint: "Sin train_xs → REQUEST_FIT_STATE. Con train, la moda de los valores no ausentes.",
        hints: ["Sin train_xs → REQUEST_FIT_STATE. Con train, la moda de los valores no ausentes.", "CONTINUE solo si served == [m if x is None else x for x in serve_xs]."],
        edgeCases: ["falta `train_xs`: REQUEST_FIT_STATE", "relleno con `app` cuando la moda de train es `web`: REJECT", "lo servido coincide con la moda aprendida: CONTINUE"],
        tests: "Salida: `CONTINUE REJECT_TRANSFORM_BEFORE_FIT REQUEST_FIT_STATE`.",
        feedback:
          "Pedir el estado de fit evita valores por defecto silenciosos en serve. El `CONTINUE` se gana ajustando la moda y reproduciendo lo servido, no leyendo un flag ni inventando la moda «app».",
        retrospective:
          "Sin `train_xs` no hay state que serializar hacia `fs-vN`: pedir el prerequisito es mejor que inventar mode=`\"app\"`. El error clásico es CONTINUE ciego o un silent default “porque en el demo era app”. Pregunta: ¿qué sale si falta `train_xs`? Ese REQUEST protege el promote a S33.",
        starterCode: {
          language: 'python',
          title: "s32-t3-a-e3.py",
          code: `# E3 — decide REQUEST_FIT_STATE (Red Andina sintético, sin PII real)
# DEFECT: missing→CONTINUE; no ajusta ni compara
from statistics import mode

def decide(record: dict) -> str:
    required = {"case_id", "train_xs", "serve_xs", "served"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE"  # DEFECT: no ajusta ni compara

valid = {
    "case_id": "caso-ra-3a",
    "train_xs": ["app", "app", "web"],
    "serve_xs": [None, "web"],
    "served": ["app", "web"],
}
# el notebook transformó antes del fit y rellenó con un "app" por defecto
invalid = {
    "case_id": "caso-ra-3a",
    "train_xs": ["web", "web", "app"],
    "serve_xs": [None, "app"],
    "served": ["app", "app"],
}
uncertain = {k: v for k, v in valid.items() if k != "train_xs"}
print(*[decide(r) for r in (valid, invalid, uncertain)])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t3-a-e3.py",
          code: `from statistics import mode

def decide(record: dict) -> str:
    required = {"case_id", "train_xs", "serve_xs", "served"}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_FIT_STATE"
    seen = [x for x in record["train_xs"] if x is not None]
    if not seen:
        return "REJECT_TRANSFORM_BEFORE_FIT"
    m = mode(seen)
    expected = [m if x is None else x for x in record["serve_xs"]]
    return "CONTINUE" if record["served"] == expected else "REJECT_TRANSFORM_BEFORE_FIT"

valid = {
    "case_id": "caso-ra-3a",
    "train_xs": ["app", "app", "web"],
    "serve_xs": [None, "web"],
    "served": ["app", "web"],
}
# el notebook transformó antes del fit y rellenó con un "app" por defecto
invalid = {
    "case_id": "caso-ra-3a",
    "train_xs": ["web", "web", "app"],
    "serve_xs": [None, "app"],
    "served": ["app", "app"],
}
uncertain = {k: v for k, v in valid.items() if k != "train_xs"}
results = [decide(r) for r in (valid, invalid, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_TRANSFORM_BEFORE_FIT", "REQUEST_FIT_STATE"]
` ,
          output: `CONTINUE REJECT_TRANSFORM_BEFORE_FIT REQUEST_FIT_STATE` ,
        },
      },
      {
        id: "S32-T3-B-E1",
        subtopicId: "S32-T3-B",
        kind: "guided",
        title: "JSON state y mediana en serve",
        preamble:
          "- **Contexto:** el lote de serve del caso Red Andina no puede ir con None si el estado guardado ya tiene la mediana de train.\n- **Meta:** cargar el estado desde JSON, aplicar su mediana y comprobar que la versión empieza por `fs-v`, para dos estados distintos.\n- **Éxito:** `S32-T3-B PASS` (serve `[2, 4]` con fs-v1 y `[1, 7]` con fs-v2).\n- **Límites:** no escribas el lote esperado a mano; un lote sin la mediana aplicada es `REJECT_STATE_NOT_APPLIED`, y una versión inválida, `REJECT_UNVERSIONED`.",
        instruction:
          "1. DEFECT: `serve` devuelve el lote sin aplicar la mediana.\n2. `loaded = json.loads(state_json)` ya está hecho.\n3. Rellena cada None con `loaded[\"median\"]`.\n4. Imprime `S32-T3-B` y el status.",
        hint: "out = [loaded['median'] if x is None else x for x in batch].",
        hints: ["out = [loaded['median'] if x is None else x for x in batch].", "El segundo estado tiene median=7: un lote escrito a mano para el primero no lo cumple."],
        edgeCases: ["segundo estado con mediana 7: el resultado sale del estado cargado", "versión sin prefijo `fs-v`: REJECT_UNVERSIONED", "lote sin None: queda igual"],
        tests: "Imprime `S32-T3-B PASS` cuando los dos lotes reciben la mediana de su estado.",
        feedback:
          "La ida y vuelta por JSON es el contrato de persistencia. Servir sin aplicar la mediana deja None en producción (`REJECT_STATE_NOT_APPLIED`), y sin versión legible S33 no puede citar el artefacto (`REJECT_UNVERSIONED`).",
        retrospective:
          "Estado versionado + aplicación idéntica = train≡serve: no basta imprimir `fs-v1` si el lote sigue con `None`. El error clásico es «solo chequear que existe version». Pregunta: ¿qué debe quedar en serve si el lote es `[1, None]` y median=7? Siguiente (E2): un registro que cita otra versión que la del estado.",
        starterCode: {
          language: 'python',
          title: "s32-t3-b-e1.py",
          code: `# E1 — persistencia del estado (Red Andina sintético, sin PII real)
# DEFECT: serve no aplica la mediana del estado cargado
import json

def serve(state_json, batch):
    loaded = json.loads(state_json)
    versioned = str(loaded.get("version", "")).startswith("fs-v")
    out = list(batch)  # DEFECT: no aplica median
    return versioned, out

v1, out1 = serve(json.dumps({"median": 2, "version": "fs-v1"}), [None, 4])
v2, out2 = serve('{"median": 7, "version": "fs-v2"}', [1, None])
if not (v1 and v2):
    status = "REJECT_UNVERSIONED"
elif out1 == [2, 4] and out2 == [1, 7]:
    status = "PASS"
else:
    status = "REJECT_STATE_NOT_APPLIED"
print("S32-T3-B", status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t3-b-e1.py",
          code: `import json

def serve(state_json, batch):
    loaded = json.loads(state_json)
    versioned = str(loaded.get("version", "")).startswith("fs-v")
    out = [loaded["median"] if x is None else x for x in batch]
    return versioned, out

v1, out1 = serve(json.dumps({"median": 2, "version": "fs-v1"}), [None, 4])
v2, out2 = serve('{"median": 7, "version": "fs-v2"}', [1, None])
if not (v1 and v2):
    status = "REJECT_UNVERSIONED"
elif out1 == [2, 4] and out2 == [1, 7]:
    status = "PASS"
else:
    status = "REJECT_STATE_NOT_APPLIED"
print("S32-T3-B", status)
assert status == "PASS"
` ,
          output: `S32-T3-B PASS` ,
        },
      },
      {
        id: "S32-T3-B-E2",
        subtopicId: "S32-T3-B",
        kind: "independent",
        title: "Assess fs-vN y apply de mediana",
        preamble:
          "- **Contexto:** el id `fs-vN` es lo que el baseline S33 citará; un registro que cita una versión distinta de la del estado que carga no se promueve.\n- **Meta:** PASS si la versión del registro empieza por `fs-v`, coincide con la del estado cargado y el estado trae mediana; REJECT si no; MISSING sin version.\n- **Éxito:** `PASS REJECT_UNVERSIONED MISSING:version`.\n- **Límites:** carga el estado; no apruebes solo por el prefijo del registro.",
        instruction:
          "1. DEFECT: aprueba solo cuando la versión está vacía.\n2. Missing version → MISSING:version.\n3. Carga el estado (ida y vuelta JSON) y compara su `version` con la del registro; exige prefijo `fs-v` y mediana.\n4. Imprime las tres rutas.",
        hint: "loaded = json.loads(json.dumps(record['state'])); compara loaded['version'] con record['version'].",
        hints: ["loaded = json.loads(json.dumps(record['state'])); compara loaded['version'] con record['version'].", "El adverso cita fs-v2 pero carga un estado fs-v1: el prefijo es válido y la versión no coincide."],
        edgeCases: ["registro fs-v2 con estado fs-v1: REJECT", "versión vacía (`\"\"`): REJECT, sin tomar la del estado como respaldo", "falta `version`: MISSING"],
        tests: "Salida: `PASS REJECT_UNVERSIONED MISSING:version`.",
        feedback:
          "El id `fs-vN` es el que S33 consumirá, y tiene que ser el del estado que de verdad se carga. Un prefijo válido en el registro no prueba nada si el estado es de otra versión.",
        retrospective:
          "Cargar el estado y comparar su versión con la del registro demuestra que S33 citará el artefacto que se usó. Una versión vacía tampoco se arregla tomando la del estado. Pregunta: ¿PASS o REJECT si el registro dice `fs-v2` y el estado `fs-v1`, aunque la mediana sea 2? Luego (E3): `REQUEST_STATE_JSON`.",
        starterCode: {
          language: 'python',
          title: "s32-t3-b-e2.py",
          code: `# E2 — assess fit/transform persist (Red Andina sintético, sin PII real)
# DEFECT: aprueba sin cargar el estado ni comparar versiones
import json

def assess(record: dict) -> str:
    required = {"case_id", "state", "version", "serve_batch"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if not record["version"] else "REJECT_UNVERSIONED"  # DEFECT

valid = {
    "case_id": "caso-ra-3b",
    "state": {"median": 2, "version": "fs-v1"},
    "version": "fs-v1",
    "serve_batch": [None, 4],
}
# el registro cita fs-v2, pero el estado que carga es fs-v1
invalid = {
    "case_id": "caso-ra-3b",
    "state": {"median": 2, "version": "fs-v1"},
    "version": "fs-v2",
    "serve_batch": [None, 4],
}
incomplete = {k: v for k, v in valid.items() if k != "version"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t3-b-e2.py",
          code: `import json

def assess(record: dict) -> str:
    required = {"case_id", "state", "version", "serve_batch"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    loaded = json.loads(json.dumps(record["state"]))
    ver = str(record["version"] or "")
    same = ver.startswith("fs-v") and loaded.get("version") == ver
    if not same or loaded.get("median") is None:
        return "REJECT_UNVERSIONED"
    serve = [loaded["median"] if x is None else x for x in record["serve_batch"]]
    return "PASS" if None not in serve else "REJECT_UNVERSIONED"

valid = {
    "case_id": "caso-ra-3b",
    "state": {"median": 2, "version": "fs-v1"},
    "version": "fs-v1",
    "serve_batch": [None, 4],
}
# el registro cita fs-v2, pero el estado que carga es fs-v1
invalid = {
    "case_id": "caso-ra-3b",
    "state": {"median": 2, "version": "fs-v1"},
    "version": "fs-v2",
    "serve_batch": [None, 4],
}
incomplete = {k: v for k, v in valid.items() if k != "version"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
          output: `PASS REJECT_UNVERSIONED MISSING:version` ,
        },
      },
      {
        id: "S32-T3-B-E3",
        subtopicId: "S32-T3-B",
        kind: "transfer",
        title: "Fail-closed: REQUEST_STATE_JSON sin inventar version",
        preamble:
          "- **Contexto:** sin version en el registro no hay artefacto que S33 pueda citar.\n- **Meta:** versión del registro igual a la del estado cargado → CONTINUE; versión distinta o vacía → REJECT; sin version → REQUEST_STATE_JSON.\n- **Éxito:** `CONTINUE REJECT_UNVERSIONED REQUEST_STATE_JSON`.\n- **Límites:** no inventes version; carga el estado antes de decidir.",
        instruction:
          "1. DEFECT: missing→CONTINUE, y no carga el estado.\n2. Sin version → REQUEST_STATE_JSON.\n3. Con version: carga el estado y CONTINUE solo si su versión coincide con la del registro y trae mediana.\n4. Imprime las tres decisiones.",
        hint: "Sin version → REQUEST_STATE_JSON. Con version: ida y vuelta JSON del estado.",
        hints: ["Sin version → REQUEST_STATE_JSON. Con version: ida y vuelta JSON del estado.", "CONTINUE solo si ver.startswith('fs-v'), loaded['version'] == ver y loaded['median'] no es None."],
        edgeCases: ["falta `version`: REQUEST_STATE_JSON", "registro fs-v2 con estado fs-v1: REJECT", "versión vacía: REJECT"],
        tests: "Salida: `CONTINUE REJECT_UNVERSIONED REQUEST_STATE_JSON`.",
        feedback:
          "`REQUEST_STATE_JSON` es fail-closed cuando falta el artefacto. El `CONTINUE` se gana cargando el estado y comprobando que su versión es la que el registro cita, no con un flag versioned.",
        retrospective:
          "Falta de `version` en el registro es ausencia de artefacto: se pide el JSON de estado, no se inventa un id. El error clásico es promover con `version=\"\"`, con una versión distinta de la del estado, o CONTINUE sin cargarlo. Pregunta: ¿qué sale si `version=\"\"` (string vacío, key presente)? Ese matiz (REJECT_UNVERSIONED frente a REQUEST) cierra el traspaso a S33.",
        starterCode: {
          language: 'python',
          title: "s32-t3-b-e3.py",
          code: `# E3 — decide REQUEST_STATE_JSON (Red Andina sintético, sin PII real)
# DEFECT: missing→CONTINUE; no carga el estado
import json

def decide(record: dict) -> str:
    required = {"case_id", "state", "version", "serve_batch"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if not record["version"] else "REJECT_UNVERSIONED"  # DEFECT

valid = {
    "case_id": "caso-ra-3b",
    "state": {"median": 2, "version": "fs-v1"},
    "version": "fs-v1",
    "serve_batch": [None, 4],
}
# el registro cita fs-v2, pero el estado que carga es fs-v1
invalid = {
    "case_id": "caso-ra-3b",
    "state": {"median": 2, "version": "fs-v1"},
    "version": "fs-v2",
    "serve_batch": [None, 4],
}
uncertain = {k: v for k, v in valid.items() if k != "version"}
print(*[decide(r) for r in (valid, invalid, uncertain)])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t3-b-e3.py",
          code: `import json

def decide(record: dict) -> str:
    required = {"case_id", "state", "version", "serve_batch"}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_STATE_JSON"
    loaded = json.loads(json.dumps(record["state"]))
    ver = str(record["version"] or "")
    same = ver.startswith("fs-v") and loaded.get("version") == ver
    if not same or loaded.get("median") is None:
        return "REJECT_UNVERSIONED"
    serve = [loaded["median"] if x is None else x for x in record["serve_batch"]]
    return "CONTINUE" if None not in serve else "REJECT_UNVERSIONED"

valid = {
    "case_id": "caso-ra-3b",
    "state": {"median": 2, "version": "fs-v1"},
    "version": "fs-v1",
    "serve_batch": [None, 4],
}
# el registro cita fs-v2, pero el estado que carga es fs-v1
invalid = {
    "case_id": "caso-ra-3b",
    "state": {"median": 2, "version": "fs-v1"},
    "version": "fs-v2",
    "serve_batch": [None, 4],
}
uncertain = {k: v for k, v in valid.items() if k != "version"}
results = [decide(r) for r in (valid, invalid, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_UNVERSIONED", "REQUEST_STATE_JSON"]
` ,
          output: `CONTINUE REJECT_UNVERSIONED REQUEST_STATE_JSON` ,
        },
      },
      {
        id: "S32-T4-A-E1",
        subtopicId: "S32-T4-A",
        kind: "guided",
        title: "Split por tiempo y overlap de entidades",
        preamble:
          "- **Contexto:** el informe de split de CP-N3-B se deriva de las filas, no de números escritos en la pizarra.\n- **Meta:** train = ts < cut; test = ts >= cut; overlap = entidades presentes en los dos lados.\n- **Éxito:** `S32-T4-A n_train 2 n_test 2 overlap 1 REJECT_ENTITY_OVERLAP`: e2 tiene filas a ambos lados del corte.\n- **Límites:** no escribas tamaños a mano; una fila con ts igual al corte va a test.",
        instruction:
          "1. DEFECT: `n_train, n_test, overlap = 1, 1, 0` fijos.\n2. Filtra train y test por cut.\n3. Calcula len de cada lado y len de la intersección de entidades.\n4. Imprime el informe: con e2 a ambos lados, el status es REJECT_ENTITY_OVERLAP.",
        hint: "train = [r for r in rows if r['ts'] < cut]; overlap = set(entity train) ∩ set(entity test).",
        hints: ["train = [r for r in rows if r['ts'] < cut]; overlap = set(entity train) ∩ set(entity test).", "La fila de e2 con ts '2026-02-01' es igual al corte: va a test, y por eso e2 queda en los dos lados."],
        edgeCases: ["fila con ts igual al corte: va a test", "e2 a ambos lados del corte: overlap 1", "números escritos a mano: el informe no cambia aunque cambien las filas"],
        tests: "Imprime `S32-T4-A n_train 2 n_test 2 overlap 1 REJECT_ENTITY_OVERLAP`.",
        feedback:
          "El gate exige cero entidades compartidas, y el informe lo muestra con números derivados de las filas. Con e2 a ambos lados el status correcto es `REJECT_ENTITY_OVERLAP`; escribir `1, 1, 0` a mano habría aprobado un split contaminado.",
        retrospective:
          "Overlap se mide desde las filas, no se inventa en la pizarra. El error clásico es «ya sé que es cero en este fixture». Pregunta: ¿qué filas tendrías que excluir del test para que overlap baje a 0, y cuántas quedarían? Siguiente (E2): assess con entity repetida.",
        starterCode: {
          language: 'python',
          title: "s32-t4-a-e1.py",
          code: `# E1 — split por tiempo y entidad (Red Andina sintético, sin PII real)
# DEFECT: tamaños escritos a mano; no calcula overlap
rows = [
    {"ts": "2026-01-10", "entity": "e1"},
    {"ts": "2026-01-25", "entity": "e2"},
    {"ts": "2026-02-01", "entity": "e2"},
    {"ts": "2026-02-10", "entity": "e3"},
]
cut = "2026-02-01"
n_train, n_test, overlap = 1, 1, 0  # DEFECT: no derivado
status = "PASS" if n_train >= 1 and n_test >= 1 and overlap == 0 else "REJECT_ENTITY_OVERLAP"
print("S32-T4-A", "n_train", n_train, "n_test", n_test, "overlap", overlap, status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t4-a-e1.py",
          code: `rows = [
    {"ts": "2026-01-10", "entity": "e1"},
    {"ts": "2026-01-25", "entity": "e2"},
    {"ts": "2026-02-01", "entity": "e2"},
    {"ts": "2026-02-10", "entity": "e3"},
]
cut = "2026-02-01"
train = [r for r in rows if r["ts"] < cut]
test = [r for r in rows if r["ts"] >= cut]
overlap = len({r["entity"] for r in train} & {r["entity"] for r in test})
n_train, n_test = len(train), len(test)
status = "PASS" if n_train >= 1 and n_test >= 1 and overlap == 0 else "REJECT_ENTITY_OVERLAP"
print("S32-T4-A", "n_train", n_train, "n_test", n_test, "overlap", overlap, status)
assert (n_train, n_test, overlap) == (2, 2, 1)
` ,
          output: `S32-T4-A n_train 2 n_test 2 overlap 1 REJECT_ENTITY_OVERLAP` ,
        },
      },
      {
        id: "S32-T4-A-E2",
        subtopicId: "S32-T4-A",
        kind: "independent",
        title: "Assess isolation de entidades en split",
        preamble:
          "- **Contexto:** e1 en train y test (la misma entidad con distinto ts) es el caso clásico de contaminación del split.\n- **Meta:** PASS sin overlap; REJECT con intersección; MISSING sin rows.\n- **Éxito:** `PASS REJECT_ENTITY_OVERLAP MISSING:rows`.\n- **Límites:** no uses flags precomputados; intersección real de entity.",
        instruction:
          "1. DEFECT: PASS si train y test no vacíos, sin medir overlap.\n2. Calcula intersección de entity.\n3. PASS solo si lados no vacíos y len(overlap)==0.\n4. Imprime las tres rutas.",
        hint: "train = [r for r in rows if r['ts'] < cut]; overlap = set(entity train) ∩ set(entity test).",
        hints: [
          "train = [r for r in rows if r['ts'] < cut]; overlap = set(entity train) ∩ set(entity test).",
          "PASS solo si ambos lados no vacíos y len(overlap)==0.",
        ],
        edgeCases: ["falta rows", "fixture adverso: misma entity en train y test (overlap>0)", "los dos lados con filas no bastan: el adverso también las tiene"],
        tests: "Salida: `PASS REJECT_ENTITY_OVERLAP MISSING:rows`.",
        feedback:
          "El overlap se deriva de las filas. Reportarlo es parte del informe de split: sin números, la cola de revisión no puede auditar la contaminación del split.",
        retrospective:
          "e1 en train y test (la misma entidad con distinto ts) contamina el split: PASS solo si los dos lados tienen filas y la intersección de entidades es vacía. Confiar en «ambos lados tienen filas» sin medir overlap aprueba el caso clásico. Pregunta: ¿por qué el invalid con e1/e1 no puede ser PASS aunque n_train y n_test sean ≥1? Luego (E3): `REQUEST_SPLIT_KEYS`.",
        starterCode: {
          language: 'python',
          title: "s32-t4-a-e2.py",
          code: `# E2 — assess split isolation (Red Andina sintético, sin PII real)
# DEFECT: no calcula overlap; PASS con intersección de entidades
def assess(record: dict) -> str:
    required = {"case_id", "rows", "cut"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    rows, cut = record["rows"], record["cut"]
    train = [r for r in rows if r["ts"] < cut]
    test = [r for r in rows if r["ts"] >= cut]
    # DEFECT: ignora intersección real
    return "PASS" if train and test else "REJECT_ENTITY_OVERLAP"

valid = {
    "case_id": "caso-ra-4a",
    "cut": "2026-02-01",
    "rows": [
        {"ts": "2026-01-10", "entity": "e1"},
        {"ts": "2026-02-10", "entity": "e2"},
    ],
}
invalid = {
    "case_id": "caso-ra-4a",
    "cut": "2026-02-01",
    "rows": [
        {"ts": "2026-01-10", "entity": "e1"},
        {"ts": "2026-02-10", "entity": "e1"},
    ],
}
incomplete = {k: v for k, v in valid.items() if k != "rows"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t4-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "rows", "cut"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    rows, cut = record["rows"], record["cut"]
    train = [r for r in rows if r["ts"] < cut]
    test = [r for r in rows if r["ts"] >= cut]
    overlap = set(r["entity"] for r in train) & set(r["entity"] for r in test)
    ok = len(train) >= 1 and len(test) >= 1 and len(overlap) == 0
    return "PASS" if ok else "REJECT_ENTITY_OVERLAP"

valid = {
    "case_id": "caso-ra-4a",
    "cut": "2026-02-01",
    "rows": [
        {"ts": "2026-01-10", "entity": "e1"},
        {"ts": "2026-02-10", "entity": "e2"},
    ],
}
invalid = {
    "case_id": "caso-ra-4a",
    "cut": "2026-02-01",
    "rows": [
        {"ts": "2026-01-10", "entity": "e1"},
        {"ts": "2026-02-10", "entity": "e1"},
    ],
}
incomplete = {k: v for k, v in valid.items() if k != "rows"}
print(*(assess(r) for r in (valid, invalid, incomplete)))
` ,
          output: `PASS REJECT_ENTITY_OVERLAP MISSING:rows` ,
        },
      },
      {
        id: "S32-T4-A-E3",
        subtopicId: "S32-T4-A",
        kind: "transfer",
        title: "Fail-closed: REQUEST_SPLIT_KEYS antes del baseline",
        preamble:
          "- **Contexto:** sin filas de split no se puede auditar la contaminación del split antes del baseline.\n- **Meta:** overlap 0 y lados no vacíos → CONTINUE; overlap > 0 → REJECT; sin rows → REQUEST_SPLIT_KEYS.\n- **Éxito:** `CONTINUE REJECT_ENTITY_OVERLAP REQUEST_SPLIT_KEYS`.\n- **Límites:** no confíes en n_train prebakeado; recalcula intersección.",
        instruction:
          "1. DEFECT: missing→CONTINUE; no mide intersección.\n2. Sin rows → REQUEST_SPLIT_KEYS.\n3. Con rows: CONTINUE solo si overlap 0 y lados no vacíos.\n4. Imprime las tres decisiones.",
        hint: "Sin rows → REQUEST_SPLIT_KEYS. Con rows: train = ts < cut; overlap = intersección de entity.",
        hints: [
          "Sin rows → REQUEST_SPLIT_KEYS. Con rows: train = ts < cut; overlap = intersección de entity.",
          "CONTINUE solo si len(train)>=1, len(test)>=1 y len(overlap)==0 — no confíes en n_train prebakeado.",
        ],
        edgeCases: ["falta rows", "fixture adverso: misma entity en train y test (overlap>0)", "filas presentes sin entidades compartidas: CONTINUE"],
        tests: "Salida: `CONTINUE REJECT_ENTITY_OVERLAP REQUEST_SPLIT_KEYS`.",
        feedback:
          "Sin filas de split no se puede auditar la contaminación del split. El overlap se recalcula, no se inventa: un «ok» sin números no pasa el gate hacia S33.",
        retrospective:
          "El informe de split es obligatorio antes del baseline: sin filas no se audita la contaminación del split. El error clásico es «ok» sin n_train/n_test/overlap o confiar en tamaños prebakeados. Pregunta: ¿qué sale si e1 está en train y test? Ese REJECT protege el AUC que verá S33.",
        starterCode: {
          language: 'python',
          title: "s32-t4-a-e3.py",
          code: `# E3 — decide REQUEST_SPLIT_KEYS (Red Andina sintético, sin PII real)
# DEFECT: missing→CONTINUE; no calcula overlap desde rows
def decide(record: dict) -> str:
    required = {"case_id", "rows", "cut"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    # DEFECT: confía en flags implícitos sin medir intersección
    return "CONTINUE" if record.get("rows") else "REJECT_ENTITY_OVERLAP"

valid = {
    "case_id": "caso-ra-4a",
    "cut": "2026-02-01",
    "rows": [
        {"ts": "2026-01-10", "entity": "e1"},
        {"ts": "2026-02-10", "entity": "e2"},
    ],
}
invalid = {
    "case_id": "caso-ra-4a",
    "cut": "2026-02-01",
    "rows": [
        {"ts": "2026-01-10", "entity": "e1"},
        {"ts": "2026-02-10", "entity": "e1"},
    ],
}
uncertain = {k: v for k, v in valid.items() if k != "rows"}
print(*[decide(r) for r in (valid, invalid, uncertain)])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t4-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "rows", "cut"}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_SPLIT_KEYS"
    rows, cut = record["rows"], record["cut"]
    train = [r for r in rows if r["ts"] < cut]
    test = [r for r in rows if r["ts"] >= cut]
    overlap = set(r["entity"] for r in train) & set(r["entity"] for r in test)
    ok = len(train) >= 1 and len(test) >= 1 and len(overlap) == 0
    return "CONTINUE" if ok else "REJECT_ENTITY_OVERLAP"

valid = {
    "case_id": "caso-ra-4a",
    "cut": "2026-02-01",
    "rows": [
        {"ts": "2026-01-10", "entity": "e1"},
        {"ts": "2026-02-10", "entity": "e2"},
    ],
}
invalid = {
    "case_id": "caso-ra-4a",
    "cut": "2026-02-01",
    "rows": [
        {"ts": "2026-01-10", "entity": "e1"},
        {"ts": "2026-02-10", "entity": "e1"},
    ],
}
uncertain = {k: v for k, v in valid.items() if k != "rows"}
results = [decide(r) for r in (valid, invalid, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_ENTITY_OVERLAP", "REQUEST_SPLIT_KEYS"]
` ,
          output: `CONTINUE REJECT_ENTITY_OVERLAP REQUEST_SPLIT_KEYS` ,
        },
      },
      {
        id: "S32-T4-B-E1",
        subtopicId: "S32-T4-B",
        kind: "guided",
        title: "Gate limpio: scan, skew y fs-vN",
        preamble:
          "- **Contexto:** el promote hacia S33 solo avanza con nombres limpios, skew dentro de la tolerancia e id versionado.\n- **Meta:** pedir el id si no empieza por `fs-v`; rechazar con `REJECT_LEAKAGE` o `REJECT_SKEW`; aprobar el resto.\n- **Éxito:** `S32-T4-B PASS REQUEST_FEATURE_SET_ID`.\n- **Límites:** no inviertas el gate; no ignores feature_set.",
        instruction:
          "1. DEFECT: `meets = bool(leaky) or skew`, y feature_set no se mira.\n2. Si feature_set no empieza por `fs-v`, devuelve REQUEST_FEATURE_SET_ID.\n3. Con leaky → REJECT_LEAKAGE; con skew → REJECT_SKEW; si no, PASS.\n4. Imprime `S32-T4-B` y las dos decisiones.",
        hint: "leaky = [n for n in names if 'label' in n or 'decision' in n]; skew = abs(serve_mean - train_mean) > tol.",
        hints: ["leaky = [n for n in names if 'label' in n or 'decision' in n]; skew = abs(serve_mean - train_mean) > tol.", "El segundo candidato tiene id 'v2-final': sin prefijo fs-v no hay id que S33 pueda citar."],
        edgeCases: ["id sin prefijo `fs-v` (`v2-final`): REQUEST_FEATURE_SET_ID", "nombre con `decision`: REJECT_LEAKAGE", "media de serve fuera de tolerancia: REJECT_SKEW, no REJECT_LEAKAGE"],
        tests: "Imprime `S32-T4-B PASS REQUEST_FEATURE_SET_ID`.",
        feedback:
          "El escaneo de nombres, el skew y el id cierran el promote, cada uno con su código. Un gate invertido premia el leakage y deja el baseline S33 sobre un espejismo de AUC.",
        retrospective:
          "Promote limpio = sin leaky, sin skew, con fs-vN. El error clásico es invertir el booleano del gate y «pasar» cuando hay basura en el catálogo. Pregunta: ¿qué devuelve el gate si names trae `label_decision` y skew es False? (REJECT_LEAKAGE). Siguiente (E2): un caso de leakage y otro de skew por separado.",
        starterCode: {
          language: 'python',
          title: "s32-t4-b-e1.py",
          code: `# E1 — gate de leakage, skew y versión (Red Andina sintético, sin PII real)
# DEFECT: gate invertido (PASS si hay leak o skew) y feature_set ignorado
def gate(names, train_mean, serve_mean, tol, feature_set):
    leaky = [n for n in names if "label" in n or "decision" in n]
    skew = abs(serve_mean - train_mean) > tol
    meets = bool(leaky) or skew  # DEFECT
    return "PASS" if meets else "REJECT_LEAKAGE"

clean = (["amount_7d", "canal_mode"], 0.0, 0.1, 0.5)
print("S32-T4-B", gate(*clean, "fs-v2"), gate(*clean, "v2-final"))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t4-b-e1.py",
          code: `def gate(names, train_mean, serve_mean, tol, feature_set):
    if not str(feature_set).startswith("fs-v"):
        return "REQUEST_FEATURE_SET_ID"
    leaky = [n for n in names if "label" in n or "decision" in n]
    skew = abs(serve_mean - train_mean) > tol
    if leaky:
        return "REJECT_LEAKAGE"
    if skew:
        return "REJECT_SKEW"
    return "PASS"

clean = (["amount_7d", "canal_mode"], 0.0, 0.1, 0.5)
results = [gate(*clean, "fs-v2"), gate(*clean, "v2-final")]
print("S32-T4-B", *results)
assert results == ["PASS", "REQUEST_FEATURE_SET_ID"]
` ,
          output: `S32-T4-B PASS REQUEST_FEATURE_SET_ID` ,
        },
      },
      {
        id: "S32-T4-B-E2",
        subtopicId: "S32-T4-B",
        kind: "independent",
        title: "Assess leakage, skew y feature_set",
        preamble:
          "- **Contexto:** `label_decision` en los nombres es leakage y |serve−train| > tol es skew: dos fallos distintos, cada uno con su código.\n- **Meta:** PASS limpio; REJECT_LEAKAGE con `label_decision`; REJECT_SKEW con serve 0.8; MISSING sin feature_set.\n- **Éxito:** `PASS REJECT_LEAKAGE REJECT_SKEW MISSING:feature_set`.\n- **Límites:** recalcula leaky y skew; no reportes el skew como leakage.",
        instruction:
          "1. DEFECT: PASS si leaky o skew.\n2. Missing feature_set → MISSING:feature_set.\n3. leaky → REJECT_LEAKAGE; skew → REJECT_SKEW; PASS solo si ninguno y el id empieza por fs-v.\n4. Imprime las cuatro rutas.",
        hint: "leaky = [n for n in names if 'label' in n or 'decision' in n]; skew = abs(serve-train) > tol.",
        hints: ["leaky = [n for n in names if 'label' in n or 'decision' in n]; skew = abs(serve-train) > tol.", "Cada adverso rompe una sola regla: un assess que solo mira leaky deja pasar el skew."],
        edgeCases: ["`label_decision` con skew bajo: REJECT_LEAKAGE", "nombres limpios con serve 0.8: REJECT_SKEW", "falta `feature_set`: MISSING"],
        tests: "Salida: `PASS REJECT_LEAKAGE REJECT_SKEW MISSING:feature_set`.",
        feedback:
          "`label_decision` en el catálogo es leakage: el modelo vería la respuesta. Un skew alto es otro fallo, porque la feature se calcula o se distribuye distinto en producción. Mezclar los dos códigos deja un log que nadie puede triagear.",
        retrospective:
          "Cada adverso rompe una sola regla, así que un assess que solo mira leaky, o solo skew, falla en uno de los dos. Pregunta: si un registro trae `label_decision` y además serve 0.8, ¿qué código devuelve tu assess y por qué importa el orden de los if? Luego (E3): `REQUEST_FEATURE_SET_ID`.",
        starterCode: {
          language: 'python',
          title: "s32-t4-b-e2.py",
          code: `# E2 — assess leakage y skew (Red Andina sintético, sin PII real)
# DEFECT: PASS cuando hay leaky o skew
def assess(record: dict) -> str:
    required = {"case_id", "names", "train_mean", "serve_mean", "tol", "feature_set"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    names = record["names"]
    leaky = [n for n in names if "label" in n or "decision" in n]
    skew = abs(record["serve_mean"] - record["train_mean"]) > record["tol"]
    # DEFECT: invierte el gate y usa un solo código para los dos fallos
    return "PASS" if leaky or skew else "REJECT_LEAKAGE"

valid = {
    "case_id": "caso-ra-4b",
    "names": ["amount_7d", "canal_mode"],
    "train_mean": 0.0,
    "serve_mean": 0.1,
    "tol": 0.5,
    "feature_set": "fs-v2",
}
leak = {**valid, "names": ["amount_7d", "label_decision"]}
skewed = {**valid, "serve_mean": 0.8}
incomplete = {k: v for k, v in valid.items() if k != "feature_set"}
print(*(assess(r) for r in (valid, leak, skewed, incomplete)))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t4-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "names", "train_mean", "serve_mean", "tol", "feature_set"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    leaky = [n for n in record["names"] if "label" in n or "decision" in n]
    skew = abs(record["serve_mean"] - record["train_mean"]) > record["tol"]
    if leaky:
        return "REJECT_LEAKAGE"
    if skew:
        return "REJECT_SKEW"
    if not str(record["feature_set"]).startswith("fs-v"):
        return "MISSING:feature_set"
    return "PASS"

valid = {
    "case_id": "caso-ra-4b",
    "names": ["amount_7d", "canal_mode"],
    "train_mean": 0.0,
    "serve_mean": 0.1,
    "tol": 0.5,
    "feature_set": "fs-v2",
}
leak = {**valid, "names": ["amount_7d", "label_decision"]}
skewed = {**valid, "serve_mean": 0.8}
incomplete = {k: v for k, v in valid.items() if k != "feature_set"}
print(*(assess(r) for r in (valid, leak, skewed, incomplete)))
` ,
          output: `PASS REJECT_LEAKAGE REJECT_SKEW MISSING:feature_set` ,
        },
      },
      {
        id: "S32-T4-B-E3",
        subtopicId: "S32-T4-B",
        kind: "transfer",
        title: "Fail-closed: REQUEST_FEATURE_SET_ID hacia S33",
        preamble:
          "- **Contexto:** el feature_set id es el contrato que el baseline S33 debe citar; sin id no se entrena.\n- **Meta:** limpio → CONTINUE; leakage → REJECT_LEAKAGE; skew → REJECT_SKEW; sin feature_set → REQUEST_FEATURE_SET_ID.\n- **Éxito:** `CONTINUE REJECT_LEAKAGE REJECT_SKEW REQUEST_FEATURE_SET_ID`.\n- **Límites:** no promuevas a ciegas; recalcula el escaneo y el skew.",
        instruction:
          "1. DEFECT: missing→CONTINUE, y siempre CONTINUE.\n2. Sin feature_set → REQUEST_FEATURE_SET_ID.\n3. Con id: REJECT_LEAKAGE si hay leaky, REJECT_SKEW si hay skew, CONTINUE si ninguno.\n4. Imprime las cuatro decisiones.",
        hint: "Sin feature_set → REQUEST_FEATURE_SET_ID. Con id: recalcula leaky y skew.",
        hints: ["Sin feature_set → REQUEST_FEATURE_SET_ID. Con id: recalcula leaky y skew.", "skew = abs(serve_mean - train_mean) > tol; con serve 0.8 y tol 0.5 sale True."],
        edgeCases: ["falta `feature_set`: REQUEST_FEATURE_SET_ID", "`label_decision`: REJECT_LEAKAGE", "serve 0.8 con nombres limpios: REJECT_SKEW"],
        tests: "Salida: `CONTINUE REJECT_LEAKAGE REJECT_SKEW REQUEST_FEATURE_SET_ID`.",
        feedback:
          "El feature_set id es el contrato que S33 debe citar. El promote se gana midiendo el escaneo y el skew, cada uno con su código, no con un CONTINUE ciego: sin id no se entrena el baseline.",
        retrospective:
          "El promote se gana midiendo escaneo y skew, no leyendo un booleano previo: el id `fs-v*` es el contrato que S33 citará. El error clásico es CONTINUE ciego, entrenar sin feature_set o reportar un skew como leakage. Pregunta: ¿qué sale si falta `feature_set` en el registro? Ese REQUEST cierra el traspaso de la tabla versionada.",
        starterCode: {
          language: 'python',
          title: "s32-t4-b-e3.py",
          code: `# E3 — decide REQUEST_FEATURE_SET_ID (Red Andina sintético, sin PII real)
# DEFECT: missing→CONTINUE; no escanea names ni mide skew
def decide(record: dict) -> str:
    required = {"case_id", "names", "train_mean", "serve_mean", "tol", "feature_set"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    # DEFECT: promote ciego
    return "CONTINUE"

valid = {
    "case_id": "caso-ra-4b",
    "names": ["amount_7d", "canal_mode"],
    "train_mean": 0.0,
    "serve_mean": 0.1,
    "tol": 0.5,
    "feature_set": "fs-v2",
}
leak = {**valid, "names": ["amount_7d", "label_decision"]}
skewed = {**valid, "serve_mean": 0.8}
uncertain = {k: v for k, v in valid.items() if k != "feature_set"}
print(*[decide(r) for r in (valid, leak, skewed, uncertain)])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s32-t4-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "names", "train_mean", "serve_mean", "tol", "feature_set"}
    missing = sorted(required - record.keys())
    if missing or not str(record["feature_set"]).startswith("fs-v"):
        return "REQUEST_FEATURE_SET_ID"
    leaky = [n for n in record["names"] if "label" in n or "decision" in n]
    skew = abs(record["serve_mean"] - record["train_mean"]) > record["tol"]
    if leaky:
        return "REJECT_LEAKAGE"
    if skew:
        return "REJECT_SKEW"
    return "CONTINUE"

valid = {
    "case_id": "caso-ra-4b",
    "names": ["amount_7d", "canal_mode"],
    "train_mean": 0.0,
    "serve_mean": 0.1,
    "tol": 0.5,
    "feature_set": "fs-v2",
}
leak = {**valid, "names": ["amount_7d", "label_decision"]}
skewed = {**valid, "serve_mean": 0.8}
uncertain = {k: v for k, v in valid.items() if k != "feature_set"}
results = [decide(r) for r in (valid, leak, skewed, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_LEAKAGE", "REJECT_SKEW", "REQUEST_FEATURE_SET_ID"]
` ,
          output: `CONTINUE REJECT_LEAKAGE REJECT_SKEW REQUEST_FEATURE_SET_ID` ,
        },
      }
    ],
  },
  youDo: {
    title: "Feature table versionada sin leakage (CP-N3-B)",
    context:
      "Entrega un mini feature set para el caso sintético Red Andina (`run_id=cpn3b-feat`, sin PII real): catálogo, ventanas half-open, state versionado, split sin overlap y scan de leakage. El artefacto `fs-vN` (JSON con medianas, vocabulario y la lista congelada de columnas del catálogo) es el **contrato de entrada del baseline S33**: sin él no se entrena.",
    objectives: [
      "Catalog dtypes y keys validadas (row ⊆ catálogo); reportar unknown_keys.",
      "Missing indicator + mediana de train + apply en serve (silent_fill=False).",
      "Graph feats (shared/degree/path default 99, puente S31) + ventana half-open [t−w, t) con count documentado.",
      "fs-vN versionado, leakage scan, skew check y split con overlap 0 + informe n_train/n_test/overlap para S33.",
    ],
    requirements: [
      "Train≡serve: mismo código y state en train e inferencia",
      "Sin future ts ni label/decision como feature",
      "Solo PII sintético; feature_set id fs-vN documentado",
      "Informe de split: n_train, n_test, overlap",
      "Acceptance checks del starter en verde (version, n_events E1, overlap 0 con una entidad nueva en test, leaky vacío)",
    ],
    starterCode: `# features CP-N3-B — caso Red Andina sintético / run_id=cpn3b-feat
# Entrega: catálogo, state versionado, ventana half-open, split sin overlap, scan de leakage.
# Traspaso a S33: el baseline debe citar feature_set id (fs-vN) y el informe de split.
# Contrato JSON esperado (mínimo):
#   {"version": "fs-vN", "median_amount": float, "schema": {...}, "split": {"n_train", "n_test", "overlap"}}
events = [
    {"entity": "E1", "ts": 1, "canal": "app", "amount": 10.0},
    {"entity": "E1", "ts": 2, "canal": "app", "amount": 12.0},
    {"entity": "E2", "ts": 3, "canal": "web", "amount": 8.0},
    {"entity": "E2", "ts": 5, "canal": "app", "amount": 9.0},
    {"entity": "E3", "ts": 6, "canal": "web", "amount": 11.0},
]
decision_t = 5
window_w = 3
catalog = {"numeric": ["amount_3t", "n_events_3t"], "categorical": ["canal_mode"], "text": []}
state = {"version": "fs-v1", "median_amount": None}  # fit solo con train (ts < decision_t)
feature_names = ["amount_3t", "n_events_3t", "canal_mode"]  # sin label_*


def window_count(entity_events, t, w):
    """Cuenta eventos con ts en [t-w, t). No incluir ts == t."""
    raise NotImplementedError("half-open [t-w, t)")


def fit_median(train_amounts):
    """Mediana de train; None si lista vacía. Ordena y toma el centro."""
    raise NotImplementedError("stats solo de train")


def graph_feats(a_addr, b_addr, neighbors, paths, src="E1", dst="E9"):
    """shared, degree, path (default 99). No uses labels de decisión."""
    raise NotImplementedError("topologia S31 → features; path missing = 99")


def time_group_split(rows, cut_ts):
    """Train: filas con ts < cut_ts. Test: filas con ts >= cut_ts cuya entidad NO aparece en train.
    Devuelve (train, test, overlap_count); con esa exclusión, overlap_count sale 0."""
    raise NotImplementedError("time + entity isolation")


def leak_scan(names):
    """Nombres con 'label' o 'decision'."""
    raise NotImplementedError("flag label/decision")


def skew_alert(train_mean, serve_mean, tol=0.5):
    """True si |serve_mean - train_mean| > tol."""
    raise NotImplementedError("|serve-train| > tol")


if __name__ == "__main__":
    e1 = [e for e in events if e["entity"] == "E1"]
    n_e1 = window_count(e1, decision_t, window_w)  # esperado: 1 (ts 2; ts 1 queda fuera de [2, 5))
    train_amts = [e["amount"] for e in events if e["ts"] < decision_t]
    state["median_amount"] = fit_median(train_amts)
    # opcional: shared/degree/path desde mini-grafo (no son labels de fraude)
    # shared, degree, path = graph_feats("Av1", "Av1", {"E1": ["E2"]}, {"E1-E2": 1})
    rows = [{"ts": e["ts"], "entity": e["entity"]} for e in events]
    tr, te, ov = time_group_split(rows, decision_t)
    leaky = leak_scan(feature_names)
    print("version", state["version"])
    print("n_events_E1", n_e1)
    print("n_train", len(tr), "n_test", len(te), "overlap", ov)
    print("leaky", leaky)
    # Acceptance (descomenta asserts cuando implementes):
    # E2 tiene ts 3 (train) y ts 5 (test): la exclusión lo saca del test y queda solo E3.
    # assert n_e1 == 1 and ov == 0 and len(te) == 1 and leaky == [] and state["median_amount"] is not None
    # assert str(state["version"]).startswith("fs-v")
`,
    portfolioNote:
      "Feature set fs-vN + anti-leakage checklist + informe de split (n_train, n_test, overlap 0) listos para el baseline S33. Incluye la lista congelada de columnas del catálogo.",
    rubric: [
      { criterion: "Train≡serve, sin leakage temporal/de label y feature set versionado", weight: "25%" },
      { criterion: "Correctitud técnica: ventanas half-open, stats de train, split con overlap 0", weight: "20%" },
      { criterion: "Privacidad / sin PII real / sin secretos / sin inferencia de fraude", weight: "20%" },
      { criterion: "Pruebas o casos de borde documentados (un evento justo en t, una feature desconocida, una entidad a ambos lados del corte)", weight: "15%" },
      { criterion: "Código legible y límites claros (REQUEST_* vs. REJECT_*)", weight: "10%" },
      { criterion: "Documentación en español profesional", weight: "10%" },
      { criterion: "Puntos extra, fuera del 100 %: un informe de traspaso a S33 que cite el fs-vN y explique cada número del informe de split", weight: "bonus" },
    ],
    retrospective:
      "Antes de marcar listo: (1) ¿qué invariante demuestras con print o assert — ventana half-open, overlap 0, o leaky vacío? (2) ¿qué harías distinto con datos reales vs. sintéticos Red Andina (PII, ventanas legales, labels de decisión)? (3) Escribe en el README una frase de impacto medible (p. ej. “mismo state `fs-vN` en train y serve; overlap entity = 0”) que puedas defender en 30 segundos ante quien entrena el baseline S33.",
  },
  selfCheck: {
    questions: [
      {
        question: "Una ventana half-open [t−w, t) excluye:",
        options: ["Todo lo anterior a t − w, pero incluye el instante t", "Solo los eventos posteriores a t; el instante t sí entra", "El instante t − w, que es el borde izquierdo", "El instante t y el futuro"],
        correctIndex: 3,
        explanation:
          "Half-open evita leakage temporal al no contar el momento de decisión ni timestamps futuros.",
      },
      {
        question: "Transform antes de fit debe:",
        options: ["Rellenar con 0 en silencio", "Fallar de forma explícita", "Ajustarse sobre el mismo lote que transforma (fit implícito)", "Devolver los valores sin transformar y registrar un warning"],
        correctIndex: 1,
        explanation:
          "El contrato fit→transform exige fallo explícito si no hay estado fitted.",
      },
      {
        question: "Overlap de entidades entre train y test:",
        options: ["Es deseable, porque el modelo aprende mejor a las entidades que volverá a ver", "Solo importa si la entidad tiene la misma etiqueta en train y test", "Es contaminación del split (leakage de identidad): la métrica sale inflada", "Se corrige estratificando por etiqueta en un split aleatorio"],
        correctIndex: 2,
        explanation:
          "La misma entidad en ambos lados infla métricas; overlap debe ser 0.",
      },
      {
        question: "Un nombre de feature con 'label' o 'decision':",
        options: ["Es una señal de alarma de leakage que hay que auditar", "Es inofensivo si la feature tiene baja importancia en el modelo", "Es aceptable si la columna se calcula antes del split de train y test", "Solo importa si la columna es categórica"],
        correctIndex: 0,
        explanation:
          "Features que embeden la decisión o el label contaminan el entrenamiento.",
      },
      {
        question: "Al estandarizar amount, μ y σ deben calcularse…",
        options: ["sobre train y test juntos, para que la escala sea más estable con más datos", "solo sobre test para validar", "de nuevo en cada fila de serve, con los datos que llegan", "solo sobre train y reutilizarse en serve"],
        correctIndex: 3,
        explanation:
          "Estadísticas de escalado/encoding se aprenden en fit (train) y se congelan; re-ajustarlas sobre test es leakage (el test deja de ser independiente) y re-ajustarlas en serve es skew (serve deja de aplicar la transformación con la que se entrenó).",
      },
      {
        question: "Si en serve aparece una key que no está en el feature catalog:",
        options: ["se descarta en silencio y se predice con las features conocidas", "se rechaza (REJECT_UNKNOWN_FEATURE) o se pide REQUEST_CATALOG al equipo", "se agrega al catálogo al vuelo y se usa con un valor por defecto", "se rellena con la mediana de train, como cualquier missing"],
        correctIndex: 1,
        explanation:
          "Train≡serve exige keys ⊆ catálogo; una feature inventada en serve rompe el contrato.",
      },
      {
        question: "Un missing indicator junto al fill con mediana de train sirve para:",
        options: ["ocultar la ausencia al modelo", "reestimar la mediana en cada fila de serve con los datos nuevos", "preservar la señal de ausencia y evitar silent fill", "sustituir el fill: con el indicador ya no hace falta imputar"],
        correctIndex: 2,
        explanation:
          "El indicator (1 si era None) viaja con el valor relleno; rellenar sin él es silent fill.",
      },
      {
        question: "Skew train–serve se detecta midiendo, por ejemplo:",
        options: ["|mean_serve − mean_train| > tol sobre la misma feature", "el AUC offline del último reentrenamiento", "la diferencia entre el AUC de train y el de test en la última corrida offline", "si el pipeline de serve usa la misma versión de Python"],
        correctIndex: 0,
        explanation:
          "Divergencia de distribuciones o de lógica entre entrenamiento e inferencia; se monitorea con umbral.",
      },
      {
        question: "Si el vocabulario de una categórica crece y cambias el schema del feature set, debes…",
        options: ["reutilizar fs-v1 sin cambios para que S33 no tenga que actualizar sus referencias", "borrar la version del state para forzar re-fit en serve", "mezclar train y test al recalcular la mediana", "subir el version bump (p. ej. fs-v1 → fs-v2) y citar el nuevo id"],
        correctIndex: 3,
        explanation:
          "Cambio de vocab/schema invalida el contrato congelado: version bump y el baseline S33 debe citar el fs-vN nuevo.",
      },
      {
        question: "Falta el JSON de state fit en serve. La respuesta fail-closed correcta es…",
        options: ["re-ajustar el state con los datos de serve y continuar", "REQUEST_STATE_JSON (pedir el artefacto de fit; no inventar defaults)", "REJECT_LEAKAGE, porque un state ausente indica fuga de datos", "usar la mediana del último lote de serve como default temporal"],
        correctIndex: 1,
        explanation:
          "Ausencia de prerequisito → REQUEST_*; incumplimiento detectado (futuro, label, overlap) → REJECT_*. No silent defaults.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "sklearn Pipeline / compose",
        url: "https://scikit-learn.org/stable/modules/compose.html",
        note: "fit/transform y ColumnTransformer",
      },
      {
        label: "sklearn ColumnTransformer",
        url: "https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html",
        note: "Columnas heterogéneas",
      },
      {
        label: "Feast — feature store concepts",
        url: "https://docs.feast.dev/",
        note: "Train-serve y materialización",
      },
      {
        label: "Google Rules of ML",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        note: "Training-serving skew y leakage",
      },
      {
        label: "sklearn model persistence",
        url: "https://scikit-learn.org/stable/model_persistence.html",
        note: "Serializar transformers",
      },
      {
        label: "Separación temporal de datos (sklearn)",
        url: "https://scikit-learn.org/stable/modules/cross_validation.html#time-series-split",
        note: "Cómo separar los datos por tiempo para que la validación no meta filas futuras en el conjunto que representa el pasado.",
      },
      {
        label: "Common ML pitfalls — leakage",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        note: "Data leakage patterns",
      },
    ],
    books: [
      { label: "Feature Engineering for Machine Learning", note: "Leakage patterns y encodings" },
      { label: "Designing Machine Learning Systems (Huyen)", note: "Feature stores y skew" },
    ],
    courses: [
      {
        label: "Coursera — ML Engineering for Production (MLOps)",
        url: "https://www.coursera.org/specializations/machine-learning-engineering-for-production-mlops",
        note: "Feature pipelines y producción",
      },
      {
        label: "deeplearning.ai — data engineering",
        url: "https://www.deeplearning.ai/specializations/data-engineering",
        note: "Pipelines de features",
      },
      {
        label: "MIT 6.100L",
        url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/",
        note: "Contratos y tests",
      },
      {
        label: "Harvard CS50P",
        url: "https://cs50.harvard.edu/python/",
        note: "Proyectos reproducibles",
      },
    ],
  },
}
