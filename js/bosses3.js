// Roque Castel — v0.22 : chaque étage a son propre pool de gardiens, tiré au hasard à chaque partie.
// 9 nouveaux boss (dont la Dame blanche et quelques horreurs), chacun avec son pantin animé et son combat.
'use strict';

// ---------- Les pools ----------
// kind = pantin + combat ; les boss d'origine (FLOOR_BOSS) restent dans chaque pool
const NEW_BOSSES = {
  1: [{ kind: 'araignee', skin: 'araignee', name: 'La Mère-Araignée' }],
  2: [{ kind: 'pendu', skin: 'pendu', name: 'Le Pendu', mega: true }],
  3: [{ kind: 'glouton', skin: 'glouton', name: 'Le Glouton' }],
  4: [{ kind: 'marmite', skin: 'marmite', name: 'La Marmite Ensorcelée', mega: true }],
  5: [{ kind: 'lecteur', skin: 'lecteur', name: 'Le Lecteur sans visage' }],
  6: [{ kind: 'grimoire', skin: 'grimoire', name: 'Le Grimoire Vivant', mega: true }],
  7: [{ kind: 'dame', skin: 'dame', name: 'La Dame Blanche' }],
  8: [{ kind: 'poupee', skin: 'poupee', name: 'La Poupée', mega: true }],
  9: [{ kind: 'heraut', skin: 'heraut', name: 'Le Héraut sans tête' }]
};
// corps physique (w, h), points de vie (calés sur la difficulté de l'étage), vol, cris
const BOSS3 = {
  araignee: { w: 44, h: 28, hp: 34, roar: 'skitter', hurt: 'skitter' },
  pendu: { w: 20, h: 62, hp: 95, fly: true, roar: 'moan', hurt: 'creak' },
  glouton: { w: 46, h: 52, hp: 66, roar: 'gulp', hurt: 'gulp' },
  marmite: { w: 48, h: 52, hp: 112, roar: 'bubble', hurt: 'ge_clank' },
  lecteur: { w: 20, h: 66, hp: 82, fly: true, roar: 'whisper', hurt: 'page' },
  grimoire: { w: 46, h: 26, hp: 118, fly: true, roar: 'flap', hurt: 'page' },
  dame: { w: 20, h: 70, hp: 118, fly: true, roar: 'scream', hurt: 'moan' },
  poupee: { w: 24, h: 70, hp: 148, roar: 'musicbox', hurt: 'crack' },
  heraut: { w: 22, h: 56, hp: 168, roar: 'ge_roar', hurt: 'ge_clank' }
};
Object.assign(BOSS_AI, { araignee: 'araignee', pendu: 'pendu', glouton: 'glouton', marmite: 'marmite', lecteur: 'lecteur', grimoire: 'grimoire', dame: 'dame', poupee: 'poupee', heraut: 'heraut' });
// choix du boss d'un étage : fixe pour une partie (même graine), au hasard d'une partie à l'autre
function pickFloorBoss(seed, floor) {
  const f = Math.min(10, floor), pool = [FLOOR_BOSS[f] || FLOOR_BOSS[1]].concat(NEW_BOSSES[f] || []);
  const ar = typeof Save !== 'undefined' && Save.data && Save.data.run && Save.data.run.arena && Save.data.run.seed === seed ? Save.data.run.arena : null;
  if (ar) { const b = pool.find(p => (p.skin || p.kind) === ar); if (b) return b; }
  if (typeof window !== 'undefined' && window.BOSS_FORCE) { const b = pool.find(p => p.kind === window.BOSS_FORCE || p.skin === window.BOSS_FORCE); if (b) return b; }
  const h = Math.imul((seed | 0) ^ 0x5bd1e995, 2654435761 + f * 40503) >>> 0;
  return pool[((h >>> 11) ^ (h & 2047)) % pool.length];
}

