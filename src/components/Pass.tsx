import { useEffect, useRef } from 'react'
import { barcode } from '../pixel/barcode.ts'
import { PixelText } from '../pixel/Pixels.tsx'

const code = barcode('FABI.XD')

/** Crachá pendurado. Dá pra puxar pro lado; solto, ele balança até parar. */
export default function Pass({ photo, playing }: { photo: string; playing: boolean }) {
  const el = useRef<HTMLDivElement>(null)
  const calm = useRef(!playing)
  calm.current = !playing

  useEffect(() => {
    const node = el.current!
    let angle = 0
    let speed = 0
    let pull: number | null = null
    let raf = 0
    let last = 0

    const frame = (ms: number) => {
      const dt = Math.min(0.04, (ms - last) / 1000)
      last = ms
      if (pull !== null) {
        speed = (pull - angle) * 9
        angle += (pull - angle) * 0.3
      } else if (calm.current) {
        angle = speed = 0
      } else {
        speed += (-26 * angle - 1.5 * speed) * dt
        angle += speed * dt
      }
      node.style.rotate = `${angle.toFixed(4)}rad`
      const resting = pull === null && Math.abs(angle) < 0.002 && Math.abs(speed) < 0.01
      raf = resting ? 0 : requestAnimationFrame(frame)
    }
    const wake = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const follow = (e: PointerEvent) => {
      const box = node.parentElement!.getBoundingClientRect()
      const a = Math.atan2(box.left + box.width / 2 - e.clientX, Math.max(40, e.clientY - box.top))
      pull = Math.min(1.1, Math.max(-1.1, a))
      wake()
    }
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      node.setPointerCapture(e.pointerId)
      follow(e)
    }
    const move = (e: PointerEvent) => pull !== null && follow(e)
    const drop = () => (pull = null)
    node.addEventListener('pointerdown', down)
    node.addEventListener('pointermove', move)
    node.addEventListener('pointerup', drop)
    node.addEventListener('pointercancel', drop)

    // um empurrãozinho quando ele aparece
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      seen.disconnect()
      if (calm.current) return
      speed = -1.1
      wake()
    }, { threshold: 0.4 })
    seen.observe(node)

    return () => {
      cancelAnimationFrame(raf)
      seen.disconnect()
      node.removeEventListener('pointerdown', down)
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerup', drop)
      node.removeEventListener('pointercancel', drop)
    }
  }, [])

  // repete o que a primeira tela já diz, então o leitor de tela pula
  return (
    <div className="pass" aria-hidden="true">
      <div ref={el}>
        <div className="pass-card">
          <PixelText text="fabi" className="pass-name" />
          <img src={photo} alt="" width={1080} height={630} draggable={false} />
          <p>
            dev e criador
            <br />
            axolotl br, 2020
          </p>
          <div>
            <img className="pass-head" src={`${import.meta.env.BASE_URL}assets/head.svg`} alt="" width={28} height={25} draggable={false} />
            <svg viewBox={`0 0 ${code.width} 1`} preserveAspectRatio="none">
              <path d={code.d} fill="currentColor" shapeRendering="crispEdges" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
