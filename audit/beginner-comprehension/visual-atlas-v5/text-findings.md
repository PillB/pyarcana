# Hallazgos sobre el texto del curso (S01–S15), recogidos al diseñar las figuras

Cada punto lo anotó quien diseñó la figura al leer el párrafo y ejecutar su código. **No están revisados ni corregidos en las lecciones**: son candidatos para la ronda editorial (writing_rules.md).
Total: **364** hallazgos en 142 bloques.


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

## S01 · Entornos virtuales con venv (`S01-new-b14`, ¶3)
- Párrafo 0: «Con `python -m venv .venv` creas esa frontera». Antes de activar, en macOS/Linux el comando es `python3 -m venv .venv` (así lo escribe el propio bloque de código) y en Windows `py -m venv .venv`. El `python` a secas del párrafo contradice el código del mismo bloque.
- Párrafo 2: «Si rompes el entorno, no “reparas a mano” `site-packages`: borras `.venv` y la recreas desde los archivos versionados». No nombra ningún archivo; el lector aún no conoce requirements.txt, que llega en el bloque 18. Conviene nombrar el archivo o adelantar una glosa, y dar la orden para borrar en cada sistema.
- Párrafo 2: nada en el bloque advierte que mover o renombrar la carpeta del proyecto deja el prompt en (.venv) con otro Python. Es el fallo silencioso más común y la doc oficial lo cubre («not considered as movable or copyable»).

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

## S02 · Inspección, conversión y validación (`S02-new-b6`, ¶4)
- Párrafos 2 y 3 repiten la misma idea casi con las mismas palabras: «`int(" 19 ")` funciona, porque `int` tolera espacios en los bordes» (párrafo 2) y «`int()` ya ignora los espacios de los bordes (`int(" 19 ")` da `19`)» (párrafo 3). Una de las dos sobra.
- Párrafo 3: «`int(19.5)` … devuelve `19` y descarta la parte decimal sin avisar». Es exacto, pero no dice que no redondea (int(19.9) → 19; int(-19.5) → -19). Un aprendiz puede generalizar «redondea»; basta con «descarta, no redondea».
- Párrafo 2: «La forma `x.metodo()` pide al valor `x` ejecutar una operación propia». Introduce métodos en una frase incidental; conviene un ejemplo en la misma frase (`" 19 ".strip()`).

## S02 · Asignación y convenciones de nombres (`S02-new-b11`, ¶2)
- Párrafo 1: «`edad == 25` produce `True`». Es cierto solo antes de `edad = 26`, que la oración anterior acaba de ejecutar. Tal como está escrito, el lector puede leer las dos frases en secuencia y concluir que, tras `edad = 26`, `edad == 25` sigue dando True. Sugerencia: «con `edad = 25`, `edad == 25` produce `True`».
- Párrafo 1: «sirve para volver a usar ese valor y cambiarlo sin reescribirlo en cada lugar». «Cambiarlo» puede leerse como mutar el valor; lo que cambia es a qué valor apunta el nombre (el 25 no se convierte en 26). Esto importa en T2-B.
- El código del bloque no contiene ninguna reasignación ni compara un nombre consigo mismo antes y después, aunque el párrafo 1 se apoya en `edad = 26`. Añadir `edad = 26` y `print(edad == 25)` haría que el código ilustre lo que dice el texto.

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

## S03 · Mensajes accionables y comprobaciones por rama (`S03-new-b19`, ¶4)
- Párrafo 6: «cambia solo `edad > 120` por `edad >= 120`». El código repite la condición cuatro veces; «solo» es ambiguo (¿una copia o las cuatro?). El resultado es el mismo (solo falla el assert del 120, verificado), pero conviene decir «en las cuatro copias» o «en el bloque del caso 120».
- Párrafo 3: «`120` añade una comprobación de la frontera superior incluida». No dice que sin ese caso la mutación del párrafo 6 pasaría en verde (verificado: el mutante sin el bloque del 120 termina con rc=0). Esa frase es la que justifica el caso.
- Párrafo 4: «Corrige la condición, no el resultado esperado». Está bien, pero no muestra qué pasa si no se sigue el consejo. Con el atajo, el programa imprime «CASO 120: OUT_OF_RANGE — … usa un número de 0 a 120.», que es justo la contradicción del párrafo 5; enlazarlos haría la regla observable.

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

## S04 · enumerate y zip sin desalinear (`S04-new-b5`, ¶2)
- Párrafo 1: «Si no coinciden, Python lanza un `ValueError`» omite cuándo: strict=True avisa al agotar la lista corta, después de entregar las parejas completas (el contraejemplo siguiente lo dice; este párrafo no). Un principiante puede entender que el error llega antes de procesar nada.
- Párrafo 1: «el tercer nombre desaparece en silencio» habla de `nombres` y `edades`, pero el código del bloque usa `ids` y `regiones` de igual largo, así que el ejemplo no muestra la conducta descrita.

## S04 · while, centinelas y terminación (`S04-new-b7`, ¶3)
- Párrafo 2: «leer siguiente → chequear centinela → procesar → actualizar estado» no coincide con el código del bloque, que avanza `i += 1` justo después de leer y antes de chequear. Seguir el orden del párrafo con `continue` produce el bucle atascado del contraejemplo «continue antes de avanzar el índice». Propuesta: «leer siguiente → avanzar el índice → chequear centinela → procesar».
- Párrafo 1: «En este primer patrón, el estado cambia en cada vuelta hasta que la condición se vuelve falsa. En el subtema siguiente verás otra salida: `break`…», pero el código de este mismo bloque ya sale con `break` y, en esta ejecución, la condición nunca llega a ser falsa (sale con i = 3 < 4).

## S04 · break, continue y prevención de bucles infinitos (`S04-new-b9`, ¶1)
- Párrafo 0: «¿esta fila es ruido o anuncia que el lote ya no es confiable?», pero el código del bloque usa `break` para `"END"`, que es un centinela de fin y no un lote no confiable. El estudiante no ve aquí el caso que el párrafo describe; aparece recién en el contraejemplo siguiente («ERROR»).
- Párrafo 1 menciona el contador con máximo explícito; el código lo usa (`MAX_VUELTAS = 3`) y corta en «vuelta 3 SKIP» sin llegar a «C002|Cusco», pero el texto no dice que el tope también deja filas sin procesar: es una red de seguridad que, al dispararse, recorta el lote.

## S04 · Contadores, acumuladores y búsqueda (`S04-new-b12`, ¶1)
- Párrafo 0 nombra el **acumulador** («¿cuánto acumularon los valores?»), pero el código del bloque (contadores_tasa.py) no tiene ninguno: tiene dos contadores (n_total, n_reject) y una búsqueda. El ejemplo no ilustra una de las tres intenciones que el párrafo presenta.
- Párrafo 2: «Buscar el primer reject es O(n)» sin decir que el bloque no corta la búsqueda: sigue recorriendo porque también cuenta. Es correcto, pero el contraejemplo «buscar sin break» usa break; conviene una frase que diga por qué aquí no hace falta (se protege con `is None`).

## S04 · Comprensiones legibles (`S04-new-b19`, ¶2)
- Párrafo 1: «Lee la expresión en este orden: qué valor conservar, de qué lista viene y qué condición debe cumplir» describe el orden de escritura, pero Python evalúa primero el for, luego la condición y al final el valor. Un estudiante que lo lea como orden de ejecución tendrá un modelo equivocado; conviene aclarar que es un orden de lectura, no de ejecución.
- Párrafo 0: «puede transformar cada valor» no tiene ejemplo en este bloque (el código solo filtra); el ejemplo [n * n for n in numeros] está en el bloque previo.

## S04 · Trazado de estado (`S04-new-b20`, ¶1)
- Párrafo 0: «Busca la primera vuelta que rompe el invariante», pero el código del bloque es correcto y ninguna vuelta lo rompe; el estudiante no tiene con qué practicar la instrucción central. Falta una variante con error (por ejemplo, m >= 0) o una consigna que la provoque.
- Párrafo 0: el **invariante** de este bucle nunca se enuncia (por ejemplo, «n_pos es la cantidad de montos mayores que 0 vistos hasta ahora»); sin él, «rompe el invariante» no se puede comprobar.

## S04 · Costo lineal/cuadrático y off-by-one (`S04-new-b21`, ¶2)
- Párrafo 1: «Elegir `>=` en vez de `>` es otro error, de frontera o inclusividad» llama «error» a una elección de regla; ninguna de las dos es incorrecta por sí misma, depende de la especificación. Propuesta: «Usar `>=` cuando la regla pedía `>`…».
- El código del bloque no provoca el IndexError que el párrafo 1 describe: solo imprime «primer índice inválido 3». El estudiante lee el error sin verlo; un bucle con + 1 y su salida real lo harían observable.

