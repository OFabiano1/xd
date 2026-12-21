import test from 'node:test'
import assert from 'node:assert/strict'
import { BAYER4, hexToRgb, cloudField, ditherLevel, renderSky } from '../src/lib/sky.ts'

test('BAYER4 tem 16 valores distintos em [0,1)', () => {
  assert.equal(BAYER4.length, 16)
  assert.equal(new Set(BAYER4).size, 16)
  for (const v of BAYER4) assert.ok(v >= 0 && v < 1)
})

test('hexToRgb lê #8f00ff', () => {
  assert.deepEqual(hexToRgb('#8f00ff'), [143, 0, 255])
})

test('cloudField é determinístico e fica em [0,1]', () => {
  for (let i = 0; i < 500; i++) {
    const x = Math.random() * 200 - 100
    const y = Math.random() * 200 - 100
    const t = Math.random() * 50
    const a = cloudField(x, y, t, 7)
    assert.ok(a >= 0 && a <= 1, `fora de [0,1]: ${a}`)
    assert.equal(cloudField(x, y, t, 7), a)
  }
})

test('cloudField é contínuo', () => {
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * 100
    const y = Math.random() * 100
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
  const palette = ['#2a004f', '#6400b4', '#c085ff', '#f5ebff'].map(hexToRgb)
  const out = new Uint8ClampedArray(w * h * 4)
  renderSky(out, w, h, 3, palette, 7)
  for (let i = 0; i < w * h; i++) {
    const px = [out[i * 4], out[i * 4 + 1], out[i * 4 + 2]]
    assert.ok(palette.some((c) => c[0] === px[0] && c[1] === px[1] && c[2] === px[2]))
    assert.equal(out[i * 4 + 3], 255)
  }
})
