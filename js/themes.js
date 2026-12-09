// Roque Castel — les 5 décors du château (2 étages chacun) : tuiles, murs, décor, PNJ, musique, boss
'use strict';
const THEME_ORDER = ['cachots', 'cuisines', 'biblio', 'apparts', 'trone'];
const THEMES = {
  cachots: {
    gold: { bg: 0xffffff, arch: 0xe8c890, water: [0x7fd6ff, 0xc9f0ff, 0x3ea8d8] },
    name: 'Les Cachots', short: 'Cachots', tile: 'brick', tc: ['#3a3358', '#332d4f', '#51497a', '#16121f'], ta: ['#2e2848', '#28233f', '#433c66', '#120f1a'],
    top: ['#17594b', '#3ee0b0', '#2fbf9a', '#1f8a70'], ledge: ['#5d5486', '#8178b0', '#3a3358'], tip: '#3ee0b0',
    bg: 'brick', bc: ['#191530', '#16122a', '#221d3d', '#0c0a16'], bgTint: 0x8a82b0, arch: 0xffffff, torch: 0xff9a3a, glow: 0x3ee0b0, window: 'window',
    decor: ['vines', 'webs', 'banners', 'bones', 'candles', 'roots', 'cracks', 'claws', 'cages', 'drips'],
    mix: { rat: 0.28, bat: 0.18, skel: 0.2, fou: 0.18, lant: 0.16 }, npc: 'Prisonnier', npcLines: 'prisoner', npcTint: 0xffffff,
    music: { root: 50, scale: 'minor', bpm: 58, flavor: 'bells' }
  },
  cuisines: {
    gold: { bg: 0xffc898, arch: 0xf0b070, water: [0xc0304a, 0xe05a6a, 0x8a1a2a] },
    name: 'Les Cuisines', short: 'Cuisines', tile: 'brick', tc: ['#5a3430', '#4e2c2a', '#7a4a3e', '#1e1012'], ta: ['#46282a', '#3e2224', '#5e3a34', '#180c0e'],
    top: ['#3a2a1a', '#ffb347', '#c87a2a', '#8a4a1a'], ledge: ['#6a4a3a', '#9a6a4a', '#4a2e22'], tip: '#ffb347',
    bg: 'kitchen', bc: ['#2a1a1c', '#24161a', '#3a2426', '#120a0c'], bgTint: 0xb08a80, arch: 0xd8a890, torch: 0xff8a3a, glow: 0xff9a3a, window: 'window2',
    decor: ['pans', 'barrels', 'hams', 'jars', 'sacks', 'oven', 'webs', 'candles', 'claws', 'drips'],
    mix: { rat: 0.3, bat: 0.16, skel: 0.22, fou: 0.18, lant: 0.14 }, npc: 'Marmiton', npcLines: 'cook', npcTint: 0xe8c8b0,
    music: { root: 52, scale: 'dorian', bpm: 66, flavor: 'pluck' }
  },
  biblio: {
    gold: { bg: 0xb8d0ff, arch: 0xa8c0f0, water: [0x6ff7d0, 0xb8fff0, 0x2fbf9a] },
    name: 'La Bibliothèque', short: 'Bibliothèque', tile: 'wood', tc: ['#4a3426', '#3e2c20', '#6a4a34', '#160e0a'], ta: ['#3a281e', '#32221a', '#54402e', '#120a08'],
    top: ['#2a1e14', '#e8d8a8', '#b8a070', '#8a7050'], ledge: ['#6a4e36', '#9a7a52', '#4a3424'], tip: '#e8d8a8',
    bg: 'shelves', bc: ['#1c1420', '#18101a', '#2a1e28', '#0c080c'], bgTint: 0xb0a0b8, arch: 0xc8b8a0, torch: 0xffc870, glow: 0xb8a0ff, window: 'window2',
    decor: ['books', 'candelabra', 'webs', 'portraits', 'globes', 'scrolls', 'cracks', 'claws', 'curtains'],
    mix: { rat: 0.18, bat: 0.24, skel: 0.2, fou: 0.12, lant: 0.26 }, npc: 'Lecteur', npcLines: 'reader', npcTint: 0xc8c0e8,
    music: { root: 48, scale: 'harmonic', bpm: 54, flavor: 'harpsi' }
  },
  apparts: {
    gold: { bg: 0xffc0e0, arch: 0xf0b8d8, water: [0xffe08a, 0xfff3c0, 0xd4a640] },
    name: 'Les Appartements', short: 'Appartements', tile: 'block', tc: ['#4a3a5e', '#433454', '#67527f', '#1a1222'], ta: ['#3e3050', '#382a48', '#5a4872', '#150e1c'],
    top: ['#5a3a1a', '#ffd76a', '#d4a640', '#a07a2a'], ledge: ['#7a5a3a', '#d4a640', '#4a3424'], tip: '#ffd76a',
    bg: 'wallpaper', bc: ['#2a1632', '#24122c', '#3a2246', '#120a16'], bgTint: 0xc0a8c8, arch: 0xe8c890, torch: 0xffb347, glow: 0xd070ff, window: 'window2',
    decor: ['portraits', 'curtains', 'candelabra', 'armors', 'vases', 'webs', 'claws', 'mirrors', 'carpetbits'],
    mix: { rat: 0.16, bat: 0.2, skel: 0.24, fou: 0.2, lant: 0.2 }, npc: 'Servante', npcLines: 'maid', npcTint: 0xd8c8ff,
    music: { root: 53, scale: 'minor', bpm: 62, flavor: 'waltz' }
  },
  trone: {
    gold: { bg: 0xff9a9a, arch: 0xe08080, water: [0xff3b2a, 0xff9a3a, 0xa81a10] },
    name: 'La Salle du trône', short: 'Salle du trône', tile: 'marble', tc: ['#2a2434', '#24202e', '#4a4058', '#0c0a10'], ta: ['#221e2c', '#1e1a26', '#3a3248', '#0a080c'],
    top: ['#5a1a1a', '#ff5a3a', '#c8302a', '#8a1a1a'], ledge: ['#3a3248', '#d4a640', '#221e2c'], tip: '#ffd76a',
    bg: 'marble', bc: ['#1a1420', '#16101c', '#262030', '#08060a'], bgTint: 0xa898b8, arch: 0xd8b0a0, torch: 0xff5a3a, glow: 0xff4a3a, window: 'stained',
    decor: ['statues', 'royalbanners', 'stainedglass', 'candelabra', 'armors', 'claws', 'cracks', 'bones', 'chainsT'],
    mix: { rat: 0.1, bat: 0.2, skel: 0.3, fou: 0.2, lant: 0.2 }, npc: 'Courtisan', npcLines: 'courtier', npcTint: 0xb0a8d0,
    music: { root: 45, scale: 'phryg', bpm: 50, flavor: 'organ' }
  }
};
const themeOf = f => THEMES[THEME_ORDER[Math.min(4, Math.floor((Math.max(1, f) - 1) / 2))]];
const themeIdOf = f => THEME_ORDER[Math.min(4, Math.floor((Math.max(1, f) - 1) / 2))];
// gardien ou grand boss de chaque étage
const FLOOR_BOSS = {
  1: { kind: 'ratroi', skin: null, name: 'Le Rat-Roi' }, 2: { kind: 'geolier', skin: null, name: 'Le Geôlier', mega: true },
  3: { kind: 'bourreau', skin: 'boucher', name: 'Le Boucher' }, 4: { kind: 'cuisinier', skin: null, name: 'Le Cuisinier', mega: true },
  5: { kind: 'ratroi', skin: 'savant', name: 'Le Rat-Savant' }, 6: { kind: 'geolier', skin: 'archives', name: 'Le Gardien des Archives', mega: true },
  7: { kind: 'bourreau', skin: 'duc', name: 'Le Maître d\'Armes' }, 8: { kind: 'geolier', skin: 'garde', name: 'Le Capitaine de la Garde', mega: true },
  9: { kind: 'bourreau', skin: 'champion', name: 'Le Champion Noir' }, 10: { kind: 'roi', skin: null, name: 'Le Roi Noir', mega: true, final: true }
};

