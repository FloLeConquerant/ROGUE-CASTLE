// Roque Castel — le petit chevalier (partagé entre l'entrée et le château)
'use strict';
function statsFromRun(run) {
  // effets actifs : pouvoirs + ingrédients des fusions (une fusion garde les effets de ses 2 pouvoirs)
  const ups = run ? effUps(run) : [], cnt = k => ups.filter(u => u === k).length, has = k => ups.includes(k);
  const lasso = !!(run && run.lasso && has('lasso'));
  const wp = lasso ? WEAPONS.lasso : (WEAPONS[(run && run.weapon) || 'epee'] || WEAPONS.epee);
  const up = {}; ups.forEach(k => up[k] = true);
  return {
    up,
    crit: 0.05 + (has('crit') ? 0.1 : 0) + (has('f_bourreau') ? 0.08 : 0) + (has('chance') ? 0.05 : 0), jumpK: has('f_envol') ? 1.22 : has('saut') ? 1.12 : 1, glide: has('f_envol') ? 26 : has('planeur') ? 42 : 0, critX: has('f_bourreau') ? 3 : 2,
    speed: has('f_vent') ? 152 : has('pieds') ? 134 : 112,
    lasso, knock: lasso ? 330 : 130,
    dmg: wp.dmg * (1 + 0.5 * cnt('force')) * (has('pacte') ? 2 : 1) * (has('f_titan') ? 1.25 : 1) * (lasso && has('f_fouet') ? 1.6 : 1),
    reach: wp.reach, adur: wp.dur * (has('f_eclair') ? 0.6 : has('vif') ? 0.7 : 1),
    rollDur: has('f_ombre') ? 0.46 : has('roulade') ? 0.42 : 0.3, rollCool: has('f_ombre') ? 0.08 : has('roulade') ? 0.22 : 0.45,
    maxJumps: (has('double') ? 1 : 0) + (has('plume') ? 1 : 0) + (has('f_vent') ? 1 : 0)
  };
}
const PlayerMixin = {
  initPlayer(x, y) {
    const p = this.player = this.physics.add.sprite(x, y, 'k_idle').setDepth(20).setScale(CHAR_SCALE);
    p.body.setSize(8, 13).setOffset(2, 4);
    p.setMaxVelocity(420, 480);
    this.ps = Object.assign({ face: 1, inv: 0, rollCd: 0, rolling: 0, atk: 0, atkCd: 0, atkDur: 0.2, coy: 0, buf: 0, drop: 0, lock: 0, comboT: 0, combo: 0, jumps: 0, airRoll: true, jumping: false, anim: 0, wall: 0 }, statsFromRun(Save.data.run));
    this.actT = null; this.actVerb = 'x'; this.setAction(null); { const b = document.querySelector('button.a'); if (b) b.textContent = this.ps.lasso ? 'Lasso' : 'Épée'; }
    this.slash = this.add.image(0, 0, 'slash').setDepth(21).setVisible(false).setBlendMode('ADD');
    this.slash2 = this.add.image(0, 0, 'slash').setDepth(21).setVisible(false).setBlendMode('ADD');
    this.pglow = this.add.image(x, y, 'glow').setTint(0x6ff7d0).setAlpha(0.16).setScale(2.4).setBlendMode('ADD').setDepth(24);
    this.dust = this.add.particles(0, 0, 'px', { speed: { min: 10, max: 40 }, angle: { min: 200, max: 340 }, lifespan: 350, scale: { start: 0.8, end: 0 }, tint: 0x8178b0, emitting: false, gravityY: 60 }).setDepth(22);
  },
  setAction(verb, soft) {
    if (!this.actT) {
      this.actT = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '9px', color: '#ffe2a8', backgroundColor: '#0b0a14cc', padding: { x: 3, y: 2 } }).setOrigin(0.5, 1).setResolution(4).setDepth(45).setInteractive({ useHandCursor: true });
      // à la souris : cliquer sur l'étiquette fait l'action (acheter, ouvrir, parler…)
      this.actT.on('pointerdown', () => { const a = this.curAct; if (a && this.actT.visible) a(); });
    }
    const touch = document.body.classList.contains('touch');
    this.actT.setVisible(!!verb && !touch && !soft);
    if (verb && this.player) this.actT.setText((touch ? '' : 'E / clic : ') + verb).setPosition(this.player.x, this.player.y - 16);
    const key = verb + (soft ? '~' : '');
    if (this.actVerb !== key) {
      this.actVerb = key;
      const b = document.getElementById('actb');
      if (b) { b.textContent = verb || 'Action'; b.classList.toggle('ready', !!verb && !soft); }
    }
  },
  refreshStats() { const st = statsFromRun(Save.data.run); Object.assign(this.ps, st); const b = document.querySelector('button.a'); if (b) b.textContent = st.lasso ? 'Lasso' : 'Épée'; },
  onGround() { const b = this.player.body; return b.blocked.down || b.touching.down; },
  onPlatform() {
    if (!this.layer) return false;
    const p = this.player, t = this.layer.getTileAtWorldXY(p.x, p.body.bottom + 2);
    return !!t && t.index === 2;
  },
  doJump(v = 370, air = false) {
    const st = this.ps; this.player.setVelocityY(-v * (st.jumpK || 1)); st.jumping = true; st.buf = 0; st.coy = 0;
    this.tweens.add({ targets: this.player, scaleX: { from: CHAR_SCALE * 0.85, to: CHAR_SCALE }, scaleY: { from: CHAR_SCALE * 1.2, to: CHAR_SCALE }, duration: 160 });
    Snd.sfx('jump'); this.dust.explode(5, this.player.x, this.player.body.bottom);
    if (this.onJump) this.onJump(air ? 'air' : 'ground');
  },
  updatePlayer(dt) {
    const p = this.player, c = this.ctl, b = p.body, st = this.ps;
    st.inv = Math.max(0, st.inv - dt); st.ladCd = (st.ladCd || 0) - dt; st.rollCd -= dt; st.atkCd -= dt; st.coy -= dt; st.buf -= dt; st.drop -= dt; st.lock -= dt; st.comboT -= dt;
    const onG = this.onGround();
    // bruits de pas, d'atterrissage (v0.18)
    if (onG && !st.wasG && (st.fallV || 0) > 260) { Snd.sfx('land'); if (this.dustFx) { this.dustFx.explode(5, p.x - 6, b.bottom); this.dustFx.explode(5, p.x + 6, b.bottom); } }
    st.wasG = onG; if (!onG) st.fallV = b.velocity.y;
    if (onG && Math.abs(b.velocity.x) > 40 && st.rolling <= 0) { st.stepT = (st.stepT || 0) - dt; if (st.stepT <= 0) { st.stepT = 0.29; Snd.sfx('step'); } } else st.stepT = 0.08;
    if (onG) { st.coy = 0.1; st.jumps = st.maxJumps; st.airRoll = true; }
    if (c.pressed('jump')) st.buf = 0.13;
    const dir = (c.cur.right ? 1 : 0) - (c.cur.left ? 1 : 0);
    // échelles : saut/haut pour monter, bas pour descendre, gauche/droite pour lâcher
    if (!st.climb && this.ladderAt && st.rolling <= 0) {
      const l = this.ladderAt();
      if (l && !(st.ladCd > 0) && (c.cur.up || (c.cur.jump && !onG && b.velocity.y > -60 && !st.jumping) || (c.cur.down && onG && b.bottom <= l.top + 3 && l.top > 0))) this.grabLadder(l);
    }
    { const lad = !!(st.climb || (this.ladderAt && this.ladderAt())); if (lad !== this.ladShown) { this.ladShown = lad; document.body.classList.toggle('ladder', lad); } }
    if (st.climb) {
      const l = st.climb; st.drop = 0.1; st.buf = 0;
      // Saut : on saute hors de l'échelle (v0.23), dans la direction tenue
      if (c.pressed('jump')) {
        st.climb = null; b.setAllowGravity(true); st.ladCd = 0.4; st.drop = 0;
        if (dir) st.face = dir; p.setVelocityX(dir * 120); this.doJump(330); st.jumping = false;
        this.pglow.setPosition(p.x, p.y); return;
      }
      const vy = c.cur.up ? -78 : c.cur.down ? 90 : 0;
      if (vy) { st.climbT = (st.climbT || 0) - dt; if (st.climbT <= 0) { st.climbT = 0.32; Snd.sfx('climb'); } }
      p.x = Phaser.Math.Linear(p.x, l.x, 0.4); p.setVelocity(0, vy);
      st.anim += Math.abs(vy) * dt * 0.12; p.setTexture(Math.floor(st.anim) % 2 ? 'k_jump' : 'k_fall'); p.setFlipX(Math.floor(st.anim) % 2 === 0);
      const leave = dir !== 0 && c.pressed(dir > 0 ? 'right' : 'left');
      if (leave || (onG && vy > 0) || b.top > l.bot || (l.top > 0 && b.bottom < l.top - 1)) {
        st.climb = null; b.setAllowGravity(true);
        if (l.top > 0 && b.bottom < l.top + 2) { p.y -= 2; p.setVelocityY(-60); }
        if (leave) { p.setVelocity(dir * 110, -120); st.face = dir; }
      }
      this.pglow.setPosition(p.x, p.y);
      return;
    }
    // bas maintenu sur une plateforme fine : on se laisse tomber
    if (onG && c.cur.down && !dir && st.rolling <= 0 && this.onPlatform()) { st.downT = (st.downT || 0) + dt; if (st.downT > 0.14) { st.drop = 0.25; st.downT = 0; } }
    else st.downT = 0;
    if (st.rolling > 0) {
      st.rolling -= dt;
      p.setVelocityX(st.face * 215);
      if (!onG && b.velocity.y > 120) p.setVelocityY(120);
      p.angle += st.face * 1300 * dt;
      if (st.rolling <= 0) p.angle = 0;
    } else {
      if (st.lock <= 0) p.setVelocityX(Phaser.Math.Linear(b.velocity.x, dir * (st.speed || 112), onG ? 0.55 : 0.2));
      if (dir !== 0 && st.atk <= 0) st.face = dir;
      let wall = 0;
      if (st.up.accroche && !onG) { if (b.blocked.left && dir < 0) wall = -1; if (b.blocked.right && dir > 0) wall = 1; }
      st.wall = wall;
      if (wall && b.velocity.y > 45) p.setVelocityY(45);
      if (st.buf > 0) {
        if (c.cur.down && onG && this.onPlatform()) { st.drop = 0.25; st.buf = 0; }
        else if (st.coy > 0) this.doJump();
        else if (wall) { p.setVelocity(-wall * 170, -340); st.lock = 0.18; st.face = -wall; st.buf = 0; st.jumping = true; Snd.sfx('jump'); if (this.onJump) this.onJump('wall'); }
        else if (st.jumps > 0) { st.jumps--; this.doJump(340, true); }
      }
      if (st.glide && !onG && !wall && c.cur.jump && b.velocity.y > st.glide) { p.setVelocityY(st.glide); if (Math.random() < 0.3) this.dust.explode(1, p.x, p.y + 6); }
      if (!c.cur.jump && st.jumping && b.velocity.y < -120) { p.setVelocityY(b.velocity.y * 0.45); st.jumping = false; }
      if (b.velocity.y >= 0) st.jumping = false;
      if (c.pressed('roll') && st.rollCd <= 0 && (onG || st.airRoll)) {
        st.rolling = st.rollDur; st.rollCd = st.rollDur + st.rollCool; st.inv = Math.max(st.inv, st.rollDur + 0.04); st.rollHit = new Set(); if (this.onRollStart) this.onRollStart();
        if (!onG) { st.airRoll = false; p.setVelocityY(Math.min(b.velocity.y, 0)); }
        if (dir) st.face = dir; st.atk = 0; this.slash.setVisible(false);
        Snd.sfx('roll'); this.dust.explode(6, p.x, b.bottom);
      }
      // mémoire d'attaque : un appui juste avant la fin du coup précédent n'est pas perdu
      if (c.pressed('attack')) st.abuf = 0.16; st.abuf = (st.abuf || 0) - dt;
      if (st.abuf > 0 && st.atkCd <= 0) { st.abuf = 0; this.startAttack(!onG && c.cur.down, c.cur.up && !c.cur.down); }
    }
    if (st.atk > 0) {
      st.atk -= dt;
      const prog = 1 - st.atk / st.atkDur;
      const sl = this.slash, s2 = this.slash2;
      if (st.lasso && !st.down && !st.upA) {
        const len = st.reach * CHAR_SCALE * Math.sin(Math.min(1, prog * 1.6) * Math.PI);
        sl.setTexture('rope').setOrigin(0, 0.5).setAngle(0).setFlipY(false).setFlipX(st.face < 0).setPosition(p.x + st.face * 4, p.y - 2).setDisplaySize(Math.max(2, len), 6).setAlpha(1).setVisible(true);
        if (st.face < 0) sl.setOrigin(1, 0.5);
      } else {
        sl.setTexture('slash').setOrigin(0.5);
        if (st.down) sl.setPosition(p.x, p.y + 13).setAngle(90).setFlipX(false).setFlipY(false);
        else if (st.upA) sl.setPosition(p.x, p.y - 15).setAngle(-90).setFlipX(false).setFlipY(st.face < 0);
        else sl.setPosition(p.x + st.face * 6, p.y - 1).setAngle(0).setFlipX(st.face < 0).setFlipY(st.combo === 1);
        sl.setScale(st.reach / 20 * CHAR_SCALE).setAlpha(1 - prog).setVisible(prog < 0.8);
      }
      if (st.up.dbl && !st.down && !st.upA && !st.lasso) s2.setTexture('slash').setPosition(p.x - st.face * 6, p.y - 1).setFlipX(st.face > 0).setScale(st.reach / 20 * CHAR_SCALE * 0.85).setAlpha((1 - prog) * 0.8).setVisible(prog < 0.8);
      if (prog > 0.1 && prog < 0.65) this.attackHits();
      if (st.atk <= 0) { sl.setVisible(false); s2.setVisible(false); }
    }
    // animation
    // atterrissage : petit écrasement et poussière
    if (onG && st.air > 0.18 && st.rolling <= 0) { st.landT = 0.1; this.dust.explode(6, p.x, b.bottom); this.tweens.add({ targets: p, scaleX: { from: CHAR_SCALE * 1.18, to: CHAR_SCALE }, scaleY: { from: CHAR_SCALE * 0.8, to: CHAR_SCALE }, duration: 140 }); }
    st.air = onG ? 0 : (st.air || 0) + dt; st.landT = (st.landT || 0) - dt;
    if (st.rolling > 0) p.setTexture('k_roll');
    else if (st.atk > st.atkDur * 0.35 && st.upA) p.setTexture('k_jump');
    else if (st.atk > st.atkDur * 0.35 && !st.down) p.setTexture('k_atk');
    else if (!onG && !st.wall) p.setTexture(b.velocity.y < 0 ? 'k_jump' : 'k_fall');
    else if (st.landT > 0) p.setTexture('k_land');
    else if (Math.abs(b.velocity.x) > 25 && onG) {
      const prev = Math.floor(st.anim); st.anim += dt * 13; const fr = Math.floor(st.anim) % 6;
      p.setTexture('k_r' + fr);
      if (Math.floor(st.anim) !== prev && (fr === 0 || fr === 3)) { this.dust.explode(2, p.x - st.face * 4, b.bottom); }
    }
    else { st.idleT = (st.idleT || 0) + dt; p.setTexture(st.wall ? 'k_fall' : (Math.floor(st.idleT * 1.6) % 2 ? 'k_idle2' : 'k_idle')); }
    p.setFlipX(st.face < 0);
    p.setAlpha(st.inv > 0 && st.rolling <= 0 ? (Math.floor(this.time.now / 60) % 2 ? 0.35 : 1) : 1);
    this.pglow.setPosition(p.x, p.y);
  },
  grabLadder(l) {
    if (!l) return; const st = this.ps, p = this.player;
    st.climb = l; st.atk = 0; st.rolling = 0; p.angle = 0; this.slash.setVisible(false); this.slash2.setVisible(false);
    p.body.setAllowGravity(false); p.setVelocity(0, 0); st.jumps = st.maxJumps; st.airRoll = true;
  },
  startAttack(down, upA) {
    const st = this.ps, p = this.player;
    st.atkDur = st.adur; st.atk = st.atkDur; st.atkCd = st.atkDur * 0.9; st.down = down; st.upA = !down && !!upA; st.hitSet = new Set();
    st.combo = st.comboT > 0 ? (st.combo + 1) % 3 : 0; st.comboT = st.atkDur + 0.3;
    Snd.sfx('swing');
    if (this.onGround() && !down && !st.upA && !st.lasso) p.setVelocityX(st.face * 70);
    if (st.lasso) Snd.sfx('throw');
    // écho fantôme : le même coup, rejoué un instant plus tard
    if (st.up.echo && this.onAttack) this.time.delayedCall(200, () => {
      if (!this.player || !this.player.active || this.dead) return;
      const ghost = Object.assign({}, st, { hitSet: new Set(), dmg: st.dmg * 0.5, echo: true, down, upA: st.upA });
      const sl = this.add.image(0, 0, 'slash').setBlendMode('ADD').setTint(0xb8a8ff).setAlpha(0.7).setDepth(21);
      if (ghost.down) sl.setPosition(p.x, p.y + 13).setAngle(90); else if (ghost.upA) sl.setPosition(p.x, p.y - 15).setAngle(-90); else sl.setPosition(p.x + st.face * 6, p.y - 1).setFlipX(st.face < 0);
      sl.setScale(st.reach / 20 * CHAR_SCALE); this.tweens.add({ targets: sl, alpha: 0, duration: 180, onComplete: () => sl.destroy() });
      const save = { down: st.down, upA: st.upA }; st.down = ghost.down; st.upA = ghost.upA; const r = this.attackRect(); st.down = save.down; st.upA = save.upA;
      this.onAttack(r, ghost);
    });
    if (st.up.f_spectre && st.combo % 2 === 1 && this.spawnSpectral) { this.spawnSpectral(st.face); this.spawnSpectral(-st.face); }
    else if (st.combo === 2 && st.up.lame && this.spawnSpectral) this.spawnSpectral(st.face);
    if (st.up.grimoire && this.fireball && (st.up.f_brasier ? st.combo % 2 === 1 : st.combo === 2)) this.fireball(st.face);
  },
  attackRect() {
    const st = this.ps, p = this.player, r = st.reach * CHAR_SCALE;
    if (st.down) return new Phaser.Geom.Rectangle(p.x - 13, p.y, 26, r + 6);
    if (st.upA) return new Phaser.Geom.Rectangle(p.x - 13, p.y - r - 8, 26, r + 6);
    return new Phaser.Geom.Rectangle(st.face > 0 ? p.x - 2 : p.x - r + 2, p.y - 14, r, 26);
  },
  attackHits() {
    if (!this.onAttack) return;
    const st = this.ps; this.onAttack(this.attackRect(), st);
    if (st.up.dbl && !st.down && !st.upA && !st.lasso) { st.face = -st.face; const r = this.attackRect(); st.face = -st.face; st.back = true; this.onAttack(r, st, true); st.back = false; }
  }
};
// un objet détruit n'a plus de corps : rectangle vide hors de l'écran (évite un plantage)
function bodyRect(o) { const b = o && o.body; return b ? new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height) : new Phaser.Geom.Rectangle(-9999, -9999, 0, 0); }
const hitTest = (a, b) => Phaser.Geom.Intersects.RectangleToRectangle(a, b);
