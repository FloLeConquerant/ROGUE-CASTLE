// Roque Castel — v0.23 : le Colisée des âmes, à gauche de la crypte.
// L'Armurier vend des armes contre des âmes (arme de départ), l'arène permet de réaffronter les gardiens déjà croisés.
'use strict';

// ---------- Armes de l'armurerie ----------
Object.assign(WEAPONS, {
  rapiere: { n: 'Rapière du duelliste', dmg: 1.2, reach: 30, dur: 0.2 },
  lameame: { n: 'Lame des âmes', dmg: 1.5, reach: 30, dur: 0.26, heal: 0.06 }
});
Object.assign(UPG, {
  rapiere: { n: 'Rapière du duelliste', d: 'Arme : longue, fine et très rapide', p: 50, weapon: 1, arm: 1, c: 0xdfe4f5 },
  lameame: { n: 'Lame des âmes', d: 'Arme : frappe fort, porte loin, et chaque ennemi vaincu a 6 % de chances de rendre un cœur', p: 60, weapon: 1, arm: 1, c: 0x6ff7d0 }
});
const ARMORY = [
  { id: 'epee', cost: 0 }, { id: 'dague', cost: 3 }, { id: 'lance', cost: 4 }, { id: 'longue', cost: 4 },
  { id: 'hache', cost: 6 }, { id: 'faux', cost: 7 }, { id: 'rapiere', cost: 9 }, { id: 'lameame', cost: 12 }
];
const ARMORY_DESC = { epee: 'L\'arme du petit chevalier, équilibrée', dague: 'Courte mais très rapide', lance: 'Longue portée, vitesse moyenne', longue: 'Plus de portée et de dégâts, plus lente', hache: 'Très lente, frappe très fort', faux: 'Très longue portée, 1 chance sur 8 de rendre un cœur', rapiere: 'Longue, fine et très rapide', lameame: 'Forte, longue, 6 % de chances de rendre un cœur' };
const wDesc = id => ARMORY_DESC[id] || (UPG[id] ? UPG[id].d : '');

// identifiant d'un gardien (skin, ou kind pour les boss sans skin) et liste de tous les gardiens dans l'ordre des étages
const bossId = b => b.skin || b.kind;
function allBosses() {
  const out = [];
  for (let f = 1; f <= 10; f++) [FLOOR_BOSS[f]].concat((typeof NEW_BOSSES !== 'undefined' && NEW_BOSSES[f]) || []).forEach(b => out.push(Object.assign({ floor: f, id: bossId(b) }, b)));
  return out;
}
// sauvegarde : gardiens déjà croisés, armes achetées ; une partie d'entraînement n'est jamais gardée
function fixColiseeSave(d, boot) {
  if (!Array.isArray(d.armory)) d.armory = ['epee'];
  if (!d.startWeapon || !WEAPONS[d.startWeapon]) d.startWeapon = 'epee';
  if (!Array.isArray(d.bossSeen)) { d.bossSeen = []; for (let f = 1; f < Math.min(11, d.best || 0); f++) d.bossSeen.push(bossId(FLOOR_BOSS[f])); if (d.wins) d.bossSeen.push('roi'); }
  // au chargement seulement : une partie d'entraînement interrompue rend la vraie partie
  if (boot) { if (d.run && d.run.arena) d.run = d.runStash || null; delete d.runStash; }
  return d;
}
function markBossSeen(id) { const d = Save.data; fixColiseeSave(d); if (!d.bossSeen.includes(id)) { d.bossSeen.push(id); Save.save(); } }

