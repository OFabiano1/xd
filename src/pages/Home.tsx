import { Fragment, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTheme } from '../hooks/useTheme.tsx'
import { soundEnabled, setSoundEnabled, play } from '../lib/sounds.ts'
import { experience } from '../data/experience.ts'
import { projects, type Project } from '../data/projects.ts'
import { socials, contactEmail } from '../data/socials.ts'
import spotifyJson from '../data/spotify.json'
import type { SpotifyData } from '../types'
import { barcode } from '../pixel/barcode.ts'
import { Eye, Horizon } from '../pixel/Dither.tsx'
import { Item, Pixels } from '../pixel/Pixels.tsx'
import { pond } from '../pixel/pond.ts'
import { face, star } from '../pixel/sprites.ts'
import '../styles/home.css'

const spotify = spotifyJson as SpotifyData
// só aparece com dado real; o mock local não vira conteúdo
const listening = !spotify.isMocked && spotify.tracks.length > 0

const code = barcode('FABI.XD')

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  )
}

function Product({ project }: { project: Project }) {
  const [on, setOn] = useState(false)
  return (
    <li>
      <a
        href={project.href}
        target="_blank"
        rel="noopener noreferrer"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(true)}
        onPointerLeave={() => setOn(false)}
        onFocus={() => setOn(true)}
        onBlur={() => setOn(false)}
      >
        <Item name={project.name} playing={on} />
        <b>{project.name}</b>
        <span className="item-desc">{project.description}</span>
        <span className="sr-only"> (abre em nova aba)</span>
      </a>
    </li>
  )
}

const format = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZone: 'America/Sao_Paulo',
})

function Clock() {
  const [time, setTime] = useState(() => format.format(new Date()))
  useEffect(() => {
    const id = window.setInterval(() => setTime(format.format(new Date())), 1000)
    return () => window.clearInterval(id)
  }, [])
  return <time>{time}</time>
}

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const [sound, setSound] = useState(soundEnabled)
  const [copied, setCopied] = useState('')
  const copyTimer = useRef(0)
  const water = useRef<HTMLCanvasElement>(null)
  const hero = useRef<HTMLDivElement>(null)

  useEffect(() => pond.setTheme(theme), [theme])
  useEffect(() => {
    const off = pond.mount(water.current!, [...hero.current!.querySelectorAll<HTMLElement>('.brand, nav, .intro > *, .feed')])
    const d = new Date()
    // primeira semana do ano: o número novo aparece no fundo do lago
    if (d.getMonth() === 0 && d.getDate() <= 7) pond.say(String(d.getFullYear()), 7)
    return off
  }, [])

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

      <div className="hero" ref={hero}>
        <canvas
          ref={water}
          className="water"
          role="img"
          aria-label="um lago escuro visto de cima, com axolotes em pixel nadando"
        />
        <header className="top">
          <a href="#" className="brand" aria-label="fabi.xd, voltar pro topo">
            <Pixels sprite={star} />
            <span>fabi.xd</span>
          </a>
          <nav aria-label="seções">
            <a href="#projetos">projetos</a>
            <a href="#trabalho">trabalho</a>
            <a href="#contato">contato</a>
            <button onClick={toggleTheme} aria-label={`mudar pro tema ${theme === 'dark' ? 'claro' : 'escuro'}`}>
              {theme === 'dark' ? 'claro' : 'escuro'}
            </button>
          </nav>
        </header>

        <div className="intro">
          <h1>oi, eu sou o fabi.</h1>
          <p>
            sou dev e criador. faço site, bot, ferramenta e uns experimentos que quase sempre nascem de
            curiosidade. tenho mania de detalhe: quanto a página demora pra abrir, como ela fica no escuro, o que
            acontece quando alguém clica onde não devia.
          </p>
          <p>
            boa parte disso sai do <Out href="https://dsc.gg/axolotlbr">axolotl br</Out>, a comunidade que eu
            fundei em 2020 e cuido até hoje.
          </p>
        </div>
        <button className="feed" onClick={() => pond.feed()}>jogar comida</button>
      </div>

      <main id="main" tabIndex={-1}>
        <section id="projetos" aria-labelledby="projetos-t">
          <h2 id="projetos-t">projetos</h2>
          <ul className="shop">
            {projects.map((p) => (
              <Product key={p.name} project={p} />
            ))}
          </ul>
          <p className="rest">
            <Out href="https://github.com/OFabiano1?tab=repositories">o resto tá no github</Out>
          </p>
        </section>

        <div className="about">
          <Eye theme={theme} />
          <div>
            <section id="trabalho" aria-labelledby="trabalho-t">
              <h2 id="trabalho-t">trabalho</h2>
              <ul className="jobs">
                {experience.map((e) => (
                  <li key={e.company}>
                    <div className="job-head">
                      <b>{e.href ? <Out href={e.href}>{e.company.toLowerCase()}</Out> : e.company.toLowerCase()}</b>
                      <span>{e.period}</span>
                    </div>
                    <p>
                      {e.role}. {e.description}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section id="stack" aria-labelledby="stack-t">
              <h2 id="stack-t">o que eu uso</h2>
              <p>
                <b>c#</b> é a principal, pra app e ferramenta. <b>kotlin</b> quando é app de desktop, <b>python</b>{' '}
                quando é bot, automação ou script rápido. site é <b>typescript</b> e <b>react</b>, com o css escrito
                na mão. <b>elixir</b> é a curiosidade séria.
              </p>
            </section>

            {listening && (
              <section id="ouvindo" aria-labelledby="ouvindo-t">
                <h2 id="ouvindo-t">ouvindo</h2>
                <ul className="tracks">
                  {spotify.tracks.slice(0, 3).map((t, i) => (
                    <li key={`${t.name}-${i}`}>
                      <Out href={t.url}>{t.name.toLowerCase()}</Out>, {t.artist.toLowerCase()}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </main>

      <Horizon theme={theme} />

      <footer className="foot" id="contato">
        <div className="mail">
          <p>
            manda a pergunta junto, não só um "oi". o <Out href="https://nohello.net/pt-br/">nohello.net</Out>{' '}
            explica melhor que eu.
          </p>
          <a className="mail-to" href={`mailto:${contactEmail}`}>
            {contactEmail.split(/(?=@)/).map((part) => (
              <Fragment key={part}>
                {part}
                <wbr />
              </Fragment>
            ))}
          </a>
          <button onClick={copyEmail}>{copied || 'copiar email'}</button>
          <span className="sr-only" role="status">{copied}</span>
        </div>

        <ul className="links">
          {socials.map((s) => (
            <li key={s.label}>
              <Out href={s.href}>{s.label}</Out>
              <span>{s.handle}</span>
            </li>
          ))}
        </ul>

        <div className="sign">
          <Pixels sprite={face} className="face" />
          <p className="clock">
            <Clock />
            <br />
            brasília
          </p>
          <svg className="bars" viewBox={`-10 0 ${code.width + 20} 1`} preserveAspectRatio="none" role="img" aria-label="código de barras que diz fabi.xd">
            <path d={code.d} fill="currentColor" shapeRendering="crispEdges" />
          </svg>
        </div>

        <div className="fine">
          <span>© {new Date().getFullYear()} fabi.xd</span>
          <button onClick={toggleSound}>som: {sound ? 'on' : 'off'}</button>
          <button onClick={() => window.dispatchEvent(new CustomEvent('fabi:terminal:open'))}>terminal (ctrl + `)</button>
          <a href="#lab">lab</a>
        </div>
      </footer>
    </div>
  )
}
