// Roque Castel — fusions : le Mage Fusionneur forge 2 pouvoirs en 1 pouvoir boosté
'use strict';
// Chaque fusion garde les effets de ses 2 ingrédients ET ajoute un bonus.
// weapon: 1 → le résultat est une arme (l'un des ingrédients est l'arme portée).
const FUSIONS = {
  f_braise: { of: ['double', 'feu'], n: 'Ailes de braise', d: 'Double saut + lame ardente. Chaque saut déclenche une petite explosion de feu qui blesse autour de toi', c: 0xff7a2a },
  f_orage: { of: ['plume', 'foudre'], n: 'Plume d\'orage', d: 'Chaque saut en l\'air lance la foudre sur 3 ennemis proches. Éclair tous les 4 coups', c: 0xfff07a },
  f_ailes: { of: ['double', 'lame'], n: 'Ailes spectrales', d: 'Chaque saut en l\'air lance une lame fantôme devant toi. Garde le double saut', c: 0x9fd8ff },
  f_seisme: { of: ['poudre', 'plume'], n: 'Bombe plongeante', d: 'Rebondir sur un ennemi (coup vers le bas) le fait exploser. Garde la poudre noire et le saut en plus', c: 0xffa040 },
  f_meteore: { of: ['ruee', 'poudre'], n: 'Charge météore', d: 'Ta roulade blesse, puis explose là où elle s\'arrête', c: 0xff9a3a },
  f_dragon: { of: ['poudre', 'feu'], n: 'Souffle du dragon', d: 'Les charges de roulade explosent beaucoup plus fort et enflamment tout', c: 0xff5a2a },
  f_givrage: { of: ['roulade', 'givre'], n: 'Glissade gelée', d: 'Ta roulade gèle les ennemis traversés (pas les boss). Roulade longue et fréquente', c: 0x9fdcff },
  f_tornade: { of: ['dbl', 'roulade'], n: 'Tourbillon d\'acier', d: 'Pendant ta roulade, des lames tournent autour de toi et coupent tout', c: 0xff8a5a },
  f_soleils: { of: ['orbes', 'feu'], n: 'Soleils jumeaux', d: 'Trois orbes de feu tournent autour de toi, frappent plus fort et brûlent', c: 0xffb347 },
  f_nuee: { of: ['familier', 'vif'], n: 'Nuée nocturne', d: 'Ta chauve-souris tire deux fois plus vite et plus fort. Attaques rapides', c: 0xb05cff },
  f_bastion: { of: ['bouclier', 'epines'], n: 'Bastion de ronces', d: 'Ton bouclier revient à chaque salle et, quand il casse, une pluie d\'épines frappe autour', c: 0xb0d0ff },
  f_phenix: { of: ['seconde', 'feu'], n: 'Cœur de phénix', d: 'Une fois par partie, tu renais avec tous tes cœurs dans une énorme explosion de feu', c: 0xff6a3a },
  f_titan: { of: ['coeur', 'force'], n: 'Cœur de titan', d: '+1 cœur maximum de plus, et tes dégâts augmentent encore de 25 %', c: 0xff5a6e },
  f_bourreau: { of: ['crit', 'rage'], n: 'Fureur du bourreau', d: 'Plus de coups critiques, qui font x3. Avec 1 seul cœur, tous tes coups sont critiques', c: 0xff3b3b },
  f_sang: { of: ['pacte', 'vampire'], n: 'Pacte écarlate', d: 'Dégâts x2, et tu regagnes 1 cœur tous les 6 ennemis vaincus', c: 0xc0304a },
  f_ombre: { of: ['voile', 'roulade'], n: 'Pas de l\'ombre', d: 'Roulade presque sans attente, intouchable plus longtemps quand tu roules ou es touché', c: 0x6ff7d0 },
  f_vent: { of: ['pieds', 'double'], n: 'Bottes de l\'ouragan', d: 'Tu cours encore plus vite et tu gagnes un saut en l\'air de plus', c: 0xc9f0ff },
  f_rapace: { of: ['accroche', 'plume'], n: 'Serres du corbeau', d: 'Accroche aux murs. Chaque saut mural te rend tous tes sauts et ta roulade en l\'air', c: 0x8a7ab0 },
  f_spectre: { of: ['lame', 'dbl'], n: 'Lames jumelles', d: 'Une lame fantôme part devant ET derrière toi tous les 2 coups', c: 0x7fd6ff },
  f_glacier: { of: ['givre', 'crit'], n: 'Cœur de glace', d: '1 coup sur 2 gèle. Les ennemis gelés prennent le double de dégâts', c: 0xc8ecff },
  f_midas: { of: ['aimant', 'force'], n: 'Lame de Midas', d: 'Pièces x2, chaque coup peut faire tomber une pièce. Garde les dégâts', c: 0xffd76a },
  f_eclair: { of: ['vif', 'foudre'], n: 'Poignet de foudre', d: 'Attaques encore plus rapides et la foudre frappe tous les 3 coups', c: 0xfff07a },
  f_fouet: { of: ['lasso', 'feu'], n: 'Fouet de flammes', d: 'Le lasso devient un fouet de feu : plus de dégâts et brûlure longue', c: 0xff7a2a },
  f_infernal: { of: ['hache', 'feu'], weapon: 1, n: 'Hache infernale', d: 'Arme : frappe fort et chaque coup fait jaillir de petites flammes autour de la cible', c: 0xff5a2a },
  f_tempete: { of: ['longue', 'foudre'], weapon: 1, n: 'Épée tempête', d: 'Arme : épée longue un peu plus vive, la foudre frappe tous les 3 coups', c: 0xfff07a },
  f_crocs: { of: ['dague', 'vampire'], weapon: 1, n: 'Crocs du vampire', d: 'Arme : dague éclair, tu regagnes 1 cœur tous les 7 ennemis vaincus', c: 0xc0304a },
  f_faucheuse: { of: ['faux', 'moisson'], weapon: 1, n: 'Faux de la Moisson', d: 'Arme : immense portée, 1 chance sur 5 de rendre un cœur, et chaque boss laisse 2 âmes de plus', c: 0x6ff7d0 },
  f_glaive: { of: ['epee', 'force'], weapon: 1, n: 'Glaive du chevalier', d: 'Arme : ta petite épée reforgée, un peu plus longue et plus tranchante', c: 0xdfe4f5 },
  f_mur: { of: ['accroche', 'epines'], n: 'Gantelets d\'épines', d: 'Accroche aux murs. Un saut mural projette des épines tout autour', c: 0xb0b8d0 },
  f_comete: { of: ['grimoire', 'double'], n: 'Pluie de comètes', d: 'Chaque saut en l\'air lance une boule de feu. Garde le grimoire et le double saut', c: 0xff9a3a },
  f_brasier: { of: ['grimoire', 'feu'], n: 'Grimoire infernal', d: 'La boule de feu part tous les 2 coups et explose à l\'impact', c: 0xff5a2a },
  f_sanctuaire: { of: ['aura', 'epines'], n: 'Aura d\'épines', d: 'Ton aura sacrée devient plus grande et blesse deux fois plus', c: 0xffe08a },
  f_tonnerre: { of: ['marteau', 'foudre'], n: 'Marteau de l\'orage', d: 'Chaque rebond sur un ennemi fait une onde de choc et appelle la foudre', c: 0xfff07a },
  f_envol: { of: ['planeur', 'saut'], n: 'Ailes du griffon', d: 'Tu sautes encore plus haut et tu planes très lentement', c: 0xc9f0ff },
  f_lune: { of: ['seconde', 'voile'], n: 'Bénédiction lunaire', d: 'Seconde chance avec 3 cœurs, et tu restes intouchable bien plus longtemps après un coup', c: 0x9ff7e0 }
};
// armes forgées
Object.assign(WEAPONS, {
  // v0.15 : dégâts baissés (flo trouvait les armes forgées trop fortes), à peine au-dessus de l'arme d'origine
  f_infernal: { n: 'Hache infernale', dmg: 2.25, reach: 26, dur: 0.46 },
  f_tempete: { n: 'Épée tempête', dmg: 1.65, reach: 30, dur: 0.32 },
  f_crocs: { n: 'Crocs du vampire', dmg: 0.75, reach: 16, dur: 0.14 },
  f_faucheuse: { n: 'Faux de la Moisson', dmg: 1.2, reach: 38, dur: 0.32, heal: 0.16 },
  f_glaive: { n: 'Glaive du chevalier', dmg: 1.25, reach: 23, dur: 0.24 }
});
WEAPONS.faux.heal = 0.125;
// les fusions existent comme pouvoirs (icône, nom, description), mais ne sortent jamais des coffres
Object.keys(FUSIONS).forEach(id => { const f = FUSIONS[id]; UPG[id] = { n: f.n, d: f.d, c: f.c, p: 0, fu: 1, weapon: f.weapon }; });

