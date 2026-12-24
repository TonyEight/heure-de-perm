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

La suite complète prend plusieurs minutes. Chaque fichier peut aussi se lancer seul.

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
| `confort.js` | ancienne sauvegarde, quatre vitesses, accélération au toucher, pause, points affichés, reprise d'un coup, choix guidé des combinaisons |
| `creole.js` | chaque phrase tient dans sa bulle sur quatre formats d'écran, fréquence selon le réglage, traduction, dolos, reprise des anciens réglages, liste à jour dans la documentation |
| `horsligne.js` | le jeu redémarre serveur coupé, progression comprise |
| `documentation.js` | liens, images et titres existants, contenu du jeu cité, typographie, absence de données privées |

## Les outils

| Fichier | Usage |
|---|---|
| `ecrans.js` | photographie les écrans pour les relire : `node ecrans.js dossier tel`. Formats : `tel`, `ordi`, `petit` |
| `images.js` | refait les images de la documentation et les icônes |

## Ce qui reste à la main

- Écouter les bruits et la musique.
- Jouer sur un vrai téléphone, puis avec Safari et Firefox.
- Faire relire le créole par quelqu'un qui le parle, comme expliqué dans [À relire](creole.md#à-relire).
