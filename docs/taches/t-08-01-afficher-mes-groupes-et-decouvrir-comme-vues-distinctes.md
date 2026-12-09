# T-08.01 — Afficher Mes groupes et Découvrir comme vues distinctes

- **Fonctionnalité :** [F-08 · Groupes](../fonctionnalites/f-08-groupes.md)
- **Type :** Cadrage et réalisation
- **Lot indicatif :** MVP public proposé
- **État :** Listes et recherche vérifiées ; invitations à suivre
- **Références :** [SPEC-08 · Groupes](../specs/spec-08-groupes.md) · [Sommaire des tâches](README.md)

## Objectif

Afficher Mes groupes et Découvrir comme vues distinctes.

## Périmètre et travail

- **EF-08.1** — Afficher « Mes groupes » et « Découvrir », la recherche de groupe et une entrée pour les invitations.

- Décision appliquée : Présenter les groupes privés dans **Découvrir** sans leurs posts privés ; les groupes rejoints figurent dans **Mes groupes**.

## Dépendances et décisions

- [ADR-018](../adrs/adr-018-groupes-et-moderation.md)

- [F-20 · Droits et audiences des contenus](../fonctionnalites/f-20-droits-et-audiences.md)
- [F-26 · Groupes, adhésion et rôles](../fonctionnalites/f-26-groupes-adhesion-et-roles.md)

Une décision liée ne bloque que la partie qui en dépend. Les règles non validées ne sont pas à implémenter par défaut.

## Vérification

- [x] **CA-08.1** — Les deux vues Groupes sont distinctes et ne deviennent pas des onglets du Fil d’actualité.
- [ ] **CA-08.2** — Les invitations sont distinguées de la liste des groupes.

- [ ] **Recette de l’arbitrage** — Un non-membre trouve le groupe privé sans y lire de contenu.

## Livrable attendu

Le comportement ciblé est observable sur les surfaces concernées ; les variantes non approuvées restent hors du livrable.
