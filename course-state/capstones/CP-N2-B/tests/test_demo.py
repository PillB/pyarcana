#!/usr/bin/env python3
"""CP-N2-B: pruebas de tu cp_n2_b.py. Ejecuta:  python3 tests/test_demo.py

Cada valor esperado se calculó a mano desde BRIEF.md y data/generate.py, nunca copiando la salida
del código. Las huellas SHA se calculan aquí con hashlib, aparte de tu código. Al principio fallan
todas: cada fallo dice qué función escribir y qué regla mirar.
"""
import copy
import hashlib
import io
import json
import sys
import traceback
from contextlib import redirect_stdout
from pathlib import Path

import pandas as pd
from docx import Document
from reportlab.pdfgen import canvas

from _select import DATA, LOCATION, carpeta_temporal, error_de, generate, impl

REGIONES = list(generate.REGIONES)
TITULO = "Tabla 1. Ticket mediano por región (solo canal web)"
KPI = "Lima: ticket mediano 28.0 PEN (n=40). Solo canal web."
FILAS = [("Bogota", "0", "—"), ("Lima", "40", "28.0 PEN"), ("Madrid", "6", "26.3 PEN")]
LIMITS = ["Solo canal web y montos mayores que 0.",
          "Bogota: sin tickets web; su mediana se muestra como —."]
H1 = "H1: Lima tiene la mediana más alta (28.0 PEN) y Madrid la más baja (26.3 PEN)."
H1_EVIDENCIA = "Evidencia: Tabla1. Decisión: pendiente de revisión."


def igual(obtenido, esperado, que):
    """Falla con lo que se comprobaba, lo que salió y lo que se esperaba."""
    if obtenido != esperado:
        raise AssertionError(f"{que}\n           obtenido: {obtenido!r}\n           esperado: {esperado!r}")


def sha1_8(path):
    return hashlib.sha1(Path(path).read_bytes()).hexdigest()[:8]


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def datos(texto=None):
    """Una copia de data/ en una carpeta temporal; con texto, tickets.csv pasa a ser ese texto."""
    d = carpeta_temporal()
    generate.write(d)
    if texto is not None:
        (d / "tickets.csv").write_text(texto, encoding="utf-8")
    return d


def ctx_de_los_datos():
    tickets = impl.cargar(DATA)
    return impl.construir_context(tickets, "cpn2b-01", REGIONES, "Lima", sha1_8(DATA / "tickets.csv"))


def docx_reabierto(path):
    """(estilo, texto) de cada párrafo con texto y las filas de la primera tabla, del archivo."""
    doc = Document(path)
    parrafos = [(p.style.name, p.text) for p in doc.paragraphs if p.text]
    filas = [tuple(c.text for c in row.cells) for row in doc.tables[0].rows] if doc.tables else []
    return parrafos, filas


def pdf_sin_texto(path):
    """Un PDF que solo tiene un rectángulo dibujado: es como un escaneo, sin capa de texto."""
    c = canvas.Canvas(str(path))
    c.rect(72, 600, 300, 150, fill=1)
    c.save()
    return Path(path)


def test_01_fmt_pen():
    """Regla 1: un decimal, half-up, con PEN; None es — y 0.0 no es missing."""
    igual(impl.fmt_pen(28.0), "28.0 PEN", "fmt_pen(28.0)")
    igual(impl.fmt_pen(28.04), "28.0 PEN", "fmt_pen(28.04)")
    igual(impl.fmt_pen(28), "28.0 PEN", "fmt_pen(28): 28 y 28.0 se escriben igual")
    # f"{26.25:.1f}" da "26.2": el float redondea al par. half-up con Decimal da 26.3.
    igual(impl.fmt_pen(26.25), "26.3 PEN", "fmt_pen(26.25), redondeo half-up")
    igual(impl.fmt_pen(0.0), "0.0 PEN", "fmt_pen(0.0): cero es un valor, no un dato que falta")
    igual(impl.fmt_pen(None), "—", "fmt_pen(None)")


