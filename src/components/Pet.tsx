import { useRef, useState } from 'react'
import { Pixels } from '../pixel/Pixels.tsx'
import { axolotl } from '../pixel/sprites.ts'
import { play } from '../lib/sounds.ts'

type Bubble = { id: number; x: number; drift: number; size: number; time: number }

/** A logo viva: cutucou, ela amassa e solta bolha. */
export default function Pet() {
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const next = useRef(0)

  const poke = () => {
    play('blip')
    const more = Array.from({ length: 4 }, () => ({
      id: next.current++,
      x: 10 + Math.random() * 80,
      drift: Math.random() * 28 - 14,
      size: Math.random() < 0.4 ? 8 : 4, // 1 ou 2 pixels da logo
      time: 0.9 + Math.random() * 0.8,
    }))
    setBubbles((now) => [...now.slice(-20), ...more])
  }

  return (
    <button className="pet" onClick={poke} aria-label="cutucar o axolote">
      <Pixels sprite={axolotl} />
      {bubbles.map((b) => (
        <i
          key={b.id}
          style={{ left: `${b.x}%`, width: b.size, height: b.size, animationDuration: `${b.time}s`, '--drift': `${b.drift}px` } as React.CSSProperties}
          onAnimationEnd={() => setBubbles((now) => now.filter((o) => o.id !== b.id))}
        />
      ))}
    </button>
  )
}
