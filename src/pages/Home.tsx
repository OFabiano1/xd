import { Fragment, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useKeys } from '../hooks/useKeys.ts'
import { useTheme } from '../hooks/useTheme.tsx'
import { soundEnabled, setSoundEnabled, play } from '../lib/sounds.ts'
import { experience } from '../data/experience.ts'
import { projects } from '../data/projects.ts'
import { socials, contactEmail } from '../data/socials.ts'
import spotifyJson from '../data/spotify.json'
import type { SpotifyData } from '../types'
import Commits from '../components/Commits.tsx'
import Lit from '../components/Lit.tsx'
import Pass from '../components/Pass.tsx'
import Pet from '../components/Pet.tsx'
import Sticker from '../components/Sticker.tsx'
import { barcode } from '../pixel/barcode.ts'
import { Dots, Pixels } from '../pixel/Pixels.tsx'
import { pond } from '../pixel/pond.ts'
import { arrow, axolotl, face, icons, moon, pause, resume, sun } from '../pixel/sprites.ts'
import '../styles/home.css'

const spotify = spotifyJson as SpotifyData
// só aparece com dado real; o mock local não vira conteúdo
const listening = !spotify.isMocked && spotify.tracks.length > 0

const assets = `${import.meta.env.BASE_URL}assets/`

const code = barcode('FABI.XD')
// par, pra metade da faixa emendar na outra metade; comprida o bastante pra tela de 4k
const tape = 'clica onde não devia * '.repeat(40)

const sections = [
  ['inicio', 'início'],
  ['lago', 'lago'],
  ['projetos', 'projetos'],
  ['contato', 'contato'],
] as const

// o selinho de 88x31 que um site bota no rodapé do outro
const badge = '<a href="https://fabi.is-a.dev"><img src="https://fabi.is-a.dev/assets/88x31.png" width="88" height="31" alt="fabi.xd"></a>'

const goTo = (id: string) => document.getElementById(id)?.scrollIntoView()

