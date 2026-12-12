// Roque Castel — écrans : chargement, accueil, entrée du château, interface, pause, mort, victoire
'use strict';
class Menu {
  constructor(scene, x, y, items, o = {}) {
    Object.assign(this, { s: scene, x, y, items, sel: 0, texts: [], gap: o.gap || 16, size: o.size || 10, res: o.res || 3 });
    this.build();
  }
  build() {
    this.texts.forEach(t => t.destroy()); this.texts = [];
    this.vis = this.items.filter(i => !i.hide || !i.hide());
    if (this.sel >= this.vis.length) this.sel = 0;
    this.vis.forEach((it, i) => {
      const t = this.s.add.text(this.x, this.y + i * this.gap, '', { fontFamily: FONT, fontSize: this.size + 'px', color: '#cfc8f0', stroke: '#0b0a14', strokeThickness: 3, padding: { x: 12, y: 3 } })
        .setOrigin(0.5).setResolution(this.res).setDepth(60).setInteractive({ useHandCursor: true });
      t.on('pointerdown', () => { this.sel = i; this.fire(); });
      t.on('pointerover', () => { this.sel = i; this.refresh(); });
      this.texts.push(t);
    });
    this.refresh();
  }
  refresh() {
    this.texts.forEach((t, i) => {
      const it = this.vis[i]; if (!it || !t.active || !t.scene) return; const label = typeof it.label === 'function' ? it.label() : it.label;
      t.setText(i === this.sel ? '› ' + label + ' ‹' : label).setColor(i === this.sel ? '#6ff7d0' : '#cfc8f0');
    });
  }
  update(c) {
    const n = this.vis.length;
    if (c.pressed('up')) { this.sel = (this.sel + n - 1) % n; Snd.sfx('select'); this.refresh(); }
    if (c.pressed('down')) { this.sel = (this.sel + 1) % n; Snd.sfx('select'); this.refresh(); }
    if (c.pressed('confirm')) this.fire();
  }
  fire() {
    Snd.init(); Snd.sfx('confirm');
    const it = this.vis[this.sel]; it.act();
    if (this.texts[0] && this.texts[0].active) this.refresh();
  }
}

function fitCam(scene, bottom) {
  const cam = scene.cameras.main, z = Math.max(2, LW(scene) / 480) * RES, vh = 540 * RES / z, H = bottom || 270;
  cam.setZoom(z).setBounds(0, 0, 480, H).centerOn(240, bottom ? H - vh / 2 : 135);
  return bottom ? H - vh : 135 - vh / 2;
}
function centerWide(scene) { uiCam(scene); scene.cameras.main.setScroll(-(LW(scene) - 960) / 2, 0); }

class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    makeAllTextures(this); makeFusionArt(this); makeBoss2Art(this); makeBossDecoArt(this); makeBoss3Art(this); makeColiseeArt(this);
    Save.load(); Snd.on = Save.data.sound; Snd.volM = (Save.data.volM ?? 10) / 10; Snd.volS = (Save.data.volS ?? 10) / 10;
    const go = () => { const l = document.getElementById('loading'); if (l) l.remove(); this.scene.launch('Talk'); this.scene.start('Title'); };
    if (document.fonts && document.fonts.load) Promise.race([Promise.all([document.fonts.load('16px "Pixelify Sans"'), document.fonts.load('700 16px "Cinzel"')]), new Promise(r => setTimeout(r, 2500))]).then(go, go);
    else go();
  }
}

class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }
  create() {
    document.body.classList.remove('hasBomb', 'hasPot', 'menu');
    const ab = document.getElementById('actb'); if (ab) { ab.textContent = 'Action'; ab.classList.remove('ready'); }
    this.ctl = new Ctl(this); this.ctl.prime();
    const cam = this.cameras.main; const top = fitCam(this, false);
    this.add.image(0, 0, 'titlebg').setOrigin(0);
    this.cl = this.add.tileSprite(0, 20, 480, 90, 'clouds').setOrigin(0).setAlpha(0.8);
    // fenêtres qui s'allument
    this.wins = [];
    for (let i = 0; i < 6; i++) { const g = this.add.image(196 + Math.random() * 100, 90 + Math.random() * 80, 'glow').setTint(0xffb347).setScale(0.25).setAlpha(0).setBlendMode('ADD'); this.wins.push(g); }
    this.time.addEvent({ delay: 900, loop: true, callback: () => { const g = pick(Math.random, this.wins); this.tweens.add({ targets: g, alpha: { from: 0, to: 0.9 }, duration: 600, yoyo: true, hold: 900 }); } });
    this.add.particles(0, 0, 'px', { emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(100, 190, 280, 80) }, lifespan: 4000, speedY: { min: -12, max: -4 }, speedX: { min: -4, max: 4 }, scale: { start: 0.6, end: 0 }, alpha: { start: 0.8, end: 0 }, tint: 0x6ff7d0, frequency: 120, blendMode: 'ADD' });
    const title = this.add.text(240, 46, 'Roque Castel', { fontFamily: TFONT, fontSize: '38px', fontStyle: '700', color: '#e9e2ff', stroke: '#1a0f38', strokeThickness: 5 }).setOrigin(0.5).setResolution(3);
    title.setShadow(0, 0, '#3ee0b0', 10, true, true);
    this.tweens.add({ targets: title, y: 50, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.add.text(240, 74, 'Un petit chevalier, un immense château', { fontFamily: FONT, fontSize: '9px', color: '#b9b0e0', stroke: '#0b0a14', strokeThickness: 3 }).setOrigin(0.5).setResolution(3);
    const d = Save.data; Meta.st();
    this.time.delayedCall(700, () => Meta.check());
    this.events.on('resume', () => { this.ctl.prime(); this.menu.refresh(); });
    this.confirmNew = 0; this.confirmReset = 0;
    this.menu = new Menu(this, 240, 150, [
      { label: () => 'Continuer — étage ' + (d.run ? d.run.floor : 1), hide: () => !d.run, act: () => this.startRun() },
      { label: () => d.run ? (this.confirmNew ? 'Abandonner la partie ? Confirme' : 'Nouvelle partie') : 'Jouer', act: () => {
        if (d.run && !this.confirmNew) { this.confirmNew = 1; this.time.delayedCall(3000, () => { this.confirmNew = 0; this.menu.refresh(); }); return; }
        if (d.run) { d.run = null; Save.save(); }
        this.cameras.main.fadeOut(400, 0, 0, 0); this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(d.cine ? 'Hub' : 'Intro'));
      } },
      { label: () => 'Cinématique d\'intro', act: () => { this.cameras.main.fadeOut(400, 0, 0, 0); this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Intro', { next: 'Title' })); } },
      { label: () => 'Cinématique de fin', hide: () => !d.wins, act: () => { this.cameras.main.fadeOut(400, 0, 0, 0); this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('End')); } },
      { label: () => 'Collection (' + (Save.data.seen || []).filter(k => UPG[k]).length + '/' + Object.keys(UPG).length + ')', act: () => { this.scene.pause(); this.scene.launch('Collection', { back: 'Title' }); } },
      { label: () => 'Paramètres', act: () => { this.scene.pause(); this.scene.launch('Settings', { back: 'Title' }); } },
      { label: () => 'Hauts faits (' + Save.data.ach.length + '/' + ACH.length + ')', act: () => { this.scene.pause(); this.scene.launch('Ach'); } },
      { label: () => this.confirmReset ? 'Tout effacer ? Confirme' : 'Recommencer à zéro', act: () => {
        if (!this.confirmReset) { this.confirmReset = 1; this.time.delayedCall(3000, () => { this.confirmReset = 0; this.menu.refresh(); }); return; }
        Save.reset(); this.scene.restart();
      } }
    ], { gap: 12, size: 11 });
    const touch = document.body.classList.contains('touch');
    this.add.text(240, Math.min(266, 276 - top - 8), touch ? '' : 'ZQSD ou flèches : bouger · Espace : sauter · Clic gauche : épée · Clic droit : roulade · E : action\nChanger les touches : menu « Paramètres »', { fontFamily: FONT, fontSize: '8px', color: '#b9b0e0', stroke: '#0b0a14', strokeThickness: 3, align: 'center', lineSpacing: 2 }).setOrigin(0.5, 1).setResolution(3);
    if (d.souls || d.deaths) this.add.text(8, top + 6, (d.souls || 0) + ' âmes · ' + d.deaths + ' morts' + (d.wins ? ' · ' + d.wins + ' victoire' + (d.wins > 1 ? 's' : '') : ''), { fontFamily: FONT, fontSize: '7px', color: '#8f86b8' }).setResolution(3);
    this.keysBox = null;
    this.add.text(472, top + 6, 'v0.23', { fontFamily: FONT, fontSize: '8px', color: '#6a6290' }).setOrigin(1, 0).setResolution(3);
    Snd.play('title');
    cam.fadeIn(500, 0, 0, 0);
  }
  startRun() {
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Game'));
  }
  // tableau des commandes clavier + souris (AZERTY)
  showKeys() {
    if (this.keysBox) return;
    const rows = [['Bouger', 'Q D  ou  ← →'], ['Sauter', 'Espace'], ['Épée', 'Clic gauche  ou  X / J'], ['Roulade', 'Clic droit  ou  C / Maj'], ['Action', 'E  ou  clic molette  ou  clic sur l\'étiquette'], ['Coup vers le haut', 'Z + épée'], ['Rebond (en l\'air)', 'S + épée'], ['Bombe', 'R'], ['Fiole', 'F'], ['Carte', 'M  ou  clic sur la mini-carte'], ['Pause', 'Échap']];
    const o = [];
    o.push(this.add.rectangle(240, 150, 2000, 600, 0x07060f, 0.97).setInteractive());
    o.push(this.add.text(240, 30, 'Commandes (clavier AZERTY + souris)', { fontFamily: TFONT, fontSize: '14px', fontStyle: '700', color: '#e9e2ff' }).setOrigin(0.5).setResolution(3));
    rows.forEach(([a, k], i) => { const y = 54 + i * 16; o.push(this.add.text(230, y, a, { fontFamily: FONT, fontSize: '10px', color: '#ffd76a' }).setOrigin(1, 0.5).setResolution(3)); o.push(this.add.text(242, y, k, { fontFamily: FONT, fontSize: '10px', color: '#efeaff' }).setOrigin(0, 0.5).setResolution(3)); });
    o.push(this.add.text(240, 54 + rows.length * 16 + 10, 'Clique ou appuie sur Entrée pour revenir', { fontFamily: FONT, fontSize: '9px', color: '#6ff7d0' }).setOrigin(0.5).setResolution(3));
    o.forEach(x => x.setDepth(70)); o[0].on('pointerdown', () => this.hideKeys());
    this.keysBox = o; this.keysT = Date.now(); Snd.sfx('select');
  }
  hideKeys() { if (!this.keysBox || Date.now() - this.keysT < 250) return; this.keysBox.forEach(x => x.destroy()); this.keysBox = null; this.ctl.prime(); }
  update(t, dl) { this.ctl.update(); if (this.keysBox) { if (['confirm', 'back', 'attack', 'roll', 'act'].some(k => this.ctl.pressed(k))) this.hideKeys(); return; } this.menu.update(this.ctl); this.cl.tilePositionX += dl * 0.004; }
}

