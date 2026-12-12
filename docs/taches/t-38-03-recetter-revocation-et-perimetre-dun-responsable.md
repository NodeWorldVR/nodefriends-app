# T-38.03 — Recetter révocation et périmètre d’un responsable

- **Fonctionnalité :** [F-38 · Rôles, exploitation et suivi des actions sensibles](../fonctionnalites/f-38-roles-et-exploitation.md)
- **Type :** Recette
- **Lot indicatif :** Socle de confiance avant ouverture
- **État :** Vérifié en SSR local et PostgreSQL jetable
- **Références :** [SPEC-38 · Rôles, exploitation et suivi des actions sensibles](../specs/spec-38-roles-et-exploitation.md) · [Sommaire des tâches](README.md)

## Objectif

Recetter révocation et périmètre d’un responsable.

## Périmètre et travail

- **EF-38.1** — **Proposition MVP.** Séparer responsabilités de groupe et de plateforme. Un rôle de groupe ne suffit pas pour administrer les autres groupes ou les comptes.
- **EF-38.2** — **Proposition MVP.** Pour une action sensible acceptée, les personnes habilitées peuvent distinguer l’objet, l’auteur de l’action, la raison et le résultat. Ce suivi n’est pas un flux public.
- **EF-38.3** — **Proposition MVP.** Prévoir un responsable identifiable pour les signalements et un moyen de corriger une erreur de décision après revue, sans supposer un volume d’équipe ni une astreinte.

- Décision appliquée : Vérifier l’étanchéité des responsabilités et la protection du signalant dans les décisions et recours.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [T-38.01 · Distinguer rôles des groupes et habilitations de plateforme](./t-38-01-distinguer-roles-des-groupes-et-habilitations-de-plateforme.md)
- [T-38.02 · Définir le suivi des actions de modération sensibles](./t-38-02-definir-le-suivi-des-actions-de-moderation-sensibles.md)
- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)
- [F-30 · Modération et recours](../fonctionnalites/f-30-moderation-et-recours.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-38.1** — Quand un responsable de groupe tente de décider sur un autre groupe, alors son rôle local ne l’y autorise pas (proposition).
- [x] **CA-38.2** — Quand un rôle est retiré, alors les actions réservées ne réussissent pas depuis un écran déjà ouvert (proposition).
- [x] **CA-38.3** — Quand une décision sensible échoue, alors elle ne figure pas comme appliquée (proposition).
- [x] **CA-38.4** — Quand un membre ordinaire consulte le réseau, alors le suivi interne de la modération n’est pas visible (proposition).

- [x] **Recette de l’arbitrage** — Un responsable perdant son habilitation ou agissant hors de son groupe ne peut plus exercer le retrait via ce rôle.

## Livrable attendu

[Périmètre et révocation](../../tests/e2e-db/moderation-review.spec.ts) · [habilitations](../../tests/e2e-db/moderators.spec.ts) · [journal et pièces](../../tests/e2e-db/reports.spec.ts). Aucun effet ni entrée de journal ne résulte d’une décision de groupe refusée. La révocation de l’admin est simulée par l’API ; pas de recette Cognito réelle.