## S05 · Definición, llamada y retorno (`S05-contract`, ¶2)
- La figura con id S05-contract (contrato de normalize_email, idempotencia) está colocada en «Definición, llamada y retorno»; su contenido corresponde a «Pre/postcondiciones y docstrings» o a «Contraejemplo: un normalizador que sigue transformando».
- Párrafo 3: «title-case» aparece glosado, pero «colapsa los espacios» no; y el código usa `" ".join(raw.strip().split())`, tres métodos que S07 explicará después, como reconoce el propio párrafo.
- Párrafo 4: «Un solo `return` temprano por caso de error de dominio» y «descompón (T3)» usan vocabulario (error de dominio, T3) que el estudiante no ha visto en este punto.

## S05 · Posicionales, keyword y defaults seguros (`S05-new-b5`, ¶3)
- Párrafo 2 no explica por qué la salida del bloque es `[1, 2] [1, 2]` y no `[1] [1, 2]`: print recibe las dos referencias después de ambas llamadas y las dos son la misma lista. Es la parte más sorprendente de la salida y el texto no la menciona.
- Párrafo 3 anuncia «El contraejemplo siguiente lo muestra en ejecución» para el intercambio nombre/email; está bien, pero el párrafo 2 (default mutable) no tiene contraejemplo propio fuera del comentario «¡comparte la misma lista!» del código.

## S05 · Pre/postcondiciones y docstrings (`S05-contract-order`, ¶6)
- El docstring del ejemplo mezcla idiomas («Post: devuelve lowercased…», «Raises:») mientras el párrafo 3 pide documentar «en el idioma que use el proyecto, de forma consistente»; el ejemplo contradice la regla que ilustra.
- Párrafo 2: «la precondición exige que raw sea un texto», pero ninguna línea lo comprueba; con None la función lanza AttributeError, no el ValueError declarado. El texto lo insinúa («no se comprueba sola»), pero no dice qué error verá el estudiante.
- La precondición «no vacío tras strip» y la sección Raises «queda vacío» se solapan: la misma condición aparece como algo que quien llama debe garantizar y como algo que la función comprueba. Conviene decir que aquí la función actúa como frontera y valida su propia precondición.
- Párrafo 5: «gate mínimo» (en el mensaje del error) es un anglicismo sin glosa.

## S05 · Type hints graduales y errores de dominio (`S05-new-b9`, ¶2)
- Párrafo 1: «Python no le consulta nada durante la ejecución» tiene un sujeto ambiguo («le» = mypy); un principiante puede leer que Python no consulta las anotaciones o que no consulta a mypy. Propuesta: «Python no ejecuta mypy ni mira las anotaciones al correr el programa».
- Párrafo 1 presenta mypy pero el bloque no muestra cómo ejecutarlo ni qué dice; el estudiante no tiene forma de observar la diferencia que el párrafo afirma.
- Párrafo 4: «`Tuple` y `Optional` ya aparecen en T2-B» se lee como si hubieran aparecido antes; este bloque es T2-B, y la tupla con `Optional` viene en el bloque previo «Tuplas para devolver varios datos juntos».

## S05 · Funciones pequeñas y composición (`S05-new-b11`, ¶2)
- Párrafo 3: «El monstruo de 40 líneas con tres políticas de campo es el antipatrón que descompondrás en el We Do E3» usa una etiqueta interna (We Do E3) que el estudiante no reconoce y una imagen («monstruo») que no aparece en el código.
- Párrafo 0: «Cuando una función sabe normalizar cuatro campos…» y párrafo 2 «la práctica ampliará el mismo patrón a los cuatro normalizadores»: el bloque solo muestra dos campos (nombre y email); nombrar los cuatro sin verlos agrega carga.

## S05 · Pureza, efectos e inyección de I/O (`S05-new-b13`, ¶4)
- Párrafo 1: «sin capturar stdout ni montar archivos temporales» usa stdout (S01 lo definió) pero «montar archivos temporales» es jerga no explicada para un principiante.
- Párrafo 1: «el gate CP-N1-B» repite vocabulario interno; según A4 de writing_rules debería glosarse o remitir a su introducción.

## S05 · LEGB y closures básicos (`S05-new-b15`, ¶5)
- Párrafo 1: «Enclosing (funciones anidadas)» y «Builtin» quedan en inglés sin traducción; «ámbito envolvente» aparece recién en el párrafo 2 y «incorporados» nunca. Conviene glosar ambos en la primera mención.
- Párrafo 4: «en la corregida, `PREF` llega como argumento `prefix`» solo vale para `cliente = make_prefixer(PREF)`; para `alerta` llega "Atención: ". Una aclaración evitaría pensar que PREF sigue participando.

## S05 · Pruebas de ejemplo y refactor sin cambiar conducta (`S05-new-b16`, ¶2)
- Párrafo 1: «Si siguen verdes» usa «verde» sin decir qué es verde en Python: un assert que pasa no imprime nada; lo verde es una metáfora de herramientas de prueba que el curso aún no mostró. Una aclaración («si no aparece ningún AssertionError») lo haría observable.
- Párrafo 5 y callout: «Rojo-verde-refactor» aparece como título sin definir «rojo» ni el ciclo.

## S06 · Tres preguntas antes de abrir un archivo (`S06-three-structures`, ¶1)
- Párrafo 1: «un `set` responde pertenencia» usa «pertenencia» y `set` sin glosa; es el primer uso en el curso. Una frase como «un set es un conjunto sin orden ni repetidos» bastaría.
- Párrafo 5: «`CP-N1-B` es el segundo incremento del proyecto acumulativo del Nivel 1» es metainformación del curso dentro del bloque de teoría; distrae del modelo.
- Párrafo 4: «dos corridas den byte por byte el mismo archivo» supone una noción de bytes que el curso no trata hasta S07/S08.

## S06 · Listas, tuplas y slicing (`S06-new-b2`, ¶2)
- Párrafo 1: «cambiar `ventana[0]["monto"]` también cambia ese campo en la fila correspondiente de `txs`» no dice cuál es la fila correspondiente (txs[1]); el código lo muestra, pero la prosa podría nombrarla para que el lector no tenga que contar posiciones.
- Párrafo 3: «costo O(n)» usa notación O sin glosarla en este bloque; si se definió antes, conviene recordarla en una cláusula (regla B7).

## S06 · Unpacking, aliasing y copia (`S06-new-b3`, ¶5)
- Párrafo 4: describe `[dict(c) for c in rows]` y el campo `score`, pero el código del bloque no tiene `score` ni ejecuta la copia por fila; la afirmación queda sin salida observable (regla B8/B9).
- Párrafo 5: «no una garantía universal de aislamiento» no dice en qué casos falla; un principiante no puede aplicar la advertencia.

## S06 · Diccionarios y pertenencia (`S06-list-vs-dict`, ¶2)
- La leyenda actual dice «cuesta un paso o un recorrido», pero el párrafo 2 dice «O(1) promedio: casi los mismos pasos»; la leyenda promete más que el texto.
- Párrafo 4 (fusión de configuraciones, referencias interiores compartidas) es un tema distinto de «diccionarios y pertenencia» y muy denso para el mismo bloque; candidato a bloque propio.
- Párrafo 1: «`dict(pares)` hace lo mismo con una lista de pares» no aparece en el código del bloque; el estudiante no ve su resultado.

## S06 · Deduplicación y operaciones de set (`S06-new-b6`, ¶2)
- El código del bloque solo ejecuta `&` y `-`; `|` y `^` quedan sin salida observable (regla B9: técnica sin ejemplo).
- Párrafo 3 (unique + conflicts) es el más importante para el proyecto y tampoco tiene figura; un segundo slot para ese párrafo valdría la pena.

## S06 · Estructuras anidadas y recorridos (`S06-new-b7`, ¶2)
- La salida del bloque (3 clientes, 3 filas) coincide por accidente; ningún print del bloque hace visible que C003 falta. Un print como `len({r["client_id"] for r in flat})` o una lista de clientes ausentes haría observable la afirmación del párrafo 1 (regla B8).
- Párrafo 3: «falsy» aparece sin glosa en este bloque; el curso lo enseñó en S02 (truthiness), y una cláusula de recuerdo ayudaría (regla B7).

