// Roque Castel — cinématique d'introduction : travelling de la lune jusqu'au château, le chevalier s'avance
'use strict';

function makeIntroArt(scene) {
  if (scene.textures.exists('ci_castle')) return;
  const tex = (key, w, h, fn) => { const t = scene.textures.createCanvas(key, w, h), c = t.getContext(); c.imageSmoothingEnabled = false; fn(c, w, h); t.refresh(); };
  const R = seeded(77);
  // ciel dégradé avec bandes tramées (style 16 bits)
  tex('ci_sky', 480, 560, (c, w, h) => {
    const cols = ['#07051a', '#0d0a26', '#140f33', '#1c1542', '#251c52', '#2f2462', '#3a2d70', '#45367a'];
    const band = h / cols.length;
    cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, Math.floor(i * band), w, Math.ceil(band) + 1); if (i < cols.length - 1) { c.fillStyle = cols[i + 1]; for (let y = 0; y < 6; y++) for (let x = (y % 2) * 2; x < w; x += 4) if (y > 2 || x % 8 < 4) c.fillRect(x, Math.floor((i + 1) * band) - 6 + y, 2, 1); } });
    for (let i = 0; i < 260; i++) { const x = Math.floor(R() * w), y = Math.floor(R() * h * 0.8), b = R(); c.fillStyle = b > 0.9 ? '#ffffff' : b > 0.6 ? '#cfc8f0' : '#7a70a8'; c.fillRect(x, y, 1, 1); if (b > 0.97) { c.fillStyle = 'rgba(207,200,240,0.5)'; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); } }
  });
  // lune avec cratères
  tex('ci_moon', 44, 44, (c) => {
    const P = new Pix(44, 44); P.e(22, 22, 20, 20, '#e9eeff'); shadeP(P, '#e9eeff', '#c8cff0', (x, y) => (x - 30) * (x - 30) + (y - 28) * (y - 28) < 260);
    [[14, 14, 4], [28, 12, 2.5], [24, 28, 5], [12, 28, 2.5], [33, 23, 2]].forEach(([x, y, r]) => { P.e(x, y, r, r, '#b0b8e0'); P.e(x - 0.8, y - 0.8, r * 0.6, r * 0.6, '#c8cff0'); });
    P.draw(c);
  });
  // chaîne de montagnes lointaines (cimes éclairées par la lune)
  const range = (key, w, h, col, lit, peaks, seed, snow) => tex(key, w, h, (c) => {
    const Rr = seeded(seed), ys = []; let y = h * 0.5;
    const pts = []; for (let i = 0; i <= peaks; i++) pts.push([i / peaks * w, h * (0.15 + Rr() * 0.55)]);
    for (let x = 0; x < w; x++) { const i = Math.min(peaks - 1, Math.floor(x / w * peaks)), [x0, y0] = pts[i], [x1, y1] = pts[i + 1], t = (x - x0) / (x1 - x0); y = y0 + (y1 - y0) * t + Math.sin(x * 0.7 + seed) * 1.5; ys.push(Math.round(y)); }
    for (let x = 0; x < w; x++) { c.fillStyle = col; c.fillRect(x, ys[x], 1, h - ys[x]); const up = x > 0 && ys[x - 1] > ys[x]; if (up) { c.fillStyle = lit; c.fillRect(x, ys[x], 1, snow ? 4 : 2); } }
    if (snow) for (let x = 0; x < w; x++) if (ys[x] < h * 0.3) { c.fillStyle = 'rgba(220,226,255,0.55)'; c.fillRect(x, ys[x], 1, 2 + (x % 3)); }
    for (let yy = 0; yy < h; yy += 2) for (let x = (yy % 4); x < w; x += 4) if (yy > ys[x] + 10 && yy < ys[x] + 16) { c.fillStyle = lit; c.globalAlpha = 0.25; c.fillRect(x, yy, 1, 1); c.globalAlpha = 1; }
  });
  range('ci_mtnFar', 640, 120, '#2a2152', '#6d62a8', 9, 3, true);
  range('ci_mtnMid', 640, 110, '#1b1538', '#3f3570', 13, 8, false);
  // sapins sur les collines du milieu
  tex('ci_pines', 640, 60, (c, w, h) => {
    const Rr = seeded(21); c.fillStyle = '#120e26'; c.fillRect(0, h - 20, w, 20);
    for (let x = 0; x < w; x += 5 + Math.floor(Rr() * 5)) { const th = 16 + Rr() * 26, bw = 4 + th * 0.22; for (let j = 0; j < th; j++) { const ww = Math.round(bw * j / th); c.fillStyle = j % 5 === 0 ? '#1e1840' : '#120e26'; c.fillRect(x - ww, h - 20 - th + j, ww * 2 + 1, 1); } }
  });
  // le château sur son rocher
  tex('ci_castle', 240, 200, (c, w, h) => {
    const P = new Pix(w, h), wall = '#231b3c', wallL = '#30264f', wallD = '#17122a', roof = '#1a1430', roofL = '#3a6f7a', rock = '#19142c', rockL = '#2c2448', win = '#ffb347';
    // rocher
    P.t(10, 200, 230, 200, 120, 120, rock); P.t(0, 200, 70, 150, 120, 200, rock); P.t(240, 200, 170, 150, 120, 200, rock);
    for (let i = 0; i < 40; i++) { const x = 30 + R() * 180, y = 150 + R() * 45; P.l(x, y, x + 6, y + 3, rockL); }
    const tower = (x, y, tw, th, rh, lit) => {
      P.r(x, y, tw, th, wall); P.r(x, y, 2, th, wallL); P.r(x + tw - 2, y, 2, th, wallD);
      for (let k = 0; k < tw; k += 4) P.r(x + k, y - 3, 2, 3, wall);
      P.t(x - 2, y - 3, x + tw + 1, y - 3, x + tw / 2, y - 3 - rh, roof); P.l(x - 2, y - 3, x + tw / 2, y - 3 - rh, roofL);
      P.l(x + tw / 2, y - 3 - rh, x + tw / 2, y - 9 - rh, '#8a84b0'); P.r(x + tw / 2 + 1, y - 9 - rh, 4, 2, '#7a1a2a');
      for (let wy = y + 6; wy < y + th - 6; wy += 10) for (let wx = x + 3; wx < x + tw - 3; wx += 6) if (lit && R() < 0.55) { P.r(wx, wy, 2, 4, win); P.p(wx, wy, '#ffe2a8'); } else P.r(wx, wy, 2, 4, wallD);
    };
    P.r(50, 120, 140, 40, wall); P.r(50, 120, 140, 2, wallL); for (let k = 50; k < 190; k += 5) P.r(k, 116, 3, 4, wall);
    tower(36, 92, 22, 70, 26, true); tower(182, 92, 22, 70, 26, true); tower(70, 64, 18, 60, 22, true); tower(152, 70, 18, 54, 20, true);
    tower(104, 30, 32, 100, 34, true); tower(92, 56, 12, 50, 16, true); tower(136, 52, 12, 54, 16, true);
    // grande porte éclairée
    for (let y = 132; y < 160; y++) for (let x = 108; x < 132; x++) { const dx = x - 120, dy = y - 142; if (y >= 142 ? Math.abs(dx) <= 10 : dx * dx + dy * dy <= 100) P.p(x, y, y > 150 ? '#ffb347' : '#e8853a'); }
    P.l(110, 142, 130, 142, '#7a4a2a'); P.l(120, 133, 120, 160, '#7a4a2a');
    P.r(101, 128, 38, 3, wallL);
    P.draw(c);
  });
  // colline au premier plan avec le chemin vert luisant
  tex('ci_hill', 560, 140, (c, w, h) => {
    c.fillStyle = '#100c20'; c.beginPath(); c.moveTo(0, 30); for (let x = 0; x <= w; x += 8) c.lineTo(x, 22 + Math.sin(x * 0.02) * 8 + Math.sin(x * 0.07) * 3); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    const cx = w / 2;
    for (let y = 18; y < h; y++) { const t = (y - 18) / (h - 18), half = 3 + t * t * 70, off = Math.sin(t * 5.5) * 30 * t; c.fillStyle = '#1b2f33'; c.fillRect(Math.round(cx + off - half), y, Math.round(half * 2), 1); c.fillStyle = '#3ee0b0'; c.fillRect(Math.round(cx + off - half), y, Math.max(1, Math.round(1 + t * 2)), 1); c.fillRect(Math.round(cx + off + half - 1 - t * 2), y, Math.max(1, Math.round(1 + t * 2)), 1); if (y % 7 === 0) { c.fillStyle = '#2a5a54'; c.fillRect(Math.round(cx + off - half * 0.4), y, Math.round(half * 0.3), 1); } }
    const Rr = seeded(5); for (let i = 0; i < 160; i++) { const x = Rr() * w, y = 30 + Rr() * (h - 30); c.fillStyle = Rr() < 0.5 ? '#1c1836' : '#241e44'; c.fillRect(Math.round(x), Math.round(y), 1, 2); c.fillRect(Math.round(x) + 1, Math.round(y) - 1, 1, 3); }
  });
  // arbres morts au premier plan
  tex('ci_tree', 90, 200, (c, w, h) => {
    c.strokeStyle = '#05040c'; c.lineCap = 'square';
    const br = (x, y, a, len, wd, d) => { if (d > 6 || len < 3) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; c.lineWidth = wd; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); br(x2, y2, a - 0.45 - R() * 0.3, len * 0.72, Math.max(1, wd * 0.65), d + 1); if (R() < 0.8) br(x2, y2, a + 0.4 + R() * 0.3, len * 0.66, Math.max(1, wd * 0.6), d + 1); };
    br(45, h, -Math.PI / 2 + 0.05, 60, 7, 0);
  });
  // chevalier vu de dos, deux pas de marche
  for (let f = 0; f < 2; f++) {
    const P = new Pix(18, 26), s = '#dfe4f5', g = '#9aa2c4', d = '#4d5277', cape = '#2a2458', capeL = '#4a4290', r = '#e8553a', R2 = '#ff3b3b';
    P.r(8, 0, 2, 3, r); P.r(7, 1, 1, 3, r); P.p(10, 1, R2);
    P.e(9, 7, 5, 4.5, g); P.e(8, 6, 3, 2.5, s); P.r(4, 9, 10, 2, d);
    P.t(3, 11, 15, 11, 9, 11, cape); P.r(3, 11, 12, 9, cape); P.t(2, 21, 16, 21, 9, 18, cape); P.l(4, 11, 3, 20, capeL); P.l(9, 12, 9, 20, '#1e1a44'); P.l(13, 12, 14, 20, '#1e1a44');
    P.r(14, 12, 1, 7, '#dfe4f5'); P.r(13, 18, 3, 1, '#ffd76a');
    const l = f ? [5, 11] : [6, 10], up = f ? [0, 2] : [2, 0];
    P.r(l[0], 21, 3, 4 - up[0], d); P.r(l[1], 21, 3, 4 - up[1], d); P.r(l[0], 25 - up[0], 3, 1, '#2a2e48'); P.r(l[1], 25 - up[1], 3, 1, '#2a2e48');
    moonRim(P); P.outline();
    tex('ci_knight' + f, 18, 26, (c) => P.draw(c));
  }
}