class HubScene extends Phaser.Scene {
  constructor() { super('Hub'); }
  init(data) { this.fromCastle = !!(data && data.fromCastle); this.fromCol = !!(data && data.fromColisee); }
  create() {
    document.body.classList.remove('hasBomb', 'hasPot', 'menu');
    this.entering = false; this.sayT = 0; this.tipHold = 0; this.bubbleT = null;
    this.ctl = new Ctl(this, { mouse: true }); this.ctl.prime(); this.curAct = null;
    const cam = this.cameras.main; const top = fitCam(this, 316);
    this.add.image(0, 0, 'hubbg').setOrigin(0);
    this.add.rectangle(240, 293, 480, 46, 0x120e20);
    this.add.tileSprite(0, 20, 480, 90, 'clouds').setOrigin(0).setAlpha(0.6);
    // lumières
    [[132, 180, 0xffb347, 0.6, 1.4], [432, 200, 0xffb347, 0.5, 3], [392, 190, 0x3ee0b0, 0.4, 1.2], [474, 190, 0x3ee0b0, 0.4, 1.2]].forEach(([x, y, c, a, s]) => {
      const g = this.add.image(x, y, 'glow').setTint(c).setAlpha(a).setScale(s).setBlendMode('ADD').setDepth(25);
      this.tweens.add({ targets: g, alpha: a * 0.7, duration: 300 + Math.random() * 300, yoyo: true, repeat: -1 });
    });
    this.add.image(132, 180, 'flame').setDepth(5);
    this.add.image(392, 190, 'gflame').setScale(1.4).setDepth(5); this.add.image(474, 190, 'gflame').setScale(1.4).setDepth(5);
    // la Veilleuse et l'autel des âmes (le marchand s'est installé dans le château)
    this.altarX = 96;
    this.add.image(this.altarX, 240, 'soulAltar').setOrigin(0.5, 1).setDepth(7);
    this.keeper = this.add.image(this.altarX - 40, 240, 'keeper').setOrigin(0.5, 1).setDepth(6).setScale(1.2);
    this.tweens.add({ targets: this.keeper, y: 238, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    for (const dx of [-14, 14]) { const f = this.add.image(this.altarX + dx, 206, 'gflame').setDepth(8); this.tweens.add({ targets: f, scaleY: { from: 0.9, to: 1.3 }, duration: 160, yoyo: true, repeat: -1 }); }
    this.add.image(this.altarX, 215, 'glow').setTint(0x3ee0b0).setAlpha(0.45).setScale(1.4).setBlendMode('ADD').setDepth(25);
    this.add.particles(this.altarX, 210, 'soul', { speedY: { min: -18, max: -8 }, speedX: { min: -6, max: 6 }, lifespan: 1800, scale: { start: 0.5, end: 0 }, alpha: { start: 0.8, end: 0 }, frequency: 500, blendMode: 'ADD' }).setDepth(9);
    // sol
    const ground = this.add.rectangle(240, 255, 520, 30).setVisible(false); this.physics.add.existing(ground, true);
    const d = Save.data;
    // panneau d'infos : âmes gardées pour toujours
    this.add.image(14, top + 14, 'soul').setScale(0.9).setDepth(40);
    this.coinT = this.add.text(24, top + 8, '', { fontFamily: FONT, fontSize: '10px', color: '#9ff7e0', stroke: '#0b0a14', strokeThickness: 3 }).setResolution(3).setDepth(40);
    this.infoT = this.add.text(8, top + 22, '', { fontFamily: FONT, fontSize: '7px', color: '#b9b0e0', stroke: '#0b0a14', strokeThickness: 2 }).setResolution(3).setDepth(40);
    // coffre devant le château : un bonus aléatoire par partie
    this.chestX = 340;
    this.chest = this.add.image(this.chestX, 240, d.hubChest ? 'chestOpen' : 'chest').setOrigin(0.5, 1).setScale(1.3).setDepth(9).setTint(0xffe2a8);
    if (!d.hubChest) { this.chestGlow = this.add.image(this.chestX, 232, 'glow').setTint(0xffd76a).setAlpha(0.35).setBlendMode('ADD').setDepth(8); this.tweens.add({ targets: this.chestGlow, alpha: 0.15, duration: 700, yoyo: true, repeat: -1 }); }
    this.fx = this.add.particles(0, 0, 'px', { speed: { min: 30, max: 120 }, lifespan: 500, scale: { start: 1, end: 0 }, gravityY: 200, tint: 0xffd76a, emitting: false }).setDepth(30);
    // passage vers le Colisée des âmes, à gauche de la crypte (v0.23)
    this.add.image(18, 240, 'colArch').setOrigin(0.5, 1).setDepth(4);
    { const g = this.add.image(18, 214, 'glow').setTint(0xff6a3a).setAlpha(0.35).setScale(0.9).setBlendMode('ADD').setDepth(25); this.tweens.add({ targets: g, alpha: 0.18, duration: 700, yoyo: true, repeat: -1 }); }
    this.initPlayer(this.fromCastle ? 410 : this.fromCol ? 34 : 200, 228); if (this.fromCastle) this.ps.face = -1;
    this.physics.add.collider(this.player, ground);
    this.game.events.emit('hush'); this.game.events.emit('uncard');
    this.time.delayedCall(800, () => this.say(this.greeting()));
    this.nearT = 0;
    Snd.play('hub');
    if (!d.intro) {
      d.intro = true; Save.save();
      this.time.removeAllEvents();
      this.time.delayedCall(600, () => this.game.events.emit('say', { text: "On raconte tant de légendes sur ce château… Le lieu le plus mystique du monde. Toi, petit chevalier, tu veux le voir de tes propres yeux.", dur: 7500 }));
      this.time.delayedCall(8600, () => this.say(this.greeting()));
    }
    cam.fadeIn(500, 0, 0, 0);
  }
  greeting() {
    const d = Save.data;
    if (!d.metKeeper) { d.metKeeper = true; Save.save(); return LINES.keeperFirst[0]; }
    if (d.justWon) { d.justWon = false; Save.save(); return 'Le Geôlier est tombé… Le château tremble encore. Tes âmes t\'attendent.'; }
    if (d.souls > 0 && Math.random() < 0.5) return 'Tu portes ' + d.souls + ' âme' + (d.souls > 1 ? 's' : '') + '. Approche de l\'autel.';
    return pick(Math.random, LINES.keeper);
  }
  say(text) { this.game.events.emit('say', { name: 'La Veilleuse', text }); this.sayT = 6; }
  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000, d = Save.data, p = this.player;
    this.ctl.update();
    if (this.ctl.pressed('pause')) { Snd.sfx('whoosh'); this.scene.pause(); this.scene.launch('Pause', { hub: true }); return; }
    this.ambT = (this.ambT ?? 3) - dt; if (this.ambT <= 0) { this.ambT = 6 + Math.random() * 6; Snd.sfx(Math.random() < 0.6 ? 'wind' : 'creak'); }
    let verb = null, act = null;
    if (!d.hubChest && Math.abs(p.x - this.chestX) < 18) { verb = 'Ouvrir'; act = () => this.openHubChest(); }
    else if (p.x > 404) { verb = 'Entrer'; act = () => this.enter(); }
    else if (p.x < 34) { verb = 'Colisée'; act = () => this.toColisee(); }
    else if (Math.abs(p.x - this.altarX) < 30) { verb = 'Âmes'; act = () => { this.scene.pause(); this.scene.launch('Souls'); }; }
    else if (Math.abs(p.x - this.keeper.x) < 20) { verb = 'Parler'; act = () => this.say(pick(Math.random, LINES.keeper)); }
    if (act && this.ctl.pressed('act')) act();
    this.updatePlayer(dt);
    this.curAct = this.entering ? null : act; this.setAction(this.entering ? null : verb);
    if (p.x < 8) p.x = 8;
    if (p.x > 468) p.x = 468;
    this.sayT -= dt;
    if (p.x < 150) { this.nearT -= dt; if (this.nearT <= 0 && this.sayT <= 0) { this.say(pick(Math.random, LINES.keeper)); this.nearT = 12; } }
    this.coinT.setText(d.souls + ' âme' + (d.souls > 1 ? 's' : ''));
    const pend = d.pending.map(k => UPG[k].n).join(', ');
    this.infoT.setText('Morts : ' + d.deaths + (d.best ? ' · Record : étage ' + d.best : '') + (pend ? '\nPour cette partie : ' + pend : ''));
  }
  openHubChest() {
    const d = Save.data; if (d.hubChest) return;
    d.hubChest = true;
    this.chest.setTexture('chestOpen'); if (this.chestGlow) this.chestGlow.destroy();
    this.fx.explode(20, this.chestX, 228); Snd.sfx('chest');
    const run = { ups: d.pending.filter(k => !UPG[k].weapon), weapon: (d.pending.find(k => UPG[k].weapon) || 'epee') };
    const id = rollPower(Math.random, run); d.pending.push(id); Save.save();
    this.player.body.setVelocity(0, 0);
    this.time.delayedCall(350, () => { this.scene.pause(); this.scene.launch('Roulette', { final: id, back: 'Hub' }); });
  }
  toColisee() {
    if (this.entering) return; this.entering = true; Snd.sfx('door');
    this.cameras.main.fadeOut(400, 0, 0, 0); this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Colisee'));
  }
  enter() {
    if (this.entering) return; this.entering = true;
    const d = Save.data;
    if (d.run) {
      // la partie en cours continue : on rentre par la grande porte
      d.pending.forEach(u => applyPower(d.run, u)); d.pending = [];
      if (d.run.floor === 1) { d.run.room = 0; d.run.entry = 'door'; } Save.save();
      this.game.events.emit('hush'); Snd.sfx('door_big');
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Game'));
      return;
    }
    d.run = { seed: (Math.random() * 1e9) | 0, floor: 1, hearts: 3, maxHearts: 3, ups: [], weapon: (d.startWeapon && WEAPONS[d.startWeapon]) ? d.startWeapon : 'epee', room: 0, entry: 'start', rooms: {} };
    d.pending.forEach(u => applyPower(d.run, u));
    d.pending = []; d.hubChest = false; d.coins = 0; d.prevBest = d.best || 0; Save.save();
    this.game.events.emit('hush');
    Snd.sfx('door');
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Game'));
  }
}
Object.assign(HubScene.prototype, PlayerMixin);

class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }
  toggleBigMap() {
    const game = this.scene.get('Game'), run = Save.data.run;
    if (this.big) {
      this.big.forEach(o => o.destroy()); this.big = null; Snd.sfx('close'); document.body.classList.remove('nopause');
      if (this.scene.isPaused('Game')) this.scene.resume('Game');
      return;
    }
    if (!run || !game || !this.scene.isActive('Game') || game.dead || game.leaving) return;
    this.scene.pause('Game'); Snd.sfx('whoosh'); document.body.classList.add('nopause');
    const W = this.W, hw = Math.min(W / 2 - 40, 420), bg = this.add.rectangle(W / 2, 270, W, 540, 0x07060f, 0.82).setInteractive();
    const g = this.add.graphics(); drawMap(g, run, W / 2, 262, 46, 30, 14, hw, 200);
    const t = this.add.text(W / 2, 30, themeOf(run.floor).name + ' · étage ' + run.floor, { fontFamily: TFONT, fontSize: '24px', fontStyle: '700', color: '#e8d8a8', stroke: '#0b0a14', strokeThickness: 4 }).setOrigin(0.5);
    const l = this.add.text(W / 2, 486, '■ toi   ● repos   ● boss   ■ coffre   ◆ mage   bourse : marchand', { fontFamily: FONT, fontSize: '14px', color: '#b9b0e0' }).setOrigin(0.5);
    const c = this.add.text(W / 2, 512, 'Touche l\'écran pour fermer', { fontFamily: FONT, fontSize: '13px', color: '#8f86b8' }).setOrigin(0.5);
    bg.on('pointerdown', () => this.toggleBigMap());
    this.big = [bg, g, t, l, c];
  }
  create() { this.godT = null; this.lowV = null; this.input.on('gameobjectdown', () => { Mouse.skip = true; });
    const W = uiCam(this); this.W = W;
    this.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, 540).setAlpha(0.9);
    this.hearts = [];
    this.panel = this.add.graphics();
    this.add.image(32, 76, 'coin').setScale(3.4);
    this.coinT = this.add.text(50, 62, '', { fontFamily: FONT, fontSize: '24px', color: '#ffd76a', stroke: '#0b0a14', strokeThickness: 5 });
    this.add.image(122, 76, 'soul').setScale(2.2);
    this.soulT = this.add.text(136, 62, '', { fontFamily: FONT, fontSize: '24px', color: '#9ff7e0', stroke: '#0b0a14', strokeThickness: 5 });
    this.floorT = this.add.text(18, 96, '', { fontFamily: FONT, fontSize: '15px', color: '#b9b0e0', stroke: '#0b0a14', strokeThickness: 4 });
    this.mapG = this.add.graphics();
    // toucher la carte (ou M) l'affiche en grand
    this.add.zone(W - 92, 64, 156, 104).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.toggleBigMap());
    this.input.keyboard.on('keydown', e => { if (e.keyCode === KeyBind.code('map')) this.toggleBigMap(); }); this.input.keyboard.on('keydown-ESC', () => { if (this.big) this.toggleBigMap(); });
    this.bossG = this.add.graphics();
    this.bossT = this.add.text(W / 2, 478, '', { fontFamily: FONT, fontSize: '18px', color: '#ffdddd', stroke: '#0b0a14', strokeThickness: 4 }).setOrigin(0.5, 1);
    this.banT = this.add.text(W / 2, 120, '', { fontFamily: TFONT, fontSize: '34px', fontStyle: '700', color: '#efeaff', stroke: '#0b0a14', strokeThickness: 5, align: 'center' }).setOrigin(0.5).setAlpha(0);
    this.banS = this.add.text(W / 2, 160, '', { fontFamily: FONT, fontSize: '18px', color: '#6ff7d0', stroke: '#0b0a14', strokeThickness: 4, align: 'center' }).setOrigin(0.5).setAlpha(0);
    this.banT.setShadow(0, 0, '#3ee0b0', 12, true, true);
    const onBanner = (a, b) => this.banner(a, b);
    this.game.events.on('banner', onBanner);
    this.events.once('shutdown', () => this.game.events.off('banner', onBanner));
    this.key = '';
    this.comboT = this.add.text(W - 18, 132, '', { fontFamily: FONT, fontSize: '26px', color: '#ffb347', stroke: '#0b0a14', strokeThickness: 6 }).setOrigin(1, 0.5);
    this.comboS = this.add.text(W - 18, 156, '', { fontFamily: FONT, fontSize: '13px', color: '#ffd76a', stroke: '#0b0a14', strokeThickness: 4 }).setOrigin(1, 0.5);
    this.upIcons = []; this.upKey = '';
    const onToast = id => this.toast(id), onMini = id => this.toastMini(id);
    this.game.events.on('toast', onToast); this.game.events.on('toastMini', onMini);
    this.events.once('shutdown', () => { this.game.events.off('toast', onToast); this.game.events.off('toastMini', onMini); });
    const onCombo = n => { this.banner('Combo x' + n + ' !', 'Continue sans te faire toucher'); };
    this.game.events.on('combo', onCombo);
    this.events.once('shutdown', () => this.game.events.off('combo', onCombo));
  }
  toast(id) {
    const u = UPG[id]; if (!u) return;
    if (this.toastC) this.toastC.destroy();
    const W = this.W, c = this.toastC = this.add.container(W / 2, 262).setAlpha(0);
    const tN = this.add.text(-150, -12, u.n, { fontFamily: FONT, fontSize: '18px', color: '#' + u.c.toString(16).padStart(6, '0') }).setOrigin(0, 0.5);
    const tD = this.add.text(-150, 12, u.d, { fontFamily: FONT, fontSize: '14px', color: '#efeaff', wordWrap: { width: 330 } }).setOrigin(0, 0.5);
    const w = Math.max(tN.width, tD.width) + 220;
    c.add(this.add.rectangle(-210 + w / 2, 0, w, 60, 0x0b0a14, 0.85).setStrokeStyle(2, u.c, 0.8));
    c.add(this.add.image(-180, 0, 'ic_' + id).setScale(2.6)); c.add([tN, tD]);
    this.tweens.add({ targets: c, alpha: 1, y: 252, duration: 250 });
    this.tweens.add({ targets: c, alpha: 0, delay: 3200, duration: 500, onComplete: () => c.destroy() });
  }
  // petite notification discrète sous les cœurs (pouvoir qui se déclenche : Flamme de vie, vampire…)
  toastMini(id) {
    const u = UPG[id]; if (!u) return;
    if (this.miniC) this.miniC.destroy();
    const c = this.miniC = this.add.container(20, 150).setAlpha(0);
    c.add(this.add.image(8, 0, 'ic_' + id).setScale(1.3));
    c.add(this.add.text(20, 0, '+1 ♥  ' + u.n, { fontFamily: FONT, fontSize: '12px', color: '#' + u.c.toString(16).padStart(6, '0'), stroke: '#0b0a14', strokeThickness: 3 }).setOrigin(0, 0.5));
    this.tweens.add({ targets: c, alpha: 1, x: 24, duration: 200 });
    this.tweens.add({ targets: c, alpha: 0, delay: 1800, duration: 400, onComplete: () => c.destroy() });
  }
  banner(a, b) {
    this.tweens.killTweensOf([this.banT, this.banS]);
    this.banT.setText(a).setAlpha(0).setY(130); this.banS.setText(b || '').setAlpha(0);
    this.tweens.add({ targets: [this.banT, this.banS], alpha: 1, duration: 300 });
    this.tweens.add({ targets: this.banT, y: 120, duration: 300 });
    this.tweens.add({ targets: [this.banT, this.banS], alpha: 0, delay: 2300, duration: 600 });
  }
  update() {
    const run = Save.data.run; if (!run) return;
    if (!this.godT) this.godT = this.add.text(14, 128, '✦ Invincible', { fontFamily: FONT, fontSize: '12px', color: '#ffd76a', stroke: '#0b0a14', strokeThickness: 3 });
    this.godT.setVisible(!!Save.data.god);
    // dernier cœur : bords de l'écran qui battent en rouge (v0.21)
    const low = run.hearts === 1 && run.maxHearts > 1;
    if (low && !this.lowV) { this.lowV = this.add.image(0, 0, 'vignetteW').setOrigin(0).setDisplaySize(this.W, 540).setTint(0xff2020).setBlendMode('ADD').setAlpha(0); this.tweens.add({ targets: this.lowV, alpha: { from: 0.04, to: 0.22 }, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); }
    else if (!low && this.lowV) { this.tweens.killTweensOf(this.lowV); this.lowV.destroy(); this.lowV = null; }
    if (this.hk !== run.hearts + '/' + run.maxHearts + (run.shield ? 's' : '')) {
      this.hk = run.hearts + '/' + run.maxHearts + (run.shield ? 's' : '');
      if (this.shieldG) { this.tweens.killTweensOf(this.shieldG); this.shieldG.destroy(); this.shieldG = null; }
      this.hearts.forEach(h => h.destroy());
      this.hearts = [];
      for (let i = 0; i < run.maxHearts; i++) this.hearts.push(this.add.image(32 + i * 38, 32, i < run.hearts ? 'heart' : 'heartE').setScale(3.8));
      this.panel.clear().fillStyle(0x0b0a14, 0.55).fillRoundedRect(8, 8, Math.max(180, 26 + run.maxHearts * 38), 112, 12).lineStyle(2, 0x51497a, 0.6).strokeRoundedRect(8, 8, Math.max(180, 26 + run.maxHearts * 38), 112, 12);
      if (this.lastHearts !== undefined && run.hearts < this.lastHearts) { const h = this.hearts[run.hearts]; if (h) this.tweens.add({ targets: h, scale: { from: 5.5, to: 3.8 }, duration: 250 }); }
      if (this.lastHearts !== undefined && run.hearts > this.lastHearts) { const h = this.hearts[run.hearts - 1]; if (h) this.tweens.add({ targets: h, scale: { from: 5.5, to: 3.8 }, duration: 300, ease: 'Back.Out' }); }
      this.lastHearts = run.hearts;
      if (run.shield) {
        const i = Math.max(0, run.hearts - 1), g = this.shieldG = this.add.graphics({ x: 32 + i * 38, y: 32 });
        g.lineStyle(3, 0x7fd6ff, 1).strokeCircle(0, 0, 19).lineStyle(6, 0x7fd6ff, 0.25).strokeCircle(0, 0, 21);
        this.tweens.add({ targets: g, alpha: { from: 1, to: 0.55 }, duration: 700, yoyo: true, repeat: -1 });
      }
    }
    if (this.lastCoins !== Save.data.coins) { if (this.lastCoins !== undefined) this.tweens.add({ targets: this.coinT, scale: { from: 1.25, to: 1 }, duration: 120 }); this.lastCoins = Save.data.coins; }
    this.coinT.setText(Save.data.coins + '');
    if (this.lastSouls !== Save.data.souls) { if (this.lastSouls !== undefined) this.tweens.add({ targets: this.soulT, scale: { from: 1.5, to: 1 }, duration: 250 }); this.lastSouls = Save.data.souls; this.soulT.setText((Save.data.souls || 0) + ''); }
    this.floorT.setText(themeOf(run.floor).short + ' · étage ' + run.floor);
    const key = run.floor + ':' + run.room + ':' + Object.keys(run.rooms).length;
    if (key !== this.key) { this.key = key; drawMap(this.mapG, run, this.W - 92, 64, 18, 12, 6, 76, 50); }
    const cb = this.registry.get('combo') || 0;
    if (cb !== this.lastCombo) {
      this.lastCombo = cb;
      if (cb >= 3) { this.comboT.setText('x' + cb).setColor(cb >= 20 ? '#ff5a6e' : cb >= 10 ? '#ff9a3a' : '#ffd76a'); this.comboS.setText('combo'); this.tweens.add({ targets: this.comboT, scale: { from: 1.35, to: 1 }, duration: 140 }); }
      else { this.comboT.setText(''); this.comboS.setText(''); }
    }
    const ik = (run.potions || 0) + '/' + (run.bombs || 0);
    if (ik !== this.itemKey) {
      this.itemKey = ik; (this.itemObjs || []).forEach(o => o.destroy()); this.itemObjs = [];
      let x = 26; const touch = document.body.classList.contains('touch');
      [['potion', run.potions, 'F'], ['bomb', run.bombs, 'R']].forEach(([key, n, k]) => { if (!n) return; this.itemObjs.push(this.add.image(x, 172, key).setScale(key === 'bomb' ? 2.6 : 2.2)); this.itemObjs.push(this.add.text(x + 14, 172, 'x' + n + (touch ? '' : ' (' + k + ')'), { fontFamily: FONT, fontSize: '14px', color: '#efeaff', stroke: '#0b0a14', strokeThickness: 3 }).setOrigin(0, 0.5)); x += touch ? 64 : 96; });
    }
    const uk = run.ups.join(',');
    if (uk !== this.upKey) {
      this.upKey = uk; this.upIcons.forEach(o => o.destroy()); this.upIcons = [];
      const uniq = [...new Set(run.ups)];
      uniq.slice(0, 12).forEach((k, i) => { const n = run.ups.filter(u => u === k).length; const x = 26 + i * 30; this.upIcons.push(this.add.image(x, 140, 'ic_' + k).setScale(1.6)); if (n > 1) this.upIcons.push(this.add.text(x + 10, 148, 'x' + n, { fontFamily: FONT, fontSize: '11px', color: '#efeaff', stroke: '#0b0a14', strokeThickness: 3 }).setOrigin(0.5)); });
    }
    const b = this.registry.get('boss');
    this.bossG.clear(); this.bossT.setText('');
    if (b) {
      const bx = this.W / 2 - 250;
      this.bossG.fillStyle(0x0b0a14, 0.85).fillRect(bx, 484, 500, 18);
      this.bossG.fillStyle(0x5a1020).fillRect(bx + 4, 488, 492, 10);
      this.bossG.fillStyle(0xff3b3b).fillRect(bx + 4, 488, 492 * Math.max(0, b.hp / b.max), 10);
      this.bossT.setText(b.name);
    }
  }
}

