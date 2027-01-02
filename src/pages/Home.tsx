import { Fragment, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTheme } from '../hooks/useTheme.tsx'
import { soundEnabled, setSoundEnabled, play } from '../lib/sounds.ts'
import { experience } from '../data/experience.ts'
import { projects } from '../data/projects.ts'
import { socials, contactEmail } from '../data/socials.ts'
import spotifyJson from '../data/spotify.json'
import type { SpotifyData } from '../types'
import { barcode } from '../pixel/barcode.ts'
import { Eye } from '../pixel/Eye.tsx'
import { Pixels } from '../pixel/Pixels.tsx'
import { face, star } from '../pixel/sprites.ts'
import '../styles/home.css'

const spotify = spotifyJson as SpotifyData
// só aparece com dado real; o mock local não vira conteúdo
const listening = !spotify.isMocked && spotify.tracks.length > 0

const assets = `${import.meta.env.BASE_URL}assets/`
const featured = projects.filter((p) => p.image).sort((a, b) => a.name.localeCompare(b.name))
const others = projects.filter((p) => !p.image)

const code = barcode('FABI.XD')

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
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

      <div className="hero">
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
        <button className="still" onClick={() => setMoving(!moving)}>
          {moving ? 'parar o fundo' : 'mexer o fundo'}
        </button>
      </div>

      <main id="main" tabIndex={-1}>
        <section id="projetos" aria-labelledby="projetos-t">
          <h2 id="projetos-t">projetos</h2>
          {featured.map((p) => (
            <figure className="feat" key={p.name}>
              <a href={p.href} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
                <img
                  src={`${assets}${p.image?.file}`}
                  alt={p.image?.alt}
                  width={p.image?.width}
                  height={p.image?.height}
                  loading="lazy"
                />
              </a>
              <figcaption>
                <Out href={p.href}>{p.name}</Out>
                <span>{p.description}</span>
              </figcaption>
            </figure>
          ))}
          <ul className="list">
            {others.map((p) => (
              <li key={p.name}>
                <Out href={p.href}>{p.name}</Out>
                <span>{p.description}</span>
              </li>
            ))}
          </ul>
          <p className="rest">
            <Out href="https://github.com/OFabiano1?tab=repositories">o resto tá no github</Out>
          </p>
        </section>

        <section id="trabalho" aria-labelledby="trabalho-t">
          <Eye theme={theme} />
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
      </main>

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
