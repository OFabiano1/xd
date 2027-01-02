import { textColumns } from './font.ts'
import type { Sprite } from './sprites.ts'

/** Sprite vira um path só, juntando os quadrados vizinhos de cada linha. */
export function Pixels({ sprite, className }: { sprite: Sprite; className?: string }) {
  const d = sprite
    .flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`))
    .join('')
  return (
    <svg
      className={className}
      viewBox={`0 0 ${Math.max(...sprite.map((r) => r.length))} ${sprite.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d={d} fill="currentColor" />
    </svg>
  )
}

export function PixelText({ text, className }: { text: string; className?: string }) {
  const cols = textColumns(text)
  const rows = Array.from({ length: 7 }, (_, y) => cols.map((c) => ((c >> y) & 1 ? '#' : '.')).join(''))
  return <Pixels sprite={rows} className={className} />
}

/** O mesmo desenho, mas cada quadrado vira uma bolinha. */
export function Dots({ sprite, className }: { sprite: Sprite; className?: string }) {
  const d = sprite
    .flatMap((row, y) => [...row.matchAll(/#/g)].map((m) => `M${m.index! + 0.05} ${y + 0.5}a.45 .45 0 1 0 .9 0a.45 .45 0 1 0-.9 0`))
    .join('')
  return (
    <svg className={className} viewBox={`0 0 ${sprite[0].length} ${sprite.length}`} aria-hidden="true">
      <path d={d} fill="currentColor" />
    </svg>
  )
}
