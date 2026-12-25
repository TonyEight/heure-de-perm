/* ---------- Le lycée : camarades, années, gravures, répliques ---------- */
// av : dessin du visage, voir visages.js.
const GENS = {
  naomie: { nom: 'Naomie', av: { g: 'f', p: '#7a4a2e', c: 'tresses', k: '#23140f', t: 'chemise', h: '#f4f1e8', a: ['lunettes', 'puce'] }, bio: 'Calcule tout, parle peu. Le meilleur bras droit du lycée.', mot: 'Tu as fini par compter les atouts. Ma mission est terminée. Garde-moi une place à ta table.' },
  wesley: { nom: 'Wesley', av: { g: 'm', p: '#5a3422', c: 'degrade', k: '#1a0f0c', t: 'maillot', h: '#d8322b', a: ['envers', 'chaine'] }, bio: 'Fait trembler la table à chaque domino. La table s\'en souvient.', mot: 'Six cochons dans la même année, je les ai comptés. On se retrouve sur le capot de ma voiture.' },
  meilin: { nom: 'Mei-Lin', av: { g: 'f', p: '#efc79c', c: 'frange', k: '#16131c', t: 'polo', h: '#e79a12', a: [] }, bio: 'A appris le poker chinois à toute la seconde. Regrette un peu.', mot: 'Je t\'ai tout appris, sauf le jour où je te laisse gagner. Ce n\'était pas aujourd\'hui.' },
  jordan: { nom: 'Jordan', av: { g: 'm', p: '#8d5a3a', c: 'vanilles', k: '#2a1811', t: 'capuche', h: '#2f5fc4', a: ['duvet', 'puce'] }, bio: 'Commente chaque carte, surtout les siennes. Sort en jwéfarin à chaque carnaval. Grosse ambiance, petit jeu.', mot: 'Je te laisse mon numéro et mon record de belotes oubliées. Personne ne fera mieux. A ounòt solèy !' },
  fabrice: { nom: 'Fabrice', av: { g: 'm', p: '#f2c6a5', c: 'meche', k: '#b57a33', t: 'tee', h: '#4fa893', a: ['cordon'] }, bio: 'Arrivé de métropole en septembre. Apprend vite, surtout à dire non aux dernières cartes.', mot: 'Je suis arrivé sans connaître personne. Merci de m\'avoir fait une place, et tous ces cochons.' },
  rosangela: { nom: 'Rosângela', av: { g: 'f', p: '#c08a5e', c: 'boucles', k: '#3a2016', t: 'debardeur', h: '#1f9a6b', a: ['creoles'] }, bio: 'Rit très fort, puis pose le 2 de pique.', mot: 'Saudade déjà. Si tu passes de l\'autre côté de l\'Oyapock, tu sais où est la table.' },
  tou: { nom: 'Tou', av: { g: 'm', p: '#d9a573', c: 'pique', k: '#141118', t: 'capuche', h: '#5d3aa3', a: ['ecouteurs'] }, bio: 'Interne. Rentre à Cacao le vendredi, revient le lundi avec des ramboutans et deux coups d\'avance.', mot: 'Le marché du dimanche, la grande table du fond. Apporte tes cartes, je m\'occupe de la soupe.' },
  sergino: { nom: 'Sergino', av: { g: 'm', p: '#4a2a1c', c: 'locks', k: '#1c100c', t: 'tee', h: '#d9661a', a: ['bouc'] }, bio: 'Grave des tembés au coin des tables, tient le tambour foulé au vidé. Ne se presse jamais.', mot: 'J\'ai gravé ton nom sous la table du fond. Il y sera encore quand on aura des cheveux blancs.' },
  kadi: { nom: 'Kadi', av: { g: 'f', p: '#a86b42', c: 'long', k: '#17110f', t: 'tee', h: '#c73a6b', a: ['perles'] }, bio: 'Interne, vient de Maripasoula. Lit le jeu comme on lit le fleuve.', mot: 'Sur le fleuve on dit que celui qui part revient avec l\'eau haute. À bientôt donc.' },
  stacy: { nom: 'Stacy', av: { g: 'f', p: '#9a6440', c: 'chignon', k: '#2b1712', t: 'polo', h: '#2391b0', a: ['creoles'] }, bio: 'Déléguée de classe. Connaît le règlement, surtout les trous dedans.', mot: 'Vu et approuvé par la déléguée. Moyenne générale : trop de belote, assez de cœur.' },
  edmond: { nom: 'M. Edmond', av: { g: 'm', v: 1, p: '#5e3a26', c: 'court', k: '#d9d4cb', t: 'chemise', h: '#7f8f6a', a: ['moustache', 'chapeau'] }, bio: 'Gardien du lycée depuis toujours. Trois générations de cochons à son actif.', mot: 'J\'ai mis un cochon à ton oncle en 1974. Toi, tu m\'as fait transpirer. Maché byen, porte-toi bien. Et ferme la grille.' },
  georgette: { nom: 'Tatie Georgette', av: { g: 'f', v: 1, p: '#6d4129', c: 'court', k: '#8a827c', t: 'tee', h: '#f0c98a', a: ['foulard', 'creoles', 'perles'] }, bio: 'Tient le snack devant le portail. Krétik, ramiken, sispa : elle te sert, coupe ton as et rend la monnaie.', mot: 'Tu me dois encore deux sodas et une revanche. Maché byen là-bas, mon enfant, et mange.' },
  blaise: { nom: 'M. Blaise', av: { g: 'm', v: 1, p: '#8a5838', c: 'chauve', k: '#241612', t: 'chemise', h: '#dfe5ea', a: ['lunettes', 'cravate', 'bouc'] }, bio: 'Le surgé. Confisque les jeux depuis vingt ans. Range tout dans une armoire, sauf un.', mot: 'Je te rends tes trois jeux confisqués. Je garde le quatrième, il porte chance.' },
  touloulou: { nom: 'Le touloulou', av: { g: 'f', p: '#e8372c', c: 'masque', k: '#e8372c', t: 'tee', h: '#e0302a', a: [] }, bio: 'Robe, gants, masque, voix changée. Personne ne sait qui c\'est. Tout le monde a une théorie.', mot: 'Tu ne sauras jamais. Mais j\'étais dans ta classe.' }
};
// Le caractère à table : mémoire et audace de -1 à 1, allure (1 : normale), façon de battre les cartes
const TEMPER = {
  naomie: { memoire: 1, audace: -.3, pose: 1.15, bat: 'soigneux' }, wesley: { memoire: -.4, audace: 1, pose: .65, bat: 'frime' }, meilin: { memoire: .7, audace: .2, pose: .85, bat: 'bien' }, jordan: { memoire: -.8, audace: .6, pose: .85, bat: 'brouillon' }, fabrice: { memoire: -.4, audace: -.4, pose: 1.25, bat: 'normal' },
  rosangela: { memoire: .1, audace: .7, pose: .85, bat: 'bien' }, tou: { memoire: .6, audace: -.1, pose: 1.1, bat: 'normal' }, sergino: { memoire: .3, audace: -.5, pose: 1.45, bat: 'lent' }, kadi: { memoire: .8, audace: 0, pose: 1.05, bat: 'normal' }, stacy: { memoire: .4, audace: -.6, pose: 1, bat: 'soigneux' },
  edmond: { memoire: .9, audace: .1, pose: 1.5, bat: 'lent' }, georgette: { memoire: .5, audace: .3, pose: .7, bat: 'presse' }, blaise: { memoire: .5, audace: -.2, pose: .9, bat: 'soigneux' }, touloulou: { memoire: 0, audace: .8, pose: 1, bat: 'brouillon' }
};
const ELEVES = ['naomie', 'wesley', 'meilin', 'jordan', 'fabrice', 'rosangela', 'tou', 'sergino', 'kadi', 'stacy'];

