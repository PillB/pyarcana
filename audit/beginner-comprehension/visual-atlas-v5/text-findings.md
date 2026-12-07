# Hallazgos sobre el texto del curso (S01–S15), recogidos al diseñar las figuras

Cada punto lo anotó quien diseñó la figura al leer el párrafo y ejecutar su código. **No están revisados ni corregidos en las lecciones**: son candidatos para la ronda editorial (writing_rules.md). Los marcados en las figuras como contradicción del texto aparecen también en la tarjeta del atlas.
Total: **165** hallazgos en 63 bloques.


## S01 · Dos equipos, dos unidades, una nave perdida (`S01-repro-two-machines`, ¶2)
- Pie de la figura actual: «Un entorno recién creado llega vacío». Medido con python3.12 -m venv: site-packages contiene pip (pip-24.0). Proponer «llega sin requests» o «solo con pip».
- Párrafo 1: «Cada una crea su propio entorno aislado» llega antes de que el párrafo 2 defina entorno virtual; se entiende por el adjetivo, pero conviene un «(lo verás en el párrafo siguiente)» o mover la definición.
- Párrafo 2: «requirements.txt es la lista escrita de cuáles son y en qué versión»: correcto, pero ningún párrafo del bloque dice dónde queda anotada la versión de Python (3.12), que la lista no fija. La figura A lo dice en su recuadro de ruptura; el texto debería decirlo también.

## S01 · Dos equipos, dos unidades, una nave perdida (`S01-commit-push-clone`, ¶4)
- Párrafo 3: «Cada punto guardado del historial es un **commit**» — no dice que el commit queda en tu computadora hasta hacer push; «push/empujar» no aparece en el párrafo, aunque el pie de la figura actual lo usa. Término viudo en la figura (A1).
- Párrafo 3: «Cuando quieres que alguien revise tus cambios antes de integrarlos, abres un **pull request**» — omite que esos cambios deben ser commits ya empujados en una rama; sin esa condición el lector puede creer que el PR sube archivos. «integrar» tampoco se glosa.
- Párrafo 3: «Copiarla desde un servidor como GitHub se llama **clonar**» — conviene decir «con todo su historial» (el párrafo 1 dice «copia completa», lo que ayuda, pero aquí se pierde el matiz).

## S01 · Dos equipos, dos unidades, una nave perdida (`S01-terminal-shell-venv`, ¶3)
- Párrafo 2: «la **terminal** es la ventana de texto donde le das órdenes» — no dice quién recibe esas órdenes. La figura actual y las tres opciones necesitan la palabra «shell»; el texto no la define en este bloque (B7/A1 de writing_rules: término viudo). Proponer una cláusula: «dentro corre la shell, el programa que lee cada orden».
- Párrafo 2: no dice cómo abrir la terminal en cada sistema. Para el público objetivo (sin experiencia) falta ese primer paso; hoy lo da solo la figura.
- Párrafo 2: «Es un directorio aislado, asociado al intérprete con el que lo creaste» — correcto; conviene añadir que activarlo no crea archivos (solo cambia qué python responde), porque las opciones B y C lo muestran y el texto no lo dice.

## S01 · Terminal y shell: dónde escribes y quién obedece (`S01-new-b2`, ¶3)
- El párrafo 2 dice «Ahora abre la terminal de tu computadora» sin explicar cómo; las instrucciones por sistema («pulsa la tecla Windows, escribe PowerShell…») aparecen recién en el bloque 10, «Componentes del stack que vamos a instalar». Para quien nunca abrió una terminal, esa instrucción llega ocho bloques tarde.
- El párrafo 1 afirma: «Ana abre Terminal en macOS y ve `$`». En macOS (zsh, la shell por defecto desde Catalina) el prompt termina en `%`, no en `$`; `$` es lo típico de bash en Linux. Sugerencia: «ve un prompt que termina en `%`» o cambiar el ejemplo a Linux.
- Falta el caso frecuente de Windows sin Python: escribir `python` puede abrir la Microsoft Store o mostrar «Python was not found…» en lugar del error habitual de comando no reconocido. Una línea en el párrafo 2 evitaría que se tome por una avería.

## S01 · El intérprete Python y el REPL (`S01-repl-vs-script`, ¶3)
- Párrafo 3: «Guarda `print("Hola desde mi primer script")` en `hello.py`», pero en este punto el curso todavía no ha enseñado a crear ni guardar un archivo de texto (VS Code se instala en el bloque 10). Falta decir con qué programa se crea el archivo y en qué carpeta, que además debe ser el cwd desde el que se lanza.
- Párrafo 1: «vuelves al prompt de la shell (`$` o `PS>`)». En macOS con zsh el prompt termina en `%`; y en PowerShell el prompt real es `PS C:\ruta>`, no `PS>`.

## S01 · El intérprete en la terminal (comandos de verificación) (`S01-new-b4`, ¶1)
- La transcripción del bloque muestra `$ python3` seguido directamente de `>>> 2 + 2`; en pantalla aparecen antes dos líneas de cabecera («Python 3.12.3 (main, …) … Type "help", …»). Un principiante que compara línea a línea puede creer que algo salió mal. Sugerencia: añadir `Python 3.12.3 (...)` y `...` en la transcripción.
- Párrafo 1: «configura el alias/PATH» usa PATH antes de que el curso lo defina (se define en el bloque 5, «Terminal, rutas y códigos de salida»).

