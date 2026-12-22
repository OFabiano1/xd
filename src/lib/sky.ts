// Motor do céu pontilhado: ruído de nuvem + dither ordenado Bayer 4×4.
// Puro: sem DOM, sem dependência.

export type RGB = readonly [number, number, number]

// limiares Bayer 4×4 clássicos, em [0, 1)
const BAYER_RAW = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
export const BAYER4: readonly number[] = BAYER_RAW.map((v) => (v + 0.5) / 16)

export function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// hash inteiro de (ix, iy, seed) para [0, 1)
function hash(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 2147483647)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t)
}

function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = smooth(x - ix)
  const fy = smooth(y - iy)
  const a = hash(ix, iy, seed)
  const b = hash(ix + 1, iy, seed)
  const c = hash(ix, iy + 1, seed)
  const d = hash(ix + 1, iy + 1, seed)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}

// fbm de 4 oitavas em [0, 1]; t desloca na horizontal (vento)
export function cloudField(x: number, y: number, t: number, seed: number): number {
  let sum = 0
  let amp = 0.5
  let freq = 1
  let norm = 0
  for (let o = 0; o < 4; o++) {
    sum += amp * valueNoise((x + t) * freq, y * freq, seed + o)
    norm += amp
    amp /= 2
    freq *= 2
  }
  return Math.min(1, Math.max(0, sum / norm))
}

// nível inteiro 0..levels-1, com a matriz Bayer decidindo entre dois níveis
export function ditherLevel(v: number, x: number, y: number, levels: number): number {
  const scaled = Math.min(1, Math.max(0, v)) * (levels - 1)
  const base = Math.floor(scaled)
  const frac = scaled - base
  const level = frac > BAYER4[(y & 3) * 4 + (x & 3)] ? base + 1 : base
  return Math.min(levels - 1, level)
}

const GRADIENT = 0.45
const CONTRAST = 2.4
const OFFSET = -0.03

// preenche RGBA w*h*4; gradiente vertical deixa o topo vazio e a base densa.
// zoom: quantas células de 4 px CSS cabem numa célula do buffer (nuvem mantém o tamanho na tela)
export function renderSky(
  out: Uint8ClampedArray,
  w: number,
  h: number,
  t: number,
  palette: readonly RGB[],
  seed: number,
  zoom = 1,
): void {
  // escala maior em y que em x: nuvem esticada na horizontal, em faixas
  const sx = 0.014 * zoom
  const sy = 0.05 * zoom
  const levels = palette.length
  for (let y = 0; y < h; y++) {
    const gradient = h > 1 ? (y / (h - 1)) * GRADIENT : 0
    for (let x = 0; x < w; x++) {
      // o fbm fica perto de 0.5: estica o contraste pra sobrar céu limpo no topo
      const cloud = (cloudField(x * sx, y * sy, t, seed) - 0.5) * CONTRAST + OFFSET
      const v = Math.min(1, Math.max(0, cloud + gradient))
      const [r, g, b] = palette[ditherLevel(v, x, y, levels)]
      const i = (y * w + x) * 4
      out[i] = r
      out[i + 1] = g
      out[i + 2] = b
      out[i + 3] = 255
    }
  }
}