// ---------- Graphismes ----------
function makeBoss3Art(scene) {
  const K = '#0b0a14';
  const px = (key, w, h, fn, o = {}) => { const P = new Pix(w, h); fn(P); if (o.rim !== false && typeof moonRim === 'function') moonRim(P); if (o.ol !== false) P.outline(); P.tex(scene, key); return P; };
  // ===== La Mère-Araignée =====
  {
    const c1 = '#2a1e30', c2 = '#3c2b44', c3 = '#523c5c', hair = '#6a5474', bone = '#d8cfc0';
    px('ar_abd', 32, 26, P => {
      P.e(16, 13, 15, 12, c1); P.e(14, 11, 12, 9, c2); P.e(12, 9, 7, 5, c3);
      // tête de mort sur le dos
      P.e(16, 11, 5, 4.5, bone); P.r(13, 14, 7, 3, bone); P.r(13, 10, 2, 2, K).r(18, 10, 2, 2, K); P.p(16, 13, K); P.p(14, 16, K).p(16, 16, K).p(18, 16, K);
      for (let i = 0; i < 16; i++) { const a = Math.PI * 0.9 + i * 0.18, x = 16 + Math.cos(a) * 15, y = 13 + Math.sin(a) * 12; P.p(x, y - 1, hair); }
      P.r(29, 12, 3, 3, '#1a1220'); P.p(31, 13, '#c8b8c8');
    });
    px('ar_tho', 22, 17, P => {
      P.e(10, 9, 10, 7.5, c1); P.e(9, 7, 7, 5, c2); P.e(8, 6, 4, 2.5, c3);
      // grappe d'yeux rouges
      [[15, 5, 2], [18, 6, 1.6], [13, 3, 1.2], [17, 3, 1.2], [19, 8.5, 1.1], [14, 8, 1.1]].forEach(([x, y, r]) => { P.e(x, y, r, r, '#ff2a2a'); P.p(x - 0.4, y - 0.6, '#ffd0c0'); });
      P.p(4, 4, hair).p(6, 2, hair).p(11, 1, hair);
    });
    px('ar_fang', 7, 10, P => { P.r(1, 0, 4, 4, c2); P.l(2, 3, 3, 7, '#1a1218').l(3, 3, 4, 7, '#1a1218'); P.p(3, 8, bone).p(2, 9, bone); P.p(4, 6, '#7aff8a'); });
    px('ar_leg1', 5, 17, P => { P.r(1, 0, 3, 17, c2); P.r(1, 0, 1, 17, c3); P.r(1, 5, 3, 1, hair).r(1, 11, 3, 1, hair); P.r(0, 15, 5, 2, bone); }, { rim: false });
    px('ar_leg2', 4, 20, P => { P.r(1, 0, 2, 16, c1); P.r(1, 0, 1, 16, c3); P.l(1, 16, 2, 19, bone); P.p(0, 3, hair).p(3, 8, hair).p(0, 12, hair); }, { rim: false });
    px('ar_web', 8, 8, P => { P.e(4, 4, 3.5, 3.5, '#e8ecf4'); P.e(4, 4, 2, 2, '#ffffff'); P.p(1, 1, '#c8d0e0').p(6, 6, '#c8d0e0'); }, { rim: false });
    px('ar_webp', 26, 7, P => { for (let i = 0; i < 5; i++) P.l(2 + i * 5, 6, 13, 0, '#d8dcec'); P.l(0, 6, 25, 6, '#e8ecf4'); P.l(4, 4, 22, 4, '#c8d0e0'); P.l(8, 2, 18, 2, '#c8d0e0'); }, { ol: false, rim: false });
    px('ar_egg', 10, 11, P => { P.e(5, 6, 4.5, 5, '#d8d0c8'); P.e(4, 5, 2.5, 3, '#f0eae0'); P.l(1, 4, 9, 8, '#a8a090'); P.l(1, 8, 9, 3, '#a8a090'); P.p(6, 7, '#8a2a4a'); });
    px('ar_baby', 11, 7, P => { P.e(4, 3, 3, 2.5, c2); P.e(8, 3.5, 2, 2, c1); P.p(9, 3, '#ff2a2a').p(8, 2, '#ff2a2a'); for (let i = 0; i < 4; i++) { P.l(2 + i * 2, 4, i * 3 - 1, 6, c1); } });
  }
  // ===== Le Pendu =====
  {
    const sack = '#8a7a5a', sackS = '#6a5a40', sackH = '#a8986e', rope = '#b09a60', ropeS = '#7a6a40', skin = '#9aa08e', skinS = '#727a6a', cloth = '#4a5248', clothS = '#343a34';
    px('pe_head', 16, 18, P => {
      P.e(8, 9, 6.5, 7.5, sack); shadeP(P, sack, sackS, (x, y) => x + y > 17); P.e(6, 6, 3, 3, sackH);
      P.r(4, 9, 3, 2, '#1a1410').r(10, 9, 3, 2, '#1a1410'); P.p(5, 9, '#ff3b3b').p(11, 9, '#ff3b3b');
      for (let x = 3; x < 14; x += 2) P.p(x, 13, '#3a2a1a'); P.l(3, 12, 13, 12, sackS);
      P.r(2, 15, 12, 3, rope); P.r(2, 15, 12, 1, '#d0b878'); P.p(4, 16, ropeS).p(7, 16, ropeS).p(10, 16, ropeS); P.r(12, 13, 3, 4, rope);
      P.l(8, 1, 8, 4, sackS); P.p(2, 4, sackS).p(13, 5, sackS);
    });
    px('pe_torso', 18, 23, P => {
      P.r(3, 0, 12, 21, cloth); P.r(3, 0, 2, 21, '#5e665a'); P.r(12, 0, 3, 21, clothS);
      P.e(9, 9, 3.5, 4, skin); for (let y = 7; y < 13; y += 2) P.l(6, y, 12, y, skinS); // côtes dans la déchirure
      P.r(3, 17, 12, 2, '#3a2a1a'); P.p(9, 17, '#9aa2c4');
      P.t(3, 20, 6, 20, 4, 23, cloth).t(9, 20, 13, 20, 11, 23, cloth); P.p(14, 4, clothS).p(4, 13, '#2a2e2a');
    });
    px('pe_arm', 6, 20, P => { P.r(1, 0, 4, 7, cloth); P.r(1, 0, 1, 7, '#5e665a'); P.r(2, 7, 2, 9, skin); P.r(2, 7, 1, 9, '#b8bca8'); P.r(1, 16, 4, 2, skin); P.l(1, 18, 1, 19, skinS).p(3, 19, skinS).p(4, 18, skinS); });
    px('pe_leg', 7, 23, P => { P.r(1, 0, 5, 16, '#3a3428'); P.r(1, 0, 1, 16, '#524a3a'); P.t(1, 15, 6, 15, 3, 18, '#3a3428'); P.r(2, 16, 3, 4, '#7a8a8a'); P.r(2, 19, 5, 3, '#7a8a8a'); P.p(6, 21, '#5a6a6a'); });
    px('pe_noose', 14, 40, P => { P.r(6, 0, 2, 26, rope); P.r(6, 0, 1, 26, '#d0b878'); P.e(7, 32, 5.5, 6.5, rope); P.e(7, 32, 3.5, 4.5, null); P.r(5, 24, 4, 4, ropeS); }, { rim: false });
  }
  // ===== Le Glouton =====
  {
    const f1 = '#c4a098', f2 = '#a07a78', f3 = '#7a5458', fH = '#e2c4b8', gum = '#8a2a3a';
    px('gl_body', 44, 40, P => {
      P.e(20, 22, 19, 17, f1); P.e(22, 30, 18, 9, f1);
      shadeP(P, f1, f2, (x, y) => x * 0.4 + y > 34 || y > 33); P.e(14, 14, 8, 6, fH);
      // ventre recousu
      P.l(12, 26, 28, 34, f3); for (let i = 0; i < 6; i++) { const x = 13 + i * 2.6, y = 26.5 + i * 1.3; P.p(x - 1, y - 1, '#2a1a1a').p(x + 1, y + 1, '#2a1a1a'); }
      // petits yeux jaunes enfoncés
      P.e(27, 9, 2.5, 2, f3); P.e(33, 10, 2.2, 1.8, f3); P.p(27, 9, '#ffec6a').p(33, 10, '#ffec6a');
      P.l(6, 20, 9, 28, f2); P.l(30, 36, 36, 34, f3); P.p(10, 8, '#8a6a68').p(18, 6, '#8a6a68');
      P.r(36, 16, 8, 14, null); // place de la gueule
    });
    px('gl_jawU', 16, 10, P => { P.e(6, 3, 7, 4, f1); P.r(0, 3, 15, 3, f2); for (let x = 1; x < 15; x += 2) P.t(x, 6, x + 2, 6, x + 1, 9, '#f0e8d0'); P.r(0, 5, 15, 1, gum); });
    px('gl_jawL', 17, 10, P => { P.e(7, 6, 8, 4, f2); P.r(0, 2, 15, 3, f3); for (let x = 1; x < 15; x += 2) P.t(x, 3, x + 2, 3, x + 1, 0, '#e8e0c8'); P.r(0, 3, 15, 1, gum); P.p(13, 7, f3); });
    px('gl_maw', 14, 14, P => { P.e(6, 7, 6, 6.5, '#3a0a14'); P.e(5, 8, 3.5, 4, '#1a0408'); P.e(8, 11, 3, 1.5, '#c85a6a'); }, { ol: false, rim: false });
    px('gl_leg', 10, 11, P => { P.r(1, 0, 8, 8, f2); P.r(1, 0, 2, 8, f1); P.r(0, 8, 10, 3, f3); P.p(2, 10, '#e8d8c8').p(5, 10, '#e8d8c8').p(8, 10, '#e8d8c8'); });
    px('gl_arm', 7, 13, P => { P.r(1, 0, 5, 9, f1); P.r(4, 0, 2, 9, f2); P.e(3.5, 10, 3, 2.5, f1); P.p(1, 12, f3).p(3, 12, f3).p(5, 12, f3); });
    px('gl_bone', 12, 6, P => { P.r(2, 2, 8, 2, '#e8e0c8'); P.e(1.5, 1.5, 1.5, 1.5, '#e8e0c8'); P.e(1.5, 4.5, 1.5, 1.5, '#e8e0c8'); P.e(10.5, 1.5, 1.5, 1.5, '#e8e0c8'); P.e(10.5, 4.5, 1.5, 1.5, '#e8e0c8'); P.p(5, 2, '#b0a890'); });
  }
  // ===== La Marmite Ensorcelée =====
  {
    const ir = '#2e2c3a', irS = '#1c1a26', irH = '#4e4a62', rust = '#7a4a2a';
    px('ma_pot', 44, 32, P => {
      P.e(22, 14, 21, 17, ir); P.r(0, 0, 44, 5, null); shadeP(P, ir, irS, (x, y) => x > 30 || y > 26); P.e(13, 13, 6, 8, irH);
      P.r(1, 2, 42, 5, irH); P.r(1, 2, 42, 1, '#7a7894'); P.r(1, 6, 42, 1, irS);
      for (let x = 6; x < 40; x += 8) P.p(x, 4, '#9a98b4');
      P.r(0, 9, 3, 6, ir).r(41, 9, 3, 6, ir); P.p(9, 20, rust).p(31, 17, rust).p(26, 25, rust).p(16, 27, rust);
      P.e(22, 31, 10, 1.5, '#ff7a2a'); // braise sous la marmite
    });
    px('ma_lid', 34, 9, P => { P.e(17, 6, 16, 3.5, ir); P.r(1, 6, 32, 3, irS); P.e(14, 5, 8, 1.5, irH); P.r(14, 0, 6, 3, irS); P.r(15, 0, 4, 1, irH); });
    px('ma_face', 34, 9, P => { P.r(0, 0, 34, 9, '#163a1e'); P.r(0, 0, 34, 2, '#3aa04a'); P.p(6, 1, '#9aff8a').p(23, 1, '#9aff8a'); P.e(10, 5, 2.5, 2, '#ffe36a'); P.e(24, 5, 2.5, 2, '#ffe36a'); P.p(10, 5, K).p(24, 5, K); for (let x = 13; x < 22; x += 2) P.p(x, 7, '#e8f0c8'); }, { rim: false });
    px('ma_leg', 9, 17, P => { P.r(3, 0, 3, 12, ir); P.r(3, 0, 1, 12, irH); P.e(4.5, 12, 2.5, 2, irS); P.l(4, 13, 0, 16, ir).l(5, 13, 8, 16, ir).l(4, 13, 4, 16, ir); });
    px('ma_arm', 6, 19, P => { P.r(1, 0, 4, 18, ir); P.r(1, 0, 1, 18, irH); P.r(0, 6, 6, 2, rust); P.r(0, 12, 6, 2, rust); P.e(3, 17, 2.5, 2, irS); });
    px('ma_ladle', 12, 32, P => { P.r(5, 0, 2, 24, '#8a5a3a'); P.r(5, 0, 1, 24, '#b07a4a'); P.e(6, 27, 5.5, 4.5, '#9aa2c4'); P.e(6, 26, 4, 2.5, '#5a3a1a'); P.e(5, 25, 2, 1, '#ff8a3a'); });
  }
  // ===== Le Lecteur sans visage =====
  {
    const r1 = '#262036', r2 = '#1a1626', r3 = '#3a3250', pale = '#d8d4c8', paleS = '#aaa69a';
    px('le_robe', 24, 44, P => {
      P.t(12, 0, 2, 40, 22, 40, r1); P.r(6, 2, 12, 10, r1); P.t(3, 38, 8, 38, 5, 44, r1).t(9, 38, 14, 38, 12, 43, r1).t(15, 38, 21, 38, 18, 44, r1);
      shadeP(P, r1, r2, (x, y) => x > 14); P.l(10, 4, 5, 38, r3); P.l(12, 4, 12, 36, r2);
      P.r(7, 18, 10, 2, '#4a3a2a'); P.p(12, 18, '#ffd76a'); P.p(4, 30, r3).p(19, 26, r2);
    });
    px('le_head', 14, 18, P => {
      P.e(7, 9, 6.5, 8.5, r1); P.e(8, 10, 4.5, 6, pale); P.e(9, 12, 3, 3, paleS); P.e(7, 7, 2.5, 2, '#eeeae0');
      P.l(1, 3, 3, 15, r3);
    });
    px('le_head2', 14, 18, P => {
      P.e(7, 9, 6.5, 8.5, r1); P.e(8, 10, 4.5, 6, pale);
      [[6, 7], [10, 7], [8, 10], [6, 13], [10, 13], [12, 10]].forEach(([x, y]) => { P.e(x, y, 1.4, 1.1, '#ffffff'); P.p(x, y, '#c81a2a'); });
      P.l(1, 3, 3, 15, r3);
    });
    px('le_arm', 5, 26, P => { P.r(1, 0, 3, 10, r1); P.r(1, 0, 1, 10, r3); P.r(2, 10, 1, 9, pale); P.l(2, 19, 0, 25, pale).l(2, 19, 2, 25, pale).l(2, 19, 4, 25, paleS); });
    px('le_book', 18, 12, P => { P.r(0, 2, 18, 9, '#4a1a2a'); P.r(1, 1, 7, 9, '#e8dcc0'); P.r(10, 1, 7, 9, '#e8dcc0'); P.r(8, 1, 2, 10, '#2a0a14'); for (let y = 3; y < 9; y += 2) { P.r(2, y, 5, 1, '#5a1a8a'); P.r(11, y, 5, 1, '#5a1a8a'); } P.p(4, 3, '#c070ff').p(13, 5, '#c070ff'); });
    px('le_tent', 12, 44, P => { for (let y = 0; y < 44; y++) { const w = 1.5 + y * 0.09, x = 6 + Math.sin(y * 0.25) * 2; P.r(x - w, y, w * 2, 1, y % 6 < 3 ? '#1a0e24' : '#2a1838'); if (y % 7 === 3) P.p(x + w - 1, y, '#8a40d0'); } }, { rim: false });
    px('le_glyph', 7, 7, P => { P.l(0, 3, 6, 3, '#d0a0ff').l(3, 0, 3, 6, '#d0a0ff').l(1, 1, 5, 5, '#ffffff'); }, { rim: false });
    px('le_eye', 9, 7, P => { P.e(4, 3.5, 4, 3, '#f0e8e8'); P.e(4, 3.5, 2, 2, '#c81a2a'); P.p(4, 3, K); P.p(2, 2, '#ffffff'); }, { rim: false });
  }
  // ===== Le Grimoire Vivant =====
  {
    const lea = '#5a1a3a', leaS = '#3a0e26', leaH = '#7a2a52', gold = '#ffd76a', page = '#e8dcc0';
    px('gr_top', 36, 11, P => {
      P.r(2, 0, 34, 5, lea); P.r(2, 0, 34, 1, leaH); P.r(2, 4, 34, 1, leaS); P.r(32, 0, 4, 5, gold); P.r(2, 0, 3, 5, gold);
      P.r(4, 5, 31, 3, page); P.r(4, 7, 31, 1, '#c8b890'); for (let x = 5; x < 35; x += 3) P.t(x, 8, x + 3, 8, x + 1.5, 11, '#f4f0e0');
      P.p(14, 2, gold).p(22, 2, gold); P.r(16, 1, 4, 3, '#c070ff');
    });
    px('gr_bot', 36, 11, P => {
      P.r(2, 6, 34, 5, lea); P.r(2, 6, 34, 1, leaH); P.r(2, 10, 34, 1, leaS); P.r(32, 6, 4, 5, gold); P.r(2, 6, 3, 5, gold);
      P.r(4, 3, 31, 3, page); P.r(4, 3, 31, 1, '#c8b890'); for (let x = 6; x < 35; x += 3) P.t(x, 3, x + 3, 3, x + 1.5, 0, '#f4f0e0');
    });
    px('gr_maw', 34, 20, P => { P.t(0, 10, 34, 0, 34, 20, '#3a0a1a'); P.t(0, 10, 30, 4, 30, 16, '#1a0408'); P.e(26, 12, 6, 2, '#c85a6a'); }, { ol: false, rim: false });
    px('gr_spine', 10, 20, P => { P.r(1, 0, 8, 20, leaS); P.r(1, 0, 2, 20, leaH); P.r(0, 3, 10, 2, gold).r(0, 15, 10, 2, gold); P.e(5, 10, 4, 4, '#f0e8d0'); });
    px('gr_pupil', 4, 4, P => { P.e(2, 2, 1.6, 1.6, '#c81a2a'); P.p(2, 2, K); }, { rim: false });
    px('gr_ribbon', 4, 18, P => { P.r(1, 0, 2, 15, '#c8303a'); P.t(0, 15, 4, 15, 0, 18, '#c8303a'); P.t(0, 15, 4, 15, 4, 18, '#c8303a'); P.p(1, 16, null); }, { rim: false });
    px('gr_page', 9, 11, P => { P.t(0, 0, 9, 2, 3, 11, page); P.l(0, 0, 3, 11, '#ffffff'); P.l(2, 3, 6, 3, '#8a7a60'); P.l(2, 5, 5, 5, '#8a7a60'); P.p(3, 10, '#c81a2a'); });
    px('gr_chainH', 8, 160, P => { for (let y = 0; y < 160; y += 7) { if ((y / 7) % 2) P.r(3, y, 2, 8, '#9aa2c4'); else { P.r(1, y, 6, 8, '#7a7f98'); P.r(3, y + 2, 2, 4, null); P.p(1, y, '#c8cce0'); } } P.r(0, 150, 8, 10, '#5a5e74'); P.r(2, 152, 4, 4, gold); }, { rim: false });
  }
  // ===== La Dame Blanche =====
  {
    const w1 = '#e8ecf4', w2 = '#b8c4dc', w3 = '#8a98bc', w4 = '#5a6894', skin = '#dfe4ee', hair = '#14101c', hairH = '#3a3450';
    const dress = P => {
      P.t(13, 0, 1, 40, 25, 40, w1); P.r(8, 0, 10, 8, w1);
      shadeP(P, w1, w2, (x, y) => x > 15 || y > 30); shadeP(P, w2, w3, (x, y) => x > 19 && y > 18);
      for (let i = 0; i < 7; i++) { const x = 2 + i * 3.5; P.t(x, 38, x + 3.5, 38, x + 1.5 + Math.sin(i) * 1.5, 44 - (i % 3) * 2, i % 2 ? w2 : w3); }
      P.l(10, 6, 5, 38, '#ffffff'); P.l(13, 10, 12, 36, w2); P.l(17, 12, 19, 38, w3);
    };
    px('da_dress', 26, 44, dress, { rim: false });
    px('da_torso', 16, 17, P => { P.e(8, 9, 6, 8, w1); P.r(2, 12, 12, 5, w1); shadeP(P, w1, w2, (x, y) => x > 10); for (let x = 3; x < 13; x += 2) P.p(x, 3, '#ffffff'); P.l(8, 4, 8, 16, w2); P.p(5, 8, w3).p(11, 10, w3); }, { rim: false });
    const head = (P, open) => {
      P.e(8, 8, 6.5, 7, hair); P.r(1, 8, 13, 16, hair); P.t(1, 22, 5, 22, 2, 27, hair).t(6, 22, 10, 22, 8, 28, hair).t(10, 22, 14, 22, 13, 26, hair);
      if (!open) { P.e(10, 10, 3, 5, skin); P.r(9, 7, 1, 10, hair); P.r(11, 6, 1, 12, hair); P.p(10, 9, '#2a2a3a'); for (let y = 2; y < 24; y += 3) P.p(4 + (y % 5), y, hairH); }
      else { P.e(10, 10, 4.5, 6, skin); P.e(8.5, 8, 1.5, 2, K); P.e(12, 8, 1.5, 2, K); P.p(8.5, 8, '#ffffff').p(12, 8, '#ffffff'); P.e(10.3, 13.5, 1.5, 2.5, K); P.l(6, 4, 4, 24, hair); for (let y = 2; y < 24; y += 3) P.p(3 + (y % 3), y, hairH); }
      P.l(2, 2, 2, 22, hairH);
    };
    px('da_head', 16, 28, P => head(P, false), { rim: false });
    px('da_head2', 16, 28, P => head(P, true), { rim: false });
    px('da_veil', 18, 30, P => { P.t(4, 0, 0, 30, 18, 30, w2); P.t(4, 0, 14, 4, 18, 30, w2); P.l(4, 0, 2, 30, w1); P.l(9, 4, 12, 30, w3); }, { rim: false, ol: false });
    px('da_arm', 5, 27, P => { P.r(1, 0, 3, 6, w1); P.r(2, 6, 2, 13, skin); P.r(2, 6, 1, 13, '#ffffff'); P.l(2, 19, 0, 26, skin).l(3, 19, 2, 26, skin).l(3, 19, 4, 26, w2); }, { rim: false });
    px('da_hand', 14, 30, P => { P.r(5, 10, 5, 20, '#c8d0e8'); P.r(5, 10, 2, 20, '#ffffff'); P.e(7, 9, 4, 3, '#dfe4ee'); [[2, 0], [5, 0], [8, 0], [11, 1], [12, 6]].forEach(([x, y]) => P.l(7, 8, x, y, '#dfe4ee')); P.p(2, 0, '#ffffff'); }, { rim: false });
    // silhouette complète (doubles fantômes, traînée)
    const G = new Pix(30, 60);
    { const D = new Pix(26, 44); dress(D); for (let y = 0; y < 44; y++) for (let x = 0; x < 26; x++) { const c = D.g(x, y); if (c) G.p(x + 2, y + 16, c); } }
    G.e(15, 18, 6, 6, w1); G.e(15, 8, 6, 7, hair); G.r(9, 8, 12, 14, hair); G.e(17, 10, 3, 5, skin); G.r(16, 7, 1, 10, hair);
    G.l(21, 18, 28, 26, skin); G.l(9, 18, 4, 28, skin);
    G.outline('#5a6894').tex(scene, 'da_ghost');
  }
  // ===== La Poupée =====
  {
    const por = '#f4ece4', porS = '#d4c8c0', hair = '#e8c060', hairS = '#b08030', dr = '#c890a0', drS = '#9a6478', lace = '#f8f4f0';
    const head = (P, broken) => {
      P.e(9, 10, 7.5, 7.5, por); shadeP(P, por, porS, (x, y) => x > 13 || y > 15);
      P.e(4, 7, 4, 6, hair); P.e(9, 4, 7, 3.5, hair); P.e(2, 13, 2, 4, hair); P.e(3, 18, 2, 2.5, hairS); P.p(3, 5, '#fff0b0').p(7, 2, '#fff0b0');
      P.r(9, 1, 5, 3, '#c8303a'); P.p(11, 2, '#ff6a6a');
      P.e(10.5, 9, 1.8, 2, '#5a8ad8'); P.p(10, 8, '#ffffff'); P.p(10.5, 10, K); // œil de verre
      P.e(14.5, 9, 1.6, 2, K); P.p(14.5, 9.5, '#ff2a2a'); // orbite vide
      P.e(12, 13, 1.6, 1, '#e8a0a8'); P.r(12, 15, 3, 1, '#8a2a3a'); P.e(9, 12, 1.5, 1, '#f0b8b8');
      P.l(13, 4, 15, 9, '#6a5a5a').l(15, 9, 13, 14, '#6a5a5a');
      if (broken) { P.l(9, 5, 7, 12, '#6a5a5a').l(7, 12, 9, 17, '#6a5a5a'); P.t(12, 11, 17, 9, 16, 15, '#1a0a10'); P.p(15, 12, '#ff2a2a'); P.l(5, 14, 10, 16, '#6a5a5a'); }
    };
    px('po_head', 18, 20, P => head(P, false));
    px('po_head2', 18, 20, P => head(P, true));
    px('po_dress', 28, 26, P => {
      P.r(8, 0, 12, 9, dr); P.t(14, 4, 0, 24, 28, 24, dr); shadeP(P, dr, drS, (x, y) => x > 18);
      for (let x = 0; x < 28; x += 3) P.e(x + 1.5, 24, 1.8, 1.8, lace); P.r(8, 0, 12, 2, lace); P.r(13, 2, 2, 8, lace);
      P.r(8, 9, 12, 2, '#8a3a5a'); P.e(14, 10, 2.5, 2, '#c8303a'); P.p(6, 18, '#7a5a3a').p(20, 15, '#7a5a3a').p(19, 16, '#7a5a3a');
    });
    px('po_arm', 6, 17, P => { P.r(1, 0, 4, 4, dr); P.e(3, 5, 2, 1.6, porS); P.r(2, 6, 2, 7, por); P.e(3, 7, 1.5, 1, porS); P.e(3, 14.5, 2.2, 2, por); P.p(1, 16, porS); });
    px('po_leg', 7, 17, P => { P.r(2, 0, 3, 11, lace); P.e(3.5, 5, 2, 1.5, porS); P.r(1, 11, 5, 4, '#1a1418'); P.r(1, 14, 6, 3, '#1a1418'); P.p(2, 12, '#4a4048'); P.r(1, 12, 5, 1, '#3a3038'); });
    px('po_blade', 8, 30, P => { P.e(4, 4, 3.5, 3.5, '#5a3a2a'); P.e(4, 4, 1.8, 1.8, null); P.t(3, 8, 6, 8, 4, 30, '#b0b4c8'); P.l(3, 8, 4, 29, '#e8ecff'); P.p(5, 18, '#7a3a2a').p(4, 23, '#7a3a2a'); });
    px('po_key', 12, 10, P => { P.e(3, 5, 3, 4, '#c8a050'); P.e(3, 5, 1.4, 2, null); P.r(5, 4, 7, 2, '#c8a050'); P.e(9, 5, 3, 4, '#c8a050'); P.e(9, 5, 1.4, 2, null); });
    px('po_needle', 14, 3, P => { P.l(0, 1, 13, 1, '#e8ecff'); P.p(12, 0, '#9aa2c4').p(12, 2, '#9aa2c4'); P.p(13, 1, '#c8303a'); }, { rim: false });
    px('po_mini', 9, 13, P => { P.e(4.5, 3.5, 3, 3, por); P.r(2, 0, 5, 2, hair); P.p(3, 3, K).p(6, 3, '#ff2a2a'); P.t(4.5, 6, 0, 12, 9, 12, dr); P.r(3, 12, 1, 1, '#1a1418').r(5, 12, 1, 1, '#1a1418'); });
  }
  // ===== Le Héraut sans tête =====
  {
    const a1 = '#2a2434', a2 = '#3e364e', a3 = '#5a5070', red = '#8a1a2a', redH = '#c8303a';
    px('he_torso', 26, 27, P => {
      P.e(13, 10, 11, 9, a2); P.r(4, 10, 18, 15, a2); shadeP(P, a2, a1, (x, y) => x > 17); P.e(9, 7, 4, 3, a3);
      P.r(5, 18, 16, 2, red); P.r(5, 18, 16, 1, redH); P.l(13, 3, 13, 17, a1); P.r(1, 2, 6, 6, a3).r(19, 2, 6, 6, a2);
      P.e(13, 1.5, 4, 2, '#3a0808'); P.e(13, 1.5, 2.5, 1, '#ff6a2a'); // le cou tranché, braises
      P.r(6, 21, 14, 4, a1); P.p(8, 22, a3).p(17, 22, a3);
    });
    px('he_head', 15, 15, P => { P.e(7, 8, 6.5, 6.5, a2); P.r(1, 8, 13, 6, a2); shadeP(P, a2, a1, (x, y) => x > 10); P.r(6, 6, 9, 2, K); P.r(8, 6, 2, 2, '#ff6a2a').r(12, 6, 2, 2, '#ff6a2a'); P.r(9, 9, 1, 4, K).r(11, 9, 1, 4, K); P.l(1, 3, 6, 1, redH); P.p(3, 5, a3); P.r(2, 13, 11, 2, '#3a0808'); });
    px('he_arm', 8, 19, P => { P.e(4, 3, 3.5, 3, a3); P.r(2, 4, 4, 11, a2); P.r(2, 4, 1, 11, a3); P.e(4, 16, 3, 2.5, a1); P.r(1, 9, 6, 1, red); });
    px('he_thigh', 8, 13, P => { P.r(1, 0, 6, 12, a2); P.r(1, 0, 1, 12, a3); P.r(5, 0, 2, 12, a1); P.r(1, 9, 6, 2, red); });
    px('he_shin', 11, 15, P => { P.r(2, 0, 6, 10, a2); P.r(2, 0, 1, 10, a3); P.e(5, 1, 3, 2, a3); P.r(1, 10, 7, 5, a1); P.r(7, 12, 4, 3, a1); P.p(3, 11, a3); });
    px('he_halberd', 22, 56, P => { P.r(9, 0, 2, 56, '#4a3a2a'); P.r(9, 0, 1, 56, '#6a5a3a'); for (let y = 20; y < 56; y += 6) P.r(9, y, 2, 1, red); P.t(10, 0, 8, 6, 12, 6, '#c8cce0'); P.e(15, 9, 6, 6, '#9aa2c4'); P.e(17, 9, 3.5, 4.5, null); P.r(9, 4, 2, 10, '#4a3a2a'); P.t(4, 7, 9, 5, 9, 11, '#9aa2c4'); P.l(15, 3, 21, 9, '#e8ecff'); });
    px('he_cape', 18, 30, P => { P.t(5, 0, 0, 30, 18, 30, red); P.t(5, 0, 14, 0, 18, 30, red); shadeP(P, red, '#5a0e18', (x, y) => x > 11); for (let x = 1; x < 18; x += 4) P.t(x, 26, x + 3, 26, x + 1, 30, null); P.r(5, 0, 9, 2, '#ffd76a'); });
  }
}

