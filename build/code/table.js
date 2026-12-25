/* ---------- La table de jeu ---------- */
let P = null, J = null, minuteries = [], vue = {}, tiroir = null;
const plus = (f, ms) => { const t = setTimeout(() => { minuteries = minuteries.filter(x => x !== t); f(); }, ms); minuteries.push(t); return t; };
const stoppe = () => { minuteries.forEach(clearTimeout); minuteries = []; };
const tour = (f, ms) => { clearTimeout(vue.tour); vue.suite = f; vue.tour = plus(() => { vue.suite = null; f(); }, ms); }; // un seul prochain tour à la fois, même si on joue très vite
const RY = () => [1.7, 1, .5, .15][S.r.vitesse], RG = () => [1.7, 1, .6, .3][S.r.geste], RP = () => [2300, 1050, 550, 0][S.r.pli], RD = () => calme() ? 0 : [3200, 1700, 750, 0][S.r.donne]; // réflexion, gestes, lecture du pli, distribution
const RYTHMES = [['Posé', [0, 0, 0, 0]], ['Normal', [1, 1, 1, 1]], ['Rapide', [2, 2, 2, 2]], ['Éclair', [3, 3, 3, 2]]], CLESR = ['vitesse', 'geste', 'donne', 'pli'];
const rythme = i => { CLESR.forEach((k, q) => S.r[k] = RYTHMES[i][1][q]); }, rythmeActuel = () => RYTHMES.findIndex(r => CLESR.every((k, q) => S.r[k] === r[1][q]));
function presse() { // toucher la table fait avancer ce qui est en cours
  if (!P || vue.pause || tiroir) return; if (vue.distr) return finDistr(true); if (!vue.suite || aToi()) return; const f = vue.suite; vue.suite = null; clearTimeout(vue.tour); f();
}
const calme = () => S.r.anim === 'non' || (S.r.anim === 'auto' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const estEquipe = e => e.jeu === 'belote' || (e.jeu === 'domino' && e.o.equipes);
const moi = () => ({ nom: S.nom || 'Toi', av: S.av });
const qui = j => j === 0 ? moi() : GENS[P.gens[j]];

function lancePartie(ctx) { // ctx : { type, jeu, o, gens, force, ciel, surge, chrono, but, titre, graine, sansConseil, coef, id }
  stoppe(); const f = ctx.force;
  P = { ...ctx, gens: [null, ...ctx.gens], f: { gagne: false, perdues: 0, cochons: 0, bloques: 0, dedans: 0, belotes: 0, gros: 0, triples: 0, conseils: 0, pris: 0, echappe: 0, claques: 0, capots: 0, ecart: 0 }, coups: 0, dernierSurge: 0, compte: 0, salue: 0, reste: 0, fini: 0, avant: null, debut: Date.now() };
  J = JEUX[ctx.jeu]; P.e = J.nouvelle({ ...ctx.o, melange: ctx.graine === undefined ? S.r.melange : 'parfait', mains: P.gens.map(x => x ? TEMPER[x].bat : 'normal'), quiDonne: S.r.quiDonne }, ctx.graine); const n = P.e.n; // la partie du jour garde les mêmes donnes pour tout le monde
  P.forces = suite(n).map(j => j === 2 && estEquipe(P.e) ? Math.max(1, Math.min(4, f)) : f); vue = {}; S.partie = null;
  ouvreTable(); if (!S.lu[ctx.jeu + (ctx.o?.variante || '')]) { S.lu[ctx.jeu + (ctx.o?.variante || '')] = 1; garde(); bref(ctx.jeu, ctx.o); } else debutDonne();
}
function reprendPartie() { stoppe(); P = S.partie; J = JEUX[P.jeu]; vue = {}; ouvreTable(); tour(avance, 400); }
const gardePartie = () => { S.partie = P && !P.fini ? P : null; garde(); };
const caractere = j => { const t = TEMPER[P.gens[j]] || {}; return P.gens[j] === 'fabrice' ? { ...t, memoire: Math.min(.8, t.memoire + (S.gens.fabrice?.j || 0) * .08) } : t; }; // Fabrice apprend au fil des parties
const permis = m => P.e.phase === 'range' || J.coups(P.e).some(x => ['passe', 'pioche', 'prend', 'coinche', 'surcoinche', 'v', 'c', 't'].every(k => x[k] === m[k]) && (!m.l || m.l.length === x.l?.length && m.l.every(c => x.l.includes(c))));
const jeJoue = (m, v) => { if (aToi() && !vue.pause && !tiroir && !$('.surge') && permis(m)) coup(m, v); }; // un appui de trop, ou en retard, ne fait rien

function ouvreTable() { fermeFeuille(); // une feuille restée ouverte bloquerait la nouvelle table
 
  ecranActuel = 'table'; const c = P.ciel || 'matin'; SON.climat(c);
  $('#app').innerHTML = `<section class="jeu" id="jeu">${decor(c, { par: 'xMidYMid slice' })}<header class="barre"><button class="rond" id="quitte" aria-label="Pause">${pic('pause')}</button><button class="ardoise" id="ardoise" aria-label="Voir le détail des scores"></button><button class="rond" id="rythme" aria-label="Régler le rythme et le son">${pic('vite')}</button></header>
<div class="gens" id="gens"></div><div class="plateau n${S.r.nappe}" id="plateau">${graveTable()}</div><div class="tapis" id="tapis"></div><div class="bas"><div id="temps"></div><div class="pied"><div class="assis" id="moi" aria-hidden="true"><svg viewBox="0 -16 120 150"></svg><div class="plaque">Toi<small></small></div></div><div class="agir" id="agir" aria-live="polite"></div>${P.sansConseil ? '' : `<button class="rond" id="souffle" aria-label="Demander un conseil" style="--fondpic:#0b3a44">${pic('conseil')}</button>`}</div><div class="main" id="main"></div></div></section>`;
  $('#quitte').onclick = pause; $('#ardoise').onclick = scores; $('#rythme').onclick = feuilleRythme; $('#tapis').onclick = ev => { if (!ev.target.closest('button')) presse(); };
  if ($('#souffle')) $('#souffle').onclick = souffle; brancheMain(); dessineGens(); cale(); dessine();
}
const graveTable = () => { const l = Object.keys(S.grav); return l.slice(-8).map((id, i) => `<span style="position:absolute;${i % 2 ? 'right' : 'left'}:${6 + (i * 37) % 9}%;top:${16 + Math.floor(i / 2) * 15}%;rotate:${(i * 53) % 40 - 20}deg">${gravure(id, 1)}</span>`).join(''); };
function cale() { const g = $('#gens'); if (!g) return; const p = $('#plateau'); const h = g.offsetTop + g.offsetHeight - 24; p.style.top = h + 'px'; $('#jeu>.decor').style.height = h + 14 + 'px'; }
const placeGens = () => { const n = P.e.n, l = suite(n - 1).map(i => i + 1); return S.r.sens === 'horaire' ? l : l.reverse(); };

/* ----- Affichage commun ----- */
function humeurs(j) { return vue.hum?.[j] || (P.e.tour === j && P.e.phase !== 'fin' ? 'pense' : 'calme'); }
function dessineGens() {
  const e = P.e, act = e.phase === 'finDonne' || e.phase === 'fin' || vue.pli || vue.distr ? -1 : e.tour;
  const g = $('#gens'), l = placeGens(); if ([...g.children].map(x => x.dataset.j).join() !== l.join()) g.innerHTML = l.map(j => `<div class="jr" data-j="${j}"><svg viewBox="0 -16 120 150" aria-hidden="true"></svg><div class="plaque"></div></div>`).join('');
  l.forEach((j, i) => { // seul ce qui a changé est redessiné : les visages glissent au lieu de sauter
    const b = g.children[i], h = humeurs(j), co = !!vue.cochon?.includes(j), nb = e.o.variante === 'treize' || !vue.distr && annonceDe(e, j) ? '' : vue.nb?.[j] ?? e.mains[j].length;
    const x = (nb === '' ? '' : `<span class="reste ${nb < 3 && P.jeu !== 'belote' && !vue.distr ? 'peu' : ''}" aria-label="${nb} ${P.jeu === 'domino' ? 'domino' : 'carte'}${nb > 1 ? 's' : ''}"><i class="${P.jeu === 'domino' ? 'dm' : ''}"></i><b class="nb">${nb}</b></span>`) + (P.jeu === 'belote' ? roleB(e, j) : '');
    const q = `<span class="${estEquipe(e) && j === 2 ? 'eq' : ''}">${qui(j).nom.replace('Tatie ', '')}</span><small>${x}</small>`;
    if (b.vis !== h + co) { b.vis = h + co; b.children[0].innerHTML = visage(qui(j).av, h, co); } if (b.pl !== q || !vue.sig) { b.pl = q; b.children[1].innerHTML = q; } b.classList.toggle('actif', act === j);
  }); vue.sig = 1; dessineMoi(act);
}
function dessineMoi(act) { // ton visage, assis de ton côté de la table : il réagit comme les autres
  const b = $('#moi'), e = P.e, h = humeurs(0), co = !!vue.cochon?.includes(0), r = P.jeu !== 'belote' ? '' : roleB(e, 0);
  if (b.vis !== h + co) { b.vis = h + co; b.children[0].innerHTML = visage(S.av, h, co); } if (b.pl !== r) { b.pl = r; b.querySelector('small').innerHTML = r; } b.classList.toggle('actif', act === 0);
}
const ptsVus = j => P.e.scores[j] - (P.e.o.variante === 'treize' && P.e.resu && !vue.montre ? P.e.resu.s[j] : 0); // le total attend que les cartes soient retournées
const lecture = x => Math.max(2600, Math.min(7000, 1300 + 65 * x.replace(/<[^>]*>/g, '').length)) * ([.7, 1, 1.6][S.r.lire] || 1); // le temps de lire, selon la longueur, quelle que soit la vitesse du jeu
function parole(j, x, ms) { // une phrase de camarade : elle reste le temps d'être lue, puis se retrouve dans la pause et la feuille de fin
  (vue.mots ||= []).push({ t: Date.now(), h: `<li><small>${qui(j).nom}</small><span>${x}</span></li>` }); dit(j, x, false, ms || lecture(x), true);
}
const motsHTML = l => l?.length ? `<div class="dits"><small>Dit à table</small><ul>${l.map(m => m.h).join('')}</ul></div>` : '';
function dit(j, x, fort = false, ms = 1700, lu = false) {
  if (j === 0) { if (fort) tampon(x); return; } const h = $(`.jr[data-j="${j}"]`); if (!h || !x) return; h.querySelector('.bulle')?.remove();
  const b = document.createElement('div'); b.className = 'bulle' + (fort ? ' fort' : '') + (lu ? ' parole' : ''); b.innerHTML = x; h.append(b); setTimeout(() => b.remove(), lu ? ms : ms * Math.max(.7, RY()));
}
function parle(j, cat, p = 1, coupe = false) { // réplique au hasard, sans répétition. Une seule à la fois, sauf si elle peut couper la parole
  if (!coupe && $('.bulle.parole')) return; if (S.r.repliques === 'aucune' || j === 0 || !P.gens[j]) return; if (P.gens[j] === 'touloulou') return; if (Math.random() > p * (S.r.repliques === 'rare' ? .4 : 1)) return;
  if (juron(j, cat)) return; if (idiome().palo[cat] && parleCreole(j)) return ditCreole(j, sortPalo(cat)); if (!DIT[cat]) return; const l = DIT[cat], v = vue.lus ||= {}; v[cat] ||= []; if (!v[cat].length) v[cat] = l.map((_, i) => i).sort(() => Math.random() - .5); parole(j, l[v[cat].pop()]);
}
function humeur(j, h, ms = 1800) { vue.hum ||= {}; vue.hum[j] = h; dessineGens(); setTimeout(() => { if (vue.hum && vue.hum[j] === h) { delete vue.hum[j]; if (ecranActuel === 'table' && P) dessineGens(); } }, ms); }
function tampon(x) { const t = document.createElement('div'); t.className = 'tampon'; t.textContent = x; $('#tapis')?.append(t); setTimeout(() => t.remove(), 1250); }
const cote = j => { const l = placeGens(), i = l.indexOf(j); return i < 0 ? 0 : ((i + .5) / l.length * 2 - 1) * .6; }; // le bruit vient du côté de celui qui joue
const FORCE = () => ({ douce: .45, normale: 1, forte: 1.35 })[S.r.claque];
function secoue(v) { if (v > .55 && !calme()) { const t = $('#tapis'), p = $('#plateau'); for (const q of [t, p]) { q.classList.remove('tremble'); void q.offsetWidth; q.classList.add('tremble'); } } vibre(v > .6 ? [18, 20, 30] : 8); }
/* ----- Tableau de score : partie, jeu en cours, objectif ----- */
const NOMA = ['', '', '', '', 'sans-atout', 'tout-atout'], premier = e => (e.donneur + 1) % 4, avantJeu = e => ['prise1', 'prise2', 'encheres'].includes(e.phase); // qui sort au premier pli, tant que l'atout se décide
const sortPremier = e => { const j = premier(e); return j ? `${court(j)} sort en premier` : 'Tu sors en premier'; };
const contratHTML = e => `${valeurC(e)} ${e.contrat.c < 4 ? enseigne(e.contrat.c) : NOMA[e.contrat.c]} par ${e.contrat.j ? court(e.contrat.j) : 'toi'}`;
const valeurC = e => e.contrat ? `${e.contrat.v === 250 ? 'capot' : e.contrat.v}${e.mult > 1 ? ' x' + e.mult : ''}` : '';
const mise = d => `${d.v === 250 ? 'capot' : d.v} ${d.c < 4 ? enseigne(d.c) : NOMA[d.c].slice(0, 4)}`;
function annonceDe(e, j) { // à la contrée, ce que chacun a dit reste sous son nom : sa dernière enchère, sinon passe ou coinche
  if (e.phase !== 'encheres') return ''; const l = e.dits.filter(d => d.j === j), d = l.at(-1), v = l.filter(x => x.v).at(-1); return !d ? '' : `<b class="dite">${d.x ? d.x.toLowerCase() : v ? mise(v) : 'passe'}</b>`;
}
const coincheC = e => e.contrat && e.mult > 1 ? `coinché par ${e.coincheur ? court(e.coincheur) : 'toi'}${e.mult > 2 ? ', surcoinché' : ''}` : '';
const ditsHTML = e => !e.o.contree || !e.dits?.length ? '' : `<h3>Les annonces de cette donne</h3><ul class="detail">${suite(4).map(i => (premier(e) + i) % 4).map(j => [j, e.dits.filter(d => d.j === j)]).filter(x => x[1].length).map(([j, l]) => `<li><span>${court(j)}</span><b>${l.map(d => d.x ? d.x.toLowerCase() : d.v ? mise(d) : 'passe').join(', ')}</b></li>`).join('')}</ul>`;
function roleB(e, j) { // sous chaque nom : qui a pris et à quoi, qui a coinché, qui donne, qui sort en premier
  if (j === e.preneur && e.atout >= 0) return `<span class="role pris">${valeurC(e) || (j ? 'prend' : 'prends')} ${e.atout < 4 ? enseigne(e.atout) : NOMA[e.atout].slice(0, 4)}</span>`;
  const a = annonceDe(e, j); if (!avantJeu(e) && e.contrat && e.mult > 1 && j === e.coincheur) return `<span class="role">${j ? 'coinche' : 'coinches'}</span>`;
  return a + (avantJeu(e) && j === premier(e) ? `<span class="role prem">${a ? '' : j ? 'sort ' : 'sors '}1er</span>` : j === e.donneur ? `<span class="role">${j ? 'donne' : 'donnes'}</span>` : '');
}
const court = j => j ? qui(j).nom.replace(/^(Tatie|M\.|Le) /, '').replace(/^t/, 'T') : 'Toi';
function objectif(e) { // points de cartes à faire pour l'équipe qui a pris
  const a = e.preneur % 2, d = 1 - a, vu = e.nbPlis > 0 || e.phase !== 'jeu', B = q => (e.belDit && e.bel % 2 === q ? 20 : 0) + (vu ? e.annE[q] : 0); if (e.contrat?.v === 250) return { a, plis: 8, B };
  const m = Math.floor((162 - B(a) + B(d)) / 2) + 1; return { a, n: Math.max(0, e.contrat ? Math.max(m, e.contrat.v - B(a)) : m), B };
}
function ardoise() {
  const e = P.e, z = $('#ardoise'); let h = '', bas = '';
  if (P.jeu === 'belote') {
    const joue = e.preneur >= 0 && (e.phase === 'jeu' || vue.pli || e.resu), o = joue ? objectif(e) : null, but = e.o.donnes ? 0 : e.o.cible;
    h = [0, 1].map(q => `<span class="camp c${q} ${e.scores[q] > e.scores[1 - q] ? 'devant' : ''}"><small>${q ? 'Eux' : 'Nous'}</small><b>${e.scores[q]}</b>${but ? `<i class="jg"><i style="width:${Math.min(100, e.scores[q] / but * 100)}%"></i></i>` : ''}</span>`); h.splice(1, 0, `<span class="mil"><small>${but ? 'partie en' : 'donne'}</small><b>${but || `${e.donne}/${e.o.donnes}`}</b></span>`); h = `<span class="lig duo">${h.join('')}</span>`;
    const J2 = q => { const p = o.B(q); return `<span class="jeuP ${o.a === q ? 'prend' : ''}"><b>${e.pts[q]}</b>${p ? `<em> +${p}</em>` : ''}</span>`; };
    bas = o ? `${J2(0)}<span><i class="moyen">ce jeu, </i>pli ${Math.min(8, e.nbPlis + (vue.pli || e.phase !== 'jeu' ? 0 : 1))}/8</span>${J2(1)}</span><span class="ce ctr">${etatContrat(e, o)}` : `<span>${e.contrat ? `<i class="moyen">Contrat : </i>${contratHTML(e)}` : `<i class="moyen">Donne ${e.donne}. </i>Donneur : ${e.donneur ? court(e.donneur) : 'toi'}`}</span></span><span class="ce ctr prems"><b>${sortPremier(e)}</b>`;
  } else {
    const dom = P.jeu === 'domino', eq = dom && e.o.equipes, l = eq ? [0, 1] : [0, ...placeGens()], pt = dom && e.o.points, V = j => dom ? (pt ? e.totaux[j] : (vue.avantChire || e.victoires)[j]) : ptsVus(j), v = l.map(V), bas1 = !dom && e.o.variante === 'course', top = bas1 ? Math.min(...v) : Math.max(...v), egal = v.every(x => x === v[0]), presque = dom && !pt && v.some(x => x === e.o.manches - 1);
    h = `<span class="lig l${l.length}">${l.map((j, i) => { const risque = presque && !v[i] && e.o.manches > 1; return `<span class="camp ${j === 0 ? 'moi' : ''} ${!egal && v[i] === top ? 'devant' : ''} ${risque ? 'risque' : ''}"><small>${eq ? (j ? `${court(1)}, ${court(3)}` : `Toi, ${court(2)}`) : court(j)}</small>${dom && !pt && e.o.manches <= 5 ? `<b class="pts" aria-label="${v[i]} sur ${e.o.manches}">${suite(e.o.manches).map(q => `<i class="${q < v[i] ? 'ok' : ''}"></i>`).join('')}</b>` : `<b>${v[i]}${dom && !pt ? `<em>/${e.o.manches}</em>` : ''}</b>`}</span>`; }).join('')}</span>`;
    bas = `<span>${dom ? (pt ? `Partie en ${pt} points` : `Manche ${e.donne}${e.chires ? ', déjà chiré' : ''}`) : (e.o.donnes ? `Donne ${e.donne}/${e.o.donnes}` : `Jusqu'à ${e.o.limite} points`)}</span><span>${dom ? `ta main vaut ${somme(e.mains[0].filter(t => !vue.cache?.has(t)).map(DOM.poids))}` : bas1 ? 'le plus bas gagne' : 'le plus haut gagne'}</span>`;
  }
  const x = `${h}<span class="ce">${bas}</span>`; if (z.dataset.h === x) return; const av = [...z.querySelectorAll('.camp b')].map(b => b.innerHTML); z.innerHTML = x; z.dataset.h = x; if (av.length) z.querySelectorAll('.camp b').forEach((b, i) => { if (av[i] !== undefined && av[i] !== b.innerHTML) b.classList.add('bouge'); });
}
function etatContrat(e, o) { // où en est l'équipe qui a pris
  const j = e.preneur, deb = e.contrat ? `${valeurC(e)} par ${j ? court(j) : 'toi'}` : j ? `${court(j)} a pris` : 'Tu as pris'; if (e.resu) return `<span>${deb}</span>`;
  if (o.plis) return `<span>${deb} : ${e.plis[1 - o.a] ? '<b class="ko">raté</b>' : `<b>${8 - e.plis[o.a]} plis</b> à faire`}</span>`; const r = o.n - e.pts[o.a], dehors = 162 - e.pts[0] - e.pts[1]; return `<span>${deb} : ${r <= 0 ? '<b class="ok">c\'est fait</b>' : r > dehors ? '<b class="ko">c\'est perdu</b>' : `encore <b>${r}</b><i class="large"> point${r > 1 ? 's' : ''}</i>`}</span>`;
}
function envole(txt, q) { // les points du pli montent vers le tableau
  if (calme()) return; const a = $('#tapis')?.getBoundingClientRect(), b = $('#ardoise .jeuP' + (q ? ':last-child' : ''))?.getBoundingClientRect(); if (!a || !b) return; const d = document.createElement('div'); d.className = 'envol'; d.textContent = txt; d.style.cssText = `left:${a.x + a.width / 2}px;top:${a.y + a.height / 2}px`; $('#jeu').append(d);
  d.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.25)', opacity: 1, offset: .3 }, { transform: `translate(calc(${b.x + b.width / 2 - a.x - a.width / 2}px - 50%),calc(${b.y + 8 - a.y - a.height / 2}px - 50%)) scale(.55)`, opacity: .9 }], { duration: 620 * RG() + 120, easing: 'ease-in-out' }).onfinish = () => d.remove();
}