class IntroScene extends Phaser.Scene {
  constructor() { super('Intro'); }
  init(data) { this.next = (data && data.next) || 'Hub'; }
  create() {
    makeIntroArt(this);
    this.ctl = new Ctl(this); this.ctl.prime(); this.game.events.emit('hush'); document.body.classList.add('nopause');
    const cam = this.cameras.main, z = Math.max(2, this.scale.width / 480);
    this.z = z; cam.setZoom(z); cam.setBackgroundColor('#07051a');
    // calques (position finale, profondeur de parallaxe)
    this.layers = [];
    const L = (obj, sf) => { obj.bx = obj.x; obj.by = obj.y; obj.sf = sf; this.layers.push(obj); return obj; };
    L(this.add.image(240, 280, 'ci_sky'), 0.1);
    const halo = L(this.add.image(330, 290, 'glow').setTint(0xc8d8ff).setAlpha(0.35).setScale(4).setBlendMode('ADD'), 0.12);
    this.tweens.add({ targets: halo, alpha: 0.25, duration: 2600, yoyo: true, repeat: -1 });
    L(this.add.image(330, 290, 'ci_moon'), 0.12);
    this.clouds = L(this.add.tileSprite(240, 330, 560, 90, 'clouds').setAlpha(0.7), 0.2);
    L(this.add.image(240, 448, 'ci_mtnFar'), 0.35);
    L(this.add.image(240, 470, 'ci_mtnMid'), 0.55);
    L(this.add.image(240, 492, 'ci_pines'), 0.62);
    const castle = L(this.add.image(240, 432, 'ci_castle'), 0.72);
    this.wins = [];
    for (let i = 0; i < 9; i++) { const g = L(this.add.image(160 + Math.random() * 160, 380 + Math.random() * 60, 'glow').setTint(0xffb347).setScale(0.18).setAlpha(0).setBlendMode('ADD'), 0.72); this.wins.push(g); }
    this.time.addEvent({ delay: 500, loop: true, callback: () => { const g = pick(Math.random, this.wins); this.tweens.add({ targets: g, alpha: { from: 0, to: 0.8 }, duration: 500, yoyo: true, hold: 700 }); } });
    L(this.add.image(240, 462, 'glow').setTint(0xffb347).setAlpha(0.45).setScale(1.2).setBlendMode('ADD'), 0.72);
    this.fog = L(this.add.tileSprite(240, 500, 600, 60, 'fog').setAlpha(0.35), 0.8);
    L(this.add.image(240, 545, 'ci_hill'), 1);
    this.ff = L(this.add.particles(0, 0, 'px', { emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(40, 480, 400, 90) }, lifespan: 3500, speedY: { min: -10, max: -3 }, speedX: { min: -5, max: 5 }, scale: { start: 0.7, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: 0x6ff7d0, frequency: 90, blendMode: 'ADD' }), 1);
    this.knight = L(this.add.image(240, 600, 'ci_knight0').setOrigin(0.5, 1).setScale(2.2), 1);
    this.kShadow = L(this.add.image(240, 600, 'shadow').setScale(1.6).setAlpha(0.6), 1);
    L(this.add.image(20, 560, 'ci_tree').setOrigin(0.5, 1), 1.35);
    L(this.add.image(470, 575, 'ci_tree').setOrigin(0.5, 1).setFlipX(true).setScale(1.1), 1.35);
    L(this.add.image(-30, 590, 'ci_tree').setOrigin(0.5, 1).setScale(1.3), 1.5);
    // caméra : du ciel jusqu'au château
    this.camY = 140; this.camX = 240; this.zoomK = 1;
    this.tweens.add({ targets: this, camY: 400, duration: 6500, delay: 600, ease: 'Sine.InOut' });
    // le chevalier s'avance sur le chemin
    this.kt = 0; this.walking = false;
    this.time.delayedCall(5600, () => { this.walking = true; this.tweens.add({ targets: this, kt: 1, duration: 10500, ease: 'Sine.In' }); this.tweens.add({ targets: this, zoomK: 1.14, duration: 10500, ease: 'Sine.InOut' }); });
    // sous-titres
    this.sub = this.add.text(0, 0, '', { fontFamily: TFONT, fontSize: '22px', fontStyle: '600', color: '#e9e2ff', align: 'center', stroke: '#07051a', strokeThickness: 5, wordWrap: { width: Math.min(820, this.scale.width - 80) } }).setOrigin(0.5).setAlpha(0);
    this.sub.setShadow(0, 0, '#3ee0b0', 8, true, false);
    const lines = [[1800, 'On raconte qu\'au-delà des collines se dresse le château le plus mystique du monde.'], [6600, 'Des trésors, des légendes… et personne n\'en est jamais revenu.'], [11400, 'Cette nuit, un petit chevalier a décidé d\'aller voir par lui-même.']];
    lines.forEach(([t, txt]) => this.time.delayedCall(t, () => { this.sub.setText(txt); this.tweens.add({ targets: this.sub, alpha: { from: 0, to: 1 }, duration: 700, hold: 3200, yoyo: true }); }));
    this.skip = this.add.text(0, 0, IS_TOUCH ? 'Touchez pour passer' : 'Appuie pour passer', { fontFamily: FONT, fontSize: '15px', color: '#8f86b8' }).setOrigin(1, 1).setAlpha(0);
    // textes sur une seconde caméra sans zoom
    this.uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.uiCam.ignore(this.layers); cam.ignore([this.sub, this.skip]);
    this.time.delayedCall(1200, () => this.tweens.add({ targets: this.skip, alpha: 0.8, duration: 500 }));
    this.time.delayedCall(16800, () => this.finish());
    this.input.on('pointerdown', () => this.time.now > 600 && this.finish());
    cam.fadeIn(1400, 0, 0, 0);
    Snd.play('title');
    this.done = false; this.stepT = 0;
  }
  finish() {
    if (this.done) return; this.done = true; Save.data.cine = true; Save.save();
    this.cameras.main.fadeOut(900, 0, 0, 0); this.uiCam.fadeOut(900, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => { document.body.classList.remove('nopause'); this.scene.start(this.next); });
  }
  update(t, dl) {
    this.ctl.update();
    if (this.ctl.pressed('confirm') || this.ctl.pressed('act') || this.ctl.pressed('attack') || this.ctl.pressed('back')) this.finish();
    const cam = this.cameras.main, z = this.z * this.zoomK;
    cam.setZoom(z); cam.centerOn(this.camX, this.camY + (this.zoomK - 1) * 120);
    const mid = this.camY;
    this.layers.forEach(o => { o.y = o.by + (mid - 400) * (1 - o.sf); o.x = o.bx; });
    this.clouds.tilePositionX += dl * 0.004; this.fog.tilePositionX += dl * 0.006;
    // chemin : du bas de l'écran jusqu'à la porte du château (perspective)
    const k = this.kt, path = (u) => [240 + Math.sin((1 - u) * 5.5) * 30 * (1 - u) * 0.9, lerp(575, 496, Math.pow(u, 0.7))];
    const [kx, ky] = path(k), sc = lerp(2.2, 0.32, Math.pow(k, 0.8));
    this.knight.bx = kx; this.knight.by = ky; this.knight.x = kx; this.knight.y = ky + (mid - 400) * 0;
    this.knight.setScale(sc);
    this.kShadow.x = kx; this.kShadow.y = ky; this.kShadow.setScale(sc * 0.8, sc * 0.6);
    if (this.walking && k < 0.995) { this.stepT += dl; if (this.stepT > 260) { this.stepT = 0; this.knight.setTexture(this.knight.texture.key === 'ci_knight0' ? 'ci_knight1' : 'ci_knight0'); if (k < 0.5) Snd.sfx('skel_step'); } }
    if (k > 0.97) this.knight.setAlpha(Math.max(0, (1 - k) / 0.03));
    this.sub.setPosition(this.scale.width / 2, this.scale.height - 56);
    this.skip.setPosition(this.scale.width - 16, this.scale.height - 10);
  }
}
