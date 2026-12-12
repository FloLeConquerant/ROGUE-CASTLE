// Roque Castel — le château : salles, ennemis, coffres, boss
'use strict';
const MAX_FLOOR = 10; // prototype : les Cachots, étages 1 à 10

// lueur des yeux dans le noir (décalage depuis le centre du sprite, sprite tourné vers la droite)
const EYE = { rat: [7, -1], skel: [1, -7], fou: [2, -5], garg: [3, -3], bat: [0, -3] };
class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }
  create() {
    // la scène est réutilisée d'une salle à l'autre : on oublie tout ce qui appartenait à la salle précédente
    // (sinon le marchand, l'escalier ou les PNJ restaient « actifs » à leur ancienne place)
    document.body.classList.remove('ladder');
    Object.assign(this, { doorX: null, gate: null, ladShown: false, shop: null, merchantX: null, stairs: null, potionPick: null, npcs: null, minions: null, cardOn: false, barsImgs: [], stopping: false, ladders: [], movers: [], orbs: null, gold: false, boss: null, locked: false, combo: 0, comboT: 0, mage: null, sign: null, jumpBoomT: 0 });
    this.ctl = new Ctl(this, { mouse: true }); this.ctl.prime(); this.curAct = null;
    const run = this.run = Save.data.run;
    this.fl = genFloor(run.seed, run.floor);
    this.room = this.fl.rooms[run.room];
    const rs = this.rs = run.rooms[run.room] || (run.rooms[run.room] = { k: [], c: [] });
    if (!rs.v) Meta.add('rooms') ; rs.v = 1;
    const info = this.info = buildRoom(this.fl, this.room);
    const W = this.W = info.w * TS, H = this.H = RH * TS;
    this.dead = false; this.leaving = false; this.arenaOut = false; this.boss = null;
    this.registry.set('boss', null); this.registry.set('combo', 0); this.combo = 0; this.comboT = 0;
    const cam = this.cameras.main;
    // caméra fixe : toute la salle tient à l'écran
    const cw = this.scale.width, ch = this.scale.height, Z = Math.min(ch / H, cw / W);
    // tremblements adoucis (surtout pendant les boss) pour que le combat reste lisible
    if (!cam._softShake) { const sh = cam.shake.bind(cam); cam._softShake = true; cam.shake = (d, it = 0.005, ...r) => { const b = !!this.boss; return sh(d * (b ? 0.6 : 0.85), Math.min(b ? 0.004 : 0.008, it * (b ? 0.35 : 0.7)), ...r); }; }
    cam.setZoom(Z).setBackgroundColor('#07060f').setRoundPixels(true).centerOn(W / 2, H / 2);
    const vw = cw / Z, vh = ch / Z;
    const gold = this.gold = !!info.golden, TH = this.TH = themeOf(run.floor), tid = themeIdOf(run.floor);
    this.bg = this.add.tileSprite(W / 2 - vw / 2 - 2, H / 2 - vh / 2 - 2, vw + 4, vh + 4, gold ? 'bgGold' : 'bgwall_' + tid).setOrigin(0).setDepth(0).setTint(gold ? TH.gold.bg : TH.bgTint);
    // grandes arches et lueur de fond pour donner de la profondeur
    for (let x = -24 + (this.room.id % 3) * 16; x < W; x += 112) { const a = this.add.image(x, FLY + 2, 'arch').setOrigin(0, 1).setDepth(1).setAlpha(0.95); a.setTint(gold ? TH.gold.arch : TH.arch); }
    if (gold) this.makeGoldenRoom();
    if (info.carpet && !gold) this.add.tileSprite(W / 2, FLY - 1, W * 0.6, 4, 'carpet').setOrigin(0.5, 0).setDepth(11).setTint(0xb080c0);
    this.fogA = this.add.tileSprite(0, FLY - 56, W, 80, 'fog').setOrigin(0).setDepth(26).setAlpha(0.6).setBlendMode('ADD');
    this.fogB = this.add.tileSprite(0, 10, W, 80, 'fog').setOrigin(0).setDepth(26).setAlpha(0.3).setBlendMode('ADD');
    if (vw > W + 2) { const sh = this.add.graphics().setDepth(27); sh.fillStyle(0x07060f, 0.7).fillRect(W / 2 - vw / 2 - 2, 0, (vw - W) / 2 + 2, H).fillRect(W, 0, (vw - W) / 2 + 2, H); }
    info.decor.forEach(d => {
      if (d.k === 'window') { const k = d.key || 'window'; this.add.image(d.x, d.y, k).setDepth(2).setAlpha(0.9); this.add.image(d.x, d.y + 6, 'glow').setTint(k === 'window' ? 0x3ee0b0 : k === 'stained' ? 0xff7a5a : 0x7f8aff).setAlpha(0.2).setScale(1.7).setBlendMode('ADD').setDepth(3); if (k !== 'window') this.add.image(d.x, FLY - 4, 'glow').setTint(k === 'stained' ? 0xff6a8a : 0x8a9aff).setAlpha(0.12).setScale(1.4, 0.4).setBlendMode('ADD').setDepth(3); }
      else if (d.k === 'chain') this.add.image(d.x, d.y, 'chain').setOrigin(0.5, 0).setDisplaySize(4, d.len).setDepth(3).setAlpha(0.8);
      else if (d.k === 'skull') this.add.image(d.x, d.y, 'skull').setDepth(11);
      else this.addDecor(d);
    });
    this.ambientFx(info, TH, gold);
    const bossWait = this.room.type === 'boss' && !rs.h;
    info.torches.forEach(t => {
      if (bossWait) return; // dans l'antre du boss, ce sont ses braseros qui s'allument à ton arrivée
      this.add.image(t.x, t.y, 'torch').setDepth(4);
      const fl = this.add.image(t.x - 0.5, t.y - 4, 'flame').setDepth(5); if (TH.torch !== 0xff9a3a) fl.setTint(TH.torch);
      const gl = this.add.image(t.x, t.y - 4, 'glow').setTint(TH.torch).setAlpha(0.45).setScale(1.7).setBlendMode('ADD').setDepth(25);
      this.tweens.add({ targets: fl, scaleX: { from: 0.85, to: 1.15 }, scaleY: { from: 0.9, to: 1.2 }, duration: 110 + Math.random() * 120, yoyo: true, repeat: -1 });
      this.tweens.add({ targets: gl, alpha: { from: 0.32, to: 0.5 }, duration: 140 + Math.random() * 160, yoyo: true, repeat: -1 });
    });
    this.add.particles(0, 0, 'px', { emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, 0, W, H) }, lifespan: 5000, speedX: { min: -6, max: 6 }, speedY: { min: -8, max: 2 }, scale: { start: 0.5, end: 0 }, alpha: { start: 0.6, end: 0 }, tint: 0x6ff7d0, frequency: 260, blendMode: 'ADD' }).setDepth(26);
    // tuiles
    const map = this.make.tilemap({ data: info.tiles, tileWidth: TS, tileHeight: TS });
    const tkey = gold ? 'tilesGold' : 'tiles_' + tid;
    const ts = map.addTilesetImage(tkey, tkey, TS, TS, 0, 0);
    this.layer = map.createLayer(0, ts, 0, 0).setDepth(10);
    this.layer.setCollision([0, 1, 2, 3, 4]);
    this.layer.forEachTile(t => { if (t.index === 2) t.setCollision(false, false, true, false); });
    // groupes
    this.enemies = this.physics.add.group();
    this.pickups = this.physics.add.group();
    this.hazards = this.physics.add.group({ allowGravity: false });
    this.breaks = this.physics.add.staticGroup();
    this.chests = [];
    this.dustFx = this.add.particles(0, 0, 'px', { speed: { min: 10, max: 70 }, angle: { min: 195, max: 345 }, lifespan: 550, scale: { start: 1.3, end: 0 }, tint: [0x8178b0, 0x5d567c], gravityY: 90, emitting: false }).setDepth(20);
    this.fx = this.add.particles(0, 0, 'px', { speed: { min: 30, max: 120 }, lifespan: 450, scale: { start: 1, end: 0 }, gravityY: 200, emitting: false }).setDepth(30);
    this.burnFx = this.add.particles(0, 0, 'px', { speedY: { min: -40, max: -15 }, speedX: { min: -12, max: 12 }, lifespan: 420, scale: { start: 1.2, end: 0 }, tint: [0xff7a2a, 0xffb347, 0xff3b2a], blendMode: 'ADD', emitting: false }).setDepth(30);
    this.iceFx = this.add.particles(0, 0, 'px', { speed: { min: 20, max: 80 }, lifespan: 500, scale: { start: 1.1, end: 0 }, tint: [0x9fdcff, 0xe8f8ff], gravityY: 120, emitting: false }).setDepth(30);
    this.boltFx = this.add.particles(0, 0, 'px', { speed: { min: 40, max: 140 }, lifespan: 260, scale: { start: 1, end: 0 }, tint: [0xfff07a, 0xffffff], blendMode: 'ADD', emitting: false }).setDepth(30);
    this.hitN = 0; this.fam = null;
    // joueur
    const entry = run.entry || 'start', cx = info.cx;
    const sy = FLY - 14;
    const ex0 = Phaser.Math.Clamp(run.entryX || cx * TS, (cx - 2) * TS + 7, (cx + 2) * TS - 7);
    const spawn = { L: [24, sy], R: [W - 24, sy], U: [ex0, 22], D: [ex0, FLY + 30], door: [42, sy] }[entry] || [44, sy];
    this.initPlayer(spawn[0], spawn[1]);
    if (entry === 'D') { this.player.setVelocityY(-340); this.ps.drop = 0; }
    this.ps.face = entry === 'R' ? -1 : 1;
    if (hasUp(run, 'f_bastion')) run.shield = true;
    this.ps.hearts = run.hearts; this.orbs = null; this.makeOrbs(); this.auraG = null; this.auraR = null; this.eclG = null; this.syncItems();
    if (this.player.preFX) this.player.preFX.addGlow(0x6ff7d0, 1.2, 0, false, 0.1, 4);
    this.pshadow = this.add.image(0, 0, 'shadow').setDepth(9);
    // pics
    this.spikes = info.spikes.map(sp => {
      for (let i = 0; i < sp.len; i++) this.add.image((sp.x0 + i) * TS, FLY, 'spikes').setOrigin(0, 1).setDepth(12);
      return new Phaser.Geom.Rectangle(sp.x0 * TS + 2, FLY - 6, sp.len * TS - 4, 6);
    });
    // jarres
    rs.p = rs.p || [];
    this.pots = info.pots.map((pt, i) => rs.p.includes(i) ? null : { s: this.add.image(pt.x, pt.y, 'pot').setOrigin(0.5, 1).setScale(CHAR_SCALE).setDepth(12), d: pt, i }).filter(Boolean);
    // murs fissurés
    if (!rs.b) info.breaks.forEach((bk, bi) => {
      const s = this.breaks.create(bk.x * TS + 8, bk.y * TS + 8, 'crack'); s.setDepth(10).setAlpha(0.01);
      // le mur cassable prend la tuile du décor de l'étage (couleurs, texture) : seul un tout petit indice le trahit
      const T = info.tiles, isB = (x, y) => info.breaks.some(o => o.x === x && o.y === y);
      const solid = (x, y) => T[y] && T[y][x] !== undefined && T[y][x] >= 0 && T[y][x] !== 2 && !isB(x, y);
      let idx = 0; for (let dy = -1; dy >= -8; dy--) if (solid(bk.x, bk.y + dy)) { idx = T[bk.y + dy][bk.x]; break; } // même colonne de mur, au-dessus (le sol en dessous a une autre bordure)
      const tc = ts.getTileTextureCoordinates(idx) || { x: 0, y: 0 };
      const cv = this.add.image(bk.x * TS - tc.x, bk.y * TS - tc.y, tkey).setOrigin(0, 0).setCrop(tc.x, tc.y, 16, 16).setDepth(10);
      const dg = this.add.graphics().setDepth(10);
      const last = info.breaks.reduce((m, o) => o.y > m.y ? o : m, info.breaks[0]);
      if (bk === last) {
        const x0 = bk.x * TS + (bk.x === 0 ? 10 : 5), y0 = bk.y * TS + 4;
        if (info.subtle) dg.fillStyle(0xb8b0e0, 0.5).fillRect(x0, y0, 1, 1).fillRect(x0 + 1, y0 + 1, 1, 1).fillRect(x0 + 1, y0 + 2, 1, 1);
        else { dg.fillStyle(0x000000, 0.4); [[0, 0], [1, 1], [1, 2], [0, 3], [1, 4], [2, 5]].forEach(([a, b]) => dg.fillRect(x0 + a, y0 + b, 1, 1)); dg.fillStyle(0x6ff7d0, 0.3).fillRect(x0 + 2, y0 + 2, 1, 1); }
      }
      s.on('destroy', () => { cv.destroy(); dg.destroy(); });
    });
    this.breakHp = info.subtle ? 5 : 3;
    if (!rs.cp && info.decor.some(d => d.coinPile)) { rs.cp = 1; info.decor.filter(d => d.coinPile).forEach(d => this.makeCoin(d.x, d.y, 0, 0)); }
    if (info.fruit && !rs.pt) this.makeFruit(info.fruit.x, info.fruit.y);
    if (info.potion && !rs.pt) {
      this.add.image(info.potion.x, info.potion.y, 'pedestal').setOrigin(0.5, 1).setDepth(11);
      const pt = this.potionPick = this.add.image(info.potion.x, info.potion.y - 14, 'potion').setDepth(12).setScale(CHAR_SCALE * 1.2); pt.potion = true;
      this.tweens.add({ targets: pt, y: pt.y - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      pt.g = this.add.image(pt.x, pt.y, 'glow').setTint(0xff5a6e).setAlpha(0.35).setScale(0.8).setBlendMode('ADD').setDepth(11);
    }
    if (this.room.type === 'sanctum' && !rs.sv) { rs.sv = 1; this.time.delayedCall(200, () => { Snd.sfx('upgrade'); this.game.events.emit('banner', 'Sanctuaire céleste', 'Peu de chevaliers ont vu cet endroit'); Meta.add('secrets'); }); }
    if (this.room.type === 'secret' && !rs.sv) { rs.sv = 1; this.time.delayedCall(200, () => { Snd.sfx('upgrade'); this.game.events.emit('banner', 'Salle secrète !', ''); }); }
    // échelles et plateformes mobiles
    this.ladders = (info.ladders || []).map(l => {
      const top = Math.max(0, l.top);
      this.add.tileSprite(l.x, top, 14, l.bot - top, 'ladder').setOrigin(0.5, 0).setDepth(9);
      return { x: l.x, top: l.top, bot: l.bot };
    });
    this.movers = (info.movers || []).map(m => {
      const s = this.physics.add.image(0, 0, 'mover').setDepth(10).setOrigin(0.5, 0.2);
      s.body.setAllowGravity(false).setImmovable(true).setSize(48, 6).setOffset(0, 0);
      s.body.checkCollision.down = s.body.checkCollision.left = s.body.checkCollision.right = false;
      const t = m.ph; if (m.axis === 'x') s.setPosition(m.a + (m.b - m.a) * t + 24, m.y + 2); else s.setPosition(m.x + 24, m.a + (m.b - m.a) * t + 2);
      s.m = m; s.dir = t < 0.5 ? 1 : -1;
      s.glow = this.add.image(s.x, s.y + 6, 'glow').setTint(0x3ee0b0).setAlpha(0.25).setScale(1.2, 0.4).setBlendMode('ADD').setDepth(9);
      return s;
    });
    // coffres
    info.chests.forEach((ch, i) => {
      const open = rs.c.includes(i);
      const s = this.add.image(ch.x, ch.y, ch.small ? (open ? 'chestSOpen' : 'chestS') : (open ? 'chestOpen' : 'chest')).setOrigin(0.5, 1).setDepth(12).setScale(CHAR_SCALE);
      if (ch.rare && !ch.altar) s.setTint(0x9fd8ff);
      if (ch.cursed) { s.setTint(open ? 0x6a3a4a : 0xb04050); if (!open) { this.add.particles(ch.x, ch.y - 8, 'px', { speedY: { min: -20, max: -6 }, speedX: { min: -6, max: 6 }, lifespan: 1100, scale: { start: 0.9, end: 0 }, tint: [0xff3b5a, 0x6a1020], frequency: 140 }).setDepth(13); } }
      if (ch.altar) {
        s.setScale(CHAR_SCALE * 1.5).setTint(0xffe2a0).setY(ch.y - 4);
        const g2 = this.add.graphics().setDepth(11);
        g2.fillStyle(0x0b0a14).fillRect(ch.x - 24, ch.y - 6, 48, 6); g2.fillStyle(0x8a6a2a).fillRect(ch.x - 23, ch.y - 5, 46, 5); g2.fillStyle(0xffd76a).fillRect(ch.x - 23, ch.y - 5, 46, 1);
        for (const dx of [-34, 34]) { this.add.image(ch.x + dx, ch.y, 'brazier').setOrigin(0.5, 1).setDepth(11).setTint(0xffd76a); const fl = this.add.image(ch.x + dx - 1, ch.y - 12, 'gflame').setScale(1.5).setDepth(12); this.tweens.add({ targets: fl, scaleY: { from: 1.3, to: 1.8 }, duration: 150 + Math.random() * 60, yoyo: true, repeat: -1 }); this.add.image(ch.x + dx, ch.y - 14, 'glow').setTint(0x3ee0b0).setAlpha(0.5).setScale(1.3).setBlendMode('ADD').setDepth(25); }
        if (!open) { this.add.particles(ch.x, ch.y - 14, 'px', { speedY: { min: -36, max: -12 }, speedX: { min: -12, max: 12 }, lifespan: 1300, scale: { start: 0.8, end: 0 }, tint: [0xffd76a, 0x9fd8ff], frequency: 70, blendMode: 'ADD' }).setDepth(26); const ray = this.add.image(ch.x, ch.y - 30, 'glow').setTint(0xffd76a).setScale(1.2, 3).setAlpha(0.25).setBlendMode('ADD').setDepth(11); this.tweens.add({ targets: ray, alpha: 0.4, duration: 900, yoyo: true, repeat: -1 }); s.ray = ray; }
      }
      this.chests.push({ s, d: ch, i, open });
      if (!open) { const g = this.add.image(ch.x, ch.y - 6, 'glow').setTint(ch.altar ? 0xffd76a : ch.rare ? 0x7fd6ff : 0xffd76a).setAlpha(ch.small ? 0.15 : 0.3).setScale(ch.small ? 0.6 : 1).setBlendMode('ADD').setDepth(11); this.chests[this.chests.length - 1].g = g; }
    });
    // salle safe
    if (info.heal) {
      this.add.image(info.heal.x, info.heal.y, 'brazier').setOrigin(0.5, 1).setDepth(12);
      // la flamme de soin ne sert qu'une fois : on choisit quand l'utiliser (Action « Se soigner »)
      if (!this.rs.hu) {
        const f = this.healFl = this.add.image(info.heal.x - 1, info.heal.y - 12, 'gflame').setScale(1.6).setDepth(13);
        this.tweens.add({ targets: f, scaleY: { from: 1.4, to: 1.9 }, duration: 160, yoyo: true, repeat: -1 });
        this.healG = this.add.image(info.heal.x, info.heal.y - 14, 'glow').setTint(0x3ee0b0).setAlpha(0.6).setScale(2.4).setBlendMode('ADD').setDepth(25);
      } else this.healFl = this.healG = null;
      this.npcs = info.npcs.map(n => {
        this.add.image(n.x, n.y - 14, 'chain').setOrigin(0.5, 1).setDisplaySize(3, 40).setDepth(11).setAlpha(0.7);
        return { s: this.add.image(n.x, n.y, 'prisoner').setOrigin(0.5, 1).setDepth(12).setScale(CHAR_SCALE).setFlipX(n.x > W / 2).setTint(TH.npcTint), line: n.line, near: false, bubble: null };
      });
    }
    if (info.mage) this.makeMage(info.mage);
    this.shrine = null;
    if (info.shrine) { const sh = info.shrine; this.add.image(sh.x, sh.y, 'shrine').setOrigin(0.5, 1).setScale(CHAR_SCALE).setDepth(11).setAlpha(rs.pr ? 0.6 : 1); if (!rs.pr) { const gl = this.add.image(sh.x, sh.y - 26, 'glow').setTint(0x9ff7e0).setAlpha(0.35).setBlendMode('ADD').setDepth(25); this.tweens.add({ targets: gl, alpha: 0.15, duration: 1200, yoyo: true, repeat: -1 }); this.shrine = { x: sh.x, gl }; } }
    if (info.bossSign) this.makeBossSign(info.bossSign);
    this.game.events.emit('hush'); this.game.events.emit('uncard');
    if (this.room.type === 'start') this.makeMerchant();
    // la grande porte par laquelle on est entré (premier étage) : on peut ressortir devant le château
    if (this.room.type === 'start' && run.floor === 1) {
      this.doorX = 42;
      this.add.image(this.doorX, FLY + 4, 'glow').setTint(0x7f8aff).setAlpha(0.18).setScale(2.4, 1.4).setBlendMode('ADD').setDepth(3);
      this.gate = this.add.image(this.doorX, FLY, entry === 'door' ? 'gateOpen' : 'gate').setOrigin(0.5, 1).setDepth(3);
      if (entry === 'door') this.time.delayedCall(450, () => { if (this.gate.active) { this.gate.setTexture('gate'); Snd.sfx('door_big'); this.cameras.main.shake(120, 0.003); } });
    }
    // ennemis
    this.spawnPt = { x: spawn[0], y: spawn[1] }; this.grace = 0.9; this.roomHadEnemies = false;
    info.enemies.forEach((d, i) => { if (!rs.k.includes(i)) { this.spawnEnemy(this.safeSpot(d), i); this.roomHadEnemies = true; } });
    // rat doré : rare, il fuit et disparaît au bout de quelques secondes
    const ct = this.room.type;
    if (!rs.gr && !info.lock && info.enemies.length && ct !== 'boss' && ct !== 'safe' && ct !== 'start' && Math.random() < 0.07) {
      rs.gr = 1;
      const gx = spawn[0] < W / 2 ? W - 70 : 70;
      if (this.solidAt(gx, FLY + 4) && !this.solidAt(gx, FLY - 8)) this.spawnGolden(gx);
    }
    // salle verrouillée jusqu'à la défaite des ennemis
    this.locked = false;
    if (info.lock && this.enemies.countActive() > 0) this.time.delayedCall(350, () => this.lockRoom());
    // boss
    if (this.room.type === 'boss') {
      if (!rs.h) { this.spawnBoss(); this.seal(true); }
      else this.makeStairs();
    }
    // collisions
    this.physics.add.collider(this.player, this.layer, null, (pl, tile) => !(tile.index === 2 && this.ps.drop > 0), this);
    this.physics.add.collider(this.enemies, this.layer, null, (e, tile) => !(e.boss && tile.index === 2 && tile.y < FL), this);
    this.physics.add.collider(this.pickups, this.layer);
    this.physics.add.collider(this.player, this.breaks);
    this.physics.add.collider(this.enemies, this.breaks);
    this.physics.add.collider(this.pickups, this.breaks);
    if (this.movers.length) { this.physics.add.collider(this.player, this.movers, null, () => !(this.ps.drop > 0) && !this.ps.climb && this.player.body.velocity.y >= -10, this); this.physics.add.collider(this.pickups, this.movers); }
    this.physics.add.overlap(this.player, this.enemies, (pl, e) => { if (e.active && !e.dead && !e.harmless) this.hurtPlayer(e); });
    this.physics.add.overlap(this.player, this.hazards, (pl, h) => { if (h.hurts) { const hit = this.ps.inv <= 0; this.hurtPlayer(h); if (h.isOrb && hit) { if (h.g) h.g.destroy(); h.destroy(); } } });
    this.physics.add.overlap(this.player, this.pickups, (pl, o) => this.collect(o));
    // UI, musique, bannière
    if (!this.scene.isActive('UI')) this.scene.launch('UI');
    const t = this.room.type;
    if (t === 'boss' && !rs.h) Snd.stop();
    else Snd.play(this.gold ? 'treasure' : (t === 'safe' || t === 'fusion') ? 'safe' : 'floor', run.floor);
    if (run.room === 0 && (entry === 'start' || entry === 'door')) this.time.delayedCall(250, () => this.game.events.emit('banner', TH.name, 'Étage ' + run.floor + ' sur ' + MAX_FLOOR));
    cam.fadeIn(160, 0, 0, 0);
    Save.save();
  }

  // ---------- ennemis ----------
  spawnEnemy(d, idx) {
    const f = this.run.floor, hs = 1 + 0.18 * (f - 1);
    const key = { rat: 'rat1', bat: 'batHang', skel: 'skel1', fou: 'fou1', lant: 'lant1', garg: 'garg0' }[d.kind];
    const e = this.physics.add.sprite(d.x, d.y, key).setDepth(19).setScale(CHAR_SCALE);
    this.enemies.add(e);
    e.shadow = this.add.image(d.x, FLY, 'shadow').setDepth(9).setScale(0.8);
    if (EYE[d.kind]) e.eye = this.add.image(d.x, d.y, 'glow').setTint(d.elite ? 0xd070ff : 0xff3b3b).setScale(0.2).setBlendMode('ADD').setDepth(20);
    if (d.kind === 'skel' && !d.noRise) { e.setScale(CHAR_SCALE, 0.05); this.tweens.add({ targets: e, scaleY: CHAR_SCALE * (d.elite ? 1.2 : 1), duration: 520, delay: 150 + Math.random() * 250, ease: 'Back.Out', onStart: () => { Snd.sfx('skel_rattle'); if (this.dustFx) this.dustFx.explode(6, e.x, FLY - 2); } }); }
    e.once('destroy', () => ['shadow', 'glow', 'aura', 'eye'].forEach(k => e[k] && e[k].active && e[k].destroy()));
    // apparence propre au décor de l'étage (le comportement reste celui de la créature d'origine)
    const SK = (THEME_SKINS[themeIdOf(f)] || {})[d.kind];
    if (SK && !d.noSkin) { e.sk = SK[0]; const base = Phaser.GameObjects.Sprite.prototype.setTexture; e.setTexture = function (k, fr) { const kk = this.sk + ':' + k; return base.call(this, this.scene.textures.exists(kk) ? kk : k, fr); }; e.setTexture(key); }
    e.kind = d.kind; e.idx = idx; e.t = Math.random(); e.kb = 0; e.cd = 0;
    if (d.kind === 'rat') { e.body.setSize(14, 7).setOffset(4, 5); e.hp = 2 * hs; e.spd = 36 + f * 3; e.dir = Math.random() < 0.5 ? -1 : 1; e.label = 'un rat géant'; e.coins = 2; }
    if (d.kind === 'bat') { e.body.setAllowGravity(false); e.body.setSize(10, 8).setOffset(7, 4); e.hp = 1 * hs; e.state = 'hang'; e.label = 'une chauve-souris vampire'; e.coins = 1; }
    if (d.kind === 'skel') { e.body.setSize(8, 17).setOffset(8, 5); e.hp = 4 * hs; e.state = 'walk'; e.dir = 1; e.label = 'un geôlier squelette'; e.coins = 4; }
    if (d.kind === 'fou') { e.body.setSize(8, 13).setOffset(7, 5); e.hp = 3 * hs; e.state = 'walk'; e.dir = 1; e.label = 'un prisonnier fou'; e.coins = 3; }
    if (d.kind === 'lant') { e.body.setAllowGravity(false); e.body.setSize(10, 12).setOffset(4, 4); e.hp = 2.5 * hs; e.state = 'float'; e.cd = 1.5 + Math.random(); e.y0 = d.y; e.label = 'un spectre à lanterne'; e.coins = 4; e.glow = this.add.image(d.x, d.y, 'glow').setTint(0x3ee0b0).setAlpha(0.4).setBlendMode('ADD').setDepth(18); }
    if (d.kind === 'garg') { e.body.setAllowGravity(false); e.body.setSize(10, 10).setOffset(7, 4); e.hp = 3 * hs; e.state = 'perch'; e.y0 = d.y; e.label = 'une gargouille'; e.coins = 3; }
    if (SK && !d.noSkin) { e.label = SK[1]; if (e.glow && (SK[0] === 'pot' || SK[0] === 'wisp')) e.glow.setTint(0xff7a2a); if (e.glow && SK[0] === 'lady') e.glow.setTint(0xa0c0ff); }
    if (e.preFX) e.preFX.addGlow(d.elite ? 0xd070ff : 0xff3b5a, d.elite ? 2 : 0.8, 0, false, 0.1, 4);
    if (d.elite) { e.hp *= 2.5; e.coins *= 3; e.setScale(CHAR_SCALE * 1.2); e.elite = true; e.label += ' d\'élite'; e.aura = this.add.image(d.x, d.y, 'glow').setTint(0xb05cff).setAlpha(0.35).setBlendMode('ADD').setDepth(18); }
    e.bs = e.scaleX; return e;
  }
  spawnGolden(x) {
    const e = this.spawnEnemy({ kind: 'rat', x, y: FLY - 10, noSkin: true }, undefined);
    e.golden = true; e.harmless = true; e.hp = 1.5; e.coins = 15; e.life = 8; e.spd = 95; e.label = 'le rat doré';
    if (e.preFX) { e.preFX.clear(); e.preFX.addGlow(0xffd76a, 2.5, 0, false, 0.1, 6); }
    e.setTint(0xffd76a);
    e.glow = this.add.image(x, FLY - 10, 'glow').setTint(0xffd76a).setAlpha(0.5).setBlendMode('ADD').setDepth(18);
    e.spark = this.time.addEvent({ delay: 140, loop: true, callback: () => { if (e.active) this.fx.emitParticleAt(e.x + Phaser.Math.Between(-6, 6), e.y - 4, 1); } });
    e.once('destroy', () => e.spark.remove());
    this.time.delayedCall(500, () => this.game.events.emit('say', { name: 'Rat doré', text: 'Un éclat d\'or file dans l\'ombre… Attrape-le avant qu\'il ne s\'échappe !', dur: 2600 }));
  }
  updateGolden(e, dt) {
    const p = this.player, dx = p.x - e.x, b = e.body;
    e.life -= dt; e.turnT = (e.turnT || 0) - dt;
    if (e.glow) e.glow.setPosition(e.x, e.y);
    if (e.life <= 0) {
      e.dead = true; this.fx.explode(14, e.x, e.y); Snd.sfx('throw');
      const t = this.add.text(e.x, e.y - 14, 'Il s\'est échappé…', { fontFamily: FONT, fontSize: '9px', color: '#ffd76a', stroke: '#0b0a14', strokeThickness: 3 }).setOrigin(0.5).setResolution(4).setDepth(41);
      this.tweens.add({ targets: t, y: t.y - 14, alpha: 0, duration: 1100, onComplete: () => t.destroy() });
      if (e.glow) e.glow.destroy(); e.destroy(); return;
    }
    if (e.life < 2) e.setAlpha(0.5 + 0.5 * Math.abs(Math.sin(e.life * 12)));
    if (e.kb > 0) return;
    if (Math.abs(dx) < 120 && e.turnT <= 0) e.dir = dx > 0 ? -1 : 1;
    if ((b.blocked.left && e.dir < 0) || (b.blocked.right && e.dir > 0) || (b.blocked.down && !this.groundAhead(e, e.dir))) {
      e.dir *= -1; e.turnT = 0.7;
      if (b.blocked.down) e.setVelocityY(-230);
    }
    e.setVelocityX(e.dir * e.spd); e.setFlipX(e.dir < 0).setTexture(Math.floor(e.t * 14) % 2 ? 'rat1' : 'rat2');
  }
  // éclats du sprite quand un ennemi meurt
  shatter(e) {
    const key = e.texture.key, fw = e.frame.width, fh = e.frame.height, sc = e.scaleX;
    for (let i = 0; i < 4; i++) {
      const qx = i % 2, qy = i >> 1, im = this.add.image(e.x, e.y, key).setScale(sc).setFlipX(e.flipX).setCrop(qx * fw / 2, qy * fh / 2, fw / 2, fh / 2).setDepth(30).setTintFill(0xffffff);
      this.time.delayedCall(70, () => im.active && im.clearTint().setTint(0xb0a8d0));
      const dx = (qx ? 1 : -1) * (e.flipX ? -1 : 1) * Phaser.Math.Between(20, 50), dy = -Phaser.Math.Between(30, 70);
      this.tweens.add({ targets: im, x: e.x + dx, y: e.y + dy, angle: Phaser.Math.Between(-300, 300), duration: 380, ease: 'Quad.Out', onComplete: () => this.tweens.add({ targets: im, y: Math.min(FLY + 4, im.y + 80), alpha: 0, duration: 450, ease: 'Quad.In', onComplete: () => im.destroy() }) });
    }
  }
  // Les ennemis n'apparaissent jamais à côté du héros
  safeSpot(d) {
    const sp = this.spawnPt, far = 130;
    if (Math.hypot(d.x - sp.x, d.y - sp.y) >= far && Math.abs(d.x - sp.x) >= 70) return d;
    const fly = d.kind === 'bat' || d.kind === 'lant' || d.kind === 'garg';
    const ok = x => {
      if (x < 24 || x > this.W - 24 || Math.abs(x - sp.x) < far) return false;
      if (this.solidAt(x, d.y) || this.solidAt(x, d.y - 8)) return false;
      if (!fly && (!this.solidAt(x, FLY + 4) || this.spikes.some(r => x > r.x - 8 && x < r.right + 8))) return false;
      return true;
    };
    const order = [this.W - d.x, d.x];
    const span = this.W / 2 - 70; for (let k = 0; k < 18; k++) { const o = (k * 37 + d.x * 3) % span; order.push(sp.x < this.W / 2 ? this.W - 40 - o : 40 + o); }
    for (const x of order) if (ok(x)) return Object.assign({}, d, { x });
    return Object.assign({}, d, { x: sp.x < this.W / 2 ? this.W - 48 : 48 });
  }
  solidAt(x, y) { const t = this.layer.getTileAtWorldXY(x, y); return !!t && t.index >= 0; }
  // sol devant les pieds d'un ennemi (calé sur son corps physique, pas sur son sprite)
  groundAhead(e, dir) { const b = e.body; return this.solidAt(e.x + dir * (b.halfWidth + 3), b.bottom + 4); }
  wallAhead(e, dir) { const b = e.body; return this.solidAt(e.x + dir * (b.halfWidth + 3), b.bottom - 6); }
  // demi-tour avec un petit délai pour éviter les zigzags
  turn(e) { if ((e.turnT || 0) > 0) return; e.dir *= -1; e.turnT = 0.4; }
  patrol(e) {
    const b = e.body; e.turnT = (e.turnT || 0) - this.game.loop.delta / 1000;
    if (!e.dir) e.dir = Math.random() < 0.5 ? -1 : 1;
    if (b.blocked.left && e.dir < 0) { e.dir = 1; e.turnT = 0.4; }
    else if (b.blocked.right && e.dir > 0) { e.dir = -1; e.turnT = 0.4; }
    else if (b.blocked.down && (!this.groundAhead(e, e.dir) || this.wallAhead(e, e.dir))) this.turn(e);
  }
  updateEnemies(dt) {
    const p = this.player, f = this.run.floor;
    this.enemies.getChildren().slice().forEach(e => {
      if (!e.active || e.dead) return;
      e.kb -= dt; e.t += dt; e.cd -= dt;
      if (e.burn > 0) { e.burn -= dt; e.burnT = (e.burnT || 0) - dt; if (Math.random() < 0.25) this.burnFx.emitParticleAt(e.x + Phaser.Math.Between(-5, 5), e.y - 4, 1); if (e.burnT <= 0) { e.burnT = 0.5; this.hurtEnemy(e, Math.max(0.15, this.ps.dmg * 0.22), 0, 0, false, true); if (e.dead || !e.active) return; } }
      if (e.boss) return this.updateBoss(e, dt);
      if (e.frozen > 0) { e.frozen -= dt; e.setVelocityX(0); if (!e.body.allowGravity) e.setVelocityY(0); if (e.frozen <= 0) { e.clearTint(); this.fx.explode(6, e.x, e.y); } else if (!e.tintFill) e.setTint(0x9fdcff); return; }
      if (e.y > this.H + 20 || e.x < -24 || e.x > this.W + 24) { this.killEnemy(e); return; }
      if (this.grace > 0) { if (e.body.allowGravity) e.setVelocityX(0); else e.setVelocity(0, 0); return; }
      const dx = p.x - e.x, dy = p.y - e.y, adx = Math.abs(dx), b = e.body;
      if (e.golden) { this.updateGolden(e, dt); return; }
      e.amb = (e.amb === undefined ? 1 + Math.random() * 3 : e.amb) - dt;
      if (e.amb <= 0) { e.amb = 2.5 + Math.random() * 4; if (adx < 240 && !this.dead) { const a = { rat: Math.random() < 0.5 ? 'rat_squeak' : 'rat_chitter', bat: e.state === 'fly' ? 'bat_flap' : null, skel: 'skel_rattle', fou: Math.random() < 0.4 ? 'fou_laugh' : null, lant: 'lant_hum', garg: null }[e.kind]; if (a) Snd.sfx(a); } }
      if (e.kind === 'skel' && e.state === 'walk' && Math.abs(b.velocity.x) > 10) { e.stepT = (e.stepT || 0) - dt; if (e.stepT <= 0) { e.stepT = 0.32; if (adx < 200) Snd.sfx('skel_step'); } }
      if (e.kind === 'rat') {
        if (e.kb <= 0) {
          this.patrol(e);
          const see = adx < 90 && Math.abs(dy) < 18 && !this.dead;
          if (see && adx > 6 && this.groundAhead(e, Math.sign(dx))) e.dir = Math.sign(dx);
          e.setVelocityX(e.dir * (see ? e.spd * 1.8 : e.spd));
        }
        e.setFlipX(e.dir < 0).setTexture(Math.floor(e.t * 9) % 2 ? 'rat1' : 'rat2');
      } else if (e.kind === 'bat') {
        if (e.state === 'hang') { if (adx < 130 && dy < 160 && dy > -10) { e.state = 'fly'; Snd.sfx('bat_screech'); } }
        else {
          const ty = p.y - 4 + Math.sin(e.t * 3) * 16, a = Math.atan2(ty - e.y, p.x - e.x), sp = 46 + f * 3;
          if (e.kb <= 0) e.setVelocity(Math.cos(a) * sp, Math.sin(a) * sp);
          e.setTexture(['bat1', 'bat3', 'bat2', 'bat3'][Math.floor(e.t * 12) % 4]);
        }
      } else if (e.kind === 'skel') {
        if (e.state === 'walk') {
          if (e.kb <= 0) {
            const chase = adx < 130 && Math.abs(dy) < 30 && !this.dead;
            let dir;
            if (chase && adx > 4) { dir = Math.sign(dx); if (!this.groundAhead(e, dir) || this.wallAhead(e, dir)) dir = 0; else e.dir = dir; }
            else if (chase) dir = 0;
            else { this.patrol(e); dir = e.dir; }
            e.setVelocityX(dir * (chase ? 44 + f * 2 : 24));
            if (dir) e.setFlipX(dir < 0);
            e.setTexture(dir ? ['skel1', 'skel2', 'skel3', 'skel2'][Math.floor(e.t * 7) % 4] : 'skel2');
            if (chase && adx < 26 && e.cd <= 0) { Snd.sfx('skel_rattle'); e.state = 'wind'; e.st = Math.max(0.35, 0.55 - f * 0.02); e.setVelocityX(0); e.setTint(0xff7070); e.face = Math.sign(dx) || 1; e.setFlipX(e.face < 0); }
          }
        } else if (e.state === 'wind') {
          e.st -= dt; if (e.st <= 0) { e.state = 'atk'; e.st = 0.28; e.clearTint(); e.setTexture('skelAtk'); Snd.sfx('swing'); e.hitDone = false; }
        } else if (e.state === 'atk') {
          e.st -= dt;
          if (!e.hitDone && e.st < 0.22) { const r = new Phaser.Geom.Rectangle(e.face > 0 ? e.x : e.x - 26, e.y - 10, 26, 18); if (hitTest(r, bodyRect(p))) this.hurtPlayer(e); e.hitDone = true; }
          if (e.st <= 0) { e.state = 'walk'; e.cd = 1; e.setTexture('skel1'); }
        }
      } else if (e.kind === 'fou') {
        if (e.state === 'walk') {
          if (e.kb <= 0) {
            this.patrol(e);
            e.setVelocityX(e.dir * 20); e.setFlipX(e.dir < 0); e.setTexture(Math.floor(e.t * 4) % 2 ? 'fou1' : 'fou2');
            if (adx < 110 && Math.abs(dy) < 26 && e.cd <= 0 && !this.dead) { e.state = 'wind'; e.st = 0.5; e.face = Math.sign(dx) || 1; e.setFlipX(e.face < 0); e.setVelocityX(0); e.setTint(0xff7070); Snd.sfx('fou_laugh'); }
          }
        } else if (e.state === 'wind') { e.st -= dt; e.x += Math.sin(e.t * 80) * 0.6; if (e.st <= 0) { e.state = 'lunge'; e.st = 0.45; e.clearTint(); e.setTexture('fouAtk'); e.setVelocity(e.face * 250, -120); Snd.sfx('swing'); Snd.sfx('fou_scream'); } }
        else if (e.state === 'lunge') { e.st -= dt; if (e.st <= 0 || b.blocked.left || b.blocked.right) { e.state = 'stun'; e.st = 0.7; e.setVelocityX(0); e.setTexture('fou1'); } }
        else if (e.state === 'stun') { e.st -= dt; e.setVelocityX(0); if (e.st <= 0) { e.state = 'walk'; e.cd = 1.2; } }
      } else if (e.kind === 'lant') {
        const want = Phaser.Math.Clamp(p.x - Math.sign(dx || 1) * 90, 20, this.W - 20);
        if (e.kb <= 0) e.setVelocity((want - e.x) * 0.9, (e.y0 + Math.sin(e.t * 2) * 10 - e.y) * 2);
        e.setTexture(Math.floor(e.t * 3) % 2 ? 'lant1' : 'lant2'); e.setFlipX(dx < 0);
        if (e.state === 'float' && e.cd <= 0 && !this.dead) { e.state = 'charge'; e.st = 0.6; this.tweens.add({ targets: e.glow, alpha: 0.9, scale: 1.6, duration: 300, yoyo: true }); }
        else if (e.state === 'charge') { e.st -= dt; if (e.st <= 0) { this.fireOrb(e); e.state = 'float'; e.cd = 2.4 - Math.min(1, f * 0.08); } }
      }
      else if (e.kind === 'garg') {
        if (e.state === 'perch') { e.setTexture('garg0'); if (adx < 120 && dy > -20 && !this.dead) { e.state = 'hover'; e.cd = 1.2; Snd.sfx('garg_stone'); Snd.sfx('garg_screech'); } }
        else if (e.state === 'hover') {
          const tx = p.x - Math.sign(dx || 1) * 50, ty = Math.max(30, p.y - 70);
          if (e.kb <= 0) e.setVelocity((tx - e.x) * 1.8, (ty - e.y) * 1.8);
          e.setTexture(Math.floor(e.t * 8) % 2 ? 'garg1' : 'garg2'); e.setFlipX(dx < 0);
          if (e.cd <= 0 && !this.dead) { e.state = 'tell'; e.st = 0.45; e.setVelocity(0, 0); e.setTint(0xff7070); Snd.sfx('garg_screech'); }
        } else if (e.state === 'tell') {
          e.st -= dt; e.x += Math.sin(e.t * 70) * 0.5;
          if (e.st <= 0) { e.clearTint(); const a = Math.atan2(p.y - e.y, p.x - e.x); e.setVelocity(Math.cos(a) * 230, Math.sin(a) * 230); e.state = 'dive'; e.st = 0.7; e.setTexture('garg2'); Snd.sfx('swing'); }
        } else if (e.state === 'dive') {
          e.st -= dt;
          if (e.st <= 0 || e.body.blocked.down || e.body.blocked.left || e.body.blocked.right) { e.state = 'hover'; e.cd = 1.8 - Math.min(0.6, f * 0.05); }
        }
      }
      if (e.eye) { const o = EYE[e.kind]; e.eye.setPosition(e.x + (e.flipX ? -o[0] : o[0]) * e.scaleX, e.y + o[1] * e.scaleY).setAlpha(0.45 + Math.sin(e.t * 6) * 0.2); }
      if (e.shadow) { const fy = this.groundBelow(e.x, e.y); e.shadow.setPosition(e.x, fy).setVisible(fy - e.y < 80).setAlpha(Phaser.Math.Clamp(1 - (fy - e.y) / 90, 0.2, 1)); }
      if (e.glow) e.glow.setPosition(e.x, e.y);
      if (e.aura) e.aura.setPosition(e.x, e.y);
    });
  }
  groundBelow(x, y) { for (let yy = Math.floor(y / TS) + 1; yy < RH; yy++) { const t = this.layer.getTileAt(Math.floor(x / TS), yy); if (t && t.index >= 0) return yy * TS; } return this.H; }
  fireOrb(e) {
    const p = this.player, a = Math.atan2(p.y - e.y, p.x - e.x);
    const o = this.physics.add.image(e.x, e.y, 'orb').setDepth(21).setBlendMode('ADD').setScale(1.3);
    this.hazards.add(o); o.body.setAllowGravity(false); o.setVelocity(Math.cos(a) * 95, Math.sin(a) * 95);
    o.hurts = true; o.label = e.label; o.isOrb = true; o.born = this.time.now;
    o.g = this.add.image(e.x, e.y, 'glow').setTint(0x3ee0b0).setAlpha(0.5).setScale(0.6).setBlendMode('ADD').setDepth(20);
    Snd.sfx('lant_shoot');
  }
  lockRoom() {
    if (this.dead || this.leaving || this.locked) return;
    this.locked = true; this.seal(true, true);
    const ex = this.room.ex, w = this.info.w, cx = this.info.cx;
    this.barsImgs = [];
    const add = (x, y, rot) => { const b = this.add.image(x, y, 'bars').setDepth(14).setAngle(rot); this.barsImgs.push(b); this.tweens.add({ targets: b, alpha: { from: 0, to: 1 }, duration: 200 }); };
    const hid = d => this.room.secret === d && !this.rs.b;
    if (ex.L !== undefined && !hid('L')) add(8, (FL - 2) * TS, 0);
    if (ex.R !== undefined && !hid('R')) add(w * TS - 8, (FL - 2) * TS, 0);
    if (ex.U !== undefined) add(cx * TS, 8, 90);
    if (ex.D !== undefined) add(cx * TS, FLY + 8, 90);
    Snd.sfx('slam'); this.cameras.main.shake(150, 0.006);
  }
  unlockRoom() {
    this.locked = false; this.seal(false);
    (this.barsImgs || []).forEach(b => this.tweens.add({ targets: b, alpha: 0, y: b.y - 20, duration: 400, onComplete: () => b.destroy() }));
    Snd.sfx('upgrade'); this.dropCoins(this.player.x, this.player.y - 30, 4 + this.run.floor);
  }
  hurtEnemy(e, dmg, dir, knock = 130, crit = false, quiet = false) {
    if (!e || e.dead || !e.active || !e.body) return;
    // pendant l'entrée du boss, il est intouchable
    if (e.inv || (e.boss && (e.state === 'sleep' || e.state === 'intro'))) { if (!quiet) { this.fx.explode(3, e.x, e.y); Snd.sfx('ge_clank'); } return; }
    if (this.bossGuard && this.bossGuard(e, quiet)) return;
    if (quiet) { e.hp -= dmg; this.dmgNum && this.dmgNum(e, dmg, false); if (e.boss) this.registry.set('boss', { name: e.bname, hp: Math.max(0, e.hp), max: e.maxhp }); if (e.hp <= 0) this.killEnemy(e); return; }
    e.hp -= dmg;
    e.setTintFill(0xffffff);
    this.time.delayedCall(70, () => { if (e.active) { e.clearTint(); if (e.state === 'wind') e.setTint(0xff7070); } });
    if (!e.boss) { e.setVelocity(dir * knock, e.body.allowGravity ? (knock > 200 ? -140 : -60) : 0); e.kb = knock > 200 ? 0.45 : 0.18; if (e.state === 'lunge') { e.state = 'stun'; e.st = 0.6; } if (e.kind === 'bat') e.state = 'fly'; if (e.state === 'wind') { e.state = 'walk'; e.cd = 0.4; } }
    this.fx.explode(5, e.x, e.y);
    if (!e.boss) { const bs = e.bs || e.scaleX; e.bs = bs; this.tweens.killTweensOf(e); this.tweens.add({ targets: e, scaleX: bs * 1.3, scaleY: bs * 0.75, duration: 60, yoyo: true, onComplete: () => e.active && e.setScale(bs) }); }
    Snd.sfx('hit'); if (!e.boss && e.hp > 0) { const hs = { rat: 'rat_squeak', bat: 'bat_screech', skel: 'skel_rattle', fou: 'fou_scream', lant: 'lant_hum', garg: 'garg_stone' }[e.kind]; if (hs) Snd.sfx(hs); } this.hitStop(e.boss ? 30 : 45); if (!crit) this.cameras.main.shake(40, 0.0015);
    const n = this.add.text(e.x + Phaser.Math.Between(-6, 6), e.y - 12, String(Math.max(1, Math.round(dmg * 10))) + (crit ? '!' : ''), { fontFamily: FONT, fontSize: crit ? '12px' : '9px', color: crit ? '#ff9a3a' : dmg >= 1.5 ? '#ffd76a' : '#ffffff', stroke: '#0b0a14', strokeThickness: 2.5 }).setOrigin(0.5).setResolution(4).setDepth(41);
    this.tweens.add({ targets: n, y: n.y - 16, alpha: 0, duration: 650, ease: 'Cubic.Out', onComplete: () => n.destroy() });
    if (crit) { Snd.sfx('crit'); this.tweens.add({ targets: n, scale: { from: 1.6, to: 1 }, duration: 200 }); }
    if (e.boss && e.state === 'sleep') this.wakeBoss(e);
    if (e.boss) { this.registry.set('boss', { name: e.bname, hp: Math.max(0, e.hp), max: e.maxhp }); Snd.sfx(BOSS3[e.kind] ? BOSS3[e.kind].hurt : e.kind === 'ratroi' ? 'rr_squeal' : e.kind === 'geolier' ? 'ge_clank' : 'bo_grunt'); }
    if (e.hp <= 0) this.killEnemy(e);
  }
  killEnemy(e) {
    e.dead = true;
    if (e.idx !== undefined) this.rs.k.push(e.idx);
    if (!e.golden) { Save.data.kills++; Meta.add('kills'); }
    this.fx.explode(14, e.x, e.y);
    Snd.sfx('kill'); if (!e.boss) { const ds = { rat: 'rat_die', bat: 'bat_die', skel: 'skel_die', fou: 'fou_die', lant: 'lant_die', garg: 'garg_die' }[e.kind]; if (ds) Snd.sfx(ds); }
    this.dropCoins(e.x, e.y - 4, e.coins || 1);
    if (e.elite && Math.random() < 0.15) this.dropSouls(e.x, e.y, 1);
    if (!e.boss && !e.golden && this.ps.up.vampire) { this.run.vk = (this.run.vk || 0) + 1; if (this.run.vk >= (this.ps.up.f_sang ? 6 : this.ps.up.f_crocs ? 7 : 12)) { this.run.vk = 0; this.heal(1); this.game.events.emit('toastMini', 'vampire'); } }
    { const wh = (WEAPONS[this.run.weapon] || {}).heal; if (!e.boss && wh && !this.ps.lasso && Math.random() < wh && this.run.hearts < this.run.maxHearts) this.heal(1); }
    if (e.golden) { this.dropSouls(e.x, e.y, 1); Meta.add('golden'); this.game.events.emit('banner', 'Rat doré attrapé !', 'Une âme et une poignée d\'or'); if (e.glow) e.glow.destroy(); }
    if (e.crown) e.crown.destroy();
    for (let i = 0; i < 5; i++) { const w = this.add.image(e.x + Phaser.Math.Between(-6, 6), e.y, 'glow').setTint(0x6ff7d0).setScale(0.12).setBlendMode('ADD').setDepth(31); this.tweens.add({ targets: w, y: w.y - 30 - Math.random() * 20, x: w.x + Phaser.Math.Between(-10, 10), alpha: 0, duration: 700 + Math.random() * 400, onComplete: () => w.destroy() }); }
    if (e.boss) this.bossDefeated(e); else this.shatter(e);
    e.destroy();
    if (!e.boss && this.roomHadEnemies && !this.boss && this.enemies.getChildren().every(o => o.dead || !o.active || o === e || o.golden)) this.roomCleared();
  }
  roomCleared() {
    this.roomHadEnemies = false;
    if (this.cursedPay) { const cp = this.cursedPay; this.cursedPay = null; this.time.delayedCall(700, () => { this.dropCoins(cp.x, cp.y, 10 + this.run.floor * 2); this.grantUpgrade(cp.x, cp.y); }); }
    if (this.ps.up.regen && this.run.hearts < this.run.maxHearts && Math.random() < 0.25) this.time.delayedCall(300, () => { this.heal(1); this.game.events.emit('toastMini', 'regen'); });
    this.time.timeScale = 0.35; this.physics.world.timeScale = 2.5;
    this.time.delayedCall(110, () => { this.time.timeScale = 1; this.physics.world.timeScale = 1; });
    Snd.sfx('clear');
    const t = this.add.text(this.W / 2, 60, 'Salle nettoyée', { fontFamily: FONT, fontSize: '12px', color: '#6ff7d0', stroke: '#0b0a14', strokeThickness: 3 }).setOrigin(0.5).setResolution(4).setDepth(42).setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, y: 54, duration: 250, yoyo: true, hold: 900, onComplete: () => t.destroy() });
  }
  addCombo() {
    this.combo = (this.comboT > 0 ? (this.combo || 0) : 0) + 1; this.comboT = 2.2;
    this.registry.set('combo', this.combo); Meta.max('maxCombo', this.combo);
    if (this.combo % 10 === 0) { Snd.sfx('upgrade'); this.dropCoins(this.player.x, this.player.y - 20, 1 + this.combo / 10); this.game.events.emit('combo', this.combo); }
  }
  hitStop(ms) {
    if (this.stopping) return; this.stopping = true; this.physics.pause();
    this.time.delayedCall(ms, () => { this.stopping = false; if (!this.leaving) this.physics.resume(); });
  }

  // ---------- attaque du joueur ----------
  onAttack(rect, st, back) {
    let pogo = false;
    this.enemies.getChildren().slice().forEach(e => {
      if (e.dead || st.hitSet.has(e) || !hitTest(rect, bodyRect(e))) return;
      st.hitSet.add(e);
      const lowRage = st.up.rage && this.run.hearts <= 1;
      const crit = (st.up.f_bourreau && lowRage) || Math.random() < (st.crit || 0.12), rage = lowRage ? 2 : 1;
      let iced = (st.up.f_glacier && e.frozen > 0 ? 2 : 1) * (st.up.combo ? 1 + Math.min(0.5, (this.combo || 0) * 0.05) : 1);
      if (st.up.elan && this.time.now < (this.elanT || 0)) { iced *= 2; this.elanT = 0; this.boltFx.explode(6, e.x, e.y); }
      if (st.up.eclipse && (this.eclT || 0) <= 0 && !st.echo) { iced *= 3; this.eclT = 8; Snd.sfx('crit'); const r = this.add.image(e.x, e.y, 'glow').setTint(0x9a7aff).setBlendMode('ADD').setDepth(31).setScale(0.4); this.tweens.add({ targets: r, scale: 2.2, alpha: 0, duration: 300, onComplete: () => r.destroy() }); }
      const dir = st.upA || st.down ? (Math.sign(e.x - this.player.x) || st.face) : back ? -st.face : st.face;
      this.hurtEnemy(e, st.dmg * rage * iced * (back ? 0.6 : 1) * (crit ? (st.critX || 2) : 1), dir, st.down || st.upA ? 70 : st.knock, crit);
      this.onHitPowers(e);
      this.addCombo();
      if (st.up.f_midas && Math.random() < 0.3) this.dropCoins(e.x, e.y - 6, 1);
      if (this.run.weapon === 'f_infernal' && !st.lasso) { const ex = e.x, ey = e.y; this.time.delayedCall(40, () => this.boom(ex, ey, 30, st.dmg * 0.3, { fire: true, small: true, skip: e })); }
      if (st.down && !st.echo) { pogo = true; if (st.up.f_seisme) { const ex = e.x, ey = e.y; this.time.delayedCall(30, () => this.boom(ex, ey, 44, Math.max(1.5, st.dmg * 1.6), { fire: true })); } }
    });
    if (!st.hitSet.has('wall')) {
      const hitW = this.breaks.getChildren().some(s => hitTest(rect, s.getBounds()));
      if (hitW) { st.hitSet.add('wall'); this.hitWall(); }
    }
    this.chests.forEach(c => { if (!c.open && hitTest(rect, c.s.getBounds())) this.openChest(c); });
    this.pots.slice().forEach(pt => { if (hitTest(rect, pt.s.getBounds())) { this.breakPot(pt); if (st.down) pogo = true; } });
    this.hazards.getChildren().slice().forEach(h => { if (h.isOrb && hitTest(rect, h.getBounds())) { this.fx.explode(8, h.x, h.y); if (h.g) h.g.destroy(); h.destroy(); Snd.sfx('hit'); if (st.down) pogo = true; } });
    // rebond aussi sur les pics, comme sur un ennemi
    if (st.down && !st.hitSet.has('spk') && this.spikes.some(r => hitTest(rect, r))) { st.hitSet.add('spk'); pogo = true; Snd.sfx('clink2'); }
    if (pogo && !st.echo && !st.hitSet.has('pogo')) { st.hitSet.add('pogo'); this.pogo(); }
  }
  // rebond : frapper vers le bas sur un ennemi relance comme un saut
  pogo() {
    const st = this.ps, p = this.player;
    p.setVelocityY(-350); st.jumps = st.maxJumps; st.airRoll = true; st.jumping = false; st.buf = 0;
    this.dust.explode(8, p.x, p.body.bottom + 4);
    const ring = this.add.image(p.x, p.body.bottom + 6, 'glow').setTint(0x6ff7d0).setBlendMode('ADD').setDepth(31).setScale(0.3, 0.15);
    this.tweens.add({ targets: ring, scaleX: 1.6, scaleY: 0.5, alpha: 0, duration: 260, onComplete: () => ring.destroy() });
    this.tweens.add({ targets: p, scaleX: { from: CHAR_SCALE * 0.85, to: CHAR_SCALE }, scaleY: { from: CHAR_SCALE * 1.2, to: CHAR_SCALE }, duration: 160 });
    Snd.sfx('jump');
    if (st.up.marteau) { const x = p.x, y = p.body.bottom + 8; this.time.delayedCall(20, () => { this.boom(x, y, st.up.f_tonnerre ? 52 : 40, Math.max(1, st.dmg * 0.9), {}); if (st.up.f_tonnerre) this.chainLightning({ x, y }); }); }
  }
  // explosion générique (fusions)
  boom(x, y, r, dmg, o = {}) {
    if (this.dead) return;
    const col = o.ice ? 0x9fdcff : o.fire ? 0xff7a2a : 0xffa040;
    Snd.sfx('boom'); this.cameras.main.shake(o.small ? 60 : o.big ? 300 : 120, o.small ? 0.003 : o.big ? 0.014 : 0.007);
    this.fx.explode(o.small ? 6 : 14, x, y); if (o.fire) this.burnFx.explode(o.small ? 8 : o.big ? 50 : 18, x, y);
    const ring = this.add.image(x, y, 'glow').setTint(col).setBlendMode('ADD').setDepth(31).setScale(0.3);
    this.tweens.add({ targets: ring, scale: r / 18, alpha: 0, duration: o.big ? 500 : 280, onComplete: () => ring.destroy() });
    const core = this.add.image(x, y, 'glow').setTint(0xfff0c0).setBlendMode('ADD').setDepth(31).setScale(r / 50);
    this.tweens.add({ targets: core, alpha: 0, scale: r / 30, duration: 180, onComplete: () => core.destroy() });
    this.enemies.getChildren().slice().forEach(e => {
      if (e === o.skip || e.dead || !e.active || Phaser.Math.Distance.Between(x, y, e.x, e.y) > r) return;
      this.hurtEnemy(e, dmg, Math.sign(e.x - x) || 1, o.small ? 0 : 160, false, !!o.small);
      if (o.fire && e.active && !e.dead) { if (!(e.burn > 0)) e.burnT = 0.5; e.burn = Math.max(e.burn || 0, 3); }
    });
    this.pots.slice().forEach(pt => { if (Math.abs(pt.s.x - x) < r && Math.abs(pt.s.y - y) < r) this.breakPot(pt); });
  }
  // projectile du joueur (boule de feu, éclats de glace, bombe)
  shoot(x, y, vx, vy, o = {}) {
    const b = this.physics.add.image(x, y, o.key || 'orb').setDepth(22).setBlendMode(o.bomb ? 'NORMAL' : 'ADD').setScale(o.scale || 1);
    if (o.tint) b.setTint(o.tint);
    b.body.setAllowGravity(!!o.grav); b.setVelocity(vx, vy); b.born = this.time.now;
    const gl = o.bomb ? null : this.add.image(x, y, 'glow').setTint(o.tint || 0xffffff).setAlpha(0.4).setScale(0.5).setBlendMode('ADD').setDepth(21);
    let ev = null;
    const end = () => {
      if (!b.active) return; const bx = b.x, by = b.y; b.destroy(); if (gl) gl.destroy(); if (ev) ev.remove();
      if (o.boomR) { this.boom(bx, by, o.boomR, o.boomDmg || o.dmg, { fire: !!o.burn }); if (o.bomb) this.bombWalls(bx, by, o.boomR); }
      else this.fx.explode(5, bx, by);
    };
    ev = this.time.addEvent({ delay: 16, loop: true, callback: () => {
      if (!b.active) return ev.remove();
      if (gl) gl.setPosition(b.x, b.y);
      if (o.bomb) b.angle += 12;
      const hitE = this.enemies.getChildren().find(e => !e.dead && e.active && !e.harmless && hitTest(b.getBounds(), bodyRect(e)));
      if (hitE) {
        if (!o.boomR) { this.hurtEnemy(hitE, o.dmg, Math.sign(b.body.velocity.x) || 1, 90); if (hitE.active && !hitE.dead) { if (o.burn) { if (!(hitE.burn > 0)) hitE.burnT = 0.5; hitE.burn = 3; } if (o.freeze && !hitE.boss) { hitE.frozen = 1.4; hitE.setVelocity(0, 0); hitE.setTint(0x9fdcff); this.iceFx.explode(8, hitE.x, hitE.y); } } }
        return end();
      }
      if (this.solidAt(b.x, b.y + (o.grav ? 4 : 0)) || b.x < 0 || b.x > this.W || b.y < -20 || b.y > this.H || this.time.now - b.born > (o.life || 2500)) end();
    } });
    return b;
  }
  fireball(dir, down) {
    const p = this.player, st = this.ps, brasier = st.up.f_brasier;
    this.shoot(p.x + dir * 8, p.y - 2, dir * 210, down ? 120 : 0, { tint: 0xff8a3a, scale: 1.3, dmg: Math.max(1, st.dmg * 1.1), burn: true, boomR: brasier ? 34 : 0, boomDmg: Math.max(1, st.dmg * 1.1) });
    this.burnFx.explode(6, p.x + dir * 8, p.y - 2); Snd.sfx('throw');
  }
  // ---------- consommables (achetés au marchand) ----------
  useBomb() {
    const run = this.run; if (!(run.bombs > 0) || this.dead || this.leaving) { if (!this.dead) Snd.sfx('deny'); return; }
    run.bombs--; Save.save(); const p = this.player, f = this.ps.face;
    this.shoot(p.x + f * 6, p.y - 6, f * 170 + p.body.velocity.x * 0.4, -190, { key: 'bomb', bomb: true, grav: true, scale: 1.5, boomR: 46, dmg: 3, boomDmg: Math.max(3, this.ps.dmg * 2.5), life: 1100 });
    Snd.sfx('throw'); this.syncItems();
  }
  usePotion() {
    const run = this.run; if (!(run.potions > 0) || this.dead || this.leaving) { if (!this.dead) Snd.sfx('deny'); return; }
    if (run.hearts >= run.maxHearts) { Snd.sfx('deny'); this.game.events.emit('say', { text: 'Tu as déjà tous tes cœurs. Garde ta fiole pour plus tard.', dur: 1800 }); return; }
    run.potions--; this.heal(this.ps.up.lune ? 2 : 1);
    const pot = this.add.image(this.player.x, this.player.y - 16, 'potion').setDepth(30).setScale(1.4);
    this.tweens.add({ targets: pot, y: pot.y - 14, alpha: 0, duration: 450, onComplete: () => pot.destroy() });
    this.syncItems();
  }
  // une bombe casse aussi les murs fissurés (et les passages secrets)
  bombWalls(x, y, r) {
    if (!this.breaks.getChildren().some(s => Phaser.Math.Distance.Between(x, y, s.x, s.y) < r + 12)) return;
    this.breakHp = 1; this.hitWall();
  }
  syncItems() {
    const run = this.run || {}, b = run.bombs || 0, pt = run.potions || 0;
    document.body.classList.toggle('hasBomb', b > 0); document.body.classList.toggle('hasPot', pt > 0);
    const bb = document.getElementById('bombb'), pb = document.getElementById('potb');
    if (bb) bb.textContent = 'Bombe ' + b; if (pb) pb.textContent = 'Fiole ' + pt;
  }
  onJump(kind) {
    const up = this.ps.up, p = this.player;
    if (up.f_braise && this.time.now > this.jumpBoomT) { this.jumpBoomT = this.time.now + 220; this.boom(p.x, p.body.bottom - 2, kind === 'ground' ? 30 : 38, Math.max(1, this.ps.dmg * 1.1), { fire: true }); }
    if (up.f_orage && kind !== 'ground') this.chainLightning({ x: p.x, y: p.y });
    if (up.f_ailes && kind === 'air') this.spawnSpectral(this.ps.face);
    if (up.f_comete && kind === 'air') this.fireball(this.ps.face, true);
    if (kind === 'wall') {
      if (up.f_rapace) { this.ps.jumps = this.ps.maxJumps; this.ps.airRoll = true; this.fx.explode(8, p.x, p.y); }
      if (up.f_mur) this.thorns(0.8);
    }
  }
  // ---------- pouvoirs v0.12 ----------
  onHitPowers(e) {
    const up = this.ps.up; if (!e.active || e.dead) return;
    if (up.feu) { if (!(e.burn > 0)) e.burnT = 0.5; e.burn = up.f_fouet && this.ps.lasso ? 5 : 3; }
    if (up.givre && !e.boss && Math.random() < (up.f_glacier ? 0.5 : 0.25)) { e.frozen = 1.3; e.setVelocity(0, 0); e.setTint(0x9fdcff); Snd.sfx('clink2'); this.iceFx.explode(10, e.x, e.y); }
    if (up.foudre && ++this.hitN >= (up.f_eclair || up.f_tempete ? 3 : 4)) { this.hitN = 0; this.time.delayedCall(60, () => this.chainLightning(e)); }
  }
  chainLightning(from) {
    let x = from.x, y = from.y; const hit = new Set();
    const g = this.add.graphics().setDepth(32).setBlendMode('ADD');
    for (let k = 0; k < 3; k++) {
      let best = null, bd = 150;
      this.enemies.getChildren().forEach(o => { if (o.dead || !o.active || hit.has(o)) return; const d = Phaser.Math.Distance.Between(x, y, o.x, o.y); if (d < bd) { bd = d; best = o; } });
      if (!best) break; hit.add(best);
      g.lineStyle(2, 0xfff07a, 1); g.beginPath(); g.moveTo(x, y);
      for (let i = 1; i < 5; i++) g.lineTo(Phaser.Math.Linear(x, best.x, i / 5) + Phaser.Math.Between(-5, 5), Phaser.Math.Linear(y, best.y, i / 5) + Phaser.Math.Between(-5, 5));
      g.lineTo(best.x, best.y); g.strokePath();
      this.boltFx.explode(8, best.x, best.y);
      const tgt = best; x = best.x; y = best.y; this.hurtEnemy(tgt, this.ps.dmg * 0.9, 0, 0, false, true);
    }
    if (hit.size) { Snd.sfx('zap'); this.tweens.add({ targets: g, alpha: 0, duration: 220, onComplete: () => g.destroy() }); } else g.destroy();
  }
  thorns(k = 1) {
    const p = this.player;
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, s = this.add.image(p.x, p.y, 'spike1').setDepth(31).setAngle(a * 180 / Math.PI + 90).setTint(0xdfe4f5); this.tweens.add({ targets: s, x: p.x + Math.cos(a) * 46, y: p.y + Math.sin(a) * 46, alpha: 0, duration: 320, onComplete: () => s.destroy() }); }
    this.enemies.getChildren().slice().forEach(e => { if (!e.dead && e.active && Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y) < 64 * Math.min(1.4, k)) this.hurtEnemy(e, Math.max(2, this.ps.dmg * 2) * k, Math.sign(e.x - p.x) || 1, 220); });
  }
  onRollStart() {
    const up = this.ps.up, p = this.player;
    if (up.sceau) { const f = this.ps.face; [-0.25, 0, 0.25].forEach(a => this.shoot(p.x + f * 6, p.y - 2, Math.cos(a) * 230 * f, Math.sin(a) * 230, { key: 'px', tint: 0xc8f0ff, scale: 3, dmg: Math.max(0.5, this.ps.dmg * 0.5), freeze: true, life: 450 })); Snd.sfx('clink2'); }
    if (up.elan) this.elanT = this.time.now + this.ps.rollDur * 1000 + 1000;
    if (up.f_meteore) this.time.delayedCall(this.ps.rollDur * 1000, () => { if (!this.dead && !this.leaving) this.boom(this.player.x, this.player.y, 44, Math.max(1.5, this.ps.dmg * 1.6), {}); });
    if (up.f_tornade) { const sp = this.add.image(p.x, p.y, 'slash').setBlendMode('ADD').setDepth(23).setScale(1.6).setAlpha(0.9); this.tornado = sp; this.tweens.add({ targets: sp, angle: 720, duration: this.ps.rollDur * 1000, onComplete: () => { sp.destroy(); if (this.tornado === sp) this.tornado = null; } }); }
    if (up.poudre) {
      const x = p.x, y = p.body.bottom - 3, b = this.add.image(x, y, 'bomb').setDepth(19);
      this.tweens.add({ targets: b, scale: { from: 1, to: 1.3 }, duration: 90, yoyo: true, repeat: 2 });
      this.time.delayedCall(450, () => {
        b.destroy(); if (this.dead) return;
        if (up.f_dragon) { this.boom(x, y - 6, 74, Math.max(2.5, this.ps.dmg * 2.6), { fire: true, big: true }); return; }
        Snd.sfx('boom'); this.cameras.main.shake(140, 0.008); this.fx.explode(14, x, y - 6); this.burnFx.explode(16, x, y - 6);
        const ring = this.add.image(x, y - 6, 'glow').setTint(0xffa040).setBlendMode('ADD').setDepth(31).setScale(0.4); this.tweens.add({ targets: ring, scale: 2.6, alpha: 0, duration: 300, onComplete: () => ring.destroy() });
        this.enemies.getChildren().slice().forEach(e => { if (!e.dead && e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) < 46) this.hurtEnemy(e, Math.max(1.5, this.ps.dmg * 1.8), Math.sign(e.x - x) || 1, 200); });
        this.pots.slice().forEach(pt => { if (Math.abs(pt.s.x - x) < 40 && Math.abs(pt.s.y - y) < 30) this.breakPot(pt); });
      });
    }
  }
  makeFamiliar() {
    if (!this.ps.up.familier || (this.fam && this.fam.active)) return;
    const p = this.player;
    this.fam = this.add.sprite(p.x - 14, p.y - 18, 'fam0').setDepth(22).setScale(CHAR_SCALE); this.famT = 1;
    this.famG = this.add.image(p.x, p.y, 'glow').setTint(0xb05cff).setAlpha(0.3).setScale(0.6).setBlendMode('ADD').setDepth(21);
  }
  updatePowers(dt) {
    const st = this.ps, p = this.player;
    if (st.up.aura && !this.dead) {
      const R = st.up.f_sanctuaire ? 56 : 40;
      if (!this.auraG || !this.auraG.active) { this.auraG = this.add.image(p.x, p.y, 'glow').setTint(0xffd76a).setAlpha(0.18).setBlendMode('ADD').setDepth(19); this.auraT = 1; }
      this.auraG.setPosition(p.x, p.y).setScale(R / 20 * (0.95 + Math.sin(this.time.now / 300) * 0.05));
      // cercle léger qui montre la portée de l'aura, avec quelques étincelles qui tournent
      if (!this.auraR || !this.auraR.active) this.auraR = this.add.graphics().setDepth(19).setBlendMode('ADD');
      { const t = this.time.now / 1000, g = this.auraR.clear(), pul = 0.5 + Math.sin(t * 3) * 0.12;
        g.lineStyle(1.5, 0xffd76a, 0.42 * pul + 0.12).strokeCircle(p.x, p.y, R);
        g.lineStyle(1, 0xfff2b0, 0.18).strokeCircle(p.x, p.y, R - 3);
        for (let i = 0; i < 6; i++) { const a = t * 1.4 + i * Math.PI / 3; g.fillStyle(0xfff2b0, 0.7).fillCircle(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, 1.2); } }
      this.auraT -= dt;
      if (this.auraT <= 0) {
        // l'aura brûle doucement : un peu de dégâts toutes les 0,6 s, avec une étincelle dorée sur chaque ennemi touché
        this.auraT = 0.6; let hit = false; const dmg = (st.dmg || 1) * (st.up.f_sanctuaire ? 0.6 : 0.35);
        this.enemies.getChildren().slice().forEach(e => { if (!e.dead && e.active && !e.harmless && Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y) < R + 6) { hit = true; this.boltFx.explode(4, e.x, e.y - 4); this.hurtEnemy(e, dmg, 0, 0, false, true); } });
        if (hit) { Snd.sfx('tick'); this.tweens.add({ targets: this.auraG, alpha: { from: 0.5, to: 0.18 }, duration: 300 }); }
      }
    }
    else if (this.auraR && this.auraR.active) this.auraR.clear();
    if (this.tornado && this.tornado.active) this.tornado.setPosition(p.x, p.y);
    if (st.up.eclipse) {
      const was = (this.eclT || 0) > 0; this.eclT = (this.eclT === undefined ? 0 : this.eclT) - dt;
      if (!this.eclG || !this.eclG.active) this.eclG = this.add.image(p.x, p.y, 'glow').setTint(0x9a7aff).setBlendMode('ADD').setDepth(19).setAlpha(0);
      this.eclG.setPosition(p.x, p.y).setAlpha(this.eclT <= 0 ? 0.35 + Math.sin(this.time.now / 120) * 0.1 : 0).setScale(0.9);
      if (was && this.eclT <= 0) Snd.sfx('select');
    }
    if ((st.up.f_givrage || st.up.f_tornade) && st.rolling > 0 && st.rollHit) {
      const r = st.up.f_tornade ? new Phaser.Geom.Rectangle(p.x - 30, p.y - 26, 60, 46) : bodyRect(p);
      this.enemies.getChildren().slice().forEach(e => {
        if (e.dead || !e.active || st.rollHit.has(e) || !hitTest(r, bodyRect(e))) return;
        st.rollHit.add(e);
        if (st.up.f_tornade) { this.hurtEnemy(e, st.dmg * 1.1, Math.sign(e.x - p.x) || 1, 180); this.onHitPowers(e); }
        if (st.up.f_givrage && e.active && !e.dead) { if (!e.boss) { e.frozen = 1.8; e.setVelocity(0, 0); e.setTint(0x9fdcff); } this.iceFx.explode(10, e.x, e.y); Snd.sfx('clink2'); if (!st.up.f_tornade) this.hurtEnemy(e, st.dmg * 0.5, 0, 0, false, true); }
      });
    }
    if (st.up.ruee && st.rolling > 0 && st.rollHit) {
      const r = bodyRect(p);
      this.enemies.getChildren().slice().forEach(e => { if (!e.dead && e.active && !st.rollHit.has(e) && hitTest(r, bodyRect(e))) { st.rollHit.add(e); this.hurtEnemy(e, st.dmg * 0.8, st.face, 160); this.onHitPowers(e); } });
    }
    if (this.fam && this.fam.active) {
      const f = this.fam, tx = p.x - st.face * 16, ty = p.y - 20 + Math.sin(this.time.now / 220) * 3;
      f.x += (tx - f.x) * Math.min(1, dt * 5); f.y += (ty - f.y) * Math.min(1, dt * 5); f.setFlipX(st.face < 0);
      f.setTexture(Math.floor(this.time.now / 120) % 2 ? 'fam0' : 'fam1'); this.famG.setPosition(f.x, f.y);
      this.famT -= dt;
      if (this.famT <= 0 && !this.dead) {
        let best = null, bd = 190;
        this.enemies.getChildren().forEach(e => { if (e.dead || !e.active || e.harmless) return; const d = Phaser.Math.Distance.Between(f.x, f.y, e.x, e.y); if (d < bd) { bd = d; best = e; } });
        this.famT = best ? (st.up.f_nuee ? 0.6 : 1.3) : 0.3;
        if (best) {
          const a = Phaser.Math.Angle.Between(f.x, f.y, best.x, best.y), b = this.physics.add.image(f.x, f.y, 'orb').setTint(0xd8a8ff).setBlendMode('ADD').setDepth(22).setScale(0.8);
          b.body.setAllowGravity(false); b.setVelocity(Math.cos(a) * 240, Math.sin(a) * 240); Snd.sfx('bat_flap');
          const ev = this.time.addEvent({ delay: 16, loop: true, callback: () => {
            if (!b.active) return ev.remove();
            const hitE = this.enemies.getChildren().find(e => !e.dead && e.active && hitTest(b.getBounds(), bodyRect(e)));
            if (hitE) { this.hurtEnemy(hitE, 1, Math.sign(b.body.velocity.x) || 1, 60); this.fx.explode(5, b.x, b.y); b.destroy(); return ev.remove(); }
            if (this.solidAt(b.x, b.y) || b.x < 0 || b.x > this.W || b.y < 0 || b.y > this.H) { this.fx.explode(4, b.x, b.y); b.destroy(); ev.remove(); }
          } });
        }
      }
    }
  }
  breakPot(pt) {
    this.pots.splice(this.pots.indexOf(pt), 1); this.rs.p.push(pt.i);
    this.fx.explode(12, pt.s.x, pt.s.y - 6); Snd.sfx('break'); pt.s.destroy();
    this.dropCoins(pt.s.x, pt.s.y - 8, Phaser.Math.Between(1, 3));
    if (pt.d.potion) this.heal(1);
  }
  spawnSpectral(dir) {
    const p = this.player, f = dir || this.ps.face;
    const s = this.physics.add.image(p.x + f * 8, p.y - 2, 'spectral').setDepth(21).setFlipX(f < 0).setBlendMode('ADD');
    s.body.setAllowGravity(false); s.setVelocityX(f * 260);
    const hit = new Set();
    const ev = this.time.addEvent({ delay: 16, loop: true, callback: () => {
      if (!s.active) return ev.remove();
      this.enemies.getChildren().slice().forEach(e => { if (!e.dead && !hit.has(e) && hitTest(s.getBounds(), bodyRect(e))) { hit.add(e); this.hurtEnemy(e, this.ps.dmg * 0.8, f); } });
      if (this.solidAt(s.x + f * 6, s.y) || s.x < 0 || s.x > this.W) { this.fx.explode(6, s.x, s.y); s.destroy(); ev.remove(); }
    } });
    Snd.sfx('throw');
  }
  hitWall() {
    this.breakHp--; this.cameras.main.shake(80, 0.004); Snd.sfx('hit');
    this.breaks.getChildren().forEach(s => { s.setTintFill(0xffffff); this.time.delayedCall(60, () => s.active && s.clearTint()); this.fx.explode(3, s.x, s.y); });
    if (this.breakHp <= 0) {
      this.breaks.getChildren().slice().forEach(s => { this.fx.explode(12, s.x, s.y); s.destroy(); });
      this.rs.b = 1; Snd.sfx('break'); this.cameras.main.shake(200, 0.008);
      if (this.room.secret !== undefined) {
        const sid = this.room.ex[this.room.secret]; this.run.rooms[sid] = this.run.rooms[sid] || { k: [], c: [] };
        const sanct = this.fl.rooms[sid].type === 'sanctum';
        Snd.sfx('upgrade'); this.game.events.emit('banner', sanct ? 'Un passage oublié…' : 'Passage secret', sanct ? 'Une lumière céleste filtre derrière le mur' : 'Une salle cachée apparaît sur la carte'); if (!sanct) Meta.add('secrets'); Save.save();
      }
    }
  }
  // coffre maudit : une embuscade d'élites, puis un pouvoir si tu survis
  openCursed(c) {
    c.open = true; this.rs.c.push(c.i); c.s.setTexture('chestOpen').setTint(0x6a3a4a); if (c.g) c.g.destroy();
    Snd.sfx('roar'); Snd.sfx('slam'); this.cameras.main.shake(300, 0.01); this.cameras.main.flash(200, 120, 0, 30);
    this.game.events.emit('banner', 'Coffre maudit !', 'Survis, et son trésor est à toi');
    const TH = this.TH, kinds = ['skel', 'fou', 'bat', 'rat'].filter(k => TH.mix[k] > 0.1);
    for (let i = 0; i < 3; i++) this.time.delayedCall(250 + i * 250, () => {
      if (this.dead) return; const k = kinds[i % kinds.length], x = Phaser.Math.Clamp(c.s.x + (i - 1) * 60, 40, this.W - 40);
      const m = this.spawnEnemy({ kind: k, elite: true, x, y: k === 'bat' ? 40 : FLY - 14 }, undefined); m.coins = 3; this.fx.explode(12, x, m.y);
    });
    this.cursedPay = { x: c.s.x, y: c.s.y - 14 }; this.roomHadEnemies = true;
    this.time.delayedCall(400, () => this.lockRoom());
  }
  openChest(c) {
    if (c.d.cursed && !c.open) return this.openCursed(c);
    c.open = true; this.rs.c.push(c.i); c.s.setTexture(c.d.small ? 'chestSOpen' : 'chestOpen'); if (c.g) c.g.destroy(); if (c.s.ray) c.s.ray.destroy();
    Snd.sfx('chest'); this.fx.explode(c.d.small ? 8 : 16, c.s.x, c.s.y - 8);
    if (c.d.coins > 0) this.dropCoins(c.s.x, c.s.y - 12, c.d.coins);
    const item = c.d.rare ? 'up' : c.d.item;
    if (item === 'potion') {
      const pot = this.add.image(c.s.x, c.s.y - 14, 'potion').setDepth(30);
      this.tweens.add({ targets: pot, y: pot.y - 16, duration: 400, onComplete: () => { pot.destroy(); this.heal(1); } });
    } else if (item === 'up') this.time.delayedCall(350, () => this.grantUpgrade(c.s.x, c.s.y - 14));
  }
  grantUpgrade(x, y) {
    if (this.dead) return;
    const run = this.run, R = rngOf(run.seed, run.floor, run.room, 'loot', run.ups.length);
    const id = rollPower(R, run), u = UPG[id];
    applyPower(run, id); Meta.add('chests'); Save.save();
    // roulette : la partie se met en pause le temps qu'elle tourne
    this.ps.atk = 0; this.slash.setVisible(false); this.slash2.setVisible(false);
    this.scene.pause();
    this.scene.launch('Roulette', { final: id, back: 'Game' });
    this.events.once('resume', () => {
      this.refreshStats(); this.ps.hearts = run.hearts; this.makeOrbs();
      this.game.events.emit('toast', id);
      const g = this.add.image(this.player.x, this.player.y - 20, 'ic_' + id).setDepth(30);
      this.tweens.add({ targets: g, y: this.player.y, alpha: 0, duration: 400, onComplete: () => g.destroy() });
      this.fx.explode(14, this.player.x, this.player.y);
    });
  }
  heal(n) {
    const run = this.run; const before = run.hearts;
    run.hearts = Math.min(run.maxHearts, run.hearts + n); this.ps.hearts = run.hearts;
    if (run.hearts > before) { Snd.sfx('heal'); this.fx.explode(12, this.player.x, this.player.y); }
    else this.dropCoins(this.player.x, this.player.y - 10, 5);
    Save.save();
  }

  // ---------- pièces ----------
  makeCoin(x, y, vx, vy) {
    const c = this.physics.add.image(x, y, 'coin').setDepth(18);
    this.pickups.add(c);
    c.setVelocity(vx, vy).setBounce(0.45).setDragX(60).setScale(CHAR_SCALE); c.body.setSize(6, 6);
    c.kind = 'coin'; c.born = this.time.now; c.val = 1;
    return c;
  }
  dropCoins(x, y, n) {
    // v0.21 : environ 35 % de pièces en moins (flo en avait trop en fin de partie)
    n = Math.floor(n * 0.65 + Math.random()); if (n <= 0) return;
    if (this.ps.up.aimant) n = Math.ceil(n * (this.ps.up.f_midas ? 2 : 1.5));
    if (this.ps.up.chance) n = Math.ceil(n * 1.25);
    const count = Math.min(n, 24), val = Math.ceil(n / count);
    for (let i = 0; i < count; i++) { const c = this.makeCoin(x, y, Phaser.Math.Between(-90, 90), Phaser.Math.Between(-220, -90)); c.val = val; }
  }
  collect(o) {
    if (!o.active || o.taken) return;
    if (o.kind === 'coin' && this.time.now - o.born > 250) {
      o.taken = true; Save.data.coins += o.val; Meta.max('richest', Save.data.coins); Snd.sfx('coin'); o.destroy();
    }
  }
  updatePickups() {
    const p = this.player, mag = this.ps.up.aimant ? 90 : 40;
    this.pickups.getChildren().forEach(c => {
      if (this.time.now - c.born < 600 && !c.pile) return;
      const d = Phaser.Math.Distance.Between(c.x, c.y, p.x, p.y);
      if (d < mag || this.time.now - c.born > 1600 || (c.pile && this.rs.b)) {
        if (c.pile && !this.rs.b) return;
        c.body.setAllowGravity(false);
        const a = Math.atan2(p.y - c.y, p.x - c.x); c.setVelocity(Math.cos(a) * 240, Math.sin(a) * 240);
      }
    });
  }

  // ---------- dégâts subis ----------
  hurtPlayer(src) {
    const st = this.ps; if (st.inv > 0 || this.dead || this.leaving || Save.data.god) return;
    const run = this.run;
    if (run.shield) {
      run.shield = false; st.inv = 1.0; Snd.sfx('break'); this.cameras.main.shake(120, 0.008);
      if (st.up.f_bastion) this.time.delayedCall(0, () => this.thorns(1.6));
      const ring = this.add.image(this.player.x, this.player.y, 'glow').setTint(0x7fd6ff).setBlendMode('ADD').setDepth(31);
      this.tweens.add({ targets: ring, scale: 2.5, alpha: 0, duration: 400, onComplete: () => ring.destroy() });
      Save.save(); return;
    }
    if (st.climb) { st.climb = null; this.player.body.setAllowGravity(true); }
    run.floorHit = true; run.hearts--; st.hearts = run.hearts; this.combo = 0; this.comboT = 0; this.registry.set('combo', 0);
    if (st.up.nova) this.time.delayedCall(0, () => { const p = this.player; const r = this.add.image(p.x, p.y, 'glow').setTint(0x6ff7d0).setBlendMode('ADD').setDepth(31).setScale(0.3); this.tweens.add({ targets: r, scale: 9, alpha: 0, duration: 450, onComplete: () => r.destroy() }); this.enemies.getChildren().slice().forEach(e => { if (!e.dead && e.active) this.hurtEnemy(e, 2, 0, 0, false, true); }); });
    st.inv = st.up.f_lune ? 2.8 : st.up.f_ombre ? 2.4 : st.up.voile ? 2.2 : 1.1; st.atk = 0; st.rolling = 0; if (st.up.epines) this.time.delayedCall(0, () => this.thorns()); this.player.angle = 0; this.slash.setVisible(false);
    const dir = this.player.x < src.x ? -1 : 1;
    this.player.setVelocity(dir * 160, -200); st.lock = 0.25;
    this.cameras.main.shake(160, 0.012); this.cameras.main.flash(90, 120, 0, 20);
    Snd.sfx('hurt'); this.hitStop(90);
    if (run.hearts <= 0 && hasUp(run, 'seconde') && !run.revived) {
      run.revived = true; run.hearts = st.up.f_phenix ? run.maxHearts : Math.min(st.up.f_lune ? 3 : 2, run.maxHearts);
      if (st.up.f_phenix) this.time.delayedCall(0, () => { this.boom(this.player.x, this.player.y, 130, Math.max(5, st.dmg * 5), { fire: true, big: true }); this.game.events.emit('banner', 'Cœur de phénix !', 'Tu renais de tes cendres'); }); st.hearts = run.hearts; st.inv = 2.2;
      this.cameras.main.flash(500, 111, 247, 208); Snd.sfx('heal'); Snd.sfx('upgrade');
      this.fx.explode(30, this.player.x, this.player.y);
      this.game.events.emit('banner', 'Seconde chance !', 'Tu te relèves');
    } else if (run.hearts <= 0) this.die(src);
    Save.save();
  }
  die(src) {
    if (this.run.arena && this.arenaLose) return this.arenaLose();
    this.dead = true; document.body.classList.remove('ladder');
    const p = this.player; p.setTint(0xff4060); p.setVelocity(0, -220); p.body.checkCollision.none = false;
    Snd.stop(); Snd.sfx('die'); { const bt = document.querySelector('button.a'); if (bt) bt.textContent = 'Épée'; }
    const d = Save.data, floor = this.run.floor;
    const by = src && (src.bname || src.label) || 'le château';
    d.lostCoins = d.coins; d.coins = 0;
    d.lastRun = Object.assign({ floor, record: floor > (d.prevBest || 0), coins: d.lostCoins, ups: this.run.ups.length }, this.run.st || {});
    d.deaths++; d.lastDeath = { floor, by, boss: !!(src && src.bname) }; d.best = Math.max(d.best, floor); d.run = null; Save.save();
    this.tweens.add({ targets: p, angle: 540, alpha: 0.3, duration: 1200 });
    this.time.delayedCall(1500, () => { this.scene.stop('UI'); this.scene.start('Death', { floor, by }); });
  }

  // rayons de lumière sous les fenêtres + poussière qui flotte (v0.21)
  ambientFx(info, TH, gold) {
    if (!this.textures.exists('shaft')) {
      const cv = this.textures.createCanvas('shaft', 32, 128), x = cv.getContext();
      for (let y = 0; y < 128; y++) { const a = 0.55 * (1 - y / 128) ** 1.4, w = 10 + y * 0.17; const g = x.createLinearGradient(16 - w, 0, 16 + w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, y, 32, 1); }
      cv.refresh();
    }
    const wins = info.decor.filter(d => d.k === 'window');
    wins.forEach((d, i) => {
      const k = d.key || 'window', col = k === 'stained' ? 0xff8a6a : k === 'window' ? TH.glow : 0x9aa8ff;
      const sh = this.add.image(d.x, d.y - 4, 'shaft').setOrigin(0.5, 0).setTint(col).setBlendMode('ADD').setDepth(3).setAlpha(0.16).setAngle(i % 2 ? 9 : -9);
      sh.setDisplaySize(30, Math.max(40, FLY - d.y + 8));
      this.tweens.add({ targets: sh, alpha: { from: 0.16, to: 0.32 }, duration: 2400 + i * 400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
    const W = this.W;
    this.motes = this.add.particles(0, 0, 'px', {
      x: { min: 0, max: W }, y: { min: 20, max: FLY - 6 }, speedX: { min: -5, max: 5 }, speedY: { min: -6, max: 3 },
      lifespan: 5200, scale: { start: 0.7, end: 0.35 }, alpha: { onEmit: () => 0, onUpdate: (pt, k, t) => Math.sin(t * Math.PI) * 0.45 }, tint: gold ? [0xffd76a, 0xfff0c0] : [TH.glow, 0xc8c0e8],
      frequency: 260, blendMode: 'ADD', maxAliveParticles: 30
    }).setDepth(25);
  }
  // ---------- boss ----------
  spawnBoss() {
    const kind = this.fl.bossKind, f = this.run.floor, hs = 1 + 0.15 * (f - 1);
    const fromL = this.room.ex.L !== undefined;
    const x = fromL ? this.W - 70 : 70;
    let e;
    // corps physique invisible ; l'apparence est un pantin articulé (bosses.js)
    const mk = (w, h) => { const o = this.physics.add.sprite(x, FLY - h / 2 - 2, 'px').setVisible(false); this.enemies.add(o); o.body.setSize(w, h, true); return o; };
    const mega = this.fl.bossMega;
    if (kind === 'geolier') { e = mk(40, 76); e.hp = 70 + 14 * f; }
    else if (kind === 'ratroi') { e = mk(54, 26); e.hp = 26 * hs; }
    else if (kind === 'cuisinier') { e = mk(30, 58); e.hp = 60 + 12 * f; }
    else if (kind === 'roi') { e = mk(18, 40); e.hp = 80 + 12 * f; }
    else if (typeof BOSS3 !== 'undefined' && BOSS3[kind]) { e = mk(BOSS3[kind].w, BOSS3[kind].h); e.hp = BOSS3[kind].hp; }
    else { e = mk(22, 50); e.hp = 30 * hs; }
    e.bname = this.fl.bossName; e.skin = this.fl.bossSkin;
    e.ai = (typeof BOSS_AI !== 'undefined' && BOSS_AI[e.skin]) || null;
    if (e.ai && BOSS_HP[f] && !(typeof BOSS3 !== 'undefined' && BOSS3[kind])) e.hp = BOSS_HP[f];
    e.agg = 1 + Math.max(0, f - 3) * 0.04;
    e.setDepth(19); e.boss = true; e.kind = kind; e.maxhp = e.hp; e.state = 'intro'; e.st = 1.6; e.face = fromL ? -1 : 1; e.coins = this.run.arena ? 0 : 25 + f * 3; e.t = 0; e.kb = 0; e.cd = 0;
    e.state = 'sleep'; e.st = 99;
    this.boss = e; this.minions = [];
    e.rig = makeBossRig(this, e);
    if (kind === 'cuisinier') e.rig.sc = 1.6;
    if (kind === 'roi') { e.rig.sc = 1.05; e.rig.dy = -40; this.throne = this.add.image(x, FLY, 'throne').setOrigin(0.5, 1).setScale(2).setDepth(8); this.throne.setFlipX(e.face < 0); }
    e.rig.update(0.016);
    if (this.decorateBoss) this.decorateBoss(e);
    this.b3dim = null; if (BOSS3[kind]) this.bossInit3(e);
    e.once('destroy', () => e.rig.destroy(true));
    this.bossEntrance(e);
  }
  // Entrée du boss : la salle est plongée dans le noir, les braseros s'allument de toi jusqu'à lui
  bossEntrance(e) {
    const W = this.W, from = this.spawnPt.x, bx = e.x, dir = Math.sign(bx - from) || 1;
    e.harmless = true;
    this.bossDark = this.add.rectangle(W / 2, this.H / 2, W, this.H, 0x05040a, 0.7).setDepth(34);
    const xs = []; for (let x = from + dir * 34; dir > 0 ? x < bx - 46 : x > bx + 46; x += dir * 40) xs.push(x);
    const big = [Phaser.Math.Clamp(bx - 40, 30, W - 30), Phaser.Math.Clamp(bx + 40, 30, W - 30)];
    const braz = xs.map(x => ({ x, s: this.add.image(x, FLY, 'brazier').setOrigin(0.5, 1).setDepth(4) }));
    const bigB = big.map(x => ({ x, big: true, s: this.add.image(x, FLY, 'brazierBig').setOrigin(0.5, 1).setDepth(4) }));
    const ignite = (b) => {
      if (b.lit) return; b.lit = true;
      const y = FLY - (b.big ? 30 : 22), sc = b.big ? 2.4 : 1.6, col = b.big ? 0xff4a3a : 0xff9a3a;
      const fl = this.add.image(b.x - 0.5, y, 'flame').setDepth(5).setOrigin(0.5, 1).setScale(0);
      const gl = this.add.image(b.x, y - 4, 'glow').setTint(col).setAlpha(0).setScale(b.big ? 2.8 : 1.9).setBlendMode('ADD').setDepth(36);
      this.tweens.add({ targets: fl, scale: sc, duration: 180, ease: 'Back.Out', onComplete: () => this.tweens.add({ targets: fl, scaleX: { from: sc * 0.85, to: sc * 1.15 }, scaleY: { from: sc * 0.9, to: sc * 1.25 }, duration: 120 + Math.random() * 100, yoyo: true, repeat: -1 }) });
      this.tweens.add({ targets: gl, alpha: 0.55, duration: 200, onComplete: () => this.tweens.add({ targets: gl, alpha: { from: 0.4, to: 0.6 }, duration: 150 + Math.random() * 120, yoyo: true, repeat: -1 }) });
      if (b.big) fl.setTint(0xff7060);
      this.fx.emitParticleAt(b.x, y - 6, b.big ? 14 : 6);
      Snd.sfx('torch');
      if (this.bossDark) this.bossDark.alpha = Math.max(0.25, this.bossDark.alpha - (b.big ? 0.12 : 0.05));
    };
    this.bossLights = braz.concat(bigB);
    let hb = 0; this.heartT = this.time.addEvent({ delay: 780, loop: true, callback: () => { if (++hb < 12 && e.state === 'sleep') Snd.sfx('heartbeat'); } });
    braz.forEach((b, i) => this.time.delayedCall(700 + i * 300, () => e.state === 'sleep' && ignite(b)));
    const tEnd = 700 + braz.length * 300 + 350;
    this.time.delayedCall(tEnd, () => { if (e.state === 'sleep') { bigB.forEach(ignite); this.cameras.main.shake(260, 0.006); } });
    this.time.delayedCall(tEnd + 700, () => this.wakeBoss(e));
  }
  wakeBoss(e) {
    if (!e.active || e.state !== 'sleep') return;
    (this.bossLights || []).forEach(b => { if (!b.lit) { b.lit = true; const fl = this.add.image(b.x, FLY - (b.big ? 30 : 22), 'flame').setOrigin(0.5, 1).setScale(b.big ? 2.4 : 1.6).setDepth(5); } });
    if (this.heartT) this.heartT.remove();
    e.harmless = false; e.state = 'intro'; e.st = 1.6;
    if (typeof markBossSeen === 'function') markBossSeen(e.skin || e.kind);
    const kind = e.kind, f = this.run.floor;
    if (this.bossDark) { this.tweens.add({ targets: this.bossDark, alpha: 0, duration: 900, onComplete: () => this.bossDark && this.bossDark.destroy() }); }
    this.cameras.main.flash(200, 255, 60, 40); this.cameras.main.shake(600, 0.008);
    Snd.sfx(BOSS3[kind] ? BOSS3[kind].roar : kind === 'ratroi' ? 'rr_screech' : kind === 'bourreau' ? 'bo_laugh' : 'ge_roar'); Snd.sfx('roar');
    Snd.play(this.fl.bossMega ? 'mega' : 'boss', f);
    this.registry.set('boss', { name: e.bname, hp: e.hp, max: e.maxhp });
    const epi = e.deco && e.deco.epi;
    this.game.events.emit('banner', e.bname, this.fl.bossFinal ? 'Le maître du château' : epi ? epi + ' — étage ' + f : this.fl.bossMega ? 'Grand gardien — ' + this.TH.name : 'Gardien de l\'étage ' + f);
  }
  seal(on, hidden) {
    const ex = this.room.ex, w = this.info.w, cx = this.info.cx;
    const put = (x, y) => { if (!on) return this.layer.removeTileAt(x, y); const t = this.layer.putTileAt(0, x, y); if (hidden) t.setAlpha(0); };
    if (ex.L !== undefined) for (let y = FL - 4; y < FL; y++) put(0, y);
    if (ex.R !== undefined) for (let y = FL - 4; y < FL; y++) put(w - 1, y);
    if (ex.U !== undefined) for (let x = cx - 2; x <= cx + 1; x++) put(x, 0);
    if (ex.D !== undefined) for (let x = cx - 2; x <= cx + 1; x++) for (let y = FL; y < RH; y++) put(x, y);
  }
  faceTo(e) { const d = Math.sign(this.player.x - e.x) || 1; e.face = d; e.setFlipX(e.kind === 'ratroi' ? d < 0 : d > 0); if (e.kind !== 'ratroi') e.setFlipX(d < 0); }
  tele(e, s) { e.setTint(0xff5050); this.time.delayedCall(s * 1000, () => e.active && e.clearTint()); }
  shock(x, dir, spd = 150) {
    const s = this.physics.add.image(x, FLY - 6, 'shock').setDepth(21);
    this.hazards.add(s); s.body.setAllowGravity(false); s.setVelocityX(dir * spd); s.hurts = true; s.label = 'une onde de choc'; s.isShock = true; s.dir = dir;
    if (dir < 0) s.setFlipX(true);
  }
  throwKey(e, vx, vy) {
    const k = this.physics.add.image(e.x, e.y - 20, 'key').setDepth(21);
    this.hazards.add(k); k.body.setAllowGravity(true); k.setVelocity(vx, vy); k.setAngularVelocity(600); k.hurts = true; k.label = 'une clé volante'; k.fall = true;
    Snd.sfx('throw');
  }
  dropRock(x) {
    const mark = this.add.image(x, FLY - 2, 'glow').setTint(0xff3b3b).setAlpha(0.6).setScale(0.6, 0.25).setDepth(15);
    this.fx.explode(3, x, 18);
    this.time.delayedCall(700, () => {
      mark.destroy(); if (!this.boss || this.dead) return;
      const r = this.physics.add.image(x, 20, 'rock').setDepth(21); this.hazards.add(r); r.body.setAllowGravity(true); r.hurts = true; r.label = 'un éboulement'; r.fall = true;
    });
  }
  lob(x, y, vx, vy, key) {
    const o = this.physics.add.image(x, y, key).setDepth(21); this.hazards.add(o); o.body.setAllowGravity(true);
    o.setVelocity(vx, vy); o.hurts = true; o.fall = true; o.lava = key === 'stew'; o.label = o.lava ? 'du ragoût brûlant' : 'une boule de feu';
    o.setScale(1.4); o.setAngularVelocity(300);
    const g = this.add.image(x, y, 'glow').setTint(0xff6a2a).setAlpha(0.5).setScale(0.7).setBlendMode('ADD').setDepth(20); o.g = g;
  }
  puddle(x) {
    const pd = this.physics.add.image(x, FLY - 3, 'puddle').setDepth(12).setScale(1.3); this.hazards.add(pd); pd.body.setAllowGravity(false); pd.hurts = true; pd.label = 'une flaque de ragoût'; pd.isPuddle = true;
    pd.body.setSize(22, 4);
    this.tweens.add({ targets: pd, alpha: 0, delay: 2200, duration: 500, onComplete: () => pd.destroy() });
  }
  firePillar(x, tint, label) {
    if (x < 10 || x > this.W - 10 || !this.boss) return;
    const f = this.physics.add.image(x, FLY, 'fireb').setOrigin(0.5, 1).setDepth(21).setScale(1.2, 0.1); this.hazards.add(f); f.body.setAllowGravity(false); f.hurts = true; f.label = label || 'les flammes du démon'; f.isPuddle = true;
    if (tint) f.setTint(tint);
    this.tweens.add({ targets: f, scaleY: 1.3, duration: 120, yoyo: true, hold: 260, onUpdate: () => f.body && f.body.setSize(10, 40 * f.scaleY / 1.2) && f.body.reset(f.x, f.y), onComplete: () => f.destroy() });
    this.fx.explode(5, x, FLY - 4); Snd.sfx('torch');
  }
  summon(kind, n) {
    this.minions = this.minions.filter(m => m.active && !m.dead);
    for (let i = 0; i < n && this.minions.length < 4; i++) {
      const x = i % 2 ? 40 : this.W - 40;
      const m = this.spawnEnemy({ kind, x, y: kind === 'bat' ? 30 : FLY - 14 }, undefined);
      m.coins = 0; if (kind === 'bat') m.state = 'fly';
      this.minions.push(m); this.fx.explode(10, x, m.y);
    }
  }
  updateBoss(e, dt) {
    const p = this.player, dx = p.x - e.x, adx = Math.abs(dx), b = e.body;
    const ph2 = e.hp < e.maxhp * 0.5, sp = ph2 ? 1.3 : 1;
    if (e.crown) e.crown.setPosition(e.x + (e.flipX ? -17 : 17), e.y - 22);
    e.st -= dt * sp;
    const onG = b.blocked.down;
    if (e.rig) e.rig.update(dt);
    if (this.updBossDeco) this.updBossDeco(e, dt);
    if (this.b3pre) this.b3pre(e, dt);
    if (e.state === 'sleep') { e.setVelocityX(0); return; }
    if (this.dead) { e.setVelocityX(0); return; }
    if (e.ai && this['ai_' + e.ai]) return this['ai_' + e.ai](e, dt, { p, dx, adx, b, ph2, sp: sp * (e.agg || 1), onG });
    if (e.kind === 'ratroi') {
      switch (e.state) {
        case 'intro': case 'idle': e.setVelocityX(0); this.faceTo(e);
          if (e.st <= 0) { const r = Math.random(); if (r < 0.45) { e.state = 'wind'; e.st = 0.55; this.tele(e, 0.55); Snd.sfx('roar'); } else if (r < 0.75) { e.state = 'leap'; e.st = 0.3; } else { e.state = 'summon'; e.st = 0.6; } } break;
        case 'wind': e.setVelocityX(-e.face * 20); if (e.st <= 0) { e.state = 'charge'; e.st = 3; } break;
        case 'charge': e.setVelocityX(e.face * 230 * sp);
          if ((b.blocked.left && e.face < 0) || (b.blocked.right && e.face > 0) || e.st <= 0) { this.cameras.main.shake(250, 0.01); Snd.sfx('slam'); e.state = 'idle'; e.st = 1.0; if (ph2) { this.dropRock(p.x); this.dropRock(p.x + Phaser.Math.Between(-80, 80)); } } break;
        case 'leap': if (e.st <= 0 && onG && !e.air) { e.setVelocity(Phaser.Math.Clamp(dx * 1.4, -220, 220), -380); e.air = true; }
          else if (e.air && onG && b.velocity.y >= 0 && e.st < -0.2) { e.air = false; Snd.sfx('slam'); this.cameras.main.shake(200, 0.01); this.shock(e.x, -1); this.shock(e.x, 1); e.setVelocityX(0); e.state = 'idle'; e.st = 0.9; } break;
        case 'summon': e.setVelocityX(0); if (e.st <= 0) { Snd.sfx('roar'); this.summon('rat', ph2 ? 3 : 2); e.state = 'idle'; e.st = 1.2; } break;
      }
    } else if (e.kind === 'bourreau' || e.kind === 'cuisinier' || e.kind === 'roi') {
      const ck = e.kind === 'cuisinier', rk = e.kind === 'roi', R = e.rig ? e.rig.sc / 1.3 : 1;
      // le Roi Noir, à mi-vie, se change en démon géant
      if (rk && ph2 && !e.demon && e.state !== 'transform' && onG) {
        e.state = 'transform'; e.st = 2.2 / sp; e.inv = true; e.setVelocity(0, 0); this.hazards.getChildren().forEach(h => h.g && h.g.destroy()); this.hazards.clear(true, true);
        Snd.sfx('roar'); Snd.sfx('heartbeat'); this.cameras.main.shake(2000, 0.006);
        this.game.events.emit('banner', 'Le Roi Noir se transforme…', 'Sa véritable forme se révèle');
      }
      switch (e.state) {
        case 'intro': if (e.st <= 0) { e.state = 'walk'; e.st = 1.6; } break;
        case 'walk': {
          this.faceTo(e); e.setVelocityX(e.face * (ck ? 34 : rk ? (e.demon ? 56 : 72) : 46) * sp);
          if (adx < (ck ? 64 : 46 * R)) { e.state = 'raise'; e.st = 0.6; e.setVelocityX(0); this.tele(e, 0.6 / sp); }
          else if (e.st <= 0) {
            const opts = ck ? ['squat', 'raise', 'summon', 'walk'] : rk ? (e.demon ? ['squat', 'fire', 'rocks', 'summon', 'raise'] : ['squat', 'dashW', 'dashW', 'raise']) : ['squat', 'squat', 'squat', 'walk', 'walk'];
            if (ck && this.minions.filter(m => m.active && !m.dead).length >= 3) opts.splice(opts.indexOf('summon'), 1);
            e.state = pick(Math.random, opts);
            e.st = { squat: 0.45, raise: 0.6, summon: 0.7, walk: 1.4, dashW: 0.45, fire: 0.7, rocks: 0.6 }[e.state];
            if (e.state !== 'walk') { e.setVelocityX(0); this.tele(e, e.st / sp); }
          } } break;
        case 'raise': if (e.st <= 0) { e.state = 'chop'; e.st = 0.16; } break;
        // l'arme s'abat : l'impact (dégâts + onde de choc) a lieu quand elle touche le sol
        case 'chop': if (e.st <= 0) {
          Snd.sfx('slam'); this.cameras.main.shake(240, 0.014);
          const tip = e.x + e.face * 56 * R;
          const r = new Phaser.Geom.Rectangle(e.face > 0 ? e.x : e.x - 72 * R, FLY - 46 * R, 72 * R, 46 * R);
          if (hitTest(r, bodyRect(p))) this.hurtPlayer(e);
          this.fx.explode(16, tip, FLY - 2); if (this.dustFx) this.dustFx.explode(14, tip, FLY - 2);
          if (ck) { const n = ph2 ? 5 : 3; for (let i = 0; i < n; i++) this.lob(e.x + e.face * 30, e.y - 40, Phaser.Math.Clamp(dx * (0.5 + i * 0.3), -280, 280) + (i - 1) * 30, -330 - i * 25, 'stew'); Snd.sfx('throw'); }
          else if (rk && e.demon) { for (let i = 1; i <= 6; i++) this.time.delayedCall(i * 80, () => this.firePillar(tip + e.face * i * 30)); }
          else { this.shock(tip, e.face, 170); if (ph2) this.shock(tip - e.face * 10, -e.face, 170); }
          e.state = 'rest'; e.st = 0.8; } break;
        case 'squat': if (e.st <= 0) { e.setVelocity(Phaser.Math.Clamp(dx * 1.3, -230, 230), ck ? -330 : -400); e.state = 'air'; e.st = 0.3; } break;
        case 'air': if (onG && e.st <= 0) {
          Snd.sfx('slam'); this.cameras.main.shake(ck || e.demon ? 420 : 260, ck || e.demon ? 0.02 : 0.014);
          this.shock(e.x, -1, 160); this.shock(e.x, 1, 160);
          if (ck) { for (let i = 0; i < 4; i++) this.lob(e.x, e.y - 20, (i < 2 ? -1 : 1) * (60 + (i % 2) * 90), -280, 'stew'); }
          if (e.demon) { this.dropRock(p.x); }
          e.setVelocityX(0); e.state = 'rest'; e.st = 0.7; } break;
        case 'summon': e.setVelocityX(0); if (e.st <= 0) { Snd.sfx('roar'); this.summon(ck ? 'rat' : 'skel', 2); e.state = 'rest'; e.st = 0.6; } break;
        case 'dashW': e.setVelocityX(0); if (e.st <= 0) { this.faceTo(e); e.state = 'dash'; e.st = 0.42; } break;
        case 'dash': e.setVelocityX(e.face * 330 * sp);
          if (e.st <= 0 || (b.blocked.left && e.face < 0) || (b.blocked.right && e.face > 0)) { e.setVelocityX(0); e.state = 'rest'; e.st = 0.6; } break;
        case 'fire': e.setVelocityX(0); if (e.st <= 0) { this.cameras.main.flash(120, 255, 80, 40); for (let i = 0; i < 6; i++) this.lob(e.x, e.y - 60, Phaser.Math.Clamp(dx * (0.4 + i * 0.22), -300, 300) + (i - 2) * 25, -300 - (i % 3) * 40, 'fireball'); Snd.sfx('throw'); Snd.sfx('roar'); e.state = 'rest'; e.st = 0.7; } break;
        case 'rocks': e.setVelocityX(0); if (e.st <= 0) { this.cameras.main.shake(400, 0.012); for (let i = 0; i < 5; i++) this.dropRock(Phaser.Math.Clamp(p.x + (i - 2) * 50 + Phaser.Math.Between(-10, 10), 24, this.W - 24)); e.state = 'rest'; e.st = 0.8; } break;
        case 'transform': e.setVelocityX(0);
          if (Math.random() < 0.3) this.fx.explode(2, e.x + Phaser.Math.Between(-20, 20), e.y + Phaser.Math.Between(-30, 10));
          if (!e.grown && e.st < 1.2) {
            e.grown = true; this.cameras.main.flash(300, 255, 60, 30); Snd.sfx('slam'); Snd.sfx('roar');
            e.rig.reskin('demon'); this.tweens.add({ targets: e.rig, sc: 2.4, duration: 900, ease: 'Back.Out' });
            e.body.setSize(38, 88, true); e.y = FLY - 46; e.body.updateFromGameObject && e.body.updateFromGameObject();
            Snd.play('mega', this.run.floor);
          }
          if (e.st <= 0) { e.inv = false; e.demon = true; e.state = 'walk'; e.st = 0.8; this.game.events.emit('banner', 'Le Démon du Trône', ''); }
          break;
        case 'rest': e.setVelocityX(0); if (e.st <= 0) { e.state = 'walk'; e.st = ck ? 1.2 : 1.6; } break;
      }
    } else {
      switch (e.state) {
        case 'intro': if (e.st <= 0) { e.state = 'idle'; e.st = 0.6; } break;
        case 'idle': this.faceTo(e); e.setVelocityX(e.face * 30 * sp);
          if (e.st <= 0) {
            const opts = ['swing', 'keys', 'slam']; if (ph2) opts.push('summon', 'rocks');
            if (ph2 && !e.phaseShown) { e.phaseShown = true; Snd.sfx('roar'); this.game.events.emit('banner', 'Le Geôlier enrage !', ''); }
            e.state = pick(Math.random, opts); e.st = { swing: 2.2, keys: 0.45, slam: 0.6, summon: 0.7, rocks: 0.5 }[e.state];
            if (e.state !== 'swing') { e.setVelocityX(0); this.tele(e, e.st / sp); }
          } break;
        case 'swing': this.faceTo(e); e.setVelocityX(e.face * 70 * sp);
          if (adx < 62 || e.st <= 0) { e.state = 'swingW'; e.st = 0.7; e.setVelocityX(0); this.tele(e, 0.7 / sp); } break;
        case 'swingW': if (e.st <= 0) {
          Snd.sfx('swing'); Snd.sfx('slam'); this.cameras.main.shake(200, 0.01);
          const r = new Phaser.Geom.Rectangle(e.face > 0 ? e.x - 10 : e.x - 70, e.y - 30, 80, 60);
          if (hitTest(r, bodyRect(p))) this.hurtPlayer(e);
          this.fx.explode(18, e.x + e.face * 40, e.y);
          e.state = 'idle'; e.st = 1.0; } break;
        case 'keys': if (e.st <= 0) { const n = ph2 ? 5 : 3; for (let i = 0; i < n; i++) this.throwKey(e, Phaser.Math.Clamp(dx * (0.6 + i * 0.25), -260, 260) + (i - 1) * 25, -260 - i * 30); e.state = 'idle'; e.st = 1.1; } break;
        case 'slam': if (e.st <= 0 && onG && !e.air) { e.setVelocityY(-300); e.air = true; e.st = 0.2; }
          else if (e.air && onG && e.st <= 0) { e.air = false; Snd.sfx('slam'); this.cameras.main.shake(300, 0.016); this.shock(e.x - 20, -1, 170); this.shock(e.x + 20, 1, 170); e.state = 'idle'; e.st = 1.0; } break;
        case 'summon': if (e.st <= 0) { Snd.sfx('roar'); this.summon('skel', 2); e.state = 'idle'; e.st = 1.4; } break;
        case 'rocks': if (e.st <= 0) { for (let i = 0; i < 5; i++) this.dropRock(Phaser.Math.Clamp(p.x + (i - 2) * 46 + Phaser.Math.Between(-10, 10), 24, this.W - 24)); e.state = 'idle'; e.st = 1.2; } break;
      }
    }
  }
  updateHazards() {
    const dt = Math.min(this.game.loop.delta, 50) / 1000;
    this.hazards.getChildren().slice().forEach(h => {
      if (h.upd) {
        h.t += dt; if (h.g) h.g.setPosition(h.x, h.y);
        const out = h.x < -40 || h.x > this.W + 40 || h.y > this.H + 40 || h.y < -200;
        if (h.upd(h, dt) === false || this.time.now - h.born > h.life || out) { if (h.active) { if (h.g) h.g.destroy(); h.destroy(); } }
        return;
      }
      if (h.isOrb) { if (h.g) h.g.setPosition(h.x, h.y); if (this.solidAt(h.x, h.y) || this.time.now - h.born > 5000) { this.fx.explode(6, h.x, h.y); if (h.g) h.g.destroy(); h.destroy(); } return; }
      if (h.isShock) { if (this.solidAt(h.x + h.dir * 7, h.y) || h.x < 0 || h.x > this.W) h.destroy(); }
      else if (h.fall) { if (h.g) h.g.setPosition(h.x, h.y); if (this.solidAt(h.x, h.y + 5) || h.y > this.H) { this.fx.explode(8, h.x, h.y); if (h.texture.key === 'rock') Snd.sfx('break'); if (h.lava) { this.puddle(h.x); Snd.sfx('torch'); } if (h.g) h.g.destroy(); h.destroy(); } }
    });
  }
  bossDefeated(e) {
    if (this.run.arena && this.arenaWin) return this.arenaWin(e);
    this.rs.h = 1; this.boss = null; this.registry.set('boss', null);
    this.hazards.getChildren().forEach(h => h.g && h.g.destroy()); this.hazards.clear(true, true);
    (this.minions || []).forEach(m => { if (m.active && !m.dead) { m.dead = true; this.fx.explode(8, m.x, m.y); this.shatter && this.shatter(m); m.destroy(); } });
    this.cameras.main.flash(400, 255, 255, 255); this.cameras.main.shake(500, 0.012);
    Snd.sfx('roar'); Snd.play('floor', this.run.floor);
    this.seal(false);
    const flaw = !this.run.floorHit, n = (this.fl.bossFinal ? 5 : this.fl.bossMega ? 2 : 1) + (flaw ? 1 : 0) + (this.ps.up.moisson ? 1 : 0) + (this.ps.up.f_faucheuse ? 1 : 0);
    const st = Meta.st(); st.bosses[this.fl.bossKind] = (st.bosses[this.fl.bossKind] || 0) + 1;
    if (flaw) st.flaw++;
    this.time.delayedCall(500, () => this.dropSouls(e.x, e.y, n));
    if (this.ps.up.pillard && !this.fl.bossFinal) this.time.delayedCall(2200, () => this.grantUpgrade(e.x, e.y - 14));
    this.time.delayedCall(900, () => { this.makeStairs(); this.game.events.emit('banner', e.bname + ' est vaincu', flaw ? 'Étage sans une égratignure : ' + n + ' âmes !' : 'Il laisse ' + n + ' âme' + (n > 1 ? 's' : '') + ' derrière lui'); });
    this.time.delayedCall(2600, () => Meta.check());
    Save.save();
  }
  makeStairs() {
    const x = this.info.cx * TS;
    this.add.image(x + 40, FLY - 12, 'glow').setTint(0x3ee0b0).setAlpha(0.5).setScale(2).setBlendMode('ADD').setDepth(9);
    this.stairs = this.add.image(x + 40, FLY, 'stairs').setOrigin(0.5, 1).setDepth(9);
  }
  nextFloor() {
    if (this.leaving) return; this.leaving = true;
    const run = this.run, d = Save.data;
    if (run.floor >= MAX_FLOOR) {
      d.wins++; d.justWon = true; d.best = Math.max(d.best, run.floor); d.run = null; Save.save();
      this.cameras.main.fadeOut(600, 0, 0, 0);
      document.body.classList.remove('ladder'); this.cameras.main.once('camerafadeoutcomplete', () => { this.scene.stop('UI'); this.scene.start('End'); });
      return;
    }
    run.floor++; run.room = 0; run.entry = 'start'; run.rooms = {}; run.floorHit = false;
    run.hearts = Math.min(run.maxHearts, run.hearts + 1);
    if (hasUp(run, 'bouclier')) run.shield = true;
    d.best = Math.max(d.best, run.floor); Save.save();
    Snd.sfx('door');
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart());
  }

  // ---------- âmes ----------
  dropSouls(x, y, n) {
    for (let i = 0; i < n; i++) this.time.delayedCall(i * 160, () => {
      const s = this.add.image(x, y, 'soul').setDepth(32).setScale(1.4).setBlendMode('ADD');
      const g = this.add.image(x, y, 'glow').setTint(0x3ee0b0).setAlpha(0.5).setScale(0.6).setBlendMode('ADD').setDepth(31);
      const p = this.player, ang = Math.random() * Math.PI * 2;
      this.tweens.add({ targets: [s, g], x: x + Math.cos(ang) * 30, y: y - 30 + Math.sin(ang) * 10, duration: 500, ease: 'Sine.Out', onComplete: () => {
        this.tweens.add({ targets: [s, g], x: { getEnd: () => p.x }, y: { getEnd: () => p.y }, duration: 450, ease: 'Sine.In', onComplete: () => {
          s.destroy(); g.destroy(); Save.data.souls = (Save.data.souls || 0) + 1; Save.save(); Snd.sfx('soul'); this.fx.explode(8, p.x, p.y);
        } });
      } });
    });
  }
  // ---------- marchand du début d'étage ----------
  makeMerchant() {
    const run = this.run, rs = this.rs, R = rngOf(run.seed, run.floor, 'shop');
    rs.sold = rs.sold || [];
    const hole = this.room.ex.D !== undefined, tx0 = hole ? 15 * TS : 5 * TS, mx = hole ? 22 * TS : 12 * TS;
    this.add.image(mx, FLY, 'merchant').setOrigin(0.5, 1).setScale(CHAR_SCALE).setDepth(11).setFlipX(true);
    const g = this.add.graphics().setDepth(12);
    g.fillStyle(0x0b0a14).fillRect(tx0 - 2, FLY - 20, 6 * TS + 4, 20); g.fillStyle(0x8a5a3a).fillRect(tx0, FLY - 18, 6 * TS, 4); g.fillStyle(0x5b3b2a).fillRect(tx0, FLY - 14, 6 * TS, 14);
    g.fillStyle(0x3a2418); for (let x = tx0 + 4; x < tx0 + 6 * TS; x += 10) g.fillRect(x, FLY - 12, 2, 12);
    this.add.image(tx0 + 3 * TS, FLY - 32, 'glow').setTint(0xffb347).setAlpha(0.35).setScale(2.2, 1).setBlendMode('ADD').setDepth(25);
    this.add.image(tx0 + 2, FLY - 26, 'candles').setOrigin(0.5, 1).setScale(0.8).setDepth(13);
    // l'étal est tiré une seule fois par étage, puis ne change plus
    if (!rs.shopIds) { const pool = shuffle(R, availableUpgrades(effUps(run)).filter(k => k !== run.weapon)); rs.shopIds = [pool[0], pool[1], 'potion', 'bombe'].filter(Boolean); }
    const offers = rs.shopIds;
    this.shop = offers.map((id, i) => {
      const x = tx0 + 10 + i * 25, cons = CONS[id], price = id === 'potion' ? 14 + run.floor * 2 : id === 'bombe' ? 12 + run.floor * 2 : Math.round(UPG[id].p * (1 + run.floor * 0.08));
      if (!cons && rs.sold.includes(i)) return null;
      if (cons && rs.consBought) return null;
      const s = this.add.image(x, FLY - 30, cons ? cons.icon : 'ic_' + id).setDepth(13).setScale(cons ? 1.4 : 0.8);
      this.tweens.add({ targets: s, y: s.y - 3, duration: 800 + i * 120, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      const pt = this.add.text(x, FLY - 16, price + '', { fontFamily: FONT, fontSize: '9px', color: '#ffd76a', stroke: '#0b0a14', strokeThickness: 2 }).setOrigin(0.5).setResolution(4).setDepth(14);
      return { id, i, x, price, s, pt };
    }).filter(Boolean);
    const d = Save.data;
    let line;
    if (run.floor === 1 && d.deaths && d.lastDeath && Math.random() < 0.7) line = d.lastDeath.boss && Math.random() < 0.5 ? fill(pick(Math.random, LINES.merchantBoss), { b: d.lastDeath.by }) : fill(pick(Math.random, LINES.merchantDead), { n: d.deaths, f: d.lastDeath.floor });
    else if (run.floor === 1 && !d.deaths) line = pick(Math.random, LINES.merchantFirst);
    else line = fill(pick(Math.random, LINES.merchantFloor.concat(LINES.merchant)), { f: run.floor });
    if (!rs.greet) { rs.greet = 1; this.time.delayedCall(run.floor === 1 ? 2600 : 700, () => this.game.events.emit('say', { name: 'Le Marchand', text: line })); }
    this.merchantX = mx;
  }
  shopItemNear() { const p = this.player; return this.shop && this.shop.find(it => Math.abs(p.x - it.x) < 13 && p.y > FLY - 60); }
  buyItem(it) {
    const d = Save.data, run = this.run;
    if (d.coins < it.price) { Snd.sfx('deny'); this.game.events.emit('say', { name: 'Le Marchand', text: pick(Math.random, LINES.broke), dur: 2200 }); return; }
    const cons = CONS[it.id];
    if (cons && this.rs.consBought) { Snd.sfx('deny'); return; }
    if (cons && (run[cons.key] || 0) >= cons.max) { Snd.sfx('deny'); this.game.events.emit('say', { name: 'Le Marchand', text: it.id === 'potion' ? 'Ta besace est pleine : deux fioles, pas une de plus.' : 'Six bombes, c\'est déjà de la folie. Lance-en quelques-unes d\'abord.', dur: 2400 }); return; }
    d.coins -= it.price;
    if (cons) {
      run[cons.key] = Math.min(cons.max, (run[cons.key] || 0) + cons.add); this.syncItems(); Snd.sfx('buy');
      // un seul consommable par étage : l'autre disparaît de l'étal
      this.rs.consBought = 1; this.shop.filter(o => CONS[o.id]).forEach(o => { this.tweens.add({ targets: [o.s, o.pt], alpha: 0, duration: 250, onComplete: () => { o.s.destroy(); o.pt.destroy(); } }); }); this.shop = this.shop.filter(o => !CONS[o.id]);
      const fly = this.add.image(it.s.x, it.s.y, cons.icon).setDepth(30).setScale(1.4); this.tweens.add({ targets: fly, x: this.player.x, y: this.player.y, alpha: 0, duration: 300, onComplete: () => fly.destroy() });
      this.game.events.emit('uncard'); this.cardOn = false;
      if (!Save.data.consHelp) { Save.data.consHelp = 1; this.time.delayedCall(500, () => this.game.events.emit('say', { name: 'Le Marchand', text: document.body.classList.contains('touch') ? 'Un bouton est apparu au-dessus de tes boutons. Touche-le pour t\'en servir.' : (it.id === 'potion' ? 'Appuie sur F pour boire la fiole.' : 'Appuie sur R pour lancer une bombe.'), dur: 3200 })); }
      else this.game.events.emit('say', { name: 'Le Marchand', text: pick(Math.random, LINES.buy), dur: 2000 });
      Save.save(); return;
    }
    this.rs.sold.push(it.i); this.shop.splice(this.shop.indexOf(it), 1);
    Snd.sfx('buy'); this.tweens.add({ targets: it.s, x: this.player.x, y: this.player.y, alpha: 0, duration: 300, onComplete: () => it.s.destroy() }); it.pt.destroy();
    this.game.events.emit('uncard');
    { applyPower(run, it.id); this.refreshStats(); this.ps.hearts = run.hearts; this.makeOrbs(); this.game.events.emit('toast', it.id); }
    this.game.events.emit('say', { name: 'Le Marchand', text: pick(Math.random, LINES.buy), dur: 2400 });
    Save.save();
  }
  // ---------- décors ----------
  addDecor(d) {
    if (d.k === 'vine') { const v = this.add.image(d.x, d.y, 'vine').setOrigin(0.5, 0).setDepth(13).setCrop(0, 0, 9, d.len); this.tweens.add({ targets: v, angle: { from: -2, to: 2 }, duration: 1800 + d.sway * 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: d.sway * 900 }); }
    else if (d.k === 'wallvine') this.add.image(d.x, d.y, 'wallvine').setOrigin(d.flip ? 1 : 0, 0).setFlipX(d.flip).setCrop(0, 0, 14, d.len).setDepth(13);
    else if (d.k === 'web') this.add.image(d.x, d.y, 'web').setOrigin(d.flip ? 1 : 0, 0).setFlipX(d.flip).setDepth(3).setAlpha(0.8);
    else if (d.k === 'banner') { const b = this.add.image(d.x, d.y, 'banner' + d.v).setOrigin(0.5, 0).setDepth(3); this.tweens.add({ targets: b, scaleX: { from: 1, to: 0.94 }, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); }
    else if (d.k === 'bones') this.add.image(d.x, d.y, 'bones').setOrigin(0.5, 1).setDepth(11);
    else if (d.k === 'candles') {
      this.add.image(d.x, d.y, 'candles').setOrigin(0.5, 1).setDepth(11);
      [[-3, -10], [1, -11], [4, -9]].forEach(([dx, dy], i) => { const f = this.add.image(d.x + dx, d.y + dy, 'flame').setScale(0.5).setDepth(12); this.tweens.add({ targets: f, scaleY: { from: 0.45, to: 0.65 }, duration: 120 + i * 40, yoyo: true, repeat: -1 }); });
      this.add.image(d.x, d.y - 9, 'glow').setTint(0xff9a3a).setAlpha(0.3).setScale(0.9).setBlendMode('ADD').setDepth(25);
    }
    else if (d.k === 'roots') this.add.image(d.x, d.y, 'roots').setOrigin(0.5, 0).setFlipX(d.flip).setDepth(13);
    else if (d.k === 'bgcrack') this.add.image(d.x, d.y, 'bgcrack').setFlipX(d.flip).setDepth(2);
    else if (d.k === 'img') { const im = this.add.image(d.x, d.y, d.key).setOrigin(0.5, d.oy === undefined ? 0.5 : d.oy).setDepth(d.d || 2).setFlipX(!!d.flip); if (d.a) im.setAlpha(d.a); if (d.tint) im.setTint(d.tint); if (d.key === 'portrait' && Math.random() < 0.5) this.tweens.add({ targets: im, alpha: 0.75, duration: 90, yoyo: true, repeat: -1, repeatDelay: 2000 + Math.random() * 4000 }); }
    else if (d.k === 'drip') { this.add.image(d.x, d.y, 'drip').setOrigin(0.5, 0).setDepth(2).setAlpha(0.8); this.time.addEvent({ delay: 1400 + Math.random() * 2600, loop: true, callback: () => { const dr = this.add.image(d.x - 1, d.y + 20, 'px').setTint(0x7fd6ff).setScale(1, 2).setDepth(20); this.tweens.add({ targets: dr, y: FLY - 1, duration: 600, ease: 'Quad.In', onComplete: () => { this.fx.emitParticleAt(d.x, FLY - 2, 2); dr.destroy(); if (Math.random() < 0.3) Snd.sfx('drop'); } }); } }); }
    else if (d.k === 'swing') { const ch = this.add.image(d.x, d.y, 'chain').setOrigin(0.5, 0).setDisplaySize(3, d.len).setDepth(3).setAlpha(0.8); const im = this.add.image(d.x, d.y + d.len, d.key).setOrigin(0.5, 0).setDepth(3); this.tweens.add({ targets: [ch, im], angle: { from: -3, to: 3 }, duration: 2200 + Math.random() * 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); }
    else if (d.k === 'oven') { this.add.image(d.x, d.y, 'oven').setOrigin(0.5, 1).setDepth(2); const gl = this.add.image(d.x, d.y - 10, 'glow').setTint(0xff7a2a).setAlpha(0.5).setScale(1.8, 1).setBlendMode('ADD').setDepth(25); this.tweens.add({ targets: gl, alpha: 0.3, duration: 160, yoyo: true, repeat: -1 }); this.add.particles(d.x, d.y - 46, 'px', { speedY: { min: -14, max: -6 }, speedX: { min: -4, max: 4 }, lifespan: 2400, scale: { start: 1.2, end: 0 }, alpha: { start: 0.25, end: 0 }, tint: 0x6a5a6a, frequency: 200 }).setDepth(3); }
    else if (d.k === 'candelabra') { this.add.image(d.x, d.y, 'candelabra').setOrigin(0.5, 1).setDepth(11); [[-6, -31], [0, -32], [6, -31]].forEach(([dx, dy], i) => { const f = this.add.image(d.x + dx, d.y + dy, 'flame').setScale(0.5).setDepth(12); this.tweens.add({ targets: f, scaleY: { from: 0.45, to: 0.7 }, duration: 120 + i * 30, yoyo: true, repeat: -1 }); }); this.add.image(d.x, d.y - 32, 'glow').setTint(0xffc870).setAlpha(0.35).setScale(1.2).setBlendMode('ADD').setDepth(25); }
    else if (d.k === 'banner2') { const b = this.add.image(d.x, d.y, 'rbanner').setOrigin(0.5, 0).setDepth(3); this.tweens.add({ targets: b, scaleX: { from: 1, to: 0.94 }, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); }
    else if (d.k === 'stained') { this.add.image(d.x, d.y, 'stained').setDepth(2); this.add.image(d.x, d.y + 6, 'glow').setTint(0xff5a7a).setAlpha(0.25).setScale(2).setBlendMode('ADD').setDepth(3); this.add.image(d.x, FLY - 6, 'glow').setTint(0xd070ff).setAlpha(0.14).setScale(1.8, 0.5).setBlendMode('ADD').setDepth(3); }
  }
  makeGoldenRoom() {
    const W = this.W, cx = this.info.cx * TS;
    for (const x of [TS * 3, W - TS * 3]) this.add.image(x, FLY, 'goldpillar').setOrigin(0.5, 1).setDisplaySize(14, FLY - TS).setDepth(2);
    // fontaines en arrière-plan
    for (const fx of [W * 0.25, W * 0.75]) {
      this.add.image(fx, FLY, 'fountain').setOrigin(0.5, 1).setDepth(2);
      this.add.rectangle(fx, FLY - 17, 40, 3, this.TH.gold.water[0]).setDepth(2); this.add.rectangle(fx, FLY - 18, 36, 1, this.TH.gold.water[1]).setDepth(2);
      this.add.particles(fx, FLY - 37, 'px', { speedX: { min: -14, max: 14 }, speedY: { min: 0, max: 20 }, gravityY: 260, lifespan: 380, scale: { start: 0.8, end: 0.4 }, tint: this.TH.gold.water, frequency: 18, alpha: { start: 0.9, end: 0.4 } }).setDepth(3);
      this.add.particles(fx, FLY - 18, 'px', { emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-18, -2, 36, 3) }, speedY: { min: -10, max: -2 }, lifespan: 500, scale: { start: 0.6, end: 0 }, tint: this.TH.gold.water[1], frequency: 60, blendMode: 'ADD' }).setDepth(3);
      this.add.image(fx, FLY - 20, 'glow').setTint(this.TH.gold.water[0]).setAlpha(0.25).setScale(1.6, 0.8).setBlendMode('ADD').setDepth(3);
    }
    // lustre doré
    const ch = this.add.image(cx + 8, TS, 'chandelier').setOrigin(0.5, 0).setDepth(4);
    this.tweens.add({ targets: ch, angle: { from: -1.5, to: 1.5 }, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    for (const dx of [-16, -8, 0, 8, 16]) { const f = this.add.image(cx + 8 + dx + 1, TS + 7, 'flame').setScale(0.5).setDepth(5); this.tweens.add({ targets: f, scaleY: { from: 0.45, to: 0.65 }, duration: 110 + Math.random() * 80, yoyo: true, repeat: -1 }); }
    this.add.image(cx + 8, TS + 14, 'glow').setTint(0xffc860).setAlpha(0.45).setScale(3.2, 1.6).setBlendMode('ADD').setDepth(25);
    // tapis rouge et lumière chaude
    this.add.tileSprite(cx + 8, FLY - 1, 160, 4, 'carpet').setOrigin(0.5, 0).setDepth(11);
    this.add.image(W / 2, FLY - 40, 'glow').setTint(0xffb347).setAlpha(0.18).setScale(7, 3).setBlendMode('ADD').setDepth(25);
    this.add.particles(0, 0, 'px', { emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(TS * 2, TS * 2, W - TS * 4, FLY - TS * 3) }, lifespan: 2400, speedY: { min: -8, max: -2 }, scale: { start: 0.6, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: 0xffd76a, frequency: 120, blendMode: 'ADD' }).setDepth(26);
  }
  updateMovers(dt) {
    (this.movers || []).forEach(s => {
      const m = s.m, sp = 36;
      if (m.axis === 'x') { if (s.x <= m.a + 24) s.dir = 1; if (s.x >= m.b + 24) s.dir = -1; s.setVelocity(s.dir * sp, 0); }
      else { if (s.y <= m.a + 2) s.dir = 1; if (s.y >= m.b + 2) s.dir = -1; s.setVelocity(0, s.dir * sp * 0.8); }
      s.glow.setPosition(s.x, s.y + 6);
    });
    if (this.potionPick && this.potionPick.active && Math.abs(this.player.x - this.potionPick.x) < 12 && Math.abs(this.player.y - this.potionPick.y) < 22) {
      const pt = this.potionPick; this.rs.pt = 1; pt.g.destroy(); pt.destroy(); this.potionPick = null;
      const run = this.run;
      if (pt.potion) {
        if ((run.potions || 0) < 2) { run.potions = (run.potions || 0) + 1; this.syncItems(); Snd.sfx('buy'); this.game.events.emit('banner', 'Fiole de sang', document.body.classList.contains('touch') ? 'Touche le bouton Fiole pour la boire' : 'Appuie sur F pour la boire'); }
        else this.heal(1);
        Save.save(); return;
      } run.maxHearts++; run.hearts = Math.min(run.maxHearts, run.hearts + 1); this.ps.hearts = run.hearts;
      Snd.sfx('heal'); Snd.sfx('upgrade'); this.cameras.main.flash(300, 255, 240, 190); this.fx.explode(24, pt.x, pt.y);
      (pt.extra || []).forEach(o => o.destroy());
      this.game.events.emit('banner', 'Fruit céleste', '+1 cœur maximum'); Save.save();
    }
  }
  ladderAt() {
    const p = this.player, b = p.body;
    return (this.ladders || []).find(l => Math.abs(p.x - l.x) < 8 && b.bottom > l.top - 2 && b.top < l.bot);
  }

  // ---------- passages entre salles ----------
  checkExits() {
    if (this.leaving || this.dead) return;
    const p = this.player, ex = this.room.ex;
    if (p.x < 3 && ex.L !== undefined) this.go('L');
    else if (p.x > this.W - 3 && ex.R !== undefined) this.go('R');
    else if (p.y < -4 && ex.U !== undefined) this.go('U');
    else if (p.y > this.H + 4 && ex.D !== undefined) this.go('D');
    else if (p.y > this.H + 40) { p.setPosition(48, 200); p.setVelocity(0, 0); }
  }
  go(d) {
    this.leaving = true;
    const run = this.run; run.room = this.room.ex[d]; run.entry = OPP[d]; run.entryX = this.player.x; Save.save();
    this.physics.pause();
    this.cameras.main.fadeOut(120, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart());
  }
  // ressortir devant le château : la partie reste en cours
  exitCastle() {
    if (this.leaving) return; this.leaving = true;
    this.gate.setTexture('gateOpen'); Snd.sfx('door_big'); this.game.events.emit('hush'); this.game.events.emit('uncard');
    document.body.classList.remove('ladder');
    this.tweens.add({ targets: this.player, alpha: 0, duration: 500 });
    this.physics.pause(); Save.data.run.entry = 'door'; Save.save();
    this.cameras.main.fadeOut(600, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => { this.scene.stop('UI'); this.scene.start('Hub', { fromCastle: true }); });
  }
  updateNpcs() {
    if (!this.npcs) return;
    const p = this.player;
    this.npcs.forEach((n, i) => {
      const near = Math.abs(p.x - n.s.x) < 34;
      if (near && !n.near) this.talk(n, i);

      n.near = near;
    });
  }
  talk(n, i) {
    const L = LINES[this.TH.npcLines] || LINES.prisoner;
    n.line = (n.line + 7 + i) % L.length;
    this.game.events.emit('say', { name: this.TH.npc, text: L[n.line] });
  }
  makeOrbs() {
    this.makeFamiliar();
    if (!this.ps.up.orbes || this.orbs) return;
    const sun = this.ps.up.f_soleils, no = sun ? 3 : 2;
    this.orbs = Array.from({ length: no }, (_, i) => ({ a: i * Math.PI * 2 / no, s: this.add.image(0, 0, 'orb').setTint(sun ? 0xffc070 : 0xd8a8ff).setBlendMode('ADD').setDepth(22).setScale(1.2), g: this.add.image(0, 0, 'glow').setTint(sun ? 0xff7a2a : 0xb05cff).setAlpha(0.4).setScale(0.5).setBlendMode('ADD').setDepth(21) }));
  }
  updateOrbs(dt) {
    if (!this.orbs) return;
    const p = this.player;
    this.orbs.forEach(o => {
      o.a += dt * 3.2;
      const x = p.x + Math.cos(o.a) * 24, y = p.y - 2 + Math.sin(o.a) * 14;
      o.s.setPosition(x, y); o.g.setPosition(x, y);
      const r = new Phaser.Geom.Rectangle(x - 4, y - 4, 8, 8);
      this.enemies.getChildren().slice().forEach(e => {
        if (e.dead || (e.orbCd && this.time.now < e.orbCd) || !hitTest(r, bodyRect(e))) return;
        e.orbCd = this.time.now + 600; this.hurtEnemy(e, 0.5 * (1 + 0.5 * effUps(this.run).filter(u => u === 'force').length) * (this.ps.up.f_soleils ? 1.6 : 1), Math.sign(e.x - p.x) || 1, 60); if (this.ps.up.f_soleils && e.active && !e.dead) { if (!(e.burn > 0)) e.burnT = 0.5; e.burn = 3; }
      });
      this.hazards.getChildren().slice().forEach(h => { if (h.isOrb && hitTest(r, h.getBounds())) { if (h.g) h.g.destroy(); h.destroy(); } });
    });
  }
  updateAction() {
    const p = this.player;
    let verb = null, act = null;
    if (!this.dead && !this.leaving) {
      if (this.stairs && Math.abs(p.x - this.stairs.x) < 16 && p.y > FLY - 40) { verb = 'Monter'; act = () => this.nextFloor(); }
      if (!verb && this.mage && Math.abs(p.x - this.mage.x) < 30 && p.y > FLY - 50) { verb = 'Fusionner'; act = () => this.openFusion(); }
      if (!verb && !this.rs.hu && this.info.heal && Math.abs(p.x - this.info.heal.x) < 26) { verb = 'Se soigner'; act = () => this.useHealFlame(); }
      if (!verb && this.shrine && Math.abs(p.x - this.shrine.x) < 22 && p.y > FLY - 50) { verb = 'Prier'; act = () => this.pray(); }
      if (!verb && this.npcs) this.npcs.forEach((n, i) => { if (!verb && Math.abs(p.x - n.s.x) < 30) { verb = 'Parler'; act = () => this.talk(n, i); } });
      const it = this.shopItemNear && this.shopItemNear();
      if (it) { verb = 'Acheter'; act = () => this.buyItem(it); this.game.events.emit('card', { id: it.id, price: it.price, afford: Save.data.coins >= it.price, have: CONS[it.id] ? (this.run[CONS[it.id].key] || 0) : undefined }); this.cardOn = true; }
      else if (this.cardOn) { this.cardOn = false; this.game.events.emit('uncard'); }
      if (!verb && this.merchantX && Math.abs(p.x - this.merchantX) < 18) { verb = 'Parler'; act = () => this.game.events.emit('say', { name: 'Le Marchand', text: fill(pick(Math.random, LINES.merchantFloor.concat(LINES.merchant)), { f: this.run.floor }) }); }
      if (!verb) this.chests.forEach(c => { if (!verb && !c.open && Math.abs(p.x - c.s.x) < 18 && Math.abs(p.y - c.s.y) < 24) { verb = 'Ouvrir'; act = () => this.openChest(c); } });
    }
    let soft = false;
    if (!verb && !this.dead && !this.leaving && hasUp(this.run, 'lasso')) {
      soft = true; verb = this.run.lasso ? 'Épée' : 'Lasso';
      act = () => { this.run.lasso = !this.run.lasso; this.refreshStats(); Snd.sfx('select'); this.fx.explode(6, p.x, p.y); Save.save(); };
    }
    this.setAction(verb, soft); this.curAct = soft ? null : act;
    if (act && this.ctl.pressed('act')) act();
  }
  updateWorld(dt) {
    const p = this.player;
    this.fogA.tilePositionX += dt * 6; this.fogB.tilePositionX -= dt * 3;
    const fy = this.groundBelow(p.x, p.y);
    this.pshadow.setPosition(p.x, fy).setAlpha(Phaser.Math.Clamp(1 - (fy - p.y) / 90, 0.15, 1));
    if (!this.dead && !this.leaving) {
      const pb = bodyRect(p);
      for (const r of this.spikes) if (hitTest(r, pb)) { const was = this.ps.inv; this.hurtPlayer({ x: p.x - this.ps.face, label: 'des pics' }); if (!this.dead) { p.setVelocityY(-280); this.ps.lock = 0.15; } break; }
    }
    if (this.locked && this.enemies.countActive() === 0) this.unlockRoom();
  }
  update(time, delta) {
    try { this.step(time, delta); } catch (err) {
      console.error('Roque Castel (rattrapé) :', err && err.stack || err); if (window.showErr) window.showErr(err && err.message || err);
      if (this.physics.world.isPaused && !this.leaving && !this.dead) { this.stopping = false; this.physics.resume(); }
    }
  }
  useHealFlame() {
    const run = this.run, p = this.player;
    if (run.hearts >= run.maxHearts) { Snd.sfx('deny'); this.game.events.emit('say', { name: 'La flamme', text: 'Tu es déjà en pleine forme. Garde-moi pour plus tard.', dur: 2000 }); return; }
    this.rs.hu = 1; run.hearts = run.maxHearts; this.ps.hearts = run.hearts;
    Snd.sfx('heal'); Snd.sfx('soul'); this.fx.explode(20, p.x, p.y); Save.save();
    const x = this.info.heal.x;
    if (this.healFl) this.tweens.add({ targets: [this.healFl, this.healG], alpha: 0, scale: 0.2, duration: 600, onComplete: () => { this.healFl && this.healFl.destroy(); this.healG && this.healG.destroy(); } });
    const r = this.add.image(x, this.info.heal.y - 14, 'glow').setTint(0x3ee0b0).setBlendMode('ADD').setDepth(31).setScale(0.5);
    this.tweens.add({ targets: r, scale: 5, alpha: 0, duration: 600, onComplete: () => r.destroy() });
  }
  // ambiance sonore sombre : petits bruits au hasard selon le décor (gouttes, chaînes, vent, pages, cloche…)
  ambience(dt) {
    if (this.ambT === undefined || this.ambT > 20) this.ambT = 2 + Math.random() * 3;
    this.ambT -= dt; if (this.ambT > 0) return;
    this.ambT = 4 + Math.random() * 6;
    const S = { cachots: ['drip', 'drip', 'chain', 'wind', 'creak'], cuisines: ['bubble', 'bubble', 'drip', 'chain', 'creak'], biblio: ['page', 'creak', 'whisper', 'wind', 'clock'], apparts: ['clock', 'wind', 'creak', 'whisper', 'bell'], trone: ['whisper', 'wind', 'bell', 'chain', 'whisper'] }[themeIdOf(this.run.floor)] || ['drip', 'wind'];
    Snd.sfx(pick(Math.random, S));
  }
  // code secret : haut haut haut bas bas bas gauche droite gauche droite → invincibilité (on/off)
  checkCheat() {
    const seq = ['up', 'up', 'up', 'down', 'down', 'down', 'left', 'right', 'left', 'right'];
    for (const k of ['up', 'down', 'left', 'right']) if (this.ctl.pressed(k)) {
      const now = Date.now(); if (now - (this.cheatT || 0) > 3000) this.cheatSeq = []; this.cheatT = now;
      this.cheatSeq = (this.cheatSeq || []).concat(k).slice(-seq.length);
      if (this.cheatSeq.join() === seq.join()) {
        this.cheatSeq = []; const d = Save.data; d.god = !d.god; Save.save();
        Snd.sfx(d.god ? 'cheatOn' : 'cheatOff');
        const p = this.player, r = this.add.image(p.x, p.y, 'glow').setTint(d.god ? 0xffd76a : 0x8a7aa0).setBlendMode('ADD').setDepth(31).setScale(0.3);
        this.tweens.add({ targets: r, scale: 4, alpha: 0, duration: 450, onComplete: () => r.destroy() });
        this.game.events.emit('banner', d.god ? 'Invincible' : 'Invincibilité retirée', d.god ? 'Code secret activé' : 'Code secret désactivé');
        this.registry.set('god', !!d.god);
      }
    }
  }
  step(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    this.ctl.update();
    if (this.ctl.pressed('pause') && !this.dead && !this.leaving) { Snd.sfx('whoosh'); this.scene.pause(); this.scene.launch('Pause'); return; }
    this.ambience(dt);
    this.checkCheat();
    if (!this.dead && !this.leaving) { this.updatePlayer(dt); if (this.ctl.pressed('bomb')) this.useBomb(); if (this.ctl.pressed('potion')) this.usePotion(); }
    this.grace -= dt; this.comboT = (this.comboT || 0) - dt;
    if (this.comboT <= 0 && this.combo) { this.combo = 0; this.registry.set('combo', 0); }
    this.updateEnemies(dt);
    this.updateMovers(dt);
    this.updatePickups();
    this.updateHazards();
    this.updateNpcs();
    this.updateSign();
    this.updateAction();
    this.updateWorld(dt);
    this.updateOrbs(dt);
    this.updatePowers(dt);
    this.checkExits();

  }
}
Object.assign(GameScene.prototype, PlayerMixin, FusionMixin, BossMixin, BossMixin3);

function bubble(scene, x, y, text) {
  const t = scene.add.text(x, y, text, { fontFamily: FONT, fontSize: '9px', color: '#efeaff', backgroundColor: '#0b0a14dd', padding: { x: 4, y: 3 }, wordWrap: { width: 150 }, align: 'center' })
    .setOrigin(0.5, 1).setResolution(3).setDepth(40);
  const cam = scene.cameras.main;
  const half = t.width / 2;
  t.x = Phaser.Math.Clamp(x, half + 2, (scene.W || 480) - half - 2);
  return t;
}
