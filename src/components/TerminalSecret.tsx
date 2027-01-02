import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../hooks/useTheme.tsx'
import { projects } from '../data/projects.ts'
import { stack } from '../data/stack.ts'
import { socials, contactEmail } from '../data/socials.ts'
import { panel } from '../panel/engine.ts'
import { soundEnabled, setSoundEnabled, play } from '../lib/sounds.ts'
import '../styles/terminal.css'

// Abre com ctrl + `, pelo botão do footer ou pelo evento fabi:terminal:open.

type Line = { kind: 'in' | 'out' | 'sys'; text: string }

export default function TerminalSecret() {
  const { theme, toggleTheme } = useTheme()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [lines, setLines] = useState<Line[]>([
    { kind: 'sys', text: 'fabi.xd terminal v9' },
    { kind: 'sys', text: 'digita "help" pra ver os comandos.' },
  ])
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && !e.altKey && !e.shiftKey && (e.key === '`' || e.code === 'Backquote')) {
        e.preventDefault()
        setOpen((v) => !v)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    const onOpenEvent = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('fabi:terminal:open', onOpenEvent)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('fabi:terminal:open', onOpenEvent)
    }
  }, [])

  useEffect(() => {
    if (open) {
      dialog.current?.showModal()
      inputRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const print = (kind: Line['kind'], text: string | string[]) => {
    const arr = Array.isArray(text) ? text : [text]
    setLines((prev) => [...prev, ...arr.map((t): Line => ({ kind, text: t }))])
  }

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    print('in', `fabi@xd:~$ ${cmd}`)
    if (!cmd) return
    setHistory((h) => [...h, cmd])

    const [name] = cmd.split(/\s+/)
    switch (name) {
      case 'help':
        print('out', [
          'help        este menu',
          'whoami      quem eu sou, versão curta',
          'projetos    meus projetos',
          'stack       o que eu uso no dia a dia',
          'ir <seção>  vai pra axolote, projetos, trabalho, ouvindo ou contato',
          'social      onde me achar (' + contactEmail + ')',
          'tema        troca entre escuro e claro',
          'som         liga e desliga o som do site',
          'cutuca      acorda o axolote. de novo, e ele ri',
          'comida      joga comida no painel',
          'painel <x>  escreve o que você quiser no painel',
          'fogos       solta fogos',
          'lab         abre o lab (partículas, pong, objeto 3d)',
          'sala        a sala secreta (dica: ctrl + alt + shift + w)',
          'caos        não pergunta, só digita',
          'clear       limpa a tela',
          'exit        fecha o terminal',
        ])
        break
      case 'whoami':
        print('out', [
          'fabi, developer & creator.',
          'code <-> design, automação no meio, curiosidade sobrando.',
          'fabi.xd v9, uma página só em cima de um fundo que não para.',
        ])
        break
      case 'projetos':
        print('out', [
          ...projects.map((p) => `${p.name.padEnd(14)} ${p.description}`),
          'o resto tá em github.com/OFabiano1',
        ])
        break
      case 'stack':
        print(
          'out',
          stack.map((s, i) => `${String(i + 1).padStart(2, '0')}  ${s.name.padEnd(12)} ${s.note}`),
        )
        break
      case 'social':
        print(
          'out',
          socials.map((s) => `${s.label.padEnd(12)} ${s.handle}  ${s.href}`),
        )
        break
      case 'tema': {
        const next = theme === 'dark' ? 'light' : 'dark'
        toggleTheme()
        print('sys', `tema → ${next === 'dark' ? 'escuro' : 'claro'}`)
        break
      }
      case 'som': {
        const next = !soundEnabled()
        setSoundEnabled(next)
        if (next) play('blip')
        print('sys', `som → ${next ? 'ligado' : 'desligado'}`)
        break
      }
      case 'ir': {
        const target = cmd.split(/\s+/)[1]
        if (!['axolote', 'projetos', 'trabalho', 'ouvindo', 'contato'].includes(target)) {
          print('sys', 'uso: ir axolote | projetos | trabalho | ouvindo | contato')
        } else if (!document.getElementById(target)) {
          print('sys', `${target} não tá na página agora.`)
        } else {
          close()
          window.location.hash = target
        }
        break
      }
      case 'cutuca':
        showPanel(() => panel.poke())
        break
      case 'comida':
        showPanel(() => panel.feed())
        break
      case 'fogos':
        showPanel(() => panel.show('fogos', 8))
        break
      case 'painel': {
        const text = raw.trim().slice('painel'.length).trim().slice(0, 80)
        if (!text) print('sys', 'uso: painel <o que você quiser escrever>')
        else showPanel(() => panel.show(text, 6 + text.length * 0.2))
        break
      }
      case 'caos':
        print('sys', 'o caos chegou por 8 segundos. bug benigno.')
        document.body.classList.add('chaos')
        window.setTimeout(() => document.body.classList.remove('chaos'), 8000)
        break
      case 'lab':
        close()
        window.location.hash = '#lab'
        print('sys', 'abrindo o lab…')
        break
      case 'sala':
        print('sys', [
          'a sala abre com ctrl + alt + shift + w.',
          'ou digita sala --abrir que eu abro pra você.',
        ])
        if (cmd.startsWith('sala --abrir')) {
          close()
          window.dispatchEvent(new CustomEvent('fabi:room:open'))
        }
        break
      case 'clear':
        setLines([])
        break
      case 'exit':
        setOpen(false)
        break
      default:
        print('out', `comando não encontrado: ${name}. tenta "help"`)
    }
  }

  const close = () => setOpen(false)

  // o painel é a segunda seção: leva a página até ele antes
  const showPanel = (act: () => void) => {
    close()
    document.getElementById('axolote')?.scrollIntoView()
    act()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      run(value)
      setValue('')
      setHistIdx(-1)
    } else if (e.key === 'Tab' && !e.shiftKey && value.trim()) {
      const choices = [
        'help',
        'whoami',
        'projetos',
        'stack',
        'social',
        'tema',
        'som',
        'cutuca',
        'comida',
        'painel ',
        'fogos',
        'lab',
        'sala',
        'caos',
        'clear',
        'exit',
        'ir axolote',
        'ir projetos',
        'ir trabalho',
        'ir ouvindo',
        'ir contato',
      ].filter((c) => c.startsWith(value.toLowerCase()))
      if (choices.length === 1 && choices[0] !== value) {
        e.preventDefault()
        setValue(choices[0])
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!history.length) return
      const i = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1)
      setHistIdx(i)
      setValue(history[i])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx < 0) return
      const i = histIdx + 1
      if (i >= history.length) {
        setHistIdx(-1)
        setValue('')
      } else {
        setHistIdx(i)
        setValue(history[i])
      }
    }
  }

  if (!open) return null

  return (
    <dialog ref={dialog} className="prism-root terminal" data-theme="dark" aria-label="Terminal do fabi.xd" onCancel={close}>
      <div className="terminal-frame">
        <button className="terminal-close" onClick={close} aria-label="Fechar terminal" title="esc">
          ✕
        </button>

        <div className="terminal-body" ref={bodyRef} role="log" aria-live="polite">
          {lines.map((line, i) => (
            <div key={i} className={`terminal-line terminal-line-${line.kind} mono`}>
              {line.text}
            </div>
          ))}
        </div>

        <div className="terminal-input-row">
          <span className="terminal-prompt mono">fabi@xd:~$</span>
          <input
            ref={inputRef}
            className="terminal-input mono"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoComplete="off"
            aria-label="Comando do terminal"
          />
        </div>
      </div>
    </dialog>
  )
}
