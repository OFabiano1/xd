import { textColumns } from './font'
import { bot, file, folderBack, folderFront, gem, head, type Sprite } from './sprites'

/** Tela de pontos: cada célula vai de 0 (apagada) a 1 (acesa). */
export class Dots {
  readonly data: Float32Array
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.data = new Float32Array(w * h)
  }

  clear() {
    this.data.fill(0)
  }

  set(x: number, y: number, v: number) {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = v
  }

  sprite(s: Sprite, x0: number, y0: number, gain = 1, scale = 1) {
    x0 = Math.round(x0)
    y0 = Math.round(y0)
    for (let y = 0; y < s.length * scale; y++) {
      const row = s[(y / scale) | 0]
      for (let x = 0; x < row.length * scale; x++) {
        const c = row[(x / scale) | 0]
        if (c === '.') continue
        this.set(x0 + x, y0 + y, c === '#' ? gain : c === '+' ? 0.42 * gain : c === '-' ? 0.2 * gain : 0)
      }
    }
  }

  text(cols: number[], x0: number, y0: number, v = 1, scale = 1) {
    x0 = Math.round(x0)
    y0 = Math.round(y0)
    for (let i = 0; i < cols.length * scale; i++) {
      const x = x0 + i
      if (x < 0 || x >= this.w) continue
      for (let y = 0; y < 8 * scale; y++) {
        if ((cols[(i / scale) | 0] >> ((y / scale) | 0)) & 1) this.set(x, y0 + y, v)
      }
    }
  }
}

/** t em segundos desde que a cena entrou. */
export type Scene = (d: Dots, t: number) => void

/** Número pseudoaleatório fixo por índice: a cena não muda de desenho a cada quadro. */
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

const stars = (d: Dots, t: number, n: number) => {
  for (let i = 0; i < n; i++) {
    const tw = 0.5 + 0.5 * Math.sin(t * (0.8 + hash(i + 9) * 1.6) + i)
    d.set(hash(i) * d.w, hash(i + 50) * d.h, 0.12 + 0.3 * tw)
  }
}

const comet: Scene = (d, t) => {
  stars(d, t, 34)
  const span = d.w + 60
  for (let k = 0; k < 2; k++) {
    const p = ((t + k * 1.9) % 3.8) / 2.6
    if (p > 1) continue
    const hx = d.w + 8 - p * span
    const hy = d.h * (0.3 + k * 0.22) + p * span * 0.5
    for (let i = 46; i > 0; i--) {
      const wide = Math.max(0, 2.6 - i / 14)
      for (let o = -wide; o <= wide; o++) {
        if (hash(i * 3 + o + Math.floor(t * 14)) < i / 52) continue
        d.set(hx + i, hy - i * 0.5 + o, 0.85 * (1 - i / 48))
      }
    }
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y < 17) d.set(hx + x, hy + y, 1)
  }
}

const prism: Scene = (d, t) => {
  const bw = 7
  const x0 = Math.round(d.w / 2 - bw * 3)
  const y0 = Math.round(d.h / 2 - 21)
  for (let b = 0; b < 6; b++) {
    const v = 0.1 + 0.24 * (0.5 + 0.5 * Math.sin(t * 2.2 - b * 0.9))
    for (let x = 0; x < bw; x++)
      for (let y = 0; y < 42; y++) {
        const gx = b * bw + x
        // canto arredondado do ícone
        const cx = Math.min(gx, 41 - gx)
        const cy = Math.min(y, 41 - y)
        // recorte em volta da pedra, pra ela não sumir nas faixas
        const near = Math.abs(gx - 20.5) / 13 + Math.abs(y - 21) / 18 < 1
        if (cx + cy > 3 && !near) d.set(x0 + gx, y0 + y, v)
      }
  }
  d.sprite(gem, d.w / 2 - 10.5, d.h / 2 - 15.5)
}

const typing: Scene = (d, t) => {
  const word = 'type'
  const n = Math.min(word.length, Math.floor(((t * 5) % 22) + 0.4))
  const all = textColumns(word).length * 2
  const cols = n ? textColumns(word.slice(0, n)) : []
  const x = (d.w - all - 5) / 2
  const y = d.h / 2 - 8
  d.text(cols, x, y, 1, 2)
  const cx = x + cols.length * 2 + (n ? 3 : 0)
  if (n < word.length || t % 1 < 0.55) for (let i = -2; i < 17; i++) for (let k = 0; k < 2; k++) d.set(cx + k, y + i, 0.6)
}

const alt: Scene = (d, t) => {
  const x = Math.round(d.w / 2 - 11.5)
  const y = Math.round(d.h / 2 - 2)
  d.sprite(bot, x, y)
  const blink = t % 3.1 > 2.95
  for (const ex of [6, 14]) for (let i = 0; i < 3; i++) for (let j = blink ? 2 : 0; j < (blink ? 3 : 4); j++) d.set(x + ex + i, y + 8 + j, 1)
  // balão com os três pontinhos de quem tá digitando
  const bx = x + 8
  const by = y - 19
  for (let i = 0; i < 25; i++) for (let j = 0; j < 11; j++) if (Math.min(i, 24 - i) + Math.min(j, 10 - j) > 1) d.set(bx + i, by + j, 0.42)
  d.set(bx + 4, by + 11, 0.42)
  d.set(bx + 5, by + 11, 0.42)
  d.set(bx + 4, by + 12, 0.42)
  for (let i = 0; i < 3; i++) {
    const up = Math.max(0, Math.sin(t * 6 - i * 0.9)) * 2
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) d.set(bx + 5 + i * 6 + a, by + 4 + b - Math.round(up), 1)
  }
}

