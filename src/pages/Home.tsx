import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTheme } from '../hooks/useTheme.tsx'
import { soundEnabled, setSoundEnabled, play } from '../lib/sounds.ts'
import { experience } from '../data/experience.ts'
import { projects } from '../data/projects.ts'
import { socials, contactEmail } from '../data/socials.ts'
import spotifyJson from '../data/spotify.json'
import type { SpotifyData } from '../types'
import { panel } from '../panel/engine.ts'
import Panel, { DotIcon, DotText } from '../panel/Panel.tsx'
import '../styles/home.css'

const spotify = spotifyJson as SpotifyData
// só aparece com dado real; o mock local não vira conteúdo
const listening = !spotify.isMocked && spotify.tracks.length > 0

/** Apontar ou focar mostra a cena no painel; sair devolve a tela pro axolote. */
let leaving = 0
const onPanel = (what: string) => {
  const show = () => {
    window.clearTimeout(leaving)
    panel.show(what)
  }
  const hide = () => {
    window.clearTimeout(leaving)
    leaving = window.setTimeout(() => panel.clear(), 160)
  }
  return {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === 'mouse' && show(),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === 'mouse' && hide(),
    onFocus: (e: React.FocusEvent) => e.target.matches(':focus-visible') && show(),
    onBlur: hide,
  }
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="block" aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`}>{title}</h2>
      {children}
    </section>
  )
}

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  )
}

const clock = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })

function Clock() {
  const [time, setTime] = useState(() => clock.format(new Date()))
  useEffect(() => {
    const id = window.setInterval(() => setTime(clock.format(new Date())), 5000)
    return () => window.clearInterval(id)
  }, [])
  return <time>{time}</time>
}

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const [sound, setSound] = useState(soundEnabled)
  const [copied, setCopied] = useState('')
  const copyTimer = useRef(0)

  // o terminal também liga e desliga o som
  useEffect(() => {
    const sync = () => setSound(soundEnabled())
    window.addEventListener('fabi:sound:change', sync)
    return () => window.removeEventListener('fabi:sound:change', sync)
  }, [])

  const toggleSound = () => {
    setSoundEnabled(!sound)
    if (!sound) play('blip')
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setCopied('copiado')
    } catch {
      setCopied('não deu')
    }
    window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(''), 2000)
  }

  return (
    <div className="page">
      <a className="skip" href="#main">pular pro conteúdo</a>

      <header className="top">
        <a href="#" className="top-name" aria-label="fabi.xd, voltar pro topo">
          <DotText text="fabi.xd" />
        </a>
        <div className="top-ctl">
          <button onClick={toggleSound}>
            som: {sound ? 'on' : 'off'}
          </button>
          <button onClick={toggleTheme} aria-label={`tema ${theme === 'dark' ? 'escuro' : 'claro'}, trocar`}>
            tema: {theme === 'dark' ? 'escuro' : 'claro'}
          </button>
        </div>
      </header>

      <Panel />

      <div className="col">
        <main id="main" tabIndex={-1}>
          <section className="intro">
            <h1 {...onPanel('olho')}>
              oi, eu sou <br />o fabi.
            </h1>
            <p>
              sou <b>dev e criador</b>. faço <b>site</b>, <b>bot</b>, <b>ferramenta</b> e uns experimentos que
              quase sempre nascem de curiosidade. tenho <b>mania de detalhe</b>: quanto a página demora pra
              abrir, como ela fica no escuro, o que acontece quando alguém clica onde não devia.
            </p>
            <p>
              boa parte disso sai do{' '}
              <span {...onPanel('axolotl br')}>
                <Out href="https://dsc.gg/axolotlbr">axolotl br</Out>
              </span>
              , a comunidade que eu fundei em 2020 e cuido até hoje.
            </p>
          </section>

          <Section id="projetos" title="projetos">
            <ul className="projects">
              {projects.map((p) => (
                <li key={p.name}>
                  <a href={p.href} target="_blank" rel="noopener noreferrer" {...onPanel(p.name)}>
                    <DotIcon name={p.name} />
                    <span>
                      <b>{p.name}</b>
                      <span className="desc">{p.description}</span>
                    </span>
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="note">
              <Out href="https://github.com/OFabiano1?tab=repositories">o resto tá no github</Out>
            </p>
          </Section>

          <Section id="trabalho" title="trabalho">
            <ul className="jobs">
              {experience.map((e) => (
                <li key={e.company}>
                  <div className="job-head">
                    <b>
                      {e.href ? (
                        <span {...onPanel(e.company.toLowerCase())}>
                          <Out href={e.href}>{e.company.toLowerCase()}</Out>
                        </span>
                      ) : (
                        e.company.toLowerCase()
                      )}
                    </b>
                    <span>{e.period}</span>
                  </div>
                  <p>
                    {e.role}. {e.description}
                  </p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="stack" title="o que eu uso">
            <p>
              <b>c#</b> é a principal, pra app e ferramenta. <b>kotlin</b> quando é app de desktop,{' '}
              <b>python</b> quando é bot, automação ou script rápido. site é <b>typescript</b> e{' '}
              <b>react</b>, com o css escrito na mão. <b>elixir</b> é a curiosidade séria.
            </p>
          </Section>

          {listening && (
            <Section id="ouvindo" title="ouvindo">
              <ul className="rows">
                {spotify.tracks.slice(0, 3).map((t, i) => (
                  <li key={`${t.name}-${i}`} {...onPanel('ouvindo')}>
                    <Out href={t.url}>{t.name.toLowerCase()}</Out>
                    <span>{t.artist.toLowerCase()}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section id="contato" title="onde me achar">
            <ul className="rows">
              {socials.map((s) => (
                <li key={s.label} {...onPanel(s.label)}>
                  <Out href={s.href}>{s.label}</Out>
                  <span>{s.handle}</span>
                </li>
              ))}
              <li {...onPanel('email')}>
                <a href={`mailto:${contactEmail}`}>email</a>
                <span>
                  {contactEmail}
                  <button className="copy" onClick={copyEmail} aria-label="copiar email">
                    {copied || 'copiar'}
                  </button>
                  <span className="sr-only" role="status">{copied}</span>
                </span>
              </li>
            </ul>
            <p className="note">
              aqui são <Clock />, hora de brasília. se for mandar mensagem, manda a pergunta junto, não só um
              "oi". o <Out href="https://nohello.net/pt-br/">nohello.net</Out> explica melhor que eu.
            </p>
          </Section>
        </main>

        <footer className="foot">
          <span>© {new Date().getFullYear()} fabi.xd</span>
          <button onClick={() => window.dispatchEvent(new CustomEvent('fabi:terminal:open'))}>
            terminal (ctrl + `)
          </button>
          <a href="#lab">lab</a>
        </footer>
      </div>
    </div>
  )
}
