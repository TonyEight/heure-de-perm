# Réalisme

Ce que les adversaires doivent faire pour ressembler à de vrais joueurs, d'où viennent les règles, et ce qui est mesuré.

- [Les règles vérifiées](#les-règles-vérifiées)
- [Les habitudes mesurées](#les-habitudes-mesurées)
- [La difficulté du parcours](#la-difficulté-du-parcours)
- [Comment les réglages ont été choisis](#comment-les-réglages-ont-été-choisis)
- [Ce qui reste un choix du jeu](#ce-qui-reste-un-choix-du-jeu)

## Les règles vérifiées

| Point | Dans le jeu | Source |
|---|---|---|
| Sens du jeu | vers la droite | W |
| Qui donne ensuite | le voisin de droite du donneur | W |
| Qui coupe | le joueur à gauche du donneur, trois cartes au moins dans chaque tas | F, W |
| Battre entre deux donnes | "Juste coupé" suit la tradition, "Comme à table" et "Bien battu" suivent le règlement de concours, où battre est obligatoire | F, W |
| Donner | 3 puis 2, une retournée, puis 3 (2 pour celui qui prend). À la contrée, 3, 2 et 3 | F, W |
| Personne ne prend | celui qui vient de donner coupe, son voisin de droite donne | W |
| Atout | monter est obligatoire si possible. Le partenaire tient le pli : on joue ce qu'on veut | W |
| Dedans | 162 points pour la défense, la belote-rebelote reste à qui l'a | W |
| Capot | 252 points | W |
| Litige à 81 partout | la défense marque ses points, les autres vont au gagnant de la donne suivante. La belote-rebelote est acquise tout de suite | W |
| Appel direct | une petite carte défaussée montre l'as de la couleur | W, G |
| Appel de l'as | défausser l'as montre qu'on a le dix | W, G |

- **F** : règlements de la [Fédération française de belote](https://www.ffbelote.org/regles-officielle-belote/), lus en extraits de moteur de recherche.
- **W** : [Belote](https://fr.wikipedia.org/wiki/Belote), Wikipédia, page lue en entier.
- **G** : guides de jeu, lus en extraits : [les appels](http://www.123belote.com/Blog/Tactiques-de-jeu-a-la-belote---les-appels-/16) et [la défausse](https://exoty.com/blog/lart-de-lappel-a-la-belote-signaux-et-strategies-de-defausse).

### Confirmé par un souvenir de lycée en Guyane

| Jeu | Règle confirmée |
|---|---|
| Belote | on battait par paquets, sans chercher à séparer les cartes une à une, puis on coupait |
| Poker chinois | à la course. Le perdant bat et donne, le 3 de carreau commence à chaque donne |
| Domino | trois manches, cochon pour celui qui n'en a aucune. À trois, si chacun a gagné une manche, on repart à zéro |

## Les habitudes mesurées

`node tests/realisme.js` joue plusieurs milliers de donnes et échoue si une mesure sort de sa cible. Les valeurs vont du débutant au redoutable.

| Habitude | Cible | Mesuré | D'où vient la cible |
|---|---|---|---|
| Belote, contrats tenus | 70 à 88 % | 78 à 82 % | il faut en tenir [7 sur 10](https://jeux-multijoueurs.fr/belote/articles_blog/prendre-belote-tenir-sept-contrats-sur-dix) pour ne pas perdre de points |
| Belote, valet et neuf pris au premier tour | 88 % et plus | 96 à 99 % | les guides conseillent de [prendre presque toujours](https://univ-belote.fr/strategies/quand-prendre) |
| Belote, dix refusé au partenaire maître du pli, quand l'as court encore | 10 % au plus | 0 à 1 % | choix du jeu. Avant correction, les joueurs forts le refusaient une fois sur quatre |
| Belote, donnes où personne ne prend | 3 à 16 % | 6 à 9 % | choix du jeu |
| Contrée, contrats tenus | 65 à 85 % | 72 à 81 % | choix du jeu, autour du meilleur réglage trouvé |
| Contrée, contrats coinchés | 4 à 22 % | 12 à 19 % | choix du jeu |
| Contrée, coinches réussies | 58 % et plus | 65 à 74 % | en dessous, coincher fait perdre des points |
| Domino, tours passés | un bon joueur boude moins et fait bouder les autres | 15,6 puis 13,7 % pour lui, 15,7 puis 17,4 % pour les autres | [conseils de stratégie](https://rarepike.com/dominoes/strategy-for-beginners/) |
| Domino, doubles gardés en fin de manche | moins qu'un débutant | 28 puis 20 % | [conseils de stratégie](https://rarepike.com/dominoes/strategy-for-beginners/) |
| Poker chinois, 2 joué alors qu'une carte plus petite suffisait | moins qu'un débutant | 10 puis 4 % | guides du jeu : garder ses 2 pour la fin |
| Poker chinois, paire cassée pour rien | 3 % au plus | moins de 1 % | choix du jeu. Une paire cassée pour garder une suite ou cinq cartes de même couleur ne compte pas |

## La difficulté du parcours

`node tests/realisme.js parcours` fait jouer les 60 niveaux à un lycéen simulé de force "Sérieux". Un niveau est validé à 10 sur 20, sans compter le petit plus.

| Année | Cible, niveaux validés au premier essai | Mesuré |
|---|---|---|
| Seconde | 54 à 70 % | 62 % |
| Première | 47 à 62 % | 53 % |
| Terminale | 38 à 54 % | 47 % |

Mesure faite sur 30 parties par niveau : le total d'une année est fiable, le chiffre d'un niveau seul varie beaucoup. Aucun niveau ne doit descendre sous 20 %. Ces cibles sont un choix : on perd de temps en temps, et un niveau passe en deux ou trois essais.

## Comment les réglages ont été choisis

Deux équipes identiques jouent les mêmes donnes, puis échangent leurs places. Une seule des deux change de réglage. L'écart de points dit lequel est le meilleur.

| Réglage | Avant | Après | Gain |
|---|---|---|---|
| Seuil de prise à la belote | 62 et 58 | 52 | environ 7 points par donne |
| Prudence des annonces à la contrée | 6 de moins | 6 de plus | environ 32 points par donne |
| Coinche | jamais | au-delà de 72 % de chances de chute estimées | sans effet mesurable par rapport à 62 %, avec moins de coinches ratées |
| Dix donné au partenaire maître, paires gardées entières | calculés à chaque coup | réflexe | aucun effet mesurable sur la force, gardés parce qu'une vraie table joue ainsi |
| Appel de l'as, retenue des 2 | absents | présents | aucun, gardés parce qu'ils sonnent juste |

## Ce qui reste un choix du jeu

- **Caractères** : la mémoire et l'audace de chaque personnage sont inventées.
- **Domino** : à quatre, la partie n'est pas chirée. La table du lycée ne jouait pas à quatre, ce format est donc un ajout du jeu. Les guides de stratégie consultés parlent du domino en général.
- **Poker chinois** : le barème des cartes restantes, double à partir de dix, suit les règles écrites du Big Two.
- **Ressemblance avec de vraies personnes** : le jeu des adversaires a été jugé convaincant par un ancien de la table du lycée. Aucune partie humaine enregistrée n'a servi de comparaison. Les cibles viennent de guides, d'une simulation publiée et de duels entre réglages.

### Une règle diffère à ta table ?

| Règle qui change selon les tables | Où la changer | Valable aussi dans le parcours |
|---|---|---|
| Battre ou seulement couper | Réglages, "Règles de la maison" | oui |
| Qui donne au poker chinois | Réglages, "Règles de la maison" | oui |
| Sens du jeu | Réglages, "Règles de la maison" | oui |
| Domino : nombre de joueurs, manches, chiré, qui ouvre, égalité quand c'est bloqué | Partie libre | non |
| Poker chinois : passes, brelans, petites suites, cartes qui comptent double, qui commence | Partie libre | non |
| Belote : annonces, contrée, obligation de couper | Partie libre | non |
