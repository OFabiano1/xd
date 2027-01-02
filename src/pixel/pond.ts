import { textColumns } from './font.ts'
import { play } from '../lib/sounds.ts'

// O lago: axolotes vistos de cima. Cada um é desenhado em vetor num canvas minúsculo
// (1 px = 1 célula) e depois ampliado célula por célula, com um vão entre elas.

type Ink = { body: string; shade: string; gill: string; tip: string; eye: string }

const inks: Record<'dark' | 'light', Ink> = {
  dark: { body: '#ffffff', shade: '#b9b9c4', gill: '#8f00ff', tip: '#c085ff', eye: '#000000' },
  light: { body: '#0b0b10', shade: '#41414d', gill: '#8f00ff', tip: '#a34aff', eye: '#ffffff' },
}

const SPINE = 15
// meia largura do corpo em cada ponto da espinha, do focinho à ponta da cauda
const GIRTH = [3.4, 4.5, 4.6, 3.5, 2.9, 3.1, 3.3, 3, 2.4, 1.9, 1.5, 1.2, 0.9, 0.6, 0.35]
const LINK = 1.8 // distância entre pontos da espinha
// a barbatana só existe da metade pra trás
const FIN = [0, 0, 0, 0, 0, 0, 0, 0.6, 1.4, 1.9, 2.2, 2.3, 2.1, 1.6, 0.8]

type P = { x: number; y: number }

class Axolotl {
  spine: P[]
  goal: P = { x: 0, y: 0 }
  heading = Math.random() * 7
  speed = 5
  rush = 0
  phase = Math.random() * 10
  laugh = 0
  constructor(
    at: P,
    readonly size: number,
    /** 1 = na superfície; perto de 0 = lá no fundo */
    readonly near: number,
  ) {
    this.spine = Array.from({ length: SPINE }, (_, i) => ({
      x: at.x - Math.cos(this.heading) * i * size * LINK,
      y: at.y - Math.sin(this.heading) * i * size * LINK,
    }))
  }
  get head() {
    return this.spine[0]
  }
}

class Pond {
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private small = document.createElement('canvas')
  private g = this.small.getContext('2d', { willReadFrequently: true })!
  private ink = inks.dark
  private w = 0
  private h = 0
  private cell = 8
  private raf = 0
  private last = 0
  private now = 0
  private visible = true
  private calm = false // a pessoa pediu menos movimento no sistema
  private paused = false // ou apertou parar no menu
  private axos: Axolotl[] = []
  private food: (P & { born: number })[] = []
  private rings: (P & { born: number })[] = []
  private words: { cols: number[]; until: number; born: number } | null = null
  private pointer: P | null = null
  private texts: HTMLElement[] = []
  /** células com texto em cima: ali o bicho passa apagado */
  private quiet = new Uint8Array(0)

  // ---------- o que o resto do site chama ----------

  /** Joga comida. Sem lugar, cai em algum canto livre. */
  feed(at?: P) {
    const p = at ?? { x: this.w * (0.35 + Math.random() * 0.5), y: this.h * (0.2 + Math.random() * 0.35) }
    this.rings.push({ ...p, born: this.now })
    if (this.food.length < 9)
      for (let i = 0; i < 3; i++)
        this.food.push({ x: p.x + Math.random() * 8 - 4, y: p.y + Math.random() * 8 - 4, born: this.now })
    play('nham')
  }

  /** Cutuca um deles: ele ri e sai em disparada. */
  poke(a = this.axos.filter((x) => x.near === 1)[0]) {
    if (!a) return
    a.laugh = this.now + 1.5
    a.rush = this.now + 1.1
    this.pick(a)
    this.rings.push({ ...a.head, born: this.now })
    play('xd')
  }

  /** Escreve no fundo do lago. */
  say(text: string, seconds = 6) {
    this.words = { cols: textColumns(text), born: this.now, until: this.now + seconds }
  }

  pause(on: boolean) {
    this.paused = on
  }

  private get still() {
    return this.calm || this.paused
  }

  // ---------- ligação com a página ----------

