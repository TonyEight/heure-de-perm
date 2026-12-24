/* ---------- Base : hasard rejouable, petits outils ---------- */
// Le hasard vit dans l'état de la partie : une donne peut être reprise ou rejouée à l'identique.
// e.g : quatre entiers de 32 bits (générateur sfc32). 128 bits couvrent toutes les donnes possibles, même à 52 cartes et quatre joueurs (environ 2 puissance 96).
function semence(g) { // une vraie graine tirée par l'appareil, ou une graine dépliée depuis un entier (partie du jour, tests, anciennes sauvegardes)
  if (Array.isArray(g)) return g.slice(); let s;
  if (g === undefined || g === null) { try { s = Array.from(crypto.getRandomValues(new Int32Array(4))); } catch (x) { s = [0, 0, 0, 0].map(() => Math.random() * 4294967296 | 0); } }
  else { let h = g | 0; s = [0, 0, 0, 0].map(() => { h = (h + 0x9E3779B9) | 0; let t = Math.imul(h ^ (h >>> 16), 0x21F0AAAD); t = Math.imul(t ^ (t >>> 15), 0x735A2D97); return t ^ (t >>> 15); }); }
  const e = { g: s }; for (let i = 0; i < 15; i++) tire32(e); return s;
}
const tire32 = e => {
  if (!Array.isArray(e.g)) e.g = semence(e.g ?? 0); const s = e.g, t = (s[0] + s[1] + s[3]) | 0;
  s[3] = (s[3] + 1) | 0; s[0] = s[1] ^ (s[1] >>> 9); s[1] = (s[2] + (s[2] << 3)) | 0; s[2] = ((s[2] << 21 | s[2] >>> 11) + t) | 0; return t >>> 0;
};
const hasard = e => tire32(e) / 4294967296;
const entier = (e, n) => { const max = 4294967296 - 4294967296 % n; let x; do x = tire32(e); while (x >= max); return x % n; }; // de 0 à n - 1, sans favoriser personne
const derive = (g, k) => { const s = semence(g); s[3] ^= k; const e = { g: s }; for (let i = 0; i < 12; i++) tire32(e); return s; }; // un autre hasard, sans toucher à celui de la partie
const secoueHasard = e => { const x = semence(); e.g = semence(e.g).map((v, i) => v ^ x[i]); };
const cloche = e => hasard(e) + hasard(e) + hasard(e) - 1.5; // autour de zéro, rarement loin
const melange = (l, e) => { for (let i = l.length - 1; i > 0; i--) { const j = entier(e, i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };

/* ----- Les gestes de la vraie vie : battre, couper, donner. l[0] est le dessus du paquet. ----- */
// Entre deux donnes le paquet garde la mémoire des plis : les cartes rangées ensemble restent souvent voisines.
function batMain(l, e, gros = 5) { // battre à la main : on fait glisser des petits tas du dessus vers le dessous
  const r = []; for (let i = 0; i < l.length;) { const n = Math.max(1, Math.min(l.length - i, Math.round(gros * (.35 + hasard(e) * 1.3)))); r.unshift(...l.slice(i, i + n)); i += n; } return r;
}
function batRiffle(l, e) { // à l'américaine : deux moitiés qui s'emboîtent, plus ou moins bien
  const k = Math.max(1, Math.min(l.length - 1, Math.round(l.length / 2 + cloche(e) * l.length * .14))), a = l.slice(0, k), b = l.slice(k), r = [];
  while (a.length || b.length) r.push(hasard(e) * (a.length + b.length) < a.length ? a.shift() : b.shift()); return r;
}
function coupePaquet(l, e, ou) { const n = l.length, x = ou === undefined ? .5 + cloche(e) * .28 : ou, k = Math.max(3, Math.min(n - 3, Math.round(n * x))); return l.slice(k).concat(l.slice(0, k)); }
const BATTAGES = { // façon de battre de chacun : [à la main, taille des tas, à l'américaine], avec un minimum et un maximum de passages. Au lycée on battait par paquets, sans intercaler les cartes : seul "concours" le fait
  normal: [[3, 5], 6, [0, 0]], presse: [[2, 3], 6, [0, 0]], soigneux: [[5, 6], 5, [0, 0]], lent: [[6, 8], 5, [0, 0]], frime: [[2, 3], 7, [0, 0]], brouillon: [[2, 3], 9, [0, 0]], peu: [[1, 2], 7, [0, 0]], bien: [[4, 5], 5, [0, 0]], longtemps: [[9, 12], 4, [0, 0]], concours: [[5, 6], 4, [5, 6]]
};
function rebat(l, e, mode, facon, ou) { // retourne { p : le paquet prêt, fois, riffle }
  if (mode === 'parfait') return { p: melange(l.slice(), e), fois: 0, riffle: 0 }; let p = l.slice(), fois = 0, riffle = 0;
  if (mode !== 'coupe') { const [m, t, r] = BATTAGES[mode === 'battu' ? 'concours' : facon] || BATTAGES.normal, nb = x => x[0] + entier(e, x[1] - x[0] + 1); riffle = nb(r); fois = nb(m); for (let i = 0; i < riffle; i++) p = batRiffle(p, e); for (let i = 0; i < fois; i++) p = batMain(p, e, t); }
  return { p: coupePaquet(p, e, ou), fois, riffle };
}
function donne(p, n, premier, paquets) { // donne dans l'ordre de la table, par paquets. Retourne les mains et ce qui reste
  const m = Array.from({ length: n }, () => []); let i = 0; for (const k of paquets) for (let q = 0; q < n; q++) { m[(premier + q) % n].push(...p.slice(i, i + k)); i += k; } return { mains: m, reste: p.slice(i) };
}
const suite = n => Array.from({ length: n }, (_, i) => i);
const copie = o => JSON.parse(JSON.stringify(o));
const somme = l => l.reduce((a, b) => a + b, 0);
const graineTexte = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h | 0; };
// Niveaux des adversaires. "flou" : part de coups joués comme un débutant. "oubli" : part des cartes tombées qu'il ne retient pas. "essais" : donnes imaginées avant de jouer.
const FORCES = [
  { nom: 'Débutant', flou: .45, oubli: .7, essais: 0 },
  { nom: 'Tranquille', flou: .18, oubli: .4, essais: 0 },
  { nom: 'Sérieux', flou: .05, oubli: .12, essais: 8 },
  { nom: 'Redoutable', flou: 0, oubli: 0, essais: 26 },
  { nom: 'Légende', flou: 0, oubli: 0, essais: 70 }
];
// Les adversaires réfléchissent avec leur propre hasard : la donne suivante ne dépend pas de leurs calculs
const aPart = ia => (e, n, t) => ia({ ...e, g: derive(e.g ?? 0, ((((e.vus?.length || 0) * 31 + e.tour) * 31 + (e.dits?.length || 0) + (e.passes || 0)) * 31 + (e.pli?.length || 0)) * 31 + e.donne * 7 + 1) }, n, t);
const BUDGET = 220, montre = () => performance.now(); // au plus 0,22 s de calcul par coup, même sur un vieux téléphone
// Un caractère : audace de -1 à 1, mémoire de -1 à 1. Il nuance le niveau sans le remplacer.
const esprit = (n, t = {}) => { const f = FORCES[n], m = t.memoire || 0; return { flou: f.flou * (1 - m * .35), oubli: Math.min(.9, f.oubli * (1 - m * .4)), essais: Math.round(f.essais * (1 + m * .25)), audace: t.audace || 0 }; };
// Ce qu'un joueur a retenu : l'oubli est le même toute la donne, comme une vraie mémoire
const retient = (e, j, c, oubli) => { if (!oubli) return true; let h = Math.imul((e.brume || 1) ^ (c * 131 + j * 7919 + 1), 0x45D9F3B); h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D); return ((h ^ (h >>> 13)) >>> 0) / 4294967296 >= oubli; };
