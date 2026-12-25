/* ---------- Installation sur l'écran d'accueil ---------- */
let invite = null; // la proposition du navigateur, quand il en a une
Object.assign(PIC, {
  partage: '<path d="M12 15V3M8 6.5 12 2.5l4 4M7.5 10H5v11h14V10h-2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  ajout: '<rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  menu: '<circle cx="12" cy="5" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="12" cy="19" r="2.1"/>',
  ecran: '<path d="M14 4H4v12h16v-4M9 20h6M18 2v7M15 6.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  copie: '<rect x="8" y="8" width="12" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 5V3H4v13h2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  bulle: '<path d="M4 4h16v12H11l-5 5v-5H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 8.5h8M8 12h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  visage: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.8" cy="10" r="1.4"/><circle cx="15.2" cy="10" r="1.4"/><path d="M8 14.5q4 3.5 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  valide: '<path d="M4 12.5l5.5 5.5L20 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', croix: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'
});
const enSite = () => /^https?:$/.test(location.protocol) && window.top === window, pose = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, aInstaller = () => enSite() && !pose();
const appareil = (u = navigator.userAgent, doigts = navigator.maxTouchPoints) => { const ios = /iPhone|iPad|iPod/.test(u) || /Mac/.test(u) && doigts > 1;
  if (/FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Line\//.test(u)) return ios ? 'bulleios' : 'bulle'; if (ios) return 'ios'; if (/Android/.test(u)) return 'android'; if (/Firefox/.test(u)) return 'firefox'; return /Mac/.test(u) && !/Chrom|Edg/.test(u) ? 'mac' : 'ordi'; };
const aJoue = () => ['belote', 'domino', 'chinois'].some(j => S.st[j]?.j), exporte = () => btoa(unescape(encodeURIComponent(JSON.stringify({ ...S, cru: 0 }))));
// chaque étape : le dessin du bouton à chercher, ce qu'il faut faire, puis un coup de pouce
const ETAPES = {
  ios: [['partage', 'Touche <b>Partager</b>', 'Tu ne vois pas ce bouton ? Il est dans le menu "...", près de l\'adresse.'], ['ajout', 'Choisis <b>Sur l\'écran d\'accueil</b>', 'Plus bas dans la liste. Absent ? Tout en bas, tu peux modifier la liste pour l\'ajouter.'], ['valide', 'Touche <b>Ajouter</b>', 'Si on te propose de l\'ouvrir comme une app, laisse activé.']],
  android: [['menu', 'Ouvre le <b>menu du navigateur</b>', 'Trois points ou trois traits, en haut ou en bas.'], ['ajout', 'Choisis <b>Ajouter à l\'écran d\'accueil</b>', 'Ou "Installer l\'application".'], ['valide', 'Touche <b>Installer</b>', 'Ou "Ajouter", selon le navigateur.']],
  mac: [['partage', 'Dans Safari, ouvre le menu <b>Fichier</b>', 'Tout en haut de l\'écran.'], ['ajout', 'Choisis <b>Ajouter au Dock</b>', ''], ['valide', '<b>Confirme</b>', '']],
  ordi: [['ecran', 'Clique sur ce dessin, <b>au bout de la barre d\'adresse</b>', 'Absent ? Ouvre le menu du navigateur et cherche "Installer".'], ['valide', 'Clique sur <b>Installer</b>', '']],
  firefox: [['copie', 'Copie l\'adresse du jeu', ''], ['ecran', 'Ouvre-la dans <b>Chrome</b> ou <b>Edge</b>', 'Firefox sur ordinateur n\'installe pas toujours les jeux.']],
  bulleios: [['copie', 'Copie l\'adresse du jeu', 'Tu es dans une autre application, qui ne sait pas installer le jeu.'], ['ecran', 'Ouvre-la dans <b>Safari</b>', '']],
  bulle: [['copie', 'Copie l\'adresse du jeu', 'Tu es dans une autre application, qui ne sait pas installer le jeu.'], ['ecran', 'Ouvre-la dans <b>Chrome</b>', '']]
};
function guideInstall(a = appareil()) {
  const lieu = ['mac', 'ordi', 'firefox'].includes(a) ? 'Sur ton ordinateur' : 'Sur ton écran d\'accueil', l = ETAPES[a].map(([p, t, s]) => [p, t, s, p === 'copie' ? ['adr', 'Copier'] : 0]);
  if (a === 'ios' && aJoue()) { l.unshift(['copie', '<b>Copie ta progression</b>', 'L\'iPhone ne la transmet pas tout seul au jeu installé.', ['prog', 'Copier']]); l.push(['', 'Ouvre le jeu installé, puis touche <b>J\'ai déjà une progression</b>', '']); }
  feuille(`<div class="entete"><img src="icone-192.png" alt=""><div><h2>${lieu}</h2><p>Le jeu s'ouvre d'une touche, même sans réseau.</p></div></div><ol class="etapes">${l.map(([p, t, s, b]) => `<li><span class="touche">${p ? pic(p) : '<img src="icone-192.png" alt="">'}</span><span>${t}${s ? `<small>${s}</small>` : ''}</span>${b ? `<button class="btn blanc petit" id="${b[0]}">${b[1]}</button>` : ''}</li>`).join('')}</ol><div class="actions"><button class="btn" data-ferme>J'ai compris</button></div>`);
  const fait = (id, x) => { if ($('#' + id)) $('#' + id).onclick = ev => { const b = ev.currentTarget; copieTexte(x()); if (b.isConnected) { b.textContent = 'Copié'; b.closest('li').classList.add('fait'); } }; }; fait('adr', () => location.href.split(/[?#]/)[0]); fait('prog', exporte);
}
async function installer() { // un seul geste si le navigateur le permet, les étapes sinon
  SON.joue('clic'); const i = invite; if (!i) return guideInstall(); invite = null; try { await i.prompt(); } catch (e) { guideInstall(); }
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; });
addEventListener('appinstalled', () => { invite = null; S.pasInstall = 1; garde(); $('#invite')?.remove(); if (ecranActuel === 'reglages') VUES.reglages(sousR); if (ecranActuel !== 'table') toast('C\'est installé. Cherche le pique bleu.', 4000); });
// l'invitation arrive après une première partie, et la croix la fait disparaître pour de bon
const invitation = () => aInstaller() && aJoue() && !S.pasInstall ? `<div class="invite" id="invite"><img src="icone-192.png" alt=""><span><b>Installe le jeu</b><small>Marche sans réseau</small></span><button class="btn blanc petit" id="inst">Installer</button><button class="croix" id="pasinst" aria-label="Ne plus proposer">${pic('croix')}</button></div>` : '';
function brancheInvitation() { if ($('#inst')) $('#inst').onclick = installer; if ($('#pasinst')) $('#pasinst').onclick = () => { S.pasInstall = 1; garde(); $('#invite').remove(); toast('D\'accord. C\'est toujours possible dans les réglages.', 3200); }; }
/* Reprendre une progression copiée ailleurs */
function reprendTexte(t) { let x = null; try { x = lit(decodeURIComponent(escape(atob(t.trim())))); } catch (e) {} if (!x) { toast('Ce texte n\'est pas une progression complète.'); return false; } S = x; S.cru = 0; garde(); habille(); SON.regle(); vers('accueil'); toast('Progression reprise.'); return true; }
function feuilleReprise() {
  feuille('<h2>J\'ai déjà une progression</h2><p>Sur l\'autre appareil, ou dans le navigateur, copie-la depuis les réglages, partie Ma progression. Ensuite, colle-la ici.</p><div class="actions"><button class="btn" id="colle">Coller ma progression</button></div><div id="mano" hidden><textarea id="imp" rows="3" aria-label="Texte de la progression" placeholder="Appuie longtemps ici, puis Coller"></textarea><div class="actions"><button class="btn" id="impb">Reprendre</button></div></div><div class="actions"><button class="btn blanc" data-ferme>Annuler</button></div>');
  const main = () => { $('#mano').hidden = false; $('#colle').parentNode.hidden = true; $('#imp').focus(); }; $('#colle').onclick = async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) {} if (!t || !reprendTexte(t)) if ($('#mano')) main(); }; $('#impb').onclick = () => reprendTexte($('#imp').value);
}

/* ---------- Mise à jour ---------- */
const VERSION = '__VERSION__'; let nouvelle = '', apports = '', vueMaj = 0;
const plusRecente = (a, b) => { const [x, y] = [a, b].map(v => v.split('.').map(Number)); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
// le jeu redemande sa propre page. Inchangée, le serveur répond en quelques octets. Jamais pendant une partie, et une fois toutes les dix minutes au plus
async function chercheMaj(force) {
  if (!enSite() || !force && (nouvelle || ecranActuel === 'table' || Date.now() - vueMaj < 6e5)) return ''; vueMaj = Date.now(); let v = '', x = '';
  try { const r = await fetch('./', { cache: 'no-cache' }); if (r.ok) { const t = await r.text(); v = t.match(/>Version (\d+\.\d+\.\d+)</)?.[1] || ''; x = t.match(/<meta name="nouveau" content="([^"<>]{1,160})"/)?.[1] || ''; } } catch (e) {}
  if (!v) return 'absent'; if (!plusRecente(v, VERSION)) return 'jour';
  nouvelle = v; apports = x; if (!tiroir && ['accueil', 'reglages'].includes(ecranActuel) && !$('#maj')) { const z = $('[data-maj]'); if (z) { z.innerHTML = carteMaj(); brancheMaj(); } } return 'neuf';
}
const carteMaj = () => nouvelle ? `<div class="invite" id="maj" role="status"><img src="icone-192.png" alt=""><span><b>Nouvelle version</b><small>${nouvelle}, tes notes sont gardées</small></span><button class="btn petit" id="majok">Mettre à jour</button>${apports ? `<p>Derniers changements : ${apports}.</p>` : ''}</div>` : '', zoneMaj = () => `<div data-maj>${carteMaj()}</div>`;
function appliqueMaj() { garde(); try { sessionStorage.setItem('maj', nouvelle); } catch (e) {} location.reload(); }
function brancheMaj() {
  if ($('#majok')) $('#majok').onclick = appliqueMaj;
  const b = $('#cherche'); if (b) b.onclick = async () => { b.disabled = true; const r = await chercheMaj(true); if (!b.isConnected) return; b.disabled = false; toast({ neuf: `La version ${nouvelle} est prête.`, jour: 'Tu as la dernière version.' }[r] || 'Impossible de vérifier : pas de réseau.', 3200); };
}
function retourMaj() { let v = ''; try { v = sessionStorage.getItem('maj') || ''; sessionStorage.removeItem('maj'); } catch (e) {} if (v) toast(plusRecente(v, VERSION) ? 'La nouvelle version n\'est pas encore arrivée. Réessaie dans dix minutes.' : `C'est fait : version ${VERSION}.`, 4000); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) chercheMaj(); });
