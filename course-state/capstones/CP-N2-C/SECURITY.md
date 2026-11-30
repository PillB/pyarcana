# Requisitos de seguridad

El paquete lee dos archivos locales y no escribe archivos ni usa la red. Solo usa la biblioteca
estándar.

## Controles obligatorios
- No hay claves ni contraseñas en el código ni en los datos.
- `cargar` valida las columnas de cada CSV y lanza `ValueError` si no son las esperadas.
- Un destinatario solo se usa si su dominio es exactamente uno de la allowlist y está activo: un
  dominio que solo *contiene* el permitido se rechaza.
- No hay paso de envío. El código no importa `smtplib` y el borrador tiene `sent` en `False`.
- Una falla transitoria se reintenta como mucho `MAX_INTENTOS` veces; una permanente no se
  reintenta.
- Los datos son sintéticos.
