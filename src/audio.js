const STORAGE_KEY = 'brigantinus-sound';

export class SoundEngine {
  constructor() {
    this.enabled = true;
    try {
      this.enabled = localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
      this.enabled = true;
    }
    this.ctx = null;
    this.master = null;
    this.noise = null;
  }

  unlock() {
    if (!this.enabled) return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      if (!this.ctx) {
        this.ctx = new AudioCtor();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.7;
        this.master.connect(this.ctx.destination);
        const length = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
        this.noise = buffer;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch {
      this.ctx = null;
      this.master = null;
      return null;
    }
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    try {
      localStorage.setItem(STORAGE_KEY, this.enabled ? 'on' : 'off');
    } catch {
      // localStorage kann im privaten Modus gesperrt sein
    }
    if (this.enabled) {
      this.unlock();
      this.play('toggleOn');
    }
  }

  tone({ freq, start = 0, duration = 0.25, type = 'sine', gain = 0.04, slideTo = null }) {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.master || ctx.state !== 'running') return;
    try {
      const t0 = ctx.currentTime + start;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + duration + 0.04);
    } catch {
      // Audio ist optional
    }
  }

  air({ start = 0, duration = 0.7, gain = 0.035, freq = 1800 }) {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.noise || ctx.state !== 'running') return;
    try {
      const t0 = ctx.currentTime + start;
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, t0);
      filter.frequency.exponentialRampToValueAtTime(freq * 2.1, t0 + duration * 0.65);
      filter.Q.value = 0.9;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + duration * 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      src.start(t0);
      src.stop(t0 + duration + 0.05);
    } catch {
      // Audio ist optional
    }
  }

  play(name) {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    switch (name) {
      case 'click':
        this.tone({ freq: 560, duration: 0.07, gain: 0.024, type: 'triangle' });
        break;
      case 'select':
        this.tone({ freq: 523.25, duration: 0.24, gain: 0.034, type: 'triangle' });
        this.tone({ freq: 783.99, start: 0.06, duration: 0.34, gain: 0.03, type: 'sine' });
        break;
      case 'magic':
        this.air({ start: 0, duration: 1.05, gain: 0.028, freq: 1400 });
        [392, 523.25, 659.25, 880].forEach((freq, i) => {
          this.tone({ freq, start: 0.05 + i * 0.085, duration: 0.6, gain: 0.028, type: 'sine' });
          this.tone({ freq: freq * 2, start: 0.05 + i * 0.085, duration: 0.35, gain: 0.009, type: 'sine' });
        });
        break;
      case 'start':
        this.air({ start: 0, duration: 0.9, gain: 0.036, freq: 1100 });
        [261.63, 392, 523.25, 783.99].forEach((freq, i) => {
          this.tone({ freq, start: 0.04 + i * 0.09, duration: 0.9, gain: 0.038, type: 'triangle' });
        });
        break;
      case 'finale':
        this.air({ start: 0, duration: 2.4, gain: 0.034, freq: 900 });
        [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          this.tone({ freq, start: 0.12 + i * 0.22, duration: 1.5, gain: 0.032, type: 'sine' });
          this.tone({ freq: freq * 0.5, start: 0.12 + i * 0.22, duration: 1.7, gain: 0.022, type: 'triangle' });
        });
        this.tone({ freq: 130.81, start: 1.2, duration: 2.6, gain: 0.03, type: 'sine' });
        break;
      case 'sparkle':
        [1046.5, 1318.5, 1567.98, 2093].forEach((freq, i) => {
          this.tone({ freq, start: i * 0.055, duration: 0.45, gain: 0.02, type: 'sine' });
        });
        break;
      case 'toggleOn':
        this.tone({ freq: 659.25, duration: 0.12, gain: 0.026, type: 'sine' });
        this.tone({ freq: 987.77, start: 0.07, duration: 0.2, gain: 0.02, type: 'sine' });
        break;
      case 'reset':
        [523.25, 392, 329.63].forEach((freq, i) => {
          this.tone({ freq, start: i * 0.07, duration: 0.3, gain: 0.025, type: 'triangle' });
        });
        break;
      default:
        break;
    }
  }

  thunder(delay = 0.55) {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.noise || ctx.state !== 'running') return;
    try {
      const t0 = ctx.currentTime + delay;
      // tiefes Grollen
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(150, t0);
      filter.frequency.exponentialRampToValueAtTime(65, t0 + 2.2);
      filter.Q.value = 0.7;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.13, t0 + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.7);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      src.start(t0);
      src.stop(t0 + 2.9);
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(48, t0);
      osc.frequency.exponentialRampToValueAtTime(34, t0 + 1.8);
      og.gain.setValueAtTime(0.0001, t0);
      og.gain.exponentialRampToValueAtTime(0.055, t0 + 0.18);
      og.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.1);
      osc.connect(og);
      og.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 2.2);
    } catch {
      // Donner ist optional
    }
  }
}