// Un niveau : titre, lieu, moment, jeu, force des adversaires (0 à 4), gens (le deuxième est le partenaire en équipe), règles, contexte, texte
const D3 = { joueurs: 3, chire: true }, D4 = { joueurs: 4, chire: false }, DE = { joueurs: 4, equipes: true, chire: false };
const BC = c => ({ cible: c, annonces: false }), BA = c => ({ cible: c, annonces: true }), BK = c => ({ contree: true, cible: c, annonces: false, sansTout: false });
const PC = n => ({ variante: 'course', donnes: n });
const N = (titre, lieu, h, jeu, f, gens, o, x, texte) => ({ titre, lieu, h, jeu, f, gens, o, texte, ciel: 'matin', surge: 0, coef: 1, ...x });
const ANNEES = [
  { nom: 'Seconde', sous: 'Trouver sa table', periodes: [
    ['Septembre, la rentrée', [
      N('Le banc du fond', 'Préau', '10 h', 'domino', 0, ['fabrice', 'jordan'], D3, { but: 'cochon' }, 'Premier jour. Jordan sort une boîte de dominos de son sac comme on sort un trésor. "Annou jwé !" On joue.'),
      N('La place à côté de Naomie', 'Permanence', '11 h', 'belote', 0, ['fabrice', 'naomie', 'jordan'], BC(301), { but: 'dedans' }, 'Il manque quelqu\'un pour la belote. Naomie pousse une chaise du pied, sans lever les yeux.'),
      N('Mei-Lin distribue', 'Coursive', '10 h', 'chinois', 0, ['fabrice', 'meilin', 'jordan'], PC(3), { but: 'cinq' }, 'Treize cartes chacun. "Le 2 est la plus forte. Le reste, tu vas comprendre en perdant."'),
      N('Premier cochon', 'Sous le manguier', '12 h', 'domino', 1, ['wesley', 'fabrice'], D3, { ciel: 'midi', but: 'cochon' }, 'Wesley annonce que quelqu\'un sera cochon avant la sonnerie. Il regarde surtout toi. "Véyé to kò !" Prends garde à toi.')]],
    ['Octobre, prof absent', [
      N('Deux heures devant nous', 'Permanence', '9 h', 'belote', 0, ['jordan', 'naomie', 'stacy'], BC(501), { but: 'large' }, 'Le prof de maths est absent. La nouvelle fait le tour du bâtiment en onze secondes.'),
      N('Trois sur un banc', 'Coursive', '14 h', 'chinois', 0, ['meilin', 'fabrice'], { ...PC(3), joueurs: 3 }, { ciel: 'midi', but: 'cinq' }, 'Jordan est à l\'infirmerie. À trois, treize cartes dorment sur le banc. Celle que tu attends y est peut-être.'),
      N('Retour de cantine', 'Préau', '13 h', 'domino', 1, ['wesley', 'jordan', 'stacy'], D4, { ciel: 'midi', but: 'bloque' }, 'Quatre autour de la table, zéro domino au repos. Toute la chaîne se lit, si tu regardes bien.'),
      N('Tierce, cinquante, cent', 'Permanence', '15 h', 'belote', 1, ['stacy', 'naomie', 'wesley'], BA(501), { ciel: 'midi', but: 'belote' }, 'Stacy impose les annonces. "C\'est dans le règlement." Quel règlement ? Personne ne demande.')]],
    ['Novembre, grosse chaleur', [
      N('Le ventilateur en panne', 'Salle 12', '14 h', 'chinois', 1, ['jordan', 'meilin', 'stacy'], PC(4), { ciel: 'midi', but: 'seul' }, 'Trente-quatre degrés. Les cartes collent aux doigts, les 2 aussi.'),
      N('La table gravée', 'Préau', '10 h', 'domino', 1, ['wesley', 'sergino', 'jordan'], DE, { but: 'blanc' }, 'Sergino joue avec toi. "Chikèt pa chikèt", petit à petit. Puis il se tait et tapote le bois du doigt. À toi de comprendre.'),
      N('Le surgé fait sa ronde', 'Permanence', '11 h', 'belote', 1, ['fabrice', 'naomie', 'wesley'], BC(501), { surge: 2, but: 'calme' }, 'On entend ses clés avant de le voir. "Fika trankil, tandé !" Reste tranquille. Et tout disparaît sous les cahiers.'),
      N('Veille de vacances', 'Salle 12', '16 h', 'chinois', 1, ['stacy', 'meilin', 'fabrice'], { ...PC(4), deuxCher: true }, { ciel: 'soir', but: 'large' }, 'Le prof a mis un film. Personne ne regarde le film. Mei-Lin ajoute une règle : garder un 2 trop longtemps, ça se paie.')]],
    ['Janvier, saison des galettes', [
      N('Rentrée sous la pluie', 'Préau', '7 h', 'domino', 1, ['sergino', 'wesley'], D3, { ciel: 'pluie', but: 'cochon' }, 'Ça tambourine sur les tôles. Si les trois joueurs marquent, la partie est chirée et on repart à zéro.'),
      N('La fève', 'Permanence', '10 h', 'chinois', 1, ['jordan', 'stacy', 'meilin'], PC(4), { ciel: 'pluie', but: 'cinq' }, 'Une galette coco tourne de table en table. La fève est sous la main de quelqu\'un qui sourit trop.'),
      N('Vendredi de carnaval', 'Cour', '15 h', 'belote', 1, ['jordan', 'naomie', 'wesley'], BA(501), { ciel: 'carnaval', surge: 1, but: 'dedans' }, 'Jordan est venu en jwéfarin. Il y a de la farine sur les tables, sur les cartes et sur le dix de Naomie.'),
      N('Un touloulou à table', 'Place des fêtes', '22 h', 'chinois', 1, ['meilin', 'touloulou', 'wesley'], PC(4), { ciel: 'nuit', but: 'large' }, 'Robe rouge, gants, masque. Un salut de la tête, pas un mot. Ses cartes parlent assez.')]],
    ['Juin, passage en première', [
      N('Petit été', 'Sous le manguier', '12 h', 'domino', 1, ['stacy', 'wesley'], D3, { ciel: 'midi', but: 'bloque' }, 'Les mangues tombent toutes seules. Une par manche environ, attention à la tête.'),
      N('Grève des profs', 'Cour', '8 h', 'belote', 1, ['stacy', 'naomie', 'sergino'], BA(701), { but: 'large' }, '"Gnanpwen lékòl jodla !" Pas d\'école aujourd\'hui, pas de bus, pas de problème. Une longue belote commence.'),
      N('Fête du lycée', 'Cour', '17 h', 'chinois', 2, ['meilin', 'stacy', 'sergino'], PC(4), { ciel: 'soir', but: 'cinq' }, 'La sono passe un kasékò, Mei-Lin mélange au rythme du tambour. Cette fois elle joue pour de vrai.'),
      N('La boîte en bois', 'Loge du gardien', '17 h', 'domino', 2, ['wesley', 'edmond'], D3, { ciel: 'soir', coef: 3, but: 'cochon' }, 'M. Edmond ferme la grille, tire une chaise, ouvre une boîte patinée. "Divan tanbou, galman pa la. Au pied du mur, plus d\'excuse."')]]
  ] },
  { nom: 'Première', sous: 'Se faire un nom', periodes: [
    ['Septembre, nouvelles têtes', [
      N('Ramboutans du lundi', 'Préau', '10 h', 'chinois', 1, ['rosangela', 'tou', 'meilin'], PC(4), { but: 'large' }, '"Koté to té fika ?" Où étais-tu passé ? Tou pose un sac de ramboutans au milieu, Rosângela pose un 2. Bienvenue en première.'),
      N('Annonce ton contrat', 'Permanence', '11 h', 'belote', 1, ['stacy', 'naomie', 'jordan'], BK(701), { but: 'dedans' }, 'Cette année, on joue la contrée. Tu dis combien, tu dis à quoi, et tu assumes.'),
      N('Quarante minutes de route', 'Bus scolaire', '6 h', 'domino', 2, ['kadi'], { joueurs: 2, pioche: true, chire: false }, { but: 'blanc' }, 'Deux places, un sac à dos pour table. Quand rien ne passe, on pioche. Dans les virages aussi.'),
      N('Un soir à l\'internat', 'Internat', '20 h', 'chinois', 2, ['tou', 'kadi'], { ...PC(4), joueurs: 3, toutes: true }, { ciel: 'nuit', surge: 1, but: 'cinq' }, '"Krik !" souffle une voix. "Krak !" répond le dortoir. À trois, on distribue tout le paquet. La lampe de poche tient entre deux livres.')]],
    ['Novembre, travaux encadrés', [
      N('Avant la nuit des bougies', 'Cour', '17 h', 'domino', 2, ['rosangela', 'wesley'], D3, { ciel: 'soir', but: 'bloque' }, 'Demain, c\'est la Toussaint. Ce soir on joue doucement, enfin, Wesley essaie.'),
      N('TPE de probabilités', 'CDI', '14 h', 'chinois', 2, ['naomie', 'meilin', 'fabrice'], PC(5), { ciel: 'midi', surge: 2, but: 'calme' }, 'Officiellement, vous étudiez les probabilités. C\'est presque vrai, Naomie prend des notes.'),
      N('Chez Tatie', 'Snack du portail', '12 h', 'belote', 2, ['georgette', 'naomie', 'jordan'], BA(701), { ciel: 'midi', but: 'belote' }, '"Ou a ou kaz !" Bienvenue. Elle te glisse un sachet de ramiken d\'une main et coupe ton as de l\'autre.'),
      N('Coupure de courant', 'Préau', '18 h', 'domino', 2, ['sergino', 'tou', 'wesley'], D4, { ciel: 'soir', but: 'cochon' }, 'Plus de lumière, plus de ventilateur, plus de cours. "Masak masak ?" lance Sergino dans la pénombre. Une devinette, et on joue.')]],
    ['Décembre, tournoi du foyer', [
      N('Premier tour', 'Foyer', '12 h', 'domino', 2, ['jordan', 'sergino', 'rosangela'], DE, { ciel: 'midi', but: 'blanc' }, 'Seize équipes, une feuille scotchée au mur. Ton nom y est, avec une faute.'),
      N('Demi-finale', 'Foyer', '13 h', 'chinois', 2, ['meilin', 'tou', 'stacy'], PC(5), { ciel: 'midi', but: 'large' }, 'Ça se resserre autour de la table. Quelqu\'un mange des chips trop près de ton oreille.'),
      N('Finale', 'Foyer', '16 h', 'belote', 3, ['tou', 'naomie', 'stacy'], BA(701), { ciel: 'soir', coef: 2, but: 'large' }, 'Tout le foyer debout sur les chaises. Naomie essuie ses lunettes. C\'est bon signe.'),
      N('Le Père Noël en short', 'Salle 12', '15 h', 'chinois', 2, ['fabrice', 'rosangela', 'jordan'], { ...PC(5), retour: false }, { ciel: 'pluie', but: 'large' }, 'Fabrice découvre Noël à trente degrés. Et une règle de Rosângela : qui passe attend la fin du tour.')]],
    ['Février, carnaval', [
      N('Averse', 'Préau', '10 h', 'domino', 2, ['wesley', 'kadi'], D3, { ciel: 'pluie', chrono: 12, but: 'cochon' }, 'La pluie couvre la sonnerie. Tant que personne n\'entend, on joue. Mais on joue vite.'),
      N('Galette à la goyave', 'Permanence', '10 h', 'belote', 2, ['rosangela', 'naomie', 'kadi'], BK(1000), { surge: 1, but: 'dedans' }, 'La dernière part pour l\'équipe qui gagne. Soudain, plus personne ne plaisante.'),
      N('Le vidé passe', 'Devant le lycée', '18 h', 'chinois', 2, ['jordan', 'rosangela', 'meilin'], PC(5), { ciel: 'carnaval', chrono: 15, but: 'cinq' }, 'Les tambours arrivent au coin de la rue. Une balayeuse sort du groupe et te balaie les pieds pendant que tu réfléchis.'),
      N('Touloulou, la revanche', 'Dancing', '23 h', 'chinois', 3, ['touloulou'], { ...PC(5), joueurs: 2 }, { ciel: 'nuit', but: 'cinq' }, 'Même masque, autre robe. Cette fois, personne d\'autre à la table. Un gant pousse le paquet vers toi : à toi de couper.')]],
    ['Juin, bac de français', [
      N('Oral blanc', 'Salle 4', '9 h', 'belote', 2, ['stacy', 'naomie', 'fabrice'], BK(1000), { sansConseil: 1, but: 'large' }, 'Stacy interroge : "Pourquoi cette enchère ?" Personne pour te souffler, aujourd\'hui.'),
      N('Les marches du gymnase', 'Gymnase', '16 h', 'domino', 3, ['wesley', 'kadi', 'sergino'], DE, { ciel: 'soir', but: 'blanc' }, 'Kadi joue avec toi. "Panga a pa kapon." Prudent ne veut pas dire peureux. Elle lit la chaîne comme un courant.'),
      N('Commentaire composé', 'Cour', '12 h', 'chinois', 3, ['naomie', 'meilin', 'tou'], PC(5), { ciel: 'midi', coef: 2, but: 'large' }, 'Quatre heures d\'épreuve ce matin. Pour décompresser : trois cerveaux face à toi.'),
      N('La grille de 17 heures', 'Loge du gardien', '17 h', 'domino', 3, ['edmond', 'wesley'], D3, { ciel: 'soir', coef: 3, but: 'cochon' }, '"Encore toi. Ki nòv ?" M. Edmond demande quoi de neuf, mais il a sorti les dominos avant que tu arrives.')]]
  ] },
  { nom: 'Terminale', sous: 'Ne rien oublier', periodes: [
    ['Septembre, les anciens', [
      N('On est les grands', 'Sous le manguier', '10 h', 'domino', 2, ['wesley', 'rosangela', 'sergino'], D4, { but: 'cochon' }, 'La table du fond vous revient de droit. Les secondes regardent de loin, comme vous avant.'),
      N('Philo à 14 heures', 'Salle 8', '14 h', 'chinois', 3, ['naomie', 'tou', 'stacy'], PC(5), { ciel: 'midi', surge: 1, but: 'seul' }, 'Peut-on gagner sans avoir un seul 2 ? Vous avez quatre heures.'),
      N('Coinche', 'Permanence', '11 h', 'belote', 3, ['rosangela', 'naomie', 'tou'], { ...BK(1000), sansTout: true }, { but: 'dedans' }, 'Sans-atout, tout-atout, coinche. Cette fois tout est permis, surtout l\'excès de confiance.'),
      N('Dernière année d\'internat', 'Internat', '21 h', 'chinois', 3, ['tou', 'meilin'], { ...PC(5), joueurs: 3, toutes: true, deuxCher: true }, { ciel: 'nuit', surge: 2, but: 'calme' }, 'Mei-Lin est restée dormir exprès. Tout le paquet est distribué, et les 2 coûtent cher à qui les garde.')]],
    ['Novembre, dossiers', [
      N('Journée d\'appel', 'Caserne', '8 h', 'belote', 3, ['jordan', 'fabrice', 'wesley'], BA(701), { but: 'belote' }, 'Des tests, une vidéo, un repas gratuit. Et Fabrice comme partenaire, qui a bien progressé.'),
      N('Le permis de Wesley', 'Parking', '18 h', 'domino', 3, ['wesley', 'stacy'], D3, { ciel: 'soir', but: 'cochon' }, 'Il l\'a eu du premier coup. Vous jouez sur le capot, avec interdiction de claquer les dominos.'),
      N('Qui part, qui reste', 'Cour', '17 h', 'chinois', 3, ['kadi', 'sergino', 'rosangela'], PC(5), { ciel: 'soir', but: 'cinq' }, 'Les dossiers d\'orientation sont sur la table, à l\'envers. Personne n\'en parle, tout le monde joue.'),
      N('Dernier Noël en short', 'Foyer', '15 h', 'belote', 3, ['meilin', 'naomie', 'tou'], BA(1000), { ciel: 'pluie', but: 'large' }, 'Une guirlande, une averse, une belote en mille. Le programme parfait.')]],
    ['Février, dernier carnaval', [
      N('Soir de lancement', 'Plage', '20 h', 'chinois', 3, ['meilin', 'fabrice', 'kadi'], PC(5), { ciel: 'fusee', but: 'large' }, 'Une fusée se lève au-dessus de Kourou. Tout le monde regarde le ciel, sauf Mei-Lin.'),
      N('Bal paré-masqué', 'Dancing', '23 h', 'belote', 3, ['touloulou', 'naomie', 'wesley'], BK(1000), { ciel: 'nuit', but: 'dedans' }, 'Tu as l\'âge d\'entrer, enfin. Karolin passe avec son mari sur le dos. Le touloulou t\'invite, et cette fois c\'est à une table.'),
      N('Mardi gras en rouge', 'Avenue', '16 h', 'domino', 3, ['jordan', 'kadi', 'rosangela'], D4, { ciel: 'carnaval', chrono: 10, but: 'bloque' }, 'Les djab rouj sont dans la rue et à ta table, fourche posée contre le banc. Dix secondes par domino.'),
      N('Vaval brûle', 'Front de mer', '19 h', 'chinois', 3, ['sergino', 'touloulou', 'stacy'], { ...PC(5), deuxCher: true }, { ciel: 'nuit', but: 'large' }, 'Mercredi des cendres, noir et blanc pour tous. Le roi s\'en va, et les 2 brûlent les doigts de ceux qui les gardent.')]],
    ['Mai, dernières heures de perm', [
      N('Bac blanc', 'Salle 1', '8 h', 'chinois', 3, ['naomie', 'tou', 'meilin'], { ...PC(5), retour: false }, { sansConseil: 1, coef: 2, but: 'large' }, 'Conditions réelles : silence, brouillon de couleur, aucune aide. Et qui passe attend la fin du tour.'),
      N('La dernière heure de perm', 'Permanence', '11 h', 'belote', 3, ['stacy', 'naomie', 'kadi'], BA(1000), { surge: 2, but: 'belote' }, 'La même table qu\'en seconde. Naomie pousse la chaise du pied. Elle n\'a toujours pas levé les yeux.'),
      N('Le foyer ferme', 'Foyer', '17 h', 'domino', 3, ['sergino', 'wesley', 'tou'], DE, { ciel: 'soir', but: 'blanc' }, 'Wesley dans ton équipe, pour une fois. La table ne survivra pas.'),
      N('Révisions à la plage', 'Plage', '17 h', 'chinois', 3, ['fabrice', 'rosangela', 'meilin'], PC(5), { ciel: 'soir', but: 'cinq' }, 'Les cahiers servent de nappe. C\'est toujours ça de révisé.')]],
    ['Juin, le bac', [
      N('Épreuve de domino', 'Loge du gardien', '8 h', 'domino', 4, ['edmond', 'wesley'], D3, { coef: 4, sansConseil: 1, but: 'cochon' }, 'M. Edmond a mis sa chemise du dimanche. "Ravèt pa ka gen rézon divan lapòt poulayé." Le cafard n\'a jamais raison devant la porte du poulailler.'),
      N('Épreuve de poker chinois', 'Coursive', '14 h', 'chinois', 4, ['tou', 'meilin', 'naomie'], PC(6), { ciel: 'midi', coef: 4, sansConseil: 1, but: 'large' }, 'Mei-Lin distribue, comme au premier jour. Elle ne te dit plus que tu vas perdre.'),
      N('Épreuve de belote', 'Bureau du surgé', '17 h', 'belote', 4, ['blaise', 'naomie', 'georgette'], BA(1000), { ciel: 'soir', coef: 4, sansConseil: 1, but: 'dedans' }, 'Le surgé ferme la porte, puis sort un jeu usé de sa poche. Il en a confisqué quarante. Il savait jouer depuis le début.'),
      N('La dernière, pour la route', 'Sous le manguier', '18 h', 'domino', 2, ['wesley', 'naomie', 'meilin'], D4, { ciel: 'soir', final: 1, but: 'seul' }, 'Les résultats sont affichés. Plus rien à prouver. Une dernière, et cette fois personne ne regarde l\'heure. A ounòt solèy, à la prochaine.')]]
  ] }
];
const NIVEAUX = []; ANNEES.forEach((a, i) => a.periodes.forEach((p, j) => p[1].forEach(n => { n.id = NIVEAUX.length; n.an = i; n.per = j; NIVEAUX.push(n); })));

