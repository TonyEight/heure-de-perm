<p align="center">
  <img src="docs/images/banniere.jpg" width="100%" alt="Heure de perm : belote, domino et poker chinois à la table du fond. Quatre lycéens autour d'une table, au coucher du soleil, dans une cour de Guyane.">
</p>

<p align="center">
  <a href="https://tonyeight.github.io/heure-de-perm/"><img src="docs/images/jouer.png" width="260" alt="Jouer maintenant"></a>
</p>

**Heure de perm** ramène à la table du fond, dans la cour d'un lycée de Guyane au début des années 2000. Le prof est absent, le manguier fait de l'ombre, quelqu'un sort un jeu de cartes. On y joue à la belote, au domino et au poker chinois contre toute une classe, jusqu'au bac.

Le jeu est en français et en créole guyanais. Un réglage le fait passer en créole guadeloupéen ou martiniquais. Il se joue seul, sans réseau, sans compte et sans publicité.

<p align="center">
  <img src="docs/images/ecrans.jpg" width="100%" alt="Quatre écrans du jeu : une partie de domino à trois, un pli de belote, une donne de poker chinois et l'agenda des niveaux notés sur 20.">
</p>

## Ce qu'on peut y faire

- **Claquer un domino** : à trois ou à quatre, comme en Guyane et aux Antilles. On boude, on bloque, on chire, et celui qui n'a rien gagné finit cochon.
- **Prendre à la belote** : classique ou contrée, avec un partenaire qui suit ton jeu.
- **Vider sa main au poker chinois** : la course, où le 2 est la carte la plus forte.
- **Passer trois années de lycée** : 60 niveaux notés sur 20, de la rentrée en seconde aux épreuves du bac.
- **Cacher le jeu** : quand les clés du surgé tintent, il reste trois secondes pour tout glisser sous les cahiers.
- **Tendre l'oreille** : les camarades parlent créole, avec la traduction en petit. Ils chantent les chiffres en claquant leurs dominos, et chaque partie apporte un proverbe de la langue jouée.

## La classe

<p align="center">
  <img src="docs/images/classe.jpg" width="100%" alt="Les quatorze personnages : Naomie, Wesley, Mei-Lin, Jordan, Fabrice, Rosângela, Tou, Sergino, Kadi, Stacy, M. Edmond, Tatie Georgette, M. Blaise et le touloulou.">
</p>

Dix élèves, un gardien imbattable au domino, une patronne de snack qui coupe ton as entre deux sandwichs, un surveillant qui confisque les cartes, et un touloulou dont personne ne connaît le nom. Chacun a son caractère, et signe ton agenda quand tu le connais mieux.

## En détail

| | |
|---|---|
| Domino | à deux avec pioche, à trois, à quatre, ou deux contre deux |
| Belote | classique ou contrée, annonces, sans-atout, tout-atout, coinche |
| Poker chinois | la course, de deux à quatre joueurs. Le treize, l'autre jeu du même nom, se joue en partie libre |
| Niveaux | 60, sur trois années, avec coefficients et petit plus à tenter |
| Autres modes | partie libre réglable, tournoi du foyer, partie du jour |
| Adversaires | 14 personnages avec leur caractère, 5 forces. Ils ne voient jamais les cartes cachées |
| Mélange | cartes ramassées, battues et coupées comme à une vraie table, ou hasard pur |
| Créoles de Guyane, de Guadeloupe et de Martinique | 422 phrases et proverbes, avec leurs sources |
| À collectionner | 38 gravures sur la table, 14 dédicaces, 102 proverbes et 24 devinettes, à réunir dans les trois langues |
| À personnaliser | visage, dos des cartes, bois des dominos, nappe, décor, sons, quatre vitesses, taille du texte |

## Jouer

- **En ligne**, sur téléphone ou ordinateur : [tonyeight.github.io/heure-de-perm](https://tonyeight.github.io/heure-de-perm/). Après une première visite, le jeu marche aussi sans réseau et peut s'ajouter à l'écran d'accueil.
- **Avec un fichier**, sur ordinateur : télécharger [`index.html`](index.html) et l'ouvrir dans un navigateur. Tout est dedans : dessins, polices, sons, adversaires.

## Vie privée

- La progression reste sur l'appareil. Il n'y a ni compte, ni cookie, ni mesure d'audience.
- Le jeu ne contacte aucun service. Seul l'hébergeur de la page, s'il y en a un, voit une visite.
- Le prénom est facultatif. Il quitte l'appareil seulement si on copie sa progression ailleurs.

## Documentation

| Document | Pour savoir |
|---|---|
| [Identité et design](docs/design.md) | l'univers, le ton, les personnages, les couleurs, les polices |
| [Les créoles du jeu](docs/creole.md) | les trois langues, leurs sources, ce qui reste à relire |
| [Documentation fonctionnelle](docs/fonctionnel.md) | ce que fait le jeu : écrans, règles, notes, réglages |
| [Documentation technique](docs/technique.md) | comment il est construit, et comment le modifier |
| [Réalisme](docs/realisme.md) | règles vérifiées, habitudes des adversaires et difficulté mesurées |
| [Tests](docs/tests.md) | ce qui est vérifié, et comment lancer les tests |
| [Sources et licences](docs/licences.md) | d'où viennent les règles et les textes, et ce que l'on peut en faire |
| [Journal des changements](CHANGELOG.md) | ce qui a changé, et quand |

## Modifier le jeu

Il faut Python 3.9 ou plus récent, sans rien installer d'autre.

1. Changer le code dans `build/`.
2. Reconstruire la page :

   ```bash
   python3 -I build/construire.py
   ```

3. Lancer les [tests](docs/tests.md).

`index.html` est un fichier produit : une modification faite directement dedans disparaît à la construction suivante.

## Signaler une erreur

Une règle qui ne correspond pas à ta table, une phrase de créole qui sonne faux, un bouton qui ne répond pas : ouvrir un ticket dans l'onglet "Issues", avec le jeu concerné et ce qui était attendu. Les tickets sont publics : retirer tout prénom des captures.

Le créole attend encore des relectures, en Guyane, en Guadeloupe et en Martinique. La page [À relire](docs/creole.md#à-relire) liste les phrases incertaines, et chaque correction est bienvenue.

## Licences

- **Code, dessins, textes et sons du jeu** : © 2026 TonyEight, [licence GNU GPL 3](LICENSE). On peut les utiliser, les modifier et les partager, à condition de garder la même licence, de signaler ses changements et de fournir le code source. Le jeu est fourni sans garantie.
- **Polices** : Shrikhand, Figtree et Playwrite FR Moderne, licence OFL 1.1.
- **Proverbes et expressions** : patrimoine oral de Guyane, de Guadeloupe et de Martinique, cité avec ses sources dans [Les créoles du jeu](docs/creole.md).

Projet personnel et gratuit. Le lycée, les élèves et le personnel sont inventés.
