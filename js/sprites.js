// Roque Castel — pixel art généré par code (aucune image externe)
'use strict';
const PAL = {
  k: '#0b0a14', s: '#dfe4f5', g: '#9aa2c4', d: '#4d5277', r: '#e8553a', R: '#ff3b3b',
  e: '#6ff7d0', E: '#2fbf9a', w: '#f2f5ff', b: '#7a4a2a', B: '#4a2c1a', o: '#ffb347',
  y: '#ffd76a', Y: '#b8862b', f: '#e2c3a0', F: '#a8846a', u: '#3d3060', U: '#221a38',
  p: '#c98fa8', n: '#6e6386', N: '#463e5a', h: '#d8cfb8', H: '#8f8670', c: '#7fd6ff', m: '#2a2440'
};

const SPR = {
  // Petit chevalier 12x16 : haut du corps + jambes
  kTop: [
    '.....rr.....',
    '....rrr.....',
    '...kkkkkk...',
    '..ksssssgk..',
    '..ksgggggk..',
    '..kgkeekgk..',
    '..kdgggddk..',
    '...kkkkkkw..',
    '..kdssgdkw..',
    '.kdssggdkw..',
    '.kdsgggdkk..',
    '.kkdgddkk...',
    '..kkdddkk...'
  ],
  kLegs: {
    idle: ['..kd..kd....', '..kd..kd....', '.kkk.kkk....'],
    run1: ['..kd...kd...', '.kd.....kd..', 'kk.......kk.'],
    run2: ['...kdkd.....', '...kd.kd....', '..kk..kk....'],
    run3: ['..kd..kd....', '...kd.kd....', '..kk.kk.....'],
    jump: ['..kdkd......', '..kk.kd.....', '......kk....'],
    fall: ['.kd....kd...', '.kd....kd...', '.k......k...']
  },
  kRoll: [
    '....kkkk....',
    '..kkssggkk..',
    '.ksssgggddk.',
    '.ksggrrggdk.',
    'kssgrrrrgddk',
    'ksggrreegddk',
    'kdggrrrrgddk',
    'kdggggggdddk',
    '.kddggggddk.',
    '.kdddddddk..',
    '..kkddddkk..',
    '....kkkk....'
  ],
  rat1: [
    '..........kk....',
    '...kkkkkkknnk...',
    '..knnnnnnnnnRk..',
    '.knnnnnnnnnnnpk.',
    'pknNnnnnnnnnkk..',
    'p.kNNNNNNNNk....',
    '...kk..kk.......'
  ],
  rat2: [
    '..........kk....',
    '...kkkkkkknnk...',
    '..knnnnnnnnnRk..',
    '.knnnnnnnnnnnpk.',
    'pknNnnnnnnnnkk..',
    '.pkNNNNNNNNk....',
    '....kk..kk......'
  ],
  bat1: [
    'k............k',
    'kk..........kk',
    'kuk..k..k..kuk',
    '.kuuk.kk.kuuk.',
    '..kuuuuuuuuk..',
    '....kuRRuk....',
    '.....kuuk.....',
    '......kk......'
  ],
  bat2: [
    '......kk......',
    '.....kuuk.....',
    '....kuRRuk....',
    '..kkuuuuuukk..',
    '.kuuk.uu.kuuk.',
    'kuk...kk...kuk',
    'kk..........kk',
    'k............k'
  ],
  skel1: [
    '....kkkkk.....',
    '...khhhhhk....',
    '...khRhRhk....',
    '...khhhhhk....',
    '....khkhk.....',
    '....kkkkk.....',
    '...kHhhhHk....',
    '..khkhhhkhk...',
    '..khkHhHkhkk..',
    '..k.khhhk.kyk.',
    '....kHhHk..kyk',
    '....kkkkk...kk',
    '....kh.hk.....',
    '....kh..hk....',
    '...kh....hk...',
    '..kkk....kkk..'
  ],
  skel2: [
    '....kkkkk.....',
    '...khhhhhk....',
    '...khRhRhk....',
    '...khhhhhk....',
    '....khkhk.....',
    '....kkkkk.....',
    '...kHhhhHk....',
    '..khkhhhkhk...',
    '..khkHhHkhkk..',
    '..k.khhhk.kyk.',
    '....kHhHk..kyk',
    '....kkkkk...kk',
    '....kh.hk.....',
    '....kh.hk.....',
    '....kh.hk.....',
    '...kkk.kkk....'
  ],
  skelAtk: [
    '....kkkkk.....',
    '...khhhhhk....',
    '...khRhRhk....',
    '...khhhhhk....',
    '....khkhk.....',
    '....kkkkk.....',
    '...kHhhhHkkkk.',
    '..khkhhhkhhhkyk',
    '..khkHhHk.kkyyk',
    '..k.khhhk...kyk',
    '....kHhHk....k.',
    '....kkkkk.....',
    '....kh.hk.....',
    '...kh...hk....',
    '..kh.....hk...',
    '.kkk.....kkk..'
  ],
  prisoner: [
    '.....kkkk.....',
    '....kFffFk....',
    '..g.kfkfkk.g..',
    '..g.kffffk.g..',
    '..gk.kffk.kg..',
    '..gfkuuuukfg..',
    '...kfuuuufk...',
    '....kuUUuk....',
    '....kuuuuk....',
    '...kuuUUuuk...',
    '..kffkkkkffk..',
    '..kkk....kkk..'
  ],
  merchant: [
    '......kkkk......',
    '.....kBbbBk.....',
    '....kBbbbbBk....',
    '....kbkffkbk....',
    '....kbfkfkbk....',
    '....kbfffffbk...',
    '....kBkyykBk....',
    '...kBbbbbbbBk...',
    '..kBbbbybbbbBk..',
    '..kbbbbybbbbbk..',
    '..kbbbbbbbbbbk..',
    '..kfkbbbbbbkfk..',
    '...kbbbbbbbbk...',
    '...kBbbbbbbBk...',
    '...kkkkkkkkkk...'
  ],
  chest: [
    '..kkkkkkkkkkkk..',
    '.kbbbbbbbbbbbbk.',
    '.kybbbbbbbbbbyk.',
    '.kyyyyyyyyyyyyk.',
    '.kBBBBBkkBBBBBk.',
    '.kbbbbkyykbbbbk.',
    '.kbbbbbkkbbbbbk.',
    '.kybbbbbbbbbbyk.',
    '.kbbbbbbbbbbbbk.',
    '.kkkkkkkkkkkkkk.'
  ],
  chestOpen: [
    '.kkkkkkkkkkkkkk.',
    '.kbbbbbbbbbbbbk.',
    '.kyyyyyyyyyyyyk.',
    '.kkkkkkkkkkkkkk.',
    '.kooyooyooooyok.',
    '.kBBBBBBBBBBBBk.',
    '.kbbbbbbbbbbbbk.',
    '.kybbbbbbbbbbyk.',
    '.kbbbbbbbbbbbbk.',
    '.kkkkkkkkkkkkkk.'
  ],
  coin: ['.kkkk.', 'kyyyYk', 'kywyYk', 'kyyyYk', 'kYYYYk', '.kkkk.'],
  potion: ['..kkk..', '..kbk..', '..kgk..', '..kgk..', '.kRRRk.', 'kRwRRRk', 'kRwRRRk', 'kRRRRRk', '.kkkkk.'],
  heart: ['.kk...kk.', 'kRRk.kRRk', 'kRwRkRRRk', 'kRRRRRRRk', '.kRRRRRk.', '..kRRRk..', '...kRk...', '....k....'],
  heartE: ['.kk...kk.', 'kddk.kddk', 'kdmdkdddk', 'kdddddddk', '.kdddddk.', '..kdddk..', '...kdk...', '....k....'],
  gem: ['...kkkk...', '..keeeEk..', '.keweeEEk.', 'keweeeeEEk', 'keeeeeeEEk', '.kEeeeEEk.', '..kEEEEk..', '...kkkk...'],
  key: ['.kkk....', 'kyYyk...', 'kY.Ykkkk', 'kyYyyyyk', '.kkkkyky', '.....k.k'],
  crown: ['k.k.k.k', 'kykykyk', 'kyyyyyk', 'kyRyRyk', 'kkkkkkk'],
  bourreau: [
    '.......kkkk.........',
    '......kUUUUk........',
    '.....kUUUUUUk.......',
    '.....kURURUUk.......',
    '.....kUUUUUUk.......',
    '....kUUUUUUUUk..kkk.',
    '...kfUUUUUUUUfkkggk.',
    '..kffkUUUUUUkffkgggk',
    '..kfk.kbbbbk.kfkkgk.',
    '..kfk.kbbbbk..kfkB..',
    '..kk..kBBBBk...kkB..',
    '......kbbbbk.....B..',
    '......kb..bk.....B..',
    '......kb..bk.....B..',
    '.....kkk..kkk....B..'
  ],
  geolier: [
    '.........kkkkkk.........',
    '........kddddddk........',
    '.......kdggggggdk.......',
    '.......kdgRgggRgdk......',
    '.......kdggkkkggdk......',
    '........kdgggggdk.......',
    '.....kkkkkddddkkkkk.....',
    '....kddgggddddgggddk....',
    '...kdgggggddddgggggdk...',
    '..kdggkgggddddgggkggdk..',
    '..kdgk.kgggddgggk.kgdk..',
    '..kdgk.kdgggggggk.kgdk..',
    '..kffk.kddddddddk.kffk..',
    '..kffk.kbbbbybbbk.kffk..',
    '...kk..kddddddddk..kyk..',
    '.......kdddkdddk...kyyk.',
    '.......kddk.kddk..kykyk.',
    '.......kddk.kddk..kyyyk.',
    '......kkddk.kddkk..kkk..',
    '......kdddk.kdddk.......',
    '......kkkkk.kkkkk.......'
  ]
};

