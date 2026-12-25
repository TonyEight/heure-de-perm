// Photographie les écrans. node tests/ecrans.js dossier [tel|ordi|petit]
const { chromium } = require('playwright'), path = require('path'), D = process.argv[2];
(async () => {
  const b = await chromium.launch(), err = [];
  for (const [nom, vp] of [['tel', { width: 390, height: 780 }], ['ordi', { width: 1280, height: 800 }], ['petit', { width: 740, height: 360 }]].filter(x => !process.argv[3] || x[0] === process.argv[3])) {
    const p = await b.newPage({ viewport: vp }); p.on('pageerror', e => err.push(nom + ' ' + e.message)); p.on('console', m => m.type() === 'error' && err.push(nom + ' ' + m.text()));
    await p.goto('file://' + path.join(__dirname, '../index.html')); await p.waitForTimeout(400);
    const photo = async n => { await p.screenshot({ path: `${D}/${nom}-${n}.png` }); };
    await photo('1accueil'); await p.evaluate(() => { S.nom = 'Alex'; S.inscrit = 1; S.lu = { domino: 1, belote: 1, chinoiscourse: 1, chinoistreize: 1, chinois: 1 }; rythme(3); S.r.donne = 3; S.grav = { premier: '2026-01-01', cochon1: '2026-01-01', capot: '2026-01-01', bloque5: '2026-01-01' }; S.notes = { 0: { n: 14, b: 1 }, 1: { n: 9 }, 2: { n: 17 } }; garde(); });
    for (const [e, a] of [['inscription'], ['agenda'], ['niveau', 3], ['libre'], ['carnet', 'gravures'], ['carnet', 'classe'], ['reglages'], ['reglages', 'table'], ['reglages', 'parler'], ['epilogue']]) { await p.evaluate(([e, a]) => vers(e, a), [e, a]); await p.waitForTimeout(150); await photo('2' + e + (a || '')); }
    const joue = async (n, id, graine, k, o) => { await p.evaluate(([id, g, o]) => { const n = NIVEAUX[id]; vers('table'); lancePartie({ type: 'niveau', id, titre: n.titre, jeu: n.jeu, o: o || n.o, gens: n.gens, force: 1, ciel: n.ciel, surge: 0, but: n.but, coef: 1, graine: g }); }, [id, graine, o]);
      for (let i = 0; i < k; i++) { await p.waitForFunction(() => aToi() || tiroir, null, { timeout: 20000 }); await p.waitForTimeout(120); if (await p.evaluate(() => !!tiroir)) break; await p.evaluate(() => { const m = J.ia(P.e, 2); coup(m, .8); }); }
      await p.waitForFunction(() => aToi() || tiroir, null, { timeout: 20000 }); await p.waitForTimeout(700); };
    await joue('domino', 12, 5, 4); await p.evaluate(() => { const m = J.coups(P.e)[0]; if (m.t !== undefined) { vue.sel = [m.t]; dessineMain(); cibles(m.t); } }); await photo('3domino');
    await joue('belote', 14, 9, 0); await photo('4prise'); await joue('belote', 14, 9, 4); await photo('4belote'); await joue('contree', 21, 9, 0); await photo('4contree');
    await joue('course', 15, 3, 2); await p.evaluate(() => $('#propose')?.click()); await photo('5course'); await joue('treize', 11, 3, 0, { variante: 'treize', donnes: 3 }); await photo('6treize'); await p.evaluate(() => coup({ r: CHI.rangeIA(P.e.mains[0], 3, { o: P.e.o, g: 1 }) })); await p.waitForTimeout(2300); await photo('6revele'); await p.waitForFunction(() => tiroir); await photo('6donne');
    await p.evaluate(() => { fermeFeuille(); rythme(0); S.r.donne = 0; }); for (const [n, id] of [['belote', 14], ['domino', 12], ['course', 15]]) { await p.evaluate(id => { const n = NIVEAUX[id]; lancePartie({ type: 'niveau', id, titre: n.titre, jeu: n.jeu, o: n.o, gens: n.gens, force: 1, ciel: n.ciel, surge: 0, but: n.but, coef: 1, graine: 5 }); }, id); await p.waitForTimeout(n === 'domino' ? 2300 : 1500); await photo('8donne' + n); } await p.evaluate(() => { rythme(3); S.r.donne = 3; });
    await joue('rythme', 14, 9, 7); await p.evaluate(() => feuilleRythme()); await p.waitForTimeout(350); await photo('9rythme'); await p.evaluate(() => { reprise(); scores(); }); await p.waitForTimeout(350); await photo('9scores'); await p.evaluate(() => fermeFeuille());
    await joue('surge', 10, 3, 3); await p.evaluate(() => { P.surge = 3; P.coups = 99; const m = Math.random; Math.random = () => 0; tireSurge(); Math.random = m; }); await p.waitForTimeout(600); await photo('7surge'); await p.evaluate(() => $('#planque').click()); await p.waitForTimeout(400); await photo('7cahiers');
    await p.close();
  }
  console.log(err.length ? err.join('\n') : 'Aucune erreur'); await b.close();
})();
