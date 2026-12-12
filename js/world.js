// Roque Castel — sauvegarde, données, génération des étages, commandes
'use strict';
// Rendu haute définition : le jeu est dessiné en 540 de haut « logiques », mais le canevas
// est RES fois plus grand sur les écrans fins (téléphones, grands écrans) → textes et chiffres nets
const RES = (() => { const ph = Math.min(window.innerWidth || 960, window.innerHeight || 540) * (window.devicePixelRatio || 1); return ph >= 860 ? 2 : 1; })();
function uiCam(scene) { scene.cameras.main.setOrigin(0, 0).setZoom(RES); return scene.scale.width / RES; }
const LW = scene => scene.scale.width / RES;
(function crispText() {
  // chaque texte est rendu à la taille réelle de l'écran (zoom de la caméra compris)
  const T = Phaser.GameObjects.Text.prototype, F = Phaser.GameObjects.GameObjectFactory.prototype;
  const auto = s => { const z = s && s.cameras && s.cameras.main ? s.cameras.main.zoom : 1; return Math.min(6, Math.max(1, Math.ceil(z - 0.05))); };
  const setRes = T.setResolution;
  T.setResolution = function (v) { return setRes.call(this, Math.max(v || 1, auto(this.scene))); };
  const ft = F.text; F.text = function (x, y, t, st) { const o = ft.call(this, x, y, t, st); o.setResolution(1); return o; };
})();
const TS = 16, RH = 15, FL = 12, FLY = 192, CHAR_SCALE = 1.3, FONT = '"Pixelify Sans", monospace', TFONT = '"Cinzel", Georgia, serif';

// ---------- Sauvegarde navigateur ----------
const SAVE_KEY = 'roque-castel-save-v1';
// Pouvoirs disponibles dès le début ; les autres se débloquent avec les âmes des boss
const BASE_POWERS = ['coeur', 'force', 'vif', 'roulade', 'double', 'aimant', 'longue', 'dague', 'dbl'];
const Save = {
  data: null,
  fresh() { return { souls: 0, unlocked: BASE_POWERS.slice(), coins: 0, deaths: 0, lastDeath: null, best: 0, kills: 0, wins: 0, pending: [], run: null, sound: true, intro: false }; },
  load() {
    try { this.data = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { this.data = null; }
    this.data = Object.assign(this.fresh(), this.data || {});
    if (!Array.isArray(this.data.unlocked)) this.data.unlocked = BASE_POWERS.slice();
    if (typeof fixColiseeSave === 'function') fixColiseeSave(this.data, true);
    return this.data;
  },
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { } },
  reset() { const s = this.data.sound; this.data = this.fresh(); this.data.sound = s; this.save(); }
};

// ---------- Hasard reproductible ----------
function hashStr(...a) { let h = 2166136261 >>> 0; for (const v of a) { const s = String(v); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= 124; h = Math.imul(h, 16777619); } return h >>> 0; }
const rngOf = (...a) => seeded(hashStr(...a));
const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
const pick = (R, arr) => arr[Math.floor(R() * arr.length)];
function shuffle(R, arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
const DIRS = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }, OPP = { L: 'R', R: 'L', U: 'D', D: 'U' };

