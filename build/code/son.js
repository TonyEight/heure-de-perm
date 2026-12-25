/* ---------- Son : de vrais enregistrements pour les chocs, le reste est fabriqué par le navigateur ---------- */
const SON = (() => {
  let c = null, sortie, piece, mus, eff, eau, bruitB, minut = null, veille = 0, pas = 0, prochain = 0, pluie = null, enPluie = false, enNuit = false;
  const ouvre = () => {
    if (c) { if (c.state === 'suspended') c.resume().catch(() => {}); return c; }
    try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch (x) { return null; }
    F = c.sampleRate; sortie = c.createDynamicsCompressor(); sortie.threshold.value = -5; sortie.knee.value = 5; sortie.ratio.value = 8; sortie.attack.value = .002; sortie.release.value = .12; sortie.connect(c.destination); // seulement un garde-fou : les claques gardent leur attaque
    mus = c.createGain(); eff = c.createGain(); eau = c.createGain(); eau.connect(sortie); mus.connect(sortie); eff.connect(sortie); charge(); piece = c.createGain(); piece.connect(eff); // la pièce : un court écho de préau autour des bruits
    const echo = c.createConvolver(), doux = c.createGain(), n = F * .22 | 0, ir = c.createBuffer(2, n, F); for (const k of [0, 1]) { const d = ir.getChannelData(k); for (let i = F * .006 | 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / F * 26) * .5; for (const t of [.011, .019, .031]) d[(t + k * .0017) * F | 0] += .7; } echo.buffer = ir; doux.gain.value = .16; piece.connect(echo); echo.connect(doux); doux.connect(eff);
    bruitB = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = bruitB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    regle(); return c;
  };
  const regle = () => { if (!c) return; demarre(); const r = S.r, t = c.currentTime; mus.gain.setTargetAtTime(r.muet ? 0 : r.musique / 100 * .5, t, .05); eff.gain.setTargetAtTime(r.muet ? 0 : r.effets / 100, t, .05); eau.gain.setTargetAtTime(r.muet ? 0 : r.pluie / 100, t, .05); climat(dernier); }; // trois volumes qui ne se mélangent pas : musique, bruits de table, pluie
  const env = (g, t, v, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function note(f, t, d, v, type = 'triangle', o = eff, f2 = 0, coupe = 0) {
    const s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, v, .005, d);
    if (coupe) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = coupe; s.connect(q); q.connect(g); } else s.connect(g); g.connect(o); s.start(t); s.stop(t + d + .1);
  }
  function bruit(t, d, v, f, q = 1, type = 'bandpass', o = eff) { const s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = bruitB; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; env(g, t, v, .002, d); s.connect(b); b.connect(g); g.connect(o); s.start(t, Math.random()); s.stop(t + d + .1); }

  /* Les bruits de table. Papier et cartes sont calculés : la matière résonne (mode) et la surface frotte (frotte). Dominos, table, clés, cloche, cochon et pluie montent de vrais enregistrements (prise). */
  let F = 48000; const al = (a, b) => a + Math.random() * (b - a), autour = f => f * al(.95, 1.05);
  function mode(x, t, f, a, d) { // une résonance qui s'éteint : f en hertz, d en secondes
    if (f > F * .45) return; const w = 2 * Math.PI * f / F, k = Math.exp(-1 / (d * F)), p = 2 * k * Math.cos(w), q = -k * k; let u = 0, v = a * Math.sin(w); for (let i = Math.max(0, t * F | 0), n = Math.min(x.length, i + d * 7 * F); i < n; i++) { x[i] += u; const z = p * v + q * u; u = v; v = z; }
  }
  function frotte(x, t, d, a, f1, f2 = f1, q = .8, sec = true) { // un frottement : souffle filtré, sec comme un choc ou gonflé comme une glissade
    let bas = 0, ban = 0, y = 0, z = 0; const i0 = Math.max(0, t * F | 0), n = d * F | 0; for (let i = 0; i < n && i0 + i < x.length; i++) { const p = i / n, g = 2 * Math.sin(Math.PI * Math.min(f1 + (f2 - f1) * p, F / 6.5) / F); bas += g * ban; ban += g * (Math.random() * 2 - 1 - bas - ban / q); y += g * (ban - y); z += g * (y - z); x[i0 + i] += z * 2.2 * a * (sec ? Math.min(1, i / 20) * Math.exp(-p * 5) * (1 - p) : Math.sin(Math.PI * p) ** 1.5); }
  }
  /* build/sons/table.mp3, provenance dans docs/licences.md. Place de chaque extrait : début et durée en secondes. */
  const PRISES = { plateau: [.1, .14], touche: [.3, .06], tuile: [.42, .085], coup1: [.565, .17], coup2: [.795, .165], cle1: [1.02, .09], cle2: [1.17, .1], cle3: [1.33, .1], cochon: [1.49, .5], cloche: [2.05, 2.5], pluie: [4.61, 2.6] };
  let dernier = '', bande = null, chargement = null, decale = 0;
  const charge = () => chargement ||= new Promise((ok, non) => { const o = Uint8Array.from(atob('__SONS__'), k => k.charCodeAt(0)); c.decodeAudioData(o.buffer, ok, non); }).then(b => { const d = b.getChannelData(0); let i = 0; while (Math.abs(d[i]) < .15) i++; decale = i - .1 * F; bande = d; }).catch(() => {}); // le premier choc sert de repère : selon le navigateur, le MP3 commence un peu plus tard
  function prise(x, nom, t, a, vit = 1, de = 0, d = 9, fondu = 0) { // pose un extrait à l'instant t, plus vite ou plus lentement
    const [t0, dt] = PRISES[nom], n = Math.min(d, (dt - de) / vit) * F | 0, i0 = Math.max(0, t * F | 0), f = fondu * F, s0 = Math.max(0, decale + (t0 + de) * F); for (let i = 0; i < n && i0 + i < x.length; i++) { const p = s0 + i * vit, k = p | 0; if (k + 1 >= bande.length) break; x[i0 + i] += a * (f ? Math.min(1, i / f, (n - i) / f) : 1) * (bande[k] + (bande[k + 1] - bande[k]) * (p - k)); }
  }
  const bois = (x, t, a, grave = 1) => [[96, .16 * grave, .045], [158, .2 * grave, .04], [262, .3 * grave, .03], [425, .42, .022], [640, .5, .016], [930, .6, .012], [1480, .4, .007]].forEach(([f, g, d]) => mode(x, t, autour(f), a * g, d)); // la table
  const choc = (x, t, a) => prise(x, Math.random() < .5 ? 'touche' : 'tuile', t, a, al(.8, 1.2)); // deux dominos qui se touchent
  const poseDomino = v => [.45, x => { const r = al(.92, 1.04) - v * .06; prise(x, v < .4 ? 'tuile' : 'plateau', 0, 1, r); if (v < .7) return; prise(x, Math.random() < .5 ? 'coup1' : 'coup2', .012, .95, al(1.05, 1.2)); for (let i = 0; i < 6; i++) choc(x, al(.07, .28), al(.05, .2)); }]; // claqué fort, la table sonne et les autres dominos sautent
  const RECETTE = { // durée en secondes, puis la fabrication
    donne: [.12, x => { frotte(x, 0, .085, .8, 1900, 4000, 1, false); frotte(x, .078, .02, .5, 3000); }],
    prend: [.08, x => { frotte(x, 0, .05, .6, 4200, 2700, .9, false); frotte(x, .04, .012, .5, 5200); }],
    carte: [.2, x => { frotte(x, 0, .075, .4, 1900, 3600, 1, false); frotte(x, .06, .045, 1.5, 2300, 1700, 1.1); frotte(x, .06, .014, .8, 4600); frotte(x, .082, .03, .6, 2500); bois(x, .061, .1); }],
    claque: [.3, x => { frotte(x, 0, .022, 2.2, 3400, 2200, .8); frotte(x, 0, .055, 2.2, 1900, 1100, .9); frotte(x, 0, .05, .8, 700, 400, .7); bois(x, 0, .42); frotte(x, .022, .035, .8, 2400); frotte(x, .05, .03, .35, 2900); }],
    paquet: [.3, x => { frotte(x, 0, .1, .5, 1800, 3600, .8, false); for (let i = 0; i < 6; i++) frotte(x, .07 + i * .009, .008, .4, al(2200, 4200)); frotte(x, .14, .03, .9, 1300, 900, .7); bois(x, .14, .2); }],
    riffle: [.62, x => { for (let i = 0, t = 0; i < 30; i++, t += .0165 - i * .0002) frotte(x, t, .009, .35 + i * .02, al(1900, 3400) + i * 40, 2000, 1.4); for (let i = 0; i < 16; i++) frotte(x, .42 + i * .007, .008, .5 - i * .02, al(1500, 2600), 1500, 1.1); frotte(x, .55, .03, .9, 1300, 900, .7); bois(x, .55, .16); }],
    pli: [.3, x => { frotte(x, 0, .19, .7, 1300, 3400, .7, false); for (const t of [.03, .07, .12]) frotte(x, t, .02, .35, al(2200, 3600)); frotte(x, .18, .03, .8, 1500, 1000, .7); bois(x, .18, .14); }],
    tuile: [.12, x => prise(x, 'tuile', 0, 1, al(.92, 1.12))],
    pose0: poseDomino(.2), pose1: poseDomino(.55), pose2: poseDomino(1),
    brasse: [1.05, x => { frotte(x, 0, 1, .1, 900, 1500, .6, false); for (let i = 0; i < 60; i++) { const t = al(0, .9); choc(x, t, al(.15, .8) ** 1.6 * Math.sin(Math.PI * (.12 + .8 * t))); if (i % 9 === 0) prise(x, 'plateau', t, al(.1, .3), al(.9, 1.15)); } }],
    boude: [.42, x => { const r = al(.95, 1.05); prise(x, 'coup1', 0, .9, r); prise(x, 'coup2', al(.17, .2), 1, r); }],
    fort: [.3, x => { frotte(x, 0, .022, 1.8, 2100, 1100, .6); frotte(x, 0, .06, 1.5, 620, 380, .7); bois(x, 0, .55); }],
    clic: [.05, x => { mode(x, 0, autour(1280), .8, .007); mode(x, 0, 2150, .4, .004); }],
    alerte: [.26, x => { for (const t of [0, .11]) { mode(x, t, 330, .8, .02); mode(x, t, 540, .7, .013); mode(x, t, 880, .3, .007); frotte(x, t, .01, .2, 1200); } }],
    cloche: [2.5, x => prise(x, 'cloche', 0, 1)],
    cles: [1, x => { for (const t0 of [0, .2, .4, .62]) for (let i = 0; i < 4; i++) prise(x, 'cle' + (1 + Math.random() * 3 | 0), t0 + al(0, .12), al(.3, 1), al(.85, 1.25)); }],
    grave: [.62, x => { for (let i = 0; i < 4; i++) { const t = i * .14; frotte(x, t, .12, .5, 2300 + i * 150, 3600, 2.5, false); for (let k = 0; k < 9; k++) frotte(x, t + al(.01, .1), .004, .5, al(2500, 4500), 3000, 2); } }],
    groin: [1.05, x => { prise(x, 'cochon', 0, .9); prise(x, 'cochon', .5, 1, .93); }],
    pluie: [6, x => { const n = x.length, y = new Float32Array(n * 1.4 | 0); for (let t = 0; t < 6; t += .5) prise(y, 'pluie', t, .7, al(.92, 1.08), al(0, 1.3), 1, .5); for (let i = 0; i < y.length; i++) x[i % n] += y[i]; }]
  };
  const steel = n => [1.3, x => { const f = hz(n); [[1, 1, .3], [2.003, .62, .2], [2.996, .3, .12], [4.02, .16, .07], [5.4, .07, .03]].forEach(([k, g, d]) => mode(x, 0, f * k, g, d)); frotte(x, 0, .012, .25, 2400); }]; // une note de steel pan
  const STOCK = {}, UNE = { cloche: 1, pluie: 1, groin: 1, grave: 1 };
  function fabrique(nom) { const [d, f] = RECETTE[nom] || steel(+nom), x = new Float32Array(d * F | 0); f(x); let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const n = Math.min(400, x.length); for (let i = 0; i < x.length; i++) x[i] *= .9 / m * (nom === 'pluie' ? 1 : Math.min(1, (x.length - i) / n)); return x; }
  function tampon(nom) { // trois versions de chaque bruit : deux cartes ne tombent jamais pareil
    const l = STOCK[nom] ||= []; if (l.length < (RECETTE[nom] && !UNE[nom] ? 3 : 1)) { const x = fabrique(nom), b = c.createBuffer(1, x.length, F); b.copyToChannel(x, 0); l.push(b); return b; } return l[Math.random() * l.length | 0];
  }
  function lit1(nom, v, t = c.currentTime, x = 0, o = piece) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = tampon(nom); if (RECETTE[nom]) s.playbackRate.value = al(.96, 1.04); g.gain.value = v; s.connect(g); if (x && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = x; g.connect(p); p.connect(o); } else g.connect(o); s.start(t); }
  const FORT = { donne: .3, prend: .26, carte: .55, claque: .95, paquet: .45, riffle: .5, pli: .45, tuile: .35, brasse: .5, boude: .8, fort: .85, clic: .16, alerte: .45, cloche: .5, cles: .5, grave: .5, groin: .75 };
  const air = (l, dt, v) => l.forEach((n, i) => lit1(String(n), v, c.currentTime + i * dt, 0, mus)); // un air, c'est de la musique : il suit son volume
  const fx = { pose: (v = .4, x) => lit1(v > .7 ? 'pose2' : v > .4 ? 'pose1' : 'pose0', .3 + .7 * Math.min(1, v), undefined, x), gagne: () => air([72, 76, 79, 84, 79, 84, 88], .11, 1.55), perd: () => air([69, 67, 64, 60], .17, 1.37) };
  // nom du bruit, force pour un domino, et côté de la table d'où il vient, de -1 à 1
  const joue = (n, v, x) => { if (S.r.muet || !(n === 'gagne' || n === 'perd' ? S.r.musique : S.r.effets) || document.hidden || !ouvre()) return; if (!bande && !joue.tard) { joue.tard = 1; chargement.then(() => joue(n, v, x)); return; } try { fx[n] ? fx[n](v, x) : lit1(n, FORT[n], undefined, x); if (n === 'grave' && musique()) lit1('81', 1.1, c.currentTime + .55, 0, mus); } catch (e) {} clearTimeout(veille); veille = setTimeout(() => { if (!musique() && !pluie) c?.suspend().catch(() => {}); }, 15000); }; // sans musique, le son se met en veille
  /* La musique : un zouk lent écrit pour ce jeu. Quatre accords, tibwa, basse, un air qui varie. */
  const ACC = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 65]], AIR = [76, 74, 72, 69, 67, 72, 74, 79], hz = m => 440 * 2 ** ((m - 69) / 12);
  function temps(t, p) {
    const s = p % 16, m = Math.floor(p / 16), a = ACC[m % 4], d = 60 / 92 / 4, sec = Math.floor(m / 8) % 3;
    if (s % 4 === 0) note(105, t, .16, s % 8 === 0 ? .8 : .5, 'sine', mus, 42);
    if ([0, 3, 6, 8, 11, 14].includes(s)) lit1('clic', s % 8 ? .3 : .42, t, .25, mus);   // tibwa
    bruit(t, .03, s % 2 ? .05 : .09, 8500, .8, 'highpass', mus);                              // chacha
    if (s === 4 || s === 12) bruit(t, .1, .22, 1700, .8, 'bandpass', mus);
    if ([0, 6, 8, 14].includes(s)) note(hz(a[0] - 24 + (s === 14 ? 7 : 0)), t, d * 2.6, .5, 'triangle', mus, 0, 700);
    if ([2, 6, 10, 13].includes(s)) a.slice(1).forEach((n, i) => note(hz(n + 12), t + i * .008, .16, .085, 'sawtooth', mus, 0, 1500));
    if (sec && m % 2 === 0 ? [0, 3, 6, 10, 12].includes(s) : sec && [2, 5, 8].includes(s)) { const n = AIR[(m * 3 + s * 5 + (sec > 1 ? 3 : 0)) % 8]; lit1(String(n), .3, t, -.2, mus); }
    if (enNuit && s === 0 && m % 2) for (let i = 0; i < 5; i++) note(3100, t + i * .07, .04, .09, 'sine', mus);
  }
  function tourne() { if (!c || c.state !== 'running') return; const d = 60 / 92 / 4; if (prochain < c.currentTime) prochain = c.currentTime + .05; while (prochain < c.currentTime + .5) { temps(prochain, pas); pas++; prochain += d; } }
  const musique = () => S.r.musique && !S.r.muet && !document.hidden;
  function demarre() { // son coupé ou page cachée : rien ne tourne
    if (S.r.muet || document.hidden || !(S.r.musique || S.r.effets || S.r.pluie)) { clearInterval(minut); minut = null; c?.suspend().catch(() => {}); return; } if (!ouvre()) return;
    if (musique()) minut ||= setInterval(tourne, 200); else { clearInterval(minut); minut = null; }
  }
  function climat(ciel) {
    dernier = ciel; enNuit = ciel === 'nuit' || ciel === 'fusee'; const v = ciel === 'pluie' && S.r.pluie > 0; if (!c || v === enPluie && !!pluie === v) { enPluie = v; return; } enPluie = v;
    if (pluie) { try { pluie.g.gain.setTargetAtTime(0, c.currentTime, .4); const s = pluie.s; setTimeout(() => s.stop(), 2000); } catch (x) {} pluie = null; }
    if (v && !bande) { enPluie = !v; chargement.then(() => { if (bande && !pluie) climat(dernier); }); return; }
    if (v) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = tampon('pluie'); s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(.17, c.currentTime, .8); s.connect(g); g.connect(eau); s.start(); pluie = { s, g }; }
  }
  const mesure = async ms => { if (!c || c.state !== 'running') return 0; const a = c.createAnalyser(), d = new Float32Array(a.fftSize = 16384); sortie.connect(a); let m = 0; for (let t = 0; t < ms; t += 100) { await new Promise(k => setTimeout(k, 100)); a.getFloatTimeDomainData(d); m = Math.max(m, Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length)); } sortie.disconnect(a); return m; }; // le niveau vraiment envoyé aux haut-parleurs, pour les tests
  return { joue, regle, mesure, demarre, climat, fabrique, charge: () => ouvre() && chargement, noms: Object.keys(RECETTE), ouvert: () => !!c };
})();
const vibre = m => { if (S.r.vibre) try { navigator.vibrate && navigator.vibrate(m); } catch (x) {} };
