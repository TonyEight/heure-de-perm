/* ---------- Le créole guyanais de la table ---------- */
// Une réplique : [créole, français, source, pour]. La liste sourcée est dans docs/creole.md, un test vérifie qu'elle est à jour.
// Sources : P projet de programme de collège 2025, B programme 2011 (colonne Guyane), K lexique Kaseko, N petit lexique de neferee, W Wikipédia, J phrase composée pour le jeu avec des mots attestés.
// Pour : e en équipe seulement, s chacun pour soi seulement, k jeux de cartes seulement, d domino seulement.
const PALO = {
  salut: [['A kouman to fika ?', 'Comment tu vas ?', 'P'], ['Ki nòv ?', 'Quoi de neuf ?', 'K'], ['Ou a ou kaz !', 'Bienvenue !', 'N'], ['Vini !', 'Viens !', 'P'], ['Annou jwé !', 'Allons-y, on joue !', 'J'], ['Mo la pyanm-pyanm !', 'Je suis en pleine forme !', 'P']],
  bat: [['Koupé !', 'Coupe !', 'K', 'k'], ['Séparé !', 'Partage, distribue !', 'K', 'k'], ['Antann roun tibi !', 'Attends un peu !', 'P'], ['Véyé !', 'Surveille !', 'P'], ['Pa kouri ! Rété trankil !', 'Ne cours pas ! Reste tranquille !', 'B'], ['Mo ka fè vit !', 'Je fais vite !', 'B']],
  bon: [['A tchika !', 'C\'est facile !', 'N'], ['A poko dilo pou mouyé mo !', 'Ce n\'est rien du tout !', 'N'], ['I ka fè cho !', 'Il fait chaud !', 'N'], ['Bidjoul !', 'Joli !', 'K'], ['Mo ké renté to !', 'Je vais te battre à plate couture !', 'J', 's'], ['Tandé !', 'Tu vois !', 'K'], ['Gadé sa !', 'Regarde ça !', 'J'], ['Chwit !', 'Délicieux !', 'K'], ['Pran sa !', 'Prends ça !', 'J'], ['To pè ?', 'Tu as peur ?', 'J'], ['Pa gadé mo kart !', 'Ne regarde pas mes cartes !', 'J', 'k'], ['Mo sa roun dòkò !', 'Je suis très fort !', 'J'], ['Mo ké gannyen !', 'Je vais gagner !', 'J', 's'], ['Nou divan !', 'On est devant !', 'B', 'e'], ['A sa menm !', 'C\'est exactement ça !', 'B']],
  claque: [['Kouté sa !', 'Écoute ça !', 'P'], ['Panga !', 'Attention !', 'P'], ['Fout !', 'Oh là là !', 'K'], ['Mo manman !', 'Oh mon Dieu !', 'K'], ['Tchouboum !', 'Boum !', 'P']],
  boude: [['Gnanpwen !', 'Il n\'y en a pas !', 'K'], ['Dévenn !', 'La malchance !', 'K'], ['Mo pa gen !', 'Je n\'ai pas !', 'J'], ['Zen ké kròk...', 'C\'est difficile...', 'K'], ['Awa, sa pa posib !', 'Non, ce n\'est pas possible !', 'P']],
  boudeToi: [['Zafè kò !', 'Tant pis !', 'K'], ['Ki nòv ?', 'Quoi de neuf ?', 'K'], ['To pa gen ?', 'Tu n\'as pas ?', 'J'], ['Sa pa ka fè anyen.', 'Tant pis, ce n\'est rien.', 'K'], ['Kouraj !', 'Courage !', 'B'], ['Pa kòlè !', 'Ne te fâche pas !', 'P']],
  passe: [['Awa !', 'Non !', 'P'], ['Pa mo !', 'Pas moi !', 'P'], ['Mo pa pouvé !', 'Je ne peux pas !', 'P'], ['Défann !', 'Pas question !', 'K'], ['Pòkò...', 'Pas encore...', 'K'], ['N\'a wè !', 'On verra bien !', 'K'], ['Janmen !', 'Jamais !', 'B'], ['Mo non pli !', 'Moi non plus !', 'P']],
  dernier: [['Panga !', 'Attention !', 'P'], ['Talò !', 'Bientôt !', 'K'], ['Nou ké wè !', 'On verra bien !', 'K'], ['Antann mo !', 'Attends-moi !', 'B'], ['Pi ta !', 'À bientôt !', 'N']],
  gagne: [['Mo gannyen !', 'J\'ai gagné !', 'J', 's'], ['Nou gannyen !', 'On a gagné !', 'B', 'e'], ['Nou bay yé oun plich !', 'On leur a mis une raclée !', 'B', 'e'], ['Kawka !', 'Terminé, plus de discussion !', 'K'], ['Mo renté zòt !', 'Je vous ai battus à plate couture !', 'J', 's'], ['Mo tchò kontan !', 'J\'ai le cœur content !', 'P'], ['Grémési !', 'Grand merci !', 'P']],
  perd: [['A pa vrè !', 'C\'est pas vrai !', 'P'], ['Mo pa dakò !', 'Je ne suis pas d\'accord !', 'P'], ['Koté sa !', 'Tu parles !', 'K'], ['A ten !', 'Bien sûr, c\'est ça !', 'K'], ['Atchen !', 'Bien sûr, c\'est ça !', 'K'], ['Sa pa bon !', 'Ce n\'est pas bien !', 'B'], ['Mo las !', 'Je n\'en peux plus !', 'P'], ['Kò-a krazé !', 'Je suis à plat !', 'P'], ['A lavi-a ki konsa !', 'C\'est la vie !', 'B'], ['Vayan !', 'Fortiche !', 'B']],
  cochon: [['Kochon ! Kochon !', 'Cochon ! Cochon !', 'J', 'd'], ['Kochon boukannen !', 'Cochon boucané !', 'J', 'd']],
  ami: [['Dakò !', 'D\'accord !', 'P'], ['Joli !', 'Joli !', 'B'], ['Mé li !', 'Le voilà !', 'B'], ['To byen travay !', 'Tu as bien travaillé !', 'B'], ['Nou divan !', 'On est devant !', 'B', 'e'], ['To gen rézon !', 'Tu as raison !', 'J'], ['Enren !', 'Oui !', 'P'], ['Mo osi !', 'Moi aussi !', 'P'], ['Pa gen problenm !', 'Pas de problème !', 'P']],
  nous: [['Nou gannyen !', 'On a gagné !', 'B'], ['Yé pédi !', 'Ils ont perdu !', 'B'], ['Félisitasyon !', 'Félicitations !', 'B'], ['Nou bay yé oun plich !', 'On leur a mis une raclée !', 'B']],
  reproche: [['A to ki fè nou pédi !', 'C\'est toi qui nous as fait perdre !', 'B'], ['Kouraj !', 'Courage !', 'B'], ['A pa anyen !', 'Ce n\'est rien !', 'B']],
  surge: [['Panga !', 'Attention !', 'P'], ['Véyé !', 'Surveille !', 'P'], ['Arété !', 'Arrêtez !', 'P']],
  attente: [['Atchwèlman !', 'Maintenant !', 'K'], ['Pitché !', 'Accélère !', 'K'], ['A to pou jwé !', 'C\'est à toi de jouer !', 'P'], ['Pézé !', 'Accélère !', 'K'], ['Koumansé !', 'Commence !', 'P'], ['Kalkilé !', 'Calcule !', 'P'], ['To ka dronmi ?', 'Tu dors ?', 'J'], ['A kilèr i fika ?', 'Quelle heure est-il ?', 'N'], ['Parsou-mouton !', 'Gros paresseux !', 'K']]
};
const ADIEU = [['A ounòt solèy !', 'À la prochaine !', 'P'], ['Maché byen !', 'Porte-toi bien !', 'N'], ['Nou wa wè !', 'On se reverra !', 'P'], ['A tanto !', 'À tout à l\'heure !', 'P'], ['Nou ké wè dimen bonmanten !', 'On se voit demain matin !', 'P']];
const KRIK = [['Krik !', 'Le conteur appelle.', 'P'], ['Krak !', 'Le public répond.', 'P'], ['Mésyékrik !', 'Le conteur appelle plus fort.', 'P'], ['Mésyékrak !', 'Le public répond plus fort.', 'P'], ['Aboubou !', 'Le conteur relance.', 'P'], ['Bya !', 'Le public est toujours là.', 'P']];
const CHIF = ['zéro', 'roun', 'dé', 'trwa', 'kat', 'senk', 'sis']; // les chiffres d'un domino

