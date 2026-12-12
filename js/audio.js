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
    this.music = c.createGain(); this.music.gain.value = 0.55 * (this.volM ?? 1);
    this.sfxBus = c.createGain(); this.sfxBus.gain.value = 0.5 * (this.volS ?? 1);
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
  // son qui ondule (grincement de porte, de bois)
  wob(type, f, dur, vol, rate, cut) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), fl = c.createBiquadFilter(), g = c.createGain();
    o.type = type; o.frequency.value = f; l.frequency.value = rate; lg.gain.value = f * 0.12; l.connect(lg); lg.connect(o.frequency);
    fl.type = 'lowpass'; fl.frequency.value = cut; g.gain.setValueAtTime(0.0008, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(fl); fl.connect(g); g.connect(this.sfxBus); o.start(t); l.start(t); o.stop(t + dur + 0.05); l.stop(t + dur + 0.05);
  },
  setVol(m, s) { this.volM = m; this.volS = s; if (!this.ctx) return; this.music.gain.setTargetAtTime(0.55 * m, this.ctx.currentTime, 0.05); this.sfxBus.gain.setTargetAtTime(0.5 * s, this.ctx.currentTime, 0.05); },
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
      case 'cheatOn': [659, 880, 1175, 1568].forEach((f, i) => this.tone('square', f, f * 1.01, 0.09, 0.07, i * 0.05)); break;
      case 'cheatOff': [1175, 880, 659, 440].forEach((f, i) => this.tone('square', f, f * 0.99, 0.09, 0.07, i * 0.05)); break;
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
      case 'clink2': [2600, 3400, 2100].forEach((f, i) => this.tone('triangle', f, f * 0.98, 0.18, 0.06, i * 0.03)); this.noise(0.12, 0.15, 'highpass', 6000, 4000); break;
      case 'zap': this.noise(0.18, 0.4, 'highpass', 5000, 1800); this.tone('sawtooth', 1200, 200, 0.15, 0.12); this.tone('square', 90, 60, 0.12, 0.15, 0.03); break;
      case 'boom': this.tone('sine', 120, 28, 0.55, 0.5); this.noise(0.45, 0.5, 'lowpass', 1800, 60); break;
      case 'crit': this.tone('square', 880, 220, 0.12, 0.16); this.noise(0.1, 0.35, 'highpass', 3000, 1500); break;
      case 'clear': [523, 784, 1047].forEach((f, i) => this.tone('triangle', f, f, 0.18, 0.1, i * 0.08)); break;
      case 'tick': this.tone('square', 1400, 1100, 0.03, 0.05); break;
      case 'select': this.tone('triangle', 392, 386, 0.12, 0.09); this.tone('sine', 784, 780, 0.18, 0.025); this.noise(0.04, 0.05, 'bandpass', 2500, 1800); break;
      case 'confirm': this.tone('triangle', 294, 292, 0.5, 0.1); this.tone('sine', 587, 585, 0.6, 0.04, 0.02); this.tone('triangle', 440, 438, 0.45, 0.06, 0.07); break;
      // ---------- bruitages sombres (v0.18) ----------
      case 'step': this.noise(0.05, 0.05 + Math.random() * 0.03, 'lowpass', 700 + Math.random() * 400, 180); this.tone('sine', 90 + Math.random() * 30, 50, 0.05, 0.03); break;
      case 'land': this.noise(0.12, 0.14, 'lowpass', 900, 120); this.tone('sine', 110, 40, 0.14, 0.09); break;
      case 'thunder': this.noise(2.4, 0.35, 'lowpass', 1400, 60); this.noise(0.25, 0.3, 'highpass', 3000, 900); this.tone('sine', 60, 30, 1.8, 0.12, 0.05); break;
      case 'whoosh': this.noise(0.35, 0.12, 'bandpass', 300, 1400); this.tone('sine', 70, 55, 0.4, 0.05); break;
      case 'close': this.noise(0.25, 0.09, 'bandpass', 1400, 300); break;
      case 'drip': { const f = 900 + Math.random() * 700; this.tone('sine', f, f * 2.2, 0.08, 0.06); this.tone('sine', f * 0.7, f * 1.6, 0.07, 0.025, 0.18); } break;
      case 'wind': this.noise(2.6, 0.05, 'bandpass', 220 + Math.random() * 120, 520 + Math.random() * 300); this.noise(2.2, 0.03, 'bandpass', 700, 260, 0.6); break;
      case 'chain': for (let i = 0; i < 4; i++) { const f = 2200 + Math.random() * 1600; this.tone('square', f, f * 0.98, 0.05, 0.018, i * (0.07 + Math.random() * 0.05)); this.noise(0.03, 0.03, 'highpass', 4000, 3000, i * 0.08); } break;
      case 'creak': this.wob('sawtooth', 120 + Math.random() * 60, 0.9, 0.025, 7, 400); break;
      case 'whisper': for (let i = 0; i < 5; i++) this.noise(0.18 + Math.random() * 0.15, 0.03, 'bandpass', 1800 + Math.random() * 2400, 900 + Math.random() * 1200, i * 0.16); break;
      case 'bubble': for (let i = 0; i < 4; i++) { const f = 160 + Math.random() * 180; this.tone('sine', f, f * 2.4, 0.07, 0.05, i * (0.1 + Math.random() * 0.12)); } break;
      case 'page': this.noise(0.18, 0.06, 'highpass', 3000, 1800); this.noise(0.12, 0.04, 'highpass', 2600, 2000, 0.2); break;
      case 'clock': this.tone('square', 1700, 1650, 0.02, 0.03); this.tone('square', 1300, 1280, 0.02, 0.03, 0.5); break;
      // ---------- v0.22 : nouveaux gardiens ----------
      case 'skitter': for (let i = 0; i < 9; i++) this.noise(0.025, 0.06, 'highpass', 2600 + Math.random() * 2000, 1800, i * (0.03 + Math.random() * 0.03)); break;
      case 'moan': this.wob('sine', 150 + Math.random() * 30, 1.8, 0.07, 2.5, 700); this.wob('triangle', 225, 1.6, 0.03, 3.2, 900); this.noise(1.4, 0.03, 'bandpass', 500, 300); break;
      case 'gulp': this.tone('sine', 260, 60, 0.28, 0.16); this.noise(0.25, 0.1, 'lowpass', 600, 120); this.tone('sine', 120, 50, 0.2, 0.08, 0.18); break;
      case 'flap': this.noise(0.09, 0.12, 'lowpass', 900, 200); this.noise(0.09, 0.1, 'lowpass', 800, 200, 0.14); break;
      case 'scream': this.noise(1.3, 0.12, 'bandpass', 1400, 3200); this.wob('sawtooth', 820, 1.4, 0.035, 11, 2600); this.wob('sawtooth', 1230, 1.2, 0.02, 9, 3400); break;
      case 'giggle': [880, 830, 790, 740, 700].forEach((f, i) => this.tone('sine', f * 1.02, f, 0.09, 0.04, i * 0.09)); this.noise(0.5, 0.02, 'highpass', 3000, 2000); break;
      case 'musicbox': [76, 79, 83, 81, 79, 76, 74, 76].forEach((m, i) => { const f = this.mtof(m) * (1 + (Math.random() - 0.5) * 0.012); this.tone('sine', f, f, 0.6, 0.035, i * 0.2); this.tone('sine', f * 2.01, f * 2, 0.3, 0.01, i * 0.2); }); break;
      case 'snip': this.noise(0.05, 0.14, 'highpass', 4000, 2500); this.tone('square', 2400, 1800, 0.04, 0.03); this.noise(0.05, 0.12, 'highpass', 4500, 3000, 0.09); break;
      case 'crack': this.noise(0.12, 0.14, 'highpass', 3200, 1200); this.tone('square', 1900, 600, 0.06, 0.04); break;
      case 'ink': this.noise(0.4, 0.1, 'lowpass', 500, 90); this.tone('sine', 90, 45, 0.4, 0.08); break;
      case 'whip': this.noise(0.16, 0.12, 'bandpass', 600, 3800); this.tone('sine', 300, 900, 0.1, 0.04); break;
      case 'bell': this.tone('sine', 98, 97, 3.2, 0.06); this.tone('sine', 196.5, 196, 2.6, 0.03); this.tone('sine', 293, 292, 1.8, 0.015); break;
      case 'soul': [523, 659, 988].forEach((f, i) => this.tone('sine', f, f * 1.01, 0.5, 0.035, i * 0.08)); this.noise(0.5, 0.03, 'bandpass', 2400, 900); break;
      case 'climb': this.noise(0.06, 0.05, 'bandpass', 900, 500); this.tone('sawtooth', 140, 120, 0.06, 0.015); break;
      case 'bind': this.tone('triangle', 220, 218, 0.3, 0.08); this.tone('triangle', 330, 329, 0.35, 0.06, 0.08); break;
      case 'drop': this.tone('sine', 1800 + Math.random() * 600, 600, 0.15, 0.05); break;
      // ----- bestiaire : plusieurs bruits propres à chaque créature -----
      case 'rat_squeak': this.tone('square', 1900 + Math.random() * 400, 2700, 0.05, 0.05); this.tone('square', 2500, 1600, 0.07, 0.04, 0.06); break;
      case 'rat_chitter': for (let i = 0; i < 5; i++) this.noise(0.025, 0.12, 'highpass', 4000, 3000, i * 0.045); break;
      case 'rat_die': this.tone('sine', 2600, 500, 0.3, 0.09); this.tone('square', 1800, 400, 0.18, 0.04, 0.03); break;
      case 'bat_screech': this.tone('sawtooth', 3400, 2600, 0.09, 0.035); this.tone('sawtooth', 3600, 2900, 0.07, 0.03, 0.11); break;
      case 'bat_flap': this.noise(0.07, 0.12, 'lowpass', 700, 180); break;
      case 'bat_die': this.tone('sawtooth', 3000, 900, 0.25, 0.05); break;
      case 'skel_rattle': for (let i = 0; i < 7; i++) this.tone('triangle', 900 + Math.random() * 900, 600, 0.03, 0.06, i * (0.03 + Math.random() * 0.03)); break;
      case 'skel_step': this.tone('triangle', 700, 500, 0.03, 0.04); break;
      case 'skel_die': for (let i = 0; i < 11; i++) this.tone('triangle', 1400 - i * 70 + Math.random() * 200, 400, 0.05, 0.08, i * 0.04 + Math.random() * 0.02); this.noise(0.25, 0.15, 'bandpass', 1800, 600, 0.05); break;
      case 'fou_laugh': for (let i = 0; i < 5; i++) { const f = 360 + i * 30 + Math.random() * 40; this.tone('sawtooth', f, f * 0.8, 0.07, 0.06, i * 0.1); } break;
      case 'fou_scream': this.tone('sawtooth', 500, 1300, 0.35, 0.08); this.noise(0.3, 0.15, 'bandpass', 1500, 2500); break;
      case 'fou_die': this.tone('sawtooth', 700, 180, 0.4, 0.08); break;
      case 'lant_hum': this.tone('sine', 220, 230, 0.6, 0.05); this.tone('sine', 331, 329, 0.6, 0.03); break;
      case 'lant_shoot': this.tone('sine', 500, 1500, 0.22, 0.08); this.tone('triangle', 750, 2000, 0.18, 0.04, 0.02); break;
      case 'lant_die': [1200, 900, 600, 300].forEach((f, i) => this.tone('sine', f, f * 0.7, 0.2, 0.06, i * 0.06)); break;
      case 'garg_stone': this.noise(0.35, 0.25, 'lowpass', 500, 120); this.tone('square', 70, 50, 0.3, 0.06); break;
      case 'garg_screech': this.tone('sawtooth', 1500, 600, 0.35, 0.07); this.noise(0.3, 0.12, 'bandpass', 2400, 900); break;
      case 'garg_die': this.noise(0.5, 0.4, 'lowpass', 1400, 90); this.tone('square', 120, 40, 0.4, 0.12); break;
      // ----- le Rat-Roi -----
      case 'rr_screech': this.tone('sawtooth', 700, 2600, 0.25, 0.1); this.tone('sawtooth', 2600, 1400, 0.4, 0.09, 0.25); this.noise(0.5, 0.2, 'bandpass', 3000, 1200); break;
      case 'rr_squeal': this.tone('square', 1500, 3000, 0.12, 0.07); this.tone('square', 2800, 2000, 0.15, 0.06, 0.12); break;
      case 'rr_chitter': for (let i = 0; i < 8; i++) this.tone('square', 2200 + Math.random() * 800, 1800, 0.025, 0.05, i * 0.05); break;
      case 'rr_chomp': [0, 0.12].forEach(d => { this.tone('square', 300, 120, 0.06, 0.15, d); this.noise(0.05, 0.3, 'highpass', 2500, 1500, d); }); break;
      // ----- le Bourreau -----
      case 'bo_step': this.tone('sine', 80, 38, 0.18, 0.3); this.noise(0.1, 0.18, 'lowpass', 500, 100); break;
      case 'bo_grunt': this.tone('sawtooth', 130, 85, 0.3, 0.12); this.noise(0.25, 0.1, 'lowpass', 600, 200); break;
      case 'bo_whoosh': this.noise(0.4, 0.45, 'bandpass', 250, 2600); break;
      case 'bo_chain': for (let i = 0; i < 6; i++) this.tone('square', 2400 + Math.random() * 1400, 2000, 0.04, 0.035, i * 0.06 + Math.random() * 0.03); break;
      case 'bo_laugh': for (let i = 0; i < 4; i++) { this.tone('sawtooth', 120 - i * 6, 95 - i * 6, 0.16, 0.14, i * 0.22); this.noise(0.12, 0.08, 'lowpass', 700, 300, i * 0.22); } break;
      // ----- le Geôlier -----
      case 'ge_clank': this.tone('square', 160, 90, 0.12, 0.12); this.tone('triangle', 2300, 1900, 0.08, 0.05); this.noise(0.1, 0.15, 'lowpass', 900, 150); break;
      case 'ge_keys': for (let i = 0; i < 10; i++) this.tone('sine', 2800 + Math.random() * 2200, 2600, 0.08, 0.04, Math.random() * 0.4); break;
      case 'ge_whirl': this.noise(0.3, 0.3, 'bandpass', 600, 1800); break;
      case 'ge_laugh': for (let i = 0; i < 5; i++) { this.tone('sawtooth', 95 - i * 4, 75, 0.17, 0.15, i * 0.2); this.tone('square', 190 - i * 8, 150, 0.12, 0.04, i * 0.2); } break;
      case 'ge_roar': this.tone('sawtooth', 90, 40, 1.4, 0.25); this.tone('square', 135, 60, 1.2, 0.08); this.noise(1.2, 0.3, 'bandpass', 400, 120); break;
      // ----- ambiance -----
      case 'torch': this.noise(0.3, 0.35, 'bandpass', 500, 3200); this.tone('sine', 120, 60, 0.2, 0.15); break;
      case 'heartbeat': this.tone('sine', 65, 40, 0.14, 0.4); this.tone('sine', 60, 38, 0.16, 0.3, 0.2); break;
      case 'door_big': this.noise(1.1, 0.35, 'lowpass', 400, 60); this.tone('sawtooth', 70, 50, 1.0, 0.06); this.tone('square', 900, 700, 0.06, 0.04, 0.9); break;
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
    else if (name === 'boss') T = Object.assign(base, { root: 45 + (floor % 3), scale: phryg, bpm: 150, prog: [0, 1, 0, 6, 0, 1, 5, 4], droneCut: 480, droneVol: 0.06, drums: 2, drops: 0, bell: 0.0, arp: 0, bass16: 1, hats: 1, lead: 1, pad: 0.03 });
    else if (name === 'mega') T = Object.assign(base, { root: 43, scale: phryg, bpm: 160, prog: [0, 1, 5, 4, 0, 1, 6, 5], droneCut: 560, droneVol: 0.07, drums: 3, drops: 0, bell: 0.0, arp: 0, bass16: 1, hats: 1, lead: 1, pad: 0.045, choir: 1 });
    else if (name === 'treasure') T = Object.assign(base, { root: 57, scale: [0, 2, 4, 6, 7, 9, 11], bpm: 72, prog: [0, 3, 5, 1], droneCut: 180, droneVol: 0.025, drops: 0.07, bell: 0.05, pad: 0.03, arp: 3 });
    else {
      // musique propre au décor de l'étage
      const M = themeOf(floor).music, SC = { minor, phryg, dorian: [0, 2, 3, 5, 7, 9, 10], harmonic: [0, 2, 3, 5, 7, 8, 11] };
      T = Object.assign(base, { root: M.root + (floor % 2 ? 0 : 2), scale: SC[M.scale] || minor, bpm: M.bpm, flavor: M.flavor });
      if (M.flavor === 'organ') Object.assign(T, { bell: 0.04, pad: 0.02, drops: 0.02, droneVol: 0.07 });
      if (M.flavor === 'harpsi') Object.assign(T, { bell: 0.04, drops: 0.03 });
    }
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
    if (T.flavor === 'pluck' && s8 % 2 === 0) this.voice('triangle', this.mtof(this.deg(T, ch + [0, 4, 2, 4][(s8 >> 1) % 4], -1)), t, sd * 0.6, 0.06, 0.004, tr.bus);
    if (T.flavor === 'harpsi') this.voice('square', this.mtof(this.deg(T, ch + [0, 2, 4, 7, 4, 2, 0, 2][s8], 1)), t, sd * 0.5, 0.016, 0.002, tr.bus);
    if (T.flavor === 'waltz' && (s8 === 0 || s8 === 3 || s8 === 6)) { if (s8 === 0) this.voice('sine', this.mtof(this.deg(T, ch, -1)), t, sd * 2.5, 0.09, 0.01, tr.bus); else [2, 4].forEach(k => this.voice('triangle', this.mtof(this.deg(T, ch + k, 0)), t, sd * 1.2, 0.025, 0.01, tr.bus)); }
    if (T.flavor === 'organ' && s8 === 0) { [0, 2, 4, 7].forEach(k => this.voice('sawtooth', this.mtof(this.deg(T, ch + k, 0)), t, sd * 8, 0.008, sd * 2, tr.bus)); if (bar % 2 === 0) this.bell(this.mtof(this.deg(T, ch, -1)), t, sd * 10, 0.07, tr.bus); }
    if (T.arp === 3) { const n = [0, 2, 4, 7, 9, 7, 4, 2][s8]; this.bell(this.mtof(this.deg(T, ch + n, 2)), t, sd * 4, 0.035, tr.bus); if (s8 % 2) this.bell(this.mtof(this.deg(T, ch + n + 2, 2)), t + sd / 2, sd * 3, 0.02, tr.bus); }
    if (T.drums) {
      if (s8 === 0 || s8 === 3 || (T.drums > 1 && s8 === 6) || (T.drums > 2 && s8 === 7)) this.kick(t, tr.bus);
      if (s8 === 4) this.snare(t, tr.bus);
      if (T.drums > 1 && bar % 4 === 3 && s8 >= 6) { this.tom(t, 160, tr.bus); this.tom(t + sd / 2, 120, tr.bus); }
    }
    if (T.hats) { this.hat(t + sd / 2, 0.05, tr.bus); if (s8 % 2 === 0) this.hat(t, 0.03, tr.bus); }
    if (T.bass16) { const r = this.deg(T, ch, -2); [0, 1].forEach(h => { const oct = (s8 * 2 + h) % 4 === 3 ? 12 : 0; this.bass(this.mtof(r + oct), t + h * sd / 2, sd / 2 * 0.9, tr.bus); }); }
    if (T.lead && m >= 0 && i % 64 >= 32) this.lead(this.mtof(this.deg(T, ch + m, 1)), t, sd * 1.8, tr.bus);
    if (T.choir && s8 === 0 && bar % 2 === 0) [0, 2, 4].forEach(k => this.voice('sawtooth', this.mtof(this.deg(T, ch + k, 0)), t, sd * 16, 0.012, sd * 4, tr.bus));
    if (T.drops && Math.random() < T.drops) this.bell(1800 + Math.random() * 900, t + Math.random() * sd, 0.18, 0.02, tr.bus);
  },
  voice(type, f, t, dur, vol, att, bus) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(att, dur * 0.5)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
  },
  bell(f, t, dur, vol, bus) {
    if (!(vol > 0)) return;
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
  hat(t, vol, bus) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + 0.06);
  },
  tom(t, f0, bus) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.5, t + 0.2);
    g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.24);
  },
  // basse saturée des combats de boss
  bass(f, t, dur, bus) {
    const c = this.ctx;
    if (!this.dist) { this.dist = c.createWaveShaper(); const n = 256, cv = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / n * 2 - 1; cv[i] = Math.tanh(x * 3); } this.dist.curve = cv; }
    const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), sh = c.createWaveShaper();
    sh.curve = this.dist.curve; o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(300, t + dur);
    g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(sh); sh.connect(lp); lp.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
  },
  lead(f, t, dur, bus) {
    const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = f; o2.frequency.value = f * 1.005; lp.type = 'lowpass'; lp.frequency.value = 2200;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.03, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(bus); o.start(t); o2.start(t); o.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
  },
  snare(t, bus) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = 'bandpass'; f.frequency.value = 1500;
    g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + 0.2);
  }
};
