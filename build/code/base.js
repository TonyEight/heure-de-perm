/* ---------- Base : hasard rejouable, petits outils ---------- */
// Le hasard vit dans l'état de la partie : une donne peut être reprise ou rejouée à l'identique.
const hasard = e => { // e.g : graine courante (entier)
  e.g = (e.g + 0x6D2B79F5) | 0;
  let t = Math.imul(e.g ^ (e.g >>> 15), 1 | e.g);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const melange = (l, e) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(hasard(e) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const suite = n => Array.from({ length: n }, (_, i) => i);
const copie = o => JSON.parse(JSON.stringify(o));
const somme = l => l.reduce((a, b) => a + b, 0);
const graineTexte = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h | 0; };
// Niveaux des adversaires. "flou" : part de coups joués au feeling. "essais" : donnes imaginées avant de jouer.
const FORCES = [
  { nom: 'Débutant', flou: .42, essais: 0 },
  { nom: 'Tranquille', flou: .18, essais: 0 },
  { nom: 'Sérieux', flou: .04, essais: 8 },
  { nom: 'Redoutable', flou: 0, essais: 26 },
  { nom: 'Légende', flou: 0, essais: 70 }
];
