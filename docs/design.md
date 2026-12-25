# Identité et design

- [L'intention](#lintention)
- [L'univers](#lunivers)
- [Les personnages](#les-personnages)
- [La voix](#la-voix)
- [Le vocabulaire graphique](#le-vocabulaire-graphique)
- [Les couleurs](#les-couleurs)
- [La typographie](#la-typographie)
- [Le mouvement](#le-mouvement)
- [L'icône](#licône)
- [Le son](#le-son)
- [Lisibilité et confort](#lisibilité-et-confort)
- [Ce qu'on évite](#ce-quon-évite)

## L'intention

Heure de perm raconte une heure volée : celle où le prof est absent et où la table du fond devient le centre du monde. Le nom dit le lieu, le moment et la règle du jeu : ça finit à la sonnerie.

Quatre principes :

1. **La table d'abord.** Tout se passe sur le bois ou le formica. Les cartes, le score et le tour de jeu se lisent en un coup d'œil, le décor reste derrière.
2. **Un vrai endroit.** La Guyane se reconnaît à des détails exacts : coursives, tôles sous la pluie, manguier, ibis rouges, tembés, touloulous, fusée du soir.
3. **Des ados, pas des mascottes.** Visages aux proportions adultes, regards un peu blasés, humour sec.
4. **La nostalgie par les gestes.** Claquer un domino, cacher les cartes, faire signer son agenda : ce qu'on faisait compte plus que ce qu'on regarde.

## L'univers

| Repère | Dans le jeu |
|---|---|
| Le lieu | un lycée inventé de Guyane, au début des années 2000 |
| Les endroits | permanence, préau, coursive, cour, foyer, internat, loge du gardien, snack du portail, bus scolaire, plage |
| Le calendrier | trois années, de la rentrée de septembre au bac de juin, avec les galettes, le carnaval, Vaval et les lancements de Kourou |
| Le ciel | huit ambiances : matin, midi, averse, fin d'après-midi, nuit, carnaval, soir de lancement, ou automatique |
| Les objets | fiche de rentrée, agenda, carnet, bulletin, table gravée au compas |
| Les langues | le français du lycée et le créole guyanais, ou celui de Guadeloupe ou de Martinique au choix, décrits dans [Les créoles du jeu](creole.md) |

## Les personnages

<p align="center">
  <img src="images/classe.jpg" width="100%" alt="Les quatorze personnages du jeu, avec leur prénom.">
</p>

| Personnage | Son trait |
|---|---|
| Naomie | calcule tout, parle peu, le meilleur bras droit |
| Wesley | fait trembler la table à chaque domino |
| Mei-Lin | a appris le poker chinois à toute la seconde |
| Jordan | commente chaque carte, surtout les siennes |
| Fabrice | arrivé de métropole en septembre, progresse d'année en année |
| Rosângela | vient du Brésil, rit très fort, puis pose le 2 de pique |
| Tou | interne, originaire de Cacao, deux coups d'avance |
| Sergino | grave des tembés au coin des tables, ne se presse jamais |
| Kadi | interne, vient de Maripasoula, lit le jeu comme le fleuve |
| Stacy | déléguée, connaît le règlement et ses trous |
| M. Edmond | gardien, trois générations de cochons à son actif |
| Tatie Georgette | tient le snack devant le portail |
| M. Blaise | le surveillant. Il confisque les jeux, et sait y jouer |
| Le touloulou | robe, gants, masque, pas un mot |

La classe ressemble à la Guyane : plusieurs communautés, plusieurs accents, et aucune réduite à un cliché. L'origine situe un personnage, son caractère le fait exister.

Le joueur compose son propre visage, avec les mêmes pièces que la classe. Il s'assoit en bas à gauche de la table, face aux autres, et réagit comme eux.

## La voix

- **Tutoyer**, avec des phrases courtes.
- **Taquiner sans rabaisser** : "La nouvelle fait le tour du bâtiment en onze secondes."
- **Montrer plutôt qu'expliquer** : un lieu, un geste, un détail.
- **Dire le vocabulaire de la table** : boudé, cochon, chiré, dedans, capot. L'écran "Règles" l'explique.
- **Traduire le créole**, toujours, sauf si la personne coupe la traduction.
- **Ne pas se répéter** : une réplique revient seulement quand toutes les autres du même moment sont passées.

## Le vocabulaire graphique

| Élément | Usage |
|---|---|
| Aplats et ombres franches | décors, visages, cartes. Ni dégradé décoratif ni texture photo |
| Mur bicolore à liseré crème | fond des menus, comme un couloir de lycée |
| Page de cahier à grands carreaux | agenda, carnet, règles, réglages |
| Stylo rouge | notes sur 20 et remarques des profs |
| Table gravée | récompenses, tracées au compas |
| Tembé | dos des cartes et as, d'après les entrelacs du fleuve Maroni |
| Figures des cartes | le roi en couronne, la dame en touloulou, le valet en chapeau de paille |
| Bois de Guyane | matières des dominos : amarante, wacapou, angélique |
| Bulle blanche | parole d'un personnage. Bulle jaune : annonce de jeu |

Tous les dessins sont écrits en SVG par `build/code/art.js` et `build/code/visages.js`. Les images de cette documentation viennent du jeu, par `tests/images.js`.

## Les couleurs

| Nom | Variable | Valeur | Rôle |
|---|---|---|---|
| Mur | `--mur` | `#17908e` | haut des murs, équipe du joueur |
| Bas de mur | `--bas` | `#0b5f66` | fond des menus |
| Nuit | `--nuit` | `#083f49` | ombres des boutons |
| Mangue | `--mangue` | `#ffb321` | action principale, tour de jeu |
| Ibis | `--ibis` | `#e0302a` | danger, cœur et carreau, surveillant |
| Encre | `--encre` | `#23131d` | textes et contours |
| Papier | `--papier` | `#fffdf6` | feuilles, cartes, étiquettes |
| Craie | `--craie` | `#fff3d6` | liseré, dolos |
| Bleu | `--bleu` | `#23308a` | stylo des élèves, dolos |
| Stylo rouge | `--stylo` | `#c81e2b` | notes et remarques |
| Gris | `--gris` | `#6b5a62` | textes secondaires |

Un texte a un contraste d'au moins 4,5 avec son fond, un grand titre ou un dessin d'au moins 3. Les enseignes changent donc de teinte : claires sur un panneau sombre, foncées sur le jaune. `node tests/contrastes.js` le mesure sur tous les écrans.

Le jaune mangue veut toujours dire "à toi" ou "touche ici". L'information ne passe jamais par la couleur seule : l'enseigne, le chiffre ou le mot reste visible.

## La typographie

| Police | Usage |
|---|---|
| Shrikhand | titres et boutons de niveau. Ses pleins généreux rappellent les enseignes peintes |
| Figtree | tout ce qui se lit et se compte |
| Playwrite FR Moderne | écriture d'écolier : notes, dédicaces, remarques |

Les polices sont incluses dans la page. Les titres s'écrivent en minuscules avec une majuscule initiale.

## Le mouvement

| Moment | Effet |
|---|---|
| Distribution | les cartes partent du donneur une à une. La durée se règle |
| Domino ou carte lancés | plus le geste est rapide, plus la table tremble. Les camarades claquent leurs beaux coups |
| Pli gagné | les points montent vers le tableau |
| Le surveillant arrive | tout s'arrête, une barre donne le temps de cacher le jeu |
| Victoire | confettis, à la fin d'une partie seulement |

Toucher la table accélère ce qui est en cours. Le réglage "Animations" et celui du système coupent tout mouvement décoratif.

## L'icône

Un pique griffonné au stylo bleu sur une feuille de cours, dont les aiguilles donnent l'heure : le lycée, les cartes et la perm en un seul dessin. Elle évite les clichés du genre, le domino rayonnant et le palmier au couchant, et reste lisible en tout petit. Le dessin remplit le carré, et tient dans le rond d'Android.

## Le son

Les dominos, la table, les clés, la cloche, le cochon et la pluie viennent de [vrais enregistrements](licences.md#les-enregistrements). Le navigateur calcule les bruits de cartes et la musique :

| Bruit | Ce qu'on doit entendre |
|---|---|
| Carte donnée, posée, claquée | le glissement du papier, le plat sur la nappe, la main qui frappe |
| Cartes battues | un petit tas qui retombe, ou deux moitiés qui s'effeuillent |
| Domino posé | l'os contre le bois. Claqué fort, les autres dominos sautent |
| Dominos brassés | des dizaines de pièces qui s'entrechoquent |
| Boudé | deux coups de phalanges sur la table |
| Surveillant, sonnerie, cochon, pluie | un trousseau, une cloche à marteau, un groin rauque, des gouttes sur la tôle |
| Manche gagnée ou perdue | quelques notes de steel pan |

La musique est un zouk lent écrit pour le jeu, avec un rythme de tibwa et un air de steel pan. Les airs de victoire et de défaite en font partie : ils se taisent avec elle. Bruits de table, musique et pluie ont chacun leur volume dans les réglages et leur interrupteur, sur l'accueil et avec le bouton en haut à droite de la table. Musique et pluie sont coupées au départ.

## Lisibilité et confort

- Le total de chacun reste affiché en grand en haut de l'écran.
- Les boutons mesurent au moins 44 pixels de haut.
- Un texte agrandi, quatre couleurs d'enseignes et une main sur deux rangées existent dans les réglages.
- Tout se joue au clavier et chaque carte porte un nom pour les lecteurs d'écran.
- L'affichage est vérifié sur téléphone debout, téléphone couché et ordinateur.

## Ce qu'on évite

- **Le cliché** : la forêt, l'orpaillage et le bagne ne servent pas de décor.
- **Le créole d'à côté** : une phrase guadeloupéenne ou martiniquaise n'apparaît pas quand la table parle guyanais, et inversement.
- **Les marques et les personnes réelles** : aucun lycée, produit ou visage existant.
- **Le jeu d'argent** : le poker chinois se joue aux points.
