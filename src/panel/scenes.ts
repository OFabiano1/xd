import { textColumns } from '../pixel/font.ts'
import type { Scene } from '../pixel/scenes.ts'

/** Número pseudoaleatório fixo por índice: a cena não muda de desenho a cada quadro. */
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

/** Fogos com o ano no meio. `calm` = quadro parado, pra quem pediu menos movimento. */
export const fireworks =
  (label: string): Scene =>
  (d, t) => {
    for (let k = 0; k < 7; k++) {
      const period = 2.2
      const local = t + k * 0.47
      const round = Math.floor(local / period)
      const p = (local % period) / period
      const seed = round * 11 + k * 3
      const cx = d.w * (0.1 + hash(seed) * 0.8)
      const cy = d.h * (0.08 + hash(seed + 1) * 0.68)
      if (p < 0.3) {
        const y = d.h - (d.h - cy) * (p / 0.3)
        for (let i = 0; i < 4; i++) d.set(cx, y + i, 0.7 - i * 0.16)
        continue
      }
      const q = (p - 0.3) / 0.7
      const r = (7 + hash(seed + 2) * 9) * (1 - (1 - q) ** 3)
      for (let a = 0; a < 18; a++) {
        const ang = (a / 18) * Math.PI * 2
        for (let i = 0; i < 3; i++) d.set(cx + Math.cos(ang) * (r - i), cy + Math.sin(ang) * (r - i) + q * q * 5, (1 - q) * (1 - i * 0.3))
      }
    }
    const cols = textColumns(label)
    const s = cols.length * 2 + 4 <= d.w ? 2 : 1
    const x = Math.round((d.w - cols.length * s) / 2)
    const y = Math.round(d.h / 2 - 4 * s)
    for (let i = -2; i < cols.length * s + 2; i++) for (let j = -2; j < 7 * s + 2; j++) d.set(x + i, y + j, 0)
    d.text(cols, x, y, 1, s)
  }

/** Cabe na tela: fica parado no meio. Não cabe: corre como letreiro. */
export const marquee = (text: string): Scene => {
  const cols = textColumns(text)
  return (d, t) => {
    const s = cols.length <= d.w * 2 || cols.length * 2 <= d.w ? 2 : 1
    const scale = cols.length * 2 <= d.w - 4 ? 2 : cols.length <= d.w - 4 ? 1 : s
    const w = cols.length * scale
    const y = d.h / 2 - 4 * scale
    if (w <= d.w - 4) d.text(cols, (d.w - w) / 2, y, 1, scale)
    else d.text(cols, d.w * 0.6 - ((t * 34) % (w + d.w)), y, 1, scale)
  }
}
