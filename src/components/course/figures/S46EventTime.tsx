'use client'

import { FIG, FigSvg, FigText } from '../Figure'
import { INK } from './archetypes/types'

/**
 * S46 — one watermark, three windows.
 *
 * The figure used to put a grace band to the left of the watermark and judge each event by its own
 * distance to that line, so 105 was admitted and 100 was dropped although both belong to the window
 * [100, 110). In Beam and Flink the lateness of an event is measured from the END of its window:
 * the window is open while the watermark is before its end, admits late events until end + allowed
 * lateness, and is expired after that. Drawn per window, two events of one window can only get one
 * label, which is the point the worked example makes.
 *
 * The numbers are the ones in theory block S46-T1-A (test_proposal16_s46.py compares them).
 */
const WATERMARK = 110
const GRACE = 5
const EVENTS = [98, 100, 105, 112]
const WINDOWS = [
  { start: 90, end: 100, label: 'LATE', why: ['gracia agotada', 'en 105'], tint: 'var(--fig-5)' },
  { start: 100, end: 110, label: 'ALLOWED_LATE', why: ['cerrada, en gracia', 'hasta 115'], tint: 'var(--fig-4)' },
  { start: 110, end: 120, label: 'ON_TIME', why: ['abierta', 'hasta 120'], tint: 'var(--fig-2)' },
]

export function S46EventTime({ title }: { title: string }) {
  const x0 = 34
  const x1 = 526
  // event-time domain 90..120
  const sx = (t: number) => x0 + ((t - 90) / 30) * (x1 - x0)

  return (
    <FigSvg title={title} viewBox={`0 0 ${FIG.width} 252`}>
      <FigText x={20} y={22} anchor="start" weight={600}>
        El watermark se compara con el fin de cada ventana
      </FigText>
      <FigText x={20} y={44} anchor="start" size={FIG.microSize} fill="var(--muted-foreground)">
        {`Máximo visto 115, lag 5: watermark ${WATERMARK}. Gracia ${GRACE}.`}
      </FigText>

      {WINDOWS.map((w) => (
        <g key={w.label}>
          <rect
            x={sx(w.start) + 3}
            y={66}
            width={sx(w.end) - sx(w.start) - 6}
            height={88}
            rx={6}
            fill={w.tint}
            fillOpacity={INK.tintFillOpacity}
            stroke={INK.outline}
            strokeWidth={FIG.stroke}
          />
          {/* A card-coloured plate under the range: on the 0.70 tint itself the label measured
              2.6-4.1:1, under the 4.5:1 text floor, and the tint must stay at 0.70 to clear 3:1. */}
          <rect
            x={(sx(w.start) + sx(w.end)) / 2 - 38}
            y={76}
            width={76}
            height={20}
            rx={4}
            fill="var(--card)"
          />
          <FigText x={(sx(w.start) + sx(w.end)) / 2} y={86} size={FIG.microSize} mono>
            {`[${w.start}, ${w.end})`}
          </FigText>
          <FigText x={(sx(w.start) + sx(w.end)) / 2} y={194} size={FIG.microSize} weight={600}>
            {w.label}
          </FigText>
          {w.why.map((line, i) => (
            <FigText key={line} x={(sx(w.start) + sx(w.end)) / 2} y={214 + i * 17} size={FIG.microSize} fill="var(--muted-foreground)">
              {line}
            </FigText>
          ))}
        </g>
      ))}

      {EVENTS.map((t) => (
        <g key={t}>
          <circle cx={sx(t) + (t === 100 ? 18 : 0)} cy={134} r={5} fill="var(--foreground)" />
          <FigText x={sx(t) + (t === 100 ? 18 : 0)} y={116} size={FIG.microSize} mono>
            {t}
          </FigText>
        </g>
      ))}

      {/* watermark: on the boundary between the closed window and the open one */}
      <line x1={sx(WATERMARK)} y1={56} x2={sx(WATERMARK)} y2={168} stroke="var(--fig-1)" strokeWidth={FIG.strokeBold} />
      <FigText x={sx(WATERMARK) + 8} y={171} size={FIG.microSize} anchor="start" fill="var(--fig-1)" weight={600}>
        {`watermark ${WATERMARK}`}
      </FigText>
    </FigSvg>
  )
}