// ---------- Pantins ----------
class SpiderRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 1.6; this.phase = 0;
    this.legs = [];
    for (let i = 0; i < 8; i++) { const back = i % 2 === 0, tint = back ? 0x8a7a96 : null; const a = this.add('l1_' + i, 'ar_leg1', 0.5, 0.05, back ? 0 : 6, tint), b = this.add('l2_' + i, 'ar_leg2', 0.5, 0.03, back ? 0 : 6, tint); this.legs.push({ a, b, k: i >> 1, back }); }
    this.add('abd', 'ar_abd', 0.85, 0.62, 2); this.add('tho', 'ar_tho', 0.4, 0.6, 3); this.add('fangB', 'ar_fang', 0.5, 0.1, 2.5, 0x9a8aa0); this.add('fangF', 'ar_fang', 0.5, 0.1, 4);
    this.sort();
  }
  onState(a, b) { if (b === 'web') Snd.sfx('skitter'); if (a === 'drop') { this.land = 0.35; this.dust(this.e.x - 20, 10); this.dust(this.e.x + 20, 10); } }
  update(dt) {
    const e = this.e, b = e.body; this.frame(dt);
    const st = e.state, vx = Math.abs(b.velocity.x), t = this.t; this.land = Math.max(0, (this.land || 0) - dt);
    const air = !b.blocked.down && !b.onFloor() && (st === 'climb' || st === 'hang' || st === 'drop');
    this.phase += (vx + (st === 'walk' ? 20 : 0)) * dt * 0.22;
    let bodyY = -14 + Math.sin(t * 3) * 0.6, tilt = 0, abdA = 0, fang = Math.sin(t * 7) * 6, sx = 1;
    if (st === 'web') { const q = Math.min(1, this.stT / 0.4); tilt = -14 * q; abdA = 16 * q; fang = 18 * q; }
    if (st === 'eggs') { abdA = -10 + Math.sin(t * 18) * 4; sx = 1 + Math.sin(t * 18) * 0.04; }
    if (st === 'rest' && e.stun) { bodyY = -9; fang = -10; }
    if (this.land > 0) { const q = this.land / 0.35; bodyY += 6 * q; sx = 1 + 0.15 * q; }
    if (st === 'sleep') { bodyY = -9; fang = 0; }
    this.set('tho', 2, bodyY, tilt, sx, 1); this.set('abd', 2, bodyY - 1, tilt * 0.5 + abdA, sx, 1);
    const [fx, fy] = rot(15, 3, tilt); this.set('fangB', 2 + fx - 2, bodyY + fy, 10 + fang); this.set('fangF', 2 + fx + 1, bodyY + fy, -6 - fang);
    // pattes : 4 paires, genoux hauts, démarche en quinconce
    const base = [-26, -11, 8, 24], hipX = [-6, -1, 4, 9];
    this.legs.forEach((L, i) => {
      const hx = hipX[L.k] + (L.back ? -1 : 1), hy = bodyY + 2;
      let fx2 = base[L.k] + (L.back ? -3 : 3), fy2 = 0;
      if (air) { fx2 = hipX[L.k] + (L.k < 2 ? -10 : 10) + Math.sin(t * 9 + i) * 2; fy2 = bodyY + 6 + Math.sin(t * 6 + i) * 2; }
      else { const ph = this.phase + (L.k % 2 ? Math.PI : 0) + (L.back ? Math.PI : 0), mv = Math.min(1, vx / 30 + (st === 'walk' ? 0.3 : 0)); fx2 += Math.sin(ph) * 7 * mv; fy2 = -Math.max(0, Math.cos(ph)) * 6 * mv; if (st === 'web' && L.k === 3) { fx2 += 6; fy2 = -14; } }
      const ik = ik2(hx, hy, fx2, fy2, 16, 19, L.k < 2 ? -1 : 1);
      L.a.setPosition(hx, hy).setAngle(ik.a1); L.b.setPosition(ik.kx, ik.ky).setAngle(ik.a2);
    });
  }
}

class PenduRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 0.7;
    this.add('armB', 'pe_arm', 0.5, 0.06, 0, 0x8a8a80); this.add('legB', 'pe_leg', 0.5, 0.03, 1, 0x8a8a80); this.add('torso', 'pe_torso', 0.5, 0.05, 2); this.add('legF', 'pe_leg', 0.5, 0.03, 3); this.add('head', 'pe_head', 0.5, 0.9, 4); this.add('armF', 'pe_arm', 0.5, 0.06, 5);
    this.sort(); this.lag = 0; this.lagV = 0;
  }
  update(dt) {
    const e = this.e; this.frame(dt);
    const t = this.t, st = e.state, ph2 = e.hp < e.maxhp * 0.5;
    // le pantin tourne autour du centre du corps : le corps suit la corde, les membres traînent derrière
    const ang = e.ropeA || 0; this.c.setPosition(e.x, e.y).setAngle(-ang / D2R); this.shadow.setVisible(false);
    const acc = (e.ropeW || 0); this.lagV += (-acc * 18 - this.lag * 30) * dt; this.lagV *= 0.92; this.lag += this.lagV * dt * 10;
    const tw = (st === 'intro' || ph2) && Math.sin(t * 13) > 0.85 ? Math.sin(t * 60) * 8 : 0; // spasmes
    const sway = Math.sin(t * 1.7) * 3 + this.lag * 20;
    this.set('torso', 0, -20, sway * 0.3);
    this.set('head', 1, -18, 32 + tw + Math.sin(t * 1.3) * 3);
    this.set('armB', -4, -17, 4 + sway + (st === 'drop' ? -40 : 0)); this.set('armF', 5, -17, -2 + sway * 1.2 + tw * 0.5 + (st === 'drop' ? 30 : 0));
    this.set('legB', -3, 1, 3 + sway * 0.8 + Math.sin(t * 2.1) * 4); this.set('legF', 3, 1, -2 + sway + Math.sin(t * 2.3 + 1) * 5 + tw * 0.4);
  }
}

class GloutonRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 1.5; this.phase = 0;
    this.add('armB', 'gl_arm', 0.5, 0.1, 0, 0xa08888); this.add('legB', 'gl_leg', 0.5, 0.1, 1, 0xa08888); this.add('maw', 'gl_maw', 0.1, 0.5, 1.5);
    this.add('body', 'gl_body', 0.48, 1, 2); this.add('jawL', 'gl_jawL', 0.08, 0.3, 3); this.add('jawU', 'gl_jawU', 0.08, 0.7, 3.5); this.add('legF', 'gl_leg', 0.5, 0.1, 4); this.add('armF', 'gl_arm', 0.5, 0.1, 5);
    this.sort();
  }
  onState(a, b) { if (a === 'air') { this.land = 0.4; this.dust(this.e.x - 24, 12); this.dust(this.e.x + 24, 12); } if (b === 'chomp') Snd.sfx('gulp'); }
  update(dt) {
    const e = this.e, b = e.body; this.frame(dt);
    const t = this.t, st = e.state, vx = Math.abs(b.velocity.x); this.land = Math.max(0, (this.land || 0) - dt);
    this.phase += vx * dt * 0.2;
    let open = 6 + Math.sin(t * 2) * 3, sx = 1, sy = 1, lean = 0, armA = 20 + Math.sin(t * 3) * 10, step = Math.sin(this.phase);
    if (st === 'inhale') { open = 46 + Math.sin(t * 30) * 3; sx = 1.08 + Math.sin(t * 20) * 0.02; lean = -6; armA = 120; }
    else if (st === 'vomitW') { open = 10 + Math.sin(t * 25) * 6; sx = 1 + Math.sin(t * 25) * 0.05; lean = -10; }
    else if (st === 'vomit' || st === 'tongue') { open = 40; lean = 10; }
    else if (st === 'tongueW') { open = 20; lean = -4; armA = -30; }
    else if (st === 'chomp') { open = this.stT < 0.1 ? 50 : 0; lean = 8; }
    else if (st === 'squat') { const q = Math.min(1, this.stT / 0.35); sy = 1 - 0.18 * q; sx = 1 + 0.12 * q; open = 4; }
    else if (st === 'air') { sy = 1.12; sx = 0.92; open = 20; armA = 160; }
    else if (st === 'sleep') { open = 2 + Math.sin(t * 1.5) * 2; }
    if (this.land > 0) { const q = this.land / 0.4; sy = 1 - 0.25 * q; sx = 1 + 0.2 * q; }
    this.sy = sy;
    const p = this.blend({ open, sx, lean, armA }, dt, 14);
    const by = -6;
    this.set('body', 0, by, p.lean * 0.3, p.sx, 1);
    const mx = 15 * p.sx, my = by - 18;
    this.set('jawU', mx, my, -p.open * 0.35 + p.lean * 0.3); this.set('jawL', mx, my + 1, p.open * 0.65 + p.lean * 0.3); this.set('maw', mx - 2, my + 2, 0, 1, Math.max(0.1, p.open / 40));
    this.set('legB', -8, by - 3, step * 18); this.set('legF', 7, by - 3, -step * 18);
    this.set('armB', -14 * p.sx, by - 22, -p.armA * 0.6); this.set('armF', 10 * p.sx, by - 16, -p.armA);
  }
}

class MarmiteRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 1.5; this.phase = 0;
    this.add('armB', 'ma_arm', 0.5, 0.05, 0, 0x8a8aa0); this.add('legB', 'ma_leg', 0.5, 0.05, 1, 0x8a8aa0); this.add('face', 'ma_face', 0.5, 1, 1.5); this.add('pot', 'ma_pot', 0.5, 1, 2); this.add('lid', 'ma_lid', 0.5, 1, 3);
    this.add('legF', 'ma_leg', 0.5, 0.05, 4); this.add('ladle', 'ma_ladle', 0.5, 0.05, 5); this.add('armF', 'ma_arm', 0.5, 0.05, 6);
    this.sort();
  }
  onState(a, b) { if (a === 'air') { this.land = 0.4; this.dust(this.e.x - 22, 12); this.dust(this.e.x + 22, 12); Snd.sfx('ge_clank'); } if (b === 'geyser') Snd.sfx('bubble'); }
  update(dt) {
    const e = this.e, b = e.body; this.frame(dt);
    const t = this.t, st = e.state, vx = Math.abs(b.velocity.x); this.land = Math.max(0, (this.land || 0) - dt);
    this.phase += (vx + 10) * dt * 0.25;
    let lid = Math.abs(Math.sin(t * 5)) * 3, lidA = Math.sin(t * 7) * 4, arm = -30 + Math.sin(t * 2) * 8, sy = 1, rock = Math.sin(this.phase) * 3;
    if (st === 'geyserW') { lid = 4 + Math.abs(Math.sin(t * 30)) * 4; lidA = Math.sin(t * 40) * 10; rock = Math.sin(t * 40) * 3; }
    else if (st === 'geyser') { lid = 26; lidA = 40; }
    else if (st === 'ladleW') arm = 160; else if (st === 'ladle') arm = this.stT < 0.15 ? lerp(160, -70, this.stT / 0.15) : -70;
    else if (st === 'squat') { sy = 0.86; lid = 0; } else if (st === 'air') { sy = 1.08; lid = 6; arm = 120; }
    if (this.land > 0) { const q = this.land / 0.4; sy = 1 - 0.22 * q; lid = 10 * q; }
    this.sy = sy;
    const p = this.blend({ lid, lidA, arm, rock }, dt, st === 'ladle' ? 40 : 12);
    this.set('pot', 0, -10, p.rock); this.set('face', 0, -38, p.rock * 0.6); this.set('lid', 0, -40 - p.lid, p.lidA + p.rock);
    const ls = Math.sin(this.phase * 1.4) * (vx > 5 ? 16 : 3);
    this.set('legB', -9, -12, ls); this.set('legF', 9, -12, -ls);
    this.set('armB', -20, -34, -p.arm * 0.5 - 20); this.set('armF', 19, -34, -p.arm);
    const [hx, hy] = rot(0, 17, -p.arm); this.set('ladle', 19 + hx, -34 + hy, -p.arm + 10);
  }
}

class LecteurRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 0.8;
    this.add('armB', 'le_arm', 0.5, 0.04, 0, 0x8a8aa0); this.add('robe', 'le_robe', 0.5, 1, 1); this.add('head', 'le_head', 0.45, 0.9, 2); this.add('book', 'le_book', 0.5, 0.5, 3); this.add('armF', 'le_arm', 0.5, 0.04, 4);
    this.sort();
  }
  update(dt) {
    const e = this.e; this.frame(dt);
    const t = this.t, st = e.state, ph2 = e.hp < e.maxhp * 0.5;
    if (ph2 && !this.eyes) { this.eyes = true; this.parts.head.setTexture('le_head2'); }
    let headA = 18 + Math.sin(t * 0.9) * 4, armF = -60 + Math.sin(t * 2) * 4, armB = 10 + Math.sin(t * 1.6) * 6, bookY = -36, robeA = Math.sin(t * 1.5) * 2;
    if (st === 'tentW' || st === 'gazeW') { armF = 150 + Math.sin(t * 20) * 6; armB = 160; headA = -14; }
    else if (st === 'lettersW') { armF = -90; headA = 4; bookY = -40; }
    else if (st === 'sleep') { headA = 40; armF = -20; }
    if (ph2) headA += Math.sin(t * 17) > 0.9 ? Math.sin(t * 70) * 12 : 0;
    const p = this.blend({ headA, armF, armB, bookY, robeA }, dt, 8);
    this.set('robe', 0, 0, p.robeA, 1 + Math.sin(t * 2.4) * 0.03, 1);
    this.set('head', 2, -40, p.headA); this.set('armB', -4, -36, p.armB); this.set('armF', 4, -36, p.armF);
    const [hx, hy] = rot(0, 22, p.armF); this.set('book', 4 + hx, -36 + hy, p.armF + 90 + Math.sin(t * 3) * 4);
  }
}

class GrimoireRig extends Rig {
  constructor(scene, e) {
    super(scene, e, 1.5); this.shW = 1.4;
    this.add('ribbon', 'gr_ribbon', 0.5, 0, 0); this.add('maw', 'gr_maw', 0, 0.5, 1); this.add('bot', 'gr_bot', 0.06, 0, 2); this.add('top', 'gr_top', 0.06, 1, 3); this.add('spine', 'gr_spine', 0.5, 0.5, 4); this.add('pupil', 'gr_pupil', 0.5, 0.5, 5);
    this.chain = this.s.add.graphics(); this.chain.dz = -1; this.c.add(this.chain);
    this.sort();
  }
  update(dt) {
    const e = this.e; this.frame(dt);
    const t = this.t, st = e.state;
    let open = 8 + Math.sin(t * 4) * 6;
    if (st === 'biteW') open = 40 + Math.sin(t * 30) * 3; else if (st === 'bite') open = Math.sin(this.stT * 14) > 0 ? 38 : 2;
    else if (st === 'pagesW') open = 26 + Math.sin(t * 40) * 6; else if (st === 'chainsW') open = 4; else if (st === 'sleep') open = 0;
    const p = this.blend({ open }, dt, st === 'bite' ? 40 : 10), cy = -14 + Math.sin(t * 2) * 1.5;
    this.set('spine', -15, cy); this.set('top', -15, cy, -p.open * 0.55); this.set('bot', -15, cy, p.open * 0.45); this.set('maw', -14, cy, 0, 1, Math.max(0.05, p.open / 40));
    this.set('ribbon', 6, cy + 4, Math.sin(t * 3) * 15);
    // la pupille suit le joueur
    const pl = this.s.player, dx = pl ? Phaser.Math.Clamp((pl.x - e.x) * (e.face || 1) / 60, -1, 1) : 0, dy = pl ? Phaser.Math.Clamp((pl.y - e.y) / 60, -1, 1) : 0;
    this.set('pupil', -14 + dx * 1.6, cy + dy * 1.6);
    const g = this.chain; g.clear();
    for (const [x0, sw] of [[-8, 0], [10, 1.4]]) for (let i = 0; i < 6; i++) { const y = cy + 6 + i * 3, x = x0 + Math.sin(t * 2 + sw + i * 0.4) * i * 0.6; g.fillStyle(i % 2 ? 0x7a7f98 : 0xb0b4c8, 1).fillRect(x - 1, y, 2, 2); }
  }
}

class DameRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 0.6;
    this.add('veil', 'da_veil', 0.25, 0.05, 0); this.add('armB', 'da_arm', 0.5, 0.04, 0.5, 0xb0b8d0); this.add('dress', 'da_dress', 0.5, 0.95, 1); this.add('torso', 'da_torso', 0.5, 0.9, 2); this.add('head', 'da_head', 0.5, 0.25, 3); this.add('armF', 'da_arm', 0.5, 0.04, 4);
    this.parts.veil.setAlpha(0.55);
    this.sort();
  }
  update(dt) {
    const e = this.e; this.frame(dt);
    const t = this.t, st = e.state, ph2 = e.hp < e.maxhp * 0.5;
    if (ph2 && !this.rev) { this.rev = true; this.parts.head.setTexture('da_head2'); }
    let head = 10 + Math.sin(t * 0.8) * 4, aF = -10 + Math.sin(t * 1.2) * 6, aB = 6 + Math.sin(t * 1.1) * 5, lean = Math.sin(t * 0.9) * 3, sk = Math.sin(t * 2.2) * 0.05;
    if (st === 'screamW') { const q = Math.min(1, this.stT / 0.6); head = -35 * q + Math.sin(t * 50) * 2 * q; aF = 120 * q; aB = 140 * q; lean = -10 * q; }
    else if (st === 'scream') { head = -28 + Math.sin(t * 60) * 4; aF = 150; aB = 160; lean = -12; }
    else if (st === 'grabW' || st === 'grab') { aF = -95; aB = -80; lean = 18; head = 20; }
    else if (st === 'handsW') { aF = 30 + Math.sin(t * 25) * 8; aB = 40; head = 40; lean = 14; }
    else if (st === 'dashW' || st === 'dash') { aF = -110; aB = -120; lean = 35; head = 25; sk = -0.25; }
    else if (st === 'sleep') { head = 40; aF = 0; aB = 0; }
    const p = this.blend({ head, aF, aB, lean, sk }, dt, st === 'scream' ? 30 : 7);
    this.set('dress', 0, 0, p.lean * 0.6, 1 + p.sk, 1); this.set('torso', 1, -38, p.lean); this.set('veil', -2, -54, p.lean + Math.sin(t * 2) * 8, 1, 1 + Math.sin(t * 1.4) * 0.08);
    const [nx, ny] = rot(0, -14, p.lean); this.set('head', 1 + nx, -38 + ny - 4, p.head * 0.5 + p.lean);
    const [sx, sy] = rot(4, -12, p.lean), [bx, by] = rot(-3, -12, p.lean);
    this.set('armF', 1 + sx, -38 + sy, p.aF); this.set('armB', 1 + bx, -38 + by, p.aB);
    const flick = ph2 && Math.sin(t * 23) > 0.94 ? 0.25 : 1;
    this.c.setAlpha((e.fade !== undefined ? e.fade : 1) * (0.82 + Math.sin(t * 3) * 0.08) * flick);
  }
}

class PoupeeRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 0.9;
    this.add('armB', 'po_arm', 0.5, 0.05, 0, 0xb0a8a8); this.add('legB', 'po_leg', 0.5, 0.03, 1, 0xb0a8a8); this.add('key', 'po_key', 0.1, 0.5, 1.5); this.add('dress', 'po_dress', 0.5, 0.05, 2); this.add('legF', 'po_leg', 0.5, 0.03, 1.8);
    this.add('head', 'po_head', 0.5, 0.92, 4); this.add('bladeB', 'po_blade', 0.5, 0.13, 4.5); this.add('bladeF', 'po_blade', 0.5, 0.13, 4.6); this.add('armF', 'po_arm', 0.5, 0.05, 5);
    this.sort(); this.tick = -1; this.pose = {};
  }
  onState(a, b) { if (b === 'snipW') Snd.sfx('musicbox'); if (b === 'snip') Snd.sfx('snip'); if (a === 'drop') { this.land = 0.35; this.dust(this.e.x - 16, 10); this.dust(this.e.x + 16, 10); } }
  update(dt) {
    const e = this.e, b = e.body; this.frame(dt);
    const t = this.t, st = e.state, ph2 = e.hp < e.maxhp * 0.5; this.land = Math.max(0, (this.land || 0) - dt);
    if (ph2 && !this.broke) { this.broke = true; this.parts.head.setTexture('po_head2'); }
    this.parts.key.setAngle(t * 140).setPosition(-9, -38).setScale(Math.cos(t * 4) * 0.4 + 0.8, 1);
    // pose saccadée : la poupée ne bouge que par à-coups (8 images par seconde, comme une animation image par image)
    const tick = Math.floor(t * (ph2 ? 10 : 7));
    if (tick !== this.tick || st !== this.lastSt) {
      this.tick = tick; this.lastSt = st;
      const r = () => Math.random() * 2 - 1, step = tick % 2 ? 1 : -1, mv = Math.abs(b.velocity.x) > 5;
      let P = { head: r() * 8 + (Math.random() < 0.08 ? 50 : 0), flip: false, aF: -20 + r() * 10, aB: 10 + r() * 10, lF: mv ? step * 14 : 0, lB: mv ? -step * 14 : 0, open: 6, lean: r() * 3, hip: 0 };
      if (st === 'snipW') { P.head = 30 + r() * 20; P.flip = Math.random() < 0.5; P.aF = 100; P.open = 40; P.lean = -8; }
      else if (st === 'snip') { P.aF = -80; P.open = this.stT < 0.15 ? 40 : 0; P.lean = 20; P.lF = 18; P.lB = -18; }
      else if (st === 'needlesW') { P.aB = 170; P.aF = 150; P.head = -20; }
      else if (st === 'dollsW') { P.head = 90 + r() * 10; P.flip = true; P.aF = 60; P.aB = 60; }
      else if (st === 'hang' || st === 'climb') { P.aF = 150 + r() * 10; P.aB = 160; P.lF = 10; P.lB = -6; P.head = 40 + r() * 20; }
      else if (st === 'sleep') { P.head = 60; P.aF = 0; P.aB = 0; P.lean = 10; P.hip = 6; }
      if (this.land > 0) P.hip = 6;
      this.pose = P;
    }
    const P = this.pose, hy = -22 + P.hip;
    this.set('legB', -3, hy, P.lB); this.set('legF', 4, hy, P.lF);
    this.set('dress', 0, hy - 24, P.lean); this.parts.head.setFlipX(P.flip);
    const [nx, ny] = rot(0, -1, P.lean); this.set('head', nx, hy - 24 + ny, P.head * (P.flip ? -1 : 1) + P.lean);
    this.set('armB', -5, hy - 20, P.aB); this.set('armF', 6, hy - 20, P.aF);
    const [hx, hy2] = rot(0, 14, P.aF); this.set('bladeB', 6 + hx, hy - 20 + hy2, P.aF - P.open * 0.5); this.set('bladeF', 6 + hx, hy - 20 + hy2, P.aF + P.open * 0.5);
  }
}

class HerautRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 0.9; this.phase = 0; this.lastStep = 0;
    this.add('cape', 'he_cape', 0.3, 0.02, 0); this.add('armB', 'he_arm', 0.5, 0.1, 0.5, 0x8a8aa0); this.add('head', 'he_head', 0.5, 0.5, 0.6);
    this.add('thighB', 'he_thigh', 0.5, 0.05, 1, 0x8a8aa0); this.add('shinB', 'he_shin', 0.4, 0.03, 1, 0x8a8aa0);
    this.add('torso', 'he_torso', 0.5, 0.96, 3); this.add('thighF', 'he_thigh', 0.5, 0.05, 4); this.add('shinF', 'he_shin', 0.4, 0.03, 4);
    this.add('halberd', 'he_halberd', 0.45, 0.62, 6); this.add('armF', 'he_arm', 0.5, 0.1, 7);
    this.sort();
    this.neck = scene.add.particles(0, 0, 'px', { speedY: { min: -40, max: -14 }, speedX: { min: -8, max: 8 }, lifespan: 600, scale: { start: 1.4, end: 0 }, tint: [0xff6a2a, 0xffb347, 0xff3b3b], frequency: 40, blendMode: 'ADD' }).setDepth(20);
  }
  onState(a, b) { if (b === 'sweep' || b === 'thrust') Snd.sfx('bo_whoosh'); if (b === 'headThrow') Snd.sfx('ge_laugh'); }
  destroy(x) { if (this.neck) { this.neck.destroy(); this.neck = null; } super.destroy(x); }
  update(dt) {
    const e = this.e, b = e.body; this.frame(dt);
    const t = this.t, st = e.state, vx = Math.abs(b.velocity.x);
    this.phase += vx * dt * 0.15;
    let tp = { hip: 0, lean: 3, aF: -30, aB: 40, hal: 70, fB: -3, fF: 4, lB: 0, lF: 0 };
    if (vx > 5 && st !== 'thrust') { const s = Math.sin(this.phase), c = Math.cos(this.phase); Object.assign(tp, { hip: -Math.abs(c) * 1.5, lean: 6, fB: -s * 7, fF: s * 7, lB: Math.max(0, -c) * 3, lF: Math.max(0, c) * 3, aB: 40 - s * 8 }); const sn = Math.floor(this.phase / Math.PI); if (sn !== this.lastStep) { this.lastStep = sn; Snd.sfx('ge_clank'); } }
    if (st === 'sweepW') Object.assign(tp, { aF: 150, hal: 40, lean: -10, hip: 2 });
    else if (st === 'sweep') { const q = Math.min(1, this.stT / 0.14); Object.assign(tp, { aF: lerp(150, -80, q), hal: lerp(40, 100, q), lean: lerp(-10, 20, q), hip: 4 }); }
    else if (st === 'thrustW') Object.assign(tp, { aF: -100, hal: 160, lean: -12, fB: -9, fF: 8 });
    else if (st === 'thrust') Object.assign(tp, { aF: -90, hal: 180, lean: 24, fB: -12, fF: 12, lB: 3 });
    else if (st === 'headW' || st === 'headThrow') Object.assign(tp, { aB: st === 'headW' ? 170 : -60, lean: -6 });
    else if (st === 'fireW') Object.assign(tp, { aF: 170, aB: 170, hal: 20, lean: -14 });
    else if (st === 'sleep') Object.assign(tp, { hip: 6, lean: 20, aF: -10, aB: 20, hal: 40 });
    const p = st === 'sweep' ? (this.snap(tp), this.p) : this.blend(tp, dt, 12);
    const hipY = -22 + p.hip, L1 = 10.5, L2 = 12;
    const legB = ik2(-3, hipY, -3 + p.fB, -p.lB, L1, L2), legF = ik2(3, hipY, 3 + p.fF, -p.lF, L1, L2);
    this.set('thighB', -3, hipY, legB.a1); this.set('shinB', legB.kx, legB.ky, legB.a2); this.set('thighF', 3, hipY, legF.a1); this.set('shinF', legF.kx, legF.ky, legF.a2);
    this.set('torso', 0, hipY + 1, p.lean);
    const [cx, cy] = rot(-4, -24, p.lean); this.set('cape', cx, hipY + 1 + cy, p.lean + 6 + Math.sin(t * 3) * 5 - Math.min(20, vx * 0.1));
    const [bx, by] = rot(-8, -21, p.lean), [fx, fy] = rot(8, -21, p.lean);
    this.set('armB', bx, hipY + 1 + by, p.aB); this.set('armF', fx, hipY + 1 + fy, p.aF);
    const [hx, hy] = rot(0, 16, p.aF); this.set('halberd', fx + hx, hipY + 1 + fy + hy, p.aF + p.hal);
    const [kx, ky] = rot(0, 17, p.aB); this.parts.head.setVisible(!e.headOff); this.set('head', bx + kx, hipY + 1 + by + ky, Math.sin(t * 2) * 6);
    // braises qui s'échappent du cou
    const [nx2, ny2] = rot(0, -27, p.lean), s = this.c.scaleX, sy = this.c.scaleY;
    this.neck.setPosition(this.c.x + nx2 * s, this.c.y + (hipY + 1 + ny2) * sy);
  }
}
const BOSS3_RIGS = { araignee: SpiderRig, pendu: PenduRig, glouton: GloutonRig, marmite: MarmiteRig, lecteur: LecteurRig, grimoire: GrimoireRig, dame: DameRig, poupee: PoupeeRig, heraut: HerautRig };

