import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { panel, type Mood } from './engine.ts'

// na ordem em que costuma acontecer
const moods: Mood[] = ['dormindo', 'acordado', 'comendo', 'xD']
const captions: Record<Mood, string> = {
  dormindo: 'dormindo. cutuca que acorda.',
  acordado: 'acordado e de olho em você.',
  comendo: 'nham.',
  xD: 'xD',
}

export default function Panel({ playing }: { playing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const mood = useSyncExternalStore(panel.subscribe, panel.getMood)
  // só fala com o leitor de tela quando foi a pessoa que mexeu
  const [said, setSaid] = useState('')

  useEffect(() => {
    const off = panel.mount(canvas.current!)
    const d = new Date()
    // o relógio do painel só anda com ele na tela, então os fogos esperam alguém chegar
    if (d.getMonth() === 0 && d.getDate() <= 7) panel.show('fogos', 6.5)
    return off
  }, [])

  useEffect(() => panel.pause(!playing), [playing])

  const act = (fn: () => void) => () => {
    fn()
    setSaid(captions[panel.mood])
  }

  return (
    <div className="panel">
      <canvas
        ref={canvas}
        role="img"
        aria-label="painel de led com um axolote em pixel. ele dorme, acorda, come e dá risada."
      />
      <div className="panel-bar">
        <p className="moods">
          {moods.map((m) => (m === mood ? <span key={m}>{captions[m]}</span> : <i key={m} />))}
        </p>
        <div className="panel-ctl">
          <button onClick={act(() => panel.poke())}>cutucar</button>
          <button onClick={act(() => panel.feed())}>dar comida</button>
        </div>
        <span className="sr-only" role="status">{said}</span>
      </div>
    </div>
  )
}
