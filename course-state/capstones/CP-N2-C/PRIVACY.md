# Requisitos de privacidad

Los datos son sintéticos: tres contactos de laboratorio en `example.pe` y
`correo-externo.test`, sin nombres completos ni personas reales.

- Los logs y el audit no llevan correos: cada línea del log pasa por `redactar`, y el audit guarda
  la acción, el paso y el actor. Solo el borrador guarda su destinatario.
- El actor de la aprobación es un id de rol, `revisora-01`, no el nombre de una persona.
- No uses datos de clientes reales, ni siquiera para probar.
- Si encuentras un error en los datos, corrígelo en `data/generate.py` y vuelve a generarlos.
