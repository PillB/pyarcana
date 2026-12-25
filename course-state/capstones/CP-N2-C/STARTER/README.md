# CP-N2-C — por dónde empezar

Tu archivo es `rpa.py`, en esta carpeta. Ya tiene las funciones declaradas: escribe el cuerpo de
cada una según `../BRIEF.md`. Si hiciste los You Do de S22 y S26, puedes partir de tu
verificación de destinatario, tu clave de idempotencia y tu máquina de estados.

`cp_n2_c.py` ya no es tuyo: solo apunta a `rpa.py`, porque la interfaz se llama `rpa.run`.

Verifica con `python3 tests/test_demo.py` desde la raíz del paquete. Las pruebas revisan tu
archivo, no la referencia: al principio fallan todas, y cada fallo dice qué función escribir.

La solución de referencia está en `../reference/rpa.py`. Léela solo para comparar cuando tus
pruebas pasen.
