import { useEffect, useRef, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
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
// só mostra o "ouvindo" com dado de verdade; o mock local não vira conteúdo
const hasTracks = !spotify.isMocked && spotify.tracks.length > 0
const navigation = [
  ['projetos', 'projetos'],
  ['trabalho', 'trabalho'],
  ['stack', 'o que eu uso'],
  ...(hasTracks ? ([['ouvindo', 'ouvindo']] as const) : []),
  ['contato', 'onde me achar'],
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
          <span>sem título</span>
          <b>
            comece a escrever...<span className="caret">_</span>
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

function moveSceneLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const scene = event.currentTarget
  const { left, top, width, height } = scene.getBoundingClientRect()
  scene.style.setProperty('--light-x', `${((event.clientX - left) / width) * 100}%`)
  scene.style.setProperty('--light-y', `${((event.clientY - top) / height) * 100}%`)
}

function resetSceneLight(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--light-x')
  event.currentTarget.style.removeProperty('--light-y')
}

const featured = ['prism', 'type', 'alt', 'comet', 'axolotl', 'f.r.i.d.a.y.']
  .map((name) => projects.find((project) => project.name === name))
  .filter((project): project is NonNullable<typeof project> => !!project)

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const [sound, setSound] = useState(soundEnabled)
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState('')
  const [selectedProject, setSelectedProject] = useState(featured[0]?.name)
  const activeProject = featured.find((project) => project.name === selectedProject)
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
    { label: 'ligar ou desligar o som', action: toggleSound },
  ]
  const matches = commands.filter((c) => c.label.includes(query.trim().toLowerCase()))
  const run = (action: () => void) => {
    palette.current?.close()
    action()
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setCopied('email copiado.')
    } catch {
      setCopied('não deu pra copiar. usa o link do email.')
    }
  }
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
            .filter(([id]) => ['projetos', 'trabalho', 'contato', 'lab'].includes(id))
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
        <section
          className="intro scene"
          aria-labelledby="intro-title"
          onPointerMove={moveSceneLight}
          onPointerLeave={resetSceneLight}
        >
          <div className="scene-image">
            <img
              src={`${import.meta.env.BASE_URL}assets/perfil.webp`}
              alt="retrato do fabi em tinta roxa"
              width={540}
              height={540}
              fetchPriority="high"
            />
          </div>
          <div className="scene-light" aria-hidden="true" />
          <div className="scene-copy">
            <p className="scene-role">dev e criador</p>
            <h1 id="intro-title">
              oi, eu sou
              <br />o <em>fabi.</em>
            </h1>
            <p className="lead">
              faço site, bot, ferramenta e uns experimentos que quase sempre nascem de curiosidade.
            </p>
            <p className="scene-community">
              fundei o <Out href="https://dsc.gg/axolotlbr">axolotl br</Out> em 2020 e cuido dele até hoje.
            </p>
            <div className="hero-actions">
              <a className="action action-primary" href="#projetos">
                ver projetos <ArrowDownRight aria-hidden="true" size={18} />
              </a>
              <button className="action" onClick={terminal}>
                <Terminal aria-hidden="true" size={17} /> abrir terminal
              </button>
            </div>
          </div>
        </section>
        <Section id="projetos" title="projetos.">
          {activeProject && (
            <div className="project-browser">
              <fieldset className="project-selector">
                <legend className="sr-only">escolher projeto</legend>
                {featured.map((project) => (
                  <label key={project.name} className="project-choice">
                    <input
                      type="radio"
                      name="portfolio-project"
                      value={project.name}
                      checked={selectedProject === project.name}
                      onChange={() => setSelectedProject(project.name)}
                    />
                    <span>
                      <b>{project.name}</b>
                      <small>{kinds[project.name]}</small>
                    </span>
                  </label>
                ))}
              </fieldset>
              <article className="project-stage" key={activeProject.name}>
                <ProjectArt name={activeProject.name} />
                <div className="project-details">
                  <div>
                    <h3>{activeProject.name}</h3>
                    <p>{activeProject.description}</p>
                  </div>
                  <Out className="project-repo" href={activeProject.href}>
                    código de {activeProject.name}
                    <ArrowUpRight aria-hidden="true" size={17} />
                  </Out>
                </div>
              </article>
            </div>
          )}
          <a className="lab-link" href="#lab">
            <FlaskConical size={22} />
            <span>
              <b>entrar no lab</b>
              <small>partículas, pong e objeto 3d</small>
            </span>
            <ArrowUpRight size={20} />
          </a>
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
        {hasTracks && (
          <Section id="ouvindo" title="ouvindo.">
            <p className="section-lead">tocadas por último no meu spotify.</p>
            <ul className="track-list">
              {spotify.tracks.slice(0, 3).map((t, i) => (
                <li key={`${t.name}-${i}`}>
                  <Out href={t.url}>
                    {t.image && <img src={t.image} alt="" width={48} height={48} loading="lazy" />}
                    <span>
                      <b>{t.name.toLowerCase()}</b>
                      <small>{t.artist.toLowerCase()}</small>
                    </span>
                    <ArrowUpRight size={17} />
                  </Out>
                </li>
              ))}
            </ul>
            <p className="more">
              <button onClick={() => window.dispatchEvent(new CustomEvent('fabi:room:open'))}>
                sintonizar papel preto <ArrowUpRight size={16} />
              </button>
            </p>
          </Section>
        )}
        <Section id="stack" title="o que eu uso.">
          <ul className="stack-grid">
            {stack.map((s) => (
              <li key={s.name}>
                <b>{s.name.toLowerCase()}</b>
                <span>{s.note}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section id="contato" title="onde me achar.">
          <div className="contact-grid">
            <div>
              <p className="note">
                se for mandar mensagem, manda a pergunta junto, não só um "oi". o{' '}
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
        <span>© {new Date().getFullYear()} fabi.xd</span>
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
