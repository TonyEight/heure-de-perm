// Le créole : bulles lisibles, réglage, migration, carnet, liste sourcée à jour. node tests/creole.js [dossier de captures]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), D = process.argv[2];
(async () => {
  const b = await chromium.launch(), err = [], vrai = (c, m) => { console.log((c ? 'ok      ' : 'ÉCHEC   ') + m); if (!c) process.exitCode = 1; };
  const p = await b.newPage(); p.on('pageerror', e => err.push(e.message)); const url = 'file://' + path.join(R, 'index.html'); await p.goto(url);
  const lance = (jeu, o, gens, ciel = 'matin') => p.evaluate(([jeu, o, gens, ciel]) => { S.inscrit = 1; S.lu = { domino: 1, belote: 1, chinoiscourse: 1, chinoistreize: 1, chinois: 1 }; rythme(1); S.r.repliques = 'aucune'; lancePartie({ type: 'libre', titre: 'Essai', jeu, o, gens, force: 1, ciel, surge: 0, graine: 5 }); S.r.repliques = 'normal'; vue.pause = 1; }, [jeu, o, gens, ciel]);
  // chaque phrase, à chaque place, dans chaque format : entière à l'écran, sans recouvrir la bulle voisine
  for (const [nom, vp, g] of [['tel', { width: 390, height: 780 }, 0], ['tel-grand', { width: 360, height: 640 }, 1], ['paysage', { width: 740, height: 360 }, 0], ['ordi', { width: 1280, height: 800 }, 0]]) {
    await p.setViewportSize(vp); await p.evaluate(g => { S.r.texte = g ? 'grand' : 'normal'; habille(); }, g);
    for (const [jeu, o, gens] of [['belote', { cible: 501 }, ['tou', 'naomie', 'kadi']], ['domino', { joueurs: 3 }, ['wesley', 'edmond']], ['chinois', { donnes: 3, joueurs: 2 }, ['meilin']]]) {
      await lance(jeu, o, gens); await p.waitForTimeout(2300);
      const r = await p.evaluate(() => { const mal = []; for (const l of [...Object.values(PALO), ADIEU, KRIK]) for (const x of l) for (const j of placeGens()) { document.querySelectorAll('.bulle').forEach(q => q.remove()); dit(j, creoleHTML(x), false, 60); const z = document.querySelector('.bulle'); if (!z) { mal.push('sans bulle ' + x[0]); continue; } const q = z.getBoundingClientRect(); if (q.left < 0 || q.right > innerWidth || q.top < 0 || q.height > 92 || z.scrollWidth > z.clientWidth + 1) mal.push(x[0] + ' ' + [q.left, q.right, q.height].map(Math.round)); } return [...new Set(mal)]; });
      vrai(!r.length, `${nom}, ${jeu} : toutes les phrases tiennent ${r.slice(0, 6).join(' | ')}`);
      if (D) { await p.evaluate(() => { document.querySelectorAll('.bulle').forEach(q => q.remove()); const l = placeGens(); ditCreole(l[0], PALO.gagne[2], 9e3); if (l[2]) ditCreole(l[2], PALO.boudeToi[3], 9e3); }); await p.screenshot({ path: `${D}/${nom}-${jeu}.png` }); }
    }
  }
  await p.setViewportSize({ width: 390, height: 780 }); await p.evaluate(() => { S.r.texte = 'normal'; habille(); });
  // fréquence selon le réglage
  await lance('belote', { cible: 501 }, ['wesley', 'naomie', 'jordan']); const f = await p.evaluate(() => ['non', 'peu', 'souvent', 'partout'].map(k => { S.r.creole = k; let n = 0; for (let i = 0; i < 400; i++) { parle(1, 'bon'); if (document.querySelector('.bulle [lang=gcr]')) n++; } return Math.round(n / 4); }));
  vrai(f[0] === 0 && f[1] > 12 && f[1] < 50 && f[2] > f[1] + 15 && f[3] > 88, 'part de créole selon le réglage : ' + f.join(', ') + ' %');
  vrai(await p.evaluate(() => { S.r.creole = 'partout'; let mal = 0; for (let i = 0; i < 300; i++) { const x = sortPalo(['bon', 'gagne'][i % 2]); if (x[3] === 's' || x[3] === 'd') mal++; } return !mal; }), 'en équipe, on dit "nous"');
  vrai(await p.evaluate(() => { S.r.trad = false; ditCreole(1, PALO.bon[0]); const r = !document.querySelector('.bulle small'); S.r.trad = true; return r; }), 'la traduction se coupe');
  // anciennes sauvegardes
  const mig = await p.evaluate(() => [true, false].map(c => { const s = VIDE(); s.r.creole = c; delete s.r.trad; delete s.palo; delete s.dolos; const x = lit(JSON.stringify(s)); return [x.r.creole, x.r.trad, JSON.stringify(x.palo), JSON.stringify(x.dolos)].join(' '); })); vrai(mig[0] === 'souvent true {} {}' && mig[1] === 'non true {} {}', 'ancien réglage repris : ' + mig.join(' / '));
  // un dolo par partie, tous réunis à la fin
  const dl = await p.evaluate(() => { S.dolos = {}; const n = DOLOS.length; for (let i = 0; i < n; i++) doloDuJour(); const a = Object.keys(S.dolos).length === n && !!S.grav.dolo; S.r.creole = 'non'; const c = doloDuJour() === ''; S.r.creole = 'souvent'; return [a, c]; }); vrai(dl[0] && dl[1], 'un dolo par partie, aucun si le créole est coupé');
  // salutation en début de partie
  await p.evaluate(() => { vue.pause = 0; P.salue = 0; P.ciel = 'nuit'; const m = Math.random; Math.random = () => .1; salue(); Math.random = m; }); vrai(/Krik/.test(await p.textContent('.bulle')), 'le soir, "Krik !" lance la partie');
  if (D) for (const [e, a] of [['accueil'], ['carnet', 'creole'], ['reglages']]) for (const [n, v] of [['tel', { width: 390, height: 780 }], ['ordi', { width: 1280, height: 800 }]]) { await p.setViewportSize(v); await p.evaluate(([e, a]) => { S.nom = 'Alex'; Object.values(PALO).flat().slice(0, 12).forEach(entend); vers(e, a); if (e === 'reglages') document.querySelector('[data-k=creole]').scrollIntoView({ block: 'center' }); }, [e, a]); await p.waitForTimeout(250); await p.screenshot({ path: `${D}/${n}-${e}.png` }); }
  // la page docs/creole.md liste tout ce que dit le jeu
  const l = await p.evaluate(() => [...Object.values(PALO).flat(), ...ADIEU, ...KRIK, ...DOLOS, ...MASAK].map(x => x[0])), doc = path.join(R, 'docs/creole.md'), t = fs.existsSync(doc) ? fs.readFileSync(doc, 'utf8') : '', m = [...new Set(l)].filter(x => !t.includes(x)); vrai(!m.length, `docs/creole.md cite les ${new Set(l).size} phrases ${m.slice(0, 5).join(' | ')}`);
  vrai(!err.length, 'aucune erreur de page ' + err.join('\n')); await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
