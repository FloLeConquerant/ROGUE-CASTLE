// Roque Castel — v0.16 : chaque gardien a son propre combat, de plus en plus dur
'use strict';
// Étage → IA (les étages 1, 2, 4 et 10 gardent leurs combats d'origine : Rat-Roi, Geôlier, Cuisinier, Roi Noir)
const BOSS_AI = { boucher: 'boucher', savant: 'savant', archives: 'archives', duc: 'duel', garde: 'garde', champion: 'champion' };
const BOSS_HP = { 3: 60, 5: 75, 6: 110, 7: 105, 8: 140, 9: 160 };

function makeBoss2Art(scene) {
  const px = (key, w, h, fn, ol) => { const P = new Pix(w, h); fn(P); (ol === false ? P : P.outline()).tex(scene, key); };
  px('cleaver', 14, 12, P => { P.r(1, 1, 9, 7, '#c8cce0').r(1, 1, 9, 1, '#f2f5ff').r(1, 7, 9, 1, '#8a8ea8'); P.p(3, 3, '#5a5a6e'); P.r(10, 3, 3, 2, '#7a4a2a'); P.p(5, 5, '#b03040').p(6, 6, '#b03040'); });
  px('dagger', 14, 5, P => { P.l(0, 2, 8, 2, '#dfe4f5').l(1, 1, 7, 1, '#f2f5ff'); P.r(9, 0, 1, 5, '#ffd76a'); P.r(10, 1, 3, 3, '#5a2a6a'); });
  px('arrow', 16, 5, P => { P.l(3, 2, 14, 2, '#8a5a3a'); P.t(0, 2, 4, 0, 4, 4, '#dfe4f5'); P.p(14, 1, '#c84050').p(15, 0, '#c84050').p(14, 3, '#c84050').p(15, 4, '#c84050'); });
  px('book', 12, 10, P => { P.r(1, 1, 10, 8, '#6a2a4a').r(2, 2, 8, 6, '#8a3a5a').r(1, 8, 10, 1, '#e8dcc0'); P.r(5, 3, 2, 3, '#ffd76a'); P.p(2, 4, '#ff6a8a').p(9, 4, '#ff6a8a'); });
  px('flask', 8, 10, P => { P.r(3, 0, 2, 3, '#8a8aa8'); P.e(4, 6, 3, 3, '#4ac060'); P.p(3, 5, '#c8ffd0'); P.r(3, 0, 2, 1, '#7a4a2a'); });
  px('hook', 10, 10, P => { P.l(2, 1, 2, 6, '#9aa2c4').l(2, 6, 5, 9, '#9aa2c4').l(5, 9, 8, 6, '#9aa2c4').l(8, 6, 8, 4, '#dfe4f5'); P.p(7, 3, '#dfe4f5'); });
  px('acid', 22, 5, P => { P.e(11, 3, 10, 2, '#3a9a4a'); P.e(10, 2, 6, 1, '#7aff8a'); P.p(5, 1, '#c8ffd0'); }, false);
}