## S01 · Terminal, rutas y códigos de salida (`S01-new-b5`, ¶3)
- Los párrafos 0 y 1 de este bloque repiten casi palabra por palabra el párrafo 1 del bloque 8 («No confundas el directorio de trabajo actual… / Puedes estar en `~/proyectos/python-ds-journey` y aun así fallar `python`…»). Dos explicaciones idénticas en bloques separados por tres secciones sugieren que una debería apuntar a la otra.
- Párrafo 2: «lee `$?` en bash/zsh» no dice que hay que hacerlo inmediatamente después de la orden; cualquier orden intermedia (incluso otro echo) reemplaza el valor.
- Párrafo 4 (sys.executable, `import requests`, ModuleNotFoundError) usa pip, paquetes y entornos antes de que el bloque «pip: instalar en el Python correcto» los presente; está fuera de lugar en un bloque sobre códigos de salida.

## S01 · cwd, PATH y códigos de salida en la shell (`S01-cwd-path`, ¶2)
- Párrafo 1: «Python en el PATH y un `FileNotFoundError` al abrir un script casi siempre es cwd incorrecto». Ejecutar `python analisis.py` desde otra carpeta no produce FileNotFoundError, sino «python3: can't open file '…': [Errno 2] No such file or directory» y código 2; FileNotFoundError aparece cuando el script, ya en marcha, abre un archivo de datos con ruta relativa (verificado: open('datos.csv') → FileNotFoundError, código 1). Conviene nombrar los dos casos.
- El paso (3) del diagnóstico («¿el proceso salió con 0?») no dice cómo comprobarlo en PowerShell, aunque el paso (2) sí da `Get-Location`.

## S01 · Componentes del stack que vamos a instalar (`S01-new-b10`, ¶1)
- Párrafo 6: «el editor debe abrir desde `code` o desde el menú de VS Code». En macOS el comando `code` no existe hasta ejecutar «Shell Command: Install 'code' command in PATH» desde VS Code; un principiante que pruebe `code` verá «command not found» y puede creer que la instalación falló.
- El párrafo 3 explica cómo abrir la terminal, pero el bloque 2 ya pidió abrirla y escribir órdenes; la instrucción llega ocho bloques tarde (ver el hallazgo de S01-new-b2).
- Párrafo 1 (frontera de dependencias: venv, conda, uv, Poetry, PDM) aparece antes de que el curso explique qué es un entorno virtual en detalle; en un bloque de instalación del día 1, cinco nombres de herramientas que no se usarán aumentan la carga.

## S01 · Mapa rápido Windows · macOS/Linux (día 1) (`S01-new-b11`, ¶2)
- Párrafo 1: «Dónde estoy: `pwd` vs `Get-Location`». En PowerShell `pwd` también funciona (es un alias de Get-Location), así que presentarlo como diferencia puede hacer creer que `pwd` fallará en Windows.
- Falta el tropiezo más común de Windows en este mapa: `.venv\Scripts\Activate.ps1` puede rechazarse por la directiva de ejecución de PowerShell («running scripts is disabled on this system»). Si el bloque de venv no lo trata, conviene mencionarlo aquí.
- El mapa se presenta antes del bloque «Entornos virtuales con venv»: «Activar venv» y «pip atado» se usan aquí antes de haberse enseñado a crear el entorno.

## S01 · Antes de crear .venv: qué problema resuelve (`S01-new-b12`, ¶2)
- Párrafo 0: «arreglar uno puede romper el otro» es la afirmación central, pero ningún párrafo dice cómo ocurre (pip desinstala la versión anterior al instalar otra en el mismo lugar). Una frase bastaría: «pip quita 2.31.0 para poner 2.32.3».
- Párrafo 2: «actívala con el comando de tu sistema» remite al «Mapa rápido Windows · macOS/Linux», pero no lo nombra; un aprendiz que llega por búsqueda no sabe dónde está el comando. Sugerencia: citar el bloque por su título.

## S01 · pip: instalar en el Python correcto (`S01-new-b16`, ¶1)
- Párrafo 1: «Después, `python -m pip freeze > requirements.txt` guarda la lista instalada» adelanta freeze, que el bloque «pip, freeze y requirements.txt» explica dos bloques después; aquí aparece sin explicar `>` (redirección) ni que la lista incluirá dependencias no pedidas (certifi, urllib3…).
- Párrafo 3: «el archivo declaró una versión, pip la instaló» — en este bloque no se usa ningún archivo (se instala con `requests==2.32.3` en la línea de comandos); «el archivo» confunde. Sugerencia: «el comando pidió una versión».
- Párrafo 0: «en lugar de confiar en un `pip` separado» no dice por qué el `pip` separado puede ser de otro Python (lo busca la shell en el PATH). Una cláusula bastaría y reutiliza lo enseñado en el bloque de PATH.

## S01 · pip, freeze y requirements.txt (`S01-new-b18`, ¶2)
- Párrafo 1: concentra «snapshot reproducible», «lockfile», «hashes», «resolución completa», «firma paquetes» y tres herramientas (Poetry, PDM, uv lock) en una frase para un público sin experiencia; ninguno de esos términos se glosa. Sugerencia: glosar «hashes» y mover Poetry/PDM/uv a una nota opcional.
- Párrafo 1: «snapshot reproducible muy útil para clonar el entorno de un analista» puede leerse como «copia el entorno completo», que el propio párrafo niega al final (no Python, no plataforma). Sugerencia: «reproduce las versiones de paquetes».
- Párrafo 2: el flujo dice «hacer commit del archivo», pero el commit se enseña en el bloque 20+; en el bloque 18 el aprendiz todavía no sabe qué es un commit.

