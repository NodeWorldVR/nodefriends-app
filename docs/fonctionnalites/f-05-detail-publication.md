# F-05 — Détail d’une publication

- **Lot indicatif :** Socle bêta
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-05 · Détail d’une publication](../specs/spec-05-detail-publication.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Ouvrir une publication individuelle depuis la Galerie et y consulter le contenu et les échanges.

## Acteurs et contexte

- Membre autorisé à voir la publication.

## Périmètre fonctionnel et niveau de validation

- **EF-05.1** — Le détail affiche auteur, date relative, visibilité, légende et média ; un carrousel montre sa position et ses commandes.
- **EF-05.2** — Sur PC, le média est à gauche, les interactions et commentaires à droite. Sur mobile, ils sont sous le média dans une seule colonne.
- **EF-05.3** — Le lien « Retour à la galerie » est visible lors du parcours depuis Galerie.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-05.01](../taches/t-05-01-construire-le-detail-desktop-et-mobile-autour-du-carrousel.md) | Construire le détail desktop et mobile autour du carrousel | Cadrage et réalisation |
| [T-05.02](../taches/t-05-02-synchroniser-lindex-du-carrousel-et-le-media-affiche.md) | Synchroniser l’index du carrousel et le média affiché | Réalisation / intégration |
| [T-05.03](../taches/t-05-03-integrer-les-commandes-de-post-et-le-retour-contextuel.md) | Intégrer les commandes de post et le retour contextuel | Recette / consolidation |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-20 · Droits et audiences des contenus](f-20-droits-et-audiences.md)
- [F-23 · Médias et accessibilité](f-23-medias-et-accessibilite.md)
- [F-39 · Liens directs, états d’accès et navigation](f-39-liens-et-perte-acces.md)

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Comportement d’ouverture depuis un lien externe ou un autre contexte, aperçu partagé, déclinaisons musique et vidéo.

## Validation de la fonctionnalité

- [ ] **CA-05.1** — Sur PC et mobile, la même publication conserve son auteur, sa légende, son audience et l’ordre des trois médias.
- [ ] **CA-05.2** — Le compteur et le média affiché évoluent ensemble ; pas de colonne latérale de commentaires sur mobile.

## Maquettes et références

- [Détail d’une publication PC](../maquettes/NodeFriends-detail-publication-pc.webp)
- [Détail d’une publication mobile](../maquettes/NodeFriends-detail-publication-mobile.webp)
