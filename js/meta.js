// Roque Castel — hauts faits, statistiques de partie, objectifs qui donnent envie d'y retourner
'use strict';
// p(d) renvoie [valeur, objectif] pour afficher la progression
const ACH = [
  { id: 'k10', n: 'Premier sang', d: 'Vaincre 10 ennemis', r: 1, p: d => [d.kills, 10] },
  { id: 'f3', n: 'Plus bas que terre', d: 'Atteindre l\'étage 3', r: 1, p: d => [d.best, 3] },
  { id: 'sec1', sec: true, n: 'Murs creux', d: 'Découvrir une salle secrète', r: 1, p: d => [d.st.secrets, 1] },
  { id: 'ratroi', n: 'Régicide', d: 'Vaincre le Rat-Roi', r: 1, p: d => [d.st.bosses.ratroi || 0, 1] },
  { id: 'combo20', n: 'Danse des lames', d: 'Enchaîner un combo de 20', r: 1, p: d => [d.st.maxCombo, 20] },
  { id: 'rich', n: 'Bourse pleine', d: 'Avoir 150 pièces en une partie', r: 1, p: d => [d.st.richest, 150] },
  { id: 'f5', n: 'À mi-chemin', d: 'Atteindre l\'étage 5', r: 2, p: d => [d.best, 5] },
  { id: 'flaw', sec: true, n: 'Sans une égratignure', d: 'Finir un étage sans être touché', r: 2, p: d => [d.st.flaw, 1] },
  { id: 'gold', sec: true, n: 'Fortune fugace', d: 'Attraper un rat doré', r: 2, p: d => [d.st.golden, 1] },
  { id: 'chest10', n: 'Collectionneur', d: 'Ouvrir 10 coffres de compétences', r: 2, p: d => [d.st.chests, 10] },
  { id: 'k100', n: 'Chasseur des geôles', d: 'Vaincre 100 ennemis', r: 2, p: d => [d.kills, 100] },
  { id: 'die10', sec: true, n: 'Obstiné', d: 'Tomber 10 fois et revenir quand même', r: 1, p: d => [d.deaths, 10] },
  { id: 'bourreau', n: 'La hache est tombée', d: 'Vaincre le Bourreau', r: 2, p: d => [d.st.bosses.bourreau || 0, 1] },
  { id: 'sec5', sec: true, n: 'Rien ne m\'échappe', d: 'Découvrir 5 salles secrètes', r: 2, p: d => [d.st.secrets, 5] },
  { id: 'f8', n: 'Les profondeurs', d: 'Atteindre l\'étage 8', r: 2, p: d => [d.best, 8] },
  { id: 'combo50', sec: true, n: 'Tempête d\'acier', d: 'Enchaîner un combo de 50', r: 3, p: d => [d.st.maxCombo, 50] },
  { id: 'geolier', n: 'Les clés du Geôlier', d: 'Vaincre le Geôlier', r: 3, p: d => [d.st.bosses.geolier || 0, 1] },
  { id: 'k500', n: 'Fléau des Cachots', d: 'Vaincre 500 ennemis', r: 3, p: d => [d.kills, 500] }
];
const Meta = {
  // statistiques permanentes (rangées dans la sauvegarde)
  st() {
    const d = Save.data;
    d.st = Object.assign({ secrets: 0, chests: 0, maxCombo: 0, flaw: 0, golden: 0, richest: 0, bosses: {} }, d.st || {});
    if (!Array.isArray(d.ach)) d.ach = [];
    return d.st;
  },
  // statistiques de la partie en cours
  run() { const r = Save.data.run; if (!r) return {}; return r.st || (r.st = { kills: 0, rooms: 0, combo: 0, chests: 0, secrets: 0 }); },
  add(k, n = 1) { const s = this.st(); if (k in s) s[k] += n; const r = this.run(); if (k in r) r[k] += n; this.check(); },
  max(k, v) { const s = this.st(); if (v > s[k]) { s[k] = v; this.check(); } const r = this.run(); if (k === 'maxCombo' && v > (r.combo || 0)) r.combo = v; },
  progress(a) { const [v, g] = a.p(Save.data); return [Math.min(v || 0, g), g]; },
  done(id) { this.st(); return Save.data.ach.includes(id); },
  check() {
    this.st(); const d = Save.data;
    for (const a of ACH) {
      if (d.ach.includes(a.id)) continue;
      const [v, g] = this.progress(a);
      if (v >= g) { d.ach.push(a.id); d.souls = (d.souls || 0) + a.r; Save.save(); if (window.ROQUE) window.ROQUE.events.emit('ach', a); }
    }
  },
  // l'objectif le plus proche, pour donner une raison de relancer une partie
  next() {
    this.st(); let best = null, bs = -1;
    for (const a of ACH) { if (Save.data.ach.includes(a.id) || a.sec) continue; const [v, g] = this.progress(a); const s = v / g; if (s > bs) { bs = s; best = a; } }
    return best;
  },
  // le prochain pouvoir à réveiller à l'autel
  nextPower() {
    const d = Save.data; const ids = Object.keys(UPG).filter(k => UPG[k].s && !d.unlocked.includes(k)).sort((a, b) => UPG[a].s - UPG[b].s);
    return ids[0] || null;
  }
};

