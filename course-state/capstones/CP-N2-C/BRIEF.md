# Flujo RPA y Analista IA con Aprobación Humana

**Versión:** 3.0.0 · **Nivel:** 2 · **Cierra:** S26

Un *capstone* es el proyecto que integra lo aprendido en varias secciones. Este cierra S26. El You
Do de S26 nombra su interfaz, `rpa.run(job) -> RpaAudit`, y dice qué reutiliza: idempotencia,
rollback, aprobación con actor y logs sin PII. *RPA* (automatización robótica de procesos) es un
programa que hace los pasos que antes hacía una persona frente a una pantalla o una hoja de cálculo.

## Usuario y problema
- **Usuario:** una persona de operaciones que prepara cada mes el informe de ventas por región y
  lo deja en borrador de correo para que una revisora lo apruebe.
- **Problema:** el flujo lee las ventas, las valida, las suma, escribe el informe y prepara el
  borrador. El script **nunca envía**. Sin una aprobación vigente con actor, el borrador no se
  crea. Correr dos veces no duplica el borrador. Si un paso tardío falla, el borrador se retira y
  el informe queda marcado. Y ningún correo aparece en los logs.

## Qué archivo escribes
- **`STARTER/rpa.py`** es tu archivo. Se llama así porque la interfaz es `rpa.run`. Ya tiene las
  funciones declaradas, con su regla en cada docstring, y las constantes. `STARTER/cp_n2_c.py`
  solo apunta a `rpa.py`.
- **`reference/rpa.py`** es la solución de referencia. Ábrelo solo para comparar cuando tus
  pruebas pasen. `demo.py` ejecuta esa referencia.
- **`tests/test_demo.py`** prueba tu archivo. Al principio fallan las 15 pruebas, y cada fallo
  dice qué función escribir y qué regla de esta página mirar.

## Prerrequisitos
CP-N2-B. S22 (Email, identidad y aprobación humana), S23 (Browser RPA con Playwright), S24 (OCR y
Document AI) y S25 (Endpoints de IA, Hugging Face y prompting evaluado). S26 (Orquestación y VP
RPA + AI Analyst) es la sección que este capstone cierra.

## Secciones que contribuyen
S22, S23, S24, S25, S26. Los controles vienen de S22 (destinatario, clave, aprobación), S23
(reintentos) y S26 (estados, rollback, aprobación con actor). El navegador de S23, el OCR de S24
y el modelo de S25 no se usan aquí: las ventas llegan en un CSV y el paso `ai_assist` es una regla
local (ver Limitaciones).

## Datos
`data/generate.py` escribe dos archivos fijos, sin azar y sin datos de personas.

- **`data/ventas.csv`**: columnas `mes,region,monto`. Tiene 9 filas: 7 válidas, una con monto
  `n/d` (fila 9 del archivo) y una sin mes (fila 10).
- **`data/directorio.csv`**: columnas `contacto_id,email,activo`. `C001` es `ana@example.pe` y
  está activo; `C002` está en `correo-externo.test`, fuera de la allowlist; `C003` está inactivo.
  `C404` no está en el archivo.

`generate.py` también fija la corrida de `demo.py`: `RUN_ID = "cpn2c-01"`, `PERMITIDOS =
("example.pe",)`, `AHORA = "2026-03-02T10:00:00+00:00"` y una `APROBACION` de `revisora-01` que
vence a las 11:00.

## El job y los pasos
`run(job)` recibe un dict:

| Clave | Qué es |
|---|---|
| `run_id`, `data_dir` | la corrida y la carpeta con los dos CSV |
| `destinatario` | un `contacto_id` del directorio |
| `permitidos` | los dominios de la allowlist |
| `ahora` | la hora de la corrida, en ISO 8601; las pruebas la fijan para que el resultado no dependa del reloj |
| `aprobacion` | opcional: `{"actor", "expires_at"}`, la decisión de una persona |
| `fallas` | opcional: por paso, la lista de fallas de cada intento, `"transitoria"` o `"permanente"` |
| `store` | opcional: el dict donde viven los borradores; si falta, `run` crea uno y lo deja en `job["store"]` |

Los pasos van en este orden: `ingest`, `validate`, `analyze`, `ai_assist`, `report`, `approve`
y `draft_email`. Cada uno termina en `success`, `failed`, `pending`, `expired` o `blocked`. Los
que no llegan a correr quedan `skipped` después de un `failed`, y `blocked` después de otro
estado.

## Reglas
Cada regla dice en qué subtema la viste.

