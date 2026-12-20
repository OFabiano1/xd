import { useEffect, useRef } from 'react'
import { Eraser, Sticker, X } from 'lucide-react'
import { clearWall, getSpray, setSpray, sprayVars, toggleSpray, useSpray } from '../lib/spray.ts'
import type { SprayColor } from '../lib/spray.ts'
import { play, sprayStart, sprayStop } from '../lib/sounds.ts'

const STICKERS = ['fabi.xd', 'axolotl br', 'tá online', '★', 'ctrl + `', 'de pé no muro', 'f.']
const SKIP = 'a, label, p, li, h3, img'

function cssVar(el: Element, name: string) {
  return getComputedStyle(el).getPropertyValue(name).trim()
}

const RADIUS = 24
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function spray(ctx: CanvasRenderingContext2D, x: number, y: number) {
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2
    const d = Math.random() ** 2 * RADIUS
    ctx.globalAlpha = 0.35 + Math.random() * 0.6
    ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.2, 2.2)
  }
  ctx.globalAlpha = 1
}

// tinta escorrendo: uma linha que desce devagar e termina numa gotinha
function drip(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  const w = 2.5 + Math.random() * 2.5
  let left = 25 + Math.random() * 90
  let cy = y
  const end = () => {
    ctx.beginPath()
    ctx.arc(x, cy, w * 0.85, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = color
  if (calm()) {
    ctx.fillRect(x - w / 2, y, w, left)
    cy += left
    end()
    return
  }
  const step = () => {
    const d = Math.min(left, 1.4)
    ctx.fillStyle = color
    ctx.fillRect(x - w / 2, cy, w, d + 0.5)
    cy += d
    left -= d
    if (left > 0) requestAnimationFrame(step)
    else end()
  }
  requestAnimationFrame(step)
}

function sticker(ctx: CanvasRenderingContext2D, el: Element, x: number, y: number) {
  const label = STICKERS[Math.floor(Math.random() * STICKERS.length)]
  const look = Math.floor(Math.random() * 3)
  const [bg, fg] = [
    [cssVar(el, '--spray'), cssVar(el, '--paper')],
    [cssVar(el, '--paper'), cssVar(el, '--paper-text')],
    [cssVar(el, '--ink'), cssVar(el, '--paper')],
  ][look]
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(((Math.random() - 0.5) * 30 * Math.PI) / 180)
  ctx.font = `800 ${label.length < 3 ? 30 : 17}px 'Prism Inter', Inter, system-ui, sans-serif`
  const round = label.length < 3
  const w = round ? 64 : ctx.measureText(label).width + 28
  const h = round ? 64 : 38
  const shape = (dx: number) => {
    ctx.beginPath()
    if (round) ctx.arc(dx, dx, 32, 0, Math.PI * 2)
    else ctx.roundRect(-w / 2 + dx, -h / 2 + dx, w, h, 6)
  }
  ctx.fillStyle = cssVar(el, '--ink')
  shape(5)
  ctx.fill()
  ctx.fillStyle = bg
  shape(0)
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = cssVar(el, '--ink')
  ctx.stroke()
  ctx.fillStyle = fg
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, 0, 1)
  ctx.restore()
}

/** Camada de tinta do site inteiro. O pai precisa de position: relative. */
export function Paint() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    const host = cv?.parentElement
    const ctx = cv?.getContext('2d')
    if (!cv || !host || !ctx) return

    const fit = () => {
      // redimensionar limpa a tinta; a pintura não é salva mesmo
      // shortcut: um canvas do tamanho da página; se a página passar de ~16M px (limite do safari), partir em pedaços
      if (cv.width !== host.clientWidth || cv.height !== host.clientHeight) {
        cv.width = host.clientWidth
        cv.height = host.clientHeight
      }
    }
    const ro = new ResizeObserver(fit)
    ro.observe(host)
    fit()

    let last: { x: number; y: number } | null = null
    let color = ''
    let still = 0
    const point = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const down = (e: PointerEvent) => {
      const s = getSpray()
      const target = e.target as Element
      if (target.closest('button, input, textarea, .top, .spray-tools')) return
      // sem o modo spray, só o mouse pinta (no toque a rolagem fica livre) e nunca começando em texto ou link
      const freeMouse = e.pointerType === 'mouse' && e.button === 0 && !target.closest(SKIP)
      if (!s.on && !freeMouse) return
      e.preventDefault()
      const p = point(e)
      if (s.on && s.tool === 'sticker') {
        sticker(ctx, host, p.x, p.y)
        play('can')
        return
      }
      color = cssVar(host, sprayVars[s.on ? s.color : 'roxo'])
      ctx.fillStyle = color
      last = p
      still = 0
      spray(ctx, p.x, p.y)
      sprayStart()
      host.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!last) return
      const p = point(e)
      const dist = Math.hypot(p.x - last.x, p.y - last.y)
      const steps = Math.max(1, Math.ceil(dist / 5))
      ctx.fillStyle = color
      for (let i = 1; i <= steps; i++) {
        spray(ctx, last.x + ((p.x - last.x) * i) / steps, last.y + ((p.y - last.y) * i) / steps)
      }
      // segurou quase parado: acumula tinta e escorre
      still = dist < 4 ? still + 1 : 0
      if (still > 8) {
        drip(ctx, p.x + (Math.random() - 0.5) * RADIUS, p.y + RADIUS * 0.4, color)
        still = 0
      }
      last = p
    }
    const up = () => {
      if (!last) return
      if (Math.random() < 0.4) drip(ctx, last.x + (Math.random() - 0.5) * RADIUS, last.y + RADIUS * 0.4, color)
      last = null
      sprayStop()
    }
    // no modo spray, clicar no muro pinta em vez de abrir link
    const click = (e: MouseEvent) => {
      if (getSpray().on && !(e.target as Element).closest('button, .top')) e.preventDefault()
    }
    const clear = () => ctx.clearRect(0, 0, cv.width, cv.height)

    host.addEventListener('pointerdown', down)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerup', up)
    host.addEventListener('pointercancel', up)
    host.addEventListener('click', click, true)
    window.addEventListener('fabi:spray:clear', clear)
    return () => {
      ro.disconnect()
      host.removeEventListener('pointerdown', down)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerup', up)
      host.removeEventListener('pointercancel', up)
      host.removeEventListener('click', click, true)
      window.removeEventListener('fabi:spray:clear', clear)
      sprayStop()
    }
  }, [])

  return <canvas ref={ref} className="paint" aria-hidden="true" />
}

