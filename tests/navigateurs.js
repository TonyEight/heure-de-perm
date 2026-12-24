// Joue les cinq formules dans Firefox ou WebKit (le moteur de Safari), par le protocole WebDriver. À lancer à la main : node tests/navigateurs.js firefox|webkit
// Il faut geckodriver et Firefox, ou WebKitWebDriver et MiniBrowser. Chemins réglables : PILOTE et NAVIGATEUR. WebKit a besoin d'un écran, par exemple avec xvfb-run.
const { spawn } = require('child_process'), path = require('path'), quel = process.argv[2] || 'firefox', ff = quel === 'firefox', port = ff ? 4555 : 4556, B = 'http://127.0.0.1:' + port, U = 'file://' + path.join(__dirname, '../index.html');
const pilote = spawn(process.env.PILOTE || (ff ? 'geckodriver' : 'WebKitWebDriver'), ff ? ['--port', String(port)] : ['--port=' + port], { stdio: 'ignore' }), pause = t => new Promise(r => setTimeout(r, t)); pilote.on('error', e => { console.error('Pilote introuvable : ' + e.message); process.exit(1); });
const vrai = (c, m) => { console.log((c ? 'ok      ' : 'ÉCHEC   ') + m); if (!c) process.exitCode = 1; };
const q = async (m, p, b) => { const j = await (await fetch(B + p, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined })).json(); if (j.value?.error) throw new Error(`${p} ${j.value.error} ${j.value.message}`); return j.value; };
(async () => {
  await pause(1500); const nav = process.env.NAVIGATEUR, caps = ff ? { browserName: 'firefox', 'moz:firefoxOptions': { args: ['-headless', '--width=400', '--height=860'], ...(nav ? { binary: nav } : {}) } } : { browserName: 'MiniBrowser', 'webkitgtk:browserOptions': { binary: nav || '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] } };
  const s = await q('POST', '/session', { capabilities: { alwaysMatch: caps } }), I = '/session/' + s.sessionId, js = (x, ...a) => q('POST', I + '/execute/sync', { script: 'return window.eval("(function(){"+arguments[0]+"\\n})").apply(null,arguments[1])', args: [x, a] });
  console.log(s.capabilities.browserName, s.capabilities.browserVersion); await q('POST', I + '/window/rect', { width: 420, height: 880 }); await q('POST', I + '/url', { url: U }); await pause(1200); await js('window.ER=[];addEventListener("error",e=>ER.push(e.message+" "+e.lineno));addEventListener("unhandledrejection",e=>ER.push("promesse "+e.reason));');
  const va = (x, y, d = 0) => ({ type: 'pointerMove', duration: d, x: Math.round(x), y: Math.round(y) }), geste = l => q('POST', I + '/actions', { actions: [{ type: 'pointer', id: 'd1', parameters: { pointerType: ff ? 'touch' : 'mouse' }, actions: l }] }), bas = { type: 'pointerDown', button: 0 }, haut = { type: 'pointerUp', button: 0 };
  const appui = (x, y) => geste([va(x, y), bas, { type: 'pause', duration: 30 }, haut]), glisse = (x, y, u, v) => geste([va(x, y), bas, va(x, y - 14, 40), va((x + u) / 2, (y + v) / 2, 70), va(u, v, 70), haut]);
  for (const [nom, jeu, o, g] of [['belote', 'belote', { cible: 200 }, ['wesley', 'naomie', 'sergino']], ['contrée', 'belote', { contree: true, cible: 200 }, ['wesley', 'naomie', 'sergino']], ['domino', 'domino', { joueurs: 3 }, ['wesley', 'edmond']], ['course', 'chinois', { donnes: 2 }, ['meilin', 'jordan', 'stacy']], ['treize', 'chinois', { variante: 'treize', donnes: 2 }, ['meilin', 'jordan', 'stacy']]]) {
    await js('S.inscrit=1;S.lu={belote:1,domino:1,chinois:1,chinoiscourse:1,chinoistreize:1};rythme(3);S.r.donne=3;lancePartie({type:"libre",jeu:arguments[0],o:arguments[1],gens:arguments[2],force:1,titre:"x"})', jeu, o, g);
    const t0 = Date.now(); let n = 0, gl = 0, fige = 0, vu = '', fini = false;
    while (Date.now() - t0 < 240000 && fige < 250) {
      const c = await js(`if(!P||P.fini||P.e.phase==='fin')return {fin:1};
        const vis=b=>{if(!b)return null;const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return r.width&&h&&(h===b||b.contains(h)||h.contains(b))?[x,y]:null;},s=P.e.donne+P.e.phase+P.e.tour+P.e.mains.flat().length,su=$('#suivante');
        if(su){su.scrollIntoView({block:'center'});return {s,b:vis(su)};} if(!aToi())return {s};
        if(P.e.phase==='range'){if(!vue.range1){vue.range1=1;souffle();return {s};}return {s,b:vis([...document.querySelectorAll('button')].find(x=>/rangé|ranger/i.test(x.textContent)))};}
        const l=J.coups(P.e),B=i=>$('#'+i);if(P.e.phase!=='jeu'||l.every(m=>m.passe)||l[0].pioche)return {s,b:vis(Math.random()<.4&&B('prend')||B('passe')||B('boude')||B('pioche')||$('#agir [data-i="0"]'))};
        const jj=B('complete')||B('jouer');if(P.jeu==='chinois'&&vue.sel.length&&jj&&!jj.disabled)return {s,b:vis(jj)};
        const m=l.find(x=>!x.passe),el=$('#main [data-c="'+(m.l?.[0]??m.t??m.c)+'"]'),t=$('#tapis').getBoundingClientRect();if(!el)return {s};const r=el.getBoundingClientRect();return {s,c:[r.x+Math.min(12,r.width/2),r.y+r.height*.35],t:[t.x+t.width/2,t.y+t.height/2],seul:!m.l||m.l.length===1};`);
      if (c.fin) { fini = true; break; } fige = c.s === vu ? fige + 1 : 0; vu = c.s;
      if (c.b) { await appui(...c.b); n++; } else if (c.c) { if (c.seul && n % 2) { await glisse(...c.c, ...c.t); gl++; } else { await appui(...c.c); await pause(60); } n++; } await pause(50);
    }
    const er = await js('return ER.splice(0)'); vrai(fini && !er.length, `${nom} : partie finie en ${n} gestes dont ${gl} glissers, ${er.length ? er.join(' | ') : 'aucune erreur'}`); await pause(1500);
  }
  vrai(await js('return !!JSON.parse(localStorage["heure-de-perm"]).st'), 'progression gardée'); await q('DELETE', I); pilote.kill(); process.exit();
})().catch(e => { console.error('ÉCHEC   ' + e.message); pilote.kill(); process.exit(1); });
