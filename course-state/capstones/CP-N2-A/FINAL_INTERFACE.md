# Interfaz de integración final

**Interfaz:** `cp_n2_a.run(data_dir, out_dir, cutoff, meses) -> int`

Lee `clientes.csv` y `tx.csv` de `data_dir` y escribe en `out_dir` tres archivos: `summary.json`,
`por_mes.csv` y `memo.md`. Devuelve 0 si publicó los tres y 1, sin publicar nada, si el merge no
reconcilia con el detalle de transacciones. Las reglas están en `BRIEF.md`.

`summary.json` tiene `rows_clientes`, `rows_tx`, `rows_merge`, `clave_maestro_unica`,
`n_huerfanos_left_only`, `total_monto`, `total_pre_cutoff`, `leakage_delta`,
`monto_tx_sin_cliente`, `total_tx` y `reconciled`. `por_mes.csv` tiene una fila por región y las
columnas `region` y `monto_AAAA-MM` por cada mes de `meses`, en ese orden.

Reproducible: con los mismos datos, el mismo `cutoff` y los mismos `meses`, los tres archivos son
iguales byte por byte en cada corrida.

## Contrato de versión
- Versión del paquete: 3.0.0. La 2.0.0 nombraba `eda.profile(dataset) -> EdaReport`, una función
  que el paquete no definía; la 3.0.0 nombra el archivo que escribes y parte del contrato del You
  Do de S17.
- La interfaz es estable dentro de la misma versión mayor.
- CP-FINAL invoca esta interfaz a través del contrato declarado en
  `capstone_validation/architecture/final_integration_contracts.json`.

## Prohibiciones
- No exponer datos de personas reales a través de la interfaz.
- No escribir fuera de `out_dir`.
- No presentar una suma o una diferencia como causa.