// ---------- Combats ----------
const BossMixin3 = {
  own(e, o) { (e.owned = e.owned || []).push(o); if (!e.ownHook) { e.ownHook = true; e.once('destroy', () => (e.owned || []).forEach(x => x && x.scene && x.destroy && x.destroy())); } return o; },
  b3ok(e) { return this.boss === e && e.active && !e.dead && !this.dead; },
  slashHit(h) { return this.ps.atk > 0 && this.slash && this.slash.visible && hitTest(this.slash.getBounds(), h.getBounds()); },
  hurtAt(x, y, label) { this.hurtPlayer({ x, y, label }); },
  hover(e, tx, ty, k = 3, max = 160) { e.setVelocity(Phaser.Math.Clamp((tx - e.x) * k, -max, max), Phaser.Math.Clamp((ty - e.y) * k, -max, max)); },
  warnCol(x, ms, col = 0xff3b3b) {
    const g = this.add.rectangle(x, this.H / 2, 10, this.H, col, 0.25).setDepth(15).setBlendMode('ADD');
    this.tweens.add({ targets: g, alpha: { from: 0.35, to: 0.08 }, duration: 120, yoyo: true, repeat: Math.ceil(ms / 240), onComplete: () => g.destroy() });
    this.time.delayedCall(ms, () => g.active && g.destroy());
  },
  dimRoom(a) { if (this.b3dim) return; this.b3dim = this.add.rectangle(this.W / 2, this.H / 2, this.W * 3, this.H * 3, 0x020108, 0).setDepth(18); this.tweens.add({ targets: this.b3dim, alpha: a, duration: 1200 }); },
  // mise en place (avant le réveil) et dessins qui suivent le boss même pendant son sommeil
  bossInit3(e) {
    const k = e.kind;
    if (BOSS3[k].fly) e.body.setAllowGravity(false);
    if (k === 'pendu') { e.ax = e.x; e.ay = 14; e.L = 104; e.ropeA = 0; e.ropeW = 0; e.rope = this.own(e, this.add.graphics().setDepth(18)); this.penduPlace(e); }
    if (k === 'lecteur' || k === 'dame') { e.setPosition(e.x, FLY - e.body.height / 2 - 10); e.body.reset(e.x, e.y); }
    if (k === 'grimoire') { e.setPosition(e.x, FLY - 70); e.body.reset(e.x, e.y); }
    e.on('destroy', () => { const d = this.b3dim; this.b3dim = null; if (!d || !d.scene) return; if (this.sys.isActive() && this.boss === null) this.tweens.add({ targets: d, alpha: 0, duration: 800, onComplete: () => d.scene && d.destroy() }); else d.destroy(); });
  },
  penduPlace(e) {
    const cx = e.ax + Math.sin(e.ropeA) * e.L, cy = e.ay + Math.cos(e.ropeA) * e.L;
    e.body.reset(cx, cy);
    const hx = cx - Math.sin(e.ropeA) * 44, hy = cy - Math.cos(e.ropeA) * 44, g = e.rope; g.clear();
    g.lineStyle(3, 0x5a4a2a, 1).lineBetween(e.ax, e.ay, hx, hy); g.lineStyle(1, 0xc8b078, 1).lineBetween(e.ax - 1, e.ay, hx - 1, hy);
    g.fillStyle(0x5a5e74, 1).fillRect(e.ax - 4, e.ay - 3, 8, 4);
  },
  b3pre(e, dt) {
    if (!BOSS3[e.kind]) return;
    const k = e.kind;
    if (k === 'pendu') {
      if (e.state === 'swing') { e.ropeW += -(1230 / e.L) * Math.sin(e.ropeA) * dt; e.ropeA += e.ropeW * dt; }
      this.penduPlace(e);
    }
    if (k === 'araignee') { if (!e.gfx) e.gfx = this.own(e, this.add.graphics().setDepth(18)); e.gfx.clear(); if (e.thread) e.gfx.lineStyle(1, 0xe8ecf4, 0.85).lineBetween(e.threadX, 14, e.x, e.body.top + 6); }
    if (k === 'poupee') { if (!e.gfx) e.gfx = this.own(e, this.add.graphics().setDepth(18)); e.gfx.clear(); if (e.strings) { e.gfx.lineStyle(1, 0xd8d0c8, 0.7); [[-12, -30], [0, -60], [12, -30]].forEach(([ox, oy]) => e.gfx.lineBetween(e.x + ox * 0.6, 14, e.x + ox, e.body.bottom + oy)); } }
    if (k === 'heraut' && e.head) this.heraultHead(e, dt);
  },

  // ===== Étage 1 : la Mère-Araignée — toiles qui collent, descente du plafond, couvée =====
  ai_araignee(e, dt, c) {
    const { p, dx, adx, ph2, sp } = c;
    if (ph2) this.enrage(e, 'La Mère-Araignée protège sa couvée !');
    switch (e.state) {
      case 'intro': if (e.st <= 0) { e.state = 'walk'; e.st = 1.2; } break;
      case 'walk': this.faceTo(e); e.setVelocityX(adx < 26 ? 0 : e.face * 64 * sp);
        if (e.st <= 0) { e.setVelocityX(0); const o = ['web', 'web', 'ceiling']; if (ph2) o.push('eggs', 'ceiling');
          e.state = pick(Math.random, o); e.st = { web: 0.55, ceiling: 0.3, eggs: 0.7 }[e.state]; if (e.state !== 'ceiling') this.tele(e, e.st / sp); } break;
      case 'web': e.setVelocityX(0); if (e.st <= 0) { const n = ph2 ? 3 : 1; for (let i = 0; i < n; i++) this.webBall(e, Phaser.Math.Clamp(dx * 1.15 + (i - (n - 1) / 2) * 70, -260, 260)); e.state = 'rest'; e.st = 0.8; } break;
      case 'ceiling': e.setVelocityX(0); if (e.st <= 0) { e.state = 'climb'; e.st = 1.4; e.body.setAllowGravity(false); e.thread = true; e.threadX = e.x; Snd.sfx('skitter'); } break;
      case 'climb': e.setVelocity(0, -170); e.threadX = e.x; if (e.y < 54 || e.st <= 0) { e.setVelocity(0, 0); e.state = 'hang'; e.st = ph2 ? 1.1 : 1.6; } break;
      case 'hang': { const tx = Phaser.Math.Clamp(p.x, 40, this.W - 40); e.setVelocity(Phaser.Math.Clamp((tx - e.x) * 3, -140, 140) * sp, (54 - e.y) * 4); e.threadX = e.x;
        if (e.st <= 0) { e.setVelocity(0, 0); e.state = 'dropW'; e.st = 0.55; this.warnSpot(e.x, 550); Snd.sfx('skitter'); } } break;
      case 'dropW': e.setVelocity(0, 0); if (e.st <= 0) { e.state = 'drop'; e.st = 2; e.body.setAllowGravity(true); e.setVelocity(0, 480); } break;
      case 'drop': if (c.onG || e.st <= 0) { e.thread = false; e.body.setAllowGravity(true); Snd.sfx('slam'); this.cameras.main.shake(260, 0.012); if (ph2) { this.shock(e.x - 20, -1, 150); this.shock(e.x + 20, 1, 150); } e.state = 'rest'; e.st = 1.1; } break;
      case 'eggs': e.setVelocityX(0); if (e.st <= 0) { for (let i = 0; i < 2; i++) this.spiderEgg(e, Phaser.Math.Clamp(e.x - e.face * (24 + i * 20), 24, this.W - 24)); e.state = 'rest'; e.st = 0.8; } break;
      case 'rest': e.setVelocityX(0); if (e.st <= 0) { e.state = 'walk'; e.st = ph2 ? 1.0 : 1.5; } break;
      default: e.state = 'walk'; e.st = 1; e.thread = false; e.body.setAllowGravity(true);
    }
  },
  webBall(e, vx) {
    Snd.sfx('throw');
    this.hz(e.x + e.face * 20, e.y - 4, 'ar_web', { grav: true, vx, vy: -230, label: 'une toile gluante', upd: h => {
      if (h.t > 0.15 && (this.solidAt(h.x, h.y + 5) || h.y > FLY - 4)) { this.webPatch(h.x); return false; }
    } });
  },
  webPatch(x) {
    this.fx.explode(4, x, FLY - 4);
    const w = this.hz(x, FLY - 4, 'ar_webp', { hurts: false, life: 5200, scale: 1.3, label: 'une toile', upd: h => {
      const p = this.player;
      if (hitTest(h.getBounds(), bodyRect(p)) && this.ps.rolling <= 0) { p.setVelocityX(p.body.velocity.x * 0.45); if (p.body.velocity.y < -60) p.setVelocityY(p.body.velocity.y * 0.8); }
      if (h.t > 4.6) h.setAlpha(Math.max(0, 1 - (h.t - 4.6) / 0.6));
    } });
    w.setAlpha(0.9); w.setDepth(12);
  },
  spiderEgg(e, x) {
    const g = this.hz(x, FLY - 7, 'ar_egg', { hurts: false, life: 1700, label: 'un cocon', upd: h => {
      h.setAngle(Math.sin(h.t * 30) * (h.t > 0.9 ? 12 : 4));
      if (this.slashHit(h)) { this.fx.explode(6, h.x, h.y); Snd.sfx('break'); return false; }
      if (h.t > 1.5) { Snd.sfx('skitter'); this.fx.explode(6, h.x, h.y); for (let i = 0; i < 2; i++) this.spiderling(h.x + (i ? 6 : -6)); return false; }
    } });
    g.body.setAllowGravity(false);
  },
  spiderling(x) {
    this.hz(x, FLY - 6, 'ar_baby', { grav: true, life: 5000, scale: 1.2, label: 'une petite araignée', upd: h => {
      if (!this.boss) return false;
      const d = Math.sign(this.player.x - h.x) || 1; h.setVelocityX(d * 78); h.setFlipX(d < 0);
      if (h.body.blocked.down && Math.random() < 0.01) h.setVelocityY(-160);
      if (this.slashHit(h)) { this.fx.explode(5, h.x, h.y); Snd.sfx('hit'); return false; }
    } });
  },

  // ===== Étage 2 : le Pendu — balancier mortel, chute de la corde, nœuds coulants, corbeaux =====
  ai_pendu(e, dt, c) {
    const { p, ph2, sp } = c;
    if (ph2) this.enrage(e, 'La corde du Pendu se tend…');
    e.setVelocity(0, 0);
    const toward = (v, to, r) => v + Phaser.Math.Clamp(to - v, -r * dt, r * dt);
    switch (e.state) {
      case 'intro': if (e.st <= 0) { e.state = 'drift'; e.st = 1.2; } break;
      case 'drift': this.faceTo(e);
        e.ax = toward(e.ax, Phaser.Math.Clamp(p.x, 50, this.W - 50), 55 * sp); e.L = toward(e.L, 104, 80); e.ropeA = toward(e.ropeA, Math.sin(this.time.now / 700) * 0.13, 1); e.ropeW = 0;
        if (e.st <= 0) { const o = ['swing', 'drop', 'swing']; if (this.minions.filter(m => m.active && !m.dead).length < 2) o.push('crows'); if (ph2) o.push('nooses', 'nooses');
          const a = pick(Math.random, o); Snd.sfx('creak');
          if (a === 'swing') { e.state = 'swingW'; e.st = 1.0; e.side = p.x < this.W / 2 ? 1 : -1; this.tele(e, 1.0 / sp); }
          else if (a === 'drop') { e.state = 'dropW'; e.st = 0.7; this.tele(e, 0.7 / sp); }
          else { e.state = a + 'W'; e.st = 0.55; this.tele(e, 0.55 / sp); } } break;
      case 'swingW': e.ax = toward(e.ax, this.W / 2, 220); e.L = toward(e.L, 146, 120); e.ropeA = toward(e.ropeA, -e.side * 1.05, 2.2);
        if (e.st <= 0) { e.state = 'swing'; e.swings = ph2 ? 5 : 3; e.lastW = 0; e.ropeW = 0; Snd.sfx('whoosh'); } break;
      case 'swing': if (Math.sign(e.ropeW) !== Math.sign(e.lastW) && e.lastW !== 0) { e.swings--; Snd.sfx('creak'); } e.lastW = e.ropeW;
        if (Math.random() < 0.3) this.fx.emitParticleAt(e.x, e.y + 20, 1);
        if (e.swings <= 0 && Math.abs(e.ropeA) < 0.5) { e.state = 'settle'; e.st = 0.9; } break;
      case 'settle': e.ropeW *= 0.9; e.ropeA = toward(e.ropeA, 0, 1.5); e.L = toward(e.L, 104, 60); if (e.st <= 0) { e.state = 'drift'; e.st = ph2 ? 1.0 : 1.5; } break;
      case 'dropW': e.ax = toward(e.ax, Phaser.Math.Clamp(p.x, 40, this.W - 40), 140); e.ropeA = Math.sin(this.time.now / 25) * 0.04;
        if (e.st <= 0) { e.state = 'drop'; e.st = 0.2; e.ropeA = 0; this.warnSpot(e.ax, 200); } break;
      case 'drop': e.L = toward(e.L, FLY - 31 - e.ay, 900);
        if (e.L >= FLY - 32 - e.ay) { Snd.sfx('slam'); Snd.sfx('creak'); this.cameras.main.shake(300, 0.014); this.dustFx && this.dustFx.explode(14, e.ax, FLY - 2); if (ph2) { this.shock(e.ax - 16, -1, 170); this.shock(e.ax + 16, 1, 170); } e.state = 'down'; e.st = 1.3; } break;
      case 'down': if (e.st <= 0) { e.state = 'up'; e.st = 0.8; } break;
      case 'up': e.L = toward(e.L, 104, 70); if (e.st <= 0) { e.state = 'drift'; e.st = ph2 ? 0.9 : 1.3; } break;
      case 'crowsW': if (e.st <= 0) { Snd.sfx('bat_screech'); this.summon('bat', ph2 ? 3 : 2); e.state = 'drift'; e.st = 1.6; } break;
      case 'noosesW': if (e.st <= 0) { const n = ph2 ? 4 : 3; for (let i = 0; i < n; i++) this.time.delayedCall(i * 260, () => { if (!this.b3ok(e)) return; const x = Phaser.Math.Clamp(this.player.x + Phaser.Math.Between(-20, 20), 24, this.W - 24); this.warnSpot(x, 600, 0xd8b878); this.time.delayedCall(600, () => this.b3ok(e) && this.noose(x)); }); e.state = 'drift'; e.st = 1.8; } break;
      default: e.state = 'drift'; e.st = 1;
    }
  },
  noose(x) {
    Snd.sfx('whoosh');
    const n = this.hz(x, -30, 'pe_noose', { vy: 520, life: 3000, label: 'un nœud coulant', upd: h => {
      if (!h.stop && h.y >= FLY - 44) { h.stop = true; h.setVelocityY(0); h.y = FLY - 44; Snd.sfx('creak'); this.time.delayedCall(550, () => h.active && h.setVelocityY(-380)); }
      if (h.stop && h.body.velocity.y < 0 && h.y < -60) return false;
    } });
    n.body.setSize(10, 12).setOffset(2, 26);
  },

  // ===== Étage 3 : le Glouton — il aspire, il mord, il vomit des os, langue fouet =====
  ai_glouton(e, dt, c) {
    const { p, dx, adx, ph2, sp } = c;
    if (ph2) this.enrage(e, 'Le Glouton a encore faim !');
    const mx = e.x + e.face * 24, my = e.y - 2;
    switch (e.state) {
      case 'intro': if (e.st <= 0) { e.state = 'walk'; e.st = 1.2; } break;
      case 'walk': this.faceTo(e); e.setVelocityX(e.face * 42 * sp);
        if (e.st <= 0) { e.setVelocityX(0); const o = ['inhale', 'vomit', 'flop']; if (ph2) o.push('tongue', 'tongue');
          const a = pick(Math.random, o); e.state = { inhale: 'inhaleW', vomit: 'vomitW', flop: 'squat', tongue: 'tongueW' }[a]; e.st = { inhale: 0.5, vomit: 0.6, flop: 0.35, tongue: 0.45 }[a]; this.tele(e, e.st / sp); } break;
      case 'inhaleW': e.setVelocityX(0); if (e.st <= 0) { e.state = 'inhale'; e.st = 1.9; Snd.sfx('wind'); } break;
      case 'inhale': e.setVelocityX(0);
        if (Math.abs(p.y - e.y) < 70 && this.ps.rolling <= 0 && !this.dead) { const d = Math.sign(e.x - p.x); p.x += d * 64 * sp * dt; }
        if (Math.random() < 0.7) { const r = Phaser.Math.Between(30, 130); this.fx.emitParticleAt(e.x + e.face * r, e.y - 10 + Phaser.Math.Between(-20, 20), 1); }
        if (Phaser.Math.Distance.Between(p.x, p.y, mx, my) < 24) { this.hurtPlayer(e); p.setVelocity(e.face * 240, -220); e.state = 'chomp'; e.st = 0.5; }
        else if (e.st <= 0) { e.state = 'rest'; e.st = 0.7; } break;
      case 'chomp': e.setVelocityX(0); if (e.st <= 0) { e.state = 'rest'; e.st = 0.6; } break;
      case 'vomitW': e.setVelocityX(0); if (e.st <= 0) { e.state = 'vomit'; e.st = 0.35; Snd.sfx('gulp'); const n = ph2 ? 6 : 4;
        for (let i = 0; i < n; i++) this.hz(mx, my, 'gl_bone', { grav: true, vx: Phaser.Math.Clamp(dx * 0.9, -220, 220) + (i - n / 2) * 34, vy: -240 - Math.random() * 120, spin: 700, label: 'un os rongé', upd: h => { if (h.t > 0.2 && (this.solidAt(h.x, h.y + 4) || h.y > FLY - 3)) { this.fx.explode(4, h.x, h.y); return false; } } }); } break;
      case 'vomit': if (e.st <= 0) { e.state = 'rest'; e.st = 0.8; } break;
      case 'squat': e.setVelocityX(0); if (e.st <= 0) { e.setVelocity(Phaser.Math.Clamp(dx * 1.5, -250, 250), -400); e.state = 'air'; e.st = 0.3; Snd.sfx('bo_whoosh'); } break;
      case 'air': if (c.onG && e.st <= 0) { e.setVelocityX(0); Snd.sfx('slam'); this.cameras.main.shake(320, 0.016); this.shock(e.x - 20, -1, 160); this.shock(e.x + 20, 1, 160); e.state = 'rest'; e.st = 0.8; } break;
      case 'tongueW': e.setVelocityX(0); if (e.st <= 0) { e.state = 'tongue'; e.st = 0.55; Snd.sfx('whip'); e.tongueF = e.face; } break;
      case 'tongue': { e.setVelocityX(0); const k = 1 - e.st / 0.55, ext = k < 0.3 ? k / 0.3 : k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4), len = ext * 175;
        if (!e.tg) e.tg = this.own(e, this.add.graphics().setDepth(21)); const g = e.tg; g.clear();
        const tx = mx + e.tongueF * len, ty = FLY - 8;
        if (len > 2) { g.lineStyle(5, 0xa8404a, 1).lineBetween(mx, my, tx, ty); g.lineStyle(2, 0xe07080, 1).lineBetween(mx, my - 1, tx, ty - 1); g.fillStyle(0xc85060, 1).fillCircle(tx, ty, 4); }
        for (let i = 1; i <= 6 && len > 10; i++) { const q = i / 6, x = lerp(mx, tx, q), y = lerp(my, ty, q); if (hitTest(new Phaser.Geom.Rectangle(x - 4, y - 4, 8, 8), bodyRect(p))) { this.hurtPlayer(e); break; } }
        if (e.st <= 0) { g.clear(); e.state = 'rest'; e.st = 0.6; } } break;
      case 'rest': e.setVelocityX(0); if (e.tg) e.tg.clear(); if (e.st <= 0) { e.state = 'walk'; e.st = ph2 ? 1.0 : 1.4; } break;
      default: e.state = 'walk'; e.st = 1;
    }
  },

  // ===== Étage 4 : la Marmite Ensorcelée — bonds brûlants, geysers de ragoût, louche =====
  ai_marmite(e, dt, c) {
    const { p, dx, adx, ph2, sp } = c;
    if (ph2) this.enrage(e, 'La Marmite déborde !');
    switch (e.state) {
      case 'intro': if (e.st <= 0) { e.state = 'walk'; e.st = 1.0; } break;
      case 'walk': this.faceTo(e); e.setVelocityX(e.face * 46 * sp);
        if (adx < 56 && Math.random() < 0.04) { e.setVelocityX(0); e.state = 'ladleW'; e.st = 0.45; this.tele(e, 0.45 / sp); break; }
        if (e.st <= 0) { e.setVelocityX(0); const o = ['hop', 'hop', 'geyser', 'ladle']; if (ph2) o.push('pillars', 'pillars');
          const a = pick(Math.random, o); if (a === 'ladle') { e.state = 'chase'; e.st = 1.4; break; }
          e.state = { hop: 'squat', geyser: 'geyserW', pillars: 'pillarsW' }[a]; e.st = { hop: 0.35, geyser: 0.7, pillars: 0.6 }[a]; this.tele(e, e.st / sp); } break;
      case 'chase': this.faceTo(e); e.setVelocityX(e.face * 95 * sp); if (adx < 56 || e.st <= 0) { e.setVelocityX(0); e.state = 'ladleW'; e.st = 0.45; this.tele(e, 0.45 / sp); } break;
      case 'ladleW': e.setVelocityX(0); if (e.st <= 0) { e.state = 'ladle'; e.st = 0.35; Snd.sfx('bo_whoosh'); const r = new Phaser.Geom.Rectangle(e.face > 0 ? e.x : e.x - 72, FLY - 56, 72, 56); if (hitTest(r, bodyRect(p))) this.hurtPlayer(e); this.time.delayedCall(120, () => { if (!this.b3ok(e)) return; Snd.sfx('slam'); this.cameras.main.shake(180, 0.01); this.puddle(e.x + e.face * 46); }); } break;
      case 'ladle': if (e.st <= 0) { e.state = 'rest'; e.st = 0.6; } break;
      case 'squat': e.setVelocityX(0); if (e.st <= 0) { e.setVelocity(Phaser.Math.Clamp(dx * 1.3, -240, 240), -380); e.state = 'air'; e.st = 0.3; Snd.sfx('bubble'); } break;
      case 'air': if (c.onG && e.st <= 0) { e.setVelocityX(0); Snd.sfx('slam'); this.cameras.main.shake(300, 0.016); this.puddle(e.x - 26); this.puddle(e.x + 26); if (ph2) { this.shock(e.x - 20, -1, 170); this.shock(e.x + 20, 1, 170); } e.state = 'rest'; e.st = 0.7; } break;
      case 'geyserW': e.setVelocityX(0); if (e.st <= 0) { e.state = 'geyser'; e.st = 0.5; Snd.sfx('torch'); const n = ph2 ? 7 : 5; for (let i = 0; i < n; i++) this.lob(e.x, e.y - 34, Phaser.Math.Clamp(dx * 0.8, -200, 200) + (i - (n - 1) / 2) * 45, -360 - Math.random() * 80, 'stew'); } break;
      case 'geyser': if (e.st <= 0) { e.state = 'rest'; e.st = 0.9; } break;
      case 'pillarsW': e.setVelocityX(0); if (e.st <= 0) { for (let i = 0; i < 3; i++) this.time.delayedCall(i * 330, () => { if (!this.b3ok(e)) return; const x = Phaser.Math.Clamp(this.player.x, 20, this.W - 20); this.warnSpot(x, 600, 0xff9a3a); this.time.delayedCall(600, () => this.b3ok(e) && this.firePillar(x, 0xffa040, 'un geyser de ragoût')); }); e.state = 'rest'; e.st = 1.4; } break;
      case 'rest': e.setVelocityX(0); if (e.st <= 0) { e.state = 'walk'; e.st = ph2 ? 0.9 : 1.3; } break;
      default: e.state = 'walk'; e.st = 1;
    }
  },

  // ===== Étage 5 : le Lecteur sans visage — il disparaît, tentacules d'encre, lettres maudites, regard =====
  ai_lecteur(e, dt, c) {
    const { p, dx, adx, ph2, sp } = c;
    if (ph2) { this.enrage(e, 'Le Lecteur ouvre les yeux…'); this.dimRoom(0.35); }
    const hy = FLY - e.body.height / 2 - 8 + Math.sin(this.time.now / 650) * 4;
    switch (e.state) {
      case 'intro': e.setVelocity(0, (hy - e.y) * 3); if (e.st <= 0) { e.state = 'idle'; e.st = 1.2; } break;
      case 'idle': { this.faceTo(e); const want = Phaser.Math.Clamp(p.x - Math.sign(dx || 1) * 110, 30, this.W - 30); e.setVelocity(Phaser.Math.Clamp((want - e.x) * 1.5, -62, 62) * sp, (hy - e.y) * 3);
        if (e.st <= 0) { e.setVelocityX(0); const o = ['blink', 'tent', 'letters', 'tent']; if (ph2) o.push('gaze', 'gaze');
          const a = pick(Math.random, o); if (a === 'blink') { e.state = 'fadeOut'; e.st = 0.3; Snd.sfx('whisper'); } else { e.state = a + 'W'; e.st = 0.55; this.tele(e, 0.55 / sp); } } } break;
      case 'fadeOut': e.setVelocity(0, 0); e.rig.c.setAlpha(Math.max(0, e.st / 0.3)); if (e.st <= 0) { e.inv = true; e.harmless = true; e.state = 'gone'; e.st = 0.45; } break;
      case 'gone': if (e.st <= 0) { let nx = p.x + (Math.random() < 0.5 ? -1 : 1) * Phaser.Math.Between(100, 150); if (nx < 30 || nx > this.W - 30) nx = p.x < this.W / 2 ? p.x + 130 : p.x - 130; nx = Phaser.Math.Clamp(nx, 30, this.W - 30); e.body.reset(nx, hy); this.faceTo(e); e.state = 'fadeIn'; e.st = 0.3; } break;
      case 'fadeIn': e.rig.c.setAlpha(Math.min(1, 1 - e.st / 0.3)); if (e.st <= 0) { e.rig.c.setAlpha(1); e.inv = false; e.harmless = false; e.state = 'idle'; e.st = 0.7; } break;
      case 'tentW': e.setVelocity(0, (hy - e.y) * 3); if (e.st <= 0) { const n = ph2 ? 5 : 3; for (let i = 0; i < n; i++) this.time.delayedCall(i * 170, () => { if (!this.b3ok(e)) return; const x = Phaser.Math.Clamp(this.player.x + (i - (n - 1) / 2) * 38, 20, this.W - 20); this.warnSpot(x, 560, 0x8a40d0); this.time.delayedCall(560, () => this.b3ok(e) && this.tentacle(x)); }); Snd.sfx('whisper'); e.state = 'idle'; e.st = 1.5; } break;
      case 'lettersW': e.setVelocity(0, (hy - e.y) * 3); if (e.st <= 0) { const y0 = Phaser.Math.Clamp(p.y, FLY - 70, FLY - 14), f = e.face; for (let i = 0; i < 7; i++) this.time.delayedCall(i * 95, () => { if (!this.b3ok(e)) return; Snd.sfx('page'); this.hz(e.x + f * 12, e.y - 10, 'le_glyph', { vx: f * 165 * sp, life: 4000, glow: 0xb05cff, scale: 1.4, label: 'une lettre maudite', upd: h => { h.y = y0 + Math.sin(h.t * 7 + i * 0.9) * 18; h.body.y = h.y - h.body.height / 2; h.setAngle(h.t * 200); } }); }); e.state = 'idle'; e.st = 1.3; } break;
      case 'gazeW': e.setVelocity(0, (hy - e.y) * 3); if (e.st <= 0) { for (let i = 0; i < 4; i++) this.time.delayedCall(i * 150, () => { if (!this.b3ok(e)) return; Snd.sfx('lant_shoot'); const o = this.hz(e.x, e.y - 26, 'le_eye', { life: 4600, glow: 0xff3b3b, scale: 1.3, label: 'un œil qui te fixe', upd: (h, dt2) => { const a = Phaser.Math.Angle.Between(h.x, h.y, this.player.x, this.player.y), v = h.body.velocity; h.setVelocity(Phaser.Math.Linear(v.x, Math.cos(a) * 82, 0.05), Phaser.Math.Linear(v.y, Math.sin(a) * 82, 0.05)); if (this.slashHit(h)) { this.fx.explode(6, h.x, h.y); Snd.sfx('hit'); return false; } } }); o.setVelocity(Phaser.Math.Between(-100, 100), -90); }); e.state = 'idle'; e.st = 1.6; } break;
      default: e.state = 'idle'; e.st = 0.8; e.inv = false; e.harmless = false; if (e.rig) e.rig.c.setAlpha(1);
    }
  },
  tentacle(x) {
    Snd.sfx('ink');
    const t = this.add.image(x, FLY + 2, 'le_tent').setOrigin(0.5, 1).setDepth(21).setScale(1.3, 0.05);
    this.fx.explode(6, x, FLY - 4);
    const H = 44 * 1.3, src = { x, y: FLY - 20, label: 'une tentacule d\'encre' };
    this.tweens.add({ targets: t, scaleY: 1.3, duration: 130, ease: 'Back.Out', yoyo: true, hold: 420, onUpdate: () => { const h = H * t.scaleY / 1.3; if (h > 12 && hitTest(new Phaser.Geom.Rectangle(x - 6, FLY - h, 12, h), bodyRect(this.player))) this.hurtPlayer(src); }, onComplete: () => t.destroy() });
  },

  // ===== Étage 6 : le Grimoire Vivant — morsures en piqué, pages tranchantes, chaînes, livres volants =====
  ai_grimoire(e, dt, c) {
    const { p, dx, ph2, sp } = c;
    if (ph2) this.enrage(e, 'Le Grimoire se déchaîne !');
    const now = this.time.now / 1000, homeY = FLY - 96 + Math.sin(now * 1.8) * 10;
    switch (e.state) {
      case 'intro': this.hover(e, e.x, homeY, 2); if (e.st <= 0) { e.state = 'idle'; e.st = 1.2; } break;
      case 'idle': this.faceTo(e); this.hover(e, Phaser.Math.Clamp(p.x + Math.sin(now * 0.8) * 90, 40, this.W - 40), homeY, 1.3, 95 * sp);
        if (e.st <= 0) { const o = ['bite', 'pages', 'chains', 'bite']; if (ph2) o.push('books', 'chains'); const a = pick(Math.random, o); e.state = a + 'W'; e.st = { bite: 0.5, pages: 0.45, chains: 0.5, books: 0.5 }[a]; this.tele(e, e.st / sp); } break;
      case 'biteW': e.setVelocity(0, 0); this.faceTo(e); if (e.st <= 0) { const a = Phaser.Math.Angle.Between(e.x, e.y, p.x, p.y - 4); e.biteV = [Math.cos(a) * 360 * sp, Math.sin(a) * 360 * sp]; e.state = 'bite'; e.st = 0.55; Snd.sfx('flap'); } break;
      case 'bite': e.setVelocity(e.biteV[0], e.biteV[1]); if (Math.floor(e.st * 8) !== e.snapN) { e.snapN = Math.floor(e.st * 8); if (e.snapN % 2) Snd.sfx('bo_whoosh'); }
        if (e.st <= 0 || e.y > FLY - 18 || e.x < 26 || e.x > this.W - 26) { e.setVelocity(0, 0); Snd.sfx('ge_clank'); e.state = 'rise'; e.st = 0.9; } break;
      case 'rise': this.hover(e, e.x, homeY, 2.2); if (e.st <= 0) { e.state = 'idle'; e.st = ph2 ? 0.9 : 1.3; } break;
      case 'pagesW': e.setVelocity(0, 0); if (e.st <= 0) { const fan = () => { if (!this.b3ok(e)) return; const n = ph2 ? 7 : 5, a0 = Phaser.Math.Angle.Between(e.x, e.y, this.player.x, this.player.y); Snd.sfx('page'); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.22; this.hz(e.x, e.y, 'gr_page', { vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, spin: 720, scale: 1.3, life: 3500, label: 'une page tranchante' }); } }; fan(); if (ph2) this.time.delayedCall(420, fan); e.state = 'idle'; e.st = 1.3; } break;
      case 'chainsW': this.hover(e, e.x, homeY - 10, 2); if (e.st <= 0) { const xs = [0, -62, 62].map(o => Phaser.Math.Clamp(p.x + o, 20, this.W - 20)); if (ph2) xs.push(Phaser.Math.Clamp(p.x + 124 * (Math.random() < 0.5 ? -1 : 1), 20, this.W - 20)); xs.forEach((x, i) => { this.time.delayedCall(i * 120, () => { if (!this.b3ok(e)) return; this.warnCol(x, 620, 0x9aa2c4); this.time.delayedCall(620, () => this.b3ok(e) && this.chainDrop(x)); }); }); e.state = 'idle'; e.st = 1.6; } break;
      case 'booksW': e.setVelocity(0, 0); if (e.st <= 0) { for (let i = 0; i < 2; i++) { const b = this.hz(e.x + (i ? 16 : -16), e.y, 'book', { life: 5000, scale: 1.2, label: 'un livre mordeur', upd: h => { const a = Phaser.Math.Angle.Between(h.x, h.y, this.player.x, this.player.y), v = h.body.velocity; h.setVelocity(Phaser.Math.Linear(v.x, Math.cos(a) * 105, 0.05), Phaser.Math.Linear(v.y, Math.sin(a) * 105, 0.05)); h.setFlipX(v.x < 0); h.setScale(1.2, 1.2 * (0.7 + Math.abs(Math.sin(h.t * 12)) * 0.3)); if (this.slashHit(h)) { this.fx.explode(6, h.x, h.y); Snd.sfx('page'); return false; } } }); b.setVelocity(i ? 120 : -120, -60); } Snd.sfx('flap'); e.state = 'idle'; e.st = 1.4; } break;
      default: e.state = 'idle'; e.st = 0.8;
    }
  },
  chainDrop(x) {
    Snd.sfx('chain');
    this.hz(x, -80, 'gr_chainH', { vy: 900, scale: 1, life: 2500, label: 'une chaîne du grimoire', upd: h => {
      if (!h.hit && h.y + 80 >= FLY) { h.hit = true; h.y = FLY - 80; h.body.y = FLY - 160; h.setVelocityY(0); this.cameras.main.shake(120, 0.008); Snd.sfx('ge_clank'); this.fx.explode(6, x, FLY - 4); this.time.delayedCall(420, () => h.active && h.setVelocityY(-520)); }
    } });
  },

  // ===== Étage 7 : la Dame Blanche — elle disparaît et réapparaît derrière toi, cri qui se propage, mains du sol, ruée spectrale, doubles =====
  ai_dame(e, dt, c) {
    const { p, dx, ph2, sp } = c;
    if (ph2) { if (!e.phaseShown) { this.dimRoom(0.45); Snd.sfx('scream'); } this.enrage(e, 'Elle relève ses cheveux…'); if (Math.random() < 0.004) Snd.sfx('whisper'); }
    const hy = FLY - e.body.height / 2 - 10 + Math.sin(this.time.now / 500) * 5;
    switch (e.state) {
      case 'intro': this.hover(e, e.x, hy, 3); if (e.st <= 0) { e.state = 'drift'; e.st = 1.2; } break;
      case 'drift': this.faceTo(e); e.setVelocity(Phaser.Math.Clamp(dx * 0.6, -52, 52) * sp, (hy - e.y) * 3);
        if (e.st <= 0) { e.setVelocityX(0); const o = ['vanish', 'scream', 'hands', 'dash', 'vanish']; if (ph2) o.push('clones', 'clones', 'scream');
          const a = pick(Math.random, o);
          if (a === 'vanish') { e.state = 'fadeOut'; e.st = 0.35; Snd.sfx('giggle'); }
          else { e.state = a + 'W'; e.st = { scream: 0.85, hands: 0.5, dash: 0.55, clones: 0.5 }[a]; this.tele(e, e.st / sp); if (a === 'dash') { e.dashY = Phaser.Math.Clamp(p.y - 6, FLY - 64, FLY - 36); e.dashD = Math.sign(dx) || 1; } if (a === 'scream') Snd.sfx('moan'); } } break;
      case 'fadeOut': e.setVelocity(0, 0); e.fade = Math.max(0, e.st / 0.35); if (e.st <= 0) { e.inv = true; e.harmless = true; e.state = 'gone'; e.st = ph2 ? 0.4 : 0.6; } break;
      case 'gone': e.fade = 0; if (e.st <= 0) { let nx = p.x - (this.ps.face || 1) * 48; if (nx < 26 || nx > this.W - 26) nx = p.x + (this.ps.face || 1) * 48; nx = Phaser.Math.Clamp(nx, 26, this.W - 26); e.body.reset(nx, Phaser.Math.Clamp(p.y - 10, FLY - 70, hy)); this.faceTo(e); e.state = 'fadeIn'; e.st = 0.25; Snd.sfx('whisper'); } break;
      case 'fadeIn': e.setVelocity(0, 0); e.fade = Math.min(1, 1 - e.st / 0.25); if (e.st <= 0) { e.fade = 1; e.inv = false; e.harmless = false; e.state = 'grabW'; e.st = 0.4; this.tele(e, 0.4 / sp); } break;
      case 'grabW': e.setVelocity(0, 0); if (e.st <= 0) { this.faceTo(e); e.state = 'grab'; e.st = 0.3; Snd.sfx('bo_whoosh'); } break;
      case 'grab': e.setVelocity(e.face * 330 * sp, (p.y - e.y) * 3); if (e.st <= 0 || e.x < 24 || e.x > this.W - 24) { e.state = 'rest'; e.st = 0.6; } break;
      case 'screamW': e.setVelocity(0, (hy - e.y) * 3); if (e.st <= 0) { e.state = 'scream'; e.st = 0.9; this.screamRing(e); if (ph2) this.time.delayedCall(380, () => this.b3ok(e) && this.screamRing(e)); } break;
      case 'scream': e.setVelocity(0, 0); if (e.st <= 0) { e.state = 'rest'; e.st = 0.6; } break;
      case 'handsW': e.setVelocity(0, (hy - e.y) * 3); if (e.st <= 0) { const n = ph2 ? 6 : 4, d = Math.sign(dx) || 1, x0 = e.x; for (let i = 0; i < n; i++) this.time.delayedCall(i * 170, () => { if (!this.b3ok(e)) return; const x = x0 + d * (28 + i * 34); if (x < 16 || x > this.W - 16) return; this.warnSpot(x, 420, 0xc8d0ff); this.time.delayedCall(420, () => this.b3ok(e) && this.ghostHand(x)); }); e.state = 'rest'; e.st = 1.0; } break;
      case 'dashW': e.setVelocity(0, (e.dashY - e.y) * 5); if (e.st <= 0) { e.state = 'dash'; e.st = 1.3; Snd.sfx('scream'); e.trailT = 0; } break;
      case 'dash': e.setVelocity(e.dashD * 430 * sp, (e.dashY - e.y) * 5); e.face = e.dashD;
        e.trailT -= dt; if (e.trailT <= 0) { e.trailT = 0.045; const g = this.add.image(e.x, e.y - 4, 'da_ghost').setScale(1.3).setAlpha(0.35).setBlendMode('ADD').setDepth(17).setFlipX(e.dashD < 0); this.tweens.add({ targets: g, alpha: 0, duration: 380, onComplete: () => g.destroy() }); }
        if (e.st <= 0 || (e.dashD > 0 && e.x > this.W - 28) || (e.dashD < 0 && e.x < 28)) { e.setVelocity(0, 0); e.state = 'rest'; e.st = 0.55; } break;
      case 'clonesW': e.setVelocity(0, (hy - e.y) * 3); if (e.st <= 0) { const y = Phaser.Math.Clamp(p.y - 4, FLY - 60, FLY - 22); this.warnLine(y, 600); Snd.sfx('giggle'); this.time.delayedCall(600, () => { if (!this.b3ok(e)) return; Snd.sfx('scream'); [-1, 1].forEach(s => { const g = this.hz(s < 0 ? -20 : this.W + 20, y, 'da_ghost', { vx: -s * 300, scale: 1.3, life: 2600, label: 'un double de la Dame Blanche', flip: s > 0 }); g.setAlpha(0.7).setBlendMode('ADD'); g.body.setSize(14, 40); }); }); e.state = 'rest'; e.st = 1.2; } break;
      case 'rest': e.setVelocity(0, (hy - e.y) * 3); if (e.st <= 0) { e.state = 'drift'; e.st = ph2 ? 0.8 : 1.2; } break;
      default: e.state = 'drift'; e.st = 1; e.fade = 1; e.inv = false; e.harmless = false;
    }
  },
  screamRing(e) {
    Snd.sfx('scream'); this.cameras.main.shake(500, 0.01); this.cameras.main.flash(120, 200, 210, 255);
    const cx = e.x, cy = e.y - 10, g = this.add.graphics().setDepth(30).setBlendMode('ADD'), st = { r: 6 }, src = { x: cx, y: cy, label: 'le cri de la Dame Blanche' };
    this.tweens.add({ targets: st, r: 300, duration: 1000, ease: 'Sine.Out', onUpdate: () => {
      g.clear(); const a = Math.max(0, 1 - st.r / 300); g.lineStyle(10, 0xc8d4ff, 0.35 * a + 0.1).strokeCircle(cx, cy, st.r); g.lineStyle(3, 0xffffff, 0.7 * a + 0.2).strokeCircle(cx, cy, st.r);
      const p = this.player, d = Phaser.Math.Distance.Between(p.x, p.y, cx, cy);
      if (Math.abs(d - st.r) < 9 && this.boss) this.hurtPlayer(src);
    }, onComplete: () => g.destroy() });
  },
  ghostHand(x) {
    Snd.sfx('whoosh');
    const h = this.add.image(x, FLY + 40, 'da_hand').setOrigin(0.5, 1).setDepth(21).setScale(1.3).setAlpha(0.9).setBlendMode('ADD'), src = { x, y: FLY - 20, label: 'les mains des morts' };
    this.fx.explode(5, x, FLY - 4);
    this.tweens.add({ targets: h, y: FLY + 2, duration: 120, ease: 'Back.Out', yoyo: true, hold: 420, onUpdate: () => { const top = h.y - 39; if (top < FLY - 10 && hitTest(new Phaser.Geom.Rectangle(x - 7, top, 14, FLY - top), bodyRect(this.player))) this.hurtPlayer(src); }, onComplete: () => h.destroy() });
  },

  // ===== Étage 8 : la Poupée — gestes saccadés, ciseaux, aiguilles, petites poupées qui explosent, fils de marionnette =====
  ai_poupee(e, dt, c) {
    const { p, dx, adx, ph2, sp } = c;
    if (ph2) this.enrage(e, 'La Poupée se brise… et rit.');
    switch (e.state) {
      case 'intro': if (e.st <= 0) { e.state = 'walk'; e.st = 1.1; Snd.sfx('musicbox'); } break;
      case 'walk': { this.faceTo(e); const go = Math.floor(this.time.now / (ph2 ? 110 : 150)) % 2 === 0; e.setVelocityX(go ? e.face * 95 * sp : 0);
        if (e.st <= 0) { e.setVelocityX(0); const o = ['snip', 'needles', 'dolls', 'snip']; if (ph2) o.push('strings', 'strings'); const a = pick(Math.random, o);
          if (a === 'strings') { e.state = 'climb'; e.st = 1.2; e.strings = true; e.body.setAllowGravity(false); Snd.sfx('creak'); }
          else { e.state = a + 'W'; e.st = { snip: 0.5, needles: 0.45, dolls: 0.6 }[a]; this.tele(e, e.st / sp); } } } break;
      case 'snipW': e.setVelocityX(0); this.faceTo(e); if (e.st <= 0) { e.state = 'snip'; e.st = 0.32; } break;
      case 'snip': e.setVelocityX(e.face * 390 * sp); { const r = new Phaser.Geom.Rectangle(e.x + (e.face > 0 ? 6 : -40), e.y - 14, 34, 26); if (hitTest(r, bodyRect(p))) this.hurtPlayer(e); }
        if (e.st <= 0 || (e.face > 0 && e.x > this.W - 30) || (e.face < 0 && e.x < 30)) { e.setVelocityX(0); e.state = 'rest'; e.st = 0.6; } break;
      case 'needlesW': e.setVelocityX(0); if (e.st <= 0) { const fan = () => { if (!this.b3ok(e)) return; const a0 = Phaser.Math.Angle.Between(e.x, e.y - 20, this.player.x, this.player.y); Snd.sfx('throw'); for (let i = 0; i < 5; i++) { const a = a0 + (i - 2) * 0.2; this.hz(e.x, e.y - 20, 'po_needle', { vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, scale: 1.3, life: 3000, label: 'une aiguille', upd: h => { if (this.solidAt(h.x, h.y)) return false; } }).setRotation(a); } }; fan(); if (ph2) this.time.delayedCall(350, fan); e.state = 'rest'; e.st = 0.8; } break;
      case 'dollsW': e.setVelocityX(0); if (e.st <= 0) { const n = ph2 ? 4 : 3; Snd.sfx('giggle'); for (let i = 0; i < n; i++) this.miniDoll(e.x + (i - (n - 1) / 2) * 16, e.y - 10, (i - (n - 1) / 2) * 60); e.state = 'rest'; e.st = 0.9; } break;
      case 'climb': e.setVelocity(0, -190); if (e.y < 64 || e.st <= 0) { e.setVelocity(0, 0); e.state = 'hang'; e.st = 1.0; } break;
      case 'hang': e.setVelocity(Phaser.Math.Clamp((p.x - e.x) * 3, -150, 150), (64 - e.y) * 4); if (e.st <= 0) { e.setVelocity(0, 0); e.state = 'dropW'; e.st = 0.45; this.warnSpot(e.x, 450); Snd.sfx('musicbox'); } break;
      case 'dropW': e.setVelocity(0, 0); if (e.st <= 0) { e.state = 'drop'; e.st = 2; e.body.setAllowGravity(true); e.setVelocity(0, 600); e.strings = false; Snd.sfx('snip'); } break;
      case 'drop': if (c.onG || e.st <= 0) { e.body.setAllowGravity(true); Snd.sfx('slam'); this.cameras.main.shake(320, 0.016); this.shock(e.x - 18, -1, 180); this.shock(e.x + 18, 1, 180);
        for (let i = 0; i < 6; i++) { const a = -Math.PI + (i + 0.5) * Math.PI / 6; this.hz(e.x, e.y - 20, 'po_needle', { vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, scale: 1.3, life: 2500, label: 'une aiguille', upd: h => { if (this.solidAt(h.x, h.y)) return false; } }).setRotation(a); }
        e.state = 'rest'; e.st = 1.0; } break;
      case 'rest': e.setVelocityX(0); if (e.st <= 0) { e.state = 'walk'; e.st = ph2 ? 0.9 : 1.3; } break;
      default: e.state = 'walk'; e.st = 1; e.strings = false; e.body.setAllowGravity(true);
    }
  },
  miniDoll(x, y, vx) {
    this.hz(x, y, 'po_mini', { grav: true, vx, vy: -160, hurts: false, scale: 1.3, life: 4000, label: 'une petite poupée', upd: h => {
      if (!this.boss) return false;
      const p = this.player;
      if (h.body.blocked.down) h.setVelocityX((Math.sign(p.x - h.x) || 1) * 66);
      h.setFlipX(p.x < h.x); h.setAngle(Math.sin(h.t * 22) * 10);
      if (h.t > 1.5) h.setTintFill(Math.floor(h.t * 12) % 2 ? 0xff3b3b : 0xffffff);
      if (this.slashHit(h)) { this.fx.explode(6, h.x, h.y); Snd.sfx('crack'); return false; }
      if (h.t > 2.3) { this.fx.explode(14, h.x, h.y); Snd.sfx('boom'); this.cameras.main.shake(120, 0.008); if (Phaser.Math.Distance.Between(p.x, p.y, h.x, h.y) < 30) this.hurtPlayer(h); return false; }
    } });
  },

  // ===== Étage 9 : le Héraut sans tête — hallebarde, charge, sa tête vole et crache du feu, vague de flammes =====
  ai_heraut(e, dt, c) {
    const { p, dx, adx, b, ph2, sp } = c;
    if (ph2) this.enrage(e, 'Le Héraut ne sent plus la douleur !');
    switch (e.state) {
      case 'intro': if (e.st <= 0) { e.state = 'walk'; e.st = 1.0; } break;
      case 'walk': this.faceTo(e); e.setVelocityX(e.face * 64 * sp);
        if (adx < 64) { e.setVelocityX(0); e.state = 'sweepW'; e.st = 0.5; this.tele(e, 0.5 / sp); break; }
        if (e.st <= 0) { e.setVelocityX(0); const o = ['thrust', 'thrust']; if (!e.head) o.push('head', 'head'); if (ph2) o.push('fire', 'fire'); const a = pick(Math.random, o); e.state = a + 'W'; e.st = { thrust: 0.45, head: 0.45, fire: 0.6 }[a]; this.tele(e, e.st / sp); } break;
      case 'sweepW': e.setVelocityX(0); if (e.st <= 0) { e.state = 'sweep'; e.st = 0.25; const r = new Phaser.Geom.Rectangle(e.face > 0 ? e.x - 6 : e.x - 86, FLY - 64, 92, 64); if (hitTest(r, bodyRect(p))) this.hurtPlayer(e); this.cameras.main.shake(150, 0.008); if (ph2) this.shock(e.x + e.face * 50, e.face, 200); } break;
      case 'sweep': if (e.st <= 0) { e.state = 'rest'; e.st = 0.55; } break;
      case 'thrustW': e.setVelocityX(0); this.faceTo(e); if (e.st <= 0) { e.state = 'thrust'; e.st = 0.38; } break;
      case 'thrust': e.setVelocityX(e.face * 430 * sp); if (Math.random() < 0.5) this.fx.emitParticleAt(e.x, e.y, 1);
        { const r = new Phaser.Geom.Rectangle(e.x + (e.face > 0 ? 8 : -48), e.y - 14, 40, 18); if (hitTest(r, bodyRect(p))) this.hurtPlayer(e); }
        if (e.st <= 0 || (b.blocked.left && e.face < 0) || (b.blocked.right && e.face > 0)) { e.setVelocityX(0); e.state = 'rest'; e.st = 0.6; } break;
      case 'headW': e.setVelocityX(0); if (e.st <= 0) { e.state = 'headThrow'; e.st = 0.3; this.throwHead(e); } break;
      case 'headThrow': if (e.st <= 0) { e.state = 'walk'; e.st = 1.2; } break;
      case 'fireW': e.setVelocityX(0); if (e.st <= 0) { [-1, 1].forEach(s => { const gap = Phaser.Math.Between(3, 5); for (let k = 1; k <= 7; k++) { if (k === gap) continue; const x = e.x + s * k * 30; if (x < 14 || x > this.W - 14) continue; this.time.delayedCall(k * 140, () => { if (!this.b3ok(e)) return; this.warnSpot(x, 380); this.time.delayedCall(380, () => this.b3ok(e) && this.firePillar(x, 0xff5a2a, 'les flammes du Héraut')); }); } }); Snd.sfx('ge_roar'); e.state = 'rest'; e.st = 1.6; } break;
      case 'rest': e.setVelocityX(0); if (e.st <= 0) { e.state = 'walk'; e.st = ph2 ? 0.8 : 1.2; } break;
      default: e.state = 'walk'; e.st = 1;
    }
  },
  throwHead(e) {
    Snd.sfx('ge_laugh');
    const img = this.own(e, this.add.image(e.x, e.y - 30, 'he_head').setDepth(22).setScale(1.4)), gl = this.own(e, this.add.image(e.x, e.y - 30, 'glow').setTint(0xff6a2a).setAlpha(0.5).setScale(0.8).setBlendMode('ADD').setDepth(21));
    e.headOff = true; e.head = { img, gl, t: 0, shot: 0.9 };
  },
  heraultHead(e, dt) {
    const H = e.head, p = this.player, ph2 = e.hp < e.maxhp * 0.5; H.t += dt;
    if (H.t < 3.4) {
      const tx = Phaser.Math.Clamp(p.x + Math.sin(H.t * 1.7) * 60, 20, this.W - 20), ty = FLY - 92 + Math.sin(H.t * 3) * 8;
      H.img.x += (tx - H.img.x) * Math.min(1, dt * 2.5); H.img.y += (ty - H.img.y) * Math.min(1, dt * 2.5); H.img.setAngle(Math.sin(H.t * 5) * 15);
      H.shot -= dt; if (H.shot <= 0 && e.state !== 'sleep') { H.shot = ph2 ? 0.55 : 0.85; const a = Phaser.Math.Angle.Between(H.img.x, H.img.y, p.x, p.y); Snd.sfx('torch'); this.hz(H.img.x, H.img.y + 4, 'orb', { vx: Math.cos(a) * 155, vy: Math.sin(a) * 155, tint: 0xff8a3a, glow: 0xff5a1a, scale: 1.2, life: 3000, label: 'une flamme du Héraut', upd: h => { if (this.solidAt(h.x, h.y)) { this.fx.explode(4, h.x, h.y); return false; } } }); }
    } else {
      const tx = e.x - e.face * 10, ty = e.y - 14; H.img.x += (tx - H.img.x) * Math.min(1, dt * 6); H.img.y += (ty - H.img.y) * Math.min(1, dt * 6);
      if (Phaser.Math.Distance.Between(H.img.x, H.img.y, tx, ty) < 6 || H.t > 5) { H.img.destroy(); H.gl.destroy(); e.head = null; e.headOff = false; return; }
    }
    H.gl.setPosition(H.img.x, H.img.y);
  }
};

