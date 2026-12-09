// Roque Castel — bestiaire, icônes de pouvoirs et décors (pixel art généré par code)
'use strict';
// Petit peintre de pixels : formes simples + contour automatique
class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.a = new Array(w * h).fill(null); }
  p(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = c; return this; }
  g(x, y) { return (x >= 0 && y >= 0 && x < this.w && y < this.h) ? this.a[y * this.w + x] : null; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  e(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x - cx) / (rx + 0.01), dy = (y - cy) / (ry + 0.01); if (dx * dx + dy * dy <= 1) this.p(x, y, c); } return this; }
  l(x0, y0, x1, y1, c) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy; for (;;) { this.p(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } } return this; }
  t(ax, ay, bx, by, cx, cy, c) {
    const minX = Math.floor(Math.min(ax, bx, cx)), maxX = Math.ceil(Math.max(ax, bx, cx)), minY = Math.floor(Math.min(ay, by, cy)), maxY = Math.ceil(Math.max(ay, by, cy));
    const s = (px, py, qx, qy, rx, ry) => (px - rx) * (qy - ry) - (qx - rx) * (py - ry);
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) { const d1 = s(x, y, ax, ay, bx, by), d2 = s(x, y, bx, by, cx, cy), d3 = s(x, y, cx, cy, ax, ay); const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0; if (!(neg && pos)) this.p(x, y, c); }
    return this;
  }
  outline(c = '#0b0a14') {
    const b = this.a.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (b[y * this.w + x]) continue;
      const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < this.w && yy < this.h && b[yy * this.w + xx] && b[yy * this.w + xx] !== c; });
      if (n) this.a[y * this.w + x] = c;
    }
    return this;
  }
  mirror() { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w / 2; x++) { const v = this.g(x, y); if (v) this.p(this.w - 1 - x, y, v); } return this; }
  draw(ctx, ox = 0, oy = 0) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = this.a[y * this.w + x]; if (c) { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, 1, 1); } } }
  tex(scene, key) { if (scene.textures.exists(key)) scene.textures.remove(key); const t = scene.textures.createCanvas(key, this.w, this.h); this.draw(t.getContext()); t.refresh(); return this; }
}