## S06 · Acceso seguro: campos ausentes y campos vacíos (`S06-new-b9`, ¶3)
- Párrafo 2: menciona «aparece un valor que ya no es diccionario» pero ningún cliente del bloque lo ejercita (p. ej. "profile": "oops"); la afirmación no tiene salida observable (regla B8).
- Párrafo 3: «Por eso el default va con nombre» repite «Por eso» dos frases seguidas y explica *keys y default en la misma oración larga; conviene separarlas.

## S06 · Ordenamiento y key (`S06-new-b11`, ¶1)
- Párrafo 0: «el original cambia y ordenadas queda sin lista» — en el bloque, el original que cambia es `copia` (copia = list(clients)), no `clients`; la prosa podría decir «la lista sobre la que llamas .sort() cambia» para no sugerir que `clients` se altera.
- Párrafo 1: «comparadores manuales» no se define; para un principiante no está claro qué alternativa se evita.

## S06 · Una función pequeña donde se usa (`S06-key-lambda`, ¶2)
- Párrafo 2: «No lleva `return` ni admite un cuerpo de varias líneas» — con return dentro, Python da SyntaxError; el texto no dice qué ve el estudiante si lo intenta.
- Párrafo 3: «entregan a `sorted` la misma tupla» supone que el estudiante sabe que key devuelve una tupla por fila; el código nunca imprime esas tuplas (la opción B lo hace visible).

## S06 · Estructura adecuada, complejidad y determinismo (`S06-new-b13`, ¶2)
- Párrafo 1: «O(1) promedio» usa notación O sin glosa; el aprendiz de S06 no la ha visto definida (regla A1). Una cláusula como «casi los mismos pasos sin importar cuántas filas haya», que T2-A ya usa, bastaría.
- El código del bloque (determinism.py) solo ilustra el párrafo 2; los párrafos 0 y 1 no tienen ejemplo ejecutable que muestre el coste (regla B9).

## S07 · Code points, normalización y casefold (`S07-nfc-nfd`, ¶1)
- Párrafo 1: «(“José” ≠ “José”)» presenta dos cadenas idénticas en pantalla; sin indicar que una está en NFD, el lector ve una contradicción. Mejor: «“José” (NFC) ≠ “Jose\u0301” (NFD)».
- Párrafo 2: «tu Jaccard o tu exact-match fallan en silencio» usa Jaccard y exact-match antes del bloque «Exacta y por tokens (Jaccard simple)»; también «tokenizar» sin glosa.
- Párrafo 1: «unidades abstractas» no ayuda a un principiante; «números que Unicode asigna a cada letra, signo o marca» sería más concreto.

## S07 · Tildes, ñ, partículas y apellidos compuestos (`S07-new-b3`, ¶2)
- Párrafo 1: «si solo entrega el nombre completo y la frontera es ambigua, conserva el texto completo y marca sus componentes para review» no dice qué hacer cuando la frontera NO es ambigua (el contraejemplo de T3 lo resuelve con una heurística de dos tokens finales, pero eso llega después). Conviene una frase de puente.
- Párrafo 0: «falsos negativos (FN)» se usa aquí antes de que T4-B lo defina con expected_match; podría glosarse brevemente («dos registros de la misma persona que no se cruzan»).

## S07 · split / join / search / replace (`S07-new-b5`, ¶2)
- Párrafo 1: «no quita el espacio que queda antes de un signo» da el efecto sin la causa; añadir «porque split() deja la coma como una palabra suelta» lo haría predecible.
- Párrafo 0: el párrafo mezcla in, find, el valor -1, la veracidad de 0 y -1, y la tabla de casos (direcciones, teléfonos, tokens de intake); son muchas ideas para un solo párrafo y el contraejemplo siguiente repite la de find.

## S07 · Nombres, emails y teléfonos sin sobrevalidación (`S07-new-b8`, ¶6)
- Párrafo 3: «conserva el prefijo de país 51 cuando viene como +51» deja implícito que «999 000 111» sale como 999000111 (verificado): el mismo número produce dos cadenas distintas y un cruce exacto fallaría. Conviene decirlo o enviar a review los números sin prefijo.
- La regla mínima acepta «ana@ejemplo» (sin punto en el dominio) con status ok (verificado). Es coherente con «no sobrevalidar», pero vale una frase para que el aprendiz no lo tome por error.

## S07 · Patrones, grupos y anchors (`S07-new-b9`, ¶3)
- Párrafo 2: «por eso no necesita anclas» puede leerse como «las anclas no sirven para nada»; el párrafo 4 lo aclara dos párrafos después. Conviene adelantar «las anclas son para search».
- Párrafo 1: menciona \b como ejemplo de raw string, pero el patrón del bloque no lo usa; aparece recién en T3-B (teléfono). Podría usar un ejemplo presente en el bloque.

## S07 · Compilación, extracción y límites (`S07-new-b11`, ¶2)
- Párrafo 1: «las formas se duplican con cada a» es correcto como conteo de repartos (2^(n−1), verificado), pero «formas» no se define; añadir «formas de repartir las letras entre los grupos» lo haría comprobable.
- Párrafo 0: findall y finditer se nombran sin decir qué devuelve cada uno (lista de textos frente a objetos con span); la salida del bloque lo muestra, pero el texto no lo explica.

## S07 · Exacta y por tokens (Jaccard simple) (`S07-new-b14`, ¶2)
- Párrafo 4: «0.67 entre `Juan Perez` y `Juan P Perez`» usa «Juan P Perez» (sin punto) y el código del bloque usa «Juan P. Perez»; el score coincide (0.667), pero el token es distinto (p. frente a p). Conviene unificar.
- Párrafo 2: «Si hace falta, quita puntuación trivial, como los puntos de una abreviatura» — la función del bloque no lo hace, así que «p.» queda como token. Aclarar que es una política opcional que este código no aplica.
- Párrafo 1: la notación |A∩B| y |A∪B| no se glosa; añadir «tokens en común» y «tokens que aparecen en alguno» ayuda a quien no conoce conjuntos matemáticos.

## S07 · FP/FN y conservación de evidencia (`S07-new-b16`, ¶1)
- Párrafo 1: «En esta tabla la predicción es match solo cuando la decisión es exact», pero el código del bloque no calcula ninguna decisión: usa predicted_match = score == 1.0. Coinciden en estos cuatro pares, pero el contraejemplo siguiente muestra que 1.0 no implica exact («Juan Perez» / «Perez Juan» → review). Conviene alinear texto y código.
- Ninguno de los cuatro pares es TP (verificado); el aprendiz no ve nunca un acierto positivo. Un quinto par idéntico con expected_match True completaría la tabla.

## S07 · Cierre y puente a S08 (`S07-encoding-chain`, ¶2)
- Párrafo 2: «UTF-8 leído como latin-1 produce mojibake (`Ã±`)» es correcto, pero no advierte que la dirección inversa sí falla con UnicodeDecodeError; sin ese matiz, el estudiante puede generalizar «las malas lecturas nunca avisan».
- Párrafo 2: «el *manifest*» aparece sin glosa; el estudiante no sabe aún qué es.
- La leyenda actual usa «Latin-1» y el párrafo «latin-1»; conviene unificar la grafía.

## S08 · pathlib, with, modos y encodings (`S08-new-b2`, ¶4)
- Párrafo 3: reúne modos, encoding, locale, tres políticas de errors, la lista de diez módulos permitidos y tres definiciones (tempfile, io.StringIO, uuid) en un solo párrafo; conviene partirlo en al menos tres (modos; encoding y errors; módulos de la sección).
- Párrafo 3: «w trunca» usa un término técnico sin glosa; «w vacía el archivo al abrirlo» es más claro (verificado: 0 bytes dentro del with antes de escribir).

## S08 · Newlines y escritura atómica (`S08-new-b5`, ¶2)
- Párrafo 1: nueve frases que mezclan procedimiento, justificación y un detalle de permisos; separar «cómo» (pasos) de «por qué» (mismo directorio, nombre único) y de «ojo» (0600) facilitaría la lectura.
- Párrafo 0: «Sin newline='', Windows puede insertar CR dobles y el dialecto se rompe al releer el clean» no se ejecutó aquí (Linux); el comportamiento depende de Windows. Fuente: https://docs.python.org/3/library/csv.html#id4 (nota a pie sobre newline='').

## S08 · Dialectos, headers y tipos (`S08-quarantine-split`, ¶1)
- El párrafo 0 tiene unas 230 palabras y mezcla cinco ideas (fieldnames, revisión de encabezado, cuarentena con raw/parsed_row, None en filas desiguales, float vs Decimal). Conviene partirlo: la parte de float/Decimal podría ir al párrafo de dialectos o a un callout.
- «N1-B» aparece en el párrafo 1 sin glosa en este bloque («en N1-B»); un principiante no sabe que es un nivel del gate.