function drawRows(ctx, rows, ox, oy, s) {
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const col = PAL[r[x]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(ox + x * s, oy + y * s, s, s);
    }
  });
}
function texFromRows(scene, key, rows, s = 1) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const t = scene.textures.createCanvas(key, w * s, h * s);
  drawRows(t.getContext(), rows, 0, 0, s);
  t.refresh();
}
function canvasTex(scene, key, w, h, fn) {
  const t = scene.textures.createCanvas(key, w, h);
  fn(t.getContext(), w, h);
  t.refresh();
}
function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function brick(ctx, ox, oy, R, base, alt, hi, mortar) {
  ctx.fillStyle = mortar; ctx.fillRect(ox, oy, 16, 16);
  for (let row = 0; row < 2; row++) {
    const off = row ? -4 : 0;
    for (let bx = off; bx < 16; bx += 8) {
      const x0 = Math.max(0, bx), x1 = Math.min(16, bx + 7);
      if (x1 <= x0) continue;
      ctx.fillStyle = R() < 0.5 ? base : alt;
      ctx.fillRect(ox + x0, oy + row * 8, x1 - x0, 7);
      ctx.fillStyle = hi; ctx.fillRect(ox + x0, oy + row * 8, x1 - x0, 1);
      if (R() < 0.5) { ctx.fillStyle = mortar; ctx.fillRect(ox + x0 + Math.floor(R() * (x1 - x0)), oy + row * 8 + 2 + Math.floor(R() * 4), 1, 1); }
    }
  }
}

