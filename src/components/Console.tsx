import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, PointerEvent, ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../data/projects.ts'
import { createWorld, H, W } from '../lib/world.ts'
import { play } from '../lib/sounds.ts'
import '../styles/console.css'

type World = ReturnType<typeof createWorld>
type Hold = 'left' | 'right' | 'duck'

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`
const DEPTH = Array.from({ length: 15 }, (_, i) => i)

/** Console portátil da abertura. Cada bloco do jogo é um projeto; o A abre no GitHub. */
export default function Console() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const world = useRef<World | null>(null)
  const [near, setNear] = useState<number | null>(null)
  const project = near === null ? null : projects[near]
  const href = useRef<string>()
  href.current = project?.href

  useEffect(() => {
    const el = stage.current
    const cv = canvas.current
    if (!el || !cv) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sky = new Image()
    const hero = new Image()
    sky.src = asset('olho.webp')
    hero.src = asset('chibi.webp')
    const w = createWorld({
      canvas: cv,
      sky,
      hero,
      icons: projects.map((p) => p.icon),
      calm,
      onNear: (i) => {
        setNear(i)
        if (i !== null) play('blip')
      },
      onBump: () => play('tap'),
    })
    world.current = w

    let visible = false
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      w.run(visible)
      if (!visible) stop()
    })
    io.observe(el)

    const stop = () => {
      w.input.left = w.input.right = w.input.duck = false
    }
    const holds: Record<string, Hold> = { ArrowLeft: 'left', ArrowRight: 'right' }

    // seta vale com a página solta; letra só com o foco no console
    const onDown = (e: KeyboardEvent) => {
      if (!visible || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return
      const inside = el.contains(document.activeElement)
      if (!inside && document.activeElement !== document.body) return
      const hold = holds[e.key]
      if (hold) {
        e.preventDefault()
        w.input[hold] = true
        if (!inside) el.focus({ preventScroll: true })
      } else if (inside && !e.repeat && e.key.toLowerCase() === 'x') {
        w.jump()
      } else if (inside && !e.repeat && e.key.toLowerCase() === 'z' && href.current) {
        window.open(href.current, '_blank', 'noopener,noreferrer')
      }
    }
    const onUp = (e: KeyboardEvent) => {
      const hold = holds[e.key]
      if (hold) w.input[hold] = false
    }
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', stop)
    return () => {
      w.destroy()
      io.disconnect()
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', stop)
    }
  }, [])

  // o console olha pro mouse
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    e.currentTarget.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }
  const rest = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--tx', '0')
    e.currentTarget.style.setProperty('--ty', '0')
  }

  const holdProps = (key: Hold) => {
    const set = (on: boolean) => () => {
      if (world.current) world.current.input[key] = on
    }
    return {
      onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        set(true)()
      },
      onPointerUp: set(false),
      onPointerCancel: set(false),
      onLostPointerCapture: set(false),
    }
  }
  // clique sem ponteiro (enter, espaço, leitor de tela) anda até o próximo bloco
  const walk = (dir: 1 | -1) => (e: MouseEvent) => {
    if (e.detail === 0) world.current?.walkTo(dir)
  }

  const label = (children: ReactNode) => <span className="con-key-label">{children}</span>

  return (
    <div
      className="stage"
      ref={stage}
      tabIndex={-1}
      role="group"
      aria-label="console com os projetos: anda até um bloco e aperta A pra abrir"
      onPointerMove={tilt}
      onPointerLeave={rest}
    >
      <div className="con-drop">
        <div className="con">
          {DEPTH.map((i) => (
            <i key={i} className="con-side" style={{ '--i': i } as React.CSSProperties} aria-hidden="true" />
          ))}
          <div className="con-face">
            <div className="con-bezel">
              <canvas
                ref={canvas}
                width={W}
                height={H}
                aria-hidden="true"
                onPointerMove={(e) => {
                  const p = world.current?.pointer
                  if (!p || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
                  p.x = (e.nativeEvent.offsetX / e.currentTarget.clientWidth) * W
                  p.y = (e.nativeEvent.offsetY / e.currentTarget.clientHeight) * H
                  p.on = true
                }}
                onPointerLeave={() => {
                  if (world.current) world.current.pointer.on = false
                }}
              />
              <p className="con-text" role="status">
                {project ? (
                  <>
                    <b>{project.name}</b> {project.description}
                  </>
                ) : (
                  'cada bloco é um projeto meu. anda até um deles.'
                )}
              </p>
            </div>

            <div className="con-keys">
              <div className="con-pad">
                <button className="pad-up" tabIndex={-1} aria-hidden="true" onPointerDown={() => world.current?.jump()} />
                <button className="pad-left" aria-label="andar pra esquerda" onClick={walk(-1)} {...holdProps('left')} />
                <button className="pad-right" aria-label="andar pra direita" onClick={walk(1)} {...holdProps('right')} />
                <button className="pad-down" tabIndex={-1} aria-hidden="true" {...holdProps('duck')} />
              </div>
              <div className="con-ab">
                <div className="con-key">
                  <button onClick={(e) => e.detail === 0 && world.current?.jump()} onPointerDown={() => world.current?.jump()} aria-label="B, pular">
                    B
                  </button>
                  {label('pula')}
                </div>
                <div className="con-key">
                  {project ? (
                    <a href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`A, abrir ${project.name} no github, em nova aba`}>
                      A
                    </a>
                  ) : (
                    <button onClick={() => world.current?.walkTo(1)} aria-label="A, ir até o próximo projeto">
                      A
                    </button>
                  )}
                  {label(project ? <>abre <ArrowUpRight size={12} aria-hidden="true" /></> : 'vai')}
                </div>
              </div>
            </div>

            <div className="con-foot" aria-hidden="true">
              <span>fabi.xd</span>
              <span className="con-grille" />
            </div>
          </div>
        </div>
      </div>
      <p className="stage-hint" aria-hidden="true">
        <kbd>←</kbd> <kbd>→</kbd> anda <kbd>x</kbd> pula <kbd>z</kbd> abre
      </p>
    </div>
  )
}
