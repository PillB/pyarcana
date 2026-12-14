# Interfaz de integración final

**Interfaz:** `rpa.run(job) -> RpaAudit`

`job` es un dict con `run_id`, `data_dir`, `destinatario`, `permitidos` y `ahora`, y de forma
opcional `aprobacion`, `fallas` y `store`. `run` lee `ventas.csv` y `directorio.csv` de
`data_dir`, recorre los pasos `ingest`, `validate`, `analyze`, `ai_assist`, `report`, `approve` y
`draft_email`, y devuelve el RpaAudit: un dict con `run_id`, `states`, `analisis`, `rechazadas`,
`reporte`, `approvals`, `draft`, `audit_trail`, `rollback`, `logs` y `logs_redacted`. Las reglas
están en `BRIEF.md`.

`run` nunca envía. El borrador queda en `job["store"]` con `sent` en `False`, y solo se crea con
una aprobación vigente, con actor, y un destinatario verificado.

Reproducible: con el mismo `job` y un store vacío, el RpaAudit es igual en cada corrida, porque la
hora viene en `ahora` y no del reloj.

## Contrato de versión
- Versión del paquete: 3.0.0. La 2.0.0 tenía esta misma interfaz, pero el paquete no la definía:
  `demo.py` recorría etapas fijas sin leer datos, sin aprobación de una persona y sin store. La
  3.0.0 la implementa con los controles que nombra el You Do de S26.
- La interfaz es estable dentro de la misma versión mayor.
- CP-FINAL invoca esta interfaz a través del contrato declarado en
  `capstone_validation/architecture/final_integration_contracts.json`.

## Prohibiciones
- No enviar correos ni llamar a un proveedor de correo.
- No escribir la aprobación desde el código: la decide una persona y llega en el job.
- No devolver un correo en `logs` ni en `audit_trail`.
