// Roque Castel — menu Paramètres : choisir ses touches, régler les volumes
'use strict';
class SettingsScene extends Phaser.Scene {
  constructor() { super('Settings'); }
  init(data) { this.back = (data && data.back) || 'Title'; }
  create() {
    this.wait = null; this.closed = false; this.t0 = Date.now();
    this.ctl = new Ctl(this); this.ctl.prime(); document.body.classList.add('nopause', 'menu');
    centerWide(this); this.add.rectangle(480, 270, 3000, 540, 0x07060f, 0.96);
    this.add.text(480, 34, 'Paramètres', { fontFamily: TFONT, fontSize: '28px', fontStyle: '700', color: '#e9e2ff' }).setOrigin(0.5).setShadow(0, 0, '#3ee0b0', 10, true, true);
    const g = this.add.graphics(); TalkScene.prototype.ornament.call(this, g, 480, 58, 520, 0x9ff7e0, 0.8);
    const touch = document.body.classList.contains('touch'), d = Save.data;
    // lignes : volumes, puis les touches (sur ordinateur seulement)
    this.items = [
      { kind: 'vol', key: 'volM', label: 'Volume de la musique' },
      { kind: 'vol', key: 'volS', label: 'Volume des bruitages' }
    ];
    if (!touch) { KEY_ACTIONS.forEach(([a, n]) => this.items.push({ kind: 'key', key: a, label: n })); this.items.push({ kind: 'reset', label: 'Touches par défaut' }); }
    this.items.push({ kind: 'back', label: 'Retour' });
    const top = 84, gap = touch ? 44 : 27;
    this.rows = this.items.map((it, i) => {
      const y = top + i * gap;
      const bg = this.add.rectangle(480, y, 560, gap - 4, 0x16121f, 1).setStrokeStyle(1, 0x2a2440).setInteractive({ useHandCursor: true });
      const l = this.add.text(it.kind === 'back' || it.kind === 'reset' ? 480 : 220, y, it.label, { fontFamily: FONT, fontSize: '16px', color: '#cfc8f0' }).setOrigin(it.kind === 'back' || it.kind === 'reset' ? 0.5 : 0, 0.5);
      const v = this.add.text(740, y, '', { fontFamily: FONT, fontSize: '16px', color: '#ffd76a' }).setOrigin(1, 0.5);
      bg.on('pointerdown', (pt) => { if (Date.now() - this.t0 < 250 || this.wait) return; this.sel = i; this.refresh(); this.use(it, pt.worldX > 480 ? 1 : -1, true); });
      bg.on('pointerover', () => { if (this.wait) return; this.sel = i; this.refresh(); });
      return { bg, l, v, it };
    });
    this.help = this.add.text(480, 524, '', { fontFamily: FONT, fontSize: '12px', color: '#8f86b8', align: 'center' }).setOrigin(0.5, 1);
    this.sel = 0; this.refresh();
    // attente d'une touche à attribuer
    this.input.keyboard.on('keydown', (e) => {
      if (!this.wait) return;
      const a = this.wait; this.wait = null;
      if (e.keyCode !== 27) { KeyBind.set(a, e.keyCode); Snd.sfx('bind'); } else Snd.sfx('close');
      this.time.delayedCall(0, () => { this.ctl.bind(); this.ctl.prime(); this.refresh(); });
    });
    Snd.sfx('whoosh');
  }
  vol(k) { const v = Save.data[k]; return v === undefined ? 10 : v; }
  use(it, dir, click) {
    const d = Save.data;
    if (it.kind === 'vol') { let v = this.vol(it.key) + (dir || 1); d[it.key] = Phaser.Math.Clamp(v, 0, 10); Snd.setVol(this.vol('volM') / 10, this.vol('volS') / 10); Save.save(); Snd.sfx('select'); }
    else if (it.kind === 'key') { this.wait = it.key; Snd.sfx('confirm'); }
    else if (it.kind === 'reset') { KeyBind.reset(); this.ctl.bind(); Snd.sfx('bind'); }
    else if (it.kind === 'back') return this.close();
    this.refresh();
  }
  refresh() {
    this.rows.forEach((r, i) => {
      const on = i === this.sel, it = r.it;
      r.bg.setFillStyle(on ? 0x2a1f44 : 0x16121f, 1).setStrokeStyle(on ? 2 : 1, on ? 0x6ff7d0 : 0x2a2440);
      r.l.setColor(on ? '#efeaff' : '#cfc8f0');
      if (it.kind === 'vol') { const v = this.vol(it.key); r.v.setText('‹ ' + '█'.repeat(v) + '░'.repeat(10 - v) + ' ›'); }
      else if (it.kind === 'key') r.v.setText(this.wait === it.key ? 'Appuie sur une touche…' : KeyBind.name(KeyBind.code(it.key))).setColor(this.wait === it.key ? '#6ff7d0' : '#ffd76a');
    });
    const touch = document.body.classList.contains('touch');
    this.help.setText(this.wait ? 'Appuie sur la nouvelle touche (Échap pour annuler). Si elle est déjà prise, les deux touches sont échangées.'
      : touch ? 'Touche un volume pour le changer.'
        : 'Clique une touche pour la changer · ← → règlent les volumes · Échap pour revenir\nToujours actifs : flèches, Entrée (action) · ↑ ou Z + épée : coup vers le haut sans sauter · Souris : clic gauche épée, clic droit roulade, molette action');
  }
  close() {
    if (this.closed) return; this.closed = true; Snd.sfx('close');
    document.body.classList.remove('menu'); if (this.back === 'Title') document.body.classList.remove('nopause');
    // reprise différée : sinon le même clic traverse et active le menu du dessous
    const g = this.game, back = this.back; this.scene.stop(); setTimeout(() => g.scene.resume(back), 60);
  }
  update() {
    if (this.closed) return;
    if (this.wait) return; // le clavier est écouté par l'événement keydown
    this.ctl.update(); const n = this.rows.length;
    if (Date.now() - this.t0 < 250) return;
    if (this.ctl.pressed('back') || this.ctl.pressed('roll')) return this.close();
    if (this.ctl.pressed('down')) { this.sel = (this.sel + 1) % n; Snd.sfx('tick'); this.refresh(); }
    if (this.ctl.pressed('up')) { this.sel = (this.sel + n - 1) % n; Snd.sfx('tick'); this.refresh(); }
    const it = this.rows[this.sel].it;
    if (it.kind === 'vol' && (this.ctl.pressed('left') || this.ctl.pressed('right'))) this.use(it, this.ctl.pressed('left') ? -1 : 1);
    if (this.ctl.pressed('confirm') || this.ctl.pressed('act')) this.use(it, 1);
  }
}

