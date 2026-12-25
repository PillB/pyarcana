# Requisitos de accesibilidad

El informe es texto con estructura, para que un lector de pantalla pueda recorrerlo.

- Los títulos del DOCX usan los estilos `Heading 1` y `Heading 2`, no negrita: así aparecen en el
  panel de navegación y un lector de pantalla puede saltar entre secciones. `manifest` lo comprueba
  con `docx_heading_1`.
- La Tabla 1 tiene una fila de encabezado: `Región`, `n`, `Mediana`.
- Un dato que falta se escribe `—` y un límite lo explica en palabras, no con un color.
- El PDF tiene capa de texto: se puede seleccionar, buscar y leer en voz alta. Un PDF que es solo
  imagen marca `needs_ocr`.
- Esto no es una auditoría WCAG completa: no revisa contraste, orden de lectura del PDF ni texto
  alternativo de figuras, porque el informe no tiene figuras.
