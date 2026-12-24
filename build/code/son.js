/* ---------- Son : tout est fabriqué par le navigateur ---------- */
const SON = (() => {
  let c = null, sortie, mus, eff, bruitB, minut = null, veille = 0, pas = 0, prochain = 0, pluie = null, enPluie = false, enNuit = false;
  const ouvre = () => {
    if (c) { if (c.state === 'suspended') c.resume().catch(() => {}); return c; }
    try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch (x) { return null; }
    sortie = c.createDynamicsCompressor(); sortie.connect(c.destination); mus = c.createGain(); eff = c.createGain(); mus.connect(sortie); eff.connect(sortie);
    bruitB = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = bruitB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    regle(); return c;
  };
  const regle = () => { if (!c) return; demarre(); const r = S.r, t = c.currentTime; mus.gain.setTargetAtTime(r.muet ? 0 : r.musique / 100 * .5, t, .05); eff.gain.setTargetAtTime(r.muet ? 0 : r.effets / 100, t, .05); };
  const env = (g, t, v, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function note(f, t, d, v, type = 'triangle', o = eff, f2 = 0, coupe = 0) {
    const s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, v, .005, d);
    if (coupe) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = coupe; s.connect(q); q.connect(g); } else s.connect(g); g.connect(o); s.start(t); s.stop(t + d + .1);
  }
  function bruit(t, d, v, f, q = 1, type = 'bandpass', o = eff) { const s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = bruitB; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; env(g, t, v, .002, d); s.connect(b); b.connect(g); g.connect(o); s.start(t, Math.random()); s.stop(t + d + .1); }
  const fx = {
    carte() { const t = c.currentTime; bruit(t, .06, .35, 3200, .8); bruit(t + .03, .05, .25, 1200, 1); },
    prend() { bruit(c.currentTime, .04, .14, 4200, 1); },
    pose(v = .4) { const t = c.currentTime; note(210 - v * 60, t, .07 + v * .06, .5 + v * .4, 'square', eff, 90, 900 + v * 900); bruit(t, .03 + v * .05, .5 + v * .5, 2300 - v * 700, .9); if (v > .6) { note(70, t, .22, .9, 'sine', eff, 38); bruit(t + .05, .16, .18, 500, .6); bruit(t + .11, .03, .25, 2600, 2); } },
    boude() { const t = c.currentTime; for (const d of [0, .15]) { note(150, t + d, .08, .7, 'sine', eff, 80); bruit(t + d, .04, .3, 700, 1); } },
    pli() { const t = c.currentTime; bruit(t, .14, .22, 1800, .6); }, clic() { note(520, c.currentTime, .04, .12, 'triangle'); },
    cloche() { const t = c.currentTime; for (let i = 0; i < 16; i++) { note(1180, t + i * .075, .07, .16, 'square', eff, 0, 3200); note(1770, t + i * .075, .06, .09, 'sine'); } },
    cles() { const t = c.currentTime; for (let i = 0; i < 9; i++) { const d = i * .09 + Math.random() * .05; note(2600 + Math.random() * 2400, t + d, .09, .16, 'sine'); note(3900 + Math.random() * 1800, t + d + .01, .06, .1, 'triangle'); } },
    gagne() { const t = c.currentTime; [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { note(f, t + i * .11, .28, .3, 'triangle'); note(f / 2, t + i * .11, .24, .16, 'square', eff, 0, 1200); }); }, perd() { const t = c.currentTime; [440, 392, 330, 262].forEach((f, i) => note(f, t + i * .18, .3, .28, 'triangle')); },
    groin() { const t = c.currentTime; for (const d of [0, .24, .5]) { note(190, t + d, .16, .5, 'sawtooth', eff, 95, 700); bruit(t + d, .15, .28, 420, 3); } },
    fort() { const t = c.currentTime; note(392, t, .16, .25); note(587, t + .09, .22, .28); }, grave() { const t = c.currentTime; for (let i = 0; i < 4; i++) bruit(t + i * .12, .09, .3, 2600 + i * 200, 3); note(880, t + .5, .5, .2); note(1320, t + .6, .6, .16); },
    alerte() { note(330, c.currentTime, .1, .2, 'square', eff, 0, 1400); }
  };
  const joue = (n, v) => { if (S.r.muet || !S.r.effets || document.hidden) return; if (ouvre()) try { fx[n](v); } catch (x) {} clearTimeout(veille); veille = setTimeout(() => { if (!musique() && !pluie) c?.suspend().catch(() => {}); }, 15000); }; // sans musique, le son se met en veille
  /* La musique : un zouk lent écrit pour ce jeu. Quatre accords, tibwa, basse, un air qui varie. */
  const ACC = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 65]], AIR = [76, 74, 72, 69, 67, 72, 74, 79], hz = m => 440 * 2 ** ((m - 69) / 12);
  function temps(t, p) {
    const s = p % 16, m = Math.floor(p / 16), a = ACC[m % 4], d = 60 / 92 / 4, sec = Math.floor(m / 8) % 3;
    if (s % 4 === 0) note(105, t, .16, s % 8 === 0 ? .8 : .5, 'sine', mus, 42);
    if ([0, 3, 6, 8, 11, 14].includes(s)) bruit(t, .03, .2, 2400, 6, 'bandpass', mus);      // tibwa
    bruit(t, .03, s % 2 ? .05 : .09, 8500, .8, 'highpass', mus);                              // chacha
    if (s === 4 || s === 12) bruit(t, .1, .22, 1700, .8, 'bandpass', mus);
    if ([0, 6, 8, 14].includes(s)) note(hz(a[0] - 24 + (s === 14 ? 7 : 0)), t, d * 2.6, .5, 'triangle', mus, 0, 700);
    if ([2, 6, 10, 13].includes(s)) a.slice(1).forEach((n, i) => note(hz(n + 12), t + i * .008, .16, .085, 'sawtooth', mus, 0, 1500));
    if (sec && m % 2 === 0 ? [0, 3, 6, 10, 12].includes(s) : sec && [2, 5, 8].includes(s)) { const n = AIR[(m * 3 + s * 5 + (sec > 1 ? 3 : 0)) % 8]; note(hz(n), t, .3, .13, 'triangle', mus); note(hz(n) * 2, t + .01, .18, .035, 'sine', mus); }
    if (enNuit && s === 0 && m % 2) for (let i = 0; i < 5; i++) note(3100, t + i * .07, .04, .02, 'sine', eff);
  }
  function tourne() { if (!c || c.state !== 'running') return; const d = 60 / 92 / 4; if (prochain < c.currentTime) prochain = c.currentTime + .05; while (prochain < c.currentTime + .5) { temps(prochain, pas); pas++; prochain += d; } }
  const musique = () => S.r.musique && !S.r.muet && !document.hidden;
  function demarre() { // son coupé ou page cachée : rien ne tourne
    if (S.r.muet || document.hidden) { clearInterval(minut); minut = null; c?.suspend().catch(() => {}); return; } if (!ouvre()) return;
    if (musique()) minut ||= setInterval(tourne, 200); else { clearInterval(minut); minut = null; }
  }
  function climat(ciel) {
    enNuit = ciel === 'nuit' || ciel === 'fusee'; const v = ciel === 'pluie'; if (!c || v === enPluie && !!pluie === v) { enPluie = v; return; } enPluie = v;
    if (pluie) { try { pluie.g.gain.setTargetAtTime(0, c.currentTime, .4); const s = pluie.s; setTimeout(() => s.stop(), 2000); } catch (x) {} pluie = null; }
    if (v) { const s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = bruitB; s.loop = true; b.type = 'bandpass'; b.frequency.value = 2600; b.Q.value = .4; g.gain.value = 0; g.gain.setTargetAtTime(.1, c.currentTime, .8); s.connect(b); b.connect(g); g.connect(eff); s.start(); pluie = { s, g }; }
  }
  return { joue, regle, demarre, climat, ouvert: () => !!c };
})();
const vibre = m => { if (S.r.vibre) try { navigator.vibrate && navigator.vibrate(m); } catch (x) {} };
