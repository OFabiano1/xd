import { useEffect, useRef, useState } from 'react'

export interface RailItem {
  id: string
  title: string
}

/** Tracinhos na lateral: um por seção, com o nome no hover ou no foco. Só em tela larga. */
export default function Rail({ items }: { items: RailItem[] }) {
  const [current, setCurrent] = useState(items[0].id)
  // quem clicou manda até rolar de novo: no fim da página a seção pode não chegar no topo
  const picked = useRef(false)

  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      if (picked.current) return
      const doc = document.documentElement
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= doc.scrollHeight - 4
      const passed = items.filter(({ id }) => {
        const el = document.getElementById(id)
        return el && el.getBoundingClientRect().top < window.innerHeight * 0.35
      })
      const seen = atEnd ? items : passed
      setCurrent((seen[seen.length - 1] ?? items[0]).id)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    const release = () => {
      picked.current = false
    }
    const inputs = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
    read()
    inputs.forEach((n) => window.addEventListener(n, release, { passive: true }))
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      inputs.forEach((n) => window.removeEventListener(n, release))
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [items])

  return (
    <nav className="rail" aria-label="seções">
      {items.map(({ id, title }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={id === current ? 'location' : undefined}
          onClick={() => {
            picked.current = true
            setCurrent(id)
          }}
        >
          <span>{title}</span>
        </a>
      ))}
    </nav>
  )
}