// ---------- Collection : les objets déjà obtenus et leur explication ----------
class CollectionScene extends Phaser.Scene {
  constructor() { super('Collection'); }
  init(data) { this.back = (data && data.back) || 'Title'; }
  create() {
    this.closed = false; this.t0 = Date.now();
    const d = Save.data; d.seen = d.seen || [];
    // ce que la partie en cours a déjà donné compte aussi
    if (d.run) { (d.run.ups || []).forEach(markSeen); if (d.run.weapon) markSeen(d.run.weapon); }
    this.ctl = new Ctl(this); this.ctl.prime(); document.body.classList.add('nopause', 'menu');
    centerWide(this); this.add.rectangle(480, 270, 3000, 540, 0x07060f, 0.97);
    // ordre : armes, pouvoirs, pouvoirs d'âmes, fusions
    const all = Object.keys(UPG), rank = k => UPG[k].fu ? 3 : UPG[k].weapon ? 0 : UPG[k].s ? 2 : 1;
    this.ids = all.sort((a, b) => rank(a) - rank(b));
    const seen = this.ids.filter(k => d.seen.includes(k)).length;
    this.add.text(480, 30, 'Collection', { fontFamily: TFONT, fontSize: '28px', fontStyle: '700', color: '#e9e2ff' }).setOrigin(0.5).setShadow(0, 0, '#3ee0b0', 10, true, true);
    this.add.text(480, 58, seen + ' / ' + this.ids.length + ' objets découverts', { fontFamily: FONT, fontSize: '14px', color: '#9ff7e0' }).setOrigin(0.5);
    // grille à gauche (défilante), fiche à droite
    const COLS = 8, CS = 46, gx = 100, top = 84, bot = 470;
    this.COLS = COLS; this.CS = CS; this.top = top; this.view = bot - top;
    this.list = this.add.container(0, 0);
    const mk = this.make.graphics({ add: false }); mk.fillStyle(0xffffff).fillRect(gx - 30, top - 4, COLS * CS + 20, bot - top + 8); this.list.setMask(mk.createGeometryMask());
    this.cells = this.ids.map((id, i) => {
      const x = gx + (i % COLS) * CS, y = top + 22 + Math.floor(i / COLS) * CS, has = d.seen.includes(id), u = UPG[id];
      const bg = this.add.rectangle(x, y, CS - 6, CS - 6, has ? 0x1c1630 : 0x110e1a, 1).setStrokeStyle(1, has ? (u.fu ? 0x8a5ac8 : u.weapon ? 0xc8962a : 0x3e8a78) : 0x241e36).setInteractive({ useHandCursor: true });
      const ic = this.add.image(x, y, 'ic_' + id).setScale(2.2);
      if (!has) ic.setTintFill(0x2a2440);
      bg.on('pointerup', (pt) => { if (this.dragged || Date.now() - this.t0 < 250) return; if (pt.worldY < top || pt.worldY > bot) return; this.sel = i; Snd.sfx('tick'); this.refresh(); });
      this.list.add([bg, ic]);
      return { bg, ic, id, has };
    });
    this.scroll = 0; this.maxScroll = Math.max(0, Math.ceil(this.ids.length / COLS) * CS - this.view + 26);
    this.input.on('pointerdown', (pt) => { this.dragY = pt.y; this.drag0 = this.scroll; this.dragged = false; });
    this.input.on('pointermove', (pt) => { if (!pt.isDown || this.dragY === undefined) return; const dy = (pt.y - this.dragY) / RES; if (Math.abs(dy) > 6) this.dragged = true; if (this.dragged) this.setScroll(this.drag0 - dy); });
    this.input.on('wheel', (pt, o, dx, dy) => this.setScroll(this.scroll + dy * 0.5));
    // fiche
    const px = 500;
    this.add.rectangle(px + 200, 277, 420, 386, 0x120f1e, 1).setStrokeStyle(1, 0x2a2440);
    this.fGlow = this.add.image(px + 200, 170, 'glow').setAlpha(0.3).setScale(1.8).setBlendMode('ADD');
    this.fIc = this.add.image(px + 200, 170, 'ic_' + this.ids[0]).setScale(5);
    this.fName = this.add.text(px + 200, 236, '', { fontFamily: TFONT, fontSize: '22px', fontStyle: '700', color: '#efeaff', align: 'center', wordWrap: { width: 380 } }).setOrigin(0.5);
    this.fKind = this.add.text(px + 200, 264, '', { fontFamily: FONT, fontSize: '13px', color: '#8f86b8' }).setOrigin(0.5);
    this.fDesc = this.add.text(px + 200, 290, '', { fontFamily: FONT, fontSize: '16px', color: '#efeaff', align: 'center', wordWrap: { width: 380 }, lineSpacing: 4 }).setOrigin(0.5, 0);
    this.fExtra = this.add.text(px + 200, 440, '', { fontFamily: FONT, fontSize: '13px', color: '#ffd76a', align: 'center', wordWrap: { width: 380 } }).setOrigin(0.5, 1);
    this.backB = this.add.text(480, 504, 'Retour', { fontFamily: FONT, fontSize: '20px', color: '#cfc8f0', backgroundColor: '#221a38', padding: { x: 22, y: 6 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.backB.on('pointerdown', () => this.close());
    this.sel = Math.max(0, this.cells.findIndex(c => c.has)); this.refresh();
    Snd.sfx('whoosh');
  }
  setScroll(v) { this.scroll = Phaser.Math.Clamp(v, 0, this.maxScroll); this.list.y = -this.scroll; }
  refresh() {
    this.cells.forEach((c, i) => c.bg.setStrokeStyle(i === this.sel ? 2 : 1, i === this.sel ? 0x6ff7d0 : c.has ? (UPG[c.id].fu ? 0x8a5ac8 : UPG[c.id].weapon ? 0xc8962a : 0x3e8a78) : 0x241e36));
    const c = this.cells[this.sel], u = UPG[c.id];
    const row = Math.floor(this.sel / this.COLS), y = row * this.CS;
    if (y - this.scroll > this.view - this.CS - 10) this.setScroll(y - this.view + this.CS + 10); else if (y - this.scroll < 0) this.setScroll(y);
    this.fIc.setTexture('ic_' + c.id);
    if (!c.has) {
      this.fIc.setTintFill(0x2a2440); this.fGlow.setVisible(false);
      this.fName.setText('???').setColor('#6a6290'); this.fKind.setText(u.fu ? 'Fusion' : u.weapon ? 'Arme' : 'Pouvoir');
      this.fDesc.setText('Pas encore découvert.\nOuvre des coffres, achète chez le marchand et essaie des fusions chez le mage.');
      this.fExtra.setText(u.s && !isUnlocked(c.id) ? 'Se réveille à l\'autel des âmes (' + u.s + ' âme' + (u.s > 1 ? 's' : '') + ')' : '');
      return;
    }
    const col = '#' + (u.c || 0xefeaff).toString(16).padStart(6, '0');
    this.fIc.clearTint(); this.fGlow.setVisible(true).setTint(u.c || 0xffffff);
    this.fName.setText(u.n).setColor(col);
    this.fKind.setText(u.fu ? (u.weapon ? 'Arme forgée' : 'Fusion') : u.weapon ? 'Arme' : u.s ? 'Pouvoir d\'âme' : 'Pouvoir');
    this.fDesc.setText(u.d);
    const F = typeof FUSIONS !== 'undefined' && FUSIONS[c.id];
    const nm = k => k === 'epee' ? 'Petite épée' : (UPG[k] ? UPG[k].n : k);
    this.fExtra.setText(F ? 'Fusion de : ' + nm(F.of[0]) + ' + ' + nm(F.of[1]) : '');
  }
  close() {
    if (this.closed) return; this.closed = true; Snd.sfx('close');
    document.body.classList.remove('menu'); if (this.back === 'Title') document.body.classList.remove('nopause');
    // reprise différée : sinon le même clic traverse et active le menu du dessous
    const g = this.game, back = this.back; this.scene.stop(); setTimeout(() => g.scene.resume(back), 60);
  }
  update() {
    if (this.closed) return;
    this.ctl.update(); if (Date.now() - this.t0 < 250) return;
    if (this.ctl.pressed('back') || this.ctl.pressed('roll') || this.ctl.pressed('confirm') || this.ctl.pressed('act')) return this.close();
    const n = this.cells.length; let s = this.sel;
    if (this.ctl.pressed('right')) s++; if (this.ctl.pressed('left')) s--;
    if (this.ctl.pressed('down')) s += this.COLS; if (this.ctl.pressed('up')) s -= this.COLS;
    s = Phaser.Math.Clamp(s, 0, n - 1);
    if (s !== this.sel) { this.sel = s; Snd.sfx('tick'); this.refresh(); }
  }
}
