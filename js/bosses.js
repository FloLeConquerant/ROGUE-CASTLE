// Roque Castel — boss articulés : chaque boss est un pantin fait de pièces (jambes, bras, tête, arme)
// animées image par image, avec cinématique inverse pour les genoux. Graphismes générés par code.
'use strict';

// ---------- Outils ----------
const D2R = Math.PI / 180;
function rot(x, y, a) { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [x * c - y * s, x * s + y * c]; }
// cinématique inverse à 2 segments (pièces dessinées vers le bas) ; bend = +1 : genou vers l'avant
function ik2(hx, hy, fx, fy, L1, L2, bend = 1) {
  const dx = fx - hx, dy = fy - hy; let d = Math.hypot(dx, dy); d = Math.max(0.5, Math.min(d, L1 + L2 - 0.05));
  const base = Math.atan2(dy, dx), cA = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), A = Math.acos(Math.max(-1, Math.min(1, cA)));
  const t1 = base - bend * A, kx = hx + Math.cos(t1) * L1, ky = hy + Math.sin(t1) * L1, t2 = Math.atan2(fy - ky, fx - kx);
  return { a1: t1 / D2R - 90, a2: t2 / D2R - 90, kx, ky };
}
// ombrage : repeint les pixels d'une couleur selon une condition
function shadeP(P, from, to, test) { for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) if (P.g(x, y) === from && test(x, y)) P.p(x, y, to); return P; }
// liseré de lumière (lune, en haut à gauche) sur les pixels du bord
function rimP(P, col, skip = ['#0b0a14']) {
  const b = P.a.slice(), W = P.w;
  for (let y = 0; y < P.h; y++) for (let x = 0; x < W; x++) { const c = b[y * W + x]; if (!c || skip.includes(c)) continue; const up = y === 0 || !b[(y - 1) * W + x], lf = x === 0 || !b[y * W + x - 1]; if (up || lf) P.p(x, y, col); }
  return P;
}
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- Graphismes des boss ----------
function makeBossArt(scene) {
  const K = '#0b0a14';
  // ===== Le Bourreau =====
  {
    const skin = '#b49488', skS = '#8a6a64', skD = '#5a4044', skH = '#dcc0b2', lea = '#4a2c1a', leaH = '#7a4a2a', met = '#9aa2c4', metH = '#e6ebfa';
    const hood = '#1e1828', hoodS = '#120e1a', hoodH = '#433a5c', pants = '#3a2a34', pantsH = '#56424e', boot = '#22181a', bootH = '#45332f';
    let P = new Pix(7, 11); P.r(0, 0, 7, 11, pants); P.r(5, 0, 2, 11, '#2a1e26'); P.r(1, 0, 1, 10, pantsH); P.r(0, 8, 7, 2, lea); P.p(3, 8, met); P.outline().tex(scene, 'bo_thigh');
    P = new Pix(10, 12); P.r(1, 0, 6, 6, pants); P.r(2, 0, 1, 6, pantsH); P.r(1, 5, 6, 7, boot); P.r(6, 8, 4, 4, boot); P.r(2, 6, 1, 4, bootH); P.r(1, 5, 6, 1, lea); P.p(4, 5, met); P.r(1, 11, 9, 1, '#140c0c'); P.p(9, 9, bootH); P.outline().tex(scene, 'bo_shin');
    P = new Pix(26, 23);
    P.e(13, 9, 10, 8, skin); P.e(13, 15, 10, 7, skin);
    shadeP(P, skin, skS, (x, y) => x * 0.5 + y > 20 || x > 20);
    P.e(10, 7, 4, 3, skH); P.e(11, 13, 4, 3, skH);
    P.l(7, 8, 11, 10, skS).l(14, 10, 19, 8, skS).p(14, 16, skD).l(17, 4, 19, 7, '#d07878').l(6, 14, 7, 16, '#c87070');
    for (let i = 0; i < 18; i++) { const x = 4 + i, y = 1 + Math.round(i * 0.85); P.p(x, y, lea).p(x, y + 1, lea); if (i % 4 === 1) P.p(x, y, met); }
    P.r(2, 19, 22, 3, lea); P.r(2, 19, 22, 1, leaH); P.r(12, 18, 4, 4, '#d8cfb8'); P.p(12, 19, K).p(15, 19, K).p(13, 21, K).p(14, 21, K);
    P.r(4, 22, 18, 1, pants);
    P.outline().tex(scene, 'bo_torso');
    P = new Pix(16, 18);
    P.t(3, 17, 15, 17, 2, 0, hood); P.e(9, 11, 6.5, 6, hood); P.r(1, 14, 15, 4, hood);
    P.e(11, 11, 4, 4.5, hoodS); P.r(9, 10, 2, 1, '#ff3b3b').r(12, 10, 2, 1, '#ff3b3b').p(9, 10, '#ffc0b0').p(12, 10, '#ffc0b0');
    P.l(2, 1, 3, 13, hoodH).l(3, 1, 5, 6, hoodH); P.r(2, 15, 12, 1, hoodH); P.l(15, 15, 15, 17, hoodS);
    P.outline().tex(scene, 'bo_head');
    P = new Pix(7, 16); P.r(1, 0, 5, 9, skin); P.r(4, 0, 2, 9, skS); P.r(1, 0, 1, 9, skH); P.r(1, 8, 5, 4, lea); P.r(1, 8, 5, 1, leaH); P.p(3, 10, met); P.e(3.5, 13.5, 3, 2.5, skin); P.p(5, 14, skS).p(4, 15, skS); P.outline().tex(scene, 'bo_arm');
    P = new Pix(22, 38);
    P.r(3, 0, 3, 36, '#6a4a2a'); P.r(3, 0, 1, 36, '#8f6a3c'); for (let y = 4; y < 18; y += 4) P.r(3, y, 3, 1, lea); P.r(2, 0, 5, 2, met);
    P.e(11, 28, 10, 9, met); for (let y = 18; y < 38; y++) for (let x = 0; x < 6; x++) if (P.g(x, y) === met) P.p(x, y, null);
    P.e(5, 28, 3.5, 6, null); P.r(3, 18, 3, 18, '#6a4a2a'); P.r(3, 18, 1, 18, '#8f6a3c');
    for (let y = 19; y < 38; y++) { let mx = -1; for (let x = 21; x >= 6; x--) if (P.g(x, y) === met) { mx = x; break; } if (mx > 0) { P.p(mx, y, metH); if (y % 5 === 0) P.p(mx - 1, y, '#7a1a2a'); } }
    P.r(6, 22, 2, 12, '#6e7698'); P.p(15, 30, '#7a1a2a').p(16, 31, '#5a1020').p(14, 25, '#7a1a2a');
    P.t(3, 25, 3, 31, 0, 28, met);
    P.outline().tex(scene, 'bo_axe');
  }
  // ===== Le Rat-Roi =====
  {
    const fur = '#5b4a5e', furS = '#3e3142', furD = '#2c2232', furH = '#806a86', belly = '#8a7280', pink = '#d98a9a', pinkS = '#a86070';
    let P = new Pix(44, 27);
    P.e(22, 14, 20.5, 11.5, fur);
    shadeP(P, fur, furS, (x, y) => y > 17 && x < 30 || y > 21);
    P.e(26, 20, 12, 4.5, belly); shadeP(P, belly, '#6e5866', (x, y) => y > 22);
    for (let x = 4; x < 40; x += 3) { const top = (() => { for (let y = 0; y < 27; y++) if (P.g(x, y)) return y; return 27; })(); P.p(x, top - 1, fur).p(x + 1, top - 2, fur); P.p(x, top + 1, furD); }
    P.l(17, 12, 17, 17, furS).l(21, 12, 21, 18, furS).l(25, 12, 25, 17, furS);
    P.e(9, 10, 2.5, 1.6, '#8a6070').e(30, 8, 1.6, 1.2, '#8a6070'); P.l(27, 5, 31, 9, '#c88a98').l(33, 11, 35, 14, '#c88a98');
    rimP(P, furH); P.outline().tex(scene, 'rr_body');
    P = new Pix(30, 22); const cr = '#7a1a2a', crH = '#b8304a', crD = '#4e0e1c';
    P.e(15, 8, 14, 7.5, cr);
    for (let x = 2; x < 28; x += 3) P.r(x, 11, 2, 3 + ((x * 7) % 6), cr);
    for (const x of [6, 11, 16, 21]) P.l(x, 3, x - 1, 15, crD);
    P.l(3, 3, 22, 1, crH).l(2, 4, 2, 9, crH);
    P.e(25, 5, 5, 4.5, '#f2f5ff'); P.p(24, 3, K).p(27, 5, K).p(24, 7, K).p(22, 5, K); P.p(26, 8, '#c8cde0').p(28, 7, '#c8cde0');
    P.outline().tex(scene, 'rr_cape');
    P = new Pix(24, 18);
    P.e(8, 9, 7.5, 6.5, fur); P.t(10, 4, 10, 15, 22, 11, fur); P.e(16, 11, 5, 3.5, fur);
    shadeP(P, fur, furS, (x, y) => y > 12);
    P.r(21, 9, 2, 2, pink); P.p(22, 9, '#ffc0d0'); P.r(15, 13, 2, 4, '#ffe9a8'); P.r(17, 13, 1, 3, '#ffe9a8'); P.p(15, 16, '#c8b070');
    P.l(12, 12, 20, 12, furD); P.e(11, 7, 2, 1.6, '#ff3b3b'); P.p(11, 6, '#ffd0c0').p(12, 7, '#ff8a6a'); P.l(8, 4, 13, 6, furD);
    P.e(4, 3, 3.2, 3.2, fur); P.e(4, 3, 1.8, 1.8, pink); P.p(1, 1, null).p(2, 0, null);
    P.l(18, 10, 23, 8, '#d8cfb8').l(18, 11, 23, 12, '#c8bfa8');
    rimP(P, furH, [K, '#d8cfb8', '#c8bfa8', '#ffe9a8']); P.outline().tex(scene, 'rr_head');
    P = new Pix(15, 11); const gold = '#ffd76a', goldD = '#b8862b', goldH = '#fff3c0';
    P.r(1, 6, 13, 4, gold); P.t(1, 6, 4, 6, 1, 0, gold); P.t(5, 6, 10, 6, 7, 0, gold); P.t(11, 6, 14, 6, 14, 1, gold);
    P.r(1, 9, 13, 1, goldD); P.r(1, 6, 13, 1, goldH); P.p(1, 0, goldH).p(7, 0, goldH).p(14, 1, goldH);
    P.r(7, 7, 2, 2, '#ff3b3b').p(7, 7, '#ffb0b0'); P.r(3, 7, 1, 2, '#6ff7d0'); P.r(11, 7, 1, 2, '#6ff7d0');
    P.outline().tex(scene, 'rr_crown');
    P = new Pix(7, 14); P.r(1, 0, 5, 9, fur); P.r(4, 0, 2, 9, furS); P.r(2, 8, 3, 4, furS); P.r(1, 12, 5, 1, pink); for (let x = 1; x < 6; x += 2) P.p(x, 13, '#e8e0c8'); rimP(P, furH, [K, '#e8e0c8']); P.outline().tex(scene, 'rr_fleg');
    P = new Pix(10, 14); P.e(5, 4, 4.5, 4.5, fur); P.r(4, 6, 3, 6, furS); P.r(3, 11, 6, 2, pinkS); for (let x = 3; x < 9; x += 2) P.p(x, 13, '#e8e0c8'); rimP(P, furH, [K, '#e8e0c8']); P.outline().tex(scene, 'rr_bleg');
    P = new Pix(6, 6); P.e(2.5, 2.5, 2.5, 2.5, '#b07a8a'); P.p(1, 1, '#d8a0b0').p(4, 4, '#80505e'); P.outline().tex(scene, 'rr_tail');
  }
  // ===== Le Geôlier =====
  {
    const iron = '#5a6280', ironS = '#3a4060', ironD = '#262a40', ironH = '#9aa4c8', ironHH = '#d8e0f4', rust = '#8a4a2a', lea = '#4a2c1a', chain = '#7a7f98', gold = '#c8a040';
    let P = new Pix(10, 13); P.r(0, 0, 10, 13, '#464a60'); for (let y = 0; y < 9; y++) for (let x = (y % 2); x < 10; x += 2) P.p(x, y, '#666c86'); P.r(0, 8, 10, 5, iron); P.r(0, 8, 10, 1, ironH); P.p(3, 10, ironHH); P.outline().tex(scene, 'ge_thigh');
    P = new Pix(13, 14); P.r(1, 0, 8, 10, iron); P.r(1, 0, 1, 10, ironH); P.r(7, 0, 2, 10, ironS); P.p(4, 4, rust).p(5, 6, rust); P.r(1, 9, 11, 5, iron); P.r(1, 9, 11, 1, ironH); P.p(12, 12, iron); P.r(1, 13, 12, 1, ironD); P.outline().tex(scene, 'ge_shin');
    P = new Pix(32, 30);
    P.e(16, 13, 13.5, 12.5, iron); shadeP(P, iron, ironS, (x, y) => x + y * 0.6 > 30);
    P.e(11, 8, 6, 4, ironH); P.l(16, 2, 16, 23, ironH); P.l(17, 3, 17, 23, ironS);
    for (let a = 0; a < 360; a += 30) { const x = 16 + Math.cos(a * D2R) * 11.5, y = 13 + Math.sin(a * D2R) * 10.5; P.p(x, y, ironHH); }
    P.l(9, 15, 10, 21, rust).l(22, 9, 23, 13, rust);
    for (let i = 0; i < 22; i++) { const x = 4 + i, y = 4 + Math.round(i * 0.65); P.p(x, y, i % 2 ? chain : '#a8acc0'); }
    P.r(13, 12, 6, 5, gold); P.r(14, 10, 4, 2, null); P.l(14, 10, 14, 12, '#a08030').l(17, 10, 17, 12, '#a08030').l(14, 9, 17, 9, '#a08030'); P.p(16, 14, K);
    P.e(5, 4, 5.5, 4, iron); P.e(27, 4, 5.5, 4, ironS); P.e(4, 3, 3, 2, ironH); P.t(2, 1, 5, 1, 2, -3, ironH); P.t(26, 1, 29, 1, 29, -3, ironS);
    P.r(3, 23, 26, 4, lea); P.r(3, 23, 26, 1, '#7a4a2a'); P.r(14, 23, 4, 4, ironH); P.r(9, 27, 14, 3, '#3a2a4a'); P.l(9, 29, 22, 29, '#2a1e38');
    P.outline().tex(scene, 'ge_torso');
    P = new Pix(20, 21);
    P.r(3, 4, 14, 15, iron); P.e(10, 5, 7, 3.5, iron); shadeP(P, iron, ironS, (x, y) => x > 13);
    P.r(3, 4, 1, 15, ironH); P.l(4, 2, 10, 1, ironH);
    P.r(9, 9, 9, 3, '#120c0c'); P.r(10, 10, 7, 1, '#ff5a3a'); P.p(12, 10, '#ffd0a0').p(15, 10, '#ffd0a0');
    for (let y = 14; y < 18; y += 2) for (let x = 11; x < 17; x += 2) P.p(x, y, ironD);
    P.l(3, 7, 17, 7, ironS); P.p(5, 9, ironHH).p(5, 15, ironHH);
    P.t(5, 2, 8, 2, 5, -2, ironH); P.t(11, 1, 14, 2, 14, -2, iron);
    P.r(2, 18, 16, 3, ironS); P.r(2, 18, 16, 1, ironH);
    P.outline().tex(scene, 'ge_head');
    P = new Pix(10, 20); P.r(2, 0, 6, 10, iron); P.r(2, 0, 1, 10, ironH); P.r(6, 0, 2, 10, ironS); P.e(5, 10, 3.5, 2, ironH); P.r(1, 11, 8, 5, iron); P.r(1, 11, 8, 1, ironH); P.e(5, 17, 3.8, 2.6, ironS); P.p(3, 16, ironH); P.outline().tex(scene, 'ge_arm');
    P = new Pix(6, 13); P.r(1, 0, 3, 10, '#6a4a2a'); P.r(1, 0, 1, 10, '#8f6a3c'); P.r(0, 9, 6, 4, iron); P.r(0, 9, 6, 1, ironH); P.outline().tex(scene, 'ge_handle');
    P = new Pix(20, 20);
    for (let a = 0; a < 360; a += 45) { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); P.t(10 + c * 6 - s * 2, 10 + s * 6 + c * 2, 10 + c * 6 + s * 2, 10 + s * 6 - c * 2, 10 + c * 9.5, 10 + s * 9.5, a < 180 ? ironS : iron); }
    P.e(10, 10, 6.5, 6.5, ironS); P.e(8.5, 8.5, 4, 4, iron); P.e(7.5, 7.5, 1.5, 1.5, ironH); P.p(7, 7, ironHH); P.l(12, 15, 15, 12, ironD);
    P.outline().tex(scene, 'ge_ball');
    P = new Pix(15, 18); P.e(7, 5, 5.5, 5.5, iron); P.e(7, 5, 3.6, 3.6, null); P.p(4, 2, ironH).p(3, 4, ironH);
    P.l(4, 9, 3, 16, gold).r(1, 15, 3, 1, gold).p(1, 14, gold); P.l(7, 10, 7, 17, '#e0c060').r(7, 16, 3, 1, '#e0c060'); P.l(10, 9, 12, 15, gold).r(12, 14, 2, 2, gold);
    P.outline().tex(scene, 'ge_keys');
  }
  // braseros de l'antre du boss
  {
    const ir = '#3a4060', irH = '#7a84a8', irD = '#1e2234', coal = '#5a1a10', ember = '#ff7a3a';
    let P = new Pix(12, 24); P.r(5, 6, 2, 16, ir); P.r(5, 6, 1, 16, irH); P.r(3, 21, 6, 3, ir); P.r(3, 21, 6, 1, irH);
    P.e(6, 4, 5.5, 2.5, ir); P.r(1, 2, 10, 2, coal); P.p(3, 2, ember).p(7, 2, ember).p(5, 3, '#ffb347'); P.l(1, 4, 10, 4, irH); P.p(2, 6, irD).p(9, 6, irD);
    P.outline().tex(scene, 'brazier');
    P = new Pix(18, 33); P.r(7, 9, 4, 20, ir); P.r(7, 9, 1, 20, irH); P.r(4, 29, 10, 4, ir); P.r(4, 29, 10, 1, irH); P.t(2, 33, 7, 29, 4, 33, ir); P.t(16, 33, 11, 29, 14, 33, ir);
    P.e(9, 6, 8.5, 3.5, ir); P.r(1, 3, 16, 2, coal); [3, 7, 10, 14].forEach(x => P.p(x, 3, ember)); P.l(1, 6, 16, 6, irH);
    P.r(7, 14, 4, 4, '#d8cfb8'); P.p(7, 15, '#0b0a14').p(10, 15, '#0b0a14'); P.r(8, 17, 2, 1, '#8f8670');
    P.t(0, 2, 2, 5, 0, 0, irH); P.t(17, 2, 15, 5, 17, 0, irH);
    P.outline().tex(scene, 'brazierBig');
  }
  // grande porte du château (première salle), fermée et ouverte sur la nuit
  for (const open of [false, true]) {
    const st = '#4e4766', stH = '#7a72a0', stD = '#2e2944', wd = '#5b3b2a', wdH = '#8a5a3a', wdD = '#3a2418', ir = '#3a4060', irH = '#8a94b8';
    const P = new Pix(52, 66), cx = 26;
    // arche de pierre
    for (let y = 0; y < 66; y++) for (let x = 0; x < 52; x++) { const dx = x - cx, dy = y - 24; const out = y >= 24 ? Math.abs(dx) <= 25 : dx * dx + dy * dy <= 25 * 25; if (out) P.p(x, y, st); }
    for (let i = 0; i < 18; i++) { const a = Math.PI + i / 17 * Math.PI, x0 = cx + Math.cos(a) * 22.5, y0 = 24 + Math.sin(a) * 22.5; P.l(cx + Math.cos(a) * 19, 24 + Math.sin(a) * 19, x0, y0, i % 2 ? stD : stH); }
    for (let y = 26; y < 66; y += 6) { P.r(1, y, 5, 1, stD); P.r(46, y, 5, 1, stD); }
    // ouverture
    const inside = (x, y) => { const dx = x - cx, dy = y - 24; return y >= 24 ? Math.abs(dx) <= 19 : dx * dx + dy * dy <= 19 * 19; };
    for (let y = 0; y < 66; y++) for (let x = 0; x < 52; x++) if (inside(x, y)) {
      if (open) { const sky = y < 30 ? (y < 14 ? '#2a1f52' : '#3d2f6e') : y < 46 ? '#2b2450' : '#1a2a2a'; P.p(x, y, sky); }
      else { const plank = Math.floor((x - 7) / 5); P.p(x, y, x === cx || x === cx - 1 ? wdD : (plank % 2 ? wd : '#664430')); if ((x - 7) % 5 === 0) P.p(x, y, wdD); }
    }
    if (open) {
      P.e(34, 12, 3, 3, '#e9f0ff'); P.p(33, 11, '#ffffff'); P.p(14, 8, '#cfc8f0').p(20, 16, '#cfc8f0').p(40, 22, '#cfc8f0');
      P.t(8, 44, 44, 44, 26, 34, '#241c44'); for (let y = 46; y < 66; y++) { const w = (y - 44) * 0.5 + 2; P.r(Math.round(cx - w), y, Math.round(w * 2), 1, '#3ee0b0'); P.r(Math.round(cx - w + 2), y, Math.max(1, Math.round(w * 2 - 4)), 1, '#2a6a5a'); }
      P.r(7, 24, 3, 42, wd); P.r(42, 24, 3, 42, wd); P.r(7, 24, 1, 42, wdH);
    } else {
      [[34, 1], [48, 1], [60, 0]].forEach(([y]) => { for (let x = 7; x < 46; x++) if (inside(x, y)) P.p(x, y, ir); for (let x = 7; x < 46; x += 4) if (inside(x, y)) P.p(x, y, irH); });
      P.e(cx - 5, 44, 2.5, 2.5, irH); P.e(cx - 5, 44, 1.5, 1.5, wdD); P.e(cx + 4, 44, 2.5, 2.5, irH); P.e(cx + 4, 44, 1.5, 1.5, wdD);
      for (let x = 8; x < 45; x++) if (inside(x, 4) || inside(x, 6)) { if (inside(x, 6) && !inside(x, 4)) P.p(x, 6, wdH); }
    }
    P.r(18, 0, 16, 3, stH); P.r(24, 0, 4, 5, '#9ff7e0'); P.p(25, 1, '#ffffff');
    P.outline().tex(scene, open ? 'gateOpen' : 'gate');
  }
  // ombre au sol des boss
  if (!scene.textures.exists('bshadow')) { const t = scene.textures.createCanvas('bshadow', 64, 12), c = t.getContext(); const g = c.createRadialGradient(32, 6, 2, 32, 6, 30); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.save(); c.scale(1, 0.2); c.beginPath(); c.arc(32, 30, 30, 0, 7); c.fill(); c.restore(); t.refresh(); }
}

