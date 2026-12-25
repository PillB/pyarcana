# Requisitos de accesibilidad

El paquete no tiene interfaz gráfica: su salida es un dict y texto. Por eso no tiene botones que
revisar con teclado.

- Cada estado se nombra en texto (`success`, `pending`, `expired`, `blocked`, `skipped`), no con
  un color ni un ícono.
- El informe es texto plano, una línea por región, con la unidad (`PEN`) escrita.
- Cada línea del log empieza con el nombre del paso, para que se pueda buscar.
- Esto no es una auditoría WCAG: no hay página web que auditar. Si agregas un panel para aprobar,
  sus controles deben poder usarse con teclado y tener nombre accesible.
