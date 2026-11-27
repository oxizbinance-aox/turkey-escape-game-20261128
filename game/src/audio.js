// All sound in Turkey Run is synthesised live with the Web Audio API:
// no audio files are shipped, nothing is fetched, and the music adapts
// to the scene (calm on the title screen, tense while chased, frantic
// in the kitchen). The engine stays dormant until the first player
// gesture, because browsers will not let audio start before one.

const NOTE = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.musicMode = 'menu';
    this.nextNoteTime = 0;
    this.step = 0;
    this.timer = null;
  }

  // Call from the first key press or click. Safe to call repeatedly.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.16;
    this.musicGain.connect(this.master);
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.9;
    this.sfxGain.connect(this.master);
    this.nextNoteTime = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.scheduleMusic(), 40);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  setMusicMode(mode) {
    this.musicMode = mode;
  }

  tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol, filterFreq, type = 'bandpass', when = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t0);
  }

  // The turkey's signature sound: three quick descending warbles.
  gobble() {
    this.tone(520, 0.09, 'square', 0.22, 0, 300);
    this.tone(470, 0.09, 'square', 0.22, 0.1, 280);
    this.tone(560, 0.14, 'square', 0.24, 0.2, 320);
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.3, 0, 620);
  }

  land() {
    this.noise(0.08, 0.25, 300, 'lowpass');
  }

  footstep() {
    this.noise(0.05, 0.12, 500, 'lowpass');
  }

  knifeWhoosh() {
    this.noise(0.28, 0.35, 2600, 'bandpass');
    this.tone(900, 0.2, 'sawtooth', 0.06, 0, 300);
  }

  hit() {
    this.tone(160, 0.25, 'sawtooth', 0.4, 0, 60);
    this.noise(0.18, 0.4, 400, 'lowpass');
  }

  pickup() {
    this.tone(660, 0.09, 'sine', 0.3);
    this.tone(990, 0.12, 'sine', 0.3, 0.08);
  }

  feather() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.28, i * 0.07));
  }

  pie() {
    [392, 523, 659].forEach((f, i) => this.tone(f, 0.14, 'sine', 0.3, i * 0.09));
  }

  hideRustle() {
    this.noise(0.3, 0.2, 1200, 'bandpass');
  }

  farmerShout() {
    this.tone(220, 0.3, 'sawtooth', 0.35, 0, 140);
    this.tone(180, 0.25, 'square', 0.2, 0.05, 110);
  }

  spotted() {
    this.tone(1100, 0.08, 'square', 0.25);
    this.tone(1100, 0.08, 'square', 0.25, 0.12);
    this.tone(1400, 0.16, 'square', 0.28, 0.24);
  }

  ovenSizzle() {
    this.noise(0.5, 0.14, 5200, 'highpass');
  }

  caughtSting() {
    [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.3, i * 0.22));
  }

  escapeFanfare() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.32, i * 0.13));
    this.tone(262, 0.9, 'sine', 0.2, 0.13);
  }

  // A tiny step sequencer: bass + plucked lead, tempo and mood by mode.
  scheduleMusic() {
    if (!this.ctx || this.muted) return;
    const patterns = {
      menu: { bpm: 84, bass: [NOTE.C3, NOTE.G3, NOTE.A3, NOTE.F3], lead: [NOTE.E4, NOTE.G4, NOTE.A4, NOTE.G4, NOTE.E4, NOTE.D4, NOTE.C4, NOTE.D4] },
      chase: { bpm: 128, bass: [NOTE.C3, NOTE.C3, NOTE.G3, NOTE.C3, NOTE.A3, NOTE.A3, NOTE.F3, NOTE.G3], lead: [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.E4, NOTE.A4, NOTE.G4, NOTE.F4, NOTE.E4] },
      kitchen: { bpm: 152, bass: [NOTE.C3, NOTE.G3, NOTE.C3, NOTE.G3, NOTE.F3, NOTE.G3, NOTE.A3, NOTE.G3], lead: [NOTE.E5, NOTE.D5, NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.G5] },
      caught: { bpm: 60, bass: [NOTE.C3, NOTE.B3, NOTE.A3, NOTE.G3], lead: [NOTE.E4, NOTE.D4, NOTE.C4, NOTE.B3] },
      escaped: { bpm: 112, bass: [NOTE.C3, NOTE.F3, NOTE.G3, NOTE.C3], lead: [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.E5, NOTE.D5, NOTE.E5, NOTE.C5, NOTE.G4] },
    };
    const pat = patterns[this.musicMode] || patterns.menu;
    const stepDur = 60 / pat.bpm / 2;
    while (this.nextNoteTime < this.ctx.currentTime + 0.15) {
      const i = this.step % pat.bass.length;
      const when = this.nextNoteTime - this.ctx.currentTime;
      this.musicTone(pat.bass[i], stepDur * 0.95, 'triangle', 0.5, when);
      if (this.step % 2 === 0) {
        const li = (this.step / 2) % pat.lead.length;
        this.musicTone(pat.lead[li], stepDur * 1.6, 'sine', 0.32, when);
      }
      this.nextNoteTime += stepDur;
      this.step++;
    }
  }

  musicTone(freq, dur, type, vol, when) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + Math.max(0, when);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
}
