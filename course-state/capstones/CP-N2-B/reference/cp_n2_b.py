"""CP-N2-B: fábrica de reportes trazables. SOLUCIÓN DE REFERENCIA.

Este archivo es la respuesta. Escribe la tuya en ../STARTER/cp_n2_b.py y léelo solo para comparar
cuando tus pruebas pasen.

El contrato está en BRIEF.md. Es el You Do de S21 (build_docx, build_pdf, extract_and_render y
manifest) con las piezas que lo rodean: el contrato de carga (S15 y S16), mediana y n por región
(S18), un context único con plantilla Jinja (S21-T1), missing como "—" (T1-B), DOCX y PDF reales y
reabiertos (T2), hallazgos con evidencia y paridad (T3), fmt_pen (T4-A) y provenance con
pending_review (T4-B).
"""
from __future__ import annotations

import hashlib
import json
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

import pandas as pd
import pymupdf
from docx import Document
from jinja2 import Template
from pypdf import PdfReader
from reportlab.pdfgen import canvas

CAPSTONE_ID = "CP-N2-B"
COLUMNAS = ("ticket_id", "region", "canal", "monto")
FALTA = "—"
#: La línea de KPI del resumen. La plantilla presenta; no calcula nada (S21-T1-A).
KPI_TEMPLATE = "{{ region }}: ticket mediano {{ mediana }} (n={{ n }}). Solo canal web."
ENCABEZADO_TABLA = ("Región", "n", "Mediana")
TITULO_TABLA = "Tabla 1. Ticket mediano por región (solo canal web)"
NOMBRES = {"docx": "informe.docx", "pdf": "informe.pdf", "png": "informe-p1.png"}
INICIO = {"docx": b"PK", "pdf": b"%PDF", "png": b"\x89PNG"}
CHECKLIST_CLAVES = ("dashboard", "xlsx", "doc")


def fmt_pen(x: float | None) -> str:
    """Un decimal, redondeo half-up y unidad: 26.25 → "26.3 PEN"; None → "—" (S21-T4-A)."""
    if x is None:
        return FALTA
    q = Decimal(str(x)).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)
    return f"{q} PEN"


def cargar(data_dir: Path) -> pd.DataFrame:
    """Lee data_dir/tickets.csv como texto, comprueba las columnas y convierte monto a float.

    Unas columnas distintas, un monto vacío o un monto que no es número lanzan ValueError.
    """
    df = pd.read_csv(Path(data_dir) / "tickets.csv", dtype=str, keep_default_na=False)
    if df.index.tolist() != list(range(len(df))):
        # Si la primera fila de datos trae un campo de más (5,00 sin comillas), pandas no falla:
        # usa la primera columna como índice y corre las demás un lugar.
        raise ValueError(f"tickets.csv: una fila tiene más campos que la cabecera")
    if tuple(df.columns) != COLUMNAS:
        raise ValueError(f"tickets.csv: columnas {list(df.columns)}, se esperaban {list(COLUMNAS)}")
    vacios = df["monto"].str.strip() == ""
    if vacios.any():
        # pd.to_numeric("") no falla: da NaN, y la mediana lo saltaría sin aviso.
        raise ValueError(f"tickets.csv: monto vacío en {int(vacios.sum())} fila(s)")
    df["monto"] = pd.to_numeric(df["monto"]).astype(float)
    return df


