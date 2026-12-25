import type { FigureData } from '../archetypes/types'

/**
 * Pipelines and ordered stages.
 *
 * Every entry names a process the section already teaches. The archetype's job
 * is the one thing prose does badly with a sequence: by the fourth clause the
 * reader has lost the first, and the boundary — the point after which a choice
 * can no longer be made — disappears into the middle of a sentence.
 */
export const FLOW_FIGURES: Record<string, FigureData> = {
  'S27-aaa-oracle': {
    kind: 'flow',
    headline: 'Cada etapa falla por una razón distinta; mezclarlas borra el diagnóstico',
    stages: [
      { label: 'Arrange', sub: 'raw sintético', tint: 3 },
      { label: 'Act', sub: 'normalize_name', tint: 1 },
      { label: 'Assert', sub: 'contra el oráculo', tint: 2 },
    ],
    boundaryAfter: 1,
    boundaryLabel: 'a partir de aquí el test solo es tan fiable como su oráculo',
    outcome:
      'Un fallo en Arrange señala el dato; en Act, la función; en Assert, el comparador. Si las tres van en la misma línea, señala las tres a la vez.',
  },

  'S09-failfast': {
    kind: 'flow',
    headline: 'Fallar temprano y fallar tarde no cuestan lo mismo',
    stages: [
      { label: 'leer', sub: 'bytes crudos', tint: 3 },
      { label: 'parsear', sub: 'tipos', tint: 3 },
      { label: 'validar', sub: 'reglas', tint: 2 },
      { label: 'decidir', sub: 'accept/reject', tint: 4 },
    ],
    boundaryAfter: 2,
    boundaryLabel: 'aquí ya no puedes cuarentenar la fila',
    outcome: 'Lo que pasa la validación entra al resumen; lo que no, va a cuarentena con su motivo.',
  },

  'S01-repl-vs-script': {
    kind: 'flow',
    headline: 'El REPL responde línea a línea; el script corre entero en otra máquina',
    stages: [
      { label: 'escribes', sub: 'una línea', tint: 3 },
      { label: 'Enter', tint: 1 },
      { label: 'se ejecuta', sub: 'ves el resultado', tint: 2 },
    ],
    boundaryAfter: 2,
    boundaryLabel: 'el script no tiene este bucle',
    outcome: 'Por eso «a mí me funciona» suele significar «lo probé en el REPL, con estado que el script no tendrá».',
  },

  // S03 illustrates seven of its nine theory blocks with a function, and its T2-B subtopic is
  // built on the early return, two sections before S05 teaches `def`. The block that closes that
  // gap needs the one thing prose states badly here: that `return` both hands the value back and
  // ends the body, so the stages after it never run.
  'S03-call-return': {
    kind: 'flow',
    headline: 'La llamada entrega un valor; `return` devuelve la decisión y cierra el cuerpo',
    stages: [
      { label: 'llamada', sub: 'con «R-NORTE»', tint: 3 },
      { label: 'cuerpo', sub: 'region = R-NORTE', tint: 1 },
      { label: 'return', sub: 'entrega accept', tint: 2 },
      { label: 'quien llamó', sub: 'recibe accept', tint: 4 },
    ],
    boundaryAfter: 2,
    boundaryLabel: 'lo que queda en el cuerpo ya no se ejecuta',
    outcome: 'Por eso una guarda puede devolver `review` en la primera línea: el resto del cuerpo no llega a correr.',
  },

  'S05-contract-order': {
    kind: 'flow',
    headline: 'Una función revisa lo que recibe antes de prometer nada',
    stages: [
      { label: 'precondición', sub: 'qué exijo', tint: 4 },
      { label: 'cuerpo', sub: 'el trabajo', tint: 1 },
      { label: 'postcondición', sub: 'qué garantizo', tint: 2 },
    ],
    boundaryAfter: 0,
    boundaryLabel: 'falla aquí o no falla',
    outcome: 'Si la precondición no se comprueba primero, el error aparece a mitad del cuerpo y con estado ya modificado.',
  },

  'S10-config-precedence': {
    kind: 'flow',
    headline: 'Cuatro fuentes de configuración, y solo una gana',
    stages: [
      { label: 'default', sub: 'del código', tint: 1 },
      { label: 'archivo', sub: 'del proyecto', tint: 3 },
      { label: 'entorno', sub: 'de la máquina', tint: 4 },
      { label: 'flag', sub: 'de esta corrida', tint: 2 },
    ],
    outcome: 'Cada capa pisa a la anterior. Documenta el orden o nadie sabrá por qué su valor no se aplicó.',
  },

  'S25-eval-loop': {
    kind: 'flow',
    headline: 'Un prompt sin evaluación es una opinión',
    stages: [
      { label: 'prompt', tint: 3 },
      { label: 'salida', tint: 1 },
      { label: 'evaluar', sub: 'contra casos fijos', tint: 2 },
      { label: 'ajustar', tint: 4 },
    ],
    outcome: 'El bucle solo sirve si los casos no cambian entre vueltas: si mueves la vara, la mejora es tuya, no del prompt.',
  },

  'S26-orchestration': {
    kind: 'flow',
    headline: 'Las piezas de S24–S25 encadenadas, con un punto de reanudación',
    stages: [
      { label: 'ingest', tint: 3 },
      { label: 'analyze', tint: 1 },
      { label: 'checkpoint', sub: 'marca lo hecho', tint: 2 },
      { label: 'report', tint: 4 },
    ],
    boundaryAfter: 2,
    boundaryLabel: 'un crash después de aquí no rehace el ingest',
    outcome: 'El checkpoint solo cumple su promesa si sobrevive al proceso; un set en memoria muere con él.',
  },

  'S44-supply-chain': {
    kind: 'flow',
    headline: 'La cadena de suministro: certificar antes de publicar',
    stages: [
      { label: 'lint', tint: 1 },
      { label: 'types', tint: 1 },
      { label: 'tests', tint: 2 },
      { label: 'firmar', sub: 'attestation', tint: 4 },
      { label: 'publicar', tint: 3 },
    ],
    boundaryAfter: 2,
    boundaryLabel: 'permiso de escritura solo a partir de aquí',
    outcome: 'Lo barato va primero, y el permiso de escritura aparece en el job que publica, cuando los tests ya pasaron.',
  },

  'S47-model-lineage': {
    kind: 'flow',
    headline: 'De un experimento a algo que responde en producción',
    stages: [
      { label: 'experimento', sub: 'una corrida', tint: 3 },
      { label: 'registry', sub: 'versión con cards', tint: 1 },
      { label: 'shadow', sub: 'sin tráfico real', tint: 2 },
      { label: 'canary', sub: '≤10%', tint: 4 },
    ],
    boundaryAfter: 1,
    boundaryLabel: 'aquí deja de ser tuyo y pasa a tener dueño',
    outcome: 'Sin el registry en medio no hay a qué volver: el rollback necesita una versión anterior nombrada.',
  },

  'S22-approval-gate': {
    kind: 'flow',
    headline: 'Un humano aprueba antes de que el correo salga',
    stages: [
      { label: 'borrador', tint: 1 },
      { label: 'revisión', sub: 'persona con nombre', tint: 4 },
      { label: 'envío', tint: 2 },
    ],
    boundaryAfter: 1,
    boundaryLabel: 'irreversible',
    outcome: 'Después del envío no hay deshacer: por eso la aprobación es un estado guardado, no un clic que se pierde.',
  },

  'S12-request-lifecycle': {
    kind: 'flow',
    headline: 'Una petición HTTP que puede fallar de cuatro maneras distintas',
    stages: [
      { label: 'construir', sub: 'url + params', tint: 1 },
      { label: 'enviar', sub: 'timeout explícito', tint: 3 },
      // `raise_for_status` is one unbreakable 16-character word and the four-stage box fits 14,
      // so it drew over the stage beside it. The name belongs in the outcome, where the line is
      // as wide as the canvas.
      { label: 'status', sub: 'revisar el código', tint: 4 },
      { label: 'parsear', sub: 'json()', tint: 2 },
    ],
    outcome: 'Cada etapa tiene su excepción: confundirlas hace que un JSON roto se reintente como si fuera la red. El código de estado se revisa con `raise_for_status`.',
  },

  'S07-encoding-chain': {
    kind: 'flow',
    headline: 'Los bytes no tienen idioma; alguien decide cómo leerlos',
    stages: [
      { label: 'bytes', sub: 'en disco', tint: 1 },
      { label: 'decode', sub: 'con una codificación', tint: 4 },
      { label: 'str', sub: 'texto en memoria', tint: 2 },
      { label: 'normalizar', sub: 'NFC', tint: 3 },
    ],
    boundaryAfter: 1,
    boundaryLabel: 'aquí se elige mal y nadie falla',
    outcome: 'Leer UTF-8 como Latin-1 no lanza error: produce «MuÃ±oz» y sigue adelante.',
  },

  'S08-quarantine-split': {
    kind: 'flow',
    headline: 'Toda fila que entra sale por exactamente una puerta',
    stages: [
      { label: 'entrada', sub: 'n_in', tint: 1 },
      { label: 'validar', tint: 3 },
      { label: 'clean', sub: 'n_clean', tint: 2 },
    ],
    boundaryAfter: 1,
    boundaryLabel: 'lo que no pasa va a cuarentena con su motivo',
    outcome: 'n_in = n_clean + n_quarantine. Si no cuadra, perdiste filas sin enterarte.',
  },

  'S23-rpa-recovery': {
    kind: 'flow',
    headline: 'El robot no reintenta lo que no es transitorio',
    stages: [
      { label: 'login', tint: 3 },
      { label: 'formulario', tint: 3 },
      { label: 'export', tint: 2 },
      { label: 'verificar', tint: 4 },
    ],
    boundaryAfter: 2,
    boundaryLabel: 'aquí el efecto ya está en el portal',
    outcome: 'Un CAPTCHA no es un fallo transitorio: es una condición de parada con traspaso humano.',
  },

  'S24-ocr-pipeline': {
    kind: 'flow',
    headline: 'De píxeles a campos, con la confianza viajando al lado',
    stages: [
      { label: 'captura', sub: '≥300 PPI', tint: 4 },
      { label: 'deskew', tint: 1 },
      { label: 'OCR', sub: 'texto + confianza', tint: 3 },
      { label: 'campos', sub: 'RUC, monto', tint: 2 },
    ],
    boundaryAfter: 0,
    boundaryLabel: 'lo que no se capturó aquí no se recupera después',
    outcome: 'Reescalar de 96 a 200 no añade detalle: interpola píxeles que nunca existieron.',
  },

  'S32-feature-pipeline': {
    kind: 'flow',
    headline: 'El orden de las etapas decide si hay fuga',
    stages: [
      { label: 'split', sub: 'por tiempo', tint: 4 },
      { label: 'fit', sub: 'solo en train', tint: 2 },
      { label: 'transform', sub: 'train y test', tint: 2 },
      { label: 'evaluar', tint: 3 },
    ],
    boundaryAfter: 0,
    boundaryLabel: 'nada antes de aquí puede mirar el test',
    outcome: 'Un fit_transform sobre todo el dataset invierte las dos primeras etapas y regala métricas.',
  },

  'S39-triage-stages': {
    kind: 'flow',
    headline: 'Cada etapa tiene responsable y no ve lo que deciden las siguientes',
    stages: [
      { label: 'intake', tint: 1 },
      { label: 'ER', sub: 'identidad', tint: 3 },
      { label: 'grafo', tint: 3 },
      { label: 'features', tint: 2 },
      { label: 'modelo', sub: 'score', tint: 2 },
      { label: 'cola', sub: 'humano decide', tint: 4 },
    ],
    boundaryAfter: 4,
    boundaryLabel: 'el score nunca es veredicto',
    outcome: 'Si una feature se calcula sobre la cola ya resuelta, el modelo entrena con su propio futuro.',
  },

  'S46-exactly-once': {
    kind: 'flow',
    headline: 'Un solo efecto por evento se logra entre tres etapas',
    stages: [
      { label: 'fuente', sub: 'at-least-once', tint: 4 },
      { label: 'motor', sub: 'checkpoint', tint: 3 },
      { label: 'sink', sub: 'idempotente por clave', tint: 2 },
    ],
    outcome: 'Si falta una etapa, el tablero cuenta doble o le faltan eventos.',
  },
  'S49-bounded-loop': {
    kind: 'flow',
    headline: 'Cuatro papeles, y una vuelta de corrección con máximo',
    stages: [
      { label: 'router', sub: 'elige la ruta', tint: 1 },
      { label: 'planner', sub: 'escribe los pasos', tint: 3 },
      { label: 'worker', sub: 'ejecuta cada paso', tint: 2 },
      { label: 'evaluator', sub: 'dice qué falta', tint: 4 },
    ],
    boundaryAfter: 2,
    boundaryLabel: 'quien revisa no es quien produce',
    outcome: 'Si falta algo, el worker lo corrige en otra vuelta, hasta el máximo acordado.',
  },
  'S30-train-test': {
    kind: 'flow',
    headline: 'Separar antes de calibrar protege una medición honesta',
    stages: [
      { label: 'pares con gold', tint: 3 },
      { label: 'split entidad', sub: 'train, test, cross_split', tint: 1 },
      { label: 'train', sub: 'calibra pesos y umbrales', tint: 2 },
      { label: 'test', sub: 'solo mide', tint: 4 },
    ],
    boundaryAfter: 2,
    boundaryLabel: "la calibración no cruza esta línea",
    outcome: 'Un par cross_split se reporta aparte y nunca cuenta como test.',
  },

  // Proposal 05 (owner 2026-11-09): f-string is load-bearing once S12 gives it a worked example.
  'S02-fstring-parts': {
    kind: 'flow',
    headline: 'Una f-string deja fijo el texto y rellena los huecos entre llaves',
    stages: [
      { label: 'f"…"', sub: 'la f activa las llaves', tint: 3 },
      { label: 'Cliente: ', sub: 'texto fijo', tint: 1 },
      { label: '{nombre}', sub: '→ José', tint: 2 },
      { label: '{monto:.2f}', sub: '→ 99.50', tint: 2 },
    ],
    outcome: 'Resultado: «Cliente: José | Monto: S/ 99.50». Sin la f, Python imprime las llaves tal como están.',
  },
  'S02-capture-interpret-report': {
    kind: 'flow',
    headline: 'Capturar, interpretar, reportar: la f-string entra en el último paso',
    stages: [
      { label: 'capturar', sub: 'input() → str', tint: 3 },
      { label: 'interpretar', sub: 'int(), Decimal()', tint: 1 },
      { label: 'reportar', sub: 'f-string → mensaje', tint: 2 },
    ],
    boundaryAfter: 1,
    boundaryLabel: 'desde aquí trabajas con el valor convertido',
    outcome: 'Cada paso se comprueba por separado con valores conocidos, sin esperar a que alguien escriba en la consola.',
  },
  'S09-fstring-in-raise': {
    kind: 'flow',
    headline: 'Lo que la f-string mete en el raise reaparece en la traza',
    stages: [
      { label: 'raise', sub: 'f"…: {email}"', tint: 4 },
      { label: 'log.exception', sub: 'mensaje enmascarado', tint: 2 },
      { label: 'traza', sub: 'repite el texto del error', tint: 4 },
    ],
    outcome: 'La máscara del mensaje no llega al texto de la excepción. El motivo seguro se escribe sin el valor.',
  },
}
