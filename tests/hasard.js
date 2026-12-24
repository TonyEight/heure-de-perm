// Mesure le hasard et la mémoire du paquet : aucune carte favorisée, et des plis qui laissent une trace. node tests/hasard.js [donnes]
const fs = require('fs'), path = require('path'), S = f => fs.readFileSync(path.join(__dirname, '../build/code', f), 'utf8');
const M = new Function(['base', 'belote', 'domino', 'chinois'].map(x => S(x + '.js')).join('\n') + ';return {JEUX,semence,hasard,entier,melange,suite,batMain,batRiffle,rebat,derive}')();
const { JEUX, semence, entier, suite } = M, N = +process.argv[2] || 4000, vrai = (c, m) => { console.log((c ? 'ok      ' : 'ÉCHEC   ') + m); if (!c) process.exitCode = 1; }, pc = x => (x * 100).toFixed(1) + ' %';
const joueDonne = (J, e) => { let k = 0; while (e.phase !== 'finDonne' && e.phase !== 'fin' && k++ < 600) J.joue(e, J.ia(e, e.phase === 'range' ? 4 : 1)); };
// 1. le générateur
{ const e = { g: 1 }, c = Array(7).fill(0); for (let i = 0; i < 70000; i++) c[entier(e, 7)]++; const x = c.reduce((a, v) => a + (v - 10000) ** 2 / 10000, 0); vrai(x < 22.5, `tirages réguliers, écart ${x.toFixed(1)} pour 22,5 au plus`); }
{ const s = new Set(); for (let i = 0; i < 30000; i++) s.add(M.melange(suite(52), { g: semence() }).join()); vrai(s.size === 30000, '30 000 mélanges, aucun en double'); }
vrai(JSON.stringify(JEUX.belote.nouvelle({}, 5).mains) === JSON.stringify(JEUX.belote.nouvelle({}, 5).mains) && JSON.stringify(JEUX.belote.nouvelle({}).mains) !== JSON.stringify(JEUX.belote.nouvelle({}).mains), 'même graine, même donne ; sans graine, une donne neuve');
vrai(semence().length === 4 && JSON.stringify(semence(JSON.parse(JSON.stringify(semence([1, 2, 3, 4]))))) === '[1,2,3,4]', 'le hasard se garde avec la partie');
// 2. des donnes à la suite, comme dans une longue partie
const CAS = [['belote', { cible: 1e9 }, 32], ['belote', { contree: true, cible: 1e9 }, 32], ['domino', { joueurs: 4, manches: 1e9, chire: false }, 28], ['chinois', { limite: 1e9 }, 52], ['chinois', { variante: 'treize', limite: 1e9 }, 52]], res = {};
for (const [jeu, o, nb] of CAS) for (const melange of ['coupe', 'table', 'battu', 'parfait']) {
  const treize = o.variante === 'treize', J = JEUX[jeu], cle = jeu + (o.contree ? ' contrée' : treize ? ' treize' : ''), T = jeu === 'chinois' ? N / 4 : N; if (jeu === 'domino' && melange === 'coupe' || treize && melange !== 'table') continue;
  const e = J.nouvelle({ ...o, melange, mains: ['normal', 'frime', 'soigneux', 'brouillon'] }, 77), qui = Array.from({ length: nb }, () => Array(4).fill(0)); let liens = 0, ens = 0, base = 0, tot = 0, longues = 0; // 'chez' : où chaque carte est retombée
  for (let d = 0; d < T; d++) {
    joueDonne(J, e); const g = jeu === 'belote' ? e.tas?.flat() || [] : jeu === 'domino' ? [e.gauche.concat(e.droite).map(x => x.t)].flatMap(l => l.slice(1).map((t, i) => [l[i], t])) : treize ? e.rangs.flat() : e.vus.slice(1).map((c, i) => [e.vus[i], c]);
    J.continuer(e); const m = jeu === 'belote' && !o.contree ? (() => { const x = JSON.parse(JSON.stringify(e)); J.joue(x, J.coups(x)[1]); return x.mains; })() : e.mains, chez = Array(nb).fill(-1); m.forEach((l, j) => l.forEach(c => { chez[c] = j; qui[c][j]++; }));
    if (new Set(m.flat()).size !== m.flat().length || m.flat().length !== nb) { vrai(false, 'cartes perdues'); process.exit(1); }
    for (const l of g) for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) { tot++; if (chez[l[a]] === chez[l[b]]) ens++; } if (jeu === 'belote') longues += m.filter(l => [0, 1, 2, 3].some(c => l.filter(x => x >> 3 === c).length >= 5)).length / 4;
  }
  const att = T / 4, chi = qui.flat().reduce((a, v) => a + (v - att) ** 2 / att, 0) / (nb * 3); res[cle] ||= {}; res[cle][melange] = { ens: ens / tot, chi, longues: longues / T };
  console.log(`        ${cle}, ${melange} : cartes du même pli encore dans la même main ${pc(ens / tot)}, équilibre ${chi.toFixed(2)}${jeu === 'belote' ? `, mains à cinq cartes de même couleur ${pc(longues / T)}` : ''}`);
  if (melange !== 'coupe') vrai(chi < 1.45, `${cle}, ${melange} : personne n'est favorisé`);
}
for (const k of ['belote', 'belote contrée']) { const r = res[k]; vrai(r.coupe.ens > r.table.ens && r.table.ens > r.parfait.ens * 1.04 && r.battu.ens < r.table.ens, `${k} : les plis laissent une trace, et bien battre l'efface`); }
// une couleur ramassée ensemble revient en mains longues, sauf quand le paquet est mélangé à la perfection
const longue = {}; for (const melange of ['table', 'parfait']) {
  const J = JEUX.belote, e = J.nouvelle({ contree: true, cible: 1e9, melange }, 91); let n = 0, q = 0;
  for (let d = 0; d < N * 3; d++) { joueDonne(J, e); const p = e.tas.flat(); J.continuer(e); if (p.length === 8) for (let s = 0; s < 4; s++) if (p.filter(l => l.filter(x => x >> 3 === s).length >= 3).length >= 2) { n++; if (e.mains.some(l => l.filter(x => x >> 3 === s).length >= 4)) q++; } }
  longue[melange] = q / n;
} vrai(longue.table > longue.parfait * 1.15, `belote : après deux plis d'une même couleur, un joueur en reçoit quatre ou plus ${pc(longue.table)} du temps, contre ${pc(longue.parfait)} avec un hasard pur`);
// 3. qui donne au poker chinois, selon le réglage
for (const [q, bon] of [['perdant', e => e.resu.s[JEUX.chinois.gestes(e).donneur] === Math.max(...e.resu.s)], ['gagnant', e => e.resu.s[JEUX.chinois.gestes(e).donneur] === Math.min(...e.resu.s)], ['tour', e => JEUX.chinois.gestes(e).donneur === (e.donneur + 1) % 4]]) {
  const J = JEUX.chinois, e = J.nouvelle({ limite: 1e9, quiDonne: q }, 8); let ok = 0; for (let i = 0; i < 40; i++) { joueDonne(J, e); const d = J.gestes(e).donneur; if (bon(e)) { J.continuer(e); if (e.donneur === d) ok++; } else J.continuer(e); } vrai(ok === 40, `poker chinois, ${q} : le bon joueur donne, ${ok} fois sur 40`);
}