// Chevalier animé : 12x17, jambes en bas, le corps monte et descend
const KLEGS = {
  idle: ['..kd..kd....', '..kd..kd....', '.kkk.kkk....'],
  r0: ['..kd...kd...', '.kd.....kd..', 'kk.......kk.'],
  r1: ['..kd..kd....', '.kd...kd....', 'kk...kk.....'],
  r2: ['...kdkd.....', '...kd.kd....', '..kk..kk....'],
  r3: ['...kd.kd....', '..kd...kd...', '.kk.....kk..'],
  r4: ['...kd.kd....', '...kd..kd...', '..kk...kk...'],
  r5: ['....kdkd....', '....kdkd....', '...kkkk.....'],
  jump: ['..kdkd......', '..kk.kd.....', '......kk....'],
  fall: ['.kd....kd...', '.kd....kd...', '.k......k...'],
  land: ['.kd....kd...', 'kd......kd..', 'kk......kk..']
};
const PLUME = { a: ['.....rr.....', '....rrr.....'], b: ['....rr......', '...rrr......'], c: ['...rr.......', '..rrr.......'] };
function knightTop(plume, sword) {
  const t = SPR.kTop.slice(); t[0] = PLUME[plume][0]; t[1] = PLUME[plume][1];
  if (sword === 'up') { t[7] = '...kkkkkk.w.'; t[8] = '..kdssgdk.w.'; t[9] = '.kdssggdkkw.'; t[10] = '.kdsgggdkk..'; }
  if (sword === 'fwd') { t[7] = '...kkkkkk...'; t[8] = '..kdssgdkkww'; t[9] = '.kdssggdkkww'; t[10] = '.kdsgggdk...'; }
  return t;
}
function knightFrame(scene, key, plume, legs, bob, sword) {
  const t = scene.textures.createCanvas(key, 12, 17), c = t.getContext();
  drawRows(c, KLEGS[legs], 0, 14, 1);
  drawRows(c, knightTop(plume, sword), 0, 1 + bob, 1);
  t.refresh();
}
function makeKnight(scene) {
  knightFrame(scene, 'k_idle', 'a', 'idle', 0);
  knightFrame(scene, 'k_idle2', 'b', 'idle', 1);
  const bobs = [0, 1, 0, 0, 1, 0], plumes = ['b', 'c', 'b', 'b', 'c', 'b'], swords = [null, 'up', 'up', null, null, null];
  for (let i = 0; i < 6; i++) knightFrame(scene, 'k_r' + i, plumes[i], 'r' + i, bobs[i], swords[i]);
  knightFrame(scene, 'k_jump', 'c', 'jump', 0, 'up');
  knightFrame(scene, 'k_fall', 'a', 'fall', 0);
  knightFrame(scene, 'k_land', 'b', 'land', 2);
  knightFrame(scene, 'k_atk', 'c', 'r0', 1, 'fwd');
}

