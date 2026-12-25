# Écoconception

Le jeu suit les critères de base du [référentiel général de l'écoconception des services numériques](https://www.arcep.fr/mes-demarches-et-services/entreprises/fiches-pratiques/referentiel-general-ecoconception-services-numeriques.html) (RGESN), version 2024. C'est une auto-évaluation des critères utiles à un petit jeu, pas un audit complet.

- [Les mesures](#les-mesures)
- [Les critères appliqués](#les-critères-appliqués)
- [Ce qui n'est pas atteint](#ce-qui-nest-pas-atteint)
- [Avant d'ajouter quelque chose](#avant-dajouter-quelque-chose)

## Les mesures

| Mesure | Valeur |
|---|---|
| Première visite, tout compris | 306 Ko compressés, six fichiers |
| Budget | 310 Ko, contrôlé par `node tests/documentation.js` |
| Requêtes pendant une partie | aucune |
| Processeur au repos, accueil ou à toi de jouer | moins de 0,1 % |
| Processeur pendant que les autres jouent | 2 à 3 % |

Mesures faites avec Chromium sur ordinateur, en format téléphone. Un téléphone ancien consomme davantage.

## Les critères appliqués

| Critère | Dans le jeu |
|---|---|
| 1.6 Données collectées | aucune |
| 1.8 et 1.9 Code ouvert et standards | GPL 3, HTML, CSS et JavaScript sans bibliothèque |
| 2.1, 2.2 et 2.4 Anciens appareils | navigateurs de 2021 et après, donc un iPhone 6s sous iOS 14.5. Le calcul des adversaires s'arrête à 0,22 seconde |
| 2.3 Bas débit et hors connexion | tout tient dans une page, jouable sans réseau |
| 2.5 Tailles d'écran | de 320 à 1280 pixels, debout ou couché |
| 2.7 Entretien et arrêt | rien à mettre à jour. Le fichier `index.html` marche encore si le site ferme |
| 2.10 et 4.4 Services tiers | aucun |
| 4.1 Lecture automatique | musique coupée au départ, bruits en réponse au jeu. Les mouvements s'arrêtent avec le réglage "Animations" ou celui de l'appareil, et la pluie se fige après 14 secondes |
| 4.2 Défilement infini | aucun |
| 4.7 Choix du plus sobre | dessins en SVG et bruits de cartes et musique calculés. Sept secondes d'enregistrements, 38 Ko, pour les bruits que le calcul rendait mal |
| 4.8 Polices | trois familles, 62 Ko en tout |
| 4.13 et 4.14 Notifications et procédés manipulatoires | aucune notification, aucune relance. Une partie se quitte et se reprend quand on veut |
| 6.1 Poids et requêtes | le budget ci-dessus |
| 6.2 Cache | `sw.js` garde le jeu, les données restent sur l'appareil |
| 6.5 Ressources inutiles | les écrans se dessinent à la demande. Le son se met en veille sans bruit ni musique, ou page cachée |
| 6.7 Un seul domaine | oui |

Les familles vidéo, serveur et apprentissage automatique (5.3 à 5.5, 7 et 9) ne concernent pas ce jeu.

## Ce qui n'est pas atteint

- **Hébergement, famille 8** : GitHub Pages est gratuit et suffisant, mais ses indicateurs n'ont pas été évalués.
- **3.6 Mises à jour incrémentielles** : une nouvelle version fait recharger toute la page, soit 238 Ko. Quand rien n'a changé, la vérification ne renvoie pas la page.
- **4.8 Polices** : une seule famille suffirait. Les deux autres portent l'identité du jeu, les titres peints et l'écriture d'écolier.
- **1.1 et 1.4 Utilité et revues régulières** : aucune démarche formelle pour ce projet personnel.

## Avant d'ajouter quelque chose

1. Est-ce que ça se sent en jouant ? Sinon, s'en passer.
2. Dessiner en SVG ou fabriquer par le code plutôt qu'ajouter un fichier.
3. Arrêter tout mouvement et tout son qui ne sert plus.
4. Rester sous le budget de poids.

Les intitulés viennent de la [liste des critères de la version 2024](https://github.com/Carolinedanslesnuages/eunice/blob/main/src/rgesn-2024.json) reprise par l'outil Eunice sous Licence Ouverte 2.0. Le document officiel n'a pas pu être ouvert directement.
