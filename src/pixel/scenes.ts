import { textColumns } from './font'
import { bot, file, folderBack, folderFront, gem, type Sprite } from './sprites'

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

/** Uma cena por projeto. A chave é o `name` em src/data/projects.ts; `still` é o instante da foto parada. */
export const scenes: Record<string, { draw: Scene; still: number }> = {
  comet: { draw: comet, still: 1.1 },
  prism: { draw: prism, still: 0.4 },
  type: { draw: typing, still: 1 },
  alt: { draw: alt, still: 0.5 },
  axolotl: { draw: code, still: 2.2 },
  'f.r.i.d.a.y.': { draw: friday, still: 0.72 },
}