// ---------- Améliorations ----------
const UPG = {
  coeur: { n: 'Cœur de pierre', d: '+1 cœur maximum', p: 30, stack: 1, c: 0xff5a6e },
  force: { n: 'Lame affûtée', d: '+50 % de dégâts', p: 35, stack: 1, c: 0xffb347 },
  vif: { n: 'Poignet vif', d: 'Attaques 30 % plus rapides', p: 30, c: 0xffd76a },
  roulade: { n: 'Bottes du fuyard', d: 'Roulade plus longue et plus fréquente', p: 25, c: 0x7fd6ff },
  double: { n: 'Ailes de chauve-souris', d: 'Double saut : saute une 2e fois en l\'air', p: 45, c: 0xc98fff },
  accroche: { n: 'Gantelets griffus', d: 'Accroche aux murs et saut mural', p: 40, c: 0xc98fff, s: 2 },
  lame: { n: 'Lame spectrale', d: 'Le 3e coup lance une lame fantôme', p: 50, c: 0x7fd6ff, s: 2 },
  aimant: { n: 'Bourse du voleur', d: '+50 % de pièces, les attire', p: 20, c: 0xffd76a },
  longue: { n: 'Épée longue', d: 'Arme : plus de portée et de dégâts, plus lente', p: 40, weapon: 1, c: 0xdfe4f5 },
  dague: { n: 'Dague rapide', d: 'Arme : courte mais très rapide', p: 35, weapon: 1, c: 0xdfe4f5 },
  dbl: { n: 'Double lame', d: 'Tes coups frappent aussi derrière toi', p: 40, c: 0xff8a5a },
  lasso: { n: 'Lasso', d: '2e arme : frappe de loin, repousse loin (sauf boss). Bouton Action pour changer', p: 40, c: 0xd9a066, s: 3 },
  orbes: { n: 'Orbes arcaniques', d: 'Deux orbes tournent autour de toi et blessent', p: 55, w: 0.6, c: 0xb05cff, s: 3 },
  bouclier: { n: "Bouclier d'âme", d: 'Prend un coup à ta place, revient à chaque étage', p: 45, w: 0.8, c: 0x7fd6ff, s: 3 },
  seconde: { n: 'Seconde chance', d: 'Une fois par partie, tu te relèves avec 2 cœurs', p: 60, w: 0.35, c: 0x6ff7d0, s: 5 },
  // v0.12 : inspirés des grands roguelikes, à la sauce du château
  feu: { n: 'Lame ardente', d: 'Tes coups enflamment les ennemis (brûlure 3 s)', p: 40, c: 0xff7a2a },
  crit: { n: 'Œil du bourreau', d: '+10 % de chances de coup critique (dégâts x2)', p: 35, c: 0xff3b3b },
  epines: { n: 'Armure à épines', d: 'Quand tu es touché, des épines blessent tout autour', p: 35, c: 0xb0b8d0 },
  pieds: { n: 'Bottes de plume', d: 'Tu cours 20 % plus vite', p: 25, c: 0xc9f0ff },
  ruee: { n: 'Charge du chevalier', d: 'Ta roulade blesse les ennemis traversés', p: 40, c: 0x7fd6ff },
  givre: { n: 'Lame de givre', d: '1 coup sur 4 gèle l\'ennemi un instant (pas les boss)', p: 45, c: 0x9fdcff, s: 2 },
  rage: { n: 'Rage du dernier cœur', d: 'Avec 1 seul cœur, tes dégâts doublent', p: 35, c: 0xff4a5a, s: 2 },
  plume: { n: 'Plume de corbeau', d: '+1 saut en l\'air (s\'ajoute aux ailes)', p: 40, c: 0x8a7ab0, s: 2 },
  foudre: { n: 'Éclair en chaîne', d: 'Tous les 4 coups, la foudre frappe 3 ennemis proches', p: 50, c: 0xfff07a, s: 3 },
  vampire: { n: 'Soif du vampire', d: 'Tous les 12 ennemis vaincus, tu regagnes 1 cœur', p: 50, w: 0.7, c: 0xc0304a, s: 3 },
  poudre: { n: 'Poudre noire', d: 'Ta roulade laisse une charge qui explose derrière toi', p: 45, c: 0xffa040, s: 3 },
  pacte: { n: 'Pacte de sang', d: 'Dégâts x2, mais 1 cœur maximum en moins', p: 30, w: 0.6, c: 0x8a1020, s: 3 },
  hache: { n: 'Hache du bourreau', d: 'Arme : très lente, mais frappe très fort', p: 45, weapon: 1, c: 0xdfe4f5, s: 3 },
  familier: { n: 'Chauve-souris familière', d: 'Une petite chauve-souris te suit et tire sur les ennemis', p: 55, w: 0.6, c: 0xb05cff, s: 4 },
  voile: { n: 'Voile de la Veilleuse', d: 'Après un coup reçu, tu restes intouchable 2 fois plus longtemps', p: 40, c: 0x6ff7d0, s: 4 },
  faux: { n: 'Faux du fossoyeur', d: 'Arme : très longue portée, chaque ennemi vaincu a 1 chance sur 8 de rendre un cœur', p: 50, weapon: 1, c: 0xdfe4f5, s: 4 },
  // v0.16 : pouvoirs à réveiller avec les âmes
  elan: { n: 'Élan du chevalier', d: 'Juste après une roulade, ton prochain coup fait double dégâts', p: 35, c: 0x7fd6ff, s: 2 },
  eclipse: { n: 'Lune noire', d: 'Toutes les 8 secondes, ton prochain coup frappe 3 fois plus fort', p: 45, c: 0x9a7aff, s: 3 },
  nova: { n: 'Nova d\'âme', d: 'Quand tu es touché, une vague d\'âme blesse tous les ennemis de la salle', p: 45, c: 0x6ff7d0, s: 3 },
  echo: { n: 'Écho fantôme', d: 'Un fantôme répète chacun de tes coups juste après toi (moitié des dégâts)', p: 55, w: 0.7, c: 0xb8a8ff, s: 4 },
  cristal: { n: 'Cœur de cristal', d: '+2 cœurs maximum', p: 60, w: 0.5, c: 0xff8aa8, s: 4 },
  pillard: { n: 'Pillard des gardiens', d: 'Chaque boss vaincu laisse aussi un pouvoir', p: 70, w: 0.35, c: 0xffd76a, s: 5 },
  // v0.15 : nouveaux pouvoirs de base (pas besoin d'âmes)
  saut: { n: 'Bottes à ressort', d: 'Tu sautes plus haut', p: 25, c: 0x9fe8a0 },
  planeur: { n: 'Cape de planeur', d: 'Garde le saut appuyé en tombant pour planer doucement', p: 30, c: 0x8a9aff },
  grimoire: { n: 'Grimoire de feu', d: 'Ton 3e coup lance une boule de feu devant toi', p: 40, c: 0xff8a3a },
  sceau: { n: 'Sceau de givre', d: 'Ta roulade projette 3 éclats de glace qui gèlent (pas les boss)', p: 40, c: 0x9fdcff },
  aura: { n: 'Aura sacrée', d: 'Un cercle doré brûle doucement les ennemis tout près de toi', p: 40, c: 0xffd76a },
  marteau: { n: 'Marteau du ciel', d: 'Rebondir sur un ennemi crée une onde de choc autour', p: 35, c: 0xdfe4f5 },
  regen: { n: 'Flamme de vie', d: 'Chaque salle nettoyée a 1 chance sur 4 de rendre 1 cœur', p: 40, w: 0.8, c: 0x6ff7a0 },
  chance: { n: 'Trèfle du pendu', d: '+5 % de coups critiques et +25 % de pièces', p: 25, c: 0x6fd76a },
  combo: { n: 'Lame dansante', d: 'Plus ton combo monte, plus tu frappes fort (jusqu\'à +50 %)', p: 35, c: 0xff9ad0 },
  lance: { n: 'Lance du garde', d: 'Arme : longue portée, vitesse moyenne', p: 35, weapon: 1, c: 0xdfe4f5 },
  lune: { n: 'Rosée de lune', d: 'Tes fioles de sang rendent 2 cœurs au lieu d\'1', p: 25, c: 0xc8d8ff },
  moisson: { n: 'Moisson d\'âmes', d: 'Chaque boss laisse 1 âme de plus', p: 70, w: 0.35, c: 0x6ff7d0, s: 5 }
};
function wpick(R, ids) { const tot = ids.reduce((a, k) => a + (UPG[k].w || 1), 0); let r = R() * tot; for (const k of ids) { r -= UPG[k].w || 1; if (r <= 0) return k; } return ids[ids.length - 1]; }
function rollPower(R, run) {
  const owned = effUps(run);
  let choices = availableUpgrades(owned).filter(k => k !== run.weapon);
  const fresh = choices.filter(k => !UPG[k].stack);
  if (fresh.length && R() < 0.8) choices = fresh;
  return wpick(R, choices);
}
// collection : tous les objets déjà obtenus, gardés d'une partie à l'autre
function markSeen(id) { const d = Save.data; if (!d || !UPG[id]) return; d.seen = d.seen || []; if (!d.seen.includes(id)) d.seen.push(id); }
function applyPower(run, id) {
  const u = UPG[id]; markSeen(id);
  if (u.weapon) {
    // une arme forgée remplacée : ses pouvoirs (non armes) reviennent dans ton sac
    const F = typeof FUSIONS !== 'undefined' && FUSIONS[run.weapon];
    if (F) F.of.forEach(k => { if (!WEAPONS[k]) run.ups.push(k); });
    run.weapon = id;
  }
  else { run.ups.push(id); if (id === 'coeur') { run.maxHearts++; run.hearts++; } if (id === 'cristal') { run.maxHearts += 2; run.hearts += 2; } if (id === 'bouclier') run.shield = true; if (id === 'pacte') { run.maxHearts = Math.max(1, run.maxHearts - 1); run.hearts = Math.min(run.hearts, run.maxHearts); } }
}
const WEAPONS = {
  epee: { n: 'Petite épée', dmg: 1, reach: 20, dur: 0.24 },
  longue: { n: 'Épée longue', dmg: 1.6, reach: 28, dur: 0.34 },
  lasso: { n: 'Lasso', dmg: 0.8, reach: 42, dur: 0.32 },
  dague: { n: 'Dague rapide', dmg: 0.7, reach: 15, dur: 0.15 },
  hache: { n: 'Hache du bourreau', dmg: 2.1, reach: 25, dur: 0.48 },
  faux: { n: 'Faux du fossoyeur', dmg: 1.15, reach: 36, dur: 0.32 },
  lance: { n: 'Lance du garde', dmg: 1.1, reach: 32, dur: 0.28 }
};
const isUnlocked = k => !UPG[k].fu && !UPG[k].arm && (!UPG[k].s || (Save.data && Save.data.unlocked.includes(k)));
function availableUpgrades(owned) {
  return Object.keys(UPG).filter(k => isUnlocked(k) && (UPG[k].stack || !owned.includes(k)));
}

