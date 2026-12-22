import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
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
// só aparece com dado real; o mock local não vira conteúdo
const listening = !spotify.isMocked && spotify.tracks.length > 0

function Section({ n, id, title, children }: { n: string; id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="block" aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="block-title">
        <span className="block-n" aria-hidden="true">{n}.</span> {title}
      </h2>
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

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const [sound, setSound] = useState(soundEnabled)

  const [copied, setCopied] = useState('')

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
    window.setTimeout(() => setCopied(''), 2000)
  }

  return (
    <div className="page">
      <a className="skip" href="#main">pular pro conteúdo</a>
      <header className="top">
        <a href="#" className="top-name">fabi.xd</a>
        <div className="top-ctl">
          <button onClick={toggleSound}>
            som: {sound ? 'on' : 'off'}
          </button>
          <button onClick={toggleTheme} aria-label={`tema ${theme === 'dark' ? 'escuro' : 'claro'}, trocar`}>
            tema: {theme === 'dark' ? 'escuro' : 'claro'}
          </button>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="intro">
          <img
            className="intro-pic"
            src={`${import.meta.env.BASE_URL}assets/perfil.webp`}
            alt="retrato do fabi em tinta roxa"
            width={64}
            height={64}
          />
          <h1>oi, eu sou o fabi.</h1>
          <p>
            sou dev e criador. faço site, bot, ferramenta e uns experimentos que quase sempre
            nascem de curiosidade. tenho mania de detalhe: quanto a página demora pra abrir, como
            ela fica no escuro, o que acontece quando alguém clica onde não devia.
          </p>
          <p className="muted">
            boa parte disso sai do <Out href="https://dsc.gg/axolotlbr">axolotl br</Out>, a
            comunidade que eu fundei em 2020 e cuido até hoje.
          </p>
        </section>

        <Section n="01" id="trabalho" title="trabalho">
          <ul className="rows">
            {experience.map((e) => (
              <li key={e.company}>
                <span className="row-main">
                  {e.href ? <Out href={e.href}>{e.company.toLowerCase()}</Out> : e.company.toLowerCase()}
                  <span className="muted"> · {e.role.toLowerCase()}</span>
                </span>
                <span className="row-side">
                  {e.period}
                  {e.status === 'paused' && ' · a empresa fechou'}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section n="02" id="projetos" title="projetos">
          <ul className="list">
            {projects.map((p) => (
              <li key={p.name}>
                <Out href={p.href}>{p.name}</Out>
                <span className="muted"> · {p.description}</span>
              </li>
            ))}
          </ul>
          <p className="more">
            <Out href="https://github.com/OFabiano1?tab=repositories">o resto tá no github →</Out>
          </p>
        </Section>

        <Section n="03" id="stack" title="o que eu uso">
          <ul className="uses">
            {stack.map((s) => (
              <li key={s.name}>
                <span>{s.name.toLowerCase()}</span>
                <span className="muted">{s.note}</span>
              </li>
            ))}
          </ul>
        </Section>

        {listening && (
          <Section n="04" id="ouvindo" title="ouvindo">
            <ul className="list">
              {spotify.tracks.slice(0, 3).map((t, i) => (
                <li key={`${t.name}-${i}`}>
                  <Out href={t.url}>{t.name.toLowerCase()}</Out>
                  <span className="muted"> · {t.artist.toLowerCase()}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section n={listening ? '05' : '04'} id="contato" title="onde me achar">
          <ul className="rows">
            {socials.map((s) => (
              <li key={s.label}>
                <span className="row-main">
                  <Out href={s.href}>{s.label}</Out>
                </span>
                <span className="row-side">{s.handle}</span>
              </li>
            ))}
            <li>
              <span className="row-main">
                <a href={`mailto:${contactEmail}`}>email</a>
              </span>
              <span className="row-side">
                {contactEmail}
                <button className="copy" onClick={copyEmail} aria-label="copiar email">
                  {copied || 'copiar'}
                </button>
                <span className="sr-only" role="status">{copied}</span>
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
        <span>© {new Date().getFullYear()} fabi.xd</span>
        <span aria-hidden="true">·</span>
        <button onClick={() => window.dispatchEvent(new CustomEvent('fabi:terminal:open'))}>
          ctrl + ` abre o terminal
        </button>
        <span aria-hidden="true">·</span>
        <a href="#lab">lab</a>
      </footer>
    </div>
  )
}
