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
  await p.evaluate(() => vers('reglages')); if (!(await p.textContent('.ecran')).includes('Sur ton écran d\'accueil')) err.push('aide à l\'installation absente');
  console.log(nom === 'Test' && !err.length ? 'hors ligne : OK, progression gardée' : 'hors ligne : ÉCHEC ' + nom + err.join()); if (nom !== 'Test' || err.length) process.exitCode = 1; await b.close();
})().catch(e => { console.error(e); process.exit(1); });