// ---------- Répliques ----------
const LINES = {
  merchantFirst: ["Un nouveau curieux ! Bienvenue devant le château le plus mystique du monde.", "Tout le monde veut voir ce château. Et tout le monde passe devant mon échoppe."],
  merchant: ["Bon courage, petit. Tu en auras besoin.", "Approche ! Tout le monde veut voir le château. Moi, je veux voir ta bourse.", "Les légendes sont vraies. Enfin, la plupart.", "Je n'entre jamais là-dedans. Je ne suis pas fou, je suis commerçant.", "Prix d'ami. Enfin, d'ami qui paie.", "Un conseil gratuit : frappe les murs fissurés. Les autres conseils sont payants.", "Tu as une tête à acheter quelque chose.", "Les rats du premier étage ? Des amours. Sauf quand ils mordent.", "Le château change chaque nuit. Mes prix, eux, ne changent pas.", "On dit qu'il y a cinquante étages. Moi, j'en ai compté zéro."],
  merchantDead: ["Ah, te revoilà.", "Déjà ta {n}e fois. Je commence à m'attacher.", "L'étage {f} ? Tu t'es bien débrouillé… pour un cadavre.", "Ta monnaie, elle, n'est pas morte. Elle est pour moi ?", "Encore toi ? Le château ne te lâche pas, hein.", "{n} morts. Moi je compte, c'est mon métier.", "Tiens, tu as encore toutes tes jambes. C'est bon signe.", "Tu reviens toujours. C'est ce que j'aime chez mes clients.", "On ressort en un seul morceau, cette fois ?"],
  merchantBoss: ["Encore {b} ? Il doit te reconnaître, maintenant.", "{b} t'a eu ? Il a mauvais caractère, celui-là."],
  merchantWin: ["Le Roi Noir est tombé ?! Les affaires vont reprendre là-haut !", "Tu as battu le Roi Noir. Je savais que j'avais raison de te faire crédit. Enfin, presque."],
  buy: ["Bon choix.", "Ça te va à ravir.", "Pas de remboursement, hein.", "Excellent. Pour moi surtout.", "Prends-en soin. Ou pas, tu reviendras en racheter."],
  broke: ["Reviens avec des pièces, petit.", "Ta bourse sonne creux.", "Ici, on paie. On ne rêve pas."],
  merchantFloor: ["Encore toi ? Tu montes vite, pour un si petit.", "Étage {f}. L'air sent le moisi. Et l'argent.", "J'ai pris l'escalier de service. Ne demande pas.", "Tes pièces ne te suivront pas dans la tombe. Dépense-les ici.", "On se retrouve toujours au début de chaque étage, toi et moi.", "Les monstres ne me touchent pas. Je leur fais crédit.", "Approche, approche. Les prix montent avec les marches.", "Tu as l'air fatigué. J'ai ce qu'il faut. Pas gratuit, bien sûr."],
  keeper: ["Les âmes des gardiens… Rapporte-les-moi.", "Chaque âme réveille un pouvoir endormi du château.", "Le château se souvient de toutes tes morts. Moi aussi.", "Les pièces s'effacent quand tu tombes. Les âmes, jamais.", "Approche de l'autel, petit chevalier.", "Ils ne savent pas que je veille. Personne ne le sait."],
  keeperFirst: ["Je suis la Veilleuse. Les gardiens du château laissent une âme quand ils tombent. Rapporte-les ici : je réveillerai de nouveaux pouvoirs pour la roulette."],
  cook: ["Le Cuisinier goûte tout. Même les chevaliers.", "Ne touche pas au ragoût. Il bouge encore.", "On épluche depuis cent ans. Les pommes de terre ne finissent jamais.", "Tu sens cette odeur ? Moi, je ne sens plus rien depuis longtemps.", "Il paraît qu'en haut, on mange dans de l'or. Ici, on mange ce qui tombe.", "Les gobelins volent les louches. Et parfois les doigts.", "Si tu croises le Cuisinier, ne le complimente pas. Il déteste ça.", "Le feu de la grande cuisine ne s'est jamais éteint. Jamais."],
  reader: ["Chut. Les livres écoutent.", "J'ai lu tous les livres de cette aile. Trois fois. Ils changent à chaque fois.", "Ne lis pas à voix haute ici. Certains mots réveillent des choses.", "Les pages tournent toutes seules, la nuit.", "On dit que la fin de l'histoire est écrite dans la salle du trône.", "J'étais venu pour un seul livre. C'était il y a quarante ans.", "Les lanternes ici ne cherchent pas la lumière. Elles cherchent les lecteurs.", "Tu as l'air pressé. Personne n'est pressé, ici."],
  maid: ["Essuie tes bottes, chevalier. Monsieur le Duc déteste la boue.", "Le bal n'a jamais fini. Personne n'ose arrêter la musique.", "Les portraits te regardent. Fais comme si de rien n'était.", "Je fais la poussière depuis des siècles. Elle revient toujours.", "Ne t'assieds pas sur les fauteuils rouges. Ils mordent.", "Le maître d'armes s'entraîne toute la nuit. On entend ses pas.", "Les miroirs ne montrent pas toujours ce qui est devant eux.", "Plus haut, il y a le trône. Plus personne n'en revient."],
  courtier: ["Le Roi attend. Il attend depuis toujours.", "On ne tourne pas le dos au trône. Jamais.", "Il était petit, autrefois. Comme toi.", "Toutes les légendes mènent ici. Toutes finissent ici.", "Incline-toi, chevalier. Ou ne t'incline pas. Il te tuera quand même.", "Le Roi Noir porte une armure qui te ressemble. Étrange, non ?", "Nous étions une cour. Nous ne sommes plus que des échos.", "Si tu le bats… qui s'assiéra sur le trône ?"],
  prisoner: ["Tu montes ? Personne ne redescend, tu sais.", "J'étais chevalier, moi aussi. Avant.", "Le Geôlier compte ses clés chaque nuit. Il en manque toujours une.", "Tu n'aurais pas une miette de pain ?", "Les rats ici sont plus gros que mon chien. Que mon ancien chien.", "Ne te fie pas aux murs. Certains sont creux.", "J'entends des pas là-haut. Toujours les mêmes pas.", "On m'a enfermé pour avoir posé trop de questions. Comme toi.", "Le marchand ? Il m'a vendu une épée en bois.", "Frappe les murs fissurés, petit. Le château cache ses trésors.", "Combien d'étages ? Personne n'a jamais compté jusqu'au bout.", "Mes chaînes et moi, on est devenus amis.", "Repose-toi. Ici, les monstres n'entrent pas. Personne ne sait pourquoi.", "Il y a un chevalier noir tout en haut. Il te ressemble, d'ailleurs.", "J'ai vu passer cent curieux comme toi. Tu es le plus petit.", "La flamme verte soigne. Ne me demande pas comment."]
};
function fill(s, o) { return s.replace(/\{(\w)\}/g, (m, k) => o[k] !== undefined ? o[k] : m); }

