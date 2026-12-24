// Simule des milliers de parties et vérifie que les règles tiennent. node tests/moteurs.js [n]
const fs = require('fs'), path = require('path'), S = f => fs.readFileSync(path.join(__dirname, '../build/code', f), 'utf8');
const { BEL, DOM, CHI, FORCES, JEUX } = new Function(['base', 'belote', 'domino', 'chinois'].map(x => S(x + '.js')).join('\n') + ';return {BEL,DOM,CHI,FORCES,JEUX}')();
const N = +process.argv[2] || 60, vrai = (c, m) => { if (!c) throw new Error(m); };
function partie(jeu, o, g, niv) {
  const J = JEUX[jeu]; let e = J.nouvelle(o, g), k = 0; const cap = [0, 0]; let tmax = 0;
  while (e.phase !== 'fin') {
    vrai(k++ < 9000, 'partie sans fin ' + JSON.stringify(o));
    if (e.phase === 'finDonne') {
      if (jeu === 'belote') { const r = e.resu; if (!o.contree && r.capot < 0 && e.atout < 4) vrai(e.pts[0] + e.pts[1] === 162, 'total belote ' + e.pts); if (r.etat === 'dedans') cap[1]++; else cap[0]++; }
      if (jeu === 'chinois' && o.variante === 'treize') { vrai(e.resu.s.reduce((a, b) => a + b, 0) === 0, 'somme non nulle'); vrai(e.resu.ok.every(x => x), 'rangement incorrect'); }
      J.continuer(e); e = JSON.parse(JSON.stringify(e)); continue;
    }
    const l = J.coups(e), t = performance.now(), m = J.ia(e, niv[e.tour]); tmax = Math.max(tmax, performance.now() - t);
    if (e.phase !== 'range') vrai(l.some(x => JSON.stringify(x) === JSON.stringify(m)), jeu + ' coup interdit ' + JSON.stringify(m) + JSON.stringify(l).slice(0, 200));
    J.joue(e, m);
    if (jeu === 'domino') vrai(e.mains.flat().length + e.talon.length + e.vus.length === 28, 'dominos perdus');
  }
  return { e, cap, tmax };
}
module.exports = { partie, BEL, DOM, CHI, JEUX };
if (require.main !== module) return;
const essais = [
  ['belote', { cible: 501 }], ['belote', { cible: 501, annonces: false, pisser: true, defausseLibre: false }], ['belote', { contree: true, cible: 1000 }], ['belote', { contree: true, donnes: 4, sansTout: false }],
  ['domino', {}], ['domino', { joueurs: 4 }], ['domino', { joueurs: 4, equipes: true }], ['domino', { joueurs: 2, pioche: true }], ['domino', { points: 100, depart: 'double' }],
  ['chinois', {}], ['chinois', { joueurs: 3, toutes: true, basses: true, retour: false }], ['chinois', { joueurs: 2, donnes: 5, derniere: false, deuxCher: true, couleurHaut: false, gagnantCommence: true }], ['chinois', { variante: 'treize', donnes: 4 }]
];
for (const [jeu, o] of essais) {
  let v = 0, tm = 0, d = 0; const c = [0, 0], fort = o.equipes || jeu === 'belote' ? [3, 0, 3, 0] : [3, 0, 0, 0], M = jeu === 'chinois' ? Math.ceil(N / 3) : N, t = Date.now();
  for (let g = 0; g < M; g++) { const r = partie(jeu, o, g * 7919 + 1, fort); if (jeu === 'belote' || o.equipes ? r.e.gagnant % 2 === 0 : r.e.gagnant === 0) v++; tm = Math.max(tm, r.tmax); c[0] += r.cap[0]; c[1] += r.cap[1]; d += r.e.donne; }
  console.log(jeu, JSON.stringify(o), `le fort gagne ${Math.round(v / M * 100)} %, ${(d / M).toFixed(1)} donnes, coup le plus long ${tm.toFixed(0)} ms`, jeu === 'belote' ? `contrats faits ${Math.round(c[0] / (c[0] + c[1]) * 100)} %` : '', (Date.now() - t) + ' ms');
}
console.log('Moteurs : tout est bon');
