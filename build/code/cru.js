/* ---------- Les gros mots en créole : pour adultes, éteints au départ ---------- */
// S.cru : 0 coupés, 1 familier, 2 vulgaire. Rien d'autre n'est gardé, ni âge ni date de naissance.
// [créole, français, source, niveau]. Restent dehors : origine, couleur de peau, sexe, orientation, handicap et tout ce qui est sexuel. Règle et sources dans docs/creole.md.
const JURONS = {
  gf: {
    rage: [['Fanndjen !', 'Bon sang !', 'K', 1], ['Anfan-djen !', 'Bon sang !', 'K', 1], ['Mo manman latò !', 'Oh mon Dieu !', 'K', 1], ['Pandriyò !', 'Bon à rien !', 'K', 1], ['Fontdjenn !', 'Bordel !', 'K', 2], ['Fonngars !', 'Bordel !', 'K', 2], ['Kaka kochon, to pa wonté !', 'Merde de cochon, t\'as pas honte !', 'A', 2]],
    boude: [['Fanndjen, gnanpwen !', 'Bon sang, y en a pas !', 'J', 1], ['Fonngars, mo pa gen !', 'Bordel, j\'en ai pas !', 'J', 2]],
    perd: [['A mantò to ka mantò !', 'Tu mens, menteur !', 'A', 1], ['Lésé mo trankil !', 'Fous-moi la paix !', 'A', 1], ['Kòkòdò !', 'Vaurien !', 'K', 1], ['Fonngars !', 'Bordel !', 'K', 2], ['Sa jwé-a a kaka !', 'Ce jeu, c\'est de la merde !', 'J', 2]],
    gagne: [['Mo ka foutan di zòt !', 'Je me fous de vous !', 'J', 1], ['To pa fouti !', 'T\'en es pas foutu !', 'A', 1], ['Mach !', 'Dégage ! Ça se dit aux chiens.', 'K', 1], ['Alé kaka !', 'Va chier !', 'J', 2]],
    attente: [['Kapon !', 'Trouillard !', 'F', 1], ['Parsou !', 'Feignasse !', 'K', 1], ['To gen kaka-dlo ?', 'T\'as la chiasse ?', 'J', 2], ['Lévé to gogo !', 'Bouge ton cul !', 'J', 2]],
    passe: [['Mo ka foutan !', 'Je m\'en fous !', 'J', 1], ['Fokòl !', 'Va te faire voir !', 'F', 2], ['Mo gogo !', 'Mon cul !', 'J', 2]],
    boudeToi: [['Mo ka foutan di to !', 'Je me fous de toi !', 'J', 1], ['To andan kaka !', 'T\'es dans la merde !', 'J', 2]],
    reproche: [['Malapri !', 'Mal élevé !', 'K', 1], ['Pandriyò !', 'Bon à rien !', 'K', 1], ['Kawka to bouch !', 'Ferme ta gueule !', 'J', 2]]
  },
  gp: {
    rage: [['Tonnè !', 'Tonnerre !', 'P', 1], ['Tonnè di so !', 'Tonnerre du sort !', 'E', 1], ['Tonnè di dyé !', 'Tonnerre de Dieu !', 'E', 1], ['Mèd !', 'Merde !', 'J', 2], ['Anfandlapatri !', 'Salaud !', 'C', 2], ['Bonda manman\'w !', 'Va te faire foutre !', 'V', 2]],
    boude: [['Tonnè, an pa ni !', 'Tonnerre, j\'en ai pas !', 'J', 1], ['Sa sé kaka !', 'C\'est de la merde !', 'J', 2]],
    perd: [['Kouyonnad !', 'Conneries !', 'P', 1], ['Tonnè di so !', 'Tonnerre du sort !', 'E', 1], ['Pa ban mwen gaz !', 'Fais pas chier !', 'C', 2], ['Bonda manman\'w !', 'Va te faire foutre !', 'V', 2]],
    gagne: [['An kouyonné zòt !', 'Je vous ai couillonnés !', 'J', 1], ['Ou santi kaka !', 'Tu pues la merde !', 'V', 2], ['Alé kaka !', 'Va chier !', 'J', 2]],
    attente: [['Jwé, tonnè !', 'Joue, tonnerre !', 'J', 1], ['Ou pè, kouyon ?', 'T\'as peur, couillon ?', 'J', 1], ['Lévé bonda a-w !', 'Bouge ton cul !', 'J', 2]],
    passe: [['An fouben !', 'Je m\'en fous !', 'J', 1], ['Bonda an mwen !', 'Mon cul !', 'J', 2]],
    boudeToi: [['Pé la !', 'Tais-toi !', 'P', 1], ['Ou adan kaka !', 'T\'es dans la merde !', 'J', 2]],
    reproche: [['Pé la !', 'Tais-toi !', 'P', 1], ['Fout ou kouyon !', 'Qu\'est-ce que t\'es con !', 'J', 2]]
  },
  mq: {
    rage: [['Akrétonnè !', 'Sacré tonnerre !', 'C', 1], ['Tonnè di sò !', 'Tonnerre du sort !', 'C', 1], ['Tonnè di dyé !', 'Bon sang !', 'C', 1], ['Kimafoutyésa !', 'C\'est quoi, ce foutoir ?', 'C', 1], ['Med !', 'Merde !', 'C', 2], ['Isalop !', 'Salaud !', 'C', 2], ['Isenbot !', 'Salopard !', 'C', 2], ['Bonda manman\'w !', 'Va te faire foutre !', 'V', 2]],
    boude: [['Akrétonnè !', 'Sacré tonnerre !', 'C', 1], ['Man adan kaka !', 'Je suis dans la merde !', 'J', 2]],
    perd: [['Kouyonnad !', 'Conneries !', 'C', 1], ['Kotjen !', 'Tricheur !', 'C', 1], ['Fout lavi-a red !', 'Bon sang, que la vie est dure !', 'C', 1], ['Man fini chyé !', 'J\'ai perdu, je suis foutu !', 'C', 2], ['Isalop !', 'Salaud !', 'C', 2]],
    gagne: [['Bann ti fet-chat !', 'Bande de petits casse-pieds !', 'C', 1], ['Ou fini chyé !', 'T\'as perdu, t\'es foutu !', 'C', 2], ['Jennen mwen !', 'J\'emmerde tout le monde !', 'C', 2], ['Bann fet-chyé !', 'Bande d\'emmerdeurs !', 'C', 2]],
    attente: [['Jwé, non !', 'Joue, bon sang !', 'C', 1], ['Sa ou ka fout fè a ?', 'Qu\'est-ce que tu fous ?', 'C', 1], ['Lévé bonda\'w !', 'Bouge ton cul !', 'J', 2]],
    passe: [['Man fouben !', 'Je m\'en fous !', 'C', 1], ['Démèdé kò\'w !', 'Démerde-toi !', 'C', 1], ['Bonda-mwen !', 'Mon cul !', 'J', 2]],
    boudeToi: [['Kouyon !', 'Couillon !', 'C', 1], ['Ou adan kaka !', 'T\'es dans la merde !', 'J', 2]],
    reproche: [['Mal-mouton !', 'Imbécile !', 'C', 1], ['Fout ou kouyon !', 'Qu\'est-ce que t\'es con !', 'C', 2], ['Pé djel-ou !', 'Ferme ta gueule !', 'C', 2]]
  }
};
const cru = () => kr() && S.cru; // créole coupé, plus de jurons
const GROSSIER = { jordan: 1.5, wesley: 1.4, sergino: 1.4, stacy: 1.3, fabrice: .5, meilin: .5, georgette: .5, edmond: .4 }; // qui jure le plus
function juron(j, cat) { // parfois, selon le caractère, avec un temps mort entre deux. La liste s'épuise avant de se répéter
  const l = cru() ? (JURONS[langue()][cat] || []).filter(x => x[3] <= S.cru) : []; if (!l.length || Date.now() - (vue.juron || 0) < 9000 || Math.random() > (cat === 'rage' ? .8 : .4) * (GROSSIER[P.gens[j]] || 1)) return false;
  const v = vue.crus ||= {}; v[cat] = (v[cat] || []).filter(x => l.includes(x)); if (!v[cat].length) v[cat] = l.slice().sort(() => Math.random() - .5); vue.juron = Date.now(); parole(j, creoleHTML(v[cat].pop())); vue.mots.at(-1).cru = 1; $(`.jr[data-j="${j}"] .bulle`)?.classList.add('cru'); return true;
}
function rage(p, ms = 600) { // un beau coup du joueur ou de son équipe fait râler un adversaire
  if (!cru()) return; const l = placeGens().filter(j => P.gens[j] !== 'touloulou' && !(estEquipe(P.e) && j === 2)); if (l.length) plus(() => parle(l[Math.random() * l.length | 0], 'rage', p), ms);
}
let cruDit = false;
function rappelCru() { if (cru() && !cruDit) { cruDit = true; toast('Gros mots activés. Tu peux les couper dans la pause.', 4000); } } // une fois par ouverture du jeu, pour qui reprend le téléphone d'un autre
/* Accepter demande deux gestes volontaires, couper n'en demande qu'un. Couper efface aussi la déclaration */
const champCru = () => S.cru ? champ('Gros mots en créole', kr() ? 'Réservé aux adultes. Couper efface ta déclaration de majorité' : 'Le créole à table est coupé : personne ne jure tant qu\'il l\'est', seg([[0, 'Coupés'], [1, 'Familier'], [2, 'Vulgaire']], S.cru, 'data-cru')) : champ('Gros mots en créole', 'Réservé aux adultes. Coupés au départ', '<button class="btn blanc petit" id="cru">Voir et activer</button>');
function brancheCru(f) { if ($('#cru')) $('#cru').onclick = () => accordCru(f); document.querySelectorAll('[data-cru]').forEach(b => b.onclick = () => { const n = +b.dataset.v; if (n === S.cru) return; SON.joue('clic'); if (n > S.cru) return monteCru(f); if (!n) return coupeCru(f); S.cru = n; garde(); f(); }); }
function accordCru(f) {
  feuille(`<h2>Gros mots en créole</h2><p>Réservé aux adultes. Quand la partie s'échauffe, tes camarades lâchent parfois un juron en créole ${idiome().nom}.</p><fieldset class="accord"><legend>Jusqu'où ?</legend><label><input type="radio" name="crun" value="1" checked><span><b>Familier</b><small>Jurons légers, du genre "couillon"</small></span></label><label><input type="radio" name="crun" value="2"><span><b>Vulgaire</b><small>Insultes, même contre toi ou ta mère</small></span></label></fieldset><fieldset class="accord"><legend>Tes deux accords</legend><label><input type="checkbox" id="cru18"><span>J'ai 18 ans ou plus</span></label><label><input type="checkbox" id="cruoui"><span>Je veux voir des gros mots</span></label></fieldset><p class="aide">Aucune insulte raciste, sexiste, homophobe ou sur le handicap. Tu coupes tout d'une touche, ici ou dans la pause. Ta réponse reste sur cet appareil.</p><div class="actions"><button class="btn" id="cruok" disabled>Activer</button><button class="btn blanc" data-ferme>Non merci</button></div>`);
  const pret = () => $('#cru18').checked && $('#cruoui').checked; $('#cru18').onchange = $('#cruoui').onchange = () => { $('#cruok').disabled = !pret(); }; $('[name=crun]').focus({ preventScroll: true });
  $('#cruok').onclick = () => { if (!pret()) return; S.cru = +$('[name=crun]:checked').value; cruDit = true; garde(); fermeFeuille(); f(); toast('Gros mots activés.'); };
}
function monteCru(f) { feuille('<h2>Passer au vulgaire ?</h2><p>Insultes, même contre toi ou ta mère.</p><div class="actions"><button class="btn" id="cruok">Passer au vulgaire</button><button class="btn blanc" data-ferme>Rester en familier</button></div>'); $('#cruok').onclick = () => { S.cru = 2; garde(); fermeFeuille(); f(); }; }
function coupeCru(f) { S.cru = 0; garde(); vue.mots = (vue.mots || []).filter(m => !m.cru); document.querySelectorAll('.bulle.cru').forEach(x => x.remove()); f(); if (!tiroir) toast('Gros mots coupés.'); }
