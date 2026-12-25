# Requisitos de seguridad

El paquete lee dos archivos locales y no usa la red. La única dependencia es pandas 3.0.5, fijada
en `requirements-content.txt`.

## Controles obligatorios
- No hay claves ni contraseñas en el código ni en los datos.
- `cargar` valida las columnas y los tipos de cada archivo y lanza `ValueError` si no cumplen.
- `run` escribe solo dentro de `out_dir`, y no escribe nada si no reconcilia.
- Los datos son sintéticos.
