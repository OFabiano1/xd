import { useEffect, useRef, useState } from 'react'

/** Colunas de `chibi-poses.webp`; a linha de baixo é a mesma pose com a cabeça um pixel pra baixo. */
const POSES = { frente: 0, esquerda: 1, direita: 2, piscando: 3 }
type Pose = keyof typeof POSES

/** Onde o cursor tá na tela, em x. O textarea não conta, então o texto é medido num espelho. */
function caretX(field: HTMLTextAreaElement) {
  const css = getComputedStyle(field)
  const mirror = document.createElement('div')
  for (const prop of ['font', 'letterSpacing', 'padding', 'border', 'boxSizing'] as const) mirror.style[prop] = css[prop]
  mirror.style.cssText += `;position:absolute;visibility:hidden;white-space:pre-wrap;overflow-wrap:break-word;width:${field.offsetWidth}px`
  mirror.textContent = field.value.slice(0, field.selectionStart)
  const caret = mirror.appendChild(document.createElement('span'))
  caret.textContent = '\u200b'
  document.body.append(mirror)
  const x = caret.offsetLeft
  mirror.remove()
  return field.getBoundingClientRect().left + x
}

/** Meu boneco. Acompanha o cursor, balança a cada letra, pisca quando a pessoa para e pula com "?". */
export function useBoneco() {
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const [pose, setPose] = useState<Pose>('frente')
  const [nod, setNod] = useState(false)
  const [hopping, setHopping] = useState(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const rest = () => {
    setNod(false)
    setPose('piscando')
    timer.current = window.setTimeout(() => setPose('frente'), 160)
  }

  const watch = (field: HTMLTextAreaElement, typed: string | null) => {
    window.clearTimeout(timer.current)
    const me = ref.current!.getBoundingClientRect()
    const x = caretX(field)
    setPose(x < me.left ? 'esquerda' : x > me.right ? 'direita' : 'frente')
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setNod((n) => !n)
    if (typed === '?') setHopping(true)
    timer.current = window.setTimeout(rest, 1200)
  }

  const boneco = (
    <div
      ref={ref}
      aria-hidden="true"
      className={hopping ? 'boneco hop' : 'boneco'}
      style={{ backgroundPosition: `${POSES[pose] * -48}px ${nod ? -66 : 0}px` }}
      onAnimationEnd={() => setHopping(false)}
    />
  )
  return { boneco, watch, hop: () => setHopping(true) }
}