// ---------- Dialogues (cadre orné, texte qui s'écrit lettre par lettre) ----------
class TalkScene extends Phaser.Scene {
  constructor() { super('Talk'); }
  create() {
    this.box = null; this.card = null; uiCam(this);
    const on = (n, f) => { this.game.events.on(n, f); this.events.once('shutdown', () => this.game.events.off(n, f)); };
    on('say', d => this.say(d));
    on('hush', () => this.hush());
    on('card', d => this.showCard(d));
    on('uncard', () => this.hideCard());
    this.achQ = []; this.achBusy = false;
    on('ach', a => { this.achQ.push(a); if (!this.achBusy) this.nextAch(); });
    this.scale.on('resize', () => { this.hush(true); this.hideCard(); });
  }
  // bandeau « Haut fait débloqué »
  nextAch() {
    const a = this.achQ.shift(); if (!a) { this.achBusy = false; return; }
    this.achBusy = true; this.scene.bringToTop();
    const W = LW(this), w = 380, h = 58, c = this.add.container(W / 2, -40).setDepth(100);
    const g = this.add.graphics();
    g.fillStyle(0x0b0a14, 0.94).fillRoundedRect(-w / 2, 0, w, h, 6).lineStyle(2, 0xe8d8a8, 0.9).strokeRoundedRect(-w / 2, 0, w, h, 6);
    g.lineStyle(1, 0x6ff7d0, 0.5).strokeRoundedRect(-w / 2 + 4, 4, w - 8, h - 8, 4);
    const ic = this.add.image(-w / 2 + 30, h / 2, 'soul').setScale(2.2).setBlendMode('ADD');
    const t1 = this.add.text(-w / 2 + 58, 9, 'Haut fait : ' + a.n, { fontFamily: TFONT, fontSize: '16px', fontStyle: '700', color: '#e8d8a8' });
    const t2 = this.add.text(-w / 2 + 58, 33, a.d + ' · +' + a.r + ' âme' + (a.r > 1 ? 's' : ''), { fontFamily: FONT, fontSize: '12px', color: '#9ff7e0' });
    c.add([g, ic, t1, t2]);
    Snd.sfx('upgrade');
    this.tweens.add({ targets: ic, scale: { from: 3.2, to: 2.2 }, duration: 500, ease: 'Back.Out' });
    this.tweens.add({ targets: c, y: 14, duration: 350, ease: 'Back.Out', hold: 2600, yoyo: true, onComplete: () => { c.destroy(); this.nextAch(); } });
  }
  ornament(g, cx, y, w, col, a) {
    const seg = 40;
    for (let i = 0; i < seg; i++) { const t = i / (seg - 1), al = a * Math.sin(t * Math.PI); g.fillStyle(col, al).fillRect(cx - w / 2 + (w / seg) * i, y, w / seg + 1, 1.5); }
    g.fillStyle(col, a).fillPoints([{ x: cx, y: y - 5 }, { x: cx + 6, y: y + 0.75 }, { x: cx, y: y + 6.5 }, { x: cx - 6, y: y + 0.75 }], true);
    g.fillStyle(0x0b0a14, 1).fillPoints([{ x: cx, y: y - 2 }, { x: cx + 3, y: y + 0.75 }, { x: cx, y: y + 3.5 }, { x: cx - 3, y: y + 0.75 }], true);
    g.fillStyle(col, a * 0.8).fillCircle(cx - 16, y + 0.75, 1.5).fillCircle(cx + 16, y + 0.75, 1.5);
  }
  say({ name, text, dur }) {
    this.scene.bringToTop();
    this.hush(true);
    const W = LW(this), cx = W / 2, w = Math.min(680, W - 80), y = 86;
    const c = this.box = this.add.container(0, 0).setAlpha(0);
    const body = this.add.text(cx, 0, text, { fontFamily: FONT, fontSize: '17px', color: '#efeaff', align: 'center', wordWrap: { width: w - 70 }, lineSpacing: 3 }).setOrigin(0.5, 0);
    const bh = body.height, top = name ? 40 : 18, h = top + bh + 18;
    const bg = this.add.graphics();
    for (let i = 0; i < 14; i++) bg.fillStyle(0x07060f, 0.06).fillRect(cx - w / 2 - 28 + i * 2, y - 6 + i * 0.4, w + 56 - i * 4, h + 12 - i * 0.8);
    bg.fillStyle(0x07060f, 0.6).fillRect(cx - w / 2, y, w, h);
    this.ornament(bg, cx, y, w, 0xe8e2ff, 0.85); this.ornament(bg, cx, y + h, w, 0xe8e2ff, 0.85);
    c.add(bg);
    if (name) c.add(this.add.text(cx, y + 22, name, { fontFamily: TFONT, fontSize: '17px', fontStyle: '700', color: '#e8d8a8' }).setOrigin(0.5));
    body.setY(y + top); body.setText(''); c.add(body);
    let i = 0;
    this.tweens.add({ targets: c, alpha: 1, duration: 220 });
    this.typer = this.time.addEvent({ delay: 24, repeat: text.length - 1, callback: () => { i++; body.setText(text.slice(0, i)); if (i % 4 === 1 && text[i - 1] !== ' ') Snd.sfx('talk'); } });
    this.hideT = this.time.delayedCall(dur || (2000 + text.length * 55), () => this.hush());
  }
  hush(now) {
    if (this.typer) this.typer.remove(); if (this.hideT) this.hideT.remove();
    const c = this.box; this.box = null; if (!c) return;
    if (now) c.destroy(); else this.tweens.add({ targets: c, alpha: 0, duration: 300, onComplete: () => c.destroy() });
  }
  showCard({ id, price, afford, have }) {
    this.scene.bringToTop();
    const key = id + ':' + price + ':' + afford + ':' + have; const cons = CONS[id];
    if (this.card && this.cardKey === key) return;
    this.hideCard(true); this.cardKey = key;
    const W = LW(this), cx = W / 2, y = 196, w = 440;
    const u = cons || UPG[id];
    const c = this.card = this.add.container(0, 0).setAlpha(0);
    const g = this.add.graphics();
    g.fillStyle(0x07060f, 0.78).fillRect(cx - w / 2, y, w, 84);
    this.ornament(g, cx, y, w, u.c, 0.9); this.ornament(g, cx, y + 84, w, u.c, 0.9);
    c.add(g);
    c.add(this.add.image(cx - w / 2 + 44, y + 42, 'glow').setTint(u.c).setAlpha(0.35).setScale(1.1).setBlendMode('ADD'));
    c.add(this.add.image(cx - w / 2 + 44, y + 42, cons ? cons.icon : 'ic_' + id).setScale(cons ? 4 : 3));
    c.add(this.add.text(cx - w / 2 + 86, y + 22, u.n, { fontFamily: TFONT, fontSize: '18px', fontStyle: '700', color: '#' + u.c.toString(16).padStart(6, '0') }).setOrigin(0, 0.5));
    c.add(this.add.text(cx - w / 2 + 86, y + 46, u.d, { fontFamily: FONT, fontSize: '14px', color: '#efeaff', wordWrap: { width: w - 110 } }).setOrigin(0, 0.5));
    if (price !== undefined) c.add(this.add.text(cx - w / 2 + 86, y + 68, price + ' pièces' + (afford ? '' : ' · pas assez') + (cons ? ' · tu en as ' + have + '/' + cons.max + ' · 1 seul achat par étage' : ''), { fontFamily: FONT, fontSize: '14px', color: afford ? '#ffd76a' : '#ff8a8a' }).setOrigin(0, 0.5));
    this.tweens.add({ targets: c, alpha: 1, duration: 160 });
  }
  hideCard(now) {
    const c = this.card; this.card = null; this.cardKey = null; if (!c) return;
    if (now) c.destroy(); else this.tweens.add({ targets: c, alpha: 0, duration: 150, onComplete: () => c.destroy() });
  }
}

