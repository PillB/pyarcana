/**
 * S41 — APIs con FastAPI y contratos HTTP
 *
 * The filename and the exported id ("llm-finetuning") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section41: CourseSection = {
  id: "llm-finetuning",
  index: 41,
  title: "APIs con FastAPI y contratos HTTP",
  shortTitle: "API FastAPI",
  tagline: "API versionada que crea jobs (trabajos en cola) y consulta sus resultados y evidencia, sin exponer datos personales ni claves internas",
  estimatedHours: 9,
  level: "Producción gobernada",
  phase: 3,
  icon: "Server",
  accentColor: "bg-gradient-to-br from-amber-500 to-red-600",
  jobRelevance:
    "En equipos de plataforma y producto, un servicio solo es útil si otro equipo puede llamarlo sin preguntarte cómo funciona. Una API (la interfaz con la que un programa pide algo a otro) lo consigue con un contrato HTTP: qué se puede pedir, qué código responde y qué campos no salen nunca. Aquí modelas ese contrato en Python y lo relacionas con FastAPI, un framework para escribir APIs web. Practicas lo que falla en producción: el reintento que crea dos veces el mismo pedido, el error que filtra PII (información personal identificable) y el cambio que rompe a un cliente antiguo. Sobre esta base, S42 añade permisos, esquemas estrictos y privacidad por servicio.",
  learningOutcomes: [
    { text: "Diseñar recursos versionados (`/v1/jobs`) con el método y el código de estado que corresponden a cada resultado (200, 201, 404, 405, 409, 422)" },
    { text: "Evitar efectos duplicados con una Idempotency-Key (la clave que identifica un reintento) y paginar con un cursor que no repite ni salta filas" },
    { text: "Separar la ruta HTTP de las reglas del dominio e inyectar el almacén, para probar el mismo handler (la función que atiende la petición) con datos falsos" },
    { text: "Validar la entrada antes del dominio (422), devolver solo los campos públicos y mantener la documentación OpenAPI (la descripción de la API) igual al comportamiento" },
    { text: "Decidir qué trabajo espera dentro de la petición y cuál sale a otro proceso o a una cola que sobrevive a un reinicio" },
    { text: "Ordenar los tiempos límite de cliente, servicio y base de datos, devolver errores con formato estable y liberar siempre los recursos" },
    { text: "Repartir las pruebas entre unit, contract e integration, y comprobar que un fallo sembrado aparece en el nivel que le toca" },
    { text: "Mantener la lectura de los clientes v1, responder 429 cuando se agota la cuota y dejar trazas sin PII" },
  ],
  theory: [
    {
      heading: "Cuando la frontera deja de ser un diagrama y empieza a responder",
      paragraphs: [
        "En S40 decidiste qué pertenece a cada contexto y quién responde por él, pero una frontera dibujada en un plano no obliga a nadie. En cuanto ese sistema atiende a otro equipo, la frontera viaja por la red y tiene que sostenerse sola, sin que tú estés al lado para explicarla.",
        "Una API es una ventanilla con el reglamento pegado en el vidrio. Quien llega no te conoce: lee qué puede pedir, en qué forma y qué significa cada respuesta. El **recurso** es el sustantivo que atiendes, `/v1/jobs` y no `/crearTrabajo`, y el número que devuelves dice qué ocurrió. **201** significa «lo creé»; **404**, «eso no existe»; **422**, «entendí tu formato, pero los datos no cumplen». Si respondes 400 a todo, el cliente sabe que hay un problema y no sabe cuál.",
        "Hay una promesa más difícil que el formato: no hacer dos veces lo mismo. Supón que tu servidor crea un job, es decir, un trabajo que se registra y se ejecuta después, y la red se corta antes de que llegue la respuesta. El cliente reintentará, porque no tiene forma de saber que ya funcionó. Una **Idempotency-Key** es el recibo que permite reconocer ese reintento y devolver el resultado original. Sin ella, un corte de red puede terminar en dos cobros.",
        "La pregunta que recorre la sección es la de quien consume: **¿qué me promete esta respuesta y qué pasa si la pido otra vez?** El código de estado, la forma del cuerpo y los campos internos que no salen responden a esa pregunta.",
        "Trabajas primero con la biblioteca estándar: diccionarios y funciones que modelan el contrato sin levantar un servidor. A mitad de la sección verás el mismo contrato escrito en FastAPI. El caso es sintético (`CASO-ARE-041`, una oficina ficticia en Arequipa) y no contiene PII real.",
      ],
      callout: {
        type: "info",
        title: "Qué tiene que quedar demostrado",
        content: "Esta sección aporta la API de CP-N4-A, el proyecto integrador «Plataforma de Servicio Python Gobernada» que cierras en S43. Se demuestra con código que corre en tu equipo: un reintento no crea otro job, los errores no llevan PII y un cliente v1 sigue leyendo. Si una comprobación falla, la entrega vuelve a revisión.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia. No hace falta leerlo para seguir la sección: reúne el entregable, el orden de los subtemas y los criterios con que se evalúa.",
        "**Producto incremental.** `POST` y `GET` sobre `/v1/jobs`, con clientes sintéticos e Idempotency-Key. Entregas códigos de estado que corresponden a lo ocurrido, un cuerpo sin campos internos y errores con formato estable. La entrega se devuelve si un reintento duplica efectos, si un error filtra PII o si un cliente v1 deja de leer.",
        "**Orden de los subtemas.** T1 fija recursos, códigos de estado e idempotencia, porque son el vocabulario. T2 pasa a rutas, dependencias y validación. T3 separa el trabajo que espera del que sale de la petición, y da formato a los errores. T4 cierra con pruebas, límite de tasa y trazas.",
        "**Códigos de laboratorio.** `RETURN_CORRECT_HTTP_STATUS`, `THIN_THE_HANDLER` y los demás nombres en mayúsculas que verás en los ejercicios son respuestas de un revisor automático inventado para practicar. Ninguna API los devuelve a sus clientes.",
      ],
      code: {
        language: 'python',
        title: "s41_map_contract.py",
        code: `def revisar_entrega(entrega: dict) -> dict[str, bool]:
    # Cada criterio se calcula con lo que la entrega hizo; nadie marca casillas
    return {
        "idempotent_create": entrega["jobs_tras_reintento"] == 1,
        "no_pii_in_errors": not {"email", "stack"} & set(entrega["campos_del_error"]),
        "read_compat": {"job_id", "status"} <= set(entrega["campos_leidos_v1"]),
    }

borrador = {
    "case": "CASO-ARE-041",
    "jobs_tras_reintento": 2,
    "campos_del_error": ["type", "title", "status", "trace_id"],
    "campos_leidos_v1": ["job_id", "status", "name"],
}
print("case", borrador["case"])
for criterio, cumple in revisar_entrega(borrador).items():
    print(criterio, cumple)
`,
        output: `case CASO-ARE-041
idempotent_create False
no_pii_in_errors True
read_compat True`,
      },
    },
    {
      heading: "Recursos, métodos y status",
      figure: {
        id: "S41-status-codes",
        caption:
          "Cada código responde a una situación distinta. Con un 200 para todo, cada cliente tendría que adivinar el fallo leyendo el cuerpo.",
        alt:
          "Cuatro situaciones y su código de estado: job creado, 201 con Location; falta un campo del cuerpo, 422; el job pedido no existe, 404; misma clave con otro cuerpo, 409.",
      },
      subtopicId: "S41-T1-A",
      paragraphs: [
        "Una petición HTTP combina un **método**, que expresa la intención, y una **ruta**, que nombra el recurso. Escribe la ruta con sustantivos y versión, como `/v1/jobs`, y deja la acción al método: `GET` lee sin cambiar nada y `POST` crea. Una ruta como `/v1/createJob` repite en el nombre lo que el método ya dice.",
        "La respuesta trae un **código de estado** (*status*). **200** acompaña una lectura correcta, y también una colección vacía, porque la lista existe aunque no tenga filas. **201** anuncia que el recurso nuevo ya existe; la cabecera `Location` lleva su dirección, por ejemplo `/v1/jobs/job-1`. **404** dice que la ruta o el ítem no existe, y **405**, que la ruta existe pero no acepta ese método.",
        "Los subtemas siguientes añaden dos códigos: **409**, un choque con lo que el servidor ya guardó (T1-B), y **422**, un cuerpo que no cumple el esquema (T2-B). En cambio, **500** es un fallo del propio servidor, que el cliente no puede arreglar cambiando su petición.",
        "Un job en cola plantea una duda: ¿201 o 202? En esta sección, `POST /v1/jobs` guarda el registro del job antes de responder y el recurso ya se puede consultar. Por eso corresponde **201**, aunque su trabajo siga pendiente (`status: queued`). **202 Accepted** encaja cuando el servicio solo aceptó el pedido y todavía no hay un recurso que mostrar.",
        "El ejemplo usa un cliente que decide qué hacer a partir del número. Con un 200 genérico trata la creación como una lectura; con la matriz de `CASO-ARE-041-1A` distingue los seis casos. El siguiente subtema protege ese mismo `POST` frente a los reintentos.",
      ],
      code: {
        language: 'python',
        title: "resources_methods_status.py",
        code: `RUTAS = {"/v1/jobs": {"GET", "POST"}, "/v1/health": {"GET"}}

def status_for(method: str, resource: str, *, item_exists: bool = True) -> int:
    if resource.startswith("/v1/jobs/"):  # un ítem: /v1/jobs/{id}
        if method != "GET":
            return 405
        return 200 if item_exists else 404
    if resource not in RUTAS:
        return 404  # la ruta no existe
    if method not in RUTAS[resource]:
        return 405  # la ruta existe, el método no
    return 201 if method == "POST" else 200  # colección vacía incluida

def accion_del_cliente(status: int) -> str:
    acciones = {200: "muestra lo leído", 201: "guarda el job nuevo",
                404: "avisa que no existe", 405: "corrige el método"}
    return acciones[status]

# Error: un 200 genérico para el create
print("error: POST /v1/jobs 200", accion_del_cliente(200))

# Corrección: el código sale del método, la ruta y la existencia del ítem
pedidos = [
    ("POST", "/v1/jobs", True),
    ("GET", "/v1/jobs", True),
    ("GET", "/v1/jobs/job-404", False),
    ("DELETE", "/v1/jobs", True),
    ("GET", "/v1/createJob", True),
    ("GET", "/v1/health", True),
]
for method, resource, exists in pedidos:
    status = status_for(method, resource, item_exists=exists)
    print("correccion:", method, resource, status, accion_del_cliente(status))`,
        output: `error: POST /v1/jobs 200 muestra lo leído
correccion: POST /v1/jobs 201 guarda el job nuevo
correccion: GET /v1/jobs 200 muestra lo leído
correccion: GET /v1/jobs/job-404 404 avisa que no existe
correccion: DELETE /v1/jobs 405 corrige el método
correccion: GET /v1/createJob 404 avisa que no existe
correccion: GET /v1/health 200 muestra lo leído`,
      },
      callout: {
        type: "tip",
        title: "Cómo comprobarlo",
        content: "Para S41-T1-A, escribe la matriz como una lista de casos: método, ruta, existencia del ítem y código esperado. Los que más se confunden son tres: el create responde 201, la colección vacía responde 200 y la ruta mal escrita responde 404.",
      },
    },
    {
      heading: "Idempotencia, paginación y versionado",
      subtopicId: "S41-T1-B",
      paragraphs: [
        "El 201 no protege del **reintento**. Si la respuesta se pierde, el cliente repite el `POST` y el servidor crea otro job. Una operación es **idempotente** cuando repetirla deja el mismo resultado que hacerla una vez. `POST` no lo es por sí solo, así que el cliente envía la cabecera **Idempotency-Key**: un valor único por operación, que se repite solo en los reintentos.",
        "El servidor guarda, por cada clave, la **huella** del cuerpo y la respuesta que dio. La huella es un hash del JSON con las claves ordenadas, para que `{\"a\": 1, \"b\": 2}` y el mismo objeto en otro orden den lo mismo. Misma clave y misma huella: devuelve la respuesta guardada (*replay*) sin crear nada. Misma clave y otra huella: es un **conflicto**, porque el cliente reutilizó el recibo para un pedido distinto.",
        "La clave no basta para encontrar el registro, porque dos clientes pueden generar el mismo valor y uno recibiría la respuesta guardada del otro. Por eso el índice combina cliente, operación y clave. En cuanto al código del conflicto, aquí se responde **409**. El borrador del IETF, el organismo que publica los estándares de internet, propone 422 para ese caso. También reserva 409 para el reintento que llega mientras el primero sigue en curso. Elige una de las dos convenciones y publícala en la documentación.",
        "La prueba de dos llamadas seguidas no cubre dos llamadas simultáneas: ambas pueden consultar la clave, no encontrarla y crear dos jobs. Lo resuelve la base de datos, con una restricción de unicidad (`PRIMARY KEY` o `UNIQUE`) que hace fallar el segundo `INSERT`. La demo de este subtema enseña el error y la corrección.",
        "Un listado largo se entrega por páginas. Con **offset** pides «salta 2 y dame 2», y si entra un job nuevo al principio, la segunda página repite una fila. Con **keyset** pides «dame 2 anteriores a `job-003`»: el cursor es un valor de la fila, así que las altas y las bajas no lo mueven. En producción el cursor suele viajar codificado, para que el cliente no dependa de su forma.",
        "La versión en la ruta (`/v1`) fija los campos que los clientes ya leen. Un cambio que los rompa se publica en `/v2`, y T4-B comprueba con un cliente antiguo que `/v1` se mantiene.",
      ],
      code: {
        language: 'python',
        title: "idempotency_pagination_versioning.py",
        code: `import hashlib
import json

def huella(body: dict) -> str:
    canonico = json.dumps(body, sort_keys=True)
    return hashlib.sha256(canonico.encode()).hexdigest()

def crear(registro: dict, jobs: list, cliente: str, clave: str, body: dict):
    indice = (cliente, "POST /v1/jobs", clave)
    previo = registro.get(indice)
    if previo and previo["huella"] == huella(body):
        return previo["respuesta"]  # replay
    if previo:
        return 409, {"error": "idempotency_conflict"}
    jobs.append(f"job-{len(jobs) + 1:03d}")
    respuesta = (201, {**body, "job_id": jobs[-1]})
    registro[indice] = {"huella": huella(body), "respuesta": respuesta}
    return respuesta

def pagina_offset(ids: list, salta: int) -> list:
    return sorted(ids, reverse=True)[salta:salta + 2]

def pagina_keyset(ids: list, antes_de: str) -> list:
    return [i for i in sorted(ids, reverse=True) if i < antes_de][:2]

# Error: sin clave, el reintento crea otro job
jobs = []
for _ in ("petición", "reintento"):
    jobs.append(f"job-{len(jobs) + 1:03d}")
print("error: jobs tras el reintento", len(jobs))

# Corrección: la clave devuelve la respuesta guardada
registro, jobs = {}, []
primera = crear(registro, jobs, "cli-a", "idem-are-1", {"name": "er-run", "priority": "normal"})
reintento = crear(registro, jobs, "cli-a", "idem-are-1", {"priority": "normal", "name": "er-run"})
print("correccion: misma respuesta", reintento == primera, "jobs", len(jobs))
print("otro cuerpo", crear(registro, jobs, "cli-a", "idem-are-1", {"name": "otro"}))
print("otro cliente", crear(registro, jobs, "cli-b", "idem-are-1", {"name": "er-run"}))

# Error: con offset, un job nuevo desplaza la segunda página
ids = ["job-001", "job-002", "job-003", "job-004"]
pagina_1 = pagina_offset(ids, 0)
ids.append("job-005")
print("error: offset", pagina_1, pagina_offset(ids, 2))
# Corrección: el cursor es la última fila leída
print("correccion: keyset", pagina_1, pagina_keyset(ids, pagina_1[-1]))`,
        output: `error: jobs tras el reintento 2
correccion: misma respuesta True jobs 1
otro cuerpo (409, {'error': 'idempotency_conflict'})
otro cliente (201, {'name': 'er-run', 'job_id': 'job-002'})
error: offset ['job-004', 'job-003'] ['job-003', 'job-002']
correccion: keyset ['job-004', 'job-003'] ['job-002', 'job-001']`,
      },
      callout: {
        type: "tip",
        title: "Cómo comprobarlo",
        content: "Para S41-T1-B, cuatro llamadas cubren la regla: la primera crea, la repetida devuelve lo mismo, la de otro cuerpo da conflicto y la de otro cliente crea. Al final cuenta los jobs, porque una etiqueta `replay` no demuestra que no se haya creado otro.",
      },
    },
    {
      heading: "Routing, dependencies y modelos",
      subtopicId: "S41-T2-A",
      paragraphs: [
        "Ya sabes qué responder; falta decidir dónde vive cada regla. El **routing** es la tabla que asocia un método y una ruta con la función que los atiende, el **handler**. Un handler delgado hace tres cosas: recibe el cuerpo ya validado, llama al dominio y devuelve el resultado. Las reglas del negocio quedan en el dominio, que no sabe nada de HTTP.",
        "El handler necesita un sitio donde guardar jobs, y si lo elige él, con una variable global, una prueba escribe en los datos reales. En cambio, si recibe la función que lo entrega (`get_store`), la prueba le pasa otra. Eso es **inyección de dependencias**: quien llama decide qué pieza se usa. S40 lo aplicó con puertos y adaptadores, y aquí el puerto es `get_store`.",
        "El tercer elemento es el **modelo** de entrada: la lista de campos que la API acepta. Observa que `create_job` escribe `job_id` y `status` después de copiar el cuerpo. Con el orden contrario, un cliente podría enviar su propio `job_id` y pisar el del servidor.",
        "En `CASO-ARE-041-2A` una prueba pasa un almacén falso y el handler gordo no lo usa: el job aparece en el almacén real y lleva dentro un código HTTP. El delgado lo guarda en el falso y deja el real intacto. T2-B añade la validación que ocurre antes de llamar al dominio.",
      ],
      code: {
        language: 'python',
        title: "routing_deps_models.py",
        code: `JOBS = []  # el almacén "real" del servicio

def get_store() -> list:
    return JOBS

def create_job(store: list, body: dict) -> dict:
    # job_id y status van al final: el cliente no puede pisarlos
    job = {**body, "job_id": f"job-{len(store) + 1}", "status": "queued"}
    store.append(job)
    return job

def handler_gordo(get_store, body: dict) -> dict:
    job = {**body, "job_id": f"job-{len(JOBS) + 1}", "status_code": 201}
    JOBS.append(job)
    return job

def thin_handler(get_store, body: dict) -> dict:
    return create_job(get_store(), body)

# Error: ignora la dependencia y mezcla HTTP con los datos
falso = []
job = handler_gordo(lambda: falso, {"name": "prueba"})
print("error: falso", len(falso), "real", len(JOBS), "HTTP en el job", "status_code" in job)

# Corrección: el almacén llega desde fuera
JOBS.clear()
job = thin_handler(lambda: falso, {"name": "prueba", "job_id": "job-999"})
print("correccion: falso", len(falso), "real", len(JOBS), "HTTP en el job", "status_code" in job)
print(job)
print("en el servicio", thin_handler(get_store, {"name": "er-run"})["job_id"], len(JOBS))`,
        output: `error: falso 0 real 1 HTTP en el job True
correccion: falso 1 real 0 HTTP en el job False
{'name': 'prueba', 'job_id': 'job-1', 'status': 'queued'}
en el servicio job-1 1`,
      },
      callout: {
        type: "tip",
        title: "Cómo comprobarlo",
        content: "Para S41-T2-A, llama al mismo handler con dos almacenes falsos y cuenta los jobs de cada uno. Si alguno queda vacío, el handler está eligiendo el almacén por su cuenta.",
      },
    },
    {
      heading: "Del contrato stdlib al borde de FastAPI",
      figure: {
        id: "S41-stdlib-to-fastapi",
        caption:
          "FastAPI conserva las cuatro piezas del modelo con la biblioteca estándar y automatiza cómo se conectan con HTTP.",
        alt:
          "Tabla con dos columnas, modelo stdlib de T2-A y FastAPI. Cuatro filas: thin_handler con @app.post, get_store con Depends, body: dict con JobCreate y vista devuelta con JobView.",
      },
      paragraphs: [
        "Ya tienes las dos mitades de `CASO-ARE-041-2A`: `thin_handler` recibe piezas sustituibles y `create_job` conserva la regla. Falta ver cómo las conecta FastAPI. Asume tres tareas: lleva cada petición a su función, valida el cuerpo antes de tu código y publica la descripción de la API.",
        "`thin_handler` pasa a ser una *path operation function*, la función que FastAPI llama para un método y una ruta. Se declara con `@app.post(\"/v1/jobs\", status_code=201)`. `get_store` deja de pasarse a mano: `Depends(get_store)` llama esa función y entrega su resultado al parámetro. En una prueba registras otra función en `app.dependency_overrides`, y la ruta queda intacta, igual que en el laboratorio.",
        "`body: dict` pasa a `JobCreate`, un **modelo Pydantic**: una clase que declara los campos y sus tipos. FastAPI comprueba el cuerpo contra ese modelo antes de ejecutar tu función y responde 422 cuando no encaja. Con Pydantic 2, el detalle de ese 422 incluye `input`: el valor recibido o, si falta un campo, el cuerpo entero. Revisa si quieres devolverlo, porque puede contener datos personales.",
        "El tipo de retorno, `JobView`, limita la respuesta a los campos que declara. FastAPI usa los dos modelos para generar la descripción **OpenAPI**, un documento JSON con rutas, cuerpos y códigos que otras herramientas pueden leer. T2-B pone a prueba que esa descripción coincida con lo que el servicio hace.",
        "El fragmento de abajo no se ejecuta aquí, porque el laboratorio no tiene FastAPI instalado. Para probarlo en tu equipo, pégalo en el módulo donde ya viven `get_store` y `create_job`: el dominio no cambia. La línea de `response.headers` añade la cabecera `Location` que viste en T1-A.",
        "Antes de mirar la figura, cubre la columna de FastAPI y nombra qué corresponde a `thin_handler`, `get_store`, `body: dict` y la vista devuelta. Después descubre la columna y comprueba cada fila.",
      ],
      code: {
        language: 'python',
        title: "El mismo contrato en FastAPI",
        code: `from fastapi import Depends, FastAPI, Response
from pydantic import BaseModel

app = FastAPI()

class JobCreate(BaseModel):
    name: str

class JobView(BaseModel):
    job_id: str
    name: str
    status: str

@app.post("/v1/jobs", status_code=201)
def post_job(body: JobCreate, response: Response, store: list = Depends(get_store)) -> JobView:
    job = create_job(store, body.model_dump())
    response.headers["Location"] = f"/v1/jobs/{job['job_id']}"
    return JobView(**job)
`,
      },
      callout: {
        type: "tip",
        title: "Regla de frontera",
        content: "FastAPI conecta y documenta el borde; `create_job` conserva la regla sin importar HTTP.",
      },
    },
    {
      heading: "Validación, serialización y documentación",
      figure: {
        id: "S41-request-path",
        caption:
          "Una petición mal formada se rechaza en la validación, antes de llegar al handler y al worker (el proceso que ejecuta los jobs).",
        alt:
          "Recorrido de una petición: del cliente a la validación, que responde 422 si el cuerpo no cumple; de ahí al handler y, con el job ya registrado, a la cola del worker.",
      },
      subtopicId: "S41-T2-B",
      paragraphs: [
        "El handler delgado confía en el cuerpo que recibe, así que alguien tiene que revisarlo antes. **Validar** es comparar el cuerpo con el esquema: que estén los campos obligatorios y que sus valores sean aceptables. Si algo falla, la respuesta es **422** con la lista de campos, y el dominio no se ejecuta.",
        "Rellenar por tu cuenta lo que falta parece amable y oculta el error: el cliente cree que envió una prioridad y el sistema trabaja con otra. En el ejemplo, la versión con `# Error` acepta un cuerpo sin `priority`, la inventa y además guarda el job.",
        "**Serializar** es convertir el dato interno en lo que viaja al cliente. El job guardado tiene campos que solo sirven dentro, como `internal_key`, así que la respuesta se construye con una lista de campos permitidos (*allow-list*). Una lista de prohibidos deja salir cualquier campo interno que se añada mañana.",
        "La documentación **OpenAPI** declara qué códigos puede esperar el cliente y qué forma (*shape*) tiene cada cuerpo, es decir, sus campos y tipos. Si el código devuelve 422 y el documento dice 400, el cliente generado a partir de él no sabrá tratar el error. En `CASO-ARE-041-2B` una comprobación compara los códigos que salieron con los declarados.",
      ],
      code: {
        language: 'python',
        title: "validation_serialize_docs.py",
        code: `PRIORIDADES = ("low", "normal", "high")
PUBLICOS = ("job_id", "name", "priority", "status")
OPENAPI = {"POST /v1/jobs": {201, 422}}  # códigos declarados

def campos_invalidos(body: dict) -> list[str]:
    malos = []
    if not body.get("name"):
        malos.append("name")
    if body.get("priority") not in PRIORIDADES:  # ausente o desconocida
        malos.append("priority")
    return malos

def registrar(store: list, body: dict) -> dict:
    job = {**body, "job_id": f"job-{len(store) + 1}", "status": "queued", "internal_key": "k-7"}
    store.append(job)
    return job

def public_view(job: dict) -> dict:
    return {campo: job[campo] for campo in PUBLICOS}

def handle(store: list, body: dict):
    malos = campos_invalidos(body)
    if malos:
        return 422, {"error": "validation_error", "fields": malos}
    return 201, public_view(registrar(store, body))

incompleto = {"name": "er-run"}

# Error: inventa la prioridad y devuelve el registro interno
store = []
respuesta = registrar(store, {"priority": "normal", **incompleto})
print("error: 201 jobs", len(store), "sale internal_key", "internal_key" in respuesta)

# Corrección: rechaza antes de guardar y responde con la vista pública
store = []
malo, detalle = handle(store, incompleto)
print("correccion:", malo, detalle, "jobs", len(store))
bueno, vista = handle(store, {"name": "er-run", "priority": "normal"})
print("correccion:", bueno, vista)
print("openapi declara lo que salió", {malo, bueno} <= OPENAPI["POST /v1/jobs"])`,
        output: `error: 201 jobs 1 sale internal_key True
correccion: 422 {'error': 'validation_error', 'fields': ['priority']} jobs 0
correccion: 201 {'job_id': 'job-1', 'name': 'er-run', 'priority': 'normal', 'status': 'queued'}
openapi declara lo que salió True`,
      },
      callout: {
        type: "tip",
        title: "Cómo comprobarlo",
        content: "Para S41-T2-B, envía un cuerpo sin `priority` y otro con la prioridad `urgente`: los dos deben dar 422 y dejar el almacén igual. Después compara los campos de un 201 con la lista de campos públicos.",
      },
    },
    {
      heading: "Sync/async y background boundaries",
      subtopicId: "S41-T3-A",
      paragraphs: [
        "El contrato puede ser correcto y el servicio, quedarse parado. En S38 viste que el **bucle de eventos** (*event loop*) atiende muchas tareas en un solo hilo y cambia de una a otra cuando un `await` espera. Una función `async` que calcula sin ceder el turno deja a las demás peticiones en pausa. El ejemplo lo muestra con el orden de los pasos: con `# Error`, B no empieza hasta que A termina.",
        "La primera pregunta es si el trabajo **espera o calcula**. Esperar red, disco o base de datos encaja con `async` y `await`, mientras que un cálculo pesado, como puntuar miles de pares, necesita **otro proceso**. FastAPI ejecuta las funciones declaradas con `def` en un grupo de hilos, lo que evita bloquear el bucle con una lectura de disco. Para el cálculo ayuda poco, porque los hilos comparten el GIL (el candado de S38 que deja ejecutar Python a un hilo por vez).",
        "La segunda pregunta es si el trabajo **debe sobrevivir a un reinicio**, porque un job que vive en una lista del proceso desaparece cuando ese proceso cae. Lo mismo le ocurre a una tarea de `BackgroundTasks`, la herramienta de FastAPI para tareas cortas posteriores a la respuesta, como escribir un aviso. Un trabajo **durable**, es decir, que no se puede perder, se guarda en una tabla o en una cola antes de responder.",
        "Las dos preguntas son independientes. Un score pesado que el cliente consultará después necesita las dos cosas: otro proceso que calcule y una cola que lo recuerde. En los ejercicios, `background` significa «sale de la petición y queda en cola», y la lista `queue` hace de cola para que veas el efecto. En `CASO-ARE-041-3A`, el ejemplo compara esa lista con una tabla SQLite.",
      ],
      code: {
        language: 'python',
        title: "sync_async_background.py",
        code: `import asyncio
import sqlite3
import tempfile
from pathlib import Path

async def atender(nombre: str, eventos: list, cede: bool) -> None:
    for paso in (1, 2):
        eventos.append(f"{nombre}{paso}")
        if cede:
            await asyncio.sleep(0)  # cede el turno al bucle

async def dos_peticiones(cede: bool) -> list:
    eventos = []
    await asyncio.gather(atender("A", eventos, cede), atender("B", eventos, cede))
    return eventos

def work_boundary(kind: str) -> str:
    if kind == "io_wait":
        return "async"
    if kind in {"cpu_heavy", "durable"}:
        return "background"
    return "sync"

class Proceso:
    """Arranca con la memoria vacía; la tabla SQLite sigue en el disco."""
    def __init__(self, ruta: Path) -> None:
        self.memoria = []
        self.db = sqlite3.connect(ruta)
        self.db.execute("CREATE TABLE IF NOT EXISTS cola (job_id TEXT PRIMARY KEY)")

    def pendientes(self) -> int:
        return self.db.execute("SELECT COUNT(*) FROM cola").fetchone()[0]

# Error: A calcula sin ceder y B espera
print("error:", asyncio.run(dos_peticiones(cede=False)))
# Corrección: cada await deja avanzar a la otra
print("correccion:", asyncio.run(dos_peticiones(cede=True)))

with tempfile.TemporaryDirectory() as carpeta:
    antes = Proceso(Path(carpeta) / "cola.db")
    antes.memoria.append("job-1")
    with antes.db:  # confirma la inserción al salir
        antes.db.execute("INSERT INTO cola VALUES ('job-1')")
    antes.db.close()
    despues = Proceso(Path(carpeta) / "cola.db")
    # Error: la lista se perdió con el proceso
    print("error: en memoria tras reiniciar", len(despues.memoria))
    # Corrección: la fila sigue en la tabla
    print("correccion: en la tabla tras reiniciar", despues.pendientes())
    despues.db.close()

for kind in ("io_wait", "cpu_heavy", "durable", "health"):
    print(kind, work_boundary(kind))`,
        output: `error: ['A1', 'A2', 'B1', 'B2']
correccion: ['A1', 'B1', 'A2', 'B2']
error: en memoria tras reiniciar 0
correccion: en la tabla tras reiniciar 1
io_wait async
cpu_heavy background
durable background
health sync`,
      },
      callout: {
        type: "tip",
        title: "Cómo comprobarlo",
        content: "Para S41-T3-A, haz las dos preguntas por separado: ¿espera o calcula?, ¿se puede perder? Un trabajo que calcula mucho y no se puede perder necesita otro proceso y también una cola durable.",
      },
    },
    {
      heading: "Errores, timeouts y lifecycle",
      subtopicId: "S41-T3-B",
      paragraphs: [
        "Cuando algo tarda de más, el cliente necesita saber qué pasó sin recibir el detalle interno. Una traza de Python (*stack trace*) enseña rutas de archivos, y un email en el mensaje filtra PII. El formato **Problem Details** (RFC 9457) define campos estables. `type` es una dirección que identifica el tipo de problema, `title` lo resume para una persona y `status` repite el código HTTP.",
        "RFC 9457 permite añadir campos propios. Aquí se añade `trace_id`, un identificador que el cliente puede citar y que el equipo busca en los registros. Un programa debe decidir por `type`, no por el texto de `title`, que alguien puede traducir. En un servicio real, el 422 de T2-B usa el mismo formato y lleva `fields` como campo propio.",
        "Un **timeout** es el tiempo máximo que alguien espera. El cliente espera al servicio y el servicio, a la base de datos, así que los límites van en cascada: `db < service < client`. De ese modo corta primero la capa interna, y el servicio todavía tiene margen para responder **504**. Con el orden invertido, el cliente se va y la consulta sigue ocupando la base de datos.",
        "Abrir una conexión es lento, por eso el servicio mantiene un **pool**, un grupo de conexiones que se prestan y se devuelven. El pool se abre una vez al arrancar y se cierra al apagar; ese recorrido es el **ciclo de vida** (*lifecycle*). Cada petición solo devuelve su conexión, y lo hace en `finally`, para que también ocurra cuando hay un error. En el ejemplo de `CASO-ARE-041-3B`, un solo timeout sin `finally` deja el pool vacío.",
        "FastAPI expresa ese ciclo con *lifespan*, una función que abre los recursos antes de un `yield` y los cierra después. Los decoradores `on_event(\"startup\")` y `on_event(\"shutdown\")`, que verás en proyectos antiguos, están en desuso.",
      ],
      code: {
        language: 'python',
        title: "errors_timeouts_lifecycle.py",
        code: `from contextlib import contextmanager

def problem_details(status: int, code: str, title: str, trace_id: str) -> dict:
    return {
        "type": f"https://api.example/errors/{code}",
        "title": title,
        "status": status,
        "trace_id": trace_id,  # campo propio, permitido por RFC 9457
    }

def corta_primero(limites_ms: dict) -> str:
    return min(limites_ms, key=limites_ms.get)

@contextmanager
def lifespan(eventos: list):
    eventos.append("abre pool")
    try:
        yield ["conexion-1"]
    finally:
        eventos.append("cierra pool")

def atender_sin_finally(pool: list, tarda_ms: int, limite_ms: int) -> int:
    conexion = pool.pop()
    if tarda_ms > limite_ms:
        return 504  # sale sin devolver la conexión
    pool.append(conexion)
    return 200

def atender(pool: list, tarda_ms: int, limite_ms: int):
    conexion = pool.pop()
    try:
        if tarda_ms > limite_ms:
            return 504, problem_details(504, "upstream-timeout", "La base de datos tardó demasiado", "tr-are-041")
        return 200, {"job_id": "job-1", "status": "done"}
    finally:
        pool.append(conexion)

# Error: límites invertidos y conexión perdida
print("error: corta primero", corta_primero({"client": 500, "service": 700, "db": 900}))
pool = ["conexion-1"]
print("error:", atender_sin_finally(pool, 900, 450), "conexiones libres", len(pool))

# Corrección: corta la capa interna y la conexión vuelve
print("correccion: corta primero", corta_primero({"client": 900, "service": 700, "db": 450}))
eventos = []
with lifespan(eventos) as pool:
    print("correccion:", *atender(pool, 900, 450))
    print("conexiones libres", len(pool))
    print("siguiente petición", atender(pool, 40, 450)[0])
print(eventos)`,
        output: `error: corta primero client
error: 504 conexiones libres 0
correccion: corta primero db
correccion: 504 {'type': 'https://api.example/errors/upstream-timeout', 'title': 'La base de datos tardó demasiado', 'status': 504, 'trace_id': 'tr-are-041'}
conexiones libres 1
siguiente petición 200
['abre pool', 'cierra pool']`,
      },
      callout: {
        type: "tip",
        title: "Cómo comprobarlo",
        content: "Para S41-T3-B, provoca un timeout y haz otra petición después. Si la segunda no encuentra conexión, falta el `finally`. Revisa además que el error lleve `type`, `title`, `status` y `trace_id`, y ningún dato personal.",
      },
    },
    {
      heading: "Unit, contract e integration",
      subtopicId: "S41-T4-A",
      paragraphs: [
        "Una prueba sirve cuando se pone en rojo por el motivo correcto, y cada uno de los tres niveles vigila un motivo distinto. **Unit** llama al dominio con un almacén en memoria: ¿se cumple la regla? **Contract** llama al handler y mira lo que ve el cliente: código, campos y cabeceras. **Integration** usa el adaptador verdadero, por ejemplo una base SQLite temporal: ¿se guarda y se lee lo mismo?",
        "Para saber si las pruebas detectan algo, **siembra un fallo**: introduce a propósito un error conocido y observa qué nivel lo señala. Si el dominio olvida la Idempotency-Key, falla unit; si el handler responde 200 a un create, falla contract. Si todo sigue en verde, a tus pruebas les falta una comprobación.",
        "Una sola prueba de extremo a extremo (*end-to-end*), que recorre todo el sistema, suele mirar que «algo respondió». En el ejemplo, esa prueba acepta cualquier código menor que 400 y deja pasar el 200 del create. Cuando sí falla, tampoco dice en qué capa está el error.",
        "La **pirámide** es una guía de cantidad: muchas pruebas unit, que son rápidas; menos de contract, y pocas de integration. Aquí se resume como `unit >= contract >= integration`. Es una convención útil y no una ley: lo que decide es que cada fallo sembrado aparezca en su nivel, como en `CASO-ARE-041-4A`.",
      ],
      code: {
        language: 'python',
        title: "unit_contract_integration.py",
        code: `def armar(fallo: str = ""):
    """Devuelve dominio y handler; \`fallo\` siembra un error en una capa."""
    def create_job(store: dict, clave: str, name: str) -> dict:
        if clave in store and fallo != "domain":
            return store[clave]
        job = {"job_id": f"job-{store['total'] + 1}", "name": name, "status": "queued"}
        store["total"] += 1
        store[clave] = job
        return job

    def post_job(store: dict, clave: str, name: str):
        return (200 if fallo == "http" else 201), create_job(store, clave, name)

    return create_job, post_job

def extremo_a_extremo(create_job, post_job) -> bool:
    status, job = post_job({"total": 0}, "k1", "er-run")
    return status < 400 and bool(job)

def unit(create_job, post_job) -> bool:
    store = {"total": 0}
    create_job(store, "k1", "er-run")
    create_job(store, "k1", "er-run")
    return store["total"] == 1  # el reintento no crea otro job

def contract(create_job, post_job) -> bool:
    status, job = post_job({"total": 0}, "k1", "er-run")
    return status == 201 and {"job_id", "status"} <= job.keys()

fallos = ("", "domain", "http")
# Error: una sola prueba amplia no ve ninguno de los dos fallos
print("error:", [(f or "sano", extremo_a_extremo(*armar(f))) for f in fallos])

# Corrección: cada nivel comprueba lo suyo
for fallo in fallos:
    niveles = {"unit": unit(*armar(fallo)), "contract": contract(*armar(fallo))}
    print("correccion:", fallo or "sano", niveles)

cuenta = {"unit": 12, "contract": 5, "integration": 2}
print("piramide", cuenta["unit"] >= cuenta["contract"] >= cuenta["integration"])`,
        output: `error: [('sano', True), ('domain', True), ('http', True)]
correccion: sano {'unit': True, 'contract': True}
correccion: domain {'unit': False, 'contract': True}
correccion: http {'unit': True, 'contract': False}
piramide True`,
      },
      callout: {
        type: "tip",
        title: "Cómo comprobarlo",
        content: "Para S41-T4-A, escribe primero la tabla de fallos sembrados y el nivel que debería señalarlos; después corre las pruebas. Un fallo que solo aparece en integration indica que falta una prueba más cercana al error.",
      },
    },
    {
      heading: "Compatibilidad, rate limit y observabilidad",
      subtopicId: "S41-T4-B",
      paragraphs: [
        "Un servicio en uso tiene clientes que no controlas, y la **compatibilidad de lectura** significa que un cliente v1 sigue leyendo después de tu cambio. Añadir un campo es compatible si el cliente ignora lo que no conoce. En cambio, renombrar `job_id` a `id` lo rompe, aunque el dato sea el mismo, y pide una versión nueva.",
        "El **límite de tasa** (*rate limit*) acota cuántas peticiones acepta el servicio por cliente en un periodo. S38 lo implementó con un cubo de fichas; aquí basta un contador por minuto. `used` cuenta la petición actual, así que con una cuota de 100 la número 100 pasa y la 101 recibe **429**. La cabecera `Retry-After` indica cuántos segundos esperar, y con eso el cliente se recupera sin insistir a ciegas.",
        "La **observabilidad** es poder reconstruir qué ocurrió a partir de lo que el sistema registra. El mismo `trace_id` aparece en la petición, en el job y en el error, y permite seguir un caso. El registro necesita la misma precaución que la respuesta de T2-B: una lista de campos permitidos. Con una lista de prohibidos que contiene `email`, un campo llamado `correo` pasa sin que nadie lo note.",
        "En `CASO-ARE-041-4B` el ejemplo enfrenta los tres casos con su error. Con esto se cierran los subtemas, y el proyecto de la sección une creación, reintento, validación, lectura, cuota y traza en un solo servicio.",
      ],
      code: {
        language: 'python',
        title: "compat_ratelimit_observability.py",
        code: `def leer_v1(respuesta: dict) -> str:
    """Un cliente antiguo: lee dos campos e ignora el resto."""
    try:
        return f"lee {respuesta['job_id']} {respuesta['status']}"
    except KeyError as falta:
        return f"falla sin {falta}"

def rate_decision(used: int, limit: int) -> dict:
    # used incluye la petición actual
    if used > limit:
        return {"status": 429, "headers": {"Retry-After": "1"}}
    return {"status": 200, "remaining": limit - used}

def quitar_prohibidos(evento: dict) -> dict:
    return {k: v for k, v in evento.items() if k not in {"email", "telefono"}}

def solo_permitidos(evento: dict) -> dict:
    return {k: v for k, v in evento.items() if k in {"trace_id", "job_id", "status"}}

# Error: renombrar un campo rompe a quien ya leía
print("error: cliente v1", leer_v1({"id": "job-1", "status": "queued"}))
# Corrección: añadir un campo no lo afecta
print("correccion: cliente v1", leer_v1({"job_id": "job-1", "status": "queued", "eta_s": 30}))

for used in (73, 100, 101):
    print("cuota", used, rate_decision(used, 100))

evento = {"trace_id": "tr-are-041", "job_id": "job-1", "correo": "persona@example.com"}
# Error: la lista de prohibidos no conoce "correo"
print("error: traza", sorted(quitar_prohibidos(evento)))
# Corrección: solo sale lo que está en la lista
print("correccion: traza", sorted(solo_permitidos(evento)))`,
        output: `error: cliente v1 falla sin 'job_id'
correccion: cliente v1 lee job-1 queued
cuota 73 {'status': 200, 'remaining': 27}
cuota 100 {'status': 200, 'remaining': 0}
cuota 101 {'status': 429, 'headers': {'Retry-After': '1'}}
error: traza ['correo', 'job_id', 'trace_id']
correccion: traza ['job_id', 'trace_id']`,
      },
      callout: {
        type: "tip",
        title: "Cómo comprobarlo",
        content: "Para S41-T4-B, guarda una respuesta de hoy y haz que un cliente antiguo la lea después de cada cambio. Prueba la cuota en 100 y en 101, y añade al evento un campo personal con un nombre que no esperabas.",
      },
    },
  ],
  iDo: {
    intro: "Te muestro 8 demos de S41, una por subtema. En cada una, lee la preparación y predice la salida antes de mirarla; después compara. Todas corren con la biblioteca estándar y calculan su resultado, así que puedes cambiar un dato y volver a ejecutarlas. En el We Do reparas funciones parecidas.",
    steps: [
      {
        demoId: "S41-T1-A-DEMO",
        subtopicId: "S41-T1-A",
        environment: "local-python",
        description: "Demo: recursos, métodos y status",
        preamble:
          "Antes de escribir rutas en FastAPI, el servicio de jobs de `CASO-ARE-041` necesita una matriz que se pueda probar. En esta demo `status_for` decide el código a partir del método, la ruta y la existencia del ítem. Observa cinco peticiones: crear, leer un job ausente, listar, borrar la colección y una ruta mal escrita. Predice los cinco números antes de leer la salida.",
        code: {
          language: 'python',
          title: "demo_resources_methods_status.py",
          code: `RUTAS = {"/v1/jobs": {"GET", "POST"}, "/v1/health": {"GET"}}

def status_for(method: str, resource: str, *, item_exists: bool = True) -> int:
    if resource.startswith("/v1/jobs/"):
        if method != "GET":
            return 405
        return 200 if item_exists else 404
    if resource not in RUTAS:
        return 404
    if method not in RUTAS[resource]:
        return 405
    return 201 if method == "POST" else 200

print("crear", status_for("POST", "/v1/jobs"))
print("job ausente", status_for("GET", "/v1/jobs/job-404", item_exists=False))
print("listar", status_for("GET", "/v1/jobs"))
print("borrar todo", status_for("DELETE", "/v1/jobs"))
print("ruta mal escrita", status_for("GET", "/v1/job"))`,
          output: `crear 201
job ausente 404
listar 200
borrar todo 405
ruta mal escrita 404`,
        },
        why: "El create responde **201** porque hay un recurso nuevo. El **404** aparece dos veces por motivos distintos: un job que no existe y una ruta que no existe. **405** queda para `DELETE /v1/jobs`, una ruta conocida que no admite ese método. La lista responde 200 aunque no tenga filas.",
        retrospective:
          "Un create con 200 hace que el cliente lo trate como lectura. Pregunta: si alguien envía `POST /v1/health`, ¿qué código esperas y qué línea de la función lo decide? En We Do corriges una versión que falla en dos de estos casos.",
      },
      {
        demoId: "S41-T1-B-DEMO",
        subtopicId: "S41-T1-B",
        environment: "local-python",
        description: "Demo: idempotencia, paginación y versionado",
        preamble:
          "La prueba de dos llamadas seguidas no descubre la **carrera**: dos peticiones que consultan la clave antes de que alguna la guarde. Esta demo reproduce ese orden sin hilos, con las dos consultas primero y las dos escrituras después. Luego lo repite con una tabla SQLite cuya clave es única. Al final pagina con un cursor cuya fila se borró. Predice cuántos jobs crea cada versión.",
        code: {
          language: 'python',
          title: "demo_idempotency_pagination_versioning.py",
          code: `import sqlite3

# Dos peticiones simultáneas con la misma clave
claves, jobs = set(), []
vio_a = "idem-are-1" in claves
vio_b = "idem-are-1" in claves  # B consulta antes de que A escriba
for ya_estaba in (vio_a, vio_b):
    if not ya_estaba:
        claves.add("idem-are-1")
        jobs.append("job nuevo")
print("consultar y luego escribir", len(jobs))

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE claves (cliente TEXT, clave TEXT, PRIMARY KEY (cliente, clave))")

def reservar(cliente: str, clave: str) -> str:
    try:
        db.execute("INSERT INTO claves VALUES (?, ?)", (cliente, clave))
        return "created"
    except sqlite3.IntegrityError:  # la fila ya existía
        return "replay"

print("insertar con clave única", reservar("cli-a", "idem-are-1"), reservar("cli-a", "idem-are-1"))
print("otro cliente", reservar("cli-b", "idem-are-1"))

def page_keyset(ids: list, antes_de: str = "", size: int = 2) -> dict:
    quedan = [i for i in sorted(ids, reverse=True) if not antes_de or i < antes_de]
    datos = quedan[:size]
    return {"data": datos, "next": datos[-1] if len(quedan) > size else None}

ids = ["job-001", "job-002", "job-003", "job-004"]
primera = page_keyset(ids)
print(primera)
ids.remove(primera["next"])  # borran justo la fila del cursor
print(page_keyset(ids, primera["next"]))`,
          output: `consultar y luego escribir 2
insertar con clave única created replay
otro cliente created
{'data': ['job-004', 'job-003'], 'next': 'job-003'}
{'data': ['job-002', 'job-001'], 'next': None}`,
        },
        why: "Con «consultar y luego escribir», las dos peticiones ven la clave libre y crean dos jobs. El `INSERT` consulta y escribe en un solo paso: la base acepta el primero y rechaza el segundo. El cursor funciona aunque su fila ya no exista, porque compara valores en lugar de buscar una posición.",
        retrospective:
          "La etiqueta `replay` solo es fiable si la decide una operación atómica, es decir, que no se puede partir en dos. Pregunta: ¿qué devolvería la segunda página si el cursor buscara la posición de `job-003`? En We Do escribes el registro de claves y comparas cuerpos.",
      },
      {
        demoId: "S41-T2-A-DEMO",
        subtopicId: "S41-T2-A",
        environment: "local-python",
        description: "Demo: routing, dependencies y modelos",
        preamble:
          "El handler delgado recibe la función que entrega el almacén. En esta demo la misma función atiende dos almacenes, y un cliente intenta fijar su propio `job_id`. Predice los dos jobs, el identificador que queda en el segundo y cuántas filas tiene cada almacén.",
        code: {
          language: 'python',
          title: "demo_routing_deps_models.py",
          code: `def create_job(store: list, body: dict) -> dict:
    job = {**body, "job_id": f"job-{len(store) + 1}", "status": "queued"}
    store.append(job)
    return job

def thin_handler(get_store, body: dict) -> dict:
    # el handler conecta las piezas; la regla está en create_job
    return create_job(get_store(), body)

mem_a, mem_b = [], []
print(thin_handler(lambda: mem_a, {"name": "er-run"}))
print(thin_handler(lambda: mem_b, {"name": "otro", "job_id": "job-999"}))
print("jobs por almacén", len(mem_a), len(mem_b))
print("campos que guarda el dominio", sorted(mem_a[0]))`,
          output: `{'name': 'er-run', 'job_id': 'job-1', 'status': 'queued'}
{'name': 'otro', 'job_id': 'job-1', 'status': 'queued'}
jobs por almacén 1 1
campos que guarda el dominio ['job_id', 'name', 'status']`,
        },
        why: "Cambiar `get_store` cambia el almacén sin tocar el handler, que es lo que hace `Depends` en FastAPI. El dominio solo recibe el almacén y el cuerpo. Por eso el job no contiene ningún código HTTP, y el `job_id` del servidor gana al que envió el cliente.",
        retrospective:
          "Si `create_job` leyera una variable global, `mem_a` y `mem_b` quedarían vacíos y la prueba no podría aislar nada. Pregunta: ¿qué línea habría que invertir para que `job-999` ganara? En We Do reparas un handler con ese problema.",
      },
      {
        demoId: "S41-T2-B-DEMO",
        subtopicId: "S41-T2-B",
        environment: "local-python",
        description: "Demo: validación, serialización y documentación",
        preamble:
          "Esta demo envía tres cuerpos al mismo `handle`: uno correcto, uno sin `priority` y uno con una prioridad que no existe. El job guardado lleva `internal_key`, un campo que no debe salir. Predice el código de cada caso y cuántos jobs quedan al final.",
        code: {
          language: 'python',
          title: "demo_validation_serialize_docs.py",
          code: `PRIORIDADES = ("low", "normal", "high")
PUBLICOS = ("job_id", "name", "priority", "status")

def handle(store: list, body: dict):
    malos = [] if body.get("name") else ["name"]
    if body.get("priority") not in PRIORIDADES:
        malos.append("priority")
    if malos:
        return 422, {"error": "validation_error", "fields": malos}
    job = {**body, "job_id": f"job-{len(store) + 1}", "status": "queued", "internal_key": "k-7"}
    store.append(job)
    return 201, {campo: job[campo] for campo in PUBLICOS}

store = []
print(handle(store, {"name": "er-run", "priority": "normal"}))
print(handle(store, {"name": "er-run"}))
print(handle(store, {"name": "er-run", "priority": "urgente"}))
print("jobs", len(store), "guarda internal_key", "internal_key" in store[0])`,
          output: `(201, {'job_id': 'job-1', 'name': 'er-run', 'priority': 'normal', 'status': 'queued'})
(422, {'error': 'validation_error', 'fields': ['priority']})
(422, {'error': 'validation_error', 'fields': ['priority']})
jobs 1 guarda internal_key True`,
        },
        why: "Los dos cuerpos malos responden **422** y ninguno llega a guardarse: queda un solo job. El campo `internal_key` está en el almacén y no en la respuesta, porque esta se arma con la lista de campos públicos.",
        retrospective:
          "Comprobar solo que el campo exista habría aceptado `urgente`. Pregunta: si mañana el job guarda también `db_pk`, ¿qué tendrías que cambiar en la respuesta? (Nada: no está en la lista.) En We Do escribes esa validación.",
      },
      {
        demoId: "S41-T3-A-DEMO",
        subtopicId: "S41-T3-A",
        environment: "local-python",
        description: "Demo: sync/async y background boundaries",
        preamble:
          "Esta demo clasifica cuatro trabajos y muestra su efecto en la cola. Son un `GET` que espera a la base, un score pesado, un informe que no se puede perder y la comprobación de salud. Predice qué frontera recibe cada uno y qué jobs terminan en `queue`.",
        code: {
          language: 'python',
          title: "demo_sync_async_background.py",
          code: `def choose_boundary(kind: str) -> str:
    if kind == "io_wait":
        return "async"
    if kind in {"cpu_heavy", "durable"}:
        return "background"
    return "sync"

def enqueue_if_needed(kind: str, job_id: str, queue: list) -> str:
    boundary = choose_boundary(kind)
    if boundary == "background":
        queue.append({"job_id": job_id, "status": "queued"})
    return boundary

queue = []  # hace de cola; en un servicio real es una tabla o un broker
trabajos = [("io_wait", "leer-job"), ("cpu_heavy", "score"), ("durable", "informe"), ("health", "salud")]
for kind, job_id in trabajos:
    print(kind, enqueue_if_needed(kind, job_id, queue), "en cola", len(queue))
print([job["job_id"] for job in queue])`,
          output: `io_wait async en cola 0
cpu_heavy background en cola 1
durable background en cola 2
health sync en cola 2
['score', 'informe']`,
        },
        why: "La lectura espera dentro de la petición y no deja nada en la cola. El score y el informe salen de ella por motivos distintos: uno calcula mucho y el otro no se puede perder. Un *broker* es el programa que guarda y reparte los mensajes de una cola entre procesos.",
        retrospective:
          "Marcar todo como `async` no acelera un cálculo; solo lo mete en el bucle que atiende a los demás. Pregunta: si `queue` fuera la única copia del informe, ¿qué pasaría al reiniciar el servicio? En We Do corriges una versión que nunca encola.",
      },
      {
        demoId: "S41-T3-B-DEMO",
        subtopicId: "S41-T3-B",
        environment: "local-python",
        description: "Demo: errores, timeouts y lifecycle",
        preamble:
          "El pool tiene dos conexiones y otra petición ya usa una. Esta demo atiende una petición rápida y otra que supera el límite. Observa la respuesta y las conexiones en uso después de cada una. Predice qué queda en `en_uso` tras el timeout.",
        code: {
          language: 'python',
          title: "demo_errors_timeouts_lifecycle.py",
          code: `def run_with_budget(elapsed_ms: int, limit_ms: int, en_uso: list) -> dict:
    en_uso.append("mia")
    try:
        if elapsed_ms > limit_ms:
            return {
                "type": "https://api.example/errors/upstream-timeout",
                "title": "La base de datos tardó demasiado",
                "status": 504,
                "trace_id": "tr-are-041",
            }
        return {"status": 200, "job_id": "job-1"}
    finally:
        en_uso.remove("mia")  # devuelve solo la conexión de esta petición

en_uso = ["de-otra-peticion"]
for elapsed_ms in (120, 450, 900):
    respuesta = run_with_budget(elapsed_ms, 450, en_uso)
    print(elapsed_ms, respuesta["status"], "en uso", en_uso)
print(respuesta)`,
          output: `120 200 en uso ['de-otra-peticion']
450 200 en uso ['de-otra-peticion']
900 504 en uso ['de-otra-peticion']
{'type': 'https://api.example/errors/upstream-timeout', 'title': 'La base de datos tardó demasiado', 'status': 504, 'trace_id': 'tr-are-041'}`,
        },
        why: "Con 450 ms se cumple el límite de 450, y con 900 se responde 504. En los tres casos `finally` devuelve la conexión propia y respeta la ajena. El error lleva los campos de RFC 9457 más `trace_id`, sin email ni traza de Python.",
        retrospective:
          "Vaciar toda la lista también dejaría cero conexiones propias, pero cortaría a la otra petición. Pregunta: ¿quién cierra el pool completo y en qué momento? (El ciclo de vida, al apagar el servicio.) En We Do reparas una versión que pierde la conexión.",
      },
      {
        demoId: "S41-T4-A-DEMO",
        subtopicId: "S41-T4-A",
        environment: "local-python",
        description: "Demo: unit/contract/integration",
        preamble:
          "La teoría sembró fallos en el dominio y en HTTP. Esta demo añade el tercero, en el **adaptador**, que guarda en SQLite el estado equivocado. Cada nivel corre contra las cuatro versiones: una sana y tres con un fallo. Predice en qué columna aparece el `False` de cada fila.",
        code: {
          language: 'python',
          title: "demo_unit_contract_integration.py",
          code: `import sqlite3

def crear(claves: dict, clave: str, fallo: str) -> dict:
    if clave not in claves or fallo == "domain":
        claves[clave] = {"job_id": f"job-{claves['total'] + 1}", "status": "queued"}
        claves["total"] += 1
    return claves[clave]

def post(fallo: str):
    return (200 if fallo == "http" else 201), crear({"total": 0}, "k1", fallo)

def guardar_y_leer(job: dict, fallo: str) -> dict:
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE jobs (job_id TEXT, status TEXT)")
    status = "done" if fallo == "adapter" else job["status"]
    db.execute("INSERT INTO jobs VALUES (?, ?)", (job["job_id"], status))
    job_id, status = db.execute("SELECT job_id, status FROM jobs").fetchone()
    db.close()
    return {"job_id": job_id, "status": status}

def unit(fallo: str) -> bool:
    claves = {"total": 0}
    crear(claves, "k1", fallo)
    crear(claves, "k1", fallo)
    return claves["total"] == 1

def contract(fallo: str) -> bool:
    status, job = post(fallo)
    return status == 201 and {"job_id", "status"} <= job.keys()

def integration(fallo: str) -> bool:
    job = {"job_id": "job-1", "status": "queued"}
    return guardar_y_leer(job, fallo) == job

print("fallo unit contract integration")
for fallo in ("ninguno", "domain", "http", "adapter"):
    print(fallo, unit(fallo), contract(fallo), integration(fallo))`,
          output: `fallo unit contract integration
ninguno True True True
domain False True True
http True False True
adapter True True False`,
        },
        why: "Cada fallo pone en rojo una sola columna, la del nivel que hace esa pregunta. Con ese resultado sabes qué archivo abrir. La fila `ninguno` es el control: si tuviera un `False`, la prueba estaría mal.",
        retrospective:
          "Unit no puede ver el fallo del adaptador porque nunca toca SQLite. Pregunta: un create que responde 200, ¿qué columna lo señala y por qué las otras dos no? En We Do refuerzas dos pruebas que hoy aprueban todo.",
      },
      {
        demoId: "S41-T4-B-DEMO",
        subtopicId: "S41-T4-B",
        environment: "local-python",
        description: "Demo: compatibility, rate limit y observabilidad",
        preamble:
          "Esta demo prueba la cuota en sus dos lados, 100 y 101, y después registra un evento que trae dos campos personales. Predice los tres resultados de `admit` y los campos que quedan en el registro.",
        code: {
          language: 'python',
          title: "demo_compat_ratelimit_observability.py",
          code: `def admit(used: int, limit: int) -> dict:
    if used > limit:  # used incluye la petición actual
        return {"status": 429, "headers": {"Retry-After": "1"}}
    return {"status": 200, "remaining": limit - used}

def log_fields(event: dict) -> dict:
    permitidos = ("trace_id", "job_id", "status")
    return {campo: event[campo] for campo in permitidos if campo in event}

for used in (73, 100, 101):
    print(used, admit(used, 100))
evento = {"trace_id": "tr-are-041", "job_id": "job-1", "email": "a@example.com", "correo": "b@example.com"}
print(log_fields(evento))`,
          output: `73 {'status': 200, 'remaining': 27}
100 {'status': 200, 'remaining': 0}
101 {'status': 429, 'headers': {'Retry-After': '1'}}
{'trace_id': 'tr-are-041', 'job_id': 'job-1'}`,
        },
        why: "La petición 100 agota la cuota y todavía pasa, con `remaining` en 0. La 101 recibe 429 y `Retry-After`, que le dice cuánto esperar. El registro conserva lo necesario para seguir el caso y descarta los dos campos personales, incluido el que nadie había previsto.",
        retrospective:
          "Un 500 diría que el servicio falló, y el cliente no sabría cuándo volver. Pregunta: ¿qué cambia en la petición 100 si escribes `>=` en lugar de `>`? En We Do corriges una versión que admite siempre y registra el evento entero.",
      },
    ],
  },
  weDo: {
    intro: "Laboratorio de contratos HTTP con la biblioteca estándar: 24 retos locales, tres por subtema. En E1 reparas la función del subtema. En E2 escribes `assess`, un revisor que recibe una ficha y responde `PASS`, el nombre de la corrección o `MISSING:campo` si falta un dato. En E3 escribes `decide`, que además tiene que elegir cuando hay huecos o dos problemas a la vez. Cada caso rompe una sola regla, así que la línea que no coincide te dice qué condición falta. Los datos son sintéticos (`CASO-ARE-041`).",
    steps: [
      {
        id: "S41-T1-A-E1",
        subtopicId: "S41-T1-A",
        kind: "guided",
        title: "Create de jobs con status 201",
        preamble:
          "- **Contexto:** el servicio de `CASO-ARE-041-1A` responde 200 al crear un job y 405 a una ruta que no existe. El cliente confunde la creación con una lectura.\n- **Meta:** corregir las dos ramas de `status_for`.\n- **Éxito:** seis códigos, uno por petición, que describen lo ocurrido, y `True` en la línea final.\n- **Límites:** la colección vacía sigue en 200 y el método no admitido sigue en 405.",
        instruction:
          "S41-T1-A-E1 · 1. Ejecuta el starter y compara cada línea con la matriz de la teoría.\n2. Corrige la respuesta a un `POST` que crea.\n3. Separa «la ruta no existe» de «la ruta existe, pero no acepta ese método».\n4. Salida: el código de cada caso y una línea que compara crear con leer.",
        hint: "Hay dos líneas mal: la de crear y la de la ruta desconocida. Las otras cuatro no cambian.",
        hints: [
          "Hay dos líneas mal: la de crear y la de la ruta desconocida. Las otras cuatro no cambian.",
          "Pregunta primero si `resource` está en `RUTAS`. Solo si está tiene sentido mirar si el método aparece en su conjunto.",
        ],
        edgeCases: ["método no admitido en una ruta conocida", "ruta mal escrita", "colección sin filas"],
        tests: "Seis peticiones a `status_for`: crear 201, listar 200, salud 200, job ausente 404, borrar la colección 405 y ruta desconocida 404.",
        feedback:
          "Crear responde 201 porque el recurso ya existe cuando sale la respuesta. `ruta_desconocida` responde 404: con un 405, el cliente probaría otros métodos sobre una dirección mal escrita.",
        retrospective:
          "El orden de las preguntas importa: primero la ruta, después el método. Pregunta: ¿qué línea cambia si devuelves 201 en todos los `POST` sin mirar la ruta? En E2 usarás la matriz para revisar tráfico ya registrado.",
        starterCode: {
          language: 'python',
          title: "s41-t1-a-e1.py",
          code: `# CASO-ARE-041-1A · código de estado de cada petición (sintético)
# DEFECT: crear parece una lectura y una ruta desconocida parece un método no admitido
RUTAS = {"/v1/jobs": {"GET", "POST"}, "/v1/health": {"GET"}}

def status_for(method: str, resource: str, *, item_exists: bool = True) -> int:
    if resource.startswith("/v1/jobs/"):
        if method != "GET":
            return 405
        return 200 if item_exists else 404
    if resource not in RUTAS or method not in RUTAS[resource]:
        return 405
    return 200

casos = {
    "crear": ("POST", "/v1/jobs", True),
    "listar_vacia": ("GET", "/v1/jobs", True),
    "salud": ("GET", "/v1/health", True),
    "job_ausente": ("GET", "/v1/jobs/job-404", False),
    "metodo_no_admitido": ("DELETE", "/v1/jobs", True),
    "ruta_desconocida": ("POST", "/v1/job", True),
}
for nombre, (method, resource, existe) in casos.items():
    print("S41-T1-A", nombre, status_for(method, resource, item_exists=existe))
meets_contract = status_for("POST", "/v1/jobs") != status_for("GET", "/v1/jobs")
print("crear se distingue de leer", meets_contract)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t1-a-e1.py",
          code: `RUTAS = {"/v1/jobs": {"GET", "POST"}, "/v1/health": {"GET"}}

def status_for(method: str, resource: str, *, item_exists: bool = True) -> int:
    if resource.startswith("/v1/jobs/"):
        if method != "GET":
            return 405
        return 200 if item_exists else 404
    if resource not in RUTAS:
        return 404
    if method not in RUTAS[resource]:
        return 405
    return 201 if method == "POST" else 200

casos = {
    "crear": ("POST", "/v1/jobs", True),
    "listar_vacia": ("GET", "/v1/jobs", True),
    "salud": ("GET", "/v1/health", True),
    "job_ausente": ("GET", "/v1/jobs/job-404", False),
    "metodo_no_admitido": ("DELETE", "/v1/jobs", True),
    "ruta_desconocida": ("POST", "/v1/job", True),
}
for nombre, (method, resource, existe) in casos.items():
    print("S41-T1-A", nombre, status_for(method, resource, item_exists=existe))
meets_contract = status_for("POST", "/v1/jobs") != status_for("GET", "/v1/jobs")
print("crear se distingue de leer", meets_contract)
`,
          output: `S41-T1-A crear 201
S41-T1-A listar_vacia 200
S41-T1-A salud 200
S41-T1-A job_ausente 404
S41-T1-A metodo_no_admitido 405
S41-T1-A ruta_desconocida 404
crear se distingue de leer True`,
        },
      },
      {
        id: "S41-T1-A-E2",
        subtopicId: "S41-T1-A",
        kind: "independent",
        title: "Auditar create con assess de status",
        preamble:
          "- **Contexto:** revisas el registro de tráfico del servicio. Hay respuestas correctas, un create con 200, un job ausente respondido con 200, otro que existe respondido con 404 y fichas sin código.\n- **Meta:** que `assess` compare el código observado con el esperado y señale los huecos.\n- **Éxito:** un 404 legítimo recibe `PASS`, igual que un 201.\n- **Límites:** `esperado` ya es correcta y no se toca; no inventes el código que falta.",
        instruction:
          "S41-T1-A-E2 · 1. Ejecuta el starter: aprueba cualquier respuesta que no sea un error.\n2. Haz que un campo vacío (`None`) cuente como hueco, igual que uno ausente.\n3. Compara `status` con lo que devuelve `esperado(record)`.\n4. Salida: una línea por caso con `PASS`, `RETURN_CORRECT_HTTP_STATUS` o `MISSING:status`.",
        hint: "Que el código indique éxito no dice si es el que tocaba.",
        hints: [
          "Que el código indique éxito no dice si es el que tocaba.",
          "`record.get(k) in (None, \"\")` detecta el campo ausente y el vacío. No uses `not record.get(k)`: `item_exists` puede valer `False` y ese dato es válido.",
        ],
        edgeCases: ["código vacío", "`item_exists` en `False`, que es un dato y no un hueco", "404 correcto"],
        tests: "Siete casos: dos `PASS` (201 al crear, 404 de un job ausente), tres `RETURN_CORRECT_HTTP_STATUS` y dos `MISSING:status`.",
        feedback:
          "`ausente_404` pasa porque el código describe lo ocurrido: un 404 puede ser la respuesta correcta. `ausente_200` falla aunque parezca un éxito, porque el cliente mostraría un job que no existe.",
        retrospective:
          "El revisor compara con lo esperado, no con «bueno» o «malo». Pregunta: ¿qué línea cambia si cuentas `False` como hueco? En E3 la ficha también puede traer una ruta mal nombrada.",
        starterCode: {
          language: 'python',
          title: "s41-t1-a-e2.py",
          code: `# CASO-ARE-041-1A · revisar códigos de estado registrados (sintético)
# DEFECT: aprueba todo lo que no parece un error y no ve los campos vacíos
def esperado(record: dict) -> int:
    if record["method"] == "POST":
        return 201
    return 200 if record["item_exists"] else 404

def assess(record: dict) -> str:
    required = {"case_id", "method", "resource", "item_exists", "status"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["status"] in (200, 201) else "RETURN_CORRECT_HTTP_STATUS"

base = {"case_id": "CASO-ARE-041-1A", "method": "POST", "resource": "/v1/jobs", "item_exists": True, "status": 201}
leer_ausente = {**base, "method": "GET", "resource": "/v1/jobs/job-404", "item_exists": False}
casos = {
    "create_201": base,
    "create_200": {**base, "status": 200},
    "ausente_404": {**leer_ausente, "status": 404},
    "ausente_200": {**leer_ausente, "status": 200},
    "existente_404": {**leer_ausente, "item_exists": True, "status": 404},
    "sin_campo_status": {k: v for k, v in base.items() if k != "status"},
    "status_vacio": {**base, "status": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t1-a-e2.py",
          code: `def esperado(record: dict) -> int:
    if record["method"] == "POST":
        return 201
    return 200 if record["item_exists"] else 404

def assess(record: dict) -> str:
    required = {"case_id", "method", "resource", "item_exists", "status"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["status"] == esperado(record) else "RETURN_CORRECT_HTTP_STATUS"

base = {"case_id": "CASO-ARE-041-1A", "method": "POST", "resource": "/v1/jobs", "item_exists": True, "status": 201}
leer_ausente = {**base, "method": "GET", "resource": "/v1/jobs/job-404", "item_exists": False}
casos = {
    "create_201": base,
    "create_200": {**base, "status": 200},
    "ausente_404": {**leer_ausente, "status": 404},
    "ausente_200": {**leer_ausente, "status": 200},
    "existente_404": {**leer_ausente, "item_exists": True, "status": 404},
    "sin_campo_status": {k: v for k, v in base.items() if k != "status"},
    "status_vacio": {**base, "status": None},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `create_201 PASS
create_200 RETURN_CORRECT_HTTP_STATUS
ausente_404 PASS
ausente_200 RETURN_CORRECT_HTTP_STATUS
existente_404 RETURN_CORRECT_HTTP_STATUS
sin_campo_status MISSING:status
status_vacio MISSING:status`,
        },
      },
      {
        id: "S41-T1-A-E3",
        subtopicId: "S41-T1-A",
        kind: "transfer",
        title: "Gate fail-closed de status HTTP",
        preamble:
          "- **Contexto:** antes de publicar la API, cada ficha de tráfico decide si el contrato sigue. *Fail-closed* significa que, ante la duda, no se aprueba. Una ruta nueva se llama `/v1/create-jobs`.\n- **Meta:** que `decide` devuelva `CONTINUE`, `RETURN_CORRECT_HTTP_STATUS` o `REVIEW_RESOURCE_SEMANTICS`.\n- **Éxito:** la ruta con verbo se revisa aunque su código sea 201.\n- **Límites:** un hueco no aprueba; `RECURSOS` contiene los únicos nombres acordados.",
        instruction:
          "S41-T1-A-E3 · 1. Ejecuta el starter: deja seguir las fichas incompletas y no mira el nombre del recurso.\n2. Con cualquier hueco, devuelve `REVIEW_RESOURCE_SEMANTICS`.\n3. Haz lo mismo si el nombre que sigue a `/v1/` no está en `RECURSOS`.\n4. Con la ficha completa y bien nombrada, compara el código con `esperado(record)`.\n5. Salida: una decisión por caso.",
        hint: "Corregir el código de una ruta que va a cambiar de nombre es trabajo perdido: revisa el nombre antes.",
        hints: [
          "Corregir el código de una ruta que va a cambiar de nombre es trabajo perdido: revisa el nombre antes.",
          "`\"/v1/jobs/job-404\".split(\"/\")` da `['', 'v1', 'jobs', 'job-404']`, así que el nombre del recurso está en la posición 2.",
        ],
        edgeCases: ["ruta con verbo y además código incorrecto", "código vacío", "lectura de un ítem"],
        tests: "Seis casos: dos `CONTINUE`, un `RETURN_CORRECT_HTTP_STATUS` y tres `REVIEW_RESOURCE_SEMANTICS`.",
        feedback:
          "`verbo_en_ruta` tiene un 201 correcto y aun así se revisa: publicarla obligaría a mantener ese nombre para siempre. `verbo_y_200` tiene dos problemas y recibe primero el que cambia la ruta.",
        retrospective:
          "Un dato que falta no es permiso para seguir. Pregunta: ¿qué caso pasaría a `CONTINUE` si buscaras `\"jobs\" in resource`, sin separar la ruta? En T1-B el mismo `POST` llega dos veces.",
        starterCode: {
          language: 'python',
          title: "s41-t1-a-e3.py",
          code: `# CASO-ARE-041-1A · decidir si el contrato HTTP sigue (sintético)
# DEFECT: lo incompleto sigue adelante y el nombre de la ruta no se revisa
RECURSOS = {"jobs", "health"}

def esperado(record: dict) -> int:
    if record["method"] == "POST":
        return 201
    return 200 if record["item_exists"] else 404

def decide(record: dict) -> str:
    required = {"case_id", "method", "resource", "item_exists", "status"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["status"] == esperado(record) else "RETURN_CORRECT_HTTP_STATUS"

base = {"case_id": "CASO-ARE-041-1A", "method": "POST", "resource": "/v1/jobs", "item_exists": True, "status": 201}
casos = {
    "create_201": base,
    "leer_item": {**base, "method": "GET", "resource": "/v1/jobs/job-1", "status": 200},
    "create_200": {**base, "status": 200},
    "verbo_en_ruta": {**base, "resource": "/v1/create-jobs"},
    "verbo_y_200": {**base, "resource": "/v1/create-jobs", "status": 200},
    "status_vacio": {**base, "status": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t1-a-e3.py",
          code: `RECURSOS = {"jobs", "health"}

def esperado(record: dict) -> int:
    if record["method"] == "POST":
        return 201
    return 200 if record["item_exists"] else 404

def decide(record: dict) -> str:
    required = {"case_id", "method", "resource", "item_exists", "status"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing or record["resource"].split("/")[2] not in RECURSOS:
        return "REVIEW_RESOURCE_SEMANTICS"
    return "CONTINUE" if record["status"] == esperado(record) else "RETURN_CORRECT_HTTP_STATUS"

base = {"case_id": "CASO-ARE-041-1A", "method": "POST", "resource": "/v1/jobs", "item_exists": True, "status": 201}
casos = {
    "create_201": base,
    "leer_item": {**base, "method": "GET", "resource": "/v1/jobs/job-1", "status": 200},
    "create_200": {**base, "status": 200},
    "verbo_en_ruta": {**base, "resource": "/v1/create-jobs"},
    "verbo_y_200": {**base, "resource": "/v1/create-jobs", "status": 200},
    "status_vacio": {**base, "status": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `create_201 CONTINUE
leer_item CONTINUE
create_200 RETURN_CORRECT_HTTP_STATUS
verbo_en_ruta REVIEW_RESOURCE_SEMANTICS
verbo_y_200 REVIEW_RESOURCE_SEMANTICS
status_vacio REVIEW_RESOURCE_SEMANTICS`,
        },
      },
      {
        id: "S41-T1-B-E1",
        subtopicId: "S41-T1-B",
        kind: "guided",
        title: "Store de Idempotency-Key sin duplicar",
        preamble:
          "- **Contexto:** en `CASO-ARE-041-1B` un cliente reintenta el mismo `POST` y el servicio crea otro job. Otro cliente usa por casualidad la misma clave.\n- **Meta:** que `idempotent_create` devuelva `created`, `replay` o `conflict` y guarde cada pedido una vez.\n- **Éxito:** cinco llamadas dejan dos jobs, uno por cliente.\n- **Límites:** no cambies la clave que envía el cliente ni compares solo la clave.",
        instruction:
          "S41-T1-B-E1 · 1. Ejecuta el starter y mira cuántos jobs quedan.\n2. Busca el pedido por cliente y clave antes de guardar.\n3. Si ya existe, compara el cuerpo guardado con el recibido.\n4. Si no existe, guárdalo una sola vez.\n5. Salida: la etiqueta de cada llamada y el total de jobs, que debe ser uno por cliente.",
        hint: "El índice del registro necesita dos datos: quién pide y con qué clave.",
        hints: [
          "El índice del registro necesita dos datos: quién pide y con qué clave.",
          "Una tupla `(cliente, clave)` sirve como clave de un diccionario. Dos diccionarios con los mismos pares son iguales aunque cambie el orden.",
        ],
        edgeCases: ["mismo cuerpo con los campos en otro orden", "misma clave con otro cuerpo", "misma clave de otro cliente"],
        tests: "Cinco llamadas con la clave `idem-are-1`: `created`, `replay`, `replay`, `conflict` y `created`; al final hay 2 jobs.",
        feedback:
          "El tercer pedido trae los campos en otro orden y sigue siendo el mismo. El conflicto no guarda nada, y el cliente `cli-b` crea el suyo, porque su operación es otra. El total de jobs confirma lo que dicen las etiquetas.",
        retrospective:
          "Una etiqueta correcta con el total mal esconde un duplicado. Pregunta: ¿qué llamada cambiaría si el índice fuera solo la clave, y qué vería `cli-b`? En E2 revisas registros de reintentos ajenos.",
        starterCode: {
          language: 'python',
          title: "s41-t1-b-e1.py",
          code: `# CASO-ARE-041-1B · reintentos con Idempotency-Key (sintético)
# DEFECT: nunca consulta el registro, así que cada reintento guarda otro job
def idempotent_create(store: dict, cliente: str, clave: str, body: dict) -> str:
    store[(cliente, clave, len(store))] = body
    return "created"

store = {}
llamadas = [
    ("primera", "cli-a", {"name": "er-run", "priority": "normal"}),
    ("reintento", "cli-a", {"name": "er-run", "priority": "normal"}),
    ("otro_orden", "cli-a", {"priority": "normal", "name": "er-run"}),
    ("otro_cuerpo", "cli-a", {"name": "er-run", "priority": "high"}),
    ("otro_cliente", "cli-b", {"name": "er-run", "priority": "normal"}),
]
for nombre, cliente, body in llamadas:
    print("S41-T1-B", nombre, idempotent_create(store, cliente, "idem-are-1", body))
meets_contract = len(store) == len({cliente for _, cliente, _ in llamadas})
print("un job por cliente", meets_contract, len(store))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t1-b-e1.py",
          code: `def idempotent_create(store: dict, cliente: str, clave: str, body: dict) -> str:
    indice = (cliente, clave)
    if indice in store:
        return "replay" if store[indice] == body else "conflict"
    store[indice] = body
    return "created"

store = {}
llamadas = [
    ("primera", "cli-a", {"name": "er-run", "priority": "normal"}),
    ("reintento", "cli-a", {"name": "er-run", "priority": "normal"}),
    ("otro_orden", "cli-a", {"priority": "normal", "name": "er-run"}),
    ("otro_cuerpo", "cli-a", {"name": "er-run", "priority": "high"}),
    ("otro_cliente", "cli-b", {"name": "er-run", "priority": "normal"}),
]
for nombre, cliente, body in llamadas:
    print("S41-T1-B", nombre, idempotent_create(store, cliente, "idem-are-1", body))
meets_contract = len(store) == len({cliente for _, cliente, _ in llamadas})
print("un job por cliente", meets_contract, len(store))
`,
          output: `S41-T1-B primera created
S41-T1-B reintento replay
S41-T1-B otro_orden replay
S41-T1-B otro_cuerpo conflict
S41-T1-B otro_cliente created
un job por cliente True 2`,
        },
      },
      {
        id: "S41-T1-B-E2",
        subtopicId: "S41-T1-B",
        kind: "independent",
        title: "Auditar hash, effects y versión",
        preamble:
          "- **Contexto:** cada ficha resume un reintento: la huella recibida, la guardada, la respuesta dada (`label`) y cuántos jobs hay en total para esa clave (`effects`). También guarda el cursor del último listado y la versión.\n- **Meta:** que `assess` nombre el problema de cada ficha.\n- **Éxito:** un conflicto bien respondido recibe `PASS`.\n- **Límites:** un cursor `offset:20` no es keyset; no des por hecha la versión que falta.",
        instruction:
          "S41-T1-B-E2 · 1. Ejecuta el starter: solo mira si las huellas coinciden.\n2. Calcula la etiqueta correcta: huellas iguales, `replay`; distintas, `conflict`.\n3. Con otra etiqueta, devuelve `RETURN_IDEMPOTENCY_CONFLICT` o `REPLAY_STORED_RESPONSE`, la que debió darse.\n4. Más de un efecto también exige `REPLAY_STORED_RESPONSE`, y un cursor que no empieza por `job-` exige `USE_KEYSET_CURSOR`.\n5. Salida: una línea por caso.",
        hint: "Huellas distintas no son un error del servicio: lo que importa es qué respondió.",
        hints: [
          "Huellas distintas no son un error del servicio: lo que importa es qué respondió.",
          "Un diccionario o dos `if` bastan: si las huellas difieren y la etiqueta no es `conflict`, falta el conflicto. Si coinciden y la etiqueta no es `replay`, o hay más de un efecto, faltó devolver lo guardado.",
        ],
        edgeCases: ["conflicto correcto", "etiqueta `replay` con dos efectos", "versión ausente"],
        tests: "Siete casos: dos `PASS`, un `RETURN_IDEMPOTENCY_CONFLICT`, dos `REPLAY_STORED_RESPONSE`, un `USE_KEYSET_CURSOR` y un `MISSING:version`.",
        feedback:
          "`conflicto_callado` devolvió la respuesta de otro cuerpo y el cliente creyó que su cambio se aplicó. `duplicado` lleva la etiqueta correcta y dos jobs: por eso se cuenta el efecto y no solo se lee la etiqueta.",
        retrospective:
          "La auditoría cruza lo que el servicio dijo con lo que hizo. Pregunta: ¿qué tres fichas aprobaría por error un revisor que solo compara huellas? En E3 la decisión se toma antes de crear.",
        starterCode: {
          language: 'python',
          title: "s41-t1-b-e2.py",
          code: `# CASO-ARE-041-1B · revisar reintentos registrados (sintético)
# DEFECT: solo compara huellas; no mira la respuesta, los efectos ni el cursor
def assess(record: dict) -> str:
    required = {"case_id", "request_hash", "stored_hash", "label", "effects", "cursor", "version"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["request_hash"] != record["stored_hash"]:
        return "RETURN_IDEMPOTENCY_CONFLICT"
    return "PASS"

base = {
    "case_id": "CASO-ARE-041-1B", "request_hash": "abc", "stored_hash": "abc", "label": "replay",
    "effects": 1, "cursor": "job-020", "version": "v1",
}
casos = {
    "reintento_sano": base,
    "conflicto_sano": {**base, "request_hash": "xyz", "label": "conflict"},
    "conflicto_callado": {**base, "request_hash": "xyz"},
    "duplicado": {**base, "effects": 2},
    "creado_otra_vez": {**base, "label": "created"},
    "cursor_offset": {**base, "cursor": "offset:20"},
    "sin_version": {k: v for k, v in base.items() if k != "version"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t1-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "request_hash", "stored_hash", "label", "effects", "cursor", "version"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    mismo_cuerpo = record["request_hash"] == record["stored_hash"]
    if not mismo_cuerpo and record["label"] != "conflict":
        return "RETURN_IDEMPOTENCY_CONFLICT"
    if record["effects"] > 1 or (mismo_cuerpo and record["label"] != "replay"):
        return "REPLAY_STORED_RESPONSE"
    if not record["cursor"].startswith("job-"):
        return "USE_KEYSET_CURSOR"
    return "PASS"

base = {
    "case_id": "CASO-ARE-041-1B", "request_hash": "abc", "stored_hash": "abc", "label": "replay",
    "effects": 1, "cursor": "job-020", "version": "v1",
}
casos = {
    "reintento_sano": base,
    "conflicto_sano": {**base, "request_hash": "xyz", "label": "conflict"},
    "conflicto_callado": {**base, "request_hash": "xyz"},
    "duplicado": {**base, "effects": 2},
    "creado_otra_vez": {**base, "label": "created"},
    "cursor_offset": {**base, "cursor": "offset:20"},
    "sin_version": {k: v for k, v in base.items() if k != "version"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `reintento_sano PASS
conflicto_sano PASS
conflicto_callado RETURN_IDEMPOTENCY_CONFLICT
duplicado REPLAY_STORED_RESPONSE
creado_otra_vez REPLAY_STORED_RESPONSE
cursor_offset USE_KEYSET_CURSOR
sin_version MISSING:version`,
        },
      },
      {
        id: "S41-T1-B-E3",
        subtopicId: "S41-T1-B",
        kind: "transfer",
        title: "Reintentos: continue, conflict o replay",
        preamble:
          "- **Contexto:** ahora la decisión ocurre antes de crear. El servicio consulta su registro, que ya tiene un pedido de `cli-a`, y decide qué hacer con cada petición.\n- **Meta:** que `decide` devuelva `CONTINUE` (crear), `REPLAY_STORED_RESPONSE` o `RETURN_IDEMPOTENCY_CONFLICT`.\n- **Éxito:** el reintento devuelve lo guardado y no vuelve a crear.\n- **Límites:** el índice combina cliente, operación y clave; no modifiques el registro.",
        instruction:
          "S41-T1-B-E3 · 1. Ejecuta el starter: crea siempre que el cuerpo coincide, justo cuando es un reintento.\n2. Busca la huella guardada para ese cliente, esa operación y esa clave.\n3. Sin huella guardada, se crea. Con la misma, se repite la respuesta. Con otra, es conflicto.\n4. Salida: una decisión por petición.",
        hint: "Son tres situaciones: no hay registro, hay uno igual o hay uno distinto. La primera no se puede deducir comparando huellas.",
        hints: [
          "Son tres situaciones: no hay registro, hay uno igual o hay uno distinto. La primera no se puede deducir comparando huellas.",
          "`REGISTRO.get(indice)` devuelve `None` cuando no hay registro. El índice es la misma tupla de tres datos con la que está escrito `REGISTRO`.",
        ],
        edgeCases: ["clave nueva", "misma clave de otro cliente", "misma clave en otra operación"],
        tests: "Cinco peticiones contra un registro con una fila: tres `CONTINUE`, un `REPLAY_STORED_RESPONSE` y un `RETURN_IDEMPOTENCY_CONFLICT`.",
        feedback:
          "`otro_cliente` y `otra_operacion` crean, porque la clave repetida pertenece a otro pedido. Si buscas solo por clave, el servicio entregaría a `cli-b` la respuesta de `cli-a`.",
        retrospective:
          "`CONTINUE` significa que todavía no se ha hecho nada. Pregunta: ¿por qué responder `CONTINUE` a un reintento es el error más caro de los tres? En T2 este `POST` se reparte entre handler y dominio.",
        starterCode: {
          language: 'python',
          title: "s41-t1-b-e3.py",
          code: `# CASO-ARE-041-1B · decidir antes de crear (sintético)
# DEFECT: confunde «mismo cuerpo» con «se puede crear» y busca solo por clave
REGISTRO = {("cli-a", "POST /v1/jobs", "idem-are-1"): "abc"}

def decide(record: dict) -> str:
    guardadas = {clave: huella for (_, _, clave), huella in REGISTRO.items()}
    previa = guardadas.get(record["key"], record["request_hash"])
    if previa == record["request_hash"]:
        return "CONTINUE"
    return "RETURN_IDEMPOTENCY_CONFLICT"

base = {"case_id": "CASO-ARE-041-1B", "client": "cli-a", "operation": "POST /v1/jobs", "key": "idem-are-1", "request_hash": "abc"}
casos = {
    "clave_nueva": {**base, "key": "idem-are-2"},
    "reintento": base,
    "otro_cuerpo": {**base, "request_hash": "xyz"},
    "otro_cliente": {**base, "client": "cli-b"},
    "otra_operacion": {**base, "operation": "POST /v1/exports", "request_hash": "xyz"},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t1-b-e3.py",
          code: `REGISTRO = {("cli-a", "POST /v1/jobs", "idem-are-1"): "abc"}

def decide(record: dict) -> str:
    previa = REGISTRO.get((record["client"], record["operation"], record["key"]))
    if previa is None:
        return "CONTINUE"
    if previa == record["request_hash"]:
        return "REPLAY_STORED_RESPONSE"
    return "RETURN_IDEMPOTENCY_CONFLICT"

base = {"case_id": "CASO-ARE-041-1B", "client": "cli-a", "operation": "POST /v1/jobs", "key": "idem-are-1", "request_hash": "abc"}
casos = {
    "clave_nueva": {**base, "key": "idem-are-2"},
    "reintento": base,
    "otro_cuerpo": {**base, "request_hash": "xyz"},
    "otro_cliente": {**base, "client": "cli-b"},
    "otra_operacion": {**base, "operation": "POST /v1/exports", "request_hash": "xyz"},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `clave_nueva CONTINUE
reintento REPLAY_STORED_RESPONSE
otro_cuerpo RETURN_IDEMPOTENCY_CONFLICT
otro_cliente CONTINUE
otra_operacion CONTINUE`,
        },
      },
      {
        id: "S41-T2-A-E1",
        subtopicId: "S41-T2-A",
        kind: "guided",
        title: "Handler delgado con store inyectable",
        preamble:
          "- **Contexto:** en `CASO-ARE-041-2A` las pruebas pasan un almacén falso, pero los jobs aparecen en el almacén global y llevan un código HTTP dentro.\n- **Meta:** que `create_job` reciba el almacén y que `thin_handler` solo conecte las piezas.\n- **Éxito:** cada almacén falso recibe su job y `GLOBAL` queda vacío.\n- **Límites:** no guardes códigos HTTP en el dominio ni dejes que el cliente fije `job_id`.",
        instruction:
          "S41-T2-A-E1 · 1. Ejecuta el starter y mira dónde terminan los jobs.\n2. Añade `store` como primer parámetro de `create_job` y guarda ahí el job.\n3. Quita `status_code` y escribe `job_id` después de copiar el cuerpo.\n4. Haz que `thin_handler` llame a `get_store` y pase el resultado.\n5. Salida: jobs por almacén, campos guardados e identificador del segundo job.",
        hint: "`thin_handler` recibe `get_store` y nunca lo llama. Por eso los almacenes falsos quedan vacíos.",
        hints: [
          "`thin_handler` recibe `get_store` y nunca lo llama. Por eso los almacenes falsos quedan vacíos.",
          "En `{**body, \"job_id\": ...}` gana lo que va al final. El handler puede quedar en una línea: llama al dominio con `get_store()` y `body`.",
        ],
        edgeCases: ["dos almacenes distintos", "un cuerpo que trae su propio `job_id`"],
        tests: "Dos llamadas con almacenes falsos: 1 job en cada uno, 0 en `GLOBAL`, campos `job_id` y `name`, y `job-1` como identificador del segundo.",
        feedback:
          "Los dos almacenes crecen por separado, y eso demuestra que la dependencia llega desde fuera. El segundo cuerpo traía `job-999` y quedó `job-1`: el servidor asigna los identificadores.",
        retrospective:
          "Una prueba que escribe en el almacén global puede pasar hoy y fallar mañana, según el orden. Pregunta: ¿por qué una sola llamada no distingue un almacén inyectado de uno global? En E2 revisas handlers ajenos.",
        starterCode: {
          language: 'python',
          title: "s41-t2-a-e1.py",
          code: `# CASO-ARE-041-2A · handler, dominio y almacén (sintético)
# DEFECT: el dominio elige su almacén y mezcla HTTP con los datos
GLOBAL = []

def create_job(body: dict) -> dict:
    job = {"job_id": f"job-{len(GLOBAL) + 1}", "status_code": 201, **body}
    GLOBAL.append(job)
    return job

def thin_handler(get_store, body: dict) -> dict:
    return create_job(body)

mem_a, mem_b = [], []
uno = thin_handler(lambda: mem_a, {"name": "er-run"})
dos = thin_handler(lambda: mem_b, {"name": "otro", "job_id": "job-999"})
print("S41-T2-A jobs", len(mem_a), len(mem_b), "global", len(GLOBAL))
print("S41-T2-A campos", sorted(uno))
print("S41-T2-A segundo", dos["job_id"])
meets_contract = uno in mem_a and dos in mem_b
print("cada job está en su almacén", meets_contract)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t2-a-e1.py",
          code: `GLOBAL = []

def create_job(store: list, body: dict) -> dict:
    job = {**body, "job_id": f"job-{len(store) + 1}"}
    store.append(job)
    return job

def thin_handler(get_store, body: dict) -> dict:
    return create_job(get_store(), body)

mem_a, mem_b = [], []
uno = thin_handler(lambda: mem_a, {"name": "er-run"})
dos = thin_handler(lambda: mem_b, {"name": "otro", "job_id": "job-999"})
print("S41-T2-A jobs", len(mem_a), len(mem_b), "global", len(GLOBAL))
print("S41-T2-A campos", sorted(uno))
print("S41-T2-A segundo", dos["job_id"])
meets_contract = uno in mem_a and dos in mem_b
print("cada job está en su almacén", meets_contract)
`,
          output: `S41-T2-A jobs 1 1 global 0
S41-T2-A campos ['job_id', 'name']
S41-T2-A segundo job-1
cada job está en su almacén True`,
        },
      },
      {
        id: "S41-T2-A-E2",
        subtopicId: "S41-T2-A",
        kind: "independent",
        title: "Medir si el handler se engordó",
        preamble:
          "- **Contexto:** el equipo acordó dos señales para la revisión de código. Un handler es delgado si tiene 5 líneas o menos y llama al dominio. La frontera está sana si el almacén se inyecta y el dominio no importa HTTP.\n- **Meta:** que `assess` devuelva `PASS`, `THIN_THE_HANDLER`, `REVIEW_DEPENDENCY_BOUNDARY` o `MISSING:campo`.\n- **Éxito:** cada una de las cuatro señales cambia el resultado por sí sola.\n- **Límites:** `False` es un dato; no lo cuentes como hueco.",
        instruction:
          "S41-T2-A-E2 · 1. Ejecuta el starter: solo mira las líneas y con un límite de 20.\n2. Aplica el límite acordado y exige que el handler llame al dominio.\n3. Comprueba después las dos señales de la frontera.\n4. Salida: una línea por caso.",
        hint: "Un handler de tres líneas que no llama al dominio tampoco cumple su trabajo.",
        hints: [
          "Un handler de tres líneas que no llama al dominio tampoco cumple su trabajo.",
          "Primera pregunta: `handler_lines > 5` o `not domain_called`. Segunda: `not dependency_injectable` o `domain_imports_http`.",
        ],
        edgeCases: ["exactamente 5 líneas", "handler corto que no llama al dominio", "dominio que importa HTTP"],
        tests: "Siete casos: dos `PASS`, incluido el de 5 líneas, dos `THIN_THE_HANDLER`, dos `REVIEW_DEPENDENCY_BOUNDARY` y un `MISSING:domain_called`.",
        feedback:
          "`corto_sin_dominio` muestra que contar líneas no basta: el handler hace la regla por su cuenta. `dominio_con_http` tiene un handler impecable y aun así no se puede probar el dominio sin el framework.",
        retrospective:
          "Las líneas son una señal acordada por el equipo, no una ley de diseño. Pregunta: ¿qué caso cambia si escribes `< 5`? En E3 una señal puede faltar.",
        starterCode: {
          language: 'python',
          title: "s41-t2-a-e2.py",
          code: `# CASO-ARE-041-2A · revisar capas en una revisión de código (sintético)
# DEFECT: solo mira las líneas y con otro límite
def assess(record: dict) -> str:
    required = {"case_id", "handler_lines", "dependency_injectable", "domain_imports_http", "domain_called"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    return "THIN_THE_HANDLER" if record["handler_lines"] > 20 else "PASS"

base = {
    "case_id": "CASO-ARE-041-2A", "handler_lines": 4, "dependency_injectable": True,
    "domain_imports_http": False, "domain_called": True,
}
casos = {
    "delgado": base,
    "en_el_limite": {**base, "handler_lines": 5},
    "gordo": {**base, "handler_lines": 12},
    "corto_sin_dominio": {**base, "domain_called": False},
    "sin_inyeccion": {**base, "dependency_injectable": False},
    "dominio_con_http": {**base, "domain_imports_http": True},
    "sin_dato_dominio": {k: v for k, v in base.items() if k != "domain_called"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t2-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "handler_lines", "dependency_injectable", "domain_imports_http", "domain_called"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["handler_lines"] > 5 or not record["domain_called"]:
        return "THIN_THE_HANDLER"
    if not record["dependency_injectable"] or record["domain_imports_http"]:
        return "REVIEW_DEPENDENCY_BOUNDARY"
    return "PASS"

base = {
    "case_id": "CASO-ARE-041-2A", "handler_lines": 4, "dependency_injectable": True,
    "domain_imports_http": False, "domain_called": True,
}
casos = {
    "delgado": base,
    "en_el_limite": {**base, "handler_lines": 5},
    "gordo": {**base, "handler_lines": 12},
    "corto_sin_dominio": {**base, "domain_called": False},
    "sin_inyeccion": {**base, "dependency_injectable": False},
    "dominio_con_http": {**base, "domain_imports_http": True},
    "sin_dato_dominio": {k: v for k, v in base.items() if k != "domain_called"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `delgado PASS
en_el_limite PASS
gordo THIN_THE_HANDLER
corto_sin_dominio THIN_THE_HANDLER
sin_inyeccion REVIEW_DEPENDENCY_BOUNDARY
dominio_con_http REVIEW_DEPENDENCY_BOUNDARY
sin_dato_dominio MISSING:domain_called`,
        },
      },
      {
        id: "S41-T2-A-E3",
        subtopicId: "S41-T2-A",
        kind: "transfer",
        title: "Review: adelgazar o revisar boundary",
        preamble:
          "- **Contexto:** ahora la revisión bloquea o deja pasar un cambio. La herramienta que mide el código a veces no logra analizar el dominio y deja `None`.\n- **Meta:** que `decide` devuelva `CONTINUE`, `THIN_THE_HANDLER` o `REVIEW_DEPENDENCY_BOUNDARY`.\n- **Éxito:** un `None` en el dominio pide revisar la frontera y nunca aprueba.\n- **Límites:** si hay dos problemas, la frontera va primero.",
        instruction:
          "S41-T2-A-E3 · 1. Ejecuta el starter: `None` se comporta como `False` y deja pasar el cambio.\n2. Ante cualquier hueco, pide revisar la frontera.\n3. Comprueba la frontera antes que el tamaño del handler.\n4. Salida: una decisión por caso.",
        hint: "`not None` es `True`. Por eso «no sé si importa HTTP» parece «no importa HTTP».",
        hints: [
          "`not None` es `True`. Por eso «no sé si importa HTTP» parece «no importa HTTP».",
          "Busca los huecos primero y termina la función ahí. Después comprueba la frontera, y al final las líneas y la llamada al dominio.",
        ],
        edgeCases: ["medición ausente", "handler gordo y dominio con HTTP a la vez"],
        tests: "Seis casos: un `CONTINUE`, dos `THIN_THE_HANDLER` y tres `REVIEW_DEPENDENCY_BOUNDARY`.",
        feedback:
          "`dominio_sin_medir` es el caso delicado: sin mirar el hueco, se aprobaría un dominio que nadie analizó. `gordo_y_con_http` pide primero la frontera, porque adelgazar el handler no separa el dominio de HTTP.",
        retrospective:
          "«No lo sé» y «no» necesitan respuestas distintas. Pregunta: ¿qué caso cambia si inviertes el orden de las dos comprobaciones? En T2-B el cuerpo se valida antes de entrar en el dominio.",
        starterCode: {
          language: 'python',
          title: "s41-t2-a-e3.py",
          code: `# CASO-ARE-041-2A · decidir sobre un cambio de código (sintético)
# DEFECT: una medición que falta cuenta como buena noticia
def decide(record: dict) -> str:
    if record["handler_lines"] > 5 or not record["domain_called"]:
        return "THIN_THE_HANDLER"
    if not record["dependency_injectable"] or record["domain_imports_http"]:
        return "REVIEW_DEPENDENCY_BOUNDARY"
    return "CONTINUE"

base = {
    "case_id": "CASO-ARE-041-2A", "handler_lines": 4, "dependency_injectable": True,
    "domain_imports_http": False, "domain_called": True,
}
casos = {
    "delgado": base,
    "gordo": {**base, "handler_lines": 12},
    "corto_sin_dominio": {**base, "domain_called": False},
    "sin_inyeccion": {**base, "dependency_injectable": False},
    "dominio_sin_medir": {**base, "domain_imports_http": None},
    "gordo_y_con_http": {**base, "handler_lines": 12, "domain_imports_http": True},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t2-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "handler_lines", "dependency_injectable", "domain_imports_http", "domain_called"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing or not record["dependency_injectable"] or record["domain_imports_http"]:
        return "REVIEW_DEPENDENCY_BOUNDARY"
    if record["handler_lines"] > 5 or not record["domain_called"]:
        return "THIN_THE_HANDLER"
    return "CONTINUE"

base = {
    "case_id": "CASO-ARE-041-2A", "handler_lines": 4, "dependency_injectable": True,
    "domain_imports_http": False, "domain_called": True,
}
casos = {
    "delgado": base,
    "gordo": {**base, "handler_lines": 12},
    "corto_sin_dominio": {**base, "domain_called": False},
    "sin_inyeccion": {**base, "dependency_injectable": False},
    "dominio_sin_medir": {**base, "domain_imports_http": None},
    "gordo_y_con_http": {**base, "handler_lines": 12, "domain_imports_http": True},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `delgado CONTINUE
gordo THIN_THE_HANDLER
corto_sin_dominio THIN_THE_HANDLER
sin_inyeccion REVIEW_DEPENDENCY_BOUNDARY
dominio_sin_medir REVIEW_DEPENDENCY_BOUNDARY
gordo_y_con_http REVIEW_DEPENDENCY_BOUNDARY`,
        },
      },
      {
        id: "S41-T2-B-E1",
        subtopicId: "S41-T2-B",
        kind: "guided",
        title: "Validar 422 y redactar la vista",
        preamble:
          "- **Contexto:** en `CASO-ARE-041-2B` el servicio acepta cualquier cuerpo, lo guarda y devuelve el registro completo, con `internal_key` incluida.\n- **Meta:** que `handle` rechace los cuerpos inválidos con 422 y devuelva solo campos públicos.\n- **Éxito:** de cuatro cuerpos se guarda uno, y su respuesta trae cuatro campos.\n- **Límites:** no rellenes valores que el cliente no envió; no borres `internal_key` del almacén.",
        instruction:
          "S41-T2-B-E1 · 1. Ejecuta el starter y cuenta cuántos jobs guarda.\n2. Reúne en una lista los campos inválidos: `name` vacío o ausente, `priority` fuera de `PRIORIDADES`.\n3. Si la lista no está vacía, responde 422 antes de guardar.\n4. Si está vacía, guarda el job y responde 201 con los campos de `PUBLICOS`.\n5. Salida: una línea por cuerpo y el total de jobs guardados.",
        hint: "Decide si el cuerpo es válido antes de tocar `store`. Un rechazo no deja rastro en los datos.",
        hints: [
          "Decide si el cuerpo es válido antes de tocar `store`. Un rechazo no deja rastro en los datos.",
          "`body.get(\"priority\") not in PRIORIDADES` cubre el campo ausente y el valor desconocido. La vista es un diccionario que recorre `PUBLICOS`.",
        ],
        edgeCases: ["`name` vacío", "`priority` ausente", "`priority` con un valor desconocido"],
        tests: "Cuatro cuerpos: uno da 201 con cuatro campos públicos, y tres dan 422 con el campo culpable. El almacén termina con 1 job.",
        feedback:
          "El 422 nombra el campo, así que el cliente puede corregirlo sin escribirte. `internal_key` se queda en el almacén: la respuesta se arma con lo permitido, no quitando lo que hoy recuerdas prohibir.",
        retrospective:
          "Validar y ocultar son dos pasos con motivos distintos. Pregunta: ¿qué línea cambia si solo compruebas que `priority` exista? En E2 revisas respuestas que ya salieron.",
        starterCode: {
          language: 'python',
          title: "s41-t2-b-e1.py",
          code: `# CASO-ARE-041-2B · validar la entrada y limitar la salida (sintético)
# DEFECT: guarda cualquier cuerpo y responde con el registro interno
PRIORIDADES = ("low", "normal", "high")
PUBLICOS = ("job_id", "name", "priority", "status")

def handle(store: list, body: dict):
    job = {**body, "job_id": f"job-{len(store) + 1}", "status": "queued", "internal_key": "k-7"}
    store.append(job)
    return 201, job

store = []
cuerpos = {
    "valido": {"name": "er-run", "priority": "normal"},
    "sin_priority": {"name": "er-run"},
    "priority_rara": {"name": "er-run", "priority": "urgente"},
    "name_vacio": {"name": "", "priority": "low"},
}
for nombre, body in cuerpos.items():
    status, respuesta = handle(store, body)
    print("S41-T2-B", nombre, status, respuesta.get("fields") or sorted(respuesta))
meets_contract = all(job.get("priority") in PRIORIDADES for job in store)
print("jobs guardados", len(store), "todos válidos", meets_contract)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t2-b-e1.py",
          code: `PRIORIDADES = ("low", "normal", "high")
PUBLICOS = ("job_id", "name", "priority", "status")

def handle(store: list, body: dict):
    malos = [] if body.get("name") else ["name"]
    if body.get("priority") not in PRIORIDADES:
        malos.append("priority")
    if malos:
        return 422, {"error": "validation_error", "fields": malos}
    job = {**body, "job_id": f"job-{len(store) + 1}", "status": "queued", "internal_key": "k-7"}
    store.append(job)
    return 201, {campo: job[campo] for campo in PUBLICOS}

store = []
cuerpos = {
    "valido": {"name": "er-run", "priority": "normal"},
    "sin_priority": {"name": "er-run"},
    "priority_rara": {"name": "er-run", "priority": "urgente"},
    "name_vacio": {"name": "", "priority": "low"},
}
for nombre, body in cuerpos.items():
    status, respuesta = handle(store, body)
    print("S41-T2-B", nombre, status, respuesta.get("fields") or sorted(respuesta))
meets_contract = all(job.get("priority") in PRIORIDADES for job in store)
print("jobs guardados", len(store), "todos válidos", meets_contract)
`,
          output: `S41-T2-B valido 201 ['job_id', 'name', 'priority', 'status']
S41-T2-B sin_priority 422 ['priority']
S41-T2-B priority_rara 422 ['priority']
S41-T2-B name_vacio 422 ['name']
jobs guardados 1 todos válidos True`,
        },
      },
      {
        id: "S41-T2-B-E2",
        subtopicId: "S41-T2-B",
        kind: "independent",
        title: "Auditar 422, leak y OpenAPI",
        preamble:
          "- **Contexto:** cada ficha describe una respuesta que ya salió: si la entrada era válida, el código, los campos devueltos y si la documentación OpenAPI coincide.\n- **Meta:** que `assess` devuelva `PASS`, `REJECT_AND_REDACT`, `REGENERATE_OPENAPI` o `MISSING:campo`.\n- **Éxito:** pasan el 201 de una entrada válida y el 422 de una inválida.\n- **Límites:** `INTERNOS` contiene los campos que no pueden salir; `False` es un dato.",
        instruction:
          "S41-T2-B-E2 · 1. Ejecuta el starter: solo mira el código y aprueba únicamente el 201.\n2. Calcula el código esperado: 201 con entrada válida, 422 con entrada inválida.\n3. Si el código no coincide o sale un campo interno, devuelve `REJECT_AND_REDACT`.\n4. Si lo anterior está bien y la documentación no coincide, devuelve `REGENERATE_OPENAPI`.\n5. Salida: una línea por caso.",
        hint: "Un 422 puede ser la respuesta correcta. Compáralo con lo que pedía la entrada.",
        hints: [
          "Un 422 puede ser la respuesta correcta. Compáralo con lo que pedía la entrada.",
          "`INTERNOS.isdisjoint(campos)` es verdadero cuando no comparten ningún elemento, y acepta una lista.",
        ],
        edgeCases: ["rechazo correcto con 422", "campo interno en una respuesta 201", "documentación desactualizada"],
        tests: "Seis casos: dos `PASS`, dos `REJECT_AND_REDACT`, un `REGENERATE_OPENAPI` y un `MISSING:openapi_matches`.",
        feedback:
          "`rechazo_correcto` pasa porque el servicio hizo lo que debía con un cuerpo malo. `fuga` tiene el código correcto y filtra `secret`: el número no dice nada del contenido. `doc_vieja` se arregla en el documento, no en el código.",
        retrospective:
          "Son tres comprobaciones independientes: código, campos y documento. Pregunta: ¿qué dos casos aprobaría alguien que solo mira el código? En E3 dos problemas aparecen juntos.",
        starterCode: {
          language: 'python',
          title: "s41-t2-b-e2.py",
          code: `# CASO-ARE-041-2B · revisar respuestas ya enviadas (sintético)
# DEFECT: mide solo el código y trata todo rechazo como un fallo
INTERNOS = {"secret", "db_pk", "internal_key"}

def assess(record: dict) -> str:
    required = {"case_id", "input_valid", "status", "response_fields", "openapi_matches"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["status"] == 201 else "REJECT_AND_REDACT"

base = {
    "case_id": "CASO-ARE-041-2B", "input_valid": True, "status": 201,
    "response_fields": ["job_id", "status"], "openapi_matches": True,
}
casos = {
    "create_correcto": base,
    "rechazo_correcto": {**base, "input_valid": False, "status": 422, "response_fields": ["error", "fields"]},
    "acepta_invalido": {**base, "input_valid": False},
    "fuga": {**base, "response_fields": ["job_id", "status", "secret"]},
    "doc_vieja": {**base, "openapi_matches": False},
    "sin_dato_openapi": {k: v for k, v in base.items() if k != "openapi_matches"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t2-b-e2.py",
          code: `INTERNOS = {"secret", "db_pk", "internal_key"}

def assess(record: dict) -> str:
    required = {"case_id", "input_valid", "status", "response_fields", "openapi_matches"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    esperado = 201 if record["input_valid"] else 422
    if record["status"] != esperado or not INTERNOS.isdisjoint(record["response_fields"]):
        return "REJECT_AND_REDACT"
    if not record["openapi_matches"]:
        return "REGENERATE_OPENAPI"
    return "PASS"

base = {
    "case_id": "CASO-ARE-041-2B", "input_valid": True, "status": 201,
    "response_fields": ["job_id", "status"], "openapi_matches": True,
}
casos = {
    "create_correcto": base,
    "rechazo_correcto": {**base, "input_valid": False, "status": 422, "response_fields": ["error", "fields"]},
    "acepta_invalido": {**base, "input_valid": False},
    "fuga": {**base, "response_fields": ["job_id", "status", "secret"]},
    "doc_vieja": {**base, "openapi_matches": False},
    "sin_dato_openapi": {k: v for k, v in base.items() if k != "openapi_matches"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `create_correcto PASS
rechazo_correcto PASS
acepta_invalido REJECT_AND_REDACT
fuga REJECT_AND_REDACT
doc_vieja REGENERATE_OPENAPI
sin_dato_openapi MISSING:openapi_matches`,
        },
      },
      {
        id: "S41-T2-B-E3",
        subtopicId: "S41-T2-B",
        kind: "transfer",
        title: "PR: rechazar leak o regenerar OpenAPI",
        preamble:
          "- **Contexto:** en una *pull request* (PR), la propuesta de cambio que otro revisa antes de unirla, llegan fichas con la comparación de OpenAPI sin hacer (`None`) o con dos problemas.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REJECT_AND_REDACT` o `REGENERATE_OPENAPI`.\n- **Éxito:** una fuga se frena aunque nadie haya comparado la documentación.\n- **Límites:** sin comparación no se aprueba; no des por buena una lista de campos ausente.",
        instruction:
          "S41-T2-B-E3 · 1. Ejecuta el starter: atiende la documentación antes que la fuga.\n2. Comprueba primero el código y los campos internos. Si `response_fields` es `None`, no puedes demostrar que no hay fuga.\n3. Después, si la documentación no coincide o no se comparó, devuelve `REGENERATE_OPENAPI`.\n4. Salida: una decisión por caso.",
        hint: "Una clave interna ya expuesta es más urgente que un documento viejo. Ordena los `if` por urgencia.",
        hints: [
          "Una clave interna ya expuesta es más urgente que un documento viejo. Ordena los `if` por urgencia.",
          "`record[\"openapi_matches\"] is not True` cubre `False` y `None`. Para los campos, comprueba `None` antes de llamar a `isdisjoint`.",
        ],
        edgeCases: ["comparación sin hacer", "fuga con comparación sin hacer", "lista de campos ausente"],
        tests: "Seis casos: un `CONTINUE`, tres `REJECT_AND_REDACT` y dos `REGENERATE_OPENAPI`.",
        feedback:
          "`fuga_sin_comparar` tiene un hueco y una prueba de daño. Aquí el daño demostrado va antes que el hueco, porque la clave ya salió. `campos_desconocidos` también se frena: sin la lista nadie sabe si hubo fuga.",
        retrospective:
          "«Primero los huecos» no es una regla fija: depende de qué cuesta esperar. Pregunta: ¿por qué en T2-A-E3 el hueco iba primero y aquí no? En T3 el trabajo sale de la petición.",
        starterCode: {
          language: 'python',
          title: "s41-t2-b-e3.py",
          code: `# CASO-ARE-041-2B · decidir sobre una pull request (sintético)
# DEFECT: la documentación tapa la fuga y un dato ausente pasa como bueno
INTERNOS = {"secret", "db_pk", "internal_key"}

def decide(record: dict) -> str:
    if record["openapi_matches"] is False:
        return "REGENERATE_OPENAPI"
    esperado = 201 if record["input_valid"] else 422
    campos = record["response_fields"] or []
    if record["status"] != esperado or not INTERNOS.isdisjoint(campos):
        return "REJECT_AND_REDACT"
    return "CONTINUE"

base = {
    "case_id": "CASO-ARE-041-2B", "input_valid": True, "status": 201,
    "response_fields": ["job_id", "status"], "openapi_matches": True,
}
casos = {
    "create_correcto": base,
    "acepta_invalido": {**base, "input_valid": False},
    "doc_vieja": {**base, "openapi_matches": False},
    "sin_comparar": {**base, "openapi_matches": None},
    "fuga_sin_comparar": {**base, "response_fields": ["job_id", "secret"], "openapi_matches": None},
    "campos_desconocidos": {**base, "response_fields": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t2-b-e3.py",
          code: `INTERNOS = {"secret", "db_pk", "internal_key"}

def decide(record: dict) -> str:
    esperado = 201 if record["input_valid"] else 422
    campos = record["response_fields"]
    if record["status"] != esperado or campos is None or not INTERNOS.isdisjoint(campos):
        return "REJECT_AND_REDACT"
    if record["openapi_matches"] is not True:
        return "REGENERATE_OPENAPI"
    return "CONTINUE"

base = {
    "case_id": "CASO-ARE-041-2B", "input_valid": True, "status": 201,
    "response_fields": ["job_id", "status"], "openapi_matches": True,
}
casos = {
    "create_correcto": base,
    "acepta_invalido": {**base, "input_valid": False},
    "doc_vieja": {**base, "openapi_matches": False},
    "sin_comparar": {**base, "openapi_matches": None},
    "fuga_sin_comparar": {**base, "response_fields": ["job_id", "secret"], "openapi_matches": None},
    "campos_desconocidos": {**base, "response_fields": None},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `create_correcto CONTINUE
acepta_invalido REJECT_AND_REDACT
doc_vieja REGENERATE_OPENAPI
sin_comparar REGENERATE_OPENAPI
fuga_sin_comparar REJECT_AND_REDACT
campos_desconocidos REJECT_AND_REDACT`,
        },
      },
      {
        id: "S41-T3-A-E1",
        subtopicId: "S41-T3-A",
        kind: "guided",
        title: "Encolar CPU fuera del event loop",
        preamble:
          "- **Contexto:** en `CASO-ARE-041-3A` todo se marca como `async` y nada llega a la cola. El score pesado frena a las demás peticiones y el informe se pierde si el servicio reinicia.\n- **Meta:** que `choose_boundary` clasifique cada trabajo y `enqueue_if_needed` encole lo que sale de la petición.\n- **Éxito:** terminan en cola el score y el informe, con `status: queued`.\n- **Límites:** la lectura que espera red no se encola; `queue` representa la cola durable.",
        instruction:
          "S41-T3-A-E1 · 1. Ejecuta el starter y mira la última línea.\n2. Devuelve `async` para `io_wait`, `background` para `cpu_heavy` y `durable`, y `sync` para el resto.\n3. Añade a `queue` un diccionario con `job_id` y `status` solo cuando la frontera sea `background`.\n4. Salida: la frontera de cada trabajo, el largo de la cola y su contenido.",
        hint: "Son dos decisiones: qué frontera toca y si esa frontera deja algo en la cola.",
        hints: [
          "Son dos decisiones: qué frontera toca y si esa frontera deja algo en la cola.",
          "`kind in {\"cpu_heavy\", \"durable\"}` cubre los dos motivos para salir de la petición.",
        ],
        edgeCases: ["trabajo durable que calcula poco", "tipo desconocido, que queda en `sync`"],
        tests: "Cuatro trabajos: `async`, `background`, `background` y `sync`; la cola termina con `score` e `informe` en estado `queued`.",
        feedback:
          "El informe calcula poco y aun así se encola, porque no se puede perder. La salud responde en el acto y no necesita ni `await` ni cola. El cliente recibe un `job_id` con el que preguntar después.",
        retrospective:
          "`async` describe cómo se espera, no la velocidad del cálculo. Pregunta: ¿qué línea cambia si olvidas `durable`, y qué perderías en un reinicio? En E2 revisas trabajos ya clasificados.",
        starterCode: {
          language: 'python',
          title: "s41-t3-a-e1.py",
          code: `# CASO-ARE-041-3A · clasificar y encolar trabajos (sintético)
# DEFECT: una sola frontera para todo, y la cola no se usa
def choose_boundary(kind: str) -> str:
    return "async"

def enqueue_if_needed(kind: str, job_id: str, queue: list) -> str:
    return choose_boundary(kind)

queue = []
trabajos = [("io_wait", "leer-job"), ("cpu_heavy", "score"), ("durable", "informe"), ("health", "salud")]
for kind, job_id in trabajos:
    print("S41-T3-A", kind, enqueue_if_needed(kind, job_id, queue), len(queue))
print("en cola", queue)
meets_contract = {"score", "informe"} <= {job["job_id"] for job in queue}
print("nada durable se queda fuera", meets_contract)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t3-a-e1.py",
          code: `def choose_boundary(kind: str) -> str:
    if kind == "io_wait":
        return "async"
    if kind in {"cpu_heavy", "durable"}:
        return "background"
    return "sync"

def enqueue_if_needed(kind: str, job_id: str, queue: list) -> str:
    boundary = choose_boundary(kind)
    if boundary == "background":
        queue.append({"job_id": job_id, "status": "queued"})
    return boundary

queue = []
trabajos = [("io_wait", "leer-job"), ("cpu_heavy", "score"), ("durable", "informe"), ("health", "salud")]
for kind, job_id in trabajos:
    print("S41-T3-A", kind, enqueue_if_needed(kind, job_id, queue), len(queue))
print("en cola", queue)
meets_contract = {"score", "informe"} <= {job["job_id"] for job in queue}
print("nada durable se queda fuera", meets_contract)
`,
          output: `S41-T3-A io_wait async 0
S41-T3-A cpu_heavy background 1
S41-T3-A durable background 2
S41-T3-A health sync 2
en cola [{'job_id': 'score', 'status': 'queued'}, {'job_id': 'informe', 'status': 'queued'}]
nada durable se queda fuera True`,
        },
      },
      {
        id: "S41-T3-A-E2",
        subtopicId: "S41-T3-A",
        kind: "independent",
        title: "Auditar offload del event loop",
        preamble:
          "- **Contexto:** cada ficha describe un trabajo: si espera (`io`) o calcula (`cpu`), si usa `await`, si el cálculo va a otro proceso (*offload*) y si queda en una cola durable.\n- **Meta:** que `assess` devuelva `PASS`, `MOVE_WORK_OFF_EVENT_LOOP` o `MISSING:campo`.\n- **Éxito:** una lectura con `await` pasa sin cola, y un score en otro proceso pasa sin `await`.\n- **Límites:** cada tipo tiene su propia condición; `False` es un dato.",
        instruction:
          "S41-T3-A-E2 · 1. Ejecuta el starter: exige `await` a todo y aprueba un score que calcula dentro del bucle.\n2. Para `io`, el bucle queda libre si usa `await`.\n3. Para `cpu`, queda libre si el cálculo va a otro proceso.\n4. Salida: una línea por caso.",
        hint: "Pregunta qué libera el bucle en cada tipo de trabajo. No es lo mismo en los dos.",
        hints: [
          "Pregunta qué libera el bucle en cada tipo de trabajo. No es lo mismo en los dos.",
          "`libre = record[\"uses_await\"] if record[\"work_kind\"] == \"io\" else record[\"cpu_offloaded\"]` elige la condición según el tipo.",
        ],
        edgeCases: ["score con `await` y sin otro proceso", "lectura que bloquea", "dato de cola ausente"],
        tests: "Cinco casos: dos `PASS`, dos `MOVE_WORK_OFF_EVENT_LOOP` y un `MISSING:durable_job`.",
        feedback:
          "`score_con_await` engaña: escribir `await` delante de un cálculo no lo saca del hilo. `lectura_bloqueante` espera la red sin ceder el turno y frena a los demás igual que un cálculo.",
        retrospective:
          "La condición depende del trabajo, así que una lista única de requisitos falla en uno de los dos tipos. Pregunta: ¿qué caso correcto rechazaría un revisor que pide todo en `True`? En E3 entra en juego la cola durable.",
        starterCode: {
          language: 'python',
          title: "s41-t3-a-e2.py",
          code: `# CASO-ARE-041-3A · revisar qué ocupa el bucle de eventos (sintético)
# DEFECT: cree que un await basta para cualquier trabajo
def assess(record: dict) -> str:
    required = {"case_id", "work_kind", "uses_await", "cpu_offloaded", "durable_job"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["uses_await"] else "MOVE_WORK_OFF_EVENT_LOOP"

lectura = {
    "case_id": "CASO-ARE-041-3A", "work_kind": "io", "uses_await": True,
    "cpu_offloaded": False, "durable_job": False,
}
score = {**lectura, "work_kind": "cpu", "uses_await": False, "cpu_offloaded": True, "durable_job": True}
casos = {
    "lectura_con_await": lectura,
    "score_en_otro_proceso": score,
    "lectura_bloqueante": {**lectura, "uses_await": False},
    "score_con_await": {**score, "uses_await": True, "cpu_offloaded": False},
    "sin_dato_de_cola": {k: v for k, v in score.items() if k != "durable_job"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t3-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "work_kind", "uses_await", "cpu_offloaded", "durable_job"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    libre = record["uses_await"] if record["work_kind"] == "io" else record["cpu_offloaded"]
    return "PASS" if libre else "MOVE_WORK_OFF_EVENT_LOOP"

lectura = {
    "case_id": "CASO-ARE-041-3A", "work_kind": "io", "uses_await": True,
    "cpu_offloaded": False, "durable_job": False,
}
score = {**lectura, "work_kind": "cpu", "uses_await": False, "cpu_offloaded": True, "durable_job": True}
casos = {
    "lectura_con_await": lectura,
    "score_en_otro_proceso": score,
    "lectura_bloqueante": {**lectura, "uses_await": False},
    "score_con_await": {**score, "uses_await": True, "cpu_offloaded": False},
    "sin_dato_de_cola": {k: v for k, v in score.items() if k != "durable_job"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `lectura_con_await PASS
score_en_otro_proceso PASS
lectura_bloqueante MOVE_WORK_OFF_EVENT_LOOP
score_con_await MOVE_WORK_OFF_EVENT_LOOP
sin_dato_de_cola MISSING:durable_job`,
        },
      },
      {
        id: "S41-T3-A-E3",
        subtopicId: "S41-T3-A",
        kind: "transfer",
        title: "Capacity: offload o elegir boundary",
        preamble:
          "- **Contexto:** en la revisión de capacidad se decide si un trabajo puede publicarse. Un score se consulta horas después, así que además de salir del bucle debe quedar en una cola durable.\n- **Meta:** que `decide` devuelva `CONTINUE`, `MOVE_WORK_OFF_EVENT_LOOP` o `CHOOSE_BACKGROUND_BOUNDARY`.\n- **Éxito:** un score sin cola, o del que no se sabe, pide elegir dónde se guarda.\n- **Límites:** la lectura no necesita cola; liberar el bucle va antes.",
        instruction:
          "S41-T3-A-E3 · 1. Ejecuta el starter: solo revisa el bucle.\n2. Conserva la regla de E2 como primera comprobación.\n3. Si el trabajo es `cpu` y no consta que sea durable, devuelve `CHOOSE_BACKGROUND_BOUNDARY`.\n4. Salida: una decisión por caso.",
        hint: "Un cálculo en otro proceso ya no frena a nadie, pero su resultado puede perderse con ese proceso.",
        hints: [
          "Un cálculo en otro proceso ya no frena a nadie, pero su resultado puede perderse con ese proceso.",
          "`record.get(\"durable_job\") is not True` cubre `False`, `None` y el campo ausente. Aplícalo solo a los trabajos `cpu`.",
        ],
        edgeCases: ["cola desconocida (`None`)", "score en el bucle y además sin cola", "lectura sin cola, que es correcta"],
        tests: "Seis casos: dos `CONTINUE`, dos `MOVE_WORK_OFF_EVENT_LOOP` y dos `CHOOSE_BACKGROUND_BOUNDARY`.",
        feedback:
          "`score_sin_cola` funciona hasta el primer reinicio, y por eso no se publica. `lectura` sigue sin cola, porque el cliente puede repetirla sin perder nada.",
        retrospective:
          "Otro proceso y cola durable resuelven problemas distintos. Pregunta: ¿qué respuesta HTTP y qué `status` del job verá el cliente que encola un score? En T3-B el trabajo tarda más de lo permitido.",
        starterCode: {
          language: 'python',
          title: "s41-t3-a-e3.py",
          code: `# CASO-ARE-041-3A · decidir si un trabajo se publica (sintético)
# DEFECT: mira el bucle de eventos y olvida qué pasa tras un reinicio
def decide(record: dict) -> str:
    libre = record["uses_await"] if record["work_kind"] == "io" else record["cpu_offloaded"]
    return "CONTINUE" if libre else "MOVE_WORK_OFF_EVENT_LOOP"

lectura = {
    "case_id": "CASO-ARE-041-3A", "work_kind": "io", "uses_await": True,
    "cpu_offloaded": False, "durable_job": False,
}
score = {**lectura, "work_kind": "cpu", "uses_await": False, "cpu_offloaded": True, "durable_job": True}
casos = {
    "lectura": lectura,
    "score": score,
    "score_en_el_bucle": {**score, "cpu_offloaded": False},
    "score_sin_cola": {**score, "durable_job": False},
    "score_cola_desconocida": {**score, "durable_job": None},
    "score_con_dos_problemas": {**score, "cpu_offloaded": False, "durable_job": False},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t3-a-e3.py",
          code: `def decide(record: dict) -> str:
    libre = record["uses_await"] if record["work_kind"] == "io" else record["cpu_offloaded"]
    if not libre:
        return "MOVE_WORK_OFF_EVENT_LOOP"
    if record["work_kind"] == "cpu" and record.get("durable_job") is not True:
        return "CHOOSE_BACKGROUND_BOUNDARY"
    return "CONTINUE"

lectura = {
    "case_id": "CASO-ARE-041-3A", "work_kind": "io", "uses_await": True,
    "cpu_offloaded": False, "durable_job": False,
}
score = {**lectura, "work_kind": "cpu", "uses_await": False, "cpu_offloaded": True, "durable_job": True}
casos = {
    "lectura": lectura,
    "score": score,
    "score_en_el_bucle": {**score, "cpu_offloaded": False},
    "score_sin_cola": {**score, "durable_job": False},
    "score_cola_desconocida": {**score, "durable_job": None},
    "score_con_dos_problemas": {**score, "cpu_offloaded": False, "durable_job": False},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `lectura CONTINUE
score CONTINUE
score_en_el_bucle MOVE_WORK_OFF_EVENT_LOOP
score_sin_cola CHOOSE_BACKGROUND_BOUNDARY
score_cola_desconocida CHOOSE_BACKGROUND_BOUNDARY
score_con_dos_problemas MOVE_WORK_OFF_EVENT_LOOP`,
        },
      },
      {
        id: "S41-T3-B-E1",
        subtopicId: "S41-T3-B",
        kind: "guided",
        title: "Timeout con finally y sin PII",
        preamble:
          "- **Contexto:** en `CASO-ARE-041-3B`, cuando la base tarda demasiado, el servicio responde 500 con un email y no devuelve la conexión. Otra petición tiene una conexión en uso.\n- **Meta:** que `run_with_budget` responda con el formato Problem Details y devuelva siempre su conexión.\n- **Éxito:** tras las tres llamadas, solo sigue en uso la conexión ajena.\n- **Límites:** no cierres conexiones de otros ni pongas datos personales en el error.",
        instruction:
          "S41-T3-B-E1 · 1. Ejecuta el starter y mira qué queda en uso tras el timeout.\n2. Mueve la devolución de la conexión a un `finally`.\n3. Si se supera el límite, responde con `type`, `title`, `status` 504 y `trace_id`.\n4. Salida: por cada llamada, el código, los campos y las conexiones en uso.",
        hint: "Un `return` dentro de `try` ejecuta igualmente el `finally`.",
        hints: [
          "Un `return` dentro de `try` ejecuta igualmente el `finally`.",
          "`en_uso.remove(\"mia\")` devuelve solo la conexión de esta petición. `clear()` cerraría también la ajena.",
        ],
        edgeCases: ["duración igual al límite", "conexión de otra petición en uso"],
        tests: "Tres llamadas con límite de 450 ms: 120 y 450 responden 200, 900 responde 504 con cuatro campos. En uso queda siempre `['ajena']`.",
        feedback:
          "La conexión vuelve en los tres casos porque `finally` no distingue entre éxito y error. El cliente recibe un `trace_id` que puede citar, y nadie ve el email del equipo de operaciones.",
        retrospective:
          "Un pool que pierde una conexión por timeout se vacía justo cuando la base va lenta. Pregunta: ¿qué imprime la columna «en uso» si usas `clear()`? En E2 revisas los límites de tres capas.",
        starterCode: {
          language: 'python',
          title: "s41-t3-b-e1.py",
          code: `# CASO-ARE-041-3B · límite de tiempo y conexiones (sintético)
# DEFECT: el camino lento pierde la conexión y expone un dato personal
def run_with_budget(elapsed_ms: int, limit_ms: int, en_uso: list) -> dict:
    en_uso.append("mia")
    if elapsed_ms > limit_ms:
        return {"status": 500, "email": "ops@example.com"}
    en_uso.remove("mia")
    return {"status": 200, "job_id": "job-1"}

en_uso = ["ajena"]
for elapsed_ms in (120, 450, 900):
    respuesta = run_with_budget(elapsed_ms, 450, en_uso)
    print("S41-T3-B", elapsed_ms, respuesta["status"], sorted(respuesta), "en uso", en_uso)
meets_contract = "mia" not in en_uso and "ajena" in en_uso
print("conexiones en orden", meets_contract)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t3-b-e1.py",
          code: `def run_with_budget(elapsed_ms: int, limit_ms: int, en_uso: list) -> dict:
    en_uso.append("mia")
    try:
        if elapsed_ms > limit_ms:
            return {
                "type": "https://api.example/errors/upstream-timeout",
                "title": "La base de datos tardó demasiado",
                "status": 504,
                "trace_id": "tr-are-041",
            }
        return {"status": 200, "job_id": "job-1"}
    finally:
        en_uso.remove("mia")

en_uso = ["ajena"]
for elapsed_ms in (120, 450, 900):
    respuesta = run_with_budget(elapsed_ms, 450, en_uso)
    print("S41-T3-B", elapsed_ms, respuesta["status"], sorted(respuesta), "en uso", en_uso)
meets_contract = "mia" not in en_uso and "ajena" in en_uso
print("conexiones en orden", meets_contract)
`,
          output: `S41-T3-B 120 200 ['job_id', 'status'] en uso ['ajena']
S41-T3-B 450 200 ['job_id', 'status'] en uso ['ajena']
S41-T3-B 900 504 ['status', 'title', 'trace_id', 'type'] en uso ['ajena']
conexiones en orden True`,
        },
      },
      {
        id: "S41-T3-B-E2",
        subtopicId: "S41-T3-B",
        kind: "independent",
        title: "Auditar cascada de timeouts",
        preamble:
          "- **Contexto:** cada ficha trae los tres límites de tiempo y si la conexión se devolvió (`resource_closed`).\n- **Meta:** que `assess` devuelva `PASS`, `RECALCULATE_TIMEOUT_BUDGET`, `CANCEL_AND_CLOSE` o `MISSING:campo`.\n- **Éxito:** dos límites iguales no forman una cascada.\n- **Límites:** compara las tres capas, no solo la primera y la última.",
        instruction:
          "S41-T3-B-E2 · 1. Ejecuta el starter: compara cliente con base de datos y olvida el servicio.\n2. Exige `db < service < client`, sin igualdades.\n3. Si la cascada está bien y la conexión no se devolvió, devuelve `CANCEL_AND_CLOSE`.\n4. Salida: una línea por caso.",
        hint: "Python permite encadenar comparaciones: `a < b < c` comprueba las dos.",
        hints: [
          "Python permite encadenar comparaciones: `a < b < c` comprueba las dos.",
          "Si el servicio y el cliente cortan a la vez, el servicio no alcanza a enviar su 504. Por eso la comparación es estricta.",
        ],
        edgeCases: ["servicio y cliente con el mismo límite", "base de datos por encima del servicio", "conexión sin devolver"],
        tests: "Cinco casos: un `PASS`, dos `RECALCULATE_TIMEOUT_BUDGET`, un `CANCEL_AND_CLOSE` y un `MISSING:resource_closed`.",
        feedback:
          "`servicio_igual_cliente` falla por un empate: el cliente se va en el mismo instante en que el servicio responde. `db_sobre_servicio` tiene bien los extremos y mal el centro, que es lo que el starter no miraba.",
        retrospective:
          "Tres límites sueltos parecen razonables; el error está en su orden. Pregunta: ¿qué ve el cliente cuando la base de datos tiene más tiempo que el servicio? En E3 falta la evidencia del cierre.",
        starterCode: {
          language: 'python',
          title: "s41-t3-b-e2.py",
          code: `# CASO-ARE-041-3B · revisar límites y cierre (sintético)
# DEFECT: compara solo los extremos y no mira la conexión
def assess(record: dict) -> str:
    required = {"case_id", "client_timeout_ms", "service_budget_ms", "db_budget_ms", "resource_closed"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["db_budget_ms"] >= record["client_timeout_ms"]:
        return "RECALCULATE_TIMEOUT_BUDGET"
    return "PASS"

base = {
    "case_id": "CASO-ARE-041-3B", "client_timeout_ms": 900, "service_budget_ms": 700,
    "db_budget_ms": 450, "resource_closed": True,
}
casos = {
    "cascada_sana": base,
    "servicio_igual_cliente": {**base, "service_budget_ms": 900},
    "db_sobre_servicio": {**base, "db_budget_ms": 800},
    "conexion_abierta": {**base, "resource_closed": False},
    "sin_dato_de_cierre": {k: v for k, v in base.items() if k != "resource_closed"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t3-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "client_timeout_ms", "service_budget_ms", "db_budget_ms", "resource_closed"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    if not record["db_budget_ms"] < record["service_budget_ms"] < record["client_timeout_ms"]:
        return "RECALCULATE_TIMEOUT_BUDGET"
    if not record["resource_closed"]:
        return "CANCEL_AND_CLOSE"
    return "PASS"

base = {
    "case_id": "CASO-ARE-041-3B", "client_timeout_ms": 900, "service_budget_ms": 700,
    "db_budget_ms": 450, "resource_closed": True,
}
casos = {
    "cascada_sana": base,
    "servicio_igual_cliente": {**base, "service_budget_ms": 900},
    "db_sobre_servicio": {**base, "db_budget_ms": 800},
    "conexion_abierta": {**base, "resource_closed": False},
    "sin_dato_de_cierre": {k: v for k, v in base.items() if k != "resource_closed"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `cascada_sana PASS
servicio_igual_cliente RECALCULATE_TIMEOUT_BUDGET
db_sobre_servicio RECALCULATE_TIMEOUT_BUDGET
conexion_abierta CANCEL_AND_CLOSE
sin_dato_de_cierre MISSING:resource_closed`,
        },
      },
      {
        id: "S41-T3-B-E3",
        subtopicId: "S41-T3-B",
        kind: "transfer",
        title: "Incidente: cancelar o recalcular budget",
        preamble:
          "- **Contexto:** en un incidente, el servicio se está quedando sin conexiones. Llegan fichas donde el cierre no se registró (`None`) y otras con dos problemas.\n- **Meta:** que `decide` devuelva `CONTINUE`, `CANCEL_AND_CLOSE` o `RECALCULATE_TIMEOUT_BUDGET`.\n- **Éxito:** un cierre sin registrar se trata como conexión abierta.\n- **Límites:** recuperar conexiones va antes que corregir los límites.",
        instruction:
          "S41-T3-B-E3 · 1. Ejecuta el starter: solo actúa cuando el cierre consta como `False`.\n2. Si no consta que la conexión se devolvió, devuelve `CANCEL_AND_CLOSE`.\n3. Con la conexión devuelta, comprueba la cascada completa.\n4. Salida: una decisión por caso.",
        hint: "Durante un incidente, «no se sabe si se cerró» obliga a comprobarlo y cerrar.",
        hints: [
          "Durante un incidente, «no se sabe si se cerró» obliga a comprobarlo y cerrar.",
          "`record.get(\"resource_closed\") is not True` cubre `False`, `None` y el campo ausente. Ese `if` va antes que el de los límites.",
        ],
        edgeCases: ["cierre sin registrar", "límites invertidos y conexión abierta a la vez"],
        tests: "Cinco casos: un `CONTINUE`, tres `CANCEL_AND_CLOSE` y un `RECALCULATE_TIMEOUT_BUDGET`.",
        feedback:
          "`dos_problemas` cierra primero, porque cada conexión perdida deja a otro cliente esperando. Los límites se corrigen después, con el servicio ya estable.",
        retrospective:
          "En E2 mirabas primero la cascada; en un incidente, primero lo que se agota. Pregunta: ¿qué caso se aprobaría si escribes `is False` en lugar de `is not True`? En T4-A demuestras que las pruebas detectan estos fallos.",
        starterCode: {
          language: 'python',
          title: "s41-t3-b-e3.py",
          code: `# CASO-ARE-041-3B · decidir durante un incidente (sintético)
# DEFECT: un cierre sin registrar cuenta como hecho y los límites van primero
def decide(record: dict) -> str:
    if not record["db_budget_ms"] < record["service_budget_ms"] < record["client_timeout_ms"]:
        return "RECALCULATE_TIMEOUT_BUDGET"
    if record.get("resource_closed") is False:
        return "CANCEL_AND_CLOSE"
    return "CONTINUE"

base = {
    "case_id": "CASO-ARE-041-3B", "client_timeout_ms": 900, "service_budget_ms": 700,
    "db_budget_ms": 450, "resource_closed": True,
}
casos = {
    "cascada_sana": base,
    "conexion_abierta": {**base, "resource_closed": False},
    "cierre_sin_registrar": {**base, "resource_closed": None},
    "limites_invertidos": {**base, "service_budget_ms": 1200},
    "dos_problemas": {**base, "service_budget_ms": 1200, "resource_closed": False},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t3-b-e3.py",
          code: `def decide(record: dict) -> str:
    if record.get("resource_closed") is not True:
        return "CANCEL_AND_CLOSE"
    if not record["db_budget_ms"] < record["service_budget_ms"] < record["client_timeout_ms"]:
        return "RECALCULATE_TIMEOUT_BUDGET"
    return "CONTINUE"

base = {
    "case_id": "CASO-ARE-041-3B", "client_timeout_ms": 900, "service_budget_ms": 700,
    "db_budget_ms": 450, "resource_closed": True,
}
casos = {
    "cascada_sana": base,
    "conexion_abierta": {**base, "resource_closed": False},
    "cierre_sin_registrar": {**base, "resource_closed": None},
    "limites_invertidos": {**base, "service_budget_ms": 1200},
    "dos_problemas": {**base, "service_budget_ms": 1200, "resource_closed": False},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `cascada_sana CONTINUE
conexion_abierta CANCEL_AND_CLOSE
cierre_sin_registrar CANCEL_AND_CLOSE
limites_invertidos RECALCULATE_TIMEOUT_BUDGET
dos_problemas CANCEL_AND_CLOSE`,
        },
      },
      {
        id: "S41-T4-A-E1",
        subtopicId: "S41-T4-A",
        kind: "guided",
        title: "Mapear seed al nivel de test",
        preamble:
          "- **Contexto:** en `CASO-ARE-041-4A`, `armar(fallo)` construye el servicio sano o con un fallo sembrado (*seed*). Las dos pruebas actuales aprueban las cuatro versiones.\n- **Meta:** reforzar `unit` y `contract` para que cada fallo aparezca en su nivel.\n- **Éxito:** `domain` solo falla en unit; `http_status` y `http_campos`, solo en contract.\n- **Límites:** no cambies `armar`; `unit` no debe llamar al handler.",
        instruction:
          "S41-T4-A-E1 · 1. Ejecuta el starter: todo sale `True`, incluso con fallos.\n2. En `unit`, repite la llamada con la misma clave y comprueba el `total` del almacén.\n3. En `contract`, exige el código exacto del create y los campos `job_id` y `status`.\n4. Salida: una fila por versión, con el resultado de los dos niveles.",
        hint: "Una prueba que nunca puede salir `False` no comprueba nada. Busca qué cambia cada fallo dentro de `armar`.",
        hints: [
          "Una prueba que nunca puede salir `False` no comprueba nada. Busca qué cambia cada fallo dentro de `armar`.",
          "Unit: llama dos veces a `create_job(store, \"k1\")` y espera un total de 1. Contract: `status == 201` y `{\"job_id\", \"status\"} <= job.keys()`.",
        ],
        edgeCases: ["versión sana, que debe quedar en verde", "código correcto con un campo ausente"],
        tests: "Cuatro versiones: `sano` da `True True`; `domain`, `False True`; `http_status` y `http_campos`, `True False`.",
        feedback:
          "La fila `sano` protege contra el exceso: una prueba que siempre falla tampoco sirve. `http_campos` responde 201 y pierde `status`, así que comprobar solo el número lo deja pasar.",
        retrospective:
          "Sembrar un fallo es la forma de probar tus pruebas. Pregunta: ¿por qué `contract` no detecta que el dominio olvidó la clave? En E2 revisas planes de prueba completos.",
        starterCode: {
          language: 'python',
          title: "s41-t4-a-e1.py",
          code: `# CASO-ARE-041-4A · pruebas que detectan el fallo de su nivel (sintético)
# DEFECT: las dos pruebas aprueban cualquier versión
def armar(fallo: str):
    def create_job(store: dict, clave: str) -> dict:
        if clave not in store or fallo == "domain":
            store["total"] += 1
            store[clave] = {"job_id": f"job-{store['total']}", "status": "queued"}
        return store[clave]

    def post_job(store: dict, clave: str):
        job = dict(create_job(store, clave))
        if fallo == "http_campos":
            del job["status"]
        return (200 if fallo == "http_status" else 201), job

    return create_job, post_job

def unit(create_job, post_job) -> bool:
    return bool(create_job({"total": 0}, "k1"))

def contract(create_job, post_job) -> bool:
    status, job = post_job({"total": 0}, "k1")
    return status < 400

for fallo in ("sano", "domain", "http_status", "http_campos"):
    print("S41-T4-A", fallo, unit(*armar(fallo)), contract(*armar(fallo)))
meets_contract = not unit(*armar("domain")) and not contract(*armar("http_status"))
print("los fallos se ven", meets_contract)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t4-a-e1.py",
          code: `def armar(fallo: str):
    def create_job(store: dict, clave: str) -> dict:
        if clave not in store or fallo == "domain":
            store["total"] += 1
            store[clave] = {"job_id": f"job-{store['total']}", "status": "queued"}
        return store[clave]

    def post_job(store: dict, clave: str):
        job = dict(create_job(store, clave))
        if fallo == "http_campos":
            del job["status"]
        return (200 if fallo == "http_status" else 201), job

    return create_job, post_job

def unit(create_job, post_job) -> bool:
    store = {"total": 0}
    create_job(store, "k1")
    create_job(store, "k1")
    return store["total"] == 1

def contract(create_job, post_job) -> bool:
    status, job = post_job({"total": 0}, "k1")
    return status == 201 and {"job_id", "status"} <= job.keys()

for fallo in ("sano", "domain", "http_status", "http_campos"):
    print("S41-T4-A", fallo, unit(*armar(fallo)), contract(*armar(fallo)))
meets_contract = not unit(*armar("domain")) and not contract(*armar("http_status"))
print("los fallos se ven", meets_contract)
`,
          output: `S41-T4-A sano True True
S41-T4-A domain False True
S41-T4-A http_status True False
S41-T4-A http_campos True False
los fallos se ven True`,
        },
      },
      {
        id: "S41-T4-A-E2",
        subtopicId: "S41-T4-A",
        kind: "independent",
        title: "Auditar pirámide y seed atrapado",
        preamble:
          "- **Contexto:** cada plan informa cuántas pruebas tiene por nivel (`counts`) y qué nivel señaló cada fallo sembrado (`detected_by`).\n- **Meta:** que `assess` devuelva `PASS`, `ADD_MISSING_TEST_LEVEL`, `BLOCK_UNTESTED_CONTRACT` o `MISSING:campo`.\n- **Éxito:** un fallo que solo aparece en integration no aprueba.\n- **Límites:** `NIVELES` y `ESPERADO` contienen lo acordado; un nivel con 0 pruebas no existe.",
        instruction:
          "S41-T4-A-E2 · 1. Ejecuta el starter: aprueba cualquier plan que tenga pruebas unit.\n2. Si a algún nivel le faltan pruebas, devuelve `ADD_MISSING_TEST_LEVEL`.\n3. Si `detected_by` no coincide con `ESPERADO`, devuelve `BLOCK_UNTESTED_CONTRACT`.\n4. Un `detected_by` ausente o vacío es un hueco: nadie sembró fallos.\n5. Salida: una línea por caso.",
        hint: "Contar pruebas y comprobar que detectan son dos preguntas distintas.",
        hints: [
          "Contar pruebas y comprobar que detectan son dos preguntas distintas.",
          "`all(record[\"counts\"].get(n, 0) > 0 for n in NIVELES)` cubre el nivel ausente y el que tiene cero. Para los huecos, añade `{}` a la lista de valores vacíos.",
        ],
        edgeCases: ["nivel con 0 pruebas", "fallo que nadie detecta (`None`)", "fallo detectado en otro nivel", "sin fallos sembrados"],
        tests: "Seis casos: un `PASS`, un `ADD_MISSING_TEST_LEVEL`, dos `BLOCK_UNTESTED_CONTRACT` y dos `MISSING:detected_by`.",
        feedback:
          "`tarde` detecta el fallo de dominio, pero en integration: cuando salga en rojo, nadie sabrá si falla la regla o la base de datos. `nadie_lo_ve` tiene 19 pruebas y ninguna mira el código del create.",
        retrospective:
          "Un número alto de pruebas no dice qué detectan. Pregunta: ¿qué caso aprobaría alguien que solo revisa `counts`? En E3 el plan llega incompleto.",
        starterCode: {
          language: 'python',
          title: "s41-t4-a-e2.py",
          code: `# CASO-ARE-041-4A · revisar planes de prueba (sintético)
# DEFECT: cuenta pruebas unit y no pregunta qué detectan
NIVELES = ("unit", "contract", "integration")
ESPERADO = {"domain": "unit", "http": "contract"}

def assess(record: dict) -> str:
    required = {"case_id", "counts", "detected_by"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["counts"].get("unit", 0) > 0 else "ADD_MISSING_TEST_LEVEL"

base = {
    "case_id": "CASO-ARE-041-4A",
    "counts": {"unit": 12, "contract": 5, "integration": 2},
    "detected_by": {"domain": "unit", "http": "contract"},
}
casos = {
    "completo": base,
    "sin_contract": {**base, "counts": {"unit": 17, "contract": 0, "integration": 2}},
    "tarde": {**base, "detected_by": {"domain": "integration", "http": "contract"}},
    "nadie_lo_ve": {**base, "detected_by": {"domain": "unit", "http": None}},
    "sin_campo_detected": {k: v for k, v in base.items() if k != "detected_by"},
    "sin_fallos_sembrados": {**base, "detected_by": {}},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t4-a-e2.py",
          code: `NIVELES = ("unit", "contract", "integration")
ESPERADO = {"domain": "unit", "http": "contract"}

def assess(record: dict) -> str:
    required = {"case_id", "counts", "detected_by"}
    missing = sorted(k for k in required if record.get(k) in (None, "", {}))
    if missing:
        return "MISSING:" + ",".join(missing)
    if not all(record["counts"].get(n, 0) > 0 for n in NIVELES):
        return "ADD_MISSING_TEST_LEVEL"
    return "PASS" if record["detected_by"] == ESPERADO else "BLOCK_UNTESTED_CONTRACT"

base = {
    "case_id": "CASO-ARE-041-4A",
    "counts": {"unit": 12, "contract": 5, "integration": 2},
    "detected_by": {"domain": "unit", "http": "contract"},
}
casos = {
    "completo": base,
    "sin_contract": {**base, "counts": {"unit": 17, "contract": 0, "integration": 2}},
    "tarde": {**base, "detected_by": {"domain": "integration", "http": "contract"}},
    "nadie_lo_ve": {**base, "detected_by": {"domain": "unit", "http": None}},
    "sin_campo_detected": {k: v for k, v in base.items() if k != "detected_by"},
    "sin_fallos_sembrados": {**base, "detected_by": {}},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `completo PASS
sin_contract ADD_MISSING_TEST_LEVEL
tarde BLOCK_UNTESTED_CONTRACT
nadie_lo_ve BLOCK_UNTESTED_CONTRACT
sin_campo_detected MISSING:detected_by
sin_fallos_sembrados MISSING:detected_by`,
        },
      },
      {
        id: "S41-T4-A-E3",
        subtopicId: "S41-T4-A",
        kind: "transfer",
        title: "Test plan: bloquear o añadir nivel",
        preamble:
          "- **Contexto:** ahora el plan decide si el cambio se une a la rama principal. Algunos planes no sembraron fallos y otros tienen la pirámide al revés, con más pruebas integration que unit.\n- **Meta:** que `decide` devuelva `CONTINUE`, `BLOCK_UNTESTED_CONTRACT` o `ADD_MISSING_TEST_LEVEL`.\n- **Éxito:** sin fallos sembrados se bloquea; una pirámide invertida pide pruebas en la base.\n- **Límites:** un fallo que nadie detecta se atiende antes que las cantidades.",
        instruction:
          "S41-T4-A-E3 · 1. Ejecuta el starter: deja pasar un plan que no probó sus pruebas.\n2. Si `detected_by` falta, está vacío o no coincide con `ESPERADO`, bloquea.\n3. Si algún nivel está en cero o no se cumple `unit >= contract >= integration`, pide añadir pruebas.\n4. Salida: una decisión por caso.",
        hint: "`record.get(\"detected_by\") != ESPERADO` ya cubre el campo ausente, el vacío y el que no coincide.",
        hints: [
          "`record.get(\"detected_by\") != ESPERADO` ya cubre el campo ausente, el vacío y el que no coincide.",
          "Lee las tres cantidades con `get(n, 0)` y encadena la comparación. Exige además que la última sea mayor que cero.",
        ],
        edgeCases: ["pirámide invertida", "cantidades iguales entre niveles", "nivel ausente y fallo sin detectar a la vez"],
        tests: "Seis casos: dos `CONTINUE`, dos `ADD_MISSING_TEST_LEVEL` y dos `BLOCK_UNTESTED_CONTRACT`.",
        feedback:
          "`invertida` detecta los fallos, así que no se bloquea por eso: se pide mover pruebas a niveles más rápidos. `dos_problemas` se bloquea, porque un fallo sembrado que nadie ve también puede ser real.",
        retrospective:
          "La forma de la pirámide es una convención; detectar el fallo es el requisito. Pregunta: ¿por qué `iguales` puede continuar? En T4-B revisas lo que ven los clientes ya conectados.",
        starterCode: {
          language: 'python',
          title: "s41-t4-a-e3.py",
          code: `# CASO-ARE-041-4A · decidir si un cambio se une a la rama (sintético)
# DEFECT: si nadie sembró fallos, sigue adelante
NIVELES = ("unit", "contract", "integration")
ESPERADO = {"domain": "unit", "http": "contract"}

def decide(record: dict) -> str:
    detectados = record.get("detected_by") or ESPERADO
    return "CONTINUE" if detectados == ESPERADO else "BLOCK_UNTESTED_CONTRACT"

base = {
    "case_id": "CASO-ARE-041-4A",
    "counts": {"unit": 12, "contract": 5, "integration": 2},
    "detected_by": {"domain": "unit", "http": "contract"},
}
casos = {
    "completo": base,
    "iguales": {**base, "counts": {"unit": 4, "contract": 4, "integration": 4}},
    "invertida": {**base, "counts": {"unit": 2, "contract": 5, "integration": 12}},
    "sin_integration": {**base, "counts": {"unit": 12, "contract": 5}},
    "sin_fallos_sembrados": {**base, "detected_by": {}},
    "dos_problemas": {**base, "counts": {"unit": 12}, "detected_by": {"domain": "unit", "http": None}},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t4-a-e3.py",
          code: `NIVELES = ("unit", "contract", "integration")
ESPERADO = {"domain": "unit", "http": "contract"}

def decide(record: dict) -> str:
    if record.get("detected_by") != ESPERADO:
        return "BLOCK_UNTESTED_CONTRACT"
    unit, contract, integration = (record["counts"].get(n, 0) for n in NIVELES)
    if not unit >= contract >= integration > 0:
        return "ADD_MISSING_TEST_LEVEL"
    return "CONTINUE"

base = {
    "case_id": "CASO-ARE-041-4A",
    "counts": {"unit": 12, "contract": 5, "integration": 2},
    "detected_by": {"domain": "unit", "http": "contract"},
}
casos = {
    "completo": base,
    "iguales": {**base, "counts": {"unit": 4, "contract": 4, "integration": 4}},
    "invertida": {**base, "counts": {"unit": 2, "contract": 5, "integration": 12}},
    "sin_integration": {**base, "counts": {"unit": 12, "contract": 5}},
    "sin_fallos_sembrados": {**base, "detected_by": {}},
    "dos_problemas": {**base, "counts": {"unit": 12}, "detected_by": {"domain": "unit", "http": None}},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `completo CONTINUE
iguales CONTINUE
invertida ADD_MISSING_TEST_LEVEL
sin_integration ADD_MISSING_TEST_LEVEL
sin_fallos_sembrados BLOCK_UNTESTED_CONTRACT
dos_problemas BLOCK_UNTESTED_CONTRACT`,
        },
      },
      {
        id: "S41-T4-B-E1",
        subtopicId: "S41-T4-B",
        kind: "guided",
        title: "429 recuperable y log sin PII",
        preamble:
          "- **Contexto:** en `CASO-ARE-041-4B` la cuota es de 100 peticiones por minuto. El servicio admite siempre y registra el evento entero, con dos campos personales.\n- **Meta:** que `admit` aplique la cuota y `log_fields` guarde solo los campos permitidos.\n- **Éxito:** la petición 100 pasa con 0 restantes y la 101 recibe 429 con `Retry-After`.\n- **Límites:** `used` ya incluye la petición actual; usa `PERMITIDOS`, no una lista de prohibidos.",
        instruction:
          "S41-T4-B-E1 · 1. Ejecuta el starter y mira las tres cuotas.\n2. Si `used` supera `limit`, devuelve 429 y la cabecera `Retry-After` con el valor `1`, escrito como texto.\n3. Si no, devuelve 200 y calcula `remaining`.\n4. En `log_fields`, recorre `PERMITIDOS` y copia los campos presentes.\n5. Salida: tres decisiones de cuota y los campos registrados.",
        hint: "Prueba con 100 y 101: ahí se ve si la comparación incluye la igualdad.",
        hints: [
          "Prueba con 100 y 101: ahí se ve si la comparación incluye la igualdad.",
          "Con una lista de prohibidos tendrías que adivinar `correo`. Con la de permitidos, un campo nuevo queda fuera sin hacer nada.",
        ],
        edgeCases: ["petición exactamente en el límite", "campo personal con un nombre inesperado", "campo permitido que el evento no trae"],
        tests: "Cuotas 73, 100 y 101: `200` con 27, `200` con 0 y `429` con `Retry-After`. El registro conserva `trace_id` y `job_id`.",
        feedback:
          "El 429 le dice al cliente cuándo volver; un 500 le haría insistir. El campo `correo` queda fuera aunque nadie lo nombró, y `status` no aparece porque el evento no lo traía.",
        retrospective:
          "Los límites se prueban en el borde: 73 no distingue `>` de `>=`. Pregunta: ¿qué imprime la petición 100 con `>=`? En E2 se suma un cliente antiguo.",
        starterCode: {
          language: 'python',
          title: "s41-t4-b-e1.py",
          code: `# CASO-ARE-041-4B · cuota y registro (sintético)
# DEFECT: nadie se queda sin cuota y el registro guarda todo
PERMITIDOS = ("trace_id", "job_id", "status")

def admit(used: int, limit: int) -> dict:
    return {"status": 200, "remaining": limit}

def log_fields(event: dict) -> dict:
    return event

for used in (73, 100, 101):
    print("S41-T4-B cuota", used, admit(used, 100))
evento = {"trace_id": "tr-are-041", "job_id": "job-1", "email": "a@example.com", "correo": "b@example.com"}
registro = log_fields(evento)
print("S41-T4-B registro", registro)
meets_contract = registro.keys() <= set(PERMITIDOS)
print("solo campos permitidos", meets_contract)
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t4-b-e1.py",
          code: `PERMITIDOS = ("trace_id", "job_id", "status")

def admit(used: int, limit: int) -> dict:
    if used > limit:
        return {"status": 429, "headers": {"Retry-After": "1"}}
    return {"status": 200, "remaining": limit - used}

def log_fields(event: dict) -> dict:
    return {campo: event[campo] for campo in PERMITIDOS if campo in event}

for used in (73, 100, 101):
    print("S41-T4-B cuota", used, admit(used, 100))
evento = {"trace_id": "tr-are-041", "job_id": "job-1", "email": "a@example.com", "correo": "b@example.com"}
registro = log_fields(evento)
print("S41-T4-B registro", registro)
meets_contract = registro.keys() <= set(PERMITIDOS)
print("solo campos permitidos", meets_contract)
`,
          output: `S41-T4-B cuota 73 {'status': 200, 'remaining': 27}
S41-T4-B cuota 100 {'status': 200, 'remaining': 0}
S41-T4-B cuota 101 {'status': 429, 'headers': {'Retry-After': '1'}}
S41-T4-B registro {'trace_id': 'tr-are-041', 'job_id': 'job-1'}
solo campos permitidos True`,
        },
      },
      {
        id: "S41-T4-B-E2",
        subtopicId: "S41-T4-B",
        kind: "independent",
        title: "Auditar cuota, consumer y redaction",
        preamble:
          "- **Contexto:** cada ficha resume lo que vio un cliente: si el cliente v1 sigue leyendo, su cuota, el código que recibió y si el registro contiene PII.\n- **Meta:** que `assess` devuelva `PASS`, `THROTTLE_AND_REDACT`, `INSPECT_COMPATIBILITY` o `MISSING:campo`.\n- **Éxito:** un 429 por encima de la cuota recibe `PASS`.\n- **Límites:** superar la cuota no es un fallo si el servicio respondió 429.",
        instruction:
          "S41-T4-B-E2 · 1. Ejecuta el starter: rechaza a quien supera la cuota aunque recibió su 429.\n2. Calcula el código esperado: 429 si `used` supera `limit`; 200 si no.\n3. Si el código no coincide o hay PII en el registro, devuelve `THROTTLE_AND_REDACT`.\n4. Si el cliente v1 dejó de leer, devuelve `INSPECT_COMPATIBILITY`.\n5. Salida: una línea por caso.",
        hint: "Lo que se revisa es la respuesta del servicio, no el consumo del cliente.",
        hints: [
          "Lo que se revisa es la respuesta del servicio, no el consumo del cliente.",
          "Es la misma idea de T1-A-E2: calcula lo esperado y compáralo. Las otras dos comprobaciones van en sus propias líneas.",
        ],
        edgeCases: ["429 correcto", "petición exactamente en el límite", "exceso admitido con 200"],
        tests: "Siete casos: tres `PASS`, dos `THROTTLE_AND_REDACT`, un `INSPECT_COMPATIBILITY` y un `MISSING:pii_in_log`.",
        feedback:
          "`exceso_con_429` pasa: el límite hizo su trabajo. `exceso_admitido` consumió más de lo acordado y nadie lo frenó. `consumidor_roto` tiene cuota y registro perfectos, y aun así un cliente dejó de leer.",
        retrospective:
          "Tres señales, tres motivos distintos para no publicar. Pregunta: ¿qué caso cambia si comparas con `>=`? En E3 la prueba del cliente v1 puede no haberse ejecutado.",
        starterCode: {
          language: 'python',
          title: "s41-t4-b-e2.py",
          code: `# CASO-ARE-041-4B · revisar lo que vio el cliente (sintético)
# DEFECT: castiga el consumo alto y no mira la respuesta ni al cliente v1
def assess(record: dict) -> str:
    required = {"case_id", "old_consumer_passes", "limit", "used", "status", "pii_in_log"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    return "THROTTLE_AND_REDACT" if record["used"] >= record["limit"] else "PASS"

base = {
    "case_id": "CASO-ARE-041-4B", "old_consumer_passes": True, "limit": 100, "used": 73,
    "status": 200, "pii_in_log": False,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "used": 100},
    "exceso_con_429": {**base, "used": 110, "status": 429},
    "exceso_admitido": {**base, "used": 110},
    "pii_en_registro": {**base, "pii_in_log": True},
    "consumidor_roto": {**base, "old_consumer_passes": False},
    "sin_dato_de_pii": {k: v for k, v in base.items() if k != "pii_in_log"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t4-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "old_consumer_passes", "limit", "used", "status", "pii_in_log"}
    missing = sorted(k for k in required if record.get(k) in (None, ""))
    if missing:
        return "MISSING:" + ",".join(missing)
    esperado = 429 if record["used"] > record["limit"] else 200
    if record["status"] != esperado or record["pii_in_log"]:
        return "THROTTLE_AND_REDACT"
    if not record["old_consumer_passes"]:
        return "INSPECT_COMPATIBILITY"
    return "PASS"

base = {
    "case_id": "CASO-ARE-041-4B", "old_consumer_passes": True, "limit": 100, "used": 73,
    "status": 200, "pii_in_log": False,
}
casos = {
    "normal": base,
    "en_el_limite": {**base, "used": 100},
    "exceso_con_429": {**base, "used": 110, "status": 429},
    "exceso_admitido": {**base, "used": 110},
    "pii_en_registro": {**base, "pii_in_log": True},
    "consumidor_roto": {**base, "old_consumer_passes": False},
    "sin_dato_de_pii": {k: v for k, v in base.items() if k != "pii_in_log"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
`,
          output: `normal PASS
en_el_limite PASS
exceso_con_429 PASS
exceso_admitido THROTTLE_AND_REDACT
pii_en_registro THROTTLE_AND_REDACT
consumidor_roto INSPECT_COMPATIBILITY
sin_dato_de_pii MISSING:pii_in_log`,
        },
      },
      {
        id: "S41-T4-B-E3",
        subtopicId: "S41-T4-B",
        kind: "transfer",
        title: "Gate edge: throttle o inspeccionar",
        preamble:
          "- **Contexto:** es la última revisión antes de publicar. En algunas fichas nadie corrió la prueba del cliente v1 (`None`) o nadie revisó el registro.\n- **Meta:** que `decide` devuelva `CONTINUE`, `THROTTLE_AND_REDACT` o `INSPECT_COMPATIBILITY`.\n- **Éxito:** un registro sin revisar se trata como si tuviera PII.\n- **Límites:** la cuota y la PII van antes que la compatibilidad.",
        instruction:
          "S41-T4-B-E3 · 1. Ejecuta el starter: los datos sin revisar pasan como buenos.\n2. Frena si el código no corresponde a la cuota o si no consta que el registro esté limpio.\n3. Después, pide inspección si no consta que el cliente v1 siga leyendo.\n4. Salida: una decisión por caso.",
        hint: "Para aprobar hace falta que conste lo bueno: PII en `False` y cliente v1 en `True`. Lo demás es duda.",
        hints: [
          "Para aprobar hace falta que conste lo bueno: PII en `False` y cliente v1 en `True`. Lo demás es duda.",
          "`record[\"pii_in_log\"] is not False` y `record[\"old_consumer_passes\"] is not True` tratan `None` como duda. Cada una va en su propia rama.",
        ],
        edgeCases: ["registro sin revisar", "cliente v1 sin probar", "PII y cliente roto a la vez"],
        tests: "Seis casos: un `CONTINUE`, tres `THROTTLE_AND_REDACT` y dos `INSPECT_COMPATIBILITY`.",
        feedback:
          "`registro_sin_revisar` y `v1_sin_probar` son dos dudas con destinos distintos, porque las resuelven personas distintas. `pii_y_v1_roto` atiende primero los datos personales: cada minuto se guarda otro.",
        retrospective:
          "Publicar exige pruebas a favor, no ausencia de pruebas en contra. Pregunta: ¿qué dos casos se aprobarían si escribes `if record[\"pii_in_log\"]` y `is False`? El proyecto une ahora todas las piezas de la sección.",
        starterCode: {
          language: 'python',
          title: "s41-t4-b-e3.py",
          code: `# CASO-ARE-041-4B · última revisión antes de publicar (sintético)
# DEFECT: lo que nadie comprobó pasa como bueno
def decide(record: dict) -> str:
    esperado = 429 if record["used"] > record["limit"] else 200
    if record["old_consumer_passes"] is False:
        return "INSPECT_COMPATIBILITY"
    if record["status"] != esperado or record["pii_in_log"]:
        return "THROTTLE_AND_REDACT"
    return "CONTINUE"

base = {
    "case_id": "CASO-ARE-041-4B", "old_consumer_passes": True, "limit": 100, "used": 73,
    "status": 200, "pii_in_log": False,
}
casos = {
    "normal": base,
    "exceso_admitido": {**base, "used": 110},
    "registro_sin_revisar": {**base, "pii_in_log": None},
    "v1_sin_probar": {**base, "old_consumer_passes": None},
    "consumidor_roto": {**base, "old_consumer_passes": False},
    "pii_y_v1_roto": {**base, "pii_in_log": True, "old_consumer_passes": False},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
        },
        solutionCode: {
          language: 'python',
          title: "s41-t4-b-e3.py",
          code: `def decide(record: dict) -> str:
    esperado = 429 if record["used"] > record["limit"] else 200
    if record["status"] != esperado or record["pii_in_log"] is not False:
        return "THROTTLE_AND_REDACT"
    if record["old_consumer_passes"] is not True:
        return "INSPECT_COMPATIBILITY"
    return "CONTINUE"

base = {
    "case_id": "CASO-ARE-041-4B", "old_consumer_passes": True, "limit": 100, "used": 73,
    "status": 200, "pii_in_log": False,
}
casos = {
    "normal": base,
    "exceso_admitido": {**base, "used": 110},
    "registro_sin_revisar": {**base, "pii_in_log": None},
    "v1_sin_probar": {**base, "old_consumer_passes": None},
    "consumidor_roto": {**base, "old_consumer_passes": False},
    "pii_y_v1_roto": {**base, "pii_in_log": True, "old_consumer_passes": False},
}
for nombre, record in casos.items():
    print(nombre, decide(record))
`,
          output: `normal CONTINUE
exceso_admitido THROTTLE_AND_REDACT
registro_sin_revisar THROTTLE_AND_REDACT
v1_sin_probar INSPECT_COMPATIBILITY
consumidor_roto INSPECT_COMPATIBILITY
pii_y_v1_roto THROTTLE_AND_REDACT`,
        },
      },
    ],
  },
  youDo: {
    title: "APIs con FastAPI y contratos HTTP",
    context: "La oficina ficticia de Arequipa (`CASO-ARE-041`) quiere ofrecer su comparación de registros a otros equipos mediante una API versionada de jobs. Recibes peticiones con un cliente sintético y una Idempotency-Key. Entregas respuestas con el código que corresponde, sin PII ni campos internos, y errores con un solo formato. El servicio inicial acepta todo, duplica los reintentos y registra datos personales. La función `readiness()` ejecuta las comprobaciones y dice qué falta.",
    objectives: [
      "Crear un job con 201 y `Location`, devolver la misma respuesta ante un reintento y rechazar con 409 la clave reutilizada con otro cuerpo.",
      "Rechazar un cuerpo inválido (422), una cuota agotada (429) y una operación lenta (504) sin crear jobs ni guardar la clave.",
      "Leer un job y recorrer el listado con un cursor keyset, con campos v1 estables y sin claves internas.",
      "Entregar evidencia que otra persona pueda repetir en su equipo, sin PII real, secretos ni servicios externos.",
    ],
    requirements: [
      "Usa solo datos sintéticos de `CASO-ARE-041` y la biblioteca estándar.",
      "Completa los 11 pasos marcados en el código inicial hasta que imprima `CASO-ARE-041 READY 0`. No cambies las comprobaciones.",
      "Usa `problema()` en todos los errores: `type`, `title`, `status` y `trace_id`, más `fields` en el 422.",
      "Guarda la respuesta de cada clave por cliente y operación, y compara el cuerpo sin depender del orden de sus campos.",
      "Añade tres pruebas propias: un caso normal (crear y reintentar), un rechazo (409 o 422) y uno incierto (una petición que recibe 504 y se repite).",
      "Siembra dos fallos, uno en una regla y otro en un código de estado, y anota qué comprobación señaló cada uno.",
      "Escribe en el README la tabla que relaciona tu código con FastAPI: `@app.post`, `Depends`, `JobCreate`, `JobView` y OpenAPI.",
      "Incluye el comando para ejecutar el proyecto, la salida esperada, un riesgo que quede abierto con su responsable y cómo volver a la versión anterior.",
    ],
    starterCode: `import json

CASE_ID = "CASO-ARE-041"
PRIORIDADES = ("low", "normal", "high")
PUBLICOS = ("job_id", "name", "priority", "status")
LIMITE = 100          # peticiones por minuto y cliente
PRESUPUESTO_MS = 700  # tiempo que el servicio dedica a una petición
TITULOS = {
    "validation-error": "El cuerpo no cumple el esquema",
    "idempotency-conflict": "La clave ya se usó con otro cuerpo",
    "not-found": "El job no existe",
    "rate-limited": "Se agotó la cuota del minuto",
    "upstream-timeout": "El servicio tardó demasiado",
}


def nuevo_servicio() -> dict:
    return {"jobs": {}, "claves": {}, "log": []}


def problema(status: int, codigo: str, trace_id: str, **extra) -> dict:
    """Problem Details (RFC 9457) con trace_id como campo propio."""
    tipo = f"https://api.example/errors/{codigo}"
    return {"type": tipo, "title": TITULOS[codigo], "status": status, "trace_id": trace_id, **extra}


def campos_invalidos(body: dict) -> list[str]:
    # Paso 1: name con contenido y priority dentro de PRIORIDADES
    return []


def public_view(job: dict) -> dict:
    # Paso 2: solo los campos de PUBLICOS
    return job


def post_job(servicio: dict, cliente: str, clave: str, body: dict,
             usadas: int = 1, tarda_ms: int = 50, trace_id: str = "tr-are-041"):
    """Devuelve (status, cabeceras, cuerpo)."""
    # Paso 3: cuota agotada -> 429 con la cabecera Retry-After
    # Paso 4: cuerpo inválido -> 422 con la lista fields
    # Paso 5: misma clave del mismo cliente -> respuesta guardada, o 409 si cambia el cuerpo
    # Paso 6: tarda_ms por encima de PRESUPUESTO_MS -> 504, sin job y sin clave guardada
    # Paso 7: el servidor asigna job_id y status; el cliente no puede pisarlos
    # Paso 8: 201 con la cabecera Location
    job = {"job_id": f"job-{len(servicio['jobs']) + 1:03d}", "status": "queued", "internal_key": "k-7", **body}
    servicio["jobs"][job["job_id"]] = job
    # Paso 9: registra trace_id, job_id y status, nunca el cuerpo
    servicio["log"].append({"trace_id": trace_id, **body})
    return 200, {}, public_view(job)


def get_job(servicio: dict, job_id: str, trace_id: str = "tr-are-042"):
    # Paso 10: 404 con Problem Details si no existe
    return 200, {}, public_view(servicio["jobs"].get(job_id, {}))


def listar(servicio: dict, despues_de: str = "", size: int = 2):
    # Paso 11: cursor keyset; next es el último job_id de la página, o None al terminar
    ids = sorted(servicio["jobs"])
    return 200, {}, {"data": ids[:size], "next": None}


# --- Comprobaciones: léelas, pero no las cambies ---
PEDIDO = {"name": "er-run", "priority": "normal"}


def con_formato(cuerpo: dict, status: int) -> bool:
    return cuerpo.get("status") == status and {"type", "title", "trace_id"} <= cuerpo.keys()


def revisar_creacion() -> dict[str, bool]:
    s = nuevo_servicio()
    status, cabeceras, job = post_job(s, "cli-a", "k1", PEDIDO)
    otra_vez = post_job(s, "cli-a", "k1", {"priority": "normal", "name": "er-run"})
    tras_reintento = len(s["jobs"])
    conflicto, _, detalle = post_job(s, "cli-a", "k1", {**PEDIDO, "name": "otro"})
    tras_conflicto = len(s["jobs"])
    vecino = post_job(s, "cli-b", "k1", PEDIDO)
    intruso = post_job(s, "cli-c", "k1", {**PEDIDO, "job_id": "job-999", "status": "done"})[2]
    return {
        "create_201": status == 201 and cabeceras.get("Location") == "/v1/jobs/job-001"
        and set(job) == set(PUBLICOS),
        "servidor_asigna_id": intruso.get("job_id") == "job-003" and intruso.get("status") == "queued",
        "replay_sin_duplicar": otra_vez == (status, cabeceras, job) and tras_reintento == 1,
        "conflicto_409": conflicto == 409 and con_formato(detalle, 409) and tras_conflicto == 1,
        "otro_cliente_crea": vecino[0] == 201 and vecino[2].get("job_id") == "job-002",
    }


def revisar_rechazos() -> dict[str, bool]:
    s = nuevo_servicio()
    malos = ({"name": "er-run"}, {**PEDIDO, "priority": "urgente"}, {**PEDIDO, "name": ""})
    rechazos = [post_job(s, "cli-a", f"m{i}", body) for i, body in enumerate(malos)]
    exceso, espera, aviso = post_job(s, "cli-a", "k2", PEDIDO, usadas=101)
    lento, _, demora = post_job(s, "cli-a", "k3", PEDIDO, tarda_ms=900)
    sin_efecto = not s["jobs"] and not s["claves"]
    ausente, _, falta = get_job(s, "job-404")
    return {
        "invalido_422": [(r[0], r[2].get("fields")) for r in rechazos]
        == [(422, ["priority"]), (422, ["priority"]), (422, ["name"])],
        "exceso_429": exceso == 429 and "Retry-After" in espera and con_formato(aviso, 429),
        "timeout_504": lento == 504 and con_formato(demora, 504),
        "rechazo_sin_efecto": sin_efecto,
        "reintento_tras_504": post_job(s, "cli-a", "k3", PEDIDO)[0] == 201,
        "limite_exacto_pasa": post_job(s, "cli-a", "k4", PEDIDO, usadas=100)[0] == 201,
        "ausente_404": ausente == 404 and con_formato(falta, 404),
    }


def revisar_lectura() -> dict[str, bool]:
    s = nuevo_servicio()
    creados = [post_job(s, "cli-a", f"k{i}", {**PEDIDO, "email": "a@example.com"})[2] for i in range(5)]
    leido = get_job(s, "job-001")[2]
    vistas, cursor = [], ""
    for _ in range(5):
        pagina = listar(s, cursor)[2]
        vistas += pagina["data"]
        s["jobs"].pop(pagina["next"], None)  # alguien borra la fila del cursor
        cursor = pagina["next"]
        if cursor is None:
            break
    return {
        "lectura_v1": {"job_id", "status"} <= leido.keys(),
        "sin_campos_internos": all(set(j) <= set(PUBLICOS) for j in [*creados, leido]),
        "paginas_completas": vistas == [f"job-{i:03d}" for i in range(1, 6)],
        "traza_sin_pii": len(s["log"]) == 5 and "email" not in json.dumps(s["log"])
        and all({"trace_id", "job_id"} <= fila.keys() for fila in s["log"]),
    }


def readiness() -> tuple[str, list[str]]:
    resultado = {**revisar_creacion(), **revisar_rechazos(), **revisar_lectura()}
    pendientes = [nombre for nombre, cumple in resultado.items() if not cumple]
    return ("BLOCKED" if pendientes else "READY"), pendientes


estado, pendientes = readiness()
print(CASE_ID, estado, len(pendientes))
for nombre in pendientes:
    print("-", nombre)
`,
    portfolioNote: "Esta API es una pieza de CP-N4-A, el proyecto «Plataforma de Servicio Python Gobernada» que cierras en S43. Muestra la salida con `BLOCKED` y sus pendientes, y después la salida con `READY 0`: juntas prueban que las comprobaciones distinguen un servicio malo de uno bueno. Como ampliación, reescribe `post_job` en FastAPI y pruébalo con `TestClient`, el cliente de pruebas que enlaza la sección.",
    rubric: [
      { criterion: "Contrato de creación: 201 con `Location`, reintento con la misma respuesta, 409 y clave separada por cliente.", weight: "25%" },
      { criterion: "Pruebas: las tres propias, los dos fallos sembrados y la comprobación que señaló cada uno.", weight: "20%" },
      { criterion: "Privacidad: ni campos internos en las respuestas ni datos personales en los errores o el registro.", weight: "15%" },
      { criterion: "Reproducibilidad: comando, salida esperada y datos sintéticos que otra persona puede ejecutar.", weight: "15%" },
      { criterion: "Operación: 429, 504 sin efectos, `trace_id` en cada registro y forma de volver atrás.", weight: "15%" },
      { criterion: "Comunicación: tabla de equivalencias con FastAPI, límites del modelo y riesgo abierto con responsable.", weight: "10%" },
    ],
    retrospective:
      "Antes de entregar, responde tres preguntas. (1) ¿Qué comprobación se pone en rojo si guardas la clave antes de saber si la operación terminó? (2) El modelo atiende una petición por vez: ¿qué pieza de T1-B necesitarías para dos simultáneas con la misma clave? (3) ¿Qué frase del README explica en 30 segundos qué hacía el servicio antes y qué hace ahora? En S42 añades permisos, esquemas estrictos y privacidad sobre esta misma API.",
  },
  selfCheck: {
    questions: [
      {
        question: "Una petición `POST /v1/jobs` guarda el job y devuelve sus datos. ¿Qué código le corresponde?",
        options: ["201, con la dirección del job en `Location`", "200, porque la petición terminó sin errores", "204, porque el job todavía no tiene resultado", "202, porque el trabajo del job sigue en cola"],
        correctIndex: 0,
        explanation: "201 indica que hay un recurso nuevo y consultable. 200 describe una lectura. 204 anuncia una respuesta sin cuerpo, y aquí hay cuerpo. 202 serviría si el servicio solo hubiera aceptado el pedido: aquí el registro del job ya existe, aunque su trabajo siga pendiente.",
      },
      {
        question: "Un cliente repite una Idempotency-Key con un cuerpo distinto del original. ¿Qué debe hacer el servicio de esta sección?",
        options: ["Crear un segundo job, porque el cuerpo es otro", "Devolver la respuesta guardada del primer pedido", "Responder 409 y no crear nada", "Actualizar el primer job con el cuerpo nuevo"],
        correctIndex: 2,
        explanation: "La clave identifica un pedido concreto, y otro cuerpo es otro pedido. Devolver la respuesta guardada haría creer al cliente que su cambio se aplicó. Crear o actualizar en silencio también lo deja sin saber qué ocurrió.",
      },
      {
        question: "¿Cómo se arma la respuesta pública de un job?",
        options: ["Copiando el registro interno y quitando `internal_key`", "Devolviendo el mismo cuerpo que envió el cliente", "Con el registro completo, si el cliente es de confianza", "Con una lista de campos permitidos, igual a la que declara OpenAPI"],
        correctIndex: 3,
        explanation: "La lista de permitidos deja fuera cualquier campo interno que se añada después. Quitar `internal_key` protege solo de lo que hoy recuerdas. Devolver el cuerpo recibido puede repetir datos personales, y la confianza en el cliente no convierte un campo interno en parte del contrato.",
      },
      {
        question: "FastAPI recibe un cuerpo sin un campo obligatorio del modelo Pydantic. ¿Qué responde por defecto?",
        options: ["200, con el campo completado con un valor vacío", "422, con el detalle de los campos que fallan", "405, porque el método no admite ese cuerpo", "500, porque el modelo lanza una excepción"],
        correctIndex: 1,
        explanation: "FastAPI valida antes de llamar a tu función y convierte el error en un 422 con detalle. No inventa valores para un campo obligatorio. 405 se refiere al método y la ruta, y 500 sería un fallo del servidor, no del cuerpo recibido.",
      },
      {
        question: "Un cliente envía dos veces el mismo pedido con la misma Idempotency-Key. ¿Qué demuestra que el servicio funciona?",
        options: ["Que las dos respuestas son iguales y hay un solo job", "Que la segunda respuesta lleva la etiqueta `replay`", "Que la segunda petición recibe un error 409", "Que la clave se borra después de la primera petición"],
        correctIndex: 0,
        explanation: "Hay que comprobar el efecto: un solo job y la misma respuesta. Una etiqueta `replay` puede convivir con un job duplicado. 409 corresponde a otro cuerpo, y si la clave se borra enseguida, el reintento vuelve a crear.",
      },
      {
        question: "¿Qué le toca al handler de `POST /v1/jobs` en un diseño con inyección de dependencias?",
        options: ["Abrir la base de datos y aplicar las reglas del negocio", "Pasar el objeto `Request` al dominio para que lea las cabeceras", "Pedir el almacén, llamar al dominio y devolver la vista", "Guardar los jobs en una variable global que las pruebas vacían"],
        correctIndex: 2,
        explanation: "El handler conecta piezas, y por eso una prueba puede cambiar el almacén. Si abre la base o usa una variable global, la prueba toca datos reales. Si el dominio recibe `Request`, no se puede probar sin el framework web.",
      },
      {
        question: "Un score pesado se consultará horas después. ¿Qué necesita además de salir del bucle de eventos?",
        options: ["Una función `async def` con `await` delante del cálculo", "Una tarea de `BackgroundTasks` en el mismo proceso", "Un timeout más largo para la petición del cliente", "Una cola o tabla durable, escrita antes de responder"],
        correctIndex: 3,
        explanation: "Salir del bucle evita frenar a los demás, pero el trabajo aún puede perderse en un reinicio; la cola durable lo conserva. `await` no saca un cálculo del hilo. `BackgroundTasks` vive en el proceso y cae con él, y un timeout largo solo hace esperar más.",
      },
      {
        question: "Con una cuota de 100 peticiones por minuto, llega la número 101. ¿Qué debe recibir el cliente?",
        options: ["500, para que quede registrado como un fallo", "429, con `Retry-After` para saber cuánto esperar", "200, con `remaining` en -1 para que se modere", "404, para no revelar que existe un límite"],
        correctIndex: 1,
        explanation: "429 dice que el límite es del cliente y `Retry-After`, cuándo volver. Un 500 señala un fallo del servidor y provoca reintentos inmediatos. Un 200 deja pasar el exceso, y un 404 haría creer que la ruta no existe.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "FastAPI",
        url: "https://fastapi.tiangolo.com/",
        note: "Routing, dependencies, modelos y testing",
      },
      {
        label: "FastAPI tutorial",
        url: "https://fastapi.tiangolo.com/tutorial/",
        note: "Path operations y dependencies",
      },
      {
        label: "FastAPI Testing",
        url: "https://fastapi.tiangolo.com/tutorial/testing/",
        note: "TestClient y contratos HTTP",
      },
      {
        label: "HTTP Semantics — RFC 9110",
        url: "https://www.rfc-editor.org/rfc/rfc9110",
        note: "Métodos, status y semántica HTTP",
      },
      {
        label: "Problem Details — RFC 9457",
        url: "https://www.rfc-editor.org/rfc/rfc9457",
        note: "Formato común para los errores: type, title, status y campos propios",
      },
      {
        label: "OpenAPI Specification",
        url: "https://spec.openapis.org/oas/latest.html",
        note: "Contrato interoperable de API",
      },
      {
        label: "Pydantic",
        url: "https://docs.pydantic.dev/",
        note: "Validación y serialización de request/response",
      },
      {
        label: "Stripe — Idempotent requests",
        url: "https://stripe.com/docs/api/idempotent_requests",
        note: "Idempotency-Key en la práctica",
      },
      {
        label: "OWASP API Security Top 10",
        url: "https://owasp.org/www-project-api-security/",
        note: "Riesgos frecuentes en una API",
      },
      {
        label: "Python asyncio",
        url: "https://docs.python.org/3/library/asyncio.html",
        note: "Handlers async y límites",
      },
      {
        label: "FastAPI — Concurrency and async / await",
        url: "https://fastapi.tiangolo.com/async/",
        note: "Cuándo usar `def`, que corre en hilos, y cuándo `async def`",
      },
      {
        label: "FastAPI — Background Tasks",
        url: "https://fastapi.tiangolo.com/tutorial/background-tasks/",
        note: "Qué tareas cortas caben y cuándo hace falta una cola",
      },
      {
        label: "IETF — borrador Idempotency-Key",
        url: "https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/",
        note: "Propuesta de códigos: 400 sin clave, 422 con otro cuerpo, 409 con el primero en curso",
      },
    ],
    books: [
      { label: "Designing Data-Intensive Applications", note: "Contratos, consistencia y operación" },
      { label: "Site Reliability Engineering", note: "SLO, rate limits y cambio seguro" },
    ],
    courses: [
      { label: "Coursera — API design", url: "https://www.coursera.org/courses?query=api%20design", note: "Semántica REST e idempotencia" },
      { label: "MIT 6.100L", url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/", note: "Contratos verificables" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python/", note: "Tests y proyectos reproducibles" },
      { label: "Py4E", url: "https://www.py4e.com", note: "Fundamentos de HTTP, paso a paso" },
      { label: "pytest", url: "https://docs.pytest.org/", note: "Unit/contract tests" },
    ],
  },
}
