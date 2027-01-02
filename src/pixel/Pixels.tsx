import { useEffect, useRef, useState } from 'react'
import { textColumns } from './font.ts'
import { Dots, scenes } from './scenes.ts'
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

const SIZE = 60

/** Cena de um projeto: parada como foto de produto, anda quando `playing`. */
export function Item({ name, playing }: { name: string; playing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  // no toque não existe hover: anda quando está no meio da tela
  const [centered, setCentered] = useState(false)

  useEffect(() => {
    if (!window.matchMedia('(hover: none)').matches) return
    const seen = new IntersectionObserver(([e]) => setCentered(e.isIntersecting), { rootMargin: '-35% 0px -35% 0px' })
    seen.observe(canvas.current!)
    return () => seen.disconnect()
  }, [])

  const moving = playing || centered
  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    const scene = scenes[name]
    if (!scene) return
    const dots = new Dots(SIZE, SIZE)
    const image = ctx.createImageData(SIZE, SIZE)
    // só o alfa muda; a cor vem do css com mask
    const paint = (t: number) => {
      dots.clear()
      scene.draw(dots, t)
      dots.data.forEach((v, i) => {
        image.data[i * 4 + 3] = v * 255
      })
      ctx.putImageData(image, 0, 0)
    }
    paint(scene.still)
    if (!moving || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let start = 0
    let last = 0
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame)
      start ||= ms
      if (ms - last < 45) return
      last = ms
      paint(scene.still + (ms - start) / 1000)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [name, moving])

  return <canvas ref={canvas} className="item-art" width={SIZE} height={SIZE} aria-hidden="true" />
}