/* ----- La distribution ----- */
function debutDonne() { enjeu(); if (!P.salue) { P.salue = 1; salue(); rappelCru(); } distribue(null, () => tour(avance, 300 * RY() + 60)); }
function enjeu() { // ce qui se joue dans cette donne
  const e = P.e; let x = ''; if (P.jeu === 'domino' && !e.o.points && e.o.manches > 1) { const l = suite(e.n).filter(j => e.victoires[j] === e.o.manches - 1), a = l.find(j => j && !(e.o.equipes && j === 2)); if (e.o.equipes ? l.length : l.length) x = a !== undefined && !e.victoires[0] ? `${qui(a).nom} est à une manche. Attention au cochon !` : l.includes(0) ? 'Encore une manche et c\'est gagné.' : `${qui(a).nom} est à une manche de gagner.`; }
  if (P.jeu === 'chinois' && e.o.donnes > 1 && e.donne === e.o.donnes) x = 'Dernière donne.'; if (P.jeu === 'belote' && !e.o.donnes && Math.max(...e.scores) >= e.o.cible - 110) x = e.scores[0] > e.scores[1] ? 'Encore un bon jeu et c\'est gagné.' : 'Ils sont tout près. Il faut les arrêter.'; if (x) toast(x, 2600);
  if (P.jeu === 'domino' && x) { const a = suite(e.n).find(j => j && e.victoires[j] === e.o.manches - 1); if (a && e.victoires.includes(0)) plus(() => parle(a, 'cochon', .7), 700); } // celui qui va gagner chambre celui qui n'a rien
}
function prepare(avant) { // cache les cartes qui vont être distribuées
  const e = P.e; vue.distr = { avant, fin: null }; vue.cache = new Set(e.mains[0].filter(c => !avant?.[0].includes(c))); vue.nb = e.mains.map((m, j) => avant ? avant[j].length : 0);
}
function distribue(avant, fin) {
  const e = P.e, T = RD() * (avant ? .5 : 1); prepare(avant); vue.distr.fin = fin; vue.sig = ''; dessine(); agir(''); if (!T || e.o.variante === 'treize') return finDistr(true);
  const dom = P.jeu === 'domino', t = $('#tapis'), b = t.getBoundingClientRect(), don = dom ? -1 : e.donneur ?? -1, geste = !avant && !dom && e.geste, pq = [], nb = e.mains.map((m, j) => m.length - vue.nb[j]), prem = ((don < 0 ? e.tour : don) + 1) % e.n;
  const paquets = dom ? suite(7).map(() => 1) : P.jeu === 'belote' ? (avant ? [3] : e.o.contree ? [3, 2, 3] : [3, 2]) : suite(Math.max(...nb)).map(() => 1);
  for (const k of paquets) for (let i = 0; i < e.n; i++) { const j = (prem + i) % e.n, q = Math.min(k, nb[j]); if (q > 0) { nb[j] -= q; pq.push([j, q]); } }
  const R = j => (j ? $(`.jr[data-j="${j}"] .plaque`) : $('#main'))?.getBoundingClientRect(), but = suite(e.n).map(R), w = dom ? 26 : 44, h = dom ? 52 : 62, cx = b.width / 2 - w / 2, cy = b.height / 2 - h / 2, dep = don > 0 ? { x: but[don].x + but[don].width / 2 - b.x - w / 2, y: Math.min(b.height - h, but[don].bottom - b.y + 10) } : don === 0 ? { x: cx, y: b.height - h } : { x: cx, y: cy };
  const dos = dom ? dosDomino(S.r.bois) : dosSVG(S.r.dos), pile = document.createElement('div'); pile.className = 'pile'; t.append(pile); const pose = (x, y, r = 0) => { const d = document.createElement('div'); d.className = 'v'; d.style.cssText = `width:${w}px;transform:translate(${x}px,${y}px) rotate(${r}deg)`; d.innerHTML = dos; pile.append(d); return d; };
  const libres = {}; suite(e.n).forEach(j => libres[j] = j ? null : [...vue.cache]); let t0 = 0, tuiles = []; if (!avant && T > 900 && e.geste?.donneur) plus(() => parle(e.geste.donneur, 'bat', .4), P.coups ? 60 : 2600); if (!avant && e.geste) agir(`<span class="dit">${motGeste(e)}</span>`);
  if (dom) { // on brasse, faces cachées
    t0 = T * .45; const L = Math.min(b.width * .8, 420), pos = () => [cx + (Math.random() - .5) * L, cy + (Math.random() - .5) * Math.min(b.height * .6, 240), Math.random() * 360]; tuiles = suite(28).map(() => { const p = pos(), d = pose(...p), k = [p, pos(), pos(), pos()]; d.animate(k.map(q => ({ transform: `translate(${q[0]}px,${q[1]}px) rotate(${q[2]}deg)` })), { duration: t0, easing: 'ease-in-out', fill: 'forwards' }); d.p = k[3]; return d; }); SON.joue('brasse');
  } else { pose(dep.x, dep.y).classList.add('tas'); if (geste) { t0 = T * .42; batPaquet(geste, pose, dep, w, t0); } }
  const dt = (T - t0) / pq.length, vol = Math.max(110, Math.min(330, dt * 5)); let son = 0;
  pq.forEach(([j, q], i) => plus(() => {
    const d = dom ? tuiles.pop() : pose(dep.x, dep.y), g = but[j], de = dom ? d.p : [dep.x, dep.y, 0]; const n = performance.now(); if (n - son > 75) { son = n; SON.joue(dom ? 'tuile' : 'donne', 0, cote(j)); }
    d.animate([{ transform: `translate(${de[0]}px,${de[1]}px) rotate(${de[2]}deg)` }, { transform: `translate(${g.x + g.width / 2 - b.x - w / 2}px,${g.y + g.height / 2 - b.y - h / 2}px) rotate(${j ? 20 : 0}deg) scale(${j ? .45 : 1.1})` }], { duration: vol, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }).onfinish = () => d.remove();
    plus(() => { if (!vue.nb) return; vue.nb[j] += q; if (j) { const x = $(`.jr[data-j="${j}"] .nb`); if (x) x.textContent = vue.nb[j]; } else suite(q).forEach(() => { const l = triMain(e.mains[0]).find(c => vue.cache.has(c)); vue.cache.delete(l); $(`#main [data-c="${l}"]`)?.classList.remove('cache'); }); }, vol * .85);
  }, t0 + i * dt));
  plus(() => finDistr(true), T + vol + 40);
}
const motGeste = e => { const g = e.geste, qi = j => j ? qui(j).nom : 'Tu', bat = P.jeu === 'domino' ? 'brasse' : 'bat', s = j => j ? '' : 's'; return g.coupeur < 0 || e.o.melange === 'parfait' ? `${qi(g.donneur)} ${bat}${s(g.donneur)}` : e.o.melange === 'coupe' && !g.neuf ? `${qi(g.coupeur)} coupe${s(g.coupeur)}, ${g.donneur ? qi(g.donneur) : 'tu'} donne${s(g.donneur)}` : `${qi(g.donneur)} bat${s(g.donneur)}, ${g.coupeur ? qi(g.coupeur) : 'tu'} coupe${s(g.coupeur)}`; };
function batPaquet(g, pose, dep, w, T) { // on voit les gestes : battre à la main ou à l'américaine, puis couper
  const b = `translate(${dep.x}px,${dep.y}px)`, k = Math.max(1, Math.min(4, Math.round(T / 170) - 1)), riffle = g.riffle > 0, seul = P.e.o.melange === 'coupe' && !g.neuf, tb = seul ? 0 : T * .7, a = pose(dep.x, dep.y), c = pose(dep.x, dep.y);
  if (tb) {
    if (riffle) for (const [d, s] of [[a, -1], [c, 1]]) d.animate([{ transform: b }, { transform: `${b} translate(${s * w * .56}px,-4px) rotate(${s * 9}deg)`, offset: .4 }, { transform: `${b} translate(${s * w * .2}px,-9px) rotate(${s * 4}deg)`, offset: .75 }, { transform: b }], { duration: tb / k, iterations: k, easing: 'ease-in-out' });
    else a.animate([{ transform: b }, { transform: `${b} translate(${w * .12}px,${-w * .75}px) rotate(5deg)`, offset: .45 }, { transform: `${b} translate(${w * .3}px,${w * .2}px) rotate(-3deg)`, offset: .75 }, { transform: b }], { duration: tb / k, iterations: k, easing: 'ease-in-out' });
    for (let i = 0; i < (riffle ? 1 : k); i++) plus(() => SON.joue(riffle ? 'riffle' : 'paquet'), i * tb / k + tb / k * .2);
  }
  plus(() => { SON.joue('prend'); c.animate([{ transform: b }, { transform: `${b} translate(${w * .95}px,-3px) rotate(3deg)`, offset: .5 }, { transform: b }], { duration: T - tb, easing: 'ease-in-out' }); }, tb); plus(() => { a.remove(); c.remove(); }, T);
}
function finDistr(suivre) { const d = vue.distr; if (!d) return; stoppe(); vue.distr = vue.cache = vue.nb = null; $('.pile')?.remove(); vue.sig = ''; dessine(); if (suivre && d.fin) d.fin(); }