## S08 · Filas irregulares y cuarentena (`S08-new-b11`, ¶1)
- Párrafo 0: el ejemplo del bloque no contiene ningún registro de varias líneas ni línea vacía, aunque el párrafo y la función los contemplan; un texto como el de la figura (verificado: n_in 3, n_blank_ignored 1) ilustraría la definición con el mismo código.
- Párrafo 0: es un párrafo de ocho frases que define registro lógico, irregularidad, la forma {raw, record_number, reason}, tell() y el OSError de open(); conviene separar la parte de tell()/OSError en un párrafo propio.

## S08 · Objetos/arrays y serialización JSON (`S08-new-b14`, ¶1)
- «Objects JSON → `dict`; arrays → `list`» mezcla inglés y español en la frase que define el mapeo; «Los objetos JSON se vuelven `dict` y los arrays, `list`» sería legible (regla D7).
- El párrafo 0 afirma que en JSONL «puedes añadir una línea al final (*append*) sin reescribir el archivo entero», pero ningún código del bloque lo hace; el aprendiz no ve el contraste con el array.
- «el review se vuelve ilegible» (párrafo 1) usa «review» como palabra común sin glosa (regla A4).

## S08 · Schema, nulls y evolución compatible (`S08-new-b17`, ¶1)
- El párrafo 0 dice «Es la diferencia que viste en S03: ausente no significa vacío», pero S03 trató la ausencia de un valor (None) frente al cero o el texto vacío, no la ausencia de una clave en un dict; el puente puede confundir. Conviene precisar «en S03 viste que ausente no es vacío; aquí la ausencia es de la clave».
- El párrafo 2 nombra «el I Do y el We Do» y «You Do» sin glosa en la teoría (regla A4: vocabulario interno).

## S08 · Backups, hashes y provenance (`S08-new-b19`, ¶2)
- Párrafo 2: «Provenance mínima por fuente» usa «provenance» sin glosa en español (regla A1/A4); el título también. Una glosa como «procedencia: de dónde viene cada archivo y cómo comprobarlo» bastaría.
- El párrafo 1 tiene diez frases con dos focos (respaldo por run_id y no tocar el crudo); supera la regla D2 de 2–4 frases por párrafo.

## S08 · Reconciliación y manifest de corrida (`S08-reconcile`, ¶2)
- «El bloque ejecuta solo la fuente válida y muestra como comentario la última línea que produciría la fuente rota»: el comentario del código dice «build_manifest(broken) terminaría con», pero la función exige dos argumentos (sources, run_id); llamada así daría TypeError, no el ValueError del comentario. Sugerencia: «build_manifest(broken, run_id)».
- El párrafo 1 tiene 9 oraciones con tres ideas distintas (dos niveles, límite de la suma, falla cerrada); la parte de identificadores no tiene código que la respalde en este bloque.

## S09 · Tipos específicos, raise y chaining (`S09-new-b4`, ¶4)
- El párrafo 2 dice que from e hace que «el traceback muestre las dos», pero ni el bloque ni la salida enseñan que el traceback impreso las muestra en el orden contrario al de la lectura por __cause__ («desde el error de fuera hasta el original»). Un aprendiz que vea el traceback en su terminal puede tomar la primera excepción como la final.
- El párrafo 1 (qué son decimal, io, traceback, logging y time) interrumpe la explicación de tipos concretos y chaining; parece una nota de contexto que iría mejor en la introducción de la sección (regla D2: un foco por párrafo).

## S09 · Fronteras de recuperación y cleanup (`S09-failfast`, ¶3)
- Párrafo 1: «tragues `Exception`», «re-raise», «on-call» y «mentir al on-call» son jerga sin glosa para un principiante («on-call»: la persona de guardia que atiende fallas).
- Párrafo 1 da «encoding vacío» como ejemplo de fatal, pero el código del bloque solo muestra «delimiter vacío»; conviene usar el mismo ejemplo.

## S09 · Traceback y debugger (`S09-error-boundary`, ¶1)
- La figura actual y su caption no corresponden a este bloque (hablan de from None y capas de captura); revisar si pertenecen a otro bloque de S09.
- Párrafo 1: «coloca breakpoint() antes de la línea sospechosa» no dice que en Python 3.12 pdb se detiene en la línea siguiente y en 3.13 en la propia línea de breakpoint(); un aprendiz con 3.13 verá otra línea tras «->».
- Párrafo 0 usa «frame» sin glosa; un principiante necesita «frame: cada llamada abierta que aparece en la traza como File ..., line ..., in ...».

## S09 · Reproducción mínima, hipótesis y causa raíz (`S09-new-b9`, ¶2)
- El párrafo 1 no dice qué hacer si la aserción no falla como se predijo (la hipótesis queda refutada y hay que formular otra); sin eso, «hipótesis» se lee como un paso ritual que siempre se confirma.
- El encabezado promete «causa raíz», pero la teoría no la define; solo la llamada lateral («split asume 2 tokens y llegó 1») lo hace, con «tokens» sin glosa.

## S09 · Niveles y estructura de logging (`S09-new-b10`, ¶1)
- Párrafo 0: «el ruido entierra el incidente real en el dashboard de ops» usa «dashboard de ops» sin glosa (regla A4).
- Párrafo 6: «on-call», «triage» y «PII» aparecen sin glosa en español (regla A1); «PII» se aplaza a T3-B, pero el lector no sabe qué es.
- El párrafo 4 menciona que con el nivel en WARNING log.debug no arma texto, pero el bloque no muestra cómo el nivel del logger filtra los eventos; el umbral se da por sabido.

## S09 · Correlation IDs y enmascarado de datos personales (`S09-new-b16`, ¶2)
- Párrafo 1: «Nunca registres email, teléfono o dirección completos» usa «email» en el texto corrido; el resto del curso alterna «correo» y «email» (regla A5: un nombre por concepto).
- El print del bloque solo muestra la primera línea del log («el traceback cambia según la ruta del archivo»), así que el aprendiz nunca ve la línea ValueError: valor vacío o N/A que justifica el párrafo 2.

## S09 · Fallar rápido vs. continuar con cuarentena (`S09-new-b18`, ¶3)
- El párrafo 2 menciona «la política de esa fuente debe permitir las clases y la proporción observadas», pero ni el código ni la salida del bloque tienen una política; el aprendiz no ve cómo se escribe ni dónde vive esa regla.
- El código del bloque imprime «entradas 2 = ok + cuarentena 2» sin ninguna comprobación adicional; la última línea («el proceso real debe propagar config…») no menciona las dos condiciones que faltan, así que la salida sugiere justo la conclusión que el párrafo 2 corrige.

## S09 · Idempotencia, retries y cuarentena (`S09-new-b19`, ¶3)
- El párrafo 3 explica backoff y jitter, pero el código usa time.sleep(0.01 * attempt) (espera creciente lineal) sin jitter; el aprendiz no ve jitter en ningún ejemplo.
- «fail_timeout en la demo de T4-B» remite a una demo que el bloque no muestra; el motivo aparece sin código.

## S10 · Imports, namespaces y __main__ (`S10-new-b2`, ¶3)
- La salida del bloque («import_safe josé» / «ana perez») mezcla los dos caminos en una sola ejecución; el comentario «Camino import» sugiere que la primera línea es lo que se vería al importar, pero en esta ejecución el archivo se ejecuta como script. Conviene decir explícitamente que la simulación corre como script y qué imprimiría un import.
- El comentario del código dice «sin side-effects de CLI», en inglés y sin glosa (regla D7/A1), mientras la línea print("import_safe", …) es ella misma un efecto al importar.
- Párrafo 1: «sys.path» y «contexto de paquete» llegan en la misma frase; «imports relativos» no se ha definido en el curso hasta aquí.

## S10 · Dependencias cíclicas y API pública (`S10-new-b4`, ¶1)
- El encabezado del bloque es «Dependencias cíclicas y API pública», pero sus cuatro párrafos casi no tratan ciclos: el párrafo 2 menciona el lazy import y el ciclo ya se explicó en el bloque anterior. El título promete algo que el bloque no desarrolla.
- Párrafo 1: «Fail-closed en contratos rotos.» es una frase nominal sin verbo y sin glosa en este bloque; el novato no sabe qué hace el programa ni qué es un contrato roto aquí.
- Párrafo 0: «La fachada … reexporta solo lo estable» se afirma sin ejemplo; el código es un solo archivo y no hay ningún `__init__.py` que reexporte. El verbo reexportar queda sin ejemplificar (B9).