// Les dolos, proverbes guyanais : [créole, traduction, sens, source]. C : La Guyane des proverbes, d'Auxence Contout, cité par Kaseko. G : blog guyancaravel. L : Jean-Paul Lidois, H : Lafcadio Hearn, orthographe modernisée. M : page de Kaseko sur un mariage en créole.
const DOLOS = [
  ['Tout jwé sa jwé, mé bwa la zòrè, sa pa jwé.', 'Tout jeu est un jeu, mais un bout de bois dans l\'oreille, ce n\'est pas jouer.', 'On peut rire de tout, sauf de ce qui fait mal.', 'H'],
  ['A grenn douri ka plen sak douri.', 'C\'est grain par grain que le riz remplit le sac.', 'Petit à petit, on y arrive.', 'W'],
  ['Roun lanmen lavé ròt.', 'Une main lave l\'autre.', 'Il faut s\'entraider.', 'W'],
  ['Roun chyen pa ka kouri dèyè dé zo.', 'Un chien ne court pas après deux os.', 'On ne court pas deux lièvres à la fois.', 'W'],
  ['Sa ki la pou to dilo pa ka charyél.', 'Ce qui est là pour toi, l\'eau ne l\'emporte pas.', 'Ce qui doit arriver arrivera.', 'W'],
  ['Chyen pa ka fè chat.', 'Un chien ne fait pas de chat.', 'On tient de ses parents.', 'W'],
  ['Lò poul lévé asou dizé, a manjé i ka sasé.', 'Quand la poule a fini de couver, elle cherche à manger.', 'Tout travail mérite salaire.', 'W'],
  ['Tanbou ka fè gran son pas so andidan vid.', 'Le tambour fait grand bruit parce qu\'il est vide.', 'Qui se vante cache un manque.', 'C'],
  ['Divan tanbou, galman pa la.', 'Devant le tambour, pas de prétexte.', 'Au pied du mur, on montre ce qu\'on vaut.', 'C'],
  ['Tanbou lwen gen bèl son.', 'Le tambour lointain a un joli son.', 'Ce qu\'on n\'a pas paraît toujours mieux.', 'C'],
  ['Dansé fini, tanbou toujou tro lou.', 'La danse finie, le tambour est toujours trop lourd.', 'Après la fête, il faut ranger.', 'C'],
  ['Tout tanbou pa gen bèl son.', 'Tous les tambours n\'ont pas un joli son.', 'Il faut se méfier des apparences.', 'C'],
  ['Tout tanbou pouvé chanjé di tibwa.', 'Tout tambour peut changer de baguettes.', 'Personne n\'est irremplaçable.', 'C'],
  ['To ka dansé lò tanbou ka bat.', 'Tu danses quand le tambour bat.', 'Chaque effet a sa cause.', 'C'],
  ['A ou menm ka bat ou tanbou, a ou menm ka dansé !', 'C\'est toi qui bats le tambour, et c\'est toi qui danses !', 'Celui qui pose la question donne aussi la réponse.', 'C'],
  ['Ti poul swiv ti kanna épi i néyé.', 'Le poussin a suivi le caneton et il s\'est noyé.', 'Suivre les autres peut coûter cher.', 'P'],
  ['Béf douvan bwè bon dilo.', 'Le bœuf de devant boit la bonne eau.', 'Les premiers arrivés sont les mieux servis.', 'G'],
  ['Tro présé pa fè jou louvri.', 'Être trop pressé ne fait pas lever le jour.', 'Rien ne sert de se précipiter.', 'G'],
  ['Gro gogo, a pa tanbou.', 'Un gros derrière n\'est pas un tambour.', 'Il ne faut pas se fier aux apparences.', 'C'],
  ['Ou pa ka lésé djòl tanbou pou bat la so gogo.', 'On ne laisse pas la peau du tambour pour frapper sur son derrière.', 'Il faut s\'adresser à la bonne personne.', 'C'],
  ['Sa ki andan tchò gnanm, a kouto oun so ki savé.', 'Ce qu\'il y a dans le cœur de l\'igname, seul le couteau le sait.', 'On ne connaît vraiment que ce qu\'on ouvre.', 'L'],
  ['Mo sa féy tayòv, larozé pa ka touché mo.', 'Je suis une feuille de taro, la rosée ne me mouille pas.', 'Les moqueries glissent sur moi.', 'L'],
  ['Dilo tombé pa gen ranmasé.', 'L\'eau renversée ne se ramasse pas.', 'Ce qui est fait est fait.', 'L'],
  ['Kabrit li ka monté ròch, li désann.', 'La chèvre qui monte sur le rocher doit en redescendre.', 'Qui est en haut un jour peut être en bas le lendemain.', 'H'],
  ['Pou manjé, tout bon ; pou palé, pa tout palò.', 'Pour manger, tout est bon ; pour parler, pas toute parole.', 'Il y a des choses qu\'on garde pour soi.', 'H'],
  ['Sa tourt di laro bwa, a pa sa li di anba trap.', 'Ce que la tourterelle dit en haut de l\'arbre, elle ne le dit pas sous le piège.', 'On fait le fier tant qu\'il n\'y a pas de danger.', 'L'],
  ['Si koulèv oulé viv, li pa pronminen gran chimen.', 'Si la couleuvre veut vivre, elle ne se promène pas sur le grand chemin.', 'Pour durer, mieux vaut rester discret.', 'H'],
  ['Poul sasé pangnen, pangnen kouvri li.', 'La poule a cherché le panier, le panier l\'a recouverte.', 'Qui cherche les ennuis les trouve.', 'L'],
  ['Ago pa géri maleng.', 'Pardon ne guérit pas la plaie.', 'S\'excuser ne répare pas tout.', 'H'],
  ['Piti moun ka kouri, yé pa savé séré.', 'Les petits courent, ils ne savent pas se cacher.', 'Cacher son jeu, ça s\'apprend.', 'L'],
  ['Sa ki gadé gran bwa yé kòlè pa brilé yé.', 'Celui qui regarde la forêt avec des yeux en colère ne la brûle pas.', 'La colère seule ne change rien.', 'H'],
  ['A pa kou oun manman kòlè, li ka bat so pitit.', 'Ce n\'est pas parce qu\'une mère est en colère qu\'elle bat son enfant.', 'Une menace n\'est pas toujours suivie d\'effet.', 'L'],
  ['Piti pa kouté so manman, li ka mouri gran solèy midi.', 'Le petit qui n\'écoute pas sa mère meurt au grand soleil de midi.', 'Il faut écouter ceux qui savent.', 'H'],
  ['Gran kouté piti, piti kouté gran.', 'Les grands écoutent les petits, les petits écoutent les grands.', 'On apprend toujours des autres.', 'M']
];

