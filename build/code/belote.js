/* ---------- Belote : classique et contrée ---------- */
// Une carte = couleur * 8 + rang. Couleurs : 0 carreau, 1 trèfle, 2 cœur, 3 pique. Rangs : 7 8 9 10 V D R A.
const BEL = (() => {
  const R = ['7', '8', '9', '10', 'V', 'D', 'R', 'A'];
  const PA = [0, 0, 14, 10, 20, 3, 4, 11], FA = [0, 1, 6, 4, 7, 2, 3, 5]; // atout : points et force
  const PN = [0, 0, 0, 10, 2, 3, 4, 11], FN = [0, 1, 2, 6, 3, 4, 5, 7];   // hors atout
  const PS = [0, 0, 0, 10, 2, 3, 4, 19];                                  // sans atout
  const PT = [0, 0, 9, 5, 14, 1, 3, 6];                                   // tout atout
  const SA = 4, TA = 5;
  const cc = c => c >> 3, rg = c => c & 7;
  const estA = (c, a) => a === TA || cc(c) === a;
  const pts = (c, a) => a === SA ? PS[rg(c)] : a === TA ? PT[rg(c)] : cc(c) === a ? PA[rg(c)] : PN[rg(c)];
  // Force d'une carte dans un pli entamé par la couleur d
  const force = (c, a, d) => estA(c, a) && (a !== TA || cc(c) === d) ? 100 + FA[rg(c)] : cc(c) === d ? FN[rg(c)] : -1;
  const maitre = (pli, a) => { if (!pli.length) return -1; const d = cc(pli[0].c); let m = 0; for (let i = 1; i < pli.length; i++) if (force(pli[i].c, a, d) > force(pli[m].c, a, d)) m = i; return m; };

  function jouables(main, pli, a, j, o) {
    if (!pli.length) return main.slice();
    const d = cc(pli[0].c), m = pli[maitre(pli, a)], fm = force(m.c, a, d);
    const suit = main.filter(c => cc(c) === d);
    if (suit.length) {
      if (!estA(suit[0], a)) return suit;
      const sup = suit.filter(c => force(c, a, d) > fm);
      return sup.length ? sup : suit;
    }
    if (a >= SA) return main.slice();
    const at = main.filter(c => cc(c) === a);
    if (!at.length) return main.slice();
    if (m.j % 2 === j % 2 && o.defausseLibre) return main.slice();
    const sup = at.filter(c => force(c, a, d) > fm);
    return sup.length ? sup : o.pisser ? main.slice() : at;
  }

  // Annonces d'une main : suites et carrés
  function annonces(main, a) {
    const r = [];
    for (const k of [4, 2, 7, 3, 6, 5]) if (main.filter(c => rg(c) === k).length === 4) r.push({ t: 'carre', k, v: k === 4 ? 200 : k === 2 ? 150 : 100, f: 5000 + [4, 2, 7, 3, 6, 5].indexOf(k) * -10, nom: 'Carré de ' + { 4: 'valets', 2: 'neufs', 7: 'as', 3: 'dix', 6: 'rois', 5: 'dames' }[k] });
    const pris = new Set(r.map(x => x.k));
    for (let c = 0; c < 4; c++) {
      let n = 0;
      for (let k = 0; k <= 8; k++) {
        if (k < 8 && main.includes(c * 8 + k) && !pris.has(k)) { n++; continue; }
        if (n >= 3) { const v = n >= 5 ? 100 : n === 4 ? 50 : 20; r.push({ t: 'suite', v, h: k - 1, c, n: Math.min(n, 5), f: v * 10 + (k - 1) * 2 + (c === a ? 1 : 0), nom: n >= 5 ? 'Cent' : n === 4 ? 'Cinquante' : 'Tierce' }); }
        n = 0;
      }
    }
    return r;
  }

  const DEF = { contree: false, annonces: true, defausseLibre: true, pisser: false, cible: 501, donnes: 0, sansTout: true, litige: true };
  const suivant = j => (j + 1) % 4;

  function nouvelle(o, graine) {
    const e = { jeu: 'belote', o: { ...DEF, ...o }, g: graine | 0, n: 4, scores: [0, 0], donne: 0, donneur: 3, reserve: 0, histo: [] };
    if (o.depart) e.scores = o.depart.slice();
    e.donneur = Math.floor(hasard(e) * 4);
    distribue(e); return e;
  }
  function distribue(e) {
    const p = melange(suite(32), e);
    e.donne++; e.donneur = suivant(e.donneur);
    e.pli = []; e.plis = [0, 0]; e.pts = [0, 0]; e.vus = []; e.vides = [0, 1, 2, 3].map(() => [0, 0, 0, 0]); e.plafond = [99, 99, 99, 99];
    e.ann = [[], [], [], []]; e.annE = [0, 0]; e.bel = -1; e.belDit = 0; e.dernier = null; e.nbPlis = 0;
    e.preneur = -1; e.atout = -1; e.contrat = null; e.passes = 0; e.tour = suivant(e.donneur); e.resu = null;
    if (e.o.contree) { e.mains = [0, 1, 2, 3].map(i => p.slice(i * 8, i * 8 + 8)); e.phase = 'encheres'; e.dits = []; e.mult = 1; }
    else { e.mains = [0, 1, 2, 3].map(i => p.slice(i * 5, i * 5 + 5)); e.retourne = p[20]; e.talon = p.slice(21); e.phase = 'prise1'; e.dits = []; }
  }
  function lance(e) { // la donne commence vraiment
    e.phase = 'jeu'; e.tour = suivant(e.donneur);
    if (e.atout < 4) for (let j = 0; j < 4; j++) if (e.mains[j].includes(e.atout * 8 + 5) && e.mains[j].includes(e.atout * 8 + 6)) e.bel = j;
    if (e.o.annonces && e.atout !== SA) {
      const l = e.mains.map(m => annonces(m, e.atout)); let best = null;
      for (let i = 0; i < 4; i++) { const j = (suivant(e.donneur) + i) % 4; for (const x of l[j]) if (!best || x.f > best.f) best = { ...x, j }; }
      if (best) { const q = best.j % 2; for (const j of [q, q + 2]) { e.ann[j] = l[j]; e.annE[q] += somme(l[j].map(x => x.v)); } }
    }
  }
  function coups(e) {
    if (e.phase === 'prise1') return [{ passe: 1 }, { prend: cc(e.retourne) }];
    if (e.phase === 'prise2') return [{ passe: 1 }, ...[0, 1, 2, 3].filter(c => c !== cc(e.retourne)).map(c => ({ prend: c }))];
    if (e.phase === 'encheres') {
      const r = [{ passe: 1 }], k = e.contrat, adv = k && k.j % 2 !== e.tour % 2;
      if (e.mult === 1) for (const v of [80, 90, 100, 110, 120, 130, 140, 150, 160, 250]) if (!k || v > k.v) for (let c = 0; c < (e.o.sansTout ? 6 : 4); c++) r.push({ v, c });
      if (k && adv && e.mult === 1) r.push({ coinche: 1 });
      if (k && !adv && e.mult === 2) r.push({ surcoinche: 1 });
      return r;
    }
    if (e.phase === 'jeu') return jouables(e.mains[e.tour], e.pli, e.atout, e.tour, e.o).map(c => ({ c }));
    return [];
  }
  function joue(e, m) {
    const j = e.tour, ev = [];
    if (e.phase === 'prise1' || e.phase === 'prise2') {
      if (m.passe) {
        ev.push({ t: 'dit', j, x: e.phase === 'prise1' ? 'Passe' : 'Deux' }); e.dits.push({ j, passe: 1 }); e.tour = suivant(j);
        if (++e.passes === 4) { e.passes = 0; if (e.phase === 'prise1') { e.phase = 'prise2'; e.dits = []; } else { ev.push({ t: 'redonne' }); distribue(e); } }
        return ev;
      }
      e.preneur = j; e.atout = m.prend; ev.push({ t: 'dit', j, x: 'Je prends', atout: m.prend, fort: 1 });
      e.mains[j].push(e.retourne); let t = e.talon;
      for (let i = 0; i < 4; i++) { const q = (suivant(e.donneur) + i) % 4; const nb = 8 - e.mains[q].length; e.mains[q].push(...t.slice(0, nb)); t = t.slice(nb); }
      e.talon = []; lance(e); ev.push({ t: 'atout', a: e.atout, j }); return ev;
    }
    if (e.phase === 'encheres') {
      e.tour = suivant(j);
      if (m.passe) { e.dits.push({ j, passe: 1 }); ev.push({ t: 'dit', j, x: 'Passe' }); e.passes++; }
      else if (m.coinche) { e.mult = 2; e.coincheur = j; e.passes = 0; e.dits.push({ j, x: 'Coinche' }); ev.push({ t: 'dit', j, x: 'Coinche !', fort: 1 }); }
      else if (m.surcoinche) { e.mult = 4; e.passes = 3; e.dits.push({ j, x: 'Surcoinche' }); ev.push({ t: 'dit', j, x: 'Surcoinche !', fort: 1 }); }
      else { e.contrat = { j, v: m.v, c: m.c }; e.passes = 0; e.dits.push({ j, v: m.v, c: m.c }); ev.push({ t: 'dit', j, x: m.v === 250 ? 'Capot' : String(m.v), atout: m.c, fort: 1 }); }
      if (e.contrat && e.passes >= 3) { e.preneur = e.contrat.j; e.atout = e.contrat.c; lance(e); ev.push({ t: 'atout', a: e.atout, j: e.preneur }); }
      else if (!e.contrat && e.passes >= 4) { ev.push({ t: 'redonne' }); distribue(e); }
      return ev;
    }
    // Une carte
    const c = m.c, d = e.pli.length ? cc(e.pli[0].c) : cc(c);
    if (e.pli.length) {
      const fm = force(e.pli[maitre(e.pli, e.atout)].c, e.atout, d), pm = e.pli[maitre(e.pli, e.atout)].j;
      if (cc(c) !== d) { e.vides[j][d] = 1; if (e.atout < 4 && cc(c) !== e.atout && !(e.o.pisser || (pm % 2 === j % 2 && e.o.defausseLibre))) e.vides[j][e.atout] = 1; }
      if (estA(c, e.atout) && force(c, e.atout, d) < fm && e.atout < 4) e.plafond[j] = Math.min(e.plafond[j], fm - 100);
    }
    e.mains[j].splice(e.mains[j].indexOf(c), 1); e.pli.push({ j, c }); e.vus.push(c); ev.push({ t: 'carte', j, c });
    if (e.nbPlis === 0 && e.ann[j].length) ev.push({ t: 'annonce', j, l: e.ann[j] });
    if (j === e.bel && cc(c) === e.atout && (rg(c) === 5 || rg(c) === 6)) { e.belDit++; ev.push({ t: 'dit', j, x: e.belDit === 1 ? 'Belote' : 'Rebelote', fort: 1 }); }
    if (e.pli.length < 4) { e.tour = suivant(j); return ev; }
    const g = e.pli[maitre(e.pli, e.atout)].j; e.nbPlis++;
    const v = somme(e.pli.map(x => pts(x.c, e.atout))) + (e.nbPlis === 8 ? 10 : 0);
    e.pts[g % 2] += v; e.plis[g % 2]++; e.dernier = e.pli; e.pli = []; e.tour = g; ev.push({ t: 'pli', j: g, v, l: e.dernier });
    if (e.nbPlis === 8) { compte(e); ev.push({ t: 'fin' }); }
    return ev;
  }
  function compte(e) {
    const a = e.preneur % 2, d = 1 - a, p = e.pts.slice(), b = [0, 0]; if (e.bel >= 0) b[e.bel % 2] = 20;
    const an = e.annE.slice(), capot = e.plis[0] === 8 ? 0 : e.plis[1] === 8 ? 1 : -1;
    if (capot >= 0) { p[capot] = 252; p[1 - capot] = 0; }
    const tot = [0, 1].map(q => p[q] + b[q] + (capot >= 0 && capot !== q ? 0 : an[q])), s = [0, 0]; let etat;
    if (e.o.contree) {
      const k = e.contrat, ok = k.v === 250 ? e.plis[a] === 8 : tot[a] >= k.v && (tot[a] > tot[d]);
      etat = ok ? 'fait' : 'dedans';
      if (e.mult > 1) { s[ok ? a : d] = (k.v + 160) * e.mult + an[0] + an[1]; s[a] += b[a]; s[d] += b[d]; }
      else if (ok) { s[a] = tot[a] + k.v; s[d] = tot[d]; }
      else { s[d] = 160 + k.v + an[0] + an[1] + b[d]; s[a] = b[a]; }
    } else if (tot[a] > tot[d]) { s[a] = tot[a]; s[d] = tot[d]; etat = 'fait'; s[a] += e.reserve; e.reserve = 0; }
    else if (tot[a] === tot[d] && e.o.litige) { s[d] = tot[d]; e.reserve += tot[a]; etat = 'litige'; }
    else { s[d] = (capot === d ? 252 : 162) + an[0] + an[1] + b[d] + e.reserve; s[a] = b[a]; e.reserve = 0; etat = 'dedans'; }
    e.scores[0] += s[0]; e.scores[1] += s[1];
    e.resu = { etat, capot, s, pts: tot, a, bel: b, an }; e.histo.push({ s, etat, capot, a }); e.phase = 'finDonne';
    const fini = e.o.donnes ? e.donne >= e.o.donnes && e.scores[0] !== e.scores[1] : Math.max(...e.scores) >= e.o.cible && e.scores[0] !== e.scores[1];
    if (fini) { e.phase = 'fin'; e.gagnant = e.scores[0] > e.scores[1] ? 0 : 1; }
  }
  const continuer = e => { if (e.phase === 'finDonne') distribue(e); };

  /* ----- Les adversaires ----- */
  // Valeur d'une main pour un atout donné, calée par simulation (voir tests/calage.js)
  function vaut(main, a) {
    let v = 0;
    if (a === SA) { for (let c = 0; c < 4; c++) { const l = main.filter(x => cc(x) === c), as = l.some(x => rg(x) === 7), dix = l.some(x => rg(x) === 3); v += (as ? 24 : 0) + (dix ? (as ? 16 : l.length > 1 ? 7 : 1) : 0) + (as && dix && l.length > 3 ? 8 : 0); } return v; }
    if (a === TA) { for (let c = 0; c < 4; c++) { const l = main.filter(x => cc(x) === c), va = l.some(x => rg(x) === 4), n = l.some(x => rg(x) === 2); v += (va ? 24 : 0) + (n ? (va ? 16 : l.length > 1 ? 8 : 1) : 0) + (va && n && l.length > 2 ? 6 : 0); } return v; }
    const at = main.filter(c => cc(c) === a);
    for (const c of at) v += [6, 6, 17, 9, 24, 7, 7, 11][rg(c)];
    if (at.some(c => rg(c) === 5) && at.some(c => rg(c) === 6)) v += 14;
    for (let c = 0; c < 4; c++) if (c !== a) {
      const l = main.filter(x => cc(x) === c).map(rg);
      if (l.includes(7)) v += 13; if (l.includes(3)) v += l.includes(7) ? 10 : l.length > 1 ? 4 : 0;
      if (at.length > 1 && l.length < 2) v += l.length ? 3 : 7;
    }
    return v;
  }
  function politique(main, pli, a, j, o, vus, prenEq) { // coup rapide et raisonnable
    const l = jouables(main, pli, a, j, o); if (l.length === 1) return l[0];
    const p = c => pts(c, a);
    const reste = c => { const f = estA(c, a) ? FA : FN, s = cc(c); for (let k = 0; k < 8; k++) { const x = s * 8 + k; if (f[k] > f[rg(c)] && !vus.includes(x) && !main.includes(x)) return false; } return true; }; // carte maîtresse ?
    if (!pli.length) {
      if (a < 4 && prenEq === j % 2) {
        const at = l.filter(c => cc(c) === a); let dehors = 0; for (let k = 0; k < 8; k++) if (!vus.includes(a * 8 + k) && !main.includes(a * 8 + k)) dehors++;
        if (at.length && dehors) { const m = at.filter(reste); if (m.length) return m.sort((x, y) => p(y) - p(x))[0]; if (at.length > 2) return at.sort((x, y) => p(x) - p(y))[0]; }
      }
      const m = l.filter(c => (a >= SA || cc(c) !== a) && reste(c)); if (m.length) return m.sort((x, y) => p(y) - p(x))[0];
      const h = l.filter(c => a >= SA || cc(c) !== a), q = h.length ? h : l;
      return q.sort((x, y) => p(x) - p(y) || main.filter(z => cc(z) === cc(x)).length - main.filter(z => cc(z) === cc(y)).length)[0];
    }
    const d = cc(pli[0].c), m = pli[maitre(pli, a)], fm = force(m.c, a, d), der = pli.length === 3, ami = m.j % 2 === j % 2;
    const bas = () => l.slice().sort((x, y) => (p(x) + (estA(x, a) && a < 4 ? 6 : 0)) - (p(y) + (estA(y, a) && a < 4 ? 6 : 0)))[0];
    const haut = () => { const h = l.filter(c => a >= SA || cc(c) !== a); return (h.length ? h : l).slice().sort((x, y) => p(y) - p(x) || FN[rg(x)] - FN[rg(y)])[0]; };
    if (ami && (der || reste(m.c) || fm >= 104)) { const x = haut(); return estA(x, a) && a < 4 && cc(x) !== d ? bas() : x; }
    const g = l.filter(c => force(c, a, d) > fm);
    if (g.length) {
      if (der) return g.sort((x, y) => (estA(x, a) && a < 4 ? 50 : 0) - (estA(y, a) && a < 4 ? 50 : 0) || p(y) - p(x))[0];
      const s = g.filter(c => estA(c, a) || reste(c)); if (s.length) return s.sort((x, y) => (estA(x, a) ? p(x) : -p(x)) - (estA(y, a) ? p(y) : -p(y)))[0];
    }
    return bas();
  }
  function imagine(e, j) { // une répartition possible des cartes cachées
    const cach = []; for (let c = 0; c < 32; c++) if (!e.vus.includes(c) && !e.mains[j].includes(c)) cach.push(c);
    const autres = [0, 1, 2, 3].filter(q => q !== j), nb = {}; autres.forEach(q => nb[q] = e.mains[q].length);
    for (let k = 0; k < 24; k++) {
      const m = [[], [], [], []]; m[j] = e.mains[j].slice(); let ok = true;
      const l = melange(cach.slice(), e), poss = c => autres.filter(q => m[q].length < nb[q] && (k > 20 || (!e.vides[q][cc(c)] && !(cc(c) === e.atout && FA[rg(c)] > e.plafond[q]))));
      if (!e.o.contree && e.retourne !== undefined && e.preneur !== j && l.includes(e.retourne) && nb[e.preneur] > 0) { m[e.preneur].push(e.retourne); l.splice(l.indexOf(e.retourne), 1); }
      l.sort((x, y) => autres.filter(q => !e.vides[q][cc(x)]).length - autres.filter(q => !e.vides[q][cc(y)]).length);
      for (const c of l) { const q = poss(c); if (!q.length) { ok = false; break; } m[q[Math.floor(hasard(e) * q.length)]].push(c); }
      if (ok) return m;
    }
    return null;
  }
  function deroule(e, mains, premier) { // joue la donne jusqu'au bout avec la politique rapide
    const a = e.atout, m = mains.map(x => x.slice()), pli = e.pli.slice(), vus = e.vus.slice(), p = e.pts.slice(), pl = e.plis.slice(); let t = e.tour, n = e.nbPlis, c = premier;
    while (n < 8) {
      if (c === null) c = politique(m[t], pli, a, t, e.o, vus, e.preneur % 2);
      m[t].splice(m[t].indexOf(c), 1); pli.push({ j: t, c }); vus.push(c); c = null;
      if (pli.length < 4) { t = suivant(t); continue; }
      const g = pli[maitre(pli, a)].j; n++; p[g % 2] += somme(pli.map(x => pts(x.c, a))) + (n === 8 ? 10 : 0); pl[g % 2]++; t = g; pli.length = 0;
    }
    if (pl[0] === 8) p[0] = 252; if (pl[1] === 8) p[1] = 252; return p;
  }
  const seuil = e => e.phase === 'prise1' ? 62 : 58;
  // Points espérés avec cet atout, pour les enchères
  const espere = (main, a) => a >= SA ? 38 + vaut(main, a) * .98 : 34 + vaut(main, a) * .95;
  function ia(e, n) {
    const f = FORCES[n], j = e.tour, l = coups(e), main = e.mains[j];
    if (e.phase === 'prise1') { const x = main.concat(e.retourne), v = vaut(x, cc(e.retourne)) + (hasard(e) - .5) * (30 - n * 6); return v > seuil(e) ? l[1] : l[0]; }
    if (e.phase === 'prise2') { let b = l[0], bv = seuil(e); for (const m of l.slice(1)) { const v = vaut(main.concat(e.retourne), m.prend) + (hasard(e) - .5) * (30 - n * 6); if (v > bv) { bv = v; b = m; } } return b; }
    if (e.phase === 'encheres') return iaEnchere(e, n, l);
    if (l.length === 1) return l[0];
    if (hasard(e) < f.flou) return l[Math.floor(hasard(e) * l.length)];
    const rapide = { c: politique(main, e.pli, e.atout, j, e.o, e.vus, e.preneur % 2) };
    return f.essais ? cherche(e, f.essais) || rapide : rapide;
  }
  function cherche(e, essais) {
    const j = e.tour, l = coups(e), q = j % 2, tot = l.map(() => 0); let k = 0;
    const an = e.annE, b = [0, 0]; if (e.bel >= 0) b[e.bel % 2] = 20;
    for (; k < essais; k++) {
      const m = imagine(e, j); if (!m) break;
      l.forEach((x, i) => {
        const p = deroule(e, m, x.c), a = e.preneur % 2, ta = p[a] + b[a] + an[a], td = p[1 - a] + b[1 - a] + an[1 - a];
        const but = e.o.contree ? e.contrat.v : td + 1, ok = ta >= but && ta > td, s = ta - td + (ok ? 90 : -90) * (e.mult || 1);
        tot[i] += q === a ? s : -s;
      });
    }
    if (!k) return null; let b2 = 0; tot.forEach((v, i) => { if (v > tot[b2] + 1e-9) b2 = i; }); return l[b2];
  }
  function iaEnchere(e, n, l) {
    const j = e.tour, main = e.mains[j], k = e.contrat, ami = k && k.j === (j + 2) % 4, br = (hasard(e) - .5) * (34 - n * 7);
    let best = -1, bv = 0;
    for (let c = 0; c < (e.o.sansTout ? 6 : 4); c++) { const v = espere(main, c) + (ami && k.c === c ? 22 : 0); if (v > bv) { bv = v; best = c; } }
    bv += br;
    if (k && !ami && e.mult === 1 && l.some(x => x.coinche)) { const def = 162 - espere(main, k.c) * .55 - 20; if (k.v > def + 34 + (hasard(e) * 20) && k.v >= 100) return { coinche: 1 }; }
    if (e.mult > 1) return { passe: 1 };
    const max = Math.floor((bv - 6) / 10) * 10; if (max < 80 || (ami && k.c === best && max < k.v + 10)) return { passe: 1 };
    if (ami && k.c !== best && max < k.v + 20) return { passe: 1 };
    const v = !k ? Math.min(max, 80 + (max >= 110 ? 20 : max >= 100 ? 10 : 0)) : k.v + 10;
    return v <= Math.min(max, 160) && l.some(x => x.v === v && x.c === best) ? { v, c: best } : { passe: 1 };
  }
  // Conseil soufflé au joueur : le meilleur coup et sa raison
  function conseil(e) {
    const m = ia({ ...copie(e), g: e.g ^ 77 }, 4), a = e.atout;
    if (e.phase !== 'jeu') return { m, x: m.passe ? 'Ta main est trop courte, laisse parler les autres.' : m.coinche ? 'Leur contrat a l\'air trop haut pour eux.' : 'Tu as les cartes pour, vas-y.' };
    const d = e.pli.length ? cc(e.pli[0].c) : -1, mt = e.pli.length ? e.pli[maitre(e.pli, a)] : null;
    let x = 'C\'est ce qui rapporte le plus en moyenne.';
    if (!mt) x = estA(m.c, a) ? 'Fais tomber les atouts.' : pts(m.c, a) >= 10 ? 'Encaisse avant que ça coupe.' : 'Petite carte, garde tes forces.';
    else if (force(m.c, a, d) > force(mt.c, a, d)) x = mt.j % 2 ? 'Tu peux prendre ce pli.' : 'Prends la main à ton partenaire, tu en as besoin.';
    else x = mt.j % 2 === 0 ? (pts(m.c, a) >= 4 ? 'Ton partenaire est maître, donne des points.' : 'Ton partenaire est maître, garde tes grosses cartes.') : 'Ce pli est pour eux, lâche le moins possible.';
    return { m, x };
  }
  return { R, SA, TA, cc, rg, pts, force, maitre, jouables, annonces, nouvelle, coups, joue, ia, conseil, continuer, vaut, espere, FA, FN, estA };
})();