// ---------- Génération d'un étage ----------
const FLOORS = {};
function bfs(rooms, start) {
  const dist = {}; dist[start] = 0; const q = [start];
  while (q.length) { const id = q.shift(); for (const d in rooms[id].ex) { const n = rooms[id].ex[d]; if (dist[n] === undefined) { dist[n] = dist[id] + 1; q.push(n); } } }
  return dist;
}
function genFloor(seed, floor) {
  const key = seed + ':' + floor; if (FLOORS[key]) return FLOORS[key];
  const R = rngOf(seed, floor, 'layout');
  const target = 8 + ri(R, 0, 2);
  const rooms = [], at = {};
  const add = (gx, gy) => { const r = { id: rooms.length, gx, gy, ex: {}, type: 'combat' }; rooms.push(r); at[gx + ',' + gy] = r; return r; };
  add(0, 0).type = 'start';
  let guard = 0;
  while (rooms.length < target && guard++ < 800) {
    const base = R() < 0.6 ? rooms[rooms.length - 1] : pick(R, rooms);
    const d = R() < 0.66 ? (R() < 0.55 ? 'R' : 'L') : (R() < 0.5 ? 'U' : 'D');
    const nx = base.gx + DIRS[d][0], ny = base.gy + DIRS[d][1];
    if (at[nx + ',' + ny] || Math.abs(ny) > 3) continue;
    const r = add(nx, ny); base.ex[d] = r.id; r.ex[OPP[d]] = base.id;
  }
  for (const r of rooms) for (const d of ['R', 'D']) {
    const n = at[(r.gx + DIRS[d][0]) + ',' + (r.gy + DIRS[d][1])];
    if (n && r.ex[d] === undefined && R() < 0.2) { r.ex[d] = n.id; n.ex[OPP[d]] = r.id; }
  }
  const dist = bfs(rooms, 0);
  const order = rooms.slice().sort((a, b) => dist[b.id] - dist[a.id]);
  let boss = null;
  for (const r of order) {
    if (r.id === 0) continue;
    for (const d of (R() < 0.5 ? ['R', 'L'] : ['L', 'R'])) {
      const nx = r.gx + DIRS[d][0];
      if (!at[nx + ',' + r.gy]) { boss = add(nx, r.gy); boss.type = 'boss'; r.ex[d] = boss.id; boss.ex[OPP[d]] = r.id; break; }
    }
    if (boss) break;
  }
  const dist2 = bfs(rooms, 0);
  rooms.forEach(r => r.dist = dist2[r.id]);
  const cands = rooms.filter(r => r.type === 'combat').sort((a, b) => Math.abs(dist2[a.id] - 4) - Math.abs(dist2[b.id] - 4));
  if (cands[0]) cands[0].type = 'safe';
  // salle du Mage Fusionneur : une par étage, loin de l'arrivée
  const fc = rooms.filter(r => r.type === 'combat' && r.dist >= 2).sort((a, b) => Math.abs(a.dist - 3) - Math.abs(b.dist - 3) || a.id - b.id);
  const fpick = fc.length ? fc[Math.floor(R() * Math.min(3, fc.length))] : rooms.find(r => r.type === 'combat' && r.dist >= 1);
  if (fpick) fpick.type = 'fusion';
  // Salle secrète : une au maximum par étage, cachée derrière un mur fissuré, absente de la carte
  let secret = null;
  for (const hst of shuffle(R, rooms.filter(r => r.type === 'combat' && r.dist >= 1))) {
    for (const d of shuffle(R, ['L', 'R'])) {
      const nx = hst.gx + DIRS[d][0];
      if (at[nx + ',' + hst.gy] || hst.ex[d] !== undefined) continue;
      secret = add(nx, hst.gy); secret.type = 'secret'; secret.hidden = true; secret.host = hst.id; secret.dist = hst.dist + 1;
      hst.ex[d] = secret.id; secret.ex[OPP[d]] = hst.id; hst.secret = d; break;
    }
    if (secret) break;
  }
  if (secret) secret.skill = R() < 0.4;
  // Coffres de compétences : 2 au maximum par étage (salle secrète comprise)
  shuffle(R, rooms.filter(r => r.type === 'combat' && r.dist >= 1 && r.secret === undefined)).slice(0, secret && secret.skill ? 1 : 2).forEach(r => r.type = 'chest');
  // Sanctuaire céleste : très rare, caché derrière un 2e mur presque invisible AU FOND de la salle secrète
  if (secret && floor >= 2 && R() < 0.3) {
    for (const d of shuffle(R, ['L', 'R'])) {
      const nx = secret.gx + DIRS[d][0];
      if (at[nx + ',' + secret.gy] || secret.ex[d] !== undefined) continue;
      const s2 = add(nx, secret.gy); s2.type = 'sanctum'; s2.hidden = true; s2.host = secret.id; s2.dist = secret.dist + 1;
      secret.ex[d] = s2.id; s2.ex[OPP[d]] = secret.id; secret.secret = d; secret.subtle = true; break;
    }
  }
  for (const r of rooms) {
    r.w = 24;
  }
  const B = typeof pickFloorBoss === 'function' ? pickFloorBoss(seed, floor) : (FLOOR_BOSS[Math.min(10, floor)] || FLOOR_BOSS[1]);
  return FLOORS[key] = { rooms, seed, floor, theme: themeIdOf(floor), bossKind: B.kind, bossSkin: B.skin, bossName: B.name, bossMega: !!B.mega, bossFinal: !!B.final };
}

