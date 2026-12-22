import { useEffect, useRef } from 'react'
import { hexToRgb, renderSky } from '../lib/sky.ts'
import type { RGB } from '../lib/sky.ts'
import { useTheme } from '../hooks/useTheme.tsx'
import '../styles/sky.css'

// célula mínima de 4 px CSS; em tela grande cresce pra ficar perto de 90 mil células
const MIN_PIXEL = 4
const MAX_CELLS = 90000
const SEED = 20
// ~12 fps
const FRAME_MS = 83
const STEP = 0.01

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
    const ctx = canvas?.getContext('2d', { alpha: false })
    if (!canvas || !ctx) return
    const palette = PALETTES[theme]
    const root = document.documentElement
    let image = new ImageData(1, 1)
    let px = MIN_PIXEL

    // tamanho em px CSS inteiros: cada célula vira um quadrado igual, o que sobra a .sky corta
    const fit = () => {
      const cw = root.clientWidth
      const ch = root.clientHeight
      px = Math.max(MIN_PIXEL, Math.ceil(Math.sqrt((cw * ch) / MAX_CELLS)))
      const w = Math.max(1, Math.ceil(cw / px))
      const h = Math.max(1, Math.ceil(ch / px))
      canvas.style.width = `${w * px}px`
      canvas.style.height = `${h * px}px`
      if (w === image.width && h === image.height) return
      canvas.width = w
      canvas.height = h
      image = new ImageData(w, h)
    }
    const draw = () => {
      const zoom = px / MIN_PIXEL
      renderSky(image.data, image.width, image.height, timeRef.current, palette, SEED, zoom)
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
    // lab e sala secreta cobrem tudo e travam o html: o céu para por baixo
    const locked = () => root.classList.contains('locked')
    const start = () => {
      if (raf || motion.matches || document.hidden || locked()) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    const onVisibility = () => (document.hidden ? stop() : start())
    const onMotion = () => (motion.matches ? stop() : start())
    // várias mudanças de tamanho no mesmo quadro viram um redesenho só
    let resizeRaf = 0
    const onResize = () => {
      cancelAnimationFrame(resizeRaf)
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0
        fit()
        draw()
      })
    }
    const lockObserver = new MutationObserver(() => (locked() ? stop() : start()))

    fit()
    draw()
    start()
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    motion.addEventListener('change', onMotion)
    lockObserver.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => {
      stop()
      cancelAnimationFrame(resizeRaf)
      lockObserver.disconnect()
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
