# F-03 — Fil d’actualité

- **Lot indicatif :** MVP chronologique ; recommandations après lancement
- **État :** Classique et Galerie raccordés pour les posts personnels et des amis confirmés ; groupes et lecteur Shorts à poursuivre.
- **Source de vérité :** [SPEC-03 · Fil d’actualité](../specs/spec-03-fil-actualite.md) · [Périmètre du MVP](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Permettre de consulter les mêmes espaces sociaux sous trois modes principaux distincts.

## Acteurs et contexte

- Membre connecté.

## Périmètre fonctionnel et niveau de validation

- **EF-03.1** — Le Fil d’actualité comporte exactement trois onglets au premier niveau : Classique, Galerie et Shorts. Pas de sous-onglets « Fil » ni « Mosaïque ».
- **EF-03.2** — Classique : flux vertical de publications, avec le texte, les médias et les interactions du post. Le compositeur utilise le libellé générique « Médias ».
- **EF-03.3** — Galerie : mosaïque de médias, pas une deuxième liste de posts. Une seule tuile par publication, avec son premier média dans l’ordre choisi par l’auteur (photo, vidéo classique ou piste audio). Ouvrir la tuile mène au détail de la publication. Les posts texte seuls n’ont pas de tuile ; les Shorts restent dans leur onglet.
- **EF-03.4** — Shorts : lecteur immersif plein écran avec une vidéo verticale à la fois et parcours vertical entre les vidéos.

> **Arbitrage produit validé.** MVP : fil chronologique du plus récent au plus ancien, provenant de ses propres posts, des amis, des comptes dont l’abonnement est accepté et des groupes rejoints, sans insertion automatique hors réseau. Les trois modes appliquent les mêmes sources, filtrées selon les droits et les formats.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-03.01](../taches/t-03-01-creer-les-trois-onglets-principaux-du-fil.md) | Créer les trois onglets principaux du fil | Cadrage et réalisation |
| [T-03.02](../taches/t-03-02-afficher-la-liste-classique-et-la-mosaique-galerie-distinctement.md) | Afficher la liste Classique et la mosaïque Galerie distinctement | Réalisation / intégration |
| [T-03.03](../taches/t-03-03-relier-la-galerie-au-detail-et-shorts-a-son-lecteur.md) | Relier la Galerie au détail et Shorts à son lecteur | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-02 · Navigation connectée](f-02-navigation.md)
- [F-35 · Composition du fil et cohérence des vues](f-35-composition-du-fil.md)
- [F-36 · Shorts : lecture, éligibilité et retour](f-36-shorts-lecture-et-publication.md)

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Stratégie de chargement, gestes et commandes détaillées du lecteur. Paramètres et seuils des recommandations après MVP non définis.

## Validation de la fonctionnalité

- [ ] **CA-03.1** — Les contenus Classique et Galerie correspondent aux onglets principaux dans les deux formats.
- [ ] **CA-03.2** — Aucun sous-onglet recréant les modes ; dans Shorts, la vidéo et la navigation verticale restent l’expérience centrale.

**Recette des arbitrages validés (complément de cette vue) :**

- [ ] Au MVP, les trois modes appliquent la chronologie de ses posts, des amis, des comptes dont l’abonnement est accepté et des groupes rejoints, filtrée selon le mode et les droits ; un post Public hors réseau ne s’y ajoute pas automatiquement.

## Maquettes et références

- [Classique PC](../maquettes/NodeFriends-classique-pc-menu-pleine-hauteur.webp)
- [Galerie PC](../maquettes/NodeFriends-galerie-pc-menu-pleine-hauteur.webp)
- [Classique mobile](../maquettes/NodeFriends-fil-actualite-classique-mobile.webp)
- [Galerie mobile](../maquettes/NodeFriends-fil-actualite-galerie-mobile.webp)
- [Shorts PC et mobile](../maquettes/NodeFriends-fil-shorts.webp)
- [Détail d’une publication PC](../maquettes/NodeFriends-detail-publication-pc.webp)
- [Détail d’une publication mobile](../maquettes/NodeFriends-detail-publication-mobile.webp)
- [ADR-016](../adrs/adr-016-fil-et-recommandations.md)