// ---------- Graphismes des décors ----------
function makeThemeArt(scene) {
  const tex = (key, w, h, fn) => { if (scene.textures.exists(key)) scene.textures.remove(key); const t = scene.textures.createCanvas(key, w, h), c = t.getContext(); fn(c, w, h); t.refresh(); };
  const block = (c, ox, oy, R, a, b, hi, dk, veins) => {
    c.fillStyle = dk; c.fillRect(ox, oy, 16, 16); c.fillStyle = R() < 0.5 ? a : b; c.fillRect(ox, oy, 15, 15);
    c.fillStyle = hi; c.fillRect(ox, oy, 15, 1); c.fillRect(ox, oy, 1, 15);
    if (veins) { c.fillStyle = veins; let x = ox + 2 + Math.floor(R() * 10), y = oy + 1; for (let i = 0; i < 12; i++) { c.fillRect(x, y, 1, 1); x += R() < 0.5 ? 1 : 0; y++; if (x > ox + 14 || y > oy + 14) break; } }
  };
  const wood = (c, ox, oy, R, a, b, hi, dk) => { c.fillStyle = dk; c.fillRect(ox, oy, 16, 16); for (let i = 0; i < 4; i++) { c.fillStyle = (i + Math.floor(R() * 2)) % 2 ? a : b; c.fillRect(ox + i * 4, oy, 3, 16); c.fillStyle = hi; c.fillRect(ox + i * 4, oy, 1, 16); if (R() < 0.5) { c.fillStyle = dk; c.fillRect(ox + i * 4 + 1, oy + 3 + Math.floor(R() * 9), 1, 2); } } c.fillStyle = dk; c.fillRect(ox, oy + 15, 16, 1); };
  for (const id of THEME_ORDER) {
    const T = THEMES[id], R = seeded(100 + id.length * 7);
    const paint = (c, ox, cols) => { if (T.tile === 'brick') brick(c, ox, 0, R, cols[0], cols[1], cols[2], cols[3]); else if (T.tile === 'wood') wood(c, ox, 0, R, cols[0], cols[1], cols[2], cols[3]); else block(c, ox, 0, R, cols[0], cols[1], cols[2], cols[3], T.tile === 'marble' ? '#5a4e68' : null); };
    tex('tiles_' + id, 80, 16, (c) => {
      paint(c, 0, T.tc); paint(c, 16, T.tc);
      c.fillStyle = T.top[0]; c.fillRect(16, 0, 16, 3); c.fillStyle = T.top[1]; c.fillRect(16, 0, 16, 1);
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? T.top[2] : T.top[3]; c.fillRect(16 + Math.floor(R() * 16), 3, 1, 1 + Math.floor(R() * 3)); }
      c.fillStyle = '#0b0a14'; c.fillRect(32, 0, 16, 6); c.fillStyle = T.ledge[0]; c.fillRect(32, 0, 16, 5); c.fillStyle = T.ledge[1]; c.fillRect(32, 0, 16, 1); c.fillStyle = T.ledge[2]; c.fillRect(32, 4, 16, 1);
      c.fillStyle = '#0b0a14'; c.fillRect(39, 0, 1, 5); c.fillStyle = T.ledge[2]; c.fillRect(34, 6, 3, 3); c.fillRect(43, 6, 3, 3); c.fillStyle = T.tip; c.fillRect(33, 0, 3, 1); c.fillRect(44, 0, 2, 1);
      paint(c, 48, T.ta); paint(c, 64, T.tc); c.fillStyle = 'rgba(5,3,12,0.55)'; c.fillRect(64, 11, 16, 5); c.fillStyle = '#0b0a14'; c.fillRect(64, 15, 16, 1); c.fillStyle = T.top[2]; c.fillRect(69, 15, 1, 1); c.fillRect(75, 15, 1, 1);
      if (id === 'trone') { c.fillStyle = '#d4a640'; c.fillRect(0, 0, 16, 1); c.fillRect(48, 0, 16, 1); }
    });
    tex('bgwall_' + id, 64, 64, (c) => {
      const b = T.bc;
      if (T.bg === 'brick') for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) brick(c, x * 16, y * 16, R, b[0], b[1], b[2], b[3]);
      else if (T.bg === 'kitchen') { for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) brick(c, x * 16, y * 16, R, b[0], b[1], b[2], b[3]); for (let y = 32; y < 64; y += 8) for (let x = 0; x < 64; x += 8) { c.fillStyle = (x + y) % 16 ? '#3a2e30' : '#5a4a48'; c.fillRect(x, y, 8, 8); c.fillStyle = '#1a1214'; c.fillRect(x, y + 7, 8, 1); c.fillRect(x + 7, y, 1, 8); } c.fillStyle = '#1a0e0e'; c.fillRect(0, 31, 64, 2); }
      else if (T.bg === 'shelves') { c.fillStyle = b[3]; c.fillRect(0, 0, 64, 64); for (let sy = 0; sy < 64; sy += 16) { c.fillStyle = '#3a2618'; c.fillRect(0, sy + 13, 64, 3); c.fillStyle = '#5a3e26'; c.fillRect(0, sy + 13, 64, 1); let x = 1; while (x < 62) { const bw = 2 + Math.floor(R() * 3), bh = 7 + Math.floor(R() * 5); c.fillStyle = ['#3a1a2a', '#1a2a3a', '#2a3a1a', '#4a2a1a', '#2a1a3a', '#3a3a2a'][Math.floor(R() * 6)]; c.fillRect(x, sy + 13 - bh, bw, bh); c.fillStyle = 'rgba(232,216,168,0.25)'; c.fillRect(x, sy + 13 - bh + 2, bw, 1); x += bw + (R() < 0.15 ? 3 : 0); } } c.fillStyle = '#2a1a10'; c.fillRect(0, 0, 2, 64); c.fillRect(62, 0, 2, 64); }
      else if (T.bg === 'wallpaper') { c.fillStyle = b[0]; c.fillRect(0, 0, 64, 64); for (let x = 0; x < 64; x += 16) { c.fillStyle = b[1]; c.fillRect(x + 7, 0, 2, 64); } for (let y = 4; y < 64; y += 16) for (let x = 0; x < 64; x += 16) { c.fillStyle = b[2]; c.fillRect(x + 3, y + 2, 1, 4); c.fillRect(x + 2, y + 3, 3, 2); c.fillRect(x + 11, y + 10, 1, 4); c.fillRect(x + 10, y + 11, 3, 2); c.fillStyle = 'rgba(212,166,64,0.18)'; c.fillRect(x + 3, y + 3, 1, 1); } c.fillStyle = '#1a0e1e'; c.fillRect(0, 50, 64, 14); c.fillStyle = '#d4a640'; c.globalAlpha = 0.5; c.fillRect(0, 50, 64, 1); c.globalAlpha = 1; for (let x = 0; x < 64; x += 16) { c.fillStyle = '#24142a'; c.fillRect(x + 2, 53, 12, 9); } }
      else { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = b[3]; c.fillRect(x * 32, y * 32, 32, 32); c.fillStyle = (x + y) % 2 ? b[0] : b[1]; c.fillRect(x * 32, y * 32, 31, 31); c.fillStyle = b[2]; c.fillRect(x * 32, y * 32, 31, 1); c.fillStyle = 'rgba(90,78,104,0.6)'; let vx = x * 32 + 4 + Math.floor(R() * 20), vy = y * 32; for (let i = 0; i < 30; i++) { c.fillRect(vx, vy, 1, 1); vx += R() < 0.5 ? 1 : -1; vy++; } } c.fillStyle = 'rgba(212,166,64,0.35)'; c.fillRect(0, 31, 64, 1); }
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(Math.floor(R() * 60), Math.floor(R() * 60), 2 + Math.floor(R() * 4), 1 + Math.floor(R() * 6)); }
    });
  }
  // ---------- éléments de décor ----------
  const K = '#0b0a14';
  let P;
  P = new Pix(12, 12); [[2, 0, 4, 11], [5, 0, 7, 11], [8, 1, 10, 11]].forEach(([a, b, c2, d]) => { P.l(a, b, c2, d, '#08060e'); P.l(a + 1, b, c2 + 1, d, 'rgba(160,150,200,0.35)'); }); P.tex(scene, 'claws');
  P = new Pix(6, 22); P.r(2, 0, 2, 8, '#2a3a48'); P.r(2, 8, 1, 6, '#2a3a48'); P.p(2, 18, '#3a5a6a').p(2, 19, '#5a8a9a'); P.tex(scene, 'drip');
  P = new Pix(16, 30); P.l(8, 0, 8, 6, '#6d7396'); P.e(8, 9, 6, 3, '#4d5277'); for (let x = 2; x <= 14; x += 3) P.l(x, 9, x, 26, '#6d7396'); P.r(2, 26, 13, 2, '#4d5277'); P.r(2, 9, 13, 1, '#9aa2c4'); P.p(7, 22, '#d8cfb8').p(8, 21, '#d8cfb8').p(9, 23, '#d8cfb8'); P.outline().tex(scene, 'cage');
  // fenêtre gothique (lune) et vitrail
  P = new Pix(22, 40); for (let y = 0; y < 40; y++) for (let x = 0; x < 22; x++) { const dx = x - 11, dy = y - 11; if (y >= 11 ? Math.abs(dx) <= 10 : dx * dx + dy * dy <= 110) P.p(x, y, '#3a3a6a'); }
  for (let y = 0; y < 40; y++) for (let x = 0; x < 22; x++) { const dx = x - 11, dy = y - 11; if (y >= 11 ? Math.abs(dx) <= 8 : dx * dx + dy * dy <= 72) P.p(x, y, y < 18 ? '#5a70b0' : '#3a4e8a'); }
  P.l(11, 3, 11, 38, '#1a1830'); P.l(3, 20, 19, 20, '#1a1830'); P.l(3, 30, 19, 30, '#1a1830'); P.e(15, 9, 2, 2, '#e9f0ff'); P.r(0, 38, 22, 2, '#4e4766'); P.outline().tex(scene, 'window2');
  P = new Pix(26, 48); const sg = ['#c8302a', '#2a5ac8', '#d4a640', '#3ea870', '#8a3ac8'];
  for (let y = 0; y < 48; y++) for (let x = 0; x < 26; x++) { const dx = x - 13, dy = y - 13; if (y >= 13 ? Math.abs(dx) <= 12 : dx * dx + dy * dy <= 156) P.p(x, y, '#2a2434'); }
  for (let y = 0; y < 48; y++) for (let x = 0; x < 26; x++) { const dx = x - 13, dy = y - 13; if (y >= 13 ? Math.abs(dx) <= 10 : dx * dx + dy * dy <= 100) P.p(x, y, sg[(Math.floor(x / 4) + Math.floor(y / 5)) % 5]); }
  for (let y = 4; y < 46; y += 5) P.l(3, y, 23, y, '#120e18'); for (let x = 5; x < 24; x += 4) P.l(x, 2, x, 46, '#120e18'); P.e(13, 13, 4, 4, '#ffe9a8'); P.e(13, 13, 2, 2, '#ff5a3a'); P.r(0, 46, 26, 2, '#3a3248'); P.outline().tex(scene, 'stained');
  // cuisines
  P = new Pix(40, 22); P.l(0, 2, 39, 2, '#4a3424'); [[5, 9, 5], [15, 13, 6], [27, 10, 5], [35, 12, 4]].forEach(([x, y, r]) => { P.l(x, 2, x, y - r, '#6d7396'); P.e(x, y, r, r * 0.7, '#b8682a'); P.e(x - 1, y - 1, r * 0.5, r * 0.3, '#e8a050'); P.l(x + r, y, x + r + 4, y - 1, '#4a3424'); }); P.outline().tex(scene, 'pans');
  P = new Pix(14, 18); P.e(7, 9, 6.5, 8.5, '#6a4628'); P.r(1, 3, 13, 1, '#4d5277'); P.r(1, 14, 13, 1, '#4d5277'); for (let x = 3; x < 13; x += 3) P.l(x, 1, x, 17, '#4a2e1a'); P.l(2, 2, 2, 15, '#8a5a3a'); P.outline().tex(scene, 'barrel');
  P = new Pix(10, 22); P.l(5, 0, 5, 5, '#d9a066'); P.e(5, 13, 4.5, 7, '#8a3a3a'); P.e(4, 11, 2.5, 4, '#b85a4a'); P.r(4, 19, 3, 3, '#e8e0c8'); P.outline().tex(scene, 'ham');
  P = new Pix(44, 16); P.r(0, 13, 44, 3, '#4a3424'); P.r(0, 13, 44, 1, '#6a4a34'); [[3, '#5a8a6a'], [11, '#8a6a3a'], [19, '#6a3a5a'], [27, '#5a6a8a'], [36, '#8a8a4a']].forEach(([x, col], i) => { const h = 7 + (i % 3) * 2; P.r(x, 13 - h, 6, h, col); P.r(x + 1, 13 - h - 2, 4, 2, '#6a4a34'); P.p(x + 1, 13 - h + 1, '#e8e0ff'); }); P.outline().tex(scene, 'jars');
  P = new Pix(16, 14); P.e(8, 8, 7, 6, '#a8946a'); P.r(5, 1, 6, 3, '#a8946a'); P.l(5, 3, 11, 3, '#6a5a3a'); P.p(4, 6, '#c8b48a'); P.outline().tex(scene, 'sack');
  P = new Pix(48, 46); P.r(2, 10, 44, 36, '#5a3430'); for (let y = 12; y < 46; y += 5) for (let x = 2 + (y % 10 ? 0 : 4); x < 46; x += 8) P.r(x, y, 7, 4, y % 10 ? '#6a3e36' : '#4e2c2a'); P.t(0, 10, 48, 10, 24, 0, '#4e2c2a');
  for (let y = 22; y < 44; y++) for (let x = 12; x < 36; x++) { const dx = x - 24, dy = y - 30; if (y >= 30 ? Math.abs(dx) <= 12 : dx * dx + dy * dy <= 144) P.p(x, y, y > 36 ? '#ff7a2a' : '#1a0a08'); }
  for (let x = 14; x < 34; x += 3) P.t(x, 44, x + 3, 44, x + 1.5, 37 - (x % 5), '#ffb347'); P.outline().tex(scene, 'oven');
  // bibliothèque
  P = new Pix(18, 10); let bx = 0; ['#5a1a2a', '#1a3a5a', '#3a5a1a', '#6a4a1a'].forEach((col, i) => { const h = 3; P.r(1 + i, 10 - (i + 1) * h + (i ? 1 : 0), 16 - i * 2, h - 1, col); P.r(1 + i, 10 - (i + 1) * h + (i ? 1 : 0), 16 - i * 2, 1, '#e8d8a8'); }); P.outline().tex(scene, 'books');
  P = new Pix(14, 34); P.r(6, 8, 2, 24, '#b8862b'); P.r(3, 31, 8, 3, '#b8862b'); P.l(1, 8, 12, 8, '#b8862b'); P.l(1, 5, 1, 8, '#b8862b'); P.l(12, 5, 12, 8, '#b8862b'); P.r(0, 2, 3, 4, '#e8e0c8'); P.r(11, 2, 3, 4, '#e8e0c8'); P.r(5, 1, 4, 6, '#e8e0c8'); P.p(6, 9, '#ffd76a'); P.outline().tex(scene, 'candelabra');
  P = new Pix(20, 26); P.r(0, 0, 20, 26, '#b8862b'); P.r(1, 1, 18, 24, '#7a5a1a'); P.r(3, 3, 14, 20, '#1e1828'); P.e(10, 11, 4, 5, '#3a3448'); P.r(5, 16, 10, 7, '#2a2438'); P.p(8, 10, '#ff3b3b').p(12, 10, '#ff3b3b'); P.r(0, 0, 20, 1, '#ffd76a'); P.outline().tex(scene, 'portrait');
  P = new Pix(16, 22); P.r(7, 14, 2, 6, '#4a3424'); P.r(4, 20, 8, 2, '#4a3424'); P.e(8, 8, 7, 7, '#2a5a8a'); P.e(6, 6, 3, 2, '#3a8a5a'); P.e(10, 10, 2, 2, '#3a8a5a'); P.p(5, 4, '#a8d8ff'); P.l(1, 8, 15, 8, '#b8862b'); P.outline().tex(scene, 'globe');
  P = new Pix(14, 8); P.r(1, 2, 12, 5, '#e8d8a8'); P.e(1, 4, 1.5, 2.5, '#c8b888'); P.e(13, 4, 1.5, 2.5, '#c8b888'); P.l(3, 4, 10, 4, '#8a7a5a'); P.r(6, 5, 2, 2, '#7a1a2a'); P.outline().tex(scene, 'scroll');
  P = new Pix(18, 70); for (let x = 0; x < 18; x++) { const fold = Math.sin(x * 0.9) > 0; for (let y = 4; y < 70 - Math.abs(Math.sin(x * 0.5)) * 6; y++) P.p(x, y, fold ? '#6a1a2a' : '#4a1020'); } P.r(0, 0, 18, 4, '#b8862b'); P.r(0, 0, 18, 1, '#ffd76a'); P.outline().tex(scene, 'curtain');
  // appartements
  P = new Pix(16, 36); P.e(8, 5, 4, 4.5, '#8a94b8'); P.r(6, 5, 5, 1, '#1a1830'); P.r(3, 10, 10, 12, '#6a7498'); P.r(3, 10, 2, 12, '#aab4d8'); P.l(1, 10, 1, 22, '#6a7498'); P.l(14, 10, 14, 22, '#5a6488'); P.r(5, 22, 3, 12, '#5a6488'); P.r(9, 22, 3, 12, '#5a6488'); P.r(2, 34, 12, 2, '#3a3248'); P.l(15, 2, 15, 34, '#8a6a3a'); P.t(13, 2, 17, 2, 15, -3, '#c8cfe6'); P.outline().tex(scene, 'armor');
  P = new Pix(12, 18); P.e(6, 11, 5, 6, '#2a4a7a'); P.r(4, 2, 4, 4, '#2a4a7a'); P.r(3, 1, 6, 1, '#d4a640'); P.l(2, 11, 10, 11, '#d4a640'); P.p(4, 9, '#8ab8ff'); P.l(5, 0, 4, -3, '#3a6a3a'); P.outline().tex(scene, 'vase');
  P = new Pix(20, 32); P.e(10, 16, 9, 15, '#d4a640'); P.e(10, 16, 7, 13, '#3a4a6a'); P.l(6, 8, 9, 14, '#8ab0d8'); P.l(7, 10, 8, 12, '#c8e0ff'); P.outline().tex(scene, 'mirror');
  // salle du trône
  P = new Pix(20, 52); P.r(2, 44, 16, 8, '#3a3248'); P.r(2, 44, 16, 1, '#5a4e68'); P.e(10, 8, 4, 5, '#4a4058'); P.r(6, 13, 8, 20, '#4a4058'); P.r(6, 13, 2, 20, '#6a5e78'); P.l(4, 14, 2, 26, '#4a4058'); P.l(16, 14, 18, 26, '#3a3248'); P.r(7, 33, 6, 11, '#3a3248'); P.p(8, 7, '#ff3b3b').p(12, 7, '#ff3b3b'); P.t(5, 4, 15, 4, 10, -2, '#5a4e68'); P.outline().tex(scene, 'statue');
  P = new Pix(18, 64); P.r(1, 0, 16, 56, '#7a1020'); P.t(1, 56, 17, 56, 9, 63, '#7a1020'); P.r(1, 0, 16, 2, '#d4a640'); P.r(1, 0, 1, 56, '#a8283a'); P.t(5, 20, 13, 20, 9, 12, '#d4a640'); P.r(5, 20, 8, 3, '#d4a640'); P.p(7, 21, '#ff3b3b').p(9, 21, '#6ff7d0').p(11, 21, '#ff3b3b'); P.outline().tex(scene, 'rbanner');
  // PNJ des autres décors : simple variante colorée du prisonnier
}

