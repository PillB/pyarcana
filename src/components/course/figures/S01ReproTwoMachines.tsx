'use client'

import { FIG, FigSvg, FigBox, FigText, FigArrow, FigArrowDefs } from '../Figure'

/**
 * S01 — Dos computadoras, el mismo proyecto, resultados distintos (caso A).
 *
 * La escena de la prosa —Nairobi y Berlín clonan tu repositorio— es la primera
 * vez que el principiante oye «reproducible». El riesgo es que crea que
 * reproducir es «copiar mis archivos» o que un entorno recién creado ya trae
 * los paquetes. La figura sigue el orden exacto del sondeo ejecutado y
 * registrado en audit/beginner-comprehension/s01-runtime-probe-output.txt
 * (ambas crean y activan .venv; Berlín salta la instalación; la prueba falla
 * dentro del entorno vacío; `python -m pip install -r requirements.txt` dentro
 * del entorno lo rellena y la salida documentada aparece en las dos máquinas).
 * Nada inventado: cada línea de comando y cada salida son las observadas.
 *
 * Éxito y fallo no dependen del color: llevan ✓ / ✗ y texto explícito.
 */
export function S01ReproTwoMachines({ title }: { title: string }) {
  const CMD = { mono: true, size: FIG.microSize, anchor: 'start' as const, fill: 'var(--foreground)' }
  const NOTE = { size: FIG.microSize, anchor: 'start' as const }
  return (
    <FigSvg title={title} viewBox={`0 0 ${FIG.width} 388`}>
      <FigArrowDefs id="s01-repro-arrow" />

      {/* Punto de partida común: el mismo clon, el mismo entorno, la misma prueba. */}
      <FigBox x={14} y={10} w={532} h={78} fill="var(--muted)" />
      <FigText x={28} y={28} {...NOTE}>
        Ambas clonan el mismo repositorio y crean su entorno:
      </FigText>
      <FigText x={28} y={48} {...CMD}>{`$ python -m venv .venv   # y lo activan`}</FigText>
      <FigText x={28} y={68} {...CMD}>{`$ python -c "import requests; print(requests.__version__)"`}</FigText>
      <FigText x={534} y={68} {...CMD} anchor="end" fill="var(--muted-foreground)">{`← prueba`}</FigText>

      {/* Nairobi: declaró e instaló la lista dentro del entorno → la salida documentada. */}
      <FigBox x={14} y={102} w={532} h={92} fill="var(--card)" stroke="var(--fig-1)" />
      <FigText x={28} y={120} {...NOTE} weight={600} fill="var(--fig-1)">
        Nairobi — ✓ instaló la lista dentro del entorno
      </FigText>
      <FigText x={28} y={142} {...CMD}>{`$ python -m pip install -r requirements.txt`}</FigText>
      <FigText x={28} y={162} {...CMD} fill="var(--fig-1)">{`Successfully installed requests-2.32.3`}</FigText>
      <FigText x={28} y={182} {...CMD} fill="var(--fig-1)">{`→ la prueba responde:  2.32.3  ✓`}</FigText>

      {/* Berlín: entorno creado pero vacío; saltó la instalación. */}
      <FigBox x={14} y={208} w={532} h={92} fill="var(--card)" stroke="var(--fig-3)" />
      <FigText x={28} y={226} {...NOTE} weight={600} fill="var(--fig-3)">
        Berlín — ✗ entorno creado, cero paquetes
      </FigText>
      <FigText x={532} y={226} {...CMD} anchor="end" fill="var(--muted-foreground)">{`.venv existe y está vacío`}</FigText>
      <FigText x={28} y={248} {...CMD} fill="var(--muted-foreground)">{`# corre la prueba, con el entorno vacío:`}</FigText>
      <FigText x={28} y={268} {...CMD} fill="var(--fig-3)">
        {`ModuleNotFoundError: No module named 'requests'`}
      </FigText>

      {/* La corrección es la lista instalada dentro del entorno; el entorno ya estaba. */}
      <FigArrow x1={280} y1={300} x2={280} y2={318} markerId="s01-repro-arrow" stroke="var(--fig-2)" />
      <FigBox x={14} y={320} w={532} h={58} fill="var(--card)" stroke="var(--fig-2)" />
      <FigText x={280} y={336} size={FIG.microSize} fill="var(--fig-2)">
        Corrección en Berlín: la misma orden de Nairobi, dentro de su entorno
      </FigText>
      <FigText x={280} y={360} size={FIG.microSize} mono fill="var(--fig-1)">
        {`$ python -m pip install -r requirements.txt  →  2.32.3 ✓ en las dos`}
      </FigText>
    </FigSvg>
  )
}
