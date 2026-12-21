import { useEffect, useRef } from 'react'
import { hexToRgb, renderSky } from '../lib/sky.ts'
import type { RGB } from '../lib/sky.ts'
import { useTheme } from '../hooks/useTheme.tsx'
import '../styles/sky.css'

// 1 pixel do buffer = 4 px CSS
const PIXEL = 4
const SEED = 20
// ~12 fps
const FRAME_MS = 83
const STEP = 0.02

// índice 0 é o fundo, o último é a nuvem mais densa
const PALETTES: Record<'light' | 'dark', readonly RGB[]> = {
  light: ['#ffffff', '#f5ebff', '#d7adff', '#a34aff'].map(hexToRgb),
  dark: ['#2a004f', '#380064', '#4e008c', '#7a00db'].map(hexToRgb),
}

export default function SkyScene() {
  const { theme } = useTheme()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // o tempo sobrevive à troca de tema
  const timeRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const palette = PALETTES[theme]
    let image = new ImageData(1, 1)

    const fit = () => {
      const w = Math.max(1, Math.ceil(window.innerWidth / PIXEL))
      const h = Math.max(1, Math.ceil(window.innerHeight / PIXEL))
      if (w === image.width && h === image.height) return
      canvas.width = w
      canvas.height = h
      image = new ImageData(w, h)
    }
    const draw = () => {
      renderSky(image.data, image.width, image.height, timeRef.current, palette, SEED)
      ctx.putImageData(image, 0, 0)
    }

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let last = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (now - last < FRAME_MS) return
      last = now
      timeRef.current += STEP
      draw()
    }
    const start = () => {
      if (raf || motion.matches || document.hidden) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    const onVisibility = () => (document.hidden ? stop() : start())
    const onMotion = () => (motion.matches ? stop() : start())
    const onResize = () => {
      fit()
      draw()
    }

    fit()
    draw()
    start()
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    motion.addEventListener('change', onMotion)
    return () => {
      stop()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      motion.removeEventListener('change', onMotion)
    }
  }, [theme])

  return (
    <div className="sky" aria-hidden="true">
      <canvas ref={canvasRef} />
      <img className="sky-chibi" src={`${import.meta.env.BASE_URL}assets/chibi.png`} alt="" />
    </div>
  )
}