function makeAllTextures(scene) {
  // Chevalier
  makeKnight(scene);
  texFromRows(scene, 'k_roll', SPR.kRoll);
  ['rat1', 'rat2', 'bat1', 'bat2', 'skel1', 'skel2', 'skelAtk', 'prisoner', 'merchant', 'chest', 'chestOpen', 'coin', 'potion', 'heart', 'heartE', 'gem', 'key', 'crown', 'bourreau', 'geolier']
    .forEach(k => texFromRows(scene, k, SPR[k]));

  // Tuiles : 0 brique, 1 brique moussue, 2 corniche, 3 brique variante
  canvasTex(scene, 'tiles', 64, 16, (c) => {
    const R = seeded(7);
    brick(c, 0, 0, R, '#3a3358', '#332d4f', '#51497a', '#16121f');
    brick(c, 16, 0, R, '#3a3358', '#332d4f', '#51497a', '#16121f');
    c.fillStyle = '#17594b'; c.fillRect(16, 0, 16, 3);
    c.fillStyle = '#3ee0b0'; c.fillRect(16, 0, 16, 1);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#2fbf9a' : '#1f8a70'; const x = 16 + Math.floor(R() * 16); c.fillRect(x, 3, 1, 1 + Math.floor(R() * 3)); }
    // corniche (plateforme traversable)
    c.fillStyle = '#16121f'; c.fillRect(32, 0, 16, 6);
    c.fillStyle = '#5d5486'; c.fillRect(32, 0, 16, 5);
    c.fillStyle = '#8178b0'; c.fillRect(32, 0, 16, 1);
    c.fillStyle = '#3a3358'; c.fillRect(32, 4, 16, 1);
    c.fillStyle = '#16121f'; c.fillRect(39, 0, 1, 5);
    c.fillStyle = '#2a2440'; c.fillRect(34, 6, 3, 3); c.fillRect(43, 6, 3, 3);
    c.fillStyle = '#3ee0b0'; c.fillRect(33, 0, 3, 1); c.fillRect(44, 0, 2, 1);
    brick(c, 48, 0, R, '#2e2848', '#28233f', '#433c66', '#120f1a');
  });
  // Mur fissuré (cassable)
  canvasTex(scene, 'crack', 16, 16, (c) => {
    const R = seeded(11);
    brick(c, 0, 0, R, '#463d63', '#3f3759', '#5d5487', '#16121f');
    c.fillStyle = '#0b0a14';
    [[7, 1], [7, 2], [6, 3], [6, 4], [7, 5], [8, 6], [8, 7], [9, 8], [8, 9], [7, 10], [7, 11], [6, 12], [5, 13], [5, 14], [9, 9], [10, 10], [11, 11], [3, 5], [4, 5], [5, 4]].forEach(([x, y]) => c.fillRect(x, y, 1, 1));
    c.fillStyle = '#6ff7d0'; c.fillRect(8, 8, 1, 1); c.fillRect(6, 12, 1, 1); c.fillRect(7, 4, 1, 1);
  });
  // Mur du fond
  canvasTex(scene, 'bgwall', 64, 64, (c) => {
    const R = seeded(3);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) brick(c, x * 16, y * 16, R, '#191530', '#16122a', '#221d3d', '#0c0a16');
    for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(47,191,154,0.10)'; c.fillRect(Math.floor(R() * 60), Math.floor(R() * 60), 2 + Math.floor(R() * 4), 1 + Math.floor(R() * 6)); }
  });
  // Fenêtre à barreaux (lune verte)
  canvasTex(scene, 'window', 20, 30, (c) => {
    c.fillStyle = '#0b0a14'; c.fillRect(0, 4, 20, 26); c.fillRect(3, 1, 14, 4); c.fillRect(6, 0, 8, 2);
    const g = c.createLinearGradient(0, 0, 0, 30); g.addColorStop(0, '#5ef0c8'); g.addColorStop(1, '#1d5e66');
    c.fillStyle = g; c.fillRect(2, 5, 16, 23); c.fillRect(4, 3, 12, 3); c.fillRect(7, 2, 6, 2);
    c.fillStyle = '#0b0a14'; for (let x = 5; x < 18; x += 4) c.fillRect(x, 2, 2, 27); c.fillRect(2, 14, 16, 2);
  });
  canvasTex(scene, 'chain', 4, 48, (c) => {
    for (let y = 0; y < 48; y += 6) { c.fillStyle = '#0b0a14'; c.fillRect(0, y, 4, 5); c.fillStyle = '#6d7396'; c.fillRect(1, y + 1, 2, 3); c.fillStyle = '#0b0a14'; c.fillRect(1, y + 2, 2, 1); }
  });
  canvasTex(scene, 'skull', 8, 6, (c) => drawRows(c, ['.kkkkk..', 'khhhhhk.', 'khkhkhk.', 'khhhhhkk', '.khkhkHk', '..kkkkk.'], 0, 0, 1));
  canvasTex(scene, 'torch', 6, 10, (c) => drawRows(c, ['......', '......', '......', '.kbbk.', '.kBBk.', '..kk..', '..kk..', '..kk..', '..kk..', '..kk..'], 0, 0, 1));
  canvasTex(scene, 'flame', 6, 6, (c) => drawRows(c, ['..y...', '.yo...', '.oyo..', 'oyyo..', 'oyyyo.', '.ooo..'], 0, 0, 1));
  canvasTex(scene, 'gflame', 6, 6, (c) => drawRows(c, ['..e...', '.eE...', '.EeE..', 'EwwE..', 'EeeeE.', '.EEE..'], 0, 0, 1));
  canvasTex(scene, 'brazier', 16, 10, (c) => drawRows(c, ['kkkkkkkkkkkkkkkk', 'kddgggggggggggdk', '.kdddddddddddk..', '..kkkkkkkkkkk...', '.....kddk.......', '.....kddk.......', '....kkddkk......', '...kddddddk.....', '...kkkkkkkk.....', '................'], 0, 0, 1));
  // Escalier vers l'étage suivant
  canvasTex(scene, 'stairs', 32, 24, (c) => {
    c.fillStyle = '#0b0a14'; c.fillRect(0, 0, 32, 24);
    const g = c.createLinearGradient(0, 0, 0, 24); g.addColorStop(0, '#6ff7d0'); g.addColorStop(1, '#13302c');
    c.fillStyle = g; c.fillRect(3, 2, 26, 22);
    c.fillStyle = '#2a2440'; for (let i = 0; i < 5; i++) c.fillRect(3 + i * 3, 20 - i * 4, 26 - i * 6, 4);
    c.fillStyle = '#51497a'; for (let i = 0; i < 5; i++) c.fillRect(3 + i * 3, 20 - i * 4, 26 - i * 6, 1);
  });
  // Arc d'épée
  canvasTex(scene, 'slash', 28, 26, (c) => {
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(111,247,208,0.55)'; c.lineWidth = 5; c.beginPath(); c.arc(4, 13, 18, -1.2, 1.2); c.stroke();
    c.strokeStyle = '#f2f5ff'; c.lineWidth = 2; c.beginPath(); c.arc(4, 13, 19, -1.1, 1.1); c.stroke();
  });
  canvasTex(scene, 'spectral', 16, 8, (c) => {
    c.fillStyle = 'rgba(127,214,255,0.4)'; c.fillRect(0, 2, 16, 4);
    c.fillStyle = '#c9f0ff'; c.fillRect(2, 3, 13, 2); c.fillStyle = '#ffffff'; c.fillRect(12, 3, 4, 2);
  });
  canvasTex(scene, 'shock', 12, 12, (c) => drawRows(c, ['....oo......', '...oyyo.....', '..oyyyyo....', '..oywyyo....', '.oyywwyyo...', '.oywwwwyo...', 'oyywwwwyyo..', 'oyyyyyyyyo..', 'ooooooooooo.'], 0, 3, 1));
  canvasTex(scene, 'rock', 10, 12, (c) => drawRows(c, ['...kk.....', '..kddk....', '.kdggdk...', '.kgggdk...', 'kdgggddk..', 'kdggdddk..', 'kddddddk..', '.kddddk...', '..kddk....', '...kk.....'], 0, 0, 1));
  canvasTex(scene, 'px', 2, 2, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 2, 2); });
  canvasTex(scene, 'glow', 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  });
  canvasTex(scene, 'vignette', 480, 270, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 90, w / 2, h / 2, 300);
    g.addColorStop(0, 'rgba(5,3,12,0)'); g.addColorStop(1, 'rgba(5,3,12,0.85)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  canvasTex(scene, 'vignetteW', 480, 270, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 110, w / 2, h / 2, 290);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.9)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  makeSceneries(scene);
  makeExtras(scene);
  makeArt2(scene); makeSkinArt(scene); makeBossSkins(scene);
}