/** Em que seção a pessoa tá: a última que já passou da metade de cima da tela. */
function useCurrent() {
  const [current, setCurrent] = useState('inicio')
  useEffect(() => {
    const update = () => {
      const passed = sections.filter(([id]) => document.getElementById(id)!.getBoundingClientRect().top < window.innerHeight * 0.45)
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      setCurrent(end ? 'contato' : (passed[passed.length - 1]?.[0] ?? 'inicio'))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return current
}

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  )
}

/** O lago: o mesmo texto da primeira versão, com os axolotes nadando atrás. */
function Lake({ theme, playing }: { theme: 'dark' | 'light'; playing: boolean }) {
  const water = useRef<HTMLCanvasElement>(null)
  const text = useRef<HTMLDivElement>(null)
  useEffect(() => pond.setTheme(theme), [theme])
  useEffect(() => pond.pause(!playing), [playing])
  // em cima de cada bloco de texto o bicho passa apagado
  useEffect(() => pond.mount(water.current!, [...text.current!.children] as HTMLElement[]), [])
  return (
    <section className="lake" id="lago" aria-labelledby="lago-t">
      <canvas ref={water} role="img" aria-label="um lago visto de cima, com axolotes em pixel nadando" />
      <div className="intro" ref={text}>
        <h2 id="lago-t">
          oi, eu sou <br />o fabi.
        </h2>
        <Lit>
          sou <b>dev e criador</b>. faço <b>site</b>, <b>bot</b>, <b>ferramenta</b> e uns experimentos que quase sempre
          nascem de curiosidade. tenho <b>mania de detalhe</b>: quanto a página demora pra abrir, como ela fica no
          escuro, o que acontece quando alguém clica onde não devia.
        </Lit>
        <Lit>
          boa parte disso sai do <Pixels sprite={axolotl} className="inline" />{' '}
          <Out href="https://dsc.gg/axolotlbr">axolotl br</Out>, a comunidade que eu fundei em 2020 e cuido até hoje.
        </Lit>
      </div>
      <button className="feed" onClick={() => pond.feed()}>jogar comida</button>
      <Pass photo={`${assets}olho.webp`} playing={playing} />
    </section>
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
  const [copied, setCopied] = useState({ what: '', note: '' })
  const copyTimer = useRef(0)
  const current = useCurrent()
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

  const copy = async (what: 'email' | 'selo', text: string) => {
    let note = 'copiado'
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      note = 'não deu'
    }
    setCopied({ what, note })
    window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied({ what: '', note: '' }), 2000)
  }

  const [keys, setKeys] = useKeys({
    ...Object.fromEntries(sections.map(([id], i) => [String(i + 1), () => goTo(id)])),
    p: () => setMoving(!moving),
    t: toggleTheme,
    s: toggleSound,
  })

  return (
    <div className="page">
      <a className="skip" href="#main">pular pro conteúdo</a>

      <Backdrop playing={moving} />

      <header className="top">
        <nav aria-label="seções">
          {sections.map(([id, name], i) => (
            <Fragment key={id}>
              <a href={`#${id}`} aria-current={current === id || undefined}>{name}</a>
              {i < sections.length - 1 && <span aria-hidden="true">,</span>}
            </Fragment>
          ))}
        </nav>
        <div>
          <button onClick={() => setMoving(!moving)} aria-label={moving ? 'parar as animações' : 'ligar as animações'} title={moving ? 'parar' : 'mexer'}>
            <Pixels sprite={moving ? pause : resume} />
          </button>
          <button onClick={toggleTheme} aria-label={`mudar pro tema ${theme === 'dark' ? 'claro' : 'escuro'}`} title={theme === 'dark' ? 'claro' : 'escuro'}>
            <Pixels sprite={theme === 'dark' ? moon : sun} />
          </button>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" id="inicio" aria-labelledby="nome">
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

        <Lake theme={theme} playing={moving} />

        <section id="projetos" aria-labelledby="projetos-t">
          <h2 id="projetos-t">projetos</h2>
          <ul className="projects">
            {projects.map((p) => (
              <li key={p.name}>
                <a href={p.href} target="_blank" rel="noopener noreferrer">
                  <Dots sprite={icons[p.name]} className="dot-icon" />
                  <span>
                    <b>{p.name}</b>
                    {p.description}
                  </span>
                  <Pixels sprite={arrow} className="out" />
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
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
          <button onClick={() => copy('email', contactEmail)}>{copied.what === 'email' ? copied.note : 'copiar email'}</button>
          <span className="sr-only" role="status">{copied.note}</span>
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

        <div className="swap">
          <img src={`${assets}88x31.png`} alt="selo do fabi.xd" width={88} height={31} />
          <p>
            bota meu selo no teu site.{' '}
            <button onClick={() => copy('selo', badge)}>{copied.what === 'selo' ? copied.note : 'copiar o código'}</button>
          </p>
        </div>

        <div className="keys">
          <ul className={keys ? undefined : 'off'}>
            {sections.map(([id, name], i) => (
              <li key={id}>
                <kbd>{i + 1}</kbd> {name}
              </li>
            ))}
            <li><kbd>p</kbd> {moving ? 'parar' : 'mexer'}</li>
            <li><kbd>t</kbd> tema</li>
            <li><kbd>s</kbd> som</li>
          </ul>
          <button onClick={() => setKeys(!keys)}>teclas: {keys ? 'on' : 'off'}</button>
        </div>

        <div className="fine">
          <span>© {new Date().getFullYear()} fabi.xd</span>
          <button onClick={toggleSound}>som: {sound ? 'on' : 'off'}</button>
          <button onClick={() => window.dispatchEvent(new CustomEvent('fabi:terminal:open'))}>terminal (ctrl + `)</button>
          <a href="#lab">lab</a>
        </div>

        <p className="word" aria-hidden="true">
          {[...'fabi.xd'].map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </p>
      </footer>
    </div>
  )
}
