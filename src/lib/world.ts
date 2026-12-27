// O joguinho da abertura: céu feito do olho, chão, um bloco por projeto e o boneco andando.
// Tudo em pixel lógico (W x H); quem estica é o CSS.

export const W = 160
export const H = 100

const SKY = 84
const GAP = 62
const FIRST = 112
const BLOCK_Y = 26
const BLOCK = 16
const HERO_W = 24
const HERO_H = 33
const START = 30
const SPEED = 62 // px por segundo
const JUMP = 118
const GRAVITY = 420

// do fundo pro brilho: roxos do Prism (--prism-purple-950 a 50)
const TONES = ['#2a004f', '#380064', '#4e008c', '#6400b4', '#8f00ff', '#c085ff', '#f5ebff']
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

// ABGR, que é a ordem do Uint32Array em cima do ImageData
const abgr = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0
}
const INK = TONES.map(abgr)

export interface WorldInput {
  left: boolean
  right: boolean
  duck: boolean
}

interface Options {
  canvas: HTMLCanvasElement
  sky: HTMLImageElement
  hero: HTMLImageElement
  icons: string[][]
  calm: boolean
  onNear: (index: number | null) => void
  onBump: () => void
}

function load(img: HTMLImageElement) {
  return img.complete && img.naturalWidth
    ? Promise.resolve()
    : new Promise<void>((ok, no) => {
        img.addEventListener('load', () => ok(), { once: true })
        img.addEventListener('error', no, { once: true })
      })
}

function buildSky(img: HTMLImageElement) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = SKY
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  const s = Math.max(W / img.naturalWidth, SKY / img.naturalHeight)
  const w = img.naturalWidth * s
  const h = img.naturalHeight * s
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, (W - w) / 2, (SKY - h) * 0.5, w, h)
  const px = ctx.getImageData(0, 0, W, SKY).data
  const pts: number[] = []
  const ink: number[] = []
  for (let y = 0; y < SKY; y++) {
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4
      const lum = (px[o] * 0.35 + px[o + 1] * 0.45 + px[o + 2] * 0.2) / 255
      const noise = (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) / TONES.length
      const v = Math.min(1, Math.max(0, (lum - 0.09) * 1.3 + noise))
      const t = Math.min(TONES.length - 1, Math.floor(v * TONES.length))
      if (!t) continue // é a cor do fundo
      pts.push(x, y)
      ink.push(INK[t])
    }
  }
  return { home: Float32Array.from(pts), ink: Uint32Array.from(ink) }
}

/** O boneco com contorno claro, pra não sumir no escuro. */
function buildHero(img: HTMLImageElement) {
  const c = document.createElement('canvas')
  c.width = HERO_W + 2
  c.height = HERO_H + 1
  const ctx = c.getContext('2d')!
  for (const [x, y] of [[0, 1], [2, 1], [1, 0]]) ctx.drawImage(img, x, y)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#ebd6ff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(img, 1, 1)
  return c
}