## S10 · Layout src, pyproject.toml y builds (`S10-package-layout`, ¶1)
- Párrafo 3: «`python -c "import sys; print(sys.path[0])"` muestra la carpeta que Python revisa primero». Con -c, sys.path[0] es la cadena vacía y el comando imprime una línea en blanco (verificado en 3.12). Sugerencia: «imprime una línea vacía, que significa la carpeta actual», o usar `python -c "import familiarity_core; print(familiarity_core.__file__)"`, que muestra directamente qué archivo se importó.
- Párrafo 0: «build backend» se glosa, pero «editable» y «venv» se explican recién en párrafos posteriores aunque el párrafo 2 ya los usa; revisar orden.
- Párrafo 2: «el instalador aborta (fail-closed)» usa jerga en inglés sin glosa.

## S10 · Versionado y compatibilidad (`S10-new-b10`, ¶1)
- Párrafo 0: «Renombrar la API pública de normalizers es *major*…» aparece después de explicar que en 0.x todo puede cambiar, y el ejemplo del código lo aplica a 1.0.0. El párrafo no dice qué marca el paso a 1.0.0; el novato puede creer que el renombre en 0.x también obliga a subir a 1.0.0.
- Párrafo 1: «Si falta metadata en pyproject, el instalador aborta (fail-closed).» repite una frase del bloque de layout src y no se conecta con versionado.
- El párrafo 0 no menciona que los números de la derecha vuelven a 0; solo el código lo muestra (`f"{maj+1}.0.0"`).

## S10 · argparse, subcomandos y exit codes (`S10-new-b12`, ¶2)
- La salida del bloque muestra `usage_error exit 2` pero no las dos líneas que argparse escribe en stderr (`usage: familiarity [-h] {ingest,normalize,compare,report} ...` y `familiarity: error: the following arguments are required: cmd`). Quien lo ejecute en su terminal verá líneas que el panel no anuncia.
- Párrafo 1: el código 1 («error de runtime/negocio») no tiene ningún ejemplo ejecutado en el bloque.
- Párrafo 2: «sin spawn de proceso» deja en inglés un término no glosado (D7/A1).

## S10 · stdin/stdout/stderr y ayuda (`S10-new-b13`, ¶1)
- Párrafo 2: el ejemplo introduce `redirect_stdout`, `redirect_stderr`, `contextlib` y `StringIO` en un solo párrafo para explicar una idea (dos canales) que se ve mejor en una terminal real; la carga del mecanismo de prueba tapa el concepto.
- Párrafo 0: el *pipe* se glosa como «la cadena de comandos conectados con `|`», pero el bloque no muestra ningún `|` en uso; el novato no ve qué es «quien parsea JSON» al otro lado.
- Párrafo 1: «Si el schema de entrada no cuadra, el programa aborta (fail-closed).» usa schema sin glosa en este bloque.

## S10 · Archivo/env/flags y precedencia (`S10-config-precedence`, ¶1)
- Párrafo 3: «Casos de borde: `None` en flags significa «no pasado» y no pisa env». El código filtra None en todas las capas, no solo en flags; y un string vacío ('') sí pisa (verificado). Si el CLI recibe la variable de entorno vacía, el resultado es log_level=''. Vale la pena una frase.
- Párrafo 1: «*env* — *environment*, las variables de entorno — con *nulls*» mezcla tres términos en inglés en una línea; «nulls» no se ha definido (en Python es None).

## S10 · Secretos, defaults y validación temprana (`S10-new-b17`, ¶4)
- Párrafo 0 dice que el ETL local «no inventa un token de API», y el párrafo 3 habla de «un token … aunque el adaptador remoto lo tenga en memoria», sin decir qué adaptador ni cuándo aparece. El lector no sabe si su programa tiene token o no.
- Párrafo 3: «Fail-fast de config evita procesar 10k filas con un path mal tipeado» pero el código del bloque prueba una clave ausente, no un path mal escrito; validate_config no comprobaría un path con un error de tipeo.
- Párrafo 1 trata niveles de logging y PII, un tema distinto del título; es un párrafo de cuatro ideas (root, WARNING, INFO, PII) sin ejemplo en este bloque.

## S11 · Clases, instancias y dataclass (`S11-new-b3`, ¶1)
- Párrafo 0: «`ClientRecord` es el borde de onboarding sintético — la frontera donde el dict crudo del CLI se vuelve un objeto con tipo —» describe una conversión desde un dict que el código no muestra (se construye con argumentos posicionales). «onboarding» queda sin glosa (D7).
- Párrafo 1: dice que los type hints le dicen «al verificador» qué valores admite cada campo, pero no aclara que Python no los comprueba al ejecutar: `ClientRecord(1, None, 3.5)` se construye sin error. Un novato puede creer que el `str` protege.
- Párrafo 1: «Fail-closed, que significa 'fallar cerrando la puerta': no construyas con `None` silencioso» pide algo que este bloque no enseña a hacer (la validación llega en T1-B).

## S11 · Contraejemplo: el repr de la dataclass escribe datos personales en el log (`S11-fstring-dataclass-repr`, ¶1)
- Párrafo 0: «Una f-string ... pide a c su texto con str(c), y la dataclass responde con ese mismo repr»: correcto, pero falta el eslabón «porque la dataclass no define __str__»; sin él, un aprendiz no sabe por qué str y repr coinciden.

## S11 · Invariantes y estados válidos (`S11-invariant-where`, ¶1)
- Párrafo 0 mezcla tres glosas en una sola oración («set de resolución», «ValueError, la excepción de Python que indica un valor inválido») y la gramática queda confusa: «hace más daño que un ValueError temprano, la excepción de Python que...».
- Párrafo 3: el ejemplo Transaction no está en el código de este bloque (solo ClientRecord); aparece en el contraejemplo siguiente. El aprendiz lee «Caso sintético PE: ... acepta» sin poder ejecutarlo aquí.
- Párrafo 3: «`amount` es un `Decimal` **positivo**, el tipo de Python para decimales exactos» — la aposición se pega a «positivo» y parece definir «positivo»; mover la glosa junto a Decimal.

## S11 · Propiedades y métodos (`S11-new-b9`, ¶2)
- Párrafo 1: el caso «si el primer correo no tiene `@`, devuelve `(email inválido)`» no aparece en el código de ejemplo ni en su salida; solo se prueba la lista vacía.
- Párrafo 1: «Son sentinels documentados» deja el término en inglés como sustantivo de la frase (D7); la glosa llega después, en la misma oración.
- Párrafo 0: «la UI…, los logs… y el dashboard de evidencia… deben preferir la máscara» acumula tres glosas entre paréntesis en una sola oración (D1/D10).

## S11 · Igualdad, hash y mutabilidad consciente (`S11-new-b13`, ¶6)
- Párrafo 5: menciona `e1b` dentro de `{e1, e1b, e2}` pero el código del bloque llama `b` a esa entidad (`b = ResolvedEntity("E1", "Ana Pérez")`) y nunca la usa; el nombre `e1b` y el valor «Ana actualizada» no están en el código.
- Párrafo 2: «Un hash que cambia en silencio solo aparece si alguien escribe `__hash__` a mano…» remite a un ejercicio (T2-B-E3) para entender una frase de teoría; sin el ejercicio, la frase queda sin ejemplo.
- El bloque tiene seis párrafos y cubre identidad, frozen, hash, compare=False, value objects y agregados: más de una idea por párrafo y más de lo que el código demuestra (D2).

## S11 · Composición antes que herencia (`S11-new-b16`, ¶2)
- Párrafo 1: «cualquier cambio en `PersonInfo` cambia también a `Client`» no tiene ejemplo ejecutado en el bloque; el código solo muestra composición (B8: la advertencia llega sin su contraejemplo).
- Párrafo 4: «Añaden complejidad invisible en el MRO» introduce mixins y MRO en dos frases, sin ejemplo; es vocabulario que el resto de la sección no usa.
- El bloque tiene siete párrafos con cuatro temas (composición, par canónico, orden de textos, mixins) — más de una idea por párrafo en varios casos (D2).

