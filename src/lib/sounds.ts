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

function context(): AudioContext | null {
  const ResolvedCtx: typeof AudioContext | null =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ??
    null
  if (!ResolvedCtx) return null

  audioCtx = audioCtx ?? new ResolvedCtx()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

export function play(kind: 'tap' | 'blip' | 'hover' | 'can'): void {
  if (!soundEnabled()) return
  const audioCtx = context()
  if (!audioCtx) return

  const now = audioCtx.currentTime
  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()

  const cfg = {
    tap: { freq: 240, freq2: 180, type: 'triangle' as OscillatorType, vol: 0.035, dur: 0.05 },
    blip: { freq: 620, freq2: 520, type: 'sine' as OscillatorType, vol: 0.045, dur: 0.08 },
    hover: { freq: 880, freq2: 820, type: 'sine' as OscillatorType, vol: 0.018, dur: 0.035 },
    can: { freq: 2200, freq2: 1300, type: 'square' as OscillatorType, vol: 0.02, dur: 0.045 },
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

// chiado de spray: ruído branco num passa-banda, enquanto o dedo tá apertado
let hiss: { src: AudioBufferSourceNode; gain: GainNode } | null = null

export function sprayStart(): void {
  if (!soundEnabled() || hiss) return
  const ctx = context()
  if (!ctx) return
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.loop = true
  const band = ctx.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 5200
  band.Q.value = 0.7
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 0.04)
  src.connect(band).connect(gain).connect(ctx.destination)
  src.start()
  hiss = { src, gain }
}

export function sprayStop(): void {
  if (!hiss || !audioCtx) return
  const { src, gain } = hiss
  hiss = null
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.08)
  src.stop(audioCtx.currentTime + 0.1)
}