function sky(c, w, h, stops) {
  const g = c.createLinearGradient(0, 0, 0, h);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}
function stars(c, w, h, R, n) {
  for (let i = 0; i < n; i++) { c.fillStyle = R() < 0.2 ? '#d8fff0' : 'rgba(220,210,255,0.7)'; c.fillRect(Math.floor(R() * w), Math.floor(R() * h), 1, 1); }
}
function moon(c, x, y, r) {
  const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 4);
  g.addColorStop(0, 'rgba(111,247,208,0.35)'); g.addColorStop(1, 'rgba(111,247,208,0)');
  c.fillStyle = g; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  c.fillStyle = '#e6fff6'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = '#bfeee0'; c.fillRect(x - 3, y - 2, 3, 3); c.fillRect(x + 2, y + 3, 2, 2);
}
function clouds(c, w, R, y0, y1, col, n) {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = y0 + R() * (y1 - y0), rw = 20 + R() * 50, rh = 4 + R() * 8;
    c.beginPath(); c.ellipse(x, y, rw, rh, 0, 0, 7); c.fill();
  }
}
function castleSilhouette(c, x0, base, scale, R, body, win) {
  const S = scale;
  c.fillStyle = body;
  const towers = [[0, 60, 10], [14, 85, 12], [30, 110, 14], [48, 140, 16], [68, 100, 13], [84, 75, 11], [98, 55, 9]];
  towers.forEach(([tx, th, tw]) => {
    const x = x0 + tx * S, wpx = tw * S, top = base - th * S;
    c.fillRect(x, top, wpx, th * S);
    c.beginPath(); c.moveTo(x - 2 * S, top); c.lineTo(x + wpx / 2, top - tw * 1.6 * S); c.lineTo(x + wpx + 2 * S, top); c.fill();
  });
  c.fillRect(x0 - 6 * S, base - 40 * S, 120 * S, 40 * S);
  for (let i = 0; i < 26; i++) {
    const t = towers[Math.floor(R() * towers.length)];
    const x = x0 + (t[0] + 2 + R() * (t[2] - 5)) * S, y = base - (10 + R() * (t[1] - 20)) * S;
    if (R() < 0.7) { c.fillStyle = win; c.fillRect(Math.floor(x), Math.floor(y), Math.max(1, S), Math.max(2, 2 * S)); }
    c.fillStyle = body;
  }
}