function dessine() { if (ecranActuel !== 'table') return; ardoise(); dessineGens(); ({ belote: vueBelote, domino: vueDomino, chinois: P.e.o.variante === 'treize' ? vueTreize : vueCourse })[P.jeu](); dessineMain(); }
const aToi = () => !!P && P.e.tour === 0 && !vue.pli && !vue.distr && ['jeu', 'prise1', 'prise2', 'encheres', 'range'].includes(P.e.phase);
const agir = h => { const a = $('#agir'); if (a.dataset.h !== h) { a.innerHTML = h; a.dataset.h = h; } };
const rangB = c => BEL.R[c & 7], coul = c => P.jeu === 'belote' ? c >> 3 : c & 3, rangT = c => P.jeu === 'belote' ? rangB(c) : CHI.R[c >> 2];
const FACES = {}, faceFixe = c => FACES[P.jeu + c + S.r.couleurs] ||= carteSVG(rangT(c), coul(c), S.r.couleurs); // la main garde ses dessins, une carte n'y figure qu'une fois
const face = c => carteSVG(rangT(c), coul(c), S.r.couleurs), nomCarte = c => ({ V: 'Valet', D: 'Dame', R: 'Roi', A: 'As' }[rangT(c)] || rangT(c)) + ' de ' + NOMSC[coul(c)].toLowerCase();

/* ----- La main du joueur ----- */
function triMain(l) {
  const e = P.e; if (P.jeu === 'domino') return l.slice();
  if (P.jeu === 'belote') { const a = e.atout, o = [3, 2, 1, 0].sort((x, y) => (y === a) - (x === a)); if (a >= 0 && a < 4) { const r = o.filter(c => c !== a), alt = []; const R = r.filter(c => c % 2 === 0), N = r.filter(c => c % 2); let k = a % 2 === 0; while (R.length || N.length) { const s = k ? N : R, t = k ? R : N; alt.push(s.length ? s.shift() : t.shift()); k = !k; } o.splice(0, 4, a, ...alt); } else o.splice(0, 4, 3, 2, 1, 0); const F = c => BEL.estA(c, a) ? BEL.FA[c & 7] : BEL.FN[c & 7]; return l.slice().sort((x, y) => o.indexOf(x >> 3) - o.indexOf(y >> 3) || F(y) - F(x)); }
  return S.r.tri === 'couleur' ? l.slice().sort((a, b) => (a & 3) - (b & 3) || a - b) : l.slice().sort((a, b) => a - b);
}
function dessineMain() { const f = document.activeElement?.closest?.('#main') ? document.activeElement.dataset.c : null; etaleMain(); if (f !== null && f !== undefined) ($(`#main [data-c="${f}"]`) || $('#main [data-c]'))?.focus({ preventScroll: true }); if (prise?.actif) { const b = $(`#main [data-c="${prise.c}"]`); if (b) { prise.b = b; b.classList.add('tire'); b.style.transform = prise.t; } else prise = null; } }
function poseMain(m, l) { // chaque carte garde son bouton : elle glisse à sa nouvelle place quand la main change
  const av = new Map([...m.children].map(b => [b.dataset.c, b])), neuf = l.map(x => { const k = String(x.c); let b = av.get(k); av.delete(k); if (!b) { b = document.createElement('button'); b.dataset.c = k; } if (b.className !== x.cl) b.className = x.cl; if (b.st !== x.st || b.style.transform) { b.st = x.st; b.style.cssText = x.st; } if (b.de !== x.de) { b.de = x.de; b.innerHTML = x.de; } if (b.no !== x.no) { b.no = x.no; b.setAttribute('aria-label', x.no); } return b; });
  av.forEach(b => b.remove()); neuf.forEach((b, i) => { if (m.children[i] !== b) m.insertBefore(b, m.children[i] || null); });
}
function etaleMain() {
  const m = $('#main'), e = P.e, W = Math.min(innerWidth - 16, 900), l = triMain(e.mains[0]), ok = aToi(); if (P.jeu === 'chinois' && e.o.variante === 'treize') { m.innerHTML = ''; m.style.height = '0'; return; }
  const jou = new Set(), libre = P.jeu === 'chinois' && !e.table; if (ok && e.phase === 'jeu' && !libre) J.coups(e).forEach(x => x.l ? x.l.forEach(c => jou.add(c)) : jou.add(x.t ?? x.c)); const gris = ok && S.r.aide && e.phase === 'jeu' && !libre, cl = c => (gris && !jou.has(c) ? 'non ' : '') + (vue.cache?.has(c) ? 'cache ' : '') + (vue.sel.includes(c) ? 'sel ' : '') + (vue.vise?.includes(c) ? 'vise' : '');
  vue.sel = (vue.sel || []).filter(c => l.includes(c));
  if (P.jeu === 'domino') {
    const nmax = Math.max(7, l.length), rangs = nmax > 10 && W < 600 ? 2 : 1, k = Math.ceil(nmax / rangs), w = Math.min(innerHeight < 560 ? 36 : 56, (W - 8) / k - 5), x0 = (W - Math.min(l.length, k) * (w + 5)) / 2;
    m.style.width = W + 'px'; m.style.height = rangs * (w * 2 + 6) + 4 + 'px';
    poseMain(m, l.map((t, i) => { const [a, b] = DOM.TUILES[t]; return { c: t, cl: `d ${cl(t)}`, no: `Domino ${a} ${b}`, st: `width:${w}px;left:${x0 + (i % k) * (w + 5)}px;top:${Math.floor(i / k) * (w * 2 + 6)}px`, de: dominoSVG(a, b, S.r.bois) }; })); return;
  }
  const deux = l.length > 8 && (S.r.rangs === 'deux' || (S.r.rangs === 'auto' && W < 560)), k = deux ? Math.ceil(l.length / 2) : l.length, bas = innerHeight < 560;
  const w = Math.min(bas ? 62 : W > 700 ? 104 : 80, W / 4.6, (innerHeight * (deux ? .13 : .2)) / 1.4 * (deux ? 1.1 : 1)), pas = Math.min(w * .98, k > 1 ? (W - w - 4) / (k - 1) : 0), h = w * 1.4;
  m.style.width = W + 'px'; m.style.height = (deux ? h * 1.62 : h) + 'px';
  poseMain(m, l.map((c, i) => { const r = Math.floor(i / k), q = i % k, nb = r ? l.length - k : Math.min(k, l.length), x0 = (W - (nb - 1) * pas - w) / 2; return { c, cl: `c ${cl(c)}`, no: nomCarte(c), st: `width:${w}px;left:${x0 + q * pas}px;top:${r * h * .62}px;z-index:${i + 1}`, de: faceFixe(c) }; }));
}
// Toucher pour choisir, glisser vers la table pour jouer. Un seul doigt à la fois, suivi sur toute la fenêtre.
let prise = null, finPrise = 0;
function lachePrise() { if (!prise) return; const s = prise; prise = null; if (!s.actif) return; finPrise = Date.now(); s.b.classList.remove('tire'); s.b.style.transform = ''; ciblesOte(); if (P && ecranActuel === 'table') { if (P.jeu === 'domino') vue.sel = []; dessineMain(); } }
addEventListener('pointermove', ev => {
  const g = prise; if (!g || ev.pointerId !== g.id) return; if (!aToi() || tiroir) return lachePrise(); const x = ev.clientX - g.x, y = ev.clientY - g.y; if (!g.actif && Math.hypot(x, y) < 9) return;
  if (!g.actif) { g.actif = true; g.b.classList.add('tire'); if (P.jeu === 'domino') { vue.sel = [g.c]; cibles(g.c); } } g.t = `translate(${x}px,${y}px) rotate(${Math.max(-10, Math.min(10, x / 14))}deg) scale(1.08)`; g.b.style.transform = g.t; g.pts.push([ev.timeStamp, ev.clientX, ev.clientY]); if (g.pts.length > 40) g.pts.shift();
});
addEventListener('pointerup', ev => {
  const s = prise; if (!s || ev.pointerId !== s.id) return; if (!s.actif) { prise = null; return; } const y = ev.clientY - s.y, q = s.pts.filter(p => p[0] > ev.timeStamp - 90), v = q.length > 1 ? Math.hypot(ev.clientX - q[0][1], ev.clientY - q[0][2]) / Math.max(1, ev.timeStamp - q[0][0]) : 0;
  if (y > -56 || !aToi() || tiroir) return lachePrise(); const r = s.b.getBoundingClientRect(); prise = null; finPrise = Date.now(); s.b.classList.remove('tire'); vue.lance = { c: s.c, r }; depose(s.c, Math.min(1, .3 + v * .45), ev.clientX, ev.clientY); if (vue) vue.lance = null; if (s.b.isConnected) s.b.style.transform = '';
});
addEventListener('pointercancel', ev => { if (prise && ev.pointerId === prise.id) lachePrise(); }); addEventListener('blur', lachePrise);
function brancheMain() {
  const m = $('#main'); prise = null;
  m.addEventListener('pointerdown', ev => { const b = ev.target.closest('[data-c]'); if (!b || !aToi() || P.e.phase !== 'jeu' || ev.button || prise?.actif) return; prise = { b, c: +b.dataset.c, x: ev.clientX, y: ev.clientY, id: ev.pointerId, pts: [[ev.timeStamp, ev.clientX, ev.clientY]] }; });
  m.addEventListener('click', ev => { const b = ev.target.closest('[data-c]'); if (!b || Date.now() - finPrise < 350) return; touche(+b.dataset.c); });
}
addEventListener('keydown', ev => { // au clavier : flèches pour parcourir la main, Entrée pour choisir puis jouer, C conseil, Espace accélère
  if (ecranActuel !== 'table' || !P || tiroir || ev.ctrlKey || ev.metaKey || ev.altKey) return; const k = ev.key, l = [...document.querySelectorAll('#main [data-c]')], i = l.indexOf(document.activeElement);
  if ((k === 'ArrowLeft' || k === 'ArrowRight') && l.length) { l[(i < 0 ? 0 : i + (k === 'ArrowRight' ? 1 : l.length - 1)) % l.length].focus({ preventScroll: true }); ev.preventDefault(); }
  else if (k === 'ArrowUp' && i >= 0) { ev.preventDefault(); touche(+l[i].dataset.c); } else if ((k === 'c' || k === 'C') && !P.sansConseil) souffle(); else if (k === ' ' && !document.activeElement?.closest('button')) { ev.preventDefault(); presse(); }
});
function touche(c) {
  if (!P || vue.pause || tiroir || $('.surge')) return; if (!aToi()) { // préparer son coup pendant que les autres jouent
    if (P.e.phase !== 'jeu' || vue.distr || P.e.tour === 0 && !vue.pli) return; SON.joue('prend'); vue.sel = P.jeu === 'chinois' ? vue.sel.includes(c) ? vue.sel.filter(x => x !== c) : [...vue.sel, c] : vue.sel[0] === c ? [] : [c]; return dessineMain(); }
  if (P.e.phase !== 'jeu') return; SON.joue('prend');
  if (P.jeu === 'chinois' && P.e.table && P.e.table.q.n < 5) { // le nombre de cartes est connu : un toucher choisit la combinaison, le deuxième la joue
    if (vue.sel.includes(c) && CHI.valide(P.e, vue.sel).ok) return joueSelection(.5);
    const l = J.coups(P.e).filter(m => m.l?.includes(c)).sort((a, b) => CHI.lit(a.l, P.e.o).f - CHI.lit(b.l, P.e.o).f); vue.sel = l.length ? l[0].l.slice() : [c]; vue.vise = null; dessineMain(); boutonsCourse(); if (S.r.direct && l.length === 1) joueSelection(.5); return;
  }
  if (P.jeu === 'chinois') { vue.sel = vue.sel.includes(c) ? vue.sel.filter(x => x !== c) : [...vue.sel, c]; vue.vise = null; dessineMain(); boutonsCourse(); return; }
  if (vue.sel[0] === c || S.r.direct) { if (P.jeu === 'domino') { const l = DOMcoups(c); if (l.length > 1 && !(vue.sel[0] === c && S.r.direct)) { vue.sel = [c]; dessineMain(); cibles(c); return; } } vue.sel = [c]; depose(c, .45); return; }
  vue.sel = [c]; dessineMain(); if (P.jeu === 'domino') cibles(c);
}
const DOMcoups = c => J.coups(P.e).filter(m => m.t === c);
function refuse(x) { SON.joue('alerte'); vibre([10, 40, 10]); agir(`<span class="dit">${x}</span>`); $('#agir').dataset.h = ''; }
function depose(c, v, x, y) {
  if (!aToi() || P.e.phase !== 'jeu') return;
  if (P.jeu === 'domino') {
    const l = DOMcoups(c); if (!l.length) { vue.sel = []; ciblesOte(); dessineMain(); return refuse(P.e.force >= 0 ? 'La première manche commence par ton plus fort double.' : 'Ce domino ne va sur aucun bout.'); }
    let m = l[0]; if (l.length > 1) { if (x === undefined) { cibles(c); return; } const d = l.map(k => { const r = $(`.but[data-c="${k.c}"]`)?.getBoundingClientRect(); return r ? Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y) : 1e9; }); m = l[d.indexOf(Math.min(...d))]; }
    return jeJoue(m, v);
  }
  if (P.jeu === 'belote') { const ok = J.coups(P.e).some(m => m.c === c); if (!ok) { vue.sel = []; dessineMain(); return refuse(raisonBelote(c)); } return jeJoue({ c }, v); }
  if (!vue.sel.includes(c)) vue.sel = [c]; joueSelection(v);
}
function raisonBelote(c) { const e = P.e, d = e.pli[0].c >> 3, m = e.mains[0]; if (m.some(x => x >> 3 === d)) return c >> 3 === d ? 'À l\'atout, il faut monter.' : `Il faut fournir à ${NOMSC[d].toLowerCase()}.`; return c >> 3 === e.atout ? 'Tu peux couper plus haut, c\'est obligatoire.' : 'Tu n\'as plus la couleur : il faut couper.'; }