// consommables vendus par le marchand (une touche à part pour s'en servir)
const CONS = {
  potion: { n: 'Fiole de sang', d: 'Se garde dans ta besace (2 au maximum). Bois-la quand tu veux avec F ou le bouton Fiole : +1 cœur', c: 0xff5a6e, icon: 'potion', max: 2, add: 1, key: 'potions' },
  bombe: { n: 'Deux bombes', d: 'Lance-les avec R ou le bouton Bombe. Elles explosent et cassent les murs fissurés (6 au maximum)', c: 0xffa040, icon: 'bomb', max: 6, add: 2, key: 'bombs' }
};
// tous les effets actifs : les fusions apportent aussi les effets de leurs ingrédients
function effUps(run) {
  if (!run) return [];
  const out = [];
  for (const u of run.ups.concat([run.weapon || 'epee'])) { out.push(u); if (FUSIONS[u]) out.push(...FUSIONS[u].of); }
  return out;
}
const hasUp = (run, id) => effUps(run).includes(id);
// ce que le joueur peut donner au mage : ses pouvoirs (non fusionnés) et son arme
function fusionOwned(run) { return run.ups.filter(u => !FUSIONS[u]).concat(FUSIONS[run.weapon] ? [] : [run.weapon]); }
function canFuse(run, id) { const o = fusionOwned(run); return FUSIONS[id].of.every(k => o.includes(k)); }
function doFusion(run, id) {
  const F = FUSIONS[id]; markSeen(id);
  for (const k of F.of) {
    if (k === run.weapon) continue;
    const i = run.ups.indexOf(k); if (i >= 0) run.ups.splice(i, 1);
  }
  if (F.weapon) run.weapon = id; else run.ups.push(id);
  if (id === 'f_titan') { run.maxHearts++; run.hearts = Math.min(run.maxHearts, run.hearts + 1); }
  if (id === 'f_sang' || id === 'f_phenix') run.hearts = Math.min(run.maxHearts, run.hearts + 1);
  if (id === 'f_bastion') run.shield = true;
}
// icône d'une fusion : l'ingrédient principal, le second en petit dans le coin, et des étincelles
function makeFusionIcons(scene) {
  Object.keys(FUSIONS).forEach(id => {
    const [a, b] = FUSIONS[id].of, A = iconPix(a === 'epee' ? 'longue' : a), B = iconPix(b), P = new Pix(16, 16);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = A.g(x, y); if (c) P.p(x, y, c); }
    P.r(7, 7, 9, 9, '#0b0a14');
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const c = B.g(Math.floor(x * 2 + 0.5), Math.floor(y * 2 + 0.5)); if (c) P.p(8 + x, 8 + y, c); }
    P.l(7, 7, 15, 7, '#ffd76a').l(7, 7, 7, 15, '#ffd76a');
    P.p(0, 0, '#fff7c0').p(1, 1, '#ffd76a').p(0, 2, '#ffd76a').p(2, 0, '#ffd76a');
    P.tex(scene, 'ic_' + id);
  });
}