## S01 · Git conserva cambios elegidos, no cualquier borrador (`S01-new-b20`, ¶2)
- Párrafo 2: «el resultado correcto coloca el archivo entre los cambios elegidos para guardar» no dice cómo se llama esa lista en pantalla («Changes to be committed» o su traducción); el aprendiz que no lee inglés no sabe qué buscar.
- Párrafo 1: «git add README.md elige ese cambio» es correcto, pero no avisa de que git add no imprime nada; varios principiantes interpretan el silencio como fallo.

## S01 · Git: commits y lectura de diffs (`S01-new-b24`, ¶4)
- Párrafo 3: «`git diff` muestra cambios *sin* stage» usa «stage» como término sin glosa; el bloque 20 enseñó «elegido para el próximo punto guardado» y «--staged». Sugerencia: «cambios todavía no elegidos con git add».
- Párrafo 3: «`git show` el último commit» es exacto solo sin argumentos (HEAD); conviene decir «`git show` sin argumentos muestra el último commit».
- Párrafo 2: «Antes del primer commit, elige conscientemente la identidad» llega después de que el código del bloque ya hizo commits en bloques anteriores (bloques 20–22 piden `git commit`); el orden puede sorprender a quien ya hizo commits con otra identidad.

## S01 · Ramas, Pull Requests y recuperación segura (`S01-new-b27`, ¶6)
- Párrafo 5: «`git reset --hard` devuelve todos los archivos al último commit y borra lo no confirmado sin dejar copia» es inexacto: los archivos no rastreados sobreviven (verificado: tras `git reset --hard`, `git status --short` sigue mostrando `?? notas.txt`). Sugerencia: «devuelve los archivos que Git sigue al último commit y borra sus ediciones sin dejar copia; los archivos nuevos no rastreados quedan».
- Párrafo 5: «Cuando dudes, prefiere `git stash` a `restore` y a `reset --hard`: es la única de las tres que conserva el trabajo» — sin `-u`, stash no conserva los archivos nuevos; la frase puede leerse como «conserva todo».
- Párrafo 5: «El archivo vuelve a la última versión confirmada o staged» mezcla «staged» (inglés, sin glosa) con el vocabulario del bloque 20 («elegido para el próximo punto guardado»).
- Párrafo 1: «déjalo sin README, `.gitignore` ni licencia iniciales» describe un formulario de GitHub que no tiene figura ni captura; sería candidato a un esquema de interfaz propio.

## S01 · VS Code y Ruff como calidad mínima (`S01-new-b32`, ¶3)
- Párrafo 1: «la línea que muestra el panel» — el bloque no tiene panel visible en ese punto (el código del bloque es el pyproject.toml con output «All checks passed!»); «el panel» es ambiguo para un aprendiz. Sugerencia: «la línea de salida que acompaña al código».
- Párrafo 1: «select = ["E", "F", "I"] (pycodestyle errores, pyflakes, isort)» nombra tres herramientas que el aprendiz no conoce; conviene decir qué revisa cada letra (estilo, errores probables, orden de imports).
- Párrafo 0: «detectan … sintaxis sospechosa y orden inconsistente antes de pedir tiempo a un revisor» — «revisor» remite al PR, que se enseña antes; correcto, pero «orden inconsistente» no dice orden de qué (imports).

## S01 · Archivos de calidad: ignore, secretos y README (`S01-new-b34`, ¶2)
- Párrafo 2: la salida citada `.gitignore:5:.env    .env` usa espacios, pero Git separa con un tabulador (verificado: `cat -A` muestra `.env^I.env`). Al copiarla no cambia nada, pero un aprendiz que compare carácter a carácter puede ver otro ancho. Sugerencia: «separados por un tabulador».
- Párrafo 1: «rotarlo (cambiar la clave en el proveedor)» — «proveedor» no se ha definido; conviene «el servicio donde creaste la clave (por ejemplo, la página de tokens de GitHub)».
- Párrafo 3: el README se describe con siete elementos (título, propósito, CP-N1-A, instalación, uso, nota de seguridad, datos sintéticos, diccionario) en un párrafo; sería más fácil de seguir como lista de comprobación.

## S02 · Cuarenta y dos, con y sin comillas (`S02-new-b0`, ¶2)
- Párrafo 0: «para Python son habitantes de mundos distintos» es una metáfora sin contenido operativo; la figura A la sustituye por operaciones concretas.
- Párrafo 2 menciona `-3**2`, `//` y `NameError` antes de enseñarlos: cuatro conceptos adelantados en el bloque de apertura aumentan la carga. Sugerencia: moverlos a T3-A.
- Párrafo 1: «Escribir uno por el otro es el error más frecuente de las primeras semanas» es una afirmación empírica sin fuente.

## S02 · Literales y tipos básicos (`S02-new-b3`, ¶2)
- Párrafo 3 mezcla cuatro ideas de distinto nivel: type(x).__name__, el operador punto, los métodos y una «nota avanzada» sobre bool como subtipo de int. Es mucho para un bloque de literales; la nota avanzada podría ir a T1-B o a un desplegable.
- Párrafo 1: «float (punto flotante…)» no explica qué significa «punto flotante»; basta con «número con decimales (aproximado)».
- El code_excerpt asigna `monto_soles = 150.5  # float (¡aún no Decimal!)`, pero el bloque 0 ya afirmó que los montos usan Decimal «desde el principio»: tensión que conviene resolver con un nombre neutral (p. ej. `peso_kg`).

