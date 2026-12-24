// Malmène le jeu : appuis au hasard, doubles appuis, glissers coupés, rotation, pause, retour, clavier, onglet caché. node tests/robustesse.js [gestes] [graine]
const { chromium } = require('playwright'), path = require('path'), U = 'file://' + path.join(__dirname, '../index.html'), N = +process.argv[2] || 260;
let g = +process.argv[3] || 7;
const h = () => { g = (g * 48271) % 2147483647; return g / 2147483647; }, au = l => l[Math.floor(h() * l.length)], vrai = (c, m) => { console.log((c ? 'ok      ' : 'ÉCHEC   ') + m); if (!c) process.exitCode = 1; };
const CAS = [
  ['domino', { joueurs: 3, manches: 3 }, ['wesley', 'tou'], 1], ['domino', { joueurs: 4, equipes: true }, ['wesley', 'naomie', 'edmond'], 0],
  ['belote', { cible: 501 }, ['jordan', 'naomie', 'stacy'], 1], ['belote', { contree: true, cible: 700 }, ['kadi', 'naomie', 'meilin'], 0],
  ['chinois', { donnes: 4 }, ['meilin', 'rosangela', 'fabrice'], 1], ['chinois', { variante: 'treize', donnes: 4, joueurs: 3 }, ['meilin', 'sergino'], 0]
];
const FORMATS = [[390, 780], [360, 640], [844, 390], [1280, 800]];

// Dans la page : prépare une partie rapide
const installe = cas => {
  window.lance = () => lancePartie({ type: 'libre', titre: 'Essai', jeu: cas[0], o: cas[1], gens: cas[2], force: 1, ciel: 'midi', surge: cas[3] * 3, chrono: 8 });
  S.inscrit = 1; S.r.muet = true; S.lu = { belote: 1, domino: 1, chinois: 1, chinoiscourse: 1, chinoistreize: 1 }; rythme(3); S.r.pli = 2; S.r.donne = 2;
};
// Dans la page : ce qui doit rester vrai à tout moment, puis de quoi continuer
const controle = () => {
  if (ecranActuel !== 'table') { if (S.partie) reprendPartie(); else lance(); return null; }
  const f = [], e = P.e, nb = { domino: 28, belote: 32, chinois: 52 }[P.jeu], t = [...e.mains.flat(), ...(e.talon || []), ...(e.o.variante === 'treize' ? [] : e.vus)];
  if (P.jeu === 'belote' && /^prise/.test(e.phase)) t.push(e.retourne);
  if (new Set(t).size !== t.length || t.length !== nb) f.push(`cartes : ${t.length} sur ${nb}`);
  if (document.querySelectorAll('.surge').length > 1 || document.querySelectorAll('.voile').length > 1) f.push('deux fenêtres');
  if (minuteries.length > 60) f.push('minuteries ' + minuteries.length);
  const l = document.querySelectorAll('#main [data-c]').length; if (!vue.distr && e.o.variante !== 'treize' && l !== e.mains[0].length) f.push(`main affichée ${l}, réelle ${e.mains[0].length}`);
  if (document.querySelectorAll('.tire').length > (prise ? 1 : 0)) f.push('carte restée en l\'air');
  const r = { f, m: minuteries.length, etat: JSON.stringify([e.donne, e.phase, e.mains.flat().length, e.tour, e.phase === 'range' && vue.rang]) /* au treize, ranger ses cartes compte comme avancer */ };
  for (const id of ['#planque', '#suivante', '#reprend', '#rejoue']) document.querySelector(id)?.click();
  return r;
};
const cache = () => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { value: false, configurable: true }); };

async function malmene(b, cas, n) {
  const [jeu, o] = cas, nom = jeu + (o.equipes ? ' en équipes' : o.contree ? ' contrée' : o.variante ? ' treize' : ''), F = FORMATS[n % 4], ctx = await b.newContext({ viewport: { width: F[0], height: F[1] } }), p = await ctx.newPage(), err = [], fautes = [], vus = new Set(); let pires = 0;
  p.on('pageerror', e => err.push(e.stack.slice(0, 400))); p.setDefaultTimeout(15000); await p.goto(U); await p.evaluate(installe, cas); await p.evaluate(() => lance());
  const cible = async s => { const c = await p.$$(s); return c.length ? au(c).boundingBox().catch(() => null) : null; };
  for (let i = 0; i < N; i++) {
    const { width: W, height: H } = p.viewportSize(), x = h() * W, y = h() * H, k = h();
    if (k < .3) { const q = await cible('#main [data-c], #agir button, .but, #tapis [data-r]'); if (q) { await p.mouse.click(q.x + q.width * .3, q.y + q.height / 2); if (h() < .5) await p.mouse.click(q.x + q.width * .3, q.y + q.height / 2); } }
    else if (k < .5) { const q = await cible('#main [data-c]'); if (q) { await p.mouse.move(q.x + 12, q.y + 20); await p.mouse.down(); await p.mouse.move(x, y, { steps: 3 }); if (h() < .2) await p.evaluate(() => dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1 }))); if (h() < .15) await p.evaluate(() => { if (ecranActuel === 'table') dessine(); }); await p.mouse.up(); } }
    else if (k < .6) await p.mouse.click(x, y);
    else if (k < .68) await p.keyboard.press(au(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Enter', ' ', 'c', 'Escape']));
    else if (k < .72) { const f = au(FORMATS); await p.setViewportSize({ width: f[0], height: f[1] }); }
    else if (k < .76) await p.evaluate(cache);
    else if (k < .79) await p.evaluate(() => dispatchEvent(new PopStateEvent('popstate')));
    else if (k < .81) { await p.reload(); await p.evaluate(installe, cas); await p.evaluate(() => document.querySelector('#rep')?.click()); }
    else await p.waitForTimeout(h() * 120);
    const r = await p.evaluate(controle); if (r) { fautes.push(...r.f); pires = Math.max(pires, r.m); vus.add(r.etat); }
  }
  vrai(!err.length, `${nom} : ${N} gestes, aucune erreur ${[...new Set(err)].slice(0, 2).join('\n')}`);
  vrai(!fautes.length, `${nom} : cartes et affichage toujours d'accord ${[...new Set(fautes)].slice(0, 4).join(' ; ')}`);
  vrai(vus.size > 3, `${nom} : la partie avance (${vus.size} situations, ${pires} minuteries au plus)`);
  // Puis la partie se termine normalement
  await p.evaluate(() => {
    if (ecranActuel !== 'table') lance(); if (vue.pause || tiroir) reprise(); rythme(3);
    setInterval(() => { if (ecranActuel !== 'table' || $('.note')) return; $('#planque')?.click(); $('#suivante')?.click(); if (vue.pause) reprise(); if (aToi() && !tiroir) jeJoue(P.e.phase === 'range' ? { r: CHI.rangeIA(P.e.mains[0], 3, P.e) } : J.ia(P.e, 2)); else presse(); }, 25);
  });
  const fin = await p.waitForSelector('.note', { timeout: 90000 }).then(() => true, () => false); vrai(fin, `${nom} : la partie va jusqu'au bout ${fin ? '' : JSON.stringify(await p.evaluate(controle))}`); await ctx.close();
}
(async () => { const b = await chromium.launch(); await Promise.all(CAS.map((c, n) => malmene(b, c, n))); await b.close(); })().catch(e => { console.error(e.message); process.exit(1); });
