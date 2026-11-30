#!/usr/bin/env python3
"""CP-N2-C: pruebas de tu rpa.py. Ejecuta:  python3 tests/test_demo.py

Cada valor esperado se calculó a mano desde BRIEF.md y data/generate.py, nunca copiando la salida
del código. La clave de idempotencia se calcula aquí con hashlib, aparte de tu código. Al principio
fallan todas: cada fallo dice qué función escribir y qué regla mirar.
"""
import hashlib
import json
import sys
import traceback
from pathlib import Path

from _select import DATA, LOCATION, carpeta_temporal, error_de, generate, impl

BODY = ("Informe cpn2c-01: ventas por región.\n"
        "Arequipa: 1315.25 PEN\nCusco: 942.75 PEN\nLima: 2330.50 PEN\n"
        "Lima tiene el monto más alto: 2330.50 PEN.\nFilas rechazadas: 2.")
ANALISIS = {"Arequipa": 1315.25, "Cusco": 942.75, "Lima": 2330.5}
RECHAZADAS = [{"fila": 9, "motivo": "monto no numérico"}, {"fila": 10, "motivo": "mes vacío"}]


def igual(obtenido, esperado, que):
    """Falla con lo que se comprobaba, lo que salió y lo que se esperaba."""
    if obtenido != esperado:
        raise AssertionError(f"{que}\n           obtenido: {obtenido!r}\n           esperado: {esperado!r}")


def sha(texto, n):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()[:n]


def clave(body=BODY, email="ana@example.pe"):
    return sha(f"cpn2c-01|{email}|{sha(body, 8)}", 16)


def estados(*valores):
    pasos = ("ingest", "validate", "analyze", "ai_assist", "report", "approve", "draft_email")
    return dict(zip(pasos, valores))


TODO_OK = estados(*["success"] * 7)


def job(**cambios):
    j = {"run_id": generate.RUN_ID, "data_dir": DATA, "destinatario": "C001",
         "permitidos": list(generate.PERMITIDOS), "ahora": generate.AHORA,
         "aprobacion": dict(generate.APROBACION)}
    j.update(cambios)
    return j


def acciones(audit):
    return [a["accion"] for a in audit]


def test_01_redactar():
    """Regla 1: cada correo se cambia por [email]; el resto del texto no cambia."""
    igual(impl.redactar("para ana@example.pe y luis@correo-externo.test"), "para [email] y [email]", "dos correos")
    igual(impl.redactar("draft_email: ok"), "draft_email: ok", "un texto sin correo")
    igual(impl.redactar("usuario@ sin dominio"), "usuario@ sin dominio", "una arroba sola no es un correo")


def test_02_verificar():
    """Regla 2: verified solo con dominio exacto de la allowlist y contacto activo."""
    _, directorio = impl.cargar(DATA)
    permitidos = list(generate.PERMITIDOS)
    igual(impl.verificar("C001", directorio, permitidos), {"estado": "verified", "email": "ana@example.pe"}, "C001")
    igual(impl.verificar("C002", directorio, permitidos), {"estado": "rejected", "email": None}, "C002, dominio externo")
    igual(impl.verificar("C003", directorio, permitidos), {"estado": "rejected", "email": None}, "C003, inactivo")
    igual(impl.verificar("C404", directorio, permitidos), {"estado": "unresolved", "email": None}, "C404, no está")
    trampa = {"C9": {"contacto_id": "C9", "email": "eva@example.pe.evil.test", "activo": "si"}}
    igual(impl.verificar("C9", trampa, permitidos), {"estado": "rejected", "email": None},
          "example.pe.evil.test contiene example.pe, pero su dominio es otro (S22: nunca substring)")


def test_03_clave_idempotencia():
    """Regla 3: 16 hex del SHA-256 de run_id|email|body_ver; cambia si cambia el cuerpo."""
    k = impl.clave_idempotencia("cpn2c-01", "ana@example.pe", "abcd1234")
    igual(k, sha("cpn2c-01|ana@example.pe|abcd1234", 16), "clave")
    igual(impl.clave_idempotencia("cpn2c-01", "ana@example.pe", "abcd1234"), k, "la misma entrada da la misma clave")
    assert impl.clave_idempotencia("cpn2c-01", "ana@example.pe", "abcd1235") != k, \
        "otro body_ver debe dar otra clave: un cuerpo nuevo es un borrador nuevo"