## S02 · Ver el valor con `repr()` (`S02-new-b4`, ¶1)
- Párrafo 0: «muestra el valor de forma precisa» es vago; lo concreto es «conserva las comillas de los textos y hace visibles los espacios de sus bordes», que la misma frase ya dice: puede eliminarse lo primero.
- El code_excerpt no incluye ningún print sin repr, así que la afirmación «pueden parecer casi iguales» no se puede observar en el ejemplo. Añadir print(valor_texto) haría observable el problema.

## S02 · Identidad, mutabilidad y copias superficiales (`S02-truthiness`, ¶5)
- El id de la figura («S02-truthiness») y su caption hablan de ausencia/cero/vacío, pero el bloque trata identidad y copias: «Identidad, mutabilidad y copias superficiales». Hay que renombrar la figura o moverla a S03.
- Párrafo 2: «(¿mismo objeto en memoria?)» introduce «memoria» sin glosa para quien solo terminó S01; la figura usa «objeto» y flechas, que bastan.
- Párrafo 3 tiene 9 oraciones con 6 términos nuevos (inmutable, lista, alias, copia superficial, append, copy): segmentarlo en dos párrafos reduciría la carga.

## S02 · Operadores y precedencia (`S02-new-b15`, ¶3)
- Párrafo 0: «escrita en Nairobi, Toronto o Lima» no aporta nada a la idea; es decoración.
- Párrafo 1: «cociente redondeado hacia −∞» usa notación matemática (−∞) que un principiante probablemente no lee; «hacia el entero de abajo» es equivalente y más claro.
- Párrafo 3: «Si escribes base + base * 0.18, la precedencia de * ya resuelve esa expresión» es confuso: no dice cuál es el resultado ni por qué conviene escribir paréntesis de todos modos.

## S02 · Decimal para dinero y redondeo (`S02-decimal-rounding`, ¶3)
- Párrafo 2 define «módulo» y «biblioteca estándar» en medio de la explicación de Decimal: dos definiciones nuevas interrumpen la idea principal (construir desde str). Conviene moverlas a una frase previa.
- Párrafo 3: «redondeamos en cada límite de negocio cuya regla exija mostrar o guardar un monto» es abstracto para un principiante; el código de ejemplo (100.00) no produce ningún redondeo visible, así que no lo demuestra.
- El código usa subtotal 100.00: IGV 18.00 y total 118.00 salen exactos, por lo que quantize no tiene efecto observable. Un subtotal como 12.25 (IGV 2.2050 → 2.20) haría visible el redondeo.

## S02 · Construir un mensaje con una f-string (`S02-fstring-parts`, ¶2)
- Párrafo 3 introduce `{valor!r}` y `repr(valor)` sin ejemplo de salida en el texto; el bloque 4 («Ver el valor con repr()») ya lo enseñó, así que convendría citarlo («como viste en…»).
- Párrafo 2: «muestra {monto:.2f} con dos posiciones decimales» no aclara que Decimal("99.5") se muestra como 99.50 (añade un cero); la salida concreta ayudaría.

## S02 · Entrada/salida: input, print y f-strings (`S02-capture-interpret-report`, ¶4)
- Párrafo 1: «en muchos campos de formulario, la entrada también llega como texto, aunque otras fuentes pueden entregar tipos distintos» añade una salvedad que un principiante no puede usar todavía; puede eliminarse.
- Párrafo 5 pide predecir `type(input(...)).__name__`: encadena tres ideas (input, type, __name__) en una expresión; separarla en dos líneas (como hace la opción B) la haría legible.

## S02 · Del texto original al valor interpretado (`S02-new-b21`, ¶6)
- El ejemplo puede inducir la idea de que strip() es necesario para que int() funcione, pero int(" 34 ") ya devuelve 34: int tolera espacios en los bordes. Conviene decir que _clean sirve para guardar y mostrar el texto normalizado, o usar un caso en el que strip sí importe (comparar textos).
- Párrafo 1 define «parser» y luego no vuelve a usar la palabra en el bloque: término nuevo sin función.
- Párrafo 4: «No afirmes parentesco real a partir de dos apellidos» aparece sin contexto en un bloque de conversión de tipos; parece un resto de otra versión.

## S03 · Comparaciones y el operador in (`S03-new-b2`, ¶3)
- Párrafo 2: «Un **`set`** reúne valores distintos y sin repetir» — «distintos y sin repetir» dice lo mismo dos veces y no explica qué pasa si se repite (se guarda uno solo). Verificado: {"R-NORTE", "R-SUR", "R-CENTRO", "R-SUR"} tiene 3 elementos.
- Párrafo 3 mete en un solo párrafo is vs ==, la reutilización de enteros pequeños y un SyntaxWarning de Python 3.12: tres ideas avanzadas para un alumno que acaba de ver ==. El aviso de 3.12 es un detalle de versión con riesgo de deriva.
- Párrafo 1: «En intake, comparas…» usa «intake» (término de la casa, regla A4) sin glosa en este bloque.