// ---------- décor propre au thème (appelé par buildRoom) ----------
function themeDecor(info, T, R, g, w, t) {
  const D = info.decor, floorAt = x => g[FL - 1][x] === -1 && g[FL][x] !== -1, rx = (a, b) => ri(R, a, b);
  const pickSet = shuffle(R, T.decor.slice()).slice(0, t === 'boss' ? 2 : rx(2, 4));
  for (const k of pickSet) {
    if (k === 'claws') for (let i = 0, n = rx(1, 3); i < n; i++) D.push({ k: 'img', key: 'claws', x: rx(2, w - 3) * TS, y: rx(3, 10) * TS, d: 2, a: 0.9, flip: R() < 0.5 });
    if (k === 'drips') for (let i = 0, n = rx(2, 4); i < n; i++) D.push({ k: 'drip', x: rx(2, w - 3) * TS + 4, y: TS });
    if (k === 'cages') for (let i = 0, n = rx(1, 2); i < n; i++) D.push({ k: 'swing', key: 'cage', x: rx(3, w - 4) * TS, y: TS, len: rx(10, 40) });
    if (k === 'pans') D.push({ k: 'img', key: 'pans', x: rx(3, w - 6) * TS, y: rx(3, 4) * TS, d: 3, oy: 0 });
    if (k === 'barrels') for (let i = 0, n = rx(1, 3); i < n; i++) { const x = rx(2, w - 3); if (floorAt(x)) D.push({ k: 'img', key: R() < 0.7 ? 'barrel' : 'sack', x: x * TS + 8, y: FLY, d: 11, oy: 1 }); }
    if (k === 'sacks') for (let i = 0, n = rx(1, 2); i < n; i++) { const x = rx(2, w - 3); if (floorAt(x)) D.push({ k: 'img', key: 'sack', x: x * TS + 8, y: FLY, d: 11, oy: 1 }); }
    if (k === 'hams') for (let i = 0, n = rx(2, 4); i < n; i++) D.push({ k: 'swing', key: 'ham', x: rx(2, w - 3) * TS + 8, y: TS, len: rx(4, 24) });
    if (k === 'jars') D.push({ k: 'img', key: 'jars', x: rx(3, w - 6) * TS, y: rx(4, 6) * TS, d: 3, oy: 1 });
    if (k === 'oven') D.push({ k: 'oven', x: rx(4, w - 5) * TS, y: FLY });
    if (k === 'books') for (let i = 0, n = rx(2, 3); i < n; i++) { const x = rx(2, w - 3); if (floorAt(x)) D.push({ k: 'img', key: 'books', x: x * TS + 8, y: FLY, d: 11, oy: 1 }); }
    if (k === 'candelabra') for (let i = 0, n = rx(1, 2); i < n; i++) { const x = rx(2, w - 3); if (floorAt(x)) D.push({ k: 'candelabra', x: x * TS + 8, y: FLY }); }
    if (k === 'portraits') for (let i = 0, n = rx(1, 3); i < n; i++) D.push({ k: 'img', key: 'portrait', x: rx(3, w - 4) * TS, y: rx(3, 5) * TS, d: 2 });
    if (k === 'globes') { const x = rx(2, w - 3); if (floorAt(x)) D.push({ k: 'img', key: 'globe', x: x * TS + 8, y: FLY, d: 11, oy: 1 }); }
    if (k === 'scrolls') for (let i = 0, n = rx(2, 4); i < n; i++) { const x = rx(2, w - 3); if (floorAt(x)) D.push({ k: 'img', key: 'scroll', x: x * TS + 8, y: FLY, d: 11, oy: 1 }); }
    if (k === 'curtains') for (const x of [rx(2, 6), rx(w - 7, w - 3)]) D.push({ k: 'img', key: 'curtain', x: x * TS, y: TS, d: 3, oy: 0 });
    if (k === 'armors') for (let i = 0, n = rx(1, 2); i < n; i++) { const x = rx(2, w - 3); if (floorAt(x)) D.push({ k: 'img', key: 'armor', x: x * TS + 8, y: FLY, d: 4, oy: 1 }); }
    if (k === 'vases') for (let i = 0, n = rx(1, 2); i < n; i++) { const x = rx(2, w - 3); if (floorAt(x)) D.push({ k: 'img', key: 'vase', x: x * TS + 8, y: FLY, d: 11, oy: 1 }); }
    if (k === 'mirrors') D.push({ k: 'img', key: 'mirror', x: rx(3, w - 4) * TS, y: rx(4, 6) * TS, d: 2 });
    if (k === 'carpetbits') info.carpet = true;
    if (k === 'statues') for (const x of [rx(3, 7), rx(w - 8, w - 4)]) D.push({ k: 'img', key: 'statue', x: x * TS, y: FLY, d: 2, oy: 1, tint: 0x9088a8 });
    if (k === 'royalbanners') for (let i = 0, n = rx(2, 3); i < n; i++) D.push({ k: 'banner2', x: rx(3, w - 4) * TS + 8, y: TS });
    if (k === 'stainedglass') D.push({ k: 'stained', x: rx(4, w - 5) * TS, y: rx(2, 3) * TS });
    if (k === 'chainsT') for (let i = 0; i < 3; i++) D.push({ k: 'chain', x: rx(2, w - 3) * TS + 6, y: TS, len: rx(30, 80) });
  }
}

