# Tests

- [Lancer les tests](#lancer-les-tests)
- [Ce qui est vérifié](#ce-qui-est-vérifié)
- [Les outils](#les-outils)
- [Ce qui reste à la main](#ce-qui-reste-à-la-main)

## Lancer les tests

Il faut Node 18 ou plus récent. Les tests ouvrent `index.html` dans Chromium et jouent avec de vrais appuis.

```bash
python3 -I build/construire.py
cd tests
npm install
npx playwright install chromium
npm test
```

| Commande | Quand | Durée |
|---|---|---|
| `npm test` | après chaque changement | environ 3 minutes |
| `npm run complet` | avant une nouvelle version, ou après un changement des règles ou des adversaires | environ 25 minutes |

Chaque fichier peut aussi se lancer seul, par exemple `node creole.js` après une phrase corrigée.

## Ce qui est vérifié

| Fichier | Contrôle |
|---|---|
| `moteurs.js` | des milliers de parties simulées : règles tenues, points justes, parties qui se terminent, durée de réflexion. Le nombre de parties se règle : `node moteurs.js 40` |
| `hasard.js` | équilibre des donnes entre joueurs, mélanges sans doublon, trace des plis selon le mélange choisi |
| `realisme.js` | habitudes des adversaires face aux cibles de [Réalisme](realisme.md) : prises, contrats tenus, coinches, dominos gardés, 2 gâchés. `node realisme.js parcours 20` joue les 60 niveaux et mesure la difficulté, à part car il dure plusieurs dizaines de minutes |
| `robustesse.js` | des centaines d'appuis, glissers coupés, rotations, pauses, retours et rechargements au hasard, sur six formules : aucune erreur, aucune carte perdue, partie terminée. Se règle : `node robustesse.js 260 7` |
| `gestes.js` | battre, couper, préparer son coup, clavier, donnes enchaînées, reprise après une erreur |
| `parcours.js` | des parties entières, par appuis et glissers, dans six formules : `domino`, `equipes`, `belote`, `contree`, `course`, `treize` |
| `modes.js` | tournoi entier, partie du jour, copie et reprise de la progression |
| `confort.js` | ancienne sauvegarde, quatre vitesses, accélération au toucher, pause, points affichés, reprise d'un coup, choix guidé des combinaisons, progression collée sans code possible, visage du joueur à table et sur le bulletin, donneur, premier à sortir, contrat, annonces, coinche et dernier pli visibles, seul coup joué d'office sur demande, bruits, musique et pluie indépendants, silence mesuré quand un volume est à zéro |
| `fluidite.js` | rien ne dépasse ni ne se cache sur six tailles d'écran, la main et les visages bougent sans être reconstruits, "Compléter", masak, la table répond après "Rejouer" |
| `session.js` | une session entière par les seuls boutons visibles : inscription, trois niveaux, parties libres quittées, reprises et rejouées, partie du jour, tournoi |
| `creole.js` | chaque phrase tient dans sa bulle sur quatre formats d'écran, mêmes rubriques dans les trois langues sans mot de la voisine, fréquence selon le réglage, temps de lecture, indices et explications des devinettes, traduction, chiffres chantés, collections séparées, reprise des anciennes sauvegardes, source expliquée pour chaque phrase |
| `cru.js` | gros mots coupés au départ, deux accords pour les ouvrir, un geste pour les couper, niveau et créole respectés, rien dans une progression copiée, bulles lisibles, sources expliquées |
| `horsligne.js` | le jeu redémarre serveur coupé, progression comprise, même après la visite d'une page de documentation. L'installation est proposée au bon moment, avec les étapes de chaque appareil, et une progression copiée se reprend |
| `majour.js` | une nouvelle version est détectée, annoncée hors partie avec les derniers changements, appliquée en gardant la progression. Rien n'est retéléchargé quand rien n'a changé |
| `contrastes.js` | le contraste réel de chaque texte et de chaque dessin, sur tous les écrans, les six nappes et les sept ciels, en deux et quatre couleurs. Seuils du RGAA : 4,5 pour un texte, 3 pour un grand texte ou un dessin |
| `documentation.js` | liens, images et titres existants, contenu du jeu cité, typographie, absence de données privées, numéro de version, budget de poids |

## Les outils

| Fichier | Usage |
|---|---|
| `ecrans.js` | photographie les écrans pour les relire : `node ecrans.js dossier tel`. Formats : `tel`, `ordi`, `petit` |
| `navigateurs.js` | joue les cinq formules dans Firefox ou WebKit, le moteur de Safari : `node navigateurs.js firefox`. Il faut le pilote du navigateur, comme indiqué en tête du fichier |
| `images.js` | `node tests/images.js` refait les images de la documentation, `node tests/images.js icones` refait les icônes |

## Ce qui reste à la main

- Écouter les bruits et la musique.
- Jouer sur un vrai téléphone. Firefox 162 et WebKitGTK 2.52, sur ordinateur, terminent les cinq formules sans erreur. Safari lui-même reste à essayer sur un appareil Apple.
- Faire relire chaque créole par quelqu'un qui le parle, comme expliqué dans [À relire](creole.md#à-relire).
