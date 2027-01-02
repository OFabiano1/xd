import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { panel, type Mood } from './engine.ts'
import { textColumns } from './font.ts'
import { icons, type Sprite } from './sprites.ts'

const captions: Record<Mood, string> = {
  dormindo: 'dormindo. cutuca que acorda.',
  acordado: 'acordado e de olho em você.',
  xD: 'xD',
  comendo: 'nham.',
}

export default function Panel() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const mood = useSyncExternalStore(panel.subscribe, panel.getMood)
  // só fala com o leitor de tela quando foi a pessoa que mexeu
  const [said, setSaid] = useState('')

  useEffect(() => {
    const off = panel.mount(canvas.current!)
    const d = new Date()
    if (d.getMonth() === 0 && d.getDate() <= 7) panel.show('fogos', 6.5)
    return off
  }, [])

  const act = (fn: () => void) => () => {
    fn()
    setSaid(captions[panel.mood])
  }

  return (
    <aside className="panel" aria-label="painel com o axolote">
      <canvas
        ref={canvas}
        role="img"
        aria-label="painel de led com um axolote em pixel. ele dorme, acorda, come e dá risada."
      />
      <div className="panel-bar">
        <p className="panel-mood">{captions[mood]}</p>
        <div className="panel-ctl">
          <button onClick={act(() => panel.poke())}>cutucar</button>
          <button onClick={act(() => panel.feed())}>dar comida</button>
        </div>
        <span className="sr-only" role="status">{said}</span>
      </div>
    </aside>
  )
}

/** Sprite vira um path de quadradinhos redondos, na mesma linguagem do painel. */
const dotsPath = (cells: [number, number][]) =>
  cells.map(([x, y]) => `M${x + 0.05} ${y + 0.5}a.45 .45 0 1 0 .9 0a.45 .45 0 1 0-.9 0`).join('')

const spriteCells = (s: Sprite) => s.flatMap((r, y) => [...r].flatMap((c, x): [number, number][] => (c === '#' ? [[x, y]] : [])))

export function DotIcon({ name }: { name: string }) {
  const s = icons[name]
  if (!s) return null
  return (
    <svg className="dot-icon" viewBox="0 0 12 12" aria-hidden="true">
      <path d={dotsPath(spriteCells(s))} fill="currentColor" />
    </svg>
  )
}

export function DotText({ text }: { text: string }) {
  const cols = textColumns(text)
  const cells = cols.flatMap((c, x) => Array.from({ length: 8 }, (_, y) => y).flatMap((y): [number, number][] => ((c >> y) & 1 ? [[x, y]] : [])))
  return (
    <svg className="dot-text" viewBox={`0 0 ${cols.length} 7`} aria-hidden="true">
      <path d={dotsPath(cells)} fill="currentColor" />
    </svg>
  )
}