LINES.mage = ["Deux pouvoirs, une seule flamme. Donne, et je forge.", "Le château ne donne rien pour rien. Moi non plus. Deux contre un, c'est honnête.", "J'ai fondu des couronnes, des épées, des âmes. Tes babioles ne me font pas peur.", "Approche, petit chevalier. Mes creusets ont faim.", "Une fusion par étage. Plus, et le château s'en rendrait compte.", "Le feu et les ailes ? Ah… Tu as l'œil.", "Les grimoires de la Bibliothèque parlent de moi. Ils mentent tous un peu.", "Ce que je forge ne se défait jamais. Choisis bien.", "Le Roi Noir m'a demandé une épée, jadis. Je la lui ai faite trop bien.", "Chut. Le chaudron réfléchit."];
LINES.mageDone = ["Le creuset est froid. Reviens à l'étage suivant.", "Une seule fusion par étage, je te l'ai dit.", "Va, essaie ton nouveau jouet."];
LINES.bossSign = ["Un panneau griffé : « Le gardien de l'étage est derrière cette porte. »", "Des lettres gravées au couteau : « Derrière : le gardien. Ne reviens pas en arrière. »", "« Ici dort le gardien de l'étage. » Quelqu'un a ajouté : « Il ne dort pas. »"];

// icônes des pouvoirs de base ajoutés en v0.15
Object.assign(ICONS, {
  saut: P => { P.r(4, 6, 6, 5, '#7a4a2a').r(4, 10, 9, 2, '#4a2c1a').p(5, 7, '#a8704a'); for (let i = 0; i < 3; i++) P.l(5, 12 + i, 11, 12 + i, i % 2 ? '#9aa2c4' : '#dfe4f5'); P.l(13, 2, 13, 7, '#9fe8a0').l(11, 4, 13, 2, '#9fe8a0').l(15, 4, 13, 2, '#9fe8a0'); },
  planeur: P => { P.t(8, 2, 1, 14, 15, 14, '#3d3a8a'); P.t(8, 4, 4, 13, 12, 13, '#5a5ab0'); P.l(8, 2, 8, 14, '#8a9aff'); P.e(8, 3, 1.6, 1.6, '#e2c3a0'); },
  grimoire: P => { P.r(3, 5, 10, 9, '#6a2a1a').r(4, 6, 8, 7, '#8a3a2a').l(3, 13, 12, 13, '#e8dcc0'); P.e(8, 8, 2.2, 2.6, '#ff8a3a').p(8, 7, '#ffd76a'); P.t(6, 6, 10, 6, 8, 1, '#ff8a3a').p(8, 3, '#ffd76a'); },
  sceau: P => { const c = '#9fdcff'; P.l(8, 1, 8, 15, c).l(1, 8, 15, 8, c).l(3, 3, 13, 13, c).l(13, 3, 3, 13, c); P.e(8, 8, 2, 2, '#e8f8ff'); P.p(8, 1, '#ffffff').p(8, 15, '#ffffff'); },
  aura: P => { P.e(8, 8, 6.5, 6.5, '#b8862b').e(8, 8, 5, 5, null); P.e(8, 8, 2.6, 2.6, '#ffd76a').p(7, 7, '#fff7c0'); for (const [x, y] of [[8, 0], [8, 15], [0, 8], [15, 8]]) P.p(x, y, '#ffd76a'); },
  marteau: P => { P.l(4, 14, 10, 6, '#7a4a2a').l(5, 14, 11, 6, '#4a2c1a'); P.r(7, 2, 8, 5, '#9aa2c4').r(7, 2, 8, 1, '#dfe4f5').r(13, 2, 2, 5, '#6d7396'); P.p(2, 12, '#fff07a').p(1, 10, '#fff07a').p(3, 15, '#fff07a'); },
  regen: P => { P.e(8, 10, 4, 4, '#2fbf6a'); P.t(4, 10, 12, 10, 8, 1, '#2fbf6a'); P.e(8, 10, 2.4, 2.4, '#9ff7c0'); P.t(6, 10, 10, 10, 8, 5, '#9ff7c0'); P.p(8, 11, '#ffffff'); },
  chance: P => { for (const [x, y] of [[5, 5], [11, 5], [5, 10], [11, 10]]) P.e(x, y, 2.8, 2.8, '#3e9a3a'); P.e(8, 7.5, 2, 2, '#6fd76a'); P.p(5, 4, '#9ff79a').p(11, 4, '#9ff79a'); P.l(8, 9, 10, 15, '#2a6a2a'); },
  combo: P => { P.l(2, 13, 9, 2, '#dfe4f5').l(6, 14, 13, 3, '#ff9ad0').l(10, 15, 15, 6, '#dfe4f5'); P.p(9, 2, '#ffffff').p(13, 3, '#ffffff'); },
  lance: P => { P.l(2, 14, 11, 5, '#7a4a2a').l(3, 14, 12, 5, '#4a2c1a'); P.t(10, 4, 14, 2, 12, 6, '#dfe4f5'); P.t(12, 1, 15, 1, 14, 4, '#f2f5ff'); P.l(9, 7, 11, 9, '#ffd76a'); },
  elan: P => { P.l(2, 12, 9, 5, '#7fd6ff').l(2, 9, 7, 4, '#4a8aaa').l(3, 14, 11, 7, '#4a8aaa'); P.t(9, 2, 14, 7, 8, 9, '#dfe4f5'); P.p(12, 4, '#ffffff'); },
  eclipse: P => { P.e(8, 8, 6, 6, '#9a7aff'); P.e(8, 8, 5, 5, '#1a1030'); P.e(10, 7, 3.6, 3.6, null); for (const [x, y] of [[8, 1], [2, 11], [14, 11]]) P.p(x, y, '#d8c8ff'); },
  nova: P => { P.e(8, 8, 6.5, 6.5, '#2fbf9a'); P.e(8, 8, 5, 5, null); P.e(8, 8, 3, 3, '#6ff7d0'); P.p(8, 8, '#ffffff'); P.p(1, 1, '#9ff7e0').p(14, 2, '#9ff7e0').p(2, 14, '#9ff7e0').p(14, 14, '#9ff7e0'); },
  echo: P => { P.l(2, 13, 10, 3, '#5a4a8a').l(3, 13, 11, 3, '#5a4a8a'); P.l(5, 14, 13, 4, '#dfe4f5').l(6, 14, 14, 4, '#b8a8ff'); P.p(14, 3, '#ffffff'); },
  cristal: P => { P.e(5, 6, 3, 3, '#ff8aa8').e(10, 6, 3, 3, '#ff8aa8').t(2, 7, 13, 7, 7.5, 13, '#ff8aa8'); P.l(5, 4, 9, 10, '#ffd0e0').l(10, 4, 7, 9, '#c05a7a'); P.p(4, 5, '#ffffff'); },
  pillard: P => { P.r(3, 7, 10, 7, '#7a4a2a').r(3, 7, 10, 2, '#b8862b'); P.r(7, 9, 2, 2, '#ffd76a'); P.e(8, 4, 3, 2.4, '#e8e0cc'); P.p(7, 4, '#0b0a14').p(9, 4, '#0b0a14'); },
  lune: P => { P.e(8, 8, 6, 6, '#c8d8ff'); P.e(10.5, 6.5, 5, 5, null); P.p(4, 6, '#ffffff'); P.e(12, 12, 1.5, 2, '#ff5a6e'); }
});
// ---------- Pixel art : mage, creuset, fruit céleste, panneau du boss ----------
function makeFusionArt(scene) {
  makeFusionIcons(scene);
  { // le Mage Fusionneur : grande robe étoilée, chapeau pointu, bâton à orbe
    const P = new Pix(22, 32), robe = '#3a2466', robe2 = '#24164a', hi = '#5a3c96', gold = '#ffd76a';
    P.t(3, 31, 17, 31, 10, 11, robe); P.t(6, 31, 10, 31, 9, 15, robe2); P.l(10, 13, 10, 31, hi);
    for (const [x, y] of [[7, 22], [13, 26], [11, 18], [6, 28], [14, 20]]) P.p(x, y, gold);
    P.r(3, 30, 15, 2, robe2);
    P.e(10, 11, 3.6, 3, '#e8e2f0'); P.t(7, 12, 13, 12, 10, 19, '#e8e2f0'); P.l(10, 13, 10, 18, '#c8c0d8');
    P.r(8, 8, 5, 2, '#1a1030'); P.p(9, 9, '#9ff7e0').p(11, 9, '#9ff7e0');
    P.t(3, 8, 17, 8, 12, -1, robe); P.t(12, 0, 14, 0, 16, 3, robe); P.r(3, 7, 15, 2, robe2); P.l(4, 7, 16, 7, gold); P.p(9, 3, gold).p(11, 5, gold);
    P.l(17, 6, 17, 31, '#7a4a2a'); P.l(18, 6, 18, 31, '#4a2c1a'); P.e(17.5, 4, 2.4, 2.4, '#6ff7d0'); P.p(17, 3, '#e8fff8');
    P.l(13, 16, 16, 15, robe); P.p(16, 15, '#e2c3a0');
    P.outline().tex(scene, 'mage');
  }
  canvasTex(scene, 'crucible', 34, 24, (c) => {
    const k = '#0b0a14';
    c.fillStyle = k; c.fillRect(2, 6, 30, 14); c.fillRect(5, 19, 24, 3); c.fillRect(0, 4, 34, 4);
    c.fillStyle = '#2a2440'; c.fillRect(3, 7, 28, 12); c.fillStyle = '#3d3060'; c.fillRect(1, 5, 32, 2); c.fillStyle = '#6a5a9a'; c.fillRect(1, 5, 32, 1);
    c.fillStyle = '#51497a'; c.fillRect(4, 8, 3, 9);
    c.fillStyle = '#b05cff'; c.fillRect(3, 4, 28, 2); c.fillStyle = '#e0b0ff'; c.fillRect(8, 4, 6, 1); c.fillRect(20, 4, 4, 1);
    c.fillStyle = k; c.fillRect(6, 21, 3, 3); c.fillRect(25, 21, 3, 3);
    c.fillStyle = '#ffd76a'; c.fillRect(15, 11, 4, 4); c.fillStyle = '#b8862b'; c.fillRect(16, 12, 2, 2);
  });
  { // fruit céleste : fruit doré et nacré, feuille émeraude, étoile
    const P = new Pix(14, 16);
    P.e(7, 10, 5, 5, '#ffcf6a'); P.e(6, 9, 3.6, 3.6, '#ffe7a0'); P.e(5, 8, 1.6, 1.6, '#fffbe8'); P.p(4, 7, '#ffffff');
    P.e(9, 12, 2.4, 2, '#f0a040'); P.p(10, 13, '#e88aff').p(11, 11, '#e88aff');
    P.l(7, 5, 7, 3, '#7a4a2a'); P.e(10, 3, 2.4, 1.2, '#6ff7d0'); P.p(11, 3, '#c9fff0');
    P.p(2, 2, '#ffffff').p(2, 1, '#fff4c0').p(2, 3, '#fff4c0').p(1, 2, '#fff4c0').p(3, 2, '#fff4c0');
    P.outline('#3a1a2a').tex(scene, 'fruit');
  }
  { // autel de prière : statue d'ange qui prie
    const P = new Pix(16, 30), st = '#8a8aa8', st2 = '#5a5a78', hi = '#c8c8e0';
    P.r(2, 24, 12, 6, st2).r(2, 24, 12, 1, hi); P.r(4, 20, 8, 4, st);
    P.t(4, 20, 12, 20, 8, 8, st); P.e(8, 6, 2.6, 2.6, st); P.p(7, 6, '#0b0a14').p(9, 6, '#0b0a14');
    P.t(3, 12, 0, 4, 5, 9, st2); P.t(13, 12, 16, 4, 11, 9, st2); P.l(8, 11, 8, 15, hi); P.p(7, 12, hi).p(9, 12, hi);
    P.p(7, 7, '#9ff7e0').p(9, 7, '#9ff7e0');
    P.outline().tex(scene, 'shrine');
  }
  { // panneau en bois : crâne et flèche rouge
    const P = new Pix(20, 24), w1 = '#8a5a3a', w2 = '#5b3b2a';
    P.r(9, 10, 2, 14, w2); P.p(9, 10, w1);
    P.r(1, 2, 18, 11, w1); P.r(1, 11, 18, 2, w2); P.l(1, 6, 18, 6, w2);
    P.e(7, 6, 2.6, 2.4, '#e8e0cc'); P.r(6, 8, 3, 2, '#e8e0cc'); P.p(6, 6, '#0b0a14').p(8, 6, '#0b0a14'); P.p(7, 9, '#0b0a14');
    P.r(11, 6, 5, 1, '#ff3b3b'); P.t(15, 4, 15, 8, 18, 6, '#ff3b3b'); P.p(12, 5, '#ff8a6a');
    P.p(2, 3, '#0b0a14').p(17, 3, '#0b0a14').p(2, 11, '#0b0a14').p(17, 11, '#0b0a14');
    P.l(3, 12, 6, 9, '#3a2418');
    P.outline().tex(scene, 'bossSign');
  }
}

