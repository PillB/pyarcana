import type { FigureData } from '../archetypes/types'

/**
 * Everything that is not a pipeline or a graph.
 *
 * The ZZ- entries at the end are stress fixtures, deliberately hostile: longest
 * headline, longest note, maximum rows. They are not attached to any section.
 * They exist so a change to an archetype can be measured against the worst case
 * an author can produce — the first archetype figure clipped its closing line at
 * every viewport, and four of the eight shapes were broken the first time these
 * ran.
 */
export const MISC_FIGURES: Record<string, FigureData> = {
  // ---------------------------------------------------------------- decision
  // Proposal 05 (owner 2026-11-09): the two f-string counterexamples with one input and two outcomes.
  'S11-fstring-dataclass-repr': {
    kind: 'decision',
    headline: 'f"registrado {c}" muestra lo que permita la representación de la clase',
    input: 'f"registrado {c}"',
    branches: [
      { test: 'repr automático', result: 'todos los campos, también los personales', tint: 4 },
      { test: 'repr=False en los personales', result: 'solo client_id', tint: 2 },
    ],
    note: 'La f-string es la misma en las dos ramas. Lo que llega al log se decide al declarar los campos.',
  },
  'S12-fstring-sql': {
    kind: 'decision',
    headline: 'El mismo id da tres filas o ninguna según cómo entra en la consulta',
    input: "C999' OR '1'='1",
    branches: [
      { test: 'pegado con f-string', result: "WHERE … OR '1'='1' → 3 filas", tint: 4 },
      { test: 'marcador ?', result: 'busca ese texto exacto → []', tint: 2 },
    ],
    note: 'Con la f-string, la comilla del dato cierra la de la consulta. Con ?, SQLite recibe el dato como un valor.',
  },
  'S28-golden-drift': {
    kind: 'decision',
    headline: 'Un diff contra el golden no se resuelve actualizando el golden',
    input: 'salida ≠ golden',
    branches: [
      { test: 'orden o float', result: 'normaliza y repite', tint: 2 },
      { test: 'bug del matcher', result: 'arregla el código', tint: 5 },
      { test: 'cambio de política firmado', result: 'reconcilia con nota', tint: 3 },
      { test: 'sin clasificar', result: 'blocked_drift', tint: 4 },
    ],
    note: 'Actualizar el golden porque «ahora sale distinto» es exactamente cómo se aprueba una regresión sin que nadie la vea.',
  },
  'S02-truthiness': {
    kind: 'decision',
    headline: 'Ausente, cero y vacío son tres valores distintos',
    input: 'valor',
    branches: [
      { test: 'valor is None', result: 'ausente', tint: 4 },
      { test: 'valor == 0', result: 'presente, vale cero', tint: 2 },
      { test: 'valor == ""', result: 'presente, vacío', tint: 2 },
      { test: 'resto', result: 'presente', tint: 2 },
    ],
    note: 'Solo `is None` detecta la ausencia; `0` y `""` son datos presentes. S03 mostrará por qué una decisión que no compara confunde los tres casos.',
  },
  'S12-retry-or-not': {
    kind: 'decision',
    headline: 'No todo fallo merece un reintento',
    input: 'respuesta',
    branches: [
      { test: 'timeout o error de red', result: 'retry con backoff', tint: 2 },
      { test: 'status 429', result: 'retry, respeta Retry-After', tint: 2 },
      { test: 'status 5xx', result: 'retry acotado', tint: 3 },
      { test: 'status 4xx de negocio', result: 'DLQ, no reintentes', tint: 5 },
    ],
    note: 'Reintentar un 400 solo repite el mismo error más rápido y castiga al proveedor.',
  },
  'S34-threshold-bands': {
    kind: 'decision',
    headline: 'En la zona gris, el sistema no etiqueta',
    input: 'score',
    branches: [
      { test: 'score < 0.3', result: 'skip', tint: 3 },
      { test: 'score > 0.7', result: 'review', tint: 2 },
      { test: 'resto, bordes incluidos', result: 'abstain', tint: 4 },
    ],
    note: 'Con 0.49 y 0.51 la salida es la misma, abstain; un corte en 0.5 les daría etiquetas opuestas.',
  },
  'S16-null-policy': {
    kind: 'decision',
    headline: 'Un nulo no significa lo mismo en cada campo',
    input: 'campo nulo',
    branches: [
      { test: 'política == "required"', result: 'cuarentena; el run no aprueba', tint: 5 },
      { test: 'optional y rate > cap', result: 'blocked, no rellenes', tint: 4 },
      { test: 'optional y rate ≤ cap', result: 'imputar + was_null', tint: 2 },
    ],
    note: 'El cap decide cuánto nulo tolera un optional; nunca convierte un required en imputable.',
  },

  // ---------------------------------------------------------------- timeline
  'S38-retry-window': {
    kind: 'timeline',
    headline: 'La ventana entre el efecto y su registro',
    from: 0, to: 100, axisLabel: 'tiempo',
    boundaryAt: 60, boundaryLabel: 'checkpoint escrito',
    graceWidth: 40, graceLabel: 'aquí el efecto existe y nadie lo sabe',
    events: [
      { at: 20, label: 'envío', sub: 'el efecto ya ocurrió', tint: 3 },
      { at: 50, label: 'crash', sub: 'antes de anotar', tint: 5 },
      { at: 85, label: 'reintento', sub: 'lo repite', tint: 4 },
    ],
    note: 'El checkpoint ahorra trabajo. Lo que evita el duplicado es que el paso sea repetible sin consecuencia.',
  },
  'S45-backup-cadence': {
    kind: 'timeline',
    headline: 'La cadencia del respaldo es lo que acota el RPO',
    from: 0, to: 24, axisLabel: 'horas',
    boundaryAt: 6, boundaryLabel: 'RPO 6 h',
    events: [
      { at: 4, label: 'cada 4 h', sub: 'pérdida máxima 4 h', tint: 2 },
      { at: 24, label: 'diario', sub: 'pérdida máxima 24 h', tint: 5 },
    ],
    note: 'Un restore rápido no compensa una cadencia lenta: el dato que nunca se copió no está en ningún sitio.',
  },
  'S02-decimal-rounding': {
    kind: 'timeline',
    headline: 'Cada monto que va al comprobante se redondea una vez',
    from: 0, to: 4, axisLabel: 'pasos del cálculo',
    events: [
      { at: 1, label: 'subtotal', sub: 'Decimal desde texto', tint: 2 },
      { at: 2, label: 'IGV', sub: 'quantize: se imprime', tint: 4 },
      { at: 3, label: 'total', sub: 'subtotal + IGV ya redondeado', tint: 4 },
    ],
    note: 'Con subtotal 0.25, redondear solo el total da 0.30, pero las líneas impresas suman 0.25 + 0.04 = 0.29.',
  },

  // ------------------------------------------------------------------- stack
  'S43-image-layers': {
    kind: 'stack',
    headline: 'Ordena las capas de estable a cambiante para no reinstalar en cada commit',
    layers: [
      { label: 'base fijada por digest', sub: 'python:3.12-slim@sha256:…', tint: 1 },
      { label: 'dependencias del sistema', tint: 1 },
      { label: 'lock e instalación', sub: 'cambia al actualizar un paquete', tint: 3 },
      { label: 'código de la aplicación', sub: 'cambia cada commit', tint: 4 },
    ],
    volatileFrom: 2,
    note: 'Con el código antes de las dependencias, cada commit obliga a rehacer las capas que se apilan encima.',
  },
  'S27-test-pyramid': {
    kind: 'stack',
    headline: 'Qué atrapa cada capa, y cuánto cuesta mantenerla',
    layers: [
      { label: 'unitarias', sub: 'muchas, rápidas, aisladas', tint: 2 },
      { label: 'de integración', sub: 'bordes reales', tint: 3 },
      { label: 'end-to-end', sub: 'pocas, lentas, frágiles', tint: 4 },
    ],
    volatileFrom: 2,
    note: 'Una suite invertida tarda diez minutos y falla por motivos que no son el código.',
  },
  'S15-dtype-contract': {
    kind: 'stack',
    headline: 'El contrato de tipos se declara al leer, no se descubre al fallar',
    layers: [
      { label: 'bytes en disco', tint: 1 },
      { label: 'dtype declarado', sub: 'str, no object', tint: 3 },
      { label: 'validación de columnas', sub: 'faltan / sobran', tint: 2 },
      { label: 'DataFrame de trabajo', tint: 4 },
    ],
    volatileFrom: 3,
    note: 'Un dict columna→tipo no comprueba que la columna exista: eso hay que pedirlo aparte.',
  },

  // -------------------------------------------------------------------- bars
  'S37-where-time-goes': {
    kind: 'bars',
    headline: 'Dónde se va realmente el tiempo del job',
    max: 100,
    bars: [
      { label: 'leer del disco', value: 8, tint: 3, display: '8%' },
      { label: 'parsear JSON', value: 64, tint: 5, display: '64%' },
      { label: 'calcular features', value: 21, tint: 2, display: '21%' },
      { label: 'escribir salida', value: 7, tint: 3, display: '7%' },
    ],
    note: 'Optimizar antes de medir habría atacado el 21% y dejado intacto el 64%.',
  },
  'S33-baseline-gap': {
    kind: 'bars',
    headline: 'El baseline es la vara, y a veces casi alcanza',
    max: 1,
    bars: [
      { label: 'siempre la clase mayoritaria', value: 0.82, tint: 1, display: '0.82' },
      { label: 'regresión logística', value: 0.86, tint: 2, display: '0.86' },
      { label: 'modelo complejo', value: 0.87, tint: 4, display: '0.87' },
    ],
    note: 'Sin la primera barra, 0.87 parece un logro. Con ella, la pregunta es si vale su coste de mantenimiento.',
  },

  // ------------------------------------------------------------------- table
  'S29-window-vs-group': {
    kind: 'table',
    headline: 'groupby colapsa; window conserva la fila',
    left: { title: 'groupby', head: ['region', 'total'], rows: [['Cusco', '30'], ['Lima', '90']], tint: 2 },
    right: { title: 'window', head: ['region', 'monto', 'total'], rows: [['Lima', '60', '90'], ['Lima', '30', '90'], ['Cusco', '30', '30']], tint: 4 },
    forward: 'over(partition by)',
    note: 'Si necesitas el total junto a cada fila, colapsar y volver a unir es el rodeo que window evita.',
  },
  'S06-list-vs-dict': {
    kind: 'table',
    headline: 'La misma información, y solo una responde «¿está?» en un paso',
    left: { title: 'lista', head: ['i', 'cliente'], rows: [['0', 'C001'], ['1', 'C002'], ['2', 'C003']], tint: 3 },
    right: { title: 'dict', head: ['clave', 'valor'], rows: [['C001', '…'], ['C002', '…'], ['C003', '…']], tint: 2 },
    forward: '{c: v for …}',
    note: 'Buscar en la lista recorre; buscar en el dict no. Con tres filas da igual, con cien mil decide el diseño.',
  },
  'S16-groupby-nunique': {
    kind: 'table',
    headline: 'Agrupar por clave convierte tres filas en un conteo por clave',
    left: { title: 'Filas de entrada', head: ['cliente_id', 'region'], rows: [['C001', 'Lima'], ['C001', 'Puno'], ['C002', 'Cusco']], tint: 3 },
    right: { title: 'Conteo por clave', head: ['cliente_id (índ)', 'regiones'], rows: [['C001', '2'], ['C002', '1']], tint: 2 },
    forward: 'groupby + nunique',
    note: 'C001 reúne Lima y Puno y queda en 2; C002 solo tiene Cusco y queda en 1.',
  },

  // -------------------------------------------------------------- numberline
  'S16-iqr-fences': {
    kind: 'numberline',
    headline: 'Las cercas marcan outliers estadísticos a ambos lados de la mitad central',
    from: -2, to: 18, axisLabel: 'monto',
    points: [{ at: -1 }, { at: 10 }, { at: 11 }, { at: 12 }, { at: 13 }, { at: 5000 }],
    band: { from: 10.25, to: 12.75, label: 'mitad central · IQR 2.5', fromLabel: 'Q1 10.25', toLabel: 'Q3 12.75' },
    fences: [{ at: 6.5, label: 'cerca inferior 6.5' }, { at: 16.5, label: 'cerca superior 16.5' }],
    note: '-1 cae más allá de la cerca inferior; 5000, más allá de la superior. El corte del eje solo permite dibujar 5000.',
  },

  // --------------------------------------------------------------------- set
  'S28-property-coverage': {
    kind: 'set',
    headline: 'Lo que tus pruebas de ejemplo nunca generan',
    universeLabel: 'todas las entradas posibles',
    regions: [
      { label: 'property-based', sub: 'genera bordes que no imaginaste', tint: 2 },
      { label: 'basadas en ejemplos', sub: 'los casos que se te ocurrieron', tint: 4 },
    ],
    note: 'El margen que queda fuera es donde viven los fallos de producción.',
  },
  'S14-view-scope': {
    kind: 'set',
    headline: 'Una vista no es un subconjunto independiente',
    universeLabel: 'el array original en memoria',
    regions: [
      { label: 'vista', sub: 'escribe en la misma memoria', tint: 5 },
      { label: 'copia', sub: 'memoria propia', tint: 2 },
    ],
    note: 'Escribir en la vista cambia el original. Ese es el bug que no lanza ninguna excepción.',
  },

  // ------------------------------------------------------- stress fixtures
  'ZZ-stress-decision': {
    kind: 'decision',
    headline: 'Un titular deliberadamente largo que obliga a envolver en al menos dos líneas para probar el desplazamiento vertical',
    input: 'registro',
    branches: [
      { test: 'no es numérico o está fuera de [0,1]', result: 'invalid_input', tint: 5 },
      { test: 'uncertainty == "high"', result: 'needs_review', tint: 4 },
      { test: 'score < 0.40', result: 'abstain', tint: 3 },
      { test: 'score < 0.80', result: 'needs_review', tint: 4 },
      { test: 'resto', result: 'accept', tint: 2 },
    ],
    note: 'El orden es la semántica: las mismas condiciones en otra secuencia clasifican distinto el mismo registro, y por eso la primera que coincide gana.',
  },
  'ZZ-stress-graph': {
    kind: 'graph',
    headline: 'Una entidad, sus cuentas y el contacto que comparten',
    nodes: [
      { id: 'e1', label: 'Ana Q.', sub: 'caso', tint: 4, col: 0, row: 0 },
      { id: 'a1', label: 'cuenta 1', tint: 1, col: 1, row: 0 },
      { id: 'a2', label: 'cuenta 2', tint: 1, col: 2, row: 0 },
      { id: 'e2', label: 'Luis M.', sub: 'entidad', tint: 2, col: 3, row: 0 },
      { id: 'ph', label: 'ph:900', sub: 'contacto', tint: 3, col: 1, row: 1 },
      { id: 'e3', label: 'Marta R.', sub: 'entidad', tint: 2, col: 2, row: 1 },
    ],
    edges: [
      { from: 'e1', to: 'a1', label: 'owns' },
      { from: 'a1', to: 'a2', label: 'transfer' },
      { from: 'a2', to: 'e2', label: 'owns' },
      { from: 'e1', to: 'ph', label: 'has_phone' },
      { from: 'ph', to: 'e3', label: 'has_phone' },
      { from: 'e1', to: 'e3', label: 'shared_phone', derived: true },
    ],
    note: 'Un camino explica cómo dos entidades están conectadas en los datos; no prueba parentesco ni colusión.',
  },

  'S11-invariant-where': {
    kind: 'decision',
    headline: 'Dónde se comprueba un invariante decide qué puede existir',
    input: 'construcción',
    branches: [
      { test: 'campo obligatorio ausente', result: 'falla al construir', tint: 5 },
      { test: 'valor fuera de dominio', result: 'ValueError aquí', tint: 4 },
      { test: 'todo válido', result: 'objeto que siempre tiene sentido', tint: 2 },
    ],
    note: 'Comprobar después permite que exista, aunque sea un instante, un objeto imposible — y alguien lo va a usar.',
  },
  'S19-chart-choice': {
    kind: 'decision',
    headline: 'El gráfico no es estético: codifica la comparación que quieres',
    input: 'pregunta',
    branches: [
      { test: 'comparar magnitudes entre categorías', result: 'barras', tint: 2 },
      { test: 'ver evolución en el tiempo', result: 'línea', tint: 3 },
      { test: 'ver relación entre dos variables', result: 'dispersión', tint: 4 },
      { test: 'ver una parte de un todo', result: 'barras apiladas, no tarta', tint: 5 },
    ],
    note: 'Empezar el eje y en un valor distinto de cero exagera la diferencia sin mentir en los números.',
  },
  'S21-render-pipeline': {
    kind: 'stack',
    headline: 'Quién calcula y quién solo da formato',
    layers: [
      { label: 'datos', sub: 'Decimal exacto', tint: 1 },
      { label: 'cálculo en Python', sub: 'aquí y solo aquí se redondea', tint: 2 },
      { label: 'plantilla Jinja', sub: 'decide decimales visibles', tint: 3 },
      { label: 'documento', tint: 4 },
    ],
    volatileFrom: 2,
    note: 'El filtro format da formato para mostrar; no altera el valor que viaja al Excel.',
  },
  'S36-k-vs-density': {
    kind: 'table',
    headline: 'Dos formas de agrupar, y lo que cada una te pide de entrada',
    left: { title: 'k-means', head: ['pides', 'obtienes'], rows: [['k', 'k grupos'], ['—', 'todos asignados']], tint: 2 },
    right: { title: 'density', head: ['pides', 'obtienes'], rows: [['eps, min_samples', 'los que haya'], ['—', 'ruido sin asignar']], tint: 4 },
    forward: 'misma familia',
    note: 'Clustering no es k-means: la diferencia entre estos dos es qué le pides al algoritmo, no qué tan bueno es.',
  },
  'S47-canary-budget': {
    kind: 'decision',
    headline: 'Primero el daño visible, después la muestra',
    input: 'canary 5 %',
    branches: [
      { test: 'errores > 1 %', result: 'STOP_CANARY', tint: 5 },
      { test: 'calidad cae más de 5 puntos', result: 'STOP_CANARY', tint: 5 },
      { test: 'menos de 200 casos o falta un monitor', result: 'COLLECT_MORE_SHADOW_EVIDENCE', tint: 4 },
      { test: 'en otro caso', result: 'PASS', tint: 2 },
    ],
    note: 'La muestra mínima hace falta para aprobar. Para detener basta un límite superado.',
  },
  'S06-key-lambda': {
    kind: 'table',
    headline: 'Dos formas de escribir la misma clave de orden',
    left: { title: 'con def', head: ['key'], rows: [['por_region_y_nombre'], ['(region, nombre)'], ['C001 C003 C002']], tint: 3 },
    right: { title: 'con lambda', head: ['key'], rows: [['lambda r: ...'], ['(region, nombre)'], ['C001 C003 C002']], tint: 2 },
    forward: 'mismo orden',
    note: 'Las dos claves producen C001 C003 C002: cambia dónde lees la regla, no el orden que recibe el informe.',
  },
  'S14-nan-propagation': {
    kind: 'table',
    headline: 'NaN se propaga; nanmean lo deja fuera',
    left: { title: 'mean', head: ['x', 'resultado'], rows: [['1.0', ''], ['nan', 'nan'], ['3.0', '']], tint: 5 },
    right: { title: 'nanmean', head: ['x', 'resultado'], rows: [['1.0', ''], ['(nan)', '2.0'], ['3.0', '']], tint: 2 },
    forward: 'omite NaN',
    note: 'Un solo NaN basta para llevar la media a nan; nanmean lo deja fuera y la cantidad de valores no finitos se informa aparte.',
  },
  'S14-broadcast-stretch': {
    kind: 'table',
    headline: 'Dos pesos se reutilizan en las tres filas',
    left: { title: 'scores (3, 2)', head: ['col 0', 'col 1'], rows: [['0.9', '0.8'], ['0.4', '0.5'], ['0.7', '0.6']], tint: 3 },
    right: { title: 'pesos (2,) reutilizados', head: ['col 0', 'col 1'], rows: [['0.6', '0.4'], ['0.6', '0.4'], ['0.6', '0.4']], tint: 2 },
    forward: 'se reutiliza',
    note: 'Los dos pesos no se copian: la misma fila se reutiliza para cada fila de scores.',
  },
  'S41-stdlib-to-fastapi': {
    kind: 'table',
    headline: 'Las mismas cuatro piezas, ahora conectadas por FastAPI',
    left: { title: 'Modelo stdlib de T2-A', head: ['pieza'], rows: [['thin_handler'], ['get_store'], ['body: dict'], ['vista devuelta']], tint: 3 },
    right: { title: 'FastAPI', head: ['pieza'], rows: [['@app.post(...)'], ['Depends(...)'], ['JobCreate'], ['JobView']], tint: 2 },
    forward: 'corresponde a',
    note: 'JobCreate rechaza antes de create_job, JobView limita la salida y Depends permite sustituir get_store. Con los dos modelos, FastAPI escribe OpenAPI.',
  },
  'S33-group-folds': {
    kind: 'folds',
    headline: 'Cada entidad valida una vez y queda fuera de train en ese fold',
    groups: ['e1', 'e2', 'e3'],
    rows: [
      { label: 'fold 0', roles: ['valid', 'train', 'train'], score: '0.6' },
      { label: 'fold 1', roles: ['train', 'valid', 'train'], score: '0.7' },
      { label: 'fold 2', roles: ['train', 'train', 'valid'], score: '0.65' },
    ],
    scoreLabel: 'score',
    summary: 'media 0.65 · rango 0.6–0.7',
    note: 'Las tres filas son tres evaluaciones: cambia quién valida, pero ninguna entidad aparece a ambos lados.',
  },
  'S30-f1-harmonic': {
    kind: 'bars',
    headline: 'F1 cae hacia la métrica más baja',
    max: 1,
    bars: [
      { label: 'precisión', value: 1.0, tint: 2, display: '1.0' },
      { label: 'recall', value: 0.5, tint: 4, display: '0.5' },
      { label: 'promedio simple', value: 0.75, tint: 1, display: '0.75' },
      { label: 'F1', value: 0.667, tint: 3, display: '0.667' },
    ],
    note: 'El promedio simple queda en 0.75; F1 baja a 0.667 porque recall vale 0.5.',
  },
  'S48-abstention': {
    kind: 'set',
    headline: 'Abstenerse es una respuesta correcta',
    universeLabel: 'todas las preguntas que llegan',
    regions: [
      { label: 'con evidencia permitida', sub: 'se responde y se cita', tint: 2 },
      { label: 'sin evidencia suficiente', sub: 'se abstiene', tint: 4 },
    ],
    note: 'Si la pregunta queda fuera de los documentos, el asistente dice que no encontró respaldo.',
  },
  'S33-nn-cycle': {
    kind: 'flow',
    headline: 'El ciclo que hace una red, en cuatro pasos que ya conoces',
    stages: [
      { label: 'forward', sub: 'predice', tint: 3 },
      { label: 'pérdida', sub: 'cuánto falló', tint: 5 },
      { label: 'gradiente', sub: 'hacia dónde', tint: 4 },
      { label: 'actualizar', tint: 2 },
    ],
    outcome: 'La regresión logística de S33 ya hace esto: una red solo repite el ciclo con más capas.',
  },
  'S43-container-vs-image': {
    kind: 'flow',
    headline: 'Receta, plato preparado y plato servido no son lo mismo',
    stages: [
      { label: 'Dockerfile', sub: 'la receta', tint: 3 },
      { label: 'imagen', sub: 'lo preparado', tint: 1 },
      { label: 'contenedor', sub: 'lo que corre', tint: 2 },
    ],
    boundaryAfter: 1,
    boundaryLabel: 'build',
    outcome: '«¿Por qué mi contenedor no tiene mis cambios?» casi siempre significa que no se reconstruyó la imagen.',
  },
  'S45-consistency-by-op': {
    kind: 'decision',
    headline: 'La consistencia se elige por operación, no por eslogan',
    input: 'operación',
    branches: [
      { test: 'el productor relee su propio estado', result: 'read-after-write', tint: 2 },
      { test: 'otro cliente debe verlo ya', result: 'linealizable', tint: 4 },
      { test: 'índice de búsqueda', result: 'eventual basta', tint: 3 },
    ],
    note: 'Read-after-write no promete que el dashboard lo vea: eso hay que pedirlo aparte.',
  },
  'S38-backpressure': {
    kind: 'bars',
    headline: 'La cola acotada es un tope de memoria, no un comentario de diseño',
    max: 100,
    bars: [
      { label: 'sin maxsize', value: 100, tint: 5, display: 'crece hasta OOM' },
      { label: 'con maxsize', value: 35, tint: 2, display: 'el productor espera' },
    ],
    note: 'Queue.full() es consultivo; la señal segura de rechazo es put_nowait con queue.Full.',
  },
  'S17-join-fanout': {
    kind: 'table',
    headline: 'El join que multiplica filas sin avisar',
    left: { title: 'antes', head: ['cliente', 'n'], rows: [['C001', '1'], ['C002', '1']], tint: 2 },
    right: { title: 'después', head: ['cliente', 'venta'], rows: [['C001', 'v1'], ['C001', 'v2'], ['C002', 'v3']], tint: 5 },
    forward: 'merge',
    note: 'Declara la cardinalidad esperada con validate= y pandas falla temprano en vez de inflar el total.',
  },

  'S03-guard-order': {
    kind: 'decision',
    headline: 'Las guardas se evalúan en orden y la primera que coincide gana',
    input: 'registro',
    branches: [
      { test: 'campo obligatorio ausente', result: 'reject', tint: 5 },
      { test: 'fuera del rango permitido', result: 'review', tint: 4 },
      { test: 'valor no está en la lista', result: 'review', tint: 4 },
      { test: 'resto', result: 'accept', tint: 2 },
    ],
    note: 'Mover la última guarda al principio cambia la clasificación de todos los registros, no de algunos.',
  },
  'S04-loop-invariant': {
    kind: 'bars',
    headline: 'Intentadas y procesadas no son el mismo denominador',
    max: 6,
    bars: [
      { label: 'filas intentadas', value: 6, tint: 2, display: '6' },
      { label: 'filas procesadas', value: 5, tint: 4, display: '5' },
      { label: 'aceptadas', value: 3, tint: 3, display: '3' },
    ],
    note: 'Dividir las 3 aceptadas entre las 5 procesadas da 0.60; entre las 6 intentadas, 0.50. La tasa mejora sola cada vez que una fila falla antes de tiempo.',
  },
  'S09-error-boundary': {
    kind: 'stack',
    headline: 'Dónde se atrapa un error decide qué información sobrevive',
    layers: [
      { label: 'origen', sub: 'lanza el error específico', tint: 5 },
      { label: 'capa de dominio', sub: 'añade contexto, re-lanza', tint: 3 },
      { label: 'frontera', sub: 'decide y registra', tint: 2 },
    ],
    volatileFrom: 2,
    note: 'Atrapar Exception en el origen borra el tipo; atraparlo todo en la frontera pierde el contexto de dónde ocurrió.',
  },
  'S10-package-layout': {
    kind: 'stack',
    headline: 'El layout src evita importar la copia equivocada',
    layers: [
      { label: 'src/paquete/', sub: 'el código real', tint: 2 },
      { label: 'pyproject.toml', sub: 'nombre, deps, scripts', tint: 3 },
      { label: 'pip install -e .', sub: 'lo hace importable', tint: 4 },
    ],
    volatileFrom: 1,
    note: 'Sin src, ejecutar desde la raíz importa la carpeta local y no el paquete instalado; el fallo aparece solo en otra máquina.',
  },
  'S13-two-scores': {
    kind: 'bars',
    headline: 'Dos puntajes que se muestran aparte porque miden cosas distintas',
    max: 1,
    bars: [
      { label: 'identidad (ER)', value: 0.7, tint: 2, display: '0.70' },
      { label: 'relación (REL)', value: 1.0, tint: 4, display: '1.00' },
      { label: 'mezcla 0.6/0.4', value: 0.82, tint: 5, display: '0.82' },
    ],
    note: 'La mezcla cruza el umbral de 0.80 empujada por la relación. Por eso la identidad se decide sobre ER y no sobre la mezcla.',
  },
  'S16-quarantine-reasons': {
    kind: 'table',
    headline: 'La cuarentena guarda el crudo y el motivo, no solo la fila',
    left: { title: 'entrada', head: ['id', 'monto'], rows: [['C001', '10.0'], ['C002', ''], ['', '8.0']], tint: 3 },
    right: { title: 'cuarentena', head: ['id', 'motivo'], rows: [['C002', 'monto nulo'], ['(vacío)', 'id nulo']], tint: 5 },
    forward: 'política required',
    note: 'Sin el motivo, la cuarentena es un montón de filas que nadie sabe cómo reparar.',
  },
  'S18-sample-vs-population': {
    kind: 'set',
    headline: 'La muestra que tienes no es la población de la que hablas',
    universeLabel: 'población sobre la que decides',
    regions: [
      { label: 'marco muestral', sub: 'a quién pudiste alcanzar', tint: 3 },
      { label: 'respondieron', sub: 'de quién tienes dato', tint: 2 },
    ],
    note: 'Cada margen que queda fuera es un sesgo con nombre; el intervalo solo cubre el ruido, no ese hueco.',
  },
  'S20-sheet-structure': {
    kind: 'stack',
    headline: 'Un libro de Excel es jerárquico, y la celda es la hoja al final',
    layers: [
      { label: 'libro', tint: 1 },
      { label: 'hoja', sub: 'nombre estable, no índice', tint: 3 },
      { label: 'fila / celda', sub: 'valor o fórmula', tint: 2 },
    ],
    volatileFrom: 2,
    note: 'Leer por índice de hoja rompe cuando alguien reordena las pestañas; leer por nombre no.',
  },
  'S22-mime-parts': {
    kind: 'stack',
    headline: 'Un correo con adjunto es un sobre con partes, no un texto',
    layers: [
      { label: 'multipart/mixed', sub: 'el sobre', tint: 1 },
      { label: 'text/plain', sub: 'la versión legible siempre', tint: 2 },
      { label: 'text/html', sub: 'la versión con formato', tint: 3 },
      { label: 'application/pdf', sub: 'el adjunto', tint: 4 },
    ],
    volatileFrom: 2,
    note: 'Enviar solo HTML deja sin nada al cliente que no lo renderiza; la parte de texto plano no es opcional.',
  },
  'S25-local-vs-cloud': {
    kind: 'decision',
    headline: 'Dónde corre el modelo lo decide el dato, no el gusto',
    input: 'dato',
    branches: [
      { test: 'contiene PII real', result: 'local o VPC privada', tint: 5 },
      { test: 'sintético o anonimizado', result: 'cloud permitido', tint: 2 },
      { test: 'licencia lo prohíbe', result: 'ninguna de las dos', tint: 4 },
    ],
    note: 'Que exista un DPA no habilita enviar datos personales reales: gobierna todo lo demás.',
  },
  'S26-dag-states': {
    kind: 'decision',
    headline: 'Un flujo no tiene dos estados, tiene cinco',
    input: 'tarea',
    branches: [
      { test: 'dependencia no lista', result: 'pending', tint: 1 },
      { test: 'ejecutándose', result: 'running', tint: 3 },
      { test: 'terminó bien', result: 'success', tint: 2 },
      { test: 'agotó reintentos', result: 'dead-letter', tint: 5 },
      { test: 'upstream falló', result: 'skipped', tint: 4 },
    ],
    note: 'Confundir skipped con success infla la tasa de éxito con tareas que nunca corrieron.',
  },
  'S49-workflow-agent': {
    kind: 'decision',
    headline: 'Primero se mide, después se elige',
    input: 'propuesta de agente',
    branches: [
      { test: 'falta medir a uno', result: 'RUN_AGENT_BASELINE', tint: 4 },
      { test: 'no alcanza la ventaja', result: 'conservar workflow', tint: 1 },
      { test: 'plan sin tope de pasos', result: 'conservar workflow', tint: 1 },
      { test: 'resto', result: 'AGENT_CANDIDATE', tint: 2 },
    ],
    note: 'La ventaja se cuenta en tareas resueltas de más, sobre las mismas solicitudes.',
  },
  'S49-tool-schema': {
    kind: 'decision',
    headline: 'El catálogo se revisa antes de la corrida',
    input: 'herramienta',
    branches: [
      { test: 'su acción es *', result: 'deshabilitar', tint: 5 },
      { test: 'acepta un parámetro any', result: 'deshabilitar', tint: 5 },
      { test: 'hace más de una acción', result: 'dividir', tint: 4 },
      { test: 'resto', result: 'ofrecer al agente', tint: 2 },
    ],
    note: 'La descripción ayuda al modelo a elegir. No decide si la herramienta se ofrece.',
  },
  'S30-missing-weight': {
    kind: 'bars',
    headline: 'Dos formas de tratar un campo ausente, y solo una es neutral',
    max: 1,
    bars: [
      { label: 'omitido del denominador', value: 0.75, tint: 2, display: '0.75' },
      { label: 'aporta 0, conserva el peso', value: 0.5, tint: 5, display: '0.50' },
    ],
    note: 'Conservar el peso con aporte 0 baja el score y puede cruzar el umbral inferior: un dato que nadie tenía acaba pareciendo un desacuerdo.',
  },
  'S31-degree-context': {
    kind: 'bars',
    headline: 'Un grado alto es estructura, no culpa',
    max: 40,
    bars: [
      { label: 'teléfono de dos personas', value: 2, tint: 4, display: '2' },
      { label: 'teléfono de call center', value: 40, tint: 1, display: '40' },
    ],
    note: 'El mismo tipo de arista, dos historias distintas. Sin contexto, el score ordena la cola por el nodo equivocado.',
  },
  'S33-overfit-gap': {
    kind: 'bars',
    headline: 'La distancia entre train y valid es el diagnóstico',
    max: 1,
    bars: [
      { label: 'train', value: 0.98, tint: 5, display: '0.98' },
      { label: 'valid', value: 0.71, tint: 4, display: '0.71' },
      { label: 'baseline', value: 0.68, tint: 1, display: '0.68' },
    ],
    note: 'Con esa brecha, el modelo memorizó. Y apenas supera al baseline: dos problemas, no uno.',
  },
  'S34-confusion-cost': {
    kind: 'table',
    headline: 'Los dos errores no cuestan lo mismo, y el umbral elige cuál prefieres',
    left: { title: 'umbral bajo', head: ['', 'pred +', 'pred −'], rows: [['real +', '9', '1'], ['real −', '30', '60']], tint: 4 },
    right: { title: 'umbral alto', head: ['', 'pred +', 'pred −'], rows: [['real +', '5', '5'], ['real −', '4', '86']], tint: 2 },
    forward: 'subir el corte',
    note: 'Bajar el umbral atrapa más positivos y llena la cola; subirlo la vacía y deja pasar casos. No hay opción sin coste.',
  },
  'S36-scale-trap': {
    kind: 'bars',
    headline: 'Sin escalar, la columna con números grandes decide sola',
    max: 100000,
    bars: [
      { label: 'antigüedad (0–1)', value: 1, tint: 2, display: 'rango 1' },
      { label: 'monto (0–100 000)', value: 100000, tint: 5, display: 'rango 100 000' },
    ],
    note: 'La distancia euclídea (la de la regla: raíz de la suma de las diferencias al cuadrado) combina ambas columnas; la segunda domina por completo, y el clúster resultante solo agrupa por monto.',
  },
  'S37-percentiles': {
    kind: 'bars',
    headline: 'La media esconde exactamente lo que te va a doler',
    max: 5000,
    bars: [
      { label: 'media', value: 200, tint: 2, display: '200 ms' },
      { label: 'p50', value: 150, tint: 2, display: '150 ms' },
      { label: 'p95', value: 5000, tint: 5, display: '5 s' },
    ],
    note: 'Un p95 de 5 s con media de 200 ms es un incidente de experiencia, no un pico normal.',
  },
  'S40-layer-imports': {
    kind: 'stack',
    headline: 'Las importaciones apuntan hacia dentro',
    layers: [
      { label: 'dominio', sub: 'no importa nada de fuera', tint: 2 },
      { label: 'aplicación', sub: 'orquesta casos de uso', tint: 3 },
      { label: 'infraestructura', sub: 'HTTP, SQL, colas', tint: 4 },
    ],
    volatileFrom: 2,
    note: 'Si el dominio importa un framework web, cambiarlo obliga a reescribir las reglas de negocio.',
  },
  'S41-status-codes': {
    kind: 'decision',
    headline: 'El código de estado cuenta qué ocurrió con la petición',
    input: 'petición',
    branches: [
      { test: 'job creado y consultable', result: '201 + Location', tint: 2 },
      { test: 'falta un campo del cuerpo', result: '422', tint: 4 },
      { test: 'el job pedido no existe', result: '404', tint: 5 },
      { test: 'misma clave, otro cuerpo', result: '409', tint: 5 },
    ],
    note: 'Los permisos (401 y 403) llegan en S42; aquí todas las peticiones vienen de un cliente conocido.',
  },
  'S42-additive-evolution': {
    kind: 'decision',
    headline: 'Qué cambios puede absorber el lector de ayer',
    input: 'cambio',
    branches: [
      { test: 'añadir campo opcional', result: 'aditivo, compatible', tint: 2 },
      { test: 'renombrar campo obligatorio', result: 'ruptura, versiona', tint: 5 },
      { test: 'valor nuevo en un enum', result: 'ruptura si no hay rama', tint: 4 },
    ],
    note: 'Poner additionalProperties: false en tus consumidores internos convierte todo cambio aditivo en uno de ruptura.',
  },
  'S43-multistage': {
    kind: 'stack',
    headline: 'El compilador se queda en la etapa que lo necesita',
    layers: [
      { label: 'etapa builder', sub: 'compiladores y wheels', tint: 4 },
      { label: 'COPY --from=builder', sub: 'solo los wheels', tint: 3 },
      { label: 'etapa runtime', sub: 'sin compiladores, sin root', tint: 2 },
    ],
    volatileFrom: 1,
    note: 'Un gcc en la imagen final es superficie de ataque que nadie usa en producción.',
  },
  'S44-permission-scope': {
    kind: 'decision',
    headline: 'El permiso por defecto es el techo; la excepción es del job',
    input: 'job',
    branches: [
      { test: 'nivel de workflow', result: 'contents: read', tint: 2 },
      { test: 'job de release', result: 'contents: write, solo ahí', tint: 4 },
      { test: 'action sin SHA completo', result: 'versión no fijada', tint: 5 },
    ],
    note: 'El dueño de una action puede mover el tag v5 a otro commit. Un SHA completo nombra un solo contenido.',
  },
  'S45-rto-vs-rollback': {
    kind: 'timeline',
    headline: 'El RTO cuenta hasta que el servicio vuelve, no hasta el rollback',
    from: 0, to: 70, axisLabel: 'minutos desde el incidente',
    boundaryAt: 30, boundaryLabel: 'RTO 30 min',
    events: [
      { at: 8, label: 'rollback listo', sub: 'pero no basta', tint: 4 },
      { at: 60, label: 'servicio restablecido', sub: 'RTO incumplido', tint: 5 },
    ],
    note: 'Un rollback de 8 minutos seguido de 52 de restauración incumple un RTO de 30.',
  },
  'S47-model-lineage': {
    kind: 'table',
    headline: 'Dos modelos distintos, medidos con el mismo examen',
    left: {
      title: 'vigente, r-07',
      head: ['campo', 'valor'],
      rows: [['datos', 'ds-v2'], ['código', '3b8e0d1'], ['holdout', 'holdout-v1'], ['métrica', 'precision@50'], ['aciertos', '39']],
      tint: 3,
    },
    right: {
      title: 'candidato, r-12',
      head: ['campo', 'valor'],
      rows: [['datos', 'ds-v3'], ['código', '9f2c1ab'], ['holdout', 'holdout-v1'], ['métrica', 'precision@50'], ['aciertos', '41']],
      tint: 2,
    },
    forward: 'se compara',
    note: 'Cambian los datos y el código, que son la mejora. El holdout y la métrica se repiten.',
  },
  'S47-registry-promotion': {
    kind: 'decision',
    headline: 'Qué revisa el registro antes de dar el alias',
    input: 'versión',
    branches: [
      { test: 'otra firma o fuera de staging', result: 'DENY_MODEL_PROMOTION', tint: 5 },
      { test: 'sin aprobación de este digest', result: 'REQUEST_MODEL_APPROVAL', tint: 4 },
      { test: 'la jefatura respondió no', result: 'DENY_MODEL_PROMOTION', tint: 5 },
      { test: 'en otro caso', result: 'alias challenger', tint: 2 },
    ],
    note: 'La aprobación vale para el archivo revisado, que se reconoce por su digest.',
  },
  'S47-shadow-vs-canary': {
    kind: 'bars',
    headline: 'Quién ve la respuesta del modelo nuevo',
    max: 100,
    bars: [
      { label: 'shadow', value: 0, tint: 2, display: '0 %, solo se guarda' },
      { label: 'canary', value: 5, tint: 4, display: '5 %, máximo 10 %' },
      { label: 'completo', value: 100, tint: 5, display: '100 %' },
    ],
    note: 'Shadow muestra si el modelo falla o tarda. El canary muestra si ordena peor para personas reales.',
  },
  'S48-chunk-provenance': {
    kind: 'stack',
    headline: 'Un fragmento sin procedencia no se puede citar ni revocar',
    layers: [
      { label: 'documento', sub: 'd1', tint: 1 },
      { label: 'versión', sub: 'v3', tint: 4 },
      { label: 'sección', sub: 'sla', tint: 3 },
      { label: 'texto', sub: 'lo que se busca y se cita', tint: 2 },
    ],
    note: 'La clave usa las cuatro capas. Solo con el texto, dos fragmentos iguales de documentos distintos quedan en uno, y se pierde el permiso del otro.',
  },
  'S48-dot-vs-coseno': {
    kind: 'table',
    headline: 'El vector más largo gana por dot product, aunque hable de otra cosa',
    left: { title: 'dot product', head: ['fragmento', 'puntaje'], rows: [['d4#memoria', '3.0'], ['d1#sla', '0.8'], ['d1#horario', '0.1']], tint: 5 },
    right: { title: 'coseno', head: ['fragmento', 'puntaje'], rows: [['d1#sla', '0.97'], ['d4#memoria', '0.71'], ['d1#horario', '0.11']], tint: 2 },
    forward: 'divide por el largo',
    note: 'La pregunta trata de plazos y apunta a [1, 0]. La memoria [3, 3] habla mucho de los dos temas.',
  },
  'S48-recall-por-grupo': {
    kind: 'table',
    headline: 'El promedio mejora mientras las preguntas de horarios empeoran',
    left: { title: 'promedio', head: ['modelo', 'recall@2'], rows: [['actual', '0.67'], ['candidato', '0.83']], tint: 5 },
    right: { title: 'por grupo', head: ['grupo', 'actual', 'cand.'], rows: [['plazos', '0.5', '1.0'], ['horarios', '1.0', '0.5']], tint: 2 },
    forward: 'separa por grupo',
    note: 'Con cuatro preguntas de plazos y dos de horarios, la mejora del primer grupo tapa la caída del segundo.',
  },
  'S49-context-budget': {
    kind: 'bars',
    headline: 'Compactar quita el registro y conserva las restricciones',
    max: 2600,
    bars: [
      { label: 'memoria completa', value: 2600, tint: 5, display: '2600 tokens' },
      { label: 'máximo', value: 2000, tint: 1, display: '2000 tokens' },
      { label: 'memoria compactada', value: 1200, tint: 2, display: '1200 tokens' },
    ],
    note: 'case_id, budget y no_prod_write ocupan 300 de esos 1200 tokens y siguen ahí.',
  },
  'S49-tool-effects': {
    kind: 'decision',
    headline: 'La clave se exige a lo que produce un efecto',
    input: 'llamada',
    branches: [
      { test: 'argumentos o scope no valen', result: 'DENY_TOOL_CALL', tint: 5 },
      { test: 'efecto sin clave', result: 'DENY_TOOL_CALL', tint: 5 },
      { test: 'la clave ya existe', result: 'resultado guardado', tint: 1 },
      { test: 'resto', result: 'ejecutar', tint: 2 },
    ],
    note: 'Leer el estado de un caso dos veces no cambia nada, así que una lectura no lleva clave.',
  },
  'S50-slice-overlap': {
    kind: 'set',
    headline: 'Los slices se solapan a propósito',
    universeLabel: 'todas las tareas del dataset',
    regions: [
      { label: 'usa herramienta', tint: 2 },
      { label: 'adversarial', sub: 'una tarea puede estar en ambos', tint: 4 },
    ],
    note: 'Los tamaños pueden sumar más que el total. Lo que se comprueba es que la unión de los identificadores contenga todas las tareas.',
  },
  'S51-redaction-classes': {
    kind: 'decision',
    headline: 'Solo se exporta lo que está permitido',
    input: 'atributo del registro',
    branches: [
      { test: 'está en la lista', result: 'se exporta', tint: 2 },
      { test: 'correo, teléfono', result: 'se quita y se avisa', tint: 4 },
      { test: 'clave de acceso', result: 'se quita y se rota', tint: 5 },
      { test: 'cualquier otro', result: 'no sale', tint: 3 },
    ],
    note: 'Un correo expuesto se comunica a quien cuida la privacidad. Una clave expuesta se anula y se reemplaza.',
  },
  'S52-defense-evidence': {
    kind: 'set',
    headline: 'Lo que un revisor externo puede comprobar sin ti',
    universeLabel: 'todo lo que sabes del proyecto',
    regions: [
      { label: 'en el bundle', sub: 'ocho artefactos ejecutables', tint: 2 },
      { label: 'en tu cabeza', sub: 'conocimiento tribal', tint: 5 },
    ],
    note: 'Lo que queda fuera del bundle no existe para la defensa, por bien que lo sepas explicar en persona.',
  },
}