// Le petit plus demandé à chaque niveau, vérifié sur les faits de la partie
const BUTS = {
  cochon: ['Mettre au moins un cochon', f => f.cochons > 0], blanc: ['Gagner sans perdre une manche', f => f.gagne && f.perdues === 0], bloque: ['Gagner une manche bloquée', f => f.bloques > 0],
  dedans: ['Mettre l\'équipe d\'en face dedans', f => f.dedans > 0], large: ['Gagner avec une belle avance', f => f.gagne && f.ecart >= .3], belote: ['Annoncer belote et rebelote dans ton équipe', f => f.belotes > 0],
  cinq: ['Poser un full ou mieux', f => f.gros > 0], triple: ['Gagner les trois rangées contre un adversaire', f => f.triples > 0], seul: ['Finir sans demander de conseil', f => f.conseils === 0], calme: ['Ne jamais te faire prendre par le surgé', f => f.pris === 0]
};
// Appréciations de fin de partie, de la plus haute à la plus basse
const APPRE = [
  [18, ['Excellent. Que fait cet élève en permanence ?', 'Remarquable. Le conseil de classe demande une revanche.']], [16, ['Très bien. Maîtrise du sujet, et de la table.', 'Très bon ensemble, un peu trop de bruit avec les dominos.']],
  [14, ['Bien. Du flair et de la méthode.', 'Bon travail, continuez à compter.']], [12, ['Assez bien. Quelques cartes jouées trop vite.', 'Ensemble sérieux, peut viser plus haut.']],
  [10, ['Passable. Vous passez, de justesse.', 'La moyenne, sans plus. Le potentiel est là.']], [7, ['Insuffisant, mais on sent l\'envie.', 'Pas loin. Revoyez la fin de partie.']], [0, ['Hors sujet. À refaire à la prochaine récré.', 'Élève distrait par ses propres cartes.']]
];