// Les masak, devinettes guyanaises : [question, traduction, réponse, traduction, source]. Q : Auxence Contout cité par A nou Kapel. R : Krakemanto. D : Léon-Gontran Damas.
const MASAK = [
  ['Ti koulan anba pon ?', 'Un petit courant sous un pont ?', 'Lang', 'la langue', 'Q'],
  ['Mo ka sabré divan, dèyè ka bouché ?', 'Je coupe devant, ça se referme derrière ?', 'Zégwi ké fil', 'l\'aiguille et le fil', 'R'],
  ['Mo isi, mo laba ?', 'Je suis ici, je suis là-bas ?', 'Wéy', 'l\'œil', 'Q'],
  ['Pou mo tchenbé dibout, fodré mo vant plen ?', 'Pour tenir debout, il me faut le ventre plein ?', 'Sak', 'le sac', 'R'],
  ['Dilo monté morn ?', 'De l\'eau qui a grimpé la colline ?', 'Koko', 'la noix de coco', 'Q'],
  ['Trou san fon ?', 'Un trou sans fond ?', 'Bag', 'la bague', 'D'],
  ['Roun ranmyé ka chanté asou trwa montangn ?', 'Un ramier chante sur trois montagnes ?', 'Chodyè', 'la marmite, sur ses trois pierres', 'R'],
  ['Mo ka maché, li ka maché. Mo rété, li rété ?', 'Je marche, il marche. Je m\'arrête, il s\'arrête ?', 'Mo lonb', 'mon ombre', 'J']
];