const BossMixin = {
  // projectile ou piège de boss générique : o.upd(h, dt) est appelé à chaque image (retourne false pour le détruire)
  hz(x, y, key, o = {}) {
    const h = this.physics.add.image(x, y, key).setDepth(21).setScale(o.scale || 1.3);
    this.hazards.add(h); h.body.setAllowGravity(!!o.grav); h.setVelocity(o.vx || 0, o.vy || 0);
    h.hurts = o.hurts !== false; h.label = o.label || 'un gardien'; h.born = this.time.now; h.life = o.life || 6000; h.upd = o.upd || null; h.t = 0;
    if (o.spin) h.setAngularVelocity(o.spin);
    if (o.tint) h.setTint(o.tint);
    if (o.flip) h.setFlipX(true);
    if (o.glow) { h.g = this.add.image(x, y, 'glow').setTint(o.glow).setAlpha(0.45).setScale(0.6).setBlendMode('ADD').setDepth(20); }
    return h;
  },
  warnLine(y, ms, x0 = 0, x1 = this.W) {
    const g = this.add.rectangle((x0 + x1) / 2, y, x1 - x0, 3, 0xff3b3b, 0.5).setDepth(15).setBlendMode('ADD');
    this.tweens.add({ targets: g, alpha: { from: 0.7, to: 0.15 }, duration: 120, yoyo: true, repeat: Math.ceil(ms / 240), onComplete: () => g.destroy() });
    this.time.delayedCall(ms, () => g.active && g.destroy());
  },
  warnSpot(x, ms, col = 0xff3b3b) {
    const m = this.add.image(x, FLY - 2, 'glow').setTint(col).setAlpha(0.7).setScale(0.8, 0.3).setDepth(15).setBlendMode('ADD');
    this.tweens.add({ targets: m, scaleX: 1.2, alpha: 0.3, duration: ms, onComplete: () => m.destroy() });
  },
  enrage(e, txt) { if (e.phaseShown) return; e.phaseShown = true; Snd.sfx('roar'); this.cameras.main.shake(400, 0.008); this.game.events.emit('banner', txt, ''); },
  // défenses propres à certains boss (bouclier du Capitaine, parade du Maître d'Armes)
  bossGuard(e, quiet) {
    if (!e.boss || quiet) return false;
    const p = this.player;
    if (e.ai === 'garde' && !(e.stun > 0) && !this.ps.down && Math.sign(p.x - e.x) === e.face) {
      Snd.sfx('ge_clank'); this.fx.explode(6, e.x + e.face * 18, e.y - 10); this.ps.atk = 0;
      p.setVelocityX(-e.face * -140); return true;
    }
    if (e.ai === 'duel' && e.guard) {
      e.guard = false; e.clearTint(); Snd.sfx('ge_clank'); Snd.sfx('swing'); this.boltFx.explode(10, e.x, e.y - 10);
      this.faceTo(e); e.state = 'dashW'; e.st = 0.12; e.riposte = true; return true;
    }
    return false;
  },
  // ---------- Étage 3 : le Boucher — hachoirs-boomerangs et crochet qui t'attire ----------
  ai_boucher(e, dt, c) {
    const { p, dx, adx, ph2, sp } = c;
    if (ph2) this.enrage(e, 'Le Boucher affûte ses lames !');
    switch (e.state) {
      case 'intro': if (e.st <= 0) { e.state = 'walk'; e.st = 1.2; } break;
      case 'walk': this.faceTo(e); e.setVelocityX(e.face * 52 * sp);
        if (adx < 48) { e.act = 'melee'; e.state = 'raise'; e.st = 0.55; e.setVelocityX(0); this.tele(e, 0.55 / sp); }
        else if (e.st <= 0) { e.setVelocityX(0); const r = Math.random(); if (r < 0.5) { e.act = 'cleaver'; e.state = 'raise'; e.st = 0.5; this.tele(e, 0.5 / sp); } else { e.act = 'hook'; e.state = 'summon'; e.st = 0.7; e.hookY = Phaser.Math.Clamp(p.y, FLY - 60, FLY - 10); this.warnLine(e.hookY, 700 / sp, Math.min(e.x, e.face > 0 ? e.x : 0), e.face > 0 ? this.W : e.x); } }
        break;
      case 'raise': if (e.st <= 0) { e.state = 'chop'; e.st = 0.14; } break;
      case 'chop': if (e.st <= 0) {
        if (e.act === 'cleaver') { this.cleaver(e, FLY - 14); if (ph2) this.time.delayedCall(180, () => this.boss === e && this.cleaver(e, FLY - 44)); }
        else { Snd.sfx('slam'); this.cameras.main.shake(200, 0.012); const r = new Phaser.Geom.Rectangle(e.face > 0 ? e.x : e.x - 64, FLY - 50, 64, 50); if (hitTest(r, bodyRect(p))) this.hurtPlayer(e); this.shock(e.x + e.face * 40, e.face, 170); }
        e.state = 'rest'; e.st = 0.7; } break;
      case 'summon': e.setVelocityX(0); if (e.st <= 0) { this.hook(e); e.state = 'rest'; e.st = 1.0; } break;
      case 'rest': e.setVelocityX(0); if (e.st <= 0) { e.state = 'walk'; e.st = ph2 ? 0.9 : 1.3; } break;
      default: e.state = 'walk'; e.st = 1;
    }
  },
  cleaver(e, y) {
    const f = e.face, sx = e.x;
    Snd.sfx('throw');
    this.hz(e.x + f * 16, y, 'cleaver', { vx: f * 280, spin: 900 * f, label: 'un hachoir', upd: (h, dt) => {
      h.t += dt; if (h.t > 0.5) h.setVelocityX(h.body.velocity.x - f * 700 * dt);
      if (h.t > 0.6 && Math.sign(sx - h.x) !== -f && Math.abs(h.x - (this.boss ? this.boss.x : sx)) < 20) return false;
      if (h.t > 3) return false;
    } });
  },
  hook(e) {
    const f = e.face, y = e.hookY, g = this.add.graphics().setDepth(20);
    Snd.sfx('bo_chain');
    this.hz(e.x + f * 14, y, 'hook', { vx: f * 420, hurts: false, label: 'un crochet', flip: f < 0, upd: (h, dt) => {
      h.t += dt; g.clear().lineStyle(2, 0x9aa2c4, 0.9).lineBetween(e.x, y, h.x, h.y);
      if (!h.hooked && hitTest(h.getBounds(), bodyRect(this.player)) && this.ps.inv <= 0 && !this.dead) {
        h.hooked = true; const p = this.player; p.setVelocity(Math.sign(e.x - p.x) * 330, -80); this.ps.lock = 0.4; this.ps.rolling = 0;
        Snd.sfx('ge_clank'); this.time.delayedCall(330, () => { if (this.boss === e && !e.dead) { this.faceTo(e); e.act = 'melee'; e.state = 'raise'; e.st = 0.28; this.tele(e, 0.28); } });
        g.destroy(); return false;
      }
      if (h.t > 0.9 || this.solidAt(h.x + f * 6, h.y)) { g.destroy(); return false; }
    } });
  },
  // ---------- Étage 5 : le Rat-Savant — se téléporte, fioles d'acide, pluie toxique ----------
  ai_savant(e, dt, c) {
    const { p, dx, ph2, sp } = c;
    if (ph2) this.enrage(e, 'Le Rat-Savant boit sa propre potion !');
    switch (e.state) {
      case 'intro': case 'idle': e.setVelocityX(0); this.faceTo(e);
        if (e.st <= 0) {
          const opts = ['flask', 'flask', 'blink']; if (ph2) opts.push('rain', 'rain'); if (this.minions.filter(m => m.active && !m.dead).length < 2) opts.push('rats');
          e.act = pick(Math.random, opts);
          if (e.act === 'blink') { e.state = 'wind'; e.st = 0.35; } else { e.state = 'summon'; e.st = e.act === 'rain' ? 0.7 : 0.5; this.tele(e, e.st / sp); }
        } break;
      case 'summon': e.setVelocityX(0); if (e.st <= 0) {
        if (e.act === 'flask') { const n = ph2 ? 4 : 3; for (let i = 0; i < n; i++) this.flask(e, Phaser.Math.Clamp(dx * (0.55 + i * 0.25), -260, 260) + (i - 1) * 20, -300 - i * 20); Snd.sfx('throw'); }
        else if (e.act === 'rain') { for (let i = 0; i < 6; i++) { const x = Phaser.Math.Clamp(p.x + (i - 2.5) * 44 + Phaser.Math.Between(-8, 8), 24, this.W - 24); this.time.delayedCall(i * 90, () => { this.warnSpot(x, 600, 0x7aff8a); this.time.delayedCall(600, () => this.boss === e && this.hz(x, 20, 'flask', { grav: true, spin: 400, label: 'une pluie d\'acide', upd: h => { if (this.solidAt(h.x, h.y + 5)) { this.acid(h.x); return false; } } })); }); } }
        else { Snd.sfx('rr_squeal'); this.summon('rat', 2); }
        e.state = 'idle'; e.st = ph2 ? 0.8 : 1.1; } break;
      case 'wind': e.setVelocityX(0); if (e.st <= 0) { this.blink(e); e.state = 'idle'; e.st = 0.6; } break;
      default: e.state = 'idle'; e.st = 0.8;
    }
    // touché de près : il s'éclipse parfois
    if (e.lastHp !== undefined && e.hp < e.lastHp && Math.random() < 0.18 && e.state === 'idle') this.blink(e);
    e.lastHp = e.hp;
  },
  blink(e) {
    const p = this.player; this.fx.explode(16, e.x, e.y); Snd.sfx('zap');
    const nx = p.x < this.W / 2 ? this.W - 60 - Math.random() * 60 : 60 + Math.random() * 60;
    e.setPosition(nx, e.y); e.body.reset(nx, e.y); this.fx.explode(16, nx, e.y); this.faceTo(e);
  },
  flask(e, vx, vy) { this.hz(e.x, e.y - 18, 'flask', { grav: true, vx, vy, spin: 500, label: 'une fiole d\'acide', upd: h => { if (h.t++ > 3 && this.solidAt(h.x, h.y + 5)) { this.acid(h.x); return false; } } }); },
  acid(x) {
    Snd.sfx('break'); this.fx.explode(6, x, FLY - 4);
    const pd = this.hz(x, FLY - 3, 'acid', { label: 'une flaque d\'acide', scale: 1.3, life: 3600 }); pd.isPuddle = true; pd.body.setSize(20, 4);
    this.tweens.add({ targets: pd, alpha: 0, delay: 3000, duration: 500 });
  },
  // ---------- Étage 6 : le Gardien des Archives — il lévite, pages chercheuses, sceaux au sol, vagues de livres ----------
  ai_archives(e, dt, c) {
    const { p, dx, ph2, sp } = c;
    if (ph2) this.enrage(e, 'Les pages se déchaînent !');
    if (e.body.allowGravity) e.body.setAllowGravity(false);
    e.t += dt; const ty = FLY - 92 + Math.sin(e.t * 2) * 8; e.setVelocityY((ty - e.y) * 3);
    switch (e.state) {
      case 'intro': case 'idle': this.faceTo(e); e.setVelocityX(Phaser.Math.Clamp(dx * 0.5, -55, 55) * sp);
        if (e.st <= 0) { e.act = pick(Math.random, ph2 ? ['pages', 'sigil', 'books', 'books'] : ['pages', 'sigil', 'books']); e.setVelocityX(0); e.state = { pages: 'keys', sigil: 'summon', books: 'swingW' }[e.act]; e.st = 0.55; this.tele(e, 0.55 / sp); if (e.act === 'books') { e.bookY = Math.random() < 0.5 ? FLY - 8 : FLY - 30; this.warnLine(e.bookY, 600); } } break;
      case 'keys': e.setVelocityX(0); if (e.st <= 0) { const n = ph2 ? 5 : 3; for (let i = 0; i < n; i++) this.time.delayedCall(i * 140, () => this.boss === e && this.page(e)); e.state = 'idle'; e.st = 1.4; } break;
      case 'summon': e.setVelocityX(0); if (e.st <= 0) { const n = ph2 ? 4 : 3; for (let i = 0; i < n; i++) this.time.delayedCall(i * 380, () => { if (this.boss !== e) return; const x = this.player.x; this.warnSpot(x, 650, 0xb05cff); this.time.delayedCall(650, () => this.boss === e && this.firePillar(x, 0xc070ff, 'un sceau des archives')); }); e.state = 'idle'; e.st = 1.6; } break;
      case 'swingW': e.setVelocityX(0); if (e.st <= 0) { const from = p.x < this.W / 2 ? this.W + 10 : -10, dir = from < 0 ? 1 : -1; for (let i = 0; i < 5; i++) this.time.delayedCall(i * 160, () => this.boss === e && this.hz(from, e.bookY, 'book', { vx: dir * 190 * sp, label: 'un livre volant', upd: h => { h.y = e.bookY + Math.sin(h.t++ * 0.3) * 2; if (h.x < -20 || h.x > this.W + 20) return false; } })); e.state = 'idle'; e.st = 1.5; } break;
      default: e.state = 'idle'; e.st = 0.8;
    }
  },
  page(e) {
    const o = this.hz(e.x, e.y - 10, 'orb', { tint: 0xfff0c8, glow: 0xffe8a0, scale: 1.2, label: 'une page ensorcelée', life: 4500, upd: (h, dt) => {
      const a = Phaser.Math.Angle.Between(h.x, h.y, this.player.x, this.player.y), v = h.body.velocity, sp = 95;
      h.setVelocity(Phaser.Math.Linear(v.x, Math.cos(a) * sp, 0.04), Phaser.Math.Linear(v.y, Math.sin(a) * sp, 0.04));
    } });
    o.isOrb = true; o.setVelocity(Phaser.Math.Between(-90, 90), -80); Snd.sfx('lant_shoot');
  },
  // ---------- Étage 7 : le Maître d'Armes — fentes éclair, parade (ne le frappe pas quand il est bleu !), dagues ----------
  ai_duel(e, dt, c) {
    const { p, dx, adx, b, ph2, sp } = c;
    if (ph2) this.enrage(e, 'Le Maître d\'Armes ne retient plus ses coups !');
    if (e.guard) e.setTint(0x7fb8ff);
    switch (e.state) {
      case 'intro': if (e.st <= 0) { e.state = 'walk'; e.st = 1; } break;
      case 'walk': this.faceTo(e); e.setVelocityX(Math.sign(adx - 90) * e.face * 70 * sp);
        if (e.st <= 0) { e.setVelocityX(0); const r = Math.random(); e.chain = 0;
          if (r < 0.35) { e.state = 'dashW'; e.st = 0.42; this.tele(e, 0.42 / sp); }
          else if (r < 0.6) { e.state = 'rest'; e.st = 1.3; e.guard = true; Snd.sfx('ge_clank'); }
          else if (r < 0.82) { e.state = 'raise'; e.st = 0.45; this.tele(e, 0.45 / sp); }
          else { e.state = 'squat'; e.st = 0.35; this.tele(e, 0.35 / sp); } } break;
      case 'dashW': e.setVelocityX(0); if (e.st <= 0) { this.faceTo(e); e.state = 'dash'; e.st = 0.34; Snd.sfx('bo_whoosh'); } break;
      case 'dash': e.setVelocityX(e.face * (e.riposte ? 460 : 400) * sp); if (Math.random() < 0.5) this.fx.emitParticleAt(e.x, e.y, 1);
        if (e.st <= 0 || (b.blocked.left && e.face < 0) || (b.blocked.right && e.face > 0)) { e.setVelocityX(0); e.riposte = false; if (ph2 && e.chain < 2) { e.chain++; e.state = 'dashW'; e.st = 0.22; } else { e.state = 'rest'; e.st = 0.6; } } break;
      case 'rest': e.setVelocityX(0); if (e.st <= 0) { if (e.guard) { e.guard = false; e.clearTint(); } e.state = 'walk'; e.st = 1.1; } break;
      case 'raise': if (e.st <= 0) { e.state = 'chop'; e.st = 0.1; } break;
      case 'chop': if (e.st <= 0) { const hs = [FLY - 8, FLY - 26, FLY - 46]; const skip = Math.floor(Math.random() * 3); hs.forEach((y, i) => { if (i !== skip) this.hz(e.x + e.face * 12, y, 'dagger', { vx: e.face * 300 * sp, flip: e.face < 0, label: 'une dague', upd: h => { if (this.solidAt(h.x, h.y)) return false; } }); }); Snd.sfx('throw'); if (ph2) this.time.delayedCall(350, () => { if (this.boss !== e) return; this.faceTo(e); const s2 = (skip + 1) % 3; hs.forEach((y, i) => { if (i !== s2) this.hz(e.x + e.face * 12, y, 'dagger', { vx: e.face * 300 * sp, flip: e.face < 0, label: 'une dague', upd: h => { if (this.solidAt(h.x, h.y)) return false; } }); }); }); e.state = 'rest'; e.st = 0.6; } break;
      case 'squat': if (e.st <= 0) { e.setVelocity(Phaser.Math.Clamp(dx * 1.9, -300, 300), -430); e.state = 'air'; e.st = 0.3; } break;
      case 'air': if (c.onG && e.st <= 0) { Snd.sfx('slam'); this.cameras.main.shake(200, 0.01); this.shock(e.x, -1, 170); this.shock(e.x, 1, 170); e.setVelocityX(0); this.faceTo(e); e.state = 'rest'; e.st = 0.5; } break;
      default: e.state = 'walk'; e.st = 1;
    }
  },
  // ---------- Étage 8 : le Capitaine de la Garde — bouclier de face (passe derrière ou frappe d'en haut), charges, carreaux ----------
  ai_garde(e, dt, c) {
    const { p, dx, adx, b, ph2, sp } = c;
    if (ph2) this.enrage(e, 'Le Capitaine appelle la garde !');
    e.turnT = (e.turnT || 0) - dt; e.stun = (e.stun || 0) - dt;
    const turn = () => { if (e.turnT <= 0) { const d = Math.sign(dx) || 1; if (d !== e.face) { e.face = d; e.setFlipX(d < 0); e.turnT = ph2 ? 0.6 : 0.9; } } };
    if (e.stun > 0) { e.setVelocityX(0); if (Math.random() < 0.1) this.fx.emitParticleAt(e.x, e.y - 40, 1); return; }
    if (e.stunned) { e.stunned = false; e.clearTint(); }
    switch (e.state) {
      case 'intro': case 'idle': turn(); e.setVelocityX(e.face * 34 * sp);
        if (e.st <= 0) { e.setVelocityX(0); const opts = ['swing', 'keys', 'slam']; if (ph2 && this.minions.filter(m => m.active && !m.dead).length < 2) opts.push('summon');
          e.state = pick(Math.random, opts); e.st = { swing: 0.6, keys: 0.5, slam: 0.5, summon: 0.6 }[e.state]; this.tele(e, e.st / sp);
          if (e.state === 'keys') { e.vol = [FLY - 8, FLY - 40].map(y => y + (Math.random() < 0.5 ? 0 : 0)); e.volY = Math.random() < 0.5 ? FLY - 8 : FLY - 36; this.warnLine(e.volY, 700); } } break;
      case 'swing': // charge au bouclier jusqu'au mur : il reste étourdi, dos exposé
        if (!e.charging) { if (e.st <= 0) { e.charging = true; Snd.sfx('bo_whoosh'); } else { e.setVelocityX(0); break; } }
        e.setVelocityX(e.face * 250 * sp);
        if ((b.blocked.left && e.face < 0) || (b.blocked.right && e.face > 0) || e.x < 30 || e.x > this.W - 30) {
          e.charging = false; e.setVelocityX(0); Snd.sfx('slam'); this.cameras.main.shake(300, 0.014); this.dropRock(p.x); if (ph2) this.dropRock(p.x + 60);
          e.stun = ph2 ? 1.1 : 1.6; e.stunned = true; e.setTint(0xffe080); e.state = 'idle'; e.st = 1.2;
        } break;
      case 'keys': e.setVelocityX(0); if (e.st <= 0) { const from = Math.random() < 0.5 ? -10 : this.W + 10, dir = from < 0 ? 1 : -1; const y = e.volY; for (let i = 0; i < (ph2 ? 5 : 3); i++) this.time.delayedCall(i * 130, () => this.boss === e && this.hz(from, y, 'arrow', { vx: dir * 330, flip: dir > 0, label: 'un carreau d\'arbalète', upd: h => { if (h.x < -20 || h.x > this.W + 20) return false; } })); Snd.sfx('throw'); e.state = 'idle'; e.st = 1.1; } break;
      case 'slam': if (e.st <= 0 && c.onG && !e.air) { e.setVelocityY(-320); e.air = true; e.st = 0.2; }
        else if (e.air && c.onG && e.st <= 0) { e.air = false; Snd.sfx('slam'); this.cameras.main.shake(300, 0.016); this.shock(e.x - 20, -1, 180); this.shock(e.x + 20, 1, 180); e.state = 'idle'; e.st = 1.0; } break;
      case 'summon': if (e.st <= 0) { this.summon('skel', 2); e.state = 'idle'; e.st = 1.2; } break;
      default: e.state = 'idle'; e.st = 0.8;
    }
  },
  // ---------- Étage 9 : le Champion Noir — plongeon des ombres, lames spectrales, double ombre ----------
  ai_champion(e, dt, c) {
    const { p, dx, adx, b, ph2, sp } = c;
    if (ph2) this.enrage(e, 'Le Champion Noir libère son ombre !');
    switch (e.state) {
      case 'intro': if (e.st <= 0) { e.state = 'walk'; e.st = 1; } break;
      case 'walk': this.faceTo(e); e.setVelocityX(e.face * 72 * sp);
        if (adx < 46) { e.act = 'melee'; e.state = 'raise'; e.st = 0.45; e.setVelocityX(0); this.tele(e, 0.45 / sp); }
        else if (e.st <= 0) { e.setVelocityX(0); e.act = pick(Math.random, ['dive', 'blades', 'shadow']);
          if (e.act === 'dive') { e.state = 'squat'; e.st = 0.4; } else if (e.act === 'blades') { e.state = 'raise'; e.st = 0.45; } else { e.state = 'dashW'; e.st = 0.45; }
          this.tele(e, e.st / sp); } break;
      case 'raise': if (e.st <= 0) { e.state = 'chop'; e.st = 0.12; } break;
      case 'chop': if (e.st <= 0) {
        if (e.act === 'blades') { const n = ph2 ? 5 : 3; for (let i = 0; i < n; i++) this.time.delayedCall(i * 300, () => { if (this.boss !== e) return; this.faceTo(e); const y = i % 2 ? FLY - 34 : FLY - 9; this.hz(e.x + e.face * 14, y, 'spectral', { vx: e.face * 260, flip: e.face < 0, tint: 0xff5a7a, label: 'une lame d\'ombre', upd: h => { if (this.solidAt(h.x, h.y)) return false; } }).setBlendMode('ADD'); Snd.sfx('throw'); }); }
        else { Snd.sfx('slam'); this.cameras.main.shake(200, 0.012); const r = new Phaser.Geom.Rectangle(e.face > 0 ? e.x : e.x - 66, FLY - 50, 66, 50); if (hitTest(r, bodyRect(p))) this.hurtPlayer(e); this.shock(e.x + e.face * 40, e.face, 190); }
        e.state = 'rest'; e.st = 0.55; } break;
      // plongeon : il disparaît dans l'ombre au plafond, puis s'abat sur toi
      case 'squat': if (e.st <= 0) { e.setVelocity(0, -560); e.state = 'air'; e.st = 0.35; e.diving = 1; } break;
      case 'air':
        if (e.diving === 1 && e.st <= 0) { e.diving = 2; e.body.setAllowGravity(false); e.setVelocity(0, 0); if (e.rig) this.tweens.add({ targets: e.rig.c, alpha: 0, duration: 150 }); this.time.delayedCall(250, () => { if (this.boss !== e) return; const x = Phaser.Math.Clamp(this.player.x, 30, this.W - 30); e.setPosition(x, 60); e.body.reset(x, 60); this.warnSpot(x, 550); this.time.delayedCall(550, () => { if (this.boss !== e) return; if (e.rig) e.rig.c.setAlpha(1); e.body.setAllowGravity(true); e.setVelocity(0, 720); e.diving = 3; }); }); }
        else if (e.diving === 3 && c.onG) { e.diving = 0; Snd.sfx('slam'); this.cameras.main.shake(380, 0.02); this.shock(e.x, -1, 200); this.shock(e.x, 1, 200); if (ph2) { this.dropRock(p.x); this.dropRock(Phaser.Math.Clamp(p.x + 70, 24, this.W - 24)); } e.state = 'rest'; e.st = 0.7; }
        else if (!e.diving && c.onG && e.st <= 0) { e.state = 'rest'; e.st = 0.5; }
        break;
      case 'dashW': e.setVelocityX(0); if (e.st <= 0) { this.faceTo(e); e.state = 'dash'; e.st = 0.5; Snd.sfx('bo_whoosh');
        if (ph2) { const from = e.face > 0 ? this.W - 20 : 20, dir = -e.face; this.time.delayedCall(450, () => { if (this.boss !== e) return; this.warnLine(FLY - 22, 350); this.time.delayedCall(350, () => { if (this.boss !== e) return; const sh = this.hz(from, FLY - 26, 'glow', { vx: dir * 420, tint: 0x400818, scale: 1.4, label: 'l\'ombre du Champion', upd: h => { if (Math.random() < 0.6) this.fx.emitParticleAt(h.x, h.y, 1); if (h.x < -30 || h.x > this.W + 30) return false; } }); sh.body.setSize(18, 40); }); }); } } break;
      case 'dash': e.setVelocityX(e.face * 420 * sp); if (Math.random() < 0.6) this.fx.emitParticleAt(e.x, e.y, 1);
        if (e.st <= 0 || (b.blocked.left && e.face < 0) || (b.blocked.right && e.face > 0)) { e.setVelocityX(0); e.state = 'rest'; e.st = 0.6; } break;
      case 'rest': e.setVelocityX(0); if (e.st <= 0) { e.state = 'walk'; e.st = ph2 ? 0.8 : 1.2; } break;
      default: e.state = 'walk'; e.st = 1;
    }
  }
};
