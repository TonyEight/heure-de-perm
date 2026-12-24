/* ---------- Domino à la mode Guyane et Antilles ---------- */
// Un domino = [a, b] avec a <= b, désigné par son rang dans TUILES.
const DOM = (() => {
  const TUILES = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) TUILES.push([a, b]);
  const poids = t => TUILES[t][0] + TUILES[t][1], dbl = t => TUILES[t][0] === TUILES[t][1];
  const DEF = { joueurs: 3, equipes: false, manches: 3, chire: true, points: 0, pioche: false, depart: 'gagnant', egalite: 'nulle', melange: 'table' };
  const NUL = 0b1111111;
  function nouvelle(o, graine) {
    const e = { jeu: 'domino', o: { ...DEF, ...o }, g: semence(graine), donne: 0, histo: [], chires: 0 };
    e.n = e.o.joueurs; if (e.n !== 4) e.o.equipes = false;
    e.victoires = Array(e.n).fill(0); e.totaux = Array(e.n).fill(0); if (o.avance) e.victoires = o.avance.slice(0, e.n);
    e.main = -1; distribue(e); return e;
  }
  const camp = (e, j) => e.o.equipes ? j % 2 : j;
  const gestes = e => { const s = e.resu?.s; return { donneur: s ? s.indexOf(Math.max(...s)) : entier(e, e.n), coupeur: -1 }; }; // le plus gros reste brasse
  function brassage(e, bat) { // les dominos retournés tournent sous les mains, puis chacun prend les sept plus proches
    const S = Array(28).fill(null), met = (t, x, y) => S[t] = { t, x, y }, ch = [...e.gauche].reverse().concat(e.pose ? [e.pose] : [], e.droite);
    ch.forEach((q, i) => { const r = Math.floor(i / 7), k = i % 7; met(q.t, (r % 2 ? 6 - k : k) / 3.5 - .86, r * .36 - .54); }); // la chaîne, encore en place
    e.mains.forEach((m, j) => m.forEach((t, i) => met(t, Math.cos(j / e.n * 6.283) * .8 + i * .06, Math.sin(j / e.n * 6.283) * .8))); e.talon.forEach((t, i) => met(t, .75 + i * .04, .75));
    if (S.includes(null)) return null; const nb = { peu: 4, longtemps: 16 }[bat] || 6 + entier(e, 4);
    for (let k = 0; k < nb; k++) { // un tour de mains : tout tourne autour d'un point, plus fort au centre
      const cx = cloche(e) * .5, cy = cloche(e) * .5, a = (hasard(e) < .5 ? -1 : 1) * (.8 + hasard(e) * 2.2), R = .7 + hasard(e) * .7;
      for (const q of S) { const x = q.x - cx, y = q.y - cy, d = Math.hypot(x, y), w = d < R ? a * (1 - d / R) : 0, c = Math.cos(w), s = Math.sin(w); q.x = cx + x * c - y * s + cloche(e) * .22; q.y = cy + x * s + y * c + cloche(e) * .22; }
    }
    const m = suite(e.n).map(() => []), ordre = melange(suite(e.n), e), tourne = hasard(e) * 6.283, reste = S.slice(); // personne ne prend toujours au même endroit
    for (let i = 0; i < 7; i++) for (const j of ordre) { const px = Math.cos(j / e.n * 6.283 + tourne), py = Math.sin(j / e.n * 6.283 + tourne); let b = 0, bd = 9; reste.forEach((q, z) => { const d = Math.hypot(q.x - px, q.y - py); if (d < bd) { bd = d; b = z; } }); m[j].push(reste.splice(b, 1)[0].t); }
    return { mains: m, talon: reste.map(q => q.t), nb };
  }
  function distribue(e, moi = {}) {
    const d = gestes(e), neuf = !e.donne, b = !neuf && e.o.melange !== 'parfait' ? brassage(e, e.o.melange === 'battu' ? 'longtemps' : moi.bat || e.o.mains?.[d.donneur]) : null; e.donne++; e.brume = tire32(e); e.geste = { ...d, fois: b?.nb || 0, riffle: 0, neuf };
    if (b) { e.mains = b.mains; e.talon = b.talon; } else { const p = melange(suite(28), e); e.mains = suite(e.n).map(i => p.slice(i * 7, i * 7 + 7)); e.talon = p.slice(e.n * 7); }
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
  const continuer = (e, moi) => { if (e.phase === 'finDonne') distribue(e, moi); };

  /* ----- Les adversaires ----- */
  function note(main, m, bouts, vus, boude, moi, n, eq, chez) { // intérêt d'un coup, sans imaginer les mains
    const [a, b] = TUILES[m.t]; let v = poids(m.t) * .9 + (a === b ? 9 + a * .6 : 0);
    const r = main.filter(t => t !== m.t); let nb = bouts.slice();
    const k = m.c === 'g' ? 0 : 1; if (bouts[0] < 0) nb = [a, b]; else nb[k] = a === bouts[k] ? b : a;
    const a2 = x => r.filter(t => TUILES[t].includes(x)).length; v += a2(nb[0]) * 2.6 + a2(nb[1]) * 2.6;
    for (let i = 1; i < n; i++) { const q = (moi + i) % n, ami = eq && q % 2 === moi % 2, bl = (boude[q] >> nb[0] & 1) + (boude[q] >> nb[1] & 1); v += (ami ? -1 : 1) * bl * (i === 1 ? 5 : 3); }
    const dehors = x => { let t = 0; for (let i = 0; i <= 6; i++) { const d = TUILES.findIndex(z => z[0] === Math.min(x, i) && z[1] === Math.max(x, i)); if (!vus.includes(d) && !main.includes(d)) t++; } return t; }, u = dehors(nb[0]), w = dehors(nb[1]), sR = somme(r.map(poids)); // compter ce qui reste dehors sur chaque chiffre
    if (!u && !w) v += a2(nb[0]) + a2(nb[1]) ? 9 : sR < 5 * r.length ? 6 : -9; else v += (3 - Math.min(3, u)) * (a2(nb[0]) ? 1.4 : -1) + (3 - Math.min(3, w)) * (a2(nb[1]) ? 1.4 : -1); // tenir un bout, ou se faire bloquer
    if (chez && bouts[0] >= 0) { const q = chez[k]; if (eq && q === (moi + 2) % n) v -= 3; else if (q === (moi + 1) % n) v += 1.5; } // ne pas couvrir son partenaire, gêner le suivant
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
        let bv = -1; for (const d of m[t]) { const [u, v] = TUILES[d]; for (let c = 0; c < 2; c++) if (u === b[c] || v === b[c]) { const z = poids(d) + (u === v ? 7 : 0) + hasard(e) * 7; if (z > bv) { bv = z; x = { t: d, c: c ? 'd' : 'g' }; } } }
        if (!x) { if (e.o.pioche && tal.length) { m[t].push(tal.pop()); continue; } if (++p >= n) break; t = (t + 1) % n; continue; }
      }
      p = 0; const [u, v] = TUILES[x.t]; if (b[0] < 0) { b[0] = u; b[1] = v; } else { const c = x.c === 'g' ? 0 : 1; b[c] = u === b[c] ? v : u; }
      m[t].splice(m[t].indexOf(x.t), 1); x = null; if (!m[t].length) return { j: t, s: m }; t = (t + 1) % n;
    }
    const s = m.map(z => somme(z.map(poids))), min = Math.min(...s); return { j: s.filter(v => v === min).length > 1 ? -1 : s.indexOf(min), s: m };
  }
  const chez = e => [e.gauche.length ? e.gauche[e.gauche.length - 1].j : e.pose?.j ?? -1, e.droite.length ? e.droite[e.droite.length - 1].j : e.pose?.j ?? -1]; // qui a posé chaque bout
  function valeur(e, j, r) { // ce que vaut cette fin de manche pour le joueur, partie en cours comprise
    if (r.j < 0) return 0; const q = camp(e, r.j), moi = camp(e, j), V = e.victoires, M = e.o.manches, pts = e.o.points;
    if (q === moi) return 1 + (!pts && V[j] === M - 1 ? .4 + (e.o.equipes ? 0 : .2 * V.filter((v, i) => i !== j && !v).length) : 0); // la gagne, et les cochons avec
    let v = -1 / (e.n - 1) - somme(r.s[j].map(poids)) / (pts ? 120 : 400); if (!pts && V[r.j] === M - 1) v -= .8 + (V[j] ? 0 : .4); // tout le monde se ligue contre celui qui va finir
    if (e.o.chire && !pts && !V[r.j] && V.every((x, i) => i === r.j || x > 0)) v += V[j] === Math.max(...V) ? -.15 : .2; return v; // être chiré arrange celui qui est derrière
  }
  function naif(e, l) { // un débutant pose le plus gros, le premier qui va, ou garde ses doubles trop longtemps
    const x = hasard(e), t = l.slice().sort((a, b) => poids(b.t) - poids(a.t)); if (x < .45) return t[0]; if (x < .75) return l[0]; const s = l.filter(m => !dbl(m.t)); return s.length ? s[entier(e, s.length)] : l[entier(e, l.length)];
  }
  function ia(e, n, trait) {
    const f = esprit(n, trait), j = e.tour, l = coups(e); if (l.length === 1) return l[0];
    if (hasard(e) < f.flou) return naif(e, l);
    const B = e.boude.map((b, q) => { let x = 0; for (let k = 0; k < 7; k++) if (b >> k & 1 && retient(e, j, q * 7 + k, f.oubli)) x |= 1 << k; return x; }), vus = f.oubli ? e.vus.filter((t, i) => i > e.vus.length - 6 || retient(e, j, 60 + t, f.oubli * .7)) : e.vus; // les dominos restent visibles, mais on ne recompte pas toujours
    const h = l.map(m => note(e.mains[j], m, e.bouts, vus, B, j, e.n, e.o.equipes, chez(e)) + (dbl(m.t) || poids(m.t) > 8 ? f.audace * 2 : 0));
    if (!f.essais) return l[h.indexOf(Math.max(...h))];
    const tot = l.map(() => 0), N = f.essais * 3, t0 = montre(); let k = 0;
    for (; k < N && montre() - t0 < BUDGET; k++) { const w = imagine(e, j); if (!w) break; l.forEach((m, i) => { tot[i] += valeur(e, j, deroule(e, w, m)); }); }
    if (!k) return l[h.indexOf(Math.max(...h))];
    const s = l.map((_, i) => tot[i] / k + h[i] * .006); return l[s.indexOf(Math.max(...s))];
  }
  function conseil(e) {
    const m = aPart(ia)({ ...copie(e), g: derive(e.g, 77) }, 4), j = e.tour;
    if (m.passe) return { m, x: 'Rien ne passe : tu es boudé.' }; if (m.pioche) return { m, x: 'Rien ne passe, pioche.' };
    const [a, b] = TUILES[m.t], k = m.c === 'g' ? 0 : 1, s = e.pose ? (a === e.bouts[k] ? b : a) : b, q = (j + 1) % e.n;
    let x = 'Tu gardes de quoi répondre au tour suivant.';
    if (a === b) x = 'Un double se pose tôt, après il reste coincé.'; else if (e.pose && e.boude[q] >> s & 1) x = 'Le joueur suivant a déjà boudé sur ce chiffre.'; else if (poids(m.t) >= 9) x = 'Débarrasse-toi des gros points.'; else if (e.mains[j].filter(t => t !== m.t && TUILES[t].includes(s)).length > 1) x = 'Tu as d\'autres dominos avec ce chiffre, tu tiens ce bout.';
    return { m, x };
  }
  return { gestes, TUILES, poids, dbl, camp, nouvelle, coups, joue, ia: aPart(ia), conseil, continuer, restes };
})();
