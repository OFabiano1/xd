import { Fragment, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTheme } from '../hooks/useTheme.tsx'
import { soundEnabled, setSoundEnabled, play } from '../lib/sounds.ts'
import { experience } from '../data/experience.ts'
import { projects, type Project } from '../data/projects.ts'
import { socials, contactEmail } from '../data/socials.ts'
import spotifyJson from '../data/spotify.json'
import type { SpotifyData } from '../types'
import Commits from '../components/Commits.tsx'
import Pet from '../components/Pet.tsx'
import Sticker from '../components/Sticker.tsx'
import { barcode } from '../pixel/barcode.ts'
import { Item, Pixels } from '../pixel/Pixels.tsx'
import { face } from '../pixel/sprites.ts'
import '../styles/home.css'

const spotify = spotifyJson as SpotifyData
// só aparece com dado real; o mock local não vira conteúdo
const listening = !spotify.isMocked && spotify.tracks.length > 0

const assets = `${import.meta.env.BASE_URL}assets/`

const code = barcode('FABI.XD')
// par, pra metade da faixa emendar na outra metade; comprida o bastante pra tela de 4k
const tape = 'clica onde não devia * '.repeat(40)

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

/** O fundo da página inteira. Começa parado pra quem pede menos movimento. */
function Backdrop({ playing }: { playing: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = video.current!
    el.muted = true // o react não escreve o atributo, e sem ele o autoplay é barrado
    if (playing) void el.play().catch(() => {}) // modo de pouca energia: fica no quadro parado
    else el.pause()
  }, [playing])
  return (
    <video ref={video} className="backdrop" poster={`${assets}fundo.webp`} loop muted playsInline preload={playing ? 'auto' : 'none'} aria-hidden="true" tabIndex={-1}>
      <source src={`${assets}fundo.webm`} type='video/webm; codecs="av01.0.08M.08"' />
      <source src={`${assets}fundo.mp4`} type="video/mp4" />
    </video>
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
  const [tab, setTab] = useState<'trabalho' | 'stack'>('trabalho')
  const [copied, setCopied] = useState('')
  const copyTimer = useRef(0)
  const [moving, setMoving] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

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

      <Backdrop playing={moving} />

      <header className="top">
        <nav aria-label="seções">
          <a href="#">início</a>
          <a href="#projetos">projetos</a>
          <a href="#contato">contato</a>
        </nav>
        <div>
          <button onClick={() => setMoving(!moving)}>
            {moving ? 'parar' : 'mexer'}
            <span className="sr-only"> o fundo</span>
          </button>
          <button onClick={toggleTheme} aria-label={`mudar pro tema ${theme === 'dark' ? 'claro' : 'escuro'}`}>
            {theme === 'dark' ? 'claro' : 'escuro'}
          </button>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="nome">
          <div className="who">
            <div>
              <Pet />
              <h1 id="nome">fabi</h1>
              <p>dev, criador, brasil</p>
              <ul className="go">
                {socials.map((s) => (
                  <li key={s.label}>
                    <Out href={s.href}>{s.label}</Out>
                  </li>
                ))}
              </ul>
            </div>
            <div className="photos">
              <img src={`${assets}olho.webp`} alt="close do olho do fabi, granulado em roxo" width={1080} height={630} />
              <img src={`${assets}flash.webp`} alt="foto estourada em roxo e azul, com um olho aceso no meio" width={560} height={560} />
            </div>
          </div>

          <p className="bio">
            faço site, bot, ferramenta e uns experimentos que quase sempre nascem de curiosidade. boa parte disso sai
            do <Out href="https://dsc.gg/axolotlbr">axolotl br</Out>, a comunidade que eu fundei em 2020 e cuido até
            hoje.
          </p>

          <Commits />

          <div className="tabs" id="trabalho">
            <button aria-pressed={tab === 'trabalho'} onClick={() => setTab('trabalho')}>trabalho</button>
            <span aria-hidden="true">/</span>
            <button aria-pressed={tab === 'stack'} onClick={() => setTab('stack')}>o que eu uso</button>
          </div>
          {tab === 'trabalho' ? (
            <ul className="jobs">
              {experience.map((e) => (
                <li key={e.company}>
                  <details>
                    <summary>
                      <b>{e.company.toLowerCase()}</b>
                      <span>{e.role}</span>
                      <span>{e.period}</span>
                    </summary>
                    <p>
                      {e.description}
                      {e.href && (
                        <>
                          {' '}
                          <Out href={e.href}>entrar</Out>
                        </>
                      )}
                    </p>
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <p className="stack">
              <b>c#</b> é a principal, pra app e ferramenta. <b>kotlin</b> quando é app de desktop, <b>python</b>{' '}
              quando é bot, automação ou script rápido. site é <b>typescript</b> e <b>react</b>, com o css escrito na
              mão. <b>elixir</b> é a curiosidade séria.
            </p>
          )}
          <Sticker src={`${assets}bomb.webp`} />
        </section>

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
      </main>

      <div className={moving ? 'tape' : 'tape still'} aria-hidden="true">
        <p>{tape}</p>
        <p>{tape}</p>
      </div>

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