def test_04_cargar_y_validar():
    """Regla 4: columnas exactas; las filas malas van a rechazadas con su motivo, no desaparecen."""
    ventas, directorio = impl.cargar(DATA)
    igual(len(ventas), 9, "filas de ventas.csv")
    igual(sorted(directorio), ["C001", "C002", "C003"], "contactos del directorio")
    validas, rechazadas = impl.validar(ventas)
    igual(len(validas), 7, "filas válidas")
    igual(validas[0], {"mes": "2026-01", "region": "Lima", "monto": 1200.5}, "primera fila válida, con monto float")
    igual(rechazadas, RECHAZADAS, "rechazadas: la fila 9 (monto n/d) y la 10 (sin mes)")
    d = carpeta_temporal()
    generate.write(d)
    (d / "ventas.csv").write_text("month,region,monto\n2026-01,Lima,1.00\n", encoding="utf-8")
    igual(error_de(impl.cargar, d), "ValueError", "cargar con la columna month en lugar de mes")


def test_05_analizar_y_reportar():
    """Regla 5: sumas por región, la frase del paso ai_assist y el cuerpo del informe."""
    validas, rechazadas = impl.validar(impl.cargar(DATA)[0])
    analisis = impl.analizar(validas)
    igual(analisis, ANALISIS, "analizar: Lima 1200.50 + 980.00 + 150.00, Cusco 430.00 + 512.75, ...")
    igual(list(analisis), ["Arequipa", "Cusco", "Lima"], "orden alfabético")
    resumen = impl.resumir(analisis)
    igual(resumen, "Lima tiene el monto más alto: 2330.50 PEN.", "resumir")
    igual(impl.resumir({}), "Sin ventas válidas.", "resumir sin regiones")
    igual(impl.cuerpo_reporte("cpn2c-01", analisis, resumen, len(rechazadas)), BODY, "cuerpo_reporte")


def test_06_aprobacion_vigente():
    """Regla 6: falta, invalida sin actor, vencida desde expires_at (incluido) y vigente antes."""
    vence = "2026-03-02T11:00:00+00:00"
    igual(impl.aprobacion_vigente(None, generate.AHORA), "falta", "sin aprobación")
    igual(impl.aprobacion_vigente({}, generate.AHORA), "falta", "aprobación vacía")
    igual(impl.aprobacion_vigente({"actor": "  ", "expires_at": vence}, generate.AHORA), "invalida", "actor en blanco")
    igual(impl.aprobacion_vigente({"actor": "revisora-01", "expires_at": vence}, vence), "vencida",
          "en el instante de expires_at ya está vencida")
    igual(impl.aprobacion_vigente({"actor": "revisora-01", "expires_at": vence}, "2026-03-02T10:59:59+00:00"),
          "vigente", "un segundo antes")


def test_07_run_completo():
    """Reglas 7 y 8: con aprobación vigente y C001, el borrador queda en el store y no se envía."""
    j = job()
    r = impl.run(j)
    igual(r["states"], TODO_OK, "states")
    igual((r["analisis"], r["rechazadas"]), (ANALISIS, RECHAZADAS), "analisis y rechazadas")
    igual(r["reporte"], {"body": BODY, "status": "vigente"}, "reporte")
    igual(r["draft"], {"draft_id": "d001", "key": clave(), "to": "ana@example.pe", "status": "draft", "sent": False},
          "draft: en cola, no enviado")
    igual(r["approvals"], [{"actor": "revisora-01", "expires_at": "2026-03-02T11:00:00+00:00"}], "approvals")
    igual(r["audit_trail"], [{"accion": "approve", "paso": "approve", "actor": "revisora-01"},
                             {"accion": "create", "paso": "draft_email", "actor": "sistema"}], "audit_trail")
    igual(r["rollback"], {"aplicado": False, "report_status": "vigente"}, "rollback")
    igual(list(j["store"].values()), [r["draft"]], "el store del job guarda el borrador")
    igual(r["run_id"], "cpn2c-01", "run_id")


