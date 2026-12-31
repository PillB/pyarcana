'use client'

import { FIG, FigSvg, FigBox, FigText, FigArrow, FigArrowDefs } from '../Figure'

/**
 * S01 — Dónde está cada pieza (caso B).
 *
 * La prosa introduce cuatro piezas —terminal, shell, intérprete y entorno
 * virtual— y el principiante las funde en una sola: cree que el entorno vive
 * «dentro de la ventana» o que la terminal es Python. La figura las separa por
 * lugar: la ventana muestra texto; la shell obedece dentro de ella; `python`
 * es un programa que la shell inicia; y `.venv` es una carpeta en el disco que
 * sobrevive a cerrar la ventana. Las órdenes siguen la secuencia activada del
 * sondeo ejecutado (audit/beginner-comprehension/s01-runtime-probe-output.txt):
 * crear, activar, instalar, ejecutar — y `hello.py`, el nombre que usa la
 * lección. La barra de la ventana lleva tres puntos genéricos de «ventana de
 * app», sin marca de un sistema operativo concreto: la figura no puede
 * contradecir la ventana real del alumno (Windows, macOS y Linux se reconocen
 * por el prompt, que sí es común).
 */
export function S01TerminalShellVenv({ title }: { title: string }) {
  const CMD = { mono: true, size: FIG.microSize, anchor: 'start' as const }
  const NOTE = { size: FIG.microSize, anchor: 'start' as const }
  return (
    <FigSvg title={title} viewBox={`0 0 ${FIG.width} 400`}>
      <FigArrowDefs id="s01-pieces-arrow" />

      {/* El escritorio: la pantalla entera; la terminal es una app más dentro. */}
      <FigText x={14} y={22} {...NOTE} weight={600}>
        Escritorio de tu computadora
      </FigText>
      <FigBox x={14} y={32} w={532} h={186} fill="var(--muted)" />

      {/* La ventana de la terminal, con la shell dentro. */}
      <FigBox x={30} y={48} w={500} h={152} fill="var(--card)" />
      <FigBox x={30} y={48} w={500} h={22} fill="var(--muted)" />
      {[46, 60, 74].map((cx) => (
        <circle key={cx} cx={cx} cy={59} r={4} fill="var(--muted-foreground)" />
      ))}
      <FigText x={92} y={60} {...NOTE}>
        Ventana «Terminal» — la shell corre adentro
      </FigText>
      <FigText x={44} y={88} {...CMD}>{`$ python -m venv .venv`}</FigText>
      <FigText x={44} y={108} {...CMD}>{`$ source .venv/bin/activate`}</FigText>
      <FigText x={44} y={128} {...CMD}>{`$ python -m pip install -r requirements.txt`}</FigText>
      <FigText x={44} y={148} {...CMD}>{`$ python hello.py`}</FigText>
      <FigText x={44} y={172} {...CMD} fill="var(--fig-1)">{`Hola desde mi primer script`}</FigText>
      <FigText x={520} y={88} anchor="end" size={FIG.microSize} fill="var(--fig-2)">
        la shell obedece;
      </FigText>
      <FigText x={520} y={108} anchor="end" size={FIG.microSize} fill="var(--fig-2)">
        python responde
      </FigText>
      <FigText x={520} y={148} anchor="end" size={FIG.microSize} fill="var(--muted-foreground)">
        tu programa
      </FigText>

      {/* El disco: el proyecto y su entorno, fuera de la ventana. */}
      <FigArrow x1={280} y1={218} x2={280} y2={238} markerId="s01-pieces-arrow" stroke="var(--fig-2)" />
      <FigText x={292} y={228} {...NOTE} fill="var(--fig-2)">
        crea y lee archivos en el disco
      </FigText>
      <FigBox x={14} y={240} w={532} h={110} fill="var(--muted)" />
      <FigText x={28} y={258} {...NOTE} weight={600}>
        En el disco: la carpeta del proyecto
      </FigText>
      <FigBox x={28} y={268} w={150} h={62} fill="var(--card)" />
      <FigText x={103} y={288} size={FIG.microSize} mono>{`hello.py`}</FigText>
      <FigText x={103} y={308} size={FIG.microSize} fill="var(--muted-foreground)">
        tu programa
      </FigText>
      <FigBox x={194} y={268} w={156} h={62} fill="var(--card)" />
      <FigText x={272} y={288} size={FIG.microSize} mono>{`requirements.txt`}</FigText>
      <FigText x={272} y={308} size={FIG.microSize} fill="var(--muted-foreground)">
        la lista escrita
      </FigText>
      <FigBox x={358} y={268} w={174} h={62} fill="var(--card)" stroke="var(--fig-2)" />
      <FigText x={445} y={288} size={FIG.microSize} mono fill="var(--fig-2)">{`.venv/`}</FigText>
      <FigText x={445} y={308} size={FIG.microSize} fill="var(--muted-foreground)">
        su python y sus paquetes
      </FigText>

      <FigText x={280} y={368} size={FIG.microSize} anchor="middle" fill="var(--muted-foreground)">
        pip escribe en .venv cuando usas su python — no dentro de la ventana.
      </FigText>
      <FigText x={280} y={388} size={FIG.microSize} anchor="middle" fill="var(--muted-foreground)">
        Cerrar la terminal no borra .venv; en otra máquina se recrea, no se copia.
      </FigText>
    </FigSvg>
  )
}