export function createWorld({ canvas, sky, hero, icons, calm, onNear, onBump }: Options) {
  const ctx = canvas.getContext('2d')
  const input: WorldInput = { left: false, right: false, duck: false }
  const pointer = { x: 0, y: 0, on: false }
  const blocks = icons.map((_, i) => FIRST + i * GAP)
  const end = blocks[blocks.length - 1] + 70

  let raf = 0
  let last = 0
  let time = 0
  let dead = false
  let ready = false
  let running = false
  let x = calm ? START : -HERO_W
  let y = 0
  let vy = 0
  let facing = 1
  let walking = 0
  let goal: number | null = START
  let cam = 0
  let near: number | null = null
  const bump = icons.map(() => 0)

  let home = new Float32Array(0)
  let pos = new Float32Array(0)
  let vel = new Float32Array(0)
  let ink = new Uint32Array(0)
  let settled = false
  let sprite: HTMLCanvasElement
  const frame = ctx?.createImageData(W, H)
  const buf = frame && new Uint32Array(frame.data.buffer)

  const drawSky = () => {
    if (!buf || !ctx || !frame) return
    if (pointer.on) settled = false
    if (!settled) {
      let moving = false
      for (let i = 0; i < pos.length; i += 2) {
        if (pointer.on) {
          const dx = pos[i] - pointer.x
          const dy = pos[i + 1] - pointer.y
          const d = Math.hypot(dx, dy) || 1
          if (d < 20) {
            const push = (1 - d / 20) * 1.1
            vel[i] += (dx / d) * push
            vel[i + 1] += (dy / d) * push
          }
        }
        for (let k = i; k < i + 2; k++) {
          const off = home[k] - pos[k]
          vel[k] = (vel[k] + off * 0.05) * 0.84
          if (Math.abs(off) + Math.abs(vel[k]) > 0.05) {
            pos[k] += vel[k]
            moving = true
          } else {
            pos[k] = home[k]
            vel[k] = 0
          }
        }
      }
      settled = !moving
    }
    buf.fill(INK[0])
    for (let i = 0, n = 0; i < pos.length; i += 2, n++) {
      const px = Math.round(pos[i])
      const py = Math.round(pos[i + 1])
      if (px >= 0 && px < W && py >= 0 && py < SKY) buf[py * W + px] = ink[n]
    }
    ctx.putImageData(frame, 0, 0)
  }

  const draw = () => {
    if (!ctx) return
    drawSky()
    const c = Math.round(cam)

    // chão
    ctx.fillStyle = '#15151c'
    ctx.fillRect(0, SKY, W, H - SKY)
    ctx.fillStyle = TONES[4]
    ctx.fillRect(0, SKY, W, 1)
    for (let gx = c - (c % 8) - 8; gx < c + W + 8; gx += 8) {
      const r = Math.abs(Math.sin(gx * 12.9898) * 43758.5453) % 1
      ctx.fillStyle = r > 0.5 ? TONES[2] : '#292933'
      ctx.fillRect(gx - c + Math.floor(r * 6), SKY + 3 + Math.floor(r * 10), r > 0.7 ? 3 : 2, 1)
      if (r > 0.82) {
        ctx.fillStyle = TONES[4]
        ctx.fillRect(gx - c, SKY - 2, 1, 2)
        ctx.fillRect(gx - c + 2, SKY - 3, 1, 3)
      }
    }

    // blocos
    blocks.forEach((bx, i) => {
      const sx = bx - c
      if (sx < -BLOCK || sx > W) return
      const lit = near === i
      const float = calm ? 0 : Math.round(Math.sin(time * 2 + i) * 1)
      const by = BLOCK_Y + float - Math.round(Math.sin(bump[i] * Math.PI) * 5)
      ctx.fillStyle = '#09090d'
      ctx.fillRect(sx - 1, by - 1, BLOCK + 2, BLOCK + 2)
      ctx.fillStyle = lit ? '#f5ebff' : TONES[4]
      ctx.fillRect(sx, by, BLOCK, BLOCK)
      ctx.fillStyle = lit ? TONES[5] : TONES[3]
      ctx.fillRect(sx, by + BLOCK - 2, BLOCK, 2)
      ctx.fillStyle = lit ? TONES[3] : '#ffffff'
      icons[i].forEach((row, r) => {
        for (let k = 0; k < row.length; k++) if (row[k] === '#') ctx.fillRect(sx + 3 + k, by + 2 + r, 1, 1)
      })
    })

    // boneco
    const hx = Math.round(x) - c - 1
    const crouch = input.duck && y === 0 ? 3 : 0
    const step = walking ? Math.floor(walking * 9) % 2 : -1
    const hop = y !== 0 || step < 0 ? 0 : step
    const top = SKY - HERO_H - 1 + Math.round(y) + crouch
    ctx.save()
    if (facing < 0) {
      ctx.translate(hx * 2 + HERO_W + 2, 0)
      ctx.scale(-1, 1)
    }
    const legs = 28 // linha onde a perna começa no sprite com contorno
    ctx.drawImage(sprite, 0, 0, 26, legs, hx, top - hop, 26, legs)
    const legH = HERO_H + 1 - legs - crouch
    const lift = (side: number) => (y !== 0 ? side : step === side ? 2 : 0)
    ctx.drawImage(sprite, 0, legs + crouch, 13, legH - lift(0), hx, top + legs - hop, 13, legH - lift(0) + hop)
    ctx.drawImage(sprite, 13, legs + crouch, 13, legH - lift(1), hx + 13, top + legs - hop, 13, legH - lift(1) + hop)
    // pisca de vez em quando
    if (!calm && time % 3.4 < 0.12) {
      ctx.fillStyle = '#5b4a45'
      ctx.fillRect(hx + 10, top + 12 - hop, 4, 4)
      ctx.fillRect(hx + 18, top + 12 - hop, 4, 4)
    }
    ctx.restore()
  }

  const update = (dt: number) => {
    time += dt
    let dir = (input.right ? 1 : 0) - (input.left ? 1 : 0)
    if (dir) goal = null
    else if (goal !== null) {
      if (Math.abs(goal - x) < 1.5) {
        x = goal
        goal = null
      } else dir = Math.sign(goal - x)
    }
    if (input.duck && y === 0) dir = 0
    if (dir) {
      facing = dir
      walking += dt
      x += dir * SPEED * dt
      if (goal === null) x = Math.min(end - HERO_W, Math.max(4, x))
    } else walking = 0

    if (vy || y) {
      vy += GRAVITY * dt
      y += vy * dt
      // cabeça no bloco
      const i = blocks.findIndex((b) => x + HERO_W - 5 > b && x + 5 < b + BLOCK)
      const roof = BLOCK_Y + BLOCK + 1 - (SKY - HERO_H)
      if (i >= 0 && vy < 0 && y < roof) {
        y = roof
        vy = 40
        bump[i] = 1
        onBump()
      }
      if (y >= 0) y = vy = 0
    }
    for (let i = 0; i < bump.length; i++) bump[i] = Math.max(0, bump[i] - dt * 5)

    const mid = x + HERO_W / 2
    const found = blocks.findIndex((b) => Math.abs(b + BLOCK / 2 - mid) < 22)
    const next = found < 0 ? null : found
    if (next !== near) onNear((near = next))

    const want = Math.min(end - W, Math.max(0, mid - W * 0.42))
    cam += (want - cam) * Math.min(1, dt * 6)
  }

  const loop = (now: number) => {
    raf = 0
    if (dead || !running || !ready) return
    update(Math.min(0.04, last ? (now - last) / 1000 : 0.016))
    last = now
    draw()
    raf = requestAnimationFrame(loop)
  }
  const kick = () => {
    if (!raf && running && ready && !dead) raf = requestAnimationFrame(loop)
  }

  void Promise.all([load(sky), load(hero)])
    .then(() => {
      if (dead) return
      const s = buildSky(sky)
      home = s.home
      ink = s.ink
      pos = Float32Array.from(home)
      vel = new Float32Array(home.length)
      if (!calm) for (let i = 0; i < pos.length; i++) pos[i] += (Math.random() - 0.5) * 120
      sprite = buildHero(hero)
      ready = true
      draw()
      kick()
    })
    .catch(() => {
      /* sem imagem não tem jogo; os projetos seguem na lista da página */
    })

  return {
    input,
    pointer,
    jump() {
      if (y === 0 && ready) vy = -JUMP
    },
    /** anda até o bloco vizinho; é o que o teclado e o leitor de tela usam nos botões */
    walkTo(dir: 1 | -1) {
      const mid = x + HERO_W / 2
      const centers = blocks.map((b) => b + BLOCK / 2)
      const t = dir > 0 ? centers.find((c) => c > mid + 2) : [...centers].reverse().find((c) => c < mid - 2)
      if (t !== undefined) goal = t - HERO_W / 2
      else if (dir < 0) goal = START
    },
    run(on: boolean) {
      running = on
      last = 0
      kick()
    },
    destroy() {
      dead = true
      cancelAnimationFrame(raf)
    },
  }
}