/* ----- Déroulé ----- */
function coup(m, v = .4) {
  clearTimeout(vue.tour); vue.suite = null; stoppeChrono(); ciblesOte(); const e = P.e, j = e.tour, depuis = j === 0 ? rectMain(m) : null; if (j === 0) { vue.sel = []; vue.vise = null; P.reste = 0; } P.coups++;
  if (j === 0 && e.phase !== 'range' && !vue.office) { const f = copie(P.f); P.avant = { e: copie(e), f, coups: P.coups - 1 }; }
  if (j === 0 && !S.r.auto && !S.vuOffice && e.phase === 'jeu' && J.coups(e).length === 1) P.f.seuls = (P.f.seuls || 0) + 1;
  const mains = /^prise|encheres/.test(e.phase) ? e.mains.map(x => x.slice()) : null, ev = J.joue(e, m); let att = 260; vue.der = { j, depuis, m, v };
  if (j === 0 && P.jeu === 'domino' && v > .6 && m.t !== undefined) { P.f.claques++; S.st.claques = (S.st.claques || 0) + 1; if (S.st.claques >= 50) grave('claque'); }
  for (const x of ev) {
    if (x.t === 'carte') { if (v > .7) plus(() => { SON.joue('claque', 0, cote(j)); secoue(v * FORCE()); }, calme() ? 0 : 150 * RG()); else SON.joue('carte', 0, cote(j)); }
    if (x.t === 'pose') { const w = Math.min(1, v * FORCE()); vue.choc = w; plus(() => { SON.joue('pose', w, cote(j)); secoue(w); }, calme() ? 0 : 190 * RG()); if (w > .7) { if (!(Math.random() < .7 && chante(j)) && j) parle(j, 'claque', .6); } else if (j) parle(j, 'bon', .1); if (!j && w > .7) { humeur(0, 'content'); rage(.35, 1200); } }
    if (x.t === 'boude') { SON.joue('boude', 0, cote(j)); dit(j, 'Boudé !', true); vibre([20, 60, 20]); if (j) { humeur(j, 'triste'); plus(() => annonceBoude(j), 900 * Math.max(.5, RY())); } else { humeur(0, 'triste'); const q = placeGens()[Math.random() * (e.n - 1) | 0]; plus(() => parle(q, 'boudeToi', .5), 500); } att = 500; }
    if (x.t === 'pioche') { SON.joue('tuile', 0, cote(j)); dit(j, 'Je pioche'); }
    if (x.t === 'dit') { SON.joue(x.fort ? 'fort' : 'clic'); const s = x.atout === undefined ? '' : ' ' + (x.atout < 4 ? enseigne(x.atout) : x.atout === 4 ? 'sans-atout' : 'tout-atout'); if (j) dit(j, x.x + s, x.fort); else if (x.fort) tampon(x.x); att = 620; }
    if (x.t === 'annonce') { const t = x.l.map(a => a.nom).join(' et '); plus(() => { dit(j, t, true, 2200); }, 500); if (x.l.some(a => a.t === 'carre') && j === 0) grave('carre'); att = 900; }
    if (x.t === 'redonne') { toast('Personne ne prend, on redistribue.'); P.avant = null; }
    if (x.t === 'cartes') { const w = Math.min(1, Math.max(x.l.length > 3 ? .7 : .3, v > .7 ? v : 0) * FORCE()); SON.joue(w > .6 ? 'claque' : 'carte', 0, cote(j)); secoue(w); if (x.l.length === 5) dit(j, CHI.NOMS[x.q.k], j !== 0, 1500); else if (j) parle(j, 'bon', .08); if (j === 0) { if (x.l.length === 5) { humeur(0, 'content'); rage(.5, 900); } if (['f', 'q', 'x'].includes(x.q.k)) P.f.gros++; if (x.q.k === 'x') grave('quinte'); if (e.phase !== 'jeu' && x.l.includes(51)) grave('pique2'); } att = 420; }
    if (x.t === 'passe') { SON.joue('clic'); att = 90; if (j) { if (Math.random() < .3) parle(j, 'passe'); else if (!$(`.jr[data-j="${j}"] .parole`)) dit(j, 'Passe', false, 900); } }
    if (x.t === 'libre') { vue.ancien = null; att = 700; }
    if (x.t === 'dernier') { const q = j; plus(() => { if (q) { dit(q, P.jeu === 'domino' ? 'Plus qu\'un !' : 'Dernière carte !', true); humeur(q, 'content'); plus(() => parle(q, 'dernier', .4), 1200 * Math.max(.5, RY())); } else { humeur(0, 'content'); rage(.4, 100); } }, 350); att = 700; }
    if (x.t === 'pli') { vue.pli = x.l; vue.pliG = x.j; vue.pliV = x.v; const ami = x.j % 2 === 0; if (x.v >= 25 && x.j) plus(() => parle(x.j, ami ? 'ami' : 'bon', .5), 400); if (x.v >= 18) humeur(0, ami ? 'content' : 'triste'); if (ami && x.v >= 18) rage(.5); }
    if (x.t === 'range') SON.joue('carte');
  }
  if (e.preneur === 0 && P.jeu === 'belote' && ev.some(x => x.t === 'atout')) SON.joue('fort');
  const re = ev.some(x => x.t === 'redonne'), suite2 = mains && !e.o.contree && ev.some(x => x.t === 'atout');
  if (re || suite2) { const av = re ? null : mains; if (suite2) av[j].push(e.retourne); prepare(av); gardePartie(); dessine(); vue.der = null; return void plus(() => distribue(av, () => tour(avance, 350 * RY() + 60)), 650 * RY() + 150); }
  gardePartie(); dessine(); vue.der = null;
  if (vue.pli) { plus(() => envole('+' + vue.pliV, vue.pliG % 2), 260 * RG()); if (S.r.pli === 3) { vue.suite = ramasse; clearTimeout(vue.tour); agir('<button class="btn petit" id="ramasse">Ramasser le pli</button>'); $('#ramasse').onclick = presse; return; } /* un pli vide se ramasse vite, un gros pli se regarde */ return tour(ramasse, RP() * (vue.pliV < 5 ? .6 : vue.pliV < 15 ? .8 : 1) + 260 * RG()); }
  tour(avance, att * RY());
}
function rectMain(m) { const l = m.l || [m.c ?? m.t]; return l.map(c => vue.lance && vue.lance.c === c ? vue.lance.r : $(`#main [data-c="${c}"]`)?.getBoundingClientRect()); }
function ramasse() { if (!vue.pli) return; agir(''); SON.joue('pli'); const g = $(`.jr[data-j="${vue.pliG}"]`)?.getBoundingClientRect() || $('#moi svg').getBoundingClientRect(); document.querySelectorAll('#tapis .c').forEach(c => { const r = c.getBoundingClientRect(); if (!calme()) c.animate([{}, { transform: `translate(${g.x + g.width / 2 - r.x - r.width / 2}px,${g.y + 40 - r.y}px) scale(.3)`, opacity: .2 }], { duration: 260 * RG(), fill: 'forwards' }); }); tour(() => { vue.pli = null; dessine(); avance(); }, calme() ? 60 : 270 * RG()); }
function avance() {
  if (ecranActuel !== 'table' || !P || vue.pause) return; const e = P.e;
  if (e.phase === 'finDonne' || e.phase === 'fin') return finDonne();
  if (tireSurge()) return;
  if (e.tour === 0) return tonTour();
  const n = P.forces[e.tour], j = e.tour; dessineGens(); if (e.phase !== 'range') agir('');
  const t = pense(e, j, n), t0 = performance.now();
  plus(() => { const m = J.ia(e, n, caractere(j)); tour(() => { if (!vue.pause) coup(m, elan(e, j, m)); }, Math.max(0, t * (m.passe && P.jeu === 'chinois' ? .5 : 1) - (performance.now() - t0))); }, Math.min(280, t / 2)); // le temps de calcul est compris dans l'attente, et une passe se dit vite
}
function elan(e, j, m) { // avec quelle force la carte ou le domino tombe : on claque quand il y a de quoi
  const g = P.gens[j], h = Math.random(), a = e.atout; let fort = false;
  if (P.jeu === 'domino') fort = m.t !== undefined && (e.mains[j].length === 1 || DOM.TUILES[m.t][0] === DOM.TUILES[m.t][1] && h < .6);
  else if (P.jeu === 'belote') fort = m.c !== undefined && e.phase === 'jeu' && BEL.estA(m.c, a) && (e.pli.length > 0 && !BEL.estA(e.pli[0].c, a) || ['V', '9'].includes(BEL.R[m.c & 7]) && h < .7);
  else fort = m.l?.length === e.mains[j].length || m.l?.some(c => c >= 48) && h < .6;
  return fort ? .8 + h * .2 : g === 'wesley' ? .55 + h * .35 : g === 'edmond' ? .4 + h * .3 : .2 + h * .4;
}
function pense(e, j, n) { // une évidence se joue vite, un vrai choix prend du temps, et chacun a son allure
  if (e.phase === 'range') return 120; const l = J.coups(e).length, seul = l === 1, dit = /^prise|encheres/.test(e.phase), base = seul ? 300 : dit ? 620 + Math.random() * 500 : 380 + Math.min(l, P.jeu === 'chinois' ? 14 : 8) * (P.jeu === 'chinois' ? 32 : 62) + (e.pli?.length === 0 || !e.table && P.jeu === 'chinois' ? 180 : 0);
  return (base * (.7 + Math.random() * .65) + (seul ? 0 : n * 45) + (!seul && Math.random() < .07 ? 750 : 0)) * (caractere(j).pose || 1) * (P.jeu === 'belote' && !dit ? .6 + .05 * e.mains[j].length : 1) * RY(); // à la belote, les derniers plis s'enchaînent
}
function tonTour() {
  const e = P.e; if (vue.sel?.length && e.phase === 'jeu') { const c = vue.sel; if (P.jeu !== 'chinois') { if (!J.coups(e).some(m => (m.t ?? m.c) === c[0])) vue.sel = []; } else if (e.table && !CHI.valide(e, c).ok) { const l = J.coups(e).filter(m => m.l && c.every(x => m.l.includes(x))).sort((a, b) => CHI.lit(a.l, e.o).f - CHI.lit(b.l, e.o).f); vue.sel = !l.length ? [] : e.table.q.n < 5 ? l[0].l.slice() : c; } } // un coup préparé en avance se garde tant qu'il peut aboutir
  const l1 = S.r.auto && e.phase === 'jeu' ? J.coups(e) : [];
  if (l1.length === 1) { // pas de choix : le coup part tout seul, si le joueur l'a demandé
    const m = l1[0]; vue.sel = []; if (e.force >= 0) vue.vise = [e.force]; dessine(); agir(`<span class="dit">${m.passe ? (P.jeu === 'domino' ? 'Rien ne passe' : 'Rien au-dessus') : m.pioche ? 'Rien ne passe, tu pioches' : P.jeu === 'domino' ? 'Ton seul domino possible' : m.l?.length > 1 ? 'Ton seul coup possible' : 'Ta seule carte possible'}</span>`);
    const va = () => tour(() => { if (tiroir || prise || $('.surge')) return va(); vue.office = 1; jeJoue(m); vue.office = 0; }, 700 * RY()); return va(); // une feuille ouverte ou le surveillant le font patienter
  }
  dessine(); vibre(12);
  if (P.jeu === 'domino') { const l = J.coups(e); if (l[0].passe) { agir('<button class="btn rouge" id="boude">Boudé</button>'); $('#boude').onclick = () => jeJoue({ passe: 1 }); } else if (l[0].pioche) { agir('<button class="btn" id="pioche">Piocher</button>'); $('#pioche').onclick = () => jeJoue({ pioche: 1 }); } else agir(aToiHTML(e.force >= 0 ? 'Tu ouvres avec ton plus fort domino' : !e.pose ? 'Tu ouvres, choisis un domino' : 'À toi')); if (e.force >= 0) { vue.vise = [e.force]; dessineMain(); } else if (vue.sel.length) cibles(vue.sel[0]); }
  if (P.jeu === 'belote' && e.phase === 'jeu') agir(aToiHTML(e.pli.length ? 'À toi' : 'À toi d\'entamer'));
  if (P.jeu === 'chinois' && e.phase === 'jeu') boutonsCourse();
  if (P.chrono && e.phase !== 'range') lanceChrono(P.reste || P.chrono);
  vue.att = plus(() => { if (e.tour === 0 && !vue.pause) parle(placeGens()[Math.random() * (e.n - 1) | 0], 'attente', .7); }, 16000);
}
function lanceChrono(s) { vue.finChr = Date.now() + s * 1000; $('#temps').innerHTML = `<div class="chrono"><i style="animation-duration:${P.chrono}s!important;animation-delay:-${P.chrono - s}s!important"></i></div>`; vue.chr = plus(() => { if (P.e.tour !== 0 || vue.pause) return; toast('Trop tard, la table joue pour toi.'); const l = J.coups(P.e), m = l.find(x => x.passe) || (P.jeu === 'chinois' ? l[0] : J.ia(P.e, 1)); fermeFeuille(); lachePrise(); jeJoue(m); }, s * 1000); }
function stoppeChrono() { for (const k of ['chr', 'att']) { clearTimeout(vue[k]); vue[k] = 0; } vue.finChr = 0; const t = $('#temps'); if (t) t.innerHTML = ''; }