## S11 · Protocolos y polimorfismo con propósito (`S11-new-b17`, ¶1)
- Párrafo 0: acumula puerto, adaptadores, duck typing estructural, chequeo estático, `@runtime_checkable` e `isinstance` en cinco oraciones; no dice que `isinstance` con un Protocol solo comprueba nombres de métodos (una clase con firmas incorrectas también da True).
- La sección promueve tipos en lugar de dicts («Un diccionario no promete nada»), pero el puerto del ejemplo guarda y devuelve `dict` (`save(self, entity: dict)`).
- Párrafo 1: «Si la base de datos no responde, el adaptador real… falla de forma cerrada» describe un comportamiento de un adaptador que no existe hasta S12, sin ejemplo.

## S11 · Repositorios, servicios y serialización (`S11-new-b19`, ¶1)
- Párrafo 1: «El `to_dict` del ejemplo es el registro completo que guarda el repositorio». En el código, el repositorio guarda el objeto ClientRecord (repo.get('C001') devuelve ClientRecord, no dict); to_dict solo produce lo que devuelve register.
- Párrafo 1 dice que un export para tablero usa «solo `client_id` y los campos que ese destino necesita», pero la solución de T4-A-E1, presentada como «export al dashboard», conserva document_id, full_name y emails. Conviene alinear uno de los dos.
- Párrafo 3: «parsea argparse (el módulo de Python que parsea argumentos…)» repite «parsea» y glosa argparse en un bloque de S11 cuando S10 ya lo enseñó; «parsear» no se glosa.

## S11 · Dependencias y pruebas del dominio (`S11-new-b20`, ¶3)
- Párrafo 0: «Fakes del `Protocol` (implementaciones de mentira del puerto)» usa «puerto» sin glosarlo en este bloque.
- Párrafo 0 mezcla tres siglas o jergas seguidas (CI, gate CP-N1-C, local-python) con glosas entre paréntesis; la frase pierde el hilo de «por qué los tests son puros».
- El ejemplo usa frozen=True sin que el bloque lo explique; la figura B lo glosa como «congelado».

## S12 · requests/responses, status y JSON (`S12-request-lifecycle`, ¶1)
- El párrafo 0 mezcla tres glosas en una sola oración («síncrono (que espera…)», «GET/POST (los verbos…)», «JSON, el formato…»): carga alta para un principiante; conviene partirla.
- El caption actual («Cada etapa tiene su excepción. Confundirlas hace que un JSON roto se reintente como si fuera la red») habla de reintentos, que este bloque solo menciona y T1-B desarrolla.

## S12 · Timeout, paginación, retry/backoff y rate limit (`S12-retry-or-not`, ¶2)
- El párrafo 1 dice «Otros **5xx** pueden reintentarse en producción con límite, pero el contrato de ejercicios usa `{429, 503}`», pero el caption y la figura actuales muestran «status 5xx → retry acotado»: la figura publicada contradice al párrafo.
- «DLQ» aparece en la figura actual sin definición previa en el curso.
- redteam: el párrafo 1 glosa «max_retries» como «tope de intentos, p. ej. 3», pero por su nombre (y en urllib3/requests, Retry(total=3)) max_retries cuenta reintentos: 3 reintentos = 4 llamadas. Conviene fijar una sola definición en el texto y en las soluciones.

## S12 · Auth, secretos, caché y provenance (`S12-new-b6`, ¶2)
- Párrafo 2 lista `status_code` y `auth_scheme` como campos de provenance, pero el dict `prov` del ejemplo no tiene `status_code` y usa la clave `auth`, no `auth_scheme` (el contraejemplo siguiente sí usa `auth_scheme`).
- Párrafo 2 recomienda «un booleano `token_present` o la longitud»; el ejemplo imprime `token_len` fuera del manifest. Conviene decir que token_len se imprime aparte y no se guarda en la provenance.
- Párrafo 1: «sin volver a “pegarle” al mock» es coloquial; en el código el mock es solo el dict body construido dentro de cached_get.

## S12 · Contract tests y fallback (`S12-new-b9`, ¶1)
- Párrafo 1: «si 5xx o la red está caída, lee coordenadas precomputadas locales». El geocode del ejemplo no mira ningún status ni la red; solo cambia con el argumento online. Conviene decir que el ejemplo simula esa decisión con el interruptor.
- Párrafo 2: «el contrato falla en falta de `lon`» es un «Qué observar» que la salida del ejemplo no muestra (solo imprime contract True). Ejecutado aparte: AssertionError: missing keys: ['lon'].
- Párrafo 0 anticipa «el dashboard de evidencia que construirás en S13» y párrafo 2 menciona «entrevistas técnicas»: dos desvíos en un bloque ya denso.

## S12 · Esquema, CRUD y joins (`S12-new-b11`, ¶2)
- Párrafo 1: «CRUD = CREATE/INSERT/SELECT/UPDATE». CRUD es Create/Read/Update/Delete; CREATE TABLE no es la C de CRUD (la C es INSERT). Mezclar CREATE (esquema) con las operaciones sobre filas confunde a un principiante.
- Párrafo 2: «el join falla en silencio solo si olvidaste el `entity_id` correcto» afirma más de lo que es cierto: también da [] si la tabla de evidencia está vacía o si los ids difieren en mayúsculas o espacios.
- Párrafo 2: «el resultado es una lista de tuplas (nombre, kind)» mezcla español e inglés; en la consulta es (c.name, e.kind).

## S12 · Parámetros, transacciones, constraints e índices (`S12-new-b13`, ¶2)
- Párrafo 4: «sin `rollback()`: el count da `2`, las dos filas que entraron antes del error» puede leerse como «quedaron guardadas». Siguen sin COMMIT: al cerrar sin commit una base en archivo queda con 0 filas (ejecutado). Conviene decirlo.
- Párrafo 1: «Reporta la fila ofensora en el log de aplicación» no se muestra en el ejemplo; el except no registra cuál fila falló.
- Párrafo 2: el nombre sqlite_autoindex_clients_2 es correcto para el esquema del ejemplo (ejecutado: sqlite_autoindex_clients_1 y _2), pero el bloque no muestra cómo verlo.