def construir_context(tickets: pd.DataFrame, run_id: str, regiones: list[str], kpi_region: str,
                      data_sha1_8: str) -> dict:
    """El context único del factory: métricas por región, límites y hallazgos (S18 y S21-T1).

    No modifica tickets. Una kpi_region que no está en regiones lanza ValueError.
    """
    if kpi_region not in regiones:
        raise ValueError(f"kpi_region {kpi_region!r} no está en las regiones {list(regiones)}")
    web = tickets[(tickets["canal"] == "web") & (tickets["monto"] > 0)]
    filas = []
    for region in regiones:
        montos = web.loc[web["region"] == region, "monto"]
        mediana = float(montos.median()) if len(montos) else None
        filas.append({"region": region, "n": int(len(montos)), "median": mediana})
    limits = ["Solo canal web y montos mayores que 0."]
    limits += [f"{f['region']}: sin tickets web; su mediana se muestra como {FALTA}."
               for f in filas if f["median"] is None]
    con_dato = sorted((f for f in filas if f["median"] is not None), key=lambda f: f["median"])
    hallazgos = []
    if len(con_dato) >= 2:
        alta, baja = con_dato[-1], con_dato[0]
        hallazgos.append({
            "id": "H1",
            "texto": f"{alta['region']} tiene la mediana más alta ({fmt_pen(alta['median'])}) y "
                     f"{baja['region']} la más baja ({fmt_pen(baja['median'])}).",
            "evidencia": "Tabla1",
            "decision": None,
        })
    return {"run_id": run_id, "data_sha1_8": data_sha1_8, "filtros": ["canal=web", "monto>0"],
            "kpi_region": kpi_region, "regiones": filas, "limits": limits, "hallazgos": hallazgos}


def fila(r: dict) -> tuple[str, str, str]:
    """La fila de la Tabla 1 como texto, igual en el DOCX y en el PDF."""
    return (r["region"], str(r["n"]), fmt_pen(r["median"]))


def render_kpi(ctx: dict) -> str:
    """La línea de KPI de ctx["kpi_region"], con KPI_TEMPLATE y fmt_pen (S21-T1-A)."""
    r = next(f for f in ctx["regiones"] if f["region"] == ctx["kpi_region"])
    return Template(KPI_TEMPLATE).render(region=r["region"], mediana=fmt_pen(r["median"]), n=r["n"])


def _lineas_hallazgos(ctx: dict) -> list[str]:
    lineas = []
    for h in ctx["hallazgos"]:
        lineas += [f"{h['id']}: {h['texto']}",
                   f"Evidencia: {h['evidencia']}. Decisión: pendiente de revisión."]
    return lineas


def build_docx(ctx: dict, out_dir: Path) -> Path:
    """informe.docx con Heading reales, la Tabla 1, hallazgos y límites (S21-T2-A)."""
    doc = Document()
    doc.add_heading("Resumen ejecutivo", 1)
    doc.add_paragraph(render_kpi(ctx))
    doc.add_heading(TITULO_TABLA, 2)
    tabla = doc.add_table(rows=1, cols=3)
    for celda, texto in zip(tabla.rows[0].cells, ENCABEZADO_TABLA):
        celda.text = texto
    for r in ctx["regiones"]:
        for celda, texto in zip(tabla.add_row().cells, fila(r)):
            celda.text = texto
    doc.add_paragraph(f"Fuente: tickets sintéticos, run {ctx['run_id']}, datos {ctx['data_sha1_8']}.")
    doc.add_heading("Hallazgos", 1)
    for linea in _lineas_hallazgos(ctx):
        doc.add_paragraph(linea)
    doc.add_heading("Límites", 1)
    for limite in ctx["limits"]:
        doc.add_paragraph(limite)
    path = Path(out_dir) / NOMBRES["docx"]
    doc.save(path)
    return path


def build_pdf(ctx: dict, out_dir: Path) -> Path:
    """informe.pdf digital: cada línea con drawString, así pypdf puede extraerla (S21-T2-B)."""
    lineas = ["Resumen ejecutivo", render_kpi(ctx), "", TITULO_TABLA,
              " | ".join(ENCABEZADO_TABLA)]
    lineas += [" | ".join(fila(r)) for r in ctx["regiones"]]
    lineas += [f"Fuente: tickets sintéticos, run {ctx['run_id']}, datos {ctx['data_sha1_8']}.", "",
               "Hallazgos"] + _lineas_hallazgos(ctx) + ["", "Límites"] + ctx["limits"]
    path = Path(out_dir) / NOMBRES["pdf"]
    c = canvas.Canvas(str(path))
    y = 780
    for linea in lineas:
        c.drawString(56, y, linea)
        y -= 18
    c.save()
    return path


def extract_and_render(pdf: Path, out_dir: Path) -> tuple[str, Path]:
    """(texto de la capa digital, PNG de la página 1). Texto vacío si no hay capa (S21-T2-B)."""
    texto = "".join(page.extract_text() or "" for page in PdfReader(pdf).pages)
    png = Path(out_dir) / NOMBRES["png"]
    with pymupdf.open(pdf) as doc:
        doc[0].get_pixmap().save(png)
    return texto, png