// ---------- Autel des âmes : débloquer des pouvoirs pour la roulette ----------
class SoulScene extends Phaser.Scene {
  constructor() { super('Souls'); }
  create() {
    this.ctl = new Ctl(this); this.ctl.prime(); this.game.events.emit('hush'); document.body.classList.add('nopause');
    centerWide(this); this.add.rectangle(480, 270, 3000, 540, 0x07060f, 0.9);
    this.add.text(480, 44, 'Autel des âmes', { fontFamily: TFONT, fontSize: '30px', fontStyle: '700', color: '#e8d8a8' }).setOrigin(0.5).setShadow(0, 0, '#3ee0b0', 10, true, true);
    const g = this.add.graphics(); TalkScene.prototype.ornament.call(this, g, 480, 70, 520, 0x9ff7e0, 0.8);
    this.soulT = this.add.text(480, 92, '', { fontFamily: FONT, fontSize: '17px', color: '#9ff7e0' }).setOrigin(0.5);
    this.add.text(480, 116, 'Les pouvoirs réveillés peuvent sortir de la roulette et chez le marchand.', { fontFamily: FONT, fontSize: '13px', color: '#8f86b8' }).setOrigin(0.5);
    this.ids = Object.keys(UPG).filter(k => UPG[k].s).sort((a, b) => UPG[a].s - UPG[b].s);
    this.list = this.add.container(0, 0);
    const mk = this.make.graphics({ add: false }); mk.fillStyle(0xffffff).fillRect(0, 132, 3000, 340); this.list.setMask(mk.createGeometryMask());
    this.rows = this.ids.map((id, i) => {
      const y = 152 + i * 40, u = UPG[id];
      const bg = this.add.rectangle(480, y, 640, 36, 0x16121f, 0.9).setStrokeStyle(1, 0x51497a).setInteractive({ useHandCursor: true });
      const ic = this.add.image(190, y, 'ic_' + id).setScale(2);
      const n = this.add.text(214, y - 8, u.n, { fontFamily: TFONT, fontSize: '15px', fontStyle: '700', color: '#efeaff' }).setOrigin(0, 0.5);
      const d = this.add.text(214, y + 9, u.d, { fontFamily: FONT, fontSize: '11px', color: '#b9b0e0' }).setOrigin(0, 0.5);
      const c = this.add.text(790, y, '', { fontFamily: FONT, fontSize: '15px', color: '#9ff7e0' }).setOrigin(1, 0.5);
      bg.on('pointerup', (pt) => { if (this.dragged) return; if (pt.worldY < 132 || pt.worldY > 472) return; if (this.sel === i) this.buy(); else { this.sel = i; this.refresh(); } });
      this.list.add([bg, ic, n, d, c]);
      return { bg, ic, n, d, c, id };
    });
    // défilement : glisser au doigt, molette, ou flèches
    this.scroll = 0; this.maxScroll = Math.max(0, this.ids.length * 40 - 320);
    this.input.on('pointerdown', (pt) => { this.dragY = pt.y; this.drag0 = this.scroll; this.dragged = false; });
    this.input.on('pointermove', (pt) => { if (!pt.isDown || this.dragY === undefined) return; const dy = (pt.y - this.dragY) / RES; if (Math.abs(dy) > 6) this.dragged = true; if (this.dragged) this.setScroll(this.drag0 - dy); });
    this.input.on('wheel', (pt, o, dx, dy) => this.setScroll(this.scroll + dy * 0.5));
    this.add.text(822, 140, '▲', { fontFamily: FONT, fontSize: '14px', color: '#6a6290' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.setScroll(this.scroll - 120));
    this.add.text(822, 464, '▼', { fontFamily: FONT, fontSize: '14px', color: '#6a6290' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.setScroll(this.scroll + 120));
    this.back = this.add.text(480, 494, 'Retour', { fontFamily: FONT, fontSize: '18px', color: '#cfc8f0', padding: { x: 14, y: 4 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.back.on('pointerdown', () => this.close());
    this.msg = this.add.text(480, 522, '', { fontFamily: FONT, fontSize: '14px', color: '#ffd76a' }).setOrigin(0.5);
    this.sel = 0; this.refresh();
  }
  refresh() {
    const d = Save.data;
    this.soulT.setText(d.souls + ' âme' + (d.souls > 1 ? 's' : '') + ' · les âmes ne se perdent jamais');
    this.rows.forEach((r, i) => {
      const u = UPG[r.id], has = d.unlocked.includes(r.id), on = i === this.sel;
      r.bg.setStrokeStyle(on ? 2 : 1, on ? 0x6ff7d0 : 0x51497a).setFillStyle(on ? 0x221a38 : 0x16121f, 0.9);
      r.ic.setAlpha(has ? 1 : 0.55); r.n.setColor(has ? '#9ff7e0' : '#efeaff');
      r.c.setText(has ? 'Réveillé' : u.s + ' âme' + (u.s > 1 ? 's' : '')).setColor(has ? '#6ff7d0' : d.souls >= u.s ? '#9ff7e0' : '#8a6a8a');
    });
    if (this.sel < this.rows.length) { const y = this.sel * 40; if (y - this.scroll > 280) this.setScroll(y - 280); else if (y - this.scroll < 0) this.setScroll(y); }
    this.back.setColor(this.sel === this.rows.length ? '#6ff7d0' : '#cfc8f0').setText(this.sel === this.rows.length ? '› Retour ‹' : 'Retour');
  }
  buy() {
    const d = Save.data, r = this.rows[this.sel]; if (!r) return this.close();
    const u = UPG[r.id];
    if (d.unlocked.includes(r.id)) { Snd.sfx('deny'); this.msg.setText('Ce pouvoir est déjà réveillé.'); return; }
    if (d.souls < u.s) { Snd.sfx('deny'); this.msg.setText('Il te faut ' + u.s + ' âmes. Bats les gardiens des étages.'); return; }
    d.souls -= u.s; d.unlocked.push(r.id); Save.save(); Snd.sfx('upgrade'); this.cameras.main.flash(250, 111, 247, 208);
    this.msg.setText(u.n + ' est réveillé ! Il peut maintenant sortir de la roulette.');
    this.tweens.add({ targets: r.ic, scale: { from: 3.2, to: 2 }, duration: 300 });
    this.refresh();
  }
  setScroll(v) { this.scroll = Phaser.Math.Clamp(v, 0, this.maxScroll); this.list.y = -this.scroll; }
  close() { document.body.classList.remove('nopause'); this.scene.stop(); this.scene.resume('Hub'); }
  update() {
    this.ctl.update(); const n = this.rows.length + 1;
    if (this.ctl.pressed('back') || this.ctl.pressed('roll')) return this.close();
    if (this.ctl.pressed('up')) { this.sel = (this.sel + n - 1) % n; Snd.sfx('select'); this.refresh(); }
    if (this.ctl.pressed('down')) { this.sel = (this.sel + 1) % n; Snd.sfx('select'); this.refresh(); }
    if (this.ctl.pressed('confirm') || this.ctl.pressed('act')) { if (this.sel === this.rows.length) this.close(); else this.buy(); }
  }
}

// Roulette des pouvoirs
const IS_TOUCH = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
class RouletteScene extends Phaser.Scene {
  constructor() { super('Roulette'); }
  create(data) {
    this.data0 = data; centerWide(this); document.body.classList.add('nopause'); this.game.events.emit('hush'); this.game.events.emit('uncard');
    const W = LW(this), CW = 150, N = 28, X = 480;
    this.add.rectangle(480, 270, 3000, 540, 0x07060f, 0.9);
    this.add.text(X, 70, 'Coffre des compétences', { fontFamily: TFONT, fontSize: '28px', fontStyle: '700', color: '#e8d8a8', stroke: '#0b0a14', strokeThickness: 5 }).setOrigin(0.5).setShadow(0, 0, '#ffd76a', 10, true, true);
    const pool = Object.keys(UPG).filter(isUnlocked), R = Math.random;
    const ids = []; for (let i = 0; i < N + 3; i++) ids.push(pool[Math.floor(R() * pool.length)]);
    ids[N] = data.final;
    for (let i = 1; i < ids.length; i++) if (ids[i] === ids[i - 1] || (i === N + 1 && ids[i] === data.final) || (i === N - 1 && ids[i] === data.final)) ids[i] = pool[(pool.indexOf(ids[i]) + 1 + (i % 3)) % pool.length];
    ids[N] = data.final; if (ids[N - 1] === data.final) ids[N - 1] = pool[(pool.indexOf(data.final) + 2) % pool.length]; if (ids[N + 1] === data.final) ids[N + 1] = pool[(pool.indexOf(data.final) + 3) % pool.length];
    this.strip = this.add.container(X, 200);
    ids.forEach((id, i) => {
      const u = UPG[id], c = this.add.container(i * CW, 0);
      c.add(this.add.rectangle(0, 0, CW - 12, 170, 0x16121f, 1).setStrokeStyle(3, u.c, 0.8));
      c.add(this.add.image(0, -26, 'glow').setTint(u.c).setAlpha(0.35).setScale(1.3).setBlendMode('ADD')); c.add(this.add.image(0, -26, 'ic_' + id).setScale(4.5));
      c.add(this.add.text(0, 50, u.n, { fontFamily: FONT, fontSize: '16px', color: '#efeaff', align: 'center', wordWrap: { width: CW - 22 } }).setOrigin(0.5));
      this.strip.add(c);
    });
    const mask = this.make.graphics({ add: false }).fillRect(X - 380, 100, 760, 200);
    this.strip.setMask(mask.createGeometryMask());
    const frame = this.add.graphics();
    frame.lineStyle(4, 0xffd76a, 1).strokeRoundedRect(X - CW / 2 + 2, 108, CW - 4, 184, 10);
    frame.fillStyle(0xffd76a).fillTriangle(X - 12, 96, X + 12, 96, X, 112).fillTriangle(X - 12, 304, X + 12, 304, X, 288);
    const edge = this.add.graphics();
    for (let i = 0; i < 12; i++) { edge.fillStyle(0x07060f, 1 - i / 12).fillRect(X - 380 + i * 8, 100, 8, 200).fillRect(X + 372 - i * 8, 100, 8, 200); }
    this.nameT = this.add.text(X, 326, '', { fontFamily: TFONT, fontSize: '26px', fontStyle: '700', color: '#efeaff', stroke: '#0b0a14', strokeThickness: 5 }).setOrigin(0.5);
    this.orn = this.add.graphics();
    this.descT = this.add.text(X, 362, '', { fontFamily: FONT, fontSize: '17px', color: '#efeaff', align: 'center', wordWrap: { width: 560 } }).setOrigin(0.5, 0);
    this.hint = this.add.text(X, 408, '', { fontFamily: FONT, fontSize: '14px', color: '#8178b0' }).setOrigin(0.5);
    const target = -(N * CW) + (R() - 0.5) * (CW * 0.6);
    const st = { v: 0 }; let last = 0;
    this.tweens.add({
      targets: st, v: target, duration: 3200, ease: 'Cubic.Out',
      onUpdate: () => { this.strip.x = X + st.v; const k = Math.floor((-st.v + CW / 2) / CW); if (k !== last) { last = k; Snd.sfx('tick'); } },
      onComplete: () => this.tweens.add({ targets: this.strip, x: X - N * CW, duration: 250, ease: 'Back.Out', onComplete: () => this.land(ids[N]) })
    });
    this.done = false; this.ready = false;
  }
  land(id) {
    const u = UPG[id], card = this.strip.list[28];
    Snd.sfx('upgrade'); this.cameras.main.flash(250, 111, 247, 208);
    this.tweens.add({ targets: card, scale: 1.12, duration: 300, yoyo: true, repeat: 1 });
    const col = '#' + u.c.toString(16).padStart(6, '0');
    this.nameT.setText(u.n).setColor(col).setShadow(0, 0, col, 14, true, true);
    this.descT.setText(u.d);
    TalkScene.prototype.ornament.call(this, this.orn, 480, 348, 420, u.c, 0.9);
    this.add.particles(480, 200, 'px', { speed: { min: 80, max: 260 }, lifespan: 700, scale: { start: 3, end: 0 }, blendMode: 'ADD', tint: u.c, emitting: false }).explode(30);
    this.time.delayedCall(700, () => { this.ready = true; this.hint.setText(IS_TOUCH ? 'Touche l\'écran pour continuer' : 'Appuie sur une touche'); });
    this.time.delayedCall(3800, () => this.finish());
    const go = () => { if (this.ready) this.finish(); };
    this.input.on('pointerdown', go); this.input.keyboard.on('keydown', go);
    this.padGo = go;
  }
  update() {
    if (!this.ready || this.done) return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) if (p && p.buttons.some(b => b.pressed)) { if (this.padWas === false) this.finish(); this.padWas = true; return; }
    this.padWas = false;
    if (Touch.attack || Touch.jump || Touch.roll || Touch.act) this.finish();
  }
  finish() {
    if (this.done) return; this.done = true;
    const back = this.data0.back; document.body.classList.remove('nopause');
    this.scene.stop(); this.scene.resume(back);
  }
}

// Carte : se révèle salle par salle
// Carte de l'étage : toutes les salles connues restent visibles (la carte se resserre pour tout montrer)
function drawMap(g, run, cx, cy, cw, ch, gap, halfW, halfH) {
  g.clear();
  const fl = genFloor(run.seed, run.floor), cur = fl.rooms[run.room];
  g.fillStyle(0x0b0a14, 0.75).fillRect(cx - halfW, cy - halfH, halfW * 2, halfH * 2);
  g.lineStyle(2, 0x51497a, 0.9).strokeRect(cx - halfW, cy - halfH, halfW * 2, halfH * 2);
  const seen = r => run.rooms[r.id] && run.rooms[r.id].v;
  const revealed = r => !r.hidden || !!run.rooms[r.id];
  const known = new Set([cur.id]);
  fl.rooms.forEach(r => { if (seen(r) || r.id === cur.id) { known.add(r.id); Object.values(r.ex).forEach(n => { if (revealed(fl.rooms[n])) known.add(n); }); } });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  known.forEach(id => { const r = fl.rooms[id]; x0 = Math.min(x0, r.gx); x1 = Math.max(x1, r.gx); y0 = Math.min(y0, r.gy); y1 = Math.max(y1, r.gy); });
  const pad = 6, k = Math.min(1, (halfW * 2 - pad * 2) / ((x1 - x0) * (cw + gap) + cw), (halfH * 2 - pad * 2) / ((y1 - y0) * (ch + gap) + ch));
  cw *= k; ch *= k; gap *= k;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const pos = r => [cx + (r.gx - mx) * (cw + gap), cy + (r.gy - my) * (ch + gap)];
  const lw = Math.max(1, 2 * k);
  fl.rooms.forEach(r => {
    if (!seen(r) && r.id !== cur.id) return;
    const [x, y] = pos(r);
    for (const d in r.ex) { const n = fl.rooms[r.ex[d]]; if (!revealed(n) || !known.has(n.id)) continue; const [nx, ny] = pos(n); g.lineStyle(lw, 0x51497a).lineBetween(x, y, nx, ny); }
  });
  const u = Math.min(cw, ch);
  fl.rooms.forEach(r => {
    if (!known.has(r.id)) return;
    const [x, y] = pos(r);
    if (seen(r) || r.id === cur.id) {
      g.fillStyle(r.id === cur.id ? 0x6ff7d0 : 0x3a3358).fillRect(x - cw / 2, y - ch / 2, cw, ch);
      g.lineStyle(1, 0x8178b0).strokeRect(x - cw / 2, y - ch / 2, cw, ch);
      if (r.type === 'safe') g.fillStyle(0xffb347).fillCircle(x, y, u / 4);
      if (r.type === 'boss') g.fillStyle(0xff3b3b).fillCircle(x, y, u / 3);
      if (r.type === 'fusion') { const s = u / 3; g.fillStyle(0xb05cff).fillPoints([{ x, y: y - s }, { x: x + s * 0.8, y }, { x, y: y + s }, { x: x - s * 0.8, y }], true); }
      if (r.type === 'chest' || (r.type === 'secret' && r.skill)) g.fillStyle(0xffd76a).fillRect(x - u / 6, y - u / 6, u / 3, u / 3);
      if (r.type === 'secret') g.lineStyle(1, 0xc98fff).strokeRect(x - cw / 2, y - ch / 2, cw, ch);
      if (r.type === 'sanctum') { g.lineStyle(1, 0xfff0b0).strokeRect(x - cw / 2, y - ch / 2, cw, ch); g.fillStyle(0xfff0b0).fillCircle(x, y, u / 4); }
      // le marchand : une petite bourse dorée
      if (r.type === 'start') { const s = u / 3.2; g.fillStyle(0x0b0a14).fillCircle(x, y + s * 0.25, s * 1.15); g.fillStyle(0xd4a640).fillCircle(x, y + s * 0.25, s); g.fillTriangle(x - s * 0.6, y - s * 0.9, x + s * 0.6, y - s * 0.9, x, y - s * 0.3); g.fillStyle(0xffe08a).fillRect(x - s * 0.15, y, s * 0.3, s * 0.5); }
    } else { g.fillStyle(0x16121f).fillRect(x - cw / 2, y - ch / 2, cw, ch); g.lineStyle(1, 0x51497a, 0.8).strokeRect(x - cw / 2, y - ch / 2, cw, ch); }
  });
}

class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }
  init(data) { this.hub = data && data.hub; this.back = data && data.back; }
  create() {
    this.ctl = new Ctl(this); this.ctl.prime();
    centerWide(this); this.add.rectangle(480, 270, 3000, 540, 0x07060f, 0.85);
    if (!document.body.classList.contains('touch')) this.add.text(480, 40, 'Pause', { fontFamily: FONT, fontSize: '32px', color: '#efeaff' }).setOrigin(0.5);
    const run = Save.data.run;
    if (run && !this.hub) {
      const g = this.add.graphics(); drawMap(g, run, 330, 230, 34, 22, 10, 270, 150);
      this.add.text(640, 80, 'Arme : ' + WEAPONS[run.weapon].n, { fontFamily: FONT, fontSize: '16px', color: '#cfc8f0' });
      const ups = run.ups;
      if (!ups.length) this.add.text(640, 112, 'Aucun pouvoir pour l\'instant.\nOuvre des coffres !', { fontFamily: FONT, fontSize: '15px', color: '#8f86b8' });
      if (ups.length > 10) { ups.forEach((k, i) => this.add.image(656 + (i % 7) * 30, 126 + Math.floor(i / 7) * 30, 'ic_' + k).setScale(1.6)); this.add.text(640, 104 + Math.ceil(ups.length / 7) * 30 + 22, ups.length + ' pouvoirs', { fontFamily: FONT, fontSize: '13px', color: '#8f86b8' }); }
      else ups.forEach((k, i) => { const y = 120 + i * 26; this.add.image(652, y, 'ic_' + k).setScale(1.4); this.add.text(670, y, UPG[k].n, { fontFamily: FONT, fontSize: '14px', color: '#efeaff' }).setOrigin(0, 0.5); });
      this.add.text(330, 400, themeOf(run.floor).name + ' · étage ' + run.floor + '   ■ toi  ● repos  ● boss', { fontFamily: FONT, fontSize: '14px', color: '#8f86b8' }).setOrigin(0.5);
    }
    this.events.on('resume', () => { this.ctl.prime(); this.menu.refresh(); });
    this.menu = new Menu(this, 480, 400, [
      { label: 'Reprendre', act: () => this.close() },
      { label: () => 'Son : ' + (Snd.on ? 'oui' : 'non'), act: () => { Snd.setOn(!Snd.on); Save.data.sound = Snd.on; Save.save(); } },
      { label: 'Collection', act: () => { this.scene.pause(); this.scene.launch('Collection', { back: 'Pause' }); } },
      { label: 'Paramètres', act: () => { this.scene.pause(); this.scene.launch('Settings', { back: 'Pause' }); } },
      { label: () => this.hub ? 'Retour à l\'accueil' : 'Menu d\'accueil (partie gardée)', act: () => this.quit() }
    ], { gap: 27, size: 19, res: 1 });
  }
  close() { Snd.sfx('close'); this.scene.stop(); this.scene.resume(this.back || (this.hub ? 'Hub' : 'Game')); }
  quit() {
    if (Save.data.run && Save.data.run.arena) { Save.data.run = Save.data.runStash || null; delete Save.data.runStash; }
    Save.save(); Snd.stop(); document.body.classList.remove('ladder');
    ['Game', 'UI', 'Hub', 'Colisee'].forEach(k => { if (this.scene.isActive(k) || this.scene.isPaused(k)) this.scene.stop(k); });
    this.scene.start('Title');
  }
  update() { this.ctl.update(); if (this.ctl.pressed('back')) return this.close(); this.menu.update(this.ctl); }
}

class DeathScene extends Phaser.Scene {
  constructor() { super('Death'); }
  init(d) { this.info = d; }
  create() {
    document.body.classList.remove('hasBomb', 'hasPot', 'menu');
    const ab = document.getElementById('actb'); if (ab) { ab.textContent = 'Action'; ab.classList.remove('ready'); }
    this.ctl = new Ctl(this); this.ctl.prime();
    const d = Save.data; Meta.check();
    centerWide(this); this.add.rectangle(480, 270, 3000, 540, 0x07060f);
    const t = this.add.text(480, 110, 'Tu es tombé', { fontFamily: TFONT, fontSize: '46px', fontStyle: '700', color: '#ff5a6e', stroke: '#0b0a14', strokeThickness: 5 }).setOrigin(0.5).setAlpha(0);
    this.add.text(480, 164, 'Étage ' + this.info.floor + ', vaincu par ' + this.info.by + '.', { fontFamily: FONT, fontSize: '19px', color: '#cfc8f0' }).setOrigin(0.5);
    const g = this.add.graphics(); TalkScene.prototype.ornament.call(this, g, 480, 190, 460, 0xff8a9a, 0.6);
    // bilan de la partie
    const lr = d.lastRun || {};
    const stats = [['Salles', lr.rooms || 0], ['Ennemis', lr.kills || 0], ['Combo max', 'x' + (lr.combo || 0)], ['Pièces', lr.coins || 0], ['Pouvoirs', lr.ups || 0]];
    stats.forEach(([k, v], i) => {
      const x = 480 + (i - 2) * 150;
      const vt = this.add.text(x, 222, '0', { fontFamily: FONT, fontSize: '26px', color: '#efeaff' }).setOrigin(0.5);
      this.add.text(x, 248, k, { fontFamily: FONT, fontSize: '13px', color: '#8f86b8' }).setOrigin(0.5);
      const num = typeof v === 'number' ? v : parseInt(String(v).slice(1), 10) || 0, pre = typeof v === 'number' ? '' : 'x';
      this.tweens.addCounter({ from: 0, to: num, duration: 700, delay: 300 + i * 120, onUpdate: tw => vt.setText(pre + Math.round(tw.getValue())), onComplete: () => { if (num) Snd.sfx('tick'); } });
    });
    if (lr.record) {
      const rec = this.add.text(480, 284, '✦ Nouveau record : étage ' + this.info.floor + ' ✦', { fontFamily: TFONT, fontSize: '20px', fontStyle: '700', color: '#ffd76a' }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: rec, alpha: 1, scale: { from: 1.4, to: 1 }, duration: 400, delay: 1100, ease: 'Back.Out', onStart: () => Snd.sfx('upgrade') });
    } else this.add.text(480, 284, 'Record : étage ' + d.best + ' · Morts : ' + d.deaths, { fontFamily: FONT, fontSize: '15px', color: '#8f86b8' }).setOrigin(0.5);
    // ce qu'on garde et ce qui attend
    this.add.text(480, 320, (d.lostCoins ? d.lostCoins + ' pièces et tes pouvoirs s\'effacent. ' : 'Tes pouvoirs s\'effacent. ') + 'Tes âmes restent : ' + (d.souls || 0) + '.', { fontFamily: FONT, fontSize: '16px', color: '#9ff7e0' }).setOrigin(0.5);
    const np = Meta.nextPower();
    if (np) {
      const u = UPG[np], miss = u.s - (d.souls || 0);
      this.add.image(480 - 170, 354, 'ic_' + np).setScale(1.6);
      this.add.text(480 - 152, 354, miss <= 0 ? u.n + ' peut être réveillé à l\'autel !' : 'Encore ' + miss + ' âme' + (miss > 1 ? 's' : '') + ' pour réveiller ' + u.n + '.', { fontFamily: FONT, fontSize: '15px', color: miss <= 0 ? '#ffd76a' : '#cfc8f0' }).setOrigin(0, 0.5);
    }
    const na = Meta.next();
    if (na) { const [v, gl] = Meta.progress(na); this.add.text(480, 384, 'Prochain haut fait : ' + na.n + ' — ' + na.d + (gl > 1 ? ' (' + v + '/' + gl + ')' : '') + ' · +' + na.r + ' âme' + (na.r > 1 ? 's' : ''), { fontFamily: FONT, fontSize: '14px', color: '#a49cc8' }).setOrigin(0.5); }
    this.hint = this.add.text(480, 438, 'Appuie pour revenir devant le château', { fontFamily: FONT, fontSize: '18px', color: '#6ff7d0' }).setOrigin(0.5).setAlpha(0);
    this.game.events.emit('hush'); this.game.events.emit('uncard');
    this.time.delayedCall(900, () => Meta.check());
    this.tweens.add({ targets: t, alpha: 1, duration: 800 });
    this.ready = false;
    this.time.delayedCall(1000, () => { this.ready = true; this.tweens.add({ targets: this.hint, alpha: 1, duration: 400, yoyo: true, repeat: -1, hold: 600 }); });
    this.input.on('pointerdown', () => this.next());
  }
  next() { if (!this.ready) return; this.ready = false; this.scene.start('Hub'); }
  update() { this.ctl.update(); if (this.ctl.pressed('confirm') || this.ctl.pressed('attack')) this.next(); }
}

class VictoryScene extends Phaser.Scene {
  constructor() { super('Victory'); }
  create() {
    const ab = document.getElementById('actb'); if (ab) { ab.textContent = 'Action'; ab.classList.remove('ready'); }
    this.ctl = new Ctl(this); this.ctl.prime();
    centerWide(this);
    this.add.image(480, 270, 'titlebg').setScale(Math.max(2, LW(this) / 480)).setAlpha(0.5);
    this.add.rectangle(480, 270, 3000, 540, 0x07060f, 0.55);
    const t = this.add.text(480, 140, 'Le château est conquis', { fontFamily: TFONT, fontSize: '44px', fontStyle: '700', color: '#efeaff', stroke: '#0b0a14', strokeThickness: 5 }).setOrigin(0.5);
    t.setShadow(0, 0, '#3ee0b0', 14, true, true);
    this.add.text(480, 240, 'Le Roi Noir est tombé. Le trône est vide… pour l\'instant.\nRecommence pour réveiller tous les pouvoirs et battre ton record.', { fontFamily: FONT, fontSize: '18px', color: '#cfc8f0', align: 'center', lineSpacing: 6 }).setOrigin(0.5);
    this.add.text(480, 320, 'Âmes : ' + (Save.data.souls || 0) + ' · Victoires : ' + Save.data.wins, { fontFamily: FONT, fontSize: '18px', color: '#ffd76a' }).setOrigin(0.5);
    const h = this.add.text(480, 395, 'Appuie pour revenir devant le château', { fontFamily: FONT, fontSize: '18px', color: '#6ff7d0' }).setOrigin(0.5);
    this.tweens.add({ targets: h, alpha: 0.3, duration: 600, yoyo: true, repeat: -1 });
    Snd.play('hub'); Snd.sfx('upgrade'); this.game.events.emit('hush'); this.game.events.emit('uncard');
    this.time.delayedCall(900, () => Meta.check());
    this.ready = false; this.time.delayedCall(1200, () => this.ready = true);
    this.input.on('pointerdown', () => this.next());
  }
  next() { if (!this.ready) return; this.ready = false; this.scene.start('Hub'); }
  update() { this.ctl.update(); if (this.ctl.pressed('confirm')) this.next(); }
}

// ---------- Lancement ----------
(function () {
  const touch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (touch) document.body.classList.add('touch');
  document.querySelectorAll('#touch [data-k]').forEach(b => {
    const k = b.dataset.k;
    const on = e => { e.preventDefault(); Snd.init(); Touch[k] = 1; TouchTap[k] = 1; b.classList.add('on'); };
    const off = e => { e.preventDefault(); Touch[k] = 0; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  { const mx = document.getElementById('menuX'); if (mx) mx.addEventListener('pointerdown', e => { e.preventDefault(); closeMenus(); }); }
  const unlock = () => Snd.init();
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, unlock, { passive: true }));
  const persist = () => { if (Save.data) Save.save(); };
  window.addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
  const gw = () => Math.round(Phaser.Math.Clamp(540 * window.innerWidth / Math.max(1, window.innerHeight), 720, 1300) / 2) * 2;
  let rt = null;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const g = window.ROQUE, w = gw(); if (!g || w * RES === g.scale.width) return;
      g.scale.setGameSize(w * RES, 540 * RES);
      ['Title', 'Hub', 'Game', 'Death', 'Victory'].forEach(k => { const sc = g.scene.getScene(k); if (sc && sc.sys.isActive()) sc.scene.restart(); });
      const ui = g.scene.getScene('UI'); if (ui && ui.sys.isActive()) ui.scene.restart();
    }, 250);
  });
  window.ROQUE = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', width: gw() * RES, height: 540 * RES, backgroundColor: '#07060f',
    pixelArt: true, roundPixels: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { gravity: { y: 900 }, tileBias: 20, debug: false } },
    input: { gamepad: true, activePointers: 3 },
    audio: { noAudio: true },
    scene: [BootScene, TitleScene, HubScene, GameScene, UIScene, PauseScene, DeathScene, VictoryScene, RouletteScene, TalkScene, SoulScene, AchScene, IntroScene, FusionScene, EndScene, SettingsScene, CollectionScene, ColiseeScene, ArmoryScene, ArenaScene]
  });
})();
