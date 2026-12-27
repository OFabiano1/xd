import { useState } from 'react'
import type { FormEvent, KeyboardEvent, ReactNode } from 'react'
import { Button, Textarea } from 'prism'
import { contactEmail } from '../data/socials.ts'

// só cumprimento, sem pergunta nenhuma: "oi", "eae mano", "bom dia, tudo bem?"
const HELLO =
  /^(oi+e?|ol[aá]+|opa+|e+a+[ei]*|e a[ií]|al[oô]|salve+|fala+|hey+|hello|hi|bom dia|boa tarde|boa noite|tudo (bem|bom|certo)|td bem|blz|beleza|de boa|mano|cara|fabi|fabiano)$/

export function onlyHello(text: string) {
  const parts = text
    .toLowerCase()
    .replace(/[^\p{L}\s,.!?]/gu, '')
    .split(/[,.!?\n]+/)
    .map((p) => p.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
  const greets = (p: string): boolean => {
    if (HELLO.test(p)) return true
    // "oi fabi tudo bem": tenta casar em pedaços de uma ou duas palavras
    const words = p.split(' ')
    for (const n of [1, 2]) {
      if (words.length > n && HELLO.test(words.slice(0, n).join(' ')) && greets(words.slice(n).join(' '))) return true
    }
    return false
  }
  return parts.every(greets)
}

/** O campo da abertura. O texto vai pro app de email da pessoa; nada passa por servidor. */
export default function Recado() {
  const [text, setText] = useState('')
  const [answer, setAnswer] = useState<ReactNode>(null)
  const [hop, setHop] = useState(false)

  const send = () => {
    const body = text.trim()
    if (!body) {
      setAnswer('tá vazio. escreve alguma coisa aí.')
      return
    }
    if (onlyHello(body)) {
      setHop(true)
      setAnswer(
        <>
          oi! e a pergunta? manda junto que a gente pula uma mensagem. o{' '}
          <a href="https://nohello.net/pt-br/" target="_blank" rel="noopener noreferrer">
            nohello.net<span className="sr-only"> (abre em nova aba)</span>
          </a>{' '}
          explica melhor que eu.
        </>,
      )
      return
    }
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent('recado pelo site')}&body=${encodeURIComponent(body)}`
    setAnswer(
      <>
        abri seu email com o texto pronto, falta só enviar. se não abriu, meu endereço é <b>{contactEmail}</b>.
      </>,
    )
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      send()
    }
  }

  return (
    <form className="recado" onSubmit={onSubmit} onKeyDown={onKeyDown}>
      <img
        src={`${import.meta.env.BASE_URL}assets/chibi.webp`}
        alt=""
        width={48}
        height={66}
        className={hop ? 'recado-eu hop' : 'recado-eu'}
        onAnimationEnd={() => setHop(false)}
      />
      <Textarea
        label="manda um recado"
        value={text}
        onChange={setText}
        rows={3}
        placeholder="como você fez o comet baixar do tiktok?"
      />
      <div className="recado-foot">
        <p className="recado-answer" role="status">
          {answer ?? 'abre no seu email, já escrito. só não vale mandar "oi" e sumir.'}
        </p>
        <Button type="submit" label="mandar" />
      </div>
    </form>
  )
}
