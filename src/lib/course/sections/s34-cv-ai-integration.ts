/**
 * S34 — Métricas, desbalance, calibración y umbrales
 *
 * The filename and the exported id ("cv-ai-integration") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section34: CourseSection = {
  id: "cv-ai-integration",
  index: 34,
  title: "Métricas, desbalance, calibración y umbrales",
  shortTitle: "Métricas y umbrales",
  tagline:
    "Del score del baseline a una cola de revisión humana: métricas que no engañan, un umbral versionado y permiso para abstenerse, sin acusar de fraude a nadie",
  estimatedHours: 9,
  level: "Integración avanzada",
  phase: 2,
  icon: "Gauge",
  accentColor: "bg-gradient-to-br from-fuchsia-500 to-purple-900",
  jobRelevance:
    "En un equipo que investiga relaciones entre clientes (fintech, cumplimiento normativo o riesgo de crédito en LatAm), tu baseline ya produce scores de prioridad. El paso que falta es convertirlos en una cola que las personas del equipo puedan atender. Aquí aprendes a medir bajo desbalance, es decir, cuando una clase es muy minoritaria. También aprendes a **calibrar** (que un 0.7 signifique cerca de 70 % de positivos) y a elegir umbrales según el costo de cada error y la capacidad del equipo. Entregas una cola medida, no etiquetas de fraude: que dos registros coincidan no prueba parentesco ni fraude.",
  learningOutcomes: [
    {
      text: "Calcular la matriz de confusión completa (TP/FP/FN/TN), precision, recall, F1 y average precision, que resume la calidad de un ranking sin fijar un corte",
    },
    {
      text: "Medir precision@k y recall@k (las mismas métricas sobre los k primeros casos de la cola) y detectar sobrecarga frente a la capacidad diaria de analistas",
    },
    {
      text: "Reequilibrar clases con pesos o repitiendo ejemplos solo dentro del fold de train, y comprobar que ningún caso de test quedó en train",
    },
    {
      text: "Reportar la prevalencia (*base rate*, la proporción de positivos) junto a precision y recall, y rechazar la accuracy como única métrica bajo desbalance",
    },
    {
      text: "Calcular el Brier, el error cuadrático medio de las probabilidades, y comparar en un tramo de scores la probabilidad media con la frecuencia observada",
    },
    {
      text: "Ajustar un calibrador afín (una recta recortada entre 0 y 1) en casos apartados y medirlo en otros, nunca en los mismos",
    },
    {
      text: "Elegir el umbral de menor costo entre los que caben en la capacidad de revisión y guardarlo con versión (`thr-v1`) y con los costos que lo justifican",
    },
    {
      text: "Implementar una banda de abstención con tres salidas (skip, abstain, review) que no fuerza una etiqueta 0/1 en la zona gris",
    },
  ],
  theory: [
    {
            heading: "Un score no es una decisión",
      paragraphs: [
        "Al final de S33 cada caso tiene un número. Ese número no dice a quién revisar: para eso hace falta un corte. Elegir dónde cortar es una decisión de negocio, porque un error de un lado cuesta más que uno del otro. Esta sección convierte el número en una cola que un equipo humano puede atender.",
        "El primer paso es dejar de mirar solo la **accuracy**, la fracción de aciertos sobre el total. Con cinco casos y dos que importan, ese promedio esconde lo que necesitas saber. **Precision** dice cuántos de los que marcaste valían la pena, y **recall**, cuántos de los que valían la pena marcaste. Subir una casi siempre baja la otra, y cuál priorizas depende de qué error duele más.",
        "Hay una propiedad distinta del score que suele confundirse con acierto. Un modelo está **calibrado** cuando, de los casos a los que asignó 0.7, aproximadamente el 70% resulta positivo. Un modelo puede ordenar perfectamente y estar pésimamente calibrado: sirve para priorizar, pero no para decir «hay un 70% de probabilidad». En cuanto alguien lea ese número como probabilidad, la diferencia importa.",
        "Recién entonces se elige el umbral, y se elige con dos restricciones reales: cuánto cuesta cada tipo de error y cuántos casos por día puede revisar el equipo. Si el corte produce el doble de casos de los que caben en la jornada, la cola crece hasta que alguien empieza a cerrar casos sin mirarlos.",
        "La pregunta que gobierna la sección tiene dos partes: **¿dónde corto, y quién sufre el error de cada lado?** El límite de siempre sigue en pie: priorizar una cola de revisión no es determinar fraude ni parentesco. Por eso hay una banda intermedia en la que el sistema se **abstiene**, es decir, no decide y deja el caso a una persona.",
      ],
      callout: {
        type: "info",
        title: "Qué entregas al cerrar la sección",
        content:
          "Esta sección cierra CP-N3-B, el proyecto integrador «Mesa de trabajo de investigación de relaciones» que empezó en S31. Al final del You Do tendrás un reporte con la matriz de confusión, precision@k, Brier (el error de las probabilidades), un umbral versionado y la banda de abstención. Que dos registros sean la misma persona no prueba parentesco ni fraude, y aquí no hay datos personales reales.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia. Orden de los subtemas, hilo del caso y códigos de política.",
        "**Orden de los subtemas.** T1 mide confusión y calidad del ranking. T2 enfrenta el desbalance y la prevalencia. T3 introduce Brier y la calibración sobre un **holdout**, un conjunto de casos apartado que el modelo base no vio. T4 cierra con el umbral por costo y capacidad, y la banda de abstención.",
        "**Hilo del caso.** El escenario es uno solo, `CASO-LIM-034`, y el You Do cierra sobre su tablero de cinco scores con sus etiquetas. Los demos usan conjuntos diminutos hechos a medida de la métrica que enseñan: dos casos para la matriz de confusión, cuatro puntos para el umbral, cuatro para Brier. Cada juego está dimensionado para que calcules la métrica **a mano**. Por eso las cifras no se comparan entre subtemas, y el umbral del You Do sale de su propia búsqueda.",
        "**Códigos de política del workbench** (no son de Python). `REJECT_*` significa que la evidencia está completa pero rompe la política: publicar solo accuracy, remuestrear globalmente, un umbral sin versionar o forzar una etiqueta dentro de la banda de abstención. `REQUEST_*` significa que falta un dato necesario para decidir. El asterisco reemplaza el nombre de cada caso, y cada subtema presenta los suyos.",
      ],
    },
    {
      heading: "Matriz de confusión, precision, recall y F1",
      figure: {
        id: "S34-confusion-cost",
        caption:
          "Bajar el umbral atrapa más positivos y llena la cola; subirlo la vacía y deja pasar casos. No hay opción sin coste.",
        alt:
          "Dos matrices de confusión sobre 100 casos, 10 de ellos positivos. Con el umbral bajo: 9 positivos atrapados, 1 perdido y 30 falsas alarmas. Con el umbral alto: 5 atrapados, 5 perdidos y 4 falsas alarmas.",
      },
      subtopicId: "S34-T1-A",
      paragraphs: [
        "Con **desbalance**, es decir, cuando una clase es mucho más rara que la otra, la accuracy engaña. Si casi nadie necesita revisión, predecir siempre «no revisar» luce genial en el dashboard y no prioriza a nadie. **Precision** responde: de lo que mandas a cola, ¿cuánto era realmente positivo? **Recall** responde: de los positivos reales, ¿cuántos atrapaste?",
        "**F1** es la media armónica de ambos: castiga cuando uno de los dos se desploma. Si perder un caso que merecía revisión cuesta más que revisar uno de más, F1 se generaliza a **Fβ** (F-beta) con β mayor que 1, que da más peso al recall. En el workbench usamos F1 y dejamos la diferencia de costos al umbral de T4.",
        "Operación concreta: a partir de `y` (verdad) y `pred` (decisión binaria) cuentas la **matriz de confusión**, que tiene cuatro celdas. **TP** son los positivos que mandaste a cola y **FP**, los negativos que mandaste por error. **FN** son los positivos que dejaste pasar y **TN**, los negativos que dejaste fuera con razón. Luego `P = TP/(TP+FP)`, `R = TP/(TP+FN)` y `F1 = 2·P·R/(P+R)`; si un denominador es cero, el lab devuelve 0.",
        "**Average precision (AP)** resume el ranking sin fijar un umbral: ordenas por score descendente y promedias la precision en cada positivo recuperado. Es la forma habitual de resumir en un número la curva precision-recall (PR), la que dibuja ambas métricas en cada corte. Si dos casos empatan en score, esta versión corta los cuenta en el orden de llegada, así que un empate puede mover el AP.",
        "Mini-caso `CASO-LIM-034`: con `y=[1,0]` y `pred=[1,1]` obtienes TP=1, FP=1, FN=0, TN=0. De ahí salen P=0.5, R=1.0 y F1≈0.667: atrapaste el positivo, pero la mitad de la cola era ruido.",
        "El final del código muestra la trampa de la accuracy sobre veinte casos con un solo positivo. La regla que nunca manda a nadie a revisión acierta 0.95 y su recall es 0. Por eso, si un reporte solo publica accuracy, la política responde `REJECT_ACCURACY_ONLY`; si faltan los conteos de la matriz, responde `REQUEST_CONFUSION`.",
      ],
      code: {
        language: "python",
        title: "confusion.py",
        code: `def confusion_counts(y, pred):
    tp = sum(a == 1 and b == 1 for a, b in zip(y, pred))
    fp = sum(a == 0 and b == 1 for a, b in zip(y, pred))
    fn = sum(a == 1 and b == 0 for a, b in zip(y, pred))
    tn = sum(a == 0 and b == 0 for a, b in zip(y, pred))
    return tp, fp, fn, tn

def precision_recall_f1(tp, fp, fn):
    p = tp / (tp + fp) if (tp + fp) else 0.0
    r = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = 2 * p * r / (p + r) if (p + r) else 0.0
    return p, r, f1

def average_precision(scores, labels):
    order = sorted(zip(scores, labels), key=lambda t: -t[0])
    hit, precs = 0, []
    for i, (_, y) in enumerate(order, 1):
        if y == 1:
            hit += 1
            precs.append(hit / i)
    return sum(precs) / len(precs) if precs else 0.0

tp, fp, fn, tn = confusion_counts([1, 0], [1, 1])
p, r, f1 = precision_recall_f1(tp, fp, fn)
ap = average_precision([0.9, 0.6, 0.4, 0.1], [1, 0, 1, 0])
print("tp_fp_fn_tn", (tp, fp, fn, tn))
print("p_r_f1", (round(p, 3), round(r, 3), round(f1, 3)))
print("ap", round(ap, 3))

# Error: publicar solo la accuracy de una regla que nunca manda a revisión
y = [1] + [0] * 19
nunca = [0] * 20
accuracy = sum(a == b for a, b in zip(y, nunca)) / len(y)
print("error: accuracy", accuracy)
# Corrección: la matriz completa muestra el positivo perdido
tp, fp, fn, tn = confusion_counts(y, nunca)
print("correccion:", (tp, fp, fn, tn), "recall", precision_recall_f1(tp, fp, fn)[1])`,
        output: `tp_fp_fn_tn (1, 1, 0, 0)
p_r_f1 (0.5, 1.0, 0.667)
ap 0.833
error: accuracy 0.95
correccion: (0, 0, 1, 19) recall 0.0`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Implementa la matriz completa, P/R/F1 y el AP del ranking antes de publicar accuracy. Un reporte que solo trae accuracy recibe REJECT_ACCURACY_ONLY; uno sin conteos, REQUEST_CONFUSION.",
      },
    },
    {
      heading: "ROC-AUC: qué mide y qué deja fuera",
      paragraphs: [
        "La precision y el recall que acabas de calcular dependen de un corte. La curva **ROC** (*receiver operating characteristic*) es el dibujo de todos los cortes posibles. En cada uno enfrenta el **recall** con la **tasa de falsos positivos**, la fracción `FP/(FP+TN)` de negativos que entrarían por error.",
        "**ROC-AUC** es el área bajo esa curva (*area under the curve*), un número entre 0 y 1. Mide qué tan bien ordena el score las dos clases, sin elegir todavía un corte. También puede leerse así: tomas un positivo y un negativo; ROC-AUC es la fracción de pares en que el positivo recibe mayor score. Un empate cuenta como medio acierto.",
        "Ejemplo resuelto: los positivos tienen scores `0.9` y `0.7`; los negativos, `0.8` y `0.1`. Las cuatro comparaciones valen `1, 1, 0, 1`: tres aciertos de cuatro, por lo que ROC-AUC es `0.75`. Si el segundo positivo empata en `0.8` con un negativo, ese par vale `0.5` y el total sube a `0.875`.",
        "Un buen orden no garantiza una cola limpia. Con `TP=2`, `FP=10` y `TN=990`, la tasa de falsos positivos es apenas `0.01`, pero la precision es `2/12 = 0.167`: diez de cada doce casos de la cola son ruido.",
        "Antes de ejecutar el código, escribe las cuatro comparaciones y predice ambas medidas. Luego cambia el segundo score positivo de `0.7` a `0.85`: lo correcto es obtener cuatro `1.0` y ROC-AUC `1.0`. Eso prueba un orden perfecto solo para esos cuatro casos; no prueba calibración ni una cola útil en datos nuevos.",
      ],
      code: {
        language: "python",
        title: "roc_auc_paso_a_paso.py",
        code: `positive_scores = [0.9, 0.7]
negative_scores = [0.8, 0.1]

def comparar(positivos, negativos):
    """1 si el positivo supera al negativo, 0.5 si empatan, 0 si queda debajo."""
    return [
        1.0 if p > n else 0.5 if p == n else 0.0
        for p in positivos
        for n in negativos
    ]

comparisons = comparar(positive_scores, negative_scores)
roc_auc = sum(comparisons) / len(comparisons)

print("comparisons", comparisons)
print("roc_auc", roc_auc)

empate = comparar([0.9, 0.8], negative_scores)
print("con_empate", empate, sum(empate) / len(empate))

tp, fp, tn = 2, 10, 990
false_positive_rate = fp / (fp + tn)
precision = tp / (tp + fp)
print("false_positive_rate", round(false_positive_rate, 3))
print("precision", round(precision, 3))`,
        output: `comparisons [1.0, 1.0, 0.0, 1.0]
roc_auc 0.75
con_empate [1.0, 1.0, 0.5, 1.0] 0.875
false_positive_rate 0.01
precision 0.167`,
      },
      callout: {
        type: "info",
        title: "Dos preguntas distintas",
        content:
          "ROC-AUC pregunta si el score ordena positivos por encima de negativos a través de todos los cortes. Precision, recall y average precision (la familia PR, de *precision-recall*) preguntan cuántos positivos hay en la cola y cuántos atrapaste. Para decidir una cola humana necesitas la segunda pregunta, además de capacidad y costo.",
      },
    },
    {
      heading: "Precision@k, recall@k y carga de revisión",
      subtopicId: "S34-T1-B",
      paragraphs: [
        "En un workbench de investigación de relaciones no revisas todo el universo: miras los **k primeros** del ranking, porque el equipo de analistas tiene un tope diario. **precision@k** es la fracción de positivos en ese top-k (calidad del recorte). **recall@k** es la fracción de *todos* los positivos reales capturados en ese top-k (cobertura).",
        "Para medirlos necesitas labels ya ordenados por score descendente, un entero `k` y el total de positivos `n_pos`; sin él, recall@k no tiene denominador. Si dos casos empatan justo en el corte, fija un segundo criterio, como el id, para que la cola no cambie entre corridas.",
        "La **carga** (`load`) es cuántos casos entran a la cola y la **capacidad** (`capacity`), cuántos puede revisar el equipo ese día. Cuando `load > capacity` hay sobrecarga, que el código llama `overload`, y la política responde `REJECT_QUEUE_OVERLOAD`. Si falta la capacidad en el reporte, el workbench pide `REQUEST_CAPACITY` en vez de inventar un valor por defecto.",
        "Con el top-3 sintético `[1,0,1]` obtienes precision@3 ≈ 0.667 y, si `n_pos=2`, recall@3 = 1.0: atrapaste todos los positivos del set, pero un tercio del top era ruido. La segunda parte del código muestra el error de elegir `k` mirando solo el recall. Con `k=8` atrapas los cuatro positivos del día, pero el equipo revisa cinco casos; con `k=5` el recall baja a 0.75 y la cola se puede atender.",
      ],
      code: {
        language: "python",
        title: "topk.py",
        code: `def precision_at_k(labels, k):
    return sum(labels[:k]) / k

def recall_at_k(labels, k, n_pos):
    return sum(labels[:k]) / n_pos if n_pos else 0.0

def queue_overload(load, capacity):
    return load > capacity

labels = [1, 0, 1]
print("precision_at_k", round(precision_at_k(labels, 3), 3))
print("recall_at_k", round(recall_at_k(labels, 3, n_pos=2), 3))

# Ranking de un día: 12 casos ordenados por score; 1 = necesitaba revisión
dia = [1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0]
n_pos, capacity = sum(dia), 5

# Error: subir k hasta atrapar todos los positivos, sin mirar la capacidad
k = 8
print("error: k", k, "recall", recall_at_k(dia, k, n_pos), "overload", queue_overload(k, capacity))
# Corrección: k no pasa de la capacidad y el reporte dice cuánto recall queda
k = min(k, capacity)
print("correccion: k", k, "recall", recall_at_k(dia, k, n_pos), "overload", queue_overload(k, capacity))`,
        output: `precision_at_k 0.667
recall_at_k 1.0
error: k 8 recall 1.0 overload True
correccion: k 5 recall 0.75 overload False`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Reporta precision@k y recall@k junto a la capacidad. Si load > capacity, REJECT_QUEUE_OVERLOAD; sin capacidad, REQUEST_CAPACITY.",
      },
    },
    {
      heading: "Resampling: reequilibrar sin tocar el test",
      paragraphs: [
        "El **resampling** convierte el conjunto de train en una versión distinta para que la clase minoritaria no quede casi invisible. También se le llama remuestreo. Existe porque un modelo puede acertar muchas veces si favorece siempre a la clase numerosa. Repetir ejemplos de la minoría se llama **oversampling**; retirar ejemplos de la mayoría se llama **undersampling**.",
        "Ejemplo resuelto: train contiene nueve `0` y un `1`. El código repite dos veces el único `1`, así que la nueva versión conserva nueve `0` y pasa de uno a tres `1`. Test son los tres últimos casos, con etiquetas `0, 0, 1`: sirve para medir el resultado sobre casos que el remuestreo no modificó.",
        "El bloque empieza con el orden equivocado: repite los positivos y separa después. Las copias caen a los dos lados, así que `c09` y `c12` están en train y en test. Además, los tres casos de test pasan a ser positivos, y ese test ya no se parece a los datos reales.",
        "Antes de ejecutar, cuenta ambas clases y predice las líneas de la corrección. Lo correcto es leer `train_before 9 1`, `train_after 9 3` y `comparten []`. Esa lista vacía es la comprobación de que el cambio quedó dentro de train.",
        "Ahora cambia `minority * 2` por `minority * 8` y vuelve a ejecutar. La comprobación correcta es `train_after 9 9`, mientras test sigue con un positivo de tres. Si también cambia test, no has aplicado resampling dentro del fold: has contaminado la medición.",
      ],
      code: {
        language: "python",
        title: "resampling_paso_a_paso.py",
        code: `# 13 casos: c09 y c12 son los positivos; los tres últimos van a test
casos = [(f"c{i:02d}", 1 if i in (9, 12) else 0) for i in range(13)]

def separar(rows):
    return rows[:-3], rows[-3:]

def positivos(rows):
    return [row for row in rows if row[1] == 1]

def comparten(train, test):
    """Ids que aparecen en train y también en test."""
    return sorted({case for case, _ in train} & {case for case, _ in test})

# Error: repetir los positivos y separar después
train, test = separar(casos + positivos(casos) * 2)
print("error: comparten", comparten(train, test), "positivos_en_test", len(positivos(test)))

# Corrección: separar primero y repetir solo dentro de train
train, test = separar(casos)
minority = positivos(train)
rebalanced_train = train + minority * 2
print("train_before", len(train) - len(minority), len(minority))
print("train_after", len(train) - len(minority), len(positivos(rebalanced_train)))
print("correccion: comparten", comparten(rebalanced_train, test), "positivos_en_test", len(positivos(test)))`,
        output: `error: comparten ['c09', 'c12'] positivos_en_test 3
train_before 9 1
train_after 9 3
correccion: comparten [] positivos_en_test 1`,
      },
      callout: {
        type: "warning",
        title: "El límite que no se cruza",
        content:
          "Primero separas train y test; después aplicas resampling solo a train. Si repites o retiras ejemplos antes de separar, la medición deja de representar datos intactos.",
      },
    },
    {
      heading: "Pesos de clase y resampling dentro de CV",
      subtopicId: "S34-T2-A",
      paragraphs: [
        "Cuando hay nueve negativos por cada positivo, el entrenamiento puede aprender a ignorar la minoría. Ajustar un modelo es reducir su **pérdida** (*loss*), el número que suma los errores, y equivocarse en los pocos positivos casi no la mueve. Los **pesos de clase** (*class weights*) hacen que cada error en la minoría cuente más. Con la razón `n0/n1`, el mapa es `{0: 1, 1: 9}`: un positivo pesa como nueve negativos.",
        "Los pesos no copian ni borran casos; el resampling del bloque anterior sí. Ambos reequilibran la señal, pero solo si viven **dentro del fold de train**. La **validación cruzada** (CV, *cross-validation*) de S33 rota qué parte de los datos hace de test. Si remuestreas todo el dataset *antes* de repartir, copias de un mismo caso caen en train y en test, y la métrica sale más alta que en producción.",
        "Un plan que evita esa fuga se llama aquí **CV-safe** (seguro para validación cruzada). El código arma un fold de cada forma. Con `resample_global=True`, el caso 4 queda en train y en test, y `test_untouched` da `False`. Con `resample_global=False`, primero separa, después repite solo en train, y no hay ningún caso compartido.",
        "Política del workbench: remuestrear todo el dataset recibe `REJECT_LEAKY_RESAMPLE`. Si falta `n1`, el conteo de la minoría, responde `REQUEST_WEIGHTS`, porque sin él no hay razón que calcular.",
        "Hay un paso previo que el desbalance vuelve obligatorio: **cómo se reparten las clases entre folds**. Un corte cualquiera puede dejar un fold con dos positivos y otro con ninguno, y una métrica calculada sobre cero positivos no significa nada. Un **split estratificado** (*stratified split*, y su versión por folds **StratifiedKFold**) reparte manteniendo en cada fold, tanto como permiten los conteos, la proporción de clases del conjunto completo.",
        "La estratificación decide qué entra en cada caja; los pesos y el resampling actúan después y solo en la caja de train. Con clases muy raras, revisa además el conteo absoluto. La última línea del código lo muestra: dos positivos no alcanzan para cinco folds, así que tres folds quedan sin ninguno, y la estratificación no puede arreglarlo.",
      ],
      code: {
        language: "python",
        title: "weights.py",
        code: `def weight_ratio(n0, n1):
    return n0 / n1

def oversample(rows, y, copies=2):
    """Repite las filas de la minoría y deja las demás como están."""
    return rows + [r for r in rows if y[r] == 1] * copies

def fold_plan(y, resample_global, n_folds=5, fold=4):
    """Arma un fold y comprueba si algún caso quedó en train y en test."""
    rows = list(range(len(y)))
    if resample_global:
        rows = oversample(rows, y)
    test = rows[fold::n_folds]
    train = [r for i, r in enumerate(rows) if i % n_folds != fold]
    if not resample_global:
        train = oversample(train, y)
    shared = sorted(set(train) & set(test))
    return {"test_untouched": not shared, "shared": shared}

# 20 casos: 18 negativos y dos positivos, el 4 y el 13
y = [1 if i in (4, 13) else 0 for i in range(20)]
n1 = sum(y)
n0 = len(y) - n1
print("weight_ratio", weight_ratio(n0, n1))

# Error: remuestrear todo el dataset y separar después
print("error:", fold_plan(y, resample_global=True))
# Corrección: separar primero y remuestrear solo train
print("correccion:", fold_plan(y, resample_global=False))

print("positivos_por_fold", [sum(y[fold::5]) for fold in range(5)])`,
        output: `weight_ratio 9.0
error: {'test_untouched': False, 'shared': [4]}
correccion: {'test_untouched': True, 'shared': []}
positivos_por_fold [0, 0, 0, 1, 1]`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Aplica pesos o resampling solo en el train del fold; dibuja train y test antes de reequilibrar. Resampling global recibe REJECT_LEAKY_RESAMPLE; sin n1, REQUEST_WEIGHTS.",
      },
    },
    {
      heading: "Prevalencia y métricas engañosas",
      subtopicId: "S34-T2-B",
      paragraphs: [
        "La **prevalencia** (*base rate*, tasa base) es la fracción de positivos en la población que miras. La **especificidad** es la fracción de negativos que el modelo deja fuera con razón, `TN/(TN+FP)`. Si la prevalencia cae y la especificidad no cambia, la precision empeora, porque hay más negativos de los que sacar falsas alarmas. En el código, el mismo modelo pasa de 0.471 a 0.14 cuando la prevalencia baja de 0.10 a 0.02.",
        "Por eso el workbench exige reportar la prevalencia **junto** a P/R. Comparar la precision de dos trimestres sin ella lleva a culpar al modelo por un cambio de la población. Si falta la prevalencia en el reporte, la política responde `REQUEST_BASE_RATE`.",
        "Un clasificador **all-negative** (siempre «no revisar») luce genial en accuracy cuando la clase positiva es rara. Con 25 positivos de 1000, la prevalencia es 0.025 y ese clasificador acierta 0.975. Un modelo útil que atrapa 20 de los 25 y manda 25 falsas alarmas acierta 0.97: elegir por accuracy te haría quedarte con el que no prioriza a nadie.",
        "El reporte lleva por eso un campo `accuracy_enough`, que dice si la accuracy basta por sí sola. La regla del lab es: vale `True` solo si predecir siempre la clase más frecuente acierta como mucho 0.6. Ese 0.6 es política del ejercicio, no un estándar. Marcarlo `True` con prevalencia baja recibe `REJECT_PREVALENCE_BLIND`.",
        "Cuando presentes resultados a compliance o a producto, di la prevalencia antes que la precision. Quien escucha necesita ese dato para saber si 0.14 es malo o es siete veces mejor que elegir casos al azar, que con prevalencia 0.02 daría precision 0.02.",
      ],
      code: {
        language: "python",
        title: "prevalence.py",
        code: `def prevalence(pos, n):
    return pos / n

def accuracy_enough(prev):
    """Regla del lab: basta si la clase más frecuente no pasa de 0.6."""
    return max(prev, 1 - prev) <= 0.6

def precision_for(prev, recall, specificity):
    tp = prev * recall
    fp = (1 - prev) * (1 - specificity)
    return tp / (tp + fp)

prev = prevalence(25, 1000)
print("prevalence", prev)
print("all_neg_acc", round(1 - prev, 3))
print("accuracy_enough", accuracy_enough(prev), "con_0.5", accuracy_enough(0.5))

# Error: elegir por accuracy; el modelo útil «pierde» contra no revisar a nadie
tp, fp, fn, tn = 20, 25, 5, 950
print("error: accuracy modelo", (tp + tn) / 1000, "all_neg", 975 / 1000)
# Corrección: con el recall al lado se ve quién prioriza
print("correccion: recall modelo", tp / (tp + fn), "all_neg", 0 / 25)

# El mismo modelo (recall 0.8, especificidad 0.9) en dos trimestres
for quarter, base_rate in (("Q1", 0.10), ("Q2", 0.02)):
    print(quarter, "prevalence", base_rate, "precision", round(precision_for(base_rate, 0.8, 0.9), 3))`,
        output: `prevalence 0.025
all_neg_acc 0.975
accuracy_enough False con_0.5 True
error: accuracy modelo 0.97 all_neg 0.975
correccion: recall modelo 0.8 all_neg 0.0
Q1 prevalence 0.1 precision 0.471
Q2 prevalence 0.02 precision 0.14`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Publica la prevalencia junto a P/R. Si accuracy_enough=True con prevalencia baja, REJECT_PREVALENCE_BLIND; sin prevalencia, REQUEST_BASE_RATE.",
      },
    },
    {
      heading: "Curvas de reliability y Brier",
      subtopicId: "S34-T3-A",
      paragraphs: [
        "Un score de 0.8 no «es» 80 % de culpa ni de parentesco: es una señal de **priorización** para la cola. Si quieres leerlo como probabilidad («de cada 10 casos con ~0.8, ¿cuántos resultaron positivos?»), necesitas calibración. El **Brier** promedia `(p − y)²` sobre el conjunto, así que mide el error de las probabilidades: más bajo es mejor entre modelos evaluados con los mismos casos.",
        "La curva de **reliability** (fiabilidad) agrupa los scores en tramos, llamados **bins**, y compara en cada uno la media de `p` con la frecuencia observada de `y=1`. Si mean_p=0.8 y freq=0.5, el modelo se sobreconfía en ese tramo. El último bin incluye el 1.0, porque el calibrador de T3-B puede devolver exactamente ese valor y ningún caso debe quedar fuera.",
        "El Brier mezcla dos cosas: si las probabilidades están calibradas y si además **discriminan**, es decir, separan positivos de negativos. Por eso no basta para decir «calibrado». En el código, el modelo tiene mejor Brier (0.175) que decir siempre 0.25 (0.1875), pero su bin alto está desalineado y el de la constante no. La constante está calibrada y no sirve para ordenar la cola.",
        "Un solo acierto (`p=1, y=1`, Brier 0) tampoco demuestra nada: calculas el Brier **medio** del set y al menos un bin. Los bins de este lab tienen dos o cuatro casos para que hagas la cuenta a mano. En un reporte real cada bin necesita muchos más, y se mide sobre datos que no se usaron para ajustar el calibrador (T3-B).",
        "`CASO-LIM-034` (mini-set de calibración): scores `[0.1,0.2,0.8,0.9]` y labels `[0,0,0,1]` dan Brier medio 0.175. El bin de 0.7 a 1.0 da mean_p=0.85 y freq=0.5, así que no está calibrado. La política responde `REJECT_UNCALIBRATED` si el reporte usa ese score como probabilidad; si falta el Brier, `REQUEST_BRIER`.",
      ],
      code: {
        language: "python",
        title: "brier.py",
        code: `def brier_mean(ps, ys):
    return sum((p - y) ** 2 for p, y in zip(ps, ys)) / len(ps)

def reliability_bin(ps, ys, lo, hi):
    """Media de p y frecuencia de y=1 en el bin; el último incluye p=1.0."""
    pair = [(p, y) for p, y in zip(ps, ys) if lo <= p < hi or p == hi == 1.0]
    if not pair:
        return None
    mean_p = sum(p for p, _ in pair) / len(pair)
    freq = sum(y for _, y in pair) / len(pair)
    return mean_p, freq

def calibrated(ps, ys, lo, hi):
    mean_p, freq = reliability_bin(ps, ys, lo, hi)
    return abs(mean_p - freq) <= 0.1

ps = [0.1, 0.2, 0.8, 0.9]
ys = [0, 0, 0, 1]
mean_p, freq = reliability_bin(ps, ys, 0.7, 1.0)
print("brier", round(brier_mean(ps, ys), 3))
print("mean_p", round(mean_p, 2), "freq", freq)

constante = [0.25] * 4  # dice siempre la prevalencia
# Error: llamar calibrado al modelo de menor Brier
print("error: brier modelo", round(brier_mean(ps, ys), 4), "constante", brier_mean(constante, ys))
# Corrección: comparar mean_p con freq en el bin de cada uno
print("correccion: calibrated modelo", calibrated(ps, ys, 0.7, 1.0),
      "constante", calibrated(constante, ys, 0.2, 0.3))`,
        output: `brier 0.175
mean_p 0.85 freq 0.5
error: brier modelo 0.175 constante 0.1875
correccion: calibrated modelo False constante True`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Calcula el Brier medio y al menos un bin (mean_p vs. freq). Un bin desalineado recibe REJECT_UNCALIBRATED; si falta el Brier, REQUEST_BRIER.",
      },
    },
    {
      heading: "Calibradores y evaluación fuera de muestra",
      subtopicId: "S34-T3-B",
      paragraphs: [
        "Un **calibrador** es una función que corrige el score crudo para que se parezca a la frecuencia observada. **Platt scaling** ajusta una **sigmoide**, `p = 1/(1+exp(A·s+B))`: una curva monótona que nunca toca 0 ni 1. **Isotonic regression** ajusta una escalera que solo sube y no asume ninguna forma; por eso necesita más datos. En scikit-learn ambos se usan con `CalibratedClassifierCV`.",
        "Aquí usamos algo más simple, un **mapa afín recortado**: la recta `a·raw + b`, aplastada contra 0 y 1 cuando los cruza. No es Platt, porque produce una recta y no una sigmoide, y conviene no confundirlos al leer un paper o una librería. El código la ajusta por mínimos cuadrados: busca los `a` y `b` que dejan la recta más cerca de las etiquetas.",
        "Lo que sí comparten es la disciplina. Los coeficientes se ajustan en un **holdout** con nombre (`holdout_v1`), casos que el modelo base no vio, y el Brier se mide en otros casos distintos. El modelo base ya memorizó parte de su train, así que ahí sus scores parecen más confiables de lo que son.",
        "El código compara ambas formas. Ajustar en train da un Brier de 0.143 medido ahí mismo, pero 0.277 en casos nuevos, peor que el 0.242 del score sin calibrar. Ajustar en `holdout_v1` da 0.237 en esos mismos casos nuevos. Medir donde ajustaste esconde el daño.",
        "Recortar a `[0,1]` (*clip*) solo arregla el rango y **no** es calibración por sí solo, porque no aprende la relación entre score y frecuencia. El contrato del workbench exige un set cuyo nombre empiece por `holdout` y la misma longitud en `raw` y `cal`. Con `calibrator_set=train_in_sample` (ajustado dentro de train) la política responde `REJECT_IN_SAMPLE_CAL`; sin el nombre del set, `REQUEST_CAL_SET`.",
        "`CASO-LIM-034`: raw `[1.5, -0.2, 0.4]` con `a=0.8` y `b=0.1` da `[1.0, 0.0, 0.42]`. En el portafolio documenta dos cosas: *dónde se ajustó el calibrador* y *dónde se midió el Brier*. El umbral de T4 se elige sobre estos scores, así que un calibrador ajustado en train le pasaría su exceso de confianza.",
      ],
      code: {
        language: "python",
        title: "calibrator.py",
        code: `def fit_affine(xs, ys):
    """Mínimos cuadrados: la recta a·x + b que menos se aleja de las etiquetas."""
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    a = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return a, my - a * mx

def calibrate_affine(raw, a, b):
    """Recta recortada a [0, 1]. No es Platt, que ajusta una sigmoide."""
    return [min(1.0, max(0.0, a * x + b)) for x in raw]

def brier_mean(ps, ys):
    return sum((p - y) ** 2 for p, y in zip(ps, ys)) / len(ps)

def casos(positivos):
    """Diez casos por cada score crudo (0.25, 0.5, 0.75), con esos positivos."""
    xs = [score for score in (0.25, 0.5, 0.75) for _ in range(10)]
    ys = [1 if i < pos else 0 for pos in positivos for i in range(10)]
    return xs, ys

train = casos((1, 5, 9))       # el modelo base ya vio estos casos
holdout_v1 = casos((3, 5, 7))  # apartados: aquí se ajusta el calibrador
nuevos = casos((4, 5, 7))      # otros distintos: aquí se mide

def medir(datos, a, b):
    xs, ys = datos
    return round(brier_mean(calibrate_affine(xs, a, b), ys), 3)

print("sin_calibrar brier_nuevos", medir(nuevos, 1, 0))
# Error: ajustar en train y medir ahí mismo
a, b = fit_affine(*train)
print("error: a", round(a, 2), "b", round(b, 2), "brier_train", medir(train, a, b), "brier_nuevos", medir(nuevos, a, b))
# Corrección: ajustar en holdout_v1 y medir en casos nuevos
a, b = fit_affine(*holdout_v1)
print("correccion: a", round(a, 2), "b", round(b, 2), "brier_nuevos", medir(nuevos, a, b))
print("cal", [round(p, 2) for p in calibrate_affine([1.5, -0.2, 0.4], a, b)])`,
        output: `sin_calibrar brier_nuevos 0.242
error: a 1.6 b -0.3 brier_train 0.143 brier_nuevos 0.277
correccion: a 0.8 b 0.1 brier_nuevos 0.237
cal [1.0, 0.0, 0.42]`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Ajusta el mapa afín solo en un holdout versionado y mide el Brier fuera de ese set. Ajuste en train, REJECT_IN_SAMPLE_CAL; sin nombre de set, REQUEST_CAL_SET. Recortar a [0,1] no calibra.",
      },
    },
    {
      heading: "Umbral por costo y capacidad de revisión",
      subtopicId: "S34-T4-A",
      paragraphs: [
        "Con scores ya calibrados en holdout (T3-B), el **umbral** (`thr` en el código, de *threshold*) es una **decisión de producto**, no el 0.5 por defecto de la librería. Se elige por **costo**, `fp·c_fp + fn·c_fn`, donde `c_fp` es lo que cuesta revisar un caso de más y `c_fn`, perder uno que importaba. La segunda restricción es la **capacidad**: cuántos casos puede revisar el equipo hoy.",
        "El procedimiento prueba como candidato cada valor de score. Predices `s >= thr`, descartas los que dejan `n_review > capacity`, calculas el costo y te quedas con el menor. Si dos candidatos empatan, este código conserva el más bajo, que manda más casos a cola. Si ninguno cabe en la capacidad, `choose_thr` devuelve `None`: no hay corte posible y toca hablar de capacidad.",
        "Demo de cuatro puntos `CASO-LIM-034`: scores `[0.1,0.55,0.6,0.9]`, labels `[0,0,1,1]`, `c_fp=2`, `c_fn=10` y capacidad 2. El 0.5 por defecto manda tres casos a un equipo que revisa dos y cuesta 2. La búsqueda encuentra 0.6, que manda dos y cuesta 0.",
        "El óptimo se mueve con los supuestos, y las tres últimas líneas lo muestran con otras etiquetas. Con capacidad 4 y `c_fn=10` gana 0.55, porque perder un caso es caro. Si `c_fn` baja a 1, o si la capacidad cae a 2, el umbral sube a 0.9.",
        "Por eso el umbral se **versiona**: `thr-v1`, `thr-v2` y así (`thr-vN` en general). Guardas juntos el corte, los costos y la capacidad que lo produjeron, para auditar la decisión y volver atrás si cambia el equipo. Un umbral fijo sin versión recibe `REJECT_FIXED_THR`; si falta el costo, la política pide `REQUEST_COST_MATRIX`.",
        "Hay una precaución más. El costo que ves en los casos con que elegiste el umbral es optimista, porque lo buscaste justo ahí. En un reporte real eliges en un set de validación y mides el costo final en otro.",
      ],
      code: {
        language: "python",
        title: "threshold.py",
        code: `def evaluar(scores, labels, thr, c_fp, c_fn):
    pred = [1 if s >= thr else 0 for s in scores]
    fp = sum(p == 1 and y == 0 for p, y in zip(pred, labels))
    fn = sum(p == 0 and y == 1 for p, y in zip(pred, labels))
    return sum(pred), fp * c_fp + fn * c_fn

def choose_thr(scores, labels, c_fp, c_fn, capacity):
    best_thr, best_cost = None, float("inf")
    for thr in sorted(set(scores)):
        n_review, cost = evaluar(scores, labels, thr, c_fp, c_fn)
        if n_review > capacity:
            continue
        if cost < best_cost:
            best_thr, best_cost = thr, cost
    return best_thr, best_cost

scores = [0.1, 0.55, 0.6, 0.9]
labels = [0, 0, 1, 1]
c_fp, c_fn, capacity = 2, 10, 2

# Error: usar 0.5 porque es el valor por defecto
n_review, cost = evaluar(scores, labels, 0.5, c_fp, c_fn)
print("error: thr 0.5 n_review", n_review, "cost", cost, "cabe", n_review <= capacity)
# Corrección: buscar por costo entre los que caben
thr, cost = choose_thr(scores, labels, c_fp, c_fn, capacity)
n_review, _ = evaluar(scores, labels, thr, c_fp, c_fn)
print("correccion: thr", thr, "n_review", n_review, "cost", cost, "cabe", n_review <= capacity)
print({"thr_id": "thr-v1", "thr": thr, "c_fp": c_fp, "c_fn": c_fn, "capacity": capacity})

otras = [0, 1, 0, 1]  # mismos scores, otras etiquetas
print("c_fn 10 capacity 4 thr", choose_thr(scores, otras, 2, 10, 4)[0])
print("c_fn 1 capacity 4 thr", choose_thr(scores, otras, 2, 1, 4)[0])
print("c_fn 10 capacity 2 thr", choose_thr(scores, otras, 2, 10, 2)[0])`,
        output: `error: thr 0.5 n_review 3 cost 2 cabe False
correccion: thr 0.6 n_review 2 cost 0 cabe True
{'thr_id': 'thr-v1', 'thr': 0.6, 'c_fp': 2, 'c_fn': 10, 'capacity': 2}
c_fn 10 capacity 4 thr 0.55
c_fn 1 capacity 4 thr 0.9
c_fn 10 capacity 2 thr 0.9`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Busca el umbral por costo bajo capacidad y guárdalo como thr-vN con sus costos. Un umbral fijo sin versión recibe REJECT_FIXED_THR; si falta el costo, REQUEST_COST_MATRIX.",
      },
    },
    {
      heading: "Abstención, slices y sensibilidad",
      figure: {
        id: "S34-threshold-bands",
        caption:
          "La banda del lab: un score bajo 0.3 queda fuera, uno sobre 0.7 va a revisión y el resto recibe `abstain`, una segunda mirada sin etiqueta.",
        alt:
          "Tres guardas evaluadas en orden: score menor que 0.3 devuelve skip, score mayor que 0.7 devuelve review y el resto, bordes incluidos, devuelve abstain.",
      },
      subtopicId: "S34-T4-B",
      paragraphs: [
        "Entre «claramente no revisar» y «claramente revisar» hay una **banda gris**. Forzar 0/1 ahí fabrica confianza falsa: en el código, 0.49 y 0.51 salen con etiquetas opuestas aunque el modelo casi no los distingue. La función `decide(score)` devuelve `skip` (dejar fuera) bajo `low`, `review` sobre `high` y `abstain` entre ambos, bordes incluidos.",
        "Abstenerse es una salida tan válida como las otras dos. El caso pasa a una segunda mirada humana sin etiqueta previa, así que también ocupa tiempo del equipo y se cuenta en la capacidad. El umbral de T4-A dice quién entra primero a la cola; la banda dice en qué casos el sistema no opina.",
        "Antes de poner un umbral en producción mira dos cosas más. La **sensibilidad** cuenta cuántos casos cambian de decisión si mueves el corte un poco, por ejemplo de 0.5 a 0.6: si son muchos, el corte es frágil. No la confundas con la «sensibilidad» de otros textos, que es otro nombre del recall. Un **slice** es un subgrupo de casos que comparten un valor, como la región o el tipo de arista del grafo de S31.",
        "Calcular la métrica **por slice** muestra lo que el promedio esconde. En el código, el recall global es 0.75, pero en la región sur es 0.5: allí se pierde la mitad de los casos. Es un problema para esas personas y para el producto, y S35 lo trabaja a fondo.",
        "`CASO-LIM-034`: score 0.5 (o 0.55 en el You Do) con low=0.3 y high=0.7 da `abstain`. Registrar `decision=force_1`, es decir, forzar un 1 en la banda, recibe `REJECT_FORCE_LABEL`. Si `low` o `high` no están documentados, la política pide `REQUEST_ABSTAIN_BAND`. El score ordena la revisión y nunca prueba fraude ni parentesco.",
      ],
      code: {
        language: "python",
        title: "abstain.py",
        code: `def decide(score, low=0.3, high=0.7):
    if score < low:
        return "skip"
    if score > high:
        return "review"
    return "abstain"

def thr_sensitivity(scores, thr_a, thr_b):
    """Cuántos casos cambian de lado al mover el umbral."""
    pred_a = [1 if s >= thr_a else 0 for s in scores]
    pred_b = [1 if s >= thr_b else 0 for s in scores]
    return sum(a != b for a, b in zip(pred_a, pred_b))

def recall(rows, thr=0.6):
    positives = [score for _, score, y in rows if y == 1]
    return sum(score >= thr for score in positives) / len(positives)

print([decide(s) for s in (0.15, 0.5, 0.9)])
# Error: forzar 0/1 en la banda gris
print("error:", [1 if s >= 0.5 else 0 for s in (0.49, 0.51)])
# Corrección: los dos casos reciben la misma respuesta
print("correccion:", [decide(s) for s in (0.49, 0.51)])
print("n_flip_0.5_to_0.6", thr_sensitivity([0.1, 0.4, 0.55, 0.6, 0.9], 0.5, 0.6))

casos = [  # (región sintética, score, necesitaba revisión)
    ("norte", 0.9, 1), ("norte", 0.8, 1), ("norte", 0.2, 0),
    ("sur", 0.75, 1), ("sur", 0.45, 1), ("sur", 0.1, 0),
]
print("recall global", recall(casos))
for region in ("norte", "sur"):
    print("recall", region, recall([row for row in casos if row[0] == region]))`,
        output: `['skip', 'abstain', 'review']
error: [0, 1]
correccion: ['abstain', 'abstain']
n_flip_0.5_to_0.6 1
recall global 0.75
recall norte 1.0
recall sur 0.5`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "En la banda gris devuelve abstain, sin forzar 0/1, y mide cuántos casos cambian al mover el umbral. Forzar una etiqueta recibe REJECT_FORCE_LABEL; sin low o high, REQUEST_ABSTAIN_BAND.",
      },
    },
  ],
  iDo: {
    intro:
      "Te muestro, paso a paso, cómo el workbench de Red Andina convierte el mini-set `CASO-LIM-034` en números que puedes rehacer a mano. Pasamos por la matriz de confusión y F1, precision@k y recall@k, pesos dentro del fold, prevalencia y Brier con su bin. Cerramos con la calibración en holdout, el umbral por costo bajo capacidad y `decide()` con abstención. Sigue el cálculo y no solo el print final, porque en We Do repararás el mismo tipo de defecto.",
    steps: [
      {
        demoId: "S34-T1-A-DEMO",
        subtopicId: "S34-T1-A",
        environment: "local-python",
        description:
          "Matriz completa TP/FP/FN/TN, F1 y average precision del ranking; detecta el reporte que solo trae accuracy.",
        preamble:
          "En Red Andina el baseline de S33 ya da scores; hoy mides por separado la *decisión* binaria y el *ranking*. Esta demo arma la matriz completa sobre `y=[1,0]` y `pred=[1,1]`, y calcula F1 y average precision sobre un mini-ranking. No escribas aún: predice las cuatro celdas, el F1 (~0.667) y el AP. Predice también cuál de los dos reportes del final marca `accuracy_only` en `True`.",
        code: {
          language: "python",
          title: "cm_demo.py",
          code: `def confusion_counts(y, pred):
    tp = sum(a == 1 and b == 1 for a, b in zip(y, pred))
    fp = sum(a == 0 and b == 1 for a, b in zip(y, pred))
    fn = sum(a == 1 and b == 0 for a, b in zip(y, pred))
    tn = sum(a == 0 and b == 0 for a, b in zip(y, pred))
    return tp, fp, fn, tn

def f1(tp, fp, fn):
    p = tp / (tp + fp) if (tp + fp) else 0.0
    r = tp / (tp + fn) if (tp + fn) else 0.0
    return 2 * p * r / (p + r) if (p + r) else 0.0

def average_precision(scores, labels):
    order = sorted(zip(scores, labels), key=lambda t: -t[0])
    hit, precs = 0, []
    for i, (_, y) in enumerate(order, 1):
        if y == 1:
            hit += 1
            precs.append(hit / i)
    return sum(precs) / len(precs) if precs else 0.0

def accuracy_only(report):
    """True si el reporte publica accuracy sin las celdas de la matriz."""
    return "accuracy" in report and not {"tp", "fp", "fn", "tn"} <= report.keys()

tp, fp, fn, tn = confusion_counts([1, 0], [1, 1])
print("tp_fp_fn_tn", (tp, fp, fn, tn))
print("f1", round(f1(tp, fp, fn), 3))
print("ap", round(average_precision([0.9, 0.6, 0.4, 0.1], [1, 0, 1, 0]), 3))
print("accuracy_only panel", accuracy_only({"accuracy": 0.95}))
print("accuracy_only reporte", accuracy_only({"accuracy": 0.5, "tp": tp, "fp": fp, "fn": fn, "tn": tn}))`,
          output: `tp_fp_fn_tn (1, 1, 0, 0)
f1 0.667
ap 0.833
accuracy_only panel True
accuracy_only reporte False`,
        },
        why: "Precision, recall y F1 salen de las cuatro celdas: sin TP/FP/FN/TN nadie puede comprobar el informe, aunque el dashboard se vea limpio. Average precision resume la calidad del ranking sin fijar un umbral. El panel que solo trae accuracy recibe `REJECT_ACCURACY_ONLY`. El TN no entra en F1, pero sin él la matriz no suma el total de casos.",
        retrospective:
          "Si puedes explicar por qué F1 no es `P+R` y por qué AP no es accuracy, ya sabes leer una cola. El error clásico es publicar un solo porcentaje de aciertos. En We Do repararás la media armónica y el conteo de TN.",
      },
      {
        demoId: "S34-T1-B-DEMO",
        subtopicId: "S34-T1-B",
        environment: "local-python",
        description:
          "precision@k y recall@k del top-3; sobrecarga cuando las alertas superan la capacidad.",
        preamble:
          "En un workbench de relaciones no revisas el universo: miras el top-k del ranking porque el equipo tiene tope diario. Esta demo calcula precision@3 y recall@3 sobre labels ya ordenados. Luego compara dos cargas, 50 y 10 alertas, con una capacidad de 10. No escribas: predice las dos métricas y decide si una cola que llena justo la capacidad cuenta como sobrecarga.",
        code: {
          language: "python",
          title: "topk_demo.py",
          code: `def precision_at_k(labels, k):
    return sum(labels[:k]) / k

def recall_at_k(labels, k, n_pos):
    return sum(labels[:k]) / n_pos if n_pos else 0.0

def queue_overload(load, capacity):
    return load > capacity

labels = [1, 0, 1]
print("precision_at_k", round(precision_at_k(labels, 3), 3))
print("recall_at_k", round(recall_at_k(labels, 3, 2), 3))
for load in (50, 10):
    print("load", load, "overload", queue_overload(load, capacity=10))`,
          output: `precision_at_k 0.667
recall_at_k 1.0
load 50 overload True
load 10 overload False`,
        },
        why: "Precision@k mide qué tan limpio es el recorte del top; recall@k, cuántos positivos del set atrapaste. La carga se compara con la capacidad del turno: 50 alertas para 10 revisiones es sobrecarga (`REJECT_QUEUE_OVERLOAD`), y 10 para 10 cabe. Sin capacidad documentada el workbench pide `REQUEST_CAPACITY`.",
        retrospective:
          "Un top-k sin capacidad no sirve para planificar el turno. El error clásico es dividir recall entre k. Pregunta: si n_pos=2 y el top-3 atrapa ambos, ¿recall@3 puede ser 1.0 con precision 0.667? En We Do corriges ese denominador y separas la cola que cabe de la que no.",
      },
      {
        demoId: "S34-T2-A-DEMO",
        subtopicId: "S34-T2-A",
        environment: "local-python",
        description:
          "Peso de clase n0/n1 y dos planes de fold: con remuestreo global, un caso queda en train y en test.",
        preamble:
          "Con nueve negativos por un positivo, el entrenamiento puede ignorar la minoría. Esta demo calcula el peso 9.0 y arma el mismo fold de dos formas: remuestreando todo antes de separar, y separando antes de remuestrear. No escribas: predice en cuál de los dos planes el caso 4 aparece a ambos lados, y qué métrica saldría inflada.",
        code: {
          language: "python",
          title: "w_demo.py",
          code: `def weight_ratio(n0, n1):
    return n0 / n1

def oversample(rows, y, copies=2):
    return rows + [r for r in rows if y[r] == 1] * copies

def fold_plan(y, resample_global, n_folds=5, fold=4):
    rows = list(range(len(y)))
    if resample_global:
        rows = oversample(rows, y)
    test = rows[fold::n_folds]
    train = [r for i, r in enumerate(rows) if i % n_folds != fold]
    if not resample_global:
        train = oversample(train, y)
    shared = sorted(set(train) & set(test))
    return {"test_untouched": not shared, "shared": shared}

y = [1 if i in (4, 13) else 0 for i in range(20)]
print("weight_ratio", weight_ratio(y.count(0), y.count(1)))
for resample_global in (True, False):
    print("resample_global", resample_global, fold_plan(y, resample_global))`,
          output: `weight_ratio 9.0
resample_global True {'test_untouched': False, 'shared': [4]}
resample_global False {'test_untouched': True, 'shared': []}`,
        },
        why: "El plan calcula `test_untouched`: busca casos que estén en train y en test. Con remuestreo global, las copias del caso 4 caen a ambos lados y el modelo se evalúa con un caso que ya vio (`REJECT_LEAKY_RESAMPLE`). Separar primero lo evita. Sin el conteo de la minoría `n1` no hay peso que calcular (`REQUEST_WEIGHTS`).",
        retrospective:
          "Un plan seguro separa primero y reequilibra solo train. El error clásico es balancear todo el CSV al inicio. Pregunta: si copias de un caso de train aparecen en test, ¿qué sale más alto de lo real, el error de train o la métrica de validación? En We Do corriges un plan que copia el flag en lugar de negarlo.",
      },
      {
        demoId: "S34-T2-B-DEMO",
        subtopicId: "S34-T2-B",
        environment: "local-python",
        description:
          "Prevalencia 0.025, accuracy all-negative de 0.975 y la regla que decide si la accuracy basta.",
        preamble:
          "La prevalencia ancla la lectura de la precision. Esta demo calcula 25/1000 = 0.025 y muestra que un clasificador all-negative (siempre «no revisar») acierta 0.975 sin mandar a nadie a cola. No escribas: predice los tres prints y di por qué `accuracy_enough` cambia de `False` a `True` cuando la mitad de los casos es positiva.",
        code: {
          language: "python",
          title: "prev_demo.py",
          code: `def prevalence(pos, n):
    return pos / n

def accuracy_enough(prev):
    """Regla del lab: basta si la clase más frecuente no pasa de 0.6."""
    return max(prev, 1 - prev) <= 0.6

prev = prevalence(25, 1000)
print(prev)
print("all_neg_acc", round(1 - prev, 3))
print("accuracy_enough", accuracy_enough(prev), "con_mitad", accuracy_enough(prevalence(500, 1000)))`,
          output: `0.025
all_neg_acc 0.975
accuracy_enough False con_mitad True`,
        },
        why: "La prevalencia cambia entre trimestres, y con ella cambia la precision aunque el modelo sea el mismo. Decir siempre «no» acierta mucho cuando la clase positiva es rara, así que la accuracy no distingue un modelo útil de no hacer nada. Declararla suficiente con prevalencia baja recibe `REJECT_PREVALENCE_BLIND`.",
        retrospective:
          "Sin prevalencia, la precision de dos periodos no se puede comparar. El error clásico es celebrar una accuracy alta con clase rara. Pregunta: si la prevalencia cae a la mitad y el umbral no se mueve, ¿la precision suele subir o bajar? En We Do calculas `accuracy_enough` para tres colas distintas.",
      },
      {
        demoId: "S34-T3-A-DEMO",
        subtopicId: "S34-T3-A",
        environment: "local-python",
        description:
          "Brier medio sobre un mini-set y bin de reliability desalineado.",
        preamble:
          "Un score de priorización no es veredicto de culpa. Esta demo calcula el Brier medio de cuatro casos y compara, en el bin de 0.7 a 1.0, la probabilidad media con la frecuencia observada. No escribas: predice el Brier (0.175) y si `calibrated` sale `True` o `False` con mean_p=0.85 y freq=0.5.",
        code: {
          language: "python",
          title: "brier_demo.py",
          code: `def brier_mean(ps, ys):
    return sum((p - y) ** 2 for p, y in zip(ps, ys)) / len(ps)

def reliability_bin(ps, ys, lo, hi):
    pair = [(p, y) for p, y in zip(ps, ys) if lo <= p < hi or p == hi == 1.0]
    if not pair:
        return None
    mean_p = sum(p for p, _ in pair) / len(pair)
    freq = sum(y for _, y in pair) / len(pair)
    return mean_p, freq

ps, ys = [0.1, 0.2, 0.8, 0.9], [0, 0, 0, 1]
mean_p, freq = reliability_bin(ps, ys, 0.7, 1.0)
print("brier", round(brier_mean(ps, ys), 3))
print("bin", (round(mean_p, 2), freq))
print("calibrated", abs(mean_p - freq) <= 0.1)`,
          output: `brier 0.175
bin (0.85, 0.5)
calibrated False`,
        },
        why: "El Brier promedia (p−y)² sobre el set; el bin compara mean_p con la frecuencia observada. Aquí el modelo dice 0.85 y acierta la mitad, así que se sobreconfía. Un solo caso perfecto no calibra el modelo, y la medición se hace fuera del set donde se ajustó el calibrador (T3-B).",
        retrospective:
          "La calibración se mide en el conjunto y en sus bins. El error clásico es «p=1, y=1, ya está». Pregunta: ¿por qué un modelo con menor Brier puede estar peor calibrado que otro? En We Do calculas el Brier medio de tres sets.",
      },
      {
        demoId: "S34-T3-B-DEMO",
        subtopicId: "S34-T3-B",
        environment: "local-python",
        description:
          "Mapa afín recortado con los coeficientes de holdout_v1 y control del set donde se ajustó.",
        preamble:
          "Aquí el calibrador es una recta recortada, `clip(a·raw + b)`, con los coeficientes que la teoría ajustó en `holdout_v1`. Esta demo transforma `[1.5, -0.2, 0.4]` y revisa el nombre del set de ajuste. No escribas: predice la lista calibrada y cuál de los dos sets recibe `REJECT_IN_SAMPLE_CAL`.",
        code: {
          language: "python",
          title: "cal_demo.py",
          code: `def calibrate_affine(raw, a, b):
    return [min(1.0, max(0.0, a * x + b)) for x in raw]

def check_set(calibrator_set):
    """El calibrador se ajusta en un holdout con nombre, nunca en train."""
    return "ok" if calibrator_set.startswith("holdout") else "REJECT_IN_SAMPLE_CAL"

print([round(p, 2) for p in calibrate_affine([1.5, -0.2, 0.4], 0.8, 0.1)])
for calibrator_set in ("holdout_v1", "train_in_sample"):
    print("calibrator_set", calibrator_set, check_set(calibrator_set))`,
          output: `[1.0, 0.0, 0.42]
calibrator_set holdout_v1 ok
calibrator_set train_in_sample REJECT_IN_SAMPLE_CAL`,
        },
        why: "Un calibrador ajustado en train hereda el exceso de confianza del modelo base; en la teoría, eso subió el Brier de los casos nuevos de 0.237 a 0.277. Recortar solo arregla el rango y no acerca mean_p a freq. Documenta el set versionado (`holdout_vN`); sin él la política pide `REQUEST_CAL_SET`.",
        retrospective:
          "Recortar deja el score entre 0 y 1; calibrar lo acerca a la frecuencia observada. El error clásico es ajustar y medir en los mismos casos. Pregunta: si `calibrator_set=train_in_sample`, ¿qué código de política responde el workbench? En We Do reparas el mapa y luego el control del set.",
      },
      {
        demoId: "S34-T4-A-DEMO",
        subtopicId: "S34-T4-A",
        environment: "local-python",
        description:
          "Búsqueda del umbral por costo bajo capacidad 2; el 0.5 por defecto no cabe en el turno.",
        preamble:
          "Con scores calibrados, el umbral depende del costo de FP y FN y de la capacidad del equipo. Esta demo busca `thr` sobre cuatro puntos y capacidad 2, y compara con el 0.5 por defecto. No escribas: predice cuántos casos manda cada corte y cuánto cuesta. No memorices el 0.6, porque el You Do tiene otros scores.",
        code: {
          language: "python",
          title: "thr_demo.py",
          code: `def evaluar(scores, labels, thr, c_fp, c_fn):
    pred = [1 if s >= thr else 0 for s in scores]
    fp = sum(p == 1 and y == 0 for p, y in zip(pred, labels))
    fn = sum(p == 0 and y == 1 for p, y in zip(pred, labels))
    return sum(pred), fp * c_fp + fn * c_fn

def choose_thr(scores, labels, c_fp, c_fn, capacity):
    best_thr, best_cost = None, float("inf")
    for thr in sorted(set(scores)):
        n_review, cost = evaluar(scores, labels, thr, c_fp, c_fn)
        if n_review <= capacity and cost < best_cost:
            best_thr, best_cost = thr, cost
    return best_thr, best_cost

scores, labels = [0.1, 0.55, 0.6, 0.9], [0, 0, 1, 1]
thr, cost = choose_thr(scores, labels, 2, 10, 2)
print("thr", thr, "cost", cost, "thr_id", "thr-v1")
for corte in (0.5, thr):
    print("corte", corte, "n_review y costo", evaluar(scores, labels, corte, 2, 10))`,
          output: `thr 0.6 cost 0 thr_id thr-v1
corte 0.5 n_review y costo (3, 2)
corte 0.6 n_review y costo (2, 0)`,
        },
        why: "La búsqueda prueba cada score como corte, descarta los que no caben en la capacidad y se queda con el menor `fp·c_fp + fn·c_fn`. El 0.5 manda tres casos a un equipo que revisa dos. El resultado se guarda como `thr-v1` junto con sus costos; si falta el costo, la política pide `REQUEST_COST_MATRIX`.",
        retrospective:
          "Un umbral con versión se puede auditar y revertir cuando cambia el equipo o la prevalencia. El error clásico es dejar 0.5. Pregunta: si la capacidad cae a 1, ¿el umbral óptimo sube o baja? En We Do implementas la búsqueda para tres turnos.",
      },
      {
        demoId: "S34-T4-B-DEMO",
        subtopicId: "S34-T4-B",
        environment: "local-python",
        description:
          "Decisión abstain en la banda gris 0.3–0.7 y sensibilidad al mover el umbral; sin forzar etiqueta 0/1.",
        preamble:
          "Entre `skip` y `review` hay una banda gris, y forzar una etiqueta ahí fabrica confianza falsa. Esta demo aplica `decide()` a cinco scores, bordes incluidos, y a los mismos cinco un corte forzado en 0.5. No escribas: predice qué casos reciben una etiqueta que la banda no les daría, y cuántos cambian al mover el umbral de 0.5 a 0.6.",
        code: {
          language: "python",
          title: "abs_demo.py",
          code: `def decide(score, low=0.3, high=0.7):
    if score < low:
        return "skip"
    if score > high:
        return "review"
    return "abstain"

def thr_sensitivity(scores, thr_a, thr_b):
    pred_a = [1 if s >= thr_a else 0 for s in scores]
    pred_b = [1 if s >= thr_b else 0 for s in scores]
    return sum(a != b for a, b in zip(pred_a, pred_b))

scores = [0.15, 0.3, 0.5, 0.7, 0.9]
print([decide(s) for s in scores])
print("forzado", [1 if s >= 0.5 else 0 for s in scores])
print("n_flip", thr_sensitivity([0.1, 0.4, 0.55, 0.6, 0.9], 0.5, 0.6))`,
          output: `['skip', 'abstain', 'abstain', 'abstain', 'review']
forzado [0, 0, 1, 1, 1]
n_flip 1`,
        },
        why: "La abstención protege a la persona investigada y al analista en la zona gris. Los scores 0.3, 0.5 y 0.7 pasan a una segunda mirada en vez de salir con un 0 o un 1. La sensibilidad avisa si el corte es frágil. Forzar la etiqueta recibe `REJECT_FORCE_LABEL`; sin `low` o `high`, la política pide `REQUEST_ABSTAIN_BAND`.",
        retrospective:
          "Abstenerse es una salida del producto. El error clásico es forzar un 1 en la zona gris para que el dashboard se vea decidido. Pregunta: con score 0.55, low=0.3 y high=0.7, ¿qué decide el workbench y por qué eso no dice nada sobre fraude? En We Do reparas la banda y sus bordes.",
      },
    ],
  },
  weDo: {
    intro:
      "Ahora te toca operar el Relationship Investigation Workbench, la mesa de trabajo del investigador, sobre `CASO-LIM-034` (Red Andina, sintético) y cerrar el proyecto **CP-N3-B**. En cada unidad practicas primero el cálculo de la métrica o de la política (E1). Después clasificas reportes válidos, adversos e incompletos con `assess` (E2). Al final decides qué hacer con cada uno, CONTINUE, REJECT_* o REQUEST_*, sin seguir de largo cuando falta un dato (E3). Los `case_id` son sintéticos, sin datos personales reales: el score solo prioriza revisión humana.",
    steps: [
      {
        id: "S34-T1-A-E1",
        subtopicId: "S34-T1-A",
        kind: "guided",
        title: "F1 armónica y TN contado",
        preamble:
          "- **Contexto:** en `CASO-LIM-034-1A` la cola de Red Andina necesita la matriz completa, no un F1 «a ojo» ni un TN inventado.\n- **Meta:** contar TP/FP/FN/**TN** y calcular F1 como media armónica en tres casos.\n- **Éxito:** los tres casos imprimen PASS, con F1 0.667 en `A`, 0.5 en `B` y 0.0 en `sin_alertas`.\n- **Límites:** no cambies `y` ni `pred`; F1 no es la suma `p+r`; no escribas el TN a mano.",
        instruction:
          "1. Abre el starter: hay dos DEFECT, en el conteo de TN y en F1.\n2. Cuenta TN con `zip`, igual que las otras tres celdas.\n3. Calcula F1 como `2·P·R/(P+R)` y devuelve 0.0 si `P+R` es cero.\n4. Ejecuta: el status dice PASS cuando las cuatro celdas suman el total de casos. Compara también cada F1 con el de **Éxito**.",
        hint: "F1 = 2·P·R / (P+R) cuando P+R > 0. En `A`, P=0.5 y R=1.0; el promedio simple daría 0.75.",
        hints: [
          "F1 = 2·P·R / (P+R) cuando P+R > 0. En `A`, P=0.5 y R=1.0; el promedio simple daría 0.75.",
          "TN cuenta los pares con `a == 0 and b == 0`. En `sin_alertas` no hay predicciones positivas, así que P y R son 0 y la división necesita la guarda.",
        ],
        edgeCases: [
          "`sin_alertas`: P+R es cero y la fórmula dividiría entre cero",
          "`B`: P=1.0 y R≈0.333, donde F1 y el promedio simple se separan mucho",
          "CASO-LIM-034-1A es sintético",
        ],
        tests: "Tres líneas con PASS: `A` (1, 1, 0, 1) 0.667, `B` (1, 0, 2, 5) 0.5 y `sin_alertas` (0, 0, 1, 1) 0.0.",
        feedback:
          "En `B`, precision es 1.0 y recall 0.333: F1 baja a 0.5, mientras el promedio simple diría 0.667. Con el TN contado, las celdas suman el total y el informe se puede comprobar.",
        retrospective:
          "F1 castiga la distancia entre P y R; sumar o promediar la esconde. El error clásico es ignorar el TN porque «no va a la cola». Pregunta: ¿qué celda tendrías que mirar para saber cuántos casos quedaron fuera con razón? En E2 revisas reportes que ya traen los conteos.",
        starterCode: {
          language: "python",
          title: "s34-t1-a-e1.py",
          code: `# CASO-LIM-034-1A · matriz completa + F1 (media armónica)
def medir(y, pred):
    tp = sum(a == 1 and b == 1 for a, b in zip(y, pred))
    fp = sum(a == 0 and b == 1 for a, b in zip(y, pred))
    fn = sum(a == 1 and b == 0 for a, b in zip(y, pred))
    tn = 0  # DEFECT: no cuenta la cuarta celda
    p = tp / (tp + fp) if (tp + fp) else 0.0
    r = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = p + r  # DEFECT: esto no es la media armónica
    return (tp, fp, fn, tn), f1

casos = {
    "A": ([1, 0, 0], [1, 1, 0]),
    "B": ([1, 1, 1, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0]),
    "sin_alertas": ([1, 0], [0, 0]),
}
for nombre, (y, pred) in casos.items():
    celdas, f1 = medir(y, pred)
    status = "PASS" if sum(celdas) == len(y) else "FALTAN_CASOS"
    print("S34-T1-A", nombre, status, celdas, round(f1, 3))
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t1-a-e1.py",
          code: `def medir(y, pred):
    tp = sum(a == 1 and b == 1 for a, b in zip(y, pred))
    fp = sum(a == 0 and b == 1 for a, b in zip(y, pred))
    fn = sum(a == 1 and b == 0 for a, b in zip(y, pred))
    tn = sum(a == 0 and b == 0 for a, b in zip(y, pred))
    p = tp / (tp + fp) if (tp + fp) else 0.0
    r = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = 2 * p * r / (p + r) if (p + r) else 0.0
    return (tp, fp, fn, tn), f1

casos = {
    "A": ([1, 0, 0], [1, 1, 0]),
    "B": ([1, 1, 1, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0]),
    "sin_alertas": ([1, 0], [0, 0]),
}
for nombre, (y, pred) in casos.items():
    celdas, f1 = medir(y, pred)
    status = "PASS" if sum(celdas) == len(y) else "FALTAN_CASOS"
    print("S34-T1-A", nombre, status, celdas, round(f1, 3))
`,
          output: `S34-T1-A A PASS (1, 1, 0, 1) 0.667
S34-T1-A B PASS (1, 0, 2, 5) 0.5
S34-T1-A sin_alertas PASS (0, 0, 1, 1) 0.0`,
        },
      },
      {
        id: "S34-T1-A-E2",
        subtopicId: "S34-T1-A",
        kind: "independent",
        title: "Assess: counts honestos vs. accuracy sola",
        preamble:
          "- **Contexto:** el workbench recibe cuatro reportes: uno válido, uno que solo publica accuracy, uno cuyos conteos no suman `n` y uno sin `tp`.\n- **Meta:** reparar `assess` para que cada problema reciba su propio código.\n- **Éxito:** `PASS REJECT_ACCURACY_ONLY REJECT_COUNTS_MISMATCH MISSING:tp`.\n- **Límites:** revisa lo que falta antes de leer campos; `region` y `team` son contexto y no deciden; no inventes `tp`.",
        instruction:
          "1. Revisa el starter: aprueba el reporte que solo trae accuracy (DEFECT).\n2. Mantén primero la rama `MISSING:`.\n3. Si `accuracy_only` es `True`, devuelve `REJECT_ACCURACY_ONLY`.\n4. Si `tp + fp + fn + tn` no suma `n`, devuelve `REJECT_COUNTS_MISMATCH`: a la matriz le falta algún caso. Si todo cuadra, `PASS`.",
        hint: "Son tres preguntas en orden: ¿falta un campo?, ¿solo hay accuracy?, ¿las celdas suman `n`?",
        hints: [
          "Son tres preguntas en orden: ¿falta un campo?, ¿solo hay accuracy?, ¿las celdas suman `n`?",
          "El reporte `descuadre` trae `accuracy_only=False`; solo la suma de las cuatro celdas lo delata.",
        ],
        edgeCases: [
          "falta `tp`",
          "`descuadre`: `tn=0` y las celdas suman 2 de 3 casos",
          "CASO-LIM-034-1A es sintético",
        ],
        tests: "Salida exacta: `PASS REJECT_ACCURACY_ONLY REJECT_COUNTS_MISMATCH MISSING:tp`.",
        feedback:
          "Un campo ausente y un conteo que no cuadra son problemas distintos: el primero se pide, el segundo se corrige en el cálculo. `region` y `team` van al reporte, no a la decisión.",
        retrospective:
          "Cada código le dice a alguien qué arreglar. El error clásico es mezclar «falta `tp`» con «solo hay accuracy». Pregunta: si `region` falta pero las celdas suman `n`, ¿debe fallar el reporte? En E3 decides qué hacer cuando el dato está ausente, vacío o vale cero.",
        starterCode: {
          language: "python",
          title: "s34-t1-a-e2.py",
          code: `# CASO-LIM-034 · assess: ¿la matriz del reporte cubre todos los casos?
# DEFECT: la condición aprueba el reporte equivocado y nadie compara las celdas con n
def assess(record: dict) -> str:
    required = {"case_id", "tp", "fp", "fn", "tn", "n", "accuracy_only"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["accuracy_only"] is True else "REJECT_ACCURACY_ONLY"

valid = {
    "case_id": "CASO-LIM-034-1A",
    "tp": 1,
    "fp": 1,
    "fn": 0,
    "tn": 1,
    "n": 3,
    "accuracy_only": False,
    "region": "Lima-sintetica",
    "team": "cola-relaciones",
}
solo_accuracy = {**valid, "accuracy_only": True}
descuadre = {**valid, "tn": 0}
incomplete = {**valid}
incomplete.pop("tp")
print(*(assess(r) for r in (valid, solo_accuracy, descuadre, incomplete)))
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t1-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "tp", "fp", "fn", "tn", "n", "accuracy_only"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["accuracy_only"]:
        return "REJECT_ACCURACY_ONLY"
    if record["tp"] + record["fp"] + record["fn"] + record["tn"] != record["n"]:
        return "REJECT_COUNTS_MISMATCH"
    return "PASS"

valid = {
    "case_id": "CASO-LIM-034-1A",
    "tp": 1,
    "fp": 1,
    "fn": 0,
    "tn": 1,
    "n": 3,
    "accuracy_only": False,
    "region": "Lima-sintetica",
    "team": "cola-relaciones",
}
solo_accuracy = {**valid, "accuracy_only": True}
descuadre = {**valid, "tn": 0}
incomplete = {**valid}
incomplete.pop("tp")
print(*(assess(r) for r in (valid, solo_accuracy, descuadre, incomplete)))
`,
          output: `PASS REJECT_ACCURACY_ONLY REJECT_COUNTS_MISMATCH MISSING:tp`,
        },
      },
      {
        id: "S34-T1-A-E3",
        subtopicId: "S34-T1-A",
        kind: "transfer",
        title: "Fail-closed: REQUEST_CONFUSION",
        preamble:
          "- **Contexto:** un informe a compliance no puede inventar conteos ni seguir adelante si solo hay accuracy.\n- **Meta:** decidir CONTINUE, REJECT_ACCURACY_ONLY o REQUEST_CONFUSION en cinco reportes.\n- **Éxito:** `CONTINUE REJECT_ACCURACY_ONLY REQUEST_CONFUSION REQUEST_CONFUSION CONTINUE`.\n- **Límites:** un `tp` ausente o `None` se pide; un `tp` igual a 0 es un dato medido y no se pide.",
        instruction:
          "1. Lee el DEFECT: el reporte incompleto sigue de largo y la condición de rechazo está al revés.\n2. Cuenta como faltante toda clave requerida ausente o con valor `None`, y devuelve `REQUEST_CONFUSION`.\n3. Con los datos completos, rechaza si `accuracy_only` es `True`; si no, `CONTINUE`.\n4. Imprime las cinco decisiones y comprueba que `tp_cero` continúa.",
        hint: "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
        hints: [
          "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
          "Si escribes `if not record.get(\"tp\")`, el reporte `tp_cero` pide un dato que ya tiene.",
        ],
        edgeCases: [
          "`tp` ausente y `tp=None` significan lo mismo: nadie lo midió",
          "`tp_cero`: el modelo no atrapó ningún positivo y el conteo existe",
          "CASO-LIM-034-1A es sintético",
        ],
        tests: "Salida: `CONTINUE REJECT_ACCURACY_ONLY REQUEST_CONFUSION REQUEST_CONFUSION CONTINUE`.",
        feedback:
          "Ausente no es lo mismo que cero. Pedir el conteo evita fabricar una matriz para compliance; rechazar un cero medido escondería que el modelo falló.",
        retrospective:
          "Seguir de largo cuando falta un dato fabrica una matriz. El error clásico es rellenar tp=0 «para que el informe corra». Pregunta: ¿qué escribirías a quien te mandó un reporte sin conteos? En T1-B la misma regla protege la capacidad.",
        starterCode: {
          language: "python",
          title: "s34-t1-a-e3.py",
          code: `# CASO-LIM-034 · decide: seguir, rechazar o pedir el dato
# DEFECT: lo incompleto sigue de largo, None pasa por dato y la condición está al revés
def decide(record: dict) -> str:
    required = {"case_id", "tp", "fp", "fn", "tn", "accuracy_only"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["accuracy_only"] is True else "REJECT_ACCURACY_ONLY"

valid = {"case_id": "CASO-LIM-034-1A", "tp": 1, "fp": 1, "fn": 0, "tn": 1, "accuracy_only": False}
solo_accuracy = {**valid, "accuracy_only": True}
sin_tp = {**valid}
sin_tp.pop("tp")
tp_none = {**valid, "tp": None}
tp_cero = {**valid, "tp": 0, "fn": 1}
print(*[decide(r) for r in (valid, solo_accuracy, sin_tp, tp_none, tp_cero)])
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t1-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "tp", "fp", "fn", "tn", "accuracy_only"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "REQUEST_CONFUSION"
    return "REJECT_ACCURACY_ONLY" if record["accuracy_only"] else "CONTINUE"

valid = {"case_id": "CASO-LIM-034-1A", "tp": 1, "fp": 1, "fn": 0, "tn": 1, "accuracy_only": False}
solo_accuracy = {**valid, "accuracy_only": True}
sin_tp = {**valid}
sin_tp.pop("tp")
tp_none = {**valid, "tp": None}
tp_cero = {**valid, "tp": 0, "fn": 1}
print(*[decide(r) for r in (valid, solo_accuracy, sin_tp, tp_none, tp_cero)])
`,
          output: `CONTINUE REJECT_ACCURACY_ONLY REQUEST_CONFUSION REQUEST_CONFUSION CONTINUE`,
        },
      },
      {
        id: "S34-T1-B-E1",
        subtopicId: "S34-T1-B",
        kind: "guided",
        title: "recall@k divide entre n_pos",
        preamble:
          "- **Contexto:** en `CASO-LIM-034-1B` mides el top-3 de tres turnos con capacidad 10.\n- **Meta:** calcular precision@k y recall@k con sus denominadores, que son distintos.\n- **Éxito:** `manana` PASS 0.667 1.0, `tarde` REJECT_QUEUE_OVERLOAD 0.667 0.5 y `sin_positivos` PASS 0.0 0.0.\n- **Límites:** `k` no es el denominador del recall; no cambies las cargas ni la capacidad.",
        instruction:
          "1. Abre el starter: el recall divide entre `k` (DEFECT).\n2. Divide entre `n_pos`, el total de positivos del turno, y devuelve 0.0 si no hay ninguno.\n3. Deja la precision como está: suma de los k primeros entre `k`.\n4. Compara `manana` y `tarde`: tienen la misma precision y distinto recall.",
        hint: "recall@k = sum(labels[:k]) / n_pos; precision@k = sum(labels[:k]) / k.",
        hints: [
          "recall@k = sum(labels[:k]) / n_pos; precision@k = sum(labels[:k]) / k.",
          "En `tarde` hay 4 positivos y el top-3 atrapa 2, así que el recall no puede ser igual a la precision.",
        ],
        edgeCases: [
          "`sin_positivos`: `n_pos` es 0 y la división necesita una guarda",
          "`manana`: la carga llena justo la capacidad y cabe",
          "CASO-LIM-034-1B es sintético",
        ],
        tests: "Tres líneas: `manana` PASS 0.667 1.0, `tarde` REJECT_QUEUE_OVERLOAD 0.667 0.5, `sin_positivos` PASS 0.0 0.0.",
        feedback:
          "Precision@k dice qué tan limpio es el top; recall@k, cuántos positivos del turno atrapaste. `tarde` muestra por qué hacen falta los dos: el top se ve igual y afuera quedó la mitad.",
        retrospective:
          "`k` mide el recorte del top; `n_pos`, el universo de positivos. Confundirlos rompe el informe aunque el número parezca razonable. En E2 pasas de calcular la métrica a decidir si la cola cabe.",
        starterCode: {
          language: "python",
          title: "s34-t1-b-e1.py",
          code: `# CASO-LIM-034-1B · precision@k y recall@k por turno
def medir(labels, k, n_pos):
    precision_at_k = sum(labels[:k]) / k
    recall_at_k = sum(labels[:k]) / k  # DEFECT: denominador equivocado
    return precision_at_k, recall_at_k

capacity = 10
turnos = {  # labels ordenados por score, k, n_pos, load
    "manana": ([1, 0, 1, 0, 0], 3, 2, 10),
    "tarde": ([1, 0, 1, 0, 0, 1, 1], 3, 4, 12),
    "sin_positivos": ([0, 0, 0], 3, 0, 3),
}
for nombre, (labels, k, n_pos, load) in turnos.items():
    p, r = medir(labels, k, n_pos)
    status = "PASS" if load <= capacity else "REJECT_QUEUE_OVERLOAD"
    print("S34-T1-B", nombre, status, round(p, 3), round(r, 3))
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t1-b-e1.py",
          code: `def medir(labels, k, n_pos):
    precision_at_k = sum(labels[:k]) / k
    recall_at_k = sum(labels[:k]) / n_pos if n_pos else 0.0
    return precision_at_k, recall_at_k

capacity = 10
turnos = {  # labels ordenados por score, k, n_pos, load
    "manana": ([1, 0, 1, 0, 0], 3, 2, 10),
    "tarde": ([1, 0, 1, 0, 0, 1, 1], 3, 4, 12),
    "sin_positivos": ([0, 0, 0], 3, 0, 3),
}
for nombre, (labels, k, n_pos, load) in turnos.items():
    p, r = medir(labels, k, n_pos)
    status = "PASS" if load <= capacity else "REJECT_QUEUE_OVERLOAD"
    print("S34-T1-B", nombre, status, round(p, 3), round(r, 3))
`,
          output: `S34-T1-B manana PASS 0.667 1.0
S34-T1-B tarde REJECT_QUEUE_OVERLOAD 0.667 0.5
S34-T1-B sin_positivos PASS 0.0 0.0`,
        },
      },
      {
        id: "S34-T1-B-E2",
        subtopicId: "S34-T1-B",
        kind: "independent",
        title: "Assess: load vs. capacity",
        preamble:
          "- **Contexto:** la cola `cola-revision-manana` de Lima-sintética reporta precision@k, carga y capacidad.\n- **Meta:** aprobar solo la cola que cabe en el turno y separar sobrecarga, precision imposible y dato ausente.\n- **Éxito:** `PASS PASS REJECT_QUEUE_OVERLOAD REJECT_PRECISION_RANGE MISSING:capacity`.\n- **Límites:** revisa lo que falta primero; `region` y `queue` no deciden; no inventes la capacidad.",
        instruction:
          "1. Revisa el starter: aprueba la cola que no cabe (DEFECT).\n2. Rechaza con `REJECT_QUEUE_OVERLOAD` cuando la carga supera la capacidad.\n3. Si la precision no está entre 0 y 1, devuelve `REJECT_PRECISION_RANGE`: es un error de cálculo del reporte.\n4. Mantén `MISSING:capacity` e imprime las cinco rutas.",
        hint: "Una carga igual a la capacidad cabe: el reporte `al_tope` debe aprobar.",
        hints: [
          "Una carga igual a la capacidad cabe: el reporte `al_tope` debe aprobar.",
          "Una precision de 1.4 es imposible, porque la suma de los k primeros no pasa de k.",
        ],
        edgeCases: [
          "`al_tope`: load y capacity valen 10",
          "`imposible`: precision_at_k=1.4 con una carga que sí cabe",
          "CASO-LIM-034-1B es sintético",
        ],
        tests: "Salida: `PASS PASS REJECT_QUEUE_OVERLOAD REJECT_PRECISION_RANGE MISSING:capacity`.",
        feedback:
          "Una cola con buena precision que no cabe en el turno deja casos sin revisar. Por eso la carga decide antes que la métrica, y `region` o `queue` solo dan contexto.",
        retrospective:
          "La capacidad decide si la cola se puede operar. El error clásico es maximizar recall@k y olvidar cuántas personas hay. Pregunta: con load=8 y capacity=10, ¿por qué aprueba aunque la precision no sea 1.0? En E3 llega un reporte con la capacidad vacía y otro con capacidad cero.",
        starterCode: {
          language: "python",
          title: "s34-t1-b-e2.py",
          code: `# CASO-LIM-034 · assess: ¿la cola cabe en el turno?
# DEFECT: la comparación está al revés y nadie revisa el rango de la precision
def assess(record: dict) -> str:
    required = {"case_id", "precision_at_k", "load", "capacity"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["load"] > record["capacity"] else "REJECT_QUEUE_OVERLOAD"

valid = {
    "case_id": "CASO-LIM-034-1B",
    "precision_at_k": 0.667,
    "load": 8,
    "capacity": 10,
    "region": "Lima-sintetica",
    "queue": "cola-revision-manana",
}
al_tope = {**valid, "load": 10}
sobrecarga = {**valid, "load": 50}
imposible = {**valid, "precision_at_k": 1.4}
incomplete = {**valid}
incomplete.pop("capacity")
print(*(assess(r) for r in (valid, al_tope, sobrecarga, imposible, incomplete)))
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t1-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "precision_at_k", "load", "capacity"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["load"] > record["capacity"]:
        return "REJECT_QUEUE_OVERLOAD"
    if not 0 <= record["precision_at_k"] <= 1:
        return "REJECT_PRECISION_RANGE"
    return "PASS"

valid = {
    "case_id": "CASO-LIM-034-1B",
    "precision_at_k": 0.667,
    "load": 8,
    "capacity": 10,
    "region": "Lima-sintetica",
    "queue": "cola-revision-manana",
}
al_tope = {**valid, "load": 10}
sobrecarga = {**valid, "load": 50}
imposible = {**valid, "precision_at_k": 1.4}
incomplete = {**valid}
incomplete.pop("capacity")
print(*(assess(r) for r in (valid, al_tope, sobrecarga, imposible, incomplete)))
`,
          output: `PASS PASS REJECT_QUEUE_OVERLOAD REJECT_PRECISION_RANGE MISSING:capacity`,
        },
      },
      {
        id: "S34-T1-B-E3",
        subtopicId: "S34-T1-B",
        kind: "transfer",
        title: "Fail-closed: REQUEST_CAPACITY",
        preamble:
          "- **Contexto:** sin capacidad documentada no puedes defender un umbral ante un equipo de tres analistas.\n- **Meta:** decidir CONTINUE, REJECT_QUEUE_OVERLOAD o REQUEST_CAPACITY en cinco reportes.\n- **Éxito:** `CONTINUE REJECT_QUEUE_OVERLOAD REQUEST_CAPACITY REQUEST_CAPACITY REJECT_QUEUE_OVERLOAD`.\n- **Límites:** no rellenes la capacidad con un valor por defecto; una capacidad 0 (feriado) es un dato, no una ausencia.",
        instruction:
          "1. Lee el DEFECT: el reporte incompleto sigue de largo y la comparación está al revés.\n2. Si `capacity` falta o es `None`, devuelve `REQUEST_CAPACITY`.\n3. Con el dato presente, rechaza si la carga supera la capacidad; si no, `CONTINUE`.\n4. Imprime las cinco decisiones y comprueba que `feriado` se rechaza en vez de pedir el dato.",
        hint: "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
        hints: [
          "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
          "En `feriado` la capacidad es 0 y la carga es 8: el dato existe y la cola no cabe.",
        ],
        edgeCases: [
          "`capacity` ausente y `capacity=None`",
          "`feriado`: capacity=0 con 8 alertas",
          "CASO-LIM-034-1B es sintético",
        ],
        tests: "Salida: `CONTINUE REJECT_QUEUE_OVERLOAD REQUEST_CAPACITY REQUEST_CAPACITY REJECT_QUEUE_OVERLOAD`.",
        feedback:
          "Pedir la capacidad es más seguro que suponer 100 alertas al día para tres analistas. Y un cero medido dice algo concreto: hoy nadie revisa, así que ninguna cola cabe.",
        retrospective:
          "Sin tope del turno no hay umbral que defender. El error clásico es seguir con el corte del notebook cuando falta el dato. Pregunta: ¿qué pasaría en `feriado` si tu código tratara el 0 como dato faltante? En T2-A la misma regla protege el plan del fold.",
        starterCode: {
          language: "python",
          title: "s34-t1-b-e3.py",
          code: `# CASO-LIM-034 · decide: seguir, rechazar o pedir la capacidad
# DEFECT: lo incompleto sigue de largo, un None se convierte en 0 y la comparación está al revés
def decide(record: dict) -> str:
    required = {"case_id", "load", "capacity"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["load"] > (record["capacity"] or 0) else "REJECT_QUEUE_OVERLOAD"

valid = {"case_id": "CASO-LIM-034-1B", "load": 8, "capacity": 10}
sobrecarga = {**valid, "load": 50}
sin_capacidad = {**valid}
sin_capacidad.pop("capacity")
capacidad_none = {**valid, "capacity": None}
feriado = {**valid, "capacity": 0}
print(*[decide(r) for r in (valid, sobrecarga, sin_capacidad, capacidad_none, feriado)])
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t1-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "load", "capacity"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "REQUEST_CAPACITY"
    return "REJECT_QUEUE_OVERLOAD" if record["load"] > record["capacity"] else "CONTINUE"

valid = {"case_id": "CASO-LIM-034-1B", "load": 8, "capacity": 10}
sobrecarga = {**valid, "load": 50}
sin_capacidad = {**valid}
sin_capacidad.pop("capacity")
capacidad_none = {**valid, "capacity": None}
feriado = {**valid, "capacity": 0}
print(*[decide(r) for r in (valid, sobrecarga, sin_capacidad, capacidad_none, feriado)])
`,
          output: `CONTINUE REJECT_QUEUE_OVERLOAD REQUEST_CAPACITY REQUEST_CAPACITY REJECT_QUEUE_OVERLOAD`,
        },
      },
      {
        id: "S34-T2-A-E1",
        subtopicId: "S34-T2-A",
        kind: "guided",
        title: "Plan CV-safe: not resample_global",
        preamble:
          "- **Contexto:** en `CASO-LIM-034-2A` documentas el peso de clase y el plan del fold antes de entrenar.\n- **Meta:** calcular la razón `n0/n1` y marcar qué planes remuestrean solo dentro de train.\n- **Éxito:** `por_fold` PASS 9.0, `todo_el_csv` REJECT_LEAKY_RESAMPLE 9.0 y `medio` PASS 2.5.\n- **Límites:** `resample_train_only` se deriva de `resample_global`; no lo escribas a mano ni toques el test del fold.",
        instruction:
          "1. Abre el starter: `resample_train_only` copia el flag global (DEFECT).\n2. Remuestrear solo en train es lo contrario de remuestrear todo: deriva un flag del otro.\n3. Deja la razón `n0 / n1` con división decimal.\n4. Ejecuta: `todo_el_csv` debe ser el único plan rechazado.",
        hint: "Busca el operador que invierte un booleano: `resample_train_only` es `True` justo cuando `resample_global` es `False`.",
        hints: [
          "Busca el operador que invierte un booleano: `resample_train_only` es `True` justo cuando `resample_global` es `False`.",
          "Con `//` el plan `medio` daría 2 en vez de 2.5 y el peso saldría corto.",
        ],
        edgeCases: [
          "`todo_el_csv`: remuestrea antes de separar y debe rechazarse",
          "`medio`: 30 negativos y 12 positivos, razón con decimales",
          "CASO-LIM-034-2A es sintético",
        ],
        tests: "Tres líneas: `por_fold` PASS 9.0, `todo_el_csv` REJECT_LEAKY_RESAMPLE 9.0, `medio` PASS 2.5.",
        feedback:
          "El flag «solo train» es la negación del remuestreo global. Con el plan `todo_el_csv`, copias de un mismo caso caen en train y en test, y la métrica de validación sale inflada.",
        retrospective:
          "Un booleano al revés convierte un plan seguro en una fuga, y el código corre sin avisar. Por eso lo pruebas con un plan de cada tipo. En E2 revisas planes escritos por otras personas.",
        starterCode: {
          language: "python",
          title: "s34-t2-a-e1.py",
          code: `# CASO-LIM-034-2A · peso de clase y plan del fold
def plan_de_fold(n0, n1, resample_global):
    return {
        "weight_ratio": n0 / n1,
        "resample_train_only": resample_global,  # DEFECT: dice lo contrario
    }

planes = {  # n0, n1, resample_global
    "por_fold": (9, 1, False),
    "todo_el_csv": (9, 1, True),
    "medio": (30, 12, False),
}
for nombre, datos in planes.items():
    plan = plan_de_fold(*datos)
    status = "PASS" if plan["resample_train_only"] else "REJECT_LEAKY_RESAMPLE"
    print("S34-T2-A", nombre, status, plan["weight_ratio"])
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t2-a-e1.py",
          code: `def plan_de_fold(n0, n1, resample_global):
    return {
        "weight_ratio": n0 / n1,
        "resample_train_only": not resample_global,
    }

planes = {  # n0, n1, resample_global
    "por_fold": (9, 1, False),
    "todo_el_csv": (9, 1, True),
    "medio": (30, 12, False),
}
for nombre, datos in planes.items():
    plan = plan_de_fold(*datos)
    status = "PASS" if plan["resample_train_only"] else "REJECT_LEAKY_RESAMPLE"
    print("S34-T2-A", nombre, status, plan["weight_ratio"])
`,
          output: `S34-T2-A por_fold PASS 9.0
S34-T2-A todo_el_csv REJECT_LEAKY_RESAMPLE 9.0
S34-T2-A medio PASS 2.5`,
        },
      },
      {
        id: "S34-T2-A-E2",
        subtopicId: "S34-T2-A",
        kind: "independent",
        title: "Assess: sin resample global",
        preamble:
          "- **Contexto:** el workbench revisa si un plan de fold se puede auditar: conteos `n0` y `n1` y política de remuestreo.\n- **Meta:** aprobar el plan seguro y separar tres problemas: remuestreo global, cero positivos y conteo ausente.\n- **Éxito:** `PASS REJECT_LEAKY_RESAMPLE REJECT_NO_MINORITY MISSING:n1`.\n- **Límites:** revisa lo que falta primero; no inventes el conteo de la minoría.",
        instruction:
          "1. Revisa el starter: aprueba el remuestreo global (DEFECT).\n2. Rechaza con `REJECT_LEAKY_RESAMPLE` cuando `resample_global` es `True`.\n3. Si `n1` vale 0, devuelve `REJECT_NO_MINORITY`: sin positivos no hay razón `n0/n1`.\n4. Mantén `MISSING:n1` e imprime las cuatro rutas.",
        hint: "El orden es: qué falta, si hay fuga, si hay positivos; lo que queda aprueba.",
        hints: [
          "El orden es: qué falta, si hay fuga, si hay positivos; lo que queda aprueba.",
          "`sin_minoria` trae `resample_global=False`; solo el conteo `n1` lo delata.",
        ],
        edgeCases: [
          "falta `n1`",
          "`sin_minoria`: n1=0, y `n0 / n1` lanzaría ZeroDivisionError",
          "CASO-LIM-034-2A es sintético",
        ],
        tests: "Salida: `PASS REJECT_LEAKY_RESAMPLE REJECT_NO_MINORITY MISSING:n1`.",
        feedback:
          "Que falte `n1` y que valga 0 son cosas distintas. En el primer caso alguien debe contar; en el segundo ya contó, y no hay positivos que pesar ni que repetir.",
        retrospective:
          "Sin conteos no se puede defender un peso ante auditoría. El error clásico es poner pesos «a ojo». Pregunta: si n0=n1, ¿qué razón obtienes y qué cambia al aplicarla? En E3 el conteo llega vacío.",
        starterCode: {
          language: "python",
          title: "s34-t2-a-e2.py",
          code: `# CASO-LIM-034 · assess: ¿el plan de fold es seguro y auditable?
# DEFECT: aprueba la fuga y no mira si hay positivos
def assess(record: dict) -> str:
    required = {"case_id", "n0", "n1", "resample_global"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["resample_global"] is True else "REJECT_LEAKY_RESAMPLE"

valid = {"case_id": "CASO-LIM-034-2A", "n0": 9, "n1": 1, "resample_global": False}
fuga = {**valid, "resample_global": True}
sin_minoria = {**valid, "n0": 10, "n1": 0}
incomplete = {**valid}
incomplete.pop("n1")
print(*(assess(r) for r in (valid, fuga, sin_minoria, incomplete)))
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t2-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "n0", "n1", "resample_global"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["resample_global"]:
        return "REJECT_LEAKY_RESAMPLE"
    if record["n1"] == 0:
        return "REJECT_NO_MINORITY"
    return "PASS"

valid = {"case_id": "CASO-LIM-034-2A", "n0": 9, "n1": 1, "resample_global": False}
fuga = {**valid, "resample_global": True}
sin_minoria = {**valid, "n0": 10, "n1": 0}
incomplete = {**valid}
incomplete.pop("n1")
print(*(assess(r) for r in (valid, fuga, sin_minoria, incomplete)))
`,
          output: `PASS REJECT_LEAKY_RESAMPLE REJECT_NO_MINORITY MISSING:n1`,
        },
      },
      {
        id: "S34-T2-A-E3",
        subtopicId: "S34-T2-A",
        kind: "transfer",
        title: "Fail-closed: REQUEST_WEIGHTS",
        preamble:
          "- **Contexto:** un reporte de modelo sin conteo de la minoría no se puede auditar en el workbench.\n- **Meta:** decidir CONTINUE, REJECT_LEAKY_RESAMPLE, REJECT_NO_MINORITY o REQUEST_WEIGHTS en cinco reportes.\n- **Éxito:** `CONTINUE REJECT_LEAKY_RESAMPLE REQUEST_WEIGHTS REQUEST_WEIGHTS REJECT_NO_MINORITY`.\n- **Límites:** no inventes `n1`; un `n1` ausente o `None` se pide, y un `n1` igual a 0 se rechaza.",
        instruction:
          "1. Lee el DEFECT: el reporte incompleto sigue de largo y la condición aprueba la fuga.\n2. Si `n1` falta o es `None`, devuelve `REQUEST_WEIGHTS`.\n3. Con datos completos, rechaza el remuestreo global y los planes sin positivos, como en E2.\n4. Imprime las cinco decisiones y compara `n1_none` con `n1_cero`.",
        hint: "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
        hints: [
          "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
          "`n1_cero` llega completo: pasa la revisión de faltantes y cae en `REJECT_NO_MINORITY`.",
        ],
        edgeCases: [
          "`n1` ausente y `n1=None`",
          "`n1_cero`: contaron y no hay positivos",
          "CASO-LIM-034-2A es sintético",
        ],
        tests: "Salida: `CONTINUE REJECT_LEAKY_RESAMPLE REQUEST_WEIGHTS REQUEST_WEIGHTS REJECT_NO_MINORITY`.",
        feedback:
          "`REQUEST_WEIGHTS` pide un conteo que nadie hizo. Rellenar n1=1 daría una razón inventada, y esa razón decidiría cuánto pesa cada error del modelo.",
        retrospective:
          "El error clásico es completar el conteo «para que corra». Pregunta: ¿qué métrica sale inflada con remuestreo global, la de train o la de validación? En T2-B la prevalencia, que sale de estos mismos conteos, cambia cómo se lee la precision.",
        starterCode: {
          language: "python",
          title: "s34-t2-a-e3.py",
          code: `# CASO-LIM-034 · decide: seguir, rechazar o pedir los conteos
# DEFECT: lo incompleto sigue de largo, None pasa por dato y la condición está al revés
def decide(record: dict) -> str:
    required = {"case_id", "n0", "n1", "resample_global"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["resample_global"] is True else "REJECT_LEAKY_RESAMPLE"

valid = {"case_id": "CASO-LIM-034-2A", "n0": 9, "n1": 1, "resample_global": False}
fuga = {**valid, "resample_global": True}
sin_n1 = {**valid}
sin_n1.pop("n1")
n1_none = {**valid, "n1": None}
n1_cero = {**valid, "n0": 10, "n1": 0}
print(*[decide(r) for r in (valid, fuga, sin_n1, n1_none, n1_cero)])
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t2-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "n0", "n1", "resample_global"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "REQUEST_WEIGHTS"
    if record["resample_global"]:
        return "REJECT_LEAKY_RESAMPLE"
    return "REJECT_NO_MINORITY" if record["n1"] == 0 else "CONTINUE"

valid = {"case_id": "CASO-LIM-034-2A", "n0": 9, "n1": 1, "resample_global": False}
fuga = {**valid, "resample_global": True}
sin_n1 = {**valid}
sin_n1.pop("n1")
n1_none = {**valid, "n1": None}
n1_cero = {**valid, "n0": 10, "n1": 0}
print(*[decide(r) for r in (valid, fuga, sin_n1, n1_none, n1_cero)])
`,
          output: `CONTINUE REJECT_LEAKY_RESAMPLE REQUEST_WEIGHTS REQUEST_WEIGHTS REJECT_NO_MINORITY`,
        },
      },
      {
        id: "S34-T2-B-E1",
        subtopicId: "S34-T2-B",
        kind: "guided",
        title: "Prevalencia baja: accuracy no basta",
        preamble:
          "- **Contexto:** en `CASO-LIM-034-2B` hay 25 positivos de 1000 y el panel ejecutivo celebra un 97.5 % de accuracy.\n- **Meta:** calcular la prevalencia, la accuracy de decir siempre «no» y si la accuracy basta, en tres colas.\n- **Éxito:** `rara` 0.025 0.975 False, `pareja` 0.5 0.5 True y `frecuente` 0.9 0.1 False.\n- **Límites:** calcula `accuracy_enough` con la regla del lab; no lo escribas a mano.",
        instruction:
          "1. Abre el starter: `accuracy_enough` siempre vale `True` (DEFECT).\n2. La regla del lab: la accuracy basta solo si predecir siempre la clase más frecuente acierta como mucho 0.6.\n3. La clase más frecuente puede ser la positiva: usa el mayor entre la prevalencia y su complemento.\n4. Ejecuta y compara las tres colas con **Éxito**.",
        hint: "La accuracy de decir siempre la clase más frecuente es `max(prevalence, 1 - prevalence)`.",
        hints: [
          "La accuracy de decir siempre la clase más frecuente es `max(prevalence, 1 - prevalence)`.",
          "En `frecuente` decir siempre «no» acierta 0.1, pero decir siempre «sí» acierta 0.9: si solo miras `all_neg_acc`, esa cola engaña.",
        ],
        edgeCases: [
          "`pareja`: mitad y mitad, donde la accuracy sí informa",
          "`frecuente`: la clase dominante es la positiva",
          "CASO-LIM-034-2B es sintético",
        ],
        tests: "Tres líneas: `rara` 0.025 0.975 False, `pareja` 0.5 0.5 True, `frecuente` 0.9 0.1 False.",
        feedback:
          "Con prevalencia 0.025, decir siempre «no» acierta 0.975 sin priorizar a nadie. La accuracy informa algo cuando ninguna clase domina, como en `pareja`.",
        retrospective:
          "La respuesta sale de la prevalencia y no del nombre de la cola. El error clásico es fijarse solo en la clase rara y olvidar que la dominante puede ser la positiva. En E2 revisas reportes que ya traen el flag.",
        starterCode: {
          language: "python",
          title: "s34-t2-b-e1.py",
          code: `# CASO-LIM-034-2B · prevalencia y accuracy que engaña
def revisar(pos, n):
    prevalence = pos / n
    all_neg_acc = 1 - prevalence
    accuracy_enough = True  # DEFECT: no mira los datos
    return prevalence, all_neg_acc, accuracy_enough

colas = {"rara": (25, 1000), "pareja": (500, 1000), "frecuente": (900, 1000)}
for nombre, (pos, n) in colas.items():
    prevalence, all_neg_acc, accuracy_enough = revisar(pos, n)
    print("S34-T2-B", nombre, round(prevalence, 3), round(all_neg_acc, 3), accuracy_enough)
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t2-b-e1.py",
          code: `def revisar(pos, n):
    prevalence = pos / n
    all_neg_acc = 1 - prevalence
    accuracy_enough = max(prevalence, all_neg_acc) <= 0.6
    return prevalence, all_neg_acc, accuracy_enough

colas = {"rara": (25, 1000), "pareja": (500, 1000), "frecuente": (900, 1000)}
for nombre, (pos, n) in colas.items():
    prevalence, all_neg_acc, accuracy_enough = revisar(pos, n)
    print("S34-T2-B", nombre, round(prevalence, 3), round(all_neg_acc, 3), accuracy_enough)
`,
          output: `S34-T2-B rara 0.025 0.975 False
S34-T2-B pareja 0.5 0.5 True
S34-T2-B frecuente 0.9 0.1 False`,
        },
      },
      {
        id: "S34-T2-B-E2",
        subtopicId: "S34-T2-B",
        kind: "independent",
        title: "Assess: base rate honesta",
        preamble:
          "- **Contexto:** el reporte del trimestre 2024-Q3 (sintético) describe una cola de clase rara y debe traer la prevalencia sin darse por contento con la accuracy.\n- **Meta:** aprobar el reporte correcto y separar la accuracy «suficiente», la prevalencia mal escrita y el dato ausente.\n- **Éxito:** `PASS REJECT_PREVALENCE_BLIND REJECT_PREVALENCE_RANGE MISSING:prevalence`.\n- **Límites:** revisa lo que falta primero; `period` y `region` no deciden; `all_neg_acc` sola tampoco.",
        instruction:
          "1. Revisa el starter: aprueba el reporte que se conforma con la accuracy (DEFECT).\n2. Rechaza con `REJECT_PREVALENCE_BLIND` si `accuracy_enough` es `True`.\n3. En esta cola la prevalencia va entre 0 y 0.5, sin incluir los bordes. Si no, devuelve `REJECT_PREVALENCE_RANGE`.\n4. Mantén `MISSING:prevalence` e imprime las cuatro rutas.",
        hint: "`en_porcentaje` escribió 2.5 en lugar de 0.025: es el mismo dato en otra unidad.",
        hints: [
          "`en_porcentaje` escribió 2.5 en lugar de 0.025: es el mismo dato en otra unidad.",
          "Python permite encadenar la comparación: `0 < x < 0.5`.",
        ],
        edgeCases: [
          "falta `prevalence`",
          "`en_porcentaje`: 2.5 no es una fracción",
          "CASO-LIM-034-2B es sintético",
        ],
        tests: "Salida: `PASS REJECT_PREVALENCE_BLIND REJECT_PREVALENCE_RANGE MISSING:prevalence`.",
        feedback:
          "Un 2.5 donde va 0.025 multiplica por cien la clase positiva. El control de rango lo detecta antes de que alguien compare la precision de dos trimestres con ese número.",
        retrospective:
          "La prevalencia acompaña a la precision en cada reporte. Omitirla hace «ganar» a un modelo por un cambio de población. Pregunta: ¿por qué `all_neg_acc` no basta para aprobar el reporte? En E3 la prevalencia llega vacía y también en cero.",
        starterCode: {
          language: "python",
          title: "s34-t2-b-e2.py",
          code: `# CASO-LIM-034 · assess: ¿el reporte trae una prevalencia usable?
# DEFECT: aprueba el reporte que se conforma con la accuracy y no revisa el rango
def assess(record: dict) -> str:
    required = {"case_id", "prevalence", "all_neg_acc", "accuracy_enough"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["accuracy_enough"] is True else "REJECT_PREVALENCE_BLIND"

valid = {
    "case_id": "CASO-LIM-034-2B",
    "prevalence": 0.025,
    "all_neg_acc": 0.975,
    "accuracy_enough": False,
    "period": "2024-Q3-sintetico",
    "region": "Lima-sintetica",
}
panel = {**valid, "accuracy_enough": True}
en_porcentaje = {**valid, "prevalence": 2.5}
incomplete = {**valid}
incomplete.pop("prevalence")
print(*(assess(r) for r in (valid, panel, en_porcentaje, incomplete)))
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t2-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "prevalence", "all_neg_acc", "accuracy_enough"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["accuracy_enough"]:
        return "REJECT_PREVALENCE_BLIND"
    return "PASS" if 0 < record["prevalence"] < 0.5 else "REJECT_PREVALENCE_RANGE"

valid = {
    "case_id": "CASO-LIM-034-2B",
    "prevalence": 0.025,
    "all_neg_acc": 0.975,
    "accuracy_enough": False,
    "period": "2024-Q3-sintetico",
    "region": "Lima-sintetica",
}
panel = {**valid, "accuracy_enough": True}
en_porcentaje = {**valid, "prevalence": 2.5}
incomplete = {**valid}
incomplete.pop("prevalence")
print(*(assess(r) for r in (valid, panel, en_porcentaje, incomplete)))
`,
          output: `PASS REJECT_PREVALENCE_BLIND REJECT_PREVALENCE_RANGE MISSING:prevalence`,
        },
      },
      {
        id: "S34-T2-B-E3",
        subtopicId: "S34-T2-B",
        kind: "transfer",
        title: "Fail-closed: REQUEST_BASE_RATE",
        preamble:
          "- **Contexto:** compliance no acepta un informe de cola sin prevalencia ni con la accuracy declarada «suficiente».\n- **Meta:** decidir CONTINUE, REJECT_PREVALENCE_BLIND, REJECT_PREVALENCE_RANGE o REQUEST_BASE_RATE en cinco reportes.\n- **Éxito:** `CONTINUE REJECT_PREVALENCE_BLIND REQUEST_BASE_RATE REQUEST_BASE_RATE REJECT_PREVALENCE_RANGE`.\n- **Límites:** no inventes una prevalencia de 0.5; ausente o `None` se pide, y un 0.0 medido se rechaza.",
        instruction:
          "1. Lee el DEFECT: el reporte incompleto sigue de largo y la condición está al revés.\n2. Si `prevalence` falta o es `None`, devuelve `REQUEST_BASE_RATE`.\n3. Con el dato presente, aplica las dos reglas de E2.\n4. Imprime las cinco decisiones y comprueba que `cero` no pide el dato otra vez.",
        hint: "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
        hints: [
          "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
          "Una prevalencia de 0.0 dice que no hubo positivos: el dato existe, pero con él no se puede calcular recall.",
        ],
        edgeCases: [
          "`prevalence` ausente y `prevalence=None`",
          "`cero`: prevalencia 0.0 medida",
          "CASO-LIM-034-2B es sintético",
        ],
        tests: "Salida: `CONTINUE REJECT_PREVALENCE_BLIND REQUEST_BASE_RATE REQUEST_BASE_RATE REJECT_PREVALENCE_RANGE`.",
        feedback:
          "Una frase para tu portafolio: «Con prevalencia 2.5 %, predecir siempre no-revisar da 97.5 % de accuracy y no prioriza a nadie».",
        retrospective:
          "Callar la prevalencia impide saber si cambió el modelo o la población. El error clásico es dejar el umbral fijo cuando la población cambia. Pregunta: si la prevalencia cae y el umbral se mantiene, ¿la precision sube o baja? En T3-A miras el score como probabilidad.",
        starterCode: {
          language: "python",
          title: "s34-t2-b-e3.py",
          code: `# CASO-LIM-034 · decide: seguir, rechazar o pedir la prevalencia
# DEFECT: lo incompleto sigue de largo, None pasa por dato y la condición está al revés
def decide(record: dict) -> str:
    required = {"case_id", "prevalence", "accuracy_enough"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["accuracy_enough"] is True else "REJECT_PREVALENCE_BLIND"

valid = {"case_id": "CASO-LIM-034-2B", "prevalence": 0.025, "accuracy_enough": False}
panel = {**valid, "accuracy_enough": True}
sin_prevalencia = {**valid}
sin_prevalencia.pop("prevalence")
prevalencia_none = {**valid, "prevalence": None}
cero = {**valid, "prevalence": 0.0}
print(*[decide(r) for r in (valid, panel, sin_prevalencia, prevalencia_none, cero)])
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t2-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "prevalence", "accuracy_enough"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "REQUEST_BASE_RATE"
    if record["accuracy_enough"]:
        return "REJECT_PREVALENCE_BLIND"
    return "CONTINUE" if 0 < record["prevalence"] < 0.5 else "REJECT_PREVALENCE_RANGE"

valid = {"case_id": "CASO-LIM-034-2B", "prevalence": 0.025, "accuracy_enough": False}
panel = {**valid, "accuracy_enough": True}
sin_prevalencia = {**valid}
sin_prevalencia.pop("prevalence")
prevalencia_none = {**valid, "prevalence": None}
cero = {**valid, "prevalence": 0.0}
print(*[decide(r) for r in (valid, panel, sin_prevalencia, prevalencia_none, cero)])
`,
          output: `CONTINUE REJECT_PREVALENCE_BLIND REQUEST_BASE_RATE REQUEST_BASE_RATE REJECT_PREVALENCE_RANGE`,
        },
      },
      {
        id: "S34-T3-A-E1",
        subtopicId: "S34-T3-A",
        kind: "guided",
        title: "Brier medio del set, no de un punto",
        preamble:
          "- **Contexto:** en `CASO-LIM-034-3A` evalúas si el score se puede leer como probabilidad.\n- **Meta:** calcular el Brier medio de tres sets y comparar la media de `p` con la frecuencia observada.\n- **Éxito:** `parejo` PASS 0.25, `confiado` REJECT_UNCALIBRATED 0.325 y `disperso` REJECT_UNCALIBRATED 0.175.\n- **Límites:** el Brier promedia todo el set, no el primer caso; no cambies los umbrales 0.25 y 0.1. El 0.25 es el Brier de responder siempre 0.5 y el 0.1 es una tolerancia: los dos son topes del laboratorio. Con una clase rara, compara el Brier con el de responder siempre la prevalencia; con 0.025, esa constante ya da 0.024.",
        instruction:
          "1. Abre el starter: el Brier usa solo el primer caso (DEFECT).\n2. Promedia `(p − y)²` sobre todos los pares con `zip`.\n3. Deja `mean_p` y `freq` como están: aquí el set completo funciona como un solo bin.\n4. Compara `disperso` con `parejo`: tiene mejor Brier y aun así se rechaza.",
        hint: "Suma los cuadrados de todos los pares y divide entre la cantidad de casos.",
        hints: [
          "Suma los cuadrados de todos los pares y divide entre la cantidad de casos.",
          "Eleva la diferencia al cuadrado: con el valor absoluto, `parejo` daría 0.5 y no 0.25.",
        ],
        edgeCases: [
          "`parejo`: el primer caso solo ya da 0.25, así que no delata el error",
          "`disperso`: Brier 0.175 con mean_p 0.5 y freq 0.25",
          "CASO-LIM-034-3A es sintético",
        ],
        tests: "Tres líneas: `parejo` PASS 0.25, `confiado` REJECT_UNCALIBRATED 0.325, `disperso` REJECT_UNCALIBRATED 0.175.",
        feedback:
          "`disperso` tiene el Brier más bajo y su media (0.5) dobla la frecuencia real (0.25). Mirar un solo número lo habría aprobado.",
        retrospective:
          "El Brier se promedia sobre el set completo. El error clásico es elegir el caso que luce bien. Pregunta: con ps=[0.5,0.5] y ys=[0,1], ¿por qué da 0.25 y no 0? En E2 el reporte ya trae los números y tú decides.",
        starterCode: {
          language: "python",
          title: "s34-t3-a-e1.py",
          code: `# CASO-LIM-034-3A · Brier medio y calibración del set
def revisar(ps, ys):
    brier = (ps[0] - ys[0]) ** 2  # DEFECT: ignora los demás casos
    mean_p = sum(ps) / len(ps)
    freq = sum(ys) / len(ys)
    return brier, mean_p, freq

sets = {
    "parejo": ([0.5, 0.5], [0, 1]),
    "confiado": ([0.9, 0.8, 0.9, 0.8], [1, 0, 1, 0]),
    "disperso": ([0.1, 0.2, 0.8, 0.9], [0, 0, 0, 1]),
}
for nombre, (ps, ys) in sets.items():
    brier, mean_p, freq = revisar(ps, ys)
    ok = brier <= 0.25 and abs(mean_p - freq) <= 0.1
    status = "PASS" if ok else "REJECT_UNCALIBRATED"
    print("S34-T3-A", nombre, status, round(brier, 3), "mean_p", round(mean_p, 2), "freq", freq)
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t3-a-e1.py",
          code: `def revisar(ps, ys):
    brier = sum((p - y) ** 2 for p, y in zip(ps, ys)) / len(ps)
    mean_p = sum(ps) / len(ps)
    freq = sum(ys) / len(ys)
    return brier, mean_p, freq

sets = {
    "parejo": ([0.5, 0.5], [0, 1]),
    "confiado": ([0.9, 0.8, 0.9, 0.8], [1, 0, 1, 0]),
    "disperso": ([0.1, 0.2, 0.8, 0.9], [0, 0, 0, 1]),
}
for nombre, (ps, ys) in sets.items():
    brier, mean_p, freq = revisar(ps, ys)
    ok = brier <= 0.25 and abs(mean_p - freq) <= 0.1
    status = "PASS" if ok else "REJECT_UNCALIBRATED"
    print("S34-T3-A", nombre, status, round(brier, 3), "mean_p", round(mean_p, 2), "freq", freq)
`,
          output: `S34-T3-A parejo PASS 0.25 mean_p 0.5 freq 0.5
S34-T3-A confiado REJECT_UNCALIBRATED 0.325 mean_p 0.85 freq 0.5
S34-T3-A disperso REJECT_UNCALIBRATED 0.175 mean_p 0.5 freq 0.25`,
        },
      },
      {
        id: "S34-T3-A-E2",
        subtopicId: "S34-T3-A",
        kind: "independent",
        title: "Assess: Brier y bin alineados",
        preamble:
          "- **Contexto:** el workbench exige Brier y un bin de reliability antes de leer el score como probabilidad.\n- **Meta:** aprobar solo si el Brier es ≤ 0.25 **y** la distancia `|mean_p − freq|` es ≤ 0.1.\n- **Éxito:** `PASS REJECT_UNCALIBRATED REJECT_UNCALIBRATED MISSING:brier`.\n- **Límites:** revisa lo que falta primero; ninguna de las dos condiciones aprueba por sí sola.",
        instruction:
          "1. Revisa el starter: aprueba justo los reportes desalineados (DEFECT).\n2. Exige las dos condiciones de **Meta** a la vez.\n3. Mantén `MISSING:brier`.\n4. Imprime las cuatro rutas y explica qué condición falla en cada rechazo.",
        hint: "Une las dos condiciones con `and`; con `or`, un reporte aprobaría con la mitad del trabajo.",
        hints: [
          "Une las dos condiciones con `and`; con `or`, un reporte aprobaría con la mitad del trabajo.",
          "`desalineado` tiene buen Brier y `brier_alto` tiene el bin alineado: cada uno prueba una condición.",
        ],
        edgeCases: [
          "`desalineado`: Brier 0.2 y distancia 0.3",
          "`brier_alto`: Brier 0.4 y distancia 0",
          "CASO-LIM-034-3A es sintético",
        ],
        tests: "Salida: `PASS REJECT_UNCALIBRATED REJECT_UNCALIBRATED MISSING:brier`.",
        feedback:
          "Un bin alineado con Brier alto y un Brier bajo con el bin desalineado son fallos distintos: el primero no separa los casos, el segundo exagera la probabilidad.",
        retrospective:
          "El contrato pide los dos números porque cada uno esconde algo. Pregunta: con brier=0.1, mean_p=0.5 y freq=0.45, ¿qué ruta imprime y qué dato te lo asegura? En E3 aparece un Brier de 0.0 medido, y otro que nadie midió.",
        starterCode: {
          language: "python",
          title: "s34-t3-a-e2.py",
          code: `# CASO-LIM-034 · assess: ¿se puede leer el score como probabilidad?
# DEFECT: aprueba lo desalineado y no mira el Brier
def assess(record: dict) -> str:
    required = {"case_id", "brier", "mean_p", "freq"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if abs(record["mean_p"] - record["freq"]) > 0.3 else "REJECT_UNCALIBRATED"

valid = {"case_id": "CASO-LIM-034-3A", "brier": 0.1, "mean_p": 0.5, "freq": 0.45}
desalineado = {**valid, "brier": 0.2, "mean_p": 0.9, "freq": 0.6}
brier_alto = {**valid, "brier": 0.4, "freq": 0.5}
incomplete = {**valid}
incomplete.pop("brier")
print(*(assess(r) for r in (valid, desalineado, brier_alto, incomplete)))
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t3-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "brier", "mean_p", "freq"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["brier"] <= 0.25 and abs(record["mean_p"] - record["freq"]) <= 0.1
    return "PASS" if ok else "REJECT_UNCALIBRATED"

valid = {"case_id": "CASO-LIM-034-3A", "brier": 0.1, "mean_p": 0.5, "freq": 0.45}
desalineado = {**valid, "brier": 0.2, "mean_p": 0.9, "freq": 0.6}
brier_alto = {**valid, "brier": 0.4, "freq": 0.5}
incomplete = {**valid}
incomplete.pop("brier")
print(*(assess(r) for r in (valid, desalineado, brier_alto, incomplete)))
`,
          output: `PASS REJECT_UNCALIBRATED REJECT_UNCALIBRATED MISSING:brier`,
        },
      },
      {
        id: "S34-T3-A-E3",
        subtopicId: "S34-T3-A",
        kind: "transfer",
        title: "Fail-closed: REQUEST_BRIER",
        preamble:
          "- **Contexto:** sin Brier en el reporte no hay evidencia de que el score se pueda leer como probabilidad.\n- **Meta:** decidir CONTINUE, REJECT_UNCALIBRATED o REQUEST_BRIER en cinco reportes.\n- **Éxito:** `CONTINUE REJECT_UNCALIBRATED REQUEST_BRIER REQUEST_BRIER CONTINUE`.\n- **Límites:** no inventes un Brier de 0.0; un 0.0 que alguien midió sí es un dato.",
        instruction:
          "1. Lee el DEFECT: el reporte incompleto sigue de largo y la condición está al revés.\n2. Si `brier` falta o es `None`, devuelve `REQUEST_BRIER`.\n3. Con el dato presente, aplica las dos condiciones de E2.\n4. Imprime las cinco decisiones y comprueba que `perfecto` continúa.",
        hint: "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
        hints: [
          "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
          "`perfecto` trae Brier 0.0, mean_p 1.0 y freq 1.0: cumple las dos condiciones.",
        ],
        edgeCases: [
          "`brier` ausente y `brier=None`",
          "`perfecto`: Brier 0.0 medido sobre casos con p=1 y y=1",
          "CASO-LIM-034-3A es sintético",
        ],
        tests: "Salida: `CONTINUE REJECT_UNCALIBRATED REQUEST_BRIER REQUEST_BRIER CONTINUE`.",
        feedback:
          "Una frase para tu portafolio: «El score ordena revisión humana; no afirma culpa ni parentesco». Rellenar con 0.0 un Brier que nadie midió convierte la falta de evidencia en la mejor nota posible.",
        retrospective:
          "Un cero medido y un dato ausente llevan a decisiones opuestas. El error clásico es rellenar con 0.0 para pasar el control. Pregunta: ¿qué sospecharías de un Brier de 0.0 medido sobre tres casos? En T3-B ajustas el calibrador en un holdout.",
        starterCode: {
          language: "python",
          title: "s34-t3-a-e3.py",
          code: `# CASO-LIM-034 · decide: seguir, rechazar o pedir el Brier
# DEFECT: lo incompleto sigue de largo, None pasa por dato y la condición está al revés
def decide(record: dict) -> str:
    required = {"case_id", "brier", "mean_p", "freq"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if abs(record["mean_p"] - record["freq"]) > 0.3 else "REJECT_UNCALIBRATED"

valid = {"case_id": "CASO-LIM-034-3A", "brier": 0.1, "mean_p": 0.5, "freq": 0.45}
desalineado = {**valid, "brier": 0.2, "mean_p": 0.9, "freq": 0.6}
sin_brier = {**valid}
sin_brier.pop("brier")
brier_none = {**valid, "brier": None}
perfecto = {**valid, "brier": 0.0, "mean_p": 1.0, "freq": 1.0}
print(*[decide(r) for r in (valid, desalineado, sin_brier, brier_none, perfecto)])
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t3-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "brier", "mean_p", "freq"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "REQUEST_BRIER"
    ok = record["brier"] <= 0.25 and abs(record["mean_p"] - record["freq"]) <= 0.1
    return "CONTINUE" if ok else "REJECT_UNCALIBRATED"

valid = {"case_id": "CASO-LIM-034-3A", "brier": 0.1, "mean_p": 0.5, "freq": 0.45}
desalineado = {**valid, "brier": 0.2, "mean_p": 0.9, "freq": 0.6}
sin_brier = {**valid}
sin_brier.pop("brier")
brier_none = {**valid, "brier": None}
perfecto = {**valid, "brier": 0.0, "mean_p": 1.0, "freq": 1.0}
print(*[decide(r) for r in (valid, desalineado, sin_brier, brier_none, perfecto)])
`,
          output: `CONTINUE REJECT_UNCALIBRATED REQUEST_BRIER REQUEST_BRIER CONTINUE`,
        },
      },
      {
        id: "S34-T3-B-E1",
        subtopicId: "S34-T3-B",
        kind: "guided",
        title: "Mapa afín en holdout (no solo clip)",
        preamble:
          "- **Contexto:** en `CASO-LIM-034-3B` aplicas tres calibradores guardados a los mismos scores crudos.\n- **Meta:** calcular `cal_i = clip(a·x + b)` con los coeficientes de cada calibrador.\n- **Éxito:** `holdout_v1` PASS [1.0, 0.0, 0.42], `holdout_v2` PASS [0.95, 0.1, 0.4] y `train_in_sample` REJECT_IN_SAMPLE_CAL [1.0, 0.0, 0.34].\n- **Límites:** recortar sin aplicar `a` y `b` no calibra; no redondees dentro de la función, solo al imprimir.",
        instruction:
          "1. Abre el starter: `calibrar` recorta el score y olvida los coeficientes (DEFECT).\n2. Aplica la recta `a * x + b` a cada score y recorta el resultado entre 0 y 1.\n3. Deja el control del nombre del set como está.\n4. Ejecuta: si los tres calibradores dan la misma lista, todavía no usas `a` ni `b`.",
        hint: "Primero la recta y después el recorte: `min(1.0, max(0.0, ...))` va por fuera.",
        hints: [
          "Primero la recta y después el recorte: `min(1.0, max(0.0, ...))` va por fuera.",
          "Con `holdout_v2`, 1.5 pasa a 0.95 sin tocar el borde; si recortas antes de aplicar la recta, sale 0.7.",
        ],
        edgeCases: [
          "1.5 y -0.2 están fuera de [0, 1] antes de calibrar",
          "`train_in_sample`: la cuenta sale, pero el set de ajuste no vale",
          "CASO-LIM-034-3B es sintético",
        ],
        tests: "Tres líneas: `holdout_v1` PASS [1.0, 0.0, 0.42], `holdout_v2` PASS [0.95, 0.1, 0.4], `train_in_sample` REJECT_IN_SAMPLE_CAL [1.0, 0.0, 0.34].",
        feedback:
          "El recorte solo acota el rango: que un score esté entre 0 y 1 no lo hace una probabilidad. Los coeficientes son los que acercan el score a la frecuencia observada.",
        retrospective:
          "La recta cambia la escala y el recorte la acota, en ese orden. Pregunta: con raw=1.5, a=0.8 y b=0.1, ¿por qué el resultado es 1.0 y no 1.3? En E2 ya no revisas la cuenta, sino dónde se ajustó el calibrador.",
        starterCode: {
          language: "python",
          title: "s34-t3-b-e1.py",
          code: `# CASO-LIM-034-3B · mapa afín recortado, con tres calibradores guardados
def calibrar(raw, a, b):
    return [min(1.0, max(0.0, x)) for x in raw]  # DEFECT: no usa los coeficientes

raw = [1.5, -0.2, 0.4]
calibradores = {
    "holdout_v1": (0.8, 0.1),
    "holdout_v2": (0.5, 0.2),
    "train_in_sample": (1.6, -0.3),
}
for nombre, (a, b) in calibradores.items():
    cal = calibrar(raw, a, b)
    status = "PASS" if nombre.startswith("holdout") else "REJECT_IN_SAMPLE_CAL"
    print("S34-T3-B", nombre, status, [round(p, 2) for p in cal])
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t3-b-e1.py",
          code: `def calibrar(raw, a, b):
    return [min(1.0, max(0.0, a * x + b)) for x in raw]

raw = [1.5, -0.2, 0.4]
calibradores = {
    "holdout_v1": (0.8, 0.1),
    "holdout_v2": (0.5, 0.2),
    "train_in_sample": (1.6, -0.3),
}
for nombre, (a, b) in calibradores.items():
    cal = calibrar(raw, a, b)
    status = "PASS" if nombre.startswith("holdout") else "REJECT_IN_SAMPLE_CAL"
    print("S34-T3-B", nombre, status, [round(p, 2) for p in cal])
`,
          output: `S34-T3-B holdout_v1 PASS [1.0, 0.0, 0.42]
S34-T3-B holdout_v2 PASS [0.95, 0.1, 0.4]
S34-T3-B train_in_sample REJECT_IN_SAMPLE_CAL [1.0, 0.0, 0.34]`,
        },
      },
      {
        id: "S34-T3-B-E2",
        subtopicId: "S34-T3-B",
        kind: "independent",
        title: "Assess: calibrator_set holdout",
        preamble:
          "- **Contexto:** el reporte del workbench nombra el set donde se ajustó el calibrador y trae los scores antes y después.\n- **Meta:** aprobar solo calibradores ajustados en un `holdout` y con una salida por cada entrada.\n- **Éxito:** `PASS REJECT_IN_SAMPLE_CAL REJECT_IN_SAMPLE_CAL REJECT_LENGTH_MISMATCH MISSING:calibrator_set`.\n- **Límites:** revisa lo que falta primero; el test final tampoco vale para ajustar.",
        instruction:
          "1. Revisa el starter: aprueba el calibrador ajustado en train (DEFECT).\n2. Acepta solo sets cuyo nombre empiece por `holdout`; el resto recibe `REJECT_IN_SAMPLE_CAL`.\n3. Si `raw` y `cal` tienen distinta longitud, devuelve `REJECT_LENGTH_MISMATCH`: se perdió algún caso.\n4. Mantén `MISSING:calibrator_set` e imprime las cinco rutas.",
        hint: "Describe lo permitido, no lo prohibido: `startswith(\"holdout\")` también rechaza `test_final`.",
        hints: [
          "Describe lo permitido, no lo prohibido: `startswith(\"holdout\")` también rechaza `test_final`.",
          "`cortado` pasa el control del nombre; compara `len(raw)` con `len(cal)`.",
        ],
        edgeCases: [
          "`en_test`: ajustó en el test final, donde debía medir",
          "`cortado`: dos scores de entrada y uno de salida",
          "CASO-LIM-034-3B es sintético",
        ],
        tests: "Salida: `PASS REJECT_IN_SAMPLE_CAL REJECT_IN_SAMPLE_CAL REJECT_LENGTH_MISMATCH MISSING:calibrator_set`.",
        feedback:
          "Comparar con `\"train_in_sample\"` dejaría pasar `test_final`, que también mide donde ajustó. La lista de lo permitido es más corta y cubre los casos que todavía no imaginas.",
        retrospective:
          "El nombre del set es la evidencia de dónde se ajustó. El error clásico es prohibir solo el fallo que ya viste. Pregunta: ¿qué cambia si alguien nombra `holdout_v1` a su train? En E3 el nombre llega vacío.",
        starterCode: {
          language: "python",
          title: "s34-t3-b-e2.py",
          code: `# CASO-LIM-034 · assess: ¿dónde se ajustó el calibrador?
# DEFECT: aprueba el ajuste en train y no compara longitudes
def assess(record: dict) -> str:
    required = {"case_id", "raw", "cal", "calibrator_set"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["calibrator_set"] == "train_in_sample" else "REJECT_IN_SAMPLE_CAL"

valid = {"case_id": "CASO-LIM-034-3B", "raw": [0.2, 0.8], "cal": [0.26, 0.74], "calibrator_set": "holdout_v1"}
en_train = {**valid, "calibrator_set": "train_in_sample"}
en_test = {**valid, "calibrator_set": "test_final"}
cortado = {**valid, "cal": [0.26]}
incomplete = {**valid}
incomplete.pop("calibrator_set")
print(*(assess(r) for r in (valid, en_train, en_test, cortado, incomplete)))
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t3-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "raw", "cal", "calibrator_set"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if not record["calibrator_set"].startswith("holdout"):
        return "REJECT_IN_SAMPLE_CAL"
    return "PASS" if len(record["raw"]) == len(record["cal"]) else "REJECT_LENGTH_MISMATCH"

valid = {"case_id": "CASO-LIM-034-3B", "raw": [0.2, 0.8], "cal": [0.26, 0.74], "calibrator_set": "holdout_v1"}
en_train = {**valid, "calibrator_set": "train_in_sample"}
en_test = {**valid, "calibrator_set": "test_final"}
cortado = {**valid, "cal": [0.26]}
incomplete = {**valid}
incomplete.pop("calibrator_set")
print(*(assess(r) for r in (valid, en_train, en_test, cortado, incomplete)))
`,
          output: `PASS REJECT_IN_SAMPLE_CAL REJECT_IN_SAMPLE_CAL REJECT_LENGTH_MISMATCH MISSING:calibrator_set`,
        },
      },
      {
        id: "S34-T3-B-E3",
        subtopicId: "S34-T3-B",
        kind: "transfer",
        title: "Fail-closed: REQUEST_CAL_SET",
        preamble:
          "- **Contexto:** el README debe decir *dónde se ajusta* el calibrador y *dónde se mide* el Brier, y que son sets distintos.\n- **Meta:** decidir CONTINUE, REJECT_IN_SAMPLE_CAL o REQUEST_CAL_SET en cinco reportes.\n- **Éxito:** `CONTINUE REJECT_IN_SAMPLE_CAL REJECT_IN_SAMPLE_CAL REQUEST_CAL_SET REQUEST_CAL_SET`.\n- **Límites:** el set de ajuste y el de medición no pueden ser el mismo; un set ausente o `None` se pide.",
        instruction:
          "1. Lee el DEFECT: el reporte incompleto sigue de largo y la condición está al revés.\n2. Si `calibrator_set` falta o es `None`, devuelve `REQUEST_CAL_SET`.\n3. Rechaza si el ajuste no fue en un `holdout`, y también si `brier_set` es ese mismo set.\n4. Imprime las cinco decisiones y explica por qué se rechaza `mide_donde_ajusta`.",
        hint: "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
        hints: [
          "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
          "`mide_donde_ajusta` usa `holdout_v1` para las dos cosas: el nombre es válido y la medición sigue siendo sobre los mismos casos.",
        ],
        edgeCases: [
          "`calibrator_set` ausente y `calibrator_set=None`",
          "`mide_donde_ajusta`: mismo set para ajustar y medir",
          "CASO-LIM-034-3B es sintético",
        ],
        tests: "Salida: `CONTINUE REJECT_IN_SAMPLE_CAL REJECT_IN_SAMPLE_CAL REQUEST_CAL_SET REQUEST_CAL_SET`.",
        feedback:
          "La política en una línea: «El calibrador se ajusta en holdout_vN y el Brier se mide en otro set». En la teoría viste el costo de saltársela: 0.143 en train y 0.277 en casos nuevos.",
        retrospective:
          "Un holdout deja de servir como prueba en cuanto lo usas para ajustar. El error clásico es reportar el Brier del mismo set. Pregunta: ¿qué umbral de T4 elegirías con probabilidades demasiado confiadas? En T4-A buscas ese umbral por costo.",
        starterCode: {
          language: "python",
          title: "s34-t3-b-e3.py",
          code: `# CASO-LIM-034 · decide: seguir, rechazar o pedir el set de ajuste
# DEFECT: lo incompleto sigue de largo y la condición aprueba el ajuste en train
def decide(record: dict) -> str:
    required = {"case_id", "calibrator_set", "brier_set"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["calibrator_set"] == "train_in_sample" else "REJECT_IN_SAMPLE_CAL"

valid = {"case_id": "CASO-LIM-034-3B", "calibrator_set": "holdout_v1", "brier_set": "prueba_v1"}
en_train = {**valid, "calibrator_set": "train_in_sample"}
mide_donde_ajusta = {**valid, "brier_set": "holdout_v1"}
sin_set = {**valid}
sin_set.pop("calibrator_set")
set_none = {**valid, "calibrator_set": None}
print(*[decide(r) for r in (valid, en_train, mide_donde_ajusta, sin_set, set_none)])
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t3-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "calibrator_set", "brier_set"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "REQUEST_CAL_SET"
    if not record["calibrator_set"].startswith("holdout"):
        return "REJECT_IN_SAMPLE_CAL"
    return "REJECT_IN_SAMPLE_CAL" if record["brier_set"] == record["calibrator_set"] else "CONTINUE"

valid = {"case_id": "CASO-LIM-034-3B", "calibrator_set": "holdout_v1", "brier_set": "prueba_v1"}
en_train = {**valid, "calibrator_set": "train_in_sample"}
mide_donde_ajusta = {**valid, "brier_set": "holdout_v1"}
sin_set = {**valid}
sin_set.pop("calibrator_set")
set_none = {**valid, "calibrator_set": None}
print(*[decide(r) for r in (valid, en_train, mide_donde_ajusta, sin_set, set_none)])
`,
          output: `CONTINUE REJECT_IN_SAMPLE_CAL REJECT_IN_SAMPLE_CAL REQUEST_CAL_SET REQUEST_CAL_SET`,
        },
      },
      {
        id: "S34-T4-A-E1",
        subtopicId: "S34-T4-A",
        kind: "guided",
        title: "Búsqueda de thr por costo y capacidad",
        preamble:
          "- **Contexto:** en `CASO-LIM-034-4A` eliges el umbral de tres turnos con c_fp=2 y c_fn=10.\n- **Meta:** buscar el umbral de menor costo entre los que caben en la capacidad de cada turno.\n- **Éxito:** `manana` thr 0.6 costo 0, `reducido` thr 0.9 costo 10 y `tarde` thr 0.55 costo 2, los tres con PASS.\n- **Límites:** no escribas ningún umbral a mano: los tres turnos usan la misma función.",
        instruction:
          "1. Abre el starter: `choose_thr` devuelve 0.5 sin mirar los datos (DEFECT).\n2. Recorre los valores de `scores` como candidatos y pide a `evaluar` su carga y su costo.\n3. Descarta los que mandan más casos que la capacidad.\n4. Devuelve el candidato de menor costo y compara los tres turnos con **Éxito**.",
        hint: "Guarda el mejor umbral y el mejor costo hasta el momento; empieza con `float(\"inf\")` para que el primer candidato que cabe siempre gane.",
        hints: [
          "Guarda el mejor umbral y el mejor costo hasta el momento; empieza con `float(\"inf\")` para que el primer candidato que cabe siempre gane.",
          "Si `reducido` te da 0.6, falta el filtro de capacidad. Si `tarde` te da 0.9, revisa qué costo multiplica a FP y cuál a FN.",
        ],
        edgeCases: [
          "`reducido`: cabe un solo caso, así que se pierde un positivo",
          "`tarde`: con capacidad de sobra conviene aceptar un FP para no perder a nadie",
          "CASO-LIM-034-4A es sintético",
        ],
        tests: "Tres líneas con PASS: `manana` 0.6 / 2 / 0, `reducido` 0.9 / 1 / 10, `tarde` 0.55 / 3 / 2 (thr, n_review, cost).",
        feedback:
          "El 0.5 manda tres casos en los tres turnos: no cabe en `manana` ni en `reducido`, y en `tarde` coincide por suerte con el costo mínimo. La búsqueda se adapta a cada turno.",
        retrospective:
          "La misma función da tres umbrales porque cambian la capacidad y las etiquetas. Pregunta: si c_fn baja de 10 a 1, ¿qué le pasa al umbral de `tarde`? En E2 revisas reportes de umbral escritos por otros equipos.",
        starterCode: {
          language: "python",
          title: "s34-t4-a-e1.py",
          code: `# CASO-LIM-034-4A · umbral por costo y capacidad
def evaluar(scores, labels, thr, c_fp, c_fn):
    pred = [1 if s >= thr else 0 for s in scores]
    fp = sum(p == 1 and y == 0 for p, y in zip(pred, labels))
    fn = sum(p == 0 and y == 1 for p, y in zip(pred, labels))
    return sum(pred), fp * c_fp + fn * c_fn

def choose_thr(scores, labels, c_fp, c_fn, capacity):
    return 0.5  # DEFECT: umbral fijo, sin búsqueda

scores = [0.1, 0.55, 0.6, 0.9]
c_fp, c_fn = 2, 10
turnos = {  # labels, capacity
    "manana": ([0, 0, 1, 1], 2),
    "reducido": ([0, 0, 1, 1], 1),
    "tarde": ([0, 1, 0, 1], 4),
}
for nombre, (labels, capacity) in turnos.items():
    thr = choose_thr(scores, labels, c_fp, c_fn, capacity)
    n_review, cost = evaluar(scores, labels, thr, c_fp, c_fn)
    status = "PASS" if n_review <= capacity else "REJECT_FIXED_THR"
    print("S34-T4-A thr-v1", nombre, status, "thr", thr, "n_review", n_review, "cost", cost)
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t4-a-e1.py",
          code: `def evaluar(scores, labels, thr, c_fp, c_fn):
    pred = [1 if s >= thr else 0 for s in scores]
    fp = sum(p == 1 and y == 0 for p, y in zip(pred, labels))
    fn = sum(p == 0 and y == 1 for p, y in zip(pred, labels))
    return sum(pred), fp * c_fp + fn * c_fn

def choose_thr(scores, labels, c_fp, c_fn, capacity):
    best_thr, best_cost = None, float("inf")
    for thr in sorted(set(scores)):
        n_review, cost = evaluar(scores, labels, thr, c_fp, c_fn)
        if n_review <= capacity and cost < best_cost:
            best_thr, best_cost = thr, cost
    return best_thr

scores = [0.1, 0.55, 0.6, 0.9]
c_fp, c_fn = 2, 10
turnos = {  # labels, capacity
    "manana": ([0, 0, 1, 1], 2),
    "reducido": ([0, 0, 1, 1], 1),
    "tarde": ([0, 1, 0, 1], 4),
}
for nombre, (labels, capacity) in turnos.items():
    thr = choose_thr(scores, labels, c_fp, c_fn, capacity)
    n_review, cost = evaluar(scores, labels, thr, c_fp, c_fn)
    status = "PASS" if n_review <= capacity else "REJECT_FIXED_THR"
    print("S34-T4-A thr-v1", nombre, status, "thr", thr, "n_review", n_review, "cost", cost)
`,
          output: `S34-T4-A thr-v1 manana PASS thr 0.6 n_review 2 cost 0
S34-T4-A thr-v1 reducido PASS thr 0.9 n_review 1 cost 10
S34-T4-A thr-v1 tarde PASS thr 0.55 n_review 3 cost 2`,
        },
      },
      {
        id: "S34-T4-A-E2",
        subtopicId: "S34-T4-A",
        kind: "independent",
        title: "Assess: thr-v* con cost documentado",
        preamble:
          "- **Contexto:** el equipo `cola-relaciones` de Lima cambia de versión el umbral cuando cambian los costos o el número de analistas.\n- **Meta:** aprobar umbrales con versión `thr-v*`, con costo documentado y que caben en la capacidad.\n- **Éxito:** `PASS REJECT_FIXED_THR REJECT_FIXED_THR REJECT_QUEUE_OVERLOAD MISSING:cost`.\n- **Límites:** revisa lo que falta primero; un costo de 0 es válido; el nombre debe empezar por `thr-v`.",
        instruction:
          "1. Revisa el starter: aprueba el umbral por defecto (DEFECT).\n2. Rechaza con `REJECT_FIXED_THR` todo `thr_id` que no empiece por `thr-v`.\n3. Si `n_review` supera `capacity`, devuelve `REJECT_QUEUE_OVERLOAD`, el código de T1-B.\n4. Mantén `MISSING:cost` e imprime las cinco rutas.",
        hint: "Describe lo permitido con `startswith(\"thr-v\")`; comparar con `\"default\"` dejaría pasar `corte_nuevo`.",
        hints: [
          "Describe lo permitido con `startswith(\"thr-v\")`; comparar con `\"default\"` dejaría pasar `corte_nuevo`.",
          "El reporte válido tiene `cost=0`: si escribes `if record[\"cost\"]`, lo tratas como si faltara.",
        ],
        edgeCases: [
          "`valid`: costo 0, el mejor posible",
          "`sin_version`: thr_id `corte_nuevo`",
          "CASO-LIM-034-4A es sintético",
        ],
        tests: "Salida: `PASS REJECT_FIXED_THR REJECT_FIXED_THR REJECT_QUEUE_OVERLOAD MISSING:cost`.",
        feedback:
          "`thr-v1` y `thr-v2` permiten volver atrás cuando el equipo pasa de 10 a 6 analistas. Un umbral sin versión no dice cuándo se eligió ni con qué costos.",
        retrospective:
          "La versión une el corte con los costos y la capacidad que lo justifican. Pregunta: si la capacidad baja de 3 a 2, ¿el reporte `thr-v1` sigue aprobando? En E3 el costo llega vacío.",
        starterCode: {
          language: "python",
          title: "s34-t4-a-e2.py",
          code: `# CASO-LIM-034 · assess: ¿el umbral tiene versión y cabe en el turno?
# DEFECT: aprueba el umbral por defecto y no mira la capacidad
def assess(record: dict) -> str:
    required = {"case_id", "thr", "n_review", "capacity", "thr_id", "cost"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["thr_id"] == "default" else "REJECT_FIXED_THR"

valid = {
    "case_id": "CASO-LIM-034-4A",
    "thr": 0.6,
    "n_review": 2,
    "capacity": 2,
    "thr_id": "thr-v1",
    "cost": 0,
    "team": "cola-relaciones",
    "region": "Lima-sintetica",
}
por_defecto = {**valid, "thr": 0.5, "thr_id": "default"}
sin_version = {**valid, "thr_id": "corte_nuevo"}
no_cabe = {**valid, "thr": 0.55, "n_review": 3, "cost": 2}
incomplete = {**valid}
incomplete.pop("cost")
print(*(assess(r) for r in (valid, por_defecto, sin_version, no_cabe, incomplete)))
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t4-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "thr", "n_review", "capacity", "thr_id", "cost"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if not record["thr_id"].startswith("thr-v"):
        return "REJECT_FIXED_THR"
    return "PASS" if record["n_review"] <= record["capacity"] else "REJECT_QUEUE_OVERLOAD"

valid = {
    "case_id": "CASO-LIM-034-4A",
    "thr": 0.6,
    "n_review": 2,
    "capacity": 2,
    "thr_id": "thr-v1",
    "cost": 0,
    "team": "cola-relaciones",
    "region": "Lima-sintetica",
}
por_defecto = {**valid, "thr": 0.5, "thr_id": "default"}
sin_version = {**valid, "thr_id": "corte_nuevo"}
no_cabe = {**valid, "thr": 0.55, "n_review": 3, "cost": 2}
incomplete = {**valid}
incomplete.pop("cost")
print(*(assess(r) for r in (valid, por_defecto, sin_version, no_cabe, incomplete)))
`,
          output: `PASS REJECT_FIXED_THR REJECT_FIXED_THR REJECT_QUEUE_OVERLOAD MISSING:cost`,
        },
      },
      {
        id: "S34-T4-A-E3",
        subtopicId: "S34-T4-A",
        kind: "transfer",
        title: "Fail-closed: REQUEST_COST_MATRIX",
        preamble:
          "- **Contexto:** un auditor no acepta «el 0.5 de la librería» sin costos ni versión.\n- **Meta:** decidir CONTINUE, REJECT_FIXED_THR o REQUEST_COST_MATRIX en cinco reportes.\n- **Éxito:** `CONTINUE REJECT_FIXED_THR REQUEST_COST_MATRIX REQUEST_COST_MATRIX CONTINUE`.\n- **Límites:** no supongas c_fp=c_fn=1; un costo ausente o `None` se pide, y un costo 0 es un resultado.",
        instruction:
          "1. Lee el DEFECT: el reporte incompleto sigue de largo y la condición aprueba el umbral por defecto.\n2. Si `cost` falta o es `None`, devuelve `REQUEST_COST_MATRIX`.\n3. Con el dato presente, exige un `thr_id` con versión.\n4. Imprime las cinco decisiones y comprueba que `costo_cero` continúa.",
        hint: "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
        hints: [
          "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
          "`costo_cero` es el mejor resultado posible: ningún FP y ningún FN.",
        ],
        edgeCases: [
          "`cost` ausente y `cost=None`",
          "`costo_cero`: la búsqueda separó todos los casos",
          "CASO-LIM-034-4A es sintético",
        ],
        tests: "Salida: `CONTINUE REJECT_FIXED_THR REQUEST_COST_MATRIX REQUEST_COST_MATRIX CONTINUE`.",
        feedback:
          "Una frase para el auditor: «El umbral minimiza el costo de los errores entre los que caben en el turno, y quedó guardado como thr-v1 con esos costos».",
        retrospective:
          "Sin costos, un umbral es solo un número. El error clásico es pedir el dato cuando el costo vale 0, porque Python trata el 0 como falso. Pregunta: si la capacidad cae a la mitad, ¿guardas `thr-v2` o editas `thr-v1`? En T4-B decides qué hacer cerca del corte.",
        starterCode: {
          language: "python",
          title: "s34-t4-a-e3.py",
          code: `# CASO-LIM-034 · decide: seguir, rechazar o pedir los costos
# DEFECT: lo incompleto sigue de largo, None pasa por dato y la condición está al revés
def decide(record: dict) -> str:
    required = {"case_id", "thr", "thr_id", "cost"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["thr_id"] == "default" else "REJECT_FIXED_THR"

valid = {"case_id": "CASO-LIM-034-4A", "thr": 0.9, "thr_id": "thr-v1", "cost": 10}
por_defecto = {**valid, "thr": 0.5, "thr_id": "default"}
sin_costo = {**valid}
sin_costo.pop("cost")
costo_none = {**valid, "cost": None}
costo_cero = {**valid, "thr": 0.6, "cost": 0}
print(*[decide(r) for r in (valid, por_defecto, sin_costo, costo_none, costo_cero)])
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t4-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "thr", "thr_id", "cost"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "REQUEST_COST_MATRIX"
    return "CONTINUE" if record["thr_id"].startswith("thr-v") else "REJECT_FIXED_THR"

valid = {"case_id": "CASO-LIM-034-4A", "thr": 0.9, "thr_id": "thr-v1", "cost": 10}
por_defecto = {**valid, "thr": 0.5, "thr_id": "default"}
sin_costo = {**valid}
sin_costo.pop("cost")
costo_none = {**valid, "cost": None}
costo_cero = {**valid, "thr": 0.6, "cost": 0}
print(*[decide(r) for r in (valid, por_defecto, sin_costo, costo_none, costo_cero)])
`,
          output: `CONTINUE REJECT_FIXED_THR REQUEST_COST_MATRIX REQUEST_COST_MATRIX CONTINUE`,
        },
      },
      {
        id: "S34-T4-B-E1",
        subtopicId: "S34-T4-B",
        kind: "guided",
        title: "Banda gris: devolver abstain",
        preamble:
          "- **Contexto:** en `CASO-LIM-034-4B` hay scores dentro de la banda low=0.3, high=0.7 que no deben entrar forzados a la cola.\n- **Meta:** implementar `decide()` con las tres salidas skip, abstain y review, bordes incluidos en la banda.\n- **Éxito:** `S34-T4-B PASS skip abstain abstain abstain review` y `forzados []`.\n- **Límites:** no devuelvas 0, 1 ni `review` en la zona gris; no cambies los bordes.",
        instruction:
          "1. Abre el starter: dentro de la banda devuelve la salida equivocada (DEFECT).\n2. Haz que la banda tenga su propia respuesta, distinta de las otras dos.\n3. Mantén estrictas las comparaciones `< low` y `> high`: 0.3 y 0.7 pertenecen a la banda.\n4. Ejecuta y comprueba que `forzados` queda vacío.",
        hint: "Las dos primeras ramas ya están bien; falla lo que ocurre cuando ninguna se cumple.",
        hints: [
          "Las dos primeras ramas ya están bien; falla lo que ocurre cuando ninguna se cumple.",
          "Si 0.3 sale como `skip` o 0.7 como `review`, cambiaste `<` por `<=` o `>` por `>=`.",
        ],
        edgeCases: [
          "0.3 y 0.7: los bordes se quedan en la banda",
          "0.5: el centro, donde el score no distingue nada",
          "CASO-LIM-034-4B es sintético",
        ],
        tests: "Dos líneas: `S34-T4-B PASS skip abstain abstain abstain review` y `forzados []`.",
        feedback:
          "Mandar 0.5 a revisión llena la cola y finge certeza. Al abstenerse, el caso va a una segunda mirada sin que el sistema haya opinado.",
        retrospective:
          "La zona gris no es «casi revisar». El error clásico es empujar toda la banda hacia un lado. Pregunta: ¿qué bordes elegirías si el equipo solo pudiera dar segunda mirada a dos casos por día? En E2 revisas decisiones ya registradas.",
        starterCode: {
          language: "python",
          title: "s34-t4-b-e1.py",
          code: `# CASO-LIM-034-4B · banda de abstención
def decide(score, low=0.3, high=0.7):
    if score < low:
        return "skip"
    if score > high:
        return "review"
    return "review"  # DEFECT: la banda gris no tiene respuesta propia

scores = [0.1, 0.3, 0.5, 0.7, 0.9]
rutas = [decide(s) for s in scores]
forzados = [s for s, r in zip(scores, rutas) if 0.3 <= s <= 0.7 and r != "abstain"]
print("S34-T4-B", "PASS" if not forzados else "REJECT_FORCE_LABEL", *rutas)
print("forzados", forzados)
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t4-b-e1.py",
          code: `def decide(score, low=0.3, high=0.7):
    if score < low:
        return "skip"
    if score > high:
        return "review"
    return "abstain"

scores = [0.1, 0.3, 0.5, 0.7, 0.9]
rutas = [decide(s) for s in scores]
forzados = [s for s, r in zip(scores, rutas) if 0.3 <= s <= 0.7 and r != "abstain"]
print("S34-T4-B", "PASS" if not forzados else "REJECT_FORCE_LABEL", *rutas)
print("forzados", forzados)
`,
          output: `S34-T4-B PASS skip abstain abstain abstain review
forzados []`,
        },
      },
      {
        id: "S34-T4-B-E2",
        subtopicId: "S34-T4-B",
        kind: "independent",
        title: "Assess: abstain en banda documentada",
        preamble:
          "- **Contexto:** el workbench audita decisiones ya registradas contra la banda low/high de cada reporte.\n- **Meta:** aprobar solo si la decisión es la que da la banda; cualquier otra recibe `REJECT_FORCE_LABEL`.\n- **Éxito:** `PASS PASS REJECT_FORCE_LABEL REJECT_FORCE_LABEL MISSING:low`.\n- **Límites:** revisa lo que falta primero; usa los `low` y `high` del reporte, no 0.3 y 0.7 fijos.",
        instruction:
          "1. Revisa el starter: aprueba la etiqueta forzada (DEFECT).\n2. Calcula la decisión esperada con `score`, `low` y `high`, como en E1.\n3. Aprueba si coincide con `decision`.\n4. Mantén `MISSING:low` e imprime las cinco rutas.",
        hint: "Guarda la esperada en una variable (`skip`, `review` o `abstain`) y compárala con la registrada.",
        hints: [
          "Guarda la esperada en una variable (`skip`, `review` o `abstain`) y compárala con la registrada.",
          "`descartado` registró `skip` en plena banda: comparar solo con `\"force_1\"` lo dejaría pasar.",
        ],
        edgeCases: [
          "`fuera`: score 0.9 con `review`, correcto aunque no sea abstain",
          "`descartado`: skip con score 0.5, un caso gris que se perdió",
          "CASO-LIM-034-4B es sintético",
        ],
        tests: "Salida: `PASS PASS REJECT_FORCE_LABEL REJECT_FORCE_LABEL MISSING:low`.",
        feedback:
          "Descartar un caso gris también es forzar: el sistema decidió «no» donde no podía distinguir. La auditoría compara con lo que da la banda y no con una lista de errores conocidos.",
        retrospective:
          "En la banda documentada, `force_1` y `skip` rompen la misma promesa. El error clásico es «mejor decidir algo» para el dashboard. Pregunta: si falta `low`, ¿por qué no puedes ni aprobar ni rechazar? En E3 `low` llega vacío y también en cero.",
        starterCode: {
          language: "python",
          title: "s34-t4-b-e2.py",
          code: `# CASO-LIM-034 · assess: ¿la decisión es la que da la banda?
# DEFECT: aprueba la etiqueta forzada
def assess(record: dict) -> str:
    required = {"case_id", "score", "low", "high", "decision"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["decision"] == "force_1" else "REJECT_FORCE_LABEL"

valid = {"case_id": "CASO-LIM-034-4B", "score": 0.5, "low": 0.3, "high": 0.7, "decision": "abstain"}
fuera = {**valid, "score": 0.9, "decision": "review"}
forzado = {**valid, "decision": "force_1"}
descartado = {**valid, "decision": "skip"}
incomplete = {**valid}
incomplete.pop("low")
print(*(assess(r) for r in (valid, fuera, forzado, descartado, incomplete)))
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t4-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", "score", "low", "high", "decision"}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["score"] < record["low"]:
        esperada = "skip"
    elif record["score"] > record["high"]:
        esperada = "review"
    else:
        esperada = "abstain"
    return "PASS" if record["decision"] == esperada else "REJECT_FORCE_LABEL"

valid = {"case_id": "CASO-LIM-034-4B", "score": 0.5, "low": 0.3, "high": 0.7, "decision": "abstain"}
fuera = {**valid, "score": 0.9, "decision": "review"}
forzado = {**valid, "decision": "force_1"}
descartado = {**valid, "decision": "skip"}
incomplete = {**valid}
incomplete.pop("low")
print(*(assess(r) for r in (valid, fuera, forzado, descartado, incomplete)))
`,
          output: `PASS PASS REJECT_FORCE_LABEL REJECT_FORCE_LABEL MISSING:low`,
        },
      },
      {
        id: "S34-T4-B-E3",
        subtopicId: "S34-T4-B",
        kind: "transfer",
        title: "Fail-closed: REQUEST_ABSTAIN_BAND",
        preamble:
          "- **Contexto:** cierras el proyecto CP-N3-B: sin banda documentada no puedes prometer que nadie recibe una etiqueta forzada.\n- **Meta:** decidir CONTINUE, REJECT_FORCE_LABEL o REQUEST_ABSTAIN_BAND en cinco reportes que registran scores grises.\n- **Éxito:** `CONTINUE REJECT_FORCE_LABEL REQUEST_ABSTAIN_BAND REQUEST_ABSTAIN_BAND CONTINUE`.\n- **Límites:** todos los scores de este ejercicio están en la banda, así que la única decisión correcta es `abstain`; un `low` de 0.0 es un borde válido.",
        instruction:
          "1. Lee el DEFECT: el reporte incompleto sigue de largo y la condición aprueba la etiqueta forzada.\n2. Si `low` falta o es `None`, devuelve `REQUEST_ABSTAIN_BAND`.\n3. Con la banda completa, `abstain` continúa y cualquier otra decisión recibe `REJECT_FORCE_LABEL`.\n4. Imprime las cinco decisiones y comprueba que `low_cero` continúa.",
        hint: "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
        hints: [
          "`record.get(clave) is None` es cierto si la clave no está y también si su valor es `None`; con un 0 es falso.",
          "`low_cero` define una banda de 0.0 a 0.7: el equipo decidió no descartar a nadie sin mirarlo.",
        ],
        edgeCases: [
          "`low` ausente y `low=None`",
          "`low_cero`: el borde vale 0.0",
          "CASO-LIM-034-4B es sintético",
        ],
        tests: "Salida: `CONTINUE REJECT_FORCE_LABEL REQUEST_ABSTAIN_BAND REQUEST_ABSTAIN_BAND CONTINUE`.",
        feedback:
          "La abstención sostiene la promesa del workbench: el score prioriza a quién mira una persona y no emite un veredicto de fraude.",
        retrospective:
          "Con esto cierras CP-N3-B: una cola ordenada para humanos, con su umbral y su banda. El error clásico es cerrar el caso con una etiqueta para el dashboard. Pregunta: ¿qué anotarías en el README junto a `thr-v1` y la banda de abstención?",
        starterCode: {
          language: "python",
          title: "s34-t4-b-e3.py",
          code: `# CASO-LIM-034 · decide: seguir, rechazar o pedir la banda
# DEFECT: lo incompleto sigue de largo, None pasa por dato y la condición está al revés
def decide(record: dict) -> str:
    required = {"case_id", "score", "low", "high", "decision"}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["decision"] == "force_1" else "REJECT_FORCE_LABEL"

valid = {"case_id": "CASO-LIM-034-4B", "score": 0.5, "low": 0.3, "high": 0.7, "decision": "abstain"}
forzado = {**valid, "decision": "force_1"}
sin_low = {**valid}
sin_low.pop("low")
low_none = {**valid, "low": None}
low_cero = {**valid, "low": 0.0}
print(*[decide(r) for r in (valid, forzado, sin_low, low_none, low_cero)])
`,
        },
        solutionCode: {
          language: "python",
          title: "s34-t4-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", "score", "low", "high", "decision"}
    missing = sorted(k for k in required if record.get(k) is None)
    if missing:
        return "REQUEST_ABSTAIN_BAND"
    return "CONTINUE" if record["decision"] == "abstain" else "REJECT_FORCE_LABEL"

valid = {"case_id": "CASO-LIM-034-4B", "score": 0.5, "low": 0.3, "high": 0.7, "decision": "abstain"}
forzado = {**valid, "decision": "force_1"}
sin_low = {**valid}
sin_low.pop("low")
low_none = {**valid, "low": None}
low_cero = {**valid, "low": 0.0}
print(*[decide(r) for r in (valid, forzado, sin_low, low_none, low_cero)])
`,
          output: `CONTINUE REJECT_FORCE_LABEL REQUEST_ABSTAIN_BAND REQUEST_ABSTAIN_BAND CONTINUE`,
        },
      },
    ],
  },
  youDo: {
    title: "Workbench: métricas + thr versionado + abstain (cierre CP-N3-B)",
    context:
      "Integra, sobre el mini-set sintético `CASO-LIM-034` de Red Andina, el flujo completo del Relationship Investigation Workbench que **cierra CP-N3-B**. Partes de cinco scores del baseline de S33 y sus etiquetas `needs_review`. El flujo es: (1) confusión y F1, (2) precision@k bajo capacidad, (3) Brier y `reliability_bin`, (4) `thr-v1` por costo y capacidad, y (5) `decide()` con abstención. El umbral sale de tu búsqueda y no del demo de cuatro puntos: con otros scores y otras etiquetas, el 0.6 de T4-A ya no es el mejor. El reporte no acusa a nadie: que dos registros coincidan **no** prueba parentesco ni fraude.",
    objectives: [
      "Calcular confusión (TP/FP/FN/TN), precision, recall y F1 con el umbral elegido por búsqueda",
      "Reportar precision@k bajo capacidad y respetar n_review ≤ CAPACITY",
      "Calcular el Brier medio y un bin de reliability (mean_p vs. frecuencia observada)",
      "Elegir thr-v1 por costo y capacidad, sin escribir 0.5 ni copiar 0.6, y aplicar la banda de abstención en 0.55",
    ],
    requirements: [
      "El reporte publica precision, recall y F1 junto a la accuracy, de modo que `accuracy_only` se calcula y da False",
      "Las únicas decisiones posibles son skip, abstain y review; el reporte no lleva ninguna etiqueta de fraude",
      "thr_id versionado (thr-v*) con su costo; `choose_thr` encuentra el umbral con capacidad 2 y también con capacidad 3",
      "Incluir el Brier y al menos un reliability_bin en el reporte",
      "Datos sintéticos CASO-LIM-034; comentarios en español profesional",
      "n_review ≤ CAPACITY y decision_sample == abstain para score 0.55 en banda 0.3–0.7",
      "Un README con tres casos de borde y lo que hace tu código en cada uno: cola que no cabe, score justo en el borde de la banda y dato ausente",
    ],
    starterCode: `# Workbench CP-N3-B — CASO-LIM-034 (sintético Red Andina)
# Flujo: confusión → precision@k → Brier/reliability → thr-v* → abstain
# Hay cuatro DEFECT marcados en el código; corrígelos hasta que pasen los assert.
# Los datos son sintéticos: el score ordena revisión humana y no prueba fraude.

SCORES = [0.1, 0.4, 0.55, 0.6, 0.9]
LABELS = [0, 0, 1, 0, 1]  # needs_review sintético (no es etiqueta de fraude)
CAPACITY = 2
C_FP, C_FN = 2, 10
LOW, HIGH = 0.3, 0.7


def confusion_counts(y, pred):
    tp = sum(a == 1 and b == 1 for a, b in zip(y, pred))
    fp = sum(a == 0 and b == 1 for a, b in zip(y, pred))
    fn = sum(a == 1 and b == 0 for a, b in zip(y, pred))
    tn = sum(a == 0 and b == 0 for a, b in zip(y, pred))
    return {"tp": tp, "fp": fp, "fn": fn, "tn": tn}


def precision_recall_f1(tp, fp, fn):
    p = tp / (tp + fp) if (tp + fp) else 0.0
    r = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = 2 * p * r / (p + r) if (p + r) else 0.0
    return {"precision": p, "recall": r, "f1": f1}


def precision_at_k(labels_ranked, k):
    return sum(labels_ranked[:k]) / k if k else 0.0


def brier_mean(ps, ys):
    return sum((p - y) ** 2 for p, y in zip(ps, ys)) / len(ps)


def reliability_bin(ps, ys, lo, hi):
    pair = [(p, y) for p, y in zip(ps, ys) if lo <= p < hi or p == hi == 1.0]
    if not pair:
        return None
    mean_p = sum(p for p, _ in pair) / len(pair)
    freq = sum(y for _, y in pair) / len(pair)
    return {"mean_p": round(mean_p, 3), "freq": round(freq, 3), "n": len(pair)}


def choose_thr(scores, labels, c_fp, c_fn, capacity):
    # DEFECT: umbral fijo; busca el de menor costo entre los que caben
    thr = 0.5
    pred = [1 if s >= thr else 0 for s in scores]
    fp = sum(p == 1 and y == 0 for p, y in zip(pred, labels))
    fn = sum(p == 0 and y == 1 for p, y in zip(pred, labels))
    return thr, fp * c_fp + fn * c_fn


def decide(score, low=LOW, high=HIGH):
    if score < low:
        return "skip"
    if score > high:
        return "review"
    return "review"  # DEFECT: la banda gris no tiene respuesta propia


def accuracy_only(metrics):
    """True si el reporte no trae nada más que la accuracy."""
    return set(metrics) <= {"accuracy"}


def build_workbench_report(scores, labels, capacity=CAPACITY):
    thr, cost = choose_thr(scores, labels, C_FP, C_FN, capacity)
    pred = [1 if s >= thr else 0 for s in scores]
    ranked = [lab for _, lab in sorted(zip(scores, labels), key=lambda t: -t[0])]
    conf = confusion_counts(labels, pred)
    accuracy = (conf["tp"] + conf["tn"]) / len(labels)
    metrics = {"accuracy": accuracy}  # DEFECT: faltan precision, recall y F1
    return {
        "case": "CASO-LIM-034",
        "confusion": conf,
        "metrics": metrics,
        "accuracy_only": accuracy_only(metrics),
        "precision_at_k": precision_at_k(ranked, capacity),
        "brier": round(brier_mean(scores, labels), 4),
        "reliability_bin": reliability_bin(scores, labels, 0.5, 1.0),
        "thr": thr,
        "thr_id": "default",  # DEFECT: un umbral sin versión no se puede auditar
        "cost": cost,
        "capacity": capacity,
        "n_review": sum(pred),
        "n_abstain": sum(decide(s) == "abstain" for s in scores),
        "decision_sample": decide(0.55),
    }


if __name__ == "__main__":
    report = build_workbench_report(SCORES, LABELS)
    report_3 = build_workbench_report(SCORES, LABELS, capacity=3)
    for r in (report, report_3):
        assert r["n_review"] <= r["capacity"], "la cola no cabe en el turno"
    assert report["thr"] != report_3["thr"], "con capacidad para un caso más, el mejor umbral cambia"
    assert (report["cost"], report_3["cost"]) == (10, 2), "hay un umbral más barato que cabe"
    assert report["accuracy_only"] is False, "publica precision, recall y F1"
    assert str(report["thr_id"]).startswith("thr-v"), "versiona el umbral"
    assert [decide(s) for s in (LOW, 0.55, HIGH)] == ["abstain"] * 3, "la banda incluye sus bordes"
    assert report["reliability_bin"] is not None, "falta el bin de reliability"
    for key, value in report.items():
        print(key, value)
`,
    portfolioNote:
      "Cierre de CP-N3-B: adjunta el `thr-v1` que devuelva tu búsqueda sobre los cinco scores, su costo, la capacidad 2 y un `reliability_bin` o el Brier. Escribe además un párrafo en español profesional que explique que el score prioriza revisión humana y no prueba fraude ni parentesco. Agrega una limitación: elegiste y mediste el umbral en los mismos cinco casos, así que su costo es optimista. Anota también cuántos casos caen en la banda: con estos cinco scores son tres. Sumados al caso de la cola son cuatro revisiones para una capacidad de 2, y ese límite hay que decirlo. En S35 conectarás este reporte con la explicación de cada score y la equidad por slice.",
    rubric: [
      { criterion: "Reporte completo: matriz, P/R/F1, precision@k, Brier y bin, umbral con versión y banda de abstención", weight: "25%" },
      { criterion: "Correctitud técnica de confusión, Brier y choose_thr por búsqueda, con capacidad 2 y con capacidad 3", weight: "20%" },
      { criterion: "Privacidad: sin datos personales reales, sin secretos y sin inferir fraude ni parentesco", weight: "20%" },
      { criterion: "Tres casos de borde documentados en el README: cola que no cabe, borde de la banda y dato ausente", weight: "15%" },
      { criterion: "Código legible, con la capacidad y los costos como parámetros y no como números sueltos", weight: "10%" },
      { criterion: "Documentación en español profesional", weight: "10%" },
    ],
    retrospective:
      "Antes de marcar listo: (1) ¿qué umbral devolvió tu búsqueda con capacidad 2, cuál con capacidad 3 y por qué cambia? (2) ¿Qué comprueba el bin de reliability que el Brier no dice, y qué comprueba `decision_sample` en 0.55? (3) Escribe para el README una frase que otra persona pueda verificar, por ejemplo: «La cola respeta la capacidad de 2 casos y usa `thr-v1`, con costo documentado».",
  },
  selfCheck: {
    questions: [
      {
        question: "Con desbalance fuerte en una cola de revisión, conviene priorizar:",
        options: ["Accuracy, la fracción de aciertos sobre el total de casos", "Precision/recall o PR-AUC (familia PR) de la cola", "ROC-AUC sola, sin medir la precision ni el tamaño de la cola", "La matriz de confusión sin umbral, para ver todo a la vez"],
        correctIndex: 1,
        explanation:
          "Accuracy engaña con prevalencia baja; P/R y la familia PR describen mejor la cola de revisión.",
      },
      {
        question: "Resamplear todo el dataset antes de CV:",
        options: ["Es correcto si se resamplea también el conjunto de test", "Solo afecta al recall, no a la precision", "Es aceptable cuando la clase positiva es muy rara", "Introduce fuga de datos y métricas infladas"],
        correctIndex: 3,
        explanation:
          "El resampling debe vivir dentro del fold de train; hacerlo global contamina la validación.",
      },
      {
        question: "Un calibrador (Platt/afín/isotonic) debe ajustarse:",
        options: ["En un set de calibración fuera de muestra (holdout versionado)", "En el test final, que nadie más ha usado", "En el mismo train del modelo base, que tiene más casos y baja la varianza", "En producción, con los scores del primer mes"],
        correctIndex: 0,
        explanation:
          "Fit de calibración en holdout evita autoengaño de reliability; clip solo no es calibración.",
      },
      {
        question: "Score en banda low–high del workbench debe:",
        options: ["Resolverse con el valor más frecuente de la banda", "Enviarse al modelo secundario para desempatar", "Abstener según política (abstain)", "Reetiquetarse con el umbral de la corrida anterior"],
        correctIndex: 2,
        explanation:
          "La abstención es salida de primera clase para zona gris; no fabricar labels 0/1.",
      },
      {
        question: "El umbral de cola se elige por…",
        options: ["default 0.5 de la librería", "costo/capacidad y se versiona (thr-vN)", "maximizar solo recall sin carga", "calibrar en el mismo test final"],
        correctIndex: 1,
        explanation:
          "Thr versionado por costo y capacidad; calibración en holdout distinto del test.",
      },
      {
        question: "Brier score sobre un conjunto es:",
        options: ["La accuracy del top-k", "El ratio n0/n1 entre las dos clases", "El número de falsos positivos dividido entre los casos", "La media de (p − y)² sobre los casos"],
        correctIndex: 3,
        explanation:
          "Brier promedia el error cuadrático entre probabilidad predicha y etiqueta; más bajo es mejor entre modelos comparables.",
      },
      {
        question: "Con clase positiva rara en cola de revisión, ¿por qué preferir familia PR (precision-recall / AP) sobre ROC-AUC sola?",
        options: ["Porque ROC-AUC resume el orden entre clases, pero no muestra la precision ni el tamaño de la cola en un corte; PR enfoca los positivos recuperados", "Porque ROC no se puede calcular cuando una clase tiene muchos menos casos que la otra", "Porque PR-AUC siempre da un valor mayor que ROC-AUC cuando los positivos son raros", "Porque ROC exige balancear antes las clases al 50 %, y eso cambia la prevalencia de la cola"],
        correctIndex: 0,
        explanation:
          "ROC-AUC resume el orden a través de todos los cortes. PR y average precision muestran directamente cuántos positivos recupera la cola y cuánto ruido contiene, que es la decisión operativa del workbench.",
      },
      {
        question: "Si precision@k es alta, pero load > capacity del equipo de analistas, el workbench debe:",
        options: ["Mantener el umbral: la métrica de top-k ya está validada", "Ampliar la cola y priorizar por score dentro del excedente", "Tratar la sobrecarga como un incumplimiento operativo y revisar el umbral o k", "Repartir el excedente entre analistas de otras colas"],
        correctIndex: 2,
        explanation:
          "Una cola brillante en el papel que satura a los humanos no es operable: capacity y thr versionado van juntos.",
      },
    ],
  },
  resources: {
    docs: [
      {
        label: "sklearn model evaluation",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        note: "P/R/F, ROC, PR, Brier",
      },
      {
        label: "sklearn calibration",
        url: "https://scikit-learn.org/stable/modules/calibration.html",
        note: "Platt/isotonic holdout",
      },
      {
        label: "sklearn precision_recall_curve",
        url: "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html",
        note: "PR curve para desbalance",
      },
      {
        label: "Google ML Crash Course — classification",
        url: "https://developers.google.com/machine-learning/crash-course/classification",
        note: "Umbrales y métricas",
      },
      {
        label: "Google Rules of ML",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        note: "Métricas honestas y slices",
      },
      {
        label: "Imbalanced-learn docs",
        url: "https://imbalanced-learn.org/stable/",
        note: "Resampling dentro de pipelines",
      },
      {
        label: "NIST AI RMF (risk context)",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        note: "Riesgo y uso responsable",
      },
    ],
    books: [
      { label: "Evaluating Machine Learning Models", note: "Costos, thr y desbalance" },
      { label: "Fairness and Machine Learning (Barocas et al.)", note: "Slices y daño por cohorte" },
    ],
    courses: [
      {
        label: "Coursera — ML specialization metrics",
        url: "https://www.coursera.org/specializations/machine-learning-introduction",
        note: "Evaluación supervisada",
      },
      {
        label: "deeplearning.ai — ML courses",
        url: "https://www.deeplearning.ai/",
        note: "Calibración y métricas",
      },
      {
        label: "MIT 6.100L",
        url: "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/",
        note: "Contratos y tests",
      },
      {
        label: "Harvard CS50P",
        url: "https://cs50.harvard.edu/python/",
        note: "Proyectos reproducibles",
      },
    ],
  },
}
