# Requisitos de seguridad

El paquete lee un archivo local, escribe cuatro archivos en `out_dir` y no usa la red. Las
dependencias están fijadas en `requirements-content.txt`.

## Controles obligatorios
- No hay claves ni contraseñas en el código ni en los datos.
- `cargar` valida columnas, montos y campos de cada fila, y lanza `ValueError` si no cumplen.
- El PDF solo lleva texto y no tiene scripts embebidos.
- `run` escribe solo dentro de `out_dir`, y el manifiesto guarda nombres de archivo, no rutas de tu
  disco.
- Los datos son sintéticos.
