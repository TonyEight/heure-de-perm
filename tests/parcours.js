// Joue des parties entières avec de vrais appuis et de vrais glissers. node tests/parcours.js [domino|equipes|belote|contree|course|treize]
const { chromium, devices } = require('playwright'), path = require('path'), URL = 'file://' + path.join(__dirname, '../index.html');
const NIV = { domino: 3, equipes: 9, belote: 7, contree: 21, course: 2, treize: 5 }, OPT = { treize: { variante: 'treize', donnes: 2 } };
async function partie(b, nom) {
  const c = await b.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce' }), p = await c.newPage(), err = []; p.setDefaultTimeout(9000); p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && err.push(m.text()));
  const net = []; p.on('request', r => /^https?:/.test(r.url()) && net.push(r.url()));
  await p.goto(URL); await p.click('#an'); await p.fill('#nom', 'Test<b>'); await p.click('#go'); await p.waitForSelector('.niv');
  await p.evaluate(() => { rythme(3); S.r.donne = 2; for (let i = 0; i < 40; i++) S.notes[i] = { n: 12 }; garde(); });
  await p.evaluate(([id, opt]) => { if (opt) NIVEAUX[id].o = opt, NIVEAUX[id].gens = ['meilin', 'tou', 'fabrice']; const o = NIVEAUX[id].o; if (o.cible) o.cible = 150; if (o.donnes) o.donnes = 2; if (o.manches === undefined && NIVEAUX[id].jeu === 'domino') o.manches = 2; vers('niveau', id); }, [NIV[nom], OPT[nom]]); await p.click('#go'); await p.waitForSelector('#vu'); await p.click('#vu');
  let tours = 0, glisse = 0, recharge = false, donnes = 0; const t0 = Date.now();
  while (Date.now() - t0 < 50000) {
    await p.waitForFunction(() => document.querySelector('.note') || document.querySelector('#suivante') || (aToi() && document.querySelector('#agir').children.length), null, { timeout: 15000 });
    if (await p.$('.note')) break;
    if (await p.$('#suivante')) { donnes++; await p.click('#suivante'); await p.waitForTimeout(30); continue; }
    if (tours === 4 && !recharge) { recharge = true; const av = await p.evaluate(() => JSON.stringify(P.e)); await p.reload(); await p.click('#rep'); const ap = await p.evaluate(() => JSON.stringify(P.e)); if (av !== ap) throw new Error('reprise différente'); continue; }
    const m = await p.evaluate(() => { const m = J.ia({ ...copie(P.e) }, 2); return { ...m, ph: P.e.phase }; }); tours++;
    if (m.ph === 'range') { await p.locator('[data-r]').nth(0).click(); await p.locator('[data-r]').nth(12).click(); await p.click('#depart'); await p.click('#souffle'); await p.click('#pret'); continue; }
    if (m.passe) { await p.click('#boude, #passe, [data-i="0"]'); continue; } if (m.pioche) { await p.click('#pioche'); continue; }
    if (m.prend !== undefined) { if (m.ph === 'prise1') await p.click('#prend'); else await p.click(`#agir button:has(.ens[aria-label="${['Carreau', 'Trèfle', 'Cœur', 'Pique'][m.prend]}"])`); continue; }
    if (m.v) { await p.click(`#agir [data-c="${m.c}"]`); await p.click('#annonce'); continue; } if (m.coinche) { await p.click('#coinche'); continue; }
    if (m.l) { const pr = await p.evaluate(() => P.e.table?.q.n || 0); if (pr && pr < 5) { const c = p.locator(`#main [data-c="${m.l[0]}"]`); await c.click({ position: { x: 10, y: 14 } }); if (!await p.evaluate(x => vue.sel.includes(x), m.l[0])) throw new Error('sélection guidée vide'); await c.click({ position: { x: 10, y: 14 } }); await p.waitForTimeout(25); continue; } for (const x of m.l) await p.locator(`#main [data-c="${x}"]`).click({ position: { x: 10, y: 14 } }); await p.click('#jouer'); continue; }
    const id = m.t ?? m.c, q = p.locator(`#main [data-c="${id}"]`);
    if (tours % 2) { const r = await q.boundingBox(), x = r.x + 12, y = r.y + 20; glisse++; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x, y - 60, { steps: 3 }); await p.mouse.move(195, 420, { steps: 5 }); await p.mouse.up(); }
    else { await q.click({ position: { x: 10, y: 14 } }); const n = await p.evaluate(() => document.querySelectorAll('.but').length); if (n > 1) await p.click('.but'); else await q.click({ position: { x: 10, y: 14 } }); }
    await p.waitForTimeout(25);
  }
  if (!await p.$('.note')) throw new Error('partie non finie après ' + tours + ' coups et ' + donnes + ' donnes : ' + await p.evaluate(() => JSON.stringify([P.e.phase, P.e.tour, P.e.scores, aToi(), minuteries.length, $('#agir').innerText])));
  const note = await p.textContent('.note'); const nomOk = await p.evaluate(() => S.nom); if (/</.test(nomOk)) throw new Error('prénom non nettoyé'); if (await p.evaluate(() => S.partie !== null)) throw new Error('partie finie encore en mémoire');
  await p.click('#sort'); await p.waitForSelector('.niv'); if (net.length) err.push('réseau : ' + net.join()); console.log(nom, 'note', note, tours, 'coups,', glisse, 'glissers,', donnes, 'donnes', Math.round((Date.now() - t0) / 1000) + ' s', err.length ? 'ERREURS ' + err.join(' | ') : 'sans erreur'); await c.close(); if (err.length) process.exitCode = 1;
}
(async () => { const b = await chromium.launch(); for (const n of process.argv[2] ? [process.argv[2]] : Object.keys(NIV)) await partie(b, n).catch(e => { console.log(n, 'ÉCHEC', e.message.slice(0, 400)); process.exitCode = 1; }); await b.close(); })();