const GRAVURES = [ // id, nom, condition écrite
  ['oreille', 'Dòkò', 'Entendre trente phrases de créole guyanais'], ['dolo', 'Gangan', 'Réunir les 50 dolos de Guyane'], ['masak', 'Kanm !', 'Trouver les douze masak de Guyane'],
  ['oreille_gp', 'Woulo-bravo', 'Entendre trente phrases de créole guadeloupéen'], ['dolo_gp', 'Gwoka', 'Réunir les 50 pwovèb de Guadeloupe'], ['masak_gp', 'Bwa sèk', 'Trouver les douze tim tim de Guadeloupe'],
  ['oreille_mq', 'Majò', 'Entendre trente phrases de créole martiniquais'], ['dolo_mq', 'Bèlè', 'Réunir les 50 pwoveb de Martinique'], ['masak_mq', 'Titim', 'Trouver les huit titim de Martinique'], ['trwa', 'Les trois tables', 'Réunir les 150 proverbes, en jouant dans les trois créoles'],
  ['premier', 'Ma première', 'Gagner une partie'], ['cochon1', 'Groin', 'Mettre ton premier cochon'], ['cochon10', 'La porcherie', 'Mettre dix cochons'], ['doublecochon', 'Deux d\'un coup', 'Mettre deux cochons dans la même partie'],
  ['cochonmoi', 'Beau joueur', 'Finir cochon toi-même'], ['bloque5', 'Serrurier', 'Gagner cinq manches bloquées'], ['chire', 'Chiré', 'Vivre une partie chirée'], ['claque', 'Table fendue', 'Claquer cinquante dominos'],
  ['capot', 'Capot', 'Prendre les huit plis à la belote'], ['belote5', 'Couple royal', 'Annoncer cinq fois belote et rebelote'], ['carre', 'Carré', 'Annoncer un carré'], ['dedans10', 'Dedans', 'Mettre dix fois l\'équipe d\'en face dedans'],
  ['coinche', 'Coincheur', 'Réussir une coinche'], ['quinte', 'Quinte flush', 'Poser une quinte flush'], ['treize', 'Treize restantes', 'Laisser quelqu\'un avec dix cartes ou plus'], ['pique2', 'Le 2 de pique', 'Finir une donne avec le 2 de pique'],
  ['grandchelem', 'Trois sur trois', 'Au treize, gagner les trois rangées contre tout le monde'], ['surge10', 'Oreille fine', 'Échapper dix fois au surgé'], ['colle', 'Heure de colle', 'Te faire prendre trois fois'], ['vingt', '20 sur 20', 'Obtenir la note parfaite'],
  ['premiere', 'En première', 'Valider l\'année de seconde'], ['terminale', 'En terminale', 'Valider l\'année de première'], ['bac', 'Le bac', 'Obtenir ton bac'], ['mention', 'Mention très bien', 'Obtenir le bac avec 16 de moyenne'],
  ['tournoi', 'Coupe du foyer', 'Gagner un tournoi'], ['jour7', 'Assidu', 'Jouer la partie du jour sept jours différents'], ['copains', 'Toute la classe', 'Faire signer ton agenda par les dix élèves'], ['touloulou', 'Qui est-ce ?', 'Battre le touloulou']
];