const languages = [
  'print("axolotl")',
  'puts "axolotl"',
  'echo "axolotl"',
  'println("axolotl")',
  'console.log("axolotl")',
  'IO.puts("axolotl")',
  'Console.WriteLine("axolotl");',
  'printf("axolotl");',
].map(textColumns)

const code: Scene = (d, t) => {
  const rows = Math.max(3, Math.floor((d.h * 0.62) / 12))
  const y0 = Math.round((d.h - rows * 12) / 2)
  for (let i = 0; i < rows; i++) {
    const cols = languages[i % languages.length]
    const loop = cols.length + 26
    const off = (t * (9 + (i % 3) * 5) + i * 31) % loop
    for (let x = -off; x < d.w; x += loop) d.text(cols, x, y0 + i * 12, i % 3 === 1 ? 1 : 0.42)
  }
}

const friday: Scene = (d, t) => {
  const x = Math.round(d.w / 2 - 16.5)
  const y = Math.round(d.h / 2 + 4)
  d.sprite(folderBack, x, y - 3)
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.55 + i / 3) % 1
    d.sprite(file, x + 4 + i * 8, y - 42 + p * p * 46, Math.min(1, p * 5))
  }
  for (let fy = 1; fy < 15; fy++) for (let fx = 0; fx < 33; fx++) d.set(x + fx, y + fy, 0)
  d.sprite(folderFront, x, y + 1, 1)
}

const logo: Scene = (d, t) => {
  const s = d.w >= 60 && d.h >= 52 ? 2 : 1
  const x = Math.round((d.w - 27 * s) / 2)
  const y = Math.round((d.h - 21 * s) / 2)
  d.sprite(head, x, y, 1, s)
  const shut = t % 3.4 > 3.25
  for (const ex of [8, 16])
    for (let i = 0; i < 3 * s; i++)
      for (let j = shut ? 2 * s : 0; j < (shut ? 3 * s : 5 * s); j++) {
        const corner = (i === 0 || i === 3 * s - 1) && (j === 0 || j === 5 * s - 1)
        if (!corner) d.set(x + ex * s + i, y + 12 * s + j, 0)
      }
}

const equalizer: Scene = (d, t) => {
  const n = Math.floor((d.w - 8) / 4)
  const x0 = Math.round((d.w - n * 4 + 1) / 2)
  const base = Math.round(d.h / 2 + 15)
  for (let i = 0; i < n; i++) {
    const v = Math.abs(Math.sin(t * 2.3 + i * 0.7) * Math.sin(t * 3.7 + i * 1.3) + 0.4 * Math.sin(t * 5.1 + i * 2.1))
    const hgt = Math.round(2 + v * 24)
    for (let y = 0; y < hgt; y += 1) for (let x = 0; x < 3; x++) d.set(x0 + i * 4 + x, base - y, y > hgt - 3 ? 1 : 0.45)
  }
}

/** Fogos com o ano no meio. `calm` = quadro parado, pra quem pediu menos movimento. */
const fireworks =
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

/** Foto em pontos. Carrega só quando alguém chama. */
const photo = (src: string): Scene => {
  let img: HTMLImageElement | null = null
  let cache: { w: number; h: number; lum: Float32Array } | null = null
  return (d, t) => {
    if (!img) {
      img = new Image()
      img.src = src
    }
    if (!img.complete || !img.naturalWidth) return
    if (!cache || cache.w !== d.w || cache.h !== d.h) {
      const c = document.createElement('canvas')
      c.width = d.w
      c.height = d.h
      const g = c.getContext('2d', { willReadFrequently: true })
      if (!g) return
      // enquadra no olho, que fica à direita da foto
      const k = Math.max(d.w / img.naturalWidth, d.h / img.naturalHeight) * 1.05
      const w = img.naturalWidth * k
      const h = img.naturalHeight * k
      const x = Math.min(0, Math.max(d.w - w, d.w * 0.5 - w * 0.7))
      g.imageSmoothingQuality = 'high'
      g.drawImage(img, x, (d.h - h) / 2, w, h)
      const px = g.getImageData(0, 0, d.w, d.h).data
      const lum = new Float32Array(d.w * d.h)
      for (let i = 0; i < lum.length; i++) lum[i] = (px[i * 4] * 0.5 + px[i * 4 + 1] * 0.4 + px[i * 4 + 2] * 0.1) / 255
      const sorted = Float32Array.from(lum).sort()
      const lo = sorted[Math.floor(lum.length * 0.1)]
      const hi = sorted[Math.floor(lum.length * 0.985)]
      for (let i = 0; i < lum.length; i++) lum[i] = Math.min(1, Math.max(0, (lum[i] - lo) / (hi - lo))) ** 1.25
      cache = { w: d.w, h: d.h, lum }
    }
    const f = Math.floor(t * 9)
    for (let i = 0; i < cache.lum.length; i++) {
      const v = cache.lum[i]
      d.data[i] = v < 0.06 ? 0 : v * (0.82 + 0.18 * hash(i + f * 7))
    }
  }
}

export const year = new Date().getFullYear()

export const scenes = {
  comet,
  prism,
  type: typing,
  alt,
  axolotl: code,
  'f.r.i.d.a.y.': friday,
  'axolotl br': logo,
  ouvindo: equalizer,
  fogos: fireworks(String(year)),
  olho: photo(`${import.meta.env.BASE_URL}assets/olho.webp`),
} satisfies Record<string, Scene>

export type SceneName = keyof typeof scenes