  mount(canvas: HTMLCanvasElement, texts: HTMLElement[]) {
    this.canvas = canvas
    this.texts = texts
    this.ctx = canvas.getContext('2d')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => (this.calm = motion.matches)
    onMotion()
    motion.addEventListener('change', onMotion)
    const size = new ResizeObserver(() => this.resize())
    size.observe(canvas)
    texts.forEach((t) => size.observe(t))
    const seen = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting
      if (this.visible) this.start()
    })
    seen.observe(canvas)
    const at = (e: MouseEvent): P => {
      const r = canvas.getBoundingClientRect()
      return { x: (e.clientX - r.left) / this.cell, y: (e.clientY - r.top) / this.cell }
    }
    const onMove = (e: PointerEvent) => (this.pointer = e.pointerType === 'touch' ? null : at(e))
    const onLeave = () => (this.pointer = null)
    const onClick = (e: MouseEvent) => {
      const p = at(e)
      const hit = this.axos.find((a) => a.near === 1 && a.spine.some((s) => Math.hypot(s.x - p.x, s.y - p.y) < 5 * a.size))
      if (hit) this.poke(hit)
      else this.feed(p)
    }
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('click', onClick)
    this.resize()
    this.start()
    return () => {
      cancelAnimationFrame(this.raf)
      this.raf = 0
      size.disconnect()
      seen.disconnect()
      motion.removeEventListener('change', onMotion)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('click', onClick)
      this.canvas = this.ctx = null
      this.texts = []
    }
  }

  setTheme(theme: 'dark' | 'light') {
    this.ink = inks[theme]
  }

  private resize() {
    const { canvas } = this
    if (!canvas?.clientWidth || !canvas.clientHeight) return
    const { clientWidth: cw, clientHeight: ch } = canvas
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    this.cell = cw < 700 ? 6 : 8
    const w = Math.ceil(cw / this.cell)
    const h = Math.ceil(ch / this.cell)
    canvas.width = Math.round(cw * dpr)
    canvas.height = Math.round(ch * dpr)
    const a = canvas.getBoundingClientRect()
    this.quiet = new Uint8Array(w * h)
    for (const t of this.texts) {
      const b = t.getBoundingClientRect()
      const to = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v / this.cell)))
      const x0 = to(b.left - a.left - 8, w)
      const x1 = to(b.right - a.left + 8, w)
      for (let y = to(b.top - a.top - 4, h); y < to(b.bottom - a.top + 4, h); y++) this.quiet.fill(1, y * w + x0, y * w + x1)
    }
    if (w === this.w && h === this.h) return
    const first = !this.w
    this.w = this.small.width = w
    this.h = this.small.height = h
    if (first) this.stock()
  }

  /** Povoa o lago conforme o tamanho da tela. */
  private stock() {
    const { w, h } = this
    const many = Math.min(6, Math.max(3, Math.round((w * h) / 3600)))
    // dois no fundo, maiores e apagados; o resto na superfície
    for (let i = 0; i < 2; i++) this.axos.push(new Axolotl({ x: w * (0.3 + i * 0.5), y: h * (0.2 + i * 0.4) }, 1.7, 0.16))
    for (let i = 0; i < many; i++) {
      const spot = { x: w * ((i + 0.7) / many), y: h * (0.18 + 0.36 * ((i * 0.62) % 1)) }
      this.axos.push(new Axolotl(spot, 1 + ((i * 0.37) % 0.35), 1))
    }
    this.axos.forEach((a) => this.pick(a))
    // já começa nadando, com o corpo curvado
    for (let i = 0; i < 90; i++) this.swim(0.05)
  }

  /** Escolhe o próximo canto, de preferência fora do texto. */
  private pick(a: Axolotl) {
    for (let i = 0; i < 8; i++) {
      a.goal = { x: this.w * (Math.random() * 1.16 - 0.08), y: this.h * (Math.random() * 1.1 - 0.05) }
      if (a.near < 1 || !this.covers(a.goal.x, a.goal.y)) return
    }
  }

  private covers(x: number, y: number) {
    return this.quiet[Math.floor(y) * this.w + Math.floor(x)] === 1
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
    if (wait < (this.still ? 250 : 30)) return
    this.last = ms
    const dt = Math.min(0.08, wait / 1000)
    this.now += this.still ? wait / 1000 : dt
    if (!this.still) this.swim(dt)
    else this.food = []
    this.draw()
  }

  private swim(dt: number) {
    for (const a of this.axos) {
      const { head } = a
      let hungry = false
      if (a.near === 1 && this.food.length) {
        const f = this.food.reduce((p, q) => (Math.hypot(q.x - head.x, q.y - head.y) < Math.hypot(p.x - head.x, p.y - head.y) ? q : p))
        const far = Math.hypot(f.x - head.x, f.y - head.y)
        if (far < 46) {
          hungry = true
          a.goal = { x: f.x, y: f.y }
          if (far < 3.2) this.food.splice(this.food.indexOf(f), 1)
        }
      }
      if (!hungry && Math.hypot(a.goal.x - head.x, a.goal.y - head.y) < 7) this.pick(a)

      const want = Math.atan2(a.goal.y - head.y, a.goal.x - head.x)
      const turn = Math.atan2(Math.sin(want - a.heading), Math.cos(want - a.heading))
      const agile = hungry || a.rush > this.now ? 3.4 : 1.1
      a.heading += Math.max(-agile, Math.min(agile, turn * 1.6)) * dt
      const top = a.rush > this.now ? 44 : hungry ? 19 : 6.5 + a.near * 2.5
      a.speed += (top - a.speed) * Math.min(1, dt * 4)
      a.phase += dt * (1.6 + a.speed * 0.28)

      // a cabeça balança de leve, o resto segue o rastro
      const dir = a.heading + Math.sin(a.phase) * 0.16
      head.x += Math.cos(dir) * a.speed * dt
      head.y += Math.sin(dir) * a.speed * dt
      const gap = LINK * a.size
      for (let i = 1; i < SPINE; i++) {
        const p = a.spine[i - 1]
        const q = a.spine[i]
        const ang = Math.atan2(q.y - p.y, q.x - p.x)
        q.x = p.x + Math.cos(ang) * gap
        q.y = p.y + Math.sin(ang) * gap
      }
    }
    this.food = this.food.filter((f) => this.now - f.born < 16)
  }

  private draw() {
    const { g, ctx, canvas, w, h, ink } = this
    if (!ctx || !canvas) return
    g.clearRect(0, 0, w, h)

    if (this.words) {
      const { cols, born, until } = this.words
      if (this.now > until) this.words = null
      else {
        const s = Math.max(1, Math.floor((w * 0.72) / cols.length))
        const fits = cols.length * s <= w
        const x0 = fits ? Math.round((w - cols.length * s) / 2) : Math.round(w * 0.5 - (this.now - born) * 26)
        const y0 = Math.round(h * 0.3 - 4 * s)
        g.globalAlpha = Math.min(1, (this.now - born) * 3, (until - this.now) * 2)
        g.fillStyle = ink.gill
        cols.forEach((c, x) => {
          for (let y = 0; y < 8; y++) if ((c >> y) & 1) g.fillRect(x0 + x * s, y0 + y * s, s, s)
        })
      }
    }

    g.strokeStyle = ink.shade
    g.lineWidth = 1
    this.rings = this.rings.filter((r) => this.now - r.born < 1.6)
    for (const r of this.rings) {
      const age = this.now - r.born
      for (const lag of [0, 0.3]) {
        if (age < lag) continue
        g.globalAlpha = 0.6 * (1 - age / 1.6)
        g.beginPath()
        g.arc(r.x, r.y, 2 + (age - lag) * 13, 0, 7)
        g.stroke()
      }
    }
    if (this.pointer) {
      g.globalAlpha = 0.28
      g.beginPath()
      g.arc(this.pointer.x, this.pointer.y, 2.6, 0, 7)
      g.stroke()
    }
    g.fillStyle = ink.tip
    g.globalAlpha = 1
    for (const f of this.food) g.fillRect(Math.round(f.x), Math.round(f.y), 1, 1)
    for (const a of this.axos) this.drawAxolotl(a)
    g.globalAlpha = 1

    // amplia: cada pixel do canvas pequeno vira uma célula com 1px de vão
    const px = g.getImageData(0, 0, w, h).data
    const k = canvas.width / canvas.clientWidth
    const c = this.cell * k
    const gap = Math.max(1, Math.round(k))
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4
        let alpha = px[i + 3] / 255
        if (alpha < 0.07) continue
        if (this.quiet[y * w + x]) alpha *= 0.22
        ctx.globalAlpha = Math.ceil(alpha * 6) / 6 > 0.9 ? 1 : alpha
        ctx.fillStyle = `rgb(${px[i]} ${px[i + 1]} ${px[i + 2]})`
        ctx.fillRect(x * c, y * c, c - gap, c - gap)
      }
    ctx.globalAlpha = 1
  }

  private drawAxolotl(a: Axolotl) {
    const { g, ink } = this
    const s = a.size
    const near = a.near
    // o corpo ondula: desvio lateral que cresce até a cauda
    const pts = a.spine.map((p, i) => {
      const n = a.spine[Math.max(0, i - 1)]
      const m = a.spine[Math.min(SPINE - 1, i + 1)]
      const ang = Math.atan2(n.y - m.y, n.x - m.x)
      const sway = Math.sin(a.phase - i * 0.55) * (i / SPINE) ** 1.5 * 3.4 * s
      return { x: p.x - Math.sin(ang) * sway, y: p.y + Math.cos(ang) * sway, ang }
    })
    const side = (i: number, out: number, along = 0) => {
      const p = pts[i]
      return { x: p.x - Math.sin(p.ang) * out + Math.cos(p.ang) * along, y: p.y + Math.cos(p.ang) * out + Math.sin(p.ang) * along }
    }
    const outline = (r: number[], from: number) => {
      g.beginPath()
      for (let i = from; i < SPINE; i++) {
        const p = side(i, r[i] * s)
        if (i === from) g.moveTo(p.x, p.y)
        else g.lineTo(p.x, p.y)
      }
      for (let i = SPINE - 1; i >= from; i--) {
        const p = side(i, -r[i] * s)
        g.lineTo(p.x, p.y)
      }
      g.closePath()
      g.fill()
    }
    const line = (ps: P[], width: number) => {
      g.lineWidth = width
      g.beginPath()
      ps.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)))
      g.stroke()
    }
    g.lineCap = 'round'
    g.lineJoin = 'round'

    g.globalAlpha = 0.34 * near
    g.fillStyle = ink.shade
    outline(FIN.map((f, i) => (f ? f + GIRTH[i] : 0)), 7)

    // patas remam alternadas e ficam coladas no corpo quando ele dispara; a mão é da cor da guelra
    const row = this.now < a.rush ? 0 : 1
    for (const [i, lag] of [[4, 0], [8, 2.4]] as const)
      for (const k of [1, -1]) {
        const stroke = Math.sin(a.phase * 0.9 + lag + (k > 0 ? 0 : Math.PI)) * 1.6 * row
        const elbow = side(i, k * (4.4 + row) * s, (stroke - 0.8) * s)
        g.globalAlpha = near
        g.strokeStyle = ink.shade
        line([side(i, k * 2 * s), elbow], 1.5 * s)
        g.strokeStyle = ink.gill
        for (const toe of [-1.5, 0, 1.5]) line([elbow, side(i, k * (6 + row) * s, (stroke - 0.8 + toe) * s)], 0.9 * s)
      }

    // guelras: três plumas de cada lado, abertas em leque
    for (const k of [1, -1])
      for (let j = 0; j < 3; j++) {
        const wave = Math.sin(a.phase * 0.8 + j * 0.9 + k) * 0.6
        const root = side(2, k * 3.6 * s, (1.6 - j * 1.9) * s)
        const mid = side(2, k * (6.4 - j * 0.5) * s, (1.5 - j * 3 + wave) * s)
        const tip = side(2, k * (8.6 - j * 1.2) * s, (0.2 - j * 3.7 + wave * 1.9) * s)
        g.globalAlpha = near
        g.strokeStyle = ink.gill
        line([root, mid, tip], 1.5 * s)
        g.strokeStyle = ink.tip
        line([mid, tip], 0.7 * s)
      }

    g.globalAlpha = near
    g.fillStyle = ink.body
    outline(GIRTH, 0)
    g.beginPath()
    const nose = side(0, 0, 0.3 * s)
    g.arc(nose.x, nose.y, 3.3 * s, 0, 7)
    g.fill()
    // sombra num lado só e umas manchas no lombo
    g.globalAlpha = 0.7 * near
    g.strokeStyle = ink.shade
    line([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => side(i, (GIRTH[i] - 0.5) * s)), 1.1 * s)
    g.globalAlpha = 0.55 * near
    g.fillStyle = ink.shade
    for (const [i, out, r] of [[4, -1.2, 0.8], [6, 0.2, 1.1], [8, -0.7, 0.9]] as const) {
      const p = side(i, out * s)
      g.beginPath()
      g.arc(p.x, p.y, r * s, 0, 7)
      g.fill()
    }
    if (near === 1) {
      g.globalAlpha = 1
      g.fillStyle = ink.eye
      for (const k of [1, -1]) {
        const p = side(1, k * 3.1 * s, 0.9 * s)
        g.fillRect(Math.round(p.x - 0.5), Math.round(p.y - 0.5), 1, 1)
      }
    }
    if (a.laugh > this.now) {
      const cols = textColumns('xD')
      const x0 = Math.round(a.head.x - cols.length / 2)
      const y0 = Math.round(a.head.y - 15 - (1.5 - (a.laugh - this.now)) * 4)
      g.globalAlpha = 1
      g.fillStyle = ink.body
      cols.forEach((c, x) => {
        for (let y = 0; y < 8; y++) if ((c >> y) & 1) g.fillRect(x0 + x, y0 + y, 1, 1)
      })
    }
  }
}

export const pond = new Pond()
