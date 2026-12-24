/* ---------- Poker chinois : la course (le 2 est la plus forte) et le treize (3, 5, 5) ---------- */
// Une carte = rang * 4 + couleur. Rangs : 3 4 5 6 7 8 9 10 V D R A 2. Couleurs : carreau, trèfle, cœur, pique, de la plus faible à la plus forte.
const CHI = (() => {
  const R = ['3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R', 'A', '2'];
  const rg = c => c >> 2, cc = c => c & 3, tri = l => l.slice().sort((a, b) => a - b);
  const NOMS = { 1: 'Carte seule', 2: 'Paire', 3: 'Brelan', s: 'Suite', c: 'Couleur', f: 'Full', q: 'Carré', x: 'Quinte flush' };
  const DEF = { variante: 'course', joueurs: 4, limite: 50, donnes: 0, retour: true, brelan: true, basses: false, couleurHaut: true, derniere: true, double: true, bonus: true, melange: 'table' };
  // Reconnaît une combinaison. Retourne { n: nombre de cartes, k: genre, f: force } ou null.
  function lit(l, o) {
    const n = l.length; l = tri(l); const r = l.map(rg);
    if (n === 1) return { n, k: 1, f: l[0] };
    if (n === 2) return r[0] === r[1] ? { n, k: 2, f: l[1] } : null;
    if (n === 3) return o.brelan && r[0] === r[2] ? { n, k: 3, f: r[0] } : null;
    if (n !== 5) return null;
    const coul = l.every(c => cc(c) === cc(l[0])); let haut = -1;
    if (new Set(r).size === 5) {
      if (r[4] - r[0] === 4 && r[4] < 12) haut = l[4];
      else if (o.basses) { if (r.join() === '0,1,2,11,12') haut = l[2]; else if (r.join() === '0,1,2,3,12') haut = l[3]; }
    }
    if (haut >= 0 && coul) return { n, k: 'x', f: 5000 + haut };
    if (r[0] === r[3] || r[1] === r[4]) return { n, k: 'q', f: 4000 + r[2] };
    if ((r[0] === r[2] && r[3] === r[4]) || (r[0] === r[1] && r[2] === r[4])) return { n, k: 'f', f: 3000 + r[2] };
    if (coul) return { n, k: 'c', f: 2000 + (o.couleurHaut ? l[4] : cc(l[4]) * 13 + r[4]) };
    if (haut >= 0) return { n, k: 's', f: 1000 + haut };
    return null;
  }
  const bat = (a, b) => a && (!b || (a.n === b.n && a.f > b.f));
  function combis(main, n, o) { // toutes les combinaisons de n cartes
    const r = [], par = {}; main = tri(main); main.forEach(c => (par[rg(c)] ||= []).push(c));
    const ch = (l, k) => k === 0 ? [[]] : l.flatMap((c, i) => ch(l.slice(i + 1), k - 1).map(x => [c, ...x]));
    if (n === 1) return main.map(c => [c]);
    if (n <= 3) { if (n === 3 && !o.brelan) return []; for (const k in par) r.push(...ch(par[k], n)); return r; }
    const prod = ks => ks.reduce((a, k) => a.flatMap(x => par[k].map(c => [...x, c])), [[]]);
    const runs = []; for (let b = 0; b <= 7; b++) runs.push([b, b + 1, b + 2, b + 3, b + 4]); if (o.basses) runs.push([0, 1, 2, 11, 12], [0, 1, 2, 3, 12]);
    for (const x of runs) if (x.every(k => par[k])) r.push(...prod(x));
    for (let s = 0; s < 4; s++) { const l = main.filter(c => cc(c) === s); if (l.length >= 5) for (const x of ch(l, 5)) { const q = lit(x, o); if (q.k === 'c') r.push(x); } }
    for (const k in par) if (par[k].length >= 3) for (const t of ch(par[k], 3)) for (const p in par) if (p !== k && par[p].length >= 2) for (const d of ch(par[p], 2)) r.push([...t, ...d]);
    for (const k in par) if (par[k].length === 4) for (const c of main) if (rg(c) !== +k) r.push([...par[k], c]);
    return r;
  }
  function nouvelle(o, graine) {
    const e = { jeu: 'chinois', o: { ...DEF, ...o }, g: semence(graine), donne: 0, histo: [] };
    e.n = e.o.joueurs; e.scores = Array(e.n).fill(0); if (o.avance) e.scores = o.avance.slice(0, e.n); e.prec = -1; distribue(e); return e;
  }
  function gestes(e) { // à la course, celui qui a perdu bat et donne. Au treize, chacun son tour. Son voisin coupe
    const s = e.resu?.s, d = !s ? entier(e, e.n) : e.o.variante === 'course' && e.o.melange !== 'parfait' && e.o.quiDonne !== 'tour' ? s.indexOf(e.o.quiDonne === 'gagnant' ? Math.min(...s) : Math.max(...s)) : ((e.donneur ?? 0) + 1) % e.n; return { donneur: d, coupeur: (d + e.n - 1) % e.n };
  }
  function ramasseTout(e) { // le tas du milieu dans l'ordre où il a été joué, les mains restantes posées dessus
    const l = e.o.variante === 'treize' ? melange(suite(e.n), e).flatMap(j => (e.rangs[j] || [e.mains[j]]).flat()).concat(e.talon || []) : [...melange(suite(e.n), e).flatMap(j => e.mains[j]), ...e.vus.slice().reverse(), ...(e.talon || [])];
    return new Set(l).size === 52 && l.length === 52 ? l : melange(suite(52), e);
  }
  function distribue(e, moi = {}) {
    const d = gestes(e), neuf = !e.donne, r = neuf ? rebat(suite(52), e, 'parfait') : rebat(e.o.melange === 'parfait' ? suite(52) : ramasseTout(e), e, e.o.melange, moi.bat || e.o.mains?.[d.donneur], moi.coupe), p = r.p;
    e.geste = { ...d, fois: r.fois, riffle: r.riffle, neuf }; e.donneur = d.donneur; e.brume = tire32(e); e.refus = suite(e.n).map(() => []); e.donne++; e.resu = null;
    const nb = e.o.variante === 'course' && e.n === 3 && e.o.toutes ? 17 : 13;
    const x = donne(p, e.n, (e.donneur + 1) % e.n, Array(nb).fill(1)); e.mains = x.mains.map(tri); e.talon = x.reste; e.vus = []; // une carte à la fois
    if (e.o.variante === 'treize') { e.phase = 'range'; e.rangs = Array(e.n).fill(null); e.tour = 0; return; }
    e.phase = 'jeu'; e.table = null; e.passe = Array(e.n).fill(0); e.pli = []; e.dernier = -1;
    let b = 99; e.mains.forEach((m, j) => { if (m[0] < b) { b = m[0]; e.tour = j; } }); e.oblige = b;
    if (e.prec >= 0 && e.o.gagnantCommence) { e.tour = e.prec; e.oblige = -1; }
  }
  const suivant = (e, j) => { for (let i = 1; i <= e.n; i++) { const q = (j + i) % e.n; if (!e.passe[q] || e.o.retour) return q; } return j; };
  const alerte = e => e.o.derniere && e.mains[(e.tour + 1) % e.n].length === 1; // le voisin n'a plus qu'une carte
  function valide(e, l) { // retourne { ok, q } ou { ok: false, x: raison }
    const q = lit(l, e.o), m = e.mains[e.tour];
    if (!q) return { ok: false, x: l.length === 4 || l.length > 5 ? 'On joue 1, 2, 3 ou 5 cartes.' : 'Ces cartes ne vont pas ensemble.' };
    if (e.oblige >= 0 && !l.includes(e.oblige)) return { ok: false, x: 'La première combinaison contient le ' + nomC(e.oblige) + '.' };
    if (e.table && q.n !== e.table.q.n) return { ok: false, x: 'Il faut ' + e.table.q.n + (e.table.q.n > 1 ? ' cartes.' : ' carte.') };
    if (e.table && q.f <= e.table.q.f) return { ok: false, x: 'Il faut plus fort.' };
    if (q.n === 1 && alerte(e) && l[0] !== m[m.length - 1]) return { ok: false, x: 'Dernière carte chez ton voisin : joue ta plus haute.' };
    return { ok: true, q };
  }
  const nomC = c => R[rg(c)] + ' de ' + ['carreau', 'trèfle', 'cœur', 'pique'][cc(c)];
  function coups(e) {
    if (e.phase !== 'jeu') return []; const m = e.mains[e.tour], r = [];
    for (const n of e.table ? [e.table.q.n] : [1, 2, 3, 5]) for (const l of combis(m, n, e.o)) if (valide(e, l).ok) r.push({ l });
    if (e.table) r.push({ passe: 1 }); return r;
  }
  function joue(e, m) {
    const j = e.tour, ev = [];
    if (e.phase === 'range') { e.rangs[j] = m.r; ev.push({ t: 'range', j }); e.tour = j + 1; if (e.tour >= e.n) { compteTreize(e); ev.push({ t: 'fin' }); } return ev; }
    if (m.passe) {
      e.passe[j] = 1; (e.refus ||= suite(e.n).map(() => []))[j].push({ n: e.table.q.n, f: e.table.q.f }); e.pli.push({ j, passe: 1 }); ev.push({ t: 'passe', j }); let q = suivant(e, j);
      const muets = suite(e.n).filter(i => i !== e.table.j).every(i => e.passe[i]);
      if (muets) { q = e.table.j; e.table = null; e.passe.fill(0); e.pli = []; ev.push({ t: 'libre', j: q }); }
      e.tour = q; return ev;
    }
    const l = tri(m.l), q = lit(l, e.o); e.mains[j] = e.mains[j].filter(c => !l.includes(c)); e.vus.push(...l); e.oblige = -1;
    e.table = { l, q, j }; if (e.o.retour) e.passe.fill(0); e.pli.push({ j, l }); ev.push({ t: 'cartes', j, l, q });
    if (!e.mains[j].length) { compteCourse(e, j); ev.push({ t: 'fin', j }); return ev; }
    if (e.mains[j].length === 1) ev.push({ t: 'dernier', j });
    e.tour = suivant(e, j); return ev;
  }
  function compteCourse(e, j) {
    const s = e.mains.map(m => { const n = m.length, max = e.n === 3 && e.o.toutes ? 17 : 13; let v = !e.o.double ? n : n >= max ? n * 3 : n >= 10 ? n * 2 : n; if (e.o.deuxCher) v *= 2 ** m.filter(c => rg(c) === 12).length; return v; });
    s.forEach((v, i) => e.scores[i] += v); e.prec = j; e.resu = { j, s, restes: e.mains.map(m => m.slice()) }; fini(e, true);
  }
  function fini(e, basGagne) {
    e.histo.push({ j: e.resu.j, s: e.resu.s }); e.phase = 'finDonne';
    const b = basGagne ? Math.min(...e.scores) : Math.max(...e.scores), l = suite(e.n).filter(j => e.scores[j] === b);
    if (e.o.donnes ? e.donne >= e.o.donnes : Math.max(...e.scores.map(Math.abs)) >= e.o.limite) if (l.length === 1) { e.phase = 'fin'; e.gagnant = l[0]; }
  }
  const continuer = (e, moi) => { if (e.phase === 'finDonne') distribue(e, moi); };

  /* ----- La course : les adversaires ----- */
  // Découpe une main en paquets à jouer, du plus faible au plus fort
  function decoupe(main, o) {
    let m = main.slice(); const r = [];
    if (m.length >= 5) for (let k = 0; k < 3 && m.length >= 5; k++) {
      const l = combis(m, 5, o); if (!l.length) break;
      let best = null, bv = 1e9; for (const x of l) { const q = lit(x, o), p = {}; m.forEach(c => p[rg(c)] = (p[rg(c)] || 0) + 1); let casse = 0; if (q.k === 's' || q.k === 'c' || q.k === 'x') for (const c of x) if (p[rg(c)] > 1) casse += 2; const v = somme(x) / 10 + casse + (x.some(c => rg(c) === 12) ? 12 : 0) - (q.k === 'f' ? 2 : 0); if (v < bv) { bv = v; best = x; } }
      if (bv > 26) break; r.push(best); m = m.filter(c => !best.includes(c));
    }
    const par = {}; m.forEach(c => (par[rg(c)] ||= []).push(c));
    for (const k in par) { const l = par[k]; if (l.length === 3 && !o.brelan) r.push(l.slice(1), [l[0]]); else if (l.length === 4) r.push(l.slice(0, 2), l.slice(2)); else r.push(l); }
    return r;
  }
  function politique(e, main, table, oblige, voisin1, n) {
    const d = decoupe(main, e.o).map(l => ({ l, q: lit(l, e.o) })).filter(x => x.q);
    if (!table) {
      let l = d; if (oblige >= 0) l = d.filter(x => x.l.includes(oblige));
      if (!l.length) return [oblige >= 0 ? oblige : main[0]];
      if (voisin1) { const m = l.filter(x => x.q.n > 1); if (m.length) l = m; else return [main[main.length - 1]]; }
      return l.sort((a, b) => a.l[0] - b.l[0] - (a.q.n - b.q.n) * 3)[0].l;
    }
    const q = table.q;
    if (q.n === 1 && voisin1) { const c = main[main.length - 1]; return c > q.f ? [c] : null; }
    const s = d.filter(x => bat(x.q, q)).sort((a, b) => a.q.f - b.q.f)[0]; if (s) return s.l;
    if (q.n === 1) { const c = main.find(x => x > q.f && (rg(x) >= 10)); return c !== undefined ? [c] : null; }
    if (main.length < 9) { const l = combis(main, q.n, e.o).map(x => ({ x, q: lit(x, e.o) })).filter(x => bat(x.q, q)).sort((a, b) => a.q.f - b.q.f)[0]; if (l) return l.x; }
    return null;
  }
  function deroule(e, mains, premier, moi) {
    const m = mains.map(x => x.slice()), n = e.n; let t = e.tour, tb = e.table, p = e.passe.slice(), ob = e.oblige, x = premier, k = 0;
    while (k++ < 160) {
      const v1 = e.o.derniere && m[(t + 1) % n].length === 1, l = x ? x.l || null : politique(e, m[t], tb, ob, v1, n); x = null;
      if (l) { m[t] = m[t].filter(c => !l.includes(c)); tb = { q: lit(l, e.o), j: t }; ob = -1; if (e.o.retour) p.fill(0); if (!m[t].length) break; }
      else { if (!tb) break; p[t] = 1; let ok = true; for (let i = 0; i < n; i++) if (i !== tb.j && !p[i]) ok = false; if (ok) { t = tb.j; tb = null; p.fill(0); continue; } }
      do t = (t + 1) % n; while (p[t] && !e.o.retour);
    }
    const c = m.map(z => { const q = z.length; return e.o.double && q >= 10 ? q * 2 : q; }); return somme(c) - c[moi] * n + (m[moi].length ? 0 : 6);
  }
  function doute(e, m) { // à quel point une répartition contredit ce qu'on a vu : passer sur un petit coup laisse penser qu'on n'avait rien au-dessus
    let x = 0; e.refus?.forEach((l, q) => { for (const r of l) { if (r.n > 2 || !m[q].length) continue; const o = m[q].some((c, i) => rg(c) < 11 && (r.n === 1 ? c > r.f && rg(m[q][i - 1] ?? -9) !== rg(c) && rg(m[q][i + 1] ?? -9) !== rg(c) : c > r.f && i && rg(m[q][i - 1]) === rg(c))); if (o) x++; } }); return x;
  }
  function imagine(e, j, fin) { // une répartition possible. Un bon joueur écarte les moins crédibles
    const v = new Set([...e.vus, ...e.mains[j]]), cach = suite(52).filter(c => !v.has(c)); let best = null, bv = 99;
    for (let k = 0; k < (fin ? 4 : 1); k++) { const l = melange(cach.slice(), e), m = e.mains.map((z, q) => q === j ? z.slice() : tri(l.splice(0, z.length))), d = fin ? doute(e, m) : 0; if (d < bv) { bv = d; best = m; } if (!d) break; } return best;
  }
  function evalue(e, m, main, audace = 0) { // note rapide d'un coup : combien de paquets restent, et ce qu'on dépense
    if (m.passe) return -decoupe(main, e.o).length * 10 - 4;
    const r = main.filter(c => !m.l.includes(c)); if (!r.length) return 1e4;
    const dep = m.l.reduce((a, c) => a + (rg(c) === 12 ? (main.length > 7 ? 14 : 6) : Math.max(0, rg(c) - 9) * 2.2), 0), menace = Math.min(...e.mains.filter((_, i) => i !== e.tour).map(x => x.length));
    return -decoupe(r, e.o).length * 10 + m.l.length * 1.5 - dep * (menace < 4 ? .2 : 1 - audace * .35) - (e.table ? 0 : m.l[0] * .12) - rg(m.l[m.l.length - 1]) * .25;
  }
  function naif(e, l) { // un débutant joue sa plus petite carte qui passe, casse ses paires, ou claque un 2 trop tôt
    const x = hasard(e), s = l.filter(m => m.l); if (!s.length) return l[l.length - 1]; const f = m => lit(m.l, e.o).f, n1 = s.filter(m => m.l.length === s[0].l.length).sort((a, b) => f(a) - f(b));
    if (!e.table) { const p = s.filter(m => m.l.length < 5).sort((a, b) => a.l[0] - b.l[0] || b.l.length - a.l.length); return x < .7 ? p[0] : p[entier(e, Math.min(p.length, 6))]; }
    return x < .65 ? n1[0] : x < .8 ? n1[n1.length - 1] : l[l.length - 1];
  }
  function ia(e, n, trait) {
    if (e.phase === 'range') return { r: rangeIA(e.mains[e.tour], n, e) };
    const f = esprit(n, trait), j = e.tour, main = e.mains[j], l = coups(e); if (l.length === 1) return l[0];
    const fin = l.find(m => m.l?.length === main.length); if (fin) return fin; // finir, personne ne l'oublie
    if (hasard(e) < f.flou) return naif(e, l);
    const menace = Math.min(...e.mains.filter((_, i) => i !== j).map(x => x.length)), garde2 = e.table?.q.n === 1 && main.length > 5 && menace > 3 && l.some(m => m.l && rg(m.l[0]) < 12); // pas de 2 gâché quand une carte plus petite suffit
    const tas = garde2 ? decoupe(main, e.o) : [], libre = tas.filter(x => x.length === 1 && x[0] > e.table.q.f && rg(x[0]) < 12).map(x => x[0]).sort((a, b) => a - b)[0], casse = m => libre !== undefined && m.l && m.l[0] > libre && tas.some(x => x.length > 1 && x.length < 4 && x.includes(m.l[0])); // une paire ne se casse pas quand une carte seule et plus petite passe
    const h = l.filter(m => !(garde2 && m.l && rg(m.l[0]) === 12) && !casse(m)).map(m => ({ m, v: evalue(e, m, main, f.audace) + (n < 2 ? hasard(e) * 9 : 0) })).sort((a, b) => b.v - a.v);
    if (!f.essais || h[0].v > 9e3) return h[0].m;
    const c = h.slice(0, n > 3 ? 7 : 5); if (e.table && !c.some(x => x.m.passe)) c.push(h.find(x => x.m.passe));
    const tot = c.map(() => 0), N = Math.round(f.essais * .8), t0 = montre(); let k = 0;
    for (; k < N && montre() - t0 < BUDGET; k++) { const w = imagine(e, j, n > 2); c.forEach((x, i) => tot[i] += deroule(e, w, x.m, j)); }
    let b = 0; tot.forEach((v, i) => { if (v / k + c[i].v * .08 > tot[b] / k + c[b].v * .08) b = i; }); return c[b].m;
  }
  function conseil(e) {
    if (e.phase === 'range') return { m: { r: rangeIA(e.mains[0], 4, copie(e)) }, x: 'Voilà comment je les rangerais.' };
    const m = aPart(ia)({ ...copie(e), g: derive(e.g, 77) }, 4), main = e.mains[e.tour];
    if (m.passe) return { m, x: 'Garde tes grosses cartes, laisse passer.' }; const n = m.l.length;
    return { m, x: n === main.length ? 'Tu peux finir maintenant !' : !e.table && n === 5 ? 'Cinq cartes d\'un coup, ça vide la main.' : !e.table ? 'Sors tes petites cartes pendant que tu as la main.' : rg(m.l[n - 1]) >= 11 ? 'Reprends la main, c\'est le moment.' : 'Ça passe et ça coûte peu.' };
  }

  /* ----- Le treize : trois rangées, 3 cartes devant, 5 au milieu, 5 au fond ----- */
  const vp = c => (rg(c) + 1) % 13; // rang de poker : 2 = 0 ... as = 12
  const COMB = { };
  const NP = ['Hauteur', 'Paire', 'Double paire', 'Brelan', 'Suite', 'Couleur', 'Full', 'Carré', 'Quinte flush'];
  function poker(l) { // { g: genre 0 à 8, f: force comparable }
    const n = l.length, cpt = Array(13).fill(0); let s = -1, coul = n === 5; for (const c of l) { cpt[vp(c)]++; if (s < 0) s = cc(c); else if (cc(c) !== s) coul = false; }
    let q = 0, t = 0, p = 0; const o = []; for (let k = 4; k > 0; k--) for (let v = 12; v >= 0; v--) if (cpt[v] === k) { o.push(v); if (k === 4) q++; if (k === 3) t++; if (k === 2) p++; }
    let st = -1; if (n === 5 && o.length === 5) { if (o[0] - o[4] === 4) st = o[0]; else if (o[0] === 12 && o[1] === 3) st = 3; }
    const g = st >= 0 && coul ? 8 : q ? 7 : t && p ? 6 : coul ? 5 : st >= 0 ? 4 : t ? 3 : p === 2 ? 2 : p ? 1 : 0;
    let f = g; if (st >= 0) { f = f * 13 + st; for (let i = 1; i < 5; i++) f *= 13; } else for (let i = 0; i < 5; i++) f = f * 13 + (o[i] === undefined ? 0 : o[i] + (n === 3 ? 0 : 0)); return { g, f };
  }
  const correct = r => { const [a, b, c] = r.map(poker); return a.f <= b.f && b.f <= c.f; };
  const prime = (r, i) => { const g = poker(r).g; return i === 0 ? (g === 3 ? 2 : 0) : i === 1 ? ({ 6: 1, 7: 7, 8: 9 }[g] || 0) : ({ 7: 3, 8: 4 }[g] || 0); };
  function idx(k) { if (COMB[k]) return COMB[k]; const r = [], f = (a, l) => { if (l.length === k) { r.push(l); return; } for (let i = a; i < 13; i++) f(i + 1, [...l, i]); }; f(0, []); return COMB[k] = r; }
  // Chance de gagner chaque rangée selon la main, table calée sur des donnes simulées
  const CH = [[[.08, .52], [.5, .93], [1, 1], [.97, 1]], [[.01, .1], [.08, .42], [.4, .68], [.66, .8], [.78, .88], [.86, .95], [.95, .99], [1, 1], [1, 1]], [[0, .01], [.01, .06], [.06, .2], [.2, .3], [.28, .47], [.45, .7], [.68, .92], [.93, .98], [.98, 1]]];
  const chance = (p, i) => { const [a, b] = CH[i][p.g] || [1, 1], x = Math.floor(p.f / 28561) % 13; return a + (b - a) * (x / 12); };
  function rangeIA(main, n, e) {
    const cinq = idx(5), v5 = cinq.map(l => poker(l.map(i => main[i]))), mq = cinq.map(l => l.reduce((a, i) => a | 1 << i, 0));
    let best = null, bv = -1e9; const ordre = suite(cinq.length).filter(i => n > 1 || v5[i].g > 0 || hasard(e) < .2);
    for (const i of ordre) { // fond
      const cf = chance(v5[i], 2) + (e.o.bonus ? ({ 7: 3, 8: 4 }[v5[i].g] || 0) / 3 : 0); if (cf + 2 < bv && n < 3) continue;
      for (let k = 0; k < cinq.length; k++) if (!(mq[i] & mq[k]) && v5[k].f <= v5[i].f) {
        const cm = chance(v5[k], 1) + (e.o.bonus ? ({ 6: 1, 7: 7, 8: 9 }[v5[k].g] || 0) / 3 : 0); if (cf + cm + 1.7 < bv) continue;
        const d = []; for (let z = 0; z < 13; z++) if (!((mq[i] | mq[k]) >> z & 1)) d.push(main[z]);
        const p = poker(d); if (p.f > v5[k].f) continue;
        const cd = chance(p, 0) + (e.o.bonus && p.g === 3 ? .7 : 0);
        const v = (n < 2 ? cf * 1.6 + cm * .7 + cd * .3 : cf + cm + cd + (n > 2 ? cf * cm * cd * 1 : 0)) + (n < 3 ? hasard(e) * (3 - n) * .22 : 0);
        if (v > bv) { bv = v; best = [d, cinq[k].map(z => main[z]), cinq[i].map(z => main[z])]; }
      }
    }
    if (!best) { const m = main.slice().sort((a, b) => vp(b) - vp(a)); return rangeIA(m, 4, e); }
    return best.map(r => r.slice().sort((a, b) => vp(b) - vp(a) || cc(b) - cc(a)));
  }
  const dragon = m => new Set(m.map(rg)).size === 13;
  function compteTreize(e) {
    const n = e.n, s = Array(n).fill(0), ok = e.rangs.map((r, j) => dragon(e.mains[j]) || correct(r)), duels = [];
    const pk = e.rangs.map(r => r.map(poker)), pr = e.rangs.map((r, j) => ok[j] && e.o.bonus ? somme(r.map(prime)) : 0);
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      let v = 0; const l = [0, 0, 0], da = dragon(e.mains[a]), db = dragon(e.mains[b]);
      if (da !== db) v = da ? 13 : -13; else if (!ok[a] && !ok[b]) v = 0; else if (!ok[a] || !ok[b]) { v = ok[a] ? 6 : -6; l.fill(ok[a] ? 1 : -1); }
      else { for (let i = 0; i < 3; i++) l[i] = Math.sign(pk[a][i].f - pk[b][i].f); v = somme(l); if (Math.abs(v) === 3 && e.o.bonus) v *= 2; }
      v += pr[a] - pr[b]; s[a] += v; s[b] -= v; duels.push({ a, b, l, v });
    }
    s.forEach((v, i) => e.scores[i] += v); const m = Math.max(...s);
    e.resu = { s, ok, duels, noms: pk.map(x => x.map(y => NP[y.g])), j: s.indexOf(m), dragon: suite(n).filter(j => dragon(e.mains[j])) }; fini(e, false);
  }
  return { gestes, R, NOMS, NP, rg, cc, lit, bat, combis, nouvelle, coups, joue, ia: aPart(ia), conseil, continuer, valide, nomC, poker, correct, prime, vp, rangeIA, decoupe, alerte, dragon };
})();
const JEUX = { belote: BEL, domino: DOM, chinois: CHI };
