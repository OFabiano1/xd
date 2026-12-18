import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Command,
  Copy,
  FlaskConical,
  Moon,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useTheme } from '../hooks/useTheme.tsx'
import { soundEnabled, setSoundEnabled, play } from '../lib/sounds.ts'
import { experience } from '../data/experience.ts'
import { projects } from '../data/projects.ts'
import { stack } from '../data/stack.ts'
import { socials, contactEmail } from '../data/socials.ts'
import spotifyJson from '../data/spotify.json'
import type { SpotifyData } from '../types'
import '../styles/home.css'

const spotify = spotifyJson as SpotifyData
const navigation = [
  ['projetos', 'projetos'],
  ['trabalho', 'trabalho'],
  ['agora', 'agora'],
  ['stack', 'ferramentas'],
  ['contato', 'contato'],
  ['lab', 'lab'],
] as const
const kinds: Record<string, string> = {
  alt: 'python / discord',
  prism: 'design system / react',
  type: 'kotlin / desktop',
  comet: 'rust / terminal',
  axolotl: 'linguagens / experimento',
  'f.r.i.d.a.y.': 'automação / arquivos',
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="block" aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="block-title">
        {title}
        <ArrowDownRight aria-hidden="true" size={24} />
      </h2>
      {children}
    </section>
  )
}
function Out({
  href,
  children,
  className,
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  )
}
function ProjectArt({ name }: { name: string }) {
  return (
    <div className={`project-art art-${name.replace(/[^a-z]/g, '')}`} aria-hidden="true">
      {name === 'prism' ? (
        <div className="swatches">
          {[950, 800, 600, 500, 300, 100].map((n) => (
            <i key={n} style={{ background: `var(--prism-purple-${n})` }} />
          ))}
        </div>
      ) : name === 'type' ? (
        <div className="editor-art">
          <span>untitled.txt</span>
          <b>
            just write<span className="caret">_</span>
          </b>
        </div>
      ) : name === 'comet' ? (
        <div className="code-art">
          <span>~/comet</span>
          <b>
            download <span>↗</span>
          </b>
          <i />
        </div>
      ) : name === 'alt' ? (
        <span className="art-logo">
          [ alt<span>_</span> ]
        </span>
      ) : name === 'axolotl' ? (
        <span className="art-code">
          print(<b>"axolotl"</b>)
        </span>
      ) : (
        <span className="art-code">
          ~/files/
          <br />
          <b>└ organized</b>
        </span>
      )}
    </div>
  )
}

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const [sound, setSound] = useState(soundEnabled)
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState('')
  const palette = useRef<HTMLDialogElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const terminal = () => window.dispatchEvent(new CustomEvent('fabi:terminal:open'))
  const openPalette = () => {
    setQuery('')
    if (!palette.current?.open) palette.current?.showModal()
    search.current?.focus()
  }
  const toggleSound = () => {
    const next = !soundEnabled()
    setSoundEnabled(next)
    if (next) play('blip')
  }
  useEffect(() => {
    const sync = () => setSound(soundEnabled())
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        openPalette()
      }
    }
    window.addEventListener('fabi:sound:change', sync)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('fabi:sound:change', sync)
      window.removeEventListener('keydown', key)
    }
  }, [])
  const commands = [
    ...navigation.map(([id, label]) => ({
      label,
      action: () => {
        window.location.hash = id
      },
    })),
    { label: 'terminal', action: terminal },
    { label: 'trocar tema', action: toggleTheme },
    { label: 'alternar som', action: toggleSound },
  ]
  const matches = commands.filter((c) => c.label.includes(query.trim().toLowerCase()))
  const run = (action: () => void) => {
    palette.current?.close()
    action()
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setCopied('email copiado!')
    } catch {
      setCopied('não foi possível copiar; use o link de email.')
    }
  }
  const featured = ['prism', 'type', 'alt', 'comet', 'axolotl', 'f.r.i.d.a.y.']
    .map((name) => projects.find((p) => p.name === name))
    .filter((p): p is NonNullable<typeof p> => !!p)
  return (
    <div className="page">
      <a className="skip-link" href="#main">
        pular para o conteúdo
      </a>
      <header className="top">
        <a href="#" className="top-name">
          fabi<span>.xd</span>
        </a>
        <nav className="top-nav" aria-label="navegação principal">
          {navigation
            .filter(([id]) => ['projetos', 'agora', 'lab', 'contato'].includes(id))
            .map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
        </nav>
        <div className="top-ctl">
          <button onClick={openPalette} aria-label="buscar e navegar (Ctrl + K)" title="Ctrl + K">
            <Command size={17} />
            <span className="key-text">K</span>
          </button>
          <button
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label="som"
            title={`som: ${sound ? 'ligado' : 'desligado'}`}
          >
            {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
          <button
            onClick={toggleTheme}
            aria-label={`tema ${theme === 'dark' ? 'escuro' : 'claro'}, trocar`}
            title="trocar tema"
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>
      </header>
      <main id="main">
        <section className="intro" aria-labelledby="intro-title">
          <div className="intro-copy">
            <span className="eyebrow">
              <i /> independente · brasil
            </span>
            <h1 id="intro-title">
              oi, eu sou
              <br />o <em>fabi.</em>
            </h1>
            <p className="lead">faço coisas pra internet.</p>
            <p>
              sou dev e criador. sites, bots, ferramentas e experimentos que quase sempre começam
              com um “e se?”. gosto de software rápido, interfaces que fazem sentido e detalhes que
              quase ninguém percebe.
            </p>
            <p>
              desde 2020, construo o <Out href="https://dsc.gg/axolotlbr">axolotl br</Out>, a
              comunidade que fundei e cuido até hoje.
            </p>
            <div className="hero-actions">
              <a className="action action-primary" href="#projetos">
                explorar projetos <ArrowDownRight size={18} />
              </a>
              <button className="action" onClick={terminal}>
                <Terminal size={17} /> terminal
              </button>
            </div>
          </div>
          <figure className="portrait">
            <img
              src={`${import.meta.env.BASE_URL}assets/perfil.webp`}
              alt="retrato do fabi em tinta roxa"
              width={540}
              height={540}
              fetchPriority="high"
            />
            <figcaption>
              <span>autor do próprio canto da internet.</span>
              <span>✳</span>
            </figcaption>
          </figure>
        </section>
        <Section id="projetos" title="coisas que construí.">
          <div className="project-grid">
            {featured.map((p) => (
              <article key={p.name} className="project">
                <Out className="project-link" href={p.href}>
                  <ProjectArt name={p.name} />
                  <div className="project-info">
                    <span className="eyebrow">{kinds[p.name]}</span>
                    <h3>
                      {p.name}
                      <ArrowUpRight aria-hidden="true" size={22} />
                    </h3>
                    <p>{p.description}</p>
                  </div>
                </Out>
              </article>
            ))}
          </div>
          <p className="more">
            <Out href="https://github.com/OFabiano1?tab=repositories">
              o resto tá no github <ArrowUpRight size={16} aria-hidden="true" />
            </Out>
          </p>
        </Section>
        <Section id="trabalho" title="trabalho.">
          <div className="work-grid">
            {experience.map((e) => (
              <article className="work-item" key={e.company}>
                <span className="eyebrow">
                  {e.period}
                  {e.status === 'paused' ? ' · operações encerradas' : ''}
                </span>
                <h3>
                  {e.href ? (
                    <Out href={e.href}>
                      {e.company.toLowerCase()} <ArrowUpRight size={18} />
                    </Out>
                  ) : (
                    e.company.toLowerCase()
                  )}
                </h3>
                <p className="work-role">{e.role}</p>
                <p>{e.description}</p>
                <div className="tags">
                  {e.tech.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </Section>
        <div className="split">
          <Section id="agora" title="agora.">
            <p className="section-lead">um pouco do que existe fora dos repositórios.</p>
            <ul className="simple-list">
              <li>
                <b>construindo</b>
                <span>axolotl br, ferramentas próprias e este site.</span>
              </li>
              <li>
                <b>explorando</b>
                <span>elixir, interfaces e experimentos na web.</span>
              </li>
              <li>
                <b>fora do código</b>
                <span>música, jogos e cultura da internet.</span>
              </li>
            </ul>
            <a className="lab-link" href="#lab">
              <FlaskConical size={22} />
              <span>
                <b>entrar no lab</b>
                <small>partículas, pong e objeto 3d</small>
              </span>
              <ArrowUpRight size={20} />
            </a>
          </Section>
          <Section id="ouvindo" title="fabi.fm.">
            <p className="section-lead">
              {!spotify.isMocked && spotify.tracks.length > 0
                ? 'tocadas recentemente no spotify.'
                : 'música faz parte do processo.'}
            </p>
            {!spotify.isMocked && spotify.tracks.length > 0 ? (
              <ul className="track-list">
                {spotify.tracks.slice(0, 3).map((t, i) => (
                  <li key={`${t.name}-${i}`}>
                    <Out href={t.url}>
                      {t.image && (
                        <img src={t.image} alt="" width={48} height={48} loading="lazy" />
                      )}
                      <span>
                        <b>{t.name.toLowerCase()}</b>
                        <small>{t.artist.toLowerCase()}</small>
                      </span>
                      <ArrowUpRight size={17} />
                    </Out>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">a lista aparece quando o spotify atualizar os dados.</p>
            )}
            <p className="more">
              <button onClick={() => window.dispatchEvent(new CustomEvent('fabi:room:open'))}>
                sintonizar papel preto <ArrowUpRight size={16} />
              </button>
            </p>
          </Section>
        </div>
        <Section id="stack" title="ferramentas do ofício.">
          <p className="section-lead">a ferramenta muda. a curiosidade continua.</p>
          <ul className="stack-grid">
            {stack.map((s) => (
              <li key={s.name}>
                <b>{s.name.toLowerCase()}</b>
                <span>{s.note}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section id="contato" title="pela internet.">
          <div className="contact-grid">
            <div>
              <p className="contact-intro">vamos conversar.</p>
              <p className="note">
                se for mandar mensagem, manda a pergunta junto, não só um “oi”. o{' '}
                <Out href="https://nohello.net/pt-br/">nohello.net</Out> explica melhor que eu.
              </p>
              <div className="email">
                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                <button onClick={copy} aria-label="copiar email" title="copiar email">
                  <Copy size={18} />
                </button>
              </div>
              <p className="copy-status" role="status">
                {copied}
              </p>
            </div>
            <ul className="rows">
              {socials.map((s) => (
                <li key={s.label}>
                  <Out href={s.href}>
                    <b>{s.label}</b>
                    <span>{s.handle}</span>
                    <ArrowUpRight size={18} />
                  </Out>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      </main>
      <footer className="foot">
        <span>© {new Date().getFullYear()} fabi.xd · feito para a internet</span>
        <div>
          <button onClick={openPalette}>ctrl + k</button>
          <button onClick={terminal}>ctrl + `</button>
          <a href="#lab">lab</a>
          <Out href="https://github.com/OFabiano1/xd">código</Out>
        </div>
      </footer>
      <dialog ref={palette} className="palette" aria-labelledby="palette-title">
        <div className="palette-head">
          <h2 id="palette-title">ir para...</h2>
          <button onClick={() => palette.current?.close()} aria-label="fechar busca">
            <X size={20} />
          </button>
        </div>
        <input
          ref={search}
          aria-label="buscar comando"
          placeholder="projetos, lab, tema..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && matches[0]) run(matches[0].action)
          }}
        />
        <ul>
          {matches.map((c) => (
            <li key={c.label}>
              <button onClick={() => run(c.action)}>
                {c.label}
                <ArrowUpRight size={17} />
              </button>
            </li>
          ))}
        </ul>
        {!matches.length && <p>nenhum resultado.</p>}
      </dialog>
    </div>
  )
}