// ---------- Pantin générique ----------
class Rig {
  constructor(scene, e, scale) {
    this.s = scene; this.e = e; this.sc = scale; this.parts = {}; this.skin = e.skin || (e.kind === 'cuisinier' ? 'cuisinier' : e.kind === 'roi' ? 'roi' : null); this.t = 0; this.prev = null; this.stT = 0; this.ev = {};
    this.c = scene.add.container(e.x, e.body.bottom).setDepth(19);
    this.shadow = scene.add.image(e.x, FLY, 'bshadow').setDepth(9);
    this.p = {};
  }
  sk(key) { const k = key + '@' + this.skin; return this.skin && this.s.textures.exists(k) ? k : key; }
  reskin(skin) { this.skin = skin; this.c.list.forEach(p => { if (p.bkey) p.setTexture(this.sk(p.bkey)); }); }
  add(name, key, ox, oy, dz, tint) { const im = this.s.add.image(0, 0, this.sk(key)); im.bkey = key; im.setOrigin(ox, oy); im.dz = dz; im.base = tint || null; if (tint) im.setTint(tint); this.parts[name] = im; this.c.add(im); return im; }
  sort() { this.c.sort('dz'); }
  set(n, x, y, a = 0, sx = 1, sy = 1) { this.parts[n].setPosition(x, y).setAngle(a).setScale(sx, sy); }
  // pose courante qui glisse vers la pose voulue (mouvements souples), ou saute d'un coup (impact)
  blend(tp, dt, rate = 12) { const k = Math.min(1, dt * rate); for (const n in tp) this.p[n] = this.p[n] === undefined ? tp[n] : lerp(this.p[n], tp[n], k); return this.p; }
  snap(tp) { Object.assign(this.p, tp); }
  frame(dt) {
    const e = this.e;
    if (e.state !== this.prev) { this.onState(this.prev, e.state); this.prev = e.state; this.stT = 0; }
    this.t += dt; this.stT += dt;
    this.c.setPosition(e.x, e.body.bottom + (this.dy || 0)).setScale(this.sc * (e.face || 1), this.sc * (this.sy || 1));
    const air = FLY - e.body.bottom;
    this.shadow.setPosition(e.x, FLY + 1).setScale(this.shW * Math.max(0.4, 1 - air / 160), 1).setAlpha(Math.max(0.2, 1 - air / 140));
    // éclair blanc quand il est touché, rouge quand il prépare une attaque
    const on = e.isTinted, col = e.tintTopLeft, fill = e.tintFill;
    if (on !== this.wasT || col !== this.wasC) { this.wasT = on; this.wasC = col; this.c.list.forEach(p => { if (!p.setTint) return; if (on) { if (fill) p.setTintFill(col); else p.setTint(col); } else if (p.base) p.setTint(p.base); else p.clearTint(); }); }
  }
  onState() { }
  destroy(explode) {
    if (this.dead) return; this.dead = true; this.shadow.destroy();
    if (!explode) { this.c.destroy(); return; }
    // les pièces volent en éclats
    const s = this.s, c = this.c, mat = c.getWorldTransformMatrix();
    c.list.slice().forEach(p => {
      if (!p.texture) return;
      const wx = c.x + p.x * c.scaleX, wy = c.y + p.y * c.scaleY;
      const im = s.add.image(wx, wy, p.texture.key).setOrigin(p.originX, p.originY).setScale(c.scaleX, c.scaleY).setAngle(p.angle * Math.sign(c.scaleX)).setDepth(30).setTintFill(0xffffff);
      s.time.delayedCall(90, () => im.active && im.clearTint());
      s.tweens.add({ targets: im, x: wx + Phaser.Math.Between(-90, 90), y: wy - Phaser.Math.Between(30, 110), angle: im.angle + Phaser.Math.Between(-400, 400), duration: 650, ease: 'Quad.Out', onComplete: () => s.tweens.add({ targets: im, y: FLY + 6, alpha: 0, duration: 700, ease: 'Quad.In', onComplete: () => im.destroy() }) });
    });
    c.destroy();
  }
  // petit nuage de poussière
  dust(x, n = 6) { const s = this.s; if (s.dustFx) s.dustFx.explode(n, x, FLY - 2); }
}