// ---------- Détails des nouveaux gardiens (surnom, lueur, particules) ----------
Object.assign(BOSS_DECO, {
  araignee: { epi: 'Elle tisse depuis des siècles', glow: 0xb03a4a, fx: { tint: [0xe8ecf4, 0xc8d0e0], kind: 'motes' } },
  pendu: { epi: 'On ne l\'a jamais décroché', glow: 0x8a9a7a, fx: { tint: [0x1a1a1a, 0x2a2a2a], kind: 'flies' } },
  glouton: { epi: 'Il a mangé le dernier cuisinier', glow: 0xd07060, fx: { tint: [0x6a8a3a, 0x8aa04a], kind: 'flies' } },
  marmite: { epi: 'Le ragoût a pris vie', glow: 0x7aff6a, fx: { tint: [0xd8d0e0], kind: 'steam' } },
  lecteur: { epi: 'Il a lu ce qu\'il ne fallait pas', glow: 0x8a40d0, fx: { tint: [0x2a1838, 0x1a0e24], kind: 'shadow' } },
  grimoire: { epi: 'Chaque mot est une morsure', glow: 0xc070ff, fx: { tint: [0xc070ff, 0xffd76a], kind: 'runes' } },
  dame: { epi: 'Elle attend encore son promis', glow: 0xc8d4ff, fx: { tint: [0xe8ecf4, 0xa8b8ff], kind: 'motes' } },
  poupee: { epi: 'Elle veut jouer avec toi', glow: 0xff8aa8, fx: { tint: [0xff6a8a, 0xf4ece4], kind: 'petals' } },
  heraut: { epi: 'Il annonce la mort du Roi', glow: 0xff5a2a, fx: { tint: [0xff6a2a, 0xffb347], kind: 'embers' } }
});
