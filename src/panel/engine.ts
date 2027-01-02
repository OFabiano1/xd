import { Dots, scenes, type Scene } from '../pixel/scenes.ts'
import { fireworks, marquee } from './scenes.ts'
import { bigZ, body, bodySleep, bodyStep, head, headFlutter, headSleep, smallZ, tail, tailSleep } from './sprites.ts'
import { play } from '../lib/sounds.ts'

export type Mood = 'dormindo' | 'acordado' | 'xD' | 'comendo'

const SLEEP_AFTER = 24 // segundos sem ninguém mexer
const LEVELS = 20
const HALO = 0.6 // só ponto bem aceso vaza luz pros vizinhos

// Os roxos do Prism, do 950 ao 50, no fundo neutral-950. O painel é um led: não muda com o tema da página.
const BG = '#09090d'
const OFF = '#14141b'
const RAMP = [[42, 0, 79], [122, 0, 219], [163, 74, 255], [235, 214, 255]]

const light = (v: number) => {
  const p = v * (RAMP.length - 1)
  const i = Math.min(RAMP.length - 2, Math.floor(p))
  return `rgb(${RAMP[i].map((a, k) => Math.round(a + (RAMP[i + 1][k] - a) * (p - i))).join(' ')})`
}

class Panel {
  mood: Mood = 'dormindo'

  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private dots = new Dots(1, 1)
  private level = new Float32Array(1)
  private delay = new Float32Array(1)
  private pitch = 10
  private grid: HTMLCanvasElement | null = null
  private bulbs: HTMLCanvasElement | null = null

  private raf = 0
  private last = 0
  private now = 0
  private visible = true
  private calm = false // a pessoa pediu menos movimento no sistema
  private paused = false // ou apertou parar no menu

  private scene: Scene | null = null
  private sceneStart = 0
  private sceneEnd = Infinity
  private swapAt = -10

  private x = 0
  private goal = 0
  private facing = -1
  private moodAt = 0
  private touched = 0
  private startled = -10
  private pointer: { x: number; y: number } | null = null
  private food: { x: number; y: number }[] = []
  private bits: { x: number; y: number; born: number; kind: 'bolha' | 'coração' }[] = []
  private nextBubble = 2
  private nextWalk = 6

