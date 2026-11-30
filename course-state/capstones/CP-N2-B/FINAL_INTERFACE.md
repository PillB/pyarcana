# Interfaz de integración final

**Interfaz:** `cp_n2_b.run(data_dir, out_dir, run_id, regiones, kpi_region, checklist) -> int`

Lee `tickets.csv` de `data_dir` y escribe en `out_dir` cuatro archivos: `informe.docx`,
`informe.pdf`, `informe-p1.png` y `manifest.json`. Devuelve 0 si los escribió y 1, sin
`manifest.json`, si el PDF no tiene capa de texto o el DOCX y el PDF no muestran las mismas cifras
que el context. Las reglas están en `BRIEF.md`.

`manifest.json` tiene `run_id`, `data_sha1_8`, `artifacts` (el SHA-256 de cada archivo, por
nombre), `checks`, `needs_ocr`, `visual_checklist`, `ready_for_review` y `approval`, que siempre
vale `{"status": "pending_review"}`.

Reproducible en contenido: con los mismos datos y argumentos, el texto del DOCX y del PDF, el PNG
y el manifiesto son iguales en cada corrida, salvo el SHA-256 del DOCX y del PDF, que guardan la
hora en que se escribieron.

## Contrato de versión
- Versión del paquete: 3.0.0. La 2.0.0 nombraba `reports.render(spec) -> ReportBundle`, una
  función que el paquete no definía; la 3.0.0 nombra el archivo que escribes y parte del contrato
  del You Do de S21.
- La interfaz es estable dentro de la misma versión mayor.
- CP-FINAL invoca esta interfaz a través del contrato declarado en
  `capstone_validation/architecture/final_integration_contracts.json`.

## Prohibiciones
- No exponer datos de personas reales a través de la interfaz.
- No escribir fuera de `out_dir`.
- No escribir `approved` ni marcar la checklist visual desde el código.