## S03 · Qué es verdadero en un if (y qué no es “ausente”) (`S03-new-b5`, ¶3)
- Párrafo 3 mete tres ideas nuevas (cortocircuito, que and/or devuelven un operando y la prioridad not > and > or) en un solo párrafo, cuando el alumno conoció and/or en este mismo bloque. «0 and 99 produce 0» se afirma sin explicar por qué (0 es falsy, así que and se detiene y lo devuelve).
- Párrafo 1: «Python evalúa la truthiness … al combinar condiciones con and y or» usa and/or antes de presentarlos (T1-A dijo «En T1-B conocerás and»), pero este bloque nunca los define explícitamente antes del párrafo 3.
- Párrafo 5: «Repetiremos los casos de forma explícita para que el flujo completo permanezca visible» es la misma frase de andamiaje que aparece en T2-A y T3-B: repetida literalmente en tres bloques.

## S03 · Ramas de decisión con if/elif/else (`S03-tri-state`, ¶2)
- Párrafo 4: «La primera puerta verdadera decide» repite casi literalmente el párrafo 1 («La primera condición verdadera gana») sin añadir ángulo nuevo (regla B7: re-enseñar con otro ángulo, no repetir).
- Párrafo 5: «Repetiremos los casos de forma explícita para que el flujo completo permanezca visible» es andamiaje sobre el código, no sobre la idea; un novato no sabe qué significa ‘el flujo completo’ aquí.
- La figura actual (caption/alt) habla de «puertas» de validación (campo, rango, permitido) que no corresponden al ejemplo de puntajes del bloque; si se conserva la figura, su texto debe referirse a puntaje.

## S03 · Orden de condiciones y ramas que nunca se tocan (`S03-guard-order`, ¶3)
- Párrafo 0: «Las guardas funcionan como el control de acceso de un edificio» usa «guarda» sin definirla antes de la analogía; el término técnico (condición que corta el caso temprano) debería glosarse en la misma frase (regla A1).
- Párrafo 0 trata del orden ausencia→rango (edad None), pero el ejemplo del bloque es x >= 0 / x > 5, sin None: la prosa y el código hablan de dos órdenes distintos; el alumno no ve ejecutado el primero hasta el contraejemplo siguiente.
- La figura actual dice «campo obligatorio ausente → reject», que contradice la política de S03 (ausencia → review). Si se conserva, debe corregirse.

## S03 · Reglas de dominio: rangos y listas permitidas (`S03-new-b13`, ¶5)
- Párrafo 1 es muy largo (allowlist, set, dos catálogos distintos, el error del texto con separadores, review/reject, UPPER_CASE) y mezcla seis ideas; la advertencia sobre catálogos como texto pertenece al contraejemplo siguiente.
- Párrafos 2 y 4 nombran códigos NOT_IN_ALLOWLIST y OUT_OF_RANGE, pero el código del bloque no produce ningún código: solo resultado_N con accept/review/reject. El alumno no ve dónde vive ese código hasta T3-B.
- Párrafo 0: «El rango imposible suele justificar reject» llama ‘imposible’ a lo que el código trata como fuera de política (15 años es posible, pero no admitido por 18 <= edad <= 65). Mejor «fuera de rango», que coincide con OUT_OF_RANGE.
- Párrafo 3: «es un valor alejado de lo habitual que una persona debe revisar» introduce una tercera causa de review (valores atípicos) que el ejemplo no implementa.

## S03 · Tablas de decisión expresadas con if/elif/else (`S03-new-b16`, ¶3)
- Párrafo 2: «Traduce … las filas intermedias a elif» sugiere una rama por fila, pero el código del bloque une NOT_IN_ALLOWLIST (fila propia en la tabla) con MISSING/NEEDS_REVIEW en el mismo elif. La frase siguiente («Agrupa con or…») lo permite, pero no dice que se agrupan filas distintas, no solo los códigos de una fila.
- El código del bloque tiene condiciones de unos 90 caracteres en una sola línea (elif codigo == "MISSING" or …), que en móvil obligan a desplazarse horizontalmente; partirlas con paréntesis da la misma salida (verificado).
- Párrafo 5 repite la frase de andamiaje «Repetiremos los casos de forma explícita para que el flujo completo permanezca visible» de T2-A y T1-B.

## S03 · Invariantes: promesas que el dato debe cumplir (`S03-new-b17`, ¶5)
- Párrafo 1 enuncia el invariante como «una edad aceptada es un int entre 0 y 120», pero el código envía 0–17 a review (verificado: 0 → review, 17 → review). La prosa nunca explica la regla de 18, así que el alumno no puede predecir 0 → review con la frase dada.
- El código se titula invariante_contacto.py, pero trata de edades, no de contacto.
- Párrafo 1 introduce «invariante», «especificación» y «etapa» en una sola frase larga; «especificación» se define dos frases después de usarse.

## S03 · Una regla con nombre: `def`, llamada y `return` (`S03-call-return`, ¶4)
- El bloque usa ALLOWED para el catálogo, mientras T1-A usa REGIONES_PERMITIDAS para el mismo catálogo de tres regiones: dos nombres para un concepto (regla A5).
- Política inconsistente sin aviso: aquí una región desconocida ("R-OESTE") va a reject, mientras T3-A enseña que un valor fuera del catálogo «suele ir a review» y su ejemplo envía R-FUERA a review. Conviene decir en el párrafo 4 o 5 que esta regla aplica la política estricta.
- Párrafo 0: «la repetición es el costo honesto de mantener visible cada ruta» es una justificación de diseño dirigida al autor, no al alumno.

