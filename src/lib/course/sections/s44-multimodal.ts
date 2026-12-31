/**
 * S44 — CI/CD y seguridad de la cadena de suministro
 *
 * The filename and the exported id ("multimodal") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section44: CourseSection = {
  id: "multimodal",
  index: 44,
  title: "CI/CD y seguridad de la cadena de suministro",
  shortTitle: "CI/CD supply chain",
  tagline: "un pipeline que se detiene ante una dependencia insegura o un test crítico en rojo, publica un artefacto verificable y demuestra que puede volver a la versión anterior",
  estimatedHours: 9,
  level: "Producción gobernada",
  phase: 3,
  icon: "GitBranch",
  accentColor: "bg-gradient-to-br from-amber-500 to-red-600",
  jobRelevance:
    "En un equipo de plataforma, alguien tiene que responder por lo que se publica. CI/CD (*continuous integration / continuous delivery*, integración y entrega continuas) es el proceso automático que prueba cada cambio y lo lleva hasta producción. Aquí aprendes a entregar un artefacto, es decir, el archivo que se instala, junto con las pruebas de su origen. Son tres: el digest (la huella de su contenido), el SBOM (el inventario de sus componentes) y la provenance (el registro de quién lo construyó y con qué). También ensayas el rollback, la vuelta a la versión anterior, y mides que quepa en el RTO (*recovery time objective*, el tiempo máximo acordado para recuperar el servicio). Cuando la persona que lidera operaciones pregunte si se puede publicar, responderás con esos datos y no con lo que diga el README.",
  learningOutcomes: [
    { text: "Diseñar una matriz de CI (las mismas comprobaciones repetidas en cada versión de Python soportada) que se detenga si lint, tipos o tests salen en rojo." },
    { text: "Usar la caché (lo ya descargado) para acelerar y el artifact (el archivo que el pipeline guarda), con digest y días de retención, como evidencia del build, la construcción del paquete." },
    { text: "Dar el permiso mínimo al workflow (el archivo que describe esos pasos automáticos), fijar cada action (un paso escrito por otra persona) por su SHA completo y buscar secretos antes de publicar." },
    { text: "Enlazar el SBOM y la provenance al digest del artefacto, y rechazar una attestation (declaración firmada) que describa otro." },
    { text: "Promover entre entornos el mismo digest que pasó los tests, con la aprobación de una persona distinta del autor." },
    { text: "Lanzar un canary (la versión nueva para una parte pequeña del tráfico), medir su tasa de error y volver al digest previo dentro del RTO." },
    { text: "Proteger la rama principal con revisiones y comprobaciones, y escribir notas de versión con cambio, riesgo, migración y rollback." },
    { text: "Tratar un fallo crítico con bloqueo, logs sin secretos, un dueño y la evidencia guardada." },
  ],
  theory: [
    {
      heading: "¿De dónde salió exactamente lo que está corriendo en producción?",
      paragraphs: [
        "Es una pregunta razonable y, en la mayoría de los equipos, nadie sabe responderla con precisión. Se sabe qué repositorio, más o menos qué commit, probablemente qué versión de las dependencias. «Más o menos» y «probablemente» alcanzan hasta el día en que una librería resulta comprometida. Ese día hay que decir, con nombre y fecha, qué se construyó con ella.",
        "Piensa en la etiqueta de un alimento envasado. Además de «galletas», dice qué lleva, quién lo hizo, en qué planta y en qué fecha. El sabor es el mismo con etiqueta o sin ella, pero si aparece un problema con un ingrediente se retira exactamente lo afectado, en lugar de vaciar el supermercado. Un **SBOM** (*Software Bill of Materials*, lista de materiales del software) es esa etiqueta: el inventario de todo lo que entró en tu artefacto.",
        "La etiqueta sola no basta si cualquiera puede reimprimirla. Por eso el artefacto se identifica por su **digest**, una huella criptográfica calculada con el contenido, y no por un nombre como `latest`, que alguien puede apuntar mañana a otro archivo. Por la misma razón, las piezas ajenas se fijan por su identificador inmutable en lugar de por un rango de versiones. La **provenance** completa la cadena: registra quién construyó qué, con qué entradas y en qué máquina.",
        "El otro lado de la cadena es el permiso. El proceso automático que prueba y publica tu código suele tener acceso a más de lo que necesita, y ese exceso convierte un script comprometido en un incidente. El principio es aburrido y funciona: cada paso recibe el permiso mínimo para hacer su trabajo.",
        "La pregunta que atraviesa la sección es de auditoría: **¿puedo demostrar, sin confiar en mi memoria, de dónde salió esto?** Y tiene una segunda parte práctica: si algo sale mal, ¿puedo volver atrás sin rehacer el camino a mano? Modelas los controles con la biblioteca estándar sobre `CASO-PIU-044`, un repositorio sintético de operaciones en Piura. No necesitas un registro remoto de paquetes ni secretos reales.",
      ],
      callout: {
        type: "info",
        title: "Gate de promoción",
        content: "Un gate es un punto de control que deja pasar o detiene. **Promover** es llevar al siguiente entorno una versión que ya pasó el anterior. En esta sección, el gate de promoción pide comprobaciones en verde, un digest verificable y evidencia guardada; si falta algo, se detiene.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia, no de lectura obligatoria. Reúne el entregable, el orden de los subtemas y los criterios de promoción.",
        "**Producto incremental.** Un **pipeline** (los pasos automáticos que van del commit a producción) cuyos controles otra persona podría repetir. Recibes un commit revisado, dependencias fijadas en un **lockfile** (el archivo con la versión exacta de cada paquete) y un workflow con permisos mínimos. Entregas un artefacto identificado por digest, su SBOM, su provenance, y la evidencia de la promoción y del rollback. El gate se detiene ante un test crítico en rojo, un secreto en los logs o una dependencia insegura que nadie revisó. También si falta la declaración firmada del origen.",
        "**Cómo se decide en los ejercicios.** Cada control tiene tres salidas. Con los datos completos y las reglas cumplidas, sigue. Si una regla se rompe (un incumplimiento o *breach*), devuelve su código de bloqueo. Si falta un dato, lo pide. Cuando pasan las dos cosas a la vez, actúa primero sobre lo que ya se sabe roto: completar la ficha no arregla un secreto publicado.",
        "**Orden de los subtemas.** T1 arma las comprobaciones y su evidencia. T2 pasa a permisos, secretos, SBOM y provenance. T3 cubre entornos, canary y rollback. T4 cierra con la protección de la rama y el registro de los fallos.",
      ],
      code: {
        language: 'python',
        title: "s44_map_contract.py",
        code: `def revisar_version(v: dict) -> dict[str, bool]:
    # Cada control se calcula con los datos; nadie marca casillas a mano
    return {
        "critical_tests_green": all(v["checks"].values()),
        "sbom_provenance": len({v["artifact"], v["sbom_subject"], v["provenance_subject"]}) == 1,
        "independent_approval": v["approved_by"] not in ("", v["author"]),
        "rollback_demo": v["rollback_seconds"] <= v["rto_seconds"],
    }

borrador = {
    "case": "CASO-PIU-044",
    "checks": {"lint": True, "types": True, "tests": True},
    "artifact": "digest-A", "sbom_subject": "digest-A", "provenance_subject": "digest-A",
    "author": "autora", "approved_by": "autora",
    "rollback_seconds": 75, "rto_seconds": 120,
}
print("case", borrador["case"])
for control, cumple in revisar_version(borrador).items():
    print(control, cumple)
`,
        output: `case CASO-PIU-044
critical_tests_green True
sbom_provenance True
independent_approval False
rollback_demo True`,
      },
      callout: {
        type: "info",
        title: "Qué mide este contrato",
        content: "Cada línea es un control de la sección. El borrador falla en `independent_approval` porque quien escribió el cambio también lo aprobó. No hace falta memorizar los nombres.",
      },
    },
    {
      heading: "lint/types/tests y matrices",
      figure: {
        id: "S44-supply-chain",
        caption:
          "Las comprobaciones rápidas van antes que las costosas, y el permiso de escritura aparece cuando los tests ya pasaron.",
        alt:
          "Cinco etapas: lint, types, tests, firmar y publicar, con la frontera del permiso de escritura después de los tests.",
      },
      subtopicId: "S44-T1-A",
      paragraphs: [
        "**CI** (integración continua) significa que cada cambio se prueba solo, en una máquina limpia, antes de unirse al código de todos. En GitHub lo ejecuta **GitHub Actions**, el servicio de automatización, a partir de un **workflow**: un archivo YAML guardado en `.github/workflows/`. Ese archivo dice cuándo arrancar (`on`), con qué permisos (`permissions`) y qué trabajos hacer (`jobs`). Cada **job** corre en su propia máquina una lista de pasos (`steps`).",
        "Los pasos van de lo barato a lo caro. El **lint** revisa el estilo y los errores evidentes, como el que configuraste en S01. El paso `types` compara las anotaciones de tipo con el uso real, y los `tests` ejecutan el código. Los tres se unen con `and`: con `or` bastaría un lint en verde para aprobar un commit cuyos tests fallan. La **matriz** repite todo en cada versión de Python que el equipo soporta. Si el servicio promete 3.11 y 3.12 y solo se probó 3.12, falta la mitad de la prueba. En el archivo YAML, la matriz se escribe dentro de `strategy`, un campo del job.",
        "En `CASO-PIU-044-1A`, el repositorio soporta `{3.11, 3.12}`, así que la matriz ejecutada tiene que ser exactamente ese conjunto. Una versión de más gasta minutos en algo que nadie mantiene, y una de menos deja un hueco. Un paso en rojo o una matriz distinta devuelven `FAIL_CI_GATE`. Si nadie declaró las versiones soportadas, no hay con qué comparar y la salida es `REVIEW_MATRIX`, una pregunta para el equipo.",
      ],
      code: {
        language: 'python',
        title: "lint_types_tests_matrix.py",
        code: `# Versión resumida de .github/workflows/ci.yml, escrita como dict de Python
WORKFLOW = {
    "on": ["pull_request", "push"],
    "permissions": {"contents": "read"},
    "jobs": {"check": {
        "strategy": {"matrix": {"python": ["3.11", "3.12"]}},
        "steps": ["lint", "types", "tests"],
    }},
}
SOPORTADAS = {"3.11", "3.12"}

job = WORKFLOW["jobs"]["check"]
corridas = [(py, paso) for py in job["strategy"]["matrix"]["python"] for paso in job["steps"]]
print("corridas", len(corridas), "primera", corridas[0])

resultados = {"lint": True, "types": True, "tests": False}

# Error: con any, un lint en verde aprueba un commit que falla los tests
print("error: aprueba", any(resultados.values()))

# Corrección: los tres pasos en verde y la matriz completa
def ci_ok(resultados: dict, matriz: set) -> bool:
    return all(resultados.values()) and matriz == SOPORTADAS

verde = {**resultados, "tests": True}
print("correccion: aprueba", ci_ok(resultados, {"3.11", "3.12"}))
print("todo en verde", ci_ok(verde, {"3.11", "3.12"}))
print("sin probar 3.11", ci_ok(verde, {"3.12"}))`,
        output: `corridas 6 primera ('3.11', 'lint')
error: aprueba True
correccion: aprueba False
todo en verde True
sin probar 3.11 False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "Evidencia mínima de un commit aprobado: lint, tipos y tests en verde en todas las versiones soportadas. Un paso en rojo o una matriz distinta devuelven `FAIL_CI_GATE`; sin la lista de versiones soportadas, `REVIEW_MATRIX`.",
      },
    },
    {
      heading: "caches, artifacts y condiciones",
      subtopicId: "S44-T1-B",
      paragraphs: [
        "La **caché** guarda lo que ya se descargó para no repetir la instalación en cada ejecución. Es una ayuda de velocidad, y su contenido depende de la **clave** con que se guardó. Si la clave es un nombre fijo, una dependencia que cambió en el lockfile sigue saliendo de la caché con la versión de ayer. Si la clave se calcula con el contenido del lockfile, un cambio produce una clave nueva y la instalación se hace otra vez.",
        "El **artifact** es el archivo que un job guarda para que otro job o un auditor lo descargue: el **wheel** (el paquete instalable de Python), un reporte o los logs. Sirve como evidencia si lleva un digest completo, `sha256:` más 64 caracteres hexadecimales, y si se conserva el tiempo acordado. En este caso son 7 días o más. Un nombre como `latest` no identifica un contenido, y `sha256:def` es una huella cortada que nadie puede volver a comprobar.",
        "Las **condiciones** (`if:`) deciden cuándo corre cada job. El error típico es exigir los controles en `main` y olvidar los tags, las etiquetas de Git que marcan una versión; entonces basta publicar con un tag para saltárselos. En `CASO-PIU-044-1B`, el control también pide que el job funcione con la caché vacía. Una regla rota devuelve `DISCARD_PIPELINE_RESULT`: el resultado se descarta. Si nadie sabe si las condiciones cubren los tags, `INSPECT_WORKFLOW_CONDITION` pide abrir el workflow y mirar.",
      ],
      code: {
        language: 'python',
        title: "caches_artifacts_conditions.py",
        code: `import hashlib
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")

def huella(contenido: bytes) -> str:
    return "sha256:" + hashlib.sha256(contenido).hexdigest()

def instalar(cache: dict, clave: str, version_del_lock: str) -> str:
    return cache.get(clave, version_del_lock + " (descargado hoy)")

def clave_de(lock: bytes) -> str:
    return "lock-" + hashlib.sha256(lock).hexdigest()[:8]

lock_ayer, lock_hoy = b"requests==2.31.0", b"requests==2.32.0"

# Error: con una clave fija, la caché tapa el cambio del lockfile
cache = {"deps": "requests 2.31.0"}
print("error: instala", instalar(cache, "deps", "requests 2.32.0"))

# Corrección: la clave sale del lockfile, así que hoy es otra
cache = {clave_de(lock_ayer): "requests 2.31.0"}
print("correccion: instala", instalar(cache, clave_de(lock_hoy), "requests 2.32.0"))

def es_evidencia(digest: str, dias: int) -> bool:
    return DIGEST.fullmatch(digest) is not None and dias >= 7

wheel = b"ops_jobs 1.4.1"
print("wheel con digest", es_evidencia(huella(wheel), 14))
print("latest", es_evidencia("latest", 14))
print("huella cortada", es_evidencia("sha256:def", 14))`,
        output: `error: instala requests 2.31.0
correccion: instala requests 2.32.0 (descargado hoy)
wheel con digest True
latest False
huella cortada False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "Antes de promover un build, recuerda que la caché acelera y el artifact demuestra. Una clave que no sale del lockfile, un digest incompleto, menos de 7 días de retención o tags sin controles devuelven `DISCARD_PIPELINE_RESULT`.",
      },
    },
    {
      heading: "permisos mínimos, pinning y secret scanning",
      figure: {
        id: "S44-permission-scope",
        caption:
          "El workflow lee por defecto y solo el job de release escribe. El tag v5 puede cambiar de commit; un SHA completo, no.",
        alt:
          "Tres reglas: permiso de lectura para todo el workflow, permiso de escritura solo en el job de release, y una action sin SHA de 40 caracteres no está fijada.",
      },
      subtopicId: "S44-T2-A",
      paragraphs: [
        "GitHub entrega a cada ejecución un **token**, una credencial temporal con la que el workflow lee o modifica el repositorio. Cualquier paso que corra dentro del job puede usarlo, también uno escrito por terceros. De ahí el **permiso mínimo** (*least privilege*), el mismo criterio que aplicaste a los scopes en S42: `contents: read` para todo el workflow, y `write` declarado solo en el job que publica. Al escribir `permissions`, lo que no nombras queda en `none`.",
        "Una **action** es un paso ya escrito que reutilizas con `uses:`. La puedes pedir por tag (`@v5`) o por el **SHA** completo del commit, sus 40 caracteres hexadecimales. El dueño del repositorio, o quien robe su cuenta, puede mover un tag a otro commit. En marzo de 2025, alguien apuntó los tags de `tj-actions/changed-files` a un commit que escribía en los logs los secretos de cada pipeline. Quien usaba un SHA anterior siguió ejecutando el código que había revisado. Fijar la versión así se llama *pinning*.",
        "El **secret scanning** busca credenciales en el código y en los logs; gitleaks es una herramienta conocida para hacerlo. Si encuentra una, borrar la línea no basta, porque pudo copiarse antes: hay que rotarla, es decir, anularla y emitir otra. La **revisión de dependencias** (`dependency_review`) compara los paquetes que añade un pull request con las vulnerabilidades publicadas. En `CASO-PIU-044-2A`, una regla rota devuelve `REVOKE_AND_ROTATE`: se retira el permiso o la action, y se rota el secreto si lo hubo. Si nadie ejecutó la revisión, `SECURITY_APPROVAL` se la pide a seguridad.",
        "Lee el workflow del ejemplo de arriba abajo. `name` es su nombre y `on` dice que arranca con cada pull request. `permissions` fija el techo de todos los jobs. `check` es un job, `runs-on` elige su máquina, y cada guion de `steps` es un paso: `uses` trae una action y `run` ejecuta un comando.",
      ],
      code: {
        language: 'python',
        title: "min_perms_pin_secret_scan.py",
        code: `import re

SHA = re.compile(r"[0-9a-f]{40}")
SECRETO = re.compile(r"tok_demo_[a-z0-9]{8}")  # formato inventado para el curso
WORKFLOW = """
name: ops-ci
on: [pull_request]
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/setup-python@v5
      - uses: actions/checkout@b4ffde65f46336ab88eb53be808477a3936bae11  # v4.1.1
      - run: pytest
"""

def actions_usadas(texto: str) -> list[str]:
    return [linea.split("uses:")[1].split("#")[0].strip()
            for linea in texto.splitlines() if "uses:" in linea]

def esta_fijada(action: str) -> bool:
    return SHA.fullmatch(action.partition("@")[2]) is not None

usadas = actions_usadas(WORKFLOW)
# Error: comprobar una sola action deja pasar la otra
print("error: fijadas", esta_fijada(usadas[-1]))
# Corrección: comprobarlas todas y nombrar las que fallan
print("correccion: fijadas", all(map(esta_fijada, usadas)), [a for a in usadas if not esta_fijada(a)])

# Un tag es un nombre que apunta a un commit, y su dueño puede moverlo
tags = {"v5": "a" * 40}
revisado = tags["v5"]
tags["v5"] = "f" * 40
print("v5 sigue siendo lo que revisaste", tags["v5"] == revisado)

techo = WORKFLOW.split("jobs:")[0]
print("escribe todo el workflow", "write" in techo)
print("secretos en el log", SECRETO.findall("subida con tok_demo_ab12cd34"))`,
        output: `error: fijadas True
correccion: fijadas False ['actions/setup-python@v5']
v5 sigue siendo lo que revisaste False
escribe todo el workflow False
secretos en el log ['tok_demo_ab12cd34']`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "La revisión de un workflow pide lectura para todos sus jobs, cada action fijada por un SHA de 40 caracteres, ningún secreto encontrado y la revisión de dependencias aprobada. Lo contrario devuelve `REVOKE_AND_ROTATE`.",
      },
    },
    {
      heading: "SBOM, provenance y attestations",
      subtopicId: "S44-T2-B",
      paragraphs: [
        "El **SBOM** enumera los componentes del artefacto con sus versiones, en un formato que otras herramientas leen; los dos más usados son SPDX y CycloneDX. Cuando se publica una vulnerabilidad de `urllib3`, buscas en los SBOM guardados y sabes qué versiones tuyas la llevan. La **provenance** cuenta la otra mitad: de qué commit salió, qué workflow lo construyó y cuándo. SLSA es el marco público que define qué debe contener ese registro.",
        "Para unir los dos documentos a un archivo concreto, cada uno se publica junto al digest del artefacto que describe, en un campo llamado **subject**. No lo confundas con la huella del propio archivo del SBOM, que siempre es otra. La cadena está completa si el digest del artefacto, el subject del SBOM y el subject de la provenance son el mismo. Copiar el SBOM de ayer porque las dependencias casi no cambiaron deja un inventario que describe otro archivo.",
        "Una **attestation** es una declaración firmada: une ese contenido con la identidad de quien lo construyó, y la firma deja de valer si alguien cambia una letra. En GitHub la comprueba `gh attestation verify`; aquí el resultado llega en el campo `attestation_valid`. Una firma válida dice de dónde salió el archivo, y nada sobre si el código es bueno. En `CASO-PIU-044-2B`, un subject distinto o una firma inválida devuelven `REJECT_ATTESTATION`. Si nadie generó o comprobó la firma, `REBUILD_PROVENANCE` pide construir de nuevo la evidencia.",
      ],
      code: {
        language: 'python',
        title: "sbom_provenance_attest.py",
        code: `import hashlib

def huella(contenido: bytes) -> str:
    return "sha256:" + hashlib.sha256(contenido).hexdigest()

wheel_ayer, wheel_hoy = b"ops_jobs 1.4.0", b"ops_jobs 1.4.1"
componentes = {"requests": "2.32.0", "pydantic": "2.7.1", "urllib3": "2.2.1"}
sbom_ayer = {"subject": huella(wheel_ayer), "components": componentes}
sbom_hoy = {"subject": huella(wheel_hoy), "components": componentes}
provenance = {"subject": huella(wheel_hoy), "commit": "9f2c1ab", "workflow": "ops-ci"}

# Error: la lista de componentes coincide, así que el SBOM de ayer parece servir
print("error: acepta el SBOM de ayer", sbom_ayer["components"] == componentes)

# Corrección: comparar a qué artefacto describe cada documento
def cadena_ok(artifact: str, sbom: dict, prov: dict, attestation_valid: bool) -> bool:
    return attestation_valid and len({artifact, sbom["subject"], prov["subject"]}) == 1

print("correccion: SBOM de ayer", cadena_ok(huella(wheel_hoy), sbom_ayer, provenance, True))
print("SBOM de hoy", cadena_ok(huella(wheel_hoy), sbom_hoy, provenance, True))
print("firma inválida", cadena_ok(huella(wheel_hoy), sbom_hoy, provenance, False))

# Para qué sirve el inventario: buscar la versión afectada
print("lleva urllib3 2.2.1", sbom_hoy["components"].get("urllib3") == "2.2.1")`,
        output: `error: acepta el SBOM de ayer True
correccion: SBOM de ayer False
SBOM de hoy True
firma inválida False
lleva urllib3 2.2.1 True`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "Contrato S44-T2-B: el digest del artefacto, el subject del SBOM y el subject de la provenance son el mismo, y la firma es válida. Si uno difiere, `REJECT_ATTESTATION`; si nadie comprobó la firma, `REBUILD_PROVENANCE`.",
      },
    },
    {
      heading: "environments y approvals",
      subtopicId: "S44-T3-A",
      paragraphs: [
        "Un **environment** (entorno) es cada lugar donde corre el servicio: `dev` para probar ideas, `staging` como ensayo general y `production` para los usuarios. En GitHub, cada uno guarda sus propios secretos y sus reglas. Un job que no apunta a `production` no puede leer los secretos de `production`, y uno que sí apunta puede quedar en espera hasta que alguien lo apruebe. Con los planes Free, Pro y Team, esa espera existe en los repositorios públicos.",
        "Lo que se mueve de `staging` a `production` es el **mismo digest** que pasó los tests. Volver a construir desde el mismo commit parece equivalente, pero el build puede resolver hoy una dependencia más nueva o partir de otra imagen base. El resultado es un archivo que nadie probó y al que ni el SBOM ni la provenance describen.",
        "La **aprobación independiente** la da una persona distinta de quien escribió el cambio, porque a quien lo escribió le cuesta más ver su propio error. En `CASO-PIU-044-3A`, `staging` probó un digest y `release-owner` lo aprueba. Autoaprobarse, reconstruir, promover desde `dev` o usar un nombre como `latest` devuelven `DENY_PROMOTION`. Si todavía falta la firma o el digest, `REQUEST_RELEASE_APPROVAL` se lo pide a quien puede darlo.",
      ],
      code: {
        language: 'python',
        title: "envs_approvals.py",
        code: `import hashlib

def construir(commit: str, urllib3: str) -> str:
    # el contenido depende del commit y de lo que se resolvió ese día
    return "sha256:" + hashlib.sha256(f"{commit}|urllib3 {urllib3}".encode()).hexdigest()

probado = construir("9f2c1ab", "2.2.1")  # el que pasó los tests en staging

# Error: reconstruir al promover; el commit es el mismo y la dependencia ya no
reconstruido = construir("9f2c1ab", "2.2.2")
print("error: llega lo que se probó", reconstruido == probado)

# Corrección: mover el digest probado, con la firma de otra persona
def promover(origen: str, tested: str, promoted: str, autor: str, aprueba: str) -> bool:
    return origen == "staging" and tested == promoted and aprueba not in ("", autor)

print("correccion: promueve", promover("staging", probado, probado, "autora", "release-owner"))
print("reconstruido", promover("staging", probado, reconstruido, "autora", "release-owner"))
print("autoaprobado", promover("staging", probado, probado, "autora", "autora"))
print("desde dev", promover("dev", probado, probado, "autora", "release-owner"))`,
        output: `error: llega lo que se probó False
correccion: promueve True
reconstruido False
autoaprobado False
desde dev False`,
      },
      callout: {
        type: "warning",
        title: "Anti-patrón: rebuild al promover",
        content: "Para S44-T3-A: reconstruir para «estar seguros» produce otro digest, y lo que llega a los usuarios deja de ser lo que se probó. Mueve el mismo digest, con la aprobación de alguien distinto del autor.",
      },
    },
    {
      heading: "migrations, canary/blue-green y rollback",
      subtopicId: "S44-T3-B",
      paragraphs: [
        "Un **canary** envía a la versión nueva una parte pequeña del tráfico durante un tiempo limitado, por ejemplo el 10 %, y mide su tasa de error: errores divididos entre solicitudes. En un despliegue **blue-green** conviven dos entornos completos, el actual y el nuevo, y el tráfico pasa de golpe de uno al otro. Volver atrás es rápido en los dos casos, pero el canary expone a menos personas mientras decides.",
        "La tasa se calcula solo con las solicitudes del canary. Si 100 llegaron a la versión nueva con 8 errores y 900 a la estable con 1, el total da 0.9 %, por debajo de un umbral del 1 %. El canary, en cambio, falla el 8 %: el tráfico sano esconde el problema. También hace falta una muestra suficiente, porque 0 errores en 5 solicitudes no dicen casi nada.",
        "El **rollback** devuelve el tráfico al digest previo y se ensaya antes del lanzamiento, con cronómetro, para comparar los segundos con el RTO. Las **migraciones** de la base siguen la regla expand/contract de S43: primero se añade lo nuevo sin quitar lo viejo. Si una migración ya borró una columna, volver al código anterior no lo arregla, porque ese código la necesita.",
        "En `CASO-PIU-044-3B`, el umbral es 1 % y el RTO, 120 segundos. Tres cosas devuelven `ROLLBACK_RELEASE`: un canary por encima del umbral, una migración incompatible y un rollback sin ensayar o más lento que el RTO. La versión se retira mientras solo la usa el 10 %. Si falta el RTO o la medición, `PAUSE_CANARY` deja el porcentaje como está hasta tener el dato.",
      ],
      code: {
        language: 'python',
        title: "migrations_canary_rollback.py",
        code: `UMBRAL, RTO_S = 0.01, 120
trafico = {
    "estable": {"solicitudes": 900, "errores": 1},
    "canary": {"solicitudes": 100, "errores": 8},
}

def tasa(grupo: dict) -> float:
    return grupo["errores"] / grupo["solicitudes"]

def decidir(tasa_de_error: float, rollback_s: int) -> str:
    if tasa_de_error > UMBRAL or rollback_s > RTO_S:
        return "volver al digest previo"
    return "seguir"

# Error: medir todo el servicio esconde el canary entre el tráfico sano
total = {k: trafico["estable"][k] + trafico["canary"][k] for k in ("solicitudes", "errores")}
print("error: total", tasa(total), decidir(tasa(total), 75))

# Corrección: medir solo lo que atendió la versión nueva
print("correccion: canary", tasa(trafico["canary"]), decidir(tasa(trafico["canary"]), 75))

print("canary con 4 de 1000", decidir(4 / 1000, 75))
print("rollback en 500 s", decidir(4 / 1000, 500))`,
        output: `error: total 0.009 seguir
correccion: canary 0.08 volver al digest previo
canary con 4 de 1000 seguir
rollback en 500 s volver al digest previo`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "Promoción de un canary: mídelo por separado, compáralo con el umbral y ten ensayado un rollback que quepa en el RTO. Si una regla falla, `ROLLBACK_RELEASE`; si falta un número, `PAUSE_CANARY`.",
      },
    },
    {
      heading: "branch/review policy y release notes",
      subtopicId: "S44-T4-A",
      paragraphs: [
        "La **protección de la rama** `main` exige revisiones y comprobaciones aprobadas antes de integrar cambios: es el primer control humano y automatizado de la cadena de suministro, incluso antes de publicar. En GitHub es una regla con un número de revisiones y una lista de comprobaciones que deben estar en verde. La lista importa: una comprobación que no figura en ella puede fallar y la fusión sigue permitida. Quien abrió el pull request no puede aprobarlo.",
        "Las **notas de versión** (*release notes*) las lee la persona de guardia a las 2 de la mañana, cuando algo falla después de un lanzamiento. Le dicen qué cambió, qué riesgo queda, qué migración se aplicó y cómo volver atrás. «Revertir al digest previo en 120 segundos o menos» se puede ejecutar; «mejoras de rendimiento» no ayuda a nadie a esa hora. Un título con el contenido en blanco cuenta como un campo vacío.",
        "En `CASO-PIU-044-4A`, `main` pide 2 revisiones y las tres comprobaciones de T1-A. Una rama sin proteger, cero revisiones, una lista de comprobaciones incompleta o unas notas entregadas con huecos devuelven `BLOCK_UNREVIEWED_RELEASE`. Si las notas todavía no existen, `COMPLETE_RELEASE_NOTES` se las pide a quien prepara la versión.",
      ],
      screenshots: [
        { id: "s44-merge-blocked", after: 0 },
      ],
      code: {
        language: 'python',
        title: "branch_review_release_notes.py",
        code: `CAMPOS = ("change", "risk", "migration", "rollback")
notas = {
    "change": "nuevo reintento de trabajos",
    "risk": "medio: más carga en la cola",
    "migration": "columna attempts, admite nulos",
    "rollback": "",
}

def en_blanco(notas: dict) -> list[str]:
    return [campo for campo in CAMPOS if not notas.get(campo)]

# Error: contar los títulos aprueba unas notas sin plan de vuelta atrás
print("error: completas", set(CAMPOS) <= notas.keys())
# Corrección: leer el contenido
print("correccion: completas", not en_blanco(notas), en_blanco(notas))

POLITICA = {"required_reviews": 2, "required_checks": {"lint", "types", "tests"}}

def se_puede_fusionar(aprueban: set, autor: str, en_verde: set) -> bool:
    ajenas = aprueban - {autor}
    return len(ajenas) >= POLITICA["required_reviews"] and POLITICA["required_checks"] <= en_verde

verdes = {"lint", "types", "tests"}
print("solo la autora y una revisión", se_puede_fusionar({"autora", "revisor_a"}, "autora", verdes))
print("dos revisiones ajenas", se_puede_fusionar({"revisor_a", "revisor_b"}, "autora", verdes))`,
        output: `error: completas True
correccion: completas False ['rollback']
solo la autora y una revisión False
dos revisiones ajenas True`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "El dueño de una versión comprueba que la rama esté protegida, con una revisión o más y las tres comprobaciones exigidas. Las notas llevan escritos el cambio, el riesgo, la migración y el rollback. Si algo de eso falla, `BLOCK_UNREVIEWED_RELEASE`.",
      },
    },
    {
      heading: "failure handling y evidencia auditable",
      subtopicId: "S44-T4-B",
      paragraphs: [
        "Un fallo **crítico** detiene el lanzamiento. El atajo peligroso es `continue-on-error: true`, una opción de GitHub Actions que marca el job en verde aunque ese paso haya fallado. Tiene usos legítimos, como probar una versión de Python que aún no soportas. En un test crítico convierte el rojo en verde, y el job que publica arranca como si nada hubiera pasado.",
        "Bloquear es la mitad del trabajo; la otra es dejar un expediente que alguien pueda leer después. Lleva el log **redactado** (con los secretos tachados), el artifact del job que falló y un **dueño**, la persona que investiga. GitHub tacha en el log los secretos que conoce, pero no una copia transformada, por ejemplo codificada en base64. Por eso el log se revisa antes de compartirlo.",
        "En `CASO-PIU-044-4B`, un test de integración crítico falla a las 02:10. El pipeline se bloquea, el log y el artifact se guardan, y `release` queda como dueño. Seguir adelante, compartir un log con secretos o borrar la evidencia devuelven `STOP_SILENT_FAILURE`. Un aviso que no es crítico puede continuar, siempre que quede registrado. Si no hay dueño o nadie sabe si la evidencia se guardó, `ASSIGN_INCIDENT_OWNER` pone a una persona a cargo antes de reintentar.",
      ],
      code: {
        language: 'python',
        title: "failure_handling_audit_evidence.py",
        code: `import re

SECRETO = re.compile(r"tok_demo_[a-z0-9]{8}")  # el formato inventado de T2-A

def estado_del_job(tests_ok: bool, continue_on_error: bool) -> str:
    return "success" if tests_ok or continue_on_error else "failure"

# Error: el test crítico falla y el job termina en verde
print("error: job", estado_del_job(False, continue_on_error=True), "y se publica")

# Corrección: sin la opción, el fallo llega al job y bloquea
print("correccion: job", estado_del_job(False, continue_on_error=False), "y se bloquea")

def expediente(critico: bool, log: str, dueno: str) -> dict:
    return {
        "bloqueado": critico,
        "log": SECRETO.sub("***", log),
        "dueno": dueno or "POR ASIGNAR",
    }

caso = expediente(True, "02:10 test_integracion FAILED con tok_demo_ab12cd34", "release")
print(caso["log"])
print("bloqueado", caso["bloqueado"], "dueño", caso["dueno"])
print("sin dueño", expediente(True, "02:10 FAILED", "")["dueno"])`,
        output: `error: job success y se publica
correccion: job failure y se bloquea
02:10 test_integracion FAILED con ***
bloqueado True dueño release
sin dueño POR ASIGNAR`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content: "Cierre de un fallo crítico: bloquea el lanzamiento y deja log redactado, artifact y dueño. Si siguió en silencio, `STOP_SILENT_FAILURE`; si nadie responde por él, `ASSIGN_INCIDENT_OWNER`.",
      },
    },
  ],
  iDo: {
    intro: "Te muestro 8 demos, una por subtema, sobre el mismo repositorio de Piura. Cada una calcula con la biblioteca estándar una evidencia que después pondrás en tu expediente, sin conectarse a ningún servicio.",
    steps: [
      {
        demoId: "S44-T1-A-DEMO",
        subtopicId: "S44-T1-A",
        environment: "local-python",
        description: "Demo: lint/types/tests y matrices.",
        preamble:
          "El repositorio de operaciones (`CASO-PIU-044`) recibe tres commits y soporta Python 3.11 y 3.12. El primero tiene todo en verde, el segundo falla los tipos y el tercero solo se probó en 3.12. No escribas aún: predice cuáles aprueba `gates_green` y cuáles habría aprobado `any`.",
        code: {
          language: 'python',
          title: "demo_lint_types_tests_matrix.py",
          code: `SOPORTADAS = {"3.11", "3.12"}

def gates_green(checks: dict, matriz: set) -> bool:
    return all(checks[k] for k in ("lint", "types", "tests")) and matriz == SOPORTADAS

verde = {"lint": True, "types": True, "tests": True}
commits = {
    "todo en verde": (verde, {"3.11", "3.12"}),
    "types en rojo": ({**verde, "types": False}, {"3.11", "3.12"}),
    "falta 3.11": (verde, {"3.12"}),
}
for nombre, (checks, matriz) in commits.items():
    print(nombre, gates_green(checks, matriz), "con any:", any(checks.values()))`,
          output: `todo en verde True con any: True
types en rojo False con any: True
falta 3.11 False con any: True`,
        },
        why: "`any` responde `True` tres veces, así que no separa ningún commit. `all` detiene el de los tipos, y la comparación de conjuntos detiene el que dejó 3.11 sin probar. Los tres pasos son baratos; por eso van antes de construir y firmar un paquete.",
        retrospective:
          "Si puedes decir qué condición detuvo a cada commit, ya sabes leer un control de CI. El error clásico es dar por bueno el commit porque los tests pasaron, aunque los tipos sigan en rojo. En We Do corregirás esa condición y separarás un commit en rojo de una lista de versiones que nadie escribió.",
      },
      {
        demoId: "S44-T1-B-DEMO",
        subtopicId: "S44-T1-B",
        environment: "local-python",
        description: "Demo: caches, artifacts y condiciones.",
        preamble:
          "Hoy el lockfile cambió y el job necesita dos cosas: una clave de caché y un wheel que otra persona pueda comprobar. No escribas: predice si las claves de ayer y de hoy son iguales, y cuáles de los cuatro digests sirven como evidencia con 14 días de retención.",
        code: {
          language: 'python',
          title: "demo_caches_artifacts_conditions.py",
          code: `import hashlib
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")

def cache_key(lock: bytes) -> str:
    return "lock-" + hashlib.sha256(lock).hexdigest()[:8]

ayer, hoy = b"requests==2.31.0", b"requests==2.32.0"
print("misma clave", cache_key(ayer) == cache_key(hoy))
print("mismo lock, misma clave", cache_key(hoy) == cache_key(hoy))

completo = "sha256:" + hashlib.sha256(b"ops_jobs 1.4.1").hexdigest()
for digest in (completo, completo[:14], "latest", completo.removeprefix("sha256:")):
    sirve = DIGEST.fullmatch(digest) is not None
    print(digest[:14], len(digest), sirve)`,
          output: `misma clave False
mismo lock, misma clave True
sha256:a0b6cf1 71 True
sha256:a0b6cf1 14 False
latest 6 False
a0b6cf1f9509a7 64 False`,
        },
        why: "La clave cambia con el lockfile, y con el mismo lockfile se repite; por eso acelera sin tapar un cambio. De los cuatro digests solo vale el completo. Los dos que empiezan igual se distinguen por el largo, 71 caracteres frente a 14, y al último le falta decir con qué algoritmo se calculó.",
        retrospective:
          "El error clásico es leer «cache hit» en el log y concluir que el build es correcto. Pregunta: si la caché está vacía y el job igual produce el wheel, ¿por qué eso es una buena señal? En We Do comprobarás la clave, el digest, los días de retención y los tags.",
      },
      {
        demoId: "S44-T2-A-DEMO",
        subtopicId: "S44-T2-A",
        environment: "local-python",
        description: "Demo: permisos mínimos, pinning y secret scanning.",
        preamble:
          "Cuatro referencias a la misma action llegan en un pull request, y un log trae una credencial inventada. No escribas: predice cuáles están fijadas. La última tiene 40 caracteres, así que contar no alcanza. Observa también qué permisos superan la lectura.",
        code: {
          language: 'python',
          title: "demo_min_perms_pin_secret_scan.py",
          code: `import re

SHA = re.compile(r"[0-9a-f]{40}")
SECRETO = re.compile(r"tok_demo_[a-z0-9]{8}")

def is_full_sha_pin(action: str) -> bool:
    return SHA.fullmatch(action.partition("@")[2]) is not None

completo = "b4ffde65f46336ab88eb53be808477a3936bae11"
for ref in (completo, "v4", completo[:7], "release-" * 5):
    print(ref[:12], len(ref), is_full_sha_pin("actions/checkout@" + ref))

permisos = {"contents": "read", "packages": "write"}
print("de más", [k for k, v in permisos.items() if v not in ("read", "none")])

log = "publicando con tok_demo_9k2m4x7a"
print("acción", "rotar" if SECRETO.search(log) else "seguir")`,
          output: `b4ffde65f463 40 True
v4 2 False
b4ffde6 7 False
release-rele 40 False
de más ['packages']
acción rotar`,
        },
        why: "Un SHA tiene 40 caracteres y todos son hexadecimales; `release-` repetido cinco veces mide lo mismo y es un tag. `packages: write` sobra en un job que solo prueba. El secreto ya salió en un log, de modo que se rota aunque después alguien borre la línea.",
        retrospective:
          "El error clásico es aceptar `@v4` porque el nombre parece una versión fija. Pregunta: si encuentras un secreto en el log, ¿qué haces antes de volver a lanzar el pipeline? En We Do revisarás el texto que sigue a la arroba, los permisos y los secretos encontrados.",
      },
      {
        demoId: "S44-T2-B-DEMO",
        subtopicId: "S44-T2-B",
        environment: "local-python",
        description: "Demo: SBOM, provenance y attestations.",
        preamble:
          "Tienes un wheel y su SBOM, y quieres saber si se corresponden. No escribas: predice qué comparación da `True`. Una usa la huella del propio archivo del SBOM; la otra, el subject que el SBOM lleva escrito. Después alguien cambia un carácter del wheel.",
        code: {
          language: 'python',
          title: "demo_sbom_provenance_attest.py",
          code: `import hashlib
import json

def huella(contenido: bytes) -> str:
    return "sha256:" + hashlib.sha256(contenido).hexdigest()

wheel = b"ops_jobs 1.4.1"
sbom = {"subject": huella(wheel), "components": {"urllib3": "2.2.1"}}
provenance = {"subject": huella(wheel), "commit": "9f2c1ab"}

def misma_cadena(contenido: bytes) -> bool:
    return len({huella(contenido), sbom["subject"], provenance["subject"]}) == 1

print("huella del archivo SBOM", huella(json.dumps(sbom).encode()) == huella(wheel))
print("subject del SBOM", sbom["subject"] == huella(wheel))
print("cadena completa", misma_cadena(wheel))
print("un carácter distinto", misma_cadena(b"ops_jobs 1.4.2"))`,
          output: `huella del archivo SBOM False
subject del SBOM True
cadena completa True
un carácter distinto False`,
        },
        why: "El archivo del SBOM tiene su propia huella, que nunca coincide con la del wheel; lo que se compara es el subject escrito dentro. Un `set` de tres digests iguales tiene un solo elemento. Al cambiar un carácter del wheel, su huella es otra y los dos documentos dejan de describirlo.",
        retrospective:
          "El error clásico es reutilizar el SBOM de ayer porque la lista de paquetes no cambió. Pregunta: si el wheel tiene un digest y el SBOM apunta a otro, ¿a qué archivo pertenece ese inventario? En We Do unirás esta comparación con el resultado de la firma.",
      },
      {
        demoId: "S44-T3-A-DEMO",
        subtopicId: "S44-T3-A",
        environment: "local-python",
        description: "Demo: environments y approvals.",
        preamble:
          "Cuatro peticiones quieren pasar a producción. Una está en orden y las otras tres fallan por motivos distintos. No escribas: predice qué motivo verás en cada línea, sabiendo que `autora` escribió el cambio.",
        code: {
          language: 'python',
          title: "demo_envs_approvals.py",
          code: `PROBADO = "sha256:" + "a" * 64
OTRO = "sha256:" + "b" * 64

def motivos(origen: str, promoted: str, aprueba: str) -> list[str]:
    lista = []
    if origen != "staging":
        lista.append("no pasó por staging")
    if promoted != PROBADO:
        lista.append("no es el digest probado")
    if aprueba == "autora":
        lista.append("la autora se aprobó a sí misma")
    return lista

print("en orden", motivos("staging", PROBADO, "release-owner"))
print("directo", motivos("dev", PROBADO, "release-owner"))
print("reconstruido", motivos("staging", OTRO, "release-owner"))
print("sin segunda persona", motivos("staging", PROBADO, "autora"))`,
          output: `en orden []
directo ['no pasó por staging']
reconstruido ['no es el digest probado']
sin segunda persona ['la autora se aprobó a sí misma']`,
        },
        why: "Una lista de motivos vacía es un permiso para promover, y una lista con texto dice qué corregir. El reconstruido tiene la firma correcta y aun así se niega: `release-owner` aprobó otro archivo. Separar los motivos evita que alguien pida de nuevo una firma que no era el problema.",
        retrospective:
          "El error clásico es reconstruir en producción «para estar seguros». Pregunta: ¿por qué la aprobación deja de servir cuando cambia el digest? En We Do negarás esas promociones y pedirás la firma cuando todavía no exista.",
      },
      {
        demoId: "S44-T3-B-DEMO",
        subtopicId: "S44-T3-B",
        environment: "local-python",
        description: "Demo: migrations, canary/blue-green y rollback.",
        preamble:
          "Dos versiones reciben el 10 % del tráfico con un umbral del 1 %. No escribas: calcula a mano la tasa de cada canary y la del servicio completo, y predice en qué caso las dos lecturas se contradicen.",
        code: {
          language: 'python',
          title: "demo_migrations_canary_rollback.py",
          code: `UMBRAL, RTO_S = 0.01, 120

def leer(canary: tuple[int, int], estable: tuple[int, int]) -> dict:
    solicitudes, errores = canary[0] + estable[0], canary[1] + estable[1]
    return {"canary": canary[1] / canary[0], "total": errores / solicitudes}

casos = {
    "sana": leer(canary=(1000, 4), estable=(9000, 36)),
    "rota": leer(canary=(1000, 60), estable=(9000, 20)),
}
for nombre, tasas in casos.items():
    decision = "seguir" if tasas["canary"] <= UMBRAL else "rollback"
    print(nombre, tasas, decision)

inicio, fin = "02:00:05", "02:01:20"
segundos = [int(h) * 3600 + int(m) * 60 + int(s) for h, m, s in (inicio.split(":"), fin.split(":"))]
print("ensayo", segundos[1] - segundos[0], "s, cabe en el RTO:", segundos[1] - segundos[0] <= RTO_S)`,
          output: `sana {'canary': 0.004, 'total': 0.004} seguir
rota {'canary': 0.06, 'total': 0.008} rollback
ensayo 75 s, cabe en el RTO: True`,
        },
        why: "La versión rota falla el 6 % de lo que atiende, y el servicio completo muestra 0.8 %, bajo el umbral. Quien mira el tablero general la dejaría crecer. El ensayo se mide con las horas del log: 75 segundos, que caben en los 120 del RTO.",
        retrospective:
          "El error clásico es ampliar el canary «para ver si se estabiliza». Pregunta: con el canary en 6 % y un rollback de 75 segundos, ¿qué ganas esperando? En We Do sumarás la migración compatible y el ensayo a la comparación con el umbral.",
      },
      {
        demoId: "S44-T4-A-DEMO",
        subtopicId: "S44-T4-A",
        environment: "local-python",
        description: "Demo: política de ramas y revisiones, y notas de versión.",
        preamble:
          "Dos versiones quieren salir hoy. Las dos traen los cuatro títulos en sus notas; a una le falta contenido. No escribas: predice qué dice la comprobación por títulos y qué dice la que lee el texto.",
        code: {
          language: 'python',
          title: "demo_branch_review_release_notes.py",
          code: `CAMPOS = ("change", "risk", "migration", "rollback")

def en_blanco(notas: dict) -> list[str]:
    return [campo for campo in CAMPOS if not notas.get(campo)]

def release_ready(revisiones: int, notas: dict) -> bool:
    return revisiones >= 1 and not en_blanco(notas)

completas = {"change": "reintento de trabajos", "risk": "más carga en la cola",
             "migration": "columna attempts", "rollback": "digest previo en 120 s o menos"}
a_medias = {**completas, "risk": "", "rollback": ""}

for nombre, notas in {"completas": completas, "a medias": a_medias}.items():
    print(nombre, "títulos:", set(CAMPOS) <= notas.keys(), "lista:", release_ready(2, notas), en_blanco(notas))
print("sin revisión", release_ready(0, completas))`,
          output: `completas títulos: True lista: True []
a medias títulos: True lista: False ['risk', 'rollback']
sin revisión False`,
        },
        why: "Las dos versiones pasan la comprobación por títulos, así que esa comprobación no ayuda a la persona de guardia. La que lee el contenido nombra los dos huecos. La última línea tiene notas impecables y ninguna revisión: también se detiene.",
        retrospective:
          "El error clásico es publicar un tag con un párrafo de «mejoras» y sin plan de vuelta atrás. Pregunta: ¿qué escribirías en `rollback` para que alguien que no conoce el cambio pueda ejecutarlo? En We Do unirás la rama, las revisiones, las comprobaciones y las notas.",
      },
      {
        demoId: "S44-T4-B-DEMO",
        subtopicId: "S44-T4-B",
        environment: "local-python",
        description: "Demo: failure handling y evidencia auditable.",
        preamble:
          "Dos pasos fallan esta noche: un test de integración crítico y un aviso de estilo. No escribas: predice cuál bloquea el lanzamiento, qué sale en la columna del log y qué pasa con el fallo que nadie reclamó.",
        code: {
          language: 'python',
          title: "demo_failure_handling_audit_evidence.py",
          code: `import re

SECRETO = re.compile(r"tok_demo_[a-z0-9]{8}")

def fail_policy(fallo: dict) -> dict:
    return {
        "accion": "bloquear" if fallo["critico"] else "avisar",
        "log": SECRETO.sub("***", fallo["log"]),
        "dueno": fallo["dueno"] or "POR ASIGNAR",
    }

fallos = [
    {"critico": True, "log": "test_integracion con tok_demo_9k2m4x7a", "dueno": "release"},
    {"critico": False, "log": "línea de 130 caracteres", "dueno": ""},
]
for fallo in fallos:
    print(fail_policy(fallo))`,
          output: `{'accion': 'bloquear', 'log': 'test_integracion con ***', 'dueno': 'release'}
{'accion': 'avisar', 'log': 'línea de 130 caracteres', 'dueno': 'POR ASIGNAR'}`,
        },
        why: "La acción depende de si el fallo es crítico, y el expediente se arma igual en los dos casos. El log conserva qué test falló y pierde la credencial. El aviso de estilo no detiene nada, pero queda registrado como `POR ASIGNAR` en lugar de desaparecer.",
        retrospective:
          "El error clásico es volver a lanzar el job con `continue-on-error` para que salga en verde. Pregunta: si el test crítico falla a las 02:10, ¿qué tendría que encontrar la persona que llega a las 9? En We Do separarás un fallo silencioso de uno sin dueño.",
      },
    ],
  },
  weDo: {
    intro: "Laboratorio de 24 ejercicios, tres por subtema. En E1 corriges una regla con varios casos; en E2 separas la regla rota del dato que falta; en E3 decides qué se hace primero. Casi todos los casos rompen una sola cosa, así que una regla a medias deja una línea distinta de la esperada.",
    steps: [
      {
        id: "S44-T1-A-E1",
        subtopicId: "S44-T1-A",
        kind: "guided",
        title: "Tres checks en AND y matriz exacta",
        preamble:
          "- **Contexto:** el control de CI del repositorio aprueba commits con los tests en rojo.\n- **Meta:** que apruebe solo los commits con los tres pasos en verde en todas las versiones soportadas.\n- **Éxito:** `todo_en_verde` imprime `PASS` y los otros cinco casos, `FAIL_CI_GATE`.\n- **Límites:** no cambies los casos; la regla se corrige en una sola expresión.",
        instruction:
          "S44-T1-A-E1 · 1. Ejecuta el starter y mira qué commits aprueba.\n2. Exige los tres pasos a la vez.\n3. Compara `matrix` con `supported`, de modo que una versión de más o de menos se detecte.\n4. Salida: una línea por caso con `PASS` o `FAIL_CI_GATE`.",
        hint: "`or` pregunta si alguno pasó. ¿Qué función pregunta si pasaron todos?",
        hints: [
          "`or` pregunta si alguno pasó. ¿Qué función pregunta si pasaron todos?",
          "`all(...)` recorre los tres nombres, y `==` entre dos conjuntos exige que tengan los mismos elementos. Une las dos condiciones con `and`.",
        ],
        edgeCases: ["un solo paso en rojo", "una versión de menos o de más en la matriz", "el caso CASO-PIU-044-1A es sintético"],
        tests: "Seis casos de `CASO-PIU-044-1A`: `PASS` para `todo_en_verde` y `FAIL_CI_GATE` para los otros cinco.",
        feedback:
          "`falta_probar_3_11` tiene los tres pasos en verde y aun así se detiene: nadie sabe si el código funciona en 3.11. Si usaras `<=` en lugar de `==`, esa línea seguiría en `PASS`.",
        retrospective:
          "El error clásico es dar por bueno el commit porque los tests pasaron. Pregunta: ¿por qué `version_sin_soporte` también se detiene, si probó más de lo pedido? En E2 aparecerán fichas sin la lista de versiones.",
        starterCode: {
          language: 'python',
          title: "s44-t1-a-e1.py",
          code: `# CASO-PIU-044-1A · comprobaciones y matriz de cada commit (sintético)
base = {
    "case_id": "CASO-PIU-044-1A", "lint": True, "types": True, "tests": True,
    "matrix": {"3.11", "3.12"}, "supported": {"3.11", "3.12"},
}
casos = {
    "todo_en_verde": base,
    "lint_en_rojo": {**base, "lint": False},
    "types_en_rojo": {**base, "types": False},
    "tests_en_rojo": {**base, "tests": False},
    "falta_probar_3_11": {**base, "matrix": {"3.12"}},
    "version_sin_soporte": {**base, "matrix": {"3.10", "3.11", "3.12"}},
}
for nombre, record in casos.items():
    # DEFECT: aprueba los seis commits, también los que tienen un paso en rojo
    meets_contract = record["lint"] or record["types"] or record["tests"]
    status = "PASS" if meets_contract else "FAIL_CI_GATE"
    print("S44-T1-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t1-a-e1.py",
          code: `base = {
    "case_id": "CASO-PIU-044-1A", "lint": True, "types": True, "tests": True,
    "matrix": {"3.11", "3.12"}, "supported": {"3.11", "3.12"},
}
casos = {
    "todo_en_verde": base,
    "lint_en_rojo": {**base, "lint": False},
    "types_en_rojo": {**base, "types": False},
    "tests_en_rojo": {**base, "tests": False},
    "falta_probar_3_11": {**base, "matrix": {"3.12"}},
    "version_sin_soporte": {**base, "matrix": {"3.10", "3.11", "3.12"}},
}
for nombre, record in casos.items():
    meets_contract = all(record[k] for k in ("lint", "types", "tests")) and record["matrix"] == record["supported"]
    status = "PASS" if meets_contract else "FAIL_CI_GATE"
    print("S44-T1-A", nombre, status)
`,
          output: `S44-T1-A todo_en_verde PASS
S44-T1-A lint_en_rojo FAIL_CI_GATE
S44-T1-A types_en_rojo FAIL_CI_GATE
S44-T1-A tests_en_rojo FAIL_CI_GATE
S44-T1-A falta_probar_3_11 FAIL_CI_GATE
S44-T1-A version_sin_soporte FAIL_CI_GATE`,
        },
      },
      {
        id: "S44-T1-A-E2",
        subtopicId: "S44-T1-A",
        kind: "independent",
        title: "Tres rutas del gate de CI",
        preamble:
          "- **Contexto:** algunas fichas llegan sin la lista de versiones soportadas, o con las dos listas vacías.\n- **Meta:** que `assess` separe `PASS`, `FAIL_CI_GATE` y `MISSING:` con el nombre de los campos que faltan.\n- **Éxito:** `listas_vacias` devuelve `MISSING:matrix,supported`.\n- **Límites:** un paso en `False` es un resultado, no un hueco; no rellenes la lista de versiones.",
        instruction:
          "S44-T1-A-E2 · 1. Ejecuta el starter y localiza los tres casos mal clasificados.\n2. Cuenta como hueco un campo ausente, `None`, un texto vacío o un conjunto vacío.\n3. Aplica después la regla completa de E1.\n4. Salida: una línea por caso.",
        hint: "`set() == set()` es `True`: dos listas vacías coinciden sin haber probado nada.",
        hints: [
          "`set() == set()` es `True`: dos listas vacías coinciden sin haber probado nada.",
          "Cambia la búsqueda de `missing` para que mire el valor con `record.get(k) in (None, \"\", set())`. `False` no está en esa tupla, así que un paso en rojo no se confunde con un hueco.",
        ],
        edgeCases: ["campo ausente", "conjuntos vacíos en los dos lados", "el caso CASO-PIU-044-1A es sintético"],
        tests: "Cinco casos: un `PASS`, dos `FAIL_CI_GATE`, `MISSING:supported` y `MISSING:matrix,supported`.",
        feedback:
          "Con las dos listas vacías, la comparación de E1 daría `PASS` a un commit que no se probó en ninguna versión. Por eso los huecos se buscan antes de comparar.",
        retrospective:
          "Una regla rota la corrige quien escribió el código; un dato ausente lo aporta quien mantiene el repositorio. Pregunta: ¿qué imprimiría tu función si `tests` llegara como `None`? En E3 un commit trae las dos cosas a la vez.",
        starterCode: {
          language: 'python',
          title: "s44-t1-a-e2.py",
          code: `# CASO-PIU-044-1A · clasificar fichas de CI (sintético)
# DEFECT: aprueba commits en rojo y no ve las listas vacías
def assess(record: dict) -> str:
    required = {"case_id", "lint", "types", "tests", "matrix", "supported"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["lint"] or record["types"] or record["tests"]
    return "PASS" if ok else "FAIL_CI_GATE"

base = {
    "case_id": "CASO-PIU-044-1A", "lint": True, "types": True, "tests": True,
    "matrix": {"3.11", "3.12"}, "supported": {"3.11", "3.12"},
}
casos = {
    "todo_en_verde": base,
    "types_en_rojo": {**base, "types": False},
    "falta_probar_3_11": {**base, "matrix": {"3.12"}},
    "sin_supported": {k: v for k, v in base.items() if k != "supported"},
    "listas_vacias": {**base, "matrix": set(), "supported": set()},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t1-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "lint", "types", "tests", "matrix", "supported"}
    missing = sorted(k for k in required if record.get(k) in (None, "", set()))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = all(record[k] for k in ("lint", "types", "tests")) and record["matrix"] == record["supported"]
    return "PASS" if ok else "FAIL_CI_GATE"

base = {
    "case_id": "CASO-PIU-044-1A", "lint": True, "types": True, "tests": True,
    "matrix": {"3.11", "3.12"}, "supported": {"3.11", "3.12"},
}
casos = {
    "todo_en_verde": base,
    "types_en_rojo": {**base, "types": False},
    "falta_probar_3_11": {**base, "matrix": {"3.12"}},
    "sin_supported": {k: v for k, v in base.items() if k != "supported"},
    "listas_vacias": {**base, "matrix": set(), "supported": set()},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `todo_en_verde PASS
types_en_rojo FAIL_CI_GATE
falta_probar_3_11 FAIL_CI_GATE
sin_supported MISSING:supported
listas_vacias MISSING:matrix,supported`,
        },
      },
      {
        id: "S44-T1-A-E3",
        subtopicId: "S44-T1-A",
        kind: "transfer",
        title: "Fail-closed: REVIEW_MATRIX o FAIL_CI_GATE",
        preamble:
          "- **Contexto:** un control es *fail-closed* cuando, ante la duda, se detiene. El de este repositorio deja pasar las fichas incompletas.\n- **Meta:** que `decide` devuelva `CONTINUE`, `FAIL_CI_GATE` o `REVIEW_MATRIX`.\n- **Éxito:** el commit con los tests en rojo se bloquea aunque también le falte `supported`.\n- **Límites:** no supongas las versiones soportadas para cerrar el caso.",
        instruction:
          "S44-T1-A-E3 · 1. Ejecuta el starter: la ficha sin `supported` sigue adelante.\n2. Si algún paso ya está en `False`, devuelve `FAIL_CI_GATE` antes de mirar los huecos.\n3. Con cualquier hueco, devuelve `REVIEW_MATRIX`.\n4. Con la ficha completa, aplica la regla de E1.\n5. Salida: una decisión por caso.",
        hint: "Un test en rojo sigue en rojo cuando alguien complete la lista de versiones.",
        hints: [
          "Un test en rojo sigue en rojo cuando alguien complete la lista de versiones.",
          "Son tres bloques en orden: `if False in (...)` con los tres pasos leídos con `.get`, después `if missing` y al final la regla completa.",
        ],
        edgeCases: ["lista de versiones ausente", "tests en rojo y lista ausente a la vez", "el caso CASO-PIU-044-1A es sintético"],
        tests: "Cuatro casos: un `CONTINUE`, dos `FAIL_CI_GATE` (por la matriz y por los tests) y un `REVIEW_MATRIX`.",
        feedback:
          "`REVIEW_MATRIX` hace una pregunta al equipo y `FAIL_CI_GATE` devuelve el commit a su autora. Pedir la lista de versiones de un commit con los tests en rojo retrasa la corrección que ya se sabe necesaria.",
        retrospective:
          "El error clásico es tratar la falta de datos como un aprobado. Pregunta: ¿quién decide en tu equipo qué versiones de Python se soportan, y dónde está escrito? Lo usarás en el You Do.",
        starterCode: {
          language: 'python',
          title: "s44-t1-a-e3.py",
          code: `# CASO-PIU-044-1A · decidir con datos incompletos (sintético)
# DEFECT: una ficha con huecos sigue adelante y basta un paso en verde
def decide(record: dict) -> str:
    required = {"case_id", "lint", "types", "tests", "matrix", "supported"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    ok = record["lint"] or record["types"] or record["tests"]
    return "CONTINUE" if ok else "FAIL_CI_GATE"

base = {
    "case_id": "CASO-PIU-044-1A", "lint": True, "types": True, "tests": True,
    "matrix": {"3.11", "3.12"}, "supported": {"3.11", "3.12"},
}
casos = {
    "todo_en_verde": base,
    "falta_probar_3_11": {**base, "matrix": {"3.12"}},
    "sin_supported": {**base, "supported": None},
    "tests_en_rojo_sin_supported": {**base, "tests": False, "supported": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t1-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "lint", "types", "tests", "matrix", "supported"}
    if False in (record.get("lint"), record.get("types"), record.get("tests")):
        return "FAIL_CI_GATE"
    missing = sorted(k for k in required if record.get(k) in (None, "", set()))
    if missing:
        return "REVIEW_MATRIX"
    ok = all(record[k] for k in ("lint", "types", "tests")) and record["matrix"] == record["supported"]
    return "CONTINUE" if ok else "FAIL_CI_GATE"

base = {
    "case_id": "CASO-PIU-044-1A", "lint": True, "types": True, "tests": True,
    "matrix": {"3.11", "3.12"}, "supported": {"3.11", "3.12"},
}
casos = {
    "todo_en_verde": base,
    "falta_probar_3_11": {**base, "matrix": {"3.12"}},
    "sin_supported": {**base, "supported": None},
    "tests_en_rojo_sin_supported": {**base, "tests": False, "supported": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
          output: `todo_en_verde CONTINUE
falta_probar_3_11 FAIL_CI_GATE
sin_supported REVIEW_MATRIX
tests_en_rojo_sin_supported FAIL_CI_GATE`,
        },
      },
      {
        id: "S44-T1-B-E1",
        subtopicId: "S44-T1-B",
        kind: "guided",
        title: "Artifact verificable, no solo cache",
        preamble:
          "- **Contexto:** el job guarda su resultado con reglas flojas, y un auditor ya encontró una huella cortada que no pudo comprobar.\n- **Meta:** completar la regla con las cinco condiciones de T1-B.\n- **Éxito:** solo `evidencia_ok` y `guardado_7_dias` imprimen `PASS`.\n- **Límites:** no cambies los casos; usa el patrón `DIGEST` que ya está escrito.",
        instruction:
          "S44-T1-B-E1 · 1. Ejecuta el starter y anota qué casos aprueba de más.\n2. Exige una clave que empiece con `lock-` y que el job funcione con la caché vacía.\n3. Exige un digest completo con `DIGEST.fullmatch`, 7 días o más y los tags cubiertos.\n4. Salida: una línea por caso con `PASS` o `DISCARD_PIPELINE_RESULT`.",
        hint: "`startswith` comprueba el comienzo del texto y no dice nada del resto.",
        hints: [
          "`startswith` comprueba el comienzo del texto y no dice nada del resto.",
          "`DIGEST.fullmatch(texto)` devuelve `None` si el texto entero no cumple el patrón. Une las cinco condiciones con `and`, y usa `>=` para los días.",
        ],
        edgeCases: ["huella con el prefijo correcto y el largo equivocado", "exactamente 7 días", "el caso CASO-PIU-044-1B es sintético"],
        tests: "Ocho casos: `PASS` para `evidencia_ok` y `guardado_7_dias`; `DISCARD_PIPELINE_RESULT` para los otros seis.",
        feedback:
          "`digest_cortado` empieza bien y no sirve, porque nadie puede comparar 3 caracteres con los 64 de un archivo. `depende_de_la_cache` falla por otra razón: si el job necesita la caché para funcionar, el resultado depende de algo que se borra.",
        retrospective:
          "El error clásico es confiar en que hubo un cache hit. Pregunta: ¿qué ve el auditor si el artifact se borró a los 6 días y la revisión llega el día 7? En E2 separarás un valor malo de un valor ausente.",
        starterCode: {
          language: 'python',
          title: "s44-t1-b-e1.py",
          code: `# CASO-PIU-044-1B · evidencia de cada build (sintético)
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")

base = {
    "case_id": "CASO-PIU-044-1B", "cache_key": "lock-5f2a9c10", "cache_miss_passes": True,
    "artifact_digest": "sha256:" + "d" * 64, "retention_days": 14, "conditions_cover_tags": True,
}
casos = {
    "evidencia_ok": base,
    "clave_fija": {**base, "cache_key": "deps"},
    "depende_de_la_cache": {**base, "cache_miss_passes": False},
    "digest_cortado": {**base, "artifact_digest": "sha256:def"},
    "solo_latest": {**base, "artifact_digest": "latest"},
    "guardado_7_dias": {**base, "retention_days": 7},
    "guardado_6_dias": {**base, "retention_days": 6},
    "tags_sin_control": {**base, "conditions_cover_tags": False},
}
for nombre, record in casos.items():
    # DEFECT: acepta una huella cortada y no mira la clave, los días ni los tags
    meets_contract = record["cache_miss_passes"] and record["artifact_digest"].startswith("sha256:")
    status = "PASS" if meets_contract else "DISCARD_PIPELINE_RESULT"
    print("S44-T1-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t1-b-e1.py",
          code: `import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")

base = {
    "case_id": "CASO-PIU-044-1B", "cache_key": "lock-5f2a9c10", "cache_miss_passes": True,
    "artifact_digest": "sha256:" + "d" * 64, "retention_days": 14, "conditions_cover_tags": True,
}
casos = {
    "evidencia_ok": base,
    "clave_fija": {**base, "cache_key": "deps"},
    "depende_de_la_cache": {**base, "cache_miss_passes": False},
    "digest_cortado": {**base, "artifact_digest": "sha256:def"},
    "solo_latest": {**base, "artifact_digest": "latest"},
    "guardado_7_dias": {**base, "retention_days": 7},
    "guardado_6_dias": {**base, "retention_days": 6},
    "tags_sin_control": {**base, "conditions_cover_tags": False},
}
for nombre, record in casos.items():
    meets_contract = (
        record["cache_key"].startswith("lock-")
        and record["cache_miss_passes"]
        and DIGEST.fullmatch(record["artifact_digest"]) is not None
        and record["retention_days"] >= 7
        and record["conditions_cover_tags"]
    )
    status = "PASS" if meets_contract else "DISCARD_PIPELINE_RESULT"
    print("S44-T1-B", nombre, status)
`,
          output: `S44-T1-B evidencia_ok PASS
S44-T1-B clave_fija DISCARD_PIPELINE_RESULT
S44-T1-B depende_de_la_cache DISCARD_PIPELINE_RESULT
S44-T1-B digest_cortado DISCARD_PIPELINE_RESULT
S44-T1-B solo_latest DISCARD_PIPELINE_RESULT
S44-T1-B guardado_7_dias PASS
S44-T1-B guardado_6_dias DISCARD_PIPELINE_RESULT
S44-T1-B tags_sin_control DISCARD_PIPELINE_RESULT`,
        },
      },
      {
        id: "S44-T1-B-E2",
        subtopicId: "S44-T1-B",
        kind: "independent",
        title: "Tres rutas de evidencia de build",
        preamble:
          "- **Contexto:** en las fichas de build, un 0 y un `False` son datos; un campo vacío no lo es.\n- **Meta:** que `assess` separe `PASS`, `DISCARD_PIPELINE_RESULT` y `MISSING:` con el campo que falta.\n- **Éxito:** `retencion_cero` se descarta y `digest_en_blanco` devuelve `MISSING:artifact_digest`.\n- **Límites:** no supongas que los tags están cubiertos.",
        instruction:
          "S44-T1-B-E2 · 1. Ejecuta el starter y localiza los cuatro casos mal clasificados.\n2. Cuenta como hueco un campo ausente, `None` o un texto vacío, y conserva el 0 y el `False`.\n3. Aplica la regla completa de E1.\n4. Salida: una línea por caso.",
        hint: "`if not record[campo]` trataría igual un 0, un `False` y un texto vacío.",
        hints: [
          "`if not record[campo]` trataría igual un 0, un `False` y un texto vacío.",
          "Busca los huecos con `record.get(k) in (None, \"\")`. Después reutiliza las cinco condiciones de E1.",
        ],
        edgeCases: ["retención de 0 días", "digest en blanco", "campo ausente", "el caso CASO-PIU-044-1B es sintético"],
        tests: "Seis casos: un `PASS`, tres `DISCARD_PIPELINE_RESULT`, `MISSING:artifact_digest` y `MISSING:conditions_cover_tags`.",
        feedback:
          "Con 0 días alguien decidió no guardar nada, y esa decisión incumple la regla. Con el digest en blanco nadie decidió: hay que calcularlo. El primer caso se corrige en el workflow y el segundo, en la ficha.",
        retrospective:
          "El error clásico es escribir `True` en `conditions_cover_tags` para cerrar la ficha. Pregunta: ¿en qué archivo del repositorio mirarías si los tags están cubiertos? En E3 esa duda detiene la publicación.",
        starterCode: {
          language: 'python',
          title: "s44-t1-b-e2.py",
          code: `# CASO-PIU-044-1B · clasificar fichas de build (sintético)
# DEFECT: no ve los campos en blanco y le faltan reglas
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")

def assess(record: dict) -> str:
    required = {"case_id", "cache_key", "cache_miss_passes", "artifact_digest", "retention_days", "conditions_cover_tags"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["cache_miss_passes"] and record["artifact_digest"].startswith("sha256:")
    return "PASS" if ok else "DISCARD_PIPELINE_RESULT"

base = {
    "case_id": "CASO-PIU-044-1B", "cache_key": "lock-5f2a9c10", "cache_miss_passes": True,
    "artifact_digest": "sha256:" + "d" * 64, "retention_days": 14, "conditions_cover_tags": True,
}
casos = {
    "evidencia_ok": base,
    "clave_fija": {**base, "cache_key": "deps"},
    "retencion_cero": {**base, "retention_days": 0},
    "tags_sin_control": {**base, "conditions_cover_tags": False},
    "digest_en_blanco": {**base, "artifact_digest": ""},
    "sin_condiciones": {k: v for k, v in base.items() if k != "conditions_cover_tags"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t1-b-e2.py",
          code: `import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")

def assess(record: dict) -> str:
    required = {"case_id", "cache_key", "cache_miss_passes", "artifact_digest", "retention_days", "conditions_cover_tags"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        record["cache_key"].startswith("lock-")
        and record["cache_miss_passes"]
        and DIGEST.fullmatch(record["artifact_digest"]) is not None
        and record["retention_days"] >= 7
        and record["conditions_cover_tags"]
    )
    return "PASS" if ok else "DISCARD_PIPELINE_RESULT"

base = {
    "case_id": "CASO-PIU-044-1B", "cache_key": "lock-5f2a9c10", "cache_miss_passes": True,
    "artifact_digest": "sha256:" + "d" * 64, "retention_days": 14, "conditions_cover_tags": True,
}
casos = {
    "evidencia_ok": base,
    "clave_fija": {**base, "cache_key": "deps"},
    "retencion_cero": {**base, "retention_days": 0},
    "tags_sin_control": {**base, "conditions_cover_tags": False},
    "digest_en_blanco": {**base, "artifact_digest": ""},
    "sin_condiciones": {k: v for k, v in base.items() if k != "conditions_cover_tags"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `evidencia_ok PASS
clave_fija DISCARD_PIPELINE_RESULT
retencion_cero DISCARD_PIPELINE_RESULT
tags_sin_control DISCARD_PIPELINE_RESULT
digest_en_blanco MISSING:artifact_digest
sin_condiciones MISSING:conditions_cover_tags`,
        },
      },
      {
        id: "S44-T1-B-E3",
        subtopicId: "S44-T1-B",
        kind: "transfer",
        title: "Fail-closed: inspeccionar condiciones del workflow",
        preamble:
          "- **Contexto:** nadie recuerda si los tags de versión pasan por los mismos controles que `main`.\n- **Meta:** que `decide` devuelva `CONTINUE`, `DISCARD_PIPELINE_RESULT` o `INSPECT_WORKFLOW_CONDITION`.\n- **Éxito:** un build que solo funciona con la caché llena se descarta aunque la condición de los tags sea desconocida.\n- **Límites:** no escribas `True` en un campo que nadie comprobó.",
        instruction:
          "S44-T1-B-E3 · 1. Ejecuta el starter: las fichas con `None` siguen adelante o se juzgan sin mirarlo.\n2. Si `cache_miss_passes` es `False`, descarta el resultado primero.\n3. Con cualquier hueco, pide inspeccionar el workflow.\n4. Con la ficha completa, aplica la regla de E1.\n5. Salida: una decisión por caso.",
        hint: "`None` significa que nadie lo sabe; `False` significa que se comprobó y falla.",
        hints: [
          "`None` significa que nadie lo sabe; `False` significa que se comprobó y falla.",
          "Usa `is False` para la primera comprobación, porque `not None` también es `True`. Después van los huecos y la regla completa.",
        ],
        edgeCases: ["condición de tags en `None`", "build roto y condición desconocida a la vez", "el caso CASO-PIU-044-1B es sintético"],
        tests: "Cuatro casos: un `CONTINUE`, dos `DISCARD_PIPELINE_RESULT` y un `INSPECT_WORKFLOW_CONDITION`.",
        feedback:
          "Inspeccionar cuesta unos minutos de lectura; publicar por un tag sin controles puede llevar a producción un paquete que nadie probó. En el caso doble no hace falta inspeccionar nada: ese build ya no sirve.",
        retrospective:
          "El error clásico es rellenar el campo porque «en `main` siempre estuvo cubierto». Pregunta: ¿por qué un tag es un camino distinto de `main`? Lleva la respuesta a las condiciones de tu You Do.",
        starterCode: {
          language: 'python',
          title: "s44-t1-b-e3.py",
          code: `# CASO-PIU-044-1B · decidir sin conocer las condiciones (sintético)
# DEFECT: un campo en None no detiene nada y le faltan reglas
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")

def decide(record: dict) -> str:
    required = {"case_id", "cache_key", "cache_miss_passes", "artifact_digest", "retention_days", "conditions_cover_tags"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    ok = record["cache_miss_passes"] and record["artifact_digest"].startswith("sha256:")
    return "CONTINUE" if ok else "DISCARD_PIPELINE_RESULT"

base = {
    "case_id": "CASO-PIU-044-1B", "cache_key": "lock-5f2a9c10", "cache_miss_passes": True,
    "artifact_digest": "sha256:" + "d" * 64, "retention_days": 14, "conditions_cover_tags": True,
}
casos = {
    "evidencia_ok": base,
    "digest_cortado": {**base, "artifact_digest": "sha256:def"},
    "condicion_desconocida": {**base, "conditions_cover_tags": None},
    "roto_y_condicion_desconocida": {**base, "cache_miss_passes": False, "conditions_cover_tags": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t1-b-e3.py",
          code: `import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")

def decide(record: dict) -> str:
    required = {"case_id", "cache_key", "cache_miss_passes", "artifact_digest", "retention_days", "conditions_cover_tags"}
    if record.get("cache_miss_passes") is False:
        return "DISCARD_PIPELINE_RESULT"
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "INSPECT_WORKFLOW_CONDITION"
    ok = (
        record["cache_key"].startswith("lock-")
        and record["cache_miss_passes"]
        and DIGEST.fullmatch(record["artifact_digest"]) is not None
        and record["retention_days"] >= 7
        and record["conditions_cover_tags"]
    )
    return "CONTINUE" if ok else "DISCARD_PIPELINE_RESULT"

base = {
    "case_id": "CASO-PIU-044-1B", "cache_key": "lock-5f2a9c10", "cache_miss_passes": True,
    "artifact_digest": "sha256:" + "d" * 64, "retention_days": 14, "conditions_cover_tags": True,
}
casos = {
    "evidencia_ok": base,
    "digest_cortado": {**base, "artifact_digest": "sha256:def"},
    "condicion_desconocida": {**base, "conditions_cover_tags": None},
    "roto_y_condicion_desconocida": {**base, "cache_miss_passes": False, "conditions_cover_tags": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
          output: `evidencia_ok CONTINUE
digest_cortado DISCARD_PIPELINE_RESULT
condicion_desconocida INSPECT_WORKFLOW_CONDITION
roto_y_condicion_desconocida DISCARD_PIPELINE_RESULT`,
        },
      },
      {
        id: "S44-T2-A-E1",
        subtopicId: "S44-T2-A",
        kind: "guided",
        title: "Pin SHA y least privilege",
        preamble:
          "- **Contexto:** el revisor del workflow acepta `@v4` como versión fija y no mira los permisos.\n- **Meta:** comprobar el SHA completo, el permiso mínimo, los secretos encontrados y la revisión de dependencias.\n- **Éxito:** solo `minimo` imprime `PASS`.\n- **Límites:** no cambies los casos; el resultado de `full_sha_pin` se calcula con el texto de la referencia.",
        instruction:
          "S44-T2-A-E1 · 1. Ejecuta el starter y mira qué referencias da por fijadas.\n2. Corrige `full_sha_pin`: lo que sigue a la arroba son 40 caracteres hexadecimales y nada más.\n3. Exige que todos los permisos sean `read` o `none`, y que `secret_hits` valga 0.\n4. Salida: una línea por caso con `PASS` o `REVOKE_AND_ROTATE`.",
        hint: "Contar 40 caracteres no basta: un tag también puede medir 40.",
        hints: [
          "Contar 40 caracteres no basta: un tag también puede medir 40.",
          "`action_ref.partition(\"@\")[2]` es el texto que sigue a la arroba, y `re.compile(r\"[0-9a-f]{40}\")` con `fullmatch` (y `import re` arriba) lo comprueba entero. Para los permisos, compara `set(...values())` con `{\"read\", \"none\"}` usando `<=`.",
        ],
        edgeCases: ["tag de 40 caracteres", "SHA abreviado", "un solo permiso de escritura", "el caso CASO-PIU-044-2A es sintético"],
        tests: "Siete casos: `PASS` para `minimo` y `REVOKE_AND_ROTATE` para los otros seis.",
        feedback:
          "`tag_de_40_caracteres` engaña a quien solo mide el largo, y `sha_abreviado` podría coincidir mañana con otro commit. `escribe_paquetes` tiene la lectura correcta del repositorio y un permiso de más que nadie pidió.",
        retrospective:
          "El error clásico es confiar en que `@v4` no cambia. Pregunta: cuando actualices la action a una versión nueva, ¿qué revisas antes de copiar su SHA? En E2 verás un workflow sin ningún permiso y otro que no los declara.",
        starterCode: {
          language: 'python',
          title: "s44-t2-a-e1.py",
          code: `# CASO-PIU-044-2A · permisos, actions y secretos del workflow (sintético)
PIN = "b4ffde65f46336ab88eb53be808477a3936bae11"

def full_sha_pin(action_ref: str) -> bool:
    return "@" in action_ref

base = {
    "case_id": "CASO-PIU-044-2A", "token_permissions": {"contents": "read"},
    "action_ref": "actions/checkout@" + PIN, "secret_hits": 0, "dependency_review": True,
}
casos = {
    "minimo": base,
    "escribe_paquetes": {**base, "token_permissions": {"contents": "read", "packages": "write"}},
    "tag_movible": {**base, "action_ref": "actions/checkout@v4"},
    "sha_abreviado": {**base, "action_ref": "actions/checkout@" + PIN[:7]},
    "tag_de_40_caracteres": {**base, "action_ref": "acme/build@" + "release-" * 5},
    "secreto_en_el_log": {**base, "secret_hits": 1},
    "dependencia_insegura": {**base, "dependency_review": False},
}
for nombre, record in casos.items():
    # DEFECT: da por fijada cualquier referencia con arroba y no mira permisos ni secretos
    meets_contract = full_sha_pin(record["action_ref"]) and record["dependency_review"]
    status = "PASS" if meets_contract else "REVOKE_AND_ROTATE"
    print("S44-T2-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t2-a-e1.py",
          code: `import re

SHA = re.compile(r"[0-9a-f]{40}")
PIN = "b4ffde65f46336ab88eb53be808477a3936bae11"

def full_sha_pin(action_ref: str) -> bool:
    return SHA.fullmatch(action_ref.partition("@")[2]) is not None

base = {
    "case_id": "CASO-PIU-044-2A", "token_permissions": {"contents": "read"},
    "action_ref": "actions/checkout@" + PIN, "secret_hits": 0, "dependency_review": True,
}
casos = {
    "minimo": base,
    "escribe_paquetes": {**base, "token_permissions": {"contents": "read", "packages": "write"}},
    "tag_movible": {**base, "action_ref": "actions/checkout@v4"},
    "sha_abreviado": {**base, "action_ref": "actions/checkout@" + PIN[:7]},
    "tag_de_40_caracteres": {**base, "action_ref": "acme/build@" + "release-" * 5},
    "secreto_en_el_log": {**base, "secret_hits": 1},
    "dependencia_insegura": {**base, "dependency_review": False},
}
for nombre, record in casos.items():
    meets_contract = (
        set(record["token_permissions"].values()) <= {"read", "none"}
        and full_sha_pin(record["action_ref"])
        and record["secret_hits"] == 0
        and record["dependency_review"]
    )
    status = "PASS" if meets_contract else "REVOKE_AND_ROTATE"
    print("S44-T2-A", nombre, status)
`,
          output: `S44-T2-A minimo PASS
S44-T2-A escribe_paquetes REVOKE_AND_ROTATE
S44-T2-A tag_movible REVOKE_AND_ROTATE
S44-T2-A sha_abreviado REVOKE_AND_ROTATE
S44-T2-A tag_de_40_caracteres REVOKE_AND_ROTATE
S44-T2-A secreto_en_el_log REVOKE_AND_ROTATE
S44-T2-A dependencia_insegura REVOKE_AND_ROTATE`,
        },
      },
      {
        id: "S44-T2-A-E2",
        subtopicId: "S44-T2-A",
        kind: "independent",
        title: "Tres rutas de endurecimiento del workflow",
        preamble:
          "- **Contexto:** `permissions: {}` le quita todos los permisos al token. No escribir `permissions` deja el valor por defecto del repositorio, que quizá incluya escritura.\n- **Meta:** que `assess` separe `PASS`, `REVOKE_AND_ROTATE` y `MISSING:` con el campo que falta.\n- **Éxito:** `ningun_permiso` pasa y `permisos_sin_declarar` devuelve `MISSING:token_permissions`.\n- **Límites:** un diccionario vacío y 0 secretos son datos; no inventes la revisión de dependencias.",
        instruction:
          "S44-T2-A-E2 · 1. Ejecuta el starter y localiza los cuatro casos mal clasificados.\n2. Cuenta como hueco un campo ausente, `None` o un texto vacío.\n3. Reutiliza `full_sha_pin` corregida y la regla completa de E1.\n4. Salida: una línea por caso.",
        hint: "`{}` y `None` se parecen con `not`, y aquí significan lo contrario.",
        hints: [
          "`{}` y `None` se parecen con `not`, y aquí significan lo contrario.",
          "`record.get(k) in (None, \"\")` deja pasar `{}` y `0`. La regla de permisos ya aprueba un diccionario vacío, porque el conjunto vacío está contenido en cualquiera.",
        ],
        edgeCases: ["ningún permiso", "permisos sin declarar", "0 secretos encontrados", "el caso CASO-PIU-044-2A es sintético"],
        tests: "Siete casos: dos `PASS`, tres `REVOKE_AND_ROTATE`, `MISSING:token_permissions` y `MISSING:dependency_review`.",
        feedback:
          "El workflow sin permisos es el más seguro de la tabla y el que no los declara es una incógnita. Quien usa `not record[campo]` los trata igual y además rechaza el conteo de 0 secretos.",
        retrospective:
          "El error clásico es aprobar cuando `action_ref` tiene cualquier texto. Pregunta: ¿qué escribirías en `permissions` para un job que solo ejecuta tests? En E3 un secreto publicado no espera a que la ficha esté completa.",
        starterCode: {
          language: 'python',
          title: "s44-t2-a-e2.py",
          code: `# CASO-PIU-044-2A · clasificar fichas del workflow (sintético)
# DEFECT: cree fijada cualquier referencia, ignora permisos y no ve los None
PIN = "b4ffde65f46336ab88eb53be808477a3936bae11"

def full_sha_pin(action_ref: str) -> bool:
    return "@" in action_ref

def assess(record: dict) -> str:
    required = {"case_id", "token_permissions", "action_ref", "secret_hits", "dependency_review"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = full_sha_pin(record["action_ref"]) and record["dependency_review"]
    return "PASS" if ok else "REVOKE_AND_ROTATE"

base = {
    "case_id": "CASO-PIU-044-2A", "token_permissions": {"contents": "read"},
    "action_ref": "actions/checkout@" + PIN, "secret_hits": 0, "dependency_review": True,
}
casos = {
    "minimo": base,
    "ningun_permiso": {**base, "token_permissions": {}},
    "escribe_paquetes": {**base, "token_permissions": {"packages": "write"}},
    "tag_movible": {**base, "action_ref": "actions/checkout@v4"},
    "secreto_en_el_log": {**base, "secret_hits": 1},
    "permisos_sin_declarar": {**base, "token_permissions": None},
    "sin_revision": {k: v for k, v in base.items() if k != "dependency_review"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t2-a-e2.py",
          code: `import re

SHA = re.compile(r"[0-9a-f]{40}")
PIN = "b4ffde65f46336ab88eb53be808477a3936bae11"

def full_sha_pin(action_ref: str) -> bool:
    return SHA.fullmatch(action_ref.partition("@")[2]) is not None

def assess(record: dict) -> str:
    required = {"case_id", "token_permissions", "action_ref", "secret_hits", "dependency_review"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        set(record["token_permissions"].values()) <= {"read", "none"}
        and full_sha_pin(record["action_ref"])
        and record["secret_hits"] == 0
        and record["dependency_review"]
    )
    return "PASS" if ok else "REVOKE_AND_ROTATE"

base = {
    "case_id": "CASO-PIU-044-2A", "token_permissions": {"contents": "read"},
    "action_ref": "actions/checkout@" + PIN, "secret_hits": 0, "dependency_review": True,
}
casos = {
    "minimo": base,
    "ningun_permiso": {**base, "token_permissions": {}},
    "escribe_paquetes": {**base, "token_permissions": {"packages": "write"}},
    "tag_movible": {**base, "action_ref": "actions/checkout@v4"},
    "secreto_en_el_log": {**base, "secret_hits": 1},
    "permisos_sin_declarar": {**base, "token_permissions": None},
    "sin_revision": {k: v for k, v in base.items() if k != "dependency_review"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `minimo PASS
ningun_permiso PASS
escribe_paquetes REVOKE_AND_ROTATE
tag_movible REVOKE_AND_ROTATE
secreto_en_el_log REVOKE_AND_ROTATE
permisos_sin_declarar MISSING:token_permissions
sin_revision MISSING:dependency_review`,
        },
      },
      {
        id: "S44-T2-A-E3",
        subtopicId: "S44-T2-A",
        kind: "transfer",
        title: "Fail-closed: rotar o pedir SECURITY_APPROVAL",
        preamble:
          "- **Contexto:** un log público trae dos credenciales y la revisión de dependencias aún no se hizo.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REVOKE_AND_ROTATE` o `SECURITY_APPROVAL`.\n- **Éxito:** `secreto_y_sin_revision` se rota sin esperar la revisión.\n- **Límites:** no conviertas una revisión pendiente en `True`.",
        instruction:
          "S44-T2-A-E3 · 1. Ejecuta el starter: la ficha sin revisión sigue adelante.\n2. Si `secret_hits` es mayor que 0, rota antes de buscar huecos.\n3. Con cualquier hueco, pide la aprobación de seguridad.\n4. Con la ficha completa, aplica la regla de E1.\n5. Salida: una decisión por caso.",
        hint: "Mientras alguien completa la ficha, la credencial publicada sigue sirviendo a quien la copió.",
        hints: [
          "Mientras alguien completa la ficha, la credencial publicada sigue sirviendo a quien la copió.",
          "`if record.get(\"secret_hits\")` es verdadero con 1 o más y falso con 0 o `None`. Va antes de calcular `missing`.",
        ],
        edgeCases: ["revisión ausente", "permisos en `None`", "secreto publicado y revisión pendiente", "el caso CASO-PIU-044-2A es sintético"],
        tests: "Seis casos: un `CONTINUE`, tres `REVOKE_AND_ROTATE` y dos `SECURITY_APPROVAL`.",
        feedback:
          "Rotar es lo urgente porque el daño ya puede estar ocurriendo. La revisión pendiente también se hará, pero después: su respuesta no cambia que la credencial está expuesta.",
        retrospective:
          "El error clásico es borrar el log y seguir. Pregunta: ¿a quién avisas en tu equipo cuando hay que anular una credencial a las 11 de la noche? Escríbelo en el README de tu You Do.",
        starterCode: {
          language: 'python',
          title: "s44-t2-a-e3.py",
          code: `# CASO-PIU-044-2A · decidir con un secreto expuesto (sintético)
# DEFECT: las fichas incompletas siguen adelante y no se miran permisos ni secretos
PIN = "b4ffde65f46336ab88eb53be808477a3936bae11"

def full_sha_pin(action_ref: str) -> bool:
    return "@" in action_ref

def decide(record: dict) -> str:
    required = {"case_id", "token_permissions", "action_ref", "secret_hits", "dependency_review"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    ok = full_sha_pin(record["action_ref"]) and record["dependency_review"]
    return "CONTINUE" if ok else "REVOKE_AND_ROTATE"

base = {
    "case_id": "CASO-PIU-044-2A", "token_permissions": {"contents": "read"},
    "action_ref": "actions/checkout@" + PIN, "secret_hits": 0, "dependency_review": True,
}
casos = {
    "minimo": base,
    "escribe_paquetes": {**base, "token_permissions": {"packages": "write"}},
    "tag_movible": {**base, "action_ref": "actions/checkout@v4"},
    "sin_revision": {k: v for k, v in base.items() if k != "dependency_review"},
    "permisos_sin_declarar": {**base, "token_permissions": None},
    "secreto_y_sin_revision": {**base, "secret_hits": 2, "dependency_review": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t2-a-e3.py",
          code: `import re

SHA = re.compile(r"[0-9a-f]{40}")
PIN = "b4ffde65f46336ab88eb53be808477a3936bae11"

def full_sha_pin(action_ref: str) -> bool:
    return SHA.fullmatch(action_ref.partition("@")[2]) is not None

def decide(record: dict) -> str:
    required = {"case_id", "token_permissions", "action_ref", "secret_hits", "dependency_review"}
    if record.get("secret_hits"):
        return "REVOKE_AND_ROTATE"
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "SECURITY_APPROVAL"
    ok = (
        set(record["token_permissions"].values()) <= {"read", "none"}
        and full_sha_pin(record["action_ref"])
        and record["secret_hits"] == 0
        and record["dependency_review"]
    )
    return "CONTINUE" if ok else "REVOKE_AND_ROTATE"

base = {
    "case_id": "CASO-PIU-044-2A", "token_permissions": {"contents": "read"},
    "action_ref": "actions/checkout@" + PIN, "secret_hits": 0, "dependency_review": True,
}
casos = {
    "minimo": base,
    "escribe_paquetes": {**base, "token_permissions": {"packages": "write"}},
    "tag_movible": {**base, "action_ref": "actions/checkout@v4"},
    "sin_revision": {k: v for k, v in base.items() if k != "dependency_review"},
    "permisos_sin_declarar": {**base, "token_permissions": None},
    "secreto_y_sin_revision": {**base, "secret_hits": 2, "dependency_review": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
          output: `minimo CONTINUE
escribe_paquetes REVOKE_AND_ROTATE
tag_movible REVOKE_AND_ROTATE
sin_revision SECURITY_APPROVAL
permisos_sin_declarar SECURITY_APPROVAL
secreto_y_sin_revision REVOKE_AND_ROTATE`,
        },
      },
      {
        id: "S44-T2-B-E1",
        subtopicId: "S44-T2-B",
        kind: "guided",
        title: "Un solo digest en la cadena",
        preamble:
          "- **Contexto:** una versión salió con el inventario de la anterior, porque el revisor compara dos documentos de tres.\n- **Meta:** comprobar que el artefacto, el SBOM y la provenance comparten un digest completo y que la firma es válida.\n- **Éxito:** solo `misma_cadena` imprime `PASS`.\n- **Límites:** no cambies los digests de los casos.",
        instruction:
          "S44-T2-B-E1 · 1. Ejecuta el starter y mira qué casos aprueba de más.\n2. Compara los tres digests a la vez.\n3. Exige que el digest esté completo y que `attestation_valid` sea verdadero.\n4. Salida: una línea por caso con `PASS` o `REJECT_ATTESTATION`.",
        hint: "Un `set` elimina los repetidos: ¿cuántos elementos quedan si los tres digests son el mismo?",
        hints: [
          "Un `set` elimina los repetidos: ¿cuántos elementos quedan si los tres digests son el mismo?",
          "`len({a, b, c}) == 1` compara los tres. `DIGEST.fullmatch` sobre `artifact_digest` evita aprobar tres veces la palabra `latest`.",
        ],
        edgeCases: ["SBOM de otro build", "tres nombres iguales que no son un digest", "el caso CASO-PIU-044-2B es sintético"],
        tests: "Cinco casos: `PASS` para `misma_cadena` y `REJECT_ATTESTATION` para los otros cuatro.",
        feedback:
          "`tres_veces_latest` coincide en los tres campos y no identifica ningún archivo. `firma_invalida` tiene los digests correctos, pero nadie puede asegurar quién escribió esos documentos.",
        retrospective:
          "El error clásico es copiar el SBOM anterior porque la lista de paquetes no cambió. Pregunta: ¿qué responderías si alguien busca en ese SBOM una vulnerabilidad del build de hoy? En E2 faltará un documento.",
        starterCode: {
          language: 'python',
          title: "s44-t2-b-e1.py",
          code: `# CASO-PIU-044-2B · a qué archivo describe cada documento (sintético)
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
HOY, AYER = "sha256:" + "a" * 64, "sha256:" + "b" * 64

base = {
    "case_id": "CASO-PIU-044-2B", "artifact_digest": HOY, "sbom_subject": HOY,
    "provenance_subject": HOY, "attestation_valid": True,
}
casos = {
    "misma_cadena": base,
    "sbom_de_ayer": {**base, "sbom_subject": AYER},
    "provenance_ajena": {**base, "provenance_subject": AYER},
    "firma_invalida": {**base, "attestation_valid": False},
    "tres_veces_latest": {**base, "artifact_digest": "latest", "sbom_subject": "latest", "provenance_subject": "latest"},
}
for nombre, record in casos.items():
    # DEFECT: aprueba una versión con el SBOM de ayer y otra con la firma rota
    meets_contract = record["artifact_digest"] == record["provenance_subject"]
    status = "PASS" if meets_contract else "REJECT_ATTESTATION"
    print("S44-T2-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t2-b-e1.py",
          code: `import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
HOY, AYER = "sha256:" + "a" * 64, "sha256:" + "b" * 64

base = {
    "case_id": "CASO-PIU-044-2B", "artifact_digest": HOY, "sbom_subject": HOY,
    "provenance_subject": HOY, "attestation_valid": True,
}
casos = {
    "misma_cadena": base,
    "sbom_de_ayer": {**base, "sbom_subject": AYER},
    "provenance_ajena": {**base, "provenance_subject": AYER},
    "firma_invalida": {**base, "attestation_valid": False},
    "tres_veces_latest": {**base, "artifact_digest": "latest", "sbom_subject": "latest", "provenance_subject": "latest"},
}
for nombre, record in casos.items():
    meets_contract = (
        DIGEST.fullmatch(record["artifact_digest"]) is not None
        and len({record["artifact_digest"], record["sbom_subject"], record["provenance_subject"]}) == 1
        and record["attestation_valid"]
    )
    status = "PASS" if meets_contract else "REJECT_ATTESTATION"
    print("S44-T2-B", nombre, status)
`,
          output: `S44-T2-B misma_cadena PASS
S44-T2-B sbom_de_ayer REJECT_ATTESTATION
S44-T2-B provenance_ajena REJECT_ATTESTATION
S44-T2-B firma_invalida REJECT_ATTESTATION
S44-T2-B tres_veces_latest REJECT_ATTESTATION`,
        },
      },
      {
        id: "S44-T2-B-E2",
        subtopicId: "S44-T2-B",
        kind: "independent",
        title: "Tres rutas de attestation",
        preamble:
          "- **Contexto:** una firma que falló y una que nadie comprobó necesitan respuestas distintas.\n- **Meta:** que `assess` separe `PASS`, `REJECT_ATTESTATION` y `MISSING:` con los campos que faltan.\n- **Éxito:** `firma_invalida` se rechaza y `firma_sin_comprobar` devuelve `MISSING:attestation_valid`.\n- **Límites:** `False` es el resultado de una comprobación; no lo cuentes como hueco.",
        instruction:
          "S44-T2-B-E2 · 1. Ejecuta el starter y localiza los cuatro casos mal clasificados.\n2. Cuenta como hueco un campo ausente, `None` o un texto vacío.\n3. Aplica la regla completa de E1.\n4. Salida: una línea por caso.",
        hint: "Tres textos vacíos también son iguales entre sí.",
        hints: [
          "Tres textos vacíos también son iguales entre sí.",
          "Busca los huecos con `record.get(k) in (None, \"\")` antes de comparar los digests. Los nombres salen en orden alfabético por el `sorted`.",
        ],
        edgeCases: ["tres campos en blanco", "firma inválida frente a firma sin comprobar", "el caso CASO-PIU-044-2B es sintético"],
        tests: "Seis casos: un `PASS`, dos `REJECT_ATTESTATION` y tres `MISSING:` con sus campos.",
        feedback:
          "`todo_en_blanco` pasaría la comparación de los digests, porque tres vacíos son un solo elemento. Buscar los huecos primero evita aprobar una versión sin ningún documento.",
        retrospective:
          "El error clásico es escribir `True` en `attestation_valid` porque el archivo de la firma existe. Pregunta: ¿qué comando la comprueba en GitHub? En E3 decidirás qué hacer cuando nadie la comprobó.",
        starterCode: {
          language: 'python',
          title: "s44-t2-b-e2.py",
          code: `# CASO-PIU-044-2B · clasificar la evidencia de origen (sintético)
# DEFECT: compara dos documentos de tres y no ve los campos en blanco
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
HOY, AYER = "sha256:" + "a" * 64, "sha256:" + "b" * 64

def assess(record: dict) -> str:
    required = {"case_id", "artifact_digest", "sbom_subject", "provenance_subject", "attestation_valid"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["artifact_digest"] == record["provenance_subject"]
    return "PASS" if ok else "REJECT_ATTESTATION"

base = {
    "case_id": "CASO-PIU-044-2B", "artifact_digest": HOY, "sbom_subject": HOY,
    "provenance_subject": HOY, "attestation_valid": True,
}
casos = {
    "misma_cadena": base,
    "sbom_de_ayer": {**base, "sbom_subject": AYER},
    "firma_invalida": {**base, "attestation_valid": False},
    "sin_sbom": {**base, "sbom_subject": ""},
    "firma_sin_comprobar": {k: v for k, v in base.items() if k != "attestation_valid"},
    "todo_en_blanco": {**base, "artifact_digest": "", "sbom_subject": "", "provenance_subject": ""},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t2-b-e2.py",
          code: `import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
HOY, AYER = "sha256:" + "a" * 64, "sha256:" + "b" * 64

def assess(record: dict) -> str:
    required = {"case_id", "artifact_digest", "sbom_subject", "provenance_subject", "attestation_valid"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        DIGEST.fullmatch(record["artifact_digest"]) is not None
        and len({record["artifact_digest"], record["sbom_subject"], record["provenance_subject"]}) == 1
        and record["attestation_valid"]
    )
    return "PASS" if ok else "REJECT_ATTESTATION"

base = {
    "case_id": "CASO-PIU-044-2B", "artifact_digest": HOY, "sbom_subject": HOY,
    "provenance_subject": HOY, "attestation_valid": True,
}
casos = {
    "misma_cadena": base,
    "sbom_de_ayer": {**base, "sbom_subject": AYER},
    "firma_invalida": {**base, "attestation_valid": False},
    "sin_sbom": {**base, "sbom_subject": ""},
    "firma_sin_comprobar": {k: v for k, v in base.items() if k != "attestation_valid"},
    "todo_en_blanco": {**base, "artifact_digest": "", "sbom_subject": "", "provenance_subject": ""},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `misma_cadena PASS
sbom_de_ayer REJECT_ATTESTATION
firma_invalida REJECT_ATTESTATION
sin_sbom MISSING:sbom_subject
firma_sin_comprobar MISSING:attestation_valid
todo_en_blanco MISSING:artifact_digest,provenance_subject,sbom_subject`,
        },
      },
      {
        id: "S44-T2-B-E3",
        subtopicId: "S44-T2-B",
        kind: "transfer",
        title: "Fail-closed: rebuild de provenance",
        preamble:
          "- **Contexto:** a una versión le falta la comprobación de la firma, y otra la tiene rota y además perdió su SBOM.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REJECT_ATTESTATION` o `REBUILD_PROVENANCE`.\n- **Éxito:** la firma rota se rechaza aunque también falte el SBOM.\n- **Límites:** no copies el SBOM de otra versión para completar la ficha.",
        instruction:
          "S44-T2-B-E3 · 1. Ejecuta el starter: lo que falta sigue adelante.\n2. Si `attestation_valid` es `False`, rechaza primero.\n3. Con cualquier hueco, pide reconstruir la evidencia.\n4. Con la ficha completa, aplica la regla de E1.\n5. Salida: una decisión por caso.",
        hint: "Una firma rota puede indicar que alguien cambió el archivo, y un SBOM nuevo no lo explica.",
        hints: [
          "Una firma rota puede indicar que alguien cambió el archivo, y un SBOM nuevo no lo explica.",
          "Compara con `is False`, porque `None` significa que nadie la comprobó. Después van los huecos y la regla completa.",
        ],
        edgeCases: ["firma en `None`", "firma inválida y SBOM en blanco", "el caso CASO-PIU-044-2B es sintético"],
        tests: "Cuatro casos: un `CONTINUE`, dos `REJECT_ATTESTATION` y un `REBUILD_PROVENANCE`.",
        feedback:
          "Reconstruir la evidencia sirve cuando falta un documento. Si la firma ya falló, construir papeles nuevos para el mismo archivo taparía la señal; se rechaza la versión y se investiga.",
        retrospective:
          "El error clásico es seguir porque «el código casi no cambió». Pregunta: ¿qué parte de la cadena rompe un solo carácter distinto en el wheel? Esta comprobación vuelve en el You Do.",
        starterCode: {
          language: 'python',
          title: "s44-t2-b-e3.py",
          code: `# CASO-PIU-044-2B · decidir con evidencia incompleta (sintético)
# DEFECT: la ficha con huecos sigue adelante y no mira el SBOM ni la firma
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
HOY, AYER = "sha256:" + "a" * 64, "sha256:" + "b" * 64

def decide(record: dict) -> str:
    required = {"case_id", "artifact_digest", "sbom_subject", "provenance_subject", "attestation_valid"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    ok = record["artifact_digest"] == record["provenance_subject"]
    return "CONTINUE" if ok else "REJECT_ATTESTATION"

base = {
    "case_id": "CASO-PIU-044-2B", "artifact_digest": HOY, "sbom_subject": HOY,
    "provenance_subject": HOY, "attestation_valid": True,
}
casos = {
    "misma_cadena": base,
    "sbom_de_ayer": {**base, "sbom_subject": AYER},
    "firma_sin_comprobar": {**base, "attestation_valid": None},
    "firma_invalida_y_sin_sbom": {**base, "attestation_valid": False, "sbom_subject": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t2-b-e3.py",
          code: `import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
HOY, AYER = "sha256:" + "a" * 64, "sha256:" + "b" * 64

def decide(record: dict) -> str:
    required = {"case_id", "artifact_digest", "sbom_subject", "provenance_subject", "attestation_valid"}
    if record.get("attestation_valid") is False:
        return "REJECT_ATTESTATION"
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "REBUILD_PROVENANCE"
    ok = (
        DIGEST.fullmatch(record["artifact_digest"]) is not None
        and len({record["artifact_digest"], record["sbom_subject"], record["provenance_subject"]}) == 1
        and record["attestation_valid"]
    )
    return "CONTINUE" if ok else "REJECT_ATTESTATION"

base = {
    "case_id": "CASO-PIU-044-2B", "artifact_digest": HOY, "sbom_subject": HOY,
    "provenance_subject": HOY, "attestation_valid": True,
}
casos = {
    "misma_cadena": base,
    "sbom_de_ayer": {**base, "sbom_subject": AYER},
    "firma_sin_comprobar": {**base, "attestation_valid": None},
    "firma_invalida_y_sin_sbom": {**base, "attestation_valid": False, "sbom_subject": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
          output: `misma_cadena CONTINUE
sbom_de_ayer REJECT_ATTESTATION
firma_sin_comprobar REBUILD_PROVENANCE
firma_invalida_y_sin_sbom REJECT_ATTESTATION`,
        },
      },
      {
        id: "S44-T3-A-E1",
        subtopicId: "S44-T3-A",
        kind: "guided",
        title: "Mismo digest y aprobación independiente",
        preamble:
          "- **Contexto:** producción recibió un paquete reconstruido que nadie había probado, con una firma en regla.\n- **Meta:** exigir origen `staging`, destino `production`, una firma ajena y el mismo digest completo.\n- **Éxito:** solo `mismo_digest` imprime `PASS`.\n- **Límites:** no cambies los casos; el campo `author` dice quién escribió el cambio.",
        instruction:
          "S44-T3-A-E1 · 1. Ejecuta el starter y mira qué peticiones aprueba de más.\n2. Comprueba el origen y el destino.\n3. Exige que quien aprueba no sea quien escribió el cambio.\n4. Exige un digest completo e igual en `tested_digest` y `promoted_digest`.\n5. Salida: una línea por caso con `PASS` o `DENY_PROMOTION`.",
        hint: "La firma existe en `autoaprobado`; lo que falla es de quién es.",
        hints: [
          "La firma existe en `autoaprobado`; lo que falla es de quién es.",
          "Son cinco condiciones unidas con `and`. Para la firma, compara `approved_by` con `author`; para el digest, usa `DIGEST.fullmatch` y después la igualdad.",
        ],
        edgeCases: ["la autora se aprueba a sí misma", "digests distintos con firma válida", "la palabra `latest` en los dos campos", "el caso CASO-PIU-044-3A es sintético"],
        tests: "Seis casos: `PASS` para `mismo_digest` y `DENY_PROMOTION` para los otros cinco.",
        feedback:
          "En `reconstruido`, `release-owner` firmó un archivo y a producción iba otro. En `dos_veces_latest` los textos coinciden, pero ese nombre puede apuntar a otro paquete entre la prueba y la promoción.",
        retrospective:
          "El error clásico es aprobar porque la persona es de confianza. Pregunta: ¿qué le mostrarías a quien aprueba para que compruebe el digest en un minuto? En E2 la firma todavía no habrá llegado.",
        starterCode: {
          language: 'python',
          title: "s44-t3-a-e1.py",
          code: `# CASO-PIU-044-3A · peticiones para pasar a producción (sintético)
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
PROBADO, OTRO = "sha256:" + "a" * 64, "sha256:" + "b" * 64

base = {
    "case_id": "CASO-PIU-044-3A", "source_env": "staging", "target_env": "production",
    "author": "autora", "approved_by": "release-owner",
    "tested_digest": PROBADO, "promoted_digest": PROBADO,
}
casos = {
    "mismo_digest": base,
    "directo_desde_dev": {**base, "source_env": "dev"},
    "destino_equivocado": {**base, "target_env": "dev"},
    "autoaprobado": {**base, "approved_by": "autora"},
    "reconstruido": {**base, "promoted_digest": OTRO},
    "dos_veces_latest": {**base, "tested_digest": "latest", "promoted_digest": "latest"},
}
for nombre, record in casos.items():
    # DEFECT: basta que alguien firme, sea quien sea y firme lo que firme
    meets_contract = bool(record["approved_by"]) and record["target_env"] == "production"
    status = "PASS" if meets_contract else "DENY_PROMOTION"
    print("S44-T3-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t3-a-e1.py",
          code: `import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
PROBADO, OTRO = "sha256:" + "a" * 64, "sha256:" + "b" * 64

base = {
    "case_id": "CASO-PIU-044-3A", "source_env": "staging", "target_env": "production",
    "author": "autora", "approved_by": "release-owner",
    "tested_digest": PROBADO, "promoted_digest": PROBADO,
}
casos = {
    "mismo_digest": base,
    "directo_desde_dev": {**base, "source_env": "dev"},
    "destino_equivocado": {**base, "target_env": "dev"},
    "autoaprobado": {**base, "approved_by": "autora"},
    "reconstruido": {**base, "promoted_digest": OTRO},
    "dos_veces_latest": {**base, "tested_digest": "latest", "promoted_digest": "latest"},
}
for nombre, record in casos.items():
    meets_contract = (
        record["source_env"] == "staging"
        and record["target_env"] == "production"
        and record["approved_by"] != record["author"]
        and DIGEST.fullmatch(record["tested_digest"]) is not None
        and record["tested_digest"] == record["promoted_digest"]
    )
    status = "PASS" if meets_contract else "DENY_PROMOTION"
    print("S44-T3-A", nombre, status)
`,
          output: `S44-T3-A mismo_digest PASS
S44-T3-A directo_desde_dev DENY_PROMOTION
S44-T3-A destino_equivocado DENY_PROMOTION
S44-T3-A autoaprobado DENY_PROMOTION
S44-T3-A reconstruido DENY_PROMOTION
S44-T3-A dos_veces_latest DENY_PROMOTION`,
        },
      },
      {
        id: "S44-T3-A-E2",
        subtopicId: "S44-T3-A",
        kind: "independent",
        title: "Tres rutas de promoción",
        preamble:
          "- **Contexto:** una firma pendiente se resuelve esperando; una autoaprobación, buscando a otra persona.\n- **Meta:** que `assess` separe `PASS`, `DENY_PROMOTION` y `MISSING:` con el campo que falta.\n- **Éxito:** `firma_pendiente` devuelve `MISSING:approved_by` y `autoaprobado`, `DENY_PROMOTION`.\n- **Límites:** no escribas un digest ni una firma para completar la ficha.",
        instruction:
          "S44-T3-A-E2 · 1. Ejecuta el starter y localiza los tres casos mal clasificados.\n2. Cuenta como hueco un campo ausente, `None` o un texto vacío.\n3. Aplica la regla completa de E1.\n4. Salida: una línea por caso.",
        hint: "Con la firma en blanco, la condición `approved_by != author` es verdadera.",
        hints: [
          "Con la firma en blanco, la condición `approved_by != author` es verdadera.",
          "Por eso los huecos van antes: `record.get(k) in (None, \"\")` encuentra la firma pendiente y el digest ausente, y la regla de E1 decide el resto.",
        ],
        edgeCases: ["firma en blanco", "digest ausente", "el caso CASO-PIU-044-3A es sintético"],
        tests: "Cinco casos: un `PASS`, dos `DENY_PROMOTION`, `MISSING:approved_by` y `MISSING:promoted_digest`.",
        feedback:
          "Sin la búsqueda de huecos, la regla de E1 aprobaría `firma_pendiente`: un texto vacío es distinto de `autora`. Es un caso en que añadir una condición correcta abre un hueco nuevo.",
        retrospective:
          "El error clásico es inventar el digest para cerrar la petición. Pregunta: ¿de qué paso del pipeline debería salir `promoted_digest` para que nadie lo escriba a mano? En E3 pedirás lo que falta a quien puede darlo.",
        starterCode: {
          language: 'python',
          title: "s44-t3-a-e2.py",
          code: `# CASO-PIU-044-3A · clasificar peticiones de promoción (sintético)
# DEFECT: no compara digests ni autores, y no ve la firma en blanco
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
PROBADO, OTRO = "sha256:" + "a" * 64, "sha256:" + "b" * 64

def assess(record: dict) -> str:
    required = {"case_id", "source_env", "target_env", "author", "approved_by", "tested_digest", "promoted_digest"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = bool(record["approved_by"]) and record["target_env"] == "production"
    return "PASS" if ok else "DENY_PROMOTION"

base = {
    "case_id": "CASO-PIU-044-3A", "source_env": "staging", "target_env": "production",
    "author": "autora", "approved_by": "release-owner",
    "tested_digest": PROBADO, "promoted_digest": PROBADO,
}
casos = {
    "mismo_digest": base,
    "autoaprobado": {**base, "approved_by": "autora"},
    "reconstruido": {**base, "promoted_digest": OTRO},
    "firma_pendiente": {**base, "approved_by": ""},
    "sin_digest": {k: v for k, v in base.items() if k != "promoted_digest"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t3-a-e2.py",
          code: `import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
PROBADO, OTRO = "sha256:" + "a" * 64, "sha256:" + "b" * 64

def assess(record: dict) -> str:
    required = {"case_id", "source_env", "target_env", "author", "approved_by", "tested_digest", "promoted_digest"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        record["source_env"] == "staging"
        and record["target_env"] == "production"
        and record["approved_by"] != record["author"]
        and DIGEST.fullmatch(record["tested_digest"]) is not None
        and record["tested_digest"] == record["promoted_digest"]
    )
    return "PASS" if ok else "DENY_PROMOTION"

base = {
    "case_id": "CASO-PIU-044-3A", "source_env": "staging", "target_env": "production",
    "author": "autora", "approved_by": "release-owner",
    "tested_digest": PROBADO, "promoted_digest": PROBADO,
}
casos = {
    "mismo_digest": base,
    "autoaprobado": {**base, "approved_by": "autora"},
    "reconstruido": {**base, "promoted_digest": OTRO},
    "firma_pendiente": {**base, "approved_by": ""},
    "sin_digest": {k: v for k, v in base.items() if k != "promoted_digest"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `mismo_digest PASS
autoaprobado DENY_PROMOTION
reconstruido DENY_PROMOTION
firma_pendiente MISSING:approved_by
sin_digest MISSING:promoted_digest`,
        },
      },
      {
        id: "S44-T3-A-E3",
        subtopicId: "S44-T3-A",
        kind: "transfer",
        title: "Fail-closed: pedir aprobación de release",
        preamble:
          "- **Contexto:** a `release-owner` le llegan peticiones de firma para paquetes que no son los que se probaron.\n- **Meta:** que `decide` devuelva `CONTINUE`, `DENY_PROMOTION` o `REQUEST_RELEASE_APPROVAL`.\n- **Éxito:** `reconstruido_sin_firma` se niega sin pedirle la firma a nadie.\n- **Límites:** no promuevas mientras la firma esté pendiente.",
        instruction:
          "S44-T3-A-E3 · 1. Ejecuta el starter: la petición sin digest sigue adelante.\n2. Si los dos digests están escritos y son distintos, niega primero.\n3. Con cualquier hueco, solicita la aprobación.\n4. Con la ficha completa, aplica la regla de E1.\n5. Salida: una decisión por caso.",
        hint: "Pedir una firma para un paquete equivocado gasta la atención de quien aprueba.",
        hints: [
          "Pedir una firma para un paquete equivocado gasta la atención de quien aprueba.",
          "Forma un conjunto con los dos digests y quítale `None` y el texto vacío: si queda más de uno, no coinciden. Después van los huecos y la regla completa.",
        ],
        edgeCases: ["firma pendiente", "digest ausente", "digest equivocado y firma pendiente", "el caso CASO-PIU-044-3A es sintético"],
        tests: "Seis casos: un `CONTINUE`, tres `DENY_PROMOTION` y dos `REQUEST_RELEASE_APPROVAL`.",
        feedback:
          "Cuando falta un digest no se puede afirmar que sean distintos, así que `sin_digest` se pregunta en lugar de negarse. En el caso doble sí hay dos valores y no coinciden: ninguna firma lo arregla.",
        retrospective:
          "El error clásico es seguir «mientras llega la firma». Pregunta: ¿qué tres datos pondrías en el mensaje con que pides la aprobación? Los necesitarás en el You Do.",
        starterCode: {
          language: 'python',
          title: "s44-t3-a-e3.py",
          code: `# CASO-PIU-044-3A · decidir antes de tener la firma (sintético)
# DEFECT: la petición incompleta sigue adelante y no se comparan digests
import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
PROBADO, OTRO = "sha256:" + "a" * 64, "sha256:" + "b" * 64

def decide(record: dict) -> str:
    required = {"case_id", "source_env", "target_env", "author", "approved_by", "tested_digest", "promoted_digest"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    ok = bool(record["approved_by"]) and record["target_env"] == "production"
    return "CONTINUE" if ok else "DENY_PROMOTION"

base = {
    "case_id": "CASO-PIU-044-3A", "source_env": "staging", "target_env": "production",
    "author": "autora", "approved_by": "release-owner",
    "tested_digest": PROBADO, "promoted_digest": PROBADO,
}
casos = {
    "mismo_digest": base,
    "directo_desde_dev": {**base, "source_env": "dev"},
    "autoaprobado": {**base, "approved_by": "autora"},
    "firma_pendiente": {**base, "approved_by": ""},
    "sin_digest": {**base, "promoted_digest": None},
    "reconstruido_sin_firma": {**base, "promoted_digest": OTRO, "approved_by": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t3-a-e3.py",
          code: `import re

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
PROBADO, OTRO = "sha256:" + "a" * 64, "sha256:" + "b" * 64

def decide(record: dict) -> str:
    required = {"case_id", "source_env", "target_env", "author", "approved_by", "tested_digest", "promoted_digest"}
    digests = {record.get("tested_digest"), record.get("promoted_digest")} - {None, ""}
    if len(digests) > 1:
        return "DENY_PROMOTION"
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "REQUEST_RELEASE_APPROVAL"
    ok = (
        record["source_env"] == "staging"
        and record["target_env"] == "production"
        and record["approved_by"] != record["author"]
        and DIGEST.fullmatch(record["tested_digest"]) is not None
        and record["tested_digest"] == record["promoted_digest"]
    )
    return "CONTINUE" if ok else "DENY_PROMOTION"

base = {
    "case_id": "CASO-PIU-044-3A", "source_env": "staging", "target_env": "production",
    "author": "autora", "approved_by": "release-owner",
    "tested_digest": PROBADO, "promoted_digest": PROBADO,
}
casos = {
    "mismo_digest": base,
    "directo_desde_dev": {**base, "source_env": "dev"},
    "autoaprobado": {**base, "approved_by": "autora"},
    "firma_pendiente": {**base, "approved_by": ""},
    "sin_digest": {**base, "promoted_digest": None},
    "reconstruido_sin_firma": {**base, "promoted_digest": OTRO, "approved_by": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
          output: `mismo_digest CONTINUE
directo_desde_dev DENY_PROMOTION
autoaprobado DENY_PROMOTION
firma_pendiente REQUEST_RELEASE_APPROVAL
sin_digest REQUEST_RELEASE_APPROVAL
reconstruido_sin_firma DENY_PROMOTION`,
        },
      },
      {
        id: "S44-T3-B-E1",
        subtopicId: "S44-T3-B",
        kind: "guided",
        title: "Canary bajo umbral y rollback en RTO",
        preamble:
          "- **Contexto:** el canary atiende el 10 % del tráfico. El control actual lo deja crecer aunque nadie haya probado cómo volver atrás.\n- **Meta:** exigir migración compatible, tasa dentro del umbral y un rollback ensayado que quepa en el RTO.\n- **Éxito:** `sano`, `justo_en_el_umbral` y `rollback_en_120_s` imprimen `PASS`.\n- **Límites:** no cambies las tasas ni los segundos; los dos límites se aceptan.",
        instruction:
          "S44-T3-B-E1 · 1. Ejecuta el starter y anota los cuatro casos mal clasificados.\n2. Acepta la tasa que coincide con el umbral.\n3. Añade la migración, el ensayo y la comparación con el RTO.\n4. Salida: una línea por caso con `PASS` o `ROLLBACK_RELEASE`.",
        hint: "Un canary sano no dice cuánto tardarías en volver atrás.",
        hints: [
          "Un canary sano no dice cuánto tardarías en volver atrás.",
          "Son cuatro condiciones unidas con `and`, y las dos comparaciones con un límite usan `<=`.",
        ],
        edgeCases: ["tasa igual al umbral", "rollback igual al RTO", "ensayo que no se hizo", "el caso CASO-PIU-044-3B es sintético"],
        tests: "Siete casos: tres `PASS` y cuatro `ROLLBACK_RELEASE`.",
        feedback:
          "Tres casos tienen una tasa excelente y se retiran igual. Mientras solo el 10 % usa la versión nueva, volver atrás es barato; descubrir en pleno incidente que el rollback tarda 500 segundos no lo es.",
        retrospective:
          "El error clásico es mirar solo la tasa de error. Pregunta: si la migración ya borró una columna, ¿por qué volver al código anterior no basta? En E2 el canary tendrá 0 errores y otro no tendrá medición.",
        starterCode: {
          language: 'python',
          title: "s44-t3-b-e1.py",
          code: `# CASO-PIU-044-3B · canary y ensayo de rollback (sintético)
base = {
    "case_id": "CASO-PIU-044-3B", "migration_compatible": True,
    "canary_error_rate": 0.004, "max_error_rate": 0.01,
    "rollback_tested": True, "rollback_seconds": 75, "rto_seconds": 120,
}
casos = {
    "sano": base,
    "justo_en_el_umbral": {**base, "canary_error_rate": 0.01},
    "sobre_el_umbral": {**base, "canary_error_rate": 0.08},
    "migracion_incompatible": {**base, "migration_compatible": False},
    "rollback_sin_ensayar": {**base, "rollback_tested": False},
    "rollback_en_120_s": {**base, "rollback_seconds": 120},
    "rollback_en_500_s": {**base, "rollback_seconds": 500},
}
for nombre, record in casos.items():
    # DEFECT: solo mira la tasa de error, y rechaza la que está justo en el límite
    meets_contract = record["canary_error_rate"] < record["max_error_rate"]
    status = "PASS" if meets_contract else "ROLLBACK_RELEASE"
    print("S44-T3-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t3-b-e1.py",
          code: `base = {
    "case_id": "CASO-PIU-044-3B", "migration_compatible": True,
    "canary_error_rate": 0.004, "max_error_rate": 0.01,
    "rollback_tested": True, "rollback_seconds": 75, "rto_seconds": 120,
}
casos = {
    "sano": base,
    "justo_en_el_umbral": {**base, "canary_error_rate": 0.01},
    "sobre_el_umbral": {**base, "canary_error_rate": 0.08},
    "migracion_incompatible": {**base, "migration_compatible": False},
    "rollback_sin_ensayar": {**base, "rollback_tested": False},
    "rollback_en_120_s": {**base, "rollback_seconds": 120},
    "rollback_en_500_s": {**base, "rollback_seconds": 500},
}
for nombre, record in casos.items():
    meets_contract = (
        record["migration_compatible"]
        and record["canary_error_rate"] <= record["max_error_rate"]
        and record["rollback_tested"]
        and record["rollback_seconds"] <= record["rto_seconds"]
    )
    status = "PASS" if meets_contract else "ROLLBACK_RELEASE"
    print("S44-T3-B", nombre, status)
`,
          output: `S44-T3-B sano PASS
S44-T3-B justo_en_el_umbral PASS
S44-T3-B sobre_el_umbral ROLLBACK_RELEASE
S44-T3-B migracion_incompatible ROLLBACK_RELEASE
S44-T3-B rollback_sin_ensayar ROLLBACK_RELEASE
S44-T3-B rollback_en_120_s PASS
S44-T3-B rollback_en_500_s ROLLBACK_RELEASE`,
        },
      },
      {
        id: "S44-T3-B-E2",
        subtopicId: "S44-T3-B",
        kind: "independent",
        title: "Tres rutas de canary y rollback",
        preamble:
          "- **Contexto:** una tasa de 0.0 es una medición; una tasa en `None` significa que nadie midió.\n- **Meta:** que `assess` separe `PASS`, `ROLLBACK_RELEASE` y `MISSING:` con el campo que falta.\n- **Éxito:** `cero_errores` pasa y `sin_medicion` devuelve `MISSING:canary_error_rate`.\n- **Límites:** no supongas un RTO ni una tasa.",
        instruction:
          "S44-T3-B-E2 · 1. Ejecuta el starter y localiza los dos casos mal clasificados.\n2. Cuenta como hueco un campo ausente, `None` o un texto vacío, y conserva el 0.0.\n3. Aplica la regla completa de E1.\n4. Salida: una línea por caso.",
        hint: "`None or 0` vale 0, así que el starter convierte la falta de medición en un canary perfecto.",
        hints: [
          "`None or 0` vale 0, así que el starter convierte la falta de medición en un canary perfecto.",
          "`record.get(k) in (None, \"\")` conserva el 0.0. Con la ficha completa, usa las cuatro condiciones de E1.",
        ],
        edgeCases: ["tasa 0.0", "tasa en `None`", "RTO ausente", "el caso CASO-PIU-044-3B es sintético"],
        tests: "Seis casos: dos `PASS`, dos `ROLLBACK_RELEASE`, `MISSING:canary_error_rate` y `MISSING:rto_seconds`.",
        feedback:
          "`rollback_en_500_s` tiene todos los datos y uno no cumple. `sin_rto` puede tener un rollback de 75 segundos y nadie sabe si 75 es rápido, porque falta el límite con que se compara.",
        retrospective:
          "El error clásico es ampliar el tráfico cuando el tablero no muestra datos. Pregunta: ¿qué diferencia hay entre 0 errores en 1000 solicitudes y 0 errores en ninguna? En E3 un canary con errores tampoco tiene RTO.",
        starterCode: {
          language: 'python',
          title: "s44-t3-b-e2.py",
          code: `# CASO-PIU-044-3B · clasificar canarys (sintético)
# DEFECT: un canary sin medir pasa por sano, y solo se mira la tasa
def assess(record: dict) -> str:
    required = {"case_id", "migration_compatible", "canary_error_rate", "max_error_rate", "rollback_tested", "rollback_seconds", "rto_seconds"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (record["canary_error_rate"] or 0) < record["max_error_rate"]
    return "PASS" if ok else "ROLLBACK_RELEASE"

base = {
    "case_id": "CASO-PIU-044-3B", "migration_compatible": True,
    "canary_error_rate": 0.004, "max_error_rate": 0.01,
    "rollback_tested": True, "rollback_seconds": 75, "rto_seconds": 120,
}
casos = {
    "sano": base,
    "cero_errores": {**base, "canary_error_rate": 0.0},
    "sobre_el_umbral": {**base, "canary_error_rate": 0.08},
    "rollback_en_500_s": {**base, "rollback_seconds": 500},
    "sin_medicion": {**base, "canary_error_rate": None},
    "sin_rto": {k: v for k, v in base.items() if k != "rto_seconds"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t3-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "migration_compatible", "canary_error_rate", "max_error_rate", "rollback_tested", "rollback_seconds", "rto_seconds"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        record["migration_compatible"]
        and record["canary_error_rate"] <= record["max_error_rate"]
        and record["rollback_tested"]
        and record["rollback_seconds"] <= record["rto_seconds"]
    )
    return "PASS" if ok else "ROLLBACK_RELEASE"

base = {
    "case_id": "CASO-PIU-044-3B", "migration_compatible": True,
    "canary_error_rate": 0.004, "max_error_rate": 0.01,
    "rollback_tested": True, "rollback_seconds": 75, "rto_seconds": 120,
}
casos = {
    "sano": base,
    "cero_errores": {**base, "canary_error_rate": 0.0},
    "sobre_el_umbral": {**base, "canary_error_rate": 0.08},
    "rollback_en_500_s": {**base, "rollback_seconds": 500},
    "sin_medicion": {**base, "canary_error_rate": None},
    "sin_rto": {k: v for k, v in base.items() if k != "rto_seconds"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `sano PASS
cero_errores PASS
sobre_el_umbral ROLLBACK_RELEASE
rollback_en_500_s ROLLBACK_RELEASE
sin_medicion MISSING:canary_error_rate
sin_rto MISSING:rto_seconds`,
        },
      },
      {
        id: "S44-T3-B-E3",
        subtopicId: "S44-T3-B",
        kind: "transfer",
        title: "Fail-closed: pausar canary sin RTO",
        preamble:
          "- **Contexto:** pausar deja el canary en el 10 %. Eso sirve si falta un dato, y no si esas personas ya están viendo errores.\n- **Meta:** que `decide` devuelva `CONTINUE`, `ROLLBACK_RELEASE` o `PAUSE_CANARY`.\n- **Éxito:** el canary con 8 % de errores vuelve atrás aunque nadie haya escrito el RTO.\n- **Límites:** no inventes un RTO para cerrar la ficha.",
        instruction:
          "S44-T3-B-E3 · 1. Ejecuta el starter: los casos sin datos siguen adelante.\n2. Si hay tasa y umbral, y la tasa lo supera, vuelve atrás primero.\n3. Con cualquier hueco, pausa el canary.\n4. Con la ficha completa, aplica la regla de E1.\n5. Salida: una decisión por caso.",
        hint: "Mientras alguien busca el RTO, una de cada doce solicitudes del canary falla.",
        hints: [
          "Mientras alguien busca el RTO, una de cada doce solicitudes del canary falla.",
          "Lee la tasa y el umbral con `.get` y compáralos solo si ninguno es `None`. Después van los huecos y la regla completa.",
        ],
        edgeCases: ["RTO ausente", "medición ausente", "tasa alta y RTO ausente", "el caso CASO-PIU-044-3B es sintético"],
        tests: "Seis casos: un `CONTINUE`, tres `ROLLBACK_RELEASE` y dos `PAUSE_CANARY`.",
        feedback:
          "Sin RTO y con el canary sano, pausar no perjudica a nadie y da tiempo a completar el dato. Con el 8 % de errores la pausa mantiene el daño, así que se vuelve atrás y el RTO se escribe después.",
        retrospective:
          "El error clásico es seguir «porque el error todavía no superó el umbral» sin saber cuánto tarda la vuelta. Pregunta: ¿qué dos líneas de log prueban el tiempo de tu ensayo de rollback? Las usarás en el You Do.",
        starterCode: {
          language: 'python',
          title: "s44-t3-b-e3.py",
          code: `# CASO-PIU-044-3B · decidir con un dato ausente (sintético)
# DEFECT: sin datos el canary sigue adelante, y solo mira la tasa
def decide(record: dict) -> str:
    required = {"case_id", "migration_compatible", "canary_error_rate", "max_error_rate", "rollback_tested", "rollback_seconds", "rto_seconds"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    ok = (record["canary_error_rate"] or 0) < record["max_error_rate"]
    return "CONTINUE" if ok else "ROLLBACK_RELEASE"

base = {
    "case_id": "CASO-PIU-044-3B", "migration_compatible": True,
    "canary_error_rate": 0.004, "max_error_rate": 0.01,
    "rollback_tested": True, "rollback_seconds": 75, "rto_seconds": 120,
}
casos = {
    "sano": base,
    "migracion_incompatible": {**base, "migration_compatible": False},
    "rollback_sin_ensayar": {**base, "rollback_tested": False},
    "sin_rto": {k: v for k, v in base.items() if k != "rto_seconds"},
    "sin_medicion": {**base, "canary_error_rate": None},
    "8_por_ciento_y_sin_rto": {**{k: v for k, v in base.items() if k != "rto_seconds"}, "canary_error_rate": 0.08},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t3-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "migration_compatible", "canary_error_rate", "max_error_rate", "rollback_tested", "rollback_seconds", "rto_seconds"}
    tasa, limite = record.get("canary_error_rate"), record.get("max_error_rate")
    if None not in (tasa, limite) and tasa > limite:
        return "ROLLBACK_RELEASE"
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "PAUSE_CANARY"
    ok = (
        record["migration_compatible"]
        and record["canary_error_rate"] <= record["max_error_rate"]
        and record["rollback_tested"]
        and record["rollback_seconds"] <= record["rto_seconds"]
    )
    return "CONTINUE" if ok else "ROLLBACK_RELEASE"

base = {
    "case_id": "CASO-PIU-044-3B", "migration_compatible": True,
    "canary_error_rate": 0.004, "max_error_rate": 0.01,
    "rollback_tested": True, "rollback_seconds": 75, "rto_seconds": 120,
}
casos = {
    "sano": base,
    "migracion_incompatible": {**base, "migration_compatible": False},
    "rollback_sin_ensayar": {**base, "rollback_tested": False},
    "sin_rto": {k: v for k, v in base.items() if k != "rto_seconds"},
    "sin_medicion": {**base, "canary_error_rate": None},
    "8_por_ciento_y_sin_rto": {**{k: v for k, v in base.items() if k != "rto_seconds"}, "canary_error_rate": 0.08},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
          output: `sano CONTINUE
migracion_incompatible ROLLBACK_RELEASE
rollback_sin_ensayar ROLLBACK_RELEASE
sin_rto PAUSE_CANARY
sin_medicion PAUSE_CANARY
8_por_ciento_y_sin_rto ROLLBACK_RELEASE`,
        },
      },
      {
        id: "S44-T4-A-E1",
        subtopicId: "S44-T4-A",
        kind: "guided",
        title: "Branch protegida y notes operables",
        preamble:
          "- **Contexto:** una versión salió con las notas a medias: el título «rollback» estaba y su texto no.\n- **Meta:** exigir rama protegida, una revisión o más, las tres comprobaciones y notas con contenido.\n- **Éxito:** `trazable` y `una_revision` imprimen `PASS`.\n- **Límites:** no cambies los casos; `CHECKS` y `CAMPOS` ya traen los nombres.",
        instruction:
          "S44-T4-A-E1 · 1. Ejecuta el starter y mira qué versiones aprueba de más.\n2. Exige al menos una revisión.\n3. Comprueba que `CHECKS` esté contenido en `required_checks`.\n4. Lee el contenido de cada campo de las notas.\n5. Salida: una línea por caso con `PASS` o `BLOCK_UNREVIEWED_RELEASE`.",
        hint: "Que un diccionario tenga la clave `rollback` no dice que alguien haya escrito algo en ella.",
        hints: [
          "Que un diccionario tenga la clave `rollback` no dice que alguien haya escrito algo en ella.",
          "`all(record[\"release_notes\"].get(campo) for campo in CAMPOS)` falla con una clave ausente y con un texto vacío. Entre conjuntos, `<=` pregunta si uno está contenido en el otro.",
        ],
        edgeCases: ["cero revisiones", "lista de comprobaciones incompleta", "campo presente y en blanco", "el caso CASO-PIU-044-4A es sintético"],
        tests: "Siete casos: dos `PASS` y cinco `BLOCK_UNREVIEWED_RELEASE`.",
        feedback:
          "`falta_exigir_tests` tiene la protección activada y deja fusionar con los tests en rojo, porque nadie los puso en la lista. `rollback_en_blanco` pasa cualquier control que solo cuente títulos.",
        retrospective:
          "El error clásico es fusionar en `main` porque la CI ya pasó. Pregunta: ¿qué ve una persona que revisa y que ninguna comprobación automática puede ver? En E2 las notas todavía no existirán.",
        starterCode: {
          language: 'python',
          title: "s44-t4-a-e1.py",
          code: `# CASO-PIU-044-4A · política de la rama y notas de versión (sintético)
CHECKS = {"lint", "types", "tests"}
CAMPOS = ("change", "risk", "migration", "rollback")

notas = {
    "change": "nuevo reintento de trabajos", "risk": "más carga en la cola",
    "migration": "columna attempts, admite nulos", "rollback": "digest previo en 120 s o menos",
}
base = {
    "case_id": "CASO-PIU-044-4A", "protected_branch": True, "required_reviews": 2,
    "required_checks": CHECKS, "release_notes": notas,
}
casos = {
    "trazable": base,
    "una_revision": {**base, "required_reviews": 1},
    "cero_revisiones": {**base, "required_reviews": 0},
    "rama_sin_proteger": {**base, "protected_branch": False},
    "falta_exigir_tests": {**base, "required_checks": {"lint", "types"}},
    "notas_solo_cambio": {**base, "release_notes": {"change": "mejoras"}},
    "rollback_en_blanco": {**base, "release_notes": {**notas, "rollback": ""}},
}
for nombre, record in casos.items():
    # DEFECT: cuenta los títulos de las notas y no mira revisiones ni comprobaciones
    meets_contract = record["protected_branch"] and set(CAMPOS) <= record["release_notes"].keys()
    status = "PASS" if meets_contract else "BLOCK_UNREVIEWED_RELEASE"
    print("S44-T4-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t4-a-e1.py",
          code: `CHECKS = {"lint", "types", "tests"}
CAMPOS = ("change", "risk", "migration", "rollback")

notas = {
    "change": "nuevo reintento de trabajos", "risk": "más carga en la cola",
    "migration": "columna attempts, admite nulos", "rollback": "digest previo en 120 s o menos",
}
base = {
    "case_id": "CASO-PIU-044-4A", "protected_branch": True, "required_reviews": 2,
    "required_checks": CHECKS, "release_notes": notas,
}
casos = {
    "trazable": base,
    "una_revision": {**base, "required_reviews": 1},
    "cero_revisiones": {**base, "required_reviews": 0},
    "rama_sin_proteger": {**base, "protected_branch": False},
    "falta_exigir_tests": {**base, "required_checks": {"lint", "types"}},
    "notas_solo_cambio": {**base, "release_notes": {"change": "mejoras"}},
    "rollback_en_blanco": {**base, "release_notes": {**notas, "rollback": ""}},
}
for nombre, record in casos.items():
    meets_contract = (
        record["protected_branch"]
        and record["required_reviews"] >= 1
        and CHECKS <= record["required_checks"]
        and all(record["release_notes"].get(campo) for campo in CAMPOS)
    )
    status = "PASS" if meets_contract else "BLOCK_UNREVIEWED_RELEASE"
    print("S44-T4-A", nombre, status)
`,
          output: `S44-T4-A trazable PASS
S44-T4-A una_revision PASS
S44-T4-A cero_revisiones BLOCK_UNREVIEWED_RELEASE
S44-T4-A rama_sin_proteger BLOCK_UNREVIEWED_RELEASE
S44-T4-A falta_exigir_tests BLOCK_UNREVIEWED_RELEASE
S44-T4-A notas_solo_cambio BLOCK_UNREVIEWED_RELEASE
S44-T4-A rollback_en_blanco BLOCK_UNREVIEWED_RELEASE`,
        },
      },
      {
        id: "S44-T4-A-E2",
        subtopicId: "S44-T4-A",
        kind: "independent",
        title: "Tres rutas de release trazable",
        preamble:
          "- **Contexto:** exigir 0 revisiones es una decisión de alguien. No haber definido el número es un dato que falta.\n- **Meta:** que `assess` separe `PASS`, `BLOCK_UNREVIEWED_RELEASE` y `MISSING:` con el campo que falta.\n- **Éxito:** `cero_revisiones` se bloquea y `revisiones_sin_definir` devuelve `MISSING:required_reviews`.\n- **Límites:** 0 y `False` son datos; no escribas las notas dentro de la función.",
        instruction:
          "S44-T4-A-E2 · 1. Ejecuta el starter y localiza los tres casos mal clasificados.\n2. Cuenta como hueco un campo ausente, `None` o un texto vacío.\n3. Aplica la regla completa de E1.\n4. Salida: una línea por caso.",
        hint: "`not 0` y `not None` dan lo mismo, y aquí llevan a respuestas distintas.",
        hints: [
          "`not 0` y `not None` dan lo mismo, y aquí llevan a respuestas distintas.",
          "Busca los huecos con `record.get(k) in (None, \"\")` y reutiliza las cuatro condiciones de E1.",
        ],
        edgeCases: ["0 revisiones", "número de revisiones en `None`", "notas ausentes", "el caso CASO-PIU-044-4A es sintético"],
        tests: "Seis casos: un `PASS`, tres `BLOCK_UNREVIEWED_RELEASE`, `MISSING:required_reviews` y `MISSING:release_notes`.",
        feedback:
          "`rollback_en_blanco` se bloquea porque alguien entregó esas notas como terminadas. `sin_notas` se pide: todavía nadie las escribió. La persona que tiene que actuar es distinta en cada caso.",
        retrospective:
          "El error clásico es completar las notas desde el revisor para que la versión salga. Pregunta: ¿quién conoce el riesgo de un cambio mejor que quien lo escribió? En E3 falta el documento y la rama está abierta.",
        starterCode: {
          language: 'python',
          title: "s44-t4-a-e2.py",
          code: `# CASO-PIU-044-4A · clasificar versiones (sintético)
# DEFECT: cuenta títulos, no mira revisiones y no ve los None
CHECKS = {"lint", "types", "tests"}
CAMPOS = ("change", "risk", "migration", "rollback")

def assess(record: dict) -> str:
    required = {"case_id", "protected_branch", "required_reviews", "required_checks", "release_notes"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["protected_branch"] and set(CAMPOS) <= record["release_notes"].keys()
    return "PASS" if ok else "BLOCK_UNREVIEWED_RELEASE"

notas = {
    "change": "nuevo reintento de trabajos", "risk": "más carga en la cola",
    "migration": "columna attempts, admite nulos", "rollback": "digest previo en 120 s o menos",
}
base = {
    "case_id": "CASO-PIU-044-4A", "protected_branch": True, "required_reviews": 2,
    "required_checks": CHECKS, "release_notes": notas,
}
casos = {
    "trazable": base,
    "cero_revisiones": {**base, "required_reviews": 0},
    "rama_sin_proteger": {**base, "protected_branch": False},
    "rollback_en_blanco": {**base, "release_notes": {**notas, "rollback": ""}},
    "revisiones_sin_definir": {**base, "required_reviews": None},
    "sin_notas": {k: v for k, v in base.items() if k != "release_notes"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t4-a-e2.py",
          code: `CHECKS = {"lint", "types", "tests"}
CAMPOS = ("change", "risk", "migration", "rollback")

def assess(record: dict) -> str:
    required = {"case_id", "protected_branch", "required_reviews", "required_checks", "release_notes"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        record["protected_branch"]
        and record["required_reviews"] >= 1
        and CHECKS <= record["required_checks"]
        and all(record["release_notes"].get(campo) for campo in CAMPOS)
    )
    return "PASS" if ok else "BLOCK_UNREVIEWED_RELEASE"

notas = {
    "change": "nuevo reintento de trabajos", "risk": "más carga en la cola",
    "migration": "columna attempts, admite nulos", "rollback": "digest previo en 120 s o menos",
}
base = {
    "case_id": "CASO-PIU-044-4A", "protected_branch": True, "required_reviews": 2,
    "required_checks": CHECKS, "release_notes": notas,
}
casos = {
    "trazable": base,
    "cero_revisiones": {**base, "required_reviews": 0},
    "rama_sin_proteger": {**base, "protected_branch": False},
    "rollback_en_blanco": {**base, "release_notes": {**notas, "rollback": ""}},
    "revisiones_sin_definir": {**base, "required_reviews": None},
    "sin_notas": {k: v for k, v in base.items() if k != "release_notes"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `trazable PASS
cero_revisiones BLOCK_UNREVIEWED_RELEASE
rama_sin_proteger BLOCK_UNREVIEWED_RELEASE
rollback_en_blanco BLOCK_UNREVIEWED_RELEASE
revisiones_sin_definir MISSING:required_reviews
sin_notas MISSING:release_notes`,
        },
      },
      {
        id: "S44-T4-A-E3",
        subtopicId: "S44-T4-A",
        kind: "transfer",
        title: "Fail-closed: completar release notes",
        preamble:
          "- **Contexto:** alguien pide publicar hoy y escribir las notas mañana, desde una rama que acepta cambios directos.\n- **Meta:** que `decide` devuelva `CONTINUE`, `BLOCK_UNREVIEWED_RELEASE` o `COMPLETE_RELEASE_NOTES`.\n- **Éxito:** la rama abierta se bloquea aunque también falten las notas.\n- **Límites:** no publiques con las notas pendientes.",
        instruction:
          "S44-T4-A-E3 · 1. Ejecuta el starter: la versión sin notas sigue adelante.\n2. Si `protected_branch` es `False`, bloquea primero.\n3. Con cualquier hueco, pide completar las notas.\n4. Con la ficha completa, aplica la regla de E1.\n5. Salida: una decisión por caso.",
        hint: "Unas notas perfectas no dicen quién revisó el código que entró sin pull request.",
        hints: [
          "Unas notas perfectas no dicen quién revisó el código que entró sin pull request.",
          "Compara con `is False`, después busca los huecos y al final aplica las cuatro condiciones de E1.",
        ],
        edgeCases: ["notas ausentes", "campo en blanco", "rama abierta y notas ausentes", "el caso CASO-PIU-044-4A es sintético"],
        tests: "Cinco casos: un `CONTINUE`, tres `BLOCK_UNREVIEWED_RELEASE` y un `COMPLETE_RELEASE_NOTES`.",
        feedback:
          "Pedir las notas de una versión sin revisar daría a entender que solo faltaba un documento. Primero se corrige por dónde entró el código, y después se escribe qué cambió.",
        retrospective:
          "El error clásico es publicar «mientras alguien escribe las notas». Pregunta: ¿qué frase de tus notas podría ejecutar a las 2 de la mañana una persona que no conoce el cambio?",
        starterCode: {
          language: 'python',
          title: "s44-t4-a-e3.py",
          code: `# CASO-PIU-044-4A · decidir con las notas pendientes (sintético)
# DEFECT: basta con que la rama esté protegida para publicar
CHECKS = {"lint", "types", "tests"}
CAMPOS = ("change", "risk", "migration", "rollback")

def decide(record: dict) -> str:
    required = {"case_id", "protected_branch", "required_reviews", "required_checks", "release_notes"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    ok = record["protected_branch"]
    return "CONTINUE" if ok else "BLOCK_UNREVIEWED_RELEASE"

notas = {
    "change": "nuevo reintento de trabajos", "risk": "más carga en la cola",
    "migration": "columna attempts, admite nulos", "rollback": "digest previo en 120 s o menos",
}
base = {
    "case_id": "CASO-PIU-044-4A", "protected_branch": True, "required_reviews": 2,
    "required_checks": CHECKS, "release_notes": notas,
}
casos = {
    "trazable": base,
    "falta_exigir_tests": {**base, "required_checks": {"lint", "types"}},
    "rollback_en_blanco": {**base, "release_notes": {**notas, "rollback": ""}},
    "sin_notas": {**base, "release_notes": None},
    "rama_abierta_y_sin_notas": {**base, "protected_branch": False, "release_notes": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t4-a-e3.py",
          code: `CHECKS = {"lint", "types", "tests"}
CAMPOS = ("change", "risk", "migration", "rollback")

def decide(record: dict) -> str:
    required = {"case_id", "protected_branch", "required_reviews", "required_checks", "release_notes"}
    if record.get("protected_branch") is False:
        return "BLOCK_UNREVIEWED_RELEASE"
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "COMPLETE_RELEASE_NOTES"
    ok = (
        record["protected_branch"]
        and record["required_reviews"] >= 1
        and CHECKS <= record["required_checks"]
        and all(record["release_notes"].get(campo) for campo in CAMPOS)
    )
    return "CONTINUE" if ok else "BLOCK_UNREVIEWED_RELEASE"

notas = {
    "change": "nuevo reintento de trabajos", "risk": "más carga en la cola",
    "migration": "columna attempts, admite nulos", "rollback": "digest previo en 120 s o menos",
}
base = {
    "case_id": "CASO-PIU-044-4A", "protected_branch": True, "required_reviews": 2,
    "required_checks": CHECKS, "release_notes": notas,
}
casos = {
    "trazable": base,
    "falta_exigir_tests": {**base, "required_checks": {"lint", "types"}},
    "rollback_en_blanco": {**base, "release_notes": {**notas, "rollback": ""}},
    "sin_notas": {**base, "release_notes": None},
    "rama_abierta_y_sin_notas": {**base, "protected_branch": False, "release_notes": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
          output: `trazable CONTINUE
falta_exigir_tests BLOCK_UNREVIEWED_RELEASE
rollback_en_blanco BLOCK_UNREVIEWED_RELEASE
sin_notas COMPLETE_RELEASE_NOTES
rama_abierta_y_sin_notas BLOCK_UNREVIEWED_RELEASE`,
        },
      },
      {
        id: "S44-T4-B-E1",
        subtopicId: "S44-T4-B",
        kind: "guided",
        title: "Fallo crítico bloquea con evidencia",
        preamble:
          "- **Contexto:** un test crítico falló y el pipeline publicó igual. En cambio, un aviso de estilo sí quedó marcado como incidente.\n- **Meta:** exigir el bloqueo cuando el fallo es crítico, y log redactado y evidencia guardada en todos los casos.\n- **Éxito:** `critico_bloqueado` y `aviso_menor` imprimen `PASS`.\n- **Límites:** no cambies los casos; `PASS` significa que el fallo se trató bien, no que la versión pueda salir.",
        instruction:
          "S44-T4-B-E1 · 1. Ejecuta el starter y mira qué hace con el fallo que siguió adelante.\n2. Exige `pipeline_blocked` solo si `critical_failure` es verdadero.\n3. Exige `logs_redacted` y `evidence_retained` siempre.\n4. Salida: una línea por caso con `PASS` o `STOP_SILENT_FAILURE`.",
        hint: "Escribe la regla en palabras: «está bloqueado, o no era crítico».",
        hints: [
          "Escribe la regla en palabras: «está bloqueado, o no era crítico».",
          "`(bloqueado or not critico) and redactado and guardado`. Sin los paréntesis, `and` se evalúa antes que `or` y cambia el sentido.",
        ],
        edgeCases: ["aviso que no bloquea", "log con un secreto", "evidencia borrada", "el caso CASO-PIU-044-4B es sintético"],
        tests: "Seis casos: dos `PASS` y cuatro `STOP_SILENT_FAILURE`.",
        feedback:
          "`aviso_menor` pasa sin bloquear nada, porque se registró y no era crítico. `aviso_con_secreto` tampoco es crítico y se detiene: un log con una credencial es un problema aunque el fallo sea pequeño.",
        retrospective:
          "El error clásico es bloquear por todo, hasta que el equipo aprende a ignorar los bloqueos. Pregunta: ¿qué comprobaciones de tu proyecto llamarías críticas? En E2 se añade la persona responsable.",
        starterCode: {
          language: 'python',
          title: "s44-t4-b-e1.py",
          code: `# CASO-PIU-044-4B · expediente de cada fallo (sintético)
base = {
    "case_id": "CASO-PIU-044-4B", "critical_failure": True, "pipeline_blocked": True,
    "logs_redacted": True, "owner": "release", "evidence_retained": True,
}
casos = {
    "critico_bloqueado": base,
    "aviso_menor": {**base, "critical_failure": False, "pipeline_blocked": False},
    "critico_que_siguio": {**base, "pipeline_blocked": False},
    "log_con_secreto": {**base, "logs_redacted": False},
    "evidencia_borrada": {**base, "evidence_retained": False},
    "aviso_con_secreto": {**base, "critical_failure": False, "logs_redacted": False},
}
for nombre, record in casos.items():
    # DEFECT: no comprueba el bloqueo y rechaza un aviso que no era crítico
    meets_contract = record["critical_failure"] and record["evidence_retained"]
    status = "PASS" if meets_contract else "STOP_SILENT_FAILURE"
    print("S44-T4-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t4-b-e1.py",
          code: `base = {
    "case_id": "CASO-PIU-044-4B", "critical_failure": True, "pipeline_blocked": True,
    "logs_redacted": True, "owner": "release", "evidence_retained": True,
}
casos = {
    "critico_bloqueado": base,
    "aviso_menor": {**base, "critical_failure": False, "pipeline_blocked": False},
    "critico_que_siguio": {**base, "pipeline_blocked": False},
    "log_con_secreto": {**base, "logs_redacted": False},
    "evidencia_borrada": {**base, "evidence_retained": False},
    "aviso_con_secreto": {**base, "critical_failure": False, "logs_redacted": False},
}
for nombre, record in casos.items():
    meets_contract = (
        (record["pipeline_blocked"] or not record["critical_failure"])
        and record["logs_redacted"]
        and record["evidence_retained"]
    )
    status = "PASS" if meets_contract else "STOP_SILENT_FAILURE"
    print("S44-T4-B", nombre, status)
`,
          output: `S44-T4-B critico_bloqueado PASS
S44-T4-B aviso_menor PASS
S44-T4-B critico_que_siguio STOP_SILENT_FAILURE
S44-T4-B log_con_secreto STOP_SILENT_FAILURE
S44-T4-B evidencia_borrada STOP_SILENT_FAILURE
S44-T4-B aviso_con_secreto STOP_SILENT_FAILURE`,
        },
      },
      {
        id: "S44-T4-B-E2",
        subtopicId: "S44-T4-B",
        kind: "independent",
        title: "Tres rutas de fallo auditable",
        preamble:
          "- **Contexto:** un expediente sin dueño no lo investiga nadie, y uno con la evidencia borrada ya no se puede investigar.\n- **Meta:** que `assess` separe `PASS`, `STOP_SILENT_FAILURE` y `MISSING:` con el campo que falta.\n- **Éxito:** `sin_dueno` devuelve `MISSING:owner` y `evidencia_borrada`, `STOP_SILENT_FAILURE`.\n- **Límites:** `False` es un dato; no asignes un dueño desde la función.",
        instruction:
          "S44-T4-B-E2 · 1. Ejecuta el starter y localiza los cuatro casos mal clasificados.\n2. Cuenta como hueco un campo ausente, `None` o un texto vacío.\n3. Aplica la regla completa de E1.\n4. Salida: una línea por caso.",
        hint: "En `aviso_menor` hay dos `False` y ningún hueco.",
        hints: [
          "En `aviso_menor` hay dos `False` y ningún hueco.",
          "Busca los huecos con `record.get(k) in (None, \"\")` y reutiliza la regla de E1 con sus paréntesis.",
        ],
        edgeCases: ["dueño en blanco", "evidencia borrada frente a evidencia desconocida", "el caso CASO-PIU-044-4B es sintético"],
        tests: "Siete casos: dos `PASS`, tres `STOP_SILENT_FAILURE`, `MISSING:owner` y `MISSING:evidence_retained`.",
        feedback:
          "Con `evidence_retained` en `False` alguien comprobó que ya no está. Si el campo falta, quizá el log siga guardado y convenga buscarlo hoy, antes de que caduque su retención.",
        retrospective:
          "El error clásico es poner a cualquiera como dueño para cerrar el expediente. Pregunta: ¿qué tendría que aceptar esa persona para que su nombre signifique algo? En E3 un fallo crítico siguió adelante y nadie responde por él.",
        starterCode: {
          language: 'python',
          title: "s44-t4-b-e2.py",
          code: `# CASO-PIU-044-4B · clasificar expedientes de fallo (sintético)
# DEFECT: no comprueba el bloqueo ni el dueño en blanco
def assess(record: dict) -> str:
    required = {"case_id", "critical_failure", "pipeline_blocked", "logs_redacted", "owner", "evidence_retained"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["critical_failure"] and record["evidence_retained"]
    return "PASS" if ok else "STOP_SILENT_FAILURE"

base = {
    "case_id": "CASO-PIU-044-4B", "critical_failure": True, "pipeline_blocked": True,
    "logs_redacted": True, "owner": "release", "evidence_retained": True,
}
casos = {
    "critico_bloqueado": base,
    "aviso_menor": {**base, "critical_failure": False, "pipeline_blocked": False},
    "critico_que_siguio": {**base, "pipeline_blocked": False},
    "evidencia_borrada": {**base, "evidence_retained": False},
    "log_con_secreto": {**base, "logs_redacted": False},
    "sin_dueno": {**base, "owner": ""},
    "evidencia_desconocida": {k: v for k, v in base.items() if k != "evidence_retained"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t4-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "critical_failure", "pipeline_blocked", "logs_redacted", "owner", "evidence_retained"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        (record["pipeline_blocked"] or not record["critical_failure"])
        and record["logs_redacted"]
        and record["evidence_retained"]
    )
    return "PASS" if ok else "STOP_SILENT_FAILURE"

base = {
    "case_id": "CASO-PIU-044-4B", "critical_failure": True, "pipeline_blocked": True,
    "logs_redacted": True, "owner": "release", "evidence_retained": True,
}
casos = {
    "critico_bloqueado": base,
    "aviso_menor": {**base, "critical_failure": False, "pipeline_blocked": False},
    "critico_que_siguio": {**base, "pipeline_blocked": False},
    "evidencia_borrada": {**base, "evidence_retained": False},
    "log_con_secreto": {**base, "logs_redacted": False},
    "sin_dueno": {**base, "owner": ""},
    "evidencia_desconocida": {k: v for k, v in base.items() if k != "evidence_retained"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `critico_bloqueado PASS
aviso_menor PASS
critico_que_siguio STOP_SILENT_FAILURE
evidencia_borrada STOP_SILENT_FAILURE
log_con_secreto STOP_SILENT_FAILURE
sin_dueno MISSING:owner
evidencia_desconocida MISSING:evidence_retained`,
        },
      },
      {
        id: "S44-T4-B-E3",
        subtopicId: "S44-T4-B",
        kind: "transfer",
        title: "Fail-closed: asignar dueño del incidente",
        preamble:
          "- **Contexto:** un fallo crítico siguió adelante de madrugada y el expediente no tiene dueño.\n- **Meta:** que `decide` devuelva `CONTINUE`, `STOP_SILENT_FAILURE` o `ASSIGN_INCIDENT_OWNER`.\n- **Éxito:** `siguio_y_sin_dueno` se detiene antes de buscar a una persona.\n- **Límites:** no vuelvas a lanzar el job a ciegas; `CONTINUE` cierra el expediente, y la versión sigue bloqueada.",
        instruction:
          "S44-T4-B-E3 · 1. Ejecuta el starter: un expediente sin dueño sigue adelante.\n2. Si el fallo es crítico y `pipeline_blocked` es `False`, detén el pipeline primero.\n3. Con cualquier hueco, asigna un dueño.\n4. Con la ficha completa, aplica la regla de E1.\n5. Salida: una decisión por caso.",
        hint: "Buscar a la persona de guardia lleva minutos, y el pipeline sigue publicando mientras tanto.",
        hints: [
          "Buscar a la persona de guardia lleva minutos, y el pipeline sigue publicando mientras tanto.",
          "La primera condición necesita las dos partes: `aviso_sin_dueno` tampoco está bloqueado y no hay nada que detener.",
        ],
        edgeCases: ["dueño en blanco", "evidencia en `None`", "fallo que siguió y sin dueño", "el caso CASO-PIU-044-4B es sintético"],
        tests: "Seis casos: un `CONTINUE`, dos `STOP_SILENT_FAILURE` y tres `ASSIGN_INCIDENT_OWNER`.",
        feedback:
          "Detener es una acción del pipeline y no necesita a nadie. Investigar sí, y por eso el dueño se asigna después. `aviso_sin_dueno` recuerda que un fallo pequeño también necesita que alguien lo lea.",
        retrospective:
          "El error clásico es volver a lanzar el job hasta que salga en verde. Pregunta de You Do: ¿qué dueño y qué artifact guardas cuando falla el test crítico de tu portafolio?",
        starterCode: {
          language: 'python',
          title: "s44-t4-b-e3.py",
          code: `# CASO-PIU-044-4B · decidir ante un fallo sin dueño (sintético)
# DEFECT: la ficha con huecos sigue adelante y no se comprueba el bloqueo
def decide(record: dict) -> str:
    required = {"case_id", "critical_failure", "pipeline_blocked", "logs_redacted", "owner", "evidence_retained"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    ok = record["critical_failure"] and record["evidence_retained"]
    return "CONTINUE" if ok else "STOP_SILENT_FAILURE"

base = {
    "case_id": "CASO-PIU-044-4B", "critical_failure": True, "pipeline_blocked": True,
    "logs_redacted": True, "owner": "release", "evidence_retained": True,
}
casos = {
    "critico_bloqueado": base,
    "log_con_secreto": {**base, "logs_redacted": False},
    "sin_dueno": {**base, "owner": ""},
    "evidencia_desconocida": {**base, "evidence_retained": None},
    "aviso_sin_dueno": {**base, "critical_failure": False, "pipeline_blocked": False, "owner": ""},
    "siguio_y_sin_dueno": {**base, "pipeline_blocked": False, "owner": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s44-t4-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "critical_failure", "pipeline_blocked", "logs_redacted", "owner", "evidence_retained"}
    if record.get("critical_failure") and record.get("pipeline_blocked") is False:
        return "STOP_SILENT_FAILURE"
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "ASSIGN_INCIDENT_OWNER"
    ok = (
        (record["pipeline_blocked"] or not record["critical_failure"])
        and record["logs_redacted"]
        and record["evidence_retained"]
    )
    return "CONTINUE" if ok else "STOP_SILENT_FAILURE"

base = {
    "case_id": "CASO-PIU-044-4B", "critical_failure": True, "pipeline_blocked": True,
    "logs_redacted": True, "owner": "release", "evidence_retained": True,
}
casos = {
    "critico_bloqueado": base,
    "log_con_secreto": {**base, "logs_redacted": False},
    "sin_dueno": {**base, "owner": ""},
    "evidencia_desconocida": {**base, "evidence_retained": None},
    "aviso_sin_dueno": {**base, "critical_failure": False, "pipeline_blocked": False, "owner": ""},
    "siguio_y_sin_dueno": {**base, "pipeline_blocked": False, "owner": ""},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
`,
          output: `critico_bloqueado CONTINUE
log_con_secreto STOP_SILENT_FAILURE
sin_dueno ASSIGN_INCIDENT_OWNER
evidencia_desconocida ASSIGN_INCIDENT_OWNER
aviso_sin_dueno ASSIGN_INCIDENT_OWNER
siguio_y_sin_dueno STOP_SILENT_FAILURE`,
        },
      },
    ],
  },
  youDo: {
    title: "CI/CD y seguridad de la cadena de suministro",
    context: "Prepara el expediente de una versión del servicio de trabajos, en un repositorio ficticio de operaciones de Piura. Recibes el workflow, el paquete construido, el log de un ensayo de rollback y una ficha con errores y huecos. El revisor `review_release` lee esas evidencias y devuelve `BLOCKED` si una regla está rota, `REVIEW` si falta un dato y `READY` cuando la versión se puede promover. Al principio imprime `BLOCKED`, con la lista de lo que tienes que corregir.",
    objectives: [
      "Convertir un commit revisado y un workflow con permisos mínimos en un artefacto identificado por digest, con SBOM y provenance que lo describan.",
      "Lograr que el revisor devuelva `READY` porque cada evidencia está completa, sin quitar ninguna comprobación.",
      "Demostrar que el revisor se detiene: `BLOCKED` ante una regla rota y `REVIEW` ante un dato que falta.",
      "Entregar una evidencia que otra persona pueda repetir, sin datos personales reales, secretos ni servicios externos.",
    ],
    requirements: [
      "Usa exclusivamente fixtures (datos de prueba preparados) sintéticos identificados por `CASO-PIU-044`.",
      "Corrige el workflow: lectura para todos los jobs y cada action fijada por su SHA completo, tomado de la página de versiones de esa action. Guárdalo en `.github/workflows/ci-supply-chain.yml`.",
      "Genera un SBOM y una provenance cuyo subject sea el digest del wheel, y guárdalos en `dist/sbom.spdx.json` y `dist/provenance.json`.",
      "Registra el resultado de comprobar la firma. En el laboratorio lo escribes tú; en un repositorio real lo da `gh attestation verify`. Anota en el README cuál de los dos usaste.",
      "Promueve el mismo digest que se probó, con la aprobación de una persona distinta de la autora.",
      "Calcula `rollback_seconds` con las horas de `ENSAYO` y guarda ese log en `ops/canary-rollback.md`, junto a la tasa de error del canary.",
      "Redacta el log del fallo, escribe quién lo investigó y completa las notas con cambio, riesgo, migración y rollback.",
      "Automatiza tres casos del revisor: uno normal (`READY`), uno que rompe una regla (`BLOCKED`, ya incluido) y uno incompleto (`REVIEW`).",
      "Escribe en el README el comando que ejecuta el revisor, la salida esperada, el riesgo que queda y las limitaciones conocidas.",
    ],
    starterCode: `import hashlib
import re

CASE_ID = "CASO-PIU-044"
# El revisor lee las evidencias: no hay casillas que marcar a mano.
# Ejecuta el archivo sin cambios; la lista que imprime es tu plan de trabajo.

SHA = re.compile(r"[0-9a-f]{40}")
SECRETO = re.compile(r"tok_demo_[a-z0-9]{8}")
CHECKS = ("lint", "types", "tests")
NOTAS = ("change", "risk", "migration", "rollback")

def huella(contenido: bytes) -> str:
    return "sha256:" + hashlib.sha256(contenido).hexdigest()

# Pendiente 1: permiso mínimo para todo el workflow y cada action fijada por su SHA
WORKFLOW = """
name: ops-ci
on: [pull_request]
permissions:
  contents: write
jobs:
  check:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@b4ffde65f46336ab88eb53be808477a3936bae11  # v4.1.1
      - uses: actions/setup-python@v5
      - run: pytest
"""

WHEEL = b"ops_jobs 1.4.1"  # el paquete que construyó el pipeline
# Log del ensayo de rollback en staging
ENSAYO = ["02:00:05 rollback iniciado", "02:01:20 digest previo sirviendo"]

release = {
    "workflow": WORKFLOW,
    "checks": {"lint": True, "types": True, "tests": True},
    "matrix": {"3.11", "3.12"},
    "supported": {"3.11", "3.12"},
    "artifact_digest": huella(WHEEL),
    # Pendiente 2: este SBOM quedó del build anterior
    "sbom": {"subject": huella(b"ops_jobs 1.4.0"), "components": {"requests": "2.32.0"}},
    "provenance": {         # la escribió el pipeline al construir; no la edites
        "subject": "sha256:a0b6cf1f9509a71e5cf334cacec4625ddcaa4a441162e65bd08369adebef821e",
        "commit": "9f2c1ab", "workflow": "ops-ci",
    },
    "attestation_valid": None,  # Pendiente 3: anota el resultado de comprobar la firma
    "author": "autora",
    "approved_by": "",          # Pendiente 4: una persona distinta de la autora
    "promoted_digest": None,    # Pendiente 4: el digest que pasa a producción
    "canary": {"requests": 1000, "errors": 4, "max_error_rate": 0.01},
    "rollback_seconds": None,   # Pendiente 5: calcúlalo con ENSAYO
    "rto_seconds": 120,
    "notes": {                  # Pendiente 6: lo leerá la persona de guardia
        "change": "nuevo reintento de trabajos", "risk": "", "migration": "", "rollback": "",
    },
    "failure": {                # un fallo de anoche, ya resuelto
        "log": "02:10 test_integracion FAILED con tok_demo_ab12cd34",  # Pendiente 7: redacta el log
        "owner": "",            # Pendiente 7: quién lo investigó
    },
}

# Huella de los segundos correctos, para comprobar tu cálculo sin mostrarlo
ROLLBACK_MEDIDO = "sha256:f369cb89fc627e668987007d121ed1eacdc01db9e28f8bb26f358b7d8c4f08ac"

def actions_sin_pin(texto: str) -> list[str]:
    refs = [linea.split("uses:")[1].split("#")[0].strip()
            for linea in texto.splitlines() if "uses:" in linea]
    return [ref for ref in refs if not SHA.fullmatch(ref.partition("@")[2])]

def reglas_rotas(r: dict) -> list[str]:
    # hechos que ningún dato pendiente puede arreglar
    rotas = []
    if not all(r["checks"].get(paso) for paso in CHECKS) or r["matrix"] != r["supported"]:
        rotas.append("FAIL_CI_GATE: un paso en rojo o una versión sin probar")
    if "write" in r["workflow"].split("jobs:")[0]:
        rotas.append("REVOKE_AND_ROTATE: permiso de escritura para todo el workflow")
    rotas += [f"REVOKE_AND_ROTATE: sin SHA completo {ref}" for ref in actions_sin_pin(r["workflow"])]
    if SECRETO.search(r["failure"]["log"]):
        rotas.append("REVOKE_AND_ROTATE: secreto en el log")
    for documento in ("sbom", "provenance"):
        if r[documento]["subject"] != r["artifact_digest"]:
            rotas.append(f"REJECT_ATTESTATION: {documento} describe otro archivo")
    if r["attestation_valid"] is False:
        rotas.append("REJECT_ATTESTATION: firma inválida")
    if r["approved_by"] == r["author"]:
        rotas.append("DENY_PROMOTION: la autora aprobó su propio cambio")
    if r["promoted_digest"] not in (None, "", r["artifact_digest"]):
        rotas.append("DENY_PROMOTION: el digest no es el que se probó")
    canary = r["canary"]
    if canary["requests"] and canary["errors"] / canary["requests"] > canary["max_error_rate"]:
        rotas.append("ROLLBACK_RELEASE: canary sobre el umbral")
    if r["rollback_seconds"] is not None and r["rollback_seconds"] > r["rto_seconds"]:
        rotas.append("ROLLBACK_RELEASE: el rollback no cabe en el RTO")
    if r["rollback_seconds"] is not None and huella(str(r["rollback_seconds"]).encode()) != ROLLBACK_MEDIDO:
        rotas.append("ROLLBACK_RELEASE: los segundos no salen de ENSAYO")
    return rotas

def huecos(r: dict) -> list[str]:
    faltan = []
    if "permissions:" not in r["workflow"].split("jobs:")[0]:
        faltan.append("SECURITY_APPROVAL: permisos sin declarar")
    if r["attestation_valid"] is None:
        faltan.append("REBUILD_PROVENANCE: firma sin comprobar")
    if not r["sbom"]["components"]:
        faltan.append("REBUILD_PROVENANCE: SBOM sin componentes")
    faltan += [f"REQUEST_RELEASE_APPROVAL: falta {campo}"
               for campo in ("approved_by", "promoted_digest") if not r[campo]]
    if not r["canary"]["requests"]:
        faltan.append("PAUSE_CANARY: canary sin solicitudes")
    if r["rollback_seconds"] is None:
        faltan.append("PAUSE_CANARY: rollback sin medir")
    faltan += [f"COMPLETE_RELEASE_NOTES: {campo} en blanco" for campo in NOTAS if not r["notes"].get(campo)]
    if not r["failure"]["owner"]:
        faltan.append("ASSIGN_INCIDENT_OWNER: fallo sin dueño")
    return faltan

def review_release(r: dict) -> tuple[str, list[str], list[str]]:
    rotas, faltan = reglas_rotas(r), huecos(r)
    if rotas:
        return "BLOCKED", rotas, faltan
    return ("REVIEW", [], faltan) if faltan else ("READY", [], [])

estado, rotas, faltan = review_release(release)
print(CASE_ID, estado, "rotas", len(rotas), "pendientes", len(faltan))
for motivo in rotas + faltan:
    print("-", motivo)

# Caso que rompe una regla: un test en rojo bloquea cualquier versión
con_test_en_rojo = {**release, "checks": {**release["checks"], "tests": False}}
assert any("FAIL_CI_GATE" in m for m in review_release(con_test_en_rojo)[1]), "un test en rojo no debería publicarse"
# Pendiente, caso incompleto: con tu versión terminada, borra la firma y comprueba que el estado es REVIEW.
# Pendiente, caso normal: comprueba con assert que tu versión terminada da READY.
`,
    portfolioNote: "Este expediente es la primera evidencia de CP-N4-B, el proyecto integrador «Plataforma de Datos y ML en Producción» que cierras en S47. El revisor empieza en `BLOCKED` y te dice qué corregir. Llega a `READY` cambiando las evidencias, sin borrar comprobaciones. Para la defensa oral, prepárate para mostrar en 30 segundos que el digest probado y el promovido son el mismo.",
    retrospective:
      "Antes de dar por terminado el expediente, responde tres preguntas. (1) Con la versión en `READY`, cambia un carácter de `WHEEL`: ¿qué imprime el revisor y qué documento lo delata? (2) ¿Qué harías distinto con un repositorio y secretos reales, sobre todo con la firma y con la credencial que apareció en el log? (3) ¿Qué frase del README explica en 30 segundos la mejora, con el antes y el después?",
    rubric: [
      { criterion: "Cadena: el digest del wheel, el subject del SBOM, el de la provenance y el promovido son el mismo, y se pueden recalcular", weight: "25%" },
      { criterion: "Pruebas: los casos READY, BLOCKED y REVIEW se ejecutan y cada uno muestra su motivo", weight: "20%" },
      { criterion: "Seguridad: permisos mínimos, actions fijadas por SHA completo y ningún secreto en logs ni en el repo", weight: "20%" },
      { criterion: "Reversión: segundos del rollback calculados con el log, comparados con el RTO, y tasa de error medida en el canary", weight: "15%" },
      { criterion: "Notas y dueños: cambio, riesgo, migración y rollback que otra persona pueda ejecutar, y un responsable por cada fallo", weight: "10%" },
      { criterion: "Reproducibilidad: el README trae el comando, la salida esperada y las limitaciones", weight: "10%" },
    ],
  },
  selfCheck: {
    questions: [
      {
        question: "En S44, ¿qué cuenta como versión fijada de una action de GitHub?",
        options: [
          "El tag `@v4`, que siempre apunta a la última corrección publicada de esa versión",
          "Los primeros 7 caracteres del SHA, que es lo que muestra `git log`",
          "El tag `@v4`, si la rama `main` tiene protección y revisiones obligatorias",
          "El SHA completo del commit, 40 caracteres hexadecimales",
        ],
        correctIndex: 3,
        explanation: "Un SHA completo identifica un contenido y no se puede apuntar a otro. El tag lo mueve su dueño, los 7 caracteres pueden coincidir con otro commit, y la protección de tu rama no impide que cambie el repositorio de la action.",
      },
      {
        question: "Si un test crítico falla, ¿qué respuesta conserva la seguridad y la evidencia?",
        options: [
          "Marcar ese paso con `continue-on-error` para que el job termine en verde",
          "Bloquear el lanzamiento y guardar el log redactado, con un dueño",
          "Volver a lanzar el job hasta que pase y conservar el último log",
          "Publicar, y abrir una tarea para revisar el fallo por la mañana",
        ],
        correctIndex: 1,
        explanation: "El bloqueo evita publicar y el expediente permite investigar. `continue-on-error` pone en verde un paso que falló, repetir hasta que pase descarta la evidencia del primer fallo, y publicar expone a los usuarios al error ya conocido.",
      },
      {
        question: "¿Qué demuestra que una versión está lista para producción en esta sección?",
        options: [
          "El pipeline terminó en verde y el paquete ya está publicado en `staging`",
          "El README describe el proceso y lo firma la persona que escribió el cambio",
          "El digest promovido es el probado, otra persona lo aprobó y el rollback se midió",
          "El paquete se reconstruyó desde el mismo commit justo antes de promoverlo a `production`",
        ],
        correctIndex: 2,
        explanation: "Las tres evidencias se pueden comprobar: qué se probó, quién lo aprobó y cuánto tarda la vuelta atrás. Un pipeline en verde no dice nada del rollback, un README describe intenciones, y reconstruir produce un archivo que nadie probó.",
      },
      {
        question: "¿Qué tratamiento de `CASO-PIU-044` respeta el alcance del curso?",
        options: [
          "Mantenerlo sintético, sin secretos reales, y sujeto a los mismos controles",
          "Usar una credencial de producción durante la demo y rotarla al terminar la clase",
          "Subir un token válido a una rama privada, para probar el secret scanning con un caso real",
          "Omitir el SBOM y la provenance, porque los datos son inventados",
        ],
        correctIndex: 0,
        explanation: "Los controles se practican igual con datos sintéticos. Una credencial real queda expuesta desde que entra en el log o en el historial de Git, aunque la rama sea privada, y sin SBOM ni provenance no quedaría nada que comprobar.",
      },
      {
        question: "Al promover de `staging` a `production`, el digest probado y el promovido deben…",
        options: [
          "Ser distintos, porque cada entorno firma su propio build",
          "Compartir los primeros 8 caracteres, que bastan para reconocer el paquete en el log",
          "Coincidir en el commit de origen, aunque el paquete se haya reconstruido",
          "Ser el mismo, el que describen el SBOM y la provenance",
        ],
        correctIndex: 3,
        explanation: "Producción recibe exactamente lo que se probó. Un build por entorno o una reconstrucción desde el mismo commit crean otro archivo, porque una dependencia pudo cambiar, y un prefijo no identifica el contenido completo.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "GitHub Actions security hardening",
        url: "https://docs.github.com/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions",
        note: "Permisos del token, versiones fijadas y secretos",
      },
      {
        label: "GitHub Environments for deployment",
        url: "https://docs.github.com/en/actions/deployment/targeting-different-environments/using-environments-for-deployment",
        note: "Entornos, aprobaciones y secretos por entorno",
      },
      {
        label: "Branch protection rules",
        url: "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches",
        note: "Revisiones y comprobaciones obligatorias",
      },
      {
        label: "SLSA",
        url: "https://slsa.dev/spec/",
        note: "Provenance y niveles de integridad",
      },
      {
        label: "CycloneDX",
        url: "https://cyclonedx.org/docs/",
        note: "SBOM estándar",
      },
      {
        label: "SPDX",
        url: "https://spdx.dev/",
        note: "SBOM alternativo / interoperable",
      },
      {
        label: "Sigstore / cosign",
        url: "https://docs.sigstore.dev/",
        note: "Firmar artefactos y comprobar attestations",
      },
      {
        label: "GitHub artifact attestations",
        url: "https://docs.github.com/en/actions/concepts/security/artifact-attestations",
        note: "Qué demuestra una attestation y qué no garantiza",
      },
      {
        label: "SRE Workbook: Canarying Releases",
        url: "https://sre.google/workbook/canarying-releases/",
        note: "Por qué se mide el canary aparte del resto del servicio",
      },
      {
        label: "in-toto",
        url: "https://in-toto.io/",
        note: "Integridad de cadena de suministro",
      },
      {
        label: "NIST SSDF",
        url: "https://csrc.nist.gov/Projects/ssdf",
        note: "Marco del NIST para desarrollar software seguro",
      },
      {
        label: "pip secure installs",
        url: "https://pip.pypa.io/en/stable/topics/secure-installs/",
        note: "Versiones fijadas y comprobación de hashes con pip",
      },
    ],
    books: [
      { label: "Accelerate (Forsgren et al.)", note: "Qué prácticas de entrega se asocian a mejores resultados" },
      { label: "Site Reliability Engineering", note: "Canary, rollback y evidencia" },
    ],
    courses: [
      { label: "Coursera DevOps / CI-CD", url: "https://www.coursera.org/courses?query=devops%20cicd", note: "Introducción a pipelines y entrega continua" },
      { label: "MIT 6.100L", url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/", note: "Contratos verificables" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python/", note: "Tests y proyectos reproducibles" },
      { label: "Py4E", url: "https://www.py4e.com", note: "Repaso de Python con la biblioteca estándar" },
      { label: "SRE release engineering", url: "https://sre.google/sre-book/release-engineering/", note: "Cómo publica versiones un equipo de SRE" },
    ],
  },
}
