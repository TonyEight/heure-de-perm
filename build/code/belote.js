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

  const DEF = { contree: false, annonces: true, defausseLibre: true, pisser: false, cible: 501, donnes: 0, sansTout: true, litige: true, melange: 'table' };
  const suivant = j => (j + 1) % 4;

  function nouvelle(o, graine) {
    const e = { jeu: 'belote', o: { ...DEF, ...o }, g: semence(graine), n: 4, scores: [0, 0], donne: 0, donneur: 3, reserve: 0, histo: [] };
    if (o.depart) e.scores = o.depart.slice();
    e.donneur = entier(e, 4);
    distribue(e); return e;
  }
  const gestes = e => { const d = suivant(e.donneur); return { donneur: d, coupeur: (d + 3) % 4 }; }; // qui bat et donne la prochaine fois, et qui coupe juste avant
  function ramasseTout(e) { // le paquet tel qu'il est rassemblé après la donne, du dessus vers le dessous
    const t = e.tas; if (t && t[0].length + t[1].length === 8) { // chaque équipe a empilé ses plis, le dernier est dessus
      const pile = q => t[q].slice().reverse().flatMap(l => { const x = hasard(e), k = 1 + entier(e, 3); return x < .7 ? l : x < .9 ? l.slice(k).concat(l.slice(0, k)) : l.slice().reverse(); }), q = entier(e, 2); return [...pile(q), ...pile(1 - q)];
    }
    if (e.mains && !e.vus.length) { const l = [...(e.retourne !== undefined && e.talon?.length ? [e.retourne] : []), ...[1, 2, 3, 4].flatMap(i => e.mains[(e.donneur + i) % 4].slice().sort((a, b) => a - b)), ...(e.talon || [])]; if (l.length === 32) return l; } // personne n'a pris : les mains sont rendues triées
    return melange(suite(32), e);
  }
  function distribue(e, moi = {}) { // moi : { coupe: 0 à 1, bat: façon } quand le joueur fait le geste lui-même
    const d = gestes(e), neuf = !e.donne, r = neuf ? rebat(suite(32), e, 'parfait') : rebat(e.o.melange === 'parfait' ? suite(32) : ramasseTout(e), e, e.o.melange, moi.bat || e.o.mains?.[d.donneur], moi.coupe), p = r.p;
    e.geste = { ...d, fois: r.fois, riffle: r.riffle, neuf }; e.brume = tire32(e); e.tas = [[], []]; e.appel = [-1, -1, -1, -1];
    e.donne++; e.donneur = d.donneur;
    e.pli = []; e.plis = [0, 0]; e.pts = [0, 0]; e.vus = []; e.vides = [0, 1, 2, 3].map(() => [0, 0, 0, 0]); e.plafond = [99, 99, 99, 99];
    e.ann = [[], [], [], []]; e.annE = [0, 0]; e.bel = -1; e.belDit = 0; e.dernier = null; e.nbPlis = 0;
    e.preneur = -1; e.atout = -1; e.contrat = null; e.passes = 0; e.tour = suivant(e.donneur); e.resu = null;
    const x = donne(p, 4, e.tour, e.o.contree ? [3, 2, 3] : [3, 2]); e.mains = x.mains;
    if (e.o.contree) { e.phase = 'encheres'; e.dits = []; e.mult = 1; }
    else { e.retourne = x.reste[0]; e.talon = x.reste.slice(1); e.phase = 'prise1'; e.dits = []; }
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
      if (cc(c) !== d && cc(c) !== e.atout && (rg(c) < 3 || rg(c) === 7) && pm % 2 === j % 2 && e.mains[j].length > 2 && e.appel && e.appel[j] < 0) e.appel[j] = cc(c); // un appel : petite carte défaussée quand le partenaire tient le pli, elle montre l'as. L'as défaussé montre le dix
      if (estA(c, e.atout) && force(c, e.atout, d) < fm && e.atout < 4) e.plafond[j] = Math.min(e.plafond[j], fm - 100);
    }
    e.mains[j].splice(e.mains[j].indexOf(c), 1); e.pli.push({ j, c }); e.vus.push(c); ev.push({ t: 'carte', j, c });
    if (e.nbPlis === 0 && e.ann[j].length) ev.push({ t: 'annonce', j, l: e.ann[j] });
    if (j === e.bel && cc(c) === e.atout && (rg(c) === 5 || rg(c) === 6)) { e.belDit++; ev.push({ t: 'dit', j, x: e.belDit === 1 ? 'Belote' : 'Rebelote', fort: 1 }); }
    if (e.pli.length < 4) { e.tour = suivant(j); return ev; }
    const g = e.pli[maitre(e.pli, e.atout)].j; e.nbPlis++;
    const v = somme(e.pli.map(x => pts(x.c, e.atout))) + (e.nbPlis === 8 ? 10 : 0);
    e.pts[g % 2] += v; e.plis[g % 2]++; e.dernier = e.pli; (e.tas ||= [[], []])[g % 2].push(e.pli.map(x => x.c)); e.pli = []; e.tour = g; ev.push({ t: 'pli', j: g, v, l: e.dernier });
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
    else if (tot[a] === tot[d] && e.o.litige) { s[d] = tot[d]; s[a] = b[a]; e.reserve += tot[a] - b[a]; etat = 'litige'; } // la belote-rebelote reste acquise
    else { s[d] = (capot === d ? 252 : 162) + an[0] + an[1] + b[d] + e.reserve; s[a] = b[a]; e.reserve = 0; etat = 'dedans'; }
    e.scores[0] += s[0]; e.scores[1] += s[1];
    e.resu = { etat, capot, s, pts: tot, a, bel: b, an }; e.histo.push({ s, etat, capot, a }); e.phase = 'finDonne';
    const fini = e.o.donnes ? e.donne >= e.o.donnes && e.scores[0] !== e.scores[1] : Math.max(...e.scores) >= e.o.cible && e.scores[0] !== e.scores[1];
    if (fini) { e.phase = 'fin'; e.gagnant = e.scores[0] > e.scores[1] ? 0 : 1; }
  }
  const continuer = (e, moi) => { if (e.phase === 'finDonne') distribue(e, moi); };

  /* ----- Les adversaires ----- */
  // Valeur d'une main pour un atout donné, calée par simulation
  function vaut(main, a) {
    let v = 0;
    if (a === SA) { for (let c = 0; c < 4; c++) { const l = main.filter(x => cc(x) === c), as = l.some(x => rg(x) === 7), dix = l.some(x => rg(x) === 3); v += (as ? 24 : 0) + (dix ? (as ? 16 : l.length > 1 ? 7 : 1) : 0) + (as && dix && l.length > 3 ? 8 : 0); } return v; }
    if (a === TA) { for (let c = 0; c < 4; c++) { const l = main.filter(x => cc(x) === c), va = l.some(x => rg(x) === 4), n = l.some(x => rg(x) === 2); v += (va ? 24 : 0) + (n ? (va ? 16 : l.length > 1 ? 8 : 1) : 0) + (va && n && l.length > 2 ? 6 : 0); } return v; }
    const at = main.filter(c => cc(c) === a);
    for (const c of at) v += [6, 6, 17, 9, 24, 7, 7, 11][rg(c)];
    if (at.some(c => rg(c) === 5) && at.some(c => rg(c) === 6)) v += 14;
    if (at.some(c => rg(c) === 4) && at.some(c => rg(c) === 2)) v += 8; // valet et neuf : on prend presque toujours
    for (let c = 0; c < 4; c++) if (c !== a) {
      const l = main.filter(x => cc(x) === c).map(rg);
      if (l.includes(7)) v += 13; if (l.includes(3)) v += l.includes(7) ? 10 : l.length > 1 ? 4 : 0;
      if (at.length > 1 && l.length < 2) v += l.length ? 3 : 7;
    }
    return v;
  }
  // Coup rapide et raisonnable. k : { eq : équipe qui a pris, vides, appel }
  function politique(main, pli, a, j, o, vus, k) {
    const l = jouables(main, pli, a, j, o); if (l.length === 1) return l[0];
    const p = c => pts(c, a), V = k.vides, g1 = (j + 1) % 4, ami = (j + 2) % 4, g2 = (j + 3) % 4;
    const reste = c => { const f = estA(c, a) ? FA : FN, s = cc(c); for (let i = 0; i < 8; i++) { const x = s * 8 + i; if (f[i] > f[rg(c)] && !vus.includes(x) && !main.includes(x)) return false; } return true; }; // carte maîtresse ?
    let dehors = 0; if (a < 4) for (let i = 0; i < 8; i++) if (!vus.includes(a * 8 + i) && !main.includes(a * 8 + i)) dehors++;
    if (!pli.length) {
      const eux = dehors && !(V[g1][a] && V[g2][a]); // il reste des atouts en face
      if (a < 4 && k.eq === j % 2 && eux) { // celui qui prend fait tomber les atouts, son partenaire l'aide
        const at = l.filter(c => cc(c) === a), m = at.filter(reste); if (m.length) return m.sort((x, y) => p(y) - p(x))[0]; if (at.length > 2 || (at.length && dehors > 3)) return at.sort((x, y) => p(x) - p(y))[0];
      }
      const coupe = c => a < 4 && eux && ((V[g1][cc(c)] && !V[g1][a]) || (V[g2][cc(c)] && !V[g2][a])); // cette couleur va se faire couper
      const m = l.filter(c => (a >= SA || cc(c) !== a) && reste(c) && !coupe(c)); if (m.length) return m.sort((x, y) => p(y) - p(x))[0];
      const ap = k.appel ? k.appel[ami] : -1; const ch = ap < 0 ? -1 : ap * 8 + (vus.includes(ap * 8 + 7) ? 3 : 7); if (ch >= 0 && !vus.includes(ch) && !main.includes(ch)) { const r = l.filter(c => cc(c) === ap); if (r.length) return r.sort((x, y) => p(x) - p(y))[0]; } // répondre à l'appel
      const h = l.filter(c => a >= SA || cc(c) !== a), q = h.length ? h : l, note = c => p(c) + (rg(c) === 3 ? 5 : 0) + (coupe(c) ? 3 : 0);
      return q.sort((x, y) => note(x) - note(y) || main.filter(z => cc(z) === cc(x)).length - main.filter(z => cc(z) === cc(y)).length)[0];
    }
    const d = cc(pli[0].c), m = pli[maitre(pli, a)], fm = force(m.c, a, d), der = pli.length === 3, notre = m.j % 2 === j % 2;
    const cout = x => p(x) + (estA(x, a) && a < 4 ? 6 : 0) + (rg(x) !== 3 && main.includes(cc(x) * 8 + 3) && cc(x) !== a && main.filter(z => cc(z) === cc(x)).length === 2 ? 4 : 0); // ne pas laisser un dix tout seul
    const bas = () => l.slice().sort((x, y) => cout(x) - cout(y))[0];
    const haut = () => { // charger le pli de son équipe, en gardant un as qui fera son pli tout seul
      const h = l.filter(c => a >= SA || cc(c) !== a), longue = x => main.includes(cc(x) * 8 + 7) && main.includes(cc(x) * 8 + 3), v = x => cc(x) !== d && longue(x) && main.length > 3 ? (main.filter(z => cc(z) === cc(x)).length > 2 && rg(x) === 7 ? 12 : rg(x) === 3 ? 2 : p(x)) : p(x) - (cc(x) !== d && rg(x) === 7 && main.length > 3 ? 8 : 0), t = (h.length ? h : l).slice().sort((x, y) => v(y) - v(x) || FN[rg(x)] - FN[rg(y)])[0];
      if (v(t) < 5 && cc(t) !== d && main.length > 3) { const s = h.find(c => rg(c) < 3 && main.includes(cc(c) * 8 + 7)); if (s !== undefined) return s; } return t; // rien à donner : il appelle dans la couleur de son as
    };
    if (notre && (der || reste(m.c) || fm >= 104)) { const x = haut(); return estA(x, a) && a < 4 && cc(x) !== d ? bas() : x; }
    const g = l.filter(c => force(c, a, d) > fm);
    if (g.length) {
      if (der) return g.sort((x, y) => (estA(x, a) && a < 4 ? 50 : 0) - (estA(y, a) && a < 4 ? 50 : 0) || p(y) - p(x))[0];
      const s = g.filter(c => estA(c, a) || reste(c)); if (s.length) return s.sort((x, y) => (estA(x, a) ? p(x) : -p(x)) - (estA(y, a) ? p(y) : -p(y)))[0];
    }
    return bas();
  }
  function naif(main, pli, a, j, o, e) { // le coup d'un débutant : il joue ses as, prend dès qu'il peut, oublie son partenaire
    const l = jouables(main, pli, a, j, o), p = c => pts(c, a), petit = l.slice().sort((x, y) => p(x) - p(y))[0], x = hasard(e); if (l.length === 1) return l[0];
    if (!pli.length) { const as = l.filter(c => rg(c) === 7 && cc(c) !== a); if (as.length && x < .7) return as[entier(e, as.length)]; const h = l.filter(c => cc(c) !== a && rg(c) !== 3); return x < .85 && h.length ? h[entier(e, h.length)] : l[entier(e, l.length)]; }
    const d = cc(pli[0].c), fm = force(pli[maitre(pli, a)].c, a, d), g = l.filter(c => force(c, a, d) > fm).sort((u, v) => force(u, a, d) - force(v, a, d)); if (g.length && x < .75) return x < .4 ? g[g.length - 1] : g[0]; return x < .92 ? petit : l[entier(e, l.length)];
  }
  function connues(e, j) { // cartes que tout le monde a vues ou devinées à coup sûr
    const r = [], met = (c, q) => { if (q !== j && c !== undefined && !e.vus.includes(c) && !r.some(x => x[0] === c) && e.mains[q].includes(c)) r.push([c, q]); };
    if (!e.o.contree && e.preneur >= 0) met(e.retourne, e.preneur); // la retourne
    if (e.belDit === 1 && e.bel >= 0) for (const k of [5, 6]) met(e.atout * 8 + k, e.bel); // "belote" annoncée : l'autre carte suit
    if (e.nbPlis > 0) e.ann.forEach((l, q) => l.forEach(x => { if (x.t === 'carre') for (let c = 0; c < 4; c++) met(c * 8 + x.k, q); else for (let i = 0; i < x.n; i++) met(x.c * 8 + x.h - i, q); })); // annonces montrées
    return r;
  }
  function soupcons(e, q, c) { // chance qu'un joueur ait cette carte, d'après ce qu'il a dit
    const s = cc(c), k = rg(c); let w = 1; const gros = k === 4 || k === 2 || k === 7;
    if (e.atout < 4 && s === e.atout && q === e.preneur) w *= k === 4 ? 3.5 : k === 2 ? 2.6 : 1.8;
    if (e.o.contree) { for (const d of e.dits || []) if (d.j === q && d.c === s && q !== e.preneur) w *= gros ? 2 : 1.4; }
    else if (e.atout === cc(e.retourne ?? 0) && s === e.atout && q !== e.preneur && (e.dits || []).some(d => d.j === q && d.passe) && gros) w *= .6; // il a passé sur cette couleur
    if (e.appel && e.appel[q] === s && k === (e.vus.includes(s * 8 + 7) ? 3 : 7)) w *= 4; return w; // il a appelé dans la couleur
  }
  function imagine(e, j) { // une répartition possible des cartes cachées
    const cach = []; for (let c = 0; c < 32; c++) if (!e.vus.includes(c) && !e.mains[j].includes(c)) cach.push(c);
    const autres = [0, 1, 2, 3].filter(q => q !== j), nb = {}, su = connues(e, j), W = {}; autres.forEach(q => { nb[q] = e.mains[q].length; W[q] = cach.map(c => soupcons(e, q, c)); });
    for (let k = 0; k < 24; k++) {
      const m = [[], [], [], []]; m[j] = e.mains[j].slice(); let ok = true;
      const l = melange(cach.slice(), e), poss = c => autres.filter(q => m[q].length < nb[q] && (k > 20 || (!e.vides[q][cc(c)] && !(cc(c) === e.atout && FA[rg(c)] > e.plafond[q]))));
      for (const [c, q] of su) if (l.includes(c)) { m[q].push(c); l.splice(l.indexOf(c), 1); }
      const lib = c => autres.filter(q => !e.vides[q][cc(c)]).length; l.sort((x, y) => lib(x) - lib(y));
      for (const c of l) { const q = poss(c); if (!q.length) { ok = false; break; } const i = cach.indexOf(c), w = q.map(z => W[z][i] * (nb[z] - m[z].length)); let t = hasard(e) * somme(w), z = 0; while (z < q.length - 1 && (t -= w[z]) > 0) z++; m[q[z]].push(c); }
      if (ok) return m;
    }
    return null;
  }
  const indices = e => ({ eq: e.preneur % 2, vides: e.vides, appel: e.appel });
  function deroule(e, mains, premier, ind) { // joue la donne jusqu'au bout avec la politique rapide
    const a = e.atout, m = mains.map(x => x.slice()), pli = e.pli.slice(), vus = e.vus.slice(), p = e.pts.slice(), pl = e.plis.slice(); let t = e.tour, n = e.nbPlis, c = premier;
    while (n < 8) {
      if (c === null) c = politique(m[t], pli, a, t, e.o, vus, ind);
      m[t].splice(m[t].indexOf(c), 1); pli.push({ j: t, c }); vus.push(c); c = null;
      if (pli.length < 4) { t = suivant(t); continue; }
      const g = pli[maitre(pli, a)].j; n++; p[g % 2] += somme(pli.map(x => pts(x.c, a))) + (n === 8 ? 10 : 0); pl[g % 2]++; t = g; pli.length = 0;
    }
    if (pl[0] === 8) p[0] = 252; if (pl[1] === 8) p[1] = 252; return p;
  }
  const SEUIL = 52; // calé par duels : prendre plus rapporte moins, prendre moins aussi (tests/realisme.js)
  // Points espérés avec cet atout, pour les enchères
  const espere = (main, a) => a >= SA ? 38 + vaut(main, a) * .98 : 34 + vaut(main, a) * .95;
  const elan = (e, j) => { // au bord de la défaite on tente, tout près de gagner on assure
    const c = e.o.cible; if (e.o.donnes || !c) return 0; const n = e.scores[j % 2], x = e.scores[1 - j % 2]; return (x > c - 90 ? 6 : 0) + (x - n > c * .4 ? 3 : 0) - (n > c - 90 && x < c - 160 ? 3 : 0);
  };
  function ia(e, n, trait) {
    const f = esprit(n, trait), j = e.tour, l = coups(e), main = e.mains[j], cran = f.audace * 5 + elan(e, j), doute = () => (hasard(e) - .5) * (30 - n * 6);
    if (e.phase === 'prise1') { const x = main.concat(e.retourne), v = vaut(x, cc(e.retourne)) + doute(); return v > SEUIL - cran ? l[1] : l[0]; }
    if (e.phase === 'prise2') { let b = l[0], bv = SEUIL - cran; for (const m of l.slice(1)) { const v = vaut(main.concat(e.retourne), m.prend) + doute(); if (v > bv) { bv = v; b = m; } } return b; }
    if (e.phase === 'encheres') return iaEnchere(e, n, l, cran);
    if (l.length === 1) return l[0];
    if (hasard(e) < f.flou) return { c: naif(main, e.pli, e.atout, j, e.o, e) };
    const vus = f.oubli ? e.vus.filter((c, i) => i >= e.vus.length - e.pli.length - 4 || retient(e, j, c, f.oubli * (rg(c) === 7 || cc(c) === e.atout ? .5 : 1))) : e.vus; // les as et les atouts se retiennent mieux
    const rapide = { c: politique(main, e.pli, e.atout, j, e.o, vus, indices(e)) };
    if (e.pli.length === 3 && rg(rapide.c) === 3 && cc(rapide.c) !== e.atout && e.pli[maitre(e.pli, e.atout)].j % 2 === j % 2) return rapide; // le pli est à son équipe : il donne son dix sans calculer
    return f.essais ? cherche(e, f.essais, rapide.c) || rapide : rapide;
  }
  function cherche(e, essais, habitude) {
    const j = e.tour, l = coups(e), q = j % 2, tot = l.map(x => x.c === habitude ? essais * 2 : 0), ind = indices(e), t0 = montre(); let k = 0; // à égalité, le geste habituel l'emporte
    const an = e.annE, b = [0, 0]; if (e.bel >= 0) b[e.bel % 2] = 20;
    for (; k < essais && montre() - t0 < BUDGET; k++) {
      const m = imagine(e, j); if (!m) break;
      l.forEach((x, i) => {
        const p = deroule(e, m, x.c, ind), a = e.preneur % 2, ta = p[a] + b[a] + an[a], td = p[1 - a] + b[1 - a] + an[1 - a];
        const but = e.o.contree ? e.contrat.v : td + 1, ok = ta >= but && ta > td, s = ta - td + (ok ? 90 : -90) * (e.mult || 1);
        tot[i] += q === a ? s : -s;
      });
    }
    if (!k) return null; let b2 = 0; tot.forEach((v, i) => { if (v > tot[b2] + 1e-9) b2 = i; }); return l[b2];
  }
  function soutien(main, c) { // ce qu'une main apporte à l'atout annoncé par son partenaire
    let v = 0; const as = main.filter(x => rg(x) === 7);
    if (c === SA) return as.length * 13 + main.filter(x => rg(x) === 3 && main.includes(cc(x) * 8 + 7)).length * 8;
    if (c === TA) return main.filter(x => rg(x) === 4).length * 13 + main.filter(x => rg(x) === 2 && main.some(y => cc(y) === cc(x) && y !== x)).length * 7;
    for (const x of main) if (cc(x) === c) v += rg(x) === 4 ? 18 : rg(x) === 2 ? 13 : rg(x) === 7 ? 8 : 4; v += as.filter(x => cc(x) !== c).length * 10; if (main.filter(x => cc(x) === c).length > 1) for (let s = 0; s < 4; s++) if (s !== c && !main.some(x => cc(x) === s)) v += 8; return v;
  }
  function chute(e, essais) { // chance que le contrat d'en face tombe, d'après sa main et ce qui a été dit
    const j = e.tour, k = e.contrat, a = k.j % 2, z = { ...e, atout: k.c, preneur: k.j, tour: suivant(e.donneur), pli: [] }, ind = indices(z), t0 = montre(); let n = 0, t = 0;
    for (; n < essais && montre() - t0 < BUDGET; n++) {
      let m = null, bv = 1e9; for (let i = 0; i < 4; i++) { const x = imagine(z, j); if (!x) continue; const v = Math.max(0, k.v - 4 - espere(x[k.j], k.c) - Math.min(20, soutien(x[(k.j + 2) % 4], k.c) * .4)); if (v < bv) { bv = v; m = x; } if (!v) break; } // une main qui explique l'annonce
      if (!m) return 0; e.g = z.g; const p = deroule(z, m, null, ind), b = [0, 0]; if (k.c < 4) for (let q = 0; q < 4; q++) if (m[q].includes(k.c * 8 + 5) && m[q].includes(k.c * 8 + 6)) b[q % 2] = 20;
      if (p[a] + b[a] < k.v || p[a] + b[a] <= p[1 - a] + b[1 - a]) t++;
    }
    return n ? t / n : 0;
  }
  function iaEnchere(e, n, l, cran = 0) {
    const j = e.tour, main = e.mains[j], k = e.contrat, ami = k && k.j === (j + 2) % 4, br = (hasard(e) - .5) * (34 - n * 7) + cran, a = e.dits.find(d => d.j === (j + 2) % 4 && d.v);
    if (e.mult > 1) return { passe: 1 };
    if (k && !ami && k.j !== j && l.some(x => x.coinche)) { const p = chute(e, [6, 8, 14, 26, 40][n]); if (p > .72 - cran * .006 + (hasard(e) - .5) * (.24 - n * .06)) return { coinche: 1 }; }
    const dit = (v, c) => l.some(x => x.v === v && x.c === c) ? { v, c } : { passe: 1 };
    if (a && (ami || k.v < 150)) { // soutenir son partenaire : dix de plus par bonne aide
      const deja = e.dits.some(d => d.j === j && d.c === a.c), x = soutien(main, a.c) + br * .5 - 17, monte = Math.max(0, Math.min(4, Math.floor(x / 10))); if (!deja && monte && a.v + monte * 10 > k.v) return dit(ami ? a.v + monte * 10 : k.v + 10, a.c);
    }
    let best = -1, bv = 0; for (let c = 0; c < (e.o.sansTout ? 6 : 4); c++) { const v = espere(main, c); if (v > bv) { bv = v; best = c; } }
    bv += br; const max = Math.floor((bv + 6) / 10) * 10; if (max < 80 || (ami && (k.c === best || max < k.v + 20))) return { passe: 1 };
    const v = !k ? Math.min(max, 80 + (max >= 110 ? 20 : max >= 100 ? 10 : 0)) : k.v + 10;
    return v <= Math.min(max, 160) ? dit(v, best) : { passe: 1 };
  }
  // Conseil soufflé au joueur : le meilleur coup et sa raison
  function conseil(e) {
    const m = aPart(ia)({ ...copie(e), g: derive(e.g, 77) }, 4), a = e.atout;
    if (e.phase !== 'jeu') return { m, x: m.passe ? 'Ta main est trop courte, laisse parler les autres.' : m.coinche ? 'Leur contrat a l\'air trop haut pour eux.' : 'Tu as les cartes pour, vas-y.' };
    const d = e.pli.length ? cc(e.pli[0].c) : -1, mt = e.pli.length ? e.pli[maitre(e.pli, a)] : null;
    let x = 'C\'est ce qui rapporte le plus en moyenne.';
    if (!mt && e.appel && e.appel[2] === cc(m.c)) x = 'Ton partenaire a appelé dans cette couleur.';
    else if (!mt) x = estA(m.c, a) ? 'Fais tomber les atouts.' : pts(m.c, a) >= 10 ? 'Encaisse avant que ça coupe.' : 'Petite carte, garde tes forces.';
    else if (force(m.c, a, d) > force(mt.c, a, d)) x = mt.j % 2 ? 'Tu peux prendre ce pli.' : 'Prends la main à ton partenaire, tu en as besoin.';
    else x = mt.j % 2 === 0 ? (pts(m.c, a) >= 4 ? 'Ton partenaire est maître, donne des points.' : 'Ton partenaire est maître, garde tes grosses cartes.') : 'Ce pli est pour eux, lâche le moins possible.';
    return { m, x };
  }
  return { gestes, R, SA, TA, cc, rg, pts, force, maitre, jouables, annonces, nouvelle, coups, joue, ia: aPart(ia), conseil, continuer, vaut, espere, FA, FN, estA };
})();