def test_02_cargar_con_contrato():
    """Regla 2: columnas exactas, monto float, y un monto vacío o con coma detiene la carga."""
    t = impl.cargar(DATA)
    igual(list(t.columns), ["ticket_id", "region", "canal", "monto"], "columnas")
    igual(len(t), 57, "filas de tickets.csv (40 + 1 + 5 + 6 + 2 + 3)")
    igual(str(t["monto"].dtype), "float64", "tipo de monto")
    igual(t["monto"].sum(), 1896.0, "suma de montos (1120.00 + 0.00 + 450.00 + 154.50 + 76.00 + 95.50)")
    cabecera = "ticket_id,region,canal,monto\n"
    casos = {
        "columnas en otro orden": "region,ticket_id,canal,monto\nLima,T001,web,1.00\n",
        "monto vacío": cabecera + "T001,Lima,web,\n",
        "monto con coma, entre comillas": cabecera + 'T001,Lima,web,"5,00"\n',
    }
    for que, texto in casos.items():
        igual(error_de(impl.cargar, datos(texto)), "ValueError", f"cargar con {que}")
    # Sin comillas, 5,00 crea una quinta columna: pandas lanza ParserError, subclase de ValueError.
    e = error_de(impl.cargar, datos(cabecera + "T001,Lima,web,5,00\n"))
    assert e in ("ValueError", "ParserError"), f"cargar con 5,00 sin comillas: obtenido {e!r}"


def test_03_context_con_los_datos():
    """Regla 3: n y mediana por región tras filtrar canal web y monto > 0, límites y hallazgos."""
    ctx = ctx_de_los_datos()
    igual(ctx["run_id"], "cpn2b-01", "run_id")
    igual(ctx["data_sha1_8"], sha1_8(DATA / "tickets.csv"), "data_sha1_8")
    igual(ctx["filtros"], ["canal=web", "monto>0"], "filtros")
    igual(ctx["kpi_region"], "Lima", "kpi_region")
    igual(ctx["regiones"], [{"region": "Bogota", "n": 0, "median": None},
                            {"region": "Lima", "n": 40, "median": 28.0},
                            {"region": "Madrid", "n": 6, "median": 26.25}], "regiones")
    for r in ctx["regiones"]:
        igual(type(r["n"]), int, f"tipo de n en {r['region']} (int de Python, para JSON)")
    igual(type(ctx["regiones"][1]["median"]), float, "tipo de la mediana de Lima")
    igual(ctx["limits"], LIMITS, "limits")
    igual(ctx["hallazgos"], [{"id": "H1", "texto": H1[4:], "evidencia": "Tabla1", "decision": None}],
          "hallazgos: decision es None hasta la revisión humana")
    json.dumps(ctx, ensure_ascii=False)


def test_04_context_bordes():
    """Regla 3: orden pedido, missing no es 0, sin hallazgo inventado y sin tocar tickets."""
    tickets = impl.cargar(DATA)
    antes = tickets.copy()
    ctx = impl.construir_context(tickets, "r", ["Madrid", "Lima"], "Madrid", "abcd1234")
    igual([r["region"] for r in ctx["regiones"]], ["Madrid", "Lima"], "orden de las regiones")
    igual(ctx["limits"], LIMITS[:1], "limits sin regiones vacías")
    ctx = impl.construir_context(tickets, "r", ["Lima", "Bogota"], "Lima", "abcd1234")
    igual(ctx["hallazgos"], [], "con una sola región con dato no hay comparación: Lima no es más alta que sí misma")
    pd.testing.assert_frame_equal(tickets, antes, obj="tickets después de construir_context")
    solo_cero = pd.DataFrame({"ticket_id": ["T1", "T2"], "region": ["Lima", "Lima"],
                              "canal": ["web", "web"], "monto": [0.0, 0.0]})
    ctx = impl.construir_context(solo_cero, "r", ["Lima"], "Lima", "abcd1234")
    igual(ctx["regiones"], [{"region": "Lima", "n": 0, "median": None}],
          "una región cuyos tickets web valen 0.00: n 0 y mediana None, no 0.0")
    igual(ctx["hallazgos"], [], "con menos de dos regiones con dato no hay comparación que hacer")
    igual(error_de(impl.construir_context, tickets, "r", ["Lima"], "Cusco", "abcd1234"),
          "ValueError", "kpi_region que no está en regiones")


def test_05_fila_y_kpi():
    """Regla 4: la misma fila de texto para DOCX y PDF, y el KPI sale de KPI_TEMPLATE."""
    igual(impl.fila({"region": "Lima", "n": 40, "median": 28.0}), ("Lima", "40", "28.0 PEN"), "fila Lima")
    igual(impl.fila({"region": "Bogota", "n": 0, "median": None}), ("Bogota", "0", "—"), "fila Bogota")
    ctx = ctx_de_los_datos()
    igual(impl.render_kpi(ctx), KPI, "render_kpi")
    original = impl.KPI_TEMPLATE
    try:
        impl.KPI_TEMPLATE = "{{ region }} | {{ n }} | {{ mediana }}"
        igual(impl.render_kpi(ctx), "Lima | 40 | 28.0 PEN",
              "render_kpi debe renderizar KPI_TEMPLATE, no un f-string escrito aparte")
    finally:
        impl.KPI_TEMPLATE = original


