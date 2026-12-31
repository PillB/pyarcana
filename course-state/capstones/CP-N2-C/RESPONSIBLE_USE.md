# Requisitos de uso responsable

El flujo prepara un borrador; no decide ni envía. Quien decide es la persona que aprueba, y su
aprobación tiene actor y vencimiento.

## Lo que este proyecto NO hace
- No envía correos: el borrador queda en el store con `sent` en `False`.
- No escribe la aprobación: la lee de `job["aprobacion"]`.
- No crea un borrador con una aprobación vencida, sin actor o ausente.
- No borra en silencio una fila mala: la deja en rechazadas con su motivo.
- No usa un modelo de IA: el paso `ai_assist` es una regla local, y el informe no dice por qué una
  región vendió más.