// ---------- Le Bourreau ----------
class BourreauRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 0.8;
    this.add('armB', 'bo_arm', 0.5, 0.06, 0, 0x8a7a80); this.add('thighB', 'bo_thigh', 0.5, 0.05, 1, 0x9a8a90); this.add('shinB', 'bo_shin', 0.4, 0.03, 1, 0x9a8a90);
    this.add('torso', 'bo_torso', 0.5, 0.96, 3); this.add('thighF', 'bo_thigh', 0.5, 0.05, 4); this.add('shinF', 'bo_shin', 0.4, 0.03, 4);
    this.add('head', 'bo_head', 0.45, 0.9, 5); this.add('axe', 'bo_axe', 0.2, 0.05, 6); this.add('armF', 'bo_arm', 0.5, 0.06, 7);
    this.sort(); this.phase = 0; this.lastStep = 0;
  }
  onState(a, b) {
    const e = this.e;
    if (b === 'raise') { Snd.sfx('bo_grunt'); Snd.sfx('bo_chain'); }
    if (b === 'chop') Snd.sfx('bo_whoosh');
    if (a === 'chop' && b === 'rest') this.stuck = 0.45;
    if (b === 'squat') Snd.sfx('bo_grunt');
    if (a === 'squat' && b === 'air') { Snd.sfx('bo_whoosh'); this.dust(e.x, 8); }
    if (a === 'air' && b === 'rest') { this.land = 0.4; this.dust(e.x - 20, 8); this.dust(e.x + 20, 8); }
    if (b === 'intro') this.introT = 0;
    if (a === 'sleep' && this.dy) this.s.tweens.add({ targets: this, dy: 0, duration: 380, ease: 'Quad.In' });
    if (b === 'summon' || b === 'fire') Snd.sfx('bo_laugh');
    if (b === 'dash') { Snd.sfx('bo_whoosh'); this.dust(e.x, 8); }
  }
  update(dt) {
    const e = this.e, b = e.body; this.frame(dt);
    this.stuck = Math.max(0, (this.stuck || 0) - dt); this.land = Math.max(0, (this.land || 0) - dt);
    const vx = Math.abs(b.velocity.x), st = e.state, k = Math.min(1, this.stT / Math.max(0.05, (st === 'raise' ? 0.6 : st === 'squat' ? 0.45 : 0.3)));
    this.phase += vx * dt * 0.16;
    const breath = Math.sin(this.t * 3);
    let tp = { hip: 0, lean: 2, arm: -38, head: 0, fB: -3, fF: 4, lB: 0, lF: 0, axe: -18, sx: 1 };
    if (st === 'walk' || (st === 'intro' && this.stT > 1.1)) {
      const s = Math.sin(this.phase), c = Math.cos(this.phase);
      tp = { hip: -Math.abs(c) * 1.5, lean: 6, arm: -30 + s * 6, head: s * 2, fB: -s * 6, fF: s * 6, lB: Math.max(0, -c) * 3, lF: Math.max(0, c) * 3, axe: -20, sx: 1 };
      const stepNow = Math.floor(this.phase / Math.PI); if (stepNow !== this.lastStep) { this.lastStep = stepNow; Snd.sfx('bo_step'); this.s.cameras.main.shake(60, 0.002); }
    } else if (st === 'intro') {
      // il traîne sa hache puis la lève pour te défier
      const q = Math.min(1, this.stT / 1.0);
      tp = { hip: 2, lean: -8 * q, arm: lerp(-60, 165, q), head: -10 * q, fB: -4, fF: 6, lB: 0, lF: 0, axe: lerp(-10, 20, q), sx: 1 };
      if (!this.laughed && this.stT > 0.7) { this.laughed = true; Snd.sfx('bo_laugh'); }
    } else if (st === 'raise') {
      tp = { hip: 2 * k, lean: -12 * k, arm: lerp(-30, 168, Phaser.Math.Easing.Cubic.Out(k)), head: -8 * k, fB: -7, fF: 7, lB: 0, lF: 0, axe: 25 * k, sx: 1 };
    } else if (st === 'squat') {
      const q = Phaser.Math.Easing.Back.Out(k);
      tp = { hip: 8 * q, lean: 22 * q, arm: lerp(-30, 120, q), head: 10 * q, fB: -6, fF: 6, lB: 0, lF: 0, axe: 30, sx: 1 + 0.06 * q };
    } else if (st === 'air') {
      const up = b.velocity.y < 0;
      tp = { hip: -3, lean: up ? -6 : 10, arm: up ? 175 : 150, head: up ? -8 : 6, fB: -7, fF: 6, lB: up ? 9 : 4, lF: up ? 11 : 5, axe: up ? 30 : 10, sx: up ? 0.94 : 1 };
    } else if (st === 'chop') {
      // arc de cercle rapide du dessus de la tête jusqu'au sol devant lui
      const q = Phaser.Math.Easing.Quadratic.In(Math.min(1, this.stT / 0.16));
      tp = { hip: lerp(2, 6, q), lean: lerp(-12, 26, q), arm: lerp(168, -56, q), head: lerp(-8, 10, q), fB: -9, fF: 10, lB: 0, lF: 0, axe: lerp(25, 5, q), sx: 1 };
    } else if (st === 'sleep' && e.kind === 'roi') {
      // assis sur son trône, l'épée posée sur les genoux
      tp = { hip: 9, lean: -6 + Math.sin(this.t * 1.5) * 1, arm: -78, head: 4, fB: 9, fF: 11, lB: 0, lF: 0, axe: -10, sx: 1 };
    } else if (st === 'summon' || st === 'fire' || st === 'transform') {
      const sh = st === 'transform' ? Math.sin(this.t * 60) * 3 : 0;
      tp = { hip: 3 + sh * 0.3, lean: -14 + sh, arm: 150 + Math.sin(this.t * 12) * 10, head: -16, fB: -8, fF: 8, lB: 0, lF: 0, axe: 20, sx: 1.05 };
    } else if (st === 'dashW' || st === 'dash') {
      tp = { hip: 5, lean: st === 'dash' ? 28 : -6, arm: st === 'dash' ? -100 : 120, head: 6, fB: st === 'dash' ? -12 : -6, fF: st === 'dash' ? 12 : 6, lB: st === 'dash' ? 4 : 0, lF: 0, axe: st === 'dash' ? -10 : 30, sx: 1 };
    } else if (st === 'rest') {
      // lame plantée dans le sol un instant, puis il la relève
      tp = this.stuck > 0 ? { hip: 6, lean: 26, arm: -56, head: 10, fB: -9, fF: 10, lB: 0, lF: 0, axe: 5, sx: 1.04 } : { hip: 3, lean: 12, arm: -55, head: 6, fB: -8, fF: 9, lB: 0, lF: 0, axe: -6, sx: 1 };
    }
    if (this.land > 0) { const q = this.land / 0.4; tp.hip += 7 * q; tp.sx = 1 + 0.12 * q; }
    const p = st === 'chop' || this.stuck > 0.4 || this.land > 0.36 ? (this.snap(tp), this.p) : this.blend(tp, dt, st === 'raise' ? 9 : 14);
    this.sy = 1 / p.sx * (1 + breath * 0.008);
    // jambes (cinématique inverse) : hanches à 20 px du sol
    const hipY = -20 + p.hip, L1 = 9.5, L2 = 10.6;
    const legB = ik2(-3, hipY, -3 + p.fB, -p.lB, L1, L2), legF = ik2(3, hipY, 3 + p.fF, -p.lF, L1, L2);
    this.set('thighB', -3, hipY, legB.a1); this.set('shinB', legB.kx, legB.ky, legB.a2);
    this.set('thighF', 3, hipY, legF.a1); this.set('shinF', legF.kx, legF.ky, legF.a2);
    this.set('torso', 0, hipY + 1, p.lean, p.sx, 1);
    const [nx, ny] = rot(1, -19, p.lean), [sbx, sby] = rot(-6, -16, p.lean), [sfx, sfy] = rot(5, -16, p.lean);
    this.set('head', nx, hipY + 1 + ny, p.head + p.lean * 0.5);
    this.set('armB', sbx, hipY + 1 + sby, p.arm + 8); this.set('armF', sfx, hipY + 1 + sfy, p.arm);
    const [hx, hy] = rot(0, 13, p.arm);
    this.set('axe', sfx + hx, hipY + 1 + sfy + hy, p.arm + p.axe);
  }
}