## S04 · Cuando la tasa mejora sola porque el denominador encogió (`S04-denominator`, ¶4)
- Párrafo 3: «Los contadores suman exactamente el total de filas intentadas», pero el párrafo 2 solo nombra tres decisiones («aceptar, rechazar o revisar»). No dice en qué contador cae una fila que «falla antes de tiempo»; sin ese cuarto contador la promesa 2 no puede cumplirse. Conviene decirlo explícitamente (las opciones B y C lo dibujan como «! falla»).
- Párrafo 1: «centinela (`""`, `"END"`)» y «`None`» aparecen en el bloque 0 antes de que S04 enseñe while/centinelas; se entienden por contexto, pero «centinela» se marca en negrita como si quedara definido aquí.

## S04 · for, range y secuencias (`S04-loop-invariant`, ¶2)
- La figura de este bloque (id S04-loop-invariant) es la de denominadores y no ilustra `for`/`range`; o se reemplaza o se mueve al bloque «Contraejemplo: la tasa con el denominador de aceptados».
- Párrafo 3: «más adelante en el You Do» usa un término inglés de la plantilla didáctica que el estudiante no conoce; en otros bloques el curso dice «Tú haces».
- Párrafo 2: «producen enteros sin materializar una lista gigante» y «off-by-one clásico» son términos sin glosa en el primer uso.

## S05 · Definición, llamada y retorno (`S05-contract`, ¶2)
- La figura con id S05-contract (contrato de normalize_email, idempotencia) está colocada en «Definición, llamada y retorno»; su contenido corresponde a «Pre/postcondiciones y docstrings» o a «Contraejemplo: un normalizador que sigue transformando».
- Párrafo 3: «title-case» aparece glosado, pero «colapsa los espacios» no; y el código usa `" ".join(raw.strip().split())`, tres métodos que S07 explicará después, como reconoce el propio párrafo.
- Párrafo 4: «Un solo `return` temprano por caso de error de dominio» y «descompón (T3)» usan vocabulario (error de dominio, T3) que el estudiante no ha visto en este punto.

## S05 · Pre/postcondiciones y docstrings (`S05-contract-order`, ¶6)
- El docstring del ejemplo mezcla idiomas («Post: devuelve lowercased…», «Raises:») mientras el párrafo 3 pide documentar «en el idioma que use el proyecto, de forma consistente»; el ejemplo contradice la regla que ilustra.
- Párrafo 2: «la precondición exige que raw sea un texto», pero ninguna línea lo comprueba; con None la función lanza AttributeError, no el ValueError declarado. El texto lo insinúa («no se comprueba sola»), pero no dice qué error verá el estudiante.
- La precondición «no vacío tras strip» y la sección Raises «queda vacío» se solapan: la misma condición aparece como algo que quien llama debe garantizar y como algo que la función comprueba. Conviene decir que aquí la función actúa como frontera y valida su propia precondición.
- Párrafo 5: «gate mínimo» (en el mensaje del error) es un anglicismo sin glosa.

## S06 · Tres preguntas antes de abrir un archivo (`S06-three-structures`, ¶1)
- Párrafo 1: «un `set` responde pertenencia» usa «pertenencia» y `set` sin glosa; es el primer uso en el curso. Una frase como «un set es un conjunto sin orden ni repetidos» bastaría.
- Párrafo 5: «`CP-N1-B` es el segundo incremento del proyecto acumulativo del Nivel 1» es metainformación del curso dentro del bloque de teoría; distrae del modelo.
- Párrafo 4: «dos corridas den byte por byte el mismo archivo» supone una noción de bytes que el curso no trata hasta S07/S08.

## S06 · Diccionarios y pertenencia (`S06-list-vs-dict`, ¶2)
- La leyenda actual dice «cuesta un paso o un recorrido», pero el párrafo 2 dice «O(1) promedio: casi los mismos pasos»; la leyenda promete más que el texto.
- Párrafo 4 (fusión de configuraciones, referencias interiores compartidas) es un tema distinto de «diccionarios y pertenencia» y muy denso para el mismo bloque; candidato a bloque propio.
- Párrafo 1: «`dict(pares)` hace lo mismo con una lista de pares» no aparece en el código del bloque; el estudiante no ve su resultado.

## S06 · Una función pequeña donde se usa (`S06-key-lambda`, ¶2)
- Párrafo 2: «No lleva `return` ni admite un cuerpo de varias líneas» — con return dentro, Python da SyntaxError; el texto no dice qué ve el estudiante si lo intenta.
- Párrafo 3: «entregan a `sorted` la misma tupla» supone que el estudiante sabe que key devuelve una tupla por fila; el código nunca imprime esas tuplas (la opción B lo hace visible).

## S07 · Code points, normalización y casefold (`S07-nfc-nfd`, ¶1)
- Párrafo 1: «(“José” ≠ “José”)» presenta dos cadenas idénticas en pantalla; sin indicar que una está en NFD, el lector ve una contradicción. Mejor: «“José” (NFC) ≠ “Jose\u0301” (NFD)».
- Párrafo 2: «tu Jaccard o tu exact-match fallan en silencio» usa Jaccard y exact-match antes del bloque «Exacta y por tokens (Jaccard simple)»; también «tokenizar» sin glosa.
- Párrafo 1: «unidades abstractas» no ayuda a un principiante; «números que Unicode asigna a cada letra, signo o marca» sería más concreto.

