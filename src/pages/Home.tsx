import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Copy, Moon, Sun, Volume2, VolumeX } from 'lucide-react'
import { Button } from 'prism'
import Recado from '../components/Recado.tsx'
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

const sections = [
  { id: 'inicio', title: 'início' },
  { id: 'trabalho', title: 'trabalho' },
  { id: 'projetos', title: 'projetos' },
  { id: 'stack', title: 'o que eu uso' },
  ...(listening ? [{ id: 'ouvindo', title: 'ouvindo' }] : []),
  { id: 'contato', title: 'onde me achar' },
]

function Section({ id, children }: { id: string; children: ReactNode }) {
  const n = sections.findIndex((s) => s.id === id)
  const next = sections[n + 1]
  return (
    <section id={id} className="block" aria-labelledby={`${id}-t`}>
      {/* a faixa gruda no topo enquanto a seção tá na tela e leva pra próxima */}
      <div className="block-title">
        <h2 id={`${id}-t`}>
          <span className="block-n" aria-hidden="true">{String(n).padStart(2, '0')}.</span>
          {sections[n].title}
        </h2>
        <a href={next ? `#${next.id}` : '#inicio'}>
          {next ? next.title : 'pro começo'}
          {next ? <ArrowDown size={14} aria-hidden="true" /> : <ArrowUp size={14} aria-hidden="true" />}
        </a>
      </div>
      <div className="block-body">{children}</div>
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

function CopyEmail() {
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
      <button className="row-copy" onClick={copy} aria-label="copiar email" title={state || 'copiar email'}>
        {state === 'copiado' ? <Check size={16} /> : <Copy size={16} />}
        {state && <span className="copy-tip" aria-hidden="true">{state}</span>}
      </button>
      <span className="sr-only" role="status">{state}</span>
    </>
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

      <div className="sheet">
        <main id="main" tabIndex={-1}>
          <section id="inicio" className="intro">
            <div className="intro-bar">
              <span>fabi.xd</span>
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

            <div className="intro-main">
              <h1>oi, eu sou o fabi.</h1>
              <div className="intro-text">
                <p>
                  quase tudo que eu faço começa com um "será que dá?". às vezes dá, e vira site, bot
                  ou ferramenta.
                </p>
                <p>
                  em 2020 deu no <Out href="https://dsc.gg/axolotlbr">axolotl br</Out>, uma comunidade
                  de quem joga, cria e vive na internet. cuido dela até hoje.
                </p>
                <p>
                  reparo em coisa que ninguém pediu pra reparar, tipo o segundo a mais que a página
                  demora ou o clique onde não devia.
                </p>
              </div>
              <Recado />
              <p className="actions">
                <Out href="https://github.com/OFabiano1">github</Out>
                <button onClick={openTerminal}>terminal</button>
              </p>
            </div>

            {/* a segunda cópia tem o grão fora do lugar; o vai e vem entre as duas mexe a tinta */}
            <div className="retrato">
              <svg width="0" height="0" aria-hidden="true">
                <filter id="grao" x="0" y="0" width="100%" height="100%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" />
                  <feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </svg>
              <img
                src={asset('retrato.webp')}
                alt="meu rosto bem de perto, granulado, em tinta roxa"
                width={900}
                height={1320}
              />
              <img className="retrato-grao" src={asset('retrato.webp')} alt="" width={900} height={1320} />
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
                  <Button
                    label="ver no github"
                    ariaLabel={`ver ${p.name} no github, em nova aba`}
                    icon={ArrowUpRight}
                    iconPosition="end"
                    variant="outline"
                    size="sm"
                    href={p.href}
                    external
                  />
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
              c# é a principal, uso pra app e ferramenta. kotlin entra quando é app de desktop e
              python quando é bot ou script rápido. site eu faço em typescript e react, com o css
              escrito na mão.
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
                  <CopyEmail />
                </span>
              </li>
            </ul>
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
