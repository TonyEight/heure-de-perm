// Mesure si les adversaires jouent comme à une vraie table, face à des cibles écrites dans docs/realisme.md.
// node tests/realisme.js [donnes]            habitudes de jeu, moins de deux minutes
// node tests/realisme.js parcours [parties]  difficulté des 60 niveaux, compter plusieurs dizaines de minutes
const fs = require('fs'), path = require('path'), S = f => fs.readFileSync(path.join(process.env.CODE || path.join(__dirname, '../build/code'), f + '.js'), 'utf8');
const { JEUX, NIVEAUX, TEMPER, BEL } = new Function(['base', 'belote', 'domino', 'chinois', 'donnees'].map(S).join('\n') + ';return {JEUX,NIVEAUX,TEMPER,BEL}')();
let rates = 0;
const pc = (a, b) => b ? a / b * 100 : 0;
const veut = (nom, v, min, max) => { const ok = v >= min && v <= max; if (!ok) rates++; console.log(`${ok ? 'ok     ' : 'ÉCHEC  '} ${nom} : ${v.toFixed(1)} (attendu entre ${min} et ${max})`); };

if (process.argv[2] === 'parcours') {
  const N = +process.argv[3] || 20, an = [[0, 0], [0, 0], [0, 0]], bas = [];
  NIVEAUX.forEach((x, i) => {
    const J = JEUX[x.jeu], eq = x.jeu === 'belote' || x.o.equipes; let ok = 0;
    for (let g = 0; g < N; g++) {
      const e = J.nouvelle({ ...x.o, mains: ['normal', ...x.gens.map(k => TEMPER[k].bat)] }, g * 7717 + i);
      while (e.phase !== 'fin') { if (e.phase === 'finDonne') { J.continuer(e); continue; } const j = e.tour; J.joue(e, J.ia(e, j ? (eq && j === 2 ? Math.max(1, x.f) : x.f) : 2, j ? TEMPER[x.gens[j - 1]] : undefined)); }
      const v = e.victoires, devant = x.jeu === 'chinois' ? e.scores.filter(s => s < e.scores[0]).length : v && !eq ? v.filter(s => s > v[0]).length : 9;
      if (eq ? e.gagnant % 2 === 0 : e.gagnant === 0) ok++;                                   // gagné
      else if (x.jeu === 'domino' && v[0] === e.o.manches - 1) ok++;                          // perdu d'une manche
      else if (devant === 1 && (x.jeu === 'chinois' ? e.n > 2 : e.n === 4 && v[0] > 0)) ok++; // deuxième
    }
    const a = Math.floor(i / 20); an[a][0] += ok; an[a][1] += N; if (pc(ok, N) < 20) bas.push(x.titre); console.log(`        ${x.titre} : ${pc(ok, N).toFixed(0)} %`);
  });
  veut('Seconde, niveaux validés au premier essai (%)', pc(...an[0]), 54, 70); veut('Première, niveaux validés au premier essai (%)', pc(...an[1]), 47, 62); veut('Terminale, niveaux validés au premier essai (%)', pc(...an[2]), 38, 54); veut('Niveaux presque impossibles', bas.length, 0, 0);
} else {
  const N = +process.argv[2] || 700, NOM = ['débutants', 'tranquilles', 'sérieux', 'redoutables'];
  for (const f of [0, 1, 2, 3]) { // belote classique
    const J = JEUX.belote, e = J.nouvelle({ cible: 1e9, annonces: false }, f * 1e5 + 7); let d = 0, ok = 0, re = 0, v9 = 0, v9p = 0;
    while (d < N) {
      if (e.phase === 'finDonne') { d++; if (e.resu.etat === 'fait') ok++; J.continuer(e); continue; }
      const m = J.ia(e, f), k = e.donne, ph = e.phase;
      if (ph === 'prise1') { const at = e.mains[e.tour].concat(e.retourne).filter(c => c >> 3 === e.retourne >> 3).map(c => c & 7); if (at.includes(4) && at.includes(2)) { v9++; if (!m.passe) v9p++; } }
      J.joue(e, m); if (/prise/.test(ph) && e.donne > k) re++;
    }
    veut(`Belote, ${NOM[f]} : contrats tenus (%)`, pc(ok, d), 70, 88); veut(`Belote, ${NOM[f]} : valet et neuf pris au premier tour (%)`, pc(v9p, v9), 88, 100); veut(`Belote, ${NOM[f]} : donnes où personne ne prend (%)`, pc(re, d + re), 3, 16);
  }
  for (const f of [1, 2, 3]) { // contrée
    const J = JEUX.belote, e = J.nouvelle({ contree: true, cible: 1e9, annonces: false, sansTout: false }, 5 + f), M = Math.ceil(N * .8); let d = 0, ok = 0, co = 0, cc = 0, h = 0;
    while (d < M) { if (e.phase === 'finDonne') { const o = e.resu.etat === 'fait'; d++; if (o) ok++; if (e.contrat.v >= 110) h++; if (e.mult > 1) { co++; if (!o) cc++; } J.continuer(e); continue; } J.joue(e, J.ia(e, f)); }
    veut(`Contrée, ${NOM[f]} : contrats tenus (%)`, pc(ok, d), 65, 85); veut(`Contrée, ${NOM[f]} : annonces à 110 et plus (%)`, pc(h, d), 15, 45); veut(`Contrée, ${NOM[f]} : contrats coinchés (%)`, pc(co, d), 4, 22); veut(`Contrée, ${NOM[f]} : coinches réussies (%)`, pc(cc, co), 58, 95);
  }
  for (const f of [2, 3]) { // le dix donné au partenaire maître, quand l'as de la couleur court encore
    const J = JEUX.belote, B = BEL, e = J.nouvelle({ cible: 1e9, annonces: false }, 40 + f); let n = 0, refus = 0, d = 0;
    while (d < N) {
      if (e.phase === 'finDonne') { d++; J.continuer(e); continue; } const m = J.ia(e, f);
      if (e.phase === 'jeu' && e.pli.length === 3 && e.pli[B.maitre(e.pli, e.atout)].j % 2 === e.tour % 2) {
        const l = J.coups(e).map(x => x.c), main = e.mains[e.tour], vu = c => e.vus.includes(c) || main.includes(c) || e.pli.some(z => z.c === c);
        if (l.some(c => c >> 3 !== e.atout && (c & 7) === 3 && !vu(c + 4)) && l.some(c => !B.pts(c, e.atout))) { n++; if (B.pts(m.c, e.atout) < 10) refus++; }
      }
      J.joue(e, m);
    }
    veut(`Belote, ${NOM[f]} : dix refusé au partenaire maître (%)`, pc(refus, n), 0, 10);
  }
  for (const f of [2, 3]) { // une paire cassée pour rien : une carte seule et plus petite passait, sans suite, couleur ni brelan à protéger
    const J = JEUX.chinois, e = J.nouvelle({ limite: 1e9 }, 60 + f); let n = 0, casse = 0, d = 0;
    while (d < N * .6) {
      if (e.phase === 'finDonne') { d++; J.continuer(e); continue; } const m = J.ia(e, f), main = e.mains[e.tour];
      if (e.table?.q.n === 1 && m.l && e.mains.every(h => h.length > 3)) {
        const rang = r => main.filter(x => x >> 2 === r).length, suite = [0, 1, 2, 3, 4, 5, 6, 7].some(r => [0, 1, 2, 3, 4].every(k => rang(r + k))) || [0, 1, 2, 3].some(k => main.filter(x => (x & 3) === k).length > 4);
        const seule = main.find(x => x > e.table.q.f && rang(x >> 2) === 1 && x >> 2 < 12); if (!suite && main.length > 5 && seule !== undefined) { n++; if (m.l[0] > seule && rang(m.l[0] >> 2) === 2 && m.l[0] >> 2 < 11) casse++; }
      }
      J.joue(e, m);
    }
    veut(`Poker chinois, ${NOM[f]} : paire cassée pour rien (%)`, pc(casse, n), 0, 3);
  }
  // Domino et poker chinois : le joueur mesuré affronte trois débutants, sur les mêmes donnes
  const T = []; for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) T.push([a, b]);
  const dom = f => {
    const J = JEUX.domino, M = N * 3, r = { gagne: 0, moi: 0, eux: 0, pts: 0 }; let tm = 0, te = 0, db = 0, dg = 0;
    for (let g = 0; g < M; g++) {
      const e = J.nouvelle({ joueurs: 4, manches: 99, chire: false, melange: 'parfait' }, g * 31 + 1); db += e.mains[0].filter(x => T[x][0] === T[x][1]).length;
      while (!/^fin/.test(e.phase)) { const j = e.tour, m = J.ia(e, j ? 0 : f); if (j) { te++; if (m.passe) r.eux++; } else { tm++; if (m.passe) r.moi++; } J.joue(e, m); }
      if (e.main === 0) r.gagne++; for (const x of e.mains[0]) { r.pts += T[x][0] + T[x][1]; if (T[x][0] === T[x][1]) dg++; }
    }
    return { gagne: pc(r.gagne, M), moi: pc(r.moi, tm), eux: pc(r.eux, te), pts: r.pts / M, dbl: pc(dg, db) };
  };
  const chi = f => {
    const J = JEUX.chinois, M = Math.ceil(N * .6), r = { gagne: 0, gache: 0, reste: 0 }; let n = 0;
    for (let g = 0; g < M; g++) {
      const e = J.nouvelle({ variante: 'course', donnes: 99, melange: 'parfait' }, g * 53 + 1);
      while (!/^fin/.test(e.phase)) { const j = e.tour, m = J.ia(e, j ? 0 : f); if (!j && e.table && e.table.q.n === 1 && J.coups(e).some(x => x.l && x.l[0] >> 2 < 12) && e.mains[0].some(c => c >> 2 === 12) && m.l) { n++; if (m.l[0] >> 2 === 12) r.gache++; } J.joue(e, m); }
      if (!e.mains[0].length) r.gagne++; r.reste += e.mains[0].length;
    }
    return { gagne: pc(r.gagne, M), gache: pc(r.gache, n), reste: r.reste / M };
  };
  const d0 = dom(0), d3 = dom(3), c0 = chi(0), c3 = chi(2);
  veut('Domino à quatre, redoutable contre trois débutants : manches gagnées (%)', d3.gagne, 31, 50);
  veut(`Domino, le bon joueur boude moins (${d0.moi.toFixed(1)} puis ${d3.moi.toFixed(1)} %)`, d0.moi - d3.moi, .8, 12); veut(`Domino, il fait bouder les autres (${d0.eux.toFixed(1)} puis ${d3.eux.toFixed(1)} %)`, d3.eux - d0.eux, .8, 12);
  veut(`Domino, il garde moins de doubles (${d0.dbl.toFixed(0)} puis ${d3.dbl.toFixed(0)} %)`, d0.dbl - d3.dbl, 3, 40); veut(`Domino, il garde moins de points (${d0.pts.toFixed(1)} puis ${d3.pts.toFixed(1)})`, d0.pts - d3.pts, .3, 9);
  veut('Poker chinois, sérieux contre trois débutants : donnes gagnées (%)', c3.gagne, 33, 60);
  veut(`Poker chinois, il claque moins un 2 quand une carte plus petite suffit (${c0.gache.toFixed(0)} puis ${c3.gache.toFixed(0)} %)`, c0.gache - c3.gache, 3, 90); veut(`Poker chinois, il finit avec moins de cartes (${c0.reste.toFixed(1)} puis ${c3.reste.toFixed(1)})`, c0.reste - c3.reste, .4, 12);
}
console.log(rates ? `Réalisme : ${rates} mesure(s) hors cible` : 'Réalisme : toutes les mesures sont dans les cibles'); if (rates) process.exitCode = 1;