## S07 · Cierre y puente a S08 (`S07-encoding-chain`, ¶2)
- Párrafo 2: «UTF-8 leído como latin-1 produce mojibake (`Ã±`)» es correcto, pero no advierte que la dirección inversa sí falla con UnicodeDecodeError; sin ese matiz, el estudiante puede generalizar «las malas lecturas nunca avisan».
- Párrafo 2: «el *manifest*» aparece sin glosa; el estudiante no sabe aún qué es.
- La leyenda actual usa «Latin-1» y el párrafo «latin-1»; conviene unificar la grafía.

## S08 · Dialectos, headers y tipos (`S08-quarantine-split`, ¶1)
- El párrafo 0 tiene unas 230 palabras y mezcla cinco ideas (fieldnames, revisión de encabezado, cuarentena con raw/parsed_row, None en filas desiguales, float vs Decimal). Conviene partirlo: la parte de float/Decimal podría ir al párrafo de dialectos o a un callout.
- «N1-B» aparece en el párrafo 1 sin glosa en este bloque («en N1-B»); un principiante no sabe que es un nivel del gate.

## S08 · Reconciliación y manifest de corrida (`S08-reconcile`, ¶2)
- «El bloque ejecuta solo la fuente válida y muestra como comentario la última línea que produciría la fuente rota»: el comentario del código dice «build_manifest(broken) terminaría con», pero la función exige dos argumentos (sources, run_id); llamada así daría TypeError, no el ValueError del comentario. Sugerencia: «build_manifest(broken, run_id)».
- El párrafo 1 tiene 9 oraciones con tres ideas distintas (dos niveles, límite de la suma, falla cerrada); la parte de identificadores no tiene código que la respalde en este bloque.

## S09 · Fronteras de recuperación y cleanup (`S09-failfast`, ¶3)
- Párrafo 1: «tragues `Exception`», «re-raise», «on-call» y «mentir al on-call» son jerga sin glosa para un principiante («on-call»: la persona de guardia que atiende fallas).
- Párrafo 1 da «encoding vacío» como ejemplo de fatal, pero el código del bloque solo muestra «delimiter vacío»; conviene usar el mismo ejemplo.

## S09 · Traceback y debugger (`S09-error-boundary`, ¶1)
- La figura actual y su caption no corresponden a este bloque (hablan de from None y capas de captura); revisar si pertenecen a otro bloque de S09.
- Párrafo 1: «coloca breakpoint() antes de la línea sospechosa» no dice que en Python 3.12 pdb se detiene en la línea siguiente y en 3.13 en la propia línea de breakpoint(); un aprendiz con 3.13 verá otra línea tras «->».
- Párrafo 0 usa «frame» sin glosa; un principiante necesita «frame: cada llamada abierta que aparece en la traza como File ..., line ..., in ...».

## S10 · Layout src, pyproject.toml y builds (`S10-package-layout`, ¶1)
- Párrafo 3: «`python -c "import sys; print(sys.path[0])"` muestra la carpeta que Python revisa primero». Con -c, sys.path[0] es la cadena vacía y el comando imprime una línea en blanco (verificado en 3.12). Sugerencia: «imprime una línea vacía, que significa la carpeta actual», o usar `python -c "import familiarity_core; print(familiarity_core.__file__)"`, que muestra directamente qué archivo se importó.
- Párrafo 0: «build backend» se glosa, pero «editable» y «venv» se explican recién en párrafos posteriores aunque el párrafo 2 ya los usa; revisar orden.
- Párrafo 2: «el instalador aborta (fail-closed)» usa jerga en inglés sin glosa.

## S10 · Archivo/env/flags y precedencia (`S10-config-precedence`, ¶1)
- Párrafo 3: «Casos de borde: `None` en flags significa «no pasado» y no pisa env». El código filtra None en todas las capas, no solo en flags; y un string vacío ('') sí pisa (verificado). Si el CLI recibe la variable de entorno vacía, el resultado es log_level=''. Vale la pena una frase.
- Párrafo 1: «*env* — *environment*, las variables de entorno — con *nulls*» mezcla tres términos en inglés en una línea; «nulls» no se ha definido (en Python es None).

## S11 · Contraejemplo: el repr de la dataclass escribe datos personales en el log (`S11-fstring-dataclass-repr`, ¶1)
- Párrafo 0: «Una f-string ... pide a c su texto con str(c), y la dataclass responde con ese mismo repr»: correcto, pero falta el eslabón «porque la dataclass no define __str__»; sin él, un aprendiz no sabe por qué str y repr coinciden.

## S11 · Invariantes y estados válidos (`S11-invariant-where`, ¶1)
- Párrafo 0 mezcla tres glosas en una sola oración («set de resolución», «ValueError, la excepción de Python que indica un valor inválido») y la gramática queda confusa: «hace más daño que un ValueError temprano, la excepción de Python que...».
- Párrafo 3: el ejemplo Transaction no está en el código de este bloque (solo ClientRecord); aparece en el contraejemplo siguiente. El aprendiz lee «Caso sintético PE: ... acepta» sin poder ejecutarlo aquí.
- Párrafo 3: «`amount` es un `Decimal` **positivo**, el tipo de Python para decimales exactos» — la aposición se pega a «positivo» y parece definir «positivo»; mover la glosa junto a Decimal.

