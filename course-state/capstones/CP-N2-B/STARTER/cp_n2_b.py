"""CP-N2-B: fábrica de reportes trazables. TU ARCHIVO.

Escribe cada función según su regla en BRIEF.md. Las pruebas (python3 tests/test_demo.py) prueban
este archivo y, al principio, fallan todas: cada fallo dice qué función escribir.

Si hiciste el You Do de S21, ya tienes build_docx, build_pdf, extract_and_render y manifest. Aquí
reciben además out_dir, para que cada corrida escriba en su propia carpeta (regla 5).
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
#: Los bytes con que empieza cada archivo: ZIP (el DOCX es un ZIP), PDF y PNG (S21-T4-B).
INICIO = {"docx": b"PK", "pdf": b"%PDF", "png": b"\x89PNG"}
CHECKLIST_CLAVES = ("dashboard", "xlsx", "doc")


def fmt_pen(x: float | None) -> str:
    """Un decimal con redondeo half-up y la unidad; None se escribe "—" (S21-T4-A).

    Ejemplos: fmt_pen(28.0) == "28.0 PEN"; fmt_pen(26.25) == "26.3 PEN"; fmt_pen(None) == "—"
    """
    raise NotImplementedError("Escribe fmt_pen(): ver BRIEF.md, regla 1")


def cargar(data_dir: Path) -> pd.DataFrame:
    """Lee data_dir/tickets.csv con dtype=str y keep_default_na=False; columnas exactamente
    COLUMNAS (si no, ValueError); monto con pd.to_numeric, como float (regla 2).

    Un monto vacío también lanza ValueError: pd.to_numeric("") da NaN sin error, así que
    mira los vacíos antes de convertir. Y si df.index.tolist() no es [0, 1, 2, ...], una fila
    trajo un campo de más y pandas corrió las columnas: ValueError.
    """
    raise NotImplementedError("Escribe cargar(): ver BRIEF.md, regla 2")


def construir_context(tickets: pd.DataFrame, run_id: str, regiones: list[str], kpi_region: str,
                      data_sha1_8: str) -> dict:
    """El context único: run_id, data_sha1_8, filtros, kpi_region, regiones, limits, hallazgos.

    Filtra canal == "web" y monto > 0. Por región, en el orden de `regiones`:
    {"region", "n" (int), "median" (float, o None si n == 0)}. No modifica tickets (regla 3).
    """
    raise NotImplementedError("Escribe construir_context(): ver BRIEF.md, regla 3")


def fila(r: dict) -> tuple[str, str, str]:
    """La fila de la Tabla 1 como texto: fila({"region": "Lima", "n": 40, "median": 28.0})
    == ("Lima", "40", "28.0 PEN") (regla 4)."""
    raise NotImplementedError("Escribe fila(): ver BRIEF.md, regla 4")


def render_kpi(ctx: dict) -> str:
    """KPI_TEMPLATE renderizada con Jinja para ctx["kpi_region"]: con los datos del paquete,
    "Lima: ticket mediano 28.0 PEN (n=40). Solo canal web." (regla 4)."""
    raise NotImplementedError("Escribe render_kpi(): ver BRIEF.md, regla 4")


def build_docx(ctx: dict, out_dir: Path) -> Path:
    """Escribe out_dir/informe.docx con Heading reales y la Tabla 1, y devuelve la ruta (regla 5)."""
    raise NotImplementedError("Escribe build_docx(): ver BRIEF.md, regla 5")


def build_pdf(ctx: dict, out_dir: Path) -> Path:
    """Escribe out_dir/informe.pdf con texto seleccionable (drawString) y devuelve la ruta (regla 5)."""
    raise NotImplementedError("Escribe build_pdf(): ver BRIEF.md, regla 5")


def extract_and_render(pdf: Path, out_dir: Path) -> tuple[str, Path]:
    """(texto extraído con pypdf de todas las páginas, out_dir/informe-p1.png de la página 1)
    (regla 6)."""
    raise NotImplementedError("Escribe extract_and_render(): ver BRIEF.md, regla 6")


def paridad(ctx: dict, docx_path: Path, pdf_text: str) -> dict:
    """{"ok": bool, "primera_diferencia": None o [superficie, región, esperado, encontrado]},
    comparando fila(r) con el DOCX reabierto y con las líneas del PDF (regla 7)."""
    raise NotImplementedError("Escribe paridad(): ver BRIEF.md, regla 7")


def manifest(ctx: dict, artifacts: dict, checklist: dict, pdf_text: str) -> dict:
    """El manifiesto de provenance; approval.status siempre "pending_review" (regla 8)."""
    raise NotImplementedError("Escribe manifest(): ver BRIEF.md, regla 8")


def run(data_dir: Path, out_dir: Path, run_id: str, regiones: list[str], kpi_region: str,
        checklist: dict) -> int:
    """Construye el paquete en out_dir y escribe manifest.json; devuelve 0. Si el PDF no tiene
    texto o la paridad falla, imprime ERROR, devuelve 1 y no escribe manifest.json (regla 9)."""
    raise NotImplementedError("Escribe run(): ver BRIEF.md, regla 9")
