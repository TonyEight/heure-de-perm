// Ouvre le site une fois, coupe le serveur, recharge et vérifie que le jeu repart. node tests/horsligne.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
(async () => {
  const s = http.createServer((q, r) => { if (q.url === '/docs/page.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!DOCTYPE html><html><body>documentation</body></html>'); } const f = path.join(R, path.basename(q.url.split('?')[0]) || 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
  await new Promise(ok => s.listen(0, '127.0.0.1', ok)); const u = `http://127.0.0.1:${s.address().port}/`, b = await chromium.launch(), c = await b.newContext(), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  await p.goto(u); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(async () => (await (await caches.open('heure-de-perm')).keys()).length >= 5); await p.reload();
  await p.goto(u + 'docs/page.html'); await p.goto(u); await p.click('#an'); await p.fill('#nom', 'Test'); await p.click('#go'); await p.waitForSelector('.niv');
  await p.goto(u + 'docs/page.html'); await p.waitForTimeout(300); // une page de documentation ne doit pas remplacer le jeu
  s.closeAllConnections(); await new Promise(ok => s.close(ok)); await c.setOffline(true);
  await p.goto(u); await p.waitForSelector('#an'); const nom = await p.evaluate(() => S.nom); const q = await c.newPage(); await q.goto(u + '?x=1'); await q.waitForSelector('#an');
  await p.evaluate(() => vers('reglages', 'partie')); if (!(await p.textContent('.ecran')).includes('Sur ton écran d\'accueil')) err.push('aide à l\'installation absente');
  // l'installation : l'invitation attend une première partie, le navigateur installe d'un geste s'il sait le faire, et la croix la retire
  const inv = () => p.evaluate(() => { vers('accueil'); return !!document.querySelector('#invite'); }), dit = (c, m) => { if (!c) err.push(m); };
  dit(!await inv(), 'invitation avant la première partie'); await p.evaluate(() => { S.st.domino = { j: 1, g: 1 }; S.notes = { 0: { n: 15, b: 0 } }; garde(); }); dit(await inv(), 'invitation absente');
  dit(await p.evaluate(async () => { let n = 0; invite = { prompt: async () => { n++; } }; document.querySelector('#inst').click(); await 0; return n === 1 && !tiroir; }), 'le geste du navigateur ne part pas');
  const guide = await p.evaluate(() => ['ios', 'android', 'mac', 'ordi', 'firefox', 'bulle', 'bulleios'].filter(a => { guideInstall(a); return document.querySelectorAll('.etapes li').length < 2; })); dit(!guide.length, 'étapes absentes : ' + guide);
  const UA = { ios: ['iPhone Safari', 5], bulleios: ['iPhone Instagram', 5], android: ['Android Chrome', 5], mac: ['Macintosh Safari', 0], ordi: ['Windows Chrome', 0], firefox: ['Windows Firefox', 0] }; for (const k in UA) dit(await p.evaluate(x => appareil(...x), UA[k]) === k, 'appareil mal reconnu : ' + k); dit(await p.evaluate(() => appareil('Macintosh Safari', 5)) === 'ios', 'iPad mal reconnu');
  const texte = await p.evaluate(() => { const t = exporte(); S = VIDE(); garde(); vers('accueil'); return t; }); await p.click('#deja'); await p.click('#colle'); await p.fill('#imp', texte); await p.click('#impb'); dit(await p.evaluate(() => S.nom === 'Test' && S.notes[0].n === 15), 'progression recollée perdue');
  await p.click('#pasinst'); dit(!await inv(), 'invitation revenue après la croix');
  console.log(nom === 'Test' && !err.length ? 'hors ligne : OK, progression gardée' : 'hors ligne : ÉCHEC ' + nom + err.join()); if (nom !== 'Test' || err.length) process.exitCode = 1; await b.close();
})().catch(e => { console.error(e); process.exit(1); });