/* ----- Le surveillant ----- */
function tireSurge() {
  const n = S.r.surge === 'absent' ? 0 : P.surge || 0, e = P.e; if (!n || e.phase !== 'jeu' || P.coups - P.dernierSurge < 14 || Math.random() > [0, .012, .03, .055][n]) return false;
  P.dernierSurge = P.coups; stoppe(); stoppeChrono(); SON.joue('cles'); vibre([30, 50, 30, 50, 30]); const s = S.r.reflexe === 'long' ? 7 : [0, 4, 3.4, 2.8][n], d = document.createElement('div'); d.className = 'surge';
  d.innerHTML = `<div class="h">${portrait(GENS.blaise.av, 'fache')}<div class="plaque">M. Blaise<small>le surveillant</small></div></div><h2>${kr() ? sortPalo('surge')[0] + '<br>' : ''}Le surveillant arrive !</h2><div class="temps"><i style="animation-duration:${s}s!important"></i></div><button class="btn rouge" id="planque">${bi('sere', 'Planque le jeu')}</button>`; $('#jeu').append(d); $('#planque').focus({ preventScroll: true });
  const fin = ok => { clearTimeout(t); d.remove(); if (!P) return; if (ok) { P.f.echappe++; S.st.echappe = (S.st.echappe || 0) + 1; if (S.st.echappe >= 10) grave('surge10'); } else { P.f.pris++; S.st.pris = (S.st.pris || 0) + 1; if (S.st.pris >= 3) grave('colle'); }
    const c = document.createElement('div'); c.className = 'cahiers'; c.innerHTML = ok ? cahiers() : ''; $('#jeu').append(c); SON.joue(ok ? 'claque' : 'perd'); const l = ok ? SURGE_OK : SURGE_NON; toast((ok ? '' : 'Pris ! 2 points de moins. ') + loc(l[Math.random() * l.length | 0])); gardePartie(); plus(() => { c.remove(); avance(); }, 1900); };
  const t = plus(() => fin(false), s * 1000); $('#planque').onclick = () => fin(true); return true;
}
const cahiers = () => `<svg viewBox="0 0 560 420"><g transform="rotate(-5 200 210)"><rect x="40" y="50" width="250" height="320" rx="10" fill="#1f4fa0"/><rect x="40" y="50" width="34" height="320" fill="#16336b"/><rect x="100" y="90" width="160" height="66" rx="5" fill="#fff"/><text x="180" y="120" text-anchor="middle" font-size="22" font-family="Playwrite FR Moderne" fill="#23308a">Maths</text><path d="M116 140h128" stroke="#9db4dd" stroke-width="3"/></g><g transform="rotate(6 400 220)"><rect x="270" y="60" width="250" height="310" rx="10" fill="#d23a30"/><rect x="270" y="60" width="34" height="310" fill="#8f1f1a"/><rect x="330" y="100" width="160" height="66" rx="5" fill="#fff"/><text x="410" y="131" text-anchor="middle" font-size="22" font-family="Playwrite FR Moderne" fill="#23308a">Histoire</text><path d="M346 150h128" stroke="#9db4dd" stroke-width="3"/></g><g transform="rotate(-24 300 330)"><rect x="190" y="322" width="210" height="15" rx="5" fill="#ffb321"/><path d="M400 322l26 7.500-26 7.500Z" fill="#f2d3a8"/></g></svg>`;

/* ----- Conseil ----- */
function souffle() {
  if (!aToi() || P.sansConseil) return; const e = P.e, c = J.conseil(e); P.f.conseils++; let x = '';
  if (P.jeu === 'chinois' && e.phase === 'range') { vue.rang = c.m.r.map(r => r.slice()); vue.prise = null; vueTreize(); return refuseDoux(c.x); }
  if (c.m.t !== undefined || c.m.c !== undefined && c.m.v === undefined) { vue.vise = [c.m.t ?? c.m.c]; vue.sel = []; dessineMain(); if (P.jeu === 'domino') { vue.sel = [c.m.t]; ciblesOte(); cibles(c.m.t, c.m.c); } }
  if (c.m.l) { vue.sel = c.m.l.slice(); dessineMain(); boutonsCourse(); }
  if (c.m.passe) x = 'Passe. '; if (c.m.prend !== undefined) x = `Prends à ${NOMSC[c.m.prend].toLowerCase()}. `; if (c.m.v) x = `Annonce ${c.m.v === 250 ? 'capot' : c.m.v} ${['à carreau', 'à trèfle', 'à cœur', 'à pique', 'sans-atout', 'tout-atout'][c.m.c]}. `; if (c.m.coinche) x = 'Coinche. ';
  refuseDoux(x + c.x);
}
const refuseDoux = x => toast(x, 3200);

/* ----- Belote ----- */
const POSB = { 0: [0, 1], 1: [1, 0], 2: [0, -1], 3: [-1, 0] };
function vueBelote() {
  const e = P.e, t = $('#tapis'), W = t.clientWidth, H = t.clientHeight, anti = S.r.sens !== 'horaire';
  const bas = H < 200, w = bas ? Math.min(76, (H - 6) / 1.5, W / 4.4) : Math.min(96, W * .2, (H - 44) / 3.1), pli = vue.pli || e.pli, d = vue.der;
  let h = pli.map(({ j, c }, i) => { let [x, y] = POSB[j]; if (!anti) x = -x; const [gx, gy, r] = bas ? [(x ? x * 1.5 : -y * .5) * w * 1.08, 0, 0] : [x * w * 1.12, y * w * .78, x * 7 + (i % 2 ? 2 : -2)]; return `<div class="c" data-p="${c}" style="width:${w}px;left:${W / 2 - w / 2 + gx}px;top:${bas && W < 420 ? H - w * 1.4 - 2 : (bas ? H / 2 : (H - 38) / 2) - w * .72 + gy}px;transform:rotate(${r}deg);z-index:${i + 1}">${face(c)}</div>`; }).join('');
  if (pli.length) { const m = BEL.maitre(pli, e.atout), g = pli[m], v = vue.pli ? vue.pliV : somme(pli.map(x => BEL.pts(x.c, e.atout))), nm = g.j ? qui(g.j).nom : 'toi'; h = h.replace(`class="c" data-p="${g.c}"`, `class="c maitre" data-p="${g.c}"`) + `<div class="info pli ${g.j % 2 ? 'eux' : 'nous'}"><b>${v}</b> point${v > 1 ? 's' : ''} ${vue.pli ? `pour ${nm}` : `au pli, ${nm} ${g.j ? 'tient' : 'tiens'}`.replace('toi tiens', 'tu tiens')}</div>`; }
  if (e.atout >= 0) h += `<div class="info contrat ${e.preneur % 2 ? 'eux' : 'nous'}" style="right:0;top:6px">${e.atout < 4 ? enseigne(e.atout) : ''}<span><b>${valeurC(e) || 'Atout'}</b>${e.atout < 4 ? '' : ' ' + NOMA[e.atout]}<br>par ${e.preneur ? court(e.preneur) : 'toi'}${coincheC(e) && !(innerHeight < 620 && W < 420) ? `<br><small>${coincheC(e)}</small>` : ''}${S.r.memoire && e.atout < 4 ? `<br><small>${8 - e.vus.filter(c => c >> 3 === e.atout).length - e.mains[0].filter(c => c >> 3 === e.atout).length} dehors</small>` : ''}</span></div><button class="info" id="derpli" style="left:0;top:6px;min-height:44px" ${e.dernier ? '' : 'hidden'}>Dernier pli</button>`;
  if (!vue.distr && (e.phase === 'prise1' || e.phase === 'prise2')) h += `<div class="c" style="width:${w * 1.25}px;left:${W / 2 - w * .62}px;top:${Math.max(4, H / 2 - w * .95)}px">${face(e.retourne)}</div>${bas ? '' : `<div class="info" style="left:50%;transform:translateX(-50%);bottom:0;white-space:nowrap"><span class="ctr2"><b>${sortPremier(e)}</b><br><small>${e.phase === 'prise1' ? 'Premier tour' : 'Deuxième tour'}</small></span></div>`}`;
  if (e.phase === 'encheres' && !vue.distr) h += `<div style="position:absolute;inset:0;display:grid;place-items:center"><div class="panneau"><b>${e.contrat ? `Contrat : ${contratHTML(e)}` : 'Qui annonce ?'}</b>${coincheC(e) ? `<span>${coincheC(e)}</span>` : ''}<span>${sortPremier(e)}</span></div></div>`;
  t.innerHTML = h; if ($('#derpli')) $('#derpli').onclick = () => { if (!e.dernier || vue.pli) return; const g = e.dernier[BEL.maitre(e.dernier, e.atout)]; feuille(`<h2>Dernier pli</h2><p>${g.j ? `Remporté par ${qui(g.j).nom}` : 'Tu l\'as remporté'}, ${somme(e.dernier.map(x => BEL.pts(x.c, e.atout)))} points.</p><div class="seg" style="gap:10px">${e.dernier.map(x => `<div style="width:66px;text-align:center"><div class="cc">${face(x.c)}</div><small>${x.j ? qui(x.j).nom : 'Toi'}</small></div>`).join('')}</div><div class="actions"><button class="btn" data-ferme>Fermer</button></div>`); };
  if (d && d.m.c !== undefined && e.phase !== 'encheres') { const c = t.querySelector(`[data-p="${d.m.c}"]`); if (c) vole(c, d.depuis?.[0] || $(`.jr[data-j="${d.j}"]`)?.getBoundingClientRect(), d.v); }
  if (e.tour === 0 && !vue.pli) encheres(); else if (e.phase !== 'jeu') agir('');
}
function vole(c, de, v = .4, rot = 0) { if (!de || calme()) return; const r = c.getBoundingClientRect(), b = getComputedStyle(c).transform, T = b === 'none' ? '' : b; c.animate([{ transform: `translate(${de.x + de.width / 2 - r.x - r.width / 2}px,${de.y + de.height / 2 - r.y - r.height / 2}px) ${T} scale(${v > .6 ? 1.5 : 1.1})` }, { transform: T || 'none' }], { duration: 240 * RG(), easing: 'cubic-bezier(.3,.1,.4,1)' }); }
function encheres() {
  const e = P.e, l = J.coups(e);
  if (e.phase === 'prise1') { agir(`<button class="btn" id="prend">Je prends ${enseigne(e.retourne >> 3)}</button><button class="btn blanc" id="passe">Passe</button>`); $('#prend').onclick = () => jeJoue(l[1]); $('#passe').onclick = () => jeJoue(l[0]); }
  if (e.phase === 'prise2') { agir(l.slice(1).map((m, i) => `<button class="btn" data-i="${i + 1}" aria-label="Prendre à ${NOMSC[m.prend]}">${enseigne(m.prend)}</button>`).join('') + '<button class="btn blanc" data-i="0">Passe</button>'); document.querySelectorAll('#agir [data-i]').forEach(b => b.onclick = () => jeJoue(l[+b.dataset.i])); }
  if (e.phase === 'encheres') {
    const vs = [...new Set(l.filter(m => m.v).map(m => m.v))], a = vue.anc ||= { c: 0 }; if (!vs.includes(a.v)) a.v = vs[0];
    const f = () => { agir(`<div class="panneau">${vs.length ? `<div class="seg">${(e.o.sansTout ? [3, 2, 1, 0, 4, 5] : [3, 2, 1, 0]).map(c => `<button data-c="${c}" aria-pressed="${a.c === c}" aria-label="${c < 4 ? NOMSC[c] : ''}">${c < 4 ? enseigne(c) : c === 4 ? 'Sans' : 'Tout'}</button>`).join('')}</div><div class="seg"><button data-d="-1" aria-label="Moins" ${a.v === vs[0] ? 'disabled' : ''}>-</button><button class="v" id="annonce" style="background:var(--mangue);min-width:150px">Annoncer ${a.v === 250 ? 'capot' : a.v}</button><button data-d="1" aria-label="Plus" ${a.v === vs[vs.length - 1] ? 'disabled' : ''}>+</button></div>` : ''}<div class="seg"><button id="passe">Passe</button>${l.some(m => m.coinche) ? '<button id="coinche" style="background:var(--ibis);color:#fff">Coinche</button>' : ''}${l.some(m => m.surcoinche) ? '<button id="sur" style="background:var(--ibis);color:#fff">Surcoinche</button>' : ''}</div></div>`);
      document.querySelectorAll('#agir [data-c]').forEach(b => b.onclick = () => { a.c = +b.dataset.c; SON.joue('clic'); f(); }); document.querySelectorAll('#agir [data-d]').forEach(b => b.onclick = () => { a.v = vs[vs.indexOf(a.v) + +b.dataset.d]; SON.joue('clic'); f(); });
      if ($('#annonce')) $('#annonce').onclick = () => jeJoue({ v: a.v, c: a.c }); $('#passe').onclick = () => jeJoue({ passe: 1 }); if ($('#coinche')) $('#coinche').onclick = () => jeJoue({ coinche: 1 }); if ($('#sur')) $('#sur').onclick = () => jeJoue({ surcoinche: 1 }); };
    f();
  }
}

/* ----- Domino : la chaîne serpente sur la table ----- */
function serpente(e, demi, essai) { // positions en largeurs de domino
  const l = [], dd = t => DOM.dbl(t); if (!e.pose) return essai ? [{ t: essai.t, x: 0, y: 0, a: dd(essai.t) ? 0 : -90, i: 0, o: 0, fant: essai.c }] : [];
  l.push({ t: e.pose.t, i: e.pose.i, o: e.pose.o, x: 0, y: 0, a: dd(e.pose.t) ? 0 : -90 });
  for (const s of [1, -1]) {
    let x = s * (dd(e.pose.t) ? .5 : 1), y = 0, dir = s, pd = dd(e.pose.t); const br = (s > 0 ? e.droite : e.gauche).slice(); if (essai && (essai.c === 'd') === s > 0) br.push({ t: essai.t, i: 0, o: 0, fant: essai.c });
    for (const q of br) {
      const d = dd(q.t);
      if (!d && dir * x + 2 > demi) { const cx = x - dir * .5, y0 = y + s * (pd ? 1 : .5); l.push({ ...q, x: cx, y: y0 + s, a: s > 0 ? 0 : 180 }); y = y0 + s * 1.5; dir = -dir; x = cx + dir * .5; pd = false; continue; }
      const n = d ? 1 : 2; l.push({ ...q, x: x + dir * n / 2, y, a: d ? 0 : dir > 0 ? -90 : 90 }); x += dir * n; pd = d;
    }
  }
  return l;
}
function mesure(l, W, H) { let a = 9, b = -9, c = 9, d = -9; for (const q of l) { const h = q.a % 180 ? 1 : .5, v = q.a % 180 ? .5 : 1; a = Math.min(a, q.x - h); b = Math.max(b, q.x + h); c = Math.min(c, q.y - v); d = Math.max(d, q.y + v); } const u = Math.min(W / (b - a + .3), H / (d - c + .3), W > 700 ? 54 : 42); return { u, ox: W / 2 - (a + b) / 2 * u, oy: H / 2 - (c + d) / 2 * u }; }
const demiL = (W, H) => W / H > 4 ? 13.5 : W / H > 1.8 ? 9.5 : W / H > 1.15 ? 7.5 : 5.6;
const hautDom = t => t.clientHeight - (t.clientHeight < 170 ? 6 : 44); // la place de l'étiquette des bouts
function vueDomino() {
  const e = P.e, t = $('#tapis'), W = t.clientWidth, H = hautDom(t); let z = t.querySelector('.chaine'); if (!z) { t.innerHTML = '<div class="chaine"></div>'; z = t.firstChild; }
  const l = serpente(e, demiL(W, H)), { u, ox, oy } = mesure(l, W, H), cles = new Set(l.map(q => q.t)); vue.mes = { W, H };
  z.querySelectorAll('.d').forEach(d => { if (!cles.has(+d.dataset.t)) d.remove(); else d.classList.remove('neuf'); });
  l.forEach(q => {
    let d = z.querySelector(`[data-t="${q.t}"]`), neuf = !d; if (neuf) { d = document.createElement('div'); d.className = 'd'; d.dataset.t = q.t; d.innerHTML = dominoSVG(q.i, q.o, S.r.bois); z.append(d); }
    const T = `translate(${ox + q.x * u - u / 2}px,${oy + q.y * u - u}px) rotate(${q.a}deg)`; d.style.width = u + 'px'; d.style.left = d.style.top = 0;
    if (neuf) { d.style.transition = 'none'; d.style.transform = T; const v = vue.der, r = v && v.m.t === q.t ? v.depuis?.[0] || $(`.jr[data-j="${v.j}"]`)?.getBoundingClientRect() : null; if (r) { d.classList.add('neuf'); const b = t.getBoundingClientRect(), x = r.x + r.width / 2 - b.x - u / 2, y = r.y + r.height / 2 - b.y - u; if (!calme()) d.animate([{ transform: `translate(${x}px,${y}px) rotate(0deg) scale(1.2)` }, { transform: `translate(${(x + ox + q.x * u) / 2}px,${(y + oy + q.y * u - u) / 2 - 20}px) rotate(${q.a * .6}deg) scale(${1.4 + v.v * .7})`, offset: .6 }, { transform: T }], { duration: 230 * RG(), easing: 'ease-in' }); if (v.v > .6 && !calme()) plus(() => { const c = document.createElement('div'); c.className = 'choc'; c.style.cssText = `width:${u * 2}px;height:${u * 2}px;left:${ox + q.x * u - u}px;top:${oy + q.y * u - u}px`; t.append(c); setTimeout(() => c.remove(), 420); }, 210 * RG()); } void d.offsetWidth; d.style.transition = ''; } else d.style.transform = T;
  });
  let bt = t.querySelector('.bouts'); if (!bt) { bt = document.createElement('div'); bt.className = 'info bouts'; t.append(bt); } bt.hidden = !e.pose || H < 170; if (e.pose) { const D = n => { const v = e.vus.filter(q => DOM.TUILES[q].includes(n)).length; return `<b>${n}</b>${S.r.memoire ? `<small>${v}/7 posés</small>` : ''}`; }; bt.innerHTML = `<span>Bouts</span>${D(e.bouts[0])}<span>et</span>${D(e.bouts[1])}`; }
  if (e.phase === 'jeu' && !e.pose && e.tour !== 0 && !vue.distr) agir(`<span class="dit">${qui(e.tour).nom} ouvre</span>`);
}
function ciblesOte() { document.querySelectorAll('.but').forEach(b => b.remove()); }
function cibles(c, seul) {
  ciblesOte(); const e = P.e, t = $('#tapis'), W = t.clientWidth, H = hautDom(t), l = DOMcoups(c).filter(m => !seul || m.c === seul); if (!l.length) return; const m0 = mesure(serpente(e, demiL(W, H)), W, H);
  for (const m of l) { const q = serpente(e, demiL(W, H), m).find(x => x.fant), { u, ox, oy } = e.pose ? m0 : { u: 42, ox: W / 2, oy: H / 2 }, h = q.a % 180 ? 1 : .5, v = q.a % 180 ? .5 : 1, b = document.createElement('button'); b.className = 'but'; b.dataset.c = m.c; b.setAttribute('aria-label', 'Poser ici'); const x = Math.max(0, Math.min(W - h * 2 * u, ox + (q.x - h) * u)), y = Math.max(0, Math.min(H - v * 2 * u, oy + (q.y - v) * u)); b.style.cssText = `left:${x}px;top:${y}px;width:${h * 2 * u}px;height:${v * 2 * u}px`; b.onclick = () => jeJoue(m, .5); t.append(b); }
}

