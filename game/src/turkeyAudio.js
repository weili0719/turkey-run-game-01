// Gobble Run — all sound, synthesised live with WebAudio.
// One clear job: gobbles, dings, thuds and fanfares with no audio files
// and no network. Everything is an oscillator or filtered noise.
export class TurkeyAudio {
  constructor() {
    this.context = null;
    this.muted = false;
    this.enabled = false;
  }

  unlock() {
    if (this.enabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.context = new AC();
      this.enabled = true;
    } catch {
      this.enabled = false;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, dur, type, vol, slideTo, delay = 0) {
    if (!this.enabled || this.muted || !this.context) return;
    const t0 = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.context.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  _noise(dur, vol, lowpass, delay = 0) {
    if (!this.enabled || this.muted || !this.context) return;
    const t0 = this.context.currentTime + delay;
    const len = Math.max(1, Math.floor(this.context.sampleRate * dur));
    const buffer = this.context.createBuffer(1, len, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.context.createBufferSource();
    src.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.context.destination);
    src.start(t0);
  }

  jump() {
    this._tone(280, 0.16, 'sine', 0.16, 620);
  }

  land() {
    this._noise(0.07, 0.08, 500);
  }

  pickup(kind) {
    if (kind === 'pumpkin') {
      this._tone(523, 0.1, 'triangle', 0.18);
      this._tone(784, 0.14, 'triangle', 0.18, null, 0.07);
    } else if (kind === 'feather') {
      this._tone(880, 0.09, 'sine', 0.16);
      this._tone(1174, 0.09, 'sine', 0.16, null, 0.06);
      this._tone(1568, 0.16, 'sine', 0.16, null, 0.12);
    } else {
      this._tone(659, 0.09, 'triangle', 0.16);
      this._tone(988, 0.12, 'triangle', 0.16, null, 0.05);
    }
  }

  stumble() {
    this._noise(0.22, 0.3, 900);
    this._tone(180, 0.25, 'sawtooth', 0.14, 70);
  }

  gobble() {
    // A comic gobble: four quick descending square blips.
    const notes = [420, 360, 320, 250];
    notes.forEach((f, i) => this._tone(f, 0.09, 'square', 0.07, f * 0.8, i * 0.09));
  }

  spotted() {
    this._tone(1200, 0.08, 'square', 0.1, 900);
    this._tone(1200, 0.08, 'square', 0.1, 900, 0.12);
  }

  zone() {
    this._tone(523, 0.12, 'triangle', 0.15);
    this._tone(659, 0.12, 'triangle', 0.15, null, 0.1);
    this._tone(784, 0.2, 'triangle', 0.15, null, 0.2);
  }

  caught() {
    [392, 330, 262, 196].forEach((f, i) => this._tone(f, 0.22, 'sawtooth', 0.12, f * 0.9, i * 0.18));
  }

  escaped() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this._tone(f, 0.22, 'triangle', 0.16, null, i * 0.13));
    this._tone(1568, 0.4, 'sine', 0.12, null, 0.7);
  }
}