def _filas_docx(docx_path: Path) -> list[tuple[str, ...]]:
    tabla = Document(docx_path).tables[0]
    return [tuple(c.text for c in row.cells) for row in tabla.rows[1:]]


def paridad(ctx: dict, docx_path: Path, pdf_text: str) -> dict:
    """Compara cada fila del context con el DOCX reabierto y con el texto del PDF (S21-T3-B).

    Devuelve {"ok": bool, "primera_diferencia": None o [superficie, región, esperado, encontrado]}.
    """
    en_docx = _filas_docx(docx_path)
    lineas_pdf = pdf_text.splitlines()
    for i, r in enumerate(ctx["regiones"]):
        esperado = fila(r)
        encontrado = en_docx[i] if i < len(en_docx) else None
        if encontrado != esperado:
            return {"ok": False, "primera_diferencia":
                    ["docx", r["region"], " | ".join(esperado), " | ".join(encontrado or ())]}
        if " | ".join(esperado) not in lineas_pdf:
            return {"ok": False, "primera_diferencia":
                    ["pdf", r["region"], " | ".join(esperado), None]}
    if len(en_docx) != len(ctx["regiones"]):
        return {"ok": False, "primera_diferencia": ["docx", None, len(ctx["regiones"]), len(en_docx)]}
    return {"ok": True, "primera_diferencia": None}


def _sha256(path: Path) -> str:
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def manifest(ctx: dict, artifacts: dict, checklist: dict, pdf_text: str) -> dict:
    """Provenance del paquete: hashes, checks medidos, needs_ocr y pending_review (S21-T4-B)."""
    checks = {}
    for clave, path in artifacts.items():
        path = Path(path)
        checks[path.name] = path.exists() and path.stat().st_size > 0 and \
            path.read_bytes().startswith(INICIO[clave])
    checks["docx_heading_1"] = any(p.style.name == "Heading 1"
                                   for p in Document(artifacts["docx"]).paragraphs)
    needs_ocr = pdf_text.strip() == ""
    visual = {k: bool(checklist.get(k, False)) for k in CHECKLIST_CLAVES}
    return {
        "run_id": ctx["run_id"],
        "data_sha1_8": ctx["data_sha1_8"],
        "artifacts": {Path(p).name: {"sha256": _sha256(p)} for p in artifacts.values()},
        "checks": checks,
        "needs_ocr": needs_ocr,
        "visual_checklist": visual,
        "ready_for_review": all(checks.values()) and not needs_ocr and all(visual.values()),
        "approval": {"status": "pending_review"},
    }


def run(data_dir: Path, out_dir: Path, run_id: str, regiones: list[str], kpi_region: str,
        checklist: dict) -> int:
    """Construye el paquete en out_dir y escribe manifest.json. Devuelve 0 o 1.

    Si la paridad falla o el PDF no tiene texto (needs_ocr), imprime ERROR, devuelve 1 y no escribe
    manifest.json: sin manifiesto, el paquete no entra a la cola de revisión.
    """
    data_dir, out_dir = Path(data_dir), Path(out_dir)
    tickets = cargar(data_dir)
    data_sha1_8 = hashlib.sha1((data_dir / "tickets.csv").read_bytes()).hexdigest()[:8]
    ctx = construir_context(tickets, run_id, regiones, kpi_region, data_sha1_8)
    out_dir.mkdir(parents=True, exist_ok=True)
    docx_path = build_docx(ctx, out_dir)
    pdf_path = build_pdf(ctx, out_dir)
    texto, png_path = extract_and_render(pdf_path, out_dir)
    if texto.strip() == "":
        print("ERROR: el PDF no tiene capa de texto (needs_ocr); el paquete no pasa a revisión")
        return 1
    par = paridad(ctx, docx_path, texto)
    if not par["ok"]:
        print(f"ERROR: paridad rota: {par['primera_diferencia']}")
        return 1
    pack = manifest(ctx, {"docx": docx_path, "pdf": pdf_path, "png": png_path}, checklist, texto)
    (out_dir / "manifest.json").write_text(
        json.dumps(pack, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    return 0