/* ----- Poker chinois, la course ----- */
const RP1 = { V: 'valets', D: 'dames', R: 'rois', A: 'as' }, nomCombi = (l, q) => { const r = c => CHI.R[c >> 2], pl = x => RP1[x] || x, dp = x => x === 'A' ? 'd\'as' : 'de ' + pl(x), h = l.slice().sort((a, b) => a - b), m = r(h[h.length - 1]), c3 = r(h[2]); return q.k === 1 ? `${{ V: 'valet', D: 'dame', R: 'roi', A: 'as' }[m] || m} de ${NOMSC[h[0] & 3].toLowerCase()}` : q.k === 2 ? `paire ${dp(m)}` : q.k === 3 ? `brelan ${dp(m)}` : q.k === 's' ? `suite jusqu'${{ V: 'au valet', D: 'à la dame', R: 'au roi', A: 'à l\'as' }[m] || 'au ' + m}` : q.k === 'c' ? `couleur à ${NOMSC[h[0] & 3].toLowerCase()}` : q.k === 'f' ? `full aux ${pl(c3)}` : q.k === 'q' ? `carré ${dp(c3)}` : 'quinte flush'; };
function motCourse() { // ce qu'il faut battre, ou ce que vaut la sélection
  const e = P.e, v = vue.sel?.length && aToi() ? CHI.valide(e, vue.sel) : null; if (v?.ok) return `<b class="ok">${nomCombi(vue.sel, v.q)}</b>`; if (v && vue.sel.length >= (e.table?.q.n || 2)) return `<b class="ko">${v.x}</b>`;
  if (aToi() && CHI.alerte(e)) return '<b class="ko">Ton voisin n\'a plus qu\'une carte : pas de petite carte seule.</b>';
  if (aToi() && e.table && J.coups(e)[0].passe) return `<span>Trop fort pour toi :</span><b>${nomCombi(e.table.l, e.table.q)}</b>`;
  const d = S.r.memoire ? `<small>${4 - e.vus.filter(c => c >= 48).length - e.mains[0].filter(c => c >= 48).length} deux dehors</small>` : ''; return (e.table ? `<span>${aToi() ? 'À battre' : 'Sur la table'}</span><b>${nomCombi(e.table.l, e.table.q)}</b><span>de ${e.table.j ? qui(e.table.j).nom : 'toi'}</span>` : e.oblige >= 0 ? `<span>${e.tour ? qui(e.tour).nom + ' ouvre' : 'Tu ouvres'} avec le</span><b>${CHI.nomC(e.oblige)}</b>` : `<span>${e.tour ? `${qui(e.tour).nom} a la main` : 'Tu as la main, joue ce que tu veux'}</span>`) + d;
}
function vueCourse() {
  const e = P.e, t = $('#tapis'), W = t.clientWidth, H = t.clientHeight, jeux = (e.phase === 'jeu' ? e.pli : [{ j: e.table.j, l: e.table.l }]).filter(x => x.l).slice(-3), d = vue.der;
  const w = Math.min(104, W * .235, H < 150 ? H / 1.45 : H / 2.3); let h = jeux.map((x, i) => { const der = i === jeux.length - 1, n = x.l.length, k = der ? 1 : .72, pas = Math.min(w * k * .72, (W - w * k) / Math.max(1, n - 1)), x0 = W / 2 - (pas * (n - 1) + w * k) / 2, y = der ? H / 2 - w * .52 : 4 + i * 6; return x.l.map((c, q) => `<div class="c" ${der ? `data-p="${c}"` : ''} style="width:${w * k}px;left:${x0 + q * pas + (der ? 0 : (i % 2 ? 1 : -1) * W * .09)}px;top:${y}px;z-index:${i * 10 + q};transform:rotate(${der ? (q - (n - 1) / 2) * 2 : i % 2 ? 6 : -6}deg);${der ? '' : 'opacity:.75'}">${face(c)}</div>`).join(''); }).join('');
  if (e.phase === 'jeu' && !vue.distr) h += `<div class="info" style="${H < 150 ? 'left:0' : 'left:50%;transform:translateX(-50%)'};bottom:0" id="mot">${motCourse()}</div>`;
  t.innerHTML = h; if (d && d.m.l) d.m.l.forEach((c, i) => { const x = t.querySelector(`[data-p="${c}"]`); if (x) vole(x, d.depuis?.[i] || $(`.jr[data-j="${d.j}"]`)?.getBoundingClientRect(), .5); });
  if (!aToi()) agir('');
}
function boutonsCourse() {
  if (!aToi()) return; const e = P.e, v = vue.sel.length ? CHI.valide(e, vue.sel) : null, plein = v && !v.ok && J.coups(e).filter(m => m.l && vue.sel.every(c => m.l.includes(c))).sort((a, b) => a.l.length - b.l.length || CHI.lit(a.l, e.o).f - CHI.lit(b.l, e.o).f)[0]; // la plus petite combinaison autour des cartes choisies
  if ($('#mot')) $('#mot').innerHTML = motCourse();
  if (J.coups(e)[0].passe) agir('<button class="btn petit" id="passe">Rien au-dessus, je passe</button>'); else agir(`${e.table ? '<button class="btn blanc petit" id="passe">Passe</button>' : ''}${plein ? '<button class="btn petit" id="complete">Compléter</button>' : `<button class="btn petit" id="jouer" ${v?.ok ? '' : 'disabled'}>${v?.ok && v.q.n > 1 ? 'Jouer les ' + v.q.n : 'Jouer'}</button>`}<button class="rond" id="propose" aria-label="Montrer un coup possible" title="Un coup possible">${pic('main')}</button>${plein ? '' : `<button class="rond" id="tri" aria-label="Trier par ${S.r.tri === 'couleur' ? 'force' : 'couleur'}" title="Trier">${pic('tri')}</button>`}`);
  if ($('#complete')) $('#complete').onclick = () => { vue.sel = plein.l.slice(); vue.vise = null; SON.joue('prend'); dessineMain(); boutonsCourse(); };
  if ($('#jouer')) $('#jouer').onclick = () => joueSelection(.5); if ($('#passe')) $('#passe').onclick = () => jeJoue({ passe: 1 });
  if (!$('#propose')) return; if ($('#tri')) $('#tri').onclick = () => { S.r.tri = S.r.tri === 'couleur' ? 'force' : 'couleur'; garde(); SON.joue('carte'); dessineMain(); boutonsCourse(); };
  $('#propose').onclick = () => { const l = J.coups(e).filter(m => m.l).sort((a, b) => a.l.length === b.l.length ? CHI.lit(a.l, e.o).f - CHI.lit(b.l, e.o).f : b.l.length - a.l.length), u = [], k = new Set(); for (const m of l) { const q = CHI.lit(m.l, e.o), s = q.k + (q.n === 1 ? m.l[0] : q.f); if (!k.has(s)) { k.add(s); u.push(m.l); } } if (!u.length) return refuseDoux('Rien ne passe au-dessus, tu peux passer.'); const n = e.pli.length + '/' + e.mains[0].length; if (vue.propN !== n) { vue.prop = -1; vue.propN = n; } vue.prop = (vue.prop + 1) % u.length; vue.sel = u[vue.prop].slice(); SON.joue('prend'); dessineMain(); boutonsCourse(); };
}
function joueSelection(v) { const r = CHI.valide(P.e, vue.sel); if (!r.ok) { dessineMain(); return refuse(r.x); } jeJoue({ l: vue.sel.slice() }, v); }

/* ----- Poker chinois, le treize ----- */
function vueTreize() {
  const e = P.e, t = $('#tapis'), W = t.clientWidth, H = t.clientHeight + ($('#main').clientHeight || 0);
  if (e.phase !== 'range') { if (e.resu && !vue.revele) revele(); return; }
  if (e.tour !== 0) return; vue.revele = vue.montre = 0; if (!vue.rang || vue.rangD !== e.donne) { vue.rang = CHI.rangeIA(e.mains[0], 0, { o: e.o, g: 5 }); vue.rangD = e.donne; vue.prise = null; }
  const R = vue.rang, ph = R.map(CHI.poker), ok = CHI.correct(R), cote = H < 330 && W > H * 2, w = cote ? Math.min((W - 60) / 13 - 4, (H - 34) / 1.4) : Math.min(100, (W - 34) / 5 - 4, (H - 86) / 3 / 1.4), NR = ['Devant', 'Milieu', 'Fond']; let h = '';
  R.forEach((r, i) => { const L = r.length * (w + 4) + 12, y = cote ? 20 : 20 + i * (w * 1.4 + 29), x0 = cote ? 6 + [0, 3, 8][i] * (w + 4) + i * 18 : (W - L) / 2, faux = (i && ph[i - 1].f > ph[i].f) || (i < 2 && ph[i].f > ph[i + 1].f); h += `<div class="rang ${faux ? 'faux' : ''}" style="left:${x0}px;top:${y}px;width:${L}px;height:${w * 1.4 + 10}px"><span>${NR[i]} : ${CHI.NP[ph[i].g]}</span></div>` + r.map((c, k) => `<button class="c ${vue.prise?.[0] === i && vue.prise[1] === k ? 'sel' : ''}" data-r="${i}" data-k="${k}" aria-label="${nomCarte(c)}" style="width:${w}px;left:${x0 + 7 + k * (w + 4)}px;top:${y + 6}px;z-index:2">${face(c)}</button>`).join(''); });
  t.innerHTML = `<div class="main" style="position:absolute;inset:0;overflow-y:auto">${h}</div>`; const z = t.firstChild; let g = null;
  const echange = (a, b) => { if (!vue.rang || !aToi()) return; [vue.rang[a[0]][a[1]], vue.rang[b[0]][b[1]]] = [vue.rang[b[0]][b[1]], vue.rang[a[0]][a[1]]]; vue.prise = null; SON.joue('carte'); vueTreize(); };
  z.onclick = ev => { const b = ev.target.closest('[data-r]'); if (!b || vue.glisse || !vue.rang || !aToi()) return; const p = [+b.dataset.r, +b.dataset.k]; SON.joue('prend'); if (!vue.prise) { vue.prise = p; vueTreize(); } else if (vue.prise + '' === p + '') { vue.prise = null; vueTreize(); } else echange(vue.prise, p); };
  z.onpointerdown = ev => { const b = ev.target.closest('[data-r]'); if (b && !g && vue.rang && aToi()) { g = { b, x: ev.clientX, y: ev.clientY }; vue.glisse = false; } };
  z.onpointermove = ev => { if (!g) return; const x = ev.clientX - g.x, y = ev.clientY - g.y; if (!vue.glisse && Math.hypot(x, y) < 10) return; if (!vue.glisse) { vue.glisse = true; try { z.setPointerCapture(ev.pointerId); } catch (e) {} } g.b.classList.add('tire'); g.b.style.transform = `translate(${x}px,${y}px) scale(1.1)`; };
  z.onpointerup = z.onpointercancel = ev => { if (!g) return; const s = g; g = null; if (!vue.glisse) return; setTimeout(() => vue.glisse = false, 60); const c = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-r]'); if (c && c !== s.b) echange([+s.b.dataset.r, +s.b.dataset.k], [+c.dataset.r, +c.dataset.k]); else vueTreize(); };
  agir(`<button class="btn petit" id="pret" ${ok ? '' : 'disabled'}>C'est rangé</button><button class="btn mer petit" id="depart">Tout remettre</button><span class="dit" style="width:100%">${ok ? 'Touche deux cartes pour les échanger.<i class="long"> Toujours plus fort vers le fond.</i>' : 'Mal rangé : le fond doit battre le milieu, le milieu doit battre le devant.'}</span>`);
  $('#pret').onclick = () => { const r = vue.rang; if (!r || !aToi() || !CHI.correct(r)) return; vue.rang = null; coup({ r }); }; $('#depart').onclick = () => { vue.rang = null; vueTreize(); };
}
function revele() {
  vue.revele = 1; const e = P.e, r = e.resu, t = $('#tapis'), od = [0, ...placeGens()]; agir('');
  t.innerHTML = `<div class="reveal">${od.map(j => `<div class="rv" data-j="${j}"><header><span>${j ? qui(j).nom : 'Toi'}</span><b></b></header>${[0, 1, 2].map(i => `<div class="r" data-i="${i}"><div>${e.rangs[j][i].map(() => dosSVG(S.r.dos)).join('')}</div><em></em></div>`).join('')}</div>`).join('')}</div>`;
  const dt = 1000 * RY(); [0, 1, 2].forEach(i => plus(() => { SON.joue(i > 1 ? 'claque' : 'carte'); secoue(.3 + i * .2); od.forEach(j => { const z = t.querySelector(`[data-j="${j}"] [data-i="${i}"]`); z.firstChild.innerHTML = e.rangs[j][i].map(face).join(''); let v = 0; r.duels.forEach(d => { if (d.a === j) v += d.l[i]; if (d.b === j) v -= d.l[i]; }); z.querySelector('em').innerHTML = `${r.noms[j][i]}<br><span class="${v > 0 ? 'pos' : v < 0 ? 'neg' : ''}">${v > 0 ? '+' : ''}${v}</span>`; }); }, 300 + i * dt));
  plus(() => { od.forEach(j => { const b = t.querySelector(`[data-j="${j}"] header b`), v = r.s[j]; b.textContent = (v > 0 ? '+' : '') + v; b.className = v > 0 ? 'pos' : v < 0 ? 'neg' : ''; }); SON.joue(r.s[0] > 0 ? 'fort' : 'clic'); vue.montre = 1; vue.sig = ''; ardoise(); dessineGens(); }, 400 + 3 * dt);
}

