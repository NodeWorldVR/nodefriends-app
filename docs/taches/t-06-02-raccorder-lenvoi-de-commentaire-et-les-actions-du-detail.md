# T-06.02 — Raccorder l’envoi de commentaire et les actions du détail

- **Fonctionnalité :** [F-06 · Réactions, commentaires et partage](../fonctionnalites/f-06-interactions.md)
- **Type :** Réalisation / intégration
- **Lot indicatif :** Socle bêta
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-06 · Réactions, commentaires et partage](../specs/spec-06-interactions.md) · [Sommaire des tâches](README.md)

## Objectif

Raccorder l’envoi de commentaire et les actions du détail.

## Périmètre et travail

- **EF-06.2** — Le détail propose aimer, commenter, partager et enregistrer. Les commentaires affichent leur auteur et les actions visibles « J’aime » et « Répondre ».

## Dépendances et décisions

- [F-05 · Détail d’une publication](../fonctionnalites/f-05-detail-publication.md)
- [F-34 · Vies des commentaires et des réactions](../fonctionnalites/f-34-commentaires-et-reactions.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-06.2** — Une réponse non envoyée n’apparaît pas dans la liste ; le partage ne modifie pas l’audience du post.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