## S12 · Contraejemplo: un id con SQL devuelve todas las filas (`S12-fstring-sql`, ¶2)
- El párrafo 1 afirma «Quitar la comilla con replace cambia el dato (un apellido como D'Ángelo deja de encontrarse)» sin que el ejemplo lo muestre; ejecutado: replace devuelve [] y el marcador [('C004',)]. Vale la pena añadirlo al código o a un We Do.

## S12 · Normalización y geocoding autorizado (`S12-new-b15`, ¶2)
- Párrafo 1 nombra `allowed_for_public_geocoder` como si estuviera en el ejemplo, pero la función solo aparece en el ejercicio S12-T4-A (egress_checklist.py); el código del bloque no la define.
- Párrafo 1: «Política del curso: no envíes PII bancaria (documentos, cuentas, montos ni nombres)». «PII» se usa sin glosa en este bloque (se glosó en S11).
- Párrafo 2: `geocode("Lima")` se escribe como función suelta, pero en el código es el método MockGeocoder().geocode("Lima").

## S12 · Calidad de coordenada, Haversine, caché y política (`S12-new-b16`, ¶1)
- Párrafo 1: el ejemplo no construye el dict {"type": "geo_distance_km", ...} que el párrafo dice que es «la misma clave en el demo»; el demo imprime km_approx y una línea fija «signal_only relationship_signal not kinship».
- Párrafo 0: «0,0 (punto del Golfo de Guinea, frente a África, que los mapas usan como origen)» usa coma decimal para un par de coordenadas; en el resto del curso es (0, 0).
- Párrafo 2 repite la idea de caché TTL de T2-A sin código; «quemar cuota» es coloquial sin glosa.

## S13 · Normalización, blocking y entity resolution (`S13-blocking`, ¶2)
- Párrafo 3: «el registro cae en un bloque distinto al de «Ana M. Quispe R.»». Es cierto, pero «Ana M. Quispe R.» tampoco cae en quispe|lima: block_key da «m.|lima». Ninguno de los dos registros de apertura llega al bloque del apellido; vale la pena decirlo explícitamente.
- La figura publicada contradice el párrafo 3: dibuja a ambos registros en quispe|lima.

## S13 · Verdad etiquetada, precision/recall y revisión clerical (`S13-new-b6`, ¶3)
- Párrafo 2 habla de «tabla de 6 pares sintéticos», pero el código es una lista de tuplas (t, p) sin ids ni scores; el lector no puede ubicar el FP ni el FN.
- Párrafo 0: «tu regla de ER» usa la sigla ER sin glosa en este bloque (se glosó en T1-A).
- El bloque anterior («Cómo leer precision y recall») ya hace el mismo cálculo 2/(2+1) con los mismos números; el párrafo 2 lo repite sin añadir un caso nuevo.

## S13 · Email/teléfono/dirección compartidos, distancia y apellidos (`S13-new-b9`, ¶3)
- Párrafo 1: «ambos registros deben reportar el mismo km sintético» describe una distancia de par guardada dentro de cada registro, algo poco natural; conviene decir que es una simplificación del fixture (en S12 la distancia se calcula entre dos coordenadas).
- Párrafo 0: `name_jaccard` se glosa como «similitud de los tokens del nombre completo», pero «tokens» y «Jaccard» no se definen (intersección sobre unión) antes del caso trabajado.
- El título del bloque nombra email y dirección compartidos, pero el ejemplo y la fórmula solo usan teléfono, distancia y nombre.

## S13 · Transacciones directas y contrapartes comunes (`S13-new-b11`, ¶1)
- Párrafo 2: «A↔B con 2 txs y A, C→D» usa la coma como si A también fuera un emisor hacia D en la misma notación; un principiante puede leer «A, C→D» como «A y (C→D)». Sugerencia: «A↔B con 2 transacciones; A→D y C→D».
- Párrafo 1: «graphlet» se glosa solo por su estructura de datos («lista de triples emisor–receptor–monto»); la idea de grafo (puntos unidos por flechas) recién se glosa en el I Do («un mini-grafo de transacciones»). Sugerencia: adelantar esa glosa al párrafo 1.

## S13 · Score de evidencia, incertidumbre y explicación (`S13-new-b12`, ¶2)
- Párrafo 2: «el gap |0.9−0.4|=0.5 no supera el umbral de conflicto >0.5» funciona solo porque en coma flotante 0.9 − 0.4 da exactamente 0.5 (verificado: abs(0.9-0.4) → 0.5). Con otros pares que matemáticamente difieren 0.5 el float puede caer a un lado u otro: abs(0.7-0.2) da 0.49999999999999994 (verificado con python3.12). El caso funciona, pero el borde depende del redondeo binario; conviene decirlo en una línea.
- Párrafo 2: «evidence_score 0.7» es el valor redondeado; 0.6*0.9 + 0.4*0.4 da 0.7000000000000001 antes de round(…, 3). Si el revisor «recalcula 0.7 desde el fixture» con una calculadora de Python sin round, verá otra cifra.

## S13 · Contraejemplo: la mezcla de ER y relación decide la identidad (`S13-two-scores`, ¶2)
- El párrafo 1 dice «sus cortes se explican en T3-B», pero el contraejemplo depende de ellos (0.8); conviene citar al menos «0.8 = accept_pair» aquí para que el lector pueda verificar el «cruza el umbral».
- El título de la figura actual («Dos puntajes que se muestran aparte…») no corresponde a la tesis del bloque (qué score decide).

## S13 · Umbral de revisión, abstención y no inferencia automática (`S13-new-b14`, ¶10)
- Párrafo 0: «Matriz total y sin huecos» se refiere al mapeo, pero el You Do llama DECISION_MATRIX a 9 filas de casos; «matriz» se usa en dos sentidos en el mismo bloque. Sugerencia: «la regla es total: todo score finito en [0,1]…».
- Párrafo 9: «0.8 con uncertainty distinta de high → accept_pair» está bien, pero no menciona que un score bajo con high también va a needs_review (verificado: decide_ops_status(0.1, 'high') → needs_review); un aprendiz puede esperar abstain.

## S13 · Dashboard/mapa pseudonimizado y ficha de caso (`S13-new-b15`, ¶2)
- Párrafo 1: «pseudonimiza nombres (por ejemplo A*** Q***)» presenta las iniciales como protección suficiente; con pocos casos y apellidos poco comunes, iniciales + ciudad pueden reidentificar. Para datos sintéticos basta, pero conviene una frase que diga que esto no es anonimización.
- Párrafo 0: «tooltips de geoseñal trazable (geo_distance_km=…; source=mock)»: el código usa también source=synthetic (CASE-2) y añade band=review (CASE-3); el párrafo 7 admite mock / synthetic, pero band= no se explica en ningún párrafo.

## S13 · Privacidad, acceso, pruebas, demo y runbook (`S13-new-b16`, ¶1)
- Párrafo 0: «fija clase de datos synthetic_only, retención local, …»: privacy_sheet() del código no tiene ninguna clave de retención; el aprendiz que copie el dict entrega una hoja incompleta según el propio párrafo.
- Párrafo 1: «playbook de incidente (token o nombre en log → rotate_secret / redact_logs / post mortem)»: las tres acciones no se glosan en ningún lugar del bloque; un principiante no sabe qué es rotar un secreto ni un post mortem. Además el texto escribe «post mortem» y el código «postmortem».
- Párrafo 1: «demo de un comando (python -m demo_n1_dashboard --synthetic)» usa python a secas sin decir que el venv debe estar activado (en macOS/Linux sin venv el comando es python3).

## S14 · ndarray, dtype y shape (`S14-new-b3`, ¶1)
- Párrafo 0: «strided (con saltos regulares)» aparece sin ejemplo y no vuelve a usarse hasta T3-A; un principiante no puede imaginar un «salto regular» en memoria. Sugerencia: quitarlo aquí o remitir a T3-A.
- Párrafo 0: «Documentar este cuádruple» lista dtype, shape, ndim e itemsize, pero el código imprime nbytes para scores y no itemsize; el cuádruple completo solo se imprime para flags.

## S14 · Creación, indexación y máscaras (`S14-view-scope`, ¶3)
- El id de la figura («S14-view-scope») y su caption tratan de vistas, mientras que el bloque (T1-B) es de máscaras y pospone las vistas a T3-A. Hay riesgo de que se repita con S14-view-vs-copy.
- El párrafo 1 dice que el IndexError «nombra el eje que no cuadra»: es cierto («along axis 0; size of axis is 4 but size of corresponding boolean axis is 3»), pero el ejemplo imprime solo type(e).__name__ y el aprendiz no llega a ver ese mensaje.

## S14 · Ufuncs y reducciones (`S14-new-b5`, ¶2)
- Párrafo 1: «keepdims=True preserva dimensiones para rebroadcast (restar la media por fila sin pelear shapes)» usa «rebroadcast» antes de enseñar broadcasting (bloque siguiente) y sugiere que sin keepdims «se pelea» con un error. Con la matriz cuadrada del bloque, M - M.mean(axis=1) no lanza error y da un resultado incorrecto (verificado); conviene decirlo, porque es el caso peligroso.
- Párrafo 0: «ufuncs» se define en el bloque T1-A como «funciones que aplican una operación a cada elemento», pero aquí se vuelve a usar sin recordar que reducciones (mean) no son ufuncs elemento a elemento; el título «Ufuncs y reducciones» las agrupa sin marcar la diferencia de shape (mismo shape vs. eje colapsado).

## S14 · Broadcasting y compatibilidad de shapes (`S14-broadcast-stretch`, ¶1)
- El alt actual dice «los mismos pesos 0.5 y 2.0», pero el código y la figura usan 0.6 y 0.4.
- Párrafo 0: «reutiliza sin copiar el eje de tamaño 1, o el eje ausente, a lo largo del otro» es una oración difícil para un principiante; conviene un ejemplo concreto en la misma oración (la figura A lo hace).

## S14 · Views/copies y mutabilidad (`S14-view-vs-copy`, ¶3)
- Párrafo 0: «Un **view** comparte memoria con el array base (`arr.base is not None` a menudo)». La regla «a menudo» es imprecisa; el ejemplo imprime vista.base is raw, que es la prueba directa. Conviene alinear el texto con lo que el código muestra.
- El caption actual («…por eso cuesta memoria — el precio de no afectar al original») introduce el coste de memoria, que el párrafo no trata.

## S14 · NaN, inf y estabilidad numérica (`S14-nan-propagation`, ¶1)
- El caption actual afirma que «nanmean lo deja fuera y devuelve 2.0», cierto solo para [1, nan, 3]; con el array del bloque ([1, nan, 3, inf]) np.nanmean devuelve inf. El caption puede inducir el error.
- Párrafo 1: «Si no es semántico, falla de forma segura» usa «semántico» sin glosa; un principiante no sabrá qué significa que un inf «sea semántico».

## S14 · Vectorización frente a loops (`S14-new-b9`, ¶1)
- Párrafo 0: «NumPy mueve el trabajo a código C que procesa varios elementos a la vez (SIMD…)» atribuye toda la ganancia a SIMD; la mayor parte del ratio con un loop de Python viene de quitar el intérprete y los objetos por elemento, y no todas las ufuncs usan SIMD en todas las máquinas. Sugerencia: «código C sin el intérprete en medio, que a veces además procesa varios elementos a la vez (SIMD)».
- Párrafo 0: «np.vectorize(f) … llama a f una vez por elemento»: sin otypes la llama una vez más (50 001 con n = 50 000, verificado). Es un detalle, pero si un We Do cuenta llamadas, el número no cuadrará.
- Código del bloque: importa io y statistics después de numpy y time, con una línea en blanco en medio, y define mediana_de_tiempos dentro de s14_th_7; no es un error, pero es el bloque que enseña «benchmark honesto» y el orden de imports no sigue PEP 8.

## S14 · Memoria, medición y tests con tolerancia (`S14-new-b10`, ¶2)
- Párrafo 1: «2.0 contra 2.0 + 1e-9 pasa, porque 1e-9 ≤ 1e-9 + 2e-7»: la diferencia real en float es 1.000000082740371e-09, no 1e-9 exacto (verificado), y la fórmula usa |b| = |2.0 + 1e-9|, no 2.0. El resultado es el mismo, pero si el aprendiz prueba (2.0 + 1e-9) - 2.0 en la consola verá otro número; una frase sobre el ruido de redondeo evita la sorpresa.
- Párrafo 1: la fórmula |a − b| ≤ atol + rtol·|b| no es simétrica (usa b, el segundo argumento); el párrafo no lo dice, y en np.allclose(base, approx) el segundo argumento es approx, no base.
- Párrafo 2: el código llama np.testing.assert_allclose(base, base + 0.1, atol=1e-6) sin rtol, cuyo valor por defecto es 1e-7 (lo muestra el propio mensaje); el párrafo dice «en el assert estricto» sin aclarar qué tolerancia usa.

## S15 · Series, DataFrame e Index (`S15-dataframe`, ¶1)
- El párrafo 0 afirma que «si sumas dos Series con índices distintos, pandas alinea por etiqueta… y pone NaN», pero el código del bloque no lo demuestra; sería útil añadir s1 + s2 y s1.add(s2, fill_value=0) al ejemplo.
- La figura actual adelanta el problema de la coma decimal (bloque siguiente) y el caption actual dice «el Index es la columna que no es una columna», una paradoja que confunde más de lo que aclara.

## S15 · Lectura CSV/Excel y opciones del parser (`S15-dtype-contract`, ¶1)
- Párrafo 0: «Los totales no se pueden sumar, aunque el head() se vea bien». En pandas 3.0.5, monto.sum() sobre la columna str no falla: concatena ('15,50SIN_DATO22,10'). Conviene decir «sum() no suma: pega los textos», que es más exacto y más alarmante.
- Párrafo 1: «el parámetro decimal es el camino idiomático cuando no hay comas de miles». Verificado: decimal=',' solo no basta si hay un marcador como SIN_DATO; monto sigue siendo str hasta declarar na_values.
- El caption actual («Un dict columna→tipo no comprueba que la columna exista») es cierto (verificado), pero la figura no lo muestra.

## S15 · loc, iloc, filtros y assign (`S15-new-b5`, ¶1)
- Párrafo 0: «La diferencia etiqueta/posición es la fuente clásica de off-by-one cuando el Index ya no es 0..n-1 sino cliente_id», pero el código del bloque usa el índice por defecto, donde loc[0] e iloc[0] coinciden; el aprendiz no ve el error que se le advierte. El caso más inmediato está en el propio bloque: sub conserva la etiqueta 1, y sub.loc[0] lanza KeyError: 0 (verificado con pandas 3.0.5).
- Párrafo 2: «iloc[0, 0] lee la celda en la esquina superior izquierda» es cierto para la tabla impresa, pero conviene decir «primera fila y primera columna por posición»: con un Index puesto con set_index, esa columna ya no cuenta (verificado: d2.iloc[0, 0] da 0.9, no C001).

## S15 · Chained assignment y semántica de copias (`S15-new-b6`, ¶1)
- Párrafo 0: «escribe en el DataFrame padre… el objeto intermedio `df[mask]` siempre se comporta como copia» — verificado en pandas 3.0.5 (el mensaje del aviso dice literalmente «because the intermediate object on which we are setting values always behaves as a copy (due to Copy-on-Write)»).
- Párrafo 0: «en pantalla el flag “revisar” parece seteado». Con pandas 3 la columna no aparece en df en ningún momento; solo existiría en el intermedio, que nunca se imprime. La frase describe el síntoma de pandas 2.x o de un notebook donde se imprimió otra variable; conviene decir «crees que el flag quedó seteado» en vez de «en pantalla parece».
- Párrafo 1: «consenso Real Python / Data School / pandas docs» es una cita sin enlace; para el estándar del curso conviene enlazar la guía de Copy-on-Write de pandas (la URL que imprime el propio aviso).

## S15 · Strings, nullable, fechas y categorías (`S15-new-b7`, ¶1)
- Párrafo 0: mezcla cuatro ideas (str/string/object, Int64, category, «tipar es declarar intención») en unas 200 palabras. Conviene partirlo en dos párrafos: texto (str/string/object) y números/etiquetas (Int64, category).
- Párrafo 0: «El default de una columna de texto homogéneo es `str`: solo admite cadenas o ausentes (`NaN`), y meterle un número provoca error». Verificado, pero string se comporta igual (TypeError con 5); el texto puede hacer creer que string sí admite números.
- Párrafo 0: «Verlo en una columna de Excel o en una lista de Python significa que hay tipos mezclados»: el sujeto de «verlo» (object) queda lejos; un principiante puede leer que ver una columna de Excel ya significa mezcla.
- Párrafo 2: «un NaN cada uno» — para la fecha es NaT, no NaN (verificable con s15_th_5). El propio párrafo 1 define NaT.

## S15 · Coerción explícita y schema (`S15-new-b8`, ¶2)
- Párrafo 1: «Si el CSV trae solo tokens por defecto (`NA`, `N/A`), el delta de `to_numeric` puede ser **0**». Verificado: con read_csv, N/A ya es NaN, monto sale float64 y el delta es 0. «Puede ser» es demasiado blando: con solo esos tokens el delta es siempre 0.
- Párrafo 1: «falla explicable (`KeyError` / mensaje con el nombre)». El KeyError nativo de pandas solo trae el nombre entre comillas (KeyError('monto')) y aparece en la primera columna que falta, no en todas. Conviene sugerir comprobar todas las columnas antes de convertir y lanzar un mensaje propio.
- Párrafo 2: «dtypes finales string/float64»: se entiende como plantilla; el lector no sabe que es cliente_id/monto. Basta con nombrar las columnas.

## S15 · CSV, Excel y contrato Parquet (`S15-new-b9`, ¶2)
- Párrafo 0: «Parquet… preserva tipos de forma nativa» y el código guarda un dict llamado parquet_contract, pero nunca se escribe Parquet. El nombre puede hacer creer que hubo export Parquet; «schema_contract» o «dtypes_contract» sería más honesto.
- Párrafo 1: «al reingestar suele aparecer una columna `Unnamed: 0`». Con read_csv sin index_col aparece siempre, no «suele»; verificado también con Excel (to_excel sin index=False → Unnamed: 0).
- Párrafo 2: «Excel en BytesIO releído con las mismas columnas»: verificado, pero el bloque no dice que Excel también pierde string y category (vuelven str). Sin decirlo, el lector puede creer que Excel conserva el contrato de tipos.
- Código del bloque: la salida publicada parquet_contract {'cliente_id': 'str', …} contradice el schema de CP-N2-A que pide cliente_id string (párrafo de T3-A); el ejemplo exporta un contrato que el propio curso llama inferido, no declarado.

## S15 · Índices, formatos, provenance y memoria (`S15-new-b10`, ¶2)
- Párrafo 1: «El repr cambia con opciones de display». Verificado con display.max_rows; con display.precision=2 y estos valores (1.0, 2.0) el repr no cambia. El ejemplo del laboratorio debería usar max_rows o valores con más decimales para que el aviso se pueda observar.
- Párrafo 1: «sin él, Windows escribe fines de línea \r\n»: según la documentación, el default es os.linesep; no ejecutado en Windows. La huella con \r\n sí es distinta (926020b2891f contra dff001519894).
- Párrafo 1 mezcla dos temas: index=False (ya explicado en el bloque anterior) y el hash. La primera frase repite T4-A y retrasa la idea nueva.
- Párrafo 2: «sin deep=True subestimas el costo real». Verificado: 164 bytes sin deep contra 254 con deep=True para el df del bloque.