const COLORS: SprayColor[] = ['roxo', 'branco', 'preto']

/** Barra do modo spray + atalhos S e Esc. */
export function SprayTools() {
  const s = useSpray()

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable="true"]') || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.toLowerCase() === 's') {
        toggleSpray()
        play('can')
      } else if (e.key === 'Escape' && getSpray().on) {
        setSpray({ on: false })
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  if (!s.on) return null
  return (
    <div className="spray-tools" role="toolbar" aria-label="modo spray">
      <span className="spray-tip mono">arrasta pra pintar</span>
      {COLORS.map((c) => (
        <button
          key={c}
          className={`can can-${c}`}
          aria-pressed={s.tool === 'spray' && s.color === c}
          aria-label={`spray ${c}`}
          title={`spray ${c}`}
          onClick={() => setSpray({ tool: 'spray', color: c })}
        />
      ))}
      <button
        aria-pressed={s.tool === 'sticker'}
        aria-label="colar sticker"
        title="colar sticker"
        onClick={() => setSpray({ tool: 'sticker' })}
      >
        <Sticker size={20} />
      </button>
      <button aria-label="limpar o muro" title="limpar o muro" onClick={clearWall}>
        <Eraser size={20} />
      </button>
      <button aria-label="sair do modo spray (Esc)" title="sair (Esc)" onClick={() => setSpray({ on: false })}>
        <X size={20} />
      </button>
    </div>
  )
}