def test_08_sin_aprobacion_no_hay_borrador():
    """Regla 8: sin aprobación, con actor vacío o vencida, draft_email queda blocked y el store vacío."""
    casos = {
        "sin aprobación": ({"aprobacion": None}, "pending", "approval_falta"),
        "actor vacío": ({"aprobacion": {"actor": "", "expires_at": "2026-03-02T11:00:00+00:00"}}, "pending",
                        "approval_invalida"),
        "vencida": ({"ahora": "2026-03-02T11:00:00+00:00"}, "expired", "approval_vencida"),
    }
    for que, (cambios, estado, accion) in casos.items():
        j = job(**cambios)
        r = impl.run(j)
        igual(r["states"], estados(*["success"] * 5, estado, "blocked"), f"states, {que}")
        igual((r["draft"], j["store"], r["approvals"]), (None, {}, []), f"(draft, store, approvals), {que}")
        igual(acciones(r["audit_trail"]), [accion], f"audit, {que}")


def test_09_destinatario_no_verificado():
    """Regla 8: un destinatario rejected o unresolved bloquea el borrador aunque haya aprobación."""
    for contacto, estado in (("C002", "rejected"), ("C003", "rejected"), ("C404", "unresolved")):
        j = job(destinatario=contacto)
        r = impl.run(j)
        igual(r["states"]["draft_email"], "blocked", f"draft_email con {contacto}")
        igual((r["draft"], j["store"]), (None, {}), f"(draft, store) con {contacto}")
        igual(acciones(r["audit_trail"]), ["approve", f"recipient_{estado}"], f"audit con {contacto}")


def test_10_idempotencia():
    """Regla 9: la misma corrida con el mismo store reusa el borrador; otro cuerpo crea otro."""
    j = job()
    primero = impl.run(j)
    segundo = impl.run(j)
    igual(segundo["draft"], primero["draft"], "la segunda corrida devuelve el mismo borrador")
    igual(len(j["store"]), 1, "un solo borrador en el store tras dos corridas")
    igual(acciones(segundo["audit_trail"]), ["approve", "retry_hit"], "audit de la segunda corrida")
    d = carpeta_temporal()
    generate.write(d)
    with open(d / "ventas.csv", "a", encoding="utf-8") as f:
        f.write("2026-02,Lima,10.00\n")
    tercero = impl.run(job(data_dir=d, store=j["store"]))
    body = BODY.replace("Lima: 2330.50", "Lima: 2340.50").replace("alto: 2330.50", "alto: 2340.50")
    igual(tercero["draft"]["draft_id"], "d002", "con otro cuerpo (Lima suma 10.00 más) hay un borrador nuevo")
    igual(tercero["draft"]["key"], clave(body), "clave del cuerpo nuevo")


def test_11_reintentos():
    """Regla 10: solo lo transitorio se reintenta, hasta 3 intentos; lo permanente falla de una vez."""
    r = impl.run(job(fallas={"analyze": ["transitoria", "transitoria"]}))
    igual(r["states"], TODO_OK, "dos fallas transitorias en analyze: el tercer intento termina")
    igual(acciones(r["audit_trail"]), ["retry", "retry", "approve", "create"], "audit con dos reintentos")
    r = impl.run(job(fallas={"analyze": ["transitoria"] * 3}))
    igual(r["states"], estados("success", "success", "failed", *["skipped"] * 4), "tres fallas transitorias")
    igual(acciones(r["audit_trail"]), ["retry", "retry", "step_failed"], "audit: dos reintentos y la falla")
    igual(r["rollback"], {"aplicado": False, "report_status": None}, "sin informe no hay nada que compensar")
    r = impl.run(job(fallas={"validate": ["permanente", None]}))
    igual(r["states"]["validate"], "failed", "una falla permanente no se reintenta")
    igual(acciones(r["audit_trail"]), ["step_failed"], "audit con una falla permanente")
    j = job(fallas={"draft_email": ["transitoria"]})
    r = impl.run(j)
    igual(acciones(r["audit_trail"]), ["approve", "create", "retry", "retry_hit"],
          "el reintento de draft_email encuentra el borrador del primer intento")
    igual(len(j["store"]), 1, "un solo borrador tras el reintento")