// ---------- Le Rat-Roi ----------
class RatKingRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 1.2;
    this.tail = [];
    for (let i = 0; i < 9; i++) { const t = this.add('t' + i, 'rr_tail', 0.5, 0.5, 0); t.setScale(1 - i * 0.07); this.tail.push(t); }
    this.add('blB', 'rr_bleg', 0.5, 0.1, 1, 0x9a8a9a); this.add('flB', 'rr_fleg', 0.5, 0.06, 1, 0x9a8a9a);
    this.add('body', 'rr_body', 0.5, 0.55, 3); this.add('cape', 'rr_cape', 0.85, 0.2, 4);
    this.add('blF', 'rr_bleg', 0.5, 0.1, 5); this.add('flF', 'rr_fleg', 0.5, 0.06, 5);
    this.add('head', 'rr_head', 0.2, 0.6, 6); this.add('crown', 'rr_crown', 0.5, 1, 7);
    this.sort(); this.phase = 0; this.nextSq = 1;
  }
  onState(a, b) {
    const e = this.e;
    if (b === 'wind') Snd.sfx('rr_screech');
    if (b === 'charge') Snd.sfx('rr_squeal');
    if (a === 'charge') { this.hitWall = 0.6; Snd.sfx('rr_chomp'); }
    if (b === 'leap') Snd.sfx('rr_chitter');
    if (b === 'summon') Snd.sfx('rr_screech');
    if (a === 'leap') { this.land = 0.35; this.dust(e.x - 26, 8); this.dust(e.x + 26, 8); }
  }
  update(dt) {
    const e = this.e, b = e.body; this.frame(dt);
    this.hitWall = Math.max(0, (this.hitWall || 0) - dt); this.land = Math.max(0, (this.land || 0) - dt);
    const st = e.state, vx = Math.abs(b.velocity.x), t = this.t;
    this.phase += (st === 'charge' ? 22 : vx * 0.12) * dt;
    this.nextSq -= dt; if (this.nextSq <= 0 && (st === 'idle' || st === 'intro')) { this.nextSq = 1.5 + Math.random() * 2; Snd.sfx(Math.random() < 0.5 ? 'rat_squeak' : 'rr_chitter'); }
    let tp = { by: 0, ba: 0, ha: Math.sin(t * 2.2) * 4, ca: Math.sin(t * 1.7) * 4, l0: 0, l1: 0, l2: 0, l3: 0, rear: 0, tw: 1 };
    const s = Math.sin(this.phase);
    if (st === 'wind') {
      const scr = Math.sin(this.stT * 30);
      tp = { by: 4, ba: 9, ha: 16, ca: 8, l0: 30, l1: 22, l2: -30 + scr * 34, l3: 10, rear: 0, tw: 3 };
      if (Math.random() < 0.3) this.dust(e.x + e.face * 30, 1);
    } else if (st === 'charge') {
      tp = { by: -Math.abs(Math.cos(this.phase)) * 4, ba: 6 + s * 3, ha: 12, ca: -22 + s * 8, l0: 50 * s, l1: -50 * s, l2: -55 * s, l3: 55 * s, rear: 0, tw: 2 };
      if (Math.random() < 0.5) this.dust(e.x - e.face * 24, 1);
    } else if (st === 'leap') {
      if (!e.air) tp = { by: 6, ba: 10, ha: 10, ca: 6, l0: 35, l1: 35, l2: 30, l3: 30, rear: 0, tw: 1 };
      else { const a = Phaser.Math.Clamp(b.velocity.y * 0.07, -25, 25); tp = { by: -2, ba: a, ha: a * 0.5, ca: -30, l0: 60, l1: 50, l2: -60, l3: -50, rear: 0, tw: 2 }; }
    } else if (st === 'summon') {
      const q = Phaser.Math.Easing.Back.Out(Math.min(1, this.stT / 0.35));
      tp = { by: 0, ba: -50 * q, ha: -40 * q + Math.sin(t * 40) * 4, ca: -10, l0: 10, l1: 10, l2: -100 * q + Math.sin(t * 18) * 12, l3: -110 * q - Math.sin(t * 18) * 12, rear: q, tw: 4 };
    } else if (vx > 5) {
      tp = { by: -Math.abs(Math.cos(this.phase)) * 2, ba: 0, ha: 4, ca: s * 6, l0: 30 * s, l1: -30 * s, l2: -30 * s, l3: 30 * s, rear: 0, tw: 1 };
    }
    if (this.hitWall > 0) { tp.ha = Math.sin(t * 30) * 14; tp.ba = -6; }
    if (this.land > 0) tp.by += 5 * (this.land / 0.35);
    const p = this.blend(tp, dt, st === 'charge' ? 22 : 12);
    this.sy = 1 + Math.sin(t * 3) * 0.015 - (this.land > 0 ? 0.08 * this.land / 0.35 : 0);
    // le corps pivote autour de l'arrière-train quand il se cabre
    const pivX = -14, pivY = -12, bx0 = 0, by0 = -15 + p.by;
    const [rx, ry] = rot(bx0 - pivX, by0 - pivY, p.ba), bx = pivX + rx, by = pivY + ry;
    this.set('body', bx, by, p.ba);
    const at = (lx, ly) => { const [x, y] = rot(lx, ly, p.ba); return [bx + x, by + y]; };
    const [cx, cy] = at(10, -9); this.set('cape', cx, cy, p.ba + p.ca);
    const [hx, hy] = at(16, -2); this.set('head', hx, hy, p.ba * 0.5 + p.ha);
    const [kx, ky] = rot(5, -7, p.ba * 0.5 + p.ha); this.set('crown', hx + kx, hy + ky, p.ba * 0.5 + p.ha - 12);
    const [f1x, f1y] = at(13, 4), [f2x, f2y] = at(9, 4), [b1x, b1y] = at(-12, 2), [b2x, b2y] = at(-8, 2);
    this.set('flF', f1x, f1y, p.l2); this.set('flB', f2x, f2y, p.l3); this.set('blF', b2x, b2y, p.l0); this.set('blB', b1x, b1y, p.l1);
    // queue : chaîne de segments qui ondule
    let [tx, ty] = at(-20, 2), ang = 180 + p.ba;
    this.tail.forEach((seg, i) => { ang += Math.sin(t * 5 * p.tw * 0.6 + i * 0.7) * (8 + i * 2); tx += Math.cos(ang * D2R) * 3.2; ty += Math.sin(ang * D2R) * 3.2 - 0.6; seg.setPosition(tx, Math.min(ty, -2)); });
  }
}

