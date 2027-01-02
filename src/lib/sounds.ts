const KEY = 'fabi:sound'

export function soundEnabled(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'on'
  } catch {
    return false
  }
}

export function setSoundEnabled(on: boolean): void {
  try {
    window.localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* localStorage pode estar bloqueado; segue sem persistir */
  }
  window.dispatchEvent(new Event('fabi:sound:change'))
}

let audioCtx: AudioContext | null = null

export function play(kind: 'tap' | 'blip' | 'hover' | 'wake' | 'xd' | 'nham'): void {
  if (!soundEnabled()) return

  const ResolvedCtx: typeof AudioContext | null =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ?? null
  if (!ResolvedCtx) return

  audioCtx = audioCtx ?? new ResolvedCtx()
  if (audioCtx.state === 'suspended') void audioCtx.resume()

  const now = audioCtx.currentTime
  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()

  const cfg = {
    tap: { freq: 240, freq2: 180, type: 'triangle' as OscillatorType, vol: 0.035, dur: 0.05 },
    blip: { freq: 620, freq2: 520, type: 'sine' as OscillatorType, vol: 0.045, dur: 0.08 },
    hover: { freq: 880, freq2: 820, type: 'sine' as OscillatorType, vol: 0.018, dur: 0.035 },
    wake: { freq: 300, freq2: 760, type: 'sine' as OscillatorType, vol: 0.05, dur: 0.16 },
    xd: { freq: 520, freq2: 1180, type: 'triangle' as OscillatorType, vol: 0.06, dur: 0.2 },
    nham: { freq: 200, freq2: 90, type: 'square' as OscillatorType, vol: 0.03, dur: 0.09 },
  }[kind]

  osc.type = cfg.type
  osc.frequency.setValueAtTime(cfg.freq, now)
  osc.frequency.exponentialRampToValueAtTime(cfg.freq2, now + cfg.dur)
  gain.gain.setValueAtTime(cfg.vol, now)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + cfg.dur)

  osc.connect(gain).connect(audioCtx.destination)
  osc.start(now)
  osc.stop(now + cfg.dur + 0.02)
}
