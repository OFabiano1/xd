import { useEffect, useRef } from 'react'

// O olho em pixel. Cada quadradinho é um grão da foto: o ponteiro empurra, a mola traz de volta.
// O loop só roda enquanto tem grão fora do lugar.

const CELL = 3
const REACH = 46
// do fundo pro brilho: roxos do Prism (--prism-purple-950 a 50)
const TONES = ['#2a004f', '#380064', '#4e008c', '#7a00db', '#a34aff', '#d7adff', '#f5ebff']
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export default function EyeBanner({ src, alt }: { src: string; alt: string }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = box.current
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!el || !cv || !ctx) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const img = new Image()
    let raf = 0
    let width = 0
    let height = 0
    let count = 0
    let entered = false
    let home = new Float32Array(0)
    let pos = new Float32Array(0)
    let vel = new Float32Array(0)
    let tones: number[][] = []
    const pointer = { x: 0, y: 0, on: false }

    const draw = () => {
      ctx.fillStyle = TONES[0]
      ctx.fillRect(0, 0, width, height)
      tones.forEach((ids, t) => {
        ctx.fillStyle = TONES[t]
        // pixel cheio: em posição quebrada a borda borra e aparece uma malha
        for (const i of ids) ctx.fillRect(Math.round(pos[i * 2]), Math.round(pos[i * 2 + 1]), CELL, CELL)
      })
    }

    const step = () => {
      let moving = false
      for (let i = 0; i < count; i++) {
        const x = i * 2
        const y = x + 1
        if (pointer.on) {
          const dx = pos[x] - pointer.x
          const dy = pos[y] - pointer.y
          const d2 = dx * dx + dy * dy
          if (d2 < REACH * REACH) {
            const d = Math.sqrt(d2) || 1
            const push = (1 - d / REACH) * 2.4
            vel[x] += (dx / d) * push
            vel[y] += (dy / d) * push
          }
        }
        const ox = home[x] - pos[x]
        const oy = home[y] - pos[y]
        vel[x] = (vel[x] + ox * 0.05) * 0.84
        vel[y] = (vel[y] + oy * 0.05) * 0.84
        if (Math.abs(ox) + Math.abs(oy) + Math.abs(vel[x]) + Math.abs(vel[y]) > 0.08) {
          pos[x] += vel[x]
          pos[y] += vel[y]
          moving = true
        } else {
          pos[x] = home[x]
          pos[y] = home[y]
          vel[x] = vel[y] = 0
        }
      }
      draw()
      raf = moving ? requestAnimationFrame(step) : 0
    }

    const wake = () => {
      if (!raf && count) raf = requestAnimationFrame(step)
    }

    const build = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (!w || !h || !img.naturalWidth || (w === width && h === height)) return
      cancelAnimationFrame(raf)
      raf = 0
      width = w
      height = h
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const cols = Math.ceil(w / CELL)
      const rows = Math.ceil(h / CELL)
      const small = document.createElement('canvas')
      small.width = cols
      small.height = rows
      const sctx = small.getContext('2d', { willReadFrequently: true })
      if (!sctx) return
      // mesmo recorte do object-fit: cover do <img> de baixo
      const scale = Math.max(cols / img.naturalWidth, rows / img.naturalHeight)
      const iw = img.naturalWidth * scale
      const ih = img.naturalHeight * scale
      sctx.imageSmoothingQuality = 'high'
      sctx.drawImage(img, (cols - iw) / 2, (rows - ih) * 0.55, iw, ih)
      const px = sctx.getImageData(0, 0, cols, rows).data

      const pts: number[] = []
      tones = TONES.map(() => [])
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const o = (r * cols + c) * 4
          const lum = (px[o] * 0.35 + px[o + 1] * 0.45 + px[o + 2] * 0.2) / 255
          const noise = (BAYER[(r % 4) * 4 + (c % 4)] / 16 - 0.5) / TONES.length
          const lift = Math.min(1, Math.max(0, (lum - 0.09) * 1.45 + noise))
          const t = Math.min(TONES.length - 1, Math.floor(lift * TONES.length))
          if (t === 0) continue // é a cor do fundo
          tones[t].push(pts.length / 2)
          pts.push(c * CELL, r * CELL)
        }
      }
      count = pts.length / 2
      home = Float32Array.from(pts)
      pos = Float32Array.from(pts)
      vel = new Float32Array(pts.length)

      if (!entered && !still.matches) {
        for (let i = 0; i < pts.length; i++) pos[i] += (Math.random() - 0.5) * 90
        wake()
      }
      entered = true
      draw()
    }

    const onMove = (e: PointerEvent) => {
      if (still.matches) return
      const r = cv.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
      pointer.on = true
      wake()
    }
    const onOut = () => {
      pointer.on = false
    }

    const ro = new ResizeObserver(build)
    img.onload = () => {
      build()
      ro.observe(el)
    }
    img.src = src
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerdown', onMove)
    el.addEventListener('pointerleave', onOut)
    el.addEventListener('pointercancel', onOut)
    return () => {
      img.onload = null
      cancelAnimationFrame(raf)
      ro.disconnect()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerdown', onMove)
      el.removeEventListener('pointerleave', onOut)
      el.removeEventListener('pointercancel', onOut)
    }
  }, [src])

  return (
    <div className="eye" ref={box}>
      <img src={src} alt={alt} width={1080} height={630} />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  )
}