// ---------- Graphismes ----------
function makeColiseeArt(scene) {
  const tex = (key, w, h, fn) => { if (scene.textures.exists(key)) scene.textures.remove(key); const t = scene.textures.createCanvas(key, w, h); fn(t.getContext(), w, h); t.refresh(); };
  const R = (() => { let s = 1234567; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  tex('colbg', 480, 316, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, '#07051a'); sky.addColorStop(1, '#2a1a48'); c.fillStyle = sky; c.fillRect(0, 0, w, 200);
    for (let i = 0; i < 70; i++) { c.fillStyle = R() < 0.2 ? '#9ff7e0' : '#cfc8f0'; c.globalAlpha = 0.3 + R() * 0.6; c.fillRect(Math.floor(R() * w), Math.floor(R() * 120), 1, 1); } c.globalAlpha = 1;
    c.fillStyle = '#e8e4f8'; c.beginPath(); c.arc(404, 46, 16, 0, 7); c.fill(); c.fillStyle = '#2a1a48'; c.beginPath(); c.arc(412, 41, 14, 0, 7); c.fill();
    // gradins du colisée : deux étages d'arches, des spectateurs fantômes dans l'ombre
    const tier = (y0, hh, aw, col, dark) => {
      c.fillStyle = col; c.fillRect(0, y0, w, hh);
      for (let x = -6; x < w; x += aw + 6) {
        c.fillStyle = dark; c.fillRect(x + 3, y0 + 8, aw, hh - 10); c.beginPath(); c.arc(x + 3 + aw / 2, y0 + 8, aw / 2, Math.PI, 0); c.fill();
        if (R() < 0.7) { c.fillStyle = 'rgba(111,247,208,' + (0.15 + R() * 0.2) + ')'; const n = 1 + Math.floor(R() * 3); for (let k = 0; k < n; k++) { const px = x + 6 + R() * (aw - 6), py = y0 + hh - 9; c.fillRect(px, py - 4, 3, 6); c.fillRect(px + 0.5, py - 7, 2, 2); } }
        if (R() < 0.12) { c.fillStyle = 'rgba(255,179,71,0.35)'; c.fillRect(x + 3, y0 + 8, aw, hh - 10); }
      }
      c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(0, y0, w, 2);
    };
    tier(96, 40, 22, '#2a2440', '#0f0c1c'); tier(138, 50, 28, '#332c4c', '#120e20');
    c.fillStyle = '#3e3658'; c.fillRect(0, 188, w, 6); c.fillStyle = '#1a1628'; c.fillRect(0, 194, w, 34);
    for (let x = 0; x < w; x += 16) { c.fillStyle = '#241e36'; c.fillRect(x, 194, 15, 16); c.fillRect(x + 8, 211, 15, 16); }
    // la grande herse de l'arène
    const gx = 240; c.fillStyle = '#4a4266'; c.fillRect(gx - 46, 120, 92, 112); c.beginPath(); c.arc(gx, 120, 46, Math.PI, 0); c.fill();
    c.fillStyle = '#05040c'; c.fillRect(gx - 36, 128, 72, 104); c.beginPath(); c.arc(gx, 128, 36, Math.PI, 0); c.fill();
    c.fillStyle = 'rgba(255,74,58,0.18)'; c.beginPath(); c.arc(gx, 200, 40, 0, 7); c.fill();
    c.fillStyle = '#6a6488'; for (let x = gx - 32; x <= gx + 32; x += 8) c.fillRect(x, 96 + Math.abs(x - gx) * 0.5, 2, 136 - Math.abs(x - gx) * 0.5); for (let y = 140; y < 232; y += 14) c.fillRect(gx - 34, y, 68, 2);
    c.fillStyle = '#ffd76a'; c.fillRect(gx - 3, 80, 6, 6); c.fillStyle = '#c8303a'; c.fillRect(gx - 1, 82, 2, 2);
    // bannières
    for (const bx of [gx - 66, gx + 58]) { c.fillStyle = '#7a1a2a'; c.fillRect(bx, 104, 10, 46); c.beginPath(); c.moveTo(bx, 150); c.lineTo(bx + 5, 158); c.lineTo(bx + 10, 150); c.fill(); c.fillStyle = '#e8dcc0'; c.fillRect(bx + 3, 118, 4, 4); c.fillStyle = '#0b0a14'; c.fillRect(bx + 3, 119, 1, 1); c.fillRect(bx + 6, 119, 1, 1); c.fillStyle = '#ffd76a'; c.fillRect(bx, 104, 10, 2); }
    // échoppe de l'armurier : auvent et râtelier d'armes
    c.fillStyle = '#2a1e1a'; c.fillRect(20, 168, 4, 62); c.fillRect(124, 168, 4, 62);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#7a1a2a' : '#c8b890'; c.fillRect(16 + i * 14, 160, 14, 12); c.beginPath(); c.moveTo(16 + i * 14, 172); c.lineTo(23 + i * 14, 178); c.lineTo(30 + i * 14, 172); c.fill(); }
    c.fillStyle = '#4a3020'; c.fillRect(84, 196, 38, 3); c.fillRect(84, 216, 38, 3);
    [[88, '#c8cce0', 30], [96, '#9aa2c4', 34], [104, '#dfe4f5', 28], [112, '#8a5a3a', 36], [118, '#c8cce0', 26]].forEach(([x, col, hh]) => { c.fillStyle = col; c.fillRect(x, 230 - hh, 2, hh); c.fillStyle = '#ffd76a'; c.fillRect(x - 1, 230 - hh + 8, 4, 1); });
    c.fillStyle = '#9aa2c4'; c.beginPath(); c.arc(113, 196, 5, Math.PI * 1.1, Math.PI * 0.1); c.fill();
    // sol de sable
    const sand = c.createLinearGradient(0, 230, 0, h); sand.addColorStop(0, '#4a3a34'); sand.addColorStop(1, '#1e1620'); c.fillStyle = sand; c.fillRect(0, 230, w, h - 230);
    for (let i = 0; i < 220; i++) { c.fillStyle = R() < 0.5 ? '#5a4a40' : '#2e2428'; c.fillRect(Math.floor(R() * w), 232 + Math.floor(R() * 80), 2, 1); }
    c.fillStyle = '#e8dcc0'; [[60, 246], [300, 258], [420, 250], [180, 270]].forEach(([x, y]) => { c.fillRect(x, y, 4, 1); c.fillRect(x + 1, y - 1, 2, 3); });
    // passage vers la crypte, à droite
    c.fillStyle = '#120e20'; c.fillRect(456, 150, 24, 82); c.fillStyle = '#4a4266'; c.fillRect(452, 146, 6, 86);
  });
  const px = (key, w, h, fn) => { const P = new Pix(w, h); fn(P); if (typeof moonRim === 'function') moonRim(P); P.outline().tex(scene, key); };
  // l'Armurier : forgeron spectral, capuche, yeux turquoise, gros marteau
  px('armorer', 22, 32, P => {
    P.t(11, 2, 2, 31, 20, 31, '#2a2234'); P.e(11, 8, 6.5, 6.5, '#2a2234'); P.e(12, 9, 4, 4, '#0b0a14'); P.r(10, 8, 2, 1, '#6ff7d0').r(14, 8, 2, 1, '#6ff7d0');
    P.r(6, 16, 10, 12, '#5a3a2a'); P.r(6, 16, 10, 1, '#7a5a3a'); P.p(11, 20, '#ffd76a');
    P.r(16, 14, 3, 10, '#b8a898'); P.r(17, 4, 2, 14, '#6a4a2a'); P.r(14, 1, 8, 5, '#7a7f98'); P.r(14, 1, 8, 1, '#c8cce0');
    P.r(3, 18, 3, 8, '#b8a898');
  });
  px('colArch', 26, 54, P => { P.r(0, 10, 6, 44, '#4a4266'); P.r(20, 10, 6, 44, '#4a4266'); P.e(13, 12, 13, 12, '#4a4266'); P.e(13, 13, 7, 8, null); P.r(6, 13, 14, 41, null); P.r(0, 10, 6, 1, '#6a6488'); P.p(13, 2, '#ffd76a'); P.r(9, 4, 8, 2, '#7a1a2a'); });
  // icônes des nouvelles armes
  const ic = (key, fn) => { const P = new Pix(16, 16); fn(P); P.outline().tex(scene, key); };
  ic('ic_rapiere', P => { P.l(3, 12, 14, 1, '#e8ecff'); P.l(4, 12, 14, 2, '#9aa2c4'); P.e(4, 11, 2.5, 2.5, '#ffd76a'); P.e(4, 11, 1, 1, null); P.l(1, 15, 3, 13, '#7a4a2a'); });
  ic('ic_lameame', P => { P.l(3, 12, 13, 2, '#9ff7e0'); P.l(4, 12, 13, 3, '#6ff7d0'); P.l(3, 11, 12, 2, '#ffffff'); P.r(2, 10, 5, 2, '#3e8a78'); P.l(1, 15, 3, 13, '#2a2234'); P.p(13, 2, '#ffffff'); });
}