// ---------- Le Geôlier ----------
class GeolierRig extends Rig {
  constructor(scene, e) {
    super(scene, e, CHAR_SCALE); this.shW = 1.1;
    this.add('armB', 'ge_arm', 0.5, 0.06, 0, 0x8a8aa0); this.add('keys', 'ge_keys', 0.5, 0.05, 0);
    this.add('thighB', 'ge_thigh', 0.5, 0.05, 1, 0x8a8aa0); this.add('shinB', 'ge_shin', 0.4, 0.03, 1, 0x8a8aa0);
    this.add('torso', 'ge_torso', 0.5, 0.96, 3); this.add('thighF', 'ge_thigh', 0.5, 0.05, 4); this.add('shinF', 'ge_shin', 0.4, 0.03, 4);
    this.add('head', 'ge_head', 0.5, 0.92, 5);
    this.chain = this.s.add.graphics(); this.chain.dz = 6; this.c.add(this.chain);
    this.add('handle', 'ge_handle', 0.5, 0.08, 7); this.add('ball', 'ge_ball', 0.5, 0.5, 8); this.add('armF', 'ge_arm', 0.5, 0.06, 9);
    this.sort(); this.phase = 0; this.lastStep = 0; this.ball = { x: 20, y: -10, vx: 0, vy: 0 }; this.spin = 0;
  }
  onState(a, b) {
    const e = this.e;
    if (b === 'swing') Snd.sfx('ge_whirl');
    if (b === 'swingW') Snd.sfx('ge_laugh');
    if (a === 'swingW') { this.smash = 0.45; this.dust(e.x + e.face * 50, 14); }
    if (b === 'keys') Snd.sfx('ge_keys');
    if (a === 'keys') this.throwT = 0.3;
    if (b === 'summon') { Snd.sfx('ge_keys'); Snd.sfx('ge_laugh'); }
    if (a === 'slam' && b === 'idle') { this.land = 0.4; this.dust(e.x - 30, 10); this.dust(e.x + 30, 10); }
    if (b === 'intro') Snd.sfx('ge_laugh');
  }
  update(dt) {
    const e = this.e, b = e.body; this.frame(dt);
    this.smash = Math.max(0, (this.smash || 0) - dt); this.land = Math.max(0, (this.land || 0) - dt); this.throwT = Math.max(0, (this.throwT || 0) - dt);
    const st = e.state, vx = Math.abs(b.velocity.x), t = this.t;
    this.phase += vx * dt * 0.13;
    let tp = { hip: 0, lean: 3, aF: -40, aB: 10, head: 0, fB: -4, fF: 5, lB: 0, lF: 0, sx: 1 };
    let ballMode = 'hang';
    if (vx > 5 && st !== 'slam') {
      const s = Math.sin(this.phase), c = Math.cos(this.phase);
      Object.assign(tp, { hip: -Math.abs(c) * 2, lean: 5, head: s * 2, fB: -s * 7, fF: s * 7, lB: Math.max(0, -c) * 3, lF: Math.max(0, c) * 3, aB: 10 - s * 12 });
      const stepNow = Math.floor(this.phase / Math.PI); if (stepNow !== this.lastStep) { this.lastStep = stepNow; Snd.sfx('ge_clank'); this.s.cameras.main.shake(70, 0.003); }
    }
    if (st === 'swing') { tp.aF = 170; ballMode = 'whirl'; }
    else if (st === 'swingW') { const q = Math.min(1, this.stT / 0.5); Object.assign(tp, { aF: lerp(170, 140, q), lean: -10 * q, head: -8 * q, hip: 2 * q }); ballMode = 'back'; }
    else if (st === 'keys') { const q = Math.min(1, this.stT / 0.4); Object.assign(tp, { aB: lerp(10, 160, q), lean: -8 * q }); }
    else if (st === 'slam') { if (!e.air) Object.assign(tp, { hip: 9, lean: 18, aF: 60, aB: 60, sx: 1.06 }); else Object.assign(tp, { hip: -3, lean: -4, aF: 160, aB: 160, lB: 10, lF: 12, sx: 0.95 }); }
    else if (st === 'summon') Object.assign(tp, { aB: 175 + Math.sin(t * 20) * 6, lean: -10, head: -12 });
    else if (st === 'intro') { const q = Math.min(1, this.stT / 1.2); Object.assign(tp, { aB: 175 * q, head: -12 * q, lean: -6 * q }); }
    if (this.smash > 0) { const q = this.smash / 0.45; Object.assign(tp, { aF: -95, lean: 20 * q + 6, hip: 4 * q, head: 8 }); ballMode = 'smash'; }
    if (this.throwT > 0) Object.assign(tp, { aB: -90, lean: 14 });
    if (this.land > 0) { const q = this.land / 0.4; tp.hip += 9 * q; tp.sx = 1 + 0.14 * q; }
    const p = (this.smash > 0.4 || this.land > 0.36) ? (this.snap(tp), this.p) : this.blend(tp, dt, 11);
    this.sy = 1 / p.sx * (1 + Math.sin(t * 2.5) * 0.01);
    const hipY = -24 + p.hip, L1 = 12, L2 = 12.8;
    const legB = ik2(-4, hipY, -4 + p.fB, -p.lB, L1, L2), legF = ik2(4, hipY, 4 + p.fF, -p.lF, L1, L2);
    this.set('thighB', -4, hipY, legB.a1); this.set('shinB', legB.kx, legB.ky, legB.a2);
    this.set('thighF', 4, hipY, legF.a1); this.set('shinF', legF.kx, legF.ky, legF.a2);
    this.set('torso', 0, hipY + 1, p.lean, p.sx, 1);
    const ty = hipY + 1, [nx, ny] = rot(0, -26, p.lean), [sbx, sby] = rot(-9, -22, p.lean), [sfx, sfy] = rot(8, -22, p.lean);
    this.set('head', nx, ty + ny, p.head + p.lean * 0.4);
    this.set('armB', sbx, ty + sby, p.aB); this.set('armF', sfx, ty + sfy, p.aF);
    const [kx, ky] = rot(0, 17, p.aB); this.set('keys', sbx + kx, ty + sby + ky, Math.sin(t * 4) * 12 + (st === 'summon' ? Math.sin(t * 30) * 20 : 0));
    const [hx, hy] = rot(0, 17, p.aF), hax = sfx + hx, hay = ty + sfy + hy; this.set('handle', hax, hay, p.aF);
    const [tx2, ty2] = rot(0, 11, p.aF), tipx = hax + tx2, tipy = hay + ty2;
    // boule et chaîne
    const B = this.ball, R = 26;
    if (ballMode === 'whirl') { this.spin += dt * 13; B.x = tipx + Math.cos(this.spin) * R; B.y = tipy - 6 + Math.sin(this.spin) * R * 0.45; B.vx = 0; B.vy = 0; if (Math.floor(this.spin / 6.283) !== this.spinN) { this.spinN = Math.floor(this.spin / 6.283); Snd.sfx('ge_whirl'); } }
    else if (ballMode === 'back') { B.x = lerp(B.x, -30, Math.min(1, dt * 8)); B.y = lerp(B.y, -6, Math.min(1, dt * 8)); }
    else if (ballMode === 'smash') { B.x = lerp(B.x, 42, Math.min(1, dt * 30)); B.y = lerp(B.y, -7, Math.min(1, dt * 30)); B.vx = 0; B.vy = 0; }
    else {
      B.vy += 500 * dt; B.vx *= 0.985; B.vy *= 0.985; B.x += B.vx * dt; B.y += B.vy * dt;
      const dx = B.x - tipx, dy = B.y - tipy, d = Math.hypot(dx, dy); if (d > R) { const k = (d - R) / d; B.x -= dx * k; B.y -= dy * k; B.vx -= dx * k / dt * 0.5; B.vy -= dy * k / dt * 0.5; }
      if (B.y > -7) { B.y = -7; B.vy = 0; }
    }
    this.parts.ball.setPosition(B.x, B.y).setAngle(t * (ballMode === 'whirl' ? 600 : 20));
    const g = this.chain; g.clear(); const n = 9;
    for (let i = 1; i < n; i++) { const q = i / n, sag = ballMode === 'hang' ? Math.sin(q * Math.PI) * 4 : 0, x = lerp(tipx, B.x, q), y = lerp(tipy, B.y, q) + sag; g.fillStyle(i % 2 ? 0x7a7f98 : 0xb0b4c8, 1).fillRect(x - 1, y - 1, 2, 2); }
  }
}