// ---------- Construction d'une salle ----------
function buildRoom(fl, room) {
  // Salle d'un seul écran : 24 x 15 tuiles, sol sur les rangées 12 à 14
  const R = rngOf(fl.seed, fl.floor, room.id, 'room');
  const w = room.w, h = RH, g = [];
  for (let y = 0; y < h; y++) g.push(new Array(w).fill(-1));
  for (let x = 0; x < w; x++) { g[0][x] = 0; for (let y = FL; y < h; y++) g[y][x] = 0; }
  for (let y = 0; y < h; y++) { g[y][0] = 0; g[y][w - 1] = 0; }
  const cx = Math.floor(w / 2), ex = room.ex, f = fl.floor;
  if (ex.L !== undefined) for (let y = FL - 4; y < FL; y++) g[y][0] = -1;
  if (ex.R !== undefined) for (let y = FL - 4; y < FL; y++) g[y][w - 1] = -1;
  if (ex.U !== undefined) for (let x = cx - 2; x <= cx + 1; x++) g[0][x] = -1;
  if (ex.D !== undefined) for (let x = cx - 2; x <= cx + 1; x++) for (let y = FL; y < h; y++) g[y][x] = y === FL ? 2 : -1;
  const plat = (y, x0, x1) => { for (let x = Math.max(1, x0); x <= Math.min(w - 2, x1); x++) if (g[y][x] === -1) g[y][x] = 2; };
  const reserved = x => x < 6 || x > w - 7 || (x >= cx - 5 && x <= cx + 4);
  if (ex.U !== undefined) { plat(8, cx - 5, cx + 1); plat(4, cx - 3, cx + 2); }
  const info = { g, w, h, cx, enemies: [], chests: [], torches: [], npcs: [], breaks: [], decor: [], heal: null, niche: null };
  const t = room.type;
  if (t === 'boss') { plat(8, 3, 6); plat(8, w - 7, w - 4); }
  else if (t !== 'safe' && t !== 'start' && t !== 'fusion') {
    const np = ri(R, 0, 2);
    for (let i = 0; i < np; i++) {
      const x = ri(R, 6, w - 8); if (reserved(x) || reserved(x + 1)) continue;
      const ph = ri(R, 1, 2); for (let yy = FL - ph; yy < FL; yy++) { g[yy][x] = 0; g[yy][x + 1] = 0; }
    }
    const npl = ri(R, 1, 2);
    for (let i = 0; i < npl; i++) { const y = ri(R, 7, 8), len = ri(R, 3, 5), x = ri(R, 4, w - 5 - len); plat(y, x, x + len - 1); }
    if (R() < 0.5) { const y = 4, len = ri(R, 3, 4), x = ri(R, 5, w - 6 - len); plat(y, x, x + len - 1); }
  }
  // Mur fissuré qui cache l'entrée de la salle secrète
  if (room.secret) {
    const wx = room.secret === 'L' ? 0 : w - 1;
    // sanctuaire : un seul bloc de la taille du chevalier, le reste du mur est plein
    if (room.subtle) { g[FL - 4][wx] = 0; g[FL - 3][wx] = 0; for (let y = FL - 2; y < FL; y++) info.breaks.push({ x: wx, y }); }
    else for (let y = FL - 4; y < FL; y++) info.breaks.push({ x: wx, y });
  }
  // Pièges à pics
  const spiky = new Set(); info.spikes = []; info.pots = [];
  const floorFree = x => g[FL - 1][x] === -1 && g[FL - 2][x] === -1 && g[FL][x] === 0;
  if (t === 'combat' && R() < 0.5) {
    for (let k = 0, n = ri(R, 1, 2); k < 12 && info.spikes.length < n; k++) {
      const len = ri(R, 2, 3), x0 = ri(R, 5, w - 6 - len);
      let ok = true; for (let x = x0 - 1; x <= x0 + len; x++) if (!floorFree(x) || spiky.has(x) || Math.abs(x - cx) <= 2) ok = false;
      if (!ok) continue;
      for (let x = x0; x < x0 + len; x++) spiky.add(x);
      info.spikes.push({ x0, len });
    }
  }
  // Ennemis
  const groundSpot = () => {
    for (let k = 0; k < 14; k++) { const x = ri(R, 6, w - 7); if (floorFree(x) && !spiky.has(x) && Math.abs(x - cx) > 1) return x; }
    return null;
  };
  if (t === 'combat') {
    let n = Math.min(6, 1 + Math.floor(f / 2) + ri(R, 1, 2));
    for (let i = 0; i < n; i++) {
      const r = R(), M = themeOf(f).mix;
      let acc = 0, kind = 'rat'; for (const k of ['rat', 'bat', 'skel', 'fou', 'lant']) { acc += M[k]; if (r < acc) { kind = k; break; } }
      if (kind === 'fou' && f < 2) kind = 'rat';
      if (kind === 'lant' && f < 3) kind = 'bat';
      if (f >= 4 && R() < 0.14) kind = 'garg';
      const elite = f >= 2 && R() < Math.min(0.15, 0.03 * f);
      if (kind === 'bat') info.enemies.push({ kind, elite, x: ri(R, 6, w - 7) * TS + 8, y: 26 });
      else if (kind === 'garg') info.enemies.push({ kind, elite, x: ri(R, 6, w - 7) * TS + 8, y: ri(R, 2, 3) * TS });
      else if (kind === 'lant') info.enemies.push({ kind, elite, x: ri(R, 6, w - 7) * TS + 8, y: ri(R, 4, 7) * TS });
      else { const x = groundSpot(); if (x !== null) info.enemies.push({ kind, elite, x: x * TS + 8, y: FLY - 14 }); }
    }
  }
  info.lock = t === 'combat' && info.enemies.length >= 2 && R() < 0.5;
  if (t !== 'boss' && t !== 'safe' && t !== 'fusion') for (let k = 0, n = ri(R, 0, 3); k < n; k++) { const x = groundSpot(); if (x !== null) info.pots.push({ x: x * TS + 8 + ri(R, -3, 3), y: FLY, potion: R() < 0.1 }); }
  if (t === 'chest') { info.altar = true; info.chests.push({ x: cx * TS + 8, y: FLY, rare: true, altar: true, coins: 0, item: 'up' }); }
  if (t === 'safe') {
    info.heal = { x: (cx + 4) * TS, y: FLY };
    const spots = shuffle(R, [4, 7, cx - 4, cx + 7, cx + 9]).slice(0, ri(R, 2, 3));
    spots.forEach(x => info.npcs.push({ x: x * TS + 8, y: FLY, line: ri(R, 0, 99) }));
  }
  if (t === 'fusion') info.mage = { x: (cx + 5) * TS, y: FLY, circle: (cx - 1) * TS };
  // Panneau avant la salle du boss
  for (const d of ['L', 'R']) if (ex[d] !== undefined && fl.rooms[ex[d]].type === 'boss') info.bossSign = { x: d === 'L' ? 4 * TS : (w - 4) * TS, dir: d === 'L' ? -1 : 1 };
  // Échelles et plateformes mobiles (quelques salles seulement)
  info.ladders = []; info.movers = [];
  if (ex.U !== undefined && (t === 'combat' || t === 'chest' || t === 'safe') && R() < 0.55) {
    for (let y = 1; y < 9; y++) for (let x = cx - 5; x <= cx + 2; x++) if (g[y][x] === 2) g[y][x] = -1;
    info.ladders.push({ x: cx * TS, top: -40, bot: FLY });
  } else if (t === 'combat' && R() < 0.35) {
    // échelle vers une corniche
    for (let y = 7; y <= 8; y++) {
      const xs = []; for (let x = 6; x < w - 6; x++) if (g[y][x] === 2 && g[y - 1][x] === -1) xs.push(x);
      if (xs.length) { const x = xs[Math.floor(xs.length / 2)]; let ok = true; for (let yy = y + 1; yy < FL; yy++) if (g[yy][x] !== -1) ok = false; if (ok) { info.ladders.push({ x: x * TS + 8, top: y * TS, bot: FLY }); break; } }
    }
  }
  if (t === 'combat' && R() < 0.3) {
    const horiz = R() < 0.6, y = horiz ? ri(R, 6, 8) : 0;
    if (horiz) {
      const x0 = ri(R, 5, 8), x1 = x0 + ri(R, 6, 9);
      for (let yy = y - 1; yy <= y + 1; yy++) for (let x = x0 - 1; x <= x1 + 3; x++) if (g[yy] && g[yy][x] === 2) g[yy][x] = -1;
      info.movers.push({ axis: 'x', x: x0 * TS, y: y * TS, a: x0 * TS, b: x1 * TS, len: 3, ph: R() });
    } else {
      const x = ri(R, 7, w - 10);
      for (let yy = 3; yy < FL; yy++) for (let xx = x - 1; xx <= x + 3; xx++) if (g[yy][xx] === 2) g[yy][xx] = -1;
      info.movers.push({ axis: 'y', x: x * TS, y: 9 * TS, a: 4 * TS, b: 10 * TS, len: 3, ph: R() });
    }
  }
  // Découvertes rares : coffre maudit (embuscade puis trésor) et autel de prière (bénédiction… ou pas)
  if (t === 'combat' && f >= 2 && R() < 0.09) { const x = groundSpot(); if (x !== null) info.chests.push({ x: x * TS + 8, y: FLY, cursed: true, coins: 0, item: 'up' }); }
  else if (t === 'combat' && R() < 0.08) { const x = groundSpot(); if (x !== null && !info.lock) info.shrine = { x: x * TS + 8, y: FLY }; }
  // Petits coffres à pièces : rares et peu généreux
  if (t === 'combat' && R() < 0.15) { const x = groundSpot(); if (x !== null) info.chests.push({ x: x * TS + 8, y: FLY, small: true, coins: ri(R, 2, 4) + Math.floor(f / 3) }); }
  // Contenu de la salle secrète
  if (t === 'secret') {
    if (room.skill) { info.altar = true; info.chests.push({ x: cx * TS + 8, y: FLY, rare: true, altar: true, coins: 0, item: 'up' }); }
    else for (let i = 0; i < 6 + f; i++) info.decor.push({ coinPile: true, x: (cx - 3) * TS + R() * 6 * TS, y: FLY - 8 });
    const entL = room.ex.L !== undefined && room.secret !== 'L';
    info.potion = { x: (entL ? w - 4 : 4) * TS, y: FLY };
  }
  if (t === 'sanctum') { info.fruit = { x: cx * TS + 8, y: FLY }; info.golden = true; }
  info.subtle = !!room.subtle;
  // Décor varié : chaque salle reçoit un ou deux thèmes
  const TH = themeOf(f);
  const themes = shuffle(R, ['vines', 'webs', 'banners', 'bones', 'candles', 'roots', 'cracks'].filter(k => TH.decor.includes(k))).slice(0, t === 'boss' ? 1 : ri(R, 1, 2));
  themeDecor(info, TH, R, g, w, t);
  info.themes = themes;
  if (themes.includes('vines')) for (let i = 0, n = ri(R, 3, 6); i < n; i++) { const x = ri(R, 1, w - 2); if (g[1][x] === -1 || g[0][x] === 0) info.decor.push({ k: 'vine', x: x * TS + ri(R, 2, 12), y: TS, len: ri(R, 30, 110), sway: R() }); }
  if (themes.includes('vines')) for (const side of [0, w - 1]) if (R() < 0.7) info.decor.push({ k: 'wallvine', x: side === 0 ? TS : (w - 1) * TS, y: ri(R, 2, 5) * TS, len: ri(R, 50, 120), flip: side !== 0 });
  if (themes.includes('webs')) { info.decor.push({ k: 'web', x: TS, y: TS, flip: false }); if (R() < 0.8) info.decor.push({ k: 'web', x: (w - 1) * TS, y: TS, flip: true }); }
  if (themes.includes('banners')) for (let i = 0, n = ri(R, 2, 3); i < n; i++) info.decor.push({ k: 'banner', x: ri(R, 3, w - 4) * TS + 8, y: ri(R, 2, 3) * TS, v: ri(R, 0, 1) });
  if (themes.includes('bones')) for (let i = 0, n = ri(R, 2, 4); i < n; i++) { const x = ri(R, 2, w - 3); if (g[FL - 1][x] === -1 && g[FL][x] !== -1) info.decor.push({ k: 'bones', x: x * TS + 8, y: FLY }); }
  if (themes.includes('candles')) for (let i = 0, n = ri(R, 2, 4); i < n; i++) { const x = ri(R, 2, w - 3); if (g[FL - 1][x] === -1 && g[FL][x] !== -1) info.decor.push({ k: 'candles', x: x * TS + 8, y: FLY }); }
  if (themes.includes('roots')) for (let i = 0, n = ri(R, 2, 4); i < n; i++) info.decor.push({ k: 'roots', x: ri(R, 2, w - 3) * TS, y: TS, flip: R() < 0.5 });
  if (themes.includes('cracks')) for (let i = 0, n = ri(R, 3, 5); i < n; i++) info.decor.push({ k: 'bgcrack', x: ri(R, 2, w - 3) * TS, y: ri(R, 2, 9) * TS, flip: R() < 0.5 });
  if (t === 'chest' || (t === 'secret' && room.skill)) info.golden = true;
  for (let x = 3; x < w - 3; x += ri(R, 5, 7)) if (g[6][x] === -1) info.torches.push({ x: x * TS + 8, y: 6 * TS });
  for (let i = 0, n = TH.window === 'window' ? 2 : ri(R, 1, 2); i < n; i++) info.decor.push({ k: 'window', key: TH.window, x: ri(R, 2, w - 3) * TS, y: ri(R, 2, 3) * TS });
  if (TH === THEMES.cachots) for (let i = 0; i < 3; i++) info.decor.push({ k: 'chain', x: ri(R, 2, w - 3) * TS + 6, y: TS, len: ri(R, 20, 60) });
  if (TH === THEMES.cachots || TH === THEMES.trone) for (let i = 0; i < 3; i++) { const x = ri(R, 2, w - 3); if (g[FL - 1][x] === -1 && g[FL][x] !== -1) info.decor.push({ k: 'skull', x: x * TS + ri(R, 0, 10), y: FLY - 3 }); }
  info.tiles = g.map((row, y) => row.map((v, x) => {
    if (v !== 0) return v;
    if (y > 0 && g[y - 1][x] === -1) return 1;
    if (y < h - 1 && g[y + 1][x] === -1) return 4;
    return R() < 0.15 ? 3 : 0;
  }));
  return info;
}