function makeSceneries(scene) {
  // Écran d'accueil : le château au loin, la nuit, au bout d'un chemin vert
  canvasTex(scene, 'titlebg', 480, 270, (c, w, h) => {
    const R = seeded(42);
    sky(c, w, h, [[0, '#0a0620'], [0.45, '#25124d'], [0.75, '#3d2370'], [1, '#160d2e']]);
    stars(c, w, 160, R, 160);
    moon(c, 390, 52, 16);
    clouds(c, w, R, 30, 110, 'rgba(62,36,110,0.55)', 14);
    c.fillStyle = '#1a1036';
    c.beginPath(); c.moveTo(0, 190); for (let x = 0; x <= w; x += 20) c.lineTo(x, 170 + Math.sin(x * 0.03) * 12 + R() * 6); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    castleSilhouette(c, 186, 182, 1, R, '#100a22', '#ffb347');
    // chemin lumineux
    c.fillStyle = '#0d0a1c'; c.fillRect(0, 182, w, h - 182);
    for (let y = 182; y < h; y++) {
      const t = (y - 182) / (h - 182);
      const cx = 240 + Math.sin(t * 3.2 + 0.5) * 40 * t;
      const half = 4 + t * 70;
      c.fillStyle = '#211a3a'; c.fillRect(cx - half, y, half * 2, 1);
      c.fillStyle = 'rgba(62,224,176,' + (0.35 + t * 0.5) + ')';
      c.fillRect(cx - half, y, Math.max(1, t * 3), 1); c.fillRect(cx + half - Math.max(1, t * 3), y, Math.max(1, t * 3), 1);
      if (R() < 0.25) { c.fillStyle = 'rgba(111,247,208,0.35)'; c.fillRect(cx - half + R() * half * 2, y, 2, 1); }
    }
    // arbres morts
    c.strokeStyle = '#07040f'; c.lineWidth = 3;
    [[40, 270, 120], [95, 270, 80], [420, 270, 110], [460, 270, 140]].forEach(([x, y, hh]) => {
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y - hh); c.stroke();
      c.lineWidth = 2;
      for (let i = 0; i < 5; i++) { const yy = y - hh * (0.4 + i * 0.12); const d = (i % 2 ? 1 : -1) * (14 + R() * 18); c.beginPath(); c.moveTo(x + 3, yy); c.lineTo(x + 3 + d, yy - 10 - R() * 12); c.stroke(); }
      c.lineWidth = 3;
    });
    c.fillStyle = 'rgba(111,247,208,0.07)'; c.fillRect(0, 176, w, 10);
  });
  canvasTex(scene, 'clouds', 480, 90, (c, w) => { const R = seeded(9); clouds(c, w, R, 10, 80, 'rgba(80,50,140,0.35)', 18); });

  // Entrée du château et échoppe du marchand
  canvasTex(scene, 'hubbg', 480, 270, (c, w, h) => {
    const R = seeded(77);
    sky(c, w, h, [[0, '#0a0620'], [0.5, '#2a1552'], [0.85, '#3b2470'], [1, '#1a1033']]);
    stars(c, w, 150, R, 120);
    moon(c, 150, 46, 13);
    clouds(c, w, R, 30, 120, 'rgba(62,36,110,0.5)', 10);
    c.fillStyle = '#170f30'; c.beginPath(); c.moveTo(0, 210); for (let x = 0; x <= w; x += 16) c.lineTo(x, 190 + Math.sin(x * 0.05) * 8); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    // façade du château
    const fx = 300;
    for (let y = 0; y < 240; y += 8) for (let x = fx; x < w; x += 16) {
      const off = (y / 8) % 2 ? 8 : 0;
      c.fillStyle = '#16121f'; c.fillRect(x - off, y, 16, 8);
      c.fillStyle = R() < 0.5 ? '#2e2848' : '#29233f'; c.fillRect(x - off + 1, y + 1, 14, 6);
    }
    c.fillStyle = '#100b1e'; c.fillRect(fx - 6, 0, 8, 240);
    for (let x = fx; x < w; x += 20) { c.fillStyle = '#100b1e'; c.fillRect(x, 0, 12, 10); }
    // fenêtres chaudes
    [[322, 40], [352, 70], [452, 36], [330, 120], [460, 110]].forEach(([x, y]) => {
      const g = c.createRadialGradient(x + 4, y + 7, 1, x + 4, y + 7, 20); g.addColorStop(0, 'rgba(255,179,71,0.35)'); g.addColorStop(1, 'rgba(255,179,71,0)');
      c.fillStyle = g; c.fillRect(x - 16, y - 13, 40, 40);
      c.fillStyle = '#0b0a14'; c.fillRect(x - 1, y - 1, 10, 16);
      c.fillStyle = '#ffb347'; c.fillRect(x, y + 2, 8, 13); c.fillRect(x + 2, y, 4, 2);
      c.fillStyle = '#c4682a'; c.fillRect(x + 3, y, 2, 15); c.fillRect(x, y + 7, 8, 1);
    });
    // grande porte
    const dx = 400, dy = 150;
    c.fillStyle = '#0b0a14'; c.fillRect(dx - 4, dy, 72, 90); c.beginPath(); c.arc(dx + 32, dy, 36, Math.PI, 0); c.fill();
    const dg = c.createLinearGradient(0, dy - 30, 0, 240); dg.addColorStop(0, '#ffcf7a'); dg.addColorStop(1, '#b8501f');
    c.fillStyle = dg; c.fillRect(dx, dy, 64, 90); c.beginPath(); c.arc(dx + 32, dy, 32, Math.PI, 0); c.fill();
    c.fillStyle = '#4a2c1a'; c.fillRect(dx, dy - 10, 18, 100); c.fillRect(dx + 46, dy - 10, 18, 100);
    c.fillStyle = '#2a180e'; for (let y = dy - 6; y < 240; y += 12) { c.fillRect(dx, y, 18, 2); c.fillRect(dx + 46, y, 18, 2); }
    // sol / chemin
    c.fillStyle = '#120e20'; c.fillRect(0, 240, w, 30);
    for (let x = 0; x < w; x += 12) { c.fillStyle = R() < 0.5 ? '#251f3d' : '#2b2447'; c.fillRect(x + 1, 241, 10, 6); c.fillStyle = 'rgba(62,224,176,0.7)'; if (R() < 0.6) c.fillRect(x, 240, 12, 1); }
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(111,247,208,0.25)'; c.fillRect(R() * w, 248 + R() * 20, 2, 1); }
    // échoppe
    c.fillStyle = '#2a180e'; c.fillRect(22, 150, 5, 90); c.fillRect(140, 150, 5, 90);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#1f5a4a' : '#5a2e7a'; c.beginPath(); c.moveTo(14 + i * 17, 144); c.lineTo(31 + i * 17, 144); c.lineTo(31 + i * 17, 162); c.lineTo(22.5 + i * 17, 168); c.lineTo(14 + i * 17, 162); c.fill(); }
    c.fillStyle = '#0b0a14'; c.fillRect(12, 140, 140, 4);
    c.fillStyle = '#5b3b2a'; c.fillRect(20, 205, 128, 35);
    c.fillStyle = '#8a5a3a'; c.fillRect(18, 202, 132, 5);
    c.fillStyle = '#3a2418'; for (let x = 24; x < 146; x += 14) c.fillRect(x, 210, 2, 30);
    c.fillStyle = '#2a180e'; c.fillRect(132, 168, 1, 10);
  });
}

