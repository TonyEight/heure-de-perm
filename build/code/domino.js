/* ---------- Domino à la mode Guyane et Antilles ---------- */
// Un domino = [a, b] avec a <= b, désigné par son rang dans TUILES.
const DOM = (() => {
  const TUILES = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) TUILES.push([a, b]);
  const poids = t => TUILES[t][0] + TUILES[t][1], dbl = t => TUILES[t][0] === TUILES[t][1];
  const DEF = { joueurs: 3, equipes: false, manches: 3, chire: true, points: 0, pioche: false, depart: 'gagnant', egalite: 'nulle' };
  const NUL = 0b1111111;
  function nouvelle(o, graine) {
    const e = { jeu: 'domino', o: { ...DEF, ...o }, g: graine | 0, donne: 0, histo: [], chires: 0 };
    e.n = e.o.joueurs; if (e.n !== 4) e.o.equipes = false;
    e.victoires = Array(e.n).fill(0); e.totaux = Array(e.n).fill(0); if (o.avance) e.victoires = o.avance.slice(0, e.n);
    e.main = -1; distribue(e); return e;
  }
  const camp = (e, j) => e.o.equipes ? j % 2 : j;
  function distribue(e) {
    const p = melange(suite(28), e); e.donne++;
    e.mains = suite(e.n).map(i => p.slice(i * 7, i * 7 + 7)); e.talon = p.slice(e.n * 7);
    e.gauche = []; e.droite = []; e.pose = null; e.bouts = [-1, -1]; e.boude = Array(e.n).fill(0); e.suitePasse = 0; e.vus = []; e.resu = null; e.pioches = Array(e.n).fill(0);
    e.phase = 'jeu'; e.force = -1;
    if (e.main < 0 || e.o.depart === 'double') {
      let best = -1, bj = 0; e.mains.forEach((m, j) => m.forEach(t => { const v = dbl(t) ? 100 + poids(t) : poids(t); if (v > best) { best = v; bj = j; e.force = t; } }));
      e.tour = bj;
    } else e.tour = e.main;
    e.ouvreur = e.tour;
  }
  function coups(e, j = e.tour) {
    if (e.phase !== 'jeu') return [];
    if (!e.pose) return e.force >= 0 ? [{ t: e.force, c: 'd' }] : e.mains[j].map(t => ({ t, c: 'd' }));
    const r = [], [g, d] = e.bouts;
    for (const t of e.mains[j]) { const [a, b] = TUILES[t]; if (a === d || b === d) r.push({ t, c: 'd' }); if ((a === g || b === g) && g !== d) r.push({ t, c: 'g' }); }
    if (!r.length) r.push(e.o.pioche && e.talon.length ? { pioche: 1 } : { passe: 1 });
    return r;
  }
  function joue(e, m) {
    const j = e.tour, ev = [];
    if (m.pioche) { e.mains[j].push(e.talon.pop()); e.pioches[j]++; e.boude[j] |= 1 << e.bouts[0] | 1 << e.bouts[1]; ev.push({ t: 'pioche', j }); return ev; }
    if (m.passe) {
      e.boude[j] |= 1 << e.bouts[0] | 1 << e.bouts[1]; ev.push({ t: 'boude', j }); e.suitePasse++; e.tour = (j + 1) % e.n;
      if (e.suitePasse >= e.n) { bloque(e); ev.push({ t: 'fin', bloque: 1 }); } return ev;
    }
    e.suitePasse = 0; e.mains[j].splice(e.mains[j].indexOf(m.t), 1); e.vus.push(m.t); e.force = -1; if (e.o.pioche) e.boude[j] &= NUL;
    const [a, b] = TUILES[m.t];
    if (!e.pose) { e.pose = { t: m.t, i: a, o: b, j }; e.bouts = [a, b]; }
    else { const k = m.c === 'g' ? 0 : 1, v = e.bouts[k], s = a === v ? b : a; (k ? e.droite : e.gauche).push({ t: m.t, i: v, o: s, j }); e.bouts[k] = s; }
    ev.push({ t: 'pose', j, d: m.t, c: m.c });
    if (!e.mains[j].length) { gagne(e, j, false); ev.push({ t: 'fin', j }); return ev; }
    if (e.mains[j].length === 1) ev.push({ t: 'dernier', j });
    e.tour = (j + 1) % e.n;
    return ev;
  }
  const restes = e => e.mains.map(m => somme(m.map(poids)));
  function bloque(e) {
    const s = restes(e), min = Math.min(...s), l = suite(e.n).filter(j => s[j] === min);
    const camps = new Set(l.map(j => camp(e, j)));
    if (camps.size > 1 && e.o.egalite === 'nulle') { e.resu = { nulle: true, bloque: true, s }; e.histo.push({ nulle: true }); e.phase = 'finDonne'; e.main = e.ouvreur; return; }
    let j = l[0]; if (l.length > 1) for (let i = 0; i < e.n; i++) { const q = (e.ouvreur + i) % e.n; if (l.includes(q)) { j = q; break; } }
    gagne(e, j, true);
  }
  function gagne(e, j, bl) {
    const s = restes(e), q = camp(e, j), membres = suite(e.n).filter(i => camp(e, i) === q), gain = somme(s.filter((_, i) => !membres.includes(i)));
    membres.forEach(i => { e.victoires[i]++; e.totaux[i] += gain; }); e.main = j;
    e.resu = { j, bloque: bl, s, gain, membres }; e.histo.push({ j, bloque: bl, gain }); e.phase = 'finDonne';
    const fini = e.o.points ? e.totaux[j] >= e.o.points : e.victoires[j] >= e.o.manches;
    if (fini) { e.phase = 'fin'; e.gagnant = j; e.cochons = suite(e.n).filter(i => !e.victoires[i]); e.resu.cochons = e.cochons; return; }
    if (e.o.chire && !e.o.points && !e.o.equipes && e.n > 2 && e.victoires.every(v => v > 0)) { e.resu.chire = true; e.chires++; e.resu.avant = e.victoires.slice(); e.victoires = e.victoires.map(() => 0); }
  }
  const continuer = e => { if (e.phase === 'finDonne') distribue(e); };

  /* ----- Les adversaires ----- */
  function note(main, m, bouts, vus, boude, moi, n, eq) { // intérêt d'un coup, sans imaginer les mains
    const [a, b] = TUILES[m.t]; let v = poids(m.t) * .9 + (a === b ? 9 + a * .6 : 0);
    const r = main.filter(t => t !== m.t); let nb = bouts.slice();
    if (bouts[0] < 0) nb = [a, b]; else { const k = m.c === 'g' ? 0 : 1; nb[k] = a === bouts[k] ? b : a; }
    const a2 = x => r.filter(t => TUILES[t].includes(x)).length; v += a2(nb[0]) * 2.6 + a2(nb[1]) * 2.6;
    for (let i = 1; i < n; i++) { const q = (moi + i) % n, ami = eq && q % 2 === moi % 2, bl = (boude[q] >> nb[0] & 1) + (boude[q] >> nb[1] & 1); v += (ami ? -1 : 1) * bl * (i === 1 ? 5 : 3); }
    return v;
  }
  function imagine(e, j) {
    const cach = []; for (let t = 0; t < 28; t++) if (!e.vus.includes(t) && !e.mains[j].includes(t)) cach.push(t);
    const inter = (q, t) => !e.o.pioche && (e.boude[q] >> TUILES[t][0] & 1 || e.boude[q] >> TUILES[t][1] & 1);
    for (let k = 0; k < 16; k++) {
      const m = suite(e.n).map(() => []); m[j] = e.mains[j].slice(); const l = melange(cach.slice(), e), autres = suite(e.n).filter(q => q !== j);
      autres.sort((x, y) => cach.filter(t => !inter(x, t)).length - cach.filter(t => !inter(y, t)).length); let ok = true;
      for (const q of autres) for (let i = l.length - 1; i >= 0 && m[q].length < e.mains[q].length; i--) if (k > 13 || !inter(q, l[i])) m[q].push(l.splice(i, 1)[0]);
      for (const q of autres) if (m[q].length < e.mains[q].length) ok = false;
      if (ok) return { m, talon: l };
    }
    return null;
  }
  function deroule(e, w, premier) {
    const m = w.m.map(x => x.slice()), tal = w.talon.slice(), b = e.bouts.slice(), n = e.n; let t = e.tour, p = 0, x = premier, k = 0;
    while (k++ < 200) {
      if (!x) {
        let bv = -1; for (const d of m[t]) { const [u, v] = TUILES[d]; for (let c = 0; c < 2; c++) if (u === b[c] || v === b[c]) { const z = poids(d) + (u === v ? 7 : 0) + hasard(e) * 5; if (z > bv) { bv = z; x = { t: d, c: c ? 'd' : 'g' }; } } }
        if (!x) { if (e.o.pioche && tal.length) { m[t].push(tal.pop()); continue; } if (++p >= n) break; t = (t + 1) % n; continue; }
      }
      p = 0; const [u, v] = TUILES[x.t]; if (b[0] < 0) { b[0] = u; b[1] = v; } else { const c = x.c === 'g' ? 0 : 1; b[c] = u === b[c] ? v : u; }
      m[t].splice(m[t].indexOf(x.t), 1); x = null; if (!m[t].length) return { j: t, s: m }; t = (t + 1) % n;
    }
    const s = m.map(z => somme(z.map(poids))), min = Math.min(...s); return { j: s.filter(v => v === min).length > 1 ? -1 : s.indexOf(min), s: m };
  }
  function ia(e, n) {
    const f = FORCES[n], j = e.tour, l = coups(e); if (l.length === 1) return l[0];
    if (hasard(e) < f.flou) return l[Math.floor(hasard(e) * l.length)];
    const h = l.map(m => note(e.mains[j], m, e.bouts, e.vus, n > 1 ? e.boude : Array(e.n).fill(0), j, e.n, e.o.equipes));
    if (!f.essais) return l[h.indexOf(Math.max(...h))];
    const tot = l.map(() => 0), N = f.essais * 3; let k = 0;
    for (; k < N; k++) { const w = imagine(e, j); if (!w) break; l.forEach((m, i) => { const r = deroule(e, w, m); tot[i] += r.j < 0 ? 0 : camp(e, r.j) === camp(e, j) ? 1 : -(1 / (e.n - 1)) - somme(r.s[j].map(poids)) / 400; }); }
    if (!k) return l[h.indexOf(Math.max(...h))];
    const s = l.map((_, i) => tot[i] / k + h[i] * .006); return l[s.indexOf(Math.max(...s))];
  }
  function conseil(e) {
    const m = ia({ ...copie(e), g: e.g ^ 77 }, 4), j = e.tour;
    if (m.passe) return { m, x: 'Rien ne passe : tu es boudé.' }; if (m.pioche) return { m, x: 'Rien ne passe, pioche.' };
    const [a, b] = TUILES[m.t], k = m.c === 'g' ? 0 : 1, s = e.pose ? (a === e.bouts[k] ? b : a) : b, q = (j + 1) % e.n;
    let x = 'Tu gardes de quoi répondre au tour suivant.';
    if (a === b) x = 'Un double se pose tôt, après il reste coincé.'; else if (e.pose && e.boude[q] >> s & 1) x = 'Le joueur suivant a déjà boudé sur ce chiffre.'; else if (poids(m.t) >= 9) x = 'Débarrasse-toi des gros points.'; else if (e.mains[j].filter(t => t !== m.t && TUILES[t].includes(s)).length > 1) x = 'Tu as d\'autres dominos avec ce chiffre, tu tiens ce bout.';
    return { m, x };
  }
  return { TUILES, poids, dbl, camp, nouvelle, coups, joue, ia, conseil, continuer, restes };
})();