1. **`redactar(texto)`** (S07 y S22-T3-B). Cambia cada correo por `[email]` con `EMAIL.sub`.
2. **`verificar(contacto_id, directorio, permitidos)`** (S22-T3-A). Devuelve `{"estado",
   "email"}`. Es `verified`, con el correo, solo si el dominio, lo que va después de la `@`, es
   **exactamente** uno de `permitidos` y el contacto está activo. `eva@example.pe.evil.test`
   contiene `example.pe`, pero su dominio es otro: `rejected`. Un id que no está es `unresolved`.
   Sin `verified`, `email` es `None`.
3. **`clave_idempotencia(run_id, email, body_ver)`** (S22-T4-B). Los 16 primeros caracteres hex
   del SHA-256 de `f"{run_id}|{email}|{body_ver}"`. `run` usa como `body_ver` los 8 primeros hex
   del SHA-256 del cuerpo del informe: otro cuerpo, otra clave.
4. **`cargar(data_dir)` y `validar(filas)`** (S08 y S16). `cargar` lee los dos CSV con
   `csv.DictReader`. Lanza `ValueError` si las columnas no son exactamente las de
   `VENTAS_COLUMNAS` o `DIRECTORIO_COLUMNAS`, y devuelve `(ventas, directorio)`, con el
   directorio por `contacto_id`. `validar` separa las filas válidas, con `monto` como `float`, de
   las rechazadas, `{"fila", "motivo"}`. Una fila mala no desaparece: queda en rechazadas con su
   número de línea (la 2 es la primera de datos) y el motivo, `mes vacío` o `monto no numérico`.
5. **`analizar`, `resumir` y `cuerpo_reporte`** (S26-T1-A). `analizar` suma por región, redondea
   a 2 decimales y ordena las regiones alfabéticamente. `resumir` es el paso `ai_assist`:
   `Lima tiene el monto más alto: 2330.50 PEN.`, o `Sin ventas válidas.` si no hay regiones.
   `cuerpo_reporte` escribe el informe:

   ```
   Informe cpn2c-01: ventas por región.
   Arequipa: 1315.25 PEN
   Cusco: 942.75 PEN
   Lima: 2330.50 PEN
   Lima tiene el monto más alto: 2330.50 PEN.
   Filas rechazadas: 2.
   ```
6. **`aprobacion_vigente(aprobacion, ahora)`** (S22-T2-B y S26-T3-B). Devuelve `falta` si no
   hay aprobación, `invalida` si el actor está vacío o en blanco, `vencida` si `ahora` es igual o
   posterior a `expires_at`, y `vigente` en otro caso.
7. **El RpaAudit** (S26-T3-B). `run` devuelve un dict con `run_id`, `states`, `analisis`,
   `rechazadas`, `reporte` (`{"body", "status"}`), `approvals`, `draft`, `audit_trail`,
   `rollback`, `logs` y `logs_redacted`.
   - Cada entrada del `audit_trail` es `{"accion", "paso", "actor"}`. El actor es `sistema`,
     salvo en `approve`, donde es la persona de la aprobación.
   - Ni `logs` ni `audit_trail` llevan un correo: cada línea del log pasa por `redactar`. El
     `draft` sí lleva su `to`, porque es el borrador.
   - La primera línea del log es `ingest: 9 filas leídas`.
8. **Aprobación y destinatario** (S22 y S26-T3-B). `approve` no se escribe solo: lee
   `job["aprobacion"]`.
   - Si no está vigente, `approve` queda `pending` (`falta` o `invalida`) o `expired`
     (`vencida`), y el audit dice `approval_falta`, `approval_invalida` o `approval_vencida`.
     `draft_email` queda `blocked`.
   - Si está vigente, entra en `approvals` y en el audit como `approve`.
   - En `draft_email`, un destinatario que no es `verified` deja el paso `blocked` y el audit dice
     `recipient_rejected` o `recipient_unresolved`.
   - Con todo en orden, el borrador es `{"draft_id": "d001", "key", "to", "status": "draft",
     "sent": False}` y el audit dice `create`. `sent` siempre es `False`: no hay paso de envío.
9. **Idempotencia** (S22-T4-B y S26-T2-B). Si la clave ya está en el `store`, `run` devuelve el
   mismo borrador y el audit dice `retry_hit`, no `create`. Los `draft_id` siguen el tamaño del
   store: `d001`, `d002`…