def test_06_docx_real_y_reabierto():
    """Regla 5: informe.docx en disco, con Heading reales, la Tabla 1 y — en la celda que falta."""
    out = carpeta_temporal()
    path = impl.build_docx(ctx_de_los_datos(), out)
    igual(Path(path), out / "informe.docx", "ruta del DOCX")
    igual(Path(path).read_bytes()[:2], b"PK", "un DOCX es un ZIP y empieza con PK")
    parrafos, filas = docx_reabierto(path)
    titulos = [p for p in parrafos if p[0].startswith("Heading")]
    igual(titulos, [("Heading 1", "Resumen ejecutivo"), ("Heading 2", TITULO),
                    ("Heading 1", "Hallazgos"), ("Heading 1", "Límites")], "títulos del DOCX reabierto")
    igual(filas, [("Región", "n", "Mediana")] + FILAS, "Tabla 1 del DOCX reabierto")
    textos = [t for _, t in parrafos]
    fuente = f"Fuente: tickets sintéticos, run cpn2b-01, datos {sha1_8(DATA / 'tickets.csv')}."
    for linea in [KPI, fuente, H1, H1_EVIDENCIA] + LIMITS:
        assert linea in textos, f"falta el párrafo {linea!r} en el DOCX reabierto"


def test_07_pdf_digital_y_png():
    """Reglas 5 y 6: PDF con capa de texto y las mismas líneas; PNG real de la página 1."""
    out = carpeta_temporal()
    pdf = impl.build_pdf(ctx_de_los_datos(), out)
    igual(Path(pdf), out / "informe.pdf", "ruta del PDF")
    igual(Path(pdf).read_bytes()[:4], b"%PDF", "inicio del PDF")
    texto, png = impl.extract_and_render(pdf, out)
    igual(Path(png), out / "informe-p1.png", "ruta del PNG")
    igual(Path(png).read_bytes()[:4], b"\x89PNG", "inicio del PNG")
    lineas = texto.splitlines()
    esperadas = [KPI, TITULO, "Región | n | Mediana"] + [" | ".join(f) for f in FILAS] + \
        [H1, H1_EVIDENCIA] + LIMITS
    for linea in esperadas:
        assert linea in lineas, f"falta la línea {linea!r} en el texto extraído del PDF:\n{texto}"

    dos = canvas.Canvas(str(out / "dos.pdf"))
    dos.drawString(72, 760, "Página uno")
    dos.showPage()  # cierra la página 1; lo que sigue va en la página 2
    dos.drawString(72, 760, "Límites en la página dos")
    dos.save()
    texto, _ = impl.extract_and_render(out / "dos.pdf", carpeta_temporal())
    assert "Límites en la página dos" in texto, f"el texto de la página 2 falta en lo extraído: {texto!r}"


def test_08_pdf_sin_texto_needs_ocr():
    """Reglas 6 y 8: un PDF sin capa de texto da texto vacío, needs_ocr y nada listo para revisar."""
    out = carpeta_temporal()
    pdf = pdf_sin_texto(out / "informe.pdf")
    texto, png = impl.extract_and_render(pdf, out)
    igual(texto.strip(), "", "texto extraído de un PDF sin capa de texto")
    assert Path(png).stat().st_size > 0, "el PNG se genera igual: se ve, pero no se puede leer"
    ctx = ctx_de_los_datos()
    docx = impl.build_docx(ctx, out)
    pack = impl.manifest(ctx, {"docx": docx, "pdf": pdf, "png": png},
                         {"dashboard": True, "xlsx": True, "doc": True}, texto)
    igual(pack["needs_ocr"], True, "needs_ocr")
    igual(pack["ready_for_review"], False, "ready_for_review con needs_ocr, aunque la checklist diga True")


