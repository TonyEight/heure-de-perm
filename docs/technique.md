# Documentation technique

- [En bref](#en-bref)
- [Architecture](#architecture)
- [Les fichiers](#les-fichiers)
- [Construire le jeu](#construire-le-jeu)
- [Numéro de version](#numéro-de-version)
- [Les moteurs de jeu](#les-moteurs-de-jeu)
- [Le hasard et le paquet](#le-hasard-et-le-paquet)
- [Les adversaires](#les-adversaires)
- [La table](#la-table)
- [Les créoles](#les-créoles)
- [La mémoire locale](#la-mémoire-locale)
- [Le son](#le-son)
- [Le hors réseau](#le-hors-réseau)
- [La mise à jour](#la-mise-à-jour)
- [Sécurité et vie privée](#sécurité-et-vie-privée)
- [Mettre en ligne](#mettre-en-ligne)
- [Recettes de modification](#recettes-de-modification)
- [Choix assumés et dette](#choix-assumés-et-dette)

## En bref

| Sujet | Choix |
|---|---|
| Livrable | un fichier `index.html` d'environ 550 Ko, polices et sons compris, 235 Ko une fois compressé |
| Langage | HTML, CSS et JavaScript sans bibliothèque ni étape de compilation |
| Dessins | SVG écrits par le code : cartes, dominos, visages, décors, pictogrammes |
| Sons | Web Audio : cartes et musique calculées, autres bruits montés à partir de sept secondes d'enregistrements |
| Construction | un script Python 3, bibliothèque standard seule |
| Mémoire | `localStorage`, clé `heure-de-perm` |
| Réseau | aucune requête pendant le jeu, sauf la mise en cache de la page en ligne et la recherche d'une nouvelle version |
| Navigateurs | à partir de Safari 14.1, Chrome 87 et Firefox 79. Testé avec Chromium, et avec Firefox et WebKit sur ordinateur |

## Architecture

```mermaid
flowchart LR
  G[build/gabarit.html] --> C[build/construire.py]
  S[build/style.css] --> C
  J[build/code] --> C
  P[build/polices] --> C
  E[build/sons] --> C
  C --> I[index.html]
  I --> N[Navigateur]
  W[sw.js] --> N
  N <--> L[(localStorage)]
```

Pendant une partie, tout passe par le même circuit :

```mermaid
flowchart LR
  E[État de la partie<br>JSON] --> K[coups possibles]
  K --> H[toucher du joueur]
  K --> A[choix de l'adversaire]
  H --> Q[joue]
  A --> Q
  Q --> E
  Q --> V[événements]
  V --> T[table : dessin, sons, répliques]
```

## Les fichiers

| Fichier | Rôle |
|---|---|
| `build/construire.py` | assemble la page et calcule son numéro de version |
| `build/hooks/pre-commit` | reconstruit le jeu à chaque commit |
| `build/gabarit.html` | squelette de la page |
| `build/style.css` | tout l'habillage |
| `build/polices/` | trois polices et leur licence |
| `build/sons/` | les enregistrements, en un seul fichier |
| `build/code/base.js` | hasard rejouable, gestes de mélange, forces des adversaires |
| `build/code/belote.js` | règles et adversaires de la belote et de la contrée |
| `build/code/domino.js` | règles et adversaires du domino |
| `build/code/chinois.js` | règles et adversaires de la course et du treize |
| `build/code/langues.js` | les trois créoles : répliques, chiffres chantés, proverbes, devinettes, boutons et grammaire, avec traduction et source |
| `build/code/creole.js` | choix de la langue, tirage, affichage et collections |
| `build/code/cru.js` | gros mots, accord et coupure |
| `build/code/donnees.js` | personnages, niveaux, petits plus, gravures, répliques en français |
| `build/code/art.js` | cartes, dominos, décors, gravures, pictogrammes |
| `build/code/visages.js` | têtes, coiffures, hauts, accessoires |
| `build/code/son.js` | bruits et musique |
| `build/code/table.js` | la table de jeu, le surveillant, la note |
| `build/code/installe.js` | installation sur l'écran d'accueil, reprise d'une progression et mise à jour |
| `build/code/ui.js` | écrans, mémoire, réglages |
| `build/icone.svg` | dessin de l'icône |
| `index.html` | la page produite |
| `sw.js` | jeu hors réseau |
| `perm.webmanifest` | installation sur l'écran d'accueil |
| `icone-192.png`, `icone-512.png`, `icone-ronde.png` | icônes, produites par `node tests/images.js icones` à partir de `build/icone.svg` |

## Construire le jeu

```bash
python3 -I build/construire.py
```

Le script réunit les fichiers de `build/code/` dans un ordre fixe, au sein d'une seule balise `script` : les moteurs d'abord, puis les langues et le créole, les données, les dessins, le son, la table et les écrans. Il inclut le style et les polices, inscrit le [numéro de version](#numéro-de-version), et refuse un code qui contiendrait une balise fermante.

## Numéro de version

Il s'affiche en bas des réglages, avec les mêmes règles que Carton plein. À chaque commit, le hook `build/hooks/pre-commit` reconstruit le jeu, compare la page à celle en ligne (`origin/main`) et choisit le numéro suivant. Il s'active une fois par copie du dépôt :

```bash
git config core.hooksPath build/hooks
```

| Part de la page modifiée | Numéro | Exemple |
|---|---|---|
| moins de 0,1 %, ou documentation seule | correction | 1.0.0 devient 1.0.1 |
| de 0,1 à 10 % | nouveauté | 1.0.1 devient 1.1.0 |
| 10 % ou plus | refonte | 1.1.0 devient 2.0.0 |

Le numéro avance une seule fois par mise en ligne, même après plusieurs commits. Un changement fait depuis le site de GitHub ne passe pas par le hook.

## Les moteurs de jeu

Chaque jeu est un objet de `JEUX`, sans lien avec l'affichage. Il peut donc tourner seul, dans un test.

| Fonction | Rôle |
|---|---|
| `nouvelle(options, graine)` | crée l'état d'une partie |
| `coups(état)` | liste les coups permis au joueur dont c'est le tour |
| `joue(état, coup)` | applique le coup et renvoie les événements à montrer |
| `ia(état, force, caractère)` | choisit un coup pour un adversaire |
| `conseil(état)` | propose un coup au joueur, avec une raison |
| `gestes(état)` | dit qui bat et qui coupe la prochaine fois |
| `continuer(état, geste)` | lance la donne suivante. `geste` vaut `{ coupe: 0.4 }` ou `{ bat: 'peu' }` quand le joueur s'en charge |

L'état est du JSON simple. Il contient son propre hasard : une partie peut être sauvegardée, reprise ou rejouée à l'identique.

## Le hasard et le paquet

- **Source** : quatre entiers de 32 bits tirés par `crypto.getRandomValues`, puis un générateur sfc32. Ces 128 bits dépassent le nombre de donnes possibles à 52 cartes et quatre joueurs, environ 2 puissance 96.
- **Tirages** : `entier(e, n)` rejette les valeurs qui favoriseraient un résultat. `melange()` est un tirage de Fisher-Yates.
- **Renouvellement** : `secoueHasard()` ajoute du hasard neuf avant chaque donne, sauf pour la partie du jour.
- **Séparation** : les adversaires réfléchissent avec un hasard dérivé (`aPart()`). Leurs calculs ne changent rien aux donnes.
- **Gestes** : `batMain()` fait glisser des petits tas, `batRiffle()` emboîte deux moitiés, `coupePaquet()` coupe, `donne()` distribue par paquets. `BATTAGES` décrit les façons de battre, `concours` étant la seule qui emboîte les cartes, `TEMPER` les attribue aux personnages.
- **Mémoire du paquet** : `ramasseTout()` remet les cartes dans l'ordre où la table les a laissées. Au domino, `brassage()` fait tourner les pièces autour de points au hasard, puis chacun prend les plus proches.

Le test `hasard.js` mesure l'équilibre entre joueurs et la trace laissée par les plis.

## Les adversaires

`FORCES`, dans `base.js`, règle trois valeurs par niveau : `flou`, la part de coups joués comme un débutant (`naif()`), `oubli`, la part des cartes tombées qu'il ne retient pas, et `essais`, le nombre de distributions imaginées. `esprit()` y ajoute la mémoire et l'audace du personnage, rangées dans `TEMPER`.

1. Une note rapide classe les coups possibles.
2. À partir de "Sérieux", l'adversaire tire au sort des mains compatibles avec les cartes déjà vues, joue la suite en accéléré, et garde le coup qui réussit le mieux.

Les mains imaginées tiennent compte de ce qui a été dit et montré : prises, annonces, passes, boudes, appels. Le calcul s'arrête au bout de 0,22 seconde, même sur un appareil lent.

Il ne lit jamais les mains réelles. Le [test des moteurs](tests.md) mesure la durée du coup le plus long.

## La table

`table.js` affiche l'état et enchaîne les tours.

- `jeJoue()` reçoit tous les coups du joueur et écarte les appuis en double, en retard ou interdits.
- `coup()` applique un coup, joue les sons et lance les répliques.
- `pense()` donne le temps de réflexion, calcul compris, selon la difficulté du choix et le personnage. `elan()` dit avec quelle force la carte ou le domino tombe.
- `prise` suit la carte tenue sous le doigt, même si l'écran se redessine.
- Deux garde-fous relancent la partie : l'un après une erreur, l'autre si plus aucun tour n'est prévu.
- `tour()` programme le prochain tour. Un seul attend à la fois, même en jouant très vite.
- `presse()` avance ce qui est en cours quand on touche la table.
- `RD`, `RY`, `RG` et `RP` donnent les durées de distribution, de réflexion, de mouvement et de lecture du pli.
- `parle()` choisit une réplique, `parole()` la garde en mémoire et `dit()` l'affiche dans une bulle, pendant la durée calculée par `lecture()`.
- `dessineGens()` dessine les camarades, et `dessineMoi()` le joueur en bas à gauche. `humeur()` change une expression, celle du joueur comprise.
- `noteDe()` calcule la note sur 20 et son détail.

## Les créoles

- `KREYOL` contient trois jeux complets, `gf`, `gp` et `mq`, avec les mêmes rubriques. `idiome()` rend celui du réglage, la Guyane par défaut.
- `carnetDe()` rend la collection d'une langue. `reunis()` et `complet()` la comptent.
- `chante()` crie la formule du chiffre quand un domino claque.
- `loc()` passe les textes des niveaux du guyanais à la langue choisie, avec les phrases de `recit`.
- `kr()` donne le niveau du réglage, de 0 à 3. `BAGOU` ajuste la fréquence selon le personnage.
- `sortPalo()` tire une phrase sans répétition et écarte celles qui ne vont pas, par exemple "nous" quand on joue chacun pour soi.
- `creoleHTML()` marque la langue avec le code de la langue, `gcr` pour le guyanais, `gcf-GP` et `gcf-MQ` pour les deux îles, pour que les lecteurs d'écran la distinguent.

Les sources et la façon d'ajouter une phrase se trouvent dans [Les créoles du jeu](creole.md).

## La mémoire locale

Tout tient dans un objet `S`, enregistré sous la clé `heure-de-perm`.

| Champ | Contenu |
|---|---|
| `v` | version du format |
| `nom`, `av` | prénom et visage |
| `r` | réglages |
| `libre` | derniers choix de partie libre |
| `notes` | note et petit plus par niveau |
| `st` | compteurs du bulletin |
| `gens` | parties jouées et gagnées avec chaque personnage |
| `grav` | gravures obtenues, avec leur date |
| `palo`, `dolos`, `masak` | phrases entendues, proverbes reçus et devinettes trouvées, rangés par langue |
| `jours`, `tournoi` | partie du jour et tournoi |
| `partie` | partie en cours |
| `lu`, `inscrit` | règles déjà montrées, fiche remplie |
| `cru` | gros mots : 0 coupés, 1 familier, 2 vulgaire |
| `pasInstall` | 1 quand le jeu est installé ou que la proposition a été fermée |

`lit()` contrôle une sauvegarde, `rajeunit()` convertit les anciennes et `complete()` ajoute les champs qui manquent. Une nouvelle version garde donc la progression.

## Le son

`son.js` prépare chaque bruit à sa première utilisation, de deux façons :

- **Cartes** : calculées comme un vrai frottement de papier, avec `mode()` pour ce qui résonne et `frotte()` pour ce qui glisse.
- **Dominos, table, clés, cloche, cochon, pluie** : montés par `prise()` à partir de `build/sons/table.mp3`. `PRISES` donne la place de chaque extrait.

`RECETTE` les assemble, avec trois versions par bruit pour que deux coups ne se ressemblent jamais tout à fait. Un court écho de préau et la place du joueur, à gauche ou à droite, complètent l'ensemble. `node tests/confort.js` vérifie que chaque bruit reste audible.

Trois volumes séparés partent vers la sortie : `eff` pour les bruits de table, `mus` pour tout ce qui joue une mélodie, `eau` pour la pluie. Un nouveau son se branche sur celui de sa famille. `SON.mesure()` donne le niveau réellement envoyé, ce qui permet de tester qu'un volume à zéro se tait.

La musique se programme par petits morceaux d'avance, ce qui évite les trous. Le son démarre au premier toucher, comme les navigateurs le demandent. Il se met en veille quand la page est cachée, quand tout est coupé, ou après 15 secondes sans bruit ni musique.

## Le hors réseau

- Ouvert comme un fichier, le jeu n'a besoin de rien.
- Mis en ligne, `sw.js` garde une copie de la page, du manifeste et des icônes. Le réseau passe en premier, et la copie prend le relais après 2,5 secondes ou en cas d'échec.
- Une page reçue coupée ne remplace jamais la copie. Les autres pages du site, comme cette documentation, n'y touchent pas.

## La mise à jour

- `chercheMaj()`, dans `installe.js`, redemande la page au site et compare son numéro à `VERSION`. Si rien n'a changé, le serveur répond sans renvoyer la page.
- `sw.js` laisse passer cette demande sans jamais y répondre avec sa copie, puis garde la nouvelle page. `appliqueMaj()` n'a plus qu'à recharger.
- La construction recopie les trois derniers titres en gras de `CHANGELOG.md` dans la page (`<meta name="nouveau">`). Ils s'affichent avec l'annonce : un titre se comprend donc seul et reste court.
- Une version plus ancienne, servie par un hébergeur en retard, n'est jamais proposée.
- Une version antérieure à la 1.1.0 ne sait pas chercher : il faut fermer le jeu et le rouvrir une fois.

## Sécurité et vie privée

- Aucun appel à un service, aucune bibliothèque distante, aucune mesure d'audience.
- Le prénom est limité à 14 signes. Les signes spéciaux sont retirés à la saisie, puis neutralisés à l'affichage.
- Une progression collée perd les signes qui permettraient d'y glisser du code. `confort.js` le vérifie.
- Le dépôt ne contient ni adresse, ni clé, ni chemin personnel. Le test `documentation.js` le vérifie.

## Mettre en ligne

N'importe quel hébergement de fichiers en HTTPS convient. Il faut `index.html`, `sw.js`, `perm.webmanifest` et les trois icônes, dans le même dossier.

Avec GitHub Pages : ouvrir "Settings", "Pages", choisir la branche `main` et le dossier racine. Un compte gratuit exige pour cela un dépôt public. Ensuite, chaque envoi sur `main` met le jeu à jour pour tout le monde : lancer les tests avant.

Pour une autre adresse, changer celle des balises `og:` dans `build/gabarit.html`, puis celle du README.

## Recettes de modification

| Pour | Faire |
|---|---|
| Ajouter un niveau | une ligne `N(...)` dans `donnees.js`. Une année compte 20 niveaux et les épreuves du bac ont les numéros 56 à 58 |
| Ajouter un personnage | une entrée dans `GENS`, puis son visage avec les pièces de `visages.js` |
| Ajouter une réplique en français | `DIT`, dans `donnees.js` |
| Ajouter une phrase en créole | suivre [Ajouter ou corriger une phrase](creole.md#ajouter-ou-corriger-une-phrase) |
| Changer la force d'un niveau | le cinquième argument de `N(...)`, de 0 à 4 |
| Ajouter un bruit | une ligne dans `RECETTE` et son volume dans `FORT`, puis `SON.joue('nom')` |
| Ajouter une gravure | une ligne dans `GRAVURES`, un tracé dans `COUTEAU`, un appel à `grave()` |
| Refaire les images | `node tests/images.js`. Pour les icônes, `node tests/images.js icones`, puis les réduire à 64 couleurs. Le test de documentation refuse un ensemble trop lourd |

## Choix assumés et dette

- **Un seul fichier livré** : il s'envoie, s'ouvre et se garde facilement. Un hébergeur le sert compressé.
- **Pas de bibliothèque** : rien à mettre à jour, et le jeu marchera encore dans dix ans.
- **Code dense** : les lignes sont longues, surtout dans `table.js` et `ui.js`. Découper `table.js` par jeu serait la première amélioration.
- **Ordre des fichiers** : le code partage un même espace de noms. Un nouveau fichier doit être ajouté à la liste de `construire.py`.