## S12 · requests/responses, status y JSON (`S12-request-lifecycle`, ¶1)
- El párrafo 0 mezcla tres glosas en una sola oración («síncrono (que espera…)», «GET/POST (los verbos…)», «JSON, el formato…»): carga alta para un principiante; conviene partirla.
- El caption actual («Cada etapa tiene su excepción. Confundirlas hace que un JSON roto se reintente como si fuera la red») habla de reintentos, que este bloque solo menciona y T1-B desarrolla.

## S12 · Timeout, paginación, retry/backoff y rate limit (`S12-retry-or-not`, ¶2)
- El párrafo 1 dice «Otros **5xx** pueden reintentarse en producción con límite, pero el contrato de ejercicios usa `{429, 503}`», pero el caption y la figura actuales muestran «status 5xx → retry acotado»: la figura publicada contradice al párrafo.
- «DLQ» aparece en la figura actual sin definición previa en el curso.

## S12 · Contraejemplo: un id con SQL devuelve todas las filas (`S12-fstring-sql`, ¶2)
- El párrafo 1 afirma «Quitar la comilla con replace cambia el dato (un apellido como D'Ángelo deja de encontrarse)» sin que el ejemplo lo muestre; ejecutado: replace devuelve [] y el marcador [('C004',)]. Vale la pena añadirlo al código o a un We Do.

## S13 · Normalización, blocking y entity resolution (`S13-blocking`, ¶2)
- Párrafo 3: «el registro cae en un bloque distinto al de «Ana M. Quispe R.»». Es cierto, pero «Ana M. Quispe R.» tampoco cae en quispe|lima: block_key da «m.|lima». Ninguno de los dos registros de apertura llega al bloque del apellido; vale la pena decirlo explícitamente.
- La figura publicada contradice el párrafo 3: dibuja a ambos registros en quispe|lima.

## S13 · Contraejemplo: la mezcla de ER y relación decide la identidad (`S13-two-scores`, ¶2)
- El párrafo 1 dice «sus cortes se explican en T3-B», pero el contraejemplo depende de ellos (0.8); conviene citar al menos «0.8 = accept_pair» aquí para que el lector pueda verificar el «cruza el umbral».
- El título de la figura actual («Dos puntajes que se muestran aparte…») no corresponde a la tesis del bloque (qué score decide).

## S14 · Creación, indexación y máscaras (`S14-view-scope`, ¶3)
- El id de la figura («S14-view-scope») y su caption tratan de vistas, mientras que el bloque (T1-B) es de máscaras y pospone las vistas a T3-A. Hay riesgo de que se repita con S14-view-vs-copy.
- El párrafo 1 dice que el IndexError «nombra el eje que no cuadra»: es cierto («along axis 0; size of axis is 4 but size of corresponding boolean axis is 3»), pero el ejemplo imprime solo type(e).__name__ y el aprendiz no llega a ver ese mensaje.

## S14 · Broadcasting y compatibilidad de shapes (`S14-broadcast-stretch`, ¶1)
- El alt actual dice «los mismos pesos 0.5 y 2.0», pero el código y la figura usan 0.6 y 0.4.
- Párrafo 0: «reutiliza sin copiar el eje de tamaño 1, o el eje ausente, a lo largo del otro» es una oración difícil para un principiante; conviene un ejemplo concreto en la misma oración (la figura A lo hace).

## S14 · Views/copies y mutabilidad (`S14-view-vs-copy`, ¶3)
- Párrafo 0: «Un **view** comparte memoria con el array base (`arr.base is not None` a menudo)». La regla «a menudo» es imprecisa; el ejemplo imprime vista.base is raw, que es la prueba directa. Conviene alinear el texto con lo que el código muestra.
- El caption actual («…por eso cuesta memoria — el precio de no afectar al original») introduce el coste de memoria, que el párrafo no trata.

## S14 · NaN, inf y estabilidad numérica (`S14-nan-propagation`, ¶1)
- El caption actual afirma que «nanmean lo deja fuera y devuelve 2.0», cierto solo para [1, nan, 3]; con el array del bloque ([1, nan, 3, inf]) np.nanmean devuelve inf. El caption puede inducir el error.
- Párrafo 1: «Si no es semántico, falla de forma segura» usa «semántico» sin glosa; un principiante no sabrá qué significa que un inf «sea semántico».

## S15 · Series, DataFrame e Index (`S15-dataframe`, ¶1)
- El párrafo 0 afirma que «si sumas dos Series con índices distintos, pandas alinea por etiqueta… y pone NaN», pero el código del bloque no lo demuestra; sería útil añadir s1 + s2 y s1.add(s2, fill_value=0) al ejemplo.
- La figura actual adelanta el problema de la coma decimal (bloque siguiente) y el caption actual dice «el Index es la columna que no es una columna», una paradoja que confunde más de lo que aclara.

## S15 · Lectura CSV/Excel y opciones del parser (`S15-dtype-contract`, ¶1)
- Párrafo 0: «Los totales no se pueden sumar, aunque el head() se vea bien». En pandas 3.0.5, monto.sum() sobre la columna str no falla: concatena ('15,50SIN_DATO22,10'). Conviene decir «sum() no suma: pega los textos», que es más exacto y más alarmante.
- Párrafo 1: «el parámetro decimal es el camino idiomático cuando no hay comas de miles». Verificado: decimal=',' solo no basta si hay un marcador como SIN_DATO; monto sigue siendo str hasta declarar na_values.
- El caption actual («Un dict columna→tipo no comprueba que la columna exista») es cierto (verificado), pero la figura no lo muestra.
