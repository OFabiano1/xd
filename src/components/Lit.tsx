import { Children, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

/** Parágrafo que acende palavra por palavra conforme entra na tela. Negrito e link acendem inteiros. */
export default function Lit({ children }: { children: ReactNode }) {
  const el = useRef<HTMLParagraphElement>(null)
  const parts = Children.toArray(children).flatMap((c): ReactNode[] => (typeof c === 'string' ? (c.match(/\S+\s*|\s+/g) ?? []) : [c]))
  const total = parts.length
  const [lit, setLit] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setLit(total)
    const update = () => {
      const r = el.current!.getBoundingClientRect()
      const vh = window.innerHeight
      // começa quando o topo aparece e termina com o pé um pouco acima da borda de baixo
      const done = (vh - r.top) / (r.height + vh * 0.03)
      setLit(Math.round(total * Math.min(1, Math.max(0, done))))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [total])

  return (
    <p className="lit" ref={el}>
      {parts.map((part, i) => (
        <span key={i} className={i < lit ? 'on' : undefined}>
          {part}
        </span>
      ))}
    </p>
  )
}
