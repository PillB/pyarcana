/**
 * S08 — Archivos, CSV, JSON y contratos de ingesta
 *
 * Renamed from the pre-V3 id "pandas" to match what this section actually teaches.
 * The id is the URL hash and a learner save key; saved progress is carried across
 * by migrateSectionIds in src/lib/section-id-migrations.ts.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section08: CourseSection = {
  id: "files-ingestion",
  index: 8,
  title: "Archivos, CSV, JSON y contratos de ingesta",
  shortTitle: "Archivos e ingesta",
  tagline: "Leer archivos, separar registros problemáticos y dejar cuentas verificables",
  estimatedHours: 9,
  level: "Intermedio",
  phase: 0,
  icon: "FileStack",
  accentColor: "bg-gradient-to-br from-green-500 to-emerald-600",
  jobRelevance:
    "En banca, tecnología financiera o comercio minorista en Perú, un primer proceso ETL extrae datos de archivos, los transforma y carga los resultados. Suele comenzar con un CSV, un archivo de texto organizado en filas y columnas, y un JSON, un formato de texto para datos estructurados. Tu trabajo es conservar tildes y montos, apartar cada fila irregular con su motivo y calcular una huella del archivo original. También dejas un manifiesto de corrida: un JSON con las cuentas de esa ejecución. Aquí construyes un proceso que falla de forma cerrada: si sus cuentas no cuadran o solo puede publicar una parte, se detiene y no publica nada. Además, reconcilia cada fuente para comprobar que todos sus registros llegaron a una salida. En una entrevista para un puesto inicial, esa disciplina demuestra que sabes encontrar pérdidas en vez de esconderlas tras un resultado que parece completo.",
  learningOutcomes: [
    { text: "Abrir archivos con `Path`, la herramienta de Python para representar rutas, y usar `with`, un bloque que cierra el archivo al salir; declarar `encoding='utf-8'`, la regla que convierte sus bytes en caracteres" },
    { text: "Controlar saltos de línea y usar escritura atómica, un patrón que publica el archivo completo mediante un temporal y `os.replace`" },
    { text: "Leer y escribir CSV, un formato tabular de texto, con encabezados y conversiones de tipos controladas" },
    { text: "Enviar registros irregulares a cuarentena, una salida separada que conserva el registro y el motivo del rechazo" },
    { text: "Convertir entre datos de Python y JSON, y trabajar con JSONL, que guarda un objeto JSON por línea" },
    { text: "Validar un esquema mínimo —las claves y valores permitidos—, incluidos valores `null`, que representan ausencia explícita, y valores predeterminados acordados" },
    { text: "Calcular SHA-256, una huella del contenido, conservar una copia de respaldo y registrar la procedencia observada de cada entrada" },
    { text: "Emitir un manifiesto de corrida, el JSON que resume la ejecución, con conteos que cumplan `n_in == n_clean + n_quarantine`" },
  ],
  theory: [
    {
            heading: "El archivo que no escribiste tú",
      paragraphs: [
        "En S07 arreglaste el texto que ya tenías en memoria. Ahora ese texto llega dentro de un archivo que preparó otra persona, en otra máquina, con otro programa, y que nadie va a corregir por ti. Un exportado de Excel puede traer punto y coma en vez de coma. También puede empezar con tres bytes invisibles, la marca **BOM** (*byte order mark*), que Excel añade al guardar «CSV UTF-8» y que se pegan al nombre de la primera columna. Y puede llegar como «MuÃ±oz» donde debería decir «Muñoz». Esa tercera merece nombre propio, porque la explicación intuitiva —«está en una codificación antigua»— no es la correcta y lleva a arreglarlo mal. Lo que pasó es un desencuentro entre quien escribió y quien leyó: los bytes son UTF-8 correctos y alguien los interpretó como Windows-1252 o Latin-1, de modo que un carácter de dos bytes se leyó como dos caracteres. De las tres, es la peligrosa: no falla, solo miente.",
        "Por eso la primera decisión es dónde se detiene el programa. Cuando una fila no cumple lo prometido, hay dos salidas malas y una buena. Descartarla en silencio pierde información. Rellenarla con un valor plausible inventa información. La buena es la **cuarentena**: la fila se aparta a un archivo propio, acompañada del motivo por el que no pasó y de su texto original intacto. Nadie tiene que adivinar después qué se descartó ni por qué.",
        "La cuarentena solo sirve si las cuentas cuadran, y esa es la idea que sostiene la sección entera. Si entraron mil filas, la suma de las limpias más las apartadas tiene que dar mil exactamente. A esa comprobación se le llama **reconciliación**, y cuando no cuadra el programa termina con error en lugar de publicar un resultado a medias. Un resultado a medias es peor que ninguno, porque parece completo.",
        "Falta poder responder de dónde salió todo esto. Cada corrida deja dos rastros. La **procedencia registrada** reúne hechos observados sobre el archivo de entrada, como su ruta, tamaño y momento de recepción. SHA-256 calcula sobre los bytes una **huella de contenido**. Los mismos bytes producen la misma huella; si algo cambia, es abrumadoramente probable que la huella también cambie. La huella permite reconocer el contenido. No dice quién creó el archivo, si es auténtico, cuándo se obtuvo ni de qué fuente provino. El **manifiesto** cuenta cuántos registros entraron por cada fuente, cuántos salieron limpios y cuántos quedaron apartados. Con ambos rastros puedes comparar la corrida del martes con la del miércoles sin abrir los datos.",
        "Verás dos formas de guardar JSON. Un archivo con una lista completa debe leerse entero antes de trabajar con sus datos. En cambio, **JSONL** guarda un objeto JSON por línea: puedes leerlo poco a poco y añadir al final sin reescribirlo. Para una cuarentena que crece durante la corrida, puedes añadir cada línea al momento o publicar una versión completa al final. La primera opción muestra el progreso. La segunda evita que alguien lea una versión a medias. En T1-B conocerás la escritura atómica y podrás comparar los fallos y límites de ambas.",
        "La pregunta que atraviesa la sección es de contabilidad, no de programación: **¿cuántas filas entraron y dónde está cada una ahora?** Trabajarás con la **biblioteca estándar**, el conjunto de herramientas que Python incluye sin instalar bibliotecas externas. Esas herramientas se agrupan en **módulos**, archivos que reúnen funciones y otros nombres relacionados. `import` pone esos nombres a disposición del programa. Aquí usarás `pathlib`, `csv`, `json`, `hashlib` y `decimal`; este último proporciona `Decimal`. Pandas llega en el bloque intermedio. Antes conviene entender qué trabajo te ahorrará.",
      ],
      callout: {
        type: "info",
        title: "CP-N1-B, el segundo incremento del proyecto acumulativo del Nivel 1 — qué cuenta como cierre",
        content:
          "Al finalizar esta sección demuestras un ETL local reproducible: clean + quarantine + manifest reconciliado por fuente, con hash del crudo y exit ≠ 0 si no cuadra. El CLI instalable llega en S10 (Módulos & CLI). Solo datos sintéticos; sin PII real ni claims de fraude o parentesco.",
      },
     },
     {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia. Orden de los subtemas, ritmo, vocabulario y criterio de cierre.",
        "**Orden de los subtemas.** T1 trata los archivos: rutas con `pathlib`, UTF-8, escritura atómica y saltos de línea. T2 pasa al CSV: dialecto, conversión de tipos y cuarentena. T3 cubre JSON: lista frente a JSONL, schema y nulos. T4 cierra con procedencia: huella del crudo, copia de respaldo, manifest y reconciliación.",
        "**Ritmo orientativo (unas 9 horas).** De esas, tres para el núcleo: al terminarlo ya puedes leer un CSV ajeno sin que el encoding ni las filas irregulares te sorprendan. El resto se va en la práctica guiada, el proyecto del bloque y el autochequeo. No hace falta hacerlo de una sentada.",
        "**Vocabulario que se usa a lo largo de la sección.** *Ruta* (`pathlib.Path`): la dirección de un archivo, escrita de forma que funcione igual en Windows, macOS y Linux. *Dialecto*: las reglas concretas de un CSV, empezando por el separador. *Falla cerrada*: si la reconciliación no cuadra, el programa termina con código distinto de cero y no publica nada.",
        "**Criterio de cierre (CP-N1-B).** Un ETL local reproducible: archivo limpio, archivo de cuarentena y manifest reconciliado por fuente, con la huella del crudo y salida distinta de cero si las cuentas no cuadran. La CLI instalable llega en S10.",
        "**Qué integra.** Los normalizadores de S05 a S07 y el modelo en memoria de S06. Entorno local, datos sintéticos en `data/` y salidas en `out/`.",
        "**Límites.** Solo la biblioteca estándar. Nunca datos personales reales, nunca inferencia automática de parentesco o fraude.",
      ],
      code: {
        language: 'python',
        title: "s08_gate_contract.py",
        code: `def s08_gate_contract():
    return {
        "gate": "CP-N1-B",
        "stack": ["pathlib", "csv", "json", "hashlib", "Decimal"],
        "artifacts": ["clean", "quarantine", "manifest"],
        "reconcile": "n_in == n_clean + n_quarantine",
        "real_pii_ok": False,
    }

c = s08_gate_contract()
print("gate", c["gate"])
print("artifacts", ",".join(c["artifacts"]))
print("reconcile", c["reconcile"])
print("real_pii_ok", c["real_pii_ok"])`,
        output: `gate CP-N1-B
artifacts clean,quarantine,manifest
reconcile n_in == n_clean + n_quarantine
real_pii_ok False`,
      },
     },
     {
      heading: "pathlib, with, modos y encodings",
      subtopicId: "S08-T1-A",
      paragraphs: [
        "`pathlib.Path` unifica rutas en Windows, macOS y Linux: `Path('data') / 'clients.csv'` evita armar strings con `\\` o `/` a mano. `Path.read_text(encoding='utf-8')` y `write_text` son convenientes.",
        "Cuando una línea no se puede leer o convertir, el programa se detiene allí y no ejecuta las líneas posteriores. Por eso, en S08 comprobamos primero todo lo que sí podemos reconocer: que exista la ruta, que estén las claves requeridas y que el texto tenga la forma esperada. S09 enseñará cómo responder a otros fallos y decidir si el programa continúa o termina.",
        "`with path.open(...) as f` abre el archivo y guarda en `f` el objeto con el que lo lees o escribes. Las líneas indentadas bajo `with` forman su **bloque**: el grupo de instrucciones que `with` controla. Cuando sales de ese bloque, Python cierra el archivo incluso si una operación lanza una excepción. En CP-N1-B no abres archivos por curiosidad. Necesitas un rastro auditable de cada entrada y salidas predecibles para el manifiesto.",
        "Modos: `r` lee, `w` trunca, `a` añade y `x` crea un archivo nuevo; este último falla si el archivo ya existe. **Siempre** declara `encoding='utf-8'` al trabajar con texto. En Windows, el sistema puede usar por omisión otra codificación. Esa preferencia regional se llama *locale* y varía entre máquinas, por lo que no sirve como contrato entre equipos. En la ingesta principal, `errors='strict'` detiene la lectura ante bytes que UTF-8 no puede interpretar. `errors='replace'` sustituye caracteres y `errors='ignore'` los descarta. Úsalos solo en vistas diagnósticas que no produzcan `clean` ni reemplacen la evidencia cruda. En esta sección trabajarás únicamente con `pathlib`, `csv`, `json`, `hashlib`, `shutil`, `os`, `uuid`, `tempfile`, `io` y `Decimal`, todos incluidos con Python. `tempfile` crea carpetas y archivos temporales para que los ejemplos no toquen tus datos. `io.StringIO` es un archivo en memoria: se lee igual que uno en disco. El módulo `uuid` crea identificadores diseñados para distinguir una ejecución de otra. Necesitas `os` porque la escritura atómica de T1-B termina en `os.replace`.",
        "`path.exists()` e `is_file()` permiten rechazar una ruta ausente con un mensaje claro antes de abrirla. No garantizan que el archivo siga allí: entre la comprobación y la apertura puede desaparecer, cambiar o ser reemplazado. Esa carrera se conoce como **TOCTOU**, sigla de *time of check to time of use*: el tiempo entre comprobar y usar. Si el archivo desaparece después de comprobarlo, el programa se detiene al abrirlo; S09 enseña qué decisión tomar en ese punto. Tampoco supongas cuál es el directorio de trabajo del entorno de desarrollo. Ancla las rutas con `Path(__file__).resolve().parent` o documenta rutas relativas como `data/` y `out/`. Si los bytes no cumplen el contrato UTF-8, no produzcas `clean`: conserva el archivo crudo y apártalo para revisarlo. No arregles las tildes a ojo.",
      ],
      code: {
        language: 'python',
        title: "path_utf8.py",
        code: `from pathlib import Path
import tempfile

def demo_path_write(td=None):
    td = Path(td or tempfile.mkdtemp())
    p = td / "intake.txt"
    p.write_text("línea1\\nlínea2\\n", encoding="utf-8")
    with p.open("r", encoding="utf-8") as f:
        lines = f.read().splitlines()
    return p.exists(), lines

print(demo_path_write())`,
        output: `(True, ['línea1', 'línea2'])`,
      },
      callout: {
        type: "tip",
        title: "UTF-8 explícito",
        content:
          "En Windows el default de texto no siempre es UTF-8. Para intake del gate: encoding='utf-8' siempre; si el export trae BOM de Excel, usa 'utf-8-sig' de forma documentada.",
      },
    },
    {
      heading: "Contraejemplo: pegar rutas como texto",
      paragraphs: [
        "Si pegas la carpeta y el archivo como textos, es fácil olvidar el separador y obtener `dataclients.csv`. Si escribes `\\` a mano, la ruta funciona en Windows, pero en Linux esa barra es un carácter más del nombre: `parts` muestra un solo elemento, un archivo llamado `data\\clients.csv`.",
        "`PurePosixPath` y `PureWindowsPath` representan rutas de Linux o macOS y de Windows sin tocar el disco, así que sirven para comparar. Con el operador `/`, cada una pone su separador y la ruta queda dividida en carpeta y archivo; en tu código, `Path` elige el separador del sistema donde corre.",
      ],
      code: {
        language: 'python',
        title: "rutas_como_texto.py",
        code: `# Error: armar la ruta pegando textos
from pathlib import PurePosixPath, PureWindowsPath

carpeta = "data"

print(carpeta + "clients.csv")
print("partes en Linux:", PurePosixPath(carpeta + "\\\\" + "clients.csv").parts)

# Corrección: el operador / pone el separador de cada sistema
print("partes en Linux:", (PurePosixPath(carpeta) / "clients.csv").parts)
print(PurePosixPath(carpeta) / "clients.csv", "|", PureWindowsPath(carpeta) / "clients.csv")`,
        output: `dataclients.csv
partes en Linux: ('data\\\\clients.csv',)
partes en Linux: ('data', 'clients.csv')
data/clients.csv | data\\clients.csv`,
      },
    },
    {
      heading: "Contraejemplo: leer UTF-8 con otra codificación",
      paragraphs: [
        "El archivo se escribe en UTF-8, donde la `ñ` ocupa dos bytes. El error lo lee con `cp1252`, la codificación regional que muchas instalaciones de Windows usan por omisión, y cada uno de esos dos bytes se convierte en un carácter: `Muñoz` aparece como `MuÃ±oz` sin ningún error.",
        "Aquí la codificación equivocada está escrita a propósito para que el resultado sea igual en cualquier máquina. Si omites `encoding`, Python usa la del sistema y el mismo daño aparece solo en algunos equipos. Con `encoding=\"utf-8\"` al escribir y al leer, la segunda lectura devuelve `Muñoz`.",
      ],
      code: {
        language: 'python',
        title: "mojibake.py",
        code: `# Error: leer con la codificación regional de otra máquina (cp1252, común en Windows)
from pathlib import Path
import tempfile

td = Path(tempfile.mkdtemp())
p = td / "clientes.txt"
p.write_text("id;apellido\\nC001;Muñoz\\n", encoding="utf-8")

print(p.read_text(encoding="cp1252"), end="")

# Corrección: el contrato declara UTF-8 al escribir y al leer
print(p.read_text(encoding="utf-8"), end="")`,
        output: `id;apellido
C001;MuÃ±oz
id;apellido
C001;Muñoz`,
      },
    },
    {
      heading: "Newlines y escritura atómica",
      subtopicId: "S08-T1-B",
      paragraphs: [
        "CSV en Python: abre con `newline=''` para que el módulo `csv` controle terminadores y no pelee con la traducción de newlines del runtime. Un fin de línea es LF (`\\n`) en Linux y macOS, y CRLF (`\\r\\n`, es decir, CR seguido de LF) en Windows. En salidas del pipeline prefiere LF aunque el input haya venido de Excel en Windows. Sin `newline=''`, Windows puede insertar CR dobles y el dialecto se rompe al releer el clean. Por la misma razón, `write_atomic` escribe con `newline=\"\\n\"`: sin ese argumento, Windows convierte cada `\\n` en `\\r\\n`.",
        "**Escritura atómica** (contrato único del curso, no hay otro): creas un temporal **único** en el **mismo** directorio que el destino con `tempfile.mkstemp(dir=path.parent, prefix=path.name + \".\", suffix=\".tmp\")`, cierras su descriptor, escribes el contenido completo y luego `os.replace(tmp, dest)`. Si el proceso muere a medias, el consumidor del clean no ve un archivo truncado a la mitad. El temporal va en el **mismo** directorio porque `os.replace` solo es atómico dentro de un sistema de archivos, y el nombre debe ser **único por corrida**: `mkstemp` lo garantiza. Un `.tmp` con nombre fijo, como `clean.csv.tmp`, parece equivalente, pero dos ejecuciones simultáneas escriben sobre el mismo archivo y una publica una mezcla de ambas. El contraejemplo de este tema lo muestra paso a paso. Un detalle: `mkstemp` crea el temporal con permisos solo para tu usuario (modo `0600`) y `os.replace` conserva esos permisos en el destino. Si otro usuario del sistema debe leer `clean`, ajusta los permisos antes de publicar.",
        "Si el lote cabe en memoria, `write_atomic` puede acumularlo y publicarlo una vez al final. Quien lea el destino verá la versión anterior completa o la nueva completa. Si el proceso se interrumpe antes de `os.replace`, seguirá viendo la anterior y puede quedar un temporal que una tarea de mantenimiento deberá retirar. Añadir JSONL línea por línea muestra el progreso sin guardar todo el lote en memoria, pero una interrupción puede dejar incompleta la última línea. La escritura atómica tampoco asegura por sí sola que los datos sobrevivan a un corte de energía. `flush` entrega al sistema operativo el texto pendiente y `fsync` le pide persistir los bytes. Según el sistema de archivos, también debes sincronizar el directorio. En el laboratorio publicamos la versión completa porque el lote cabe en memoria; el bloque ejecutable muestra solo ese camino lineal.",
        "Detectar `\\r\\n` o `\\n` en los bytes de entrada permite registrar `newline_style='CRLF'`, `newline_style='LF'` o `newline_style='mixed'` como una propiedad observada del archivo. Ese dato no demuestra qué sistema operativo produjo el archivo. Tampoco lo arregla ni reescribe el crudo: solo deja evidencia útil para investigar exportaciones irregulares. El You Do reutilizará el mismo `write_atomic` para `clean`, `quarantine` y `manifest`.",
      ],
      code: {
        language: 'python',
        title: "atomic_write.py",
        code: `from pathlib import Path
import os, tempfile
td = Path(tempfile.mkdtemp())
dest = td / "out.txt"

def write_atomic(path: Path, text: str) -> None:
    path = Path(path)
    # Unico por corrida. Con un \"out.txt.tmp\" fijo, dos procesos que escriben
    # a la vez comparten el temporal y os.replace publica una mezcla de ambos.
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=path.name + ".", suffix=".tmp")
    os.close(fd)
    tmp = Path(tmp_name)
    tmp.write_text(text, encoding="utf-8", newline="\\n")  # LF también en Windows
    os.replace(tmp, path)

write_atomic(dest, "hola\\n")
print(dest.read_text(encoding="utf-8"), end="")
print("sobra algun .tmp:", any(p.suffix == ".tmp" for p in td.iterdir()))
sample = b"a\\r\\nb\\n"
print("tiene CRLF", b"\\r\\n" in sample)`,
        output: `hola
sobra algun .tmp: False
tiene CRLF True`,
      },
      callout: {
        type: "warning",
        title: "No dejes dest truncado",
        content:
          "Evita open(dest,'w') largos sin temp: un corte a mitad de escritura deja basura a los consumidores del clean. Contrato del curso: temporal único por corrida (mkstemp en el mismo directorio) + os.replace.",
      },
    },
    {
      heading: "Contraejemplo: escribir directo sobre clean.csv",
      paragraphs: [
        "El código simula una corrida que se corta a la mitad: escribe solo los primeros 15 caracteres de la versión nueva y se detiene. En el error, esa escritura ocurre directamente sobre `clean.csv`, que `open` en modo `w` ya había vaciado. Por eso el consumidor lee `'id,nombre\\nC001,'`, que no es ni la versión anterior ni la nueva.",
        "En la corrección, el mismo corte ocurre dentro del temporal y `os.replace` nunca llega a ejecutarse. El consumidor sigue leyendo la versión anterior completa, con C001 y C002, y el temporal que quedó lo retira después una tarea de mantenimiento.",
      ],
      code: {
        language: 'python',
        title: "escritura_directa.py",
        code: `# Error: escribir directo sobre el destino; la corrida se corta a la mitad
from pathlib import Path
import os, tempfile

td = Path(tempfile.mkdtemp())
dest = td / "clean.csv"
anterior = "id,nombre\\nC001,Ana\\nC002,Luis\\n"
nueva = "id,nombre\\nC001,Ana\\nC002,Luis\\nC003,Rosa\\n"

dest.write_text(anterior, encoding="utf-8")
with dest.open("w", encoding="utf-8") as f:
    f.write(nueva[:15])  # aquí se detiene el proceso (simulado)
print("el consumidor lee:", repr(dest.read_text(encoding="utf-8")))

# Corrección: temporal único + os.replace; el mismo corte ocurre antes de publicar
dest.write_text(anterior, encoding="utf-8")
fd, tmp_name = tempfile.mkstemp(dir=td, prefix="clean.csv.", suffix=".tmp")
os.close(fd)
Path(tmp_name).write_text(nueva[:15], encoding="utf-8")  # corte: os.replace nunca llega
print("el consumidor lee:", repr(dest.read_text(encoding="utf-8")))`,
        output: `el consumidor lee: 'id,nombre\\nC001,'
el consumidor lee: 'id,nombre\\nC001,Ana\\nC002,Luis\\n'`,
      },
    },
    {
      heading: "Contraejemplo: un .tmp fijo mezcla dos escrituras",
      paragraphs: [
        "Con un temporal de nombre fijo, dos escritores comparten el mismo archivo. Cada uno empieza a escribir desde su propia posición, así que sus bytes se pisan y `os.replace` publica una mezcla. El bloque reproduce el choque sin hilos ni azar: dos descriptores abiertos sobre el mismo `clean.csv.tmp`.",
        "Lee la salida por parejas. La primera línea muestra el error: el destino contiene `BBAA`, que no es el contenido de ninguno de los dos escritores. La segunda muestra la corrección: cada escritor recibe su propio temporal con `mkstemp`, y el destino queda con `BB`, el contenido completo del último que publica, sin mezcla. La tercera confirma que no sobra ningún temporal.",
      ],
      code: {
        language: 'python',
        title: "tmp_fijo_vs_mkstemp.py",
        code: `from pathlib import Path
import os, tempfile
td = Path(tempfile.mkdtemp())

# Error: dos escritores comparten el mismo temporal fijo
dest_fijo = td / "clean_fijo.csv"
tmp_fijo = dest_fijo.with_name(dest_fijo.name + ".tmp")
a = open(tmp_fijo, "w", encoding="utf-8")
b = open(tmp_fijo, "w", encoding="utf-8")
a.write("AAAA"); a.flush()
b.write("BB"); b.flush()
a.close(); b.close()
os.replace(tmp_fijo, dest_fijo)
print("error: publicado =", dest_fijo.read_text(encoding="utf-8"))

# Corrección: cada escritor tiene su temporal único en el mismo directorio
dest = td / "clean.csv"
fa, ta = tempfile.mkstemp(dir=dest.parent, prefix=dest.name + ".", suffix=".tmp")
fb, tb = tempfile.mkstemp(dir=dest.parent, prefix=dest.name + ".", suffix=".tmp")
os.write(fa, b"AAAA")
os.write(fb, b"BB")
os.close(fa); os.close(fb)
os.replace(ta, dest)
os.replace(tb, dest)
print("corrección: publicado =", dest.read_text(encoding="utf-8"))
print("sobran temporales:", any(p.suffix == ".tmp" for p in td.iterdir()))`,
        output: `error: publicado = BBAA
corrección: publicado = BB
sobran temporales: False`,
      },
      callout: {
        type: "warning",
        title: "Nombre fijo = carrera",
        content:
          "`clean.csv.tmp` fijo no es un temporal: es un archivo compartido. Usa `mkstemp` en el mismo directorio y cierra el descriptor antes de escribir por ruta.",
      },
    },
    {
      heading: "Dialectos, headers y tipos",
      figure: {
        id: "S08-quarantine-split",
        caption:
          "n_in = n_clean + n_quarantine. Si la suma no cuadra, perdiste filas sin enterarte.",
        alt:
          "Tres etapas —entrada, validar, clean— con una frontera tras validar que marca la salida a cuarentena.",
      },
      subtopicId: "S08-T2-A",
      paragraphs: [
        "`csv.DictReader` y `DictWriter` trabajan con encabezados: cada registro leído produce un `dict`. **Declara `fieldnames`** al escribir; no confíes en el orden que muestra Excel. Antes de leer registros, valida una sola vez que estén todas las columnas requeridas, que ningún encabezado se repita y si la política permite columnas adicionales. Un fallo allí corresponde a toda la fuente, no a muchas filas individuales. La conversión de tipos (`int`, `Decimal`) es explícita: una fila que falla va a cuarentena con `{raw, record_number, reason}`, la forma que usa toda la sección. `raw` es el texto original exacto de la fila. Como `DictReader` ya interpretó la fila, este bloque añade `parsed_row`, su versión como `dict`, para ayudar a revisarla; nunca reemplaza a `raw`. Si una fila trae más campos que el encabezado, `DictReader` guarda los sobrantes en una lista bajo la clave `None`; si trae menos, completa los que faltan con `None`. Por eso `C004` muestra `None: ['extra']` y `C003` muestra `'monto': None`. Muchas fracciones decimales no se pueden representar exactamente con un `float` binario y eso puede introducir diferencias de redondeo. Por eso el contrato monetario del curso construye `Decimal` desde el texto, lo cuantiza a `0.01` y lo serializa como texto (`\"10.50\"`).",
        "Fechas pueden quedarse como **string ISO** (`YYYY-MM-DD`) en N1-B: basta un string si el contrato lo documenta. Cuando un ejercicio necesite fecha y hora, `datetime(2026, 1, 15, 10, 0, 0).isoformat()` escribe ese mismo formato. Lo crítico es el **contrato de columnas** (nombres, tipos, required) versionado en el manifest o en el README del pipeline. Si falta una columna requerida o el cast falla, la fila **no** entra a clean.",
        "Dialectos reales en Latam: `delimiter=';'` es común en exports Excel en español; la coma es el default anglosajón. Ese mismo Excel suele guardar la coma decimal (`10,50`): el predicado manda ese monto a cuarentena con `cast_monto`, como muestra `C002` en la segunda línea. Acuerda el formato decimal con la fuente, o normalízalo de forma documentada antes de convertir. El BOM de Excel “CSV UTF-8” se quita abriendo con `encoding='utf-8-sig'`. **No** asumas el dialecto: inspecciona las primeras líneas o el contrato de la fuente y deja delimiter/encoding **explícitos** en el código de ingesta.",
      ],
      code: {
        language: 'python',
        title: "csv_dict.py",
        code: `import csv, io
from decimal import Decimal

def monto_usable(row):
    required = ("id", "nombre", "monto")
    missing = [key for key in required if key not in row or row[key] is None]
    if missing:
        return False, "missing_key"
    value = row["monto"]
    if not isinstance(value, str):
        return False, "cast_monto"
    digits = value.replace(".", "", 1)
    if not value.isascii() or value.count(".") > 1 or not digits.isdecimal():
        return False, "cast_monto"
    return True, None

def parse_monto_rows(raw, delimiter=","):
    stream = io.StringIO(raw, newline="")  # un archivo en memoria
    reader = csv.DictReader(stream, delimiter=delimiter)
    headers = reader.fieldnames or []
    required = {"id", "nombre", "monto"}
    if len(headers) != len(set(headers)):
        return [], [], {"reason": "schema", "detail": "duplicate_header"}
    if required - set(headers):
        return [], [], {"reason": "schema", "detail": "missing_header"}
    if set(headers) - required:  # Esta fuente no permite columnas adicionales.
        return [], [], {"reason": "schema", "detail": "unexpected_header"}

    clean, quarantine = [], []
    start = stream.tell()
    for record_number, row in enumerate(reader, start=1):
        raw_record = raw[start:stream.tell()]  # texto original de la fila
        start = stream.tell()
        parsed_row = dict(row)
        if None in row or any(value is None for value in row.values()):
            quarantine.append({
                "raw": raw_record,
                "record_number": record_number,
                "reason": "col_count",
                "parsed_row": parsed_row,
            })
            continue
        usable, reason = monto_usable(parsed_row)
        if usable:
            parsed_row["monto"] = str(
                Decimal(parsed_row["monto"]).quantize(Decimal("0.01"))
            )
            clean.append(parsed_row)
        else:
            quarantine.append({
                "raw": raw_record,
                "record_number": record_number,
                "reason": reason,
                "parsed_row": parsed_row,
            })
    return clean, quarantine, None

raw_comma = "id,nombre,monto\\nC001,Ana,10.5\\nC002,Luis,20\\n"
raw_semi = "id;nombre;monto\\nC001;Ana;10.5\\nC002;Luis;10,50\\n"
raw_irregular = "id,nombre,monto\\nC003,Rosa\\nC004,Jose,7.5,extra\\n"
print(parse_monto_rows(raw_comma))
print(parse_monto_rows(raw_semi, delimiter=";"))
print(parse_monto_rows(raw_irregular))
# Excel "CSV UTF-8" a menudo trae BOM; en disco: open(..., encoding="utf-8-sig")
print("utf-8-sig quita BOM:", "\\ufeffid".encode().decode("utf-8-sig"))`,
        output: `([{'id': 'C001', 'nombre': 'Ana', 'monto': '10.50'}, {'id': 'C002', 'nombre': 'Luis', 'monto': '20.00'}], [], None)
([{'id': 'C001', 'nombre': 'Ana', 'monto': '10.50'}], [{'raw': 'C002;Luis;10,50\\n', 'record_number': 2, 'reason': 'cast_monto', 'parsed_row': {'id': 'C002', 'nombre': 'Luis', 'monto': '10,50'}}], None)
([], [{'raw': 'C003,Rosa\\n', 'record_number': 1, 'reason': 'col_count', 'parsed_row': {'id': 'C003', 'nombre': 'Rosa', 'monto': None}}, {'raw': 'C004,Jose,7.5,extra\\n', 'record_number': 2, 'reason': 'col_count', 'parsed_row': {'id': 'C004', 'nombre': 'Jose', 'monto': '7.5', None: ['extra']}}], None)
utf-8-sig quita BOM: id`,
      },
      callout: {
        type: "tip",
        title: "Cast controlado + dialecto Latam",
        content:
          "Monto que no cumple el formato decimal ASCII → cuarentena con `{raw, record_number, reason}`, más `parsed_row` si el lector ya interpretó la fila. Un export de Excel en Latinoamérica suele usar `delimiter=';'` y a veces BOM: `encoding='utf-8-sig'`.",
      },
    },
    {
      heading: "Contraejemplo: “parece número” no es número",
      paragraphs: [
        "`Decimal` lee más formas de las que acepta el contrato del curso: notación científica (`1e3`), el valor especial `NaN` (es decir, «no es un número») y dígitos de otros sistemas de escritura, como los de ancho completo `１２`. Si aceptas todo lo que `Decimal` entiende, esos valores entran a clean.",
        "La línea `total: NaN` muestra la consecuencia: un solo `NaN` convierte toda la suma en `NaN`. La corrección aplica primero el predicado de formato de T2-A (solo ASCII, un punto como máximo y dígitos) y manda las otras tres entradas a cuarentena con `cast_monto`.",
      ],
      code: {
        language: 'python',
        title: "parece_numero.py",
        code: `# Error: aceptar todo lo que Decimal sabe leer
from decimal import Decimal

valores = ["10.5", "1e3", "NaN", "１２"]

for v in valores:
    print(repr(v), "→", Decimal(v))
print("total:", Decimal("10.5") + Decimal("NaN"))

# Corrección: el formato acordado decide antes que Decimal
for v in valores:
    digits = v.replace(".", "", 1)
    if v.isascii() and v.count(".") <= 1 and digits.isdecimal():
        print(repr(v), "→", Decimal(v).quantize(Decimal("0.01")))
    else:
        print(repr(v), "→ cuarentena: cast_monto")`,
        output: `'10.5' → 10.5
'1e3' → 1E+3
'NaN' → NaN
'１２' → 12
total: NaN
'10.5' → 10.50
'1e3' → cuarentena: cast_monto
'NaN' → cuarentena: cast_monto
'１２' → cuarentena: cast_monto`,
      },
    },
    {
      heading: "Contraejemplo: columnas por posición",
      paragraphs: [
        "Un `dict` conserva el orden en que se insertaron sus claves, y dos fuentes pueden armar la misma fila en órdenes distintos. Si escribes `fila.values()` con `csv.writer`, cada valor cae en la columna que le toca por posición, no por nombre.",
        "La tercera línea muestra el error: `20.00` quedó bajo `id` y `C002` bajo `nombre`, sin ningún aviso. `DictWriter` con `fieldnames=[\"id\", \"nombre\", \"monto\"]` busca cada valor por su clave, y la salida corregida pone el monto de Luis en su columna aunque el dict llegara en otro orden.",
      ],
      code: {
        language: 'python',
        title: "columnas_por_posicion.py",
        code: `# Error: escribir los valores en el orden en que vienen
import csv, io

filas = [
    {"id": "C001", "nombre": "Ana", "monto": "10.50"},
    {"monto": "20.00", "id": "C002", "nombre": "Luis"},  # otra fuente armó el dict en otro orden
]

out = io.StringIO()
w = csv.writer(out, lineterminator="\\n")
w.writerow(list(filas[0].keys()))
for fila in filas:
    w.writerow(list(fila.values()))
print(out.getvalue(), end="")

# Corrección: DictWriter con fieldnames declarados
out = io.StringIO()
w = csv.DictWriter(out, fieldnames=["id", "nombre", "monto"], lineterminator="\\n")
w.writeheader()
for fila in filas:
    w.writerow(fila)
print(out.getvalue(), end="")`,
        output: `id,nombre,monto
C001,Ana,10.50
20.00,C002,Luis
id,nombre,monto
C001,Ana,10.50
C002,Luis,20.00`,
      },
    },
    {
      heading: "Filas irregulares y cuarentena",
      subtopicId: "S08-T2-B",
      paragraphs: [
        "Un **registro lógico CSV** es un registro completo reconocido por el lector CSV; puede ocupar varias líneas físicas cuando un campo entre comillas contiene un salto de línea. Un registro con más o menos columnas que el encabezado es irregular. No lo arregles ni lo trunques en silencio: envíalo a cuarentena con un motivo estable (`reason: \"col_count\"`) y conserva como `raw` su texto original exacto. Es la misma forma de toda la sección: `{raw, record_number, reason}`. `csv.reader` solo entrega una lista, así que aquí no hay `parsed_row`. Para recuperar `raw`, el código lee desde `io.StringIO`: `stream.tell()` dice en qué posición del texto va el lector, y el tramo entre dos posiciones es el registro original. Con un archivo abierto con `open()`, en cambio, `tell()` falla mientras recorres las filas (`OSError: telling position disabled by next() call`). Por eso, en disco, lee el archivo entero con `read_text(encoding='utf-8-sig')` y pasa ese texto a la función.",
        "Los valores de `reason` deben mantenerse estables, como `col_count`, `cast_monto` y `schema`. Así puedes contarlos en el manifiesto y resumir la calidad de la ingesta. No inventes una frase distinta en cada programa: las mismas causas deben conservar los mismos nombres. El recorrido queda claro y medible: entra un registro, documentas cómo lo transformas y registras dónde termina.",
        "`n_in` es el número de registros lógicos de datos que el lector intentó después del encabezado. Cada uno termina en `clean` o en `quarantine`, de modo que `n_in == n_clean + n_quarantine`. Si la política permite ignorar líneas físicas vacías, cuéntalas aparte como `n_blank_ignored`; no las escondas dentro de otra cantidad. Si la igualdad no se cumple para una fuente, el pipeline falla en T4.",
      ],
      code: {
        language: 'python',
        title: "quarantine_rows.py",
        code: `import csv, io

def quarantine_irregular(text):
    stream = io.StringIO(text, newline="")
    reader = csv.reader(stream)
    header = next(reader)
    clean, quarantine = [], []
    record_number = 0
    n_blank_ignored = 0

    start = stream.tell()
    for row in reader:
        raw_record = text[start:stream.tell()]
        start = stream.tell()
        if not row and not raw_record.strip():
            n_blank_ignored += len(raw_record.splitlines())
            continue

        record_number += 1
        if len(row) != len(header):
            quarantine.append({
                "raw": raw_record,
                "record_number": record_number,
                "reason": "col_count",
            })
        else:
            clean.append(dict(zip(header, row)))

    stats = {
        "n_in": record_number,
        "n_clean": len(clean),
        "n_quarantine": len(quarantine),
        "n_blank_ignored": n_blank_ignored,
    }
    return clean, quarantine, stats

text = "id,nombre\\nC001,Ana\\nC002,Luis,EXTRA\\nC003\\n"
print(quarantine_irregular(text))`,
        output: `([{'id': 'C001', 'nombre': 'Ana'}], [{'raw': 'C002,Luis,EXTRA\\n', 'record_number': 2, 'reason': 'col_count'}, {'raw': 'C003\\n', 'record_number': 3, 'reason': 'col_count'}], {'n_in': 3, 'n_clean': 1, 'n_quarantine': 2, 'n_blank_ignored': 0})`,
      },
      callout: {
        type: "danger",
        title: "Silenciar irregular = deuda",
        content:
          "La fila extra se pierde o desalinea columnas y corrompe n_in del manifest. Siempre quarantine + reason; nunca “arreglar” a ciegas.",
      },
    },
    {
      heading: "Contraejemplo: zip descarta columnas sin aviso",
      paragraphs: [
        "`zip` empareja elementos hasta que se acaba la lista más corta y descarta el resto sin aviso. Si armas el dict de cada fila con `dict(zip(header, row))`, una fila corta pierde columnas y una fila larga pierde lo que sobra.",
        "Las tres primeras líneas lo muestran: C002 sale sin `monto` y C003 sale sin `'extra'`, y las dos parecen filas normales. La corrección compara el largo antes de armar el dict, así que C002 y C003 van a cuarentena con `col_count` y `clean` solo contiene la fila que coincide con el encabezado.",
      ],
      code: {
        language: 'python',
        title: "zip_descarta.py",
        code: `# Error: zip arma el dict aunque falten o sobren columnas
header = ["id", "nombre", "monto"]
filas = [
    ["C001", "Ana", "10.50"],
    ["C002", "Luis"],
    ["C003", "Rosa", "7.00", "extra"],
]

for row in filas:
    print(dict(zip(header, row)))

# Corrección: comprobar el largo antes de armar el dict
clean, quarantine = [], []
for record_number, row in enumerate(filas, start=1):
    if len(row) != len(header):
        quarantine.append({"raw": ",".join(row), "record_number": record_number, "reason": "col_count"})
    else:
        clean.append(dict(zip(header, row)))
print("clean:", clean)
print("quarantine:", quarantine)`,
        output: `{'id': 'C001', 'nombre': 'Ana', 'monto': '10.50'}
{'id': 'C002', 'nombre': 'Luis'}
{'id': 'C003', 'nombre': 'Rosa', 'monto': '7.00'}
clean: [{'id': 'C001', 'nombre': 'Ana', 'monto': '10.50'}]
quarantine: [{'raw': 'C002,Luis', 'record_number': 2, 'reason': 'col_count'}, {'raw': 'C003,Rosa,7.00,extra', 'record_number': 3, 'reason': 'col_count'}]`,
      },
    },
    {
      heading: "Crear una lista a partir de otra",
      paragraphs: [
        "Una **comprensión de lista** es una forma breve de crear una lista nueva mientras Python recorre otra lista. Existe para reunir tres pasos en una expresión: revisar cada valor, decidir si debe conservarse y añadir el resultado a la lista nueva.",
        "En `[nombre for nombre in nombres if len(nombre) > 3]`, la parte `for nombre in nombres` recorre `nombres`. La condición `if len(nombre) > 3` conserva solo los nombres con más de tres caracteres. La expresión situada antes de `for` indica qué valor entra en la lista nueva.",
        "Prueba guiada: cambia `nombres` a `['Ana', 'Luis', 'Rosa']` y crea `cortos` con los nombres de tres caracteres o menos. Ejecuta `print(cortos)`: si obtienes `['Ana']`, recorriste, comprobaste y conservaste los valores correctos.",
      ],
      code: {
        language: 'python',
        title: "comprension_lista.py",
        code: `nombres = ['Ana', 'Luis', 'Sol']
largos = [nombre for nombre in nombres if len(nombre) > 3]
print(largos)`,
        output: `['Luis']`,
      },
      callout: {
        type: "tip",
        title: "Lee la expresión desde `for`",
        content:
          "Primero identifica qué lista se recorre y qué condición decide. Después mira a la izquierda de `for` para saber qué valor se añade a la lista nueva.",
      },
    },
    {
      heading: "Objetos/arrays y serialización JSON",
      subtopicId: "S08-T3-A",
      paragraphs: [
        "`json.loads` / `dumps` trabajan con strings; `load` / `dump` con archivos. Objects JSON → `dict`; arrays → `list`. **JSONL** (un objeto por línea, terminado en `\\n`) es útil para flujos de transacciones: puedes añadir una línea al final (*append*) sin reescribir el archivo entero. El demo I Do de T3-A escribe **ambos** formatos. JSON **no** tiene tipo Decimal: serializamos montos como strings (`\"10.00\"`) y al leerlos reconstruimos `Decimal` — **nunca** float.",
        "`ensure_ascii=False` preserva tildes legibles (`José`, `Ñahui`) en logs y en clean; con el default `True` verías `\\u00e9` y el review se vuelve ilegible. `sort_keys=True` ordena las claves de cada objeto y ayuda al determinismo del manifiesto, pero no cambia el orden de una lista. Si una lista como `sources` no tiene un orden de negocio, el programa debe ordenarla explícitamente por una clave estable, como `name`, antes de serializarla.",
        "`datetime` y `Decimal` no son serializables por defecto. Convierte fechas a `isoformat()` (o str ISO) y montos a string **antes** de `dumps`. Si olvidas el paso, captura `TypeError` y manda la fila a cuarentena o normaliza el campo — no uses `default=str` como escape silencioso en producción del gate.",
      ],
      code: {
        language: 'python',
        title: "json_ser.py",
        code: `import io, json
from decimal import Decimal

rows = [
    {"id": "T1", "monto": "10.00"},
    {"id": "T2", "monto": "2.50"},
]

array_file = io.StringIO()
json.dump(rows, array_file, ensure_ascii=False)
array_file.seek(0)  # vuelve al inicio; sin esto, load ya está al final y no lee nada
array_back = json.load(array_file)

jsonl_text = "".join(
    json.dumps(row, ensure_ascii=False) + "\\n" for row in rows
)
jsonl_back = [json.loads(line) for line in jsonl_text.splitlines()]
montos = [Decimal(row["monto"]) for row in jsonl_back]

print(array_back)
print(jsonl_text, end="")
print(montos)`,
        output: `[{'id': 'T1', 'monto': '10.00'}, {'id': 'T2', 'monto': '2.50'}]
{"id": "T1", "monto": "10.00"}
{"id": "T2", "monto": "2.50"}
[Decimal('10.00'), Decimal('2.50')]`,
      },
      callout: {
        type: "tip",
        title: "JSONL",
        content:
          "Para registros de transacciones que crecen al final: una línea = un json.dumps(row). El demo I Do de T3-A escribe array y JSONL.",
      },
    },
    {
      heading: "Contraejemplo: default=str convierte sin avisar",
      paragraphs: [
        "`default=str` le pide a `json.dumps` que convierta en texto cualquier valor que no sepa serializar. Con el `Decimal` el resultado parece correcto, pero el `set` de etiquetas se convierte en el texto `\"{'vip'}\"`, que al releer ya no es una lista sino un string.",
        "La corrección convierte cada campo a propósito: el monto con `str` y las etiquetas con `sorted`, que devuelve una lista, de modo que al releer `tags` vuelve como `['vip']`. Sin ninguna conversión, `dumps` se detiene con el `TypeError` del comentario, y ese error nombra el tipo que falta tratar (`Decimal`), no el campo; con el tipo buscas qué campos lo usan.",
      ],
      code: {
        language: 'python',
        title: "default_str.py",
        code: `# Error: default=str convierte cualquier cosa en texto sin avisar
import json
from decimal import Decimal

fila = {"id": "T1", "monto": Decimal("10.50"), "tags": {"vip"}}

texto = json.dumps(fila, default=str)
print(texto)
print("tags al releer:", repr(json.loads(texto)["tags"]))

# Corrección: convertir cada campo a propósito antes de dumps
salida = {"id": fila["id"], "monto": str(fila["monto"]), "tags": sorted(fila["tags"])}
texto = json.dumps(salida)
print(texto)
print("tags al releer:", repr(json.loads(texto)["tags"]))
# json.dumps(fila) sin default terminaría con:
# TypeError: Object of type Decimal is not JSON serializable`,
        output: `{"id": "T1", "monto": "10.50", "tags": "{'vip'}"}
tags al releer: "{'vip'}"
{"id": "T1", "monto": "10.50", "tags": ["vip"]}
tags al releer: ['vip']`,
      },
    },
    {
      heading: "Contraejemplo: un monto JSON como número pierde el cero",
      paragraphs: [
        "Si el JSON trae el monto como número, `json.loads` lo convierte en `float`, que guarda muchas fracciones decimales de forma aproximada. La suma de `0.10` y `0.20` da `0.30000000000000004` y la comparación con `0.30` falla; además, el cero final de `0.10` se perdió al leer.",
        "Cuando el monto viaja como texto, `Decimal` lo reconstruye exacto: la suma da `0.30` y la comparación da `True`. Por eso la regla del curso para JSON es escribir el monto como string y leerlo con `Decimal`.",
      ],
      code: {
        language: 'python',
        title: "monto_float.py",
        code: `# Error: el monto viaja como número JSON y vuelve como float
import json
from decimal import Decimal

texto = '[{"id": "T1", "monto": 0.10}, {"id": "T2", "monto": 0.20}]'
filas = json.loads(texto)
total = filas[0]["monto"] + filas[1]["monto"]
print("float:", filas[0]["monto"], "+", filas[1]["monto"], "=", total, "| igual a 0.30:", total == 0.30)

# Corrección: el monto viaja como texto y se reconstruye con Decimal
texto = '[{"id": "T1", "monto": "0.10"}, {"id": "T2", "monto": "0.20"}]'
filas = json.loads(texto)
total = Decimal(filas[0]["monto"]) + Decimal(filas[1]["monto"])
print("Decimal:", filas[0]["monto"], "+", filas[1]["monto"], "=", total, "| igual a 0.30:", total == Decimal("0.30"))`,
        output: `float: 0.1 + 0.2 = 0.30000000000000004 | igual a 0.30: False
Decimal: 0.10 + 0.20 = 0.30 | igual a 0.30: True`,
      },
    },
    {
      heading: "Schema, nulls y evolución compatible",
      subtopicId: "S08-T3-B",
      paragraphs: [
        "Comprueba las **claves requeridas** antes de normalizar o convertir montos. En Python, un `null` de JSON se convierte en `None`. Cuando el contrato lo exija, distingue ese `null` explícito de una clave ausente. Es la diferencia que viste en S03: ausente no significa vacío. `'email' in obj` devuelve `True` aunque el valor sea `None`; devuelve `False` si la clave no llegó en el JSON. Esa diferencia permite separar «borrar el correo» de «correo desconocido».",
        "Evolución compatible: añadir un campo opcional no rompe a productores antiguos que todavía no lo envían. Solo puedes completar su ausencia con un valor predeterminado cuando el contrato declara que ese valor significa precisamente ‘no enviado’. Si no existe ese acuerdo, conserva la clave ausente o usa `None` según la política; una categoría conveniente no es un dato observado. Quitar una clave requerida o renombrarla sí rompe el contrato: registra la versión del esquema en `schema_version` dentro del manifiesto o en el contrato de la fuente.",
        "La versión mínima, `validate_schema(obj, required)`, devuelve `(ok, missing)` y solo mira si la clave llegó: es la del I Do y la del We Do. El bloque de abajo la amplía como `validate_schema_strict`, que devuelve un tercer valor, `invalid`, y también rechaza `None` y `\"\"` en los campos que no los admiten. Con la versión mínima, `email: None` pasa; con la ampliada, no pasa salvo que `email` esté en `nullable`. Cualquiera de las dos decide clean vs. cuarentena. Si falta `id` o un email requerido, la fila no pasa: falla de forma cerrada, **sin inventar** valores “para que el dashboard no se vea vacío”. El You Do aplica el mismo patrón a transacciones (`id`, `client_id`, `monto`).",
      ],
      code: {
        language: 'python',
        title: "schema_nulls.py",
        code: `def validate_schema_strict(obj, required, nullable=(), allow_empty=()):
    missing = [key for key in required if key not in obj]
    invalid = [
        key
        for key in required
        if key in obj
        and (
            (obj[key] is None and key not in nullable)
            or (obj[key] == "" and key not in allow_empty)
        )
    ]
    return (not missing and not invalid, missing, invalid)

print(validate_schema_strict({"id": "C1", "email": None}, ["id", "email"]))
print(validate_schema_strict(
    {"id": "C1", "email": None},
    ["id", "email"],
    nullable={"email"},
))
print(validate_schema_strict({"id": "C1"}, ["id", "email"]))
obj = {"id": "C1"}
obj.setdefault("segment", None)  # No hay un valor de negocio acordado.
print(obj)`,
        output: `(False, [], ['email'])
(True, [], [])
(False, ['email'], [])
{'id': 'C1', 'segment': None}`,
      },
      callout: {
        type: "warning",
        title: "null ≠ missing siempre",
        content:
          "Documenta en el contrato si null borra el valor o significa unknown. En Python: 'email' in obj distingue clave presente (aunque sea None) de clave ausente.",
      },
    },
    {
      heading: "Contraejemplo: get no distingue null de clave ausente",
      paragraphs: [
        "`get` devuelve `None` tanto si la clave llegó con `null` como si no llegó, así que las dos primeras líneas no permiten distinguir los casos. Si el contrato dice que `null` significa «borrar el correo», tratar ambos casos igual borra o conserva datos por error.",
        "`in` pregunta por la clave y no por el valor. La tercera línea muestra `True` para el registro que trae `email: None` y `False` para el que no la trae.",
      ],
      code: {
        language: 'python',
        title: "null_vs_ausente.py",
        code: `# Error: get devuelve None en los dos casos
llego_null = {"id": "C1", "email": None}
sin_clave = {"id": "C2"}

print(llego_null.get("email"), sin_clave.get("email"))
print("indistinguibles:", llego_null.get("email") == sin_clave.get("email"))

# Corrección: in pregunta por la clave
print("email" in llego_null, "email" in sin_clave)`,
        output: `None None
indistinguibles: True
True False`,
      },
    },
    {
      heading: "Backups, hashes y provenance",
      subtopicId: "S08-T4-A",
      paragraphs: [
        "`hashlib.sha256` calcula una huella del contenido crudo preservado. Los mismos bytes producen la misma huella; si cambia un byte —una coma, un BOM o un `\\r`— es abrumadoramente probable que la huella sea distinta. Esto permite detectar cambios y comparar reingestas, pero no prueba autoría ni autenticidad. Después de copiar la entrada al respaldo, calcula la huella sobre los bytes de ese respaldo: así el valor registrado identifica exactamente la evidencia conservada, aunque la ruta de entrada cambie después. No calcules esta huella sobre `clean`, porque `clean` es un producto transformado.",
        "Crea la copia de respaldo con `shutil.copy2` **antes** de transformar los datos o escribir salidas. Genera un `run_id` nuevo una sola vez al comenzar cada corrida y guarda todas sus copias en `backups/{run_id}/{nombre}`. Ese mismo `run_id` debe aparecer en el manifiesto: así enlaza el manifiesto con sus respaldos y dos corridas nunca comparten carpeta. El momento de la corrida puede registrarse como metadata —un dato que describe la ejecución—, pero no reemplaza su identidad. Un `input.bak` fijo pisa la copia anterior en la segunda ejecución. También puede chocar con otra fuente que traiga el mismo nombre. En ambos casos pierdes justo la evidencia que querías conservar. No modifiques el original ni normalices el contenido crudo sobre sí mismo. Para repetir la corrida necesitas conservar intacta la entrada.",
        "Provenance mínima por fuente: `{path, sha256, bytes}` (y opcionalmente `received_at` ISO). Con el fixture de laboratorio `id\\nC1\\n` el tamaño es **6** bytes y el digest es fijo (`b776a3a3…`). Si cambias el fixture, **recalcula** el hash en demos y tests; no copies un hex de memoria.",
      ],
      code: {
        language: 'python',
        title: "hash_backup.py",
        code: `from pathlib import Path
import hashlib, tempfile, shutil, uuid

def provenance_backup(run_id, src_name="clients.csv"):
    td = Path(tempfile.mkdtemp())
    src = td / src_name
    src.write_text("id\\nC1\\n", encoding="utf-8")
    # Todas las copias de esta corrida comparten la carpeta de su run_id.
    bak = td / "backups" / run_id / src_name
    bak.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, bak)
    evidence = bak.read_bytes()
    dig = hashlib.sha256(evidence).hexdigest()
    return {
        "path": src.name,
        "sha256": dig,
        "bytes": len(evidence),
        "bak_rel": f"backups/{run_id}/{src_name}",
        "bak_ok": evidence == src.read_bytes(),
    }

run_id = uuid.uuid4().hex
info = provenance_backup(run_id)
shown = dict(info)
shown["bak_rel"] = shown["bak_rel"].replace(run_id, "{run_id}")
print(shown)
print(len(run_id), info["bak_rel"] == f"backups/{run_id}/clients.csv")`,
        output: `{'path': 'clients.csv', 'sha256': 'b776a3a3926835c70a8b32f595320ba866cf1c5c8d9106d2e50f36b5a9548fc9', 'bytes': 6, 'bak_rel': 'backups/{run_id}/clients.csv', 'bak_ok': True}
32 True`,
      },
      callout: {
        type: "tip",
        title: "Hash del input",
        content:
          "El manifest referencia el hash del archivo crudo, no del clean. Si el clean cambia por una regla nueva, el hash del input debe seguir identificando la misma evidencia.",
      },
    },
    {
      heading: "Contraejemplo: un hex copiado deja de coincidir",
      paragraphs: [
        "Este bloque muestra un descuido: comparar contra un hex copiado de un fixture anterior. Basta guardar el fixture con `\\r\\n` para que la huella cambie y la comparación dé `False`. La corrección guarda la huella junto al fixture y la recalcula cada vez que el fixture se guarda. Así la comparación todavía puede fallar: si alguien edita el fixture sin recalcular, la última línea da `False`.",
      ],
      code: {
        language: 'python',
        title: "hex_obsoleto.py",
        code: `# Error: comparar contra un hex copiado de un fixture anterior
import hashlib

esperado = "b776a3a3926835c70a8b32f595320ba866cf1c5c8d9106d2e50f36b5a9548fc9"  # sha256 de b"id\\nC1\\n"
fixture = b"id\\r\\nC1\\r\\n"  # el fixture se guardó con CRLF
print("coincide con el hex copiado:", hashlib.sha256(fixture).hexdigest() == esperado)

# Corrección: la huella vive junto al fixture y se recalcula al guardarlo
FIXTURE_SHA256 = "676f62e9fc515920eeaadf78a197dad9db5cd2f3c69b0536c21fe01e09e5d7ec"
print("coincide con la huella guardada:", hashlib.sha256(fixture).hexdigest() == FIXTURE_SHA256)
editado = b"id\\r\\nC2\\r\\n"  # alguien cambió el fixture y no recalculó
print("fixture editado sin recalcular:", hashlib.sha256(editado).hexdigest() == FIXTURE_SHA256)`,
        output: `coincide con el hex copiado: False
coincide con la huella guardada: True
fixture editado sin recalcular: False`,
      },
    },
    {
      heading: "Contraejemplo: hash() cambia entre procesos",
      paragraphs: [
        "`hash()` es la función que Python usa para diccionarios y sets, y para textos y bytes cambia de valor en cada proceso. La transcripción ejecuta lo mismo con dos semillas distintas (`PYTHONHASHSEED`) y obtiene dos números distintos para `b'abc'`, mientras que `hashlib.sha256` da siempre el mismo hex de 64 caracteres. Los números de `hash()` dependen de la versión de Python; en 3.12 son los de la transcripción, y lo que importa es que cambian de un proceso a otro.",
      ],
      code: {
        language: 'bash',
        title: "Transcripci\u00f3n: PYTHONHASHSEED frente a sha256",
        code: `# Error: hash() cambia entre procesos
$ PYTHONHASHSEED=1 python -c "print(hash(b'abc'))"
-4667308735975688587
$ PYTHONHASHSEED=2 python -c "print(hash(b'abc'))"
4069345407874332860

# Corrección: sha256 da la misma huella en cualquier proceso
$ PYTHONHASHSEED=1 python -c "import hashlib; print(hashlib.sha256(b'abc').hexdigest())"
ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
$ PYTHONHASHSEED=2 python -c "import hashlib; print(hashlib.sha256(b'abc').hexdigest())"
ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`,
      },
    },
    {
      heading: "Contraejemplo: un respaldo con nombre fijo pisa la corrida anterior",
      paragraphs: [
        "Con un respaldo de nombre fijo, cada corrida copia encima de la anterior. El martes, `input.bak` guardó una fila; el miércoles la fuente cambió y la segunda copia reemplazó a la primera, así que la evidencia del martes ya no existe.",
        "Con una carpeta por `run_id`, cada corrida conserva su copia, y las dos líneas siguientes muestran ambos contenidos; aquí los `run_id` son fijos para que la salida no cambie, pero en el pipeline salen de `uuid`. La última línea explica por qué la hora no sirve como `run_id`: la función que nombra la carpeta con la hora, llamada por dos corridas en el mismo segundo, devuelve la misma carpeta. Por eso la hora se guarda como metadata.",
      ],
      code: {
        language: 'python',
        title: "respaldo_run_id.py",
        code: `# Error: un respaldo con nombre fijo
from pathlib import Path
import shutil, tempfile

td = Path(tempfile.mkdtemp())
src = td / "clients.csv"

src.write_text("id\\nC1\\n", encoding="utf-8")       # corrida del martes
shutil.copy2(src, td / "input.bak")
src.write_text("id\\nC1\\nC2\\n", encoding="utf-8")   # corrida del miércoles: la fuente cambió
shutil.copy2(src, td / "input.bak")
print("input.bak:", repr((td / "input.bak").read_text(encoding="utf-8")))

# Corrección: una carpeta por run_id (aquí fijos para que la salida sea estable)
for run_id, contenido in [("run-001", "id\\nC1\\n"), ("run-002", "id\\nC1\\nC2\\n")]:
    src.write_text(contenido, encoding="utf-8")
    bak = td / "backups" / run_id / src.name
    bak.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, bak)
for run_id in ["run-001", "run-002"]:
    bak = td / "backups" / run_id / "clients.csv"
    print(run_id, repr(bak.read_text(encoding="utf-8")))

# Consecuencia: el momento de inicio no sirve como identidad
from datetime import datetime

def carpeta_por_hora(inicio):
    return "backups/" + inicio.isoformat(timespec="seconds")

reloj = datetime(2026, 1, 15, 10, 0, 0)  # el reloj marca lo mismo para dos corridas
corrida_a = carpeta_por_hora(reloj)
corrida_b = carpeta_por_hora(reloj)
print("misma carpeta si el nombre es la hora:", corrida_a == corrida_b)`,
        output: `input.bak: 'id\\nC1\\nC2\\n'
run-001 'id\\nC1\\n'
run-002 'id\\nC1\\nC2\\n'
misma carpeta si el nombre es la hora: True`,
      },
    },
    {
      heading: "Reconciliación y manifest de corrida",
      figure: {
        id: "S08-reconcile",
        caption:
          "La suma detecta filas que se pierden entre la lectura y las salidas. No prueba que cada fila llegó intacta: para eso compara identificadores. Cuando no cuadra, lo que falta no es un número: es una fila que nadie sabe dónde quedó.",
        alt:
          "Mil filas entran por la izquierda y el flujo se divide en dos: 987 pasan el contrato y 13 quedan en cuarentena. Abajo, la igualdad 1000 igual a 987 más 13.",
      },
      subtopicId: "S08-T4-B",
      paragraphs: [
        "El **manifest** de la corrida es un JSON con `run_id` obligatorio, una lista `sources` y totales **derivados**. `run_id` identifica una sola ejecución: debe ser el mismo que nombra la carpeta de sus respaldos, y una corrida nueva debe crear uno nuevo. Así puedes enlazar cada manifiesto con la evidencia que preservó sin permitir que dos ejecuciones compartan carpeta. El momento de ejecución queda como metadata y nunca es la única identidad. Cada fuente lleva `name`, `sha256` del crudo y conteos `n_in`, `n_clean`, `n_quarantine` (más `reconcile_ok` calculado). Los totales se **suman** desde las fuentes; no se hardcodean ni se copian de un run anterior “porque se veía bien”.",
        "La **reconciliación ocurre en dos niveles**. Primero, cada fuente cumple `n_in == n_clean + n_quarantine`. Después, los totales deben ser la suma exacta de todas las fuentes. Mirar solo el total puede ocultar un sobrante en el CSV que compensa un faltante en el JSON. Eso es lo que muestra `compensated_bad` en el segundo ejercicio guiado de T4-B. La suma tampoco prueba que cada fila llegó intacta: si un escritor pierde `C2` y escribe `C1` dos veces, las cuentas siguen cuadrando. Para detectarlo, compara los identificadores de entrada con los de las salidas. `build_manifest` comprueba las cuentas y lanza `ValueError` si no cierran. El bloque ejecuta solo la fuente válida y muestra como comentario la última línea que produciría la fuente rota. Se conserva la falla cerrada: si una fuente no reconcilia, no se publica un manifiesto como si la corrida hubiera terminado bien.",
        "Evidencia del gate CP-N1-B en tu portfolio: scripts + fixtures sintéticos + manifest de demo + al menos un test de reconcile fallido (exit 1) + README reproducible. Clean y quarantine deben ser **siempre** explicables desde el manifest: un revisor no debería necesitar adivinar dónde fueron las filas.",
      ],
      code: {
        language: 'python',
        title: "manifest.py",
        code: `import json
import uuid

def build_manifest(sources, run_id):
    names = [source["name"] for source in sources]
    if len(names) != len(set(names)):
        raise ValueError("nombre de fuente duplicado")
    ordered_sources = sorted(
        (dict(source) for source in sources),
        key=lambda source: source["name"],
    )
    for source in ordered_sources:
        source["reconcile_ok"] = (
            source["n_in"]
            == source["n_clean"] + source["n_quarantine"]
        )
    manifest = {
        "run_id": run_id,
        "sources": ordered_sources,
        "n_in": sum(source["n_in"] for source in ordered_sources),
        "n_clean": sum(source["n_clean"] for source in ordered_sources),
        "n_quarantine": sum(
            source["n_quarantine"] for source in ordered_sources
        ),
        "reconcile_ok": all(
            source["reconcile_ok"] for source in ordered_sources
        ),
    }
    if not manifest["reconcile_ok"]:
        broken = [
            source["name"]
            for source in ordered_sources
            if not source["reconcile_ok"]
        ]
        raise ValueError(f"reconcile fallo en {broken}")
    return manifest

sources = [
    {"name": "clients.csv", "sha256": "abc", "n_in": 6, "n_clean": 5, "n_quarantine": 1},
    {"name": "transactions.json", "sha256": "def", "n_in": 2, "n_clean": 2, "n_quarantine": 0},
]
run_id = uuid.uuid4().hex
manifest = build_manifest(sources, run_id)
shown = dict(manifest)
shown["run_id"] = "{run_id}"
print(len(run_id), manifest["run_id"] == run_id)
print(json.dumps(shown, ensure_ascii=False, sort_keys=True))

broken = [
    {"name": "clients.csv", "sha256": "abc", "n_in": 6,
     "n_clean": 4, "n_quarantine": 1}
]
# build_manifest(broken, run_id) terminaría con:
# ValueError: reconcile fallo en ['clients.csv']`,
        output: `32 True
{"n_clean": 7, "n_in": 8, "n_quarantine": 1, "reconcile_ok": true, "run_id": "{run_id}", "sources": [{"n_clean": 5, "n_in": 6, "n_quarantine": 1, "name": "clients.csv", "reconcile_ok": true, "sha256": "abc"}, {"n_clean": 2, "n_in": 2, "n_quarantine": 0, "name": "transactions.json", "reconcile_ok": true, "sha256": "def"}]}`,
      },
      callout: {
        type: "success",
        title: "Cierre CP-N1-B",
        content:
          "Si reconcile falla, el pipeline debe terminar con un código de salida distinto de cero. Clean y quarantine siempre explicables.",
      },
    },
    {
      heading: "Cierre y puente a S09 (excepciones y logs)",
      paragraphs: [
        "En S08 cerraste el **contrato de ingesta local**: Path + UTF-8, escritura atómica, CSV con dialecto/cast, cuarentena con `reason`, JSON/JSONL, schema/nulls, hash del crudo y manifest reconciliado por fuente. El You Do es la evidencia de **CP-N1-B** — no un ejercicio decorativo al final.",
        "En **S09** profundizas **excepciones y logging**: cómo registrar fallos de decodificación y de conversión, y un reconcile fallido, **sin silenciar**, y cómo un log estructurado complementa (no reemplaza) el manifest. Lleva contigo el vocabulario de la falla cerrada: cuarentena con motivo, no relleno mágico, exit ≠ 0 cuando los conteos no cierran.",
        "Checklist mental antes del You Do (si fallas una, vuelve al We Do de ese tema): ¿el temporal es único (`mkstemp` en el mismo directorio)? ¿montos son string Decimal cuantizado? ¿cada fila de entrada está en clean o quarantine? ¿el sha256 es del **input** crudo? ¿cada fuente reconcilia sola (no solo el total)? ¿el run falla si alguna fuente no cuadra?",
      ],
      callout: {
        type: "info",
        title: "S08 → S09",
        content:
          "S09 no cambia el stack de archivos: enseña a observar y fallar con traza cuando el contrato de ingesta se rompe en producción. Tu manifest de CP-N1-B sigue siendo la evidencia de conteos; el log cuenta el *cómo* falló.",
      },
    },
  ],
  iDo: {
    intro: "Ocho demos I Do (T1→T4) en **local-python** (filesystem/temp). Cada una modela una pieza del ETL del gate CP-N1-B: **lee** el código, **anticipa** la salida, luego **contrasta**. Datos sintéticos únicamente — sin PII real.",
    steps: [
      {
        demoId: "S08-T1-A-DEMO",
        subtopicId: "S08-T1-A",
        environment: "local-python",
        description: "Leer y escribir intake UTF-8 con Path",
        preamble:
          "Antes de parsear CSV o JSON, el intake vive en disco. En esta demo creas un archivo sintético con tilde (`José`) usando `Path` y UTF-8 explícito. Observa sin escribir: (1) `write_text(..., encoding='utf-8')` deja bytes legibles; (2) `exists()` confirma que el path es real; (3) `read_text` devuelve el mismo texto. Si omites el encoding, en Windows el locale del SO puede romper tildes. Datos de demo únicamente; no hay PII real.",
        code: {
          language: 'python',
          title: "S08-T1-A-DEMO — path",
          code: `from pathlib import Path
import tempfile

def write_utf8_demo():
    td = Path(tempfile.mkdtemp())
    p = td / "intake.txt"
    p.write_text("cliente;José\\n", encoding="utf-8")
    return p.exists(), p.read_text(encoding="utf-8")

print(write_utf8_demo())`,
          output: `(True, 'cliente;José\\n')`,
        },
        why: "Path unifica rutas entre sistemas. `encoding='utf-8'` es el contrato portable del gate: sin él, mojibake y `UnicodeDecodeError` contaminan clean y cuarentena. El resto del ETL (CSV, hash, manifest) hereda este ladrillo — es el primer hábito de ingesta confiable.",
        retrospective:
          "Si puedes explicar por qué `encoding='utf-8'` no es “detalle de estilo” sino contrato de ingesta, ya tienes el hábito del gate. El error clásico es confiar en el default del SO. En We Do T1-A practicarás `exists`, abrirás con `with` y confirmarás que el archivo se cierra al salir de las líneas indentadas, incluso si una operación falla con `UnicodeDecodeError`.",
      },
      {
        demoId: "S08-T1-B-DEMO",
        subtopicId: "S08-T1-B",
        environment: "local-python",
        description: "write_atomic: tmp + os.replace sin dejar basura",
        preamble:
          "El clean del gate se relee por otros procesos o por ti en la siguiente corrida. Si escribes directo a `clean.csv` y el proceso muere a medias, el consumidor ve basura. Observa la demo: se escribe a un temporal único del mismo directorio, luego `os.replace` al destino, y el temporal **desaparece**. Predice la salida (`id,nombre` / `C001,Ana` / `tmp gone True`) antes de contrastar. Contrato único del curso: `tempfile.mkstemp(dir=path.parent, prefix=path.name + '.', suffix='.tmp')` en el mismo directorio.",
        code: {
          language: 'python',
          title: "S08-T1-B-DEMO — atomic",
          code: `from pathlib import Path
import os, tempfile

def write_atomic(path: Path, text: str) -> None:
    path = Path(path)
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=path.name + ".", suffix=".tmp")
    os.close(fd)
    tmp = Path(tmp_name)
    tmp.write_text(text, encoding="utf-8", newline="\\n")  # LF también en Windows
    os.replace(tmp, path)

td = Path(tempfile.mkdtemp())
dest = td / "clean.csv"
write_atomic(dest, "id,nombre\\nC001,Ana\\n")
print(dest.read_text(encoding="utf-8"), end="")
print("tmp gone", not any(p.suffix == ".tmp" for p in td.iterdir()))`,
          output: `id,nombre
C001,Ana
tmp gone True`,
        },
        why: "os.replace hace el swap atómico del artefacto de salida. El temporal va en el mismo directorio porque renombrar un archivo entre discos distintos no es atómico. Contrato único del curso: temporal único con `tempfile.mkstemp(dir=dest.parent, ...)`; al terminar no queda basura. Este helper se reutiliza en You Do para clean, quarantine y manifest.",
        retrospective:
          "Temp completo + replace = el destino solo cambia cuando el contenido está listo. No confundas “escribí el string” con “el consumidor ve el estado final”. We Do: detectar CRLF, implementar la escritura atómica y simular una interrupción a mitad de la escritura.",
      },
      {
        demoId: "S08-T2-A-DEMO",
        subtopicId: "S08-T2-A",
        environment: "local-python",
        description: "Ingesta CSV con monto Decimal y fecha ISO string",
        preamble:
          "El intake de clientes sintéticos trae montos como texto. Observa la demo: `DictReader` arma dicts por header; cada `monto` pasa por `Decimal(...).quantize(Decimal('0.01'))` y se guarda como **string** (`'10.50'`, `'20.00'`). La fecha queda ISO string. No escribas aún: predice la lista de dicts y contrástala. Si usaras `float`, el binario rompería cuadres y tests del gate.",
        code: {
          language: 'python',
          title: "S08-T2-A-DEMO — csv",
          code: `import csv, io
from decimal import Decimal

def load_csv_monto(raw):
    rows = []
    for r in csv.DictReader(io.StringIO(raw)):
        r["monto"] = str(Decimal(r["monto"]).quantize(Decimal("0.01")))
        rows.append(r)
    return rows

raw = "id,nombre,monto,fecha\\nC001,Ana,10.5,2026-01-10\\nC002,Luis,20,2026-01-11\\n"
print(load_csv_monto(raw))`,
          output: `[{'id': 'C001', 'nombre': 'Ana', 'monto': '10.50', 'fecha': '2026-01-10'}, {'id': 'C002', 'nombre': 'Luis', 'monto': '20.00', 'fecha': '2026-01-11'}]`,
        },
        why: "DictReader + Decimal desde texto, quantize a 0.01 y serialización como string: el mismo contrato de dinero de S02, ahora sobre filas CSV. Esta demo no protege la conversión: con un monto `'abc'` se detiene con `InvalidOperation`. El predicado que manda ese monto a cuarentena llega en el We Do de T2-A. El dialecto por defecto es coma; el `;` típico en Latam se declara explícito en la teoría del subtema.",
        retrospective:
          "Dinero en texto → `Decimal` → texto: el mismo contrato de S02, ahora sobre filas CSV. No confíes en “parece número”. En We Do usarás `DictReader`, `DictWriter` con encabezado y un predicado que rechaza montos fuera del formato acordado.",
      },
      {
        demoId: "S08-T2-B-DEMO",
        subtopicId: "S08-T2-B",
        environment: "local-python",
        description: "Separar good.csv vs. quarantine.csv",
        preamble:
          "Filas con columnas de más o de menos no se “arreglan” en silencio. Observa: el header fija el largo esperado; `C002,Luis,EXTRA` y `badonly` van a cuarentena con `reason: 'col_count'`, su número de registro y su texto original en `raw`; solo `C001,Ana` entra a clean. Predice la tupla `(clean, quar)` antes de mirar la salida. Sin este split, T4 no puede reconciliar `n_in`.",
        code: {
          language: 'python',
          title: "S08-T2-B-DEMO — quar",
          code: `import csv, io

def split_clean_quarantine(text):
    stream = io.StringIO(text, newline="")
    reader = csv.reader(stream)
    header = next(reader)
    clean, quar = [], []
    start = stream.tell()
    for record_number, row in enumerate(reader, start=1):
        raw = text[start:stream.tell()]  # texto original de la fila
        start = stream.tell()
        if len(row) != len(header):
            quar.append({"raw": raw, "record_number": record_number, "reason": "col_count"})
        else:
            clean.append(dict(zip(header, row)))
    return clean, quar

text = "id,nombre\\nC001,Ana\\nC002,Luis,EXTRA\\nbadonly\\n"
print(split_clean_quarantine(text))`,
          output: `([{'id': 'C001', 'nombre': 'Ana'}], [{'raw': 'C002,Luis,EXTRA\\n', 'record_number': 2, 'reason': 'col_count'}, {'raw': 'badonly\\n', 'record_number': 3, 'reason': 'col_count'}])`,
        },
        why: "Cuarentena con `reason` estable (`col_count`) deja audit trail; clean solo tiene filas sanas. Para reprocesar hace falta el texto original, y por eso cada registro lo guarda en `raw`, como la teoría de T2-B. Sin este split, el reconcile de T4 no tiene de dónde sacar `n_quarantine` por fuente.",
        retrospective:
          "Irregular ≠ “casi bien”: es rechazo con traza. La idea errónea es truncar o rellenar columnas a ciegas. We Do: booleano col_count, escribir quarantine.csv y resumir motivos.",
      },
      {
        demoId: "S08-T3-A-DEMO",
        subtopicId: "S08-T3-A",
        environment: "local-python",
        description: "Exportar results a JSON array + JSONL",
        preamble:
          "Las transacciones sintéticas salen del mismo `list[dict]`. Observa: `json.dumps(..., ensure_ascii=False, indent=2)` arma un array re-legible; JSONL une un `dumps` por fila con `\\n` (append-friendly). La demo relee el array y las líneas del `.jsonl`. Predice la tupla de retorno antes de contrastar. Montos ya van como string del contrato Decimal.",
        code: {
          language: 'python',
          title: "S08-T3-A-DEMO — json",
          code: `import json
from pathlib import Path
import tempfile

def write_json_and_jsonl(rows):
    td = Path(tempfile.mkdtemp())
    p = td / "tx.json"
    p.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    jl = td / "tx.jsonl"
    jl.write_text(
        "\\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\\n",
        encoding="utf-8",
    )
    return json.loads(p.read_text(encoding="utf-8")), jl.read_text(encoding="utf-8").splitlines()

rows = [{"id": "T1", "monto": "10.00"}, {"id": "T2", "monto": "5.00"}]
print(write_json_and_jsonl(rows))`,
          output: `([{'id': 'T1', 'monto': '10.00'}, {'id': 'T2', 'monto': '5.00'}], ['{"id": "T1", "monto": "10.00"}', '{"id": "T2", "monto": "5.00"}'])`,
        },
        why: "Array JSON para batch pequeño y relectura completa; JSONL (una línea = un objeto) para añadir transacciones al final y leerlas de a una. Ambos salen del mismo list de dicts — eliges el formato por el caso de uso. Al escribir a disco, UTF-8 sigue siendo el contrato.",
        retrospective:
          "Formato de salida se elige por caso de uso, no por “cuál es más moderno”. JSONL no es un array roto: es un objeto por línea. We Do: loads, tildes legibles y datetime no serializable.",
      },
      {
        demoId: "S08-T3-B-DEMO",
        subtopicId: "S08-T3-B",
        environment: "local-python",
        description: "validate_schema(obj, required) + campo opcional nuevo",
        preamble:
          "El schema mínimo del gate pide claves presentes, no que su valor sea verdadero (*truthy*) o no vacío. Observa: `email: None` **pasa** required (la clave existe); falta `email` falla con `['email']`. Luego `setdefault('segment', 'standard')` añade un opcional sin pisar si ya viniera; aquí usa `'standard'` porque el contrato de este ejemplo declara que ese valor significa «no enviado». Predice las tres salidas. Datos sintéticos `C1` / `a@ex.com` — sin PII real.",
        code: {
          language: 'python',
          title: "S08-T3-B-DEMO — schema",
          code: `def validate_schema(obj, required):
    missing = [k for k in required if k not in obj]
    return len(missing) == 0, missing

required = ["id", "email"]
print(validate_schema({"id": "C1", "email": None}, required))
print(validate_schema({"id": "C1"}, required))
# evolución: campo opcional con default
obj = {"id": "C1", "email": "a@ex.com"}
obj.setdefault("segment", "standard")
print(obj)`,
          output: `(True, [])
(False, ['email'])
{'id': 'C1', 'email': 'a@ex.com', 'segment': 'standard'}`,
        },
        why: "Required estricto protege el clean del gate: sin claves mínimas no hay fila válida. Defaults opcionales (`setdefault`) permiten evolucionar el contrato sin romper productores viejos. Null explícito se profundiza en We Do E2.",
        retrospective:
          "Required = presencia de clave; default = evolución compatible. No confundas “falta el campo” con “viene null”. We Do: implementar validate, inspeccionar None y setdefault sin pisar vip.",
      },
      {
        demoId: "S08-T4-A-DEMO",
        subtopicId: "S08-T4-A",
        environment: "local-python",
        description: "sha256 de input CSV + backup `.bak`",
        preamble:
          "El auditor pregunta: “¿sobre qué bytes corriste esta ingesta?”. Observa: se escribe un CSV sintético, se copia a `backups/<run_id>/clients.csv` con `shutil.copy2`, y se calcula `sha256` sobre los bytes del respaldo. La demo imprime 12 hex del digest y `True` si el backup existe. No mutes el crudo después de hashearlo sin registrar un nuevo run. Solo sintéticos.",
        code: {
          language: 'python',
          title: "S08-T4-A-DEMO — hash",
          code: `from pathlib import Path
import hashlib, shutil, tempfile, uuid

def hash_and_backup(content="id\\nC1\\n"):
    td = Path(tempfile.mkdtemp())
    src = td / "clients.csv"
    src.write_text(content, encoding="utf-8")
    run_id = uuid.uuid4().hex
    bak = td / "backups" / run_id / "clients.csv"
    bak.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, bak)
    dig = hashlib.sha256(bak.read_bytes()).hexdigest()  # la huella de lo que se conservó
    return dig[:12], bak.exists()

print(hash_and_backup())`,
          output: `('b776a3a39268', True)`,
        },
        why: "El hash es del **input** crudo, no del clean. Backup antes de mutar el workspace. Hash + backup son la provenance mínima del gate: el manifest debe poder decir “corrimos sobre estos bytes exactos”.",
        retrospective:
          "Provenance mínima = path + hash + (en We Do) bytes. La idea errónea es hashear el clean y decir “es el input”. We Do: sha256 completo, copy2 y dict de provenance.",
      },
      {
        demoId: "S08-T4-B-DEMO",
        subtopicId: "S08-T4-B",
        environment: "local-python",
        description: "manifest.json de una corrida ETL",
        preamble:
          "Esta es la pieza final del gate antes del You Do. Observa: cada fuente trae name, sha256, conteos; se deriva `reconcile_ok` con `n_in == n_clean + n_quarantine`; el manifest suma totales y calcula `reconcile_ok` con `all(...)`. Esta demo no detiene la corrida: eso llega en el tercer ejercicio de T4-B. Predice `n_in=5`, `n_clean=4`, `n_quarantine=1` y `reconcile_ok True`. Ninguna fuente puede esconder pérdidas detrás de otra.",
        code: {
          language: 'python',
          title: "S08-T4-B-DEMO — manifest",
          code: `import json
from pathlib import Path
import tempfile, uuid

def write_manifest(sources, run_id):
    for s in sources:
        s["reconcile_ok"] = s["n_in"] == s["n_clean"] + s["n_quarantine"]
    manifest = {
        "run_id": run_id,
        "sources": sources,
        "n_in": sum(s["n_in"] for s in sources),
        "n_clean": sum(s["n_clean"] for s in sources),
        "n_quarantine": sum(s["n_quarantine"] for s in sources),
        "reconcile_ok": all(s["reconcile_ok"] for s in sources),
    }
    td = Path(tempfile.mkdtemp())
    p = td / "manifest.json"
    p.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    return json.loads(p.read_text(encoding="utf-8"))

sources = [
    {"name": "clients.csv", "sha256": "deadbeef", "n_in": 3, "n_clean": 2, "n_quarantine": 1},
    {"name": "transactions.json", "sha256": "cafebabe", "n_in": 2, "n_clean": 2, "n_quarantine": 0},
]
run_id = uuid.uuid4().hex
manifest = write_manifest(sources, run_id)
shown = dict(manifest)
shown["run_id"] = "{run_id}"
print(len(run_id), manifest["run_id"] == run_id)
print(shown)`,
          output: `32 True
{'run_id': '{run_id}', 'sources': [{'name': 'clients.csv', 'sha256': 'deadbeef', 'n_in': 3, 'n_clean': 2, 'n_quarantine': 1, 'reconcile_ok': True}, {'name': 'transactions.json', 'sha256': 'cafebabe', 'n_in': 2, 'n_clean': 2, 'n_quarantine': 0, 'reconcile_ok': True}], 'n_in': 5, 'n_clean': 4, 'n_quarantine': 1, 'reconcile_ok': True}`,
        },
        why: "El manifest prueba reconciliación por fuente y agregada; los totales se **derivan** con `sum`, no se hardcodean. Ninguna fuente puede esconder pérdidas detrás de otra. Es la pieza final antes de ensamblar el You Do (el tercer ejercicio de T4-B añade el `run()` que se detiene si `reconcile_ok` es `False`).",
        retrospective:
          "Manifest = evidencia de corrida. Si no cuadra por fuente, no hay “casi OK”. We Do: armar manifest, detectar compensación entre fuentes y publicar solo si todo reconcilia.",
      },
    ],
  },
  weDo: {
    intro: "Andamiaje E1→E2→E3 × 8 (24 ejercicios). Solo stdlib (pathlib, csv, json, hashlib, shutil, Decimal). Falla cerrada en reconcile: si las cuentas no cuadran, no se publica nada.\n\n**Mapa puente al You Do (ensamblaje):**\n- T1-A → `Path` / `read_text`\n- T1-B → `write_atomic`\n- T2-A → cast `Decimal` + dialecto\n- T2-B → split clean/quarantine + `reason`\n- T3-A → JSON/JSONL\n- T3-B → `validate_schema`\n- T4-A → `sha256` + backup\n- T4-B → manifest + `run` que falla cerrado\n\nAl terminar T4 deberías reutilizar cada pieza **sin mirar la solución**; el proyecto CP-N1-B solo las conecta en un `run(data_dir, out_dir)`. El E3 de T4-B es el mini-ensamblaje de salida (publicar solo si reconcilia).",
    steps: [
      {
        id: "S08-T1-A-E1",
        subtopicId: "S08-T1-A",
        kind: "guided",
        title: "Crear demo.txt y verificar con exists",
        preamble:
          "- **Contexto:** en el ETL local, antes de leer un intake sintético debes **crearlo** y comprobar que el path existe.\n- **Meta:** practicar `write_text` + `exists` con UTF-8.\n- **Éxito:** imprimes un solo valor: `True`.\n- **Límites:** solo stdlib (`pathlib`, `tempfile`); no uses open a ciegas sin haber escrito.",
        instruction:
          "1. Revisa el starter: se imprime `p.exists()` sin haber escrito nada (siempre False).\n2. Escribe `'hola'` en `demo.txt` con `write_text(..., encoding='utf-8')`.\n3. Imprime solo `p.exists()`.\n4. No agregues texto extra en el `print`.",
        hint: "write_text + exists",
        hints: [
          "write_text + exists",
          "encoding utf-8",
        ],
        edgeCases: ["exists"],
        tests: "print True tras write_text",
        feedback:
          "Un `Path` es solo una ruta: no crea el archivo. `write_text` materializa el contenido; `exists()` confirma el artefacto antes de que el pipeline abra a ciegas. En el gate, este chequeo alimenta mensajes de error claros.",
        retrospective:
          "Crear + verificar es el primer ladrillo de provenance: un `Path` no es un archivo. El error clásico es confiar en que el cwd o el IDE “ya dejaron” el intake. Siguiente (E2): escribir y releer con `with` sin dejar handles abiertos.",
        starterCode: {
          language: 'python',
          title: "path_exists.py",
          code: `# DEFECT: no escribe; exists siempre False
from pathlib import Path
import tempfile
td = Path(tempfile.mkdtemp())
p = td / 'demo.txt'
print(p.exists())`,
        },
        solutionCode: {
          language: 'python',
          title: "path_exists.py",
          code: `from pathlib import Path
import tempfile
td = Path(tempfile.mkdtemp())
p = td / 'demo.txt'
p.write_text('hola', encoding='utf-8')
print(p.exists())`,
          output: `True`,
        },
      },
      {
        id: "S08-T1-A-E2",
        subtopicId: "S08-T1-A",
        kind: "independent",
        title: "Escribir y releer tres líneas con with",
        preamble:
          "- **Contexto:** el pipeline escribe salidas y relee inputs; un handle sin cerrar es deuda operativa.\n- **Meta:** usar `with path.open` para escribir y leer tres líneas.\n- **Éxito:** imprime `['a', 'b', 'c']`.\n- **Límites:** encoding UTF-8; cierra con `with` (no dejes el archivo abierto a mano).",
        instruction:
          "1. En `lines.txt`, escribe `a`, `b` y `c` (una por línea) con `with p.open('w', encoding='utf-8')`.\n2. Reabre en lectura, aplica `strip` a cada línea y arma la lista.\n3. Imprime solo la lista.\n4. No uses `write_text` aquí: practicas el contexto `with`.",
        hint: "with path.open('w', encoding='utf-8')",
        hints: [
          "with path.open('w', encoding='utf-8')",
          "newline natural \\n",
        ],
        edgeCases: ["with read"],
        tests: "print ['a', 'b', 'c']",
        feedback:
          "`with` garantiza cierre aunque falle el cuerpo — patrón del gate al abrir CSV con `newline=''`. El error típico es olvidar el `\\n` o no hacer `strip` y fallar el assert de la lista limpia.",
        retrospective:
          "Abrir-escribir-cerrar y abrir-leer-cerrar es el ritmo de todo artifact del gate (clean, quarantine, manifest). Luego (E3) verás qué pasa cuando los bytes no son UTF-8 válido.",
        starterCode: {
          language: 'python',
          title: "with_lines.py",
          code: `# DEFECT: no escribe ni lee líneas
from pathlib import Path
import tempfile
td = Path(tempfile.mkdtemp())
p = td / 'lines.txt'
lines = []
print(lines)`,
        },
        solutionCode: {
          language: 'python',
          title: "with_lines.py",
          code: `from pathlib import Path
import tempfile
td = Path(tempfile.mkdtemp())
p = td / 'lines.txt'
with p.open('w', encoding='utf-8') as f:
    f.write('a\\nb\\nc\\n')
with p.open('r', encoding='utf-8') as f:
    lines = [ln.strip() for ln in f]
print(lines)`,
          output: `['a', 'b', 'c']`,
        },
      },
      {
        subtopicId: "S08-T1-A",
        kind: "transfer",
        title: "Leer bytes que no cumplen UTF-8",
        preamble:
          "- **Contexto:** un export sintético llega con bytes que no son UTF-8; el gate no “arregla” tildes a ojo.\n- **Meta:** leer los bytes crudos y reconocer por qué la lectura como UTF-8 se detendría.\n- **Éxito:** primera línea `b'\\xff\\xfe\\xfa'`; segunda, exactamente `acción: cuarentena del archivo`.\n- **Límites:** no uses `latin-1` para “hacer que funcione”; no inventes datos personales reales.",
        id: "S08-T1-A-E3",
        instruction:
          "1. El starter lee con `latin-1` y siempre “funciona”: es el defecto.\n2. Lee el archivo con `read_bytes()` e imprime los bytes sin cambiarlos.\n3. Deja comentada la llamada a `read_text(encoding='utf-8')` y, debajo, la última línea exacta del fallo.\n4. Imprime exactamente `acción: cuarentena del archivo`: falla cerrada, el archivo entero se aparta sin publicar nada. No pruebes una codificación al azar.",
        hint: "`read_bytes()` conserva `b'\\xff\\xfe\\xfa'`; la lectura UTF-8 queda comentada",
        hints: [
          "`path.write_bytes(b'\\xff\\xfe\\xfa')` crea el fixture exacto.",
          "La última línea es `# UnicodeDecodeError: 'utf-8' codec can't decode byte 0xff in position 0: invalid start byte`.",
        ],
        edgeCases: ["diagnóstico encoding"],
        tests: "b'\\xff\\xfe\\xfa'\\nacción: cuarentena del archivo",
        feedback:
          "Los bytes que no cumplen UTF-8 son un fallo de **archivo**, no de una celda: conserva el crudo y aparta el input, y reintenta con otra codificación solo si el contrato de la fuente la documenta; eso es otra decisión, no la de este ejercicio. Leer con `latin-1` para evitar el fallo oculta mojibake y cambia el significado del contenido.",
        retrospective:
          "Falla cerrada en disco: si los bytes no cumplen el contrato UTF-8, no inventes `clean`. Los bytes crudos y la última línea documentada muestran qué ocurrió. En T1-B el foco pasa a los saltos de línea y la escritura atómica.",
        starterCode: {
          language: 'python',
          title: "diag_decode.py",
          code: `# DEFECT: traga bytes como latin-1 sin cuarentena (siempre "funciona")
from pathlib import Path
import tempfile
td = Path(tempfile.mkdtemp())
p = td / 'bad.txt'
p.write_bytes(b'\\xff\\xfe\\xfa')
print(p.read_text(encoding='latin-1')[:10])`,
        },
        solutionCode: {
          language: 'python',
          title: "diag_decode.py",
          code: `from pathlib import Path
import tempfile
td = Path(tempfile.mkdtemp())
p = td / 'bad.txt'
p.write_bytes(b'\\xff\\xfe\\xfa')
print(p.read_bytes())
# p.read_text(encoding='utf-8') terminaría con:
# UnicodeDecodeError: 'utf-8' codec can't decode byte 0xff in position 0: invalid start byte
print('acción: cuarentena del archivo')`,
          output: `b'\\xff\\xfe\\xfa'
acción: cuarentena del archivo`,
        },
      },
      {
        subtopicId: "S08-T1-B",
        kind: "guided",
        title: "Detectar CRLF en samples win y unix",
        preamble:
          "- **Contexto:** exports de Excel en Windows suelen traer `\\r\\n`; documentar el origen ayuda al manifest/logs, sin reescribir el crudo.\n- **Meta:** detectar presencia de `b'\\r\\n'` en samples sintéticos.\n- **Éxito:** imprime `True` y luego `False`.\n- **Límites:** solo bytes; no “arregles” el archivo ni conviertas newlines aquí.",
        id: "S08-T1-B-E1",
        instruction:
          "1. El starter usa `b'\\n' in data` (True en win y unix): es el defecto.\n2. Cambia a buscar `b'\\r\\n'`.\n3. Imprime el booleano de `win` y el de `unix`.\n4. No mutes los samples.",
        hint: "b'\\r\\n' in data",
        hints: [
          "b'\\r\\n' in data",
          "Dos samples win/unix.",
        ],
        edgeCases: ["CRLF"],
        tests: "True\\nFalse",
        feedback:
          "`\\n` aparece en ambos mundos; la firma de Windows es el par `\\r\\n`. Detectar no es normalizar: solo registra un hecho de provenance para depurar exports raros.",
        retrospective:
          "Newlines son metadata del origen, no un “error a silenciar”. La idea errónea es normalizar el crudo en silencio y perder la firma Windows. Autochequeo: ¿por qué `b'\\n' in win` da True y aún así no sirve como detector CRLF? Siguiente (E2): `write_atomic` con el contrato tmp del curso.",
        starterCode: {
          language: 'python',
          title: "detect_crlf.py",
          code: `# DEFECT: busca solo \\n (True en ambos) en vez de \\r\\n
win = b'a\\r\\nb\\r\\n'
unix = b'a\\nb\\n'
print(b'\\n' in win)
print(b'\\n' in unix)`,
        },
        solutionCode: {
          language: 'python',
          title: "detect_crlf.py",
          code: `win = b'a\\r\\nb\\r\\n'
unix = b'a\\nb\\n'
print(b'\\r\\n' in win)
print(b'\\r\\n' in unix)`,
          output: `True
False`,
        },
      },
      {
        subtopicId: "S08-T1-B",
        kind: "independent",
        title: "Implementar write_atomic con tmp y replace",
        preamble:
          "- **Contexto:** clean, quarantine y manifest del CP-N1-B deben publicarse sin estados a medias.\n- **Meta:** implementar `write_atomic(path, text)` con el contrato del curso.\n- **Éxito:** la primera línea es `ok`; las cuatro comprobaciones del final imprimen `True`, `True`, `True` y `False`.\n- **Límites:** temporal único con `tempfile.mkstemp(dir=path.parent, ...)` + `os.replace`; UTF-8; no dejes el tmp.",
        id: "S08-T1-B-E2",
        instruction:
          "1. El starter escribe directo al destino: corrígelo. El bloque de comprobación del final no se edita.\n2. Escribe el texto completo a un temporal único (`mkstemp`) en el mismo directorio.\n3. Haz `os.replace(tmp, path)`.\n4. Escribe el temporal con `newline='\\n'` para que la salida use LF en cualquier sistema.\n5. Ejecuta: el bloque final llama a `write_atomic(p, 'ok\\n')` e imprime el contenido y las comprobaciones.",
        hint: "tmp + os.replace",
        hints: [
          "tempfile.mkstemp(dir=path.parent, prefix=path.name + '.', suffix='.tmp')",
          "mismo directorio que dest; os.replace(tmp, path)",
          "El bloque final cambia `os.replace` por un espía: una función que anota qué archivo se movió y luego llama al `os.replace` real.",
        ],
        edgeCases: ["atomic"],
        tests: "ok\\nusó os.replace True\\ntemporal junto al destino True\\nnombre distinto de out.txt.tmp True\\nsobran temporales False",
        feedback:
          "El tmp debe vivir junto al destino para que `replace` sea atómico en el mismo filesystem. Escribir directo es el anti-patrón: un crash deja el clean truncado a consumidores. El bloque final comprueba el contrato, no solo el contenido: un `write_text` directo también deja `ok`, pero no pasa por `os.replace`; un nombre fijo `out.txt.tmp` choca si dos corridas escriben a la vez.",
        retrospective:
          "Esta función es la que reutilizarás en el You Do sin reabrir la solución. Principio: publicar solo el estado final. Luego (E3) simularás un corte a mitad de escritura y verás qué lee el consumidor.",
        starterCode: {
          language: 'python',
          title: "atomic_impl.py",
          code: `# DEFECT: write directo sin tmp/replace, y con un borrador
from pathlib import Path
import os, tempfile

def write_atomic(path, text):
    Path(path).write_text(text, encoding='utf-8')

# Comprobación (no la edites): un espía anota qué archivo mueve os.replace
td = Path(tempfile.mkdtemp())
p = td / 'out.txt'
movidos = []
replace_real = os.replace
def espia(src, dst):
    movidos.append(Path(src))
    replace_real(src, dst)
os.replace = espia
write_atomic(p, 'ok\\n')
os.replace = replace_real
print(p.read_text(encoding='utf-8'), end='')
tmp = movidos[0] if movidos else None
print('usó os.replace', tmp is not None)
print('temporal junto al destino', tmp is not None and tmp.parent == p.parent)
print('nombre distinto de out.txt.tmp', tmp is not None and tmp.name != 'out.txt.tmp')
print('sobran temporales', len(list(td.iterdir())) > 1)`,
        },
        solutionCode: {
          language: 'python',
          title: "atomic_impl.py",
          code: `from pathlib import Path
import os, tempfile

def write_atomic(path, text):
    path = Path(path)
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=path.name + '.', suffix='.tmp')
    os.close(fd)
    tmp = Path(tmp_name)
    tmp.write_text(text, encoding='utf-8', newline='\\n')
    os.replace(tmp, path)

# Comprobación (no la edites): un espía anota qué archivo mueve os.replace
td = Path(tempfile.mkdtemp())
p = td / 'out.txt'
movidos = []
replace_real = os.replace
def espia(src, dst):
    movidos.append(Path(src))
    replace_real(src, dst)
os.replace = espia
write_atomic(p, 'ok\\n')
os.replace = replace_real
print(p.read_text(encoding='utf-8'), end='')
tmp = movidos[0] if movidos else None
print('usó os.replace', tmp is not None)
print('temporal junto al destino', tmp is not None and tmp.parent == p.parent)
print('nombre distinto de out.txt.tmp', tmp is not None and tmp.name != 'out.txt.tmp')
print('sobran temporales', len(list(td.iterdir())) > 1)`,
          output: `ok
usó os.replace True
temporal junto al destino True
nombre distinto de out.txt.tmp True
sobran temporales False`,
        },
      },
      {
        id: "S08-T1-B-E3",
        subtopicId: "S08-T1-B",
        kind: "transfer",
        title: "Simular un corte a mitad de escritura",
        preamble:
          "- **Contexto:** `f.txt` ya contiene `ANTERIOR`. El pipeline escribe la versión nueva, `COMPLETO`, y se corta a la mitad; justo entonces un consumidor lee `f.txt`.\n- **Meta:** que ese lector vea el archivo anterior entero, nunca la mitad del nuevo.\n- **Éxito:** `mid ANTERIOR` y luego `final COMPLETO`.\n- **Límites:** la mitad y el contenido completo van a un temporal único (`mkstemp`) que se publica con `os.replace`; no escribas en `dest` directamente.",
        instruction:
          "1. Ejecuta el starter: imprime `mid COMP`, porque escribe la mitad directamente en `f.txt` y el lector la ve.\n2. Crea un temporal único junto a `dest` con `mkstemp` y escribe ahí la mitad.\n3. Lee `dest` en ese momento e imprime `mid …`: debe seguir diciendo `ANTERIOR`.\n4. Completa el temporal con `nuevo`, publica con `os.replace(tmp, dest)` e imprime `final …`.",
        hint: "La mitad va al temporal, no a `dest`.",
        hints: [
          "La mitad va al temporal, no a `dest`.",
          "tempfile.mkstemp(dir=dest.parent, prefix=dest.name + '.', suffix='.tmp')",
        ],
        edgeCases: ["corte a mitad de escritura"],
        tests: "mid PARCIAL\\nfinal COMPLETO",
        feedback:
          "Con escritura directa, el lector del corte ve `COMP`: medio archivo que parece válido. Con temporal + `os.replace`, el destino cambia de una vez: antes del replace se ve `ANTERIOR` entero y después `COMPLETO` entero. Si el proceso muere antes del replace, queda un temporal huérfano, pero el destino sigue sano.",
        retrospective:
          "El corte a mitad de escritura es el riesgo del clean compartido. Temporal + replace no recupera lo que el proceso no llegó a escribir, pero garantiza que el consumidor vea siempre una versión entera. Si puedes explicar esa diferencia, dominas T1-B. Siguiente tema: CSV con headers y Decimal.",
        starterCode: {
          language: 'python',
          title: "midwrite.py",
          code: `# DEFECT: escribe directo en dest; el lector del corte ve medio archivo
from pathlib import Path
import os, tempfile
td = Path(tempfile.mkdtemp())
dest = td / 'f.txt'
dest.write_text('ANTERIOR', encoding='utf-8')
nuevo = 'COMPLETO'
mitad = nuevo[:len(nuevo) // 2]
dest.write_text(mitad, encoding='utf-8')
# Corte simulado: el proceso va por la mitad y un lector abre dest
print('mid', dest.read_text(encoding='utf-8'))
dest.write_text(nuevo, encoding='utf-8')
print('final', dest.read_text(encoding='utf-8'))`,
        },
        solutionCode: {
          language: 'python',
          title: "midwrite.py",
          code: `from pathlib import Path
import os, tempfile
td = Path(tempfile.mkdtemp())
dest = td / 'f.txt'
dest.write_text('ANTERIOR', encoding='utf-8')
nuevo = 'COMPLETO'
mitad = nuevo[:len(nuevo) // 2]
fd, tmp_name = tempfile.mkstemp(dir=dest.parent, prefix=dest.name + '.', suffix='.tmp')
os.close(fd)
tmp = Path(tmp_name)
tmp.write_text(mitad, encoding='utf-8', newline='\\n')
# Corte simulado: el proceso va por la mitad y un lector abre dest
print('mid', dest.read_text(encoding='utf-8'))
tmp.write_text(nuevo, encoding='utf-8', newline='\\n')
os.replace(tmp, dest)
print('final', dest.read_text(encoding='utf-8'))`,
          output: `mid ANTERIOR
final COMPLETO`,
        },
      },
      {
        id: "S08-T2-A-E1",
        subtopicId: "S08-T2-A",
        kind: "guided",
        title: "Leer filas CSV con DictReader",
        preamble:
          "- **Contexto:** el clean del gate trabaja por **nombre de columna**, no por posición frágil.\n- **Meta:** usar `csv.DictReader` sobre un StringIO sintético.\n- **Éxito:** imprime `{'id': 'C001', 'nombre': 'Pérez, Ana', 'ciudad': 'Porto'}`: la coma entre comillas queda dentro de `nombre`.\n- **Límites:** solo stdlib; no hagas `split(',')` manual del cuerpo.",
        instruction:
          "1. El starter parte líneas a mano: rompe si hay comas en campos.\n2. Envuélvelo en `io.StringIO` y recorre con `DictReader`.\n3. Imprime cada fila (dict).\n4. Confirma mentalmente que el header define las claves.",
        hint: "csv.DictReader",
        hints: [
          "csv.DictReader",
          "io.StringIO",
        ],
        edgeCases: ["header"],
        tests: "print dict C001, 'Pérez, Ana', Porto",
        feedback:
          "`DictReader` usa la primera línea como fieldnames y entrega dicts. El split manual desalinea columnas y es el camino a métricas corruptas del gate.",
        retrospective:
          "Header = contrato de columnas del intake. Siguiente (E2): escribir con `DictWriter` y `writeheader` para que el clean se pueda releer.",
        starterCode: {
          language: 'python',
          title: "dictreader.py",
          code: `# DEFECT: split manual rompe comas en campos
import csv, io
raw = 'id,nombre,ciudad\\nC001,"Pérez, Ana",Porto\\n'
for line in raw.strip().split('\\n')[1:]:
    print(line.split(','))`,
        },
        solutionCode: {
          language: 'python',
          title: "dictreader.py",
          code: `import csv, io
raw = 'id,nombre,ciudad\\nC001,"Pérez, Ana",Porto\\n'
for row in csv.DictReader(io.StringIO(raw)):
    print(row)`,
          output: `{'id': 'C001', 'nombre': 'Pérez, Ana', 'ciudad': 'Porto'}`,
        },
      },
      {
        id: "S08-T2-A-E2",
        subtopicId: "S08-T2-A",
        kind: "independent",
        title: "Escribir CSV con writeheader y releer",
        preamble:
          "- **Contexto:** el artefacto clean debe reabrirse con `DictReader` en la siguiente etapa.\n- **Meta:** escribir con `DictWriter` + `writeheader` y verificar relectura.\n- **Éxito:** imprime `1` y luego `{'id': 'C001', 'nombre': 'Ana'}`.\n- **Límites:** declara `fieldnames`; no omitas el header.",
        instruction:
          "1. El starter hace `writerow` sin `writeheader`: el reader no ve columnas.\n2. Añade `writeheader` antes de la fila de Ana.\n3. `seek(0)`, lee con `DictReader`, imprime `len` y `rows[0]`.\n4. No inventes el header a mano en el string; debe salir del `DictWriter`.",
        hint: "writeheader + writerow",
        hints: [
          "writeheader + writerow",
          "`seek(0)` vuelve al inicio del buffer: después de escribir, la posición queda al final y `DictReader` no leería ninguna fila.",
          "En disco real: open(..., newline=''); aquí basta StringIO",
        ],
        edgeCases: ["writer header"],
        tests: "1\\n{'id': 'C001', 'nombre': 'Ana'}",
        feedback:
          "Sin header, `DictReader` interpreta la primera fila de datos como nombres de columna o devuelve vacío según el buffer — el clean deja de ser contrato. `writeheader` es parte del artefacto, no un adorno.",
        retrospective:
          "Salida con header estable = contrato de clean. Luego (E3) el cast de monto decide clean vs. reject con motivo.",
        starterCode: {
          language: 'python',
          title: "dictwriter.py",
          code: `# DEFECT: no writeheader; n=0
import csv, io
buf = io.StringIO()
w = csv.DictWriter(buf, fieldnames=['id', 'nombre'])
w.writerow({'id': 'C001', 'nombre': 'Ana'})
buf.seek(0)
rows = list(csv.DictReader(buf))
print(len(rows))
print(rows[0] if rows else None)`,
        },
        solutionCode: {
          language: 'python',
          title: "dictwriter.py",
          code: `import csv, io
buf = io.StringIO()
w = csv.DictWriter(buf, fieldnames=['id', 'nombre'])
w.writeheader()
w.writerow({'id': 'C001', 'nombre': 'Ana'})
buf.seek(0)
rows = list(csv.DictReader(buf))
n = len(rows)
print(n)
print(rows[0])`,
          output: `1
{'id': 'C001', 'nombre': 'Ana'}`,
        },
      },
      {
        id: "S08-T2-A-E3",
        subtopicId: "S08-T2-A",
        kind: "transfer",
        title: "Cast Decimal con reject cast_monto",
        preamble:
          "- **Contexto:** montos sintéticos del intake deben cuantizarse a céntimos; un valor basura no entra a clean.\n- **Meta:** `Decimal` + quantize; fallos con motivo estable.\n- **Éxito:** `ok 10.00` / `reject x motivo=cast_monto` / `ok 3.50`.\n- **Límites:** sin `float()`; sin rellenar `0` silencioso.",
        instruction:
          "1. El starter usa `float` y no imprime motivo: corrígelo.\n2. Crea un predicado que acepte solo texto ASCII con dígitos y, como máximo, un punto.\n3. Si el predicado rechaza el valor, imprime `reject`, el valor y `motivo=cast_monto`.\n4. Convierte con `Decimal` solo los valores aceptados e imprime el monto cuantizado.",
        hint: "Comprueba `isascii()`, la cantidad de puntos y los dígitos antes de llamar a `Decimal`.",
        hints: [
          "Después de retirar un solo punto, debe quedar al menos un dígito decimal ASCII.",
          "No uses `float` ni un `0` silencioso.",
        ],
        edgeCases: ["cast fallido"],
        tests: "ok 10.00; reject x motivo=cast_monto; ok 3.50",
        feedback:
          "`float` “traga” o falla sin vocabulario de cuarentena. `Decimal` acepta `'NaN'` y `'1e3'` sin lanzar ningún error; por eso el predicado va antes de `Decimal`. Un `reason` estable alimenta el contador del manifest. El `0` mágico es deuda que rompe reconcile y auditoría.",
        retrospective:
          "Cast fallido = fila a cuarentena con motivo, no métrica inventada. Mismo patrón del You Do en `load_clients_csv`. Siguiente subtema: filas irregulares y archivo de cuarentena.",
        starterCode: {
          language: 'python',
          title: "cast_reject.py",
          code: `# DEFECT: usa float y rechaza sin el motivo estable cast_monto
vals = ['10', 'x', '3.5']
for v in vals:
    digits = v.replace('.', '', 1)
    if v.isascii() and v.count('.') <= 1 and digits.isdecimal():
        print('ok', float(v))
    else:
        print('reject', v)`,
        },
        solutionCode: {
          language: 'python',
          title: "cast_reject.py",
          code: `from decimal import Decimal

def monto_usable(value):
    digits = value.replace('.', '', 1)
    if not value.isascii() or value.count('.') > 1 or not digits.isdecimal():
        return False, 'cast_monto'
    return True, None

vals = ['10', 'x', '3.5']
for v in vals:
    usable, reason = monto_usable(v)
    if usable:
        m = Decimal(v).quantize(Decimal('0.01'))
        print('ok', m)
    else:
        print('reject', v, f'motivo={reason}')`,
          output: `ok 10.00
reject x motivo=cast_monto
ok 3.50`,
        },
      },
      {
        id: "S08-T2-B-E1",
        subtopicId: "S08-T2-B",
        kind: "guided",
        title: "Detectar fila irregular por col_count",
        preamble:
          "- **Contexto:** antes de armar el dict con `zip(header, row)`, el gate valida el largo.\n- **Meta:** detectar mismatch de columnas.\n- **Éxito:** con un header de 2 columnas, imprime `True` para la fila larga `['C1','Ana','x']` y `True` para la corta `['C3']`.\n- **Límites:** no uses DictReader aquí; solo el booleano de irregularidad.",
        instruction:
          "1. El starter deja `irregular = False` fijo.\n2. Asigna `irregular = len(row) != len(header)`.\n3. Imprime un booleano por fila.\n4. No trunques `row` para “hacerla pasar”.",
        hint: "len(row) != len(header)",
        hints: [
          "len(row) != len(header)",
          "print bool",
        ],
        edgeCases: ["fila larga", "fila corta"],
        tests: "True\\nTrue",
        feedback:
          "Chequeo barato O(1) evita desalinear columnas con `zip` (que silencia el sobrante). `col_count` es el `reason` canónico de esta falla. La fila corta es el caso más común (falta el último campo): comprobar solo `len(row) > len(header)` la dejaría pasar.",
        retrospective:
          "Contar columnas es el portero de clean: sin este check, `zip` silencia el sobrante y desalinea métricas. El error clásico es truncar la fila “para que pase”. Siguiente (E2): persistir cuarentena en CSV con `raw` y `reason`.",
        starterCode: {
          language: 'python',
          title: "irregular.py",
          code: `# DEFECT: no detecta col_count mismatch
header = ['id', 'nombre']
larga = ['C1', 'Ana', 'x']
corta = ['C3']
for row in (larga, corta):
    irregular = False
    print(irregular)`,
        },
        solutionCode: {
          language: 'python',
          title: "irregular.py",
          code: `header = ['id', 'nombre']
larga = ['C1', 'Ana', 'x']
corta = ['C3']
for row in (larga, corta):
    irregular = len(row) != len(header)
    print(irregular)`,
          output: `True
True`,
        },
      },
      {
        id: "S08-T2-B-E2",
        subtopicId: "S08-T2-B",
        kind: "independent",
        title: "Escribir quarantine.csv con raw y reason",
        preamble:
          "- **Contexto:** la cuarentena no es un print: es un artefacto que el auditor y el manifest cuentan.\n- **Meta:** escribir un registro `{raw, record_number, reason}` y releerlo.\n- **Éxito:** imprime `{'raw': 'C2,Luis,EXTRA\\n', 'record_number': '2', 'reason': 'col_count'}`.\n- **Límites:** `newline=''`, fieldnames `raw`, `record_number` y `reason`, encoding UTF-8; solo stdlib.",
        instruction:
          "1. El starter no escribe el CSV: solo imprime `exists`.\n2. Abre `quarantine.csv` con `newline=''` y `DictWriter`.\n3. `writeheader` + el registro `raw='C2,Luis,EXTRA\\n'`, `record_number=2`, `reason='col_count'`.\n4. Relee con `DictReader` e imprime `rows[0]` completo.",
        hint: "DictWriter fieldnames `raw, record_number, reason`",
        hints: [
          "DictWriter fieldnames `raw, record_number, reason`",
          "newline=''",
        ],
        edgeCases: ["escribir cuarentena"],
        tests: "{'raw': 'C2,Luis,EXTRA\\n', 'record_number': '2', 'reason': 'col_count'}",
        feedback:
          "Cuarentena es salida de primera clase del CP-N1-B, no un log tirado. Sin header y `newline=''`, el archivo se vuelve ilegible o se rompe en Windows. `raw` lleva comas y un salto de línea: `DictWriter` lo rodea de comillas y al releer vuelve exacto. `record_number` vuelve como texto `'2'`, porque CSV no guarda tipos.",
        retrospective:
          "`{raw, record_number, reason}` es la forma de cada registro de cuarentena en esta sección. Luego (E3) agregas contadores por motivo — insumos del manifest.",
        starterCode: {
          language: 'python',
          title: "write_quar.py",
          code: `# DEFECT: no escribe quarantine
from pathlib import Path
import csv, tempfile
td = Path(tempfile.mkdtemp())
p = td / 'quarantine.csv'
print(p.exists())`,
        },
        solutionCode: {
          language: 'python',
          title: "write_quar.py",
          code: `from pathlib import Path
import csv, tempfile
td = Path(tempfile.mkdtemp())
p = td / 'quarantine.csv'
with p.open('w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=['raw', 'record_number', 'reason'])
    w.writeheader()
    w.writerow({'raw': 'C2,Luis,EXTRA\\n', 'record_number': 2, 'reason': 'col_count'})
with p.open(newline='', encoding='utf-8') as f:
    rows = list(csv.DictReader(f))
print(rows[0])`,
          output: `{'raw': 'C2,Luis,EXTRA\\n', 'record_number': '2', 'reason': 'col_count'}`,
        },
      },
      {
        id: "S08-T2-B-E3",
        subtopicId: "S08-T2-B",
        kind: "transfer",
        title: "Resumir motivos de cuarentena ordenados",
        preamble:
          "- **Contexto:** el manifest y el README de calidad reportan **cuántos** rejects por `reason` estable.\n- **Meta:** contar y listar motivos en orden.\n- **Éxito:** tres líneas `cast_monto 1`, `col_count 2`, `schema 1`.\n- **Límites:** vocabulario corto de reasons; no inventes frases largas distintas por script.",
        instruction:
          "1. El starter importa `Counter`, un contador de elementos de una secuencia que pertenece a `collections`. Al ejecutar `Counter(reasons)`, Python cuenta las apariciones de cada valor: para `['col_count', 'schema', 'col_count']`, registra `col_count` dos veces y `schema` una vez. El starter todavía no imprime porque contiene `pass`.\n2. Cuenta cada `reason` y recórrelos en orden lexicográfico.\n3. Imprime `motivo conteo` por línea.\n4. No inventes un orden manual con listas fijas.",
        hint: "collections.Counter o dict de conteos",
        hints: [
          "collections.Counter(reasons) o un dict de conteos",
          "sorted(...items()); print(k, v) por línea",
        ],
        edgeCases: ["resumen motivos"],
        tests: "cast_monto 1\\ncol_count 2\\nschema 1",
        feedback:
          "Reasons estables (`col_count`, `cast_monto`, `schema`) permiten sumar entre corridas. Frases largas distintas en cada script rompen el contador del manifest.",
        retrospective:
          "Resumen de motivos = calidad medible del intake. Si una reason crece, el contrato de la fuente está fallando. Siguiente tema: JSON array/JSONL y schema.",
        starterCode: {
          language: 'python',
          title: "reason_summary.py",
          code: `# DEFECT: no imprime counts
from collections import Counter
reasons = ['col_count', 'cast_monto', 'col_count', 'schema']
for k, v in sorted(Counter(reasons).items()):
    pass`,
        },
        solutionCode: {
          language: 'python',
          title: "reason_summary.py",
          code: `from collections import Counter
reasons = ['col_count', 'cast_monto', 'col_count', 'schema']
for k, v in sorted(Counter(reasons).items()):
    print(k, v)`,
          output: `cast_monto 1
col_count 2
schema 1`,
        },
      },
      {
        id: "S08-T3-A-E1",
        subtopicId: "S08-T3-A",
        kind: "guided",
        title: "Parsear JSON con loads e id C001",
        preamble:
          "- **Contexto:** `transactions.json` del gate llega como texto; el slice manual es frágil.\n- **Meta:** usar `json.loads` y leer `id`.\n- **Éxito:** imprime `C001`, `C002` y `C003`, aunque el segundo texto lleve un espacio después de los dos puntos y el tercero tenga el id como segunda clave.\n- **Límites:** solo stdlib; no indexar caracteres del string crudo.",
        instruction:
          "1. El starter hace `raw[7:10]`: un corte manual que pierde el último carácter del id y se rompe al cambiar espacios o comillas.\n2. Sustituye por `json.loads(...)`.\n3. Imprime `obj['id']` para cada uno de los tres textos.\n4. No uses expresiones regulares sobre el JSON.",
        hint: "json.loads",
        hints: [
          "json.loads",
          "dict access",
        ],
        edgeCases: ["loads"],
        tests: "C001, C002 y C003",
        feedback:
          "`loads` parsea **string**; `load` parsea **file**. El slice asume posiciones fijas y falla en el primer cambio de formato del export.",
        retrospective:
          "Parsear con la librería es el único camino auditable. Siguiente (E2): serializar tildes legibles para logs Latam.",
        starterCode: {
          language: 'python',
          title: "loads_fix.py",
          code: `# DEFECT: slice manual con índice incorrecto; no usa loads
import json
raw = '{"id":"C001"}'
con_espacio = '{"id": "C002"}'
id_segundo = '{"nombre":"Ana","id":"C003"}'
print(raw[7:10])
print(con_espacio[7:10])
print(id_segundo[7:10])`,
        },
        solutionCode: {
          language: 'python',
          title: "loads_fix.py",
          code: `import json
textos = ['{"id":"C001"}', '{"id": "C002"}', '{"nombre":"Ana","id":"C003"}']
for raw in textos:
    obj = json.loads(raw)
    print(obj['id'])`,
          output: `C001
C002
C003`,
        },
      },
      {
        id: "S08-T3-A-E2",
        subtopicId: "S08-T3-A",
        kind: "independent",
        title: "Serializar José legible con ensure_ascii",
        preamble:
          "- **Contexto:** logs y clean del gate se leen en español; escapes `\\u00e9` dificultan la revisión humana.\n- **Meta:** `json.dumps` con tildes legibles.\n- **Éxito:** imprime `{\"nombre\": \"José\"}` sin escapes Unicode.\n- **Límites:** solo stdlib; no reescribas el string a mano.",
        instruction:
          "1. El starter usa `ensure_ascii=True` (default mental).\n2. Cambia a `ensure_ascii=False`.\n3. Imprime el string resultante.\n4. Verifica visualmente que aparece `José`, no `\\u00e9`.",
        hint: "ensure_ascii=False",
        hints: [
          "ensure_ascii=False",
          "print string",
        ],
        edgeCases: ["tildes"],
        tests: "José legible sin \\u",
        feedback:
          "`ensure_ascii=False` deja UTF-8 legible en el texto JSON; el archivo en disco sigue yendo con `encoding='utf-8'`. Útil en onboarding Latam y en demos del portfolio.",
        retrospective:
          "Legibilidad del JSON no pelea con corrección: es decisión de serialización. Luego (E3) verás tipos que **no** son JSON nativos (datetime).",
        starterCode: {
          language: 'python',
          title: "dumps_utf8.py",
          code: `# DEFECT: ensure_ascii=True escapea José
import json
s = json.dumps({'nombre': 'José'}, ensure_ascii=True)
print(s)`,
        },
        solutionCode: {
          language: 'python',
          title: "dumps_utf8.py",
          code: `import json
s = json.dumps({'nombre': 'José'}, ensure_ascii=False)
print(s)`,
          output: `{"nombre": "José"}`,
        },
      },
      {
        id: "S08-T3-A-E3",
        subtopicId: "S08-T3-A",
        kind: "transfer",
        title: "Arreglar datetime no serializable en JSON",
        preamble:
          "- **Contexto:** `obj['ts']` contiene un `datetime`, un tipo que `json.dumps` no convierte por sí solo.\n- **Meta:** convertir `ts` a texto con `.isoformat()` antes de llamar a `json.dumps`.\n- **Éxito:** imprime una sola línea: `{\"ts\": \"2026-01-15T10:00:00\"}`.\n- **Límites:** no uses `default=str`; la conversión debe mostrar qué campo y qué tipo corriges.",
        instruction:
          "1. Identifica `default=str` como el defecto: convierte valores sin mostrar qué tipo causó el problema.\n2. Crea un nuevo diccionario con `ts` convertido mediante `obj['ts'].isoformat()`.\n3. Pasa ese diccionario a `json.dumps`.\n4. Imprime el JSON resultante; debe ser una sola línea.",
        hint: "datetime no serializable",
        hints: [
          "datetime no serializable",
          "convierte a .isoformat()",
        ],
        edgeCases: ["datetime convertido a texto antes de json.dumps"],
        tests: "{\"ts\": \"2026-01-15T10:00:00\"}",
        feedback:
          "`default=str` es un parche opaco: esconde qué tipos no son JSON. Convertir a ISO es contrato legible y estable para el manifest o campos de tiempo documentados.",
        retrospective:
          "Tipos no-JSON se transforman **antes** de dumps, no con magia del encoder. Siguiente subtema: schema required, null explícito y defaults compatibles.",
        starterCode: {
          language: 'python',
          title: "json_datetime.py",
          code: `# DEFECT: default=str oculta TypeError; no usa isoformat explícito
import json
from datetime import datetime
obj = {'ts': datetime(2026, 1, 15, 10, 0, 0)}
print(json.dumps(obj, default=str))`,
        },
        solutionCode: {
          language: 'python',
          title: "json_datetime.py",
          code: `import json
from datetime import datetime
obj = {'ts': datetime(2026, 1, 15, 10, 0, 0)}
# json.dumps(obj) terminaría con:
# TypeError: Object of type datetime is not JSON serializable
fixed = {'ts': obj['ts'].isoformat()}
print(json.dumps(fixed))`,
          output: `{"ts": "2026-01-15T10:00:00"}`,
        },
      },
      {
        id: "S08-T3-B-E1",
        subtopicId: "S08-T3-B",
        kind: "guided",
        title: "validate_schema con required y missing",
        preamble:
          "- **Contexto:** cada tx/cliente del gate debe traer un mínimo de claves antes de entrar a clean.\n- **Meta:** implementar `validate_schema(obj, required)`.\n- **Éxito:** con required `id,email`, imprime `(False, ['email'])` para `{'id':'C1'}` y `(True, [])` para `{'id':'C1','email':None}`.\n- **Límites:** no valides truthiness del valor aquí; solo presencia de clave.",
        instruction:
          "1. El starter siempre devuelve `(True, [])`.\n2. Calcula `missing = [k for k in required if k not in obj]`.\n3. Devuelve `(len(missing)==0, missing)`.\n4. Imprime el resultado de las dos llamadas: sin la clave `email` y con `email` en `None`.",
        hint: "list comprehension missing",
        hints: [
          "list comprehension missing",
          "print ok, missing",
        ],
        edgeCases: ["required"],
        tests: "(False, ['email'])\\n(True, [])",
        feedback:
          "Schema mínimo del contrato de ingesta: sin claves required no hay clean. Con `email: None` la clave está presente: el valor se juzga en otra regla. Separar “falta clave” de “valor inválido” mantiene reasons estables (`schema` vs. `cast_monto`).",
        retrospective:
          "Listar missing es evidencia accionable, no un booleano opaco. La idea errónea es devolver solo True/False sin decir *qué* faltó. Siguiente (E2): null JSON con clave presente ≠ clave ausente.",
        starterCode: {
          language: 'python',
          title: "schema_required.py",
          code: `# DEFECT: siempre True
def validate_schema(obj, required):
    return True, []
print(validate_schema({'id': 'C1'}, ['id', 'email']))
print(validate_schema({'id': 'C1', 'email': None}, ['id', 'email']))`,
        },
        solutionCode: {
          language: 'python',
          title: "schema_required.py",
          code: `def validate_schema(obj, required):
    missing = [k for k in required if k not in obj]
    return len(missing) == 0, missing
print(validate_schema({'id': 'C1'}, ['id', 'email']))
print(validate_schema({'id': 'C1', 'email': None}, ['id', 'email']))`,
          output: `(False, ['email'])
(True, [])`,
        },
      },
      {
        id: "S08-T3-B-E2",
        subtopicId: "S08-T3-B",
        kind: "independent",
        title: "Distinguir null explícito de clave ausente",
        preamble:
          "- **Contexto:** en JSON, `\"email\": null` llega a Python como clave con `None`; no es lo mismo que omitir la clave.\n- **Meta:** inspeccionar presencia y valor sin truthiness.\n- **Éxito:** imprime `True` y luego `None`.\n- **Límites:** no uses `bool(obj.get(...))` como proxy de “existe”.",
        instruction:
          "1. El starter confunde ausencia con falsy.\n2. Imprime `'email' in obj`.\n3. Imprime `obj['email']`.\n4. No borres la clave ni la rellenes.",
        hint: "'email' in obj",
        hints: [
          "'email' in obj",
          "None is not missing key",
        ],
        edgeCases: ["null explícito"],
        tests: "True\\nNone",
        feedback:
          "`null` JSON → `None` con clave presente; required del demo T3-B lo trata como presente. Si tu validación usa truthiness, mandas a cuarentena filas que el contrato acepta como “email desconocido”.",
        retrospective:
          "Presencia ≠ valor útil. Decide en el contrato del pipeline qué hacer con None (default, cuarentena o clean con null). Luego (E3): defaults con setdefault sin pisar valores reales.",
        starterCode: {
          language: 'python',
          title: "null_explicit.py",
          code: `# DEFECT: confunde 'email' in obj con truthiness
obj = {'id': 'C1', 'email': None}
print(bool(obj.get('email')))
print(obj.get('email'))`,
        },
        solutionCode: {
          language: 'python',
          title: "null_explicit.py",
          code: `obj = {'id': 'C1', 'email': None}
print('email' in obj)
print(obj['email'])`,
          output: `True
None`,
        },
      },
      {
        subtopicId: "S08-T3-B",
        kind: "transfer",
        title: "Default segment sin pisar vip",
        preamble:
          "- **Contexto:** el contrato crece con un campo opcional `segment`; productores viejos no lo envían. El contrato declara que la ausencia de `segment` significa `'standard'`: por eso aquí rellenar es legal.\n- **Meta:** aplicar default `'standard'` sin destruir `'vip'`.\n- **Éxito:** `{'id': 'C1', 'segment': 'standard'}` y `{'id': 'C2', 'segment': 'vip'}`.\n- **Límites:** usa `setdefault`; no asignes a ciegas `obj['segment'] = 'standard'`.",
        id: "S08-T3-B-E3",
        instruction:
          "1. El starter pisa `vip` con assignment.\n2. En ambos dicts llama `setdefault('segment', 'standard')`.\n3. Imprime `a` y `b`.\n4. Verifica que C2 sigue en vip.",
        hint: "setdefault",
        hints: [
          "setdefault",
          "No uses assignment ciego que pisa vip",
        ],
        edgeCases: ["evolución compatible"],
        tests: "standard vs. vip",
        feedback:
          "`setdefault` escribe solo si falta la clave; assignment siempre pisa. Defaults compatibles no rompen productores viejos ni clientes VIP sintéticos del laboratorio. Sin esa línea del contrato, la teoría pide conservar la ausencia o usar `None`: una categoría conveniente no es un dato observado.",
        retrospective:
          "Evolucionar schema con defaults es mantenimiento de contrato, no “rellenar por si acaso”. Cierre de T3: schema + null + default. Siguiente: hash, backup y provenance del crudo.",
        starterCode: {
          language: 'python',
          title: "default_field.py",
          code: `# DEFECT: assignment pisa vip
a = {'id': 'C1'}
b = {'id': 'C2', 'segment': 'vip'}
a['segment'] = 'standard'
b['segment'] = 'standard'
print(a)
print(b)`,
        },
        solutionCode: {
          language: 'python',
          title: "default_field.py",
          code: `a = {'id': 'C1'}
b = {'id': 'C2', 'segment': 'vip'}
a.setdefault('segment', 'standard')
b.setdefault('segment', 'standard')
print(a)
print(b)`,
          output: `{'id': 'C1', 'segment': 'standard'}
{'id': 'C2', 'segment': 'vip'}`,
        },
      },
      {
        id: "S08-T4-A-E1",
        subtopicId: "S08-T4-A",
        kind: "guided",
        title: "sha256 de archivo y longitud 64",
        preamble:
          "- **Contexto:** el manifest del gate fija el fingerprint del input; debe ser estable entre corridas y máquinas.\n- **Meta:** `hashlib.sha256` sobre bytes del archivo.\n- **Éxito:** imprime `ba7816bf 64` (primeros 8 hex y largo del digest).\n- **Límites:** no uses `hash()` builtin (no es portable ni criptográfico).",
        instruction:
          "1. El starter usa `hash(p.read_bytes())`: incorrecto para provenance.\n2. Calcula `hashlib.sha256(...).hexdigest()`.\n3. Imprime `dig[:8]` y `len(dig)`.\n4. El contenido del temp sigue siendo `b'abc'`.",
        hint: "hashlib.sha256(path.read_bytes()).hexdigest()",
        hints: [
          "hashlib.sha256(path.read_bytes()).hexdigest()",
          "temp file con write_bytes",
        ],
        edgeCases: ["hash file"],
        tests: "ba7816bf 64",
        feedback:
          "`hash()` de Python no es estable entre procesos y no es SHA-256. El digest hex de 64 chars es el fingerprint que va al manifest y al portfolio del gate.",
        retrospective:
          "Mismos bytes → mismo sha256. Si el export cambia una coma, el hash cambia y la corrida es otra. Siguiente (E2): backup byte-idéntico del crudo.",
        starterCode: {
          language: 'python',
          title: "hash_file.py",
          code: `# DEFECT: usa hash() builtin; len no es 64
from pathlib import Path
import hashlib, tempfile
td = Path(tempfile.mkdtemp())
p = td / 'f.bin'
p.write_bytes(b'abc')
dig = str(hash(p.read_bytes()))
print(dig[:8], len(dig))`,
        },
        solutionCode: {
          language: 'python',
          title: "hash_file.py",
          code: `from pathlib import Path
import hashlib, tempfile
td = Path(tempfile.mkdtemp())
p = td / 'f.bin'
p.write_bytes(b'abc')
dig = hashlib.sha256(p.read_bytes()).hexdigest()
print(dig[:8], len(dig))`,
          output: `ba7816bf 64`,
        },
      },
      {
        id: "S08-T4-A-E2",
        subtopicId: "S08-T4-A",
        kind: "independent",
        title: "Backup in.csv con copy2 e igualdad",
        preamble:
          "- **Contexto:** antes de cualquier transformación, el gate preserva el crudo.\n- **Meta:** copiar `in.csv` a `backups/<run_id>/in.csv` y verificar igualdad de bytes.\n- **Éxito:** imprime `True` (mismos bytes) y luego `True` (misma fecha de modificación).\n- **Límites:** `shutil.copy2`; comparar con `read_bytes`, no solo `exists`.",
        instruction:
          "1. El starter solo imprime `bak.exists()` (False).\n2. Tras escribir `in.csv`, crea la carpeta de la corrida con `bak.parent.mkdir(parents=True, exist_ok=True)`; sin ella, `copy2` falla con `FileNotFoundError`.\n3. Haz `shutil.copy2(src, bak)`.\n4. Imprime `bak.read_bytes() == src.read_bytes()`.\n5. Imprime `bak.stat().st_mtime_ns == src.stat().st_mtime_ns`: `stat()` devuelve los datos del archivo y `st_mtime_ns` es su fecha de modificación en nanosegundos.\n6. No reescribas el bak a mano con `write_bytes`: copiaría los bytes, pero con la fecha de hoy.",
        hint: "shutil.copy2",
        hints: [
          "shutil.copy2",
          "bak.parent.mkdir(parents=True, exist_ok=True)",
          "read_bytes compare",
        ],
        edgeCases: ["backup"],
        tests: "True\\nTrue",
        feedback:
          "`exists` no prueba igualdad. `copy2` preserva metadata útil, como la fecha de modificación del export, y la segunda línea lo comprueba; la comparación de bytes es la evidencia de que el backup es el crudo, no un archivo vacío.",
        retrospective:
          "Backup es seguro de regresión y de auditoría: si el pipeline falla, aún tienes el input. Luego (E3): empaquetar path, sha256 y bytes en un dict de provenance.",
        starterCode: {
          language: 'python',
          title: "backup_copy.py",
          code: `# DEFECT: no copia; solo chequea exists
from pathlib import Path
import os, shutil, tempfile
td = Path(tempfile.mkdtemp())
src = td / 'in.csv'
src.write_text('a\\n', encoding='utf-8')
os.utime(src, ns=(1_700_000_000_000_000_000, 1_700_000_000_000_000_000))  # fecha fija del export
import uuid
run_id = uuid.uuid4().hex
bak = td / 'backups' / run_id / 'in.csv'
print(bak.exists())`,
        },
        solutionCode: {
          language: 'python',
          title: "backup_copy.py",
          code: `from pathlib import Path
import os, shutil, tempfile
td = Path(tempfile.mkdtemp())
src = td / 'in.csv'
src.write_text('a\\n', encoding='utf-8')
os.utime(src, ns=(1_700_000_000_000_000_000, 1_700_000_000_000_000_000))  # fecha fija del export
import uuid
run_id = uuid.uuid4().hex
bak = td / 'backups' / run_id / 'in.csv'
bak.parent.mkdir(parents=True, exist_ok=True)
shutil.copy2(src, bak)
print(bak.read_bytes() == src.read_bytes())
print(bak.stat().st_mtime_ns == src.stat().st_mtime_ns)`,
          output: `True
True`,
        },
      },
      {
        subtopicId: "S08-T4-A",
        kind: "transfer",
        title: "Dict de provenance path sha256 bytes",
        preamble:
          "- **Contexto:** cada fuente del manifest carga provenance mínima del crudo.\n- **Meta:** armar `{path, sha256, bytes}` para `clients.csv` sintético.\n- **Éxito:** path `clients.csv`, sha256 completo que empieza en `b776a3a3…`, `bytes` 6.\n- **Límites:** hashea `read_bytes` del archivo; `bytes` = `len(...)` de esos mismos bytes leídos.",
        id: "S08-T4-A-E3",
        instruction:
          "1. El starter solo pone `path`.\n2. Añade `sha256` hex completo y `bytes` del tamaño.\n3. Imprime el dict (no solo keys parciales).\n4. Contenido del fixture: `id\\nC1\\n` (6 bytes).",
        hint: "len(p.read_bytes())",
        hints: [
          "len(p.read_bytes())",
          "sha256 completo del crudo",
        ],
        edgeCases: ["provenance dict"],
        tests: "path/sha256/bytes; bytes==6",
        feedback:
          "Provenance por fuente amarra el run a bytes exactos. Omitir hash o tamaño deja un manifest ornamental. El path como `name` (no abs) es portable en demos del curso.",
        retrospective:
          "Si el dict de provenance está completo, el manifest solo tiene que sumar conteos y reconcile. Siguiente: construir manifest multi-fuente y fallar cerrado si no cuadra.",
        starterCode: {
          language: 'python',
          title: "provenance_dict.py",
          code: `# DEFECT: omite sha256 y bytes
from pathlib import Path
import hashlib, tempfile
td = Path(tempfile.mkdtemp())
p = td / 'clients.csv'
p.write_text('id\\nC1\\n', encoding='utf-8')
prov = {'path': p.name}
print(prov)`,
        },
        solutionCode: {
          language: 'python',
          title: "provenance_dict.py",
          code: `from pathlib import Path
import hashlib, tempfile
td = Path(tempfile.mkdtemp())
p = td / 'clients.csv'
p.write_text('id\\nC1\\n', encoding='utf-8')
data = p.read_bytes()
prov = {
    'path': p.name,
    'sha256': hashlib.sha256(data).hexdigest(),
    'bytes': len(data),
}
print(prov)`,
          output: `{'path': 'clients.csv', 'sha256': 'b776a3a3926835c70a8b32f595320ba866cf1c5c8d9106d2e50f36b5a9548fc9', 'bytes': 6}`,
        },
      },
      {
        id: "S08-T4-B-E1",
        subtopicId: "S08-T4-B",
        kind: "guided",
        title: "Manifest multi-fuente con totales derivados",
        preamble:
          "- **Contexto:** `clients.csv` + `transactions.json` pertenecen a una sola corrida: genera un `run_id` nuevo al iniciarla y usa ese mismo valor para ambas fuentes y su manifiesto.\n- **Meta:** derivar `reconcile_ok` y totales con `sum` (sin hardcode).\n- **Éxito:** imprime `6 4 1`; luego, en una sola línea, la lista `[('clients.csv', True), ('transactions.json', False)]`; al final `False`: la segunda fuente no cuadra, porque 3 ≠ 2 + 0.\n- **Límites:** no pongas `reconcile_ok = True` a ciegas ni escribas un `run_id` fijo; calcula la igualdad por fuente.",
        instruction:
          "1. Corrige el loop: `reconcile_ok = n_in == n_clean + n_quarantine`.\n2. Antes de armar el manifiesto, crea una sola vez `run_id = uuid.uuid4().hex`.\n3. Arma el dict manifest con ese `run_id`, `sources` y totales sumados.\n4. `reconcile_ok` global = `all` por fuente.\n5. Imprime totales, lista (`name`, `ok`) y el booleano global.",
        hint: "Calcula reconcile_ok por fuente antes de sumar",
        hints: [
          "Calcula reconcile_ok por fuente antes de sumar",
          "sources contiene clients.csv y transactions.json.",
        ],
        edgeCases: ["dos fuentes", "totales derivados"],
        tests: "totales 6/4/1; clients.csv True, transactions.json False; manifest False",
        feedback:
          "Hardcodear True es mentir al auditor. Los totales se **derivan** de sources para que una edición de conteos no deje el resumen inconsistente.",
        retrospective:
          "El contrato conserva provenance (sha256) y conteos por fuente. Siguiente (E2): una función que rechaza errores **compensados** entre fuentes.",
        starterCode: {
          language: 'python',
          title: "manifest_min.py",
          code: `# DEFECT: always reconcile_ok True; no totales derivados
sources = [
    {'name': 'clients.csv', 'sha256': 'abc', 'n_in': 3, 'n_clean': 2, 'n_quarantine': 1},
    {'name': 'transactions.json', 'sha256': 'def', 'n_in': 3, 'n_clean': 2, 'n_quarantine': 0},
]
for source in sources:
    source['reconcile_ok'] = True
    print(source['name'], source['reconcile_ok'])`,
        },
        solutionCode: {
          language: 'python',
          title: "manifest_min.py",
          code: `import uuid

run_id = uuid.uuid4().hex
sources = [
    {'name': 'clients.csv', 'sha256': 'abc', 'n_in': 3, 'n_clean': 2, 'n_quarantine': 1},
    {'name': 'transactions.json', 'sha256': 'def', 'n_in': 3, 'n_clean': 2, 'n_quarantine': 0},
]
for source in sources:
    source['reconcile_ok'] = source['n_in'] == source['n_clean'] + source['n_quarantine']
manifest = {
    'run_id': run_id,
    'sources': sources,
    'n_in': sum(s['n_in'] for s in sources),
    'n_clean': sum(s['n_clean'] for s in sources),
    'n_quarantine': sum(s['n_quarantine'] for s in sources),
    'reconcile_ok': all(s['reconcile_ok'] for s in sources),
}
print(manifest['n_in'], manifest['n_clean'], manifest['n_quarantine'])
print([(s['name'], s['reconcile_ok']) for s in sources])
print(manifest['reconcile_ok'])`,
          output: `6 4 1
[('clients.csv', True), ('transactions.json', False)]
False`,
        },
      },
      {
        subtopicId: "S08-T4-B",
        kind: "independent",
        title: "Reconciliar por fuente sin compensación",
        preamble:
          "- **Contexto:** un sobrante en clients y un faltante en transactions pueden “cuadrar” en el total y mentir.\n- **Meta:** `reconcile_sources` exige igualdad **por cada fuente** y en agregados.\n- **Éxito:** imprime `True` (good) y luego `False` (compensated_bad).\n- **Fixtures:** `good = [{'n_in': 5, 'n_clean': 3, 'n_quarantine': 2}]`; `compensated_bad = [{'n_in': 5, 'n_clean': 5, 'n_quarantine': 1}, {'n_in': 5, 'n_clean': 4, 'n_quarantine': 0}]` (agregado 10=10; cada fuente no cuadra).\n- **Límites:** no basta la suma global; el contrato final devuelve un **solo booleano**.",
        id: "S08-T4-B-E2",
        instruction:
          "1. El starter devuelve siempre True (y el contrato final es un **solo booleano**, no una tupla).\n2. Exige igualdad **por cada fuente** y también en los totales derivados.\n3. Prueba `good` y `compensated_bad` con los fixtures del preamble.\n4. Imprime solo los dos booleanos (`True` luego `False`).",
        hint: "all(...) por fuente, y también n_in == n_clean + n_quarantine en totales",
        hints: [
          "all(s['n_in'] == s['n_clean'] + s['n_quarantine'] for s in sources)",
          "Combina per-source con la igualdad de totales; compensated_bad suma 10=10 pero cada fuente falla.",
        ],
        edgeCases: ["errores compensados entre fuentes"],
        tests: "good=True; compensated_bad=False",
        feedback:
          "La igualdad agregada sola es insuficiente: errores compensados entre CSV y JSON ocultan filas perdidas. Aquí los totales salen de las mismas fuentes, así que si cada fuente cuadra, el total también cuadra: la igualdad agregada nunca falla sola. La escribes porque el manifest publica también los totales y debe mostrar que cuadran.",
        retrospective:
          "Si puedes explicar compensated_bad sin código (sobrante en una fuente + faltante en otra = total mentiroso), ya defendiste CP-N1-B. La idea errónea es confiar solo en la suma global. Luego (E3): el mini-`run()` que falla cerrado, el mismo `if` del You Do.",
        starterCode: {
          language: 'python',
          title: "reconcile.py",
          code: `# DEFECT: siempre True; no valida por fuente
def reconcile_sources(sources):
    return True  # DEFECT: no valida por fuente ni totales

good = [{'n_in': 5, 'n_clean': 3, 'n_quarantine': 2}]
compensated_bad = [
    {'n_in': 5, 'n_clean': 5, 'n_quarantine': 1},
    {'n_in': 5, 'n_clean': 4, 'n_quarantine': 0},
]
print(reconcile_sources(good))
print(reconcile_sources(compensated_bad))`,
        },
        solutionCode: {
          language: 'python',
          title: "reconcile.py",
          code: `def reconcile_sources(sources):
    per_source = all(
        s['n_in'] == s['n_clean'] + s['n_quarantine']
        for s in sources
    )
    n_in = sum(s['n_in'] for s in sources)
    n_clean = sum(s['n_clean'] for s in sources)
    n_quarantine = sum(s['n_quarantine'] for s in sources)
    return per_source and n_in == n_clean + n_quarantine

good = [{'n_in': 5, 'n_clean': 3, 'n_quarantine': 2}]
compensated_bad = [
    {'n_in': 5, 'n_clean': 5, 'n_quarantine': 1},
    {'n_in': 5, 'n_clean': 4, 'n_quarantine': 0},
]
print(reconcile_sources(good))
print(reconcile_sources(compensated_bad))`,
          output: `True
False`,
        },
      },
      {
        subtopicId: "S08-T4-B",
        kind: "transfer",
        title: "run que falla cerrado con exit_code 0 o 1",
        preamble:
          "- **Contexto:** el núcleo de salida del ETL publica clean solo si **todas** las fuentes reconcilian.\n- **Meta:** implementar `run(sources)`, que falla cerrado: devuelve `1` y no publica si alguna fuente no cuadra.\n- **Éxito:** good → `OK` / `exit_code 0`; compensated_bad → `ERROR sources=clients.csv,transactions.json` / `exit_code 1`.\n- **Límites:** reporta **todas** las fuentes rotas; no digas OK parcial.",
        id: "S08-T4-B-E3",
        instruction:
          "1. El starter siempre imprime OK.\n2. Arma `broken` con nombres donde no cuadra `n_in`.\n3. Si hay broken: imprime ERROR con los nombres unidos por coma y devuelve `1`.\n4. Si no: imprime OK y devuelve `0`.\n5. Imprime `exit_code` con el **valor devuelto** por `run(good)` y luego por `run(bad)`, no con un número escrito a mano.",
        hint: "Lista nombres de fuentes donde n_in no cuadra; si hay alguna, ERROR + exit 1.",
        hints: [
          "Lista nombres de fuentes donde `n_in != n_clean + n_quarantine`.",
          "broken = [s['name'] for s in sources if s['n_in'] != s['n_clean'] + s['n_quarantine']]; une con coma.",
        ],
        edgeCases: ["fail closed", "compensated multi-source", "bridge You Do"],
        tests: "OK / exit_code 0 (devuelto); ERROR sources=clients.csv,transactions.json / exit_code 1 (devuelto)",
        feedback:
          "Fallar cerrado protege a los consumidores del clean: un exit 0 mentiroso es peor que un fallo ruidoso. Por eso `exit_code` se imprime desde el valor devuelto: si la función imprime ERROR pero devuelve 0, la salida lo delata. En el You Do, ese valor termina en `raise SystemExit(code)`, que equivale a `sys.exit(code)` (S01): el número llega a la shell como código de salida.",
        retrospective:
          "Publicar solo si reconcilia es el cierre del gate. Reutiliza esta lógica sin mirar la solución al armar clean/quarantine/manifest en disco. Autochequeo: ¿qué imprimirías si solo una de dos fuentes falla?",
        starterCode: {
          language: 'python',
          title: "fail_reconcile.py",
          code: `# DEFECT: siempre OK aunque n_in no cuadre por fuente
def run(sources):
    print('OK')
    return 0
good = [{'name': 'clients.csv', 'n_in': 4, 'n_clean': 2, 'n_quarantine': 2}]
bad = [
    {'name': 'clients.csv', 'n_in': 5, 'n_clean': 5, 'n_quarantine': 1},
    {'name': 'transactions.json', 'n_in': 5, 'n_clean': 4, 'n_quarantine': 0},
]
print('exit_code', run(good))
print('exit_code', run(bad))`,
        },
        solutionCode: {
          language: 'python',
          title: "fail_reconcile.py",
          code: `def run(sources):
    broken = [
        s['name'] for s in sources
        if s['n_in'] != s['n_clean'] + s['n_quarantine']
    ]
    if broken:
        print('ERROR sources=' + ','.join(broken))
        return 1
    print('OK')
    return 0
good = [{'name': 'clients.csv', 'n_in': 4, 'n_clean': 2, 'n_quarantine': 2}]
bad = [
    {'name': 'clients.csv', 'n_in': 5, 'n_clean': 5, 'n_quarantine': 1},
    {'name': 'transactions.json', 'n_in': 5, 'n_clean': 4, 'n_quarantine': 0},
]
print('exit_code', run(good))
print('exit_code', run(bad))`,
          output: `OK
exit_code 0
ERROR sources=clients.csv,transactions.json
exit_code 1`,
        },
      },
    ],
  },
  youDo: {
    title: "Client/Transaction ETL Pipeline (cierre CP-N1-B)",
    context:
      "Cierras el gate **CP-N1-B**. Los We Do de T1–T4 te dieron las piezas; aquí las **ensamblas** en un ETL **local-python**.\n\n**Receta de ensamblaje (orden sugerido):**\n\n1. Crea una sola vez `run_id = uuid.uuid4().hex`; calcula `sha256_file`, guarda el backup del crudo dentro de `out/backups/{run_id}/` y reutiliza ese mismo valor en el manifest (T4-A)\n2. `load_clients_csv` con delimitador `,`, `newline=''`, `encoding='utf-8-sig'` y Decimal. Cada rechazo va a cuarentena con la forma de toda la sección, `{raw, record_number, reason}`, más `parsed_row` cuando el cast de `monto` falla después de interpretar la fila. Lee el archivo con `read_text` y recórrelo con `io.StringIO`, como en la teoría de T2-B: con un archivo abierto, `tell()` no funciona dentro del bucle (T2)\n3. `load_transactions_json` con `validate_schema` + Decimal (T3)\n4. `build_manifest` con totales derivados y `reconcile_ok` por fuente (T4-B). Como en la teoría de T4-B, lanza `ValueError` si recibe una fuente que no cuadra.\n5. `write_atomic` de clean, quarantine y manifest (T1-B), solo cuando todo reconcilia.\n6. Antes de publicar, `run` llama a `fuentes_rotas`: si hay alguna, imprime ERROR y devuelve 1 sin publicar nada (tercer ejercicio de T4-B); si no, publica y devuelve 0. La última línea del archivo, `raise SystemExit(code)`, equivale a `sys.exit(code)` (S01): entrega ese número a la shell. Ojo: `write_atomic` es atómico por archivo, no por corrida. Publicar clean, quarantine y manifest son tres reemplazos separados, no una transacción de varios archivos; si el proceso muere entre dos `os.replace`, pueden quedar versiones de corridas distintas. Por eso el manifest va al final y lleva el `run_id`.\n\n**Éxito de corrida observable:** demo con filas sanas → exit 0 y manifest `reconcile_ok`; demo con fila irregular → exit 0 y `n_quarantine ≥ 1`; demo de reconcile roto → exit 1. Con cargadores correctos las cuentas siempre cuadran, así que esa demo no sale de los datos. Pon `DEMO_RECONCILE_ROTO = True` en el starter: `build_manifest` recibe una fuente escrita a mano con `n_in=3`, `n_clean=1` y `n_quarantine=1`. Lanza `ValueError` y Python termina con código 1 sin publicar nada. Compruébalo con `echo $?` (S01).\n\nRutas: `data/clients.csv` + `data/transactions.json` (sintéticos) → `out/clean/`, `out/quarantine/`, `out/manifest.json` y `out/backups/{run_id}/`. El CLI instalable llega en S10 (Módulos & CLI). Solo datos sintéticos; sin PII real ni claims de fraude o parentesco.",
    objectives: [
      "Ingesta CSV y JSON con contratos documentados",
      "Validar/normalizar y cuarentenar rejects con motivo estable",
      "Manifest por fuente con hash del crudo, conteos, reconciliación y totales derivados",
      "Pruebas normal / borde / error (incluye reconcile fallido → exit 1)",
      "Fallar cerrado: no publicar clean si alguna fuente no cuadra",
    ],
    requirements: [
      "Entradas sintéticas clients.csv + transactions.json",
      "clients.csv: columnas `id,nombre,monto` (las tres obligatorias), delimitador `,`, UTF-8 con BOM permitido (se abre con `utf-8-sig`); `monto` es texto decimal ASCII",
      "transactions.json: lista JSON de objetos con `id`, `client_id` y `monto` obligatorios",
      "Cada corrida genera una sola vez `uuid.uuid4().hex`; ese `run_id` obligatorio nombra la carpeta de todos sus backups y aparece sin cambios en el manifest",
      "La marca de tiempo es metadata de la corrida, nunca su única identidad",
      "Salidas out/clean/, out/quarantine/, out/manifest.json y los backups en out/backups/{run_id}/",
      "Integrar normalizadores (S05–S07) y modelo en memoria (S06) donde aplique",
      "README + demo local-python reproducible",
      "Cada fuente cumple n_in == n_clean + n_quarantine o el pipeline termina con exit != 0",
      "Los totales del manifest se derivan de sources; una compensación entre fuentes nunca oculta un error",
      "Montos entran como texto, se convierten con Decimal y se serializan como texto decimal",
      "write_atomic usa un temporal único (tempfile.mkstemp en el mismo directorio) + os.replace",
      "Al abrir CSV en disco: encoding utf-8 (o utf-8-sig si hay BOM) y newline=''",
      "Pruebas: un bloque de `assert` al final de `etl_cp_n1_b.py`, antes de la corrida real, sobre carpetas temporales (`tempfile.mkdtemp`). Normal: datos sanos → `run` devuelve 0. Borde: una fila irregular → `n_quarantine` ≥ 1. Error: `fuentes_rotas` señala la fuente cuyos conteos no cuadran. Ejecuta con `python -I etl_cp_n1_b.py`",
      "Empaquetado CLI diferido a S10",
    ],
    starterCode: `"""etl_cp_n1_b.py — Client/Transaction ETL Pipeline (cierre CP-N1-B / S08)
Ingesta CSV+JSON sintéticos → clean/quarantine/manifest.
stdlib only. Local-python.
"""

from __future__ import annotations

import csv
import hashlib
import json
import os
import shutil
import tempfile
import uuid
from decimal import Decimal
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

# Estructura esperada:
# data/clients.csv
# data/transactions.json
# out/clean/
# out/quarantine/
# out/manifest.json
# out/backups/{run_id}/


def sha256_file(path: Path) -> str:
    # Contrato: corrige el DEFECT del starter (no dejes NotImplemented)
    raise NotImplementedError


def write_atomic(path: Path, text: str) -> None:
    # Contrato: temporal único con tempfile.mkstemp(dir=path.parent, ...) en el mismo dir; luego os.replace
    # Corrige el DEFECT del starter (no dejes NotImplemented)
    raise NotImplementedError


def load_clients_csv(path: Path) -> tuple[list[dict], list[dict]]:
    """→ (good_rows, quarantine_rows).

    Columnas id,nombre,monto; delimitador ','; encoding utf-8-sig.
    Cuarentena: {raw, record_number, reason}, + parsed_row si falla el cast.
    """
    # Contrato: filas irregulares (col_count) y casts fallidos (cast_monto) → quarantine
    raise NotImplementedError


def load_transactions_json(path: Path) -> tuple[list[dict], list[dict]]:
    # Contrato: schema mínimo id/client_id/monto; Decimal + quantize("0.01")
    raise NotImplementedError


def build_manifest(
    *,
    run_id: str,
    sources: list[dict[str, Any]],
) -> dict[str, Any]:
    """Deriva totales y reconcile_ok desde cada fuente; no acepta totales agregados."""
    # Contrato: validar name/sha256/conteos; reconcile por fuente; sumar totales;
    # lanza ValueError si alguna fuente no cuadra (teoría de T4-B)
    raise NotImplementedError


def fuentes_rotas(sources: list[dict[str, Any]]) -> list[str]:
    """Nombres de las fuentes donde n_in != n_clean + n_quarantine."""
    raise NotImplementedError


def run(data_dir: Path, out_dir: Path) -> int:
    """Devuelve 1 sin publicar si fuentes_rotas no está vacía; 0 si publicó todo."""
    run_id = uuid.uuid4().hex
    # Contrato: usa este mismo run_id en cada backup y en build_manifest;
    # luego load, write clean/quar y falla si no reconcilia.
    raise NotImplementedError


# Pruebas (normal, borde, error): escribe aquí tus assert sobre carpetas
# temporales creadas con tempfile.mkdtemp(), antes de la corrida real.

DEMO_RECONCILE_ROTO = False  # True: demo de exit 1; compruébalo con echo $?
if DEMO_RECONCILE_ROTO:
    build_manifest(run_id="demo", sources=[
        {"name": "clients.csv", "sha256": "0" * 64,
         "n_in": 3, "n_clean": 1, "n_quarantine": 1},
    ])

root = Path(__file__).resolve().parent
code = run(root / "data", root / "out")
raise SystemExit(code)  # equivale a sys.exit(code)
`,
    portfolioNote:
      "Adjunta:\n\n1. Un manifest de demo con `reconcile_ok` por fuente\n2. Al menos 1 fila de cuarentena con `reason` estable\n3. Los hashes de ambos inputs crudos\n4. La corrida con `DEMO_RECONCILE_ROTO = True` y su código de salida 1\n\nEsa carpeta es la evidencia del gate CP-N1-B ante un revisor o entrevista junior de data engineering.",
    rubric: [
      { criterion: "Ingesta CSV+JSON correcta", weight: "20%" },
      { criterion: "Validación + cuarentena", weight: "20%" },
      { criterion: "Manifest y reconciliación", weight: "20%" },
      { criterion: "Hashes/backups/provenance", weight: "15%" },
      { criterion: "Pruebas normal/borde/error", weight: "15%" },
      { criterion: "README y reproducibilidad local", weight: "10%" },
    ],
    retrospective:
      "Antes de marcar listo: (1) ¿qué invariante demuestras con el caso exit 1 (reconcile roto) y con al menos una fila en quarantine? (2) ¿qué cambiarías con datos reales vs. sintéticos (PII, encodings, volumen)? (3) En el README, una frase de impacto medible (antes: “CSV a mano / sin traza”; después: “clean+quarantine+manifest con hash”) que puedas defender en 30 segundos ante un revisor junior de data.",
  },
  selfCheck: {
    questions: [
      {
        question: "¿Por qué declarar encoding='utf-8' al abrir texto?",
        options: ["Permite leer cualquier archivo sin que falle la decodificación", "Convierte automáticamente los acentos a su forma sin tilde", "Detecta el encoding real del archivo antes de leerlo", "Evita depender del locale del SO (p. ej. Windows)"],
        correctIndex: 3,
        explanation:
          "El default de texto no es portátil; UTF-8 explícito evita mojibake y `UnicodeDecodeError` inesperados.",
      },
      {
        question: "¿Cuál es la escritura atómica típica en este curso?",
        options: ["Abrir el destino con 'w' y escribir directo", "mkstemp junto al destino y os.replace", "Escribir a destino.tmp fijo y luego renombrar", "Añadir con 'a' al final del mismo destino"],
        correctIndex: 1,
        explanation:
          "Temporal + replace evita dejar el destino truncado si el proceso se corta a mitad de escritura; con 'w' o 'a' directos, el lector puede ver medio archivo. Contrato: temporal único con tempfile.mkstemp(dir=path.parent, ...) y os.replace; un nombre fijo como name + '.tmp' comparte archivo entre escritores.",
      },
      {
        question: "Una fila CSV con columnas de más debe…",
        options: ["Ignorarse en silencio", "Rellenarse con None sin traza", "Ir a cuarentena con motivo (p. ej. col_count)", "Pisar el header"],
        correctIndex: 2,
        explanation:
          "Irregular → quarantine + reason estable; no desalinear en silencio.",
      },
      {
        question: "Reconciliación del manifest por fuente exige…",
        options: ["n_in == n_clean + n_quarantine", "n_clean > n_in", "solo n_quarantine == 0", "hash del clean == hash del input"],
        correctIndex: 0,
        explanation:
          "Toda fila de entrada termina en clean o quarantine (para esa fuente).",
      },
      {
        question: "Si reconcile falla, el pipeline debe…",
        options: ["Publicar clean igual", "Borrar el manifest", "Ignorar la fuente rota", "Salir con código no cero"],
        correctIndex: 3,
        explanation:
          "Fallar cerrado protege a los consumidores: sin conteos cuadrados no se publica nada y la shell recibe un código distinto de cero.",
      },
      {
        question: "En el manifest de ingesta, el sha256 debe calcularse sobre…",
        options: ["El archivo clean final", "El archivo de entrada crudo", "Solo el header CSV", "La suma de n_clean"],
        correctIndex: 1,
        explanation:
          "La provenance fija el input; si el crudo cambia, el hash cambia.",
      },
      {
        question: "¿Qué es JSONL en este gate?",
        options: ["Un CSV con comas escapadas como JSON", "Solo arrays indentados con indent=2", "Un objeto JSON por línea", "Un formato binario de pandas"],
        correctIndex: 2,
        explanation:
          "JSONL: una línea = un json.dumps(row). Sirve para registros de transacciones que se añaden al final del archivo, una línea cada vez.",
      },
      {
        question: "Para montos en CSV/JSON del gate, ¿qué contrato usas?",
        options: ["Decimal desde texto, quantize 0.01, serializar como string", "float con round(x, 2) al escribir, que ya deja dos decimales", "int de céntimos, porque los enteros no pierden precisión", "Decimal en memoria y float al serializar, que es más compacto"],
        correctIndex: 0,
        explanation:
          "Continúa el contrato de S02: Decimal, nunca float; fallos de cast → cuarentena.",
      },
      {
        question: "`null` JSON con clave presente vs. clave ausente…",
        options: ["Ambos llegan como None, así que el contrato no los distingue", "La clave ausente se completa con None al validar el schema", "json.load convierte la clave ausente en una cadena vacía", "null → None con clave presente; clave ausente no aparece en el dict"],
        correctIndex: 3,
        explanation:
          "'email' in obj es True si email: null; False si la clave no existe.",
      },
      {
        question: "¿Por qué no alcanza validar solo n_in == n_clean + n_quarantine en el total agregado?",
        options: ["Porque la suma agregada de n_in siempre da cero en un manifest válido", "Porque un sobrante en una fuente puede compensar un faltante en otra", "Porque las fuentes pueden tener distinto número de columnas", "Porque la cuarentena puede contener filas de más de una fuente"],
        correctIndex: 1,
        explanation:
          "Reconciliación por fuente evita errores compensados entre CSV y JSON.",
      },
      {
        question: "Al abrir un CSV en disco con el módulo csv, ¿por qué usas newline=''?",
        options: ["Para que las líneas en blanco del final no cuenten como filas", "Para que los saltos de línea dentro de un campo entrecomillado no rompan la fila", "Para que el módulo csv controle los terminadores y evite CR dobles en Windows", "Para que el archivo se escriba con el salto de línea del sistema"],
        correctIndex: 2,
        explanation:
          "newline='' deja el control de líneas al módulo csv; sin eso, Windows puede romper el dialecto al releer el clean.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "pathlib — Object-oriented filesystem paths",
        url: "https://docs.python.org/3/library/pathlib.html",
        note: "Path, read_text, write_text",
      },
      {
        label: "csv — CSV File Reading and Writing",
        url: "https://docs.python.org/3/library/csv.html",
        note: "DictReader/Writer, newline=''",
      },
      {
        label: "json — JSON encoder and decoder",
        url: "https://docs.python.org/3/library/json.html",
        note: "load/dump, ensure_ascii",
      },
      {
        label: "hashlib — Secure hashes",
        url: "https://docs.python.org/3/library/hashlib.html",
        note: "sha256 de inputs",
      },
      {
        label: "os.replace — atomic rename",
        url: "https://docs.python.org/3/library/os.html#os.replace",
        note: "Escritura atómica temp→dest",
      },
      {
        label: "decimal — for money in casts",
        url: "https://docs.python.org/3/library/decimal.html",
        note: "Cast de montos desde CSV",
      },
    ],
    books: [
      {
        label: "Python Cookbook (Beazley/Jones) — files/csv",
        note: "Patrones de archivos; adaptar a cuarentena/manifest del curso.",
      },
      {
        label: "Designing Data-Intensive Applications (Kleppmann) — ch. de storage/batch",
        note: "Ideas de lineage, idempotencia y falla cerrada; mapear a CP-N1-B local.",
      },
    ],
    courses: [
      {
        label: "Real Python — Working with files",
        url: "https://realpython.com/working-with-files-in-python/",
        note: "pathlib y contextos; practicar en local-python.",
      },
      {
        label: "MIT 6.100L",
        url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/",
        note: "Archivos y contratos básicos en Python",
      },
      {
        label: "Harvard CS50P",
        url: "https://cs50.harvard.edu/python/",
        note: "CSV y file I/O",
      },
      {
        label: "Python for Everybody (py4e) — files & data",
        url: "https://www.py4e.com/",
        note: "Lectura de archivos y datos; reforzar stdlib antes de pandas",
      },
    ],
  },
}