function makeBossRig(scene, e) { if (typeof BOSS3_RIGS !== 'undefined' && BOSS3_RIGS[e.kind]) return new BOSS3_RIGS[e.kind](scene, e); return (e.kind === 'bourreau' || e.kind === 'cuisinier' || e.kind === 'roi') ? new BourreauRig(scene, e) : e.kind === 'ratroi' ? new RatKingRig(scene, e) : new GeolierRig(scene, e); }

// ---------- Tenues des boss selon le décor ----------
function makeBossSkins(scene) {
  const K = '#0b0a14';
  const weapon = (key, fn) => { const P = new Pix(22, 38); fn(P); P.outline().tex(scene, key); };
  const R2 = (src, dst, ramp, extra, keep = true) => rampTex(scene, src, dst, ramp, keep, extra);
  // Le Boucher (cuisines)
  R2('bo_thigh', 'bo_thigh@boucher', ['#1a1210', '#3a2a22', '#5a4434', '#7a5a44']); R2('bo_shin', 'bo_shin@boucher', ['#140c0a', '#2a1c16', '#4a3428', '#6a4a38']);
  R2('bo_torso', 'bo_torso@boucher', ['#5a3a34', '#8a6a5e', '#b49488', '#dcc0b2'], (P) => { P.r(6, 9, 14, 13, '#e8e0d0'); P.r(6, 9, 14, 1, '#ffffff'); P.l(8, 2, 6, 9, '#e8e0d0'); P.l(18, 2, 20, 9, '#e8e0d0'); [[9, 13], [14, 16], [11, 19], [16, 12], [8, 18]].forEach(([x, y]) => { P.p(x, y, '#8a1a2a'); P.p(x + 1, y, '#6a1020'); }); });
  { const P = new Pix(16, 18), sk = '#b49488', skS = '#8a6a64'; P.e(9, 10, 6, 6.5, sk); shadeP(P, sk, skS, (x, y) => x > 11 || y > 13); P.r(9, 9, 2, 1, '#ff3b3b').r(12, 9, 2, 1, '#ff3b3b'); P.l(8, 7, 11, 8, '#3a2a22').l(12, 8, 14, 7, '#3a2a22'); P.l(10, 13, 14, 13, '#3a1a1a'); P.p(5, 6, '#d8bcae'); P.r(3, 15, 12, 3, '#8a6a64'); P.outline().tex(scene, 'bo_head@boucher'); }
  weapon('bo_axe@boucher', P => { P.r(3, 0, 3, 20, '#4a2e1a'); P.r(3, 0, 1, 20, '#6a4a2a'); P.r(2, 18, 18, 18, '#9aa2c4'); P.r(2, 18, 18, 1, '#e6ebfa'); P.r(19, 18, 1, 18, '#e6ebfa'); P.e(15, 22, 1.5, 1.5, null); [[8, 30], [12, 33], [16, 27]].forEach(([x, y]) => P.p(x, y, '#7a1a2a')); });
  // Le Maître d'Armes (appartements)
  R2('bo_thigh', 'bo_thigh@duc', ['#1a0e22', '#3a1e4a', '#5a2e6e', '#7a4a8a']); R2('bo_shin', 'bo_shin@duc', ['#0e0a10', '#1e1620', '#3a2a3e', '#5a4a5e']);
  R2('bo_torso', 'bo_torso@duc', ['#2a0e2e', '#4a1e52', '#6a2e72', '#8a4a92'], (P) => { for (let y = 5; y < 19; y += 3) P.p(13, y, '#ffd76a'); P.l(13, 2, 13, 19, '#d4a640'); P.r(2, 19, 22, 2, '#d4a640'); });
  R2('bo_arm', 'bo_arm@duc', ['#2a0e2e', '#4a1e52', '#c8a898', '#e8d0c0']);
  { const P = new Pix(16, 18); P.e(9, 10, 5, 5.5, '#e0c8b8'); P.r(10, 9, 2, 1, '#1a1a2a').r(13, 9, 2, 1, '#1a1a2a'); P.l(9, 13, 15, 12, '#3a2a2a'); P.e(8, 5, 8, 2.5, '#2a1030'); P.r(4, 1, 9, 4, '#2a1030'); P.l(4, 2, 0, -2, '#e8e0ff'); P.l(5, 1, 1, -3, '#c8c0e8'); P.r(4, 4, 9, 1, '#d4a640'); P.r(3, 15, 12, 3, '#4a1e52'); P.r(7, 15, 4, 2, '#f2f5ff'); P.outline().tex(scene, 'bo_head@duc'); }
  weapon('bo_axe@duc', P => { P.r(3, 0, 3, 6, '#4a2e1a'); P.r(0, 6, 9, 2, '#d4a640'); P.r(3, 8, 3, 30, '#c8d0e8'); P.r(3, 8, 1, 30, '#ffffff'); P.l(5, 8, 5, 37, '#8a94b8'); P.p(4, 37, '#e6ebfa'); P.e(4.5, 1, 2, 1.5, '#ffd76a'); });
  // Le Champion Noir (salle du trône)
  for (const k of ['bo_thigh', 'bo_shin', 'bo_arm']) R2(k, k + '@champion', ['#08060c', '#16121e', '#2a2436', '#4a4058', '#d4a640']);
  R2('bo_torso', 'bo_torso@champion', ['#08060c', '#16121e', '#2a2436', '#4a4058', '#d4a640'], (P) => { P.e(13, 9, 4, 3, '#2a2436'); P.p(13, 9, '#ff3b3b'); });
  { const P = new Pix(16, 18), b = '#16121e'; P.e(9, 10, 6, 6, b); P.r(3, 10, 12, 6, b); P.r(9, 9, 6, 2, '#ff3b3b'); P.p(11, 9, '#ffc0b0'); P.t(4, 6, 6, 4, 0, -2, '#d4a640'); P.t(13, 5, 15, 7, 16, -2, '#d4a640'); P.r(3, 15, 12, 3, '#2a2436'); P.l(3, 7, 14, 7, '#4a4058'); P.outline().tex(scene, 'bo_head@champion'); }
  R2('bo_axe', 'bo_axe@champion', ['#08060c', '#2a2436', '#4a4058', '#8a7a9a', '#d4a640']);
  // Le Cuisinier (méga boss des cuisines)
  R2('bo_thigh', 'bo_thigh@cuisinier', ['#2a2a30', '#5a5a64', '#8a8a96', '#c8c8d0']); R2('bo_shin', 'bo_shin@cuisinier', ['#1a1210', '#3a2a22', '#5a4434', '#7a5a44']);
  { const P = new Pix(26, 23), w = '#e8e0d0', wS = '#b8b0a8', ap = '#c8c0b8';
    P.e(13, 12, 12, 10, w); shadeP(P, w, wS, (x, y) => x * 0.5 + y > 20 || x > 21); for (let y = 4; y < 18; y += 4) { P.p(9, y, '#3a3a4a'); P.p(17, y, '#3a3a4a'); }
    P.r(5, 12, 16, 11, ap); P.r(5, 12, 16, 1, '#ffffff'); P.l(5, 12, 9, 4, ap); P.l(21, 12, 17, 4, ap); [[8, 16], [15, 19], [12, 14], [18, 17]].forEach(([x, y]) => { P.p(x, y, '#c8501a'); P.p(x + 1, y, '#8a3a1a'); });
    P.r(2, 21, 22, 2, '#3a2a22'); P.outline().tex(scene, 'bo_torso@cuisinier'); }
  R2('bo_arm', 'bo_arm@cuisinier', ['#a89890', '#c8c0b8', '#e8e0d0', '#ffffff'], (P) => { P.e(3.5, 13.5, 3, 2.5, '#d8a898'); });
  { const P = new Pix(18, 26), sk = '#e0a890'; P.e(9, 18, 6.5, 6, sk); P.e(12, 20, 2, 1.5, '#ff8a8a'); P.p(10, 16, K).p(13, 16, K); P.p(10, 15, '#ff3b3b'); P.l(7, 20, 16, 20, '#4a2a1a'); P.l(6, 21, 9, 22, '#4a2a1a'); P.l(16, 21, 13, 22, '#4a2a1a');
    P.r(4, 6, 11, 8, '#f2f5ff'); P.e(9, 5, 7, 4, '#f2f5ff'); P.e(5, 6, 3, 3, '#f2f5ff'); P.e(13, 5, 3, 3, '#f2f5ff'); P.r(4, 11, 11, 2, '#c8cde0'); P.p(6, 3, '#ffffff'); P.r(2, 23, 14, 3, '#e8e0d0'); P.outline().tex(scene, 'bo_head@cuisinier'); }
  weapon('bo_axe@cuisinier', P => { P.r(3, 0, 3, 26, '#6a4a2a'); P.r(3, 0, 1, 26, '#8f6a3c'); P.e(8, 30, 7, 5, '#9aa2c4'); P.e(8, 29, 5, 3, '#ff7a2a'); P.e(7, 28, 2, 1, '#ffe9a8'); P.r(5, 25, 2, 3, '#9aa2c4'); });
  // Le Roi Noir : chevalier en armure noire (plumet rouge, comme toi) puis démon
  for (const k of ['bo_thigh', 'bo_shin', 'bo_arm']) R2(k, k + '@roi', ['#08060c', '#1a1624', '#2e2840', '#4a4260', '#8a84a8']);
  R2('bo_torso', 'bo_torso@roi', ['#08060c', '#1a1624', '#2e2840', '#4a4260', '#8a84a8'], (P) => { P.r(9, 8, 8, 14, '#7a1020'); P.r(9, 8, 8, 1, '#c8302a'); P.t(11, 12, 15, 12, 13, 16, '#d4a640'); });
  { const P = new Pix(16, 18), b = '#1a1624'; P.e(9, 11, 6, 6.5, b); P.e(7, 9, 3, 3, '#2e2840'); P.r(4, 10, 11, 2, '#0b0a14'); P.r(10, 10, 4, 1, '#ff3b3b'); P.r(7, 0, 3, 5, '#e8553a'); P.r(6, 1, 1, 4, '#c8302a'); P.p(9, 0, '#ff8a6a'); P.r(3, 15, 12, 3, '#2e2840'); P.outline().tex(scene, 'bo_head@roi'); }
  weapon('bo_axe@roi', P => { P.r(3, 0, 3, 6, '#2a1a1a'); P.r(0, 6, 9, 2, '#4a4260'); P.p(0, 6, '#ff3b3b').p(8, 6, '#ff3b3b'); P.r(2, 8, 5, 28, '#1a1624'); P.r(3, 8, 1, 28, '#5a5278'); P.t(2, 36, 7, 36, 4.5, 38, '#1a1624'); P.l(4, 10, 4, 34, '#8a1a2a'); });
  const dem = ['#1a0408', '#4a0a12', '#7a1a1a', '#b83a2a', '#ff7a3a'];
  for (const k of ['bo_thigh', 'bo_shin', 'bo_arm']) R2(k, k + '@demon', dem);
  R2('bo_torso', 'bo_torso@demon', dem, (P) => { P.l(8, 6, 11, 14, '#ffb347'); P.l(17, 5, 15, 12, '#ffb347'); P.e(13, 10, 2, 2, '#ffe9a8'); P.t(0, 2, 5, 0, -6, -10, '#2a0408'); P.t(26, 2, 21, 0, 32, -10, '#2a0408'); });
  { const P = new Pix(18, 20), s = '#7a1a1a'; P.e(9, 12, 6.5, 6.5, s); shadeP(P, s, '#4a0a12', (x, y) => x > 12 || y > 15); P.t(4, 8, 7, 7, 0, -1, '#e8e0c8'); P.t(12, 7, 15, 8, 18, -1, '#e8e0c8'); P.r(9, 11, 2, 2, '#ffe9a8').r(13, 11, 2, 2, '#ffe9a8'); P.p(9, 11, '#ff3b3b').p(13, 11, '#ff3b3b'); P.l(8, 16, 15, 16, '#1a0408'); for (let x = 9; x < 15; x += 2) P.p(x, 16, '#ffffff'); P.r(3, 17, 12, 3, '#4a0a12'); P.outline().tex(scene, 'bo_head@demon'); }
  weapon('bo_axe@demon', P => { P.r(3, 0, 3, 6, '#2a1a1a'); P.r(0, 6, 9, 2, '#7a1a1a'); P.r(2, 8, 5, 28, '#ff7a2a'); P.r(3, 8, 2, 28, '#ffe9a8'); P.t(2, 36, 7, 36, 4.5, 38, '#ff7a2a'); for (let y = 10; y < 34; y += 5) { P.p(1, y, '#ffb347'); P.p(7, y + 2, '#ffb347'); } });
  // Le Rat-Savant (bibliothèque)
  R2('rr_cape', 'rr_cape@savant', ['#0a1430', '#1a2a5a', '#2a4a8a', '#c8d0e8', '#ffffff']);
  R2('rr_head', 'rr_head@savant', ['#2c2232', '#3e3142', '#5b4a5e', '#806a86', '#d98a9a'], (P) => { P.e(11, 7, 2.6, 2.6, null); P.l(8, 7, 14, 7, '#d4a640'); P.e(11, 7, 2.6, 2.4, '#d4a640'); P.e(11, 7, 1.6, 1.4, '#a8d8ff'); P.p(11, 7, '#ff3b3b'); });
  { const P = new Pix(15, 11); P.r(2, 6, 11, 4, '#1a1a2a'); P.t(0, 6, 14, 6, 7, 3, '#1a1a2a'); P.r(0, 4, 15, 2, '#1a1a2a'); P.r(0, 4, 15, 1, '#3a3a5a'); P.l(13, 5, 14, 10, '#d4a640'); P.p(14, 10, '#ffd76a'); P.outline().tex(scene, 'rr_crown@savant'); }
  // Le Gardien des Archives (bibliothèque) et le Capitaine de la Garde (appartements)
  const bronze = ['#1a1008', '#3a2a14', '#6a4a24', '#a87a3a', '#e8c070'], crim = ['#140608', '#3a1018', '#6a1e2a', '#a8404a', '#e8a0a0'];
  for (const k of ['ge_thigh', 'ge_shin', 'ge_torso', 'ge_head', 'ge_arm']) { R2(k, k + '@archives', bronze); R2(k, k + '@garde', crim); }
  { const P = new Pix(20, 20); P.r(2, 4, 16, 12, '#5a1a2a'); P.r(2, 4, 16, 1, '#8a2a3a'); P.r(16, 5, 2, 10, '#e8d8a8'); for (let y = 6; y < 15; y += 2) P.l(16, y, 17, y, '#c8b888'); P.r(7, 7, 6, 6, '#d4a640'); P.e(10, 10, 2, 2, '#ff3b3b'); P.r(2, 6, 16, 1, '#3a0a1a'); P.r(2, 13, 16, 1, '#3a0a1a'); P.outline().tex(scene, 'ge_ball@archives'); }
  { const P = new Pix(15, 18); P.l(7, 0, 4, 16, '#e8e0ff'); P.l(8, 0, 5, 14, '#c8c0e8'); P.l(9, 1, 6, 12, '#a8a0d0'); P.l(4, 16, 3, 17, '#1a1a2a'); P.r(8, 12, 6, 5, '#1a1a2a'); P.r(9, 12, 4, 1, '#3a3a5a'); P.outline().tex(scene, 'ge_keys@archives'); }
  // trône du Roi Noir
  { const P = new Pix(40, 56), b = '#16121e', bH = '#2e2840', r = '#7a1020';
    P.r(6, 10, 28, 30, b); P.r(6, 10, 2, 30, bH); for (let x = 6; x < 34; x += 5) P.t(x, 10, x + 4, 10, x + 2, 0 + (x % 3) * 2, b); P.t(16, 10, 24, 10, 20, -2, bH);
    P.r(10, 14, 20, 24, r); P.r(10, 14, 20, 1, '#a8283a'); P.r(2, 36, 36, 6, b); P.r(2, 36, 36, 1, bH); P.r(4, 42, 4, 14, b); P.r(32, 42, 4, 14, b); P.r(8, 42, 24, 4, b);
    P.t(0, 36, 4, 36, 0, 26, bH); P.t(40, 36, 36, 36, 40, 26, bH); P.e(20, 6, 2, 2, '#ff3b3b');
    P.outline().tex(scene, 'throne'); }
  // ragoût brûlant du Cuisinier, flaque, colonne de feu du démon
  { const P = new Pix(10, 10); P.e(5, 5, 4, 4, '#c8401a'); P.e(4, 4, 2, 2, '#ff9a3a'); P.r(3, 3, 1, 1, '#ffe08a'); P.r(6, 6, 2, 1, '#7a2010'); P.outline().tex(scene, 'stew'); }
  { const P = new Pix(10, 10); P.e(5, 5, 4, 4, '#3a0a10'); P.e(5, 5, 3, 3, '#ff3b2a'); P.e(4, 4, 1, 1, '#ffd08a'); P.outline().tex(scene, 'fireball'); }
  { const P = new Pix(26, 6); P.e(13, 4, 12, 2, '#9a2a10'); P.e(12, 3, 9, 1, '#e0601a'); P.r(8, 3, 3, 1, '#ffb04a'); P.r(16, 4, 2, 1, '#ffb04a'); P.tex(scene, 'puddle'); }
  { const P = new Pix(14, 40); P.t(1, 40, 13, 40, 7, 0, '#c81a10'); P.t(3, 40, 11, 40, 7, 8, '#ff6a1a'); P.t(5, 40, 9, 40, 7, 20, '#ffd04a'); P.tex(scene, 'fireb'); }
}
