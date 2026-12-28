/**
 * S28 — Pruebas de datos, propiedades e integración
 *
 * The filename and the exported id ("llm-agents") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section28: CourseSection = {
  id: "llm-agents",
  index: 28,
  title: "Pruebas de datos, propiedades e integración",
  shortTitle: "Propiedades e integración",
  tagline:
    "Suite que caza errores de encoding, cardinalidad, orden, timeout y reanudación, con fixtures sintéticas mínimas",
  estimatedHours: 9,
  level: "Práctica independiente",
  phase: 2,
  icon: "ShieldCheck",
  accentColor: "bg-gradient-to-br from-emerald-500 to-teal-700",
  jobRelevance:
    "El motor de entity resolution (ER) decide si dos registros refieren a la misma entidad. Su control de calidad (QA) exige más que pruebas unitarias del camino feliz, es decir, con entradas limpias. Necesita propiedades que generen bordes, contratos de schema, salidas de referencia (golden) con revisión humana, dobles de HTTP, base de datos y reloj, e integración determinista en CI. En un equipo de datos en Lima (banca, fintech o retail), una prueba intermitente o una referencia actualizada en silencio puede dejar pasar un emparejamiento roto hasta producción. Aquí aprendes a montar la capa de propiedades, datos, dobles e integración que protege el pipeline antes de que alguien lo note en la mesa de revisión.",
  learningOutcomes: [
    { text: "Generar casos desde invariantes con seed o tabla exhaustiva" },
    { text: "Aplicar pruebas metamórficas, de simetría e idempotencia" },
    { text: "Validar contratos de schema y de calidad en ingest" },
    { text: "Detectar la desviación (drift) respecto de la salida de referencia (golden) y actualizarla solo con aprobación" },
    { text: "Sustituir HTTP, base de datos y reloj por dobles de prueba controlados (fakes y stubs)" },
    { text: "Escribir pruebas de contrato en el borde (entrada y salida visibles) sin simular de más (sobre-mocking)" },
    { text: "Montar integración con sqlite, el análogo local de testcontainers (bases de datos desechables en contenedor)" },
    { text: "Eliminar flakes y fijar determinismo (seed, sort, reloj) en CI" },
  ],
  theory: [
    {
            heading: "Los ejemplos se acaban antes que los casos",
            figure: {
              id: "S28-property-coverage",
              caption:
                "El margen que queda fuera es donde viven los fallos de producción.",
              alt:
                "Dos regiones anidadas dentro del universo de entradas posibles: property-based contiene a las basadas en ejemplos.",
            },
      paragraphs: [
        "Escribiste pruebas para el nombre con tilde, el nombre en mayúsculas, el nombre con espacios de más. Funcionan, y aun así el módulo falla en producción con un nombre que no se te ocurrió. El problema no es que hayas escrito pocas pruebas: es que estabas enumerando casos cuando podías estar declarando una regla.",
        "Ese cambio de enfoque es el corazón de la sección. En vez de decir «para esta entrada espero esta salida», declaras algo que debe ser cierto **siempre**. Por ejemplo, normalizar dos veces da lo mismo que normalizar una vez, y el score cae entre cero y uno. Luego dejas que la máquina genere cientos de entradas buscando el contraejemplo, es decir, una entrada que rompe la regla. Eso es una **prueba de propiedades**. Cuando encuentra un contraejemplo, te muestra la entrada que rompe la regla; Hypothesis, además, la reduce a la mínima. Si generas los casos tú con `random`, imprime también la semilla para repetir la corrida.",
        "Hay una variante especialmente útil cuando no sabes cuál es la salida correcta pero sí sabes cómo debe cambiar. Si agregas espacios al principio de un nombre, el resultado normalizado no debería moverse. No hace falta conocer el valor esperado para comprobar esa relación: basta comparar dos ejecuciones. Se llaman **pruebas metamórficas** y sirven justo donde el oráculo, es decir, la forma de saber la respuesta correcta, es caro o imposible.",
        "Los datos necesitan su propio tipo de prueba. Una **salida de referencia** (en inglés, *golden*) es una salida aprobada que se guarda versionada; la prueba compara contra ella. Cuando la salida actual se aparta de la referencia hay una **desviación** (*drift*), y esa diferencia obliga a una revisión humana consciente. Actualizar la referencia porque «ahora sale distinto» es exactamente cómo se aprueba una regresión sin darse cuenta.",
        "La pregunta que gobierna la sección es más ambiciosa que la de S27: **¿qué debe ser verdad siempre, sin importar la entrada?** Y el mismo límite ético sigue vigente: estas pruebas verifican identidad de registros y calidad técnica, no autorizan conclusiones sobre riesgo ni relaciones entre personas.",
      ],
      callout: {
        type: "info",
        title: "Límite del resultado + ritmo (9 h)",
        content:
          "Las pruebas verifican identidad de registros y calidad técnica; no autorizan inferencias de relación o riesgo. Matching ≠ fraude. Ritmo orientativo: unas 9 horas, repartidas entre la teoría, las demostraciones, los ejercicios y el proyecto del bloque.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia. Orden de los subtemas, ritmo y criterios de cierre.",
        "**Orden de los subtemas.** T1 cubre invariantes, generación y pruebas metamórficas. T2 pasa a datos: schema, calidad y goldens. T3 introduce los dobles —mocks, fakes, reloj controlado— y los contratos de borde. T4 cierra con integración y estabilidad en CI: codificación, cardinalidad, orden, timeouts y reanudación.",
        "**Qué es nuevo aquí.** S16 ya fallaba de forma cerrada ante un schema roto y S27 fijó la estructura, las fixtures y el oráculo. Lo que se agrega es generar desde propiedades, versionar goldens con revisión, controlar los bordes con dobles y sostener la integración sin pruebas intermitentes.",
        "**Ritmo orientativo (unas 9 horas).** De esas, tres para el núcleo: al terminarlo ya sabes escribir una propiedad que valga para entradas que no se te ocurrieron. El resto se va en la práctica guiada, el proyecto del bloque y el autochequeo. No hace falta hacerlo de una sentada.",
      ],
    },
    {
      heading: "Invariantes y generación de casos",
      subtopicId: "S28-T1-A",
      paragraphs: [
        "Una **invariante** es una propiedad que **siempre** debe cumplirse en el dominio ER: `normalize` es **idempotente** (`f(f(x)) == f(x)`); scores en **[0, 1]**; ids no vacíos; pares canónicos `entity_a < entity_b`. Si se rompe, el matching deja de ser un contrato y se vuelve intuición.",
        "Genera casos **desde la invariante**, no desde un ejemplo feliz. Tres estrategias en este curso:\n\n1. **Tabla exhaustiva** pequeña: todos los bordes conocidos (vacío, solo espacios, tildes, scores 0/1/1.2).\n2. **Generación aleatoria acotada con semilla fija:** reproducible en CI; imprime la semilla y la entrada al fallar.\n3. **Hypothesis:** herramienta industrial. Defines la propiedad y una *strategy* (estrategia para generar entradas) produce casos; al fallar, hace *shrink* (reducción automática del contraejemplo) hasta hallar la entrada mínima que rompe la invariante.\n\nAquí practicas el pensamiento de (1)+(2) con pruebas `test_*` de pytest; Hypothesis es el siguiente paso industrial (recursos). Un solo caso “Ana López” no caza encoding, espacios dobles ni scores fuera de rango.",
        "Mapa mental Hypothesis (sin instalarlo aún): **propiedad** → **strategy** (qué generas) → **muchos ejemplos** → **shrink** (reducción del fallo mínimo). Tu análogo local: `assert` en un bucle con `random.seed` + imprimir el `s` que rompió. Documenta la invariante en **español** junto a la prueba (`# invariante: f es idempotente`). Cuando falla un caso generado, imprime **semilla + entrada + resultado esperado/obtenido** para reproducir el fallo al primer intento.",
        "El ejemplo lo hace con dos versiones del normalizador. `normalize` parte el texto en palabras y las vuelve a unir, así que no deja espacios dobles. `normalize_bug` cambia dos espacios por uno en una sola pasada: con cuatro espacios seguidos deja dos, y una segunda pasada los vuelve a cambiar. La función `failures` guarda cada caso que rompe la invariante como (entrada, una pasada, dos pasadas), y la última línea muestra el primero.",
      ],
      code: {
        language: "python",
        title: "invariants_gen.py",
        code: `import random

SEED, N = 42, 20

def normalize(s: str) -> str:
    return " ".join(s.casefold().split())

def normalize_bug(s: str) -> str:
    # Error: cambia dos espacios por uno, en una sola pasada
    return s.casefold().replace("  ", " ")

def gen_strings(n):
    alphabet = "ab cÁé  "
    out = []
    for _ in range(n):
        out.append("".join(random.choice(alphabet) for _ in range(random.randint(0, 12))))
    return out

def failures(f):
    # invariante: f es idempotente, f(f(s)) == f(s)
    random.seed(SEED)
    bad = []
    for s in gen_strings(N):
        once = f(s)
        twice = f(once)
        if once != twice:
            bad.append((s, once, twice))
    return bad

ok, bug = failures(normalize), failures(normalize_bug)
print("seed", SEED, "n_cases", N)
print("normalize fallos", len(ok))
print("normalize_bug fallos", len(bug))
print("primer_fallo", bug[0] if bug else None)`,
        output: `seed 42 n_cases 20
normalize fallos 0
normalize_bug fallos 2
primer_fallo ('é Ábcéc    Á', 'é ábcéc  á', 'é ábcéc á')`,
      },
      callout: {
        type: "tip",
        title: "Semilla fija",
        content:
          "Random sin seed en CI es flake. Fija seed o usa tabla exhaustiva pequeña. Hypothesis haría shrink del contraejemplo; con seed, imprime tú el input que falló.",
      },
    },
    {
      heading: "Idempotencia, simetría y pruebas metamórficas",
      subtopicId: "S28-T1-B",
      paragraphs: [
        "**Idempotencia**: `f(f(x)) == f(x)`. En ER, `normalize` debe ser idempotente: un segundo pase no cambia el texto canónico. Si `f(f(x)) != f(x)`, el resultado depende de cuántas etapas del pipeline aplicaron `normalize`: dos registros iguales que pasaron por un número distinto de etapas ya no coinciden.",
        "**Simetría**: si el comparador es simétrico, `sim(a,b) == sim(b,a)`. Documenta excepciones (distancias dirigidas o comparaciones cuyo resultado puede cambiar si la consulta pasa del primer al segundo lugar) en el nombre del test. No asumas simetría solo porque “se ve simétrico” en el happy path (el camino feliz donde todo entra limpio).",
        "**Pruebas metamórficas (metamorphic)**: no conoces el score “correcto” absoluto, pero sí una **relación** entre salidas. Ejemplo: rellenar espacios no debe cambiar `normalize`; reordenar tokens puede o no ser invariante según tu modelo de nombre. Cuando no hay oráculo absoluto, la relación entre salidas *es* el oráculo. No confundas metamórfica con “casefold equality”: metamórfica es *transformar el input y predecir cómo se mueve la salida*. `casefold`, en cambio, iguala **mayúsculas y minúsculas**, y solo eso.",
        "En particular, `casefold` no toca las formas Unicode que viste en S07. Por eso «José» en NFC y en NFD siguen siendo distintos después de aplicarlo, como muestra la línea `casefold_une_nfd False` del ejemplo. Normalizar a NFC antes de `casefold` los une. El ejemplo también muestra una medida dirigida, `contencion`, que divide por los tokens del primer argumento: al invertir los argumentos pasa de 0.5 a 1.0.",
      ],
      code: {
        language: "python",
        title: "metamorphic.py",
        code: `import unicodedata

def sim_token(a: str, b: str) -> float:
    ta, tb = set(a.casefold().split()), set(b.casefold().split())
    if not ta and not tb:
        return 1.0
    if not ta or not tb:
        return 0.0
    return len(ta & tb) / len(ta | tb)

pairs = [("Ana López", "López Ana"), ("x", "y"), ("", "")]
sym_ok = all(abs(sim_token(a, b) - sim_token(b, a)) < 1e-12 for a, b in pairs)
# metamórfica: padding de espacios no cambia normalize
meta_ok = all(
    " ".join(s.split()).casefold() == " ".join(("  " + s + " ").split()).casefold()
    for s in ["María", "  a  b"]
)
print("symmetric", sym_ok)
print("metamorphic_pad", meta_ok)
print("note", "sim!=fraud")

# Error: una medida dirigida divide por los tokens de un solo lado
def contencion(a: str, b: str) -> float:
    ta, tb = set(a.casefold().split()), set(b.casefold().split())
    return len(ta & tb) / len(ta) if ta else 0.0

print("dirigida", contencion("ana pe", "ana"), contencion("ana", "ana pe"))

# Error: casefold no une NFC con NFD
nfc = "José"
nfd = unicodedata.normalize("NFD", nfc)
print("casefold_une_nfd", nfc.casefold() == nfd.casefold())
# Corrección: NFC primero, casefold después
print("nfc_y_casefold", unicodedata.normalize("NFC", nfd).casefold() == nfc.casefold())`,
        output: `symmetric True
metamorphic_pad True
note sim!=fraud
dirigida 0.5 1.0
casefold_une_nfd False
nfc_y_casefold True`,
      },
      callout: {
        type: "warning",
        title: "Simetría no siempre aplica",
        content:
          "Algunas distancias dirigidas no son simétricas; documenta la propiedad esperada en el nombre del test (`test_jaccard_is_symmetric` vs. `test_edit_distance_directed`).",
      },
    },
    {
      heading: "Contratos de schema y de calidad",
      subtopicId: "S28-T2-A",
      paragraphs: [
        "Un **contrato de schema** fija tipos, nullability y dominios (email con `@`, score en 0..1). Un **contrato de calidad** fija reglas de negocio (id único, cardinalidad de pares, encoding UTF-8 legible). En S16 ya viste fail-closed en ingest; aquí los conviertes en **asserts de regresión** que bloquean el merge si se rompen.",
        "Valida en el borde de ingest del ER: registros fuente rechazados no entran silenciosos. La implementación didáctica es una función `validate_record(r) -> list[str]` que devuelve errores legibles — no un booleano opaco. Fail-closed: si faltan columnas requeridas o el dtype rompe el contrato, el batch se detiene con reporte, no se “arregla” en silencio.",
        "Diferencia con S16: allí diseñaste políticas; aquí **escribes la suite** que las reejecuta en cada PR. Caso sintético: un batch `@example.pe` con un id vacío, un email sin `@` y un score 1.5. El validador debe listar los tres errores (`dirty_n 3`) sin inventar parentesco ni fraude.",
      ],
      code: {
        language: "python",
        title: "schema_contract.py",
        code: `def validate_record(r: dict) -> list[str]:
    err = []
    if not isinstance(r.get("id"), str) or not r["id"]:
        err.append("id requerido")
    email = r.get("email")
    if email is not None and "@" not in str(email):
        err.append("email inválido")
    score = r.get("score")
    if score is not None:
        try:
            s = float(score)
        except (TypeError, ValueError):
            err.append("score no numérico")
        else:
            if not (0 <= s <= 1):
                err.append("score fuera de [0,1]")
    return err

rows = [
    {"id": "1", "email": "a@example.pe", "score": 0.2},
    {"id": "", "email": "x", "score": 1.5},
]
report = [(r.get("id"), validate_record(r)) for r in rows]
print("clean", report[0][1])
print("dirty_n", len(report[1][1]))
print("contract", "schema+quality")`,
        output: `clean []
dirty_n 3
contract schema+quality`,
      },
      callout: {
        type: "tip",
        title: "Falla ruidosa en ingest",
        content:
          "Mejor rechazar con error que contaminar el almacén ER (S29). Cuando construyas S29, reejecuta estos mismos validadores como regresión de schema del warehouse.",
      },
    },
    {
      heading: "Datasets golden, drift y reconciliación",
      figure: {
        id: "S28-golden-drift",
        caption:
          "Clasificar el diff viene antes de tocar nada; sin clasificar, la política es bloquear.",
        alt:
          "Embudo de cuatro ramas para un diff contra el golden: ruido, bug, cambio firmado y sin clasificar.",
      },
      subtopicId: "S28-T2-B",
      paragraphs: [
        "Una **salida de referencia** es un resultado esperado versionado (JSON/CSV sintético en el repositorio). Sirve como prueba de regresión del pipeline: mismas entradas sintéticas → misma estructura de pares (o del reporte de calidad). No es “la verdad del mundo real”; es el contrato de no regresión del laboratorio.",
        "**Desviación**: la salida actual difiere de la referencia. Clasifica antes de actuar: (a) fallo real del comparador, (b) cambio intencional de política, (c) ruido por el orden o los decimales. La diferencia debe mostrar de forma legible lo esperado frente a lo obtenido, nunca una aprobación silenciosa. En el ejemplo, la línea `diff label 1 -> 0` dice qué campo cambió y en qué sentido.",
        "**Reconciliación**: actualizar la referencia solo con **revisión humana** (`approved=True`) y una nota en el PR que explique el cambio. Actualizarla sin aprobación en CI esconde fallas nuevas en el emparejamiento. Política: `blocked_drift` hasta que alguien firme el cambio de contrato.",
      ],
      code: {
        language: "python",
        title: "golden_drift.py",
        code: `import copy
golden = {"pairs": [{"a": "c1", "b": "c2", "label": 1}], "version": 1}
current = {"pairs": [{"a": "c1", "b": "c2", "label": 1}], "version": 1}
drift = golden != current
# simula cambio de label sobre una copia profunda (copy.deepcopy, S06)
current2 = copy.deepcopy(current)
current2["pairs"][0]["label"] = 0
drift2 = golden != current2

def reconcile(old, new, approved=False):
    if old == new:
        return "unchanged"
    return "updated" if approved else "blocked_drift"

print("drift_clean", drift)
print("drift_label", drift2)
print("diff label", golden["pairs"][0]["label"], "->", current2["pairs"][0]["label"])
print("reconcile", reconcile(golden, current2, approved=False))
print("reconcile_aprobado", reconcile(golden, current2, approved=True))`,
        output: `drift_clean False
drift_label True
diff label 1 -> 0
reconcile blocked_drift
reconcile_aprobado updated`,
      },
      callout: {
        type: "danger",
        title: "No aceptar drift automáticamente",
        content:
          "Actualizar el golden sin revisión esconde fallas nuevas en el emparejamiento. En un equipo peruano de datos, el PR que toca la referencia debe explicar *por qué* cambió el contrato.",
      },
    },
    {
      heading: "Mocks, fakes y reloj inyectado",
      subtopicId: "S28-T3-A",
      paragraphs: [
        "**Mock**: verifica interacciones (qué se llamó, con qué argumentos). **Fake**: implementación liviana en memoria con estado real. **Stub**: respuestas fijas sin lógica. En QA del ER usas fakes de HTTP/DB y un reloj inyectable para que la suite no dependa de red ni de `datetime.now()`.",
        "HTTP: doble con estado y JSON controlados. DB: `dict` o sqlite en memoria. Reloj: pasa el reloj al constructor, en vez de reemplazar `datetime.now` para todo el programa (un parche global, que solo se justifica en código legado). Objetivo: pruebas **rápidas y deterministas** del pipeline, sin red real ni marcas de tiempo que cambien entre corridas.",
        "Patrón de diseño: el servicio de matching recibe `clock` y `http` como dependencias, es decir, se los pasan al crearlo (inyección de dependencias). En producción son el reloj del sistema y un cliente real; en test son `FakeClock` y `FakeHTTP`. Así pruebas la fecha en ISO, los reintentos ante 503 y la lectura de entidades sin abrir sockets, las conexiones de red reales.",
        "En el ejemplo, los dos dobles son fakes porque guardan estado. `FakeHTTP` guarda una cola de respuestas por URL, las entrega en orden y responde 404 a una URL que no conoce. `FakeClock.sleep` avanza la hora guardada en vez de esperar. `MatchService` recibe ambos: ante el 503 reintenta, avanza el reloj un segundo y la segunda llamada trae el 200, todo sin red y sin `time.sleep`.",
      ],
      code: {
        language: "python",
        title: "fakes_clock.py",
        code: `from datetime import datetime, timedelta, timezone

class FakeClock:
    """Fake: guarda la hora y la avanza sin esperar."""
    def __init__(self, fixed):
        self.fixed = fixed
    def now(self):
        return self.fixed
    def sleep(self, seconds):
        self.fixed += timedelta(seconds=seconds)

class FakeHTTP:
    """Fake: respuestas por URL, consumidas en orden; 404 si no hay ruta."""
    def __init__(self, routes):
        self.routes, self.calls = routes, 0
    def get_json(self, url):
        self.calls += 1
        queue = self.routes.get(url)
        if not queue:
            return {"status": 404, "data": None}
        status, body = queue.pop(0)
        return {"status": status, "data": body}

class MatchService:
    def __init__(self, clock, http):
        self.clock, self.http = clock, http  # dependencias inyectadas
    def fetch(self, url, tries=2):
        for _ in range(tries):
            resp = self.http.get_json(url)
            if resp["status"] < 500:
                break
            self.clock.sleep(1)  # espera simulada: avanza el reloj fake
        return resp["status"], resp["data"], self.clock.now().isoformat()

clock = FakeClock(datetime(2026, 7, 20, tzinfo=timezone.utc))
http = FakeHTTP({"https://example.pe/er": [(503, None), (200, {"entities": 2})]})
svc = MatchService(clock, http)
print("fetch", svc.fetch("https://example.pe/er"))
print("llamadas", http.calls)
print("sin_ruta", svc.fetch("https://example.pe/otra")[0])
# Error: str() de un datetime no es la fecha ISO corta
print("str", str(clock.now()))
# Corrección: .date().isoformat()
print("now", clock.now().date().isoformat())
print("db_fake", {"c1": {"name": "Ana"}}.get("c1")["name"])`,
        output: `fetch (200, {'entities': 2}, '2026-07-20T00:00:01+00:00')
llamadas 2
sin_ruta 404
str 2026-07-20 00:00:01+00:00
now 2026-07-20
db_fake Ana`,
      },
      callout: {
        type: "tip",
        title: "Inyecta dependencias",
        content:
          "Pasa `clock` y `http` al constructor, como hace `MatchService`; así la prueba no reemplaza `datetime.now` en todo el programa. `str(datetime(...))` no es fecha ISO corta: compara las líneas `str` y `now` del ejemplo, y usa `.date().isoformat()` o `.isoformat()` según el contrato.",
      },
    },
    {
      heading: "Contratos de borde sin sobre-mocking",
      subtopicId: "S28-T3-B",
      paragraphs: [
        "El **sobre-mocking** acopla el test a detalles internos (orden exacto de calls, nombres privados) y se rompe en refactors inocuos. Peor: si mockeas el comparador y solo asertas que “se llamó”, no pruebas matching — ocultas bugs con un `lambda: True`.",
        "Prefiere **contratos de borde**: dada una entrada, observa la salida y los efectos visibles (filas escritas, estado HTTP, schema del payload). Usa mocks solo para la I/O externa; deja bajo prueba la lógica real de normalización y emparejamiento cuando sea pura y barata.",
        "Heurística al estilo de *Growing Object-Oriented Software, Guided by Tests* (GOOS): si la función es pura (`normalize`, Jaccard de tokens), **no la mockees**. Si habla con red o disco, fakea el borde y aserta el efecto. El contrato de igualdad de texto del ER es `casefold` en ambos lados, después de normalizar a NFC como viste en T1-B.",
        "El ejemplo lo muestra con un defecto plantado: `normalize_bug` olvida `casefold`. La prueba con el doble que acepta todo sigue diciendo `True`, mientras que el contrato de borde, que llama a la lógica real, imprime `contract_bug False` y delata el defecto.",
      ],
      code: {
        language: "python",
        title: "no_overmock.py",
        code: `def match_service(normalize, a, b):
    # lógica real bajo prueba
    return normalize(a) == normalize(b)

def normalize(s):
    return " ".join(s.casefold().split())

def normalize_bug(s):
    # el defecto: olvida casefold
    return " ".join(s.split())

# contrato de borde: no mockeamos normalize si es barato y puro
print("contract", match_service(normalize, "Ana", " ana "))
# Error: sobre-mocking. La prueba cambia el comparador por un doble que acepta
# cualquier par, así que sigue en verde aunque normalize_bug esté roto
overmock = lambda a, b: True
print("overmock_hides_bug", overmock("Ana", " ana "))
# Corrección: el contrato de borde con la lógica real delata el defecto
print("contract_bug", match_service(normalize_bug, "Ana", " ana "))
print("prefer", "real_pure_logic")`,
        output: `contract True
overmock_hides_bug True
contract_bug False
prefer real_pure_logic`,
      },
      callout: {
        type: "warning",
        title: "Mockear de más",
        content:
          "Si mockeas el comparador y solo asertas que se llamó, no pruebas matching. Detecta overmock: si `f('x','y') and f('1','2')` es siempre True, el doble es débil.",
      },
    },
    {
      heading: "Integración, E2E y testcontainers (concepto)",
      subtopicId: "S28-T4-A",
      paragraphs: [
        "Una prueba de **integración** ejerce **2+ componentes reales** (app + sqlite, o servicio + fake HTTP + DB). **E2E** cubre el flujo punta a punta (`ingest → pares → review`) con datos sintéticos. **Testcontainers** (concepto de CI) levanta una DB efímera en un contenedor, es decir, un entorno aislado y desechable como los de Docker. Esa DB habla el mismo dialecto que producción; en este curso usamos sqlite `:memory:` o un archivo temporal como análogo local.",
        "Mide lo que el tagline promete:\n\n- **Encoding:** tildes y formas NFC/NFD unificadas con `unicodedata.normalize`.\n- **Cardinalidad de pares:** `C(n,2)`, el número de pares posibles entre n registros, `n·(n−1)/2`, o los pares con igual nombre.\n- **Orden de paginación estable.**\n- **Timeout simulado:** reintento/abort con reloj fake, no `sleep` real.\n- **Reanudación:** checkpoint; no reprocesar ids ya hechos.",
        "Demo mínima: inserta dos entidades homónimas en sqlite, una en NFC y otra en NFD, cuenta filas y el par candidato con `id_a < id_b`. Con NFC el JOIN encuentra el par; sin NFC (`pairs_sin_nfc []`) el mismo nombre no empareja. Eso es integración real de schema + query, no un print de `True`. Cuando el almacén sea Postgres en S29, el mismo contrato de pares se reejecuta contra el dialecto real.",
      ],
      code: {
        language: "python",
        title: "integration_sqlite.py",
        code: `import sqlite3
import unicodedata

def run_integration(nfc=True):
    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE entities(id TEXT PRIMARY KEY, name TEXT)")
    # e1 llega en NFC (í precompuesta); e2 en NFD (i + tilde combinante)
    raw = [("e1", "Mar\\u00eda"), ("e2", "Mari\\u0301a")]
    rows = [(i, unicodedata.normalize("NFC", n) if nfc else n) for i, n in raw]
    con.executemany("INSERT INTO entities VALUES (?,?)", rows)
    n = con.execute("SELECT COUNT(*) FROM entities").fetchone()[0]
    pairs = con.execute(
        "SELECT a.id, b.id FROM entities a JOIN entities b "
        "ON a.id < b.id AND a.name = b.name"
    ).fetchall()
    con.close()
    return n, pairs

n, pairs = run_integration()
print("entities", n)
print("pairs", pairs)
# Error: sin NFC, el mismo nombre no empareja
print("pairs_sin_nfc", run_integration(nfc=False)[1])`,
        output: `entities 2
pairs [('e1', 'e2')]
pairs_sin_nfc []`,
      },
      callout: {
        type: "info",
        title: "Containers vs. memoria",
        content:
          "sqlite en memoria valida lógica de pares y schema; containers validan driver/SQL dialecto real cuando el almacén es Postgres (S29). Sé honesto en el reporte de evidencia: qué capa cubriste.",
      },
    },
    {
      heading: "Flakes, determinismo y CI",
      subtopicId: "S28-T4-B",
      paragraphs: [
        "Un **flake** (prueba inestable) pasa o falla sin cambio de código: orden de sets, reloj real, red, random sin seed. En la suite que bloquea merge del ER son **inaceptables** — cuarentena documentada o fix, no “retry 3 hasta que pase”.",
        "Mitigaciones: seed fija, reloj inyectado, `sorted` estable en salidas de batch, timeouts con reloj fake (no `sleep` real en CI), retries solo con ticket de cuarentena. Pipeline recomendado: lint → unit → property/data → integration. El job falla si hay drift de golden no aprobado. También falla si la tasa de flakes (`flake_rate`, la fracción de corridas que cambian de resultado sin tocar el código) supera cero en la suite que bloquea el merge.",
        "Política del equipo: un test que depende de la hora actual no es “mala suerte”; es diseño incorrecto. En el ejemplo, `flaky_bad` pasó el 20 de julio y hoy imprime `False` sin que nadie tocara el código; las líneas `corrida_20_jul` y `corrida_22_jul` muestran el mismo cambio con dos fechas fijas. Reemplázalo por un reloj inyectado, como `FakeClock`, y una seed. Documenta en el README de la suite: seeds, reloj y orden de pipeline.",
      ],
      code: {
        language: "python",
        title: "determinism_ci.py",
        code: `import random
from datetime import datetime, timedelta, timezone

CREADO = datetime(2026, 7, 20, 9, 0, tzinfo=timezone.utc)

def es_reciente(creado, now):
    return now - creado <= timedelta(days=1)

def flaky_bad():
    # anti-patrón: lee el reloj real; pasó el 20 de julio y falla desde el 22
    return es_reciente(CREADO, datetime.now(timezone.utc))

def stable(seed=0, now=None):
    random.seed(seed)
    now = now or datetime(2026, 7, 20, 12, 0, tzinfo=timezone.utc)
    items = {"b", "a", "c"}  # el orden de un set puede cambiar entre procesos
    return sorted(items), es_reciente(CREADO, now), round(random.random(), 4)

# Error: el mismo código, corrido en dos fechas, da dos resultados
print("corrida_20_jul", es_reciente(CREADO, datetime(2026, 7, 20, 12, 0, tzinfo=timezone.utc)))
print("corrida_22_jul", es_reciente(CREADO, datetime(2026, 7, 22, 12, 0, tzinfo=timezone.utc)))
print("flaky_bad_hoy", flaky_bad())
# Corrección: reloj inyectado, seed fija y sorted
print("stable", stable(7)[0], stable(7)[1])
print("seeded_r", stable(7)[2])
print("ci_policy", "no_flakes_on_gate")`,
        output: `corrida_20_jul True
corrida_22_jul False
flaky_bad_hoy False
stable ['a', 'b', 'c'] True
seeded_r 0.3238
ci_policy no_flakes_on_gate`,
      },
      callout: {
        type: "danger",
        title: "Retry no es fix",
        content:
          "Reintentar un test flaky en CI sin root-cause solo enmascara el problema. Arregla seed, reloj u orden; si no, cuarentena con ticket.",
      },
    },
  ],
  iDo: {
    intro:
      "Yo hago primero (I Do): ocho demos de invariantes con seed, pruebas metamórficas, contratos de schema/golden, fakes de reloj/HTTP e integración sqlite determinista. Corre cada demo en tu Python local (3.12): la salida del curso debe coincidir con tu terminal. Observa el patrón propiedad → assert → evidencia (seed/input), no solo el print final.",
    steps: [
      {
        demoId: "S28-T1-A-DEMO",
        subtopicId: "S28-T1-A",
        environment: "local-python",
        description:
          "Función estilo pytest: con seed=1 genera 15 strings, aserta que normalize es idempotente (f(f(s))==f(s)) y, al fallar, el mensaje del assert trae la semilla y la entrada.",
        preamble:
          "En el equipo de QA del motor ER, un solo nombre feliz no caza encoding ni espacios dobles. Esta demo modela una función estilo pytest: con `seed=1` genera 15 strings y aserta que `norm` es idempotente (`f(f(s))==f(s)`). Luego corre la misma prueba sobre `norm_bug`, que no es idempotente. No escribas aún: predice qué datos necesitarías en el mensaje del assert para repetir el fallo en tu máquina, y por qué una tautología tipo `len>=0` no cuenta como propiedad.",
        code: {
          language: "python",
          title: "inv_demo.py",
          code: `import random

def norm(s):
    return " ".join(s.casefold().split())

def norm_bug(s):
    return s.casefold().replace("  ", " ")

def test_normalize_idempotent(f=norm, n=15, seed=1):
    random.seed(seed)
    for _ in range(n):
        s = "".join(random.choice("a bÁ") for _ in range(8))
        once = f(s)
        assert once == f(once), f"seed={seed} s={s!r} once={once!r} twice={f(once)!r}"
    return n

print("casos_ok", test_normalize_idempotent())
try:
    test_normalize_idempotent(norm_bug)
except AssertionError as e:
    print("fallo", e)`,
          output: `casos_ok 15
fallo seed=1 s='bÁa   ab' once='báa  ab' twice='báa ab'`,
        },
        why: "La propiedad se genera desde la invariante, no desde un ejemplo feliz: seed fija + bucle + assert de idempotencia. En CI real, pytest descubre `test_*`; al fallar, el mensaje del assert lleva la seed y la entrada, como la línea `fallo`, para reproducir al primer intento. Un `assert` sin mensaje solo diría `AssertionError`. Evita tautologías tipo `len>=0`. En la práctica guiada practicarás resembrar por muestra, rango de scores e idempotencia con N casos generados.",
        retrospective:
          "Si puedes explicar por qué un solo literal no es pensamiento basado en propiedades, ya tienes el hábito de T1-A. El error clásico es hardcodear `True` o mirar un caso. En la práctica guiada practicarás seed reproducible, rango de scores e idempotencia con N casos.",
      },
      {
        demoId: "S28-T1-B-DEMO",
        subtopicId: "S28-T1-B",
        environment: "local-python",
        description:
          "Comprueba simetría de Jaccard de tokens (casefold) y metamórfica de padding de espacios.",
        preamble:
          "No siempre conoces el score “correcto” absoluto del matcher, pero sí relaciones: simetría de Jaccard, padding que no cambia `normalize`. Esta demo imprime tres booleanos de propiedades. No escribas aún: predice por qué `j(\"a b\",\"b a\")` debe igualar el orden invertido y por qué rellenar espacios no debe mover el texto canónico.",
        code: {
          language: "python",
          title: "meta_demo.py",
          code: `def j(a, b):
    ta, tb = set(a.casefold().split()), set(b.casefold().split())
    return len(ta & tb) / len(ta | tb) if ta | tb else 1.0

def pad_norm(s):
    return " ".join(s.split())

print("sym", abs(j("a b", "b a") - j("b a", "a b")) < 1e-12)
print("meta", pad_norm("x y") == pad_norm("  x   y "))
print("idemp", pad_norm(pad_norm("  a  ")) == pad_norm("  a  "))`,
          output: `sym True
meta True
idemp True`,
        },
        why: "Propiedades sin oráculo absoluto de score aún fallan si hay asimetría accidental o normalización rota. Metamórfica no es igualdad casefold a secas: transformas el input y predices el movimiento de la salida. En la práctica guiada: corregir un j dirigido, comprobar que pasar a mayúsculas no cambia el resultado y probar la simetría sobre todos los pares.",
        retrospective:
          "Si puedes nombrar la *relación* que usas como oráculo, ya no dependes de un número mágico de score. El error clásico es confundir simetría con idempotencia (reordenar args ≠ componer `f` consigo misma). Pregunta: ¿qué nombre de test documentaría la simetría de Jaccard en pytest? En la práctica guiada: j simétrico, la relación con mayúsculas y la simetría sobre todos los pares.",
      },
      {
        demoId: "S28-T2-A-DEMO",
        subtopicId: "S28-T2-A",
        environment: "local-python",
        description: "Valida schema de tres registros sintéticos y cuenta errores de id/score.",
        preamble:
          "En el borde de ingest del ER, un registro sucio no entra en silencio: necesitas *qué* falló. Esta demo valida tres filas sintéticas y cuenta errores de id/score. No escribas aún: predice cuántos errores suma el batch y por qué la primera fila limpia imprime `ok_first True` sin inventar parentesco.",
        code: {
          language: "python",
          title: "schema_demo.py",
          code: `def val(r):
    e = []
    if not r.get("id"):
        e.append("id")
    sc = r.get("score")
    if sc is not None:
        try:
            s = float(sc)
        except (TypeError, ValueError):
            e.append("score")
        else:
            if not 0 <= s <= 1:
                e.append("score")
    return e

rows = [
    {"id": "1", "score": 0.2},
    {"id": "", "score": 2},
    {"id": "3", "score": 0.5},
]
print("errors", sum(len(val(r)) for r in rows))
print("ok_first", val(rows[0]) == [])
print("dirty", val(rows[1]))`,
          output: `errors 2
ok_first True
dirty ['id', 'score']`,
        },
        why: "Contratos de calidad en ingest = fail-closed con lista de errores, no booleano opaco. El revisor ve `dirty ['id', 'score']` y detiene el batch con evidencia. En la práctica guiada: contrato de id, polaridad de score y contador de filas sucias (las que tienen al menos un error).",
        retrospective:
          "Lista de errores legible > `False` mudo: el revisor ve *qué* rompió el contrato y detiene el batch. El error clásico es “arreglar” filas en silencio o devolver un booleano opaco. Pregunta: ¿qué dos etiquetas esperas en la fila sucia del demo? Compáralas con la línea `dirty`. En la práctica guiada: id requerido, polaridad de score y contador de filas sucias.",
      },
      {
        demoId: "S28-T2-B-DEMO",
        subtopicId: "S28-T2-B",
        environment: "local-python",
        description:
          "Detecta drift de golden de pares y bloquea reconcile sin aprobación.",
        preamble:
          "Una salida de referencia guarda versionado el resultado esperado del pipeline de pares. Si la actualizas sin mirar la diferencia, escondes fallas nuevas en el emparejamiento. Esta demostración compara `golden` con `current` y devuelve `blocked` cuando detecta una desviación sin aprobación, y `updated` cuando alguien la aprobó. Observa: no hay una aprobación silenciosa cuando `n` cambia de 2 a 3.",
        code: {
          language: "python",
          title: "drift_demo.py",
          code: `def drift_action(golden, cur, approved=False):
    drifted = golden != cur
    if not drifted:
        return drifted, "ok"
    return drifted, "updated" if approved else "blocked"

d, action = drift_action({"n": 2}, {"n": 3})
print("drift", d)
print("action", action)
print("action_aprobado", drift_action({"n": 2}, {"n": 3}, approved=True)[1])`,
          output: `drift True
action blocked
action_aprobado updated`,
        },
        why: "Desviación visible y bloqueada > referencia actualizada en silencio. El PR del equipo peruano debe explicar *por qué* cambió el contrato de pares; una tarea verde sin una diferencia legible esconde un emparejamiento roto. En la práctica guiada usarás la etiqueta `drift`, `blocked` sin `approved`, `ok` con aprobación y el par versión+acción como evidencia de revisión.",
        retrospective:
          "Si el golden se reescribe solo, la suite deja de proteger el matching: el contrato se mueve con el bug. El error clásico es “actualizar snapshot para poner CI en verde”. Pregunta: ¿quién debe firmar un cambio de golden? En la práctica guiada: `drift`, `blocked` sin aprobación y versión+acción.",
      },
      {
        demoId: "S28-T3-A-DEMO",
        subtopicId: "S28-T3-A",
        environment: "local-python",
        description:
          "Un stub de HTTP y un reloj fijo, inyectados en un servicio, devuelven JSON y fecha deterministas en ISO.",
        preamble:
          "La suite del ER no debe depender de red ni de `datetime.now()`. Esta demo usa un stub de HTTP (respuesta fija, sin lógica) y un reloj fijo, y los pasa al constructor de `Reporte`: JSON `ok` y fecha ISO corta. No escribas aún: predice qué imprime `str(datetime)` y por qué `.date().isoformat()` es el oráculo del contrato.",
        code: {
          language: "python",
          title: "fake_demo.py",
          code: `from datetime import datetime, timezone

class StubHTTP:
    def get(self):
        return {"status": 200, "body": {"ok": True}}

class FixedClock:
    def now(self):
        return datetime(2026, 1, 1, tzinfo=timezone.utc)

class Reporte:
    def __init__(self, clock, http):
        self.clock, self.http = clock, http  # dependencias inyectadas
    def linea(self):
        return self.http.get()["body"]["ok"], self.clock.now().date().isoformat()

print("str", str(FixedClock().now()))
print(*Reporte(FixedClock(), StubHTTP()).linea())`,
          output: `str 2026-01-01 00:00:00+00:00
True 2026-01-01`,
        },
        why: "Dobles controlados eliminan red y tiempo real de la suite: el oráculo es JSON `ok` y fecha ISO corta, no el wall clock. `Reporte` recibe el reloj y el cliente en el constructor; en producción le pasas los reales, sin reemplazar `datetime.now` en todo el programa. En la práctica guiada: fake DB por id, ISO corta y política retry ante 5xx/timeout sin `sleep`.",
        retrospective:
          "Fakes rápidos y deterministas son el corazón de T3. El error clásico es parchear `datetime.now` global o imprimir el datetime crudo como contrato. Pregunta: ¿por qué `.date().isoformat()` es más estable en asserts que `str(d)`? Compara las dos líneas que imprime la demo. En la práctica guiada: lectura del borde, fecha ISO y retry.",
      },
      {
        demoId: "S28-T3-B-DEMO",
        subtopicId: "S28-T3-B",
        environment: "local-python",
        description:
          "Contrato de borde sobre match real (casefold) vs. overmock que oculta bug.",
        preamble:
          "Si mockeas el comparador y solo asertas que “se llamó”, no pruebas matching: ocultas bugs con un `True` mágico. Esta demo contrasta igualdad casefold real con un comparador con defecto (`buggy`, sin casefold) y con un overmock que acepta pares distintos. Observa `overmock_con_buggy True`: la prueba con el doble sigue en verde aunque `buggy` falla. Y `overmock_false_pos True` es un falso positivo de la suite.",
        code: {
          language: "python",
          title: "contract_demo.py",
          code: `def real(a, b):
    return a.casefold() == b.casefold()

def buggy(a, b):
    return a == b  # el defecto: olvida casefold

over = lambda a, b: True
print("real", real("A", "a"))
print("buggy", buggy("A", "a"))
# Error: la prueba con overmock no llama a buggy y sigue en verde
print("overmock_con_buggy", over("A", "a"))
print("overmock_false_pos", over("A", "z"))`,
          output: `real True
buggy False
overmock_con_buggy True
overmock_false_pos True`,
        },
        why: "No mockees lógica pura barata; prefiere contratos de borde (input → output/efecto). El overmock marca True en pares distintos y engaña a quien revisa: la línea `buggy False` muestra un defecto que la prueba con el doble no ve. En la práctica guiada: casefold bilateral, detector `weak` y efecto de estado del writer.",
        retrospective:
          "Preferir lógica real bajo prueba cuando es pura y barata: mockear el comparador esconde bugs con un `True` mágico. El error clásico es asertar “se llamó” en vez de “el par distinto no matchea”. Pregunta: ¿qué le muestra a quien revisa el flag `overmock_false_pos`? En la práctica guiada: casefold bilateral, detector `weak` y filas escritas como oráculo.",
      },
      {
        demoId: "S28-T4-A-DEMO",
        subtopicId: "S28-T4-A",
        environment: "local-python",
        description:
          "Integración sqlite en memoria: inserta dos entidades homónimas y cuenta el par candidato (id_a < id_b).",
        preamble:
          "Una prueba de integración del ER ejerce schema + query reales, no un `print(True)`. Esta demo inserta dos entidades “Ana” en sqlite `:memory:` y materializa el par candidato con `id_a < id_b`. Observa: `pairs [('1', '2')]` sale del join, no de un hardcode.",
        code: {
          language: "python",
          title: "integ_demo.py",
          code: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("create table e(id text, name text)")
con.executemany("insert into e values (?, ?)", [("1", "Ana"), ("2", "Ana")])
n = con.execute("select count(*) from e").fetchone()[0]
pairs = con.execute(
    "select a.id, b.id from e a join e b on a.id < b.id and a.name = b.name"
).fetchall()
con.close()
print("n", n)
print("pairs", pairs)
print("integration", n == 2 and pairs == [("1", "2")])`,
          output: `n 2
pairs [('1', '2')]
integration True`,
        },
        why: "Integración mínima del pipeline de candidatos: schema + join real, no un booleano teatral. sqlite `:memory:` es análogo honesto a testcontainers (S29 Postgres); el par sale del motor, y `integration` compara lo que devolvió con lo esperado. En la práctica guiada: SELECT COUNT, cardinalidad C(n,2) y reanudación+NFC de tildes Latam.",
        retrospective:
          "Si el par no sale del motor, no es integración: hardcodear `pairs` esconde un JOIN roto. El error clásico es “el test pasó porque imprimí lo esperado”. Pregunta: ¿por qué `id_a < id_b` evita autopares y dobles? En la práctica guiada: COUNT, C(n,2) y pending con encoding Unicode.",
      },
      {
        demoId: "S28-T4-B-DEMO",
        subtopicId: "S28-T4-B",
        environment: "local-python",
        description:
          "Orden estable + seed: dos llamadas producen la misma lista y el mismo random, y sorted fija el orden de un set.",
        preamble:
          "Un flake pasa o falla sin cambio de código: random sin seed, reloj real, orden de sets. Esta demo fija seed y ordena una lista que sale de un set. El orden de un set de textos puede cambiar entre procesos, porque Python mezcla los hashes de texto de forma distinta en cada uno; `sorted` lo fija. Observa el `True` de igualdad entre dos llamadas: en un mismo proceso solo prueba la seed, y `sorted` es lo que protege a dos corridas de CI.",
        code: {
          language: "python",
          title: "ci_demo.py",
          code: `import random

def run(seed):
    random.seed(seed)
    ids = list({"c", "a", "b"})  # el orden de un set puede cambiar entre procesos
    return sorted(ids), round(random.random(), 5)

print(run(3) == run(3))
print(run(3)[0])`,
          output: `True
['a', 'b', 'c']`,
        },
        why: "Determinismo es requisito de la suite que bloquea merge: seed + sorted. Retry sin root-cause no es fix. En la práctica guiada: sorted de ids, fail_job por flake_rate y `run(seed)` que resiembra.",
        retrospective:
          "Si dos corridas con la misma seed divergen, el diseño es incorrecto — no “mala suerte de CI”. El error clásico es subir retries sin root-cause y llamar a eso un fix. Pregunta: ¿qué tres controles (seed, reloj, sort) fijarías antes del gate de merge? En la práctica guiada: sorted de ids, fail_job por flake_rate y `run(seed)` que resiembra.",
      },
    ],
  },
  weDo: {
    intro:
      "24 ejercicios guiados → independientes → transferencia (8 subtemas × 3). Cada starter trae un comentario `# DEFECT:` que marca el bug a corregir (mismo patrón de caza de fallas que en S27). Corrígelo y deja **solo** las líneas de salida del oráculo (mismas que la solución). Datos sintéticos; no etiquetes fraude ni parentesco. Tiempo sugerido: ~25–40 min por subtema en bloque We Do.",
    steps: [
      {
        id: "S28-T1-A-E1",
        subtopicId: "S28-T1-A",
        kind: "guided",
        title: "Resembrar seed antes de cada muestra",
        preamble:
          "- **Contexto:** en CI del matcher, dos “mismas” muestras con seed distinta son un flake disfrazado de dato.\n- **Meta:** con `seed=0` **antes de cada** `random.random()`, obtener el mismo valor dos veces.\n- **Éxito:** una sola línea booleana `True`.\n- **Límites:** no escribas el número a mano; no dejes que el generador pseudoaleatorio (PRNG) avance sin resembrar; sin PII real.",
        instruction:
          "1. Abre el starter: `seed(0)` solo una vez; `a` y `b` divergen.\n2. Llama `random.seed(0)` otra vez antes de `b`.\n3. Imprime solo `a == b`.\n4. No hardcodees `True`.",
        hint: "Vuelve a llamar random.seed(0) antes de b",
        hints: [
          "Vuelve a llamar random.seed(0) antes de b",
          "Sin resembrar, el segundo random avanza el generador pseudoaleatorio (PRNG) y a!=b",
        ],
        edgeCases: ["sin seed no es CI-safe"],
        tests: "Una línea booleana: True solo si a y b se regeneran con la misma seed.",
        feedback:
          "Sin resembrar, el generador avanza: el segundo `random` no es la misma muestra. Sembrar antes de cada muestra = reproducible en CI del ER; sin eso el gate de merge miente.",
        retrospective:
          "Resembrar por muestra es el hábito mínimo de determinismo. El error clásico es sembrar una vez y asumir que dos lecturas son “la misma”. Siguiente (E2): medir la invariante de scores del batch, no inventar `True`.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: falta volver a sembrar la seed antes de b
import random
random.seed(0)
a = random.random()
b = random.random()  # debería ir precedido de random.seed(0)
print(a == b)
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `import random
random.seed(0)
a = random.random()
random.seed(0)
b = random.random()
print(a == b)`,
          output: `True`,
        },
      },
      {
        id: "S28-T1-A-E2",
        subtopicId: "S28-T1-A",
        kind: "independent",
        title: "Invariante de scores en [0, 1]",
        preamble:
          "- **Contexto:** un score 1.2 en el lote de emparejamiento no es “casi 1”: rompe el dominio del contrato y puede contaminar la clasificación.\n- **Meta:** calcula si **todos** los scores de cada lote están en [0, 1]: `batch = [0, 0.5, 1.2]` y `bordes = [0, 0.5, 1]`.\n- **Éxito:** dos líneas: `False` (el 1.2 falla) y `True` (0 y 1 están dentro).\n- **Límites:** usa `all(...)`; no escribas `True` a mano; 0 y 1 sí son válidos.",
        instruction:
          "1. Revisa el starter: imprime `True` sin mirar los datos.\n2. Escribe `all(0 <= s <= 1 for s in batch)` y lo mismo para `bordes`.\n3. Imprime los dos booleanos, uno por línea.\n4. No mutes las listas.",
        hint: "Usa all(...) sobre el rango inclusivo; 1.2 está fuera",
        hints: [
          "Usa all(...) sobre el rango inclusivo",
          "0 y 1 son válidos; 1.2 no — con `0 < s < 1` el lote `bordes` daría False",
        ],
        edgeCases: ["NaN no es válido en suites reales", "límites estrictos (0 < s < 1) rechazan 0 y 1"],
        tests: "Dos líneas: False porque 1.2 rompe el contrato [0, 1], y True porque 0 y 1 son válidos",
        feedback:
          "Hardcodear True oculta el score 1.2. La invariante se mide con all(...) sobre los datos del batch, no con un booleano de teatro que pone verde al merge.",
        retrospective:
          "El dominio [0, 1] se **mide** sobre el batch; un `True` de teatro pone verde al merge con basura en el ranking. El error clásico es “el test ya pasaba, no toqué los datos”. Pregunta: ¿qué reportarías al revisor si el único fallo es 1.2? Luego (E3) generas N inputs con seed y asertas idempotencia de `normalize`.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: hardcodea True sin validar los lotes (hay un score fuera de rango)
batch = [0, 0.5, 1.2]
bordes = [0, 0.5, 1]
print(True)
print(True)
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `batch = [0, 0.5, 1.2]
bordes = [0, 0.5, 1]
print(all(0 <= s <= 1 for s in batch))
print(all(0 <= s <= 1 for s in bordes))`,
          output: `False
True`,
        },
      },
      {
        id: "S28-T1-A-E3",
        subtopicId: "S28-T1-A",
        kind: "transfer",
        title: "test_normalize_idempotent con seed y N casos",
        preamble:
          "- **Contexto:** en la suite del ER, la propiedad de `normalize` debe resistir un batch generado, no un solo “Ana”.\n- **Meta:** escribir `test_normalize_idempotent` con seed=42, 10 strings del alfabeto `'a bÁé'` y assert `f(f(s))==f(s)`; la prueba devuelve la lista de casos que generó.\n- **Éxito:** dos líneas: `n_cases 10` y `primeros` con los tres primeros casos generados.\n- **Límites:** no dejes un solo literal; no hardcodees sin bucle; datos sintéticos.",
        instruction:
          "1. Lee el DEFECT: un literal y una lista de un solo caso.\n2. Dentro del test: `random.seed(42)`; genera 10 strings; assert de idempotencia con la seed y el caso en el mensaje.\n3. Guarda cada caso en `cases` y devuelve la lista.\n4. Imprime `n_cases` con `len(cases)` y `primeros` con `cases[:3]`.",
        hint: "Función test_* con assert; bucle seed; al final resume con print",
        hints: [
          "def test_normalize_idempotent(): random.seed(42); for … assert once == normalize(once)",
          "Los casos dependen de la seed: sin `random.seed(42)` dentro del test, `primeros` cambia en cada corrida",
        ],
        edgeCases: ["string vacío; solo espacios; tildes; assert falla → bug real"],
        tests: "Dos líneas: n_cases 10 y los tres primeros casos que genera la seed 42",
        feedback:
          "Una propiedad real genera muchos inputs (seed + bucle) y aserta `f(f(x))==f(x)`. Un solo literal no es pensamiento basado en propiedades; al fallar, imprime seed e input.",
        retrospective:
          "Property-based thinking = invariante + generación + assert, no un caso “Ana”. El error clásico es devolver un solo caso o hardcodear el print final; aquí la salida depende de los casos que generó la seed. Pregunta: al fallar un assert, ¿qué tres datos (seed, input, expected/actual) harían reproducible el bug al primer intento? Ese hábito alimenta el You Do `test_normalize_idempotent`.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: no genera casos; comprueba f(f(x))==f(x) sobre un solo literal
import random

def normalize(s: str) -> str:
    return " ".join(s.casefold().split())

def test_normalize_idempotent(n_cases: int = 10) -> list[str]:
    s = "  Ana  "
    once = normalize(s)
    # solo un literal; no hay bucle ni seed=42 sobre el generador
    assert once == normalize(once)
    return [s]  # debería devolver los n_cases generados

cases = test_normalize_idempotent()
print("n_cases", len(cases))
print("primeros", cases[:3])
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `import random

def normalize(s: str) -> str:
    return " ".join(s.casefold().split())

def test_normalize_idempotent(n_cases: int = 10) -> list[str]:
    """Propiedad: normalize es idempotente (compón con pytest en CI real)."""
    random.seed(42)
    alphabet = "a bÁé"
    cases = []
    for _ in range(n_cases):
        s = "".join(random.choice(alphabet) for _ in range(random.randint(0, 8)))
        once = normalize(s)
        assert once == normalize(once), f"seed=42 s={s!r}"
        cases.append(s)
    return cases

cases = test_normalize_idempotent()
print("n_cases", len(cases))
print("primeros", cases[:3])`,
          output: `n_cases 10
primeros ['a', '   a', 'aéÁaaa  ']`,
        },
      },
      {
        id: "S28-T1-B-E1",
        subtopicId: "S28-T1-B",
        kind: "guided",
        title: "Jaccard simétrico con unión en el denominador",
        preamble:
          "- **Contexto:** en el matcher de tokens del ER, un score dirigido rompe la expectativa `sim(a,b)==sim(b,a)` y confunde al revisor.\n- **Meta:** corregir `j` a Jaccard simétrico (casefold, unión en el denominador).\n- **Éxito:** dos líneas con a=`'ana pe xx'`, b=`'pe ana yy zz'`: `True` para `j(a,b)==j(b,a)` y `0.4`, el valor de `j(a,b)` (2 tokens comunes de 5 distintos).\n- **Límites:** no dividas solo por `len(ta)` ni por el más largo de los dos; unión vacía → 1.0; no etiquetes fraude.",
        instruction:
          "1. Abre el starter: divide por `len(ta)` (dirigido).\n2. Cambia a `len(ta & tb) / len(ta | tb)` (y empty→1.0).\n3. Imprime `j(a,b) == j(b,a)` y luego `j(a,b)`.\n4. No hardcodees `True`.",
        hint: "Jaccard simétrico: len(ta & tb) / len(ta | tb); no dividas solo por len(ta)",
        hints: [
          "casefold + split en ambos lados; unión vacía → 1.0",
          "Un score dirigido (solo len(ta)) rompe simetría — cámbialo a |∪|",
        ],
        edgeCases: ["distancias dirigidas no son simétricas — aquí Jaccard sí"],
        tests: "Dos líneas: True (j(a,b)==j(b,a)) y 0.4, el Jaccard |∩|/|∪| = 2/5; otro denominador simétrico, como el más largo, da 0.5",
        feedback:
          "Dividir solo por `len(ta)` es score dirigido: `j(a,b)≠j(b,a)`. Jaccard simétrico usa la unión; el revisor del matcher espera simetría documentada en el nombre del test, no un número mágico de score.",
        retrospective:
          "Un score dirigido rompe la expectativa del revisor (`sim(a,b)==sim(b,a)`) aunque el happy path “se vea bien”. Jaccard canónico usa |∩|/|∪|; empty→1.0. Pregunta: ¿cómo documentarías una distancia *dirigida* para que nadie asuma simetría? Siguiente (E2): metamórfica — transformar el input y predecir la relación.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: j dirigido (divide por len(ta)) → no es simétrico
def j(a, b):
    ta, tb = set(a.casefold().split()), set(b.casefold().split())
    if not ta:
        return 0.0
    return len(ta & tb) / len(ta)

a, b = "ana pe xx", "pe ana yy zz"
print(j(a, b) == j(b, a))
print(j(a, b))
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `def j(a, b):
    ta, tb = set(a.casefold().split()), set(b.casefold().split())
    if not ta and not tb:
        return 1.0
    return len(ta & tb) / len(ta | tb)

a, b = "ana pe xx", "pe ana yy zz"
print(j(a, b) == j(b, a))
print(j(a, b))`,
          output: `True
0.4`,
        },
      },
      {
        id: "S28-T1-B-E2",
        subtopicId: "S28-T1-B",
        kind: "independent",
        title: "Metamórfica: upper no rompe eq casefold",
        preamble:
          "- **Contexto:** si tu igualdad de texto es casefold, pasar `x` a mayúsculas no debe cambiar el veredicto de match.\n- **Meta:** con `eq` casefold, comprobar que `eq(x, y)` es verdadero y que `eq(x,y) == eq(x.upper(), y)` para x=`'Ana'`, y=`'ana'`.\n- **Éxito:** dos líneas `True`.\n- **Límites:** no uses `==` crudo; no hardcodees; la transformación es el punto pedagógico.",
        instruction:
          "1. Revisa el starter: imprime `x == y` (False y no es metamórfica).\n2. Define `eq` con `casefold` en ambos lados.\n3. Imprime `eq(x, y)` y luego `eq(x,y) == eq(x.upper(), y)`.\n4. No alteres x/y.",
        hint: "eq = lambda u,v: u.casefold()==v.casefold(); compara eq(x,y) con eq(x.upper(), y)",
        hints: [
          "eq = lambda u,v: u.casefold()==v.casefold()",
          "La relación: eq(x,y) == eq(x.upper(), y)",
        ],
        edgeCases: ["upper no es la única transformación; padding es otra metamórfica"],
        tests: "Dos líneas True: eq(x, y) y la relación eq(x,y) == eq(x.upper(), y) bajo igualdad casefold",
        feedback:
          "Metamórfica ≠ casefold equality a secas: transformas el input (upper) y predices que la relación de igualdad se conserva — oráculo sin score mágico. Que la relación se cumpla no prueba que `eq` esté bien: con `==` crudo los dos lados dan False y la relación imprime True igual. Por eso la primera línea comprueba `eq(x, y)`.",
        retrospective:
          "Metamórfica = transformar el input y predecir cómo se mueve la salida. No es “casefold equality” a secas. Luego (E3): simetría all-pairs, sin mezclar con idempotencia.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: igualdad case-sensitive; no es relación metamórfica
x, y = "Ana", "ana"
print(x == y)
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `def eq(u, v):
    return u.casefold() == v.casefold()

x, y = "Ana", "ana"
print(eq(x, y))
print(eq(x, y) == eq(x.upper(), y))`,
          output: `True
True`,
        },
      },
      {
        id: "S28-T1-B-E3",
        subtopicId: "S28-T1-B",
        kind: "transfer",
        title: "Simetría all-pairs de eq casefold",
        preamble:
          "- **Contexto:** el revisor de la suite espera que `eq` sea simétrica en *todos* los pares del lote, incluidos negativos y vacíos.\n- **Meta:** verificar `eq(a,b)==eq(b,a)` en los tres pares, para `eq` (casefold a ambos lados) y para `eq_bad` (casefold a un solo lado).\n- **Éxito:** dos líneas: `eq True` y `eq_bad False`.\n- **Límites:** no mires solo el primer par; no inviertas la polaridad; simetría ≠ idempotencia (`f(f(x))`).",
        instruction:
          "1. Corrige el DEFECT: solo `pairs[0]` y `!=`.\n2. Usa `all(f(a,b)==f(b,a) for a,b in pairs)` para `eq` y para `eq_bad`.\n3. Imprime cada veredicto con su etiqueta.\n4. Deja el par `('x','Y')` primero: es simétrico incluso para `eq_bad`, así que mirarlo solo no delata nada.",
        hint: "all(eq(a,b)==eq(b,a) for a,b in pairs) — simetría es reordenar args, no f(f(x))",
        hints: [
          "all(eq(a, b) == eq(b, a) for a, b in pairs)",
          "Idempotencia sería f(f(x))==f(x) — otro concepto; aquí es simetría de eq",
        ],
        edgeCases: [
          "pares negativos ('x','Y') siguen siendo simétricos bajo eq casefold, y también bajo eq_bad",
          "documenta la propiedad en el nombre del test en suites reales",
        ],
        tests: "Dos líneas: eq True y eq_bad False; mirar solo pairs[0] daría True en las dos",
        feedback:
          "Simetría es reordenar args (`eq(a,b)==eq(b,a)`); idempotencia es `f(f(x))==f(x)`. Mezclar los nombres confunde a quien revisa el test y los fallos en CI del matcher. Con `eq_bad`, el primer par es simétrico y el segundo no: solo la comprobación sobre todos los pares lo ve.",
        retrospective:
          "All-pairs evita el anti-patrón de mirar solo el happy path (`pairs[0]`). El error clásico es invertir `!=` “para que falle algo” o mezclar el nombre del test con `f(f(x))`. Pregunta: con el par `('x','Y')`, ¿por qué la simetría sigue siendo True incluso para `eq_bad`? Documenta la propiedad en el nombre del test antes del You Do.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: solo un par + polaridad invertida (no es all-simetría)
def eq(u, v):
    return u.casefold() == v.casefold()

def eq_bad(u, v):
    return u.casefold() == v  # casefold solo a un lado

pairs = [("x", "Y"), ("Ana", "ana"), ("", "")]
a, b = pairs[0]
print("eq", eq(a, b) != eq(b, a))
print("eq_bad", eq_bad(a, b) != eq_bad(b, a))
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `def eq(u, v):
    return u.casefold() == v.casefold()

def eq_bad(u, v):
    return u.casefold() == v  # casefold solo a un lado

pairs = [("x", "Y"), ("Ana", "ana"), ("", "")]
print("eq", all(eq(a, b) == eq(b, a) for a, b in pairs))
print("eq_bad", all(eq_bad(a, b) == eq_bad(b, a) for a, b in pairs))`,
          output: `eq True
eq_bad False`,
        },
      },
      {
        id: "S28-T2-A-E1",
        subtopicId: "S28-T2-A",
        kind: "guided",
        title: "id requerido en el borde de ingest",
        preamble:
          "- **Contexto:** un dict vacío en el batch de contactos sintéticos no puede pasar como “ok” al almacén ER.\n- **Meta:** para cada registro, si no hay `id` usable, imprimir `id requerido`; si no, `ok`.\n- **Éxito:** tres líneas para `{}`, `{'id': ''}` y `{'id': 'CLI-0001'}`: `id requerido`, `id requerido` y `ok`.\n- **Límites:** `not r.get('id')` cubre clave ausente y cadena vacía; no hardcodees `ok`.",
        instruction:
          "1. Abre el starter: siempre `ok`.\n2. Condiciona con `not r.get(\"id\")`.\n3. Imprime la etiqueta del contrato de cada registro.\n4. No inventes un id.",
        hint: "not r.get('id') cubre clave ausente y cadena vacía",
        hints: [
          "not r.get('id') cubre clave ausente y cadena vacía",
          "{} y {'id': ''} deben fallar igual; con 'id' not in r, el id vacío pasaría como ok",
        ],
        edgeCases: ["id vacío vs None; fail-closed en ingest"],
        tests: "Tres líneas: id requerido para {} y para el id vacío, ok para CLI-0001",
        feedback:
          "Fail-closed en el borde: `r={}` no es ok. `not r.get('id')` cubre clave ausente y vacía — el batch se detiene con mensaje legible para el revisor.",
        retrospective:
          "En el borde de ingest, un dict vacío no es “casi válido”: sin `id` usable el almacén ER no recibe la fila. El mensaje `id requerido` es evidencia para el revisor, no un castigo cosmético. Pregunta: ¿`id=\"\"` y clave ausente deben fallar igual? Siguiente (E2): etiqueta de score fuera de [0,1].",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: imprime ok aunque el registro no tiene id
rows = [{}, {"id": ""}, {"id": "CLI-0001"}]
for r in rows:
    print("ok")
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `rows = [{}, {"id": ""}, {"id": "CLI-0001"}]
for r in rows:
    print("id requerido" if not r.get("id") else "ok")`,
          output: `id requerido
id requerido
ok`,
        },
      },
      {
        id: "S28-T2-A-E2",
        subtopicId: "S28-T2-A",
        kind: "independent",
        title: "Etiqueta score fuera de [0, 1]",
        preamble:
          "- **Contexto:** score=1.2 en matching no es “casi perfecto”: está fuera del dominio y debe etiquetarse como error de calidad.\n- **Meta:** para cada score de `[1.2, 1, 0]`, imprimir `score` si está fuera de [0,1]; si no, `ok`.\n- **Éxito:** tres líneas: `score`, `ok` y `ok`.\n- **Límites:** 0 y 1 son válidos; no inviertas la polaridad; una etiqueta por línea.",
        instruction:
          "1. Revisa el starter: imprime `ok` cuando debería fallar.\n2. Invierte la lógica: error si `not (0 <= score <= 1)`.\n3. Imprime solo la etiqueta de cada score.\n4. No cambies los valores de la lista.",
        hint: "print('score' if not (0 <= score <= 1) else 'ok')",
        hints: [
          "print('score' if not (0 <= score <= 1) else 'ok')",
          "Límites inclusivos: 0 y 1 son válidos; 1.2 no",
        ],
        edgeCases: ["bounds inclusivos; NaN en suites reales"],
        tests: "Tres líneas: score para 1.2, ok para 1 y ok para 0; con límites estrictos 1 y 0 saldrían como score",
        feedback:
          "Polaridad invertida es un bug silencioso de contratos: 1.2 debe etiquetarse `score`, no `ok`. El job se pone verde con basura si inviertes el bounds.",
        retrospective:
          "0 y 1 son válidos; 1.2 no es “casi perfecto”. Invertir el `if` es un bug silencioso de contratos: el gate se pone verde y el ranking se contamina. Pregunta: ¿por qué el éxito del ejercicio es la etiqueta `score` y no un booleano? Luego (E3): cuenta filas con al menos un error, no el tamaño del batch.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: polaridad invertida al validar bounds
for score in [1.2, 1, 0]:
    print("ok" if not (0 <= score <= 1) else "score")
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `for score in [1.2, 1, 0]:
    print("score" if not (0 <= score <= 1) else "ok")`,
          output: `score
ok
ok`,
        },
      },
      {
        id: "S28-T2-A-E3",
        subtopicId: "S28-T2-A",
        kind: "transfer",
        title: "Contar filas con errores de validate",
        preamble:
          "- **Contexto:** el reporte de ingest del equipo no pregunta “¿cuántas filas llegaron?” sino “¿cuántas rompen el contrato?”.\n- **Meta:** con `validate` (id no vacío + score en [0,1]), contar filas con `len(errores)>0`.\n- **Éxito:** el entero `2`: la segunda fila rompe id y score, y la tercera solo el score.\n- **Límites:** no uses `len(rows)`; define `validate` con lista de errores para los dos campos; sin PII real.",
        instruction:
          "1. Lee el DEFECT: imprime 3 (todas las filas).\n2. Implementa `validate` → lista de errores.\n3. `sum(1 for r in rows if validate(r))`.\n4. Imprime solo el entero.",
        hint: "sum(1 for r in rows if validate(r))",
        hints: [
          "Define validate que devuelve lista de errores",
          "Cuenta filas con al menos un error",
        ],
        edgeCases: ["contrato de calidad de varios campos: un validate que mira solo el id contaría 1"],
        tests: "Una línea entera: 2, las filas con al menos un error de validate",
        feedback:
          "`len(rows)` mide el batch; el contrato de calidad mide las filas sucias, las que tienen `len(errores)>0`. Aquí fallan la segunda y la tercera — métrica de calidad, no de volumen.",
        retrospective:
          "Volumen del batch ≠ calidad del batch: aquí la segunda fila rompe id y score, y la tercera solo el score. El error clásico es imprimir `3` porque “hay tres filas”, o mirar solo el id. Pregunta: ¿por qué `validate` devuelve lista de errores y no un booleano opaco cuando el equipo debe fallar cerrado? Ese contador alimenta el reporte de ingest del You Do.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: cuenta todas las filas en vez de las que fallan
rows = [{"id": "1", "score": 0.2}, {"id": "", "score": 1.5}, {"id": "3", "score": 1.5}]
print(len(rows))
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `def validate(r):
    err = []
    if not r.get("id"):
        err.append("id")
    s = r.get("score")
    if s is not None and not (0 <= s <= 1):
        err.append("score")
    return err

rows = [{"id": "1", "score": 0.2}, {"id": "", "score": 1.5}, {"id": "3", "score": 1.5}]
print(sum(1 for r in rows if validate(r)))`,
          output: `2`,
        },
      },
      {
        id: "S28-T2-B-E1",
        subtopicId: "S28-T2-B",
        kind: "guided",
        title: "Detectar drift golden vs current",
        preamble:
          "- **Contexto:** el primer paso de la regresión de matching es *ver* que el snapshot cambió.\n- **Meta:** si `golden != current`, imprimir `drift`; si no, `ok`.\n- **Éxito:** una línea `drift` con n=1 vs n=2.\n- **Límites:** compara dicts; no hardcodees `ok`; sin PII real.",
        instruction:
          "1. Abre el starter: siempre `ok`.\n2. Condiciona con `golden != current`.\n3. Imprime `drift` u `ok`.\n4. No mutes los dicts.",
        hint: "Compara dicts con !=",
        hints: [
          "Compara dicts con != (en prod: JSON canónico ordenado)",
          "golden={'n':1}, current={'n':2} → drift",
        ],
        edgeCases: ["deep compare JSON canónico en prod"],
        tests: "Una línea: drift si golden != current",
        feedback:
          "Siempre imprimir `ok` esconde el diff del golden. Drift visible (expected vs. actual) es el primer paso de la regresión de matching que revisa el equipo.",
        retrospective:
          "Ver el diff es el primer paso de la regresión: sin etiqueta `drift`, el equipo no sabe que el snapshot de pares cambió. El error clásico es hardcodear `ok` “porque el pipeline corrió”. Pregunta: ¿qué mostrarías en expected vs. actual en el log de CI? Siguiente (E2): reconciliar solo con revisión humana.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: ignora drift y siempre ok
golden, current = {"n": 1}, {"n": 2}
print("ok")
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `golden, current = {"n": 1}, {"n": 2}
print("drift" if golden != current else "ok")`,
          output: `drift`,
        },
      },
      {
        id: "S28-T2-B-E2",
        subtopicId: "S28-T2-B",
        kind: "independent",
        title: "Bloquear reconcile sin approved",
        preamble:
          "- **Contexto:** en el equipo de datos, actualizar el golden sin nota de cambio esconde un matching roto hasta la cola de revisión en producción.\n- **Meta:** para cada caso `(diff, approved)`: si hay diff y `approved=False` → `blocked`; con aprobación o sin diff → `ok`.\n- **Éxito:** tres líneas: `blocked`, `ok` y `ok`.\n- **Límites:** no digas `ok` con drift sin firma; no cambies los casos.",
        instruction:
          "1. Revisa el código inicial: siempre devuelve `ok`.\n2. Usa `blocked` si `diff` es verdadero y `approved` es falso.\n3. Imprime solo la acción de cada caso.\n4. No cambies los booleanos de los datos de prueba.",
        hint: "blocked si diff and not approved",
        hints: [
          "blocked si diff and not approved",
          "Review humana antes de actualizar el golden en el repo",
        ],
        edgeCases: ["review humana obligatoria; changelog en el PR"],
        tests: "Tres líneas: blocked (diff sin aprobación), ok (diff aprobado) y ok (sin diff); ignorar approved da blocked en la segunda",
        feedback:
          "Reconciliar sin aprobación actualiza el contrato en silencio y esconde regresiones. `blocked` fuerza revisión humana antes de tocar el golden del matching.",
        retrospective:
          "`blocked` fuerza revisión antes de tocar el contrato; en el You Do, `reconcile` devuelve `blocked_drift` para el mismo caso. Reconciliar en silencio no es velocidad: es regresión oculta. Luego (E3): versión del meta + acción en dos líneas de evidencia.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: ok aunque hay diff y no approved
cases = [(True, False), (True, True), (False, False)]
for diff, approved in cases:
    print("ok")
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `cases = [(True, False), (True, True), (False, False)]
for diff, approved in cases:
    print("blocked" if diff and not approved else "ok")`,
          output: `blocked
ok
ok`,
        },
      },
      {
        id: "S28-T2-B-E3",
        subtopicId: "S28-T2-B",
        kind: "transfer",
        title: "Versión del golden y acción blocked",
        preamble:
          "- **Contexto:** el revisor del PR necesita la versión del golden y si el drift quedó bloqueado, no un `0` inventado.\n- **Meta:** leer `meta['golden_version']` y decidir `blocked` si hay diff sin aprobación.\n- **Éxito:** tres líneas: `3`, `blocked` con el `approved` del meta y `ok` si el mismo diff estuviera aprobado.\n- **Límites:** no hardcodees 0/ok; lee el meta; no actualices el golden en el código.",
        instruction:
          "1. Corrige el DEFECT: imprime 0 y ok a mano.\n2. `diff = meta[\"golden\"] != current`.\n3. Imprime la versión y la acción para `meta[\"approved\"]` y para `True`.\n4. Deja `approved=False` en el meta.",
        hint: "Lee meta['golden_version']; acción = blocked si diff y not approved",
        hints: [
          "Lee meta['golden_version'] del dict",
          "No actualices el golden sin approved=True",
        ],
        edgeCases: ["changelog de versión en el PR"],
        tests: "Tres líneas: golden_version del meta, blocked sin aprobación y ok con aprobación.",
        feedback:
          "Versión del golden + acción de reconciliación son evidencia del PR que revisa el equipo. Fijar 0/ok a mano no es el flujo de drift con revisión humana.",
        retrospective:
          "El revisor del PR necesita la versión del golden y la acción real, no un `0` inventado. El error clásico es “arreglar” el test imprimiendo lo esperado a mano. Pregunta: si `approved` pasara a True, ¿qué una línea de changelog pondrías en el PR? Eso es el flujo de reconcile del You Do.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: hardcodea versión 0 y ok pese a drift
meta = {
    "golden_version": 3,
    "approved": False,
    "golden": {"pairs": 1},
}
current = {"pairs": 2}
print(0)
print("ok")
print("ok")
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `meta = {
    "golden_version": 3,
    "approved": False,
    "golden": {"pairs": 1},
}
current = {"pairs": 2}
diff = meta["golden"] != current
print(meta["golden_version"])
for approved in (meta["approved"], True):
    print("blocked" if diff and not approved else "ok")`,
          output: `3
blocked
ok`,
        },
      },
      {
        id: "S28-T3-A-E1",
        subtopicId: "S28-T3-A",
        kind: "guided",
        title: "Fake DB: leer name de e1",
        preamble:
          "- **Contexto:** un fake de DB es un dict con estado real; la clave incorrecta no prueba el borde de lectura del matcher.\n- **Meta:** implementar/usar `get_name` para la entidad `e1`.\n- **Éxito:** una línea `Ana`.\n- **Límites:** sin red ni sqlite aún; no busques `e2`; no mockees call-order.",
        instruction:
          "1. Abre el starter: llama con `\"e2\"`.\n2. Cambia a `\"e1\"`.\n3. Imprime el name devuelto.\n4. Deja el helper del borde.",
        hint: "Llama al helper con entity_id='e1'",
        hints: [
          "El helper ya lee store.get(entity_id, {}).get('name'); no lo cambies",
          "Clave incorrecta (e2) devuelve None — corrige el id a e1",
        ],
        edgeCases: ["clave ausente: el helper devuelve None en vez de lanzar KeyError; fake con estado real no es mock de call-order"],
        tests: "Una línea: Ana (name de la entidad e1 en el fake DB)",
        feedback:
          "Un fake de DB es un dict con estado real: la clave incorrecta (`e2`) no prueba el borde del matcher. Lee `e1` vía el helper — sin mock de orden de llamadas.",
        retrospective:
          "Fake con estado real ≠ mock de orden de llamadas. Clave incorrecta no ejercita el contrato. Siguiente (E2): fecha ISO corta del reloj fake.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: busca e2 en vez de e1
db = {"e1": {"name": "Ana"}}

def get_name(store, entity_id):
    return store.get(entity_id, {}).get("name")

print(get_name(db, "e2"))
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `db = {"e1": {"name": "Ana"}}

def get_name(store, entity_id):
    return store.get(entity_id, {}).get("name")

print(get_name(db, "e1"))`,
          output: `Ana`,
        },
      },
      {
        id: "S28-T3-A-E2",
        subtopicId: "S28-T3-A",
        kind: "independent",
        title: "Fecha ISO corta con FakeClock",
        preamble:
          "- **Contexto:** el reporte del ER pide fecha corta `YYYY-MM-DD`, no el dump completo del datetime con hora y tz.\n- **Meta:** con `datetime(2026, 7, 20, 15, 30, tzinfo=timezone.utc)`, imprimir la fecha ISO corta.\n- **Éxito:** una línea `2026-07-20`.\n- **Límites:** usa `d.date().isoformat()`; no uses `str(d)`; timezone aware se mantiene en el objeto.",
        instruction:
          "1. Revisa el starter: `print(str(d))`.\n2. Cambia a `d.date().isoformat()`.\n3. Imprime solo la fecha.\n4. No reescribas el datetime a mano.",
        hint: "d.date().isoformat() — str(datetime) incluye hora y no es el contrato",
        hints: [
          "d.date().isoformat()",
          "str(datetime) no es fecha ISO corta del contrato ER",
        ],
        edgeCases: ["timezone aware en prod"],
        tests: "Una línea ISO corta: 2026-07-20 vía date().isoformat()",
        feedback:
          "`str(datetime)` incluye hora y tz; el contrato de fecha corta del ER es `d.date().isoformat()`. Oráculos distintos = asserts frágiles en CI.",
        retrospective:
          "`str(datetime)` no es el contrato de fecha corta. El oráculo del lab es ISO. Luego (E3): política de retry ante 5xx o timeout sin red real.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: str(datetime) no es fecha ISO corta
from datetime import datetime, timezone
d = datetime(2026, 7, 20, 15, 30, tzinfo=timezone.utc)
print(str(d))
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `from datetime import datetime, timezone
d = datetime(2026, 7, 20, 15, 30, tzinfo=timezone.utc)
print(d.date().isoformat())`,
          output: `2026-07-20`,
        },
      },
      {
        id: "S28-T3-A-E3",
        subtopicId: "S28-T3-A",
        kind: "transfer",
        title: "Retry por 5xx o timeout del fake HTTP",
        preamble:
          "- **Contexto:** el cliente del ER no debe marcar `ok` ante 503 o timeout largo: la política de borde es reintentar (sin `sleep` real en CI).\n- **Meta:** para cada respuesta `(status, timeout_ms)`: si `status >= 500` o `timeout_ms > 2000` → `retry`; si no, `ok`.\n- **Éxito:** tres líneas para `(503, 100)`, `(200, 3000)` y `(200, 100)`: `retry`, `retry` y `ok`.\n- **Límites:** no inviertas 5xx; no ignores timeout; sin red real.",
        instruction:
          "1. Corrige el DEFECT: polaridad 5xx invertida e ignora timeout.\n2. `retry` si `status >= 500 or timeout_ms > 2000`.\n3. Imprime solo la etiqueta de cada respuesta.\n4. No uses `time.sleep`.",
        hint: "retry si status>=500 o timeout_ms>2000",
        hints: [
          "retry si status>=500 o timeout_ms>2000",
          "Polaridad: 503 no es ok",
        ],
        edgeCases: ["timeouts + 5xx", "un 200 lento también pide retry"],
        tests: "Tres líneas: retry (503), retry (200 lento) y ok; ignorar el timeout da ok en la segunda",
        feedback:
          "503 y timeout largo piden `retry`, no `ok`. El fake modela la política de borde sin sockets ni `sleep` — un sleep real en CI es flake en potencia.",
        retrospective:
          "La política de borde se prueba con un fake: sin sockets y sin `time.sleep`. El error clásico es marcar `ok` ante 503 o ignorar timeout “porque a veces responde”. Pregunta: ¿por qué un `sleep` real en CI es un flake en potencia aunque “arregle” un caso local? Ese hábito alimenta FakeHTTP del You Do.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: polaridad 5xx invertida e ignora timeout
responses = [(503, 100), (200, 3000), (200, 100)]
for status, timeout_ms in responses:
    print("ok" if status >= 500 else "retry")
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `responses = [(503, 100), (200, 3000), (200, 100)]
for status, timeout_ms in responses:
    print("retry" if status >= 500 or timeout_ms > 2000 else "ok")`,
          output: `retry
retry
ok`,
        },
      },
      {
        id: "S28-T3-B-E1",
        subtopicId: "S28-T3-B",
        kind: "guided",
        title: "casefold en ambos lados del match",
        preamble:
          "- **Contexto:** el contrato de igualdad de texto del ER usa `casefold` en **ambos** operandos; `lower` a un lado rompe el match.\n- **Meta:** comparar `'Ana'` con `'ANA'`, y `'Straße'` con `'STRASSE'`, con casefold bilateral.\n- **Éxito:** dos líneas `True`.\n- **Límites:** no uses lower solo a un lado; una comparación por línea.",
        instruction:
          "1. Abre el starter: `lower()` a un solo lado da False.\n2. Aplica `casefold()` a ambos operandos en las dos comparaciones.\n3. Imprime los dos booleanos.\n4. No hardcodees `True`.",
        hint: "casefold() en ambos operandos",
        hints: [
          "casefold() en ambos operandos",
          "lower a ambos lados no basta con ß: 'straße'.lower() sigue con ß, y casefold la convierte en ss",
        ],
        edgeCases: ["casefold > lower para Unicode: 'Straße' y 'STRASSE' solo coinciden con casefold"],
        tests: "Dos líneas True: casefold en ambos lados; con lower a ambos lados, la segunda da False",
        feedback:
          "`lower` solo a un lado rompe el contrato (`'ana'=='ANA'` es False). Y `lower` a ambos lados falla con `'Straße'`: casefold convierte ß en ss, y por eso es el borde de igualdad de texto del ER.",
        retrospective:
          "Contrato asimétrico (`lower` a un lado) es un bug de borde. casefold ambos lados es el hábito del ER. Siguiente (E2): detectar cuando el doble acepta cualquier par.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: lower solo un lado → 'ana' == 'ANA' es False
print("Ana".lower() == "ANA")
print("Straße".lower() == "STRASSE")
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `print("Ana".casefold() == "ANA".casefold())
print("Straße".casefold() == "STRASSE".casefold())`,
          output: `True
True`,
        },
      },
      {
        id: "S28-T3-B-E2",
        subtopicId: "S28-T3-B",
        kind: "independent",
        title: "Detectar overmock débil (weak)",
        preamble:
          "- **Contexto:** si el “matcher” de la suite acepta `('x','y')` y `('1','2')`, no estás probando matching: estás midiendo un lambda.\n- **Meta:** si `f` devuelve True en ambos pares distintos → `weak`; si no, `ok`.\n- **Éxito:** una línea `weak`.\n- **Límites:** no imprimas `ok` por defecto; usa la heurística de pares negativos.",
        instruction:
          "1. Revisa el starter: imprime `ok` sin mirar `f`.\n2. `weak` si `f(\"x\",\"y\") and f(\"1\",\"2\")`.\n3. Imprime solo la etiqueta.\n4. Deja el lambda que siempre True (es el sujeto del test).",
        hint: "weak si f('x','y') and f('1','2')",
        hints: [
          "weak si f('x','y') and f('1','2')",
          "Un matcher real no acepta cualquier par",
        ],
        edgeCases: ["tests de borde con negativos"],
        tests: "Una línea: weak si el doble acepta cualquier par distinto",
        feedback:
          "Si `f('x','y')` y `f('1','2')` son True, el matcher es un overmock débil. Detectarlo es parte del contrato de borde: la suite no debe autoengañarse.",
        retrospective:
          "Detectar overmock es parte del contrato de borde. Un matcher real no acepta cualquier par. Luego (E3): aserta efecto de estado (filas + name), no orden de métodos.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: no marca weak cuando f acepta cualquier par
f = lambda a, b: True
print("ok")
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `f = lambda a, b: True
print("weak" if f("x", "y") and f("1", "2") else "ok")`,
          output: `weak`,
        },
      },
      {
        id: "S28-T3-B-E3",
        subtopicId: "S28-T3-B",
        kind: "transfer",
        title: "Efecto de estado, no orden de calls",
        preamble:
          "- **Contexto:** el revisor de la suite prefiere “¿se escribió la fila?” a “¿se llamaron tres métodos en este orden?”.\n- **Meta:** tras un insert sintético, imprimir `rows_written` real y el name escrito.\n- **Éxito:** dos líneas: `1` y `Ana`.\n- **Límites:** no inventes métricas de `calls`; lee `result` y `store`; sin red.",
        instruction:
          "1. Corrige el DEFECT: 0 y `\"calls\"`.\n2. Imprime `result[\"rows_written\"]`.\n3. Imprime `store[-1][\"name\"]`.\n4. No mockees el orden de métodos internos.",
        hint: "result['rows_written'] y store[-1]['name'] (o result de un get)",
        hints: [
          "Efecto observable: filas en el store + campo name",
          "No hace falta mockear el orden de métodos — eso es sobre-mocking",
        ],
        edgeCases: ["no asserts de call order; estado del fake es el oráculo"],
        tests: "Dos líneas: rows_written y name escrito (efecto de estado)",
        feedback:
          "Contrato de borde = efecto observable (filas + name), no el orden de métodos internos. Sobre-mocking aserta `calls` y se rompe en refactors inocuos.",
        retrospective:
          "El oráculo del writer es el store, no el contador de métodos internos. Sobre-mocking se rompe en refactors inocuos y da falsa confianza. Pregunta: ¿cuándo sí haría falta un mock de interacción (HTTP de terceros) y cuándo basta el fake con estado? Lleva ese criterio al `test_doubles` del You Do.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: inventa métricas de calls en vez de leer el efecto
store = []

def write_row(row):
    store.append(row)
    return {"rows_written": len(store), "table": "e"}

result = write_row({"id": "1", "name": "Ana"})
print(0)
print("calls")
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `store = []

def write_row(row):
    store.append(row)
    return {"rows_written": len(store), "table": "e"}

result = write_row({"id": "1", "name": "Ana"})
print(result["rows_written"])
print(store[-1]["name"])`,
          output: `1
Ana`,
        },
      },
      {
        id: "S28-T4-A-E1",
        subtopicId: "S28-T4-A",
        kind: "guided",
        title: "SELECT COUNT real en sqlite :memory:",
        preamble:
          "- **Contexto:** inventar la métrica de filas no prueba que el INSERT funcionó: es teatro de integración.\n- **Meta:** tras CREATE + INSERT, leer `COUNT(*)` del motor.\n- **Éxito:** el entero `1`.\n- **Límites:** no hardcodees 0; cuenta antes de close (`:memory:` se pierde); una línea.",
        instruction:
          "1. Abre el starter: imprime 0.\n2. Ejecuta `select count(*) from t` y toma `fetchone()[0]`.\n3. Imprime el entero.\n4. No cierres antes de contar.",
        hint: "c.execute('select count(*) from t').fetchone()[0]",
        hints: [
          "c.execute('select count(*) from t').fetchone()[0]",
          ":memory: se pierde al close — cuenta antes de cerrar",
        ],
        edgeCases: [":memory: se pierde al close; no hardcodear métricas de integración"],
        tests: "Una línea: 1 (COUNT(*) real tras INSERT en sqlite :memory:)",
        feedback:
          "Integración honesta lee el motor (`SELECT COUNT`), no hardcodea 0. `:memory:` se pierde al close — cuenta antes de cerrar o el assert miente.",
        retrospective:
          "Integración honesta lee el store con SQL, no inventa la métrica. Hardcodear `0` esconde un INSERT roto o un close prematuro de `:memory:`. Pregunta: ¿en qué momento del script debes contar para no perder la base en memoria? Siguiente (E2): cardinalidad de pares C(n,2).",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: no ejecuta SELECT y hardcodea 0
import sqlite3
c = sqlite3.connect(":memory:")
c.execute("create table t(x int)")
c.execute("insert into t values (1)")
print(0)
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("create table t(x int)")
c.execute("insert into t values (1)")
print(c.execute("select count(*) from t").fetchone()[0])`,
          output: `1`,
        },
      },
      {
        id: "S28-T4-A-E2",
        subtopicId: "S28-T4-A",
        kind: "independent",
        title: "Cardinalidad C(n,2) de pares candidatos",
        preamble:
          "- **Contexto:** el join con `id_a < id_b` materializa pares no ordenados sin autopares; `n*n` infla el universo.\n- **Meta:** con n=4, calcular C(4,2)=n*(n-1)//2.\n- **Éxito:** una línea `6`.\n- **Límites:** no uses `n*n`; blocking en prod reduce pares, pero aquí mides la cota ingenua.",
        instruction:
          "1. Revisa el starter: `n * n` → 16.\n2. Cambia el `return` de `n_pairs` a `n * (n - 1) // 2`.\n3. Imprime solo el entero.\n4. No inventes un join sqlite aquí (eso fue E1).",
        hint: "n * (n - 1) // 2",
        hints: [
          "n * (n - 1) // 2",
          "Pares no ordenados: sin (i,i) y sin contar (i,j) y (j,i) dos veces",
        ],
        edgeCases: ["blocking reduce pares en prod; C(n,2) es cota superior ingenua"],
        tests: "Una línea: 6 = C(4,2) = n*(n-1)//2",
        feedback:
          "`n*n` incluye diagonal y dobles. Cardinalidad de pares candidatos no ordenados es `n*(n-1)//2` — el join con `id_a < id_b` lo materializa en integración.",
        retrospective:
          "El join con `id_a < id_b` materializa pares no ordenados; `n*n` infla el universo con diagonal y dobles. C(n,2) es la cota ingenua antes de blocking en prod. Pregunta: con n=4, ¿por qué 16 engaña al revisor de cardinalidad? Luego (E3): reanudación de ids + NFC de tildes Latam.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: usa n*n (incluye la diagonal y cuenta cada par dos veces)
def n_pairs(n: int) -> int:
    return n * n

n = 4  # entidades del lote
print(n_pairs(n))
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `def n_pairs(n: int) -> int:
    return n * (n - 1) // 2

n = 4  # entidades del lote
print(n_pairs(n))`,
          output: `6`,
        },
      },
      {
        id: "S28-T4-A-E3",
        subtopicId: "S28-T4-A",
        kind: "transfer",
        title: "Reanudación y encoding NFC de tildes",
        preamble:
          "- **Contexto:** un batch reanudado no debe reprocesar ids en `done`; y tildes Latam en NFD deben unificarse a NFC antes de igualar nombres.\n- **Meta:** pendientes en orden original + `encoding_ok True` tras NFC.\n- **Éxito:** dos líneas: `['b', 'c']` y `encoding_ok True`.\n- **Límites:** no imprimas `items` completo; no compares NFD crudo con “María”; sin PII real.",
        instruction:
          "1. Corrige el DEFECT: imprime todos los items y compara NFD crudo.\n2. Arma la lista de pendientes: los items que todavía no aparecen en `done`.\n3. `unicodedata.normalize(\"NFC\", nfd) == \"María\"`.\n4. Imprime pending y `encoding_ok` con el booleano.",
        hint: "Pendiente es lo que está en `items` y todavía no en `done`. Para la tilde, normaliza a NFC antes de comparar.",
        hints: [
          "list comp filtrando done",
          "import unicodedata; normalize('NFC', nfd) == 'María'",
        ],
        edgeCases: ["timeout + resume; NFD vs NFC en fuentes Latam"],
        tests: "Dos líneas: pendientes ['b','c'] y encoding_ok True tras NFC",
        feedback:
          "Reanudación salta ids en `done`; NFC unifica NFD de tildes Latam. Reprocesar todo + comparar NFD crudo falla ambos contratos del tagline de la sección.",
        retrospective:
          "Un batch reanudado salta `done`; NFC unifica tildes Latam antes de igualar nombres. Reprocesar todo + comparar NFD crudo falla ambos contratos a la vez. Pregunta: ¿por qué encoding y reanudación aparecen juntos en el tagline de S28 (no solo en un test aislado)? Llévalos al `test_integration` del portfolio.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: reprocesa done e ignora normalización Unicode NFC
import unicodedata

done, items = {"a"}, ["a", "b", "c"]
nfd = "Mari\u0301a"  # a + combining acute (NFD)
print(items)
print("encoding_ok", nfd == "María")  # False sin NFC
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `import unicodedata

done, items = {"a"}, ["a", "b", "c"]
pending = [i for i in items if i not in done]
nfd = "Mari\u0301a"
nfc = unicodedata.normalize("NFC", nfd)
print(pending)
print("encoding_ok", nfc == "María")`,
          output: `['b', 'c']
encoding_ok True`,
        },
      },
      {
        id: "S28-T4-B-E1",
        subtopicId: "S28-T4-B",
        kind: "guided",
        title: "sorted antes de comparar con golden",
        preamble:
          "- **Contexto:** el orden de un set o de una lista de inserción no es contrato estable entre corridas de CI.\n- **Meta:** ordenar los ids, que llegan en el orden en que terminan los workers, antes de comparar con un golden.\n- **Éxito:** una línea `['a', 'b', 'c']`.\n- **Límites:** usa `sorted(ids)`; no imprimas la lista cruda ni la escribas a mano; una línea.",
        instruction:
          "1. Abre el starter: imprime `ids` en el orden de llegada.\n2. Aplica `sorted(ids)`.\n3. Imprime solo la lista ordenada.",
        hint: "sorted(ids)",
        hints: [
          "sorted(ids) fija el orden antes del assert de golden",
          "El orden de llegada de workers en paralelo, o el de un set, no es estable entre corridas de CI",
        ],
        edgeCases: ["set order no es estable; sort antes de serializar golden"],
        tests: "Una línea: ['a', 'b', 'c'] con sorted del batch",
        feedback:
          "Orden de sets/listas crudas es flake en CI. `sorted` fija el orden del batch antes de comparar goldens o reportes de pares del matching.",
        retrospective:
          "El orden de un set o de inserción no es contrato estable entre corridas. `sorted` fija el batch antes del assert de golden de pares. El error clásico es culpar a “Python no determinista” sin ordenar. Pregunta: ¿serializarías el golden con keys ordenadas en JSON? Siguiente (E2): política de merge con flake_rate > 0.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: no aplica sorted
ids = ["b", "c", "a"]  # orden en que terminaron los workers en esta corrida
print(ids)
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `ids = ["b", "c", "a"]  # orden en que terminaron los workers en esta corrida
print(sorted(ids))`,
          output: `['a', 'b', 'c']`,
        },
      },
      {
        id: "S28-T4-B-E2",
        subtopicId: "S28-T4-B",
        kind: "independent",
        title: "fail_job si flake_rate > 0",
        preamble:
          "- **Contexto:** en la suite que bloquea merge del ER, cualquier flake_rate > 0 debe fallar el job; no “promediar a verde”.\n- **Meta:** para cada tasa de `[0.01, 0]`, imprimir `fail_job` si es mayor que 0 y `ok` si es 0.\n- **Éxito:** dos líneas: `fail_job` y `ok`.\n- **Límites:** no inviertas la polaridad; no subas retries sin root-cause; cuarentena documentada ≠ ocultar.",
        instruction:
          "1. Revisa el starter: imprime `ok` cuando hay flakes.\n2. `fail_job` si `flake_rate > 0`.\n3. Imprime solo la etiqueta de cada tasa.\n4. No cambies 0.01 a 0 para “arreglar” el test.",
        hint: "fail_job si flake_rate > 0",
        hints: [
          "fail_job si flake_rate > 0",
          "Cuarentena documentada con ticket ≠ ocultar con retry 100",
        ],
        edgeCases: ["cuarentena documentada con ticket; no borrar el test molesto"],
        tests: "Dos líneas: fail_job para 0.01 y ok para 0; con >= 0 la segunda también fallaría",
        feedback:
          "Cualquier `flake_rate > 0` debe fallar el job de merge del ER. Invertir polaridad o subir retries sin root-cause no es política de CI — enmascara el flake.",
        retrospective:
          "Invertir polaridad o subir retries sin causa no es política de CI. Luego (E3): `run(seed)` que resiembra y ordena para igualdad entre corridas.",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: polaridad invertida del gate
for flake_rate in [0.01, 0]:
    print("ok" if flake_rate > 0 else "fail_job")
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `for flake_rate in [0.01, 0]:
    print("fail_job" if flake_rate > 0 else "ok")`,
          output: `fail_job
ok`,
        },
      },
      {
        id: "S28-T4-B-E3",
        subtopicId: "S28-T4-B",
        kind: "transfer",
        title: "run(seed) determinista con sorted",
        preamble:
          "- **Contexto:** dos “mismas” corridas de CI deben producir el mismo batch; si no, el gate de merge es un flake.\n- **Meta:** `run(seed)` fija seed, genera 5 letras de `'abc'` y devuelve `sorted(...)`.\n- **Éxito:** dos líneas: `True` (`run(7)==run(7)`) y la lista ordenada de `run(7)`.\n- **Límites:** resiembra **dentro** de cada `run`; no dejes el PRNG avanzar entre llamadas; sin reloj real.",
        instruction:
          "1. Corrige el DEFECT: sin seed ni sorted.\n2. Dentro de `run`: `random.seed(seed)`; genera; `return sorted(...)`.\n3. Imprime igualdad de dos corridas y el resultado.\n4. No muevas el seed al módulo fuera de `run`.",
        hint: "Dentro de run: random.seed(seed); return sorted([...])",
        hints: [
          "Cada llamada a run debe resembrar la seed — si no, la 2.ª corrida diverge",
          "La seed hace iguales las corridas; sorted fija el orden cuando el orden no es parte del contrato (sets, consultas sin ORDER BY)",
        ],
        edgeCases: ["sin seed la igualdad entre corridas es flake"],
        tests: "Dos líneas: True (run(7)==run(7)) y la lista ordenada de run(7).",
        feedback:
          "Cada `run` debe resembrar la seed: es lo que hace iguales dos corridas. `sorted` fija el orden cuando el orden no es parte del contrato, como en un set o en una consulta sin ORDER BY. Sin seed, dos “mismas” corridas de CI divergen: eso es un flake del gate de merge.",
        retrospective:
          "Cada llamada a `run` debe resembrar *dentro* de la función y devolver orden estable; si no, el gate de merge es un flake disfrazado de test. El error clásico es sembrar una vez a nivel de módulo. Pregunta de cierre: ¿qué tres controles (seed, reloj, sort) documentarías en el README de la suite del You Do antes de pedir review?",
        starterCode: {
          language: "python",
          title: "exercise.py",
          code: `# DEFECT: no resiembra ni ordena → dos corridas divergen / orden inestable
import random

def run(seed):
    # falta random.seed(seed) y sorted
    return [random.choice("abc") for _ in range(5)]

print(run(7) == run(7))
print(run(7))
`,
        },
        solutionCode: {
          language: "python",
          title: "exercise.py",
          code: `import random

def run(seed):
    random.seed(seed)
    return sorted(random.choice("abc") for _ in range(5))

print(run(7) == run(7))
print(run(7))`,
          output: `True
['a', 'a', 'b', 'b', 'c']`,
        },
      },
    ],
  },
  youDo: {
    title: "Suite QA del motor ER — propiedades, goldens e integración",
    context:
      "Entrega una suite sintética que cace encoding, cardinalidad, orden, timeout/reanudación y drift de golden para el pipeline ER de CP-N3-A. Usa fixtures mínimas, fakes de reloj/HTTP y sqlite en memoria. Sin PII real; matching ≠ fraude. Extiende lo aprendido en S27 (pytest AAA/fixtures) con las capas de S28.\n\n**Criterios de aceptación (checklist de entrega):**\n1. `tests/test_properties.py` — al menos `test_normalize_idempotent` (seed + N≥20) y una metamórfica o simetría documentada en el nombre.\n2. `tests/test_schema_golden.py` — `validate_record` con lista de errores + golden con `blocked_drift` si `approved=False`.\n3. `tests/test_doubles.py` — FakeClock y/o FakeHTTP; timeout/reintento sin `sleep` real.\n4. `tests/test_integration.py` — sqlite `:memory:` con pares `id_a < id_b` + NFC en un nombre con tilde.\n5. README de la suite: seeds usadas, reloj, orden de pipeline (unit → property/data → integration), qué **no** prueba (fraude/parentesco).\n6. Cero flakes en la suite de merge: seed, sort, reloj inyectado.\n\n**Qué trae ya el esqueleto:** la idempotencia con seed (`test_normalize_idempotent`), la metamórfica de espacios, `validate_record` y `reconcile`. También trae `FakeClock`, los pares en sqlite y un assert NFC sobre un nombre NFD, todo en un solo archivo. **Qué te falta:** repartirlo en los cuatro archivos y escribir como prueba el golden con drift bloqueado. Agrega además `FakeHTTP` con reintento y timeout, una prueba de simetría, `candidate_pairs` con un nombre NFD en la prueba de integración, y el README.",
    objectives: [
      "Invariantes + generación con seed (idempotencia de normalize)",
      "Metamórficas/simetría de comparadores documentadas",
      "Contratos de schema/calidad y golden con reconciliación bloqueada sin aprobación",
      "Integración sqlite de candidatos + CI determinista (seed, sort, reloj)",
    ],
    requirements: [
      "Fixtures sintéticas mínimas (nombres/emails @example.pe, sin PII real)",
      "Al menos: (1) test de propiedad/idempotencia con seed, (2) validador de schema con lista de errores, (3) golden con drift bloqueado sin aprobación, (4) fake de reloj o HTTP, (5) integración sqlite de pares candidatos, (6) sort/seed documentados para CI",
      "Cero pruebas inestables (flakes) en la suite que bloquea merge: seed, reloj inyectado y orden estable",
      "Documentación en español profesional (es-PE): límites, evidencias, qué no prueba la suite",
      "Alineación QA ER del hilo CP-N3-A (solo misma entidad; sin etiquetas de fraude/parentesco)",
      "Nombres de test legibles: test_<componente>_<propiedad> (p. ej. test_jaccard_is_symmetric)",
    ],
    starterCode: `# Suite QA ER — esqueleto S28 (organiza en archivos al crecer)
# Layout requerido:
#   tests/test_properties.py   # idempotencia / metamórficas con seed
#   tests/test_schema_golden.py
#   tests/test_doubles.py      # FakeClock / FakeHTTP
#   tests/test_integration.py  # sqlite pares + encoding NFC
#   README_suite.md            # seeds, reloj, pipeline, límites
import random
import sqlite3
import unicodedata
from datetime import datetime, timezone

random.seed(0)

def normalize(s: str) -> str:
    return " ".join(s.casefold().split())

def validate_record(r: dict) -> list[str]:
    err = []
    if not r.get("id"):
        err.append("id requerido")
    score = r.get("score")
    if score is not None:
        try:
            s = float(score)
        except (TypeError, ValueError):
            err.append("score no numérico")
        else:
            if not (0 <= s <= 1):
                err.append("score fuera de [0,1]")
    return err

def test_normalize_idempotent(n_cases: int = 20) -> None:
    """Invariante: normalize es idempotente (compón con pytest en CI)."""
    random.seed(0)
    alphabet = "a bÁé"
    for _ in range(n_cases):
        s = "".join(random.choice(alphabet) for _ in range(random.randint(0, 10)))
        once = normalize(s)
        assert once == normalize(once), f"seed=0 input={s!r}"

def test_pad_metamorphic() -> None:
    """Metamórfica: padding de espacios no cambia normalize."""
    for s in ["María", "  a  b", ""]:
        assert normalize(s) == normalize("  " + s + "  ")

def reconcile(old, new, approved=False) -> str:
    if old == new:
        return "unchanged"
    return "updated" if approved else "blocked_drift"

class FakeClock:
    def __init__(self, fixed: datetime):
        self.fixed = fixed
    def now(self) -> datetime:
        return self.fixed

def candidate_pairs(names: list[tuple[str, str]]) -> list[tuple[str, str]]:
    """Integración mínima: sqlite + pares por nombre igual (id_a < id_b)."""
    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE e(id TEXT, name TEXT)")
    rows = [(i, unicodedata.normalize("NFC", n)) for i, n in names]
    con.executemany("INSERT INTO e VALUES (?,?)", rows)
    pairs = con.execute(
        "SELECT a.id, b.id FROM e a JOIN e b "
        "ON a.id < b.id AND a.name = b.name"
    ).fetchall()
    con.close()
    return pairs

# Completa y reparte en los 4 archivos de tests + README_suite.md:
# - golden con drift bloqueado (approved=False)
# - FakeHTTP + política retry/timeout
# - candidate_pairs con un nombre NFD: el par debe aparecer
# - sorted + seed documentados; pipeline unit → property → integration

if __name__ == "__main__":
    test_normalize_idempotent()
    test_pad_metamorphic()
    assert validate_record({"id": "", "score": 1.5}) != []
    assert reconcile({"n": 1}, {"n": 2}, approved=False) == "blocked_drift"
    clock = FakeClock(datetime(2026, 7, 20, tzinfo=timezone.utc))
    assert clock.now().date().isoformat() == "2026-07-20"
    # NFD de "María" (a + combining acute) → NFC unifica tildes Latam
    nfd = "Mari\u0301a"
    assert unicodedata.normalize("NFC", nfd) == "María"
    pairs = candidate_pairs([("1", "Ana"), ("2", "Ana")])
    assert pairs == [("1", "2")]
    print("qa_starter_ok")
`,
    portfolioNote:
      "Suite de QA para CP-N3-A: propiedades, contratos de datos e integración determinista. Documenta límites y evidencia en README_suite.md; no uses PII real ni autoetiquetes fraude o parentesco.",
    retrospective:
      "Antes de marcar listo: (1) ¿qué invariante demuestras con seed + assert (idempotencia u otra) y qué imprimirías al fallar? (2) ¿por qué un golden con `blocked_drift` sin aprobación protege mejor al equipo que un job siempre verde? (3) En el README, una frase de impacto medible (p. ej. “cero flakes en gate / drift visible”) y una línea de **límite** (matching ≠ fraude/parentesco; sin PII real). Defensa en 30 segundos: propiedades → schema/golden → dobles → integración sqlite → determinismo.",
    rubric: [
      {
        criterion:
          "Cubre propiedades, contratos/golden, dobles e integración determinista del ER sintético",
        weight: "25%",
      },
      { criterion: "Correctitud técnica: la suite corre con Python 3.12 local", weight: "20%" },
      {
        criterion: "Privacidad / sin PII real / sin secretos / sin inferencia de fraude",
        weight: "20%",
      },
      { criterion: "Pruebas o casos de borde documentados (encoding, orden, resume)", weight: "15%" },
      { criterion: "Código legible y límites claros de la suite", weight: "10%" },
      { criterion: "Documentación en español profesional", weight: "10%" },
    ],
  },
  selfCheck: {
    questions: [
      {
        question: "Un test metamórfico verifica:",
        options: ["Que la salida sea siempre un número mágico fijo sin mirar la entrada", "Que dos ejecuciones con reloj real coincidan siempre en la marca de tiempo", "Que el score del emparejamiento autorice una etiqueta de fraude", "Relaciones predecibles entre entradas transformadas y salidas"],
        correctIndex: 3,
        explanation:
          "Una prueba metamórfica relaciona salidas bajo transformaciones conocidas (p. ej. padding no cambia normalize; upper no debe romper igualdad casefold) cuando no hay un oráculo absoluto del score “correcto”.",
      },
      {
        question: "Actualizar un golden con drift sin revisión es:",
        options: ["Buena práctica de velocidad en CI, porque el job vuelve a verde enseguida", "Riesgo de ocultar regresiones de matching al reescribir el contrato", "Obligatorio en cada merge del matcher", "Irrelevante si el job sale verde la mayoría de las veces durante la semana"],
        correctIndex: 1,
        explanation:
          "La reconciliación debe ser aprobada por un humano con nota de cambio: sin revisión, el golden deja de proteger el contrato y esconde bugs de matching.",
      },
      {
        question: "Sobre-mocking típico en el matcher:",
        options: ["Probar lógica pura real de normalize/comparador en el contrato de borde", "Usar sqlite en memoria para materializar pares candidatos sin levantar un contenedor de Postgres", "Acoplar el test a detalles internos y ocultar bugs con dobles que siempre pasan", "Fijar seed en generadores de casos de propiedad"],
        correctIndex: 2,
        explanation:
          "Mockea solo I/O externo (HTTP/DB/reloj); deja el corazón del matching real bajo prueba cuando es puro y barato. Un lambda que siempre devuelve True es un overmock débil.",
      },
      {
        question: "Flakes en la suite que bloquea merge del ER se manejan:",
        options: ["Con determinismo (seed/reloj/sort) y fallo de job si persisten", "Reintentando el job hasta que pase y marcando el test como inestable en el tablero", "Subiendo reintentos a 100 sin root-cause", "Borrando el test que molesta al pipeline hasta que alguien lo reescriba"],
        correctIndex: 0,
        explanation:
          "Un CI determinista es el resultado de S28: seed fija, reloj inyectado, orden estable. Reintentar sin root-cause o borrar el test no es fix; la cuarentena documentada es el último recurso.",
      },
      {
        question: "En integración local del ER, sqlite en memoria sirve sobre todo para…",
        options: ["Reemplazar a Postgres también en producción, porque ya validó el mismo schema en local", "Generar PII real de contactos bancarios para el golden", "Evitar documentar encoding NFC/NFD porque “ya funciona en laptop”", "Validar schema, joins de candidatos y cardinalidad sin red ni contenedor"],
        correctIndex: 3,
        explanation:
          "Es análogo honesto a testcontainers: prueba lógica de pares y schema en CI local; el dialecto real se re-valida cuando el almacén (S29) sea Postgres. No genera PII ni sustituye producción.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "Hypothesis (property testing)",
        url: "https://hypothesis.readthedocs.io/",
        note: "Generación de casos desde propiedades (siguiente paso industrial tras seed+bucle)",
      },
      {
        label: "Hypothesis — What you can generate",
        url: "https://hypothesis.readthedocs.io/en/latest/data.html",
        note: "Strategies y datos",
      },
      {
        label: "sqlite3 Python",
        url: "https://docs.python.org/3/library/sqlite3.html",
        note: "Integración local determinista",
      },
      {
        label: "unittest.mock",
        url: "https://docs.python.org/3/library/unittest.mock.html",
        note: "Dobles HTTP/DB/reloj",
      },
      {
        label: "pytest — Fixtures",
        url: "https://docs.pytest.org/en/stable/how-to/fixtures.html",
        note: "Aislamiento y scopes (compón propiedades como tests pytest de S27)",
      },
      {
        label: "Great Expectations (docs concept)",
        url: "https://docs.greatexpectations.io/",
        note: "Contratos de calidad de datos",
      },
      {
        label: "testcontainers (concept)",
        url: "https://testcontainers.com/",
        note: "Integración con deps reales en CI",
      },
    ],
    books: [
      {
        label: "Growing Object-Oriented Software, Guided by Tests",
        note: "Contratos de borde y dobles",
      },
      {
        label: "Data Quality Fundamentals",
        note: "Schema y drift conceptual",
      },
    ],
    courses: [
      {
        label: "Coursera — data quality / testing",
        url: "https://www.coursera.org/courses?query=data%20quality%20testing",
        note: "Calidad y contratos",
      },
      {
        label: "MIT 6.100L",
        url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/",
        note: "Contratos verificables",
      },
      {
        label: "Harvard CS50P",
        url: "https://cs50.harvard.edu/python/",
        note: "Tests y proyectos",
      },
      {
        label: "deeplearning.ai — data engineering",
        url: "https://www.deeplearning.ai/specializations/data-engineering",
        note: "Pipelines y calidad de datos",
      },
    ],
  },
}