def test_09_paridad():
    """Regla 7: compara fila por fila y nombra la primera diferencia, en el DOCX o en el PDF."""
    out = carpeta_temporal()
    ctx = ctx_de_los_datos()
    docx = impl.build_docx(ctx, out)
    texto, _ = impl.extract_and_render(impl.build_pdf(ctx, out), out)
    igual(impl.paridad(ctx, docx, texto), {"ok": True, "primera_diferencia": None}, "paridad real")

    a_mano = copy.deepcopy(ctx)
    a_mano["regiones"][1]["median"] = 30.0  # alguien redondeó Lima a mano en el DOCX
    otro = carpeta_temporal()
    igual(impl.paridad(ctx, impl.build_docx(a_mano, otro), texto),
          {"ok": False, "primera_diferencia": ["docx", "Lima", "Lima | 40 | 28.0 PEN", "Lima | 40 | 30.0 PEN"]},
          "paridad con el DOCX de Lima a 30.0")
    igual(impl.paridad(ctx, docx, texto.replace("26.3 PEN", "26.2 PEN")),
          {"ok": False, "primera_diferencia": ["pdf", "Madrid", "Madrid | 6 | 26.3 PEN", None]},
          "paridad con el PDF de Madrid a 26.2 (f-string en lugar de fmt_pen)")
    con_cusco = copy.deepcopy(ctx)
    con_cusco["regiones"].append({"region": "Cusco", "n": 3, "median": 20.0})
    igual(impl.paridad(ctx, impl.build_docx(con_cusco, carpeta_temporal()), texto)["ok"], False,
          "paridad con un DOCX que tiene una fila de más (Cusco)")
    sin_madrid = copy.deepcopy(ctx)
    sin_madrid["regiones"] = sin_madrid["regiones"][:2]
    igual(impl.paridad(ctx, impl.build_docx(sin_madrid, carpeta_temporal()), texto)["ok"], False,
          "paridad con un DOCX al que le falta la fila de Madrid")


def test_10_manifest():
    """Regla 8: hashes de los archivos reales, checks medidos y pending_review siempre."""
    out = carpeta_temporal()
    ctx = ctx_de_los_datos()
    docx = impl.build_docx(ctx, out)
    pdf = impl.build_pdf(ctx, out)
    texto, png = impl.extract_and_render(pdf, out)
    arts = {"docx": docx, "pdf": pdf, "png": png}
    pack = impl.manifest(ctx, arts, {}, texto)
    igual(sorted(pack), ["approval", "artifacts", "checks", "data_sha1_8", "needs_ocr",
                         "ready_for_review", "run_id", "visual_checklist"], "claves del manifiesto")
    igual(pack["artifacts"], {"informe.docx": {"sha256": sha256(docx)}, "informe.pdf": {"sha256": sha256(pdf)},
                              "informe-p1.png": {"sha256": sha256(png)}}, "artifacts: SHA-256 de cada archivo")
    igual(pack["checks"], {"informe.docx": True, "informe.pdf": True, "informe-p1.png": True,
                           "docx_heading_1": True}, "checks")
    igual((pack["run_id"], pack["data_sha1_8"], pack["needs_ocr"]),
          ("cpn2b-01", sha1_8(DATA / "tickets.csv"), False), "run_id, data_sha1_8 y needs_ocr")
    igual(pack["visual_checklist"], {"dashboard": False, "xlsx": False, "doc": False},
          "visual_checklist sin marcar: empieza en False")
    igual((pack["ready_for_review"], pack["approval"]), (False, {"status": "pending_review"}),
          "sin la checklist de una persona no está listo")
    json.dumps(pack)

    pack = impl.manifest(ctx, arts, {"dashboard": True}, texto)
    igual(pack["ready_for_review"], False, "con solo el dashboard revisado: hacen falta los tres (all, no any)")
    marcada = {"dashboard": True, "xlsx": True, "doc": True, "approved": True}
    pack = impl.manifest(ctx, arts, marcada, texto)
    igual(pack["visual_checklist"], {"dashboard": True, "xlsx": True, "doc": True},
          "visual_checklist solo con dashboard, xlsx y doc")
    igual((pack["ready_for_review"], pack["approval"]), (True, {"status": "pending_review"}),
          "listo para revisar no es aprobado: el factory nunca escribe approved")

    negrita = Document()
    negrita.add_paragraph().add_run("Resumen ejecutivo").bold = True  # parece título, no lo es
    negrita.save(out / "negrita.docx")
    falso_png = out / "falso.png"
    falso_png.write_bytes(Path(pdf).read_bytes())
    pack = impl.manifest(ctx, {"docx": out / "negrita.docx", "pdf": pdf, "png": falso_png}, marcada, texto)
    igual(pack["checks"], {"negrita.docx": True, "informe.pdf": True, "falso.png": False,
                           "docx_heading_1": False}, "checks con un título en negrita y un PDF renombrado a .png")
    igual(pack["ready_for_review"], False, "ready_for_review con checks en False")


def correr(data_dir, out, checklist=None):
    salida = io.StringIO()
    with redirect_stdout(salida):
        code = impl.run(data_dir, out, "cpn2b-01", REGIONES, "Lima", checklist or {})
    return code, salida.getvalue()