// ---------- Bestiaire ----------
// lumière de lune sur les bords hauts/gauches + ombre sur les bords bas/droits : donne du volume
function mixHex(a, b, k) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const c = [16, 8, 0].map(s => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }
function moonRim(P) {
  const b = P.a.slice(), W = P.w, H = P.h, at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? null : b[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = at(x, y); if (!c || c[0] !== '#' || c.length !== 7) continue;
    if (/^#ff3b3b|^#ff8a|^#ffe9a8|^#f2f5ff/i.test(c)) continue;
    if (!at(x, y - 1) || !at(x - 1, y)) P.p(x, y, mixHex(c, '#c8f0ff', 0.38));
    else if (!at(x, y + 1) || !at(x + 1, y)) P.p(x, y, mixHex(c, '#0b0a14', 0.35));
  }
  return P;
}
function artRat(f) {
  const P = new Pix(22, 12), fur = '#5b4a5e', dark = '#3e3142', hi = '#7b6680', belly = '#8a7280', pink = '#d98a9a';
  // queue
  [[5, 7], [4, 8], [3, 8], [2, 7], [1, 6], [1, 5], [0, 4]].forEach(([x, y], i) => P.p(x, y + (f && i > 3 ? 1 : 0), pink));
  // pattes
  const legs = f ? [[8, 9], [9, 10], [15, 9], [14, 10]] : [[7, 9], [6, 10], [16, 9], [17, 10]];
  legs.forEach(([x, y]) => P.p(x, y, dark)); P.p(legs[1][0], 10, pink); P.p(legs[3][0], 10, pink);
  P.e(11, 6, 6.5, 3.4, fur); P.e(11, 7.5, 5, 1.6, belly);
  for (let x = 6; x <= 15; x += 2) P.p(x, 2 + (x % 4 === 0 ? 1 : 0), dark);
  P.p(9, 4, hi).p(11, 3, hi).p(13, 4, hi);
  P.e(17, 6, 3, 2.4, fur); P.p(20, 7, fur).p(21, 7, pink);
  P.e(16, 3, 1.3, 1.3, pink); P.p(16, 2, dark);
  P.p(18, 5, '#ff3b3b'); P.p(19, 8, '#ffe9a8'); P.p(20, 8, '#ffe9a8');
  return moonRim(P).outline();
}
function artBat(f) {
  const P = new Pix(24, 16), mem = '#5c2f6e', bone = '#2a1838', body = '#3a2a52', hi = '#6a4c8a';
  const wing = (shx, shy, tx, ty, lx, ly) => { P.t(shx, shy, tx, ty, lx, ly, mem); P.l(shx, shy, tx, ty, bone); P.l(shx, shy, (tx + lx) / 2, (ty + ly) / 2 + 1, bone); };
  if (f === 0) { wing(10, 7, 0, 0, 5, 10); P.t(10, 7, 5, 10, 9, 11, mem); }
  else if (f === 1) { wing(10, 7, 0, 5, 4, 11); P.t(10, 7, 4, 11, 9, 11, mem); }
  else { wing(10, 7, 2, 14, 7, 12); P.t(10, 7, 7, 12, 10, 11, mem); }
  P.mirror();
  P.e(12, 8, 2.5, 3.2, body); P.p(12, 9, hi).p(11, 10, hi);
  P.e(12, 5, 2.2, 2, body); P.p(10, 2, body).p(10, 3, body).p(14, 2, body).p(14, 3, body).p(10, 2, '#ff8aa0').p(14, 2, '#ff8aa0');
  P.p(11, 5, '#ff3b3b').p(13, 5, '#ff3b3b'); P.p(11, 7, '#f2f5ff').p(13, 7, '#f2f5ff');
  return moonRim(P).outline();
}
function artBatHang() {
  const P = new Pix(24, 16), mem = '#4a2558', body = '#3a2a52';
  P.p(11, 0, '#2a1838').p(13, 0, '#2a1838');
  P.e(12, 6, 3.5, 5, mem); P.l(9, 2, 10, 10, '#2a1838'); P.l(15, 2, 14, 10, '#2a1838');
  P.e(12, 11, 2.2, 2, body); P.p(11, 11, '#ff3b3b').p(13, 11, '#ff3b3b');
  return moonRim(P).outline();
}
function artSkel(f) {
  // 24 x 22, corps centré sur x = 12
  const P = new Pix(24, 22), bone = '#e8e0c8', sh = '#b9ae90', dk = '#5a5240', rag = '#3a2f4a', rag2 = '#4e4066';
  const legs = f === 1 ? [[11, 16, 12, 21], [13, 16, 12, 21]] : f === 2 ? [[11, 16, 9, 21], [13, 16, 15, 21]] : [[11, 16, 10, 21], [13, 16, 14, 21]];
  legs.forEach(([a, b, c, d]) => { P.l(a, b, c, d, bone); P.p(c - 1, d, sh).p(c + 1, d, sh); });
  P.r(10, 15, 5, 1, sh); P.p(9, 15, '#ffd76a').p(9, 16, '#b8862b');
  // cage thoracique
  P.r(10, 10, 5, 5, bone); P.l(10, 11, 14, 11, dk); P.l(10, 13, 14, 13, dk); P.l(12, 10, 12, 15, sh);
  // cape en lambeaux
  P.r(8, 8, 9, 3, rag); P.p(8, 11, rag).p(9, 12, rag).p(16, 11, rag).p(15, 12, rag2); P.l(9, 8, 15, 8, rag2);
  // bras gauche
  P.l(9, 10, 8, 15, bone);
  if (f === 3) {
    P.l(15, 10, 18, 10, bone); P.r(19, 9, 5, 2, '#9aa2c4'); P.l(19, 9, 23, 9, '#dfe4f5'); P.r(18, 8, 1, 4, '#7a4a2a');
  } else {
    P.l(15, 10, 16, 14, bone); P.p(16, 15, '#7a4a2a'); P.r(15, 15, 3, 1, '#7a4a2a'); P.l(16, 16, 17, 21, '#9aa2c4'); P.l(17, 16, 18, 20, '#dfe4f5');
  }
  // crâne
  P.e(12, 4, 3.2, 3.2, bone); P.r(10, 7, 5, 1, sh); P.p(11, 8, sh).p(13, 8, sh);
  P.p(11, 4, '#0b0a14').p(13, 4, '#0b0a14').p(11, 4, '#ff4a3a').p(13, 4, '#ff4a3a'); P.p(12, 6, dk);
  P.r(9, 1, 7, 1, rag); P.p(9, 2, rag).p(15, 2, rag);
  return moonRim(P).outline();
}
function artFou(f) {
  const P = new Pix(22, 18), skin = '#d8c0a8', skin2 = '#a88a74', cloth = '#8a7a6a', stripe = '#4a3f3a', iron = '#6d7396';
  const legs = f === 1 ? [[9, 13, 8, 17], [12, 13, 13, 17]] : f === 2 ? [[9, 13, 6, 17], [12, 13, 15, 16]] : [[9, 13, 10, 17], [12, 13, 11, 17]];
  legs.forEach(([a, b, c, d]) => { P.l(a, b, c, d, skin2); P.p(c, d, '#3a2f2a'); });
  P.r(7, 8, 8, 6, cloth); for (const y of [9, 11, 13]) P.l(7, y, 14, y, stripe); P.p(7, 14, cloth).p(10, 14, cloth).p(13, 14, cloth);
  if (f === 2) { P.l(14, 9, 19, 8, skin); P.l(14, 10, 19, 10, skin); P.p(20, 7, skin).p(20, 9, skin).p(20, 11, skin); P.r(17, 8, 1, 3, iron); P.l(7, 9, 4, 11, skin); }
  else { P.l(7, 9, 5, 13 + (f ? 1 : 0), skin); P.l(14, 9, 16, 13 + (f ? 0 : 1), skin); P.p(5, 12, iron).p(16, 12, iron); }
  P.e(11, 5, 2.6, 2.6, skin); P.p(9, 6, skin2);
  for (let x = 8; x <= 14; x++) P.p(x, 2 - (x % 2), '#5a4a5a'); P.p(8, 3, '#5a4a5a').p(14, 3, '#5a4a5a');
  P.p(10, 5, '#ff3b3b').p(12, 5, '#ff3b3b'); P.l(10, 7, 12, 7, '#0b0a14'); P.p(11, 7, '#f2f5ff');
  P.r(9, 8, 5, 1, iron); P.l(13, 8, 15, 9, '#9aa2c4'); P.p(16, 10, '#9aa2c4');
  return moonRim(P).outline();
}
function artLant(f) {
  const P = new Pix(20, 24), robe = '#3d3060', robe2 = '#2a2140', hood = '#2a2440';
  const sw = f ? 1 : -1;
  P.t(4, 9, 15, 9, 9 + sw * 2, 22, robe); P.t(5, 10, 9, 10, 6 + sw, 19, robe2);
  P.p(8 + sw * 2, 23, robe).p(11 + sw * 3, 21, robe);
  P.e(9, 6, 4, 4.5, hood); P.e(9, 7, 2.6, 2.6, '#0b0a14'); P.p(8, 7, '#6ff7d0').p(10, 7, '#6ff7d0');
  P.l(13, 10, 15, 12, '#4d5277'); P.p(16, 12, '#7a4a2a');
  P.r(15, 13, 4, 5, '#7a4a2a'); P.r(16, 14, 2, 3, f ? '#c9fff0' : '#6ff7d0'); P.p(16, 18, '#7a4a2a').p(17, 18, '#7a4a2a');
  return moonRim(P).outline();
}
function artGarg(f) {
  const P = new Pix(24, 18), st = '#6d7396', st2 = '#4d5277', hi = '#9aa2c4';
  if (f === 0) { P.e(12, 11, 5, 5, st2); P.e(12, 11, 3.5, 4, st); }
  else if (f === 1) { P.t(10, 8, 0, 2, 4, 12, st2); P.t(14, 8, 23, 2, 19, 12, st2); P.l(10, 8, 1, 3, hi); P.l(14, 8, 22, 3, hi); }
  else { P.t(10, 8, 1, 13, 5, 15, st2); P.t(14, 8, 22, 13, 18, 15, st2); }
  P.e(12, 10, 3.5, 3.5, st); P.p(11, 9, hi).p(12, 9, hi);
  P.e(12, 5, 2.8, 2.5, st); P.p(9, 2, st2).p(10, 3, st2).p(15, 2, st2).p(14, 3, st2);
  P.p(11, 5, f ? '#ff3b3b' : '#8a4050').p(13, 5, f ? '#ff3b3b' : '#8a4050'); P.p(12, 7, '#f2f5ff');
  P.l(10, 13, 9, 16, st2); P.l(14, 13, 15, 16, st2);
  P.l(15, 12, 18, 14 + (f ? 1 : 0), st2);
  return moonRim(P).outline();
}

// ---------- Icônes des pouvoirs (16 x 16) ----------
const ICONS = {
  coeur: P => { P.e(5, 6, 3, 3, '#9a5a66').e(10, 6, 3, 3, '#9a5a66').t(2, 7, 13, 7, 7.5, 13, '#9a5a66'); P.e(5, 6, 2, 2, '#c97a88').p(4, 5, '#f2d0d6'); P.l(8, 5, 7, 9, '#5a2f3a').l(7, 9, 9, 11, '#5a2f3a'); },
  force: P => { P.l(3, 12, 11, 4, '#dfe4f5').l(4, 12, 12, 4, '#9aa2c4').l(3, 11, 11, 3, '#f2f5ff'); P.r(2, 12, 3, 2, '#7a4a2a'); P.l(2, 11, 5, 14, '#ffd76a'); P.p(13, 2, '#ffd76a').p(13, 4, '#ffb347').p(12, 2, '#ffb347').p(14, 3, '#ffd76a'); },
  vif: P => { P.r(6, 5, 5, 7, '#9aa2c4').r(7, 6, 3, 5, '#dfe4f5'); P.r(6, 11, 5, 2, '#7a4a2a'); for (let i = 0; i < 3; i++) P.l(1, 5 + i * 3, 4, 5 + i * 3, '#ffd76a'); P.p(11, 6, '#ffd76a'); },
  roulade: P => { P.r(5, 4, 4, 7, '#7a4a2a').r(5, 10, 8, 3, '#7a4a2a').r(6, 5, 2, 5, '#a8704a').r(11, 10, 2, 2, '#4a2c1a'); P.t(9, 5, 15, 2, 12, 8, '#7fd6ff'); P.l(9, 5, 14, 3, '#c9f0ff'); },
  double: P => { P.t(7, 7, 0, 2, 3, 12, '#5c2f6e').t(8, 7, 15, 2, 12, 12, '#5c2f6e'); P.l(7, 7, 1, 3, '#c98fff').l(8, 7, 14, 3, '#c98fff'); P.e(7.5, 8, 1.5, 2.5, '#3a2a52'); P.p(7, 7, '#ff3b3b').p(8, 7, '#ff3b3b'); },
  accroche: P => { P.r(4, 7, 7, 6, '#6d7396').r(5, 8, 5, 4, '#9aa2c4'); for (let i = 0; i < 4; i++) { P.l(4 + i * 2, 6, 4 + i * 2, 2, '#dfe4f5'); P.p(4 + i * 2, 1, '#f2f5ff'); } P.r(13, 1, 2, 14, '#3a3358'); },
  lame: P => { P.l(3, 12, 12, 3, 'rgba(127,214,255,0.6)').l(4, 12, 13, 3, '#7fd6ff').l(3, 11, 12, 2, '#c9f0ff'); P.r(2, 12, 2, 2, '#c9f0ff'); P.p(10, 9, '#7fd6ff').p(12, 7, '#c9f0ff').p(7, 13, '#7fd6ff'); },
  aimant: P => { P.e(8, 10, 5, 4, '#8a5a3a').e(8, 10, 3.5, 2.8, '#b07a4a'); P.r(6, 4, 4, 3, '#8a5a3a'); P.l(5, 6, 11, 6, '#ffd76a'); P.e(8, 10, 1.5, 1.5, '#ffd76a'); P.p(13, 3, '#ffd76a').p(2, 4, '#ffd76a'); },
  longue: P => { P.l(2, 14, 13, 3, '#9aa2c4').l(3, 14, 14, 3, '#dfe4f5').l(1, 13, 12, 2, '#f2f5ff'); P.l(2, 11, 5, 14, '#ffd76a'); P.r(1, 13, 2, 2, '#7a4a2a'); },
  dague: P => { P.l(5, 11, 11, 5, '#dfe4f5').l(6, 11, 12, 5, '#9aa2c4'); P.l(3, 10, 6, 13, '#b8862b'); P.r(3, 12, 2, 2, '#7a4a2a'); P.p(12, 4, '#f2f5ff'); },
  dbl: P => { P.l(2, 13, 7, 3, '#dfe4f5').l(3, 13, 8, 3, '#9aa2c4'); P.l(13, 13, 8, 3, '#dfe4f5').l(12, 13, 7, 3, '#9aa2c4'); P.r(1, 12, 3, 2, '#ff8a5a').r(12, 12, 3, 2, '#ff8a5a'); P.p(7, 2, '#f2f5ff').p(8, 2, '#f2f5ff'); },
  lasso: P => { P.e(8, 7, 5, 4, '#d9a066'); P.e(8, 7, 3.5, 2.5, null); P.e(8, 7, 3, 2, '#3b2a1a'); P.l(11, 10, 14, 14, '#d9a066').l(12, 10, 15, 14, '#8a5a3a'); P.p(4, 6, '#f2d0a0').p(10, 4, '#f2d0a0'); },
  orbes: P => { P.e(4.5, 9, 3, 3, '#7a3ab0').e(4, 8.5, 1.8, 1.8, '#d8a8ff').p(3, 8, '#ffffff'); P.e(11.5, 6, 3, 3, '#7a3ab0').e(11, 5.5, 1.8, 1.8, '#d8a8ff').p(10, 5, '#ffffff'); P.p(8, 3, '#b05cff').p(7, 13, '#b05cff').p(14, 11, '#b05cff'); },
  bouclier: P => { P.e(7.5, 7.5, 7, 7, '#2b6f99'); P.e(7.5, 7.5, 5.6, 5.6, null); P.e(5.5, 6.5, 1.8, 1.8, '#ff5a6e').e(9.5, 6.5, 1.8, 1.8, '#ff5a6e').t(3.6, 7, 11.4, 7, 7.5, 11, '#ff5a6e'); P.p(5, 6, '#ffd0d6'); P.p(2, 3, '#c9f0ff').p(13, 4, '#c9f0ff'); },
  feu: P => { P.l(3, 13, 11, 5, '#dfe4f5').l(4, 13, 12, 5, '#9aa2c4'); P.r(2, 12, 3, 2, '#7a4a2a'); P.e(11, 5, 3, 4, '#ff5a1a').e(11, 6, 2, 2.5, '#ffb347').p(11, 6, '#fff3c0'); P.p(13, 2, '#ff7a2a').p(8, 3, '#ff7a2a'); },
  crit: P => { P.e(8, 8, 6, 4, '#e8e0d0'); P.e(8, 8, 3, 3, '#c81a1a').e(8, 8, 1.5, 1.5, '#1a0408'); P.p(7, 7, '#ffffff'); P.l(1, 8, 2, 8, '#ff3b3b').l(14, 8, 15, 8, '#ff3b3b').l(8, 1, 8, 2, '#ff3b3b').l(8, 14, 8, 15, '#ff3b3b'); },
  epines: P => { P.r(4, 4, 8, 9, '#6d7396').r(5, 5, 6, 7, '#9aa2c4'); P.t(2, 5, 4, 7, 0, 7, '#dfe4f5').t(12, 5, 12, 7, 15, 6, '#dfe4f5').t(6, 4, 8, 4, 7, 0, '#dfe4f5').t(6, 13, 9, 13, 7, 16, '#dfe4f5').t(3, 10, 4, 12, 0, 12, '#dfe4f5').t(12, 10, 12, 12, 15, 12, '#dfe4f5'); },
  pieds: P => { P.r(4, 6, 4, 6, '#7a4a2a').r(4, 11, 8, 3, '#7a4a2a').r(5, 7, 2, 4, '#a8704a'); P.t(8, 6, 15, 1, 13, 7, '#e8f8ff').t(8, 8, 15, 5, 12, 10, '#c9f0ff'); P.l(9, 7, 14, 3, '#ffffff'); },
  ruee: P => { P.e(9, 8, 4, 4, '#9aa2c4').e(9, 8, 2.5, 2.5, '#dfe4f5'); for (let i = 0; i < 3; i++) P.l(0, 5 + i * 3, 4, 5 + i * 3, '#7fd6ff'); P.t(12, 5, 12, 11, 16, 8, '#dfe4f5'); },
  givre: P => { P.l(3, 13, 11, 5, '#c9f0ff').l(4, 13, 12, 5, '#7fd6ff'); P.r(2, 12, 3, 2, '#4a6a8a'); P.l(11, 1, 11, 7, '#e8f8ff').l(8, 4, 14, 4, '#e8f8ff').l(9, 2, 13, 6, '#9fdcff').l(13, 2, 9, 6, '#9fdcff'); },
  rage: P => { P.e(5, 7, 3, 3, '#c81a2a').e(10, 7, 3, 3, '#c81a2a').t(2, 8, 13, 8, 7.5, 14, '#c81a2a'); P.e(5, 6, 1.5, 1.5, '#ff5a6e'); P.t(6, 0, 9, 0, 7.5, 5, '#ffb347').p(3, 2, '#ff7a2a').p(12, 2, '#ff7a2a'); },
  plume: P => { P.l(3, 14, 12, 2, '#3a2a52'); P.t(5, 11, 12, 2, 13, 6, '#5a4a7a').t(5, 11, 12, 2, 7, 4, '#8a7ab0'); P.l(6, 10, 12, 3, '#c9b8ff'); P.p(13, 2, '#ffffff'); },
  foudre: P => { P.t(9, 0, 4, 9, 8, 8, '#fff07a').t(7, 7, 12, 7, 6, 16, '#fff07a'); P.l(8, 1, 6, 7, '#ffffff'); P.p(2, 3, '#fff07a').p(13, 12, '#fff07a'); },
  vampire: P => { P.e(8, 6, 6, 4, '#2a1a2a'); P.t(5, 8, 7, 8, 6, 13, '#f2f2f2').t(9, 8, 11, 8, 10, 13, '#f2f2f2'); P.e(6, 13.5, 1, 1.2, '#c0304a').e(10, 14, 1, 1, '#c0304a'); P.r(3, 5, 10, 1, '#c0304a'); },
  poudre: P => { P.e(7, 10, 5, 5, '#2a2a3a').e(6, 9, 2, 2, '#4a4a5e'); P.l(10, 6, 12, 3, '#a8704a'); P.p(13, 2, '#ffd76a').p(14, 1, '#ff7a2a').p(12, 1, '#ffb347').p(14, 3, '#ff7a2a'); },
  pacte: P => { P.r(3, 3, 10, 11, '#d8c8a0').r(4, 4, 8, 9, '#e8dcb8'); P.l(5, 6, 10, 6, '#8a6a4a').l(5, 8, 10, 8, '#8a6a4a').l(5, 10, 8, 10, '#8a6a4a'); P.e(11, 12, 2.5, 2.5, '#8a1020').p(10, 11, '#ff3b3b'); },
  hache: P => { P.l(4, 14, 11, 3, '#7a4a2a').l(5, 14, 12, 3, '#5a3418'); P.t(8, 2, 15, 3, 13, 9, '#9aa2c4').t(8, 2, 13, 9, 9, 6, '#dfe4f5'); P.l(14, 3, 13, 9, '#f2f5ff'); },
  familier: P => { P.t(7, 8, 1, 4, 3, 11, '#5c2f6e').t(9, 8, 15, 4, 13, 11, '#5c2f6e'); P.e(8, 9, 2.5, 3, '#3a2a52'); P.p(7, 8, '#d8a8ff').p(9, 8, '#d8a8ff'); P.e(13, 3, 1.5, 1.5, '#d8a8ff').p(12, 2, '#ffffff'); },
  voile: P => { P.e(8, 7, 5, 6, '#2b6f99'); P.e(8, 7, 4, 5, null); P.t(3, 9, 13, 9, 8, 16, 'rgba(111,247,208,0.7)'); P.e(8, 6, 2, 2.5, '#6ff7d0').p(7, 5, '#ffffff'); P.p(2, 2, '#c9f0ff').p(14, 3, '#c9f0ff'); },
  faux: P => { P.l(3, 15, 9, 2, '#5a3418').l(4, 15, 10, 2, '#7a4a2a'); P.t(9, 2, 15, 3, 2, 1, '#9aa2c4'); P.l(9, 2, 2, 1, '#dfe4f5').l(15, 3, 14, 6, '#9aa2c4'); },
  moisson: P => { P.e(8, 9, 4, 5, '#2fbf9a'); P.e(8, 9, 2.5, 3.5, '#9ff7e0'); P.t(5, 6, 11, 6, 8, 0, '#6ff7d0'); P.p(7, 8, '#ffffff'); P.p(2, 12, '#6ff7d0').p(14, 11, '#6ff7d0').p(3, 4, '#9ff7e0'); },
  seconde: P => { P.l(8, 14, 8, 6, '#f2c14e'); P.e(8, 6, 3, 5, '#ff8a3a'); P.e(8, 6, 1.8, 3.5, '#ffd76a'); P.p(8, 4, '#fff3c0'); P.t(4, 9, 1, 5, 6, 7, '#6ff7d0').t(12, 9, 15, 5, 10, 7, '#6ff7d0'); P.l(6, 13, 10, 13, '#f2c14e'); }
};
function iconPix(id) { const P = new Pix(16, 16); (ICONS[id] || ICONS.force)(P); return P.outline(); }

// ---------- Décors ----------
function makeArt2(scene) {
  makeBossArt(scene); makeThemeArt(scene);
  // ennemis
  artRat(0).tex(scene, 'rat1'); artRat(1).tex(scene, 'rat2');
  artBat(0).tex(scene, 'bat1'); artBat(2).tex(scene, 'bat2'); artBat(1).tex(scene, 'bat3'); artBatHang().tex(scene, 'batHang');
  artSkel(0).tex(scene, 'skel1'); artSkel(1).tex(scene, 'skel2'); artSkel(3).tex(scene, 'skelAtk'); artSkel(2).tex(scene, 'skel3');
  artFou(0).tex(scene, 'fou1'); artFou(1).tex(scene, 'fou2'); artFou(2).tex(scene, 'fouAtk');
  artLant(0).tex(scene, 'lant1'); artLant(1).tex(scene, 'lant2');
  artGarg(0).tex(scene, 'garg0'); artGarg(1).tex(scene, 'garg1'); artGarg(2).tex(scene, 'garg2');
  // pouvoirs v0.12 : bombe de poudre noire, chauve-souris familière
  { const P = new Pix(8, 8); P.e(4, 5, 3, 3, '#2a2a3a').p(3, 4, '#5a5a6e'); P.l(5, 2, 6, 0, '#a8704a'); P.p(7, 0, '#ffd76a'); P.outline().tex(scene, 'bomb'); }
  for (const f of [0, 1]) { const P = new Pix(12, 8); if (f) { P.t(5, 4, 0, 1, 2, 6, '#5c2f6e').t(6, 4, 11, 1, 9, 6, '#5c2f6e'); } else { P.t(5, 4, 0, 6, 3, 7, '#5c2f6e').t(6, 4, 11, 6, 8, 7, '#5c2f6e'); } P.e(5.5, 4, 2, 2.5, '#3a2a52'); P.p(5, 3, '#d8a8ff').p(6, 3, '#d8a8ff'); P.outline().tex(scene, 'fam' + f); }
  // icônes
  Object.keys(ICONS).forEach(id => iconPix(id).tex(scene, 'ic_' + id));
  // lianes
  canvasTex(scene, 'vine', 9, 128, (c) => {
    const R = seeded(21);
    for (let y = 0; y < 128; y++) { const x = 4 + Math.round(Math.sin(y / 9) * 1.5); c.fillStyle = '#0f3a30'; c.fillRect(x, y, 2, 1); c.fillStyle = '#1f6a54'; c.fillRect(x, y, 1, 1);
      if (y % 6 === 2) { const s = (y / 6) % 2 ? 1 : -1; c.fillStyle = R() < 0.5 ? '#2fbf9a' : '#17594b'; c.fillRect(x + s * 2, y, 2, 2); c.fillRect(x + s, y + 1, 1, 1); }
      if (R() < 0.03) { c.fillStyle = '#6ff7d0'; c.fillRect(x + 1, y, 1, 1); } }
  });
  canvasTex(scene, 'wallvine', 14, 128, (c) => {
    const R = seeded(22);
    for (let y = 0; y < 128; y++) { const x = 2 + Math.round(Math.abs(Math.sin(y / 14)) * 7); c.fillStyle = '#0f3a30'; c.fillRect(0, y, x, 1); c.fillStyle = '#17594b'; c.fillRect(Math.max(0, x - 2), y, 2, 1); if (R() < 0.25) { c.fillStyle = R() < 0.5 ? '#2fbf9a' : '#1f8a70'; c.fillRect(x, y, 2, 1); } }
  });
  canvasTex(scene, 'web', 26, 26, (c) => {
    c.strokeStyle = 'rgba(220,225,245,0.45)'; c.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const a = i / 4 * Math.PI / 2; c.beginPath(); c.moveTo(0.5, 0.5); c.lineTo(0.5 + Math.cos(a) * 26, 0.5 + Math.sin(a) * 26); c.stroke(); }
    for (let r = 6; r < 26; r += 6) { c.beginPath(); for (let i = 0; i <= 4; i++) { const a = i / 4 * Math.PI / 2, x = Math.cos(a) * r, y = Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  });
  for (const v of [0, 1]) canvasTex(scene, 'banner' + v, 14, 34, (c) => {
    const base = v ? '#1d5e66' : '#6a1a2a', dk = v ? '#0f3a40' : '#3a0e18';
    c.fillStyle = '#4d5277'; c.fillRect(0, 0, 14, 2); c.fillStyle = base; c.fillRect(1, 2, 12, 26);
    c.fillStyle = dk; c.fillRect(1, 2, 2, 26); c.fillStyle = '#b8862b'; c.fillRect(1, 2, 12, 1); c.fillRect(3, 2, 1, 26); c.fillRect(10, 2, 1, 26);
    for (let x = 1; x < 13; x++) { const h = 28 + ((x * 7) % 5); c.fillStyle = base; c.fillRect(x, 28, 1, h - 28); }
    c.fillStyle = v ? '#6ff7d0' : '#ffd76a'; c.fillRect(6, 9, 2, 1); c.fillRect(5, 10, 4, 1); c.fillRect(4, 11, 6, 2); c.fillRect(5, 13, 4, 1); c.fillRect(6, 14, 2, 1); c.fillStyle = dk; c.fillRect(6, 11, 2, 2);
  });
  canvasTex(scene, 'bones', 18, 7, (c) => drawRows(c, ['....kkk...........', '...khhhk..kk......', '.kkkhkhkkkhhk.kk..', 'khhhhkkhhhhhkkhhk.', 'kHhhhhhkhHhhhhhHhk', '.kkkkkkkkkkkkkkkk.'], 0, 1, 1));
  canvasTex(scene, 'candles', 14, 12, (c) => drawRows(c, ['..............', '..............', '....k.........', '...khk....k...', '...khk...khk..', '.k.khk...khk..', 'khkkhk.k.khk..', 'khkkhkkhkkhk..', 'kHkkHkkHkkHk..', 'kkkkkkkkkkkkk.', 'kHHHHHHHHHHHk.', '.kkkkkkkkkkk..'], 0, 0, 1));
  canvasTex(scene, 'roots', 18, 44, (c) => {
    const R = seeded(31);
    for (let k = 0; k < 4; k++) { let x = 3 + k * 4; for (let y = 0; y < 44 - k * 7; y++) { x += R() < 0.3 ? (R() < 0.5 ? -1 : 1) : 0; x = Math.max(0, Math.min(17, x)); c.fillStyle = '#2a1c14'; c.fillRect(x, y, 2, 1); c.fillStyle = '#5a3a26'; c.fillRect(x, y, 1, 1); } }
  });
  canvasTex(scene, 'bgcrack', 22, 26, (c) => {
    c.fillStyle = 'rgba(5,3,12,0.75)';
    const pts = [[11, 0], [10, 5], [12, 9], [9, 14], [11, 19], [8, 25]]; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [d, e] = pts[i + 1]; for (let t = 0; t <= 1; t += 0.1) c.fillRect(Math.round(a + (d - a) * t), Math.round(b + (e - b) * t), 1, 1); }
    c.fillRect(12, 9, 5, 1); c.fillRect(16, 10, 3, 1); c.fillRect(5, 15, 4, 1);
    c.fillStyle = 'rgba(47,191,154,0.35)'; c.fillRect(13, 9, 1, 1); c.fillRect(9, 15, 1, 1);
  });
  canvasTex(scene, 'ladder', 14, 16, (c) => {
    c.fillStyle = '#0b0a14'; c.fillRect(0, 0, 3, 16); c.fillRect(11, 0, 3, 16);
    c.fillStyle = '#7a4a2a'; c.fillRect(1, 0, 1, 16); c.fillRect(12, 0, 1, 16);
    for (const y of [3, 11]) { c.fillStyle = '#0b0a14'; c.fillRect(2, y - 1, 10, 3); c.fillStyle = '#a8704a'; c.fillRect(2, y, 10, 1); }
  });
  canvasTex(scene, 'mover', 48, 10, (c) => {
    c.fillStyle = '#0b0a14'; c.fillRect(0, 0, 48, 8);
    c.fillStyle = '#5d5486'; c.fillRect(1, 1, 46, 5); c.fillStyle = '#8178b0'; c.fillRect(1, 1, 46, 1);
    c.fillStyle = '#3a3358'; c.fillRect(1, 5, 46, 1);
    c.fillStyle = '#6ff7d0'; for (let x = 6; x < 46; x += 12) c.fillRect(x, 3, 3, 1);
    c.fillStyle = '#2a2440'; c.fillRect(6, 8, 4, 2); c.fillRect(38, 8, 4, 2);
  });
  texFromRows(scene, 'chestS', ['.kkkkkkkk.', 'kbbbbbbbbk', 'kbBBBBBBbk', 'kkkkyykkkk', 'kbbbkkbbbk', 'kbBbbbbBbk', 'kkkkkkkkkk']);
  texFromRows(scene, 'chestSOpen', ['..........', '.kkkkkkkk.', 'kBBBBBBBBk', 'kkkkkkkkkk', 'kbbbbbbbbk', 'kbBbbbbBbk', 'kkkkkkkkkk']);
  texFromRows(scene, 'pedestal', ['.kkkkkkkkkk.', 'kddggggggddk', '.kkkkkkkkkk.', '...kddddk...', '...kdggdk...', '...kddddk...', '..kkkkkkkk..', '.kddddddddk.', '.kkkkkkkkkk.']);
  // ---------- salles dorées ----------
  canvasTex(scene, 'bgGold', 64, 64, (c) => {
    const R = seeded(41);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) brick(c, x * 16, y * 16, R, '#3a2834', '#33232e', '#54394a', '#160e14');
    for (let y = 0; y < 64; y += 16) { c.fillStyle = 'rgba(255,215,106,0.10)'; c.fillRect(0, y + 15, 64, 1); }
    for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(255,215,106,0.12)'; c.fillRect(Math.floor(R() * 62), Math.floor(R() * 62), 1, 1); }
  });
  {
    const nt = scene.textures.createCanvas('tilesGold', 80, 16), c = nt.getContext(), R = seeded(43);
    brick(c, 0, 0, R, '#4a3a5e', '#433454', '#67527f', '#1a1222');
    brick(c, 16, 0, R, '#4a3a5e', '#433454', '#67527f', '#1a1222'); c.fillStyle = '#b8862b'; c.fillRect(16, 0, 16, 3); c.fillStyle = '#ffd76a'; c.fillRect(16, 0, 16, 1); c.fillStyle = '#7a5a1a'; c.fillRect(16, 3, 16, 1);
    c.fillStyle = '#1a1222'; c.fillRect(32, 0, 16, 6); c.fillStyle = '#b8862b'; c.fillRect(32, 0, 16, 5); c.fillStyle = '#ffd76a'; c.fillRect(32, 0, 16, 1); c.fillStyle = '#7a5a1a'; c.fillRect(32, 4, 16, 1); c.fillStyle = '#4a3a12'; c.fillRect(34, 6, 3, 3); c.fillRect(43, 6, 3, 3);
    brick(c, 48, 0, R, '#3e3050', '#382a48', '#5a4872', '#150e1c'); c.fillStyle = '#b8862b'; c.fillRect(54, 6, 4, 4); c.fillStyle = '#ffd76a'; c.fillRect(55, 7, 2, 2);
    brick(c, 64, 0, R, '#4a3a5e', '#433454', '#67527f', '#1a1222'); c.fillStyle = 'rgba(5,3,12,0.5)'; c.fillRect(64, 11, 16, 5); c.fillStyle = '#b8862b'; c.fillRect(64, 15, 16, 1);
    nt.refresh();
  }
  canvasTex(scene, 'fountain', 56, 60, (c) => {
    // vasque, colonne et tête de lion d'où coule l'eau
    const k = '#0b0a14', st = '#6a5a7e', st2 = '#4a3e5e', hi = '#9a88b0', gold = '#d4a640';
    c.fillStyle = k; c.fillRect(22, 8, 12, 40); c.fillStyle = st; c.fillRect(23, 9, 10, 39); c.fillStyle = hi; c.fillRect(24, 9, 2, 39); c.fillStyle = st2; c.fillRect(31, 9, 2, 39);
    c.fillStyle = k; c.fillRect(20, 4, 16, 7); c.fillStyle = gold; c.fillRect(21, 5, 14, 5); c.fillStyle = '#ffd76a'; c.fillRect(21, 5, 14, 1);
    c.fillStyle = k; c.fillRect(24, 16, 8, 8); c.fillStyle = gold; c.fillRect(25, 17, 6, 6); c.fillStyle = k; c.fillRect(26, 19, 1, 1); c.fillRect(29, 19, 1, 1); c.fillRect(27, 21, 2, 2);
    c.fillStyle = k; c.fillRect(2, 44, 52, 14); c.fillRect(6, 40, 44, 6); c.fillStyle = st; c.fillRect(3, 45, 50, 12); c.fillRect(7, 41, 42, 5);
    c.fillStyle = hi; c.fillRect(3, 45, 50, 1); c.fillRect(7, 41, 42, 1); c.fillStyle = st2; c.fillRect(3, 55, 50, 2);
    c.fillStyle = gold; c.fillRect(3, 49, 50, 1);
    c.fillStyle = '#2b6f99'; c.fillRect(8, 42, 40, 3); c.fillStyle = '#7fd6ff'; c.fillRect(10, 42, 36, 1);
  });
  canvasTex(scene, 'chandelier', 40, 26, (c) => {
    const k = '#0b0a14', gold = '#d4a640', hi = '#ffd76a';
    c.fillStyle = k; c.fillRect(19, 0, 2, 10); c.fillStyle = gold; c.fillRect(19, 0, 1, 10);
    c.fillStyle = k; c.fillRect(2, 14, 36, 4); c.fillRect(16, 9, 8, 6); c.fillStyle = gold; c.fillRect(3, 15, 34, 2); c.fillRect(17, 10, 6, 4); c.fillStyle = hi; c.fillRect(3, 15, 34, 1);
    for (const x of [3, 11, 19, 27, 35]) { c.fillStyle = k; c.fillRect(x - 1, 8, 4, 7); c.fillStyle = '#f2ead8'; c.fillRect(x, 9, 2, 5); }
    c.fillStyle = k; c.fillRect(18, 18, 4, 6); c.fillStyle = gold; c.fillRect(19, 18, 2, 5);
  });
  canvasTex(scene, 'carpet', 16, 4, (c) => { c.fillStyle = '#5a1424'; c.fillRect(0, 0, 16, 4); c.fillStyle = '#d4a640'; c.fillRect(0, 0, 16, 1); c.fillStyle = '#8a2234'; for (let x = 0; x < 16; x += 4) c.fillRect(x + 1, 2, 2, 1); });
  canvasTex(scene, 'goldpillar', 14, 120, (c) => {
    c.fillStyle = '#0b0a14'; c.fillRect(0, 0, 14, 120); c.fillStyle = '#3e3050'; c.fillRect(1, 0, 12, 120);
    c.fillStyle = '#5a4872'; c.fillRect(2, 0, 2, 120); c.fillStyle = '#2a2038'; c.fillRect(10, 0, 2, 120);
    c.fillStyle = '#b8862b'; for (let y = 10; y < 120; y += 36) c.fillRect(0, y, 14, 3); c.fillStyle = '#ffd76a'; for (let y = 10; y < 120; y += 36) c.fillRect(0, y, 14, 1);
  });

  // âme (lâchée par les boss)
  { const P = new Pix(10, 14); P.e(5, 9, 3.5, 3.5, '#3ee0b0'); P.t(2, 9, 8, 9, 5, 0, '#3ee0b0'); P.e(5, 9, 2.2, 2.2, '#9ff7e0'); P.t(3.5, 9, 6.5, 9, 5, 3, '#9ff7e0'); P.p(4, 9, '#ffffff').p(6, 9, '#ffffff'); P.outline('#0f3a30').tex(scene, 'soul'); }
  // la Veilleuse (gardienne des âmes)
  { const P = new Pix(18, 26), robe = '#2a2440', robe2 = '#3d3060', hi = '#51497a';
    P.t(2, 25, 15, 25, 9, 6, robe); P.t(5, 25, 9, 25, 8, 10, robe2); P.l(9, 8, 9, 25, hi);
    P.e(9, 6, 3.6, 4.2, robe); P.e(9, 7, 2.2, 2.4, '#0b0a14'); P.p(8, 7, '#9ff7e0').p(10, 7, '#9ff7e0');
    P.l(13, 12, 15, 10, robe2); P.r(15, 7, 1, 4, '#d8cfb8'); P.p(15, 6, '#6ff7d0').p(15, 5, '#c9fff0');
    P.outline().tex(scene, 'keeper'); }
  // autel des âmes
  canvasTex(scene, 'soulAltar', 44, 30, (c) => {
    const k = '#0b0a14';
    c.fillStyle = k; c.fillRect(4, 8, 36, 22); c.fillRect(0, 4, 44, 6);
    c.fillStyle = '#3a3358'; c.fillRect(5, 9, 34, 20); c.fillStyle = '#51497a'; c.fillRect(1, 5, 42, 4); c.fillStyle = '#8178b0'; c.fillRect(1, 5, 42, 1);
    c.fillStyle = '#2a2440'; c.fillRect(5, 26, 34, 3);
    c.fillStyle = '#1d5e66'; c.fillRect(16, 13, 12, 10); c.fillStyle = '#3ee0b0'; c.fillRect(18, 15, 8, 6); c.fillStyle = '#9ff7e0'; c.fillRect(21, 16, 2, 4);
    c.fillStyle = '#6ff7d0'; c.fillRect(8, 14, 2, 2); c.fillRect(34, 14, 2, 2); c.fillRect(8, 20, 2, 2); c.fillRect(34, 20, 2, 2);
  });
}
