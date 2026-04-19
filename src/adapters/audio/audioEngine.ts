export interface AudioEngine {
  supported: boolean
  ready: boolean
  ensureReady: () => Promise<boolean>
  setEnabled: (enabled: boolean) => void
  syncTension: (progress: number, active: boolean) => void
  playPass: (intensity: number) => void
  playTango: () => void
  getLevel: () => number
  dispose: () => void
}

class WebAudioEngine implements AudioEngine {
  supported = true
  ready = false

  private context: AudioContext | null = null
  private master: GainNode | null = null
  private filter: BiquadFilterNode | null = null
  private lfo: OscillatorNode | null = null
  private lfoGain: GainNode | null = null
  private baseLevel: ConstantSourceNode | null = null
  private analyser: AnalyserNode | null = null
  private enabled = true
  private spectrum = new Uint8Array(64)
  private speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window
  private lastChantAt = 0

  async ensureReady() {
    if (this.ready) {
      if (this.context?.state === 'suspended') {
        await this.context.resume()
      }

      return true
    }

    const audioGlobal = globalThis as typeof globalThis & {
      AudioContext?: typeof AudioContext
      webkitAudioContext?: typeof AudioContext
    }
    const AudioContextCtor =
      audioGlobal.AudioContext ?? audioGlobal.webkitAudioContext

    if (!AudioContextCtor) {
      this.supported = this.speechSupported
      this.ready = this.speechSupported
      return this.ready
    }

    const context = new AudioContextCtor()
    const master = context.createGain()
    const filter = context.createBiquadFilter()
    const padGain = context.createGain()
    const baseLevel = context.createConstantSource()
    const lfo = context.createOscillator()
    const lfoGain = context.createGain()
    const carrier = context.createOscillator()
    const analyser = context.createAnalyser()

    master.gain.value = 0.18
    filter.type = 'lowpass'
    filter.frequency.value = 420
    padGain.gain.value = 0
    baseLevel.offset.value = 0.03
    lfo.type = 'sine'
    lfo.frequency.value = 1.1
    lfoGain.gain.value = 0.04
    carrier.type = 'triangle'
    carrier.frequency.value = 84
    analyser.fftSize = 128

    baseLevel.connect(padGain.gain)
    lfo.connect(lfoGain)
    lfoGain.connect(padGain.gain)
    carrier.connect(filter)
    filter.connect(padGain)
    padGain.connect(analyser)
    analyser.connect(master)
    master.connect(context.destination)

    baseLevel.start()
    lfo.start()
    carrier.start()

    this.context = context
    this.master = master
    this.filter = filter
    this.baseLevel = baseLevel
    this.lfo = lfo
    this.lfoGain = lfoGain
    this.analyser = analyser
    this.ready = true

    await context.resume()
    return true
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    this.master?.gain.setTargetAtTime(
      enabled ? 0.18 : 0,
      this.context?.currentTime ?? 0,
      0.1,
    )

    if (!enabled && this.speechSupported) {
      window.speechSynthesis.cancel()
    }
  }

  syncTension(progress: number, active: boolean) {
    const clamped = Math.max(0, Math.min(progress, 1))

    if (this.ready && this.context && this.enabled) {
      const targetBase = active ? 0.03 + clamped * 0.1 : 0
      const targetDepth = active ? 0.04 + clamped * 0.12 : 0
      const targetRate = active ? 1.3 + clamped * 2.8 : 0.25
      const targetFilter = 320 + clamped * 500

      this.baseLevel?.offset.setTargetAtTime(
        targetBase,
        this.context.currentTime,
        0.08,
      )
      this.lfoGain?.gain.setTargetAtTime(
        targetDepth,
        this.context.currentTime,
        0.08,
      )
      this.lfo?.frequency.setTargetAtTime(
        targetRate,
        this.context.currentTime,
        0.08,
      )
      this.filter?.frequency.setTargetAtTime(
        targetFilter,
        this.context.currentTime,
        0.08,
      )
    }

    if (!this.enabled || !this.speechSupported) {
      return
    }

    if (!active) {
      return
    }

    const now = performance.now()
    const nextInterval = 900 - clamped * 520

    if (now - this.lastChantAt < nextInterval) {
      return
    }

    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      return
    }

    this.lastChantAt = now
    this.speak('tingo', 1 + clamped * 0.28, 0.95 + clamped * 0.2)
  }

  playPass(intensity: number) {
    if (!this.context || !this.master || !this.enabled) {
      return
    }

    const time = this.context.currentTime
    const oscillator = this.context.createOscillator()
    const gain = this.context.createGain()

    oscillator.type = 'square'
    oscillator.frequency.setValueAtTime(240 + intensity * 120, time)
    oscillator.frequency.exponentialRampToValueAtTime(480, time + 0.08)

    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(0.08, time + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12)

    oscillator.connect(gain)
    gain.connect(this.master)
    oscillator.start(time)
    oscillator.stop(time + 0.14)
  }

  playTango() {
    if (this.context && this.master && this.enabled) {
      const time = this.context.currentTime
      const oscillator = this.context.createOscillator()
      const filter = this.context.createBiquadFilter()
      const gain = this.context.createGain()

      oscillator.type = 'sawtooth'
      oscillator.frequency.setValueAtTime(360, time)
      oscillator.frequency.exponentialRampToValueAtTime(48, time + 0.4)

      filter.type = 'bandpass'
      filter.frequency.value = 820

      gain.gain.setValueAtTime(0.0001, time)
      gain.gain.exponentialRampToValueAtTime(0.22, time + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.55)

      oscillator.connect(filter)
      filter.connect(gain)
      gain.connect(this.master)
      oscillator.start(time)
      oscillator.stop(time + 0.6)
    }

    if (this.enabled && this.speechSupported) {
      window.speechSynthesis.cancel()
      this.speak('tango', 1.1, 0.7)
    }
  }

  getLevel() {
    if (!this.analyser) {
      return 0
    }

    this.analyser.getByteFrequencyData(this.spectrum)
    const total = this.spectrum.reduce((sum, value) => sum + value, 0)
    return total / (this.spectrum.length * 255)
  }

  dispose() {
    if (this.speechSupported) {
      window.speechSynthesis.cancel()
    }
    void this.context?.close()
  }

  private speak(text: string, rate: number, pitch: number) {
    if (!this.speechSupported) {
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = rate
    utterance.pitch = pitch
    utterance.volume = 0.9
    window.speechSynthesis.speak(utterance)
  }
}

class SilentAudioEngine implements AudioEngine {
  supported = false
  ready = false

  async ensureReady() {
    return false
  }

  setEnabled() {}

  syncTension() {}

  playPass() {}

  playTango() {}

  getLevel() {
    return 0
  }

  dispose() {}
}

export function createAudioEngine(): AudioEngine {
  return typeof window === 'undefined' ? new SilentAudioEngine() : new WebAudioEngine()
}
