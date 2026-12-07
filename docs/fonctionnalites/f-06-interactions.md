# F-06 — Réactions, commentaires et partage

- **Lot indicatif :** Socle bêta
- **État :** Non commencé dans le projet documentaire ; décisions non confirmées à traiter séparément.
- **Source de vérité :** [SPEC-06 · Réactions, commentaires et partage](../specs/spec-06-interactions.md) · [MVP proposé](../produit/mvp.md) · [Sommaire des fonctionnalités](README.md)

## Objectif utilisateur

Distinguer l’aperçu d’une interaction du moment où elle est confirmée.

## Acteurs et contexte

- Membre autorisé à consulter la publication.

## Périmètre fonctionnel et niveau de validation

- **EF-06.1** — Le fil Classique présente un sélecteur de réactions sur le premier post dans la maquette dédiée. « J’adore » est survolé, pas encore appliqué.
- **EF-06.2** — Le détail propose aimer, commenter, partager et enregistrer. Les commentaires affichent leur auteur et les actions visibles « J’aime » et « Répondre ».
- **EF-06.3** — Le champ « Écrire un commentaire… » permet de préparer une réponse sans lui donner l’apparence d’un commentaire déjà envoyé.

> **Arbitrage produit validé.** La lecture anonyme d’un post Public ne statue pas sur le droit de réagir, commenter ou enregistrer hors session.

Les libellés « Proposition MVP », « Après MVP » et « Bloqué par arbitrage » de la spécification s’appliquent aussi ici. Une maquette validée ne valide pas à elle seule une règle invisible ni le lot proposé.

## Tâches

| ID | Travail | Type |
| --- | --- | --- |
| [T-06.01](../taches/t-06-01-integrer-le-selecteur-avec-apercu-et-confirmation-separes.md) | Intégrer le sélecteur avec aperçu et confirmation séparés | Cadrage et réalisation |
| [T-06.02](../taches/t-06-02-raccorder-lenvoi-de-commentaire-et-les-actions-du-detail.md) | Raccorder l’envoi de commentaire et les actions du détail | Réalisation / intégration |
| [T-06.03](../taches/t-06-03-recetter-annulation-de-reaction-et-commentaire-non-envoye.md) | Recetter annulation de réaction et commentaire non envoyé | Recette |

## Dépendances et arbitrages

**Capacités à relier avant la recette :**

- [F-05 · Détail d’une publication](f-05-detail-publication.md)
- [F-34 · Vies des commentaires et des réactions](f-34-commentaires-et-reactions.md)

**Décisions liées :** Voir les points ouverts de la spécification ; aucune décision technique n’est déduite.

- Palette finale, modification/suppression, profondeur des réponses, options de partage et espace Enregistrés.

## Validation de la fonctionnalité

- [ ] **CA-06.1** — Survoler « J’adore » ne modifie ni la réaction ni le compteur.
- [ ] **CA-06.2** — Une réponse non envoyée n’apparaît pas dans la liste ; le partage ne modifie pas l’audience du post.

## Maquettes et références

- [Réaction en cours PC](../maquettes/NodeFriends-reaction-pc-menu-pleine-hauteur.webp)
- [Détail d’une publication PC](../maquettes/NodeFriends-detail-publication-pc.webp)
- [Détail d’une publication mobile](../maquettes/NodeFriends-detail-publication-mobile.webp)
- [ADR-015](../adrs/adr-015-publication-et-visibilite.md)
