/**
 * S33 — ML supervisado y baselines responsables
 *
 * The filename and the exported id ("advanced-models") both come from a pre-V3 ordering
 * and no longer describe what this section teaches. The id is the URL hash and
 * a learner save key, so it cannot be changed without losing progress.
 *
 * Read `title` below, never the slug. Matching content to the slug is how three
 * agent diagrams ended up attached to a data-testing lesson.
 */
import type { CourseSection } from '../../types'

export const section33: CourseSection = {
  id: "advanced-models",
  index: 33,
  title: "ML supervisado y baselines responsables",
  shortTitle: "Baselines ML responsables",
  tagline: "comparación honesta que conserva el baseline determinista y demuestra cuándo el ML agrega —o no agrega— valor",
  estimatedHours: 10,
  level: "Integración avanzada",
  phase: 2,
  icon: "LineChart",
  accentColor: "bg-gradient-to-br from-purple-500 to-indigo-800",
  jobRelevance:
    "En banca, fintech y ops de riesgo en LatAm, las mesas de revisión de alertas (en Lima o Arequipa, por ejemplo) trabajan con un workbench, la mesa de trabajo del analista. Un workbench serio no reemplaza reglas claras por un modelo opaco sin un baseline: la línea base determinista que todo modelo debe superar. Aquí aprendes a documentar ese baseline, los costos de FP/FN (falsos positivos y falsos negativos) y a probar si un modelo supervisado mejora la prioridad de revisión. Si no gana al dummy, se loguea igual y no se promueve complejidad inútil; la predicción de cola nunca es etiqueta de fraude.",
  learningOutcomes: [
    { text: "Definir unidad de scoring, target observable y horizonte temporal" },
    { text: "Fijar dos baselines con su costo FP/FN: una regla simple y el dummy majority, que predice siempre la clase más frecuente" },
    { text: "Calcular la sigmoide, que convierte un puntaje en una probabilidad entre 0 y 1, predecir con un umbral y declarar la regularización L2, que castiga los pesos grandes" },
    { text: "Interpretar coeficientes escalados sin claim causal" },
    { text: "Aplicar stumps (árboles de una sola pregunta) y voto mayoritario, y compararlos con el dummy y con la regla" },
    { text: "Detectar overfit (aciertos en los datos de ajuste y fallos en datos apartados) por gap train−valid, y fijar una seed: la semilla del azar que repite la corrida" },
    { text: "Registrar cada corrida (run) con sus parámetros, sus métricas y si supera al dummy y a la regla, también cuando pierde contra ellos" },
    { text: "Aplicar **validación cruzada** —reparte los datos en partes y usa cada parte una vez para comprobar el modelo— por entidad: mantener juntos todos los registros de cada entidad, ya sea en entrenamiento o comprobación; leer `n_groups` y la media de los resultados de las partes." },
    { text: "Validar con origen móvil cuando los datos dependen del tiempo, y comparar el modelo con un baseline estacional por su MAE (error absoluto medio)" }
  ],
  theory: [
    {
            heading: "Antes de preguntar si el modelo es bueno, pregunta contra qué",
      paragraphs: [
        "Hay equipos que pasaron meses construyendo un modelo que nunca superó a «responder siempre lo más frecuente». No es una anécdota rara: pasa cada vez que se mide el acierto sin compararlo con nada. Con 90% de casos negativos, un sistema que dice «no» a todo acierta el 90% y no sirve para nada.",
        "Por eso lo primero que se construye no es el modelo sino su rival. Un **baseline** es la respuesta más tonta que sea razonable: siempre la clase mayoritaria, o una regla de una línea del tipo «si el monto supera este umbral, revisar». Es deliberadamente pobre, y esa es su virtud — si lo sofisticado no le gana, lo sofisticado no se ha ganado su costo de mantenimiento.",
        "Antes hace falta cerrar qué se predice, y con qué honestidad se nombra. El **target** de esta sección es `needs_review_7d`: si un caso debería entrar a la cola de revisión humana en los próximos siete días. No es una etiqueta de fraude, y la diferencia no es de vocabulario — un modelo que prioriza una cola y un modelo que acusa a alguien son productos distintos con responsabilidades distintas.",
        "Ese `7d` es el **horizonte**, y no se puede inventar. Sin un horizonte explícito, «va a necesitar revisión» no tiene significado comprobable: ¿mañana? ¿alguna vez? Cuando falta, el flujo pide el dato en lugar de asumir un valor por defecto.",
        "La pregunta que atraviesa la sección es incómoda a propósito: **¿esto es mejor que lo más tonto que se me ocurre, y cuánto mejor?** Se trabaja con Python estándar —una sigmoide, un stump, una semilla fija— antes de tocar librerías pesadas, porque el objetivo es entender la comparación y no invocar una API.",
      ],
      callout: {
        type: "info",
        title: "Antes de entrenar",
        content:
          "Antes de entrenar, documenta el baseline y anota qué proporción de casos es positiva, porque sin esa proporción el baseline engaña. El target se llama `needs_review_*` y lleva un horizonte explícito; los datos son sintéticos, y si el modelo pierde contra el baseline, ese intento se registra igual.",
      },
    },
    {
      heading: "Contrato de la sección (referencia)",
      optional: true,
      paragraphs: [
        "Bloque de referencia. Orden de los subtemas y criterios de promoción.",
        "**Orden de los subtemas.** T1 fija el encuadre y el baseline. T2 pasa a modelos lineales regularizados. T3 controla cuánto memoriza el modelo al limitar la profundidad del árbol. T4 registra los experimentos y repite la evaluación en varias rondas sin dejar una entidad a ambos lados.",
        "**Criterios de promoción.** Sin baseline documentado no se promociona un modelo. El target debe ser del tipo `needs_review_*` con horizonte explícito, nunca `fraud`. Un run que no le gana al baseline se registra igual — ocultarlo es lo que convierte un experimento en propaganda. La prevalencia se anota antes de ajustar nada.",
        "**Referencia.** Las *Rules of ML* de Google resumen el mismo criterio: lanza primero con una heurística o un baseline, mide el valor, y solo después sube la complejidad.",
      ],
    },
    {
      heading: "Unidad, target y horizonte",
      subtopicId: "S33-T1-A",
      paragraphs: [
        "Antes de entrenar, cierra el **problema de scoring**: la **unidad** (par de entidades, caso o cuenta en el instante `t`), el **target observable** y el **horizonte** temporal (p. ej. 7 días). En el workbench de Red Andina, un target llamado `fraud` o `is_fraud` es un **error de diseño del producto**. El ML solo prioriza la cola de revisión humana; no etiqueta delito ni parentesco.",
        "En la práctica trabajas con `unit`, el nombre del target y `horizon_days`. Si el nombre contiene `fraud`, rechazas el framing; si falta el horizonte, **no** inventes 7 en silencio — pides evidencia. Solo aceptas targets `needs_review_*` con horizonte **explícito**, y anotas la **prevalencia** de la clase positiva **antes** de cualquier fit: sin esa foto del desbalance, predecir siempre la clase más frecuente ya engaña.",
        "En `CASO-LIM-033`: `unit=entity_pair`, `target=needs_review_7d`, `horizon=7`, y `frame_task` devuelve `CONTINUE`. Con `y=[0,1,0,0]` la prevalencia es 0.25 y se anota en el log.",
        "Las dos primeras líneas del código muestran los errores que el encuadre frena. Un target `is_fraud_7d` devuelve `REJECT_FRAUD_TARGET`, y un horizonte ausente (`None`) devuelve `REQUEST_HORIZON` en lugar de un 7 inventado."
      ],
      code: {
        language: 'python',
        title: "framing.py",
        code: `def frame_task(unit, target, horizon):
    if "fraud" in target.lower():
        return "REJECT_FRAUD_TARGET"
    if horizon is None:
        return "REQUEST_HORIZON"
    return "CONTINUE"

# Error: el negocio pide is_fraud_7d, o no dice el horizonte
print("is_fraud_7d", frame_task("entity_pair", "is_fraud_7d", 7))
print("sin_horizonte", frame_task("entity_pair", "needs_review_7d", None))
# Corrección: target de cola con horizonte explícito
print("needs_review_7d", frame_task("entity_pair", "needs_review_7d", 7))
y = [0, 1, 0, 0]
prevalence = round(sum(y) / len(y), 3)
print("prevalence", prevalence)`,
        output: `is_fraud_7d REJECT_FRAUD_TARGET
sin_horizonte REQUEST_HORIZON
needs_review_7d CONTINUE
prevalence 0.25`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Cierra unit + target needs_review_* + horizon > 0. Si el nombre trae fraud → REJECT_FRAUD_TARGET. Si falta horizon → REQUEST_HORIZON (no inventes el valor).",
      },
    },
    {
      heading: "Costos, baseline de regla y dummy estimator",
      figure: {
        id: "S33-baseline-gap",
        caption:
          "Sin la primera barra, 0.87 parece un logro. Con ella, la pregunta es si vale su coste de mantenimiento.",
        alt:
          "Tres barras sobre una misma escala: clase mayoritaria, regresión logística y modelo complejo.",
      },
      subtopicId: "S33-T1-B",
      paragraphs: [
        "El **dummy majority** (predecir siempre la clase más frecuente) y una **regla simple** (p. ej. `x >= thr` sobre un score de S32) anclan el valor mínimo del workbench. El costo `fp * c_fp + fn * c_fn` traduce errores a **impacto de cola**, no a moral de fraude: un FN caro significa un caso que debió revisarse y no se priorizó a tiempo.",
        "Necesitas `y`, las predicciones (dummy o regla) y los costos unitarios. De ahí salen accuracy del dummy, accuracy de la regla, costo total y `has_baseline`. El error grave es **entrenar sin baseline documentado**. Calcula `beats_dummy` **después** de fijar dummy, regla y costo; si el modelo pierde, el run **sigue siendo válido** — solo no se promociona.",
        "En `CASO-LIM-033`: con `y=[1,1,0]` el dummy predice 1 y acierta 2/3 (acc≈0.667); su costo se deriva de y vs. predicciones (1 FP con c_fp=1 → costo 1). La regla `x >= 1` sobre `x=[1,1,0]` produce pred `[1,1,0]` y accuracy **1.0**: a veces la heurística ya gana al dummy. Documenta **ambos** anclajes en el log **antes** del modelo lineal o del stump. Empate de clases: con conteos iguales usa la clase **menor** (política fija del lab; no inventes otra en silencio).",
        "`max` devuelve el primer máximo que encuentra, y por eso el código ordena antes con `sorted(set(y))`. Sin ordenar, con etiquetas de texto como `'si'` y `'no'`, el ganador del empate puede cambiar de una corrida a otra; la última línea muestra el empate resuelto en los dos casos."
      ],
      code: {
        language: 'python',
        title: "baseline.py",
        code: `def majority(y):
    # sorted fija el orden de los candidatos: con empate de conteo, max
    # devuelve el primero que encuentra, es decir, la clase menor
    return max(sorted(set(y)), key=y.count)

def dummy_and_cost(y, c_fp=1, c_fn=5):
    maj = majority(y)
    dummy = [maj] * len(y)
    acc = sum(a == b for a, b in zip(y, dummy)) / len(y)
    cost = 0
    for yt, yp in zip(y, dummy):
        if yp == 1 and yt == 0:
            cost += c_fp
        if yp == 0 and yt == 1:
            cost += c_fn
    return round(acc, 3), cost, True

def rule_preds(x, thr=1.0):
    return [int(v >= thr) for v in x]

def rule_acc(y, x, thr=1.0):
    pred = rule_preds(x, thr)
    return round(sum(a == b for a, b in zip(y, pred)) / len(y), 3), pred

y, x = [1, 1, 0], [1.0, 1.0, 0.0]
acc, cost, has_baseline = dummy_and_cost(y)
r_acc, r_pred = rule_acc(y, x, 1.0)
print("dummy_acc", acc)
print("cost", cost)
print("has_baseline", has_baseline)
print("rule", r_pred)
print("rule_acc", r_acc)
print("empate", majority([1, 0, 1, 0]), majority(["si", "no", "si", "no"]))`,
        output: `dummy_acc 0.667
cost 1
has_baseline True
rule [1, 1, 0]
rule_acc 1.0
empate 0 no`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Calcula majority con max(sorted(set(y)), key=y.count), deriva el costo de y vs. pred, y la accuracy de la regla x>=thr. Sin baseline → REJECT_NO_BASELINE; sin costo → REQUEST_COST.",
      },
    },
    {
      heading: "Regresión logística y regularización L2",
      figure: {
        id: "S33-nn-cycle",
        caption:
          "El ciclo con que se ajusta la regresión logística; una red neuronal lo repite con más capas.",
        alt:
          "Ciclo de cuatro etapas: forward, perdida, gradiente y actualizacion de pesos.",
      },
      subtopicId: "S33-T2-A",
      paragraphs: [
        "La **regresión logística** modela P(y=1|x) con la **sigmoid** σ(z)=1/(1+e^{-z}), donde z = w·x + b. Es el primer modelo **interpretable** del workbench: cada feature de S32 aporta un peso legible, no una caja negra. La regularización **L2** es una **configuración de entrenamiento** (`penalty=\"l2\"` y una intensidad): al optimizar, el objetivo penaliza coeficientes grandes. Ojo con el nombre del parámetro, porque los dos que vas a leer van en sentidos opuestos: la **λ** de la formulación clásica va donde esperas —λ más grande, más regularización—, pero scikit-learn expone **`C`**, que es su **inverso**: `C` más grande regulariza **menos**. Si subes `C` creyendo que aprietas, estás soltando. Eso **no** se demuestra midiendo solo Σw² de un vector ya ajustado.",
        "Si el número de features es grande frente al de ejemplos, un modelo sin penalización en el *fit* memoriza ruido. En el log del experimento declara `penalty` y la fuerza; reporta también `l2_sq=Σw²` solo como **diagnóstico de magnitud**. Un vector con pesos no nulos puede provenir de un *fit* sin regularizar: por eso el gate del lab exige la **declaración** `penalty=\"l2\"`, no un umbral mágico sobre Σw². El **umbral** thr convierte probabilidad en **prioridad de cola** (revisar sí/no), nunca en veredicto de fraude. Compara accuracy y **costo** contra el dummy **y** la regla de T1-B antes de celebrar el modelo.",
        "Ajustar (*fit*) el modelo es repetir un ciclo, y la figura lo muestra. Se predice y se mide con una **pérdida** cuánto se equivocó. Luego el **gradiente** indica hacia dónde mover cada peso, y se da un paso. Como la penalización suma los w² de todas las features, castiga más a la feature medida en unidades pequeñas, que necesita un peso grande, y por eso se escala antes de regularizar. Para ajustar sin penalización, scikit-learn espera `penalty=None`, el valor `None` de Python: desde la versión 1.4 rechaza el texto `\"none\"`.",
        "En `CASO-LIM-033`: σ(0)=0.5 y σ(0.2)≈0.55. Con w=1, b=0, x=0.2 y thr=0.6 la pred es **0** (0.55 no alcanza el umbral). Si thr fuera 0.5, la misma p daría pred 1: el umbral es una decisión de producto, no magia del modelo. `l2_sq` de w=[1,2] como Σw² es 5 (diagnóstico; no confundir con √Σw² ni con “prueba de L2”). Si `penalty` no es `\"l2\"`, el gate marca `REJECT_UNREGULARIZED`.",
        "Las cuatro últimas líneas ajustan la misma `LogisticRegression` de scikit-learn dos veces. Con `C=100`, quien cree que así regulariza más obtiene `l2_sq` 31.924 (`# Error`); con `C=0.1` los pesos se encogen y `l2_sq` baja a 0.032 (`# Corrección`)."
      ],
      code: {
        language: 'python',
        title: "logistic.py",
        code: `import math
from sklearn.linear_model import LogisticRegression

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def pred_at(w, b, x, thr=0.5):
    return int(sigmoid(w * x + b) >= thr)

def l2_sq(ws):
    # diagnóstico de magnitud: Σ w_i² (no prueba de que el fit usó L2)
    return sum(v * v for v in ws)

# evidencia de regularización: configuración documentada en params
params = {"penalty": "l2", "C": 1.0}
print(round(sigmoid(0), 3), round(sigmoid(0.2), 3))
# p≈0.55; thr=0.6 → no prioriza; thr=0.5 habría predicho 1
print("pred", pred_at(1.0, 0.0, 0.2, thr=0.6))
print("l2_sq", l2_sq([1, 2]))
print("penalty", params["penalty"], "C", params["C"])

X, y = [[0.0], [1.0], [2.0], [3.0]], [0, 0, 1, 1]
# Error: subir C creyendo que regulariza más
w = LogisticRegression(penalty="l2", C=100).fit(X, y).coef_[0]
print("C 100 l2_sq", round(l2_sq(w), 3))
# Corrección: más regularización es un C más chico
w = LogisticRegression(penalty="l2", C=0.1).fit(X, y).coef_[0]
print("C 0.1 l2_sq", round(l2_sq(w), 3))`,
        output: `0.5 0.55
pred 0
l2_sq 5
penalty l2 C 1.0
C 100 l2_sq 31.924
C 0.1 l2_sq 0.032`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Implementa sigmoid, pred_at(w, b, x, thr) y l2_sq = sum(v*v) como diagnóstico. Declara penalty=\"l2\" y C en params. Sin penalty l2 → REJECT_UNREGULARIZED. Sin p en [0,1] → REQUEST_SIGMOID.",
      },
    },
    {
      heading: "Coeficientes, supuestos y scaling",
      subtopicId: "S33-T2-B",
      paragraphs: [
        "Comparar magnitudes `|coef|` solo tiene sentido si las features están **escaladas** (z-score de S32: p. ej. `amount_z`). El **signo** indica dirección de asociación *en el modelo*, **no** causalidad social ni fraude probado: un `shared_phone` alto no “prueba” colusión entre entidades.",
        "Trabajas con un diccionario de coeficientes y la bandera `scaled`. Ordenas por `|w|` y reportas el signo del top. Si las features **no** están escaladas, no compares magnitudes como si fueran importancia relativa. Antes de rankear para el informe: `scaled=True` y `causal=False`.",
        "El código muestra el error con el monto en miles de soles. Su peso -2.0 encabeza el ranking crudo, aunque el monto varía unos 100 soles entre casos y su efecto típico es -2.0 × 0.1 = -0.2. Por eso `rank_coefs` devuelve `REJECT_UNSCALED_COEF` cuando `scaled` no es `True`, y el ranking escalado pone a `shared_phone` primero.",
        "Puente desde S32: reutiliza columnas como `shared_phone` y `amount_z` ya limpias de leakage (sin target futuro ni ID crudos en el feature set). Si en S32 exportaste una tabla con esas columnas z-score, aquí solo las **rankeas por |coef|** cuando `scaled=True`. En `CASO-LIM-033`, `shared_phone=0.8` (positivo) ordena arriba; el informe lo presenta con `causal=False` para no sobre-interpretar el score de cola como parentesco o fraude. El ranking por |coef| es un atajo de lab: no sustituye estabilidad entre folds ni un diagnóstico de colinealidad."
      ],
      code: {
        language: 'python',
        title: "coefs.py",
        code: `def rank_coefs(coefs, scaled):
    if scaled is not True:
        return "REJECT_UNSCALED_COEF", None
    ranked = sorted(coefs, key=lambda k: abs(coefs[k]), reverse=True)
    sign = "pos" if coefs[ranked[0]] > 0 else "neg"
    return ranked, sign

# Error: monto en miles de soles, sin escalar. -2.0 por cada mil soles
# parece el peso mayor, pero el monto varía unos 100 soles (0.1 miles)
# entre casos: su efecto típico es -2.0 * 0.1 = -0.2
crudo = {"shared_phone": 0.8, "amount_miles": -2.0}
print("crudo", sorted(crudo, key=lambda k: abs(crudo[k]), reverse=True))
print("gate_crudo", rank_coefs(crudo, scaled=False)[0])

# Corrección: features S32 en z-score (sin leakage): shared_phone, amount_z
ranked, sign = rank_coefs({"shared_phone": 0.8, "amount_z": -0.2}, scaled=True)
print("escalado", ranked)
print("sign_shared_phone", sign)`,
        output: `crudo ['amount_miles', 'shared_phone']
gate_crudo REJECT_UNSCALED_COEF
escalado ['shared_phone', 'amount_z']
sign_shared_phone pos`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Rankea por |coef| solo con scaled=True y causal=False. Sin scaling → REJECT_UNSCALED_COEF; con causal=True → REJECT_CAUSAL_CLAIM. Falta flag → REQUEST_SCALE_FLAG.",
      },
    },
    {
      heading: "De la regresión logística a una red neuronal diminuta",
      subtopicId: "S33-T2-B",
      optional: true,
      paragraphs: [
        "Este bloque es **opcional para el resto del curso**: ninguna sección posterior a S33 depende de él. Dentro de S33 sí conviene leerlo, porque el bloque opcional de PyTorch y TensorFlow que sigue a este da por sentado el ciclo —forward, pérdida, gradiente, actualizar— que aquí construyes a mano. Está aquí porque la regresión logística que acabas de ajustar ya contiene, en miniatura, todo lo que hace una red neuronal, y verlo una vez desmitifica la palabra para siempre.",
        "Repasa lo que hace la logística: multiplica cada feature por un peso, suma un sesgo y pasa el resultado por una sigmoide para obtener algo que se lee como probabilidad. Una red neuronal repite ese mismo gesto **por capas**. Los valores intermedios se llaman **activaciones**: representaciones que el modelo calcula por su cuenta, en vez de columnas que tú nombraste en el catálogo de features. Lo importante no es la palabra “neuronal”. Lo importante es que definiste cuatro cosas: parámetros, un cálculo hacia adelante, una **pérdida** que mide qué tan mal va, y un procedimiento para mover los parámetros de modo que esa pérdida baje.",
        "Ese procedimiento se apoya en el **gradiente**: cuánto cambiaría la pérdida si movieras un peso un poquito. Si subir el peso empeora la pérdida, el gradiente apunta en una dirección; el paso de entrenamiento va en la contraria. **Backpropagation** aplica hacia atrás, capa por capa, la regla de la cadena del cálculo. Esa regla dice que, si A cambia a B y B cambia a C, el efecto de A sobre C es el producto de los dos efectos. Así obtiene todos esos gradientes de una sola pasada. Los frameworks lo hacen por ti con **diferenciación automática**, y esa comodidad recién es útil cuando ya tienes el ciclo en la cabeza: adelante calcula, la pérdida juzga, el gradiente indica hacia dónde, el paso corrige.",
        "La pieza que convierte capas apiladas en algo más expresivo que una logística es la **función de activación** — aquí `tanh`. Sin ella, componer dos capas lineales da otra transformación lineal, y apilar no compra nada. El caso de abajo lo mide en vez de afirmarlo: sobre XOR —cuatro puntos que ninguna recta separa— la red con `tanh` acierta **4 de 4** con pérdida 0.001. La misma red sin activación no decide entre las clases: llega a **p = 0.5** en los cuatro puntos. Su pérdida se queda en **0.6931**, la pérdida de un modelo que no aprendió nada. Ese número no sale de «predecir siempre lo mismo», sino de predecir siempre **0.5**: si un modelo constante apuesta 0.9 para todo, su pérdida es peor, no ln 2. Por eso ln 2 es la vara concreta de «no aprendí nada» en un problema balanceado — el valor de quien se declara indiferente entre las dos clases.",
        "Dos límites honestos antes de cerrar. Primero, esta red tiene cuatro ejemplos y ninguna validación: es una demostración de mecánica, no un resultado. Con datos reales seguirías necesitando todo lo de esta sección —baseline, folds sin leakage, análisis de errores— y una red pequeña casi nunca gana a una logística bien hecha sobre datos tabulares. Segundo, nada de esto se instala en el curso: es NumPy, el mismo que ya usas. Si algún día pasas a PyTorch, lo que llevas contigo es este ciclo; lo que cambia es quién calcula los gradientes.",
      ],
      code: {
        language: 'python',
        title: "red_diminuta.py",
        code: `def s33_th_red_neuronal():
    import numpy as np

    rng = np.random.default_rng(33)
    # XOR: ninguna recta separa estos cuatro puntos
    X = np.array([[0., 0.], [0., 1.], [1., 0.], [1., 1.]])
    y = np.array([[0.], [1.], [1.], [0.]])

    def entrena(con_activacion, pasos=4000, lr=0.5):
        W1 = rng.normal(0, 1, (2, 4)); b1 = np.zeros((1, 4))
        W2 = rng.normal(0, 1, (4, 1)); b2 = np.zeros((1, 1))
        for _ in range(pasos):
            z1 = X @ W1 + b1
            a1 = np.tanh(z1) if con_activacion else z1     # la no linealidad
            z2 = a1 @ W2 + b2
            p = 1 / (1 + np.exp(-z2))                      # sigmoide -> probabilidad
            perdida = -np.mean(y * np.log(p + 1e-9) + (1 - y) * np.log(1 - p + 1e-9))
            dz2 = (p - y) / len(X)                         # gradientes (regla de la cadena)
            dW2 = a1.T @ dz2; db2 = dz2.sum(0, keepdims=True)
            da1 = dz2 @ W2.T
            dz1 = da1 * (1 - a1 ** 2) if con_activacion else da1
            dW1 = X.T @ dz1; db1 = dz1.sum(0, keepdims=True)
            W1 -= lr * dW1; b1 -= lr * db1                  # un paso cuesta abajo
            W2 -= lr * dW2; b2 -= lr * db2
        return float(perdida), (p > 0.5).astype(int).ravel(), p

    perd_con, pred_con, _ = entrena(True)
    perd_sin, _, p_sin = entrena(False)
    objetivo = y.ravel().astype(int)
    print("objetivo      ", objetivo.tolist())
    print("con_tanh pred ", pred_con.tolist(), "perdida", round(perd_con, 4))
    print("sin_tanh prob ", [round(float(v), 3) for v in p_sin.ravel()], "perdida", round(perd_sin, 4))
    print("aciertos_con  ", int((pred_con == objetivo).sum()), "de 4")
    print("sin_tanh       no hay frontera que separe las clases")

s33_th_red_neuronal()`,
        output: `objetivo       [0, 1, 1, 0]
con_tanh pred  [0, 1, 1, 0] perdida 0.001
sin_tanh prob  [0.5, 0.5, 0.5, 0.5] perdida 0.6931
aciertos_con   4 de 4
sin_tanh       no hay frontera que separe las clases`,
      },
      callout: {
        type: "info",
        title: "Qué llevarte de aquí",
        content:
          "Parámetros, cálculo hacia adelante, pérdida, gradiente, paso. Sin activación, apilar capas no compra nada. Y en datos tabulares, una logística bien validada sigue siendo un rival duro.",
      },
    },
    {
      heading: "PyTorch y TensorFlow: el mismo ciclo dentro de un framework",
      optional: true,
      paragraphs: [
        "**PyTorch y el ecosistema de deep learning.** En 2016, el laboratorio de investigación en inteligencia artificial de Meta (entonces Facebook) publicó PyTorch, un framework de deep learning que adoptó un enfoque diametralmente opuesto al de TensorFlow: frente al TensorFlow de entonces —la versión 1.x, que exigía definir un grafo estático y luego ejecutarlo— PyTorch construye el grafo dinámicamente a medida que el código Python se ejecuta. Esta diferencia filosófica — *eager execution* frente a *graph execution* — hizo que la comunidad investigadora adoptara PyTorch masivamente, y desde hace años es el framework dominante en publicaciones de las conferencias grandes. Conviene no citar un porcentaje exacto sin decir de dónde sale: los recuentos que circulan miden cosas distintas —artículos que mencionan el framework, repositorios enlazados, implementaciones en Papers with Code— y no son intercambiables. TensorFlow, por su parte, adoptó *eager execution* como modo por defecto en su versión 2.0 (2019), así que el contraste «grafo estático frente a dinámico» describe la comparación con TensorFlow 1.x, no la de hoy.",
        "PyTorch y TensorFlow son los dos frameworks dominantes para deep learning. Comparten los mismos conceptos: tensores (arrays multidimensionales que pueden correr en GPU), autograd (diferenciación automática de gradientes) y módulos (bloques reutilizables de red). La sintaxis difiere: en PyTorch escribes `torch.nn.Linear(n_in, n_out)`, y en TensorFlow, `tf.keras.layers.Dense(n_out)`. En PyTorch el bucle de entrenamiento es explícito (`loss.backward(); optimizer.step()`) y da control total; en Keras, `model.fit()` esconde el bucle, lo que simplifica pero oculta detalles.",
        "En el mercado laboral de 2026 ambos frameworks aparecen en ofertas, pero no en la proporción que se repetía hace unos años. PyTorch domina con claridad en investigación y también en buena parte de la producción: es lo que usan de forma pública Meta, OpenAI y Tesla, entre otros. TensorFlow conserva presencia sobre todo donde ya existe una plataforma montada a su alrededor y en despliegue a dispositivo con TFLite. No conviene mapear esto a una geografía —«Estados Unidos usa uno y China el otro» es un atajo que no se sostiene—: el mejor predictor de qué framework vas a tocar es qué había ya instalado en el equipo al que entras. Domina uno de verdad y entiende las diferencias del otro; los conceptos —tensores, autograd, módulos— se transfieren.",
        "Lo que deja este contraste es concreto: en PyTorch el grafo se construye mientras el código corre, así que puedes imprimir un tensor en cualquier línea del bucle de entrenamiento. Cuando un entrenamiento falla, esa inspección paso a paso muestra en qué línea aparece el primer valor raro.",
      ],
    },
    {
      heading: "Stumps, voto y ensambles controlados",
      subtopicId: "S33-T3-A",
      paragraphs: [
        "Un **stump** es un árbol de profundidad 1: una sola pregunta del tipo `x >= thr`. Varios stumps con **voto mayoritario** ilustran la idea de ensamble sin API pesadas — es un **voto**, no un *Random Forest* completo. **Random Forest** (*bagging* de árboles con muestreo) y **boosting** (que reasigna pesos a los residuos o errores en rondas sucesivas) son *familias* distintas y más ricas; aquí solo practicamos stump + vote y el control de profundidad — suficiente para el workbench y para no inventar API no enseñadas. Un árbol de profundidad **ilimitada** sobreajusta el dataset sintético, y el código de abajo lo compara con el stump sobre los mismos datos.",
        "Recibes una lista `X`, el umbral del stump y una lista de votos de predictores débiles. Sales con las predicciones del stump y el majority vote. `depth_unlimited=True` sin validación es una falla de control. Antes de declarar victoria del ensamble, compara su accuracy **contra el dummy** de T1-B (y, si aplica, contra la regla).",
        "En `CASO-LIM-033`: thr=0.3 sobre `[0.1, 0.4]` produce `[0, 1]`; el voto de tres predictores débiles `[1,0,1]` da majority 1. Con un número par de votos, el empate cuenta como 1: `majority_vote([1, 1, 0, 0])` devuelve 1. Documenta `depth_unlimited=False` en el log del experimento. Si más adelante lees RF/GB en sklearn, verás la misma idea de “muchos débiles bien controlados” — con bagging o boosting, no con un solo árbol profundo.",
        "El código ajusta dos árboles de scikit-learn con los mismos datos; solo cambia `max_depth`, el número máximo de preguntas seguidas. En train hay un punto ruidoso: 0.2 tiene etiqueta 1 y sus vecinos tienen 0. Con `max_depth=None`, el árbol sigue preguntando hasta dejar ese punto en su propia hoja, el grupo final que da la respuesta. Acierta 1.0 en train, pero 0.667 en valid, porque responde 1 a los casos 0.18 y 0.21. Con `max_depth=1` hace una sola pregunta: falla el punto ruidoso, acierta 0.875 en train y 1.0 en valid."
      ],
      code: {
        language: 'python',
        title: "stump.py",
        code: `from sklearn.tree import DecisionTreeClassifier

def stump_preds(X, thr):
    return [int(x >= thr) for x in X]

def majority_vote(votes):
    # con un número par de votos, el empate cuenta como 1
    return int(sum(votes) >= (len(votes) + 1) // 2)

def acc(y, pred):
    return round(sum(a == b for a, b in zip(y, pred)) / len(y), 3)

print("stump", stump_preds([0.1, 0.4], 0.3))
print("majority", majority_vote([1, 0, 1]), "empate", majority_vote([1, 1, 0, 0]))

# 0.2 es ruido: su etiqueta es 1 y las de sus vecinos son 0
x_tr = [0.05, 0.12, 0.2, 0.24, 0.28, 0.36, 0.44, 0.52]
y_tr = [0, 0, 1, 0, 0, 1, 1, 1]
x_va, y_va = [0.1, 0.18, 0.21, 0.26, 0.4, 0.5], [0, 0, 0, 0, 1, 1]

def ajusta_y_mide(max_depth):
    # scikit-learn espera una fila por caso: [0.05], [0.12], ...
    arbol = DecisionTreeClassifier(max_depth=max_depth, random_state=0)
    arbol.fit([[v] for v in x_tr], y_tr)
    pred_tr = arbol.predict([[v] for v in x_tr])
    pred_va = arbol.predict([[v] for v in x_va])
    return acc(y_tr, pred_tr), acc(y_va, pred_va), arbol.get_depth()

# Error: sin límite de profundidad, el árbol aísla el punto ruidoso
train, valid, depth = ajusta_y_mide(None)
print("sin_limite train", train, "valid", valid, "aisla_ruido", depth > 1)
# Corrección: una sola pregunta (stump)
train, valid, depth = ajusta_y_mide(1)
print("stump      train", train, "valid", valid, "depth", depth)`,
        output: `stump [0, 1]
majority 1 empate 1
sin_limite train 1.0 valid 0.667 aisla_ruido True
stump      train 0.875 valid 1.0 depth 1`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "stump_preds con x>=thr y majority_vote; depth_unlimited debe ser False. Depth libre → REJECT_DEPTH_UNLIMITED. Sin stump → REQUEST_STUMP.",
      },
    },
    {
      heading: "Antes de medir overfit: práctica contra datos apartados",
      paragraphs: [
        "**Overfit** ocurre cuando un modelo aprende demasiado bien los datos usados para ajustarlo y luego pierde aciertos con datos que mantuviste aparte. El nombre permite detectar un modelo que parece fuerte durante la práctica, pero falla al recibir casos que no había visto.",
        "Llama **train** a los datos usados para ajustar el modelo y **valid** a los datos apartados para comprobar decisiones como la profundidad. Si acierta 95 de 100 casos en train y 70 de 100 en valid, `train_acc = 0.95`, `valid_acc = 0.70` y el gap es `0.95 - 0.70 = 0.25`. Como 0.25 supera la regla de 0.2 de este lab, el resultado indica overfit.",
        "Ahora hazlo con `train_acc = 0.80` y `valid_acc = 0.75`: calcula `round(0.80 - 0.75, 2)`. El resultado es 0.05, y como no supera 0.2, este diagnóstico no marca overfit. Sin `round`, Python muestra 0.050000000000000044, porque guarda los decimales en binario de forma aproximada.",
        "Compruébalo con un caso nuevo en el REPL: `round(0.92 - 0.68, 2)` debe producir `0.24`. Si comparas `0.24 > 0.2`, obtienes `True`; en el gate de este lab corresponde reportar overfit y rechazar ese run, no celebrar el 0.92 de train."
      ],
      callout: {
        type: "tip",
        title: "Comprueba antes de seguir",
        content:
          "Calcula siempre train menos valid. Gap 0.05 → no marca overfit; gap 0.24 → sí lo marca con la regla 0.2 del lab.",
      },
    },
    {
      heading: "Overfit, profundidad y reproducibilidad",
      figure: {
        id: "S33-overfit-gap",
        caption:
          "Una brecha grande entre train y valid revela memorización; la cercanía al baseline muestra que esa complejidad apenas aporta.",
        alt:
          "Tres barras sobre la misma escala: train 0.98, valid 0.71 y baseline 0.68.",
      },
      subtopicId: "S33-T3-B",
      paragraphs: [
        "Un gap **train − valid** grande señala overfit: el modelo memorizó train y no generaliza. Aquí **valid** es la parte de los datos apartada para elegir la profundidad; no es el test de S30, reservado para la medición final. El valor **0.2** es un **diagnóstico de lab** (umbral de práctica del workbench), no una ley universal de ML: en producción el umbral se calibra con validación y costo. Elegir profundidad **solo mirando train** es el error clásico; fijar **seed** hace comparable la corrida entre los PR del workbench y permite auditar regresiones entre versiones del modelo.",
        "Con `train_acc`, `valid_acc` y seed decides si hay overfit y generas una secuencia reproducible. La **mejor profundidad** se elige por **valid** (o por costo en valid), nunca solo por train. Si gap > 0.2 con seed presente, reportas el overfit y, según política del lab, controlas depth o rechazas el run.",
        "En `CASO-LIM-033`: `overfit(0.95, 0.70)` es True con gap de lab=0.2; `seeded_ints(42)` produce tres enteros fijos `[1, 0, 4]`. Reporta seed en params del run junto a depth y gap observado.",
        "En el borde, `0.90 - 0.70` da 0.20000000000000007 en coma flotante, así que la resta sin `round` marca overfit aunque el gap sea justo 0.2 (`# Error`). Por eso `overfit` redondea el gap a dos decimales antes de comparar (`# Corrección`)."
      ],
      code: {
        language: 'python',
        title: "overfit.py",
        code: `import random

def overfit(train_acc, valid_acc, gap=0.2):
    # round: 0.9 - 0.7 da 0.20000000000000007 en coma flotante
    return round(train_acc - valid_acc, 2) > gap

def seeded_ints(seed, n=3):
    random.seed(seed)
    return [random.randint(0, 9) for _ in range(n)]

print("overfit", overfit(0.95, 0.70))
# Error: restar sin redondear marca overfit justo en el borde
print("borde_sin_round", (0.90 - 0.70) > 0.2)
# Corrección: con round, un gap de 0.2 exacto no supera la regla
print("borde_con_round", overfit(0.90, 0.70))
print(seeded_ints(42))
print("seed", 42)`,
        output: `overfit True
borde_sin_round True
borde_con_round False
[1, 0, 4]
seed 42`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Umbral de gap de lab: 0.2 (diagnóstico, no ley universal). Fija seed en params. Si el gap es grande → REJECT_OVERFIT; si falta seed → REQUEST_SEED.",
      },
    },
    {
      heading: "Pipeline y tracking mínimo",
      subtopicId: "S33-T4-A",
      paragraphs: [
        "Aquí **pipeline** es la cadena fija de pasos de cada experimento: encuadre, baselines, modelo y evaluación, como en el starter del You Do. El **tracking** guarda qué entró y qué salió de esa cadena en cada corrida, el **run**.",
        "Un **run mínimo** registra `run_id`, `params`, `metrics` y las banderas `beats_dummy` (y, cuando aplica, `beats_rule` o un costo de cola). Sin log, “mejoré el modelo” es anécdota. **Importante:** un run que **no** supera al dummy —ni a la regla— sigue siendo válido si está bien logueado: la comparación honesta es el producto, no un score de vanidad. En ops de riesgo, un experimento que **pierde** al mejor baseline y se documenta evita lanzar complejidad inútil a producción.",
        "Necesitas un dict de metrics, el `dummy_acc` (y `rule_acc` si la tienes) documentados y un `run_id`. Ordenas las keys y **calculas** `beats_dummy` (True o False). Se rechazan los runs con `metrics` vacías o sin `run_id` —**no** los que pierden al dummy—, y se pide el dato cuando el campo `metrics` ni siquiera existe. No exijas `beats_dummy is True` para aceptar el log. Accuracy sola no basta para promocionar: el lab también registra costo cuando c_fp/c_fn son asimétricos.",
        "En `CASO-LIM-033`: keys `accuracy,f1` sorted. Con accuracy=0.7 y dummy_acc=0.667 → beats_dummy=True. Con accuracy=0.5 → beats_dummy=False y el run **igual se registra** con esa verdad: la derrota es evidencia, no basura. Si la regla ya tiene accuracy 1.0, un modelo que solo “gana al dummy” aún no demuestra valor incremental.",
      ],
      code: {
        language: 'python',
        title: "tracking.py",
        code: `def metric_keys(metrics):
    return sorted(metrics)

def run_fields():
    return ["run_id", "params", "metrics", "beats_dummy"]

def beats_dummy(acc, dummy_acc):
    return acc > dummy_acc

def log_valid(metrics, run_id, beats):
    # válido si está logueado; beats puede ser False
    return bool(metrics) and bool(run_id) and isinstance(beats, bool)

dummy_acc = 0.667
win = {"f1": 0.6, "accuracy": 0.7}
lose = {"f1": 0.4, "accuracy": 0.5}
print(metric_keys(win))
print("fields", run_fields())
print("beats_win", beats_dummy(win["accuracy"], dummy_acc))
print("beats_lose", beats_dummy(lose["accuracy"], dummy_acc))
print("lose_run_ok", log_valid(lose, "run-lose-1", False))
print("empty_run_ok", log_valid({}, "run-empty", False))`,
        output: `['accuracy', 'f1']
fields ['run_id', 'params', 'metrics', 'beats_dummy']
beats_win True
beats_lose False
lose_run_ok True
empty_run_ok False`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "Loguea metrics + run_id + beats_dummy (puede ser False). Si el campo metrics no existe → REQUEST_METRICS; si existe pero está vacío, o falta run_id → REJECT_UNLOGGED_RUN.",
      },
    },
    {
      heading: "Un score no basta: cada entidad debe validar una vez",
      figure: {
        id: "S33-group-folds",
        caption: "Los tres folds cambian la entidad que valida y mantienen train y valid separados en cada evaluación.",
        alt: "Tres folds: e1 valida con score 0.6, e2 con 0.7 y e3 con 0.65; la media es 0.65.",
      },
      paragraphs: [
        "Un solo split train/valid da un solo score, y ese resultado depende de qué entidades cayeron en valid. Repetir la evaluación con varios repartos muestra cuánto del resultado provino de esa suerte.",
        "La **validación cruzada** (CV) divide los datos en `k` partes; cada parte se llama **fold**. Cada fold ocupa valid exactamente una vez, mientras los demás forman train. Así obtienes `k` scores y reportas su media junto con su dispersión; aquí usamos el mínimo y el máximo.",
        "Cuando la CV se hace por entidad, cada fold conserva entidades completas: ninguna aparece en train y valid de la misma evaluación. En `CASO-LIM-033` hay tres entidades y tres folds, por lo que valida una entidad por fold. Los scores 0.6, 0.7 y 0.65 dan media 0.65 y rango de 0.6 a 0.7.",
        "Antes de ejecutar, predice en cuántos folds estará cada entidad en valid. Luego predice qué imprimiría `disjoint` si añadieras `e1` al train del fold 0: sería `False`; pruébalo en el código.",
      ],
      code: {
        language: 'python',
        title: "folds_por_entidad.py",
        code: `entities = ["e1", "e1", "e2", "e3"]
scores = [0.6, 0.7, 0.65]
unique_entities = sorted(set(entities))

fold_index = 0
for valid_entity in unique_entities:
    valid = {valid_entity}
    train = set()
    for entity in entities:
        if entity not in valid:
            train.add(entity)
    print("fold", fold_index, "train", sorted(train), "valid", sorted(valid), "disjoint", train.isdisjoint(valid))
    fold_index += 1

print("mean", round(sum(scores) / len(scores), 3))
print("range", min(scores), max(scores))`,
        output: `fold 0 train ['e2', 'e3'] valid ['e1'] disjoint True
fold 1 train ['e1', 'e3'] valid ['e2'] disjoint True
fold 2 train ['e1', 'e2'] valid ['e3'] disjoint True
mean 0.65
range 0.6 0.7`,
      },
      callout: {
        type: "tip",
        title: "Regla práctica",
        content: "Reporta la media y el rango; verifica también que train y valid sean disjuntos en cada fold.",
      },
    },
    {
      heading: "Validación cruzada por entidad y análisis de errores",
      subtopicId: "S33-T4-B",
      paragraphs: [
        "**Group CV por entidad** evita leakage entre folds: la misma entidad no debe aparecer en train y en valid del mismo split. Contar entidades únicas (`n_groups`) es **perfilado** del dataset; la prueba de group CV es la **disjunción** train∩valid = ∅ por entidad. Un random split clásico infla métricas cuando hay múltiples filas por entidad (pares, cuentas, dispositivos) — el modelo “recuerda” al par en valid porque ya lo vio en train.",
        "Recibes scores por fold, entity ids y, en el lab, conjuntos train/valid por fold. Devuelves la media de folds, `n_groups = len(set(entities))` y `groups_disjoint`. `random_split=True` (o entidades compartidas entre train y valid) es el error típico. El protocolo del workbench pide al menos dos grupos y disyunción verificada.",
        "En `CASO-LIM-033`: mean de `[0.6, 0.7, 0.65]` con `round(..., 3)` es **0.65**; con entities `e1,e1,e2,e3` hay **3** grupos. Train `{e2,e3}` y valid `{e1}` son disjuntos; si `e1` aparece en ambos, hay leak. El **análisis de errores** mira el *slice* con más FN, no solo la media global. Un *slice* es un subconjunto de casos que comparten un rasgo, p. ej. un tipo de par sintético. Umbrales y desbalance se profundizan en S34.",
        "El código muestra el leak. Un split aleatorio por filas deja una fila de `e1` en train y otra en valid, y `disjoint` sale `False` (`# Error`); el split por entidad deja `e1` entera en valid (`# Corrección`)."
      ],
      code: {
        language: 'python',
        title: "group_cv.py",
        code: `def mean_fold(folds):
    return round(sum(folds) / len(folds), 3)

def n_groups(entities):
    return len(set(entities))

def groups_disjoint(train_ents, valid_ents):
    return set(train_ents).isdisjoint(set(valid_ents))

entities = ["e1", "e1", "e2", "e3"]
print("mean", mean_fold([0.6, 0.7, 0.65]))
print("n_groups", n_groups(entities))
# Error: split aleatorio por filas; una fila de e1 cae en train y otra en valid
filas_train, filas_valid = [0, 2, 3], [1]
train_rand = [entities[i] for i in filas_train]
valid_rand = [entities[i] for i in filas_valid]
print("random", train_rand, valid_rand, "disjoint", groups_disjoint(train_rand, valid_rand))
# Corrección: split por entidad; e1 entera en valid
train_fold0, valid_fold0 = ["e2", "e3"], ["e1"]
print("grupo", train_fold0, valid_fold0, "disjoint", groups_disjoint(train_fold0, valid_fold0))`,
        output: `mean 0.65
n_groups 3
random ['e1', 'e2', 'e3'] ['e1'] disjoint False
grupo ['e2', 'e3'] ['e1'] disjoint True`,
      },
      callout: {
        type: "tip",
        title: "Qué escribir ahora",
        content:
          "n_groups = len(set(entities)); mean_fold con round(..., 3); verifica train∩valid vacío por entidad. Si hay random_split o intersección → REJECT_RANDOM_LEAK. Sin entities → REQUEST_GROUP_IDS.",
      },
    },
    {
      heading: "Cuando la dependencia es el tiempo: origen móvil y baseline estacional",
      subtopicId: "S33-T4-B",
      paragraphs: [
        "El group CV que acabas de hacer resuelve **una** dependencia: filas que comparten entidad. Hay otra que rompe evaluaciones con la misma facilidad y no se arregla igual — el **tiempo**. No existe un esquema de validación universalmente correcto; lo elige la dependencia que tienes. Si filas de la misma entidad se filtran entre folds, preservas el grupo. Si observaciones posteriores no deben informar predicciones anteriores, preservas el orden temporal. Algunos sistemas necesitan las dos cosas a la vez.",
        "Cuando el problema es temporal, cierra primero el contrato que ya conoces de T1-A: **origen** (el instante desde el que predices) y **horizonte** (cuán lejos está el objetivo). En producción el lunes por la mañana los casos del viernes todavía no existen, y esa puerta solo abre en un sentido. Un split aleatorio la viola en silencio: marzo entra a train, febrero a valid, Python no se queja y el score hasta se ve bien. El experimento simplemente ensayó un problema que el sistema real nunca tendrá permiso de resolver. La disciplina de ventanas half-open que viste en S32 protege cada *feature*; esto protege el *split*.",
        "La forma práctica es la **validación de origen móvil**: mueve el origen hacia adelante y evalúa cada período nuevo usando solo datos anteriores. Con **ventana expansiva** el train crece y conserva toda la historia; con **ventana deslizante** mantienes solo el pasado reciente, útil cuando lo viejo ya no se parece al proceso actual. Ambas preservan el mismo invariante, y conviene verificarlo con una aserción en vez de confiar: `max(indice_train) < min(indice_valid)` en cada fold. La línea `frontera_barajada` muestra el error: un split que pone la tercera semana en train y valida con la segunda falla esa comprobación.",
        "Falta el rival. Un **baseline estacional ingenuo** —“este martes se parece al martes pasado”— cuesta una línea y obliga al candidato a ganarse su complejidad. La corrida de abajo lo mide con **MAE** (*mean absolute error*), el error absoluto promedio, que se lee en las unidades del problema: un MAE de 1.10 significa equivocarse en algo más de un caso por día. Sobre la misma serie, el baseline estacional promedia **1.10** y el ingenuo de “ayer” **3.86** — más del triple. Elegir mal el baseline no solo te da un rival débil: te hace creer que tu modelo aportó algo cuando solo capturó el día de la semana. Y si el candidato pierde, eso se registra; no se arregla barajando fechas ni retocando el último fold hasta que la historia quede bonita.",
      ],
      code: {
        language: 'python',
        title: "origen_movil.py",
        code: `def s33_th_origen_movil():
    from statistics import mean

    # 28 dias sinteticos de carga de revision: patron semanal claro
    serie = [40, 42, 45, 47, 50, 44, 38, 41, 43, 46, 48, 52, 45, 39,
             42, 44, 47, 50, 53, 46, 40, 43, 45, 48, 51, 54, 47, 41]
    H = 7  # horizonte: predecimos los 7 dias siguientes al origen

    def folds(n, inicio=7, ventana=None):
        """El origen avanza. ventana=None -> expansiva; entero -> deslizante."""
        salida, origen = [], inicio
        while origen + H <= n:
            ini = 0 if ventana is None else max(0, origen - ventana)
            salida.append((ini, origen, origen + H))
            origen += H
        return salida

    def frontera_respetada(f):
        # el ultimo indice de train debe ser anterior al primer indice de valid
        return all(max(range(ini, org)) < min(range(org, fin)) for ini, org, fin in f)

    def mae(pred, ini, org, fin):
        return mean(abs(serie[i] - pred(i)) for i in range(org, fin))

    # Error: un split barajado entrena con la semana 3 y valida con la semana 2
    train_idx = list(range(0, 7)) + list(range(14, 21))
    valid_idx = list(range(7, 14))
    print("frontera_barajada", max(train_idx) < min(valid_idx))

    # Corrección: el origen avanza y train queda siempre antes que valid
    exp = folds(len(serie))
    des = folds(len(serie), ventana=14)
    print("folds_expansivos ", exp)
    print("folds_deslizantes", des)
    print("frontera_respetada", frontera_respetada(exp), frontera_respetada(des))
    est = [mae(lambda i: serie[i - 7], *f) for f in exp]   # naive estacional
    ayer = [mae(lambda i: serie[i - 1], *f) for f in exp]  # naive "ayer"
    print("mae_estacional_por_fold", [round(m, 2) for m in est])
    print("mae_ayer_por_fold      ", [round(m, 2) for m in ayer])
    print("mae_estacional_prom", round(mean(est), 2), "| mae_ayer_prom", round(mean(ayer), 2))

s33_th_origen_movil()`,
        output: `frontera_barajada False
folds_expansivos  [(0, 7, 14), (0, 14, 21), (0, 21, 28)]
folds_deslizantes [(0, 7, 14), (0, 14, 21), (7, 21, 28)]
frontera_respetada True True
mae_estacional_por_fold [1.14, 1.14, 1]
mae_ayer_por_fold       [3.86, 3.86, 3.86]
mae_estacional_prom 1.1 | mae_ayer_prom 3.86`,
      },
      callout: {
        type: "warning",
        title: "La dependencia elige el split",
        content:
          "Entidades compartidas → group CV. Orden temporal → origen móvil con `max(train) < min(valid)` verificado. Baseline y candidato se comparan sobre los mismos folds, y el último período no se retoca.",
      },
    }
  ],
  iDo: {
    intro: "Te muestro el camino completo sobre fixtures sintéticos de Red Andina: (1) framing honesto y baseline con costo; (2) logística con L2 declarada y coeficientes escalados; (3) stump con voto y control de overfit; (4) tracking aunque pierdas al dummy o a la regla; y (5) group CV con disyunción de entidades.",
    steps: [
      {
        demoId: "S33-T1-A-DEMO",
        subtopicId: "S33-T1-A",
        environment: "local-python",
        description: "Cierra unit, target needs_review_7d y horizon 7; rechaza nombre fraud y reporta prevalencia.",
        preamble:
          "El workbench de Red Andina es la mesa de trabajo que prioriza la cola de revisión humana. Antes de entrenar ahí, el analista cierra el **problema de scoring**: unidad, target de cola y horizonte. En esta demo el fixture sintético CASO-LIM-033 usa `entity_pair`, `needs_review_7d` y 7 días. No escribas aún: predice si `fraud_name` es False, qué prevalencia sale de `y=[0,1,0,0]`, qué decide el encuadre con un target llamado `is_fraud` y qué decide si falta el horizonte. Las dos últimas líneas responden las dos últimas preguntas.",
        code: {
          language: 'python',
          title: "fr_demo.py",
          code: `def task_spec(unit, target, horizon):
    fraud_name = "fraud" in target.lower()
    return unit, target, horizon, fraud_name

unit, target, horizon, fraud_name = task_spec("entity_pair", "needs_review_7d", 7)
y = [0, 1, 0, 0]
print(unit, target, horizon)
print("fraud_name", fraud_name)
print("prevalence", round(sum(y) / len(y), 3))

def decision(spec):
    unit, target, horizon, fraud_name = spec
    if fraud_name:
        return "REJECT_FRAUD_TARGET"
    if horizon is None:
        return "REQUEST_HORIZON"
    return "CONTINUE"

# Error: el negocio pide is_fraud, o deja el horizonte sin fijar
print("is_fraud", decision(task_spec("entity_pair", "is_fraud", 7)))
print("sin_horizonte", decision(task_spec("entity_pair", "needs_review_7d", None)))`,
          output: `entity_pair needs_review_7d 7
fraud_name False
prevalence 0.25
is_fraud REJECT_FRAUD_TARGET
sin_horizonte REQUEST_HORIZON`,
        },
        why: "El ML solo prioriza la cola de revisión humana; un nombre con `fraud` es un error de diseño del producto, no un registro incompleto. La prevalencia se anota **antes** del fit para no engañarse con el dummy majority. Sin horizonte explícito no se inventa 7 en silencio: se pide evidencia. El framing cierra unit/target/horizon y obliga a mirar el desbalance antes de modelar. En We Do corregirás prevalencia y el check invertido de fraud.",
        retrospective:
          "Si puedes explicar por qué `needs_review_7d` no es un veredicto de delito sin mirar el código, ya tienes el hábito de framing honesto. El error clásico es modelar «fraude» porque el negocio lo pide en la conversación. En We Do practicarás prevalencia correcta y rechazo de nombres prohibidos.",
      },
      {
        demoId: "S33-T1-B-DEMO",
        subtopicId: "S33-T1-B",
        environment: "local-python",
        description: "Dummy majority + regla simple: accuracy y costo derivados; dual baseline antes del ML.",
        preamble:
          "En mesas de revisión de alertas (p. ej. Lima), un workbench serio documenta **dummy majority** y una **regla simple** antes del modelo. En esta demo, con `y=[1,1,0]` y `x=[1,1,0]`, el dummy acierta 2/3 (costo 1 por un FP) y la regla `x>=1` acierta 1.0. No escribas: predice dummy_acc, cost, rule_acc y rule_cost; observa que a veces la heurística **ya gana** al dummy — y eso se celebra documentándolo, no ocultándolo.",
        code: {
          language: 'python',
          title: "base_demo.py",
          code: `def cost_of(y, pred, c_fp=1, c_fn=5):
    cost = 0
    for yt, yp in zip(y, pred):
        if yp == 1 and yt == 0:
            cost += c_fp
        if yp == 0 and yt == 1:
            cost += c_fn
    return cost

def accuracy(y, pred):
    return round(sum(a == b for a, b in zip(y, pred)) / len(y), 3)

y, x = [1, 1, 0], [1.0, 1.0, 0.0]
maj = max(sorted(set(y)), key=y.count)
dummy = [maj] * len(y)
r_pred = [int(v >= 1.0) for v in x]
has_baseline = len(dummy) == len(r_pred) == len(y)  # ambos anclajes calculados
print("dummy_acc", accuracy(y, dummy))
print("cost", cost_of(y, dummy))
print("has_baseline", has_baseline)
print("rule", r_pred)
print("rule_acc", accuracy(y, r_pred))
print("rule_cost", cost_of(y, r_pred))`,
          output: `dummy_acc 0.667
cost 1
has_baseline True
rule [1, 1, 0]
rule_acc 1.0
rule_cost 0`,
        },
        why: "Dual baseline (dummy + regla) y costo FP/FN anclan el valor mínimo del workbench. El costo traduce errores a impacto de cola, no a moral de fraude: un FN caro es un caso que debió revisarse y no se priorizó. Sin `has_baseline` no se promociona modelo. Comparar solo accuracy sin costo engaña cuando FN es asimétrico. En We Do: majority con max, costo derivado y regla x>=thr.",
        retrospective:
          "Dummy y regla se calculan de y vs. pred, no se inventan. El error clásico es entrenar sin baseline «porque el modelo se ve bien» o documentar solo el dummy y olvidar que la regla ya es perfecta. Pregunta: si la regla acierta 1.0, ¿qué valor incremental debe demostrar el ML para promocionarse? We Do: dual ancla con max (no min) y cost real.",
      },
      {
        demoId: "S33-T2-A-DEMO",
        subtopicId: "S33-T2-A",
        environment: "local-python",
        description: "sigmoid(0), predicción con thr=0.6 (p≈0.55 → 0), l2_sq diagnóstico y penalty=\"l2\" documentada.",
        preamble:
          "La logística es el primer modelo interpretable del workbench: σ(z) da probabilidad y el **umbral** convierte eso en prioridad de cola. En esta demo, p≈0.55 con thr=0.6 **no** prioriza (pred 0); si thr fuera 0.5, la misma p daría 1. Observa también `l2_sq=5` (solo magnitud) y `penalty l2` en params: la **declaración** de regularización, no el Σw², es la evidencia del gate.",
        code: {
          language: 'python',
          title: "log_demo.py",
          code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def pred_at(x, thr=0.5):
    return int(sigmoid(1.0 * x + 0.0) >= thr)

def l2_sq(ws):
    return sum(v * v for v in ws)

params = {"penalty": "l2", "C": 1.0}
print(round(sigmoid(0), 3), round(sigmoid(0.2), 3))
# p≈0.55 < 0.6 → no entra a cola de revisión
print("pred", pred_at(0.2, thr=0.6))
print("l2_sq", l2_sq([1, 2]))
print("penalty", params["penalty"])`,
          output: `0.5 0.55
pred 0
l2_sq 5
penalty l2`,
        },
        why: "La sigmoid acota p en (0,1). El thr es decisión de producto (cuánta cola aguantas), no magia del modelo. `l2_sq=Σw²` es solo diagnóstico de magnitud: no prueba que el fit usó L2. Sin `penalty=\"l2\"` el gate marca REJECT_UNREGULARIZED. Umbral ≠ veredicto de fraude. En We Do: thr 0.6, Σw² y penalty documentada.",
        retrospective:
          "Umbral ≠ veredicto de fraude; L2 se **declara** en params, no se «prueba» con Σw²>0. El error clásico es creer que un vector no nulo ya está regularizado. Pregunta: si thr bajara a 0.5 con la misma p≈0.55, ¿qué cambia en la cola y por qué no es magia del modelo? We Do: arreglar L1 vs. L2 y thr del lab.",
      },
      {
        demoId: "S33-T2-B-DEMO",
        subtopicId: "S33-T2-B",
        environment: "local-python",
        description: "Ranking de |coef| con features S32 scaled y signo sin claim causal.",
        preamble:
          "Las features de S32 (`shared_phone`, `amount_z`) ya vienen escaladas y sin leakage. En esta demo rankeas por |coef| dos veces: con el monto en miles de soles sin escalar y con `amount_z`. No escribas: predice ambos órdenes y por qué un signo positivo **no** prueba parentesco ni fraude.",
        code: {
          language: 'python',
          title: "coef_demo.py",
          code: `def rank_coefs(coefs):
    return sorted(coefs, key=lambda k: abs(coefs[k]), reverse=True)

# Error: monto en miles de soles sin escalar (efecto típico -2.0 * 0.1 = -0.2)
print("crudo", rank_coefs({"shared_phone": 0.8, "amount_miles": -2.0}))
# Corrección: las mismas features en z-score de S32
print("escalado", rank_coefs({"shared_phone": 0.8, "amount_z": -0.2}))`,
          output: `crudo ['amount_miles', 'shared_phone']
escalado ['shared_phone', 'amount_z']`,
        },
        why: "Solo con `scaled=True` las magnitudes |coef| son comparables entre features. El signo es asociación en el modelo, no causa social ni fraude probado. El ranking por |coef| es un atajo de lab: no sustituye estabilidad entre folds ni colinealidad. En We Do: reverse=True y causal False en el contrato del informe.",
        retrospective:
          "Ranking honesto = features escaladas + sin claim causal. El error clásico es leer «shared_phone alto ⇒ colusión» o comparar |w| de columnas crudas. Pregunta: en la línea `crudo`, ¿por qué el ranking miente aunque el signo sea el mismo? We Do: orden descendente y flags de interpretación.",
      },
      {
        demoId: "S33-T3-A-DEMO",
        subtopicId: "S33-T3-A",
        environment: "local-python",
        description: "Stump thr=0.3 y majority vote de tres predictores débiles.",
        preamble:
          "Un **stump** es un árbol de profundidad 1: una sola pregunta `x >= thr`. Varios predictores débiles con **voto mayoritario** ilustran el ensamble sin API pesadas — no es un Random Forest completo. En esta demo, thr=0.3 sobre [0.1, 0.4] da [0, 1] y el voto [1,0,1] da 1. La última línea compara el stump con el dummy sobre cuatro filas: el stump acierta 1.0 y el dummy, que predice siempre 0, acierta 0.5.",
        code: {
          language: 'python',
          title: "stump_demo.py",
          code: `def stump_preds(X, thr):
    return [int(x >= thr) for x in X]

def majority_vote(votes):
    return int(sum(votes) >= (len(votes) + 1) // 2)

def accuracy(y, pred):
    return round(sum(a == b for a, b in zip(y, pred)) / len(y), 3)

print("stump", stump_preds([0.1, 0.4], 0.3))
print("majority", majority_vote([1, 0, 1]))
X, y = [0.1, 0.4, 0.2, 0.5], [0, 1, 0, 1]
dummy = [max(sorted(set(y)), key=y.count)] * len(y)
print("stump_acc", accuracy(y, stump_preds(X, 0.3)), "dummy_acc", accuracy(y, dummy))`,
          output: `stump [0, 1]
majority 1
stump_acc 1.0 dummy_acc 0.5`,
        },
        why: "Stump + vote es la idea de «muchos débiles controlados»; bagging y boosting son familias más ricas (lectura posterior). Sin control de depth el lab rechaza el run. Antes de declarar victoria del ensamble, compara su accuracy al dummy y a la regla de T1-B. En We Do: thr correcto y majority con umbral de mayoría.",
        retrospective:
          "Control de profundidad es parte del producto, no un detalle de sklearn. El error clásico es un árbol profundo que memoriza el fixture y «vence» al dummy en train. Pregunta: ¿por qué un voto mayoritario con depth libre sigue siendo rechazable aunque majority sea 1? We Do: thr invertido y majority rota.",
      },
      {
        demoId: "S33-T3-B-DEMO",
        subtopicId: "S33-T3-B",
        environment: "local-python",
        description: "Detecta overfit por gap train−valid (umbral 0.2) y fija seed reproducible.",
        preamble:
          "Un gap **train − valid** grande señala memorización. El umbral **0.2** es diagnóstico de lab del workbench, no una ley de ML. En esta demo, 0.95 vs. 0.70 dispara overfit True, y 0.90 vs. 0.70 no, porque el gap redondeado es justo 0.2. `seeded_ints(42)` fija tres enteros reproducibles. No escribas: predice overfit y la lista; con la misma seed, la lista sale igual en cada corrida.",
        code: {
          language: 'python',
          title: "ov_demo.py",
          code: `import random

def overfit(train_acc, valid_acc, gap=0.2):
    return round(train_acc - valid_acc, 2) > gap

def seeded_ints(seed, n=3):
    random.seed(seed)
    return [random.randint(0, 9) for _ in range(n)]

print("overfit", overfit(0.95, 0.70))
print("borde", overfit(0.90, 0.70))
print(seeded_ints(42))
print("seed", 42)`,
          output: `overfit True
borde False
[1, 0, 4]
seed 42`,
        },
        why: "La mejor profundidad se elige por valid (o costo en valid), nunca solo por train. Seed en params hace comparable la corrida entre versiones del workbench. Un gap > 0.2 con seed aún se reporta y, según política del lab, se rechaza. Reproducibilidad y control de overfit son requisitos de experimentación responsable. En We Do: gap_thr=0.2 y caso controlado (no overfit).",
        retrospective:
          "Reproducibilidad + control de gap son requisitos de experimentación responsable. El error clásico es «train 99% ⇒ listo». We Do: umbral unificado 0.2 y seed presente (caso controlado, no el overfit de esta demo).",
      },
      {
        demoId: "S33-T4-A-DEMO",
        subtopicId: "S33-T4-A",
        environment: "local-python",
        description: "Keys sorted, beats_dummy calculado (victoria y derrota) y run válido aunque pierda al dummy.",
        preamble:
          "Tracking mínimo del workbench: keys ordenadas, `beats_dummy` calculado y un run **válido aunque pierda**. En esta demo, acc 0.7 gana al dummy 0.667; acc 0.5 pierde — y `lose_run_ok` es True porque hay metrics + run_id + beats booleano. No escribas: predice beats_win, beats_lose y por qué metrics vacías sí invalidan el log mientras la derrota no.",
        code: {
          language: 'python',
          title: "track_demo.py",
          code: `def metric_keys(metrics):
    return sorted(metrics)

def beats_dummy(acc, dummy_acc):
    return acc > dummy_acc

def run_ok(metrics, run_id, beats):
    return bool(metrics) and bool(run_id) and isinstance(beats, bool)

dummy_acc = 0.667
win = {"f1": 0.6, "accuracy": 0.7}
lose = {"f1": 0.4, "accuracy": 0.5}
print(metric_keys(win))
print("beats_win", beats_dummy(win["accuracy"], dummy_acc))
print("beats_lose", beats_dummy(lose["accuracy"], dummy_acc))
print("lose_run_ok", run_ok(lose, "run-lose-1", False))
print("empty_run_ok", run_ok({}, "run-empty", False))`,
          output: `['accuracy', 'f1']
beats_win True
beats_lose False
lose_run_ok True
empty_run_ok False`,
        },
        why: "La comparación honesta es el producto del workbench: no se exige `beats_dummy is True` para aceptar el log. Si la regla ya tiene accuracy 1.0, ganar solo al dummy no basta para promocionar. Keys sorted ayudan al audit entre PRs. Metrics vacías o run_id vacío sí invalidan. En We Do: beats False con log completo = PASS.",
        retrospective:
          "`beats_dummy=False` bien logueado es válido: la derrota es evidencia, no basura. El error clásico es borrar el run que «quedó mal» y sesgar el historial. Pregunta: si la regla ya tiene acc 1.0, ¿basta ganar al dummy para promocionar el modelo? We Do: quitar el control que solo registra victorias y esconde las derrotas.",
      },
      {
        demoId: "S33-T4-B-DEMO",
        subtopicId: "S33-T4-B",
        environment: "local-python",
        description: "Mean de folds (3 decimales) y n_groups desde entidades únicas.",
        preamble:
          "Group CV por entidad evita leakage: la misma entidad no cae en train y valid del mismo fold. En esta demo, entities con e1 repetido dan **3** grupos (no 4 filas); mean de [0.6, 0.7, 0.65] con 3 decimales es 0.65; train {e2,e3} y valid {e1} son disjuntos. La última línea muestra el leak: si `e1` está en train y también en valid, `disjoint` sale False, y el modelo «recuerda» al par.",
        code: {
          language: 'python',
          title: "gcv_demo.py",
          code: `def mean_fold(folds):
    return round(sum(folds) / len(folds), 3)

def n_groups(entities):
    return len(set(entities))

def groups_disjoint(train_ents, valid_ents):
    return set(train_ents).isdisjoint(set(valid_ents))

entities = ["e1", "e1", "e2", "e3"]
print("mean", mean_fold([0.6, 0.7, 0.65]))
print("n_groups", n_groups(entities))
print("disjoint", groups_disjoint(["e2", "e3"], ["e1"]))
# Error: e1 queda a ambos lados del split
print("leak_disjoint", groups_disjoint(["e1", "e2"], ["e1"]))`,
          output: `mean 0.65
n_groups 3
disjoint True
leak_disjoint False`,
        },
        why: "`n_groups = len(set(...))` es perfilado del dataset; la prueba de group CV es la disyunción train∩valid = ∅ por entidad. Un random split clásico infla métricas cuando hay múltiples filas por entidad. El análisis de errores por slice se profundiza en S34. En We Do: set, round a 3 decimales e isdisjoint.",
        retrospective:
          "Disyunción por entidad es el contrato, no solo el mean de folds. El error clásico es `len(entities)` o confiar en KFold clásico con pares repetidos. Pregunta: si e1 cayera en train y valid del mismo fold, ¿qué métrica inflada verías y por qué? We Do: n_groups=3 y mean=0.65 exactos.",
      }
    ],
  },
  weDo: {
    intro: "Practicamos baselines responsables del workbench CP-N3-B con el caso sintético CASO-LIM-033. En cada tema reparas un cálculo defectuoso (prevalencia, dummy+costo, sigmoid/L2, stump, gap, beats o n_groups); luego enrutas fixtures válidos, adversos o faltantes; y cierras con fallo cerrado —continuar, rechazar o pedir evidencia— sin inventar valores por defecto.",
    steps: [
      {
        id: "S33-T1-A-E1",
        subtopicId: "S33-T1-A",
        kind: "guided",
        title: "Prevalencia y target sin fraud",
        preamble:
          "- **Contexto:** en CASO-LIM-033-1A el workbench exige unit, target de cola y prevalencia real antes de cualquier modelo.\n- **Meta:** corregir el cálculo de prevalencia y el check de nombre fraud.\n- **Éxito:** una línea `S33-T1-A PASS prevalence 0.25`.\n- **Límites:** `prevalence = round(sum(y)/len(y), 3)` (no `len(y)-1`); exige `fraud_name is False`; no inventes labels de fraude.",
        instruction:
          "1. Abre el starter: divide por `len(y)-1` y exige `fraud_name is True` (DEFECT).\n2. Cambia a `sum(y) / len(y)` redondeado a 3.\n3. Exige `fraud_name is False` con target `needs_review_7d`.\n4. Imprime `S33-T1-A`, el status (debe ser PASS) y la prevalencia calculada.",
        hint: "prevalence = round(sum(y)/len(y), 3); fraud_name = \"fraud\" in target.lower(); exige fraud_name is False y horizon > 0.",
        hints: [
          "prevalence = round(sum(y)/len(y), 3); fraud_name = \"fraud\" in target.lower(); exige fraud_name is False y horizon > 0.",
          "Con y=[0,1,0,0] hay un positivo de cuatro → 0.25. No uses len(y)-1.",
        ],
        edgeCases: ["falta horizon", "fixture adverso: target is_fraud (nombre prohibido)", "CASO-LIM-033-1A es sintético"],
        tests: "Tras corregir prevalencia y fraud_name, imprime `S33-T1-A PASS prevalence 0.25`.",
        feedback:
          "Con `y=[0,1,0,0]` la prevalencia es 0.25, no 0.333, y la línea impresa la muestra aunque el status ya diga PASS. Exigir `fraud_name True` sobre un target limpio invierte el control: el error de diseño es el nombre `is_fraud`, no el framing correcto.",
        retrospective:
          "Prevalencia = positivos / n, mirados **antes** del fit. El error clásico es off-by-one en el denominador o aceptar un target con «fraud» en el nombre. Siguiente (E2): enrutar válido, adverso e incompleto.",
        starterCode: {
          language: 'python',
          title: "s33-t1-a-e1.py",
          code: `# CASO-LIM-033 · unit/target/horizon + prevalencia
# DEFECT: divide por len(y)-1; acepta target con fraud
# TAREA: prevalence 0.25 y fraud_name False; imprime S33-T1-A PASS prevalence 0.25
unit, target, horizon = "entity_pair", "needs_review_7d", 7
y = [0, 1, 0, 0]
prevalence = round(sum(y) / (len(y) - 1), 3)  # DEFECT
fraud_name = "fraud" in target.lower()
meets_contract = (
    fraud_name is True  # DEFECT: debería ser False
    and horizon > 0
    and bool(unit)
)
status = "PASS" if meets_contract else "REJECT_FRAUD_TARGET"
print("S33-T1-A", status, "prevalence", prevalence)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t1-a-e1.py",
          code: `unit, target, horizon = "entity_pair", "needs_review_7d", 7
y = [0, 1, 0, 0]
prevalence = round(sum(y) / len(y), 3)
fraud_name = "fraud" in target.lower()
meets_contract = (
    fraud_name is False
    and horizon > 0
    and bool(unit)
)
status = "PASS" if meets_contract else "REJECT_FRAUD_TARGET"
print("S33-T1-A", status, "prevalence", prevalence)
assert meets_contract is True and prevalence == 0.25
` ,
          output: `S33-T1-A PASS prevalence 0.25` ,
        },
      },
      {
        id: "S33-T1-A-E2",
        subtopicId: "S33-T1-A",
        kind: "independent",
        title: "Assess de framing con prevalencia calculada",
        preamble:
          "- **Contexto:** el gate del workbench no solo «ve» el dict: exige prevalencia calculada y rechaza nombres de fraude, escritos como sea.\n- **Meta:** armar el fixture válido con prevalencia real y enrutar tres casos (limpio, `Is_Fraud`, sin horizon).\n- **Éxito:** `prevalence 0.25 PASS REJECT_FRAUD_TARGET MISSING:horizon`.\n- **Límites:** no hardcodes 0.25 en el assess: comprueba que la prevalencia esté entre 0 y 1; missing de horizon **antes** de mirar el contenido; datos sintéticos.",
        instruction:
          "1. Revisa el starter: `prevalence = 0.0` y assess da PASS si el target contiene `\"fraud\"` (DEFECT).\n2. Calcula prevalencia de `y=[0,1,0,0]`.\n3. Corrige `assess`: missing primero; luego `REJECT_FRAUD_TARGET` si `\"fraud\"` está en el target pasado a minúsculas; PASS solo con horizon > 0, unit y una prevalencia entre 0 y 1 (si no, `REJECT_FRAMING`).\n4. Imprime la prevalencia del válido y las tres salidas en orden.",
        hint: "prevalence = round(sum(y)/len(y), 3); el nombre se compara con record[\"target\"].lower(); missing antes de mirar contenido.",
        hints: [
          "Con y=[0,1,0,0] prevalencia=0.25; el válido lleva unit, target limpio, horizon=7 y prevalence calculada.",
          "Primero missing de horizon; después `\"fraud\" in record[\"target\"].lower()`; al final horizon > 0, unit truthy y 0 <= prevalence <= 1.",
        ],
        edgeCases: ["falta horizon", "fixture adverso: target Is_Fraud (nombre prohibido, con mayúsculas)", "otro lote con prevalencia 0.05 también pasa", "CASO-LIM-033-1A es sintético"],
        tests: "Produce `prevalence 0.25 PASS REJECT_FRAUD_TARGET MISSING:horizon`.",
        feedback:
          "El framing válido se alimenta de prevalencia calculada (0.25 sobre `y=[0,1,0,0]`), no inventada, y la línea impresa la muestra. `Is_Fraud` es una falla de producto en la cola de revisión, no un registro incompleto: el assess lo rechaza aunque el dict «se vea completo» y aunque el nombre venga con mayúsculas.",
        retrospective:
          "Hardcodear 0.25 «porque ya sabes el número» esconde un pipeline que no recalcula desbalance en el siguiente lote. El error clásico es dar PASS al nombre `is_fraud` por un if invertido. Pregunta: si mañana el lote tiene prevalencia 0.05, ¿qué se rompe si dejaste el 0.25 fijo? Luego (E3): CONTINUE / REJECT / REQUEST en lugar de PASS genérico.",
        starterCode: {
          language: 'python',
          title: "s33-t1-a-e2.py",
          code: `# CASO-LIM-033 · assess framing con prevalencia calculada
# DEFECT: prevalence inventada; da PASS cuando target contiene "fraud"
# TAREA: deriva prevalence; missing primero; PASS solo framing limpio
y = [0, 1, 0, 0]
unit, target, horizon = "entity_pair", "needs_review_7d", 7
prevalence = 0.0  # DEFECT: debe ser round(sum(y)/len(y), 3) → 0.25

def assess(record: dict) -> str:
    required = {"case_id", 'unit', 'target', 'horizon', 'prevalence'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if "fraud" in record["target"] else "REJECT_FRAUD_TARGET"

valid = {"case_id": "CASO-LIM-033-1A", "unit": unit, "target": target, "horizon": horizon, "prevalence": prevalence}
invalid = {"case_id": "CASO-LIM-033-1A", "unit": unit, "target": "Is_Fraud", "horizon": 7, "prevalence": 0.25}
incomplete = {k: v for k, v in valid.items() if k != "horizon"}
results = (assess(valid), assess(invalid), assess(incomplete))
print("prevalence", valid["prevalence"], *results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t1-a-e2.py",
          code: `y = [0, 1, 0, 0]
unit, target, horizon = "entity_pair", "needs_review_7d", 7
prevalence = round(sum(y) / len(y), 3)

def assess(record: dict) -> str:
    required = {"case_id", 'unit', 'target', 'horizon', 'prevalence'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if "fraud" in record["target"].lower():
        return "REJECT_FRAUD_TARGET"
    ok = record["horizon"] > 0 and bool(record["unit"]) and 0 <= record["prevalence"] <= 1
    return "PASS" if ok else "REJECT_FRAMING"

valid = {"case_id": "CASO-LIM-033-1A", "unit": unit, "target": target, "horizon": horizon, "prevalence": prevalence}
invalid = {"case_id": "CASO-LIM-033-1A", "unit": unit, "target": "Is_Fraud", "horizon": 7, "prevalence": 0.25}
incomplete = {k: v for k, v in valid.items() if k != "horizon"}
results = (assess(valid), assess(invalid), assess(incomplete))
print("prevalence", valid["prevalence"], *results)
assert results == ("PASS", "REJECT_FRAUD_TARGET", "MISSING:horizon")
assert assess({**valid, "prevalence": 0.05}) == "PASS"
` ,
          output: `prevalence 0.25 PASS REJECT_FRAUD_TARGET MISSING:horizon` ,
        },
      },
      {
        id: "S33-T1-A-E3",
        subtopicId: "S33-T1-A",
        kind: "transfer",
        title: "Fallo cerrado: CONTINUE o REQUEST_HORIZON",
        preamble:
          "- **Contexto:** en ops de riesgo no se inventa un horizonte de 7 días cuando falta: se pide evidencia.\n- **Meta:** decidir CONTINUE / REJECT_FRAUD_TARGET / REQUEST_HORIZON con prevalencia calculada.\n- **Éxito:** `prevalence 0.25 CONTINUE REJECT_FRAUD_TARGET REQUEST_HORIZON`.\n- **Límites:** missing → REQUEST_HORIZON (no CONTINUE); no inventes prevalence; is_fraud cierra con REJECT.",
        instruction:
          "1. Lee el DEFECT: prevalence inventada y missing devuelve CONTINUE.\n2. Calcula prevalencia real (0.25).\n3. En `decide`, missing → `REQUEST_HORIZON`; fraud en el nombre (en minúsculas) → `REJECT_FRAUD_TARGET`; limpio con horizon > 0, unit y prevalencia entre 0 y 1 → `CONTINUE`; si no, `REJECT_FRAMING`.\n4. Imprime la prevalencia del válido y las tres decisiones en orden.",
        hint: "prevalence = round(sum(y)/len(y), 3); missing → REQUEST_HORIZON antes de mirar fraud.",
        hints: [
          "Una ausencia no es un error de diseño: enrútala a REQUEST_HORIZON. is_fraud cierra con REJECT_FRAUD_TARGET.",
          "CONTINUE solo con target limpio, horizon > 0, unit truthy y una prevalencia entre 0 y 1; la línea impresa muestra si la calculaste.",
        ],
        edgeCases: ["falta horizon", "fixture adverso: target is_fraud (nombre prohibido)", "CASO-LIM-033-1A es sintético"],
        tests: "Produce `prevalence 0.25 CONTINUE REJECT_FRAUD_TARGET REQUEST_HORIZON`.",
        feedback:
          "CONTINUE solo con framing limpio y prevalencia mirada. REQUEST_* pide evidencia; REJECT_* cierra el error de nombre. No rellenes horizon por defecto en silencio: distorsiona el target de cola.",
        retrospective:
          "En ops de riesgo, ausencia de horizonte no es «OK con default»: se pide evidencia y se detiene el fit. El error clásico es rellenar 7 en silencio «porque el lab siempre usó 7». Pregunta: si el negocio pidiera `is_fraud` y un horizon inventado a la vez, ¿qué código de fallo cierra primero y por qué? Ese hábito se reutiliza en el You Do al cerrar el framing de CP-N3-B.",
        starterCode: {
          language: 'python',
          title: "s33-t1-a-e3.py",
          code: `# CASO-LIM-033 · decide framing con prevalencia calculada
# DEFECT: prevalence inventada; missing→CONTINUE; pred invertido
# TAREA: sin horizon → REQUEST_HORIZON; is_fraud → REJECT; limpio → CONTINUE
y = [0, 1, 0, 0]
prevalence = 1.0  # DEFECT: debe ser 0.25

def decide(record: dict) -> str:
    required = {"case_id", 'unit', 'target', 'horizon', 'prevalence'}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if "fraud" in record["target"] else "REJECT_FRAUD_TARGET"

valid = {"case_id": "CASO-LIM-033-1A", "unit": "entity_pair", "target": "needs_review_7d", "horizon": 7, "prevalence": prevalence}
invalid = {"case_id": "CASO-LIM-033-1A", "unit": "entity_pair", "target": "is_fraud", "horizon": 7, "prevalence": 0.25}
uncertain = {k: v for k, v in valid.items() if k != "horizon"}
results = [decide(item) for item in (valid, invalid, uncertain)]
print("prevalence", valid["prevalence"], *results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t1-a-e3.py",
          code: `y = [0, 1, 0, 0]
prevalence = round(sum(y) / len(y), 3)

def decide(record: dict) -> str:
    required = {"case_id", 'unit', 'target', 'horizon', 'prevalence'}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_HORIZON"
    if "fraud" in record["target"].lower():
        return "REJECT_FRAUD_TARGET"
    ok = record["horizon"] > 0 and bool(record["unit"]) and 0 <= record["prevalence"] <= 1
    return "CONTINUE" if ok else "REJECT_FRAMING"

valid = {"case_id": "CASO-LIM-033-1A", "unit": "entity_pair", "target": "needs_review_7d", "horizon": 7, "prevalence": prevalence}
invalid = {"case_id": "CASO-LIM-033-1A", "unit": "entity_pair", "target": "is_fraud", "horizon": 7, "prevalence": 0.25}
uncertain = {k: v for k, v in valid.items() if k != "horizon"}
results = [decide(item) for item in (valid, invalid, uncertain)]
print("prevalence", valid["prevalence"], *results)
assert results == ["CONTINUE", "REJECT_FRAUD_TARGET", "REQUEST_HORIZON"]
assert decide({**valid, "target": "Is_Fraud"}) == "REJECT_FRAUD_TARGET"
` ,
          output: `prevalence 0.25 CONTINUE REJECT_FRAUD_TARGET REQUEST_HORIZON` ,
        },
      },
      {
        id: "S33-T1-B-E1",
        subtopicId: "S33-T1-B",
        kind: "guided",
        title: "Dual baseline: dummy, costo y regla",
        preamble:
          "- **Contexto:** CASO-LIM-033-1B exige dummy majority **y** regla `x>=1` documentados antes del ML.\n- **Meta:** calcular dummy_acc≈0.667, cost=1 (un FP) y rule_acc=1.0.\n- **Éxito:** `S33-T1-B PASS`.\n- **Límites:** majority con `max(sorted(set(y)), key=y.count)` (no `min`); costo desde y vs. dummy; no dejes cost=0 inventado.",
        instruction:
          "1. Abre el starter: `min` de clase, cost=0 y `v < 1` en la regla (DEFECT).\n2. Cambia a `max` para majority.\n3. Suma c_fp/c_fn al comparar y vs. dummy.\n4. Regla con `v >= 1.0`; imprime `S33-T1-B PASS`.",
        hint: "El dummy predice siempre la clase que más aparece: cuéntalas y quédate con la ganadora. El coste sale de comparar y con esa predicción constante; la regla se evalúa aparte = [int(v>=1) for v in x].",
        hints: [
          "maj = max(...); dummy = [maj]*n; suma c_fp/c_fn al comparar y vs. dummy → cost=1, acc≈0.667.",
          "Regla: pred [1,1,0] sobre x=[1,1,0] → rule_acc=1.0. Documenta dummy **y** regla antes del ML.",
        ],
        edgeCases: ["falta cost", "fixture adverso: has_baseline=False o sin dummy", "CASO-LIM-033-1B es sintético"],
        tests: "dummy_acc==0.667, cost==1 y rule_acc==1.0 e imprime `S33-T1-B PASS`.",
        feedback:
          "Con y=[1,1,0] el majority es 1: un FP cuesta 1 (c_fp=1). La regla sobre x da pred perfecta. Usar min o hardcodear cost deja un «baseline» falso que el modelo «gana» sin mérito.",
        retrospective:
          "Dual baseline = dummy **y** regla, ambos calculados. El error clásico es documentar solo el dummy y olvidar que la regla ya puede ser perfecta. Siguiente (E2): assess con cost/acc derivados.",
        starterCode: {
          language: 'python',
          title: "s33-t1-b-e1.py",
          code: `# CASO-LIM-033 · dual baseline: dummy+costo + regla x>=thr
# DEFECT: majority con min; cost=0 hardcode; rule_acc no calculado
# TAREA: max + costo desde y vs. dummy; rule_acc de x>=1; PASS
y = [1, 1, 0]
x = [1.0, 1.0, 0.0]
c_fp, c_fn = 1, 5
maj = min(sorted(set(y)), key=y.count)  # DEFECT: minoría
dummy = [maj] * len(y)
dummy_acc = round(sum(a == b for a, b in zip(y, dummy)) / len(y), 3)
cost = 0  # DEFECT: debe derivarse de FP/FN
rule_pred = [int(v < 1.0) for v in x]  # DEFECT: umbral invertido
rule_acc = round(sum(a == b for a, b in zip(y, rule_pred)) / len(y), 3)
meets_contract = dummy_acc == 0.667 and cost == 1 and rule_acc == 1.0
status = "PASS" if meets_contract else "REJECT_NO_BASELINE"
print("S33-T1-B", status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t1-b-e1.py",
          code: `y = [1, 1, 0]
x = [1.0, 1.0, 0.0]
c_fp, c_fn = 1, 5
maj = max(sorted(set(y)), key=y.count)
dummy = [maj] * len(y)
dummy_acc = round(sum(a == b for a, b in zip(y, dummy)) / len(y), 3)
cost = 0
for yt, yp in zip(y, dummy):
    if yp == 1 and yt == 0:
        cost += c_fp
    if yp == 0 and yt == 1:
        cost += c_fn
rule_pred = [int(v >= 1.0) for v in x]
rule_acc = round(sum(a == b for a, b in zip(y, rule_pred)) / len(y), 3)
meets_contract = dummy_acc == 0.667 and cost == 1 and rule_acc == 1.0
status = "PASS" if meets_contract else "REJECT_NO_BASELINE"
print("S33-T1-B", status)
assert meets_contract is True
` ,
          output: `S33-T1-B PASS` ,
        },
      },
      {
        id: "S33-T1-B-E2",
        subtopicId: "S33-T1-B",
        kind: "independent",
        title: "Assess de baseline con cost calculado",
        preamble:
          "- **Contexto:** el contrato del gate se alimenta de números reales, no de un dict pre-rellenado a mano.\n- **Meta:** derivar dummy_acc y cost; enrutar válido / sin baseline / sin cost.\n- **Éxito:** `cost 1 PASS REJECT_NO_BASELINE MISSING:cost`.\n- **Límites:** missing de cost primero; no des PASS si `has_baseline is False`; deriva cost como en E1.",
        instruction:
          "1. Revisa el starter: `cost = None` y assess invertido (DEFECT).\n2. Deriva cost de FP/FN sobre el dummy.\n3. PASS solo con has_baseline True, cost no nulo y una accuracy del dummy entre 0 y 1.\n4. Imprime el cost del válido y las tres salidas.",
        hint: "Primero missing; luego has_baseline True, cost is not None y 0 <= dummy_acc <= 1. Deriva dummy_acc/cost como en E1.",
        hints: [
          "maj = max(sorted(set(y)), key=y.count); dummy = [maj]*n; acc y cost desde y vs. dummy (c_fp=1, c_fn=5).",
          "Con y=[1,1,0] esperas dummy_acc≈0.667 y cost=1 en el fixture válido; la línea impresa empieza con ese cost.",
        ],
        edgeCases: ["falta cost", "fixture adverso: has_baseline=False o sin dummy", "CASO-LIM-033-1B es sintético"],
        tests: "Produce exactamente `cost 1 PASS REJECT_NO_BASELINE MISSING:cost` con cost/acc derivados en el válido.",
        feedback:
          "El contrato se alimenta de números calculados de y vs. dummy, no de un dict pre-rellenado. Sin cost no hay impacto de cola defendible, y una accuracy fuera de 0 a 1 delata un cálculo roto.",
        retrospective:
          "Un baseline sin costo es incompleto para la cola (FP/FN asimétricos). El error clásico es un dict «válido» con cost None. Luego (E3): REQUEST_COST en lugar de inventar c_fn.",
        starterCode: {
          language: 'python',
          title: "s33-t1-b-e2.py",
          code: `# CASO-LIM-033 · assess baseline con fields calculados
# DEFECT: cost/acc no derivados; da PASS cuando has_baseline es False
# TAREA: deriva dummy_acc+cost; missing de cost primero; PASS solo con baseline real
y = [1, 1, 0]
c_fp, c_fn = 1, 5
maj = max(sorted(set(y)), key=y.count)
dummy = [maj] * len(y)
dummy_acc = round(sum(a == b for a, b in zip(y, dummy)) / len(y), 3)
cost = None  # DEFECT: deriva FP/FN como en E1

def assess(record: dict) -> str:
    required = {"case_id", 'dummy_acc', 'cost', 'has_baseline'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["has_baseline"] is False else "REJECT_NO_BASELINE"

valid = {"case_id": "CASO-LIM-033-1B", "dummy_acc": dummy_acc, "cost": cost, "has_baseline": True}
invalid = {"case_id": "CASO-LIM-033-1B", "dummy_acc": 0.0, "cost": 0, "has_baseline": False}
incomplete = {k: v for k, v in valid.items() if k != "cost"}
results = (assess(valid), assess(invalid), assess(incomplete))
print("cost", valid["cost"], *results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t1-b-e2.py",
          code: `y = [1, 1, 0]
c_fp, c_fn = 1, 5
maj = max(sorted(set(y)), key=y.count)
dummy = [maj] * len(y)
dummy_acc = round(sum(a == b for a, b in zip(y, dummy)) / len(y), 3)
cost = 0
for yt, yp in zip(y, dummy):
    if yp == 1 and yt == 0:
        cost += c_fp
    if yp == 0 and yt == 1:
        cost += c_fn

def assess(record: dict) -> str:
    required = {"case_id", 'dummy_acc', 'cost', 'has_baseline'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = record["has_baseline"] is True and record["cost"] is not None and 0 <= record["dummy_acc"] <= 1
    return "PASS" if ok else "REJECT_NO_BASELINE"

valid = {"case_id": "CASO-LIM-033-1B", "dummy_acc": dummy_acc, "cost": cost, "has_baseline": True}
invalid = {"case_id": "CASO-LIM-033-1B", "dummy_acc": 0.0, "cost": 0, "has_baseline": False}
incomplete = {k: v for k, v in valid.items() if k != "cost"}
results = (assess(valid), assess(invalid), assess(incomplete))
print("cost", valid["cost"], *results)
assert results == ("PASS", "REJECT_NO_BASELINE", "MISSING:cost")
assert valid["dummy_acc"] == 0.667 and valid["cost"] == 1
` ,
          output: `cost 1 PASS REJECT_NO_BASELINE MISSING:cost` ,
        },
      },
      {
        id: "S33-T1-B-E3",
        subtopicId: "S33-T1-B",
        kind: "transfer",
        title: "REQUEST_COST si falta el costo de cola",
        preamble:
          "- **Contexto:** en el workbench, un c_fn inventado «porque 5 suena bien» distorsiona la promoción del modelo; el 5 de este caso sí es un dato, acordado con la mesa de revisión.\n- **Meta:** derivar cost real y decidir CONTINUE / REJECT_NO_BASELINE / REQUEST_COST.\n- **Éxito:** `cost 1 CONTINUE REJECT_NO_BASELINE REQUEST_COST`.\n- **Límites:** no dejes cost=99; missing → REQUEST_COST; has_baseline False → REJECT.",
        instruction:
          "1. Lee el DEFECT: cost hardcode y missing devuelve CONTINUE.\n2. Deriva cost de y vs. dummy (esperado 1).\n3. Corrige `decide` a REQUEST_COST / REJECT / CONTINUE según el caso.\n4. Imprime el cost del válido y las tres decisiones.",
        hint: "Deriva acc/cost como en E1; missing de cost → REQUEST_COST; has_baseline False → REJECT.",
        hints: [
          "Con y=[1,1,0] dummy majority → acc≈0.667 y cost=1. No inventes el costo en el válido: la línea impresa lo muestra.",
          "CONTINUE solo con has_baseline True, cost no nulo y una accuracy del dummy entre 0 y 1.",
        ],
        edgeCases: ["falta cost", "fixture adverso: has_baseline=False o sin dummy", "CASO-LIM-033-1B es sintético"],
        tests: "Produce `cost 1 CONTINUE REJECT_NO_BASELINE REQUEST_COST` con cost/acc derivados en el válido.",
        feedback:
          "El costo de cola se calcula o se pide; no se inventa un c_fn por defecto en silencio. Un default mudo sesga la promoción del modelo, y un cost 99 dejado en el starter aparece al inicio de la línea impresa.",
        retrospective:
          "El costo se calcula o se pide; no se inventa. El error clásico es rellenar defaults en silencio. Pregunta: ¿qué riesgo hay si c_fn real es mucho mayor que el del lab?",
        starterCode: {
          language: 'python',
          title: "s33-t1-b-e3.py",
          code: `# CASO-LIM-033 · decide baseline con cost calculado
# DEFECT: cost hardcode; missing→CONTINUE; pred invertido
# TAREA: deriva dummy_acc+cost; sin cost → REQUEST; sin baseline → REJECT
y = [1, 1, 0]
c_fp, c_fn = 1, 5  # costos acordados con la mesa de revisión (dato del caso)
maj = max(sorted(set(y)), key=y.count)
dummy = [maj] * len(y)
dummy_acc = round(sum(a == b for a, b in zip(y, dummy)) / len(y), 3)
cost = 99  # DEFECT: debe derivarse de FP/FN (esperado 1)

def decide(record: dict) -> str:
    required = {"case_id", 'dummy_acc', 'cost', 'has_baseline'}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["has_baseline"] is False else "REJECT_NO_BASELINE"

valid = {"case_id": "CASO-LIM-033-1B", "dummy_acc": dummy_acc, "cost": cost, "has_baseline": True}
invalid = {"case_id": "CASO-LIM-033-1B", "dummy_acc": 0.0, "cost": None, "has_baseline": False}
uncertain = {k: v for k, v in valid.items() if k != "cost"}
results = [decide(item) for item in (valid, invalid, uncertain)]
print("cost", valid["cost"], *results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t1-b-e3.py",
          code: `y = [1, 1, 0]
c_fp, c_fn = 1, 5  # costos acordados con la mesa de revisión (dato del caso)
maj = max(sorted(set(y)), key=y.count)
dummy = [maj] * len(y)
dummy_acc = round(sum(a == b for a, b in zip(y, dummy)) / len(y), 3)
cost = 0
for yt, yp in zip(y, dummy):
    if yp == 1 and yt == 0:
        cost += c_fp
    if yp == 0 and yt == 1:
        cost += c_fn

def decide(record: dict) -> str:
    required = {"case_id", 'dummy_acc', 'cost', 'has_baseline'}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_COST"
    ok = record["has_baseline"] is True and record["cost"] is not None and 0 <= record["dummy_acc"] <= 1
    return "CONTINUE" if ok else "REJECT_NO_BASELINE"

valid = {"case_id": "CASO-LIM-033-1B", "dummy_acc": dummy_acc, "cost": cost, "has_baseline": True}
invalid = {"case_id": "CASO-LIM-033-1B", "dummy_acc": 0.0, "cost": None, "has_baseline": False}
uncertain = {k: v for k, v in valid.items() if k != "cost"}
results = [decide(item) for item in (valid, invalid, uncertain)]
print("cost", valid["cost"], *results)
assert results == ["CONTINUE", "REJECT_NO_BASELINE", "REQUEST_COST"]
assert valid["dummy_acc"] == 0.667 and valid["cost"] == 1
` ,
          output: `cost 1 CONTINUE REJECT_NO_BASELINE REQUEST_COST` ,
        },
      },
      {
        id: "S33-T2-A-E1",
        subtopicId: "S33-T2-A",
        kind: "guided",
        title: "Sigmoid, thr 0.6 y L2 documentada",
        preamble:
          "- **Contexto:** CASO-LIM-033-2A exige la sigmoide, una pred umbralada, l2_sq diagnóstico y `penalty=\"l2\"`.\n- **Meta:** p0=σ(0)=0.5 como control de la sigmoide; pred=0 con thr=0.6, porque σ(0.2)≈0.55; l2_sq=5 y penalty l2.\n- **Éxito:** `S33-T2-A PASS`.\n- **Límites:** l2_sq = sum(v*v), no abs; thr del lab = 0.6; no dejes `penalty=None`, que en scikit-learn significa entrenar sin penalización.",
        instruction:
          "1. Abre el starter: thr=0.5, `penalty=None`, sum(abs(v)) (DEFECT).\n2. Fija thr=0.6 y penalty=\"l2\".\n3. Cambia a sum(v*v) para l2_sq.\n4. Imprime `S33-T2-A PASS`.",
        hint: "p0 = sigmoid(0) = 0.5; pred = int(sigmoid(w*x+b) >= thr); l2_sq = sum(v*v for v in ws); penalty debe ser \"l2\".",
        hints: [
          "p0 = sigmoid(0) = 0.5; pred = int(sigmoid(w*x+b) >= thr); l2_sq = sum(v*v for v in ws).",
          "σ(0.2)≈0.55 < 0.6 → pred 0. l2_sq de [1,2] es 5 (diagnóstico de magnitud; no uses abs ni la raíz).",
        ],
        edgeCases: ["falta p", "fixture adverso: penalty distinta de l2", "CASO-LIM-033-2A es sintético"],
        tests: "p0==0.5, pred==0, l2_sq==5, penalty==\"l2\" e imprime `S33-T2-A PASS`.",
        feedback:
          "σ(0.2)≈0.55 no alcanza thr=0.6 → pred 0; `p0` es solo σ(0)=0.5, el control de que la sigmoide está bien escrita. L1 (suma de |w|) no es l2_sq. El gate exige la config L2, no un umbral mágico sobre Σw².",
        retrospective:
          "Cuatro piezas: sigmoid, thr de producto, l2_sq diagnóstico, penalty en params. El error clásico es confiar thr=0.5 «porque es el default». Siguiente (E2): assess con `penalty=None` como adverso.",
        starterCode: {
          language: 'python',
          title: "s33-t2-a-e1.py",
          code: `# CASO-LIM-033 · sigmoid + thr + l2_sq diagnóstico + penalty
# DEFECT: L1 en vez de Σw²; thr=0.5; penalty sin declarar l2
# TAREA: p0==0.5, pred==0 con thr=0.6, l2_sq==5, penalty=="l2"
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

ws, w, b, x = [1, 2], 1.0, 0.0, 0.2
thr = 0.5  # DEFECT: debe ser 0.6 para el caso del lab
penalty = None  # DEFECT: None entrena sin penalización; debe ser "l2"
p0 = round(sigmoid(0), 3)  # control: σ(0) = 0.5
pred = int(sigmoid(w * x + b) >= thr)  # σ(0.2) ≈ 0.55
l2_sq = sum(abs(v) for v in ws)  # DEFECT: L1
meets_contract = p0 == 0.5 and pred == 0 and l2_sq == 5 and penalty == "l2"
status = "PASS" if meets_contract else "REJECT_UNREGULARIZED"
print("S33-T2-A", status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t2-a-e1.py",
          code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

ws, w, b, x = [1, 2], 1.0, 0.0, 0.2
thr = 0.6
penalty = "l2"
p0 = round(sigmoid(0), 3)  # control: σ(0) = 0.5
pred = int(sigmoid(w * x + b) >= thr)  # σ(0.2) ≈ 0.55
l2_sq = sum(v * v for v in ws)
meets_contract = p0 == 0.5 and pred == 0 and l2_sq == 5 and penalty == "l2"
status = "PASS" if meets_contract else "REJECT_UNREGULARIZED"
print("S33-T2-A", status)
assert meets_contract is True
` ,
          output: `S33-T2-A PASS` ,
        },
      },
      {
        id: "S33-T2-A-E2",
        subtopicId: "S33-T2-A",
        kind: "independent",
        title: "Assess: penalty l2, no solo l2_sq",
        preamble:
          "- **Contexto:** un vector con pesos no nulos puede venir de un fit **sin** regularizar; el gate mira la declaración.\n- **Meta:** enrutar válido (penalty l2) / adverso (`penalty=None`, sin penalización) / sin p.\n- **Éxito:** `PASS REJECT_UNREGULARIZED MISSING:p`.\n- **Límites:** missing de p primero; PASS solo con penalty==\"l2\" y p/pred válidos; l2_sq no sustituye la config.",
        instruction:
          "1. Revisa el assess invertido (PASS si penalty is None).\n2. Deja p, pred y l2 como vienen: ya están calculados.\n3. PASS solo si penalty==\"l2\" y rangos OK.\n4. Imprime las tres salidas.",
        hint: "Primero missing de p; luego exige penalty==\"l2\", p en [0,1], pred en {0,1}. l2_sq=5 es diagnóstico, no la prueba de L2.",
        hints: [
          "p = round(sigmoid(0), 3); pred = int(sigmoid(1*0.2+0) >= 0.6); l2 = sum(v*v for v in [1,2]).",
          "El adverso con `penalty=None` falla aunque l2_sq > 0: la config, no la magnitud, prueba L2.",
        ],
        edgeCases: ["falta p", "fixture adverso: penalty=None (sin L2 documentada)", "CASO-LIM-033-2A es sintético"],
        tests: "Produce `PASS REJECT_UNREGULARIZED MISSING:p` con p/pred/l2 y penalty derivados en el válido.",
        feedback:
          "El gate de regularización exige `penalty=\"l2\"` documentada en params. Un `l2_sq=5` solo describe magnitudes de coeficientes: un fit sin regularizar también puede dejar pesos no nulos. El adverso con `penalty=None` debe fallar aunque el número se vea «grande».",
        retrospective:
          "Declarar L2 es un contrato de entrenamiento, no un umbral mágico sobre Σw². El error clásico es «ya hay pesos ⇒ ya hay L2». Pregunta: ¿qué más reportarías junto a `penalty` (C o λ) para que un revisor de PR no tenga que adivinar la fuerza? Luego (E3): REQUEST_SIGMOID si falta p.",
        starterCode: {
          language: 'python',
          title: "s33-t2-a-e2.py",
          code: `# CASO-LIM-033 · assess logística: penalty L2 + p/pred/l2_sq
# DEFECT: da PASS cuando penalty es None (sin penalización)
# TAREA: PASS solo con penalty=="l2" y p/pred en rango
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

p = round(sigmoid(0), 3)
pred = int(sigmoid(1.0 * 0.2 + 0.0) >= 0.6)
l2 = float(sum(v * v for v in [1, 2]))

def assess(record: dict) -> str:
    required = {"case_id", 'p', 'pred', 'l2', 'penalty'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["penalty"] is None else "REJECT_UNREGULARIZED"

valid = {"case_id": "CASO-LIM-033-2A", "p": p, "pred": pred, "l2": l2, "penalty": "l2"}
invalid = {"case_id": "CASO-LIM-033-2A", "p": 0.5, "pred": 0, "l2": 5.0, "penalty": None}
incomplete = {k: v for k, v in valid.items() if k != "p"}
results = (assess(valid), assess(invalid), assess(incomplete))
print(*results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t2-a-e2.py",
          code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

p = round(sigmoid(0), 3)
pred = int(sigmoid(1.0 * 0.2 + 0.0) >= 0.6)
l2 = float(sum(v * v for v in [1, 2]))

def assess(record: dict) -> str:
    required = {"case_id", 'p', 'pred', 'l2', 'penalty'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = (
        record["penalty"] == "l2"
        and 0 <= record["p"] <= 1
        and record["pred"] in (0, 1)
    )
    return "PASS" if ok else "REJECT_UNREGULARIZED"

valid = {"case_id": "CASO-LIM-033-2A", "p": p, "pred": pred, "l2": l2, "penalty": "l2"}
invalid = {"case_id": "CASO-LIM-033-2A", "p": 0.5, "pred": 0, "l2": 5.0, "penalty": None}
incomplete = {k: v for k, v in valid.items() if k != "p"}
results = (assess(valid), assess(invalid), assess(incomplete))
print(*results)
assert results == ("PASS", "REJECT_UNREGULARIZED", "MISSING:p")
assert valid["p"] == 0.5 and valid["pred"] == 0 and valid["l2"] == 5.0 and valid["penalty"] == "l2"
` ,
          output: `PASS REJECT_UNREGULARIZED MISSING:p` ,
        },
      },
      {
        id: "S33-T2-A-E3",
        subtopicId: "S33-T2-A",
        kind: "transfer",
        title: "REQUEST_SIGMOID si falta la probabilidad",
        preamble:
          "- **Contexto:** priorizar cola sin p en [0,1] es adivinar; sin L2 documentada el modelo no pasa el gate del lab.\n- **Meta:** decide CONTINUE / REJECT_UNREGULARIZED / REQUEST_SIGMOID.\n- **Éxito:** `CONTINUE REJECT_UNREGULARIZED REQUEST_SIGMOID`.\n- **Límites:** missing → REQUEST_SIGMOID; no trates `penalty=None` como CONTINUE aunque l2>0.",
        instruction:
          "1. Lee el DEFECT: missing→CONTINUE y PASS invertido sobre penalty.\n2. Missing → `REQUEST_SIGMOID`.\n3. penalty==\"l2\" + p/pred válidos → CONTINUE; si no → REJECT_UNREGULARIZED.\n4. Imprime las tres decisiones.",
        hint: "Missing → REQUEST_SIGMOID; registro completo con penalty==\"l2\" y p/pred válidos → CONTINUE.",
        hints: [
          "Missing → REQUEST_SIGMOID; registro completo con penalty==\"l2\" y p/pred válidos → CONTINUE.",
          "No trates `penalty=None` como CONTINUE aunque l2_sq > 0.",
        ],
        edgeCases: ["falta p", "fixture adverso: penalty=None", "CASO-LIM-033-2A es sintético"],
        tests: "Produce `CONTINUE REJECT_UNREGULARIZED REQUEST_SIGMOID`.",
        feedback:
          "Sin probabilidad sigmoid en [0,1] no se prioriza cola: es adivinar. Sin `penalty=\"l2\"` documentada el modelo no pasa el gate del workbench de revisión, aunque `l2_sq` sea positivo. Missing de p → REQUEST, no CONTINUE.",
        retrospective:
          "Sin sigmoid no hay score de cola; sin penalty l2 no se acepta el modelo. El error clásico es «seguir con CONTINUE» cuando falta p. Pregunta: ¿qué pedirías si falta C o λ además del penalty?",
        starterCode: {
          language: 'python',
          title: "s33-t2-a-e3.py",
          code: `# CASO-LIM-033 · decide logística (REQUEST_SIGMOID / REJECT_UNREGULARIZED)
# DEFECT: missing→CONTINUE; pred invertido sobre penalty
# TAREA: sin p → REQUEST_SIGMOID; penalty!="l2" → REJECT; l2 documentada → CONTINUE
def decide(record: dict) -> str:
    required = {"case_id", 'p', 'pred', 'l2', 'penalty'}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["penalty"] is None else "REJECT_UNREGULARIZED"

valid = {"case_id": "CASO-LIM-033-2A", **{'p': 0.5, 'pred': 0, 'l2': 5.0, 'penalty': 'l2'}}
invalid = {"case_id": "CASO-LIM-033-2A", **{'p': 0.5, 'pred': 0, 'l2': 5.0, 'penalty': None}}
uncertain = {**valid}
uncertain.pop("p")
results = [decide(item) for item in (valid, invalid, uncertain)]
print(*results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t2-a-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", 'p', 'pred', 'l2', 'penalty'}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_SIGMOID"
    ok = (
        record["penalty"] == "l2"
        and 0 <= record["p"] <= 1
        and record["pred"] in (0, 1)
    )
    return "CONTINUE" if ok else "REJECT_UNREGULARIZED"

valid = {"case_id": "CASO-LIM-033-2A", **{'p': 0.5, 'pred': 0, 'l2': 5.0, 'penalty': 'l2'}}
invalid = {"case_id": "CASO-LIM-033-2A", **{'p': 0.5, 'pred': 0, 'l2': 5.0, 'penalty': None}}
uncertain = {**valid}
uncertain.pop("p")
results = [decide(item) for item in (valid, invalid, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_UNREGULARIZED", "REQUEST_SIGMOID"]
` ,
          output: `CONTINUE REJECT_UNREGULARIZED REQUEST_SIGMOID` ,
        },
      },
      {
        id: "S33-T2-B-E1",
        subtopicId: "S33-T2-B",
        kind: "guided",
        title: "Ranking |coef| sin claim causal",
        preamble:
          "- **Contexto:** el informe del workbench lista features S32 por importancia de coeficiente solo si están escaladas. Aquí hay tres: `shared_phone`, `night_ratio` (la proporción de operaciones nocturnas, con peso negativo) y `amount_z`.\n- **Meta:** ranking `['shared_phone', 'night_ratio', 'amount_z']`, scaled True, causal False.\n- **Éxito:** `S33-T2-B PASS`.\n- **Límites:** `sorted(..., key=abs, reverse=True)`; no exijas causal True; no compares |coef| si scaled=False.",
        instruction:
          "1. Abre el starter: sorted sin reverse y causal is True en el contrato (DEFECT).\n2. Añade reverse=True y conserva `abs` en la clave.\n3. Exige causal is False (y scaled True, el ranking completo correcto).\n4. Imprime `S33-T2-B PASS`.",
        hint: "Lo que importa es la magnitud del coeficiente, no su signo: un peso negativo grande pesa tanto como uno positivo grande. Ordena por esa magnitud, de mayor a menor.",
        hints: [
          "ranked = sorted(coefs, key=lambda k: abs(coefs[k]), reverse=True); night_ratio (-0.5) va antes que amount_z (-0.2).",
          "scaled True y causal False son obligatorios antes de rankear para el informe.",
        ],
        edgeCases: ["falta scaled", "fixture adverso: scaled=False o causal=True", "un peso negativo grande (night_ratio)", "CASO-LIM-033-2B es sintético"],
        tests: "Tras reverse=True y causal=False, el ranking es `['shared_phone', 'night_ratio', 'amount_z']` e imprime `S33-T2-B PASS`.",
        feedback:
          "Sin reverse el ranking empieza por amount_z, el peso de menor magnitud, y sin `abs` night_ratio cae al final por ser negativo. Exigir causal True pide justo lo que el informe prohíbe: afirmar una causa a partir de un coeficiente.",
        retrospective:
          "|coef| descendente + causal=False. El error clásico es ordenar al revés, olvidar el valor absoluto o «demostrar causa» con un signo. Siguiente (E2): assess con scaled False como adverso.",
        starterCode: {
          language: 'python',
          title: "s33-t2-b-e1.py",
          code: `# CASO-LIM-033 · rank |coef| features S32
# DEFECT: orden ascendente; exige causal True
# TAREA: ranking por |w| desc; shared_phone, night_ratio, amount_z; causal=False
coefs = {"shared_phone": 0.8, "night_ratio": -0.5, "amount_z": -0.2}
scaled, causal = True, False
ranked = sorted(coefs, key=lambda k: abs(coefs[k]))  # DEFECT: falta reverse=True
expected = ["shared_phone", "night_ratio", "amount_z"]
meets_contract = ranked == expected and scaled is True and causal is True  # DEFECT
status = "PASS" if meets_contract else "REJECT_UNSCALED_COEF"
print("S33-T2-B", status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t2-b-e1.py",
          code: `coefs = {"shared_phone": 0.8, "night_ratio": -0.5, "amount_z": -0.2}
scaled, causal = True, False
ranked = sorted(coefs, key=lambda k: abs(coefs[k]), reverse=True)
expected = ["shared_phone", "night_ratio", "amount_z"]
meets_contract = ranked == expected and scaled is True and causal is False
status = "PASS" if meets_contract else "REJECT_UNSCALED_COEF"
print("S33-T2-B", status)
assert meets_contract is True
` ,
          output: `S33-T2-B PASS` ,
        },
      },
      {
        id: "S33-T2-B-E2",
        subtopicId: "S33-T2-B",
        kind: "independent",
        title: "Assess de coefs escalados y no causales",
        preamble:
          "- **Contexto:** un informe con scaled=False o con causal=True no debe pasar el gate de interpretación, y cada falla tiene su código.\n- **Meta:** top calculado + cuatro rutas PASS / REJECT_UNSCALED_COEF / REJECT_CAUSAL_CLAIM / MISSING:scaled.\n- **Éxito:** `shared_phone PASS REJECT_UNSCALED_COEF REJECT_CAUSAL_CLAIM MISSING:scaled`.\n- **Límites:** missing de scaled primero; cada bandera rechaza por sí sola; no des PASS a ningún adverso.",
        instruction:
          "1. Corrige el ranking con reverse=True: el top debe ser shared_phone.\n2. En `assess`, missing primero; scaled distinto de True → `REJECT_UNSCALED_COEF`; causal distinto de False → `REJECT_CAUSAL_CLAIM`; si no, PASS.\n3. Mantén los dos adversos: uno sin escalar y otro escalado pero con claim causal.\n4. Imprime el top y las cuatro salidas.",
        hint: "Ordena las features por magnitud del coeficiente, de mayor a menor; el top es la primera. Revisa cada bandera en su propio if.",
        hints: [
          "top debe ser shared_phone; el válido lleva top, scaled True y causal False.",
          "Un solo if con `or` no dice qué bandera falló: con dos ifs, el adverso escalado pero causal sale REJECT_CAUSAL_CLAIM.",
        ],
        edgeCases: ["falta scaled", "fixture adverso: scaled=False", "fixture adverso: scaled=True pero causal=True", "CASO-LIM-033-2B es sintético"],
        tests: "Produce `shared_phone PASS REJECT_UNSCALED_COEF REJECT_CAUSAL_CLAIM MISSING:scaled` con top calculado.",
        feedback:
          "El ranking de features S32 solo se acepta escalado y sin claim causal, y cada bandera rechaza por sí sola. Un gate que mira solo `scaled` deja pasar el informe escalado que afirma causa; por eso hay un adverso para cada bandera.",
        retrospective:
          "Un informe de cola con `scaled=False` o `causal=True` no es «casi OK»: es un overclaim de importancia o de causa. El error clásico es rankear features crudas «porque el número se ve grande». Pregunta: si el top correcto es `shared_phone` pero `causal=True`, ¿qué daño hace a la mesa de revisión de Lima? Luego (E3): REQUEST_SCALE_FLAG.",
        starterCode: {
          language: 'python',
          title: "s33-t2-b-e2.py",
          code: `# CASO-LIM-033 · assess coefs con top calculado
# DEFECT: ranking ascendente; da PASS cuando scaled=False o causal=True
# TAREA: top=shared_phone; missing de scaled primero; un código por bandera
coefs = {"shared_phone": 0.8, "amount_z": -0.2}
ranked = sorted(coefs, key=lambda k: abs(coefs[k]))  # DEFECT: falta reverse=True
top = ranked[0]
scaled, causal = True, False

def assess(record: dict) -> str:
    required = {"case_id", 'coefs', 'top', 'scaled', 'causal'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["scaled"] is False or record["causal"] is True else "REJECT_UNSCALED_COEF"

valid = {"case_id": "CASO-LIM-033-2B", "coefs": coefs, "top": top, "scaled": scaled, "causal": causal}
unscaled = {**valid, "scaled": False}
causal_claim = {**valid, "causal": True}
incomplete = {k: v for k, v in valid.items() if k != "scaled"}
results = (assess(valid), assess(unscaled), assess(causal_claim), assess(incomplete))
print(top, *results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t2-b-e2.py",
          code: `coefs = {"shared_phone": 0.8, "amount_z": -0.2}
ranked = sorted(coefs, key=lambda k: abs(coefs[k]), reverse=True)
top = ranked[0]
scaled, causal = True, False

def assess(record: dict) -> str:
    required = {"case_id", 'coefs', 'top', 'scaled', 'causal'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["scaled"] is not True:
        return "REJECT_UNSCALED_COEF"
    if record["causal"] is not False:
        return "REJECT_CAUSAL_CLAIM"
    return "PASS"

valid = {"case_id": "CASO-LIM-033-2B", "coefs": coefs, "top": top, "scaled": scaled, "causal": causal}
unscaled = {**valid, "scaled": False}
causal_claim = {**valid, "causal": True}
incomplete = {k: v for k, v in valid.items() if k != "scaled"}
results = (assess(valid), assess(unscaled), assess(causal_claim), assess(incomplete))
print(top, *results)
assert results == ("PASS", "REJECT_UNSCALED_COEF", "REJECT_CAUSAL_CLAIM", "MISSING:scaled")
assert top == "shared_phone"
` ,
          output: `shared_phone PASS REJECT_UNSCALED_COEF REJECT_CAUSAL_CLAIM MISSING:scaled` ,
        },
      },
      {
        id: "S33-T2-B-E3",
        subtopicId: "S33-T2-B",
        kind: "transfer",
        title: "REQUEST_SCALE_FLAG antes de rankear",
        preamble:
          "- **Contexto:** si el log no trae `scaled`, no inventes True: pides el flag y detienes el ranking engañoso.\n- **Meta:** decide CONTINUE / REJECT_UNSCALED_COEF / REJECT_CAUSAL_CLAIM / REQUEST_SCALE_FLAG.\n- **Éxito:** `CONTINUE REJECT_UNSCALED_COEF REJECT_CAUSAL_CLAIM REQUEST_SCALE_FLAG`.\n- **Límites:** missing → REQUEST_SCALE_FLAG antes de mirar causal; sin escalar → REJECT_UNSCALED_COEF; con claim causal → REJECT_CAUSAL_CLAIM.",
        instruction:
          "1. Lee el DEFECT: missing→CONTINUE y predicado invertido.\n2. Missing → `REQUEST_SCALE_FLAG`.\n3. scaled distinto de True → `REJECT_UNSCALED_COEF`; causal distinto de False → `REJECT_CAUSAL_CLAIM`; si no, CONTINUE.\n4. Imprime las cuatro decisiones.",
        hint: "Missing → REQUEST_SCALE_FLAG antes de mirar causal; luego un if por bandera.",
        hints: [
          "Missing → REQUEST_SCALE_FLAG antes de mirar causal.",
          "CONTINUE solo con scaled True y causal False; el adverso escalado con causal True sale REJECT_CAUSAL_CLAIM.",
        ],
        edgeCases: ["falta scaled", "fixture adverso: scaled=False", "fixture adverso: scaled=True pero causal=True", "CASO-LIM-033-2B es sintético"],
        tests: "Produce `CONTINUE REJECT_UNSCALED_COEF REJECT_CAUSAL_CLAIM REQUEST_SCALE_FLAG`.",
        feedback:
          "Pedir el scale flag evita rankings engañosos en el informe de cola: sin z-score, |coef| miente sobre importancia relativa. Missing de `scaled` → REQUEST, no inventar True ni rankear «igual». Con un if por bandera, el informe escalado que afirma causa sale REJECT_CAUSAL_CLAIM y no pasa como CONTINUE.",
        retrospective:
          "Pedir el scale flag es fail-closed de interpretación. El error clásico es rankear «igual» sin saber la escala. Pregunta: ¿qué harías si scaled=True pero las columnas no son z-score de S32?",
        starterCode: {
          language: 'python',
          title: "s33-t2-b-e3.py",
          code: `# CASO-LIM-033 · decide coeficientes (REQUEST_SCALE_FLAG / REJECT_*)
# DEFECT: missing→CONTINUE; pred invertido sobre flags
# TAREA: sin scaled → REQUEST_SCALE_FLAG; un REJECT por bandera; ok → CONTINUE
def decide(record: dict) -> str:
    required = {"case_id", 'coefs', 'scaled', 'causal'}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["scaled"] is False or record["causal"] is True else "REJECT_UNSCALED_COEF"

valid = {"case_id": "CASO-LIM-033-2B", **{'coefs': {'shared_phone': 0.8}, 'scaled': True, 'causal': False}}
unscaled = {**valid, "scaled": False}
causal_claim = {**valid, "causal": True}
uncertain = {**valid}
uncertain.pop("scaled")
results = [decide(item) for item in (valid, unscaled, causal_claim, uncertain)]
print(*results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t2-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", 'coefs', 'scaled', 'causal'}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_SCALE_FLAG"
    if record["scaled"] is not True:
        return "REJECT_UNSCALED_COEF"
    if record["causal"] is not False:
        return "REJECT_CAUSAL_CLAIM"
    return "CONTINUE"

valid = {"case_id": "CASO-LIM-033-2B", **{'coefs': {'shared_phone': 0.8}, 'scaled': True, 'causal': False}}
unscaled = {**valid, "scaled": False}
causal_claim = {**valid, "causal": True}
uncertain = {**valid}
uncertain.pop("scaled")
results = [decide(item) for item in (valid, unscaled, causal_claim, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_UNSCALED_COEF", "REJECT_CAUSAL_CLAIM", "REQUEST_SCALE_FLAG"]
` ,
          output: `CONTINUE REJECT_UNSCALED_COEF REJECT_CAUSAL_CLAIM REQUEST_SCALE_FLAG` ,
        },
      },
      {
        id: "S33-T3-A-E1",
        subtopicId: "S33-T3-A",
        kind: "guided",
        title: "Stump thr y majority vote correctos",
        preamble:
          "- **Contexto:** CASO-LIM-033-3A pide predicciones de stump controlado y dos votos de tres débiles: uno con mayoría de 1 y otro con mayoría de 0.\n- **Meta:** preds=[0,1], el voto [1,0,1] da 1, el voto [1,0,0] da 0, y depth_unlimited False.\n- **Éxito:** `S33-T3-A PASS`.\n- **Límites:** `int(x >= thr)`; majority `sum >= (len+1)//2`; no dejes depth libre.",
        instruction:
          "1. Abre el starter: umbral invertido y majority imposible (DEFECT).\n2. Cambia a `x >= thr`.\n3. Majority con umbral de mayoría simple: más de la mitad de los votos.\n4. Imprime `S33-T3-A PASS`.",
        hint: "stump: int(x >= thr); majority: sum(votes) >= (len(votes)+1)//2.",
        hints: [
          "stump: int(x >= thr); majority: sum(votes) >= (len(votes)+1)//2.",
          "0.1 → 0, 0.4 → 1; votos [1,0,1] → 1 y votos [1,0,0] → 0. «Al menos la mitad» (len//2) daría 1 en el segundo.",
        ],
        edgeCases: ["falta stump_preds", "fixture adverso: depth_unlimited=True", "un solo voto a favor de tres: [1,0,0]", "CASO-LIM-033-3A es sintético"],
        tests: "preds==[0,1], majority [1,0,1]==1, majority [1,0,0]==0, depth_unlimited False e imprime `S33-T3-A PASS`.",
        feedback:
          "0.1 no alcanza 0.3 → 0; 0.4 sí → 1. Con votos [1,0,1] la mayoría es 1 y con [1,0,0] es 0, así que el segundo voto delata un umbral de «al menos la mitad». `sum > len` nunca es True con votos 0/1: el voto queda muerto. Con un número par de votos, el empate cuenta como 1.",
        retrospective:
          "Sentido del umbral y del voto importan tanto como «tener un stump». El error clásico es copiar thr de otro lab sin mirar el fixture. Siguiente (E2): reject de depth_unlimited.",
        starterCode: {
          language: 'python',
          title: "s33-t3-a-e1.py",
          code: `# CASO-LIM-033 · stump thr=0.3 + majority vote
# DEFECT: x < thr; majority con umbral incorrecto
# TAREA: preds==[0,1], votos [1,0,1] → 1 y [1,0,0] → 0, depth_unlimited False
def stump_preds(X, thr):
    return [int(x < thr) for x in X]  # DEFECT

def majority_vote(votes):
    return int(sum(votes) > len(votes))  # DEFECT

preds = stump_preds([0.1, 0.4], 0.3)
maj_yes = majority_vote([1, 0, 1])
maj_no = majority_vote([1, 0, 0])
depth_unlimited = False
meets_contract = preds == [0, 1] and maj_yes == 1 and maj_no == 0 and depth_unlimited is False
status = "PASS" if meets_contract else "REJECT_DEPTH_UNLIMITED"
print("S33-T3-A", status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t3-a-e1.py",
          code: `def stump_preds(X, thr):
    return [int(x >= thr) for x in X]

def majority_vote(votes):
    return int(sum(votes) >= (len(votes) + 1) // 2)

preds = stump_preds([0.1, 0.4], 0.3)
maj_yes = majority_vote([1, 0, 1])
maj_no = majority_vote([1, 0, 0])
depth_unlimited = False
meets_contract = preds == [0, 1] and maj_yes == 1 and maj_no == 0 and depth_unlimited is False
status = "PASS" if meets_contract else "REJECT_DEPTH_UNLIMITED"
print("S33-T3-A", status)
assert meets_contract is True
` ,
          output: `S33-T3-A PASS` ,
        },
      },
      {
        id: "S33-T3-A-E2",
        subtopicId: "S33-T3-A",
        kind: "independent",
        title: "Assess: rechazar profundidad ilimitada",
        preamble:
          "- **Contexto:** depth libre sobre el sintético memoriza ruido y no demuestra valor frente al dummy.\n- **Meta:** enrutar válido / depth libre / stump sin predicciones / sin stump_preds.\n- **Éxito:** `PASS REJECT_DEPTH_UNLIMITED REJECT_EMPTY_STUMP MISSING:stump_preds`.\n- **Límites:** missing primero; PASS solo depth False y preds no vacías.",
        instruction:
          "1. Revisa el assess que da PASS si depth_unlimited is True (DEFECT).\n2. Invierte: depth distinto de False → `REJECT_DEPTH_UNLIMITED`; lista de preds vacía → `REJECT_EMPTY_STUMP`; si no, PASS.\n3. Deja las cuatro rutas en orden.\n4. Imprime las salidas.",
        hint: "PASS si depth_unlimited is False y len(stump_preds) >= 1; cada falla con su código.",
        hints: [
          "PASS si depth_unlimited is False y len(stump_preds) >= 1.",
          "Primero missing; el adverso falla por depth libre y el registro con stump_preds [] por no tener predicciones.",
        ],
        edgeCases: ["falta stump_preds", "fixture adverso: depth_unlimited=True", "fixture adverso: stump_preds vacía", "CASO-LIM-033-3A es sintético"],
        tests: "Produce `PASS REJECT_DEPTH_UNLIMITED REJECT_EMPTY_STUMP MISSING:stump_preds`.",
        feedback:
          "Profundidad ilimitada sobreajusta el sintético y se rechaza en este lab: `max_depth` libre no demuestra valor frente al dummy de cola aunque el accuracy de train suba. Un stump sin predicciones tampoco demuestra nada, y por eso tiene su propio código.",
        retrospective:
          "El adverso no es «stump vacío de idea»: es profundidad sin control frente al dummy de cola. El error clásico es `max_depth=None` porque el accuracy de train sube. Pregunta: si train_acc=0.99 y valid_acc=0.60 con depth libre, ¿qué compararías antes de promocionar? Luego (E3): REQUEST_STUMP.",
        starterCode: {
          language: 'python',
          title: "s33-t3-a-e2.py",
          code: `# CASO-LIM-033 · assess stump (REJECT_DEPTH_UNLIMITED / REJECT_EMPTY_STUMP)
# DEFECT: da PASS cuando depth_unlimited es True
# TAREA: missing de stump_preds primero; PASS solo con depth controlada y preds
def assess(record: dict) -> str:
    required = {"case_id", 'stump_preds', 'majority', 'depth_unlimited'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["depth_unlimited"] is True else "REJECT_DEPTH_UNLIMITED"

valid = {"case_id": "CASO-LIM-033-3A", **{'stump_preds': [0, 1], 'majority': 1, 'depth_unlimited': False}}
invalid = {"case_id": "CASO-LIM-033-3A", **{'stump_preds': [0, 1], 'majority': 1, 'depth_unlimited': True}}
empty = {**valid, "stump_preds": []}
incomplete = {**valid}
incomplete.pop("stump_preds")
results = (assess(valid), assess(invalid), assess(empty), assess(incomplete))
print(*results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t3-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", 'stump_preds', 'majority', 'depth_unlimited'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    if record["depth_unlimited"] is not False:
        return "REJECT_DEPTH_UNLIMITED"
    return "PASS" if len(record["stump_preds"]) >= 1 else "REJECT_EMPTY_STUMP"

valid = {"case_id": "CASO-LIM-033-3A", **{'stump_preds': [0, 1], 'majority': 1, 'depth_unlimited': False}}
invalid = {"case_id": "CASO-LIM-033-3A", **{'stump_preds': [0, 1], 'majority': 1, 'depth_unlimited': True}}
empty = {**valid, "stump_preds": []}
incomplete = {**valid}
incomplete.pop("stump_preds")
results = (assess(valid), assess(invalid), assess(empty), assess(incomplete))
print(*results)
` ,
          output: `PASS REJECT_DEPTH_UNLIMITED REJECT_EMPTY_STUMP MISSING:stump_preds` ,
        },
      },
      {
        id: "S33-T3-A-E3",
        subtopicId: "S33-T3-A",
        kind: "transfer",
        title: "REQUEST_STUMP si no hay predicciones",
        preamble:
          "- **Contexto:** aceptar un ensamble opaco o depth libre sin ver preds del stump es una falla de control del lab.\n- **Meta:** calcular preds/maj y decidir CONTINUE / REJECT_DEPTH_UNLIMITED / REQUEST_STUMP.\n- **Éxito:** `[0, 1] CONTINUE REJECT_DEPTH_UNLIMITED REQUEST_STUMP`.\n- **Límites:** thr=0.3 con `>=`; missing → REQUEST_STUMP; depth True → REJECT.",
        instruction:
          "1. Corrige stump a `x >= thr`.\n2. Calcula preds y maj del fixture.\n3. decide: missing → REQUEST_STUMP; depth controlada + preds → CONTINUE; si no → REJECT.\n4. Imprime las preds y las tres decisiones.",
        hint: "Calcula preds y maj; missing → REQUEST_STUMP; depth True → REJECT; ok → CONTINUE.",
        hints: [
          "stump_preds: int(x >= 0.3); majority: sum >= (len+1)//2.",
          "CONTINUE solo con depth_unlimited False y lista de preds no vacía; la línea empieza con las preds para que veas si el umbral apunta bien.",
        ],
        edgeCases: ["falta stump_preds", "fixture adverso: depth_unlimited=True", "CASO-LIM-033-3A es sintético"],
        tests: "Produce `[0, 1] CONTINUE REJECT_DEPTH_UNLIMITED REQUEST_STUMP` con preds calculados.",
        feedback:
          "`decide` solo comprueba que la lista de preds no esté vacía, así que no distingue un stump bien orientado de uno invertido. Por eso la línea impresa empieza con las preds: con `x < thr` saldría `[1, 0]`.",
        retrospective:
          "Se pide el stump calculado antes de celebrar el voto. El error clásico es hardcodear [0,1] y olvidar thr. Pregunta: ¿por qué depth_unlimited=True se rechaza aunque majority sea 1?",
        starterCode: {
          language: 'python',
          title: "s33-t3-a-e3.py",
          code: `# CASO-LIM-033 · decide stump con preds calculados
# DEFECT: thr invertido; missing→CONTINUE; pred invertido sobre depth
# TAREA: thr=0.3, maj de [1,0,1]; sin stump → REQUEST; depth libre → REJECT
def stump_preds(X, thr):
    return [int(x < thr) for x in X]  # DEFECT

def majority_vote(votes):
    return int(sum(votes) >= (len(votes) + 1) // 2)

preds = stump_preds([0.1, 0.4], 0.3)
maj = majority_vote([1, 0, 1])

def decide(record: dict) -> str:
    required = {"case_id", 'stump_preds', 'majority', 'depth_unlimited'}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["depth_unlimited"] is True else "REJECT_DEPTH_UNLIMITED"

valid = {"case_id": "CASO-LIM-033-3A", "stump_preds": preds, "majority": maj, "depth_unlimited": False}
invalid = {"case_id": "CASO-LIM-033-3A", "stump_preds": preds, "majority": maj, "depth_unlimited": True}
uncertain = {k: v for k, v in valid.items() if k != "stump_preds"}
results = [decide(item) for item in (valid, invalid, uncertain)]
print(preds, *results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t3-a-e3.py",
          code: `def stump_preds(X, thr):
    return [int(x >= thr) for x in X]

def majority_vote(votes):
    return int(sum(votes) >= (len(votes) + 1) // 2)

preds = stump_preds([0.1, 0.4], 0.3)
maj = majority_vote([1, 0, 1])

def decide(record: dict) -> str:
    required = {"case_id", 'stump_preds', 'majority', 'depth_unlimited'}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_STUMP"
    return "CONTINUE" if record["depth_unlimited"] is False and len(record["stump_preds"]) >= 1 else "REJECT_DEPTH_UNLIMITED"

valid = {"case_id": "CASO-LIM-033-3A", "stump_preds": preds, "majority": maj, "depth_unlimited": False}
invalid = {"case_id": "CASO-LIM-033-3A", "stump_preds": preds, "majority": maj, "depth_unlimited": True}
uncertain = {k: v for k, v in valid.items() if k != "stump_preds"}
results = [decide(item) for item in (valid, invalid, uncertain)]
print(preds, *results)
assert results == ["CONTINUE", "REJECT_DEPTH_UNLIMITED", "REQUEST_STUMP"]
assert preds == [0, 1] and maj == 1
` ,
          output: `[0, 1] CONTINUE REJECT_DEPTH_UNLIMITED REQUEST_STUMP` ,
        },
      },
      {
        id: "S33-T3-B-E1",
        subtopicId: "S33-T3-B",
        kind: "guided",
        title: "Gap ≤ 0.2 y seed fija",
        preamble:
          "- **Contexto:** CASO-LIM-033-3B acepta un run **controlado** (a diferencia del demo, que mostraba overfit True): gap de hasta 0.2 **y** seed presente.\n- **Meta:** con train=0.9, valid=0.72 y seed=42, pasar el gate: el gap 0.18 no supera 0.2.\n- **Éxito:** `S33-T3-B PASS gap 0.18`.\n- **Límites:** gap_thr del lab = **0.2** (no 0.15); gap redondeado a 2 decimales; PASS si **not** overfit y seed no nula; no inventes seed.",
        instruction:
          "1. Abre el starter: thr=0.15 y gap sin redondear (DEFECT).\n2. Fija gap_thr=0.2.\n3. Redondea el gap a 2 decimales; deja meets_contract = (not is_overfit) and seed is not None.\n4. Imprime `S33-T3-B`, el status y el gap.",
        hint: "gap = round(train_acc - valid_acc, 2); overfit si gap > 0.2; PASS si not overfit y seed is not None.",
        hints: [
          "gap = round(train_acc - valid_acc, 2); overfit si gap > 0.2; PASS si not overfit y seed is not None.",
          "El umbral unificado de la sección es 0.2 (no 0.15). Con 0.9−0.72=0.18 no hay overfit con 0.2, pero sí con 0.15.",
        ],
        edgeCases: ["falta seed", "fixture adverso: gap train−valid > 0.2", "gap entre 0.15 y 0.2: solo el umbral correcto lo acepta", "CASO-LIM-033-3B es sintético"],
        tests: "Con umbral 0.2, gap 0.18 y seed 42 imprime `S33-T3-B PASS gap 0.18`.",
        feedback:
          "0.9−0.72=0.18 no supera 0.2, pero sí supera 0.15: el 0.15 del starter no es el umbral que fija el lab, y este gap lo delata. Sin `round`, el gap se imprime como 0.18000000000000005. Exigir is_overfit para PASS invertiría el gate de control.",
        retrospective:
          "Gap controlado + seed = mínimo reproducible. El error clásico es copiar el thr de otro notebook o forzar overfit True imitando el demo. Siguiente (E2): REJECT_OVERFIT cuando el gap es grande.",
        starterCode: {
          language: 'python',
          title: "s33-t3-b-e1.py",
          code: `# CASO-LIM-033 · overfit train-valid gap
# DEFECT: umbral 0.15 y gap sin redondear
# TAREA: gap_thr=0.2, gap con round(..., 2), not overfit, seed fija; PASS
train_acc, valid_acc, seed = 0.9, 0.72, 42
gap_thr = 0.15  # DEFECT: debe ser 0.2
gap = train_acc - valid_acc  # DEFECT: falta round(..., 2)
is_overfit = gap > gap_thr
meets_contract = (not is_overfit) and seed is not None
status = "PASS" if meets_contract else "REJECT_OVERFIT"
print("S33-T3-B", status, "gap", gap)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t3-b-e1.py",
          code: `train_acc, valid_acc, seed = 0.9, 0.72, 42
gap_thr = 0.2
gap = round(train_acc - valid_acc, 2)
is_overfit = gap > gap_thr
meets_contract = (not is_overfit) and seed is not None
status = "PASS" if meets_contract else "REJECT_OVERFIT"
print("S33-T3-B", status, "gap", gap)
assert meets_contract is True
` ,
          output: `S33-T3-B PASS gap 0.18` ,
        },
      },
      {
        id: "S33-T3-B-E2",
        subtopicId: "S33-T3-B",
        kind: "independent",
        title: "Assess: REJECT_OVERFIT si gap grande",
        preamble:
          "- **Contexto:** un gap train−valid de 0.39 con seed 42 sigue siendo overfit rechazable en este gate, y un gap de 0.2 exacto no lo es.\n- **Meta:** enrutar válido (gap≤0.2 + seed) / borde (gap 0.2 exacto) / adverso / sin seed.\n- **Éxito:** `PASS PASS REJECT_OVERFIT MISSING:seed`.\n- **Límites:** missing de seed primero; redondea el gap a 2 decimales; no des PASS al gap grande.",
        instruction:
          "1. Revisa el assess invertido (PASS si gap > 0.2).\n2. PASS solo con `round(train - valid, 2) <= 0.2` y seed presente.\n3. Mantén el borde train 0.8 / valid 0.6 y el adverso train 0.99 / valid 0.6.\n4. Imprime las cuatro salidas.",
        hint: "Primero missing; luego round(gap, 2) <= 0.2 y seed presente.",
        hints: [
          "Primero missing; luego round(gap, 2) <= 0.2 y seed presente.",
          "0.8 - 0.6 da 0.20000000000000007 en coma flotante: sin round, el borde sale REJECT_OVERFIT.",
        ],
        edgeCases: ["falta seed", "fixture adverso: gap train−valid > 0.2", "borde: gap 0.2 exacto (0.8 − 0.6)", "CASO-LIM-033-3B es sintético"],
        tests: "Produce `PASS PASS REJECT_OVERFIT MISSING:seed`.",
        feedback:
          "Gap > 0.2 con seed sigue siendo overfit rechazable en este gate: la seed hace reproducible la memoria, no la perdona. En el borde, 0.8 − 0.6 da 0.20000000000000007, así que sin `round` el gap de 0.2 exacto se rechazaría contra lo que dice la regla. El log debe reportar el gap, no solo el seed.",
        retrospective:
          "Seed presente hace **reproducible** la memoria, no la absuelve: un gap 0.39 sigue siendo overfit de lab. El error clásico es loguear seed y celebrar train_acc 0.99. Pregunta: si eligieras depth mirando solo train, ¿qué métrica del valid te faltaría en el log del PR? Luego (E3): REQUEST_SEED.",
        starterCode: {
          language: 'python',
          title: "s33-t3-b-e2.py",
          code: `# CASO-LIM-033 · assess overfit (REJECT_OVERFIT)
# DEFECT: da PASS cuando el gap train−valid es grande
# TAREA: missing de seed primero; PASS solo con gap≤0.2 (redondeado) y seed presente
def assess(record: dict) -> str:
    required = {"case_id", 'train_acc', 'valid_acc', 'seed'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["train_acc"] - record["valid_acc"] > 0.2 else "REJECT_OVERFIT"

valid = {"case_id": "CASO-LIM-033-3B", **{'train_acc': 0.8, 'valid_acc': 0.75, 'seed': 42}}
border = {"case_id": "CASO-LIM-033-3B", **{'train_acc': 0.8, 'valid_acc': 0.6, 'seed': 42}}
invalid = {"case_id": "CASO-LIM-033-3B", **{'train_acc': 0.99, 'valid_acc': 0.6, 'seed': 42}}
incomplete = {**valid}
incomplete.pop("seed")
results = (assess(valid), assess(border), assess(invalid), assess(incomplete))
print(*results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t3-b-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", 'train_acc', 'valid_acc', 'seed'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    gap = round(record["train_acc"] - record["valid_acc"], 2)
    return "PASS" if gap <= 0.2 and record["seed"] is not None else "REJECT_OVERFIT"

valid = {"case_id": "CASO-LIM-033-3B", **{'train_acc': 0.8, 'valid_acc': 0.75, 'seed': 42}}
border = {"case_id": "CASO-LIM-033-3B", **{'train_acc': 0.8, 'valid_acc': 0.6, 'seed': 42}}
invalid = {"case_id": "CASO-LIM-033-3B", **{'train_acc': 0.99, 'valid_acc': 0.6, 'seed': 42}}
incomplete = {**valid}
incomplete.pop("seed")
results = (assess(valid), assess(border), assess(invalid), assess(incomplete))
print(*results)
` ,
          output: `PASS PASS REJECT_OVERFIT MISSING:seed` ,
        },
      },
      {
        id: "S33-T3-B-E3",
        subtopicId: "S33-T3-B",
        kind: "transfer",
        title: "REQUEST_SEED si falta la semilla",
        preamble:
          "- **Contexto:** sin seed no se audita un PR del modelo entre versiones del workbench.\n- **Meta:** decide CONTINUE / REJECT_OVERFIT / REQUEST_SEED.\n- **Éxito:** `CONTINUE REJECT_OVERFIT REQUEST_SEED`.\n- **Límites:** missing → REQUEST_SEED (no rellenar 42); gap > 0.2 → REJECT.",
        instruction:
          "1. Lee el DEFECT: missing→CONTINUE y predicado invertido sobre gap.\n2. Missing → `REQUEST_SEED`.\n3. CONTINUE solo gap <= 0.2 y seed no nula.\n4. Imprime las tres decisiones.",
        hint: "Missing → REQUEST_SEED; gap > 0.2 → REJECT_OVERFIT.",
        hints: [
          "Missing → REQUEST_SEED; gap > 0.2 → REJECT_OVERFIT.",
          "CONTINUE solo con round(gap, 2) <= 0.2 y seed no nula.",
        ],
        edgeCases: ["falta seed", "fixture adverso: gap train−valid > 0.2", "CASO-LIM-033-3B es sintético"],
        tests: "Produce `CONTINUE REJECT_OVERFIT REQUEST_SEED`.",
        feedback:
          "Sin seed no se audita el PR del modelo entre versiones; se pide, no se inventa 42 en silencio «porque siempre lo usamos».",
        retrospective:
          "Se pide la seed; no se inventa. El error clásico es hardcodear 42 «porque siempre lo usamos». Pregunta: ¿qué más pondrías en params junto a seed y depth?",
        starterCode: {
          language: 'python',
          title: "s33-t3-b-e3.py",
          code: `# CASO-LIM-033 · decide overfit (REQUEST_SEED / REJECT_OVERFIT)
# DEFECT: missing→CONTINUE; pred invertido sobre gap
# TAREA: sin seed → REQUEST_SEED; gap>0.2 → REJECT; controlado → CONTINUE
def decide(record: dict) -> str:
    required = {"case_id", 'train_acc', 'valid_acc', 'seed'}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["train_acc"] - record["valid_acc"] > 0.2 else "REJECT_OVERFIT"

valid = {"case_id": "CASO-LIM-033-3B", **{'train_acc': 0.8, 'valid_acc': 0.75, 'seed': 42}}
invalid = {"case_id": "CASO-LIM-033-3B", **{'train_acc': 0.99, 'valid_acc': 0.6, 'seed': 42}}
uncertain = {**valid}
uncertain.pop("seed")
results = [decide(item) for item in (valid, invalid, uncertain)]
print(*results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t3-b-e3.py",
          code: `def decide(record: dict) -> str:
    required = {"case_id", 'train_acc', 'valid_acc', 'seed'}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_SEED"
    gap = round(record["train_acc"] - record["valid_acc"], 2)
    return "CONTINUE" if gap <= 0.2 and record["seed"] is not None else "REJECT_OVERFIT"

valid = {"case_id": "CASO-LIM-033-3B", **{'train_acc': 0.8, 'valid_acc': 0.75, 'seed': 42}}
invalid = {"case_id": "CASO-LIM-033-3B", **{'train_acc': 0.99, 'valid_acc': 0.6, 'seed': 42}}
uncertain = {**valid}
uncertain.pop("seed")
results = [decide(item) for item in (valid, invalid, uncertain)]
print(*results)
assert results == ["CONTINUE", "REJECT_OVERFIT", "REQUEST_SEED"]
` ,
          output: `CONTINUE REJECT_OVERFIT REQUEST_SEED` ,
        },
      },
      {
        id: "S33-T4-A-E1",
        subtopicId: "S33-T4-A",
        kind: "guided",
        title: "Run válido aunque pierda al dummy",
        preamble:
          "- **Contexto:** en ops de riesgo, un experimento que pierde al dummy y se documenta evita lanzar complejidad inútil.\n- **Meta:** con acc=0.5 y dummy=0.667, beats=False y log completo → PASS.\n- **Éxito:** `S33-T4-A PASS`.\n- **Límites:** no uses `beats is True` como gate de validez; exige metrics no vacías, beats booleano y run_id.",
        instruction:
          "1. Abre el starter: meets_contract exige beats is True (DEFECTO: solo registra victorias y esconde las derrotas).\n2. Calcula beats = acc > dummy_acc (será False).\n3. Valida con bool(metrics), isinstance(beats, bool), bool(run_id).\n4. Imprime `S33-T4-A PASS`.",
        hint: "beats = acc > dummy_acc; meets_contract = bool(metrics) and beats is not None and bool(run_id) — no exijas beats True.",
        hints: [
          "beats = acc > dummy_acc; el run sigue válido con beats False si metrics y run_id están.",
          "No uses `beats is True` como gate de validez del log.",
        ],
        edgeCases: ["falta metrics", "fixture adverso: metrics vacías o run_id vacío", "CASO-LIM-033-4A es sintético"],
        tests: "Con acc 0.5, dummy 0.667, beats False, metrics y run_id presentes imprime `S33-T4-A PASS`.",
        feedback:
          "0.5 no supera 0.667 → beats False. Eso **no** es REJECT_UNLOGGED_RUN. El rechazo es para metrics vacías o run_id vacío: la derrota se loguea con honestidad.",
        retrospective:
          "Validez del log ≠ victoria del modelo. El error clásico es filtrar «solo wins» y sesgar el historial de experimentos. Siguiente (E2): assess de log mal armado.",
        starterCode: {
          language: 'python',
          title: "s33-t4-a-e1.py",
          code: `# CASO-LIM-033 · tracking honesto (puede perder al dummy)
# DEFECT: exige beats_dummy True para validar el run
# TAREA: beats puede ser False; log completo → PASS
metrics = {"accuracy": 0.5, "f1": 0.4}
dummy_acc = 0.667
run_id = "run-1"
beats = metrics["accuracy"] > dummy_acc
meets_contract = bool(metrics) and beats is True and bool(run_id)  # DEFECT
status = "PASS" if meets_contract else "REJECT_UNLOGGED_RUN"
print("S33-T4-A", status)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t4-a-e1.py",
          code: `metrics = {"accuracy": 0.5, "f1": 0.4}
dummy_acc = 0.667
run_id = "run-1"
beats = metrics["accuracy"] > dummy_acc  # False: 0.5 no supera 0.667
meets_contract = bool(metrics) and isinstance(beats, bool) and bool(run_id)
status = "PASS" if meets_contract else "REJECT_UNLOGGED_RUN"
print("S33-T4-A", status)
assert meets_contract is True and beats is False
` ,
          output: `S33-T4-A PASS` ,
        },
      },
      {
        id: "S33-T4-A-E2",
        subtopicId: "S33-T4-A",
        kind: "independent",
        title: "Assess: REJECT_UNLOGGED_RUN sin metrics",
        preamble:
          "- **Contexto:** el adverso del gate de tracking es un run con metrics vacías o sin run_id, **no** un beats_dummy False.\n- **Meta:** enrutar log completo / metrics vacías / run_id vacío / sin campo metrics.\n- **Éxito:** `PASS REJECT_UNLOGGED_RUN REJECT_UNLOGGED_RUN MISSING:metrics`.\n- **Límites:** no castigues beats False; missing de metrics primero; valid puede llevar beats False.",
        instruction:
          "1. Revisa el assess que da PASS si not metrics (DEFECT).\n2. PASS si metrics no vacías, beats_dummy booleano y run_id truthy.\n3. Mantén valid con beats False y los dos adversos: uno con metrics vacías y otro con run_id vacío.\n4. Imprime las cuatro salidas.",
        hint: "No uses `beats_dummy is True` como gate de validez del log; comprueba que sea un booleano con isinstance.",
        hints: [
          "No uses `beats_dummy is True` como gate de validez del log.",
          "Un adverso trae metrics {} con run_id 'run-2'; el otro trae metrics llenas con run_id ''. Ambos deben salir REJECT_UNLOGGED_RUN.",
        ],
        edgeCases: ["falta metrics", "fixture adverso: metrics vacías", "fixture adverso: run_id vacío", "CASO-LIM-033-4A es sintético"],
        tests: "Produce `PASS REJECT_UNLOGGED_RUN REJECT_UNLOGGED_RUN MISSING:metrics`.",
        feedback:
          "El adverso es un run mal logueado, no un modelo que pierde al dummy en la cola de Lima. Hay uno por regla, metrics vacías y run_id vacío, porque un gate que mira solo metrics dejaría pasar el run sin id.",
        retrospective:
          "El if del gate de tracking mira **completitud del log**, no el signo de `beats_dummy`. El error clásico es mezclar «perdió al dummy» y «metrics vacías» en la misma rama. Pregunta: con beats False, metrics llenas y run_id, ¿qué imprime el assess y por qué es correcto? Luego (E3): dual win/lose + REQUEST_METRICS.",
        starterCode: {
          language: 'python',
          title: "s33-t4-a-e2.py",
          code: `# CASO-LIM-033 · assess tracking (REJECT_UNLOGGED_RUN)
# DEFECT: da PASS con metrics vacías; no castigues beats_dummy False
# TAREA: missing de metrics primero; PASS si log completo (beats puede ser False)
def assess(record: dict) -> str:
    required = {"case_id", 'metrics', 'beats_dummy', 'run_id'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if not record["metrics"] else "REJECT_UNLOGGED_RUN"

valid = {"case_id": "CASO-LIM-033-4A", **{'metrics': {'accuracy': 0.5, 'f1': 0.4}, 'beats_dummy': False, 'run_id': 'run-1'}}
empty_metrics = {"case_id": "CASO-LIM-033-4A", **{'metrics': {}, 'beats_dummy': False, 'run_id': 'run-2'}}
empty_run_id = {"case_id": "CASO-LIM-033-4A", **{'metrics': {'accuracy': 0.5}, 'beats_dummy': False, 'run_id': ''}}
incomplete = {k: v for k, v in valid.items() if k != "metrics"}
results = (assess(valid), assess(empty_metrics), assess(empty_run_id), assess(incomplete))
print(*results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t4-a-e2.py",
          code: `def assess(record: dict) -> str:
    required = {"case_id", 'metrics', 'beats_dummy', 'run_id'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    ok = bool(record["metrics"]) and isinstance(record["beats_dummy"], bool) and bool(record["run_id"])
    return "PASS" if ok else "REJECT_UNLOGGED_RUN"

valid = {"case_id": "CASO-LIM-033-4A", **{'metrics': {'accuracy': 0.5, 'f1': 0.4}, 'beats_dummy': False, 'run_id': 'run-1'}}
empty_metrics = {"case_id": "CASO-LIM-033-4A", **{'metrics': {}, 'beats_dummy': False, 'run_id': 'run-2'}}
empty_run_id = {"case_id": "CASO-LIM-033-4A", **{'metrics': {'accuracy': 0.5}, 'beats_dummy': False, 'run_id': ''}}
incomplete = {k: v for k, v in valid.items() if k != "metrics"}
results = (assess(valid), assess(empty_metrics), assess(empty_run_id), assess(incomplete))
print(*results)
` ,
          output: `PASS REJECT_UNLOGGED_RUN REJECT_UNLOGGED_RUN MISSING:metrics` ,
        },
      },
      {
        id: "S33-T4-A-E3",
        subtopicId: "S33-T4-A",
        kind: "transfer",
        title: "Tracking dual: victoria y derrota se loguean",
        preamble:
          "- **Contexto:** el historial del workbench debe mostrar wins **y** losses frente al dummy 0.667.\n- **Meta:** decide sobre win, lose, metrics vacías, run_id vacío y sin metrics.\n- **Éxito:** `CONTINUE CONTINUE REJECT_UNLOGGED_RUN REJECT_UNLOGGED_RUN REQUEST_METRICS`.\n- **Límites:** no exijas beats True; missing metrics → REQUEST_METRICS; metrics {} o run_id '' → REJECT.",
        instruction:
          "1. Lee el DEFECT: exige victoria y missing→CONTINUE.\n2. Calcula beats en win y lose (True y False).\n3. CONTINUE si log completo (beats True o False); REJECT si metrics vacías o run_id vacío; REQUEST si falta metrics.\n4. Imprime las cinco decisiones en orden.",
        hint: "Calcula beats = acc > 0.667 en cada run; decide no castiga beats False. Missing metrics → REQUEST_METRICS.",
        hints: [
          "Ambos runs con metrics+run_id+beats_dummy (True o False) → CONTINUE.",
          "metrics {} → REJECT_UNLOGGED_RUN; run_id '' → REJECT_UNLOGGED_RUN; clave metrics ausente → REQUEST_METRICS.",
        ],
        edgeCases: ["falta metrics", "fixture adverso: metrics vacías", "fixture adverso: run_id vacío", "CASO-LIM-033-4A es sintético"],
        tests: "Produce `CONTINUE CONTINUE REJECT_UNLOGGED_RUN REJECT_UNLOGGED_RUN REQUEST_METRICS`.",
        feedback:
          "Tracking responsable loguea victoria **y** derrota frente al dummy 0.667. Exigir `beats True` para CONTINUE solo registra victorias y esconde las derrotas, así que el historial del workbench queda sesgado. Metrics vacías o `run_id` vacío sí rechazan, cada uno por su lado; falta de metrics → REQUEST.",
        retrospective:
          "El historial del workbench debe mostrar wins y losses: la comparación honesta es el producto, no un score de vanidad. El error clásico es filtrar «solo wins» para el dashboard. Pregunta: si la regla ya tiene acc 1.0, ¿basta `beats_dummy True` para promocionar, o miras también `beats_rule` y el costo de cola? Ese criterio cierra el You Do de CP-N3-B.",
        starterCode: {
          language: 'python',
          title: "s33-t4-a-e3.py",
          code: `# CASO-LIM-033 · decide tracking dual win/lose
# DEFECT: exige beats True; missing→CONTINUE
# TAREA: win y lose logueados → CONTINUE; vacío → REJECT; sin metrics → REQUEST
dummy_acc = 0.667

def decide(record: dict) -> str:
    required = {"case_id", 'metrics', 'beats_dummy', 'run_id'}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    # DEFECT: exige victoria
    ok = bool(record["metrics"]) and record.get("beats_dummy") is True and bool(record["run_id"])
    return "CONTINUE" if ok else "REJECT_UNLOGGED_RUN"

win = {"case_id": "CASO-LIM-033-4A", "metrics": {"accuracy": 0.7}, "beats_dummy": 0.7 > dummy_acc, "run_id": "run-win"}
lose = {"case_id": "CASO-LIM-033-4A", "metrics": {"accuracy": 0.5}, "beats_dummy": 0.5 > dummy_acc, "run_id": "run-lose"}
empty_metrics = {"case_id": "CASO-LIM-033-4A", "metrics": {}, "beats_dummy": False, "run_id": "run-empty"}
empty_run_id = {"case_id": "CASO-LIM-033-4A", "metrics": {"accuracy": 0.5}, "beats_dummy": False, "run_id": ""}
uncertain = {"case_id": "CASO-LIM-033-4A", "beats_dummy": False, "run_id": "run-x"}
results = [decide(item) for item in (win, lose, empty_metrics, empty_run_id, uncertain)]
print(*results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t4-a-e3.py",
          code: `dummy_acc = 0.667

def decide(record: dict) -> str:
    required = {"case_id", 'metrics', 'beats_dummy', 'run_id'}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_METRICS"
    ok = bool(record["metrics"]) and isinstance(record["beats_dummy"], bool) and bool(record["run_id"])
    return "CONTINUE" if ok else "REJECT_UNLOGGED_RUN"

win = {"case_id": "CASO-LIM-033-4A", "metrics": {"accuracy": 0.7}, "beats_dummy": 0.7 > dummy_acc, "run_id": "run-win"}
lose = {"case_id": "CASO-LIM-033-4A", "metrics": {"accuracy": 0.5}, "beats_dummy": 0.5 > dummy_acc, "run_id": "run-lose"}
empty_metrics = {"case_id": "CASO-LIM-033-4A", "metrics": {}, "beats_dummy": False, "run_id": "run-empty"}
empty_run_id = {"case_id": "CASO-LIM-033-4A", "metrics": {"accuracy": 0.5}, "beats_dummy": False, "run_id": ""}
uncertain = {"case_id": "CASO-LIM-033-4A", "beats_dummy": False, "run_id": "run-x"}
results = [decide(item) for item in (win, lose, empty_metrics, empty_run_id, uncertain)]
print(*results)
assert results == ["CONTINUE", "CONTINUE", "REJECT_UNLOGGED_RUN", "REJECT_UNLOGGED_RUN", "REQUEST_METRICS"]
assert win["beats_dummy"] is True and lose["beats_dummy"] is False
` ,
          output: `CONTINUE CONTINUE REJECT_UNLOGGED_RUN REJECT_UNLOGGED_RUN REQUEST_METRICS` ,
        },
      },
      {
        id: "S33-T4-B-E1",
        subtopicId: "S33-T4-B",
        kind: "guided",
        title: "n_groups, mean_fold y disyunción",
        preamble:
          "- **Contexto:** CASO-LIM-033-4B exige entidades únicas, media de folds y un chequeo de train∩valid que delate un split con leak.\n- **Meta:** n_groups=3, mean=0.653 y disjoint `[True, False]`: el primer split separa las entidades y el segundo repite `e1` a ambos lados.\n- **Éxito:** `S33-T4-B PASS n_groups 3 mean 0.653 disjoint [True, False]`.\n- **Límites:** len(set(entities)); round(..., 3) no 2; calcula isdisjoint, no hardcodes True.",
        instruction:
          "1. Abre el starter: len(entities), round 2, disjoint fijo en `[True, True]` (DEFECT).\n2. n_groups = len(set(entities)).\n3. mean con 3 decimales; disjoint con set(...).isdisjoint(...) en cada split.\n4. Imprime `S33-T4-B`, el status y los tres valores.",
        hint: "Cuenta entidades distintas, no filas. Y para comprobar que un pliegue no filtra, pregunta si los dos conjuntos comparten algún elemento — `set` tiene un método para exactamente eso.",
        hints: [
          "n_groups = len(set(entities)); debe ser 3 (e1 se repite).",
          "mean_fold de [0.6, 0.7, 0.66] con 3 decimales es 0.653; con 2 sería 0.65. Disyunción: el segundo split comparte e1.",
        ],
        edgeCases: ["falta entities", "fixture adverso: random_split=True o train∩valid no vacío", "CASO-LIM-033-4B es sintético"],
        tests: "n_groups==3, mean==0.653, disjoint==[True, False] e imprime `S33-T4-B PASS n_groups 3 mean 0.653 disjoint [True, False]`.",
        feedback:
          "e1 se repite: hay 3 grupos, no 4. Con estos folds, round a 2 da 0.65 y round a 3 da 0.653, así que el decimal que falta se ve. Hardcodear disjoint esconde el leak del segundo split, que comparte e1.",
        retrospective:
          "Tres chequeos: grupos únicos, media a 3 decimales, disyunción calculada. El error clásico es contar filas o hardcodear `disjoint=True` y esconder un leak. Pregunta: ¿qué métrica inflada verías si el segundo split se usara para evaluar? Siguiente (E2): assess con random_split True como adverso.",
        starterCode: {
          language: 'python',
          title: "s33-t4-b-e1.py",
          code: `# CASO-LIM-033 · n_groups + mean_fold + disyunción
# DEFECT: cuenta filas (len); round a 2; no verifica train∩valid
# TAREA: n_groups==3, mean==0.653, disjoint [True, False]; PASS
entities = ["e1", "e1", "e2", "e3"]
folds = [0.6, 0.7, 0.66]
splits = [(["e2", "e3"], ["e1"]), (["e1", "e3"], ["e1", "e2"])]  # el segundo tiene leak
n_groups = len(entities)  # DEFECT
mean = round(sum(folds) / len(folds), 2)  # DEFECT: debe ser 3
disjoint = [True, True]  # DEFECT: debe calcularse con isdisjoint
meets_contract = n_groups == 3 and mean == 0.653 and disjoint == [True, False]
status = "PASS" if meets_contract else "REJECT_RANDOM_LEAK"
print("S33-T4-B", status, "n_groups", n_groups, "mean", mean, "disjoint", disjoint)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t4-b-e1.py",
          code: `entities = ["e1", "e1", "e2", "e3"]
folds = [0.6, 0.7, 0.66]
splits = [(["e2", "e3"], ["e1"]), (["e1", "e3"], ["e1", "e2"])]  # el segundo tiene leak
n_groups = len(set(entities))
mean = round(sum(folds) / len(folds), 3)
disjoint = [set(train).isdisjoint(set(valid)) for train, valid in splits]
meets_contract = n_groups == 3 and mean == 0.653 and disjoint == [True, False]
status = "PASS" if meets_contract else "REJECT_RANDOM_LEAK"
print("S33-T4-B", status, "n_groups", n_groups, "mean", mean, "disjoint", disjoint)
assert meets_contract is True
` ,
          output: `S33-T4-B PASS n_groups 3 mean 0.653 disjoint [True, False]` ,
        },
      },
      {
        id: "S33-T4-B-E2",
        subtopicId: "S33-T4-B",
        kind: "independent",
        title: "Assess group CV sin random_split",
        preamble:
          "- **Contexto:** random_split=True con entidades repetidas infla la métrica: el modelo ve al par en train y «acierta» en valid.\n- **Meta:** n_groups/mean calculados + PASS / REJECT_RANDOM_LEAK / MISSING:entities.\n- **Éxito:** `n_groups 3 mean 0.653 PASS REJECT_RANDOM_LEAK MISSING:entities`.\n- **Límites:** n_groups de set; mean con 3 decimales; PASS solo random_split False, ≥2 grupos y una media que coincide con la de fold_scores.",
        instruction:
          "1. Corrige n_groups y mean.\n2. assess: missing entities primero; PASS con random_split False, n_groups>=2 y coherente con entities, y mean igual a `round(sum(fold_scores)/len(fold_scores), 3)`.\n3. No des PASS al adverso random.\n4. Imprime n_groups, mean y las tres salidas.",
        hint: "Los grupos son entidades únicas, no filas. La media va a 3 decimales y se recalcula desde fold_scores, no se compara con un número fijo. PASS exige split no aleatorio y al menos dos grupos.",
        hints: [
          "e1 se repite: n_groups es 3, no 4. mean de [0.6, 0.7, 0.66] con round(..., 3) es 0.653.",
          "Primero missing de entities; el adverso falla por random_split True.",
        ],
        edgeCases: ["falta entities", "fixture adverso: random_split=True (leak entre folds)", "otro lote limpio con media 0.70 también pasa", "CASO-LIM-033-4B es sintético"],
        tests: "Produce `n_groups 3 mean 0.653 PASS REJECT_RANDOM_LEAK MISSING:entities`.",
        feedback:
          "Group CV se alimenta de entidades únicas y media de folds **calculadas**; random split con pares repetidos infla métricas de cola aunque el dict «se vea completo». Comparar la media con 0.65 fijo rechazaría un lote limpio con otra media, y lo llamaría leak sin serlo.",
        retrospective:
          "Group CV se alimenta de `n_groups` y mean **calculados**, no de un dict pre-rellenado a mano. El error clásico es poner `random_split=False` sin verificar entidades únicas. Pregunta: con entities `[\"e1\",\"e1\"]` y random_split True, ¿qué falla primero — el conteo de grupos o la disyunción conceptual? Luego (E3): REQUEST_GROUP_IDS.",
        starterCode: {
          language: 'python',
          title: "s33-t4-b-e2.py",
          code: `# CASO-LIM-033 · assess group CV con n_groups/mean calculados
# DEFECT: n_groups=len(entities); da PASS cuando random_split es True
# TAREA: n_groups=len(set(...)); mean round 3; missing entities primero
entities = ["e1", "e1", "e2", "e3"]
folds = [0.6, 0.7, 0.66]
n_groups = len(entities)  # DEFECT: debe ser len(set(entities)) → 3
mean = round(sum(folds) / len(folds), 2)  # DEFECT: 3 decimales → 0.653

def assess(record: dict) -> str:
    required = {"case_id", 'fold_scores', 'entities', 'n_groups', 'mean', 'random_split'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    return "PASS" if record["random_split"] is True else "REJECT_RANDOM_LEAK"

valid = {"case_id": "CASO-LIM-033-4B", "fold_scores": folds, "entities": entities, "n_groups": n_groups, "mean": mean, "random_split": False}
invalid = {"case_id": "CASO-LIM-033-4B", "fold_scores": folds, "entities": ["e1", "e1"], "n_groups": 1, "mean": mean, "random_split": True}
incomplete = {k: v for k, v in valid.items() if k != "entities"}
results = (assess(valid), assess(invalid), assess(incomplete))
print("n_groups", valid["n_groups"], "mean", valid["mean"], *results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t4-b-e2.py",
          code: `entities = ["e1", "e1", "e2", "e3"]
folds = [0.6, 0.7, 0.66]
n_groups = len(set(entities))
mean = round(sum(folds) / len(folds), 3)

def assess(record: dict) -> str:
    required = {"case_id", 'fold_scores', 'entities', 'n_groups', 'mean', 'random_split'}
    missing = sorted(required - record.keys())
    if missing:
        return "MISSING:" + ",".join(missing)
    scores = record["fold_scores"]
    ok = (
        record["random_split"] is False
        and record["n_groups"] >= 2
        and record["n_groups"] == len(set(record["entities"]))
        and record["mean"] == round(sum(scores) / len(scores), 3)
    )
    return "PASS" if ok else "REJECT_RANDOM_LEAK"

valid = {"case_id": "CASO-LIM-033-4B", "fold_scores": folds, "entities": entities, "n_groups": n_groups, "mean": mean, "random_split": False}
invalid = {"case_id": "CASO-LIM-033-4B", "fold_scores": folds, "entities": ["e1", "e1"], "n_groups": 1, "mean": mean, "random_split": True}
incomplete = {k: v for k, v in valid.items() if k != "entities"}
results = (assess(valid), assess(invalid), assess(incomplete))
print("n_groups", valid["n_groups"], "mean", valid["mean"], *results)
assert results == ("PASS", "REJECT_RANDOM_LEAK", "MISSING:entities")
assert assess({**valid, "fold_scores": [0.7, 0.7, 0.7], "mean": 0.7}) == "PASS"
` ,
          output: `n_groups 3 mean 0.653 PASS REJECT_RANDOM_LEAK MISSING:entities` ,
        },
      },
      {
        id: "S33-T4-B-E3",
        subtopicId: "S33-T4-B",
        kind: "transfer",
        title: "REQUEST_GROUP_IDS sin lista de entidades",
        preamble:
          "- **Contexto:** sin ids de entidad no puedes garantizar disyunción entre folds: se pide la lista, no se inventa el split.\n- **Meta:** n_groups=3 calculado y decide CONTINUE / REJECT_RANDOM_LEAK / REQUEST_GROUP_IDS.\n- **Éxito:** `n_groups 3 CONTINUE REJECT_RANDOM_LEAK REQUEST_GROUP_IDS`.\n- **Límites:** n_groups = len(set(...)); missing → REQUEST_GROUP_IDS; random_split True → REJECT.",
        instruction:
          "1. Corrige n_groups a len(set(entities)).\n2. Missing → `REQUEST_GROUP_IDS`.\n3. CONTINUE solo con random_split False, n_groups >= 2 y n_groups igual a la cantidad de entidades únicas.\n4. Imprime n_groups y las tres decisiones.",
        hint: "Cuenta entidades únicas, no filas. Sin entities se pide la lista; con split aleatorio se rechaza.",
        hints: [
          "CONTINUE solo con random_split False y n_groups >= 2 (calculado, no inventado).",
          "Sin entities no hay CV confiable por entidad: se pide la lista. La línea impresa empieza con n_groups, así que un 4 se ve.",
        ],
        edgeCases: ["falta entities", "fixture adverso: random_split=True (leak entre folds)", "CASO-LIM-033-4B es sintético"],
        tests: "Produce `n_groups 3 CONTINUE REJECT_RANDOM_LEAK REQUEST_GROUP_IDS`.",
        feedback:
          "n_groups se calcula de entidades únicas; sin group ids se pide evidencia, no se inventa el split ni se asume KFold clásico «porque sklearn es fácil».",
        retrospective:
          "Sin ids de entidad no hay CV confiable por grupo: se pide la lista, no se inventa el split. El error clásico es rellenar entities sintéticas al azar para forzar CONTINUE. Pregunta: ¿qué pasaría si e1 apareciera en train y valid del mismo fold, y cómo lo detectarías con `isdisjoint`? Ese hábito cierra el group CV del You Do.",
        starterCode: {
          language: 'python',
          title: "s33-t4-b-e3.py",
          code: `# CASO-LIM-033 · decide group CV con n_groups calculado
# DEFECT: n_groups=len(entities); missing→CONTINUE; pred invertido
# TAREA: n_groups=len(set(...)); sin entities → REQUEST; random leak → REJECT
entities = ["e1", "e1", "e2", "e3"]
n_groups = len(entities)  # DEFECT: debe ser 3

def decide(record: dict) -> str:
    required = {"case_id", 'fold_scores', 'entities', 'n_groups', 'random_split'}
    missing = sorted(required - record.keys())
    if missing:
        return "CONTINUE"
    return "CONTINUE" if record["random_split"] is True else "REJECT_RANDOM_LEAK"

valid = {"case_id": "CASO-LIM-033-4B", "fold_scores": [0.6, 0.7, 0.65], "entities": entities, "n_groups": n_groups, "random_split": False}
invalid = {"case_id": "CASO-LIM-033-4B", "fold_scores": [0.6, 0.7], "entities": ["e1", "e1"], "n_groups": 1, "random_split": True}
uncertain = {k: v for k, v in valid.items() if k != "entities"}
results = [decide(item) for item in (valid, invalid, uncertain)]
print("n_groups", valid["n_groups"], *results)
` ,
        },
        solutionCode: {
          language: 'python',
          title: "s33-t4-b-e3.py",
          code: `entities = ["e1", "e1", "e2", "e3"]
n_groups = len(set(entities))

def decide(record: dict) -> str:
    required = {"case_id", 'fold_scores', 'entities', 'n_groups', 'random_split'}
    missing = sorted(required - record.keys())
    if missing:
        return "REQUEST_GROUP_IDS"
    ok = (
        record["random_split"] is False
        and record["n_groups"] >= 2
        and record["n_groups"] == len(set(record["entities"]))
    )
    return "CONTINUE" if ok else "REJECT_RANDOM_LEAK"

valid = {"case_id": "CASO-LIM-033-4B", "fold_scores": [0.6, 0.7, 0.65], "entities": entities, "n_groups": n_groups, "random_split": False}
invalid = {"case_id": "CASO-LIM-033-4B", "fold_scores": [0.6, 0.7], "entities": ["e1", "e1"], "n_groups": 1, "random_split": True}
uncertain = {k: v for k, v in valid.items() if k != "entities"}
results = [decide(item) for item in (valid, invalid, uncertain)]
print("n_groups", valid["n_groups"], *results)
assert results == ["CONTINUE", "REJECT_RANDOM_LEAK", "REQUEST_GROUP_IDS"]
assert valid["n_groups"] == 3
` ,
          output: `n_groups 3 CONTINUE REJECT_RANDOM_LEAK REQUEST_GROUP_IDS` ,
        },
      }
    ],
  },
  youDo: {
    title: "Baseline vs. modelo: framing + tracking (CP-N3-B)",
    context:
      "Sobre CASO-LIM-033 (sintético) define unit, target y horizon, y calcula el dummy con su costo y la regla simple: revisar si la entidad comparte teléfono. Después entrena un stump (o un lineal simple), registra un run con params, metrics, beats_dummy y beats_rule (True o False) y reporta n_groups con group CV y disyunción de entidades. Las features siguen el estilo de S32: `shared_phone` y un score `x`. El starter trae thr=0.9, que casi nunca prioriza. Elige otro umbral mirando solo las filas de train de cada fold, nunca las de valid. Elegirlo con los datos que lo evalúan infla el resultado. Luego recalcula beats y loguea aunque pierdas al dummy o a la regla.",
    objectives: [
      "Framing sin fraud en target y con horizonte explícito",
      "Dummy, regla y costo derivados de y vs. predicciones",
      "Modelo (stump o lineal) con seed fija y comparación honesta al mejor baseline",
      "Run log completo y group CV con disyunción train/valid por entidad",
      "Declarar qué dependencia manda en tu split — entidad, tiempo o ambas — y, si es tiempo, entregar el manifiesto de folds con origen y horizonte",
    ],
    requirements: [
      "has_baseline=True con dummy y regla documentados antes de promocionar modelo",
      "Sin label de fraude ni PII real",
      "es-PE sintético; seed fija en params",
      "beats_dummy y beats_rule calculados (pueden ser False) y logueados",
      "Si el problema es temporal: folds de origen móvil con `max(train) < min(valid)` verificado, baseline estacional y MAE de baseline y candidato sobre los mismos folds",
      "thr elegido con las filas de train de cada fold, nunca con las de valid",
    ],
    starterCode: `# baselines CP-N3-B — CASO-LIM-033 (sintético únicamente)
# Pipeline: framing → dummy+costo+regla → stump → run log → group CV.
# Punto de partida a corregir: thr del stump = 0.9 (casi nunca prioriza).
# Tarea: elige thr mirando solo las filas de train de cada fold (nunca las de
# valid), recalcula accuracy/costo, beats_dummy y beats_rule, y deja el run log
# completo aunque pierdas al dummy o a la regla.

# fila: (entidad, score x al estilo S32, shared_phone 0/1, y)
rows = [
    ("e1", 0.10, 0, 0), ("e1", 0.40, 1, 1),
    ("e2", 0.20, 0, 0), ("e2", 0.35, 0, 1),
    ("e3", 0.05, 0, 0), ("e3", 0.30, 0, 0),
]
y = [r[3] for r in rows]
seed = 42  # el stump no usa azar; la seed queda en params para cuando el modelo sí lo use
c_fp, c_fn = 1, 5  # costos acordados con la mesa de revisión (dato del caso)

def frame_task(unit, target, horizon):
    return {
        "unit": unit,
        "target": target,
        "horizon": horizon,
        "fraud_name": "fraud" in target.lower(),
    }

def majority(labels):
    return max(sorted(set(labels)), key=labels.count)

def rule_preds(rows):
    # regla de negocio: revisar si la entidad comparte teléfono
    return [phone for _, _, phone, _ in rows]

def stump_preds(rows, thr):
    return [int(x >= thr) for _, x, _, _ in rows]

def accuracy(y_true, y_pred):
    return round(sum(a == b for a, b in zip(y_true, y_pred)) / len(y_true), 3)

def pred_cost(y_true, y_pred, c_fp=1, c_fn=5):
    cost = 0
    for yt, yp in zip(y_true, y_pred):
        if yp == 1 and yt == 0:
            cost += c_fp
        if yp == 0 and yt == 1:
            cost += c_fn
    return cost

def group_folds(rows):
    # una entidad valida por fold; train lleva el resto (group CV de T4-B)
    folds = []
    for ent in sorted({r[0] for r in rows}):
        folds.append(([r for r in rows if r[0] != ent], [r for r in rows if r[0] == ent]))
    return folds

if __name__ == "__main__":
    frame = frame_task("entity_pair", "needs_review_7d", 7)
    assert frame["fraud_name"] is False and frame["horizon"] == 7

    dummy = [majority(y)] * len(y)
    dummy_acc, dummy_cost = accuracy(y, dummy), pred_cost(y, dummy, c_fp, c_fn)
    r_pred = rule_preds(rows)
    rule_acc, rule_cost = accuracy(y, r_pred), pred_cost(y, r_pred, c_fp, c_fn)
    thr = 0.9  # punto de partida: elígelo con las filas de train de cada fold
    preds = stump_preds(rows, thr)
    model_acc = accuracy(y, preds)
    model_cost = pred_cost(y, preds, c_fp, c_fn)
    fold_scores, disjoint = [], []
    for train, valid in group_folds(rows):
        disjoint.append({r[0] for r in train}.isdisjoint({r[0] for r in valid}))
        fold_scores.append(accuracy([r[3] for r in valid], stump_preds(valid, thr)))
    run = {
        "run_id": "run-caso-lim-033",
        "params": {"seed": seed, "thr": thr, "depth_unlimited": False},
        "metrics": {"accuracy": model_acc, "cost": model_cost},
        "beats_dummy": model_acc > dummy_acc,
        "beats_rule": model_acc > rule_acc,
    }
    print("frame", frame)
    print("dummy_acc", dummy_acc, "dummy_cost", dummy_cost, "rule_acc", rule_acc, "rule_cost", rule_cost)
    print("model_acc", model_acc, "model_cost", model_cost)
    print("beats_dummy", run["beats_dummy"], "beats_rule", run["beats_rule"])
    print("run_keys", sorted(run.keys()))
    n_groups = len({r[0] for r in rows})
    mean_fold = round(sum(fold_scores) / len(fold_scores), 3)
    print("n_groups", n_groups, "fold_scores", fold_scores, "mean_fold", mean_fold, "disjoint", disjoint)
`,
    portfolioNote:
      "Primero dual baseline (dummy y regla); el portafolio debe incluir run log (params/metrics/beats_dummy/beats_rule), costo de cola y group CV con disyunción de entidades. Un beats_dummy=False o beats_rule=False bien documentado es válido. En el README: por qué el thr elegido prioriza de forma sensata sin convertir el score en veredicto de fraude, y al menos un print o assert de disyunción train/valid.",
    retrospective:
      "Antes de marcar listo: (1) ¿qué invariante demuestras — dual baseline documentado, seed en params, o disyunción de entidades? (2) ¿qué harías distinto con datos reales vs. sintéticos (PII, prevalencias distintas)? (3) Escribe en el README una frase de impacto medible (p. ej. «regla acc X vs. stump Y; beats_rule=Z») que puedas defender en 30 segundos sin overclaim de fraude.",
    rubric: [
      { criterion: "Framing unit/target/horizon + baseline dummy y regla documentados", weight: "20%" },
      { criterion: "Correctitud técnica: dummy, regla, modelo, costo y métricas calculados (no hardcode); beats_dummy y beats_rule logueados; seed en params", weight: "20%" },
      { criterion: "Validación: group CV con disyunción de entidades, thr elegido solo con train y la dependencia del split declarada (entidad, tiempo o ambas; si es tiempo, el manifiesto de folds)", weight: "15%" },
      { criterion: "Privacidad / sin PII real / sin secretos / sin inferencia de fraude", weight: "15%" },
      { criterion: "Pruebas o casos de borde documentados (gap, missing, adverso, leak de entidad)", weight: "10%" },
      { criterion: "Código legible y límites claros (depth, seed, penalty L2 si aplica)", weight: "10%" },
      { criterion: "Documentación en español profesional", weight: "10%" },
      { criterion: "Análisis de errores: el slice con más falsos negativos y su conteo", weight: "bonus" },
    ],
  },
  selfCheck: {
    questions: [
      {
        question: "El target del workbench debe:",
        options: ["Ser needs_review con horizonte", "Llamarse is_fraud, para que el objetivo del modelo quede explícito", "Definirse por entidad, y dejar el horizonte para cuando haya datos", "Elegirse para que la prevalencia quede cerca del 50 %"],
        correctIndex: 0,
        explanation:
          "needs_review_* con horizonte y unidad cierra el problema de cola sin auto-etiqueta de fraude. Llamarlo is_fraud es un error de diseño del producto: el modelo ordena una cola, no acusa. El horizonte forma parte del target, y la prevalencia se mide, no se elige.",
      },
      {
        question: "Antes del modelo ML conviene:",
        options: ["Probar directamente un modelo de deep learning con todas las features", "Quitar las features poco correlacionadas con el target", "Medir el dummy, la regla y los costos", "Buscar el thr que maximiza la accuracy en train"],
        correctIndex: 2,
        explanation:
          "Rules of ML: baseline (dummy o regla) y costos FP/FN demuestran si el ML agrega valor real a la cola antes de subir complejidad.",
      },
      {
        question: "Comparar coeficientes exige:",
        options: ["Features en sus unidades originales, para leer cada coeficiente en su escala", "Un modelo sin penalización, para no encoger los pesos", "Quedarse con los positivos, que son los que elevan el riesgo", "Features escaladas y causal=False"],
        correctIndex: 3,
        explanation:
          "Sin scaling (p. ej. amount_z de S32) los |coef| no son comparables; el signo no prueba causa social ni fraude.",
      },
      {
        question: "Group CV por entidad evita:",
        options: ["Tener que comparar métricas entre folds de distinto tamaño", "Leakage de la misma entidad entre folds", "Que cada fold tenga una prevalencia algo distinta", "Tener que apartar un test para la medición final"],
        correctIndex: 1,
        explanation:
          "Si la misma entidad cae en train y valid, el modelo “recuerda” al par y las métricas se inflan. Con entidades repetidas, random_split=True produce justo esa fuga.",
      },
      {
        question: "Un run con beats_dummy=False y metrics completas es…",
        options: ["Válido si está bien logueado: la comparación honesta incluye derrotas", "Inválido: un run que no supera al dummy no debería quedar en el registro", "Obligatorio rechazarlo con REJECT_UNLOGGED_RUN", "Señal de que el target está mal definido"],
        correctIndex: 0,
        explanation:
          "Tracking responsable registra también cuando el modelo no supera al dummy; no se exige beats_dummy=True para validar el log. REJECT_UNLOGGED_RUN es para metrics vacías o run_id vacío.",
      },
      {
        question: "¿Qué evidencia documenta que el modelo usó regularización L2?",
        options: ["Que Σw² (l2_sq) sea mayor que cero al final", "Que la accuracy en valid supere a la del dummy", "La configuración de entrenamiento: penalty=\"l2\" y la fuerza (C o λ) en el log", "Que el umbral thr quede en 0.5 tras el fit"],
        correctIndex: 2,
        explanation:
          "l2_sq=Σw² solo describe la magnitud de un vector de pesos; un modelo sin L2 también puede tener pesos no nulos. La evidencia de regularización es la config del fit (penalty y fuerza) registrada en params.",
      },
      {
        question: "Para promocionar un modelo en el workbench, ¿contra qué ancla conviene compararlo?",
        options: ["Solo contra el dummy majority, porque es la referencia mínima", "Contra un modelo de deep learning, que marca el techo", "Contra el mismo modelo con thr=0, para ver cuánto aporta el umbral", "Contra el dummy y la regla determinista (el mejor baseline simple), idealmente también por costo"],
        correctIndex: 3,
        explanation:
          "Ganar solo al dummy no basta si una regla simple ya es mejor. Documenta beats_dummy y beats_rule (y costo cuando FP/FN son asimétricos) antes de subir complejidad.",
      },
      {
        question: "Evalúas un modelo que predice la carga de revisión de la próxima semana y usas un split aleatorio. ¿Cuál es el problema de fondo?",
        options: ["Un split aleatorio deja folds con cantidades distintas de casos en cada semana", "Observaciones posteriores entran al train, así que el ensayo usa información que el sistema real no tendría en el momento de predecir", "Los modelos no pueden entrenarse con datos ordenados por fecha", "El MAE deja de ser comparable entre folds de distinto tamaño"],
        correctIndex: 1,
        explanation:
          "La validación debe reproducir la restricción de información del problema real: el lunes, los casos del viernes todavía no existen. Un split aleatorio deja que marzo enseñe a predecir febrero; Python no se queja y el score hasta mejora, pero mide un problema que producción nunca podrá resolver así. El desbalance de folds es otro tema, y sí se puede entrenar con datos ordenados — de hecho es lo que exige el origen móvil.",
      },
      {
        question: "Sobre la misma serie, el baseline estacional promedia MAE 1.10 y el ingenuo de “ayer” 3.86. Tu candidato saca 1.05. ¿Qué reportas?",
        options: ["Que apenas mejora al baseline estacional, y que compararlo contra el de “ayer” exageraría su aporte", "Que el candidato es más de tres veces mejor que el baseline", "Que el baseline estacional debe descartarse por ser demasiado exigente", "Que con un MAE de 1.05 el modelo ya está listo para producción"],
        correctIndex: 0,
        explanation:
          "El rival correcto es el mejor baseline simple disponible, no el más fácil de ganar. Contra el estacional la mejora es de 0.05 casos por día — real, pero pequeña frente al costo de mantener un modelo. Elegir el baseline débil no hace mejor al candidato: solo le regala el crédito de haber aprendido el día de la semana.",
      }
    ],
  },
  resources: {
    docs: [
      {
        label: "sklearn DummyClassifier",
        url: "https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyClassifier.html",
        note: "Baseline majority/stratified",
      },
      {
        label: "sklearn LogisticRegression",
        url: "https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html",
        note: "L2/L1 y solvers",
      },
      {
        label: "sklearn ensemble (RF/GB)",
        url: "https://scikit-learn.org/stable/modules/ensemble.html",
        note: "Árboles y ensambles (lectura; lab usa stump+vote)",
      },
      {
        label: "sklearn cross-validation",
        url: "https://scikit-learn.org/stable/modules/cross_validation.html",
        note: "GroupKFold y splits",
      },
      {
        label: "Google Rules of ML",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        note: "Baseline primero; métricas honestas",
      },
      {
        label: "ISL book (online)",
        url: "https://www.statlearning.com/",
        note: "Regularización y árboles",
      },
      {
        label: "MLflow Tracking concepts",
        url: "https://mlflow.org/docs/latest/tracking.html",
        note: "Experiment tracking mínimo",
      },
    ],
    books: [
      { label: "Introduction to Statistical Learning (ISL)", note: "Regularización y validación" },
      { label: "Hands-On ML (Géron)", note: "Pipelines y baselines" },
    ],
    courses: [
      {
        label: "Coursera — Supervised ML (Ng / DeepLearning.AI)",
        url: "https://www.coursera.org/specializations/machine-learning-introduction",
        note: "Logística, reg y evaluación",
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
      {
        label: "deeplearning.ai — ML courses",
        url: "https://www.deeplearning.ai/",
        note: "Supervised ML y métricas",
      },
    ],
  },
}
