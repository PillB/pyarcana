/**
 * S42 — Schemas, seguridad y privacidad de servicios
 *
 * The filename and the exported id ("graph-rag") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section42: CourseSection = {
  id: "graph-rag",
  index: 42,
  title: "Schemas, seguridad y privacidad de servicios",
  shortTitle: "Schemas y seguridad",
  tagline: "Modelo de amenazas y pruebas de permisos: un usuario no lee el caso de otro ni recupera datos redactados",
  estimatedHours: 9,
  level: "Producción gobernada",
  phase: 3,
  icon: "Share2",
  accentColor: "bg-gradient-to-br from-amber-500 to-red-600",
  jobRelevance:
    "En fintech, salud, retail o gobierno digital, una API atiende a muchas personas a la vez, y un permiso mal comprobado muestra a una los datos de otra. Aquí aprendes a cerrar esos huecos en cuatro frentes: la forma del mensaje, el permiso sobre cada recurso, las entradas que intentan engañar al servidor y los datos que guardas de más. Entregas un modelo de amenazas (qué proteges, por dónde pueden entrar y cómo lo evitas) y una matriz de permisos con sus pruebas.",
  learningOutcomes: [
    { text: "Definir un schema estricto, que comprueba claves, tipos y vocabulario, y probarlo con un mensaje rechazado por cada regla." },
    { text: "Evolucionar un contrato con campos opcionales y con uniones de mensajes en las que cada tipo tiene su rama, sin romper a los lectores anteriores." },
    { text: "Separar autenticación (quién eres) de autorización (qué puedes hacer), y denegar la lectura de un caso ajeno aunque la sesión sea válida." },
    { text: "Dar a cada servicio su identidad y sus permisos estrechos, y dejar cerradas las rutas que nadie declaró." },
    { text: "Rechazar entradas peligrosas: cuerpos enormes, texto inyectado en SQL, URLs que llevan a la red interna (SSRF) y rutas que salen de su carpeta." },
    { text: "Mantener los secretos fuera del repositorio, cifrar con bibliotecas auditadas y publicar con dependencias fijadas y sin vulnerabilidades críticas conocidas (CVE)." },
    { text: "Recolectar solo los campos que una finalidad necesita y dejar de mostrarlos cuando vence su plazo." },
    { text: "Auditar sin datos personales, borrar también las copias derivadas y comprobar que un campo redactado no reaparece." },
  ],
  theory: [
    {
      heading: "El mismo pedido, ahora sin suponer que quien llama es de fiar",
      paragraphs: [
        "El JSON que ayer procesaste sin pestañear puede venir hoy de alguien que no debería ver ese caso. Nada en la forma del pedido lo delata: viene bien escrito, con los campos correctos y un token válido, la credencial que dice quién llama. La sección anterior te enseñó a versionar y responder; esta te enseña a desconfiar en el orden correcto.",
        "Piensa en la puerta de un edificio con recepción. Que el documento esté bien impreso solo prueba que es un documento. Después hay que ver si esa persona es quien dice ser (**autenticación**, abreviada *authn*) y si tiene derecho a subir a ese piso en particular (**autorización**, *authz*). Son dos preguntas distintas, y confundirlas es cómo un sistema termina dejando que un inquilino abra el departamento de al lado.",
        "El primer filtro es la forma. Un **schema** describe qué campos y tipos admite un mensaje, y un **schema estricto** además rechaza los que sobran. Un campo extra aceptado en silencio es la grieta por donde entra un valor que nadie validó. Después viene el permiso, y la regla es negar por defecto (*deny-by-default*): si el sistema no puede demostrar que tienes derecho, no lo tienes. Recién al final se mira el contenido, porque una URL o una ruta también son entradas. Un servidor que sigue cualquier dirección que le pasen termina pidiendo datos a su propia red por encargo de un extraño.",
        "La pregunta que se repite en cada subtema tiene tres partes: **¿quién es, qué está pidiendo, y tiene derecho a eso?** Ninguna de las tres se responde mirando el formato.",
        "Queda un ciclo de higiene: guardar solo el dato necesario, solo el tiempo necesario, y poder borrarlo de verdad cuando toca. Modelas todo con la biblioteca estándar, sobre todo diccionarios y conjuntos, en un caso sintético y sin levantar servicios.",
      ],
      callout: {
        type: "info",
        title: "Qué aporta esta sección a CP-N4-A",
        content:
          "CP-N4-A es el proyecto integrador «Plataforma de Servicio Python Gobernada» que cierras en S43. S42 le aporta dos garantías que se pueden probar: una analista no lee el caso de otra persona, y un campo redactado no reaparece en logs, respuestas ni respaldos activos. Cuando falta un dato para decidir, la petición se detiene y la revisa una persona. A ese hábito se le llama *fail-closed*: ante la duda, se deniega.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia. Reúne el entregable, el orden de los subtemas y los criterios con que se acepta.",
        "**Producto incremental.** Un modelo de amenazas (*threat model*: qué proteges, por dónde pueden entrar y cómo lo evitas) y una matriz de permisos con pruebas. El entregable se devuelve si acepta un campo extra o una URL no autorizada. También si una analista lee un caso ajeno, o si un registro vencido se sigue mostrando.",
        "**Orden de los subtemas.** T1 fija la forma del mensaje y su evolución. T2 pasa al permiso sobre el recurso. T3 mira el abuso de la entrada y los secretos. T4 cierra con minimización, auditoría y borrado. La función `handle` encadena los dos primeros filtros en ese mismo orden.",
      ],
      code: {
        language: 'python',
        title: "s42_map_contract.py",
        code: `CAMPOS = {"case_id", "status"}

def handle(payload: dict, actor: str, owner: str, permisos: set) -> str:
    """Dos filtros en orden: primero la forma, después el permiso."""
    if set(payload) != CAMPOS:
        return "REJECT_SCHEMA"
    if actor != owner or "cases:read" not in permisos:
        return "DENY_CROSS_TENANT"
    return "CONTINUE"

ticket = {"case_id": "CASO-CUS-042", "status": "open"}
lectura = {"cases:read"}
print("caso propio", handle(ticket, "u1", "u1", lectura))
print("caso ajeno", handle(ticket, "u1", "u2", lectura))
print("campo extra", handle({**ticket, "note": "x"}, "u1", "u1", lectura))
# Las dos fallas juntas: responde el primer filtro
print("extra y ajeno", handle({**ticket, "note": "x"}, "u1", "u2", lectura))
`,
        output: `caso propio CONTINUE
caso ajeno DENY_CROSS_TENANT
campo extra REJECT_SCHEMA
extra y ajeno REJECT_SCHEMA`,
      },
    },
    {
      heading: "Pydantic y JSON Schema",
      figure: {
        id: "S42-trust-boundary",
        caption:
          "La forma se rechaza antes de authz y antes de los logs: queda registrado que hubo un rechazo, sin copiar el valor del campo no declarado.",
        alt:
          "Grafo del cliente a la validación, de ahí a authz y al dominio, con una rama a logs solo tras validar.",
      },
      subtopicId: "S42-T1-A",
      paragraphs: [
        "El **borde HTTP** es el punto donde tu servicio recibe un mensaje ajeno. Ahí el **schema** fija tres cosas: qué claves son obligatorias, cuáles están permitidas y qué tipo tiene cada valor. **Pydantic**, que en S41 validó el cuerpo de cada petición, lo escribe como una clase. **JSON Schema** lo escribe como un documento JSON que otros lenguajes también leen, y Pydantic puede generarlo a partir de la clase.",
        "Ninguno de los dos es estricto por defecto. Pydantic ignora las claves que no conoce, y se vuelve estricto con `extra=\"forbid\"`. JSON Schema las admite, salvo que el documento diga `additionalProperties: false`. Un schema estricto deja pasar el mensaje cuando `required ⊆ claves ⊆ properties`: no falta ninguna obligatoria y no sobra ninguna. Por eso una clave opcional, como `region`, está en `properties` y no en `required`.",
        "Los valores también se revisan. `case_id` y `status` son textos, y `status` usa un vocabulario que define el negocio: `open` o `closed`, declarado con `enum`. El rechazo ocurre antes de evaluar permisos y de escribir en los logs, y el código de esta sección es `REJECT_SCHEMA`.",
        "En `CASO-CUS-042-1A`, un ticket sintético de soporte, el borde HTTP contesta 422 a cualquier forma incorrecta, como en S41. Al revisar esos rechazos, el equipo separa dos situaciones. Una clave de más o un `status` inventado son un incumplimiento demostrado. Si falta `status`, nadie sabe cuál era, así que se pide el dato con `REVIEW_BUSINESS_INVARIANT`. En ninguno de los dos casos el ticket entra.",
      ],
      code: {
        language: 'python',
        title: "pydantic_jsonschema.py",
        code: `import json

schema = {  # el mismo documento que publicarías como JSON Schema
    "type": "object",
    "required": ["case_id", "status"],
    "properties": {
        "case_id": {"type": "string"},
        "status": {"type": "string", "enum": ["open", "closed"]},
        "region": {"type": "string"},  # opcional: permitida, no obligatoria
    },
    "additionalProperties": False,
}

def validate_case(payload: dict) -> bool:
    if not set(schema["required"]) <= set(payload) <= set(schema["properties"]):
        return False
    if not all(isinstance(valor, str) for valor in payload.values()):
        return False
    return payload["status"] in schema["properties"]["status"]["enum"]

cuerpo = '{"case_id": "C1", "status": "open", "note_interna": "x"}'
payload = json.loads(cuerpo)
# Error: que el JSON se pueda leer no dice si la forma es la acordada
print("error: json leído, claves", sorted(payload))
# Corrección: el mismo cuerpo pasa por el schema estricto
print("correccion: válido", validate_case(payload))

print("limpio", validate_case({"case_id": "C1", "status": "open"}))
print("con region", validate_case({"case_id": "C1", "status": "open", "region": "sur"}))
print("id numérico", validate_case({"case_id": 1, "status": "open"}))
print("status maybe", validate_case({"case_id": "C1", "status": "maybe"}))`,
        output: `error: json leído, claves ['case_id', 'note_interna', 'status']
correccion: válido False
limpio True
con region True
id numérico False
status maybe False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Evidencia mínima de un schema: el documento publicado y al menos un mensaje rechazado por cada regla (clave de más, clave ausente, tipo y vocabulario). Un único mensaje válido no demuestra que el schema rechace algo.",
      },
    },
    {
      heading: "Evolución, discriminated unions y validación de negocio",
      figure: {
        id: "S42-additive-evolution",
        caption:
          "Poner additionalProperties: false en tus consumidores internos convierte todo cambio aditivo en uno de ruptura.",
        alt:
          "Tres guardas que clasifican un cambio de schema como aditivo o de ruptura.",
      },
      subtopicId: "S42-T1-B",
      paragraphs: [
        "Un cambio es **aditivo** cuando agrega un campo opcional y deja los demás como estaban. El lector de ayer busca `amount`, lo encuentra y sigue. Renombrar `amount`, o cambiar lo que significa, rompe a ese lector y exige una versión nueva del contrato (`VERSION_SCHEMA`).",
        "Un **discriminated union** (unión discriminada) reúne varios tipos de mensaje y usa un campo, aquí `type`, para saber cuál llegó. A cada valor de ese campo se le llama *tag*, es decir, etiqueta. La unión es **exhaustiva** si cada tag tiene una rama que lo atiende. Un tag nuevo sin rama también frena el despliegue, y una rama que quedó de un tag retirado no molesta a nadie.",
        "En `CASO-CUS-042-1B`, el canal de notificaciones añade `currency` y no toca `amount`. El lector de ayer sigue funcionando porque ignora los campos que no conoce. Eso no contradice el borde estricto de T1-A, porque son dos contratos con amenazas distintas. El borde recibe mensajes de clientes que no controlas, y una clave no declarada es superficie de ataque. El lector interno consume eventos de tu propio sistema, y tolerar campos nuevos es lo que permite agregarlos.",
        "La forma correcta tampoco garantiza que el contenido tenga sentido. Una **regla de negocio** compara valores entre sí: un ticket no puede cerrarse antes de abrirse, aunque las dos fechas estén bien escritas. Se comprueba en el servidor después del schema. El formulario puede avisar antes, y aun así el servidor lo repite, porque un cliente puede saltarse el formulario.",
      ],
      code: {
        language: 'python',
        title: "evolution_unions_business_val.py",
        code: `def lector_v1(evento: dict) -> int:
    return int(evento["amount"])  # ignora cualquier otro campo

# Error: renombrar un campo que alguien lee
try:
    lector_v1({"type": "email", "total": 10})
except KeyError as e:
    print("error: el lector v1 no encuentra", e)
# Corrección: conservar amount y agregar un campo opcional
print("correccion: el lector v1 lee", lector_v1({"type": "email", "amount": 10, "currency": "PEN"}))

def event_kind(evento: dict) -> str:
    kind = evento.get("type")
    if kind == "email":
        return "EmailEvent"
    if kind == "sms":
        return "SmsEvent"
    raise ValueError(f"tag sin rama: {kind}")

print(event_kind({"type": "sms", "amount": 3}))
try:
    event_kind({"type": "push", "amount": 3})
except ValueError as e:
    print("bloqueado:", e)

def fechas_ok(ticket: dict) -> bool:
    return ticket["opened_at"] <= ticket["closed_at"]

# Las dos fechas tienen forma válida y juntas no tienen sentido
print("fechas", fechas_ok({"opened_at": "2026-03-10", "closed_at": "2026-03-02"}))`,
        output: `error: el lector v1 no encuentra 'amount'
correccion: el lector v1 lee 10
SmsEvent
bloqueado: tag sin rama: push
fechas False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Antes de promover un cambio, ejecuta al lector anterior con el mensaje nuevo y revisa que cada tag tenga rama. Si nadie sabe qué tags atiende un consumidor, pregúntale a su equipo (`MIGRATE_CONSUMERS`) antes de desplegar.",
      },
    },
    {
      heading: "Authn/authz y RBAC",
      subtopicId: "S42-T2-A",
      paragraphs: [
        "La **autenticación** (authn) responde quién llama; la **autorización** (authz) decide si esa persona puede hacer una acción sobre un recurso. Un token firmado o una cookie de sesión resuelven lo primero. Cuando falla la identidad, HTTP responde 401; cuando la identidad es correcta y falta el derecho, 403.",
        "**RBAC** (*role-based access control*, control por roles) agrupa permisos en roles, y cada persona recibe roles. El rol `analyst` trae `cases:read` y el rol `reception`, `cases:create`. Eso dice qué puede hacer alguien, pero no sobre qué casos. Falta el **resource binding**, es decir, atar el permiso al recurso: `actor == owner` comprueba que el ticket sea de quien lo pide. Sin esa línea, una analista legítima lee los casos de los demás con solo cambiar el id. OWASP, la organización que publica las guías de seguridad web, pone esa falla en el primer lugar de su lista de riesgos para APIs.",
        "Un **tenant** (inquilino) es cada cliente u organización que comparte el servicio con otros. En este caso simplificado, cada usuario es su propio tenant, así que un caso ajeno es una lectura *cross-tenant* y devuelve `DENY_CROSS_TENANT`. El mismo código cubre aquí la sesión ausente y el rol sin permiso. Un sistema real suele tener reglas más ricas que comparar dos ids, como equipos o casos compartidos.",
        "Existe una excepción declarada: el permiso `cases:admin` cruza esa frontera, y por eso se concede a pocas personas y se registra cada uso. En `CASO-CUS-042-2A`, `user-a` abre su ticket y se le deniega el de `user-b`. Si la petición llega sin la lista de roles, no hay con qué decidir y la salida es `VERIFY_RESOURCE_OWNER`: una persona confirma de quién es el caso.",
      ],
      code: {
        language: 'python',
        title: "authn_authz_rbac.py",
        code: `PERMISOS_POR_ROL = {
    "analyst": {"cases:read"},
    "reception": {"cases:create"},
    "admin": {"cases:read", "cases:admin"},
}

def permisos_de(roles: set) -> set:
    # un rol que no está en la tabla no aporta ningún permiso
    return {p for rol in roles for p in PERMISOS_POR_ROL.get(rol, set())}

# Error: tener sesión se toma como permiso para leer cualquier caso
def lee_con_sesion(actor: str | None, owner: str) -> bool:
    return actor is not None

print("error: u1 lee el caso de u2", lee_con_sesion("u1", "u2"))

# Corrección: identidad, dueño del recurso y permiso
def can_read(actor: str | None, owner: str, roles: set) -> bool:
    if actor is None:
        return False
    permisos = permisos_de(roles)
    if "cases:admin" in permisos:
        return True
    return actor == owner and "cases:read" in permisos

print("correccion: u1 lee el caso de u2", can_read("u1", "u2", {"analyst"}))
print("caso propio", can_read("u1", "u1", {"analyst"}))
print("rol sin permiso", can_read("u1", "u1", {"reception"}))
print("cases:admin", can_read("u9", "u2", {"admin"}))`,
        output: `error: u1 lee el caso de u2 True
correccion: u1 lee el caso de u2 False
caso propio True
rol sin permiso False
cases:admin True`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "La revisión de permisos usa dos cuentas: con la sesión de A se pide un caso de B y se espera una denegación. Probar que A lee su propio caso no detecta la falla.",
      },
    },
    {
      heading: "Scopes, identidades de servicio y deny-by-default",
      subtopicId: "S42-T2-B",
      paragraphs: [
        "No solo llaman personas. Un worker que prepara reportes también pide cosas a la API, y necesita su propia **identidad de servicio**, como `svc-reporter`. Con una cuenta compartida del tipo `shared-admin` nadie sabe qué servicio hizo cada llamada, ni se puede retirar el acceso de uno sin cortar el de todos.",
        "Un **scope** (alcance) nombra una capacidad estrecha que se concede a esa identidad: `report:prepare` permite preparar reportes y nada más. Dar solo los permisos que la tarea necesita se llama **mínimo privilegio** (*least privilege*). Un comodín como `*` lo rompe, porque concede también lo que todavía no existe.",
        "**Deny-by-default** significa que lo no declarado se deniega. Cada ruta figura en un catálogo junto al scope que exige, y una ruta que nadie registró queda cerrada. La alternativa, una lista de rutas prohibidas, falla el día en que alguien publica una ruta y olvida añadirla.",
        "Los ejercicios resumen esa consulta en una ficha con el scope pedido, los concedidos, el `service_id` y `route_declared`, que dice si la ruta está en el catálogo. El prefijo `svc-` es la convención con que se nombran los servicios. No prueba la identidad, porque cualquiera puede escribir ese texto; la prueba es la credencial que el servicio presenta. En `CASO-CUS-042-2B`, pedir `prod:write` devuelve `DENY_SCOPE`. Si nadie sabe si la ruta está declarada, la salida es `REQUEST_NARROW_GRANT`: se pide un permiso estrecho a quien mantiene el catálogo.",
      ],
      code: {
        language: 'python',
        title: "scopes_service_ids_deny.py",
        code: `CONCEDIDOS = {"svc-reporter": {"report:prepare"}, "svc-worker": {"jobs:run"}}
CATALOGO = {"/reports/prepare": "report:prepare", "/jobs/run": "jobs:run"}

# Error: una lista de lo prohibido deja abierto lo que nadie anotó
PROHIBIDAS = {"/admin"}
print("error: /admin/export abierta", "/admin/export" not in PROHIBIDAS)

# Corrección: solo pasa lo declarado, con el scope que la ruta exige
def allow(service_id: str, ruta: str) -> bool:
    exigido = CATALOGO.get(ruta)
    concedidos = CONCEDIDOS.get(service_id, set())
    return exigido is not None and exigido in concedidos

print("correccion: /admin/export abierta", allow("svc-reporter", "/admin/export"))
for service_id, ruta in [
    ("svc-reporter", "/reports/prepare"),
    ("svc-reporter", "/jobs/run"),
    ("shared-admin", "/jobs/run"),
]:
    print(service_id, ruta, allow(service_id, ruta))`,
        output: `error: /admin/export abierta True
correccion: /admin/export abierta False
svc-reporter /reports/prepare True
svc-reporter /jobs/run False
shared-admin /jobs/run False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "La revisión de la matriz busca también lo que se deniega: un scope no concedido, una identidad fuera del catálogo y una ruta sin declarar. Si la matriz solo tiene filas permitidas, nadie ha probado el cierre.",
      },
    },
    {
      heading: "Límites de entrada, injection y SSRF/path traversal",
      subtopicId: "S42-T3-A",
      paragraphs: [
        "Un dato del usuario se vuelve peligroso cuando el servidor lo usa como otra cosa: como parte de una consulta, como dirección o como ruta. El primer control es el tamaño: un **límite de bytes** corta un cuerpo enorme antes de que ocupe la memoria del servicio.",
        "En la **inyección** (*injection*), el texto del usuario se pega a una consulta y pasa a formar parte del código. En S12 usaste `?` para que SQLite lo trate como un valor, y aquí ves qué ocurre sin él. En el **path traversal** (salto de ruta), un nombre como `../../etc/passwd` sale de la carpeta permitida. La ruta se **normaliza**, es decir, se resuelven los `..`, y después se exige que empiece por la raíz con su barra final. Sin esa barra, `/safe/reports-old` pasaría por hija de `/safe/reports`.",
        "En un **SSRF** (*server-side request forgery*, petición falsificada desde el servidor), el usuario da una URL y tu servidor la abre desde dentro de tu red. El destino clásico es `169.254.169.254`, la dirección donde algunas nubes entregan credenciales a sus máquinas. Una **allowlist** (lista de lo permitido) de nombres detiene ese caso, pero un nombre permitido puede resolver a una dirección interna. Por eso se comprueba también la IP con `ip_address(...).is_global`, y el servidor se conecta a esa misma IP con las redirecciones desactivadas.",
        "En `CASO-CUS-042-3A`, el adjunto de un ticket se guarda bajo `/safe/reports`. Tamaño, host y ruta se exigen a la vez: si falla uno, la salida es `REJECT_UNTRUSTED_INPUT`. Los ejercicios comprueban el nombre del host y dejan la IP para el código de este bloque. Si nadie configuró la raíz, no hay contra qué comparar la ruta y se abre `SECURITY_REVIEW`.",
      ],
      code: {
        language: 'python',
        title: "limits_injection_ssrf_path.py",
        code: `import posixpath
import sqlite3
from ipaddress import ip_address
from urllib.parse import urlsplit

# Error: una lista de prefijos escrita de memoria deja rangos fuera
PREFIJOS = ("127.", "10.", "192.168.", "169.254.")
interna = "172.16.0.5"
print("error: se conecta a", interna, not interna.startswith(PREFIJOS))
# Corrección: la biblioteca estándar conoce los rangos que no son públicos
print("correccion: se conecta a", interna, ip_address(interna).is_global)

DNS = {"docs.example.com": "93.184.216.34", "rebind.example.com": "169.254.169.254"}

def url_allowed(url: str, allow: set) -> bool:
    partes = urlsplit(url)
    if partes.scheme != "https" or partes.hostname not in allow:
        return False
    return ip_address(DNS[partes.hostname]).is_global  # DNS sintético

print("host permitido", url_allowed("https://docs.example.com/a", set(DNS)))
print("nombre permitido, IP interna", url_allowed("https://rebind.example.com/a", set(DNS)))

def safe_path(root: str, user_path: str) -> str:
    ruta = posixpath.normpath(posixpath.join(root, user_path))
    if not ruta.startswith(root + "/"):
        raise ValueError("fuera de la raíz")
    return ruta

print(safe_path("/safe/reports", "a.txt"))
for intento in ("../../etc/passwd", "/etc/passwd", "../reports-old/a.txt"):
    try:
        safe_path("/safe/reports", intento)
    except ValueError as e:
        print("bloqueado:", e)

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE cases (owner TEXT)")
db.executemany("INSERT INTO cases VALUES (?)", [("u1",), ("u2",)])
entrada = "u1' OR '1'='1"
# Error: el texto del usuario se vuelve parte del SQL y devuelve los dos casos
print("error: filas", len(db.execute(f"SELECT * FROM cases WHERE owner = '{entrada}'").fetchall()))
# Corrección: con ? sigue siendo un valor, y nadie se llama así
print("correccion: filas", len(db.execute("SELECT * FROM cases WHERE owner = ?", (entrada,)).fetchall()))`,
        output: `error: se conecta a 172.16.0.5 True
correccion: se conecta a 172.16.0.5 False
host permitido True
nombre permitido, IP interna False
/safe/reports/a.txt
bloqueado: fuera de la raíz
bloqueado: fuera de la raíz
bloqueado: fuera de la raíz
error: filas 2
correccion: filas 0`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Evidencia mínima de cada control: el ataque que detiene. Necesitas un cuerpo pesado, un host fuera de la lista, un nombre que resuelve a una IP interna, una ruta con `..` y una comilla en un filtro. En un disco real, `Path.resolve()` sigue además los enlaces simbólicos, que `normpath` no ve.",
      },
    },
    {
      heading: "Secretos, cifrado y dependency risk",
      subtopicId: "S42-T3-B",
      paragraphs: [
        "Un **secreto** es un texto que da acceso a quien lo tenga: un token, una contraseña, una clave. Llega al programa cuando arranca, por una variable de entorno o un gestor de secretos, y no se escribe en el repositorio ni en los logs. Borrar el archivo no arregla una filtración, porque el commit anterior lo conserva. Se arregla con la **rotación**: emitir un secreto nuevo y anular el viejo. Conviene ensayarla antes de necesitarla.",
        "El **cifrado en reposo** protege lo que está guardado en disco, y sirve mientras la clave viva en otro lugar. El algoritmo se toma de una biblioteca auditada, como `cryptography`, porque los inventados fallan de maneras que su autor no ve. El ejemplo cifra con XOR, una operación entre bytes, y quien adivina el comienzo del texto recupera la clave.",
        "El tercer riesgo viene de fuera. Una **CVE** es una vulnerabilidad publicada con un número de catálogo, y puede estar en un paquete que instalaste. **Fijar** (*pin*) la versión, con `==`, hace que cada despliegue instale lo mismo y permite compararlo con ese catálogo. Fijar no actualiza ni corrige nada por su cuenta.",
        "En `CASO-CUS-042-3B`, publicar exige cinco condiciones: ningún secreto en el repositorio ni en los logs, rotación ensayada, dependencias fijadas y cero CVE críticas. Un hallazgo devuelve `ROTATE_AND_BLOCK`. Si el escaneo no corrió, `critical_cves` no existe y la salida es `ASSESS_DEPENDENCY_RISK`: no tener el número es distinto de tener un cero.",
      ],
      code: {
        language: 'python',
        title: "secrets_crypto_deps.py",
        code: `import re

PATRON = re.compile(r"(token|password|api_key)\\s*=\\s*[\\"'].+[\\"']", re.I)

def hay_secreto(texto: str) -> bool:
    return PATRON.search(texto) is not None

# Error: el valor viaja dentro del código y queda en el historial
print("error: secreto en el código", hay_secreto('API_TOKEN = "sintetico-0001"'))
# Corrección: el código pide API_TOKEN y el valor llega al arrancar
print("correccion: secreto en el código", hay_secreto('token = leer_token(os.environ)'))

def leer_token(entorno: dict) -> str:
    if not entorno.get("API_TOKEN"):
        raise RuntimeError("falta API_TOKEN")
    return entorno["API_TOKEN"]

try:
    leer_token({})  # en tu programa pasarías os.environ
except RuntimeError as e:
    print("no arranca:", e)

def xor(datos: bytes, clave: bytes) -> bytes:
    return bytes(d ^ clave[i % len(clave)] for i, d in enumerate(datos))

# Error: cifrado casero con una clave que se repite
cifrado = xor(b"case_id=CASO-CUS-042", b"K3y!")
print("error: clave recuperada", xor(cifrado[:4], b"case"))

def fijadas(requisitos: str) -> bool:
    return all("==" in linea for linea in requisitos.splitlines() if linea)

print("fijadas", fijadas("requests==2.32.3\\npydantic==2.9.2"))
print("fijadas", fijadas("requests==2.32.3\\npydantic>=2"))`,
        output: `error: secreto en el código True
correccion: secreto en el código False
no arranca: falta API_TOKEN
error: clave recuperada b'K3y!'
fijadas True
fijadas False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Promoción de una versión: necesitas el escaneo del repositorio y de los logs, la fecha del último ensayo de rotación, las versiones fijadas y el conteo de CVE críticas. Una política escrita en un wiki no demuestra que alguien la haya ejecutado.",
      },
    },
    {
      heading: "Minimización, purpose y retención",
      subtopicId: "S42-T4-A",
      paragraphs: [
        "**Minimizar** es recolectar solo los campos que una finalidad declarada (*purpose*) necesita. «Podría servir después» no es una finalidad. Un tablero de estado funciona con `case_id` y `region`; si arrastra `full_name` o `email`, hay más datos que proteger y más lugares donde borrarlos.",
        "La **retención** es el plazo durante el que guardas el dato. Tiene un techo que fija la persona responsable de privacidad. Revisa los valores especiales de cada herramienta: en Kafka, por ejemplo, un plazo de `-1` significa «guardar sin límite». Por eso la regla pide `0 < días ≤ techo` y no solo `días ≤ techo`, que un `-1` cumple.",
        "Tener un plazo escrito no borra nada. El registro vence cuando pasan los días desde su creación, y desde ese momento la consulta deja de mostrarlo, aunque la tarea de borrado todavía no haya corrido. Así, una tarea que falla no expone datos vencidos.",
        "En `CASO-CUS-042-4A`, el tablero necesita `case_id`, `region` y `status` durante 30 días, con finalidad `status-report`. Un campo de más, otra finalidad o un plazo fuera de rango devuelven `MINIMIZE_AND_EXPIRE`. Si nadie declaró el techo, la salida es `PRIVACY_OWNER_REVIEW`, porque ese número lo firma una persona.",
      ],
      code: {
        language: 'python',
        title: "minimize_purpose_retention.py",
        code: `from datetime import date, timedelta

NECESARIOS = {"case_id", "region", "status"}
PLAZO = 30

def minimize(record: dict) -> dict:
    return {k: v for k, v in record.items() if k in NECESARIOS}

crudo = {"case_id": "C1", "region": "sur", "email": "ana@example.com"}
print("minimizado", minimize(crudo))

def retention_ok(collected: set, purpose: str, days: int, max_days: int) -> bool:
    return collected <= NECESARIOS and purpose == "status-report" and 0 < days <= max_days

print("30 días", retention_ok({"case_id", "region"}, "status-report", 30, PLAZO))
print("-1 días", retention_ok({"case_id", "region"}, "status-report", -1, PLAZO))

hoy = date(2026, 3, 1)
creados = {"C1": date(2026, 1, 10), "C2": date(2026, 2, 20)}

# Error: el plazo está escrito y la consulta no lo mira
print("error: muestra", list(creados))
# Corrección: lo vencido se excluye aunque el borrado siga pendiente
vigentes = [c for c, creado in creados.items() if hoy <= creado + timedelta(days=PLAZO)]
print("correccion: muestra", vigentes)`,
        output: `minimizado {'case_id': 'C1', 'region': 'sur'}
30 días True
-1 días False
error: muestra ['C1', 'C2']
correccion: muestra ['C2']`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Evidencia mínima de la minimización: un inventario con una fila por campo, su finalidad, su plazo y quién lo aprobó. Una fila que no puedas completar señala un campo que no deberías recolectar todavía.",
      },
    },
    {
      heading: "Audit, deletion, pseudonymization y acceso",
      subtopicId: "S42-T4-B",
      paragraphs: [
        "El **registro de auditoría** (*audit log*) guarda quién hizo qué y cuándo, y sirve para investigar un acceso. No debe copiar **PII** (información personal identificable), porque entonces se convierte en otra copia del dato que querías proteger.",
        "La **seudonimización** reemplaza el identificador por un valor que solo se puede vincular con una llave guardada aparte. Un hash sin llave no alcanza: los ids posibles son pocos, y quien conozca el formato calcula el hash de cada uno y compara. **HMAC** mezcla una llave en el cálculo, así que sin ella esa prueba no sirve. El mismo id produce el mismo seudónimo, y eso permite contar accesos sin saber de quién son. El dato sigue siendo personal para quien tenga la llave.",
        "**Borrar** la fila principal no alcanza. Los **derivados**, es decir, las copias hechas a partir de ella, suelen sobrevivir: el índice de búsqueda, la caché, un export en CSV. Marcar la fila como borrada sin quitarla (*soft-delete*) también la deja en la base.",
        "En `CASO-CUS-042-4B`, al cerrar un ticket se borran la fila, el índice y el export. El registro queda con `actor_id`, `action`, `at` y `case_token`, el seudónimo del caso. Un correo en la auditoría, una copia viva o la llave guardada junto a los datos devuelven `PURGE_DERIVATIVES`. Si nadie declaró dónde está la llave, la salida es `VERIFY_DELETION_SCOPE`.",
      ],
      code: {
        language: 'python',
        title: "audit_delete_pseudo_access.py",
        code: `import hashlib
import hmac

def hash_sin_llave(sujeto: str) -> str:
    return hashlib.sha256(sujeto.encode()).hexdigest()[:16]

LLAVE = b"llave-sintetica-en-otro-sistema"

def pseudonym(sujeto: str) -> str:
    return hmac.new(LLAVE, sujeto.encode(), hashlib.sha256).hexdigest()[:16]

def adivinar(token: str) -> str | None:
    # el atacante conoce el formato de los ids y no tiene la llave
    ids = (f"user-{n}" for n in range(1000))
    return next((i for i in ids if hash_sin_llave(i) == token), None)

# Error: un hash sin llave se revierte probando los ids posibles
print("error: revertido a", adivinar(hash_sin_llave("user-137")))
# Corrección: con HMAC, la misma búsqueda no encuentra nada
print("correccion: revertido a", adivinar(pseudonym("user-137")))
print("mismo id, mismo seudónimo", pseudonym("user-137") == pseudonym("user-137"))

def purge_ok(audit: set, pii: set, deleted: bool, derived_deleted: bool, key_separate: bool) -> bool:
    return audit.isdisjoint(pii) and deleted and derived_deleted and key_separate

pii = {"email", "full_name"}
print("ciclo completo", purge_ok({"actor_id", "action", "case_token"}, pii, True, True, True))
print("export vivo", purge_ok({"actor_id", "action", "case_token"}, pii, True, False, True))`,
        output: `error: revertido a user-137
correccion: revertido a None
mismo id, mismo seudónimo True
ciclo completo True
export vivo False`,
      },
      callout: {
        type: "tip",
        title: "Contrato local",
        content:
          "Cierre de un borrado: busca el caso después de borrarlo, en cada lugar donde hubo una copia, respaldos activos incluidos. En la auditoría se revisan también los valores: un campo llamado `detail` puede llevar un correo dentro.",
      },
    },
  ],
  iDo: {
    intro: "Te muestro 8 demos, una por subtema, sobre el mismo caso sintético de soporte `CASO-CUS-042`. Cada una calcula una decisión a partir de los datos e incluye al menos una petición que se deniega. Predice la salida antes de leerla.",
    steps: [
      {
        demoId: "S42-T1-A-DEMO",
        subtopicId: "S42-T1-A",
        environment: "local-python",
        description: "Demo: schema estricto (extra=forbid) + vocabulario de status",
        preamble:
          "Antes de mirar permisos o guardar nada, el borde HTTP comprueba la **forma** del ticket `CASO-CUS-042-1A`. Se aceptan `case_id` y `status`, los dos de texto, y `status` solo puede ser `open` o `closed`. No escribas aún: predice qué motivo imprime cada caso. Fíjate en `id_numerico`, que tiene las claves correctas.",
        code: {
          language: 'python',
          title: "demo_pydantic_jsonschema.py",
          code: `CAMPOS = {"case_id", "status"}

def motivo(payload: dict) -> str:
    if faltan := CAMPOS - set(payload):
        return f"falta {sorted(faltan)}"
    if sobran := set(payload) - CAMPOS:
        return f"sobra {sorted(sobran)}"
    if not all(isinstance(valor, str) for valor in payload.values()):
        return "tipo incorrecto"
    if payload["status"] not in {"open", "closed"}:
        return "status fuera del vocabulario"
    return "válido"

ticket = {"case_id": "CASO-CUS-042-1A", "status": "open"}
casos = {
    "limpio": ticket,
    "extra": {**ticket, "note": "x"},
    "id_numerico": {**ticket, "case_id": 42},
    "status_raro": {**ticket, "status": "maybe"},
    "incompleto": {"case_id": "CASO-CUS-042-1A"},
}
for nombre, payload in casos.items():
    print(nombre, "->", motivo(payload))`,
          output: `limpio -> válido
extra -> sobra ['note']
id_numerico -> tipo incorrecto
status_raro -> status fuera del vocabulario
incompleto -> falta ['status']`,
        },
        why: "La función responde con el motivo y no solo con `False`, porque quien recibe un 422 necesita saber qué corregir. Las claves se revisan antes que los valores: si falta `status`, la última comprobación lanzaría un `KeyError`. Ninguna de estas reglas mira quién envía el ticket.",
        retrospective:
          "El error clásico es aceptar claves de más «por flexibilidad». Pregunta: ¿qué línea habría que cambiar para admitir un campo opcional `region`? En We Do completarás el predicado, separarás el dato que falta de la regla rota y decidirás qué hacer con cada uno.",
      },
      {
        demoId: "S42-T1-B-DEMO",
        subtopicId: "S42-T1-B",
        environment: "local-python",
        description: "Demo: lector v1 sobre cambio aditivo",
        preamble:
          "Un lector que se desplegó ayer recibe hoy mensajes nuevos. En esta demo, `lector_v1` busca `amount` en tres eventos: uno con un campo opcional más, uno sin `amount` y uno renombrado. Después se comparan los tags de la unión con las ramas que existen. No escribas: predice cuáles leen el monto y qué tag queda sin atender.",
        code: {
          language: 'python',
          title: "demo_evolution_unions_business_val.py",
          code: `def lector_v1(evento: dict) -> str:
    try:
        return f"lee {int(evento['amount'])}"
    except KeyError as e:
        return f"se rompe: falta {e}"

eventos = {
    "aditivo": {"type": "email", "amount": 10, "currency": "PEN"},
    "sin_monto": {"type": "email", "currency": "PEN"},
    "renombrado": {"type": "email", "total": 10},
}
for nombre, evento in eventos.items():
    print(nombre, "->", lector_v1(evento))

RAMAS = {"email", "sms", "fax"}  # fax ya no se emite
for tags in ({"email", "sms"}, {"email", "sms", "push"}):
    print(sorted(tags), "sin rama:", sorted(tags - RAMAS))`,
          output: `aditivo -> lee 10
sin_monto -> se rompe: falta 'amount'
renombrado -> se rompe: falta 'amount'
['email', 'sms'] sin rama: []
['email', 'push', 'sms'] sin rama: ['push']`,
        },
        why: "El evento aditivo se lee porque `lector_v1` no mira las claves que no conoce. En `renombrado` el dato está, con otro nombre, y para el lector eso equivale a que falte. La resta `tags - RAMAS` muestra lo que no se atiende. La rama `fax` sobra, y sobrar no rompe nada.",
        retrospective:
          "Renombrar un campo parece un retoque y rompe a quien ya lo leía. Pregunta: ¿por qué conviene que `lector_v1` falle cuando no hay `amount`, en lugar de devolver 0? En We Do unirás las tres condiciones y mandarás a migrar cuando nadie sepa qué ramas existen.",
      },
      {
        demoId: "S42-T2-A-DEMO",
        subtopicId: "S42-T2-A",
        environment: "local-python",
        description: "Demo: authn ≠ authz y no cross-tenant",
        preamble:
          "Tener sesión no da derecho a leer cualquier caso. En esta demo cinco peticiones pasan por `can_read`, que comprueba la identidad, el dueño y el permiso que trae el rol. No escribas: predice cuáles se permiten. Mira con cuidado la que no tiene sesión y pide un caso sin dueño asignado.",
        code: {
          language: 'python',
          title: "demo_authn_authz_rbac.py",
          code: `PERMISOS_POR_ROL = {
    "analyst": {"cases:read"},
    "reception": {"cases:create"},
    "admin": {"cases:read", "cases:admin"},
}

def can_read(actor, owner, rol: str) -> bool:
    if actor is None:
        return False
    permisos = PERMISOS_POR_ROL.get(rol, set())
    return "cases:admin" in permisos or (actor == owner and "cases:read" in permisos)

peticiones = {
    "propio": ("u1", "u1", "analyst"),
    "ajeno": ("u1", "u2", "analyst"),
    "rol sin permiso": ("u1", "u1", "reception"),
    "sin sesión ni dueño": (None, None, "analyst"),
    "admin declarado": ("u9", "u2", "admin"),
}
for nombre, (actor, owner, rol) in peticiones.items():
    print(nombre, "->", can_read(actor, owner, rol))`,
          output: `propio -> True
ajeno -> False
rol sin permiso -> False
sin sesión ni dueño -> False
admin declarado -> True`,
        },
        why: "`propio` y `ajeno` tienen la misma persona, el mismo rol y la misma sesión; solo cambia el dueño del caso. En la petición sin sesión, `None == None` es `True`, y sin la primera comprobación un anónimo leería los casos sin dueño. `cases:admin` cruza la frontera porque está escrito en la tabla, y ese uso se registra.",
        retrospective:
          "El error clásico es probar cada rol con su propio caso y dar el control por bueno. Pregunta: ¿qué línea borrarías para que `ajeno` pase, y qué prueba lo delataría? En We Do escribirás esa comparación y tratarás aparte la petición que llega sin roles.",
      },
      {
        demoId: "S42-T2-B-DEMO",
        subtopicId: "S42-T2-B",
        environment: "local-python",
        description: "Demo: catálogo de scopes por identidad de servicio",
        preamble:
          "Cada servicio tiene su identidad y los scopes que su tarea necesita. En esta demo, `svc-worker` ejecuta trabajos y nada más. `svc-legado` conserva un `*` de otra época, y `shared-admin` es una cuenta que nadie registró. No escribas: predice cuál de las cinco filas se permite.",
        code: {
          language: 'python',
          title: "demo_scopes_service_ids_deny.py",
          code: `CONCEDIDOS = {
    "svc-worker": {"jobs:run"},
    "svc-api": {"jobs:read"},
    "svc-legado": {"*"},
}

def allow(service_id: str, needed: str) -> bool:
    return needed in CONCEDIDOS.get(service_id, set())

for service_id, needed in [
    ("svc-worker", "jobs:run"),
    ("svc-worker", "jobs:read"),
    ("svc-worker", "jobs:admin"),
    ("svc-legado", "jobs:run"),
    ("shared-admin", "jobs:run"),
]:
    print(service_id, needed, allow(service_id, needed))`,
          output: `svc-worker jobs:run True
svc-worker jobs:read False
svc-worker jobs:admin False
svc-legado jobs:run False
shared-admin jobs:run False`,
        },
        why: "`CONCEDIDOS.get(service_id, set())` hace el trabajo de deny-by-default: una identidad desconocida recibe un conjunto vacío, y en un conjunto vacío no hay ningún scope. El `*` tampoco abre nada, porque para esta función es un texto más. Si alguien añadiera una regla especial para él, `svc-legado` podría hacerlo todo.",
        retrospective:
          "El error clásico es ampliar el permiso cuando algo falla en producción. Pregunta: `svc-worker` necesita leer trabajos una vez por semana; ¿qué scope le darías y en qué fila lo escribirías? En We Do sumarás la identidad y la ruta declarada.",
      },
      {
        demoId: "S42-T3-A-DEMO",
        subtopicId: "S42-T3-A",
        environment: "local-python",
        description: "Demo: allowlist SSRF + path confinement",
        preamble:
          "Quien quiere saltarse una lista de hosts escribe URLs que engañan a quien las lee por encima. En esta demo, la misma URL pasa por dos comprobaciones: una mira cómo empieza el texto y la otra extrae el host. Después se prueban tres rutas. No escribas: predice a qué servidor va la segunda URL.",
        code: {
          language: 'python',
          title: "demo_limits_injection_ssrf_path.py",
          code: `import posixpath
from urllib.parse import urlsplit

ALLOW = {"docs.example.com"}

def host_ok(url: str) -> bool:
    partes = urlsplit(url)
    return partes.scheme == "https" and partes.hostname in ALLOW

for url in (
    "https://docs.example.com/a",
    "https://docs.example.com@169.254.169.254/a",
    "file://docs.example.com/etc/passwd",
):
    print("empieza bien:", url.startswith("https://docs.example.com"),
          "| host:", urlsplit(url).hostname, "| permitida:", host_ok(url))

def dentro(root: str, user_path: str) -> bool:
    ruta = posixpath.normpath(posixpath.join(root, user_path))
    return ruta.startswith(root + "/")

for user_path in ("a.txt", "2026/../a.txt", "../../etc/passwd"):
    print(user_path, dentro("/safe/reports", user_path))`,
          output: `empieza bien: True | host: docs.example.com | permitida: True
empieza bien: True | host: 169.254.169.254 | permitida: False
empieza bien: False | host: docs.example.com | permitida: False
a.txt True
2026/../a.txt True
../../etc/passwd False`,
        },
        why: "En una URL, lo que va antes de `@` es un usuario, así que la segunda petición va a `169.254.169.254` aunque empiece por el nombre permitido. `urlsplit` separa las partes y permite comparar el host exacto. Con las rutas ocurre algo parecido: `2026/../a.txt` contiene `..` y se queda dentro, por lo que se decide después de normalizar.",
        retrospective:
          "El error clásico es comparar el comienzo de un texto que un extraño escribió. Pregunta: ¿por qué hace falta además comprobar la IP a la que resuelve `docs.example.com`? En We Do unirás tamaño, host y ruta, y pedirás una revisión cuando falte la raíz.",
      },
      {
        demoId: "S42-T3-B-DEMO",
        subtopicId: "S42-T3-B",
        environment: "local-python",
        description: "Demo: dependencias sin fijar, vulnerables y sin escanear",
        preamble:
          "Antes de publicar se compara el archivo de dependencias con el inventario de CVE. En esta demo, ese inventario se consulta por paquete y versión, y uno de los paquetes no fue escaneado. No escribas: predice qué dice el informe de `viejo==1.0` y qué dice el del paquete sin escanear.",
        code: {
          language: 'python',
          title: "demo_secrets_crypto_deps.py",
          code: `CVE_CRITICAS = {"viejo==1.0": 2, "nuevo==3.1": 0}  # inventario sintético del escáner

def informe(linea: str) -> str:
    if "==" not in linea:
        return "sin fijar: no se sabe qué versión se instalará"
    criticas = CVE_CRITICAS.get(linea)
    if criticas is None:
        return "sin escanear: falta el dato"
    return f"{criticas} CVE críticas"

requisitos = ["nuevo==3.1", "viejo==1.0", "otro>=2", "raro==0.9"]
for linea in requisitos:
    print(linea, "->", informe(linea))

limpios = [r for r in requisitos if CVE_CRITICAS.get(r) == 0]
print("se puede publicar", len(limpios) == len(requisitos))
# Con un valor por defecto, el paquete sin escanear parecería limpio
print("con get(r, 0) saldría", CVE_CRITICAS.get("raro==0.9", 0), "CVE")`,
          output: `nuevo==3.1 -> 0 CVE críticas
viejo==1.0 -> 2 CVE críticas
otro>=2 -> sin fijar: no se sabe qué versión se instalará
raro==0.9 -> sin escanear: falta el dato
se puede publicar False
con get(r, 0) saldría 0 CVE`,
        },
        why: "Un paquete viejo no es vulnerable por su edad: `viejo==1.0` se bloquea porque el escáner encontró dos CVE críticas. `otro>=2` ni siquiera se puede buscar, porque la versión se decide al instalar. El último renglón muestra cómo un valor por defecto convierte la falta de escaneo en un cero.",
        retrospective:
          "Un número que nadie midió y un cero medido se ven iguales en un informe mal hecho. Pregunta: ¿a quién le pedirías el dato de `raro==0.9` y qué harías con la publicación mientras tanto? En We Do exigirás cinco condiciones y separarás el hallazgo del escaneo que falta.",
      },
      {
        demoId: "S42-T4-A-DEMO",
        subtopicId: "S42-T4-A",
        environment: "local-python",
        description: "Demo: el correo no llega al log y el registro vence en su fecha",
        preamble:
          "El tablero de estado no necesita el correo del cliente. En esta demo, el registro crudo se reduce a los campos de la finalidad `status-report` antes de escribirlo en el log, y después se calcula en qué fecha vence. No escribas: predice qué campos sobreviven y qué ocurre con una finalidad que nadie declaró.",
        code: {
          language: 'python',
          title: "demo_minimize_purpose_retention.py",
          code: `from datetime import date, timedelta

CAMPOS_POR_FINALIDAD = {"status-report": {"case_id", "region"}}

def for_log(record: dict, purpose: str) -> dict:
    allow = CAMPOS_POR_FINALIDAD.get(purpose, set())
    return {k: v for k, v in record.items() if k in allow}

raw = {"case_id": "CASO-CUS-042-4A", "email": "ana@example.com", "region": "sur"}
print("status-report", for_log(raw, "status-report"))
print("maybe-useful", for_log(raw, "maybe-useful"))
print("correo en el log", "ana@example.com" in str(for_log(raw, "status-report")))

creado = date(2026, 2, 1)
vence = creado + timedelta(days=30)
for hoy in (date(2026, 3, 3), date(2026, 3, 4)):
    print(hoy, "vencido" if hoy > vence else "vigente")`,
          output: `status-report {'case_id': 'CASO-CUS-042-4A', 'region': 'sur'}
maybe-useful {}
correo en el log False
2026-03-03 vigente
2026-03-04 vencido`,
        },
        why: "Los campos salen de la finalidad, así que una que nadie declaró no entrega ninguno. La comprobación busca el valor del correo en el texto final, y no la clave `email`, porque un correo puede viajar dentro de otro campo. El plazo de 30 días incluye el último día, el 3 de marzo; el 4 ya no se muestra.",
        retrospective:
          "El error clásico es filtrar los campos de la pantalla y escribir el registro completo en el log. Pregunta: si mañana el tablero necesita `status`, ¿qué línea cambias y quién la aprueba? En We Do comprobarás campos, finalidad y plazo.",
      },
      {
        demoId: "S42-T4-B-DEMO",
        subtopicId: "S42-T4-B",
        environment: "local-python",
        description: "Demo: borrado primario vs. derivado vivo",
        preamble:
          "Alguien pide borrar el caso `C1` y el equipo elimina la fila principal. En esta demo se busca `C1` en los cuatro lugares donde hubo una copia, antes y después de borrar los derivados. No escribas: predice cuántos lugares lo conservan después del primer borrado.",
        code: {
          language: 'python',
          title: "demo_audit_delete_pseudo_access.py",
          code: `almacenes = {
    "principal": {"C1": "open", "C2": "open"},
    "indice": {"C1": "texto buscable", "C2": "texto buscable"},
    "export": {"C1": "snapshot.csv"},
    "respaldo_activo": {"C1": "open", "C2": "open"},
}

def donde_queda(case_id: str) -> list[str]:
    return [nombre for nombre, datos in almacenes.items() if case_id in datos]

almacenes["principal"].pop("C1")
print("tras borrar la fila:", donde_queda("C1"))

for datos in almacenes.values():
    datos.pop("C1", None)
print("tras borrar los derivados:", donde_queda("C1"))
print("C2 sigue en:", donde_queda("C2"))`,
          output: `tras borrar la fila: ['indice', 'export', 'respaldo_activo']
tras borrar los derivados: []
C2 sigue en: ['principal', 'indice', 'respaldo_activo']`,
        },
        why: "Después del primer borrado, `C1` seguía en tres lugares, y cualquiera de ellos podía devolverlo al sistema. `donde_queda` busca el caso en cada almacén, y ese resultado vacío es la evidencia del borrado. La última línea comprueba lo contrario: que no se borró de más.",
        retrospective:
          "El error clásico es dar por cerrado el pedido cuando la base responde que eliminó una fila. Pregunta: ¿qué quinto lugar añadirías a `almacenes` en un sistema que conozcas? En We Do sumarás la auditoría sin PII y la llave guardada aparte.",
      },
    ],
  },
  weDo: {
    intro: "S42 · Laboratorio de permisos y privacidad: 24 ejercicios sobre `CASO-CUS-042`, tres por subtema. En E1 corriges la regla. En E2 separas tres respuestas: cumple, incumple o falta un dato. En E3 decides qué hacer con cada petición. Los nombres de los casos dicen qué cambia en cada uno; casi todos rompen una sola regla, para que veas cuál se te escapó.",
    steps: [
      {
        id: "S42-T1-A-E1",
        subtopicId: "S42-T1-A",
        kind: "guided",
        title: "Schema estricto con status de negocio",
        preamble:
          "- **Contexto:** la mesa de soporte solo comprueba que lleguen las claves obligatorias, y así entran notas internas y estados inventados.\n- **Meta:** completar `valid` para que revise claves, tipos y vocabulario.\n- **Éxito:** `limpio`, `cerrado` y `con_region` imprimen `PASS`; los otros cuatro, `REJECT_SCHEMA`.\n- **Límites:** `region` es opcional y está declarada; no cambies los casos.",
        instruction:
          "S42-T1-A-E1 · 1. Ejecuta el starter y anota qué casos pasan sin deber.\n2. Exige que ninguna clave quede fuera de `allowed`.\n3. Exige que todos los valores sean `str`.\n4. Exige que `status` sea `open` o `closed`. Salida: una línea por caso.",
        hint: "Las claves de un diccionario se comparan como conjunto con `set(payload)`.",
        hints: [
          "Las claves de un diccionario se comparan como conjunto con `set(payload)`.",
          "`set(payload).issubset(allowed)` detecta la clave de más. Para los tipos sirve `all(isinstance(valor, str) for valor in payload.values())`.",
          "Une las cuatro condiciones con `and` y deja el vocabulario al final: si falta `status`, la primera condición ya cortó.",
        ],
        edgeCases: ["una clave opcional declarada", "un case_id numérico", "el caso CASO-CUS-042-1A es sintético"],
        tests: "Siete casos de `CASO-CUS-042-1A`: tres imprimen `PASS` y cuatro, `REJECT_SCHEMA`.",
        feedback:
          "Cada rechazo tiene su propia causa: falta una clave, sobra otra, el tipo es incorrecto o el valor no está en el vocabulario. `con_region` pasa porque la regla permite `region`, y una comparación `set(payload) == required` la habría rechazado.",
        retrospective:
          "Comprobar solo las claves obligatorias deja entrar todo lo que venga de más. Pregunta: ¿qué caso seguiría pasando si borraras la comprobación de tipos? En E2 separarás el ticket incompleto del que rompe una regla.",
        starterCode: {
          language: 'python',
          title: "s42-t1-a-e1.py",
          code: `# CASO-CUS-042-1A · schema estricto (sintético)
# DEFECT: la regla está incompleta
required = {"case_id", "status"}
allowed = {"case_id", "status", "region"}

def valid(payload: dict) -> bool:
    return required.issubset(payload)

ticket = {"case_id": "CASO-CUS-042-1A", "status": "open"}
casos = {
    "limpio": ticket,
    "cerrado": {**ticket, "status": "closed"},
    "con_region": {**ticket, "region": "sur"},
    "sin_id": {"status": "open"},
    "campo_extra": {**ticket, "note_interna": "x"},
    "id_numerico": {**ticket, "case_id": 42},
    "status_raro": {**ticket, "status": "maybe"},
}
for nombre, payload in casos.items():
    meets_contract = valid(payload)
    status = "PASS" if meets_contract else "REJECT_SCHEMA"
    print("S42-T1-A", nombre, status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t1-a-e1.py",
          code: `required = {"case_id", "status"}
allowed = {"case_id", "status", "region"}

def valid(payload: dict) -> bool:
    return (
        required.issubset(payload)
        and set(payload).issubset(allowed)
        and all(isinstance(valor, str) for valor in payload.values())
        and payload["status"] in {"open", "closed"}
    )

ticket = {"case_id": "CASO-CUS-042-1A", "status": "open"}
casos = {
    "limpio": ticket,
    "cerrado": {**ticket, "status": "closed"},
    "con_region": {**ticket, "region": "sur"},
    "sin_id": {"status": "open"},
    "campo_extra": {**ticket, "note_interna": "x"},
    "id_numerico": {**ticket, "case_id": 42},
    "status_raro": {**ticket, "status": "maybe"},
}
for nombre, payload in casos.items():
    meets_contract = valid(payload)
    status = "PASS" if meets_contract else "REJECT_SCHEMA"
    print("S42-T1-A", nombre, status)
` ,
          output: `S42-T1-A limpio PASS
S42-T1-A cerrado PASS
S42-T1-A con_region PASS
S42-T1-A sin_id REJECT_SCHEMA
S42-T1-A campo_extra REJECT_SCHEMA
S42-T1-A id_numerico REJECT_SCHEMA
S42-T1-A status_raro REJECT_SCHEMA` ,
        },
      },
      {
        id: "S42-T1-A-E2",
        subtopicId: "S42-T1-A",
        kind: "independent",
        title: "Tres rutas de schema (PASS / REJECT / MISSING)",
        preamble:
          "- **Contexto:** el equipo revisa los tickets rechazados. A quien envió uno incompleto le pide el dato, y a quien envió una clave de más le explica la regla.\n- **Meta:** que `assess` devuelva `PASS`, `REJECT_SCHEMA` o `MISSING:` seguido de las claves ausentes.\n- **Éxito:** `sin_status` y `sin_nada` nombran lo que falta; `incompleto_y_extra` también, porque los huecos se revisan primero.\n- **Límites:** ninguna de las dos respuestas deja entrar el ticket; no rellenes el dato ausente.",
        instruction:
          "S42-T1-A-E2 · 1. Ejecuta el starter y mira qué acepta.\n2. Calcula las claves obligatorias ausentes y devuélvelas ordenadas, unidas por comas.\n3. Si no falta ninguna, aplica la regla de E1.\n4. Salida: una línea por caso.",
        hint: "Una resta de conjuntos da lo que falta: `required - set(payload)`.",
        hints: [
          "Una resta de conjuntos da lo que falta: `required - set(payload)`.",
          "`\"MISSING:\" + \",\".join(sorted(...))` arma el texto. Después van las otras tres condiciones de E1; la de las claves obligatorias ya está resuelta.",
        ],
        edgeCases: ["faltan las dos claves", "falta una clave y además sobra otra", "el caso CASO-CUS-042-1A es sintético"],
        tests: "Siete casos: un `PASS`, tres `REJECT_SCHEMA` y tres `MISSING:` con las claves ausentes.",
        feedback:
          "`REJECT_SCHEMA` afirma que se rompió una regla y puedes señalar cuál. `MISSING:status` dice que falta un dato y a quién pedírselo. Si `incompleto_y_extra` recibiera `REJECT_SCHEMA`, quien lo envió quitaría la nota y volvería a fallar.",
        retrospective:
          "El orden de las comprobaciones decide qué explicación recibe la otra persona. Pregunta: ¿qué pasaría en `sin_status` si evaluaras el vocabulario antes que los huecos? En E3 cada respuesta se convierte en una acción.",
        starterCode: {
          language: 'python',
          title: "s42-t1-a-e2.py",
          code: `# CASO-CUS-042-1A · revisar tickets rechazados (sintético)
# DEFECT: ve un solo hueco y no mira nada más
def assess(payload: dict) -> str:
    if "status" not in payload:
        return "MISSING:status"
    return "PASS" if "case_id" in payload else "REJECT_SCHEMA"

ticket = {"case_id": "CASO-CUS-042-1A", "status": "open"}
casos = {
    "limpio": ticket,
    "campo_extra": {**ticket, "note_interna": "x"},
    "id_numerico": {**ticket, "case_id": 42},
    "status_raro": {**ticket, "status": "maybe"},
    "sin_status": {"case_id": "CASO-CUS-042-1A"},
    "sin_nada": {},
    "incompleto_y_extra": {"case_id": "CASO-CUS-042-1A", "note_interna": "x"},
}
for nombre, payload in casos.items():
    print(nombre, assess(payload))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t1-a-e2.py",
          code: `def assess(payload: dict) -> str:
    required = {"case_id", "status"}
    allowed = {"case_id", "status", "region"}
    missing = sorted(required - set(payload))
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        set(payload).issubset(allowed)
        and all(isinstance(valor, str) for valor in payload.values())
        and payload["status"] in {"open", "closed"}
    )
    return "PASS" if ok else "REJECT_SCHEMA"

ticket = {"case_id": "CASO-CUS-042-1A", "status": "open"}
casos = {
    "limpio": ticket,
    "campo_extra": {**ticket, "note_interna": "x"},
    "id_numerico": {**ticket, "case_id": 42},
    "status_raro": {**ticket, "status": "maybe"},
    "sin_status": {"case_id": "CASO-CUS-042-1A"},
    "sin_nada": {},
    "incompleto_y_extra": {"case_id": "CASO-CUS-042-1A", "note_interna": "x"},
}
for nombre, payload in casos.items():
    print(nombre, assess(payload))
` ,
          output: `limpio PASS
campo_extra REJECT_SCHEMA
id_numerico REJECT_SCHEMA
status_raro REJECT_SCHEMA
sin_status MISSING:status
sin_nada MISSING:case_id,status
incompleto_y_extra MISSING:status` ,
        },
      },
      {
        id: "S42-T1-A-E3",
        subtopicId: "S42-T1-A",
        kind: "transfer",
        title: "Decide schema: CONTINUE o REVIEW",
        preamble:
          "- **Contexto:** el borde de la mesa de soporte decide si un ticket sigue hacia el control de permisos o se detiene.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REJECT_SCHEMA` o `REVIEW_BUSINESS_INVARIANT`.\n- **Éxito:** la última línea muestra que solo entran `limpio` y `con_region`.\n- **Límites:** no inventes un `status` por defecto; un ticket incompleto lo revisa una persona.",
        instruction:
          "S42-T1-A-E3 · 1. Ejecuta el starter y lee la última línea: ¿quién entra?\n2. Con una clave obligatoria ausente, devuelve `REVIEW_BUSINESS_INVARIANT`.\n3. Con las claves completas, aplica la regla estricta.\n4. Salida: una decisión por caso y la lista de los que entran.",
        hint: "Primero decide la rama de lo que falta y después la regla.",
        hints: [
          "Primero decide la rama de lo que falta y después la regla.",
          "Reutiliza la estructura de E2: cambia el texto de `MISSING` por la revisión y `PASS` por `CONTINUE`.",
        ],
        edgeCases: ["falta status", "una clave opcional declarada", "el caso CASO-CUS-042-1A es sintético"],
        tests: "Seis casos: dos `CONTINUE`, tres `REJECT_SCHEMA` y un `REVIEW_BUSINESS_INVARIANT`; la última línea lista los que entran.",
        feedback:
          "Suponer que un ticket sin `status` está abierto parece cómodo, y con eso un caso cerrado volvería a la cola. Por eso la rama de revisión le pregunta a alguien.",
        retrospective:
          "El error clásico es dejar pasar lo incompleto con un aviso en el log. Pregunta: ¿qué diferencia ve el cliente entre `REJECT_SCHEMA` y `REVIEW_BUSINESS_INVARIANT`, si ninguno de los dos entra?",
        starterCode: {
          language: 'python',
          title: "s42-t1-a-e3.py",
          code: `# CASO-CUS-042-1A · decidir si el ticket sigue (sintético)
# DEFECT: deja entrar lo que no comprobó
def decide(payload: dict) -> str:
    if "status" not in payload:
        return "CONTINUE"
    return "CONTINUE" if "case_id" in payload else "REJECT_SCHEMA"

ticket = {"case_id": "CASO-CUS-042-1A", "status": "open"}
casos = {
    "limpio": ticket,
    "con_region": {**ticket, "region": "sur"},
    "campo_extra": {**ticket, "note_interna": "x"},
    "id_numerico": {**ticket, "case_id": 42},
    "status_raro": {**ticket, "status": "maybe"},
    "sin_status": {"case_id": "CASO-CUS-042-1A"},
}
decisiones = {nombre: decide(payload) for nombre, payload in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("entran", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t1-a-e3.py",
          code: `def decide(payload: dict) -> str:
    required = {"case_id", "status"}
    allowed = {"case_id", "status", "region"}
    if required - set(payload):
        return "REVIEW_BUSINESS_INVARIANT"
    ok = (
        set(payload).issubset(allowed)
        and all(isinstance(valor, str) for valor in payload.values())
        and payload["status"] in {"open", "closed"}
    )
    return "CONTINUE" if ok else "REJECT_SCHEMA"

ticket = {"case_id": "CASO-CUS-042-1A", "status": "open"}
casos = {
    "limpio": ticket,
    "con_region": {**ticket, "region": "sur"},
    "campo_extra": {**ticket, "note_interna": "x"},
    "id_numerico": {**ticket, "case_id": 42},
    "status_raro": {**ticket, "status": "maybe"},
    "sin_status": {"case_id": "CASO-CUS-042-1A"},
}
decisiones = {nombre: decide(payload) for nombre, payload in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("entran", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
          output: `limpio CONTINUE
con_region CONTINUE
campo_extra REJECT_SCHEMA
id_numerico REJECT_SCHEMA
status_raro REJECT_SCHEMA
sin_status REVIEW_BUSINESS_INVARIANT
entran ['limpio', 'con_region']` ,
        },
      },
      {
        id: "S42-T1-B-E1",
        subtopicId: "S42-T1-B",
        kind: "guided",
        title: "Evolución aditiva con unión exhaustiva",
        preamble:
          "- **Contexto:** el canal de notificaciones publica cambios de evento, y la regla actual aprueba justo los que rompen a los lectores.\n- **Meta:** que `evolution_ok` acepte un cambio aditivo, con el lector anterior en verde y todos los tags atendidos.\n- **Éxito:** `aditivo` y `rama_de_sobra` imprimen `PASS`; los otros tres, `VERSION_SCHEMA`.\n- **Límites:** una rama que ya no se usa no es un problema; no cambies los casos.",
        instruction:
          "S42-T1-B-E1 · 1. Ejecuta el starter y compara su salida con lo que dice la teoría.\n2. Exige que `change` sea `add_optional`.\n3. Exige que el lector anterior pase y que cada tag tenga rama.\n4. Salida: una línea por caso.",
        hint: "Las tres condiciones se exigen a la vez, así que se unen con `and`.",
        hints: [
          "Las tres condiciones se exigen a la vez, así que se unen con `and`.",
          "«Cada tag tiene rama» es una inclusión, y con conjuntos se escribe `tags <= handled`. La igualdad rechazaría `rama_de_sobra`.",
        ],
        edgeCases: ["una rama que quedó de un tag retirado", "un tag nuevo sin rama", "el caso CASO-CUS-042-1B es sintético"],
        tests: "Cinco casos de `CASO-CUS-042-1B`: dos `PASS` y tres `VERSION_SCHEMA`.",
        feedback:
          "`renombra`, `lector_roto` y `tag_sin_rama` fallan por motivos distintos, y cada uno basta para frenar el despliegue. `rama_de_sobra` pasa: el consumidor sabe atender más de lo que recibe.",
        retrospective:
          "Lo que rompe a un consumidor es recibir algo que no sabe leer. Pregunta: ¿qué caso de la lista detectaría un cambio de significado de `amount` sin cambio de nombre? En E2 llegará un consumidor cuyas ramas nadie anotó.",
        starterCode: {
          language: 'python',
          title: "s42-t1-b-e1.py",
          code: `# CASO-CUS-042-1B · evolución de un evento (sintético)
# DEFECT: la regla aprueba lo que debería frenar
def evolution_ok(change: str, old_ok: bool, tags: set, handled: set) -> bool:
    return change == "rename_required" or tags != handled

base = {
    "case_id": "CASO-CUS-042-1B",
    "change": "add_optional",
    "old_reader_passes": True,
    "union_tags": {"email", "phone"},
    "handled_tags": {"email", "phone"},
}
casos = {
    "aditivo": base,
    "rama_de_sobra": {**base, "handled_tags": {"email", "phone", "fax"}},
    "renombra": {**base, "change": "rename_required"},
    "lector_roto": {**base, "old_reader_passes": False},
    "tag_sin_rama": {**base, "union_tags": {"email", "phone", "push"}},
}
for nombre, r in casos.items():
    meets_contract = evolution_ok(r["change"], r["old_reader_passes"], r["union_tags"], r["handled_tags"])
    print("S42-T1-B", nombre, "PASS" if meets_contract else "VERSION_SCHEMA")
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t1-b-e1.py",
          code: `def evolution_ok(change: str, old_ok: bool, tags: set, handled: set) -> bool:
    return change == "add_optional" and old_ok and tags <= handled

base = {
    "case_id": "CASO-CUS-042-1B",
    "change": "add_optional",
    "old_reader_passes": True,
    "union_tags": {"email", "phone"},
    "handled_tags": {"email", "phone"},
}
casos = {
    "aditivo": base,
    "rama_de_sobra": {**base, "handled_tags": {"email", "phone", "fax"}},
    "renombra": {**base, "change": "rename_required"},
    "lector_roto": {**base, "old_reader_passes": False},
    "tag_sin_rama": {**base, "union_tags": {"email", "phone", "push"}},
}
for nombre, r in casos.items():
    meets_contract = evolution_ok(r["change"], r["old_reader_passes"], r["union_tags"], r["handled_tags"])
    print("S42-T1-B", nombre, "PASS" if meets_contract else "VERSION_SCHEMA")
` ,
          output: `S42-T1-B aditivo PASS
S42-T1-B rama_de_sobra PASS
S42-T1-B renombra VERSION_SCHEMA
S42-T1-B lector_roto VERSION_SCHEMA
S42-T1-B tag_sin_rama VERSION_SCHEMA` ,
        },
      },
      {
        id: "S42-T1-B-E2",
        subtopicId: "S42-T1-B",
        kind: "independent",
        title: "Assess evolución: PASS vs. VERSION vs. MISSING",
        preamble:
          "- **Contexto:** cada cambio de evento llega con una ficha. Algunas no dicen qué tags atiende el consumidor, y otras dicen que no atiende ninguno.\n- **Meta:** que `assess` devuelva `PASS`, `VERSION_SCHEMA` o `MISSING:handled_tags`.\n- **Éxito:** `ramas_vacias` y `ramas_none` reciben respuestas distintas.\n- **Límites:** un conjunto vacío es un dato; `None` es la falta de un dato.",
        instruction:
          "S42-T1-B-E2 · 1. Ejecuta el starter y busca el caso que esconde un hueco.\n2. Considera ausente un campo que no está o que vale `None`.\n3. Corrige `evolution_ok` como en E1 y aplícala a las fichas completas.\n4. Salida: una línea por caso.",
        hint: "`record.get(campo)` devuelve `None` tanto si la clave falta como si su valor es `None`.",
        hints: [
          "`record.get(campo)` devuelve `None` tanto si la clave falta como si su valor es `None`.",
          "Compara con `is None`. Si escribes `not record.get(campo)`, el `False` de `lector_roto` y el conjunto vacío también parecerán huecos.",
        ],
        edgeCases: ["handled_tags vacío", "handled_tags con None", "el caso CASO-CUS-042-1B es sintético"],
        tests: "Ocho casos: dos `PASS`, cuatro `VERSION_SCHEMA` y dos `MISSING:handled_tags`.",
        feedback:
          "`ramas_vacias` dice algo comprobable: el consumidor no atiende ningún tag, y por eso los dos que recibe quedan sin rama. `ramas_none` no dice nada todavía. `lector_roto` trae un `False` medido, que tampoco es un hueco.",
        retrospective:
          "`False`, `0` y el conjunto vacío son respuestas; `None` es la ausencia de respuesta. Pregunta: ¿qué equipo tendría que llenar `handled_tags`, el que publica o el que consume? En E3 esa pregunta se convierte en una acción.",
        starterCode: {
          language: 'python',
          title: "s42-t1-b-e2.py",
          code: `# CASO-CUS-042-1B · fichas de cambio incompletas (sintético)
# DEFECT: no ve los None y la regla está al revés
def evolution_ok(change: str, old_ok: bool, tags: set, handled: set) -> bool:
    return change == "rename_required" or tags != handled

def assess(record: dict) -> str:
    required = {"change", "old_reader_passes", "union_tags", "handled_tags"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = evolution_ok(
        record["change"], record["old_reader_passes"], record["union_tags"], record["handled_tags"]
    )
    return "PASS" if ok else "VERSION_SCHEMA"

base = {
    "case_id": "CASO-CUS-042-1B",
    "change": "add_optional",
    "old_reader_passes": True,
    "union_tags": {"email", "phone"},
    "handled_tags": {"email", "phone"},
}
casos = {
    "aditivo": base,
    "rama_de_sobra": {**base, "handled_tags": {"email", "phone", "fax"}},
    "renombra": {**base, "change": "rename_required"},
    "lector_roto": {**base, "old_reader_passes": False},
    "tag_sin_rama": {**base, "union_tags": {"email", "phone", "push"}},
    "ramas_vacias": {**base, "handled_tags": set()},
    "ramas_none": {**base, "handled_tags": None},
    "sin_ramas": {k: v for k, v in base.items() if k != "handled_tags"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t1-b-e2.py",
          code: `def evolution_ok(change: str, old_ok: bool, tags: set, handled: set) -> bool:
    return change == "add_optional" and old_ok and tags <= handled

def assess(record: dict) -> str:
    required = {"change", "old_reader_passes", "union_tags", "handled_tags"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = evolution_ok(
        record["change"], record["old_reader_passes"], record["union_tags"], record["handled_tags"]
    )
    return "PASS" if ok else "VERSION_SCHEMA"

base = {
    "case_id": "CASO-CUS-042-1B",
    "change": "add_optional",
    "old_reader_passes": True,
    "union_tags": {"email", "phone"},
    "handled_tags": {"email", "phone"},
}
casos = {
    "aditivo": base,
    "rama_de_sobra": {**base, "handled_tags": {"email", "phone", "fax"}},
    "renombra": {**base, "change": "rename_required"},
    "lector_roto": {**base, "old_reader_passes": False},
    "tag_sin_rama": {**base, "union_tags": {"email", "phone", "push"}},
    "ramas_vacias": {**base, "handled_tags": set()},
    "ramas_none": {**base, "handled_tags": None},
    "sin_ramas": {k: v for k, v in base.items() if k != "handled_tags"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `aditivo PASS
rama_de_sobra PASS
renombra VERSION_SCHEMA
lector_roto VERSION_SCHEMA
tag_sin_rama VERSION_SCHEMA
ramas_vacias VERSION_SCHEMA
ramas_none MISSING:handled_tags
sin_ramas MISSING:handled_tags` ,
        },
      },
      {
        id: "S42-T1-B-E3",
        subtopicId: "S42-T1-B",
        kind: "transfer",
        title: "Deploy de schema: CONTINUE o MIGRATE",
        preamble:
          "- **Contexto:** el canal de notificaciones decide si despliega un cambio, si publica una versión nueva o si antes habla con los consumidores.\n- **Meta:** que `decide` devuelva `CONTINUE`, `VERSION_SCHEMA` o `MIGRATE_CONSUMERS`.\n- **Éxito:** la última línea muestra que solo se despliegan `aditivo` y `rama_de_sobra`.\n- **Límites:** no supongas qué ramas tiene un consumidor que no contestó.",
        instruction:
          "S42-T1-B-E3 · 1. Ejecuta el starter y mira qué se despliega.\n2. Si falta algún dato de la ficha, devuelve `MIGRATE_CONSUMERS`.\n3. Con la ficha completa, aplica la regla de evolución.\n4. Salida: una decisión por caso y la lista de los que se despliegan.",
        hint: "La rama de `missing` ya existe en el starter; mira qué devuelve.",
        hints: [
          "La rama de `missing` ya existe en el starter; mira qué devuelve.",
          "Conserva el `is None` de E2 y cambia `PASS` por `CONTINUE`.",
        ],
        edgeCases: ["handled_tags con None", "un tag nuevo sin rama", "el caso CASO-CUS-042-1B es sintético"],
        tests: "Siete casos: dos `CONTINUE`, tres `VERSION_SCHEMA` y dos `MIGRATE_CONSUMERS`; la última línea lista los que se despliegan.",
        feedback:
          "`VERSION_SCHEMA` se decide con la ficha en la mano: hay un cambio que rompe a alguien. `MIGRATE_CONSUMERS` manda a preguntar, porque nadie sabe si rompe o no.",
        retrospective:
          "«Desplegamos y vemos» traslada la prueba a quien consume. Pregunta: ¿qué le pedirías por escrito al equipo consumidor para que `sin_ramas` pueda volver a evaluarse?",
        starterCode: {
          language: 'python',
          title: "s42-t1-b-e3.py",
          code: `# CASO-CUS-042-1B · decidir el despliegue (sintético)
# DEFECT: despliega sin saber y la regla está al revés
def evolution_ok(change: str, old_ok: bool, tags: set, handled: set) -> bool:
    return change == "rename_required" or tags != handled

def decide(record: dict) -> str:
    required = {"change", "old_reader_passes", "union_tags", "handled_tags"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "CONTINUE"
    ok = evolution_ok(
        record["change"], record["old_reader_passes"], record["union_tags"], record["handled_tags"]
    )
    return "CONTINUE" if ok else "VERSION_SCHEMA"

base = {
    "case_id": "CASO-CUS-042-1B",
    "change": "add_optional",
    "old_reader_passes": True,
    "union_tags": {"email", "phone"},
    "handled_tags": {"email", "phone"},
}
casos = {
    "aditivo": base,
    "rama_de_sobra": {**base, "handled_tags": {"email", "phone", "fax"}},
    "renombra": {**base, "change": "rename_required"},
    "lector_roto": {**base, "old_reader_passes": False},
    "tag_sin_rama": {**base, "union_tags": {"email", "phone", "push"}},
    "ramas_none": {**base, "handled_tags": None},
    "sin_ramas": {k: v for k, v in base.items() if k != "handled_tags"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("se despliegan", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t1-b-e3.py",
          code: `def evolution_ok(change: str, old_ok: bool, tags: set, handled: set) -> bool:
    return change == "add_optional" and old_ok and tags <= handled

def decide(record: dict) -> str:
    required = {"change", "old_reader_passes", "union_tags", "handled_tags"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MIGRATE_CONSUMERS"
    ok = evolution_ok(
        record["change"], record["old_reader_passes"], record["union_tags"], record["handled_tags"]
    )
    return "CONTINUE" if ok else "VERSION_SCHEMA"

base = {
    "case_id": "CASO-CUS-042-1B",
    "change": "add_optional",
    "old_reader_passes": True,
    "union_tags": {"email", "phone"},
    "handled_tags": {"email", "phone"},
}
casos = {
    "aditivo": base,
    "rama_de_sobra": {**base, "handled_tags": {"email", "phone", "fax"}},
    "renombra": {**base, "change": "rename_required"},
    "lector_roto": {**base, "old_reader_passes": False},
    "tag_sin_rama": {**base, "union_tags": {"email", "phone", "push"}},
    "ramas_none": {**base, "handled_tags": None},
    "sin_ramas": {k: v for k, v in base.items() if k != "handled_tags"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("se despliegan", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
          output: `aditivo CONTINUE
rama_de_sobra CONTINUE
renombra VERSION_SCHEMA
lector_roto VERSION_SCHEMA
tag_sin_rama VERSION_SCHEMA
ramas_none MIGRATE_CONSUMERS
sin_ramas MIGRATE_CONSUMERS
se despliegan ['aditivo', 'rama_de_sobra']` ,
        },
      },
      {
        id: "S42-T2-A-E1",
        subtopicId: "S42-T2-A",
        kind: "guided",
        title: "Resource binding en lectura de caso",
        preamble:
          "- **Contexto:** una analista solo debe leer sus propios casos, con el permiso `cases:read`. La regla actual permite justo lo contrario.\n- **Meta:** que `can_read` exija identidad, dueño del recurso y permiso.\n- **Éxito:** solo `propio` imprime `PASS`.\n- **Límites:** no añadas aquí el permiso `cases:admin`; `None` significa que no hay sesión.",
        instruction:
          "S42-T2-A-E1 · 1. Ejecuta el starter y mira quién lee qué.\n2. Rechaza al actor sin identidad.\n3. Exige que el actor sea el dueño y que tenga `cases:read`.\n4. Salida: una línea por caso.",
        hint: "Son tres condiciones unidas con `and`, y la identidad va primero.",
        hints: [
          "Son tres condiciones unidas con `and`, y la identidad va primero.",
          "En `anonimo`, el actor y el dueño valen `None`, así que `actor == owner` da `True`. Compáralo antes con `actor is not None`.",
        ],
        edgeCases: ["sin sesión y sin dueño asignado", "permiso para crear y no para leer", "el caso CASO-CUS-042-2A es sintético"],
        tests: "Cuatro casos de `CASO-CUS-042-2A`: `propio` imprime `PASS` y los otros tres, `DENY_CROSS_TENANT`.",
        feedback:
          "`ajeno` es la prueba central: la misma persona, con el mismo permiso, pide el caso de otra. `sin_permiso` muestra que ser el dueño tampoco basta. Y `anonimo` se colaría por una igualdad entre dos valores ausentes.",
        retrospective:
          "Tener sesión responde quién eres y deja abierta la otra pregunta. Pregunta: ¿cuál de los tres rechazos detectaría una prueba que solo usa la cuenta de `user-a` con sus propios casos? En E2 el permiso llegará a través de un rol.",
        starterCode: {
          language: 'python',
          title: "s42-t2-a-e1.py",
          code: `# CASO-CUS-042-2A · lectura de un caso (sintético)
# DEFECT: compara las personas y se equivoca de sentido
def can_read(actor: str | None, owner: str | None, permisos: set) -> bool:
    return actor != owner

casos = {
    "propio": ("user-a", "user-a", {"cases:read"}),
    "ajeno": ("user-a", "user-b", {"cases:read"}),
    "sin_permiso": ("user-a", "user-a", {"cases:create"}),
    "anonimo": (None, None, {"cases:read"}),
}
for nombre, (actor, owner, permisos) in casos.items():
    meets_contract = can_read(actor, owner, permisos)
    status = "PASS" if meets_contract else "DENY_CROSS_TENANT"
    print("S42-T2-A", nombre, status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t2-a-e1.py",
          code: `def can_read(actor: str | None, owner: str | None, permisos: set) -> bool:
    return actor is not None and actor == owner and "cases:read" in permisos

casos = {
    "propio": ("user-a", "user-a", {"cases:read"}),
    "ajeno": ("user-a", "user-b", {"cases:read"}),
    "sin_permiso": ("user-a", "user-a", {"cases:create"}),
    "anonimo": (None, None, {"cases:read"}),
}
for nombre, (actor, owner, permisos) in casos.items():
    meets_contract = can_read(actor, owner, permisos)
    status = "PASS" if meets_contract else "DENY_CROSS_TENANT"
    print("S42-T2-A", nombre, status)
` ,
          output: `S42-T2-A propio PASS
S42-T2-A ajeno DENY_CROSS_TENANT
S42-T2-A sin_permiso DENY_CROSS_TENANT
S42-T2-A anonimo DENY_CROSS_TENANT` ,
        },
      },
      {
        id: "S42-T2-A-E2",
        subtopicId: "S42-T2-A",
        kind: "independent",
        title: "Assess lectura: PASS, DENY o MISSING",
        preamble:
          "- **Contexto:** la matriz de permisos se prueba con fichas reales. Ahora el permiso no llega suelto: sale de los roles de la persona.\n- **Meta:** que `assess` devuelva `PASS`, `DENY_CROSS_TENANT` o `MISSING:roles`.\n- **Éxito:** `rol_desconocido` y `sin_ningun_rol` se deniegan; `roles_none` queda como dato ausente.\n- **Límites:** no agregues roles a la tabla `PERMISOS_POR_ROL`.",
        instruction:
          "S42-T2-A-E2 · 1. Ejecuta el starter y mira qué responde a `ajeno`.\n2. Considera ausente un campo que falta o que vale `None`.\n3. Reúne los permisos de todos los roles de la persona.\n4. Exige sesión, dueño y `cases:read`. Salida: una línea por caso.",
        hint: "Un rol que no está en la tabla no aporta permisos: `PERMISOS_POR_ROL.get(rol, set())`.",
        hints: [
          "Un rol que no está en la tabla no aporta permisos: `PERMISOS_POR_ROL.get(rol, set())`.",
          "Una comprensión de conjunto recorre los roles y sus permisos: `{p for rol in record[\"roles\"] for p in ...}`. Después van las tres condiciones de E1.",
        ],
        edgeCases: ["un rol que no está en la tabla", "un conjunto de roles vacío frente a None", "el caso CASO-CUS-042-2A es sintético"],
        tests: "Ocho casos: un `PASS`, cinco `DENY_CROSS_TENANT` y dos `MISSING:roles`.",
        feedback:
          "`sin_ningun_rol` trae un dato: esa persona no tiene roles, y se deniega. En `roles_none` el sistema de identidad no contestó, así que no puedes afirmar ni que tiene permiso ni que le falta.",
        retrospective:
          "Un rol desconocido termina en denegación porque la tabla no lo menciona, sin escribir un caso especial. Pregunta: ¿qué pasaría si usaras `PERMISOS_POR_ROL[rol]` con `jefatura`? En E3 los datos ausentes irán a una persona.",
        starterCode: {
          language: 'python',
          title: "s42-t2-a-e2.py",
          code: `# CASO-CUS-042-2A · matriz de permisos (sintético)
# DEFECT: no usa los roles y compara al revés
PERMISOS_POR_ROL = {"analyst": {"cases:read"}, "reception": {"cases:create"}}

def assess(record: dict) -> str:
    required = {"authenticated", "actor", "resource_owner", "roles"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["authenticated"] and record["actor"] != record["resource_owner"]
    return "PASS" if ok else "DENY_CROSS_TENANT"

base = {
    "case_id": "CASO-CUS-042-2A",
    "authenticated": True,
    "actor": "user-a",
    "resource_owner": "user-a",
    "roles": {"analyst"},
}
casos = {
    "propio": base,
    "ajeno": {**base, "resource_owner": "user-b"},
    "sin_sesion": {**base, "authenticated": False},
    "otro_rol": {**base, "roles": {"reception"}},
    "rol_desconocido": {**base, "roles": {"jefatura"}},
    "sin_ningun_rol": {**base, "roles": set()},
    "roles_none": {**base, "roles": None},
    "sin_roles": {k: v for k, v in base.items() if k != "roles"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t2-a-e2.py",
          code: `PERMISOS_POR_ROL = {"analyst": {"cases:read"}, "reception": {"cases:create"}}

def assess(record: dict) -> str:
    required = {"authenticated", "actor", "resource_owner", "roles"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    permisos = {p for rol in record["roles"] for p in PERMISOS_POR_ROL.get(rol, set())}
    ok = (
        record["authenticated"]
        and record["actor"] == record["resource_owner"]
        and "cases:read" in permisos
    )
    return "PASS" if ok else "DENY_CROSS_TENANT"

base = {
    "case_id": "CASO-CUS-042-2A",
    "authenticated": True,
    "actor": "user-a",
    "resource_owner": "user-a",
    "roles": {"analyst"},
}
casos = {
    "propio": base,
    "ajeno": {**base, "resource_owner": "user-b"},
    "sin_sesion": {**base, "authenticated": False},
    "otro_rol": {**base, "roles": {"reception"}},
    "rol_desconocido": {**base, "roles": {"jefatura"}},
    "sin_ningun_rol": {**base, "roles": set()},
    "roles_none": {**base, "roles": None},
    "sin_roles": {k: v for k, v in base.items() if k != "roles"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `propio PASS
ajeno DENY_CROSS_TENANT
sin_sesion DENY_CROSS_TENANT
otro_rol DENY_CROSS_TENANT
rol_desconocido DENY_CROSS_TENANT
sin_ningun_rol DENY_CROSS_TENANT
roles_none MISSING:roles
sin_roles MISSING:roles` ,
        },
      },
      {
        id: "S42-T2-A-E3",
        subtopicId: "S42-T2-A",
        kind: "transfer",
        title: "Enruta lectura: CONTINUE o VERIFY",
        preamble:
          "- **Contexto:** la mesa de soporte enruta cada lectura: abrir el caso, denegarlo o pedir que alguien confirme de quién es.\n- **Meta:** que `decide` devuelva `CONTINUE`, `DENY_CROSS_TENANT` o `VERIFY_RESOURCE_OWNER`.\n- **Éxito:** la última línea muestra que solo se abre `propio`.\n- **Límites:** un caso sin dueño registrado tampoco se abre; no lo asignes a quien lo pide.",
        instruction:
          "S42-T2-A-E3 · 1. Ejecuta el starter y mira qué casos abre.\n2. Si falta un dato de la ficha, devuelve `VERIFY_RESOURCE_OWNER`.\n3. Con la ficha completa, exige sesión, dueño y permiso.\n4. Salida: una decisión por caso y la lista de los que se abren.",
        hint: "`sin_dueno` y `sin_roles` son huecos distintos y terminan en la misma cola de revisión.",
        hints: [
          "`sin_dueno` y `sin_roles` son huecos distintos y terminan en la misma cola de revisión.",
          "Reutiliza la función de E2 y cambia lo que devuelve cada rama.",
        ],
        edgeCases: ["un caso sin dueño registrado", "un rol que no está en la tabla", "el caso CASO-CUS-042-2A es sintético"],
        tests: "Siete casos: un `CONTINUE`, cuatro `DENY_CROSS_TENANT` y dos `VERIFY_RESOURCE_OWNER`; la última línea lista los que se abren.",
        feedback:
          "Una denegación se puede explicar: este caso es de otra persona, o tu rol no lee casos. `VERIFY_RESOURCE_OWNER` significa que falta el dato con que se daría esa explicación, y mientras tanto el caso sigue cerrado.",
        retrospective:
          "El error clásico es abrir el caso cuando el sistema de roles no responde, para no molestar. Pregunta: si ese sistema falla una hora, ¿qué verían las analistas con tu versión y qué verían con la del starter?",
        starterCode: {
          language: 'python',
          title: "s42-t2-a-e3.py",
          code: `# CASO-CUS-042-2A · enrutar una lectura (sintético)
# DEFECT: abre cuando falta un dato y compara al revés
PERMISOS_POR_ROL = {"analyst": {"cases:read"}, "reception": {"cases:create"}}

def decide(record: dict) -> str:
    required = {"authenticated", "actor", "resource_owner", "roles"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "CONTINUE"
    ok = record["authenticated"] and record["actor"] != record["resource_owner"]
    return "CONTINUE" if ok else "DENY_CROSS_TENANT"

base = {
    "case_id": "CASO-CUS-042-2A",
    "authenticated": True,
    "actor": "user-a",
    "resource_owner": "user-a",
    "roles": {"analyst"},
}
casos = {
    "propio": base,
    "ajeno": {**base, "resource_owner": "user-b"},
    "sin_sesion": {**base, "authenticated": False},
    "otro_rol": {**base, "roles": {"reception"}},
    "rol_desconocido": {**base, "roles": {"jefatura"}},
    "sin_dueno": {**base, "resource_owner": None},
    "sin_roles": {k: v for k, v in base.items() if k != "roles"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("se abren", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t2-a-e3.py",
          code: `PERMISOS_POR_ROL = {"analyst": {"cases:read"}, "reception": {"cases:create"}}

def decide(record: dict) -> str:
    required = {"authenticated", "actor", "resource_owner", "roles"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "VERIFY_RESOURCE_OWNER"
    permisos = {p for rol in record["roles"] for p in PERMISOS_POR_ROL.get(rol, set())}
    ok = (
        record["authenticated"]
        and record["actor"] == record["resource_owner"]
        and "cases:read" in permisos
    )
    return "CONTINUE" if ok else "DENY_CROSS_TENANT"

base = {
    "case_id": "CASO-CUS-042-2A",
    "authenticated": True,
    "actor": "user-a",
    "resource_owner": "user-a",
    "roles": {"analyst"},
}
casos = {
    "propio": base,
    "ajeno": {**base, "resource_owner": "user-b"},
    "sin_sesion": {**base, "authenticated": False},
    "otro_rol": {**base, "roles": {"reception"}},
    "rol_desconocido": {**base, "roles": {"jefatura"}},
    "sin_dueno": {**base, "resource_owner": None},
    "sin_roles": {k: v for k, v in base.items() if k != "roles"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("se abren", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
          output: `propio CONTINUE
ajeno DENY_CROSS_TENANT
sin_sesion DENY_CROSS_TENANT
otro_rol DENY_CROSS_TENANT
rol_desconocido DENY_CROSS_TENANT
sin_dueno VERIFY_RESOURCE_OWNER
sin_roles VERIFY_RESOURCE_OWNER
se abren ['propio']` ,
        },
      },
      {
        id: "S42-T2-B-E1",
        subtopicId: "S42-T2-B",
        kind: "guided",
        title: "Tres puertas: scope, svc y ruta",
        preamble:
          "- **Contexto:** el worker de reportes entra a la API con su propia identidad. La regla actual deja pasar a quien no tiene el scope.\n- **Meta:** que `allow` exija el scope concedido, una identidad `svc-` y una ruta declarada.\n- **Éxito:** solo `reporte` imprime `PASS`.\n- **Límites:** un comodín `*` no se interpreta; cuenta como un scope más que no coincide.",
        instruction:
          "S42-T2-B-E1 · 1. Ejecuta el starter y mira a quién deja pasar.\n2. Exige que el scope pedido esté entre los concedidos.\n3. Exige la identidad de servicio y la ruta declarada.\n4. Salida: una línea por caso.",
        hint: "Las tres condiciones se exigen a la vez.",
        hints: [
          "Las tres condiciones se exigen a la vez.",
          "`needed in granted` compara el texto exacto, y así `*` no concede nada. La identidad se comprueba con `service_id.startswith(\"svc-\")`.",
        ],
        edgeCases: ["un comodín entre los scopes concedidos", "una cuenta compartida con el scope correcto", "el caso CASO-CUS-042-2B es sintético"],
        tests: "Cinco casos de `CASO-CUS-042-2B`: `reporte` imprime `PASS` y los otros cuatro, `DENY_SCOPE`.",
        feedback:
          "Los cuatro rechazos tienen dos de las tres condiciones en regla, y una que falla basta. `comodin` se deniega porque nadie escribió una excepción para él.",
        retrospective:
          "Una lista exacta de scopes se puede leer y discutir; un comodín promete permisos que todavía no existen. Pregunta: ¿qué caso cambiaría de resultado si aceptaras `\"*\" in granted`? En E2 una de las fichas no dirá si la ruta está declarada.",
        starterCode: {
          language: 'python',
          title: "s42-t2-b-e1.py",
          code: `# CASO-CUS-042-2B · acceso de un servicio (sintético)
# DEFECT: la regla está al revés y le falta una condición
def allow(granted: set, needed: str, service_id: str, route_declared: bool) -> bool:
    return needed not in granted or not route_declared

base = {
    "case_id": "CASO-CUS-042-2B",
    "requested_scope": "report:prepare",
    "granted_scopes": {"report:prepare"},
    "service_id": "svc-reporter",
    "route_declared": True,
}
casos = {
    "reporte": base,
    "scope_ajeno": {**base, "requested_scope": "prod:write"},
    "comodin": {**base, "granted_scopes": {"*"}},
    "cuenta_compartida": {**base, "service_id": "shared-admin"},
    "ruta_sin_declarar": {**base, "route_declared": False},
}
for nombre, r in casos.items():
    meets_contract = allow(r["granted_scopes"], r["requested_scope"], r["service_id"], r["route_declared"])
    print("S42-T2-B", nombre, "PASS" if meets_contract else "DENY_SCOPE")
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t2-b-e1.py",
          code: `def allow(granted: set, needed: str, service_id: str, route_declared: bool) -> bool:
    return needed in granted and service_id.startswith("svc-") and route_declared

base = {
    "case_id": "CASO-CUS-042-2B",
    "requested_scope": "report:prepare",
    "granted_scopes": {"report:prepare"},
    "service_id": "svc-reporter",
    "route_declared": True,
}
casos = {
    "reporte": base,
    "scope_ajeno": {**base, "requested_scope": "prod:write"},
    "comodin": {**base, "granted_scopes": {"*"}},
    "cuenta_compartida": {**base, "service_id": "shared-admin"},
    "ruta_sin_declarar": {**base, "route_declared": False},
}
for nombre, r in casos.items():
    meets_contract = allow(r["granted_scopes"], r["requested_scope"], r["service_id"], r["route_declared"])
    print("S42-T2-B", nombre, "PASS" if meets_contract else "DENY_SCOPE")
` ,
          output: `S42-T2-B reporte PASS
S42-T2-B scope_ajeno DENY_SCOPE
S42-T2-B comodin DENY_SCOPE
S42-T2-B cuenta_compartida DENY_SCOPE
S42-T2-B ruta_sin_declarar DENY_SCOPE` ,
        },
      },
      {
        id: "S42-T2-B-E2",
        subtopicId: "S42-T2-B",
        kind: "independent",
        title: "Matriz de scopes con DENY y MISSING",
        preamble:
          "- **Contexto:** la matriz de accesos de los servicios debe mostrar lo que se permite, lo que se deniega y las filas que nadie terminó de llenar.\n- **Meta:** que `assess` devuelva `PASS`, `DENY_SCOPE` o `MISSING:route_declared`.\n- **Éxito:** `ruta_sin_declarar` se deniega, y `ruta_none` y `sin_ruta` quedan como dato ausente.\n- **Límites:** no escribas `True` en una fila que nadie comprobó.",
        instruction:
          "S42-T2-B-E2 · 1. Ejecuta el starter y compara sus respuestas con la matriz de E1.\n2. Considera ausente un campo que falta o que vale `None`.\n3. Corrige `allow` y aplícala a las filas completas.\n4. Salida: una línea por caso.",
        hint: "`route_declared` puede valer `True`, `False` o `None`, y las tres cosas significan algo distinto.",
        hints: [
          "`route_declared` puede valer `True`, `False` o `None`, y las tres cosas significan algo distinto.",
          "Busca los huecos con `record.get(campo) is None`. Con `not record.get(campo)`, el `False` de `ruta_sin_declarar` se contaría como hueco.",
        ],
        edgeCases: ["route_declared con False frente a None", "una cuenta compartida", "el caso CASO-CUS-042-2B es sintético"],
        tests: "Siete casos: un `PASS`, cuatro `DENY_SCOPE` y dos `MISSING:route_declared`.",
        feedback:
          "`False` es la respuesta de alguien que buscó la ruta en el catálogo y no la encontró. `None` es una casilla en blanco. Las dos dejan la ruta cerrada, y solo la segunda se arregla preguntando.",
        retrospective:
          "Una matriz útil contiene más denegaciones que permisos. Pregunta: ¿qué fila añadirías para probar que `svc-reporter` no puede ejecutar trabajos? En E3 la casilla en blanco se convierte en una petición.",
        starterCode: {
          language: 'python',
          title: "s42-t2-b-e2.py",
          code: `# CASO-CUS-042-2B · matriz de accesos (sintético)
# DEFECT: no ve los None y la regla está al revés
def allow(granted: set, needed: str, service_id: str, route_declared: bool) -> bool:
    return needed not in granted or not route_declared

def assess(record: dict) -> str:
    required = {"requested_scope", "granted_scopes", "service_id", "route_declared"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = allow(
        record["granted_scopes"], record["requested_scope"], record["service_id"], record["route_declared"]
    )
    return "PASS" if ok else "DENY_SCOPE"

base = {
    "case_id": "CASO-CUS-042-2B",
    "requested_scope": "report:prepare",
    "granted_scopes": {"report:prepare"},
    "service_id": "svc-reporter",
    "route_declared": True,
}
casos = {
    "reporte": base,
    "scope_ajeno": {**base, "requested_scope": "prod:write"},
    "comodin": {**base, "granted_scopes": {"*"}},
    "cuenta_compartida": {**base, "service_id": "shared-admin"},
    "ruta_sin_declarar": {**base, "route_declared": False},
    "ruta_none": {**base, "route_declared": None},
    "sin_ruta": {k: v for k, v in base.items() if k != "route_declared"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t2-b-e2.py",
          code: `def allow(granted: set, needed: str, service_id: str, route_declared: bool) -> bool:
    return needed in granted and service_id.startswith("svc-") and route_declared

def assess(record: dict) -> str:
    required = {"requested_scope", "granted_scopes", "service_id", "route_declared"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = allow(
        record["granted_scopes"], record["requested_scope"], record["service_id"], record["route_declared"]
    )
    return "PASS" if ok else "DENY_SCOPE"

base = {
    "case_id": "CASO-CUS-042-2B",
    "requested_scope": "report:prepare",
    "granted_scopes": {"report:prepare"},
    "service_id": "svc-reporter",
    "route_declared": True,
}
casos = {
    "reporte": base,
    "scope_ajeno": {**base, "requested_scope": "prod:write"},
    "comodin": {**base, "granted_scopes": {"*"}},
    "cuenta_compartida": {**base, "service_id": "shared-admin"},
    "ruta_sin_declarar": {**base, "route_declared": False},
    "ruta_none": {**base, "route_declared": None},
    "sin_ruta": {k: v for k, v in base.items() if k != "route_declared"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `reporte PASS
scope_ajeno DENY_SCOPE
comodin DENY_SCOPE
cuenta_compartida DENY_SCOPE
ruta_sin_declarar DENY_SCOPE
ruta_none MISSING:route_declared
sin_ruta MISSING:route_declared` ,
        },
      },
      {
        id: "S42-T2-B-E3",
        subtopicId: "S42-T2-B",
        kind: "transfer",
        title: "Worker a producción: CONTINUE o REQUEST",
        preamble:
          "- **Contexto:** `svc-reporter` pide entrar a producción. Antes de abrirle paso se decide con su ficha, y si falta un dato se pide un permiso estrecho.\n- **Meta:** que `decide` devuelva `CONTINUE`, `DENY_SCOPE` o `REQUEST_NARROW_GRANT`.\n- **Éxito:** la última línea muestra que solo entra `reporte`.\n- **Límites:** no resuelvas una duda con la cuenta compartida ni con un comodín.",
        instruction:
          "S42-T2-B-E3 · 1. Ejecuta el starter y mira quién entra a producción.\n2. Si falta un dato, devuelve `REQUEST_NARROW_GRANT`.\n3. Con la ficha completa, exige las tres condiciones.\n4. Salida: una decisión por caso y la lista de los que entran.",
        hint: "`sin_scopes` y `sin_ruta` son huecos: nadie dijo qué se le concedió ni si la ruta existe.",
        hints: [
          "`sin_scopes` y `sin_ruta` son huecos: nadie dijo qué se le concedió ni si la ruta existe.",
          "La función de E2 ya separa los huecos; cambia lo que devuelve cada rama.",
        ],
        edgeCases: ["scopes concedidos con None", "un comodín", "el caso CASO-CUS-042-2B es sintético"],
        tests: "Siete casos: un `CONTINUE`, cuatro `DENY_SCOPE` y dos `REQUEST_NARROW_GRANT`; la última línea lista los que entran.",
        feedback:
          "`REQUEST_NARROW_GRANT` abre una conversación con quien mantiene el catálogo: qué ruta, con qué scope y para qué tarea. `DENY_SCOPE` la cierra, porque la ficha está completa y no alcanza.",
        retrospective:
          "El error clásico, un viernes por la tarde, es conceder `*` y prometer que se quitará el lunes. Pregunta: ¿qué escribirías en la petición de `sin_ruta` para que la aprueben sin ampliar de más?",
        starterCode: {
          language: 'python',
          title: "s42-t2-b-e3.py",
          code: `# CASO-CUS-042-2B · entrada a producción (sintético)
# DEFECT: entra sin datos y la regla está al revés
def allow(granted: set, needed: str, service_id: str, route_declared: bool) -> bool:
    return needed not in granted or not route_declared

def decide(record: dict) -> str:
    required = {"requested_scope", "granted_scopes", "service_id", "route_declared"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "CONTINUE"
    ok = allow(
        record["granted_scopes"], record["requested_scope"], record["service_id"], record["route_declared"]
    )
    return "CONTINUE" if ok else "DENY_SCOPE"

base = {
    "case_id": "CASO-CUS-042-2B",
    "requested_scope": "report:prepare",
    "granted_scopes": {"report:prepare"},
    "service_id": "svc-reporter",
    "route_declared": True,
}
casos = {
    "reporte": base,
    "scope_ajeno": {**base, "requested_scope": "prod:write"},
    "comodin": {**base, "granted_scopes": {"*"}},
    "cuenta_compartida": {**base, "service_id": "shared-admin"},
    "ruta_sin_declarar": {**base, "route_declared": False},
    "sin_scopes": {**base, "granted_scopes": None},
    "sin_ruta": {k: v for k, v in base.items() if k != "route_declared"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("entran", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t2-b-e3.py",
          code: `def allow(granted: set, needed: str, service_id: str, route_declared: bool) -> bool:
    return needed in granted and service_id.startswith("svc-") and route_declared

def decide(record: dict) -> str:
    required = {"requested_scope", "granted_scopes", "service_id", "route_declared"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "REQUEST_NARROW_GRANT"
    ok = allow(
        record["granted_scopes"], record["requested_scope"], record["service_id"], record["route_declared"]
    )
    return "CONTINUE" if ok else "DENY_SCOPE"

base = {
    "case_id": "CASO-CUS-042-2B",
    "requested_scope": "report:prepare",
    "granted_scopes": {"report:prepare"},
    "service_id": "svc-reporter",
    "route_declared": True,
}
casos = {
    "reporte": base,
    "scope_ajeno": {**base, "requested_scope": "prod:write"},
    "comodin": {**base, "granted_scopes": {"*"}},
    "cuenta_compartida": {**base, "service_id": "shared-admin"},
    "ruta_sin_declarar": {**base, "route_declared": False},
    "sin_scopes": {**base, "granted_scopes": None},
    "sin_ruta": {k: v for k, v in base.items() if k != "route_declared"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("entran", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
          output: `reporte CONTINUE
scope_ajeno DENY_SCOPE
comodin DENY_SCOPE
cuenta_compartida DENY_SCOPE
ruta_sin_declarar DENY_SCOPE
sin_scopes REQUEST_NARROW_GRANT
sin_ruta REQUEST_NARROW_GRANT
entran ['reporte']` ,
        },
      },
      {
        id: "S42-T3-A-E1",
        subtopicId: "S42-T3-A",
        kind: "guided",
        title: "Upload confiado: size, host y path",
        preamble:
          "- **Contexto:** un worker guarda adjuntos que llegan de fuera. La regla actual acepta los que pesan de más o apuntan a `/etc`, y no mira el host.\n- **Meta:** que `trusted` exija tamaño, host permitido y una ruta dentro de la raíz.\n- **Éxito:** `confinado` y `tamano_justo` imprimen `PASS`; los otros cinco, `REJECT_UNTRUSTED_INPUT`.\n- **Límites:** el límite de bytes incluye su valor exacto; no cambies los casos.",
        instruction:
          "S42-T3-A-E1 · 1. Ejecuta el starter y mira qué acepta.\n2. Exige `size <= max_bytes` y un host de la lista.\n3. Normaliza la ruta con `posixpath.normpath` y exige que quede dentro de la raíz.\n4. Salida: una línea por caso.",
        hint: "`posixpath.normpath(\"/safe/reports/../../etc/passwd\")` devuelve `/etc/passwd`: compara después de normalizar.",
        hints: [
          "`posixpath.normpath(\"/safe/reports/../../etc/passwd\")` devuelve `/etc/passwd`: compara después de normalizar.",
          "La raíz se compara con su barra final, `root + \"/\"`. Sin la barra, `/safe/reports-old` empieza igual que `/safe/reports`.",
        ],
        edgeCases: ["una ruta que empieza bien y sale con `..`", "una carpeta vecina con el mismo comienzo", "el caso CASO-CUS-042-3A es sintético"],
        tests: "Siete casos de `CASO-CUS-042-3A`: dos `PASS` y cinco `REJECT_UNTRUSTED_INPUT`.",
        feedback:
          "`ruta_con_puntos` empieza por la raíz permitida y termina en `/etc/passwd`; por eso se normaliza antes de comparar. `host_interno` tiene un tamaño y una ruta correctos, y se rechaza igual. En un servicio real falta un control más: la IP a la que resuelve el host.",
        retrospective:
          "Comparar el comienzo de un texto que escribió otra persona es la fuente de estos dos errores de ruta. Pregunta: ¿qué caso pasaría si compararas con `root` sin la barra? En E2 faltará la raíz.",
        starterCode: {
          language: 'python',
          title: "s42-t3-a-e1.py",
          code: `# CASO-CUS-042-3A · adjuntos que llegan de fuera (sintético)
# DEFECT: acepta lo que debería rechazar e ignora datos
import posixpath

def trusted(size: int, max_bytes: int, host: str, allowed_hosts: set, path: str, root: str) -> bool:
    return size > max_bytes or path.startswith("/etc")

base = {
    "case_id": "CASO-CUS-042-3A",
    "bytes": 2048,
    "max_bytes": 4096,
    "host": "docs.local",
    "allowed_hosts": {"docs.local"},
    "path": "/safe/reports/a.txt",
    "root": "/safe/reports",
}
casos = {
    "confinado": base,
    "tamano_justo": {**base, "bytes": 4096},
    "pesado": {**base, "bytes": 9999},
    "host_interno": {**base, "host": "169.254.169.254"},
    "ruta_absoluta": {**base, "path": "/etc/passwd"},
    "ruta_con_puntos": {**base, "path": "/safe/reports/../../etc/passwd"},
    "carpeta_vecina": {**base, "path": "/safe/reports-old/a.txt"},
}
for nombre, r in casos.items():
    meets_contract = trusted(r["bytes"], r["max_bytes"], r["host"], r["allowed_hosts"], r["path"], r["root"])
    print("S42-T3-A", nombre, "PASS" if meets_contract else "REJECT_UNTRUSTED_INPUT")
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t3-a-e1.py",
          code: `import posixpath

def trusted(size: int, max_bytes: int, host: str, allowed_hosts: set, path: str, root: str) -> bool:
    return (
        size <= max_bytes
        and host in allowed_hosts
        and posixpath.normpath(path).startswith(root + "/")
    )

base = {
    "case_id": "CASO-CUS-042-3A",
    "bytes": 2048,
    "max_bytes": 4096,
    "host": "docs.local",
    "allowed_hosts": {"docs.local"},
    "path": "/safe/reports/a.txt",
    "root": "/safe/reports",
}
casos = {
    "confinado": base,
    "tamano_justo": {**base, "bytes": 4096},
    "pesado": {**base, "bytes": 9999},
    "host_interno": {**base, "host": "169.254.169.254"},
    "ruta_absoluta": {**base, "path": "/etc/passwd"},
    "ruta_con_puntos": {**base, "path": "/safe/reports/../../etc/passwd"},
    "carpeta_vecina": {**base, "path": "/safe/reports-old/a.txt"},
}
for nombre, r in casos.items():
    meets_contract = trusted(r["bytes"], r["max_bytes"], r["host"], r["allowed_hosts"], r["path"], r["root"])
    print("S42-T3-A", nombre, "PASS" if meets_contract else "REJECT_UNTRUSTED_INPUT")
` ,
          output: `S42-T3-A confinado PASS
S42-T3-A tamano_justo PASS
S42-T3-A pesado REJECT_UNTRUSTED_INPUT
S42-T3-A host_interno REJECT_UNTRUSTED_INPUT
S42-T3-A ruta_absoluta REJECT_UNTRUSTED_INPUT
S42-T3-A ruta_con_puntos REJECT_UNTRUSTED_INPUT
S42-T3-A carpeta_vecina REJECT_UNTRUSTED_INPUT` ,
        },
      },
      {
        id: "S42-T3-A-E2",
        subtopicId: "S42-T3-A",
        kind: "independent",
        title: "Assess input: PASS, REJECT o MISSING",
        preamble:
          "- **Contexto:** el worker de adjuntos clasifica cada entrega. En algunas, la configuración no dice cuál es la carpeta raíz.\n- **Meta:** que `assess` devuelva `PASS`, `REJECT_UNTRUSTED_INPUT` o `MISSING:` con el dato ausente.\n- **Éxito:** `vacio` pasa, porque un archivo de 0 bytes está dentro del límite; `sin_root` no se puede juzgar.\n- **Límites:** no supongas una raíz como `/tmp` para completar la ficha.",
        instruction:
          "S42-T3-A-E2 · 1. Ejecuta el starter y busca respuestas que contradigan a E1.\n2. Considera ausente un campo que falta o que vale `None`.\n3. Corrige `trusted` y aplícala a las entregas completas.\n4. Salida: una línea por caso.",
        hint: "Un tamaño de 0 es un número medido, y `not 0` da `True`.",
        hints: [
          "Un tamaño de 0 es un número medido, y `not 0` da `True`.",
          "Busca los huecos con `is None`. El resto es la regla de E1, con la ruta normalizada.",
        ],
        edgeCases: ["un archivo de 0 bytes", "la raíz sin configurar", "el caso CASO-CUS-042-3A es sintético"],
        tests: "Diez casos: tres `PASS`, cinco `REJECT_UNTRUSTED_INPUT` y dos `MISSING:root`.",
        feedback:
          "Sin raíz no hay carpeta con la cual comparar la ruta, así que ni aprobar ni rechazar tendría fundamento. `vacio` recuerda que un cero puede ser un dato válido.",
        retrospective:
          "El hueco nombra lo que hay que configurar, y eso ahorra una investigación. Pregunta: ¿qué diferencia hay entre no tener raíz y tener `root = \"/\"`? En E3 la entrega sin raíz abre una revisión.",
        starterCode: {
          language: 'python',
          title: "s42-t3-a-e2.py",
          code: `# CASO-CUS-042-3A · clasificar entregas (sintético)
# DEFECT: no ve los None y la regla acepta lo adverso
import posixpath

def trusted(size: int, max_bytes: int, host: str, allowed_hosts: set, path: str, root: str) -> bool:
    return size > max_bytes or path.startswith("/etc")

def assess(record: dict) -> str:
    required = {"bytes", "max_bytes", "host", "allowed_hosts", "path", "root"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = trusted(
        record["bytes"], record["max_bytes"], record["host"],
        record["allowed_hosts"], record["path"], record["root"],
    )
    return "PASS" if ok else "REJECT_UNTRUSTED_INPUT"

base = {
    "case_id": "CASO-CUS-042-3A",
    "bytes": 2048,
    "max_bytes": 4096,
    "host": "docs.local",
    "allowed_hosts": {"docs.local"},
    "path": "/safe/reports/a.txt",
    "root": "/safe/reports",
}
casos = {
    "confinado": base,
    "tamano_justo": {**base, "bytes": 4096},
    "pesado": {**base, "bytes": 9999},
    "host_interno": {**base, "host": "169.254.169.254"},
    "ruta_absoluta": {**base, "path": "/etc/passwd"},
    "ruta_con_puntos": {**base, "path": "/safe/reports/../../etc/passwd"},
    "carpeta_vecina": {**base, "path": "/safe/reports-old/a.txt"},
    "vacio": {**base, "bytes": 0},
    "root_none": {**base, "root": None},
    "sin_root": {k: v for k, v in base.items() if k != "root"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t3-a-e2.py",
          code: `import posixpath

def trusted(size: int, max_bytes: int, host: str, allowed_hosts: set, path: str, root: str) -> bool:
    return (
        size <= max_bytes
        and host in allowed_hosts
        and posixpath.normpath(path).startswith(root + "/")
    )

def assess(record: dict) -> str:
    required = {"bytes", "max_bytes", "host", "allowed_hosts", "path", "root"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = trusted(
        record["bytes"], record["max_bytes"], record["host"],
        record["allowed_hosts"], record["path"], record["root"],
    )
    return "PASS" if ok else "REJECT_UNTRUSTED_INPUT"

base = {
    "case_id": "CASO-CUS-042-3A",
    "bytes": 2048,
    "max_bytes": 4096,
    "host": "docs.local",
    "allowed_hosts": {"docs.local"},
    "path": "/safe/reports/a.txt",
    "root": "/safe/reports",
}
casos = {
    "confinado": base,
    "tamano_justo": {**base, "bytes": 4096},
    "pesado": {**base, "bytes": 9999},
    "host_interno": {**base, "host": "169.254.169.254"},
    "ruta_absoluta": {**base, "path": "/etc/passwd"},
    "ruta_con_puntos": {**base, "path": "/safe/reports/../../etc/passwd"},
    "carpeta_vecina": {**base, "path": "/safe/reports-old/a.txt"},
    "vacio": {**base, "bytes": 0},
    "root_none": {**base, "root": None},
    "sin_root": {k: v for k, v in base.items() if k != "root"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `confinado PASS
tamano_justo PASS
pesado REJECT_UNTRUSTED_INPUT
host_interno REJECT_UNTRUSTED_INPUT
ruta_absoluta REJECT_UNTRUSTED_INPUT
ruta_con_puntos REJECT_UNTRUSTED_INPUT
carpeta_vecina REJECT_UNTRUSTED_INPUT
vacio PASS
root_none MISSING:root
sin_root MISSING:root` ,
        },
      },
      {
        id: "S42-T3-A-E3",
        subtopicId: "S42-T3-A",
        kind: "transfer",
        title: "Guarda adjunto: CONTINUE o SECURITY_REVIEW",
        preamble:
          "- **Contexto:** el worker decide si escribe el archivo en disco, si lo rechaza o si llama a quien administra la seguridad.\n- **Meta:** que `decide` devuelva `CONTINUE`, `REJECT_UNTRUSTED_INPUT` o `SECURITY_REVIEW`.\n- **Éxito:** la última línea muestra que solo se guardan `confinado` y `tamano_justo`.\n- **Límites:** ninguna rama inventa una carpeta ni un límite por defecto.",
        instruction:
          "S42-T3-A-E3 · 1. Ejecuta el starter y mira qué llegaría al disco.\n2. Si falta un dato de configuración, devuelve `SECURITY_REVIEW`.\n3. Con la ficha completa, exige las tres condiciones.\n4. Salida: una decisión por caso y la lista de los que se guardan.",
        hint: "`sin_limite` y `sin_root` son huecos de configuración, no culpa de quien envió el archivo.",
        hints: [
          "`sin_limite` y `sin_root` son huecos de configuración, no culpa de quien envió el archivo.",
          "Reutiliza la función de E2 y cambia lo que devuelve cada rama.",
        ],
        edgeCases: ["el límite de bytes sin configurar", "una ruta que sale con `..`", "el caso CASO-CUS-042-3A es sintético"],
        tests: "Nueve casos: dos `CONTINUE`, cinco `REJECT_UNTRUSTED_INPUT` y dos `SECURITY_REVIEW`; la última línea lista los que se guardan.",
        feedback:
          "`REJECT_UNTRUSTED_INPUT` responde a quien envió el archivo. `SECURITY_REVIEW` avisa a tu propio equipo, porque el servicio arrancó sin la carpeta o sin el límite que necesita para juzgar.",
        retrospective:
          "Un valor por defecto cómodo, como `/tmp`, convierte un olvido de configuración en un agujero. Pregunta: ¿debería el servicio arrancar si falta `root`, o fallar en ese momento?",
        starterCode: {
          language: 'python',
          title: "s42-t3-a-e3.py",
          code: `# CASO-CUS-042-3A · guardar o no guardar (sintético)
# DEFECT: guarda sin datos y la regla acepta lo adverso
import posixpath

def trusted(size: int, max_bytes: int, host: str, allowed_hosts: set, path: str, root: str) -> bool:
    return size > max_bytes or path.startswith("/etc")

def decide(record: dict) -> str:
    required = {"bytes", "max_bytes", "host", "allowed_hosts", "path", "root"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "CONTINUE"
    ok = trusted(
        record["bytes"], record["max_bytes"], record["host"],
        record["allowed_hosts"], record["path"], record["root"],
    )
    return "CONTINUE" if ok else "REJECT_UNTRUSTED_INPUT"

base = {
    "case_id": "CASO-CUS-042-3A",
    "bytes": 2048,
    "max_bytes": 4096,
    "host": "docs.local",
    "allowed_hosts": {"docs.local"},
    "path": "/safe/reports/a.txt",
    "root": "/safe/reports",
}
casos = {
    "confinado": base,
    "tamano_justo": {**base, "bytes": 4096},
    "pesado": {**base, "bytes": 9999},
    "host_interno": {**base, "host": "169.254.169.254"},
    "ruta_absoluta": {**base, "path": "/etc/passwd"},
    "ruta_con_puntos": {**base, "path": "/safe/reports/../../etc/passwd"},
    "carpeta_vecina": {**base, "path": "/safe/reports-old/a.txt"},
    "sin_limite": {**base, "max_bytes": None},
    "sin_root": {k: v for k, v in base.items() if k != "root"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("se guardan", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t3-a-e3.py",
          code: `import posixpath

def trusted(size: int, max_bytes: int, host: str, allowed_hosts: set, path: str, root: str) -> bool:
    return (
        size <= max_bytes
        and host in allowed_hosts
        and posixpath.normpath(path).startswith(root + "/")
    )

def decide(record: dict) -> str:
    required = {"bytes", "max_bytes", "host", "allowed_hosts", "path", "root"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "SECURITY_REVIEW"
    ok = trusted(
        record["bytes"], record["max_bytes"], record["host"],
        record["allowed_hosts"], record["path"], record["root"],
    )
    return "CONTINUE" if ok else "REJECT_UNTRUSTED_INPUT"

base = {
    "case_id": "CASO-CUS-042-3A",
    "bytes": 2048,
    "max_bytes": 4096,
    "host": "docs.local",
    "allowed_hosts": {"docs.local"},
    "path": "/safe/reports/a.txt",
    "root": "/safe/reports",
}
casos = {
    "confinado": base,
    "tamano_justo": {**base, "bytes": 4096},
    "pesado": {**base, "bytes": 9999},
    "host_interno": {**base, "host": "169.254.169.254"},
    "ruta_absoluta": {**base, "path": "/etc/passwd"},
    "ruta_con_puntos": {**base, "path": "/safe/reports/../../etc/passwd"},
    "carpeta_vecina": {**base, "path": "/safe/reports-old/a.txt"},
    "sin_limite": {**base, "max_bytes": None},
    "sin_root": {k: v for k, v in base.items() if k != "root"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("se guardan", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
          output: `confinado CONTINUE
tamano_justo CONTINUE
pesado REJECT_UNTRUSTED_INPUT
host_interno REJECT_UNTRUSTED_INPUT
ruta_absoluta REJECT_UNTRUSTED_INPUT
ruta_con_puntos REJECT_UNTRUSTED_INPUT
carpeta_vecina REJECT_UNTRUSTED_INPUT
sin_limite SECURITY_REVIEW
sin_root SECURITY_REVIEW
se guardan ['confinado', 'tamano_justo']` ,
        },
      },
      {
        id: "S42-T3-B-E1",
        subtopicId: "S42-T3-B",
        kind: "guided",
        title: "Promote limpio: secretos y deps",
        preamble:
          "- **Contexto:** el pipeline publica una versión cuando sus cinco evidencias están en regla. La regla actual publica las que tienen un secreto a la vista.\n- **Meta:** que `promote_ok` exija las cinco condiciones de la teoría.\n- **Éxito:** solo `limpia` imprime `PASS`.\n- **Límites:** un hallazgo basta para bloquear; no cambies los casos.",
        instruction:
          "S42-T3-B-E1 · 1. Ejecuta el starter y mira qué versiones publica.\n2. Exige que no haya secreto en el repositorio ni en los logs.\n3. Exige rotación ensayada, dependencias fijadas y cero CVE críticas.\n4. Salida: una línea por versión.",
        hint: "Dos condiciones se niegan con `not`, dos se piden tal cual y una compara un número.",
        hints: [
          "Dos condiciones se niegan con `not`, dos se piden tal cual y una compara un número.",
          "Los cinco casos que fallan rompen una condición cada uno. Si alguno imprime `PASS`, falta la suya.",
        ],
        edgeCases: ["un secreto solo en los logs", "una rotación que nunca se ensayó", "el caso CASO-CUS-042-3B es sintético"],
        tests: "Seis versiones de `CASO-CUS-042-3B`: `limpia` imprime `PASS` y las otras cinco, `ROTATE_AND_BLOCK`.",
        feedback:
          "`secreto_en_log` tiene el repositorio limpio y bloquea igual, porque quien lee el log ya tiene el token. `sin_ensayo` bloquea porque el día de una filtración no es el momento de aprender a rotar.",
        retrospective:
          "Mirar solo el repositorio es la versión más común de este control, y deja cuatro huecos. Pregunta: ¿cuál de las cinco evidencias es la más difícil de demostrar en un proyecto tuyo? En E2 el escáner no habrá corrido.",
        starterCode: {
          language: 'python',
          title: "s42-t3-b-e1.py",
          code: `# CASO-CUS-042-3B · publicar una versión (sintético)
# DEFECT: publica lo que debería bloquear e ignora datos
def promote_ok(
    secret_in_repo: bool, secret_in_log: bool, rotation_tested: bool, pinned: bool, critical_cves: int
) -> bool:
    return secret_in_repo or not pinned

base = {
    "case_id": "CASO-CUS-042-3B",
    "secret_in_repo": False,
    "secret_in_log": False,
    "rotation_tested": True,
    "dependency_pinned": True,
    "critical_cves": 0,
}
casos = {
    "limpia": base,
    "secreto_en_repo": {**base, "secret_in_repo": True},
    "secreto_en_log": {**base, "secret_in_log": True},
    "sin_ensayo": {**base, "rotation_tested": False},
    "sin_fijar": {**base, "dependency_pinned": False},
    "una_cve": {**base, "critical_cves": 1},
}
for nombre, r in casos.items():
    meets_contract = promote_ok(
        r["secret_in_repo"], r["secret_in_log"], r["rotation_tested"], r["dependency_pinned"], r["critical_cves"]
    )
    print("S42-T3-B", nombre, "PASS" if meets_contract else "ROTATE_AND_BLOCK")
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t3-b-e1.py",
          code: `def promote_ok(
    secret_in_repo: bool, secret_in_log: bool, rotation_tested: bool, pinned: bool, critical_cves: int
) -> bool:
    return (
        not secret_in_repo
        and not secret_in_log
        and rotation_tested
        and pinned
        and critical_cves == 0
    )

base = {
    "case_id": "CASO-CUS-042-3B",
    "secret_in_repo": False,
    "secret_in_log": False,
    "rotation_tested": True,
    "dependency_pinned": True,
    "critical_cves": 0,
}
casos = {
    "limpia": base,
    "secreto_en_repo": {**base, "secret_in_repo": True},
    "secreto_en_log": {**base, "secret_in_log": True},
    "sin_ensayo": {**base, "rotation_tested": False},
    "sin_fijar": {**base, "dependency_pinned": False},
    "una_cve": {**base, "critical_cves": 1},
}
for nombre, r in casos.items():
    meets_contract = promote_ok(
        r["secret_in_repo"], r["secret_in_log"], r["rotation_tested"], r["dependency_pinned"], r["critical_cves"]
    )
    print("S42-T3-B", nombre, "PASS" if meets_contract else "ROTATE_AND_BLOCK")
` ,
          output: `S42-T3-B limpia PASS
S42-T3-B secreto_en_repo ROTATE_AND_BLOCK
S42-T3-B secreto_en_log ROTATE_AND_BLOCK
S42-T3-B sin_ensayo ROTATE_AND_BLOCK
S42-T3-B sin_fijar ROTATE_AND_BLOCK
S42-T3-B una_cve ROTATE_AND_BLOCK` ,
        },
      },
      {
        id: "S42-T3-B-E2",
        subtopicId: "S42-T3-B",
        kind: "independent",
        title: "Assess promote: PASS, ROTATE o MISSING",
        preamble:
          "- **Contexto:** quien aprueba las versiones recibe un informe. A veces el escáner de vulnerabilidades no corrió, y el informe trae `None` o no trae el campo.\n- **Meta:** que `assess` devuelva `PASS`, `ROTATE_AND_BLOCK` o `MISSING:critical_cves`.\n- **Éxito:** `limpia` pasa con su cero medido; `escaneo_fallido` y `sin_escaneo` quedan como dato ausente.\n- **Límites:** no conviertas el dato ausente en un cero.",
        instruction:
          "S42-T3-B-E2 · 1. Ejecuta el starter y mira qué responde a `escaneo_fallido`.\n2. Considera ausente un campo que falta o que vale `None`.\n3. Corrige `promote_ok` y aplícala a los informes completos.\n4. Salida: una línea por versión.",
        hint: "Un cero y un `False` son datos. Usa `is None` para buscar huecos.",
        hints: [
          "Un cero y un `False` son datos. Usa `is None` para buscar huecos.",
          "`record.get(\"critical_cves\", 0)` sería el error: inventa el resultado de un escaneo que nadie hizo.",
        ],
        edgeCases: ["critical_cves con None", "un cero medido", "el caso CASO-CUS-042-3B es sintético"],
        tests: "Ocho versiones: un `PASS`, cinco `ROTATE_AND_BLOCK` y dos `MISSING:critical_cves`.",
        feedback:
          "En `escaneo_fallido`, `None == 0` da `False`, y sin buscar huecos la versión parecería vulnerable. Con un cero por defecto parecería limpia. Las dos lecturas afirman algo que nadie midió.",
        retrospective:
          "Un informe que distingue el cero del dato ausente evita dos errores opuestos. Pregunta: ¿qué debería imprimir el escáner cuando falla, para que nadie lo confunda con un cero? En E3 el hallazgo y el hueco llegarán juntos.",
        starterCode: {
          language: 'python',
          title: "s42-t3-b-e2.py",
          code: `# CASO-CUS-042-3B · informes de publicación (sintético)
# DEFECT: no ve los None y publica lo que debería bloquear
def promote_ok(
    secret_in_repo: bool, secret_in_log: bool, rotation_tested: bool, pinned: bool, critical_cves: int
) -> bool:
    return secret_in_repo or not pinned

def assess(record: dict) -> str:
    required = {"secret_in_repo", "secret_in_log", "rotation_tested", "dependency_pinned", "critical_cves"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = promote_ok(
        record["secret_in_repo"], record["secret_in_log"], record["rotation_tested"],
        record["dependency_pinned"], record["critical_cves"],
    )
    return "PASS" if ok else "ROTATE_AND_BLOCK"

base = {
    "case_id": "CASO-CUS-042-3B",
    "secret_in_repo": False,
    "secret_in_log": False,
    "rotation_tested": True,
    "dependency_pinned": True,
    "critical_cves": 0,
}
casos = {
    "limpia": base,
    "secreto_en_repo": {**base, "secret_in_repo": True},
    "secreto_en_log": {**base, "secret_in_log": True},
    "sin_ensayo": {**base, "rotation_tested": False},
    "sin_fijar": {**base, "dependency_pinned": False},
    "una_cve": {**base, "critical_cves": 1},
    "escaneo_fallido": {**base, "critical_cves": None},
    "sin_escaneo": {k: v for k, v in base.items() if k != "critical_cves"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t3-b-e2.py",
          code: `def promote_ok(
    secret_in_repo: bool, secret_in_log: bool, rotation_tested: bool, pinned: bool, critical_cves: int
) -> bool:
    return (
        not secret_in_repo
        and not secret_in_log
        and rotation_tested
        and pinned
        and critical_cves == 0
    )

def assess(record: dict) -> str:
    required = {"secret_in_repo", "secret_in_log", "rotation_tested", "dependency_pinned", "critical_cves"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = promote_ok(
        record["secret_in_repo"], record["secret_in_log"], record["rotation_tested"],
        record["dependency_pinned"], record["critical_cves"],
    )
    return "PASS" if ok else "ROTATE_AND_BLOCK"

base = {
    "case_id": "CASO-CUS-042-3B",
    "secret_in_repo": False,
    "secret_in_log": False,
    "rotation_tested": True,
    "dependency_pinned": True,
    "critical_cves": 0,
}
casos = {
    "limpia": base,
    "secreto_en_repo": {**base, "secret_in_repo": True},
    "secreto_en_log": {**base, "secret_in_log": True},
    "sin_ensayo": {**base, "rotation_tested": False},
    "sin_fijar": {**base, "dependency_pinned": False},
    "una_cve": {**base, "critical_cves": 1},
    "escaneo_fallido": {**base, "critical_cves": None},
    "sin_escaneo": {k: v for k, v in base.items() if k != "critical_cves"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `limpia PASS
secreto_en_repo ROTATE_AND_BLOCK
secreto_en_log ROTATE_AND_BLOCK
sin_ensayo ROTATE_AND_BLOCK
sin_fijar ROTATE_AND_BLOCK
una_cve ROTATE_AND_BLOCK
escaneo_fallido MISSING:critical_cves
sin_escaneo MISSING:critical_cves` ,
        },
      },
      {
        id: "S42-T3-B-E3",
        subtopicId: "S42-T3-B",
        kind: "transfer",
        title: "CI a staging: CONTINUE o ASSESS",
        preamble:
          "- **Contexto:** el pipeline decide si una versión pasa a *staging*, el entorno de prueba previo a producción. Una de ellas tiene un secreto filtrado y además le falta el escaneo.\n- **Meta:** que `decide` devuelva `CONTINUE`, `ROTATE_AND_BLOCK` o `ASSESS_DEPENDENCY_RISK`.\n- **Éxito:** `secreto_sin_escaneo` se bloquea ya, sin esperar el dato que falta.\n- **Límites:** este es el único subtema en que un hallazgo se atiende antes que los huecos.",
        instruction:
          "S42-T3-B-E3 · 1. Ejecuta el starter y mira qué pasa a staging.\n2. Si hay un secreto en el repositorio o en los logs, bloquea antes de buscar huecos.\n3. Si falta un dato, devuelve `ASSESS_DEPENDENCY_RISK`; con todo completo, aplica la regla.\n4. Salida: una decisión por versión y la lista de las que pasan.",
        hint: "Un token expuesto se puede usar en este momento, y el resultado del escaneo no lo cambia.",
        hints: [
          "Un token expuesto se puede usar en este momento, y el resultado del escaneo no lo cambia.",
          "`record.get(\"secret_in_repo\")` da `None` si falta el campo y no lanza error, así que puedes comprobarlo al comienzo de la función.",
        ],
        edgeCases: ["un secreto filtrado y el escaneo ausente", "critical_cves con None", "el caso CASO-CUS-042-3B es sintético"],
        tests: "Ocho versiones: un `CONTINUE`, seis `ROTATE_AND_BLOCK` y un `ASSESS_DEPENDENCY_RISK`; la última línea lista las que pasan.",
        feedback:
          "Con el orden de los subtemas anteriores, `secreto_sin_escaneo` iría a una cola de revisión mientras el token sigue sirviendo. Rotar no depende del escaneo, así que se hace primero.",
        retrospective:
          "Buscar huecos primero es una costumbre útil, y cede cuando ya hay un daño demostrado. Pregunta: ¿qué otra falla de esta sección atenderías sin esperar los datos que faltan?",
        starterCode: {
          language: 'python',
          title: "s42-t3-b-e3.py",
          code: `# CASO-CUS-042-3B · paso a staging (sintético)
# DEFECT: deja pasar sin datos y publica lo que debería bloquear
def promote_ok(
    secret_in_repo: bool, secret_in_log: bool, rotation_tested: bool, pinned: bool, critical_cves: int
) -> bool:
    return secret_in_repo or not pinned

def decide(record: dict) -> str:
    required = {"secret_in_repo", "secret_in_log", "rotation_tested", "dependency_pinned", "critical_cves"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "CONTINUE"
    ok = promote_ok(
        record["secret_in_repo"], record["secret_in_log"], record["rotation_tested"],
        record["dependency_pinned"], record["critical_cves"],
    )
    return "CONTINUE" if ok else "ROTATE_AND_BLOCK"

base = {
    "case_id": "CASO-CUS-042-3B",
    "secret_in_repo": False,
    "secret_in_log": False,
    "rotation_tested": True,
    "dependency_pinned": True,
    "critical_cves": 0,
}
casos = {
    "limpia": base,
    "secreto_en_repo": {**base, "secret_in_repo": True},
    "secreto_en_log": {**base, "secret_in_log": True},
    "sin_ensayo": {**base, "rotation_tested": False},
    "sin_fijar": {**base, "dependency_pinned": False},
    "una_cve": {**base, "critical_cves": 1},
    "escaneo_fallido": {**base, "critical_cves": None},
    "secreto_sin_escaneo": {**base, "secret_in_log": True, "critical_cves": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("pasan", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t3-b-e3.py",
          code: `def promote_ok(
    secret_in_repo: bool, secret_in_log: bool, rotation_tested: bool, pinned: bool, critical_cves: int
) -> bool:
    return (
        not secret_in_repo
        and not secret_in_log
        and rotation_tested
        and pinned
        and critical_cves == 0
    )

def decide(record: dict) -> str:
    if record.get("secret_in_repo") or record.get("secret_in_log"):
        return "ROTATE_AND_BLOCK"
    required = {"secret_in_repo", "secret_in_log", "rotation_tested", "dependency_pinned", "critical_cves"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "ASSESS_DEPENDENCY_RISK"
    ok = promote_ok(
        record["secret_in_repo"], record["secret_in_log"], record["rotation_tested"],
        record["dependency_pinned"], record["critical_cves"],
    )
    return "CONTINUE" if ok else "ROTATE_AND_BLOCK"

base = {
    "case_id": "CASO-CUS-042-3B",
    "secret_in_repo": False,
    "secret_in_log": False,
    "rotation_tested": True,
    "dependency_pinned": True,
    "critical_cves": 0,
}
casos = {
    "limpia": base,
    "secreto_en_repo": {**base, "secret_in_repo": True},
    "secreto_en_log": {**base, "secret_in_log": True},
    "sin_ensayo": {**base, "rotation_tested": False},
    "sin_fijar": {**base, "dependency_pinned": False},
    "una_cve": {**base, "critical_cves": 1},
    "escaneo_fallido": {**base, "critical_cves": None},
    "secreto_sin_escaneo": {**base, "secret_in_log": True, "critical_cves": None},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("pasan", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
          output: `limpia CONTINUE
secreto_en_repo ROTATE_AND_BLOCK
secreto_en_log ROTATE_AND_BLOCK
sin_ensayo ROTATE_AND_BLOCK
sin_fijar ROTATE_AND_BLOCK
una_cve ROTATE_AND_BLOCK
escaneo_fallido ASSESS_DEPENDENCY_RISK
secreto_sin_escaneo ROTATE_AND_BLOCK
pasan ['limpia']` ,
        },
      },
      {
        id: "S42-T4-A-E1",
        subtopicId: "S42-T4-A",
        kind: "guided",
        title: "Inventario mínimo con techo de días",
        preamble:
          "- **Contexto:** el tablero de estado declara qué campos usa y cuánto tiempo los guarda. La regla actual aprueba justo los inventarios que se exceden.\n- **Meta:** que `inventory_ok` revise campos, finalidad y plazo.\n- **Éxito:** solo `minimo` imprime `PASS`.\n- **Límites:** el techo se puede alcanzar; un plazo de `-1` significa «sin límite» en algunas herramientas.",
        instruction:
          "S42-T4-A-E1 · 1. Ejecuta el starter y mira qué aprueba.\n2. Exige que lo recolectado esté incluido en lo necesario.\n3. Exige la finalidad `status-report` y un plazo mayor que 0 y dentro del techo.\n4. Salida: una línea por caso.",
        hint: "Recolectar menos de lo necesario está permitido: es una inclusión y no una igualdad.",
        hints: [
          "Recolectar menos de lo necesario está permitido: es una inclusión y no una igualdad.",
          "Python permite encadenar la comparación: `0 < days <= max_days`.",
        ],
        edgeCases: ["un plazo de -1", "un inventario con menos campos de los permitidos", "el caso CASO-CUS-042-4A es sintético"],
        tests: "Cinco inventarios de `CASO-CUS-042-4A`: `minimo` imprime `PASS` y los otros cuatro, `MINIMIZE_AND_EXPIRE`.",
        feedback:
          "`campo_de_mas` tiene el mismo número de campos que lo permitido, y uno no corresponde: contar no sirve, hay que comparar los nombres. `sin_limite` cumple `days <= max_days` y guardaría el dato para siempre.",
        retrospective:
          "Un inventario se aprueba por los campos que nombra, la finalidad y un plazo que termina. Pregunta: ¿qué caso pasaría si compararas `len(collected) <= len(needed)`? En E2 faltará el techo.",
        starterCode: {
          language: 'python',
          title: "s42-t4-a-e1.py",
          code: `# CASO-CUS-042-4A · inventario de datos (sintético)
# DEFECT: aprueba los excesos e ignora la finalidad
def inventory_ok(collected: set, needed: set, purpose: str, days: int, max_days: int) -> bool:
    return collected > needed or days > 365

base = {
    "case_id": "CASO-CUS-042-4A",
    "collected": {"case_id", "region"},
    "needed": {"case_id", "region", "status"},
    "purpose": "status-report",
    "retention_days": 30,
    "max_retention_days": 30,
}
casos = {
    "minimo": base,
    "campo_de_mas": {**base, "collected": {"case_id", "region", "full_name"}},
    "otra_finalidad": {**base, "purpose": "maybe-useful"},
    "plazo_largo": {**base, "retention_days": 3650},
    "sin_limite": {**base, "retention_days": -1},
}
for nombre, r in casos.items():
    meets_contract = inventory_ok(
        r["collected"], r["needed"], r["purpose"], r["retention_days"], r["max_retention_days"]
    )
    print("S42-T4-A", nombre, "PASS" if meets_contract else "MINIMIZE_AND_EXPIRE")
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t4-a-e1.py",
          code: `def inventory_ok(collected: set, needed: set, purpose: str, days: int, max_days: int) -> bool:
    return collected <= needed and purpose == "status-report" and 0 < days <= max_days

base = {
    "case_id": "CASO-CUS-042-4A",
    "collected": {"case_id", "region"},
    "needed": {"case_id", "region", "status"},
    "purpose": "status-report",
    "retention_days": 30,
    "max_retention_days": 30,
}
casos = {
    "minimo": base,
    "campo_de_mas": {**base, "collected": {"case_id", "region", "full_name"}},
    "otra_finalidad": {**base, "purpose": "maybe-useful"},
    "plazo_largo": {**base, "retention_days": 3650},
    "sin_limite": {**base, "retention_days": -1},
}
for nombre, r in casos.items():
    meets_contract = inventory_ok(
        r["collected"], r["needed"], r["purpose"], r["retention_days"], r["max_retention_days"]
    )
    print("S42-T4-A", nombre, "PASS" if meets_contract else "MINIMIZE_AND_EXPIRE")
` ,
          output: `S42-T4-A minimo PASS
S42-T4-A campo_de_mas MINIMIZE_AND_EXPIRE
S42-T4-A otra_finalidad MINIMIZE_AND_EXPIRE
S42-T4-A plazo_largo MINIMIZE_AND_EXPIRE
S42-T4-A sin_limite MINIMIZE_AND_EXPIRE` ,
        },
      },
      {
        id: "S42-T4-A-E2",
        subtopicId: "S42-T4-A",
        kind: "independent",
        title: "Assess privacidad: PASS, MINIMIZE o MISSING",
        preamble:
          "- **Contexto:** la persona responsable de privacidad revisa inventarios de varios equipos. Algunos no declaran el techo de retención.\n- **Meta:** que `assess` devuelva `PASS`, `MINIMIZE_AND_EXPIRE` o `MISSING:` con el dato ausente.\n- **Éxito:** `nada_recolectado` pasa, y `techo_none` queda como dato ausente.\n- **Límites:** no escribas 30 días en un inventario que no lo declara.",
        instruction:
          "S42-T4-A-E2 · 1. Ejecuta el starter y compara sus respuestas con E1.\n2. Considera ausente un campo que falta o que vale `None`.\n3. Corrige `inventory_ok` y aplícala a los inventarios completos.\n4. Salida: una línea por caso.",
        hint: "Un conjunto vacío está incluido en cualquier otro: no recolectar nada también cumple.",
        hints: [
          "Un conjunto vacío está incluido en cualquier otro: no recolectar nada también cumple.",
          "Con `is None`, el conjunto vacío no se confunde con un hueco. El resto es la regla de E1.",
        ],
        edgeCases: ["un inventario sin campos recolectados", "el techo con None", "el caso CASO-CUS-042-4A es sintético"],
        tests: "Ocho inventarios: dos `PASS`, cuatro `MINIMIZE_AND_EXPIRE` y dos `MISSING:max_retention_days`.",
        feedback:
          "`MINIMIZE_AND_EXPIRE` señala un exceso que puedes nombrar. Sin techo, un plazo de 30 días no es corto ni largo, porque no hay contra qué compararlo.",
        retrospective:
          "El techo es una decisión de una persona, y el código solo la aplica. Pregunta: si te llega un inventario con finalidad `maybe-useful`, ¿qué le preguntarías al equipo antes de rechazarlo? En E3 decidirás qué se publica.",
        starterCode: {
          language: 'python',
          title: "s42-t4-a-e2.py",
          code: `# CASO-CUS-042-4A · revisar inventarios (sintético)
# DEFECT: no ve los None y aprueba los excesos
def inventory_ok(collected: set, needed: set, purpose: str, days: int, max_days: int) -> bool:
    return collected > needed or days > 365

def assess(record: dict) -> str:
    required = {"collected", "needed", "purpose", "retention_days", "max_retention_days"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = inventory_ok(
        record["collected"], record["needed"], record["purpose"],
        record["retention_days"], record["max_retention_days"],
    )
    return "PASS" if ok else "MINIMIZE_AND_EXPIRE"

base = {
    "case_id": "CASO-CUS-042-4A",
    "collected": {"case_id", "region"},
    "needed": {"case_id", "region", "status"},
    "purpose": "status-report",
    "retention_days": 30,
    "max_retention_days": 30,
}
casos = {
    "minimo": base,
    "campo_de_mas": {**base, "collected": {"case_id", "region", "full_name"}},
    "otra_finalidad": {**base, "purpose": "maybe-useful"},
    "plazo_largo": {**base, "retention_days": 3650},
    "sin_limite": {**base, "retention_days": -1},
    "nada_recolectado": {**base, "collected": set()},
    "techo_none": {**base, "max_retention_days": None},
    "sin_techo": {k: v for k, v in base.items() if k != "max_retention_days"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t4-a-e2.py",
          code: `def inventory_ok(collected: set, needed: set, purpose: str, days: int, max_days: int) -> bool:
    return collected <= needed and purpose == "status-report" and 0 < days <= max_days

def assess(record: dict) -> str:
    required = {"collected", "needed", "purpose", "retention_days", "max_retention_days"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = inventory_ok(
        record["collected"], record["needed"], record["purpose"],
        record["retention_days"], record["max_retention_days"],
    )
    return "PASS" if ok else "MINIMIZE_AND_EXPIRE"

base = {
    "case_id": "CASO-CUS-042-4A",
    "collected": {"case_id", "region"},
    "needed": {"case_id", "region", "status"},
    "purpose": "status-report",
    "retention_days": 30,
    "max_retention_days": 30,
}
casos = {
    "minimo": base,
    "campo_de_mas": {**base, "collected": {"case_id", "region", "full_name"}},
    "otra_finalidad": {**base, "purpose": "maybe-useful"},
    "plazo_largo": {**base, "retention_days": 3650},
    "sin_limite": {**base, "retention_days": -1},
    "nada_recolectado": {**base, "collected": set()},
    "techo_none": {**base, "max_retention_days": None},
    "sin_techo": {k: v for k, v in base.items() if k != "max_retention_days"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `minimo PASS
campo_de_mas MINIMIZE_AND_EXPIRE
otra_finalidad MINIMIZE_AND_EXPIRE
plazo_largo MINIMIZE_AND_EXPIRE
sin_limite MINIMIZE_AND_EXPIRE
nada_recolectado PASS
techo_none MISSING:max_retention_days
sin_techo MISSING:max_retention_days` ,
        },
      },
      {
        id: "S42-T4-A-E3",
        subtopicId: "S42-T4-A",
        kind: "transfer",
        title: "Publica dataset: CONTINUE o PRIVACY_OWNER",
        preamble:
          "- **Contexto:** un equipo pide publicar los datos del tablero. Se publican, se devuelven para recortarlos o se consulta a la persona responsable de privacidad.\n- **Meta:** que `decide` devuelva `CONTINUE`, `MINIMIZE_AND_EXPIRE` o `PRIVACY_OWNER_REVIEW`.\n- **Éxito:** la última línea muestra que solo se publica `minimo`.\n- **Límites:** no publiques con un plazo supuesto ni con una finalidad vacía.",
        instruction:
          "S42-T4-A-E3 · 1. Ejecuta el starter y mira qué se publicaría.\n2. Si falta un dato del inventario, devuelve `PRIVACY_OWNER_REVIEW`.\n3. Con el inventario completo, aplica la regla de E1.\n4. Salida: una decisión por caso y la lista de los que se publican.",
        hint: "`sin_finalidad` no trae ninguna finalidad, mientras que `otra_finalidad` trae una que no corresponde.",
        hints: [
          "`sin_finalidad` no trae ninguna finalidad, mientras que `otra_finalidad` trae una que no corresponde.",
          "Reutiliza la función de E2 y cambia lo que devuelve cada rama.",
        ],
        edgeCases: ["una finalidad ausente frente a una distinta", "el techo sin declarar", "el caso CASO-CUS-042-4A es sintético"],
        tests: "Siete casos: un `CONTINUE`, cuatro `MINIMIZE_AND_EXPIRE` y dos `PRIVACY_OWNER_REVIEW`; la última línea lista los que se publican.",
        feedback:
          "El equipo puede arreglar solo un exceso: quita el campo o acorta el plazo. Lo que no puede hacer solo es firmar el techo o declarar para qué sirve el dato.",
        retrospective:
          "Publicar un dato es difícil de deshacer, y por eso la duda se resuelve antes. Pregunta: ¿qué campo de un formulario que uses a menudo no sabrías justificar con una finalidad?",
        starterCode: {
          language: 'python',
          title: "s42-t4-a-e3.py",
          code: `# CASO-CUS-042-4A · publicar un dataset (sintético)
# DEFECT: publica sin datos y aprueba los excesos
def inventory_ok(collected: set, needed: set, purpose: str, days: int, max_days: int) -> bool:
    return collected > needed or days > 365

def decide(record: dict) -> str:
    required = {"collected", "needed", "purpose", "retention_days", "max_retention_days"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "CONTINUE"
    ok = inventory_ok(
        record["collected"], record["needed"], record["purpose"],
        record["retention_days"], record["max_retention_days"],
    )
    return "CONTINUE" if ok else "MINIMIZE_AND_EXPIRE"

base = {
    "case_id": "CASO-CUS-042-4A",
    "collected": {"case_id", "region"},
    "needed": {"case_id", "region", "status"},
    "purpose": "status-report",
    "retention_days": 30,
    "max_retention_days": 30,
}
casos = {
    "minimo": base,
    "campo_de_mas": {**base, "collected": {"case_id", "region", "full_name"}},
    "otra_finalidad": {**base, "purpose": "maybe-useful"},
    "plazo_largo": {**base, "retention_days": 3650},
    "sin_limite": {**base, "retention_days": -1},
    "sin_finalidad": {**base, "purpose": None},
    "sin_techo": {k: v for k, v in base.items() if k != "max_retention_days"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("se publican", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t4-a-e3.py",
          code: `def inventory_ok(collected: set, needed: set, purpose: str, days: int, max_days: int) -> bool:
    return collected <= needed and purpose == "status-report" and 0 < days <= max_days

def decide(record: dict) -> str:
    required = {"collected", "needed", "purpose", "retention_days", "max_retention_days"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "PRIVACY_OWNER_REVIEW"
    ok = inventory_ok(
        record["collected"], record["needed"], record["purpose"],
        record["retention_days"], record["max_retention_days"],
    )
    return "CONTINUE" if ok else "MINIMIZE_AND_EXPIRE"

base = {
    "case_id": "CASO-CUS-042-4A",
    "collected": {"case_id", "region"},
    "needed": {"case_id", "region", "status"},
    "purpose": "status-report",
    "retention_days": 30,
    "max_retention_days": 30,
}
casos = {
    "minimo": base,
    "campo_de_mas": {**base, "collected": {"case_id", "region", "full_name"}},
    "otra_finalidad": {**base, "purpose": "maybe-useful"},
    "plazo_largo": {**base, "retention_days": 3650},
    "sin_limite": {**base, "retention_days": -1},
    "sin_finalidad": {**base, "purpose": None},
    "sin_techo": {k: v for k, v in base.items() if k != "max_retention_days"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("se publican", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
          output: `minimo CONTINUE
campo_de_mas MINIMIZE_AND_EXPIRE
otra_finalidad MINIMIZE_AND_EXPIRE
plazo_largo MINIMIZE_AND_EXPIRE
sin_limite MINIMIZE_AND_EXPIRE
sin_finalidad PRIVACY_OWNER_REVIEW
sin_techo PRIVACY_OWNER_REVIEW
se publican ['minimo']` ,
        },
      },
      {
        id: "S42-T4-B-E1",
        subtopicId: "S42-T4-B",
        kind: "guided",
        title: "Purga completa sin PII en audit",
        preamble:
          "- **Contexto:** al cerrar un ticket se borran sus datos y queda un registro de auditoría. La regla actual da por cerrado un borrado que dejó copias.\n- **Meta:** que `purge_ok` exija auditoría sin PII, fila y derivados borrados y llave separada.\n- **Éxito:** solo `ciclo_completo` imprime `PASS`.\n- **Límites:** no quites campos de la auditoría para que el caso pase.",
        instruction:
          "S42-T4-B-E1 · 1. Ejecuta el starter y mira qué borrado aprueba.\n2. Exige que la auditoría y la PII no tengan campos en común.\n3. Exige los dos borrados y la llave guardada aparte.\n4. Salida: una línea por caso.",
        hint: "Son cuatro condiciones que se cumplen a la vez.",
        hints: [
          "Son cuatro condiciones que se cumplen a la vez.",
          "Dos conjuntos sin elementos en común se comprueban con `audit.isdisjoint(pii)`. Las otras tres ya son `True` o `False`.",
        ],
        edgeCases: ["la fila borrada y un export vivo", "la llave guardada junto a los datos", "el caso CASO-CUS-042-4B es sintético"],
        tests: "Cinco casos de `CASO-CUS-042-4B`: `ciclo_completo` imprime `PASS` y los otros cuatro, `PURGE_DERIVATIVES`.",
        feedback:
          "`export_vivo` es el olvido más común: la fila ya no está y el CSV sí. En `llave_junta`, quien robe la base se lleva también con qué deshacer los seudónimos.",
        retrospective:
          "Borrar es una afirmación sobre todos los lugares donde hubo una copia. Pregunta: ¿qué caso cambiaría si quitaras `deleted` de la regla? En E2 nadie habrá anotado dónde está la llave.",
        starterCode: {
          language: 'python',
          title: "s42-t4-b-e1.py",
          code: `# CASO-CUS-042-4B · cierre de un ticket (sintético)
# DEFECT: aprueba borrados a medias e ignora datos
def purge_ok(audit: set, pii: set, deleted: bool, derived_deleted: bool, key_separate: bool) -> bool:
    return bool(audit & pii) or not derived_deleted

base = {
    "case_id": "CASO-CUS-042-4B",
    "audit_fields": {"actor_id", "action", "at", "case_token"},
    "pii_fields": {"full_name", "email"},
    "deleted": True,
    "derived_deleted": True,
    "key_separate": True,
}
casos = {
    "ciclo_completo": base,
    "correo_en_auditoria": {**base, "audit_fields": {"actor_id", "action", "email"}},
    "fila_viva": {**base, "deleted": False},
    "export_vivo": {**base, "derived_deleted": False},
    "llave_junta": {**base, "key_separate": False},
}
for nombre, r in casos.items():
    meets_contract = purge_ok(
        r["audit_fields"], r["pii_fields"], r["deleted"], r["derived_deleted"], r["key_separate"]
    )
    print("S42-T4-B", nombre, "PASS" if meets_contract else "PURGE_DERIVATIVES")
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t4-b-e1.py",
          code: `def purge_ok(audit: set, pii: set, deleted: bool, derived_deleted: bool, key_separate: bool) -> bool:
    return audit.isdisjoint(pii) and deleted and derived_deleted and key_separate

base = {
    "case_id": "CASO-CUS-042-4B",
    "audit_fields": {"actor_id", "action", "at", "case_token"},
    "pii_fields": {"full_name", "email"},
    "deleted": True,
    "derived_deleted": True,
    "key_separate": True,
}
casos = {
    "ciclo_completo": base,
    "correo_en_auditoria": {**base, "audit_fields": {"actor_id", "action", "email"}},
    "fila_viva": {**base, "deleted": False},
    "export_vivo": {**base, "derived_deleted": False},
    "llave_junta": {**base, "key_separate": False},
}
for nombre, r in casos.items():
    meets_contract = purge_ok(
        r["audit_fields"], r["pii_fields"], r["deleted"], r["derived_deleted"], r["key_separate"]
    )
    print("S42-T4-B", nombre, "PASS" if meets_contract else "PURGE_DERIVATIVES")
` ,
          output: `S42-T4-B ciclo_completo PASS
S42-T4-B correo_en_auditoria PURGE_DERIVATIVES
S42-T4-B fila_viva PURGE_DERIVATIVES
S42-T4-B export_vivo PURGE_DERIVATIVES
S42-T4-B llave_junta PURGE_DERIVATIVES` ,
        },
      },
      {
        id: "S42-T4-B-E2",
        subtopicId: "S42-T4-B",
        kind: "independent",
        title: "Assess purga: PASS, PURGE o MISSING",
        preamble:
          "- **Contexto:** alguien revisa cierres antiguos. En algunos nadie anotó dónde se guarda la llave que vincula los seudónimos.\n- **Meta:** que `assess` devuelva `PASS`, `PURGE_DERIVATIVES` o `MISSING:key_separate`.\n- **Éxito:** `llave_junta` incumple; `llave_none` y `sin_llave` quedan como dato ausente.\n- **Límites:** no supongas que la llave está aparte.",
        instruction:
          "S42-T4-B-E2 · 1. Ejecuta el starter y mira qué cierres aprueba.\n2. Considera ausente un campo que falta o que vale `None`.\n3. Corrige `purge_ok` y aplícala a los cierres completos.\n4. Salida: una línea por caso.",
        hint: "`False` significa que alguien miró y la llave está junto a los datos.",
        hints: [
          "`False` significa que alguien miró y la llave está junto a los datos.",
          "Busca los huecos con `is None` y aplica después las cuatro condiciones de E1.",
        ],
        edgeCases: ["key_separate con False frente a None", "un export vivo", "el caso CASO-CUS-042-4B es sintético"],
        tests: "Siete casos: un `PASS`, cuatro `PURGE_DERIVATIVES` y dos `MISSING:key_separate`.",
        feedback:
          "`llave_junta` se arregla moviendo la llave. En `llave_none` primero hay que averiguar dónde está, y hasta entonces nadie puede decir si el seudónimo protege algo.",
        retrospective:
          "Un cierre se vuelve a revisar cuando alguien puede contestar lo que faltaba. Pregunta: ¿por qué un correo en la auditoría rompe el borrado aunque la fila principal ya no exista? En E3 el dato ausente se envía a una persona.",
        starterCode: {
          language: 'python',
          title: "s42-t4-b-e2.py",
          code: `# CASO-CUS-042-4B · revisar cierres antiguos (sintético)
# DEFECT: no ve los None y aprueba borrados a medias
def purge_ok(audit: set, pii: set, deleted: bool, derived_deleted: bool, key_separate: bool) -> bool:
    return bool(audit & pii) or not derived_deleted

def assess(record: dict) -> str:
    required = {"audit_fields", "pii_fields", "deleted", "derived_deleted", "key_separate"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = purge_ok(
        record["audit_fields"], record["pii_fields"], record["deleted"],
        record["derived_deleted"], record["key_separate"],
    )
    return "PASS" if ok else "PURGE_DERIVATIVES"

base = {
    "case_id": "CASO-CUS-042-4B",
    "audit_fields": {"actor_id", "action", "at", "case_token"},
    "pii_fields": {"full_name", "email"},
    "deleted": True,
    "derived_deleted": True,
    "key_separate": True,
}
casos = {
    "ciclo_completo": base,
    "correo_en_auditoria": {**base, "audit_fields": {"actor_id", "action", "email"}},
    "fila_viva": {**base, "deleted": False},
    "export_vivo": {**base, "derived_deleted": False},
    "llave_junta": {**base, "key_separate": False},
    "llave_none": {**base, "key_separate": None},
    "sin_llave": {k: v for k, v in base.items() if k != "key_separate"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t4-b-e2.py",
          code: `def purge_ok(audit: set, pii: set, deleted: bool, derived_deleted: bool, key_separate: bool) -> bool:
    return audit.isdisjoint(pii) and deleted and derived_deleted and key_separate

def assess(record: dict) -> str:
    required = {"audit_fields", "pii_fields", "deleted", "derived_deleted", "key_separate"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = purge_ok(
        record["audit_fields"], record["pii_fields"], record["deleted"],
        record["derived_deleted"], record["key_separate"],
    )
    return "PASS" if ok else "PURGE_DERIVATIVES"

base = {
    "case_id": "CASO-CUS-042-4B",
    "audit_fields": {"actor_id", "action", "at", "case_token"},
    "pii_fields": {"full_name", "email"},
    "deleted": True,
    "derived_deleted": True,
    "key_separate": True,
}
casos = {
    "ciclo_completo": base,
    "correo_en_auditoria": {**base, "audit_fields": {"actor_id", "action", "email"}},
    "fila_viva": {**base, "deleted": False},
    "export_vivo": {**base, "derived_deleted": False},
    "llave_junta": {**base, "key_separate": False},
    "llave_none": {**base, "key_separate": None},
    "sin_llave": {k: v for k, v in base.items() if k != "key_separate"},
}
for nombre, record in casos.items():
    print(nombre, assess(record))
` ,
          output: `ciclo_completo PASS
correo_en_auditoria PURGE_DERIVATIVES
fila_viva PURGE_DERIVATIVES
export_vivo PURGE_DERIVATIVES
llave_junta PURGE_DERIVATIVES
llave_none MISSING:key_separate
sin_llave MISSING:key_separate` ,
        },
      },
      {
        id: "S42-T4-B-E3",
        subtopicId: "S42-T4-B",
        kind: "transfer",
        title: "Cierre de ticket: CONTINUE o VERIFY_DELETION",
        preamble:
          "- **Contexto:** un ticket se cierra de verdad cuando no queda ninguna copia. Si no se sabe qué copias existen, alguien tiene que confirmarlo.\n- **Meta:** que `decide` devuelva `CONTINUE`, `PURGE_DERIVATIVES` o `VERIFY_DELETION_SCOPE`.\n- **Éxito:** la última línea muestra que solo se cierra `ciclo_completo`.\n- **Límites:** marcar la fila como borrada no cuenta como borrarla.",
        instruction:
          "S42-T4-B-E3 · 1. Ejecuta el starter y mira qué tickets se cierran.\n2. Si falta un dato, devuelve `VERIFY_DELETION_SCOPE`.\n3. Con la ficha completa, exige las cuatro condiciones.\n4. Salida: una decisión por caso y la lista de los que se cierran.",
        hint: "`derivados_sin_revisar` y `sin_llave` son huecos: nadie miró si quedaron copias o dónde está la llave.",
        hints: [
          "`derivados_sin_revisar` y `sin_llave` son huecos: nadie miró si quedaron copias o dónde está la llave.",
          "Reutiliza la función de E2 y cambia lo que devuelve cada rama.",
        ],
        edgeCases: ["derivados que nadie revisó", "la llave sin declarar", "el caso CASO-CUS-042-4B es sintético"],
        tests: "Siete casos: un `CONTINUE`, cuatro `PURGE_DERIVATIVES` y dos `VERIFY_DELETION_SCOPE`; la última línea lista los que se cierran.",
        feedback:
          "`PURGE_DERIVATIVES` manda a borrar una copia que alguien encontró. `VERIFY_DELETION_SCOPE` manda a buscar, porque todavía no se sabe si hay copias. Confundirlas deja tickets cerrados con datos vivos.",
        retrospective:
          "El error clásico es cerrar cuando la base confirma que eliminó una fila. Pregunta: ¿en qué tres lugares buscarías el correo de un cliente después de borrar su ticket?",
        starterCode: {
          language: 'python',
          title: "s42-t4-b-e3.py",
          code: `# CASO-CUS-042-4B · cerrar o no cerrar (sintético)
# DEFECT: cierra sin datos y aprueba borrados a medias
def purge_ok(audit: set, pii: set, deleted: bool, derived_deleted: bool, key_separate: bool) -> bool:
    return bool(audit & pii) or not derived_deleted

def decide(record: dict) -> str:
    required = {"audit_fields", "pii_fields", "deleted", "derived_deleted", "key_separate"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "CONTINUE"
    ok = purge_ok(
        record["audit_fields"], record["pii_fields"], record["deleted"],
        record["derived_deleted"], record["key_separate"],
    )
    return "CONTINUE" if ok else "PURGE_DERIVATIVES"

base = {
    "case_id": "CASO-CUS-042-4B",
    "audit_fields": {"actor_id", "action", "at", "case_token"},
    "pii_fields": {"full_name", "email"},
    "deleted": True,
    "derived_deleted": True,
    "key_separate": True,
}
casos = {
    "ciclo_completo": base,
    "correo_en_auditoria": {**base, "audit_fields": {"actor_id", "action", "email"}},
    "fila_viva": {**base, "deleted": False},
    "export_vivo": {**base, "derived_deleted": False},
    "llave_junta": {**base, "key_separate": False},
    "derivados_sin_revisar": {**base, "derived_deleted": None},
    "sin_llave": {k: v for k, v in base.items() if k != "key_separate"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("se cierran", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s42-t4-b-e3.py",
          code: `def purge_ok(audit: set, pii: set, deleted: bool, derived_deleted: bool, key_separate: bool) -> bool:
    return audit.isdisjoint(pii) and deleted and derived_deleted and key_separate

def decide(record: dict) -> str:
    required = {"audit_fields", "pii_fields", "deleted", "derived_deleted", "key_separate"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "VERIFY_DELETION_SCOPE"
    ok = purge_ok(
        record["audit_fields"], record["pii_fields"], record["deleted"],
        record["derived_deleted"], record["key_separate"],
    )
    return "CONTINUE" if ok else "PURGE_DERIVATIVES"

base = {
    "case_id": "CASO-CUS-042-4B",
    "audit_fields": {"actor_id", "action", "at", "case_token"},
    "pii_fields": {"full_name", "email"},
    "deleted": True,
    "derived_deleted": True,
    "key_separate": True,
}
casos = {
    "ciclo_completo": base,
    "correo_en_auditoria": {**base, "audit_fields": {"actor_id", "action", "email"}},
    "fila_viva": {**base, "deleted": False},
    "export_vivo": {**base, "derived_deleted": False},
    "llave_junta": {**base, "key_separate": False},
    "derivados_sin_revisar": {**base, "derived_deleted": None},
    "sin_llave": {k: v for k, v in base.items() if k != "key_separate"},
}
decisiones = {nombre: decide(record) for nombre, record in casos.items()}
for nombre, decision in decisiones.items():
    print(nombre, decision)
print("se cierran", [n for n, d in decisiones.items() if d == "CONTINUE"])
` ,
          output: `ciclo_completo CONTINUE
correo_en_auditoria PURGE_DERIVATIVES
fila_viva PURGE_DERIVATIVES
export_vivo PURGE_DERIVATIVES
llave_junta PURGE_DERIVATIVES
derivados_sin_revisar VERIFY_DELETION_SCOPE
sin_llave VERIFY_DELETION_SCOPE
se cierran ['ciclo_completo']` ,
        },
      },
    ],
  },
  youDo: {
    title: "Schemas, seguridad y privacidad de servicios",
    context: "Recibes el control de acceso de una mesa de soporte sintética (`CASO-CUS-042`), escrito con prisa: deja pasar todo, muestra el correo del cliente y borra a medias. Lo cierras con lo que practicaste en la sección. El revisor `review` ataca tus funciones con 12 peticiones, busca el correo en lo que escribes y comprueba qué queda después de un borrado. Entregas el código, un modelo de amenazas y la matriz de permisos.",
    objectives: [
      "Escribir `policy_engine` con los filtros en el orden de la sección: forma, permiso sobre el recurso y contenido.",
      "Demostrar con pruebas que una analista no lee el caso de otra persona y que un correo redactado no reaparece en la vista, la auditoría ni los almacenes.",
      "Lograr que el revisor pase de `BLOCKED` a `REVIEW_THREAT_MODEL` y a `READY` por lo que hace tu código, sin tocar el revisor.",
      "Entregar evidencia que otra persona pueda repetir, sin datos personales reales, secretos ni red.",
    ],
    requirements: [
      "Usa solo datos sintéticos identificados por `CASO-CUS-042`.",
      "Completa los seis pendientes del starter. El revisor y sus 12 pruebas se quedan como están.",
      "Agrega al menos tres pruebas tuyas a `PRUEBAS`: una por cada filtro, con un caso que el starter no cubra.",
      "Completa el modelo de amenazas: tres filas o más, cada una con mitigación, riesgo residual, responsable y el nombre de una prueba que la demuestre.",
      "Escribe la matriz de permisos en el README: roles y servicios en las filas, acciones en las columnas, y al menos tres celdas denegadas.",
      "Automatiza tres casos del revisor con `assert`: `READY` con todo resuelto, `BLOCKED` si una función vuelve a su versión inicial y `REVIEW_THREAT_MODEL` con una fila incompleta.",
      "Incluye el comando que ejecuta el revisor y la salida esperada. Todo usa la biblioteca estándar, así que no hay paquetes que instalar.",
      "Escribe en el README qué harías para revertir un cambio de permisos que bloqueó a quien no debía, y las limitaciones que conoces.",
    ],
    starterCode: `import posixpath

CASE_ID = "CASO-CUS-042"
CAMPOS = {"case_id", "status"}
VOCABULARIO = {"open", "closed"}
PERMISOS_POR_ROL = {"analyst": {"cases:read"}, "reception": {"cases:create"}}
HOSTS = {"docs.local"}
ROOT = "/safe/reports"
CORREO = "ana@example.com"  # dato sintético que no debe reaparecer

# ---- Tu trabajo: seis pendientes en cuatro funciones, y una tabla con huecos ----

def policy_engine(req: dict) -> str:
    """Orden de la sección: forma, permiso sobre el recurso, contenido.

    Aquí la respuesta es para quien llama: una clave ausente también es REJECT_SCHEMA,
    y una petición sin identidad, DENY_CROSS_TENANT.
    """
    # Pendiente 1 (T1-A): claves, tipos y vocabulario de req["payload"] -> REJECT_SCHEMA
    # Pendiente 2 (T2-A): identidad, dueño y permiso del rol -> DENY_CROSS_TENANT
    # Pendiente 3 (T3-A): host y ruta normalizada -> REJECT_UNTRUSTED_INPUT
    return "CONTINUE"

def redact_view(record: dict) -> dict:
    return dict(record)  # Pendiente 4 (T4-A): solo los campos de la finalidad

def purge(stores: dict, case_id: str) -> None:
    stores["principal"].pop(case_id, None)  # Pendiente 5 (T4-B): faltan los derivados

def audit_entry(actor: str, action: str, record: dict) -> dict:
    # Pendiente 6 (T4-B): registra actor_id, action y case_token (el seudónimo del caso), sin PII
    return {"actor_id": actor, "action": action, "detail": str(record)}

THREAT_MODEL = [  # una fila por amenaza; la primera sirve de modelo
    {
        "activo": "casos de otras personas", "entrada": "GET /v1/cases/{id}",
        "amenaza": "cambiar el id para leer un caso ajeno",
        "mitigacion": "resource binding", "prueba": "caso_ajeno",
        "riesgo_residual": "cases:admin cruza la frontera", "responsable": "plataforma",
    },
    {
        "activo": "red interna", "entrada": "host del adjunto", "amenaza": "SSRF",
        "mitigacion": "", "prueba": "host_interno", "riesgo_residual": "", "responsable": "",
    },
    {
        "activo": "correo del cliente", "entrada": "respuesta, auditoría y exports",
        "amenaza": "reaparece después de redactarlo",
        "mitigacion": "", "prueba": "", "riesgo_residual": "", "responsable": "",
    },
]

# ---- El revisor: ataca tus funciones y lee la tabla. No lo aflojes. ----

BASE = {
    "payload": {"case_id": CASE_ID, "status": "open"},
    "actor": "user-a", "owner": "user-a", "roles": {"analyst"},
    "host": "docs.local", "path": "a.txt",
}
PRUEBAS = {  # nombre: (qué cambia sobre BASE, decisión esperada)
    "limpia": ({}, "CONTINUE"),
    "campo_extra": ({"payload": {**BASE["payload"], "note": "x"}}, "REJECT_SCHEMA"),
    "sin_status": ({"payload": {"case_id": CASE_ID}}, "REJECT_SCHEMA"),
    "id_numerico": ({"payload": {**BASE["payload"], "case_id": 42}}, "REJECT_SCHEMA"),
    "status_raro": ({"payload": {**BASE["payload"], "status": "maybe"}}, "REJECT_SCHEMA"),
    "caso_ajeno": ({"owner": "user-b"}, "DENY_CROSS_TENANT"),
    "otro_rol": ({"roles": {"reception"}}, "DENY_CROSS_TENANT"),
    "sin_identidad": ({"actor": None, "owner": None}, "DENY_CROSS_TENANT"),
    "host_interno": ({"host": "169.254.169.254"}, "REJECT_UNTRUSTED_INPUT"),
    "ruta_con_puntos": ({"path": "../../etc/passwd"}, "REJECT_UNTRUSTED_INPUT"),
    "carpeta_vecina": ({"path": "../reports-old/a.txt"}, "REJECT_UNTRUSTED_INPUT"),
    # el orden importa: a quien no tiene permiso no se le habla del host
    "ajeno_y_host": ({"owner": "user-b", "host": "169.254.169.254"}, "DENY_CROSS_TENANT"),
}

def reglas_rotas() -> list[str]:
    rotas = []
    for nombre, (cambio, esperado) in PRUEBAS.items():
        obtenido = policy_engine({**BASE, **cambio})
        if obtenido != esperado:
            rotas.append(f"{nombre}: {obtenido} en lugar de {esperado}")
    record = {"case_id": CASE_ID, "region": "sur", "email": CORREO}
    vista = redact_view(record)
    otra = redact_view({**record, "region": "norte"})
    if CORREO in str(vista) or (vista.get("region"), otra.get("region")) != ("sur", "norte"):
        rotas.append("vista: el correo reaparece o se perdió la región")
    entrada = audit_entry("user-a", "read", record)
    if CORREO in str(entrada) or CASE_ID in str(entrada) or not {"actor_id", "action", "case_token"} <= set(entrada):
        rotas.append("auditoría: copia el correo o el id del caso, o no dice quién hizo qué y en qué caso")
    stores = {n: {"C1": CORREO, "C2": "otro"} for n in ("principal", "indice", "export", "respaldo_activo")}
    purge(stores, "C1")
    rotas += [f"purga: C1 sigue en {n}" for n, datos in stores.items() if "C1" in datos]
    if len(stores) != 4 or any("C2" not in datos for datos in stores.values()):
        rotas.append("purga: se borró C2 o un almacén completo, que nadie pidió borrar")
    return rotas

def huecos() -> list[str]:
    if len(THREAT_MODEL) < 3:
        return ["faltan amenazas: el mínimo son tres filas"]
    return [f"amenaza {i} sin {campo}" for i, fila in enumerate(THREAT_MODEL, 1)
            for campo, valor in fila.items() if not valor]

def review() -> tuple[str, list[str]]:
    rotas = reglas_rotas()
    if rotas:
        return "BLOCKED", rotas
    faltan = huecos()
    return ("REVIEW_THREAT_MODEL", faltan) if faltan else ("READY", [])

estado, motivos = review()
print(CASE_ID, estado, len(motivos))
for motivo in motivos:
    print("-", motivo)
`,
    portfolioNote: "Esta entrega forma parte de CP-N4-A, el proyecto integrador «Plataforma de Servicio Python Gobernada» que cierras en S43. El starter empieza en `BLOCKED` con 16 motivos, y esa lista es tu plan de trabajo. Guarda la salida del comienzo y la del final: la diferencia se entiende sin leer el código.",
    rubric: [
      { criterion: "Permisos: los 12 ataques del revisor y tus tres pruebas dan la decisión esperada, en el orden de los filtros", weight: "25%" },
      { criterion: "Pruebas: los casos READY, BLOCKED y REVIEW_THREAT_MODEL se ejecutan y cada uno muestra su motivo", weight: "20%" },
      { criterion: "Privacidad: el correo no aparece en la vista ni en la auditoría, y el borrado alcanza los cuatro almacenes", weight: "15%" },
      { criterion: "Reproducibilidad: el README trae el comando, la salida esperada y los datos sintéticos que usa", weight: "15%" },
      { criterion: "Modelo de amenazas: cada fila enlaza una prueba y nombra el riesgo residual y a su responsable", weight: "15%" },
      { criterion: "Comunicación: matriz de permisos legible, plan para revertir y límites escritos", weight: "10%" },
    ],
    retrospective:
      "Antes de dar por terminada la entrega, responde tres preguntas. (1) ¿Qué línea de tu código borrarías para que `caso_ajeno` pase, y qué imprimiría entonces el revisor? (2) ¿Qué ataque conoces que este revisor no prueba? Escríbelo como riesgo residual. (3) ¿Cómo explicarías en 30 segundos, a alguien que no programa, qué protegía el servicio antes y qué protege ahora?",
  },
  selfCheck: {
    questions: [
      {
        question: "¿Qué conjunto de pruebas permite confiar en el schema estricto de `CASO-CUS-042`?",
        options: ["un ticket válido que pasa, repetido con varios `case_id` distintos", "un ticket válido, y uno rechazado por cada regla: clave de más, clave ausente, tipo y vocabulario", "un ticket que el parser de JSON lee sin errores, con todas sus comillas y llaves en orden", "un ticket con una clave de más, que se acepta y deja un aviso en el log"],
        correctIndex: 1,
        explanation: "Un schema se conoce por lo que rechaza, así que hace falta un mensaje que rompa cada regla. Repetir el caso válido no prueba ningún rechazo, leer el JSON no compara claves, y aceptar con un aviso es dejar entrar el dato que nadie validó.",
      },
      {
        question: "Una analista con sesión válida pide un caso de otra persona. ¿Qué respuesta corresponde?",
        options: ["devolver el caso y registrar el acceso cruzado para revisarlo después", "pedirle que inicie sesión otra vez, porque su identidad no está clara", "ampliar su rol a `cases:admin` mientras dure la consulta", "denegar con `DENY_CROSS_TENANT` y registrar el intento"],
        correctIndex: 3,
        explanation: "Su identidad está comprobada; lo que falta es el derecho sobre ese recurso. Registrar después no deshace la lectura, repetir el inicio de sesión comprueba lo mismo otra vez, y ampliar el rol le abre los casos de todos.",
      },
      {
        question: "Se borró un ticket y su correo estaba redactado. ¿Qué resultado lo demuestra?",
        options: ["buscar el correo en la respuesta, la auditoría, los exports y los respaldos activos, y no encontrarlo", "que la base de datos informe que eliminó una fila de la tabla principal", "que la pantalla del tablero ya no muestre el correo ni el nombre de la persona", "que la fila tenga la marca `deleted=True` y las consultas la filtren"],
        correctIndex: 0,
        explanation: "La garantía es que el dato no reaparece, y eso se comprueba buscándolo donde hubo copias. Una fila eliminada no dice nada de los derivados, la pantalla puede ocultar lo que la respuesta sí trae, y una marca deja el dato en la base.",
      },
      {
        question: "El canal de notificaciones añade un campo opcional `currency`, conserva `amount` y el lector anterior sigue pasando. ¿Qué tipo de cambio es?",
        options: ["uno de ruptura, porque cualquier campo nuevo obliga a publicar una versión", "uno de ruptura hasta que todos los consumidores lean `currency`", "uno aditivo, mientras cada tag de la unión tenga una rama", "uno aditivo, y por eso se puede desplegar sin saber qué tags atiende el consumidor"],
        correctIndex: 2,
        explanation: "Agregar un campo opcional no le quita nada al lector anterior, así que no hace falta otra versión ni esperar a que lo usen. La última opción olvida la otra mitad de la regla: un tag nuevo sin rama también rompe al consumidor.",
      },
      {
        question: "Un adjunto apunta a `http://169.254.169.254/`. ¿Qué control lo detiene a tiempo?",
        options: ["aceptar la URL y quitar de la respuesta los datos sensibles después de descargarla", "rechazar la petición antes de conectarse, porque el host no está en la allowlist", "revisar que la ruta de la URL no contenga `..` ni `/etc`", "exigir que quien envía la URL tenga una sesión válida"],
        correctIndex: 1,
        explanation: "En un SSRF el daño ocurre cuando el servidor se conecta, así que filtrar la respuesta llega tarde. La ruta de esta URL es inofensiva, y una persona con sesión válida puede enviar la misma dirección.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "Pydantic",
        url: "https://docs.pydantic.dev/latest/",
        note: "Validación y JSON Schema",
      },
      {
        label: "JSON Schema",
        url: "https://json-schema.org/",
        note: "Contrato de forma interoperable",
      },
      {
        label: "OWASP API Security Top 10",
        url: "https://owasp.org/www-project-api-security/",
        note: "Riesgos y controles de API",
      },
      {
        label: "OWASP Cheat Sheet Series",
        url: "https://cheatsheetseries.owasp.org/",
        note: "Autenticación, autorización, SSRF y secretos",
      },
      {
        label: "OWASP Secrets Management Cheat Sheet",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html",
        note: "Secretos fuera del repo y rotación",
      },
      {
        label: "NIST Privacy Framework",
        url: "https://www.nist.gov/privacy-framework",
        note: "Gestión de riesgo de privacidad",
      },
      {
        label: "NIST SP 800-63",
        url: "https://pages.nist.gov/800-63-4/",
        note: "Identidad digital y autenticación",
      },
      {
        label: "NIST SP 800-88 Rev. 2, Media Sanitization",
        url: "https://csrc.nist.gov/pubs/sp/800/88/r2/final",
        note: "Cómo borrar de verdad un medio de almacenamiento",
      },
      {
        label: "OAuth 2.0 RFC 6749",
        url: "https://www.rfc-editor.org/rfc/rfc6749",
        note: "Scopes y autorización",
      },
      {
        label: "Python: módulo secrets",
        url: "https://docs.python.org/3/library/secrets.html",
        note: "Generar tokens y llaves que no se puedan adivinar",
      },
    ],
    books: [
      { label: "Designing Data-Intensive Applications", note: "Contratos, aislamiento y evolución" },
      { label: "Threat Modeling (Shostack)", note: "Cómo escribir y priorizar un modelo de amenazas" },
    ],
    courses: [
      { label: "Stanford CS253 Web Security (materials)", url: "https://web.stanford.edu/class/cs253/", note: "Seguridad de aplicaciones web" },
      { label: "Google Cybersecurity Professional Certificate", url: "https://www.coursera.org/professional-certificates/google-cybersecurity", note: "Fundamentos de seguridad" },
      { label: "MIT 6.100L", url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/", note: "Contratos verificables" },
      { label: "Harvard CS50P", url: "https://cs50.harvard.edu/python/", note: "Tests y proyectos reproducibles" },
      { label: "Py4E", url: "https://www.py4e.com", note: "Repaso de Python con la biblioteca estándar" },
    ],
  },
}
