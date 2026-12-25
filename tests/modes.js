// Tournoi entier et partie du jour dans les trois jeux, puis copie et reprise de la progression. node tests/modes.js [domino|belote|chinois|jour]
const { chromium } = require('playwright'), path = require('path'), U = 'file://' + path.join(__dirname, '../index.html');
async function fin(p) { // le joueur automatique joue à ta place jusqu'à la note
  for (let i = 0; i < 1500; i++) { await p.waitForFunction(() => document.querySelector('.note') || document.querySelector('#suivante') || aToi(), null, { timeout: 15000 }); if (await p.evaluate(() => { if ($('.note')) return true; if ($('#suivante')) { $('#suivante').click(); return false; } if (aToi()) coup(J.ia(P.e, 3), .5); return false; })) return +(await p.textContent('.note')).match(/\d+/)[0]; await p.waitForTimeout(5); }
  throw new Error('partie sans fin');
}
async function mode(b, m) {
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, reducedMotion: 'reduce' }), err = []; p.setDefaultTimeout(9000); p.on('pageerror', e => err.push(e.message)); await p.goto(U);
  await p.evaluate(() => { S.nom = 'Test'; S.inscrit = 1; rythme(3); S.r.donne = 3; S.lu = { domino: 1, belote: 1, chinoiscourse: 1, chinoistreize: 1 }; garde(); const l = lancePartie; lancePartie = c => { if (c.o.cible) c.o.cible = 151; if (c.o.donnes) c.o.donnes = 1; return l(c); }; }); let bilan = ''; // parties raccourcies
  if (m === 'jour') {
    await p.evaluate(() => vers('jour')); await p.click('#go'); const n = await fin(p), jours = await p.evaluate(() => JSON.stringify(S.jours)); bilan = `note ${n}, mémoire ${jours}`; if (jours === '{}') err.push('note du jour non gardée');
    await p.evaluate(() => vers('reglages', 'partie')); const txt = await p.evaluate(() => btoa(unescape(encodeURIComponent(JSON.stringify(S))))); await p.evaluate(() => { S = VIDE(); garde(); vers('reglages', 'partie'); });
    await p.fill('#imp', 'nimporte quoi'); await p.click('#impb'); if (await p.evaluate(() => S.nom)) err.push('texte invalide accepté'); await p.fill('#imp', txt); await p.click('#impb'); if (await p.evaluate(() => JSON.stringify(S.jours)) !== jours) err.push('reprise de progression incomplète');
  } else {
    await p.evaluate(j => { S.tournoi = { jeu: j, force: 0, tour: 0, adv: j === 'chinois' ? [['tou', 'wesley', 'jordan'], ['meilin', 'kadi', 'tou'], ['edmond', 'georgette', 'blaise']] : [['tou', 'wesley'], ['meilin', 'kadi'], ['georgette', 'edmond']] }; garde(); vers('tournoi'); }, m); let k = 0;
    while (k++ < 3) { await p.click('#go'); const n = await fin(p); await p.evaluate(() => vers('tournoi')); const t = await p.evaluate(() => S.tournoi); bilan += `tour ${k} note ${n}${t.perdu ? ' perdu' : ''}, `; if (t.perdu) { if (await p.$('#go')) err.push('tour rejouable après défaite'); break; } if (t.tour !== k) err.push('tour non validé'); } if (!await p.$('#neuf')) err.push('pas de nouveau tournoi'); await p.click('#neuf'); await p.waitForSelector('#go');
  }
  console.log(m, bilan, err.length ? 'ERREURS ' + err.join(' | ') : 'sans erreur'); if (err.length) process.exitCode = 1; await p.close();
}
(async () => { const b = await chromium.launch(); for (const m of process.argv[2] ? [process.argv[2]] : ['domino', 'belote', 'chinois', 'jour']) await mode(b, m).catch(e => { console.log(m, 'ÉCHEC', e.message); process.exitCode = 1; }); await b.close(); })();
