/* ---------- Le créole à table ---------- */
const LANGUES = Object.keys(KREYOL), langue = () => KREYOL[S.r.langue] ? S.r.langue : 'gf', idiome = () => KREYOL[langue()]; // la langue choisie dans les réglages, la Guyane par défaut
const carnetDe = (quoi, l = langue()) => S[quoi][l] ||= {}; // chaque langue garde ses propres phrases, proverbes et devinettes
const phrases = l => [...new Map([...Object.values(KREYOL[l].palo).flat(), ...KREYOL[l].chante.filter(Boolean), ...KREYOL[l].adieu, ...KREYOL[l].krik].map(x => [x[0], x])).values()];
const reunis = (quoi, l = langue()) => KREYOL[l][quoi].filter(x => carnetDe(quoi, l)[x[0]]).length, complet = (quoi, l) => reunis(quoi, l) >= KREYOL[l][quoi].length;
const loc = t => langue() === 'gf' ? t : KREYOL.gf.recit.reduce((s, x, i) => s.replace(x, () => idiome().recit[i]), t); // les textes sont écrits avec le guyanais, puis passent dans la langue choisie
const kr = () => ['non', 'peu', 'souvent', 'partout'].indexOf(S.r.creole); // 0 : aucun créole, 3 : presque partout
const BAGOU = { georgette: 1.5, edmond: 1.5, sergino: 1.3, wesley: 1.25, jordan: 1.15, stacy: 1.1, tou: .8, meilin: .8, rosangela: .7, fabrice: .45 }; // qui parle le plus créole à table
const parleCreole = j => Math.random() < [0, .25, .55, .95][kr()] * (kr() === 3 ? 1 : BAGOU[P.gens[j]] || 1);
const colle = t => t.replace(/ ([!?])/g, '\u00a0$1'), creoleHTML = x => `<b lang="${idiome().code}">${colle(x[0])}</b>${S.r.trad && x[0] !== x[1] ? `<small>${colle(x[1])}</small>` : ''}`; // le point d'exclamation reste avec son mot
function sortPalo(cat) { // une réplique de la bonne famille, sans répétition, notée dans le carnet
  const eq = estEquipe(P.e), ok = x => !x[3] || ({ e: eq, s: !eq, k: P.jeu !== 'domino', d: P.jeu === 'domino' })[x[3]], l = idiome().palo[cat].filter(ok), v = vue.palo ||= {}; v[cat] = (v[cat] || []).filter(x => l.includes(x)); if (!v[cat].length) v[cat] = l.slice().sort(() => Math.random() - .5);
  return v[cat].pop();
}
function entend(x) { const c = carnetDe('palo'); if (!c[x[0]]) { c[x[0]] = 1; if (Object.keys(c).length >= 30) grave(idiome().grav[0]); } }
function ditCreole(j, x, ms) { entend(x); parole(j, creoleHTML(x), ms); }
function salue() { // en début de partie, on se dit bonjour. Le soir, un conteur lance parfois l'appel du conte
  if (!kr() || S.r.repliques === 'aucune') return; const l = placeGens().filter(j => P.gens[j] !== 'touloulou'); if (!l.length) return; const j = l[Math.random() * l.length | 0], h = P.type === 'niveau' ? parseInt(NIVEAUX[P.id].h) : new Date().getHours(), b = h >= 12 || h < 4 ? [idiome().swa + ' !', 'Bonsoir !'] : [idiome().jou + ' !', 'Bonjour !'];
  if (P.ciel === 'nuit' && l.length > 1 && Math.random() < .5) { const q = l.find(x => x !== j), k = 2 * (Math.random() * 3 | 0); ditCreole(j, idiome().krik[k]); return void plus(() => ditCreole(q, idiome().krik[k + 1]), 1300); }
  ditCreole(j, b); plus(() => ditCreole(j, sortPalo('salut')), lecture(creoleHTML(b)) + 200);
}
function chante(j) { // un domino claqué, et on crie sa formule. Celle du double six passe avant les autres
  const e = P.e, p = e.pose, der = [...e.gauche, ...e.droite].concat(p || []).find(x => x.t === vue.der?.m.t); if (!kr() || !der || S.r.repliques === 'aucune' || j && (P.gens[j] === 'touloulou' || $('.bulle.parole') || !parleCreole(j))) return false; // une seule voix à la fois
  const x = idiome().chante[der.i === 6 && der.o === 6 ? 7 : der.o]; if (!x) return false; if (j) ditCreole(j, x); else { entend(x); $('.tampon.chant')?.remove(); const t = document.createElement('div'); t.className = 'tampon chant'; t.innerHTML = creoleHTML(x); const ms = Math.min(3600, lecture(t.innerHTML)); t.style.animationDuration = ms + 'ms'; $('#tapis')?.append(t); setTimeout(() => t.remove(), ms); } return true;
}
function doloDuJour() { // à la fin d'une partie, un proverbe de plus dans le carnet de la langue jouée
  if (!kr()) return ''; const k = idiome(), c = carnetDe('dolos'), neufs = k.dolos.filter(d => !c[d[0]]), l = neufs.length ? neufs : k.dolos, d = l[neufs.length ? 0 : Math.random() * l.length | 0]; c[d[0]] = 1; const n = reunis('dolos'), autre = LANGUES.find(x => !complet('dolos', x));
  if (complet('dolos', langue())) grave(k.grav[1]); if (!autre) grave('trwa'); const a = k.adieu[Math.random() * k.adieu.length | 0]; entend(a);
  return `<div class="dolo"><small>${neufs.length ? `Un ${k.dolo[0]} de plus dans ton carnet, ${n} sur ${k.dolos.length}` : `Le ${k.dolo[0]} de la table`}</small><p lang="${k.code}">${d[0]}</p><span>${d[1]} <i>${d[2]}</i></span>${n >= k.dolos.length && autre ? `<small>Collection ${k.de} complète. Dans ton carnet, passe au créole ${KREYOL[autre].nom} pour continuer.</small>` : ''}<small class="adieu"><b lang="${k.code}">${a[0]}</b> ${a[1]}</small></div>`;
}
function masakHTML() { // une fois par partie au plus, entre deux donnes : une devinette et son mode d'emploi, sous le bouton pour ne retarder personne
  if (!kr() || S.r.repliques === 'aucune' || S.r.suite || P.masak !== undefined || Math.random() > [0, .2, .4, .6][kr()]) return ''; const l = placeGens().filter(j => P.gens[j] !== 'touloulou'); if (!l.length) return '';
  const L = idiome(), M = L.masak, trouves = carnetDe('masak'), j = l.sort((a, b) => (BAGOU[P.gens[b]] || 1) - (BAGOU[P.gens[a]] || 1))[0], neufs = M.map((_, i) => i).filter(i => !trouves[M[i][0]]), i = neufs.length ? neufs[0] : Math.random() * M.length | 0, m = M[i]; P.masak = i;
  const choix = [i, ...M.map((_, k) => k).filter(k => k !== i).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5);
  return `<div class="masak" id="masak"><h3>${L.jeu[0][0].toUpperCase() + L.jeu[0].slice(1)}, la devinette de ${qui(j).nom}</h3><p class="aide">Un ${L.jeu[0]} décrit une chose de tous les jours par une image. Trouve laquelle. La note de la partie n'en dépend pas.</p><p class="appel">${qui(j).nom} : <b lang="${L.code}">${colle(L.appel[0])}</b><br>La table : <b lang="${L.code}">${colle(L.appel[1])}</b>${L.appel[2] ? `<br>${qui(j).nom} : <b lang="${L.code}">${colle(L.appel[2])}</b><br>La table : <b lang="${L.code}">${colle(L.appel[3])}</b>` : ''}</p><p lang="${L.code}">${colle(m[0])}</p>${S.r.trad ? `<small>${colle(m[1])}</small>` : ''}<div class="piste"><button id="indice">Un indice</button></div><div class="choix">${choix.map(k => `<button data-m="${k}"><b lang="${L.code}">${M[k][2]}</b><small>${M[k][3]}</small></button>`).join('')}</div><div class="mot" role="status"></div></div>`;
}
function brancheMasak() {
  const b = $('#masak'); if (!b) return; const L = idiome(), m = L.masak[P.masak]; $('#indice').onclick = () => { SON.joue('clic'); b.querySelector('.piste').innerHTML = `<span role="status">Indice : ${m[5]}</span>`; }; b.querySelectorAll('[data-m]').forEach(x => x.onclick = () => {
    const ok = +x.dataset.m === P.masak; b.querySelectorAll('[data-m]').forEach(y => { y.disabled = true; y.className = +y.dataset.m === P.masak ? 'bon' : y === x ? 'faux' : ''; }); SON.joue(ok ? 'gagne' : 'clic'); vibre(12);
    if (ok) { carnetDe('masak')[m[0]] = 1; if (complet('masak', langue())) grave(L.grav[2]); } b.querySelector('.piste').remove();
    b.querySelector('.mot').innerHTML = `<p><b lang="${L.code}">${colle(ok ? L.trouve : L.rate)}</b> ${ok ? 'C\'est bien ça' : 'La réponse était'} : <b lang="${L.code}">${m[2]}</b>, ${m[3]}.</p><p class="aide">${S.r.trad ? '' : `"${colle(m[1])}" `}${m[6]}</p><small>${ok ? `Noté dans ton carnet, ${reunis('masak')} sur ${L.masak.length}.` : 'Tu pourras la retenter dans une autre partie.'}</small>`; b.querySelector('.mot').scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' }); garde();
  });
}
function annonceBoude(j) { // au domino, on dit ce qu'on n'a pas : "Pa gen trwa, pa gen sis !", ou "Pa ni twa, pa ni sis !" aux Antilles
  const l = [...new Set(P.e.bouts)]; if (!kr() || S.r.repliques === 'aucune' || P.gens[j] === 'touloulou' || !parleCreole(j)) return parle(j, 'boude', .5); if (juron(j, 'boude')) return; const x = l.map(n => `${idiome().pani} ${idiome().chif[n]}`).join(', ') + ' !', f = 'Pas de ' + l.join(', pas de ') + ' !'; parole(j, creoleHTML([x[0].toUpperCase() + x.slice(1), f]));
}
const bi = (cle, fr) => kr() > 1 ? `<span class="bi"><b lang="${idiome().code}">${colle(idiome()[cle])}</b><small>${fr}</small></span>` : fr; // les grands boutons parlent créole dès "Souvent"
const surtitre = e => kr() > 1 && idiome().ecrans[e] ? `<small lang="${idiome().code}">${colle(idiome().ecrans[e])}</small>` : ''; // le mot créole posé au-dessus du titre d'un écran
const aToiHTML = fr => kr() > 1 ? `<span class="dit kr"><b lang="${idiome().code}">${colle(idiome().atoi)}</b><small>${fr}</small></span>` : `<span class="dit">${fr}</span>`;
const bonjour = () => { const h = new Date().getHours(), k = idiome(); return `<b lang="${k.code}">${h >= 12 || h < 4 ? k.swa : k.jou}</b>`; }; // on dit bonsoir dès midi
const carnetCreole = () => { // trois collections, une par département. Celle qu'on regarde n'est pas forcément celle qu'on joue
  const v = KREYOL[vue.kreyol] ? vue.kreyol : langue(), k = KREYOL[v], b = `lang="${k.code}"`, [un, des, quoi] = k.dolo, toutes = phrases(v), vus = toutes.filter(x => carnetDe('palo', v)[x[0]]), nd = k.dolos.filter(d => carnetDe('dolos', v)[d[0]]), nm = k.masak.filter(m => carnetDe('masak', v)[m[0]]), T = LANGUES.reduce((s, l) => s + reunis('dolos', l), 0), X = LANGUES.reduce((s, l) => s + KREYOL[l].dolos.length, 0);
  return `<h2>Les créoles de la table</h2><p>Chaque partie finie apporte un proverbe, dans la langue jouée. ${T} sur ${X} réunis dans les trois départements.</p><div class="trois" role="group" aria-label="Collection à regarder">${LANGUES.map(l => `<button data-kreyol="${l}" aria-pressed="${l === v}"><b>${KREYOL[l].pays}</b><small>${reunis('dolos', l)} sur ${KREYOL[l].dolos.length}</small></button>`).join('')}</div>${v === langue() ? `<p class="encours">La table parle créole ${k.nom}${kr() ? '' : ', mais le créole est coupé dans les réglages'}.</p>` : `<div class="actions"><button class="btn" id="parler" data-l="${v}">Jouer en créole ${k.nom}</button></div>`}
<h3>${des[0].toUpperCase() + des.slice(1)}, ${nd.length} sur ${k.dolos.length}</h3>${nd.length ? nd.map(d => `<div class="dolo"><p ${b}>${d[0]}</p><span>${d[1]} <i>${d[2]}</i></span></div>`).join('') : `<p>Aucun pour l'instant. Un ${un} est ${quoi}. Termine une partie en créole ${k.nom}.</p>`}<h3>Devinettes, ${nm.length} sur ${k.masak.length}</h3>${nm.length ? `<table class="tab mots">${nm.map(m => `<tr><td ${b}><b>${colle(m[0])}</b><br>${m[2]}</td><td>${colle(m[1])}<br><b>${m[3]}</b><br><small>${m[6]}</small></td></tr>`).join('')}</table>` : `<p>Entre deux donnes, quelqu'un lance parfois "${k.appel[0]}". La table répond "${k.appel[1]}", puis il faut deviner.</p>`}<h3>Entendu à table, ${vus.length} sur ${toutes.length}</h3>${vus.length ? `<table class="tab mots">${vus.map(x => `<tr><td ${b}><b>${colle(x[0])}</b></td><td>${colle(x[1])}</td></tr>`).join('')}</table>` : '<p>Tends l\'oreille, ça parle.</p>'}
<h3>Compter ses dominos</h3><div class="chif">${k.chif.map((x, i) => `<span>${dominoSVG(i, i, S.r.bois)}<b ${b}>${x}</b></span>`).join('')}</div><h3>Pour s'y retrouver</h3><table class="tab mots">${k.gram.map(x => `<tr><td ${b}><b>${x[0]}</b></td><td>${x[1]}</td></tr>`).join('')}</table>`;
};
function brancheCreole(f) {
  document.querySelectorAll('[data-kreyol]').forEach(b => b.onclick = () => { vue.kreyol = b.dataset.kreyol; SON.joue('clic'); f(); });
  if ($('#parler')) $('#parler').onclick = () => { S.r.langue = $('#parler').dataset.l; if (!kr()) S.r.creole = 'souvent'; vue.palo = null; SON.joue('pose', .5); garde(); toast(`${idiome().jwe} La table parle créole ${idiome().nom}.`); f(); };
}