// ---------- Méthodes de la scène de jeu ----------
const FusionMixin = {
  makeMage(m) {
    const x = m.x, cx = m.circle, y = FLY;
    // cercle magique au sol
    const g = this.add.graphics().setDepth(11).setBlendMode('ADD');
    g.lineStyle(1, 0xb05cff, 0.9).strokeEllipse(cx, y - 1, 70, 12).lineStyle(1, 0x6ff7d0, 0.6).strokeEllipse(cx, y - 1, 54, 8);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.fillStyle(0xe0b0ff, 0.9).fillRect(cx + Math.cos(a) * 31 - 1, y - 1 + Math.sin(a) * 5 - 1, 2, 2); }
    this.tweens.add({ targets: g, alpha: { from: 1, to: 0.45 }, duration: 900, yoyo: true, repeat: -1 });
    this.add.image(cx, y, 'crucible').setOrigin(0.5, 1).setDepth(12);
    const gl = this.add.image(cx, y - 22, 'glow').setTint(0xb05cff).setAlpha(0.55).setScale(2.2, 1.2).setBlendMode('ADD').setDepth(25);
    this.tweens.add({ targets: gl, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
    this.add.particles(cx, y - 20, 'px', { emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-12, 0, 24, 2) }, speedY: { min: -40, max: -14 }, speedX: { min: -8, max: 8 }, lifespan: 1200, scale: { start: 1.1, end: 0 }, tint: [0xb05cff, 0xe0b0ff, 0x6ff7d0, 0xffd76a], frequency: 60, blendMode: 'ADD' }).setDepth(26);
    // deux braseros violets
    for (const dx of [-52, 52]) { this.add.image(cx + dx, y, 'brazier').setOrigin(0.5, 1).setDepth(11).setTint(0xb090ff); const fl = this.add.image(cx + dx - 1, y - 12, 'gflame').setScale(1.4).setTint(0xd090ff).setDepth(12); this.tweens.add({ targets: fl, scaleY: { from: 1.2, to: 1.7 }, duration: 160, yoyo: true, repeat: -1 }); this.add.image(cx + dx, y - 14, 'glow').setTint(0xb05cff).setAlpha(0.45).setScale(1.2).setBlendMode('ADD').setDepth(25); }
    const s = this.add.image(x, y, 'mage').setOrigin(0.5, 1).setScale(CHAR_SCALE).setDepth(12).setFlipX(true);
    this.tweens.add({ targets: s, y: y - 2, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.add.image(x + 9, y - 36, 'glow').setTint(0x6ff7d0).setAlpha(0.5).setScale(0.6).setBlendMode('ADD').setDepth(25);
    this.mage = { x, s };
    if (!this.rs.mg) { this.rs.mg = 1; this.time.delayedCall(450, () => this.game.events.emit('say', { name: 'Le Mage Fusionneur', text: this.rs.fz ? pick(Math.random, LINES.mageDone) : pick(Math.random, LINES.mage) })); }
  },
  makeBossSign(b) {
    this.add.image(b.x, FLY, 'bossSign').setOrigin(0.5, 1).setScale(CHAR_SCALE).setDepth(11).setFlipX(b.dir < 0);
    this.add.image(b.x, FLY - 20, 'glow').setTint(0xff3b3b).setAlpha(0.25).setScale(1.1).setBlendMode('ADD').setDepth(25);
    // deux crânes plantés de part et d'autre
    this.add.image(b.x - 14, FLY - 3, 'skull').setDepth(11); this.add.image(b.x + 15, FLY - 3, 'skull').setDepth(11).setFlipX(true);
    this.sign = b;
  },
  updateSign() {
    const b = this.sign; if (!b || this.signSaid || this.dead) return;
    if (Math.abs(this.player.x - b.x) < 36 && this.player.y > FLY - 50) { this.signSaid = true; Snd.sfx('roar'); this.game.events.emit('say', { text: pick(Math.random, LINES.bossSign), dur: 3800 }); }
  },
  makeFruit(x, y) {
    this.add.image(x, y, 'pedestal').setOrigin(0.5, 1).setDepth(11).setTint(0xfff0c0);
    const fy = y - 20;
    // rayons qui tournent lentement, halo pulsant, étincelles en orbite
    const rays = this.add.graphics({ x, y: fy }).setDepth(10).setBlendMode('ADD');
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, a2 = a + 0.13; rays.fillStyle(i % 2 ? 0xffe7a0 : 0xe8b0ff, 0.22).fillTriangle(0, 0, Math.cos(a) * 34, Math.sin(a) * 34, Math.cos(a2) * 34, Math.sin(a2) * 34); }
    this.tweens.add({ targets: rays, angle: 360, duration: 9000, repeat: -1 });
    const halo = this.add.image(x, fy, 'glow').setTint(0xffe7a0).setAlpha(0.55).setScale(1.3).setBlendMode('ADD').setDepth(11);
    this.tweens.add({ targets: halo, scale: 1.7, alpha: 0.3, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    const halo2 = this.add.image(x, fy, 'glow').setTint(0xc070ff).setAlpha(0.3).setScale(2.4).setBlendMode('ADD').setDepth(10);
    const beam = this.add.image(x, fy - 50, 'glow').setTint(0xfff4c0).setScale(0.7, 4).setAlpha(0.18).setBlendMode('ADD').setDepth(10);
    const ptc = this.add.particles(x, fy, 'px', { emitZone: { type: 'edge', source: new Phaser.Geom.Circle(0, 0, 14), quantity: 24 }, speedY: { min: -26, max: -8 }, lifespan: 1300, scale: { start: 1, end: 0 }, tint: [0xffffff, 0xffe7a0, 0xe8b0ff, 0x9ff7e0], frequency: 50, blendMode: 'ADD' }).setDepth(26);
    const fr = this.potionPick = this.add.image(x, fy, 'fruit').setDepth(12).setScale(CHAR_SCALE);
    this.tweens.add({ targets: fr, y: fy - 4, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.tweens.add({ targets: fr, angle: { from: -6, to: 6 }, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    if (fr.preFX) fr.preFX.addGlow(0xfff0b0, 3, 0, false, 0.1, 8);
    fr.g = halo; fr.extra = [rays, halo2, beam, ptc];
  },
  // autel de prière : une seule prière par autel, le résultat est une surprise
  pray() {
    if (this.rs.pr || !this.shrine) return; this.rs.pr = 1; const sh = this.shrine; this.shrine = null; if (sh.gl) sh.gl.destroy();
    const run = this.run, r = Math.random(), say = t => this.game.events.emit('say', { text: t, dur: 3000 });
    Snd.sfx('heal'); this.fx.explode(14, sh.x, FLY - 20);
    if (r < 0.3) { this.dropCoins(sh.x, FLY - 30, 10 + run.floor * 2); say('La statue pleure des larmes d\'or.'); }
    else if (r < 0.52) { run.hearts = run.maxHearts; this.ps.hearts = run.hearts; Snd.sfx('heal'); say('Une chaleur douce t\'enveloppe. Tes blessures se referment.'); }
    else if (r < 0.72 && run.hearts > 1) { run.hearts--; this.ps.hearts = run.hearts; this.cameras.main.flash(200, 120, 0, 30); say('La statue exige du sang… puis offre un présent.'); this.time.delayedCall(700, () => this.grantUpgrade(sh.x, FLY - 30)); }
    else if (r < 0.86) { run.bombs = Math.min(6, (run.bombs || 0) + 2); this.syncItems(); say('Deux bombes poussiéreuses roulent au pied de la statue.'); }
    else { Snd.sfx('roar'); say('Les yeux de la statue s\'allument. Tu n\'aurais pas dû.'); this.minions = this.minions || []; this.summon('bat', 2); this.roomHadEnemies = true; }
    Save.save();
  },
  openFusion() {
    if (this.rs.fz) { this.game.events.emit('say', { name: 'Le Mage Fusionneur', text: pick(Math.random, LINES.mageDone), dur: 2600 }); return; }
    Snd.sfx('whoosh'); Snd.sfx('bell'); this.ps.atk = 0; this.slash.setVisible(false); this.slash2.setVisible(false); this.player.setVelocity(0, 0); this.cameras.main.resetFX();
    this.registry.set('fused', null);
    this.scene.pause(); this.scene.launch('Fusion');
    this.events.once('resume', () => {
      const id = this.registry.get('fused'); if (!id) return;
      this.rs.fz = 1; Save.save();
      if (this.orbs) { this.orbs.forEach(o => { o.s.destroy(); o.g.destroy(); }); this.orbs = null; }
      this.refreshStats(); this.ps.hearts = this.run.hearts; this.makeOrbs();
      this.game.events.emit('toast', id);
      this.fx.explode(24, this.player.x, this.player.y); Snd.sfx('upgrade');
      this.time.delayedCall(600, () => this.game.events.emit('say', { name: 'Le Mage Fusionneur', text: pick(Math.random, ["Voilà. Ne le casse pas.", "Superbe. Si je puis me permettre.", "Le château n'a jamais rien vu de tel. Enfin, si. Mais c'était il y a longtemps.", "Va, et montre-leur."]), dur: 2600 }));
    });
  }
};

// ---------- Écran de fusion ----------
// Fermeture garantie : bouton ✕, bouton Retour, bouton tactile Roulade (« Retour »), Échap, et un bouton HTML
// de secours (#menuX) qui marche même si le canevas ne répond plus. Le jeu derrière est masqué (plus fluide).
function closeMenus() {
  const g = window.ROQUE; if (!g) return;
  const stg = g.scene.getScene('Settings'); if (stg && stg.sys.isActive()) { stg.close(); return; }
  const col = g.scene.getScene('Collection'); if (col && col.sys.isActive()) { col.close(); return; }
  const f = g.scene.getScene('Fusion');
  if (f && (f.sys.isActive() || f.sys.isPaused())) { if (f.close) f.close(true); else f.scene.stop(); }
  document.body.classList.remove('nopause', 'menu');
  ['Game', 'UI'].forEach(k => { const sc = g.scene.getScene(k); if (sc) sc.sys.setVisible(true); });
  const game = g.scene.getScene('Game'); if (game && game.sys.isPaused() && !g.scene.isActive('Roulette') && !g.scene.isActive('Pause')) game.scene.resume();
}
class FusionScene extends Phaser.Scene {
  constructor() { super('Fusion'); }
  create() {
    this.closed = false; this.busy = false; this.ready = false; this.t0 = Date.now();
    document.body.classList.add('nopause', 'menu');
    this.rollB = document.querySelector('#touch .o'); if (this.rollB) { this.rollTxt = this.rollB.textContent === 'Retour' ? 'Roulade' : this.rollB.textContent; this.rollB.textContent = 'Retour'; }
    try { this.build(); } catch (err) { console.error('Fusion :', err); this.close(true); }
  }
  build() {
    this.ctl = new Ctl(this, { mouse: true }); this.ctl.prime(); this.game.events.emit('hush'); this.game.events.emit('uncard');
    ['Game', 'UI'].forEach(k => { const sc = this.scene.get(k); if (sc) sc.sys.setVisible(false); });
    centerWide(this); this.add.rectangle(480, 270, 3000, 540, 0x0b0816, 1);
    this.add.text(480, 34, 'Le Mage Fusionneur', { fontFamily: TFONT, fontSize: '28px', fontStyle: '700', color: '#e0c8ff' }).setOrigin(0.5).setShadow(0, 0, '#b05cff', 10, true, true);
    const g = this.add.graphics(); TalkScene.prototype.ornament.call(this, g, 480, 58, 560, 0xc898ff, 0.85);
    this.add.text(480, 78, 'Donne 2 pouvoirs : il en forge 1 plus puissant qui garde leurs effets. Une fusion par étage.', { fontFamily: FONT, fontSize: '14px', color: '#b9b0e0' }).setOrigin(0.5);
    const run = Save.data.run, owned = fusionOwned(run), known = Save.data.fusions || [];
    // on ne voit que les recettes possibles maintenant, et celles déjà découvertes : le reste est à trouver soi-même
    // toutes les recettes sont affichées : d'abord celles possibles, puis celles dont tu as déjà un ingrédient
    const score = id => canFuse(run, id) ? 3 : FUSIONS[id].of.some(k => owned.includes(k)) ? 2 : known.includes(id) ? 1 : 0;
    this.ids = Object.keys(FUSIONS).sort((a, b) => score(b) - score(a));
    this.nOk = this.ids.filter(id => canFuse(run, id)).length;
    const hidden = Object.keys(FUSIONS).length - this.ids.filter(id => known.includes(id) || canFuse(run, id)).length;
    this.list = this.add.container(0, 0);
    const top = 96, bot = 440, RHt = 48;
    const mk = this.make.graphics({ add: false }); mk.fillStyle(0xffffff).fillRect(-1000, top, 3000, bot - top); this.list.setMask(mk.createGeometryMask());
    const name = k => k === 'epee' ? 'Petite épée' : UPG[k].n;
    this.rows = this.ids.map((id, i) => {
      const F = FUSIONS[id], y = top + 24 + i * RHt, ok = canFuse(run, id);
      const bg = this.add.rectangle(480, y, 720, RHt - 6, 0x16121f, 1).setStrokeStyle(1, 0x51497a).setInteractive({ useHandCursor: true });
      const icon = k => this.add.image(0, y, k === 'epee' ? 'ic_longue' : 'ic_' + k).setScale(1.8);
      const iA = icon(F.of[0]).setX(150), pl = this.add.text(176, y, '+', { fontFamily: FONT, fontSize: '16px', color: '#8f86b8' }).setOrigin(0.5), iB = icon(F.of[1]).setX(202);
      const ar = this.add.text(230, y, '→', { fontFamily: FONT, fontSize: '16px', color: '#c898ff' }).setOrigin(0.5);
      const iR = this.add.image(262, y, 'ic_' + id).setScale(2.2);
      const n = this.add.text(290, y - 10, F.n, { fontFamily: TFONT, fontSize: '15px', fontStyle: '700', color: '#' + F.c.toString(16).padStart(6, '0') }).setOrigin(0, 0.5);
      const d = this.add.text(290, y + 9, F.d, { fontFamily: FONT, fontSize: '11px', color: '#b9b0e0', wordWrap: { width: 420 }, maxLines: 2 }).setOrigin(0, 0.5);
      const miss = F.of.filter(k => !owned.includes(k)).map(name);
      const st = this.add.text(832, y, ok ? 'Possible !' : 'Il manque :\n' + miss.join(', '), { fontFamily: FONT, fontSize: ok ? '14px' : '11px', color: ok ? '#6ff7d0' : '#8a7aa0', align: 'right', wordWrap: { width: 130 } }).setOrigin(1, 0.5);
      if (!ok) [iA, iB, iR, n, d].forEach(o => o.setAlpha(0.5));
      // un toucher ne fait que choisir : la fusion se confirme avec le bouton « Fusionner »
      bg.on('pointerup', (pt) => { if (this.dragged || this.busy || this.closed || !this.isReady() || !this.freshDown) return; if (pt.worldY < top || pt.worldY > bot) return; if (this.sel !== i) { this.sel = i; this.armed = false; Snd.sfx('select'); this.refresh(); } });
      this.list.add([bg, iA, pl, iB, ar, iR, n, d, st]);
      return { bg, id, ok };
    });
    if (!this.rows.length) this.add.text(480, 230, 'Tu n\'as aucun pouvoir qui se marie avec un autre.\nOuvre des coffres, achète chez le marchand, puis reviens me voir.', { fontFamily: FONT, fontSize: '16px', color: '#cfc8f0', align: 'center', lineSpacing: 6 }).setOrigin(0.5);
    this.add.text(480, 452, this.ids.length + ' recettes en tout · ' + this.nOk + ' possible' + (this.nOk > 1 ? 's' : '') + ' maintenant · fais défiler la liste', { fontFamily: FONT, fontSize: '12px', color: '#8a7aa0' }).setOrigin(0.5);
    this.top = top; this.RHt = RHt; this.view = bot - top;
    this.scroll = 0; this.maxScroll = Math.max(0, this.ids.length * RHt - this.view + 8);
    this.input.on('pointerdown', (pt) => { this.dragY = pt.y; this.drag0 = this.scroll; this.dragged = false; this.freshDown = this.isReady(); });
    this.input.on('pointermove', (pt) => { if (!pt.isDown || this.dragY === undefined) return; const dy = (pt.y - this.dragY) / RES; if (Math.abs(dy) > 6) this.dragged = true; if (this.dragged) this.setScroll(this.drag0 - dy); });
    this.input.on('wheel', (pt, o, dx, dy) => this.setScroll(this.scroll + dy * 0.5));
    this.back = this.add.text(480, 484, 'Retour', { fontFamily: FONT, fontSize: '20px', color: '#cfc8f0', backgroundColor: '#221a38', padding: { x: 22, y: 6 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.back.on('pointerdown', () => this.close());
    this.fuseB = this.add.text(600, 484, '✦ Fusionner', { fontFamily: FONT, fontSize: '20px', color: '#0b0816', backgroundColor: '#6ff7d0', padding: { x: 22, y: 6 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);
    this.fuseB.on('pointerdown', () => { this.fuseDown = this.isReady() && !this.busy; });
    this.fuseB.on('pointerup', () => { if (this.fuseDown && this.isReady() && !this.busy && !this.closed) this.fuse(); this.fuseDown = false; });
    const xb = this.add.text(880, 34, '✕', { fontFamily: FONT, fontSize: '30px', color: '#efeaff', backgroundColor: '#2a1f44', padding: { x: 12, y: 2 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    xb.on('pointerdown', () => this.close());
    this.msg = this.add.text(480, 522, '', { fontFamily: FONT, fontSize: '13px', color: '#ffd76a' }).setOrigin(0.5);
    this.msg.setText(this.nOk ? (IS_TOUCH ? 'Touche une recette pour la choisir, puis le bouton Fusionner.' : 'Clique une recette puis « Fusionner » (ou flèches et 2 fois Entrée). Échap ou clic droit pour partir.') : (IS_TOUCH ? 'Touche Retour pour partir.' : 'Échap ou Entrée pour partir.'));
    // rien n'est choisi à l'ouverture : aucune fusion ne peut partir par accident
    this.sel = this.rows.length; this.armed = false; this.refresh();
  }
  refresh() {
    this.rows.forEach((r, i) => { const on = i === this.sel; r.bg.setStrokeStyle(on ? 2 : 1, on ? (r.ok ? 0x6ff7d0 : 0xc898ff) : r.ok ? 0x3e8a78 : 0x51497a).setFillStyle(on ? 0x2a1f44 : r.ok ? 0x182a2a : 0x16121f, 1); });
    if (this.sel < this.rows.length) { const y = this.sel * this.RHt; if (y - this.scroll > this.view - this.RHt - 4) this.setScroll(y - this.view + this.RHt + 4); else if (y - this.scroll < 0) this.setScroll(y); }
    this.back.setColor(this.sel === this.rows.length ? '#6ff7d0' : '#cfc8f0').setText(this.sel === this.rows.length ? '› Retour ‹' : 'Retour');
    const r = this.rows[this.sel], can = !!(r && r.ok);
    this.fuseB.setVisible(can); this.back.setX(can ? 360 : 480);
    if (can) this.fuseB.setText(this.armed ? '✦ Confirmer ?' : '✦ Fusionner');
  }
  isReady() { return Date.now() - this.t0 > 500; }
  setScroll(v) { this.scroll = Phaser.Math.Clamp(v, 0, this.maxScroll); this.list.y = -this.scroll; }
  fuse() {
    const r = this.rows[this.sel]; if (!r) return this.close();
    const run = Save.data.run, F = FUSIONS[r.id];
    if (!canFuse(run, r.id)) { Snd.sfx('deny'); this.msg.setText('Il te faut : ' + F.of.map(k => k === 'epee' ? 'Petite épée' : UPG[k].n).join(' + ')); return; }
    this.busy = true; doFusion(run, r.id);
    Save.data.fusions = Save.data.fusions || []; const isNew = !Save.data.fusions.includes(r.id); if (isNew) Save.data.fusions.push(r.id);
    Save.save(); this.registry.set('fused', r.id);
    Snd.sfx('zap'); Snd.sfx('upgrade');
    // écran de résultat léger, qui se ferme d'un simple toucher (ou tout seul)
    this.list.setVisible(false); this.fuseB.setVisible(false); this.back.setVisible(false);
    this.add.rectangle(480, 270, 3000, 540, 0x0b0816, 1);
    const col = '#' + F.c.toString(16).padStart(6, '0');
    this.add.image(480, 210, 'glow').setTint(F.c).setAlpha(0.35).setScale(2.2).setBlendMode('ADD');
    const ic = this.add.image(480, 210, 'ic_' + r.id).setScale(2); this.tweens.add({ targets: ic, scale: 6, duration: 350, ease: 'Back.Out' });
    this.add.particles(480, 210, 'px', { speed: { min: 60, max: 220 }, lifespan: 700, scale: { start: 2, end: 0 }, blendMode: 'ADD', tint: [F.c, 0xffffff, 0xb05cff], emitting: false }).explode(24);
    this.add.text(480, 300, F.n, { fontFamily: TFONT, fontSize: '28px', fontStyle: '700', color: col, stroke: '#0b0a14', strokeThickness: 5 }).setOrigin(0.5);
    if (isNew) this.add.text(480, 270, '✦ Nouvelle recette découverte ✦', { fontFamily: FONT, fontSize: '14px', color: '#ffd76a' }).setOrigin(0.5);
    this.add.text(480, 336, F.d, { fontFamily: FONT, fontSize: '17px', color: '#efeaff', align: 'center', wordWrap: { width: 600 } }).setOrigin(0.5, 0);
    this.add.text(480, 440, IS_TOUCH ? 'Touche l\'écran pour continuer' : 'Appuie sur une touche pour continuer', { fontFamily: FONT, fontSize: '15px', color: '#8f86b8' }).setOrigin(0.5);
    this.tDone = Date.now();
    const go = () => { if (Date.now() - this.tDone > 350) this.close(); };
    this.input.on('pointerdown', go); this.input.keyboard.on('keydown', go);
    this.autoT = setTimeout(() => this.close(), 4000);
  }
  close(force) {
    if (this.closed) return; this.closed = true; clearTimeout(this.autoT);
    if (this.rollB) this.rollB.textContent = this.rollTxt || 'Roulade';
    document.body.classList.remove('nopause', 'menu');
    ['Game', 'UI'].forEach(k => { const sc = this.scene.get(k); if (sc) sc.sys.setVisible(true); });
    this.scene.stop(); this.scene.resume('Game');
  }
  update() {
    if (this.closed || !this.ctl) return;
    this.ctl.update();
    if (this.busy) { if (Date.now() - this.tDone > 350 && (Touch.attack || Touch.jump || Touch.act || Touch.roll || this.ctl.pressed('confirm') || this.ctl.pressed('act') || this.ctl.pressed('roll') || this.ctl.pressed('back'))) this.close(); return; }
    const n = this.rows.length + 1;
    if (this.ctl.pressed('back') || this.ctl.pressed('roll') || this.ctl.pressed('pause')) return this.close();
    if (!this.isReady()) return;
    if (this.ctl.pressed('up')) { this.sel = (this.sel + n - 1) % n; this.armed = false; Snd.sfx('select'); this.refresh(); }
    if (this.ctl.pressed('down')) { this.sel = (this.sel + 1) % n; this.armed = false; Snd.sfx('select'); this.refresh(); }
    // au clavier / à la manette : un 1er appui arme la fusion, le 2e la confirme
    if (this.ctl.pressed('confirm') || this.ctl.pressed('act')) {
      const r = this.rows[this.sel];
      if (!r) this.close(); else if (!r.ok) this.fuse(); else if (!this.armed) { this.armed = true; Snd.sfx('select'); this.msg.setText('Appuie encore pour fusionner : ' + FUSIONS[r.id].n); this.refresh(); } else this.fuse();
    }
  }
}
