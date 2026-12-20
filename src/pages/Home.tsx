import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowUpRight, Copy, Moon, SprayCan, Sun, Volume2, VolumeX } from 'lucide-react'
import { useTheme } from '../hooks/useTheme.tsx'
import { soundEnabled, setSoundEnabled, play } from '../lib/sounds.ts'
import { toggleSpray, useSpray } from '../lib/spray.ts'
import { Paint, SprayTools } from '../components/Wall.tsx'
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
  ...(hasTracks ? ([['ouvindo', 'ouvindo']] as const) : []),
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
const featured = ['prism', 'type', 'alt', 'comet', 'axolotl', 'f.r.i.d.a.y.']
  .map((name) => projects.find((p) => p.name === name))
  .filter((p): p is NonNullable<typeof p> => !!p)

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="block slam" aria-labelledby={`${id}-t`}>
      <Paint />
      <h2 id={`${id}-t`} className="block-title">
        <span>{title}</span>
        <svg className="swoosh" viewBox="0 0 300 24" aria-hidden="true" preserveAspectRatio="none">
          <path d="M4 16 C 70 4, 150 22, 296 8" />
        </svg>
      </h2>
      {children}
    </section>
  )
}

function Out({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  )
}

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const spray = useSpray()
  const [sound, setSound] = useState(soundEnabled)
  const [copied, setCopied] = useState('')
  const terminal = () => window.dispatchEvent(new CustomEvent('fabi:terminal:open'))
  const toggleSound = () => {
    const next = !soundEnabled()
    setSoundEnabled(next)
    if (next) play('blip')
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setCopied('email copiado.')
    } catch {
      setCopied('não deu pra copiar. usa o link do email.')
    }
  }

  useEffect(() => {
    const sync = () => setSound(soundEnabled())
    window.addEventListener('fabi:sound:change', sync)
    return () => window.removeEventListener('fabi:sound:change', sync)
  }, [])

  // slam: cada seção entra uma vez quando aparece; sem movimento se o sistema pedir
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const items = document.querySelectorAll('.slam')
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.add('in')
          io.unobserve(e.target)
        }
      },
      { threshold: 0.12 },
    )
    items.forEach((el) => {
      el.classList.add('wait')
      io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  return (
    <div className="page">
      <a className="skip-link" href="#main">
        pular para o conteúdo
      </a>
      <header className="top">
        <a href="#" className="top-name mono">
          fabi.xd
        </a>
        <nav className="top-nav mono" aria-label="navegação principal">
          {navigation.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <div className="top-ctl">
          <button
            onClick={() => {
              toggleSpray()
              play('can')
            }}
            aria-pressed={spray.on}
            aria-label="modo spray (S)"
            title="modo spray (S)"
          >
            <SprayCan size={19} />
          </button>
          <button onClick={toggleSound} aria-pressed={sound} aria-label="som" title={`som: ${sound ? 'ligado' : 'desligado'}`}>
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
          <Paint free />
          <h1 id="intro-title" className="intro-name">
            fabi
          </h1>
          <svg className="intro-tag" viewBox="0 0 520 260" aria-hidden="true">
            <path
             
              d="M40 200 C 80 60, 140 40, 120 150 S 200 230, 230 120 C 250 50, 300 60, 280 170 C 270 220, 340 210, 360 120 C 380 60, 420 80, 400 160 C 390 200, 450 190, 500 60"
            />
            <path className="thin" d="M60 230 L 470 210" />
          </svg>
          <figure className="intro-pic">
            <img
              src={`${import.meta.env.BASE_URL}assets/perfil.webp`}
              alt="retrato do fabi em tinta roxa"
              width={540}
              height={540}
              fetchPriority="high"
            />
            <i className="tape tape-a" aria-hidden="true" />
            <i className="tape tape-b" aria-hidden="true" />
          </figure>
          <div className="intro-note">
            <p className="intro-lead">
              dev e criador. faço site, bot, ferramenta e uns experimentos que começam por curiosidade.
            </p>
            <p>
              boa parte disso sai do <Out href="https://dsc.gg/axolotlbr">axolotl br</Out>, a comunidade que eu
              fundei em 2020 e cuido até hoje.
            </p>
          </div>
          <span className="sticker sticker-online" aria-hidden="true">
            tá online
          </span>
          <button className="sticker sticker-term mono" onClick={terminal}>
            ctrl + ` → terminal
          </button>
          <p className="intro-hint mono" aria-hidden="true">
            arrasta o mouse no muro · S liga o spray
          </p>
        </section>

        <Section id="projetos" title="projetos.">
          <ul className="posters">
            {featured.map((p) => (
              <li key={p.name} className="poster">
                <Out href={p.href}>
                  <span className="poster-kind mono">{kinds[p.name]}</span>
                  <b className="poster-name">{p.name}</b>
                  <span className="poster-desc">{p.description}</span>
                  <ArrowUpRight className="poster-arrow" aria-hidden="true" size={22} />
                </Out>
              </li>
            ))}
            <li className="poster poster-lab">
              <a href="#lab">
                <span className="poster-kind mono">lab</span>
                <b className="poster-name">entrar no lab</b>
                <span className="poster-desc">partículas, pong e objeto 3d.</span>
                <ArrowUpRight className="poster-arrow" aria-hidden="true" size={22} />
              </a>
            </li>
          </ul>
          <p className="more mono">
            <Out href="https://github.com/OFabiano1?tab=repositories">o resto tá no github ↗</Out>
          </p>
        </Section>

        <Section id="trabalho" title="trabalho.">
          <div className="stencils">
            {experience.map((e) => (
              <article className="stencil" key={e.company}>
                <h3 className="stencil-name">
                  {e.href ? <Out href={e.href}>{e.company.toLowerCase()} ↗</Out> : e.company.toLowerCase()}
                </h3>
                <p className="stencil-tape mono">
                  {e.role} · {e.period}
                </p>
                <p className="stencil-desc">{e.description}</p>
                <ul className="mini-tags mono" aria-label="tecnologias">
                  {e.tech.map((t) => (
                    <li key={t}>{t.toLowerCase()}</li>
                  ))}
                </ul>
                {e.status === 'paused' && (
                  <span className="stamp mono" aria-hidden="true">
                    fechou
                  </span>
                )}
              </article>
            ))}
          </div>
        </Section>

        {hasTracks && (
          <Section id="ouvindo" title="ouvindo.">
            <p className="section-lead">tocadas por último no meu spotify.</p>
            <ul className="tracks">
              {spotify.tracks.slice(0, 3).map((t, i) => (
                <li key={`${t.name}-${i}`} className="track">
                  <Out href={t.url}>
                    {t.image && <img src={t.image} alt="" width={160} height={160} loading="lazy" />}
                    <b>{t.name.toLowerCase()}</b>
                    <span>{t.artist.toLowerCase()}</span>
                  </Out>
                </li>
              ))}
            </ul>
            <p className="more mono">
              <button onClick={() => window.dispatchEvent(new CustomEvent('fabi:room:open'))}>
                sintonizar a rádio ↗
              </button>
            </p>
          </Section>
        )}

        <Section id="stack" title="o que eu uso.">
          <ul className="slaps">
            {stack.map((s) => (
              <li key={s.name} className="slap">
                <b>{s.name.toLowerCase()}</b>
                <span>{s.note}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="contato" title="onde me achar.">
          <ul className="links">
            {socials.map((s) => (
              <li key={s.label}>
                <Out href={s.href}>
                  <b>{s.label}</b>
                  <span className="mono">{s.handle}</span>
                </Out>
              </li>
            ))}
          </ul>
          <div className="email">
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
            <button onClick={copy} aria-label="copiar email" title="copiar email">
              <Copy size={18} />
            </button>
          </div>
          <p className="copy-status" role="status">
            {copied}
          </p>
          <p className="note">
            se for mandar mensagem, manda a pergunta junto, não só um "oi". o{' '}
            <Out href="https://nohello.net/pt-br/">nohello.net</Out> explica melhor que eu.
          </p>
        </Section>
      </main>

      <footer className="foot mono">
        <span>© {new Date().getFullYear()} fabi.xd</span>
        <div>
          <button onClick={terminal}>ctrl + `</button>
          <a href="#lab">lab</a>
          <Out href="https://github.com/OFabiano1/xd">código</Out>
        </div>
      </footer>
      <SprayTools />
    </div>
  )
}
