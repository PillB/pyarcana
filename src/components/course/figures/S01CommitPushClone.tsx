'use client'

import { FIG, FigSvg, FigBox, FigText, FigArrow, FigArrowDefs } from '../Figure'

/**
 * S01 — El camino de un commit (caso C).
 *
 * La prosa define Git, repositorio, clonar, commit y pull request en un
 * párrafo. Los principiantes funden los verbos: creen que GitHub guarda cada
 * cambio en cuanto existe, que clonar es descargar archivos o que un pull
 * request es «subir un archivo para que lo miren». La figura dibuja el camino
 * con tiempo: un commit vive primero SOLO en tu computadora; `git push` empuja
 * ese historial a GitHub; `git clone` lo baja completo a otra máquina; y el
 * pull request es una petición de revisión sobre lo ya empujado, previa al
 * merge. La separación «commit local existe antes que la referencia remota»
 * es una observación ejecutada del sondeo (audit/beginner-comprehension/
 * s01-runtime-probe-output.txt), no una metáfora.
 */
/** Historial: línea con puntos numerados. Los punteados aún no existen ahí. */
function History({
  x0,
  x1,
  y,
  commits,
}: {
  x0: number
  x1: number
  y: number
  commits: { at: number; label: string; pending?: boolean }[]
}) {
  return (
    <g>
      <FigArrow x1={x0} y1={y} x2={x1} y2={y} markerId="s01-git-arrow" />
      {commits.map((c) => (
        <g key={c.label}>
          <circle
            cx={c.at}
            cy={y}
            r={10}
            fill="var(--card)"
            stroke={c.pending ? 'var(--fig-2)' : 'var(--fig-1)'}
            strokeWidth={FIG.strokeBold}
            strokeDasharray={c.pending ? '4 3' : undefined}
          />
          <FigText x={c.at} y={y + 22} size={FIG.microSize} anchor="middle" mono fill={c.pending ? 'var(--fig-2)' : 'var(--fig-1)'}>
            {c.label}
          </FigText>
        </g>
      ))}
    </g>
  )
}

export function S01CommitPushClone({ title }: { title: string }) {
  const MICRO = { size: FIG.microSize, anchor: 'middle' as const }
  return (
    <FigSvg title={title} viewBox={`0 0 ${FIG.width} 484`}>
      <FigArrowDefs id="s01-git-arrow" />

      {/* 1. Local: el commit se guarda aquí, sin tocar internet. */}
      <FigBox x={14} y={10} w={532} h={104} fill="var(--card)" stroke="var(--fig-1)" />
      <FigText x={280} y={28} {...MICRO} weight={600} fill="var(--fig-1)">
        1 · Tu computadora — commits en tu historial local
      </FigText>
      <History y={58} x0={110} x1={450} commits={[{ at: 150, label: 'c1' }, { at: 280, label: 'c2' }, { at: 410, label: 'c3' }]} />
      <FigText x={280} y={102} {...MICRO} fill="var(--muted-foreground)">
        cada punto es un commit guardado; para c3 aún no hizo falta internet
      </FigText>

      {/* 2. Push: antes y después. Solo lo empujado viaja; el antes es el estado por omisión. */}
      <FigArrow x1={280} y1={114} x2={280} y2={134} markerId="s01-git-arrow" stroke="var(--fig-2)" />
      <FigText x={292} y={124} size={FIG.microSize} anchor="start" fill="var(--fig-2)">
        con git push
      </FigText>
      <FigBox x={14} y={136} w={532} h={132} fill="var(--card)" stroke="var(--fig-2)" />
      <FigText x={280} y={154} {...MICRO} weight={600} fill="var(--fig-2)">
        2 · GitHub — antes y después de ese push
      </FigText>
      <FigText x={120} y={182} size={FIG.microSize} anchor="end" fill="var(--fig-3)">
        antes
      </FigText>
      <History
        y={182}
        x0={130}
        x1={450}
        commits={[{ at: 170, label: 'c1' }, { at: 290, label: 'c2' }, { at: 410, label: 'c3', pending: true }]}
      />
      <FigText x={120} y={234} size={FIG.microSize} anchor="end" fill="var(--fig-1)">
        después
      </FigText>
      <History
        y={234}
        x0={130}
        x1={450}
        commits={[{ at: 170, label: 'c1' }, { at: 290, label: 'c2' }, { at: 410, label: 'c3' }]}
      />

      {/* 3. Clone: banda lateral, no un paso después del push; es otra máquina. */}
      <FigBox x={14} y={278} w={532} h={104} fill="var(--card)" stroke="var(--fig-1)" />
      <FigText x={280} y={296} {...MICRO} weight={600} fill="var(--fig-1)">
        3 · Y para que tu colega lo use: otra máquina, con git clone
      </FigText>
      <History y={326} x0={110} x1={450} commits={[{ at: 150, label: 'c1' }, { at: 280, label: 'c2' }, { at: 410, label: 'c3' }]} />
      <FigText x={280} y={368} {...MICRO} fill="var(--muted-foreground)">
        clonar copia la historia completa — no una carpeta suelta de archivos
      </FigText>

      {/* Pull request: revisión en GitHub, independiente del clone. */}
      <FigBox x={14} y={390} w={532} h={46} fill="var(--muted)" />
      <FigText x={30} y={406} size={FIG.microSize} anchor="start" weight={600} fill="var(--fig-2)">
        Pull request (en GitHub):
      </FigText>
      <FigText x={30} y={426} size={FIG.microSize} anchor="start" fill="var(--muted-foreground)">
        «revisen mis commits empujados» → comentarios → al historial común
      </FigText>

      <FigText x={280} y={470} {...MICRO} fill="var(--muted-foreground)">
        commit guarda local · push publica · clone baja todo el historial
      </FigText>
    </FigSvg>
  )
}
