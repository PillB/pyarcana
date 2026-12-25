# Requisitos de privacidad

Los datos son sintéticos: ids `T0xx`, regiones de laboratorio y montos, sin nombres ni correos. El
informe habla de regiones y medianas, nunca de una persona.

- No uses datos de clientes reales, ni siquiera para probar.
- El manifiesto registra la *procedencia* (de dónde viene cada archivo): la corrida, la huella de
  los datos y el SHA-256 de cada archivo, sin rutas de tu equipo.
- Si encuentras un error en los datos, corrígelo en `data/generate.py` y vuelve a generarlos.