def test_12_rollback():
    """Regla 10: si falla draft_email, sale el borrador de esta corrida y el informe queda superseded."""
    j = job(fallas={"draft_email": ["permanente"]})
    r = impl.run(j)
    igual(r["states"]["draft_email"], "failed", "draft_email")
    igual((r["draft"], j["store"]), (None, {}), "(draft, store): el borrador creado en esta corrida sale")
    igual(r["reporte"], {"body": BODY, "status": "superseded"}, "el informe se queda, con su texto, marcado superseded")
    igual(r["rollback"], {"aplicado": True, "report_status": "superseded"}, "rollback")
    igual(acciones(r["audit_trail"]), ["approve", "create", "step_failed", "rollback"], "audit")
    previo = job()
    impl.run(previo)
    r = impl.run(job(store=previo["store"], fallas={"draft_email": ["permanente"]}))
    igual(len(previo["store"]), 1, "el borrador de una corrida anterior no es de esta corrida: no se retira")


def test_13_logs_sin_correos():
    """Regla 7: ningún correo en logs ni en el audit; el borrador sí lleva su destinatario."""
    for cambios in ({}, {"destinatario": "C002"}, {"fallas": {"draft_email": ["transitoria"]}}):
        r = impl.run(job(**cambios))
        texto = json.dumps([r["logs"], r["audit_trail"]], ensure_ascii=False)
        assert "@" not in texto, f"un correo quedó en logs o audit con {cambios}: {texto}"
        igual(r["logs_redacted"], True, f"logs_redacted con {cambios}")
    r = impl.run(job())
    assert any("[email]" in linea for linea in r["logs"]), f"el log de draft_email debe decir [email]: {r['logs']}"
    igual(r["logs"][0], "ingest: 9 filas leídas", "primera línea del log")


def test_14_nunca_envia():
    """El capstone no tiene paso de envío: sent es False siempre y el archivo no importa smtplib."""
    for cambios in ({}, {"fallas": {"draft_email": ["transitoria"]}}):
        r = impl.run(job(**cambios))
        igual(r["draft"]["sent"], False, f"sent con {cambios}")
    fuente = Path(LOCATION).read_text(encoding="utf-8")
    for prohibido in ("smtplib", ".send_message(", ".sendmail("):
        assert prohibido not in fuente, f"{Path(LOCATION).name} usa {prohibido}: el capstone solo deja borradores"


def test_15_datos_iguales_al_generador():
    """data/ es exactamente lo que escribe data/generate.py."""
    d = carpeta_temporal()
    generate.write(d)
    for nombre in ("ventas.csv", "directorio.csv"):
        igual((DATA / nombre).read_bytes(), (d / nombre).read_bytes(), nombre)
    igual(impl.cargar(d), impl.cargar(DATA), "cargar(copia generada)")


def main():
    print(f"Probando {LOCATION}\n")
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_")]  # test_01, test_02, ...
    passed = failed = 0
    for t in tests:
        try:
            t()
            print(f"  PASA   {t.__name__}")
            passed += 1
        except NotImplementedError as e:
            print(f"  FALTA  {t.__name__}: {e}")
            failed += 1
        except Exception as e:
            marcos = traceback.extract_tb(e.__traceback__)
            linea = next((f for f in reversed(marcos) if f.name.startswith("test_")), marcos[-1])
            print(f"  FALLA  {t.__name__}: {t.__doc__}\n         {type(e).__name__}: {e}"
                  f"\n         en {Path(linea.filename).name}:{linea.lineno}: {linea.line}")
            failed += 1
    print(f"\n{passed} pasan, {failed} fallan, {len(tests)} en total")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
