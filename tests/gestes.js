// Battre, couper, préparer son coup, jouer au clavier, enchaîner les donnes. node tests/gestes.js
const { chromium } = require('playwright'), path = require('path'), U = 'file://' + path.join(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 780 } }), err = [], vrai = (c, m) => { console.log((c ? 'ok      ' : 'ÉCHEC   ') + m); if (!c) process.exitCode = 1; }; p.on('pageerror', e => err.push(e.stack)); p.setDefaultTimeout(9000); await p.goto(U);
  await p.evaluate(() => {
    S.inscrit = 1; S.r.muet = true; S.r.repliques = 'aucune'; S.lu = { belote: 1, domino: 1, chinois: 1, chinoiscourse: 1 };
    window.lance = (jeu, o, gens) => { fermeFeuille(); lancePartie({ type: 'libre', titre: 'Essai', jeu, o, gens, force: 1, ciel: 'midi', surge: 0 }); };
    window.jusque = quoi => { // joue des donnes entières sans l'écran, puis rend la main au moment voulu
      stoppe(); vue.distr = vue.cache = vue.nb = null; let k = 0;
      do { if (P.e.phase === 'finDonne') J.continuer(P.e); while (!/^fin/.test(P.e.phase)) J.joue(P.e, J.ia(P.e, 1)); } while (k++ < 80 && J.gestes(P.e)[quoi] !== 0);
      dessine(); avance();
    };
  });
  // couper où l'on veut
  await p.evaluate(() => { rythme(3); S.r.donne = 3; lance('belote', { cible: 1e6 }, ['wesley', 'naomie', 'sergino']); jusque('coupeur'); }); await p.waitForSelector('#coupe'); let d = await p.evaluate(() => P.e.donne), q = await p.locator('#coupe span').boundingBox();
  await p.mouse.move(q.x + q.width * .3, q.y + 30); const lev = await p.locator('#coupe .leve').count(); vrai(lev >= 6 && lev <= 10, `le paquet se soulève là où l'on vise (${lev} sur 26)`); await p.mouse.click(q.x + q.width * .3, q.y + 30); await p.mouse.click(q.x + q.width * .6, q.y + 30);
  await p.waitForFunction(d => P.e.donne === d + 1, d); vrai(await p.evaluate(() => P.e.geste.coupeur === 0 && !tiroir), 'couper lance la donne, une seule fois malgré deux appuis');
  // couper au même endroit donne le même paquet, ailleurs un autre
  const r = await p.evaluate(() => { const e = BEL.nouvelle({ cible: 1e6, melange: 'coupe' }, 3); while (e.phase !== 'finDonne') BEL.joue(e, BEL.ia(e, 1)); const f = x => { const c = copie(e); BEL.continuer(c, { coupe: x }); return JSON.stringify(c.mains); }; return [f(.3) === f(.3), f(.3) !== f(.7)]; }); vrai(r[0] && r[1], 'l\'endroit de la coupe décide vraiment de la donne');
  // battre soi-même
  for (const [jeu, o, gens] of [['belote', { cible: 1e6 }, ['wesley', 'naomie', 'sergino']], ['domino', { manches: 99, joueurs: 3 }, ['wesley', 'sergino']], ['chinois', { limite: 1e6 }, ['wesley', 'meilin', 'sergino']]]) for (const c of ['[data-bat=peu]', '#suivante', '[data-bat=longtemps]']) {
    await p.evaluate(([j, o, g]) => { lance(j, o, g); jusque('donneur'); }, [jeu, o, gens]); await p.waitForSelector('[data-bat=peu]'); d = await p.evaluate(() => P.e.donne); await p.click(c); const x = await p.evaluate(() => [P.e.donne, P.e.geste.donneur, P.e.geste.fois + P.e.geste.riffle]); vrai(x[0] === d + 1 && x[1] === 0 && x[2] > 0, `${jeu}, ${c} : ${x[2]} passages`);
  }
  // les autres mélanges
  for (const m of ['coupe', 'battu', 'parfait']) { const x = await p.evaluate(m => { S.r.melange = m; lance('belote', { cible: 1e6 }, ['wesley', 'naomie', 'sergino']); jusque('donneur'); return P.e.o.melange; }, m); await p.waitForSelector('#suivante'); vrai(x === m && !await p.$('[data-bat]'), `mélange "${m}" : la donne suivante sans battre soi-même`); } await p.evaluate(() => { S.r.melange = 'table'; });
  // la partie du jour ne dépend pas de la façon de jouer
  const j = await p.evaluate(() => { const l = [0, 3].map(n => { const e = BEL.nouvelle({ contree: true, donnes: 9, melange: 'parfait' }, 42); while (e.phase !== 'finDonne') BEL.joue(e, BEL.ia(e, n)); BEL.continuer(e); return JSON.stringify(e.mains); }); return l[0] === l[1]; }); vrai(j, 'partie du jour : mêmes donnes pour tout le monde, quel que soit le jeu');
  // préparer son coup
  await p.evaluate(() => { rythme(0); S.r.donne = 3; lance('domino', { joueurs: 3 }, ['wesley', 'sergino']); }); await p.evaluate(() => { stoppe(); finDistr(); P.e.tour = 1; P.e.force = -1; dessine(); avance(); touche(P.e.mains[0][2]); }); vrai(await p.locator('#main .sel').count() === 1 && await p.evaluate(() => P.e.mains[0].length === 7), 'un domino se prépare pendant que les autres jouent');
  // le clavier
  await p.evaluate(() => { stoppe(); rythme(3); S.r.donne = 3; lance('belote', { cible: 501 }, ['wesley', 'naomie', 'sergino']); }); for (let i = 0; i < 60 && !await p.evaluate(() => aToi() && P.e.phase === 'jeu'); i++) { await p.evaluate(() => { if (aToi() && P.e.phase !== 'jeu') jeJoue(J.coups(P.e)[1]); }); await p.waitForTimeout(80); }
  await p.keyboard.press('ArrowRight'); const n0 = await p.evaluate(() => P.e.mains[0].length); for (let i = 0; i < 9 && await p.evaluate(n => P.e.mains[0].length === n, n0); i++) { await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); if (await p.evaluate(n => P.e.mains[0].length === n, n0)) await p.keyboard.press('ArrowRight'); } vrai(await p.evaluate(() => P.e.mains[0].length) === n0 - 1, 'une carte jouée au clavier');
  // un double appui ne joue pas deux fois, un coup interdit ne passe pas
  const x = await p.evaluate(() => { stoppe(); vue.pli = null; const e = P.e; while (!(e.tour === 0 && e.phase === 'jeu')) { if (/^fin/.test(e.phase)) J.continuer(e); else J.joue(e, J.ia(e, 1)); } const n = P.e.mains[0].length, m = J.coups(P.e)[0]; jeJoue({ c: 99 }); const a = P.e.mains[0].length; jeJoue(m); jeJoue(m); return [n, a, P.e.mains[0].length]; }); vrai(x[1] === x[0] && x[2] === x[0] - 1, 'coup interdit refusé, double appui sans effet');
  // rotation pendant la distribution
  await p.evaluate(() => { S.r.donne = 0; lance('chinois', { donnes: 3 }, ['tou', 'meilin', 'kadi']); }); await p.waitForTimeout(700); await p.setViewportSize({ width: 780, height: 390 }); await p.waitForFunction(() => !vue.distr); vrai(await p.locator('#main .cache').count() === 0 && await p.locator('#main .c').count() === 13, 'tourner l\'écran termine la distribution proprement'); await p.setViewportSize({ width: 390, height: 780 });
  // enchaîner
  await p.evaluate(() => { rythme(3); S.r.donne = 3; S.r.suite = true; S.r.couper = false; lance('belote', { cible: 1e6 }, ['wesley', 'naomie', 'sergino']); jusque('donneur'); }); await p.waitForSelector('#suivante.remplit'); d = await p.evaluate(() => P.e.donne); await p.waitForFunction(d => P.e.donne > d, d, { timeout: 8000 }); vrai(true, 'la donne suivante part seule quand on l\'a demandé');
  // la partie se remet d'une erreur
  await p.evaluate(() => { S.r.suite = false; lance('domino', { joueurs: 3 }, ['wesley', 'sergino']); }); const av = err.length; await p.evaluate(() => { stoppe(); setTimeout(() => { throw new Error('exprès'); }, 0); }); await p.waitForFunction(() => ecranActuel === 'table' && (aToi() || minuteries.length)); vrai(err.length === av + 1 && !!await p.$('#main .d'), 'une erreur imprévue ne fait pas perdre la partie'); err.splice(av, 1);
  // les minuteries perdues sont rattrapées
  await p.evaluate(() => { rythme(3); lance('domino', { joueurs: 3 }, ['wesley', 'sergino']); stoppe(); finDistr(); stoppe(); P.e.tour = 1; P.e.force = -1; }); await p.waitForFunction(() => P.e.vus.length > 0, null, { timeout: 8000 }); vrai(true, 'une partie arrêtée repart toute seule');
  vrai(!err.length, 'aucune erreur de page ' + err.join('\n')); await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