/* ----- Fin de donne, fin de partie ----- */
function finDonne() {
  const e = P.e, r = e.resu, f = P.f, fin = e.phase === 'fin'; if (vue.compte === e.donne) return; vue.compte = e.donne; vue.mots = (vue.mots || []).filter(m => Date.now() - m.t < 2500); document.querySelectorAll('.bulle').forEach(b => b.remove()); const deja = P.compte === e.donne ? [copie(P.f), copie(S.st)] : null; P.compte = e.donne; let h = '', gagne = false, delai = 700; // une donne reprise ne compte qu'une fois
  if (P.jeu === 'belote') {
    const a = r.a, s = r.s; gagne = s[0] > s[1]; if (r.etat === 'dedans' && a === 1) { f.dedans++; stat('dedans', 10, 'dedans10'); } if (e.bel >= 0 && e.bel % 2 === 0) f.belotes++; if (e.bel === 0) stat('annoncees', 5, 'belote5'); if (r.capot === 0) { f.capots++; grave('capot'); } if (e.mult > 1 && e.coincheur === 0 && r.etat === 'dedans') grave('coinche');
    const qq = a === 0 ? 'Vous' : 'Ils'; h = `<h2>${r.capot >= 0 ? (r.capot ? 'Capot pour eux' : 'Capot !') : r.etat === 'fait' ? (a ? 'Ils ont fait leur contrat' : 'Contrat rempli') : r.etat === 'litige' ? 'Litige' : a ? 'Ils sont dedans !' : 'Vous êtes dedans'}</h2><table class="tab"><tr><th></th><th>Nous</th><th>Eux</th></tr><tr><td>Points des plis</td><td>${e.pts[0]}</td><td>${e.pts[1]}</td></tr>${r.bel[0] + r.bel[1] ? `<tr><td>Belote et rebelote</td><td>${r.bel[0]}</td><td>${r.bel[1]}</td></tr>` : ''}${r.an[0] + r.an[1] ? `<tr><td>Annonces</td><td>${r.an[0]}</td><td>${r.an[1]}</td></tr>` : ''}<tr><td><b>Marqué</b></td><td><b>${s[0]}</b></td><td>${s[1]}</td></tr><tr><td><b>Total</b></td><td><b>${e.scores[0]}</b></td><td>${e.scores[1]}</td></tr></table>${resteBelote(e)}${r.etat === 'litige' ? `<p>${qq} avez fait égalité : ces points vont à l'équipe qui gagne la donne suivante.</p>`.replace('Ils avez', 'Les équipes ont') : ''}`;
  } else if (P.jeu === 'domino') {
    delai = 1100; const mien = r.membres?.includes(0); gagne = !!mien; if (r.nulle) h = `<h2>Bloqué, égalité</h2><p>Plus personne ne peut jouer et les restes sont égaux. La manche est nulle.</p>`; else { if (!mien) f.perdues++; else if (r.bloque) { f.bloques++; stat('bloques', 5, 'bloque5'); } h = `<h2>${r.bloque ? 'Jeu bloqué' : 'Domino !'}</h2><p>${r.j ? qui(r.j).nom + ' gagne' : 'Tu gagnes'} la manche${r.bloque ? ' avec le plus petit reste' : ''}.</p>`; }
    h += `<table class="tab"><tr><th></th><th>Reste</th><th>${e.o.points ? 'Points' : 'Manches'}</th></tr>${suite(e.n).map(j => `<tr><td>${j ? qui(j).nom : 'Toi'}${e.o.equipes && j === 2 ? ' (avec toi)' : ''}</td><td>${r.s[j]}<span class="restes">${e.mains[j].map(t => dominoSVG(...DOM.TUILES[t], S.r.bois)).join('')}</span></td><td>${e.o.points ? e.totaux[j] : (r.avant || e.victoires)[j]}</td></tr>`).join('')}</table>`;
    if (r.chire) { grave('chire'); h += '<p><b>Chiré !</b> Tout le monde a gagné au moins une manche : plus de cochon possible, on repart à zéro.</p>'; tampon('Chiré !'); } else if (r.bloque) tampon('Bloqué !'); else if (!e.cochons?.length) tampon('Domino !');
    if (fin) { vue.cochon = e.cochons; const c = e.cochons.filter(j => j && !(e.o.equipes && j === 2)); if (e.cochons.length) { SON.joue('groin'); tampon('Cochon !'); delai = 1700; const g = suite(e.n).find(j => j && !e.cochons.includes(j)); if (g) plus(() => parle(g, 'cochon', 1, true), 500); } if (mien) { f.cochons = c.length; if (c.length) { grave('cochon1'); S.st.cochons = (S.st.cochons || 0) + c.length; if (S.st.cochons >= 10) grave('cochon10'); if (c.length > 1 && !e.o.equipes) grave('doublecochon'); } } else if (e.cochons.includes(0)) { grave('cochonmoi'); S.st.cochonMoi = (S.st.cochonMoi || 0) + 1; } }
  } else if (e.o.variante === 'treize') { delai = 700 + 3300 * RY(); gagne = r.s[0] > 0; const t = r.duels.filter(d => (d.a === 0 && d.l.every(x => x > 0)) || (d.b === 0 && d.l.every(x => x < 0))).length; f.triples += t; if (t === e.n - 1 && e.n > 2) grave('grandchelem'); h = `<h2>${r.s[0] > 0 ? 'Bien rangé' : r.s[0] < 0 ? 'Mal servi' : 'Match nul'}</h2>${tabScores(e, r)}`; }
  else { delai = 900; gagne = r.j === 0; if (r.j === 0 && r.restes.some(m => m.length >= 10)) grave('treize'); h = `<h2>${r.j ? qui(r.j).nom + ' finit en premier' : 'Tu finis en premier'}</h2>${tabScores(e, r, ' cartes')}`; }
  if (deja) { P.f = deja[0]; S.st = deja[1]; }
  const reagit = () => { if (gagne) { SON.joue('gagne'); humeur(0, 'rire', 3500); placeGens().forEach(j => humeur(j, estEquipe(e) && j === 2 ? 'rire' : 'triste', 3500)); if (Math.random() < .8) plus(() => estEquipe(e) && kr() && Math.random() < .5 ? parle(2, 'nous', 1, true) : parle(placeGens()[0], 'perd', 1, true), 100); } else if (!r.nulle) { SON.joue('perd'); humeur(0, 'triste', 3500); const g = r.j || (P.jeu === 'belote' ? 1 : 0); if (g) { humeur(g, 'rire', 3500); plus(() => parle(g, 'gagne', .8, true), 100); } if (estEquipe(e)) plus(() => parle(2, 'reproche', .5, true), 350); } };
  if (P.jeu === 'chinois' && e.o.variante === 'treize') plus(reagit, delai - 500); else reagit();
  gardePartie(); dessine();
  plus(() => { if (fin) return bilan(h); feuille(`${h}${motsHTML(vue.mots)}${officeHTML()}${gesteHTML(e)}${masakHTML()}`); brancheMasak(); brancheOffice(); const va = moi => { if (P?.e !== e || e.phase !== 'finDonne') return; fermeFeuille(); clearTimeout(vue.seul); if (P.graine === undefined) secoueHasard(e); J.continuer(e, moi); vue.cochon = null; vue.hum = {}; vue.sel = []; P.avant = null; gardePartie(); debutDonne(); }; $('#suivante').onclick = () => va(); $('#suivante').focus({ preventScroll: true }); brancheGeste(va); if (S.r.suite && !$('#coupe')) { $('#suivante').classList.add('remplit'); vue.seul = plus(va, 5000); } }, delai);
}
/* ----- Proposer une fois de jouer d'office, quand plusieurs coups étaient sans choix ----- */
const officeHTML = () => S.r.auto || S.vuOffice || (P.f.seuls || 0) < 3 ? '' : `<div class="invite propose" id="office"><span><b>Jouer d'office le seul coup possible ?</b><small>Tu as eu ${P.f.seuls} coups sans aucun choix</small></span><button class="btn petit" id="ofoui" data-doux>Activer</button><button class="croix" id="ofnon" aria-label="Non merci">${pic('croix')}</button></div>`;
function brancheOffice() { // vue une fois, la proposition ne revient plus
  if (!$('#office')) return; S.vuOffice = 1; garde(); const fin = x => { $('#office').remove(); garde(); toast(x, 3400); };
  $('#ofoui').onclick = () => { S.r.auto = true; SON.joue('clic'); fin('C\'est activé. Le bouton en haut à droite permet de l\'arrêter.'); }; $('#ofnon').onclick = () => fin('D\'accord. C\'est toujours possible dans les réglages.');
}
/* ----- Battre et couper soi-même ----- */
function gesteHTML(e) { // qui bat, qui coupe : quand c'est à toi, le geste lance la donne suivante
  const g = J.gestes(e), dom = P.jeu === 'domino', parfait = e.o.melange === 'parfait', moi = S.r.couper && !parfait, b = (x, q = 'btn') => `<div class="actions"><button class="${q}" id="suivante">${x}</button></div>`;
  if (moi && g.coupeur === 0) return `<div class="geste"><p>${kr() ? `<b lang="${idiome().code}">${idiome().koupe}</b> ` : ''}${qui(g.donneur).nom} te tend le paquet. Touche l'endroit où couper.</p><button id="coupe" aria-label="Couper le paquet"><span>${suite(26).map(i => `<i style="left:${i / 25 * 100}%">${dosSVG(S.r.dos)}</i>`).join('')}</span></button></div>${b(bi('koupe', 'Couper au milieu'), 'btn blanc')}`;
  if (moi && g.donneur === 0 && (dom || e.o.melange === 'table')) return `<div class="geste"><p>${dom ? 'À toi de brasser les dominos.' : 'À toi de battre et de donner.'} ${dom ? 'Peu brassés, ceux qui se touchaient restent proches.' : 'Peu battues, les cartes du même pli restent ensemble.'}</p></div><div class="actions trois"><button class="btn blanc" data-bat="peu">Un peu</button><button class="btn" id="suivante">${dom ? 'Brasser' : 'Battre'}</button><button class="btn blanc" data-bat="longtemps">Longtemps</button></div>`;
  return b(bi('lot', 'Donne suivante'));
}
function brancheGeste(va) {
  document.querySelectorAll('[data-bat]').forEach(b => b.onclick = () => va({ bat: b.dataset.bat })); const c = $('#coupe'); if (!c) return; const l = [...c.querySelectorAll('i')], ou = ev => { const r = c.firstChild.getBoundingClientRect(); return ev.clientX ? Math.max(.08, Math.min(.92, (ev.clientX - r.x) / r.width)) : .5; }, leve = x => l.forEach((k, i) => k.classList.toggle('leve', i / 25 < x));
  c.onpointermove = ev => leve(ou(ev)); c.onpointerleave = () => leve(0); c.onclick = ev => { if (c.dataset.fait) return; c.dataset.fait = 1; const x = ou(ev); leve(x); SON.joue('prend'); vibre(10); plus(() => va({ coupe: x }), calme() ? 0 : 260); };
}
const stat = (k, n, g) => { S.st[k] = (S.st[k] || 0) + 1; if (S.st[k] >= n) grave(g); };
const tabScores = (e, r) => `<table class="tab"><tr><th></th><th>Donne</th><th>Total</th></tr>${suite(e.n).sort((a, b) => e.o.variante === 'course' ? e.scores[a] - e.scores[b] : e.scores[b] - e.scores[a]).map(j => `<tr><td>${j ? qui(j).nom : '<b>Toi</b>'}</td><td>${e.o.variante === 'treize' && r.s[j] > 0 ? '+' : ''}${r.s[j]}${r.restes ? `<span class="restes ct">${r.restes[j].map(face).join('')}</span>` : ''}</td><td>${e.scores[j]}</td></tr>`).join('')}</table>`;
function noteDe() { // la note sur 20, avec son détail
  const e = P.e, f = P.f, d = []; let place = 1, marge = 0;
  if (P.jeu === 'belote') { f.gagne = e.gagnant === 0; const c = Math.max(...e.scores, 1); marge = Math.abs(e.scores[0] - e.scores[1]) / c; place = f.gagne ? 1 : 9; }
  else if (P.jeu === 'domino') { f.gagne = e.gagnant === 0 || (e.o.equipes && e.gagnant === 2); const v = e.o.points ? e.totaux : e.victoires, a = Math.max(...v.filter((_, j) => j && !(e.o.equipes && j === 2))), m = Math.max(...v); marge = f.gagne ? (v[0] - a) / m : 1 - v[0] / m; place = f.gagne ? 1 : e.o.equipes || e.n < 3 ? 9 : v[0] ? v.slice().sort((x, y) => y - x).lastIndexOf(v[0]) + 1 : e.n; }
  else { const bas = e.o.variante === 'course', v = e.scores.map(x => bas ? -x : x), s = v.slice().sort((a, b) => b - a); place = s.indexOf(v[0]) + 1; f.gagne = e.gagnant === 0; const amp = Math.max(1, s[0] - s[s.length - 1]); marge = f.gagne ? (s[0] - s[1]) / amp : (s[0] - v[0]) / amp; }
  f.ecart = f.gagne ? marge : 0; let n;
  if (f.gagne) { n = 12; d.push(['Partie gagnée', 12]); const b = Math.min(4, Math.round(marge * 5)); if (b) { n += b; d.push(['Belle avance', b]); } }
  else if (place === 2 && e.n === 4 || place === 2 && P.jeu === 'chinois' && e.n > 2) { n = marge < .3 ? 11 : 10; d.push(['Deuxième place', n]); } else if (P.jeu === 'domino' && !e.o.points && e.o.manches > 1 && e.victoires[0] === e.o.manches - 1) { n = 10; d.push(['Perdu d\'une seule manche', 10]); } else { n = Math.max(3, Math.round(9 - marge * 6)); d.push([place < 9 ? `Place ${place}` : 'Partie perdue', n]); }
  if (P.but && BUTS[P.but][1](f)) { n += 2; d.push([BUTS[P.but][0], 2]); P.butOk = true; } if (!f.conseils && !P.sansConseil && f.gagne && P.but !== 'seul') { n += 1; d.push(['Sans aucun conseil', 1]); } if (P.sansConseil && f.gagne) { n += 1; d.push(['Conditions d\'examen', 1]); }
  if (f.pris) { n -= 2 * f.pris; d.push([f.pris > 1 ? `Pris ${f.pris} fois par le surveillant` : 'Pris par le surveillant', -2 * f.pris]); }
  return { n: Math.max(0, Math.min(20, n)), d };
}
function bilan(h) {
  P.fini = 1; const e = P.e, { n, d } = noteDe(), f = P.f, ap = APPRE.find(a => n >= a[0])[1], neuves = []; vue.neuves = neuves; const ctx = P; S.partie = null;
  const st = S.st[P.jeu] ||= { j: 0, g: 0 }; st.j++; if (f.gagne) { st.g++; grave('premier'); } S.st.temps = (S.st.temps || 0) + Math.min(3600e3, Date.now() - P.debut);
  P.gens.forEach((g, j) => { if (!g) return; const q = S.gens[g] ||= { v: 0, j: 0 }; q.j++; if (f.gagne) q.v++; if (f.gagne && g === 'touloulou') grave('touloulou'); if (q.v >= 3 && !q.s) { q.s = 1; neuves.push(['signe', g]); } });
  if (ELEVES.every(g => S.gens[g]?.s)) grave('copains'); if (n === 20) grave('vingt');
  let suite1 = '', extra = '';
  if (P.type === 'niveau') { const x = S.notes[P.id], mieux = !x || n > x.n; S.notes[P.id] = { n: Math.max(n, x?.n || 0), b: x?.b || (P.butOk ? 1 : 0) }; if (x && !mieux) extra = `Ta meilleure note reste ${x.n}.`; verifieAnnees(); const s = NIVEAUX[P.id + 1]; if (P.id === 59) { if (noteBac() !== null) suite1 = '<button class="btn" id="epilogue">La photo de classe</button>'; else extra = 'Il reste des épreuves du bac à passer avant la photo de classe.'; } else if (s && ouvert(s.id)) suite1 = `<button class="btn ${n >= 10 ? '' : 'blanc'}" id="suite">Niveau suivant</button>`; }
  if (P.type === 'jour') { if (S.jours[P.date] === undefined) { S.jours[P.date] = n; if (Object.keys(S.jours).length >= 7) grave('jour7'); } extra = `Note officielle du jour : ${S.jours[P.date]} sur 20.`; suite1 = '<button class="btn" id="copie">Copier ma note</button>'; }
  if (P.type === 'tournoi') { const t = S.tournoi, passe = f.gagne || (P.jeu === 'chinois' && t.tour < 2 && n >= 10); if (passe) { t.tour++; if (t.tour === 3) { grave('tournoi'); S.st.tournois = (S.st.tournois || 0) + 1; extra = 'Le tournoi est à toi. La coupe reste au foyer, c\'est le règlement.'; } else extra = 'Qualifié pour le tour suivant.'; } else { t.perdu = 1; extra = 'Éliminé. La feuille au mur garde ton nom, avec la même faute.'; } suite1 = '<button class="btn" id="tournoi">Voir le tableau</button>'; }
  const dolo = doloDuJour(); neuves.push(...(vue.gravees || []).map(g => ['grav', g])); vue.gravees = []; garde();
  feuille(`<div class="bulletin">${portrait(S.av, n >= 15 ? 'rire' : n >= 10 ? 'content' : 'triste', !!vue.cochon?.includes(0))}<span class="note">${n}/20</span></div><p class="prof" style="text-align:center">${ap[P.coups % ap.length]}</p><ul class="detail">${d.map(x => `<li><span>${x[0]}</span><b class="${x[1] < 0 ? 'prof' : ''}">${x[1] > 0 ? '+' : ''}${x[1]}</b></li>`).join('')}${P.but && !P.butOk ? `<li><span>À tenter : ${BUTS[P.but][0].toLowerCase()}</span><b>+2</b></li>` : ''}</ul>${extra ? `<p><b>${extra}</b></p>` : ''}${neuves.map(([t, g]) => t === 'grav' ? `<div class="gagnee">${gravure(g, 1)}<span><b>Gravé sur la table : ${GRAVURES.find(x => x[0] === g)[1]}</b><br>${GRAVURES.find(x => x[0] === g)[2]}</span></div>` : `<div class="gagnee"><span style="width:54px;flex:none">${portrait(GENS[g].av, 'content')}</span><span><b>${GENS[g].nom} signe ton agenda</b><br>À lire dans ton carnet.</span></div>`).join('')}${motsHTML(vue.mots)}${dolo}${officeHTML()}<div class="actions" style="margin:14px 0">${suite1}<button class="btn ${n < 10 && P.type === 'niveau' ? '' : 'blanc'}" id="rejoue">Rejouer</button><button class="btn blanc" id="sort">${P.type === 'niveau' ? 'Agenda' : 'Accueil'}</button></div>${h.replace(/<h2>(.*?)<\/h2>/, '<h3>Dernière donne</h3><p>$1</p>')}`, true);
  brancheOffice(); if (f.gagne) confettis(); SON.joue(n >= 10 ? 'cloche' : 'clic'); const R = { ...ctx, gens: ctx.gens.slice(1), graine: ctx.type === 'jour' ? ctx.graine : undefined, butOk: undefined };
  $('#rejoue').onclick = () => { if (ctx.type === 'tournoi') return vers('tournoi'); lancePartie(R); }; $('#sort').onclick = () => vers(ctx.type === 'niveau' ? 'agenda' : 'accueil');
  if ($('#suite')) $('#suite').onclick = () => vers('niveau', ctx.id + 1); if ($('#tournoi')) $('#tournoi').onclick = () => vers('tournoi'); if ($('#epilogue')) $('#epilogue').onclick = () => vers('epilogue'); if ($('#copie')) $('#copie').onclick = () => copieTexte(`Heure de perm, partie du jour du ${dateFr(ctx.date)} (${NOMJ[ctx.jeu].toLowerCase()}) : ${S.jours[ctx.date]}/20`);
}
function scores() { // le détail, donne par donne
  if (!P || vue.distr) return; const e = P.e, noms = suite(e.n).map(court), T = (tete, l, tot) => `<table class="tab nb"><tr>${tete.map(x => `<th>${x}</th>`).join('')}</tr>${l.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}<tr class="tot">${tot.map(x => `<td>${x}</td>`).join('')}</tr></table>`; let h;
  if (P.jeu === 'belote') h = `<h2>La feuille</h2>${T(['Donne', 'Nous', 'Eux'], e.histo.map((x, i) => [`${i + 1}, ${x.a ? 'eux' : 'nous'}${x.etat === 'dedans' ? ' dedans' : x.etat === 'litige' ? ', litige' : x.capot >= 0 ? ', capot' : ''}`, x.s[0], x.s[1]]), ['Total', ...e.scores])}${e.reserve ? `<p>${e.reserve} points en litige.</p>` : ''}${resteBelote(e)}${ditsHTML(e)}`;
  else if (P.jeu === 'domino') h = `<h2>Les manches</h2>${T(['Manche', 'Gagnant', e.o.points ? 'Points' : 'Fin'], e.histo.map((x, i) => [i + 1, x.nulle ? 'nulle' : x.j ? qui(x.j).nom : 'Toi', e.o.points ? '+' + (x.gain || 0) : x.bloque ? 'bloqué' : 'domino']), ['Total', suite(e.n).filter(j => !(e.o.equipes && j > 1)).map(j => `${noms[j]} ${e.o.points ? e.totaux[j] : e.victoires[j]}`).join(', '), ''])}<p>${e.o.points ? '' : `${e.o.manches} manches pour gagner. À zéro à la fin, on est cochon.`}</p>`;
  else h = `<h2>Les scores</h2>${T(['', ...noms], e.histo.map((x, i) => [i + 1, ...x.s]), ['Total', ...e.scores])}<p>${e.o.variante === 'course' ? 'Le total le plus bas gagne.' : 'Le total le plus haut gagne.'}</p>`;
  if (P.but) h += `<p style="margin-top:10px"><b>Le petit plus :</b> ${BUTS[P.but][0].toLowerCase()}.</p>`; feuille(h + '<div class="actions"><button class="btn" data-ferme>Fermer</button></div>');
}
const resteBelote = e => e.o.donnes || e.phase === 'fin' ? '' : `<p>Il vous manque <b>${Math.max(0, e.o.cible - e.scores[0])}</b> points, il leur en manque <b>${Math.max(0, e.o.cible - e.scores[1])}</b>.</p>`;
function suspend() { if (vue.pause) return; lachePrise(); if (vue.finChr) P.reste = Math.max(2, (vue.finChr - Date.now()) / 1000); if ($('.surge')) { P.dernierSurge = P.coups - 14; $('.surge').remove(); } document.querySelectorAll('.cahiers').forEach(x => x.remove()); if (vue.distr) { stoppe(); vue.distr = vue.cache = vue.nb = null; $('.pile')?.remove(); vue.sig = ''; dessine(); } vue.pause = true; stoppe(); vue.suite = null; }
function reprise() { fermeFeuille(); vue.pause = false; stoppeChrono(); vue.pli = null; vue.compte = 0; vue.revele = vue.montre = 0; dessine(); avance(); }
const peutReprendre = () => P.avant && !P.sansConseil && !['jour', 'tournoi'].includes(P.type);
function pause() {
  suspend(); feuille(`<h2>${surtitre('reglages')}Pause</h2><p>${P.titre || NOMJ[P.jeu]}. La partie est gardée, tu peux partir et revenir.</p>${motsHTML(vue.mots?.slice(-4))}<div class="actions"><button class="btn" id="reprend">Continuer</button>${peutReprendre() ? '<button class="btn blanc" id="annule"><span class="bi"><b>Rejouer mon dernier coup</b><small>compte comme un conseil</small></span></button>' : ''}<button class="btn blanc" id="ryt">Rythme et son</button><button class="btn blanc" id="rgl">Règles du jeu</button>${cru() ? '<button class="btn blanc" id="cruoff">Couper les gros mots</button>' : ''}<button class="btn blanc" id="part">Quitter la table</button></div>`, true);
  $('#reprend').onclick = reprise; $('#part').onclick = () => { gardePartie(); vers('accueil'); }; $('#rgl').onclick = () => bref(P.jeu, P.o, true); $('#ryt').onclick = feuilleRythme; if ($('#cruoff')) $('#cruoff').onclick = () => coupeCru(() => { pause(); $('.feuille p').textContent = 'Gros mots coupés, et ta déclaration est effacée. La partie est gardée.'; });
  if ($('#annule')) $('#annule').onclick = () => { const a = P.avant; P.e = a.e; P.f = a.f; P.coups = a.coups; P.f.conseils++; P.avant = null; vue = { gravees: vue.gravees, lus: vue.lus }; gardePartie(); reprise(); };
}
function feuilleRythme() {
  suspend(); const f = () => { feuille(`<h2>Rythme et son</h2>${reglesRythme()}${office()}${reglesSon()}<div class="actions"><button class="btn" id="reprend">Continuer</button></div>`, true); brancheRythme(f); brancheSon(f); $('[data-i=auto]').onclick = () => { S.r.auto = !S.r.auto; SON.joue('clic'); garde(); f(); }; $('#reprend').onclick = reprise; }; f();
}
function bref(jeu, o, depuisPause) { const k = jeu === 'chinois' ? (o?.variante === 'treize' ? 'treize' : 'course') : jeu === 'belote' && o?.contree ? 'contree' : jeu; fermeFeuille(); feuille(`<h2>${BREF[k][0]}</h2><ul class="puces">${BREF[k][1].map(x => `<li>${x}</li>`).join('')}</ul><div class="actions"><button class="btn" id="vu">${depuisPause ? 'Retour' : bi('jwe', 'On joue')}</button></div>`, true); $('#vu').onclick = () => { fermeFeuille(); if (depuisPause) pause(); else debutDonne(); }; }
function feuille(h, ferme) { fermeFeuille(); const v = document.createElement('div'); v.className = 'voile'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.innerHTML = `<div class="feuille">${h}</div>`; ($('#jeu') || $('#app')).append(v); v.onclick = ev => { if (ev.target.closest('[data-ferme]') || (!ferme && ev.target === v && !$('#suivante'))) fermeFeuille(); }; tiroir = v; v.querySelector('.btn:not([data-doux])')?.focus({ preventScroll: true }); }
const fermeFeuille = () => { tiroir?.remove(); tiroir = null; };
function confettis() { if (calme()) return; const d = document.createElement('div'); d.className = 'confetti'; d.innerHTML = suite(70).map(i => `<i style="left:${Math.random() * 100}%;background:${['#ffb321', '#e0302a', '#17908e', '#fff3d6', '#c46bd1'][i % 5]};--x:${Math.random() * 160 - 80}px;--r:${Math.random() * 1400 - 700}deg;animation-duration:${1.6 + Math.random() * 2}s;animation-delay:${Math.random() * .7}s"></i>`).join(''); ($('#jeu') || $('#app')).append(d); setTimeout(() => d.remove(), 4800); }
document.addEventListener('visibilitychange', () => { if (SON.ouvert()) SON.demarre(); if (document.hidden && ecranActuel === 'table' && P && !vue.pause && !tiroir && ['jeu', 'range', 'prise1', 'prise2', 'encheres'].includes(P.e.phase)) pause(); });
let largeur = 0; addEventListener('resize', () => { if (ecranActuel === 'table' && P) { clearTimeout(largeur); largeur = setTimeout(() => { if (!P) return; lachePrise(); if (vue.distr) finDistr(true); cale(); vue.sig = ''; dessine(); cale(); if (aToi() && P.jeu === 'chinois' && P.e.phase === 'jeu') boutonsCourse(); if (aToi() && P.jeu === 'domino' && vue.sel?.length) cibles(vue.sel[0]); }, 120); } });
// Un garde-fou : si plus rien n'est prévu alors que ce n'est pas au joueur, la partie repart
setInterval(() => { if (ecranActuel === 'table' && P && !P.fini && !vue.pause && !tiroir && !document.hidden && !minuteries.length && !aToi() && !$('.surge') && !(vue.pli && S.r.pli === 3)) { vue.arret = (vue.arret || 0) + 1; if (vue.arret > 1) { vue.arret = 0; vue.pli = vue.distr = null; vue.compte = 0; dessine(); avance(); } } else if (vue) vue.arret = 0; }, 1500);
