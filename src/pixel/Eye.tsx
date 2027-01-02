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