def test_11_run_publica_y_se_repite():
    """Regla 9: cuatro archivos, manifiesto ordenado, y otra corrida da el mismo contenido."""
    a, b = carpeta_temporal() / "a", carpeta_temporal() / "b"
    igual(correr(DATA, a)[0], 0, "run devuelve 0")
    igual(sorted(p.name for p in a.iterdir()),
          ["informe-p1.png", "informe.docx", "informe.pdf", "manifest.json"], "archivos en out_dir")
    texto = (a / "manifest.json").read_text(encoding="utf-8")
    pack = json.loads(texto)
    igual(texto, json.dumps(pack, ensure_ascii=False, indent=2, sort_keys=True) + "\n",
          "manifest.json con indent=2, sort_keys=True y salto de línea final")
    for nombre in ("informe.docx", "informe.pdf", "informe-p1.png"):
        igual(pack["artifacts"][nombre]["sha256"], sha256(a / nombre), f"SHA-256 de {nombre} en el manifiesto")
    assert str(a) not in texto, "el manifiesto no guarda rutas de tu disco, solo nombres de archivo"
    igual(pack["approval"], {"status": "pending_review"}, "approval")
    igual(pack["data_sha1_8"], sha1_8(DATA / "tickets.csv"), "data_sha1_8: huella de los bytes de tickets.csv")

    igual(correr(DATA, b)[0], 0, "segunda corrida")
    otro = json.loads((b / "manifest.json").read_text(encoding="utf-8"))
    # El DOCX y el PDF guardan dentro la hora en que se escribieron: su SHA-256 cambia de una
    # corrida a otra. Lo que no cambia es su contenido, y eso es lo que se compara.
    for p in (pack, otro):
        for nombre in ("informe.docx", "informe.pdf"):
            del p["artifacts"][nombre]
    igual(otro, pack, "manifiesto de la segunda corrida, sin los SHA del DOCX y del PDF")
    igual(docx_reabierto(b / "informe.docx"), docx_reabierto(a / "informe.docx"), "texto del DOCX en las dos corridas")
    igual(impl.extract_and_render(b / "informe.pdf", carpeta_temporal())[0],
          impl.extract_and_render(a / "informe.pdf", carpeta_temporal())[0], "texto del PDF en las dos corridas")


def test_12_run_se_detiene():
    """Regla 9: PDF sin texto o paridad rota → ERROR, 1 y sin manifest.json; un CSV roto → ValueError."""
    original_pdf, original_docx = impl.build_pdf, impl.build_docx
    try:
        impl.build_pdf = lambda ctx, out_dir: pdf_sin_texto(Path(out_dir) / "informe.pdf")
        out = carpeta_temporal()
        code, salida = correr(DATA, out, {"dashboard": True, "xlsx": True, "doc": True})
        igual((code, "ERROR" in salida, "needs_ocr" in salida), (1, True, True),
              "run con un PDF sin capa de texto: (código, ERROR impreso, needs_ocr nombrado)")
        assert not (out / "manifest.json").exists(), "con needs_ocr no se escribe manifest.json"
        impl.build_pdf = original_pdf

        def docx_a_mano(ctx, out_dir):
            ctx = copy.deepcopy(ctx)
            ctx["regiones"][1]["median"] = 30.0
            return original_docx(ctx, out_dir)

        impl.build_docx = docx_a_mano
        out = carpeta_temporal()
        code, salida = correr(DATA, out)
        igual((code, "ERROR" in salida), (1, True), "run con un DOCX que no cuadra: (código, ERROR impreso)")
        assert not (out / "manifest.json").exists(), "con la paridad rota no se escribe manifest.json"
    finally:
        impl.build_pdf, impl.build_docx = original_pdf, original_docx
    out = carpeta_temporal() / "out"
    roto = datos("ticket_id,region,canal,monto\nT001,Lima,web,\n")
    igual(error_de(correr, roto, out), "ValueError", "run con un monto vacío")
    assert not out.exists() or not any(out.iterdir()), "con un CSV roto no se escribe nada"


def test_13_datos_iguales_al_generador():
    """data/tickets.csv es exactamente lo que escribe data/generate.py, y carga igual."""
    copia = datos()
    igual((DATA / "tickets.csv").read_bytes(), (copia / "tickets.csv").read_bytes(), "tickets.csv")
    pd.testing.assert_frame_equal(impl.cargar(copia), impl.cargar(DATA), obj="cargar(copia generada)")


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