// ---------- Commandes : clavier, manette, tactile ----------
const Touch = { left: 0, right: 0, up: 0, down: 0, jump: 0, attack: 0, roll: 0, pause: 0, act: 0, bomb: 0, potion: 0 };
// un appui très court sur un bouton tactile (relâché avant l'image suivante) compte quand même
const TouchTap = {};
// souris (ordinateur) : clic gauche = épée, clic droit = roulade, clic molette = action
const Mouse = { attack: 0, roll: 0, act: 0, skip: false }, MouseTap = {};
(function () {
  const map = { 0: 'attack', 2: 'roll', 1: 'act' };
  window.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.target.tagName !== 'CANVAS') { Mouse.skip = false; return; }
    const k = map[e.button]; if (k && !Mouse.skip) { Mouse[k] = 1; MouseTap[k] = 1; } Mouse.skip = false;
    if (e.button === 1) e.preventDefault();
  });
  window.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') return; const k = map[e.button]; if (k) Mouse[k] = 0; });
  window.addEventListener('blur', () => { Mouse.attack = Mouse.roll = Mouse.act = 0; });
  window.addEventListener('contextmenu', e => { if (e.target.tagName === 'CANVAS') e.preventDefault(); });
})();
// touches réglables (menu Paramètres) : une touche par action, les flèches / Espace / Entrée / Échap restent toujours actives
const KEY_ACTIONS = [['left', 'Gauche', 81], ['right', 'Droite', 68], ['up', 'Haut (viser, échelles)', 90], ['down', 'Bas', 83], ['jump', 'Sauter', 32], ['attack', 'Épée', 88], ['roll', 'Roulade', 67], ['act', 'Action', 69], ['bomb', 'Bombe', 82], ['potion', 'Fiole', 70], ['map', 'Carte', 77], ['pause', 'Pause', 80]];
const KeyBind = {
  ver: 0,
  code(a) { const d = Save.data && Save.data.keys; return (d && d[a]) || KEY_ACTIONS.find(x => x[0] === a)[2]; },
  set(a, code) {
    const d = Save.data; d.keys = d.keys || {};
    const old = this.code(a), other = KEY_ACTIONS.find(x => x[0] !== a && this.code(x[0]) === code);
    if (other) d.keys[other[0]] = old; // la touche était déjà prise : on échange
    d.keys[a] = code; this.ver++; Save.save();
  },
  reset() { Save.data.keys = {}; this.ver++; Save.save(); },
  name(code) {
    const N = { 32: 'Espace', 16: 'Maj', 17: 'Ctrl', 18: 'Alt', 9: 'Tab', 8: 'Retour arr.', 13: 'Entrée', 37: '←', 38: '↑', 39: '→', 40: '↓', 186: '$', 187: '=', 188: ',', 189: ')', 190: ';', 191: ':', 192: 'ù', 219: '^', 220: '*', 221: ')', 222: '²', 226: '<' };
    if (N[code]) return N[code];
    if (code >= 96 && code <= 105) return 'Pavé ' + (code - 96);
    if (code >= 112 && code <= 123) return 'F' + (code - 111);
    return String.fromCharCode(code);
  }
};
class Ctl {
  constructor(scene, opt) {
    this.s = scene; this.prev = {}; this.cur = {}; this.mouse = !!(opt && opt.mouse);
    // un clic sur un objet cliquable (bouton, mini-carte…) ne compte pas comme un coup d'épée
    if (this.mouse) scene.input.on('gameobjectdown', () => { Mouse.skip = true; });
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.k = scene.input.keyboard.addKeys({ left: K.LEFT, right: K.RIGHT, up: K.UP, down: K.DOWN, space: K.SPACE, esc: K.ESC, enter: K.ENTER }, false);
    this.bind();
  }
  bind() { this.ver = KeyBind.ver; this.b = {}; for (const [a] of KEY_ACTIONS) this.b[a] = this.s.input.keyboard.addKey(KeyBind.code(a), false); }
  update() {
    if (this.ver !== KeyBind.ver) this.bind();
    const k = this.k, B = n => this.b[n].isDown, gp = this.s.input.gamepad, pad = gp && gp.total ? gp.pad1 : null;
    const bt = i => !!(pad && pad.buttons[i] && pad.buttons[i].pressed);
    const ax = pad ? pad.leftStick.x : 0, ay = pad ? pad.leftStick.y : 0;
    const T = n => !!Touch[n] || !!TouchTap[n], M = n => this.mouse && (!!Mouse[n] || !!MouseTap[n]);
    this.prev = this.cur;
    const c = {
      left: k.left.isDown || B('left') || ax < -0.4 || bt(14) || T('left'),
      right: k.right.isDown || B('right') || ax > 0.4 || bt(15) || T('right'),
      up: k.up.isDown || B('up') || ay < -0.6 || bt(12) || T('up'),
      down: k.down.isDown || B('down') || ay > 0.5 || bt(13) || T('down'),
      attack: B('attack') || bt(2) || T('attack') || M('attack'),
      act: B('act') || k.enter.isDown || bt(3) || T('act') || M('act'),
      roll: B('roll') || bt(1) || bt(5) || bt(7) || T('roll') || M('roll'),
      pause: k.esc.isDown || B('pause') || bt(9) || T('pause'),
      bomb: B('bomb') || bt(4) || T('bomb'),
      potion: B('potion') || bt(6) || T('potion'),
      map: B('map')
    };
    // le saut est séparé de « haut » : haut + épée frappe vers le haut sans sauter
    c.jump = B('jump') || bt(0) || T('jump');
    c.confirm = k.enter.isDown || k.space.isDown || B('attack') || bt(0) || bt(2) || T('attack') || T('jump');
    c.back = k.esc.isDown || bt(1) || bt(9) || T('pause');
    // si le bouton a déjà été relâché, l'image suivante le voit relâché (sinon il resterait bloqué)
    for (const n in TouchTap) { if (TouchTap[n] && !Touch[n] && this.prev[n] === false) TouchTap[n] = 0; }
    for (const n in TouchTap) if (TouchTap[n] && !Touch[n] && c[n]) TouchTap[n] = 0;
    if (this.mouse) { for (const n in MouseTap) { if (MouseTap[n] && !Mouse[n] && this.prev[n] === false) MouseTap[n] = 0; } for (const n in MouseTap) if (MouseTap[n] && !Mouse[n] && c[n]) MouseTap[n] = 0; }
    this.cur = c;
  }
  prime() { this.update(); this.update(); }
  pressed(n) { return this.cur[n] && !this.prev[n]; }
}
