import { useEffect, useRef, useState } from 'react'

const KEY = 'fabi:teclas'

/** Atalhos de uma tecla só. Dá pra desligar, porque atrapalham quem navega por voz. */
export function useKeys(actions: Record<string, () => void>) {
  const [on, setOn] = useState(() => {
    try {
      return window.localStorage.getItem(KEY) !== 'off'
    } catch {
      return true
    }
  })
  const latest = useRef(actions)
  latest.current = actions

  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, on ? 'on' : 'off')
    } catch {
      /* localStorage pode estar bloqueado; segue sem persistir */
    }
    if (!on) return
    const press = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      if ((e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) return
      if (document.querySelector('dialog[open]')) return // lab, sala e terminal têm as teclas deles
      const act = latest.current[e.key.toLowerCase()]
      if (!act) return
      e.preventDefault()
      act()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [on])

  return [on, setOn] as const
}