  private listeners = new Set<() => void>()
  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => void this.listeners.delete(fn)
  }
  getMood = () => this.mood

  // ---------- o que o resto do site chama ----------

  /** Solta fogos, mostra a cena de um projeto pelo nome ou escreve o texto que vier. */
  show(what: string, seconds = Infinity) {
    this.scene =
      what === 'fogos'
        ? fireworks(String(new Date().getFullYear()))
        : Object.prototype.hasOwnProperty.call(scenes, what)
          ? scenes[what].draw
          : marquee(what)
    this.sceneStart = this.swapAt = this.now
    this.sceneEnd = this.now + seconds
  }

  clear() {
    if (!this.scene) return
    this.scene = null
    this.swapAt = this.now
  }

  poke() {
    this.clear()
    this.touched = this.now
    if (this.mood === 'dormindo') {
      this.setMood('acordado')
      this.startled = this.now
      play('wake')
    } else {
      this.setMood('xD')
      this.bits.push({ x: this.x + (Math.random() * 20 - 10), y: this.floor - 30, born: this.now, kind: 'coração' })
      play('xd')
    }
  }

  feed(x = this.x + (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 8), y = this.floor - 44) {
    this.clear()
    this.touched = this.now
    if (this.mood === 'dormindo') this.setMood('acordado')
    if (this.food.length < 6) this.food.push({ x: Math.min(this.dots.w - 4, Math.max(3, x)), y: Math.max(0, y) })
  }

  pause(on: boolean) {
    this.paused = on
  }

  private get still() {
    return this.calm || this.paused
  }

  // ---------- ligação com a página ----------

  mount(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => (this.calm = motion.matches)
    onMotion()
    motion.addEventListener('change', onMotion)

    const size = new ResizeObserver(() => this.resize())
    size.observe(canvas)
    const seen = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting
      if (this.visible) this.start()
    })
    seen.observe(canvas)

    const onMove = (e: PointerEvent) => {
      this.pointer = e.pointerType === 'touch' ? null : this.cell(e)
      if (this.mood !== 'dormindo') this.touched = this.now
    }
    const onLeave = () => (this.pointer = null)
    const onDown = (e: MouseEvent) => {
      const c = this.cell(e)
      const wide = this.mood === 'dormindo' ? 20 : 15
      if (Math.abs(c.x - this.x) < wide && c.y > this.floor - 31 && c.y < this.floor + 4) this.poke()
      else this.feed(c.x, Math.min(c.y, this.floor - 6))
    }
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('click', onDown)

    this.resize()
    this.x = this.goal = this.dots.w / 2
    this.start()

    return () => {
      cancelAnimationFrame(this.raf)
      this.raf = 0
      size.disconnect()
      seen.disconnect()
      motion.removeEventListener('change', onMotion)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('click', onDown)
      this.canvas = this.ctx = null
    }
  }

  private cell(e: MouseEvent) {
    const r = this.canvas!.getBoundingClientRect()
    return {
      x: ((e.clientX - r.left) / r.width) * (this.canvas!.width / this.pitch),
      y: ((e.clientY - r.top) / r.height) * (this.canvas!.height / this.pitch),
    }
  }

  private get floor() {
    return Math.min(this.dots.h - 4, Math.round(this.dots.h * 0.5 + 16))
  }

  private setMood(mood: Mood) {
    this.moodAt = this.now
    if (mood === this.mood) return
    this.mood = mood
    this.swapAt = this.now - 0.12
    this.listeners.forEach((fn) => fn())
  }

  private resize() {
    const { canvas } = this
    if (!canvas) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const { clientWidth: cw, clientHeight: ch } = canvas
    if (!cw || !ch) return
    const css = Math.min(11, Math.max(4.5, Math.min(cw / 58, ch / 42)))
    const pitch = Math.max(4, Math.round(css * dpr))
    const w = Math.ceil((cw * dpr) / pitch)
    const h = Math.ceil((ch * dpr) / pitch)
    const px = Math.round(cw * dpr)
    const py = Math.round(ch * dpr)
    if (canvas.width === px && canvas.height === py && this.pitch === pitch) return
    canvas.width = px
    canvas.height = py
    this.pitch = pitch
    if (w !== this.dots.w || h !== this.dots.h) {
      const ratio = this.x / this.dots.w
      this.dots = new Dots(w, h)
      this.level = new Float32Array(w * h)
      this.delay = Float32Array.from({ length: w * h }, () => Math.random() * 0.26)
      this.x = this.goal = ratio * w
    }
    this.paintParts()
  }

  /** Desenha uma vez a grade apagada e um carimbo de ponto por nível de brilho. */
  private paintParts() {
    const { pitch: p, canvas } = this
    if (!canvas) return
    const r = p * 0.43

    const grid = document.createElement('canvas')
    grid.width = canvas.width
    grid.height = canvas.height
    const g = grid.getContext('2d')!
    g.fillStyle = BG
    g.fillRect(0, 0, grid.width, grid.height)
    g.fillStyle = OFF
    g.beginPath()
    for (let y = 0; y < this.dots.h; y++)
      for (let x = 0; x < this.dots.w; x++) {
        const cx = (x + 0.5) * p
        const cy = (y + 0.5) * p
        g.moveTo(cx + r * 0.62, cy)
        g.arc(cx, cy, r * 0.62, 0, Math.PI * 2)
      }
    g.fill()

    const bulbs = document.createElement('canvas')
    bulbs.width = p * 3 * LEVELS
    bulbs.height = p * 3
    const b = bulbs.getContext('2d')!
    for (let i = 0; i < LEVELS; i++) {
      const v = (i + 1) / LEVELS
      const cx = (i * 3 + 1.5) * p
      const cy = 1.5 * p
      const size = r * (0.66 + 0.34 * Math.min(1, v * 1.6))
      if (v > HALO) {
        const glow = b.createRadialGradient(cx, cy, 0, cx, cy, p * 1.4)
        glow.addColorStop(0, 'rgba(143, 0, 255, 0.16)')
        glow.addColorStop(1, 'rgba(143, 0, 255, 0)')
        b.fillStyle = glow
        b.fillRect(cx - p * 1.5, 0, p * 3, p * 3)
      }
      // franja do lado esquerdo, igual foto de tela de perto
      if (v > 0.35) {
        b.fillStyle = light(v * 0.42)
        b.beginPath()
        b.arc(cx - p * 0.1, cy, size, 0, Math.PI * 2)
        b.fill()
      }
      b.fillStyle = light(v)
      b.beginPath()
      b.arc(cx + p * 0.03, cy, size * (v > 0.35 ? 0.95 : 1), 0, Math.PI * 2)
      b.fill()
    }
    this.grid = grid
    this.bulbs = bulbs
  }

  // ---------- quadro a quadro ----------

  private start() {
    if (this.raf || !this.canvas) return
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.frame)
  }

  private frame = (ms: number) => {
    if (!this.visible || !this.canvas) {
      this.raf = 0
      return
    }
    this.raf = requestAnimationFrame(this.frame)
    const wait = ms - this.last
    if (wait < (this.still ? 200 : 30)) return
    this.last = ms
    const dt = Math.min(0.25, wait / 1000)
    this.now += dt

    if (this.scene && this.now > this.sceneEnd) this.clear()
    this.live(dt)

    this.dots.clear()
    if (this.scene) this.scene(this.dots, this.still ? 0.9 : this.now - this.sceneStart)
    else this.drawPet()
    this.render()
  }

  private live(dt: number) {
    const since = this.now - this.moodAt
    if (this.mood === 'xD' && since > 1.9) this.setMood('acordado')
    if (this.mood === 'comendo' && since > 0.9) {
      this.setMood('acordado')
      this.bits.push({ x: this.x, y: this.floor - 30, born: this.now, kind: 'coração' })
    }
    // com uma cena na tela ele espera
    if (this.scene) return

    for (const f of this.food) f.y = this.still ? this.floor - 1 : Math.min(this.floor - 1, f.y + dt * 17)
    this.bits = this.bits.filter((b) => this.now - b.born < 2.4)

    if (this.mood !== 'acordado') return
    if (this.food.length) {
      const near = this.food.reduce((a, b) => (Math.abs(b.x - this.x) < Math.abs(a.x - this.x) ? b : a))
      this.goal = near.x
      this.touched = this.now
      if (Math.abs(near.x - this.x) < 3 && near.y > this.floor - 13) {
        this.food.splice(this.food.indexOf(near), 1)
        this.setMood('comendo')
        play('nham')
        return
      }
    } else if (!this.still && this.now > this.nextWalk) {
      this.nextWalk = this.now + 5 + Math.random() * 6
      this.goal = this.dots.w * (0.3 + Math.random() * 0.4)
    }
    const min = Math.min(16, this.dots.w / 2)
    this.goal = this.food.length ? this.goal : Math.min(this.dots.w - min, Math.max(min, this.goal))
    const gap = this.goal - this.x
    if (Math.abs(gap) > 0.5) {
      this.facing = Math.sign(gap)
      this.x = this.still ? this.goal : this.x + Math.sign(gap) * Math.min(Math.abs(gap), dt * (this.food.length ? 22 : 9))
    }
    if (!this.still && this.now > this.nextBubble) {
      this.nextBubble = this.now + 1.6 + Math.random() * 3
      this.bits.push({ x: this.x + (Math.random() * 14 - 7), y: this.floor - 26, born: this.now, kind: 'bolha' })
    }
    if (this.now - this.touched > SLEEP_AFTER) this.setMood('dormindo')
  }

  private drawPet() {
    const { dots: d, floor } = this
    const t = this.still ? 0 : this.now
    const x = Math.round(this.x)

    // pedrinhas do fundo
    for (let i = 0; i < d.w; i++) {
      const k = (i * 7919) % 13
      if (k < 4) d.set(i, floor + 1 + (k % 2), 0.16 + k * 0.03)
    }

    if (this.pointer && this.mood !== 'dormindo') {
      const { x: px, y: py } = this.pointer
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a * a + b * b < 6) d.set(px + a - 0.5, py + b - 0.5, 0.26)
    }

    if (this.mood === 'dormindo') this.drawAsleep(x, t)
    else this.drawAwake(x, t)

    for (const f of this.food) {
      const sway = this.still || f.y >= floor - 1 ? 0 : Math.round(Math.sin(f.y * 0.35))
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) d.set(f.x + sway + a, f.y + b - 1, 0.9)
    }
    for (const b of this.bits) {
      const age = this.now - b.born
      const y = b.y - age * 9
      const bx = b.x + Math.sin(age * 3 + b.x) * 1.5
      const v = Math.max(0, 1 - age / 2.4)
      if (b.kind === 'bolha') for (const [a, c] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) d.set(bx + a, y + c, 0.45 * v)
      else d.sprite(['##.##', '#####', '#####', '.###.', '..#..'], bx - 2, y - 2, v)
    }
  }

  private drawAsleep(x: number, t: number) {
    const { dots: d, floor } = this
    const breath = Math.sin(t * 1.5) > 0.1 ? 1 : 0
    const hx = x - 9
    const hy = floor - 15
    d.sprite(bodySleep.slice(0, bodySleep.length), x - 20, floor - 12 - breath)
    d.sprite(bodySleep.slice(-1), x - 20, floor)
    d.sprite(tailSleep, x + 12, floor - 10)
    // contorno apagado separa a cabeça do corpo
    for (const [ox, oy] of [[-1, 0], [0, -1], [1, 0]]) d.sprite(headSleep.map((r) => r.replace(/#/g, 'x')), hx + ox, hy + oy)
    d.sprite(headSleep, hx, hy)

    const peek = this.pointer && Math.abs(this.pointer.x - x) < 24 && Math.abs(this.pointer.y - floor + 10) < 20
    for (const [ex, open] of [[hx + 8, false], [hx + 16, peek]] as const) {
      if (open) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) d.set(ex + i, hy + 8 + j, 0)
      else {
        d.set(ex - 1, hy + 9, 0)
        d.set(ex + 3, hy + 9, 0)
        for (let i = 0; i < 3; i++) d.set(ex + i, hy + 10, 0)
      }
    }

    const lap = this.still ? 0.9 : t % 3.6
    if (lap > 0.5) d.sprite(smallZ, x - 1 + Math.round(Math.min(1, lap - 0.5)), hy - 8 - Math.round((lap - 0.5) * 0.9), lap > 3.3 ? 0.4 : 0.8)
    if (lap > 1.2 || this.still) d.sprite(bigZ, x - 11, hy - 13 - Math.round(Math.max(0, lap - 1.2) * 0.9), lap > 3.3 ? 0.4 : 1)
  }

  private drawAwake(x: number, t: number) {
    const { dots: d, floor } = this
    const laugh = this.mood === 'xD'
    const eat = this.mood === 'comendo'
    const walking = !laugh && !eat && Math.abs(this.goal - this.x) > 0.5 && !this.still
    const jolt = this.now - this.startled
    const hop = this.still ? 0 : jolt < 0.35 ? Math.round(Math.sin((jolt / 0.35) * Math.PI) * 5) : 0
    const bounce = this.still ? 0 : laugh ? (Math.sin(t * 9) > 0 ? 1 : 0) : walking ? Math.round(Math.abs(Math.sin(t * 9))) : Math.sin(t * 2) > 0.3 ? 1 : 0
    const base = floor - hop

    // cauda fica pra trás de quem anda e abana da base pra ponta
    const beat = laugh ? 8 : walking ? 9 : 2.4
    tail.forEach((row, ty) => {
      const sway = Math.round(Math.sin(t * beat + ty * 0.25) * ((tail.length - ty) / 9))
      ;[...row].forEach((c, tx) => {
        if (c === '.') return
        d.set(x - this.facing * (6 + tx + sway), base - 15 + ty, c === '-' ? 0.2 : 0.42)
      })
    })
    d.sprite(walking && Math.sin(t * 9) > 0 ? bodyStep : body, x - 8, base - 10)

    const hx = x - 13
    const hy = base - 28 - bounce
    const s = Math.sin(t * (laugh ? 4.5 : 1.9)) > 0.55 ? headFlutter : head
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, 1]]) d.sprite(s.slice(13).map((r) => r.replace(/#/g, 'x')), hx + ox, hy + 13 + oy)
    d.sprite(s, hx, hy)

    const ey = hy + 12
    if (laugh) {
      // o xD do nome: olhos > < e a boca em D deitado
      const eye = ['xx..', '.xx.', '..xx', '.xx.', 'xx..']
      const mouth = ['xxxxxxx', 'xxxxxxx', '.x+++x.', '..xxx..']
      for (let j = 9; j < 17; j++) for (let i = 6; i < 21; i++) d.set(hx + i, hy + j, 1)
      d.sprite(eye, hx + 7, ey - 2)
      d.sprite(eye.map((r) => [...r].reverse().join('')), hx + 16, ey - 2)
      d.sprite(mouth, hx + 10, ey + 3)
      return
    }

    const look = this.food[0] ?? this.pointer
    const dx = look ? Math.max(-1, Math.min(1, Math.round((look.x - x) / 9))) : walking ? this.facing : 0
    const dy = look ? Math.max(-1, Math.min(1, Math.round((look.y - ey) / 10))) : 0
    const wide = jolt < 0.7 && !this.still
    const shut = !wide && !this.still && t % 3.7 > 3.56
    for (const ex of [hx + 8, hx + 16]) {
      if (shut || eat) {
        for (let i = 0; i < 3; i++) d.set(ex + i, ey + 1, 0)
        if (eat) {
          d.set(ex - 1, ey + 2, 0)
          d.set(ex + 3, ey + 2, 0)
        }
        continue
      }
      for (let j = wide ? -1 : 0; j < (wide ? 6 : 5); j++)
        for (let i = 0; i < 3; i++) {
          if ((i === 0 || i === 2) && (j === (wide ? -1 : 0) || j === (wide ? 5 : 4))) continue
          d.set(ex + i + dx, ey + j + dy, 0)
        }
      d.set(ex + 1 + dx, ey + 1 + dy, 0.85)
    }
    if (eat) {
      const open = this.still || Math.sin(t * 18) > 0
      for (let i = 0; i < 3; i++) for (let j = 0; j < (open ? 2 : 1); j++) d.set(hx + 12 + i, ey + 5 + j, 0)
    } else if (wide) {
      d.sprite(['##', '##', '##', '..', '##'], x + 17, hy - 3)
    }
  }

  private render() {
    const { ctx, grid, bulbs, dots: d, level, delay, pitch: p } = this
    if (!ctx || !grid || !bulbs) return
    const age = this.now - this.swapAt
    ctx.drawImage(grid, 0, 0)
    for (let i = 0; i < level.length; i++) {
      const goal = d.data[i]
      // na troca de cena cada ponto responde no seu tempo, e a imagem se desfaz em chuvisco
      if (this.still) level[i] = goal
      else if (age > delay[i]) level[i] += (goal - level[i]) * (goal > level[i] ? 0.62 : 0.34)
      const v = level[i]
      if (v < 0.03) continue
      const n = Math.min(LEVELS - 1, Math.max(0, Math.round(v * LEVELS) - 1))
      const x = (i % d.w) * p
      const y = Math.floor(i / d.w) * p
      if ((n + 1) / LEVELS > HALO) ctx.drawImage(bulbs, n * p * 3, 0, p * 3, p * 3, x - p, y - p, p * 3, p * 3)
      else ctx.drawImage(bulbs, n * p * 3 + p, p, p, p, x, y, p, p)
    }
  }
}

/** Um painel só no site inteiro: a página, o terminal e o próprio bicho falam com ele. */
export const panel = new Panel()
