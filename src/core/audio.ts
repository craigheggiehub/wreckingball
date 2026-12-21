/**
 * All sound in Helios Blocks is synthesised with the Web Audio API,
 * so the game needs no audio downloads and starts instantly.
 */
export class SoundFX {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  enabled = true;
  private lastImpact = 0;
  private lastRumble = 0;

  setEnabled(value: boolean): void {
    this.enabled = value;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(value ? 0.85 : 0, this.ctx.currentTime, 0.03);
    }
  }

  /** Must be called from a user gesture at least once. */
  unlock(): void {
    if (!this.enabled) return;
    if (!this.ctx) {
      try {
        const Ctor: typeof AudioContext | undefined =
          window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.85;
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 22;
        comp.ratio.value = 5;
        comp.attack.value = 0.004;
        comp.release.value = 0.22;
        this.master.connect(comp);
        comp.connect(this.ctx.destination);

        const len = Math.floor(this.ctx.sampleRate * 1.6);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.noiseBuffer = buf;
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private noise(duration: number, gainValue: number, filterType: BiquadFilterType, freqStart: number, freqEnd: number, curve: number): void {
    if (!this.ctx || !this.master || !this.noiseBuffer || !this.enabled) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freqStart, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
    filter.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainValue), t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration * curve);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + duration + 0.05);
  }

  private tone(type: OscillatorType, freqStart: number, freqEnd: number, duration: number, gainValue: number, delay = 0): void {
    if (!this.ctx || !this.master || !this.enabled) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainValue), t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  click(): void {
    this.tone('triangle', 520, 300, 0.06, 0.08);
  }

  build(): void {
    this.tone('sine', 180, 90, 0.16, 0.18);
    this.noise(0.18, 0.14, 'bandpass', 900, 300, 0.8);
    for (let i = 0; i < 4; i++) {
      this.tone('square', 320 + i * 90, 260 + i * 70, 0.05, 0.035, 0.06 + i * 0.055);
    }
  }

  plant(): void {
    this.tone('square', 880, 660, 0.05, 0.06);
    this.tone('sine', 220, 160, 0.08, 0.08, 0.02);
  }

  whoosh(): void {
    this.noise(0.55, 0.2, 'bandpass', 220, 1300, 1.3);
  }

  launch(kind: 'rocket' | 'grenade' | 'missile'): void {
    if (kind === 'rocket') {
      this.noise(0.45, 0.26, 'bandpass', 1500, 220, 1.2);
      this.tone('sawtooth', 180, 60, 0.35, 0.14);
    } else if (kind === 'grenade') {
      this.tone('triangle', 260, 140, 0.12, 0.08);
      this.noise(0.2, 0.1, 'highpass', 1200, 500, 0.9);
    } else {
      this.tone('sine', 70, 35, 0.9, 0.28);
      this.noise(0.8, 0.28, 'lowpass', 500, 80, 0.8);
    }
  }

  explode(strength = 1): void {
    const s = Math.max(0.4, Math.min(1.25, strength));
    this.tone('sine', 92, 30, 0.7, 0.55 * s);
    this.tone('triangle', 150, 42, 0.35, 0.32 * s);
    this.noise(0.85, 0.5 * s, 'lowpass', 1700, 90, 0.75);
    this.noise(0.22, 0.36 * s, 'highpass', 1600, 700, 0.9);
  }

  impact(strength = 1): void {
    if (!this.ctx) return;
    const now = performance.now();
    if (now - this.lastImpact < 70) return;
    this.lastImpact = now;
    const s = Math.max(0.3, Math.min(1.2, strength));
    this.tone('sine', 120, 48, 0.22, 0.36 * s);
    this.noise(0.22, 0.28 * s, 'lowpass', 900, 160, 0.8);
  }

  rumble(): void {
    if (!this.ctx) return;
    const now = performance.now();
    if (now - this.lastRumble < 520) return;
    this.lastRumble = now;
    this.noise(1.1, 0.2, 'lowpass', 240, 55, 0.8);
  }

  chime(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone('triangle', n, n, 0.32, 0.11, i * 0.1);
      this.tone('sine', n * 2, n * 2, 0.22, 0.035, i * 0.1);
    });
  }
}