// Liste des hauts faits (depuis l'écran titre)
class AchScene extends Phaser.Scene {
  constructor() { super('Ach'); }
  create() {
    this.ctl = new Ctl(this); this.ctl.prime(); this.game.events.emit('hush'); document.body.classList.add('nopause');
    Meta.st(); const d = Save.data;
    centerWide(this); this.add.rectangle(480, 270, 3000, 540, 0x07060f, 0.95);
    this.add.text(480, 40, 'Hauts faits', { fontFamily: TFONT, fontSize: '30px', fontStyle: '700', color: '#e8d8a8' }).setOrigin(0.5).setShadow(0, 0, '#3ee0b0', 10, true, true);
    const g = this.add.graphics(); TalkScene.prototype.ornament.call(this, g, 480, 66, 520, 0x9ff7e0, 0.8);
    const total = ACH.reduce((s, a) => s + a.r, 0), got = ACH.filter(a => d.ach.includes(a.id));
    this.add.text(480, 86, got.length + ' / ' + ACH.length + ' · ' + got.reduce((s, a) => s + a.r, 0) + ' / ' + total + ' âmes gagnées', { fontFamily: FONT, fontSize: '15px', color: '#9ff7e0' }).setOrigin(0.5);
    const half = Math.ceil(ACH.length / 2);
    ACH.forEach((a, i) => {
      const col = i < half ? 0 : 1, row = i % half, x = col ? 492 : 108, y = 118 + row * 40;
      const has = d.ach.includes(a.id), [v, gl] = Meta.progress(a), hid = a.sec && !has;
      const bg = this.add.rectangle(x + 180, y + 14, 370, 36, has ? 0x24382f : 0x0e0c16, has ? 0.95 : 0.9).setStrokeStyle(has ? 2 : 1, has ? 0xe8d8a8 : 0x2a2440);
      if (has) { const gl2 = this.add.image(x + 180, y + 14, 'glow').setTint(0x6ff7d0).setAlpha(0.12).setScale(3.4, 0.7).setBlendMode('ADD'); this.tweens.add({ targets: gl2, alpha: 0.22, duration: 1400 + i * 50, yoyo: true, repeat: -1 }); }
      this.add.text(x + 8, y + 1, has ? '✦ ' + a.n : hid ? '? ? ?' : a.n, { fontFamily: TFONT, fontSize: '14px', fontStyle: '700', color: has ? '#ffe9a8' : '#5d567c' });
      this.add.text(x + 8, y + 18, hid ? 'Haut fait secret. À toi de le trouver…' : a.d + (has || gl === 1 ? '' : '  (' + v + '/' + gl + ')'), { fontFamily: FONT, fontSize: '11px', color: has ? '#9ff7e0' : '#4f4a68' });
      this.add.text(x + 358, y + 14, '+' + a.r, { fontFamily: FONT, fontSize: '14px', color: has ? '#6ff7d0' : '#4f4a68' }).setOrigin(1, 0.5);
      this.add.image(x + 336, y + 14, 'soul').setScale(0.9).setAlpha(has ? 1 : 0.25);
    });
    const back = this.add.text(480, 118 + half * 40 + 16, '› Retour ‹', { fontFamily: FONT, fontSize: '18px', color: '#6ff7d0', padding: { x: 14, y: 4 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    back.on('pointerdown', () => this.close());
  }
  close() { document.body.classList.remove('nopause'); this.scene.stop(); this.scene.resume('Title'); }
  update() { this.ctl.update(); if (this.ctl.pressed('back') || this.ctl.pressed('roll') || this.ctl.pressed('confirm') || this.ctl.pressed('act') || this.ctl.pressed('attack')) this.close(); }
}
