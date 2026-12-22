import test from 'node:test'
import assert from 'node:assert/strict'
import { BAYER4, hexToRgb, cloudField, ditherLevel, renderSky } from '../src/lib/sky.ts'

// LCG com semente: os testes sorteiam sempre os mesmos pontos
function lcg(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const PALETTE = ['#2a004f', '#6400b4', '#c085ff', '#f5ebff'].map(hexToRgb)

// índice na paleta de cada pixel do buffer
function levels(out: Uint8ClampedArray): number[] {
  const res: number[] = []
  for (let i = 0; i < out.length; i += 4) {
    res.push(PALETTE.findIndex((c) => c[0] === out[i] && c[1] === out[i + 1] && c[2] === out[i + 2]))
  }
  return res
}

test('BAYER4 tem 16 valores distintos em [0,1)', () => {
  assert.equal(BAYER4.length, 16)
  assert.equal(new Set(BAYER4).size, 16)
  for (const v of BAYER4) assert.ok(v >= 0 && v < 1)
})

test('hexToRgb lê #8f00ff', () => {
  assert.deepEqual(hexToRgb('#8f00ff'), [143, 0, 255])
})

test('cloudField é determinístico e fica em [0,1]', () => {
  const random = lcg(1)
  for (let i = 0; i < 500; i++) {
    const x = random() * 200 - 100
    const y = random() * 200 - 100
    const t = random() * 50
    const a = cloudField(x, y, t, 7)
    assert.ok(a >= 0 && a <= 1, `fora de [0,1]: ${a}`)
    assert.equal(cloudField(x, y, t, 7), a)
  }
})

test('cloudField é contínuo', () => {
  const random = lcg(2)
  for (let i = 0; i < 200; i++) {
    const x = random() * 100
    const y = random() * 100
    const d = Math.abs(cloudField(x, y, 0, 7) - cloudField(x + 0.01, y, 0, 7))
    assert.ok(d < 0.05, `salto de ${d}`)
  }
})

test('ditherLevel respeita os limites', () => {
  for (const levels of [2, 3, 4]) {
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        assert.equal(ditherLevel(0, x, y, levels), 0)
        assert.equal(ditherLevel(1, x, y, levels), levels - 1)
      }
    }
  }
})

test('ditherLevel mistura meio a meio', () => {
  const count = [0, 0]
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) count[ditherLevel(0.5, x, y, 2)]++
  }
  assert.deepEqual(count, [8, 8])
})

test('renderSky só usa cores da paleta', () => {
  const w = 32
  const h = 24
  const out = new Uint8ClampedArray(w * h * 4)
  renderSky(out, w, h, 3, PALETTE, 7)
  for (let i = 0; i < w * h; i++) {
    const px = [out[i * 4], out[i * 4 + 1], out[i * 4 + 2]]
    assert.ok(PALETTE.some((c) => c[0] === px[0] && c[1] === px[1] && c[2] === px[2]))
    assert.equal(out[i * 4 + 3], 255)
  }
})

test('renderSky usa pelo menos 2 cores da paleta', () => {
  const out = new Uint8ClampedArray(64 * 48 * 4)
  renderSky(out, 64, 48, 0, PALETTE, 20)
  assert.ok(new Set(levels(out)).size >= 2)
})

test('mudar t muda o buffer', () => {
  const a = new Uint8ClampedArray(64 * 48 * 4)
  const b = new Uint8ClampedArray(64 * 48 * 4)
  renderSky(a, 64, 48, 0, PALETTE, 20)
  renderSky(b, 64, 48, 1, PALETTE, 20)
  assert.notDeepEqual(a, b)
})

test('a base é mais densa que o topo', () => {
  const w = 240
  const h = 160
  const out = new Uint8ClampedArray(w * h * 4)
  renderSky(out, w, h, 0, PALETTE, 20)
  const lv = levels(out)
  const mean = (y0: number, y1: number) => {
    let sum = 0
    for (let i = y0 * w; i < y1 * w; i++) sum += lv[i]
    return sum / ((y1 - y0) * w)
  }
  const band = h / 4
  assert.ok(mean(h - band, h) > mean(0, band))
})
