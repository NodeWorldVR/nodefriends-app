# T-06.01 — Intégrer le sélecteur avec aperçu et confirmation séparés

- **Fonctionnalité :** [F-06 · Réactions, commentaires et partage](../fonctionnalites/f-06-interactions.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** À faire, dans le périmètre et le lot retenus
- **Références :** [SPEC-06 · Réactions, commentaires et partage](../specs/spec-06-interactions.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer le sélecteur avec aperçu et confirmation séparés.

## Périmètre et travail

- **EF-06.1** — Le fil Classique présente un sélecteur de réactions sur le premier post dans la maquette dédiée. « J’adore » est survolé, pas encore appliqué.

## Dépendances et décisions

- [F-05 · Détail d’une publication](../fonctionnalites/f-05-detail-publication.md)
- [F-34 · Vies des commentaires et des réactions](../fonctionnalites/f-34-commentaires-et-reactions.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [ ] **CA-06.1** — Survoler « J’adore » ne modifie ni la réaction ni le compteur.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