// ---------- Le Colisée (scène à pied, comme l'accueil) ----------
class ColiseeScene extends Phaser.Scene {
  constructor() { super('Colisee'); }
  init(data) { this.fromArena = !!(data && data.fromArena); }
  create() {
    document.body.classList.remove('hasBomb', 'hasPot', 'menu', 'ladder', 'cine');
    const d = fixColiseeSave(Save.data);
    this.ctl = new Ctl(this, { mouse: true }); this.ctl.prime(); this.curAct = null; this.leaving = false;
    const top = fitCam(this, 316);
    this.add.image(0, 0, 'colbg').setOrigin(0);
    this.add.tileSprite(0, 10, 480, 90, 'clouds').setOrigin(0).setAlpha(0.35);
    // braseros et lueurs
    [[60, 0xffb347], [180, 0xff6a3a], [300, 0xff6a3a], [420, 0xffb347]].forEach(([x, col]) => {
      this.add.image(x, 240, 'brazier').setOrigin(0.5, 1).setDepth(4);
      const f = this.add.image(x - 0.5, 218, 'flame').setOrigin(0.5, 1).setScale(1.5).setDepth(5).setTint(col === 0xff6a3a ? 0xff8a6a : 0xffffff); this.tweens.add({ targets: f, scaleY: { from: 1.3, to: 1.8 }, duration: 140 + Math.random() * 80, yoyo: true, repeat: -1 });
      const g = this.add.image(x, 212, 'glow').setTint(col).setAlpha(0.5).setScale(1.6).setBlendMode('ADD').setDepth(25); this.tweens.add({ targets: g, alpha: 0.32, duration: 260 + Math.random() * 200, yoyo: true, repeat: -1 });
    });
    this.add.image(240, 196, 'glow').setTint(0xff3b3b).setAlpha(0.35).setScale(2.4).setBlendMode('ADD').setDepth(3);
    this.add.particles(0, 0, 'px', { x: { min: 0, max: 480 }, y: { min: 60, max: 236 }, speedY: { min: -8, max: -2 }, speedX: { min: -4, max: 4 }, lifespan: 4000, scale: { start: 0.8, end: 0.3 }, alpha: { start: 0.5, end: 0 }, tint: [0x6ff7d0, 0xffb347], frequency: 220, blendMode: 'ADD' }).setDepth(26);
    this.armX = 70; this.gateX = 240;
    this.smith = this.add.image(this.armX, 240, 'armorer').setOrigin(0.5, 1).setDepth(6).setScale(1.3);
    this.tweens.add({ targets: this.smith, y: 238, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.add.image(this.armX + 10, 226, 'glow').setTint(0x6ff7d0).setAlpha(0.3).setScale(0.8).setBlendMode('ADD').setDepth(25);
    // infos
    this.add.image(14, top + 14, 'soul').setScale(0.9).setDepth(40);
    this.soulT = this.add.text(24, top + 8, '', { fontFamily: FONT, fontSize: '10px', color: '#9ff7e0', stroke: '#0b0a14', strokeThickness: 3 }).setResolution(3).setDepth(40);
    this.infoT = this.add.text(8, top + 22, '', { fontFamily: FONT, fontSize: '7px', color: '#b9b0e0', stroke: '#0b0a14', strokeThickness: 2 }).setResolution(3).setDepth(40);
    const ground = this.add.rectangle(240, 255, 520, 30).setVisible(false); this.physics.add.existing(ground, true);
    this.fx = this.add.particles(0, 0, 'px', { speed: { min: 30, max: 120 }, lifespan: 500, scale: { start: 1, end: 0 }, gravityY: 200, tint: 0xffd76a, emitting: false }).setDepth(30);
    this.initPlayer(this.fromArena ? this.gateX : 440, 228); this.ps.face = this.fromArena ? 1 : -1;
    this.physics.add.collider(this.player, ground);
    this.game.events.emit('hush'); this.game.events.emit('uncard');
    Snd.play('hub');
    this.time.delayedCall(700, () => this.say(this.fromArena ? pick(Math.random, LINES.arenaBack) : (d.colVisit ? pick(Math.random, LINES.armorer) : LINES.armorerFirst)));
    if (!d.colVisit) { d.colVisit = true; Save.save(); }
    this.events.on('resume', () => this.ctl.prime());
    this.cameras.main.fadeIn(450, 0, 0, 0);
  }
  say(text) { this.game.events.emit('say', { name: 'L\'Armurier', text }); }
  leave() {
    if (this.leaving) return; this.leaving = true; Snd.sfx('door');
    this.cameras.main.fadeOut(400, 0, 0, 0); this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Hub', { fromColisee: true }));
  }
  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000, d = Save.data, p = this.player;
    this.ctl.update();
    if (this.leaving) return;
    if (this.ctl.pressed('pause')) { Snd.sfx('whoosh'); this.scene.pause(); this.scene.launch('Pause', { hub: true, back: 'Colisee' }); return; }
    let verb = null, act = null;
    if (p.x > 446) { verb = 'Sortir'; act = () => this.leave(); }
    else if (Math.abs(p.x - this.armX) < 28) { verb = 'Armes'; act = () => { this.scene.pause(); this.scene.launch('Armory'); }; }
    else if (Math.abs(p.x - this.gateX) < 36) { verb = 'Arène'; act = () => { this.scene.pause(); this.scene.launch('Arena'); }; }
    if (act && this.ctl.pressed('act')) act();
    this.updatePlayer(dt);
    this.curAct = act; this.setAction(verb);
    if (p.x < 10) p.x = 10; if (p.x > 470) p.x = 470;
    this.soulT.setText(d.souls + ' âme' + (d.souls > 1 ? 's' : ''));
    this.infoT.setText('Arme de départ : ' + WEAPONS[d.startWeapon || 'epee'].n + '\nGardiens croisés : ' + d.bossSeen.length + ' / ' + allBosses().length);
  }
}
Object.assign(ColiseeScene.prototype, PlayerMixin);

LINES.armorerFirst = 'Un visiteur vivant ? Ici, on se bat pour le plaisir des morts. Mes armes s\'achètent en âmes. La herse, elle, mène à l\'arène.';
LINES.armorer = ['Une lame neuve pour ta prochaine descente ?', 'Les morts aiment le spectacle. Donne-leur-en.', 'Chaque gardien que tu croises, je peux le faire revenir. Pour t\'entraîner, bien sûr.', 'Mes armes ne rouillent pas. Elles attendent.', 'L\'arène ne garde ni les morts ni les blessures. Profites-en.'];
LINES.arenaBack = ['Pas mal. Les gradins ont frémi.', 'Encore un tour ? La herse ne se fatigue jamais.', 'Ici, la mort n\'est qu\'une leçon.', 'Les spectres ont apprécié. Moi aussi.'];

// ---------- Menus en liste (armurerie, arène) ----------
class ListMenuScene extends Phaser.Scene {
  build(title, sub, rows) {
    this.ctl = new Ctl(this, { mouse: true }); this.ctl.prime(); document.body.classList.add('nopause', 'menu');
    this.t0 = this.time.now;
    centerWide(this); this.add.rectangle(480, 270, 3000, 540, 0x07060f, 0.9);
    this.add.text(480, 44, title, { fontFamily: TFONT, fontSize: '30px', fontStyle: '700', color: '#e8d8a8' }).setOrigin(0.5).setShadow(0, 0, '#ff6a3a', 10, true, true);
    const g = this.add.graphics(); TalkScene.prototype.ornament.call(this, g, 480, 70, 520, 0xffb347, 0.8);
    this.headT = this.add.text(480, 92, '', { fontFamily: FONT, fontSize: '17px', color: '#9ff7e0' }).setOrigin(0.5);
    this.add.text(480, 116, sub, { fontFamily: FONT, fontSize: '13px', color: '#8f86b8' }).setOrigin(0.5);
    this.list = this.add.container(0, 0);
    const mk = this.make.graphics({ add: false }); mk.fillStyle(0xffffff).fillRect(0, 132, 3000, 340); this.list.setMask(mk.createGeometryMask());
    this.rows = rows.map((r, i) => {
      const y = 152 + i * 40;
      const bg = this.add.rectangle(480, y, 640, 36, 0x16121f, 0.9).setStrokeStyle(1, 0x51497a).setInteractive({ useHandCursor: true });
      const ic = r.icon ? this.add.image(190, y, r.icon).setScale(2) : this.add.text(190, y, r.badge || '', { fontFamily: TFONT, fontSize: '16px', fontStyle: '700', color: '#ffb347' }).setOrigin(0.5);
      const n = this.add.text(214, y - 8, '', { fontFamily: TFONT, fontSize: '15px', fontStyle: '700', color: '#efeaff' }).setOrigin(0, 0.5);
      const ds = this.add.text(214, y + 9, '', { fontFamily: FONT, fontSize: '11px', color: '#b9b0e0' }).setOrigin(0, 0.5);
      const c = this.add.text(790, y, '', { fontFamily: FONT, fontSize: '15px', color: '#9ff7e0' }).setOrigin(1, 0.5);
      bg.on('pointerup', (pt) => { if (this.dragged || this.time.now - this.t0 < 400) return; if (pt.worldY < 132 || pt.worldY > 472) return; if (this.sel === i) this.pick(i); else { this.sel = i; Snd.sfx('select'); this.refresh(); } });
      this.list.add([bg, ic, n, ds, c]);
      return Object.assign({ bg, ic, n, ds, c }, r);
    });
    this.scroll = 0; this.maxScroll = Math.max(0, rows.length * 40 - 320);
    this.input.on('pointerdown', (pt) => { this.dragY = pt.y; this.drag0 = this.scroll; this.dragged = false; });
    this.input.on('pointermove', (pt) => { if (!pt.isDown || this.dragY === undefined) return; const dy = (pt.y - this.dragY) / RES; if (Math.abs(dy) > 6) this.dragged = true; if (this.dragged) this.setScroll(this.drag0 - dy); });
    this.input.on('wheel', (pt, o, dx, dy) => this.setScroll(this.scroll + dy * 0.5));
    this.add.text(822, 140, '▲', { fontFamily: FONT, fontSize: '14px', color: '#6a6290' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.setScroll(this.scroll - 120));
    this.add.text(822, 464, '▼', { fontFamily: FONT, fontSize: '14px', color: '#6a6290' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.setScroll(this.scroll + 120));
    this.back = this.add.text(480, 494, 'Retour', { fontFamily: FONT, fontSize: '18px', color: '#cfc8f0', padding: { x: 14, y: 4 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.back.on('pointerup', () => { if (this.time.now - this.t0 > 400) this.close(); });
    this.msg = this.add.text(480, 522, '', { fontFamily: FONT, fontSize: '14px', color: '#ffd76a' }).setOrigin(0.5);
    this.sel = 0; this.refresh();
  }
  setScroll(v) { this.scroll = Phaser.Math.Clamp(v, 0, this.maxScroll); this.list.y = -this.scroll; }
  refresh() {
    this.rows.forEach((r, i) => { const on = i === this.sel; r.bg.setStrokeStyle(on ? 2 : 1, on ? 0xffb347 : 0x51497a).setFillStyle(on ? 0x2a1a2a : 0x16121f, 0.9); this.paint(r, i); });
    if (this.sel < this.rows.length) { const y = this.sel * 40; if (y - this.scroll > 280) this.setScroll(y - 280); else if (y - this.scroll < 0) this.setScroll(y); }
    this.back.setColor(this.sel === this.rows.length ? '#ffb347' : '#cfc8f0').setText(this.sel === this.rows.length ? '› Retour ‹' : 'Retour');
  }
  close() { if (this.closing) return; this.closing = true; Snd.sfx('close'); document.body.classList.remove('nopause', 'menu'); this.scene.stop(); const g = this.game; setTimeout(() => g.scene.resume('Colisee'), 60); }
  update() {
    this.ctl.update(); if (this.closing) return; const n = this.rows.length + 1;
    if (this.time.now - this.t0 < 300) return;
    if (this.ctl.pressed('back') || this.ctl.pressed('roll')) return this.close();
    if (this.ctl.pressed('up')) { this.sel = (this.sel + n - 1) % n; Snd.sfx('select'); this.refresh(); }
    if (this.ctl.pressed('down')) { this.sel = (this.sel + 1) % n; Snd.sfx('select'); this.refresh(); }
    if (this.ctl.pressed('confirm') || this.ctl.pressed('act')) { if (this.sel === this.rows.length) this.close(); else this.pick(this.sel); }
  }
}

class ArmoryScene extends ListMenuScene {
  constructor() { super('Armory'); }
  create() {
    this.closing = false; fixColiseeSave(Save.data);
    this.build('Armurerie', 'Achète une arme avec tes âmes, puis équipe-la : tu commenceras chaque nouvelle partie avec.', ARMORY.map(a => ({ id: a.id, cost: a.cost, icon: 'ic_' + (a.id === 'epee' ? 'longue' : a.id) })));
  }
  paint(r) {
    const d = Save.data, has = d.armory.includes(r.id), eq = d.startWeapon === r.id, w = WEAPONS[r.id];
    this.headT.setText(d.souls + ' âme' + (d.souls > 1 ? 's' : '') + ' · arme de départ : ' + WEAPONS[d.startWeapon].n);
    r.n.setText(w.n).setColor(eq ? '#ffd76a' : has ? '#9ff7e0' : '#efeaff');
    r.ds.setText(wDesc(r.id) + ' · dégâts ' + w.dmg + ', portée ' + w.reach);
    r.ic.setAlpha(has ? 1 : 0.6);
    r.c.setText(eq ? 'Équipée' : has ? 'Équiper' : r.cost + ' âme' + (r.cost > 1 ? 's' : '')).setColor(eq ? '#ffd76a' : has ? '#6ff7d0' : d.souls >= r.cost ? '#9ff7e0' : '#8a6a8a');
  }
  pick(i) {
    const d = Save.data, r = this.rows[i]; if (!r) return this.close();
    const w = WEAPONS[r.id];
    if (!d.armory.includes(r.id)) {
      if (d.souls < r.cost) { Snd.sfx('deny'); this.msg.setText('Il te faut ' + r.cost + ' âmes. Les gardiens en laissent en mourant.'); return; }
      d.souls -= r.cost; d.armory.push(r.id); if (typeof markSeen === 'function') markSeen(r.id);
      Snd.sfx('upgrade'); this.cameras.main.flash(250, 255, 179, 71); this.tweens.add({ targets: r.ic, scale: { from: 3.2, to: 2 }, duration: 300 });
    } else Snd.sfx('confirm');
    d.startWeapon = r.id; Save.save();
    this.msg.setText(w.n + ' équipée. ' + (d.run ? 'Ta partie en cours garde son arme ; la prochaine commencera avec celle-ci.' : 'Ta prochaine partie commencera avec.'));
    this.refresh();
  }
}

class ArenaScene extends ListMenuScene {
  constructor() { super('Arena'); }
  create() {
    this.closing = false; fixColiseeSave(Save.data);
    this.build('L\'Arène', 'Réaffronte un gardien déjà croisé. 5 cœurs, aucun pouvoir, rien à perdre… et rien à gagner.', allBosses().map(b => Object.assign({ badge: String(b.floor) }, b)));
  }
  paint(r) {
    const d = Save.data, seen = d.bossSeen.includes(r.id), deco = BOSS_DECO[r.id] || BOSS_DECO[r.kind] || {};
    this.headT.setText('Gardiens croisés : ' + d.bossSeen.length + ' / ' + this.rows.length + ' · arme : ' + WEAPONS[d.startWeapon].n);
    r.n.setText(seen ? r.name : '???').setColor(seen ? '#efeaff' : '#6a6290');
    r.ds.setText(seen ? (deco.epi || '') + ' · ' + themeOf(r.floor).name + ', étage ' + r.floor : 'Pas encore croisé · ' + themeOf(r.floor).name + ', étage ' + r.floor);
    r.ic.setAlpha(seen ? 1 : 0.4);
    r.c.setText(seen ? 'Affronter' : 'Verrouillé').setColor(seen ? '#ffb347' : '#5a5270');
  }
  pick(i) {
    const d = Save.data, r = this.rows[i]; if (!r) return this.close();
    if (!d.bossSeen.includes(r.id)) { Snd.sfx('deny'); this.msg.setText('Croise d\'abord ce gardien dans le château.'); return; }
    if (this.closing) return; this.closing = true;
    Snd.sfx('door_big'); document.body.classList.remove('nopause', 'menu');
    startArena(r);
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => { this.scene.stop('Colisee'); this.scene.stop(); this.scene.start('Game'); });
  }
}

// ---------- Combat d'entraînement ----------
// la vraie partie est mise de côté (runStash), puis rendue à la fin du combat, quoi qu'il arrive
function startArena(b) {
  const d = Save.data;
  d.runStash = d.run || null;
  d.run = { seed: (Math.random() * 1e9) | 0, floor: b.floor, hearts: 5, maxHearts: 5, ups: [], weapon: d.startWeapon || 'epee', room: 0, entry: 'start', rooms: {}, arena: b.id };
  const fl = genFloor(d.run.seed, b.floor), br = fl.rooms.find(r => r.type === 'boss');
  d.run.room = br.id; d.run.entry = Object.keys(br.ex)[0];
  Save.save();
}
const ArenaMixin = {
  arenaWin(e) {
    this.rs.h = 1; this.boss = null; this.registry.set('boss', null);
    this.hazards.getChildren().forEach(h => h.g && h.g.destroy()); this.hazards.clear(true, true);
    (this.minions || []).forEach(m => { if (m.active && !m.dead) { m.dead = true; this.fx.explode(8, m.x, m.y); m.destroy(); } });
    this.cameras.main.flash(400, 255, 255, 255); Snd.sfx('roar'); Snd.stop(); Snd.sfx('clear');
    this.game.events.emit('banner', e.bname + ' est vaincu', 'Entraînement réussi ! Les gradins applaudissent.');
    this.time.delayedCall(2800, () => this.leaveArena());
  },
  arenaLose() {
    this.dead = true; document.body.classList.remove('ladder');
    const p = this.player; p.setTint(0xff4060); p.setVelocity(0, -220);
    Snd.stop(); Snd.sfx('die');
    this.tweens.add({ targets: p, angle: 540, alpha: 0.3, duration: 1200 });
    this.game.events.emit('banner', 'Défaite', 'Ce n\'était qu\'un entraînement');
    this.time.delayedCall(2000, () => this.leaveArena());
  },
  leaveArena() {
    if (this.arenaOut) return; this.arenaOut = true; this.leaving = true;
    const d = Save.data; d.run = d.runStash || null; delete d.runStash; Save.save();
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => { this.scene.stop('UI'); this.scene.start('Colisee', { fromArena: true }); });
  }
};
Object.assign(GameScene.prototype, ArenaMixin);
