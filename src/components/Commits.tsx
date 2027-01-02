import { useEffect, useRef, useState } from 'react'
import githubJson from '../data/github.json'
import type { GithubData } from '../types'

const github = githubJson as GithubData
// a cópia local só serve pro dev; no ar, só dado que o deploy buscou
const real = !github.sample || import.meta.env.DEV

const CELL = 10
const STEP = 12
const TOP = 18

// corta os dias com commit em quatro partes iguais, parecido com o que o GitHub faz
const active = github.counts.filter(Boolean).sort((a, b) => a - b)
const cuts = [0.25, 0.5, 0.75].map((q) => active[Math.floor(active.length * q)])
const level = (n: number) => (n === 0 ? 0 : 1 + cuts.filter((c) => n > c).length)

const start = Date.parse(`${github.from}T00:00:00Z`)
const dateOf = (i: number) => new Date(start + i * 86_400_000)
const day = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const month = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' })

const weeks = Math.ceil(github.counts.length / 7)
const months = Array.from({ length: weeks }, (_, w) => ({ w, d: dateOf(w * 7) }))
  .filter(({ w, d }) => w < weeks - 2 && d.getUTCDate() <= 7)
  .map(({ w, d }) => ({ x: w * STEP, name: month.format(d).replace('.', '') }))

const plural = (n: number) => `${n === 0 ? 'nenhuma' : n.toLocaleString('pt-BR')} ${n > 1 ? 'contribuições' : 'contribuição'}`

export default function Commits() {
  const [over, setOver] = useState<number | null>(null)
  const scroller = useRef<HTMLDivElement>(null)

  // no celular o ano não cabe: começa no fim, que é onde tá o recente
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [])

  if (!real || !active.length) return null
  return (
    <div className="commits">
      <div className="commits-scroll" ref={scroller}>
        <svg
          viewBox={`0 0 ${weeks * STEP - (STEP - CELL)} ${TOP + 7 * STEP - (STEP - CELL)}`}
          role="img"
          aria-label={`${plural(github.total)} no GitHub no último ano`}
          onPointerOver={(e) => {
            const i = (e.target as SVGElement).dataset.i
            setOver(i ? Number(i) : null)
          }}
          onPointerLeave={() => setOver(null)}
        >
          {months.map((m) => (
            <text key={m.x} x={m.x} y={10}>
              {m.name}
            </text>
          ))}
          {github.counts.map((n, i) => (
            <rect
              key={i}
              data-i={i}
              className={`l${level(n)}`}
              x={Math.floor(i / 7) * STEP}
              y={TOP + (i % 7) * STEP}
              width={CELL}
              height={CELL}
            />
          ))}
        </svg>
      </div>
      <p>
        {over === null ? (
          <>
            {plural(github.total)} no <a href="https://github.com/OFabiano1" target="_blank" rel="noopener noreferrer">github<span className="sr-only"> (abre em nova aba)</span></a> no último ano
          </>
        ) : (
          `${plural(github.counts[over])} em ${day.format(dateOf(over))}`
        )}
      </p>
    </div>
  )
}