const kr = () => ['non', 'peu', 'souvent', 'partout'].indexOf(S.r.creole); // 0 : aucun créole, 3 : presque partout
const BAGOU = { georgette: 1.5, edmond: 1.5, sergino: 1.3, wesley: 1.25, jordan: 1.15, stacy: 1.1, tou: .8, meilin: .8, rosangela: .7, fabrice: .45 }; // qui parle le plus créole à table
const parleCreole = j => Math.random() < [0, .25, .55, .95][kr()] * (kr() === 3 ? 1 : BAGOU[P.gens[j]] || 1);
const colle = t => t.replace(/ ([!?])/g, '\u00a0$1'), creoleHTML = x => `<b lang="gcr">${colle(x[0])}</b>${S.r.trad && x[0] !== x[1] ? `<small>${colle(x[1])}</small>` : ''}`; // le point d'exclamation reste avec son mot
function sortPalo(cat) { // une réplique de la bonne famille, sans répétition, notée dans le carnet
  const eq = estEquipe(P.e), ok = x => !x[3] || ({ e: eq, s: !eq, k: P.jeu !== 'domino', d: P.jeu === 'domino' })[x[3]], l = PALO[cat].filter(ok), v = vue.palo ||= {}; v[cat] = (v[cat] || []).filter(x => l.includes(x)); if (!v[cat].length) v[cat] = l.slice().sort(() => Math.random() - .5);
  return v[cat].pop();
}
function entend(x) { if (!S.palo[x[0]]) { S.palo[x[0]] = 1; if (Object.keys(S.palo).length >= 30) grave('oreille'); } }
function ditCreole(j, x, ms = 2300) { entend(x); dit(j, creoleHTML(x), false, S.r.trad ? ms : 1700); }
function salue() { // en début de partie, on se dit bonjour. Le soir, un conteur lance parfois "Krik !"
  if (!kr() || S.r.repliques === 'aucune') return; const l = placeGens().filter(j => P.gens[j] !== 'touloulou'); if (!l.length) return; const j = l[Math.random() * l.length | 0], h = P.type === 'niveau' ? parseInt(NIVEAUX[P.id].h) : new Date().getHours(), b = h >= 12 || h < 4 ? ['Bonswè !', 'Bonsoir !', 'P'] : ['Bonjou !', 'Bonjour !', 'P'];
  if (P.ciel === 'nuit' && l.length > 1 && Math.random() < .5) { const q = l.find(x => x !== j), k = 2 * (Math.random() * 3 | 0); ditCreole(j, KRIK[k], 1500); return void plus(() => ditCreole(q, KRIK[k + 1], 1500), 900 * Math.max(.5, RY())); }
  ditCreole(j, b, 1500); plus(() => ditCreole(j, sortPalo('salut')), 1600 * Math.max(.5, RY()));
}
function doloDuJour() { // à la fin d'une partie, un proverbe de plus dans le carnet
  if (!kr()) return ''; const neufs = DOLOS.filter(d => !S.dolos[d[0]]), l = neufs.length ? neufs : DOLOS, d = l[neufs.length ? 0 : Math.random() * l.length | 0]; S.dolos[d[0]] = 1; if (Object.keys(S.dolos).length >= DOLOS.length) grave('dolo'); const a = ADIEU[Math.random() * ADIEU.length | 0]; entend(a);
  return `<div class="dolo"><small>${neufs.length ? 'Un dolo de plus dans ton carnet' : 'Le dolo de la table'}</small><p lang="gcr">${d[0]}</p><span>${d[1]} <i>${d[2]}</i></span><small class="adieu"><b lang="gcr">${a[0]}</b> ${a[1]}</small></div>`;
}
function masakHTML() { // une fois par partie au plus, entre deux donnes : un masak à deviner, sous le bouton pour ne retarder personne
  if (!kr() || S.r.repliques === 'aucune' || S.r.suite || P.masak !== undefined || Math.random() > [0, .2, .4, .6][kr()]) return ''; const l = placeGens().filter(j => P.gens[j] !== 'touloulou'); if (!l.length) return '';
  const j = l.sort((a, b) => (BAGOU[P.gens[b]] || 1) - (BAGOU[P.gens[a]] || 1))[0], neufs = MASAK.map((_, i) => i).filter(i => !S.masak[MASAK[i][0]]), i = neufs.length ? neufs[0] : Math.random() * MASAK.length | 0, m = MASAK[i]; P.masak = i;
  const choix = [i, ...MASAK.map((_, k) => k).filter(k => k !== i).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5);
  return `<div class="masak" id="masak"><small>${qui(j).nom} lance une devinette</small><p class="appel" lang="gcr"><b>Masak masak ?</b> <span>Kanm !</span></p><p lang="gcr">${colle(m[0])}</p>${S.r.trad ? `<small>${colle(m[1])}</small>` : ''}<div class="choix">${choix.map(k => `<button data-m="${k}"><b lang="gcr">${MASAK[k][2]}</b><small>${MASAK[k][3]}</small></button>`).join('')}</div><p class="mot" role="status"></p></div>`;
}
function brancheMasak() {
  const b = $('#masak'); if (!b) return; const m = MASAK[P.masak]; b.querySelectorAll('[data-m]').forEach(x => x.onclick = () => {
    const ok = +x.dataset.m === P.masak; b.querySelectorAll('[data-m]').forEach(y => { y.disabled = true; y.className = +y.dataset.m === P.masak ? 'bon' : y === x ? 'faux' : ''; }); SON.joue(ok ? 'gagne' : 'clic'); vibre(12);
    b.querySelector('.mot').innerHTML = ok ? `<b lang="gcr">${colle('Bidjoul !')}</b> Trouvé, c'est noté dans ton carnet.` : `<b lang="gcr">${colle('Awa !')}</b> C'était ${m[3]}.`; if (ok) { S.masak[m[0]] = 1; if (Object.keys(S.masak).length >= MASAK.length) grave('masak'); } garde();
  });
}
function annonceBoude(j) { // au domino, on dit ce qu'on n'a pas : "Gnanpwen trwa, gnanpwen sis !"
  const l = [...new Set(P.e.bouts)]; if (!kr() || S.r.repliques === 'aucune' || P.gens[j] === 'touloulou' || !parleCreole(j)) return parle(j, 'boude', .5); const x = l.map(n => 'gnanpwen ' + CHIF[n]).join(', ') + ' !', f = 'Pas de ' + l.join(', pas de ') + ' !'; dit(j, creoleHTML([x[0].toUpperCase() + x.slice(1), f]), false, 2300);
}
const bi = (creole, fr) => kr() === 3 ? `<span class="bi"><b lang="gcr">${colle(creole)}</b><small>${fr}</small></span>` : fr; // en "Presque tout", les boutons aussi parlent créole
const aToiHTML = fr => kr() > 1 ? `<span class="dit kr"><b lang="gcr">A to pou jwé !</b><small>${fr}</small></span>` : `<span class="dit">${fr}</span>`;
const bonjour = () => { const h = new Date().getHours(), soir = h >= 12 || h < 4; return `<b lang="gcr">${soir ? 'Bonswè' : 'Bonjou'}</b>`; }; // en Guyane, on dit bonsoir dès midi
const carnetCreole = () => {
  const toutes = [...new Map([...Object.values(PALO).flat(), ...ADIEU, ...KRIK].map(x => [x[0], x])).values()], vus = toutes.filter(x => S.palo[x[0]]), nd = DOLOS.filter(d => S.dolos[d[0]]), nm = MASAK.filter(m => S.masak[m[0]]);
  return `<h2>Le créole de la table</h2><p>Chaque partie finie apporte un dolo, un proverbe guyanais. Les phrases entendues à table se notent ici.</p><h3>Dolos, ${nd.length} sur ${DOLOS.length}</h3>${nd.length ? nd.map(d => `<div class="dolo"><p lang="gcr">${d[0]}</p><span>${d[1]} <i>${d[2]}</i></span></div>`).join('') : '<p>Aucun pour l\'instant. Termine une partie.</p>'}<h3>Masak, ${nm.length} sur ${MASAK.length}</h3>${nm.length ? `<table class="tab mots">${nm.map(m => `<tr><td lang="gcr"><b>${colle(m[0])}</b><br>${m[2]}</td><td>${colle(m[1])}<br>${m[3]}</td></tr>`).join('')}</table>` : '<p>Entre deux donnes, quelqu\'un lance parfois "Masak masak ?". La table répond "Kanm !", puis il faut deviner.</p>'}<h3>Entendu à table, ${vus.length} sur ${toutes.length}</h3>${vus.length ? `<table class="tab mots">${vus.map(x => `<tr><td lang="gcr"><b>${colle(x[0])}</b></td><td>${colle(x[1])}</td></tr>`).join('')}</table>` : '<p>Tends l\'oreille, ça parle.</p>'}
<h3>Compter ses dominos</h3><div class="chif">${CHIF.map((x, i) => `<span>${dominoSVG(i, i, S.r.bois)}<b lang="gcr">${x}</b></span>`).join('')}</div><h3>Pour s'y retrouver</h3><table class="tab mots">${[['mo, to, li', 'je, tu, il ou elle'], ['nou, zòt, yé', 'nous, vous, ils ou elles'], ['Mo ka jwé', 'Je joue, je suis en train de jouer'], ['Mo ké jwé', 'Je jouerai'], ['Mo té ka jwé', 'Je jouais'], ['Mo pa ka jwé', 'Je ne joue pas'], ['Annou jwé', 'Jouons'], ['Mo kart', 'Ma carte'], ['Kart-a, kart-ya', 'La carte, les cartes']].map(x => `<tr><td lang="gcr"><b>${x[0]}</b></td><td>${x[1]}</td></tr>`).join('')}</table>`;
};