// Répliques. Une phrase ne revient qu'une fois les autres passées.
const DIT = {
  bat: ['Coupe bien, hein.', 'Je bats, tu surveilles.', 'Qui a rangé ce paquet ?', 'Regarde mes mains, rien dans les manches.', 'Encore un tour et je donne.'],
  bon: ['Et voilà.', 'Prends ça.', 'Range ça dans ton sac.', 'Tu l\'avais pas vue venir.', 'Note-le dans ton agenda.', 'Ça, c\'est du travail.', 'Doucement, mais sûrement.', 'Il faut réviser, hein.', 'C\'est cadeau.'],
  claque: ['La table a tremblé !', 'Paf !', 'Écoute le bruit que ça fait.', 'Celui-là, on l\'a entendu au CDI.', 'Même le surgé a sursauté.'],
  boude: ['Boudé...', 'Rien. Le désert.', 'Je passe, regarde ailleurs.', 'J\'ai que des regrets.', 'Boudé, et fier.'],
  boudeToi: ['Alors, on boude ?', 'Rien ? Même pas un petit ?', 'Silence dans la salle.', 'Prends ton temps, tu passes.'],
  passe: ['Je garde.', 'Vas-y, amuse-toi.', 'Pas maintenant.', 'Trop cher pour moi.', 'Continue, je t\'écoute.'],
  dernier: ['J\'ai presque fini.', 'Plus grand-chose en main. Je dis ça comme ça.', 'Prépare la monnaie.'],
  gagne: ['Merci, c\'était un plaisir.', 'Encore une ? Pour toi, je veux dire.', 'Qui distribue ?', 'Tu veux que je t\'explique ?', 'On sonne déjà la fin ?'],
  perd: ['La chance, c\'est tout.', 'J\'avais le soleil dans les yeux.', 'Bien joué. Je l\'ai dit une fois.', 'Tu triches ou tu progresses ?', 'Revanche, tout de suite.'],
  cochon: ['Cochon ! Cochon ! Cochon !', 'Quelqu\'un a un miroir ?', 'Appelez la ferme.', 'Il va falloir l\'écrire au tableau.'],
  ami: ['Bien vu.', 'Je te suis.', 'On les tient.', 'Continue comme ça.', 'C\'est exactement ce que j\'attendais.'],
  attente: ['Tu joues ou tu révises ?', 'Le bac, c\'est en juin.', 'La sonnerie va gagner avant toi.', 'Je peux aller manger et revenir ?']
};
const SURGE_OK = ['"Kawka ! Silence, on travaille."', '"Hum. Ça révise, ici ?"', '"Quel silence. C\'est suspect."', '"Un cahier à l\'envers, intéressant."', '"Continuez. Je repasse."'];
const SURGE_NON = ['"Et ça, c\'est quoi ? Un manuel ?"', '"Confisqué. Comme les trente-neuf autres."', '"Un mot dans le carnet. Au stylo rouge."'];
