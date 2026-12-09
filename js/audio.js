// Roque Castel — musique et bruitages synthétisés (Web Audio, aucun fichier)
'use strict';
const Snd = {
  ctx: null, master: null, music: null, sfxBus: null, verb: null, on: true,
  track: null, want: null, timer: null,
  init() {
    if (this.ctx) { this.resume(); return; }
    try { const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C(); } catch (e) { return; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = this.on ? 0.9 : 0; this.master.connect(c.destination);
    this.music = c.createGain(); this.music.gain.value = 0.55;
    this.sfxBus = c.createGain(); this.sfxBus.gain.value = 0.5;
    this.verb = c.createConvolver(); this.verb.buffer = this.impulse(3.2);
    const vg = c.createGain(); vg.gain.value = 0.7; this.verb.connect(vg); vg.connect(this.master);
    this.music.connect(this.master); this.music.connect(this.verb);
    this.sfxBus.connect(this.master);
    const sv = c.createGain(); sv.gain.value = 0.25; this.sfxBus.connect(sv); sv.connect(this.verb);
    this.noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (this.want) this.play(this.want.name, this.want.floor, true);
  },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  setOn(v) { this.on = v; if (this.master) this.master.gain.setTargetAtTime(v ? 0.9 : 0, this.ctx.currentTime, 0.05); },
  impulse(sec) {
    const c = this.ctx, len = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    return b;
  },
  mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); },

  // ---------- Bruitages rétro ----------
  tone(type, f0, f1, dur, vol, delay = 0, dest) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(dest || this.sfxBus); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, type, f0, f1, delay = 0) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  sfx(n) {
    if (!this.ctx || !this.on) return;
    switch (n) {
      case 'jump': this.tone('square', 260, 520, 0.11, 0.12); break;
      case 'swing': this.noise(0.09, 0.35, 'bandpass', 4200, 1400); break;
      case 'hit': this.tone('square', 220, 60, 0.12, 0.2); this.noise(0.06, 0.3, 'lowpass', 3000, 400); break;
      case 'kill': this.tone('square', 420, 70, 0.28, 0.18); this.noise(0.2, 0.2, 'lowpass', 2000, 200); break;
      case 'hurt': this.tone('sawtooth', 240, 50, 0.35, 0.25); this.noise(0.15, 0.3, 'lowpass', 1500, 200); break;
      case 'coin': this.tone('square', 988, 988, 0.05, 0.08); this.tone('square', 1319, 1319, 0.09, 0.08, 0.05); break;
      case 'chest': [523, 659, 784, 1047].forEach((f, i) => this.tone('square', f, f, 0.12, 0.09, i * 0.07)); break;
      case 'upgrade': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.tone('triangle', f, f, 0.25, 0.14, i * 0.06)); break;
      case 'roll': this.noise(0.22, 0.25, 'lowpass', 900, 200); break;
      case 'break': this.noise(0.35, 0.5, 'lowpass', 1200, 100); this.tone('square', 90, 40, 0.25, 0.2); break;
      case 'heal': [523, 659, 784, 1047].forEach((f, i) => this.tone('sine', f, f, 0.3, 0.15, i * 0.09)); break;
      case 'buy': this.sfx('coin'); [659, 880].forEach((f, i) => this.tone('triangle', f, f, 0.2, 0.12, 0.1 + i * 0.08)); break;
      case 'deny': this.tone('square', 150, 140, 0.1, 0.12); this.tone('square', 120, 110, 0.14, 0.12, 0.12); break;
      case 'door': this.noise(0.5, 0.3, 'lowpass', 600, 80); break;
      case 'roar': this.tone('sawtooth', 110, 55, 0.9, 0.22); this.noise(0.8, 0.25, 'bandpass', 500, 150); break;
      case 'slam': this.tone('sine', 100, 30, 0.45, 0.45); this.noise(0.3, 0.4, 'lowpass', 900, 80); break;
      case 'throw': this.tone('square', 640, 300, 0.12, 0.08); break;
      case 'talk': this.tone('square', 300 + Math.random() * 200, 280, 0.05, 0.05); break;
      case 'crit': this.tone('square', 880, 220, 0.12, 0.16); this.noise(0.1, 0.35, 'highpass', 3000, 1500); break;
      case 'clear': [523, 784, 1047].forEach((f, i) => this.tone('triangle', f, f, 0.18, 0.1, i * 0.08)); break;
      case 'tick': this.tone('square', 1400, 1100, 0.03, 0.05); break;
      case 'select': this.tone('square', 660, 660, 0.05, 0.07); break;
      case 'confirm': this.tone('square', 523, 523, 0.06, 0.08); this.tone('square', 784, 784, 0.1, 0.08, 0.06); break;
      case 'drop': this.tone('sine', 1800 + Math.random() * 600, 600, 0.15, 0.05); break;
      case 'die': [392, 330, 262, 196, 131].forEach((f, i) => this.tone('square', f, f * 0.9, 0.22, 0.12, i * 0.14)); break;
    }
  },

  // ---------- Musique d'ambiance ----------
  play(name, floor = 1, force) {
    this.want = { name, floor };
    if (!this.ctx) return;
    const id = name + ':' + floor;
    if (!force && this.track && this.track.id === id) return;
    this.stop();
    const c = this.ctx, bus = c.createGain();
    bus.gain.setValueAtTime(0.0001, c.currentTime); bus.gain.exponentialRampToValueAtTime(1, c.currentTime + 2.5);
    bus.connect(this.music);
    const T = this.theme(name, floor);
    const tr = this.track = { id, bus, T, step: 0, next: c.currentTime + 0.1, nodes: [] };
    // bourdon grave
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = T.droneCut; lp.Q.value = 3; lp.connect(bus);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = T.droneCut * 0.5; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    const dg = c.createGain(); dg.gain.value = T.droneVol; dg.connect(lp);
    [0, 0.08, 7].forEach(dt => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = this.mtof(T.root - 12 + (dt === 7 ? 7 : 0)) * (1 + (dt === 0.08 ? 0.004 : 0)); o.connect(dg); o.start(); tr.nodes.push(o); });
    tr.nodes.push(lfo);
    this.timer = setInterval(() => this.tick(), 60);
  },
  stop() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    const tr = this.track; if (!tr) return;
    const c = this.ctx;
    tr.bus.gain.cancelScheduledValues(c.currentTime);
    tr.bus.gain.setValueAtTime(tr.bus.gain.value, c.currentTime);
    tr.bus.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.2);
    setTimeout(() => { tr.nodes.forEach(n => { try { n.stop(); } catch (e) { } }); tr.bus.disconnect(); }, 1400);
    this.track = null;
  },
  theme(name, floor) {
    const minor = [0, 2, 3, 5, 7, 8, 10], major = [0, 2, 4, 5, 7, 9, 11], phryg = [0, 1, 3, 5, 7, 8, 10];
    const r = seeded(floor * 977 + name.length * 31);
    const shift = [0, -2, 3, -4, 1, 5, -1, 2, -3, 4][(floor - 1) % 10];
    const base = { root: 50 + shift, scale: minor, bpm: 58 + (floor % 3) * 4, prog: [0, 5, 3, 4], droneCut: 260, droneVol: 0.05, bell: 0.07, pad: 0.025, drums: 0, drops: 0.05, arp: 0 };
    let T;
    if (name === 'title') T = Object.assign(base, { root: 50, bpm: 52, prog: [0, 5, 2, 6], drops: 0, pad: 0.035 });
    else if (name === 'hub' || name === 'safe') T = Object.assign(base, { root: 53, scale: major, bpm: 70, prog: [0, 5, 3, 4], droneCut: 200, droneVol: 0.03, drops: 0, bell: 0.06, pad: 0.03, arp: 1 });
    else if (name === 'boss') T = Object.assign(base, { scale: phryg, bpm: 132, prog: [0, 1, 0, 6], droneCut: 420, droneVol: 0.06, drums: 1, drops: 0, bell: 0.05, arp: 2 });
    else if (name === 'mega') T = Object.assign(base, { root: 45, scale: phryg, bpm: 140, prog: [0, 1, 5, 4], droneCut: 520, droneVol: 0.07, drums: 2, drops: 0, bell: 0.05, arp: 2, pad: 0.04 });
    else T = base;
    // motif mélodique propre à l'étage
    T.motif = []; for (let i = 0; i < 16; i++) T.motif.push(r() < (T.drums ? 0.55 : 0.4) ? Math.floor(r() * 7) + (r() < 0.3 ? 7 : 0) : -1);
    return T;
  },
  tick() {
    const tr = this.track; if (!tr) return;
    const c = this.ctx, T = tr.T, sd = 60 / T.bpm / 2;
    while (tr.next < c.currentTime + 0.25) { this.step(tr, T, tr.step, tr.next, sd); tr.next += sd; tr.step++; }
  },
  deg(T, d, oct) { const s = T.scale; const o = Math.floor(d / 7); return T.root + 12 * (oct + o) + s[((d % 7) + 7) % 7]; },
  step(tr, T, i, t, sd) {
    const bar = Math.floor(i / 8) % T.prog.length, ch = T.prog[bar], s8 = i % 8;
    if (s8 === 0) {
      // nappe d'accord
      [0, 2, 4].forEach(k => this.voice('triangle', this.mtof(this.deg(T, ch + k, 0)), t, sd * 8, T.pad, 0.9, tr.bus));
      this.voice('sine', this.mtof(this.deg(T, ch, -1)), t, sd * 7, T.pad * 3, 0.05, tr.bus);
    }
    const m = T.motif[i % 16];
    if (m >= 0 && (i % 32 < 24 || T.drums)) this.bell(this.mtof(this.deg(T, ch + m, 1)), t, sd * 6, T.bell, tr.bus);
    if (T.arp === 1 && s8 % 2 === 1) this.bell(this.mtof(this.deg(T, ch + [0, 2, 4, 7][(s8 >> 1) % 4], 0)), t, sd * 3, T.bell * 0.5, tr.bus);
    if (T.arp === 2) this.voice('square', this.mtof(this.deg(T, ch + (s8 % 2 ? 7 : 0), -1)), t, sd * 0.8, 0.025, 0.005, tr.bus);
    if (T.drums) {
      if (s8 === 0 || s8 === 3 || (T.drums > 1 && s8 === 6)) this.kick(t, tr.bus);
      if (s8 === 4) this.snare(t, tr.bus);
    }
    if (T.drops && Math.random() < T.drops) this.bell(1800 + Math.random() * 900, t + Math.random() * sd, 0.18, 0.02, tr.bus);
  },
  voice(type, f, t, dur, vol, att, bus) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(att, dur * 0.5)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
  },
  bell(f, t, dur, vol, bus) {
    const c = this.ctx, g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(bus);
    [[1, 1], [2.01, 0.35], [3.98, 0.12]].forEach(([h, a]) => { const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = f * h; og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.05); });
  },
  kick(t, bus) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.25);
    g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.32);
  },
  snare(t, bus) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = 'bandpass'; f.frequency.value = 1500;
    g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + 0.2);
  }
};
