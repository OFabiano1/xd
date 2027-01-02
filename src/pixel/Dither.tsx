import { useEffect, useRef } from 'react'

// Matriz de Bayer 8x8: decide qual ponto vira a cor seguinte.
const BAYER = Array.from({ length: 64 }, (_, i) => {
  let x = i % 8
  let y = i >> 3
  let v = 0
  for (let b = 0; b < 3; b++) {
    v = v * 4 + (((x & 1) ^ (y & 1)) * 2 + (y & 1))
    x >>= 1
    y >>= 1
  }
  return (v + 0.5) / 64
})

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const CELL = 8

/** Faixa que dissolve a página no rodapé, passando pelos roxos do Prism em degraus. */
export function Horizon({ theme }: { theme: 'dark' | 'light' }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')!
    const ramp = (theme === 'dark'
      ? ['#000000', '#2a004f', '#6400b4', '#8f00ff', '#c085ff', '#ebebf5']
      : ['#ffffff', '#d7adff', '#a34aff', '#7a00db', '#2a004f', '#000000']
    ).map(rgb)
    let t = 2
    const paint = () => {
      const w = Math.ceil(el.clientWidth / CELL)
      const h = Math.ceil(el.clientHeight / CELL)
      if (!w || !h) return
      if (el.width !== w || el.height !== h) {
        el.width = w
        el.height = h
      }
      const img = ctx.createImageData(w, h)
      for (let x = 0; x < w; x++) {
        const step = Math.floor(x / 9) * 9 // colunas de 9 células sobem juntas
        const u = step / Math.max(w, 90)
        const hill = 0.2 * Math.sin(u * 5.2 + t * 0.35) + 0.1 * Math.sin(u * 11 - t * 0.5)
        for (let y = 0; y < h; y++) {
          const end = Math.min(y / 4, (h - 1 - y) / 4, 1) // as bordas fecham na cor exata
          const v = Math.min(1, Math.max(0, y / (h - 1) + hill * end)) * (ramp.length - 1)
          const i = Math.min(ramp.length - 2, Math.floor(v))
          const c = ramp[v - i > BAYER[(y % 8) * 8 + (x % 8)] ? i + 1 : i]
          const o = (y * w + x) * 4
          img.data[o] = c[0]
          img.data[o + 1] = c[1]
          img.data[o + 2] = c[2]
          img.data[o + 3] = 255
        }
      }
      ctx.putImageData(img, 0, 0)
    }
    const size = new ResizeObserver(paint)
    size.observe(el)
    let timer = 0
    const seen = new IntersectionObserver(([e]) => {
      window.clearInterval(timer)
      if (e.isIntersecting && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        timer = window.setInterval(() => {
          t += 0.1
          paint()
        }, 100)
    })
    seen.observe(el)
    return () => {
      window.clearInterval(timer)
      size.disconnect()
      seen.disconnect()
    }
  }, [theme])
  return <canvas ref={canvas} className="horizon" aria-hidden="true" />
}

/** A foto do olho em preto e branco, só com ponto aceso e apagado. */
export function Eye({ theme }: { theme: 'dark' | 'light' }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current!.getContext('2d', { willReadFrequently: true })!
    const { width: w, height: h } = ctx.canvas
    const img = new Image()
    img.onload = () => {
      const k = Math.max(w / img.naturalWidth, h / img.naturalHeight)
      const iw = img.naturalWidth * k
      ctx.imageSmoothingQuality = 'high'
      // enquadra no olho, que fica à direita da foto
      ctx.drawImage(img, Math.max(w - iw, w * 0.5 - iw * 0.68), (h - img.naturalHeight * k) / 2, iw, img.naturalHeight * k)
      const data = ctx.getImageData(0, 0, w, h)
      const lum = Float32Array.from({ length: w * h }, (_, i) => data.data[i * 4] * 0.5 + data.data[i * 4 + 1] * 0.4 + data.data[i * 4 + 2] * 0.1)
      const order = Float32Array.from(lum).sort()
      const lo = order[Math.floor(order.length * 0.12)]
      const hi = order[Math.floor(order.length * 0.97)]
      lum.forEach((v, i) => {
        const on = ((v - lo) / (hi - lo)) ** 1.15 > BAYER[(Math.floor(i / w) % 8) * 8 + ((i % w) % 8)]
        data.data.set([0, 0, 0, on ? 255 : 0], i * 4)
      })
      ctx.putImageData(data, 0, 0)
    }
    img.src = `${import.meta.env.BASE_URL}assets/olho.webp`
    return () => void (img.onload = null)
  }, [theme])
  return <canvas ref={canvas} className="eye" width={128} height={152} role="img" aria-label="close do olho do fabi, em pontos" />
}
