# T-06.01 — Intégrer le sélecteur avec aperçu et confirmation séparés

- **Fonctionnalité :** [F-06 · Réactions, commentaires et partage](../fonctionnalites/f-06-interactions.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** Socle bêta
- **État :** Terminé pour les réactions aux publications, avec recette locale
- **Références :** [SPEC-06 · Réactions, commentaires et partage](../specs/spec-06-interactions.md) · [Sommaire des tâches](README.md)

## Objectif

Intégrer le sélecteur avec aperçu et confirmation séparés.

## Périmètre et travail

- [Interface et vérification · EF-06.1 · CA-06.1](../specs/spec-06-interactions.md#interface-et-vérification)

- **EF-06.1** — Le fil Classique présente un sélecteur de réactions sur le premier post dans la maquette dédiée. « J’adore » est survolé, pas encore appliqué.

- **EF-34.3** — **Confirmé.** Six réactions sont disponibles : J’adore, J’aime, Haha, Waouh, Triste, En colère. Chaque membre autorisé à voir la publication peut y appliquer une seule réaction, la remplacer ou la retirer. Prévisualiser le choix au survol ou au focus n’applique rien.

## Dépendances et décisions

- [F-05 · Détail d’une publication](../fonctionnalites/f-05-detail-publication.md)
- [F-34 · Vies des commentaires et des réactions](../fonctionnalites/f-34-commentaires-et-reactions.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-06.1** — Survoler « J’adore » ne modifie ni la réaction ni le compteur.

Playwright vérifie le survol, le clavier et l’action tactile, la persistance du choix entre Classique et détail, les remplacements sans doublon, le retrait et le refus lorsque l’accès a disparu. Voir [E2E-16](../qualite/e2e/e2e-16.md).

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
