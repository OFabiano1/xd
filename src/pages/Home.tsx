import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowUpRight, Check, Copy, Github, Mail, Moon, Sun, Volume2, VolumeX } from 'lucide-react'
import EyeBanner from '../components/EyeBanner.tsx'
import Rail from '../components/Rail.tsx'
import type { RailItem } from '../components/Rail.tsx'
import { useTheme } from '../hooks/useTheme.tsx'
import { soundEnabled, setSoundEnabled, play } from '../lib/sounds.ts'
import { experience } from '../data/experience.ts'
import { projects } from '../data/projects.ts'
import { stack } from '../data/stack.ts'
import { socials, contactEmail } from '../data/socials.ts'
import spotifyJson from '../data/spotify.json'
import type { SpotifyData } from '../types'
import '../styles/home.css'

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`

const spotify = spotifyJson as SpotifyData
// só aparece com dado real; o mock local não vira conteúdo
const listening = !spotify.isMocked && spotify.tracks.length > 0

const featured = projects.filter((p) => p.image).sort((a, b) => a.name.localeCompare(b.name))
const others = projects.filter((p) => !p.image)

const sections: RailItem[] = [
  { id: 'inicio', title: 'início' },
  { id: 'trabalho', title: 'trabalho' },
  { id: 'projetos', title: 'projetos' },
  { id: 'stack', title: 'o que eu uso' },
  ...(listening ? [{ id: 'ouvindo', title: 'ouvindo' }] : []),
  { id: 'contato', title: 'onde me achar' },
]

function Section({ id, children }: { id: string; children: ReactNode }) {
  const n = sections.findIndex((s) => s.id === id)
  return (
    <section id={id} className="block" aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="block-title">
        <span className="block-n" aria-hidden="true">{String(n).padStart(2, '0')}.</span>
        {sections[n].title}
      </h2>
      <div className="block-body">{children}</div>
    </section>
  )
}

function Out({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  )
}

function CopyEmail({ className }: { className: string }) {
  const [state, setState] = useState<'' | 'copiado' | 'não deu'>('')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setState('copiado')
    } catch {
      setState('não deu')
    }
    window.setTimeout(() => setState(''), 2000)
  }

  return (
    <>
      <button className={className} onClick={copy} aria-label="copiar email" title={state || 'copiar email'}>
        {state === 'copiado' ? <Check size={16} /> : <Copy size={16} />}
        {state && <span className="copy-tip" aria-hidden="true">{state}</span>}
      </button>
      <span className="sr-only" role="status">{state}</span>
    </>
  )
}

/** Meu boneco, em pé na borda do banner. Clicou, ele pula. */
function Chibi() {
  const [hop, setHop] = useState(false)
  return (
    <button className="chibi" onClick={() => setHop(true)} aria-label="boneco do fabi em pixel, clica que ele pula">
      <img
        src={asset('chibi.webp')}
        alt=""
        width={576}
        height={792}
        className={hop ? 'hop' : undefined}
        onAnimationEnd={() => setHop(false)}
      />
    </button>
  )
}

function Stack() {
  const [picked, setPicked] = useState('Elixir')
  const note = stack.find((s) => s.name === picked)?.note
  return (
    <>
      <ul className="chips">
        {stack.map((s) => (
          <li key={s.name}>
            <button aria-pressed={s.name === picked} onClick={() => setPicked(s.name)}>
              {s.name}
            </button>
          </li>
        ))}
      </ul>
      <p className="chip-note" role="status">
        <span>{picked}</span> {note}
      </p>
    </>
  )
}

const clock = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Sao_Paulo',
})

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 10_000)
    return () => window.clearInterval(t)
  }, [])
  return <time dateTime={now.toISOString()}>{clock.format(now)}</time>
}

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const [sound, setSound] = useState(soundEnabled)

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

  const openTerminal = () => window.dispatchEvent(new CustomEvent('fabi:terminal:open'))

  return (
    <div className="page">
      <a className="skip" href="#main">pular pro conteúdo</a>
      <Rail items={sections} />

      <div className="sheet">
        <main id="main" tabIndex={-1}>
          <section id="inicio" className="intro">
            <EyeBanner src={asset('olho.webp')} alt="close do olho do fabi, granulado, em tinta roxa" />

            <div className="intro-head">
              <Chibi />
              <div className="intro-name">
                <h1>oi, eu sou o fabi.</h1>
                <p>dev e criador</p>
              </div>
              <div className="intro-ctl">
                <button onClick={toggleSound} aria-label="som do site" aria-pressed={sound} title={sound ? 'som ligado' : 'som desligado'}>
                  {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </button>
                <button
                  onClick={toggleTheme}
                  aria-label={`tema ${theme === 'dark' ? 'escuro' : 'claro'}, trocar`}
                  title="trocar o tema"
                >
                  {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                </button>
              </div>
            </div>

            <div className="intro-text">
              <p>
                faço site, bot, ferramenta e uns experimentos que quase sempre nascem de curiosidade.
                tenho mania de detalhe: quanto a página demora pra abrir, como ela fica no escuro, o
                que acontece quando alguém clica onde não devia.
              </p>
              <p className="muted">
                boa parte disso sai do <Out href="https://dsc.gg/axolotlbr">axolotl br</Out>, a
                comunidade que eu fundei em 2020 e cuido até hoje.
              </p>
            </div>

            <div className="actions">
              <div className="split">
                <a href={`mailto:${contactEmail}`}>
                  <Mail size={16} aria-hidden="true" /> mandar email
                </a>
                <CopyEmail className="split-copy" />
              </div>
              <Out className="btn" href="https://github.com/OFabiano1">
                <Github size={16} aria-hidden="true" /> github
              </Out>
              <button className="btn btn-term" onClick={openTerminal}>
                <span aria-hidden="true">&gt;_</span> abrir o terminal
              </button>
            </div>
          </section>

          <Section id="trabalho">
            <ul className="jobs">
              {experience.map((e) => (
                <li key={e.company}>
                  <p className="job-when">{e.period}</p>
                  <div className="job-what">
                    <h3>
                      {e.href ? <Out href={e.href}>{e.company.toLowerCase()}</Out> : e.company.toLowerCase()}
                      <span className="muted"> · {e.role}</span>
                    </h3>
                    <p className="muted">{e.description}</p>
                    <ul className="tech" aria-label="tecnologias">
                      {e.tech.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="projetos">
            {featured.map((p) => (
              <article className="feat" key={p.name}>
                <a className="feat-pic" href={p.href} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
                  <img
                    src={asset(p.image!.file)}
                    alt={p.image!.alt}
                    width={p.image!.width}
                    height={p.image!.height}
                    loading="lazy"
                  />
                </a>
                <div>
                  <h3>{p.name}</h3>
                  <p className="muted">{p.description}</p>
                  <Out className="btn btn-sm" href={p.href}>
                    ver no github <ArrowUpRight size={14} aria-hidden="true" />
                  </Out>
                </div>
              </article>
            ))}
            <ul className="cards">
              {others.map((p) => (
                <li key={p.name}>
                  <Out href={p.href}>
                    <strong>
                      {p.name} <ArrowUpRight size={14} aria-hidden="true" />
                    </strong>
                    <span className="muted">{p.description}</span>
                  </Out>
                </li>
              ))}
            </ul>
            <p className="note">
              <Out href="https://github.com/OFabiano1?tab=repositories">o resto tá no github</Out>
            </p>
          </Section>

          <Section id="stack">
            <p>
              c# é a principal, pra app e ferramenta. kotlin quando é app de desktop, python quando é
              bot, automação ou script rápido. site é typescript e react, com o css escrito na mão.
            </p>
            <Stack />
          </Section>

          {listening && (
            <Section id="ouvindo">
              <ul className="rows">
                {spotify.tracks.slice(0, 3).map((t, i) => (
                  <li key={`${t.name}-${i}`}>
                    <Out href={t.url}>{t.name.toLowerCase()}</Out>
                    <span className="row-side">{t.artist.toLowerCase()}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section id="contato">
            <ul className="rows">
              {socials.map((s) => (
                <li key={s.label}>
                  <Out href={s.href}>{s.label}</Out>
                  <span className="row-side">{s.handle}</span>
                </li>
              ))}
              <li>
                <a href={`mailto:${contactEmail}`}>email</a>
                <span className="row-side">
                  {contactEmail}
                  <CopyEmail className="row-copy" />
                </span>
              </li>
            </ul>
            <p className="note">
              se for mandar mensagem, manda a pergunta junto, não só um "oi". o{' '}
              <Out href="https://nohello.net/pt-br/">nohello.net</Out> explica melhor que eu.
            </p>
          </Section>
        </main>

        <footer className="foot">
          <span>são <Clock /> em brasília</span>
          <a href="#lab">lab</a>
          <span>© {new Date().getFullYear()} fabi.xd</span>
        </footer>
      </div>
    </div>
  )
}