// ---------- Bestiaire de chaque décor ----------
// Chaque créature garde le comportement d'une créature des Cachots, mais change d'apparence et de nom.
const THEME_SKINS = {
  cuisines: { rat: ['gob', 'un gobelin marmiton'], bat: ['fly', 'une mouche des cuisines'], skel: ['cook', 'un commis squelette'], fou: ['butch', 'un boucher fou'], lant: ['pot', 'une marmite hantée'] },
  biblio: { bat: ['book', 'un grimoire volant'], skel: ['scholar', 'un squelette érudit'], fou: ['mad', 'un copiste fou'], lant: ['reader', 'un spectre lecteur'] },
  apparts: { rat: ['cat', 'un chat noir'], skel: ['armor', 'une armure animée'], fou: ['butler', 'un valet fou'], lant: ['lady', 'une dame fantôme'] },
  trone: { skel: ['guard', 'un garde noir'], fou: ['knightS', 'un chevalier spectral'], lant: ['wisp', 'un feu follet'], rat: ['cat', 'un chat noir'] }
};
function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
// repeint une image par luminosité sur une rampe de couleurs (garde le contour et les yeux)
function rampTex(scene, src, dst, ramp, keepRed = true, extra) {
  if (!scene.textures.exists(src)) return;
  const img = scene.textures.get(src).getSourceImage(), w = img.width, h = img.height;
  if (scene.textures.exists(dst)) scene.textures.remove(dst);
  const t = scene.textures.createCanvas(dst, w, h), c = t.getContext(); c.drawImage(img, 0, 0);
  const d = c.getImageData(0, 0, w, h), a = d.data, R = ramp.map(hexRGB);
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] < 10) continue; const r = a[i], g = a[i + 1], b = a[i + 2];
    if (r + g + b < 60) continue;
    if (keepRed && r > 200 && g < 110 && b < 110) continue;
    if (keepRed && g > 200 && r < 160) continue;
    const L = (0.3 * r + 0.55 * g + 0.15 * b) / 255, k = Math.min(R.length - 1, Math.floor(L * R.length * 1.15));
    a[i] = R[k][0]; a[i + 1] = R[k][1]; a[i + 2] = R[k][2];
  }
  c.putImageData(d, 0, 0);
  if (extra) { const P = new Pix(w, h); extra(P, w, h); P.outline(); P.draw(c); }
  t.refresh();
}
function makeSkinArt(scene) {
  const K = '#0b0a14', tex = (P, key) => P.tex(scene, key);
  const frames = { rat: ['rat1', 'rat2'], bat: ['bat1', 'bat2', 'bat3', 'batHang'], skel: ['skel1', 'skel2', 'skel3', 'skelAtk'], fou: ['fou1', 'fou2', 'fouAtk'], lant: ['lant1', 'lant2'] };
  // --- gobelin marmiton (rat) ---
  [0, 1].forEach(f => {
    const P = new Pix(22, 14), g = '#5a8a3a', gD = '#3a5a2a', gH = '#8aba5a', cl = '#e8e0d0';
    const lg = f ? [[8, 10, 7, 13], [13, 10, 14, 13]] : [[8, 10, 10, 13], [13, 10, 11, 13]];
    lg.forEach(([a, b, c2, d]) => P.l(a, b, c2, d, gD));
    P.r(7, 5, 8, 6, cl); P.r(7, 9, 8, 1, '#c8b8a8'); P.e(13, 4, 4, 3, g); P.t(9, 3, 4, 0, 8, 5, g); P.t(16, 3, 21, 1, 16, 5, g);
    P.p(14, 4, '#ff3b3b').p(16, 4, '#ff3b3b'); P.l(14, 6, 17, 6, gD); P.p(16, 6, cl);
    P.r(11, 0, 4, 2, cl); P.r(10, 1, 6, 1, cl);
    P.l(15, 7, 19, 6 + f, gD); P.l(19, 4 + f, 21, 3 + f, '#c8cfe6'); P.p(20, 4 + f, '#9aa2c4');
    tex(moonRim(P).outline(), 'gob:rat' + (f + 1));
  });
  // --- mouche géante (chauve-souris) ---
  frames.bat.forEach(k => rampTex(scene, k, 'fly:' + k, ['#1a2a1a', '#2a4a2a', '#4a6a3a', '#7a9a5a', '#a8c88a'], true, (P) => { P.e(10, 5, 1.2, 1.2, '#ff3b3b'); P.e(14, 5, 1.2, 1.2, '#ff3b3b'); }));
  // --- commis squelette (toque) / squelette érudit (lunettes, robe) / armure / garde noir ---
  frames.skel.forEach(k => {
    rampTex(scene, k, 'cook:' + k, ['#3a3030', '#8a7a70', '#c8b8a8', '#e8e0d0', '#ffffff'], true, (P) => { P.r(9, 0, 7, 3, '#f2f5ff'); P.e(12, 0, 4, 1.5, '#f2f5ff'); P.r(9, 3, 7, 1, '#c8cde0'); });
    rampTex(scene, k, 'scholar:' + k, ['#1a1a3a', '#2a3a6a', '#4a5a9a', '#c8c0a0', '#e8e0c8'], true, (P) => { P.r(8, 2, 9, 1, '#1a1a2a'); P.r(10, 0, 5, 2, '#1a1a2a'); P.p(16, 3, '#d4a640'); });
    rampTex(scene, k, 'armor:' + k, ['#2a2e44', '#4a5270', '#6a7498', '#9aa4c8', '#d0d8f0'], true, (P) => { P.r(10, 1, 5, 6, '#6a7498'); P.r(10, 1, 5, 1, '#c8d0e8'); P.r(11, 4, 4, 1, '#120c0c'); P.p(12, 4, '#ff5a3a'); P.l(12, 0, 14, -1, '#c8302a'); P.p(11, 0, '#c8302a'); });
    rampTex(scene, k, 'guard:' + k, ['#0e0c14', '#1e1a2a', '#2e2840', '#4a4058', '#d4a640'], true, (P) => { P.r(10, 1, 5, 6, '#1e1a2a'); P.r(10, 1, 5, 1, '#d4a640'); P.r(11, 4, 4, 1, '#ff3b3b'); P.t(10, 1, 15, 1, 12.5, -2, '#d4a640'); });
  });
  // --- boucher fou / copiste fou / valet fou / chevalier spectral ---
  frames.fou.forEach(k => {
    rampTex(scene, k, 'butch:' + k, ['#3a1a1a', '#7a3a3a', '#c8a898', '#e8d8c8', '#f8f0e8'], true, (P) => { P.r(8, 9, 6, 1, '#8a1a2a'); P.p(10, 11, '#8a1a2a').p(12, 12, '#8a1a2a'); });
    rampTex(scene, k, 'mad:' + k, ['#1a1428', '#3a2a5a', '#6a5a8a', '#c8b8a0', '#e8dcc0'], true, (P) => { P.l(6, 6, 4, 2, '#e8e0c8'); P.p(4, 1, '#3a2a5a'); });
    rampTex(scene, k, 'butler:' + k, ['#0e0c14', '#1e1a26', '#3a3446', '#d8d0c8', '#f2f5ff'], true, (P) => { P.r(10, 8, 2, 4, '#f2f5ff'); P.p(10, 8, '#8a1a2a').p(11, 8, '#8a1a2a'); });
    rampTex(scene, k, 'knightS:' + k, ['#0a2a2a', '#1a5a5a', '#3a9a8a', '#6ff7d0', '#d0fff0'], false);
  });
  // --- marmite hantée / spectre lecteur / dame fantôme / feu follet ---
  [0, 1].forEach(f => {
    let P = new Pix(20, 24); const ir = '#2a2e44', irH = '#5a6280';
    P.e(10, 13, 8, 6, ir); P.r(2, 8, 17, 2, irH); P.r(1, 8, 2, 3, ir); P.r(17, 8, 2, 3, ir);
    P.e(10, 8, 7, 1.5, f ? '#9aff7a' : '#6ad84a'); for (let i = 0; i < 4; i++) P.p(5 + i * 3, 6 - ((i + f) % 2), '#9aff7a');
    P.p(7, 13, '#ff3b3b').p(13, 13, '#ff3b3b'); P.l(8, 16, 12, 16, '#0b0a14');
    P.t(6, 19, 14, 19, 10, 23, f ? '#ffb347' : '#ff7a2a'); P.p(10, 21, '#ffe9a8');
    tex(moonRim(P).outline(), 'pot:lant' + (f + 1));
    P = new Pix(20, 24); const fl = f ? '#ffb347' : '#ff7a2a';
    P.e(10, 14, 6, 7, '#ff5a2a'); P.e(10, 15, 4, 5, fl); P.e(10, 16, 2, 3, '#ffe9a8'); P.t(5, 12, 15, 12, 10 + (f ? 2 : -2), 1, '#ff5a2a'); P.t(7, 12, 13, 12, 10 + (f ? -1 : 1), 4, fl);
    P.p(8, 14, K).p(12, 14, K);
    tex(P.outline('#3a0a0a'), 'wisp:lant' + (f + 1));
  });
  frames.lant.forEach(k => {
    rampTex(scene, k, 'reader:' + k, ['#140e1e', '#2a1e3a', '#4a3a5a', '#e8d8a8', '#ffffff'], true, (P) => { P.r(14, 13, 5, 4, '#7a1a2a'); P.r(15, 13, 3, 4, '#e8d8a8'); P.l(16, 13, 16, 16, '#8a7a5a'); });
    rampTex(scene, k, 'lady:' + k, ['#3a4a6a', '#6a7aa0', '#a0b0d0', '#d8e0f0', '#ffffff'], true);
  });
  // --- chat noir (rat) ---
  [0, 1].forEach(f => {
    const P = new Pix(22, 13), c = '#1a1626', cH = '#3a3450';
    P.e(10, 7, 6, 3, c); P.e(16, 5, 3, 3, c); P.t(14, 3, 15, 0, 16, 3, c); P.t(17, 3, 18, 0, 19, 3, c);
    const lg = f ? [[6, 9, 5, 12], [8, 9, 9, 12], [13, 9, 12, 12], [15, 9, 16, 12]] : [[6, 9, 7, 12], [8, 9, 7, 12], [13, 9, 14, 12], [15, 9, 14, 12]];
    lg.forEach(([a, b, c2, d]) => P.l(a, b, c2, d, c));
    P.l(4, 6, 1, 2 + f, c); P.l(1, 2 + f, 2, 0 + f, c);
    P.p(16, 5, '#ffd76a').p(18, 5, '#ffd76a'); P.l(7, 5, 13, 5, cH);
    tex(moonRim(P).outline(), 'cat:rat' + (f + 1));
  });
  // --- grimoire volant (chauve-souris) ---
  const book = (key, open) => {
    const P = new Pix(24, 16), cv = '#5a1a2a', cvH = '#8a2a3a', pg = '#e8d8a8';
    if (open === 'hang') { P.r(8, 2, 8, 12, cv); P.r(8, 2, 1, 12, cvH); P.r(15, 3, 1, 10, pg); P.r(10, 6, 4, 3, '#d4a640'); P.p(11, 7, '#ff3b3b'); }
    else { const up = open; P.t(12, 9, 1, 9 - up, 3, 14 - up, cv); P.t(12, 9, 23, 9 - up, 21, 14 - up, cv); P.t(12, 9, 3, 8 - up, 5, 13 - up, pg); P.t(12, 9, 21, 8 - up, 19, 13 - up, pg); P.l(12, 7, 12, 13, '#3a0a1a'); P.p(10, 10, '#ff3b3b').p(14, 10, '#ff3b3b'); for (let i = 0; i < 3; i++) P.l(6 + i, 10 - up + i, 9 + i, 10 - up + i, '#8a7a5a'); }
    tex(moonRim(P).outline(), key);
  };
  book('book:bat1', 5); book('book:bat3', 1); book('book:bat2', -3); book('book:batHang', 'hang');
}