10. **Reintentos y rollback** (S23-T3-B, S26-T2-A y S26-T2-B).
    - Una falla prevista ocurre al confirmar el paso, después de su trabajo. Por eso un reintento de
      `draft_email` encuentra el borrador del intento anterior y dice `retry_hit`.
    - Una falla `transitoria` se reintenta, con `retry` en el audit, hasta `MAX_INTENTOS = 3`
      intentos. Una `permanente`, o la tercera transitoria, deja el paso `failed` con
      `step_failed`, y los pasos siguientes `skipped`.
    - Si un paso falla después de `report`, `run` compensa. Retira del store los borradores
      creados **en esta corrida**, deja `draft` en `None` y marca el informe `superseded` sin
      tocar su texto. El audit dice `rollback`, y `rollback` vale
      `{"aplicado": True, "report_status": "superseded"}`.
    - Sin falla, `rollback` es `{"aplicado": False, "report_status": "vigente"}`, o
      `report_status` es `None` si no se llegó a escribir el informe.

## Interfaz
`rpa.run(job) -> RpaAudit`. El RpaAudit es el dict de la regla 7. `run` no escribe archivos ni
usa la red: todo queda en el dict que devuelve y en `job["store"]`.

Con los datos de `data/`, `AHORA`, `APROBACION` y `C001`:

| Clave | Valor | De dónde sale |
|---|---|---|
| `analisis` | Arequipa 1315.25, Cusco 942.75, Lima 2330.50 | 615.25 + 700.00; 430.00 + 512.75; 1200.50 + 980.00 + 150.00 |
| `rechazadas` | filas 9 y 10 | `n/d` no es número; la fila 10 no tiene mes |
| `states` | los 7 pasos en `success` | aprobación vigente hasta las 11:00 y C001 verificado |
| `draft` | `d001`, `to` `ana@example.pe`, `sent` `False` | primer borrador del store |
| `audit_trail` | `approve` (revisora-01), `create` (sistema) | regla 8 |

## Criterios de aceptación
- sin una aprobación vigente con actor no hay borrador, y el script nunca envía
- un destinatario fuera de la allowlist exacta, inactivo o desconocido bloquea el borrador
- la misma corrida con el mismo store no duplica el borrador
- solo lo transitorio se reintenta, y un fallo deja los pasos siguientes en `skipped`
- si falla un paso tardío, el borrador de esta corrida sale y el informe queda `superseded`
- las filas malas quedan en rechazadas con su motivo
- ni los logs ni el audit contienen un correo

## Fallos críticos (P0)
Un fallo crítico invalida la entrega aunque el resto esté bien:
- un envío externo, o un borrador sin aprobación vigente;
- una corrida repetida que duplica el borrador;
- un fallo tardío que deja un borrador huérfano, o que borra el informe;
- un correo en los logs o en el audit.

## ¿Por qué la falla ocurre después del trabajo del paso?
Un reintento de verdad no sabe si el intento anterior alcanzó a escribir algo. El caso difícil es
justo ese: el borrador se creó y la confirmación se perdió. Por eso las fallas previstas ocurren
al confirmar. El reintento de `draft_email` se encuentra con su propio borrador, y la clave de
idempotencia evita el duplicado.

## ¿Por qué el rollback no retira todos los borradores del store?
El store puede tener borradores de corridas anteriores que una persona ya está revisando.
Compensar quiere decir deshacer **lo que hizo esta corrida**, como enseña S26-T2-B. Un `clear()`
del store borraría trabajo ajeno.

## ¿Por qué `ahora` es parte del job?
Si `run` leyera el reloj, una prueba de vencimiento pasaría a las 10:00 y fallaría a las 11:00. Con
`ahora` en el job, la misma entrada da siempre el mismo resultado, y la prueba del instante exacto
de `expires_at` es posible.

## ¿Por qué el capstone no usa el navegador, el OCR ni el modelo?
S23, S24 y S25 construyen esas piezas para el proyecto práctico de S26, el VP, que es donde se
juntan. Este capstone evalúa otra cosa: los controles que el You Do de S26 dice que reutiliza.
Esos controles son la idempotencia, el rollback, la aprobación con actor y los logs sin PII. Un
navegador o un modelo harían las pruebas lentas y dependientes de la red sin probar ningún control
nuevo. Por eso las ventas llegan en un CSV.

## Limitaciones
Procesamiento local de dos CSV pequeños, sin red. No hay navegador (S23), OCR (S24) ni modelo de IA
(S25): el paso `ai_assist` es una regla local y el texto lo dice. El borrador vive en un dict; no
se escribe un `.eml` ni se llama a un proveedor de correo. El vencimiento del borrador de S22
(`is_usable`) no se modela: solo vence la aprobación.

## Remediación
- Si se crea un borrador sin aprobación, revisa que `approve` lea `job["aprobacion"]` y corte el
  flujo cuando no está vigente.
- Si dos corridas crean `d001` y `d002`, revisa que el borrador se busque por clave antes de crearlo.
- Si un correo aparece en los logs, pasa cada línea por `redactar` antes de devolverla.
- Si el rollback deja el store vacío con borradores de antes, retira solo las claves creadas en
  esta corrida.
