// Pure Web Audio API 8-bit chiptune sound effects (Spectrum / retro beeper vibe).
let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  return ctx
}

type Tone = [freq: number, dur: number, delay?: number, type?: OscillatorType, gain?: number]

function play(tones: Tone[], enabled: boolean) {
  if (!enabled) return
  const c = audio()
  if (!c) return
  const now = c.currentTime
  for (const [freq, dur, delay = 0, type = 'square', peak = 0.055] of tones) {
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now + delay)
    g.gain.setValueAtTime(0.0001, now + delay)
    g.gain.linearRampToValueAtTime(peak, now + delay + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur)
    osc.connect(g)
    g.connect(c.destination)
    osc.start(now + delay)
    osc.stop(now + delay + dur + 0.02)
  }
}

export type SfxKind = 'click' | 'step' | 'trade' | 'crow' | 'error' | 'talk' | 'victory' | 'undo' | 'load'

export function sfx(kind: SfxKind, enabled: boolean) {
  switch (kind) {
    case 'click':
      play([[660, 0.04, 0, 'square', 0.03]], enabled)
      break
    case 'step':
      play([
        [220, 0.045, 0, 'triangle', 0.06],
        [294, 0.05, 0.06, 'triangle', 0.05],
      ], enabled)
      break
    case 'talk':
      play([
        [440, 0.04, 0, 'square', 0.035],
        [523, 0.04, 0.05, 'square', 0.035],
        [494, 0.05, 0.1, 'square', 0.03],
      ], enabled)
      break
    case 'trade':
      play([
        [523, 0.07, 0, 'square', 0.05],
        [659, 0.07, 0.07, 'square', 0.05],
        [784, 0.09, 0.14, 'square', 0.055],
        [1046, 0.16, 0.23, 'square', 0.05],
      ], enabled)
      break
    case 'crow':
      // Playful 8-bit "KY-KY-RI-KÍ!" + gate unlock clunk
      play([
        [620, 0.07, 0, 'sawtooth', 0.05],
        [880, 0.08, 0.08, 'sawtooth', 0.055],
        [740, 0.07, 0.17, 'sawtooth', 0.05],
        [1175, 0.24, 0.25, 'sawtooth', 0.06],
        [180, 0.09, 0.54, 'square', 0.06],
        [260, 0.14, 0.64, 'square', 0.05],
      ], enabled)
      break
    case 'error':
      play([
        [240, 0.08, 0, 'square', 0.045],
        [175, 0.13, 0.09, 'square', 0.045],
      ], enabled)
      break
    case 'undo':
      play([
        [440, 0.05, 0, 'triangle', 0.05],
        [330, 0.07, 0.05, 'triangle', 0.05],
      ], enabled)
      break
    case 'victory':
      play([
        [523, 0.09, 0, 'square', 0.05],
        [659, 0.09, 0.1, 'square', 0.05],
        [784, 0.09, 0.2, 'square', 0.05],
        [1046, 0.14, 0.3, 'square', 0.055],
        [784, 0.08, 0.46, 'square', 0.045],
        [1046, 0.28, 0.55, 'square', 0.06],
      ], enabled)
      break
    case 'load':
      play([
        [920, 0.04, 0, 'square', 0.025],
        [1320, 0.05, 0.05, 'square', 0.025],
      ], enabled)
      break
  }
}
