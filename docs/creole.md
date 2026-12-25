# Les créoles du jeu

- [La règle suivie](#la-règle-suivie)
- [Dans le jeu](#dans-le-jeu)
- [Les collections](#les-collections)
- [Les langues et leurs sources](#les-langues-et-leurs-sources)
- [Ajouter ou corriger une phrase](#ajouter-ou-corriger-une-phrase)
- [À relire](#à-relire)

Toutes les phrases se lisent dans [`build/code/langues.js`](../build/code/langues.js), avec leur traduction et la lettre de leur source. Cette page explique les règles et les lettres.

## La règle suivie

Le jeu parle le créole guyanais par défaut. Le réglage "Créole de la table" fait passer toute la table en guadeloupéen ou en martiniquais. Les trois langues ont les mêmes rubriques et chacune garde ses mots : une phrase d'un territoire n'entre pas dans un autre, et les formes haïtiennes restent dehors. Un test le vérifie.

Une phrase entre dans une langue à l'une de ces deux conditions :

1. Une source de ce territoire la donne, telle quelle ou dans une orthographe modernisée.
2. Elle est composée avec des mots et une grammaire présents dans ces sources. Elle porte alors la lettre J.

Les expressions qui blessent restent dehors aussi, sauf dans le mode [Gros mots](#les-gros-mots), réservé aux adultes.

La grammaire suit les programmes officiels. Le possessif le montre bien : "mo kart" en Guyane, "kat an mwen" en Guadeloupe, "kat-mwen" en Martinique.

## Dans le jeu

- **Répliques** : les camarades parlent selon leur caractère, beaucoup pour Tatie Georgette et M. Edmond, rarement pour Fabrice, qui vient d'arriver. La traduction s'affiche en petit, sauf si le réglage "Traduire le créole" est coupé.
- **Temps de lecture** : une bulle reste de 2,6 à 7 secondes selon sa longueur, une phrase à la fois. Les phrases de fin de manche s'affichent sur la feuille des scores, et la pause garde les quatre dernières.
- **Devinettes** : un mode d'emploi avant, un indice à la demande, et l'explication de l'image après la réponse. Les indices et les explications sont écrits pour le jeu, les sources donnent seulement la question et la réponse.
- **Écrans et boutons** : un mot de créole au-dessus de chaque titre et sur les grands boutons, avec le français en petit, à partir du réglage "Souvent".
- **Domino** : claquer une pièce fait souvent crier la formule du chiffre qui reste à jouer, par les camarades comme par le joueur.
- **Niveaux** : l'histoire se passe toujours dans un lycée de Guyane. Les phrases de créole glissées dans les textes et les dédicaces suivent la langue choisie.

## Les collections

Chaque partie terminée donne un proverbe, pris dans la langue jouée. Il y en a 50 par territoire, donc 150 en tout : le palmarès complet demande de jouer dans les trois créoles.

| Gravure | Guyane | Guadeloupe | Martinique |
|---|---|---|---|
| Trente phrases entendues | Dòkò | Woulo-bravo | Majò |
| Tous les proverbes | Gangan | Gwoka | Bèlè |
| Toutes les devinettes | Kanm ! | Bwa sèk | Titim |

Une dernière gravure, "Les trois tables", récompense les 150 proverbes. L'onglet "Créole" du carnet montre les trois collections et permet de changer de langue. Une sauvegarde d'avant les trois langues garde ses dolos dans la collection guyanaise.

## Les langues et leurs sources

### La Guyane

La langue par défaut. Elle a ses propres formes : "mo" pour je, "to" pour tu, "roun" pour un, "gnanpwen" pour il n'y a pas.

| Lettre | Source |
|---|---|
| P | [Programme de créole guyanais, collège](https://www.education.gouv.fr/sites/default/files/document/annexe-13-programme-de-creole-guyanais-pour-les-classes-de-college-516449.pdf) et son [projet d'avril 2025](https://www.education.gouv.fr/sites/default/files/2025-04/projets-de-programmes-de-cr-ole-guyanais---coll-ge-439722.pdf), ministère de l'Éducation nationale. Il contient les mots du jeu, "a to pou jwè", "voyé dé" et "kawka" |
| B | [Programme de créole, collège, bulletin officiel du 15 septembre 2011](https://www.education.gouv.fr/sites/default/files/document/BO_MEN_15-09-11_193994.pdf-289176.pdf), colonne Guyane. Il contient des formules "au cours d'un jeu" |
| K | [Lexique français-créole de Kaseko](https://kaseko.fr/Creole/Lexique_francais_creole.html/) |
| N | [Petit lexique du créole guyanais](https://neferee.wordpress.com/2007/03/04/petit-lexique-du-creole-guyanais/), blog neferee |
| W | [Créole guyanais](https://fr.wikipedia.org/wiki/Cr%C3%A9ole_guyanais), Wikipédia, liste des dolos |
| C | "La Guyane des proverbes", Auxence Contout, cité par [Kaseko](https://kaseko.fr/Creole/Dolo/Dolo-kreol_Tanbou.html) |
| L | [Proverbes et histoires créoles](https://www.ctguyane.fr/www/wp-content/uploads/2020/04/ppite-2-2019-octobre-lidois-dolos-croles.pdf), Jean-Paul Lidois. L'orthographe d'origine, par exemple "Dilo tombé pa gain ramassé", a été modernisée |
| H | [Gombo Zhèbes](https://www.gutenberg.org/ebooks/44866), Lafcadio Hearn, 1885, domaine public : les seuls proverbes que l'auteur attribue à la Guyane. Orthographe modernisée |
| M | [Mariage en créole](https://kaseko.fr/Creole/Mariage_en_creole.html), Kaseko, qui cite ce dolo dans un texte lu à Saint-Laurent-du-Maroni en 2004 |
| Q | Auxence Contout, cité par [A nou Kapel](https://anoukapel.canalblog.com/archives/2007/11/15/6895541.html), lu dans un extrait de moteur de recherche seulement |
| R | [Krakemanto](http://www.krakemanto.gf/masak.html), lu dans un extrait de moteur de recherche seulement |
| G | [Dolos ou proverbes créoles](http://laguyane.unblog.fr/2009/02/14/dolos-ou-proverbes-creole/), blog guyancaravel, lu dans un extrait de moteur de recherche seulement |
| T | [Dictionnaire des titim et sirandanes](https://www.potomitan.info/travaux/titim2.php), Potomitan, qui indique le territoire de chaque devinette |
| F | [Français de Guyane](https://fr.wikipedia.org/wiki/Fran%C3%A7ais_de_Guyane), Wikipédia, liste de mots |
| A | [Atipa](https://fr.wikisource.org/wiki/Atipa), Alfred Parépou, 1885, domaine public : le premier roman en créole, écrit et situé à Cayenne. Orthographe modernisée : "côté to té fica ?" devient "Koté to té fika ?". Lu en entier |
| O | Kroukrou Péyi, magazine de créole de l'académie de Guyane, lu en entier : [n° 1](https://www.ac-guyane.fr/sites/ac_guyane/files/2024-04/kroukrou-p-yi-n-1-26091.pdf), [n° 2](https://www.ac-guyane.fr/sites/ac_guyane/files/2024-04/kroukrou-p-yi-n-2-26094.pdf), [n° 3](https://www.ac-guyane.fr/sites/ac_guyane/files/2024-04/kroukrou-p-yi-n-3-26097.pdf). Il donne aussi les personnages du carnaval, les douceurs et les rythmes cités dans les niveaux |
| U | [Guyane Live](https://guyane-live.over-blog.com/article-28871507.html), blog, 2009, liste de dolos |
| E | [Quel créole ?](https://la1ere.franceinfo.fr/guyane/journee-internationale-du-creole-quel-creole-644326.html), Guyane la 1ère, 2018, sur le parler des jeunes |
| S | [Introduction à l'histoire de Cayenne](https://archive.org/stream/IntroductionHistoireDeCayenne/creole_cayenne_djvu.txt), Alfred de Saint-Quentin, 1872, domaine public : contes, fables et chansons lus en entier, orthographe modernisée. La grammaire n'a pas été lue |
| J | phrase composée pour le jeu |

L'orthographe varie d'une source à l'autre. Le jeu suit celle des programmes scolaires quand elle existe.

### La Guadeloupe

"An" pour je, "on" pour un, "pa ni" pour il n'y a pas, "a-w" pour à toi.

| Lettre | Source |
|---|---|
| P | Programmes de créole guadeloupéen, ministère de l'Éducation nationale : [collège](https://www.education.gouv.fr/sites/default/files/document/annexe-11-programme-de-creole-guadeloupeen-pour-les-classes-de-college-516443.pdf) et [lycée](https://www.education.gouv.fr/sites/default/files/document/annexe-12-programme-de-creole-guadeloupeen-pour-les-classes-de-lycee-general-et-technologique-516446.pdf) |
| B | [Programme de créole, collège, bulletin officiel du 15 septembre 2011](https://www.education.gouv.fr/sites/default/files/document/BO_MEN_15-09-11_193994.pdf-289176.pdf), colonne Guadeloupe |
| W | [Créole guadeloupéen](https://fr.wikipedia.org/wiki/Cr%C3%A9ole_guadeloup%C3%A9en), Wikipédia, liste de proverbes |
| K | [Nos proverbes en Guadeloupe](https://karibbeannewsweek.com/2022/01/02/culture-nos-proverbes-en-guadeloupe-expriment-notre-identite-et-notre-vecu/), K@ribbean Newsweek |
| V | [Créole guadeloupéen](https://vacances-aux-antilles.com/guadeloupe/creole-guadeloupeen/), Vacances aux Antilles |
| T | [Dictionnaire des titim et sirandanes](https://www.potomitan.info/travaux/titim2.php), Potomitan, qui indique le territoire de chaque devinette |
| D | [Dominos](https://iletdechriss.over-blog.com/article-dominos-98014400.html), blog Ilet de Chriss, formules notées "pour les Antilles". Celle du double six vient de [Maisons Créoles](https://maisonscreoles.net/indoor/amenagement/les-dominos-dans-le-folklore-antillais), lu dans un extrait de moteur de recherche seulement |
| Z | [Benzo conte le créole](https://www.journaldesaintbarth.com/en/actualites/vie-locale/quand-benzo-conte-le-creole-202604031907.html), Journal de Saint-Barth, sur un conteur guadeloupéen, lu dans un extrait de moteur de recherche seulement |
| C | [Dictionnaire du créole martiniquais](https://www.potomitan.info/dictionnaire/), Raphaël Confiant, pour les mots qu'il signale comme guadeloupéens |
| E | [Les ptites expressions antillaises](https://creola.net/humeur/de-mo-kat-pawol-les-ptites-expressions-antillaises), Créola, lu dans un extrait de moteur de recherche seulement |
| A | [Ti-pawol an tan lontan, tome 2](https://www.ghcaraibe.org/publications/Ti-pawol%20-%202.pdf), Pierre Bonnet : toutes les phrases créoles et leurs traductions ont été lues, pas les longs commentaires. Les entrées marquées d'une autre île sont écartées |
| X | [Exemples de mise en œuvre du programme de créole guadeloupéen](https://eduscol.education.gouv.fr/sites/default/files/document/exemples-miseenoeuvre-creole-guadeloupeen-collegepdf-127181.pdf), ministère de l'Éducation nationale, 2026 |
| J | phrase composée pour le jeu |

### La Martinique

"Man" ou "mwen" pour je, "an" pour un, "tj" dans "tjenbé" et "tjè". L'orthographe est celle des programmes officiels, sans accent sur "bel", "ped" ou "titim bwa sek".

| Lettre | Source |
|---|---|
| P | Programmes de créole martiniquais, ministère de l'Éducation nationale : [collège](https://www.education.gouv.fr/sites/default/files/document/annexe-14-programme-de-creole-martiniquais-pour-les-classes-de-college-516452.pdf) et [lycée](https://www.education.gouv.fr/sites/default/files/document/annexe-15-programme-de-creole-martiniquais-pour-les-classes-de-lycee-general-et-technologique-516455.pdf). Ils contiennent "bat kat-la", "rimen domino-a" et "ladjé domino-a" |
| B | [Programme de créole, collège, bulletin officiel du 15 septembre 2011](https://www.education.gouv.fr/sites/default/files/document/BO_MEN_15-09-11_193994.pdf-289176.pdf), colonne Martinique |
| C | [Dictionnaire du créole martiniquais](https://www.potomitan.info/dictionnaire/), Raphaël Confiant |
| W | [Créole martiniquais](https://fr.wikipedia.org/wiki/Cr%C3%A9ole_martiniquais), Wikipédia, liste de proverbes |
| S | [Dictons martiniquais](https://www.sakafetmatinik.fr/dictons-martiniquais-et-creoles/), Sakafet Matinik |
| H | [Gombo Zhèbes](https://www.gutenberg.org/ebooks/44866), Lafcadio Hearn, 1885, domaine public : des proverbes que l'auteur attribue à la Martinique. Orthographe modernisée |
| T | [Dictionnaire des titim et sirandanes](https://www.potomitan.info/travaux/titim2.php), Potomitan, qui indique le territoire de chaque devinette |
| D | [Dominos](https://iletdechriss.over-blog.com/article-dominos-98014400.html), blog Ilet de Chriss, formules notées "pour les Antilles". "Twa let" et "Fè zafè'w" ont été lus dans des extraits de moteur de recherche seulement ([Ma vie en Martinique](https://sandycarros.canalblog.com/archives/2012/01/11/23212494.html), [Saveurs Exotic972](https://www.saveurs-exotic972.fr/blog/martinique/domino-martinique-domino-guadeloupe-domino-guyane-domino-pays-domino-antillais-une-tradition-ancestral-dans-les-petites-antilles-et-la-caraibes.html)) |
| Z | document de l'[académie de Martinique](https://site.ac-martinique.fr/lyc-raymondneris/wp-content/uploads/sites/40/2022/06/LE-PATRIMOINE-LITTERAIRE.pdf) sur le conte, lu dans un extrait de moteur de recherche seulement |
| V | [Créole guadeloupéen](https://vacances-aux-antilles.com/guadeloupe/creole-guadeloupeen/), Vacances aux Antilles, qui donne l'expression comme surtout martiniquaise |
| M | [Les Bambous](https://www.manioc.org/notice-download/21641), François Marbot, 1846, domaine public : fables en créole martiniquais, lues en entier, orthographe modernisée |
| G | Gilbert Gratiant, "Tanbou", poème donné au baccalauréat de créole martiniquais 2025 : une formule de deux mots |
| J | phrase composée pour le jeu |

## Les gros mots

Un mode à part, coupé au départ et réservé aux adultes déclarés. Les jurons sont dans [`build/code/cru.js`](../build/code/cru.js), séparés des autres phrases : ils n'entrent ni dans le carnet, ni dans les collections. Le parcours pour l'ouvrir et le fermer est décrit dans [Fonctionnement](fonctionnel.md#les-gros-mots).

| Niveau | Ce qu'on entend | Exemple martiniquais |
|---|---|---|
| Familier | jurons légers et moqueries | "Akrétonnè !", sacré tonnerre |
| Vulgaire | le familier, plus des mots crus et des insultes | "Isalop !", salaud |

Ce qui reste dehors, même en vulgaire :

- les insultes sur l'origine, la couleur de peau, le sexe, l'orientation ou le handicap, très présentes dans les listes trouvées en ligne ("makoumé", "tèbè", "kokobé", "bitak")
- tout ce qui est sexuel, parce que plusieurs personnages sont lycéens. "Bonda manman'w" reste, pour son sens courant de "va te faire foutre". L'autre grande insulte sur la mère, plus crue, reste dehors

La Martinique est la mieux documentée, grâce au dictionnaire de Raphaël Confiant. Pour la Guyane, ils viennent du lexique de Kaseko, d'Atipa et des contes de Saint-Quentin. Pour la Guadeloupe, surtout de "Ti-pawol an tan lontan". Aucun n'est composé. Atipa contient aussi des insultes racistes, laissées dehors. Deux livres font référence sans être lisibles en ligne : "Sé mo manman-la" d'Hector Poullet et Jude Duranty, et "Petits et gros jurons créoles" de Marlyne Dabrion.

### Sources cherchées et non lues

- fermées aux lecteurs automatiques ou payantes : les thèses déposées sur HAL, le dictionnaire de Georges Barthèlemi
- en panne ou en maintenance fin décembre 2026 : Montray Kréyòl, le site du laboratoire LGMEF, le blog laguyane.unblog.fr
- réservées à un réseau privé : les études de l'IRD sur les créoles de Guyane
- injoignables depuis la machine de travail : les sites pédagogiques des académies de Guadeloupe et de Martinique, à part les documents cités plus haut. Le premier tome de "Ti-pawol an tan lontan" est introuvable en ligne
- écartée : une page "30 expressions créoles" qui présente du guadeloupéen comme du guyanais

## Ajouter ou corriger une phrase

1. Ouvrir `build/code/langues.js` et trouver la langue : `gf`, `gp` ou `mq`. Une réplique s'écrit `['créole', 'français', 'source']`, un proverbe `['créole', 'traduction', 'sens', 'source']`, une devinette `['question', 'traduction', 'réponse', 'traduction', 'source', 'indice', 'explication']`.
2. Reconstruire avec `python3 -I build/construire.py`.
3. Lancer `node tests/creole.js` : il vérifie que chaque phrase tient dans sa bulle sur tous les écrans, qu'elle ne porte pas de mot d'une langue voisine, et que sa source est expliquée ici.

## À relire

- **Les phrases composées**, notées `'J'` dans `langues.js` : la grammaire suit les sources, l'usage à table reste à confirmer par quelqu'un qui parle la langue.
- **Les emplois à table** : les phrases de Marbot et de "Ti-pawol" sont attestées, mais ailleurs qu'autour d'un jeu de cartes. Par exemple, "Kalalou krab tranglé mwen" est un serment chez Marbot, dit ici par un joueur qui boude. "Asi" et "a-w" remplacent "asu" et "aw" en Guadeloupe.
- **Les dominos chantés de Guyane** : l'usage est attesté, un article de 2014 le décrit [place des Amandiers, à Cayenne](https://www.paperblog.fr/7264570/la-puissance-du-domino/), mais sans liste de formules. Les huit phrases viennent de textes guyanais où le chiffre apparaît : une devinette pour l'as et le trois, Atipa pour les autres. Les crier en posant un domino est un choix du jeu.
- **Les phrases de Marbot, de Saint-Quentin et d'Atipa** : elles datent de 1846, 1872 et 1885, avec une orthographe modernisée. Certaines peuvent sonner vieux dans la bouche d'un lycéen, par exemple "konpè".
- **Les dominos chantés des Antilles** : la source les donne pour toutes les Antilles, sans dire de quelle île vient chacune. La grammaire et l'orthographe ont été adaptées : "Cizann' ma femme" devient "Sizàn, fanm an mwen" en Guadeloupe et "Sizann, fanm-mwen" en Martinique.
- **Les dolos guyanais notés G, H et L** : les sources H et L datent de 1885 et des années 1930. Leur orthographe a été modernisée. Le sens de "Piti moun ka kouri, yé pa savé séré" est une lecture du jeu.
- **Les proverbes martiniquais notés H et S** : orthographe modernisée pour H, accents rétablis pour S. Le "ka" d'habitude a été ajouté à "Ti hach ka koupé gwo bwa" et à "Bon kok ka chanté adan tout poulayé".
- **"Séparé !" pour distribuer**, en Guyane : le lexique donne "couper en plusieurs parties égales". L'emploi aux cartes est supposé.
- **Les jurons guyanais** : "Fokòl" vient d'une liste qui dit seulement "refus offensif" : la traduction est une interprétation. "Mach !" se dit aux chiens, l'emploi à table est supposé.
- **Les expressions de ta table** : aucune source écrite ne rapporte ce qui se criait vraiment dans les cours de lycée. C'est la meilleure contribution possible.
