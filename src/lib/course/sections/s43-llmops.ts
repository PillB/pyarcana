/**
 * S43 — Contenedores y reproducibilidad operativa
 *
 * The filename and the exported id ("llmops") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section43: CourseSection = {
  id: "llmops",
  index: 43,
  title: "Contenedores y reproducibilidad operativa",
  shortTitle: "Contenedores",
  tagline: "Plataforma de Servicio Python Gobernada: se levanta con un comando, corre sin privilegios de administrador y deja escrito cómo recuperarla.",
  estimatedHours: 9,
  level: "Producción gobernada",
  phase: 3,
  icon: "Package",
  accentColor: "bg-gradient-to-br from-amber-500 to-red-600",
  jobRelevance:
    "En equipos de plataforma y de producto, un contenedor empaqueta el servicio con todo lo que necesita para arrancar igual en otra máquina. Aquí aprendes a construir esa imagen con versiones fijas, sin secretos dentro y sin permisos de administrador. También decides cuándo el servicio está listo, cómo se apaga sin perder trabajo y cuánta memoria puede usar. El foco es empaquetar y operar el servicio Python, no afinar pesos de modelos.",
  learningOutcomes: [
    { text: "Ordenar los pasos de un Dockerfile, la receta de la imagen, y explicar cuándo se reutiliza cada capa y cuándo se rehace." },
    { text: "Fijar la imagen base por digest (su huella exacta), ejecutar con UID ≥ 1000 sin permisos extra del kernel (capabilities) y acotar el tamaño de la imagen." },
    { text: "Entregar los secretos en ejecución, declarar la configuración no secreta y separar los volúmenes durables de los efímeros." },
    { text: "Diseñar dos sondas, una que diga si el servicio puede atender (readiness) y otra si sigue vivo (liveness), y terminar el trabajo en curso al recibir SIGTERM, la orden de cierre." },
    { text: "Levantar juntos API, worker (el proceso de los trabajos largos), base de datos y caché, con redes separadas y reintentos en la aplicación." },
    { text: "Migrar un esquema en dos pasos (agregar primero, retirar después), recrear los datos efímeros y ensayar la restauración de los durables." },
    { text: "Fijar las dependencias con un lock (la lista de versiones exactas con su hash) y separar en dos etapas la compilación y la imagen final." },
    { text: "Bloquear una imagen con vulnerabilidades críticas publicadas (CVE) o sin límites de CPU y memoria, y depurar sin dejar una shell de root." },
  ],
  theory: [
    {
      heading: "«En mi máquina funciona» es un síntoma, no una excusa",
      figure: {
        id: "S43-container-vs-image",
        caption:
          "El Dockerfile es la receta, la imagen el plato preparado y el contenedor el plato servido.",
        alt:
          "Tres etapas en fila que separan Dockerfile, imagen y contenedor en ejecución.",
      },
      paragraphs: [
        "La frase aparece cuando el programa depende de algo que nadie escribió: una versión instalada hace meses, una variable que solo existe en tu terminal, un archivo que alguien copió una vez. El servicio de S42 puede ser impecable y aun así no volver a nacer igual en otra computadora.",
        "El **Dockerfile** es la receta, la **imagen** es el plato ya preparado y el **contenedor** es ese plato servido: una instancia en ejecución. Construir la imagen a partir de la receta se llama hacer un **build**. Si confundes imagen y contenedor, te preguntarás por qué el contenedor no tiene tus cambios, cuando lo que falta es volver a construir la imagen.",
        "La receta enumera los ingredientes con su versión exacta y el orden en que se agregan, de modo que quien la siga en otra cocina obtenga lo mismo. Eso te permite volver atrás cuando una versión nueva falla: reconstruyes la anterior con los mismos ingredientes.",
        "Con esa receta decides además con qué permisos corre el proceso y qué queda guardado en la imagen. Un servicio que corre como administrador convierte un fallo pequeño en acceso a todo el contenedor. Y un secreto copiado en la imagen lo puede leer cualquiera que la descargue, incluso si un paso posterior lo borra.",
        "La sección practica todo esto con la biblioteca estándar, así que cada revisión se puede ejecutar sin instalar Docker. En el proyecto escribes los archivos reales. El caso `CASO-TRU-043` es una plataforma ficticia en Trujillo, sin secretos reales ni un registro de imágenes remoto obligatorio.",
      ],
      callout: {
        type: "info",
        title: "Qué cierra esta sección",
        content: "Aquí terminas CP-N4-A, el proyecto integrador «Plataforma de Servicio Python Gobernada». El servicio se aprueba cuando el build se repite, el usuario no es root, hay límites de recursos y el apagado no pierde trabajo, todo probado en una máquina limpia. Si falta una evidencia, la revisión queda pendiente.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Este bloque de consulta reúne el entregable, el orden de los subtemas y los criterios de aprobación.",
        "**Producto.** Recibes código, un archivo con las versiones exactas de las dependencias (el **lock**), configuración no secreta y secretos que llegan al arrancar. Entregas una imagen que se reconstruye igual, sondas que dicen la verdad, una composición de API, worker, base y caché, y un manual de recuperación.",
        "**Orden de los subtemas.** T1 ordena el Dockerfile y saca el proceso de root. T2 separa configuración y secretos, y define cómo se vigila y se apaga el servicio. T3 arma la composición y las migraciones. T4 fija las dependencias, separa las etapas del build, revisa vulnerabilidades y pone límites.",
        "**Nombres de los resultados.** Los códigos en mayúsculas, como `REBUILD_NONROOT`, son órdenes de trabajo: dicen qué hacer con la imagen. Cada subtema tiene dos, uno para una regla incumplida y otro para una evidencia que falta. No hace falta memorizarlos.",
      ],
      code: {
        language: 'python',
        title: "s43_map_contract.py",
        code: `def revisar_ficha(ficha: dict) -> dict[str, bool]:
    # Cada criterio se calcula leyendo la ficha; nadie marca casillas a mano
    return {
        "repeatable_build": ficha["deps_lunes"] == ficha["deps_martes"],
        "non_root": ficha["uid"] >= 1000,
        "no_baked_secrets": not ficha["secretos_en_imagen"],
        "resource_limits": ficha["memory_limit_mb"] > 0 and ficha["cpu_limit"] > 0,
    }

borrador = {
    "case": "CASO-TRU-043",
    "deps_lunes": "9c4f", "deps_martes": "9c4f",  # huella de las dependencias
    "uid": 0,  # el usuario root
    "secretos_en_imagen": [],
    "memory_limit_mb": 512, "cpu_limit": 1.0,
}
print("case", borrador["case"])
for criterio, cumple in revisar_ficha(borrador).items():
    print(criterio, cumple)
`,
        output: `case CASO-TRU-043
repeatable_build True
non_root False
no_baked_secrets True
resource_limits True`,
      },
      callout: {
        type: "info",
        title: "Cómo leer la salida",
        content: "Cada línea es un criterio. El borrador del ejemplo todavía no se aprueba porque su proceso corre con UID 0, que es el número de usuario de root.",
      },
    },
    {
      heading: "Las instrucciones de un Dockerfile, línea por línea",
      paragraphs: [
        "Este es el Dockerfile más corto que usarás en la sección. Cada línea es una **instrucción** y Docker las ejecuta de arriba abajo. Las que cambian archivos (`COPY`, `RUN`) dejan una **capa** (*layer*): un paquete con esos cambios que se apila sobre los anteriores.",
        "El texto `sha256:<64 hex>` ocupa el lugar del **digest**, la huella SHA-256 que calculaste con `hashlib` en S08. Aquí identifica una imagen exacta. El `.dockerignore` es un archivo aparte que lista lo que `COPY` nunca debe ver, como `.env`, `.git` y `.venv`.",
      ],
      code: {
        language: 'text',
        title: "Dockerfile",
        code: `# FROM: la imagen base sobre la que se apila todo lo demás
FROM python:3.12-slim@sha256:<64 hex>

# WORKDIR: la carpeta de trabajo; las rutas relativas parten de aquí
WORKDIR /app

# COPY origen destino: trae archivos de tu proyecto a la imagen
COPY requirements.lock ./

# RUN: ejecuta un comando durante el build y guarda el resultado
RUN pip install --no-cache-dir --require-hashes -r requirements.lock

# El código va después de instalar: es lo que más cambia
COPY src/ ./src/

# ENV: configuración no secreta que verá el proceso
ENV PYTHONPATH=/app/src

# USER: el usuario con que corre el proceso, por número
USER 10001

# CMD: el comando que arranca con el contenedor, no durante el build
CMD ["python", "-m", "app"]
`,
      },
      callout: {
        type: "tip",
        title: "Por qué CMD va entre corchetes",
        content: "Con corchetes, Python es el proceso principal y recibe las señales de apagado de T2-B. Escrito como `CMD python -m app`, lo que arranca es una shell, y la señal puede no llegar a tu programa.",
      },
    },
    {
      heading: "Dockerfile, layers y caché",
      figure: {
        id: "S43-image-layers",
        caption:
          "Con el código antes de las dependencias, cada commit obliga a rehacer las capas que se apilan encima.",
        alt:
          "Cuatro capas apiladas, de la base fijada al código de la aplicación, con las dos superiores en línea punteada.",
      },
      subtopicId: "S43-T1-A",
      paragraphs: [
        "Docker guarda cada capa y la reutiliza en el siguiente build si nada de lo que la produjo cambió: eso es el **caché de capas**. La huella de una capa depende de su instrucción, de los archivos que copia y de la capa anterior. Por eso, cuando una cambia, se rehacen también todas las que vienen después.",
        "De ahí sale el orden: primero lo **estable**, al final lo **cambiante**. El lock de dependencias cambia de vez en cuando y tu código cambia en cada commit. Si copias el lock, instalas y solo entonces copias `src/`, un commit de código rehace una capa. Si copias todo el proyecto antes de instalar, ese mismo commit vuelve a ejecutar `pip`.",
        "La revisión comprueba el orden (lock, instalación, código) y qué capas rehízo un commit de código. También compara las dependencias de dos builds con el mismo lock, que deben dar la misma huella. Si alguno falla, la salida es `REORDER_DOCKERFILE`. Si no hay medición que mirar, `INSPECT_CACHE_INVALIDATION` pide hacerla antes de opinar.",
        "En `CASO-TRU-043-T1A`, el equipo de Trujillo publica varios commits al día y casi ninguno toca las dependencias. El código de abajo imita las huellas de Docker con `hashlib` y muestra qué se rehace con cada orden.",
      ],
      code: {
        language: 'python',
        title: "dockerfile_layers_cache.py",
        code: `from hashlib import sha256

def capas(orden: list[str], archivos: dict[str, str]) -> list[tuple[str, str]]:
    # cada capa: su instrucción y el contenido de los archivos que copia
    receta = {
        "base": ("FROM python:3.12-slim", ""),
        "lock": ("COPY requirements.lock ./", archivos["requirements.lock"]),
        "deps": ("RUN pip install -r requirements.lock", ""),
        "source": ("COPY src/ ./src/", archivos["src/app.py"]),
        "todo": ("COPY . .", str(sorted(archivos.items()))),
    }
    return [receta[paso] for paso in orden]

def huellas(orden: list[str], archivos: dict[str, str]) -> list[str]:
    anterior, salida = "", []
    for instruccion, contenido in capas(orden, archivos):
        # la huella incluye la de la capa anterior: un cambio arrastra a las siguientes
        anterior = sha256(f"{anterior}|{instruccion}|{contenido}".encode()).hexdigest()
        salida.append(anterior)
    return salida

def rehechas(orden: list[str], antes: dict, despues: dict) -> list[str]:
    pares = zip(orden, huellas(orden, antes), huellas(orden, despues))
    return [paso for paso, vieja, nueva in pares if vieja != nueva]

lunes = {"requirements.lock": "fastapi==0.115.0", "src/app.py": "v1"}
commit_de_codigo = {**lunes, "src/app.py": "v2"}
lock_nuevo = {**lunes, "requirements.lock": "fastapi==0.115.6"}

# Error: copiar todo el proyecto antes de instalar
print("error: rehace", rehechas(["base", "todo", "deps"], lunes, commit_de_codigo))
# Corrección: el lock y la instalación van antes del código
estable = ["base", "lock", "deps", "source"]
print("correccion: rehace", rehechas(estable, lunes, commit_de_codigo))
print("con lock nuevo rehace", rehechas(estable, lunes, lock_nuevo))`,
        output: `error: rehace ['todo', 'deps']
correccion: rehace ['source']
con lock nuevo rehace ['lock', 'deps', 'source']`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Evidencia mínima de un buen orden de capas: un commit que solo toca `src/` rehace una sola capa, y dos builds con el mismo lock dan la misma huella de dependencias. Un lock que se copia después de instalar está en la imagen, pero `pip` nunca lo leyó.",
      },
    },
    {
      heading: "Bases, usuarios no root y tamaño",
      subtopicId: "S43-T1-B",
      paragraphs: [
        "La **imagen base** es la que nombras en `FROM`. Su etiqueta (*tag*), como `3.12-slim`, es un nombre que el autor puede mover a otra imagen mañana; el **digest** señala siempre los mismos bytes. Fija la base por digest. A cambio, los parches de seguridad ya no llegan solos: alguien tiene que cambiar el digest a propósito y volver a construir.",
        "Una base **slim** trae el sistema sin herramientas sobrantes, y una **distroless** quita hasta la shell. Con menos programas hay menos que parchear y menos que un atacante pueda usar. El tamaño en MB es una señal aproximada de eso, y por eso se le pone un techo.",
        "Dentro del contenedor, el proceso corre como root si nadie dice otra cosa. `USER 10001` lo cambia por un usuario sin privilegios. Aquí se exige un **UID** (número de usuario) de 1000 o más, porque Linux reserva por convención los menores para cuentas del sistema. Las **capabilities** son permisos sueltos del kernel; `SYS_ADMIN`, por ejemplo, es tan amplia que se acerca a ser root, y un UID alto no compensa tenerla.",
        "En `CASO-TRU-043-T1B`, la API usa `python:3.12-slim` con digest, UID 10001 y un techo de 150 MB. Si falla la base, el usuario, los permisos o el tamaño, la salida es `REBUILD_NONROOT`. Si nadie fijó el techo, `SELECT_PATCHABLE_BASE` pide elegir la base con ese criterio.",
      ],
      code: {
        language: 'python',
        title: "bases_nonroot_size.py",
        code: `import re

DEMO_DIGEST = "sha256:" + "3f" * 32

def fijada(base: str) -> bool:
    # lo que sigue a la arroba tiene forma exacta: sha256: y 64 dígitos hexadecimales
    _, _, digest = base.partition("@")
    return re.fullmatch(r"sha256:[0-9a-f]{64}", digest) is not None

# Error: rechazar solo "latest" aprueba etiquetas que también se mueven
for base in ("python:latest", "python:3.12-slim"):
    print("error:", base, "aprobada", not base.endswith(":latest"))

# Corrección: exigir el digest completo
for base in ("python:3.12-slim", "python:3.12-slim@sha256:abc", f"python:3.12-slim@{DEMO_DIGEST}"):
    print("correccion:", base[:28], "fijada", fijada(base))

def audit_runtime(base: str, uid: int, caps: set, runtime_mb: int, max_mb: int) -> list[str]:
    fallas = []
    if not fijada(base):
        fallas.append("base sin digest")
    if uid < 1000:
        fallas.append(f"uid {uid}")
    if caps:
        fallas.append(f"capabilities {sorted(caps)}")
    if runtime_mb > max_mb:
        fallas.append(f"{runtime_mb} MB sobre {max_mb}")
    return fallas

buena = f"python:3.12-slim@{DEMO_DIGEST}"
print("trujillo", audit_runtime(buena, 10001, set(), 118, 150))
print("uid alto con permiso extra", audit_runtime(buena, 10001, {"SYS_ADMIN"}, 118, 150))
print("root", audit_runtime(buena, 0, set(), 118, 150))`,
        output: `error: python:latest aprobada False
error: python:3.12-slim aprobada True
correccion: python:3.12-slim fijada False
correccion: python:3.12-slim@sha256:abc fijada False
correccion: python:3.12-slim@sha256:3f3f fijada True
trujillo []
uid alto con permiso extra ["capabilities ['SYS_ADMIN']"]
root ['uid 0']`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Antes de promover una imagen, comprueba la base por digest, un UID de 1000 o más, ninguna capability extra y un tamaño dentro del techo. Que el servicio arranque no demuestra ninguna de las cuatro cosas.",
      },
    },
    {
      heading: "Config, secrets y volumes",
      subtopicId: "S43-T2-A",
      paragraphs: [
        "La **configuración no secreta** (el puerto, el nivel de log) puede ir en `ENV` o en el archivo de Compose, porque leerla no da acceso a nada. Un **secreto** (una contraseña, una clave de API) se entrega al arrancar el contenedor. La forma habitual es montar un archivo en `/run/secrets/` y dar a la aplicación solo la ruta, en una variable que termina en `_FILE`.",
        "Un secreto queda **horneado** cuando entra en la imagen durante el build. Pasa con `ENV`, con `ARG` (los argumentos del build, que se ven en `docker history`) y con `COPY .env`. Borrarlo en un paso posterior no sirve, porque la capa que lo trajo sigue dentro de la imagen. El código de abajo lo muestra con una lista de capas.",
        "Un **volumen** es una carpeta que vive fuera del contenedor. Los datos de la base van en un volumen **durable**, que sobrevive cuando el contenedor se reemplaza. El caché y los temporales son **efímeros**: se borran y se vuelven a crear sin perder nada. Clasificar la base como efímera equivale a permitir que un redespliegue la borre.",
        "En `CASO-TRU-043-T2A`, `db` es durable, `cache` es efímero y la contraseña llega como archivo. Un secreto horneado devuelve `REMOVE_BAKED_SECRET`, y además hay que cambiarlo, porque ya circuló con la imagen. Un volumen sin clasificar o mal clasificado devuelve `CLASSIFY_VOLUME`.",
      ],
      code: {
        language: 'python',
        title: "config_secrets_volumes.py",
        code: `SENSIBLES = {"SECRET", "PASSWORD", "TOKEN", "KEY"}

def vista_final(capas: list[tuple[str, dict]]) -> dict:
    # lo que se ve al entrar al contenedor: cada capa tapa a las anteriores
    archivos = {}
    for _, cambios in capas:
        archivos.update(cambios)
    return {nombre: texto for nombre, texto in archivos.items() if texto is not None}

# Error: copiar .env y borrarlo en el paso siguiente
capas = [
    ("COPY .env ./", {".env": "DB_PASSWORD=demo"}),
    ("RUN rm .env", {".env": None}),
]
print("error: se ve en el contenedor", ".env" in vista_final(capas))
print("error: sigue en una capa", any(cambios.get(".env") for _, cambios in capas))

def horneados(instrucciones: list[str]) -> list[str]:
    # devuelve nombres, nunca valores: un revisor tampoco debe filtrar secretos
    hallados = []
    for linea in instrucciones:
        orden, _, resto = linea.partition(" ")
        nombre, _, valor = resto.partition("=")
        if orden in ("ENV", "ARG") and valor and not nombre.endswith("_FILE") and SENSIBLES & set(nombre.split("_")):
            hallados.append(nombre)
        if orden == "COPY" and ".env" in resto.split():
            hallados.append(".env")
    return hallados

print("revision:", horneados(["COPY .env ./", "ARG API_KEY=demo", "ENV LOG_LEVEL=info"]))
# Corrección: la imagen conoce la ruta y el valor llega al arrancar
print("correccion:", horneados(["ENV DB_PASSWORD_FILE=/run/secrets/db_password", "ENV LOG_LEVEL=info"]))

def volumenes_ok(durable: set, ephemeral: set) -> bool:
    return "db" in durable and "db" not in ephemeral and "cache" in ephemeral

print("volumenes", volumenes_ok({"db"}, {"cache"}), volumenes_ok({"db"}, {"cache", "db"}))`,
        output: `error: se ve en el contenedor False
error: sigue en una capa True
revision: ['.env', 'API_KEY']
correccion: []
volumenes True False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "La revisión de secretos exige que ninguna instrucción de la imagen lleve un valor secreto y que cada volumen esté clasificado. La prueba práctica es cambiar la contraseña sin reconstruir la imagen; si no se puede, el secreto está dentro.",
      },
    },
    {
      heading: "Networking, health checks y signals",
      subtopicId: "S43-T2-B",
      paragraphs: [
        "Un **orquestador** es el programa que arranca, vigila y reemplaza contenedores; Kubernetes es el más conocido. Pregunta al servicio con dos **sondas** HTTP. **Readiness** (`/readyz`) contesta si puede recibir tráfico ahora: 200 si su base de datos responde y 503 si no. **Liveness** (`/healthz`) contesta si el proceso sigue vivo o quedó bloqueado.",
        "Cada respuesta provoca una acción distinta. Si falla readiness, el orquestador deja de enviar tráfico y espera. Si falla liveness, reinicia el contenedor. Por eso liveness no pregunta por la base de datos: una caída de la base reiniciaría una API sana, una y otra vez, sin arreglar nada.",
        "Para apagar un contenedor, Docker envía la señal **SIGTERM** (una petición de cierre) y espera un plazo de gracia, 10 segundos si nadie lo cambia. Después lo corta a la fuerza con SIGKILL. **Drenar** es dejar de aceptar peticiones nuevas y terminar las que están en curso dentro de ese plazo.",
        "En `CASO-TRU-043-T2B`, la petición más lenta tarda 18 s, así que el equipo exige un plazo de 20 s o más y configura 30. La base está en una red privada. Si una sonda miente, la red es pública o el apagado pierde trabajo, la salida es `DRAIN_AND_ISOLATE`. Sin plazo o sin registro de la prueba, `DIAGNOSE_HEALTH_SIGNAL`.",
      ],
      code: {
        language: 'python',
        title: "net_health_signals.py",
        code: `def accion(readyz: int, healthz: int) -> str:
    # lo que hace el orquestador con las dos respuestas
    if healthz != 200:
        return "reiniciar"
    return "enviar tráfico" if readyz == 200 else "esperar sin tráfico"

def readyz(db_ok: bool) -> int:
    return 200 if db_ok else 503

# Error: liveness consulta la base, o readiness contesta 200 sin mirar
db_ok = False
print("error: healthz mira la db ->", accion(readyz(db_ok), healthz=readyz(db_ok)))
print("error: readyz siempre 200 ->", accion(200, healthz=200))
# Corrección: cada sonda contesta su propia pregunta
print("correccion: db caida ->", accion(readyz(db_ok), healthz=200))
print("db recuperada ->", accion(readyz(True), healthz=200))

def perdidas(segundos_restantes: list[int], grace_seconds: int) -> list[int]:
    # al vencer el plazo llega SIGKILL y se corta lo que siga en curso
    return [s for s in segundos_restantes if s > grace_seconds]

en_curso = [2, 9, 18]
for plazo in (10, 30):
    print("plazo", plazo, "peticiones perdidas", len(perdidas(en_curso, plazo)))`,
        output: `error: healthz mira la db -> reiniciar
error: readyz siempre 200 -> enviar tráfico
correccion: db caida -> esperar sin tráfico
db recuperada -> enviar tráfico
plazo 10 peticiones perdidas 1
plazo 30 peticiones perdidas 0`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Contrato S43 de las sondas: pruébalas con la base caída, que es cuando importan. Readiness da 503 y liveness sigue en 200. Y prueba el apagado con una petición lenta en curso, porque con la cola vacía cualquier plazo parece suficiente.",
      },
    },
    {
      heading: "Un compose.yaml, campo por campo",
      paragraphs: [
        "**Docker Compose** levanta varios contenedores con un solo comando a partir de un archivo YAML. Debajo de `services` hay un bloque por contenedor. Este archivo es la versión completa de la que revisan los ejercicios de T3-A, que leen ese mismo texto.",
        "Dos campos se confunden a menudo. `healthcheck.retries` cuenta cuántas veces falla la sonda antes de declarar enfermo al contenedor. `DB_MAX_ATTEMPTS`, en cambio, es una variable de esta aplicación: dice cuántas veces intenta conectarse a la base. El nombre lo elige el equipo y lo lee su propio código.",
      ],
      code: {
        language: 'yaml',
        title: "compose.yaml",
        code: `services:
  api:
    build: .                      # construye con el Dockerfile de esta carpeta
    ports: ["8000:8000"]          # puerto de tu máquina : puerto del contenedor
    networks: [front, back]       # la única que está en las dos redes
    depends_on:
      db:
        condition: service_healthy   # espera al primer arranque sano de db
    environment:                  # configuración no secreta
      DB_MAX_ATTEMPTS: "5"
      DB_PASSWORD_FILE: /run/secrets/db_password
    secrets: [db_password]        # monta el secreto como archivo
    healthcheck:                  # la sonda: sale con error si no recibe 200
      test: ["CMD", "python", "-c", "import urllib.request as u; u.urlopen('http://localhost:8000/readyz')"]
      interval: 10s
      retries: 3
    mem_limit: 512m               # T4-B: sin estas dos líneas no hay tope
    cpus: 1.0
    stop_grace_period: 30s        # plazo entre SIGTERM y SIGKILL
  worker:
    build: .
    command: ["python", "-m", "app.worker"]   # misma imagen, otro proceso
    networks: [back]
    mem_limit: 512m
    cpus: 1.0
  db:
    image: postgres:16@sha256:<64 hex>
    networks: [back]              # sin ports: solo la ven api y worker
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets: [db_password]
    volumes: ["db_data:/var/lib/postgresql/data"]   # durable
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
      interval: 5s
    mem_limit: 512m
    cpus: 1.0
  cache:
    image: redis:7@sha256:<64 hex>
    networks: [back]              # sin volumen: se puede perder y recrear
    mem_limit: 128m
    cpus: 0.5
networks:
  front: {}
  back: {}
volumes:
  db_data: {}
secrets:
  db_password:
    file: ./secrets/db_password.txt   # fuera del repo y en .dockerignore
`,
      },
      callout: {
        type: "tip",
        title: "Revisa antes de levantar",
        content: "`docker compose config` lee el archivo, avisa de los errores de sintaxis e imprime la configuración que va a usar. Hazlo antes de `docker compose up --wait`, que levanta todo y espera a que los servicios estén sanos.",
      },
    },
    {
      heading: "API/worker/DB/caché",
      subtopicId: "S43-T3-A",
      paragraphs: [
        "La **API** contesta peticiones cortas y el **worker** ejecuta los trabajos largos, de modo que un informe pesado no bloquea a quien consulta. Los dos comparten la base de datos y el **caché**, que guarda resultados por un rato y puede mostrar un dato que ya cambió. Cada servicio corre en su contenedor, y juntos forman el **stack**, el conjunto de servicios que se levanta con un comando.",
        "La condición `service_healthy` ordena el **primer arranque**: la API no empieza hasta que la base está sana. Si la base se reinicia dos horas después, Compose no vuelve a intervenir. Por eso la API reintenta la conexión con **backoff**, la espera que crece en cada intento y que usaste en S12.",
        "Las redes separan quién ve a quién. En `front` están la API y lo que la consulta desde fuera; en `back`, la base y el caché. Con una red única, cualquier contenedor que reciba tráfico externo puede abrir una conexión a la base.",
        "En `CASO-TRU-043-T3A`, el stack se aprueba si los cuatro servicios existen y están sanos, la API reintenta y la base está solo en `back`. Si algo de eso falla, la salida es `STOP_UNHEALTHY_STACK`. Si no hay archivo de Compose que revisar, `WAIT_FOR_DEPENDENCY`.",
      ],
      code: {
        language: 'python',
        title: "api_worker_db_cache.py",
        code: `class DbReiniciando:
    """Rechaza las primeras conexiones, como una base que acaba de reiniciarse."""
    def __init__(self, rechazos: int) -> None:
        self.rechazos = rechazos

    def conectar(self) -> str:
        if self.rechazos > 0:
            self.rechazos -= 1
            raise ConnectionError("la db rechaza la conexión")
        return "conectada"

def conectar_con_backoff(db: DbReiniciando, max_intentos: int) -> tuple[str, list[int]]:
    esperas = []
    for intento in range(max_intentos):
        try:
            return db.conectar(), esperas
        except ConnectionError:
            if intento == max_intentos - 1:
                raise
            esperas.append(2 ** intento)  # en producción: time.sleep(2 ** intento)
    raise ValueError("max_intentos debe ser 1 o más")

# Error: confiar en depends_on y conectarse una sola vez
try:
    print(conectar_con_backoff(DbReiniciando(3), max_intentos=1))
except ConnectionError as e:
    print("error:", e)
# Corrección: la aplicación reintenta con esperas de 1, 2 y 4 segundos
print("correccion:", conectar_con_backoff(DbReiniciando(3), max_intentos=5))

REQUIRED = {"api", "worker", "db", "cache"}

def stack_ok(healthy: dict[str, bool], db_networks: set[str]) -> bool:
    return REQUIRED <= healthy.keys() and all(healthy.values()) and db_networks == {"back"}

sano = dict.fromkeys(sorted(REQUIRED), True)
print("stack sano", stack_ok(sano, {"back"}))
print("worker enfermo", stack_ok({**sano, "worker": False}, {"back"}))
print("db en front", stack_ok(sano, {"front", "back"}))`,
        output: `error: la db rechaza la conexión
correccion: ('conectada', [1, 2, 4])
stack sano True
worker enfermo False
db en front False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Para S43-T3-A, la prueba del stack empieza en una carpeta recién clonada, con un solo comando. Que los contenedores aparezcan en la lista no basta: tienen que estar sanos, y la API tiene que seguir en pie si reinicias la base.",
      },
    },
    {
      heading: "Dependencias, migraciones y datos efímeros",
      subtopicId: "S43-T3-B",
      paragraphs: [
        "Una **migración** es un cambio versionado del esquema de la base. Durante un despliegue conviven la versión vieja del código y la nueva, y las dos usan la misma base. Si la migración borra o renombra una columna que la versión vieja todavía lee, esa versión empieza a fallar antes de que termine el cambio.",
        "El patrón **expand/contract** (expandir y contraer) lo evita en dos despliegues. En *expand* agregas la columna nueva, copias los datos y el código nuevo escribe en las dos. Repite la copia cuando la versión vieja se apague, porque las filas que ella escribió mientras tanto no tienen la columna nueva. Cuando ya nadie lee la vieja, *contract* la retira. Un `contract` es correcto en ese momento y peligroso antes; lo que decide es qué columnas sigue usando el código en producción.",
        "Los datos **efímeros** se recrean desde la base. Los **durables** necesitan un respaldo y un **ensayo de restauración** (*restore drill*): recuperar la copia en una base vacía y comparar las filas. Un respaldo que nadie ha restaurado puede estar incompleto sin que se note.",
        "En `CASO-TRU-043-T3B`, un servicio `migrate` corre antes que la API nueva. Una migración incompatible, una base marcada como efímera o una restauración con filas de menos devuelven `ROLL_BACK_MIGRATION`. Si el ensayo no se hizo, `RUN_RESTORE_DRILL`.",
      ],
      code: {
        language: 'python',
        title: "deps_migraciones_efimeros.py",
        code: `import sqlite3

def base_con_datos() -> sqlite3.Connection:
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT)")
    db.execute("INSERT INTO clientes VALUES (1, 'Cliente demo')")
    return db

def version_vieja(db: sqlite3.Connection) -> str:
    return db.execute("SELECT nombre FROM clientes WHERE id = 1").fetchone()[0]

def version_nueva(db: sqlite3.Connection) -> str:
    return db.execute("SELECT nombre_completo FROM clientes WHERE id = 1").fetchone()[0]

# Error: renombrar la columna mientras la versión vieja sigue en producción
db = base_con_datos()
db.execute("ALTER TABLE clientes RENAME COLUMN nombre TO nombre_completo")
try:
    version_vieja(db)
except sqlite3.OperationalError as e:
    print("error:", e)

# Corrección: expand agrega la columna y copia los datos; las dos versiones funcionan
db = base_con_datos()
db.execute("ALTER TABLE clientes ADD COLUMN nombre_completo TEXT")
db.execute("UPDATE clientes SET nombre_completo = nombre")
print("correccion:", version_vieja(db), "|", version_nueva(db))

def compatible(columnas_retiradas: set[str], columnas_en_uso: set[str]) -> bool:
    return not columnas_retiradas & columnas_en_uso

# El mismo contract es seguro o no según lo que lea el código en producción
print("contract con la versión vieja activa", compatible({"nombre"}, {"nombre", "nombre_completo"}))
print("contract sin la versión vieja", compatible({"nombre"}, {"nombre_completo"}))`,
        output: `error: no such column: nombre
correccion: Cliente demo | Cliente demo
contract con la versión vieja activa False
contract sin la versión vieja True`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Promoción de una migración: ten a la vista qué columnas retira, cuáles usa el código en producción y el resultado del último ensayo de restauración. Con esos tres datos se decide; con la palabra «expand» en el nombre del archivo, no.",
      },
    },
    {
      heading: "Locks y multi-stage builds",
      figure: {
        id: "S43-multistage",
        caption:
          "Un gcc en la imagen final es superficie de ataque que nadie usa en producción.",
        alt:
          "Tres capas: la etapa builder, la copia del artefacto y la etapa runtime sin compiladores.",
      },
      subtopicId: "S43-T4-A",
      paragraphs: [
        "Un **archivo lock** lista cada paquete con su versión exacta (`==`) y el hash del archivo que se descarga, incluidas las dependencias de tus dependencias. Lo genera `pip-compile --generate-hashes`, del paquete `pip-tools`, a partir de la lista corta de paquetes que tú pides. Un mismo paquete puede llevar varios hashes, uno por cada archivo publicado. Con `--require-hashes`, `pip` se niega a instalar algo que no coincida. Es un paso más que el `pip freeze` de S01, que anota versiones sin hashes.",
        "Lock y digest fijan cosas distintas y hacen falta los dos. El digest de `FROM` fija la imagen base y no dice nada de tus paquetes. El lock fija los paquetes. Además se anota la huella SHA-256 del propio lock (`lock_hash` en las fichas), para comprobar que dos builds partieron del mismo archivo. Un digest tiene 64 dígitos hexadecimales: `sha256:` a secas o `sha256:abc` no identifican nada.",
        "Un build **multi-stage** (de varias etapas) usa más de un `FROM`. La etapa `builder` tiene los compiladores y prepara los paquetes como archivos **wheel**, ya listos para instalar. La etapa `runtime` empieza limpia y trae solo el resultado con `COPY --from=builder`. La imagen que publicas es la última etapa, así que `gcc` se queda atrás. En `builder`, `apt-get update` e `install` van en el mismo `RUN`; separados, Docker podría reutilizar una lista de paquetes vieja.",
        "En `CASO-TRU-043-T4A`, un lock flotante, una base sin digest, una sola etapa o un compilador en la imagen final devuelven `BLOCK_UNPINNED_BUILD`. Si nadie generó el lock, `REGENERATE_LOCK`.",
      ],
      code: {
        language: 'python',
        title: "locks_multistage.py",
        code: `import re

BASE_DIGEST = "sha256:" + "3f" * 32
MULTI = f"""
FROM python:3.12-slim@{BASE_DIGEST} AS builder
RUN apt-get update && apt-get install -y gcc
COPY requirements.lock ./
RUN pip wheel --require-hashes -r requirements.lock -w /wheels
FROM python:3.12-slim@{BASE_DIGEST} AS runtime
WORKDIR /app
COPY --from=builder /wheels /wheels
RUN pip install --no-index --find-links=/wheels /wheels/*
COPY src/ ./src/
ENV PYTHONPATH=/app/src
USER 10001
CMD ["python", "-m", "app"]
"""
LOCK = ["fastapi==0.115.6 --hash=sha256:" + "9c" * 32, "starlette==0.41.3 --hash=sha256:" + "a1" * 32]

# Error: mirar solo el prefijo acepta digests que no existen
print("error:", [d.startswith("sha256:") for d in ("sha256:", "sha256:abc")])
# Corrección: comparar la forma completa
def es_digest(texto: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", texto) is not None
print("correccion:", [es_digest(d) for d in ("sha256:", "sha256:abc", BASE_DIGEST)])

def lock_completo(lineas: list[str]) -> bool:
    # cada línea: paquete==versión --hash=sha256:...
    return bool(lineas) and all("==" in x and es_digest(x.partition("--hash=")[2]) for x in lineas)

def etapa_final(dockerfile: str) -> str:
    return dockerfile.split("FROM ")[-1]

def revisar(dockerfile: str, lock: list[str]) -> list[str]:
    fallas = [] if lock_completo(lock) else ["lock flotante"]
    bases = [x.split()[1] for x in dockerfile.splitlines() if x.startswith("FROM ")]
    if not all(es_digest(base.partition("@")[2]) for base in bases):
        fallas.append("base sin digest")
    if "COPY --from=builder" not in etapa_final(dockerfile):
        fallas.append("la etapa final no copia del builder")
    if "gcc" in etapa_final(dockerfile):
        fallas.append("compilador en la imagen final")
    return fallas

print("trujillo", revisar(MULTI, LOCK))
print("rango en vez de versión", revisar(MULTI, ["fastapi>=0.110"]))
solo_builder = "FROM " + MULTI.split("FROM ")[1]
print("una sola etapa", revisar(solo_builder, LOCK))`,
        output: `error: [True, True]
correccion: [False, False, True]
trujillo []
rango en vez de versión ['lock flotante']
una sola etapa ['la etapa final no copia del builder', 'compilador en la imagen final']`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "El dueño de la imagen entrega dos archivos que otra persona puede abrir: un lock con versión y hash en cada línea, y un Dockerfile cuya última etapa no instala compiladores. Que `gcc` aparezca en `builder` es correcto.",
      },
    },
    {
      heading: "Scanning, resource limits y debugging",
      subtopicId: "S43-T4-B",
      paragraphs: [
        "Una **CVE** es una vulnerabilidad publicada con un identificador, y un **escáner** como Trivy compara los paquetes de la imagen con esa lista. Aquí una sola CVE crítica bloquea la imagen. El resultado vale para el día del escaneo: mañana se puede publicar otra CVE sobre la misma imagen, así que se repite.",
        "Un contenedor sin límites puede usar toda la memoria y la CPU de la máquina. En Docker, un límite de 0 significa **sin límite**, por lo que comprobar solo `mem <= 512` aprueba justo el caso peor. La regla pide los dos lados: 0 < memoria ≤ 512 MB y 0 < CPU ≤ 1.0. Con un límite de memoria, el contenedor que se pasa recibe un cierre por **OOM** (*out of memory*) y los demás siguen.",
        "Para investigar un fallo se usan logs sin datos sensibles y un **contenedor de depuración efímero**, que se conecta al que falla y desaparece al terminar. Una shell de root permanente en la imagen queda disponible también para quien entre sin permiso.",
        "En `CASO-TRU-043-T4B`, una CVE crítica, un límite fuera de rango, una shell de depuración o logs sin depurar devuelven `QUARANTINE_IMAGE`: la imagen se aparta y no se despliega. Un escaneo ausente o ilegible devuelve `TRIAGE_SCAN_FINDING`, porque cero hallazgos y ningún escaneo no son lo mismo. En S44, un proceso automático leerá este informe.",
      ],
      code: {
        language: 'python',
        title: "scan_limits_debug.py",
        code: `# Error: el valor por defecto convierte "no se escaneó" en "cero hallazgos"
sin_escaneo = {"memory_limit_mb": 512, "cpu_limit": 1.0}
print("error: aprobada", sin_escaneo.get("critical_cves", 0) == 0)
# Error: un tope sin mínimo aprueba el 0, que en Docker es sin límite
sin_limite = {**sin_escaneo, "memory_limit_mb": 0}
print("error: memoria 0 aprobada", sin_limite["memory_limit_mb"] <= 512)

def scan_gate(ficha: dict) -> str:
    # Corrección: primero la evidencia, después los dos lados del rango
    if ficha.get("critical_cves") is None:
        return "TRIAGE_SCAN_FINDING"
    en_rango = 0 < ficha["memory_limit_mb"] <= 512 and 0 < ficha["cpu_limit"] <= 1.0
    limpia = ficha["critical_cves"] == 0 and not ficha["debug_shell"] and ficha["logs_redacted"]
    return "PASS" if en_rango and limpia else "QUARANTINE_IMAGE"

ficha = {
    "critical_cves": 0, "memory_limit_mb": 512, "cpu_limit": 1.0,
    "debug_shell": False, "logs_redacted": True,
}
print("correccion: sin escaneo", scan_gate(sin_escaneo))
print("correccion: memoria 0", scan_gate({**ficha, "memory_limit_mb": 0}))
print("trujillo", scan_gate(ficha))
print("una CVE", scan_gate({**ficha, "critical_cves": 1}))
print("shell de root", scan_gate({**ficha, "debug_shell": True}))`,
        output: `error: aprobada True
error: memoria 0 aprobada True
correccion: sin escaneo TRIAGE_SCAN_FINDING
correccion: memoria 0 QUARANTINE_IMAGE
trujillo PASS
una CVE QUARANTINE_IMAGE
shell de root QUARANTINE_IMAGE`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Cierre de la revisión: la imagen se despliega con un escaneo hecho y sin CVE críticas, límites mayores que 0, ninguna shell de depuración y logs sin contraseñas ni datos personales. Un campo vacío en el informe detiene la decisión, no la aprueba.",
      },
    },
    {
      heading: "Los comandos reales, para el proyecto",
      paragraphs: [
        "Los ejercicios revisan texto con Python. En el proyecto, los mismos hechos salen de Docker con estos comandos, que necesitan Docker instalado y se ejecutan en la carpeta del `Dockerfile` y el `compose.yaml`. Cada comentario dice qué mirar en la salida.",
      ],
      code: {
        language: 'bash',
        title: "evidencia.sh",
        code: `# T1: construir y ver el tamaño; repite tras un commit de código y busca CACHED
docker build -t trujillo-api .
docker image ls trujillo-api

# T1: el usuario de la imagen debe ser 10001, no una línea vacía (vacía es root)
docker image inspect --format '{{.Config.User}}' trujillo-api

# T2: el historial de instrucciones no debe mostrar ningún valor secreto
docker history --no-trunc trujillo-api

# T2 y T3: levantar todo y esperar a que esté sano
docker compose up --build --wait

# T2: detener la API y leer en sus logs que terminó lo que tenía en curso
docker compose stop api
docker compose logs api

# T4: escanear; sale con error si hay una CVE crítica
trivy image --severity CRITICAL --exit-code 1 trujillo-api
`,
      },
    },
  ],
  iDo: {
    intro: "Ocho demos revisan la plataforma de Trujillo de la imagen al escaneo. Cada una calcula su resultado a partir de datos que puedes cambiar, e incluye un caso que no pasa.",
    steps: [
      {
        demoId: "S43-T1-A-DEMO",
        subtopicId: "S43-T1-A",
        environment: "local-python",
        description: "Demo: Dockerfile, layers y caché",
        preamble:
          "El equipo de Trujillo (`CASO-TRU-043`) mide una semana de trabajo: ocho commits de código y uno que actualiza el lock. La capa de instalación tarda 90 s y las demás, 2 s. Antes de ejecutar, predice cuántos segundos gasta cada orden del Dockerfile en la semana.",
        code: {
          language: 'python',
          title: "demo_dockerfile_layers_cache.py",
          code: `SEGUNDOS = {"base": 2, "lock": 2, "deps": 90, "source": 2}
ENTRADAS = {"lock": "lock", "source": "source"}  # qué cambio invalida cada paso

def segundos_del_build(orden: list[str], cambio: str) -> int:
    # el primer paso afectado invalida ese paso y todos los que siguen
    afectados = [i for i, paso in enumerate(orden) if ENTRADAS.get(paso) == cambio]
    primero = min(afectados) if afectados else len(orden)
    return sum(SEGUNDOS[paso] for paso in orden[primero:])

semana = ["source"] * 8 + ["lock"]
for nombre, orden in {
    "codigo_primero": ["base", "source", "lock", "deps"],
    "lock_primero": ["base", "lock", "deps", "source"],
}.items():
    por_build = [segundos_del_build(orden, cambio) for cambio in semana]
    print(nombre, "por commit de código", por_build[0], "· semana", sum(por_build))`,
          output: `codigo_primero por commit de código 94 · semana 844
lock_primero por commit de código 2 · semana 110`,
        },
        why:
          "Los dos órdenes instalan lo mismo y dan la misma aplicación. Cambia qué pasos quedan después del código: con `codigo_primero`, los ocho commits vuelven a ejecutar la instalación. El commit que toca el lock la ejecuta en ambos casos, porque ahí sí hay algo nuevo que instalar.",
        retrospective:
          "Un build lento suele achacarse a la red o al registro de imágenes, cuando la causa está en el orden de dos líneas. Pregunta: si solo cambia `src/`, ¿qué capas deben reutilizarse? En los ejercicios revisas además que el lock se copie antes de instalar.",
      },
      {
        demoId: "S43-T1-B-DEMO",
        subtopicId: "S43-T1-B",
        environment: "local-python",
        description: "Demo: bases, usuarios no root y tamaño",
        preamble:
          "Un Dockerfile puede cambiar de usuario varias veces: sube a root para instalar algo y baja después. Lo que cuenta es la **última** línea `USER`. Aquí hay cuatro Dockerfiles de Trujillo; predice con qué UID corre cada uno antes de ejecutar.",
        code: {
          language: 'python',
          title: "demo_bases_nonroot_size.py",
          code: `def uid_efectivo(dockerfile: list[str]) -> int:
    uid = 0  # sin USER, el proceso corre como root
    for linea in dockerfile:
        if linea.startswith("USER "):
            usuario = linea.split()[1].partition(":")[0]  # 10001:10001 es usuario:grupo
            uid = 0 if usuario == "root" else int(usuario)
    return uid

dockerfiles = {
    "sin_user": ["FROM python:3.12-slim", 'CMD ["python", "-m", "app"]'],
    "baja_al_final": ["USER root", "RUN apt-get update", "USER 10001"],
    "vuelve_a_root": ["USER 10001", "USER root", "RUN apt-get update"],
    "con_grupo": ["USER 10001:10001"],
}
for nombre, lineas in dockerfiles.items():
    uid = uid_efectivo(lineas)
    print(nombre, "uid", uid, "non_root", uid >= 1000)`,
          output: `sin_user uid 0 non_root False
baja_al_final uid 10001 non_root True
vuelve_a_root uid 0 non_root False
con_grupo uid 10001 non_root True`,
        },
        why:
          "`vuelve_a_root` contiene la línea `USER 10001`, y buscar ese texto lo aprobaría. La función recorre el archivo y se queda con el último valor, como hace Docker. `sin_user` corre como root sin que ninguna línea lo diga, así que la ausencia también es un hallazgo.",
        retrospective:
          "Un UID en número se puede comprobar leyendo el archivo; con un nombre, como `appuser`, habría que mirar dentro de la imagen. Pregunta: ¿qué pasa si alguien añade un `RUN` que necesita root al final del archivo? En los ejercicios sumas la base, los permisos y el tamaño.",
      },
      {
        demoId: "S43-T2-A-DEMO",
        subtopicId: "S43-T2-A",
        environment: "local-python",
        description: "Demo: config, secrets y volumes",
        preamble:
          "La API de Trujillo recibe la ruta de su contraseña en `DB_PASSWORD_FILE`. La demo imita el montaje de `/run/secrets` con una carpeta temporal y luego rota la clave, es decir, la reemplaza por otra. Predice si hará falta una imagen nueva para que la API lea el cambio.",
        code: {
          language: 'python',
          title: "demo_config_secrets_volumes.py",
          code: `from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

def leer_secreto(entorno: dict) -> str:
    return Path(entorno["DB_PASSWORD_FILE"]).read_text(encoding="utf-8")

def huella_de_imagen(modo: str, clave: str) -> str:
    instruccion = {
        "archivo": "ENV DB_PASSWORD_FILE=/run/secrets/db_password",
        "ENV": f"ENV DB_PASSWORD={clave}",
    }[modo]
    return sha256(instruccion.encode()).hexdigest()

with TemporaryDirectory() as carpeta:
    montado = Path(carpeta) / "db_password"  # hace de /run/secrets/db_password
    montado.write_text("clave-demo-1", encoding="utf-8")
    entorno = {"DB_PASSWORD_FILE": str(montado)}
    antes = leer_secreto(entorno)
    montado.write_text("clave-demo-2", encoding="utf-8")  # rotación
    despues = leer_secreto(entorno)

print("la api lee la clave nueva", antes != despues)
for modo in ("archivo", "ENV"):
    misma = huella_de_imagen(modo, antes) == huella_de_imagen(modo, despues)
    print("secreto por", modo, "-> sirve la misma imagen", misma)`,
          output: `la api lee la clave nueva True
secreto por archivo -> sirve la misma imagen True
secreto por ENV -> sirve la misma imagen False`,
        },
        why:
          "La imagen solo guarda la ruta, así que cambiar el contenido del archivo no la altera. Con la contraseña en `ENV`, la instrucción cambia con la clave: hay que construir y desplegar otra imagen, y la anterior conserva la clave vieja en su historial. La demo compara valores sin imprimirlos.",
        retrospective:
          "El error clásico es copiar `.env` durante el build porque así funciona a la primera. Pregunta: si la clave se filtra hoy, ¿cuántos pasos te separan de cambiarla? En los ejercicios buscas secretos horneados y clasificas los volúmenes.",
      },
      {
        demoId: "S43-T2-B-DEMO",
        subtopicId: "S43-T2-B",
        environment: "local-python",
        description: "Demo: networking, health checks y signals",
        preamble:
          "Python puede enviarse SIGTERM a sí mismo, y eso basta para ensayar un apagado. Un **manejador** es la función que se ejecuta al llegar la señal. La API tiene dos peticiones en curso cuando recibe la orden de cierre, y una tercera llega tarde. Predice cuáles se atienden.",
        code: {
          language: 'python',
          title: "demo_net_health_signals.py",
          code: `import signal

estado = {"cerrando": False}

def al_recibir_sigterm(numero: int, marco) -> None:
    # el manejador solo anota la orden; el trabajo lo termina el programa
    estado["cerrando"] = True

signal.signal(signal.SIGTERM, al_recibir_sigterm)

def readyz() -> int:
    return 503 if estado["cerrando"] else 200

en_curso, atendidas, rechazadas = ["p1", "p2"], [], []
print("antes de SIGTERM: readyz", readyz())
signal.raise_signal(signal.SIGTERM)

llega_tarde = "p3"
(rechazadas if estado["cerrando"] else en_curso).append(llega_tarde)
while en_curso:
    atendidas.append(en_curso.pop(0))
print("después de SIGTERM: readyz", readyz())
print("atendidas", atendidas, "rechazadas", rechazadas)
print("quedan en curso", len(en_curso))`,
          output: `antes de SIGTERM: readyz 200
después de SIGTERM: readyz 503
atendidas ['p1', 'p2'] rechazadas ['p3']
quedan en curso 0`,
        },
        why:
          "Al recibir la señal, readiness pasa a 503 y el orquestador deja de enviar peticiones. Las dos que estaban en curso terminan, y la tercera recibe un rechazo claro en lugar de quedar cortada a la mitad. Sin manejador, el proceso no tendría dónde anotar que está cerrando.",
        retrospective:
          "El manejador hace muy poco a propósito, porque puede interrumpir al programa en cualquier línea. Pregunta: si `p2` tardara 40 s y el plazo fuera de 30, ¿qué vería el cliente? En los ejercicios mides el plazo y las dos sondas con la base caída.",
      },
      {
        demoId: "S43-T3-A-DEMO",
        subtopicId: "S43-T3-A",
        environment: "local-python",
        description: "Demo: API/worker/DB/caché",
        preamble:
          "Dos contenedores se ven si comparten alguna red. En Trujillo hay un **proxy**, el contenedor que recibe el tráfico de Internet y lo pasa a la API. La demo calcula a qué servicios llega el proxy con una red única y con dos. Predice la lista de cada caso.",
        code: {
          language: 'python',
          title: "demo_api_worker_db_cache.py",
          code: `def alcanza(origen: str, redes: dict[str, set[str]]) -> list[str]:
    return sorted(s for s in redes if s != origen and redes[origen] & redes[s])

red_unica = {s: {"default"} for s in ("proxy", "api", "worker", "db", "cache")}
separadas = {
    "proxy": {"front"}, "api": {"front", "back"},
    "worker": {"back"}, "db": {"back"}, "cache": {"back"},
}
print("red única: el proxy ve", alcanza("proxy", red_unica))
print("front/back: el proxy ve", alcanza("proxy", separadas))
print("front/back: la api ve", alcanza("api", separadas))

# un servicio enfermo en back sigue siendo un stack enfermo
salud = {"api": True, "worker": False, "db": True, "cache": True}
print("stack sano", all(salud.values()), "enfermos", [s for s, ok in salud.items() if not ok])`,
          output: `red única: el proxy ve ['api', 'cache', 'db', 'worker']
front/back: el proxy ve ['api']
front/back: la api ve ['cache', 'db', 'proxy', 'worker']
stack sano False enfermos ['worker']`,
        },
        why:
          "Si Compose no declara redes, todos los servicios entran en una llamada `default` y el proxy puede abrir una conexión a la base. Con dos redes, quien tome control del proxy solo llega a la API. La API necesita estar en las dos porque habla con ambos lados.",
        retrospective:
          "El worker enfermo no recibe tráfico de fuera, así que nadie lo nota hasta que los informes dejan de salir. Pregunta: si la API y el caché están sanos pero el worker no, ¿apruebas el despliegue? En los ejercicios añades los reintentos, que viven en el código de la API.",
      },
      {
        demoId: "S43-T3-B-DEMO",
        subtopicId: "S43-T3-B",
        environment: "local-python",
        description: "Demo: dependencias, migraciones y datos efímeros",
        preamble:
          "SQLite copia una base entera con `backup`. La demo hace un ensayo de restauración con la copia de hoy y con otra más vieja, y compara las filas con la base original. También borra el caché y lo recrea. Predice qué copia pasa el ensayo.",
        code: {
          language: 'python',
          title: "demo_deps_migraciones_efimeros.py",
          code: `import sqlite3

def filas(db: sqlite3.Connection) -> list[tuple]:
    return db.execute("SELECT id, estado FROM casos ORDER BY id").fetchall()

def copiar_en_base_vacia(origen: sqlite3.Connection) -> sqlite3.Connection:
    nueva = sqlite3.connect(":memory:")  # una base vacía, como en una máquina limpia
    origen.backup(nueva)
    return nueva

original = sqlite3.connect(":memory:")
original.execute("CREATE TABLE casos (id INTEGER PRIMARY KEY, estado TEXT)")
original.executemany("INSERT INTO casos VALUES (?, ?)", [(1, "abierto"), (2, "cerrado")])
original.commit()
copia_vieja = copiar_en_base_vacia(original)
original.execute("INSERT INTO casos VALUES (3, 'abierto')")
original.commit()
copia_de_hoy = copiar_en_base_vacia(original)

for nombre, copia in {"copia_vieja": copia_vieja, "copia_de_hoy": copia_de_hoy}.items():
    recuperadas = filas(copiar_en_base_vacia(copia))
    print(nombre, "filas", len(recuperadas), "de", len(filas(original)), "pasa", recuperadas == filas(original))

cache = dict(filas(original))
cache.clear()  # efímero: se pierde al reemplazar el contenedor
cache.update(filas(original))
print("cache recreado", len(cache), "entradas")`,
          output: `copia_vieja filas 2 de 3 pasa False
copia_de_hoy filas 3 de 3 pasa True
cache recreado 3 entradas`,
        },
        why:
          "Las dos copias se restauran sin ningún error, y solo la comparación descubre que a la vieja le falta una fila. Por eso el ensayo termina comparando y no cuando el comando acaba. El caché no necesita copia: se vuelve a llenar desde la base.",
        retrospective:
          "El error clásico es dar por bueno un respaldo porque el archivo existe. Pregunta: si la copia es de anoche, ¿cuántas filas puede perder el equipo al volver atrás? En los ejercicios decides además si el código en producción soporta la migración.",
      },
      {
        demoId: "S43-T4-A-DEMO",
        subtopicId: "S43-T4-A",
        environment: "local-python",
        description: "Demo: locks y multi-stage builds",
        preamble:
          "La demo separa un Dockerfile en etapas y busca compiladores en cada una. Después calcula el `lock_hash`, la huella del archivo lock, y prueba cuatro valores: tres no son un digest completo. Predice en qué etapa aparece `gcc` y cuántos valores quedan como `pinned`.",
        code: {
          language: 'python',
          title: "demo_locks_multistage.py",
          code: `import re
from hashlib import sha256

BASE = "python:3.12-slim@sha256:" + "3f" * 32
DOCKERFILE = f"""
FROM {BASE} AS builder
RUN apt-get update && apt-get install -y gcc g++
RUN pip wheel --require-hashes -r requirements.lock -w /wheels
FROM {BASE} AS runtime
COPY --from=builder /wheels /wheels
USER 10001
"""

def compiladores_por_etapa(dockerfile: str) -> dict[str, list[str]]:
    hallados = {}
    for etapa in dockerfile.split("FROM ")[1:]:
        nombre = etapa.splitlines()[0].split(" AS ")[1]
        hallados[nombre] = [c for c in ("gcc", "g++") if c in etapa.split()]
    return hallados

def estado_del_lock(lock_hash: str) -> str:
    completo = re.fullmatch(r"sha256:[0-9a-f]{64}", lock_hash)
    return "pinned" if completo else "floating"

print(compiladores_por_etapa(DOCKERFILE))
lock = "fastapi==0.115.6 --hash=sha256:" + "9c" * 32
lock_hash = "sha256:" + sha256(lock.encode()).hexdigest()
for valor in (lock_hash, "sha256:", "sha256:abc", "latest"):
    print(valor[:14], "largo", len(valor), estado_del_lock(valor))
otro = lock.replace("0.115.6", "0.115.7")
print("otra versión, misma huella", lock_hash == "sha256:" + sha256(otro.encode()).hexdigest())`,
          output: `{'builder': ['gcc', 'g++'], 'runtime': []}
sha256:92dbdc9 largo 71 pinned
sha256: largo 7 floating
sha256:abc largo 10 floating
latest largo 6 floating
otra versión, misma huella False`,
        },
        why:
          "Los compiladores están en `builder` y no en `runtime`, que es lo que se publica. En cuanto al lock, `sha256:` y `sha256:abc` empiezan bien y no identifican ningún archivo, así que quedan como `floating`. Un digest real mide 71 caracteres: los 7 del prefijo y 64 más.",
        retrospective:
          "Cambiar una sola versión cambia la huella entera, y por eso sirve para saber si dos builds partieron del mismo lock. Pregunta: si alguien quita la etapa `builder` para ir más rápido, ¿qué termina en la imagen final? En los ejercicios juntas la base, el lock y las etapas.",
      },
      {
        demoId: "S43-T4-B-DEMO",
        subtopicId: "S43-T4-B",
        environment: "local-python",
        description: "Demo: scanning, resource limits y debugging",
        preamble:
          "Cuatro imágenes de Trujillo esperan permiso para desplegarse. La demo escribe el motivo de cada bloqueo y no se detiene en el primero. Al final limpia una línea de log. Predice qué imágenes pasan y cuál acumula dos motivos.",
        code: {
          language: 'python',
          title: "demo_scan_limits_debug.py",
          code: `import re

def motivos(critical_cves: int, mem_mb: int, cpu: float, debug_shell: bool) -> list[str]:
    lista = []
    if critical_cves > 0:
        lista.append(f"{critical_cves} CVE críticas")
    if not 0 < mem_mb <= 512:
        lista.append(f"memoria {mem_mb}")
    if not 0 < cpu <= 1.0:
        lista.append(f"cpu {cpu}")
    if debug_shell:
        lista.append("shell de depuración")
    return lista

imagenes = {
    "api": (0, 512, 1.0, False),
    "worker": (0, 0, 1.0, False),
    "informes": (2, 512, 1.0, True),
    "proxy": (0, 128, 0.5, False),
}
for nombre, medidas in imagenes.items():
    lista = motivos(*medidas)
    print(nombre, "bloqueada" if lista else "puede desplegarse", lista)

def redactar(linea: str) -> str:
    # tapa el valor y deja el nombre: el log sigue sirviendo para investigar
    return re.sub(r"(password|token)=[^ ]+", r"\\1=***", linea)

print(redactar("conexión rechazada user=app password=clave-demo"))`,
          output: `api puede desplegarse []
worker bloqueada ['memoria 0']
informes bloqueada ['2 CVE críticas', 'shell de depuración']
proxy puede desplegarse []
conexión rechazada user=app password=***`,
        },
        why:
          "`worker` se bloquea con memoria 0 aunque no tenga ninguna CVE, porque ese valor significa sin límite. `informes` muestra dos motivos: quien la arregle no tendrá que volver a pedir la revisión para descubrir el segundo. El log conserva el usuario y el error, y pierde solo la contraseña.",
        retrospective:
          "Un informe con todos los motivos ahorra una ronda de revisión por cada fallo. Pregunta: ¿qué debería imprimir la función si nadie escaneó la imagen? En los ejercicios distingues esa ausencia de un resultado de cero.",
      },
    ],
  },
  weDo: {
    intro: "Laboratorio de la plataforma de Trujillo: 24 ejercicios, tres por subtema. En E1 corriges una regla y ves qué casos separa. En E2 distingues una regla incumplida (el código del subtema) de un dato que falta (`MISSING:` y su nombre). En E3 lees el archivo real, y el dato que falta se convierte en una acción. Cada caso falla por un solo motivo, salvo los que lo avisan en el nombre.",
    steps: [
      {
        id: "S43-T1-A-E1",
        subtopicId: "S43-T1-A",
        kind: "guided",
        title: "Caché de deps antes del source",
        preamble:
          "- **Contexto:** la API de Trujillo (`CASO-TRU-043-1A`) debe reutilizar la capa de dependencias cuando solo cambia el código. La revisión actual aprueba cuatro de estos cinco Dockerfiles y solo uno está bien.\n- **Meta:** completar la condición `meets_contract` con el orden, las capas rehechas y la huella de las dependencias.\n- **Éxito:** solo `orden_estable` imprime `PASS`.\n- **Límites:** no cambies los datos de los casos.",
        instruction:
          "S43-T1-A-E1 · 1. Ejecuta el starter y anota qué comprueba la condición y qué deja fuera.\n2. Exige el orden lock → instalación (`deps`) → código (`source`).\n3. Exige que el commit de código haya rehecho solo `source` y que las dos huellas de dependencias sean iguales.\n4. Salida: una línea por caso con `PASS` o `REORDER_DOCKERFILE`.",
        hint: "`pos` da la posición de cada paso, y Python permite encadenar comparaciones: `a < b < c`.",
        hints: [
          "`pos` da la posición de cada paso, y Python permite encadenar comparaciones: `a < b < c`.",
          "Son tres hechos unidos con `and`: el orden completo, la lista `rebuilt` igual a `[\"source\"]` y un solo valor distinto en `deps_digests` (un `set` lo cuenta).",
        ],
        edgeCases: ["el lock se copia después de instalar", "el orden es bueno y aun así se reinstala", "los datos de CASO-TRU-043-1A son sintéticos"],
        tests: "Cinco casos de `CASO-TRU-043-1A`: `orden_estable` imprime `PASS` y los otros cuatro, `REORDER_DOCKERFILE`. Cada caso falla por un motivo distinto.",
        feedback:
          "`lock_decorativo` es el caso más fácil de aprobar por error: el lock está en la imagen y el código va al final, pero `pip` instaló antes de que el lock llegara. Con `huella_distinta`, el orden es correcto y el lock no fija las versiones.",
        retrospective:
          "El orden del archivo, lo que se rehace y lo que se instala son tres hechos distintos, y uno bueno no compensa otro malo. Pregunta: si `sin_cache` viene de un build con `--no-cache`, ¿qué volverías a medir? En E2 algunas fichas llegan sin medición.",
        starterCode: {
          language: 'python',
          title: "s43-t1-a-e1.py",
          code: `# CASO-TRU-043-1A · orden de las capas (sintético)
base = {
    "case_id": "CASO-TRU-043-1A",
    "steps": ["base", "lock", "deps", "source"],  # orden del Dockerfile
    "rebuilt": ["source"],                          # capas rehechas tras un commit de código
    "deps_digests": ["9c4f", "9c4f"],               # huella de las dependencias en dos builds
}
casos = {
    "orden_estable": base,
    "codigo_primero": {**base, "steps": ["base", "source", "lock", "deps"], "rebuilt": ["source", "lock", "deps"]},
    "lock_decorativo": {**base, "steps": ["base", "deps", "lock", "source"]},
    "sin_cache": {**base, "rebuilt": ["deps", "source"]},
    "huella_distinta": {**base, "deps_digests": ["9c4f", "71ab"]},
}
for nombre, record in casos.items():
    pos = {paso: i for i, paso in enumerate(record["steps"])}
    # DEFECT: solo mira si el lock va antes del código
    meets_contract = pos["lock"] < pos["source"]
    status = "PASS" if meets_contract else "REORDER_DOCKERFILE"
    print("S43-T1-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t1-a-e1.py",
          code: `base = {
    "case_id": "CASO-TRU-043-1A",
    "steps": ["base", "lock", "deps", "source"],  # orden del Dockerfile
    "rebuilt": ["source"],                          # capas rehechas tras un commit de código
    "deps_digests": ["9c4f", "9c4f"],               # huella de las dependencias en dos builds
}
casos = {
    "orden_estable": base,
    "codigo_primero": {**base, "steps": ["base", "source", "lock", "deps"], "rebuilt": ["source", "lock", "deps"]},
    "lock_decorativo": {**base, "steps": ["base", "deps", "lock", "source"]},
    "sin_cache": {**base, "rebuilt": ["deps", "source"]},
    "huella_distinta": {**base, "deps_digests": ["9c4f", "71ab"]},
}
for nombre, record in casos.items():
    pos = {paso: i for i, paso in enumerate(record["steps"])}
    meets_contract = (
        pos["lock"] < pos["deps"] < pos["source"]
        and record["rebuilt"] == ["source"]
        and len(set(record["deps_digests"])) == 1
    )
    status = "PASS" if meets_contract else "REORDER_DOCKERFILE"
    print("S43-T1-A", nombre, status)
`,
          output: `S43-T1-A orden_estable PASS
S43-T1-A codigo_primero REORDER_DOCKERFILE
S43-T1-A lock_decorativo REORDER_DOCKERFILE
S43-T1-A sin_cache REORDER_DOCKERFILE
S43-T1-A huella_distinta REORDER_DOCKERFILE`,
        },
      },
      {
        id: "S43-T1-A-E2",
        subtopicId: "S43-T1-A",
        kind: "independent",
        title: "Tres rutas de orden de layers",
        preamble:
          "- **Contexto:** llegan fichas de varios equipos. Algunas tienen el Dockerfile mal ordenado y otras no traen la medición, ausente o en `None`.\n- **Meta:** que `assess` devuelva `PASS`, `REORDER_DOCKERFILE` o `MISSING:` con los campos que faltan.\n- **Éxito:** `sin_medir` devuelve `MISSING:deps_digests,rebuilt`.\n- **Límites:** no rellenes un campo vacío con un valor supuesto.",
        instruction:
          "S43-T1-A-E2 · 1. Ejecuta el starter y mira qué fichas pasan sin medición o con el lock mal colocado.\n2. Trata como hueco un campo ausente y uno con valor `None`.\n3. Con la ficha completa, aplica las tres condiciones de E1.\n4. Salida: una línea por caso, con los campos que faltan en orden alfabético.",
        hint: "`record.get(campo)` devuelve `None` tanto si la clave falta como si vale `None`.",
        hints: [
          "`record.get(campo)` devuelve `None` tanto si la clave falta como si vale `None`.",
          "Calcula `missing` recorriendo `required` y ordénalo con `sorted`. Solo si queda vacío, comprueba el orden, `rebuilt` y las huellas.",
        ],
        edgeCases: ["campo ausente", "dos campos en `None`", "los datos de CASO-TRU-043-1A son sintéticos"],
        tests: "Seis casos: un `PASS`, tres `REORDER_DOCKERFILE` y dos `MISSING:` con sus campos.",
        feedback:
          "`MISSING:` pide medir y `REORDER_DOCKERFILE` pide editar el archivo. Mezclarlos manda a alguien a reordenar un Dockerfile que quizá está bien.",
        retrospective:
          "Primero se comprueba que la evidencia existe y después lo que dice. Pregunta: si falta `deps_digests`, ¿por qué no basta con mirar que el lock parece igual? En E3 lees el Dockerfile en lugar de una ficha.",
        starterCode: {
          language: 'python',
          title: "s43-t1-a-e2.py",
          code: `# CASO-TRU-043-1A · clasificar mediciones de builds (sintético)
# DEFECT: no ve los campos en None y aprueba con una sola comprobación
def assess(record: dict) -> str:
    required = {"case_id", "steps", "rebuilt", "deps_digests"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    pos = {paso: i for i, paso in enumerate(record["steps"])}
    ok = pos["deps"] < pos["source"]
    return "PASS" if ok else "REORDER_DOCKERFILE"

base = {
    "case_id": "CASO-TRU-043-1A",
    "steps": ["base", "lock", "deps", "source"],  # orden del Dockerfile
    "rebuilt": ["source"],                          # capas rehechas tras un commit de código
    "deps_digests": ["9c4f", "9c4f"],               # huella de las dependencias en dos builds
}
casos = {
    "orden_estable": base,
    "lock_decorativo": {**base, "steps": ["base", "deps", "lock", "source"]},
    "sin_cache": {**base, "rebuilt": ["deps", "source"]},
    "huella_distinta": {**base, "deps_digests": ["9c4f", "71ab"]},
    "sin_huellas": {k: v for k, v in base.items() if k != "deps_digests"},
    "sin_medir": {**base, "rebuilt": None, "deps_digests": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t1-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "steps", "rebuilt", "deps_digests"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    pos = {paso: i for i, paso in enumerate(record["steps"])}
    ok = (
        pos["lock"] < pos["deps"] < pos["source"]
        and record["rebuilt"] == ["source"]
        and len(set(record["deps_digests"])) == 1
    )
    return "PASS" if ok else "REORDER_DOCKERFILE"

base = {
    "case_id": "CASO-TRU-043-1A",
    "steps": ["base", "lock", "deps", "source"],  # orden del Dockerfile
    "rebuilt": ["source"],                          # capas rehechas tras un commit de código
    "deps_digests": ["9c4f", "9c4f"],               # huella de las dependencias en dos builds
}
casos = {
    "orden_estable": base,
    "lock_decorativo": {**base, "steps": ["base", "deps", "lock", "source"]},
    "sin_cache": {**base, "rebuilt": ["deps", "source"]},
    "huella_distinta": {**base, "deps_digests": ["9c4f", "71ab"]},
    "sin_huellas": {k: v for k, v in base.items() if k != "deps_digests"},
    "sin_medir": {**base, "rebuilt": None, "deps_digests": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `orden_estable PASS
lock_decorativo REORDER_DOCKERFILE
sin_cache REORDER_DOCKERFILE
huella_distinta REORDER_DOCKERFILE
sin_huellas MISSING:deps_digests
sin_medir MISSING:deps_digests,rebuilt`,
        },
      },
      {
        id: "S43-T1-A-E3",
        subtopicId: "S43-T1-A",
        kind: "transfer",
        title: "Auditar texto de Dockerfile",
        preamble:
          "- **Contexto:** ahora la evidencia es el propio Dockerfile, en texto. El revisor actual busca palabras en cualquier parte y aprueba archivos sin lock.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REORDER_DOCKERFILE` o `INSPECT_CACHE_INVALIDATION`.\n- **Éxito:** `limpio` continúa; `sin_lock` y `comentado` se reordenan.\n- **Límites:** un archivo ausente o en blanco no se aprueba ni se reemplaza por uno inventado.",
        instruction:
          "S43-T1-A-E3 · 1. Ejecuta el starter y explica por qué aprueba `sin_lock`.\n2. Sin archivo, o con uno en blanco, devuelve `INSPECT_CACHE_INVALIDATION`.\n3. Busca la línea que **empieza** con cada instrucción; si falta una de las tres, el archivo se reordena.\n4. Salida: una decisión por caso.",
        hint: "`texto.find(...)` devuelve -1 cuando no encuentra nada, y -1 es menor que cualquier posición.",
        hints: [
          "`texto.find(...)` devuelve -1 cuando no encuentra nada, y -1 es menor que cualquier posición.",
          "Recorre las líneas con `enumerate` y quédate con la primera que cumpla `startswith`. Un comentario empieza con `#`, así que queda fuera. Si no hay ninguna, usa `None` y trátalo aparte.",
        ],
        edgeCases: ["no hay línea que copie el lock", "la instrucción está comentada", "el archivo solo tiene espacios"],
        tests: "Seis casos: un `CONTINUE`, tres `REORDER_DOCKERFILE` y dos `INSPECT_CACHE_INVALIDATION`.",
        feedback:
          "Con `find`, un lock ausente queda en la posición -1, «antes» de todo, y el archivo pasa. `comentado` contiene el texto buscado, pero Docker ignora esa línea.",
        retrospective:
          "Buscar un texto y leer una instrucción son cosas distintas. Pregunta: ¿qué haría tu función con dos líneas `RUN pip install`? En el proyecto, tu Dockerfile pasa por una revisión como esta.",
        starterCode: {
          language: 'python',
          title: "s43-t1-a-e3.py",
          code: `# CASO-TRU-043-1A · leer el orden en el texto del Dockerfile (sintético)
# DEFECT: aprueba archivos ausentes y confunde "no está" con "está antes"
def decide(dockerfile: str | None) -> str:
    if dockerfile is None:
        return "CONTINUE"
    lock = dockerfile.find("COPY requirements.lock")
    pip = dockerfile.find("RUN pip install")
    src = dockerfile.find("COPY src/")
    return "CONTINUE" if lock < pip < src else "REORDER_DOCKERFILE"

LIMPIO = """FROM python:3.12-slim
COPY requirements.lock ./
RUN pip install --require-hashes -r requirements.lock
COPY src/ ./src/
USER 10001
"""
CODIGO_PRIMERO = """FROM python:3.12-slim
COPY src/ ./src/
COPY requirements.lock ./
RUN pip install --require-hashes -r requirements.lock
USER 10001
"""
SIN_LOCK = """FROM python:3.12-slim
RUN pip install fastapi
COPY src/ ./src/
USER 10001
"""
COMENTADO = """FROM python:3.12-slim
# COPY requirements.lock ./
RUN pip install fastapi
COPY src/ ./src/
USER 10001
"""
casos = {
    "limpio": LIMPIO, "codigo_primero": CODIGO_PRIMERO, "sin_lock": SIN_LOCK,
    "comentado": COMENTADO, "ausente": None, "en_blanco": "   ",
}
for nombre, dockerfile in casos.items():
    print(nombre, decide(dockerfile))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t1-a-e3.py",
          code: `def posicion(lineas: list[str], inicio: str) -> int | None:
    for i, linea in enumerate(lineas):
        if linea.strip().startswith(inicio):
            return i
    return None

def decide(dockerfile: str | None) -> str:
    if dockerfile is None or not dockerfile.strip():
        return "INSPECT_CACHE_INVALIDATION"
    lineas = dockerfile.splitlines()
    lock = posicion(lineas, "COPY requirements.lock")
    pip = posicion(lineas, "RUN pip install")
    src = posicion(lineas, "COPY src/")
    if None in (lock, pip, src):
        return "REORDER_DOCKERFILE"
    return "CONTINUE" if lock < pip < src else "REORDER_DOCKERFILE"

LIMPIO = """FROM python:3.12-slim
COPY requirements.lock ./
RUN pip install --require-hashes -r requirements.lock
COPY src/ ./src/
USER 10001
"""
CODIGO_PRIMERO = """FROM python:3.12-slim
COPY src/ ./src/
COPY requirements.lock ./
RUN pip install --require-hashes -r requirements.lock
USER 10001
"""
SIN_LOCK = """FROM python:3.12-slim
RUN pip install fastapi
COPY src/ ./src/
USER 10001
"""
COMENTADO = """FROM python:3.12-slim
# COPY requirements.lock ./
RUN pip install fastapi
COPY src/ ./src/
USER 10001
"""
casos = {
    "limpio": LIMPIO, "codigo_primero": CODIGO_PRIMERO, "sin_lock": SIN_LOCK,
    "comentado": COMENTADO, "ausente": None, "en_blanco": "   ",
}
for nombre, dockerfile in casos.items():
    print(nombre, decide(dockerfile))
`,
          output: `limpio CONTINUE
codigo_primero REORDER_DOCKERFILE
sin_lock REORDER_DOCKERFILE
comentado REORDER_DOCKERFILE
ausente INSPECT_CACHE_INVALIDATION
en_blanco INSPECT_CACHE_INVALIDATION`,
        },
      },
      {
        id: "S43-T1-B-E1",
        subtopicId: "S43-T1-B",
        kind: "guided",
        title: "Non-root con base fijada",
        preamble:
          "- **Contexto:** siete imágenes esperan revisión (`CASO-TRU-043-1B`). El revisor rechaza `latest` y a root, y con eso aprueba imágenes que se mueven o que tienen permisos de sobra.\n- **Meta:** corregir `fijada` y completar `meets_contract` con usuario, permisos y tamaño.\n- **Éxito:** `imagen_limpia` y `en_el_limite` imprimen `PASS`; las demás, `REBUILD_NONROOT`.\n- **Límites:** los límites se incluyen: UID 1000 y 150 MB pasan.",
        instruction:
          "S43-T1-B-E1 · 1. Ejecuta el starter y busca qué imágenes pasan sin merecerlo.\n2. Haz que `fijada` exija un digest completo después de la arroba.\n3. Exige UID de 1000 o más, ninguna capability y un tamaño que no supere `max_mb`.\n4. Salida: una línea por caso con `PASS` o `REBUILD_NONROOT`.",
        hint: "`image.partition(\"@\")` parte el texto en tres; si no hay arroba, la última parte queda vacía.",
        hints: [
          "`image.partition(\"@\")` parte el texto en tres; si no hay arroba, la última parte queda vacía.",
          "Compara con `re.fullmatch` y el patrón de la teoría, 64 dígitos hexadecimales. Un `set()` vacío es falso, así que `not record[\"capabilities\"]` dice que no hay permisos extra.",
        ],
        edgeCases: ["UID 1000 y tamaño igual al techo", "digest incompleto", "UID alto con SYS_ADMIN"],
        tests: "Siete casos de `CASO-TRU-043-1B`: dos `PASS` y cinco `REBUILD_NONROOT`, cada uno por una regla distinta.",
        feedback:
          "`permiso_extra` tiene un UID correcto y una capability que casi lo convierte en root. `digest_corto` lleva la arroba y el prefijo, pero no identifica ninguna imagen.",
        retrospective:
          "Cada regla cierra un camino distinto, y por eso no se promedian. Pregunta: ¿por qué `python:3.12-slim` puede ser otra imagen la próxima semana aunque el texto no cambie? En E2 habrá fichas sin techo de tamaño.",
        starterCode: {
          language: 'python',
          title: "s43-t1-b-e1.py",
          code: `# CASO-TRU-043-1B · base, usuario, permisos y tamaño (sintético)
import re

DIGEST = "sha256:" + "3f" * 32

# DEFECT: solo rechaza "latest" y a root
def fijada(image: str) -> bool:
    return not image.endswith(":latest")

base = {
    "case_id": "CASO-TRU-043-1B", "image": f"python:3.12-slim@{DIGEST}", "uid": 10001,
    "capabilities": set(), "runtime_mb": 118, "max_mb": 150,
}
casos = {
    "imagen_limpia": base,
    "en_el_limite": {**base, "uid": 1000, "runtime_mb": 150},
    "solo_etiqueta": {**base, "image": "python:3.12-slim"},
    "digest_corto": {**base, "image": "python:3.12-slim@sha256:abc"},
    "uid_de_sistema": {**base, "uid": 999},
    "permiso_extra": {**base, "capabilities": {"SYS_ADMIN"}},
    "pesada": {**base, "runtime_mb": 151},
}
for nombre, record in casos.items():
    meets_contract = fijada(record["image"]) and record["uid"] != 0
    status = "PASS" if meets_contract else "REBUILD_NONROOT"
    print("S43-T1-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t1-b-e1.py",
          code: `import re

DIGEST = "sha256:" + "3f" * 32

def fijada(image: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", image.partition("@")[2]) is not None

base = {
    "case_id": "CASO-TRU-043-1B", "image": f"python:3.12-slim@{DIGEST}", "uid": 10001,
    "capabilities": set(), "runtime_mb": 118, "max_mb": 150,
}
casos = {
    "imagen_limpia": base,
    "en_el_limite": {**base, "uid": 1000, "runtime_mb": 150},
    "solo_etiqueta": {**base, "image": "python:3.12-slim"},
    "digest_corto": {**base, "image": "python:3.12-slim@sha256:abc"},
    "uid_de_sistema": {**base, "uid": 999},
    "permiso_extra": {**base, "capabilities": {"SYS_ADMIN"}},
    "pesada": {**base, "runtime_mb": 151},
}
for nombre, record in casos.items():
    meets_contract = (
        fijada(record["image"])
        and record["uid"] >= 1000
        and not record["capabilities"]
        and record["runtime_mb"] <= record["max_mb"]
    )
    status = "PASS" if meets_contract else "REBUILD_NONROOT"
    print("S43-T1-B", nombre, status)
`,
          output: `S43-T1-B imagen_limpia PASS
S43-T1-B en_el_limite PASS
S43-T1-B solo_etiqueta REBUILD_NONROOT
S43-T1-B digest_corto REBUILD_NONROOT
S43-T1-B uid_de_sistema REBUILD_NONROOT
S43-T1-B permiso_extra REBUILD_NONROOT
S43-T1-B pesada REBUILD_NONROOT`,
        },
      },
      {
        id: "S43-T1-B-E2",
        subtopicId: "S43-T1-B",
        kind: "independent",
        title: "Tres rutas de runtime non-root",
        preamble:
          "- **Contexto:** sin un techo de tamaño nadie puede decir si 118 MB es mucho. En estas fichas, un UID de 0 es un dato grave y un campo en `None` es un dato que falta.\n- **Meta:** que `assess` devuelva `PASS`, `REBUILD_NONROOT` o `MISSING:` con el campo que falta.\n- **Éxito:** `root` devuelve `REBUILD_NONROOT` y `permisos_sin_medir`, `MISSING:capabilities`.\n- **Límites:** no supongas 150 MB cuando falta el techo.",
        instruction:
          "S43-T1-B-E2 · 1. Ejecuta el starter: `imagen_limpia` sale como incompleta. Averigua qué valor lo causa.\n2. Cuenta como hueco solo un campo ausente o en `None`.\n3. Con la ficha completa, aplica las cuatro reglas de E1.\n4. Salida: una línea por caso.",
        hint: "`not 0` y `not set()` son verdaderos, y ninguno de los dos significa que falte el dato.",
        hints: [
          "`not 0` y `not set()` son verdaderos, y ninguno de los dos significa que falte el dato.",
          "Compara con `is None`. Después repite la condición de E1: base fijada, UID, permisos y tamaño.",
        ],
        edgeCases: ["UID 0", "conjunto vacío de permisos", "permisos en `None`"],
        tests: "Siete casos: un `PASS`, cuatro `REBUILD_NONROOT` y dos `MISSING:`.",
        feedback:
          "Un `set()` vacío dice que alguien miró y no encontró permisos extra. Un `None` dice que nadie miró. El starter los trata igual y por eso rechaza la única imagen buena.",
        retrospective:
          "Un 0 y una lista vacía son mediciones. Pregunta: si la imagen pesa 490 MB y falta el techo, ¿qué puedes afirmar? En E3 lees el usuario y la base en el Dockerfile.",
        starterCode: {
          language: 'python',
          title: "s43-t1-b-e2.py",
          code: `# CASO-TRU-043-1B · clasificar imágenes (sintético)
# DEFECT: confunde el valor 0 con un dato ausente y olvida dos reglas
import re

DIGEST = "sha256:" + "3f" * 32

def fijada(image: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", image.partition("@")[2]) is not None

def assess(record: dict) -> str:
    required = {"case_id", "image", "uid", "capabilities", "runtime_mb", "max_mb"}
    missing = sorted(k for k in required if not record.get(k))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = fijada(record["image"]) and record["uid"] >= 1000
    return "PASS" if ok else "REBUILD_NONROOT"

base = {
    "case_id": "CASO-TRU-043-1B", "image": f"python:3.12-slim@{DIGEST}", "uid": 10001,
    "capabilities": set(), "runtime_mb": 118, "max_mb": 150,
}
casos = {
    "imagen_limpia": base,
    "root": {**base, "uid": 0},
    "solo_etiqueta": {**base, "image": "python:3.12-slim"},
    "permiso_extra": {**base, "capabilities": {"SYS_ADMIN"}},
    "pesada": {**base, "runtime_mb": 490},
    "sin_techo": {k: v for k, v in base.items() if k != "max_mb"},
    "permisos_sin_medir": {**base, "capabilities": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t1-b-e2.py",
          code: `import re

DIGEST = "sha256:" + "3f" * 32

def fijada(image: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", image.partition("@")[2]) is not None

def assess(record: dict) -> str:
    required = {"case_id", "image", "uid", "capabilities", "runtime_mb", "max_mb"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        fijada(record["image"])
        and record["uid"] >= 1000
        and not record["capabilities"]
        and record["runtime_mb"] <= record["max_mb"]
    )
    return "PASS" if ok else "REBUILD_NONROOT"

base = {
    "case_id": "CASO-TRU-043-1B", "image": f"python:3.12-slim@{DIGEST}", "uid": 10001,
    "capabilities": set(), "runtime_mb": 118, "max_mb": 150,
}
casos = {
    "imagen_limpia": base,
    "root": {**base, "uid": 0},
    "solo_etiqueta": {**base, "image": "python:3.12-slim"},
    "permiso_extra": {**base, "capabilities": {"SYS_ADMIN"}},
    "pesada": {**base, "runtime_mb": 490},
    "sin_techo": {k: v for k, v in base.items() if k != "max_mb"},
    "permisos_sin_medir": {**base, "capabilities": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `imagen_limpia PASS
root REBUILD_NONROOT
solo_etiqueta REBUILD_NONROOT
permiso_extra REBUILD_NONROOT
pesada REBUILD_NONROOT
sin_techo MISSING:max_mb
permisos_sin_medir MISSING:capabilities`,
        },
      },
      {
        id: "S43-T1-B-E3",
        subtopicId: "S43-T1-B",
        kind: "transfer",
        title: "Parsear USER y base en Dockerfile",
        preamble:
          "- **Contexto:** la evidencia es el Dockerfile más el tamaño medido. El revisor actual se conforma con encontrar `USER 10001` en alguna parte.\n- **Meta:** que `decide` lea el usuario y la base, y devuelva `CONTINUE`, `REBUILD_NONROOT` o `SELECT_PATCHABLE_BASE`.\n- **Éxito:** `vuelve_a_root` y `root_y_sin_techo` devuelven `REBUILD_NONROOT`.\n- **Límites:** un fallo probado se informa antes que un dato que falta.",
        instruction:
          "S43-T1-B-E3 · 1. Ejecuta el starter y localiza los dos Dockerfiles que corren como root y no se mandan a reconstruir.\n2. Completa `uid_efectivo`: cuenta la última línea `USER`, y sin ninguna el usuario es root.\n3. Comprueba usuario y base. Si están bien y falta `max_mb`, devuelve `SELECT_PATCHABLE_BASE`; después compara el tamaño.\n4. Salida: una decisión por caso.",
        hint: "Empieza con `uid = 0` y actualízalo en cada línea `USER`: al terminar tendrás la última.",
        hints: [
          "Empieza con `uid = 0` y actualízalo en cada línea `USER`: al terminar tendrás la última.",
          "`\"10001:10001\".partition(\":\")[0]` se queda con el usuario. El digest se lee en la línea `FROM`, con la misma `fijada` de E1.",
        ],
        edgeCases: ["`USER root` después de `USER 10001`", "`USER` con grupo", "sin línea `USER`"],
        tests: "Ocho casos: dos `CONTINUE`, cinco `REBUILD_NONROOT` y un `SELECT_PATCHABLE_BASE`.",
        feedback:
          "`root_y_sin_techo` tiene dos problemas y se informa el que ya está probado: elegir un techo no arregla que corra como root. `usuario_y_grupo` es correcto y un lector que solo acepte dígitos lo rechazaría.",
        retrospective:
          "Docker usa la última instrucción `USER`, así que un revisor tiene que hacer lo mismo. Pregunta: en un Dockerfile de dos etapas, ¿cuál `USER` cuenta? T4-A responde con la última etapa.",
        starterCode: {
          language: 'python',
          title: "s43-t1-b-e3.py",
          code: `# CASO-TRU-043-1B · leer usuario y base en el Dockerfile (sintético)
import re

DIGEST = "sha256:" + "3f" * 32

def fijada(image: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", image.partition("@")[2]) is not None

# DEFECT: busca el usuario bueno en cualquier línea y pregunta primero por el techo
def decide(dockerfile: str, runtime_mb: int, max_mb: int | None) -> str:
    if max_mb is None:
        return "SELECT_PATCHABLE_BASE"
    ok = "USER 10001" in dockerfile and runtime_mb <= max_mb
    return "CONTINUE" if ok else "REBUILD_NONROOT"

LIMPIO = f"""FROM python:3.12-slim@{DIGEST}
RUN apt-get update
USER 10001
"""
casos = {
    "limpio": (LIMPIO, 118, 150),
    "usuario_y_grupo": (LIMPIO.replace("USER 10001", "USER 10001:10001"), 118, 150),
    "vuelve_a_root": (LIMPIO + "USER root", 118, 150),
    "sin_user": (LIMPIO.replace("USER 10001", "WORKDIR /app"), 118, 150),
    "solo_etiqueta": (LIMPIO.replace("@" + DIGEST, ""), 118, 150),
    "pesado": (LIMPIO, 490, 150),
    "sin_techo": (LIMPIO, 118, None),
    "root_y_sin_techo": (LIMPIO + "USER root", 118, None),
}
for nombre, (dockerfile, runtime_mb, max_mb) in casos.items():
    print(nombre, decide(dockerfile, runtime_mb, max_mb))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t1-b-e3.py",
          code: `import re

DIGEST = "sha256:" + "3f" * 32

def fijada(image: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", image.partition("@")[2]) is not None

def uid_efectivo(lineas: list[str]) -> int:
    uid = 0  # sin USER, el proceso corre como root
    for linea in lineas:
        if linea.startswith("USER "):
            usuario = linea.split()[1].partition(":")[0]
            uid = int(usuario) if usuario.isdigit() else 0
    return uid

def decide(dockerfile: str, runtime_mb: int, max_mb: int | None) -> str:
    lineas = dockerfile.splitlines()
    bases = [linea.split()[1] for linea in lineas if linea.startswith("FROM ")]
    if uid_efectivo(lineas) < 1000 or not all(fijada(image) for image in bases):
        return "REBUILD_NONROOT"
    if max_mb is None:
        return "SELECT_PATCHABLE_BASE"
    return "CONTINUE" if runtime_mb <= max_mb else "REBUILD_NONROOT"

LIMPIO = f"""FROM python:3.12-slim@{DIGEST}
RUN apt-get update
USER 10001
"""
casos = {
    "limpio": (LIMPIO, 118, 150),
    "usuario_y_grupo": (LIMPIO.replace("USER 10001", "USER 10001:10001"), 118, 150),
    "vuelve_a_root": (LIMPIO + "USER root", 118, 150),
    "sin_user": (LIMPIO.replace("USER 10001", "WORKDIR /app"), 118, 150),
    "solo_etiqueta": (LIMPIO.replace("@" + DIGEST, ""), 118, 150),
    "pesado": (LIMPIO, 490, 150),
    "sin_techo": (LIMPIO, 118, None),
    "root_y_sin_techo": (LIMPIO + "USER root", 118, None),
}
for nombre, (dockerfile, runtime_mb, max_mb) in casos.items():
    print(nombre, decide(dockerfile, runtime_mb, max_mb))
`,
          output: `limpio CONTINUE
usuario_y_grupo CONTINUE
vuelve_a_root REBUILD_NONROOT
sin_user REBUILD_NONROOT
solo_etiqueta REBUILD_NONROOT
pesado REBUILD_NONROOT
sin_techo SELECT_PATCHABLE_BASE
root_y_sin_techo REBUILD_NONROOT`,
        },
      },
      {
        id: "S43-T2-A-E1",
        subtopicId: "S43-T2-A",
        kind: "guided",
        title: "Secretos solo en runtime",
        preamble:
          "- **Contexto:** la revisión de `CASO-TRU-043-2A` mira las variables guardadas en la imagen y la clasificación de los volúmenes. Hoy solo reconoce el nombre `SECRET` y acepta una base que se borra.\n- **Meta:** corregir `horneados` y la condición `meets_contract`.\n- **Éxito:** `limpia` imprime `PASS`; dos casos, `REMOVE_BAKED_SECRET`, y tres, `CLASSIFY_VOLUME`.\n- **Límites:** una ruta en una variable `_FILE` no es un secreto; no imprimas valores.",
        instruction:
          "S43-T2-A-E1 · 1. Ejecuta el starter y mira qué variable con clave pasa.\n2. En `horneados`, usa todas las palabras de `SENSIBLES` y deja fuera los nombres que terminan en `_FILE`.\n3. En `meets_contract`, exige que no haya hallazgos, `db` durable y no efímera, y `cache` efímero.\n4. Salida: una línea por caso con su código.",
        hint: "`\"DB_PASSWORD\".split(\"_\")` da las palabras del nombre, y `&` entre dos conjuntos deja las que coinciden.",
        hints: [
          "`\"DB_PASSWORD\".split(\"_\")` da las palabras del nombre, y `&` entre dos conjuntos deja las que coinciden.",
          "Un nombre es sospechoso si comparte alguna palabra con `SENSIBLES` y no termina en `_FILE`. Para el contrato, une `not hallados` con tres condiciones de volúmenes, con `in` y `not in`.",
        ],
        edgeCases: ["contraseña con otro nombre", "ruta a un secreto montado", "`db` en las dos listas"],
        tests: "Seis casos de `CASO-TRU-043-2A`: un `PASS`, dos `REMOVE_BAKED_SECRET` y tres `CLASSIFY_VOLUME`.",
        feedback:
          "`db_en_los_dos` parece correcta si solo miras que `db` sea durable; la limpieza de efímeros la borraría igual. Y `limpia` tiene la palabra `PASSWORD` en un nombre sin guardar ninguna contraseña.",
        retrospective:
          "Un nombre de variable orienta la búsqueda, y el sufijo `_FILE` evita una falsa alarma. Pregunta: ¿qué secreto se escaparía a esta regla por llamarse de otra forma? En E2 habrá volúmenes que nadie clasificó.",
        starterCode: {
          language: 'python',
          title: "s43-t2-a-e1.py",
          code: `# CASO-TRU-043-2A · variables de la imagen y volúmenes (sintético)
SENSIBLES = {"SECRET", "PASSWORD", "TOKEN", "KEY"}

# DEFECT: solo reconoce una palabra y no mira la lista de efímeros
def horneados(image_env: dict[str, str]) -> list[str]:
    return [n for n in image_env if "SECRET" in n]

base = {
    "case_id": "CASO-TRU-043-2A",
    "image_env": {"LOG_LEVEL": "info", "DB_PASSWORD_FILE": "/run/secrets/db_password"},
    "durable_volumes": {"db"}, "ephemeral_volumes": {"cache"},
}
casos = {
    "limpia": base,
    "clave_en_env": {**base, "image_env": {"DB_PASSWORD": "demo"}},
    "token_en_env": {**base, "image_env": {"API_TOKEN": "demo"}},
    "db_efimera": {**base, "durable_volumes": set(), "ephemeral_volumes": {"db", "cache"}},
    "db_en_los_dos": {**base, "ephemeral_volumes": {"db", "cache"}},
    "cache_sin_clasificar": {**base, "ephemeral_volumes": set()},
}
for nombre, record in casos.items():
    hallados = horneados(record["image_env"])
    meets_contract = "db" in record["durable_volumes"] or "cache" in record["ephemeral_volumes"]
    motivo = "REMOVE_BAKED_SECRET" if hallados else "CLASSIFY_VOLUME"
    status = "PASS" if meets_contract else motivo
    print("S43-T2-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t2-a-e1.py",
          code: `SENSIBLES = {"SECRET", "PASSWORD", "TOKEN", "KEY"}

def horneados(image_env: dict[str, str]) -> list[str]:
    # una variable que termina en _FILE guarda una ruta, no el secreto
    return [n for n in image_env if SENSIBLES & set(n.split("_")) and not n.endswith("_FILE")]

base = {
    "case_id": "CASO-TRU-043-2A",
    "image_env": {"LOG_LEVEL": "info", "DB_PASSWORD_FILE": "/run/secrets/db_password"},
    "durable_volumes": {"db"}, "ephemeral_volumes": {"cache"},
}
casos = {
    "limpia": base,
    "clave_en_env": {**base, "image_env": {"DB_PASSWORD": "demo"}},
    "token_en_env": {**base, "image_env": {"API_TOKEN": "demo"}},
    "db_efimera": {**base, "durable_volumes": set(), "ephemeral_volumes": {"db", "cache"}},
    "db_en_los_dos": {**base, "ephemeral_volumes": {"db", "cache"}},
    "cache_sin_clasificar": {**base, "ephemeral_volumes": set()},
}
for nombre, record in casos.items():
    hallados = horneados(record["image_env"])
    meets_contract = (
        not hallados
        and "db" in record["durable_volumes"]
        and "db" not in record["ephemeral_volumes"]
        and "cache" in record["ephemeral_volumes"]
    )
    motivo = "REMOVE_BAKED_SECRET" if hallados else "CLASSIFY_VOLUME"
    status = "PASS" if meets_contract else motivo
    print("S43-T2-A", nombre, status)
`,
          output: `S43-T2-A limpia PASS
S43-T2-A clave_en_env REMOVE_BAKED_SECRET
S43-T2-A token_en_env REMOVE_BAKED_SECRET
S43-T2-A db_efimera CLASSIFY_VOLUME
S43-T2-A db_en_los_dos CLASSIFY_VOLUME
S43-T2-A cache_sin_clasificar CLASSIFY_VOLUME`,
        },
      },
      {
        id: "S43-T2-A-E2",
        subtopicId: "S43-T2-A",
        kind: "independent",
        title: "Tres rutas de secrets y volumes",
        preamble:
          "- **Contexto:** unas fichas llegan sin la lista de efímeros y otra sin las variables de la imagen. Una imagen puede no tener ninguna variable, y eso no es un hueco.\n- **Meta:** que `assess` distinga la ficha incompleta, el secreto horneado y el volumen mal clasificado.\n- **Éxito:** `sin_variables` pasa e `imagen_sin_leer` devuelve `MISSING:image_env`.\n- **Límites:** no inventes `{\"cache\"}` para completar la lista de efímeros.",
        instruction:
          "S43-T2-A-E2 · 1. Ejecuta el starter y compara `sin_variables` con `imagen_sin_leer`.\n2. Cuenta como hueco un campo ausente o en `None`, y acepta un diccionario vacío.\n3. Revisa primero los secretos y después los volúmenes, con las reglas de E1.\n4. Salida: `PASS`, `REMOVE_BAKED_SECRET`, `CLASSIFY_VOLUME` o `MISSING:` con el campo.",
        hint: "`{}` es falso en un `if`, y aun así es una respuesta: la imagen no define variables.",
        hints: [
          "`{}` es falso en un `if`, y aun así es una respuesta: la imagen no define variables.",
          "Usa `record.get(k) is None` para los huecos. Lo que sigue son dos preguntas en orden: `horneados(...)` y las tres condiciones de los volúmenes.",
        ],
        edgeCases: ["diccionario vacío", "campo en `None`", "`db` en las dos listas"],
        tests: "Seis casos: dos `PASS`, un `REMOVE_BAKED_SECRET`, un `CLASSIFY_VOLUME` y dos `MISSING:`.",
        feedback:
          "Cada salida va a una persona distinta: rotar una clave, corregir la composición o volver a inspeccionar la imagen. Rellenar la lista de efímeros en silencio puede borrar la base en el siguiente despliegue.",
        retrospective:
          "Una lista vacía y una lista que nadie hizo piden acciones distintas. Pregunta: ¿qué volumen puedes borrar sin avisar a nadie? En E3 lees las instrucciones de la imagen.",
        starterCode: {
          language: 'python',
          title: "s43-t2-a-e2.py",
          code: `# CASO-TRU-043-2A · clasificar fichas de secretos y volúmenes (sintético)
SENSIBLES = {"SECRET", "PASSWORD", "TOKEN", "KEY"}

def horneados(image_env: dict[str, str]) -> list[str]:
    # una variable que termina en _FILE guarda una ruta, no el secreto
    return [n for n in image_env if SENSIBLES & set(n.split("_")) and not n.endswith("_FILE")]

# DEFECT: trata el diccionario vacío como hueco y no revisa los volúmenes completos
def assess(record: dict) -> str:
    required = {"case_id", "image_env", "durable_volumes", "ephemeral_volumes"}
    missing = sorted(k for k in required if not record.get(k))
    if missing:
        return "MISSING:" + ",".join(missing)
    if horneados(record["image_env"]):
        return "REMOVE_BAKED_SECRET"
    return "PASS" if "db" in record["durable_volumes"] else "CLASSIFY_VOLUME"

base = {
    "case_id": "CASO-TRU-043-2A",
    "image_env": {"LOG_LEVEL": "info", "DB_PASSWORD_FILE": "/run/secrets/db_password"},
    "durable_volumes": {"db"}, "ephemeral_volumes": {"cache"},
}
casos = {
    "limpia": base,
    "sin_variables": {**base, "image_env": {}},
    "token_en_env": {**base, "image_env": {"API_TOKEN": "demo"}},
    "db_en_los_dos": {**base, "ephemeral_volumes": {"db", "cache"}},
    "sin_clasificar": {k: v for k, v in base.items() if k != "ephemeral_volumes"},
    "imagen_sin_leer": {**base, "image_env": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t2-a-e2.py",
          code: `SENSIBLES = {"SECRET", "PASSWORD", "TOKEN", "KEY"}

def horneados(image_env: dict[str, str]) -> list[str]:
    # una variable que termina en _FILE guarda una ruta, no el secreto
    return [n for n in image_env if SENSIBLES & set(n.split("_")) and not n.endswith("_FILE")]

def assess(record: dict) -> str:
    required = {"case_id", "image_env", "durable_volumes", "ephemeral_volumes"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    if horneados(record["image_env"]):
        return "REMOVE_BAKED_SECRET"
    volumenes_ok = (
        "db" in record["durable_volumes"]
        and "db" not in record["ephemeral_volumes"]
        and "cache" in record["ephemeral_volumes"]
    )
    return "PASS" if volumenes_ok else "CLASSIFY_VOLUME"

base = {
    "case_id": "CASO-TRU-043-2A",
    "image_env": {"LOG_LEVEL": "info", "DB_PASSWORD_FILE": "/run/secrets/db_password"},
    "durable_volumes": {"db"}, "ephemeral_volumes": {"cache"},
}
casos = {
    "limpia": base,
    "sin_variables": {**base, "image_env": {}},
    "token_en_env": {**base, "image_env": {"API_TOKEN": "demo"}},
    "db_en_los_dos": {**base, "ephemeral_volumes": {"db", "cache"}},
    "sin_clasificar": {k: v for k, v in base.items() if k != "ephemeral_volumes"},
    "imagen_sin_leer": {**base, "image_env": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `limpia PASS
sin_variables PASS
token_en_env REMOVE_BAKED_SECRET
db_en_los_dos CLASSIFY_VOLUME
sin_clasificar MISSING:ephemeral_volumes
imagen_sin_leer MISSING:image_env`,
        },
      },
      {
        id: "S43-T2-A-E3",
        subtopicId: "S43-T2-A",
        kind: "transfer",
        title: "Inspeccionar capas y mounts",
        preamble:
          "- **Contexto:** `docker history` lista las instrucciones que formaron la imagen. Con esa lista y la clasificación de volúmenes hay que decidir si la imagen sigue adelante.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REMOVE_BAKED_SECRET` o `CLASSIFY_VOLUME`.\n- **Éxito:** `env_borrado` y `clave_y_sin_clasificar` devuelven `REMOVE_BAKED_SECRET`.\n- **Límites:** un secreto expuesto se atiende antes que una clasificación pendiente.",
        instruction:
          "S43-T2-A-E3 · 1. Ejecuta el starter: solo reconoce `SECRET=` y olvida `ARG` y `COPY .env`.\n2. Escribe `hornea`, que dice si una instrucción deja un secreto en la imagen.\n3. Revisa primero todas las instrucciones y después los volúmenes; `None` en efímeros es `CLASSIFY_VOLUME`.\n4. Salida: una decisión por caso.",
        hint: "Parte cada instrucción en su orden (`ENV`, `ARG`, `COPY`) y el resto con `partition(\" \")`.",
        hints: [
          "Parte cada instrucción en su orden (`ENV`, `ARG`, `COPY`) y el resto con `partition(\" \")`.",
          "En `ENV` y `ARG`, el nombre está antes del `=` y se revisa como en E1. En `COPY`, busca `.env` entre los orígenes. Que después exista `RUN rm .env` no cambia nada.",
        ],
        edgeCases: ["`ARG` con una clave", "`.env` copiado y borrado", "secreto y volumen sin clasificar a la vez"],
        tests: "Siete casos: un `CONTINUE`, cuatro `REMOVE_BAKED_SECRET` y dos `CLASSIFY_VOLUME`.",
        feedback:
          "En `env_borrado`, el contenedor ya no muestra el archivo y la capa que lo copió sigue en la imagen. En `clave_y_sin_clasificar` faltan datos de los volúmenes, pero la clave ya está expuesta y hay que cambiarla hoy.",
        retrospective:
          "Quitar el secreto de la imagen es la mitad del arreglo; la otra es rotarlo, porque la imagen anterior ya se distribuyó. Pregunta: ¿quién descargó esa imagen? En el proyecto revisas tu propio historial.",
        starterCode: {
          language: 'python',
          title: "s43-t2-a-e3.py",
          code: `# CASO-TRU-043-2A · leer el historial de la imagen (sintético)
SENSIBLES = {"SECRET", "PASSWORD", "TOKEN", "KEY"}

# DEFECT: solo reconoce SECRET= y aprueba si falta la clasificación
def decide(instrucciones: list[str], durable: set, ephemeral: set | None) -> str:
    if ephemeral is None:
        return "CONTINUE"
    if any("SECRET=" in linea for linea in instrucciones):
        return "REMOVE_BAKED_SECRET"
    return "CONTINUE" if "cache" in ephemeral else "CLASSIFY_VOLUME"

LIMPIA = ["COPY src/ ./src/", "ENV DB_PASSWORD_FILE=/run/secrets/db_password"]
casos = {
    "limpia": (LIMPIA, {"db"}, {"cache"}),
    "clave_en_env": (LIMPIA + ["ENV DB_PASSWORD=demo"], {"db"}, {"cache"}),
    "clave_en_arg": (LIMPIA + ["ARG API_KEY=demo"], {"db"}, {"cache"}),
    "env_borrado": (LIMPIA + ["COPY .env ./", "RUN rm .env"], {"db"}, {"cache"}),
    "db_efimera": (LIMPIA, set(), {"db", "cache"}),
    "sin_clasificar": (LIMPIA, {"db"}, None),
    "clave_y_sin_clasificar": (["ENV DB_PASSWORD=demo"], {"db"}, None),
}
for nombre, (instrucciones, durable, ephemeral) in casos.items():
    print(nombre, decide(instrucciones, durable, ephemeral))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t2-a-e3.py",
          code: `SENSIBLES = {"SECRET", "PASSWORD", "TOKEN", "KEY"}

def hornea(instruccion: str) -> bool:
    orden, _, resto = instruccion.partition(" ")
    if orden == "COPY":
        return ".env" in resto.split()
    nombre = resto.partition("=")[0]
    return orden in ("ENV", "ARG") and bool(SENSIBLES & set(nombre.split("_"))) and not nombre.endswith("_FILE")

def decide(instrucciones: list[str], durable: set, ephemeral: set | None) -> str:
    if any(hornea(linea) for linea in instrucciones):
        return "REMOVE_BAKED_SECRET"
    if ephemeral is None:
        return "CLASSIFY_VOLUME"
    volumenes_ok = "db" in durable and "db" not in ephemeral and "cache" in ephemeral
    return "CONTINUE" if volumenes_ok else "CLASSIFY_VOLUME"

LIMPIA = ["COPY src/ ./src/", "ENV DB_PASSWORD_FILE=/run/secrets/db_password"]
casos = {
    "limpia": (LIMPIA, {"db"}, {"cache"}),
    "clave_en_env": (LIMPIA + ["ENV DB_PASSWORD=demo"], {"db"}, {"cache"}),
    "clave_en_arg": (LIMPIA + ["ARG API_KEY=demo"], {"db"}, {"cache"}),
    "env_borrado": (LIMPIA + ["COPY .env ./", "RUN rm .env"], {"db"}, {"cache"}),
    "db_efimera": (LIMPIA, set(), {"db", "cache"}),
    "sin_clasificar": (LIMPIA, {"db"}, None),
    "clave_y_sin_clasificar": (["ENV DB_PASSWORD=demo"], {"db"}, None),
}
for nombre, (instrucciones, durable, ephemeral) in casos.items():
    print(nombre, decide(instrucciones, durable, ephemeral))
`,
          output: `limpia CONTINUE
clave_en_env REMOVE_BAKED_SECRET
clave_en_arg REMOVE_BAKED_SECRET
env_borrado REMOVE_BAKED_SECRET
db_efimera CLASSIFY_VOLUME
sin_clasificar CLASSIFY_VOLUME
clave_y_sin_clasificar REMOVE_BAKED_SECRET`,
        },
      },
      {
        id: "S43-T2-B-E1",
        subtopicId: "S43-T2-B",
        kind: "guided",
        title: "Readiness y drain en SIGTERM",
        preamble:
          "- **Contexto:** `CASO-TRU-043-2B` guarda lo que contestaron las sondas con la base caída y el resultado de un ensayo de SIGTERM. El revisor solo pregunta si readiness dio un 200 o un 503.\n- **Meta:** completar `meets_contract` con las dos sondas, la red, el trabajo perdido y el plazo.\n- **Éxito:** `honesto` y `plazo_justo` imprimen `PASS`; los otros cinco, `DRAIN_AND_ISOLATE`.\n- **Límites:** el plazo mínimo es de 20 s, incluido.",
        instruction:
          "S43-T2-B-E1 · 1. Ejecuta el starter y mira qué fallos deja pasar.\n2. Con la base caída, exige 503 en readiness y 200 en liveness.\n3. Exige red privada, ninguna petición perdida y un plazo de 20 s o más.\n4. Salida: una línea por caso con `PASS` o `DRAIN_AND_ISOLATE`.",
        hint: "Relee qué hace el orquestador cuando falla cada sonda: una detiene el tráfico y la otra reinicia.",
        hints: [
          "Relee qué hace el orquestador cuando falla cada sonda: una detiene el tráfico y la otra reinicia.",
          "Son cinco condiciones unidas con `and`. Compara los códigos HTTP con `==` y el plazo con `>=`.",
        ],
        edgeCases: ["plazo de 20 s exactos", "liveness atada a la base", "peticiones perdidas con un plazo largo"],
        tests: "Siete casos de `CASO-TRU-043-2B`: dos `PASS` y cinco `DRAIN_AND_ISOLATE`, cada uno por una regla.",
        feedback:
          "`healthz_mira_la_db` parece más estricto y es peor: cuando la base cae, el orquestador reinicia una API sana. `pierde_trabajo` tiene 30 s de plazo, así que el problema está en el programa, que no espera a sus peticiones.",
        retrospective:
          "Un plazo largo solo sirve si el programa lo usa para terminar. Pregunta: ¿cómo medirías `lost_requests` en tu máquina? En E2 hay ensayos que nadie completó.",
        starterCode: {
          language: 'python',
          title: "s43-t2-b-e1.py",
          code: `# CASO-TRU-043-2B · sondas y ensayo de apagado (sintético)
base = {
    "case_id": "CASO-TRU-043-2B", "private_network": True,
    "readyz_db_down": 503, "healthz_db_down": 200,  # sondas con la base caída
    "lost_requests": 0, "grace_seconds": 30,         # ensayo de SIGTERM
}
casos = {
    "honesto": base,
    "plazo_justo": {**base, "grace_seconds": 20},
    "plazo_corto": {**base, "grace_seconds": 19},
    "red_publica": {**base, "private_network": False},
    "readyz_miente": {**base, "readyz_db_down": 200},
    "healthz_mira_la_db": {**base, "healthz_db_down": 503},
    "pierde_trabajo": {**base, "lost_requests": 2},
}
for nombre, record in casos.items():
    # DEFECT: acepta cualquier respuesta de readiness y no mira el apagado
    meets_contract = record["readyz_db_down"] in (200, 503)
    status = "PASS" if meets_contract else "DRAIN_AND_ISOLATE"
    print("S43-T2-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t2-b-e1.py",
          code: `base = {
    "case_id": "CASO-TRU-043-2B", "private_network": True,
    "readyz_db_down": 503, "healthz_db_down": 200,  # sondas con la base caída
    "lost_requests": 0, "grace_seconds": 30,         # ensayo de SIGTERM
}
casos = {
    "honesto": base,
    "plazo_justo": {**base, "grace_seconds": 20},
    "plazo_corto": {**base, "grace_seconds": 19},
    "red_publica": {**base, "private_network": False},
    "readyz_miente": {**base, "readyz_db_down": 200},
    "healthz_mira_la_db": {**base, "healthz_db_down": 503},
    "pierde_trabajo": {**base, "lost_requests": 2},
}
for nombre, record in casos.items():
    meets_contract = (
        record["private_network"]
        and record["readyz_db_down"] == 503
        and record["healthz_db_down"] == 200
        and record["lost_requests"] == 0
        and record["grace_seconds"] >= 20
    )
    status = "PASS" if meets_contract else "DRAIN_AND_ISOLATE"
    print("S43-T2-B", nombre, status)
`,
          output: `S43-T2-B honesto PASS
S43-T2-B plazo_justo PASS
S43-T2-B plazo_corto DRAIN_AND_ISOLATE
S43-T2-B red_publica DRAIN_AND_ISOLATE
S43-T2-B readyz_miente DRAIN_AND_ISOLATE
S43-T2-B healthz_mira_la_db DRAIN_AND_ISOLATE
S43-T2-B pierde_trabajo DRAIN_AND_ISOLATE`,
        },
      },
      {
        id: "S43-T2-B-E2",
        subtopicId: "S43-T2-B",
        kind: "independent",
        title: "Tres rutas de health y señales",
        preamble:
          "- **Contexto:** un plazo de 0 s corta el trabajo al instante; un plazo ausente no dice nada. En el ensayo bueno, `lost_requests` vale 0, y ese 0 es la mejor noticia de la ficha.\n- **Meta:** que `assess` devuelva `PASS`, `DRAIN_AND_ISOLATE` o `MISSING:` con el campo que falta.\n- **Éxito:** `corte_inmediato` devuelve `DRAIN_AND_ISOLATE` y `sin_plazo`, `MISSING:grace_seconds`.\n- **Límites:** no supongas 30 s porque el ejemplo de la teoría los usa.",
        instruction:
          "S43-T2-B-E2 · 1. Ejecuta el starter y averigua por qué `honesto` sale como incompleto.\n2. Cuenta como hueco solo un campo ausente o en `None`, también para el plazo.\n3. Con la ficha completa, aplica las cinco condiciones de E1.\n4. Salida: una línea por caso.",
        hint: "`False` y `0` son respuestas de esta ficha: red pública y ninguna petición perdida.",
        hints: [
          "`False` y `0` son respuestas de esta ficha: red pública y ninguna petición perdida.",
          "Quita el valor por defecto de `grace_seconds`, compara con `is None` y repite la condición de E1.",
        ],
        edgeCases: ["plazo de 0 s", "cero peticiones perdidas", "ensayo sin contar"],
        tests: "Ocho casos: un `PASS`, cinco `DRAIN_AND_ISOLATE` y dos `MISSING:`.",
        feedback:
          "Suponer 30 s aprobaría un servicio que quizá usa los 10 de Docker, y con ellos se pierde la petición de 18 s. `red_publica` vale `False`: es un dato medido y además un fallo.",
        retrospective:
          "Los valores por defecto son cómodos al programar y peligrosos al revisar, porque borran la diferencia entre medir y suponer. Pregunta: ¿de qué archivo sacarías el plazo real? En E3 lo lees de un registro.",
        starterCode: {
          language: 'python',
          title: "s43-t2-b-e2.py",
          code: `# CASO-TRU-043-2B · clasificar ensayos de apagado (sintético)
# DEFECT: toma el 0 por un dato ausente y supone 30 s cuando falta el plazo
def assess(record: dict) -> str:
    required = {"case_id", "private_network", "readyz_db_down", "healthz_db_down", "lost_requests", "grace_seconds"}
    missing = sorted(k for k in required if k != "grace_seconds" and not record.get(k))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["readyz_db_down"] == 503 and record.get("grace_seconds", 30) >= 20
    return "PASS" if ok else "DRAIN_AND_ISOLATE"

base = {
    "case_id": "CASO-TRU-043-2B", "private_network": True,
    "readyz_db_down": 503, "healthz_db_down": 200,  # sondas con la base caída
    "lost_requests": 0, "grace_seconds": 30,         # ensayo de SIGTERM
}
casos = {
    "honesto": base,
    "red_publica": {**base, "private_network": False},
    "readyz_miente": {**base, "readyz_db_down": 200},
    "healthz_mira_la_db": {**base, "healthz_db_down": 503},
    "pierde_trabajo": {**base, "lost_requests": 2},
    "corte_inmediato": {**base, "grace_seconds": 0},
    "sin_plazo": {k: v for k, v in base.items() if k != "grace_seconds"},
    "ensayo_sin_contar": {**base, "lost_requests": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t2-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "private_network", "readyz_db_down", "healthz_db_down", "lost_requests", "grace_seconds"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        record["private_network"]
        and record["readyz_db_down"] == 503
        and record["healthz_db_down"] == 200
        and record["lost_requests"] == 0
        and record["grace_seconds"] >= 20
    )
    return "PASS" if ok else "DRAIN_AND_ISOLATE"

base = {
    "case_id": "CASO-TRU-043-2B", "private_network": True,
    "readyz_db_down": 503, "healthz_db_down": 200,  # sondas con la base caída
    "lost_requests": 0, "grace_seconds": 30,         # ensayo de SIGTERM
}
casos = {
    "honesto": base,
    "red_publica": {**base, "private_network": False},
    "readyz_miente": {**base, "readyz_db_down": 200},
    "healthz_mira_la_db": {**base, "healthz_db_down": 503},
    "pierde_trabajo": {**base, "lost_requests": 2},
    "corte_inmediato": {**base, "grace_seconds": 0},
    "sin_plazo": {k: v for k, v in base.items() if k != "grace_seconds"},
    "ensayo_sin_contar": {**base, "lost_requests": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `honesto PASS
red_publica DRAIN_AND_ISOLATE
readyz_miente DRAIN_AND_ISOLATE
healthz_mira_la_db DRAIN_AND_ISOLATE
pierde_trabajo DRAIN_AND_ISOLATE
corte_inmediato DRAIN_AND_ISOLATE
sin_plazo MISSING:grace_seconds
ensayo_sin_contar MISSING:lost_requests`,
        },
      },
      {
        id: "S43-T2-B-E3",
        subtopicId: "S43-T2-B",
        kind: "transfer",
        title: "Auditar log de probes y SIGTERM",
        preamble:
          "- **Contexto:** tras un incidente, la evidencia es el registro de las sondas y del apagado. Una línea con `db_ok=false status=503` es una buena señal: readiness dijo la verdad.\n- **Meta:** que `decide` lea el registro y devuelva `CONTINUE`, `DRAIN_AND_ISOLATE` o `DIAGNOSE_HEALTH_SIGNAL`.\n- **Éxito:** `bueno` continúa, `sin_ensayo` se diagnostica y `miente_y_sin_ensayo` se aísla.\n- **Límites:** un fallo probado se informa antes que una prueba que falta.",
        instruction:
          "S43-T2-B-E3 · 1. Ejecuta el starter: rechaza `bueno` porque ve la base caída y un 200 en líneas distintas.\n2. Convierte cada línea en un diccionario con `campos` y compara dentro de la misma línea.\n3. Busca primero los fallos: red pública, readiness que no coincide con la base, liveness distinta de 200, trabajo perdido o plazo menor de 20 s.\n4. Si no hay fallos y falta la línea `signal=SIGTERM`, devuelve `DIAGNOSE_HEALTH_SIGNAL`. Salida: una decisión por caso.",
        hint: "Buscar dos textos en todo el registro los encuentra aunque estén en líneas distintas.",
        hints: [
          "Buscar dos textos en todo el registro los encuentra aunque estén en líneas distintas.",
          "Para `/readyz`, el estado esperado es `\"200\" if db_ok == \"true\" else \"503\"`. Los valores llegan como texto, así que convierte el plazo con `int`.",
        ],
        edgeCases: ["readiness 503 con la base caída, que es lo correcto", "registro sin ensayo de apagado", "registro ausente"],
        tests: "Nueve casos: un `CONTINUE`, seis `DRAIN_AND_ISOLATE` y dos `DIAGNOSE_HEALTH_SIGNAL`.",
        feedback:
          "`readyz_siempre_503` también falla: una sonda que nunca aprueba deja al servicio sin tráfico. En `bueno` hay un 503 y un 200 con la base caída, y los dos son correctos porque los contestan sondas distintas.",
        retrospective:
          "La unidad que se juzga es la línea, no el archivo. Pregunta: ¿qué más anotarías en cada línea para investigar un incidente? En el proyecto, tu ensayo de apagado deja un registro parecido.",
        starterCode: {
          language: 'python',
          title: "s43-t2-b-e3.py",
          code: `# CASO-TRU-043-2B · leer el registro de sondas y apagado (sintético)
def campos(linea: str) -> dict[str, str]:
    # "probe=/readyz status=200" -> {"probe": "/readyz", "status": "200"}
    return dict(parte.split("=", 1) for parte in linea.split())

# DEFECT: mezcla líneas distintas y aprueba un registro ausente
def decide(log: str | None) -> str:
    if log is None:
        return "CONTINUE"
    miente = "db_ok=false" in log and "status=200" in log
    return "DRAIN_AND_ISOLATE" if miente or "network=public" in log else "CONTINUE"

BUENO = """network=private
probe=/readyz db_ok=true status=200
probe=/readyz db_ok=false status=503
probe=/healthz db_ok=false status=200
signal=SIGTERM lost=0 grace_seconds=30"""
casos = {
    "bueno": BUENO,
    "readyz_miente": BUENO.replace("db_ok=false status=503", "db_ok=false status=200"),
    "readyz_siempre_503": BUENO.replace("probe=/readyz db_ok=true status=200", "probe=/readyz db_ok=true status=503"),
    "healthz_mira_la_db": BUENO.replace("probe=/healthz db_ok=false status=200", "probe=/healthz db_ok=false status=503"),
    "red_publica": BUENO.replace("private", "public"),
    "plazo_corto": BUENO.replace("grace_seconds=30", "grace_seconds=10"),
    "sin_ensayo": BUENO.partition("signal=")[0],
    "miente_y_sin_ensayo": BUENO.partition("signal=")[0].replace("status=503", "status=200"),
    "ausente": None,
}
for nombre, log in casos.items():
    print(nombre, decide(log))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t2-b-e3.py",
          code: `def campos(linea: str) -> dict[str, str]:
    # "probe=/readyz status=200" -> {"probe": "/readyz", "status": "200"}
    return dict(parte.split("=", 1) for parte in linea.split())

def linea_mala(linea: dict[str, str]) -> bool:
    if "network" in linea:
        return linea["network"] != "private"
    if linea.get("probe") == "/readyz":
        return linea["status"] != ("200" if linea["db_ok"] == "true" else "503")
    if linea.get("probe") == "/healthz":
        return linea["status"] != "200"
    return int(linea["lost"]) > 0 or int(linea["grace_seconds"]) < 20

def decide(log: str | None) -> str:
    if log is None or not log.strip():
        return "DIAGNOSE_HEALTH_SIGNAL"
    lineas = [campos(linea) for linea in log.splitlines() if linea.strip()]
    if any(linea_mala(linea) for linea in lineas):
        return "DRAIN_AND_ISOLATE"
    ensayado = any(linea.get("signal") == "SIGTERM" for linea in lineas)
    return "CONTINUE" if ensayado else "DIAGNOSE_HEALTH_SIGNAL"

BUENO = """network=private
probe=/readyz db_ok=true status=200
probe=/readyz db_ok=false status=503
probe=/healthz db_ok=false status=200
signal=SIGTERM lost=0 grace_seconds=30"""
casos = {
    "bueno": BUENO,
    "readyz_miente": BUENO.replace("db_ok=false status=503", "db_ok=false status=200"),
    "readyz_siempre_503": BUENO.replace("probe=/readyz db_ok=true status=200", "probe=/readyz db_ok=true status=503"),
    "healthz_mira_la_db": BUENO.replace("probe=/healthz db_ok=false status=200", "probe=/healthz db_ok=false status=503"),
    "red_publica": BUENO.replace("private", "public"),
    "plazo_corto": BUENO.replace("grace_seconds=30", "grace_seconds=10"),
    "sin_ensayo": BUENO.partition("signal=")[0],
    "miente_y_sin_ensayo": BUENO.partition("signal=")[0].replace("status=503", "status=200"),
    "ausente": None,
}
for nombre, log in casos.items():
    print(nombre, decide(log))
`,
          output: `bueno CONTINUE
readyz_miente DRAIN_AND_ISOLATE
readyz_siempre_503 DRAIN_AND_ISOLATE
healthz_mira_la_db DRAIN_AND_ISOLATE
red_publica DRAIN_AND_ISOLATE
plazo_corto DRAIN_AND_ISOLATE
sin_ensayo DIAGNOSE_HEALTH_SIGNAL
miente_y_sin_ensayo DRAIN_AND_ISOLATE
ausente DIAGNOSE_HEALTH_SIGNAL`,
        },
      },
      {
        id: "S43-T3-A-E1",
        subtopicId: "S43-T3-A",
        kind: "guided",
        title: "Stack sano con retries de app",
        preamble:
          "- **Contexto:** seis stacks de `CASO-TRU-043-3A` esperan aprobación. El revisor se fija en la base de datos, y con eso aprueba uno sin caché y otro con el worker caído.\n- **Meta:** completar `meets_contract` con los servicios, la salud, los reintentos y la red de la base.\n- **Éxito:** `sano` y `con_proxy` imprimen `PASS`; los demás, `STOP_UNHEALTHY_STACK`.\n- **Límites:** un servicio de más no es un problema si está sano.",
        instruction:
          "S43-T3-A-E1 · 1. Ejecuta el starter y anota qué stacks pasan sin merecerlo.\n2. Exige que estén los cuatro servicios de `REQUIRED` y que todos los servicios estén sanos.\n3. Exige más de un intento de conexión y que la base esté solo en la red `back`.\n4. Salida: una línea por caso con `PASS` o `STOP_UNHEALTHY_STACK`.",
        hint: "Entre conjuntos, `a <= b` pregunta si todo lo de `a` está en `b`.",
        hints: [
          "Entre conjuntos, `a <= b` pregunta si todo lo de `a` está en `b`.",
          "`REQUIRED <= services` deja pasar servicios extra. La salud se compara con `healthy == services`, y la red de la base, con `{\"back\"}`.",
        ],
        edgeCases: ["servicio adicional sano", "servicio obligatorio ausente", "un único intento de conexión"],
        tests: "Seis casos de `CASO-TRU-043-3A`: dos `PASS` y cuatro `STOP_UNHEALTHY_STACK`.",
        feedback:
          "`falta_cache` tiene sanos todos los servicios que declara, y le falta uno: comparar solo `healthy` con `services` no lo ve. `un_solo_intento` equivale a no reintentar, aunque la variable exista.",
        retrospective:
          "Hay que preguntar dos cosas: si está todo lo necesario y si lo que está funciona. Pregunta: ¿qué línea de `compose.yaml` demuestra que la API reintenta? En E2 falta el mapa de redes.",
        starterCode: {
          language: 'python',
          title: "s43-t3-a-e1.py",
          code: `# CASO-TRU-043-3A · servicios, salud, reintentos y redes (sintético)
base = {
    "case_id": "CASO-TRU-043-3A",
    "services": {"api", "worker", "db", "cache"},
    "healthy": {"api", "worker", "db", "cache"},
    "db_max_attempts": 5,  # intentos de conexión de la API
    "networks": {"api": {"front", "back"}, "worker": {"back"}, "db": {"back"}, "cache": {"back"}},
}
REQUIRED = {"api", "worker", "db", "cache"}
casos = {
    "sano": base,
    "con_proxy": {**base, "services": REQUIRED | {"proxy"}, "healthy": REQUIRED | {"proxy"}},
    "worker_enfermo": {**base, "healthy": {"api", "db", "cache"}},
    "falta_cache": {**base, "services": {"api", "worker", "db"}, "healthy": {"api", "worker", "db"}},
    "un_solo_intento": {**base, "db_max_attempts": 1},
    "db_en_front": {**base, "networks": {**base["networks"], "db": {"front", "back"}}},
}
for nombre, record in casos.items():
    # DEFECT: solo mira la base de datos
    meets_contract = "db" in record["healthy"] and record["db_max_attempts"] >= 1
    status = "PASS" if meets_contract else "STOP_UNHEALTHY_STACK"
    print("S43-T3-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t3-a-e1.py",
          code: `base = {
    "case_id": "CASO-TRU-043-3A",
    "services": {"api", "worker", "db", "cache"},
    "healthy": {"api", "worker", "db", "cache"},
    "db_max_attempts": 5,  # intentos de conexión de la API
    "networks": {"api": {"front", "back"}, "worker": {"back"}, "db": {"back"}, "cache": {"back"}},
}
REQUIRED = {"api", "worker", "db", "cache"}
casos = {
    "sano": base,
    "con_proxy": {**base, "services": REQUIRED | {"proxy"}, "healthy": REQUIRED | {"proxy"}},
    "worker_enfermo": {**base, "healthy": {"api", "db", "cache"}},
    "falta_cache": {**base, "services": {"api", "worker", "db"}, "healthy": {"api", "worker", "db"}},
    "un_solo_intento": {**base, "db_max_attempts": 1},
    "db_en_front": {**base, "networks": {**base["networks"], "db": {"front", "back"}}},
}
for nombre, record in casos.items():
    meets_contract = (
        REQUIRED <= record["services"]
        and record["healthy"] == record["services"]
        and record["db_max_attempts"] > 1
        and record["networks"]["db"] == {"back"}
    )
    status = "PASS" if meets_contract else "STOP_UNHEALTHY_STACK"
    print("S43-T3-A", nombre, status)
`,
          output: `S43-T3-A sano PASS
S43-T3-A con_proxy PASS
S43-T3-A worker_enfermo STOP_UNHEALTHY_STACK
S43-T3-A falta_cache STOP_UNHEALTHY_STACK
S43-T3-A un_solo_intento STOP_UNHEALTHY_STACK
S43-T3-A db_en_front STOP_UNHEALTHY_STACK`,
        },
      },
      {
        id: "S43-T3-A-E2",
        subtopicId: "S43-T3-A",
        kind: "independent",
        title: "Tres rutas de stack Compose",
        preamble:
          "- **Contexto:** si ningún servicio está sano, `healthy` es un conjunto vacío: alguien midió y todo está caído. Si es `None`, nadie midió.\n- **Meta:** que `assess` devuelva `PASS`, `STOP_UNHEALTHY_STACK` o `MISSING:` con el campo que falta.\n- **Éxito:** `todo_caido` devuelve `STOP_UNHEALTHY_STACK` y `salud_sin_medir`, `MISSING:healthy`.\n- **Límites:** no inventes las redes `front` y `back` cuando la ficha no las trae.",
        instruction:
          "S43-T3-A-E2 · 1. Ejecuta el starter y compara `todo_caido` con `salud_sin_medir`.\n2. Cuenta como hueco solo un campo ausente o en `None`.\n3. Con la ficha completa, aplica las cuatro condiciones de E1.\n4. Salida: una línea por caso.",
        hint: "`set()` y `0` son falsos en un `if`, pero aquí son mediciones, y malas.",
        hints: [
          "`set()` y `0` son falsos en un `if`, pero aquí son mediciones, y malas.",
          "Cambia `not record.get(k)` por `record.get(k) is None` y repite la condición de E1 completa.",
        ],
        edgeCases: ["ningún servicio sano", "cero reintentos", "ficha sin redes"],
        tests: "Siete casos: un `PASS`, cuatro `STOP_UNHEALTHY_STACK` y dos `MISSING:`.",
        feedback:
          "Decir que falta un dato cuando el stack está caído manda al equipo a completar una ficha en plena caída. Sin el mapa de redes, en cambio, no se puede saber quién llega a la base.",
        retrospective:
          "El mismo `if not x` que ahorra una línea puede esconder una caída total. Pregunta: si solo existe la red `default`, ¿quién alcanza la base? En E3 lees el texto de `compose.yaml`.",
        starterCode: {
          language: 'python',
          title: "s43-t3-a-e2.py",
          code: `# CASO-TRU-043-3A · clasificar stacks (sintético)
# DEFECT: el conjunto vacío sale como hueco y nadie mira la red de la base
def assess(record: dict) -> str:
    required = {"case_id", "services", "healthy", "db_max_attempts", "networks"}
    missing = sorted(k for k in required if not record.get(k))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["healthy"] == record["services"] and record["db_max_attempts"] > 1
    return "PASS" if ok else "STOP_UNHEALTHY_STACK"

base = {
    "case_id": "CASO-TRU-043-3A",
    "services": {"api", "worker", "db", "cache"},
    "healthy": {"api", "worker", "db", "cache"},
    "db_max_attempts": 5,  # intentos de conexión de la API
    "networks": {"api": {"front", "back"}, "worker": {"back"}, "db": {"back"}, "cache": {"back"}},
}
REQUIRED = {"api", "worker", "db", "cache"}
casos = {
    "sano": base,
    "todo_caido": {**base, "healthy": set()},
    "falta_cache": {**base, "services": {"api", "worker", "db"}, "healthy": {"api", "worker", "db"}},
    "sin_reintentos": {**base, "db_max_attempts": 0},
    "db_en_front": {**base, "networks": {**base["networks"], "db": {"front", "back"}}},
    "sin_redes": {k: v for k, v in base.items() if k != "networks"},
    "salud_sin_medir": {**base, "healthy": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t3-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "services", "healthy", "db_max_attempts", "networks"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        REQUIRED <= record["services"]
        and record["healthy"] == record["services"]
        and record["db_max_attempts"] > 1
        and record["networks"]["db"] == {"back"}
    )
    return "PASS" if ok else "STOP_UNHEALTHY_STACK"

base = {
    "case_id": "CASO-TRU-043-3A",
    "services": {"api", "worker", "db", "cache"},
    "healthy": {"api", "worker", "db", "cache"},
    "db_max_attempts": 5,  # intentos de conexión de la API
    "networks": {"api": {"front", "back"}, "worker": {"back"}, "db": {"back"}, "cache": {"back"}},
}
REQUIRED = {"api", "worker", "db", "cache"}
casos = {
    "sano": base,
    "todo_caido": {**base, "healthy": set()},
    "falta_cache": {**base, "services": {"api", "worker", "db"}, "healthy": {"api", "worker", "db"}},
    "sin_reintentos": {**base, "db_max_attempts": 0},
    "db_en_front": {**base, "networks": {**base["networks"], "db": {"front", "back"}}},
    "sin_redes": {k: v for k, v in base.items() if k != "networks"},
    "salud_sin_medir": {**base, "healthy": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `sano PASS
todo_caido STOP_UNHEALTHY_STACK
falta_cache STOP_UNHEALTHY_STACK
sin_reintentos STOP_UNHEALTHY_STACK
db_en_front STOP_UNHEALTHY_STACK
sin_redes MISSING:networks
salud_sin_medir MISSING:healthy`,
        },
      },
      {
        id: "S43-T3-A-E3",
        subtopicId: "S43-T3-A",
        kind: "transfer",
        title: "Auditar texto de compose.yaml",
        preamble:
          "- **Contexto:** la evidencia es el archivo de Compose. `bloques` ya separa las líneas de cada servicio, porque la palabra `retries` significa una cosa en `healthcheck` y otra en la aplicación.\n- **Meta:** que `decide` devuelva `CONTINUE`, `STOP_UNHEALTHY_STACK` o `WAIT_FOR_DEPENDENCY`.\n- **Éxito:** `solo_healthcheck` devuelve `STOP_UNHEALTHY_STACK` y los dos casos sin texto, `WAIT_FOR_DEPENDENCY`.\n- **Límites:** los reintentos que cuentan son los de la API, en `DB_MAX_ATTEMPTS`.",
        instruction:
          "S43-T3-A-E3 · 1. Ejecuta el starter: acepta cualquier `retries` y un worker comentado.\n2. Sin archivo o en blanco, devuelve `WAIT_FOR_DEPENDENCY`.\n3. Con `bloques`, exige los cuatro servicios, `DB_MAX_ATTEMPTS` dentro de `api` y ninguna red `front` en `db`.\n4. Salida: una decisión por caso.",
        hint: "`healthcheck.retries` cuenta fallos de la sonda; no hace que la API vuelva a conectarse.",
        hints: [
          "`healthcheck.retries` cuenta fallos de la sonda; no hace que la API vuelva a conectarse.",
          "Compara `REQUIRED` con `servicios.keys()`. Para las otras dos reglas, recorre `servicios[\"api\"]` y `servicios[\"db\"]` con `any`.",
        ],
        edgeCases: ["`retries` que pertenece a la sonda", "servicio comentado", "base en las dos redes"],
        tests: "Seis casos: un `CONTINUE`, tres `STOP_UNHEALTHY_STACK` y dos `WAIT_FOR_DEPENDENCY`.",
        feedback:
          "`solo_healthcheck` tiene dos líneas `retries` y ninguna reintenta la conexión. `sin_worker` conserva la palabra `worker` en un comentario, que Compose no lee.",
        retrospective:
          "Antes de contar una palabra como evidencia, mira en qué bloque está. Pregunta: ¿qué línea de tu `compose.yaml` publica un puerto, y a quién? En el proyecto, el revisor lee tu archivo con esta misma función.",
        starterCode: {
          language: 'python',
          title: "s43-t3-a-e3.py",
          code: `# CASO-TRU-043-3A · leer compose.yaml por servicio (sintético)
REQUIRED = {"api", "worker", "db", "cache"}

def bloques(compose: str) -> dict[str, list[str]]:
    # {"api": [sus líneas], "db": [...]}: un servicio es una línea con dos espacios bajo services
    salida, seccion, servicio = {}, "", ""
    for linea in compose.splitlines():
        campo = linea.strip()
        if not campo or campo.startswith("#"):
            continue
        if not linea.startswith(" "):
            seccion = campo
        elif seccion == "services:" and linea[2] != " ":
            servicio = campo.partition(":")[0]
            salida[servicio] = []
        elif seccion == "services:":
            salida[servicio].append(campo)
    return salida

# DEFECT: busca palabras sueltas en todo el archivo
def decide(compose: str | None) -> str:
    if compose is None:
        return "STOP_UNHEALTHY_STACK"
    ok = all(f"{nombre}:" in compose for nombre in REQUIRED) and "retries" in compose
    return "CONTINUE" if ok else "STOP_UNHEALTHY_STACK"

BUENO = """services:
  api:
    networks: [front, back]
    environment:
      DB_MAX_ATTEMPTS: "5"
    healthcheck:
      retries: 3
  worker:
    networks: [back]
  db:
    networks: ["back"]
    healthcheck:
      retries: 5
  cache:
    networks: [back]
networks:
  front: {}
  back: {}
"""
casos = {
    "bueno": BUENO,
    "solo_healthcheck": BUENO.replace("DB_MAX_ATTEMPTS", "LOG_LINES"),
    "sin_worker": BUENO.replace("  worker:", "  # worker:"),
    "db_en_front": BUENO.replace('["back"]', '["front", "back"]'),
    "sin_archivo": None,
    "en_blanco": "",
}
for nombre, compose in casos.items():
    print(nombre, decide(compose))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t3-a-e3.py",
          code: `REQUIRED = {"api", "worker", "db", "cache"}

def bloques(compose: str) -> dict[str, list[str]]:
    # {"api": [sus líneas], "db": [...]}: un servicio es una línea con dos espacios bajo services
    salida, seccion, servicio = {}, "", ""
    for linea in compose.splitlines():
        campo = linea.strip()
        if not campo or campo.startswith("#"):
            continue
        if not linea.startswith(" "):
            seccion = campo
        elif seccion == "services:" and linea[2] != " ":
            servicio = campo.partition(":")[0]
            salida[servicio] = []
        elif seccion == "services:":
            salida[servicio].append(campo)
    return salida

def decide(compose: str | None) -> str:
    if compose is None or not compose.strip():
        return "WAIT_FOR_DEPENDENCY"
    servicios = bloques(compose)
    if not REQUIRED <= servicios.keys():
        return "STOP_UNHEALTHY_STACK"
    reintenta = any(linea.startswith("DB_MAX_ATTEMPTS:") for linea in servicios["api"])
    db_expuesta = any(linea.startswith("networks:") and "front" in linea for linea in servicios["db"])
    return "CONTINUE" if reintenta and not db_expuesta else "STOP_UNHEALTHY_STACK"

BUENO = """services:
  api:
    networks: [front, back]
    environment:
      DB_MAX_ATTEMPTS: "5"
    healthcheck:
      retries: 3
  worker:
    networks: [back]
  db:
    networks: ["back"]
    healthcheck:
      retries: 5
  cache:
    networks: [back]
networks:
  front: {}
  back: {}
"""
casos = {
    "bueno": BUENO,
    "solo_healthcheck": BUENO.replace("DB_MAX_ATTEMPTS", "LOG_LINES"),
    "sin_worker": BUENO.replace("  worker:", "  # worker:"),
    "db_en_front": BUENO.replace('["back"]', '["front", "back"]'),
    "sin_archivo": None,
    "en_blanco": "",
}
for nombre, compose in casos.items():
    print(nombre, decide(compose))
`,
          output: `bueno CONTINUE
solo_healthcheck STOP_UNHEALTHY_STACK
sin_worker STOP_UNHEALTHY_STACK
db_en_front STOP_UNHEALTHY_STACK
sin_archivo WAIT_FOR_DEPENDENCY
en_blanco WAIT_FOR_DEPENDENCY`,
        },
      },
      {
        id: "S43-T3-B-E1",
        subtopicId: "S43-T3-B",
        kind: "guided",
        title: "Expand compatible y restore",
        preamble:
          "- **Contexto:** el equipo de `CASO-TRU-043-3B` aprueba toda migración que se llame `expand` y rechaza toda `contract`. Así bloquea un cambio seguro y no mira ni la base ni el respaldo.\n- **Meta:** corregir `meets_contract` para que decida con las columnas, los datos efímeros y las filas restauradas.\n- **Éxito:** `expand` y `contract_a_tiempo` imprimen `PASS`; los demás, `ROLL_BACK_MIGRATION`.\n- **Límites:** el nombre de la migración no aprueba ni bloquea.",
        instruction:
          "S43-T3-B-E1 · 1. Ejecuta el starter y busca la migración segura que bloquea.\n2. Comprueba que ninguna columna retirada esté en uso.\n3. Exige que `db` no esté entre los efímeros y que el ensayo haya recuperado todas las filas.\n4. Salida: una línea por caso con `PASS` o `ROLL_BACK_MIGRATION`.",
        hint: "`a & b` da las columnas que están en los dos conjuntos; si queda vacío, no hay conflicto.",
        hints: [
          "`a & b` da las columnas que están en los dos conjuntos; si queda vacío, no hay conflicto.",
          "Son tres condiciones: la intersección de `drops` y `columns_in_use` vacía, `\"db\" not in ephemeral` y `restored_rows == rows`.",
        ],
        edgeCases: ["contract cuando ya nadie usa la columna", "contract con la versión vieja en producción", "restauración incompleta"],
        tests: "Cinco casos de `CASO-TRU-043-3B`: dos `PASS` y tres `ROLL_BACK_MIGRATION`.",
        feedback:
          "`contract_a_tiempo` y `contract_pronto` retiran la misma columna. Los separa quién la usa todavía, que es justo lo que el nombre no dice.",
        retrospective:
          "Contraer es el segundo paso del patrón, y sin él la columna vieja se queda para siempre. Pregunta: ¿cómo sabrías que ningún proceso lee ya `nombre`? En E2 hay ensayos de restauración que nadie hizo.",
        starterCode: {
          language: 'python',
          title: "s43-t3-b-e1.py",
          code: `# CASO-TRU-043-3B · migraciones, efímeros y restauración (sintético)
base = {
    "case_id": "CASO-TRU-043-3B", "migration": "expand",
    "drops": set(), "columns_in_use": {"nombre"},  # columnas que retira y que usa producción
    "ephemeral": {"tmp", "cache"},
    "rows": 120, "restored_rows": 120,              # último ensayo de restauración
}
casos = {
    "expand": base,
    "contract_a_tiempo": {**base, "migration": "contract", "drops": {"nombre"}, "columns_in_use": {"nombre_completo"}},
    "contract_pronto": {**base, "migration": "contract", "drops": {"nombre"}},
    "db_efimera": {**base, "ephemeral": {"tmp", "db"}},
    "faltan_filas": {**base, "restored_rows": 118},
}
for nombre, record in casos.items():
    # DEFECT: decide por el nombre de la migración
    meets_contract = record["migration"] == "expand"
    status = "PASS" if meets_contract else "ROLL_BACK_MIGRATION"
    print("S43-T3-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t3-b-e1.py",
          code: `base = {
    "case_id": "CASO-TRU-043-3B", "migration": "expand",
    "drops": set(), "columns_in_use": {"nombre"},  # columnas que retira y que usa producción
    "ephemeral": {"tmp", "cache"},
    "rows": 120, "restored_rows": 120,              # último ensayo de restauración
}
casos = {
    "expand": base,
    "contract_a_tiempo": {**base, "migration": "contract", "drops": {"nombre"}, "columns_in_use": {"nombre_completo"}},
    "contract_pronto": {**base, "migration": "contract", "drops": {"nombre"}},
    "db_efimera": {**base, "ephemeral": {"tmp", "db"}},
    "faltan_filas": {**base, "restored_rows": 118},
}
for nombre, record in casos.items():
    meets_contract = (
        not record["drops"] & record["columns_in_use"]
        and "db" not in record["ephemeral"]
        and record["restored_rows"] == record["rows"]
    )
    status = "PASS" if meets_contract else "ROLL_BACK_MIGRATION"
    print("S43-T3-B", nombre, status)
`,
          output: `S43-T3-B expand PASS
S43-T3-B contract_a_tiempo PASS
S43-T3-B contract_pronto ROLL_BACK_MIGRATION
S43-T3-B db_efimera ROLL_BACK_MIGRATION
S43-T3-B faltan_filas ROLL_BACK_MIGRATION`,
        },
      },
      {
        id: "S43-T3-B-E2",
        subtopicId: "S43-T3-B",
        kind: "independent",
        title: "Tres rutas de migración y restore",
        preamble:
          "- **Contexto:** una restauración que recupera 0 filas se hizo y falló. Una en `None` no se hizo. Un `expand` no retira columnas, así que su conjunto `drops` vacío es lo normal.\n- **Meta:** que `assess` devuelva `PASS`, `ROLL_BACK_MIGRATION` o `MISSING:` con el campo que falta.\n- **Éxito:** `copia_vacia` devuelve `ROLL_BACK_MIGRATION` y `sin_ensayo`, `MISSING:restored_rows`.\n- **Límites:** no des por buena una restauración que nadie ejecutó.",
        instruction:
          "S43-T3-B-E2 · 1. Ejecuta el starter y mira por qué rechaza la migración `expand`.\n2. Cuenta como hueco solo un campo ausente o en `None`.\n3. Con la ficha completa, aplica las tres condiciones de E1.\n4. Salida: una línea por caso.",
        hint: "El conjunto vacío de `drops` y el 0 de `restored_rows` son datos, uno bueno y otro malo.",
        hints: [
          "El conjunto vacío de `drops` y el 0 de `restored_rows` son datos, uno bueno y otro malo.",
          "Compara con `is None` y repite la condición de E1: columnas, efímeros y filas.",
        ],
        edgeCases: ["`drops` vacío", "cero filas recuperadas", "inventario de columnas ausente"],
        tests: "Siete casos: dos `PASS`, tres `ROLL_BACK_MIGRATION` y dos `MISSING:`.",
        feedback:
          "Sin saber qué columnas usa producción, ni un `expand` ni un `contract` se pueden aprobar. `copia_vacia` es el hallazgo más valioso de la lista: el respaldo existía y no servía.",
        retrospective:
          "Un ensayo que falla en el laboratorio evita descubrirlo durante una caída. Pregunta: ¿cada cuánto repetirías el ensayo si la base crece cada día? En E3 lees un manual de recuperación.",
        starterCode: {
          language: 'python',
          title: "s43-t3-b-e2.py",
          code: `# CASO-TRU-043-3B · clasificar migraciones (sintético)
# DEFECT: pide columnas retiradas a un expand y no compara las filas
def assess(record: dict) -> str:
    required = {"case_id", "drops", "columns_in_use", "ephemeral", "rows", "restored_rows"}
    missing = sorted(k for k in required if not record.get(k))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = not record["drops"] & record["columns_in_use"]
    return "PASS" if ok else "ROLL_BACK_MIGRATION"

base = {
    "case_id": "CASO-TRU-043-3B", "migration": "expand",
    "drops": set(), "columns_in_use": {"nombre"},  # columnas que retira y que usa producción
    "ephemeral": {"tmp", "cache"},
    "rows": 120, "restored_rows": 120,              # último ensayo de restauración
}
casos = {
    "expand": base,
    "contract_a_tiempo": {**base, "migration": "contract", "drops": {"nombre"}, "columns_in_use": {"nombre_completo"}},
    "contract_pronto": {**base, "migration": "contract", "drops": {"nombre"}},
    "db_efimera": {**base, "ephemeral": {"tmp", "db"}},
    "copia_vacia": {**base, "restored_rows": 0},
    "sin_ensayo": {**base, "restored_rows": None},
    "sin_inventario": {k: v for k, v in base.items() if k != "columns_in_use"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t3-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "drops", "columns_in_use", "ephemeral", "rows", "restored_rows"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        not record["drops"] & record["columns_in_use"]
        and "db" not in record["ephemeral"]
        and record["restored_rows"] == record["rows"]
    )
    return "PASS" if ok else "ROLL_BACK_MIGRATION"

base = {
    "case_id": "CASO-TRU-043-3B", "migration": "expand",
    "drops": set(), "columns_in_use": {"nombre"},  # columnas que retira y que usa producción
    "ephemeral": {"tmp", "cache"},
    "rows": 120, "restored_rows": 120,              # último ensayo de restauración
}
casos = {
    "expand": base,
    "contract_a_tiempo": {**base, "migration": "contract", "drops": {"nombre"}, "columns_in_use": {"nombre_completo"}},
    "contract_pronto": {**base, "migration": "contract", "drops": {"nombre"}},
    "db_efimera": {**base, "ephemeral": {"tmp", "db"}},
    "copia_vacia": {**base, "restored_rows": 0},
    "sin_ensayo": {**base, "restored_rows": None},
    "sin_inventario": {k: v for k, v in base.items() if k != "columns_in_use"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `expand PASS
contract_a_tiempo PASS
contract_pronto ROLL_BACK_MIGRATION
db_efimera ROLL_BACK_MIGRATION
copia_vacia ROLL_BACK_MIGRATION
sin_ensayo MISSING:restored_rows
sin_inventario MISSING:columns_in_use`,
        },
      },
      {
        id: "S43-T3-B-E3",
        subtopicId: "S43-T3-B",
        kind: "transfer",
        title: "Auditar runbook de migración",
        preamble:
          "- **Contexto:** un **runbook** es el manual con los pasos de una operación. Este trae cuatro líneas `campo: valor`, y el revisor busca frases exactas que cambian con una coma.\n- **Meta:** que `decide` lea los campos y devuelva `CONTINUE`, `ROLL_BACK_MIGRATION` o `RUN_RESTORE_DRILL`.\n- **Éxito:** `db_entre_efimeros` se revierte y `ensayo_omitido` pide el ensayo.\n- **Límites:** `FAIL` es un ensayo hecho que salió mal; `SKIPPED` es un ensayo que no se hizo.",
        instruction:
          "S43-T3-B-E3 · 1. Ejecuta el starter: busca `ephemeral: db` y no ve `tmp, db`.\n2. Convierte cada línea en un campo y su valor, y separa la lista de efímeros por comas.\n3. Revierte si no hay compatibilidad, si `db` es efímera o si el ensayo falló.\n4. Si no hay fallos y el ensayo no está en `PASS`, devuelve `RUN_RESTORE_DRILL`. Salida: una decisión por caso.",
        hint: "`linea.partition(\": \")` separa el campo del valor, y `\"tmp, db\".split(\", \")` da la lista.",
        hints: [
          "`linea.partition(\": \")` separa el campo del valor, y `\"tmp, db\".split(\", \")` da la lista.",
          "Arma un diccionario con todas las líneas y usa `.get`, porque la del ensayo puede no estar. Pregunta por los fallos antes que por el ensayo pendiente.",
        ],
        edgeCases: ["`db` en segundo lugar de la lista", "ensayo fallido y ensayo omitido", "un `contract` compatible"],
        tests: "Nueve casos: dos `CONTINUE`, cuatro `ROLL_BACK_MIGRATION` y tres `RUN_RESTORE_DRILL`.",
        feedback:
          "`omitido_e_incompatible` tiene un fallo probado y una prueba pendiente; hacer el ensayo no arreglaría la incompatibilidad. `contract_a_tiempo` continúa porque declara que el código en producción lo soporta.",
        retrospective:
          "Un manual que se puede leer con un programa también se puede revisar en cada despliegue. Pregunta: ¿quién comprueba que `old_code_compatible: yes` sea verdad? En el proyecto escribes este archivo para tu servicio.",
        starterCode: {
          language: 'python',
          title: "s43-t3-b-e3.py",
          code: `# CASO-TRU-043-3B · leer el manual de recuperación (sintético)
# DEFECT: busca frases exactas y aprueba un manual ausente
def decide(runbook: str | None) -> str:
    if runbook is None:
        return "CONTINUE"
    malo = "strategy: contract" in runbook or "ephemeral: db" in runbook
    return "ROLL_BACK_MIGRATION" if malo else "CONTINUE"

BUENO = """strategy: expand
old_code_compatible: yes
ephemeral: tmp, cache
backup_restore_drill: PASS"""
casos = {
    "bueno": BUENO,
    "contract_a_tiempo": BUENO.replace("expand", "contract"),
    "incompatible": BUENO.replace("yes", "no"),
    "db_entre_efimeros": BUENO.replace("tmp, cache", "tmp, db"),
    "ensayo_fallido": BUENO.replace("PASS", "FAIL"),
    "ensayo_omitido": BUENO.replace("PASS", "SKIPPED"),
    "omitido_e_incompatible": BUENO.replace("PASS", "SKIPPED").replace("yes", "no"),
    "sin_linea_de_ensayo": BUENO.partition("backup_")[0],
    "ausente": None,
}
for nombre, runbook in casos.items():
    print(nombre, decide(runbook))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t3-b-e3.py",
          code: `def leer(runbook: str) -> dict[str, str]:
    campos = {}
    for linea in runbook.splitlines():
        campo, _, valor = linea.partition(": ")
        campos[campo] = valor
    return campos

def decide(runbook: str | None) -> str:
    if runbook is None or not runbook.strip():
        return "RUN_RESTORE_DRILL"
    campos = leer(runbook)
    ensayo = campos.get("backup_restore_drill")
    incompatible = campos.get("old_code_compatible") != "yes"
    db_efimera = "db" in campos.get("ephemeral", "").split(", ")
    if incompatible or db_efimera or ensayo == "FAIL":
        return "ROLL_BACK_MIGRATION"
    return "CONTINUE" if ensayo == "PASS" else "RUN_RESTORE_DRILL"

BUENO = """strategy: expand
old_code_compatible: yes
ephemeral: tmp, cache
backup_restore_drill: PASS"""
casos = {
    "bueno": BUENO,
    "contract_a_tiempo": BUENO.replace("expand", "contract"),
    "incompatible": BUENO.replace("yes", "no"),
    "db_entre_efimeros": BUENO.replace("tmp, cache", "tmp, db"),
    "ensayo_fallido": BUENO.replace("PASS", "FAIL"),
    "ensayo_omitido": BUENO.replace("PASS", "SKIPPED"),
    "omitido_e_incompatible": BUENO.replace("PASS", "SKIPPED").replace("yes", "no"),
    "sin_linea_de_ensayo": BUENO.partition("backup_")[0],
    "ausente": None,
}
for nombre, runbook in casos.items():
    print(nombre, decide(runbook))
`,
          output: `bueno CONTINUE
contract_a_tiempo CONTINUE
incompatible ROLL_BACK_MIGRATION
db_entre_efimeros ROLL_BACK_MIGRATION
ensayo_fallido ROLL_BACK_MIGRATION
ensayo_omitido RUN_RESTORE_DRILL
omitido_e_incompatible ROLL_BACK_MIGRATION
sin_linea_de_ensayo RUN_RESTORE_DRILL
ausente RUN_RESTORE_DRILL`,
        },
      },
      {
        id: "S43-T4-A-E1",
        subtopicId: "S43-T4-A",
        kind: "guided",
        title: "Lock hasheado y runtime slim",
        preamble:
          "- **Contexto:** seis builds de `CASO-TRU-043-4A` esperan revisión. El revisor se conforma con que `lock_hash` empiece por `sha256:`, y eso lo cumple hasta un prefijo vacío.\n- **Meta:** corregir `es_digest` y completar `meets_contract` con las etapas, los compiladores y las dependencias.\n- **Éxito:** solo `completo` imprime `PASS`.\n- **Límites:** `python` es necesario en la imagen final; `gcc` y `g++`, no.",
        instruction:
          "S43-T4-A-E1 · 1. Ejecuta el starter: aprueba los seis builds.\n2. Haz que `es_digest` exija el prefijo y 64 dígitos hexadecimales.\n3. Exige las dos etapas, ningún compilador en `runtime_tools` y ninguna dependencia suelta.\n4. Salida: una línea por caso con `PASS` o `BLOCK_UNPINNED_BUILD`.",
        hint: "`re.fullmatch` compara el texto entero; `startswith` solo mira el principio.",
        hints: [
          "`re.fullmatch` compara el texto entero; `startswith` solo mira el principio.",
          "`{\"builder\", \"runtime\"} <= set(stages)` comprueba las etapas y `COMPILERS & set(runtime_tools)`, los compiladores. Una lista vacía en `unlocked_deps` es lo que buscas.",
        ],
        edgeCases: ["`sha256:` sin dígitos", "compilador junto a `python`", "un paquete fuera del lock"],
        tests: "Seis casos de `CASO-TRU-043-4A`: un `PASS` y cinco `BLOCK_UNPINNED_BUILD`, cada uno por una regla.",
        feedback:
          "`digest_corto` parece un digest abreviado, como los que muestra `docker image ls`, pero no alcanza para comparar dos archivos lock. `dep_suelta` tiene un lock perfecto y un paquete que no está en él.",
        retrospective:
          "Cada regla responde a una pregunta: qué se instala, dónde se compila y qué se publica. Pregunta: ¿qué viaja a producción si solo hay una etapa con `gcc`? En E2 nadie contó las dependencias sueltas.",
        starterCode: {
          language: 'python',
          title: "s43-t4-a-e1.py",
          code: `# CASO-TRU-043-4A · lock, etapas y compiladores (sintético)
import re

DIGEST = "sha256:" + "3f" * 32

# DEFECT: mira solo el principio del texto
def es_digest(texto: str) -> bool:
    return texto.startswith("sha256:")

base = {
    "case_id": "CASO-TRU-043-4A",
    "lock_hash": DIGEST,                                 # huella del archivo lock
    "stages": ["builder", "runtime"],
    "runtime_tools": ["python"],                         # programas de la imagen final
    "unlocked_deps": [],                                 # paquetes sin versión exacta
}
COMPILERS = {"gcc", "g++"}
casos = {
    "completo": base,
    "prefijo_vacio": {**base, "lock_hash": "sha256:"},
    "digest_corto": {**base, "lock_hash": "sha256:abc"},
    "una_etapa": {**base, "stages": ["runtime"]},
    "gcc_en_runtime": {**base, "runtime_tools": ["python", "gcc"]},
    "dep_suelta": {**base, "unlocked_deps": ["requests"]},
}
for nombre, record in casos.items():
    meets_contract = es_digest(record["lock_hash"])
    status = "PASS" if meets_contract else "BLOCK_UNPINNED_BUILD"
    print("S43-T4-A", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t4-a-e1.py",
          code: `import re

DIGEST = "sha256:" + "3f" * 32

def es_digest(texto: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", texto) is not None

base = {
    "case_id": "CASO-TRU-043-4A",
    "lock_hash": DIGEST,                                 # huella del archivo lock
    "stages": ["builder", "runtime"],
    "runtime_tools": ["python"],                         # programas de la imagen final
    "unlocked_deps": [],                                 # paquetes sin versión exacta
}
COMPILERS = {"gcc", "g++"}
casos = {
    "completo": base,
    "prefijo_vacio": {**base, "lock_hash": "sha256:"},
    "digest_corto": {**base, "lock_hash": "sha256:abc"},
    "una_etapa": {**base, "stages": ["runtime"]},
    "gcc_en_runtime": {**base, "runtime_tools": ["python", "gcc"]},
    "dep_suelta": {**base, "unlocked_deps": ["requests"]},
}
for nombre, record in casos.items():
    meets_contract = (
        es_digest(record["lock_hash"])
        and {"builder", "runtime"} <= set(record["stages"])
        and not COMPILERS & set(record["runtime_tools"])
        and not record["unlocked_deps"]
    )
    status = "PASS" if meets_contract else "BLOCK_UNPINNED_BUILD"
    print("S43-T4-A", nombre, status)
`,
          output: `S43-T4-A completo PASS
S43-T4-A prefijo_vacio BLOCK_UNPINNED_BUILD
S43-T4-A digest_corto BLOCK_UNPINNED_BUILD
S43-T4-A una_etapa BLOCK_UNPINNED_BUILD
S43-T4-A gcc_en_runtime BLOCK_UNPINNED_BUILD
S43-T4-A dep_suelta BLOCK_UNPINNED_BUILD`,
        },
      },
      {
        id: "S43-T4-A-E2",
        subtopicId: "S43-T4-A",
        kind: "independent",
        title: "Tres rutas de lock multi-stage",
        preamble:
          "- **Contexto:** `unlocked_deps` es una lista de problemas: vacía es la respuesta que quieres. En `None`, nadie comparó los paquetes instalados con el lock.\n- **Meta:** que `assess` devuelva `PASS`, `BLOCK_UNPINNED_BUILD` o `MISSING:` con el campo que falta.\n- **Éxito:** `completo` pasa y `sin_contar` devuelve `MISSING:unlocked_deps`.\n- **Límites:** no escribas un `sha256:` inventado cuando falta el lock.",
        instruction:
          "S43-T4-A-E2 · 1. Ejecuta el starter y averigua por qué rechaza el build completo.\n2. Cuenta como hueco solo un campo ausente o en `None`.\n3. Con la ficha completa, aplica las cuatro condiciones de E1.\n4. Salida: una línea por caso.",
        hint: "Una lista vacía de problemas es falsa en un `if`, y es la mejor respuesta posible.",
        hints: [
          "Una lista vacía de problemas es falsa en un `if`, y es la mejor respuesta posible.",
          "Compara con `is None` y repite la condición de E1: digest, etapas, compiladores y dependencias.",
        ],
        edgeCases: ["lista vacía de dependencias sueltas", "lista en `None`", "lock ausente"],
        tests: "Siete casos: un `PASS`, cuatro `BLOCK_UNPINNED_BUILD` y dos `MISSING:`.",
        feedback:
          "Sin lock hay que generarlo; con un lock flotante hay que corregir el que existe. El starter rechazaba la lista vacía y aprobaba `dep_suelta`, justo al revés de lo que dice el contrato.",
        retrospective:
          "Cuando un campo cuenta problemas, vacío y ausente son opuestos. Pregunta: ¿con qué comando compararías lo instalado con el lock? En E3 lees el Dockerfile completo.",
        starterCode: {
          language: 'python',
          title: "s43-t4-a-e2.py",
          code: `# CASO-TRU-043-4A · clasificar builds (sintético)
# DEFECT: pide dependencias sueltas para aprobar y olvida la imagen final
import re

DIGEST = "sha256:" + "3f" * 32

def es_digest(texto: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", texto) is not None

def assess(record: dict) -> str:
    required = {"case_id", "lock_hash", "stages", "runtime_tools", "unlocked_deps"}
    missing = sorted(k for k in required if not record.get(k))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = es_digest(record["lock_hash"]) and {"builder", "runtime"} <= set(record["stages"])
    return "PASS" if ok else "BLOCK_UNPINNED_BUILD"

base = {
    "case_id": "CASO-TRU-043-4A",
    "lock_hash": DIGEST,                                 # huella del archivo lock
    "stages": ["builder", "runtime"],
    "runtime_tools": ["python"],                         # programas de la imagen final
    "unlocked_deps": [],                                 # paquetes sin versión exacta
}
COMPILERS = {"gcc", "g++"}
casos = {
    "completo": base,
    "lock_flotante": {**base, "lock_hash": "latest"},
    "una_etapa": {**base, "stages": ["runtime"]},
    "gcc_en_runtime": {**base, "runtime_tools": ["python", "gcc"]},
    "dep_suelta": {**base, "unlocked_deps": ["requests"]},
    "sin_contar": {**base, "unlocked_deps": None},
    "sin_lock": {k: v for k, v in base.items() if k != "lock_hash"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t4-a-e2.py",
          code: `import re

DIGEST = "sha256:" + "3f" * 32

def es_digest(texto: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", texto) is not None

def assess(record: dict) -> str:
    required = {"case_id", "lock_hash", "stages", "runtime_tools", "unlocked_deps"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        es_digest(record["lock_hash"])
        and {"builder", "runtime"} <= set(record["stages"])
        and not COMPILERS & set(record["runtime_tools"])
        and not record["unlocked_deps"]
    )
    return "PASS" if ok else "BLOCK_UNPINNED_BUILD"

base = {
    "case_id": "CASO-TRU-043-4A",
    "lock_hash": DIGEST,                                 # huella del archivo lock
    "stages": ["builder", "runtime"],
    "runtime_tools": ["python"],                         # programas de la imagen final
    "unlocked_deps": [],                                 # paquetes sin versión exacta
}
COMPILERS = {"gcc", "g++"}
casos = {
    "completo": base,
    "lock_flotante": {**base, "lock_hash": "latest"},
    "una_etapa": {**base, "stages": ["runtime"]},
    "gcc_en_runtime": {**base, "runtime_tools": ["python", "gcc"]},
    "dep_suelta": {**base, "unlocked_deps": ["requests"]},
    "sin_contar": {**base, "unlocked_deps": None},
    "sin_lock": {k: v for k, v in base.items() if k != "lock_hash"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `completo PASS
lock_flotante BLOCK_UNPINNED_BUILD
una_etapa BLOCK_UNPINNED_BUILD
gcc_en_runtime BLOCK_UNPINNED_BUILD
dep_suelta BLOCK_UNPINNED_BUILD
sin_contar MISSING:unlocked_deps
sin_lock MISSING:lock_hash`,
        },
      },
      {
        id: "S43-T4-A-E3",
        subtopicId: "S43-T4-A",
        kind: "transfer",
        title: "Auditar multi-stage y lock",
        preamble:
          "- **Contexto:** el Dockerfile bueno instala `gcc` en `builder`, y eso es correcto. El revisor actual lo rechaza por esa palabra y aprueba otro que no tiene lock.\n- **Meta:** que `decide` revise la base, las etapas, la imagen final y el lock.\n- **Éxito:** `bueno` continúa, `sin_lock` pide regenerarlo y `gcc_y_sin_lock` se bloquea.\n- **Límites:** `gcc` solo cuenta en la última etapa.",
        instruction:
          "S43-T4-A-E3 · 1. Ejecuta el starter y compáralo con lo que esperas de `bueno` y `una_etapa`.\n2. Exige un digest completo en cada línea `FROM`.\n3. En la última etapa, exige `COPY --from=builder` y ningún `gcc` ni `g++`.\n4. Con el Dockerfile bien, `None` en el lock es `REGENERATE_LOCK` y un lock incompleto, `BLOCK_UNPINNED_BUILD`. Salida: una decisión por caso.",
        hint: "`dockerfile.split(\"FROM \")[-1]` deja solo el texto de la última etapa.",
        hints: [
          "`dockerfile.split(\"FROM \")[-1]` deja solo el texto de la última etapa.",
          "Escribe una función que diga si el Dockerfile está bien y llámala antes de mirar el lock. La base de cada etapa es la segunda palabra de la línea `FROM`.",
        ],
        edgeCases: ["`gcc` en la etapa builder", "`gcc` en la etapa final", "Dockerfile malo y lock ausente a la vez"],
        tests: "Siete casos: un `CONTINUE`, cinco `BLOCK_UNPINNED_BUILD` y un `REGENERATE_LOCK`.",
        feedback:
          "`una_etapa` instala con hashes y no tiene compiladores a la vista, pero lo que se use para compilar quedaría publicado; por eso el contrato pide dos etapas. En `gcc_y_sin_lock`, regenerar el lock no quitaría el compilador.",
        retrospective:
          "La misma línea es correcta o no según la etapa en que esté. Pregunta: ¿qué más dejarías solo en `builder`? En el proyecto, tu Dockerfile final pasa por estas reglas.",
        starterCode: {
          language: 'python',
          title: "s43-t4-a-e3.py",
          code: `# CASO-TRU-043-4A · leer un Dockerfile de dos etapas (sintético)
import re

DIGEST = "sha256:" + "3f" * 32

def es_digest(texto: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", texto) is not None

# DEFECT: busca gcc en todo el archivo y no mira ni la base ni el lock ausente
def decide(dockerfile: str, lock_hash: str | None) -> str:
    if lock_hash is None:
        return "CONTINUE"
    ok = es_digest(lock_hash) and "gcc" not in dockerfile
    return "CONTINUE" if ok else "BLOCK_UNPINNED_BUILD"

BUENO = f"""FROM python:3.12-slim@{DIGEST} AS builder
RUN apt-get update && apt-get install -y gcc
RUN pip wheel --require-hashes -r requirements.lock -w /wheels
FROM python:3.12-slim@{DIGEST} AS runtime
COPY --from=builder /wheels /wheels
USER 10001
"""
UNA_ETAPA = f"""FROM python:3.12-slim@{DIGEST} AS runtime
RUN pip install --require-hashes -r requirements.lock
USER 10001
"""
casos = {
    "bueno": (BUENO, DIGEST),
    "lock_corto": (BUENO, "sha256:abc"),
    "base_con_etiqueta": (BUENO.replace("@" + DIGEST, ""), DIGEST),
    "gcc_al_final": (BUENO + "RUN apt-get update && apt-get install -y gcc", DIGEST),
    "una_etapa": (UNA_ETAPA, DIGEST),
    "sin_lock": (BUENO, None),
    "gcc_y_sin_lock": (BUENO + "RUN apt-get update && apt-get install -y gcc", None),
}
for nombre, (dockerfile, lock_hash) in casos.items():
    print(nombre, decide(dockerfile, lock_hash))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t4-a-e3.py",
          code: `import re

DIGEST = "sha256:" + "3f" * 32

def es_digest(texto: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", texto) is not None

def dockerfile_ok(dockerfile: str) -> bool:
    bases = [x.split()[1] for x in dockerfile.splitlines() if x.startswith("FROM ")]
    final = dockerfile.split("FROM ")[-1]
    return (
        all(es_digest(base.partition("@")[2]) for base in bases)
        and "COPY --from=builder" in final
        and not {"gcc", "g++"} & set(final.split())
    )

def decide(dockerfile: str, lock_hash: str | None) -> str:
    if not dockerfile_ok(dockerfile):
        return "BLOCK_UNPINNED_BUILD"
    if lock_hash is None:
        return "REGENERATE_LOCK"
    return "CONTINUE" if es_digest(lock_hash) else "BLOCK_UNPINNED_BUILD"

BUENO = f"""FROM python:3.12-slim@{DIGEST} AS builder
RUN apt-get update && apt-get install -y gcc
RUN pip wheel --require-hashes -r requirements.lock -w /wheels
FROM python:3.12-slim@{DIGEST} AS runtime
COPY --from=builder /wheels /wheels
USER 10001
"""
UNA_ETAPA = f"""FROM python:3.12-slim@{DIGEST} AS runtime
RUN pip install --require-hashes -r requirements.lock
USER 10001
"""
casos = {
    "bueno": (BUENO, DIGEST),
    "lock_corto": (BUENO, "sha256:abc"),
    "base_con_etiqueta": (BUENO.replace("@" + DIGEST, ""), DIGEST),
    "gcc_al_final": (BUENO + "RUN apt-get update && apt-get install -y gcc", DIGEST),
    "una_etapa": (UNA_ETAPA, DIGEST),
    "sin_lock": (BUENO, None),
    "gcc_y_sin_lock": (BUENO + "RUN apt-get update && apt-get install -y gcc", None),
}
for nombre, (dockerfile, lock_hash) in casos.items():
    print(nombre, decide(dockerfile, lock_hash))
`,
          output: `bueno CONTINUE
lock_corto BLOCK_UNPINNED_BUILD
base_con_etiqueta BLOCK_UNPINNED_BUILD
gcc_al_final BLOCK_UNPINNED_BUILD
una_etapa BLOCK_UNPINNED_BUILD
sin_lock REGENERATE_LOCK
gcc_y_sin_lock BLOCK_UNPINNED_BUILD`,
        },
      },
      {
        id: "S43-T4-B-E1",
        subtopicId: "S43-T4-B",
        kind: "guided",
        title: "Scan limpio y límites > 0",
        preamble:
          "- **Contexto:** ocho imágenes de `CASO-TRU-043-4B` esperan despliegue. El control actual pone un máximo a la memoria y olvida que 0 significa sin límite.\n- **Meta:** completar `meets_contract` con las CVE, los dos lados de cada límite, la shell y los logs.\n- **Éxito:** solo `limpia` imprime `PASS`.\n- **Límites:** 512 MB y 1.0 CPU están permitidos.",
        instruction:
          "S43-T4-B-E1 · 1. Ejecuta el starter y mira qué imágenes sin límite pasan.\n2. Exige cero CVE críticas.\n3. Exige memoria mayor que 0 y hasta 512 MB, y CPU mayor que 0 y hasta 1.0; después, sin shell y con logs depurados.\n4. Salida: una línea por caso con `PASS` o `QUARANTINE_IMAGE`.",
        hint: "Python permite escribir `0 < x <= 512`, con los dos lados a la vez.",
        hints: [
          "Python permite escribir `0 < x <= 512`, con los dos lados a la vez.",
          "Son cinco condiciones con `and`. `debug_shell` tiene que ser falso y `logs_redacted`, verdadero.",
        ],
        edgeCases: ["memoria 0", "CPU por encima de 1.0", "logs sin depurar"],
        tests: "Ocho casos de `CASO-TRU-043-4B`: un `PASS` y siete `QUARANTINE_IMAGE`, cada uno por una regla o un lado del rango.",
        feedback:
          "`memoria_cero` pasaba porque 0 es menor que 512: el número más pequeño es el permiso más grande. Las otras reglas no se compensan entre sí, así que una imagen sin CVE también se aparta.",
        retrospective:
          "Un límite se entiende leyendo qué significa cada extremo en la herramienta real. Pregunta: ¿qué les pasa a los demás contenedores si uno no tiene tope de memoria? En E2 hay imágenes que nadie escaneó.",
        starterCode: {
          language: 'python',
          title: "s43-t4-b-e1.py",
          code: `# CASO-TRU-043-4B · escaneo, límites, shell y logs (sintético)
base = {
    "case_id": "CASO-TRU-043-4B", "critical_cves": 0,
    "memory_limit_mb": 512, "cpu_limit": 1.0,
    "debug_shell": False, "logs_redacted": True,
}
casos = {
    "limpia": base,
    "una_cve": {**base, "critical_cves": 1},
    "memoria_cero": {**base, "memory_limit_mb": 0},
    "memoria_de_mas": {**base, "memory_limit_mb": 1024},
    "cpu_cero": {**base, "cpu_limit": 0.0},
    "cpu_de_mas": {**base, "cpu_limit": 2.0},
    "shell_abierta": {**base, "debug_shell": True},
    "logs_crudos": {**base, "logs_redacted": False},
}
for nombre, record in casos.items():
    # DEFECT: pone un máximo y olvida el mínimo; no mira la CPU ni los logs
    meets_contract = record["memory_limit_mb"] <= 512 and not record["debug_shell"]
    status = "PASS" if meets_contract else "QUARANTINE_IMAGE"
    print("S43-T4-B", nombre, status)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t4-b-e1.py",
          code: `base = {
    "case_id": "CASO-TRU-043-4B", "critical_cves": 0,
    "memory_limit_mb": 512, "cpu_limit": 1.0,
    "debug_shell": False, "logs_redacted": True,
}
casos = {
    "limpia": base,
    "una_cve": {**base, "critical_cves": 1},
    "memoria_cero": {**base, "memory_limit_mb": 0},
    "memoria_de_mas": {**base, "memory_limit_mb": 1024},
    "cpu_cero": {**base, "cpu_limit": 0.0},
    "cpu_de_mas": {**base, "cpu_limit": 2.0},
    "shell_abierta": {**base, "debug_shell": True},
    "logs_crudos": {**base, "logs_redacted": False},
}
for nombre, record in casos.items():
    meets_contract = (
        record["critical_cves"] == 0
        and 0 < record["memory_limit_mb"] <= 512
        and 0 < record["cpu_limit"] <= 1.0
        and not record["debug_shell"]
        and record["logs_redacted"]
    )
    status = "PASS" if meets_contract else "QUARANTINE_IMAGE"
    print("S43-T4-B", nombre, status)
`,
          output: `S43-T4-B limpia PASS
S43-T4-B una_cve QUARANTINE_IMAGE
S43-T4-B memoria_cero QUARANTINE_IMAGE
S43-T4-B memoria_de_mas QUARANTINE_IMAGE
S43-T4-B cpu_cero QUARANTINE_IMAGE
S43-T4-B cpu_de_mas QUARANTINE_IMAGE
S43-T4-B shell_abierta QUARANTINE_IMAGE
S43-T4-B logs_crudos QUARANTINE_IMAGE`,
        },
      },
      {
        id: "S43-T4-B-E2",
        subtopicId: "S43-T4-B",
        kind: "independent",
        title: "Tres rutas de scan y límites",
        preamble:
          "- **Contexto:** un escaneo con 0 CVE y una imagen sin escanear llegan al mismo formulario. El revisor actual los trata igual y despliega las dos.\n- **Meta:** que `assess` devuelva `PASS`, `QUARANTINE_IMAGE` o `MISSING:` con el campo que falta.\n- **Éxito:** `sin_escaneo` y `escaneo_vacio` devuelven `MISSING:critical_cves`.\n- **Límites:** no escribas `critical_cves: 0` para completar la ficha.",
        instruction:
          "S43-T4-B-E2 · 1. Ejecuta el starter y busca las imágenes sin escanear que aprueba.\n2. Cuenta como hueco cualquier campo ausente o en `None`, también el de las CVE.\n3. Con la ficha completa, aplica las cinco condiciones de E1.\n4. Salida: una línea por caso.",
        hint: "`record.get(\"critical_cves\", 0)` responde 0 cuando nadie escaneó.",
        hints: [
          "`record.get(\"critical_cves\", 0)` responde 0 cuando nadie escaneó.",
          "Quita el valor por defecto y compara con `is None`. Un `False` en `logs_redacted` es una respuesta, y mala.",
        ],
        edgeCases: ["CVE en `None`", "límite 0 medido", "logs sin revisar"],
        tests: "Nueve casos: un `PASS`, cinco `QUARANTINE_IMAGE` y tres `MISSING:`.",
        feedback:
          "`logs_crudos` y `logs_sin_revisar` acaban sin desplegarse y piden trabajos distintos: depurar los logs o ir a mirarlos. Los dos casos sin escaneo pasaban por el mismo valor por defecto.",
        retrospective:
          "Cero hallazgos solo dice algo si alguien buscó. Pregunta: ¿qué fecha pedirías junto al número de CVE? En E3 lees el informe del escáner como texto.",
        starterCode: {
          language: 'python',
          title: "s43-t4-b-e2.py",
          code: `# CASO-TRU-043-4B · clasificar imágenes (sintético)
# DEFECT: sin escaneo supone cero CVE, y al resto de la ficha no le exige nada
def assess(record: dict) -> str:
    required = {"case_id", "critical_cves", "memory_limit_mb", "cpu_limit", "debug_shell", "logs_redacted"}
    missing = sorted(required - record.keys() - {"critical_cves"})
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = not record.get("critical_cves", 0) and record["memory_limit_mb"] <= 512
    return "PASS" if ok else "QUARANTINE_IMAGE"

base = {
    "case_id": "CASO-TRU-043-4B", "critical_cves": 0,
    "memory_limit_mb": 512, "cpu_limit": 1.0,
    "debug_shell": False, "logs_redacted": True,
}
casos = {
    "limpia": base,
    "una_cve": {**base, "critical_cves": 1},
    "memoria_cero": {**base, "memory_limit_mb": 0},
    "cpu_cero": {**base, "cpu_limit": 0.0},
    "shell_abierta": {**base, "debug_shell": True},
    "logs_crudos": {**base, "logs_redacted": False},
    "sin_escaneo": {k: v for k, v in base.items() if k != "critical_cves"},
    "escaneo_vacio": {**base, "critical_cves": None},
    "logs_sin_revisar": {k: v for k, v in base.items() if k != "logs_redacted"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t4-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "critical_cves", "memory_limit_mb", "cpu_limit", "debug_shell", "logs_redacted"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        record["critical_cves"] == 0
        and 0 < record["memory_limit_mb"] <= 512
        and 0 < record["cpu_limit"] <= 1.0
        and not record["debug_shell"]
        and record["logs_redacted"]
    )
    return "PASS" if ok else "QUARANTINE_IMAGE"

base = {
    "case_id": "CASO-TRU-043-4B", "critical_cves": 0,
    "memory_limit_mb": 512, "cpu_limit": 1.0,
    "debug_shell": False, "logs_redacted": True,
}
casos = {
    "limpia": base,
    "una_cve": {**base, "critical_cves": 1},
    "memoria_cero": {**base, "memory_limit_mb": 0},
    "cpu_cero": {**base, "cpu_limit": 0.0},
    "shell_abierta": {**base, "debug_shell": True},
    "logs_crudos": {**base, "logs_redacted": False},
    "sin_escaneo": {k: v for k, v in base.items() if k != "critical_cves"},
    "escaneo_vacio": {**base, "critical_cves": None},
    "logs_sin_revisar": {k: v for k, v in base.items() if k != "logs_redacted"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `limpia PASS
una_cve QUARANTINE_IMAGE
memoria_cero QUARANTINE_IMAGE
cpu_cero QUARANTINE_IMAGE
shell_abierta QUARANTINE_IMAGE
logs_crudos QUARANTINE_IMAGE
sin_escaneo MISSING:critical_cves
escaneo_vacio MISSING:critical_cves
logs_sin_revisar MISSING:logs_redacted`,
        },
      },
      {
        id: "S43-T4-B-E3",
        subtopicId: "S43-T4-B",
        kind: "transfer",
        title: "Auditar reporte de scan y límites",
        preamble:
          "- **Contexto:** en S44, un proceso automático leerá este informe antes de desplegar. El revisor actual busca `critical: 3`, el valor que vio en el último incidente.\n- **Meta:** que `decide` lea los números y devuelva `CONTINUE`, `QUARANTINE_IMAGE` o `TRIAGE_SCAN_FINDING`.\n- **Éxito:** `una_cve` se aparta, `cve_ilegible` se investiga y `memoria_cero_sin_cve` se aparta.\n- **Límites:** un fallo probado se informa antes que un dato que falta.",
        instruction:
          "S43-T4-B-E3 · 1. Ejecuta el starter y mira qué pasa con una sola CVE.\n2. Lee las líneas `campo: valor` y convierte los números; un valor que no se puede convertir cuenta como ausente.\n3. Aparta la imagen si algún campo presente incumple su regla. Si no hay fallos y falta alguno, devuelve `TRIAGE_SCAN_FINDING`.\n4. Salida: una decisión por caso.",
        hint: "Buscar un texto exacto acierta con un solo valor; convertir a número permite comparar.",
        hints: [
          "Buscar un texto exacto acierta con un solo valor; convertir a número permite comparar.",
          "`float(\"n/a\")` lanza `ValueError`: captúralo y devuelve `None`. Prepara un diccionario con una regla por campo y recórrelo dos veces, primero para los fallos y después para los huecos.",
        ],
        edgeCases: ["número ilegible", "línea de CVE ausente", "límite 0 en un informe incompleto"],
        tests: "Diez casos: un `CONTINUE`, seis `QUARANTINE_IMAGE` y tres `TRIAGE_SCAN_FINDING`.",
        feedback:
          "`n/a` no es 0 ni es 1, y convertirlo en cualquiera de los dos inventaría un resultado. `memoria_cero_sin_cve` se aparta sin esperar al escaneo, porque el límite ya incumple su regla.",
        retrospective:
          "Un revisor que lee números sirve para el próximo incidente y no solo para el último. Pregunta: ¿qué harías si el informe es de hace un mes? En el proyecto entregas un informe con este formato.",
        starterCode: {
          language: 'python',
          title: "s43-t4-b-e3.py",
          code: `# CASO-TRU-043-4B · leer el informe del escáner (sintético)
# DEFECT: busca el valor del último incidente y aprueba un informe ausente
def decide(informe: str | None) -> str:
    if informe is None:
        return "CONTINUE"
    malo = "critical: 3" in informe or "debug_shell: true" in informe
    return "QUARANTINE_IMAGE" if malo else "CONTINUE"

BUENO = """critical: 0
memory_limit_mb: 512
cpu_limit: 1.0
debug_shell: false
logs_redacted: true"""
casos = {
    "bueno": BUENO,
    "una_cve": BUENO.replace("critical: 0", "critical: 1"),
    "memoria_cero": BUENO.replace("512", "0"),
    "cpu_cero": BUENO.replace("1.0", "0"),
    "shell_abierta": BUENO.replace("debug_shell: false", "debug_shell: true"),
    "logs_crudos": BUENO.replace("logs_redacted: true", "logs_redacted: false"),
    "sin_linea_de_cve": BUENO[BUENO.index("memory"):],
    "cve_ilegible": BUENO.replace("critical: 0", "critical: n/a"),
    "memoria_cero_sin_cve": "memory_limit_mb: 0",
    "ausente": None,
}
for nombre, informe in casos.items():
    print(nombre, decide(informe))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s43-t4-b-e3.py",
          code: `REGLAS = {  # campo: condición que debe cumplir su valor
    "critical": lambda v: v == 0,
    "memory_limit_mb": lambda v: 0 < v <= 512,
    "cpu_limit": lambda v: 0 < v <= 1.0,
    "debug_shell": lambda v: v is False,
    "logs_redacted": lambda v: v is True,
}

def convertir(texto: str) -> float | bool | None:
    if texto in ("true", "false"):
        return texto == "true"
    try:
        return float(texto)
    except ValueError:
        return None  # ilegible cuenta como ausente

def decide(informe: str | None) -> str:
    if informe is None:
        return "TRIAGE_SCAN_FINDING"
    valores = {}
    for linea in informe.splitlines():
        campo, _, texto = linea.partition(": ")
        valores[campo] = convertir(texto)
    presentes = {c: valores[c] for c in REGLAS if valores.get(c) is not None}
    if any(not REGLAS[c](valor) for c, valor in presentes.items()):
        return "QUARANTINE_IMAGE"
    return "CONTINUE" if len(presentes) == len(REGLAS) else "TRIAGE_SCAN_FINDING"

BUENO = """critical: 0
memory_limit_mb: 512
cpu_limit: 1.0
debug_shell: false
logs_redacted: true"""
casos = {
    "bueno": BUENO,
    "una_cve": BUENO.replace("critical: 0", "critical: 1"),
    "memoria_cero": BUENO.replace("512", "0"),
    "cpu_cero": BUENO.replace("1.0", "0"),
    "shell_abierta": BUENO.replace("debug_shell: false", "debug_shell: true"),
    "logs_crudos": BUENO.replace("logs_redacted: true", "logs_redacted: false"),
    "sin_linea_de_cve": BUENO[BUENO.index("memory"):],
    "cve_ilegible": BUENO.replace("critical: 0", "critical: n/a"),
    "memoria_cero_sin_cve": "memory_limit_mb: 0",
    "ausente": None,
}
for nombre, informe in casos.items():
    print(nombre, decide(informe))
`,
          output: `bueno CONTINUE
una_cve QUARANTINE_IMAGE
memoria_cero QUARANTINE_IMAGE
cpu_cero QUARANTINE_IMAGE
shell_abierta QUARANTINE_IMAGE
logs_crudos QUARANTINE_IMAGE
sin_linea_de_cve TRIAGE_SCAN_FINDING
cve_ilegible TRIAGE_SCAN_FINDING
memoria_cero_sin_cve QUARANTINE_IMAGE
ausente TRIAGE_SCAN_FINDING`,
        },
      },
    ],
  },
  youDo: {
    title: "[FINAL] Contenedores y reproducibilidad operativa · CP-N4-A (cierre)",
    context: "Cierra la Plataforma de Servicio Python Gobernada: API, worker, base y caché de una organización ficticia en Trujillo. Entregas seis archivos: el Dockerfile, el lock, `compose.yaml`, un runbook, el registro de tus ensayos y el informe del escáner. El programa `revisar_servicio` los lee y contesta `READY`, `BLOCKED` si algún archivo incumple una regla, o `REVIEW` si falta una evidencia. Empieza en `BLOCKED` porque los borradores tienen fallos a propósito.",
    objectives: [
      "Escribir los archivos que permiten levantar el servicio con un comando en una máquina limpia.",
      "Lograr `READY` porque el build se repite, el usuario no es root, hay límites de recursos y el apagado no pierde trabajo.",
      "Demostrar que el revisor se detiene ante una regla rota (`BLOCKED`) y ante una evidencia que falta (`REVIEW`).",
      "Entregar un ensayo de apagado y otro de restauración que otra persona pueda repetir, sin datos personales ni secretos reales.",
    ],
    requirements: [
      "Usa solo datos sintéticos identificados con `CASO-TRU-043`.",
      "Escribe un `Dockerfile` de dos etapas con la base fijada por digest, el lock copiado antes de instalar, el código al final y `USER` con UID de 1000 o más.",
      "Genera `requirements.lock` con versión exacta y hash para cada paquete.",
      "Escribe `compose.yaml` con API, worker, base y caché; redes `front` y `back`; `healthcheck` en API y base; volumen para la base y límites de memoria y CPU en los cuatro servicios.",
      "Entrega los secretos con archivos montados y variables `_FILE`. Ningún valor secreto aparece en la imagen ni en el repositorio.",
      "Completa `runbook.md` con la compatibilidad de la migración, la lista de efímeros, el resultado del ensayo de restauración y los pasos para volver a la versión anterior.",
      "Registra en `ensayo.txt` las sondas con la base arriba y caída, el apagado con SIGTERM y la huella de dependencias de dos builds. Copia en `escaneo.txt` el número de CVE críticas.",
      "Automatiza tres casos del revisor: uno normal (`READY`), uno con una regla rota (`BLOCKED`) y uno sin evidencia (`REVIEW`).",
      "Escribe en el README los comandos, la salida esperada, el riesgo que queda, quién responde por él y las limitaciones conocidas.",
    ],
    starterCode: `import re
from pathlib import Path

CASE_ID = "CASO-TRU-043"
# Si el archivo ya existe en esta carpeta, el revisor lo lee; si no, usa el borrador.
# Los borradores tienen fallos a propósito: la lista de motivos es tu plan de trabajo.
BORRADORES = {
    "Dockerfile": """FROM python:3.12-slim
COPY src/ ./src/
RUN pip install fastapi
""",
    "requirements.lock": "",
    "compose.yaml": """services:
  api:
    networks: [front, back]
  db:
    networks: [front, back]
""",
    "runbook.md": """old_code_compatible: yes
ephemeral: tmp, cache
backup_restore_drill: SKIPPED
""",
    # Una línea por prueba. Formato: campo=valor separados por espacios
    #   build=1 deps_digest=...                    (y otra línea con build=2)
    #   probe=/readyz db_ok=true status=200        (y otra con la base caída)
    #   probe=/healthz db_ok=false status=200
    #   signal=SIGTERM lost=0 grace_seconds=30
    "ensayo.txt": "",
    "escaneo.txt": "",      # critical: 0
}
SENSIBLES = {"SECRET", "PASSWORD", "TOKEN", "KEY"}
REQUIRED = {"api", "worker", "db", "cache"}
# Códigos que piden una evidencia; los demás señalan una regla rota
PENDIENTES = {"REGENERATE_LOCK", "DIAGNOSE_HEALTH_SIGNAL", "RUN_RESTORE_DRILL",
              "TRIAGE_SCAN_FINDING", "INSPECT_CACHE_INVALIDATION"}

def cargar(carpeta: Path = Path(".")) -> dict[str, str]:
    archivos = {}
    for nombre, borrador in BORRADORES.items():
        ruta = carpeta / nombre
        archivos[nombre] = ruta.read_text(encoding="utf-8") if ruta.exists() else borrador
    return archivos

def incumplidas(reglas: list[tuple[bool, str]]) -> list[str]:
    return [motivo for cumple, motivo in reglas if not cumple]

def es_digest(texto: str) -> bool:
    return re.fullmatch(r"sha256:[0-9a-f]{64}", texto) is not None

def hornea(instruccion: str) -> bool:  # T2-A
    orden, _, resto = instruccion.partition(" ")
    if orden == "COPY":
        return ".env" in resto.split()
    nombre = resto.partition("=")[0]
    return orden in ("ENV", "ARG") and bool(SENSIBLES & set(nombre.split("_"))) and not nombre.endswith("_FILE")

def revisar_dockerfile(texto: str) -> list[str]:  # T1-A, T1-B, T2-A y T4-A
    lineas = [linea.strip() for linea in texto.splitlines()]
    final = texto.split("FROM ")[-1]
    uid = 0
    for linea in final.splitlines():
        if linea.startswith("USER "):
            usuario = linea.split()[1].partition(":")[0]
            uid = int(usuario) if usuario.isdigit() else 0
    pasos = [next((i for i, linea in enumerate(lineas) if linea.startswith(inicio)), None)
             for inicio in ("COPY requirements.lock", "RUN pip", "COPY src/")]
    bases = [linea.split()[1] for linea in lineas if linea.startswith("FROM ")]
    return incumplidas([
        (None not in pasos and pasos == sorted(pasos), "REORDER_DOCKERFILE: lock, instalación, código"),
        (bool(bases) and all(es_digest(b.partition("@")[2]) for b in bases), "BLOCK_UNPINNED_BUILD: base sin digest"),
        ("COPY --from=builder" in final, "BLOCK_UNPINNED_BUILD: falta la etapa builder"),
        (not {"gcc", "g++"} & set(final.split()), "BLOCK_UNPINNED_BUILD: compilador en la imagen final"),
        (uid >= 1000, f"REBUILD_NONROOT: uid {uid}"),
        (not any(hornea(linea) for linea in lineas), "REMOVE_BAKED_SECRET: secreto en la imagen"),
    ])

def revisar_lock(texto: str) -> list[str]:  # T4-A
    # pip-compile parte cada paquete en varias líneas que terminan en barra invertida
    unido = texto.replace(chr(92) + "\\n", " ").splitlines()
    lineas = [linea for linea in unido if linea.strip() and not linea.strip().startswith("#")]
    if not lineas:
        return ["REGENERATE_LOCK: lock vacío"]
    completo = all("==" in x and "--hash=" in x and all(es_digest(h.strip()) for h in x.split("--hash=")[1:])
                   for x in lineas)
    return incumplidas([(completo, "BLOCK_UNPINNED_BUILD: línea sin versión o sin hash")])

def bloques(compose: str) -> dict[str, dict[str, str]]:
    # {"db": {"networks": "[back]", ...}}: escribe las redes y los volúmenes en una sola línea
    salida, seccion, servicio = {}, "", ""
    for linea in compose.splitlines():
        campo, _, valor = linea.split(" #")[0].strip().partition(":")
        if not campo or campo.startswith("#"):
            continue
        if not linea.startswith(" "):
            seccion = campo
        elif seccion == "services" and linea[2] != " ":
            servicio = campo
            salida[servicio] = {}
        elif seccion == "services":
            salida[servicio].setdefault(campo, valor.strip())
    return salida

def con_limites(servicio: dict[str, str]) -> bool:  # T4-B
    memoria = re.fullmatch(r"([0-9]+)m", servicio.get("mem_limit", ""))
    cpus = re.fullmatch(r"[0-9]+([.][0-9]+)?", servicio.get("cpus", ""))
    return bool(memoria and cpus) and 0 < int(memoria[1]) <= 512 and 0 < float(cpus[0]) <= 1.0

def revisar_compose(texto: str) -> list[str]:  # T2-A, T3-A y T4-B
    servicios = bloques(texto)
    api, db = servicios.get("api", {}), servicios.get("db", {})
    intentos = api.get("DB_MAX_ATTEMPTS", "").strip('"')
    return incumplidas([
        (REQUIRED <= servicios.keys(), f"STOP_UNHEALTHY_STACK: faltan {sorted(REQUIRED - servicios.keys())}"),
        (intentos.isdigit() and int(intentos) > 1, "STOP_UNHEALTHY_STACK: la API no reintenta"),
        ("healthcheck" in api and "healthcheck" in db, "STOP_UNHEALTHY_STACK: API o base sin healthcheck"),
        ("front" not in db.get("networks", "front"), "DRAIN_AND_ISOLATE: la base está en front"),
        ("volumes" in db, "CLASSIFY_VOLUME: la base no tiene volumen"),
        (all(con_limites(s) for s in servicios.values()), "QUARANTINE_IMAGE: servicio sin límites"),
    ])

def revisar_runbook(texto: str) -> list[str]:  # T3-B
    campos = dict(linea.split(": ", 1) for linea in texto.splitlines() if ": " in linea)
    ensayo = campos.get("backup_restore_drill")
    motivos = incumplidas([
        (campos.get("old_code_compatible") == "yes", "ROLL_BACK_MIGRATION: rompe la versión vieja"),
        ("db" not in campos.get("ephemeral", "").split(", "), "ROLL_BACK_MIGRATION: la base es efímera"),
        (ensayo != "FAIL", "ROLL_BACK_MIGRATION: la restauración falló"),
    ])
    return motivos if ensayo in ("PASS", "FAIL") else motivos + ["RUN_RESTORE_DRILL: ensayo sin hacer"]

def revisar_ensayo(texto: str) -> list[str]:  # T1-A y T2-B
    lineas = [dict(p.split("=", 1) for p in linea.split()) for linea in texto.splitlines() if linea.strip()]
    huellas = [linea["deps_digest"] for linea in lineas if "build" in linea]
    motivos = [] if len(huellas) >= 2 else ["INSPECT_CACHE_INVALIDATION: faltan dos builds"]
    if len(set(huellas)) > 1:
        motivos.append("BLOCK_UNPINNED_BUILD: dos builds con dependencias distintas")
    esperado = {("/readyz", "true"): "200", ("/readyz", "false"): "503", ("/healthz", "false"): "200"}
    sondas = {(x["probe"], x["db_ok"]): x["status"] for x in lineas if "probe" in x}
    for prueba, status in esperado.items():
        if prueba not in sondas:
            motivos.append(f"DIAGNOSE_HEALTH_SIGNAL: falta {prueba[0]} con db_ok={prueba[1]}")
        elif sondas[prueba] != status:
            motivos.append(f"DRAIN_AND_ISOLATE: {prueba[0]} contestó {sondas[prueba]}")
    apagados = [linea for linea in lineas if linea.get("signal") == "SIGTERM"]
    if not apagados:
        motivos.append("DIAGNOSE_HEALTH_SIGNAL: falta el ensayo de SIGTERM")
    if any(int(x["lost"]) > 0 or int(x["grace_seconds"]) < 20 for x in apagados):
        motivos.append("DRAIN_AND_ISOLATE: el apagado pierde trabajo")
    return motivos

def revisar_escaneo(texto: str) -> list[str]:  # T4-B
    criticas = texto.partition("critical: ")[2].split()[:1]
    if not criticas or not criticas[0].isdigit():
        return ["TRIAGE_SCAN_FINDING: no hay escaneo"]
    return incumplidas([(criticas[0] == "0", f"QUARANTINE_IMAGE: {criticas[0]} CVE críticas")])

REVISORES = {
    "Dockerfile": revisar_dockerfile, "requirements.lock": revisar_lock,
    "compose.yaml": revisar_compose, "runbook.md": revisar_runbook,
    "ensayo.txt": revisar_ensayo, "escaneo.txt": revisar_escaneo,
}

def revisar_servicio(archivos: dict[str, str]) -> tuple[str, list[str]]:
    motivos = [m for nombre, revisar in REVISORES.items() for m in revisar(archivos[nombre])]
    if any(m.partition(":")[0] not in PENDIENTES for m in motivos):
        return "BLOCKED", motivos
    return ("REVIEW", motivos) if motivos else ("READY", [])

estado, motivos = revisar_servicio(cargar())
print(CASE_ID, estado, len(motivos))
for motivo in motivos:
    print("-", motivo)

# Caso que rompe una regla: ya viene escrito. El borrador corre como root.
assert "REBUILD_NONROOT: uid 0" in revisar_servicio(BORRADORES)[1], "el borrador corre como root"
# Pendiente, caso normal: con tus seis archivos, comprueba que el estado es READY.
# Pendiente, caso sin evidencia: copia tus archivos, vacía "escaneo.txt"
#   y comprueba con assert que el estado es REVIEW.
`,
    portfolioNote:
      "Con esto cierras CP-N4-A, el proyecto integrador «Plataforma de Servicio Python Gobernada» que empezaste en S40. El revisor te dice qué falta en cada archivo; llega a READY corrigiendo los archivos, sin quitar reglas. READY prueba que los textos cumplen el contrato. Que el servicio arranca lo demuestra `docker compose up --build --wait` en una carpeta recién clonada, y esa salida también va en el README.",
    rubric: [
      { criterion: "Imagen: dos etapas, base por digest, lock con hashes, orden de capas correcto y usuario sin privilegios", weight: "25%" },
      { criterion: "Pruebas: los casos READY, BLOCKED y REVIEW se ejecutan y cada uno muestra sus motivos", weight: "20%" },
      { criterion: "Seguridad: ningún secreto en la imagen ni en el repo, base aislada en back y escaneo sin CVE críticas", weight: "15%" },
      { criterion: "Reproducibilidad: el README trae los comandos y su salida, y dos builds dan la misma huella de dependencias", weight: "15%" },
      { criterion: "Operación: sondas probadas con la base caída, apagado sin pérdidas y restauración ensayada", weight: "15%" },
      { criterion: "Límites del trabajo: riesgo que queda, responsable y decisiones explicadas con su costo", weight: "10%" },
    ],
    retrospective:
      "Antes de dar por terminado el servicio, responde tres preguntas. (1) ¿Qué imprime el revisor si añades `USER root` al final del Dockerfile, y qué imprime si vacías `escaneo.txt`? (2) ¿Qué cambiarías si los secretos fueran reales, sobre todo en quién puede leer la carpeta `secrets/`? (3) ¿Qué frase del README explica en 30 segundos una mejora medible, como un build que pasa de 94 a 2 segundos tras un commit de código? Anota también un límite: Compose en una sola máquina no demuestra que el servicio soporte más tráfico.",
  },
  selfCheck: {
    questions: [
      {
        question: "¿Qué evidencia demuestra que el orden de capas de la API en CASO-TRU-043 aprovecha el caché?",
        options: [
          "un build que termina sin errores en la máquina de quien escribió el Dockerfile",
          "un Dockerfile que contiene las líneas `COPY requirements.lock` y `RUN pip install`, en cualquier orden",
          "un commit que solo toca `src/` rehace una capa, y dos builds con el mismo lock dan la misma huella",
          "un segundo build más rápido que el primero, aunque nadie haya cambiado ningún archivo entre los dos",
        ],
        correctIndex: 2,
        explanation: "Hay que medir un commit de código y comparar la huella de dependencias. Un build sin errores no dice qué se reutilizó, y que existan las dos líneas no asegura el orden. Un segundo build sin cambios siempre es rápido: no prueba qué pasa cuando cambia el código.",
      },
      {
        question: "La base de datos cae durante un minuto. ¿Qué deben contestar las sondas de una API que sigue viva?",
        options: [
          "readiness 503 y liveness 200, para esperar sin tráfico y sin reinicios",
          "readiness 503 y liveness 503, para que el orquestador reinicie la API cuanto antes",
          "readiness 200 y liveness 200, para que los clientes no noten la caída de la base",
          "readiness 200 y liveness 503, para que el tráfico siga mientras se reinicia el proceso",
        ],
        correctIndex: 0,
        explanation: "Readiness dice que la API no puede atender ahora y liveness, que el proceso está bien. Con liveness en 503, el orquestador reinicia una API sana una y otra vez. Con readiness en 200, los clientes reciben errores de una API que no llega a su base.",
      },
      {
        question: "¿Qué resultado permite cerrar CP-N4-A, la Plataforma de Servicio Python Gobernada?",
        options: [
          "los seis archivos existen en el repositorio y cada uno tiene su responsable",
          "el servicio se levanta en una máquina limpia, sin root, con límites y sin perder trabajo al apagarse",
          "el README describe cómo se construye la imagen y qué decisiones de seguridad tomó el equipo",
          "la imagen usa la última versión de cada paquete y se reconstruye automáticamente todas las noches",
        ],
        correctIndex: 1,
        explanation: "El cierre se demuestra ejecutando el servicio en una máquina limpia. Que los archivos existan o que el README los describa no prueba que funcionen. Instalar siempre la última versión es lo contrario de un build que se repite.",
      },
      {
        question: "¿Cómo recibe su contraseña la API de CASO-TRU-043 sin dejarla en la imagen?",
        options: [
          "con `COPY .env` durante el build y un `RUN rm .env` en el paso siguiente",
          "con `ENV DB_PASSWORD=...` en una imagen que se guarda en un registro privado",
          "con un argumento del build (`ARG`), que solo existe mientras se construye la imagen",
          "con un archivo montado al arrancar, cuya ruta llega en `DB_PASSWORD_FILE`",
        ],
        correctIndex: 3,
        explanation: "La imagen guarda solo la ruta y el valor llega al arrancar. El archivo borrado sigue en la capa que lo copió. `ENV` se lee con `docker image inspect` en cualquier registro, y el valor de un `ARG` usado en el build aparece en `docker history`.",
      },
      {
        question: "Un Dockerfile copia todo el proyecto y después instala las dependencias. ¿Qué pasa con cada commit de código?",
        options: [
          "Docker detecta que el lock no cambió y reutiliza la instalación guardada del build anterior",
          "las dependencias se instalan en sus últimas versiones, aunque el lock diga otra cosa",
          "la capa del código se rehace, y la instalación también porque viene después",
          "la imagen final incluye dos copias del código, una por cada capa que lo contiene",
        ],
        correctIndex: 2,
        explanation: "Cada capa depende de la anterior, así que un cambio en el código obliga a repetir la instalación. Docker no mira dentro del lock para salvar ese paso. Las versiones siguen saliendo del lock, y el código se copia una sola vez.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "Dockerfile reference",
        url: "https://docs.docker.com/reference/dockerfile/",
        note: "Cada instrucción del Dockerfile, con sus opciones",
      },
      {
        label: "Docker multi-stage builds",
        url: "https://docs.docker.com/build/building/multi-stage/",
        note: "Etapas builder y runtime",
      },
      {
        label: "Docker best practices",
        url: "https://docs.docker.com/build/building/best-practices/",
        note: "Caché, usuario sin privilegios y tamaño",
      },
      {
        label: "Docker Compose Specification",
        url: "https://docs.docker.com/compose/compose-file/",
        note: "Servicios, redes, chequeos de salud y volúmenes",
      },
      {
        label: "OCI Image Specification",
        url: "https://github.com/opencontainers/image-spec",
        note: "Formato y contenido de imágenes",
      },
      {
        label: "OWASP Docker Security Cheat Sheet",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html",
        note: "Cómo reducir los permisos de un contenedor",
      },
      {
        label: "NIST SP 800-190 App Container Security",
        url: "https://csrc.nist.gov/publications/detail/sp/800-190/final",
        note: "Amenazas y controles de contenedores",
      },
      {
        label: "Twelve-Factor App",
        url: "https://12factor.net/",
        note: "Config, logs y procesos desechables",
      },
      {
        label: "Trivy (image scanning)",
        url: "https://github.com/aquasecurity/trivy",
        note: "Escaneo de CVE en imágenes",
      },
      {
        label: "Python signal handling",
        url: "https://docs.python.org/3/library/signal.html",
        note: "Manejar SIGTERM desde Python",
      },
    ],
    books: [
      { label: "Container Security (Rice)", note: "Permisos, aislamiento y origen de las imágenes" },
      { label: "Site Reliability Engineering", note: "Health, capacity y cambio seguro" },
    ],
    courses: [
      { label: "Coursera Docker courses", url: "https://www.coursera.org/courses?query=docker", note: "Contenedores y orquestación intro" },
      { label: "MIT 6.100L", url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/", note: "Contratos verificables" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python/", note: "Tests y proyectos reproducibles" },
      { label: "Py4E", url: "https://www.py4e.com", note: "Stdlib primero, práctica incremental" },
      { label: "Kubernetes: sondas de contenedor", url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#container-probes", note: "Qué hace el orquestador con cada sonda" },
    ],
  },
}