// ---------- Ajouts v0.5 : ennemis, pièges, décor ----------
SPR.fou1 = ['....kkkk....', '...kFFFFk...', '..kFfkfkFk..', '..kfRffRfk..', '...kfkkfk...', '..kkfffkk...', '.kfkuuuukfk.', 'kf.kuUUuk.fk', '...kuuuuk...', '...kUuuUk...', '...ku..uk...', '..kfk..kfk..', '..kk....kk..'];
SPR.fou2 = ['....kkkk....', '...kFFFFk...', '..kFfkfkFk..', '..kfRffRfk..', '...kfkkfk...', '..kkfffkk...', '.kfkuuuukfk.', 'kf.kuUUuk.fk', '...kuuuuk...', '...kUuuUk...', '...kuk.uk...', '...kfk.kfk..', '...kk...kk..'];
SPR.fouAtk = ['............', '....kkkk....', '...kFFFFk...', '..kFfkfkFkk.', '..kfRffRfkfk', '...kfkkfkkfk', '.kkkfffkk.k.', 'kfkuuuuukk..', '...kuUUuk...', '...kuuuuk...', '..ku...uk...', '.kfk....kfk.', '.kk......kk.'];
SPR.lant1 = ['....kkkk....', '...kddddk...', '..kdeeeedk..', '.kdeEwwEedk.', '.kdewkkwedk.', '.kdeeeeeedk.', '.kdeEkkEedk.', '..kdeeeedk..', '...kddddk...', '....kddk....', '...k.kk.k...', '..k......k..'];
SPR.lant2 = ['....kkkk....', '...kddddk...', '..kdeeeedk..', '.kdeEwwEedk.', '.kdewkkwedk.', '.kdeeeeeedk.', '.kdeEkkEedk.', '..kdeeeedk..', '...kddddk...', '....kddk....', '....kkkk....', '...k....k...'];
SPR.orb = ['.kEEk.', 'kEeeEk', 'Eewe eE'.replace(' ', 'e'), 'EeeeeE', 'kEeeEk', '.kEEk.'];
SPR.pot = ['...kkkk...', '..kBbbBk..', '...kbbk...', '..kbbbbk..', '.kbybbybk.', 'kbbbbbbbbk', 'kbBbbbbBbk', 'kbbbbbbbbk', '.kbBBBBbk.', '..kkkkkk..'];
function makeExtras(scene) {
  canvasTex(scene, 'rope', 48, 6, (c) => { for (let x = 0; x < 42; x++) { c.fillStyle = x % 4 < 2 ? '#d9a066' : '#8a5a3a'; c.fillRect(x, 2 + (x % 6 < 3 ? 0 : 1), 1, 2); } c.strokeStyle = '#d9a066'; c.lineWidth = 1.5; c.beginPath(); c.arc(44, 3, 2.5, 0, 7); c.stroke(); });
  ['fou1', 'fou2', 'fouAtk', 'lant1', 'lant2', 'orb', 'pot'].forEach(k => texFromRows(scene, k, SPR[k]));
  canvasTex(scene, 'spikes', 16, 8, (c) => {
    for (let i = 0; i < 4; i++) { const x = i * 4; c.fillStyle = '#0b0a14'; c.beginPath(); c.moveTo(x, 8); c.lineTo(x + 2, 0); c.lineTo(x + 4, 8); c.fill(); c.fillStyle = '#c9cfe6'; c.fillRect(x + 2, 2, 1, 5); c.fillStyle = '#8a91b4'; c.fillRect(x + 1, 5, 1, 3); }
    c.fillStyle = '#ff5a6e'; c.fillRect(2, 1, 1, 1); c.fillRect(10, 1, 1, 1);
  });
  canvasTex(scene, 'bars', 16, 64, (c) => {
    c.fillStyle = '#0b0a14'; c.fillRect(0, 0, 16, 64);
    c.clearRect(0, 4, 16, 60);
    for (let x = 1; x < 16; x += 5) { c.fillStyle = '#0b0a14'; c.fillRect(x - 1, 0, 4, 64); c.fillStyle = '#6d7396'; c.fillRect(x, 0, 2, 62); c.fillStyle = '#9aa2c4'; c.fillRect(x, 0, 1, 62); c.fillStyle = '#c9cfe6'; c.fillRect(x, 58, 2, 6); }
    c.fillStyle = '#4d5277'; c.fillRect(0, 20, 16, 3); c.fillRect(0, 42, 16, 3);
  });
  // grandes arches du fond
  canvasTex(scene, 'arch', 96, 200, (c) => {
    const R = seeded(5);
    c.fillStyle = '#100c20'; c.fillRect(0, 0, 14, 200); c.fillRect(82, 0, 14, 200);
    c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(48, -10, 96, 60); c.lineTo(96, 0); c.lineTo(0, 0); c.fill();
    c.fillStyle = '#1c1636'; c.fillRect(2, 0, 3, 200); c.fillRect(84, 0, 3, 200);
    c.strokeStyle = 'rgba(62,224,176,0.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(13.5, 200); c.lineTo(13.5, 60); c.quadraticCurveTo(48, 6, 82.5, 60); c.stroke();
    for (let y = 8; y < 200; y += 10) { c.fillStyle = '#0a0816'; c.fillRect(0, y, 14, 1); c.fillRect(82, y, 14, 1); }
    for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(47,191,154,0.18)'; const x = R() < 0.5 ? 2 + R() * 10 : 84 + R() * 10; c.fillRect(x, 60 + R() * 140, 1, 2 + R() * 8); }
  });
  canvasTex(scene, 'fog', 256, 80, (c) => {
    const R = seeded(13);
    for (let i = 0; i < 30; i++) { const x = R() * 256, y = 32 + R() * 16, rw = 14 + R() * 14; for (const dx of [-256, 0, 256]) { const g = c.createRadialGradient(x + dx, y, 0, x + dx, y, rw); g.addColorStop(0, 'rgba(120,90,200,0.16)'); g.addColorStop(1, 'rgba(120,90,200,0)'); c.fillStyle = g; c.fillRect(x + dx - rw, y - rw, rw * 2, rw * 2); } }
    c.globalCompositeOperation = 'destination-in';
    const v = c.createLinearGradient(0, 0, 0, 80); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.5, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = v; c.fillRect(0, 0, 256, 80); c.globalCompositeOperation = 'source-over';
  });
  canvasTex(scene, 'shadow', 16, 4, (c) => { c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(8, 2, 8, 2, 0, 0, 7); c.fill(); });
  // tuile 4 : dessous ombré d'un bloc
  const tt = scene.textures.get('tiles'), src = tt.getSourceImage();
  const nt = scene.textures.createCanvas('tiles2', 80, 16), c = nt.getContext();
  c.drawImage(src, 0, 0);
  c.drawImage(src, 0, 0, 16, 16, 64, 0, 16, 16);
  c.fillStyle = 'rgba(5,3,12,0.55)'; c.fillRect(64, 11, 16, 5); c.fillStyle = '#0b0a14'; c.fillRect(64, 15, 16, 1);
  c.fillStyle = '#2fbf9a'; c.fillRect(69, 15, 1, 1); c.fillRect(75, 15, 1, 1);
  nt.refresh();
}
