import { useEffect, useRef, useState } from 'react'

/** Texto que acende palavra por palavra conforme a página rola. */
export default function Lit({ text }: { text: string }) {
  const el = useRef<HTMLParagraphElement>(null)
  const words = text.split(' ')
  const [lit, setLit] = useState(0)

  useEffect(() => {
    const total = text.split(' ').length
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setLit(total)
    const update = () => {
      const r = el.current!.getBoundingClientRect()
      const vh = window.innerHeight
      // começa quando o texto entra e termina quando o pé dele passa de 88% da tela
      const from = vh * 0.95
      const to = vh * 0.88 - r.height
      setLit(Math.round(total * Math.min(1, Math.max(0, (from - r.top) / (from - to)))))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [text])

  return (
    <p className="lit" ref={el}>
      {words.map((w, i) => (
        <span key={i} className={i < lit ? 'on' : undefined}>
          {w}{' '}
        </span>
      ))}
    </p>
  )
}
