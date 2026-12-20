import { useSyncExternalStore } from 'react'

export type SprayTool = 'spray' | 'sticker'
export type SprayColor = 'roxo' | 'branco' | 'preto'

export interface SprayState {
  on: boolean
  tool: SprayTool
  color: SprayColor
}

// cor de cada lata: lida do CSS na hora de pintar, pra seguir o tema
export const sprayVars: Record<SprayColor, string> = {
  roxo: '--spray',
  branco: '--paper',
  preto: '--ink',
}

let state: SprayState = { on: false, tool: 'spray', color: 'roxo' }

export function getSpray(): SprayState {
  return state
}

export function setSpray(patch: Partial<SprayState>): void {
  state = { ...state, ...patch }
  document.body.classList.toggle('spraying', state.on)
  window.dispatchEvent(new Event('fabi:spray'))
}

export function toggleSpray(): void {
  setSpray({ on: !state.on })
}

export function clearWall(): void {
  window.dispatchEvent(new Event('fabi:spray:clear'))
}

function subscribe(cb: () => void) {
  window.addEventListener('fabi:spray', cb)
  return () => window.removeEventListener('fabi:spray', cb)
}

export function useSpray(): SprayState {
  return useSyncExternalStore(subscribe, getSpray)
}
